// The library: stories and podcasts with the Persian under every line. Texts and times: library/data.js, made by tools/build_library.py.
const LA = new Audio(); LA.preload = 'auto';
const drawn = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`; // app.js, with its own, comes later
const LIBC = {back: drawn('<path d="M9 5l7 7-7 7"/>'), find: drawn('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>'), prev: drawn('<path d="M6 5v14M19 5.5v13L9 12z"/>'), next: drawn('<path d="M18 5v14M5 5.5v13L15 12z"/>'), book: drawn('<path d="M12 6.5C10 5 7 4.5 3.5 4.5v14c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-14C17 4.5 14 5 12 6.5zM12 6.5v14"/>')};
const KINDS = {story: 'داستان', podcast: 'پادکست'}, rates = [1, .85, .7], libOf = id => (S.lib || {})[id] || {};
const mins = s => `${fa(Math.max(1, Math.round(s / 60)))} دقیقه`, clock = s => { s = Math.max(0, Math.floor(s || 0)); return fa(`${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`); };
const libCard = () => `<a class="tool" href="#/lib"><span class="tmic r">${LIBC.book}</span><span><b>کتابخانه</b><small>${fa(LIBRARY.length)} داستان و پادکست با صدا و ترجمه‌ی فارسی</small></span></a>`;
const cover = b => `<span class="cov c${LIBRARY.indexOf(b) % 5}"><span class="ck">${KINDS[b.k]} · ${b.lv}</span>${img(b.e)}<b lang="en" dir="ltr">${esc(b.en)}</b></span>`;
const bookLink = b => { const m = libOf(b.id); return `<a class="book" href="#/lib/${b.id}">${cover(b)}<span class="bt">${esc(b.fa)}</span><small>${m.done ? 'تمام شد ✓' : m.at ? `${fa(Math.round((m.i + 1) / b.t.length * 100))}٪ شنیده‌ای` : mins(b.s || b.t.at(-1)[3])}</small></a>`; };

function library() {
  let kind = S.libK || 'story', lv = 'all', word = '';
  root.className = 'home lib';
  root.innerHTML = `<header class="libh"><a class="ic" href="#/" aria-label="صفحه‌ی اول">${LIBC.back}</a><h1>کتابخانه</h1><label class="find">${LIBC.find}<input type="search" id="fw" placeholder="جست‌وجو" aria-label="جست‌وجو در کتابخانه"></label></header>
    <div id="mine"></div>
    <div class="tabs" role="group" aria-label="نوع">${Object.keys(KINDS).map(k => `<button data-k="${k}"><b>${KINDS[k]}‌ها</b><span>${fa(LIBRARY.filter(b => b.k === k).length)} عنوان</span></button>`).join('')}</div>
    <div class="lvs" role="group" aria-label="سطح">${['all', ...LEVELS.map(l => l.id)].map(l => `<button class="chip" data-l="${l}">${l === 'all' ? 'همه' : l}</button>`).join('')}</div>
    <div class="shelf" id="shelf"></div>
    <footer>داستان‌ها بازنویسی قدم از آثار کلاسیکِ آزاد از حق نشر هستند و پادکست‌ها را قدم ساخته است. صداها با کامپیوتر ساخته شده‌اند.</footer>`;
  const had = LIBRARY.filter(b => libOf(b.id).at).sort((a, b) => libOf(b.id).at - libOf(a.id).at);
  if (had.length) $('#mine').innerHTML = `<h2 class="lh">کتاب‌های من</h2><div class="strip2">${had.map(bookLink).join('')}</div>`;
  const draw = () => {
    $$('[data-k]').forEach(b => b.setAttribute('aria-pressed', !word && b.dataset.k === kind)); $$('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lv));
    const list = LIBRARY.filter(b => (word ? `${b.en} ${b.fa}`.toLowerCase().includes(word) : b.k === kind) && (lv === 'all' || b.lv === lv)); // a search looks in both kinds
    $('#shelf').innerHTML = list.map(bookLink).join('') || '<p class="tip">چیزی پیدا نشد.</p>';
  };
  $$('[data-k]').forEach(b => { b.onclick = () => { kind = S.libK = b.dataset.k; word = $('#fw').value = ''; save(); draw(); }; });
  $$('[data-l]').forEach(b => { b.onclick = () => { lv = b.dataset.l; draw(); }; });
  $('#fw').oninput = e => { word = e.target.value.trim().toLowerCase(); draw(); };
  draw();
}

function reader(b) {
  const me = run, alive = () => me === run, T = b.t, last = T.length - 1, m = libOf(b.id), end = j => (j < last ? T[j + 1][3] : LA.duration || b.s || 1e9);
  const file = `library/audio/${b.a}.mp3`; let i = !m.done && m.i <= last && m.i || 0, loop = false, wait = null; // wait: a seek asked for before the clip can take it
  root.className = 'lesson reader';
  root.innerHTML = `<header class="bar"><a class="ic" href="#/lib" aria-label="کتابخانه">${LIBC.back}</a><button class="chip" id="tr" aria-pressed="${!S.noFa}">ترجمه‌ی فارسی</button></header>
    <div class="bh">${cover(b)}<div><h1 lang="en" dir="ltr">${esc(b.en)}</h1><p>${esc(b.fa)}</p><small>${esc(b.by)}</small></div></div>
    <p class="tip">روی هر کلمه بزن تا تلفظ و معنی‌اش بیاید. با ▶ کنار جمله، پخش از همان‌جا شروع می‌شود.</p>
    <div class="lines ${S.noFa ? 'nofa' : ''}">${T.map((t, j) => `<div class="ln ${t[0]}" data-i="${j}"><button class="lp1" aria-label="پخش از جمله‌ی ${fa(j + 1)}">${I.go}</button>${b.k === 'podcast' && t[0] ? `<span class="who" lang="en">${t[0] === 'W' ? 'Emma' : 'Jack'}</span>` : ''}<span class="le" lang="en" dir="ltr">${esc(t[1])}</span><span class="lf">${esc(t[2])}</span></div>`).join('')}</div>
    <div id="foot" class="play"><div id="yt" hidden><div class="lbar"><i></i></div><p><b>نوبت تو:</b> جمله را بلند بگو</p><div class="yb"><button class="chip" id="y1">${I.auto} دوباره بشنو</button><button class="chip" id="y2">${I.mic} ضبط کن</button><button class="chip" id="y3">بعدی</button></div></div>
      <div class="md"><button class="chip" id="rp" aria-pressed="${S.libP !== false}">مکث برای تکرار من</button><button class="chip" id="lo" aria-pressed="false">تکرار همین جمله</button></div><div class="pbar"><span id="pt"></span><input type="range" id="ps" min="0" max="1000" value="0" aria-label="جای پخش" dir="ltr"><span id="pd"></span></div>
      <div class="pc"><span class="sp"></span><button class="ic" id="pn" aria-label="جمله‌ی بعد">${LIBC.next}</button><button class="ring go" id="pp" aria-label="پخش">${I.go}</button><button class="ic" id="pv" aria-label="جمله‌ی قبل">${LIBC.prev}</button><button class="chip" id="ra"></button></div></div>`;
  const keep = () => { S.lib = S.lib || {}; S.lib[b.id] = {...libOf(b.id), i, at: Date.now()}; save(); };
  const mark = scroll => {
    $$('.ln').forEach((e, j) => { e.classList.toggle('now', j === i); if (j === i) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); });
    if (scroll) $(`.ln[data-i="${i}"]`).scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
  };
  const times = s => { const d = LA.duration || b.s || T[last][3]; $('#pt').textContent = clock(s); $('#pd').textContent = clock(d); if (document.activeElement !== $('#ps') || !LA.paused) $('#ps').value = s / d * 1000; };
  const seek = s => { if (LA.readyState) { LA.currentTime = s; wait = null; } else wait = s; times(s); };
  // After each line: silence long enough to say it, then the next line by itself.
  let stopAt = 0, turn = 0; const rep = () => S.libP !== false;
  const noTurn = () => { clearTimeout(turn); turn = 0; if ($('#yt')) $('#yt').hidden = true; }, unstop = () => { clearTimeout(stopAt); stopAt = 0; };
  const pauseTurn = () => { clearTimeout(turn); turn = -1; const e = $('#yt .lbar i'); if (e) { e.style.transition = 'none'; e.style.width = '0'; } }; // the countdown waits while a word or the gadget is open
  function yourTurn() {
    unstop(); LA.pause(); if (!alive()) return; if (loop) { seek(T[i][3]); return start(); }
    const ms = Math.max(3000, (end(i) - T[i][3]) / LA.playbackRate * 1500 + 1000), e = $('#yt .lbar i'); $('#yt').hidden = false; e.style.transition = 'none'; e.style.width = '100%'; e.offsetWidth; e.style.transition = `width ${ms}ms linear`; e.style.width = '0';
    const r = $('.ln.now').getBoundingClientRect(), low = $('#foot').getBoundingClientRect().top; if (r.bottom > low || r.top < 0) scrollBy({top: Math.min(r.top - 12, r.bottom - low + 6), behavior: 'smooth'}); // the panel must not cover the line
    clearTimeout(turn); turn = setTimeout(go, ms); icon();
  }
  const go = () => { if (!alive()) return; noTurn(); if (i >= last) LA.onended(); else jump(i + 1, true); };
  const line = slow => { const to = end(i) - .05; return playUrl(LA.src, {at: T[i][3], rate: slow ? SLOW : 1, tick: s => { if (s >= to) hush(); }}); };
  onWord = () => { unstop(); if (turn) pauseTurn(); };
  const start = () => { note(); noTurn(); unstop(); const p = LA.play(); if (p) p.catch(e => { if (alive() && e.name !== 'AbortError') note(e.name === 'NotAllowedError' ? 'برای پخش صدا اینجا بزن' : 'صدا بارگذاری نشد. اینترنت را چک کن و اینجا بزن', retry); }); };
  const retry = () => { const s = T[i][3]; if (LA.error) { whole = false; LA.src = file; speed(); } seek(s); start(); };
  const jump = (j, play) => { noTurn(); unstop(); i = Math.max(0, Math.min(last, j)); seek(T[i][3]); mark(true); keep(); if (play) start(); };
  const speed = () => { LA.defaultPlaybackRate = LA.playbackRate = S.libR || 1; $('#ra').textContent = `سرعت ${fa(String(S.libR || 1).replace('.', '٫'))}`; };
  const icon = () => { if (!alive()) return; $('#pp').innerHTML = LA.paused ? I.go : I.pause; $('#pp').setAttribute('aria-label', LA.paused ? 'پخش' : 'مکث'); };
  LA.onplay = LA.onpause = icon;
  LA.onloadedmetadata = () => { if (alive() && wait != null) seek(wait); };
  let whole = false; // second way: the file fetched in one piece
  LA.onerror = async () => {
    if (!alive() || !LA.getAttribute('src')) return;
    if (!whole) { whole = true; try { const r = await fetch(file); if (!r.ok) throw 0; const u = URL.createObjectURL(await r.blob()); if (!alive()) return; const s = T[i][3]; LA.src = u; speed(); seek(s); start(); return; } catch (x) { if (!alive()) return; } }
    note('صدا بارگذاری نشد. اینترنت را چک کن و اینجا بزن', retry);
  };
  LA.ontimeupdate = () => {
    if (!alive()) return; const s = LA.currentTime; times(s);
    if (wait != null || LA.paused) return;
    if ((loop || rep()) && !stopAt && s >= T[i][3] - .3 && end(i) - s < .6) stopAt = setTimeout(yourTurn, Math.max(0, (end(i) - .06 - s) / LA.playbackRate * 1000)); // timeupdate alone is too coarse
    if (stopAt) return;
    let j = last; while (j && T[j][3] > s + .05) j--;
    if (j !== i) { i = j; mark(true); keep(); }
  };
  LA.onended = () => { if (!alive()) return; if (stopAt || loop && !turn) return yourTurn(); i = 0; keep(); S.lib[b.id].done = true; did('out'); icon(); $('.reader .tip').textContent = 'تمام شد. آفرین! یک بار هم بدون ترجمه گوش کن.'; scrollTo({top: 0, behavior: 'smooth'}); seek(0); mark(false); };
  const open = u => { if (!alive()) return; LA.src = u; speed(); seek(T[i][3]); };
  if (window.NATIVE) { whole = true; wait = T[i][3]; LA.removeAttribute('src'); fetch(file).then(r => r.blob()).then(b => open(URL.createObjectURL(b))).catch(() => open(file)); } else open(file); // the Android app cannot answer range requests
  mark(i > 0);
  $$('.le').forEach(tappable); $$('.ln').forEach(e => { e.onclick = () => jump(+e.dataset.i, true); });
  $('#rp').onclick = () => { S.libP = !rep(); save(); $('#rp').setAttribute('aria-pressed', rep()); unstop(); if (!rep() && turn) go(); };
  $('#y1').onclick = () => jump(i, true); $('#y3').onclick = go; $('#y2').onclick = () => { pauseTurn(); sayLine(T[i][1], line, go); };
  $('#pp').onclick = () => { if (turn) go(); else if (LA.paused) { keep(); start(); } else { unstop(); LA.pause(); } };
  $('#pn').onclick = () => jump(i + 1, !LA.paused || !!turn); $('#pv').onclick = () => jump(i - 1, !LA.paused || !!turn);
  $('#lo').onclick = () => { loop = !loop; $('#lo').setAttribute('aria-pressed', loop); };
  $('#ra').onclick = () => { S.libR = rates[(rates.indexOf(S.libR || 1) + 1) % rates.length]; save(); speed(); };
  $('#tr').onclick = () => { S.noFa = !S.noFa; save(); $('#tr').setAttribute('aria-pressed', !S.noFa); $('.lines').classList.toggle('nofa', S.noFa); };
  $('#ps').oninput = e => { const s = e.target.value / 1000 * (LA.duration || b.s || 0); let j = last; while (j && T[j][3] > s) j--; i = j; seek(s); mark(true); keep(); };
}
