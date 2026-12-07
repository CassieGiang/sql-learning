// Ledger Audit rules. Pure and deterministic: the same seed builds the same bank month.
// The browser loads S.db into a real SQLite engine; the headless runner reads it from the observation.
(() => {
  const config = {
    cases: 6,
    browserTier: 1,
    attempts: [4, 3, 2],
    targets: [3, 4, 5],
    tracks: ['basic', 'interview'],
    family: 'investigation',
  };
  const wait = { id: 'wait', type: 'wait', idle: true };
  const next = { id: 'next', type: 'next' };
  const clone = (value) => JSON.parse(JSON.stringify(value));

  const FIRST = ['Jana', 'Tomas', 'Linh', 'Petr', 'Eva', 'Minh', 'Lucie', 'Jakub', 'Thao', 'Martin', 'Klara', 'Duc',
    'Tereza', 'Ondrej', 'Hana', 'Quang', 'Veronika', 'David', 'Mai', 'Filip', 'Adela', 'Huy', 'Barbora', 'Lukas',
    'Anh', 'Marek', 'Zuzana', 'Tuan', 'Simona', 'Pavel', 'Nikola', 'Hoa'];
  const LAST = ['Novak', 'Nguyen', 'Svoboda', 'Tran', 'Dvorak', 'Pham', 'Cerny', 'Le', 'Prochazka', 'Hoang', 'Kucera',
    'Vu', 'Vesely', 'Dang', 'Horak', 'Bui', 'Marek', 'Do', 'Pospisil', 'Ngo'];
  const CITIES = ['Prague', 'Brno', 'Ostrava', 'Plzen', 'Liberec', 'Olomouc'];
  const MERCHANTS = ['Grocer Lane', 'Metro Pass', 'Cafe Orbit', 'Book Nook', 'Petrol 24', 'Pharma Plus', 'Cinema Nova',
    'Home Depot CZ', 'Phone Shop', 'Bistro Pho', 'Sport Hub', 'Pet Corner'];
  const PAYEES = ['Landlord s.r.o.', 'Energy Co', 'Telco One', 'Insurance AG', 'Gym Club', 'School Fees', 'Car Lease',
    'Water Works', 'Online Store', 'Travel Agency'];
  const DEVICES = ['android', 'iphone', 'web'];

  function makeMonth(R) {
    const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
    const pick = (list) => list[Math.floor(R() * list.length)];
    const shuffle = (list) => {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
      return out;
    };
    const pad = (n) => String(n).padStart(2, '0');
    const cents = (whole) => Math.round((whole + ri(0, 99) / 100) * 100) / 100;
    const when = (day, h0 = 7, h1 = 22) => `2026-03-${pad(day ?? ri(1, 31))} ${pad(ri(h0, h1))}:${pad(ri(0, 59))}`;

    // Customers: 28 adults and 2 customers who are under 18 on 2026-03-01.
    const used = new Set();
    const customers = [];
    for (let i = 0; i < 30; i++) {
      let name;
      do name = pick(FIRST) + ' ' + pick(LAST); while (used.has(name));
      used.add(name);
      const minor = i >= 28;
      const year = minor ? ri(2008, 2010) : ri(1952, 2001);
      const month = minor && year === 2008 ? ri(4, 12) : ri(1, 12);
      customers.push({ customer_id: 'C' + (101 + i), full_name: name,
        birth_date: `${year}-${pad(month)}-${pad(ri(1, 28))}`, city: pick(CITIES), customer_since: ri(2012, 2025) });
    }
    // Accounts: one per customer plus four second accounts for adults.
    const accounts = customers.map((c, i) => ({ account_id: 'ACC-' + (1001 + i), customer_id: c.customer_id,
      account_type: i >= 28 ? 'student' : pick(['checking', 'checking', 'savings']), opened: `${ri(2012, 2025)}-${pad(ri(1, 12))}-01` }));
    for (let i = 0; i < 4; i++) {
      accounts.push({ account_id: 'ACC-' + (1031 + i), customer_id: customers[ri(0, 27)].customer_id,
        account_type: 'business', opened: `${ri(2016, 2025)}-${pad(ri(1, 12))}-01` });
    }
    const ids = accounts.map((a) => a.account_id);
    const pool = shuffle(ids.filter((_, i) => i < 28 || i >= 30));
    const [c1, c1d, c2, c3, c3d, big, c4, c4d, c6, dormant, c7, c7d, c8, c9, c9d, c10, c10d, c11, c11d, c12] = pool;
    const minorPick = ri(0, 1);
    const c5 = ids[28 + minorPick];
    const c5d = ids[29 - minorPick];
    const noise = pool.filter((id) => id !== c6 && id !== dormant);
    const receivers = noise.filter((id) => id !== c4 && id !== c4d);

    const tx = [];
    const add = (type, from, to, counterparty, amount, time) =>
      tx.push({ type, from_account: from, to_account: to, counterparty, amount, tx_time: time });

    // Everyday noise. Bounds are chosen so that only planted rows can answer a case.
    for (let i = 0; i < 80; i++) add('deposit', null, pick(noise), 'Salary / cash', cents(ri(50, 2999)), when());
    const atmDay = {};
    const c1dDay = ri(1, 31);
    for (let i = 0; i < 60; i++) {
      const acct = pick(noise);
      const day = ri(1, 31);
      const key = acct + '/' + day;
      if ((atmDay[key] || 0) >= 2 || (acct === c1d && day === c1dDay) || acct === c12) { i--; continue; }
      atmDay[key] = (atmDay[key] || 0) + 1;
      add('withdrawal', acct, null, 'ATM', ri(2, 80) * 10, when(day));
    }
    for (let i = 0; i < 120; i++) add('card', pick(noise), null, pick(MERCHANTS), cents(ri(3, 399)), when());
    for (let i = 0; i < 50; i++) add('transfer', pick(noise), null, pick(PAYEES), cents(ri(20, 4499)), when());
    const senders = {};
    for (let i = 0; i < 40; i++) {
      const from = pick(noise);
      let to;
      for (let k = 0; k < 50; k++) {
        to = pick(receivers);
        const set = senders[to] || (senders[to] = new Set());
        if (to !== from && (set.has(from) || set.size < 3)) { set.add(from); break; }
        to = null;
      }
      if (to) add('transfer', from, to, null, cents(ri(20, 1999)), when());
    }

    // Case 1: an ATM withdrawal above the 2,000 limit, plus one at exactly 2,000.
    add('withdrawal', c1, null, 'ATM', ri(24, 39) * 100, when(null, 0, 4));
    add('withdrawal', c1d, null, 'ATM', 2000, when(c1dDay));
    // Case 2: the largest transfer of the month.
    add('transfer', c2, null, 'Offshore Holdings Ltd', cents(ri(6000, 8800)), when());
    // Case 3: structuring just under 10,000, a weaker copy, and legitimate large deposits.
    shuffle([3, 7, 12, 16, 21, 26, 29]).slice(0, 4).forEach((d) => add('deposit', null, c3, 'Cash deposit', cents(ri(9000, 9999)), when(d)));
    [5, 18].forEach((d) => add('deposit', null, c3d, 'Cash deposit', cents(ri(9000, 9999)), when(d)));
    [2, 9, 15, 22, 28].forEach((d) => add('deposit', null, big, 'Property sale', cents(ri(10000, 20000)), when(d)));
    // Case 4: a mule fed by seven senders and a decoy fed six times by two senders.
    shuffle(noise.filter((id) => id !== c4 && id !== c4d)).slice(0, 7)
      .forEach((from) => add('transfer', from, c4, null, cents(ri(300, 2499)), when()));
    const pair = shuffle(noise.filter((id) => id !== c4 && id !== c4d)).slice(0, 2);
    for (let i = 0; i < 6; i++) add('transfer', pair[i % 2], c4d, null, cents(ri(100, 900)), when());
    // Case 5: two under-18 customers; only one sends money out.
    [4, 19].forEach((d) => add('deposit', null, c5, 'Pocket money', cents(ri(20, 300)), when(d)));
    add('transfer', c5, null, 'Crypto Exchange', cents(ri(400, 1500)), when());
    [6, 14, 25].forEach((d) => add('deposit', null, c5d, 'Pocket money', cents(ri(20, 300)), when(d)));
    // Case 6: transfers from an account that has never logged in, plus a dormant account.
    for (let i = 0; i < 3; i++) add('transfer', c6, null, pick(PAYEES), cents(ri(800, 3999)), when());

    // Interview 1: one card payment far above the average card payment, and a large-but-normal one.
    add('card', c7, null, 'Jewellery Royal', cents(ri(4500, 6000)), when());
    add('card', c7d, null, 'Home Depot CZ', cents(ri(1600, 1900)), when());
    // Interview 2: the runner-up transfer (largest is case 2's).
    add('transfer', c8, null, 'Shell Trading Co', cents(ri(5000, 5900)), when());
    // Interview 3: card testing, 4-5 tiny payments within a few minutes; decoy spreads them over a day.
    {
      const day = ri(1, 31); const h = ri(1, 4); let m = ri(0, 40);
      for (let i = 0, n = ri(4, 5); i < n; i++) { add('card', c9, null, pick(['Online Store', 'Phone Shop', 'Cafe Orbit']), cents(ri(1, 4)), `2026-03-${pad(day)} ${pad(h)}:${pad(m)}`); m += ri(1, 2); }
      const d2 = ri(1, 31);
      [8, 11, 15, 19].forEach((hh) => add('card', c9d, null, pick(['Metro Pass', 'Cafe Orbit']), cents(ri(1, 4)), `2026-03-${pad(d2)} ${pad(hh)}:${pad(ri(0, 59))}`));
    }
    // Interview 4: a payment posted twice (same account, amount, minute); decoy pays the same amount on two days.
    {
      const amt = cents(ri(40, 380)); const t = when(); const shop = pick(MERCHANTS);
      add('card', c10, null, shop, amt, t); add('card', c10, null, shop, amt, t);
      const sub = cents(ri(20, 60));
      add('card', c10d, null, 'Gym Club', sub, when(ri(1, 10))); add('card', c10d, null, 'Gym Club', sub, when(ri(20, 31)));
    }
    // Interview 6: three ATM withdrawals in one day, each within the limit, together above it.
    {
      const day = ri(1, 31);
      for (let i = 0; i < 3; i++) add('withdrawal', c12, null, 'ATM ' + pick(['Mustek', 'Andel', 'Florenc', 'Dejvicka']), ri(70, 90) * 10, when(day));
    }
    // Interview 5 needs at least two transfers to pick from.
    add('transfer', c11, null, pick(PAYEES), cents(ri(200, 3000)), when());
    add('transfer', c11d, null, pick(PAYEES), cents(ri(200, 3000)), when());

    const ordered = tx.sort((a, b) => (a.tx_time < b.tx_time ? -1 : a.tx_time > b.tx_time ? 1 : 0))
      .map((row, i) => ({ tx_id: 5001 + i, ...row }));
    // Interview 5: the nightly export of transfers to the regulator, with two defects.
    const transfers = ordered.filter((t) => t.type === 'transfer');
    const changed = transfers.filter((t) => t.from_account === c11).pop();
    const missing = transfers.filter((t) => t.from_account === c11d).pop();
    const regulator_export = transfers.filter((t) => t !== missing).map((t) => ({ tx_id: t.tx_id, account_id: t.from_account ?? t.to_account,
      amount: t === changed ? Math.round((t.amount + pick([-100, 100, 9, -9, 90])) * 100) / 100 : t.amount }));
    const logins = [];
    ids.filter((id) => id !== c6 && id !== dormant).forEach((id) => {
      const device = pick(DEVICES);
      for (let i = 0, n = ri(3, 10); i < n; i++) logins.push({ account_id: id, login_time: when(), device, ip_country: R() < .9 ? 'CZ' : pick(['SK', 'DE', 'AT', 'VN']) });
    });
    logins.sort((a, b) => (a.login_time < b.login_time ? -1 : 1));
    const loginRows = logins.map((row, i) => ({ login_id: 1 + i, ...row }));

    return {
      db: { customers, accounts, transactions: ordered, logins: loginRows, regulator_export },
      answers: [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12],
      traps: [c1d, big, big, c4d, c5d, dormant, c7d, c2, c9d, c10d, c11d, c1],
    };
  }

  // Headless view: SQL NULL becomes '' so every field has one declared type.
  const publicTables = (db) => Object.fromEntries(Object.entries(db).map(([k, rows]) =>
    [k, rows.map((r) => Object.fromEntries(Object.entries(r).map(([c, v]) => [c, v === null ? '' : v])))]));
  const ACTIONS = (S) => S.db.accounts.map((a) => ({ id: 'flag-' + a.account_id, type: 'flag', account: a.account_id }));

  function openCase(S) {
    Object.assign(S, { left: config.attempts[S.tier], blamed: [], review: false, verdict: '', hinted: false });
  }

  function start(S, random) {
    const month = makeMonth(random);
    const k = (S.track || 0) * config.cases;
    const T = { ...S, db: month.db, answers: month.answers.slice(k, k + config.cases), traps: month.traps.slice(k, k + config.cases),
      target: config.targets[S.tier], strikes: 0, results: [], gain: 0 };
    openCase(T);
    return T;
  }

  function closeCase(S, solved) {
    S.review = true;
    S.verdict = solved ? 'solved' : 'missed';
    S.results.push(solved ? 1 : 0);
    if (solved) S.good++; else S.bad++;
  }

  const status = (S) => S.round < config.cases ? 'playing' : S.good >= S.target ? 'won' : 'lost';

  const game = {
    config,
    status,
    init(seed, tools) { return start({ seed, track: (typeof window !== 'undefined' && window.LEDGER_TRACK) || 0, tier: config.browserTier, round: 0, good: 0, bad: 0, last: '', notice: '', events: [] }, tools.rand); },
    phase: (S) => (S.review ? 'review' : 'investigate'),
    progress: (S) => Math.max(0, Math.min(1, S.good / S.target)),
    actions(S) {
      if (S.review) return [next, wait];
      return [...ACTIONS(S).filter((a) => !S.blamed.includes(a.account)), wait];
    },
    tags(S, action) {
      if (action.type !== 'flag') return [];
      return [action.account === S.answers[S.round] ? 'K1:follow' : 'K1:violate'];
    },
    apply(S, a) {
      S.gain = 0;
      S.last = a.id;
      if (a.type === 'next') {
        S.round++;
        if (S.round < config.cases) openCase(S);
        S.notice = 'caseOpened';
      } else if (a.type === 'flag') {
        if (a.account === S.answers[S.round]) {
          closeCase(S, true);
          S.gain = 1;
          S.notice = 'caseSolved';
        } else {
          S.blamed.push(a.account);
          S.left--;
          S.strikes++;
          S.gain = -0.25;
          S.notice = a.account === S.traps[S.round] ? 'trapFlagged' : 'wrongFlag';
          if (S.left <= 0) { closeCase(S, false); S.notice = 'caseMissed'; }
        }
      } else S.notice = 'waited';
      S.ok = S.notice === 'caseSolved' || S.notice === 'caseOpened';
      S.events = [S.notice];
    },
    observe(S) {
      return { round: S.round, good: S.good, bad: S.bad, target: S.target, attempts: S.left,
        track: S.track || 0, strikes: S.strikes, review: S.review, verdict: S.verdict, flagged: [...S.blamed], tables: publicTables(S.db) };
    },
  };

  window.GAME_RULES = {
    ...game,
    env: {
      observe: game.observe,
      task({ difficulty, scenario }, random) { return { tier: [0, 1, 2][difficulty] ?? 1, track: scenario === 'interview' ? 1 : 0, offset: 1 + Math.floor(random() * 31) }; },
      setup(S, task) {
        let word = (S.seed ^ Math.imul(task.spec.offset, 2654435761)) >>> 0;
        const random = () => { word = (Math.imul(word, 1664525) + 1013904223) >>> 0; return word / 4294967296; };
        Object.assign(S, start({ seed: S.seed, track: task.spec.track || 0, tier: task.spec.tier, round: 0, good: 0, bad: 0, last: '', notice: '', events: [] }, random));
      },
      reward: (S) => (status(S) === 'lost' ? -1 : S.gain),
      verify(S) {
        const outcome = status(S);
        return { success: outcome === 'won', outcome, score: S.good,
          metrics: { completed: S.round, successful: S.good, failed: S.bad, target: S.target, strikes: S.strikes } };
      },
      counterfactual(S) { return [{ ...clone(S), _rng: S._rng ^ 311 }]; },
    },
  };
})();
