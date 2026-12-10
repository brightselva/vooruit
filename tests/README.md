# tests

- `e2e/`: Playwright. `smoke.spec.ts` runs against the production build on `wrangler pages dev` (:8788); `gallery.spec.ts` runs against the Vite dev server (:5173) because `/__ui` is dev-only.
- `lint/`: proves ESLint blocks forbidden imports (architecture §4).
- `setup/`: Vitest setup for DOM tests.

Unit tests sit next to their source as `*.test.ts(x)`.
