// Qadam English — app (plain script, no build step).
{
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const en = t => `<span class="en" lang="en" dir="ltr">${esc(t)}</span>`;
// Persian-script pronunciation from pron.js: {..} stressed syllable, [..] a sound Persian lacks.
const prHTML = t => {
  const p = typeof PRON === 'object' && PRON[t];
  if (!p || (typeof S === 'object' && S.set && S.set.pron === false)) return '';
  return esc(p).replace(/\{([^}]*)\}/g, '<b>$1</b>').replace(/\[([^\]]*)\]/g, '<i title="این صدا در فارسی نیست؛ به صدای اصلی گوش کنید">$1</i>');
};
const pr = (t, cls = '') => { const h = prHTML(t); return h ? `<div class="pr ${cls}" dir="rtl" lang="fa">${h}</div>` : ''; };

/* ---------- icons ---------- */
const ic = d => `<svg viewBox="0 0 24 24" class="i" aria-hidden="true"><path d="${d}"/></svg>`;
const fi = d => `<svg viewBox="0 0 24 24" class="f" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  home: ic('M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'),
  course: ic('M12 3 2 8l10 5 10-5-10-5zM2 13l10 5 10-5M2 18l10 5 10-5'),
  review: ic('M20 11a8 8 0 0 0-14.3-4.9L4 8M4 3v5h5M4 13a8 8 0 0 0 14.3 4.9L20 16M20 21v-5h-5'),
  mic: ic('M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3'),
  user: ic('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0'),
  x: ic('M6 6l12 12M18 6 6 18'),
  back: ic('M9 6l6 6-6 6'),
  fwd: ic('M15 6l-6 6 6 6'),
  check: ic('M5 12.5l4.5 4.5L19 7'),
  lock: ic('M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11'),
  bulb: ic('M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.6.6.8 1.3.8 2.4h6c0-1.1.2-1.8.8-2.4A6 6 0 0 0 12 3z'),
  eye: ic('M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'),
  ear: ic('M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-5.5 1.6M10 9a2 2 0 0 1 4 0'),
  puzzle: ic('M10 3h4v3a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V3h7z'),
  link: ic('M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'),
  text: ic('M4 6h16M4 12h10M4 18h13'),
  mirror: ic('M12 3v18M4 7h5M4 12h3M4 17h5M15 7h5M17 12h3M15 17h5'),
  chat: ic('M4 5h16v11H9l-5 4zM8 10h8M8 13h5'),
  send: ic('M4 12 20 4l-6 16-3-7z'),
  brief: ic('M3 8h18v12H3zM8 8V5h8v3M3 13h18'),
  plane: ic('M2.5 13.5 21 4l-4.5 16-4.2-6.3-6.8-.2z'),
  grad: ic('M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6'),
  globe: ic('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18'),
  heart: ic('M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9z'),
  clock: ic('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'),
  target: ic('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01'),
  spark: ic('M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6'),
  phone: ic('M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2'),
  play: fi('M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5z'),
  pause: fi('M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'),
  vol: ic('M4 9v6h4l5 4V5L8 9H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11'),
  cal: ic('M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'),
  flame: fi('M13.5.7s.7 2.6.7 4.7c0 2-1.3 3.6-3.3 3.6S7.5 7.4 7.5 5.4l.03-.36C5.5 7.5 4.3 10.6 4.3 14a7.7 7.7 0 0 0 15.4 0C19.7 7.6 16.6 2.4 13.5.7zM11.7 20c-1.8 0-3.2-1.4-3.2-3.1 0-1.6 1-2.8 2.8-3.1 1.8-.4 3.6-1.2 4.6-2.6.4 1.3.6 2.6.6 4 0 2.6-2.1 4.8-4.8 4.8z')
};
const MARK = '<svg viewBox="0 0 32 32" class="mark" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#2d2468"/><rect x="7" y="18" width="5" height="7" rx="1.6" fill="#fff" opacity=".5"/><rect x="13.5" y="12.5" width="5" height="12.5" rx="1.6" fill="#fff" opacity=".8"/><rect x="20" y="7" width="5" height="18" rx="1.6" fill="#ff5b36"/></svg>';
const ART = '<svg viewBox="0 0 300 240" class="hero-art" aria-hidden="true"><rect x="20" y="150" width="56" height="70" rx="14" fill="#fff" opacity=".12"/><rect x="88" y="112" width="56" height="108" rx="14" fill="#fff" opacity=".2"/><rect x="156" y="70" width="56" height="150" rx="14" fill="#fff" opacity=".32"/><rect x="224" y="24" width="56" height="196" rx="14" fill="#9d8fff" opacity=".55"/><circle cx="252" cy="58" r="10" fill="#fff"/></svg>';

/* ---------- course ---------- */
const LVI = {A1: 0, A2: 1, B1: 2, B2: 3};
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
/* visual layer: concrete nouns get one monoline icon (icons.js, built by tools/build_icons.py);
   colour words get a swatch; abstract words, phrases and sentences get none, so the text has the room. */
const HAS_ICO = typeof ICO !== 'undefined';
UNITS.forEach(u => u.words.forEach(it => { it.ico = HAS_ICO ? ICO[it.id] : null; }));
const pic = (it, c = '') => {
  const v = it && it.ico; if (!v) return '';
  return v[0] === '#' ? `<span class="ico sw ${c}" style="--sw:${v}" aria-hidden="true"></span>`
    : `<span class="ico ${c}" aria-hidden="true"><svg viewBox="0 0 24 24">${ICO_SVG[v]}</svg></span>`;
};
const two = n => String(n).padStart(2, '0');
const cov = (u, c = '') => `<span class="utile ${c}" aria-hidden="true"><b>${u.lv}</b><i>${two(u.n)}</i></span>`;
const lvc = id => `var(--${id || 'B1'})`;
const lvOn = id => id === 'A1' ? '#1b1540' : '#fff';
const sty = id => `--c:${lvc(id)};--on:${lvOn(id)}`;

const STEPS = [
  {k: 'learn', fa: 'آشنایی', d: 'کلمه، صدا و معنی؛ دسته‌های کوچک', min: 3, ic: I.eye},
  {k: 'repeat', fa: 'تکرار با تایمر', d: 'گوش کنید، مکث، بلند تکرار کنید', min: 4, ic: I.mic},
  {k: 'wpuz', fa: 'ساخت کلمه', d: 'املای کلمه را از قطعه‌ها بسازید', min: 3, ic: I.puzzle},
  {k: 'mirror', fa: 'پازل آینه', d: 'ترتیب فارسی را به انگلیسی برگردان؛ با رنگ نقش‌ها', min: 4, ic: I.mirror, has: u => typeof MIRROR !== 'undefined' && !!MIRROR[u.id], sig: true},
  {k: 'spuz', fa: 'ساخت جمله', d: 'جمله را با الگوی واحد بچینید', min: 4, ic: I.text},
  {k: 'match', fa: 'جفت‌سازی', d: 'کلمه را به معنی وصل کنید', min: 2, ic: I.link},
  {k: 'listen', fa: 'درک شنیداری', d: 'گوش کنید و معنی را تشخیص دهید', min: 3, ic: I.ear},
  {k: 'talk', fa: 'گفت‌وگو', d: 'با هم‌صحبت هوشمند صحبت کنید؛ خطاها به فارسی اصلاح می‌شود', min: 5, ic: I.chat, has: u => typeof BOT !== 'undefined' && !!BOT[u.id], sig: true}
];
const GOALS = [
  ['work', 'کار و پیشرفت شغلی', 'جلسه، ایمیل، مذاکره', I.brief],
  ['move', 'مهاجرت و زندگی در خارج', 'ارتباط روزمره با اعتمادبه‌نفس', I.globe],
  ['study', 'آیلتس و تحصیل', 'پایه‌ی محکم واژگان و ساختار', I.grad],
  ['travel', 'سفر', 'فرودگاه، هتل، خرید، مسیر', I.plane],
  ['self', 'علاقه و رشد شخصی', 'فیلم، کتاب، آدم‌های تازه', I.heart]
];
const MINS = [[5, 'سبک'], [10, 'منظم'], [15, 'جدی'], [20, 'فشرده']];

/* ---------- storage ---------- */
const KEY = 'qadam.v1';
const dstr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => dstr(new Date());
let S = {srs: {}, xp: 0, tm: {}, streak: {last: '', n: 0}, steps: {}, day: {d: '', xp: 0}, hist: {},
  prof: {done: false, goal: '', mins: 10, start: 'A1'}, set: {rate: 0.9, voice: '', reps: 3, gap: 0, size: 1, pron: true}};
try {
  const o = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (o) {
    S = {...S, ...o, set: {...S.set, ...(o.set || {})}, streak: {...S.streak, ...(o.streak || {})}, day: {...S.day, ...(o.day || {})}, hist: o.hist || {}, prof: {...S.prof, ...(o.prof || {})}};
    if (!o.prof && Object.keys(S.srs).length) S.prof.done = true; // users of the first version skip onboarding
  }
} catch (e) { /* storage unavailable */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };
const applySize = () => { document.documentElement.style.fontSize = (S.set.size * 100) + '%'; };
applySize();
S.tm = S.tm || {};
/* Study time: counted in 5-second ticks only while a lesson is open, the page is visible and the
   learner acted (or audio played) in the last 90 seconds. SES holds the current step's figures. */
let ACT_T = Date.now(), SES = null;
const touch = () => { ACT_T = Date.now(); };
['pointerdown', 'keydown'].forEach(e => addEventListener(e, touch, {passive: true}));
setInterval(() => {
  if (!SES || document.hidden || Date.now() - ACT_T > 9e4) return;
  const t = today(); S.tm[t] = (S.tm[t] || 0) + 5; SES.sec += 5;
  if (SES.sec % 30 === 0) save();
}, 5000);
const newSes = () => ({sec: 0, ids: new Set()});
const dayMin = (d = today()) => Math.floor((S.tm[d] || 0) / 60);
const studied = d => (S.tm[d] || 0) > 0 || (S.hist[d] || 0) > 0;

/* ---------- spaced repetition ---------- */
const DAY = 864e5;
const IV = [0, 1, 2, 4, 8, 16, 35];
function introduce(id) { if (SES) SES.ids.add(id); if (!S.srs[id]) S.srs[id] = {b: 0, due: Date.now(), ok: 0, bad: 0}; }
function nextState(id, q) {
  const r = {...(S.srs[id] || {b: 0, due: 0, ok: 0, bad: 0})};
  if (q === 0) { r.b = 1; r.due = Date.now() + 10 * 6e4; r.bad++; return r; }
  r.b = Math.max(1, Math.min(6, r.b + (q === 1 ? 0 : q === 2 ? 1 : 2)));
  r.due = Date.now() + IV[r.b] * DAY * (q === 1 ? 0.5 : 1);
  r.ok++;
  return r;
}
function grade(id, q) { if (SES) SES.ids.add(id); S.srs[id] = nextState(id, q); save(); }
const ivText = ms => { const m = ms / 6e4; if (m < 60) return `${P(Math.max(1, Math.round(m)))} دقیقه`; const d = ms / DAY; return d < 1 ? `${P(Math.round(d * 24))} ساعت` : `${P(Math.round(d))} روز`; };
const dueList = () => { const now = Date.now(); return Object.keys(S.srs).filter(id => ITEMS[id] && S.srs[id].due <= now); };

/* ---------- progress ---------- */
function addXP(n) {
  const t = today();
  if (S.day.d !== t) S.day = {d: t, xp: 0};
  S.day.xp += n; S.xp += n; S.hist[t] = (S.hist[t] || 0) + n;
  if (S.streak.last !== t) {
    const y = new Date(); y.setDate(y.getDate() - 1);
    S.streak.n = S.streak.last === dstr(y) ? S.streak.n + 1 : 1;
    S.streak.last = t;
  }
  save();
}
const streakNow = () => { const y = new Date(); y.setDate(y.getDate() - 1); return (S.streak.last === today() || S.streak.last === dstr(y)) ? S.streak.n : 0; };
const dayXP = () => S.day.d === today() ? S.day.xp : 0;
const stepsOf = id => S.steps[id] || {};
const uSteps = u => STEPS.filter(s => !s.has || s.has(u));
const unitPct = u => uSteps(u).filter(s => stepsOf(u.id)[s.k]).length / uSteps(u).length;
const unitDone = u => unitPct(u) === 1;
const lvPct = l => l.units.reduce((t, u) => t + unitPct(u), 0) / l.units.length;
function markStep(id, k) { S.steps[id] = {...stepsOf(id), [k]: true}; save(); }
// The whole course is open: learners may start or jump anywhere. S.prof.start only sets
// where the daily lesson ("today") picks up.
const unlocked = () => true;
const lvOpen = () => true;
function setStart(lv) { S.prof.start = lv; save(); }
const nextUnit = () => UNITS.filter(u => LVI[u.lv] >= LVI[S.prof.start]).find(u => !unitDone(u)) || UNITS[UNITS.length - 1];
const nextStep = u => uSteps(u).find(s => !stepsOf(u.id)[s.k]);

/* ---------- audio ---------- */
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
    const v = voices.find(x => /en[-_]US/i.test(x.lang)) || voices[0];
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.rate = rate;
    let done = false;
    const fin = () => { if (!done) { done = true; clearTimeout(t); res(); } };
    const t = setTimeout(fin, 1800 + text.length * 120 / rate);
    u.onend = fin; u.onerror = fin;
    try { synth.speak(u); } catch (e) { fin(); }
  });
}
// Recorded audio: one small MP3 per clip and speed tier, audio/c/<id>.mp3 and <id>-1..3.mp3
// (tools/build_audio_kokoro.py). No sprite to download first and no seeking, so a clip starts at once and
// never loses its first or last sound. A single <audio> element plays everything: it is unlocked by
// the first tap and, unlike Web Audio, it plays with the iPhone silent switch on.
const MAP = typeof AUDIO_MAP === 'object' ? AUDIO_MAP : {};
const AU = new Audio();
AU.preload = 'auto';
let auStop = null;
const patKey = t => t.replace(/…/g, '').replace(/·/g, ',').split(/\s+/).filter(Boolean).join(' ');
const clipOf = t => MAP[t] || MAP[patKey(t)];
function stopAudio() { if (auStop) auStop(); if (synth) synth.cancel(); }
// Speed tiers: 0 natural, 1 slow, 2 slower, 3 word by word. Each tier has its own clip,
// made by tools/build_audio_kokoro.py; the browser never changes their speed.
const tierOf = r => (r >= 0.75 ? 0 : r >= 0.55 ? 1 : r >= 0.4 ? 2 : 3);
const clipUrl = (e, k) => `audio/c/${e[0]}${k ? '-' + k : ''}.mp3`;
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older Safari */ }
function playClip(e, rate) {
  const k = tierOf(rate);
  return playUrl(clipUrl(e, k), e[1 + k] || 3, k ? 1 : Math.max(0.85, Math.min(1.15, rate / 0.9))); // natural tier: small speed nudge only
}
// Live text with no recording (the speaking partner's AI replies): the same human voice from
// /api/tts on the server; the phone's own voice only when that is not available (offline, file:).
const liveUrl = (text, rate) => `api/tts?r=${rate < 0.75 ? 0.75 : 1}&t=${encodeURIComponent(text)}`;
function playUrl(url, dur, pr) {
  return new Promise(res => {
    let guard, finished = false;
    const end = r => {
      if (finished) return; finished = true; clearTimeout(guard);
      AU.onended = AU.onerror = null; AU.pause(); auStop = null; res(r);
    };
    auStop = () => end();
    AU.onended = () => { if (AU.ended) end(); }; // not for a late event of the clip before, when the same one starts again
    AU.onerror = () => end('fail');
    AU.defaultPlaybackRate = pr;
    if (AU.getAttribute('src') !== url) AU.src = url; else { try { AU.currentTime = 0; } catch (x) { /* not loaded yet */ } }
    AU.playbackRate = pr;
    const p = AU.play();
    // NotAllowedError: autoplay before the first tap; stay silent rather than fall back to robot speech.
    if (p && p.catch) p.catch(err => end(err && err.name === 'NotAllowedError' ? 'blocked' : 'fail'));
    guard = setTimeout(() => end(), (dur / pr + 8) * 1000);
  });
}
function speak(text, rate) {
  touch();
  stopAudio();
  rate = rate || S.set.rate;
  const e = clipOf(text);
  if (!e) {
    if (location.protocol !== 'https:' || !navigator.onLine || text.length > 300) return tts(text, rate);
    return playUrl(liveUrl(text, rate), 4 + text.length / 10, 1).then(r => (r === 'fail' ? tts(text, rate) : undefined));
  }
  warmNext(text, rate);
  return playClip(e, rate).then(r => (r === 'fail' ? tts(text, rate) : undefined));
}
// Prefetch: the unit's clips are fetched in the background (three at a time) so they play from the
// cache. Natural speed first; a slow tier as soon as that speed is chosen.
const WARM = new Set(), WQ = [];
let wq = 0, LASTU = null;
const pump = () => {
  while (wq < 3 && WQ.length) {
    const u = WQ.shift(); wq++;
    fetch(u).then(r => r.blob()).catch(() => WARM.delete(u)).finally(() => { wq--; pump(); });
  }
};
const warm = (url, first) => {
  if (location.protocol === 'file:' || WARM.has(url)) return;
  WARM.add(url); if (first) WQ.unshift(url); else WQ.push(url); pump();
};
const unitTexts = id => { const u = UNIT[id]; return u ? [...u.words, ...u.sents].map(x => x.en).concat(u.pat ? [u.pat.en] : []) : []; };
const warmUnit = (id, k) => unitTexts(id).forEach(t => { const e = clipOf(t); if (e) warm(clipUrl(e, k)); });
function warmNext(text, rate) { // the item after this one, at the same speed, jumps the queue
  if (!LASTU) return;
  const ts = unitTexts(LASTU), i = ts.indexOf(text), e = i >= 0 && clipOf(ts[i + 1] || '');
  if (e) warm(clipUrl(e, tierOf(rate)), true);
}
const preload = id => {
  if (!id || !UNIT[id]) return;
  LASTU = id; warmUnit(id, 0);
  const k = tierOf(curRate()); if (k) warmUnit(id, k);
};
addEventListener('pointerdown', function unlock() {
  removeEventListener('pointerdown', unlock, true);
  if (AU.getAttribute('src')) return;
  AU.src = 'audio/misc.mp3'; AU.muted = true;
  const p = AU.play();
  const done = () => { if (AU.getAttribute('src') === 'audio/misc.mp3') AU.pause(); AU.muted = false; };
  if (p && p.then) p.then(done, done); else done();
}, true);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]'); if (!b) return;
  const box = b.closest('.voice');
  if (b.classList.contains('seg-b')) {
    VS = +b.dataset.rate;
    if (LASTU && tierOf(VS)) warmUnit(LASTU, tierOf(VS));
    box.querySelectorAll('.seg-b').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
  }
  const rate = b.dataset.rate ? +b.dataset.rate : box ? curRate() : undefined;
  document.querySelectorAll('.voice.playing').forEach(x => x.classList.remove('playing'));
  if (box) box.classList.add('playing');
  const p = speak(b.dataset.say, rate);
  const off = () => box && box.classList.remove('playing');
  if (p && p.then) p.then(off, off); else off();
});

// Play button plus three slow speeds.
// Voice control: one play button plus a speed selector. The chosen speed sticks for the session,
// so the play button (and Enter) keep using it on the next card.
const SPEEDS = [[0.9, 'عادی'], [0.6, 'آهسته'], [0.45, 'آهسته‌تر'], [0.3, 'کلمه‌به‌کلمه']];
let VS = null; // speed chosen in the selector this session
const curRate = () => (VS == null ? S.set.rate : VS);
const sayBar = (t, icon) => `<div class="voice"><button class="play vp" data-say="${esc(t)}" aria-label="پخش">${icon || I.vol}<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>
  <div class="seg" role="radiogroup" aria-label="سرعت تلفظ">${SPEEDS.map(([r, l]) => { const on = tierOf(r) === tierOf(curRate()); return `<button class="seg-b${on ? ' on' : ''}" role="radio" aria-checked="${on}" data-say="${esc(t)}" data-rate="${r}">${l}</button>`; }).join('')}</div></div>`;

/* ---------- shell ---------- */
let RUN = 0, onKey = null;
addEventListener('keydown', e => { if (onKey && !e.target.closest('input,select,textarea')) onKey(e); });
function stopAll() { RUN++; onKey = null; stopAudio(); }
const view = $('#view');
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }
const NAV = [['home', 'امروز', I.home], ['course', 'دوره', I.course], ['review', 'مرور', I.review], ['practice', 'تمرین', I.mic], ['me', 'من', I.user]];
function chrome(cur) {
  const due = dueList().length;
  const items = NAV.map(([h, t, i]) => `<a href="#${h}" class="${cur === h ? 'on' : ''}">${i}<span>${t}</span>${h === 'review' && due ? `<i class="badge">${P(due)}</i>` : ''}</a>`).join('');
  $('#nav').innerHTML = items; $('#tabs').innerHTML = items;
  const dm = dayMin(), g = S.prof.mins;
  $('#sideFoot').innerHTML = `<div class="card" style="box-shadow:none;background:var(--sunk)">
    <div class="row between"><b>هدف امروز</b><small class="mut">${P(streakNow())} روز مطالعه</small></div>
    <div class="pips" style="margin:10px 0 6px"><i class="d" style="flex:none;width:${Math.min(100, dm / g * 100)}%"></i><i></i></div>
    <small class="mut">${P(Math.min(dm, g))} از ${P(g)} دقیقه</small></div>`;
}
let shown = '';
function route() {
  stopAll();
  if (!S.prof.done) { onboarding(); return; }
  closeStage(true);
  const h = location.hash.slice(1) || 'home', y = h === shown ? scrollY : 0;
  let m, cur = 'home'; shown = h;
  if ((m = h.match(/^(?:course|level)-(A1|A2|B1|B2)$/))) { cur = 'course'; course(m[1]); }
  else if (h === 'course') { cur = 'course'; course(nextUnit().lv); }
  else if ((m = h.match(/^unit-(A[12]|B[12])-(\d+)$/)) && UNIT[`${m[1]}-${m[2]}`]) { cur = 'course'; unit(UNIT[`${m[1]}-${m[2]}`]); }
  else if (h === 'review') { cur = 'review'; review(); }
  else if (h === 'practice' || h === 'studio') { cur = 'practice'; practice(); }
  else if (h === 'me' || h === 'stats' || h === 'prefs') { cur = 'me'; me(); }
  else home();
  chrome(cur);
  scrollTo(0, y);
}
addEventListener('hashchange', route);

/* ---------- today ---------- */
function home() {
  const u = nextUnit(), st = nextStep(u) || STEPS[0], started = unitPct(u) > 0;
  const hr = new Date().getHours();
  const hi = hr < 5 ? 'شب بخیر' : hr < 12 ? 'صبح بخیر' : hr < 17 ? 'روز بخیر' : 'عصر بخیر';
  const due = dueList().length, dx = dayMin(), g = S.prof.mins, n = streakNow();
  const left = uSteps(u).filter(s => !stepsOf(u.id)[s.k]).reduce((t, s) => t + s.min, 0);
  const C = 2 * Math.PI * 26, f = Math.min(1, dx / g);
  const wk = Array.from({length: 7}, (_, k) => { const d = new Date(); d.setDate(d.getDate() - 6 + k); const s = dstr(d); return {s, l: d.toLocaleDateString('fa-IR', {weekday: 'narrow'}), on: studied(s), t: k === 6}; });
  const pool = UNITS.filter(x => LVI[x.lv] <= LVI[S.prof.start]).flatMap(x => x.words);
  const dn = Math.floor(Date.now() / DAY), w = pool[dn % pool.length], wu = UNIT[w.unit];
  const ex = wu.sents.find(s => s.en.toLowerCase().includes(w.en.toLowerCase().split(' ')[0])) || wu.sents[dn % wu.sents.length];
  view.innerHTML = `
  <div class="greet fade"><h1>${hi}</h1><p>${dx >= g ? 'هدف امروز انجام شد. مرور بیشتر، یادگیری را پایدارتر می‌کند.' : `${P(g - dx)} دقیقه تا هدف امروز شما باقی مانده است.`}</p></div>
  <section class="hero fade" style="${sty(u.lv)}">
    <div>
      <span class="chip">${en(u.lv)} · واحد ${P(u.n)} · حدود ${P(left || 3)} دقیقه</span>
      <h1>${esc(u.fa)}</h1><span class="en">${esc(u.en)}</span>
      <div class="next"><div class="pips">${uSteps(u).map(s => `<i class="${stepsOf(u.id)[s.k] ? 'd' : ''}"></i>`).join('')}</div>
        <small>${unitDone(u) ? 'همه‌ی قدم‌ها انجام شده' : `قدم بعدی: ${st.fa}`}</small></div>
      <button class="btn accent big" id="hgo">${I.play}${started ? 'ادامه‌ی درس' : 'شروع درس امروز'}</button>
    </div>
    ${ART}
  </section>
  <div class="tiles fade">
    <div class="card tile-k"><span class="lab">${I.target}هدف روزانه</span>
      <div class="ringk"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" stroke="var(--sunk)"/><circle cx="30" cy="30" r="26" stroke="var(--brand-2)" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}"/></svg>
      <div><div class="num">${P(Math.min(dx, g))}<small> / ${P(g)}</small></div><small class="mut">دقیقه‌ی امروز</small></div></div></div>
    <div class="card tile-k"><span class="lab">${I.cal}روزهای مطالعه</span>
      <div class="num">${P(n)} <small>روز</small></div>
      <div class="week">${wk.map(x => `<span><i class="${x.on ? 'f' : ''} ${x.t && !x.on ? 't' : ''}"></i>${x.l}</span>`).join('')}</div></div>
    <a class="card tile-k t-rev" href="#review"><span class="lab">${I.review}مرور هوشمند</span>
      <div class="num">${P(due)} <small>مورد</small></div>
      <small class="mut">${due ? 'آماده‌ی مرور، پیش از فراموشی.' : 'در حال حاضر موردی برای مرور نیست.'}</small></a>
  </div>
  <div class="sect"><h2>کلمه‌ی امروز</h2><span>${en(w.lv)} · ${esc(wu.fa)}</span></div>
  <div class="card wod fade">${pic(w, 'wodp')}<button class="play" data-say="${esc(w.en)}" aria-label="پخش">${I.vol}</button>
    <div><div class="w">${esc(w.en)}</div><div class="mut">${esc(w.fa)}</div>
    <div class="ex"><span class="en">${esc(ex.en)}</span>${esc(ex.fa)}</div></div></div>`;
  $('#hgo').onclick = () => session(u);
}

/* ---------- course ---------- */
function course(lvId) {
  const l = LV[LVI[lvId]], nu = nextUnit();
  view.innerHTML = `
  <div class="head"><div><h1>دوره</h1><p>چهار سطح استاندارد اروپایی (CEFR)، هر سطح نُه واحد.</p></div></div>
  <div class="lvtabs">${LV.map(x => `<a class="lvtab ${x.id === lvId ? 'on' : ''} ${lvOpen(x) ? '' : 'lock'}" href="#course-${x.id}" style="${sty(x.id)}">
    <b>${x.id}</b><span>${x.fa}</span><div class="pips"><i class="d" style="flex:none;width:${lvPct(x) * 100}%"></i><i></i></div></a>`).join('')}</div>
  <div class="lvhead" style="${sty(lvId)}"><span class="lvbadge">${lvId}</span><div style="flex:1"><h2>${l.fa} <span class="mut en" style="font-size:.95rem">${l.en}</span></h2><p class="mut">${esc(l.desc)}</p></div>
    ${S.prof.start === lvId ? `<span class="chip">${I.check.replace('class="i"', 'class="i" style="width:16px;height:16px"')}درس روزانه از این سطح</span>` : `<button class="btn soft" id="setlv">درس روزانه از ${en(lvId)}</button>`}</div>
  <div class="path" style="${sty(lvId)}">${l.units.map(u => {
    const op = unlocked(u), dn = unitDone(u), cur = u === nu;
    return `<button class="node ${dn ? 'done' : ''} ${cur ? 'cur' : ''} ${op ? '' : 'lock'}" data-u="${u.id}">
      <span class="n en">${dn ? I.check : two(u.n)}</span>
      <div><h3>${esc(u.fa)}</h3><div class="sub"><span class="en">${esc(u.en)}</span><span>·</span><span>${P(u.words.length + u.sents.length)} مورد</span></div>
      ${op ? `<div class="pips">${uSteps(u).map(s => `<i class="${stepsOf(u.id)[s.k] ? 'd' : ''}"></i>`).join('')}</div>` : ''}</div>
      <span class="go">${op ? I.fwd : ''}</span></button>`;
  }).join('')}</div>`;
  view.onclick = e => {
    const b = e.target.closest('[data-u]'); if (!b) return;
    const u = UNIT[b.dataset.u];
    location.hash = `#unit-${u.id}`;
  };
  const sl = $('#setlv');
  if (sl) sl.onclick = () => { setStart(lvId); toast(`درس روزانه از سطح ${lvId} ادامه پیدا می‌کند.`); course(lvId); chrome('course'); };
}

