# Vooruit — System Architecture

> Status: Approved baseline · Version 1.0 · 2026-12-09
> Related: [SECURITY](SECURITY.md) · [MARKET-DATA-SPECIFICATION](../specs/MARKET-DATA-SPECIFICATION.md) · [BACKTESTING-ENGINE-SPECIFICATION](../specs/BACKTESTING-ENGINE-SPECIFICATION.md) · [REQUIREMENTS](../product/REQUIREMENTS.md)

## 1. Architecture in one paragraph

Vooruit is a **local-first single-page app**. Everything heavy runs **in the user's browser**: data decoding, timeframe aggregation, charting, replay, trade simulation and analytics. The only server side is a thin **Cloudflare Pages Functions API** (Workers runtime). It does three things: Google sign-in verification, user records in **D1**, and short-lived signed download links to market data in **R2**. Sessions live in IndexedDB and are exported as versioned JSON. In Phase 2 they can also sync to the user's own Google Drive. This is why the system costs **$0** until scale and stays under **$50/month** at ~2M registered users.

## 2. System context

```mermaid
flowchart LR
  U[Trader's browser<br/>React SPA + Web Workers + IndexedDB]
  subgraph CF[Cloudflare]
    P[Pages<br/>static app, free & unlimited]
    F[Pages Functions /api/*<br/>Workers runtime]
    D[(D1<br/>users)]
    R[(R2<br/>market-data partitions)]
  end
  G[Google Identity Services<br/>sign-in]
  GD[Google Drive API<br/>Phase 2, from browser]
  GA[Google Analytics 4]

  U -- HTML/JS/CSS --> P
  U -- "/api/session, /api/auth/*, /api/data/*" --> F
  F --> D
  F -- "R2 binding (manifest)\n+ presigns URLs" --> R
  U -- "GET presigned URL\n(R2 S3 endpoint, no CDN cache)" --> R
  U -- "ID token (popup / One Tap)" --> G
  F -- "verify token (Google JWKS)" --> G
  U -- "drive.file (token client)" --> GD
  U -- events (after consent) --> GA
```

## 3. Components

| Component | Technology | Responsibility |
|---|---|---|
| Web app | React 19 + TypeScript + Vite, Tailwind CSS v4 | UI, routing, state |
| UI kit | shadcn/ui (Radix) restyled with Vooruit tokens, lucide-react icons, Sonner toasts | Accessible components we own ([UI-DESIGN-SYSTEM](../specs/UI-DESIGN-SYSTEM.md)) |
| Motion | Motion (`motion/react`, LazyMotion), NumberFlow, dnd-kit | Interruptible animations, count-ups, drag and drop |
| Tables | TanStack Table + TanStack Virtual | Large sortable trade histories |
| Charting | TradingView Lightweight Charts (v5, plugins for drawings and markers) | Candles/line, scales, crosshair, primitives |
| Core (pure TS) | No React or DOM | Simulation engine, aggregation, analytics, data decode, schemas |
| Data worker | Web Worker | Download, checksum, gunzip, decode partitions |
| Local storage | IndexedDB via Dexie | Sessions, partition cache, settings, drawings |
| State | Zustand | UI state and snapshots of engine state |
| Validation | Zod | JSON import, API payloads, manifest |
| API | Cloudflare Pages Functions (`functions/api/*`) | Auth, user record, manifest, presigned links |
| Database | Cloudflare D1 (SQLite) | `users` table only |
| Object storage | Cloudflare R2 | Versioned market-data partitions and manifest |
| Auth provider | Google Identity Services (ID token) | Identity; no passwords |
| Analytics | GA4 + Consent Mode v2 | Product funnel |
| Data pipeline | Node.js CLI (`tools/data-pipeline`) | MT5 CSV → validated, UTC, binary partitions + manifest + quality report |
| CI | GitHub Actions (free for public repos) | Lint, type-check, unit, E2E, pipeline tests |
| Deploy | Cloudflare Pages Git integration | Preview per branch, production from `main` |

## 4. Repository layout

