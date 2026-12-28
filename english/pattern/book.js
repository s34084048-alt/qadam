// The book of fine rules, shared by both apps. Data: book-data.js (tools/build_book.py).
// Book.show(el, topic id or '', api); api: {base, play(url, rate), read(text, slow), icon, prog, save, link(id), home, tap(el)}
const Book = (() => {
  const LVS = ['A1', 'A2', 'B1', 'B2', 'C1'], SLOWER = .7;
  const h = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const P = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // English inside Persian text: each run stays whole and left to right, with the sign before it (-ing, 's) and the ? after it
  const RUN = /(\u200e?[-+'’]?[A-Za-z][\w'’-]*(?:(?: ?[,.;:…] ?| ?[/=+→] ?| )\u200e?[-+'’]?[A-Za-z_][\w'’-]*)*[?!…]*)/;
  const text = t => String(t).split(RUN).map((x, k) => k % 2 ? `<bdi dir="ltr" lang="en">${h(x)}</bdi>` : h(x)).join('');
  const en = t => h(t).replace(/\*([^*]+)\*/g, '<mark>$1</mark>');
  const cell = t => /[آ-ی]/.test(t) ? `<td>${text(t)}</td>` : `<td lang="en" dir="ltr">${h(t)}</td>`;
  const order = BOOK.flatMap(c => c[2]), catOf = id => BOOK.find(c => c[2].includes(id));
  function fill(s, w) { const p = s.split('___').length > 2 ? w.split(' … ') : [w]; let k = 0; return s.replace(/___/g, () => { const x = p[k++]; return x === '–' || x === undefined ? '' : x; }); }
  const count = t => t.m.reduce((n, m) => n + m[2].length, 0) + t.x.length + t.q.length;
  const packs = {};
  function clips(api, t) { // all clips of a topic: sizes, then the sound files; first the normal ones, then the slow ones
    const n = count(t) * 2;
    return packs[t.a] = packs[t.a] || fetch(`${api.base}book/audio/${t.a}.bin`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => {
      const v = new DataView(b); let at = n * 4; return Array.from({length: n}, (_, k) => { const s = v.getUint32(k * 4, true); at += s; return URL.createObjectURL(new Blob([b.slice(at - s, at)], {type: 'audio/mpeg'})); });
    }).catch(() => { delete packs[t.a]; return null; });
  }
  const plain = s => s.replace(/\*/g, '').replace(/\([^)]*\)/g, '').replace(/^.*→/, '').replace(/[—=…]/g, ' ').trim();

  function index(el, api) {
    const S = api.prog, st = index.st = index.st || {lv: '', q: ''};
    el.innerHTML = `<div class="bk"><a class="bk-back" href="${api.home}">${api.icon.back}<span>برگشت</span></a>
      <h1>کتاب قاعده‌ها</h1><p class="bk-lead">${P(order.length)} قاعده در ${P(BOOK.length)} دسته‌ی جدا. هر قاعده ریز به ریز، با «چرا»، مثال و اشتباه‌های رایج فارسی‌زبان‌ها.</p>
      <input class="bk-find" type="search" placeholder="جست‌وجو: his، جمع، too، ago…" aria-label="جست‌وجو در قاعده‌ها" value="${h(st.q)}">
      <div class="bk-lv" role="group" aria-label="سطح">${['', ...LVS].map(l => `<button data-l="${l}" aria-pressed="${st.lv === l}">${l || 'همه'}</button>`).join('')}</div>
      <div class="bk-list"></div></div>`;
    const box = el.querySelector('.bk-list'), find = el.querySelector('.bk-find');
    const hit = (id, q) => { const t = TOPIC[id]; return [t.en, t.fa, t.r, ...t.m.flatMap(m => [m[0], ...m[2].map(e => e[0])]), ...t.t.flat()].join(' ').toLowerCase().includes(q); };
    const draw = () => {
      const q = st.q.trim().toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک');
      box.innerHTML = BOOK.map((c, k) => { const L = c[2].filter(id => (!st.lv || TOPIC[id].l === st.lv) && (!q || hit(id, q))); return L.length ? `<section class="bk-cat bk-c${k}"><h2>${h(c[0])}<small>${text(c[1])}</small></h2>${L.map(id => { const t = TOPIC[id], p = S[id]; return `<a href="${api.link(id)}"><span class="bk-l" lang="en">${t.l}</span><span class="bk-t"><b>${text(t.fa)}</b><small lang="en" dir="ltr">${h(t.en)}</small></span>${p ? `<span class="bk-s ${p[0] === p[1] ? 'full' : ''}" aria-label="${P(p[0])} درست از ${P(p[1])}">${P(p[0])}/${P(p[1])}</span>` : ''}</a>`; }).join('')}${q ? '' : `<a class="bk-mix" href="${api.link('mix-' + k)}"><span class="bk-t"><b>تمرین درهم</b><small>۱۰ سؤال از همه‌ی این دسته</small></span></a>${SETS.filter(x => c[2].includes(x[3][0])).map(x => `<a class="bk-mix" href="${api.link('mix-' + x[0])}"><span class="bk-t"><b>${text(x[1])}</b><small>${text(x[2])}</small></span></a>`).join('')}`}</section>` : ''; }).join('') || '<p class="bk-none">چیزی پیدا نشد. یک کلمه‌ی کوتاه‌تر بنویس.</p>';
    };
    find.oninput = () => { st.q = find.value; draw(); };
    el.querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { st.lv = b.dataset.l; el.querySelectorAll('[data-l]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }; });
    draw();
  }

  // Questions one after another; a missed one says why. end(right, all) records the result and returns the way on.
  function quiz(qb, list, play, end) {
    let right = 0;
    (function ask(i) {
      if (i === list.length) {
        const go = end(right, list.length) || '';
        qb.innerHTML = `<div class="bk-q"><p class="bk-res">${P(right)} درست از ${P(list.length)}</p><p>${right === list.length ? 'همه درست بود.' : 'توضیح سؤال‌های غلط را یک بار دیگر بخوان و دوباره امتحان کن.'}</p><div class="bk-bt"><button class="again">دوباره</button>${go}</div></div>`;
        qb.querySelector('.again').onclick = () => { right = 0; ask(0); }; return;
      }
      const [q, ok, bad, m, why] = list[i], opts = mix([ok, ...bad]), gap = '<span class="bk-gap"></span>';
      qb.innerHTML = `<div class="bk-q"><small>${P(i + 1)} از ${P(list.length)}</small><p class="bk-s1" lang="en" dir="ltr">${h(q.replace(/\s*\([^)]*[آ-ی][^)]*\)/, '')).replace(/___/g, gap)}</p><p class="bk-m">${text(m)}</p><div class="bk-o${opts.some(o => o.length > 11) ? ' long' : ''}" dir="ltr">${opts.map(o => `<button lang="en">${h(o)}</button>`).join('')}</div><div class="bk-a" role="status"></div></div>`;
      qb.querySelectorAll('.bk-o button').forEach(b => { b.onclick = () => {
        const good = b.textContent === ok; if (good) right++; qb.querySelectorAll('.bk-o button').forEach(x => { x.disabled = true; if (x.textContent === ok) x.classList.add('yes'); else if (x === b) x.classList.add('no'); });
        const parts = q.split('___').length > 2 ? ok.split(' … ') : [ok]; qb.querySelectorAll('.bk-gap').forEach((g, j) => { g.textContent = parts[j]; g.classList.add('in'); });
        qb.querySelector('.bk-a').innerHTML = `<p class="${good ? 'yes' : 'no'}"><b>${good ? 'درست.' : `جواب درست: ${text(ok)}.`}</b> ${text(why)}</p><div class="bk-bt"><button class="main">${i === list.length - 1 ? 'نتیجه' : 'سؤال بعدی'}</button></div>`;
        qb.querySelector('.bk-bt button').onclick = () => { ask(i + 1); qb.scrollIntoView({block: 'nearest'}); }; qb.querySelector('.bk-bt button').focus({preventScroll: true}); qb.querySelector('.bk-bt').scrollIntoView({block: 'nearest'}); play(i);
      }; });
    })(0);
  }
  // Sentences of the course in which this rule is at work: more examples, and questions made from them. api.corpus(level): [{en, fa, lv, play(slow)}]
  function more(box, id, api, slow) {
    if (!api.corpus || typeof Why === 'undefined') return; const t = TOPIC[id], top = LVS.indexOf(t.l) + 1; let all = null, used = new Set();
    const find = async () => {
      if (all) return; await Why.load(api.base); const C = await api.corpus(t.l); all = [];
      for (const s of mix(C)) { if (LVS.indexOf(s.lv) > top || s.en.length > 90) continue; const p = Why.of(s.en).find(p => p.known && p.id === id); if (p) all.push({s, p}); }
    };
    box.innerHTML = `<h2>باز هم تمرین</h2><p class="bk-lead">جمله‌هایی از خود دوره که همین قاعده در آن‌ها کار می‌کند.</p><div class="bk-bt"><button class="ex">مثال‌های بیشتر</button>${Why.canDrill(id) ? '<button class="dr">۱۰ سؤال تازه</button>' : ''}</div><div class="bk-out"></div>`;
    const out = box.querySelector('.bk-out'), none = () => { out.innerHTML = '<p class="bk-none">جمله‌ی دیگری برای این قاعده در این سطح پیدا نشد.</p>'; };
    box.querySelector('.ex').onclick = async e => {
      const b = e.currentTarget; b.disabled = true; await find(); b.disabled = false; if (!box.isConnected) return;
      let L = all.filter(x => !used.has(x.s.en)).slice(0, 8); if (!L.length) { used = new Set(); L = all.slice(0, 8); } if (!L.length) return none(); L.forEach(x => used.add(x.s.en));
      out.innerHTML = `<section class="bk-pt">${L.map(({s, p}, i) => `<div class="bk-ex"><button class="bk-p" data-m="${i}" aria-label="پخش">${api.icon.play}</button><div><b lang="en" dir="ltr">${h(s.en.slice(0, p.at))}<mark>${h(s.en.slice(p.at, p.end))}</mark>${h(s.en.slice(p.end))}</b><span>${text(s.fa)}</span><small class="bk-w">${text(p.text)}</small></div></div>`).join('')}</section>`;
      out.querySelectorAll('[data-m]').forEach(x => { x.onclick = () => L[+x.dataset.m].s.play(slow()); }); b.textContent = '۸ مثال دیگر'; if (api.tap) out.querySelectorAll('b[lang=en]').forEach(api.tap);
    };
    if (box.querySelector('.dr')) box.querySelector('.dr').onclick = async e => {
      const b = e.currentTarget; b.disabled = true; await find(); b.disabled = false; if (!box.isConnected) return;
      const L = []; for (const x of mix(all)) { const q = Why.drill(x.s.en, x.s.fa, id); if (q) L.push([q, x.s]); if (L.length === 10) break; } if (!L.length) return none();
      out.innerHTML = '<div></div>'; quiz(out.firstChild, L.map(x => x[0]), i => L[i][1].play(slow()), () => ''); out.scrollIntoView({block: 'start'});
    };
  }
  // Ten questions from all the rules of one part, in no order: which rule is it this time?
  // Drills on rules that are easily confused: [key, title, lead, topics]
  const SETS = [['if', 'کدام نوع شرطی؟', 'صفر، اول، دوم، سوم یا ترکیبی؟ از زمان فعل‌ها پیدا کن.', ['v-if', 'v-if0', 'v-if1', 'v-if2', 'v-if3', 'v-ifmix', 'v-unless']], ['modal', 'کدام مودال؟', 'توانستن، خواهش، توصیه، اجبار، احتمال یا گذشته؟', ['v-modal', 'v-can', 'v-ask', 'v-should', 'v-must', 'v-might', 'v-would', 'v-modalpast']]];
  function mixed(el, k, api) {
    const set = SETS.find(x => x[0] === k), c = set ? [set[1], '', set[3]] : BOOK[k], st = set ? {} : index.st || {}, top = st.lv ? LVS.indexOf(st.lv) : 9, qs = mix(c[2].filter(id => LVS.indexOf(TOPIC[id].l) <= top).flatMap(id => TOPIC[id].q.map((q, i) => ({q, id, i})))).slice(0, 10);
    el.innerHTML = `<div class="bk bk-c${set ? BOOK.findIndex(b => b[2].includes(c[2][0])) : k}"><a class="bk-back" href="${api.link('')}">${api.icon.back}<span>کتاب قاعده‌ها</span></a><h1>${set ? text(c[0]) : `تمرین درهم: ${text(c[0])}`}</h1><p class="bk-lead">${set ? text(set[2]) + ' ' : ''}${P(qs.length)} سؤال از همه‌ی قاعده‌های این دسته${st.lv ? ` تا سطح ${st.lv}` : ''}، بدون ترتیب.</p><div class="bk-quiz" style="margin-top:16px"></div></div>`;
    const play = async i => { const t = TOPIC[qs[i].id], u = await Promise.race([clips(api, t), new Promise(r => setTimeout(r, 6000))]); if (!el.isConnected) return; return u ? api.play(u[count(t) - t.q.length + qs[i].i]) : api.read(fill(qs[i].q[0], qs[i].q[1])); };
    quiz(el.querySelector('.bk-quiz'), qs.map(x => x.q), play, () => `<a class="main" href="${api.link('mix-' + k)}" data-new>۱۰ سؤال دیگر</a>`);
    el.onclick = e => { if (e.target.closest('[data-new]') && !e.defaultPrevented && el.isConnected && !el.closest('#wy')) { e.preventDefault(); mixed(el, k, api); } };
  }
  function topic(el, id, api) {
    const t = TOPIC[id], c = catOf(id), k = order.indexOf(id), next = order[k + 1], N = count(t); let slow = false, n = 0;
    const line = (e, cls = '') => { const i = n++; return `<div class="bk-ex ${cls}"><button class="bk-p" data-i="${i}" aria-label="پخش">${api.icon.play}</button><div><b lang="en" dir="ltr">${en(e[0])}</b>${e[1] ? `<span>${text(e[1])}</span>` : ''}</div></div>`; };
    const said = [...t.m.flatMap(m => m[2].map(e => plain(e[0]))), ...t.x.map(x => x[1]), ...t.q.map(q => fill(q[0], q[1]))];
    el.innerHTML = `<div class="bk bk-c${BOOK.indexOf(c)}"><a class="bk-back" href="${api.link('')}">${api.icon.back}<span>${h(c[0])}</span></a>
      <p class="bk-en" lang="en" dir="ltr">${h(t.en)}</p><h1><span>${text(t.fa)}</span><span class="bk-l" lang="en">${t.l}</span></h1>
      <p class="bk-rule">${text(t.r)}</p>
      ${t.t.length ? `<div class="bk-tw" tabindex="0" role="region" aria-label="جدول قاعده"><table><thead><tr>${t.h.map(x => `<th scope="col">${text(x)}</th>`).join('')}</tr></thead><tbody>${t.t.map(r => `<tr>${r.map(cell).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
      <button class="bk-slow" aria-pressed="false">${api.icon.slow || ''} مثال‌ها آهسته</button>
      <h2>نکته به نکته</h2>
      ${t.m.map((m, i) => `<section class="bk-pt"><h3><i>${P(i + 1)}</i><span>${text(m[0])}</span></h3><p>${text(m[1])}</p>${m[2].map(e => line(e)).join('')}</section>`).join('')}
      <h2>اشتباه‌های رایج</h2>
      ${t.x.map(x => { const i = n++; return `<div class="bk-bad"><p class="no"><s lang="en" dir="ltr">${en(x[0].replace(/\s*\([^)]*[آ-ی][^)]*\)/, ''))}</s>${(/\(([^)]*[آ-ی][^)]*)\)/.exec(x[0]) || [])[1] ? `<small>${text(/\(([^)]*[آ-ی][^)]*)\)/.exec(x[0])[1])}</small>` : ''}</p><p class="yes"><button class="bk-p" data-i="${i}" aria-label="پخش">${api.icon.play}</button><b lang="en" dir="ltr">${en(x[1])}</b></p><p class="why">${text(x[2])}</p></div>`; }).join('')}
      <h2>خودت را امتحان کن</h2><div class="bk-quiz"></div><div class="bk-more"></div></div>`;
    const base = n, play = async i => { const u = await Promise.race([clips(api, t), new Promise(r => setTimeout(r, 6000))]); if (!el.isConnected) return; return u ? api.play(u[i + (slow ? N : 0)]) : api.read(said[i], slow); };
    el.querySelector('.bk-slow').onclick = e => { slow = !slow; e.currentTarget.setAttribute('aria-pressed', slow); };
    el.querySelectorAll('.bk-p').forEach(b => { b.onclick = () => play(+b.dataset.i); });
    if (location.protocol !== 'file:') clips(api, t);
    quiz(el.querySelector('.bk-quiz'), t.q, i => play(base + i), (right, all) => {
      const old = api.prog[id]; if (!old || right / all >= old[0] / old[1]) { api.prog[id] = [right, all]; api.save(); }
      return next ? `<a class="main" href="${api.link(next)}">بعدی: ${text(TOPIC[next].fa)}</a>` : '';
    });
    more(el.querySelector('.bk-more'), id, api, () => slow);
    if (api.tap) el.querySelectorAll('.bk-ex b[lang=en]').forEach(api.tap);
  }
  // How the learner does in each part, for the profile: [name, topics finished, all topics, right, asked]
  const parts = prog => BOOK.map(c => { const d = c[2].map(i => prog[i]).filter(Boolean); return [c[0], d.length, c[2].length, d.reduce((n, p) => n + p[0], 0), d.reduce((n, p) => n + p[1], 0)]; });
  return {show: (el, id, api) => { el.onclick = null; const m = /^mix-(\w+)$/.exec(id); return TOPIC[id] ? topic(el, id, api) : m && (BOOK[m[1]] || SETS.some(x => x[0] === m[1])) ? mixed(el, BOOK[m[1]] ? +m[1] : m[1], api) : index(el, api); }, text, parts, order, next: prog => order.find(id => !prog[id] || prog[id][0] < prog[id][1])};
})();
