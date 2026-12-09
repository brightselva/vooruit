An Open Trading Research & Backtesting Ecosystem
A free, accessible, browser-based platform that enables anyone to explore historical markets, practise trading, backtest strategies, analyse performance and eventually develop automated trading systems.


1. Product idea
We are building a free, community-driven trading research and backtesting platform designed for beginners, intermediate traders, developers and quantitative researchers.

The fundamental idea is to remove the barriers between having a trading idea and testing whether that idea works.

Today, someone who wants to learn trading and backtest a strategy often needs to find historical data, install trading software, configure a broker or data source, understand the backtesting environment and learn how to analyse the results.

This creates unnecessary friction, especially for beginners and students who may not have access to trading software, broker accounts, expensive subscriptions or powerful computers.

Our platform aims to simplify this entire experience.

A user should be able to open a website, select an instrument, load historical data, replay the market, execute simulated trades and understand their performance without complicated setup.

As the platform evolves, users should also be able to create indicators, develop automated strategies, optimise their strategies and share their research with others.
Our central philosophy
Make professional-quality trading research and backtesting accessible to everyone, without making expensive subscriptions, complicated installations or broker accounts prerequisites for learning.

2. The problem we want to solve
We have identified six major areas of friction.
Problem	Our intended solution
Historical data is difficult to obtain	Provide ready-to-use historical market datasets.
Backtesting software can be complicated	Offer an accessible browser-based experience.
Useful features may require subscriptions	Keep core charting and backtesting capabilities free.
Manual testing and analytics are fragmented	Combine charting, replay, simulated trading and analytics.
Customising strategies requires technical knowledge	Introduce built-in indicators and visual strategy creation over time.
Research and strategies are isolated	Build a community-driven strategy ecosystem.

Existing platforms such as TradingView, MetaTrader 5, FX Replay and Forex Tester already address parts of this problem.

We are not trying to reproduce everything they offer.

Our opportunity is to build an accessible, integrated environment that makes the complete backtesting workflow easier, especially for people starting out.
3. Product vision
Our long-term vision is to connect the entire trading research lifecycle.
Historical Market Data
Accessible, validated and documented datasets

Charting & Market Research
Explore historical price movements

Manual Backtesting
Replay markets and practise trade execution

Strategy Development
Custom indicators, code and visual strategies

Automated Backtesting & Optimisation
Evaluate, compare and improve strategies

Community & Knowledge Sharing
Publish, discover, discuss and improve strategies
Continuous research and experimentation

The platform should grow from a beginner-friendly manual backtesting application into a comprehensive trading research environment.
4. Target audience
We should not initially target every trader. Our first audience should be people who need an accessible way to practise and test trading ideas.
Audience	What they need
Beginners	Learn how to backtest without complicated setup.
Intermediate traders	Test discretionary trading methods and analyse results.
Trading students	Practise with historical data without purchasing software.
Strategy developers	Build and test automated trading systems.
Quantitative researchers	Experiment with historical market data and strategy parameters.
Trading communities	Share strategies, results and research.

Initial primary audience: Beginner and intermediate Forex traders, particularly people interested in XAUUSD and major Forex pairs.

We can expand to other markets and advanced users after the core experience is reliable.
5. Complete product release roadmap
Release overview
1. Phase 1 — January
   Core public launch
   Historical data, Google login, charting, replay, manual trades and analytics.
2. Phase 2 — February
   Data ownership and flexibility
   Google Drive integration, session persistence, custom historical data and additional markets.
3. Phase 3 — March
   Indicators and automated strategies
   Built-in indicators, custom indicator code, strategy execution and automated backtesting.
4. Phase 4 — Future expansion
   Advanced ecosystem
   Visual strategy builder, optimisation, community, Python support and paper trading.

Phase 1 — Core public launch
Planned launch: January 14 – January 31








tradesaveplus.com


Objective: Allow a user to sign in, select a market, load historical data, replay price movements, execute simulated trades and analyse their performance.
1. Authentication and user profile
- Google login.
- Store the user's email address.
- Store account creation timestamp.
- Maintain the minimum user profile information required for authentication and application operation.
- No unnecessary personal information collection.
2. Trading session creation
Users can create a backtesting session by selecting an instrument and configuring their account.

