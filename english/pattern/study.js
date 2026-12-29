// Vocabulary, reading and writing. Words, texts and tasks: study-data.js, made by tools/build_study.py.
const PEN = {word: drawn('<path d="M4 18L9 6l5 12M5.8 14h6.4"/><path d="M17 9v9M14.5 11.5H20"/>'), read: drawn('<path d="M5 4h14v16H5zM8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>'), pen: drawn('<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>'), gear: drawn('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>')};
const WORDSOF = {}; THEMES.forEach(t => t.w.forEach((w, k) => { WORDSOF[w[0]] = [t, k]; }));
const vb = () => (S.vb = S.vb || {}), vDone = t => t.w.filter(w => (vb()[w[0]] || [0])[0] > 0).length;
const vDue = () => dueAll().filter(x => x.t === 'w').map(x => x.w);
function vMark(t, k, right) { if (REPLAY) return; const w = t.w[k][0]; vb()[w] = step(vb()[w], right); save(); }
const tile = (href, icon, title, small, c = 'r') => `<a class="tool" href="#/${href}"><span class="tmic ${c}">${icon}</span><span><b>${title}</b><small>${small}</small></span></a>`;
const wordCard = lv => tile('words', PEN.word, `واژگان ${lv}`, `${fa(THEMES.filter(t => t.lv === lv).length * 12)} کلمه در ${fa(THEMES.filter(t => t.lv === lv).length)} موضوع`);
const readCard = lv => tile('read', PEN.read, `خواندن ${lv}`, 'متن کوتاه با ترجمه و سؤال');
const writeCard = lv => tile('write', PEN.pen, `نوشتن ${lv}`, 'دیکته، ترجمه و متن آزاد');
const pageHead = (title, back = '') => `<header class="libh"><a class="ic" href="#/${back}" aria-label="بازگشت">${LIBC.back}</a><h1>${title}</h1></header>`;
const lvChips = () => `<div class="lvs" role="group" aria-label="سطح">${LEVELS.map(l => `<button class="chip" data-l="${l.id}" aria-pressed="${l.id === S.lv}">${l.id}</button>`).join('')}</div>`;
const lvWire = again => $$('[data-l]').forEach(b => { b.onclick = () => { S.lv = b.dataset.l; save(); again(); $(`[data-l=${S.lv}]`).focus(); }; });