/* ---------- unit ---------- */
function unit(u) {
  view.onclick = null;
  preload(u.id);
  const st = nextStep(u);
  const dots = it => { const b = S.srs[it.id] ? S.srs[it.id].b : 0; return `<span class="mem" title="قدرت حافظه: ${P(b)} از ۶" aria-label="قدرت حافظه ${P(b)} از ۶">${[1, 2, 3, 4, 5, 6].map(k => `<i class="${b >= k ? 'f' : ''}"></i>`).join('')}</span>`; };
  const vi = it => `<div class="vi ${it.k}"><button class="play sm" data-say="${esc(it.en)}" aria-label="پخش">${I.vol}</button>${it.k === 'w' ? pic(it, 'xs') : ''}<div><b>${esc(it.en)}</b>${pr(it.en, 'sm')}<span>${esc(it.fa)}</span></div>${dots(it)}</div>`;
  view.innerHTML = `
  <a class="back" href="#course-${u.lv}">${I.back}${en(u.lv)} · ${LV[LVI[u.lv]].fa}</a>
  <div class="uhead fade" style="${sty(u.lv)}">${cov(u, 'ucov')}<div style="flex:1"><h1>${esc(u.fa)}</h1><span class="en">${esc(u.en)}</span></div>
    <button class="btn accent big" id="ugo">${I.play}${st ? (unitPct(u) ? 'ادامه: ' + st.fa : 'شروع درس') : 'تمرین دوباره'}</button></div>
  <div class="pattern"><button class="play" data-say="${esc(u.pat.en)}" aria-label="پخش الگو">${I.vol}</button><div><small>الگوی این واحد</small><span class="en">${esc(u.pat.en)}</span><small>${esc(u.pat.fa)}</small></div></div>
  <div class="sect"><h2>قدم‌ها</h2><span>${P(uSteps(u).filter(s => stepsOf(u.id)[s.k]).length)} از ${P(uSteps(u).length)}</span></div>
  <div class="steps">${uSteps(u).map(s => { const d = stepsOf(u.id)[s.k]; return `<button class="step ${d ? 'done' : ''} ${s === st ? 'cur' : ''}" data-step="${s.k}">
    <span class="si">${d ? I.check : s.ic}</span><div><b>${s.fa}${s.sig ? ' <em class="sig">روش ویژه‌ی قدم</em>' : ''}</b><small>${s.d}</small></div><span class="min">${P(s.min)} دقیقه</span></button>`; }).join('')}</div>
  <div class="sect"><h2>واژگان</h2><span>${P(u.words.length)} کلمه و عبارت</span></div>
  <div class="vocab">${u.words.map(vi).join('')}</div>
  <div class="sect"><h2>جمله‌ها</h2><span>${P(u.sents.length)} جمله با الگوی واحد</span></div>
  <div class="vocab">${u.sents.map(vi).join('')}</div>`;
  $('#ugo').onclick = () => session(u, st ? undefined : 'learn');
  view.onclick = e => { const b = e.target.closest('[data-step]'); if (b) session(u, b.dataset.step, true); };
}

