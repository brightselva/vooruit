# market-data

Pure market-data logic shared by `tools/data-pipeline` and (later) the browser. Never fabricates candles. Built in E02.

| File | Role |
|---|---|
| `instruments.ts` | Instrument metadata (digits, point, pip, contract size, quote currency) |
| `timezone.ts` | Server time (New York + 7 h) ↔ UTC with integer arithmetic, US DST rules, calendar helpers |
| `bars.ts` | `Bar`, column-oriented `Bars` (typed arrays), `BarsBuilder` |
| `normalise/mt5-row.ts` | Header and row parsing straight to integer points (V-01…V-05, V-07) |
| `normalise/series.ts` | Merges exports: strict ordering (V-06), later export wins on overlap (V-08) |
| `normalise/gaps.ts` | Gap classes: weekend, holiday, daily_break, no_ticks, missing |
| `normalise/soft-rules.ts` | Q-01…Q-03 flags (reported, never fixed) |
| `normalise/spread-stats.ts` | Spread quality: zero share, percentiles, by session |
| `vbar.ts` | VBAR v1 encode/decode |
| `partition.ts` | UTC quarters and partition ids |
| `synthetic.ts` | Seeded synthetic bars and an MT5 CSV writer for tests |

Aggregation (`aggregate.ts`) arrives with E05-S02. Hot loops disable `no-non-null-assertion` per file because typed-array reads are in bounds by construction.
