// Qadam Olgoo: one fixed frame, one slot, eight pieces.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const wait = ms => new Promise(r => setTimeout(r, ms));
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const root = $('#app'), sheet = $('#gadget');

const FRAMES = [], BY = {};
LEVELS.forEach(l => l.units.forEach((u, ui) => u.f.forEach((f, fi) => {
  f.id = `${l.id}-${ui + 1}-${fi + 1}`; f.lv = l.id; f.unit = u; FRAMES.push(f); BY[f.id] = f;
})));
const say = (f, i) => { const s = f.en.replace('___', f.s[i][0]); return s[0].toUpperCase() + s.slice(1); };
const mean = (f, i) => f.fa.replace('___', f.s[i][1]);

/* ---------- saved progress ---------- */
const KEY = 'olgoo.v1', DAY = 864e5;
let S = {lv: 'A1', done: {}, box: {}, slow: false};
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked: progress lasts for this visit */ }
if (!LEVELS.some(l => l.id === S.lv)) S.lv = 'A1';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* as above */ } };
const GAPS = [0, 1, 3, 7, 16, 40]; // days until a sentence comes back
function remember(f, i, right) {
  const k = f.id + '-' + i, b = right ? Math.min(5, ((S.box[k] || [0])[0]) + 1) : 0;
  S.box[k] = [b, Date.now() + GAPS[b] * DAY]; save();
}
const due = () => Object.keys(S.box).filter(k => S.box[k][1] <= Date.now()).map(k => { const c = k.lastIndexOf('-'); return [BY[k.slice(0, c)], +k.slice(c + 1)]; }).filter(x => x[0]);
const known = () => Object.values(S.box).filter(b => b[0] > 0).length;

/* ---------- sound ---------- */
const AU = new Audio(); let auEnd = null;
AU.preload = 'auto';
function hush() { const e = auEnd; auEnd = null; AU.pause(); if (e) e(); }
function play(id) {
  hush();
  return new Promise(res => {
    const end = () => { clearTimeout(g); if (auEnd === end) auEnd = null; res(); }, g = setTimeout(end, 15000);
    auEnd = end; AU.onended = end; AU.onerror = end;
    AU.src = `audio/${id}.mp3`; const p = AU.play(); if (p) p.catch(end);
  });
}
const clip = (f, i, slow) => play(f.s[i][3] + (slow ? '-s' : ''));
const warm = f => f.s.forEach(s => { new Image().src = pic(s[2]); if (location.protocol !== 'file:') fetch(`audio/${s[3]}.mp3`).catch(() => {}); });

/* ---------- pieces of UI ---------- */
const svg = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>'), play: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>'),
  slow: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'), mic: svg('<rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22"/>'),
  stop: svg('<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>'), ok: svg('<path d="M5 12.5l4.5 4.5L19 7"/>'), auto: svg('<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5"/>'),
  mix: svg('<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>'),
  me: svg('<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>')
};
const pic = k => `img/${k}.webp`;
const img = (k, c = '') => `<img class="${c}" src="${pic(k)}" alt="" width="200" height="200" draggable="false">`;
const slot = (t, c = '') => (t == null ? `<span class="slot empty ${c}"><span class="sr">جای خالی</span></span>` : `<span class="slot ${c}">${esc(t)}</span>`);
// The frame, with the slot empty or holding a piece. The punctuation after the slot sticks to it.
function rail(f, i, c = '') {
  const [a, b] = f.en.split('___'), m = /^[?.,!]*/.exec(b)[0], t = i == null ? null : f.s[i][0];
  return `<p class="rail ${c}" lang="en" dir="ltr">${esc(a)}<span class="keep">${slot(t && !a.trim() ? t[0].toUpperCase() + t.slice(1) : t)}${m}</span>${esc(b.slice(m.length))}</p>`;
}
function railFa(f, i) { const [a, t] = f.fa.split('___'), b = i == null ? t.replace(/^\./, '') : t; return `<p class="fa">${esc(a)}${i == null ? '<span class="gapfa">…</span>' : `<mark>${esc(f.s[i][1])}</mark>`}${esc(b)}</p>`; }
const pron = p => `<p class="pron" aria-label="تلفظ فارسی">${pronIn(p)}</p>`;
const pronIn = p => esc(p).replace(/\{/g, '<b>').replace(/\}/g, '</b>').replace(/\[/g, '<i>').replace(/\]/g, '</i>');

