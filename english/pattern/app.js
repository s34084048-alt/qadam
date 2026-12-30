// Qadam Olgoo: one fixed frame, one slot, thirty pieces; every frame is one lesson.
{ const d = document.createElement('div'); d.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute'; d.append(document.createElement('i'), document.createElement('i')); document.body.append(d); document.documentElement.classList.toggle('nogap', d.scrollHeight !== 1); d.remove(); }
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const wait = ms => new Promise(r => setTimeout(r, ms));
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const root = $('#app'), sheet = $('#gadget');

const FRAMES = [], BY = {};
LEVELS.forEach(l => l.units.forEach((u, ui) => u.f.forEach((f, fi) => {
  Object.assign(f, {id: `${l.id}-${ui + 1}-${fi + 1}`, lv: l.id}); FRAMES.push(f); BY[f.id] = f;
})));
const say = (f, i) => { const s = f.en.replace('___', f.s[i][0]); return s[0].toUpperCase() + s.slice(1); };
// The same example, changed: question, past, about her ... Must build the same text as vary() in tools/build.py.
function vary(f, v, i) {
  let p = f.s[i][0]; const [code, en, swap] = v;
  for (const a in swap) p = p.replace(new RegExp(`\\b${a}\\b`, 'g'), swap[a]);
  if (/(^|\. )___/.test(f.en) && !en.startsWith('___') && !/^I\b/.test(p)) p = p[0].toLowerCase() + p.slice(1);
  if (en.startsWith('___')) p = p[0].toUpperCase() + p.slice(1);
  const t = en.replace('___', p); return {code, en, p, task: v[3] || TURN[code], text: t[0].toUpperCase() + t.slice(1)};
}
const some = f => Math.random() * f.s.length | 0;
const kind = (f, i) => f.v[i % 8 % f.v.length]; // which change belongs to example i, as in changed() in tools/build.py
const mean = (f, i) => f.fa.replace('___', f.s[i][1]);

/* ---------- saved progress ---------- */
const KEY = 'olgoo.v1'; // what is kept about each sentence, word and structure: memory.js
let S = {lv: 'A1', done: {}, box: {}, slow: false};
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked: progress lasts for this visit */ }
if (!LEVELS.some(l => l.id === S.lv)) S.lv = 'A1';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* as above */ } };
const size = () => document.documentElement.classList.toggle('big', !!S.big); size();

/* ---------- sound ---------- */
const AU = new Audio(); let auEnd = null;
AU.preload = 'auto';
const SLOW = .66; // the speed of "slow" where there is no slow recording; a smaller change is hard to hear
let slowAt = 0; // a later tap, or the end of the step, wins while a clip is still loading
function hush() { const e = auEnd; auEnd = null; slowAt++; SAID = null; AU.pause(); LA.pause(); if (NODE) { try { NODE.stop(); } catch (x) { /* ended */ } NODE = null; } if (window.speechSynthesis) speechSynthesis.cancel(); AU.onended = AU.onplaying = AU.ontimeupdate = null; note(); if (e) e(); }
// A silent lesson must say why, so every failure ends in a visible line with a button.
function note(text, again) {
  let n = $('#snd'); if (!text) { if (n) n.remove(); return; }
  if (!n) { n = document.createElement('button'); n.id = 'snd'; document.body.append(n); }
  n.innerHTML = I.play + text; n.onclick = again; n.setAttribute('role', 'status');
}
function playUrl(src, o = {}) { // o.at: start second, o.tick(second) while it plays, o.rate: speed, o.max: longest wait in ms
  hush();
  return new Promise(res => {
    let tries = window.NATIVE ? 1 : 0, on = false, late, guard; const rate = o.rate || 1;
    const mine = () => auEnd === end;
    const end = () => { clearTimeout(late); clearTimeout(guard); if (mine()) { auEnd = null; note(); } res(); };
    const again = () => { playUrl(src, o); };
    const lost = () => { if (!mine()) return; end(); note('صدا بارگذاری نشد. اینترنت را چک کن و اینجا بزن', again); };
    // 1: the file itself; 2: fetched whole (no ranges, no streaming); 3: Web Audio, which needs no <audio> at all
    const web = async () => { try { const r = await fetch(src); if (!r.ok) throw 0; const b = await r.arrayBuffer(); if (!mine()) return; on = true; clearTimeout(late); note(); await webPlay(b, o, mine); if (mine()) end(); } catch (x) { lost(); } };
    const go = async () => {
      let failed = false; const n = ++tries;
      const fail = () => { if (failed || n !== tries || !mine()) return; failed = true; if (n < 2) setTimeout(() => mine() && go(), 300); else web(); };
      let url = src; if (n === 2) { try { const r = await fetch(src); if (!r.ok) throw 0; url = URL.createObjectURL(await r.blob()); } catch (x) { return fail(); } if (!mine()) return; }
      AU.onerror = fail; AU.defaultPlaybackRate = rate; AU.src = url;
      // only now: a late "ended" of the clip before must not end this one
      AU.onended = () => mine() && end();
      AU.onplaying = () => { if (!mine()) return; on = true; clearTimeout(late); if (AU.playbackRate !== rate) AU.playbackRate = rate; note(); }; // in case the browser reset the speed while loading
      AU.ontimeupdate = o.tick ? () => mine() && o.tick(AU.currentTime) : null;
      AU.playbackRate = rate; if (o.at) { AU.currentTime = o.at; AU.onloadedmetadata = () => { if (mine() && AU.currentTime < o.at - .1) AU.currentTime = o.at; }; } else AU.onloadedmetadata = null;
      const p = AU.play();
      if (p) p.catch(e => {
        if (!mine()) return;
        if (e.name === 'NotAllowedError') { if (CTX && CTX.state === 'running') return web(); end(); note('برای پخش صدا اینجا بزن', again); } // opened by a link: browsers want one tap first
        else if (e.name !== 'AbortError') fail();
      });
    };
    auEnd = end;
    late = setTimeout(() => { if (mine() && !on) note('صدا در حال بارگذاری است…', again); }, 1500);
    guard = setTimeout(() => (on ? end() : lost()), o.max || 30000);
    go();
  });
}
const play = id => playUrl(`audio/${id}.mp3`);
// iPhone lets a page play sound later only through an element that has already played during a tap.
const HUSH = 'data:audio/wav;base64,' + btoa('RIFF\x64\x06\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1f\0\0\x80\x3e\0\0\x02\0\x10\0data\x40\x06\0\0' + '\0'.repeat(1600));
let CTX = null, NODE = null, open1 = false;
const wakeCtx = () => { try { CTX = CTX || new (window.AudioContext || window.webkitAudioContext)(); if (CTX.state !== 'running') CTX.resume().catch(() => {}); } catch (x) { /* no Web Audio */ } };
addEventListener('pointerup', () => { // on every tap: a call or the microphone can put the sound to sleep again
  wakeCtx(); if (open1 || !AU.paused || auEnd) return;
  AU.onended = AU.onerror = AU.onplaying = AU.onloadedmetadata = null; AU.src = HUSH; const p = AU.play(); if (p) p.then(() => { open1 = true; }, () => {});
}, {capture: true});
async function webPlay(bytes, o = {}, mine = () => true) {
  wakeCtx(); if (!CTX) throw Error('no webaudio'); if (CTX.state !== 'running') await Promise.race([CTX.resume(), wait(1500)]); if (CTX.state !== 'running') throw Error(CTX.state);
  const b = await new Promise((y, n) => { const p = CTX.decodeAudioData(bytes, y, n); if (p && p.catch) p.catch(n); }); if (!mine()) return;
  const s = NODE = CTX.createBufferSource(), from = o.at || 0, t0 = CTX.currentTime; s.buffer = b; s.playbackRate.value = o.rate || 1; s.connect(CTX.destination);
  const t = o.tick && setInterval(() => mine() && o.tick(from + (CTX.currentTime - t0) * (o.rate || 1)), 100);
  await new Promise(r => { s.onended = r; s.start(0, from); }); clearInterval(t); if (NODE === s) NODE = null;
}
const clip = (f, i, slow) => (slow ? slowClip(f, i) : f.s[i][3] ? play(f.s[i][3]) : lateClip(f, i));
const FILES = 20; // the examples after these share one pack (f.n)
async function clipUrl(f, i) { if (f.s[i][3]) return `audio/${f.s[i][3]}.mp3`; const u = await Promise.race([unpack(f.n, f.s.length - FILES), wait(7000)]); return u && u[i - FILES]; }
async function lateClip(f, i) { hush(); const me = slowAt, u = await clipUrl(f, i); if (me === slowAt) return u ? playUrl(u) : read(say(f, i)); }
// The slow recording if it is here; if not, the normal one played slowly, so that a tap is never answered by silence.
async function slowClip(f, i) {
  hush(); const me = slowAt, u = await Promise.race([unpackOf(f, i >> 3, 'q'), wait(250)]); if (me !== slowAt) return;
  if (u) return playUrl(u[i % 8]); const w = await clipUrl(f, i); if (me === slowAt) return w ? playUrl(w, {rate: SLOW}) : read(say(f, i), true);
}
// Changed sentences come in files of eight (the last one is shorter): the sizes, then the clips.
const PACKS = {};
function unpack(id, count = 8, dir = 'audio/') {
  return PACKS[id] = PACKS[id] || fetch(`${dir}${id}.bin`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => {
    const v = new DataView(b); let at = count * 4;
    return Array.from({length: count}, (_, k) => { const n = v.getUint32(k * 4, true); at += n; return URL.createObjectURL(new Blob([b.slice(at - n, at)], {type: 'audio/mpeg'})); });
  }).catch(() => { delete PACKS[id]; return null; });
}
const unpackOf = (f, k, set = 'p') => unpack(f[set][k], Math.min(8, f.s.length - k * 8));
async function clipVar(f, i, text, alive) {
  const u = await Promise.race([unpackOf(f, i >> 3), wait(6000)]); if (!alive()) return;
  return u ? playUrl(u[i % 8]) : read(text);
}
// The phone's own voice, for sentences without a recording.
let SAID = null; const mute1 = () => note('صدا پخش نشد: این گوشی صدای انگلیسی ندارد یا اینترنت قطع است', () => note());
function read(text, slow) {
  hush(); const ss = window.speechSynthesis; if (!ss) { mute1(); return Promise.resolve(); }
  return new Promise(res => {
    ss.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = slow ? .6 : .9; SAID = u; u.onend = () => res(); u.onerror = () => { if (SAID === u) mute1(); res(); }; setTimeout(res, 12000);
    u.voice = ss.getVoices().find(v => /^en[-_]US/.test(v.lang) && /samantha|google us|jenny|aria|natural/i.test(v.name)) || null; ss.speak(u);
  });
}
// The clips of the next few examples only: the whole lesson at once is about 2 MB, too much for a weak line.
const ahead = (f, from, n) => { if (location.protocol !== 'file:') f.s.slice(from, from + n).forEach(s => (s[3] ? fetch(`audio/${s[3]}.mp3`).catch(() => {}) : unpack(f.n, f.s.length - FILES))); };
const warm = f => {
  f.s.forEach(s => { new Image().src = pic(s[2]); }); if (location.protocol === 'file:') return;
  if (!S.full && !window.NATIVE) return ahead(f, 0, 4); // everything only when asked for in the settings
  if (f.t) unpack(f.t, f.c.length * 2);
  Promise.all([unpack(f.n, f.s.length - FILES), ...f.s.map(s => s[3] && fetch(`audio/${s[3]}.mp3`).catch(() => {}))]).then(() => Promise.all(f.q.map((_, k) => unpackOf(f, k, 'q')))).then(() => f.p.forEach((_, k) => unpackOf(f, k)));
};

