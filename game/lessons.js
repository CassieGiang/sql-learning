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
];
