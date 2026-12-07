# Learn SQL: Ledger Audit

A game for learning SQL by catching fraud in a bank's data. Built with [Game-Anything](https://github.com/HKUDS/Game-Anything) (investigation template, Monochrome Dither style) and [sql.js](https://github.com/sql-js/sql.js) (SQLite compiled to WebAssembly).

## Play now (no install)
Open `game/index.html` in Chrome or Edge (download the repo and double-click it). If GitHub Pages is on for this repo, the root URL opens the game too.

**Start with the tutorial** (button on the first screen): 12 short lessons from zero. Tables, SELECT, WHERE, AND/OR, ORDER BY, LIMIT, COUNT/SUM, GROUP BY, NULL, JOIN, and the order a query actually runs in. Each lesson checks your answer automatically, and "Show me" reveals one if you're stuck. You can reopen the tutorial any time with the **SQL tutorial** button at the top.

Then the cases: you're a compliance auditor at a fictional bank. Write real SQL (SQLite) against a month of
bank data and flag the account behind each of six alerts:

| Case | You practise |
|---|---|
| 1 The ATM limit | `SELECT`, `WHERE`, `AND`, `>` vs `>=` |
| 2 The biggest wire | `ORDER BY … DESC`, `LIMIT` |
| 3 Just under the line | `BETWEEN`, `GROUP BY`, `COUNT(*)` |
| 4 The mule | `COUNT(DISTINCT …)`, `HAVING` |
| 5 Too young to wire | `INNER JOIN` across 3 tables |
| 6 The ghost | `LEFT JOIN … IS NULL` |

- **Ctrl+Enter** runs a query. Click a table or column name to insert it, and click an account ID in the results to put it in the flag box.
- **Hint** explains the idea. Press it again for a starter query to edit.
- Queries are free. A wrong flag costs one of your 3 attempts for that case.
- Every case has a trap that catches a classic mistake.
- **New month of data** generates fresh data with different answers, so you can't memorise them. Add `?seed=42` to the URL to pick a specific month.
- You can `UPDATE` or `DELETE` freely to experiment. **Reset database** restores the data.

## Game-Anything package
This folder is a Game-Anything game package (`ga.json`, `requirements.json`, `agents/`, `env-card.md`).
From a Game-Anything workspace: `npx ga serve <this folder>`, `npx ga env <this folder>` (JSON Lines agent API)
and `npx ga arena <this folder> --split heldout --n 8`. The informed baseline solves 8/8 held-out months and a random agent 0/8.
