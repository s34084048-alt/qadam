"""Records every lesson clip with a Google Cloud Text-to-Speech Chirp 3 HD voice (human-sounding).

Writes, like split_audio.py, one small MP3 per clip and speed tier:
  audio/c/<id>.mp3 (natural), <id>-1.mp3 (slow), <id>-2.mp3 (slower), <id>-3.mp3 (word by word)
and audio/map.js as  text -> [id, d0, d1, d2, d3].
Texts: every entry of audio/map.sprite.json (all words, sentences and unit patterns) plus the
speaking partner's prepared lines from bot.js.

Key: the API key is sent in the x-goog-api-key header. In a Claude cloud session it is a network
secret on texttospeech.googleapis.com and the proxy adds it; elsewhere set GOOGLE_TTS_KEY.
Raw responses are cached in audio/.gcache/, so a rerun only pays for new or changed texts.

Usage:
  python3 tools/build_audio_google.py --samples          # one sentence in several female voices
  python3 tools/build_audio_google.py en-US-Chirp3-HD-Kore
"""
import base64, hashlib, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, requests

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'audio'); OUT = os.path.join(A, 'c'); CACHE = os.path.join(A, '.gcache')
API = 'https://texttospeech.googleapis.com/v1/text:synthesize'
SR = 24000
# natural, slow, slower; word by word is the last tier
RATES = [1.0, 0.8, 0.66]
WORD_RATE, WORD_GAP = 0.85, 0.5
SAMPLE_VOICES = ['Kore', 'Aoede', 'Leda', 'Sulafat', 'Achernar', 'Erinome']
S = requests.Session()
KEY = os.environ.get('GOOGLE_TTS_KEY')

def synth(text, voice, rate):
    """MP3 bytes for text, cached on disk by (voice, rate, text)."""
    h = hashlib.sha1(json.dumps([voice, rate, text]).encode()).hexdigest()
    p = os.path.join(CACHE, h + '.mp3')
    if os.path.exists(p): return open(p, 'rb').read()
    body = {'input': {'text': text}, 'voice': {'languageCode': voice[:5], 'name': voice},
            'audioConfig': {'audioEncoding': 'MP3', 'sampleRateHertz': SR, 'speakingRate': rate}}
    hd = {'Content-Type': 'application/json'}
    if KEY: hd['x-goog-api-key'] = KEY
    for attempt in range(5):
        r = S.post(API, json=body, headers=hd, timeout=60)
        if r.status_code == 200: break
        if r.status_code in (429, 500, 503) and attempt < 4:
            import time; time.sleep(2 ** attempt); continue
        raise SystemExit('Text-to-Speech error %s: %s' % (r.status_code, r.text[:400]))
    b = base64.b64decode(r.json()['audioContent'])
    os.makedirs(CACHE, exist_ok=True); open(p, 'wb').write(b)
    return b

def pcm(mp3):
    b = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', '-', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                       input=mp3, capture_output=True, check=True).stdout
    return np.frombuffer(b, np.int16).astype(np.float32)

def trim(x, pre=0.05, post=0.08, th=0.012):
    """Cut leading/trailing silence, keep a short pad, so every clip starts at once."""
    peak = np.max(np.abs(x)) or 1
    on = np.where(np.abs(x) > th * peak)[0]
    if not len(on): return x
    a, b = max(0, on[0] - int(pre * SR)), min(len(x), on[-1] + int(post * SR))
    return x[a:b]

def level(x, target=0.25):
    """Same loudness for every clip (RMS of the voiced part), without clipping."""
    v = x[np.abs(x) > 0.02 * (np.max(np.abs(x)) or 1)]
    rms = np.sqrt(np.mean(v ** 2)) if len(v) else 1
    g = min(target * 32768 / (rms or 1), 0.97 * 32768 / (np.max(np.abs(x)) or 1))
    return x * g

def words(text):
    return [w for w in re.split(r'\s+', text.replace('…', ' ').replace('·', ' ')) if re.search(r'[A-Za-z0-9]', w)]

def clip(text, voice, k):
    if k < 3:
        x = trim(pcm(synth(text, voice, RATES[k])))
    else:  # word by word: each word on its own, joined with a pause
        gap = np.zeros(int(WORD_GAP * SR), np.float32); parts = []
        for w in words(text) or [text]:
            parts += [trim(pcm(synth(w, voice, WORD_RATE)), 0.02, 0.04), gap]
        x = np.concatenate(parts[:-1])
        x = np.concatenate([np.zeros(int(0.05 * SR), np.float32), x, np.zeros(int(0.08 * SR), np.float32)])
    x = level(x)
    n = int(0.008 * SR); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    return np.clip(x, -32767, 32767).astype(np.int16)

def enc(x, path):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-b:a', '64k', path], input=x.tobytes(), check=True)

def texts():
    sprite = os.path.join(A, 'map.sprite.json')
    t = list(json.load(open(sprite)).keys())
    js = "eval(require('fs').readFileSync(process.argv[1],'utf8')+';console.log(JSON.stringify(BOT))')"
    bot = json.loads(subprocess.check_output(['node', '-e', js, os.path.join(ROOT, 'bot.js')]))
    for b in bot.values():
        t.append(b['opener']); t += [d[0] for d in b.get('demo', [])]
    seen, out = set(), []
    for x in t:
        if x not in seen: seen.add(x); out.append(x)
    return out

def samples():
    d = os.path.join(A, 'samples'); os.makedirs(d, exist_ok=True)
    line = "Hello! My name is Sara. I'm from Tehran, and I work as a nurse in Dubai."
    for v in SAMPLE_VOICES:
        enc(clip(line, 'en-US-Chirp3-HD-' + v, 0), os.path.join(d, v + '.mp3'))
        enc(clip('Could you speak a little more slowly, please?', 'en-US-Chirp3-HD-' + v, 1), os.path.join(d, v + '-slow.mp3'))
    print('samples in', d)

def main(voice):
    os.makedirs(OUT, exist_ok=True)
    T = texts(); cid = lambda t: hashlib.sha1((voice + '|' + t).encode()).hexdigest()[:10]
    def one(t):
        i = cid(t); durs = []
        for k in range(4):
            p = os.path.join(OUT, i + ('' if k == 0 else '-%d' % k) + '.mp3')
            x = clip(t, voice, k); enc(x, p); durs.append(round(len(x) / SR, 3))
        return t, [i] + durs
    with ThreadPoolExecutor(6) as ex: res = dict(ex.map(one, T))
    keep = {v[0] for v in res.values()}
    for f in os.listdir(OUT):  # drop clips of the previous voice
        if f.split('-')[0].split('.')[0] not in keep: os.remove(os.path.join(OUT, f))
    with open(os.path.join(A, 'map.js'), 'w') as f:
        f.write('// Generated by tools/build_audio_google.py (%s): text -> [clip id, natural, slow, slower, word-by-word durations]\n' % voice)
        f.write('const AUDIO_MAP = %s;\n' % json.dumps(res, ensure_ascii=False, separators=(',', ':')))
    print('texts', len(res), 'clips', 4 * len(res))

if __name__ == '__main__':
    if '--samples' in sys.argv: samples()
    else: main(sys.argv[1] if len(sys.argv) > 1 else 'en-US-Chirp3-HD-Kore')