Initial supported instruments:
Category	Instrument
Forex	EURUSD
Forex	GBPUSD
Forex	USDCAD
Forex	AUDCAD
Forex	USDJPY
Forex	NZDUSD
Precious metals	XAUUSD
Precious metals	XAGUSD

Initial historical-data coverage: M1 data from 2005–2026, subject to the actual available date range for each instrument.

Session configuration:
- Selected instrument.
- Historical date range.
- Initial account balance.
- Account currency.
- Spread adjustment.
- Position sizing configuration.
- Commission configuration where supported.
3. Historical data distribution
Historical market data will be hosted on a CDN so users can access it without uploading their own files.

Intended workflow:
1. User selects an instrument.
2. Application identifies the available historical data.
3. Required data partitions are downloaded.
4. Browser processes and validates the data.
5. Data is cached locally.
6. Charting and replay become available.
We should distribute data in manageable partitions rather than downloading the entire historical dataset for every session.

The CDN should support:
- Public data access.
- Versioned dataset manifests.
- Partition-level downloads.
- Checksums and data-quality information.
- Browser caching.
- Download progress and retry.
Data licensing: Before publicly distributing broker-sourced data, verify redistribution permissions. The fact that historical data can be downloaded from a broker does not automatically grant permission to redistribute it.
4. Charting and bar replay
Initial chart capabilities:
- Candlestick chart.
- Line chart.
- Zoom and pan.
- Crosshair.
- Time and price scales.
- Auto-fit and reset.
- Historical bar replay.
- Replay speed controls.
- Date navigation.
No technical indicators or automated strategies in this release.
5. Manual trade execution
During replay, users can:
- Open simulated buy and sell positions.
- Configure trade volume.
- Set stop-loss and take-profit.
- Close positions.
- Review open and closed trades.
- Track account balance and equity.
The execution model must have clearly documented assumptions for spread, commissions and price execution.
6. Trade analytics
After completing a session, users should see:
- Initial and final balance.
- Total net profit/loss.
- Total trades.
- Winning trades.
- Losing trades.
- Win rate.
- Average profit and loss.
- Average risk-to-reward ratio.
- Maximum drawdown.
- Trade history.
- Equity progression.
7. JSON export and import
Google Drive is not included in Phase 1.

Instead:
- Users can export session analytics as JSON.
- Users can download the exported file.
- Users can upload a previously exported JSON file.
- The application reconstructs the session analytics.
- Users can review historical results without rerunning the session.
The JSON format must be versioned from the beginning.

Suggested structure:
{
  "schemaVersion": "1.0",
  "session": {},
  "instrument": {},
  "accountConfiguration": {},
  "trades": [],
  "analytics": {},
  "metadata": {}
}


The exact schema will be defined during implementation.
January user feedback campaign
From January 14 through the end of January:
- Share application links in Telegram trading groups.
- Publish on Instagram.
- Share on other relevant social platforms.
- Invite beginner and intermediate traders to test the application.
- Collect bugs and feature requests.
- Observe user behaviour.
- Improve usability based on actual feedback.
Phase 1 success criteria: A new user can complete an end-to-end manual backtesting session without needing assistance.

Phase 2 — Google Drive and custom historical data
Planned: February 1 – February 28








ikuteam.com


Objective: Give users control over their backtesting files and allow them to use historical market data from their own brokers or data providers.
1. Google Drive integration
Users can connect Google Drive and select a dedicated folder for their backtesting files.

Intended capabilities:
- Google OAuth authentication.
- Folder selection.
- Read existing session files.
- Create new session files.
- Update existing session files.
- Download session files.
- Restore previous sessions.
The user should not need to share their entire Google Drive.

