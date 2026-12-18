// Qadam English — app logic (plain script, no build step).
{
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const en = t => `<span class="en" lang="en" dir="ltr">${esc(t)}</span>`;
const app = $('#app');

const I = {
  play: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>',
  resume: '<svg viewBox="0 0 24 24" style="transform:scaleX(-1)"><path d="M8 5v14l11-7z"/></svg>',
  flame: '<svg viewBox="0 0 24 24"><path d="M13.5.7s.7 2.6.7 4.7c0 2-1.3 3.6-3.3 3.6S7.5 7.4 7.5 5.4l.03-.36C5.5 7.5 4.3 10.6 4.3 14a7.7 7.7 0 0 0 15.4 0C19.7 7.6 16.6 2.4 13.5.7zM11.7 20c-1.8 0-3.2-1.4-3.2-3.1 0-1.6 1-2.8 2.8-3.1 1.8-.4 3.6-1.2 4.6-2.6.4 1.3.6 2.6.6 4 0 2.6-2.1 4.8-4.8 4.8z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 17.3 18.2 21l-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2 7.5 14l-1.7 7z"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
  cup: '<svg viewBox="0 0 24 24"><path d="M19 5h-2V3H7v2H5a2 2 0 0 0-2 2v1c0 2.5 1.9 4.6 4.4 4.9A5 5 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5 5 0 0 0 3.6-3C19.1 12.6 21 10.5 21 8V7a2 2 0 0 0-2-2zM5 8V7h2v3.8A3 3 0 0 1 5 8zm14 0a3 3 0 0 1-2 2.8V7h2v1z"/></svg>'
};

/* ---------- course ---------- */
const LV = COURSE.map(l => ({...l, units: l.units.map((u, ui) => {
  const id = `${l.id}-${ui + 1}`;
  const parse = (t, k) => t.trim().split('\n').map((ln, i) => {
    const [e, f] = ln.split('|');
    return {id: `${id}-${k}${i}`, en: e.trim(), fa: (f || '').trim(), k, unit: id, lv: l.id};
  });
  const [pe, pf] = u.p.split('|');
  return {id, n: ui + 1, en: u.en, fa: u.fa, lv: l.id, pat: {en: pe, fa: pf}, words: parse(u.w, 'w'), sents: parse(u.s, 's')};
})}));
const UNITS = LV.flatMap(l => l.units);
const UNIT = Object.fromEntries(UNITS.map(u => [u.id, u]));
const ITEMS = {};
UNITS.forEach(u => [...u.words, ...u.sents].forEach(it => { ITEMS[it.id] = it; }));
const lvColor = id => `var(--${id || 'B1'})`;
const lvOn = id => id === 'A2' ? '#1a1300' : '#fff';
const style = id => `--c:${lvColor(id)};--on:${lvOn(id)}`;

const STEPS = [
  {k: 'learn', fa: 'کشف', d: 'دیدن، شنیدن و معنی؛ دسته‌های شش‌تایی'},
  {k: 'repeat', fa: 'تکرار با تایمر', d: 'بشنو، مکث کن، بلند تکرار کن'},
  {k: 'wpuz', fa: 'پازل کلمه', d: 'ساختن املای کلمه از قطعه‌ها'},
  {k: 'spuz', fa: 'پازل جمله', d: 'چیدن جمله با الگوی واحد'},
  {k: 'match', fa: 'جفت‌سازی سریع', d: 'وصل کردن کلمه به معنی، با زمان'},
  {k: 'listen', fa: 'آزمون شنیداری', d: 'شنیدن و انتخاب معنی درست'}
];

/* ---------- storage ---------- */
const KEY = 'qadam.v1';
const dstr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => dstr(new Date());
let S = {srs: {}, xp: 0, streak: {last: '', n: 0}, steps: {}, day: {d: '', xp: 0}, set: {rate: 0.9, voice: '', reps: 3, gap: 0, goal: 60, size: 1}};
try {
  const o = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (o) S = {...S, ...o, set: {...S.set, ...(o.set || {})}, streak: {...S.streak, ...(o.streak || {})}, day: {...S.day, ...(o.day || {})}};
} catch (e) { /* storage unavailable: run without persistence */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };
const applySize = () => { document.documentElement.style.fontSize = (S.set.size * 100) + '%'; };
applySize();

/* ---------- spaced repetition (Leitner boxes 1–6) ---------- */
const DAY = 864e5;
const IV = [0, 1, 2, 4, 8, 16, 35]; // days, index = box
function introduce(id) { if (!S.srs[id]) S.srs[id] = {b: 0, due: Date.now(), ok: 0, bad: 0}; }
function nextState(id, q) { // q: 0 again, 1 hard, 2 good, 3 easy
  const r = {...(S.srs[id] || {b: 0, due: 0, ok: 0, bad: 0})};
  if (q === 0) { r.b = 1; r.due = Date.now() + 10 * 6e4; r.bad++; return r; }
  r.b = Math.max(1, Math.min(6, r.b + (q === 1 ? 0 : q === 2 ? 1 : 2)));
  r.due = Date.now() + IV[r.b] * DAY * (q === 1 ? 0.5 : 1);
  r.ok++;
  return r;
}
function grade(id, q) { S.srs[id] = nextState(id, q); save(); }
const ivText = ms => { const m = ms / 6e4; if (m < 60) return `${P(Math.round(m))} دقیقه`; const d = ms / DAY; return d < 1 ? `${P(Math.round(d * 24))} ساعت` : `${P(Math.round(d))} روز`; };
const dueList = () => { const now = Date.now(); return Object.keys(S.srs).filter(id => ITEMS[id] && S.srs[id].due <= now); };

/* ---------- xp & streak ---------- */
function addXP(n) {
  const t = today();
  if (S.day.d !== t) S.day = {d: t, xp: 0};
  S.day.xp += n; S.xp += n;
  if (S.streak.last !== t) {
    const y = new Date(); y.setDate(y.getDate() - 1);
    S.streak.n = S.streak.last === dstr(y) ? S.streak.n + 1 : 1;
    S.streak.last = t;
  }
  save(); top();
}
const streakNow = () => { const y = new Date(); y.setDate(y.getDate() - 1); return (S.streak.last === today() || S.streak.last === dstr(y)) ? S.streak.n : 0; };
const dayXP = () => S.day.d === today() ? S.day.xp : 0;
const stepsOf = id => S.steps[id] || {};
const unitPct = u => STEPS.filter(s => stepsOf(u.id)[s.k]).length / STEPS.length;
const lvPct = l => l.units.reduce((t, u) => t + unitPct(u), 0) / l.units.length;
function markStep(id, k) { S.steps[id] = {...stepsOf(id), [k]: true}; save(); }
const nextUnit = () => UNITS.find(u => unitPct(u) < 1) || UNITS[UNITS.length - 1];

/* ---------- speech ---------- */
const synth = window.speechSynthesis;
let voices = [];
const loadVoices = () => { voices = (synth ? synth.getVoices() : []).filter(v => /^en[-_]/i.test(v.lang)); };
loadVoices();
if (synth) synth.onvoiceschanged = loadVoices;
function tts(text, rate) {
  return new Promise(res => {
    if (!synth || !window.SpeechSynthesisUtterance) { setTimeout(res, 400 + text.length * 60); return; }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = voices.find(x => x.name === S.set.voice) || voices.find(x => /en[-_]US/i.test(x.lang)) || voices[0];
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.rate = rate || S.set.rate;
    let done = false;
    const fin = () => { if (!done) { done = true; clearTimeout(t); res(); } };
    const t = setTimeout(fin, 1800 + text.length * 120 / u.rate);
    u.onend = fin; u.onerror = fin;
    try { synth.speak(u); } catch (e) { fin(); }
  });
}
// Recorded audio: one sprite MP3 per unit (audio/<unit>.mp3), offsets in AUDIO_MAP.
// An <audio> element (not Web Audio) so iPhones play it even with the silent switch on.
const MAP = typeof AUDIO_MAP === 'object' ? AUDIO_MAP : {};
const AU = new Audio();
AU.preload = 'auto';
let auStop = null;
const patKey = t => t.replace(/…/g, '').replace(/·/g, ',').split(/\s+/).filter(Boolean).join(' ');
function stopAudio() { if (auStop) auStop(); if (synth) synth.cancel(); }
function playClip([file, s, d, ss, sd], rate) {
  return new Promise(res => {
    const slow = rate < 0.75, start = slow ? ss : s, dur = slow ? sd : d;
    const pr = slow ? 1 : Math.max(0.8, Math.min(1.25, rate / 0.9));
    const url = `audio/${file}.mp3`;
    let poll, guard, finished = false;
    const end = r => { if (finished) return; finished = true; clearInterval(poll); clearTimeout(guard); AU.pause(); auStop = null; res(r); };
    auStop = () => end();
    const go = () => {
      if (finished) return;
      try { AU.currentTime = Math.max(0, start - 0.03); } catch (e) { /* seek later */ }
      AU.playbackRate = pr;
      const p = AU.play();
      if (p && p.catch) p.catch(() => end('fail'));
      poll = setInterval(() => { if (AU.currentTime >= start + dur + 0.06) end(); }, 30);
      guard = setTimeout(() => end(), (dur / pr + 6) * 1000);
    };
    if (AU.getAttribute('src') !== url) { AU.src = url; AU.addEventListener('loadedmetadata', go, {once: true}); AU.addEventListener('error', () => end('fail'), {once: true}); AU.load(); }
    else go();
  });
}
function speak(text, rate) {
  stopAudio();
  rate = rate || S.set.rate;
  const e = MAP[text] || MAP[patKey(text)];
  if (!e) return tts(text, rate);
  return playClip(e, rate).then(r => (r === 'fail' ? tts(text, rate) : undefined));
}
const preload = id => { if (MAP && id) fetch(`audio/${id}.mp3`).catch(() => {}); };
// unlock the audio element on the first touch so later automatic playback is allowed
addEventListener('pointerdown', function unlock() {
  removeEventListener('pointerdown', unlock, true);
  if (AU.getAttribute('src')) return;
  AU.src = 'audio/misc.mp3'; AU.muted = true;
  const p = AU.play();
  const done = () => { if (AU.getAttribute('src') === 'audio/misc.mp3') AU.pause(); AU.muted = false; };
  if (p && p.then) p.then(done, done); else done();
}, true);

/* ---------- routing ---------- */
let RUN = 0; // bumps on every view change; long loops stop when it changes
let onKey = null;
addEventListener('keydown', e => { if (onKey && !e.target.closest('input,select,textarea')) onKey(e); });
function stopAll() { RUN++; onKey = null; stopAudio(); }
function top() {
  const n = streakNow();
  $('#streak').innerHTML = `${I.flame}<span>${P(n)}</span>`;
  const d = dueList().length, b = $('#dueN');
  b.hidden = !d; b.textContent = P(d);
  const h = location.hash.slice(1) || 'home';
  document.querySelectorAll('.top nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + h));
}
function route() {
  stopAll();
  app.onclick = null;
  const h = location.hash.slice(1) || 'home';
  let m;
  if ((m = h.match(/^level-(A1|A2|B1|B2)$/))) level(m[1]);
  else if ((m = h.match(/^unit-(A[12]|B[12])-(\d+)$/)) && UNIT[`${m[1]}-${m[2]}`]) unit(UNIT[`${m[1]}-${m[2]}`]);
  else if (h === 'review') review();
  else if (h === 'studio') studio();
  else if (h === 'stats') stats();
  else if (h === 'prefs') prefs();
  else home();
  top();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);

/* ---------- home ---------- */
function home() {
  const nu = nextUnit(), due = dueList().length, goal = S.set.goal, dx = dayXP();
  const learned = Object.keys(S.srs).length, mastered = Object.values(S.srs).filter(r => r.b >= 4).length;
  const flow = [
    ['کشف', 'کلمه + صدا + معنی، در دسته‌های شش‌تایی تا حافظه‌ی کاری پر نشود.', 'تقطیع (Chunking)', 'A1'],
    ['تکرار با تایمر', 'بشنو، مکث کن، بلند بگو. چند دور، با زمان قابل تنظیم.', 'شَدوئینگ', 'A2'],
    ['پازل کلمه و جمله', 'ساختن فعال، نه فقط دیدن. الگوی هر واحد قطعه‌قطعه کنار هم می‌نشیند.', 'یادآوری فعال', 'B1'],
    ['جفت‌سازی و شنیدن', 'وصل صدا به معنی با سرعت؛ گوش قبل از چشم.', 'رمزگذاری دوگانه', 'B2'],
    ['مرور با فاصله', 'هر کلمه درست وقتی که در آستانه‌ی فراموشی است برمی‌گردد: ۱، ۲، ۴، ۸، ۱۶، ۳۵ روز.', 'لایتنر', 'A1']
  ];
  app.innerHTML = `
  <section class="band"><div class="wrap hero">
    <div>
      <h1>انگلیسی را قدم‌به‌قدم بساز، نه پراکنده.</h1>
      <p class="lead">چهار سطح استاندارد ${en('A1')} تا ${en('B2')}، ${P(UNITS.length)} واحد موضوعی و ${P(Object.keys(ITEMS).length)} کلمه، عبارت و جمله‌ی روزمره. هر واحد یک الگوی جمله و یک مسیر ثابت شش‌قدمی دارد.</p>
      <div class="row">
        <a class="btn big" style="${style(nu.lv)}" href="#unit-${nu.id}">ادامه: ${esc(nu.fa)} <span class="en">${nu.lv}</span></a>
        <a class="btn big ghost" href="#review">مرور امروز${due ? ` (${P(due)})` : ''}</a>
      </div>
      <div class="today">
        <div><b>${P(dx)}<small> / ${P(goal)}</small></b><small>امتیاز امروز</small><div class="goal"><i style="width:${Math.min(100, dx / goal * 100)}%"></i></div></div>
        <div><b>${P(learned)}</b><small>آیتم دیده‌شده</small></div>
        <div><b>${P(mastered)}</b><small>تثبیت‌شده در حافظه</small></div>
      </div>
    </div>
    <div class="stairs" aria-label="سطح‌ها">
      ${LV.map((l, k) => { const p = lvPct(l); return `
      <a class="stair" href="#level-${l.id}" style="${style(l.id)};--h:${34 + k * 22}%">
        ${l.id === nu.lv ? `<span class="here">${I.pin}شما اینجایید</span>` : ''}
        <b>${l.id}</b>
        <div><span>${l.fa}</span><div class="bar"><i style="width:${p * 100}%"></i></div><small>${P(Math.round(p * 100))}٪</small></div>
      </a>`; }).join('')}
    </div>
  </div></section>
  <section class="band method"><div class="wrap">
    <h2>روش قدم: یکنواخت، دسته‌بندی‌شده، بر پایه‌ی روان‌شناسی یادگیری</h2>
    <p class="mut">هر واحد دقیقاً همین ترتیب را دارد؛ مغز الگو را یاد می‌گیرد و انرژی‌اش صرف خود زبان می‌شود، نه پیدا کردن راه.</p>
    <div class="flow">${flow.map(([t, d, tag, c]) => `<div><b>${t}</b><p>${d}</p><em style="--k:${lvColor(c)}">${tag}</em></div>`).join('')}</div>
  </div></section>
  <section class="band"><div class="wrap">
    <div class="sect"><h2>سطح‌ها</h2><span class="mut">هر سطح ۹ واحد؛ آخرین واحد هر سطح، عبارت‌هایی است که انگلیسی‌زبان‌ها شب و روز می‌گویند.</span></div>
    <div class="units">${LV.map(l => `
      <a class="unit" href="#level-${l.id}" style="${style(l.id)}">
        <span class="n">${l.id}</span><h3>${l.fa}</h3><span class="en">${l.en}</span>
        <small>${esc(l.desc)}</small>
        <div class="pips">${l.units.map(u => `<i class="${unitPct(u) === 1 ? 'd' : ''}"></i>`).join('')}</div>
      </a>`).join('')}</div>
  </div></section>`;
}

/* ---------- level ---------- */
function level(id) {
  const l = LV.find(x => x.id === id), p = lvPct(l);
  app.innerHTML = `
  <section class="band lvhead" style="${style(id)}"><div class="wrap">
    <a class="back" href="#home">بازگشت به مسیر</a>
    <div class="head"><span class="big">${id}</span><div><h1>${l.fa}</h1><p class="mut">${esc(l.desc)}</p></div></div>
    <div class="meter"><i style="width:${p * 100}%"></i></div><small>${P(Math.round(p * 100))}٪ کامل</small>
  </div></section>
  <section class="band" style="${style(id)}"><div class="wrap">
    <div class="units">${l.units.map(u => { const s = stepsOf(u.id); return `
      <a class="unit" href="#unit-${u.id}">
        <span class="n">${P(u.n)}</span><h3>${esc(u.fa)}</h3><span class="en">${esc(u.en)}</span>
        <small>${P(u.words.length)} کلمه · ${P(u.sents.length)} جمله · الگو: <span class="en">${esc(u.pat.en)}</span></small>
        <div class="pips">${STEPS.map(st => `<i class="${s[st.k] ? 'd' : ''}"></i>`).join('')}</div>
      </a>`; }).join('')}</div>
  </div></section>`;
}

/* ---------- unit ---------- */
function unit(u) {
  preload(u.id);
  const s = stepsOf(u.id), nx = STEPS.findIndex(st => !s[st.k]);
  const boxes = it => { const b = S.srs[it.id] ? S.srs[it.id].b : -1; return `<span class="lvl" title="خانه‌ی لایتنر">${[1, 2, 3, 4, 5, 6].map(k => `<i class="${b >= k ? 'f' : ''}"></i>`).join('')}</span>`; };
  const row = it => `<div class="li"><button class="play" data-say="${esc(it.en)}" aria-label="پخش">${I.play}</button><span class="en">${esc(it.en)}</span><span class="fa">${esc(it.fa)}</span>${boxes(it)}</div>`;
  const li = LV.findIndex(l => l.id === u.lv), lv = LV[li];
  const nextU = lv.units[u.n] || (LV[li + 1] && LV[li + 1].units[0]);
  app.innerHTML = `
  <section class="band lvhead" style="${style(u.lv)}"><div class="wrap">
    <a class="back" href="#level-${u.lv}">سطح ${u.lv} · ${lv.fa}</a>
    <h1>واحد ${P(u.n)}: ${esc(u.fa)}</h1>
    <p class="mut en">${esc(u.en)}</p>
    <div class="pat"><button class="btn round sm" style="--c:var(--ink);--on:var(--bg)" data-say="${esc(u.pat.en.replace(/…/g, ''))}" aria-label="پخش الگو">${I.play}</button>
      <div><span class="en" dir="ltr">${esc(u.pat.en)}</span><p>الگوی این واحد: ${esc(u.pat.fa)}</p></div></div>
  </div></section>
  <section class="band" style="${style(u.lv)}"><div class="wrap">
    <div class="sect"><h2>مسیر شش‌قدمی</h2><span class="mut">${nx < 0 ? 'این واحد کامل شد. مرور با فاصله ادامه دارد.' : `قدم بعدی: ${STEPS[nx].fa}`}</span></div>
    <div class="path">${STEPS.map((st, k) => `
      <button class="pstep ${s[st.k] ? 'd' : ''} ${k === nx ? 'nx' : ''}" data-step="${st.k}">
        <span class="num">${s[st.k] ? '✓' : P(k + 1)}</span><b>${st.fa}</b><small>${st.d}</small>
      </button>`).join('')}</div>
    ${nx < 0 && nextU ? `<p style="margin-top:16px"><a class="btn" href="#unit-${nextU.id}" style="${style(nextU.lv)}">واحد بعدی: ${esc(nextU.fa)}</a></p>` : ''}
    <div class="sect"><h2>کلمه‌ها و عبارت‌ها</h2><span class="mut">${P(u.words.length)} آیتم · روی هر کدام بزن تا بشنوی</span></div>
    <div class="list">${u.words.map(row).join('')}</div>
    <div class="sect"><h2>جمله‌های الگو</h2><span class="mut">${P(u.sents.length)} جمله</span></div>
    <div class="list">${u.sents.map(row).join('')}</div>
  </div></section>`;
  app.onclick = e => {
    const say = e.target.closest('[data-say]'); if (say) { speak(say.dataset.say); return; }
    const st = e.target.closest('[data-step]'); if (st) startStep(u, st.dataset.step);
  };
}
function startStep(u, k) {
  preload(u.id);
  app.onclick = null; stopAll(); scrollTo(0, 0);
  ({learn, repeat: repeatAct, wpuz: wordPuzzle, spuz: sentPuzzle, match: matchAct, listen: listenAct})[k](u);
}

/* ---------- activity shell ---------- */
function shell(u, title, sub) {
  app.onclick = null;
  app.innerHTML = `<section class="stage" style="${style(u.lv)}">
    <div class="sbar"><button class="ico" id="x" aria-label="بستن">${I.close}</button>
      <div class="stitle"><b>${esc(title)}</b><small>${esc(sub || `${u.fa} · ${u.lv}`)}</small></div>
      <div class="pbar"><i id="pb"></i></div></div>
    <div class="sbody" id="sb"></div></section>`;
  $('#x').onclick = () => route();
  return $('#sb');
}
const setP = f => { const b = $('#pb'); if (b) b.style.width = Math.min(100, f * 100) + '%'; };
function finish(u, k, score, total, xp) {
  stopAll();
  if (k && u.id) markStep(u.id, k);
  addXP(xp);
  setP(1);
  const pct = total ? score / total : 1, stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : 1;
  const ki = STEPS.findIndex(s => s.k === k), nxt = u.id && STEPS[ki + 1];
  $('#sb').innerHTML = `<div class="done">
    <div class="stars">${[1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : ''}">${I.star}</span>`).join('')}</div>
    <h2>${['خوب بود، دوباره بزن', 'عالی بود', 'فوق‌العاده!'][stars - 1]}</h2>
    ${total ? `<p class="big">${P(score)} از ${P(total)} درست</p>` : ''}
    <p class="mut">+${P(xp)} امتیاز · امروز ${P(dayXP())} از ${P(S.set.goal)}</p>
    <div class="row c">
      <button class="btn ghost" id="again">دوباره</button>
      ${nxt ? `<button class="btn" id="nxt">قدم بعدی: ${nxt.fa}</button>` : ''}
      ${u.id ? `<a class="btn ghost" href="#unit-${u.id}" id="back">بازگشت به واحد</a>` : `<a class="btn ghost" href="#home">بازگشت به مسیر</a>`}
    </div></div>`;
  $('#again').onclick = () => (k && u.id ? startStep(u, k) : u.replay());
  if (nxt) $('#nxt').onclick = () => startStep(u, nxt.k);
  const back = $('#back'); if (back) back.onclick = e => { if (location.hash === `#unit-${u.id}`) { e.preventDefault(); route(); } };
}

