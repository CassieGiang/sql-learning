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
  (t) => {
    const cards = t.transactions.filter((x) => x.type === 'card');
    const avg = cards.reduce((a, x) => a + x.amount, 0) / cards.length;
    return cards.filter((x) => x.amount > 10 * avg).map((x) => x.from_account);
  },
  (t) => {
    const amounts = [...new Set(t.transactions.filter((x) => x.type === 'transfer').map((x) => x.amount))].sort((a, b) => b - a);
    return t.transactions.filter((x) => x.type === 'transfer' && x.amount === amounts[1]).map((x) => x.from_account);
  },
  (t) => {
    const by = {};
    for (const x of t.transactions) if (x.type === 'card') (by[x.from_account] ??= []).push(Date.parse(x.tx_time.replace(' ', 'T') + 'Z'));
    return Object.entries(by).filter(([, ts]) => { ts.sort((a, b) => a - b); return ts.some((v, k) => k >= 3 && v - ts[k - 3] <= 600000); }).map(([id]) => id);
  },
  (t) => {
    const seen = new Map();
    for (const x of t.transactions) { const key = [x.from_account, x.amount, x.counterparty, x.tx_time].join('|'); seen.set(key, (seen.get(key) || 0) + 1); }
    return [...seen].filter(([k, c]) => c > 1 && k.split('|')[0]).map(([k]) => k.split('|')[0]);
  },
  (t) => {
    const core = new Map(t.transactions.map((x) => [x.tx_id, x]));
    return t.regulator_export.filter((e) => core.has(e.tx_id) && core.get(e.tx_id).amount !== e.amount).map((e) => core.get(e.tx_id).from_account);
  },
  (t) => {
    const day = {};
    for (const x of t.transactions) if (x.type === 'withdrawal' && x.amount <= 2000) { const k = x.from_account + '|' + x.tx_time.slice(0, 10); day[k] = (day[k] || 0) + x.amount; }
    return Object.entries(day).filter(([, v]) => v > 2000).map(([k]) => k.split('|')[0]);
  },
];
export function chooseAction({ observation: o, legal }) {
  const can = new Set(legal.map(({ id }) => id));
  if (o.review) return 'next';
  for (const id of solvers[(o.track || 0) * 6 + o.round](o.tables)) if (can.has('flag-' + id)) return 'flag-' + id;
  return 'wait';
}