```
/
├─ CLAUDE.md                  # AI entry pointer → docs/AI-CONTEXT-MAP.md
├─ README.md
├─ vision/PROJECT_IDEA.md     # original idea (historical)
├─ docs/
│  ├─ AI-CONTEXT-MAP.md       # START HERE (AI + humans)
│  ├─ product/                # vision, roadmap, requirements
│  ├─ architecture/           # this file, security
│  ├─ specs/                  # market data, engine, testing
│  └─ lifecycle/              # LIFECYCLE-SUMMARY, PROJECT-SUMMARY, TASK-LOG
├─ src/
│  ├─ app/                    # router, providers, layout, route guards
│  ├─ features/
│  │  ├─ auth/  session/  chart/  replay/  trading/
│  │  ├─ analytics/  export/  settings/  telemetry/  help/
│  ├─ core/                   # PURE TypeScript (no React/DOM/network)
│  │  ├─ engine/              # simulation engine (shared manual + automated)
│  │  ├─ market-data/         # decode, aggregate, gap classification, instrument meta
│  │  ├─ analytics/           # metrics formulas
│  │  └─ schema/              # Zod schemas: session file, manifest, API DTOs
│  ├─ workers/                # data.worker.ts (P1), engine.worker.ts (P3)
│  ├─ services/               # api client, db (Dexie), ga
│  └─ ui/                     # primitives/ (shadcn, restyled), motion/, theme.css
├─ functions/
│  ├─ api/                    # route handlers (file-based routing)
│  └─ _lib/                   # jwt, google-verify, presign, db, http helpers
├─ migrations/                # D1 SQL migrations (0001_users.sql, …)
├─ tools/data-pipeline/       # Node CLI + tests
├─ tests/e2e/                 # Playwright
├─ public/                    # static assets, _headers, _routes.json
└─ wrangler.toml              # bindings: DB (D1), DATA (R2); vars
```

**Dependency rules** (enforced by ESLint `import/no-restricted-paths`):

1. `src/core/**` imports nothing from `features`, `services`, `app`, `ui`, React or the DOM.
2. `src/features/<a>` does not import from `src/features/<b>` internals. Shared code moves to `core`, `ui` or `services`.
3. `functions/**` may import only `src/core/schema/**` from `src/`.
4. Only `src/services/api` calls `/api/*`. Only `src/services/ga` calls gtag.

## 5. Front-end architecture

### 5.1 Main flows

| Flow | Steps |
|---|---|
| Boot | Load app → `GET /api/session` → 200: app, 401: login page |
| New session | Wizard (instrument, range, account) → `GET /api/data/manifest` (cached 1 h) → create session in IndexedDB |
| Load data | Compute needed partitions (range + warm-up context) → check IndexedDB cache → `POST /api/data/links` for misses → data worker downloads directly from R2, verifies, decodes and caches → `data_loaded` |
| Replay | Scheduler (rAF) advances the cursor N M1 bars per frame → `engine.step(bar)` per M1 bar → aggregator updates the current-timeframe candle → chart `update()` → store snapshot (throttled 10 Hz) |
| Trade | UI → `engine.submit(orderIntent)` → fill per engine rules (cursor bar close, or next open if the market is closed) → events → panels + chart markers → autosave |
| Finish | `engine.finish()` → analytics computed from the trade ledger and equity series → results page |
| Export/import | Session → `SessionFileV1` (Zod) → download. Import → validate → rebuild analytics |

### 5.2 Replay and engine contract

- The engine is a deterministic state machine: `step(m1Bar)`, `submit(intent)`, `modify(id, sl, tp)`, `close(id)`, `snapshot()`, `events()`.
- The engine **never** sees a bar after the cursor. The replay controller is the only thing that feeds bars.
- The same engine runs inside `engine.worker.ts` for Phase 3 full backtests. Strategies talk to it only through order intents.

### 5.3 Rendering performance rules

- Decode once into typed arrays (`Int32Array`, `Uint32Array`). Aggregated timeframes are computed lazily and memoised per timeframe.
- The chart gets incremental `update()` calls during replay, never a full `setData()` per frame.
- Store snapshots are throttled. React re-renders are limited to panels subscribed to the specific slices that changed.

## 6. API (Pages Functions)

Same origin as the app (`/api/*`), so there is no CORS for the app. `public/_routes.json` limits Functions to `/api/*`, so **static assets never invoke a Function** (free).