/* ---------- lesson stage ---------- */
function openStage(lv) {
  const el = $('#stage');
  el.hidden = false; document.body.classList.add('locked'); SES = newSes();
  el.innerHTML = `<div class="lp" style="${sty(lv)}">
    <header class="lp-top"><button class="icon-btn" id="lx" aria-label="بستن">${I.x}</button><div class="lp-bar"><i id="pb"></i></div><span class="lp-n" id="pn"></span></header>
    <div class="lp-body" id="sb"></div><footer class="lp-foot" id="sf"></footer></div><div class="sheet" id="sh"><div class="in" id="shi"></div></div>`;
  $('#lx').onclick = () => { closeStage(); route(); };
  return $('#sb');
}
function closeStage(quiet) {
  const el = $('#stage'); if (el.hidden) return;
  if (!quiet) stopAll();
  el.hidden = true; el.innerHTML = ''; document.body.classList.remove('locked'); if (SES) { SES = null; save(); }
}
const setP = (f, txt) => { const b = $('#pb'); if (b) b.style.width = Math.min(100, f * 100) + '%'; const n = $('#pn'); if (n) n.textContent = txt || ''; };
const foot = html => { const f = $('#sf'); f.innerHTML = html; return f; };
const body = html => { const b = $('#sb'); b.innerHTML = `<div class="fade">${html}</div>`; b.scrollTop = 0; return b; };
function sheet(ok, title, html, btn, cb) {
  const sh = $('#sh');
  sh.className = 'sheet on ' + (ok ? 'ok' : 'no');
  $('#shi').innerHTML = `<h3>${ok ? I.check : I.x}${title}</h3>${html}<button class="btn big wide" id="shb">${btn}</button>`;
  const go = () => { sh.className = 'sheet'; onKey = prevKey; cb(); };
  const prevKey = onKey;
  $('#shb').onclick = go;
  onKey = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
}
const enterKey = id => { onKey = e => { if (e.key === 'Enter') { const b = $(id); if (b && !b.disabled) { e.preventDefault(); b.click(); } } }; };

// A session runs the unit's remaining steps in order; `only` runs one step.
function session(u, from, only) {
  stopAll();
  preload(u.id);
  openStage(u.lv);
  const order = uSteps(u).map(s => s.k);
  let k = from || (nextStep(u) || STEPS[0]).k;
  const run = key => ACT[key](u, res => result(u, key, res, () => {
    const nx = only ? null : order.slice(order.indexOf(key) + 1).find(x => !stepsOf(u.id)[x]);
    if (nx) run(nx); else { closeStage(); route(); }
  }));
  run(k);
}
function result(u, key, {score = 0, total = 0, xp = 10}, next) {
  stopAll();
  if (u.id && key) markStep(u.id, key);
  addXP(xp); // kept internally for the study-day count; points are not shown
  setP(1, '');
  const ses = SES || newSes(); SES = newSes();
  const pct = total ? score / total : null, n = ses.ids.size || total;
  const nx = u.id && uSteps(u).slice(uSteps(u).findIndex(s => s.k === key) + 1).find(s => !stepsOf(u.id)[s.k]);
  const step = STEPS.find(s => s.k === key);
  body(`<div class="result">
    <span class="rok">${I.check}</span>
    <h2>${step ? step.fa : u.kind || 'مرور'}: پایان</h2>
    <p class="mut">${esc(u.fa)}</p>
    <div class="rstats">
      <div><b>${P(n)}</b><small>مورد مرورشده</small></div>
      <div><b>${ses.sec < 60 ? 'زیر ۱' : P(Math.round(ses.sec / 60))}</b><small>دقیقه</small></div>
      <div><b>${pct === null ? '—' : P(Math.round(pct * 100)) + '٪'}</b><small>${pct === null ? 'دقت' : `دقت · ${P(score)} از ${P(total)}`}</small></div>
    </div>
    <p class="rgoal">امروز ${P(dayMin())} از ${P(S.prof.mins)} دقیقه · ${P(streakNow())} روز مطالعه</p></div>`);
  foot(`<button class="btn soft" id="rag">دوباره</button><button class="btn accent big" id="rnx">${nx ? `ادامه: ${nx.fa}` : 'پایان'}</button>`);
  $('#rag').onclick = () => ACT[key] ? ACT[key](u, r => result(u, key, r, next)) : u.replay();
  $('#rnx').onclick = next;
  enterKey('#rnx');
}

