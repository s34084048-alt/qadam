// Pronunciation check. The browser's own speech recogniser writes down what it heard; we line that
// up with the target sentence and mark each word. It judges whether a word was understood, not
// each phoneme, so the UI says exactly that.
const Speech = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const SHORT = {"'s": 'is', "'re": 'are', "'m": 'am', "'ll": 'will', "'d": 'would', "'ve": 'have', "n't": 'not'};
  const NUM = {0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 12: 'twelve',
    '1st': 'first', '2nd': 'second', '3rd': 'third', '4th': 'fourth', '5th': 'fifth', '10th': 'tenth'};
  const SAME = ['to two too', 'your you\'re', 'there their', 'its it\'s', 'for four', 'by buy bye', 'no know', 'is has', 'would had', 'right write', 'here hear', 'see sea',
    'our hour', 'one won', 'eight ate', 'whether weather', 'a uh', 'mom mum', 'ok okay', 'cafe café', 'favorite favourite', 'neighbor neighbour', 'color colour', 'practice practise', 'wear where', 'new knew', 'read red', 'gonna going'];
  const TWIN = {}; SAME.forEach(g => { const w = g.split(' '); w.forEach(x => { TWIN[x] = w; }); });
  // one display word can be two spoken words ("how's" = how + is): keep the index of the display word
  function tokens(text) {
    const out = [];
    text.split(/\s+/).forEach((raw, i) => {
      const w = raw.replace(/[’`]/g, "'").toLowerCase().replace(/^[^a-z0-9é]+|[^a-z0-9é]+$/g, '');
      if (!w) return;
      if (w === "won't") return out.push(['will', i], ['not', i]);
      if (w === "can't" || w === 'cannot') return out.push(['can', i], ['not', i]);
      const m = /^(.+?)(n't|'(?:s|re|m|ll|d|ve))$/.exec(w);
      if (m) return out.push([m[1], i], [SHORT[m[2]], i]);
      w.split('-').forEach(p => p && out.push([NUM[p] || p, i]));
    });
    return out;
  }
  function lev(a, b) {
    let p = Array.from({length: b.length + 1}, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; }
    return p[b.length];
  }
  const like = (a, b) => a === b || (TWIN[a] || []).includes(b) ? 1 : 1 - lev(a, b) / Math.max(a.length, b.length);
  function align(target, heard) { // best alignment; returns similarity per target token
    const n = target.length, m = heard.length, D = Array.from({length: n + 1}, () => new Float32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
      const s = like(target[i][0], heard[j][0]);
      D[i][j] = Math.max(D[i + 1][j], D[i][j + 1], D[i + 1][j + 1] + (s >= .5 ? s : 0));
    }
    const sim = new Array(n).fill(0);
    for (let i = 0, j = 0; i < n && j < m;) {
      const s = like(target[i][0], heard[j][0]);
      if (s >= .5 && Math.abs(D[i][j] - D[i + 1][j + 1] - s) < 1e-4) { sim[i++] = s; j++; }
      else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++;
    }
    return sim;
  }
  // alternatives: what the recogniser heard, most likely first. Marks: ok, near, miss.
  function grade(text, alternatives) {
    const t = tokens(text), words = text.split(/\s+/), runs = alternatives.map(a => align(t, tokens(a)));
    const best = runs.reduce((b, r, i) => (r.reduce((x, y) => x + y, 0) > runs[b].reduce((x, y) => x + y, 0) ? i : b), 0);
    const marks = words.map((_, i) => {
      const k = t.map((x, j) => (x[1] === i ? j : -1)).filter(j => j >= 0);
      if (!k.length || !runs.length) return k.length ? 'miss' : 'ok';
      const s = Math.min(...k.map(j => runs[best][j]));
      return s === 1 ? 'ok' : s >= .6 || runs.some(r => k.every(j => r[j] === 1)) ? 'near' : 'miss';
    });
    const pts = marks.reduce((a, m) => a + (m === 'ok' ? 1 : m === 'near' ? .5 : 0), 0);
    return {marks, score: Math.round(100 * pts / marks.length), heard: alternatives[best] || ''};
  }
  let live = null;
  function stop() { if (live) live.stop(); }
  function cancel() { if (live) { live.dead = true; live.cancel(); live = null; } }
  const mayAsk = async () => { // is the browser about to show its permission question?
    try { return (await navigator.permissions.query({name: 'microphone'})).state !== 'granted'; } catch (x) { return true; }
  };
  // resolves {alts} or {error: 'denied' | 'silent' | 'offline' | 'off', code}
  // 'silent' only when the microphone really opened; no sign of life at all means 'offline'.
  function listen(onText) {
    cancel();
    return new Promise(res => {
      const r = new SR(), me = {stop: () => { asked = true; end(); }, cancel: () => r.abort()}; live = me;
      let alts = null, err = null, code = '', part = '', guard, quiet, over = false, sound = false, began = false, asked = false;
      const done = v => { if (over) return; over = true; clearTimeout(guard); clearTimeout(quiet); if (live === me) live = null; if (!me.dead) res(v); };
      const result = () => (alts || part ? {alts: alts || [part]} : err ? {error: err, code} : sound || began ? {error: 'silent'} : {error: 'offline', code: 'no-answer'});
      const end = () => { // stop politely, but never wait for a service that does not answer
        try { r.stop(); } catch (x) { /* ended */ }
        clearTimeout(guard); guard = setTimeout(() => { const v = result(); try { r.abort(); } catch (x) { /* ended */ } done(v); }, 2000);
      };
      r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
      // The clock starts when the microphone opens, not at the tap: the permission question can take a while.
      r.onaudiostart = () => { if (began) return; began = true; clearTimeout(guard); guard = setTimeout(end, 8000); };
      r.onsoundstart = r.onspeechstart = () => { sound = true; };
      r.onresult = e => {
        if (over) return;
        const x = e.results[e.results.length - 1]; part = [...e.results].map(y => y[0].transcript).join(' ');
        if (x.isFinal) {
          const head = [...e.results].slice(0, -1).map(y => y[0].transcript).join(' ');
          alts = [...x].map(a => (head + ' ' + a.transcript).trim());
        }
        clearTimeout(quiet); quiet = setTimeout(end, 1800); // Safari often does not notice that the sentence is over
        onText && onText(part);
      };
      r.onerror = e => { code = e.error; err = code === 'not-allowed' ? 'denied' : code === 'no-speech' ? 'silent' : code === 'aborted' ? 'off' : 'offline'; };
      r.onend = () => done(!asked && !began && !err && !part ? {error: 'offline', code: 'ended'} : result());
      try { r.start(); } catch (x) { return done({error: 'offline', code: 'start'}); }
      mayAsk().then(ask => { if (!began && !over) guard = setTimeout(end, ask ? 30000 : 4000); });
    });
  }
  // No recogniser (or no connection to it): record the learner so they can compare by ear.
  async function record() {
    cancel();
    const me = {stop: () => { me.halt = true; }, cancel: () => { me.halt = true; }}; live = me;
    let s, m;
    const free = () => { if (s) s.getTracks().forEach(t => t.stop()); if (live === me) live = null; };
    try { s = await navigator.mediaDevices.getUserMedia({audio: true}); }
    catch (x) { free(); return {error: x.name === 'NotFoundError' ? 'nomic' : x.name === 'NotReadableError' ? 'busy' : 'denied', code: x.name}; }
    if (me.dead || me.halt) { free(); return {error: 'off'}; }
    try { m = new MediaRecorder(s); } catch (x) { free(); return {error: 'busy', code: x.name}; }
    return new Promise(res => {
      const bits = []; me.stop = me.cancel = () => m.state !== 'inactive' && m.stop();
      const guard = setTimeout(me.stop, 9000);
      m.ondataavailable = e => bits.push(e.data);
      m.onstop = () => { clearTimeout(guard); free(); if (!me.dead) res({url: URL.createObjectURL(new Blob(bits, {type: m.mimeType}))}); };
      m.start();
    });
  }
  // Browsers inside other apps (Instagram, Telegram, ...) usually have no microphone.
  const ua = navigator.userAgent || '', inApp = /; wv\)|FBAN|FBAV|Instagram|Telegram|Line\//.test(ua) || (/iPhone|iPad/.test(ua) && !/Safari\//.test(ua) && !navigator.standalone);
  return {can: !!SR, canRecord: !!(navigator.mediaDevices && window.MediaRecorder), inApp, listen, record, stop, cancel, grade};
})();
