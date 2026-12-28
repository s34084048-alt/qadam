// Tap a word: its sound, its pronunciation in Persian letters and its meaning. MEAN and MORE: words.js, made by tools/build_words.py.
const cleanWord = w => w.toLowerCase().replace(/[’`]/g, "'").replace(/^[^a-z0-9éè]+|[^a-z0-9éè]+$/g, '');
function bases(w) { // the same steps as tools/lemma.py
  const out = [w], add = x => out.push(x); if (/('s|s')$/.test(w)) { w = w.slice(0, -2); add(w); }
  if (/ies$/.test(w)) add(w.slice(0, -3) + 'y'); if (/[^s]s$/.test(w)) add(w.slice(0, -1)); if (/es$/.test(w)) add(w.slice(0, -2));
  if (/(ied|ier|ily)$/.test(w)) add(w.slice(0, -3) + 'y'); if (/iest$/.test(w)) add(w.slice(0, -4) + 'y');
  for (const e of ['ed', 'ing', 'er', 'est', 'ly']) if (w.endsWith(e) && w.length > e.length + 2) { const s = w.slice(0, -e.length); add(s); if (e !== 'ly') add(s + 'e'); if (s.length > 2 && s.slice(-1)[0] === s.slice(-2)[0]) add(s.slice(0, -1)); }
  return out;
}
function lookUp(raw) { const w = cleanWord(raw), b = bases(w).find(x => MEAN[x]), a = WORDS[w], m = MORE[w]; return {w, fa: b ? MEAN[b] : '', pr: a ? a[1] : m ? m[1] : '', src: a ? `audio/${a[0]}.mp3` : '', pack: a ? null : m}; }
// The word el stands for. A piece with no sound of its own ("'m", coloured by itself in the structures) stands for the whole word ("I'm").
function wordIn(el) {
  const known = y => y.src || y.pack, x = lookUp(el.textContent), box = el.closest('[lang="en"]'); if (known(x) || !box) return x;
  const r = document.createRange(); r.setStart(box, 0); r.setEndBefore(el);
  const m = /[A-Za-z]+['’]?$/.exec(r.toString()), y = m && lookUp(m[0] + el.textContent); return y && known(y) ? y : x;
}
const wordSound = async x => { if (x.src) return playUrl(x.src); const u = x.pack && await Promise.race([unpack(x.pack[0], x.pack[3], 'library/audio/'), wait(6000)]); return u ? playUrl(u[x.pack[2]]) : read(x.w); };
// Makes every English word inside el tappable, whatever markup it sits in.
function tappable(el) {
  const it = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), all = []; while (it.nextNode()) all.push(it.currentNode);
  for (const n of all) {
    if (!/[A-Za-z]/.test(n.data) || n.parentNode.closest('.w,input,button')) continue;
    const f = document.createDocumentFragment();
    n.data.split(/([A-Za-zÀ-ÿ0-9]+(?:['’-][A-Za-zÀ-ÿ]+)*)/).forEach((t, i) => { if (i % 2 && /[A-Za-z]/.test(t)) { const s = document.createElement('span'); s.className = 'w'; s.setAttribute('role', 'button'); s.tabIndex = 0; s.textContent = t; f.append(s); } else if (t) f.append(t); });
    n.replaceWith(f);
  }
}
let onWord = null; // set by a page that has something running (the reader's countdown)
// Where a word stands in its sentence: [sentence, start, length]
function spotOf(el) {
  let box = el.closest('[lang="en"]'); if (!box || box.querySelector('.slot.empty')) return null; while (box.parentElement.closest('[lang="en"]')) box = box.parentElement.closest('[lang="en"]');
  const r = document.createRange(); r.setStart(box, 0); r.setEndBefore(el); let at = r.toString().length, n = el.textContent.length; const t = box.textContent, m = /^['’][a-z]+/.exec(t.slice(at + n)); if (m) n += m[0].length; return /\s/.test(t.trim()) ? [t, at, n] : null;
}
function closeWord() { const p = $('#wd'); if (p) p.remove(); $$('.w.open').forEach(e => e.classList.remove('open')); }
function openWord(el) {
  closeWord(); if (onWord) onWord();
  let x = wordIn(el), parts = x.fa ? [] : x.w.split('-').map(lookUp).filter(p => p.fa); el.classList.add('open'); // laid-back: known as a whole or by its parts
  const spot = spotOf(el), why = spot ? Why.word(...spot) : [];
  const p = document.createElement('div'); p.id = 'wd'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'معنی کلمه');
  p.innerHTML = `<button class="ic" aria-label="پخش تلفظ">${I.play}</button><div aria-live="polite"><b lang="en" dir="ltr">${esc(x.w.replace(/^i(?=$|')/, 'I'))}</b>${x.pr ? `<span class="pi">${pronIn(x.pr)}</span>` : ''}<span class="wf">${esc(x.fa || parts.map(y => y.fa).join(' + ') || 'معنی این کلمه را نداریم')}</span></div>${why.length ? `<div class="wdy">${Why.brief(why)}${el.closest('#wy') ? '' : Why.chip(spot[0].trim())}</div>` : ''}`;
  document.body.append(p);
  const r = el.getBoundingClientRect(), h = p.offsetHeight, w = p.offsetWidth, W = document.documentElement.clientWidth, under = r.bottom + 8 + h < innerHeight - ($('#foot') ? $('#foot').offsetHeight : 0);
  p.style.left = Math.max(8, Math.min(W - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; p.style.top = Math.max(8, under ? r.bottom + 8 : r.top - h - 8) + 'px';
  const say = () => wordSound(x); $('button', p).onclick = say; say();
}
addEventListener('click', e => { const w = e.target.closest && e.target.closest('.w'); if (w) { e.preventDefault(); e.stopPropagation(); openWord(w); } else if (!(e.target.closest && e.target.closest('#wd'))) closeWord(); else if (e.target.closest('[data-why],[data-topic]')) setTimeout(closeWord); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape') closeWord(); else if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('w')) { e.preventDefault(); openWord(e.target); } });
addEventListener('scroll', e => { if (!(e.target.closest && e.target.closest('#wd'))) closeWord(); }, {passive: true, capture: true}); addEventListener('hashchange', closeWord);
