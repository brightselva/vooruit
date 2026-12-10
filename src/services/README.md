# src/services

Edges to the outside world: `api` (the only caller of `/api/*`), `db` (Dexie/IndexedDB) and `ga` (the only caller of gtag). Shared, so it never imports features or app (enforced by ESLint).
