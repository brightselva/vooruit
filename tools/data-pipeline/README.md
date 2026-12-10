# tools/data-pipeline

Node CLI: MT5 CSV → validated UTC bars → VBAR partitions + manifest + quality reports (market data spec §2–9). Built in E02.

Raw CSVs and the R2 upload token never enter the repo (`tools/data-pipeline/.env`, `*.csv` and `.data-out/` are git-ignored). Needs Node ≥ 22.18 (runs the TypeScript directly).

```
npm run data:build   -- --input ~/Desktop/CHARTDATA --out .data-out --version 2026.12.1
npm run data:verify  -- --out .data-out            # re-reads the bytes, rechecks everything
npm run data:measure -- --out .data-out            # partition sizes, decode time, delta-encoding trial
npm run data:upload  -- --out .data-out            # R2 S3 API; needs .env, refuses while the licence is pending
npm run data:synth   -- --out /tmp/synthetic       # seeded synthetic MT5 exports (2 instruments × 2024-Q1)
```

`build` options: `--only EURUSD,XAUUSD`, `--licence pending-confirmation|cleared|synthetic` (default `pending-confirmation`). Versions are immutable: building an existing version fails. Output mirrors the R2 layout: `.data-out/datasets/<version>/{manifest.json,quality/,<category>/<SYMBOL>/M1/<quarter>.vbar.gz}`.

| File | Role |
|---|---|
| `src/files.ts` | Finds `SYMBOL_M1_<from>_<to>.csv`, streams a file through the shared row parser (V-01…V-07) |
| `src/build.ts` | Merge files → classify gaps → quality report → partition → encode → manifest. Fails on any hard-rule or timezone-check failure and leaves no output |
| `src/tz-checks.ts` | T-TZ-1…T-TZ-5 on the converted EURUSD series (jobs reports, weekly open/close, DST switches, FOMC days, ordering) |
| `src/verify.ts` | `data:verify`: sha256, decode, V-04/V-06/V-07, T-COV, gap counts and spread stats recomputed from the bytes |
| `src/upload.ts` | `data:upload`: licence guard → verify → PUT all → re-download and sha256 each partition (T-SHA) → switch `datasets/current.json` last |
| `src/measure.ts` | E02-S03 measurements |
| `src/synth.ts` | Synthetic exports with scheduled-news spikes so the timezone checks have something to find |
| `r2-cors.json` | R2 CORS rules for the app origins. Apply with `npx wrangler r2 bucket cors set vooruit-market-data --file tools/data-pipeline/r2-cors.json` once the bucket exists (E02-S02-T06) |
| `.env.example` | R2 variables for `data:upload` |

Shared logic lives in `src/core/market-data` (imported as `#core/…`, see `package.json` `imports`). Repo test data is always synthetic: never derive fixtures from licensed or demo data.