| Method & path | Auth | Purpose | D1 | R2 |
|---|---|---|---|---|
| `POST /api/auth/google` | — | Body `{credential, nonce}` → verify Google ID token → upsert user → `Set-Cookie: vr_session` → `{user}` | 1 read, ≤1 write | — |
| `GET /api/session` | cookie | Returns `{user}`. Re-issues the cookie if older than 24 h. | 1 read, ≤1 write/day | — |
| `POST /api/auth/logout` | cookie | Clears cookie | — | — |
| `DELETE /api/account` | cookie + `X-Vooruit-Confirm` header | Deletes user row, clears cookie | 1 write | — |
| `GET /api/data/manifest` | cookie | Current dataset manifest. Browser-cached 1 h (`Cache-Control: private, max-age=3600`) + ETag. Kept in isolate memory between requests. No edge cache until ADR-015. | — | 1 read (on isolate cache miss) |
| `POST /api/data/links` | cookie | Body `{datasetVersion, partitionIds[≤32]}` → `{links:[{id,url,expiresAt}]}`. Presigned GETs valid 10 min. | 1 read | 0 (signing is local) |

Errors use one shape: `{error: {code, message}}` with HTTP 400/401/403/404/429/500.

## 7. Data model

### 7.1 D1

```sql
-- migrations/0001_users.sql
CREATE TABLE users (
  id             TEXT PRIMARY KEY,          -- UUID v7, also GA4 user_id
  google_sub     TEXT NOT NULL UNIQUE,      -- Google subject id
  email          TEXT NOT NULL,
  created_at     INTEGER NOT NULL,          -- unix ms UTC
  last_login_at  INTEGER NOT NULL           -- unix ms UTC, updated ≤ 1×/24 h
);
CREATE INDEX idx_users_created_at ON users(created_at);
```

That's all. Sessions, trades and drawings are **never stored on the server**.

### 7.2 R2 layout

```
vooruit-market-data/
  datasets/current.json                       # {"datasetVersion":"2026.12.1"}
  datasets/2026.12.1/manifest.json
  datasets/2026.12.1/forex/EURUSD/M1/2023-Q1.vbar.gz
  …
  datasets/2026.12.1/metals/XAUUSD/M1/2026-Q4.vbar.gz
  datasets/2026.12.1/quality/EURUSD.json      # full gap list & checks
```

Dataset versions are **immutable**. Corrections create a new version. Format details: [MARKET-DATA-SPECIFICATION](../specs/MARKET-DATA-SPECIFICATION.md).

### 7.3 Browser (IndexedDB via Dexie, database `vooruit`)

| Store | Key | Content |
|---|---|---|
| `sessions` | `id` | Session config, engine state, ledger, drawings, replay cursor |
| `partitions` | `[datasetVersion, partitionId]` | Compressed partition bytes + sha256 + lastAccess (LRU, default cap 500 MB) |
| `settings` | `key` | UI preferences, consent state |
| `drive` (P2) | `key` | Folder id, sync queue |

### 7.4 Data delivery path (private data vs CDN caching)

Two Cloudflare facts shape this:
1. R2 objects only get **Cloudflare CDN caching when served through a custom domain**, and connecting a custom domain to a bucket makes it **public** unless more access controls are added.
2. **S3 presigned URLs only work on the R2 S3 API endpoint** (`<account>.r2.cloudflarestorage.com`), **not on custom domains**, and they are not CDN-cached.

So "private bucket + presigned URLs" and "CDN delivery" are separate options. Vooruit uses them in two stages:

| Stage | Path | Private? | CDN cache? | Cost per download | When |
|---|---|---|---|---|---|
| **A: Phase 1 (default)** | Browser → presigned URL → R2 S3 endpoint | Yes (signed, 10 min) | **No** | 1 Class B op (10M/month free, then $0.36/M) | From launch on `*.pages.dev`. No domain needed. |
| **B: Go-live upgrade (ADR-015)** | Browser → `data.<domain>/<key>?t=<hmac token>` → data Worker → edge cache → R2 binding on a miss | Yes (token checked by the Worker; bucket has no public domain) | **Yes**, per data centre | 1 Worker request (~$0.30/M after the free tier). Edge cache hits avoid R2 ops. | When a custom domain is added, or earlier if stage A misses NFR-01 |

Both stages share one interface: `POST /api/data/links` returns `{id, url, expiresAt}`. The browser doesn't care which stage made the URL, so switching from A to B needs **no client change**.

