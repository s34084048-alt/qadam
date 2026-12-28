// The structures course: one structure, every subject, three forms. Data: grammar/ (tools/build_grammar.py).
const SJ = ['I', 'you', 'he', 'she', 'it', 'we', 'they'], SJFA = ['من', 'تو', 'او (مرد)', 'او (زن)', 'آن', 'ما', 'آن‌ها'];
const structList = lv => `<section class="g">${GRAMMAR.filter(g => g.lv === lv).map(g => { const n = S.done['g/' + g.id] || 0; return `<a class="row" href="#/g/${g.id}"><span class="rtxt"><b lang="en" dir="ltr">${esc(g.en)}</b><span class="rfa">${esc(g.fa)}</span></span>
  <span class="stars" aria-label="${n ? fa(n) + ' ستاره از ۳' : 'هنوز شروع نشده'}">${[1, 2, 3].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span></a>`; }).join('')}</section>`;
const fetchG = id => (GX[id] ? Promise.resolve(GX[id]) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = `grammar/${id}.js`; s.onload = () => ok(GX[id]); s.onerror = () => { s.remove(); no(); }; document.head.append(s); }));

// a structure's sentences and their sound; fails when they cannot be loaded
async function openG(id, alive) {
  const g = GRAMMAR.find(x => x.id === id), d = await fetchG(id);
  // item: k phrase, f form, s subject (-1: none), en, fa, bad options, pronunciation, n place in its pack
  const seen = {}, X = d.x.map(([k, f, s, en, m, bad, pr]) => ({k, f, s, en, fa: m, bad, pr, n: seen[k] = (seen[k] ?? -1) + 1})), size = k => seen[k] + 1;
  return {g, X, d, alive, size, hear: async (x, slow) => {
    const u = await Promise.race([unpack(d.p[x.k], size(x.k), 'grammar/audio/'), wait(7000)]); if (!alive()) return;
    return u ? playUrl(u[x.n], {rate: slow ? SLOW : 1}) : read(x.en, slow);
  }};
}
const gOnce = (L, x) => { let first = true; return ok => { if (first) { first = false; gMark(L.g.id, x.f, ok); } }; }; // the first try decides when it comes back
async function structure(id) {
  const me = ++run, alive = () => me === run, g = GRAMMAR.find(x => x.id === id);
  if (S.lv !== g.lv || S.tab !== 'g') { S.lv = g.lv; S.tab = 'g'; save(); }
  shell(esc(g.fa), 0, 6); let L;
  try { L = await openG(id, alive); } catch (e) { if (alive()) { $('#body').innerHTML = '<div class="card ask"><p>این درس باز نشد. اینترنت را چک کن.</p><button class="btn main" id="re">دوباره</button></div>'; $('#re').onclick = () => structure(id); } return; }
  if (!alive()) return;
  L.d.p.forEach((_, k) => location.protocol !== 'file:' && unpack(L.d.p[k], L.size(k), 'grammar/audio/'));
  tally = {right: 0, all: 0};
  const steps = [['ببین: ' + esc(g.fa), gSee], ['شکل درست را پیدا کن', gPick], ['جمله را بچین', gBuild], ['عوضش کن', gTurn], ['چه شنیدی؟', gHear], ['بگو', gSay]];
  for (let i = 0; i < steps.length; i++) {
    shell(steps[i][0], i, steps.length); await new Promise(next => steps[i][1](L, next)); if (!alive()) return;
  }
  const acc = tally.all ? tally.right / tally.all : 1, stars = acc >= .9 ? 3 : acc >= .7 ? 2 : 1, key = 'g/' + id;
  S.done[key] = Math.max(S.done[key] || 0, stars); did('les'); overNow();
  const n = after(key);
  root.innerHTML = `<div class="end"><span class="stars big" aria-label="${fa(stars)} ستاره از ۳">${[1, 2, 3].map(k => `<i class="${k <= stars ? 'on' : ''}"></i>`).join('')}</span>
    <h1>${esc(g.fa)}</h1><p class="one-line" lang="en" dir="ltr">${esc(g.en)}</p><p>${fa(Math.round(acc * 100))}٪ جواب‌ها در اولین تلاش درست بود.</p>
    ${n ? `<a class="btn main" href="#/${n.id}">${n.g ? `قاعده‌ی بعدی: ${esc(n.g.fa)}` : 'حالا با همین قاعده جمله بساز'}</a>` : ''}<button class="btn" id="ag">یک دور دیگر با جمله‌های دیگر</button><a class="btn" href="#/">فهرست ساختارها</a></div>`;
  $('#ag').onclick = () => structure(id);
}
// n items in which subjects, forms and phrases take turns, so no pronoun is left out
function deal(L, n) {
  const out = [], subj = L.g.subj.length ? L.g.subj.map(s => SJ.indexOf(s)) : [-1]; let s = [], f = [], k = [];
  while (out.length < n) {
    if (!s.length) s = mix(subj); if (!f.length) f = mix([0, 1, 2]); if (!k.length) k = mix(L.d.p.map((_, i) => i));
    const a = [k.pop(), f.pop(), s.pop()], x = L.X.find(x => x.k === a[0] && x.f === a[1] && x.s === a[2]); if (x && !out.includes(x)) out.push(x);
  }
  return out;
}
// subject on yellow, and the words that a wrong form would get wrong underlined
function paint(x) {
  const bad = new Set(x.bad[0].toLowerCase().split(' ')), sj = SJ[x.s] && SJ[x.s].toLowerCase(); let done = false;
  return x.en.split(' ').map(w => {
    const m = sj && !done && new RegExp(`^(${sj})\\b(.*)$`, 'i').exec(w);
    if (m) { done = true; const tail = /^['’]/.test(m[2]) ? `<span class="vb">${esc(m[2])}</span>` : esc(m[2]); return `<span class="sj">${m[1]}</span>${tail}`; }
    return bad.has(w.toLowerCase()) ? esc(w) : `<span class="vb">${esc(w)}</span>`;
  }).join(' ');
}
const who = (L, x) => `<span class="who"><span class="turn">${L.g.labels[x.f]}</span>${x.s >= 0 ? `<span class="chip" lang="en">${SJ[x.s]}</span>` : ''}</span>`;

// 1. the whole table: every subject in one form; tap a line to hear it
function gSee(L0, next) { screen(() => {
  const L = {...L0, alive: stay(L0.alive)};
  let k = 0, f = 0, auto = 0, slowly = false, again = false; const heard = new Set();
  const rows = () => L.X.filter(x => x.k === k && x.f === f), list = () => (L.g.subj.length ? rows() : L.X.filter(x => x.f === f));
  $('#body').innerHTML = `<p class="rule">${esc(L.g.rule)}</p><div class="forms" role="group" aria-label="شکل جمله">${L.g.labels.map((t, i) => `<button class="chip" data-f="${i}">${t}</button>`).join('')}</div>
    <div class="card stick"><div id="now" aria-live="polite"></div><div class="ctl"><button class="ic" id="pl" aria-label="پخش">${I.play}</button><button class="chip" id="sl">${I.slow} آهسته</button><button class="chip" id="au" aria-pressed="false">${I.go} همه</button>${L.g.subj.length ? `<button class="chip" id="ex">${I.mix} مثال دیگر</button>` : ''}<span id="wyc"></span></div></div><div class="grid"></div>`;
  foot('<button class="btn main soft" id="go">برو سراغ تمرین</button>');
  let cur;
  const off = () => { auto = 0; slowly = false; $$('#au,#sl').forEach(b => b.setAttribute('aria-pressed', 'false')); };
  function show(x, slow, quiet) {
    cur = x; if (!quiet) heard.add(x); inStep(Math.min(1, heard.size / 7)); $('#go').classList.toggle('soft', heard.size < 7);
    $('#now').innerHTML = `<p class="one-line" lang="en" dir="ltr">${paint(x)}</p>${pron(x.pr)}<p class="fa">${esc(x.fa)}</p>`; tappable($('#now .one-line')); $('#wyc').innerHTML = Why.chip(x.en, x.fa);
    $$('.grid button').forEach((b, i) => { const y = list()[i]; b.classList.toggle('on', y === x); b.classList.toggle('seen', heard.has(y)); });
    return quiet ? null : L.hear(x, slow);
  }
  function draw() {
    $$('[data-f]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === f));
    $('.grid').innerHTML = list().map((x, i) => `<button data-i="${i}" lang="en"><span>${paint(x)}</span></button>`).join('');
    $$('.grid button').forEach(b => { b.onclick = () => { off(); show(list()[+b.dataset.i]); }; }); show(list()[0], false, true);
  }
  $$('[data-f]').forEach(b => { b.onclick = () => { off(); hush(); f = +b.dataset.f; draw(); }; });
  $('#pl').onclick = () => { off(); show(cur); }; $('#sl').onclick = e => {
    if (!auto) return lit(e.currentTarget, () => show(cur, true));
    slowly = !slowly; e.currentTarget.setAttribute('aria-pressed', slowly); again = true; hush();
  };
  if ($('#ex')) $('#ex').onclick = () => { off(); hush(); k = (k + 1) % L.d.p.length; draw(); };
  $('#au').onclick = async () => {
    if (auto) { off(); hush(); return; } const me = auto = Math.random(); $('#au').setAttribute('aria-pressed', 'true');
    for (const x of list()) { do { again = false; await show(x, slowly); } while (again && auto === me && L.alive()); if (auto !== me || !L.alive()) return; await wait(700); if (auto !== me || !L.alive()) return; } off();
  };
  $('#go').onclick = () => { auto = 0; hush(); forward(next); };
  draw();
}); }
// options under a card; the first try counts
function pickOne(head, opts, goal, after) { // opts: texts
  $('#body').innerHTML = `<div class="card ask">${head}</div><div class="opts one gap" dir="ltr">${opts.map((t, i) => `<button class="piece" data-k="${i}" lang="en">${esc(t)}</button>`).join('')}</div>`;
  foot('<p class="msg" role="status"></p>'); let first = true;
  $$('.opts .piece').forEach(b => { b.onclick = () => {
    const ok = opts[+b.dataset.k] === goal; if (first) { count(ok); first = false; }
    if (!ok) { b.classList.add('no'); b.disabled = true; $('.msg').textContent = 'این شکل درست نیست. یکی دیگر را امتحان کن.'; after(false, b); return; }
    $$('.opts .piece').forEach(x => { x.disabled = true; }); b.classList.add('yes'); $('.msg').textContent = 'درست'; after(true, b);
  }; });
}
function loop(L, next, n, one) { // n items, one after another; a missed one comes back once
  const queue = deal(L, n), again = new Set(); let ok = 0;
  (function round() {
    if (!L.alive()) return; if (!queue.length) return next();
    const x = queue.shift(), k = ok;
    screen(() => { const here = stay(L.alive); let missed = false;
    one(x, () => { missed = true; }, async () => {
      if (!REPLAY) { if (missed && !again.has(x)) { again.add(x); queue.push(x); } else inStep(++ok / n); }
      await L.hear(x); await wait(550); if (here()) forward(round);
    }, k); });
  })();
}
// 2. Persian -> the right form among typical mistakes
function gPick(L, next) {
  loop(L, next, 8, (x, miss, done) => { const mark = gOnce(L, x); pickOne(`${who(L, x)}<p class="fa">${esc(x.fa)}</p>`, mix([x.en, ...x.bad]), x.en, ok => { mark(ok); if (ok) done(); else miss(); }); });
}
function gTiles(L, x, head, miss, done) {
  const s = SJ[x.s], m = s && new RegExp(`(^|\\s)(${s})(?=\\s)`, 'i').exec(x.en), at = m ? m.index + m[1].length : -1;
  const strip = w => w.replace(/[.?!]$/, ''), own = x.en.split(' ').map(w => strip(w).toLowerCase()); // one or two tempting wrong words
  const extra = [...new Set(x.bad.flatMap(b => b.split(' ').map(strip)))].filter(w => /[a-z]/i.test(w) && !own.includes(w.toLowerCase())).slice(0, 2);
  tiles(m ? x.en.slice(0, at) + '___' + x.en.slice(at + s.length) : x.en, m ? x.en.substr(at, s.length) : '', head, ok => { gMark(L.g.id, x.f, ok); count(ok); if (!ok) miss(); }, done, extra);
}
// 3. build it
function gBuild(L, next) { loop(L, next, 6, (x, miss, done) => gTiles(L, x, `${who(L, x)}<p class="fa">${esc(x.fa)}</p>`, miss, done)); }
// 4. from one sentence to another: a new subject or a new form
function gTurn(L, next) {
  loop(L, next, 8, (x, miss, done, n) => {
    const near = x.s < 0 ? [] : L.X.filter(y => y.k === x.k && (n % 2 ? y.s === x.s && y.f !== x.f : y.f === x.f && y.s !== x.s && (y.s === 4) === (x.s === 4)));
    const from = mix(near)[0] || (x.s >= 0 && mix(L.X.filter(y => y.k === x.k && y.s === x.s && y.f !== x.f))[0]);
    const task = !from ? L.g.labels[x.f] : from.s !== x.s ? `حالا با <b lang="en">${SJ[x.s]}</b> بگو` : `بکن: ${L.g.labels[x.f]}`;
    const head = `<span class="turn">${task}</span>${from ? `<p class="one-line" lang="en" dir="ltr">${paint(from)}</p>` : ''}<p class="fa sm">${esc(x.fa)}</p>`;
    const mark = gOnce(L, x); if (n % 4 < 2) gTiles(L, x, head, miss, done); else pickOne(head, mix([x.en, ...x.bad, ...(from ? [from.en] : [])]), x.en, ok => { mark(ok); if (ok) done(); else miss(); });
  });
}
// 5. tell close sentences apart by ear: he's / she's, can / can't
function gHear(L, next) {
  loop(L, next, 7, (x, miss, done) => {
    const pool = mix(L.X.filter(y => y !== x && y.k === x.k && (x.s < 0 || y.s === x.s || y.f === x.f))).slice(0, 3);
    pickOne(`<button class="ring go" id="rg" aria-label="دوباره بشنو">${I.play}</button><p class="tip">گوش کن و همان جمله را بزن.</p>`, mix([x, ...pool]).map(y => y.en), x.en, ok => (ok ? done() : miss()));
    $('#rg').onclick = () => L.hear(x); L.hear(x);
  });
}
// 6. say it
function gSay(L, next) {
  const queue = deal(L, 4); let n = 0;
  (function round() {
    if (!L.alive()) return; if (!queue.length) return next();
    const x = queue.shift(); screen(() => { $('#body').innerHTML = `<div class="card ask">${who(L, x)}<p class="fa">${esc(x.fa)}</p><div id="d"></div></div>`;
    foot('<button class="btn main soft" id="go">فعلاً رد شو</button>'); const go = $('#go');
    go.onclick = () => { Speech.cancel(); hush(); if (!REPLAY) inStep(++n / 4); forward(round); };
    device($('#d'), x.en, {model: slow => L.hear(x, slow), onScore: s => { go.textContent = s != null && s < 70 ? 'بعدی (یا یک بار دیگر بگو)' : 'بعدی'; go.classList.toggle('soft', s != null && s < 70); }}); L.hear(x); });
  })();
}
