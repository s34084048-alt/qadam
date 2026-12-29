// What the learner remembers: when a sentence, word or structure comes back, today's practice, the day's three steps, backup.
// An entry is [step, due, passed]: passed counts right answers given on or after the due day. Entries from before 1.3 have no third value.
const DAY = 864e5, GAPS = [0, 1, 3, 7, 16, 40]; // days until the next review, by step
const inDays = (now, n) => { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return +d; }; // from the start of a day, so evening and morning learners both get it back
function step(old, right, now = Date.now()) {
  if (!right) return [0, now, 0];
  if (!old) return [1, inDays(now, 1), 0];
  if (old[1] > now) return old; // right again before its time proves nothing
  const real = old.length > 2, b = Math.min(5, (real ? old[0] : Math.min(1, old[0])) + 1); // the old steps grew several times a day
  return [b, inDays(now, GAPS[b]), old[0] ? (old[2] || 0) + 1 : 0];
}
function remember(f, i, right) { if (REPLAY) return; const k = f.id + '-' + i; S.box[k] = step(S.box[k], right); save(); }
function gMark(id, form, right) { if (REPLAY) return; const g = S.gr = S.gr || {}, k = id + '|' + form; g[k] = step(g[k], right); save(); }

// Everything that is due, the longest overdue first. t: s sentence, w word, g structure; b: its step
function dueAll(now = Date.now()) {
  const out = [], add = (box, make) => Object.keys(box || {}).forEach(k => { const e = box[k], x = e[1] <= now && make(k); if (x) out.push({...x, b: e.length > 2 ? e[0] : Math.min(1, e[0]), due: e[1]}); });
  add(S.box, k => { const c = k.lastIndexOf('-'), f = BY[k.slice(0, c)], i = +k.slice(c + 1); return f && f.s[i] && {t: 's', f, i}; });
  add(S.vb, k => WORDSOF[k] && {t: 'w', w: WORDSOF[k]});
  add(S.rp, k => { const r = rFind(k); return r && {t: 'r', r}; });
  add(S.gr, k => { const [id, form] = k.split('|'); return GRAMMAR.some(g => g.id === id) && {t: 'g', id, form: +form}; });
  return mix(out).sort((a, b) => a.due - b.due);
}
function progress() { // new: not yet passed on a later day; learning: once; lasting: twice or more
  const n = [0, 0, 0];
  [S.box, S.vb, S.gr, S.rp].forEach(box => Object.values(box || {}).forEach(e => { n[e.length > 2 ? Math.min(2, e[2]) : e[0] > 1 ? 1 : 0]++; }));
  return n;
}

