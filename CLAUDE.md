# Vooruit

Start every task by reading [docs/AI-CONTEXT-MAP.md](docs/AI-CONTEXT-MAP.md). It routes you to the right docs and code, explains how to execute an epic, story or task, and lists the rules that must not be broken.

Short version of those rules:
- Never commit secrets or raw market-data CSVs (the repo is public).
- Status lives only in `docs/lifecycle/LIFECYCLE-SUMMARY.md`. Log work in `TASK-LOG.md` and `PROJECT-SUMMARY.md`, with times from `date`.
- Keep `src/core` pure and deterministic, with no look-ahead.