Stage A latency comes from the bucket's region. The bucket is created with location hint **APAC** (primary audience; E00-S02-T02). Cold-load latency is measured from India, EU and US in E04-S01-T03. If NFR-01 (< 5 s cold) fails, stage B is brought forward.

Notes:
- Each presigned URL is unique, so the browser HTTP cache can't reuse it. Vooruit caches partitions in IndexedDB by `datasetVersion + partitionId` instead (DATA-06).
- The Cache API is not reliable on `*.workers.dev` / `*.pages.dev` hostnames, so no edge caching is assumed until there is a custom domain.

## 8. Environments and configuration

| Env | URL | Branch | Data |
|---|---|---|---|
| Local | `http://localhost:8788` (`wrangler pages dev` serving the Vite build; Vite dev on :5173 proxies `/api`) | any | Local D1 + local R2 (sample partitions) |
| Preview | `https://<branch>.vooruit.pages.dev` (the `develop` alias is registered in Google OAuth) | non-main | Shared preview D1 + same R2 bucket |
| Production | `https://vooruit.pages.dev` → custom domain later | `main` | Production D1 + R2 |

| Name | Where | Secret? |
|---|---|---|
| `GOOGLE_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID` | Pages env var / build var | No |
| `VITE_GA_MEASUREMENT_ID` | build var | No |
| `SESSION_SECRET` (≥ 32 random bytes) | Pages secret / `.dev.vars` | **Yes** |
| `R2_ACCOUNT_ID`, `R2_BUCKET` | Pages env var | No |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | Pages secret / `.dev.vars` | **Yes** |
| `DB` | D1 binding | — |
| `DATA` | R2 binding | — |

`.dev.vars`, `.env*` and raw data are git-ignored. Secrets are entered by the owner in the Cloudflare dashboard or with `wrangler pages secret put`. They are never typed into chat or committed.

## 9. Cost model and budget guardrails

**Budget:** $0/month until real scale. **≤ $50/month** at ~2M registered users. A custom domain (≈ $10/year) is outside this budget.

### 9.1 Free tiers we rely on (check the current values at E12)

| Service | Free allowance |
|---|---|
| Cloudflare Pages static | Unlimited requests and bandwidth |
| Workers / Pages Functions | 100k requests/day, 10 ms CPU per request (requests **fail** above this; they are not billed) |
| D1 | 5M rows read/day, 100k rows written/day, 5 GB |
| R2 | 10 GB-month storage, 1M Class A + 10M Class B ops/month, **zero egress fees** (a card is required to enable R2) |
| Google Identity Services, Drive API, GA4 | Free |
| GitHub Actions | Free for public repos (2,000 min/month if private) |

Paid levels if needed: Workers Paid **$5/month** includes 10M requests (+$0.30/M), 30M CPU-ms (+$0.02/M), D1 25B reads/50M writes. R2 Class B $0.36/M beyond the free tier.

### 9.2 Projection

Assumptions: 20 session loads per active user per month, ≤ 3 Worker requests per load (NFR-06), ~8 partition downloads per active user per month (everything else is cache hits), ~3 ms CPU per request.

| Scale | Worker requests/month | Estimated cost |
|---|---|---|
| Launch (≤ 1k daily users) | ≤ 90k/day peak | **$0** |
| ~30k daily users | ~100k/day → switch to Workers Paid | **$5** |
| 2M registered ≈ 400k monthly active | ~24M | **≈ $10** |
| Worst case: 2M monthly active | ~120M | **≈ $35–50** |

### 9.3 Guardrails (design rules that keep the budget)

| # | Rule |
|---|---|
| G1 | No Worker calls during replay, trading or analytics. All of it is local. |
| G2 | ≤ 3 API calls per session load. The manifest is browser-cached with an ETag and memory-cached in the Function isolate. |
| G3 | Quarterly partitions. Immutable and cached in IndexedDB by dataset version, so they are never re-downloaded. |
| G4 | D1 writes only at signup, account deletion and a ≤ 1×/24 h login touch. |
| G5 | `_routes.json` keeps static assets out of Functions. |
| G6 | Phase 1: downloads go **directly** from the private bucket via presigned URLs on the R2 S3 endpoint. That costs one Class B op per download and gets **no CDN caching**. IndexedDB caching makes repeat downloads rare. Edge delivery comes later (ADR-015, §7.4). |
| G7 | A Cloudflare rate-limiting rule on `/api/*` blocks abuse that would burn quota. |
| G8 | Workers analytics reviewed weekly after launch. Switch to Workers Paid at 70k requests/day. After that, billing notifications at $10/$25/$40 (Cloudflare has no hard spend cap). |

