// Informed baseline: reads the public tables in the observation and applies each case's rule.
const solvers = [
  (t) => t.transactions.filter((x) => x.type === 'withdrawal' && x.amount > 2000).map((x) => x.from_account),
  (t) => [t.transactions.filter((x) => x.type === 'transfer').sort((a, b) => b.amount - a.amount)[0].from_account],
  (t) => {
    const n = {};
    for (const x of t.transactions) if (x.type === 'deposit' && x.amount >= 9000 && x.amount < 10000) n[x.to_account] = (n[x.to_account] || 0) + 1;
    return Object.entries(n).sort((a, b) => b[1] - a[1]).map(([id]) => id);
  },
  (t) => {
    const s = {};
    for (const x of t.transactions) if (x.to_account && x.from_account) (s[x.to_account] ??= new Set()).add(x.from_account);
    return Object.entries(s).filter(([, v]) => v.size >= 6).map(([id]) => id);
  },
  (t) => {
    const minors = new Set(t.customers.filter((c) => c.birth_date > '2008-03-01').map((c) => c.customer_id));
    const accts = new Set(t.accounts.filter((a) => minors.has(a.customer_id)).map((a) => a.account_id));
    return t.transactions.filter((x) => x.type === 'transfer' && accts.has(x.from_account)).map((x) => x.from_account);
  },
  (t) => {
    const seen = new Set(t.logins.map((l) => l.account_id));
    return t.accounts.map((a) => a.account_id).filter((id) => !seen.has(id) && t.transactions.some((x) => x.from_account === id));
  },
];
export function chooseAction({ observation: o, legal }) {
  const can = new Set(legal.map(({ id }) => id));
  if (o.review) return 'next';
  for (const id of solvers[o.round](o.tables)) if (can.has('flag-' + id)) return 'flag-' + id;
  return 'wait';
}
