# Learn SQL: Ledger Audit

A game for learning SQL by catching fraud in a bank's data. Built with [Game-Anything](https://github.com/HKUDS/Game-Anything) (investigation template, Monochrome Dither style) and [sql.js](https://github.com/sql-js/sql.js) (SQLite compiled to WebAssembly).

## Play
**Online:** https://cassiegiang.github.io/sql-learning/. **Offline:** open `game/index.html` in Chrome or Edge.

You're a compliance auditor at a fictional bank. Write real SQL (SQLite) against a month of
bank data, then flag the account behind each alert. Every case hides a trap that catches a classic mistake.

| Part | What | Covers |
|---|---|---|
| Tutorial 1 | 12 checked lessons, from zero | tables, SELECT, WHERE, AND/OR, ORDER BY, LIMIT, COUNT/SUM, GROUP BY, NULL, JOIN, how a query runs |
| Basic cases | 6 fraud cases | WHERE, ORDER BY/LIMIT, GROUP BY, COUNT(DISTINCT)/HAVING, INNER JOIN, LEFT JOIN |
| Tutorial 2 | 13 checked lessons, interview level | subqueries, IN, CTEs, CASE, UNION, dates, RANK, PARTITION BY, LAG/running totals, duplicates, reconciliation, INSERT/UPDATE/DELETE + transactions, COUNT and NULL traps, dialects |
| Interview cases | 6 cases | scalar subquery, DENSE_RANK (Nth highest), LAG + time windows, duplicate detection, reconciliation, per-day aggregates |
| Exam mode | checkbox on the start screen | no hints, no starter queries, no error tips |

[INTERVIEW-PREP.md](INTERVIEW-PREP.md) covers the spoken part of an interview: 18 theory and QA questions with short model answers, live-coding habits and a practice plan.

Controls:
- **Ctrl+Enter** runs a query. Click table or column names to insert them, and click an account ID in the results to flag it.
- **New month of data** gives fresh data and different answers. `?seed=42` picks a specific month.
- **Reset database** undoes any UPDATE or DELETE you ran.

## Game-Anything package
This folder is a Game-Anything game package (`ga.json`, `requirements.json`, `agents/`, `env-card.md`).
From a Game-Anything workspace: `npx ga serve <this folder>`, `npx ga env <this folder>` (JSON Lines agent API)
and `npx ga arena <this folder> --split heldout --n 8`. The informed baseline solves 8/8 held-out months and a random agent 0/8.
