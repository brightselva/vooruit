# Vooruit — AI Context Map (START HERE)

> The entry point for any AI assistant or new contributor. Read this file first and then **only** the files your task needs. Don't scan the whole codebase to understand the project.
> Keep this file short (< 200 lines). It routes to other files and does not copy them. Last updated: 2026-12-10 (after E02).

## 1. The project in 6 lines

- **Vooruit**: a free, browser-based trading **replay and backtesting** platform (Forex + gold/silver first).
- Users **must sign in with Google**, pick an instrument and date range, **replay** M1 history, place **simulated trades**, and get **analytics**. Phase 3 adds indicators and automated strategies.
- **Local-first**: all charting, replay, simulation and analytics run in the browser. Sessions live in IndexedDB, are exported as versioned JSON, and sync to Google Drive in Phase 2.
- **Cloudflare only**: Pages (app) + Pages Functions (`/api/*`) + D1 (users) + R2 (market data via presigned links). **Budget: $0 until scale, ≤ $50/month at 2M users.**
- Data: **MT5 demo-account M1 export** (server/operator TBC), 9 instruments, Jan 2023 → Nov/Dec 2026, converted to UTC (server = New York + 7h). **Not publishable until licence resolved (LB-1); local dev only.**
- Repo: `github.com/brightselva/vooruit` (public during the MVP). Launch: **14 Jan 2027**.

## 2. Where to look (by intent)

