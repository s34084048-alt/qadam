// "Sound does not work": tries every way of playing and recording on this very phone and says which one fails.
const checkCard = () => `<a class="tool" href="#/check"><span class="tmic r">${I.play}</span><span><b>صدا یا میکروفون کار نمی‌کند؟</b><small>در نیم دقیقه مشکل گوشی‌ات را پیدا کن</small></span></a>`;
function inAppNote() { // browsers inside Telegram, Instagram ... block the microphone and often the sound
  if (!Speech.inApp) return '';
  const to = /Android/.test(navigator.userAgent) ? `<a class="btn main" href="intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end">باز کردن در Chrome</a>` : '';
  return `<div class="card warn"><p><b>این صفحه داخل یک برنامه‌ی دیگر باز شده است.</b> اینجا میکروفون و گاهی صدا کار نمی‌کند. لینک را در Chrome یا Safari باز کن.</p>${to}<button class="btn" id="cl">کپی لینک</button></div>`;
}
async function copyText(t, btn) { try { await navigator.clipboard.writeText(t); btn.textContent = 'کپی شد'; } catch (x) { prompt('کپی کن:', t); } }
function check() {
  const me = run, alive = () => me === run, log = [`UA ${navigator.userAgent}`, `app ${Speech.inApp ? 'in-app' : 'browser'} https ${isSecureContext} sw ${!!(navigator.serviceWorker && navigator.serviceWorker.controller)} net ${navigator.onLine} ses ${navigator.audioSession ? navigator.audioSession.type : '-'}`];
  root.className = 'home lib';
  root.innerHTML = `<header class="libh"><a class="ic" href="#/" aria-label="صفحه‌ی اول">${LIBC.back}</a><h1>آزمایش صدا و میکروفون</h1></header>${inAppNote()}
    <div class="card intro"><p>صدای گوشی را بلند کن و حالت بی‌صدا را خاموش کن. بعد دکمه را بزن.</p></div><button class="btn main" id="c1">۱. آزمایش صدا</button><div class="cks" id="r1" role="status"></div>
    <button class="btn main" id="c2">۲. آزمایش میکروفون</button><div class="cks" id="r2" role="status"></div>
    <h2 class="rvh">گزارش</h2><pre id="rp" dir="ltr"></pre><button class="btn" id="cp">کپی گزارش</button><p class="tip">اگر مشکل ماند، از این صفحه عکس بگیر یا گزارش را بفرست. نام یا صدایت در آن نیست.</p>`;
  const report = t => { if (t) log.push(t); if (alive()) $('#rp').textContent = log.join('\n'); }; report();
  const row = (box, ok, t) => { if (alive()) $(box).insertAdjacentHTML('beforeend', `<p><span class="mk ${ok ? 'y' : 'n'}">${ok ? I.ok : I.x}</span>${t}</p>`); };
  const within = (p, ms) => Promise.race([p, new Promise((y, n) => setTimeout(() => n(Error('timeout')), ms))]);
  if ($('#cl')) $('#cl').onclick = e => copyText(location.href.split('#')[0], e.currentTarget);
  $('#cp').onclick = e => copyText(log.join('\n'), e.currentTarget);
  $('#c1').onclick = async e => {
    const b = e.currentTarget; b.disabled = true; $('#r1').innerHTML = ''; hush(); const src = `audio/${BY['A1-1-1'].s[0][3]}.mp3`, a = new Audio(src); let el = false, web = false;
    const first = a.play(); wakeCtx(); // both inside the tap
    try { await within(first, 6000); await wait(700); el = a.currentTime > 0; report(`element ${el ? 'ok' : 'stuck'} t=${a.currentTime.toFixed(2)}`); } catch (x) { report(`element ${x.name} ${x.message} code=${a.error ? a.error.code : '-'}`); }
    row('#r1', el, el ? 'پخش معمولی کار می‌کند' : 'پخش معمولی کار نکرد'); await wait(900); a.pause();
    const t0 = Date.now(); let buf = null;
    try { const r = await within(fetch(src + '?c=' + t0), 9000); buf = await r.arrayBuffer(); report(`file ${r.status} ${r.headers.get('content-type')} ${buf.byteLength}b ${Date.now() - t0}ms`); row('#r1', r.ok, r.ok ? `فایل صدا رسید (${fa(((Date.now() - t0) / 1000).toFixed(1).replace('.', '٫'))} ثانیه)` : 'فایل صدا نرسید'); }
    catch (x) { report(`file ${x.name} ${x.message}`); row('#r1', false, 'فایل صدا نرسید. اینترنت یا فیلترشکن را عوض کن.'); }
    if (buf) { try { await within(webPlay(buf), 6000); web = true; report(`webaudio ok ${CTX.state} ${CTX.sampleRate}`); } catch (x) { report(`webaudio ${x.name || x} ${x.message || ''} ${CTX ? CTX.state : 'none'}`); } row('#r1', web, web ? 'پخش دوم کار می‌کند' : 'پخش دوم کار نکرد'); }
    if (!alive()) return; b.disabled = false; b.textContent = '۱. دوباره آزمایش صدا';
    $('#r1').insertAdjacentHTML('beforeend', '<div class="ask2"><b>جمله را شنیدی؟</b><button class="chip" data-h="1">بله</button><button class="chip" data-h="0">نه</button></div>');
    $$('[data-h]').forEach(k => { k.onclick = () => { const y = k.dataset.h === '1'; report(`heard ${y ? 'yes' : 'no'}`); $('.ask2').innerHTML = y ? 'صدا سالم است.' : el || web ? 'مرورگر صدا را پخش کرد ولی شنیده نشد: بلندی صدای «رسانه»، حالت بی‌صدا و اتصال بلوتوث را چک کن.' : 'مرورگر اجازه‌ی پخش نداد. لینک را در Chrome یا Safari باز کن.'; }; });
  };
  $('#c2').onclick = async e => {
    const b = e.currentTarget; b.disabled = true; $('#r2').innerHTML = '<p class="now">حرف بزن: One, two, three…</p>'; hush(); report(`can rec ${Speech.canRecord} sr ${Speech.can}`);
    if (!Speech.canRecord) { row('#r2', false, 'این مرورگر ضبط صدا ندارد'); b.disabled = false; return; }
    const p = Speech.record((s, l) => { if (alive() && $('#r2 .now')) $('#r2 .now').style.setProperty('--l', l); if (s > 4) Speech.stop(); }), r = await p; if (!alive()) return; if ($('#r2 .now')) $('#r2 .now').remove();
    report(r.error ? `record ${r.error} ${r.code || ''}` : `record ok ${r.secs.toFixed(1)}s silent=${!!r.silent}`);
    row('#r2', !r.error && !r.silent, r.error === 'denied' ? 'اجازه‌ی میکروفون بسته است: قفل کنار آدرس، بعد Microphone، بعد Allow' : r.error ? 'میکروفون باز نشد' : r.silent ? 'میکروفون باز شد ولی صدایی نیامد' : 'ضبط صدا کار می‌کند. صدایت پخش می‌شود…');
    if (!r.error) { await playUrl(r.url); URL.revokeObjectURL(r.url); } if (!alive()) return;
    if (!Speech.can) row('#r2', false, 'این مرورگر تشخیص گفتار ندارد. نمره نمی‌دهد، ولی ضبط و گفت‌وگو کار می‌کند.');
    else { $('#r2').insertAdjacentHTML('beforeend', '<button class="btn" id="c3">۳. آزمایش تشخیص گفتار: بزن و بگو Good morning</button>'); $('#c3').onclick = async () => { $('#c3').disabled = true; const s = await Speech.listen(null, {target: 'Good morning'}); if (!alive()) return; $('#c3').remove(); report(s.alts ? `speech ok "${s.alts[0]}"` : `speech ${s.error} ${s.code || ''}`); row('#r2', !!s.alts, s.alts ? `شنیدم: <span lang="en" dir="ltr">${esc(s.alts[0])}</span>` : 'تشخیص گفتار جواب نداد. نمره نمی‌آید، ولی ضبط و گفت‌وگو کار می‌کند.'); }; }
    b.disabled = false;
  };
}
