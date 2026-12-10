# Vooruit — Lifecycle Summary (SDLC backlog and live status)

> **Single source of truth for delivery status.** Other files link here and never copy statuses.
> Created 2026-12-09 · Related: [PROJECT-SUMMARY](PROJECT-SUMMARY.md) (run narrative) · [TASK-LOG](TASK-LOG.md) (per-task timing) · [REQUIREMENTS](../product/REQUIREMENTS.md) · [ROADMAP](../product/PRODUCT-ROADMAP.md)

## 1. How execution works

### 1.1 IDs and hierarchy

```
Epic        E07                      a deliverable capability
User story  E07-S02                  user-visible value with acceptance criteria
Task        E07-S02-T03              one implementable unit (≈ 0.5–1 day)
Bug task    E07-S02-T07 [BUG]        a defect, added under the story it affects
```

IDs are permanent. New tasks get the next free number. Removed work is marked `CANCELLED`, never deleted.

### 1.2 Status values

`TODO` · `IN PROGRESS` · `DONE` · `BLOCKED (reason)` · `CANCELLED (reason)`

- A story is `DONE` when all its tasks are DONE or CANCELLED **and** its acceptance criteria pass.
- An epic is `DONE` when all its stories are DONE.
- **Owner** tasks (marked 👤) are done by the product owner (accounts, secrets, legal). AI and engineers never do them.

### 1.3 Execution protocol: "execute `<ID>`"

You can execute a **task**, a **story** (all its tasks in order) or an **epic** (all its stories in order).

