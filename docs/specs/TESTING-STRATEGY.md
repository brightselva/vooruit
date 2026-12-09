# Vooruit — Testing Strategy

> Status: Approved baseline · Version 1.0 · 2026-12-09
> Related: [BACKTESTING-ENGINE-SPECIFICATION](BACKTESTING-ENGINE-SPECIFICATION.md) · [MARKET-DATA-SPECIFICATION](MARKET-DATA-SPECIFICATION.md) · [SECURITY](../architecture/SECURITY.md) · [REQUIREMENTS](../product/REQUIREMENTS.md)

## 1. Goals

1. **Trust the numbers.** Data, fills, P/L and analytics are correct and reproducible.
2. **Protect the core journey.** Login → session → replay → trade → results always works.
3. **Stay fast and cheap.** Performance and cost guardrails are checked automatically.
4. **Definition of Done for every task** includes the tests described here.

## 2. Test pyramid and tools

| Level | Tool | Scope | Target |
|---|---|---|---|
| Unit | Vitest | `src/core/**`, `functions/_lib/**`, `tools/data-pipeline/**` | ≥ 90% line/branch on `core` and `_lib`; ≥ 80% on the pipeline |
| Property | fast-check (inside Vitest) | Aggregation, engine invariants, encoders | Key invariants (§4) |
| Golden / fixture | Vitest + checked-in fixtures | Engine scenarios, analytics, VBAR files, session JSON | Every engine rule in §3 |
| Component | Vitest + React Testing Library | Forms, panels, dialogs | Critical UI logic |
| API | Vitest + Miniflare (`@cloudflare/vitest-pool-workers`) | Pages Functions with local D1/R2 | Every endpoint and error path |
| End-to-end | Playwright | Real browser against `wrangler pages dev` with test auth | Journeys in §5 |
| Data quality | Pipeline `data:verify` + tests T-TZ-*, T-V-* | Real dataset on the owner's machine | Before every dataset release |
| Performance | Playwright traces + Vitest bench | NFR-01…04 | Budgets in §6 |
| Accessibility | `@axe-core/playwright` | Non-chart UI | 0 serious/critical violations |
| Security | gitleaks, `npm audit`, token tests | Repo and auth | §7 |

## 3. Engine test catalogue (golden scenarios)

Each scenario is a small hand-written bar series (`src/core/engine/__fixtures__/*.json`) with expected trades and analytics.

| ID | Scenario | Expected |
|---|---|---|
| E-01 | Buy at cursor close, TP hit 3 bars later | Fill = close + spread. Exit = TP. Net = gross − 2× commission. |
| E-02 | Sell, SL hit | Exit uses ask (high + spread) trigger. Fill at SL + slippage. |
| E-03 | SL and TP inside the same bar | SL wins |
| E-04 | Gap opens beyond SL (Monday open) | Fill at open, worse than SL |
| E-05 | Gap opens beyond TP | Fill at TP exactly |
| E-06 | Order while market closed (Friday last bar) | Queued, fills at Monday open |
| E-07 | `nextOpen` policy | Fill at next bar open. SL/TP evaluated on the fill bar. |
| E-08 | USDJPY P/L conversion | Divide by exit price. Cents rounding. |
| E-09 | Margin rejection | `NO_MARGIN` |
| E-10 | Stop-out cascade | Largest loser closed first until level ≥ 50% |
| E-11 | Risk-% sizing | Lots floored to 0.01. Reject if < 0.01. |
| E-12 | Modify SL invalid side | `SL_INVALID` |
| E-13 | Hedged buy + sell | Both tracked. Margin = sum. |
| E-14 | Finish with open positions | Closed with `sessionEnd` |
| E-15 | Cost profile: fixed spread (default) vs historical with floor; edits apply to new orders only | Ask computed correctly in each mode. Profile name becomes "Custom" after an edit. |
| E-19 | Adverse slippage direction for all 4 executions (open buy/sell, close buy/sell) | Buy entry +, sell entry −, buy exit −, sell exit + |
| E-20 | Gap through SL for a **sell** position | Fill at open + spread (ask), then + slippage |
| E-21 | Risk-% sizing with spread, slippage and commission | Loss at the SL (no gap) ≤ requested risk; ≥ 99% of the budget used at 0.01 granularity |
| E-16 | Analytics on a known ledger | Win rate, PF, expectancy, R, MDD match hand-computed values |
| E-17 | Determinism | Same actions replayed twice → deep-equal snapshots |
| E-18 | Restore from actions | Restored engine equals the original snapshot |

## 4. Property-based invariants

- **Accounting:** `balance == initial + Σ netPnl(closed)` after any random action sequence.
- **Equity:** `equity == balance + Σ floating` at every step.
- **No look-ahead:** the engine output after step *k* is identical whether or not bars > *k* exist.
- **Aggregation:** M1→M15→H1 == M1→H1. Bucket OHLC bounds hold (`l ≤ o,c ≤ h`). Σ tv preserved.
- **Codec:** `decode(encode(bars)) == bars` for random valid bars.
- **Timezone:** `toUtc(serverTime)` is strictly monotonic across DST switches on random weekdays.

## 5. End-to-end journeys (Playwright)