/* ---------- 1. learn ---------- */
function learn(u, done) {
  const items = [...u.words, ...u.sents], nW = u.words.length;
  let i = 0;
  items.forEach(it => introduce(it.id)); save();
  const show = () => {
    const it = items[i], isS = it.k === 's';
    setP(i / items.length, `${P(i + 1)}/${P(items.length)}`);
    body(`<div class="lcard"><span class="tag">${isS ? 'جمله با الگوی واحد' : `دسته‌ی ${P(Math.floor(i / 6) + 1)} از ${P(Math.ceil(nW / 6))}`}</span>
      ${pic(it, isS ? 'md' : 'lg')}<div class="word ${isS ? 's' : ''}">${esc(it.en)}</div>${pr(it.en)}<div class="mean">${esc(it.fa)}</div>
      <div class="row sayrow">${sayBar(it.en)}</div></div>
      ${!isS && i % 6 === 5 && i < nW - 1 ? '<p class="kicker" style="margin-top:16px">پایان یک دسته. پیش از ادامه، شش کلمه‌ی آخر را در ذهن مرور کنید.</p>' : ''}`);
    foot(`<button class="btn soft" id="pv" ${i ? '' : 'disabled'} aria-label="قبلی">${I.back}</button><button class="btn big" id="nx">${i < items.length - 1 ? 'ادامه' : 'تمام'}</button>`);
    $('#pv').onclick = () => { i--; show(); };
    $('#nx').onclick = () => { if (i < items.length - 1) { i++; show(); } else done({xp: 10}); };
    speak(it.en, curRate());
  };
  onKey = e => {
    if (e.key === 'ArrowLeft' || e.key === 'Enter') { e.preventDefault(); $('#nx').click(); }
    else if (e.key === 'ArrowRight' && i) { e.preventDefault(); i--; show(); }
    else if (e.key === ' ') { e.preventDefault(); speak(items[i].en); }
  };
  show();
}

/* ---------- 2. repeat with timer ---------- */
function repeatAct(u, done) {
  const st = {what: u.words.length && u.sents.length ? 'both' : u.words.length ? 'words' : 'sents', reps: S.set.reps, gap: S.set.gap, rate: (SPEEDS.find(([r]) => tierOf(r) === tierOf(S.set.rate)) || SPEEDS[0])[0]};
  const pick = () => st.what === 'words' ? u.words : st.what === 'sents' ? u.sents : [...u.words, ...u.sents];
  const gapFor = it => st.gap || Math.max(2, Math.round(it.en.split(' ').length * 0.55 + 1.6));
  const seg = (id, opts, cur) => `<div class="seg" id="${id}">${opts.map(([v, t]) => `<button data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const draw = () => {
    const items = pick();
    const est = items.reduce((t, it) => t + st.reps * (0.6 + it.en.length * 0.075 / Math.max(st.rate, 0.6) * (st.rate < 0.4 ? 2 : 1) + gapFor(it)), 0);
    setP(0, '');
    body(`<div class="rsetup">
      <div><h2>تکرار با تایمر</h2><p class="mut" style="margin-top:6px">هر عبارت پخش می‌شود؛ وقتی دایره سبز شد، نوبت شماست که بلند و با همان آهنگ تکرار کنید.</p></div>
      <div class="opt-g"><label>چه چیزی؟</label>${seg('what', [['words', 'کلمه‌ها'], ['sents', 'جمله‌ها'], ['both', 'هر دو']], st.what)}</div>
      <div class="opt-g"><label>تکرار هر عبارت</label><div class="stepper"><button id="rm" aria-label="کمتر">−</button><output>${P(st.reps)} بار</output><button id="ra" aria-label="بیشتر">+</button></div></div>
      <div class="opt-g"><label>زمان نوبت شما</label>${seg('gap', [[0, 'خودکار'], [2, '۲ث'], [3, '۳ث'], [5, '۵ث'], [8, '۸ث']], st.gap)}</div>
      <div class="opt-g"><label>سرعت صدا</label>${seg('rate', SPEEDS, st.rate)}</div>
      <div class="est">${I.clock}${P(items.length)} عبارت · حدود ${P(Math.max(1, Math.round(est / 60)))} دقیقه</div></div>`);
    foot(`<button class="btn accent big" id="go">${I.play}شروع</button>`);
    const bindSeg = (id, key, num) => { $('#' + id).onclick = e => { const b = e.target.closest('button'); if (!b) return; st[key] = num ? +b.dataset.v : b.dataset.v; draw(); }; };
    bindSeg('what', 'what'); bindSeg('gap', 'gap', 1); bindSeg('rate', 'rate', 1);
    $('#rm').onclick = () => { st.reps = Math.max(1, st.reps - 1); draw(); };
    $('#ra').onclick = () => { st.reps = Math.min(10, st.reps + 1); draw(); };
    $('#go').onclick = () => { S.set.reps = st.reps; S.set.gap = st.gap; save(); run(pick()); };
    enterKey('#go');
  };
  async function run(items) {
    const my = ++RUN, R = {paused: false, jump: 0, cut: false};
    let i = 0;
    body(`<div class="rep">
      <div class="ring"><svg viewBox="0 0 120 120"><circle class="trk" cx="60" cy="60" r="52"/><circle class="arc" id="arc" cx="60" cy="60" r="52"/></svg>
        <div class="rin"><b id="ph"></b><span id="secs"></span></div></div>
      <div class="rdots" id="dots"></div>
      <div id="rimg"></div><div class="word" id="rw"></div><div class="pr" id="rpr" dir="rtl" lang="fa"></div><div class="mean" id="rf"></div></div>`);
    foot(`<button class="btn soft" id="rp" aria-label="قبلی">${I.back}</button><button class="btn big" id="pp">${I.pause}توقف</button><button class="btn soft" id="rn" aria-label="بعدی">${I.fwd}</button>`);
    const C = 2 * Math.PI * 52, arc = $('#arc');
    arc.style.strokeDasharray = C;
    const setArc = f => { arc.style.strokeDashoffset = C * (1 - f); };
    $('#pp').onclick = () => { R.paused = !R.paused; $('#pp').innerHTML = R.paused ? `${I.play}ادامه` : `${I.pause}توقف`; if (R.paused) { R.cut = true; stopAudio(); } };
    $('#rn').onclick = () => { R.jump = 1; stopAudio(); };
    $('#rp').onclick = () => { R.jump = -1; stopAudio(); };
    onKey = e => { if (e.key === ' ') { e.preventDefault(); $('#pp').click(); } else if (e.key === 'ArrowLeft') $('#rn').click(); else if (e.key === 'ArrowRight') $('#rp').click(); };
    const alive = () => { if (my !== RUN) throw new Error('stop'); };
    const hold = async () => { while (R.paused && !R.jump) { alive(); await sleep(100); } alive(); };
    const wait = async (ms, onT) => { let left = ms; while (left > 0 && !R.jump) { alive(); await sleep(100); if (!R.paused) { left -= 100; onT(left / ms, left); } } };
    try {
      while (i < items.length) {
        const it = items[i];
        R.jump = 0; setP(i / items.length, `${P(i + 1)}/${P(items.length)}`);
        $('#rw').textContent = it.en; $('#rimg').innerHTML = pic(it, 'md'); $('#rw').classList.toggle('s', it.k === 's');
        $('#rf').textContent = it.fa; $('#rpr').innerHTML = prHTML(it.en);
        introduce(it.id);
        for (let r = 0; r < st.reps && !R.jump; r++) {
          $('#dots').innerHTML = Array.from({length: st.reps}, (_, k) => `<i class="${k < r ? 'd' : k === r ? 'n' : ''}"></i>`).join('');
          $('#ph').textContent = 'گوش کنید'; $('#secs').textContent = ''; arc.classList.remove('you'); setArc(1);
          do { await hold(); if (R.jump) break; R.cut = false; await speak(it.en, st.rate); alive(); } while (R.cut);
          if (R.jump) break;
          const g = gapFor(it) * 1000;
          $('#ph').textContent = 'نوبت شما'; arc.classList.add('you'); setArc(1); $('#secs').textContent = P(Math.ceil(g / 1000));
          await wait(g, (f, left) => { setArc(f); $('#secs').textContent = P(Math.ceil(left / 1000)); });
        }
        i = R.jump === -1 ? Math.max(0, i - 1) : i + 1;
      }
      save();
      done({xp: Math.max(5, Math.round(items.length * st.reps / 2))});
    } catch (e) { if (e.message !== 'stop') console.error(e); }
  }
  u.replay = () => repeatAct(u, done);
  draw();
}