/* ---------- 1. learn (discover cards) ---------- */
function learn(u) {
  const items = [...u.words, ...u.sents], nW = u.words.length;
  let i = 0;
  const sb = shell(u, 'کشف: صدا + معنی');
  items.forEach(it => introduce(it.id)); save();
  const show = () => {
    const it = items[i], isS = it.k === 's';
    setP(i / items.length);
    const tag = isS ? 'جمله‌های الگو' : `دسته‌ی ${P(Math.floor(i / 6) + 1)} از ${P(Math.ceil(nW / 6))}`;
    sb.innerHTML = `<div class="card ${isS ? 'sent' : ''}"><span class="tag">${tag}</span>
      <div class="word">${esc(it.en)}</div><div class="mean">${esc(it.fa)}</div>
      <div class="row c"><button class="btn round" id="pl" aria-label="پخش">${I.play}</button><button class="btn ghost" id="sl">آهسته</button></div></div>
      <div class="row c nav"><button class="btn ghost" id="pv" ${i ? '' : 'disabled'}>قبلی</button><span class="cnt">${P(i + 1)} / ${P(items.length)}</span><button class="btn" id="nx">${i < items.length - 1 ? 'بعدی' : 'پایان'}</button></div>
      ${!isS && i % 6 === 5 && i < nW - 1 ? '<p class="mut" style="text-align:center;margin-top:12px">پایان یک دسته. قبل از رفتن، شش کلمه‌ی آخر را در ذهن مرور کن.</p>' : ''}`;
    $('#pl').onclick = () => speak(it.en);
    $('#sl').onclick = () => speak(it.en, 0.6);
    $('#pv').onclick = () => { i--; show(); };
    $('#nx').onclick = () => { if (i < items.length - 1) { i++; show(); } else finish(u, 'learn', 0, 0, 10); };
    speak(it.en);
  };
  onKey = e => {
    if (e.key === 'ArrowLeft' || e.key === 'Enter') { e.preventDefault(); $('#nx') && $('#nx').click(); }
    else if (e.key === 'ArrowRight' && i) { e.preventDefault(); i--; show(); }
    else if (e.key === ' ') { e.preventDefault(); speak(items[i].en); }
  };
  show();
}