/* ---------- home ---------- */
let run = 0, spin = 0; // run changes whenever the screen changes, so a finished sound never moves a screen that is gone
function home() {
  const lv = LEVELS.find(l => l.id === S.lv), list = FRAMES.filter(f => f.lv === S.lv), next = list.find(f => !S.done[f.id]) || list[0];
  const d = due().length, started = Object.keys(S.done).length > 0;
  root.className = 'home';
  root.innerHTML = `
    <header class="top"><img src="icon.svg" alt="" width="40" height="40"><div><h1>قدم الگو</h1><p>یک جمله یاد بگیر، هشت جمله بگو</p></div>
      ${known() ? `<p class="known"><b>${fa(known())}</b> جمله بلدی</p>` : ''}</header>
    <div class="levels" role="group" aria-label="سطح">${LEVELS.map(l => `<button data-lv="${l.id}" aria-pressed="${l.id === S.lv}"><b lang="en">${l.id}</b><span>${l.fa}</span></button>`).join('')}</div>
    <a class="hero" href="#/${next.id}">
      <span class="hpic">${img(next.s[0][2])}</span>
      <span class="hrail">${rail(next, 0)}</span>
      <span class="hfa">${railFa(next, 0)}</span>
      <span class="btn yellow">${started ? 'ادامه بده' : 'شروع کن'}</span>
    </a>
    <div class="two">
      <button class="tool" id="openG"><span class="tmic">${I.mic}</span><span><b>گجت تلفظ</b><small>یک جمله بگو، ببین کدام کلمه درست شنیده شد</small></span></button>
      <a class="tool" href="#/mix"><span class="tmic r">${I.mix}</span><span><b>چالش ترکیبی ${S.lv}</b><small>۱۰ جمله‌ی درهم از ۳۶ قالب این سطح، هر بار متفاوت</small></span></a>
      ${d ? `<a class="tool" href="#/review"><span class="tmic r">${I.auto}</span><span><b>مرور امروز</b><small>${fa(Math.min(d, 12))} جمله آماده‌ی مرور است</small></span></a>` : ''}
    </div>
    ${lv.units.map(u => `<section class="unit"><h2>${img(u.e)}<span>${esc(u.fa)}<small lang="en" dir="ltr">${esc(u.en)}</small></span></h2>
      ${u.f.map(f => { const n = S.done[f.id] || 0; return `<a class="row" href="#/${f.id}"><span class="rtxt">${rail(f, null, 'sm')}<span class="rfa">${esc(f.fa.replace('___', '…'))}</span></span>
        <span class="stars" aria-label="${n ? fa(n) + ' ستاره از ۳' : 'هنوز شروع نشده'}">${[1, 2, 3].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span></a>`; }).join('')}</section>`).join('')}
    <footer>صدا: Kokoro · تصویرها: Microsoft Fluent Emoji</footer>`;
  $$('[data-lv]').forEach(b => { b.onclick = () => { S.lv = b.dataset.lv; save(); clearInterval(spin); home(); $(`[data-lv=${S.lv}]`).focus(); }; });
  $('#openG').onclick = () => gadget();
  let k = 0; clearInterval(spin);
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) spin = setInterval(() => { // the hero shows the method: only the piece changes
    if (document.hidden || !$('.hero')) return;
    k = (k + 1) % 8; $('.hpic').innerHTML = img(next.s[k][2]); $('.hrail').innerHTML = rail(next, k); $('.hfa').innerHTML = railFa(next, k);
  }, 2400);
}

