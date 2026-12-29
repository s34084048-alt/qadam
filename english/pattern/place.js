// Placement test, settings (daily reminder, text size, time limit) and the about / privacy page.
const GRADED = { // sentence with a gap, right, wrong, wrong. A1 needs none: whoever fails A2 starts there or at A1.
  A2: ['She ___ to Turkey last year.|went|goes|has gone', 'There ___ any milk in the fridge.|isn\'t|aren\'t|don\'t', 'My brother is ___ than me.|taller|more tall|tallest', 'I ___ dinner when you called.|was cooking|am cooking|cook', 'You ___ smoke here. It\'s not allowed.|can\'t|don\'t|aren\'t', 'He ___ like coffee.|doesn\'t|don\'t|isn\'t', 'We\'re going ___ a film tonight.|to watch|watching|watch', 'How ___ money do you have?|much|many|long'],
  B1: ['I ___ here since 2019.|have lived|live|am living', 'If it rains, we ___ at home.|will stay|stayed|would stay', 'This bridge ___ in 1950.|was built|built|has built', 'She asked me where I ___.|lived|do live|did live', 'I\'m not used ___ early.|to getting up|to get up|get up', 'He\'s the man ___ helped us.|who|which|whose', 'You ___ tell him. It\'s a secret!|mustn\'t|don\'t have to|needn\'t', 'I enjoy ___ new people.|meeting|to meet|meet'],
  B2: ['If I ___ you, I would accept.|were|am|had been', 'By the time we arrived, the film ___.|had started|has started|was starting', 'You should ___ me. I could have helped.|have told|told|had told', '___ the rain, they kept playing.|Despite|Although|However', 'I had my car ___ yesterday.|repaired|repair|to repair', 'He denied ___ the window.|breaking|to break|broke', 'I wish I ___ more time last week.|had had|have|would have', 'The report must ___ by Monday.|be finished|finish|have finish'],
  C1: ['Not until I got home ___ that I had lost my keys.|did I realise|I realised|I did realise', 'It\'s essential that he ___ on time.|be|is being|will be', '___ I known, I would have come.|Had|If|Should', 'She\'s ___ to win; nobody else is close.|bound|about time|likely that', 'He spoke as though he ___ everything.|knew|knows it|has know', 'The plan fell ___ at the last minute.|through|over with|behind', '___ finished the work, she went out.|Having|Being|Had', 'Hardly ___ sat down when the phone rang.|had I|I had|did I']
};
const placeCard = () => (S.placed || Object.keys(S.done).length ? '' : `<a class="tool wide" href="#/level"><span class="tmic">${LIBC.find}</span><span><b>نمی‌دانی از کجا شروع کنی؟</b><small>تست تعیین سطح، حدود ۵ تا ۱۰ دقیقه</small></span></a>`);
function levelTest() {
  root.className = 'lesson';
  root.innerHTML = `<header class="bar"><a class="ic" href="#/" aria-label="بستن">${I.x}</a></header><h1 class="step">تست تعیین سطح</h1><div class="card intro"><p>هر مرحله ۱۰ سؤال دارد: گرامر، کلمه و شنیدن. اگر خوب جواب بدهی، مرحله‌ی سخت‌تر می‌آید.</p><p>اگر جوابی را نمی‌دانی، «نمی‌دانم» را بزن و حدس نزن. نتیجه دقیق‌تر می‌شود.</p><p class="tip">این تست راهنمای شروع است، نه مدرک رسمی. همه‌ی سطح‌ها همیشه باز هستند.</p></div><div id="foot"><button class="btn main" id="go">شروع</button></div>`;
  const me = run; $('#go').onclick = () => { if (me === run) sitLevel(); };
}
async function sitLevel() {
  const me = ++run, alive = () => me === run, order = ['A2', 'B1', 'B2', 'C1'], log = []; let got = 'C1';
  for (let s = 0; s < order.length; s++) {
    const lv = order[s], ws = mix(THEMES.filter(t => t.lv === lv)).slice(0, 2).map(t => [t, mix([...t.w.keys()])[0]]), fs = mix(FRAMES.filter(f => f.lv === lv)).slice(0, 3);
    const qs = mix([...mix(GRADED[lv]).slice(0, 5).map(x => { const [q, ...o] = x.split('|'); return {q, right: o[0], o: mix(o), en: 1}; }),
      ...ws.map(([t, k]) => ({q: t.w[k][0], word: 1, right: t.w[k][1], o: mix([t.w[k][1], ...mix(t.w.filter((_, j) => j !== k).map(w => w[1]).filter(m => m !== t.w[k][1])).slice(0, 2)])})),
      ...fs.map(f => { const i = some(f), r = mean(f, i), o = [...new Set(mix(f.s.map((_, j) => j)).map(j => mean(f, j)).filter(m => m !== r))].slice(0, 2); return {f, i, right: r, o: mix([r, ...o])}; })]);
    let ok = 0;
    for (let n = 0; n < qs.length; n++) {
      const x = qs[n]; shell(`سؤال ${fa(n + 1)} از ۱۰`, s, order.length); inStep(n / 10);
      await new Promise(next => {
        $('#body').innerHTML = `<div class="card ask">${x.f ? `<button class="ring go" id="hr" aria-label="دوباره بشنو">${I.play}</button><p class="tip">چه شنیدی؟</p>` : `<p class="rail sm" lang="en" dir="ltr">${esc(x.q).replace('___', '<span class="slot empty"><span class="sr">جای خالی</span></span>')}</p>${x.word ? '<p class="tip">این کلمه یعنی چه؟</p>' : ''}`}</div>
          <div class="opts one gap">${x.o.map((o, k) => `<button class="piece ${x.en ? '' : 'fa'}" data-k="${k}" ${x.en ? 'lang="en" dir="ltr"' : ''}>${esc(o)}</button>`).join('')}</div>`;
        foot('<button class="btn" id="no">نمی‌دانم</button>'); if (x.f) { $('#hr').onclick = () => clip(x.f, x.i); clip(x.f, x.i); }
        $$('.opts .piece').forEach(b => { b.onclick = () => { ok += x.o[+b.dataset.k] === x.right; hush(); next(); }; }); $('#no').onclick = () => { hush(); next(); };
      });
      if (!alive()) return;
    }
    log.push([lv, ok]); if (ok < 7) { got = lv === 'A2' && ok < 4 ? 'A1' : lv; break; }
  }
  S.lv = got; S.placed = got; save(); const L = LEVELS.find(l => l.id === got);
  root.innerHTML = `<div class="end"><h1>از <span lang="en">${got}</span> شروع کن</h1><p>سطح «${L.fa}» برای تو نه خیلی آسان است و نه خیلی سخت.</p><div class="card lvr">${log.map(([l, n]) => `<div class="bar3"><span lang="en">${l}</span><i><b style="width:${n * 10}%"></b></i><span>${fa(n)} از ۱۰</span></div>`).join('')}</div><p class="tip">اگر چند درس اول آسان بود، یک سطح بالاتر برو.</p><a class="btn main" href="#/">شروع ${got}</a><button class="btn" id="ag">تست دوباره</button></div>`; $('#ag').onclick = levelTest;
}

