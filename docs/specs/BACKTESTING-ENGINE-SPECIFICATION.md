# Vooruit — Backtesting Engine Specification

> Status: Approved baseline · Engine version 1.0.0 · 2026-12-09
> Related: [MARKET-DATA-SPECIFICATION](MARKET-DATA-SPECIFICATION.md) · [REQUIREMENTS §2.6–2.9](../product/REQUIREMENTS.md#26-trading-simulation-trd) · [TESTING-STRATEGY](TESTING-STRATEGY.md)

The engine (`src/core/engine`) is the single simulation core for **manual replay (P1)** and **automated strategies (P3)**. Everything a user sees in trades and analytics comes from these rules. The same rules are shown to users in the "Execution assumptions" panel (TRD-11).

## 1. Principles

1. **Deterministic:** same dataset version + engine version + config + action sequence = identical results (NFR-08).
2. **No look-ahead:** the engine only knows bars up to the cursor.
3. **Conservative when uncertain:** when M1 data cannot tell what happened inside a bar, assume the outcome worse for the trader.
4. **Platform-owned:** balance, orders, fills, P/L and analytics are computed only by the engine. UI and strategies submit *intents*.
5. **Pure TypeScript:** no React, DOM, network or clock. Time comes from bars only.

## 2. Time model

- The clock is the **M1 bar stream** of one instrument.
- The **cursor** is the index of the last revealed M1 bar. "Now" means the **close** of the cursor bar.
- `step(bar)` advances the cursor by exactly one M1 bar and runs, in order:
  1. Fill queued orders (§5.1)
  2. Evaluate SL/TP for open positions (§5.3)
  3. Mark-to-market equity, margin check and stop-out (§6)
  4. Emit events
- Higher-timeframe stepping means stepping all its M1 bars in sequence. Nothing is skipped.

## 3. Account model

| Field | Definition |
|---|---|
| Currency | USD (P1 only) |
| Balance | Initial balance + Σ realised net P/L (commissions included) |
| Floating P/L | Σ unrealised P/L of open positions at "now" |
| Equity | Balance + floating P/L |
| Used margin | Σ position margins (§6) |
| Free margin | Equity − used margin |
| Margin level | Equity / used margin × 100% (∞ when no positions) |

## 4. Prices, spread and costs

| Item | Rule |
|---|---|
| Bid | Data price (MT5 bars are bid) |
| Spread (points) | From the session's **cost profile** (§4.1): `fixed` = `spreadPts` (default) · `historical` = `max(bar.sp, spreadPts floor)` |
| Ask | `bid + spread` for the same bar (all of O/H/L/C) |
| Buy | Opens at **ask**, closes at **bid** |
| Sell | Opens at **bid**, closes at **ask** |
| Slippage | `slippagePts` from the cost profile, always **adverse**, with the direction set by §4.2. Applied to market fills (open and close), SL fills, stop-outs and gap fills. Never applied to TP fills. |
| Commission | `commissionPerLotPerSide` USD × lots from the cost profile, charged at open **and** at close |
| Swap / rollover | **Not modelled in P1** (documented limitation) |

### 4.1 Cost profile (user-editable)

Every session has a **cost profile**. Vooruit fills in defaults per instrument, and the user can **edit every value**: in the new-session wizard, and during a session (changes apply to new orders only and are recorded in the action log). Users can save their own defaults per instrument in Settings (SES-13, S).

| Field | Default | Notes |
|---|---|---|
| `name` | `"Raw-spread example"` | Shown on the order panel, results page and in exports. It becomes `"Custom"` once any value is edited. |
| `spreadMode` | `fixed` | `fixed` or `historical` |
| `spreadPts` | Per-instrument default (table below) | Fixed spread in `fixed` mode. Minimum (floor) in `historical` mode. |
| `commissionPerLotPerSide` | **3.50 USD** | An **editable example** of a raw-spread account cost. Not a quote for any broker, instrument or account type. Can be set to 0 (spread-only accounts). |
| `slippagePts` | 0 | Adverse slippage per fill (§4.2) |

**Default spreads** (points) are the conservative 95th percentile of the Phase 1 dataset ([data spec §1.3](MARKET-DATA-SPECIFICATION.md#13-spread-quality)):

| EURUSD | GBPUSD | USDJPY | AUDUSD | USDCHF | USDCAD | NZDUSD | XAUUSD | XAGUSD |
|---|---|---|---|---|---|---|---|---|
| 2 | 7 | 5 | 3 | 8 | 8 | 6 | 21 | 47 |

**Why `fixed` is the default:** the data's `SPREAD` column behaves like the **minimum spread within each minute**. For example, EURUSD shows 0 in 90.7% of bars. Using it directly would make costs look too low. `historical` mode stays available as an option, labelled *"Historical (per-bar minimum; optimistic)"*, with `spreadPts` as a floor.

### 4.2 Slippage direction

Slippage is always adverse, so its sign depends on the side of the execution:

| Execution | Price used before slippage | Adverse slippage |
|---|---|---|
| Open buy | ask | **increase** entry price (+ `slippagePts`) |
| Open sell | bid | **decrease** entry price (− `slippagePts`) |
| Close buy position (sell to close) | bid | **decrease** exit price (− `slippagePts`) |
| Close sell position (buy to close) | ask | **increase** exit price (+ `slippagePts`) |

These rules apply to every fill type: market, queued, SL, stop-out, session-end and gap fills.

## 5. Orders and fills

### 5.1 Market orders

| Context | Fill policy | Fill price |
|---|---|---|
| Manual replay (default `fillPolicy = "cursorClose"`) | Immediately at "now" | Cursor bar close (bid; ask = close + spread), then adverse slippage (§4.2) |
| Market closed at cursor (next bar is after a `weekend`/`holiday`/`daily_break` gap) | Queued | Next bar **open** (bid or ask), then adverse slippage (§4.2) |
| Strategies (P3 default `fillPolicy = "nextOpen"`) | On the next `step` | Next bar **open** (bid or ask), then adverse slippage (§4.2) |

`cursorClose` uses the last known price, so it is never look-ahead. `nextOpen` is stricter, because a strategy decides on the close of a bar and so cannot trade at that same price.

### 5.2 Validation on submit

Rejections come with a reason code:

| Code | Rule |
|---|---|
| `VOLUME_INVALID` | lots < 0.01, or not a multiple of 0.01 |
| `SL_INVALID` | Buy SL ≥ current bid · Sell SL ≤ current ask |
| `TP_INVALID` | Buy TP ≤ current bid · Sell TP ≥ current ask |
| `NO_MARGIN` | Free margin after the order < 0 |
| `MARKET_CLOSED_NO_DATA` | Cursor is at the end of the data range |
| `RISK_NEEDS_SL` | Risk-% sizing without an SL |

**Risk-% sizing** includes every known cost, so the loss at the stop never exceeds the requested risk (except for gaps, see below):

```
riskBudgetUsd   = balance × risk%
entryFill       = expected fill price on the entry side (buy: ask, sell: bid) incl. adverse slippage   // spread is inside this
stopFill        = SL price moved by adverse exit slippage (§4.2)
lossPerLotUsd   = |entryFill − stopFill| × contractSize → USD (§7)  +  2 × commissionPerLotPerSide
lots            = floor(riskBudgetUsd / lossPerLotUsd / 0.01) × 0.01
```

- The spread is counted once, because a buy enters at the ask and is stopped at the bid (and the reverse for a sell). For USDxxx pairs, the USD conversion uses the current price.
- If `lots` < 0.01, reject with `VOLUME_INVALID` ("risk too small for this stop").
- The order panel shows the **planned risk in USD including costs**.
- Honest limit: a **gap through the SL** can lose more than the planned risk. The UI says so (§11).

### 5.3 Stop-loss and take-profit

Evaluated on every M1 bar **after** the fill:
- With `cursorClose`: from the next bar.
- With `nextOpen`: including the fill bar, after the open.

| Position | SL triggers when | TP triggers when |
|---|---|---|
| Buy (closes at bid) | bar **low (bid)** ≤ SL | bar **high (bid)** ≥ TP |
| Sell (closes at ask) | bar **high + spread** ≥ SL | bar **low + spread** ≤ TP |

| Situation | Rule |
|---|---|
| SL and TP both reachable in the same bar | **SL wins** (worst case) |
| Bar **opens beyond SL** (gap) | Fill at the bar's **open on the closing side** (buy position: open bid; sell position: open + spread = ask), which is worse than the SL. Then adverse slippage (§4.2: buy exit −, sell exit +). |
| Bar opens beyond TP (favourable gap) | Fill at **TP price** (conservative; no positive slippage) |
| Otherwise | Fill at the SL or TP price exactly. SL fills then get adverse slippage (§4.2). TP fills get none. |

### 5.4 Modify and close

- SL/TP modification uses the validation in §5.2 against "now" and takes effect from the next bar.
- Manual close: buy position at the cursor bid close, sell position at the cursor ask close, then adverse slippage (§4.2). Reason `manual`.
- Close reasons: `manual`, `sl`, `tp`, `stopout`, `sessionEnd` (open positions are closed at the last bar when the session is finished).

### 5.5 Not supported in P1

Pending limit/stop orders, partial close, trailing stop, OCO (P2: TRD-12). Partial fills, requotes and liquidity limits are not modelled (unlimited liquidity at the modelled price).

## 6. Margin and stop-out

| Item | Rule |
|---|---|
| Notional (USD) | Quote = USD (EURUSD, GBPUSD, AUDUSD, NZDUSD, XAUUSD, XAGUSD): `lots × contractSize × price` · Base = USD (USDJPY, USDCAD, USDCHF): `lots × contractSize` |
| Margin | `notional / leverage`, fixed at open price |
| Margin check | At submit (TRD-09) |
| Stop-out | After each step, if margin level < **50%**: close the position with the largest loss at the current price (reason `stopout`), recompute, repeat (TRD-10) |

## 7. P/L and currency conversion

- Gross P/L in quote currency = `(exit − entry) × direction × lots × contractSize` (direction +1 buy, −1 sell).
- Conversion to USD:
  - Quote = USD: as is.
  - Quote = JPY/CAD/CHF (pair is USDxxx): **divide by the pair's own price at the time** (exit bid for realised P/L, current mid for floating). No extra dataset needed.
- Net P/L = gross USD − open commission − close commission.
- Money is rounded to **cents** (round half away from zero) when a trade is realised. Floating values are unrounded internally and shown to 2 decimals.
- Values are computed with integer points and IEEE doubles in a fixed operation order, which makes results deterministic across browsers.

## 8. Analytics definitions

`src/core/analytics`, computed from the trade ledger and equity series:

| Metric | Definition |
|---|---|
| Net P/L | Σ net P/L of closed trades. Return % = Net P/L / initial balance. |
| Total / winning / losing | Count of closed trades / net > 0 / net < 0 (net = 0 is breakeven) |
| Win rate | winning / total |
| Average win / loss | Mean net of winners / mean net of losers (losses shown as negative) |
| Largest win / loss | Max / min net |
| Profit factor | Σ winners / |Σ losers|. Shown as "—" if there are no losers. |
| Expectancy | Net P/L / total trades |
| Planned R:R | `|TP − entry| / |entry − SL|` at entry. Mean over trades with both set. |
| Realised R | Net P/L ÷ initial risk in USD (`|entry − initialSL|` → USD, + commissions). Mean over trades with an initial SL. |
| Max drawdown | Largest peak-to-trough fall of **equity**, sampled at every M1 bar close and every fill: USD and % of the peak, with peak/trough dates. *Intrabar extremes are not included (documented).* |
| Equity / balance curves | Full series kept in the session. Display is downsampled to ≤ 5,000 points with LTTB (keeps extremes). |
| P3 additions | Trade distribution (histogram of R), Sharpe and Sortino on daily equity returns (annualised √252, risk-free = 0), exposure time %. |

## 9. Session file format (JSON, schema 1.0)

Extension `.vooruit.json`. Zod schema in `src/core/schema/session-file.ts`. Any breaking change bumps the major version.

```json
{
  "schemaVersion": "1.0",
  "app": { "name": "vooruit", "appVersion": "0.1.0", "engineVersion": "1.0.0" },
  "session": {
    "id": "0193b0c2-…", "name": "XAUUSD London breakout practice",
    "createdAt": "2027-01-14T10:00:00Z", "updatedAt": "2027-01-14T11:30:00Z",
    "status": "active | finished", "cursorTime": "2024-03-12T08:15:00Z", "timeframe": "M15"
  },
  "instrument": {
    "symbol": "XAUUSD", "category": "metals", "digits": 2, "point": 0.01,
    "contractSize": 100, "quoteCcy": "USD", "datasetVersion": "2026.12.1"
  },
  "range": { "from": "2024-01-01T00:00:00Z", "to": "2024-06-30T23:59:00Z" },
  "accountConfiguration": {
    "currency": "USD", "initialBalance": 10000, "leverage": 100,
    "costProfile": { "name": "Raw-spread example", "spreadMode": "fixed", "spreadPts": 21,
                     "commissionPerLotPerSide": 3.5, "slippagePts": 0 },
    "sizing": { "mode": "fixedLots", "value": 0.1 },
    "stopOutLevelPct": 50, "fillPolicy": "cursorClose"
  },
  "actions": [
    { "seq": 1, "time": "2024-03-12T08:15:00Z", "type": "open",
      "payload": { "side": "buy", "lots": 0.1, "sl": 2150.0, "tp": 2190.0 } }
  ],
  "trades": [
    { "id": "t1", "side": "buy", "lots": 0.1,
      "openTime": "…", "openPrice": 2161.35, "initialSl": 2150.0, "sl": 2150.0, "tp": 2190.0,
      "closeTime": "…", "closePrice": 2150.0, "closeReason": "sl",
      "commission": 0.7, "grossPnl": -113.5, "netPnl": -114.2, "rMultiple": -1.0 }
  ],
  "openPositions": [],
  "analytics": { "netPnl": -114.2, "totalTrades": 1, "winRate": 0, "maxDrawdownUsd": 114.2 },
  "drawings": [ { "type": "hline", "price": 2150.0, "color": "#e5484d" } ],
  "metadata": { "exportedAt": "2027-01-14T11:31:00Z", "notes": "" }
}
```

Rules:
- `actions` is the source of truth. `trades` and `analytics` are derived snapshots used for viewing without replay (EXP-03). Import recomputes analytics from `trades` and warns on mismatch.
- No PII. The user id and email are never stored in the file.
- Prices are decimal numbers rounded to `digits`. Times are ISO-8601 UTC.

## 10. Engine API (TypeScript sketch)

```ts
interface EngineConfig { instrument: InstrumentMeta; account: AccountConfiguration; }
interface OrderIntent { side: 'buy' | 'sell'; lots?: number; riskPct?: number; sl?: number; tp?: number; tag?: string; }

interface Engine {
  readonly version: '1.0.0';
  step(bar: Bar): EngineEvent[];                      // advance one M1 bar
  submit(intent: OrderIntent): Result<PositionId, RejectCode>;
  modify(id: PositionId, sl?: number | null, tp?: number | null): Result<void, RejectCode>;
  close(id: PositionId): Result<void, RejectCode>;
  finish(): EngineEvent[];                            // close all at last bar (sessionEnd)
  snapshot(): EngineSnapshot;                         // account, positions, ledger, equity series
}
// Restore = new engine + replay of actions with the same bars (deterministic).
```

**P3 Strategy API preview** (defined in E19): `onInit(params)`, `onBar(ctx: {bars, indicators, position, account})`, returning `OrderIntent[] | CloseIntent[]`. Strategies cannot touch balances or ledgers.

## 11. Known limitations (shown to users)

1. No tick data: M1 OHLC only. Intrabar order is unknown, so the worst case is assumed.
2. Ask prices are reconstructed as bid + the modelled spread. The default is a fixed spread per instrument. Historical mode uses the bar's minimum spread, which is optimistic.
3. Costs come from the user-editable cost profile, which may differ from any real broker account.
4. Gaps through a stop-loss can lose more than the planned risk.
5. No swaps or rollover, no partial fills, no requotes, unlimited liquidity.
6. Drawdown uses bar-close equity, not intrabar extremes.
7. Historical results do not predict future performance. Overfitting and look-ahead bias are real risks (Help page FDB-03).

## 12. Versioning

`engineVersion` is semver:
- **Patch:** fix with no numeric change.
- **Minor:** new feature with existing results unchanged.
- **Major:** any change that can alter results of existing sessions. Old sessions show "computed with engine x.y" and stay read-only if they can't be reproduced.