/* ---------- lesson ---------- */
const STEPS = [['ببین و بشنو', see], ['قطعه را پیدا کن', choose], ['جمله را بچین', order], ['سریع بشنو', fast], ['بگو', speakStep], ['جواب بده', reply]];
let tally;
function shell(title, at, total) {
  root.className = 'lesson';
  root.innerHTML = `<header class="bar"><a class="ic" href="#/" aria-label="بستن درس">${I.x}</a>
    <div class="segs" role="img" aria-label="مرحله‌ی ${fa(at + 1)} از ${fa(total)}">${Array.from({length: total}, (_, i) => `<i class="${i < at ? 'on' : i === at ? 'now' : ''}"><b></b></i>`).join('')}</div></header>
    <h1 class="step">${title}</h1><div id="body"></div><div id="foot"></div>`;
  scrollTo(0, 0);
}
const inStep = p => { const b = $('.segs .now b'); if (b) b.style.width = p * 100 + '%'; };
async function lesson(f) {
  const me = ++run; warm(f); tally = {right: 0, all: 0};
  for (let i = 0; i < STEPS.length; i++) {
    shell(STEPS[i][0], i, STEPS.length);
    await new Promise(next => STEPS[i][1](f, next, () => me === run));
    if (me !== run) return;
  }
  const acc = tally.all ? tally.right / tally.all : 1, stars = acc >= .9 ? 3 : acc >= .7 ? 2 : 1;
  S.done[f.id] = Math.max(S.done[f.id] || 0, stars); save();
  const n = FRAMES[FRAMES.indexOf(f) + 1];
  root.innerHTML = `<div class="end"><div class="fan">${f.s.map((s, i) => `<span style="--k:${i}">${img(s[2])}</span>`).join('')}</div>
    <span class="stars big" aria-label="${fa(stars)} ستاره از ۳">${[1, 2, 3].map(k => `<i class="${k <= stars ? 'on' : ''}"></i>`).join('')}</span>
    <h1>این قالب مال توست</h1>${rail(f, null)}<p>با همین یک قالب حالا هشت جمله می‌سازی. ${fa(Math.round(acc * 100))}٪ جواب‌ها در اولین تلاش درست بود.</p>
    ${n ? `<a class="btn main" href="#/${n.id}">قالب بعدی</a>` : ''}<a class="btn" href="#/">فهرست قالب‌ها</a></div>`;
  if (n && n.lv !== S.lv) { S.lv = n.lv; save(); }
}
const count = ok => { tally.all++; if (ok) tally.right++; };
const foot = html => { $('#foot').innerHTML = html; };

// 1. meet the frame: tap each picture and the piece in the sentence changes
function see(f, next, alive) {
  let at = 0, auto = false; const heard = new Set();
  $('#body').innerHTML = `<div class="card"><div id="show" aria-live="polite"></div>
    <div class="ctl"><button class="ic" id="pl" aria-label="پخش">${I.play}</button><button class="chip" id="sl">${I.slow} آهسته</button><button class="chip" id="au" aria-pressed="false">${I.auto} پخش همه</button></div></div>
    <p class="tip">${esc(f.tip)}</p>
    <div class="tray">${f.s.map((s, i) => `<button data-i="${i}" aria-label="${esc(s[0])}">${img(s[2])}<span lang="en">${esc(s[0])}</span></button>`).join('')}</div>`;
  foot('<button class="btn main" id="go"></button>');
  const label = () => { $('#go').textContent = heard.size > 7 ? 'یاد گرفتم، بعدی' : `رفتن به بعدی (${fa(heard.size)} از ۸ شنیده شد)`; $('#go').classList.toggle('soft', heard.size < 8); };
  async function show(i, slow) {
    at = i; heard.add(i); inStep(heard.size / 8); label();
    $('#show').innerHTML = `${img(f.s[i][2], 'big')}${rail(f, i)}${pron(f.s[i][4])}${railFa(f, i)}`;
    $$('.tray button').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('seen', heard.has(k)); });
    await clip(f, i, slow);
  }
  const off = () => { auto = false; $('#au').setAttribute('aria-pressed', 'false'); };
  $$('.tray button').forEach(b => { b.onclick = () => { off(); show(+b.dataset.i); }; });
  $('#pl').onclick = () => { off(); show(at); }; $('#sl').onclick = () => { off(); show(at, true); };
  $('#au').onclick = async () => {
    if (auto) { off(); hush(); return; }
    auto = true; $('#au').setAttribute('aria-pressed', 'true');
    for (let i = 0; i < 8 && auto && alive(); i++) { await show(i); if (auto) await wait(900); }
    if (alive() && $('#au')) off();
  };
  $('#go').onclick = () => { auto = false; hush(); next(); };
  show(0);
}