/* ---------- today's practice ---------- */
// One question. Early steps: recognise it. From step 2: build or write it from memory. Resolves false when it cannot be shown.
function ask(x, alive) {
  return new Promise(async next => {
    const done = () => next(true), hard = x.b >= 2;
    if (x.t === 's') {
      if (!hard) return rounds([[x.f, x.i]], done, alive, true);
      if (speakable(x.f, x.i)) return produce(x.f, x.i, {}, () => done(), alive); // a sentence that is well on its way is said from memory
      return screen(() => { const here = stay(alive); tiles(x.f.en, x.f.s[x.i][0], img(x.f.s[x.i][2], 'mid') + railFa(x.f, x.i), ok => { remember(x.f, x.i, ok); count(ok); }, async () => { await clip(x.f, x.i); await wait(500); if (here()) forward(done); }); });
    }
    if (x.t === 'w') return hard ? vType(x.w[0], done, alive, x.w[1]) : vRounds([[...x.w, Math.random() < .5 ? 'hear' : 'gap']], done, alive, true);
    if (x.t === 'r') { const [u, k] = x.r; return hard && u.p[k][0].split(' ').length > 2 ? screen(() => { const here = stay(alive); rTiles(u, k, () => {}, async () => { await rSay(u, k, here, true); await wait(500); if (here()) forward(done); }); }) : rHear([[u, k]], done, alive, true); }
    let L; try { L = await openG(x.id, alive); } catch (e) { return next(false); } // offline and never opened
    if (!alive()) return;
    const y = mix(L.X.filter(y => y.f === x.form))[0]; if (!y) return next(false);
    screen(() => { const here = stay(alive);
    const head = `${who(L, y)}<p class="fa">${esc(y.fa)}</p>`, end = async () => { await L.hear(y); await wait(500); if (here()) forward(done); };
    if (hard) gTiles(L, y, head, () => {}, end); else { const mark = gOnce(L, y); pickOne(head, mix([y.en, ...y.bad]), y.en, ok => { mark(ok); if (ok) end(); }); } });
  });
}
async function todayRun() {
  const me = ++run, alive = () => me === run, q = dueAll().slice(0, 20); let all = q.length, n = 0;
  if (all) {
    tally = {right: 0, all: 0}; shell('مرور خوانده‌ها', 0, 1);
    while (q.length) {
      const x = q.shift(), was = {...tally}, shown = await ask(x, alive); if (!alive()) return;
      if (!shown) { all--; continue; }
      const right = tally.right > was.right; if (x.again) tally = was; // only the first try counts
      if (!right && !x.again) q.push({...x, b: 0, again: true}); else inStep(++n / all);
    }
  }
  if (all) did('rev'); overNow();
  const left = dueAll().length, nx = steps().find(s => !s.ok && s.k !== 'rev');
  root.innerHTML = `<div class="end"><h1>${all ? 'مرور تمام شد' : 'الان چیزی برای مرور نیست'}</h1><p>${all ? `${fa(tally.right)} از ${fa(tally.all)} مورد در اولین تلاش درست بود. درست‌ها دیرتر و غلط‌ها زودتر برمی‌گردند.` : 'هر چه در درس‌ها تمرین کنی، از فردا اینجا برمی‌گردد.'}</p>
    ${nx ? `<a class="btn main" href="#/${nx.href}">قدم بعدی: ${nx.name}</a>` : ''}${left && all ? `<button class="btn ${nx ? '' : 'main'}" id="ag">${fa(Math.min(20, left))} مورد دیگر</button>` : ''}<a class="btn" href="#/">صفحه‌ی اول</a></div>`;
  if ($('#ag')) $('#ag').onclick = todayRun;
}

/* ---------- the day's three steps ---------- */
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const doneToday = k => !!(S.day && S.day.d === dayKey() && S.day[k]);
function did(k) { if (!S.day || S.day.d !== dayKey()) S.day = {d: dayKey()}; S.day[k] = (S.day[k] || 0) + 1; save(); } // rev, les, out
const nextFrame = () => { const list = FRAMES.filter(f => f.lv === S.lv); return (S.at && list.find(f => f.id === S.at.id)) || list.find(f => !S.done[f.id]) || list[0]; };
function steps() {
  const d = dueAll().length, f = nextUp(), half = S.at && S.at.id === f.id, talk = new Date().getDate() % 2, out = [];
  out.push({k: 'les', href: f.id, name: doneToday('les') ? 'درس' : half ? 'ادامه‌ی درس نیمه‌کاره' : f.g ? 'یک قاعده‌ی تازه' : 'یک درس تازه', sub: doneToday('les') ? 'انجام شد' : `<span lang="en" dir="ltr">${esc((f.g || f.f).en.replace(/___\.?/, '…'))}</span>`, ok: doneToday('les')});
  if (d || doneToday('rev')) out.push({k: 'rev', href: 'review', name: 'مرور خوانده‌ها', sub: doneToday('rev') ? 'انجام شد' : `${fa(Math.min(20, d))} مورد از درس‌هایی که خوانده‌ای`, ok: doneToday('rev')});
  out.push({k: 'out', href: talk ? 'talk' : 'lib', name: talk ? 'یک گفت‌وگو' : 'یک داستان یا پادکست', sub: doneToday('out') ? 'انجام شد' : talk ? 'با اِما یا جک حرف بزن' : 'گوش کن و جمله‌ها را تکرار کن', ok: doneToday('out')});
  return out;
}
function todayCard() {
  const s = steps(), nx = s.find(x => !x.ok), p = progress();
  return `<section class="card today" aria-label="امروز"><h2>${nx ? 'امروز' : 'کار امروز تمام شد'}<small>${fa(s.filter(x => x.ok).length)} از ${fa(s.length)}</small></h2>
    <ol>${s.map(x => `<li><a href="#/${x.href}" class="${x.ok ? 'ok' : x === nx ? 'now' : ''}"><i>${x.ok ? I.ok : ''}</i><span><b>${x.name}</b><small>${x.sub}</small></span></a></li>`).join('')}</ol>
    ${p[0] + p[1] + p[2] ? `<p class="keepn"><span><b>${fa(p[0])}</b> تازه</span><span><b>${fa(p[1])}</b> در حال یادگیری</span><span><b>${fa(p[2])}</b> ماندگار</span></p>` : ''}</section>`;
}

