# Vooruit — Product Roadmap

> Status: Approved baseline · Version 1.0 · 2026-12-09
> Related: [PRODUCT-VISION](PRODUCT-VISION.md) · [REQUIREMENTS](REQUIREMENTS.md) · [LIFECYCLE-SUMMARY](../lifecycle/LIFECYCLE-SUMMARY.md) (live status)

This file holds **plans and release criteria**. Live delivery status lives only in [LIFECYCLE-SUMMARY](../lifecycle/LIFECYCLE-SUMMARY.md).

## Overview

| Phase | Theme | Window | Outcome |
|---|---|---|---|
| **1** | **Access**: core public launch | 10 Dec 2026 → **launch 14 Jan 2027** → feedback until 31 Jan | Sign in, pick a market, replay, trade, see analytics |
| **2** | **Ownership**: data and persistence | 1 – 28 Feb 2027 | Google Drive sync, custom data upload, more markets |
| **3** | **Intelligence**: indicators and strategies | 1 – 31 Mar 2027 | Built-in and custom indicators, automated strategies |
| **4** | **Ecosystem**: future | After Mar 2027, no fixed dates | Visual builder, optimisation, community, Python, paper trading |

---

## Phase 1: Core public launch (Access)

**Objective:** a user signs in, selects a market, loads historical data, replays price, places simulated trades and analyses performance, with no help.

### Scope

| Area | Included |
|---|---|
| Login | Mandatory Google sign-in (Cloudflare Worker + D1); account deletion |
| Data | **Route decided in E00-S03.** Plan A: 9 built-in M1 datasets (MT5 demo export, Jan 2023 → Nov/Dec 2026) as login-gated quarterly partitions from R2, **only with written permission**. Plan B: users import their own MT5 CSV export (stays in their browser). |
| Session | Instrument, date range, starting balance (USD), leverage, **editable cost profile** (spread, commission per lot, slippage, with defaults), position sizing |
| Chart | Candles + line, M1→W1 timeframes built from M1, zoom/pan, crosshair, scales, auto-fit/reset, basic drawing tools |
| Replay | Bar-by-bar reveal, play/pause/step, speed control, jump to date, no look-ahead |
| Trading | Market buy/sell, volume, SL/TP, modify SL/TP, close (full), positions and history, balance/equity/margin |
| Analytics | Results summary, trade history, equity curve, drawdown |
| Portability | Versioned JSON export/import (schema 1.0); sessions kept locally in IndexedDB |
| Telemetry | GA4 with consent, core-journey funnel |

**Instruments:** EURUSD, GBPUSD, USDCAD, USDJPY, NZDUSD, AUDUSD, USDCHF, XAUUSD, XAGUSD.
(AUDCAD from the original idea is not in the dataset; AUDUSD and USDCHF are added.)

**Out of scope for Phase 1:** indicators, automated strategies, pending orders, partial closes, swaps/rollover, non-USD account currency, Google Drive.

### Week plan

| Week | Dates | Focus (epics) |
|---|---|---|
| 1 | 10 – 16 Dec | E01 Tooling, deploy & design system · E02 Data pipeline · E00-S02 account setup (owner) |
| 2 | 17 – 23 Dec | E03 Login · E04 Data delivery · E05 Charting |
| 3 | 24 – 30 Dec | E06 Replay · E07 Simulation engine |
| 4 | 31 Dec – 6 Jan | E08 Trading UI · E09 Analytics · E10 Sessions & JSON |
| 5 | 7 – 13 Jan | E11 Telemetry & consent · E12 Launch readiness, E2E tests, fixes |
| Launch | **14 Jan 2027** | Public link + feedback campaign until 31 Jan |

Risk: the holiday weeks (24 Dec – 1 Jan) cut capacity. If E07 slips, drawing tools (CHART-08) are the first thing cut.

### Launch blockers

| ID | Blocker | Owner |
|---|---|---|
| LB-1 | **Licence for any built-in data**: written permission from the MT5 demo server's operator, a licensed source, or launch with user-imported data only (Plan B) | Product owner |
| LB-2 | Cloudflare, Google Cloud, GA4 and GitHub access set up (E00-S02) | Product owner |
| LB-3 | Phase 1 E2E success test passes on Chrome, Edge, Firefox, Safari | Engineering |

