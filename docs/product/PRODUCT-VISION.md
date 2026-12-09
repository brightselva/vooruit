# Vooruit — Product Vision

> Status: Approved baseline · Version 1.0 · 2026-12-09
> Source: `vision/PROJECT_IDEA.md` + decisions agreed on 2026-12-09.
> Related: [PRODUCT-ROADMAP](PRODUCT-ROADMAP.md) · [REQUIREMENTS](REQUIREMENTS.md)

## 1. One sentence

**Vooruit is a free, browser-based trading research and backtesting platform. Anyone can open it, pick a market, replay history, take simulated trades and understand the results, with no installation, no broker account and no paid subscription.**

## 2. The problem

Someone who wants to test a trading idea today usually has to:

1. find and clean historical data,
2. install and configure desktop software (MT5, Forex Tester, etc.),
3. pay for replay or backtesting features,
4. stitch together charting, trade journaling and analytics in different tools.

That friction stops beginners and students before they learn anything.

| Friction | Vooruit's answer |
|---|---|
| Historical data is hard to get | Ready-to-use, validated, documented datasets served from Cloudflare R2 and cached in the browser |
| Backtesting software is complicated | One browser app, minimal onboarding |
| Useful features sit behind subscriptions | Core charting, replay and backtesting stay free |
| Charting, replay, journaling and analytics are fragmented | One integrated workflow |
| Custom strategies need technical skill | Built-in indicators first, then code, then visual building blocks |
| Research happens in isolation | A community layer, later |

## 3. Who it is for

| Audience | Need | When |
|---|---|---|
| **Beginner Forex & gold traders** (primary) | Learn to backtest without setup | Phase 1 |
| **Intermediate discretionary traders** (primary) | Replay markets, practise execution, measure results | Phase 1 |
| Trading students | Practise on history without buying software | Phase 1 |
| Strategy developers | Write indicators and automated strategies | Phase 3 |
| Quant researchers | Experiment with data and parameters | Phase 3–4 |
| Trading communities | Share strategies and research | Phase 4 |

**Initial focus:** XAUUSD and major Forex pairs.

## 4. Product lifecycle vision

```
Historical market data  →  Charting & research  →  Manual backtesting (replay)
        →  Strategy development  →  Automated backtesting & optimisation
        →  Community & knowledge sharing  →  (repeat)
```

Vooruit starts as a beginner-friendly **manual backtesting** app and grows into a full **trading research environment**. Each later phase extends the Phase 1 journey and never replaces it.

## 5. Positioning

| For | Vooruit offers |
|---|---|
| Beginners | An easy way to practise and evaluate trading ideas without setup or subscriptions |
| Experienced traders | Replay, custom data, indicators and automation in one place |
| Developers | A documented, sandboxed API for indicators and strategies |
| Community | A place to share knowledge, not trading promises |

Vooruit is **not** trying to copy everything TradingView, MetaTrader 5, FX Replay or Forex Tester do. The opportunity is an integrated, accessible workflow for people starting out.

## 6. Principles (non-negotiable)

| Principle | Commitment |
|---|---|
| Accessibility | Core backtesting stays free |
| Cost discipline | Runs at **$0/month** until real scale; **≤ $50/month** at ~2M registered users ([cost model](../architecture/SYSTEM-ARCHITECTURE.md#9-cost-model-and-budget-guardrails)) |
| Transparency | Data provenance, coverage and limitations are visible in the app |
| Data ownership | Users can export and keep their work (JSON, later Google Drive) |
| Privacy | Store only email, account id, created and last-login timestamps |
| Reliability | Data and analytics are validated and tested |
| Reproducibility | Same data + same settings + same actions = same result |
| Security | User code (Phase 3) runs isolated and never owns balances or trades |
| Honesty | Backtest results are never presented as future or guaranteed returns |
| Community | Learning and sharing over selling promises |

## 7. Deliberately NOT building (first three phases)

- Live trading or real-money broker connectivity
- Mandatory paid plans
- Portfolio management
- AI-generated trading signals as a core feature
- Social or copy trading
- A full strategy marketplace
- Backend infrastructure beyond what login and data access need
- Unrestricted execution of uploaded code

## 8. How we measure success

Usage, not feature count. In priority order:

1. **First-session completion:** share of new users who finish one end-to-end backtest session.
2. **Return rate:** share who come back and backtest again within 30 days.
3. **Referral intent:** share who would recommend Vooruit to another trader (in-app feedback prompt).

Supporting metrics: registrations, completed sessions, sessions per user, JSON exports/imports, Drive connections (P2), custom data uploads (P2), indicators used (P3), strategies executed (P3), reported issues.

All of these come from GA4 funnel events defined in [REQUIREMENTS §TEL](REQUIREMENTS.md#28-telemetry-tel).

## 9. Marketing and community

From the 14 Jan 2027 launch onwards:

- **Channels:** Telegram trading groups, Instagram, YouTube Shorts, trading and developer communities.
- **Content mix:** education ("how to backtest your first strategy"), problem awareness, real product demos ("replay XAUUSD in your browser"), feature updates, trading education ("why a high win rate isn't profitability"), development updates, community results.
- **Suggested cadence:** 3–4 short videos, 2 educational posts, 1 dev update and 1 community post each week. AI video tools (e.g. Higgsfield) may be used.
- **Rule:** content shows real functionality and never implies that Vooruit produces profitable strategies.
