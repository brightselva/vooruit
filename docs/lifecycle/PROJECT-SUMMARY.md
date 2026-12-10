# Vooruit — Project Summary (run history)

> The detailed narrative of every execution run, newest first. Each run covers what was executed (epic, story or task), when, what changed, issues found and decisions made.
> **Status values are not kept here.** Current status lives in [LIFECYCLE-SUMMARY](LIFECYCLE-SUMMARY.md). Per-task timing lives in [TASK-LOG](TASK-LOG.md).
> All times are from the system clock (`date`), shown in the machine's local zone (IST, UTC+05:30).

## Open issues and follow-ups

| ID | Raised | Item | Linked task | State |
|---|---|---|---|---|
| ISS-001 | R-001 | Redistribution rights for the built-in data are unconfirmed (launch blocker LB-1). Source corrected in R-005: MT5 **demo account**, not Pepperstone. | E00-S03-T02…T04 | Open |
| ISS-002 | R-001 | No push access to `brightselva/vooruit` for the local GitHub account (`BrightSelvaKumaran`, read-only) | E00-S02-T06, E00-S01-T07 | Closed in R-003 (owner signed in as `brightselva` via `gh auth login`) |
| ISS-003 | R-001 | Instrument end dates differ (19 Nov – 2 Dec 2026). Optional aligned re-export. | E02-S01-T06 | Open |
| ISS-004 | R-001 | Metal contract sizes (XAUUSD 100 oz, XAGUSD 5,000 oz) to verify against the demo server's symbol specifications | E02-S01-T05 | Open |
| ISS-005 | R-002 | A GitHub token was shared in the chat, so it must be treated as exposed. Revoke it and create a new fine-grained token. The owner configures it locally with `gh auth login`. | E00-S02-T06 | Open |
| ISS-007 | R-004 | Data delivery claimed CDN caching for private presigned R2 downloads. Presigned URLs only work on the S3 endpoint (no CDN), and a custom domain makes the bucket public. | Architecture §7.4, ADR-005/015, E04-S01-T03, E12-S03-T05 | Resolved in docs |
| ISS-008 | R-004 | Engine: slippage sign was wrong for sell-side gap fills. Historical spread is mostly zero (per-bar minimum). Commission default was presented too broadly. Risk sizing ignored costs. | Engine §4.1, §4.2, §5.2, §5.3 · E07-S01-T02/T04 | Resolved in docs |
| ISS-009 | R-004 | Timezone conversion relied on one evidence type | Data spec §3.1 · E02-S01-T07 (independent reference, release gate), E02-S01-T08 (broker statement) | Partly resolved: 5 checks pass, 2 to do |
| ISS-010 | R-005 | 6 commits on `main` (2d96435…2ba95db) are authored by the `BrightSelvaKumaran` identity (old global git email). It was never a collaborator, but GitHub lists it as a contributor. Fixing it means rewriting history and force-pushing `main`. | Owner decision | **Resolved** in R-006: `main` force-pushed by the owner (`2ba95db` → `eaffd9a`). Old branches deleted on GitHub. |
| ISS-006 | R-002 | Confirm slide direction M-07 (owner asked forward = left → right; the common convention is the opposite). Validate in the usability test. | E12-S03-T04 | Open |

## Configuration register (non-secret values only)

Filled in as owner tasks finish. **Never write secrets here.**

| Item | Value | Set in task |
|---|---|---|
| Cloudflare Account ID | — | E00-S02-T01 |
| R2 bucket | `vooruit-market-data` (planned) | E00-S02-T02 |
| D1 databases | `vooruit-db`, `vooruit-db-preview` (planned) | E00-S02-T04 |
| Pages project / prod URL | `vooruit` / `https://vooruit.pages.dev` (planned) | E00-S02-T05 |
| Google OAuth Web client ID | — | E00-S02-T07 |
| GA4 Measurement ID | — | E00-S02-T08 |
| Live dataset version | — (planned `2026.12.1`) | E02-S02-T05 |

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