## 10. Architecture decision records (ADR)

| ADR | Decision | Why | Alternatives rejected |
|---|---|---|---|
| 001 | **Cloudflare only** (Pages, Functions, D1, R2) | Free static bandwidth, zero R2 egress, commercial use allowed on the free plan, one vendor | Vercel (Hobby plan is non-commercial, 100 GB bandwidth) |
| 002 | **Own Google sign-in on Workers + D1** | No per-user pricing: ≈ $10–50 at 2M users vs ≈ $1k–6k on Supabase | Supabase Auth ($0.00325 per MAU above 100k) |
| 003 | **Local-first**: sessions only in browser/Drive | $0 storage, privacy, offline | Server-side session DB |
| 004 | **UTC, integer-point, quarterly binary gzip partitions** | Exact prices, small files, few R2 ops | Monthly CSV/JSON, Parquet (heavy decoder) |
| 005 | **Phase 1: login-gated data via 10-min presigned URLs on the R2 S3 endpoint** (no CDN cache) | One Worker call per load, bucket stays private, works without a custom domain, $0 | Public custom domain on the bucket (makes the data public), presigned URLs on a custom domain (not supported by R2) |
| 006 | **Execution on M1 bid bars, ask = bid + spread, worst case inside a bar** | Simple, conservative, documented | Tick simulation (no tick data) |
| 007 | **GA4 + Consent Mode v2, own UUID as user_id** | Free; no PII to Google | Email as id |
| 008 | **Drive via `drive.file` + Picker** (P2) | Non-sensitive scope, no paid security assessment | `drive` / `drive.readonly` (restricted scopes) |
| 009 | **Pages Functions (same origin)** rather than a separate Worker | No CORS, one deploy, first-party cookie | Separate `api.` Worker (possible later with no client change except base URL) |
| 010 | **Higher timeframes aggregated in the browser from M1** | Single source of truth, no look-ahead risk | Pre-aggregated files (option later for long-range context) |
| 011 | **Sandboxed-iframe + Worker isolation for user code** (P3, spike in E18) | Opaque origin, no cookies or storage, killable | Plain Web Worker (not a security boundary), `eval` |
| 012 | **shadcn/ui on Radix + Tailwind v4** | Ready-made accessible components we own and restyle. No custom component boilerplate. | Hand-built components, MUI/Chakra (heavier, harder to theme) |
| 013 | **Motion + NumberFlow + dnd-kit + Sonner** for the 12 motion patterns | Interruptible springs, layout/FLIP, accessible drag and drop, undo toasts | CSS-only (no shared layout, not interruptible), react-beautiful-dnd (unmaintained) |
| 014 | **Theme: grey black + neon purple + ice white** | Black dominant. The accent doesn't clash with green/red buy-sell and P/L semantics. | Burgundy, cherry and crimson palettes (red accent reads as "loss") |
| 015 | **At go-live with a custom domain: edge delivery through a data Worker** (`data.<domain>`) that checks a short-lived HMAC token from `/api/data/links`, serves from the edge cache, and falls back to the R2 binding. The bucket stays private. | CDN caching without making data public. ~1 Worker request per partition (≈ $5/month at 2M MAU, within budget). | WAF token authentication (needs a paid plan), Cloudflare Access (built for staff, not end users) |

## 11. Phase 2 and 3 extensions

- **Drive (P2):** browser-only. A GIS token client asks for `drive.file` → Picker selects a folder → Drive REST v3 multipart upload/update of `*.vooruit.json`. The token stays in memory. Sync queue in IndexedDB. No server involvement, so no extra cost.
- **Custom data (P2):** Papa Parse in the data worker → the same normalisation pipeline as `tools/data-pipeline` (shared code in `src/core/market-data/normalise`) → stored locally.
- **Indicators and strategies (P3):** built-in indicators live in `src/core/indicators` (pure, incremental). User code runs in the sandbox ([SECURITY §7](SECURITY.md#7-user-code-isolation-phase-3)) and talks to `engine.worker.ts` through a message API that only accepts typed order intents.