| I need to… | Read |
|---|---|
| Understand the product, audience, principles | [product/PRODUCT-VISION.md](product/PRODUCT-VISION.md) |
| Know phases, dates, scope, launch blockers | [product/PRODUCT-ROADMAP.md](product/PRODUCT-ROADMAP.md) |
| Find exact functional/non-functional requirements (IDs like `TRD-03`) | [product/REQUIREMENTS.md](product/REQUIREMENTS.md) |
| Understand components, folders, API, D1 schema, envs, **cost guardrails**, ADRs | [architecture/SYSTEM-ARCHITECTURE.md](architecture/SYSTEM-ARCHITECTURE.md) |
| Work on auth, cookies, secrets, CSP, privacy, user-code sandbox | [architecture/SECURITY.md](architecture/SECURITY.md) |
| Work on data: CSV source, validation, timezone, VBAR format, manifest, aggregation | [specs/MARKET-DATA-SPECIFICATION.md](specs/MARKET-DATA-SPECIFICATION.md) |
| Work on fills, SL/TP, spread, margin, P/L, analytics formulas, session JSON | [specs/BACKTESTING-ENGINE-SPECIFICATION.md](specs/BACKTESTING-ENGINE-SPECIFICATION.md) |
| Write tests, check Definition of Done, CI, bug severity | [specs/TESTING-STRATEGY.md](specs/TESTING-STRATEGY.md) |
| Build UI: shadcn components, theme colours, the 12 motion patterns (M-01…M-12) | [specs/UI-DESIGN-SYSTEM.md](specs/UI-DESIGN-SYSTEM.md) |
| Code style, TypeScript/React rules, no-boilerplate policy, commits and reviews | [specs/ENGINEERING-STANDARDS.md](specs/ENGINEERING-STANDARDS.md) |
| **See what to build next and its status** (epics → stories → tasks) | [lifecycle/LIFECYCLE-SUMMARY.md](lifecycle/LIFECYCLE-SUMMARY.md) |
| See what happened in previous runs (changes, issues, decisions) | [lifecycle/PROJECT-SUMMARY.md](lifecycle/PROJECT-SUMMARY.md) |
| See per-task timing and notes | [lifecycle/TASK-LOG.md](lifecycle/TASK-LOG.md) |
| Run the app, tests and checks locally | [../README.md](../README.md#local-development) |
| Guide the owner through account, secret and licence setup (E00) | [lifecycle/E00-OWNER-SETUP-GUIDE.md](lifecycle/E00-OWNER-SETUP-GUIDE.md) |
| Read the original idea (historical, superseded by the docs above) | [../vision/PROJECT_IDEA.md](../vision/PROJECT_IDEA.md) |

## 3. Current state (read these three for "where are we?")

1. **Status:** [LIFECYCLE-SUMMARY §2 Dashboard](lifecycle/LIFECYCLE-SUMMARY.md#2-dashboard)
2. **Latest run and open issues:** the top of [PROJECT-SUMMARY](lifecycle/PROJECT-SUMMARY.md)
3. **Latest task timings:** the bottom of [TASK-LOG](lifecycle/TASK-LOG.md)

Snapshot on 2026-12-10: docs baseline done (E00-S01). **E01 built** on `feat/E01-tooling-skeleton` ([PR #4](https://github.com/brightselva/vooruit/pull/4), 21/22 tasks; deploy check waits on owner setup E00-S02). **E02 built** on `feat/E02-data-pipeline` (11/17 tasks): the real MT5 export builds, verifies and measures locally into 144 VBAR partitions (`.data-out/`, git-ignored, never published). Waiting on the owner: R2 bucket/tokens, the data licence (E00-S03, blocks the real upload), metal contract sizes, a timezone reference file. The Google client ID is configured (`wrangler.toml`, `.env.example`). Next build work: **E03** (auth, needs D1 ids and `SESSION_SECRET` from E00-S02), **E05/E07** (charting, engine; the Bar types and decoder exist).

## 4. How to execute work

When asked to **"execute E07"**, **"execute E07-S02"** or **"execute E07-S02-T03"**:
1. Follow the protocol in [LIFECYCLE-SUMMARY §1.3](lifecycle/LIFECYCLE-SUMMARY.md#13-execution-protocol-execute-id).
2. Read only the requirement IDs and spec sections the item links to, plus the code folders in §5 below.
3. Times always come from `date "+%Y-%m-%d %H:%M:%S %Z"`.
4. Update **LIFECYCLE-SUMMARY** (status), **TASK-LOG** (per task) and **PROJECT-SUMMARY** (per run). Commit with the IDs in the message.

## 5. Code map (each folder has a README)

| Area | Folder | Spec |
|---|---|---|
| App shell, routing, guards | `src/app/` | Architecture §5 |
| Features (auth, session, chart, replay, trading, analytics, export, settings, telemetry, help) | `src/features/<name>/` | Requirements §2 |
| **Pure core** (engine, market-data, analytics, schema, `result.ts`). No React/DOM. `market-data/` and `schema/manifest.ts` exist; engine and analytics start in E07/E09. | `src/core/` | Engine spec, data spec |
| Web Workers (data decode; P3 engine) | `src/workers/` | Architecture §5 |
| API client, IndexedDB (Dexie), GA wrapper | `src/services/` | Architecture §4 rules |
| Shared UI: theme tokens, shadcn primitives, motion patterns M-01…M-12 (gallery at `/__ui` in dev) | `src/ui/` | UI design system |
| API (Pages Functions) | `functions/api/`, `functions/_lib/` | Architecture §6, Security §3–4 |
| D1 migrations | `migrations/` | Architecture §7.1 |
| Data pipeline CLI (`data:build`, `data:verify`, `data:upload`, `data:measure`, `data:synth`). Imports shared core code as `#core/…`. | `tools/data-pipeline/` | Data spec §2–9 |
| E2E tests (smoke on the prod build, gallery on dev), lint-boundary tests | `tests/e2e/`, `tests/lint/` | Testing §5 |
| CI | `.github/workflows/ci.yml` | Testing §9 |
| Cloudflare config | `wrangler.toml`, `public/_routes.json`, `public/_headers` | Architecture §8 |

## 6. Rules that must not be broken

1. **Never commit secrets or raw CSV data.** The repo is public. Secrets live only in Cloudflare or in git-ignored local files. Never ask the user to paste secrets into chat.
2. **Respect the cost guardrails** (Architecture §9.3): no API calls during replay, ≤ 3 API calls per session load, no server-side session storage.
3. **The engine is pure, deterministic and has no look-ahead.** Any change that alters results bumps `engineVersion` (Engine spec §12).
4. **Never fabricate candles.** Gaps are classified, not filled.
5. **No PII to GA4.** `user_id` is the Vooruit UUID only.
6. **Status lives only in LIFECYCLE-SUMMARY.** Other files link to it.
7. **IDs are permanent.** Add new ones, never renumber.
8. **Honesty:** results UI always says they are simulated and not predictive.
9. **No boilerplate.** Compose shadcn primitives and the shared motion components. Follow [ENGINEERING-STANDARDS](specs/ENGINEERING-STANDARDS.md). Motion never runs on the chart canvas or slows replay.

## 7. Key decisions (details in Architecture §10)

Cloudflare over Vercel · own Google sign-in on Workers + D1 over Supabase (cost at 2M users) · local-first sessions · UTC integer-point quarterly VBAR partitions · two-stage data delivery (presigned R2 S3-endpoint links now, edge data Worker at go-live; presigned URLs get no CDN cache) · user-editable cost profile (fixed spread default, $3.50/lot/side example commission) · M1 bid execution with worst-case intrabar · GA4 with consent and UUID · Drive `drive.file` + Picker (P2) · sandboxed iframe + Worker for user code (P3) · shadcn/ui + Motion · theme grey black / neon purple / ice white.

## 8. Glossary

| Term | Meaning |
|---|---|
| Session | One simulated account run on one instrument and date range |
| Cursor | Last revealed M1 bar in replay. "Now" is its close. |
| Point | Smallest price step (e.g. 0.00001 for EURUSD). Prices are stored as integer points. |
| Partition | One instrument × one UTC quarter of M1 bars (VBAR file) |
| Dataset version | Immutable published data set, e.g. `2026.12.1` |
| Owner task 👤 | Done by the product owner (accounts, secrets, legal) |
| LB-n | Launch blocker (Roadmap) |