/* ---------- vocabulary ---------- */
const vClip = async (t, k, alive) => { const u = await Promise.race([unpack(t.a, 24, 'study/audio/'), wait(7000)]); if (alive && !alive()) return; return u ? playUrl(u[k]) : read(k < 12 ? t.w[k][0] : t.w[k - 12][2]); };
function wordList() {
  const list = THEMES.filter(t => t.lv === S.lv), d = vDue().length;
  root.className = 'home lib';
  root.innerHTML = `${pageHead('واژگان')}${lvChips()}${d ? tile('words/review', I.auto, 'مرور کلمه‌ها', `${fa(Math.min(d, 20))} کلمه آماده‌ی مرور است`, '') : ''}
    <div class="themes">${list.map(t => { const n = vDone(t); return `<a class="theme" href="#/words/${t.id}">${img(t.e)}<b>${esc(t.fa)}</b><small lang="en" dir="ltr">${esc(t.en)}</small><i class="meter" role="img" aria-label="${fa(n)} از ۱۲ کلمه"><i style="width:${n / 12 * 100}%"></i></i></a>`; }).join('')}</div>`;
  lvWire(wordList);
}
const gapLine = (w, fill) => `<p class="rail sm" lang="en" dir="ltr">${esc(w[2].slice(0, w[4]))}<span class="keep">${slot(fill)}${esc(w[2].slice(w[5]).match(/^[a-z]*[?.,!]*/)[0])}</span>${esc(w[2].slice(w[5]).replace(/^[a-z]*[?.,!]*/, ''))}</p>`;
const V1 = [['کلمه‌ها را بشناس', vSee], ['بشنو، معنی را پیدا کن', (t, n, a) => vRounds(mix(t.w.map((_, k) => [t, k, 'hear'])), n, a)], ['کلمه را در جمله بگذار', (t, n, a) => vRounds(mix(t.w.map((_, k) => [t, k, 'gap'])), n, a)], ['کلمه را بنویس', vType], ['جمله را بگو', vSay]];
async function wordLesson(t) {
  const me = ++run; tally = {right: 0, all: 0}; if (location.protocol !== 'file:') unpack(t.a, 24, 'study/audio/');
  for (let i = 0; i < V1.length; i++) { shell(V1[i][0], i, V1.length); $('.bar .ic').href = '#/words'; await new Promise(n => V1[i][1](t, n, () => me === run)); if (me !== run) return; }
  did('les'); overNow(); const same = THEMES.filter(x => x.lv === t.lv), n = same[same.indexOf(t) + 1];
  root.innerHTML = `<div class="end">${img(t.e, 'mid')}<h1>${esc(t.fa)}: ۱۲ کلمه تمام شد</h1><p>${fa(tally.right)} از ${fa(tally.all)} جواب در اولین تلاش درست بود. کلمه‌ها در روزهای بعد برای مرور برمی‌گردند.</p>${n ? `<a class="btn main" href="#/words/${n.id}">موضوع بعدی: ${esc(n.fa)}</a>` : ''}<a class="btn" href="#/words">همه‌ی موضوع‌ها</a></div>`;
}
function vSee(t, next, alive0) { screen(() => {
  const alive = stay(alive0);
  let k = 0;
  (function show() {
    const w = t.w[k]; inStep(k / 12);
    $('#body').innerHTML = `<div class="card vw">${k ? '' : img(t.e, 'mid')}<h2 lang="en" dir="ltr">${esc(w[0])}</h2>${pron(w[6])}<p class="vfa">${esc(w[1])}</p><div class="vx"><p lang="en" dir="ltr">${esc(w[2].slice(0, w[4]))}<mark>${esc(w[2].slice(w[4], w[5]))}</mark>${esc(w[2].slice(w[5]))}</p><p class="fa sm">${esc(w[3])}</p></div>
      <div class="ctl"><button class="chip" id="p1">${I.play} کلمه</button><button class="chip" id="p2">${I.play} جمله</button></div></div><p class="tip">${fa(k + 1)} از ۱۲. کلمه و جمله را بلند تکرار کن.</p>`;
    tappable($('.vx p')); foot(`<div class="pair">${k ? '<button class="btn" id="bk">قبلی</button>' : ''}<button class="btn main" id="go">${k < 11 ? 'کلمه‌ی بعدی' : 'برویم تمرین'}</button></div>`);
    $('#p1').onclick = () => vClip(t, k, alive); $('#p2').onclick = () => vClip(t, k + 12, alive); vClip(t, k, alive);
    if (k) $('#bk').onclick = () => { k--; show(); }; $('#go').onclick = () => { hush(); if (++k < 12) show(); else forward(next); };
  })();
}); }
// One question a word; a miss comes back at the end. kind: hear (sound -> meaning) or gap (sentence -> word)
function vRounds(queue, next, alive0, one) { // one: as in rounds()
  const total = queue.length, missed = new Set(); let ok = 0;
  (function round() {
    if (!queue.length) return next();
    const x = queue.shift(), [t, k, kind] = x, w = t.w[k], col = kind === 'hear' ? 1 : 0, seen = new Set([w[col]]);
    const opts = mix([k, ...mix(t.w.map((_, j) => j)).filter(j => !seen.has(t.w[j][col]) && seen.add(t.w[j][col])).slice(0, 3)]);
    screen(() => { const alive = stay(alive0);
    $('#body').innerHTML = `<div class="card ask">${kind === 'hear' ? `<button class="ring go" id="hr" aria-label="دوباره بشنو">${I.play}</button><div id="r"></div>` : `<div id="r">${gapLine(w, null)}</div><p class="fa sm">${esc(w[3])}</p>`}</div>
      <div class="opts ${kind === 'hear' ? '' : 'en'}">${opts.map(j => `<button class="piece ${kind === 'hear' ? 'fa' : ''}" data-k="${j}" ${kind === 'hear' ? '' : 'lang="en" dir="ltr"'}>${esc(t.w[j][col])}</button>`).join('')}</div>`;
    foot('<p class="msg" role="status"></p>');
    if (kind === 'hear') { $('#hr').onclick = () => vClip(t, k, alive); vClip(t, k, alive); }
    $$('.opts .piece').forEach(b => { b.onclick = async () => {
      const j = +b.dataset.k, right = j === k, first = !missed.has(x) && !x.again && !REPLAY; if (first) { count(right); vMark(t, k, right); }
      if (!right) { b.classList.add('no'); b.disabled = true; $('.msg').textContent = `«${t.w[j][0]}» یعنی «${t.w[j][1]}».`; if (first) { missed.add(x); const y = [t, k, kind]; y.again = 1; if (!one) queue.push(y); } return; }
      $$('.opts .piece').forEach(o => { o.disabled = true; }); b.classList.add('yes'); $('.msg').textContent = 'درست'; if (!one && !REPLAY && !missed.has(x)) inStep(++ok / total);
      $('#r').innerHTML = kind === 'hear' ? `<p class="rail sm" lang="en" dir="ltr">${esc(w[0])}</p>` : gapLine(w, w[2].slice(w[4], w[5]));
      if (kind === 'gap') await vClip(t, k + 12, alive); await wait(600); if (alive()) forward(round);
    }; }); });
  })();
}
function vType(t, next, alive0, only) { // only: the one word that today's practice asks for
  const queue = only >= 0 ? [only] : mix(t.w.map((_, k) => k)).slice(0, 8); let n = 0;
  (function round() {
    if (!queue.length) return next();
    const k = queue.shift(), w = t.w[k], hint = w[0].split(' ').map(p => p[0] + ' _'.repeat(p.length - 1)).join('   ');
    screen(() => { const alive = stay(alive0);
    $('#body').innerHTML = `<form class="card ask" id="f"><p class="vfa">${esc(w[1])}</p><p class="hint" lang="en" dir="ltr">${esc(hint)}</p><input class="ln1" id="mine" dir="ltr" lang="en" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="کلمه به انگلیسی"></form>`;
    foot(`<p class="msg" role="status"></p><div class="pair"><button class="btn" id="hp">${I.play} بشنو</button><button class="btn main" id="go">بررسی</button></div>`); $('#mine').focus({preventScroll: true});
    let first = true, done = false; $('#hp').onclick = () => { if (first && !done) { vMark(t, k, false); count(false); first = false; } vClip(t, k, alive); };
    const go = async () => {
      if (done) { hush(); if (!(only >= 0) && !REPLAY) inStep(++n / 8); return forward(round); }
      const v = plain($('#mine').value), ok = v === plain(w[0]); if (!v) return;
      if (first) { vMark(t, k, ok); count(ok); first = false; if (!ok) { $('.msg').textContent = 'هنوز نه. یک بار دیگر امتحان کن یا «بشنو» را بزن.'; return; } }
      done = true; $('#mine').disabled = true; $('#mine').classList.add(ok ? 'yes' : 'no'); $('.msg').innerHTML = ok ? 'درست' : `درستش: <b lang="en" dir="ltr">${esc(w[0])}</b>`; $('#go').textContent = 'بعدی'; $('#go').focus(); vClip(t, k, alive);
    };
    $('#go').onclick = go; $('#f').onsubmit = e => { e.preventDefault(); go(); }; });
  })();
}
function vSay(t, next, alive0) {
  const queue = mix(t.w.map((_, k) => k)).slice(0, 4); let n = 0;
  (function round() {
    if (!queue.length) return next(); const k = queue.shift(), w = t.w[k];
    screen(() => { const alive = stay(alive0);
    $('#body').innerHTML = `<div class="card ask"><p class="fa sm">${esc(w[3])}</p><div id="d"></div></div>`; foot('<button class="btn main soft" id="go">فعلاً رد شو</button>');
    const go = $('#go'); go.onclick = () => { Speech.cancel(); hush(); if (!REPLAY) inStep(++n / 4); forward(round); };
    device($('#d'), w[2], {model: async slow => (slow ? playUrl(((await unpack(t.a, 24, 'study/audio/')) || [])[k + 12] || '', {rate: SLOW}) : vClip(t, k + 12, alive)), onScore: s => { go.textContent = 'بعدی'; go.classList.toggle('soft', s != null && s < 70); }}); vClip(t, k + 12, alive); });
  })();
}
async function wordReview() {
  const me = ++run, q = vDue().slice(0, 20).map(([t, k], i) => [t, k, i % 2 ? 'gap' : 'hear']); if (!q.length) { location.hash = '#/words'; return; }
  tally = {right: 0, all: 0}; shell('مرور کلمه‌ها', 0, 1); await new Promise(n => vRounds(q, n, () => me === run)); if (me !== run) return; overNow();
  root.innerHTML = `<div class="end"><h1>مرور کلمه‌ها تمام شد</h1><p>${fa(tally.right)} از ${fa(tally.all)} کلمه در اولین تلاش درست بود.</p><a class="btn main" href="#/words">فهرست واژگان</a></div>`;
}