/* ---------- pieces of UI ---------- */
// A sound button is lit from the tap until its clip has ended, so it never looks dead.
async function lit(b, play) { const me = b.lit = Math.random(); b.setAttribute('aria-pressed', 'true'); try { await play(); } finally { if (b.lit === me) b.setAttribute('aria-pressed', 'false'); } }
const svg = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>'), play: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>'),
  slow: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'), mic: svg('<rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22"/>'),
  stop: svg('<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>'), ok: svg('<path d="M5 12.5l4.5 4.5L19 7"/>'), auto: svg('<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5"/>'),
  mix: svg('<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>'),
  prev: svg('<path d="M9 5l7 7-7 7"/>'), pause: svg('<path d="M8.5 6v12M15.5 6v12"/>'), go: svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'), rec: svg('<circle cx="12" cy="12" r="6" fill="currentColor"/>'),
  me: svg('<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>')
};
const pic = k => `img/${k}.svg`;
const img = (k, c = '') => `<img class="${c}" src="${pic(k)}" alt="" width="200" height="200" draggable="false">`;
// Persian text with English inside: every English run stays in its own order
const faHTML = t => esc(t).replace(/[A-Za-z][A-Za-z0-9'’.?!]*(?:(?:[ ,\/=+…]+)[A-Za-z][A-Za-z0-9'’?!]*)*/g, m => { const end = /[.]+$/.exec(m), w = end ? m.slice(0, -end[0].length) : m; return `<bdi lang="en" dir="ltr">${w}</bdi>${end ? end[0] : ''}`; });
const slot = (t, c = '') => (t == null ? `<span class="slot empty ${c}"><span class="sr">جای خالی</span></span>` : `<span class="slot ${c}">${esc(t)}</span>`);
// The frame, with the slot empty or holding a piece. The punctuation after the slot sticks to it.
function rail(f, i, c = '') {
  const [a, b] = f.en.split('___'), m = /^[?.,!]*/.exec(b)[0], t = i == null ? null : f.s[i][0];
  return `<p class="rail ${c}" lang="en" dir="ltr">${esc(a)}<span class="keep">${slot(t && !a.trim() ? t[0].toUpperCase() + t.slice(1) : t)}${m}</span>${esc(b.slice(m.length))}</p>`;
}
function railFa(f, i) { const [a, t] = f.fa.split('___'), b = i == null ? t.replace(/^\./, '') : t; return `<p class="fa">${esc(a)}${i == null ? '<span class="gapfa">…</span>' : `<mark>${esc(f.s[i][1])}</mark>`}${esc(b)}</p>`; }
const pron = p => `<p class="pron" aria-label="تلفظ فارسی">${pronIn(p)}</p>`;
const pronIn = p => esc(p).replace(/\{/g, '<b>').replace(/\}/g, '</b>').replace(/\[/g, '<i>').replace(/\]/g, '</i>');

/* ---------- the path: every rule before the frame that needs it ---------- */
const TRAIL = [];
{ const seen = new Set();
  LEVELS.forEach(l => l.units.forEach(u => { // a rule taught in an earlier unit is only mentioned
    u.fresh = u.g.filter(id => !seen.has(id) && seen.add(id)); u.path = [];
    for (let k = 0; k < Math.max(u.f.length, u.fresh.length); k++) { if (u.fresh[k]) u.path.push({id: 'g/' + u.fresh[k], g: GRAMMAR.find(g => g.id === u.fresh[k]), lv: l.id, u}); if (u.f[k]) u.path.push({id: u.f[k].id, f: u.f[k], lv: l.id, u}); }
    TRAIL.push(...u.path);
  })); }
const after = id => TRAIL[TRAIL.findIndex(x => x.id === id) + 1];
const nextUp = () => { // what comes next on this level; rules of units whose frames are all done are not asked for again
  const list = TRAIL.filter(x => x.lv === S.lv), half = S.at && list.find(x => x.id === S.at.id);
  return half || list.find(x => !S.done[x.id] && !(x.g && x.u.f.every(f => S.done[f.id]))) || list[0];
};
const stars3 = n => `<span class="stars" aria-label="${n ? fa(n) + ' ستاره از ۳' : 'هنوز شروع نشده'}">${[1, 2, 3].map(j => `<i class="${j <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const ruleRow = g => `<a class="row grow" href="#/g/${g.id}"><span class="rtxt"><span class="gtag">قاعده</span><b lang="en" dir="ltr">${esc(g.en)}</b><span class="rfa">${esc(g.fa)}</span></span>${stars3(S.done['g/' + g.id] || 0)}</a>`;
const old = u => { const o = u.g.filter(id => !u.fresh.includes(id)); return o.length ? `<p class="uold">از قاعده‌های قبلی استفاده می‌کند: ${o.map(id => `<a href="#/g/${id}">${esc(GRAMMAR.find(g => g.id === id).fa)}</a>`).join('، ')}</p>` : ''; };

/* ---------- home ---------- */
let run = 0, spin = 0; // run changes whenever the screen changes, so a finished sound never moves a screen that is gone
// A picture that did not arrive is asked for again by another road; if that fails too, its place stays empty instead of showing a broken sign.
document.addEventListener('error', async e => {
  const i = e.target; if (i.tagName !== 'IMG' || i.dataset.re) return; const src = i.getAttribute('src'); if (!/^(img|photo)\//.test(src)) return;
  i.dataset.re = 1; i.classList.add('noimg');
  for (const ms of [400, 2500, 8000]) {
    await wait(ms); if (!i.isConnected) return;
    try { const r = await fetch(src, {cache: 'reload'}); if (!r.ok) continue; const b = await r.blob(); i.onload = () => i.classList.remove('noimg'); i.src = URL.createObjectURL(b); return; } catch (x) { /* next try */ }
  }
}, true);
const photo = k => `photo/${k}.webp`; // photographs: tools/photos.txt
const levelBar = () => `<div class="levels" role="group" aria-label="سطح">${LEVELS.map(l => `<button data-lv="${l.id}" aria-pressed="${l.id === S.lv}"><b lang="en">${l.id}</b><span>${l.fa}</span></button>`).join('')}</div>`;
const levelWire = again => $$('[data-lv]').forEach(b => { b.onclick = () => { S.lv = b.dataset.lv; save(); clearInterval(spin); const y = scrollY; again(); scrollTo(0, y); $(`[data-lv=${S.lv}]`).focus({preventScroll: true}); }; });
const strip = (title, href, all, tiles) => `<section class="shelfx"><header><h2>${title}</h2><a href="#/${href}">${all}</a></header><div class="stripx" tabindex="0" role="group" aria-label="${title}">${tiles}</div></section>`;
function home() {
  const up = nextUp(), next = up.f || nextFrame(), started = Object.keys(S.done).length > 0 || !!S.at || progress().some(Boolean), pf = S.prof || {};
  // the big button always opens the lesson in the picture; review has its own line under «امروز»
  const go = S.at && S.at.id === up.id ? 'ادامه‌ی درس' : TRAIL.some(x => x.lv === S.lv && S.done[x.id]) ? 'درس بعدی' : 'شروع درس اول';
  const real = REAL.filter(u => u.lv === S.lv), books = LIBRARY.filter(b => b.lv === S.lv);
  root.className = 'home first';
  root.innerHTML = `
    <header class="top"><div><h1>${pf.name ? `سلام، ${esc(pf.name)}` : 'قدم الگو'}</h1><p>${pf.mins ? `امروز ${fa(Math.min(minutes(dateKey(new Date())), pf.mins))} از ${fa(pf.mins)} دقیقه` : 'یک قالب یاد بگیر، سی جمله بگو'}</p></div>
      <a class="ic gear" href="#/settings" aria-label="تنظیم، یادآور و پشتیبان">${PEN.gear}</a></header>${inAppNote()}
    <a class="hero" href="#/${up.id}"><img src="${photo(S.lv)}" alt="" width="900" height="960"><span class="hin">
      <span class="hrail">${rail(next, 0)}</span><span class="hfa">${railFa(next, 0)}</span>
      <span class="btn yellow">${go}</span></span></a>
    ${levelBar()}
    ${started ? todayCard() : ''}${placeCard()}
    ${strip('انگلیسی واقعی آمریکایی', 'real', `هر ${fa(real.length)} موقعیت`, real.map(sceneTile).join(''))}
    ${strip('داستان و پادکست', 'lib', 'کتابخانه', books.map(bookLink).join(''))}
    <footer><a href="#/check">صدا یا میکروفون کار نمی‌کند؟</a><a href="#/about">درباره‌ی برنامه و حریم خصوصی</a></footer>`;
  levelWire(home); if ($('#cl')) $('#cl').onclick = e => copyText(location.href.split('#')[0], e.currentTarget);
  let k = 0; clearInterval(spin);
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) spin = setInterval(() => { // the first picture shows the method: only the piece changes
    if (!$('.hero')) { clearInterval(spin); return; } if (document.hidden) return;
    k = (k + 1) % 8; $('.hrail').innerHTML = rail(next, k); $('.hfa').innerHTML = railFa(next, k);
  }, 2800);
}
function learn() { // every lesson of the level: patterns and structures
  const lv = LEVELS.find(l => l.id === S.lv); root.className = 'home';
  root.innerHTML = `<header class="ph"><h1>درس‌ها</h1><a class="chip" href="#/book">${PEN.read} کتاب قاعده‌ها</a></header>${levelBar()}
    <div class="tabs" role="group" aria-label="بخش">${[['f', 'قالب‌ها', 'یک جای خالی، سی جمله'], ['g', 'ساختارها', 'I, you, he, she, it, we, they']].map(t => `<button data-tab="${t[0]}" aria-pressed="${(S.tab || 'f') === t[0]}"><b>${t[1]}</b><span dir="auto">${t[2]}</span></button>`).join('')}</div>
    ${S.tab === 'g' ? structList(S.lv) : lv.units.map(u => `<section class="unit"><h2>${UNIT_SVG[u.e] || img(u.e)}<span>${esc(u.fa)}<small lang="en" dir="ltr">${esc(u.en)}</small></span></h2>
      ${old(u)}${u.path.map(x => { if (x.g) return ruleRow(x.g); const f = x.f, n = S.done[f.id] || 0, at = S.at && S.at.id === f.id; return `<a class="row" href="#/${f.id}"><span class="rtxt">${rail(f, null, 'sm')}<span class="rfa">${esc(f.fa.replace(/___\.?/, '…'))}${at ? ' · <b>نیمه‌کاره</b>' : ''}</span></span>${stars3(n)}</a>`; }).join('')}</section>`).join('')}`;
  levelWire(learn);
  $$('[data-tab]').forEach(b => { b.onclick = () => { S.tab = b.dataset.tab; save(); const y = scrollY; learn(); scrollTo(0, y); $(`[data-tab=${S.tab}]`).focus({preventScroll: true}); }; });
}
function practice() {
  const list = FRAMES.filter(f => f.lv === S.lv), lv = S.lv; root.className = 'home';
  root.innerHTML = `<header class="ph"><h1>تمرین</h1></header>${levelBar()}
    <h2 class="gh">حرف زدن</h2><div class="group">${talkCard()}<button class="tool" id="openG"><span class="tmic">${I.mic}</span><span><b>گجت تلفظ</b><small>بگو و ببین کدام کلمه درست شنیده شد</small></span></button>${sayCard(lv)}</div>
    <h2 class="gh">کلمه و متن</h2><div class="group">${wordCard(lv)}${readCard(lv)}${writeCard(lv)}</div>
    <h2 class="gh">سنجش</h2><div class="group">${testCard(lv)}${tile('mix', I.mix, `چالش ترکیبی ${lv}`, `۱۰ جمله‌ی درهم از ${fa(list.length)} قالب`)}${tile('level', LIBC.find, 'تعیین سطح', 'از کجا شروع کنم؟ حدود ۵ تا ۱۰ دقیقه')}</div>`;
  levelWire(practice); $('#openG').onclick = () => gadget();
}

