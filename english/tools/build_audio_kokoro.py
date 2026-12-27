"""Records every lesson clip with Kokoro (af_heart, Apache-2.0), paced the way a teacher slows down.

The slow tiers are read at the natural speed in short phrases with pauses between them, as a teacher
would dictate, and each phrase is then drawn out without changing the pitch until the tier is really
slower than the one before (LONGER). Asking the voice itself for a lower speed does not work: it puts
a stray vowel in front of short texts, and a tenth slower cannot be heard.
  tier 0  natural      whole sentence, speed 0.9
  tier 1  slow         phrases of up to 4 words, 0.35 s pauses
  tier 2  slower       phrases of up to 2 words, 0.5 s pauses
  tier 3  word by word 0.6 s pauses
Phrases never end on a word that leans on the next one (a, the, to, my, ...).

Writes, like build_audio_google.py, audio/c/<id>[-k].mp3 and audio/map.js (text -> [id, d0..d3]).
Texts: every entry of audio/map.sprite.json plus the speaking partner's prepared lines (bot.js).
Usage: python3 tools/build_audio_kokoro.py path/to/kokoro-v1.0.onnx path/to/voices-v1.0.bin
"""
import hashlib, json, os, re, sys
from functools import lru_cache
from multiprocessing import Pool
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_audio_google import A, OUT, SR, trim, level, enc, texts, words  # shared clip helpers

VOICE = 'af_heart'
TIERS = [None, (4, 1.2, 0.35), (2, 1.25, 0.5), (1, 1.3, 0.6)]  # (phrase words, drawn out at least, pause)
LONGER = [1, 1.45, 1.8, 2.2]  # each tier lasts at least so many times as long as the natural one
SOLO = 1.1  # a single word: times the voice's own speed
LEAN = set('a an the to of in on at for with from by my your his her our their its is are am was were be and or but i you we they he she it this that these those very'.split())
TTS = None

def init(model, voices):
    global TTS
    from kokoro_onnx import Kokoro
    import onnxruntime as ort
    o = ort.SessionOptions(); o.intra_op_num_threads = 1; o.inter_op_num_threads = 1 # one process per core: more threads only fight
    TTS = Kokoro.from_session(ort.InferenceSession(model, o, providers=['CPUExecutionProvider']), voices)

@lru_cache(400)
def say(text, speed): # the same word comes back in every tier
    a, sr = TTS.create(text, voice=VOICE, speed=speed, lang='en-us')
    assert sr == SR
    return a.astype(np.float32) * 32767

def stretch(x, f):
    """The same voice and pitch, f times as long (Rubber Band: pip install pedalboard)."""
    if f <= 1.02: return x
    from pedalboard import time_stretch
    y = time_stretch(x.astype(np.float32) / 32768, SR, stretch_factor=1 / f)[0] * 32768
    return y * np.sqrt(np.mean(x ** 2) / np.mean(y ** 2))

def word(text, f):
    """One word, read at the natural speed and then drawn out. Asked for a lower speed, the voice puts a stray
    vowel in front of so short a text: "fire" came out as "a fire" in half of the words."""
    return stretch(trim(say(text, 1.0), .02, .05), f)

def phrases(text, n):
    """Split at punctuation first, then into runs of at most n words (kept with their punctuation)."""
    out = []
    for part in re.split(r'(?<=[,.!?;:])\s+', text.strip()):
        ws, cur = part.split(), []
        for i, w in enumerate(ws):
            cur.append(w)
            # never end a phrase on a word that leans on the next one ("a", "the", "to", ...)
            if len(cur) >= n and not (n > 1 and w.lower() in LEAN and i + 1 < len(ws)):
                out.append(' '.join(cur)); cur = []
        if cur: out.append(' '.join(cur))
    return [p for p in out if re.search(r'[A-Za-z0-9]', p)]

def clip(text, k, natural=0): # natural: length of tier 0
    if len(words(text)) <= 1:
        x = word(text, SOLO * LONGER[k])
    elif not k:
        x = trim(say(text, 0.9))
    else:
        n, f, gap = TIERS[k]; ps = [trim(say(p, 1.0), 0.02, 0.05) for p in phrases(text, n)]
        f = max(f, min(1.9, (LONGER[k] * natural - gap * SR * (len(ps) - 1)) / sum(map(len, ps))))
        z = np.zeros(int(gap * SR), np.float32); x = np.concatenate([y for p in ps for y in (stretch(p, f), z)][:-1])
    if k or len(words(text)) <= 1: x = np.concatenate([np.zeros(int(0.05 * SR), np.float32), x, np.zeros(int(0.08 * SR), np.float32)])
    x = level(x)
    m = int(0.008 * SR); x[:m] *= np.linspace(0, 1, m); x[-m:] *= np.linspace(1, 0, m)
    return np.clip(x, -32767, 32767).astype(np.int16)

def cid(t):
    return hashlib.sha1(('kokoro3|' + VOICE + '|' + t).encode()).hexdigest()[:10]

def one(t):
    i = cid(t); durs = []; first = 0
    for k in range(4):
        p = os.path.join(OUT, i + ('' if k == 0 else '-%d' % k) + '.mp3')
        x = clip(t, k, first); first = first or len(x); enc(x, p); durs.append(round(len(x) / SR, 3))
    return t, [i] + durs

def main(model, voices):
    os.makedirs(OUT, exist_ok=True)
    T = texts()
    with Pool(4, init, (model, voices)) as pool:
        res = {}
        for n, (t, e) in enumerate(pool.imap_unordered(one, T, chunksize=4), 1):
            res[t] = e
            if n % 100 == 0: print(n, '/', len(T), flush=True)
    res = {t: res[t] for t in T}
    keep = {v[0] for v in res.values()}
    for f in os.listdir(OUT):  # drop clips of the previous build
        if f.split('-')[0].split('.')[0] not in keep: os.remove(os.path.join(OUT, f))
    with open(os.path.join(A, 'map.js'), 'w') as f:
        f.write('// Generated by tools/build_audio_kokoro.py (%s): text -> [clip id, natural, slow, slower, word-by-word durations]\n' % VOICE)
        f.write('const AUDIO_MAP = %s;\n' % json.dumps(res, ensure_ascii=False, separators=(',', ':')))
    print('texts', len(res), 'clips', 4 * len(res))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
