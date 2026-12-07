# SQL interview prep: the spoken part

The game trains you to *write* queries. Interviews also ask you to *explain*. Answer each question out loud in 2–4 sentences before reading the answer. If you can't, the related lesson is in brackets.

## Core concepts

**1. WHERE vs HAVING?** (Lesson 12)
WHERE filters rows before grouping. HAVING filters groups after `GROUP BY`, so it can use aggregates like `COUNT(*)`. You can't write `WHERE COUNT(*) > 5` because the groups don't exist yet when WHERE runs.

**2. INNER vs LEFT vs RIGHT vs FULL JOIN?** (Lesson 11, Case 6)
INNER keeps only rows that match on both sides. LEFT keeps every row from the left table and fills NULLs where the right side has no match. RIGHT is the mirror image. FULL keeps unmatched rows from both sides. A JOIN with no `ON` (CROSS JOIN) pairs every row with every row.

**3. UNION vs UNION ALL?** (Lesson 17)
Both stack two results with the same columns. UNION removes duplicate rows, which costs a sort or hash. UNION ALL keeps everything and is faster. Use UNION ALL unless you actually need the de-duplication.

**4. DELETE vs TRUNCATE vs DROP?** (Lesson 24)
DELETE removes the rows that match a WHERE and can be rolled back. TRUNCATE empties the whole table quickly, has no WHERE, and in many databases can't be rolled back. DROP removes the table itself, structure included.

**5. Primary key, foreign key, unique constraint?**
A primary key identifies each row: it's unique and never NULL, and a table has one. A foreign key says that a column must match a primary key in another table (`accounts.customer_id → customers.customer_id`), which prevents orphans. A unique constraint forbids duplicates but can allow NULL. A table can have many.

**6. How does NULL behave?** (Lessons 10, 25)
NULL means unknown. Any comparison with it is unknown, so `= NULL` never matches. Use `IS NULL`. `COUNT(*)` counts rows, while `COUNT(col)` skips NULLs. `NOT IN (subquery)` returns nothing if the subquery contains a NULL, so prefer `NOT EXISTS`. `COALESCE(col, 0)` swaps in a default value.

**7. What is an index? What's the downside?**
An index is a sorted lookup structure on one or more columns. It makes reads with WHERE, JOIN and ORDER BY on those columns fast. The cost is extra storage and slower INSERT, UPDATE and DELETE, because the index has to be updated too.

**8. What is normalization?**
Storing each fact once so that updates can't contradict each other. For example, the customer's name lives in `customers`, not on every transaction. Roughly: 1NF means no repeating groups, 2NF and 3NF mean every column depends on the key and nothing else. Reporting tables are sometimes denormalized on purpose to make reads faster.

**9. What is a transaction? What is ACID?** (Lesson 24)
A transaction is a group of changes that succeed or fail together. ACID: **A**tomic (all or nothing), **C**onsistent (constraints hold), **I**solated (concurrent transactions don't see each other's half-done work), **D**urable (once committed, it survives a crash). For a bank transfer: the debit and the credit must both happen or neither does.

**10. In what order does a query run?** (Lesson 12)
FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT (window functions run here) → ORDER BY → LIMIT. This explains why a SELECT alias can't be used in WHERE, and why filtering on a window function needs a CTE.

**11. ROW_NUMBER vs RANK vs DENSE_RANK?** (Lesson 19)
For the values 500, 500, 400: ROW_NUMBER gives 1, 2, 3. RANK gives 1, 1, 3. DENSE_RANK gives 1, 1, 2. Pick based on how ties should count.

**12. Subquery vs CTE vs JOIN?** (Lessons 13–15)
They can often express the same thing. A CTE names a step, so long queries read top to bottom. A correlated subquery refers to the outer row and runs once per outer row. In an interview, choose the version that's easiest to read and say why.

**13. Find the Nth highest value: give two ways.** (Interview 2)
`DENSE_RANK() OVER (ORDER BY amount DESC)` in a CTE, then `WHERE rnk = N`. Or `ORDER BY amount DESC LIMIT 1 OFFSET N-1`. Mention ties. With duplicates, the OFFSET version gives a different answer.

**14. What is a view?**
A saved query that you can select from like a table. Use it to hide complexity or to restrict which columns users can see. A normal view stores no data. A materialized view does, and has to be refreshed.

## QA-specific questions (expect these for a testing role)

**15. How would you test a data migration or ETL load?** (Interview 4, Interview 5, Lessons 22–23)
1. Compare row counts and column totals (SUM of amounts) between source and target.
2. Find rows missing in the target (`LEFT JOIN … IS NULL`) and extra rows (the same check the other way).
3. Find rows that exist in both but differ (`JOIN … WHERE s.col <> t.col`).
4. Check for duplicates on the business key (`GROUP BY … HAVING COUNT(*) > 1`).
5. Check mandatory columns for NULLs, and foreign keys for orphans.
6. Check transformations on samples and at the boundaries (dates at month end, amounts at limits, special characters).

**16. How do you check a value shown in the UI against the database?**
Find which tables and columns feed the screen, write the query the screen should be running, then compare the numbers, including rounding, currency and time zone. Test the edge cases too: no rows, NULLs, many rows, and paging.

**17. How would you make test data?**
Usually INSERT statements inside a transaction you roll back, or a seeded script you can re-run. Cover the boundaries (exactly at a limit, just over, just under), NULLs, duplicates, and different dates. Never modify production data.

**18. Which SQL dialect do you know?**
Be honest: "I practised in SQLite. The core is standard SQL." Know the main differences. Row limits: `LIMIT` (SQLite, PostgreSQL, MySQL), `TOP` (SQL Server), `FETCH FIRST n ROWS ONLY` (Oracle). Date functions differ the most. Ask which database they use.

## Live-coding habits

- Repeat the question back and ask about anything unclear: ties, NULLs, time zone, which database.
- Look at the data first: `SELECT * … LIMIT 5`.
- Build in steps: FROM/JOIN, then WHERE, then GROUP BY. Run after each step and check the row count makes sense.
- Talk while you type. Interviewers score your reasoning as much as the final query.
- Finish by saying what could break: duplicates, NULLs, ties, empty tables.

## Practice plan

1. Tutorial 1, then the basic cases until you pass on a new month without hints.
2. Tutorial 2, then the interview cases.
3. Turn on **Exam mode** and replay new months until each case takes under 5 minutes.
4. Answer every question on this page out loud. Then ask Claude for a mock interview: questions with no running, and feedback on your answers.