/* ---------- 2. repeat with timer (shadowing) ---------- */
function repeatAct(u) {
  const sb = shell(u, 'تکرار با تایمر');
  const st = {what: u.words.length && u.sents.length ? 'both' : u.words.length ? 'words' : 'sents', reps: S.set.reps, gap: S.set.gap, rate: S.set.rate};
  const pick = () => st.what === 'words' ? u.words : st.what === 'sents' ? u.sents : [...u.words, ...u.sents];
  const gapFor = it => st.gap || Math.max(2, Math.round(it.en.split(' ').length * 0.55 + 1.6));
  const seg = (id, opts, cur) => `<div class="seg" id="${id}">${opts.map(([v, t]) => `<button data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const draw = () => {
    const items = pick();
    const est = items.reduce((t, it) => t + st.reps * (0.6 + it.en.length * 0.075 / st.rate + gapFor(it)), 0);
    sb.innerHTML = `<div class="setup">
      <h2>تنظیم جلسه‌ی تکرار</h2>
      <p class="mut">هر عبارت پخش می‌شود؛ بعد دایره سبز می‌شود و نوبت توست که بلند و با همان آهنگ تکرار کنی. این چرخه چند بار انجام می‌شود.</p>
      <label>چه چیزی تکرار شود؟</label>${seg('what', [['words', 'کلمه‌ها'], ['sents', 'جمله‌ها'], ['both', 'هر دو']], st.what)}
      <label>تعداد تکرار هر عبارت</label>
      <div class="stepper"><button id="rm" aria-label="کمتر">−</button><output id="rv">${P(st.reps)}</output><button id="ra" aria-label="بیشتر">+</button><span class="mut">بار</span></div>
      <label>زمان نوبت تو</label>${seg('gap', [[0, 'خودکار'], [2, '۲ ثانیه'], [3, '۳ ثانیه'], [5, '۵ ثانیه'], [8, '۸ ثانیه']], st.gap)}
      <label>سرعت صدا</label>${seg('rate', [[0.6, 'آهسته'], [0.8, 'متوسط'], [0.9, 'طبیعی'], [1.05, 'سریع']], st.rate)}
      <p class="est">${P(items.length)} عبارت × ${P(st.reps)} تکرار · حدود ${P(Math.max(1, Math.round(est / 60)))} دقیقه</p>
      <button class="btn big" id="go">شروع تکرار</button></div>`;
    const bindSeg = (id, key, num) => { $('#' + id).onclick = e => { const b = e.target.closest('button'); if (!b) return; st[key] = num ? +b.dataset.v : b.dataset.v; draw(); }; };
    bindSeg('what', 'what'); bindSeg('gap', 'gap', 1); bindSeg('rate', 'rate', 1);
    $('#rm').onclick = () => { st.reps = Math.max(1, st.reps - 1); draw(); };
    $('#ra').onclick = () => { st.reps = Math.min(10, st.reps + 1); draw(); };
    $('#go').onclick = () => { S.set.reps = st.reps; S.set.gap = st.gap; save(); run(pick()); };
  };
  async function run(items) {
    const my = ++RUN, R = {paused: false, jump: 0};
    let i = 0;
    sb.innerHTML = `<div class="rep">
      <div class="ring"><svg viewBox="0 0 120 120"><circle class="trk" cx="60" cy="60" r="52"/><circle class="arc" id="arc" cx="60" cy="60" r="52"/></svg>
        <div class="rin"><b id="ph"></b><span id="secs"></span></div></div>
      <div class="dots" id="dots"></div>
      <div class="word" id="rw"></div><div class="mean" id="rf"></div>
      <div class="row c"><button class="btn ghost" id="rp">قبلی</button><button class="btn round" id="pp" aria-label="توقف">${I.pause}</button><button class="btn ghost" id="rn">بعدی</button></div>
      <p class="cnt" id="rc"></p></div>`;
    const C = 2 * Math.PI * 52, arc = $('#arc');
    arc.style.strokeDasharray = C;
    const setArc = f => { arc.style.strokeDashoffset = C * (1 - f); };
    $('#pp').onclick = () => { R.paused = !R.paused; $('#pp').innerHTML = R.paused ? I.resume : I.pause; if (R.paused) stopAudio(); };
    $('#rn').onclick = () => { R.jump = 1; stopAudio(); };
    $('#rp').onclick = () => { R.jump = -1; stopAudio(); };
    onKey = e => { if (e.key === ' ') { e.preventDefault(); $('#pp').click(); } else if (e.key === 'ArrowLeft') $('#rn').click(); else if (e.key === 'ArrowRight') $('#rp').click(); };
    const alive = () => { if (my !== RUN) throw new Error('stop'); };
    const hold = async () => { while (R.paused) { alive(); await sleep(100); } alive(); };
    const wait = async (ms, onT) => { let left = ms; while (left > 0 && !R.jump) { alive(); await sleep(100); if (!R.paused) { left -= 100; onT(left / ms, left); } } };
    try {
      while (i < items.length) {
        const it = items[i];
        R.jump = 0; setP(i / items.length);
        $('#rw').textContent = it.en; $('#rw').classList.toggle('sentw', it.k === 's');
        $('#rf').textContent = it.fa;
        $('#rc').textContent = `${P(i + 1)} از ${P(items.length)}`;
        introduce(it.id);
        for (let r = 0; r < st.reps && !R.jump; r++) {
          $('#dots').innerHTML = Array.from({length: st.reps}, (_, k) => `<i class="${k < r ? 'd' : k === r ? 'n' : ''}"></i>`).join('');
          await hold();
          $('#ph').textContent = 'گوش کن'; $('#secs').textContent = ''; arc.classList.remove('you'); setArc(1);
          await speak(it.en, st.rate); alive();
          if (R.jump) break;
          await hold();
          const g = gapFor(it) * 1000;
          $('#ph').textContent = 'حالا تو بگو'; arc.classList.add('you'); setArc(1); $('#secs').textContent = P(Math.ceil(g / 1000));
          await wait(g, (f, left) => { setArc(f); $('#secs').textContent = P(Math.ceil(left / 1000)); });
        }
        i = R.jump === -1 ? Math.max(0, i - 1) : i + 1;
      }
      save();
      finish(u, 'repeat', 0, 0, Math.max(5, Math.round(items.length * st.reps / 2)));
    } catch (e) { if (e.message !== 'stop') console.error(e); }
  }
  u.replay = () => repeatAct(u);
  draw();
}

