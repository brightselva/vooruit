# Vooruit

A free, browser-based trading replay and backtesting platform. Sign in, pick a market, replay history bar by bar, place simulated trades and see your performance, with no installs, broker accounts or subscriptions.

**Status:** app skeleton, tooling and design system in place (E01). Feature work next. Phase 1 launch target: **14 January 2027**.

## Documentation

Start at **[docs/AI-CONTEXT-MAP.md](docs/AI-CONTEXT-MAP.md)**.

| Area | Docs |
|---|---|
| Product | [Vision](docs/product/PRODUCT-VISION.md) · [Roadmap](docs/product/PRODUCT-ROADMAP.md) · [Requirements](docs/product/REQUIREMENTS.md) |
| Architecture | [System architecture](docs/architecture/SYSTEM-ARCHITECTURE.md) · [Security](docs/architecture/SECURITY.md) |
| Specs | [Market data](docs/specs/MARKET-DATA-SPECIFICATION.md) · [Backtesting engine](docs/specs/BACKTESTING-ENGINE-SPECIFICATION.md) · [Testing](docs/specs/TESTING-STRATEGY.md) · [UI design system](docs/specs/UI-DESIGN-SYSTEM.md) · [Engineering standards](docs/specs/ENGINEERING-STANDARDS.md) |
| Delivery | [Lifecycle (status)](docs/lifecycle/LIFECYCLE-SUMMARY.md) · [Project summary](docs/lifecycle/PROJECT-SUMMARY.md) · [Task log](docs/lifecycle/TASK-LOG.md) |

## Local development

Needs Node 22+.

```bash
npm install
npm run dev          # Vite on http://localhost:5173 (proxies /api to :8788)
npm run dev:api      # Pages Functions on http://localhost:8788 (second terminal)
npm run preview      # production build + Functions + _headers on http://localhost:8788
```

Copy `.dev.vars.example` to `.dev.vars` for local secrets and `.env.example` to `.env` for the public `VITE_GOOGLE_CLIENT_ID` (both git-ignored). `wrangler.toml` holds placeholder D1 ids until the owner creates the databases (E00-S02-T04). The dev-only component gallery is at `/__ui`.

| Command | What it does |
|---|---|
| `npm run check` | Format check, lint, typecheck, knip, unit + API tests with coverage gates |
| `npm run test:e2e` | Playwright smoke (production build) and gallery tests. Run `npm run build` first. |
| `npm run data:build` / `data:verify` / `data:measure` / `data:upload` / `data:synth` | Market-data pipeline, see [tools/data-pipeline](tools/data-pipeline/README.md) |
| `npm run size` | Initial JS budget, 300 KB gzipped (NFR-03). Run after `npm run build`. |

## Stack

React 19 + TypeScript + Vite · Tailwind CSS v4 + shadcn/ui · Motion · TradingView Lightweight Charts · Zustand · Dexie (IndexedDB) · Zod · Web Workers · Cloudflare Pages + Functions + D1 + R2 · Google Identity Services · GA4 · Vitest · Playwright.

## Disclaimer

Vooruit is an educational simulation tool. Backtest results are hypothetical, are not indicative of future performance and are not financial advice.

Charts by [TradingView Lightweight Charts™](https://www.tradingview.com/lightweight-charts/).
