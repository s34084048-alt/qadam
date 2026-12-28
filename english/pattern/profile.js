// The learner's own page, shared by both apps. Everything stays on this device: no account, no server.
// api: {prof (saved object), save(), base, goals [[key, text]…], mins [n…], polite, stats [[number, label]…], days [{l, v}…] (14, minutes),
//       levels [[id, name, done, all]…], prog (the book's results), link(topic), back (html)}
const Profile = (() => {
  const h = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])), P = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const FACES = ['1f9d1', '1f981', '1f43c', '1f989', '1f42c', '1f431', '1f438', '1f984', '1f680', '1f33b', '1f3af', '1f4da'];
  const clean = s => String(s || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  const face = (api, a) => `<img src="${api.base}img/${FACES.includes(a) ? a : FACES[0]}.webp" alt="">`;
  const row = (t, sub, part) => `<div class="pf-r"><div><span>${t}</span><small>${sub}</small></div><div class="pf-t"><i style="width:${Math.round(part * 100)}%"></i></div></div>`;
  // The rule to look at next: the weakest one tried, else the first one of the level not tried yet
  function advice(prog, lv) {
    const tried = Book.order.filter(i => prog[i] && prog[i][0] < prog[i][1]).sort((a, b) => prog[a][0] / prog[a][1] - prog[b][0] / prog[b][1]);
    return tried[0] ? [tried[0], true] : [Book.order.find(i => !prog[i] && TOPIC[i].l === lv) || Book.order.find(i => !prog[i]), false];
  }
  function show(el, api, edit) {
    const p = api.prof, you = (a, b) => (api.polite ? b : a), goal = api.goals.find(g => g[0] === p.goal), parts = Book.parts(api.prog), [adv, weak] = advice(api.prog, api.lv), top = Math.max(1, ...api.days.map(d => d.v)), named = !!p.name;
    if (!edit) {
      el.innerHTML = `${api.back || ''}<section class="pf-card"><div class="pf-top"><span class="pf-av">${face(api, p.face)}</span><div><h1>${named ? h(p.name) : 'پروفایل من'}</h1><p>سطح ${api.lv}${goal ? ` · ${goal[1]}` : ''}${p.mins ? ` · ${P(p.mins)} دقیقه در روز` : ''}</p></div></div><button class="pf-b${named ? '' : ' main'}" id="pfe">${named ? 'ویرایش پروفایل' : you('پروفایلت را بساز', 'پروفایل‌تان را بسازید')}</button></section>
        <section class="pf-card"><div class="pf-k">${api.stats.map(s => `<div><b>${P(s[0])}</b><small>${s[1]}</small></div>`).join('')}</div></section>
        <section class="pf-card"><h2>دقیقه‌ی مطالعه، دو هفته‌ی اخیر</h2><div class="pf-d">${api.days.map(d => `<div class="${d.v ? '' : 'z'}" title="${P(d.v)} دقیقه"><i style="height:${d.v / top * 66}px"></i><small>${P(d.l)}</small></div>`).join('')}</div></section>
        <section class="pf-card"><h2>سطح‌ها</h2>${api.levels.map(l => row(`<bdi lang="en">${l[0]}</bdi> ${l[1]}`, `${P(l[2])} از ${P(l[3])} درس`, l[3] ? l[2] / l[3] : 0)).join('')}</section>
        <section class="pf-card"><h2>قاعده‌ها: کجا قوی و کجا ضعیف؟</h2>${parts.map(x => row(h(x[0]), x[4] ? `${P(x[1])} از ${P(x[2])} قاعده · ${P(Math.round(x[3] / x[4] * 100))}٪ درست` : `${P(x[2])} قاعده، هنوز شروع نشده`, x[4] ? x[1] / x[2] * x[3] / x[4] : 0)).join('')}
          ${adv ? `<p class="pf-n">${weak ? you('این قاعده را دوباره ببین؛ همه‌ی سؤال‌هایش درست نبود:', 'این قاعده را دوباره ببینید؛ همه‌ی سؤال‌هایش درست نبود:') : 'قاعده‌ی پیشنهادی بعدی:'}</p><a class="pf-b main" href="${api.link(adv)}">${Book.text(TOPIC[adv].fa)}</a>` : ''}</section>
        <p class="pf-n">پروفایل فقط روی همین دستگاه ذخیره می‌شود و برای کسی فرستاده نمی‌شود.</p>`;
      el.querySelector('#pfe').onclick = () => show(el, api, true); return;
    }
    const d = {face: p.face || FACES[0], goal: p.goal || '', mins: p.mins || api.mins[1]}, group = (id, list) => `<div class="pf-ch" id="${id}" role="group">${list.map(x => `<button data-v="${x[0]}" aria-pressed="${String(d[id]) === String(x[0])}">${x[1]}</button>`).join('')}</div>`;
    el.innerHTML = `<section class="pf-card"><h2>${you('پروفایل تو', 'پروفایل شما')}</h2><label for="pfn">${you('اسمت یا یک اسم دلخواه', 'نام یا یک نام دلخواه')}</label><input type="text" id="pfn" maxlength="24" autocomplete="off" value="${h(p.name || '')}">
      <span class="pf-l">تصویر</span><div class="pf-av2" role="group" aria-label="تصویر">${FACES.map((f, i) => `<button data-f="${f}" aria-label="تصویر ${P(i + 1)}" aria-pressed="${f === d.face}">${face(api, f)}</button>`).join('')}</div>
      <span class="pf-l">${you('برای چه انگلیسی یاد می‌گیری؟', 'هدف شما از یادگیری')}</span>${group('goal', api.goals)}
      <span class="pf-l">هدف روزانه</span>${group('mins', api.mins.map(m => [m, `${P(m)} دقیقه`]))}
      <button class="pf-b main" id="pfs">ذخیره</button><button class="pf-b" id="pfx">انصراف</button></section>`;
    const press = (g, b) => g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    el.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { d.face = b.dataset.f; press(b.parentNode, b); }; });
    el.querySelectorAll('.pf-ch').forEach(g => g.querySelectorAll('button').forEach(b => { b.onclick = () => { d[g.id] = g.id === 'mins' ? +b.dataset.v : b.dataset.v; press(g, b); }; }));
    el.querySelector('#pfs').onclick = () => { Object.assign(p, d, {name: clean(el.querySelector('#pfn').value)}); api.save(); show(el, api); scrollTo(0, 0); }; el.querySelector('#pfx').onclick = () => show(el, api);
  }
  return {show, face, clean, FACES};
})();