/* ---------- shared tile puzzle ---------- */
function chunks(w) {
  const flat = w.replace(/ /g, '');
  if (flat.length <= 8) return [...flat];
  return w.split(' ').flatMap(x => {
    if (x.length <= 3) return [x];
    const out = []; let s = x;
    while (s.length > 4) { out.push(s.slice(0, 3)); s = s.slice(3); }
    if (s.length === 4) out.push(s.slice(0, 2), s.slice(2)); else out.push(s);
    return out;
  });
}
// Generic tile puzzle: parts = correct order, extra = distractors, join = '' or ' '.
function tilePuzzle(sb, {prompt, parts, extra = [], join, auto, onDone, sayText}) {
  const target = parts.join(join);
  let tiles = shuffle([...parts, ...extra].map(t => ({t})));
  if (tiles.length > 1 && !extra.length && tiles.map(x => x.t).join(join) === target) tiles = [...tiles.slice(1), tiles[0]];
  let ans = [], tries = 0, hinted = false, locked = false;
  sb.innerHTML = `<div class="puz">${prompt}
    <div class="row c"><button class="btn round sm" id="pl" aria-label="پخش">${I.play}</button><button class="btn ghost sm" id="sl">آهسته</button><button class="btn ghost sm" id="hn">راهنما</button><button class="btn ghost sm" id="cl">پاک کردن</button></div>
    <div class="ans en" dir="ltr" id="ans"></div><div class="bank en" dir="ltr" id="bank"></div>
    <div class="fb" id="fb"></div></div>`;
  const draw = () => {
    $('#ans').innerHTML = ans.length ? ans.map((ti, p) => `<button class="tile" data-p="${p}">${esc(tiles[ti].t)}</button>`).join('') : '<span class="ph">قطعه‌ها را به ترتیب اینجا بچین</span>';
    $('#bank').innerHTML = tiles.map((x, ti) => `<button class="tile" data-t="${ti}" ${ans.includes(ti) ? 'disabled' : ''}>${esc(x.t)}</button>`).join('');
  };
  const check = () => {
    const got = ans.map(ti => tiles[ti].t).join(join);
    const box = $('#ans');
    if (got.toLowerCase() === target.toLowerCase()) {
      locked = true; box.classList.add('ok');
      $('#fb').className = 'fb ok'; $('#fb').innerHTML = `درست! ${en(sayText)}`;
      speak(sayText).then(() => setTimeout(() => onDone(tries === 0 && !hinted ? 2 : 1), 350));
    } else {
      tries++; box.classList.remove('no'); void box.offsetWidth; box.classList.add('no');
      if (tries < 2) {
        $('#fb').className = 'fb no'; $('#fb').textContent = 'نزدیک بود؛ یک بار دیگر امتحان کن.';
        locked = true; setTimeout(() => { ans = []; locked = false; box.classList.remove('no'); draw(); }, 700);
      } else {
        locked = true;
        $('#fb').className = 'fb no';
        $('#fb').innerHTML = `جواب درست: ${en(sayText)}<div class="row c" style="margin-top:10px"><button class="btn" id="go">ادامه</button></div>`;
        speak(sayText);
        $('#go').onclick = () => onDone(0);
      }
    }
  };
  $('#bank').onclick = e => { const b = e.target.closest('[data-t]'); if (!b || locked) return; ans.push(+b.dataset.t); draw(); if (auto && ans.length === parts.length) check(); };
  $('#ans').onclick = e => { const b = e.target.closest('[data-p]'); if (!b || locked) return; ans.splice(+b.dataset.p, 1); draw(); };
  $('#pl').onclick = () => speak(sayText);
  $('#sl').onclick = () => speak(sayText, 0.6);
  $('#cl').onclick = () => { if (!locked) { ans = []; draw(); } };
  $('#hn').onclick = () => {
    if (locked) return;
    hinted = true;
    let k = 0; while (k < ans.length && tiles[ans[k]].t === parts[k]) k++;
    ans = ans.slice(0, k);
    const ti = tiles.findIndex((x, j) => x.t === parts[k] && !ans.includes(j));
    if (ti >= 0) ans.push(ti);
    draw();
    if (ans.length === parts.length) check();
  };
  draw();
}

