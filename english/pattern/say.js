// The pronunciation test. Eight words that turn into another real word when a sound goes wrong (think -> sink), in
// sentences where both make sense, so what the recogniser writes down shows which sound was said; then four full sentences.
const sayBest = lv => ((S.say || {})[lv] || {}).best;
const sayCard = lv => `<a class="tool" href="#/say"><span class="tmic">${I.mic}</span><span><b>تست تلفظ ${lv}</b><small>${sayBest(lv) == null ? '۱۲ جمله بگو تا بفهمی کدام صدا را اشتباه می‌گویی' : `بهترین نتیجه: ${fa(sayBest(lv))} از ۱۰۰`}</small></span></a>`;
const flat = w => w.replace(/[aeiouy]+/g, '.');
// What went wrong between the word wanted and the word heard: {s: key of SOUND, why} or null when it cannot be told.
function fault(want, got) {
  want = cleanWord(want); got = cleanWord(got || ''); if (!got || want === got) return null;
  const p = PAIRS.find(x => x.w === want && x.x === got); if (p) return {s: p.s, why: p.why};
  if (/th/.test(want)) for (const [k, t] of [['s', 'س'], ['t', 'ت'], ['d', 'د'], ['z', 'ز'], ['f', 'ف']]) if (got === want.replace('th', k)) return {s: k === 'd' || k === 'z' ? 'dh' : 'th', why: `th را «${t}» گفتی`};
  if (/w/.test(want) && got === want.replace(/wh?/, 'v')) return {s: 'w', why: 'w را «و» فارسی گفتی'};
  if (/v/.test(want) && got === want.replace('v', 'w')) return {s: 'v', why: 'v را «w» گفتی'};
  if (/^s[^aeiou]/.test(want) && got === 'e' + want) return {s: 'st', why: 'قبل از s یک «اِ» اضافه کردی'};
  const end = /^(.+?)(es|ed|s|d)$/.exec(want); if (end && got === end[1]) return {s: 'end', why: `صدای آخر کلمه (${end[2]}) شنیده نشد`};
  if (new RegExp('^' + want.replace(/[^a-z]/g, '') + '(s|es|ed|d)$').test(got)) return {s: 'end', why: 'آخر کلمه یک صدا اضافه شنیده شد'};
  if (flat(want) === flat(got)) { const i = [...want].findIndex((c, k) => c !== got[k]), g = want.slice(Math.max(0, i)).match(/[aeiouy]+/); const t = (wordOf(want) || [])[2]; return {s: ['i', 'ae'].includes(t) ? t : '', why: `صدای ${g ? g[0] : 'وسط کلمه'} فرق داشت`}; }
  return null;
}
const faultHtml = (want, got) => { // one line under the sentence, or '' when nothing was heard in its place
  got = cleanWord(got || ''); if (!got || got === cleanWord(want)) return ''; const f = fault(want, got), s = f && SOUND[f.s];
  return `<p class="flt"><b lang="en" dir="ltr">${esc(cleanWord(want))}</b> را <b lang="en" dir="ltr">${esc(got)}</b> شنیدم${f ? `: ${f.why}.` : '.'}${s ? ` <span>${s[1]}</span>` : ''}</p>`;
};
const sayClip = (id, slow) => playUrl(`say/audio/${id}.mp3`, {rate: slow ? SLOW : 1});

