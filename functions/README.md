# functions

Cloudflare Pages Functions (architecture §6). `api/` holds file-routed handlers; `_lib/` holds shared helpers (HTTP and error shape, env types; later JWT, Google verification, presigning, D1).

- Errors always use `{error: {code, message}}` (`_lib/http.ts`).
- `api/_middleware.ts` turns uncaught errors into a 500 without logging PII.
- `api/[[path]].ts` returns a JSON 404 for unknown API routes.
- May import only `src/core/schema` from `src/` (enforced by ESLint).