/* ---------- 3. word puzzle ---------- */
function wordPuzzle(u) {
  const items = shuffle(u.words).slice(0, 10);
  let i = 0, score = 0;
  const sb = shell(u, 'پازل کلمه');
  const q = () => {
    if (i >= items.length) return finish(u, 'wpuz', score, items.length, score * 3);
    const it = items[i]; setP(i / items.length);
    tilePuzzle(sb, {
      prompt: `<p class="mut">این کلمه را با قطعه‌ها بساز</p><div class="mean big">${esc(it.fa)}</div>`,
      parts: chunks(it.en), join: '', auto: true, sayText: it.en,
      onDone: g => { grade(it.id, g); if (g) score++; i++; q(); }
    });
    speak(it.en);
  };
  u.replay = () => wordPuzzle(u);
  q();
}

/* ---------- 4. sentence puzzle ---------- */
function sentPuzzle(u) {
  const items = shuffle(u.sents);
  const adv = u.lv[0] === 'B';
  let i = 0, score = 0;
  const sb = shell(u, 'پازل جمله');
  const q = () => {
    if (i >= items.length) return finish(u, 'spuz', score, items.length, score * 3);
    const it = items[i]; setP(i / items.length);
    const toks = it.en.split(' ');
    const norm = t => t.replace(/[^\w']/g, '').toLowerCase();
    let extra = [];
    if (adv) {
      const pool = u.sents.filter(s => s !== it).flatMap(s => s.en.split(' ')).filter(t => !toks.some(x => norm(x) === norm(t)) && norm(t).length > 2);
      if (pool.length) extra = [pool[Math.random() * pool.length | 0]];
    }
    tilePuzzle(sb, {
      prompt: `<p class="mut">جمله را بچین${adv ? ' (یک کلمه‌ی اضافه هم هست)' : ''} · الگو: ${en(u.pat.en)}</p><div class="mean big">${esc(it.fa)}</div>`,
      parts: toks, extra, join: ' ', auto: true, sayText: it.en,
      onDone: g => { grade(it.id, g); if (g) score++; i++; q(); }
    });
    if (!adv) speak(it.en);
  };
  u.replay = () => sentPuzzle(u);
  q();
}

/* ---------- 5. match ---------- */
function matchAct(u) {
  const pool = shuffle(u.words), rounds = [];
  for (let k = 0; k < pool.length; k += 5) rounds.push(pool.slice(k, k + 5));
  if (rounds.length > 1 && rounds[rounds.length - 1].length < 3) rounds[rounds.length - 2].push(...rounds.pop());
  const clean = new Set(pool.map(x => x.id)), t0 = Date.now(), my = RUN + 1;
  let r = 0, miss = 0;
  const sb = shell(u, 'جفت‌سازی سریع');
  RUN = my;
  const tick = setInterval(() => { const el = $('#tm'); if (my !== RUN || !el) { clearInterval(tick); return; } el.textContent = P(Math.floor((Date.now() - t0) / 1000)); }, 500);
  const round = () => {
    if (r >= rounds.length) {
      clearInterval(tick);
      pool.forEach(it => grade(it.id, clean.has(it.id) ? 2 : 0));
      return finish(u, 'match', clean.size, pool.length, clean.size * 2);
    }
    const set = rounds[r]; setP(r / rounds.length);
    const L = shuffle(set), Rr = shuffle(set);
    let sel = null, left = set.length;
    sb.innerHTML = `<div class="match">
      <p class="mut row sp"><span>هر کلمه را به معنی‌اش وصل کن</span><span>زمان: <b id="tm">${P(Math.floor((Date.now() - t0) / 1000))}</b> ثانیه · خطا: <b id="ms">${P(miss)}</b></span></p>
      <div class="cols" id="cols"><div class="col">${Rr.map(x => `<button class="mt" data-s="f" data-id="${x.id}">${esc(x.fa)}</button>`).join('')}</div>
      <div class="col">${L.map(x => `<button class="mt en" dir="ltr" data-s="e" data-id="${x.id}">${esc(x.en)}</button>`).join('')}</div></div></div>`;
    $('#cols').onclick = e => {
      const b = e.target.closest('.mt'); if (!b || b.disabled) return;
      if (b.dataset.s === 'e') speak(ITEMS[b.dataset.id].en);
      if (!sel || sel.dataset.s === b.dataset.s) { if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
      const a = sel; sel = null; a.classList.remove('sel');
      if (a.dataset.id === b.dataset.id) {
        [a, b].forEach(x => { x.classList.add('ok'); x.disabled = true; });
        if (--left === 0) { r++; setTimeout(round, 450); }
      } else {
        miss++; $('#ms').textContent = P(miss);
        const eb = a.dataset.s === 'e' ? a : b; clean.delete(eb.dataset.id);
        [a, b].forEach(x => { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); });
      }
    };
  };
  u.replay = () => matchAct(u);
  round();
}

/* ---------- 6. listening quiz ---------- */
function listenAct(u) {
  const qs = shuffle([
    ...shuffle(u.words).slice(0, 6).map(it => ({it, m: Math.random() < 0.7 ? 'a' : 'b'})),
    ...shuffle(u.sents).slice(0, 4).map(it => ({it, m: Math.random() < 0.6 ? 'a' : 'b'}))
  ]);
  let i = 0, score = 0;
  const sb = shell(u, 'آزمون شنیداری');
  const q = () => {
    if (i >= qs.length) return finish(u, 'listen', score, qs.length, score * 2);
    const {it, m} = qs[i]; setP(i / qs.length);
    const same = (it.k === 'w' ? u.words : u.sents).filter(x => x.id !== it.id);
    const opts = shuffle([it, ...shuffle(same).slice(0, 3)]);
    let locked = false;
    sb.innerHTML = `<div class="quiz">
      ${m === 'a'
        ? `<p class="mut">گوش کن و معنی درست را انتخاب کن</p><div class="row c"><button class="btn round xl" id="pl" aria-label="پخش">${I.play}</button><button class="btn ghost" id="sl">آهسته</button></div>`
        : `<p class="mut">معادل انگلیسی را انتخاب کن</p><div class="mean big">${esc(it.fa)}</div>`}
      <div class="opts" id="op">${opts.map(o => `<button class="opt ${m === 'b' ? 'en' : ''}" data-id="${o.id}" ${m === 'b' ? 'dir="ltr"' : ''}>${esc(m === 'a' ? o.fa : o.en)}</button>`).join('')}</div>
      <div class="fb" id="fb"></div></div>`;
    if (m === 'a') { $('#pl').onclick = () => speak(it.en); $('#sl').onclick = () => speak(it.en, 0.6); speak(it.en); }
    $('#op').onclick = e => {
      const b = e.target.closest('.opt'); if (!b || locked) return;
      locked = true;
      const ok = b.dataset.id === it.id;
      b.classList.add(ok ? 'ok' : 'no');
      if (!ok) $(`.opt[data-id="${it.id}"]`).classList.add('ok');
      if (ok) score++;
      grade(it.id, ok ? 2 : 0);
      const fb = $('#fb');
      fb.className = 'fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = `${ok ? 'درست!' : 'جواب درست:'} ${en(it.en)} · ${esc(it.fa)}${ok ? '' : '<div class="row c" style="margin-top:10px"><button class="btn" id="go">ادامه</button></div>'}`;
      const nextQ = () => { i++; q(); };
      const my = RUN;
      if (ok) speak(it.en).then(() => setTimeout(() => { if (my === RUN) nextQ(); }, 300));
      else { speak(it.en); $('#go').onclick = nextQ; }
    };
  };
  u.replay = () => listenAct(u);
  q();
}

/* ---------- review (spaced repetition flashcards) ---------- */
function review(reverse) {
  const due = dueList().sort((a, b) => S.srs[a].due - S.srs[b].due);
  if (!due.length) {
    const fut = Object.values(S.srs).map(r => r.due).filter(d => d > Date.now()).sort((a, b) => a - b)[0];
    const nu = nextUnit();
    app.innerHTML = `<section class="band" style="${style('B1')}"><div class="empty">
      ${I.cup}<h2>امروز مروری نمانده</h2>
      <p class="mut">${Object.keys(S.srs).length ? `مرور بعدی تا ${ivText(fut - Date.now())} دیگر. حافظه‌ات دارد کار را تثبیت می‌کند.` : 'هنوز کلمه‌ای یاد نگرفته‌ای. با قدم «کشف» در اولین واحد شروع کن؛ هر کلمه خودش به صف مرور می‌آید.'}</p>
      <a class="btn big" href="#unit-${nu.id}" style="${style(nu.lv)}">ادامه‌ی مسیر: ${esc(nu.fa)}</a></div></section>`;
    return;
  }
  const queue = shuffle(due.slice(0, 20)), total = queue.length, retried = new Set();
  let done = 0, good = 0;
  const pseudo = {id: null, fa: 'مرور هوشمند', lv: 'B1', replay: () => review(reverse)};
  const sb = shell(pseudo, 'مرور با فاصله', `${P(due.length)} آیتم سررسید شده`);
  const card = () => {
    if (!queue.length) return finish(pseudo, null, good, total, good * 2 + 5);
    const id = queue[0], it = ITEMS[id];
    setP(done / total);
    sb.style.setProperty('--c', lvColor(it.lv));
    sb.innerHTML = `<div class="flash" style="${style(it.lv)}">
      <span class="mut">${it.lv} · ${esc(UNIT[it.unit].fa)}</span>
      ${reverse ? `<div class="mean big">${esc(it.fa)}</div>` : `<div class="word ${it.k === 's' ? 'sentw' : ''}">${esc(it.en)}</div>`}
      <div id="back" hidden>${reverse ? `<div class="word ${it.k === 's' ? 'sentw' : ''}">${esc(it.en)}</div>` : `<div class="mean big">${esc(it.fa)}</div>`}</div>
      <div class="row c"><button class="btn round sm" id="pl" aria-label="پخش">${I.play}</button>
        <button class="btn" id="show">نمایش جواب</button></div>
      <div class="grades" id="gr" hidden>
        ${[['بلد نبودم', '#e23a3d', 0], ['سخت', '#f08a00', 1], ['خوب', '#11a052', 2], ['آسان', '#1180c8', 3]].map(([t, c, q]) =>
          `<button style="background:${c}" data-q="${q}">${t}<small>${ivText(nextState(id, q).due - Date.now())}</small></button>`).join('')}
      </div></div>
      <p class="mut" style="text-align:center;margin-top:12px">اول در ذهن جواب بده، بعد نگاه کن. صادقانه نمره بده تا زمان‌بندی دقیق بماند.</p>
      <div class="row c"><button class="btn ghost sm" id="rev">${reverse ? 'جهت: انگلیسی ← فارسی' : 'جهت: فارسی ← انگلیسی'}</button></div>`;
    const reveal = () => { $('#back').hidden = false; $('#gr').hidden = false; $('#show').hidden = true; if (reverse) speak(it.en); };
    $('#pl').onclick = () => speak(it.en);
    $('#show').onclick = reveal;
    $('#rev').onclick = () => review(!reverse);
    $('#gr').onclick = e => {
      const b = e.target.closest('[data-q]'); if (!b) return;
      const q = +b.dataset.q;
      grade(id, q); queue.shift();
      if (q === 0 && !retried.has(id)) { retried.add(id); queue.splice(Math.min(queue.length, 3), 0, id); }
      else { done++; if (q > 0) good++; }
      top(); card();
    };
    onKey = e => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!$('#show').hidden) reveal(); }
      else if ($('#gr') && !$('#gr').hidden && '1234'.includes(e.key)) $(`#gr [data-q="${+e.key - 1}"]`).click();
    };
    if (!reverse) speak(it.en);
  };
  card();
}

