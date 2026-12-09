# Vooruit — Engineering Standards

> Status: Approved baseline · Version 1.0 · 2026-12-09
> Related: [SYSTEM-ARCHITECTURE §4](../architecture/SYSTEM-ARCHITECTURE.md#4-repository-layout) · [TESTING-STRATEGY](TESTING-STRATEGY.md) · [UI-DESIGN-SYSTEM](UI-DESIGN-SYSTEM.md)

The goal is code that is **small, clear and correct**. Every line should earn its place. Reviewers (human or AI) reject code that breaks these rules.

## 1. Principles

1. **No boilerplate.** No empty wrappers, pass-through components, "manager/helper/utils" dumping grounds, unused abstractions or speculative options. Write the simplest code that fully solves today's requirement.
2. **Functional core, thin shell.** Business logic lives in pure functions in `src/core`. React components only render and wire events.
3. **Make illegal states unrepresentable.** Use discriminated unions over boolean flags, and branded types for ids and points.
4. **Validate at the edges, trust inside.** Use Zod at the boundaries (API, files, storage, manifest). Inside the core, types are trusted with no defensive re-checks.
5. **Explicit errors.** The core returns `Result<T, E>` for expected failures (order rejects). Throw only for programmer errors.
6. **Measure before optimising.** Add `useMemo`, `memo` and the like only for a measured problem or a hot path listed in the architecture (replay, decode, aggregation).
7. **Delete freely.** Dead code, commented-out code and unused exports are removed (`knip` in CI).

## 2. TypeScript

| Rule | Setting |
|---|---|
| Strict mode | `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride` |
| No `any` | `@typescript-eslint/no-explicit-any: error`. Use `unknown` + narrowing. |
| No non-null `!` in app code | Narrow instead (allowed in tests) |
| Enums | Use `as const` objects or union literals, not `enum` |
| Imports | Path alias `@/` → `src/`. No deep relative chains (`../../../`). |
| Exports | Named exports only (except route modules if required) |

## 3. React

- Function components only. Props types sit next to the component. No `React.FC`.
- **State:** server data and session state live in Zustand stores, one per feature with selectors (no whole-store subscriptions). UI-local state uses `useState`.
- **Effects:** `useEffect` only for syncing with external systems (chart, worker, IndexedDB). Never derive state in an effect.
- **Composition:** compose shadcn primitives. Use variants via `cva`. Don't prop-drill more than 2 levels (use a store or context).
- **Accessibility:** use semantic elements. Every icon-only control has an `aria-label`. Focus is visible (accent ring). Keyboard paths are tested.
- **Motion:** use only the shared components and tokens in `src/ui/motion`. No ad-hoc durations.

## 4. Naming and structure

| Thing | Convention | Example |
|---|---|---|
| Files | kebab-case | `order-panel.tsx`, `aggregate.ts` |
| Components | PascalCase | `OrderPanel` |
| Hooks | `useX` | `useReplayCursor` |
| Stores | `xStore` | `replayStore` |
| Tests | Next to the source, `*.test.ts(x)` | `aggregate.test.ts` |
| Feature folder | `components/`, `store.ts`, `hooks.ts`, `index.ts` (public API) | `src/features/trading/` |

- One concept per file. Aim for files under 200 lines. Functions do one thing.
- Comments explain **why**, not what. Link spec sections for rules (`// engine spec §5.3: SL wins`).

## 5. Quality gates (CI)

| Gate | Tool |
|---|---|
| Format | Prettier |
| Lint | ESLint (typescript-eslint strict, react-hooks, jsx-a11y, import boundaries) |
| Types | `tsc --noEmit` |
| Dead code | knip |
| Tests and coverage | Vitest (see Testing strategy) |
| Bundle | size-limit |
| Secrets / vulnerabilities | gitleaks, `npm audit` |

## 6. Dependencies

- Each new runtime dependency needs a reason in the PR: size (bundlephobia), maintenance and licence.
- The approved set is in the [UI design system §1](UI-DESIGN-SYSTEM.md#1-component-foundation) and [architecture §3](../architecture/SYSTEM-ARCHITECTURE.md#3-components). Anything else needs a `[CHANGE]` task.
- Exact versions are pinned by the lockfile. Renovate or Dependabot runs weekly.

## 7. Git and reviews

- Branches: `feat/<id>-<slug>`, `fix/<id>-<slug>`, `docs/<slug>`, `chore/<slug>`.
- Commits: `<ID>: <imperative summary>` (e.g. `E07-S02-T01: evaluate SL/TP with worst-case rule`).
- Small PRs (aim for < 400 changed lines). One story per PR where possible.
- **Review checklist:** matches the spec · tests prove the behaviour · no boilerplate · no new dependency without a reason · a11y · performance guardrails · docs and lifecycle updated.
