// Only in the Android app: gives the web code the app's speech recogniser and the phone's voice under the browser's names.
// The other side is Bridge in MainActivity.java.
window.NATIVE = window.QadamNative;
(() => {
  if (!NATIVE) return;
  const live = {}; let n = 0;
  window.__native = (id, type, data) => { const o = live[id]; if (o) o._on(type, data); };
  // Scoring happens inside the app. The recogniser may only choose between the sentence, the same sentence with a word
  // said wrongly, and "something else"; that makes it far more reliable than free dictation.
  const ALIAS = {smartwatch: 'smart watch', trolleybus: 'trolley bus', deepfake: 'deep fake', mina: 'meena', café: 'cafe', résumé: 'resume'}; // words the model does not know
  const NUM = {0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 12: 'twelve', '1st': 'first', '2nd': 'second', '3rd': 'third', '4th': 'fourth', '5th': 'fifth', '10th': 'tenth'};
  const spoken = t => t.toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9'éè]+/g, ' ').trim().split(' ').map(w => ALIAS[w] || NUM[w] || w.replace(/^'+|'+$/g, '')).filter(w => w && !/\d/.test(w));
  let twins;
  window.__choices = text => {
    if (!twins) { twins = {}; PAIRS.forEach(p => { (twins[p.w] = twins[p.w] || []).push(p.x); (twins[p.x] = twins[p.x] || []).push(p.w); }); }
    const w = spoken(text), out = [w.join(' ')];
    w.forEach((x, i) => {
      const also = [...(twins[x] || [])]; for (const e of ['ed', 'd', 'es', 's']) if (x !== 'used' && x.endsWith(e) && x.length - e.length > 2 && !/ss$/.test(x) && WORDS[x.slice(0, -e.length)]) { also.push(x.slice(0, -e.length)); break; } // an ending left out
      also.forEach(y => out.push([...w.slice(0, i), y, ...w.slice(i + 1)].join(' ')));
    });
    return [...new Set(out)].slice(0, 30).concat('[unk]');
  };
  const back = t => { t = t.replace(/\[unk\]|<unk>/g, ' ').replace(/\s+/g, ' ').trim(); for (const a in ALIAS) t = t.replace(ALIAS[a], a); return t || '…'; };
  {
    window.SpeechRecognition = window.webkitSpeechRecognition = class {
      start() { if (this._id) throw new Error('InvalidStateError'); this._id = ++n; live[n] = this; NATIVE.listen(n, this.lang || 'en-US', this.maxAlternatives || 1, this.target ? JSON.stringify(__choices(this.target)) : ''); }
      stop() { if (this._id) NATIVE.stopListening(this._id); }
      abort() { if (this._id) NATIVE.abortListening(this._id); }
      _on(type, d) {
        const call = (k, e) => { if (this['on' + k]) this['on' + k](e || {type: k}); };
        if (type === 'partial' || type === 'final') {
          const r = d.map((t, i) => ({transcript: back(t), confidence: i ? 0 : 1})); r.isFinal = type === 'final'; call('result', {type: 'result', resultIndex: 0, results: [r]});
        } else if (type === 'error') call('error', {type: 'error', error: d});
        else { if (type === 'end') { delete live[this._id]; this._id = 0; } call(type); }
      }
    };
  }
  // reading aloud: many phones have no speechSynthesis inside apps
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.rate = 1; } _on(type) { delete live[this._id]; const f = type === 'end' ? this.onend : this.onerror; if (f) f({type}); } };
  const voice = {speak(u) { u._id = ++n; live[n] = u; NATIVE.speak(n, String(u.text), +u.rate || 1); }, cancel() { NATIVE.hush(); }, getVoices: () => []};
  Object.defineProperty(window, 'speechSynthesis', {value: voice, configurable: true});
})();