/* ---------- tile puzzles ---------- */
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
function tilePuzzle({prompt, parts, extra = [], join, say, fa, onDone}) {
  const target = parts.join(join);
  let tiles = shuffle([...parts, ...extra].map(t => ({t})));
  if (tiles.length > 1 && !extra.length && tiles.map(x => x.t).join(join) === target) tiles = [...tiles.slice(1), tiles[0]];
  let ans = [], tries = 0, hinted = false;
  body(`<div class="puz">${prompt}
    <div class="row sayrow">${sayBar(say)}</div>
    <div class="ans" id="ans"></div><div class="bank" id="bank"></div></div>`);
  foot(`<button class="btn soft" id="hn">${I.bulb}راهنما</button><button class="btn big" id="ck" disabled>بررسی</button>`);
  const draw = () => {
    $('#ans').innerHTML = ans.length ? ans.map((ti, p) => `<button class="tile" data-p="${p}">${esc(tiles[ti].t)}</button>`).join('') : '<span class="ph">قطعه‌ها را به ترتیب انتخاب کنید</span>';
    $('#bank').innerHTML = tiles.map((x, ti) => `<button class="tile" data-t="${ti}" ${ans.includes(ti) ? 'disabled' : ''}>${esc(x.t)}</button>`).join('');
    $('#ck').disabled = !ans.length;
  };
  const check = () => {
    const got = ans.map(ti => tiles[ti].t).join(join);
    if (got.toLowerCase() === target.toLowerCase()) {
      speak(say);
      sheet(true, 'درست', `<div class="ans-t">${esc(say)}</div><div class="ans-f">${esc(fa)}</div>`, 'ادامه', () => onDone(tries === 0 && !hinted ? 2 : 1));
    } else if (++tries < 2) {
      const box = $('#ans'); box.classList.remove('no'); void box.offsetWidth; box.classList.add('no');
      sheet(false, 'نادرست', '<div class="ans-f">ترتیب را دوباره بررسی کنید. یک فرصت دیگر دارید.</div>', 'دوباره', () => { ans = []; draw(); });
    } else {
      speak(say);
      sheet(false, 'پاسخ درست', `<div class="ans-t">${esc(say)}</div><div class="ans-f">${esc(fa)}</div>`, 'ادامه', () => onDone(0));
    }
  };
  $('#bank').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; ans.push(+b.dataset.t); draw(); };
  $('#ans').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; ans.splice(+b.dataset.p, 1); draw(); };
  $('#ck').onclick = check;
  $('#hn').onclick = () => {
    hinted = true;
    let k = 0; while (k < ans.length && tiles[ans[k]].t === parts[k]) k++;
    ans = ans.slice(0, k);
    const ti = tiles.findIndex((x, j) => x.t === parts[k] && !ans.includes(j));
    if (ti >= 0) ans.push(ti);
    draw();
  };
  enterKey('#ck');
  draw();
}
function wordPuzzle(u, done) {
  const items = shuffle(u.words).slice(0, 10);
  let i = 0, score = 0;
  const q = () => {
    if (i >= items.length) return done({score, total: items.length, xp: score * 3});
    const it = items[i]; setP(i / items.length, `${P(i + 1)}/${P(items.length)}`);
    tilePuzzle({prompt: `<p class="kicker">کلمه را با قطعه‌ها بسازید</p>${pic(it, 'md')}<p class="q">${esc(it.fa)}</p>`, parts: chunks(it.en), join: '', say: it.en, fa: it.fa,
      onDone: g => { grade(it.id, g); if (g) score++; i++; q(); }});
    speak(it.en, curRate());
  };
  u.replay = () => wordPuzzle(u, done);
  q();
}
function sentPuzzle(u, done) {
  const items = shuffle(u.sents), adv = u.lv[0] === 'B';
  let i = 0, score = 0;
  const norm = t => t.replace(/[^\w']/g, '').toLowerCase();
  const q = () => {
    if (i >= items.length) return done({score, total: items.length, xp: score * 3});
    const it = items[i]; setP(i / items.length, `${P(i + 1)}/${P(items.length)}`);
    const toks = it.en.split(' ');
    let extra = [];
    if (adv) {
      const pool = u.sents.filter(s => s !== it).flatMap(s => s.en.split(' ')).filter(t => !toks.some(x => norm(x) === norm(t)) && norm(t).length > 2);
      if (pool.length) extra = [pool[Math.random() * pool.length | 0]];
    }
    tilePuzzle({prompt: `<p class="kicker">جمله را بسازید${adv ? ' · یک کلمه اضافه است' : ''}</p><p class="q">${esc(it.fa)}</p>`, parts: toks, extra, join: ' ', say: it.en, fa: it.fa,
      onDone: g => { grade(it.id, g); if (g) score++; i++; q(); }});
    if (!adv) speak(it.en, curRate());
  };
  u.replay = () => sentPuzzle(u, done);
  q();
}

/* ---------- 5. match ---------- */
function matchAct(u, done) {
  const pool = shuffle(u.words), rounds = [];
  for (let k = 0; k < pool.length; k += 5) rounds.push(pool.slice(k, k + 5));
  if (rounds.length > 1 && rounds[rounds.length - 1].length < 3) rounds[rounds.length - 2].push(...rounds.pop());
  const clean = new Set(pool.map(x => x.id)), t0 = Date.now(), my = ++RUN;
  let r = 0, miss = 0;
  foot('');
  const tick = setInterval(() => { const el = $('#tm'); if (my !== RUN || !el) { clearInterval(tick); return; } el.textContent = P(Math.floor((Date.now() - t0) / 1000)); }, 500);
  const round = () => {
    if (r >= rounds.length) {
      clearInterval(tick);
      pool.forEach(it => grade(it.id, clean.has(it.id) ? 2 : 0));
      return done({score: clean.size, total: pool.length, xp: clean.size * 2});
    }
    const set = rounds[r]; setP(r / rounds.length, `${P(r + 1)}/${P(rounds.length)}`);
    let sel = null, left = set.length;
    body(`<p class="kicker">هر کلمه را به معنی آن وصل کنید</p>
      <div class="mstat"><span>${I.clock.replace('class="i"', 'class="i" style="width:18px;height:18px;vertical-align:-4px"')} <b id="tm">${P(Math.floor((Date.now() - t0) / 1000))}</b> ثانیه</span><span>خطا: <b id="ms">${P(miss)}</b></span></div>
      <div class="cols" id="cols"><div class="col">${shuffle(set).map(x => `<button class="mt" data-s="f" data-id="${x.id}">${pic(x, 'xs')}<span>${esc(x.fa)}</span></button>`).join('')}</div>
      <div class="col">${shuffle(set).map(x => `<button class="mt en" dir="ltr" data-s="e" data-id="${x.id}">${esc(x.en)}</button>`).join('')}</div></div>`);
    $('#cols').onclick = e => {
      const b = e.target.closest('.mt'); if (!b || b.disabled) return;
      if (b.dataset.s === 'e') speak(ITEMS[b.dataset.id].en);
      if (!sel || sel.dataset.s === b.dataset.s) { if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
      const a = sel; sel = null; a.classList.remove('sel');
      if (a.dataset.id === b.dataset.id) {
        [a, b].forEach(x => { x.classList.add('ok'); x.disabled = true; });
        if (--left === 0) { r++; setTimeout(round, 400); }
      } else {
        miss++; $('#ms').textContent = P(miss);
        clean.delete((a.dataset.s === 'e' ? a : b).dataset.id);
        [a, b].forEach(x => { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); });
      }
    };
  };
  u.replay = () => matchAct(u, done);
  round();
}

/* ---------- multiple choice (listening, placement, quick listening) ---------- */
function choiceQ({it, mode, pool, onAnswer, feedback = true}) {
  const opts = shuffle([it, ...shuffle(pool.filter(x => x.id !== it.id && x.fa !== it.fa)).slice(0, 3)]);
  let pick = null;
  body(`${mode === 'a'
      ? `<p class="kicker">گوش کنید و معنی را انتخاب کنید</p><div class="bigplay sayrow">${sayBar(it.en, I.play)}</div>`
      : mode === 't' ? `<p class="kicker">معنی این ${it.k === 's' ? 'جمله' : 'کلمه'} کدام است؟</p><p class="q en" dir="ltr" style="margin-bottom:22px">${esc(it.en)}</p>`
      : `<p class="kicker">معادل انگلیسی را انتخاب کنید</p>${pic(it, 'md')}<p class="q" style="margin-bottom:22px">${esc(it.fa)}</p>`}
    <div class="opts" id="op">${opts.map((o, k) => `<button class="opt ${mode === 'b' ? 'en' : ''}" data-id="${o.id}"><span class="k">${k + 1}</span>${mode !== 'b' && o.k === 'w' ? pic(o, 'xs') : ''}<span>${esc(mode === 'b' ? o.en : o.fa)}</span></button>`).join('')}</div>`);
  foot(`<button class="btn big" id="ck" disabled>${feedback ? 'بررسی' : 'بعدی'}</button>`);
  if (mode === 'a') speak(it.en, curRate());
  const choose = b => { $('#op').querySelectorAll('.opt').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); pick = b.dataset.id; $('#ck').disabled = false; };
  $('#op').onclick = e => { const b = e.target.closest('.opt'); if (b) choose(b); };
  onKey = e => {
    if ('1234'.includes(e.key) && e.key) { const b = $('#op').children[+e.key - 1]; if (b) choose(b); }
    else if (e.key === 'Enter' && pick) { e.preventDefault(); $('#ck').click(); }
  };
  $('#ck').onclick = () => {
    const ok = pick === it.id;
    if (!feedback) return onAnswer(ok);
    const b = $(`.opt[data-id="${pick}"]`);
    b.classList.remove('sel'); b.classList.add(ok ? 'ok' : 'no');
    if (!ok) $(`.opt[data-id="${it.id}"]`).classList.add('ok');
    speak(it.en, curRate());
    sheet(ok, ok ? 'درست' : 'پاسخ درست', `${pic(it, 'xs sh')}<div class="ans-t">${esc(it.en)}</div><div class="ans-f">${esc(it.fa)}</div>`, 'ادامه', () => onAnswer(ok));
  };
}
function listenAct(u, done) {
  const qs = shuffle([
    ...shuffle(u.words).slice(0, 6).map(it => ({it, m: Math.random() < 0.7 ? 'a' : 'b'})),
    ...shuffle(u.sents).slice(0, 4).map(it => ({it, m: Math.random() < 0.6 ? 'a' : 'b'}))
  ]);
  let i = 0, score = 0;
  const q = () => {
    if (i >= qs.length) return done({score, total: qs.length, xp: score * 2});
    const {it, m} = qs[i]; setP(i / qs.length, `${P(i + 1)}/${P(qs.length)}`);
    choiceQ({it, mode: m, pool: it.k === 'w' ? u.words : u.sents, onAnswer: ok => { grade(it.id, ok ? 2 : 0); if (ok) score++; i++; q(); }});
  };
  u.replay = () => listenAct(u, done);
  q();
}
/* ---------- Mirror Puzzle: Persian order -> English order, roles in fixed colours ---------- */
// English runs inside Persian notes are isolated so punctuation stays where it belongs
const isoEn = html => html.split(/(<[^>]+>)/).map(t => t.startsWith('<') ? t : t.replace(/[A-Za-z][A-Za-z’'.,?]*(?: [A-Za-z’'.,?]+)*/g, w => { const k = w.replace(/[.,]+$/, ''); return `<bdi dir="ltr">${k}</bdi>${w.slice(k.length)}`; })).join('');
const DEMO = {fa: [['من', 'S'], ['قهوه', 'O'], ['می‌نوشم', 'V']], en: [['I', 'S', 0], ['drink', 'V', 2], ['coffee', 'O', 1]]};
const ROLE_ORDER = ['S', 'V', 'O', 'T', 'Q', 'G'];
const mpiece = (t, r, attrs = '') => `<button class="mp r-${r}" ${attrs}><span>${esc(t)}</span></button>`;
const legend = only => `<div class="mlegend">${ROLE_ORDER.filter(r => !only || only.has(r)).map(r => `<span class="lg r-${r}"><i></i>${ROLES[r].fa}</span>`).join('')}</div>`;
// draws one curve from each Persian piece to the English piece that mirrors it
function linkRows(st, svg, faRow, enRow, en) {
  if (!st || !svg) return;
  const R = st.getBoundingClientRect(), fa = [...faRow.children];
  svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
  svg.innerHTML = [...enRow.children].filter(el => el.dataset.k).map(el => {
    const e = en[+el.dataset.k]; if (e[1] === 'G') return '';
    const a = fa[e[2]].getBoundingClientRect(), b = el.getBoundingClientRect();
    const x1 = a.left + a.width / 2 - R.left, y1 = a.bottom - R.top + 2, x2 = b.left + b.width / 2 - R.left, y2 = b.top - R.top - 2, my = (y1 + y2) / 2;
    return `<path class="l-${e[1]}" d="M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}"/>`;
  }).join('');
}
function mirrorAct(u, done) {
  const set = MIRROR[u.id], items = set.map(m => ({...m, it: [...u.sents].find(x => x.en === m.say)}));
  let i = 0, score = 0;
  const intro = () => {
    setP(0, '');
    body(`<div class="mintro">
      <span class="chip sigc">روش ویژه‌ی قدم</span>
      <h2>پازل آینه</h2>
      <p class="mut">ذهن فارسی‌زبان جمله را با ترتیب فارسی می‌سازد؛ برای همین فعل را آخر جمله می‌گذارد. اینجا جمله‌ی فارسی را می‌بینید و همان قطعه‌ها را به <b>ترتیب انگلیسی</b> می‌چینید. سپس آینه نشان می‌دهد هر قطعه کجا رفت.</p>
      <div class="mdemo" id="dst">
        <div class="mrow" dir="rtl" id="dfa">${DEMO.fa.map(([t, r]) => mpiece(t, r, 'tabindex="-1"')).join('')}</div>
        <svg class="mlines" id="dln" aria-hidden="true"></svg>
        <div class="mrow" dir="ltr" id="den">${DEMO.en.map(([t, r], k) => mpiece(t, r, `data-k="${k}" tabindex="-1"`)).join('')}</div>
      </div>
      <p class="mut" style="margin-top:6px">هر رنگ یک نقش است و در کل دوره ثابت می‌ماند. کم‌کم ساختار جمله را از رنگ‌ها می‌شناسید، بدون حفظ کردن قانون.</p>
      ${legend()}</div>`);
    foot('<button class="btn accent big" id="mgo">شروع پازل آینه</button>');
    requestAnimationFrame(() => linkRows($('#dst'), $('#dln'), $('#dfa'), $('#den'), DEMO.en));
    $('#mgo').onclick = q; enterKey('#mgo');
  };
  const q = () => {
    if (i >= items.length) return finale();
    const m = items[i]; setP(i / items.length, `${P(i + 1)}/${P(items.length)}`);
    let order = shuffle(m.en.map((_, k) => k));
    if (order.every((v, k) => v === k)) order = [...order.slice(1), order[0]];
    let ans = [], tries = 0, hinted = false, solved = false;
    const roles = new Set([...m.fa.map(x => x[1]), ...m.en.map(x => x[1])]);
    body(`<div class="mir">
      <p class="kicker">قطعه‌ها را به ترتیب انگلیسی بچینید</p>
      <div class="mstage" id="mst">
        <span class="mlab">فارسی</span>
        <div class="mrow" dir="rtl" id="mfa">${m.fa.map(([t, r], k) => mpiece(t, r, `data-f="${k}" tabindex="-1"`)).join('')}</div>
        <svg class="mlines" id="mln" aria-hidden="true"></svg>
        <div class="mrow ans" dir="ltr" id="mans"></div>
        <span class="mlab">English</span>
      </div>
      <div class="mrow bank" dir="ltr" id="mbank"></div>
      ${legend(roles)}</div>`);
    foot(`<button class="btn soft" id="hn">${I.bulb}راهنما</button><button class="btn big" id="ck" disabled>بررسی</button>`);
    const draw = () => {
      $('#mans').innerHTML = ans.length ? ans.map((k, p) => mpiece(m.en[k][0], m.en[k][1], `data-p="${p}" data-k="${k}"`)).join('') : '<span class="ph">از پایین انتخاب کنید</span>';
      $('#mbank').innerHTML = order.map(k => mpiece(m.en[k][0], m.en[k][1], `data-k="${k}" ${ans.includes(k) ? 'disabled' : ''}`)).join('');
      $('#ck').disabled = ans.length !== m.en.length;
    };
    const lines = () => linkRows($('#mst'), $('#mln'), $('#mfa'), $('#mans'), m.en);
    const reveal = ok => {
      solved = true; ans = m.en.map((_, k) => k); draw();
      $('#mst').classList.add('solved'); $('#mbank').hidden = true;
      requestAnimationFrame(lines);
      speak(m.say);
      const g = ok ? (tries === 0 && !hinted ? 2 : 1) : 0;
      if (m.it) grade(m.it.id, g); if (g) score++;
      setTimeout(() => sheet(ok, ok ? 'درست' : 'پاسخ درست',
        `<div class="ans-t">${esc(m.say)}</div><div class="minsight">${isoEn(m.note)}</div>`, 'ادامه', () => { i++; q(); }), 650);
    };
    $('#mbank').onclick = e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) return; ans.push(+b.dataset.k); draw(); };
    $('#mans').onclick = e => { if (solved) return; const b = e.target.closest('[data-p]'); if (!b) return; ans.splice(+b.dataset.p, 1); draw(); };
    $('#ck').onclick = () => {
      // pieces with the same text and role are interchangeable
      const ok = ans.every((k, p) => m.en[k][0] === m.en[p][0] && m.en[k][1] === m.en[p][1]);
      if (ok) return reveal(true);
      if (++tries < 2) {
        const box = $('#mans'); box.classList.remove('no'); void box.offsetWidth; box.classList.add('no');
        const firstBad = ans.findIndex((k, p) => m.en[k][0] !== m.en[p][0]);
        const want = m.en[firstBad];
        const tip = want[1] === 'G' ? 'یک قطعه‌ی خاکستری (بدون معادل فارسی) جا افتاده یا جابه‌جاست.' : `جای قطعه‌ی <b>${ROLES[want[1]].fa}</b> را دوباره بررسی کنید. در انگلیسی ترتیب این است: فاعل، فعل، بقیه.`;
        sheet(false, 'نادرست', `<div class="ans-f">${tip}</div>`, 'دوباره', () => { ans = []; draw(); });
      } else reveal(false);
    };
    $('#hn').onclick = () => {
      hinted = true;
      let k = 0; while (k < ans.length && m.en[ans[k]][0] === m.en[k][0]) k++;
      ans = ans.slice(0, k);
      const nx = m.en.findIndex((x, j) => x[0] === m.en[k][0] && !ans.includes(j));
      if (nx >= 0) ans.push(nx);
      draw();
    };
    onKey = e => { if (e.key === 'Enter' && !$('#ck').disabled) { e.preventDefault(); $('#ck').click(); } };
    window.onresize = () => solved && lines();
    draw();
  };
  const finale = () => {
    window.onresize = null;
    setP(1, '');
    body(`<div class="mintro">
      <span class="chip sigc">قانونی که خودتان کشف کردید</span>
      <h2>اسکلت جمله‌ی انگلیسی</h2>
      <div class="mcomp">
        <span class="mlab">فارسی</span>
        <div class="mrow" dir="rtl">${mpiece('فاعل', 'S')}<span class="arr">←</span>${mpiece('بقیه', 'O')}<span class="arr">←</span>${mpiece('فعل', 'V')}</div>
        <span class="mlab">English</span>
        <div class="mrow" dir="ltr">${mpiece('Who', 'S')}<span class="arr">→</span>${mpiece('Action', 'V')}<span class="arr">→</span>${mpiece('What', 'O')}<span class="arr">→</span>${mpiece('Where · When', 'T')}</div>
      </div>
      <p class="mut"><b>فعل</b> در فارسی آخر جمله است و در انگلیسی درست بعد از فاعل.</p>
      <p class="mut">در سؤال، کلمه‌ی پرسشی و فعل جلو می‌آیند. قطعه‌های خاکستری (a، Do، any) را فارسی ندارد؛ ذهن باید یاد بگیرد آن‌ها را اضافه کند.</p></div>`);
    foot('<button class="btn big" id="fin">ادامه</button>');
    $('#fin').onclick = () => done({score, total: items.length, xp: score * 4 + 5}); enterKey('#fin');
  };
  u.replay = () => mirrorAct(u, done);
  stepsOf(u.id).mirror ? q() : intro();
}

