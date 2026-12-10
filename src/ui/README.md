# src/ui

Shared UI ([UI design system](../../docs/specs/UI-DESIGN-SYSTEM.md)).

- `theme.css`: Vooruit tokens (grey black, neon purple, ice white) mapped onto Tailwind and shadcn names, plus the CSS-only motion (shimmer, ghost candles, tint, countdown ring) and its reduced-motion rules.
- `primitives/`: shadcn/ui components, restyled. Add new ones with `npx shadcn@latest add <name>` and check the import of `cn` afterwards.
- `motion/`: motion tokens, `MotionProvider` / `LayoutMotion` and the reusable patterns M-01…M-12. No ad-hoc durations.

Open `/__ui` with `npm run dev` to see every primitive and pattern.