Tests sign in with a **test-only auth bypass** enabled only when `E2E_AUTH=1` in local or CI builds. It issues a session cookie for a fixed test user, is never shipped to production builds, and a unit test asserts it is absent from the prod bundle. Data comes from a small fixture dataset (2 instruments × 1 quarter) served by local R2.

| ID | Journey | Requirement link |
|---|---|---|
| J-01 | **Phase 1 success criterion:** login → create EURUSD session (defaults) → data loads → start replay → buy with SL/TP → play until TP → finish → results show 1 winning trade | Roadmap P1 release criteria |
| J-02 | Change timeframe during replay keeps cursor; no future candles visible | CHART-02, RPL-05/06 |
| J-03 | Export JSON → delete session → import → identical analytics | EXP-02/03 |
| J-04 | Reload mid-session → state restored | EXP-01, NFR-07 |
| J-05 | Offline after first load → reopen session from cache | DATA-06 |
| J-06 | Consent banner: GA requests only after accept | TEL-01 |
| J-07 | Sign out → protected routes redirect to login | AUTH-01/06 |
| J-08 | Delete account → API returns 401 afterwards | AUTH-07 |
| J-09 | Corrupted partition (bad checksum) → re-fetch → success | DATA-04 |

Browsers: Chromium on every PR. Chromium, Firefox and WebKit nightly and before release (LB-3).

## 6. Performance budgets (CI-enforced where possible)

| Budget | Check |
|---|---|
| Initial JS ≤ 300 KB gz | `vite build` + size-limit in CI |
| Decode 1 quarter (~93k bars) ≤ 150 ms in the worker | Vitest bench |
| Aggregate 1 year M1 → H1 ≤ 100 ms | Vitest bench |
| Replay 100 bars/s at 60 fps | Playwright trace on fixture (manual sign-off before release) |
| Login → first chart < 5 s cold / < 1.5 s warm (NFR-01) | Playwright with throttled network |
| ≤ 3 API calls per session load (NFR-06) | Playwright network assertion in J-01 |

## 7. Security tests

- Google token verification: valid, bad signature, wrong `aud`, wrong `iss`, expired, `email_verified=false`, nonce mismatch → only valid passes.
- Cookie: flags present. Tampered JWT → 401. Deleted user with valid cookie → 401.
- CSRF: POST without the correct `Origin` → 403.
- Links: > 32 ids → 400. Unknown partition → 404. Other dataset version → 400. URL expiry ≤ 600 s.
- Headers: CSP and HSTS present on production preview (Playwright).
- gitleaks and `npm audit --omit=dev --audit-level=high` in CI.

## 8. Data release tests (owner's machine, real data)

| ID | Test |
|---|---|
| T-V-01…09 | Hard validation rules V-01…V-09 pass for all instruments |
| T-TZ-1 | US jobs-report Fridays: modal max-tick-volume minute in EURUSD = 12:30 UTC during US DST, 13:30 UTC otherwise |
| T-TZ-2 | Weekly first bar ≈ Sunday 22:00 UTC (winter) / 21:00 UTC (summer). Last bar ≈ Friday 21:00 / 20:00 UTC. ≥ 98% of weeks. |
| T-TZ-3 | First bar after each US DST switch lands at Sunday 21:0x (spring) / 22:0x (autumn) UTC |
| T-TZ-4 | FOMC days: max tick-volume minute within 60 min after 14:00 New York (18:00–18:59 UTC in summer, 19:00–19:59 UTC in winter), including US/EU DST mismatch weeks |
| T-TZ-5 | Strict UTC ordering after conversion across all files and DST switches |
| T-TZ-REF | Release gate: sampled converted bars match an independent UTC-stamped reference (time within ±1 min, OHLC within the spread) |
| T-SPREAD | Spread quality table (zero %, p50, p95, p99, max, missing, by session) recomputed and stored in the manifest |
| T-COV | Manifest coverage equals the actual first/last bars. Partition bar counts sum to the total. |
| T-SHA | Every uploaded object's sha256 matches the manifest (re-download check) |

## 9. CI pipeline (GitHub Actions)

```
on: pull_request, push to main
jobs:
  quality:  npm ci → lint → typecheck → unit+property (coverage gates) → size-limit → gitleaks → audit
  api:      vitest-pool-workers (Functions + local D1/R2)
  e2e:      build with E2E_AUTH=1 → wrangler pages dev → Playwright (chromium on PR; all 3 nightly)
```

Cloudflare Pages builds previews by itself. Merging to `main` needs green CI.

## 10. Definition of Done (every task)

- [ ] Acceptance criteria of the story met
- [ ] Unit or property tests added or updated. Coverage gates pass.
- [ ] Golden fixtures updated **only** with a recorded reason (engine changes need a version bump, see engine spec §12)
- [ ] Lint, typecheck and CI green
- [ ] Docs updated if behaviour, schema or architecture changed
- [ ] TASK-LOG entry with start/end time. LIFECYCLE status updated. PROJECT-SUMMARY run entry.

## 11. Bug handling

1. Reproduce with a failing test first (unit or E2E).
2. Add a `[BUG]` task under the affected story in LIFECYCLE-SUMMARY.
3. Fix, keep the test, and log it in TASK-LOG and PROJECT-SUMMARY (Issues section).
4. Severity: **P0** wrong numbers, data loss or security · **P1** core journey blocked · **P2** degraded · **P3** cosmetic. P0/P1 block release.
