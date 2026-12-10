# src/features

One folder per feature (requirements §2). Each has `components/`, `store.ts`, `hooks.ts` and `index.ts` (its public API) as it grows.

**Rule:** a feature never imports another feature (architecture §4 rule 2, enforced by ESLint). Shared code moves to `src/core`, `src/ui` or `src/services`. Only `src/app` composes features.