/* ---------- backup ---------- */
const MARK = 'OLGOO1:';
const pack = () => MARK + btoa(unescape(encodeURIComponent(JSON.stringify({at: Date.now(), s: S}))));
// A backup is a file from outside: everything in it is checked before it may replace the saved progress. Returns null when it is not usable.
function unpackSaved(text) {
  let o; try { const m = /OLGOO1:([A-Za-z0-9+/=\s]+)/.exec(text); o = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s+/g, ''))))); } catch (e) { return null; }
  const obj = x => !!x && typeof x === 'object' && !Array.isArray(x), num = Number.isFinite;
  if (!obj(o) || !num(o.at) || !obj(o.s)) return null; const s = o.s;
  const plainOnly = (x, d = 0) => d < 6 && (x === null || typeof x === 'boolean' || num(x) || (typeof x === 'string' && x.length < 200 && !/[<>&"]/.test(x)) || (typeof x === 'object' && Object.keys(x).every(k => k !== '__proto__' && !/[<>&"]/.test(k) && plainOnly(x[k], d + 1))));
  const {wr, ...rest} = s; if (!plainOnly(rest)) return null; // wr: the learner's own texts, always escaped when shown
  if (wr !== undefined && !(obj(wr) && Object.values(wr).every(t => typeof t === 'string' && t.length <= 3000))) return null;
  const all = (k, ok) => s[k] === undefined || (obj(s[k]) && Object.values(s[k]).every(ok));
  const entry = e => Array.isArray(e) && (e.length === 2 || e.length === 3) && e.every(num) && e[0] >= 0 && e[0] <= 5;
  if (!obj(s.done) || !obj(s.box) || !['box', 'vb', 'gr', 'rp'].every(k => all(k, entry)) || !['done', 'rd', 'tk', 'rl'].every(k => all(k, num)) || !['lt', 'say', 'lib'].every(k => all(k, obj))) return null;
  if (!['lt', 'say'].every(k => all(k, x => (x.best === undefined || num(x.best)) && (x.had === undefined || Array.isArray(x.had)) && (x.weak === undefined || Array.isArray(x.weak))))) return null;
  if (!all('tm', x => num(x) && x >= 0) || !all('bk', x => Array.isArray(x) && x.length === 2 && x.every(num) && x[1] > 0 && x[0] >= 0 && x[0] <= x[1])) return null;
  if (s.prof !== undefined) { if (!obj(s.prof)) return null; const p = s.prof; s.prof = {name: Profile.clean(p.name), face: Profile.FACES.includes(p.face) ? p.face : Profile.FACES[0], goal: AIMS.some(a => a[0] === p.goal) ? p.goal : '', mins: [5, 10, 15, 20].includes(p.mins) ? p.mins : 10}; }
  if (!LEVELS.some(l => l.id === s.lv)) s.lv = 'A1';
  if (!obj(s.day)) delete s.day;
  const a = s.at, f = obj(a) && BY[a.id];
  if (!(f && (a.k === undefined ? num(a.i) && a.i > 0 && a.i < OLDSTEPS.length : typeof a.k === 'string') && obj(a.t) && num(a.t.right) && num(a.t.all) && Array.isArray(a.fast) && a.fast.every(i => f.s[i]))) delete s.at;
  return o;
}
const backupCard = () => `<section class="card set1"><h2>پشتیبان پیشرفت</h2><p class="tip">پیشرفتت فقط روی همین دستگاه است. قبل از عوض کردن گوشی یا پاک کردن داده‌ها، پشتیبان بگیر. نوشته‌هایت هم داخل آن است.</p>
  <div class="pair"><button class="btn main" id="bs">ذخیره‌ی فایل</button><button class="btn" id="bc">کپی کد</button></div>
  <button class="btn" id="bo">بازگرداندن از پشتیبان</button><div id="bi" hidden><label class="btn"><input type="file" id="bf" class="sr">انتخاب فایل</label><textarea class="big1" id="bt" rows="3" dir="ltr" aria-label="کد پشتیبان" placeholder="OLGOO1:..."></textarea><button class="btn" id="bg">بررسی کد</button></div><div id="bq"></div><p class="msg" id="bm" role="status"></p></section>`;