### Feedback campaign (14 – 31 Jan)

Share in Telegram groups, Instagram and other channels. Invite beginner and intermediate traders, collect bugs and feature requests (in-app feedback link), watch funnel data, and ship usability fixes weekly.

### Release criteria

- A new user completes login → session → replay → ≥1 trade → results **without assistance** (moderated test with ≥5 people).
- All Phase 1 *Must* requirements pass acceptance tests.
- No open P0/P1 bugs.
- Running cost **$0/month** on free tiers.

---

## Phase 2: Google Drive and custom data (Ownership)

**Objective:** users control their files and can use data from their own broker or provider.

| Area | Scope |
|---|---|
| Google Drive | Connect Drive in the browser (`drive.file` scope + Google Picker). One user-chosen folder: create, read, update, download session files. Clear disconnect. |
| Sync | Versioned JSON sync. Handles interruptions, duplicates, concurrent edits and revoked access. Local copy stays usable offline. |
| Custom data | Upload CSV/JSON. Format detection, column mapping, timestamp/timezone setup, OHLC validation, duplicates, missing intervals, precision, preview before import. |
| Markets | Forex, stocks, futures, commodities, indices via instrument metadata (sessions, contract specs). |
| Common data model | All sources go through one normalisation pipeline ([MARKET-DATA-SPECIFICATION §8](../specs/MARKET-DATA-SPECIFICATION.md#8-phase-2-user-uploaded-data)) |
| Improvements | Chart and replay performance, execution UX, analytics presentation, caching, responsive design, January feedback fixes |
| Engine additions | Pending orders (limit/stop), partial close, non-USD account currencies |

**Release criteria:** users can connect Drive, keep their sessions and load their own data without depending on Vooruit's datasets. Running cost stays within budget.

---

## Phase 3: Indicators and automated strategies (Intelligence)

**Objective:** turn Vooruit into a programmable research environment.

| Area | Scope |
|---|---|
| Built-in indicators | About 20 (trend: SMA, EMA, WMA, VWMA, Supertrend · momentum: RSI, MACD, Stochastic, CCI, ROC · volatility: Bollinger, ATR, Keltner · volume: OBV, Volume, MFI · other: VWAP, Parabolic SAR, ADX, Ichimoku). **Minimum 8 to ship**; the rest when tested. |
| Indicator UX | Add/remove, parameters, colours, multiple at once, saved configs, live during replay |
| Custom indicators | JS/TS against a documented API. Written in an in-app editor or picked from Drive. Run in an isolated sandbox. |
| Strategies | Entry/exit rules, indicator rules, SL/TP, sizing, risk, parameters. The platform owns balance, orders and analytics. |
| Run modes | Replay mode (no future candles) and full backtest mode. Same deterministic engine as manual trading. |
| Visualisation | Entry/exit markers, signals, SL/TP levels, open and closed trades |
| Strategy analytics | Net P/L, trades, win rate, profit factor, avg win/loss, max drawdown, equity curve, trade distribution, risk-adjusted metrics |

**Release criteria:** a user creates or loads a strategy, runs it on history and sees signals and performance on the chart. Results state their assumptions.

---

## Phase 4: Ecosystem (future, no commitments)

Visual strategy builder · parameter optimisation · walk-forward testing · advanced risk and portfolio analytics · Python in a controlled sandbox (e.g. Pyodide) · community publishing, profiles, forks, comments · paper trading on forward data · more markets and sources · optional broker integrations.

Community rule: backtest results are clearly separated from independently verified live results and are never presented as guaranteed returns.

---

## Scale and cost milestones (all phases)

| Trigger | Action |
|---|---|
| Worker requests approach 70k/day | Move to Workers Paid ($5/month) before the free 100k/day limit makes requests fail |
| ~300k monthly active users | Review the cost dashboard against the ≤ $50 budget |
| Going live on a custom domain | Make the repo private, rotate the GitHub token, buy the domain (≈ $10/year, outside the running budget) |