We should use the narrowest suitable Google Drive API permissions, explain exactly what the application can access and provide a clear disconnect option.
2. Automatic JSON synchronisation
After connecting Drive:
1. User creates a backtesting session.
2. Application maintains the session locally.
3. User saves or updates the session.
4. Application writes the versioned JSON file into the selected Drive folder.
5. User can retrieve the session later.
We should also handle interrupted synchronisation, duplicate files, concurrent updates and revoked permissions.

A local copy should remain available if Google Drive is temporarily unavailable.
3. User-uploaded historical data
Users can upload their own historical market data.

Supported market categories:
Market	Examples
Forex	EURUSD, GBPUSD, USDJPY
Stocks	Individual equities
Futures	Exchange-traded futures
Commodities	Gold, silver, crude oil
Indices	S&P 500, NASDAQ, DAX

Initial file formats can include CSV and JSON.

The application should include:
- File upload.
- Format detection.
- Column mapping.
- Timestamp detection.
- Timezone configuration.
- OHLC validation.
- Duplicate detection.
- Missing interval reporting.
- Price precision handling.
- Data preview before import.
4. Common market-data architecture
All supported datasets should eventually pass through one normalisation layer.
CSV / JSON / CDN Data
          |
          v
    File Processing
          |
          v
   Column Recognition
          |
          v
   Data Validation
          |
          v
 Timestamp Normalisation
          |
          v
   OHLC Normalisation
          |
          v
 Common Market Data Model
          |
          v
 Chart + Replay + Backtesting


Forex, stocks and futures have different trading sessions, contract specifications and price conventions. The common model should preserve these differences through instrument metadata rather than pretending all markets behave identically.
5. Platform improvements
Based on January feedback:
- Improve chart performance.
- Improve replay responsiveness.
- Improve trade execution experience.
- Improve analytics presentation.
- Improve data-loading behaviour.
- Improve local caching.
- Improve responsive design.
- Fix bugs and usability issues.
Phase 2 success criteria: Users can connect their Drive, preserve their sessions and load their own historical data without depending on the platform's initial datasets.

Phase 3 — Indicators and automated strategies
Planned: March 1 – March 31








twitter.com


Objective: Transform the platform from a manual backtesting application into a programmable trading research environment.
1. Built-in technical indicators
Introduce approximately 20 built-in indicators.

Proposed initial library:
Category	Indicators
Trend	SMA, EMA, WMA, VWMA, Supertrend
Momentum	RSI, MACD, Stochastic, CCI, ROC
Volatility	Bollinger Bands, ATR, Keltner Channels
Volume	OBV, Volume, MFI
Other	VWAP, Parabolic SAR, ADX, Ichimoku

The final selection should be based on implementation and testing feasibility.

Users should be able to:
- Add and remove indicators.
- Configure indicator parameters.
- Adjust colours and visual settings.
- Apply multiple indicators.
- Save indicator configurations.
- Use indicators during historical replay.
2. Custom indicators through Google Drive
Users should be able to create their own indicators and store the source code in their connected Drive folder.

Workflow:
1. User writes a custom indicator.
2. User saves the source file in the designated Drive folder.
3. Application reads the file.
4. Application validates the indicator interface.
5. Application loads the indicator into an isolated execution environment.
6. Indicator calculations appear on the chart.
Initial recommended programming language: JavaScript/TypeScript.

A documented indicator API should define:
- Indicator metadata.
- Input parameters.
- Historical candle access.
- Calculation functions.
- Output series.
- Chart rendering configuration.
Custom code must be isolated from the main application. Web Workers can help with responsiveness but are not, by themselves, a sufficient security boundary.
3. Automated trading strategies
Introduce custom strategy support.

Users should be able to define:
- Entry conditions.
- Exit conditions.
- Indicator-based rules.
- Stop-loss.
- Take-profit.
- Position sizing.
- Risk management.
- Strategy parameters.
Example:
Strategy: EMA Crossover

Fast EMA: 9
Slow EMA: 21

Entry:
Fast EMA crosses above Slow EMA.

Exit:
Fast EMA crosses below Slow EMA.

Risk:
Configurable stop-loss and take-profit.


This is an example strategy, not a recommendation to trade it.
4. Strategy integration through Google Drive
Similar to custom indicators, users can store strategy source files in their connected Drive folder.