/* ---------- speaking partner ---------- */
// One AI call per learner turn through /api/chat (Netlify Function). Where that is unavailable
// (no key yet, the Claude viewer, the offline copy) a scripted demo from bot.js answers instead.
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function talkAct(u, done) {
  const b = BOT[u.id], turns = [], fixes = [];
  let mode = location.protocol.startsWith('http') ? null : 'demo', di = 0, busy = false, rec = null, last = '';
  setP(0, '');
  const view = body(`<div class="talk">
    <div class="tscene"><span class="tav" aria-hidden="true">${b.av}</span><div><b>${esc(b.name)}</b><small>${esc(b.scene)}</small><small class="mut"><b>هدف:</b> ${esc(b.goal)}</small></div>
      <button class="btn soft tend" id="tend" hidden>پایان</button></div>
    <p class="tbanner" id="tbn" hidden>حالت نمایشی: هوش مصنوعی هنوز وصل نیست و جواب‌ها از پیش نوشته شده‌اند. خطاهای رایج را هم فقط تا حدی تشخیص می‌دهد.</p>
    <div class="tlog" id="tlog" aria-live="polite"></div>
    <div class="tsug" id="tsug"></div></div>`);
  foot(`${SR ? `<button class="btn soft tmic" id="tmic" aria-label="با صدا بگویید">${I.mic}</button>` : ''}<input class="tin" id="tx" dir="ltr" maxlength="200" placeholder="Type in English…" autocomplete="off" enterkeyhint="send"><button class="btn brand tsend" id="tsend" aria-label="ارسال">${I.send}</button>`);
  const log = $('#tlog'), tx = $('#tx');
  const down = () => requestAnimationFrame(() => { view.scrollTop = view.scrollHeight; });
  const add = html => { log.insertAdjacentHTML('beforeend', html); down(); return log.lastElementChild; };
  const botMsg = (en, fa) => {
    add(`<div class="msg bot"><span class="tav sm" aria-hidden="true">${b.av}</span><div><div class="bub" dir="ltr">${esc(en)}</div>
      <div class="mact"><button class="tbtn" data-say="${esc(en)}" data-rate="0.85" aria-label="پخش">${I.vol}</button><button class="tbtn" data-say="${esc(en)}" data-rate="0.6">آهسته</button>${fa ? '<button class="tbtn tfa">معنی</button>' : ''}</div>
      ${fa ? `<p class="tfa-t" hidden>${esc(fa)}</p>` : ''}</div></div>`);
    speak(en, 0.85);
  };
  const sugs = list => { $('#tsug').innerHTML = (list || []).slice(0, 3).map(t => `<button class="chip tchip" dir="ltr">${esc(t)}</button>`).join(''); };
  const learnerTurns = () => (turns.length + 1) >> 1;
  log.onclick = e => { const f = e.target.closest('.tfa'); if (f) { const p = f.closest('.msg').querySelector('.tfa-t'); p.hidden = !p.hidden; } };
  $('#tsug').onclick = e => { const c = e.target.closest('.tchip'); if (c) { tx.value = c.textContent; tx.focus(); } };
  const demoReply = text => {
    const f = BOT_FIX.find(r => r[0].test(text)), d = b.demo[Math.min(di, b.demo.length - 1)]; di++;
    return {reply: d[0], reply_fa: d[1], suggestions: d[2], done: di >= b.demo.length,
      fix: f ? {needed: true, wrong: f[1], right: f[2], note_fa: f[3]} : {needed: false}};
  };
  const ask = async text => {
    if (mode !== 'demo') {
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 25000);
      try {
        const r = await fetch('/api/chat', {method: 'POST', headers: {'Content-Type': 'application/json'}, signal: ctl.signal,
          body: JSON.stringify({unit: u.id, turns: turns.map((x, k) => ({role: k % 2 ? 'assistant' : 'user', text: x}))})});
        const j = await r.json().catch(() => ({}));
        if (j.reply) { mode = 'ai'; return j; }
        if (!j.demo && mode === 'ai') return {error: r.status === 429 ? 'busy' : 'fail'};
      } catch (e) { if (mode === 'ai') return {error: 'net'}; } finally { clearTimeout(t); }
      mode = 'demo'; $('#tbn').hidden = false;
    }
    await new Promise(r => setTimeout(r, 700));
    return demoReply(text);
  };
  const send = async () => {
    const text = tx.value.trim().slice(0, 200);
    if (busy || !text) return;
    if (rec) rec.stop();
    busy = true; tx.value = ''; last = text; sugs([]);
    turns.push(text);
    add(`<div class="msg me"><div class="bub" dir="ltr">${esc(text)}</div></div>`);
    await reply();
  };
  const reply = async () => {
    const dots = add('<div class="msg bot typing"><span class="tav sm" aria-hidden="true">' + b.av + '</span><div class="bub"><i></i><i></i><i></i></div></div>');
    const r = await ask(last);
    dots.remove();
    if (r.error) {
      const el = add(`<div class="terr">${r.error === 'busy' ? 'سرور شلوغ است.' : 'ارتباط برقرار نشد.'} <button class="tbtn" id="trt">دوباره</button></div>`);
      el.querySelector('#trt').onclick = () => { el.remove(); reply(); };
      busy = false; return;
    }
    const fx = r.fix && r.fix.needed && r.fix.right;
    if (fx) { fixes.push(r.fix); add(`<div class="tfix"><b>${I.bulb}اصلاح</b>${r.fix.wrong ? `<span dir="ltr"><s>${esc(r.fix.wrong)}</s></span>` : ''}<span dir="ltr" class="ok">${esc(r.fix.right)}</span>${r.fix.note_fa ? `<small>${isoEn(esc(r.fix.note_fa))}</small>` : ''}</div>`); }
    else if (mode === 'ai') add('<div class="tok">✓ درست بود</div>');
    turns.push(r.reply);
    botMsg(r.reply, r.reply_fa);
    sugs(r.suggestions);
    setP(Math.min(1, learnerTurns() / 7), `${P(learnerTurns())} نوبت`);
    if (learnerTurns() >= 2) $('#tend').hidden = false;
    busy = false;
    if (r.done || turns.length >= 22) setTimeout(finish, 1800); else tx.focus({preventScroll: true});
  };
  const finish = () => {
    if (rec) rec.stop();
    const n = learnerTurns();
    setP(1, '');
    body(`<div class="mintro">
      <span class="chip sigc">گفت‌وگو تمام شد</span>
      <h2>${P(n)} نوبت با ${esc(b.name)} صحبت کردید</h2>
      <p class="mut">${fixes.length ? `${P(fixes.length)} نکته برای مرور:` : 'بدون خطا.'}</p>
      ${fixes.map(f => `<div class="tfix"><span dir="ltr" class="ok">${esc(f.right)}</span>${f.note_fa ? `<small>${isoEn(esc(f.note_fa))}</small>` : ''}</div>`).join('')}
      ${mode === 'demo' ? '<p class="tbanner">این گفت‌وگو در حالت نمایشی بود. وقتی هوش مصنوعی وصل شود، هم‌صحبت به هر جوابی واقعاً واکنش نشان می‌دهد.</p>' : ''}</div>`);
    foot('<button class="btn soft" id="again">دوباره</button><button class="btn big" id="fin">ادامه</button>');
    $('#again').onclick = () => talkAct(u, done);
    $('#fin').onclick = () => done({score: Math.max(0, n - fixes.length), total: Math.max(1, n), xp: n * 3 + 5}); enterKey('#fin');
  };
  $('#tsend').onclick = send;
  tx.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); send(); } };
  $('#tend').onclick = finish;
  if (SR) $('#tmic').onclick = () => {
    if (rec) { rec.stop(); return; }
    stopAudio();
    rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true; rec.maxAlternatives = 1;
    const m = $('#tmic'); m.classList.add('on');
    rec.onresult = e => { tx.value = [...e.results].map(x => x[0].transcript).join(' ').trim(); };
    rec.onerror = e => toast(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'اجازه‌ی میکروفون داده نشده؛ می‌توانید تایپ کنید.' : e.error === 'no-speech' ? 'صدایی شنیده نشد؛ دوباره امتحان کنید.' : 'تشخیص صدا در دسترس نیست؛ لطفاً تایپ کنید.');
    rec.onend = () => { m.classList.remove('on'); rec = null; if (tx.value.trim()) tx.focus(); };
    try { rec.start(); } catch (e) { m.classList.remove('on'); rec = null; toast('تشخیص صدا در دسترس نیست؛ لطفاً تایپ کنید.'); }
  };
  onKey = null;
  botMsg(b.opener, b.openerFa);
  sugs(b.start);
  u.replay = () => talkAct(u, done);
}

const ACT = {learn, repeat: repeatAct, wpuz: wordPuzzle, mirror: mirrorAct, spuz: sentPuzzle, match: matchAct, listen: listenAct, talk: talkAct};