/* ---------- settings ---------- */
const canRemind = () => !!(window.NATIVE && NATIVE.remind);
function settings() {
  root.className = 'home lib'; const on = canRemind() ? NATIVE.reminder() : '', at = on || S.remAt || '19:00', ic = LIBC.back;
  const link = (h, t) => `<a class="row" href="#/${h}"><span class="rtxt">${t}</span></a>`;
  root.innerHTML = `${pageHead('تنظیم‌ها')}<section class="card set1"><h2>یادآور روزانه</h2><p class="tip">${canRemind() ? 'هر روز در این ساعت یک اعلان «وقت تمرین» می‌آید.' : 'مرورگر نمی‌تواند هر روز اعلان بفرستد. یادآور را به تقویم گوشی اضافه کن.'}</p>
      <div class="pair"><input type="time" id="rt" value="${at}" aria-label="ساعت یادآور"><button class="btn main" id="ro">${canRemind() ? (on ? 'ذخیره‌ی ساعت' : 'روشن کن') : 'افزودن به تقویم'}</button></div>${on ? '<button class="btn" id="rf">خاموش کن</button>' : ''}<p class="msg" role="status"></p></section>
    <section class="card set1"><h2>نمایش و زمان</h2><div class="set"><button class="chip" data-set="big" aria-pressed="${!!S.big}">نوشته‌ی بزرگ</button><button class="chip" data-set="calm" aria-pressed="${!!S.calm}">بدون محدودیت زمان</button>${window.NATIVE ? '' : `<button class="chip" data-set="full" aria-pressed="${!!S.full}">دانلود همه‌ی صدای درس</button>`}</div>${window.NATIVE ? '' : '<p class="tip">خاموش: فقط صدایی که لازم است دانلود می‌شود و اینترنت کم‌تری می‌برد. روشن: درسی که باز می‌کنی بعداً بی‌اینترنت هم صدا دارد.</p>'}</section>
    ${backupCard()}
    <section class="unit">${link('me', 'پروفایل من')}${link('level', 'تست تعیین سطح')}${link('check', 'صدا یا میکروفون کار نمی‌کند؟')}${link('about', 'درباره‌ی برنامه و حریم خصوصی')}</section>`;
  backupWire(); $$('[data-set]').forEach(b => { b.onclick = () => { const k = b.dataset.set; S[k] = !S[k]; save(); b.setAttribute('aria-pressed', S[k]); size(); }; });
  $('#ro').onclick = () => {
    const [h, m] = $('#rt').value.split(':').map(Number); if (!(h >= 0)) return; S.remAt = $('#rt').value; save();
    if (canRemind()) { NATIVE.remind(h, m); window.__reminder = ok => { if (location.hash !== '#/settings') return; if (ok) { settings(); $('.msg').textContent = `یادآور هر روز ساعت ${fa(S.remAt)} روشن است.`; } else $('.msg').textContent = 'اجازه‌ی اعلان داده نشد. از تنظیمات گوشی، برنامه‌ها، قدم الگو، اعلان‌ها را روشن کن.'; }; return; }
    const p = n => String(n).padStart(2, '0'), d = new Date(), day = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(h)}${p(m)}00`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Qadam Olgoo//FA', 'BEGIN:VEVENT', 'UID:olgoo-daily', `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${day}`, 'DURATION:PT15M', 'RRULE:FREQ=DAILY', 'SUMMARY:وقت تمرین انگلیسی', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:وقت تمرین انگلیسی', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], {type: 'text/calendar'})); a.download = 'olgoo.ics'; a.click(); $('.msg').textContent = 'فایل تقویم دانلود شد. بازش کن و «افزودن» را بزن.';
  };
  if ($('#rf')) $('#rf').onclick = () => { NATIVE.remindOff(); settings(); };
}
function about() {
  const app = !!window.NATIVE, own = app; root.className = 'home lib'; const n = (a, t) => `${fa(a.toLocaleString('en-US').replace(',', '٬'))} ${t}`;
  root.innerHTML = `${pageHead('درباره‌ی قدم الگو', 'settings')}<section class="card text"><p>قدم الگو انگلیسی را با قالب یاد می‌دهد: بخشی از جمله ثابت می‌ماند و یک قطعه عوض می‌شود. از A1 تا C1.</p>
      <ul><li>${n(FRAMES.reduce((s, f) => s + f.s.length, 0), 'جمله در')} ${fa(FRAMES.length)} قالب</li><li>${fa(GRAMMAR.length)} ساختار گرامری و ${fa(Book.order.length)} قاعده در کتاب قاعده‌ها</li><li>${n(THEMES.length * 12, 'کلمه در بخش واژگان')}</li><li>${n(REAL.length * 10, 'جمله‌ی انگلیسی واقعی')} و ${fa(REAL.length)} مکالمه‌ی پازلی</li><li>${fa(READS.length)} متن خواندنی و ${fa(LIBRARY.length)} داستان و پادکست</li></ul><p class="tip">نسخه‌ی ۱٫۸٫۱</p></section>
    <h2 class="rvh">حریم خصوصی</h2><section class="card text"><ul>
      <li><b>حساب کاربری نداریم</b> و شماره یا ایمیل نمی‌پرسیم. نام، تصویر و هدف در «پروفایل» دلخواه است و فقط روی همین دستگاه می‌ماند. تبلیغ و ردیاب هم نداریم.</li>
      <li><b>پیشرفت و نوشته‌هایت</b> فقط روی همین دستگاه ذخیره می‌شود. اگر برنامه یا داده‌هایش را پاک کنی، از بین می‌رود.${app ? ' اگر پشتیبان‌گیری گوشی روشن باشد، ممکن است در پشتیبان خود گوشی هم بماند.' : ''}</li>
      <li><b>میکروفون</b> فقط وقتی دکمه‌اش را می‌زنی یا گفت‌وگو را شروع می‌کنی روشن می‌شود. صدای ضبط‌شده روی دستگاه می‌ماند و با بستن صفحه پاک می‌شود.</li>
      <li>${own ? '<b>نمره‌ی تلفظ</b> روی خود گوشی حساب می‌شود. در گفت‌وگوی آزاد با اِما و جک، اگر گوشی سرویس گفتار داشته باشد (معمولاً گوگل) همان سرویس صدایت را به متن تبدیل می‌کند و ممکن است آن را به سرورش بفرستد. خود این برنامه اجازه‌ی اینترنت ندارد.' : '<b>نمره‌ی تلفظ:</b> برای تبدیل صدا به متن، مرورگر ممکن است صدایت را به سرویس خودش (گوگل یا اپل) بفرستد.'}</li>
      ${app ? '' : '<li><b>گفت‌وگو:</b> اگر حالت هوشمند روشن باشد، متن حرف‌هایت برای ساختن جواب به سرویس Claude فرستاده می‌شود. اطلاعات شخصی نگو.</li><li>سرور سایت مثل هر سایتی نشانی اینترنتی (IP) بازدیدها را می‌بیند.</li>'}</ul>
      <button class="btn" id="wipe">پاک کردن پیشرفت من</button><p class="msg" role="status"></p></section>
    <h2 class="rvh">منبع‌ها و مجوزها</h2><section class="card text"><ul dir="auto"><li>متن درس‌ها برای همین برنامه نوشته شده است.</li><li>صداها با کامپیوتر ساخته شده‌اند: Kokoro (Apache 2.0)</li><li>تصویر کلمه‌ها: Microsoft Fluent Emoji (MIT)؛ عکس‌ها: مالکیت عمومی یا CC0 از Wikimedia Commons</li><li>خط‌ها: Vazirmatn و Manrope (OFL)</li>${own ? '<li>تشخیص گفتار: Vosk (Apache 2.0)</li>' : ''}</ul></section>`;
  let sure = false; $('#wipe').onclick = e => { if (!sure) { sure = true; e.currentTarget.textContent = 'مطمئنی؟ برای پاک شدن دوباره بزن'; return; } try { localStorage.removeItem(KEY); } catch (x) { /* nothing stored */ } S = {lv: 'A1', done: {}, box: {}, slow: false}; size(); e.currentTarget.disabled = true; $('.msg').textContent = 'همه‌ی پیشرفت پاک شد.'; };
}