/* ---------- the bar at the bottom ---------- */
const TABS = [['', 'امروز', '<path d="M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z"/>', /^$|^real$/], ['learn', 'درس‌ها', '<path d="M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z"/>', /^learn|^book/], ['practice', 'تمرین', '<path d="M12 4a2.6 2.6 0 0 1 2.6 2.6v5a2.6 2.6 0 0 1-5.2 0v-5A2.6 2.6 0 0 1 12 4zM6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3"/>', /^practice|^talk|^words|^read|^write|^say|^listen|^mix/], ['lib', 'کتابخانه', '<path d="M12 6.5C10 5 7 4.5 3.5 4.5v14c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-14C17 4.5 14 5 12 6.5zM12 6.5v14"/>', /^lib/], ['me', 'من', '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c.8-3.8 3.8-5.5 7.5-5.5s6.7 1.7 7.5 5.5"/>', /^me|^settings|^about|^check|^level/]];
const dock = $('#dock'); let lastTab = '';
dock.innerHTML = TABS.map(t => `<a href="#/${t[0]}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${t[2]}</svg><span>${t[1]}</span></a>`).join('');
function docked() { // shown on lists, hidden inside a lesson
  const id = location.hash.replace(/^#\/?/, ''), on = root.classList.contains('home'); dock.hidden = !on; document.body.classList.toggle('docked', on); if (!on) return;
  const at = TABS.findIndex(t => t[3].test(id)); [...dock.children].forEach((a, i) => { if (i === at) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  lastTab = /^(learn|practice|real|book|lib|me)?$/.test(id) ? id : lastTab;
}
new MutationObserver(docked).observe(root, {attributes: true, attributeFilter: ['class']}); addEventListener('hashchange', () => setTimeout(docked));

/* ---------- lesson ---------- */
const STEPS = [['قاعده', ruleStep], ['ببین و بشنو', see], ['قطعه را پیدا کن', choose], ['جمله را بچین', order], ['جمله را عوض کن', change], ['مکالمه با قاعده', talkStep], ['سریع بشنو', fast], ['از حفظ بگو', recall], ['بگو', speakStep], ['جواب بده', reply]];
const stepsOf = f => STEPS.filter(s => s[1] !== talkStep || f.c);
const OLDSTEPS = [see, choose, order, change, fast, speakStep, reply]; // before 1.4 a half-done lesson kept only the number of its step
const stepAt = a => { const fn = a.k ? (STEPS.find(s => s[1].name === a.k) || [])[1] : OLDSTEPS[a.i]; return Math.max(0, stepsOf(BY[a.id]).findIndex(s => s[1] === fn)); };
let tally;

/* ---------- the way back ---------- */
// Every question is a screen that can be drawn again. "Previous" draws the one before; what was answered once is not counted twice.
let PATH = [], POS = -1, PRUN = -1, TOK = 0, REPLAY = false, NOW = null, BACK0 = null, guard = '';
function screen(draw) { // a new screen, shown for the first time
  if (PRUN !== run) { PATH = []; PRUN = run; }
  if (NOW) NOW.href = NOW.href || $('.bar .ic').getAttribute('href');
  PATH.push({draw, at: NOW, tried: false}); POS = PATH.length - 1; putScreen();
}
function putScreen() {
  const e = PATH[POS]; TOK++; hush(); Speech.cancel();
  if (NOW !== e.at || !$('#body')) { shell(...e.at.a); NOW = e.at; if (NOW.href) $('.bar .ic').href = NOW.href; bar(NOW.p); }
  REPLAY = e.tried; e.draw();
  const back = POS > 0 || !!BACK0, b = $('#prev'); if (b) b.hidden = !back;
  if (back && guard !== location.hash) { guard = location.hash; history.pushState({q: 1}, ''); } // the phone's own Back button goes to the previous question, too
}
const stay = alive => { const t = TOK; return () => t === TOK && alive(); }; // false once this screen has been left
function forward(go) { const e = PATH[POS]; if (e) e.tried = true; if (PRUN === run && POS < PATH.length - 1) { POS++; putScreen(); } else go(); }
function goBack() { if (PRUN === run && POS > 0) { POS--; putScreen(); return true; } if (BACK0) { BACK0(); return true; } return false; }
function overNow() { PATH = []; POS = -1; BACK0 = null; REPLAY = false; TOK++; } // the lesson is finished
addEventListener('popstate', () => { if (!guard || guard !== location.hash) return; guard = ''; if (PRUN === run && PATH.length) { if (!goBack()) location.hash = '#/'; } });
function shell(title, at, total) {
  NOW = {a: [title, at, total], p: 0};
  root.className = 'lesson';
  root.innerHTML = `<header class="bar"><a class="ic" href="#/${lastTab}" aria-label="بستن درس">${I.x}</a><button class="chip prev" id="prev" hidden>${I.prev} قبلی</button>
    <div class="segs" role="img" aria-label="مرحله‌ی ${fa(at + 1)} از ${fa(total)}">${Array.from({length: total}, (_, i) => `<i class="${i < at ? 'on' : i === at ? 'now' : ''}"><b></b></i>`).join('')}</div></header>
    <h1 class="step">${title}</h1><div id="body"></div><div id="foot"></div>`;
  $('#prev').onclick = goBack; scrollTo(0, 0);
}
const bar = p => { const b = $('.segs .now b'); if (b) b.style.width = p * 100 + '%'; };
const inStep = p => { if (REPLAY) return; if (NOW) NOW.p = p; bar(p); };
// Thirty examples: eight with different pictures for the listening board, and twelve more for step 2, those never practised first.
function part(f, old) {
  const pics = new Set(), all = mix(f.s.map((_, i) => i)).sort((a, b) => !!S.box[f.id + '-' + a] - !!S.box[f.id + '-' + b]);
  f.fast = old || all.filter(i => pics.size < 8 && !pics.has(f.s[i][2]) && pics.add(f.s[i][2]));
  f.rest = mix(all.filter(i => !f.fast.includes(i)).slice(0, 12));
}
function halfway(f, me) { // the first half is a full sitting; the rest can wait
  return new Promise(ok => screen(() => { root.innerHTML = `<div class="end">${img(f.s[f.fast[0]][2], 'mid')}<h1>نیمه‌ی درس تمام شد</h1><p>شنیدن سریع، گفتن و جواب دادن مانده است. می‌توانی الان ادامه بدهی یا بعداً از همین‌جا شروع کنی.</p><button class="btn main" id="go">ادامه بده</button><a class="btn" href="#/">بقیه برای بعد</a></div>`;
    scrollTo(0, 0); $('#go').onclick = () => forward(() => ok(me === run));
  }));
}
async function lesson(f) {
  const me = ++run, back = S.at && S.at.id === f.id ? S.at : null, my = stepsOf(f), from = back ? stepAt(back) : 0; warm(f); tally = back ? {...back.t} : {right: 0, all: 0};
  part(f, back && back.fast); const keep = i => { S.at = {id: f.id, k: my[i][1].name, t: {...tally}, fast: f.fast}; save(); };
  BACK0 = from ? () => { if (from > 1) keep(from - 1); else delete S.at; lesson(f); } : null; // a lesson taken up again can still go back to the step before
  for (let i = from; i < my.length; i++) {
    if (i) keep(i); // a lesson left halfway goes on from the same step
    if (my[i][1] === fast && !(back && i === from)) { did('les'); if (!await halfway(f, me)) return; }
    shell(my[i][0], i, my.length);
    await new Promise(next => my[i][1](f, next, () => me === run));
    if (me !== run) return;
  }
  const acc = tally.all ? tally.right / tally.all : 1, stars = acc >= .9 ? 3 : acc >= .7 ? 2 : 1;
  S.done[f.id] = Math.max(S.done[f.id] || 0, stars); delete S.at; did('les'); overNow();
  const n = after(f.id);
  root.innerHTML = `<div class="end"><div class="fan">${f.fast.map(k => f.s[k]).map((s, i) => `<span style="--k:${i}">${img(s[2])}</span>`).join('')}</div>
    <span class="stars big" aria-label="${fa(stars)} ستاره از ۳">${[1, 2, 3].map(k => `<i class="${k <= stars ? 'on' : ''}"></i>`).join('')}</span>
    <h1>این قالب مال توست</h1>${rail(f, null)}<p>با ${fa(f.s.length)} مثال تمرین کردی. ${fa(Math.round(acc * 100))}٪ جواب‌ها در اولین تلاش درست بود.</p>
    ${n ? `<a class="btn main" href="#/${n.id}">${n.g ? `قاعده‌ی بعدی: ${esc(n.g.fa)}` : 'قالب بعدی'}</a>` : ''}<button class="btn" id="ag">یک دور دیگر با تمرین‌های دیگر</button><a class="btn" href="#/learn">فهرست درس‌ها</a></div>`;
  $('#ag').onclick = () => lesson(f);
  if (n && n.lv !== S.lv) { S.lv = n.lv; save(); }
}
const count = ok => { if (REPLAY) return; if (PRUN === run && PATH[POS]) PATH[POS].tried = true; tally.all++; if (ok) tally.right++; };
const foot = html => { $('#foot').innerHTML = html; };

// The rule: why the sentence is built this way, and the same sentence for my / your / his ... or I / you / he ...
function painted(f, o) { // the piece on yellow, the words that differ from the frame underlined
  const base = new Set(f.en.toLowerCase().split(/\s+/)), same = o.en === f.en;
  return o.en.split(/(\s+)/).map(w => { const at = w.indexOf('___'); return at >= 0 ? `${esc(w.slice(0, at))}<span class="sj">${esc(at ? o.p : o.text.startsWith(o.p[0].toUpperCase()) && o.en.startsWith('___') ? o.p[0].toUpperCase() + o.p.slice(1) : o.p)}</span>${esc(w.slice(at + 3))}` : !w.trim() || same || base.has(w.toLowerCase()) ? esc(w) : `<span class="vb">${esc(w)}</span>`; }).join('');
}
const structOf = id => GRAMMAR.find(g => g.id === id);
const unitOf = f => LEVELS.find(l => l.id === f.lv).units[f.id.split('-')[1] - 1];
function ruleStep(f, next, alive0) { screen(() => {
  const alive = stay(alive0), rows = [{en: f.en, p: f.s[0][0], text: say(f, 0), task: 'جمله‌ی این درس', play: slow => clip(f, 0, slow)},
    ...f.v.map((v, k) => { const i = f.s.findIndex((_, j) => kind(f, j) === f.v[k]), o = vary(f, v, i); return {...o, play: () => clipVar(f, i, o.text, alive)}; })], heard = new Set();
  if (location.protocol !== 'file:') unpackOf(f, 0);
  $('#body').innerHTML = `<p class="rule why">${faHTML(f.w || f.tip)}</p><p class="tip">هر جمله را بزن و بشنو. زرد قطعه است و کلمه‌ی خط‌دار چیزی است که طبق قاعده عوض شده.</p>
    <div class="grid rtab">${rows.map((o, k) => `<button data-k="${k}"${k >= 3 && rows.length > 4 ? ' hidden' : ''}><small>${faHTML(o.task)}</small><span lang="en" dir="ltr">${painted(f, o)}</span></button>`).join('')}</div>
    ${rows.length > 4 ? `<button class="btn soft" id="more">${fa(rows.length - 3)} مثال دیگر</button>` : ''}
    <p class="glinks">${unitOf(f).g.map(id => `<a class="chip" href="#/g/${id}">درس کامل: ${esc(structOf(id).fa)}</a>`).join('')}</p>`;
  if ($('#more')) $('#more').onclick = e => { $$('.rtab button').forEach(x => { x.hidden = false; }); e.currentTarget.remove(); };
  $$('.rtab button').forEach(b => { b.onclick = () => { heard.add(b.dataset.k); inStep(heard.size / $$('.rtab button:not([hidden])').length); b.classList.add('seen'); $$('.rtab button').forEach(x => x.classList.toggle('on', x === b)); rows[+b.dataset.k].play(); }; });
  foot('<button class="btn main" id="go">فهمیدم، برو به مثال‌ها</button>'); $('#go').onclick = () => { hush(); forward(next); };
}); }
// A short conversation that needs the rule: some words are chosen by the learner, and every line says why.
function talkStep(f, next, alive0) { const tried = new Set(); screen(() => {
  const alive = stay(alive0), N = f.c.length, full = c => c[1] + (c[2] ? c[2][0] : '') + c[3]; let slowly = false;
  if (location.protocol !== 'file:') unpack(f.t, N * 2);
  const hear = async k => { const me = slowAt, u = await Promise.race([unpack(f.t, N * 2), wait(6000)]); if (!alive()) return; return u ? playUrl(u[k + (slowly ? N : 0)]) : read(full(f.c[k]), slowly); };
  $('#body').innerHTML = `<div class="ctl"><button class="chip" id="sl" aria-pressed="false">${I.slow} آهسته</button><button class="chip" id="al" hidden>${I.play} همه‌ی مکالمه</button></div><div class="chat gch"></div><div id="op"></div>`;
  foot('<p class="msg" role="status"></p>');
  $('#sl').onclick = e => { slowly = !slowly; e.currentTarget.setAttribute('aria-pressed', slowly); };
  $('#al').onclick = e => lit(e.currentTarget, async () => { const t = {}; hear.now = t; for (let k = 0; k < N && alive() && hear.now === t; k++) { await hear(k); await wait(350); } });
  (function line(k) {
    if (!alive()) return; inStep(k / N);
    if (k === N) { $('#al').hidden = false; $('#op').innerHTML = ''; foot('<button class="btn main" id="go">بعدی</button>'); $('#go').onclick = () => { hear.now = null; hush(); forward(next); }; $('#go').scrollIntoView({block: 'nearest'}); return; }
    const [who, a, two, b, m, why] = f.c[k], el = document.createElement('div'); el.className = 'gl ' + (who === 'A' ? 'them' : 'me');
    el.innerHTML = `<button class="bub ${who === 'A' ? 'them' : 'me'}"><span lang="en" dir="ltr">${esc(a)}${two ? '<span class="slot empty"><span class="sr">جای خالی</span></span>' : ''}${esc(b)}</span><small>${esc(m)}</small></button>`; $('.gch').append(el);
    const shown = async () => {
      if (two) $('.slot', el).outerHTML = `<span class="slot in">${esc(two[0])}</span>`;
      el.insertAdjacentHTML('beforeend', `<p class="gwhy">${faHTML(why)}</p>`); $('.bub', el).onclick = () => { hear.now = null; hear(k); };
      $('#op').innerHTML = ''; foot(`<button class="btn main" id="go">${k === N - 1 ? 'همه را دیدم' : 'خط بعدی'}</button>`); $('#go').onclick = () => { hush(); line(k + 1); };
      $('#foot').scrollIntoView({block: 'end'}); hear(k);
    };
    if (!two) return shown();
    $('#op').innerHTML = `<div class="opts" dir="ltr">${mix(two).map(t => `<button class="piece" lang="en">${esc(t)}</button>`).join('')}</div>`; foot('<p class="msg" role="status">کدام درست است؟</p>'); $('#foot').scrollIntoView({block: 'end'});
    $$('#op .piece').forEach(x => { x.onclick = () => {
      const ok = x.textContent === two[0]; if (!tried.has(k)) { tried.add(k); tally.all++; if (ok) tally.right++; }
      if (ok) return shown(); x.classList.add('no'); x.disabled = true; $('.msg').innerHTML = `<span>نه. ${faHTML(why)}</span>`;
    }; });
  })(0);
}); }

// 1. meet the frame: tap each picture and the piece in the sentence changes
function see(f, next, alive0) { screen(() => {
  const alive = stay(alive0);
  const every = f.s.map((_, i) => i), next12 = every.filter(i => f.rest.includes(i));
  let few = next12.length && next12.length < every.length - 1, at = few ? next12[0] : 0, auto = 0, slowly = false, again = false;
  const heard = new Set(), shown = () => (few ? next12 : every);
  $('#body').innerHTML = `<div class="card stick"><div id="show" aria-live="polite"></div>
    <div class="ctl"><button class="ic" id="pl" aria-label="پخش">${I.play}</button><button class="chip" id="sl">${I.slow} آهسته</button><button class="chip" id="lp" aria-pressed="false">${I.auto} تکرار</button><button class="chip" id="au" aria-pressed="false">${I.go} همه</button><span id="wyc"></span></div></div>
    <p class="tip">${esc(f.tip)}</p>
    <div class="tray">${f.s.map((s, i) => `<button data-i="${i}" aria-label="${esc(s[0])}"${few && !next12.includes(i) ? ' hidden' : ''}>${img(s[2])}<span lang="en">${esc(s[0])}</span></button>`).join('')}</div>
    ${few ? `<button class="btn soft" id="more">${fa(every.length - next12.length)} تصویر دیگر</button>` : ''}`;
  foot('<button class="btn main" id="go"></button>');
  const label = () => { const n = shown().length, all = heard.size >= n; $('#go').textContent = all ? 'یاد گرفتم، بعدی' : `رفتن به بعدی (${fa(heard.size)} از ${fa(n)} شنیده شد)`; $('#go').classList.toggle('soft', !all); };
  async function show(i, slow) {
    at = i; heard.add(i); inStep(Math.min(1, heard.size / shown().length)); label(); ahead(f, i + 1, 2);
    $('#show').innerHTML = `${img(f.s[i][2], 'big')}<div>${rail(f, i)}${pron(f.s[i][4])}${railFa(f, i)}</div>`; tappable($('#show .rail')); $('#wyc').innerHTML = Why.chip(say(f, i), mean(f, i));
    $$('.tray button').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('seen', heard.has(k)); });
    await clip(f, i, slow);
  }
  const off = () => { auto = 0; slowly = false; $$('#au,#lp,#sl').forEach(b => b.setAttribute('aria-pressed', 'false')); };
  $$('.tray button').forEach(b => { b.onclick = () => { off(); show(+b.dataset.i); }; });
  $('#pl').onclick = () => { off(); show(at); }; $('#sl').onclick = e => {
    if (!auto) return lit(e.currentTarget, () => show(at, true));
    slowly = !slowly; e.currentTarget.setAttribute('aria-pressed', slowly); again = true; hush(); // while "all" or "repeat" runs it changes their speed
  };
  // "all" walks through them; "repeat" says one sentence again and again, with a gap to say it aloud
  async function reel(btn, one) {
    if (btn.getAttribute('aria-pressed') === 'true') { off(); hush(); return; }
    off(); const me = auto = Math.random(), on = () => auto === me && alive() && btn.isConnected; btn.setAttribute('aria-pressed', 'true');
    const list = shown();
    for (let k = 0; k < (one ? 30 : list.length) && on(); k++) { do { again = false; await show(one ? at : list[k], slowly); } while (again && on()); if (on()) await wait(one ? 2200 : 900); }
    if (on()) off();
  }
  $('#au').onclick = e => reel(e.currentTarget); $('#lp').onclick = e => reel(e.currentTarget, true);
  $('#go').onclick = () => { auto = 0; hush(); forward(next); };
  if ($('#more')) $('#more').onclick = e => { few = false; $$('.tray button').forEach(b => { b.hidden = false; }); e.currentTarget.remove(); label(); inStep(heard.size / every.length); };
  show(at);
}); }

// 2. Persian sentence -> the right English piece. A miss comes back at the end.
function choose(f, next, alive) { rounds(f.rest.map(i => [f, i]), next, alive); }
function rounds(queue, next, alive0, one) { // one: a single question of today's practice, which keeps its own queue and bar
  const total = queue.length; let ok = 0; const missed = new Set();
  (function round() {
    if (!queue.length) return next();
    const [f, i] = queue.shift(), opts = mix([i, ...mix(f.s.map((_, k) => k).filter(k => k !== i)).slice(0, 3)]), key = f.id + i;
    screen(() => { const alive = stay(alive0);
    $('#body').innerHTML = `<div class="card ask">${railFa(f, i)}<div id="r">${rail(f, null)}</div></div><div class="opts" dir="ltr">${opts.map(k => `<button class="piece" data-k="${k}" lang="en">${esc(f.s[k][0])}</button>`).join('')}</div>`;
    foot('<p class="msg" role="status"></p>');
    $$('.piece').forEach(b => { b.onclick = async () => {
      const right = +b.dataset.k === i;
      if (!missed.has(key) && !REPLAY) { count(right); remember(f, i, right); }
      if (!right) { b.classList.add('no'); b.disabled = true; $('.msg').textContent = `این یعنی «${f.s[+b.dataset.k][1]}». یکی دیگر را امتحان کن.`; if (!missed.has(key) && !REPLAY) { missed.add(key); if (!one) queue.push([f, i]); } return; }
      $$('.piece').forEach(x => { x.disabled = true; x.classList.toggle('gone', x === b); });
      if (!one && !REPLAY && !queue.some(q => q[0] === f && q[1] === i)) inStep(++ok / total);
      $('#r').innerHTML = rail(f, i, 'in'); $('.msg').textContent = 'درست';
      await clip(f, i); await wait(450); if (alive()) forward(round);
    }; }); });
  })();
}

// 3. put the whole sentence in order; the changing piece is one yellow tile
const pickSome = (f, n) => mix(f.s.map((_, i) => i)).slice(0, n);
function tiles(en, piece, head, judge, done, extra = []) { // extra: words that do not belong; // judge(ok): the first try; done(): the sentence stands
  const [a, b = []] = en.split('___').map(x => x.split(/\s+/).filter(w => /[A-Za-z]/.test(w)));
  const parts = !piece ? [] : a.length + b.length < 3 ? piece.split(' ') : [piece], end = /[?!]$/.test(en) ? en.slice(-1) : '.';
  const clean = w => w.replace(/[.?!]$/, '');
  const goal = [...a.map(w => [clean(w), 0]), ...parts.map(w => [w, 1]), ...b.map(w => [clean(w), 0])];
  let bank = mix([...goal, ...extra.map(w => [w, 0])].map((g, k) => ({t: g[0], y: g[1], k}))), put = [], first = true, misses = 0;
  while (goal.length > 2 && bank.every((t, k) => t.k === k)) bank = mix(bank);
  // One cell per word. Tap a word: it goes to the chosen (or first empty) cell; tap a placed word: it goes back; drag: to any cell, two words trade places.
  put = goal.map(() => null); let aim = -1, over = false;
  const chip = (t, at, off) => `<button class="piece ${t.y ? 'y' : ''}" ${at} lang="en" ${off ? 'disabled' : ''}>${esc(t.t)}</button>`;
  const draw = () => {
    $('#line').innerHTML = put.map((t, k) => (t ? chip(t, `data-k="${k}"`) : `<button class="cell ${k === aim ? 'aim' : ''}" data-k="${k}" aria-label="خانه‌ی ${fa(k + 1)}، خالی"></button>`)).join('') + `<span class="endp">${end}</span>`;
    $('#bank').innerHTML = bank.map(t => chip(t, `data-id="${t.k}"`, put.includes(t))).join('');
    $$('#line button').forEach((x, k) => {
      hold(x, put[k], k, () => { put[k] = null; aim = k; $('.msg').textContent = ''; draw(); });
    });
    $$('#bank button').forEach(x => {
      const t = bank.find(b => b.k === +x.dataset.id);
      hold(x, t, -1, () => { if (put.includes(null)) place(t, aim >= 0 && !put[aim] ? aim : put.indexOf(null), -1); });
    });
  };
  function place(t, to, from) { // from -1: out of the bank; to -1: back to the bank
    if (to < 0 && from < 0) return draw();
    if (from >= 0) put[from] = to >= 0 ? put[to] : null;
    if (to >= 0) put[to] = t;
    aim = -1; $('.msg').textContent = ''; draw(); if (to >= 0 && put.every(Boolean)) check();
  }
  function hold(x, t, from, tap) { // a tap counts when the finger lifts: browsers can lose the click that follows a drag
    let x0, y0, id = null, on = false, rects;
    const cellAt = e => {
      let best = -1, far = 34;
      rects.forEach((r, k) => {
        const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
        if (d < far) { far = d; best = k; }
      });
      return best;
    };
    const mark = k => $$('#line button').forEach((c, j) => c.classList.toggle('drop', j === k && j !== from));
    x.onpointerdown = e => { if (over || e.button || !e.isPrimary) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; on = false; };
    x.onpointermove = e => {
      if (e.pointerId !== id || !t) return;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (!on) {
        if (Math.hypot(dx, dy) < 7) return;
        on = true; rects = $$('#line button').map(c => c.getBoundingClientRect()); x.setPointerCapture(id); x.classList.add('held');
      }
      x.style.transform = `translate(${dx}px,${dy}px)`; mark(cellAt(e));
    };
    x.onpointerup = e => { if (e.pointerId !== id) return; id = null; if (!on) return tap(); const k = cellAt(e); if (k === from) draw(); else place(t, k, from); };
    x.onpointercancel = () => { id = null; if (on) draw(); };
    x.onclick = e => { if (!over && !e.detail) tap(); }; // keyboard and screen readers
  }
  function check() {
    const wrong = put.map((t, k) => t.t !== goal[k][0]);
    if (wrong.some(Boolean)) {
      if (first) { judge(false); first = false; }
      $$('#line button').forEach((x, k) => x.classList.toggle('no', wrong[k]));
      $('.msg').textContent = extra.length ? 'قرمزها جابه‌جا یا اضافه‌اند. بکششان به خانه‌ی درست، یا بزن تا برگردند.' : 'قرمزها جابه‌جا شده‌اند. بکششان به خانه‌ی درست.';
      if (++misses >= 2) $('.msg').insertAdjacentHTML('beforeend', `<br>جمله‌ی درست: <bdi lang="en" dir="ltr">${esc(goal.map(g => g[0]).join(' ') + end)}</bdi>`);
      return;
    }
    if (first) judge(true); over = true;
    $$('#line button').forEach(x => { x.disabled = true; x.classList.add('yes'); }); $('.msg').textContent = 'درست'; done();
  }
  $('#body').innerHTML = `<div class="card ask">${head}<div id="line" dir="ltr"></div></div><div id="bank" class="opts free" dir="ltr"></div>`;
  foot('<p class="msg" role="status">کلمه‌ها را بزن یا بکش توی خانه‌ها.</p>'); draw();
}
function order(f, next, alive0) {
  const queue = pickSome(f, 6); let n = 0;
  (function round() {
    if (!queue.length) return next();
    const i = queue.shift();
    screen(() => { const alive = stay(alive0); tiles(f.en, f.s[i][0], img(f.s[i][2], 'mid') + railFa(f, i), ok => { if (!ok) remember(f, i, false); count(ok); },
      async () => { if (!REPLAY) inStep(++n / 6); await clip(f, i); await wait(500); if (alive()) forward(round); }); });
  })();
}

// 3b. every example is changed once: made a question, a negative, past ... Building and picking take turns.
const TURN = {S: 'سؤالی کن', N: 'منفی کن', A: 'مثبت کن', P: 'ببر به گذشته', F: 'ببر به آینده', H: 'درباره‌ی او بگو', T: 'درباره‌ی آن‌ها بگو', W: 'درباره‌ی ما بگو', D: 'مؤدبانه‌تر بگو', M: 'محکم‌تر بگو', X: 'جور دیگری بگو'};
const ALSO = {S: /\?$/, H: /\b(s?he|her|his|him)\b/i, T: /\b(they|their)\b/i, W: /\b(we|our)\b/i, P: /\b(was|were|did|had|used to)\b|n't have\b/i, N: /n't\b|\bnot\b|\bnever\b/i, F: /\b(will|won't|going to)\b|'ll\b/i}; // a wrong option must not fit the task too
function change(f, next, alive0) {
  const queue = pickSome(f, 10); let n = 0;
  (function round() {
    if (!queue.length) return next();
    const i = queue.shift(), goal = vary(f, kind(f, i), i), c = goal.code, soft = 'XDM', own = kind(f, i)[3], build = n % 2 === 0;
    if (location.protocol !== 'file:') unpackOf(f, i >> 3);
    screen(() => { const alive = stay(alive0);
    const head = `<span class="turn">${esc(goal.task)}</span>${rail(f, i, 'sm')}<p class="fa sm">${esc(mean(f, i))}</p>`;
    const judge = ok => { if (!ok) remember(f, i, false); count(ok); };
    const done = async () => { if (!REPLAY) inStep(++n / 10); await clipVar(f, i, goal.text, alive); await wait(600); if (alive()) forward(round); };
    if (build) return tiles(goal.en, goal.p, head, judge, done);
    const fits = o => own ? o.text === goal.text : o.code === c || (soft.includes(c) && soft.includes(o.code)) || (ALSO[c] && ALSO[c].test(o.text));
    const other = mix(f.s.map((_, k) => k).filter(k => k !== i)).map(k => ({...vary(f, kind(f, i), k), bad: 1}));
    const opts = mix([goal, ...[...mix(f.v.map(v => vary(f, v, i)).filter(o => !fits(o))), ...other].slice(0, 2)]);
    $('#body').innerHTML = `<div class="card ask">${head}</div><div class="opts one gap" dir="ltr">${opts.map((o, k) => `<button class="piece" data-k="${k}" lang="en">${esc(o.text)}</button>`).join('')}</div>`;
    foot('<p class="msg" role="status"></p>'); let first = true;
    $$('.opts .piece').forEach(b => { b.onclick = () => {
      const o = opts[+b.dataset.k], ok = o === goal; if (first) { judge(ok); first = false; }
      if (!ok) { b.classList.add('no'); b.disabled = true; $('.msg').textContent = o.bad ? 'قطعه‌ی زرد نباید عوض شود.' : `این یکی کار دیگری می‌کند: ${o.task}.`; return; }
      $$('.opts .piece').forEach(x => { x.disabled = true; }); b.classList.add('yes'); $('.msg').textContent = 'درست'; done();
    }; }); });
  })();
}

// 4. hear it, tap the picture before the ring closes
function fast(f, next, alive0) { const seen = new Set(); screen(() => {
  const alive = stay(alive0), T = 11, queue = mix(f.fast), board = mix(queue), N = queue.length; let n = 0, timer;
  queue.forEach(i => ahead(f, i, 1));
  $('#body').innerHTML = `<div class="card ask"><p class="tip">جمله را بشنو و ${S.calm ? '' : 'قبل از بسته شدن حلقه، '}تصویرش را بزن.</p><button class="ring" id="rg" aria-label="شروع">${I.play}</button><div id="r" class="hold">${rail(f, null)}</div></div>
    <div class="tray only">${board.map(k => `<button data-k="${k}" aria-label="${esc(f.s[k][1])}" disabled>${img(f.s[k][2])}</button>`).join('')}</div>`;
  foot('<p class="msg" role="status">برای شروع روی حلقه بزن</p>');
  function round() {
    if (!alive()) return;
    if (!queue.length) return forward(next);
    const i = queue.shift(); let open = true;
    $('#r').innerHTML = rail(f, null); $('.msg').textContent = '';
    const ring = $('#rg'); ring.setAttribute('aria-label', 'دوباره بشنو'); ring.classList.remove('run'); ring.style.setProperty('--t', T + 's'); void ring.offsetWidth; if (!S.calm) ring.classList.add('run'); else ring.classList.add('go'); ring.onclick = () => clip(f, i);
    $$('.tray button').forEach(b => { b.disabled = false; b.className = ''; });
    const close = async k => {
      if (!open || !alive()) return; open = false; clearTimeout(timer); ring.classList.remove('run');
      const right = k === i; if (!seen.has(i)) { seen.add(i); count(right); }
      $$('.tray button').forEach(b => { b.disabled = true; if (+b.dataset.k === i) b.classList.add('yes'); else if (+b.dataset.k === k) b.classList.add('no'); });
      $('#r').innerHTML = rail(f, i, 'in'); $('.msg').textContent = right ? 'درست' : mean(f, i);
      if (right) inStep(++n / N); else if (queue.length < 12) queue.push(i);
      if (!right) { remember(f, i, false); await clip(f, i); }
      await wait(right ? 650 : 900); round();
    };
    $$('.tray button').forEach(b => { b.onclick = () => close(+b.dataset.k); });
    clip(f, i); if (!S.calm) timer = setTimeout(() => close(null), T * 1000);
  }
  $('#rg').onclick = round;
}); }

/* ---------- the pronunciation gadget ---------- */
const SOUND = {
  th: ['th', 'نوک زبان را آرام بین دندان‌ها بگذار و فوت کن. «ت»، «س» یا «د» نیست.'],
  w: ['w', 'لب‌ها را مثل «اوو» گرد کن و بازشان کن. دندان به لب نمی‌خورد.'],
  v: ['v', 'دندان بالا را روی لب پایین بگذار و صدا را بلرزان.'],
  dh: ['th', 'مثل th در think، ولی با لرزش صدا. نوک زبان بین دندان‌هاست؛ «د» یا «ز» نیست.'],
  u: ['u', 'کوتاه و شل بگو، لب‌ها کمی گرد. مثل «او» کشیده نیست.'],
  uh: ['u', 'یک «اَ»ی کوتاه از ته دهان، با دهان نیمه‌باز.'],
  er: ['er', 'زبان را عقب جمع کن و همان‌جا نگه دار؛ «ر» آن نمی‌لرزد.'],
  end: ['s / ed', 'صدای آخر کلمه را کوتاه ولی واضح بگو.'],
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
  if (window.NATIVE) NATIVE.warmEars();
  const words = text.split(/\s+/); let busy = false, mine = null, mode = Speech.can && !noSR ? 'check' : Speech.canRecord ? 'record' : 'none';
  el.innerHTML = `<div class="dev"><p class="words" lang="en" dir="ltr">${words.map((w, i) => `<button data-w="${i}">${esc(w)}</button>`).join(' ')}</p>
    <div class="wtip" aria-live="polite"></div>
    <div class="dial"><button class="chip" data-a="m">${I.play} نمونه</button><button class="mic" aria-label="شروع کن به گفتن"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="v" cx="60" cy="60" r="54" pathLength="100"/></svg><span>${I.mic}</span></button><button class="chip" data-a="s">${I.slow} آهسته</button></div>
    <p class="dmsg" role="status"></p><div class="tape"></div></div>`;
  const box = $('.dev', el), q = s => $(s, box), msg = t => { q('.dmsg').innerHTML = t; }, mic = q('.mic'), here = () => box.isConnected;
  const intro = () => msg(mode === 'check' ? 'روی میکروفون بزن و جمله را بگو تا نمره بگیری' : mode === 'record' ? 'این مرورگر نمره نمی‌دهد. صدایت را ضبط کن و با نمونه مقایسه کن.' : 'این مرورگر به میکروفون دسترسی ندارد. با نمونه بلند تکرار کن.');
  const face = on => { busy = on; mic.classList.toggle('on', on); $('span', mic).innerHTML = on ? I.stop : I.mic; mic.setAttribute('aria-label', on ? 'تمام شد' : 'شروع کن به گفتن'); };
  function tip(i) {
    const w = wordOf(words[i]); if (!w) return;
    const s = SOUND[w[2]];
    q('.wtip').innerHTML = `<b lang="en">${esc(words[i].replace(/[.,?!]$/, ''))}</b> <span class="pi">${pronIn(w[1])}</span>${s ? `<p><b lang="en">${s[0]}</b> ${s[1]}</p>` : ''}`;
  }
  $$('.words button', box).forEach(b => { b.onclick = () => { if (busy) return; rest(); const w = wordOf(words[+b.dataset.w]); tip(+b.dataset.w); if (w) play(w[0]); }; });
  $$('[data-a]', box).forEach(b => { b.onclick = () => { if (busy) return; rest(); lit(b, () => o.model(b.dataset.a === 's')); }; });
  const code = r => (r.code ? ` <small class="code" lang="en" dir="ltr">(${esc(r.code)})</small>` : '');

  /* the tape: record, stop, play, seek, record again, and my voice after the example in a loop */
  const BARS = 40, tape = q('.tape'), clock = s => fa(Math.floor(s / 60)) + ':' + fa(String(Math.floor(s % 60)).padStart(2, '0'));
  let cycle = 0, playing = false;
  const wave = p => `<div class="wave" dir="ltr" aria-hidden="true">${p.map(h => `<i style="height:${Math.max(8, Math.round(h * 100))}%"></i>`).join('')}</div>`;
  const at = s => { if (!mine || !q('#seek')) return; const r = Math.min(1, s / mine.secs); q('#seek').value = r * 1000; q('.tm').textContent = clock(s) + ' / ' + clock(mine.secs); $$('.wave i', tape).forEach((b, k) => b.classList.toggle('on', k / BARS < r)); };
  const knob = on => { playing = on; const b = q('#me'); if (b) { b.innerHTML = on ? I.pause : I.go; b.setAttribute('aria-label', on ? 'مکث' : 'پخش صدای من'); } };
  async function hear(from = 0) { knob(true); const me = hear.n = (hear.n || 0) + 1; await playUrl(mine.url, {at: from, tick: at}); if (here() && hear.n === me) { knob(false); if (AU.ended) at(0); } }
  function rest() { cycle = 0; const b = q('#loop'); if (b) b.setAttribute('aria-pressed', 'false'); hush(); } // stop everything that is sounding
  function idle() {
    if (mode === 'none') { tape.innerHTML = ''; return; }
    if (!mine) { tape.innerHTML = Speech.canRecord ? `<button class="btn rec" id="rec">${I.rec} ضبط صدای من</button>` : ''; if (q('#rec')) q('#rec').onclick = () => { if (!busy) roll(); }; return; }
    tape.innerHTML = `<div class="deck"><button class="ic" id="me"></button><div class="strip">${wave(mine.peaks)}<input type="range" id="seek" dir="ltr" min="0" max="1000" value="0" aria-label="جای پخش صدای من"></div><span class="tm"></span></div>
      <div class="ctl"><button class="chip" id="loop" aria-pressed="false">${I.auto} نمونه و من، پشت هم</button><button class="chip" id="rec">${I.rec} ضبط دوباره</button></div>`;
    knob(false); at(0);
    q('#me').onclick = () => { if (busy) return; if (playing) { const s = AU.currentTime; rest(); at(s); hold = s; } else { const s = hold; hold = 0; rest(); hear(s < mine.secs - .1 ? s : 0); } };
    q('#seek').oninput = e => { const s = e.target.value / 1000 * mine.secs; if (playing) AU.currentTime = s; else hold = s; at(s); };
    q('#rec').onclick = () => { if (!busy) roll(); };
    q('#loop').onclick = async e => {
      if (busy) return; const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; rest(); if (!on) return;
      const me = cycle = Math.random(), go = () => cycle === me && here() && !busy; q('#loop').setAttribute('aria-pressed', 'true');
      for (let k = 0; k < 20 && go(); k++) { await o.model(false); if (go()) await wait(350); if (go()) await hear(); if (go()) await wait(700); }
      if (go()) rest();
    };
  }
  let hold = 0;
  async function roll(text) {
    rest(); hold = 0; busy = true; mic.disabled = true; msg(text || 'دارم ضبط می‌کنم. جمله را بگو و «توقف» را بزن.');
    tape.innerHTML = `<div class="deck live"><span class="dot"></span><div class="strip">${wave(Array(BARS).fill(0))}</div><span class="tm">${clock(0)} / ${clock(Speech.MAX)}</span></div><button class="btn halt" id="halt">${I.stop} توقف</button>`;
    const bars = $$('.wave i', tape), lv = []; q('#halt').onclick = () => Speech.stop();
    const r = await Speech.record((s, level) => {
      if (!here()) return; lv.push(level); if (lv.length > BARS) lv.shift();
      bars.forEach((b, k) => { const h = lv[k - (BARS - lv.length)] || 0; b.style.height = Math.max(8, h * 100) + '%'; b.classList.toggle('on', k >= BARS - lv.length); });
      q('.tm').textContent = clock(s) + ' / ' + clock(Speech.MAX);
    });
    if (!here()) return; busy = false; mic.disabled = false;
    if (r.error) { idle(); return r.error === 'off' ? intro() : msg((r.error === 'nomic' ? 'میکروفونی پیدا نشد.' : r.error === 'busy' ? 'میکروفون در اختیار برنامه‌ی دیگری است. آن را ببند و دوباره بزن.' : DENIED) + code(r)); }
    if (mine) URL.revokeObjectURL(mine.url); mine = r; idle();
    if (r.silent) return msg('صدایی ضبط نشد. نزدیک‌تر و بلندتر بگو و «ضبط دوباره» را بزن.');
    msg('حالا با نمونه مقایسه کن'); hear(); if (o.onScore) o.onScore(null);
  }
  const dial = () => { mic.hidden = mode !== 'check'; };
  mic.onclick = async () => {
    if (busy) return Speech.stop();
    rest(); face(true); if (q('#rec')) q('#rec').disabled = true; q('.wtip').innerHTML = ''; mic.classList.remove('got');
    $$('.words button', box).forEach(b => { b.className = ''; });
    msg('یک لحظه، میکروفون باز می‌شود…');
    const r = await Speech.listen(t => msg(`<span lang="en" dir="ltr">${esc(t)}</span>`), {max: 15000, quiet: 2800, target: text, open: () => here() && msg('گوش می‌دهم… جمله را بگو')}); if (!here()) return; face(false); if (q('#rec')) q('#rec').disabled = false;
    if (r.error === 'denied') return msg(DENIED + code(r));
    if (r.error === 'off') return intro();
    if (r.error === 'silent' && ++mute < 2) return msg('صدایی نشنیدم. نزدیک‌تر و بلندتر بگو.');
    if (r.error) { // no service, or it hears nothing twice in a row: record instead, without another tap
      noSR = true; mode = Speech.canRecord ? 'record' : 'none'; dial();
      if (mode === 'none') { idle(); return msg('سرویس تشخیص گفتار در دسترس نیست.' + code(r)); }
      return roll('نمره‌دهی در این مرورگر جواب نداد. صدایت را ضبط می‌کنم؛ جمله را بگو و «توقف» را بزن.' + code(r));
    }
    mute = 0;
    const g = Speech.grade(text, r.alts); if (o.judge) o.judge(g, words);
    $$('.words button', box).forEach((b, i) => { b.className = g.marks[i]; });
    mic.classList.add('got'); mic.style.setProperty('--v', g.score); $('span', mic).innerHTML = `<b>${fa(g.score)}</b>`;
    const bad = g.marks.indexOf('miss') >= 0 ? g.marks.indexOf('miss') : g.marks.indexOf('near');
    msg(g.score === 100 ? 'همه‌ی کلمه‌ها درست شنیده شد' : `شنیدم: <span lang="en" dir="ltr">${esc(g.heard)}</span>`);
    if (bad >= 0) { const why = g.marks.map((m, i) => (m === 'ok' ? '' : faultHtml(words[i], g.words[i]))).filter(Boolean).slice(0, 2).join(''); if (why) q('.wtip').innerHTML = why; else tip(bad); }
    if (o.onScore) o.onScore(g.score, g);
  };
  dial(); idle(); intro();
}
// 5. from memory: the Persian sentence and no options. Today's sentences take turns with sentences from earlier lessons.
const DIGITS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
const SPELT = {colour: 'color', favourite: 'favorite', neighbour: 'neighbor', neighbours: 'neighbors', centre: 'center', theatre: 'theater', travelling: 'traveling', grey: 'gray', mum: 'mom', ok: 'okay', gonna: 'going to', wanna: 'want to'};
// Two ways of writing the same sentence: capitals, full stops, short forms, British spelling, small numbers as figures.
function canon(t) {
  const s = t.toLowerCase().replace(/[’‘`´]/g, "'").replace(/\d+/g, n => DIGITS[n] || n).replace(/\b(\w+)'d (like|love|rather|prefer)\b/g, '$1 would $2').replace(/\b(name|here|how|who)'s\b/g, '$1 is');
  return wide(s).split(' ').map(w => SPELT[w] || w).join(' ').replace(/\b(he|she|it|that|there) is (got|been)\b/g, '$1 has $2');
}
const speakable = (f, i) => !/\d/.test(say(f, i)); // figures are typed too many ways
// One sentence from memory. next(ok) runs when the learner moves on. An answer that is not the lesson's sentence is
// never called wrong by itself: it may well be right, so the learner compares and decides.
function produce(f, i, o, next, alive0) { screen(() => {
  const here = stay(alive0), text = say(f, i);
  $('#body').innerHTML = `<form class="card ask" id="pf">${o.tag ? `<span class="turn">${o.tag}</span>` : ''}${img(f.s[i][2], 'mid')}${railFa(f, i)}<textarea id="mine" rows="2" dir="ltr" lang="en" maxlength="160" autocomplete="off" spellcheck="false" placeholder="English" aria-label="جمله به انگلیسی"></textarea>${Speech.can && !noSR ? `<button type="button" class="chip" id="mc">${I.mic} <span>با صدا بگو</span></button>` : ''}<div id="r" aria-live="polite"></div></form>${o.tip ? `<p class="tip">${o.tip}</p>` : ''}`;
  foot('<p class="msg" role="status">خودت به انگلیسی بگو یا بنویس.</p><div class="pair" id="acts"><button type="button" class="btn" id="dk">نمی‌دانم</button><button type="button" class="btn main" id="go">بررسی</button></div>');
  const box = $('#mine'), mc = $('#mc'), msg = t => { $('.msg').textContent = t; };
  let want = false, checked = false;
  const face = on => { if (!mc.isConnected) return; mc.classList.toggle('on', on); mc.setAttribute('aria-pressed', on); $('span', mc).textContent = on ? 'تمام شد' : 'با صدا بگو'; };
  // The microphone stays open through pauses until the learner says they are done; what was heard can be corrected.
  if (mc) mc.onclick = async () => {
    if (want) { want = false; return Speech.stop(); }
    hush(); want = true; face(true); msg('گوش می‌دهم؛ عجله نکن. وقتی تمام شد «تمام شد» را بزن.');
    const join = (x, y) => `${x} ${y}`.trim().slice(0, 160); let base = box.value.trim(), empty = 0, error = ''; const from = Date.now();
    while (want && !checked && here() && empty < 2 && Date.now() - from < 60000) {
      const r = await Speech.listen(t => { if (here() && !checked) box.value = join(base, t); }, {max: 20000, quiet: 4000});
      if (!here() || checked) return;
      if (r.alts) { base = join(base, r.alts[0]); box.value = base; empty = 0; } else if (r.error === 'silent') empty++; else { error = r.error; break; }
    }
    if (!here() || checked) return; want = false; face(false);
    msg(error === 'denied' ? 'میکروفون اجازه ندارد. فعلاً بنویس.' : box.value.trim() ? 'این را شنیدم. اگر لازم است درستش کن و «بررسی» را بزن.' : error ? 'میکروفون الان متن نمی‌دهد. بنویس.' : 'چیزی نشنیدم. دوباره بزن یا بنویس.');
  };
  const record = ok => { if (!o.again) { count(ok); remember(f, i, ok); } };
  const move = ok => forward(() => next(ok));
  const close = v => { // the answer is in: show the lesson's sentence
    checked = true; if (want) { want = false; Speech.cancel(); } box.disabled = true; if (mc) mc.remove();
    const marks = v ? Speech.grade(text, [v]).marks : [], exact = !!v && canon(v) === canon(text);
    $('#r').innerHTML = `<p class="words" lang="en" dir="ltr">${text.split(' ').map((w, k) => `<span class="${exact ? 'ok' : v && marks[k] !== 'ok' ? 'miss' : ''}">${esc(w)}</span>`).join(' ')}</p><button type="button" class="chip" id="p1">${I.play} پخش</button>`;
    $('#p1').onclick = e => lit(e.currentTarget, () => clip(f, i)); clip(f, i);
    return exact;
  };
  const one = () => { $('#acts').innerHTML = '<button type="button" class="btn main" id="go">بعدی</button>'; };
  $('#go').onclick = () => {
    const v = box.value.trim();
    if (!/[a-z]/i.test(v)) return msg(/[\u0600-\u06ff]/.test(v) ? 'جمله را به انگلیسی بنویس.' : 'اول جمله را بنویس یا بگو؛ اگر یادت نیست «نمی‌دانم» را بزن.');
    if (close(v)) { record(true); msg('درست'); one(); $('#go').onclick = () => move(true); return $('#go').scrollIntoView({block: 'nearest'}); }
    const line = whyLine(text, v), x = !line && slip(v.replace(/[’`]/g, "'").replace(/[.!?]+$/, ''));
    if (line) $('#r .words').insertAdjacentHTML('afterend', `<p class="why1">${faHTML(line)}</p>`);
    if (x) $('#r').insertAdjacentHTML('beforeend', `<section class="card rv"><small>بهتر است بگویی:</small><span class="rt" lang="en" dir="ltr">${esc(x.right)}</span><small>${faHTML(x.why)}</small></section>`);
    msg('بالا جمله‌ی درس است. جمله‌ی تو هم همین را درست می‌گوید؟');
    $('#acts').innerHTML = `<button type="button" class="btn" id="no">نه، دوباره بپرس</button><button type="button" class="btn" id="yes">بله، درست گفتم</button>`;
    $('#no').onclick = () => { record(false); move(false); }; $('#yes').onclick = () => { record(true); move(true); };
    $('#no').scrollIntoView({block: 'nearest'});
  };
  $('#dk').onclick = () => { close(''); record(false); msg('یک بار بلند تکرارش کن.'); one(); $('#go').onclick = () => move(false); $('#go').scrollIntoView({block: 'nearest'}); };
  $('#pf').onsubmit = e => e.preventDefault();
  box.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!checked) $('#go').click(); } };
}); }
// One line of why, for the mistakes Persian speakers make most. It speaks only when the answer is the lesson's sentence
// except for one word, and that word can be nothing but a mistake there; otherwise it says nothing.
const BE = ['am', 'is', 'are', 'was', 'were'], SUBJ = ['i', 'you', 'he', 'she', 'it', 'we', 'they'], OFTEN = ['always', 'usually', 'often', 'sometimes', 'never', 'also', 'really', 'still', 'just', 'already'];
const KIN = ['father', 'mother', 'brother', 'sister', 'friend', 'son', 'daughter', 'husband', 'wife', 'boss', 'teacher'];
// nouns that cannot stand alone in the singular: a missing «a» before them is certainly a mistake
const ONE = new Set('student teacher nurse doctor engineer manager waiter driver accountant lawyer chef designer programmer pharmacist dentist car dog cat house book pen phone bike computer laptop brother sister friend son daughter job bag key ticket table chair bed sofa door window umbrella apple banana bus train taxi map hotel bank shop restaurant city movie film letter message photo picture box cup bottle sandwich meeting problem question appointment'.split(' '));
const PASTS = Object.fromEntries('go went eat ate see saw buy bought come came take took make made have had get got do did say said give gave find found leave left meet met write wrote run ran feel felt think thought tell told sleep slept drink drank speak spoke lose lost send sent spend spent bring brought sit sat stand stood know knew begin began break broke drive drove fly flew forget forgot wake woke wear wore pay paid sell sold teach taught catch caught hear heard keep kept swim swam sing sang choose chose grow grew win won build built fall fell hold held lend lent'.split(' ').reduce((a, w, k, all) => (k % 2 ? a : [...a, [w, all[k + 1]]]), []));
// words that are verbs, so that «your / yours» or «fee / feed» is never taken for a verb ending
const VERB = new Set('work live like love want need know think speak play study make take go get come see say look feel leave start finish open close cook drive walk read write watch help call try use enjoy hate prefer teach learn run swim sing dance eat drink sleep wake buy sell pay meet visit travel stay move wait stop begin arrive carry fix clean wash own keep bring send spend seem sound mean cost owe depend matter happen rain snow change wear sit stand remember forget believe agree understand hope plan turn hold put show tell ask answer'.split(' '));
// «If I had», «I wish I were»: a past form that is not about the past
const UNREAL = ['if', 'wish', 'would', 'could', 'might', 'rather', 'time', 'suppose', 'though'];
const isPast = (base, past) => PASTS[base] === past || (!PASTS[base] && VERB.has(base) && [base + 'ed', base + 'd', base.replace(/y$/, 'ied'), base + base.slice(-1) + 'ed'].includes(past));
function whyLine(target, answer) {
  const t = canon(target).split(' '), a = canon(answer).split(' '), k = t.findIndex((w, i) => w !== a[i]);
  if (k < 0) return '';
  // who the verb at k belongs to: he, she, it, my brother …
  const who = () => { const j = OFTEN.includes(t[k - 1]) ? k - 2 : k - 1; return SUBJ.includes(t[j]) ? t[j] : KIN.includes(t[j]) && ['my', 'his', 'her'].includes(t[j - 1]) ? 'it' : ''; };
  if (t.length === a.length + 1) { // one word left out
    if (t.slice(k + 1).join(' ') !== a.slice(k).join(' ')) return '';
    const w = t[k];
    if (w === 'there' && BE.includes(t[k + 1])) return '«there» جا افتاده: «هست» را در انگلیسی با there می‌گوییم.';
    // «is cold and raining», «taller than I»: English may leave the second one out
    if (BE.includes(w) && !['and', 'but', 'or'].includes(t[k - 1]) && !(k === t.length - 1 && t.some(x => x === 'than' || x === 'as'))) return `«${w}» جا افتاده: جمله‌ی انگلیسی فعل می‌خواهد، حتی وقتی در فارسی دیده نمی‌شود.`;
    if (SUBJ.includes(w) && (k === 0 || ['because', 'yes', 'no'].includes(t[k - 1]))) return `فاعل جا افتاده: در انگلیسی باید «${w === 'i' ? 'I' : w}» را گفت.`;
    if ((w === 'a' || w === 'an') && !['few', 'lot', 'couple', 'bit', 'number'].includes(t[k + 1]) && (ONE.has(t[k + 1]) || ONE.has(t[k + 2]))) return `«${w}» جا افتاده: قبل از یک اسم مفردِ شمردنی a یا an می‌آید.`;
    return '';
  }
  if (t.length !== a.length || t.slice(k + 1).join(' ') !== a.slice(k + 1).join(' ')) return '';
  const want = t[k], got = a[k], s = who(), third = ['he', 'she', 'it'].includes(s);
  if ([want, got].sort().join() === 'a,an') return 'قبل از صدای صدادار an می‌آید و قبل از بقیه a.';
  if (third && ((got === 'have' && want === 'has') || (got === 'do' && want === 'does') || (VERB.has(got) && [got + 's', got + 'es', got.replace(/y$/, 'ies')].includes(want)))) return `بعد از he، she و it فعل s می‌گیرد: ${want}.`;
  // after be or have in the same clause the -ed form is not the simple past: «Is it closed?», «Have you visited»
  const clause = t.slice(0, k).reduce((c, x) => (['and', 'but', 'so', 'because', 'when', 'while', 'than'].includes(x) ? [] : [...c, x]), []);
  const simple = !clause.some(x => BE.includes(x) || ['be', 'been', 'being', 'have', 'has', 'had', 'get', 'gets'].includes(x));
  if (s && simple && !t.some(x => UNREAL.includes(x)) && (isPast(got, want) || (want === 'was' && (got === 'am' || got === 'is')) || (want === 'were' && got === 'are'))) return `این جمله درباره‌ی گذشته است: ${got} می‌شود ${want}.`;
  return '';
}
// Four of today's sentences and up to three from finished lessons, taking turns. Earlier ones that are due come first.
function recallList(f, now = Date.now()) {
  const own = mix([...f.rest]).filter(i => speakable(f, i)).slice(0, 4).map(i => [f, i]);
  const seen = Object.keys(S.box).map(k => { const c = k.lastIndexOf('-'), g = BY[k.slice(0, c)], i = +k.slice(c + 1); return g && g !== f && S.done[g.id] && g.s[i] && speakable(g, i) && {g, i, later: S.box[k][1] > now}; }).filter(Boolean);
  const old = mix(seen).sort((a, b) => a.later - b.later).slice(0, 3).map(x => [x.g, x.i]);
  return own.reduce((out, x, k) => out.concat(old[k] ? [x, old[k]] : [x]), []);
}
function recall(f, next, alive0) {
  const queue = recallList(f), total = queue.length; let n = 0, shown = 0;
  (function round() {
    if (!queue.length) return next();
    const [g, i, again] = queue.shift(), tip = shown++ ? '' : 'این بار گزینه‌ای نیست. سخت‌تر است و برای همین بهتر در یاد می‌ماند.';
    produce(g, i, {again, tip, tag: again ? 'یک بار دیگر' : g === f ? '' : 'از درس قبلی'}, ok => { if (!ok && !again) queue.push([g, i, true]); else inStep(++n / total); round(); }, alive0);
  })();
}
// 6. say it
function speakStep(f, next) {
  const queue = pickSome(f, 5); let n = 0;
  (function round() {
    if (!queue.length) return next();
    const i = queue.shift(), n0 = n;
    screen(() => {
    $('#body').innerHTML = `<div class="card ask">${img(f.s[i][2], 'mid')}${railFa(f, i)}<div id="d"></div></div>${n0 ? '' : '<p class="tip">سبز یعنی درست شنیده شد، نارنجی یعنی نزدیک بود، قرمز یعنی دوباره بگو. روی هر کلمه بزنی، تنها پخش می‌شود.</p>'}`;
    foot('<button class="btn main soft" id="go">فعلاً رد شو</button>');
    const go = $('#go'); go.onclick = () => { Speech.cancel(); hush(); if (!REPLAY) inStep(++n / 5); forward(round); };
    device($('#d'), say(f, i), {model: slow => clip(f, i, slow), onScore: s => { go.textContent = s != null && s < 70 ? 'بعدی (یا یک بار دیگر بگو)' : 'بعدی'; go.classList.toggle('soft', s != null && s < 70); if (s >= 85) remember(f, i, true); }});
    clip(f, i); });
  })();
}
// 7. a small exchange, then the learner's own sentence
function reply(f, next, alive0) {
  const i = some(f), r = f.r, two = mix([[r[0], r[1], 1], [r[2], r[3], 0]]);
  screen(() => { const alive = stay(alive0);
  $('#body').innerHTML = `<div class="chat"><button class="bub them" id="q">${rail(f, i, 'sm')}<small>${esc(mean(f, i))}</small></button><div id="ans"></div></div>
    <p class="tip">کدام جواب به این جمله می‌خورد؟</p><div class="opts one" dir="ltr">${two.map((t, k) => `<button class="piece" data-k="${k}" lang="en">${esc(t[0])}</button>`).join('')}</div>`;
  foot('<p class="msg" role="status"></p>'); let first = true;
  $('#q').onclick = () => clip(f, i); clip(f, i);
  $$('.opts .piece').forEach(b => { b.onclick = async () => {
    const t = two[+b.dataset.k]; if (first) { count(!!t[2]); first = false; }
    if (!t[2]) { b.classList.add('no'); b.disabled = true; $('.msg').textContent = `این یعنی «${t[1]}» و به جمله ربطی ندارد.`; return; }
    $('.opts').remove(); $('.msg').textContent = 'درست'; inStep(.5);
    $('#ans').innerHTML = `<button class="bub me"><span lang="en" dir="ltr">${esc(r[0])}</span><small>${esc(r[1])}</small></button>`; $('#ans button').onclick = () => play(r[4]);
    await play(r[4]); await wait(500); if (alive()) forward(own);
  }; }); });
  function own() {
    const [a, b] = f.en.split('___');
    screen(() => {
    $('#body').innerHTML = `<div class="card ask"><h2>حالا جمله‌ی خودت</h2>${railFa(f, null)}<p class="rail sm" lang="en" dir="ltr">${esc(a)}<input id="mine" class="slot" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="true" aria-label="قطعه‌ی خودت به انگلیسی" placeholder="${esc(f.s[(i + 3) % f.s.length][0])}">${esc(b)}</p><div id="d"></div></div>
      <p class="tip">یک قطعه‌ی تازه از زندگی خودت بنویس و جمله را بلند بگو.</p><div id="chk" role="status"></div>`;
    foot('<button class="btn main" id="go">پایان درس</button>'); inStep(1);
    $('#go').onclick = () => { Speech.cancel(); hush(); forward(next); };
    let t; $('#mine').oninput = e => { clearTimeout(t); Speech.cancel(); t = setTimeout(() => { const v = e.target.value.trim(); if (!$('#d')) return; if (!/[a-z]/i.test(v)) { $('#d').innerHTML = ''; $('#chk').innerHTML = /[\u0600-\u06ff]/.test(v) ? '<p class="tip">قطعه را به انگلیسی بنویس.</p>' : ''; return; } const s = (a + v + b).trim(), mineText = s[0].toUpperCase() + s.slice(1); $('#chk').innerHTML = checkOwn(mineText, v); custom($('#d'), mineText); }, 900); }; });
  }
}
// What a program can tell about the learner's own sentence: common slips, Persian letters, words it does not know.
function checkOwn(text, piece) {
  const x = slip(text.replace(/[’`]/g, "'").replace(/[.!?]+$/, '')), odd = proof(piece, {ph: []}).odd;
  if (/[\u0600-\u06ff]/.test(piece)) return '<p class="tip">قطعه را فقط به انگلیسی بنویس.</p>';
  if (x) return `<section class="card rv"><small>بهتر است بگویی:</small><span class="rt" lang="en" dir="ltr">${esc(x.right)}</span><small>${faHTML(x.why)}</small></section>`;
  if (odd.length) return `<p class="tip">املای <span lang="en" dir="ltr">${odd.map(esc).join(', ')}</span> را چک کن.</p>`;
  return '<p class="tip">اشتباه رایجی پیدا نشد. برنامه همه‌ی اشتباه‌ها را نمی‌فهمد.</p>';
}
// A sentence of the learner's own has no recording: the phone reads it.
const custom = (el, text) => device(el, text, {model: slow => read(text, slow)});
// One line of a podcast in the gadget: hear it, say it, compare.
function sayLine(text, model, after) {
  hush(); const back = document.activeElement; sheet.hidden = false; document.body.classList.add('lock');
  sheet.innerHTML = `<div class="sh" role="dialog" aria-modal="true" aria-labelledby="gt"><header><h2 id="gt">نوبت تو</h2><button class="ic" id="gx" aria-label="بستن">${I.x}</button></header><div id="gd"></div><button class="btn main" id="gn">ادامه‌ی پخش</button></div>`;
  const close = () => { Speech.cancel(); hush(); sheet.hidden = true; sheet.innerHTML = ''; document.body.classList.remove('lock'); document.removeEventListener('keydown', key); if (back && back.isConnected) back.focus(); };
  const key = e => { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', key); sheet.onclick = e => { if (e.target === sheet) close(); };
  gadget.close = close; device($('#gd'), text, {model}); $('#gx').onclick = close; $('#gn').onclick = () => { close(); after(); }; $('#gx').focus();
}
function gadget() {
  hush(); const back = document.activeElement, pool = FRAMES.filter(f => S.done[f.id]), from = pool.length ? pool : FRAMES.filter(f => f.lv === S.lv);
  sheet.hidden = false; document.body.classList.add('lock');
  sheet.innerHTML = `<div class="sh" role="dialog" aria-modal="true" aria-labelledby="gt"><header><h2 id="gt">گجت تلفظ</h2><button class="ic" id="gx" aria-label="بستن">${I.x}</button></header>
    <div id="gd"></div><button class="btn" id="gn">یک جمله‌ی دیگر</button>
    <form id="gf"><input id="gi" dir="ltr" lang="en" maxlength="90" autocomplete="off" placeholder="Type your own sentence" aria-label="جمله‌ی خودت به انگلیسی"><button class="btn">همین را بگو</button></form>
    ${Speech.can ? `<small>${window.NATIVE ? 'نمره روی خود گوشی حساب می‌شود و صدایت جایی نمی‌رود.' : 'صدایت برای تبدیل به متن به سرویس تشخیص گفتار مرورگر (گوگل یا اپل) می‌رود. ما آن را ذخیره نمی‌کنیم.'}</small>` : ''}</div>`;
  const pick = () => { hush(); Speech.cancel(); const f = from[Math.random() * from.length | 0], i = some(f); device($('#gd'), say(f, i), {model: s => clip(f, i, s), onScore: s => { if (s >= 85) remember(f, i, true); }}); };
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
const mixed = () => mix(FRAMES.filter(f => f.lv === S.lv)).slice(0, 10).map(f => [f, some(f)]);
const challenge = () => review(mixed(), 'چالش ترکیبی', 'جمله‌های غلط در «مرور خوانده‌ها» برمی‌گردند.', challenge);
async function review(q, title, note, again) {
  const me = ++run; if (!q.length) { location.hash = '#/'; return; }
  tally = {right: 0, all: 0}; shell(title, 0, 1);
  await new Promise(n => rounds(q, n, () => me === run)); if (me !== run) return; overNow();
  root.innerHTML = `<div class="end"><h1>${title} تمام شد</h1><p>${fa(tally.right)} از ${fa(tally.all)} جمله در اولین تلاش درست بود. ${note}</p>${again ? '<button class="btn main" id="ag">یک دور دیگر</button>' : ''}<a class="btn ${again ? '' : 'main'}" href="#/">فهرست قالب‌ها</a></div>`;
  if (again) $('#ag').onclick = again;
}
const at1 = (id, head, list) => (id.startsWith(head) ? list.find(x => head + x.id === id) : null);
function study(id) {
  const t = at1(id, 'words/', THEMES), r = at1(id, 'read/', READS), w = at1(id, 'write/', TASKS), page = {words: wordList, 'words/review': wordReview, read: readList, write: writeList, 'write/dictation': () => typing('dictation'), 'write/translate': () => typing('translate'), level: levelTest, settings, about}[id];
  if (page) page(); else if (t) wordLesson(t); else if (r) reading(r); else if (w) writing(w); else return false;
  return true;
}
function route() {
  run++; guard = ''; overNow(); onWord = null; clearInterval(spin); hush(); Speech.cancel(); if (!sheet.hidden) gadget.close();
  const id = location.hash.replace(/^#\/?/, '');
  if (id.startsWith('g/') && GRAMMAR.some(g => 'g/' + g.id === id)) structure(id.slice(2)); else if (id === 'check') check(); else if (id === 'book' || id.startsWith('book/')) book(id.slice(5)); else if (id === 'me') mePage(); else if (id === 'learn') learn(); else if (id === 'practice') practice(); else if (id === 'real') realList(); else if (REAL.some(u => 'real/' + u.id === id)) realLesson(REAL.find(u => 'real/' + u.id === id)); else if (study(id)) { /* shown */ } else if (id === 'review') todayRun(); else if (id === 'mix') challenge(); else if (id === 'listen') listenTest(); else if (id === 'say') sayTest(); else if (id === 'talk') talkList(); else if (CHATS.some(c => 'talk/' + c.id === id)) talk(CHATS.find(c => 'talk/' + c.id === id)); else if (id === 'lib') library(); else if (LIBRARY.some(b => 'lib/' + b.id === id)) reader(LIBRARY.find(b => 'lib/' + b.id === id)); else if (BY[id]) { if (S.lv !== BY[id].lv) { S.lv = BY[id].lv; save(); } lesson(BY[id]); } else home();
  scrollTo(0, 0);
}
addEventListener('hashchange', route); route();
if (!window.NATIVE && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