/* ---------- review ---------- */
function review() {
  view.onclick = null;
  const due = dueList();
  if (!due.length) {
    const fut = Object.values(S.srs).map(r => r.due).filter(d => d > Date.now()).sort((a, b) => a - b)[0];
    const nu = nextUnit();
    view.innerHTML = `<div class="head"><div><h1>مرور</h1><p>هر کلمه درست وقتی برمی‌گردد که در آستانه‌ی فراموشی است.</p></div></div>
      <div class="card empty"><span class="ic">${I.check}</span><h2>فعلاً مروری نمانده</h2>
      <p>${fut ? `مرور بعدی تا ${ivText(fut - Date.now())} دیگر. حافظه در حال تثبیت است.` : 'با اولین درس، کلمه‌ها خودشان وارد صف مرور می‌شوند.'}</p>
      <a class="btn accent" href="#unit-${nu.id}">ادامه‌ی دوره</a></div>`;
    return;
  }
  const byLv = LV.map(l => [l.id, due.filter(id => ITEMS[id].lv === l.id).length]).filter(x => x[1]);
  view.innerHTML = `<div class="head"><div><h1>مرور</h1><p>هر کلمه درست وقتی برمی‌گردد که در آستانه‌ی فراموشی است.</p></div></div>
    <section class="hero" style="grid-template-columns:minmax(0,1fr)"><div>
      <span class="chip">${I.review} مرور با فاصله</span><h1>${P(due.length)} مورد آماده‌ی مرور</h1>
      <div class="row" style="margin:14px 0 22px">${byLv.map(([l, n]) => `<span class="chip">${en(l)} · ${P(n)}</span>`).join('')}</div>
      <div class="row"><button class="btn accent big" id="rv">${I.play}شروع مرور</button><button class="btn big" style="background:rgb(255 255 255 / .12);color:#fff" id="rvr">فارسی به انگلیسی</button></div>
    </div></section>`;
  $('#rv').onclick = () => flash(false);
  $('#rvr').onclick = () => flash(true);
}
function flash(reverse) {
  const due = dueList().sort((a, b) => S.srs[a].due - S.srs[b].due);
  const queue = shuffle(due.slice(0, 20)), total = queue.length, retried = new Set();
  let done = 0, good = 0;
  const pseudo = {id: null, fa: 'مرور هوشمند', lv: 'B1', replay: () => flash(reverse)};
  openStage('B1');
  const card = () => {
    if (!queue.length) return result(pseudo, null, {score: good, total, xp: good * 2 + 5}, () => { closeStage(); route(); });
    const id = queue[0], it = ITEMS[id];
    setP(done / total, `${P(done + 1)}/${P(total)}`);
    const front = reverse ? pic(it, 'md') + `<p class="q">${esc(it.fa)}</p>` : `<div class="word ${it.k === 's' ? 's' : ''}">${esc(it.en)}</div>`;
    const back = (reverse ? '' : pic(it, 'md')) + (reverse ? `<div class="word ${it.k === 's' ? 's' : ''}">${esc(it.en)}</div>` : '') + pr(it.en) + (reverse ? '' : `<p class="q">${esc(it.fa)}</p>`);
    body(`<div class="flash"><span class="chip">${en(it.lv)} · ${esc(UNIT[it.unit].fa)}</span>${front}
      <button class="play" data-say="${esc(it.en)}" aria-label="پخش">${I.vol}</button>
      <div class="back-f" id="bk" hidden>${back}</div></div>
      <p class="kicker" style="margin-top:16px">ابتدا در ذهن پاسخ دهید، سپس پاسخ را ببینید.</p>`);
    foot(`<button class="btn big" id="show">نمایش جواب</button>`);
    const reveal = () => {
      $('#bk').hidden = false; if (reverse) speak(it.en, curRate());
      foot(`<div class="grades">${[['دوباره', 'var(--bad)', 0], ['سخت', 'var(--warn)', 1], ['خوب', 'var(--ok)', 2], ['آسان', 'var(--brand-2)', 3]].map(([t, c, q]) =>
        `<button style="background:${c}" data-q="${q}">${t}<small>${ivText(nextState(id, q).due - Date.now())}</small></button>`).join('')}</div>`);
      $('#sf').onclick = e => {
        const b = e.target.closest('[data-q]'); if (!b) return;
        $('#sf').onclick = null;
        const q = +b.dataset.q;
        grade(id, q); queue.shift();
        if (q === 0 && !retried.has(id)) { retried.add(id); queue.splice(Math.min(queue.length, 3), 0, id); }
        else { done++; if (q > 0) good++; }
        card();
      };
      onKey = e => { if ('1234'.includes(e.key) && e.key) { const b = $(`#sf [data-q="${+e.key - 1}"]`); if (b) b.click(); } };
    };
    $('#show').onclick = reveal;
    onKey = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); reveal(); } };
    if (!reverse) speak(it.en, curRate());
  };
  card();
}

/* ---------- practice ---------- */
function practice() {
  view.onclick = null;
  const seen = Object.keys(S.srs).filter(id => ITEMS[id]).map(id => ITEMS[id]);
  const hard = seen.filter(it => S.srs[it.id].bad > 0 && S.srs[it.id].b <= 2);
  view.innerHTML = `<div class="head"><div><h1>تمرین</h1><p>تمرین آزاد، جدا از مسیر روزانه. برای ماشین، پیاده‌روی یا ده دقیقه‌ی خالی.</p></div></div>
  <div class="grid2">
    <button class="card pcard" id="quick" style="--c:var(--brand-2)" ${seen.length >= 8 ? '' : 'disabled'}><span class="ic">${I.ear}</span><h3>شنیدن سریع</h3><p>${seen.length >= 8 ? `ده سؤال شنیداری از ${P(seen.length)} موردی که دیده‌اید.` : 'بعد از اولین درس فعال می‌شود.'}</p></button>
    <button class="card pcard" id="hard" style="--c:var(--accent)" ${hard.length ? '' : 'disabled'}><span class="ic">${I.target}</span><h3>کلمه‌های سخت من</h3><p>${hard.length ? `${P(hard.length)} مورد که بیشتر اشتباه کرده‌اید، با تکرار تایمردار.` : 'هنوز کلمه‌ی سختی ثبت نشده.'}</p></button>
  </div>
  <div class="sect"><h2>تکرار با تایمر</h2><span>هر واحدی را که می‌خواهید انتخاب کنید</span></div>
  ${LV.filter(lvOpen).map(l => `<h3 style="margin:18px 0 10px"><span class="en">${l.id}</span> · ${l.fa}</h3>
    <div class="mini" style="${sty(l.id)}">${l.units.map(u => `<button data-u="${u.id}"><span class="n">${P(u.n)}</span><span>${esc(u.fa)}</span></button>`).join('')}</div>`).join('')}`;
  view.onclick = e => {
    const b = e.target.closest('[data-u]'); if (!b || b.disabled) return;
    const u = UNIT[b.dataset.u], pu = {...u, id: null, kind: 'تکرار با تایمر'}; stopAll(); preload(u.id); openStage(u.lv);
    repeatAct(pu, r => result(pu, null, r, () => { closeStage(); route(); }));
  };
  if (seen.length >= 8) $('#quick').onclick = () => {
    const qs = shuffle(seen).slice(0, 10), pu = {id: null, fa: `${P(qs.length)} سؤال از موردهایی که دیده‌اید`, kind: 'شنیدن سریع', lv: 'B1'};
    let i = 0, score = 0;
    stopAll(); openStage('B1');
    const q = () => {
      if (i >= qs.length) return result(pu, null, {score, total: qs.length, xp: score * 2}, () => { closeStage(); route(); });
      const it = qs[i]; setP(i / qs.length, `${P(i + 1)}/${P(qs.length)}`);
      const pool = UNITS.filter(x => x.lv === it.lv).flatMap(x => it.k === 'w' ? x.words : x.sents);
      choiceQ({it, mode: 'a', pool, onAnswer: ok => { grade(it.id, ok ? 2 : 0); if (ok) score++; i++; q(); }});
    };
    pu.replay = () => $('#quick').click();
    q();
  };
  if (hard.length) $('#hard').onclick = () => {
    const hu = {id: null, fa: 'کلمه‌های سخت من', kind: 'تکرار با تایمر', lv: 'B2', words: hard.filter(x => x.k === 'w'), sents: hard.filter(x => x.k === 's')};
    stopAll(); openStage('B2');
    repeatAct(hu, r => result(hu, null, r, () => { closeStage(); route(); }));
  };
}