Workflow:
Google Drive
     |
     v
Read strategy source
     |
     v
Validate strategy interface
     |
     v
Isolated strategy execution
     |
     v
Process historical candles
     |
     v
Generate trade signals
     |
     v
Simulate trade execution
     |
     v
Chart markers + analytics


The strategy should communicate with the platform through a controlled API.

The platform, not user code, should own account balance, trade records, order execution and analytics calculations.
5. Strategy visualisation
The chart should display:
- Entry markers.
- Exit markers.
- Buy and sell signals.
- Stop-loss and take-profit levels.
- Open positions.
- Closed trades.
- Strategy execution history.
The strategy should be able to run in two modes:

Historical replay mode: Process candles as the replay advances, without accessing future candles.

Full historical backtest mode: Process the selected historical period automatically and generate a complete report.

Both modes should use the same deterministic simulation engine.
6. Strategy analytics
Automated strategies should produce:
- Net profit/loss.
- Total trades.
- Win rate.
- Profit factor.
- Average winning and losing trade.
- Maximum drawdown.
- Equity curve.
- Trade distribution.
- Risk-adjusted performance metrics where supported.
Backtesting results should document their execution assumptions. We must account for potential look-ahead bias, overfitting, spread, slippage and commissions instead of presenting simulated profits as guaranteed real-world performance.

Phase 3 success criteria: Users can create or load a custom strategy, execute it against historical data and see its signals and performance on the chart.

6. Phase 4 — Long-term product expansion
These are strategic future releases, not commitments to deliver everything by March.
Capability	Description
Visual strategy builder	Create strategies using logical blocks without writing code.
Strategy optimisation	Test parameter combinations and compare results.
Walk-forward testing	Evaluate strategies across separate historical periods.
Advanced risk analytics	Exposure, risk-adjusted metrics and portfolio-level analysis.
Python support	Enable Python-based strategy development in a controlled environment.
Strategy marketplace/community	Publish, discover, share and discuss strategies.
Public strategy profiles	Share research and backtesting results.
Community contributions	Allow users to contribute indicators and reusable strategies.
Paper trading	Test strategies using simulated forward market data.
More markets	Expand instruments and supported data sources.
Broker integrations	Optional broker connectivity for supported workflows.

Community vision
The long-term community should enable users to:
- Publish strategies.
- Share backtesting results.
- Discover other people's strategies.
- Review and discuss performance.
- Fork and improve community strategies.
- Share custom indicators.
- Learn from other traders and developers.
We should distinguish historical backtesting performance from independently verified live performance. Community results must not be presented as guaranteed returns.

7. Technical architecture direction
The platform should be designed to grow without introducing unnecessary infrastructure too early.
Initial architecture
React + TypeScript + Vite
Browser-based application

Authentication
Google OAuth

Charting
Lightweight Charts

Market data
Workers + Papa Parse + Zod

Session state
Zustand + IndexedDB



Cloudflare R2
Historical datasets

Cloudflare Pages
Static hosting

IndexedDB
Local session and data cache

Google Drive
Optional user file storage



Recommended technology stack
Layer	Technology
Frontend	React 19 + TypeScript
Build	Vite
Styling	Tailwind CSS v4
Charting	TradingView Lightweight Charts
CSV processing	Papa Parse
Validation	Zod
State management	Zustand
Browser database	IndexedDB + Dexie
Background processing	Web Workers
Testing	Vitest + React Testing Library
Browser automation	Playwright
Public hosting	Cloudflare Pages
Historical data storage	Cloudflare R2
User authentication	Google OAuth
User file storage	Google Drive API
Strategy execution	Isolated execution environment

Architectural principles
1. Local-first wherever practical.
2. No mandatory backend for charting and local backtesting.
3. Static CDN delivery for public historical datasets.
4. Common market-data specification.
5. Shared manual and automated simulation engine.
6. Versioned data, session and strategy formats.
7. Clear separation between charting, data processing, execution and analytics.
8. Secure isolation of custom code.
9. Expand markets and capabilities through modular components.
Google OAuth and Drive integration may introduce server-side or token-management requirements depending on the chosen authentication design. We should not assume that every part of the product can remain purely static as these capabilities are introduced.
8. Data architecture and historical datasets
Historical market data is one of the most important foundations of this product.