function sayItems(lv, only) {
  if (only) return mix(PAIRS.filter(p => only.includes(p.s))).slice(0, 8).map(p => ({p}));
  const had = ((S.say || {})[lv] || {}).had || [], all = mix(PAIRS.filter(p => p.lv === lv)); all.sort((a, b) => had.includes(a.w) - had.includes(b.w));
  const fr = mix(FRAMES.filter(f => f.lv === lv)).slice(0, 30).map(f => ({f, i: some(f)})).filter(x => { const n = say(x.f, x.i).split(' ').length; return n > 3 && n < 11; }).slice(0, 4);
  return [...mix(all.slice(0, 8)).map(p => ({p})), ...fr];
}
function sayTest() {
  if (window.NATIVE) NATIVE.warmEars();
  const lv = S.lv; root.className = 'home lib';
  root.innerHTML = `<header class="libh"><a class="ic" href="#/" aria-label="صفحه‌ی اول">${LIBC.back}</a><h1>تست تلفظ ${lv}</h1></header>${inAppNote()}
    <div class="card intro"><ol><li>هشت جمله با کلمه‌هایی که با یک صدای اشتباه، کلمه‌ی دیگری می‌شوند.</li><li>چهار جمله‌ی کامل از درس‌های ${lv}.</li><li>بعد از هر جمله می‌گوییم چه شنیدیم و کدام صدا غلط بود. در پایان، فهرست غلط‌ها و تمرین همان صداها می‌آید.</li></ol>
    <p class="tip">${Speech.can && !noSR ? window.NATIVE ? 'نمره روی خود گوشی حساب می‌شود و صدایت جایی نمی‌رود. نتیجه تقریبی است.' : 'صدایت برای تبدیل به متن به سرویس مرورگر (گوگل یا اپل) می‌رود. نتیجه تقریبی است: گاهی مرورگر هم اشتباه می‌شنود.' : 'این مرورگر حرف را به متن تبدیل نمی‌کند. صدایت ضبط می‌شود، با تلفظ درست و غلط مقایسه می‌کنی و خودت جواب می‌دهی.'}</p></div>
    <button class="btn main" id="go">شروع تست</button>`;
  if ($('#cl')) $('#cl').onclick = e => copyText(location.href.split('#')[0], e.currentTarget);
  $('#go').onclick = () => sayRun(lv, sayItems(lv));
}
async function sayRun(lv, items, drill) {
  const me = ++run, alive = () => me === run, out = []; hush(); shell(drill ? 'تمرین صداهای غلط' : `تست تلفظ ${lv}`, 0, 1);
  for (const it of items) { const r = await sayOne(it, alive, out.length, items.length); if (!alive()) return; if (r) out.push(r); else out.push({it, pts: null}); inStep(out.length / items.length); }
  sayReport(lv, out, drill);
}
function sayOne(it, alive, n, total) {
  return new Promise(next => {
    const {p} = it, text = p ? p.en : say(it.f, it.i), model = slow => (p ? sayClip(p.a[0], slow) : clip(it.f, it.i, slow)); let first = null;
    $('#body').innerHTML = `<div class="card ask"><p class="tip">${fa(n + 1)} از ${fa(total)}${p ? ` · کلمه‌ی مهم: <b lang="en" dir="ltr">${esc(p.w)}</b> <span class="pi">${pronIn(p.p)}</span>` : ''}</p>${p ? `<p class="fa">${esc(p.fa)}</p>` : railFa(it.f, it.i)}<div id="d"></div><div id="vd" role="status"></div></div>`;
    foot('<button class="btn main soft" id="go">این را رد کن</button>');
    const done = r => { if (!first) first = {it, ...r}; $('#go').textContent = n + 1 < total ? 'بعدی' : 'دیدن نتیجه'; $('#go').classList.remove('soft'); };
    $('#go').onclick = () => { Speech.cancel(); hush(); next(first); };
    const both = () => `<div class="ctl"><button class="chip" data-p="1">${I.play} درست: <span lang="en">${esc(p.w)}</span></button><button class="chip" data-p="2">${I.play} غلط: <span lang="en">${esc(p.x)}</span></button></div>`;
    const wire = () => $$('[data-p]').forEach(b => { b.onclick = () => sayClip(p.a[+b.dataset.p]); });
    // one word decides here: the dial must not say 90 when that word was wrong
    const judge = (g, ws) => { if (!p) return; const k = ws.findIndex(w => cleanWord(w) === p.w), m = g.marks[k]; if (m === 'near' && !g.also[k]) g.marks[k] = 'miss'; g.score = m === 'ok' ? 100 : g.also[k] ? 50 : 0; };
    device($('#d'), text, {model, judge, onScore: (score, g) => {
      if (!alive() || !$('#vd')) return;
      if (score == null) { // recorded only: the learner is the judge
        $('#vd').innerHTML = `${p ? both() : ''}<p><b>${p ? 'صدایت شبیه کدام بود؟' : 'صدایت شبیه نمونه بود؟'}</b></p><div class="ctl"><button class="chip" data-j="1">${p ? `<span lang="en">${esc(p.w)}</span>` : 'بله'}</button><button class="chip" data-j="0">${p ? `<span lang="en">${esc(p.x)}</span>` : 'نه'}</button></div>`;
        $('#vd').scrollIntoView({block: 'center', behavior: 'smooth'}); if (p) wire(); $$('[data-j]').forEach(b => { b.onclick = () => { const ok = b.dataset.j === '1'; done({pts: ok ? 1 : 0, self: true, bad: ok ? [] : p ? [{want: p.w, got: p.x, s: p.s, why: p.why}] : []}); $('#vd').innerHTML = ok ? '<p class="yes">خوب است. برو بعدی.</p>' : (p ? `<p class="flt">${p.why}. <span>${SOUND[p.s][1]}</span></p>${both()}` : '<p>نمونه را آهسته گوش کن و دوباره ضبط کن.</p>'); if (p) wire(); }; });
        return;
      }
      const words = text.split(/\s+/), bad = g.marks.map((m, k) => (m === 'ok' ? null : {want: cleanWord(words[k]), got: cleanWord(g.words[k] || ''), near: m === 'near' && g.also[k], ...fault(words[k], g.words[k])})).filter(Boolean);
      const key = p && bad.find(x => x.want === p.w), mine = p ? (key ? [key] : []) : bad;
      done({pts: p ? (key ? (key.near ? .5 : 0) : 1) : score / 100, bad: mine});
      $('#vd').innerHTML = p ? (key ? `<p class="${key.near ? 'half' : 'no'}">${key.near ? 'نزدیک بود، ولی واضح نبود' : key.got ? 'این کلمه غلط شنیده شد' : 'این کلمه شنیده نشد'}</p>${both()}` : `<p class="yes"><b lang="en">${esc(p.w)}</b> درست شنیده شد</p>`) : bad.length ? '' : '<p class="yes">همه‌ی کلمه‌ها درست شنیده شد</p>';
      if (p) wire();
    }});
  });
}
function sayReport(lv, out, drill) {
  Speech.cancel(); hush(); const tried = out.filter(x => x.pts != null), self = tried.some(x => x.self), pct = tried.length ? Math.round(tried.reduce((a, x) => a + x.pts, 0) / out.length * 100) : 0, by = {};
  tried.forEach(x => x.bad.forEach(b => { const k = b.s || '?'; (by[k] = by[k] || []).push({...b, it: x.it}); }));
  const keys = Object.keys(by).sort((a, b) => (a === '?') - (b === '?') || by[b].length - by[a].length), weak = keys.filter(k => PAIRS.some(p => p.s === k));
  if (!drill) { S.say = S.say || {}; const o = S.say[lv] || {}; S.say[lv] = {best: Math.max(pct, o.best || 0), had: out.filter(x => x.it.p).map(x => x.it.p.w), weak}; did('out'); }
  root.innerHTML = `<header class="bar"><a class="ic" href="#/" aria-label="بستن">${I.x}</a></header><div class="card ask score"><h1><b>${fa(pct)}</b> از ۱۰۰</h1><p>${!tried.length ? 'هیچ جمله‌ای گفته نشد.' : keys.length ? `${fa(tried.reduce((a, x) => a + x.bad.length, 0))} کلمه غلط یا نامشخص شنیده شد.` : 'هیچ غلطی شنیده نشد.'}${tried.length < out.length ? ` ${fa(out.length - tried.length)} جمله را رد کردی.` : ''}${self ? ' بخشی از نمره را خودت داده‌ای.' : ''}</p></div>
    ${keys.length ? `<h2 class="rvh">غلط‌های تو</h2>${keys.map(k => `<section class="card rv">${SOUND[k] ? `<h3>صدای <span lang="en">${SOUND[k][0]}</span></h3><p>${SOUND[k][1]}</p>` : '<h3>کلمه‌های دیگر</h3>'}${by[k].map((b, j) => `<div class="fr"><button class="ic" data-w="${k}:${j}" aria-label="تلفظ درست ${esc(b.want)}">${I.play}</button><div><span lang="en" dir="ltr"><b>${esc(b.want)}</b></span><small>${b.got ? `شنیده شد: <s lang="en">${esc(b.got)}</s> · ` : ''}${b.why ? b.why : b.got ? 'کلمه‌ی دیگری شنیده شد' : 'شنیده نشد'}</small></div></div>`).join('')}</section>`).join('')}` : ''}
    <p class="tip">${self ? '' : 'این نتیجه از روی متنی است که مرورگر شنیده و تقریبی است. '}غلطی که دو بار تکرار شود، ارزش تمرین دارد.</p>
    <div id="foot" class="still">${weak.length ? '<button class="btn main" id="dr">تمرین همین صداها</button>' : ''}<button class="btn ${weak.length ? '' : 'main'}" id="ag">${drill ? 'یک دور دیگر' : 'تست دوباره با جمله‌های دیگر'}</button></div>`;
  $$('[data-w]').forEach(b => { b.onclick = () => { const [k, j] = b.dataset.w.split(':'), x = by[k][+j], p = x.it.p, u = lookUp(x.want); if (p && p.w === x.want) sayClip(p.a[1]); else if (u.src) playUrl(u.src); else read(x.want); }; });
  if (weak.length) $('#dr').onclick = () => sayRun(lv, sayItems(lv, weak), true);
  $('#ag').onclick = () => sayRun(lv, sayItems(lv, drill && weak.length ? weak : null), drill && weak.length); scrollTo(0, 0);
}
