// «انگلیسی واقعی»: what Americans really say, by situation. Data: real-data.js (tools/build_real.py).
// A unit: meet ten phrases, hear them at everyday speed, choose what a native would say, build them, put a conversation
// back in order, then play one side of it. The phrases come back later in today's practice (S.rp).
const RLOF = {}; REAL.forEach(u => u.p.forEach((p, k) => { RLOF[p[0]] = [u, k]; }));
const rClip = async (u, k, alive, text) => { const c = await Promise.race([unpack(u.a, 24 + u.d.length, 'real/audio/'), wait(7000)]); if (alive && !alive()) return; return c ? playUrl(c[k]) : read(text); };
const rSay = (u, k, alive, quick) => rClip(u, k + (quick ? 10 : 0), alive, u.p[k][0]);
function rMark(u, k, right) { if (REPLAY) return; const b = S.rp = S.rp || {}, w = u.p[k][0].replace(/"/g, ''); b[w] = step(b[w], right); save(); }
const rFind = key => { for (const w in RLOF) if (w.replace(/"/g, '') === key) return RLOF[w]; return null; };
const realCard = () => `<a class="tool wide bkc rlc" href="#/real"><span class="tmic">${I.mic}</span><span><b>انگلیسی واقعی آمریکایی</b><small>${fa(REAL.length * 10)} جمله‌ی روزمره؛ پازل مکالمه و نقش‌آفرینی</small></span></a>`;
function realList() {
  root.className = 'home lib'; const list = REAL.filter(u => u.lv === S.lv);
  root.innerHTML = `${pageHead('انگلیسی واقعی')}<div class="card intro"><p><b>همان چیزی که آمریکایی‌ها واقعاً می‌گویند،</b> نه جمله‌های کتابی. هر موقعیت ده جمله دارد: با سرعت واقعی می‌شنوی، مکالمه‌ی درهم را می‌چینی و آخرش خودت یکی از دو نفر می‌شوی.</p></div>${lvChips()}
    <div class="two one">${list.map(u => { const n = (S.rl || {})[u.id] || 0; return `<a class="tool" href="#/real/${u.id}">${img(u.e, 'tp')}<span><b>${esc(u.fa)}</b><small lang="en" dir="ltr">${esc(u.en)}</small>${u.n ? '<small class="lng">مکالمه‌ی بلند با سؤال شنیداری</small>' : ''}</span><span class="stars" aria-label="${n ? fa(n) + ' ستاره از ۳' : 'هنوز شروع نشده'}">${[1, 2, 3].map(j => `<i class="${j <= n ? 'on' : ''}"></i>`).join('')}</span></a>`; }).join('')}</div>`;
  lvWire(realList);
}
const R1 = [['جمله‌ها را بشناس', rSee], ['با سرعت واقعی بشنو', (u, n, a) => rHear(mix(u.p.map((_, k) => k)).slice(0, 7).map(k => [u, k]), n, a)], ['نیتیو چه می‌گوید؟', rPick], ['جمله را بچین', (u, n, a) => rBuild(mix(u.p.map((_, k) => k)).filter(k => { const m = u.p[k][0].split(' ').length; return m > 2 && m < 10; }).slice(0, 6).map(k => [u, k]), n, a)], ['مکالمه را بشنو و بفهم', rListen], ['پازل مکالمه', rOrder], ['نقش خودت را بگو', rPlay]];
async function realLesson(u) {
  const my = R1.filter(s => s[1] !== rListen || u.n), me = ++run, alive = () => me === run; tally = {right: 0, all: 0}; if (location.protocol !== 'file:') unpack(u.a, 24 + u.d.length, 'real/audio/');
  for (let i = 0; i < my.length; i++) { shell(my[i][0], i, my.length); $('.bar .ic').href = NOW.href = '#/real'; await new Promise(n => my[i][1](u, n, alive)); if (!alive()) return; }
  const acc = tally.all ? tally.right / tally.all : 1, stars = acc >= .9 ? 3 : acc >= .7 ? 2 : 1; S.rl = S.rl || {}; S.rl[u.id] = Math.max(S.rl[u.id] || 0, stars); did('out'); overNow();
  const same = REAL.filter(x => x.lv === u.lv), n = same[same.indexOf(u) + 1];
  root.innerHTML = `<div class="end">${img(u.e, 'mid')}<span class="stars big" aria-label="${fa(stars)} ستاره از ۳">${[1, 2, 3].map(k => `<i class="${k <= stars ? 'on' : ''}"></i>`).join('')}</span><h1>${esc(u.fa)}</h1><p>${fa(tally.right)} از ${fa(tally.all)} جواب در اولین تلاش درست بود. جمله‌ها از فردا در «مرور» برمی‌گردند.</p>${n ? `<a class="btn main" href="#/real/${n.id}">موقعیت بعدی: ${esc(n.fa)}</a>` : ''}<a class="btn" href="#/real">همه‌ی موقعیت‌ها</a></div>`;
  scrollTo(0, 0);
}
function rSee(u, next, alive0) { screen(() => {
  const alive = stay(alive0); let k = 0;
  (function show() {
    const p = u.p[k]; inStep(k / 10);
    $('#body').innerHTML = `${k ? '' : `<p class="tip">${esc(u.s)}</p>`}<div class="card vw">${k ? '' : img(u.e, 'mid')}<h2 class="rp" lang="en" dir="ltr">${esc(p[0])}</h2><p class="vfa">${esc(p[1])}</p><p class="vx">${faHTML(p[2])}</p>
      <div class="ctl"><button class="chip" id="p1">${I.play} واضح</button><button class="chip" id="p2">${I.play} سرعت واقعی</button></div></div><p class="tip">${fa(k + 1)} از ۱۰. اول واضح، بعد با سرعت واقعی، و هر بار بلند تکرار کن.</p>`;
    tappable($('.rp')); foot(`<div class="pair">${k ? '<button class="btn" id="bk">قبلی</button>' : ''}<button class="btn main" id="go">${k < 9 ? 'جمله‌ی بعدی' : 'برویم تمرین'}</button></div>`);
    $('#p1').onclick = () => rSay(u, k, alive); $('#p2').onclick = () => rSay(u, k, alive, true); rSay(u, k, alive);
    if (k) $('#bk').onclick = () => { k--; show(); }; $('#go').onclick = () => { hush(); if (++k < 10) show(); else forward(next); };
  })();
}); }
// Hear it as natives say it, find the meaning. A miss comes back at the end.
function rHear(queue, next, alive0, one) {
  const total = queue.length, missed = new Set(); let ok = 0;
  (function round() {
    if (!queue.length) return next(); const x = queue.shift(), [u, k] = x;
    const opts = mix([k, ...mix(u.p.map((_, j) => j).filter(j => j !== k)).slice(0, 3)]);
    screen(() => { const alive = stay(alive0);
      $('#body').innerHTML = `<div class="card ask"><button class="ring go" id="hr" aria-label="دوباره بشنو">${I.play}</button><div id="r"></div><div class="ctl"><button class="chip" id="cl">${I.slow} واضح‌تر</button></div></div><div class="opts one gap">${opts.map(j => `<button class="piece fa" data-k="${j}">${esc(u.p[j][1])}</button>`).join('')}</div>`;
      foot('<p class="msg" role="status"></p>'); $('#hr').onclick = () => rSay(u, k, alive, true); $('#cl').onclick = () => rSay(u, k, alive); rSay(u, k, alive, true);
      $$('.opts .piece').forEach(b => { b.onclick = async () => {
        const j = +b.dataset.k, right = j === k, first = !missed.has(k) && !x.again && !REPLAY; if (first) { count(right); rMark(u, k, right); }
        if (!right) { b.classList.add('no'); b.disabled = true; $('.msg').innerHTML = `این معنی <b lang="en" dir="ltr">${esc(u.p[j][0])}</b> است.`; if (first) { missed.add(k); if (!one) { const y = [u, k]; y.again = 1; queue.push(y); } } return; }
        $$('.opts .piece').forEach(o => { o.disabled = true; }); b.classList.add('yes'); $('.msg').textContent = 'درست'; if (!one && !REPLAY && !missed.has(k)) inStep(++ok / total);
        $('#r').innerHTML = `<p class="rail sm" lang="en" dir="ltr">${esc(u.p[k][0])}</p>`; await rSay(u, k, alive); await wait(500); if (alive()) forward(round);
      }; }); });
  })();
}
// A situation: what would a native say? The wrong ones are word-for-word Persian or the wrong tone.
function rPick(u, next, alive0) {
  const queue = mix(u.q.map((_, k) => k)); let n = 0;
  (function round() {
    if (!queue.length) return next(); const k = queue.shift(), q = u.q[k];
    screen(() => { const alive = stay(alive0); let first = true;
      $('#body').innerHTML = `<div class="card ask"><p class="vfa">${faHTML(q[0])}</p></div><div class="opts one gap" dir="ltr">${mix(q.slice(1, 4)).map(o => `<button class="piece" lang="en">${esc(o)}</button>`).join('')}</div>`; foot('<p class="msg" role="status"></p>');
      $$('.opts .piece').forEach(b => { b.onclick = () => {
        const right = b.textContent === q[1]; if (first) { count(right); first = false; }
        if (!right) { b.classList.add('no'); b.disabled = true; $('.msg').innerHTML = `<span>این طبیعی نیست. ${faHTML(q[4])}</span>`; return; }
        $$('.opts .piece').forEach(o => { o.disabled = true; }); b.classList.add('yes'); if (!REPLAY) inStep(++n / 4);
        foot(`<p class="msg" role="status"><span>درست. ${faHTML(q[4])}</span></p><button class="btn main" id="go">بعدی</button>`); $('#go').onclick = () => { hush(); forward(round); }; rClip(u, 20 + u.d.length + k, alive, q[1]);
      }; }); });
  })();
}
function rBuild(queue, next, alive0) {
  const total = queue.length; let n = 0;
  (function round() {
    if (!queue.length) return next(); const [u, k] = queue.shift(), p = u.p[k];
    screen(() => { const alive = stay(alive0); rTiles(u, k, () => {}, async () => { await rSay(u, k, alive, true); await wait(400); if (alive()) { if (!REPLAY) inStep(++n / total); forward(round); } }); });
  })();
}
const rTiles = (u, k, judge, done) => tiles(u.p[k][0].replace(/"/g, '').replace(/,? ?…$/, '').replace(/\. (?=\S)/g, ' '), '', `<p class="vfa">${esc(u.p[k][1])}</p>`, ok => { rMark(u, k, ok); count(ok); judge(ok); }, done);
// A long conversation, heard without its text; then what was it about?
function rListen(u, next, alive0) {
  const queue = u.n.map((_, k) => k), N = u.d.length;
  const player = alive => {
    let on = 0; const b = $('#hr'), idle = () => { on = 0; b.innerHTML = I.play; b.setAttribute('aria-label', 'پخش مکالمه'); };
    const go = async () => {
      if (on) { idle(); hush(); return; }
      const t = on = Math.random(); b.innerHTML = I.stop; b.setAttribute('aria-label', 'توقف');
      for (let k = 0; k < N && alive() && on === t; k++) { $('#hp').style.width = (k + 1) / N * 100 + '%'; await rClip(u, 20 + k, alive, u.d[k][1]); await wait(260); }
      if (alive() && on === t) idle();
    };
    b.onclick = go; return {go, stop: () => { idle(); hush(); }};
  };
  const top = `<div class="card ask"><button class="ring go" id="hr" aria-label="پخش مکالمه">${I.play}</button><span class="meter hpm"><i id="hp" style="width:0"></i></span>`;
  screen(() => {
    const alive = stay(alive0);
    $('#body').innerHTML = `<p class="tip">${esc(u.s)}</p>${top}<p class="vfa">اول فقط گوش کن</p><p class="tip">متن را نشان نمی‌دهیم. لازم نیست هر کلمه را بفهمی؛ دنبال ماجرا باش. بعد سه سؤال می‌آید.</p></div>`;
    foot('<button class="btn main" id="go">برویم سراغ سؤال‌ها</button>');
    const p = player(alive); p.go(); $('#go').onclick = () => { p.stop(); forward(question); };
  });
  function question() {
    if (!queue.length) return next();
    const k = queue.shift(), q = u.n[k];
    screen(() => {
      const alive = stay(alive0); let first = true;
      $('#body').innerHTML = `${top}<p class="rlq" lang="en" dir="ltr">${esc(q[0])}</p></div><div class="opts one gap" dir="ltr">${mix(q.slice(1)).map(o => `<button class="piece" lang="en">${esc(o)}</button>`).join('')}</div>`;
      tappable($(".rlq")); foot('<p class="msg" role="status">اگر یادت نیست، دوباره بشنو</p>'); const p = player(alive);
      $$('.opts .piece').forEach(b => { b.onclick = async () => {
        const right = b.textContent === q[1]; if (first) { count(right); first = false; }
        if (!right) { b.classList.add('no'); b.disabled = true; $('.msg').textContent = 'نه. دوباره گوش کن و یکی دیگر را انتخاب کن.'; return; }
        p.stop(); $$('.opts .piece').forEach(o => { o.disabled = true; }); b.classList.add('yes'); $('.msg').textContent = 'درست'; if (!REPLAY) inStep((k + 1) / 3);
        await wait(900); if (alive()) forward(question);
      }; });
    });
  }
}
// The conversation in pieces: which line comes next?
function rOrder(u, next, alive0) { screen(() => {
  const alive = stay(alive0), N = u.d.length, tried = new Set(); let k = 0;
  $('#body').innerHTML = `<p class="tip">${esc(u.s)} مکالمه به هم ریخته است. هر بار خط بعدی را پیدا کن.</p><div class="chat gch"></div><div id="op"></div>`; foot('<p class="msg" role="status"></p>');
  const put = async () => {
    const [v, en, m] = u.d[k], me = v !== u.d[0][0], j = k, el = document.createElement('div'); el.className = 'gl ' + (me ? 'me' : 'them');
    el.innerHTML = `<button class="bub ${me ? 'me' : 'them'}"><span lang="en" dir="ltr">${esc(en)}</span><small>${esc(m)}</small></button>`; $('.gch').append(el);
    $('.bub', el).onclick = () => rClip(u, 20 + j, alive, en); k++; inStep(k / N); ask(); await rClip(u, 20 + j, alive, en);
  };
  function ask() {
    if (k === N) { $('#op').innerHTML = ''; foot(`<div class="pair"><button class="btn" id="al">${I.play} همه‌ی مکالمه</button><button class="btn main" id="go">بعدی</button></div>`); let on = 0;
      $('#go').onclick = () => { on = 0; hush(); forward(next); }; $('#al').onclick = async () => { const t = on = Math.random(); for (let j = 0; j < N && alive() && on === t; j++) { $$('.gl').forEach((g, i) => g.classList.toggle('now', i === j)); await rClip(u, 20 + j, alive, u.d[j][1]); await wait(250); } if (alive()) $$('.gl').forEach(g => g.classList.remove('now')); }; $('#foot').scrollIntoView({block: 'end'}); return; }
    const later = u.d.map((_, j) => j).slice(k + 1), near = later.filter(j => u.d[j][0] === u.d[k][0]), opts = mix([k, ...mix(near).slice(0, 2), ...(near.length < 2 ? mix(later.filter(j => !near.includes(j))).slice(0, 2 - near.length) : [])]);
    if (opts.length === 1) return put();
    $('#op').innerHTML = `<div class="opts one gap" dir="ltr">${opts.map(j => `<button class="piece" data-k="${j}" lang="en">${esc(u.d[j][1])}</button>`).join('')}</div>`; foot('<p class="msg" role="status">خط بعدی کدام است؟</p>'); $('#foot').scrollIntoView({block: 'end'});
    $$('#op .piece').forEach(b => { b.onclick = () => { const right = +b.dataset.k === k; if (!tried.has(k)) { tried.add(k); count(right); } if (right) return put(); b.classList.add('no'); b.disabled = true; $('.msg').textContent = `این‌جا نه. دنبال این معنی بگرد: ${u.d[k][2]}`; }; });
  }
  put();
}); }
// One side of the conversation is the learner's: Persian first, then the line itself with the microphone.
function rPlay(u, next, alive0) {
  const N = u.d.length;
  (function turn(k) {
    if (k >= N) return next();
    screen(() => { const alive = stay(alive0), him = u.d[k], me = u.d[k + 1];
      $('#body').innerHTML = `<div class="chat"><button class="bub them" id="hm"><span lang="en" dir="ltr">${esc(him[1])}</span><small>${esc(him[2])}</small></button></div><div class="card ask"><p class="tip">نوبت توست. به انگلیسی بگو:</p><p class="vfa">${esc(me[2])}</p><div id="d"><button class="btn" id="sh">نشانم بده و ضبط کن</button></div></div>`;
      foot('<button class="btn main" id="go">بعدی</button>'); if (!REPLAY) inStep(k / N);
      $('#go').onclick = () => { Speech.cancel(); hush(); forward(() => turn(k + 2)); }; $('#hm').onclick = () => rClip(u, 20 + k, alive, him[1]); rClip(u, 20 + k, alive, him[1]);
      $('#sh').onclick = () => { hush(); device($('#d'), me[1], {model: async slow => { const c = await unpack(u.a, 24 + u.d.length, 'real/audio/'); return c ? playUrl(c[21 + k], slow ? {rate: SLOW} : {}) : read(me[1], slow); }}); };
    });
  })(0);
}
