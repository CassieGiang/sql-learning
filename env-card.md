# Ledger Audit

A compliance auditor investigates six seeded audit alerts against one month of synthetic bank data (customers, accounts, transactions, logins). In the browser the player writes SQL against a real SQLite engine (sql.js); in the headless runner the same tables are in the observation under `tables`. The action mask lists `flag-<account>` for every account not yet flagged in the current case, `next` during review, and an idle `wait`.

Each case has one correct account and one planted decoy that a classic SQL mistake returns. Rewards: +1 per solved case, −0.25 per wrong flag, −1 if the run ends below target. Difficulty 0/1/2 gives 4/3/2 attempts per case and needs 3/4/5 of 6 solved. Train and held-out seeds generate different months. Scenario `basic` covers WHERE through LEFT JOIN; scenario `interview` covers subqueries, window ranking, LAG/time windows, duplicate detection, reconciliation against `regulator_export`, and per-day aggregates.
