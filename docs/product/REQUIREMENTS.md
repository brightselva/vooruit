# Vooruit — Requirements

> Status: Approved baseline · Version 1.0 · 2026-12-09
> Related: [PRODUCT-ROADMAP](PRODUCT-ROADMAP.md) · [SYSTEM-ARCHITECTURE](../architecture/SYSTEM-ARCHITECTURE.md) · [BACKTESTING-ENGINE-SPECIFICATION](../specs/BACKTESTING-ENGINE-SPECIFICATION.md) · [MARKET-DATA-SPECIFICATION](../specs/MARKET-DATA-SPECIFICATION.md)

## 1. Conventions

- **IDs** (`AREA-NN`) are stable. Never renumber them. Deprecate with ~~strikethrough~~ instead. User stories in [LIFECYCLE-SUMMARY](../lifecycle/LIFECYCLE-SUMMARY.md) reference these IDs.
- **Priority** (MoSCoW): **M** Must · **S** Should · **C** Could · **W** Won't (this phase).
- **Phase:** P1 (Jan 2027), P2 (Feb), P3 (Mar), P4 (future).

---

## 2. Phase 1 functional requirements

### 2.1 Authentication (AUTH)

| ID | Requirement | Pri |
|---|---|---|
| AUTH-01 | Sign-in is mandatory. Every page except the landing/login, privacy and terms pages requires an authenticated session. | M |
| AUTH-02 | Sign-in uses Google (Google Identity Services). No passwords are stored. | M |
| AUTH-03 | The server (Cloudflare Worker) verifies the Google ID token: signature against Google's keys, `iss`, `aud` = our client ID, `exp`, `email_verified = true`, and the nonce. | M |
| AUTH-04 | On first sign-in, create a user row with `id` (UUID v7), `google_sub`, `email`, `created_at`. On later sign-ins, update `last_login_at` at most once per 24 h. | M |
| AUTH-05 | The session is a signed token in an `HttpOnly; Secure; SameSite=Lax` cookie, valid 7 days with sliding renewal. JavaScript cannot read it. | M |
| AUTH-06 | Users can sign out, which clears the cookie and local session keys. | M |
| AUTH-07 | Users can delete their account, which removes the D1 user row. Local data removal is offered. | M |
| AUTH-08 | No personal data is collected beyond email, Google subject id and the timestamps above. | M |
| AUTH-09 | The login page shows what is stored and links to the privacy policy. | M |
| AUTH-10 | Login and API endpoints are rate-limited per IP. | S |

### 2.2 Session setup (SES)

A **backtest session** is one simulated account run on one instrument over one date range.