The initial datasets are intended to cover:
- EURUSD
- GBPUSD
- USDCAD
- AUDCAD
- USDJPY
- NZDUSD
- XAUUSD
- XAGUSD
Timeframe: M1.

Coverage: 2005–2026, depending on source availability.

The public data distribution should use a static manifest and partitioned compressed files.

Example:
market-data/
  manifest.json
  forex/
    EURUSD/
      M1/
    GBPUSD/
      M1/
  metals/
    XAUUSD/
      M1/
    XAGUSD/
      M1/


Each dataset should contain metadata describing:
- Data provider.
- Instrument.
- Timeframe.
- Coverage.
- Price precision.
- Timestamp convention.
- Timezone.
- Price basis.
- Available volume and spread information.
- File checksums.
- Data-quality information.
- Redistribution permissions.
Users should only download the historical partitions they need.

The platform must not fabricate missing candles, and market closures must be distinguished from missing data.
9. User experience principles
We should keep the experience straightforward.

No unnecessary setup. No confusing workflows. No unnecessary registration barriers.

The user journey should gradually evolve:
Stage	User experience
January	Sign in, select a market and start replaying.
February	Connect Drive or upload personal data.
March	Apply indicators and execute automated strategies.
Future	Create, optimise and share advanced strategies.

The application should prioritise:
- Fast chart loading.
- Responsive chart interaction.
- Clear session configuration.
- Minimal onboarding.
- Consistent visual language.
- Useful analytics.
- Reliable saving and recovery.
- Responsive desktop and mobile experiences.
10. Marketing and community growth strategy
Marketing should start with the January release and continue throughout development.

The goal is to attract real testers, build credibility and create an audience interested in trading research.
Platforms
- Telegram trading groups.
- Instagram.
- YouTube Shorts.
- Other relevant trading and developer communities.
Content strategy
Content	Example
Educational	How to backtest your first Forex strategy.
Problem awareness	Why finding historical data is difficult for beginners.
Product demonstration	Replay historical XAUUSD data in your browser.
Feature updates	Introducing custom historical data uploads.
Trading education	Why a high win rate does not guarantee profitability.
Development updates	Improvements based on community feedback.
Community content	Share your backtesting results.

Higgsfield and other AI video tools can be used to produce short promotional and educational videos.

Suggested initial cadence:
- 3–4 short videos weekly.
- 2 educational posts weekly.
- 1 development update weekly.
- 1 community engagement post weekly.
The content should demonstrate genuine functionality, not imply that the platform generates profitable trading strategies.
11. Product success metrics
We should evaluate the product based on actual usage rather than the number of features released.
Metric	Why it matters
New registrations	Measures initial interest.
Completed backtesting sessions	Measures core usefulness.
Returning users	Measures repeat value.
Average sessions per user	Measures ongoing engagement.
JSON exports/imports	Measures use of analytics portability.
Drive connections	Measures adoption of persistence.
Custom data uploads	Measures data flexibility.
Indicators used	Measures customisation adoption.
Strategies executed	Measures advanced feature adoption.
User feedback and reported issues	Measures quality and product improvement.

The most important early metrics are:
1. How many people complete their first backtesting session?
2. How many return to backtest again?
3. How many recommend the application to another trader?
These tell us more about product-market fit than social media views alone.
12. Product principles and non-negotiable decisions
Principle	Commitment
Accessibility	Core backtesting should remain free.
Transparency	Data provenance and limitations should be visible.
Data ownership	Users should be able to export and preserve their work.
Privacy	Collect only necessary user information.
Reliability	Historical data and analytics must be validated.
Reproducibility	Same data, strategy and execution settings should yield consistent results.
Extensibility	New markets and strategy types should fit into the architecture.
Security	User-provided code must be safely isolated.
Honesty	Historical results must never be presented as guaranteed future performance.
Community	Encourage learning and sharing rather than selling unrealistic trading promises.

