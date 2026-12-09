# Vooruit — Security, Privacy and Secrets

> Status: Approved baseline · Version 1.0 · 2026-12-09
> Related: [SYSTEM-ARCHITECTURE](SYSTEM-ARCHITECTURE.md) · [REQUIREMENTS](../product/REQUIREMENTS.md) (AUTH, TEL, NFR-09/10)

## 1. What we protect

| Asset | Risk if compromised |
|---|---|
| User accounts (email, Google sub) | Privacy breach, impersonation |
| Session cookie / `SESSION_SECRET` | Account takeover, mass access to data |
| R2 credentials | Data deletion or tampering, cost abuse |
| Market data (licensed) | Licence breach if scraped and redistributed |
| Free-tier quota | Outage (free tier) or bill shock (paid) |
| Users' Google Drive (P2) | Reading or altering user files |
| Users' browsers (P3 custom code) | XSS, data theft via shared strategies |

## 2. Threat model (STRIDE summary)

| Threat | Example | Control |
|---|---|---|
| Spoofing | Forged Google token | Full ID-token verification (§3) |
| Tampering | Edited session JSON claiming fake results | Import is local-only and treated as untrusted. Results recomputed from the ledger. (Community verification is P4.) |
| Repudiation | — | Minimal: no money or real trades are involved |
| Information disclosure | Cookie theft via XSS | `HttpOnly` cookie, strict CSP, no `dangerouslySetInnerHTML` |
| Denial of service / quota burn | Script hammering `/api/data/links` | Cloudflare rate limit, links bound to session, ≤ 32 partitions per call |
| Elevation of privilege | User strategy code reaching app storage or cookies | Sandboxed opaque-origin iframe + Worker (§7) |

## 3. Authentication

1. The browser loads Google Identity Services (`accounts.google.com/gsi/client`) with our **client ID** and a random **nonce** (kept in `sessionStorage`).
2. The user signs in with the popup or One Tap. GIS returns an **ID token (JWT)**.
3. The browser sends `POST /api/auth/google {credential, nonce}`.
4. The Function verifies the token with `jose`:
   - RS256 signature against `https://www.googleapis.com/oauth2/v3/certs` (JWKS cached for its `Cache-Control` max-age)
   - `iss ∈ {accounts.google.com, https://accounts.google.com}`
   - `aud == GOOGLE_CLIENT_ID`
   - `exp` in the future (≤ 60 s clock skew)
   - `email_verified == true`
   - `nonce` matches the body
5. It upserts the user by `google_sub` and issues the session cookie.

**Session cookie** `vr_session`: an HS256 JWT `{sub: userId, iat, exp}` signed with `SESSION_SECRET`.
Flags: `HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`. It is re-issued on `/api/session` when older than 24 h (sliding 7 days).
`SESSION_SECRET` rotation: support `SESSION_SECRET_PREVIOUS` for one week, so existing sessions survive a rotation.

**CSRF:** state-changing endpoints (`POST`/`DELETE`) require `Origin` equal to the app origin **and** `Content-Type: application/json`. `SameSite=Lax` blocks cross-site POSTs carrying the cookie.

**Authorisation:** every `/api/*` route except `POST /api/auth/google` requires a valid cookie **and** an existing user row (a deleted account is locked out immediately).

## 4. Data access (login-gated market data)

- **Stage A (Phase 1):** presigned R2 GET URLs (SigV4, `aws4fetch`) on the R2 S3 endpoint, valid **10 minutes**, scoped to exact object keys in the current dataset version. Maximum 32 per request. Presigned URLs don't work on custom domains ([Architecture §7.4](SYSTEM-ARCHITECTURE.md#74-data-delivery-path-private-data-vs-cdn-caching)).
- **Stage B (go-live, ADR-015):** data Worker on `data.<domain>` checks an HMAC-SHA256 token `{keys, exp ≤ 10 min, sub}` signed with `DATA_TOKEN_SECRET` before serving from the edge cache or R2. **Never** bind a public custom domain or `r2.dev` URL to the bucket.
- The R2 bucket is **private**. There is no public `r2.dev` URL and no public custom domain.
- R2 CORS allows `GET` only from the production, preview and local origins.
- Honest limit: a signed-in user can still save what their browser downloads. Gating stops anonymous scraping and hotlinking, not a determined user. The licence position (LB-1) must accept this.

## 5. Secrets management

