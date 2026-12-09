# Vooruit — Project Summary (run history)

> The detailed narrative of every execution run, newest first. Each run covers what was executed (epic, story or task), when, what changed, issues found and decisions made.
> **Status values are not kept here.** Current status lives in [LIFECYCLE-SUMMARY](LIFECYCLE-SUMMARY.md). Per-task timing lives in [TASK-LOG](TASK-LOG.md).
> All times are from the system clock (`date`), shown in the machine's local zone (IST, UTC+05:30).

## Open issues and follow-ups

| ID | Raised | Item | Linked task | State |
|---|---|---|---|---|
| ISS-001 | R-001 | Pepperstone redistribution rights unconfirmed (launch blocker LB-1) | E00-S03-T01 | Open |
| ISS-002 | R-001 | No push access to `brightselva/vooruit` for the local GitHub account (`BrightSelvaKumaran`, read-only) | E00-S02-T06, E00-S01-T07 | Closed in R-003 (owner signed in as `brightselva` via `gh auth login`) |
| ISS-003 | R-001 | Instrument end dates differ (19 Nov – 2 Dec 2026). Optional aligned re-export. | E02-S01-T06 | Open |
| ISS-004 | R-001 | Metal contract sizes (XAUUSD 100 oz, XAGUSD 5,000 oz) to verify against Pepperstone specs | E02-S01-T05 | Open |
| ISS-005 | R-002 | A GitHub token was shared in the chat, so it must be treated as exposed. Revoke it and create a new fine-grained token. The owner configures it locally with `gh auth login`. | E00-S02-T06 | Open |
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
