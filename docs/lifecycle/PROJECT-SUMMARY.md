# Vooruit — Project Summary (run history)

> The detailed narrative of every execution run, newest first. Each run covers what was executed (epic, story or task), when, what changed, issues found and decisions made.
> **Status values are not kept here.** Current status lives in [LIFECYCLE-SUMMARY](LIFECYCLE-SUMMARY.md). Per-task timing lives in [TASK-LOG](TASK-LOG.md).
> All times are from the system clock (`date`), shown in the machine's local zone (IST, UTC+05:30).

## Open issues and follow-ups

| ID | Raised | Item | Linked task | State |
|---|---|---|---|---|
| ISS-001 | R-001 | Redistribution rights for the built-in data are unconfirmed (launch blocker LB-1). Source corrected in R-005: MT5 **demo account**, not Pepperstone. | E00-S03-T02…T04 | Open |
| ISS-002 | R-001 | No push access to `brightselva/vooruit` for the local GitHub account (`BrightSelvaKumaran`, read-only) | E00-S02-T06, E00-S01-T07 | Closed in R-003 (owner signed in as `brightselva` via `gh auth login`) |
| ISS-003 | R-001 | Instrument end dates differ (19 Nov – 2 Dec 2026). Optional aligned re-export. The manifest publishes each instrument's real coverage (R-008). | E02-S01-T06 | Open |
| ISS-004 | R-001 | Metal contract sizes (XAUUSD 100 oz, XAGUSD 5,000 oz) to verify against the demo server's symbol specifications. Not derivable from the CSVs. | E02-S01-T09 (owner) | Open |
| ISS-005 | R-002 | A GitHub token was shared in the chat, so it must be treated as exposed. Revoke it and create a new fine-grained token. The owner configures it locally with `gh auth login`. | E00-S02-T06 | Open |
| ISS-007 | R-004 | Data delivery claimed CDN caching for private presigned R2 downloads. Presigned URLs only work on the S3 endpoint (no CDN), and a custom domain makes the bucket public. | Architecture §7.4, ADR-005/015, E04-S01-T03, E12-S03-T05 | Resolved in docs |
| ISS-008 | R-004 | Engine: slippage sign was wrong for sell-side gap fills. Historical spread is mostly zero (per-bar minimum). Commission default was presented too broadly. Risk sizing ignored costs. | Engine §4.1, §4.2, §5.2, §5.3 · E07-S01-T02/T04 | Resolved in docs |
| ISS-009 | R-004 | Timezone conversion relied on one evidence type | Data spec §3.1 · E02-S01-T07 (independent reference, release gate), E02-S01-T08 (broker statement) | Partly resolved: T-TZ-1…5 now run in the pipeline on the real data and all pass (R-008). Two release gates remain. |
| ISS-010 | R-005 | 6 commits on `main` (2d96435…2ba95db) are authored by the `BrightSelvaKumaran` identity (old global git email). It was never a collaborator, but GitHub lists it as a contributor. Fixing it means rewriting history and force-pushing `main`. | Owner decision | **Resolved** in R-006: `main` force-pushed by the owner (`2ba95db` → `eaffd9a`). Old branches deleted on GitHub. |
| ISS-011 | R-007 | E01-S02 acceptance needs a real GitHub Actions run. Branch pushed and [PR #4](https://github.com/brightselva/vooruit/pull/4) opened on the owner's instruction; waiting for the run. | E01-S02 | Open |
| ISS-012 | R-007 | Toolchain constraints: TypeScript pinned to 6.0.x (typescript-eslint supports < 6.1; TS 7 is latest). ESLint 10 with an `overrides` entry for `eslint-plugin-jsx-a11y` (it declares ESLint ≤ 9; ESLint 9 is end-of-life). `eslint-plugin-import-x` replaces `eslint-plugin-import` (no ESLint 10 support); same `no-restricted-paths` rule. | Dependabot (weekly) | Open (watch) |
| ISS-013 | R-007 | API tests run in plain Node, not `@cloudflare/vitest-pool-workers` (testing strategy §2): the pool needs Vitest 4, the repo uses Vitest 5. Fine for `/api/health`; D1/R2 tests need the pool. | E03-S01-T08 | Open |
| ISS-014 | R-007 | Smoke test found Vite inlining small font files as `data:` URIs, which the CSP (no `font-src`) blocks. Fixed with `build.assetsInlineLimit: 0`; the CSP is unchanged. | E01-S03-T01 | Resolved |
| ISS-015 | R-007 | `wrangler.toml` has placeholder D1 ids (`00000000-…`). Replace them with the real ids before the first Pages deploy. | E00-S02-T04, E01-S03-T04 | Open |
| ISS-016 | R-007 | First CI run on PR #4: `npm ci` failed on Linux because the lockfile made on macOS missed the `@emnapi/*` peers of optional wasm packages (`api` job). Fixed by regenerating `package-lock.json` from scratch; all local checks re-run green. | E01-S02-T03 | Resolved (pending green CI) |
| ISS-017 | R-008 | `data:upload` and the R2 CORS rules are built and tested against a mock R2 only. The real publish needs the R2 bucket and tokens (E00-S02-T02/T03) and a cleared licence (LB-1). The upload command refuses datasets whose licence is `pending-confirmation`. | E02-S02-T05/T06 | Open (owner) |
| ISS-018 | R-008 | T-TZ-4 and T-TZ-3 failed on the real data at first (22/24 and 7/8) because of the test definitions, not the timezone rule: CPI and 10:00 releases out-traded two FOMC minutes, and one weekly open was 11 min late. Definitions tightened and documented (data spec §3.1); a one-hour offset still fails them. | E02-S01-T03 | Resolved |
| ISS-019 | R-008 | Gap classifier treated 26 Dec/2 Jan as holiday dates and labelled metals' US-holiday early closes `missing`. Fixed from the real-data listing (data spec §5.3). | E02-S01-T04 | Resolved |
| ISS-020 | R-008 | `data:verify` threw on a corrupt gzip instead of reporting it. Caught by the tamper test, fixed. | E02-S02-T04 | Resolved |
| ISS-006 | R-002 | Confirm slide direction M-07 (owner asked forward = left → right; the common convention is the opposite). Validate in the usability test. | E12-S03-T04 | Open |

## Configuration register (non-secret values only)

Filled in as owner tasks finish. **Never write secrets here.**

| Item | Value | Set in task |
|---|---|---|
| Cloudflare Account ID | — | E00-S02-T01 |
| R2 bucket | `vooruit-market-data` (planned) | E00-S02-T02 |
| D1 databases | `vooruit-db`, `vooruit-db-preview` (planned) | E00-S02-T04 |
| Pages project / prod URL | `vooruit` / `https://vooruit.pages.dev` (planned) | E00-S02-T05 |
| Google OAuth Web client ID | `306365709801-5pic6fe20na9dn7gg32e7o38k9q0oiaf.apps.googleusercontent.com` (public). In `wrangler.toml` (`GOOGLE_CLIENT_ID`, prod and preview) and `.env.example` (`VITE_GOOGLE_CLIENT_ID`). Set it as a Pages build variable too. Owner to confirm the authorised origins include the final Pages URL. | E00-S02-T07 |
| GA4 Measurement ID | — | E00-S02-T08 |
| Live dataset version | none published. `2026.12.1` is built and verified **locally** in `.data-out/` (git-ignored). | E02-S02-T05 |

---

## R-008 — Market data pipeline (E02)

| | |
|---|---|
| Scope executed | E02 (3 stories, 17 tasks incl. new owner task T09). Also recorded owner task E00-S02-T07 (Google client ID). |
| Start | 2026-12-10 18:17:03 IST |
| End | 2026-12-10 18:38:57 IST |
| Branch | `feat/E02-data-pipeline` (from `feat/E01-tooling-skeleton`, which is not merged yet). Not committed or pushed. |
| Outcome | ✅ 11 / 17 tasks DONE. The real dataset builds, verifies and measures locally. The other 6 wait on the owner: T06, T09 (owner tasks), T07/T08 (release gates), and the R2 steps T05/T06 (bucket, tokens, licence). |

### What was built
- **`src/core/market-data`** (pure, 98% coverage): instrument metadata; integer-arithmetic New York + 7 h → UTC conversion with the US DST rules (spring gap and autumn repeat rejected); column-oriented `Bars` and a streaming `BarsBuilder`; MT5 header and row parser that goes straight to integer points with no floating point (V-01…V-05, V-07); series merge (V-06 strict order, V-08 later export wins); gap classifier; soft flags Q-01…Q-03; spread statistics; VBAR v1 codec; UTC quarter partitioner; a seeded synthetic generator with an MT5 CSV writer. `src/core/result.ts` (`Result<T,E>`) and `src/core/schema/manifest.ts` (Zod).
- **`tools/data-pipeline`**: `data:build` (streams the CSVs, fails on any hard-rule or timezone-check failure and leaves no output, writes to `<version>.partial` and renames), `data:verify` (re-reads the bytes: sha256, decode, V-04/V-06/V-07, T-COV, gap counts and spread stats recomputed), `data:upload` (licence guard → verify → PUT → re-download and sha256 each partition → `current.json` last), `data:measure`, `data:synth`. See its README.
- **Config:** Google client ID recorded; `.env.example`; `tools/data-pipeline/.env.example`; `r2-cors.json`; `package.json` `imports` (`#core/*`) so Node can run the shared core; `allowImportingTsExtensions` in the base tsconfig; coverage gate ≥ 80% on `tools/**`; knip covers `tools/`.

### Results on the real data (`2026.12.1`, 18 CSVs, 12,891,555 bars, build 42 s)
| Check | Result |
|---|---|
| Hard rules V-01…V-09 | ✅ all 18 files pass, 0 issues. Bar counts match the spec inventory exactly for all 9 instruments. |
| T-TZ-1…T-TZ-5 | ✅ jobs reports 12:30/13:30 UTC · weekly open 201/202, close 200/202 · DST switches 8/8 · FOMC 24/24 (5/5 in US/EU mismatch weeks) · 0 ordering violations |
| T-SPREAD | ✅ reproduces the spec §1.3 table exactly (e.g. EURUSD 90.7 % zeros, p50 0, p95 2, p99 43, max 200). Default fixed spreads: 2, 7, 8, 5, 8, 3, 6, 21, 47 points. |
| Gaps (per FX pair) | weekend 200–202 · holiday 6 · no_ticks 1,052–1,171 · missing 3. Metals: daily_break 771/776 · holiday 34 · missing 1/3. |
| Partitions | **144**, 133.6 MB, median 0.91 MB, max 1.29 MB |
| `data:verify` | ✅ 144 partitions, 12,891,555 bars (4 s) |
| Decode (`DecompressionStream` + VBAR) | median 9.7 ms, worst 33.7 ms (budget 150 ms) |
| Delta-encoding trial (VBAR v2) | −60 % bytes (6.6 vs 16.8 MB on 18 sampled partitions). Not needed: v1 stays (D-31). |
| `npm run check` | ✅ 134 tests (88 unit incl. property tests, fast-check) · core ≥ 96 % · pipeline ≥ 90 % |
| `npm run build`, `size`, `check:bundle`, `npm audit` | ✅ initial JS 196.4 KB gz (the core is not in the app bundle yet) · 0 vulnerabilities |
| `npm run test:e2e` | ✅ 23 pass |

### New dependencies (engineering standards §6)
`zod` (manifest validation, in the approved set), `aws4fetch` (R2 S3 signing, named in E04-S01-T02; it will also serve the Functions), `fast-check` (property tests, named in the testing strategy).

### Decisions
| # | Decision |
|---|---|
| D-30 | Shared core code is imported by tools through `package.json` `imports` (`#core/*` → `src/core/*`) and relative `.ts` paths inside the core, so Node runs the TypeScript directly with no build step. |
| D-31 | **VBAR v1 stays.** v2 (delta + varint, −60 % bytes) is optional and only revisited if the cold-load latency test (E04-S01-T03) misses NFR-01. |
| D-32 | Dataset versions are immutable on disk too: `data:build` refuses an existing version. `data:upload` refuses `pending-confirmation` datasets and never switches `current.json` before every object is uploaded and re-checked. |
| D-33 | Gap classifier rules fixed from the real listing: holiday dates are 24/25/31 Dec and 1 Jan only; metals' early close before a US holiday (ending at the 18:00 New York reopen) is `holiday`, not `missing` (data spec §5.3). |
| D-34 | T-TZ-3 tolerates a weekly open up to 30 min late, and T-TZ-4 searches 12:30–16:30 New York (data spec §3.1). |
| D-35 | The Google client ID (public) lives in `wrangler.toml` and `.env.example`. E03-S02-T01 reads it. No auth code was written in this run. |
| D-36 | Task E02-S01-T05 is split: the metadata module is done, the contract-size check moved to new owner task E02-S01-T09 (it cannot be derived from the CSVs). |

### Follow-ups
- **Owner:** E00-S02-T02/T03 (R2 bucket and tokens), then `wrangler r2 bucket cors set` (E02-S02-T06), E00-S03 (licence), E02-S01-T09 (metal contract sizes), and a UTC-stamped reference file for T-TZ-REF (E02-S01-T07). Confirm the Google client's authorised origins include the Pages URL.
- E02-S01-T07: needs ≥ 20 bars of EURUSD from an independent UTC-stamped source across seasons and DST weeks. The comparison tool is not written yet; it is small once a reference file exists.
- E04-S01-T03 should re-check cold-download latency; v2 is the fallback with E12-S03-T05.
- E01 PR #4 is still open and this branch sits on top of it.

---

## R-007 — Tooling, skeleton, deploy config and design system (E01)

| | |
|---|---|
| Scope executed | E01 (all 4 stories, 22 tasks) |
| Start | 2026-12-10 17:29:00 IST (orientation); implementation from 17:31:46 |
| End | 2026-12-10 17:55:22 IST (all local checks green) |
| Branch | `feat/E01-tooling-skeleton`, commit `ef5b2a7`. Pushed 2026-12-10 17:57:37 IST on the owner's instruction; [PR #4](https://github.com/brightselva/vooruit/pull/4) opened (not merged). |
| Outcome | ✅ 21 / 22 tasks DONE. E01-S03-T04 (verify preview/production deploys) **BLOCKED** on owner setup (Pages project E00-S02-T05, D1 ids E00-S02-T04). E01-S02 waits for its first GitHub Actions run (ISS-011). |

### What was built
- **E01-S01 skeleton:** Vite 8 + React 19 + TypeScript 6 (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`). Tailwind v4 with the Vooruit tokens. React Router 8 data router with a `public` group (login, privacy, terms) and a `protected` group (workspace, settings); E03-S02-T03 adds the session loader to the protected group. Layout shell: header, collapsible side nav (M-10), workspace placeholders, account bar with the "simulated" notice. ESLint 10 (typescript-eslint strict type-checked, jsx-a11y strict, react-hooks 7, import-x). Architecture §4 boundaries are enforced and proven by `tests/lint/boundaries.test.ts`. Prettier, knip. Folder structure from architecture §4 with a README in every folder.
- **E01-S02 tests and CI:** Vitest 5 projects `unit` (node), `dom` (jsdom) and `api`, with ≥ 90% thresholds on `src/core/**` and `functions/_lib/**`. Playwright: `smoke` against the production build on `wrangler pages dev` (shell, SPA fallback, `/api/health`, JSON 404, security headers, gallery absent) and `gallery` against Vite dev. `.github/workflows/ci.yml` with `quality`, `secrets` (gitleaks), `api` and `e2e` jobs; size-limit, `npm audit --omit=dev --audit-level=high` and a production-bundle check. Dependabot weekly.
- **E01-S03 Cloudflare:** `wrangler.toml` (`DB`, `DATA`, preview env), `public/_routes.json` (Functions only on `/api/*`), `public/_headers` (SECURITY §8 verbatim + immutable `/assets/*`). `GET /api/health`, `_lib/http.ts` (JSON + standard error shape), `_middleware.ts` (uncaught → 500, no PII in logs), `[[path]].ts` (JSON 404 for unknown API routes). `.dev.vars.example`, `dev:api` and `preview` scripts, README "Local development".
- **E01-S04 design system:** 11 shadcn primitives restyled through tokens (Tabs and Sheet rebuilt on Motion). Motion layer in `src/ui/motion`: tokens, `MotionProvider`/`LayoutMotion`, the in-app motion setting, and all patterns M-01…M-12 (names in [UI design system §5](../specs/UI-DESIGN-SYSTEM.md#5-implementation-map)). Settings page with the motion toggle. Dev-only `/__ui` gallery.

### Verification (local, 2026-12-10)
| Check | Result |
|---|---|
| `npm run check` (format, lint, typecheck, knip, unit + dom + api tests with coverage gates) | ✅ 65 tests pass |
| `npm run build` + `npm run size` | ✅ initial JS **196.4 KB gz** of 300 KB (domMax lazy chunk 16.8 KB gz) |
| `npm run check:bundle` | ✅ no gallery code in `dist/` |
| `npm run test:e2e` (Chromium) | ✅ 23 pass (6 smoke, 17 gallery incl. both reduced-motion modes) |
| `npm audit --omit=dev --audit-level=high` | ✅ 0 vulnerabilities |
| Browser check of `/` and `/__ui` | ✅ shell renders, no console errors; tab highlighter `layoutId` animation runs |
| GitHub Actions, gitleaks | ⏳ first run on [PR #4](https://github.com/brightselva/vooruit/pull/4) (ISS-011) |
| Cloudflare deploys | ⏳ blocked (E01-S03-T04) |

### New dependencies (engineering standards §6)
All runtime packages are from the approved set (UI design system §1, architecture §3): `react`, `react-dom`, `react-router` (the router the skeleton task asks for), `radix-ui` and `class-variance-authority`/`clsx`/`tailwind-merge` (shadcn), `motion`, `@number-flow/react`, `@dnd-kit/*`, `sonner`, `lucide-react`, `@tanstack/react-virtual`, `zustand`, and `@fontsource-variable/inter` + `jetbrains-mono` (self-hosted fonts from design system §2.2, so the CSP needs no font host). Dev tools are those named in engineering standards §5 and testing strategy §2, plus `wrangler`.

### Process note
Tasks ran interleaved (shared config files), so TASK-LOG records the E01 window as one timed row and the individual task rows without their own start/end times.

### Decisions
| # | Decision |
|---|---|
| D-23 | Toolchain: Vite 8, React 19, TypeScript 6.0 (pinned, ISS-012), ESLint 10, Vitest 5, Playwright, React Router 8 (data router), Motion 15, wrangler 4. |
| D-24 | Tailwind `accent` = Vooruit neon purple. shadcn hover backgrounds are re-pointed to `surface-2`; `muted` = `surface-2`, `muted-foreground` = text-muted. |
| D-25 | Initial bundle carries Motion `domAnimation` only. `LayoutMotion` loads `domMax` (layout, `layoutId`, drag) as a lazy chunk for screens that need it (app shell, gallery). |
| D-26 | The motion setting (`system` / `reduce` / `full`) maps to Motion `reducedMotion` (`user` / `always` / `never`) and to `<html data-motion>`, which the CSS-only patterns read. Stored in localStorage until Dexie (E10-S02-T03). |
| D-27 | `build.assetsInlineLimit: 0` keeps every asset a same-origin file, so SECURITY §8's CSP stays as written (ISS-014). |
| D-28 | Unknown `/api/*` paths return a JSON 404 (catch-all route) instead of the SPA's index.html. Uncaught Function errors become `{error: {code: 'INTERNAL'}}` 500s. |
| D-29 | Gallery Playwright checks are behavioural and run under both `prefers-reduced-motion` values. Pixel baselines wait until they can be generated on the CI image. |

### Follow-ups
- Check the first CI run on [PR #4](https://github.com/brightselva/vooruit/pull/4); mark E01-S02 DONE when it is green (ISS-011).
- Owner: E00-S02-T04/T05, then replace the D1 ids in `wrangler.toml` and run E01-S03-T04 (ISS-015).
- E03-S01-T08 [CHANGE] (Workers test pool), E10-S02-T03 [CHANGE] (motion setting to Dexie).

---

## R-006 — History rewrite: all commits authored by brightselva (ISS-010)

| | |
|---|---|
| Scope | ISS-010 (owner approved "rewrite history") |
| Start | 2026-12-10 09:11:50 IST |
| End | 2026-12-10 09:12:19 IST |
| Outcome | ✅ Rewritten and verified. The owner force-pushed `main` (`2ba95db` → `eaffd9a`) with the new fine-grained token, which is now stored in this repo's Keychain entry. Merged branches `docs/initial-specs` and `docs/spec-corrections` deleted on GitHub and locally. |

- `git filter-branch --env-filter` changed author and committer `Bright Selva Kumaran <110169833+BrightSelvaKumaran@…>` → `brightselva <103505946+brightselva@users.noreply.github.com>` on `main`, `docs/initial-specs`, `docs/spec-corrections` and `docs/e00-owner-guide`.
- Verified: no old identity remains, and every branch's file tree is **byte-identical** to before. Backups are kept locally as `backup/pre-rewrite/*` branches.
- GitHub's "Verified" signatures on the two web merge commits and the initial commit are dropped, because rewritten commits can't keep GitHub's signature.
- Merged PRs #1/#2 keep their old commits in GitHub's PR history. That can't be changed, but the contributor list follows `main`.

**Old → new commit hashes** (older log entries above use the old hashes):

| Old | New | Commit |
|---|---|---|
| 06af1f7 | 1de76b9 | Initial commit |
| 2d96435 | deaf6a2 | E00-S01 docs baseline |
| d14a7d3 | 2fa58fb | E00-S01-T08 design system |
| 4923f08 | 27fcc82 | E00-S01-T07 log push and PR #1 |
| fe4316e | 9ddabd9 | Merge PR #1 |
| 0c40458 | f80e8c8 | E00-S01-T07 log merge of PR #1 |
| 078f967 | cdbe9a9 | E00-S01-T09 spec corrections |
| 3a0ca64 | dab1bbe | Merge PR #2 |
| 2ba95db | eaffd9a | E00-S01-T09 log merge of PR #2 |
| faee606 | 63659dc | E00-S01-T10 data source + owner guide |

---

## R-005 — Data source correction, push identity and owner guide (E00-S01-T10)

| | |
|---|---|
| Scope executed | E00-S01-T10 |
| Start | 2026-12-10 09:06:47 IST |
| End | 2026-12-10 09:10:08 IST |
| Branch | `docs/e00-owner-guide` |
| Outcome | ✅ Docs corrected, guide written, repo identity configured. [PR #3](https://github.com/brightselva/vooruit/pull/3) **merged into `main`** at 2026-12-10 09:17:08 IST (merge commit `d9a35ba`), on the owner's instruction. |

### What was done
- **Collaborators:** checked. The repo has only `brightselva` (admin) and no pending invitations. `BrightSelvaKumaran` was never a collaborator. It appears because of commit authorship (ISS-010).
- **Push identity (repo-local config):** commits are authored as `brightselva <103505946+brightselva@users.noreply.github.com>`. The remote URL carries the `brightselva` username. The inherited `gh` credential helper is reset for this repo, which now uses **its own macOS Keychain entry** (`credential.useHttpPath=true`), filled by the owner's first `git push` with a fine-grained token. Other projects on this Mac are unaffected.
- **Data source corrected:** the data is an **MT5 demo-account export**, not Pepperstone. Brokers' demo terms that were checked (Pepperstone, FOREX.com/StoneX, TMS) forbid redistribution. MetaQuotes publishes no demo-data licence. So the data is **local development only** until written permission. Test fixtures must be synthetic. The R2 upload of real data is blocked on E00-S03.
- **E00-S03 rewritten** (T01 cancelled, T03/T04 added). New [E00-OWNER-SETUP-GUIDE](E00-OWNER-SETUP-GUIDE.md) with click-by-click steps for every open owner task.

### Decisions
| # | Decision |
|---|---|
| D-20 | Phase 1 data provider corrected to "MT5 demo-account export (operator TBC)". It is not publishable until LB-1 is cleared. It supersedes D-03. |
| D-21 | This repo commits as `brightselva` and pushes only with a repo-scoped Keychain token (fine-grained PAT). Tokens are never handled by the assistant. |
| D-22 | Recommended launch data route: **B (users import their own MT5 CSV)** while pursuing **A (permission)**. Pending the owner's choice in E00-S03-T02. |

---

## R-004 — Spec corrections from review (E00-S01-T09)

| | |
|---|---|
| Scope executed | E00-S01-T09 (owner review: 3 P0 issues) |
| Start | 2026-12-09 20:16:43 IST |
| End | 2026-12-09 20:21:06 IST |
| Branch | `docs/spec-corrections` |
| Outcome | ✅ Docs corrected. Data re-analysed. [PR #2](https://github.com/brightselva/vooruit/pull/2) **merged into `main`** at 2026-12-09 20:22:21 IST (merge commit `3a0ca64`), on the owner's instruction. |

### What was done
- **Data delivery (ISS-007):** confirmed the review is right. Defined two stages ([Architecture §7.4](../architecture/SYSTEM-ARCHITECTURE.md#74-data-delivery-path-private-data-vs-cdn-caching)): **A** (Phase 1) presigned URLs on the R2 S3 endpoint, private, no CDN, $0, no custom domain needed. **B** (go-live, ADR-015) a data Worker on `data.<domain>` that checks HMAC tokens and serves from the edge cache, with the bucket still private. Removed the CDN and edge-cache claims for the manifest. Bucket location hint APAC. Latency measurement task added.
- **Engine (ISS-008):** slippage direction table for all 4 executions, applied to gap fills too. **Cost profile** with per-instrument defaults that the user can edit (spread, commission per lot, slippage). The fixed spread is the default because the data's spread is a per-minute minimum. Risk-% sizing now includes spread, slippage and both commissions. New golden tests E-19…E-21.
- **Spread quality (measured on all bars):** zero-spread share EURUSD 90.7%, AUDUSD 86.6%, USDJPY 63.2%, USDCHF 57.2%, GBPUSD 55.7%, USDCAD 6.8%, NZDUSD/metals ≈ 0%. p95 per instrument used as the default fixed spread. The table with session breakdown is in the [data spec §1.3](../specs/MARKET-DATA-SPECIFICATION.md#13-spread-quality).
- **Timezone (ISS-009):** added independent evidence. Weekly opens Mon 00:0x server time in 201/204 weeks. All 8 US DST switches land at 17:00 New York. All 24 FOMC spikes 2023–25 at 21:00–21:46 server time, **including 5 US/EU DST-mismatch weeks** (rules out an EU-DST server clock). 0 ordering violations after conversion. Broker statement and independent reference comparison are now tasks, and the reference is a release gate.

### Decisions
| # | Decision |
|---|---|
| D-16 | Phase 1 data delivery = presigned R2 S3-endpoint URLs (no CDN). Edge data Worker with HMAC tokens at go-live with a custom domain, or earlier if NFR-01 fails. |
| D-17 | Commission per lot and spread are **user-editable with defaults**: commission $3.50/lot/side ("Raw-spread example"), spread = per-instrument p95 in fixed mode. Historical spread is optional and labelled optimistic. |
| D-18 | Slippage is always adverse with an explicit direction per execution side. Risk-% sizing is cost-inclusive. |
| D-19 | Timezone publishing requires 7 evidence checks. The independent-reference comparison is a release gate. |

---

## R-003 — Push and pull request (E00-S01-T07)

| | |
|---|---|
| Scope executed | E00-S01-T07. Owner completed E00-S02-T06. |
| Start | 2026-12-09 20:02:21 IST |
| End | 2026-12-09 20:05:35 IST |
| Outcome | ✅ Branch `docs/initial-specs` pushed. [PR #1](https://github.com/brightselva/vooruit/pull/1) opened and **merged into `main`** at 2026-12-09 20:06:20 IST (merge commit `fe4316e`), on the owner's instruction. |

- The first push attempt failed with a 403 (only the read-only account was signed in). The owner then ran `gh auth login` and `gh auth setup-git` as `brightselva` (ADMIN on the repo).
- ISS-005 stays open until the owner confirms the token shared in chat is revoked.

---

## R-002 — UI design system, motion and engineering standards (E00-S01-T08)

| | |
|---|---|
| Scope executed | E00-S01-T08 |
| Start | 2026-12-09 19:59:08 IST |
| End | 2026-12-09 20:02 IST |
| Branch | `docs/initial-specs` (on top of `2d96435`, the R-001 commit) |
| Outcome | ✅ Docs added and committed locally. Push still blocked (ISS-002, ISS-005). |

### What was done
- New [UI-DESIGN-SYSTEM](../specs/UI-DESIGN-SYSTEM.md): shadcn/ui + Radix + Tailwind v4, theme tokens, the 12 motion patterns M-01…M-12 with implementation and performance guardrails, layout.
- New [ENGINEERING-STANDARDS](../specs/ENGINEERING-STANDARDS.md): no-boilerplate policy, TypeScript/React rules, naming, CI gates, dependencies, git and review.
- REQUIREMENTS §2.11 UX-01…UX-14. Architecture components + ADR-012…014. New story **E01-S04** (9 tasks). Motion patterns linked into the E04, E05, E06, E08, E09 and E10 tasks. AI-CONTEXT-MAP and README updated.

### Decisions
| # | Decision |
|---|---|
| D-11 | Use **shadcn/ui** components (owned and restyled) instead of building components from scratch |
| D-12 | Theme **option 4: grey black (dominant) · neon purple (accent) · ice white (text)**. Chosen because red-accent palettes would clash with red = sell/loss in a trading UI. |
| D-13 | Motion stack: Motion (LazyMotion), NumberFlow, dnd-kit, Sonner, TanStack Table + Virtual |
| D-14 | All 12 requested animation patterns are required (UX-01…14). Motion never touches the chart canvas, and count-ups pause during fast replay. |
| D-15 | Pushing uses credentials the owner configures locally. The assistant does not enter tokens. |

---

## R-001 — Discovery, decisions and documentation baseline (E00-S01)

| | |
|---|---|
| Scope executed | E00-S01 (tasks T01–T06) |
| Start | 2026-12-09 19:25:30 IST (repo set-up; discovery earlier in the same conversation) |
| End | 2026-12-09 19:38 IST (see TASK-LOG for exact per-task times) |
| Branch | `docs/initial-specs` (from `main` @ `06af1f7`) |
| Outcome | ✅ Docs baseline complete and committed locally. Push blocked (ISS-002). |

### What was done
- Reviewed `vision/PROJECT_IDEA.md` and agreed the product direction with the owner.
- **Validated the Phase 1 dataset** (`~/Desktop/CHARTDATA`, 18 Pepperstone MT5 CSVs, 740 MB):
  - 9 instruments, 2023-01-05 → 2026-11-19/12-02 (server time). About 1.37–1.46M M1 bars each.
  - 0 OHLC violations, 0 duplicate or out-of-order timestamps. The 2023–25 and 2026 files join with no overlap.
  - Gap profile: weekends, holidays, metals' daily break, short no-tick gaps, 3 short unexplained gaps per FX pair.
  - **Timezone verified:** US jobs-report volume spikes sit at 15:30 server time in 25/37 months, so server = New York + 7h.
  - The instruments differ from the original idea: AUDCAD is absent, AUDUSD and USDCHF are present.
- Wrote 12 documents in `docs/` + `CLAUDE.md` + README, and added Vooruit entries to `.gitignore` (raw CSVs, `.dev.vars`, build output).

### Decisions (agreed with the owner on 2026-12-09)
| # | Decision |
|---|---|
| D-01 | App name **Vooruit**. Repo `brightselva/vooruit`. Public during the MVP; private and token rotated at go-live. |
| D-02 | Phase 1 launch **14 Jan 2027**. Phase 2 in Feb, Phase 3 in Mar 2027. |
| D-03 | Phase 1 data = Pepperstone MT5 M1 export, Jan 2023 → Nov/Dec 2026 |
| D-04 | Hosting **Cloudflare only** (Pages, Functions, D1, R2). Vercel rejected. |
| D-05 | **Mandatory Google sign-in**, verified on Cloudflare Workers, users stored in D1 (`email`, `created_at`, `last_login_at`). Supabase rejected after a 2M-user cost review (≈ $1k–6k/month vs ≈ $10–50). |
| D-06 | Budget: **$0/month until scale, ≤ $50/month at ~2M registered users.** Enforced by architecture guardrails G1–G8. |
| D-07 | Market data only for logged-in users, through 10-minute presigned R2 links |
| D-08 | Google Drive (P2): user connects in the browser, `drive.file` scope, one picked folder: create, read, update, download |
| D-09 | GA4 with Consent Mode v2. `user_id` = Vooruit UUID (no email). Core-journey funnel events. |
| D-10 | Owner provides push access themself (collaborator or `gh auth login`). Tokens are never pasted into chat. |

### Decisions made while writing the specs (change them via a `[CHANGE]` task if needed)
- Quarterly VBAR v1 partitions (integer points, UTC, gzip) to keep R2 operations low.
- Manual fills at the cursor bar close (no look-ahead). Queued to the next open when the market is closed. Strategies use next-bar-open.
- Worst-case intrabar rule (SL before TP). Gaps through SL fill at the open.
- Default commission **$3.50 per lot per side**, because the data looks like a raw-spread account.
- Account currency USD only in P1. Leverage default 1:100. Stop-out 50%.
- Timeframes aggregated in the browser from M1, with D1/H4/W1 aligned to the 17:00 New York close.
- Drawing tools are a *Should* and the first thing cut if Phase 1 is late.

### Follow-ups
- Owner: E00-S02 (accounts and access), E00-S03 (licence).
- Next engineering runs: **E01** (tooling) and **E02** (data pipeline) can start in parallel.