/* ---------- me ---------- */
function me() {
  view.onclick = null;
  loadVoices();
  const recs = Object.entries(S.srs).filter(([id]) => ITEMS[id]);
  const box = [0, 1, 2, 3, 4, 5, 6].map(b => recs.filter(([, r]) => r.b === b).length);
  const mx = Math.max(1, ...box);
  const ok = recs.reduce((t, [, r]) => t + r.ok, 0), bad = recs.reduce((t, [, r]) => t + r.bad, 0);
  const g = GOALS.find(x => x[0] === S.prof.goal);
  const days = Array.from({length: 14}, (_, k) => { const d = new Date(); d.setDate(d.getDate() - 13 + k); return {l: P(d.getDate()), v: dayMin(dstr(d))}; });
  const dm = Math.max(1, ...days.map(x => x.v));
  view.innerHTML = `
  <div class="head"><div class="profile"><span class="avatar">${MARK.replace('class="mark"', 'class="mark" style="width:64px;height:64px"')}</span>
    <div><h1>پیشرفت من</h1><p>شروع از ${S.prof.start} · ${g ? g[1] : 'هدف آزاد'} · ${P(S.prof.mins)} دقیقه در روز</p></div></div></div>
  <div class="kpis">
    <div class="card"><b>${P(Math.round(Object.values(S.tm).reduce((t, v) => t + v, 0) / 60))}</b><small>دقیقه مطالعه</small></div>
    <div class="card"><b>${P(streakNow())}</b><small>روزهای مطالعه</small></div>
    <div class="card"><b>${P(recs.length)}</b><small>مورد یادگرفته از ${P(Object.keys(ITEMS).length)}</small></div>
    <div class="card"><b>${P(recs.filter(([, r]) => r.b >= 4).length)}</b><small>تثبیت‌شده در حافظه‌ی بلندمدت</small></div>
    <div class="card"><b>${ok + bad ? P(Math.round(ok / (ok + bad) * 100)) + '٪' : '—'}</b><small>دقت پاسخ‌ها</small></div>
  </div>
  <div class="sect"><h2>فعالیت دو هفته‌ی اخیر</h2><span>دقیقه‌ی مطالعه در روز</span></div>
  <div class="card"><div class="bars7">${days.map(x => `<div><i style="height:${x.v / dm * 100}%"></i><small>${x.l}</small></div>`).join('')}</div></div>
  <div class="sect"><h2>سطح‌ها</h2></div>
  <div class="card">${LV.map(l => `<div class="brow" style="${sty(l.id)}"><span><b class="en">${l.id}</b> ${l.fa}</span><div class="tr"><i style="width:${lvPct(l) * 100}%"></i></div><span>${P(Math.round(lvPct(l) * 100))}٪</span></div>`).join('')}</div>
  <div class="sect"><h2>قدرت حافظه</h2><span>هر پاسخ درست، آن مورد را یک خانه جلو می‌برد</span></div>
  <div class="card"><div class="boxes">${box.map((n, k) => `<div><b>${P(n)}</b><i style="height:${n / mx * 100}%;opacity:${k ? 0.35 + k * 0.11 : 0.2}"></i><small>${k ? `خانه‌ی ${P(k)}<br>${P(IV[k])} روز` : 'تازه'}</small></div>`).join('')}</div></div>
  <div class="sect"><h2>تنظیمات</h2></div>
  <div class="card">
    <div class="set"><div><b>سرعت صدا</b><small id="rateV">${S.set.rate < 0.75 ? 'آهسته' : S.set.rate < 0.85 ? 'متوسط' : S.set.rate < 1 ? 'طبیعی' : 'سریع'}</small></div><input type="range" id="rate" min="0.6" max="1.1" step="0.05" value="${S.set.rate}" aria-label="سرعت صدا"></div>
    <div class="set"><div><b>هدف روزانه</b><small>دقیقه‌ی مطالعه در روز</small></div><select id="mins">${MINS.map(([m, t]) => `<option value="${m}" ${m === S.prof.mins ? 'selected' : ''}>${P(m)} دقیقه · ${t}</option>`).join('')}</select></div>
    <div class="set"><div><b>تلفظ فارسی</b><small>زیر هر کلمه، با حروف فارسی. بخش پررنگ تکیه‌ی کلمه است و حرف رنگی صدایی است که در فارسی نداریم.</small></div><label class="sw"><input type="checkbox" id="pron" ${S.set.pron !== false ? 'checked' : ''}><i></i></label></div>
    <div class="set"><div><b>اندازه‌ی متن</b></div><select id="size">${[[0.9, 'کوچک'], [1, 'معمولی'], [1.12, 'بزرگ'], [1.25, 'خیلی بزرگ']].map(([v, t]) => `<option value="${v}" ${v === S.set.size ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    <div class="set"><div><b>سطح درس روزانه</b><small>صفحه‌ی «امروز» درس بعدی را از این سطح پیشنهاد می‌دهد</small></div><select id="start">${LV.map(l => `<option value="${l.id}" ${l.id === S.prof.start ? 'selected' : ''}>${l.id} · ${l.fa}</option>`).join('')}</select></div>
    <div class="set"><div><b>آزمون تعیین سطح</b><small>سنجش دوباره‌ی سطح</small></div><button class="btn soft" id="replace">شروع آزمون</button></div>
    <div class="set"><div><b>نصب روی گوشی</b><small>آیفون: دکمه‌ی اشتراک ← «افزودن به صفحه‌ی اصلی». اندروید: منوی مرورگر ← «نصب برنامه».</small></div><span class="mut">${I.phone}</span></div>
    <a class="set" id="dl" href="Qadam-English.zip" download hidden><div><b>دانلود نسخه‌ی کامپیوتر</b><small>ویندوز و مک، کاملاً آفلاین (حدود ۷۰ مگابایت). از zip بیرون بیاورید و index.html را باز کنید.</small></div><span class="mut">${I.fwd}</span></a>
    <div class="set" id="rz"><div><b>پاک کردن پیشرفت</b><small>پیشرفت فقط روی همین دستگاه ذخیره است</small></div><button class="btn line" id="reset">پاک کردن</button></div>
  </div>`;
  $('#rate').oninput = e => { S.set.rate = +e.target.value; save(); const r = S.set.rate; $('#rateV').textContent = r < 0.75 ? 'آهسته' : r < 0.85 ? 'متوسط' : r < 1 ? 'طبیعی' : 'سریع'; };
  $('#rate').onchange = () => speak('Hello! Nice to meet you.');
  $('#mins').onchange = e => { S.prof.mins = +e.target.value; save(); chrome('me'); };
  $('#size').onchange = e => { S.set.size = +e.target.value; save(); applySize(); };
  $('#pron').onchange = e => { S.set.pron = e.target.checked; save(); };
  $('#replace').onclick = () => placement(true);
  if (location.protocol === 'https:') fetch('Qadam-English.zip', {method: 'HEAD'}).then(r => { const d = $('#dl'); if (r.ok && d && (r.headers.get('content-type') || '').includes('zip')) d.hidden = false; }).catch(() => {});
  $('#start').onchange = e => { setStart(e.target.value); me(); toast(`درس روزانه از سطح ${e.target.value}.`); };
  $('#reset').onclick = () => {
    $('#rz').innerHTML = '<div><b>مطمئن هستید؟</b><small>مرورها، زمان مطالعه و سطح پاک می‌شود.</small></div><div class="row"><button class="btn" style="background:var(--bad);color:#fff" id="yes">پاک شود</button><button class="btn soft" id="no">انصراف</button></div>';
    $('#yes').onclick = () => { S = {...S, srs: {}, xp: 0, streak: {last: '', n: 0}, steps: {}, day: {d: '', xp: 0}, hist: {}, tm: {}, prof: {done: false, goal: '', mins: 10, start: 'A1'}}; save(); location.hash = '#home'; route(); };
    $('#no').onclick = () => me();
  };
}

/* ---------- onboarding & placement ---------- */
function onboarding() {
  openStage('B2');
  $('#lx').hidden = true;
  const prof = {goal: S.prof.goal, mins: S.prof.mins};
  const steps = [welcome, goal, mins, level];
  let k = 0;
  const go = d => { k += d; steps[k](); };
  function welcome() {
    setP(0, '');
    body(`<div class="ob welcome">${MARK}<h1>انگلیسیِ واقعی،<br>قدم‌به‌قدم.</h1>
      <p class="lead">برنامه‌ای برای بزرگسالانِ فارسی‌زبان؛ از اولین جمله تا گفتگوی روان کاری.</p>
      <div class="feat">
        <div>${I.course}<span>چهار سطح استاندارد، از ${en('A1')} تا ${en('B2')}، با مسیر روشن</span></div>
        <div>${I.vol}<span>صدای واقعی برای همه‌ی کلمه‌ها و جمله‌ها، با نسخه‌ی آهسته</span></div>
        <div>${I.review}<span>مرور هوشمند؛ هر کلمه درست به‌موقع برمی‌گردد</span></div>
      </div></div>`);
    foot('<button class="btn accent big" id="nx">شروع کنیم</button>');
    $('#nx').onclick = () => go(1); enterKey('#nx');
  }
  function goal() {
    setP(1 / 4, '');
    body(`<div class="ob"><h1>هدف شما از یادگیری انگلیسی چیست؟</h1><p class="lead">مثال‌ها و پیشنهادها با هدف شما هماهنگ می‌شود.</p>
      <div class="choices" id="ch">${GOALS.map(([v, t, d, i]) => `<button class="choice ${prof.goal === v ? 'on' : ''}" data-v="${v}"><span class="ic">${i}</span><span><b>${t}</b><small>${d}</small></span><span class="tick">${I.check}</span></button>`).join('')}</div></div>`);
    foot(`<button class="btn soft" id="bk" aria-label="قبلی">${I.back}</button><button class="btn big" id="nx" ${prof.goal ? '' : 'disabled'}>ادامه</button>`);
    $('#ch').onclick = e => { const b = e.target.closest('.choice'); if (!b) return; prof.goal = b.dataset.v; goal(); };
    $('#bk').onclick = () => go(-1); $('#nx').onclick = () => go(1); enterKey('#nx');
  }
  function mins() {
    setP(2 / 4, '');
    body(`<div class="ob"><h1>روزانه چقدر زمان دارید؟</h1><p class="lead">پیوستگی از مقدار مهم‌تر است. بعداً قابل تغییر است.</p>
      <div class="choices" id="ch">${MINS.map(([m, t]) => `<button class="choice ${prof.mins === m ? 'on' : ''}" data-v="${m}"><span class="ic">${I.clock}</span><span><b>${P(m)} دقیقه در روز</b><small>${t} · حدود ${P(Math.round(m * 30 / 3.2))} کلمه‌ی جدید در ماه</small></span><span class="tick">${I.check}</span></button>`).join('')}</div></div>`);
    foot(`<button class="btn soft" id="bk" aria-label="قبلی">${I.back}</button><button class="btn big" id="nx">ادامه</button>`);
    $('#ch').onclick = e => { const b = e.target.closest('.choice'); if (!b) return; prof.mins = +b.dataset.v; mins(); };
    $('#bk').onclick = () => go(-1); $('#nx').onclick = () => go(1); enterKey('#nx');
  }
  function level() {
    setP(3 / 4, '');
    body(`<div class="ob"><h1>از کجا شروع کنیم؟</h1><p class="lead">یک آزمون کوتاه سطح شما را می‌سنجد تا زمانتان صرف مطالبی که می‌دانید نشود.</p>
      <div class="choices" id="ch">
        <button class="choice" data-v="test"><span class="ic">${I.target}</span><span><b>آزمون تعیین سطح</b><small>حدود ۳ دقیقه · پیشنهادی</small></span><span class="tick">${I.check}</span></button>
      </div>
      <p class="kicker" style="text-align:start;margin:10px 0 0">یا سطح را خودتان انتخاب کنید</p>
      <div class="choices" id="ch2">${LV.map(l => `<button class="choice" data-v="${l.id}" style="${sty(l.id)}"><span class="ic en" style="background:var(--c);color:var(--on);font-weight:800">${l.id}</span><span><b>${l.fa}</b><small>${esc(l.desc)}</small></span><span class="tick">${I.check}</span></button>`).join('')}</div>
      <p class="mut" style="font-size:.9rem">همه‌ی سطح‌ها و واحدها همیشه باز هستند؛ این فقط نقطه‌ی شروع درس روزانه است.</p></div>`);
    foot(`<button class="btn soft" id="bk" aria-label="قبلی">${I.back}</button>`);
    $('#bk').onclick = () => go(-1);
    $('#ch').onclick = e => {
      const b = e.target.closest('.choice'); if (!b) return;
      S.prof.goal = prof.goal; S.prof.mins = prof.mins; save();
      placement(false);
    };
    $('#ch2').onclick = e => {
      const b = e.target.closest('.choice'); if (!b) return;
      S.prof.goal = prof.goal; S.prof.mins = prof.mins; save();
      finishOnb(b.dataset.v);
    };
  }
  welcome();
}
function finishOnb(start) {
  S.prof.start = start; S.prof.done = true; save();
  closeStage(); location.hash = '#home'; route();
}
// Adaptive: 4 questions per level from A1 up; a level is passed with 3 of 4. Stops at the first miss.
function placement(again) {
  stopAll();
  openStage('B2');
  if (!again) $('#lx').hidden = true;
  let li = 0, inLv = 0, right = 0, n = 0;
  const pickQs = lv => shuffle(UNITS.filter(u => u.lv === lv)).slice(0, 4).map((u, k) => { const pool = k % 2 ? u.sents : u.words; return {it: shuffle(pool)[0], pool: UNITS.filter(x => x.lv === lv).flatMap(x => k % 2 ? x.sents : x.words), m: k === 1 ? 'a' : 't'}; });
  let qs = pickQs('A1');
  const q = () => {
    n++;
    setP(Math.min(0.95, n / 16), `${P(n)}`);
    const {it, pool, m} = qs[inLv];
    choiceQ({it, mode: m, pool, feedback: false, onAnswer: ok => {
      if (ok) right++;
      inLv++;
      if (inLv < 4) return q();
      if (right >= 3 && li < 3) { li++; inLv = 0; right = 0; qs = pickQs(LV[li].id); return q(); }
      done(right >= 3 ? 3 : li);
    }});
  };
  const done = idx => {
    const lv = LV[idx];
    setP(1, '');
    body(`<div class="ob welcome"><p class="kicker">سطح پیشنهادی برای شما</p><div class="lvres">${lv.id}</div><h1>${lv.fa}</h1>
      <p class="lead">${idx ? `درس روزانه از اولین واحد ${en(lv.id)} شروع می‌شود. همه‌ی سطح‌ها همیشه باز است تا هر جا خواستید بروید.` : 'از پایه شروع می‌کنیم تا پایه‌ی زبان شما محکم باشد. همه‌ی سطح‌ها همیشه باز است.'}</p></div>`);
    foot(`${idx ? `<button class="btn soft" id="low">شروع از ${LV[idx - 1].id}</button>` : ''}<button class="btn accent big" id="ok">شروع از ${lv.id}</button>`);
    $('#ok').onclick = () => finishOnb(lv.id);
    if (idx) $('#low').onclick = () => finishOnb(LV[idx - 1].id);
    enterKey('#ok');
  };
  body(`<div class="ob welcome"><span class="lvres" style="font-size:1.2rem;width:96px;height:96px">${I.target.replace('class="i"', 'class="i" style="width:44px;height:44px"')}</span><h1>آزمون تعیین سطح</h1>
    <p class="lead">چند سؤال کوتاه، از آسان به سخت. اگر پاسخی را نمی‌دانید، نزدیک‌ترین گزینه را انتخاب کنید. نتیجه فقط برای پیشنهاد نقطه‌ی شروع است.</p></div>`);
  foot('<button class="btn accent big" id="st">شروع آزمون</button>');
  $('#st').onclick = q; enterKey('#st');
}

/* ---------- boot ---------- */
addEventListener('claude:export', e => {
  if (e.detail && e.detail.setRows) e.detail.setRows('#view', Object.values(ITEMS).map(it => ({'سطح': it.lv, 'واحد': UNIT[it.unit].fa, 'انگلیسی': it.en, 'فارسی': it.fa})));
});
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* not allowed here */ }
}
if (/^\?v=\d+$/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash); // left by sw.js after an update
route();
}
