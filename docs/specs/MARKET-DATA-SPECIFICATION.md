# Vooruit — Market Data Specification

> Status: Approved baseline · Version 1.0 · 2026-12-09
> Related: [SYSTEM-ARCHITECTURE §7.2](../architecture/SYSTEM-ARCHITECTURE.md#72-r2-layout) · [BACKTESTING-ENGINE-SPECIFICATION](BACKTESTING-ENGINE-SPECIFICATION.md) · [TESTING-STRATEGY](TESTING-STRATEGY.md)

Historical data is the foundation of the product. This spec defines the source, the validation rules, the processed format, the manifest and how the browser uses the data.

## 1. Source dataset (Phase 1)

| Item | Value |
|---|---|
| Provider | **Pepperstone**, MetaTrader 5 history export |
| Location (owner's machine) | `~/Desktop/CHARTDATA/{FOREX,COMMODITY}/` (**never committed**) |
| Files | 2 per instrument: `SYMBOL_M1_2023…_202601022354.csv` and `SYMBOL_M1_202601…_2026….csv` |
| Raw size | 740 MB CSV |
| Format | Tab-separated, CRLF, header `<DATE> <TIME> <OPEN> <HIGH> <LOW> <CLOSE> <TICKVOL> <VOL> <SPREAD>` |
| Date/time | `YYYY.MM.DD` + `HH:MM:SS`, **broker server time** (see §3) |
| Price basis | **Bid** (MT5 bar standard) |
| `TICKVOL` | Number of price updates in the minute (kept) |
| `VOL` | Always 0 (dropped) |
| `SPREAD` | Spread in **points** as reported by MT5 for the bar (kept; used for the historical spread mode) |
| Licence | ⚠️ **Redistribution not yet confirmed. Launch blocker LB-1.** Personal-use export terms may not allow public serving. |

### 1.1 Inventory (validated 2026-12-09)

Times are server time. Rows are the combined 2023–25 and 2026 files.

| Symbol | Category | First bar | Last bar | Bars | Median spread (pts) 2023–25 / 2026 |
|---|---|---|---|---|---|
| EURUSD | Forex | 2023-01-05 00:00 | 2026-12-02 23:58 | 1,455,626 | 0 / 0 |
| GBPUSD | Forex | 2023-01-05 00:00 | 2026-12-02 23:58 | 1,455,276 | 0 / 0 |
| USDCAD | Forex | 2023-01-05 00:00 | 2026-12-02 23:58 | 1,455,452 | 2 / 1 |
| USDJPY | Forex | 2023-01-05 00:00 | 2026-11-19 16:29 | 1,441,266 | 0 / 0 |
| USDCHF | Forex | 2023-01-05 00:00 | 2026-11-19 16:18 | 1,440,485 | 1 / 0 |
| AUDUSD | Forex | 2023-01-05 00:01 | 2026-11-20 04:35 | 1,442,963 | 0 / 0 |
| NZDUSD | Forex | 2023-01-05 00:03 | 2026-11-20 05:21 | 1,442,157 | 2 / 2 |
| XAUUSD | Metals | 2023-01-05 01:00 | 2026-11-20 04:37 | 1,373,314 | 11 / 12 |
| XAGUSD | Metals | 2023-01-05 01:00 | 2026-12-02 23:58 | 1,385,016 | 17 / 33 |

Quality results (all 18 files): **0 OHLC violations, 0 duplicate or out-of-order timestamps.** The 2023–25 files end 2026-01-02 23:54 and the 2026 files start 2026-01-05, so they join with no overlap. Gap profile: [§5.3](#53-gap-classification).

Notes:
- The end dates differ by instrument. The manifest publishes **each instrument's real coverage**. Optional before launch: re-export so all instruments end on the same date (task E02-S01-T06).
- Median spreads of 0–2 points suggest a raw-spread (commission) account. The session defaults ([engine spec §4](BACKTESTING-ENGINE-SPECIFICATION.md#4-prices-spread-and-costs)) show users this.

### 1.2 Instrument metadata

| Symbol | Digits | Point | Pip | Contract size | Quote ccy | Min/step lot |
|---|---|---|---|---|---|---|
| EURUSD, GBPUSD, AUDUSD, NZDUSD | 5 | 0.00001 | 0.0001 | 100,000 | USD | 0.01 / 0.01 |
| USDCAD | 5 | 0.00001 | 0.0001 | 100,000 | CAD | 0.01 / 0.01 |
| USDCHF | 5 | 0.00001 | 0.0001 | 100,000 | CHF | 0.01 / 0.01 |
| USDJPY | 3 | 0.001 | 0.01 | 100,000 | JPY | 0.01 / 0.01 |
| XAUUSD | 2 | 0.01 | 0.1 | 100 oz | USD | 0.01 / 0.01 |
| XAGUSD | 3 | 0.001 | 0.01 | 5,000 oz | USD | 0.01 / 0.01 |

Contract sizes for metals are **to be verified against Pepperstone's contract specifications** (task E02-S01-T05). Metadata lives in `src/core/market-data/instruments.ts` and is copied into the manifest.

## 2. Pipeline overview

```
MT5 CSV (server time) ─► parse ─► validate (V-rules) ─► convert to UTC ─► merge files
   ─► classify gaps ─► quality report ─► split into UTC quarters ─► encode VBAR v1
   ─► gzip ─► sha256 ─► manifest.json ─► upload to R2 (datasets/<version>/)
```

Implemented by `tools/data-pipeline` (Node 22+, streaming, no full-file loads):

```
npm run data:build -- --input ~/Desktop/CHARTDATA --out .data-out --version 2026.12.1
npm run data:verify -- --out .data-out            # re-decode + recheck every partition
npm run data:upload -- --out .data-out            # wrangler/S3 to R2 (owner's machine)
```

The same validation and normalisation code is reused in the browser for Phase 2 uploads (`src/core/market-data/normalise`).

## 3. Time zone rule

Pepperstone MT5 server time follows the **"New York close" convention: server = New York time + 7 hours, all year.** Effectively that is UTC+2 when New York is on standard time and UTC+3 when New York observes DST.

```
utc = serverTime − 7h → interpreted in America/New_York → to UTC
equivalently: offset = isNewYorkDST(instant) ? 3h : 2h;  utc = serverTime − offset
```

DST switches happen on Sundays (US: 2nd Sunday of March, 1st Sunday of November, 02:00 local). The market is closed then, so no bar is ambiguous.

**Verification (done 2026-12-09):** the highest tick-volume minute on US jobs-report Fridays (08:30 New York) in EURUSD 2023–2025 is **15:30 server time in 25 of 37 months**. Most others are months where the report was not on the first Friday. A fixed +2h or +3h offset would have split the spike between 15:30 and 16:30. Pipeline test **T-TZ-1** keeps this check automated.

Consequences:
- All stored times are **UTC unix seconds**.
- Server midnight = **17:00 New York** = the forex daily close. D1 candles therefore use the 17:00 New York boundary ([§7](#7-timeframe-aggregation)).

## 4. Normalised bar model

```ts
interface Bar {               // one M1 bar, bid prices
  t: number;                  // UTC unix seconds, bar open time, multiple of 60
  o: number; h: number; l: number; c: number;   // integer points (price / point)
  tv: number;                 // tick volume ≥ 0
  sp: number;                 // spread in points ≥ 0 (as reported)
}
```

Prices are **integer points**, so arithmetic is exact. Example: XAUUSD 3546.73 → `354673`.
Conversion to display: `price = points × 10^-digits`.

## 5. Validation rules

### 5.1 Hard rules (failure rejects the build)

| ID | Rule |
|---|---|
| V-01 | Header matches the MT5 column set exactly |
| V-02 | Every row has 9 fields. Date and time parse. Numbers parse. |
| V-03 | Price has ≤ `digits` decimals (no precision loss when converting to points) |
| V-04 | `low ≤ min(open, close)` and `high ≥ max(open, close)`, `low > 0` |
| V-05 | `tickvol ≥ 0`, `spread ≥ 0` |
| V-06 | Timestamps strictly increase after UTC conversion (no duplicates, no reordering) |
| V-07 | Timestamp seconds = 0 (minute-aligned) |
| V-08 | Files of the same symbol do not overlap. If they ever do, the later export wins and the overlap is reported. |
| V-09 | Round-trip: decoding the written partition reproduces the input bars exactly |

### 5.2 Soft rules (flagged in the quality report, never "fixed")

| ID | Rule |
|---|---|
| Q-01 | Bar range > 20 × rolling median range (1,440-bar window): possible spike |
| Q-02 | Gap between consecutive bars where open − previous close > 50 × median range |
| Q-03 | Spread > 50 × median spread |
| Q-04 | Missing interval not explained by a closure ([§5.3](#53-gap-classification)) |

### 5.3 Gap classification

The platform **never fabricates candles.** Every gap > 1 minute is classified and stored in the quality file:

| Class | Definition | Observed (per instrument, 2023 → 2026) |
|---|---|---|
| `weekend` | Friday close → Sunday/Monday open (≈ 48 h) | ~205 |
| `holiday` | ≥ 3 days, or a known holiday calendar date (Christmas, New Year) | 2 (FX), 4–5 (metals) |
| `daily_break` | Metals' daily ~1 h maintenance break around server midnight | ~800 (metals only) |
| `no_ticks` | < 60 min during market hours with no price change (illiquid minutes) | FX ~1,000–1,300; metals ~25–100 |
| `missing` | Anything else (unexpected outage) | 3 short ones per FX pair (1 h–1 d), to be listed in the report |

The chart shows `weekend`, `holiday` and `daily_break` as normal session gaps (time compressed). `missing` is marked with a subtle gap marker and listed in Data info (DATA-08).

## 6. Processed format

### 6.1 Partitioning

- One file per **instrument × UTC calendar quarter** (`2023-Q1` … `2026-Q4`): 16 per instrument, 144 in total.
- Partition id: `forex/EURUSD/M1/2024-Q3`.
- Size estimate: ~93k bars × 26 B ≈ 2.4 MB raw → **~0.8–1.2 MB gzipped**. Whole dataset ≈ 150 MB.
- The last partition of each instrument is marked `"partial": true`.

### 6.2 VBAR v1 binary layout (little-endian, then gzip)

| Offset | Type | Field |
|---|---|---|
| 0 | char[4] | Magic `VBAR` |
| 4 | u16 | Format version = 1 |
| 6 | u16 | Flags (bit0 = partial) |
| 8 | u32 | `n` = bar count |
| 12 | u8 | Digits |
| 13 | u8[3] | Reserved (0) |
| 16 | char[12] | Symbol, ASCII, NUL-padded |
| 28 | u32 | First bar time (UTC s) |
| 32 | u32 | Last bar time (UTC s) |
| 36 | u8[28] | Reserved (0) |
| 64 | u32[n] | `t` |
| … | i32[n] ×4 | `o`, `h`, `l`, `c` (points) |
| … | u32[n] | `tv` |
| … | u16[n] | `sp` |

The format is column-oriented, so the browser builds typed arrays with no per-bar objects. Compression: gzip level 9, decompressed in the browser with `DecompressionStream('gzip')`.
Possible future optimisation (VBAR v2): delta-encode `t` and prices. Only do this if the E02 measurements justify it.

### 6.3 Manifest (`datasets/<version>/manifest.json`)

```json
{
  "schemaVersion": "1.0",
  "datasetVersion": "2026.12.1",
  "generatedAt": "2026-12-12T10:00:00Z",
  "source": {
    "provider": "Pepperstone",
    "platform": "MetaTrader 5 export",
    "priceBasis": "bid",
    "sourceTimezone": "server time = America/New_York + 7h",
    "storedTimezone": "UTC",
    "licence": { "status": "pending-confirmation", "note": "LB-1" }
  },
  "instruments": [
    {
      "symbol": "EURUSD", "category": "forex", "digits": 5, "point": 0.00001,
      "pipSize": 0.0001, "contractSize": 100000, "baseCcy": "EUR", "quoteCcy": "USD",
      "minLot": 0.01, "lotStep": 0.01,
      "coverage": { "from": "2023-01-04T22:00:00Z", "to": "2026-12-02T21:58:00Z" },
      "bars": 1455626,
      "spreadMedianPts": 0,
      "partitions": [
        { "id": "forex/EURUSD/M1/2023-Q1", "from": "…", "to": "…", "bars": 0,
          "bytes": 0, "sha256": "…", "partial": false }
      ],
      "quality": { "ohlcViolations": 0, "duplicates": 0,
                   "gaps": { "weekend": 0, "holiday": 0, "daily_break": 0, "no_ticks": 0, "missing": 0 },
                   "flags": 0, "reportKey": "quality/EURUSD.json" }
    }
  ]
}
```

Validated by `src/core/schema/manifest.ts` (Zod). `datasets/current.json` points to the live version. Versions are immutable: any data change means a new version, and old versions stay available as long as sessions reference them (at least 12 months).

## 7. Timeframe aggregation

The browser derives every timeframe from M1 (`src/core/market-data/aggregate.ts`):

| TF | Bucket rule (UTC unless noted) |
|---|---|
| M5, M15, M30 | `floor(t / (k·60)) · k·60` |
| H1 | Hour start |
| H4 | 4-hour blocks aligned to the **17:00 New York** day start (server-day aligned: 00, 04, 08 … server time) |
| D1 | Trading day from 17:00 New York to 17:00 New York, labelled with the date of the session close (MT5-equivalent) |
| W1 | Trading week from Sunday 17:00 New York, labelled with Monday's date |

Rules:
- `o` = first M1 open, `h` = max, `l` = min, `c` = last close, `tv` = sum, `sp` = min (spread display only).
- An empty bucket produces **no bar**.
- During replay the current higher-timeframe bar is **partial**: built only from M1 bars ≤ the cursor (RPL-05).
- Property tests: aggregating M1 → M15 → H1 equals aggregating M1 → H1 directly, for buckets aligned the same way.

## 8. Phase 2: user-uploaded data

Uploads use the same pipeline as §2, running in the data worker:

| Step | Behaviour |
|---|---|
| Detect | Delimiter, header, MT5/MT4/generic CSV/JSON array formats |
| Map | Column mapping UI (time/date, OHLC, volume, spread optional) |
| Time | Format detection, source timezone (UTC / fixed offset / "server = NY+7h" / IANA zone) |
| Metadata | Symbol, category (forex/stock/future/commodity/index), digits, contract size, quote currency, trading sessions |
| Validate | V-02…V-07 hard, Q-rules soft. Duplicates, reordering, gaps and precision reported. |
| Preview | First/last 50 bars plus a chart preview before import |
| Store | IndexedDB as user dataset `user:<uuid>`, using the same VBAR format. Never uploaded to Vooruit. |

Market differences (sessions, contract specs, price conventions) are kept as **instrument metadata**. The model does not assume every market behaves like forex.

## 9. Operational procedure for a new dataset version

1. Put the new exports in the CHARTDATA folder.
2. `data:build` → read the quality report. Any hard-rule failure stops the release.
3. `data:verify`.
4. `data:upload` to `datasets/<new-version>/`, then switch `datasets/current.json`.
5. Record the version, coverage and quality summary in [PROJECT-SUMMARY](../lifecycle/PROJECT-SUMMARY.md).
