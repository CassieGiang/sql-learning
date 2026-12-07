// Ledger Audit browser shell: real SQLite (sql.js) over the seeded bank month from rules.js.
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const ALL_CASES = window.LEDGER_CASES;
  let track = 0;
  let CASES = ALL_CASES.slice(0, 6);
  let examMode = false;
  const kernel = window.GAKernel(window.GAME_RULES);
  const G = kernel.api;
  window.__GA__ = G;
  window.__GA_READY__ = false;

  const params = new URLSearchParams(location.search);
  let seed = (Number(params.get('seed')) >>> 0) || 1;
  let SQL = null;
  let db = null;
  let flow = 'ready';
  const drafts = {};
  let shownRound = -1;

  const SCHEMA = {
    customers: [['customer_id', 'TEXT PRIMARY KEY'], ['full_name', 'TEXT'], ['birth_date', 'TEXT'], ['city', 'TEXT'], ['customer_since', 'INTEGER']],
    accounts: [['account_id', 'TEXT PRIMARY KEY'], ['customer_id', 'TEXT'], ['account_type', 'TEXT'], ['opened', 'TEXT']],
    transactions: [['tx_id', 'INTEGER PRIMARY KEY'], ['type', 'TEXT'], ['from_account', 'TEXT'], ['to_account', 'TEXT'],
      ['counterparty', 'TEXT'], ['amount', 'REAL'], ['tx_time', 'TEXT']],
    logins: [['login_id', 'INTEGER PRIMARY KEY'], ['account_id', 'TEXT'], ['login_time', 'TEXT'], ['device', 'TEXT'], ['ip_country', 'TEXT']],
    regulator_export: [['tx_id', 'INTEGER PRIMARY KEY'], ['account_id', 'TEXT'], ['amount', 'REAL']],
  };
  const NOTES = {
    transactions: "type: 'deposit' | 'withdrawal' | 'card' | 'transfer'. Money leaves from_account and arrives in to_account. One side is NULL when the other party is outside the bank.",
    customers: "birth_date is 'YYYY-MM-DD' text",
    regulator_export: 'Nightly copy of every transfer sent to the regulator. Should match transactions (type = transfer) row for row.',
  };

  // ---------- database ----------
  function buildDb() {
    if (db) db.close();
    db = new SQL.Database();
    const S = kernel.S;
    let ddl = '';
    for (const [table, cols] of Object.entries(SCHEMA)) ddl += `CREATE TABLE ${table} (${cols.map((c) => c.join(' ')).join(', ')});\n`;
    db.run(ddl);
    db.run('BEGIN');
    for (const [table, cols] of Object.entries(SCHEMA)) {
      const names = cols.map((c) => c[0]);
      const stmt = db.prepare(`INSERT INTO ${table} (${names.join(',')}) VALUES (${names.map(() => '?').join(',')})`);
      for (const row of S.db[table]) stmt.run(names.map((n) => (row[n] === undefined ? null : row[n])));
      stmt.free();
    }
    db.run('COMMIT');
  }

  function renderSchema() {
    const list = $('#schema-list');
    list.innerHTML = '';
    for (const [table, cols] of Object.entries(SCHEMA)) {
      const count = kernel.S.db[table].length;
      const box = document.createElement('details');
      box.open = table === 'transactions';
      const head = document.createElement('summary');
      head.innerHTML = `<b class="tbl" data-table="${table}">${table}</b> <span class="muted">${count} rows</span>`;
      box.append(head);
      const ul = document.createElement('ul');
      for (const [name, type] of cols) {
        const li = document.createElement('li');
        li.innerHTML = `<span class="col" data-col="${name}">${name}</span> <span class="muted">${type.split(' ')[0]}</span>`;
        ul.append(li);
      }
      box.append(ul);
      if (NOTES[table]) { const p = document.createElement('p'); p.className = 'note'; p.textContent = NOTES[table]; box.append(p); }
      list.append(box);
    }
  }

  function insertAtCursor(text) {
    const ta = $('#sql');
    const { selectionStart: a, selectionEnd: b, value } = ta;
    ta.value = value.slice(0, a) + text + value.slice(b);
    ta.selectionStart = ta.selectionEnd = a + text.length;
    ta.focus();
  }

  // ---------- queries ----------
  const FRIENDLY = [
    [/no such column/i, 'That column doesn\'t exist in the tables you used. Check the column list on the left. With JOINs, prefix it with the table alias, e.g. a.account_id.'],
    [/no such table/i, 'That table doesn\'t exist. The tables are customers, accounts, transactions and logins.'],
    [/ambiguous column/i, 'Two joined tables both have a column with that name. Say which one you mean, e.g. a.account_id instead of account_id.'],
    [/misuse of aggregate/i, 'You used COUNT/SUM inside WHERE. Filter on aggregates with HAVING, after GROUP BY.'],
    [/syntax error/i, 'Check for commas between columns, single quotes around text (\'withdrawal\') and clause order: SELECT … FROM … JOIN … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT.'],
    [/incomplete input/i, 'The query ended early. Is a bracket or a quote left open?'],
  ];

  function runQuery() {
    const sql = $('#sql').value.trim();
    const out = $('#results');
    if (!sql) { out.innerHTML = '<p class="muted">Type a query first, e.g. <code>SELECT * FROM transactions LIMIT 10;</code></p>'; return null; }
    const t0 = performance.now();
    let res;
    try { res = db.exec(sql); } catch (e) {
      const msg = String(e.message || e);
      const tip = examMode && mode === 'cases' ? '' : (FRIENDLY.find(([re]) => re.test(msg)) || [null, ''])[1];
      if (/\bBEGIN\b/i.test(sql)) { try { db.exec('ROLLBACK'); } catch (x) { /* no open transaction */ } }
      out.innerHTML = `<p class="err">✕ ${esc(msg)}</p>${tip ? `<p class="tip">${esc(tip)}</p>` : ''}`;
      return { error: msg };
    }
    const ms = (performance.now() - t0).toFixed(1);
    if (!res.length) { out.innerHTML = `<p class="muted">Query ran in ${ms} ms and returned no rows.</p>`; return { columns: [], values: [] }; }
    const { columns, values } = res[res.length - 1];
    const shown = values.slice(0, 300);
    let html = `<p class="meta">${values.length} row${values.length === 1 ? '' : 's'} · ${ms} ms${values.length > 300 ? ' · showing first 300' : ''}</p>`;
    html += '<div class="grid"><table><thead><tr>' + columns.map((c) => `<th>${esc(c)}</th>`).join('') + '</tr></thead><tbody>';
    for (const row of shown) {
      html += '<tr>' + row.map((v) => {
        if (v === null) return '<td class="null">NULL</td>';
        const s = String(v);
        if (/^ACC-\d{4}$/.test(s)) return `<td><button type="button" class="acc" data-acc="${s}">${s}</button></td>`;
        return `<td class="${typeof v === 'number' ? 'num' : ''}">${esc(s)}</td>`;
      }).join('') + '</tr>';
    }
    out.innerHTML = html + '</tbody></table></div>';
    return { columns, values };
  }

  // ---------- flagging ----------
  function flag(raw) {
    let id = String(raw || '').trim().toUpperCase();
    if (/^\d{4}$/.test(id)) id = 'ACC-' + id;
    if (!/^ACC-\d{4}$/.test(id)) return toast('Enter an account ID like ACC-1007.', 'bad');
    const S = kernel.S;
    if (!S.db.accounts.some((a) => a.account_id === id)) return toast(`${id} isn't an account at this bank.`, 'bad');
    if (S.blamed.includes(id)) return toast(`You already flagged ${id} for this case.`, 'bad');
    const round = S.round;
    G.step('flag-' + id);
    const T = kernel.S;
    const c = CASES[round];
    if (T.notice === 'caseSolved') toast(`✓ ${id} confirmed. Case closed.`, 'good');
    else if (T.notice === 'trapFlagged') toast(`✕ ${plain(c.trap)}  (${T.left} attempt${T.left === 1 ? '' : 's'} left)`, 'bad', 9000);
    else if (T.notice === 'wrongFlag') toast(`✕ ${id} doesn't fit the lead. Check your query again. (${T.left} attempt${T.left === 1 ? '' : 's'} left)`, 'bad', 6000);
    else if (T.notice === 'caseMissed') toast('✕ Out of attempts on this case.', 'bad');
    $('#flag-input').value = '';
    render();
  }

  // ---------- view ----------
  function plain(html) { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; }
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  let toastTimer;
  function toast(text, kind = '', ms = 4000) {
    const n = $('#news');
    n.textContent = text;
    n.className = 'ga-toast show ' + kind;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { n.className = 'ga-toast'; }, ms);
  }

  function render() {
    const S = kernel.S;
    const status = G.status();
    const r = Math.min(S.round, CASES.length - 1);
    const pips = CASES.map((_, i) => {
      const res = S.results[i];
      return `<span class="pip ${res === 1 ? 'ok' : res === 0 ? 'no' : i === S.round ? 'now' : ''}" title="Case ${i + 1}"></span>`;
    }).join('');
    $('#stats').innerHTML = `<span class="track">${track ? 'Interview' : 'Basic'}${examMode ? ' · EXAM' : ''}</span><span>Case <b>${Math.min(S.round + 1, 6)}</b>/6</span><span class="pips">${pips}</span>` +
      `<span>Solved <b>${S.good}</b> · need <b>${S.target}</b></span><span>Attempts <b>${S.review ? '–' : S.left}</b></span>`;

    if (mode === 'tutorial') return;
    if (status === 'playing' && shownRound !== S.round) {
      if (shownRound >= 0) drafts[shownRound] = $('#sql').value;
      shownRound = S.round;
      const c = CASES[r];
      $('#case-tag').textContent = c.concept;
      $('#case-title').textContent = c.title;
      $('#case-brief').textContent = c.brief;
      $('#hint').hidden = true;
      $('#hint').innerHTML = '';
      $('#hint-btn').hidden = examMode;
      $('#hint-btn').textContent = 'Hint';
      $('#sql').value = drafts[S.round] ?? (S.round === 0 ? 'SELECT *\nFROM transactions\nLIMIT 20;' : `-- ${c.title}\n`);
      $('#results').innerHTML = '<p class="muted">Results appear here.</p>';
    }

    $('#review').hidden = !(status === 'playing' && S.review && flow === 'playing' && mode === 'cases');
    if (S.review && status === 'playing') {
      const c = CASES[S.round];
      const ok = S.verdict === 'solved';
      $('#review-title').textContent = ok ? `✓ Case ${S.round + 1} closed: ${S.answers[S.round]}` : `✕ Case ${S.round + 1} missed. It was ${S.answers[S.round]}`;
      $('#review-text').innerHTML = c.lesson;
      $('#review-sql').textContent = c.solution;
      $('#next-case').textContent = S.round === CASES.length - 1 ? 'Finish audit →' : 'Next case →';
    }

    if (status !== 'playing' && flow === 'playing') {
      flow = 'ended';
      document.documentElement.dataset.gaState = 'ended';
      const won = status === 'won';
      $('#end-title').textContent = won ? 'AUDIT PASSED' : 'AUDIT FAILED';
      $('#end-text').textContent = won
        ? `You caught ${S.good} of 6. The regulator is satisfied. Try a new month: the data and answers change every time.`
        : `You caught ${S.good} of 6 but needed ${S.target}. Open the missed cases' lessons, then try a fresh month of data.`;
      $('#switch-track').textContent = track ? 'Basic cases' : 'Try the interview cases →';
      $('#tally').innerHTML = CASES.map((c, i) => `<li class="${S.results[i] ? 'ok' : 'no'}">${S.results[i] ? '✓' : '✕'} ${esc(c.concept)}: ${esc(c.title)}</li>`).join('');
      $('#end').hidden = false;
    }
  }

  function startRun(newSeed, newTrack = track) {
    seed = newSeed >>> 0 || 1;
    track = newTrack;
    window.LEDGER_TRACK = track;
    CASES = ALL_CASES.slice(track * 6, track * 6 + 6);
    examMode = $('#exam').checked;
    try { const u = new URL(location.href); u.searchParams.set('seed', seed); history.replaceState(null, '', u); } catch (e) { /* file:// may refuse */ }
    G.reset(seed);
    buildDb();
    renderSchema();
    shownRound = -1;
    for (const k of Object.keys(drafts)) delete drafts[k];
    flow = 'playing';
    mode = 'cases';
    $('#lesson').hidden = true; $('#case').hidden = false; $('#flag').hidden = false;
    $('#mode-btn').hidden = false; $('#mode-btn').textContent = 'SQL tutorial';
    document.documentElement.dataset.gaState = 'playing';
    $('#ready').hidden = true;
    $('#end').hidden = true;
    render();
    $('#sql').focus();
  }

  // ---------- tutorial ----------
  const LESSONS = window.LEDGER_LESSONS;
  let mode = 'cases';
  let lessonIx = 0;
  const lessonDrafts = {};
  const doneKey = 'ledger-audit-tutorial-done';
  const done = (() => { try { return new Set(JSON.parse(localStorage.getItem(doneKey) || '[]')); } catch (e) { return new Set(); } })();
  const saveDone = () => { try { localStorage.setItem(doneKey, JSON.stringify([...done])); } catch (e) { /* storage may be unavailable */ } };

  const norm = (v) => (typeof v === 'number' ? String(Math.round(v * 100) / 100) : v === null ? '∅' : String(v));
  const rowKey = (row) => JSON.stringify(row.map(norm).sort());
  function sameAnswer(got, want, ordered, sql) {
    if (got.values.length !== want.values.length) return `Your query returned ${got.values.length} row${got.values.length === 1 ? '' : 's'}; the answer has ${want.values.length}.`;
    if (want.values.length && got.columns.length !== want.columns.length) return `You have ${got.columns.length} column${got.columns.length === 1 ? '' : 's'}; the answer has ${want.columns.length}${want.columns.length <= 4 ? ` (${want.columns.join(', ')})` : ''}.`;
    const a = got.values.map(rowKey);
    const b = want.values.map(rowKey);
    if (ordered && a.every((k, i) => k === b[i])) return '';
    const sa = [...a].sort(); const sb = [...b].sort();
    const same = sa.every((k, i) => k === sb[i]);
    if (ordered) return same && /order\s+by/i.test(sql) ? '' : same ? 'Right rows, wrong order. Add ORDER BY.' : 'Not quite the right rows. Check WHERE, ORDER BY and LIMIT.';
    return same ? '' : 'Same number of rows, but different values. Check your WHERE condition and columns.';
  }

  function checkLesson() {
    const got = runQuery();
    if (!got || got.error) return;
    const L = LESSONS[lessonIx];
    if (L.verify) {
      const ok = () => { const v = db.exec(L.verify); return v.length && v[0].values[0][0]; };
      if (!ok()) {
        let rolled = false;
        try { db.exec('ROLLBACK'); rolled = true; } catch (e) { /* nothing open */ }
        toast(rolled && ok() ? 'Not yet. Your transaction was still open (no ROLLBACK at the end), so the change was still live. I rolled it back for you. Add ROLLBACK; and run again.'
          : 'Not yet. The change was saved for real (no BEGIN … ROLLBACK around it). Press "Reset database" on the left, then try again.', 'bad', 10000);
        return;
      }
    }
    const res = db.exec(L.expected);
    const want = res.length ? res[res.length - 1] : { columns: [], values: [] };
    const problem = sameAnswer(got, want, L.ordered, $('#sql').value);
    if (problem) { toast('Not yet. ' + problem, 'bad', 7000); return; }
    done.add(lessonIx); saveDone();
    toast(lessonIx === LESSONS.length - 1 ? '✓ Correct! Tutorial complete. You are ready for the cases.' : '✓ Correct! Press Next for the next lesson.', 'good', 5000);
    showLesson(lessonIx);
  }

  function showLesson(i) {
    lessonDrafts[lessonIx] = $('#sql').value;
    const changed = i !== lessonIx || !$('#lesson-title').textContent;
    lessonIx = i;
    const L = LESSONS[i];
    const part = L.part || 1;
    const inPart = LESSONS.map((x, k) => [x, k]).filter(([x]) => (x.part || 1) === part);
    const marks = inPart.map(([, k]) => `<span class="pip ${done.has(k) ? 'ok' : ''} ${k === i ? 'now' : ''}"></span>`).join('');
    const partDone = inPart.filter(([, k]) => done.has(k)).length;
    $('#lesson-tag').textContent = `Part ${part} · Lesson ${i + 1}/${LESSONS.length} · ${L.topic}${done.has(i) ? ' · ✓ done' : ''}`;
    $('#lesson-title').textContent = L.title;
    $('#lesson-body').innerHTML = L.body;
    $('#lesson-task').innerHTML = `<p class="task-label">Your task</p><p>${L.task}</p>`;
    $('#lesson-prev').disabled = i === 0;
    const lastOfPart = i === LESSONS.length - 1 || (LESSONS[i + 1].part || 1) !== part;
    $('#lesson-next').textContent = lastOfPart ? (flow === 'playing' && track === part - 1 ? 'Back to the cases →' : `Start the ${part === 2 ? 'interview' : 'basic'} cases →`) : 'Next →';
    $('#stats').innerHTML = `<span>Tutorial part ${part}${part === 2 ? ': interview level' : ': basics'}</span><span class="pips">${marks}</span><span>${partDone}/${inPart.length} done</span>`;
    if (changed) {
      $('#sql').value = lessonDrafts[i] ?? L.starter;
      $('#results').innerHTML = '<p class="muted">Write your query above and press Run. Your answer is checked automatically.</p>';
    }
  }

  function enterTutorial(part = track + 1) {
    if (mode === 'tutorial') return;
    if (flow === 'playing' && shownRound >= 0) drafts[shownRound] = $('#sql').value;
    if (!db) { buildDb(); renderSchema(); }
    mode = 'tutorial';
    document.documentElement.dataset.mode = 'tutorial';
    $('#ready').hidden = true;
    $('#review').hidden = true;
    $('#case').hidden = true;
    $('#flag').hidden = true;
    $('#lesson').hidden = false;
    $('#mode-btn').hidden = flow !== 'playing';
    $('#mode-btn').textContent = 'Back to the cases';
    $('#lesson-title').textContent = '';
    const first = LESSONS.findIndex((x, k) => (x.part || 1) === part && !done.has(k));
    lessonIx = first >= 0 ? first : LESSONS.findIndex((x) => (x.part || 1) === part);
    showLesson(lessonIx);
    $('#sql').focus();
  }

  function leaveTutorial() {
    lessonDrafts[lessonIx] = $('#sql').value;
    const wanted = (LESSONS[lessonIx].part || 1) - 1;
    const restart = flow !== 'playing' || (finishing && wanted !== track);
    finishing = false;
    mode = 'cases';
    document.documentElement.dataset.mode = 'cases';
    $('#lesson').hidden = true;
    $('#case').hidden = false;
    $('#flag').hidden = false;
    $('#mode-btn').hidden = false;
    $('#mode-btn').textContent = 'SQL tutorial';
    if (restart) { startRun(flow === 'playing' ? seed + 1 : seed, wanted); return; }
    shownRound = -1;
    render();
  }

  let finishing = false;
  function run() { if (mode === 'tutorial') checkLesson(); else runQuery(); }

  // ---------- events ----------
  $('#run').addEventListener('click', run);
  $('#sql').addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
    else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); insertAtCursor('  '); }
  });
  $('#schema-list').addEventListener('click', (e) => {
    const t = e.target.closest('.tbl');
    const c = e.target.closest('.col');
    if (t) { e.preventDefault(); insertAtCursor(t.dataset.table); }
    if (c) insertAtCursor(c.dataset.col);
  });
  $('#results').addEventListener('click', (e) => {
    const b = e.target.closest('.acc');
    if (b) { $('#flag-input').value = b.dataset.acc; $('#flag-input').focus(); }
  });
  $('#flag').addEventListener('submit', (e) => { e.preventDefault(); if (flow === 'playing' && !kernel.S.review) flag($('#flag-input').value); });
  $('#hint-btn').addEventListener('click', () => {
    const c = CASES[kernel.S.round];
    const h = $('#hint');
    if (h.hidden) { h.innerHTML = c.hint; h.hidden = false; $('#hint-btn').textContent = 'Show a starter query'; }
    else {
      $('#sql').value = c.starter;
      $('#hint-btn').hidden = true;
      toast('Starter query loaded. Run it, read the rows, then adjust it.', '');
    }
  });
  $('#reset-db').addEventListener('click', () => { buildDb(); toast('Database restored to the original month.', 'good'); });
  $('#try-solution').addEventListener('click', () => {
    const S = kernel.S;
    $('#sql').value = CASES[S.round].solution;
    $('#review').hidden = true;
    runQuery();
    setTimeout(() => { if (kernel.S.review) $('#review').hidden = false; }, 4000);
  });
  $('#next-case').addEventListener('click', () => {
    G.step('next');
    render();
  });
  $('#start').addEventListener('click', () => startRun(seed, 0));
  $('#start-interview').addEventListener('click', () => startRun(seed, 1));
  $('#start-tutorial').addEventListener('click', () => enterTutorial(1));
  $('#start-tutorial2').addEventListener('click', () => enterTutorial(2));
  $('#switch-track').addEventListener('click', () => { if (track === 0) enterTutorialFromEnd(); else startRun(seed + 1, 0); });
  function enterTutorialFromEnd() {
    // Recommend part 2 of the tutorial before the interview cases, unless it is already done.
    const part2 = LESSONS.map((x, k) => [x, k]).filter(([x]) => x.part === 2);
    if (part2.every(([, k]) => done.has(k))) { startRun(seed + 1, 1); return; }
    $('#end').hidden = true;
    flow = 'ready';
    enterTutorial(2);
  }
  $('#mode-btn').addEventListener('click', () => (mode === 'tutorial' ? leaveTutorial() : enterTutorial()));
  $('#lesson-prev').addEventListener('click', () => { if (lessonIx > 0) showLesson(lessonIx - 1); });
  $('#lesson-next').addEventListener('click', () => {
    const part = LESSONS[lessonIx].part || 1;
    const lastOfPart = lessonIx === LESSONS.length - 1 || (LESSONS[lessonIx + 1].part || 1) !== part;
    if (!lastOfPart) showLesson(lessonIx + 1);
    else { finishing = true; leaveTutorial(); }
  });
  $('#lesson-show').addEventListener('click', () => {
    $('#sql').value = LESSONS[lessonIx].expected.replace(/ (FROM|WHERE|JOIN|GROUP BY|HAVING|ORDER BY|LIMIT) /g, '\n$1 ');
    toast('Here is one answer. Read it, then press Run to check it.', '', 5000);
  });
  $('#restart').addEventListener('click', () => startRun(seed + 1));
  $('#replay').addEventListener('click', () => startRun(seed));

  // ---------- boot ----------
  G.reset(seed);
  $('#ready-goal').innerHTML = `Pass the audit by solving <b>${kernel.S.target} of 6</b> cases. You get <b>${kernel.S.left} attempts</b> per case. Queries are free, so explore as much as you like.`;
  const wasm = Uint8Array.from(atob(window.SQL_WASM_BASE64), (c) => c.charCodeAt(0));
  window.initSqlJs({ wasmBinary: wasm }).then((lib) => {
    SQL = lib;
    for (const id of ['#start', '#start-interview', '#start-tutorial', '#start-tutorial2']) $(id).disabled = false;
    $('#loading').hidden = true;
    window.__GA_READY__ = true;
    document.documentElement.dataset.gaState = 'ready';
  }).catch((e) => {
    $('#start').textContent = 'SQL engine failed to load: ' + e.message;
  });
})();