1. **Orient:** read [AI-CONTEXT-MAP](../AI-CONTEXT-MAP.md), then this file's entry for the ID, then the requirement IDs and spec sections it links.
2. **Check dependencies:** if a dependency is not DONE, stop and report (or mark `BLOCKED`).
3. **Start:** set the item to `IN PROGRESS` here. Add a run entry to PROJECT-SUMMARY with the **start time from the system clock** (`date "+%Y-%m-%d %H:%M:%S %Z"`). Never type a time from memory.
4. **For each task:**
   - Append a TASK-LOG row with its start time.
   - Implement it following the [Definition of Done](../specs/TESTING-STRATEGY.md#10-definition-of-done-every-task).
   - Set the task to `DONE` (or `BLOCKED`) here.
   - Complete the TASK-LOG row with the end time, duration, files and notes.
5. **Issues found on the way:** add `[BUG]` or `[CHANGE]` tasks under the right story and log them in the PROJECT-SUMMARY Issues table. Fix them now only if they are in scope.
6. **Finish:** update story and epic statuses and the dashboard (§2). Close the PROJECT-SUMMARY run with the end time, outcome, changes, decisions and follow-ups. Commit with the IDs in the message (`E07-S02-T03: …`).

### 1.4 Dependencies (critical path)

```
E00-S02 (accounts) ─┬─► E01 ─► E03 ─► E04 ─┐
                    └─► E02 ───────────────┤
                                E05 ─► E06 ┼─► E08 ─► E09 ─► E12 ─► LAUNCH 14 Jan 2027
                                E07 ───────┘    E10, E11 ──────┘
E00-S03 (licence, LB-1) ─────────────────────────────────────► LAUNCH
```

---

## 2. Dashboard

| Epic | Title | Phase | Window | Status | Tasks done |
|---|---|---|---|---|---|
| E00 | Project foundation, accounts and licence | 0 | 9 – 16 Dec | IN PROGRESS | 12 / 23 |
| E01 | Tooling, skeleton, deploy and design system | 1 | Wk 1–2 | IN PROGRESS | 21 / 22 |
| E02 | Market data pipeline | 1 | Wk 1 | IN PROGRESS | 11 / 17 |
| E03 | Authentication (Google + Workers + D1) | 1 | Wk 2 | TODO | 0 / 17 |
| E04 | Data delivery in the app | 1 | Wk 2 | TODO | 0 / 9 |
| E05 | Charting | 1 | Wk 2 | TODO | 0 / 14 |
| E06 | Replay | 1 | Wk 3 | TODO | 0 / 8 |
| E07 | Simulation engine | 1 | Wk 3 | TODO | 0 / 12 |
| E08 | Trading UI | 1 | Wk 4 | TODO | 0 / 7 |
| E09 | Analytics and results | 1 | Wk 4 | TODO | 0 / 7 |
| E10 | Sessions, persistence and JSON | 1 | Wk 4 | TODO | 0 / 10 |
| E11 | Telemetry and consent | 1 | Wk 5 | TODO | 0 / 5 |
| E12 | Launch readiness and feedback | 1 | Wk 5 → 31 Jan | TODO | 0 / 16 |
| E13 | Google Drive sync | 2 | Feb | TODO | stories only |
| E14 | Custom data upload | 2 | Feb | TODO | stories only |
| E15 | Multi-market instrument model | 2 | Feb | TODO | stories only |
| E16 | Engine and UX improvements | 2 | Feb | TODO | stories only |
| E17 | Built-in indicators | 3 | Mar | TODO | stories only |
| E18 | Custom indicator runtime | 3 | Mar | TODO | stories only |
| E19 | Strategy engine | 3 | Mar | TODO | stories only |
| E20 | Strategy visualisation and analytics | 3 | Mar | TODO | stories only |

Phase 2 and 3 stories are split into tasks in the last week of the previous phase (task E12-S04-T03, and an equivalent at the end of Phase 2).

---

## 3. Phase 0: Foundation

### E00 — Project foundation, accounts and licence · `IN PROGRESS`
Owner steps for everything still open: **[E00-OWNER-SETUP-GUIDE](E00-OWNER-SETUP-GUIDE.md)**

#### E00-S01 — Documentation baseline · `DONE`
*As the team, we want agreed product, architecture and process docs, so that development (human or AI) starts from one shared reference.*
**Acceptance:** all docs in `docs/` exist and link to each other. AI-CONTEXT-MAP routes to every doc. Decisions from 9 Dec 2026 are recorded.

| ID | Task | Type | Status |
|---|---|---|---|
| E00-S01-T01 | Write product docs (vision, roadmap, requirements) | docs | DONE |
| E00-S01-T02 | Write architecture and security docs | docs | DONE |
| E00-S01-T03 | Write specs (market data, engine, testing) incl. data validation of CHARTDATA | docs | DONE |
| E00-S01-T04 | Write lifecycle files (this file, PROJECT-SUMMARY, TASK-LOG) | docs | DONE |
| E00-S01-T05 | Write AI-CONTEXT-MAP, CLAUDE.md, README | docs | DONE |
| E00-S01-T06 | Commit docs on branch `docs/initial-specs` | chore | DONE |
| E00-S01-T07 | Push branch and open PR to `main` ([PR #1](https://github.com/brightselva/vooruit/pull/1)) | chore | DONE |
| E00-S01-T08 | Add UI design system + motion spec and engineering standards; wire UX requirements and E01-S04 | docs | DONE |
| E00-S01-T09 | Spec corrections from review: two-stage data delivery (R2 vs CDN), engine slippage direction, editable cost profile, cost-inclusive risk sizing, spread quality, timezone evidence | change | DONE |
| E00-S01-T10 | Correct data source to MT5 demo export and its licence status, add the owner setup guide, make the repo commit/push as `brightselva` with a repo-only token | change | DONE |

#### E00-S02 — Accounts and access 👤 · `IN PROGRESS`
*As the owner, I set up the accounts so that the app can be built and deployed at $0.*
**Acceptance:** every item below exists. Non-secret IDs are recorded in PROJECT-SUMMARY §Config. Secrets are only in Cloudflare or local env files.

| ID | Task | Type | Status |
|---|---|---|---|
| E00-S02-T01 | 👤 Create Cloudflare account, enable 2FA, share **Account ID** | owner | TODO |
| E00-S02-T02 | 👤 Enable R2 (card required, $0 within free tier). Create private bucket `vooruit-market-data` with location hint **APAC**. No public custom domain, no `r2.dev` URL. | owner | TODO |
| E00-S02-T03 | 👤 Create R2 API tokens: app (read-only, bucket-scoped) → Pages secrets; pipeline (read/write) → local `tools/data-pipeline/.env` | owner | TODO |
| E00-S02-T04 | 👤 Create D1 databases `vooruit-db` and `vooruit-db-preview`. Share their IDs. | owner | TODO |
| E00-S02-T05 | 👤 Create Pages project `vooruit` linked to GitHub `brightselva/vooruit` (prod branch `main`) | owner | TODO |
| E00-S02-T06 | 👤 GitHub push access: add `BrightSelvaKumaran` as collaborator **or** `gh auth login` with a fine-grained PAT (vooruit only, Contents R/W, ≤ 90 days) | owner | DONE |
| E00-S02-T07 | 👤 Google Cloud project + OAuth **Web client ID** (origins: localhost:5173, localhost:8788, preview alias, prod). Consent screen with email/profile only. Client ID recorded 2026-12-10 in `wrangler.toml` and `.env.example`; the owner still confirms the authorised origins include the final Pages URL. | owner | DONE |
| E00-S02-T08 | 👤 Create GA4 property + web stream. Share the **Measurement ID**. | owner | TODO |
| E00-S02-T09 | 👤 Generate `SESSION_SECRET` (≥ 32 random bytes) and set it as a Pages secret (prod + preview) | owner | TODO |

#### E00-S03 — Data source and licence (launch blocker LB-1) 👤 · `TODO`
*As the owner, I settle where launch data comes from and that we may legally use it, so that the launch is safe.*
Step-by-step: [E00-OWNER-SETUP-GUIDE §3](E00-OWNER-SETUP-GUIDE.md#9-e00-s03--data-source-and-licence)
**Acceptance:** written permission is stored, or a replacement source is chosen and the market-data spec is updated.

| ID | Task | Type | Status |
|---|---|---|---|
| E00-S03-T01 | 👤 Ask Pepperstone in writing about redistributing MT5 history in a free web app | owner | CANCELLED (data is from an MT5 demo account, not Pepperstone) |
| E00-S03-T02 | Record the outcome and decide the launch data route (A: permission → built-in data · B: user-imported MT5 CSV in P1 · C: licensed vendor). Update specs and lifecycle. | decision | TODO |
| E00-S03-T03 | 👤 Identify the MT5 demo server name and the company operating it | owner | TODO |
| E00-S03-T04 | 👤 Read that operator's demo terms and request written permission to redistribute (email template in the guide) | owner | TODO |

---

## 4. Phase 1: Core public launch (Access)

### E01 — Tooling, skeleton, deploy and design system · `IN PROGRESS`
Depends on: E00-S02-T05/T06 (deploy only) · Reqs: NFR-03, NFR-09, NFR-14, UX-01…14 · Standards: [ENGINEERING-STANDARDS](../specs/ENGINEERING-STANDARDS.md)

#### E01-S01 — App skeleton · `DONE`
*As a developer, I want a clean, enforced project structure so that features stay modular.*
**Acceptance:** `npm run dev` shows the layout shell. Lint fails on forbidden imports (architecture §4 rules).

| ID | Task | Type | Status |
|---|---|---|---|
| E01-S01-T01 | Scaffold Vite + React 19 + TypeScript (strict) | feature | DONE |
| E01-S01-T02 | Tailwind CSS v4, design tokens, base layout (header, main, panels) | feature | DONE |
| E01-S01-T03 | Router with public (login, privacy, terms) and protected route groups | feature | DONE |
| E01-S01-T04 | ESLint (strict, a11y, `import/no-restricted-paths` boundaries, via `eslint-plugin-import-x`) + Prettier + knip, per ENGINEERING-STANDARDS | chore | DONE |
| E01-S01-T05 | Create the folder structure from architecture §4, with README stubs | chore | DONE |

#### E01-S02 — Tests and CI · `IN PROGRESS` (all tasks done; acceptance waits on the first GitHub Actions run on [PR #4](https://github.com/brightselva/vooruit/pull/4))
**Acceptance:** a PR runs lint, typecheck, unit (with coverage gates), API and Playwright smoke tests in GitHub Actions.

| ID | Task | Type | Status |
|---|---|---|---|
| E01-S02-T01 | Vitest + coverage thresholds (core ≥ 90%) | chore | DONE |
| E01-S02-T02 | Playwright setup + smoke test | chore | DONE |
| E01-S02-T03 | GitHub Actions workflow (quality, api, e2e jobs) | chore | DONE |
| E01-S02-T04 | gitleaks, `npm audit`, size-limit (300 KB gz) in CI | chore | DONE |

#### E01-S03 — Cloudflare deploy · `BLOCKED (E01-S03-T04 waits on E00-S02-T04/T05)`
**Acceptance:** preview and production URLs serve the app. `/api/health` returns 200. Static assets don't invoke Functions.

| ID | Task | Type | Status |
|---|---|---|---|
| E01-S03-T01 | `wrangler.toml` (D1 `DB`, R2 `DATA` bindings), `public/_routes.json`, `public/_headers` | chore | DONE |
| E01-S03-T02 | Pages Function `GET /api/health` + shared error/HTTP helpers in `functions/_lib` | feature | DONE |
| E01-S03-T03 | Local dev: `wrangler pages dev` + Vite proxy + `.dev.vars.example`, documented in README | chore | DONE |
| E01-S03-T04 | Verify preview and production deploys | chore | BLOCKED (needs the Pages project E00-S02-T05 and real D1 ids E00-S02-T04 in `wrangler.toml`) |

#### E01-S04 — Design system and motion foundation · `DONE`
*As a trader, I want a polished, smooth interface so that the app feels fast and easy to follow.*
Reqs: UX-01…14 · Spec: [UI-DESIGN-SYSTEM](../specs/UI-DESIGN-SYSTEM.md)
**Acceptance:** the dev-only `/__ui` gallery shows every pattern M-01…M-12 working, interruptible, and correct with reduced motion. The initial bundle stays ≤ 300 KB gz.

| ID | Task | Type | Status |
|---|---|---|---|
| E01-S04-T01 | shadcn/ui init (Tailwind v4) + theme tokens (grey black / neon purple / ice white), fonts, base primitives (Button, Input, Tabs, Dialog, Sheet, Tooltip, DropdownMenu, Table, Toast) | feature | DONE |
| E01-S04-T02 | Motion setup (`LazyMotion`, tokens) + `Button` press (M-01), `TabHighlighter` (M-02), `DirectionalSlide` (M-07), spring panels/side nav (M-10) | feature | DONE |
| E01-S04-T03 | `AnimatedNumber` with NumberFlow + replay-speed guard (M-03) | feature | DONE |
| E01-S04-T04 | `ExpandingCard` (M-04) and `ExpandingIconButton` (M-06) | feature | DONE |
| E01-S04-T05 | `MorphIcon` set: play↔pause, menu↔close, sort asc↔desc + crossfade fallback (M-05) | feature | DONE |
| E01-S04-T06 | `SortableList` (dnd-kit, M-09) + animated row reordering helper for virtual tables (M-08) | feature | DONE |
| E01-S04-T07 | Undo-delete pattern: soft delete + Sonner countdown toast (M-11) | feature | DONE |
| E01-S04-T08 | Skeleton set + chart ghost-candle skeleton + segmented data-progress loader (M-12) | feature | DONE |
| E01-S04-T09 | Reduced-motion handling + Settings toggle. `/__ui` gallery (excluded from prod) with tests. | feature | DONE |

### E02 — Market data pipeline · `IN PROGRESS` (11 / 17 tasks; the rest wait on the owner: T06, T09, the R2 steps and the licence)
Depends on: — (upload needs E00-S02-T02/T03) · Reqs: DATA-01, DATA-04, DATA-08/09 · Spec: [MARKET-DATA-SPECIFICATION](../specs/MARKET-DATA-SPECIFICATION.md)

#### E02-S01 — Parse, validate and normalise · `IN PROGRESS` (acceptance met on the real data, see [R-008](PROJECT-SUMMARY.md); T07/T08 are release gates that wait on the owner)
*As the product, we need trustworthy UTC bars so that every chart and trade is correct.*
**Acceptance:** all 18 CSVs pass V-01…V-08. T-TZ-1/T-TZ-2 pass. The quality report lists gaps by class.

| ID | Task | Type | Status |
|---|---|---|---|
| E02-S01-T01 | Streaming MT5 CSV parser (`tools/data-pipeline`) | feature | DONE |
| E02-S01-T02 | Hard validation rules V-01…V-08 + soft rules Q-01…Q-04 (shared code in `src/core/market-data/normalise`) | feature | DONE |
| E02-S01-T03 | Server time (NY+7h) → UTC conversion + automated tests T-TZ-1…T-TZ-5 | feature | DONE |
| E02-S01-T04 | Gap classification + per-instrument quality report JSON incl. spread statistics (T-SPREAD) | feature | DONE |
| E02-S01-T05 | Instrument metadata module. Verify metal contract sizes against the demo server's symbol specifications. (Module done; the verification moved to owner task T09.) | feature | DONE |
| E02-S01-T06 | 👤 (Optional) Re-export so all instruments end on the same date | owner | TODO |
| E02-S01-T07 | Independent timezone reference check (T-TZ-REF): sample ≥ 20 converted bars across seasons and DST weeks against an independent UTC-stamped source. **Release gate.** | test | BLOCKED (needs an independent UTC-stamped reference file from the owner) |
| E02-S01-T08 | Capture the demo server operator's documented server-time convention (URL + date) in the quality report | docs | BLOCKED (needs the operator name, E00-S03-T03) |
| E02-S01-T09 | 👤 Verify the metal contract sizes (XAUUSD 100 oz, XAGUSD 5,000 oz) in MT5 → Market Watch → Symbols → Specification and tell the assistant (split out of T05, which built the metadata module; ISS-004) | owner | TODO |

#### E02-S02 — Encode and publish · `IN PROGRESS` (everything is built and verified locally; the R2 publish waits on E00-S02-T02/T03 and E00-S03)
**Acceptance:** 144 quarterly VBAR partitions + manifest are in R2 under `datasets/2026.12.1/`. `data:verify` passes. Round-trip is lossless.

| ID | Task | Type | Status |
|---|---|---|---|
| E02-S02-T01 | VBAR v1 encoder/decoder in `src/core/market-data/vbar.ts` + round-trip property tests | feature | DONE |
| E02-S02-T02 | Quarterly partitioner, gzip, sha256 | feature | DONE |
| E02-S02-T03 | Manifest generator + Zod schema `src/core/schema/manifest.ts` | feature | DONE |
| E02-S02-T04 | `data:verify` command (re-decode, recheck, T-COV) | feature | DONE |
| E02-S02-T05 | `data:upload` to R2 + `datasets/current.json` + T-SHA. **Blocked for real data until E00-S03 clears publication.** | feature | BLOCKED (command built and tested against a mock R2; real upload needs E00-S02-T02/T03 and a cleared licence, E00-S03) |
| E02-S02-T06 | R2 CORS config (GET from app origins) | chore | BLOCKED (rules in `tools/data-pipeline/r2-cors.json`; applying them needs the bucket, E00-S02-T02) |
| E02-S02-T07 | **Synthetic** fixture dataset for tests (generated, 2 instruments × 1 quarter, realistic gaps). Never derived from licensed or demo data, because the repo is public. | chore | DONE |

#### E02-S03 — Measure and decide · `DONE`

| ID | Task | Type | Status |
|---|---|---|---|
| E02-S03-T01 | Measure partition sizes and decode time. Record whether VBAR v2 (delta encoding) is needed. | spike | DONE |

### E03 — Authentication (Google + Workers + D1) · `TODO`
Depends on: E01, E00-S02-T04/T07/T09 · Reqs: AUTH-01…10, NFR-10 · Spec: [SECURITY §3](../architecture/SECURITY.md#3-authentication)

#### E03-S01 — Server-side sign-in and sessions · `TODO`
*As a trader, I want to sign in with Google so that my access is secure without a password.*
**Acceptance:** all token and cookie security tests in TESTING-STRATEGY §7 pass. First sign-in creates a user row. Later sign-ins update `last_login_at` at most once per 24 h.

| ID | Task | Type | Status |
|---|---|---|---|
| E03-S01-T01 | D1 migration `0001_users.sql` (local, preview, prod) | feature | TODO |
| E03-S01-T02 | Google ID-token verification (`jose`, JWKS cache, iss/aud/exp/email_verified/nonce) + tests | feature | TODO |
| E03-S01-T03 | Session JWT cookie: issue, verify, sliding renew, secret rotation support | feature | TODO |
| E03-S01-T04 | `POST /api/auth/google` (verify → upsert → cookie) | feature | TODO |
| E03-S01-T05 | `GET /api/session`, `POST /api/auth/logout` | feature | TODO |
| E03-S01-T06 | CSRF middleware (Origin + JSON content type) | feature | TODO |
| E03-S01-T07 | Auth middleware (valid cookie + user exists) | feature | TODO |
| E03-S01-T08 [CHANGE] | Move API tests to `@cloudflare/vitest-pool-workers` (local D1/R2) as testing strategy §2 says. E01 runs them in plain Node because the pool needs Vitest 4 and the repo uses Vitest 5: pin a supported pair or wait for a release. | change | TODO |

#### E03-S02 — Login experience · `TODO`
*As a new visitor, I can sign in within one click and understand what is stored.*
**Acceptance:** unauthenticated users only reach login, privacy and terms. Login → app in < 2 s after Google returns.

| ID | Task | Type | Status |
|---|---|---|---|
| E03-S02-T01 | Google Identity Services button + One Tap + nonce | feature | TODO |
| E03-S02-T02 | Login page with "what we store" notice (AUTH-09) | feature | TODO |
| E03-S02-T03 | Boot session check + protected-route guard | feature | TODO |
| E03-S02-T04 | Sign-out in the user menu | feature | TODO |

#### E03-S03 — Account deletion and legal pages · `TODO`
**Acceptance:** J-08 passes. Privacy policy and terms are published.

| ID | Task | Type | Status |
|---|---|---|---|
| E03-S03-T01 | `DELETE /api/account` with confirm header | feature | TODO |
| E03-S03-T02 | Settings → Delete account (+ optional local data wipe) | feature | TODO |
| E03-S03-T03 | Privacy policy and terms pages (DPDP and GDPR basics, not financial advice) | docs | TODO |

#### E03-S04 — Abuse protection and testability · `TODO`

| ID | Task | Type | Status |
|---|---|---|---|
| E03-S04-T01 | Document and apply a Cloudflare rate-limit rule on `/api/*` (👤 applies it in the dashboard) | chore | TODO |
| E03-S04-T02 | E2E auth bypass (`E2E_AUTH=1` only) + test proving it's absent from the prod bundle | chore | TODO |

### E04 — Data delivery in the app · `TODO`
Depends on: E02-S02, E03-S01 · Reqs: DATA-01…09, NFR-01, NFR-06

#### E04-S01 — Data API · `TODO`
**Acceptance:** API tests for manifest caching/ETag and links limits pass. URLs expire ≤ 600 s.

| ID | Task | Type | Status |
|---|---|---|---|
| E04-S01-T01 | `GET /api/data/manifest` (R2 binding, browser cache 1 h, ETag, isolate memory cache) | feature | TODO |
| E04-S01-T02 | `POST /api/data/links` (stage A: presign on the R2 S3 endpoint with `aws4fetch`, ≤ 32 ids, version check, stage-agnostic response) | feature | TODO |
| E04-S01-T03 | Measure cold download latency from India, EU and US against NFR-01. If it fails, bring E12-S03-T05 forward. | test | TODO |

#### E04-S02 — Download, verify, decode and cache · `TODO`
*As a trader, I want data to load quickly with visible progress, and instantly next time.*
**Acceptance:** J-05 and J-09 pass. Cold 3-month load < 5 s. Warm < 1.5 s. ≤ 3 API calls per load.

| ID | Task | Type | Status |
|---|---|---|---|
| E04-S02-T01 | Partition planner (range + warm-up context) | feature | TODO |
| E04-S02-T02 | Data worker: parallel download with progress (segmented loader M-12) and retry/backoff | feature | TODO |
| E04-S02-T03 | sha256 verify → gunzip → VBAR decode to typed arrays | feature | TODO |
| E04-S02-T04 | IndexedDB partition cache (Dexie, LRU 500 MB) + Settings → Storage (usage, clear) | feature | TODO |

#### E04-S03 — Provenance · `TODO`

| ID | Task | Type | Status |
|---|---|---|---|
| E04-S03-T01 | Data info panel: source, bid basis, UTC, coverage, gap summary | feature | TODO |
| E04-S03-T02 | Missing-data gap markers on the chart (DATA-09) | feature | TODO |

### E05 — Charting · `TODO`
Depends on: E01, E04-S02 · Reqs: CHART-01…09

#### E05-S01 — Chart foundation · `TODO`
**Acceptance:** candles and line render with correct precision. Zoom, pan, crosshair, auto-fit and reset work with mouse and touch.

| ID | Task | Type | Status |
|---|---|---|---|
| E05-S01-T01 | Lightweight Charts integration + attribution | feature | TODO |
| E05-S01-T02 | Candle/line toggle, price precision per instrument | feature | TODO |
| E05-S01-T03 | Crosshair OHLC/time/tick-volume legend | feature | TODO |
| E05-S01-T04 | Zoom/pan/auto-fit/reset controls | feature | TODO |

#### E05-S02 — Timeframes · `TODO`
**Acceptance:** M1…W1 match the aggregation spec. Property tests pass. Switching keeps the visible time.

| ID | Task | Type | Status |
|---|---|---|---|
| E05-S02-T01 | Aggregation module (`aggregate.ts`) with NY-close D1/W1/H4 + property tests | feature | TODO |
| E05-S02-T02 | Timeframe switcher with memoised series | feature | TODO |
| E05-S02-T03 | Display timezone setting: UTC, local, New York (S) | feature | TODO |

#### E05-S03 — Trading overlays · `TODO`

| ID | Task | Type | Status |
|---|---|---|---|
| E05-S03-T01 | Position entry and SL/TP price lines | feature | TODO |
| E05-S03-T02 | Executed-trade markers (entry/exit, colour + label) | feature | TODO |

#### E05-S04 — Drawing tools (Should; first thing cut if late) · `TODO`

| ID | Task | Type | Status |
|---|---|---|---|
| E05-S04-T01 | Horizontal line primitive | feature | TODO |
| E05-S04-T02 | Trend line primitive | feature | TODO |
| E05-S04-T03 | Rectangle primitive | feature | TODO |
| E05-S04-T04 | Select/move/delete (with undo, M-11) + persist with session | feature | TODO |
| E05-S04-T05 | Drawing toolbar UX | feature | TODO |

### E06 — Replay · `TODO`
Depends on: E05-S02, E07-S01 · Reqs: RPL-01…08

#### E06-S01 — Replay controller · `TODO`
*As a trader, I want to replay history bar by bar without seeing the future.*
**Acceptance:** J-02 passes. The no-look-ahead property test passes. 100 bars/s at 60 fps.

| ID | Task | Type | Status |
|---|---|---|---|
| E06-S01-T01 | Cursor model + "visible data view" that never exposes bars after the cursor | feature | TODO |
| E06-S01-T02 | Step by timeframe and by M1 (feeding the engine every M1 bar) | feature | TODO |
| E06-S01-T03 | Play/pause/speed scheduler (rAF) | feature | TODO |
| E06-S01-T04 | Jump to date (forward, processing all bars in between) | feature | TODO |
| E06-S01-T05 | Partial higher-timeframe candle during replay | feature | TODO |
| E06-S01-T06 | End-of-range stop + "Finish session" prompt | feature | TODO |

#### E06-S02 — Replay UX · `TODO`

| ID | Task | Type | Status |
|---|---|---|---|
| E06-S02-T01 | Replay toolbar (start date picker, play↔pause morph M-05, expanding icon buttons M-06, step, speed) | feature | TODO |
| E06-S02-T02 | Keyboard shortcuts (Space, →, Shift+→, B, S) | feature | TODO |

### E07 — Simulation engine · `TODO`
Depends on: E02-S02-T01 (Bar types) · Reqs: TRD-01…11, NFR-08 · Spec: [BACKTESTING-ENGINE-SPECIFICATION](../specs/BACKTESTING-ENGINE-SPECIFICATION.md)

#### E07-S01 — Account, costs and market orders · `TODO`
**Acceptance:** golden scenarios E-01, E-06, E-07, E-09, E-11, E-15 pass.

| ID | Task | Type | Status |
|---|---|---|---|
| E07-S01-T01 | Engine types, config and account model | feature | TODO |
| E07-S01-T02 | Cost profile (fixed/historical spread with per-instrument defaults, commission, slippage) + adverse slippage direction table (§4.2) | feature | TODO |
| E07-S01-T03 | Market orders: `cursorClose`, queued when market is closed, `nextOpen` policy | feature | TODO |
| E07-S01-T04 | Submit validation and reject codes. Cost-inclusive risk-% sizing (§5.2). | feature | TODO |

#### E07-S02 — Position management · `TODO`
**Acceptance:** golden scenarios E-02…E-05, E-08, E-10, E-12…E-14 pass.

| ID | Task | Type | Status |
|---|---|---|---|
| E07-S02-T01 | SL/TP evaluation (bid/ask triggers, SL-first, gap rules) | feature | TODO |
| E07-S02-T02 | Modify and close, plus `finish()` | feature | TODO |
| E07-S02-T03 | P/L in USD incl. USDxxx conversion, cents rounding | feature | TODO |
| E07-S02-T04 | Margin, free margin, margin level, stop-out cascade | feature | TODO |

#### E07-S03 — Determinism and verification · `TODO`
**Acceptance:** E-16…E-18 and all §4 invariants pass. Core coverage ≥ 90%.

| ID | Task | Type | Status |
|---|---|---|---|
| E07-S03-T01 | Action log + restore-by-replay | feature | TODO |
| E07-S03-T02 | Golden scenario fixtures E-01…E-18 | test | TODO |
| E07-S03-T03 | Property-based invariants (accounting, equity, no look-ahead) | test | TODO |
| E07-S03-T04 | Execution assumptions text generated from engine config (for TRD-11) | feature | TODO |

### E08 — Trading UI · `TODO`
Depends on: E06-S01, E07-S02 · Reqs: TRD-01…11

#### E08-S01 — Order entry · `TODO`
*As a trader, I place a buy or sell with SL/TP and see my risk before I click.*
**Acceptance:** risk in USD and R:R shown before submit. Every reject code has a readable message.

| ID | Task | Type | Status |
|---|---|---|---|
| E08-S01-T01 | Order panel: side, lots / risk %, SL/TP by price or pips, risk and R:R preview | feature | TODO |
| E08-S01-T02 | Reject messages and inline validation | feature | TODO |

#### E08-S02 — Positions and history · `TODO`

| ID | Task | Type | Status |
|---|---|---|---|
| E08-S02-T01 | Open positions table with modify SL/TP and close | feature | TODO |
| E08-S02-T02 | Closed trades table | feature | TODO |
| E08-S02-T03 | Drag SL/TP lines on the chart (S) | feature | TODO |

#### E08-S03 — Account bar and assumptions · `TODO`

| ID | Task | Type | Status |
|---|---|---|---|
| E08-S03-T01 | Live balance/equity/margin/free margin/margin level bar (M-03 when paused, instant while fast replay) | feature | TODO |
| E08-S03-T02 | "Execution assumptions" panel (TRD-11) | feature | TODO |

### E09 — Analytics and results · `TODO`
Depends on: E07-S03 · Reqs: ANL-01…08

#### E09-S01 — Metrics · `TODO`
**Acceptance:** E-16 passes. All formulas match engine spec §8.

| ID | Task | Type | Status |
|---|---|---|---|
| E09-S01-T01 | Analytics module (`src/core/analytics`) | feature | TODO |
| E09-S01-T02 | Equity/balance series + LTTB downsampling | feature | TODO |

#### E09-S02 — Results page · `TODO`
*As a trader, I understand my performance at a glance after finishing.*
**Acceptance:** J-01 ends on this page with correct values. The disclaimer is always visible.

| ID | Task | Type | Status |
|---|---|---|---|
| E09-S02-T01 | Summary cards (ANL-01…04) with count-up numbers (M-03) | feature | TODO |
| E09-S02-T02 | Equity and balance curve chart | feature | TODO |
| E09-S02-T03 | Trade history table: sort with animated rows (M-08), filter, show on chart | feature | TODO |
| E09-S02-T04 | Disclaimer banner + assumptions (ANL-08) | feature | TODO |
| E09-S02-T05 | Live mini-stats during replay (S) | feature | TODO |

### E10 — Sessions, persistence and JSON · `TODO`
Depends on: E04-S01 (manifest), E07-S03-T01 · Reqs: SES-01…11, EXP-01…05

#### E10-S01 — Session setup · `TODO`
*As a beginner, I can start a session in ≤ 3 clicks with sensible defaults.*
**Acceptance:** SES-11 is checked in a usability test. Ranges are limited to manifest coverage.

| ID | Task | Type | Status |
|---|---|---|---|
| E10-S01-T01 | New-session wizard (instrument, range, account, **editable cost profile with defaults**, sizing) and directional step slides (M-07) | feature | TODO |
| E10-S01-T03 | Edit the cost profile during a session (applies to new orders, logged as an action) + save personal defaults per instrument (SES-13, S) | feature | TODO |
| E10-S01-T02 | Session list: expanding cards (M-04), drag reorder (M-09), rename, delete with undo (M-11) | feature | TODO |

#### E10-S02 — Local persistence · `TODO`
**Acceptance:** J-04 passes.

| ID | Task | Type | Status |
|---|---|---|---|
| E10-S02-T01 | Dexie schema (`sessions`, `partitions`, `settings`) + debounced autosave | feature | TODO |
| E10-S02-T02 | Restore session on reload (engine restore-by-replay) | feature | TODO |
| E10-S02-T03 [CHANGE] | Move the motion preference (`src/ui/motion/motion-preference.ts`, localStorage key `vooruit.motion`) into the Dexie `settings` store, keeping the old value | change | TODO |

#### E10-S03 — JSON export and import · `TODO`
**Acceptance:** J-03 passes. Invalid files show human-readable errors. Unknown major versions are refused.

| ID | Task | Type | Status |
|---|---|---|---|
| E10-S03-T01 | Zod schema `SessionFileV1` (`src/core/schema/session-file.ts`) | feature | TODO |
| E10-S03-T02 | Export download (`.vooruit.json`) | feature | TODO |
| E10-S03-T03 | Import: validate, version policy, rebuild analytics | feature | TODO |
| E10-S03-T04 | Read-only mode when the dataset version is unavailable (S) | feature | TODO |

### E11 — Telemetry and consent · `TODO`
Depends on: E03-S02, E00-S02-T08 · Reqs: TEL-01…05

#### E11-S01 — Consent · `TODO`
**Acceptance:** J-06 passes. No GA network calls before consent.

| ID | Task | Type | Status |
|---|---|---|---|
| E11-S01-T01 | Cookie banner + Consent Mode v2 (default denied) | feature | TODO |
| E11-S01-T02 | "Cookie settings" footer link to change consent | feature | TODO |

#### E11-S02 — Funnel events · `TODO`
**Acceptance:** all TEL-03 events appear in GA4 DebugView. A unit test blocks email or PII parameters.

| ID | Task | Type | Status |
|---|---|---|---|
| E11-S02-T01 | `services/ga` wrapper with `user_id` = Vooruit UUID and a parameter allow-list | feature | TODO |
| E11-S02-T02 | Instrument the funnel events across features | feature | TODO |
| E11-S02-T03 | PII guard test | test | TODO |

### E12 — Launch readiness and feedback · `TODO`
Depends on: E01–E11, E00-S03 · Reqs: NFR-01…15, FDB-01…03 · Launch: **14 Jan 2027**

#### E12-S01 — Quality gates · `TODO`
**Acceptance:** LB-3 passes. Performance budgets met. 0 serious axe violations. Security checklist complete.

| ID | Task | Type | Status |
|---|---|---|---|
| E12-S01-T01 | Cross-browser E2E (Chromium, Firefox, WebKit) | test | TODO |
| E12-S01-T02 | Performance budget verification (NFR-01…03) | test | TODO |
| E12-S01-T03 | Accessibility pass (axe + keyboard) | test | TODO |
| E12-S01-T04 | Security release checklist (SECURITY §11) | chore | TODO |

#### E12-S02 — Help and onboarding · `TODO`

| ID | Task | Type | Status |
|---|---|---|---|
| E12-S02-T01 | Help page: assumptions, data provenance, backtest limits (FDB-03) | docs | TODO |
| E12-S02-T02 | First-run tour (S) | feature | TODO |
| E12-S02-T03 | Feedback link everywhere (FDB-02) | feature | TODO |
| E12-S02-T04 | Landing/login page copy and visuals | feature | TODO |

#### E12-S03 — Operations · `TODO`

| ID | Task | Type | Status |
|---|---|---|---|
| E12-S03-T01 | Client error reporting via Workers Logs (no PII) | feature | TODO |
| E12-S03-T02 | Cost and usage checklist (Workers, D1, R2 dashboards; 70k/day trigger) | chore | TODO |
| E12-S03-T03 | Production deploy + smoke test | chore | TODO |
| E12-S03-T04 | Moderated usability test with ≥ 5 traders (release criterion) | test | TODO |
| E12-S03-T05 | Stage B data delivery: data Worker on `data.<domain>` with HMAC tokens + edge cache (ADR-015). Needs a custom domain. | feature | TODO |

#### E12-S04 — Launch and feedback campaign (14 – 31 Jan) · `TODO`

| ID | Task | Type | Status |
|---|---|---|---|
| E12-S04-T01 | 👤 Launch posts: Telegram, Instagram, YouTube Shorts | owner | TODO |
| E12-S04-T02 | Weekly triage: feedback → `[BUG]`/`[CHANGE]` tasks | chore | TODO |
| E12-S04-T03 | Split the Phase 2 stories (E13–E16) into tasks | planning | TODO |

---

## 5. Phase 2: Ownership (Feb 2027), stories

### E13 — Google Drive sync · `TODO` (DRV-01…06)
- **E13-S01** Connect Drive (`drive.file` token client) and pick or create the Vooruit folder with Picker
- **E13-S02** Create, read, update and download session files in the folder
- **E13-S03** Automatic sync: offline queue, retry, duplicate and conflict handling
- **E13-S04** Disconnect, revoked-access handling, access explanation UI

### E14 — Custom data upload · `TODO` (UPL-01…04)
- **E14-S01** Upload and parse CSV/JSON (MT5/MT4/generic), with column mapping
- **E14-S02** Timestamp and timezone configuration, validation report and preview
- **E14-S03** Store as a local VBAR dataset and use it in sessions

### E15 — Multi-market instrument model · `TODO` (MKT-01)
- **E15-S01** Instrument metadata for stocks, futures, commodities and indices
- **E15-S02** Trading sessions and calendars per market for gap classification and D1 boundaries

### E16 — Engine and UX improvements · `TODO` (TRD-12, SES-12)
- **E16-S01** Pending orders (limit/stop), partial close, trailing stop
- **E16-S02** Non-USD account currencies
- **E16-S03** January feedback fixes, chart/replay performance, responsive polish

## 6. Phase 3: Intelligence (Mar 2027), stories

### E17 — Built-in indicators · `TODO` (IND-01/02)
- **E17-S01** Incremental indicator framework (no look-ahead, replay-aware)
- **E17-S02** First 8: SMA, EMA, RSI, MACD, Bollinger, ATR, Stochastic, VWAP
- **E17-S03** Remaining ~12 as they pass tests
- **E17-S04** Indicator UI: add/remove, parameters, style, presets

### E18 — Custom indicator runtime · `TODO` (CIND-01…03)
- **E18-S01** Spike: sandboxed iframe + Worker vs QuickJS-WASM (ADR-011)
- **E18-S02** Indicator API + developer docs
- **E18-S03** In-app code editor (stored in IndexedDB)
- **E18-S04** Load sources from Drive (picked files)

### E19 — Strategy engine · `TODO` (STR-01/02)
- **E19-S01** Strategy API (order intents only)
- **E19-S02** Replay mode execution
- **E19-S03** Full backtest mode in `engine.worker.ts` (NFR-04)

### E20 — Strategy visualisation and analytics · `TODO` (STR-03/04)
- **E20-S01** Signal, entry/exit, SL/TP and position markers
- **E20-S02** Extended analytics: distribution, Sharpe, Sortino, exposure

## 7. Phase 4 backlog (unscheduled)

Visual strategy builder · optimisation · walk-forward testing · advanced risk analytics · Python (Pyodide) · community publishing, profiles, forks · paper trading · more markets · broker integrations.
