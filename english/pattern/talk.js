// The speaking partner: a spoken conversation, not an exercise. The partner asks, the microphone opens by itself,
// the learner answers freely and the partner reacts to that answer. With a key on the server (/api/chat) the replies
// come from an AI; without it the recorded reactions of talks-data.js answer, chosen by the words the learner used.
const PARTNER = {W: ['Emma', 'اِما'], M: ['Jack', 'جک']};
// The partner's face: a small robot, drawn here. Its mouth, antenna and dots follow the state of .face (says, hears, thinks).
const botSVG = v => `<svg class="bot bot-${v}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path class="bot-a" d="M50 24V13"/><circle class="bot-tip" cx="50" cy="9" r="6"/><rect class="bot-body" x="5" y="45" width="12" height="22" rx="5"/><rect class="bot-body" x="83" y="45" width="12" height="22" rx="5"/><rect class="bot-body" x="13" y="22" width="74" height="70" rx="25"/><rect class="bot-screen" x="22" y="33" width="56" height="48" rx="17"/><g class="bot-eyes"><circle cx="38" cy="50" r="6.5"/><circle cx="62" cy="50" r="6.5"/></g><rect class="bot-mouth" x="39" y="65" width="22" height="6" rx="3"/><g class="bot-dots"><circle cx="39" cy="68" r="3"/><circle cx="50" cy="68" r="3"/><circle cx="61" cy="68" r="3"/></g></svg>`;
const talkCard = lv => `<a class="tool" href="#/talk"><span class="tmic">${botSVG('W')}</span><span><b>ربات هم‌صحبت: اِما و جک</b><small>سؤال می‌شنوی و جواب می‌دهی؛ واکنش‌ها از پیش ضبط شده‌اند</small></span></a>`;
// Mistakes Persian speakers often make, found without an AI: [pattern, correction, the rule].
const YESTERDAY = {go: 'went', goes: 'went', eat: 'ate', eats: 'ate', see: 'saw', sees: 'saw', buy: 'bought', buys: 'bought', come: 'came', comes: 'came', take: 'took', takes: 'took'};
const VERBS = {go: 'goes', like: 'likes', work: 'works', live: 'lives', want: 'wants', have: 'has', play: 'plays', need: 'needs', know: 'knows', think: 'thinks', speak: 'speaks', love: 'loves', study: 'studies'};
const BASE = {went: 'go', saw: 'see', ate: 'eat', had: 'have', did: 'do', got: 'get', bought: 'buy', came: 'come', took: 'take', made: 'make'};
const SLIPS = [
  [/\bI(?: am|'m) agree\b/i, () => 'I agree', 'agree خودش فعل است و am نمی‌خواهد.'],
  [/\bI have (\w+) years(?: old)?$/i, m => `I am ${m[1]} years old`, 'سن را با am می‌گوییم، نه have.'],
  [/^((?:and |but |because )?(?:he|she)) (go|like|work|live|want|have|play|need|know|think|speak|love|study)\b/i, m => `${m[1]} ${VERBS[m[2].toLowerCase()]}`, 'با he و she، فعل زمان حال s می‌گیرد.'],
  [/\b(didn't|did not) (went|saw|ate|had|did|got|bought|came|took|made)\b/i, m => `${m[1]} ${BASE[m[2].toLowerCase()]}`, 'بعد از didn\'t شکل ساده‌ی فعل می‌آید.'],
  [/\bI(?: am|'m) (work|go|live|like|want|study|play|need|think|know)\b/i, m => `I ${m[1]}`, 'فعل ساده کنار am نمی‌آید.'],
  [/\bI(?: am|'m) born\b/i, () => 'I was born', 'تولد در گذشته است: was born.'],
  [/\bmore (better|bigger|easier|cheaper|faster|worse)\b/i, m => m[1], 'این صفت خودش مقایسه‌ای است و more نمی‌خواهد.'],
  [/\bmarried with\b/i, () => 'married to', 'می‌گوییم married to.'],
  [/\bdiscuss(ed)? about\b/i, m => `discuss${m[1] || ''}`, 'discuss بدون about می‌آید.'],
  [/\bexplain me\b/i, () => 'explain to me', 'می‌گوییم explain to me.'],
  [/\bpeople is\b/i, () => 'people are', 'people جمع است.'],
  [/\b(information|advice|homework)s\b/i, m => m[1], 'این اسم در انگلیسی جمع بسته نمی‌شود.'],
  [/\b(go|went|come|came) to home\b/i, m => `${m[1]} home`, 'home بعد از فعل حرکت to نمی‌خواهد.'],
  [/\blisten(ed|ing)? (music|songs|podcasts)\b/i, m => `listen${m[1] || ''} to ${m[2]}`, 'می‌گوییم listen to.'],
  [/\bdepends? to\b/i, () => 'depends on', 'می‌گوییم depends on.'],
  [/\bcan to\b/i, () => 'can', 'بعد از can فعل بدون to می‌آید.'],
  [/\bhow much is it cost\b/i, () => 'How much is it', 'برای قیمت می‌گوییم How much is it یا How much does it cost.'],
  [/\b[Mm]y name(?= (?!is\b|was\b|and\b)[A-Z])/, m => `${m[0]} is`, 'فعل is جا افتاده: My name is …'],
  [/\bI from\b/i, () => "I'm from", "فعل am جا افتاده: I'm from …"],
  [/\bI(?: am|'m) have\b/i, () => 'I have', 'دو فعل پشت هم نمی‌آید: I have.'],
  [/\b(I am|I'm|he is|she is|he's|she's|father is|mother is|brother is|sister is) (student|teacher|nurse|doctor|engineer|manager|waiter|driver)\b/i, m => `${m[1]} ${/^e/i.test(m[2]) ? 'an' : 'a'} ${m[2]}`, 'قبل از اسم شغل a یا an می‌آید.'],
  [/\b(he|she|it) don't\b/i, m => `${m[1]} doesn't`, "برای he و she و it می‌گوییم doesn't."],
  [/\b(two|three|four|five|six|seven) (brother|sister|son|daughter|friend|child|cat|dog|book)\b(?![ -](?:in|year))/i, m => `${m[1]} ${m[2].toLowerCase() === 'child' ? 'children' : m[2] + 's'}`, 'بعد از عدد بیشتر از یک، اسم جمع می‌شود.'],
  [/\bI very (like|love|enjoy)\b/i, m => `I really ${m[1]}`, 'very قبل از فعل نمی‌آید؛ بگو I really like.'],
  [/\bI(?: am|'m) interesting in\b/i, () => "I'm interested in", 'interested یعنی علاقه‌مند؛ interesting یعنی جالب.'],
  [/\bin (last|next) (week|month|year)\b/i, m => `${m[1]} ${m[2]}`, 'قبل از last و next حرف in نمی‌آید.'],
  [/\b(go|goes|went|going) to (shopping|swimming|fishing|running)\b/i, m => `${m[1]} ${m[2]}`, 'بعد از go، کار ing‌دار بدون to می‌آید.'],
  [/\bopen the (lights?|tv|television|computer)\b/i, m => `turn on the ${m[1]}`, 'برای روشن کردن وسیله turn on می‌گوییم، نه open.'],
  [/\bclose the (lights?|tv|television|computer)\b/i, m => `turn off the ${m[1]}`, 'برای خاموش کردن وسیله turn off می‌گوییم، نه close.'],
  [/\byesterday,? (I|we|he|she|they) (go|goes|eat|eats|see|sees|buy|buys|come|comes|take|takes)\b/i, m => `${m[0].slice(0, 9)} ${m[1]} ${YESTERDAY[m[2].toLowerCase()]}`, 'برای دیروز فعل گذشته می‌آید.'],
  [/\baccording to me\b/i, () => 'in my opinion', 'برای نظر خودت می‌گوییم in my opinion.']
];
function slip(text) {
  let right = text; const why = [];
  for (const [re, to, w] of SLIPS) { const m = re.exec(right); if (!m) continue; const next = right.replace(re, () => to(m)); if (next !== right) { right = next; why.push(w); } }
  return why.length ? {right, why: why.join(' ')} : null;
}
const spoken = t => t.toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean);
const react = (q, text) => { const w = new Set(spoken(text)); return q.r.find(r => !r[0].length || r[0].some(k => w.has(k))); };

const TPH = {'A1-1': 'A1-1', 'A1-2': 'A1-2', 'A2-1': 'a-weekend-without-a-phone', 'A2-2': 'A1-6', 'B1-1': 'B2-7', 'B1-2': 'the-power-of-walking', 'B2-1': 'B2-5', 'B2-2': 'B2-3', 'C1-1': 'C1-6', 'C1-2': 'C1-5'}; // its photograph
function talkList() {
  let lv = S.lv; root.className = 'home lib';
  root.innerHTML = `<header class="libh"><a class="ic" href="#/" aria-label="صفحه‌ی اول">${LIBC.back}</a><h1>گفت‌وگو</h1></header>
    <div class="card intro"><p><b>تمرین حرف زدن با ربات هم‌صحبت.</b> اِما و جک دو ربات‌اند؛ واکنش‌هایشان از پیش ضبط شده‌اند و همیشه دقیقاً جواب حرف تو نیستند. سؤال را می‌شنوی، روی میکروفون می‌زنی و با خیال راحت جواب می‌دهی؛ ربات تا وقتی «بفرست» را نزنی منتظر می‌ماند. اشتباه‌های رایج همان‌جا نشانت داده می‌شوند.</p></div>
    <div class="lvs" role="group" aria-label="سطح">${LEVELS.map(l => `<button class="chip" data-l="${l.id}">${l.id}</button>`).join('')}</div><div class="two" id="tl"></div>
    <footer>اِما و جک ربات‌اند، نه آدم واقعی. شماره، نشانی یا رمزت را به آن‌ها نگو.</footer>`;
  const draw = () => {
    $$('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lv));
    $('#tl').innerHTML = CHATS.filter(c => c.lv === lv).map(c => `<a class="tool" href="#/talk/${c.id}"><img class="tph" src="photo/${TPH[c.id]}.webp" alt="" loading="lazy"><span><b>${esc(c.fa)}</b><small>با ${PARTNER[c.v][1]} · ${esc(c.scene)}${(S.tk || {})[c.id] ? ` · ${fa(S.tk[c.id])} بار حرف زده‌ای` : ''}</small></span></a>`).join('');
  };
  $$('[data-l]').forEach(b => { b.onclick = () => { lv = b.dataset.l; draw(); }; }); draw();
}

// A live reply has no recording: the server's voice if it has one, else the phone's own English voice.
let liveVoice = true;
async function sayLive(text, v, alive) {
  if (liveVoice) try {
    const r = await fetch('/api/tts?t=' + encodeURIComponent(text)); if (!r.ok) throw 0;
    const url = URL.createObjectURL(await r.blob()); if (alive()) await playUrl(url); URL.revokeObjectURL(url); return;
  } catch (x) { liveVoice = false; }
  if (!alive() || !window.speechSynthesis) return;
  await new Promise(res => {
    const u = new SpeechSynthesisUtterance(text), all = speechSynthesis.getVoices().filter(x => /^en/i.test(x.lang)), like = v === 'W' ? /samantha|jenny|aria|zira|female|google us/i : /guy|david|daniel|alex|male/i;
    u.lang = 'en-US'; u.rate = .92; const pick = all.find(x => like.test(x.name)) || all[0]; if (pick) u.voice = pick;
    const t = setTimeout(res, 3000 + text.length * 110); u.onend = u.onerror = () => { clearTimeout(t); res(); }; speechSynthesis.speak(u);
  });
}

function talk(c) {
  const me = run, alive = () => me === run, who = PARTNER[c.v];
  root.className = 'lesson talk';
  root.innerHTML = `<header class="bar"><a class="ic" href="#/talk" aria-label="پایان">${I.x}</a><button class="chip" id="tr" aria-pressed="${!S.noFa}">ترجمه‌ی فارسی</button></header>
    <div class="face" id="face"><span class="ava">${botSVG(c.v)}</span><b>${who[1]}</b><small id="st" role="status">ربات هم‌صحبت</small></div>
    <div class="chat ${S.noFa ? 'nofa' : ''}" id="log"><div class="card intro"><p>${esc(c.scene)}</p><p>جوابت لازم نیست بی‌نقص باشد. کوتاه بگو، بعد کم‌کم بلندترش کن.</p></div></div>
    <div id="foot"><button class="btn main" id="go">شروع گفت‌وگو</button></div>`;
  $('#tr').onclick = () => { S.noFa = !S.noFa; save(); $('#tr').setAttribute('aria-pressed', !S.noFa); $('#log').classList.toggle('nofa', S.noFa); };
  if (location.protocol !== 'file:') [c.end, c.more, ...c.q.flatMap(q => [q.t, ...q.r])].forEach(x => fetch(`talks/audio/${x[x.length - 1]}.mp3`).catch(() => {})); // no gaps, and it works offline afterwards
  $('#go').onclick = () => { if (alive()) converse(c, who, alive); };
}

async function converse(c, who, alive) {
  const said = [], turns = [], log = $('#log'); let ai = location.protocol === 'https:' || !!window.talkAI, deaf = !Speech.can, skip = null, tapped = false;
  log.innerHTML = '';
  $('#foot').innerHTML = `<div id="ideas" class="ideas" hidden></div><form id="wr"><input id="wi" lang="en" dir="ltr" maxlength="240" autocomplete="off" placeholder="Type your answer" aria-label="نوشتن جواب"><button class="btn main">بفرست</button></form>
    <p class="tip" id="ms" role="status"></p><div class="pc"><button class="chip" id="hp" aria-expanded="false">چی بگویم؟</button><button class="mic" id="mc" aria-label="حرف بزن"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/></svg><span>${I.mic}</span></button><button class="chip" id="kb" aria-expanded="false">می‌نویسم</button></div>`;
  const face = (cls, t) => { if (!alive()) return; $('#face').className = 'face ' + cls; $('#st').textContent = t; }, msg = t => { if (alive()) $('#ms').textContent = t; };
  const down = () => scrollTo({top: document.body.scrollHeight, behavior: 'smooth'});
  const add = (cls, html) => { const d = document.createElement('div'); d.className = 'bub ' + cls; d.innerHTML = html; log.append(d); down(); return d; };
  const show = (el, on, btn) => { el.hidden = !on; btn.setAttribute('aria-expanded', on); if (on) down(); };
  const ideas = list => { $('#ideas').innerHTML = `<small>یکی را به زبان خودت بگو${deaf ? ' و بعد رویش بزن' : ''}:</small>` + list.map(t => `<button class="piece" lang="en" dir="ltr">${esc(t)}</button>`).join(''); };
  // Speak a line; a tap on the microphone cuts it short, as in a real conversation.
  const speak = async (en, fas, clip) => {
    if (!alive()) return; face('says', `${who[1]} حرف می‌زند…`);
    const b = add('it', `<button class="ic" aria-label="دوباره بشنو">${I.play}</button><span class="le" lang="en" dir="ltr">${esc(en)}</span><span class="lf">${esc(fas)}</span>`); tappable($('.le', b));
    const sound = () => (clip ? playUrl(`talks/audio/${clip}.mp3`) : sayLive(en, c.v, alive)); $('button', b).onclick = () => { if (!$('#mc') || !$('#mc').classList.contains('on')) { hush(); sound(); } };
    await Promise.race([sound(), new Promise(r => { skip = r; })]); skip = null;
  };
  // Wait for the learner, as long as it takes. The microphone opens on a tap and is opened again after every pause
  // until the learner taps once more; what was heard goes into the box, and nothing is sent without «بفرست».
  const answer = () => new Promise(res => {
    let over = false, want = false, spoke = false; const mic = $('#mc'), box = $('#wi'), t0 = Date.now();
    const join = (x, y) => `${x} ${y}`.trim().slice(0, 240);
    const rest = t => { if (over || !alive()) return; want = false; mic.classList.remove('on'); face('', 'منتظر توست'); msg(t); };
    const quiet = () => { if (mic.classList.contains('on')) { want = false; Speech.cancel(); rest(''); } };
    const done = (t, voice) => { t = t.trim(); if (over || !t || !alive()) return; over = true; want = false; hush(); Speech.cancel(); mic.classList.remove('on'); show($('#ideas'), false, $('#hp')); msg(''); box.value = ''; box.blur(); add('me', `<span class="le" lang="en" dir="ltr">${esc(t)}</span>`); tappable(log.lastChild); said.push({t, voice, s: (Date.now() - t0) / 1000}); res(t); };
    const open = async () => {
      if (over || deaf || !alive()) return; hush(); want = true; mic.classList.add('on'); face('hears', 'گوش می‌دهم…'); msg('حرف بزن؛ عجله نکن. وقتی تمام شد دوباره روی میکروفون بزن.');
      let base = box.value.trim(), empty = 0, error = ''; const from = Date.now();
      while (want && !over && empty < 3 && Date.now() - from < 90000) {
        const r = await Speech.listen(t => { if (!over && want) box.value = join(base, t); }, {max: 30000, quiet: 4000});
        if (over || !alive()) return;
        if (r.alts) { base = join(base, r.alts[0]); box.value = base; spoke = true; empty = 0; }
        else if (r.error === 'silent') empty++;
        else { error = r.error; break; }
      }
      if (over || !alive()) return;
      if (box.value.trim()) return rest('این را شنیدم. اگر لازم است درستش کن و «بفرست» را بزن؛ با میکروفون هم می‌توانی ادامه بدهی.');
      if (error === 'offline') { deaf = true; rest(''); if (Speech.canRecord) msg(TAPE); else type('این مرورگر الان حرفت را به متن تبدیل نمی‌کند. جوابت را بلند بگو، بعد بنویس یا روی یکی از پیشنهادها بزن.'); }
      else if (error === 'denied') { rest(''); type('میکروفون اجازه ندارد. از قفل کنار آدرس روشنش کن، یا فعلاً بنویس.'); }
      else { rest('چیزی نشنیدم. هر وقت آماده بودی روی میکروفون بزن و دوباره بگو.'); show($('#ideas'), true, $('#hp')); }
    };
    // No speech-to-text here: the voice is recorded, the learner can hear it, and the conversation still goes on.
    const TAPE = 'این مرورگر حرف را به متن تبدیل نمی‌کند. روی میکروفون بزن، حرف بزن و دوباره بزن؛ گفت‌وگو ادامه پیدا می‌کند.';
    const tape = async () => {
      if (over) return; hush(); mic.classList.add('on'); face('hears', 'ضبط می‌شود…'); msg('حرف بزن. وقتی تمام شد دوباره روی دکمه بزن.');
      const r = await Speech.record(s => { if (!over) msg(`${fa(Math.floor(s))} ثانیه. وقتی تمام شد دوباره روی دکمه بزن.`); }); if (over || !alive()) return; mic.classList.remove('on'); face('', 'منتظر توست');
      if (r.error) return r.error === 'off' ? msg(TAPE) : type('میکروفون باز نشد. از قفل کنار آدرس روشنش کن، یا فعلاً بنویس.');
      if (r.silent) return msg('صدایی نیامد. نزدیک‌تر بگو و دوباره امتحان کن.');
      over = true; show($('#ideas'), false, $('#hp')); msg(''); const d = add('me', `<button class="ic" aria-label="پخش صدای من">${I.go}</button><span class="lf on">صدای تو، ${fa(Math.max(1, Math.round(r.secs)))} ثانیه</span>`); $('button', d).onclick = () => { hush(); playUrl(r.url); };
      said.push({t: '', voice: true, url: r.url, s: r.secs}); res('');
    };
    const type = t => { show($('#ideas'), true, $('#hp')); msg(t); };
    mic.onclick = () => { if (skip) { hush(); return skip(); } if (mic.classList.contains('on')) { want = false; Speech.stop(); } else if (deaf && Speech.canRecord) tape(); else if (deaf) { deaf = !Speech.can; if (deaf) type('این مرورگر تشخیص گفتار ندارد. بلند بگو و بعد بنویس یا روی یک پیشنهاد بزن.'); else open(); } else open(); };
    $('#wr').onsubmit = e => { e.preventDefault(); done(box.value, spoke); };
    $$('#ideas .piece').forEach(b => { b.onclick = () => { quiet(); box.value = b.textContent; msg('اگر همین را می‌خواهی، «بفرست» را بزن؛ یا با میکروفون خودت بگو.'); show($('#ideas'), false, $('#hp')); }; });
    $('#kb').onclick = () => { quiet(); box.focus(); };
    face('', 'منتظر توست');
    if (deaf) { if (Speech.canRecord) msg(TAPE); else type(Speech.can ? 'بلند بگو، بعد بنویس یا روی یک پیشنهاد بزن.' : 'این مرورگر تشخیص گفتار ندارد. بلند بگو و بعد بنویس یا روی یک پیشنهاد بزن.'); }
    else msg('روی میکروفون بزن و جواب بده، یا بنویس. عجله‌ای نیست.');
  });
  $('#hp').onclick = () => show($('#ideas'), $('#ideas').hidden, $('#hp')); $('#mc').onclick = () => { if (skip) { hush(); skip(); } };
  const ask = async text => { // the AI's turn, or null when there is none
    turns.push({role: 'user', text: text.slice(0, 280)}); const stop = new AbortController(), t = setTimeout(() => stop.abort(), 15000);
    try {
      const r = await fetch('/api/chat', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({unit: 'P-' + c.id, turns}), signal: stop.signal}), d = await r.json();
      if (!r.ok || !d.reply) return null; turns.push({role: 'assistant', text: d.reply.slice(0, 280)}); return d;
    } catch (x) { return null; } finally { clearTimeout(t); }
  };
  // A mistake is shown at once, under what was said, and again at the end
  const correct = async m => {
    if (!m.fix || !alive()) return;
    log.insertAdjacentHTML('beforeend', `<section class="card rv"><small>بهتر است بگویی:</small><span class="rt" lang="en" dir="ltr">${esc(m.fix.right)}</span><small>${faHTML(m.fix.why || '')}</small></section>`); down(); await wait(1800);
  };
  let k = 0, asked = 0, next = c.q[0].t, hints = c.q[0].a;
  for (;;) {
    ideas(hints); await speak(...next); if (!alive()) return;
    let text = await answer(); if (!alive()) return; const mine = said[said.length - 1];
    if (spoken(text).length < 8 && /\b(again|repeat|pardon|slowly|slower|don'?t understand)\b/i.test(text)) { said.pop(); continue; } // "Can you say that again?": the same question once more
    if (ai && text) {
      face('thinks', 'فکر می‌کند…'); const d = await ask(text); if (!alive()) return;
      if (d) {
        if (d.fix && d.fix.needed && d.fix.right) mine.fix = {right: d.fix.right, why: d.fix.note_fa};
        await correct(mine); if (!alive()) return;
        k++; if (d.done || k >= 10) { await speak(d.reply, d.reply_fa); break; }
        next = [d.reply, d.reply_fa]; hints = d.suggestions && d.suggestions.length ? d.suggestions : ['Yes, I think so.', "I'm not sure.", 'Can you say that again?']; continue;
      }
      ai = false; k = Math.min(k, c.q.length - 1);
    }
    mine.fix = slip(text); const q = c.q[k]; await correct(mine); if (!alive()) return;
    if (text && k && asked < 2 && spoken(text).length < 3) { // one word is an answer, but not yet talking
      asked++; await speak(...c.more); if (!alive()) return; text += ' ' + await answer(); if (!alive()) return; const m = said[said.length - 1]; m.fix = slip(m.t); await correct(m); if (!alive()) return;
    }
    const r = react(q, text); await wait(250); await speak(r[1], r[2], r[3]); if (!alive()) return;
    if (++k >= c.q.length) { await speak(...c.end); break; }
    next = c.q[k].t; hints = c.q[k].a;
  }
  if (!alive()) return; await wait(600); if (!alive()) return;
  S.tk = S.tk || {}; S.tk[c.id] = (S.tk[c.id] || 0) + 1; did('out'); report(c, said);
}

function report(c, said) {
  Speech.cancel(); const n = said.reduce((a, x) => a + spoken(x.t).length, 0), heard = said.filter(x => x.t).length, each = heard ? n / heard : 9, fixes = said.filter(x => x.fix), by = said.filter(x => x.voice).length;
  const tip = each < 4 ? 'دفعه‌ی بعد به هر جواب یک because یا and اضافه کن تا جمله‌ات بلندتر شود.' : each < 8 ? 'خوب حرف زدی. حالا برای هر جواب یک مثال هم بگو.' : 'جواب‌هایت کامل و طبیعی بود. سطح بالاتر را هم امتحان کن.';
  root.innerHTML = `<header class="bar"><a class="ic" href="#/talk" aria-label="بستن">${I.x}</a></header><div class="card ask score"><h1>گفت‌وگو تمام شد</h1><div class="nums"><span><b>${fa(said.length)}</b> جواب${by ? `، ${fa(by)} با صدا` : ''}</span>${heard ? `<span><b>${fa(n)}</b> کلمه</span>` : ''}</div><p>${heard ? tip : 'صدای خودت را گوش کن و یک بار دیگر، کمی بلندتر جواب بده.'}</p></div>
    ${fixes.length ? `<h2 class="rvh">این‌ها را بهتر بگو</h2>${fixes.map(x => `<section class="card rv"><small>گفتی: <span lang="en" dir="ltr">${esc(x.t)}</span></small><span class="rt" lang="en" dir="ltr">${esc(x.fix.right)}</span><small>${esc(x.fix.why)}</small></section>`).join('')}` : ''}
    <h2 class="rvh">حرف‌های تو</h2><div class="card rv">${said.map((x, j) => (x.url ? `<p><button class="chip" data-v="${j}">${I.go} صدای تو</button></p>` : `<p class="rt" lang="en" dir="ltr">${esc(x.t)}</p>`)).join('')}</div>
    <p class="tip">متن را تشخیص گفتار نوشته است و شاید کلمه‌ای را اشتباه شنیده باشد. ${fixes.length ? '' : 'همه‌ی اشتباه‌ها هم پیدا نمی‌شوند.'}</p>
    <div id="foot" class="still"><button class="btn main" id="ag">یک بار دیگر</button><a class="btn" href="#/talk">گفت‌وگوهای دیگر</a></div>`;
  $$('[data-v]').forEach(b => { b.onclick = () => { hush(); playUrl(said[+b.dataset.v].url); }; }); $('#ag').onclick = route; scrollTo(0, 0);
}
