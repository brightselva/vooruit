# Vooruit — UI Design System and Motion

> Status: Approved baseline · Version 1.0 · 2026-12-09
> Related: [REQUIREMENTS §2.11 UX](../product/REQUIREMENTS.md#211-user-experience-and-motion-ux) · [SYSTEM-ARCHITECTURE](../architecture/SYSTEM-ARCHITECTURE.md) · [ENGINEERING-STANDARDS](ENGINEERING-STANDARDS.md)

## 1. Component foundation

| Layer | Choice | Why |
|---|---|---|
| Components | **shadcn/ui** (copied into `src/ui/primitives`, owned by us) | Ready-made, accessible components we restyle instead of writing from scratch. They are not a locked npm dependency. |
| Behaviour and a11y | **Radix UI** primitives (under shadcn) | Focus management, keyboard support, ARIA |
| Styling | **Tailwind CSS v4** + CSS variables (theme tokens) | shadcn's native styling. Tokens in one file. |
| Icons | **lucide-react** (shadcn default) + a few hand-made morphable SVGs | Consistent stroke icons |
| Motion | **Motion** (`motion/react`, loaded with `LazyMotion`) | Springs, layout and shared-element animations, interruptible by default |
| Numbers | **NumberFlow** (`@number-flow/react`) | Interruptible animated number transitions with digit-level motion |
| Drag and drop | **dnd-kit** (`@dnd-kit/core` + `sortable`) | Accessible (keyboard and screen reader), works with virtualised lists |
| Toasts and undo | **Sonner** (shadcn's toast) | Action buttons and timers for undo |
| Tables | **TanStack Table + TanStack Virtual** | Large trade histories without DOM bloat |

**Rules:**
1. Add a shadcn component with the CLI. Restyle it through tokens and variants (`cva`), and change markup only when needed.
2. Don't wrap a shadcn component in another component that adds nothing (no boilerplate).
3. Feature components are composed from primitives. Never use raw HTML buttons or inputs in features.

## 2. Theme: Grey Black · Neon Purple · Ice White (option 4)

**Why this palette:** trading UIs already use **green = buy/profit** and **red = sell/loss**. The red-based palettes (burgundy, cherry, crimson) would clash with "loss" all over the screen. Neon purple stands apart from both trading colours and reads well on black. Black dominates. Purple is a **sparing accent**, never a background wash, gradient or glow.

### 2.1 Tokens (`src/ui/theme.css`, dark-only in P1)

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#0E0F12` | App background (grey black, dominant) |
| `--surface` | `#15171C` | Panels, cards |
| `--surface-2` | `#1C1F26` | Raised: popovers, menus, hovered rows |
| `--border` | `#2A2E37` | Dividers, inputs |
| `--text` | `#EAF2F8` | Primary text (ice white) |
| `--text-muted` | `#9AA4B2` | Secondary text, labels |
| `--accent` | `#A44DFF` | Primary actions, focus ring, active tab highlighter, selection |
| `--accent-fg` | `#0E0F12` | Text on accent |
| `--accent-soft` | `#A44DFF1F` | Accent tint for selected rows and badges (12% alpha) |
| `--buy` / `--profit` | `#2EBD85` | Buy buttons, up candles, positive P/L |
| `--sell` / `--loss` | `#F6465D` | Sell buttons, down candles, negative P/L |
| `--warning` | `#F0B90B` | Warnings, data-quality flags |

Contrast checks: `--text` on `--bg` ≈ 16.9:1. `--accent` on `--bg` ≈ 4.6:1 (AA for text). Buy and sell always carry a label or icon as well, never colour alone (NFR-12).

### 2.2 Type, spacing, shape

- **Font:** Inter (UI) and JetBrains Mono (prices, tabular). Use `font-variant-numeric: tabular-nums` everywhere numbers update.
- **Spacing scale:** 4 px base (Tailwind default). **Radius:** 10 px cards, 8 px inputs and buttons, full for pills.
- **Elevation:** surfaces are separated by colour steps and 1 px borders, not heavy shadows.

## 3. Motion system

### 3.1 Principles

1. **Interruptible:** every animation is a spring or tween that can reverse mid-flight from its current value and velocity. There are no keyframe sequences that must finish.
2. **Fast and purposeful:** 120–300 ms, springs at `stiffness 400–600, damping 30–40`. Motion explains a change. It never delays the user.
3. **Compositor-only:** animate `transform` and `opacity` (plus Motion layout, which uses transforms). Never animate `width`, `height`, `top` or `left` directly.
4. **Data-heavy screens come first:** motion never competes with replay, decoding or charting (§3.3).
5. **Reduced motion:** with `prefers-reduced-motion: reduce`, slides, morphs and count-ups become instant or short fades. A Settings toggle overrides it either way.

Shared tokens live in `src/ui/motion/tokens.ts`: `spring.snappy`, `spring.smooth`, `duration.fast = 0.12`, `duration.base = 0.2`.

### 3.2 The 12 patterns

| # | Pattern | Implementation | Used in |
|---|---|---|---|
| M-01 | **Button press:** shrinks a little, springs back | `whileTap={{ scale: 0.96 }}` + `spring.snappy` in the shared `Button` variant (all buttons get it) | Every button, Buy/Sell |
| M-02 | **Sliding tab highlighter** | A single highlighter element with `layoutId` per tab group, moving between tabs | Timeframe switcher, panel tabs (Positions / History), Settings tabs |
| M-03 | **Count-up numbers** | `NumberFlow` animates from the old value to the new one (from 0 on first mount). Interruptible. | Results summary, account bar, dashboard stats |
| M-04 | **Expanding cards** (not accordions) | Shared-element `layoutId` transition: the card grows into a detail overlay, and the list underneath **keeps its scroll position**. Close reverses into the card. | Session cards, trade detail, instrument cards |
| M-05 | **Icon morphing** | Hand-drawn morphable SVG pairs with matching path structure for key toggles (play↔pause, menu↔close, sort asc↔desc, sun↔moon later). Other icon swaps use a rotate + scale crossfade (`AnimatePresence mode="popLayout"`). | Replay play/pause, sidebar toggle, table sort |
| M-06 | **Expanding buttons:** icon only, label shown on hover or focus | Label in an `AnimatePresence` span, width via `layout`. Always has `aria-label`. On touch the label shows on long-press, and in toolbars wide enough to fit it. | Replay toolbar, chart tools, drawing tools |
| M-07 | **Direction-aware slides** | Forward: content slides **left → right**. Back: **right → left** (as specified by the owner). Direction comes from navigation history through `custom` in `AnimatePresence`. One constant (`SLIDE_FORWARD_FROM`) flips it if usability tests prefer the common "enter from right" convention. | Wizard steps, page transitions, date stepping |
| M-08 | **Animated sorting** | `layout` on rows (FLIP), so each row visibly moves to its new place. Only the **visible** virtualised rows animate. Skipped if > 300 rows move at once. | Trade history, session list |
| M-09 | **Drag and drop lists** | dnd-kit sortable with keyboard support, drag overlay and animated drop | Session list order, instrument favourites, drawing layers; indicator order (P3) |
| M-10 | **Smooth, interruptible panels** | Side nav, sheets and drawers use spring `x` transforms and can be reversed mid-motion by clicking again. Content stays mounted while closing. | Side nav, order sheet (mobile), settings drawer |
| M-11 | **Animated delete with undo** | The item exits (`height` via layout + fade). A Sonner toast "Session deleted · Undo" shows a 6 s countdown ring. The delete is **soft** until the timer ends, and Undo animates the item back to its place. | Sessions, drawings, trades in journal notes |
| M-12 | **Creative, cheap skeletons and loaders** | CSS-only shimmer on a pseudo-element (`transform: translateX`, GPU, no JS timers). A chart skeleton of ghost candles that rise in a stagger. A data loader with **segmented per-partition progress** that fills as each quarter arrives (real progress, not fake). Skeletons match the final layout exactly (no layout shift). | Chart loading, session list, results page, data download |

### 3.3 Performance guardrails for motion

| Rule | Why |
|---|---|
| The chart canvas is **never** animated by Motion. It only receives Lightweight Charts updates. | Replay at 100 bars/s must stay at 60 fps (NFR-02) |
| During replay faster than 5 bars/s, count-ups (M-03) on the account bar are **turned off**. Values update instantly, with a short colour tint on change. When paused, count-ups come back. | Avoid restarting animations every frame |
| Motion uses `LazyMotion` + `domAnimation` in the initial bundle. `domMax` (layout, drag) is lazy-loaded with the screens that need it. | Initial bundle ≤ 300 KB gz (NFR-03) |
| Layout animations only inside bounded containers. Never on the whole page. | Avoid full-page layout thrash |
| `will-change` only during an active animation | Memory |
| Skeletons use pure CSS. No JS until data arrives. | Zero main-thread cost while the data worker decodes |
| Motion animations are checked with the Performance panel in E12-S01-T02. Long tasks over 50 ms during replay fail the budget. | Guarantee |

## 4. Layout (Phase 1)

```
┌ Header: logo · session name · data status · user menu ──────────────────────┐
│ Side nav (collapsible, M-10) │ Chart (Lightweight Charts)    │ Order panel   │
│ Sessions · New · Help        │  timeframe tabs (M-02)         │ Buy / Sell    │
│                              │  replay toolbar (M-05, M-06)   │ SL/TP, risk   │
│                              ├────────────────────────────────┴───────────────│
│                              │ Tabs: Positions | History | Stats (M-02, M-08) │
└ Account bar: balance · equity · margin · P/L (M-03) ─────────────────────────┘
```

On mobile, panels become bottom sheets (M-10) and the chart takes the full width.

## 5. Implementation map

| Item | Location |
|---|---|
| shadcn primitives (restyled) | `src/ui/primitives/*` |
| Theme tokens | `src/ui/theme.css` |
| Motion tokens (`tokens.ts`), `MotionProvider` (LazyMotion `domAnimation` + MotionConfig from the in-app setting) and `LayoutMotion` (lazy `domMax`), the motion setting (`motion-preference.ts`) and the patterns: `Button` press (M-01, in `primitives/button.tsx`), `TabHighlighter` (M-02, used by `primitives/tabs.tsx`), `AnimatedNumber` (M-03), `ExpandingCard` (M-04), `MorphIcon` + `IconSwap` (M-05), `ExpandingIconButton` (M-06), `DirectionalSlide` (M-07), `useRowReorderLayout` (M-08), `SortableList` (M-09), spring `Sheet` (M-10, in `primitives/sheet.tsx`), `useUndoDelete` + `CountdownRing` (M-11), `Skeleton`, `ChartSkeleton`, `SegmentedProgress` (M-12) | `src/ui/motion/*` |
| Dev-only component gallery (every pattern + reduced-motion toggle) | `/__ui` route, excluded from production builds (checked by `npm run check:bundle` and the smoke test) |

Every motion component has a unit test for reduced-motion behaviour and a Playwright behaviour check in the gallery, run with and without `prefers-reduced-motion`. Pixel screenshot baselines are not used yet: they must be generated on the CI's Linux image to be stable.
