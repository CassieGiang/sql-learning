// Beginner tutorial. Each lesson is checked by running `expected` on the same database and
// comparing rows (column order does not matter; row order matters only when `ordered`).
window.LEDGER_LESSONS = [
  {
    topic: 'Tables',
    title: 'What a database is',
    body: `<p>A database is a set of <b>tables</b>, like sheets in a spreadsheet. This bank has four. You can see them on the left.</p>
      <p>Each <b>row</b> is one thing (one customer). Each <b>column</b> is one fact about it (name, city…).</p>
      <p>You ask the database a question in <b>SQL</b>, and the answer comes back as a new table. The simplest question is "show me everything in a table":</p>
      <pre>SELECT * FROM customers;</pre>
      <p><code>SELECT</code> = which columns, <code>*</code> = all of them, <code>FROM</code> = which table. The <code>;</code> ends the query.</p>`,
    task: 'Show every row and column of the <code>customers</code> table. Type the query above and press <b>Run</b> (or Ctrl+Enter).',
    starter: '',
    expected: 'SELECT * FROM customers;',
  },
  {
    topic: 'SELECT columns',
    title: 'Pick only the columns you need',
    body: `<p>Instead of <code>*</code>, list the columns you want, separated by commas:</p>
      <pre>SELECT full_name, birth_date FROM customers;</pre>
      <p>No comma after the last column. Column names must match the names on the left exactly. Click a column name to insert it.</p>`,
    task: 'Show only <code>full_name</code> and <code>city</code> for every customer.',
    starter: 'SELECT \nFROM customers;',
    expected: 'SELECT full_name, city FROM customers;',
  },
  {
    topic: 'LIMIT',
    title: 'Peek at a big table',
    body: `<p>The <code>transactions</code> table has hundreds of rows. Add <code>LIMIT</code> to get just the first few. That's the normal way to take a first look at a table:</p>
      <pre>SELECT * FROM transactions LIMIT 3;</pre>
      <p>Look at the columns. <code>type</code> says what kind of transaction it is. Money leaves <code>from_account</code> and arrives in <code>to_account</code>.</p>`,
    task: 'Show the first <b>5</b> rows of <code>transactions</code>.',
    starter: '',
    expected: 'SELECT * FROM transactions LIMIT 5;',
    ordered: true,
  },
  {
    topic: 'WHERE (text)',
    title: 'Keep only matching rows',
    body: `<p><code>WHERE</code> filters rows. Only rows where the condition is true come back:</p>
      <pre>SELECT * FROM customers
WHERE city = 'Prague';</pre>
      <p>Text goes in <b>single quotes</b>. Text matching is exact, so <code>'prague'</code> would find nothing.
      Clause order is always <code>SELECT … FROM … WHERE …</code>.</p>`,
    task: 'Show all accounts whose <code>account_type</code> is <code>business</code>.',
    starter: 'SELECT *\nFROM accounts\nWHERE ',
    expected: "SELECT * FROM accounts WHERE account_type = 'business';",
  },
  {
    topic: 'WHERE (numbers)',
    title: 'Compare numbers',
    body: `<p>Numbers have no quotes. The comparison operators are:</p>
      <pre>=   equal          &lt;&gt;  not equal
&gt;   greater        &gt;=  greater or equal
&lt;   less           &lt;=  less or equal</pre>
      <p>Example: <code>WHERE amount &gt;= 500</code> keeps 500 and above. <code>&gt; 500</code> would leave out exactly 500. That small difference is the trap in Case 1!</p>`,
    task: 'Show all transactions with an <code>amount</code> greater than 3000.',
    starter: 'SELECT *\nFROM transactions\nWHERE ',
    expected: 'SELECT * FROM transactions WHERE amount > 3000;',
  },
  {
    topic: 'AND / OR',
    title: 'Combine conditions',
    body: `<p><code>AND</code>: both conditions must be true. <code>OR</code>: at least one must be true.</p>
      <pre>SELECT * FROM transactions
WHERE type = 'withdrawal' AND amount &gt; 500;</pre>
      <p>When you mix them, add brackets to make the meaning clear: <code>WHERE type = 'card' AND (amount &lt; 5 OR amount &gt; 300)</code>.</p>`,
    task: "Show card payments (<code>type = 'card'</code>) with an amount under 20.",
    starter: 'SELECT *\nFROM transactions\nWHERE ',
    expected: "SELECT * FROM transactions WHERE type = 'card' AND amount < 20;",
  },
  {
    topic: 'ORDER BY',
    title: 'Sort the results',
    body: `<p><code>ORDER BY</code> sorts the rows. Smallest-first is the default (<code>ASC</code>). Add <code>DESC</code> for biggest-first.
      Put it after <code>WHERE</code> and before <code>LIMIT</code>:</p>
      <pre>SELECT * FROM transactions
WHERE type = 'deposit'
ORDER BY amount DESC
LIMIT 3;</pre>
      <p>Without <code>ORDER BY</code> the database can return rows in any order it likes, so "top 5" questions always need it.</p>`,
    task: 'Show the 5 biggest card payments, biggest first.',
    starter: 'SELECT *\nFROM transactions\nWHERE \nORDER BY \nLIMIT ;',
    expected: "SELECT * FROM transactions WHERE type = 'card' ORDER BY amount DESC LIMIT 5;",
    ordered: true,
  },
  {
    topic: 'COUNT, SUM, AVG',
    title: 'Count and total',
    body: `<p><b>Aggregate functions</b> squash many rows into one answer:</p>
      <pre>COUNT(*)      how many rows
SUM(amount)   total
AVG(amount)   average
MIN / MAX     smallest / largest</pre>
      <pre>SELECT COUNT(*) AS card_payments, SUM(amount) AS total
FROM transactions
WHERE type = 'card';</pre>
      <p><code>AS</code> gives the result column a readable name. <code>WHERE</code> runs first, so only card rows get counted.</p>`,
    task: 'How many transactions are withdrawals? (one number)',
    starter: 'SELECT COUNT(*)\nFROM transactions\nWHERE ',
    expected: "SELECT COUNT(*) FROM transactions WHERE type = 'withdrawal';",
  },
  {
    topic: 'GROUP BY',
    title: 'One answer per group',
    body: `<p><code>GROUP BY</code> splits the rows into piles that share a value, then runs the aggregate once per pile:</p>
      <pre>SELECT city, COUNT(*) AS customers
FROM customers
GROUP BY city;</pre>
      <p>That gives one row per city with how many customers live there.
      Rule: every column in <code>SELECT</code> is either in <code>GROUP BY</code> or inside an aggregate like <code>COUNT</code>.</p>`,
    task: 'Count how many transactions there are of each <code>type</code>.',
    starter: 'SELECT type, COUNT(*)\nFROM transactions\nGROUP BY ',
    expected: 'SELECT type, COUNT(*) FROM transactions GROUP BY type;',
  },
  {
    topic: 'NULL',
    title: 'When a value is missing',
    body: `<p><code>NULL</code> means "no value". For a card payment, money leaves an account but doesn't arrive in another account at this bank, so <code>to_account</code> is NULL.</p>
      <p>NULL is not equal to anything, not even to NULL, so <code>= NULL</code> never matches. Use:</p>
      <pre>WHERE to_account IS NULL
WHERE to_account IS NOT NULL</pre>`,
    task: 'Show all transactions where <code>from_account</code> is missing (NULL). These are deposits of money that came from outside.',
    starter: 'SELECT *\nFROM transactions\nWHERE ',
    expected: 'SELECT * FROM transactions WHERE from_account IS NULL;',
  },
  {
    topic: 'JOIN',
    title: 'Combine two tables',
    body: `<p>Tables point at each other with <b>keys</b>. Each account has a <code>customer_id</code>, and the customer's details live in <code>customers</code>.
      <code>JOIN … ON</code> glues together rows whose keys match:</p>
      <pre>SELECT a.account_id, a.account_type, c.full_name
FROM accounts a
JOIN customers c ON c.customer_id = a.customer_id;</pre>
      <p><code>a</code> and <code>c</code> are short nicknames (<b>aliases</b>) for the tables. <code>a.account_id</code> means "account_id from accounts".
      Without <code>ON</code>, every account would pair with every customer.</p>`,
    task: 'List every <code>account_id</code> next to its owner\'s <code>full_name</code> and <code>birth_date</code>.',
    starter: 'SELECT a.account_id, \nFROM accounts a\nJOIN customers c ON ',
    expected: 'SELECT a.account_id, c.full_name, c.birth_date FROM accounts a JOIN customers c ON c.customer_id = a.customer_id;',
  },
  {
    topic: 'How a query runs',
    title: 'Written order ≠ run order',
    body: `<p>You <b>write</b> SQL in this order, but the database <b>runs</b> it in a different one:</p>
      <pre>run order          what happens
1 FROM / JOIN      collect the rows
2 WHERE            drop rows that fail
3 GROUP BY         make piles
4 HAVING           drop whole piles
5 SELECT           pick/compute columns
6 ORDER BY         sort
7 LIMIT            keep the first N</pre>
      <p>This explains most beginner errors. <code>WHERE COUNT(*) &gt; 50</code> fails because the piles don't exist yet at step 2.
      To filter on a count, use <code>HAVING</code> (step 4), which runs after grouping.</p>`,
    task: 'Count transactions per <code>type</code>, keep only types with MORE than 50 rows, biggest count first.',
    starter: 'SELECT type, COUNT(*) AS n\nFROM transactions\nGROUP BY type\nHAVING \nORDER BY ;',
    expected: 'SELECT type, COUNT(*) AS n FROM transactions GROUP BY type HAVING COUNT(*) > 50 ORDER BY n DESC;',
    ordered: true,
  },
  // ---------------- Part 2: interview level ----------------
  {
    part: 2, topic: 'Subquery',
    title: 'A query inside a query',
    body: `<p>Sometimes a condition needs a value you have to compute first. Put a whole query in brackets and use its result:</p>
      <pre>SELECT * FROM transactions
WHERE type = 'card'
  AND amount &gt; (SELECT AVG(amount)
                FROM transactions
                WHERE type = 'card');</pre>
      <p>The inner query runs first and returns one number (a <b>scalar subquery</b>). The outer query compares against it.</p>`,
    task: 'Show all transfers with an amount above the average <b>transfer</b> amount.',
    starter: "SELECT *\nFROM transactions\nWHERE type = 'transfer'\n  AND amount > ( );",
    expected: "SELECT * FROM transactions WHERE type = 'transfer' AND amount > (SELECT AVG(amount) FROM transactions WHERE type = 'transfer');",
  },
  {
    part: 2, topic: 'IN (subquery)',
    title: 'Filter by a list from another table',
    body: `<p>A subquery can also return a whole <b>list</b>. <code>IN</code> checks membership:</p>
      <pre>SELECT * FROM accounts
WHERE customer_id IN (SELECT customer_id
                      FROM customers
                      WHERE city = 'Brno');</pre>
      <p><code>NOT IN</code> is the opposite. Watch out: if the list contains a NULL, <code>NOT IN</code> returns nothing at all. <code>NOT EXISTS</code> is safer, and interviewers love asking about this.</p>`,
    task: 'Show all transactions sent FROM a <code>business</code> account (use <code>IN</code> with a subquery on <code>accounts</code>).',
    starter: 'SELECT *\nFROM transactions\nWHERE from_account IN ( );',
    expected: "SELECT * FROM transactions WHERE from_account IN (SELECT account_id FROM accounts WHERE account_type = 'business');",
  },
  {
    part: 2, topic: 'CTE (WITH)',
    title: 'Name a step, then use it',
    body: `<p>A <b>CTE</b> (common table expression) gives a subquery a name so you can read a query top to bottom:</p>
      <pre>WITH spend AS (
  SELECT from_account, SUM(amount) AS total
  FROM transactions
  WHERE type = 'card'
  GROUP BY from_account
)
SELECT * FROM spend WHERE total &gt; 2000;</pre>
      <p>You can chain several: <code>WITH a AS (…), b AS (SELECT … FROM a) SELECT … FROM b</code>. Interviewers like CTEs because they make your reasoning visible.</p>`,
    task: 'With a CTE, total each account\'s <b>withdrawals</b> (call it <code>total</code>), then show only accounts whose total is over 1000.',
    starter: "WITH w AS (\n  SELECT from_account, SUM(amount) AS total\n  FROM transactions\n  WHERE \n  GROUP BY \n)\nSELECT * FROM w WHERE ;",
    expected: "WITH w AS (SELECT from_account, SUM(amount) AS total FROM transactions WHERE type = 'withdrawal' GROUP BY from_account) SELECT * FROM w WHERE total > 1000;",
  },
  {
    part: 2, topic: 'CASE WHEN',
    title: 'If/else inside SQL',
    body: `<p><code>CASE</code> picks a value per row, checking conditions from top to bottom:</p>
      <pre>SELECT tx_id, amount,
  CASE WHEN amount &gt;= 1000 THEN 'large'
       WHEN amount &gt;= 100  THEN 'medium'
       ELSE 'small'
  END AS size
FROM transactions;</pre>
      <p>Combined with <code>GROUP BY</code> it makes reports. Inside <code>SUM</code> it makes conditional totals: <code>SUM(CASE WHEN type = 'card' THEN amount ELSE 0 END)</code>.</p>`,
    task: "Count transactions per size bucket: <code>'large'</code> (≥ 1000), <code>'medium'</code> (≥ 100), otherwise <code>'small'</code>. Two columns: the size and the count.",
    starter: "SELECT\n  CASE WHEN amount >= 1000 THEN 'large'\n       \n       ELSE 'small'\n  END AS size,\n  COUNT(*)\nFROM transactions\nGROUP BY size;",
    expected: "SELECT CASE WHEN amount >= 1000 THEN 'large' WHEN amount >= 100 THEN 'medium' ELSE 'small' END AS size, COUNT(*) FROM transactions GROUP BY size;",
  },
  {
    part: 2, topic: 'UNION',
    title: 'Stack results on top of each other',
    body: `<p><code>UNION</code> puts the rows of two queries into one result. Both queries need the same number of columns:</p>
      <pre>SELECT from_account AS account_id FROM transactions
UNION
SELECT to_account FROM transactions;</pre>
      <p><code>UNION</code> removes duplicate rows. <code>UNION ALL</code> keeps them, and it's faster. "What's the difference between UNION and UNION ALL?" is a standard interview question.</p>`,
    task: 'List every distinct account that appears as a sender OR a receiver (leave out the NULLs).',
    starter: 'SELECT from_account AS account_id FROM transactions WHERE from_account IS NOT NULL\nUNION\nSELECT ;',
    expected: 'SELECT from_account AS account_id FROM transactions WHERE from_account IS NOT NULL UNION SELECT to_account FROM transactions WHERE to_account IS NOT NULL;',
  },
  {
    part: 2, topic: 'Dates',
    title: 'Working with dates and times',
    body: `<p>Here times are text like <code>'2026-03-14 13:58'</code>. SQLite has functions to cut and compare them:</p>
      <pre>date(tx_time)                → '2026-03-14'
strftime('%H', tx_time)      → '13'  (hour)
julianday(b) - julianday(a)  → difference in days</pre>
      <p>Other databases use different names: <code>CAST(… AS DATE)</code>, <code>EXTRACT(HOUR FROM …)</code>, <code>DATEDIFF</code>, <code>DATE_TRUNC</code>. Always say which database you're assuming in an interview.</p>`,
    task: 'Count transactions per day. Two columns: the day (<code>date(tx_time)</code>) and the count, sorted by day.',
    starter: 'SELECT date(tx_time) AS day, COUNT(*)\nFROM transactions\nGROUP BY \nORDER BY ;',
    expected: 'SELECT date(tx_time) AS day, COUNT(*) FROM transactions GROUP BY day ORDER BY day;',
    ordered: true,
  },
  {
    part: 2, topic: 'Window: RANK',
    title: 'Window functions',
    body: `<p>A <b>window function</b> computes something across other rows but keeps every row. GROUP BY would squash them. The <code>OVER (…)</code> part defines the window:</p>
      <pre>SELECT tx_id, amount,
  ROW_NUMBER() OVER (ORDER BY amount DESC) AS rn,
  RANK()       OVER (ORDER BY amount DESC) AS rnk
FROM transactions;</pre>
      <p>For ties of 500, 500, 400: <code>ROW_NUMBER</code> → 1,2,3. <code>RANK</code> → 1,1,3. <code>DENSE_RANK</code> → 1,1,2.</p>`,
    task: 'Rank the <b>transfers</b> by amount with <code>RANK()</code> (biggest = 1). Show <code>tx_id</code>, <code>amount</code> and the rank for the top 5, best first.',
    starter: "SELECT tx_id, amount,\n       RANK() OVER (ORDER BY amount DESC) AS rnk\nFROM transactions\nWHERE \nORDER BY rnk\nLIMIT 5;",
    expected: "SELECT tx_id, amount, RANK() OVER (ORDER BY amount DESC) AS rnk FROM transactions WHERE type = 'transfer' ORDER BY rnk LIMIT 5;",
    ordered: true,
  },
  {
    part: 2, topic: 'PARTITION BY',
    title: 'Top 1 per group',
    body: `<p><code>PARTITION BY</code> restarts the window for each group, like GROUP BY but without losing rows. That solves the classic "top N per group" question:</p>
      <pre>WITH r AS (
  SELECT from_account, amount, counterparty,
         ROW_NUMBER() OVER (PARTITION BY from_account
                            ORDER BY amount DESC) AS rn
  FROM transactions
  WHERE type = 'card'
)
SELECT * FROM r WHERE rn = 1;</pre>
      <p>You can't put <code>rn = 1</code> in the same query's WHERE, because window functions run at the SELECT step, after WHERE. That's why the CTE is needed.</p>`,
    task: 'For each account, show its single largest <b>transfer</b>: two columns, <code>from_account</code> and <code>amount</code>.',
    starter: "WITH r AS (\n  SELECT from_account, amount,\n         ROW_NUMBER() OVER (PARTITION BY  ORDER BY ) AS rn\n  FROM transactions\n  WHERE type = 'transfer'\n)\nSELECT from_account, amount FROM r WHERE rn = 1;",
    expected: "WITH r AS (SELECT from_account, amount, ROW_NUMBER() OVER (PARTITION BY from_account ORDER BY amount DESC) AS rn FROM transactions WHERE type = 'transfer') SELECT from_account, amount FROM r WHERE rn = 1;",
  },
  {
    part: 2, topic: 'LAG + running total',
    title: 'Look at the previous row',
    body: `<p><code>LAG(col)</code> reads the value from the previous row in the window, and <code>LEAD(col)</code> the next. Good for "change since last time":</p>
      <pre>SELECT from_account, tx_time, amount,
  LAG(amount) OVER (PARTITION BY from_account ORDER BY tx_time) AS prev_amount
FROM transactions WHERE type = 'card';</pre>
      <p>An aggregate with <code>OVER (ORDER BY …)</code> becomes a <b>running total</b>:</p>
      <pre>SUM(amount) OVER (ORDER BY tx_time) AS running_total</pre>`,
    task: 'Show every <b>deposit</b> with <code>tx_time</code>, <code>amount</code> and a running total of deposits in time order (oldest first).',
    starter: "SELECT tx_time, amount,\n       SUM(amount) OVER (ORDER BY ) AS running_total\nFROM transactions\nWHERE type = 'deposit'\nORDER BY tx_time;",
    expected: "SELECT tx_time, amount, SUM(amount) OVER (ORDER BY tx_time, tx_id) AS running_total FROM transactions WHERE type = 'deposit' ORDER BY tx_time, tx_id;",
    ordered: true,
  },
  {
    part: 2, topic: 'QA: duplicates',
    title: 'Finding duplicates',
    body: `<p>The most common data-quality check: group by the columns that <i>should</i> be unique and look for groups bigger than 1.</p>
      <pre>SELECT full_name, birth_date, COUNT(*)
FROM customers
GROUP BY full_name, birth_date
HAVING COUNT(*) &gt; 1;</pre>
      <p>No rows back means no duplicates, and that's a valid, useful test result. In an interview, say which columns make a row unique (the <b>business key</b>) and why.</p>`,
    task: 'Find accounts that withdrew the exact same amount more than once. Show <code>from_account</code>, <code>amount</code> and how many times.',
    starter: "SELECT from_account, amount, COUNT(*) AS times\nFROM transactions\nWHERE type = 'withdrawal'\nGROUP BY \nHAVING ;",
    expected: "SELECT from_account, amount, COUNT(*) AS times FROM transactions WHERE type = 'withdrawal' GROUP BY from_account, amount HAVING COUNT(*) > 1;",
  },
  {
    part: 2, topic: 'QA: reconciliation',
    title: 'Does copy A match copy B?',
    body: `<p>Banks copy data between systems all the time, and QA proves the copies match. The table <code>regulator_export</code> should hold every transfer. The checks usually go in this order:</p>
      <pre>-- 1. counts and totals
SELECT COUNT(*), SUM(amount) FROM regulator_export;
-- 2. missing on one side
SELECT t.tx_id FROM transactions t
LEFT JOIN regulator_export e ON e.tx_id = t.tx_id
WHERE t.type = 'transfer' AND e.tx_id IS NULL;
-- 3. present on both sides but different
… JOIN … WHERE t.amount &lt;&gt; e.amount;</pre>
      <p>An <b>orphan</b> is a row pointing to something that doesn't exist, like a transaction for an account that isn't in <code>accounts</code>. It's found with the same LEFT JOIN … IS NULL pattern.</p>`,
    task: 'Step 1 of a reconciliation: one row with two columns, the number of transfers in <code>transactions</code> and the number of rows in <code>regulator_export</code>.',
    starter: "SELECT\n  (SELECT COUNT(*) FROM transactions WHERE type = 'transfer') AS core,\n  ( ) AS export;",
    expected: "SELECT (SELECT COUNT(*) FROM transactions WHERE type = 'transfer') AS core, (SELECT COUNT(*) FROM regulator_export) AS export;",
  },
  {
    part: 2, topic: 'Changing data',
    title: 'INSERT, UPDATE, DELETE and transactions',
    body: `<pre>INSERT INTO accounts (account_id, customer_id, account_type, opened)
VALUES ('ACC-9999', 'C101', 'savings', '2026-03-31');
UPDATE accounts SET account_type = 'checking' WHERE account_id = 'ACC-9999';
DELETE FROM accounts WHERE account_id = 'ACC-9999';</pre>
      <p>An UPDATE or DELETE <b>without WHERE changes every row</b>. Testers run the WHERE as a SELECT first.</p>
      <p>A <b>transaction</b> groups changes so they all happen or none do (that's the "A" in ACID). <code>BEGIN</code> starts one, <code>COMMIT</code> saves it, <code>ROLLBACK</code> undoes it. Inside, you can look at the effect before deciding.</p>`,
    task: "In ONE run: <code>BEGIN;</code> change all <code>'student'</code> accounts to <code>'checking'</code>, <code>SELECT COUNT(*)</code> of checking accounts, then <code>ROLLBACK;</code> so nothing is really changed.",
    starter: "BEGIN;\nUPDATE accounts SET account_type = 'checking' WHERE ;\nSELECT COUNT(*) FROM accounts WHERE account_type = 'checking';\nROLLBACK;",
    expected: "BEGIN; UPDATE accounts SET account_type = 'checking' WHERE account_type = 'student'; SELECT COUNT(*) FROM accounts WHERE account_type = 'checking'; ROLLBACK;",
    verify: "SELECT COUNT(*) = 2 FROM accounts WHERE account_type = 'student';",
  },
  {
    part: 2, topic: 'COUNT & NULL traps',
    title: 'The small details interviewers test',
    body: `<p><code>COUNT(*)</code> counts rows. <code>COUNT(col)</code> skips NULLs. <code>COUNT(DISTINCT col)</code> counts different non-NULL values.</p>
      <p>NULL spreads through calculations: <code>NULL + 5</code> is NULL, and <code>AVG</code> ignores NULLs. <code>COALESCE(col, 0)</code> swaps NULL for a default.</p>
      <p><b>Dialects:</b> this game uses SQLite. Banks often run Oracle, SQL Server or PostgreSQL. <code>LIMIT 5</code> is <code>TOP 5</code> in SQL Server and <code>FETCH FIRST 5 ROWS ONLY</code> in Oracle. Date functions differ too. Everything else you learned here works the same.</p>`,
    task: 'One row, three columns: <code>COUNT(*)</code>, <code>COUNT(to_account)</code> and <code>COUNT(DISTINCT to_account)</code> of <code>transactions</code>. Why are they different?',
    starter: 'SELECT COUNT(*), , \nFROM transactions;',
    expected: 'SELECT COUNT(*), COUNT(to_account), COUNT(DISTINCT to_account) FROM transactions;',
  },
];