/* ---------- studio ---------- */
function studio() {
  const hard = Object.keys(S.srs).filter(id => ITEMS[id] && S.srs[id].bad > 0 && S.srs[id].b <= 2).map(id => ITEMS[id]);
  app.innerHTML = `
  <section class="band lvhead" style="${style('A2')}"><div class="wrap">
    <h1>استودیوی تکرار</h1>
    <p class="mut">هر واحد را انتخاب کن تا با تایمر، تعداد دور و سرعت دلخواه تکرار شود. مناسب برای ماشین، پیاده‌روی و قبل از خواب.</p>
  </div></section>
  <section class="band"><div class="wrap">
    ${hard.length ? `<div class="sect"><h2>کلمه‌های سخت من</h2><button class="btn" id="hard" style="${style('B2')}">تکرار ${P(hard.length)} آیتم سخت</button></div>` : ''}
    ${LV.map(l => `<div class="sect"><h2><span class="en">${l.id}</span> · ${l.fa}</h2></div>
      <div class="units" style="${style(l.id)}">${l.units.map(u => `<button class="unit" style="text-align:start;border:0" data-u="${u.id}">
        <span class="n">${P(u.n)}</span><h3>${esc(u.fa)}</h3><span class="en">${esc(u.en)}</span>
        <small>${P(u.words.length + u.sents.length)} عبارت برای تکرار</small></button>`).join('')}</div>`).join('')}
  </div></section>`;
  app.onclick = e => {
    const b = e.target.closest('[data-u]');
    if (b) { app.onclick = null; stopAll(); scrollTo(0, 0); repeatAct(UNIT[b.dataset.u]); }
  };
  if (hard.length) $('#hard').onclick = () => {
    app.onclick = null; stopAll();
    repeatAct({id: null, fa: 'کلمه‌های سخت من', lv: 'B2', words: hard.filter(x => x.k === 'w'), sents: hard.filter(x => x.k === 's')});
  };
}

