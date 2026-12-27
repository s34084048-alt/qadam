// Only in the Android app: gives the web code the phone's own speech recogniser and voice under the browser's names.
// The other side is Bridge in MainActivity.java.
window.NATIVE = window.QadamNative;
(() => {
  if (!NATIVE) return;
  const live = {}; let n = 0;
  window.__native = (id, type, data) => { const o = live[id]; if (o) o._on(type, data); };
  if (NATIVE.canListen()) {
    window.SpeechRecognition = window.webkitSpeechRecognition = class {
      start() { if (this._id) throw new Error('InvalidStateError'); this._id = ++n; live[n] = this; NATIVE.listen(n, this.lang || 'en-US', this.maxAlternatives || 1); }
      stop() { if (this._id) NATIVE.stopListening(this._id); }
      abort() { if (this._id) NATIVE.abortListening(this._id); }
      _on(type, d) {
        const call = (k, e) => { if (this['on' + k]) this['on' + k](e || {type: k}); };
        if (type === 'partial' || type === 'final') {
          const r = d.map((t, i) => ({transcript: t, confidence: i ? 0 : 1})); r.isFinal = type === 'final'; call('result', {type: 'result', resultIndex: 0, results: [r]});
        } else if (type === 'error') call('error', {type: 'error', error: d});
        else { if (type === 'end') { delete live[this._id]; this._id = 0; } call(type); }
      }
    };
  } else window.SpeechRecognition = window.webkitSpeechRecognition = undefined;
  // reading aloud: many phones have no speechSynthesis inside apps
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.rate = 1; } _on(type) { delete live[this._id]; const f = type === 'end' ? this.onend : this.onerror; if (f) f({type}); } };
  const voice = {speak(u) { u._id = ++n; live[n] = u; NATIVE.speak(n, String(u.text), +u.rate || 1); }, cancel() { NATIVE.hush(); }, getVoices: () => []};
  Object.defineProperty(window, 'speechSynthesis', {value: voice, configurable: true});
})();