/* ---------- reading ---------- */
function readList() {
  root.className = 'home lib'; const best = r => (S.rd || {})[r.id];
  root.innerHTML = `${pageHead('خواندن')}${lvChips()}<div class="two one">${READS.filter(r => r.lv === S.lv).map(r => `<a class="tool" href="#/read/${r.id}">${img(r.e, 'tp')}<span><b>${esc(r.fa)}</b><small lang="en" dir="ltr">${esc(r.en)}</small><small>${fa(r.t.reduce((n, x) => n + x[0].split(' ').length, 0))} کلمه${best(r) == null ? '' : ` · ${fa(best(r))} از ۴ درست`}</small></span></a>`).join('')}</div>`;
  lvWire(readList);
}
function reading(r) {
  const me = run, alive = () => me === run; let all = false;
  root.className = 'lesson'; const step = `study/audio/`;
  root.innerHTML = `<header class="bar"><a class="ic" href="#/read" aria-label="بازگشت">${LIBC.back}</a><button class="chip" id="tr" aria-pressed="false">ترجمه‌ی همه</button><button class="chip" id="pa" aria-pressed="false">${I.play} گوش کن</button></header>
    <article class="card text"><h1 lang="en" dir="ltr">${esc(r.en)}</h1><p class="fa sm">${esc(r.fa)}</p><div class="para">${r.t.map((x, k) => `<div class="sn" data-k="${k}"><p lang="en" dir="ltr">${esc(x[0])}</p><button class="ic tiny" aria-label="ترجمه‌ی جمله‌ی ${fa(k + 1)}" aria-expanded="false">ف</button><p class="sf" hidden>${esc(x[1])}</p></div>`).join('')}</div></article>
    <p class="tip">اول بدون ترجمه بخوان. روی هر کلمه بزنی معنی‌اش می‌آید و دکمه‌ی «ف» ترجمه‌ی همان جمله را نشان می‌دهد.</p>
    <h2 class="rvh">سؤال‌ها</h2><div class="card">${r.q.map((q, k) => `<fieldset class="q"><legend><span lang="en" dir="ltr">${esc(q[0])}</span></legend><div class="opts one" dir="ltr">${mix(q.slice(1)).map(o => `<button class="piece" data-q="${k}" aria-pressed="false" lang="en">${esc(o)}</button>`).join('')}</div></fieldset>`).join('')}</div><p class="msg" role="status"></p><div id="foot" class="still"><button class="btn main" id="go" disabled>بررسی جواب‌ها</button></div>`;
  $$('.sn>p[lang]').forEach(tappable);
  const open = (d, on) => { $('.sf', d).hidden = !on; $('.tiny', d).setAttribute('aria-expanded', on); };
  $$('.sn').forEach(d => { $('.tiny', d).onclick = () => open(d, $('.sf', d).hidden); });
  $('#tr').onclick = e => { all = !all; e.currentTarget.setAttribute('aria-pressed', all); $$('.sn').forEach(d => open(d, all)); };
  let reel = 0; const stop = () => { reel = 0; if (alive()) { $('#pa').setAttribute('aria-pressed', 'false'); $$('.sn').forEach(d => d.classList.remove('now')); } }; onWord = stop;
  $('#pa').onclick = async () => {
    if (reel) { stop(); return hush(); } const my = reel = Math.random(), on = () => alive() && reel === my; $('#pa').setAttribute('aria-pressed', 'true');
    const u = await Promise.race([unpack(r.a, r.t.length, step), wait(8000)]);
    for (let k = 0; k < r.t.length && on(); k++) { $$('.sn').forEach((d, j) => d.classList.toggle('now', j === k)); await (u ? playUrl(u[k]) : read(r.t[k][0])); if (on()) await wait(250); }
    if (on()) stop();
  };
  const ans = []; $$('.q .piece').forEach(b => { b.onclick = () => { ans[+b.dataset.q] = b.textContent; $$(`[data-q="${b.dataset.q}"]`).forEach(o => o.setAttribute('aria-pressed', o === b)); $('#go').disabled = ans.filter(Boolean).length < r.q.length; }; });
  $('#go').onclick = () => {
    const n = r.q.filter((q, k) => ans[k] === q[1]).length; S.rd = S.rd || {}; S.rd[r.id] = Math.max(S.rd[r.id] || 0, n); save();
    $$('.q .piece').forEach(b => { const q = r.q[+b.dataset.q]; b.disabled = true; if (b.textContent === q[1]) b.classList.add('yes'); else if (b.textContent === ans[+b.dataset.q]) b.classList.add('no'); });
    $('.msg').textContent = n === 4 ? 'هر ۴ جواب درست است.' : `${fa(n)} از ۴ درست. سبزها جواب درست‌اند؛ جمله‌اش را در متن پیدا کن.`;
    const same = READS.filter(x => x.lv === r.lv), nx = same[same.indexOf(r) + 1]; $('#foot').innerHTML = `${nx ? `<a class="btn main" href="#/read/${nx.id}">متن بعدی</a>` : ''}<a class="btn" href="#/read">همه‌ی متن‌ها</a>`;
  };
}

