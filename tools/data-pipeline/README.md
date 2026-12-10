# tools/data-pipeline

Node CLI: MT5 CSV → validated UTC bars → VBAR partitions + manifest + quality report (market data spec §2–9). Starts in E02.

Raw CSVs and the R2 upload token never enter the repo (`tools/data-pipeline/.env` and `*.csv` are git-ignored).
