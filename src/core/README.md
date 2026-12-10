# src/core

**Pure TypeScript.** No React, DOM, network or storage (architecture §4 rule 1, enforced by ESLint). Deterministic, no look-ahead, ≥ 90% coverage (CI gate).

| Folder | Contents | Spec |
|---|---|---|
| `engine/` | Simulation engine | Backtesting engine spec |
| `market-data/` | VBAR decode, aggregation, gap classification, instrument metadata | Market data spec |
| `analytics/` | Metrics formulas | Engine spec §8 |
| `schema/` | Zod schemas (session file, manifest, API DTOs). The only part `functions/` may import. | Architecture §4 rule 3 |