| Secret | Stored in | Who sets it | Rotation |
|---|---|---|---|
| `SESSION_SECRET` | Cloudflare Pages secret; `.dev.vars` locally | Owner | Yearly, or on suspicion |
| `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` (bucket-scoped, read-only for the app) | Pages secret | Owner | Yearly |
| `DATA_TOKEN_SECRET` (stage B only) | Pages + data Worker secret | Owner | Yearly |
| R2 upload token (read/write, pipeline only) | Owner's machine, `tools/data-pipeline/.env` | Owner | After each upload batch, or yearly |
| GitHub fine-grained PAT (vooruit only, Contents R/W, ≤ 90 days) | Owner's git credential helper via `gh auth login` | Owner | **Rotate when the repo goes private at go-live** |

Rules:
- Secrets are **never** pasted into chat, issues, commits, logs or screenshots. AI assistants never handle raw secrets. They only reference variable names.
- `.env*`, `.dev.vars` and `*.csv` raw data are git-ignored. Run `gitleaks` in CI to catch mistakes.
- Public IDs (Google client ID, GA measurement ID, Cloudflare account ID) are not secrets.

## 6. Privacy

| Topic | Rule |
|---|---|
| Data stored server-side | `id`, `google_sub`, `email`, `created_at`, `last_login_at`. Nothing else. |
| Data in browser | Sessions, cached partitions, settings. Never sent to Vooruit servers. |
| Analytics | GA4 only after consent (Consent Mode v2 default `denied`). `user_id` = our UUID. No email, names, prices, balances or free text. IP anonymised by GA4 by default. |
| Deletion | `DELETE /api/account` removes the row immediately. GA4 user deletion via the User Deletion API (manual on request in P1). |
| Retention | Account rows kept until deletion. Accounts inactive for 24 months are deleted after an email notice (P2 job). |
| Legal pages | Privacy policy + terms (including "not financial advice") before launch. They cover India's DPDP Act 2023 and GDPR basics. |
| Drive (P2) | `drive.file` scope only. The token stays in memory and is never sent to our API. Only the folder id is stored locally. |

## 7. User code isolation (Phase 3)

Requirements for custom indicators and strategies:

1. Code runs in an **`<iframe sandbox="allow-scripts">` without `allow-same-origin`**, ideally served from a separate origin (`sandbox.<domain>`). The result is an opaque origin with no access to the app's cookies, IndexedDB or DOM.
2. Inside the sandbox, code runs in a **dedicated Worker** with CSP `default-src 'none'; connect-src 'none'` (no network).
3. Communication uses `postMessage` with **schema-validated** messages: candles in, series or order intents out. Anything else is dropped.
4. **Limits:** wall-clock timeout per call (e.g. 50 ms per bar in replay, 30 s per full backtest), then the Worker is terminated. Output size caps.
5. The platform owns balance, orders, fills and analytics. User code can only *request* orders.
6. Shared community code (P4) is shown as source, with a warning, and runs only in the same sandbox.
7. A spike in E18 decides between this design and QuickJS-WASM (stronger determinism and resource limits).

## 8. Web hardening

`public/_headers` for all routes:

```
Content-Security-Policy: default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style; connect-src 'self' https://*.r2.cloudflarestorage.com https://accounts.google.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; frame-src https://accounts.google.com; img-src 'self' data: https://*.google-analytics.com https://www.googletagmanager.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Cross-Origin-Opener-Policy: same-origin-allow-popups
```

Phase 2 adds `https://apis.google.com`, `https://docs.google.com` and `https://www.googleapis.com` for Picker and Drive.

## 9. Supply chain and repository

- Lockfile committed. Dependabot or Renovate on a weekly schedule. `npm audit --omit=dev` in CI fails on high/critical.
- Few dependencies. Every new runtime dependency is justified in the PR.
- **The repo is public during the MVP**: no secrets, no raw broker CSVs, no user data, ever. Going private later does not erase what forks or clones already have.
- Branch protection on `main` (PR + green CI) once more than one contributor exists.

## 10. Incident response (lightweight)

1. Contain: rotate the affected secret, revoke the R2 token, disable the Function route if needed.
2. Assess: Workers logs and D1 audit.
3. Notify affected users within 72 h if personal data is involved (DPDP and GDPR).
4. Record it in [PROJECT-SUMMARY](../lifecycle/PROJECT-SUMMARY.md) as an issue and add a `[BUG]`/`[SEC]` task.

## 11. Release security checklist

- [ ] No secrets in the repo (`gitleaks` clean)
- [ ] CSP and headers deployed and checked in the browser console
- [ ] Token verification unit tests pass (bad sig, wrong aud, expired, unverified email, bad nonce)
- [ ] Rate-limit rule active on `/api/*`
- [ ] R2 bucket private, CORS restricted
- [ ] Consent banner blocks GA until accepted
- [ ] Privacy policy and terms published
- [ ] Account deletion works end to end