/* ---------- writing ---------- */
function writeList() {
  root.className = 'home lib'; const w = S.wr || {};
  root.innerHTML = `${pageHead('نوشتن')}${lvChips()}<div class="two one">${tile('write/dictation', I.play, 'دیکته', '۸ جمله را بشنو و بنویس', '')}${tile('write/translate', PEN.pen, 'از فارسی به انگلیسی', '۸ جمله را به انگلیسی بنویس', '')}</div><h2 class="rvh">متن آزاد</h2><div class="two one">${TASKS.filter(t => t.lv === S.lv).map(t => tile(`write/${t.id}`, PEN.pen, esc(t.fa), w[t.id] ? 'پیش‌نویس تو ذخیره شده است' : `دست‌کم ${fa(t.n)} کلمه`)).join('')}</div>`;
  lvWire(writeList);
}
const LONG = {"i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are', "i'll": 'i will', "you'll": 'you will', "we'll": 'we will', "they'll": 'they will', "i've": 'i have', "you've": 'you have', "we've": 'we have', "they've": 'they have', "can't": 'can not', cannot: 'can not', "won't": 'will not', "let's": 'let us', "it's": 'it is', "that's": 'that is', "there's": 'there is', "what's": 'what is', "where's": 'where is', "he's": 'he is', "she's": 'she is'};
const wide = t => plain(t).split(' ').map(w => LONG[w] || (/n't$/.test(w) ? w.slice(0, -3) + ' not' : w)).join(' ');
async function typing(kind) {
  const me = ++run, alive = () => me === run, hear = kind === 'dictation', q = mix(FRAMES.filter(f => f.lv === S.lv)).slice(0, 8).map(f => { const c = f.s.map((_, i) => i).filter(i => !/\d/.test(say(f, i))); return [f, mix(c)[0]]; }).filter(x => x[1] != null); let good = 0;
  for (let n = 0; n < q.length; n++) {
    const [f, i] = q[n], text = say(f, i); shell(hear ? 'بشنو و بنویس' : 'به انگلیسی بنویس', 0, 1); $('.bar .ic').href = '#/write'; inStep(n / q.length);
    await new Promise(next => {
      $('#body').innerHTML = `<form class="card ask" id="f">${hear ? `<div class="ctl"><button type="button" class="chip" id="p1">${I.play} پخش</button><button type="button" class="chip" id="p2">${I.slow} آهسته</button></div>` : `${img(f.s[i][2], 'mid')}<p class="fa">${esc(mean(f, i))}</p><p class="hint" id="h"></p>`}<textarea id="mine" rows="2" dir="ltr" lang="en" maxlength="160" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="جمله به انگلیسی"></textarea><div id="r"></div></form>`;
      foot(`<p class="msg" role="status"></p><div class="pair">${hear ? '' : '<button class="btn" id="hp">راهنمایی</button>'}<button class="btn main" id="go">بررسی</button></div>`); $('#mine').focus({preventScroll: true});
      if (hear) { $('#p1').onclick = e => lit(e.currentTarget, () => clip(f, i)); $('#p2').onclick = e => lit(e.currentTarget, () => clip(f, i, true)); clip(f, i); } else $('#hp').onclick = () => { $('#h').innerHTML = rail(f, null, 'sm'); };
      let done = false; const go = () => {
        if (done) { hush(); return next(); } const v = $('#mine').value; if (!/[a-z]/i.test(v)) return; done = true;
        const ok = wide(v) === wide(text), g = Speech.grade(text, [v]); good += ok; remember(f, i, ok); $('#mine').disabled = true;
        $('#r').innerHTML = `<p class="words" lang="en" dir="ltr">${text.split(' ').map((w, k) => `<span class="${ok ? 'ok' : g.marks[k] === 'ok' ? 'ok' : 'miss'}">${esc(w)}</span>`).join(' ')}</p>${hear ? `<p class="fa sm">${esc(mean(f, i))}</p>` : ''}`;
        $('.msg').textContent = ok ? 'درست' : g.marks.every(m => m === 'ok') ? 'همه‌ی کلمه‌ها هست، ولی ترتیب یا یک کلمه‌ی اضافه را با این مقایسه کن.' : hear ? 'کلمه‌های قرمز جا افتاده یا غلط نوشته شده‌اند.' : 'جمله‌ی نمونه این است. ممکن است جمله‌ی تو هم درست باشد؛ با قرمزها مقایسه‌اش کن.';
        $('#go').textContent = 'بعدی'; if ($('#hp')) $('#hp').remove(); $('#go').focus(); if (!hear) clip(f, i);
      };
      $('#go').onclick = go; $('#f').onsubmit = e => { e.preventDefault(); go(); }; $('#mine').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go(); } };
    });
    if (!alive()) return;
  }
  root.innerHTML = `<div class="end"><h1>${fa(good)} از ${fa(q.length)} جمله کاملاً درست</h1><p>جمله‌های دیگر در «مرور خوانده‌ها» برمی‌گردند.</p><button class="btn main" id="ag">یک دور دیگر</button><a class="btn" href="#/write">فهرست نوشتن</a></div>`; $('#ag').onclick = () => typing(kind);
}
// What a program can see in a free text without understanding it: length, capitals, full stops, common slips, unknown words.
function proof(text, task) {
  const out = [], ss = text.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(Boolean), words = text.match(/[A-Za-z]+(?:['’][a-z]+)?/g) || [];
  for (const s of ss) { const x = slip(s.replace(/[’`]/g, "'").replace(/[.!?]+$/, '')); if (x) out.push([s, x.right[0].toUpperCase() + x.right.slice(1) + (/[.!?]+$/.exec(s) || ['.'])[0], x.why]); }
  if (/(^|\s)i(?=[\s'’]|$)/.test(text)) out.push(['i', 'I', 'I همیشه بزرگ نوشته می‌شود.']);
  ss.filter(s => /^[a-z]/.test(s) && !out.some(o => o[0] === s)).slice(0, 2).forEach(s => out.push([s, s[0].toUpperCase() + s.slice(1), 'جمله با حرف بزرگ شروع می‌شود.']));
  if (text.trim() && !/[.!?]$/.test(text.trim())) out.push([ss[ss.length - 1], ss[ss.length - 1] + '.', 'آخر جمله نقطه بگذار.']);
  const twice = /\b([a-z]+) \1\b/i.exec(text); if (twice && !/^(that|had)$/i.test(twice[1])) out.push([twice[0], twice[1], 'یک کلمه دو بار پشت هم آمده است.']);
  const odd = [...new Set(words.filter(w => /^[a-z]/.test(w) && w.length > 2))].filter(w => { const x = lookUp(w); return !x.fa && !x.src && !x.pack && !WORDSOF[w]; }).slice(0, 8);
  const used = task.ph.filter(p => { const k = p.replace(/\(.*?\)/g, ' ').split(/\.\.\.|[!?,]/).map(plain).filter(Boolean); return k.length && k.every(q => plain(text).includes(q)); });
  return {out: out.slice(0, 8), odd, used, n: words.length};
}
function writing(t) {
  const w = S.wr = S.wr || {};
  root.className = 'lesson';
  root.innerHTML = `<header class="bar"><a class="ic" href="#/write" aria-label="بازگشت">${LIBC.back}</a></header><h1 class="step">${esc(t.fa)}</h1><div class="card text"><p>${esc(t.task)}</p><p class="tip">این عبارت‌ها کمکت می‌کنند:</p><div class="phr" lang="en" dir="ltr">${t.ph.map(p => `<span>${esc(p)}</span>`).join('')}</div></div>
    <textarea class="big1" id="mine" rows="9" dir="ltr" lang="en" maxlength="3000" spellcheck="true" aria-label="متن تو به انگلیسی" placeholder="Write here">${esc(w[t.id] || '')}</textarea><p class="tip" id="wc"></p><div id="r" role="status"></div><div id="foot" class="still"><button class="btn main" id="go">بررسی متن</button><button class="btn" id="mo">متن نمونه</button></div><div id="m"></div>`;
  const box = $('#mine'), len = () => { const n = (box.value.match(/[A-Za-z]+(?:['’][a-z]+)?/g) || []).length; $('#wc').textContent = `${fa(n)} کلمه از ${fa(t.n)}`; return n; }; len();
  box.oninput = () => { w[t.id] = box.value; if (!box.value.trim()) delete w[t.id]; save(); len(); };
  $('#go').onclick = () => {
    if (len() < 5) { $('#r').innerHTML = '<p class="tip">اول چند جمله بنویس.</p>'; return; }
    const p = proof(box.value, t), row = (ok, x) => `<div class="rq"><span class="mk ${ok ? 'y' : 'n'}">${ok ? I.ok : I.x}</span><div>${x}</div></div>`;
    $('#r').innerHTML = `<section class="card rv">${row(p.n >= t.n, `${fa(p.n)} کلمه نوشتی${p.n >= t.n ? '.' : `؛ دست‌کم ${fa(t.n)} کلمه لازم است.`}`)}${row(p.used.length > 1, p.used.length ? `از ${fa(p.used.length)} عبارت پیشنهادی استفاده کردی.` : 'از عبارت‌های بالا هم استفاده کن.')}
      ${p.out.map(o => row(false, `<span lang="en" dir="ltr"><del>${esc(o[0])}</del></span><span class="rt" lang="en" dir="ltr">${esc(o[1])}</span><small>${esc(o[2])}</small>`)).join('')}
      ${p.odd.length ? row(false, `املای این کلمه‌ها را چک کن؛ در واژه‌نامه‌ی برنامه نیستند: <span lang="en" dir="ltr">${p.odd.map(esc).join(', ')}</span>`) : ''}</section><p class="tip">این بررسی خودکار فقط اشتباه‌های رایج را می‌بیند. متن نمونه را هم بخوان و مقایسه کن${p.out.length ? '' : '؛ اشتباه رایجی پیدا نشد'}.</p>`;
  };
  $('#mo').onclick = () => { const m = $('#m'); if (m.innerHTML) { m.innerHTML = ''; return; } m.innerHTML = `<div class="card text"><p lang="en" dir="ltr" class="mod">${esc(t.m)}</p><button class="chip" id="mr">${I.play} خواندن با صدای گوشی</button></div>`; tappable($('.mod')); $('#mr').onclick = () => read(t.m); m.scrollIntoView({block: 'nearest'}); };
}