13. What we are deliberately NOT building initially
To protect the scope of the first releases:
- No live trading execution.
- No real-money brokerage connectivity.
- No mandatory paid subscription.
- No complicated portfolio management.
- No AI-generated trading signals as a core feature.
- No social trading or copy trading initially.
- No full strategy marketplace in the first three phases.
- No unnecessary backend or database infrastructure.
- No unrestricted execution of uploaded user code.
These can be considered later if user demand and technical requirements justify them.

14. Final product positioning
Our product in one sentence
A free, browser-based trading research and backtesting ecosystem that gives everyone access to historical market data, manual trading simulation, automated strategy testing and a community for learning and experimentation.

What we offer beginners

An easy way to practise and evaluate trading ideas without complicated software setup or expensive subscriptions.

What we offer experienced traders

An environment to test trading methods, work with custom data, develop indicators and automate strategy research.

What we offer developers

An extensible platform for building indicators, trading strategies and research tools.

What we offer the community

A place to share knowledge, strategies, research and improvements.

15. Final strategic direction
I would keep these three milestones as the foundation of the entire product:
January
Access
Historical data and manual backtesting.

February
Ownership
User data, Drive and flexibility.

March
Intelligence
Indicators and automated strategies.


My recommendation: Build the January experience around one complete user journey, not around the number of features. A person must be able to open the platform, find historical data, replay a market, take simulated trades and understand the outcome. That is the foundation on which every subsequent phase depends.

The later releases should expand that experience, not replace it.

16. Immediate next steps
Before implementation, I would establish these project artefacts:
1. PRODUCT-VISION.md — Product idea, target audience, problem and long-term vision.
2. PRODUCT-ROADMAP.md — All phases, milestones and release criteria.
3. REQUIREMENTS.md — Detailed functional and non-functional requirements.
4. SYSTEM-ARCHITECTURE.md — Application architecture and module boundaries.
5. MARKET-DATA-SPECIFICATION.md — Historical data formats and validation.
6. BACKTESTING-ENGINE-SPECIFICATION.md — Manual and automated execution rules.
7. SECURITY.md — Authentication, user data and custom-code execution.
8. TESTING-STRATEGY.md — Unit, integration, data-quality and browser testing.
This will give us a stable reference for AI-assisted development and help prevent later features from forcing unnecessary architectural rewrites.

One date correction: Your original plan says January 14, 2026, but that date has passed. I've retained your January–March release sequence without silently changing the dates. The intended launch year needs to be confirmed; January 14, 2027 would be the forward-looking equivalent.

Create those md files inside the docs folder if partioned it'll be helpfull.

After finalizing the architecture and all the data valuation create the new file named as LIFECYCLE-SUMMARY.md it will act as a SDLC medium. In simple terms once all is finalized the activity are splitted into epics and inside each epic there should be user story and inside each user story there should be tasks now the development will be like I'll execute either a task, user story or epic it need to be implemented that is the goal

Create two additional files which are PROJECT-SUMMARY.md and TASK-LOG.md after the life cycle summry file the executions that is happening will be logged in the summary file and task file the question of two files is the summary will have the projects end to end changes for example if i executed a epic then the user story and the task inside the user story all will be executed and then logged if suddenly If there is a change in the implementation or bug or issue that needs to be addresed will be in the summary file later the next execution or the later part that needs to be files the executed epic will have the status like done, in progress kind of stuff but the summary will have the detailed view of it and the task is each task whethere it is bug fix or any other execution and it's details and note both of these files and it's exection need to be noted with start time and end time for precise tracking it.

The another main file is the AI-CONTEXT-MAP.md file while is the context status fo the file it should have the proejcts end to end details like I don't want the AI to go through all the code base to get the understanding for example if i want to know the proejct this should eb the entry file it should navigate the ai to go through which folders it needed for example project understanding then the architecture md file which holds the architecture and the current state files are lifecycle, summary and task files like that end to end.
