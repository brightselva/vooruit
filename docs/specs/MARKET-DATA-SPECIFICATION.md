# Vooruit — Market Data Specification

> Status: Approved baseline · Version 1.0 · 2026-12-09
> Related: [SYSTEM-ARCHITECTURE §7.2](../architecture/SYSTEM-ARCHITECTURE.md#72-r2-layout) · [BACKTESTING-ENGINE-SPECIFICATION](BACKTESTING-ENGINE-SPECIFICATION.md) · [TESTING-STRATEGY](TESTING-STRATEGY.md)

Historical data is the foundation of the product. This spec defines the source, the validation rules, the processed format, the manifest and how the browser uses the data.

## 1. Source dataset (Phase 1)

| Item | Value |
|---|---|
| Provider | **MetaTrader 5 demo-account** history export. Server name and operating company **to be confirmed** (E00-S03-T03). *Earlier docs said Pepperstone; corrected 2026-12-10.* |
| Location (owner's machine) | `~/Desktop/CHARTDATA/{FOREX,COMMODITY}/` (**never committed**) |
| Files | 2 per instrument: `SYMBOL_M1_2023…_202601022354.csv` and `SYMBOL_M1_202601…_2026….csv` |
| Raw size | 740 MB CSV |
| Format | Tab-separated, CRLF, header `<DATE> <TIME> <OPEN> <HIGH> <LOW> <CLOSE> <TICKVOL> <VOL> <SPREAD>` |
| Date/time | `YYYY.MM.DD` + `HH:MM:SS`, **broker server time** (see §3) |
| Price basis | **Bid** (MT5 bar standard) |
| `TICKVOL` | Number of price updates in the minute (kept) |
| `VOL` | Always 0 (dropped) |
| `SPREAD` | Spread in **points** as reported by MT5 for the bar (kept; used for the historical spread mode) |
| Licence | ⛔ **Not cleared for publication.** Broker demo terms generally allow only personal, non-commercial use and forbid redistribution. MetaQuotes publishes no data licence for its demo server. **Until written permission exists (LB-1), this data is used only on the owner's machine for development**: never committed, never uploaded to R2, never served. |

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
- Spreads are mostly 0–2 points, which points to a raw-spread (commission) account. The `SPREAD` column needs care: see §1.3.

### 1.3 Spread quality

Measured 2026-12-09 over every bar (2023 → 2026). Session buckets use server hours: Asia 00–09, London 09–15, London/NY overlap 15–19, late NY 19–24.

| Symbol | Zero-spread bars | p50 | p95 | p99 | Max | Missing | Asia: zero % / p50 / p95 | London | Overlap | Late NY |
|---|---|---|---|---|---|---|---|---|---|---|
| EURUSD | **90.7%** | 0 | 2 | 43 | 200 | 0 | 81% / 0 / 30 | 98% / 0 / 0 | 98% / 0 / 0 | 94% / 0 / 1 |
| GBPUSD | 55.7% | 0 | 7 | 89 | 360 | 0 | 31% / 1 / 61 | 71% / 0 / 2 | 82% / 0 / 2 | 60% / 0 / 4 |
| USDJPY | 63.2% | 0 | 5 | 71 | 210 | 0 | 49% / 1 / 48 | 72% / 0 / 2 | 79% / 0 / 2 | 67% / 0 / 3 |
| AUDUSD | 86.6% | 0 | 3 | 48 | 250 | 0 | 78% / 0 / 29 | 94% / 0 / 1 | 96% / 0 / 0 | 87% / 0 / 1 |
| USDCHF | 57.2% | 0 | 8 | 117 | 351 | 0 | 39% / 1 / 83 | 69% / 0 / 3 | 78% / 0 / 2 | 59% / 0 / 4 |
| USDCAD | 6.8% | 1 | 8 | 65 | 210 | 0 | 5% / 2 / 47 | 8% / 1 / 3 | 9% / 1 / 3 | 8% / 1 / 4 |
| NZDUSD | 0.0% | 2 | 6 | 63 | 201 | 0 | 0% / 2 / 40 | 0% / 2 / 3 | 0% / 2 / 3 | 0% / 2 / 4 |
| XAUUSD | 0.1% | 11 | 21 | 27 | 200 | 0 | 0% / 13 / 24 | 0% / 11 / 17 | 0% / 10 / 16 | 0% / 11 / 20 |
| XAGUSD | 0.1% | 18 | 47 | 62 | 498 | 0 | 0% / 19 / 54 | 0% / 17 / 45 | 0% / 17 / 42 | 0% / 17 / 45 |

What this tells us:
- **The column behaves like the minimum spread seen in each minute, not the average.** 90.7% zeros on EURUSD is not a realistic cost to trade at.
- Spreads widen sharply around the Asia session and the daily rollover (high p95/p99 there). The maxima come from rollover and illiquid minutes.
- There are no missing values, so the column is complete but optimistic.

Decision: the engine **defaults to a fixed, user-editable spread per instrument**, set to the overall p95 above (EURUSD 2, GBPUSD 7, USDJPY 5, AUDUSD 3, USDCHF 8, USDCAD 8, NZDUSD 6, XAUUSD 21, XAGUSD 47 points). Historical mode is optional and labelled optimistic ([engine spec §4.1](BACKTESTING-ENGINE-SPECIFICATION.md#41-cost-profile-user-editable)). The pipeline recomputes this table for every dataset version and stores it in the quality report and manifest (`spreadStats`).

### 1.2 Instrument metadata

| Symbol | Digits | Point | Pip | Contract size | Quote ccy | Min/step lot |
|---|---|---|---|---|---|---|
| EURUSD, GBPUSD, AUDUSD, NZDUSD | 5 | 0.00001 | 0.0001 | 100,000 | USD | 0.01 / 0.01 |
| USDCAD | 5 | 0.00001 | 0.0001 | 100,000 | CAD | 0.01 / 0.01 |
| USDCHF | 5 | 0.00001 | 0.0001 | 100,000 | CHF | 0.01 / 0.01 |
| USDJPY | 3 | 0.001 | 0.01 | 100,000 | JPY | 0.01 / 0.01 |
| XAUUSD | 2 | 0.01 | 0.1 | 100 oz | USD | 0.01 / 0.01 |
| XAGUSD | 3 | 0.001 | 0.01 | 5,000 oz | USD | 0.01 / 0.01 |

Contract sizes for metals are **to be verified against the demo server's symbol specifications** (MT5 → Market Watch → Symbols → Specification) (task E02-S01-T05). Metadata lives in `src/core/market-data/instruments.ts` and is copied into the manifest.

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
npm run data:upload -- --out .data-out            # R2 S3 API (owner's machine); refuses while the licence is pending
npm run data:measure -- --out .data-out           # partition sizes, decode time, delta-encoding trial
npm run data:synth -- --out <dir>                 # synthetic MT5 exports for tests
```

Implementation and usage: [tools/data-pipeline/README.md](../../tools/data-pipeline/README.md).

The same validation and normalisation code is reused in the browser for Phase 2 uploads (`src/core/market-data/normalise`).

## 3. Time zone rule

The MT5 demo server's time follows the **"New York close" convention: server = New York time + 7 hours, all year.** Effectively that is UTC+2 when New York is on standard time and UTC+3 when New York observes DST.

```
utc = serverTime − 7h → interpreted in America/New_York → to UTC
equivalently: offset = isNewYorkDST(instant) ? 3h : 2h;  utc = serverTime − offset
```

DST switches happen on Sundays (US: 2nd Sunday of March, 1st Sunday of November, 02:00 local). The market is closed then, so no bar is ambiguous.

### 3.1 Evidence

The conversion is a publishing decision, so it rests on several **independent** kinds of evidence. Status on 2026-12-09:

| # | Check | Method | Result |
|---|---|---|---|
| 1 | Operator's documented convention | The demo server operator's published server-time statement, captured with URL and date in the quality report | ⏳ **To do** (E02-S01-T08) |
| 2 | Weekly open and close | First bar after each weekend and last bar before it (EURUSD 2023–2026) | ✅ 201/204 weeks open **Mon 00:0x** server time, 200/204 close **Fri 23:5x**. That is 17:00 New York, the forex week boundary, in **every** season. |
| 3 | US DST transition dates | First bar after each US switch (Mar/Nov 2023–2026, 8 switches) converted to UTC | ✅ Sun 21:0x UTC after spring switches, Sun 22:0x UTC after autumn switches, as expected for 17:00 New York |
| 4 | US-vs-EU DST mismatch weeks | FOMC decisions (14:00 New York) and press conferences (14:30), 24 meetings 2023–2025, including 5 in the 2–3 weeks when US and EU clocks differ | ✅ All 24 tick-volume spikes fall at **21:00–21:46 server time**. An EU-DST (EET) server clock would show 20:xx in those 5 weeks. None do. |
| 5 | Scheduled US data | US jobs report (08:30 New York) | ✅ Max tick-volume minute at **15:30 server time** in 25/37 months. Most others are months where the report was not on the first Friday. |
| 6 | Ordering after conversion | Convert all EURUSD bars with `America/New_York + 7h`, then check strict ordering | ✅ **0** ordering violations, including across all DST switches |
| 7 | Independent reference | Compare a sample of converted bars (e.g. 20 timestamps across seasons, including DST weeks) against an independent UTC-stamped source for the same instrument | ⏳ **To do** (E02-S01-T07). Publishing is blocked until this passes. |

Checks 2–6 run automatically in the pipeline as tests **T-TZ-1…T-TZ-5** ([testing strategy §8](TESTING-STRATEGY.md#8-data-release-tests-owners-machine-real-data)), on every dataset version. Checks 1 and 7 are release gates recorded in the quality report.

**Pipeline results (E02, 2026-12-10, dataset `2026.12.1`, EURUSD).** All five pass, and a failure stops the build:

| Test | Result |
|---|---|
| T-TZ-1 | Modal jobs-report peak **12:30 UTC** in US summer time (24/30 months) and **13:30 UTC** in winter (8/17) |
| T-TZ-2 | 201/202 weekly opens and 200/202 closes in the expected UTC hour |
| T-TZ-3 | 8/8 first bars after a US switch on the expected Sunday UTC hour |
| T-TZ-4 | 24/24 FOMC days peak in the hour after 14:00 New York, **5/5 in US/EU DST-mismatch weeks** |
| T-TZ-5 | 0 ordering violations in 1,455,626 bars |

Two definitions were tightened after the first run on real data, without changing the rule under test: the FOMC peak is searched in **12:30–16:30 New York** only (on 2023-11-01 the 10:00 releases and on 2024-06-12 the 08:30 CPI out-traded the FOMC minute), and a weekly open up to **30 minutes late** still counts for T-TZ-3 (the 2026-11-01 open was 22:11 UTC, still the right hour). A server clock one hour off still fails both.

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
| `missing` | Anything else (unexpected outage) | 3 short ones per FX pair (1–2 h), 1–3 for metals. All are listed in the quality report. |

Classifier rules (`src/core/market-data/normalise/gaps.ts`), applied in this order to every gap > 1 minute: **weekend** (previous bar on a New York Friday, next on Sunday/Monday, under 3 days) → **holiday** (3 days or more; or ≥ 60 min missing with an end on 24/25/31 Dec or 1 Jan New York dates; or, for metals, 2–6 h missing that ends at the 18:00 New York reopen, which is the early close before a US holiday) → **daily_break** (metals only, ≤ 2 h, spanning server midnight) → **no_ticks** (≤ 59 min missing) → **missing**.

Observed on `2026.12.1`: weekends 196–202 per instrument · holidays 6 per FX pair, 34 for metals (Christmas, New Year, Good Friday and the US-holiday early closes) · `daily_break` 771/776 (XAU/XAG) · `no_ticks` 1,052–1,171 per FX pair, 25 (XAU) and 103 (XAG) · `missing` 3 per FX pair, 1 (XAU) and 3 (XAG).

The chart shows `weekend`, `holiday` and `daily_break` as normal session gaps (time compressed). `missing` is marked with a subtle gap marker and listed in Data info (DATA-08).

## 6. Processed format

### 6.1 Partitioning

- One file per **instrument × UTC calendar quarter** (`2023-Q1` … `2026-Q4`): 16 per instrument, 144 in total.
- Partition id: `forex/EURUSD/M1/2024-Q3`.
- Size estimate: ~93k bars × 26 B ≈ 2.4 MB raw → **~0.8–1.2 MB gzipped**. Whole dataset ≈ 150 MB.
- **Measured (E02-S03, `2026.12.1`):** 144 partitions, **133.6 MB** in total, median **0.91 MB**, largest **1.29 MB**.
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
**VBAR v2 decision (E02-S03-T01): not needed for launch; v1 stays.** Measured on this Mac with `DecompressionStream` + decode: median **9.7 ms**, worst **33.7 ms** per partition (budget 150 ms in the worker, so even a device 4× slower stays inside it). A delta + zigzag-varint prototype of every column then gzip gives **−60% bytes** (6.6 MB vs 16.8 MB on a sample of 18 partitions). That is a real but optional saving: revisit only if the cold-load latency measurement (E04-S01-T03) misses NFR-01. A 3-month range is 1–2 partitions (≈ 1–2.5 MB).

### 6.3 Manifest (`datasets/<version>/manifest.json`)

```json
{
  "schemaVersion": "1.0",
  "datasetVersion": "2026.12.1",
  "generatedAt": "2026-12-12T10:00:00Z",
  "source": {
    "provider": "MT5 demo server (operator TBC)",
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
      "spreadStats": { "zeroPct": 90.7, "p50": 0, "p95": 2, "p99": 43, "max": 200 },
      "defaultSpreadPts": 2,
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
