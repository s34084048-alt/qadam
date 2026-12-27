// The listening test: 20 questions for a level, marked at the end like a real exam. Conversations: listening-data.js.
const HEARINGS = 2, byPic = lv => lv < 'B', // from B1 on words are too abstract for a picture: choose the meaning instead
  best = lv => ((S.lt || {})[lv] || {}).best;
const testCard = lv => `<a class="tool" href="#/listen"><span class="tmic r">${I.play}</span><span><b>تست شنیداری ${lv}</b><small>${best(lv) == null ? `۲۰ سؤال: ${byPic(lv) ? 'تصویر' : 'معنی'}، جای خالی و گفت‌وگوی دونفره` : `بهترین نتیجه: ${fa(best(lv))} از ۲۰`}</small></span></a>`;

function listenTest() {
  const me = ++run, lv = S.lv, b = best(lv);
  root.className = 'lesson';
  root.innerHTML = `<header class="bar"><a class="ic" href="#/" aria-label="بستن تست">${I.x}</a></header><h1 class="step">تست شنیداری ${lv}</h1>
    <div class="card intro"><ol><li>${byPic(lv) ? '<b>تصویر</b> جمله را بشنو و تصویرش را بزن.' : '<b>معنی</b> جمله را بشنو و معنی درستش را بزن.'} ۶ سؤال</li><li><b>جای خالی</b> کلمه‌ای را که می‌شنوی بنویس. ۶ سؤال</li><li><b>گفت‌وگو</b> دو گفت‌وگو را گوش کن و به ۸ سؤال جواب بده.</li></ol>
    <p>هر صدا را فقط <b>دو بار</b> می‌توانی بشنوی. جواب‌ها و متن‌ها را در پایان می‌بینی.</p>${b == null ? '' : `<p>بهترین نتیجه‌ی تو: <b>${fa(b)} از ۲۰</b></p>`}</div><div id="foot"><button class="btn main" id="go">شروع تست</button></div>`;
  $('#go').onclick = () => { if (me === run) sit(lv); };
}
// The questions: pictures and gaps come from the frames of the level, conversations the learner has not had lately come first.
function paper(lv) {
  const fs = mix(FRAMES.filter(f => f.lv === lv)), out = [];
  for (const f of fs.slice(0, 6)) {
    const i = some(f), seen = new Set([f.s[i][2]]), other = mix(f.s.map((_, k) => k)).filter(k => !seen.has(f.s[k][2]) && seen.add(f.s[k][2])).slice(0, 3);
    out.push({kind: 'pic', f, i, opts: mix([i, ...other])});
  }
  for (const f of fs.slice(6)) { // short pieces only, and nothing with digits or dots that can be written in two ways
    const ok = f.s.map((s, k) => k).filter(k => /^[A-Za-z' -]+$/.test(f.s[k][0]) && f.s[k][0].split(' ').length < 4);
    if (ok.length && out.length < 12) out.push({kind: 'gap', f, i: mix(ok)[0]});
  }
  const had = ((S.lt || {})[lv] || {}).had || [], all = mix(TALKS.filter(t => t.lv === lv));
  const talks = [...all.filter(t => !had.includes(t.a)), ...all.filter(t => had.includes(t.a)).sort((a, b) => had.indexOf(a.a) - had.indexOf(b.a))].slice(0, 2);
  talks.forEach(t => out.push({kind: 'talk', t, q: t.q.map(q => ({q: q[0], fa: q[1], right: q[2], opts: mix(q.slice(2))}))}));
  return out;
}
const plain = t => t.toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
// One slip of the finger in a long answer is still an answer that was heard, unless it makes another word (walking, talking).
let heardWords;
function near(a, b) {
  a = plain(a); b = plain(b); if (a === b || a.replace(/^(a|an|the) /, '') === b.replace(/^(a|an|the) /, '')) return true;
  if (b.length < 6 || Math.abs(a.length - b.length) > 1) return false;
  heardWords = heardWords || new Set(FRAMES.flatMap(f => f.s.flatMap(s => plain(s[0]).split(' '))));
  const A = a.split(' '), B = b.split(' '); if (A.some((w, k) => w !== B[k] && heardWords.has(w))) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
const srcOf = async x => (x.kind === 'talk' ? `audio/${x.t.a}.mp3` : clipUrl(x.f, x.i));
// A play button that counts: a hearing is used up only once the sound has really started.
function player(el, x, alive) {
  let left = HEARINGS, busy = false;
  const label = () => { el.innerHTML = `<button class="ring go" aria-label="پخش" ${left && !busy ? '' : 'disabled'}>${I.play}</button><div class="lbar" aria-hidden="true"><i></i></div><p class="tip" role="status">${busy ? 'گوش کن…' : left ? (left === HEARINGS ? 'برای شنیدن بزن' : `${fa(left)} بار دیگر می‌توانی بشنوی`) : 'پخش تمام شد. جواب بده.'}</p>`; $('button', el).onclick = go; };
  async function go() {
    if (busy || !left) return; let on = false; busy = true; label();
    const src = await srcOf(x); if (!alive()) return; if (!src) { busy = false; label(); return note('صدا بارگذاری نشد. اینترنت را چک کن و اینجا بزن', go); }
    await playUrl(src, {max: 150000, tick: s => { if (!on && s > .05) { on = true; left--; } const i = $('.lbar i', el); if (i && AU.duration) i.style.width = s / AU.duration * 100 + '%'; }});
    busy = false; if (alive() && el.isConnected) label();
  }
  label(); return go;
}
async function sit(lv) {
  const me = ++run, alive = () => me === run, P = paper(lv), names = {pic: byPic(lv) ? 'تصویر را پیدا کن' : 'معنی درست را پیدا کن', gap: 'کلمه‌ای را که می‌شنوی بنویس', talk: 'گفت‌وگو'};
  if (location.protocol !== 'file:') P.forEach(x => srcOf(x).then(s => s && x.kind === 'talk' && fetch(s)).catch(() => {}));
  for (let n = 0; n < P.length; n++) {
    const x = P[n]; shell(names[x.kind], n, P.length); foot(`<button class="btn main" id="go" disabled>${n === P.length - 1 ? 'پایان تست' : 'بعدی'}</button>`); const go = $('#go');
    await new Promise(next => {
      if (x.kind === 'talk') {
        $('#body').innerHTML = `<div class="card ask"><h2>${img(x.t.e, 'mid')}${esc(x.t.fa)}</h2><div class="lp"></div></div><p class="tip">اول سؤال‌ها را بخوان، بعد گوش کن.</p>${x.q.map((q, k) => `<fieldset class="q"><legend><span lang="en" dir="ltr">${esc(q.q)}</span>${q.fa ? `<small>${esc(q.fa)}</small>` : ''}</legend><div class="opts one" dir="ltr">${q.opts.map((o, j) => `<button class="piece" data-q="${k}" data-j="${j}" aria-pressed="false" lang="en">${esc(o)}</button>`).join('')}</div></fieldset>`).join('')}`;
        $$('.q .piece').forEach(b => { b.onclick = () => { const q = x.q[+b.dataset.q]; q.ans = q.opts[+b.dataset.j]; $$(`[data-q="${b.dataset.q}"]`).forEach(o => o.setAttribute('aria-pressed', o === b)); go.disabled = !x.q.every(z => z.ans); }; });
        player($('.lp'), x, alive);
      } else if (x.kind === 'pic') {
        $('#body').innerHTML = `<div class="card ask"><div class="lp"></div></div>${byPic(lv) ? `<div class="tray only four">${x.opts.map(k => `<button data-k="${k}" aria-pressed="false" aria-label="${esc(x.f.s[k][1])}">${img(x.f.s[k][2])}</button>`).join('')}</div>`
          : `<div class="opts one gap">${x.opts.map(k => `<button class="piece fa" data-k="${k}" aria-pressed="false">${esc(mean(x.f, k))}</button>`).join('')}</div>`}`;
        $$('[data-k]').forEach(b => { b.onclick = () => { x.ans = +b.dataset.k; $$('[data-k]').forEach(o => o.setAttribute('aria-pressed', o === b)); go.disabled = false; }; });
        player($('.lp'), x, alive)();
      } else {
        const [a, b] = x.f.en.split('___'), words = x.f.s[x.i][0].split(' ').length;
        $('#body').innerHTML = `<div class="card ask"><div class="lp"></div><p class="rail sm" lang="en" dir="ltr">${esc(a)}<input id="mine" class="slot" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="کلمه‌ای که شنیدی">${esc(b)}</p><p class="tip">${fa(words)} کلمه</p></div>`;
        const box = $('#mine'); box.oninput = () => { x.ans = box.value; go.disabled = !plain(box.value); }; box.onkeydown = e => { if (e.key === 'Enter' && !go.disabled) go.click(); };
        player($('.lp'), x, alive)();
      }
      go.onclick = () => { hush(); next(); };
    });
    if (!alive()) return;
  }
  result(lv, P);
}
function result(lv, P) {
  const got = {pic: 0, gap: 0, talk: 0}, all = {pic: 6, gap: 6, talk: 8};
  P.forEach(x => {
    if (x.kind === 'talk') x.q.forEach(q => { q.ok = q.ans === q.right; got.talk += q.ok; });
    else { x.ok = x.kind === 'pic' ? x.ans === x.i : near(x.ans, x.f.s[x.i][0]); got[x.kind] += x.ok; if (!x.ok) remember(x.f, x.i, false); }
  });
  const sum = got.pic + got.gap + got.talk, old = (S.lt = S.lt || {})[lv] || {}, at = LEVELS.findIndex(l => l.id === lv), up = LEVELS[at + 1], down = LEVELS[at - 1];
  S.lt[lv] = {best: Math.max(old.best || 0, sum), had: [...(old.had || []).filter(a => !P.some(x => x.t && x.t.a === a)), ...P.filter(x => x.t).map(x => x.t.a)]}; did('out');
  const weak = Object.keys(got).sort((a, b) => got[a] / all[a] - got[b] / all[b])[0], how = {pic: 'در درس‌ها مرحله‌ی «سریع بشنو» را بیشتر تمرین کن.', gap: 'جمله‌ها را با دکمه‌ی «آهسته» گوش کن و همان را بنویس.', talk: 'متن گفت‌وگوها را پایین بخوان و دوباره گوش کن.'};
  const say1 = sum >= 17 ? (up ? `شنیدنت در این سطح خوب است. تست ${up.id} را امتحان کن.` : 'شنیدنت در بالاترین سطح این برنامه خوب است.') : sum >= 10 ? how[weak] : down ? `این سطح هنوز سخت است. با ${down.id} شروع کن و بعد برگرد.` : how[weak];
  const mark = ok => `<span class="mk ${ok ? 'y' : 'n'}" role="img" aria-label="${ok ? 'درست' : 'نادرست'}">${ok ? I.ok : I.x}</span>`, right = t => `<span class="rt" lang="en" dir="ltr">${esc(t)}</span>`;
  const you = t => `<small>جواب تو: <span lang="en" dir="ltr">${esc(t)}</span></small>`;
  root.className = 'lesson';
  root.innerHTML = `<header class="bar"><a class="ic" href="#/" aria-label="بستن">${I.x}</a></header><div class="card ask score"><h1><b>${fa(sum)}</b> از ۲۰</h1><p>${say1}</p>
    ${[['pic', byPic(lv) ? 'تصویر' : 'معنی'], ['gap', 'جای خالی'], ['talk', 'گفت‌وگو']].map(([k, t]) => `<div class="bar3"><span>${t}</span><i><b style="width:${got[k] / all[k] * 100}%"></b></i><span>${fa(got[k])} از ${fa(all[k])}</span></div>`).join('')}</div>
    <h2 class="rvh">مرور جواب‌ها</h2>${P.map((x, n) => (x.kind === 'talk'
      ? `<section class="card rv"><h3><button class="ic" data-n="${n}" aria-label="پخش گفت‌وگو">${I.play}</button>${esc(x.t.fa)}</h3><div class="talk" lang="en" dir="ltr">${x.t.t.map(([w, l]) => `<p class="${w}"><b>${w === 'W' ? 'Woman' : 'Man'}</b> ${esc(l)}</p>`).join('')}</div>${x.q.map(q => `<div class="rq">${mark(q.ok)}<div><span lang="en" dir="ltr">${esc(q.q)}</span>${right(q.right)}${q.ok ? '' : you(q.ans)}</div></div>`).join('')}</section>`
      : `<section class="card rv one">${mark(x.ok)}<div>${right(say(x.f, x.i))}<small>${esc(mean(x.f, x.i))}</small>${x.ok ? '' : you(x.kind === 'pic' ? x.f.s[x.ans][0] : x.ans)}</div><button class="ic" data-n="${n}" aria-label="پخش">${I.play}</button></section>`)).join('')}
    <div id="foot" class="still"><button class="btn main" id="ag">یک تست دیگر</button><a class="btn" href="#/">صفحه‌ی اول</a></div>`;
  $$('[data-n]').forEach(b => { b.onclick = async () => { const s = await srcOf(P[+b.dataset.n]); if (s && b.isConnected) playUrl(s, {max: 150000}); }; }); $('#ag').onclick = listenTest; scrollTo(0, 0);
}