/* ---------- stats ---------- */
function stats() {
  const recs = Object.entries(S.srs).filter(([id]) => ITEMS[id]);
  const box = [1, 2, 3, 4, 5, 6].map(b => recs.filter(([, r]) => r.b === b).length);
  const fresh = recs.filter(([, r]) => r.b === 0).length;
  const mx = Math.max(1, ...box, fresh);
  const days = Array.from({length: 7}, (_, k) => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + k);
    const end = +d + DAY;
    const n = recs.filter(([, r]) => (k === 0 ? r.due < end : r.due >= +d && r.due < end)).length;
    return {lab: k === 0 ? 'امروز' : k === 1 ? 'فردا' : d.toLocaleDateString('fa-IR', {weekday: 'long'}), n};
  });
  const dm = Math.max(1, ...days.map(x => x.n));
  const ok = recs.reduce((t, [, r]) => t + r.ok, 0), bad = recs.reduce((t, [, r]) => t + r.bad, 0);
  app.innerHTML = `
  <section class="band"><div class="wrap">
    <h1>پیشرفت تو</h1>
    <div class="kpis" style="margin-top:16px">
      <div><b>${P(S.xp)}</b><small class="mut">امتیاز کل</small></div>
      <div><b>${P(streakNow())}</b><small class="mut">روز پیاپی</small></div>
      <div><b>${P(recs.length)}</b><small class="mut">آیتم دیده‌شده از ${P(Object.keys(ITEMS).length)}</small></div>
      <div><b>${P(recs.filter(([, r]) => r.b >= 4).length)}</b><small class="mut">تثبیت‌شده (خانه‌ی ۴ به بعد)</small></div>
      <div><b>${ok + bad ? P(Math.round(ok / (ok + bad) * 100)) + '٪' : '—'}</b><small class="mut">دقت پاسخ‌ها</small></div>
    </div>
    <div class="sect"><h2>پیشرفت سطح‌ها</h2></div>
    <div class="bars">${LV.map(l => `<div class="brow" style="${style(l.id)}"><span><span class="en">${l.id}</span> ${l.fa}</span><div class="tr"><i style="width:${lvPct(l) * 100}%"></i></div><span>${P(Math.round(lvPct(l) * 100))}٪</span></div>`).join('')}</div>
    <div class="sect"><h2>خانه‌های لایتنر</h2><span class="mut">هر بار درست جواب بدهی، آیتم یک خانه جلو می‌رود و دیرتر برمی‌گردد.</span></div>
    <div class="boxes" style="${style('B1')}">
      <div><b>${P(fresh)}</b><i style="height:${fresh / mx * 100}%;background:var(--pan2)"></i><small>تازه</small></div>
      ${box.map((n, k) => `<div><b>${P(n)}</b><i style="height:${n / mx * 100}%;opacity:${0.4 + k * 0.12}"></i><small>خانه‌ی ${P(k + 1)}<br>${P(IV[k + 1])} روز</small></div>`).join('')}
    </div>
    <div class="sect"><h2>مرورهای هفت روز آینده</h2></div>
    <div class="bars">${days.map(x => `<div class="brow" style="${style('A1')}"><span>${x.lab}</span><div class="tr"><i style="width:${x.n / dm * 100}%"></i></div><span>${P(x.n)}</span></div>`).join('')}</div>
  </div></section>`;
}