| ID | Requirement | Pri |
|---|---|---|
| SES-01 | Create a session by choosing an instrument from the 9 available ones, grouped by category (Forex, Metals). | M |
| SES-02 | Choose a date range inside the instrument's coverage, shown from the manifest. The default is the last 3 months. | M |
| SES-03 | Set the starting balance (default 10,000) in **USD** (the only account currency in P1). | M |
| SES-04 | Set leverage (default 1:100; options 1:1 … 1:500). | M |
| SES-05 | Each session has a **cost profile** ([engine §4.1](../specs/BACKTESTING-ENGINE-SPECIFICATION.md#41-cost-profile-user-editable)). Spread mode **fixed** (default, per-instrument default points) or **historical** (per-bar minimum with a floor, labelled optimistic). The spread value is **editable by the user**. | M |
| SES-06 | Commission per lot per side in USD, **editable by the user** (default 3.50, shown as "Raw-spread example", not a broker quote; can be 0). The active profile name and values are shown on the order panel, results page and in exports. | M |
| SES-07 | Slippage in points (default 0, editable), always adverse, with the direction set per execution side ([engine §4.2](../specs/BACKTESTING-ENGINE-SPECIFICATION.md#42-slippage-direction)). | S |
| SES-08 | Position-sizing default: fixed lots (default 0.10) or % risk of balance (needs SL). | M |
| SES-09 | Name a session. List, open, rename and delete local sessions. | M |
| SES-10 | A session stores the engine version and dataset version used, for reproducibility. | M |
| SES-11 | Sensible defaults let a beginner start in ≤ 3 clicks after login. | M |

### 2.3 Market data delivery (DATA)

| ID | Requirement | Pri |
|---|---|---|
| DATA-01 | Load the dataset manifest (instruments, coverage, partitions, checksums, quality, licence note). | M |
| DATA-02 | Download only the quarterly partitions needed for the chosen range, using short-lived signed links from the API (P1: presigned R2 S3-endpoint URLs; at go-live: edge data Worker, [architecture §7.4](../architecture/SYSTEM-ARCHITECTURE.md#74-data-delivery-path-private-data-vs-cdn-caching)). One links request per session load. | M |
| DATA-03 | Show download progress per partition and overall. Retry failed downloads (3 tries, backoff). | M |
| DATA-04 | Verify each partition's SHA-256 against the manifest. Reject and re-fetch on mismatch. | M |
| DATA-05 | Decode in a Web Worker. The main thread never blocks for more than 50 ms. | M |
| DATA-06 | Cache decoded or compressed partitions in IndexedDB, keyed by dataset version. Cached data needs no network. | M |
| DATA-07 | Let users see and clear cache usage (Settings → Storage). | S |
| DATA-08 | Show data provenance in the app: source, price basis (bid), timezone (UTC), coverage, known gaps. | M |
| DATA-09 | Never invent candles. Market closures and missing data are shown differently. | M |

### 2.4 Charting (CHART)

| ID | Requirement | Pri |
|---|---|---|
| CHART-01 | Candlestick and line chart types (TradingView Lightweight Charts, with attribution). | M |
| CHART-02 | Timeframes M1, M5, M15, M30, H1, H4, D1, W1, aggregated in the browser from M1 ([MARKET-DATA-SPECIFICATION §7](../specs/MARKET-DATA-SPECIFICATION.md#7-timeframe-aggregation)). | M |
| CHART-03 | Zoom and pan with mouse, trackpad and touch. | M |
| CHART-04 | Crosshair with OHLC, time and tick-volume readout. | M |
| CHART-05 | Time scale (UTC by default; a display timezone setting is S) and price scale with instrument precision. | M |
| CHART-06 | Auto-fit and reset view. | M |
| CHART-07 | Show open positions, SL/TP lines and executed-trade markers. | M |
| CHART-08 | Drawing tools: horizontal line, trend line, rectangle. Select, move and delete. Saved with the session. | S |
| CHART-09 | Display timezone setting (UTC, local, New York). | S |

### 2.5 Replay (RPL)

| ID | Requirement | Pri |
|---|---|---|
| RPL-01 | Start replay at any date in the session range. Bars before it are visible; bars after it are hidden. | M |
| RPL-02 | Step forward one bar of the current timeframe, or one M1 bar (fine step). | M |
| RPL-03 | Play and pause, with speeds 1, 2, 5, 10, 25, 50 and 100 bars per second (bars of the selected timeframe). | M |
| RPL-04 | Jump to a date or time (forward only while positions are open, so the engine processes every M1 bar in between). | M |
| RPL-05 | **No look-ahead:** the chart, crosshair, scales and engine never expose data after the replay cursor. A higher-timeframe candle in progress shows only its M1 bars so far. | M |
| RPL-06 | Changing timeframe during replay keeps the cursor time. | M |
| RPL-07 | Keyboard shortcuts: Space (play/pause), → (step), Shift+→ (M1 step), B/S (buy/sell). | S |
| RPL-08 | End of range: replay stops and offers "Finish session → results". | M |

### 2.6 Trading simulation (TRD)

All execution rules are in [BACKTESTING-ENGINE-SPECIFICATION](../specs/BACKTESTING-ENGINE-SPECIFICATION.md).

| ID | Requirement | Pri |
|---|---|---|
| TRD-01 | Market buy and sell at the current replay time. Fills follow engine rules (cursor bar close, bid/ask; queued to next open when the market is closed). | M |
| TRD-02 | Volume in lots: minimum 0.01, step 0.01. Or size by % risk with a stop-loss. | M |
| TRD-03 | Optional SL and TP, set by price or by points/pips. Shows risk in USD **including spread, slippage and commission**, and R:R, before placing. Risk-% sizing uses the same cost-inclusive formula ([engine §5.2](../specs/BACKTESTING-ENGINE-SPECIFICATION.md#52-validation-on-submit)). | M |
| TRD-04 | Modify the SL/TP of an open position, including by dragging lines on the chart (drag is S). | M |
| TRD-05 | Close a position fully at market. | M |
| TRD-06 | Multiple simultaneous positions, including hedged buy and sell. | M |
| TRD-07 | Panels for open positions and closed trades (time, side, volume, entry, exit, SL, TP, P/L, R, reason). | M |
| TRD-08 | Account bar showing balance, equity, used margin, free margin and margin level, updating every replay step. | M |
| TRD-09 | Reject an order if free margin is insufficient, with a clear message. | M |
| TRD-10 | Stop-out at 50% margin level, closing the biggest losing position first. Documented. | S |
| TRD-11 | An "Execution assumptions" panel is always reachable from the trade panel. | M |
| TRD-12 | Pending orders (limit/stop), partial close, trailing stop. | W (P2) |

### 2.7 Analytics (ANL)

Formulas are in [BACKTESTING-ENGINE-SPECIFICATION §8](../specs/BACKTESTING-ENGINE-SPECIFICATION.md#8-analytics-definitions).

| ID | Requirement | Pri |
|---|---|---|
| ANL-01 | Results summary: initial and final balance, net P/L (USD, %), total, winning and losing trades, win rate. | M |
| ANL-02 | Average win, average loss, largest win and loss, profit factor, expectancy per trade. | M |
| ANL-03 | Average realised R:R and planned R:R (trades with an SL only). | M |
| ANL-04 | Maximum drawdown (USD and %) on equity, with its dates. | M |
| ANL-05 | Equity curve and balance curve chart. | M |
| ANL-06 | Trade history table: sortable and filterable, with click-to-show on chart. | M |
| ANL-07 | Live mini-stats during replay (net P/L, trades, win rate). | S |
| ANL-08 | A banner on results: "Simulated historical results; not indicative of future performance", plus the assumptions used. | M |

### 2.8 Telemetry (TEL)

| ID | Requirement | Pri |
|---|---|---|
| TEL-01 | GA4 runs with Google Consent Mode v2. Analytics storage is denied until the user accepts the cookie banner. | M |
| TEL-02 | `user_id` is the Vooruit user UUID. Email or any other PII is **never** sent to GA. | M |
| TEL-03 | Funnel events: `login`, `session_created`, `data_loaded`, `replay_started`, `trade_opened`, `trade_closed`, `session_completed`, `json_exported`, `json_imported`, `feedback_opened`. | M |
| TEL-04 | Event parameters are limited to instrument, timeframe, counts and durations. No prices, balances or free text. | M |
| TEL-05 | Users can change consent later (footer link). | M |

### 2.9 Persistence and JSON export/import (EXP)

| ID | Requirement | Pri |
|---|---|---|
| EXP-01 | Sessions are saved automatically to IndexedDB (debounced, and on every trade). Nothing about sessions is stored on the server. | M |
| EXP-02 | Export a session as `.vooruit.json` ([schema](../specs/BACKTESTING-ENGINE-SPECIFICATION.md#9-session-file-format-json-schema-10)), version `1.0`. | M |
| EXP-03 | Import a `.vooruit.json` file. Validate with Zod, show clear errors, and rebuild results without replaying. | M |
| EXP-04 | Import is forward-compatible: newer minor versions load with a warning, and unknown major versions are refused. | M |
| EXP-05 | An imported session can be continued if its dataset version is still available. Otherwise it is read-only. | S |

### 2.10 Help and feedback (FDB)

| ID | Requirement | Pri |
|---|---|---|
| FDB-01 | First-run guided tour (≤ 5 steps) covering creating a session, replaying, trading and reading results. Skippable. | S |
| FDB-02 | A feedback link (form or Telegram) available everywhere. | M |
| FDB-03 | A Help page explaining execution assumptions, data provenance and backtest limits (look-ahead, overfitting, costs). | M |

### 2.11 User experience and motion (UX)

Design and implementation: [UI-DESIGN-SYSTEM](../specs/UI-DESIGN-SYSTEM.md). Pattern IDs M-01…M-12 are defined there.

| ID | Requirement | Pri |
|---|---|---|
| UX-01 | UI is built from shadcn/ui components restyled with the Vooruit theme (grey black, neon purple, ice white). Black dominates. | M |
| UX-02 | Buttons shrink slightly on press and spring back (M-01). | M |
| UX-03 | Tab groups use a sliding highlighter (M-02). | M |
| UX-04 | Changing numbers count from the old value (or 0 on first view) to the new value (M-03). Disabled during fast replay. | M |
| UX-05 | Cards expand into a detail view without collapsing the list or losing scroll position (M-04). | S |
| UX-06 | Toggle icons morph smoothly (M-05). | S |
| UX-07 | Icon buttons reveal their label on hover or focus (M-06). | S |
| UX-08 | Forward navigation slides left → right, back slides right → left (M-07). | M |
| UX-09 | Re-sorted rows animate to their new position (M-08). | S |
| UX-10 | Drag and drop to reorder lists (sessions, favourites, drawing layers), keyboard-accessible (M-09). | S |
| UX-11 | Panels and navigation open and close with interruptible spring motion (M-10). | M |
| UX-12 | Deletes animate out and offer Undo for 6 s before they are final (M-11). | M |
| UX-13 | Skeletons and loaders match the final layout, show real progress and cost no main-thread time (M-12). | M |
| UX-14 | All motion respects `prefers-reduced-motion` and the in-app motion setting. | M |

---

## 3. Phase 2 functional requirements (summary)

Detailed acceptance criteria are written into stories before Phase 2 starts.

| ID | Requirement | Pri |
|---|---|---|
| DRV-01 | Connect Google Drive in the browser with the `drive.file` scope only (Google Identity Services token client). Drive tokens stay in memory. | M |
| DRV-02 | Pick or create one Vooruit folder using Google Picker. Store only the folder id. | M |
| DRV-03 | Create, read, update and download session JSON files in that folder. | M |
| DRV-04 | Automatic sync after save, with offline queue, retry, duplicate detection, conflict handling (last-writer check using `modifiedTime`) and revoked-access handling. | M |
| DRV-05 | Disconnect Drive in one click, with a clear explanation of what access exists. | M |
| DRV-06 | Restore sessions from Drive. | M |
| UPL-01 | Upload CSV or JSON data, with format and delimiter detection (including the MT5 export format). | M |
| UPL-02 | Column mapping, timestamp format and timezone choice, instrument metadata (digits, contract size, category). | M |
| UPL-03 | Validation report: OHLC consistency, duplicates, ordering, gaps, precision. Preview before import. | M |
| UPL-04 | Uploaded data is stored locally (IndexedDB). It is never uploaded to Vooruit servers. | M |
| MKT-01 | Instrument metadata supports stocks, futures, commodities and indices (sessions, contract spec, currency). | M |
| TRD-12 | Pending orders (limit, stop), partial close, trailing stop. | S |
| SES-12 | Non-USD account currencies, converted via available USD pairs. | S |
| SES-13 | Save personal default cost profiles per instrument (Settings), used for new sessions. | S (P1 if time) |

## 4. Phase 3 functional requirements (summary)

| ID | Requirement | Pri |
|---|---|---|
| IND-01 | At least 8 built-in indicators at launch, about 20 in total. Add/remove, parameters, style, multiple at once, saved presets. | M |
| IND-02 | Indicators update incrementally during replay with no look-ahead. | M |
| CIND-01 | Custom indicators in JS/TS against a documented API (metadata, inputs, candle access, compute, outputs, render config). | M |
| CIND-02 | Source comes from an in-app editor (IndexedDB) or a Drive file picked by the user. | M |
| CIND-03 | Custom code runs in an isolated sandbox ([SECURITY §7](../architecture/SECURITY.md#7-user-code-isolation-phase-3)) with CPU and memory limits. | M |
| STR-01 | Strategies define entry/exit rules, SL/TP, sizing, risk and parameters, and only emit **order intents** through the Strategy API. | M |
| STR-02 | Two run modes, replay and full backtest, using the same deterministic engine as manual trading. | M |
| STR-03 | Chart markers for signals, entries, exits, SL/TP and positions. | M |
| STR-04 | Strategy analytics: P1 metrics plus trade distribution and risk-adjusted metrics (Sharpe and Sortino on daily returns). | M |

---

## 5. Non-functional requirements (all phases)

| ID | Category | Requirement |
|---|---|---|
| NFR-01 | Performance | Login to first chart in < 5 s for a 3-month range on a 20 Mbps connection with a cold cache, and < 1.5 s with a warm cache. |
| NFR-02 | Performance | Replay at 100 bars/s at 60 fps on a mid-range laptop (2020+). |
| NFR-03 | Performance | Initial JS bundle ≤ 300 KB gzipped. Chart and engine chunks are lazy-loaded. |
| NFR-04 | Performance | The engine processes 1 year of M1 (~372k bars) for full backtest in < 3 s in a Web Worker (P3). |
| NFR-05 | Cost | **$0/month** on free tiers until scale. **≤ $50/month** at 2M registered users. Guardrails are in [SYSTEM-ARCHITECTURE §9](../architecture/SYSTEM-ARCHITECTURE.md#9-cost-model-and-budget-guardrails). |
| NFR-06 | Cost | At most **3 Worker requests per backtest session load** (session check, links, and optionally a profile touch). No Worker calls during replay. |
| NFR-07 | Reliability | Session state survives reloads and crashes (IndexedDB autosave). |
| NFR-08 | Reproducibility | Same dataset version + engine version + config + actions = bit-identical trades and analytics. |
| NFR-09 | Security | Controls listed in [SECURITY](../architecture/SECURITY.md). No secrets in the repo. |
| NFR-10 | Privacy | Store only the data listed in AUTH-08. Comply with India's DPDP Act and GDPR basics (consent, deletion, privacy policy). |
| NFR-11 | Compatibility | Latest 2 versions of Chrome, Edge, Firefox and Safari. Desktop first; tablet and phone are usable for chart, replay and trading. |
| NFR-12 | Accessibility | WCAG 2.2 AA for non-chart UI. Keyboard operable. Colour is never the only signal (buy/sell also use labels). |
| NFR-13 | Observability | Client errors are reported to a free sink (Cloudflare Workers Logs). No PII in logs. |
| NFR-14 | Maintainability | Core logic (engine, aggregation, analytics, data decode) is pure TypeScript with no React/DOM, ≥ 90% unit test coverage. |
| NFR-15 | Honesty | Every results view states that results are simulated and lists the assumptions. |