// 2. Persian sentence -> the right English piece. A miss comes back at the end.
function choose(f, next, alive) { rounds(mix([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 6).map(i => [f, i]), next, alive); }
function rounds(queue, next, alive) {
  const total = queue.length; let ok = 0; const missed = new Set();
  (function round() {
    if (!queue.length) return next();
    const [f, i] = queue.shift(), opts = mix([i, ...mix(f.s.map((_, k) => k).filter(k => k !== i)).slice(0, 3)]), key = f.id + i;
    $('#body').innerHTML = `<div class="card ask">${railFa(f, i)}<div id="r">${rail(f, null)}</div></div><div class="opts" dir="ltr">${opts.map(k => `<button class="piece" data-k="${k}" lang="en">${esc(f.s[k][0])}</button>`).join('')}</div>`;
    foot('<p class="msg" role="status"></p>');
    $$('.piece').forEach(b => { b.onclick = async () => {
      const right = +b.dataset.k === i;
      if (!missed.has(key)) { count(right); remember(f, i, right); }
      if (!right) { b.classList.add('no'); b.disabled = true; $('.msg').textContent = `این یعنی «${f.s[+b.dataset.k][1]}». یکی دیگر را امتحان کن.`; if (!missed.has(key)) { missed.add(key); queue.push([f, i]); } return; }
      $$('.piece').forEach(x => { x.disabled = true; x.classList.toggle('gone', x === b); });
      if (!queue.some(q => q[0] === f && q[1] === i)) inStep(++ok / total);
      $('#r').innerHTML = rail(f, i, 'in'); $('.msg').textContent = 'درست';
      await clip(f, i); await wait(450); if (alive()) round();
    }; });
  })();
}

// 3. put the whole sentence in order; the changing piece is one yellow tile
function order(f, next, alive) {
  const queue = mix([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 3); let n = 0;
  (function round() {
    if (!queue.length) return next();
    const i = queue.shift(), [a, b] = f.en.split('___').map(x => x.split(/\s+/).filter(w => /[A-Za-z]/.test(w)));
    const piece = f.s[i][0], parts = a.length + b.length < 3 ? piece.split(' ') : [piece], end = /[?!]$/.test(f.en) ? f.en.slice(-1) : '.';
    const clean = w => w.replace(/[.?!]$/, '');
    const goal = [...a.map(w => [clean(w), 0]), ...parts.map(w => [w, 1]), ...b.map(w => [clean(w), 0])];
    let tiles = mix(goal.map((g, k) => ({t: g[0], y: g[1], k}))), put = [], first = true;
    while (goal.length > 2 && tiles.every((t, k) => t.k === k)) tiles = mix(tiles);
    const draw = () => {
      $('#line').innerHTML = put.map((t, k) => `<button class="piece ${t.y ? 'y' : ''}" data-k="${k}" lang="en">${esc(t.t)}</button>`).join('') + `<span class="endp">${end}</span>`;
      $('#bank').innerHTML = tiles.map(t => `<button class="piece ${t.y ? 'y' : ''}" data-id="${t.k}" lang="en" ${put.includes(t) ? 'disabled' : ''}>${esc(t.t)}</button>`).join('');
      $$('#line button').forEach(x => { x.onclick = () => { put.splice(+x.dataset.k, 1); $('.msg').textContent = ''; draw(); }; });
      $$('#bank button').forEach(x => { x.onclick = () => { put.push(tiles.find(t => t.k === +x.dataset.id)); draw(); if (put.length === goal.length) check(); }; });
    };
    async function check() {
      const wrong = put.map((t, k) => t.t !== goal[k][0]);
      if (wrong.some(Boolean)) {
        if (first) { count(false); remember(f, i, false); first = false; }
        $$('#line button').forEach((x, k) => x.classList.toggle('no', wrong[k]));
        $('.msg').textContent = 'قرمزها جابه‌جا شده‌اند. رویشان بزن تا برگردند.'; return;
      }
      if (first) count(true);
      $$('#line button').forEach(x => { x.disabled = true; x.classList.add('yes'); }); $('.msg').textContent = 'درست';
      inStep(++n / 3); await clip(f, i); await wait(500); if (alive()) round();
    }
    $('#body').innerHTML = `<div class="card ask">${img(f.s[i][2], 'mid')}${railFa(f, i)}<div id="line" dir="ltr"></div></div><div id="bank" class="opts free" dir="ltr"></div>`;
    foot('<p class="msg" role="status"></p>'); draw();
  })();
}

// 4. hear it, tap the picture before the ring closes
function fast(f, next, alive) {
  const T = 7, queue = mix([0, 1, 2, 3, 4, 5, 6, 7]), board = mix(queue); let n = 0, timer;
  $('#body').innerHTML = `<div class="card ask"><p class="tip">جمله را بشنو و قبل از بسته شدن حلقه، تصویرش را بزن.</p><button class="ring" id="rg" aria-label="شروع">${I.play}</button><div id="r" class="hold">${rail(f, null)}</div></div>
    <div class="tray only">${board.map(k => `<button data-k="${k}" aria-label="${esc(f.s[k][1])}" disabled>${img(f.s[k][2])}</button>`).join('')}</div>`;
  foot('<p class="msg" role="status">برای شروع روی حلقه بزن</p>');
  const seen = new Set();
  function round() {
    if (!alive()) return;
    if (!queue.length) return next();
    const i = queue.shift(); let open = true;
    $('#r').innerHTML = rail(f, null); $('.msg').textContent = '';
    const ring = $('#rg'); ring.setAttribute('aria-label', 'دوباره بشنو'); ring.classList.remove('run'); ring.style.setProperty('--t', T + 's'); void ring.offsetWidth; ring.classList.add('run'); ring.onclick = () => clip(f, i);
    $$('.tray button').forEach(b => { b.disabled = false; b.className = ''; });
    const close = async k => {
      if (!open || !alive()) return; open = false; clearTimeout(timer); ring.classList.remove('run');
      const right = k === i; if (!seen.has(i)) { seen.add(i); count(right); }
      $$('.tray button').forEach(b => { b.disabled = true; if (+b.dataset.k === i) b.classList.add('yes'); else if (+b.dataset.k === k) b.classList.add('no'); });
      $('#r').innerHTML = rail(f, i, 'in'); $('.msg').textContent = right ? 'درست' : mean(f, i);
      if (right) inStep(++n / 8); else if (queue.length < 12) queue.push(i);
      if (!right) { remember(f, i, false); await clip(f, i); }
      await wait(right ? 650 : 900); round();
    };
    $$('.tray button').forEach(b => { b.onclick = () => close(+b.dataset.k); });
    clip(f, i); timer = setTimeout(() => close(null), T * 1000);
  }
  $('#rg').onclick = round;
}

/* ---------- the pronunciation gadget ---------- */
const SOUND = {
  th: ['th', 'نوک زبان را آرام بین دندان‌ها بگذار و فوت کن. «ت»، «س» یا «د» نیست.'],
  w: ['w', 'لب‌ها را مثل «اوو» گرد کن و بازشان کن. دندان به لب نمی‌خورد.'],
  v: ['v', 'دندان بالا را روی لب پایین بگذار و صدا را بلرزان.'],
  st: ['s', 'مستقیم با «س» شروع کن. اولش «اِ» نگذار.'],
  ng: ['ng', 'صدا از بینی بیرون می‌آید. «گ» آخرش را جدا نگو.'],
  ae: ['a', 'دهان را بازتر از «اَ» کن، مثل اول کلمه‌ی apple.'],
  i: ['i', 'کوتاه و شل بگو. مثل «ای» کشیده نیست.'],
  r: ['r', 'نوک زبان را عقب ببر، ولی به سقف دهان نزن و نلرزان.']
};
const wordOf = w => WORDS[w.replace(/’/g, "'").replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '').toLowerCase()];
let noSR = false, mute = 0; // once the recogniser has failed, every later sentence records straight away
const DENIED = Speech.inApp ? 'مرورگر داخل این برنامه به میکروفون دسترسی ندارد. همین صفحه را در Chrome یا Safari باز کن.' : 'اجازه‌ی میکروفون داده نشده است. روی قفل کنار آدرس بزن، میکروفون را روشن کن و صفحه را دوباره باز کن.';
function device(el, text, o = {}) { // o.model(slow) plays the example, o.onScore(score) after each try
  const words = text.split(/\s+/); let busy = false, mine = null, mode = Speech.can && !noSR ? 'check' : Speech.canRecord ? 'record' : 'none';
  el.innerHTML = `<div class="dev"><p class="words" lang="en" dir="ltr">${words.map((w, i) => `<button data-w="${i}">${esc(w)}</button>`).join(' ')}</p>
    <div class="wtip" aria-live="polite"></div>
    <div class="dial"><button class="chip" data-a="m">${I.play} نمونه</button><button class="mic" aria-label="ضبط را شروع کن"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="v" cx="60" cy="60" r="54" pathLength="100"/></svg><span>${I.mic}</span></button><button class="chip" data-a="s">${I.slow} آهسته</button></div>
    <p class="dmsg" role="status"></p></div>`;
  const q = s => $(s, el), msg = t => { q('.dmsg').innerHTML = t; }, mic = q('.mic');
  const intro = () => msg(mode === 'check' ? 'روی میکروفون بزن و جمله را بگو' : mode === 'record' ? 'روی میکروفون بزن، جمله را بگو و صدایت را با نمونه مقایسه کن. (این مرورگر نمره نمی‌دهد.)' : 'این مرورگر به میکروفون دسترسی ندارد. با نمونه بلند تکرار کن.');
  const face = on => { busy = on; mic.classList.toggle('on', on); $('span', mic).innerHTML = on ? I.stop : I.mic; mic.setAttribute('aria-label', on ? 'پایان ضبط' : 'ضبط را شروع کن'); };
  function tip(i) {
    const w = wordOf(words[i]); if (!w) return;
    const s = SOUND[w[2]];
    q('.wtip').innerHTML = `<b lang="en">${esc(words[i].replace(/[.,?!]$/, ''))}</b> <span class="pi">${pronIn(w[1])}</span>${s ? `<p><b lang="en">${s[0]}</b> ${s[1]}</p>` : ''}`;
  }
  $$('.words button', el).forEach(b => { b.onclick = () => { if (busy) return; const w = wordOf(words[+b.dataset.w]); tip(+b.dataset.w); if (w) play(w[0]); }; });
  $$('[data-a]', el).forEach(b => { b.onclick = () => { if (!busy) o.model(b.dataset.a === 's'); }; });
  if (mode === 'none') mic.hidden = true;
  const code = r => (r.code ? ` <small class="code" lang="en" dir="ltr">(${esc(r.code)})</small>` : '');
  async function tape(text) {
    msg(text); const r = await Speech.record(); if (!el.isConnected) return; face(false);
    if (r.error === 'off') return intro();
    if (r.error) return msg((r.error === 'nomic' ? 'میکروفونی پیدا نشد.' : r.error === 'busy' ? 'میکروفون در اختیار برنامه‌ی دیگری است. آن را ببند و دوباره بزن.' : DENIED) + code(r));
    if (mine) URL.revokeObjectURL(mine); mine = r.url;
    msg(`<button class="chip" id="me">${I.me} صدای من</button> حالا با نمونه مقایسه کن`);
    const hear = () => { hush(); AU.src = mine; AU.play().catch(() => {}); }; $('#me', el).onclick = hear; hear();
    if (o.onScore) o.onScore(null);
  }
  mic.onclick = async () => {
    if (busy) return Speech.stop();
    hush(); face(true); q('.wtip').innerHTML = ''; mic.classList.remove('got');
    $$('.words button', el).forEach(b => { b.className = ''; });
    if (mode === 'record') return tape('دارم ضبط می‌کنم. تمام که شد، دوباره بزن.');
    msg('گوش می‌دهم… جمله را بگو');
    const r = await Speech.listen(t => msg(`<span lang="en" dir="ltr">${esc(t)}</span>`)); if (!el.isConnected) return; face(false);
    if (r.error === 'denied') return msg(DENIED + code(r));
    if (r.error === 'off') return intro();
    if (r.error === 'silent' && ++mute < 2) return msg('صدایی نشنیدم. نزدیک‌تر و بلندتر بگو.');
    if (r.error) { // no service, or it hears nothing twice in a row: record instead, without another tap
      noSR = true; mode = Speech.canRecord ? 'record' : 'none'; mic.hidden = mode === 'none';
      if (mode === 'none') return msg('سرویس تشخیص گفتار در دسترس نیست.' + code(r));
      face(true); return tape('نمره‌دهی در این مرورگر جواب نداد. صدایت را ضبط می‌کنم؛ جمله را بگو و دوباره بزن.' + code(r));
    }
    mute = 0;
    const g = Speech.grade(text, r.alts);
    $$('.words button', el).forEach((b, i) => { b.className = g.marks[i]; });
    mic.classList.add('got'); mic.style.setProperty('--v', g.score); $('span', mic).innerHTML = `<b>${fa(g.score)}</b>`;
    const bad = g.marks.indexOf('miss') >= 0 ? g.marks.indexOf('miss') : g.marks.indexOf('near');
    msg(g.score === 100 ? 'همه‌ی کلمه‌ها درست شنیده شد' : `شنیدم: <span lang="en" dir="ltr">${esc(g.heard)}</span>`);
    if (bad >= 0) tip(bad);
    if (o.onScore) o.onScore(g.score);
  };
  intro();
}
// 5. say it
function speakStep(f, next, alive) {
  const queue = mix([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 3); let n = 0;
  (function round() {
    if (!queue.length) return next();
    const i = queue.shift();
    $('#body').innerHTML = `<div class="card ask">${img(f.s[i][2], 'mid')}${railFa(f, i)}<div id="d"></div></div>${n ? '' : '<p class="tip">سبز یعنی درست شنیده شد، نارنجی یعنی نزدیک بود، قرمز یعنی دوباره بگو. روی هر کلمه بزنی، تنها پخش می‌شود.</p>'}`;
    foot('<button class="btn main soft" id="go">فعلاً رد شو</button>');
    const go = $('#go'); go.onclick = () => { Speech.cancel(); hush(); inStep(++n / 3); round(); };
    device($('#d'), say(f, i), {model: slow => clip(f, i, slow), onScore: s => { go.textContent = s != null && s < 70 ? 'بعدی (یا یک بار دیگر بگو)' : 'بعدی'; go.classList.toggle('soft', s != null && s < 70); if (s >= 85) remember(f, i, true); }});
    clip(f, i);
  })();
}
// 6. a small exchange, then the learner's own sentence
function reply(f, next, alive) {
  const i = Math.random() * 8 | 0, r = f.r, two = mix([[r[0], r[1], 1], [r[2], r[3], 0]]);
  $('#body').innerHTML = `<div class="chat"><button class="bub them" id="q">${rail(f, i, 'sm')}<small>${esc(mean(f, i))}</small></button><div id="ans"></div></div>
    <p class="tip">کدام جواب به این جمله می‌خورد؟</p><div class="opts one" dir="ltr">${two.map((t, k) => `<button class="piece" data-k="${k}" lang="en">${esc(t[0])}</button>`).join('')}</div>`;
  foot('<p class="msg" role="status"></p>'); let first = true;
  $('#q').onclick = () => clip(f, i); clip(f, i);
  $$('.opts .piece').forEach(b => { b.onclick = async () => {
    const t = two[+b.dataset.k]; if (first) { count(!!t[2]); first = false; }
    if (!t[2]) { b.classList.add('no'); b.disabled = true; $('.msg').textContent = `این یعنی «${t[1]}» و به جمله ربطی ندارد.`; return; }
    $('.opts').remove(); $('.msg').textContent = 'درست'; inStep(.5);
    $('#ans').innerHTML = `<button class="bub me"><span lang="en" dir="ltr">${esc(r[0])}</span><small>${esc(r[1])}</small></button>`; $('#ans button').onclick = () => play(r[4]);
    await play(r[4]); await wait(500); if (alive()) own();
  }; });
  function own() {
    const [a, b] = f.en.split('___');
    $('#body').innerHTML = `<div class="card ask"><h2>حالا جمله‌ی خودت</h2>${railFa(f, null)}<p class="rail sm" lang="en" dir="ltr">${esc(a)}<input id="mine" class="slot" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="true" aria-label="قطعه‌ی خودت به انگلیسی" placeholder="${esc(f.s[(i + 3) % 8][0])}">${esc(b)}</p><div id="d"></div></div>
      <p class="tip">یک قطعه‌ی تازه از زندگی خودت بنویس و جمله را بلند بگو.</p>`;
    foot('<button class="btn main" id="go">پایان درس</button>'); inStep(1);
    $('#go').onclick = () => { Speech.cancel(); hush(); next(); };
    let t; $('#mine').oninput = e => { clearTimeout(t); Speech.cancel(); t = setTimeout(() => { const v = e.target.value.trim(); if (!$('#d')) return; if (!/[a-z]/i.test(v)) { $('#d').innerHTML = ''; return; } const s = (a + v + b).trim(); custom($('#d'), s[0].toUpperCase() + s.slice(1)); }, 600); };
  }
}
// A sentence that has no recording: play it word by word from the recorded words, or let the phone read it.
function custom(el, text) {
  device(el, text, {model: async slow => {
    hush(); const ss = window.speechSynthesis; if (!ss) return;
    ss.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = slow ? .6 : .9;
    u.voice = ss.getVoices().find(v => /^en[-_]US/.test(v.lang) && /samantha|google us|jenny|aria|natural/i.test(v.name)) || null; ss.speak(u);
  }});
}
function gadget() {
  hush(); const back = document.activeElement, pool = FRAMES.filter(f => S.done[f.id]), from = pool.length ? pool : FRAMES.filter(f => f.lv === S.lv);
  sheet.hidden = false; document.body.classList.add('lock');
  sheet.innerHTML = `<div class="sh" role="dialog" aria-modal="true" aria-labelledby="gt"><header><h2 id="gt">گجت تلفظ</h2><button class="ic" id="gx" aria-label="بستن">${I.x}</button></header>
    <div id="gd"></div><button class="btn" id="gn">یک جمله‌ی دیگر</button>
    <form id="gf"><input id="gi" dir="ltr" lang="en" maxlength="90" autocomplete="off" placeholder="Type your own sentence" aria-label="جمله‌ی خودت به انگلیسی"><button class="btn">همین را بگو</button></form>
    ${Speech.can ? '<small>صدایت برای تبدیل به متن به سرویس تشخیص گفتار مرورگر (گوگل یا اپل) می‌رود. ما آن را ذخیره نمی‌کنیم.</small>' : ''}</div>`;
  const pick = () => { hush(); Speech.cancel(); const f = from[Math.random() * from.length | 0], i = Math.random() * 8 | 0; device($('#gd'), say(f, i), {model: s => clip(f, i, s), onScore: s => { if (s >= 85) remember(f, i, true); }}); };
  const close = () => { Speech.cancel(); hush(); window.speechSynthesis && speechSynthesis.cancel(); sheet.hidden = true; sheet.innerHTML = ''; document.body.classList.remove('lock'); document.removeEventListener('keydown', key); if (back && back.isConnected) back.focus(); };
  const key = e => {
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;
    const all = $$('button,input', sheet).filter(x => !x.hidden && !x.disabled), a = all[0], z = all[all.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  };
  document.addEventListener('keydown', key); sheet.onclick = e => { if (e.target === sheet) close(); };
  $('#gx').onclick = close; $('#gn').onclick = pick;
  $('#gf').onsubmit = e => { e.preventDefault(); const t = $('#gi').value.trim().replace(/\s+/g, ' '); if (/[a-z]/i.test(t)) { hush(); Speech.cancel(); custom($('#gd'), t); } };
  gadget.close = close; pick(); $('#gx').focus();
}
// Ten questions, each from a different frame of the level.
const mixed = () => mix(FRAMES.filter(f => f.lv === S.lv)).slice(0, 10).map(f => [f, Math.random() * 8 | 0]);
const challenge = () => review(mixed(), 'چالش ترکیبی', 'جمله‌های غلط در «مرور امروز» برمی‌گردند.', challenge);
async function review(q, title, note, again) {
  const me = ++run; if (!q.length) { location.hash = '#/'; return; }
  tally = {right: 0, all: 0}; shell(title, 0, 1);
  await new Promise(n => rounds(q, n, () => me === run)); if (me !== run) return;
  root.innerHTML = `<div class="end"><h1>${title} تمام شد</h1><p>${fa(tally.right)} از ${fa(tally.all)} جمله در اولین تلاش درست بود. ${note}</p>${again ? '<button class="btn main" id="ag">یک دور دیگر</button>' : ''}<a class="btn ${again ? '' : 'main'}" href="#/">فهرست قالب‌ها</a></div>`;
  if (again) $('#ag').onclick = again;
}
function route() {
  run++; clearInterval(spin); hush(); Speech.cancel(); if (!sheet.hidden) gadget.close();
  const id = location.hash.replace(/^#\/?/, '');
  if (id === 'review') review(mix(due()).slice(0, 12), 'مرور امروز', 'بقیه زودتر برمی‌گردند.'); else if (id === 'mix') challenge(); else if (BY[id]) { if (S.lv !== BY[id].lv) { S.lv = BY[id].lv; save(); } lesson(BY[id]); } else home();
  scrollTo(0, 0);
}
addEventListener('hashchange', route); route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