/* ---------- prefs ---------- */
function prefs() {
  loadVoices();
  app.innerHTML = `
  <section class="band"><div class="wrap form">
    <h1>تنظیمات</h1>
    <div><label for="voice">صدای انگلیسی</label>
      <select id="voice"><option value="">پیش‌فرض (آمریکایی اگر موجود باشد)</option>${voices.map(v => `<option value="${esc(v.name)}" ${v.name === S.set.voice ? 'selected' : ''}>${esc(v.name)} · ${esc(v.lang)}</option>`).join('')}</select>
      ${voices.length ? '' : '<p class="note" style="margin-top:8px">مرورگر هنوز صدای انگلیسی معرفی نکرده. در کروم، اج یا سافاری صداهای بیشتری هست؛ در اندروید از تنظیمات «تبدیل متن به گفتار» صدای انگلیسی نصب کن.</p>'}</div>
    <div><label for="rate">سرعت پیش‌فرض صدا: <b id="rateV">${P(S.set.rate)}</b></label><input type="range" id="rate" min="0.5" max="1.2" step="0.05" value="${S.set.rate}"></div>
    <div class="row"><button class="btn" id="test" style="${style('B1')}">${I.play} آزمایش صدا</button></div>
    <div><label for="goal">هدف روزانه (امتیاز)</label>
      <select id="goal">${[30, 60, 100, 150].map(g => `<option value="${g}" ${g === S.set.goal ? 'selected' : ''}>${P(g)} امتیاز · ${['سبک', 'معمولی', 'جدی', 'فشرده'][[30, 60, 100, 150].indexOf(g)]}</option>`).join('')}</select></div>
    <div><label for="size">اندازه‌ی متن (برای کودکان و بزرگسالان)</label>
      <select id="size">${[[0.9, 'کوچک'], [1, 'معمولی'], [1.15, 'بزرگ'], [1.3, 'خیلی بزرگ']].map(([v, t]) => `<option value="${v}" ${v === S.set.size ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    <p class="note">پیشرفت فقط در همین مرورگر و همین دستگاه ذخیره می‌شود.</p>
    <div id="rz"><button class="btn ghost" id="reset">پاک کردن همه‌ی پیشرفت</button></div>
  </div></section>`;
  $('#voice').onchange = e => { S.set.voice = e.target.value; save(); speak('Hello! Nice to meet you.'); };
  $('#rate').oninput = e => { S.set.rate = +e.target.value; $('#rateV').textContent = P(S.set.rate); save(); };
  $('#test').onclick = () => speak("Hello! I'm your English voice. Let's practice together.");
  $('#goal').onchange = e => { S.set.goal = +e.target.value; save(); };
  $('#size').onchange = e => { S.set.size = +e.target.value; save(); applySize(); };
  $('#reset').onclick = () => {
    $('#rz').innerHTML = '<p>مطمئنی؟ همه‌ی امتیازها و زمان‌بندی مرورها پاک می‌شود.</p><div class="row"><button class="btn danger" id="yes">بله، پاک کن</button><button class="btn ghost" id="no">انصراف</button></div>';
    $('#yes').onclick = () => { S = {...S, srs: {}, xp: 0, streak: {last: '', n: 0}, steps: {}, day: {d: '', xp: 0}}; save(); location.hash = '#home'; route(); };
    $('#no').onclick = () => prefs();
  };
}

addEventListener('claude:export', e => {
  if (e.detail && e.detail.setRows) e.detail.setRows('#app', Object.values(ITEMS).map(it => ({'سطح': it.lv, 'واحد': UNIT[it.unit].fa, 'انگلیسی': it.en, 'فارسی': it.fa})));
});

route();
}