function backupWire() {
  const msg = t => { $('#bm').textContent = t; };
  $('#bs').onclick = () => {
    const name = `olgoo-${dayKey()}.txt`;
    if (window.NATIVE && NATIVE.saveFile) { window.__saved = ok => { if ($('#bm')) msg(ok ? 'فایل پشتیبان ذخیره شد.' : 'فایل ذخیره نشد. می‌توانی کد را کپی کنی.'); }; NATIVE.saveFile(name, pack()); return; }
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([pack()], {type: 'text/plain'})); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000);
    msg('فایل پشتیبان ساخته شد. جایی نگهش دار که با این دستگاه از بین نرود.');
  };
  $('#bc').onclick = e => copyText(pack(), e.currentTarget);
  $('#bo').onclick = () => { $('#bi').hidden = !$('#bi').hidden; };
  const look = text => {
    const o = unpackSaved(text); $('#bq').innerHTML = ''; msg('');
    if (!o) { msg('این پشتیبان خوانده نشد. فایل یا کد باید کامل باشد. پیشرفت فعلی‌ات دست نخورد.'); return; }
    const n = s => `${fa(Object.keys(s.done).length)} درس و ${fa([s.box, s.vb, s.gr, s.rp].reduce((a, b) => a + Object.keys(b || {}).length, 0))} مورد مرور`;
    $('#bq').innerHTML = `<p class="rule">پشتیبان ${new Date(o.at).toLocaleDateString('fa-IR')}: ${n(o.s)}.<br>پیشرفت الان: ${n(S)}. با جایگزینی، پیشرفت الان پاک می‌شود.</p><div class="pair"><button class="btn main" id="by">جایگزین کن</button><button class="btn" id="bn">نه</button></div>`;
    $('#bn').onclick = () => { $('#bq').innerHTML = ''; };
    $('#by').onclick = () => { S = {lv: 'A1', done: {}, box: {}, slow: false, ...o.s}; save(); size(); settings(); $('#bm').textContent = 'پیشرفتت برگشت.'; };
  };
  $('#bg').onclick = () => look($('#bt').value);
  $('#bf').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 5e6) return look(''); const r = new FileReader(); r.onload = () => look(String(r.result)); r.onerror = () => look(''); r.readAsText(f); };
}

/* ---------- the book of fine rules (book.js), «چرا؟» (why.js) and the learner's page (profile.js) ---------- */
// Sentences of the course for a level: all frames, and a few structures picked at random
async function corpus(lv) {
  const upTo = LEVELS.findIndex(l => l.id === lv) + 1, ok = x => LEVELS.findIndex(l => l.id === x) <= upTo, out = FRAMES.filter(f => ok(f.lv)).flatMap(f => f.s.map((_, i) => ({en: say(f, i), fa: mean(f, i), lv: f.lv, play: slow => clip(f, i, slow)})));
  const here = () => true, Ls = await Promise.all(mix(GRAMMAR.filter(g => ok(g.lv))).slice(0, 14).map(g => openG(g.id, here).catch(() => null)));
  Ls.forEach(L => L && L.X.forEach(x => out.push({en: x.en, fa: x.fa, lv: L.g.lv, play: slow => L.hear(x, slow)}))); return out;
}
const bookApi = () => ({base: '', play: u => playUrl(u), read, icon: {play: I.play, slow: I.slow, back: LIBC.back}, prog: S.bk = S.bk || {}, save, link: x => '#/book' + (x ? '/' + x : ''), home: '#/', tap: tappable, corpus});
function book(id) { root.className = 'home'; Book.show(root, id, bookApi()); }
Why.use(bookApi); setTimeout(() => Why.reviewed && Why.load(''), 1500);

const AIMS = [['work', 'کار'], ['move', 'مهاجرت'], ['school', 'مدرسه یا دانشگاه'], ['trip', 'سفر'], ['exam', 'آزمون'], ['fun', 'علاقه‌ی خودم']];
const minutes = d => Math.floor(((S.tm || {})[d] || 0) / 60), dateKey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
{ // time counts while the page is seen and something was touched or played in the last 90 seconds
  let last = 0; ['pointerdown', 'keydown'].forEach(t => addEventListener(t, () => { last = Date.now(); }, true)); let n = 0;
  setInterval(() => {
    if (document.hidden || Date.now() - last > 9e4 || !/^#\/./.test(location.hash) || /^#\/(me|settings|about)/.test(location.hash)) return;
    const k = dateKey(new Date()), t = S.tm = S.tm || {}; t[k] = (t[k] || 0) + 5; if (++n % 6) return;
    const ks = Object.keys(t); if (ks.length > 400) ks.sort((a, b) => new Date(a.replace(/-/g, '/')) - new Date(b.replace(/-/g, '/'))).slice(0, ks.length - 400).forEach(x => delete t[x]); save();
  }, 5000);
  addEventListener('pagehide', () => save()); addEventListener('hashchange', () => save());
}
function mePage() {
  root.className = 'home lib'; root.innerHTML = `${pageHead('پروفایل')}<div id="pf"></div>`; const p = progress(), tm = S.tm || {};
  Profile.show($('#pf'), {prof: S.prof = S.prof || {}, save, base: '', goals: AIMS, mins: [5, 10, 15, 20], lv: S.lv, link: x => '#/book/' + x, prog: S.bk || {},
    stats: [[Math.round(Object.values(tm).reduce((a, b) => a + b, 0) / 60), 'دقیقه مطالعه'], [Object.values(tm).filter(v => v >= 60).length, 'روز مطالعه'], [p[0] + p[1] + p[2], 'مورد دیده‌شده'], [p[1], 'در حال یادگیری'], [p[2], 'ماندگار'], [Object.keys(S.done).length, 'درس تمام‌شده']],
    days: Array.from({length: 14}, (_, k) => { const d = new Date(); d.setDate(d.getDate() - 13 + k); return {l: d.getDate(), v: minutes(dateKey(d))}; }),
    levels: LEVELS.map(l => { const ids = [...FRAMES.filter(f => f.lv === l.id).map(f => f.id), ...GRAMMAR.filter(g => g.lv === l.id).map(g => 'g/' + g.id)]; return [l.id, l.fa, ids.filter(i => S.done[i]).length, ids.length]; })});
}
