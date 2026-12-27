"""Builds the pattern course: data.js, img/ and audio/ from the content-*.txt files.

Usage (from english/pattern):
  python3 tools/build.py data  <piper voice.onnx> <fluent-emoji-3d assets dir>
  python3 tools/build.py audio <kokoro-v1.0.onnx> <voices-v1.0.bin>

Content format:  # LEVEL | fa    ## unit en | fa | emoji    = frame with ___ | fa | tip
                 R right reply | fa || wrong reply | fa      - piece | fa | emoji  (8 per frame)
content-set2-*.txt and content-set3-*.txt add pieces (20 in every frame); content-set4-*.txt brings it to 30: LEVEL-unit-frame: piece|fa|emoji; ...:  @ LEVEL-unit-frame, then 8 and 4 more, and
                 V code sentence with ___ ~my>her   the same frame changed (question, past ...); codes in app.js
Pictures: Microsoft Fluent Emoji 3D (MIT). Voice: Kokoro-82M af_heart (Apache-2.0).
"""
import hashlib, json, os, re, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(os.path.dirname(ROOT), 'tools'))

h = lambda s: hashlib.sha1(('olgoo1|' + s).encode()).hexdigest()[:9]
split = lambda s: [x.strip() for x in s.split('|')]
bare = lambda w: re.sub(r"^[^A-Za-z0-9]+|[^A-Za-z0-9]+$", '', w.replace('’', "'")).lower()
def fill(frame, piece):
    s = frame.replace('___', piece)
    return s[0].upper() + s[1:]

# A changed frame: 'my>her' swaps pronouns inside the piece; a piece that opened a sentence loses its capital.
def vary(frame, v, piece):
    for a, b in v[2].items(): piece = re.sub(r'\b%s\b' % a, b, piece)
    opened = re.search(r'(^|\. )___', frame)
    if opened and not v[1].startswith('___') and not re.match(r"I\b", piece): piece = piece[0].lower() + piece[1:]
    return fill(v[1], piece)
N = 30 # examples in every frame
def more(levels):
    at, seen, done = None, set(), set()
    F = {'%s-%d-%d' % (l['id'], a, b): f for l in levels for a, u in enumerate(l['units'], 1) for b, f in enumerate(u['f'], 1)}
    for fn in ('content-set2-a.txt', 'content-set2-b.txt', 'content-set2-c.txt', 'content-set3-a.txt', 'content-set3-b.txt', 'content-set3-c.txt'):
        for n, ln in enumerate(open(os.path.join(HERE, fn), encoding='utf-8'), 1):
            ln = ln.strip()
            if not ln: continue
            if ln.startswith('@ '): at = F[ln[2:]]; key = (fn[:12], ln); assert key not in seen, key; seen.add(key); at.setdefault('v', [])
            elif ln.startswith('V '):
                m = re.match(r'V ([A-Z]) (.+?)(?: ~(\S+))?$', ln); assert m and m[2].count('___') == 1, '%s:%d %s' % (fn, n, ln)
                at['v'].append([m[1], m[2], dict(x.split('>') for x in m[3].split(',')) if m[3] else {}])
            else:
                x = split(ln); assert len(x) == 3, '%s:%d %s' % (fn, n, ln); at['s'].append(x)
    for fn in ('content-set4-a.txt', 'content-set4-b.txt'):
        for ln in open(os.path.join(HERE, fn), encoding='utf-8'):
            if not ln.strip(): continue
            k, r = ln.strip().split(': ', 1); r = [split(x) for x in r.split(';')]; assert len(r) == 10 and all(len(x) == 3 and all(x) for x in r) and k not in done, ln; done.add(k); F[k]['s'] += r
    assert not set(F) - done, sorted(set(F) - done)
    for s in ('content-set2', 'content-set3'): assert not set(F) - {l[2:] for a, l in seen if a == s}, sorted(set(F) - {l[2:] for a, l in seen if a == s})

def parse():
    levels, errs = [], []
    for fn in ('content-a1.txt', 'content-a2-b1.txt', 'content-b2-c1.txt', 'content-more-1.txt', 'content-more-2.txt', 'content-it-is.txt'):
        for n, ln in enumerate(open(os.path.join(HERE, fn), encoding='utf-8'), 1):
            ln = ln.strip()
            if not ln: continue
            try:
                if ln.startswith('## '):
                    en, fa, e = split(ln[3:]); levels[-1]['units'].append({'en': en, 'fa': fa, 'e': e, 'f': []})
                elif ln.startswith('# '):
                    lid, fa = split(ln[2:]); old = [l for l in levels if l['id'] == lid]  # a later file adds units to the same level
                    if old: levels.remove(old[0]); levels.append(old[0])
                    else: levels.append({'id': lid, 'fa': fa, 'units': []})
                elif ln.startswith('= '):
                    en, fa, tip = split(ln[2:]); assert en.count('___') == 1 == fa.count('___')
                    levels[-1]['units'][-1]['f'].append({'en': en, 'fa': fa, 'tip': tip, 's': []})
                elif ln.startswith('R '):
                    a, b = ln[2:].split('||'); levels[-1]['units'][-1]['f'][-1]['r'] = split(a) + split(b)
                elif ln.startswith('- '):
                    levels[-1]['units'][-1]['f'][-1]['s'].append(split(ln[2:]))
                else: raise ValueError('unknown line')
            except Exception as x: errs.append('%s:%d %r %s' % (fn, n, x, ln))
    levels.sort(key=lambda l: l['id'])
    if errs: raise SystemExit('\n'.join(errs))
    more(levels)
    for l in levels:
        for u in l['units']:
            assert len(u['f']) == 3, u['en']
            for f in u['f']:
                if len(f['s']) != N or 'r' not in f or len(f['r']) != 4 or len(f['v']) < 2: errs.append('shape ' + f['en'])
                for i in (0, 1):
                    d = [p[i] for p in f['s']]
                    if len(set(d)) != N: errs.append('repeated in %s: %s' % (f['en'], [x for x in set(d) if d.count(x) > 1]))
    if errs: raise SystemExit('\n'.join(errs))
    return levels

def every(levels):
    for l in levels:
        for u in l['units']:
            for f in u['f']: yield f
def sentences(levels): return [fill(f['en'], p[0]) for f in every(levels) for p in f['s']]
SINGLE = 20 # the first twenty examples are files of their own, the rest one pack: a site may not have too many files
def rest(f): return [fill(f['en'], p[0]) for p in f['s'][SINGLE:]]
def singles(levels): return [fill(f['en'], p[0]) for f in every(levels) for p in f['s'][:SINGLE]]
def changed(f, part): # one changed sentence per piece; the kinds take turns
    return [vary(f['en'], f['v'][i % len(f['v'])], f['s'][part * 8 + i][0]) for i in range(min(8, N - part * 8))] # the last pack is shorter
PARTS = range((N + 7) // 8)
def slow(f, part): return [fill(f['en'], p[0]) for p in f['s'][part * 8:part * 8 + 8]] # said slowly, phrase by phrase
def slowpack(ts): return 'q2' + h('|'.join(ts)) # a new name whenever the way of reading changes: phones keep these files
def pack(ts): return 'p' + h('|'.join(ts))
def vocab(levels):
    ws = {}
    for t in sentences(levels) + [t for f in every(levels) for k in PARTS for t in changed(f, k)]:
        for w in t.split():
            if bare(w): ws.setdefault(bare(w), None)
    return list(ws)

def sound(v, w):
    ipa = ''.join(''.join(s) for s in v.phonemize(w))
    p = re.sub('[ˈˌ]', '', ipa)
    tag = ('th' if re.search('[θð]', p) else 'st' if re.match('s[ptkmnlwf]', p) else 'w' if 'w' in p
           else 'v' if 'v' in p else 'ng' if 'ŋ' in p else 'ae' if 'æ' in p else 'i' if re.search('ɪ(?!ɹ)', p) and 'aɪ' not in p and 'eɪ' not in p and 'ɔɪ' not in p else 'r' if re.search('[ɹɚɝ]', p) else '')
    return tag

def data(voice, assets):
    from piper import PiperVoice
    from PIL import Image
    import build_pron as bp
    L = parse(); v = PiperVoice.load(voice)
    byname = {f[:-5].replace('-fe0f', ''): f for f in os.listdir(assets) if f.endswith('.webp')}
    imgdir = os.path.join(ROOT, 'img'); os.makedirs(imgdir, exist_ok=True)  # the other sections use pictures from here too: nothing is deleted
    def img(e):
        k = '-'.join('%x' % ord(c) for c in e if ord(c) != 0xfe0f)
        if k not in byname: raise SystemExit('no picture for %s (%s)' % (e, k))
        out = os.path.join(imgdir, k + '.webp')
        if not os.path.exists(out):
            Image.open(os.path.join(assets, byname[k])).convert('RGBA').resize((200, 200), Image.LANCZOS).save(out, quality=82, method=6)
        return k
    for u in (u for l in L for u in l['units']): u['e'] = img(u['e'])
    for f in every(L):
        f['p'] = [pack(changed(f, k)) for k in PARTS]; f['q'] = [slowpack(slow(f, k)) for k in PARTS]; f['n'] = pack(rest(f))
        f['r'].append(h(f['r'][0]))
        f['s'] = [[en, fa, img(e), h(fill(f['en'], en)) if i < SINGLE else '', bp.persian(v, fill(f['en'], en))] for i, (en, fa, e) in enumerate(f['s'])]
    # one difficulty tag per word: the sound Persian speakers most often miss in it
    W = {}
    for w in vocab(L):
        W[w] = [h('w:' + w), bp.persian(v, w), sound(v, w)]
    with open(os.path.join(ROOT, 'data.js'), 'w', encoding='utf-8') as o:
        d = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
        o.write('// Generated by tools/build.py from tools/content-*.txt\n')
        o.write('// piece: [en, fa, picture, clip id, pronunciation]; r: [right, fa, wrong, fa, clip id]; word: [clip id, pronunciation, sound tag]\n')
        o.write('// v: changed frames [kind, frame, pronoun swaps]; p: the clips of the changed sentences, in packs of eight; q: the slow clips, packed the same way; n: the clips of the examples from the 21st on\n')
        o.write('const LEVELS=%s;\nconst WORDS=%s;\n' % (d(L), d(W)))
    print('sentences', len(sentences(L)), 'words', len(W), 'pictures', len(os.listdir(imgdir)))

SLOWER = 1.6 # a slow clip lasts at least this many times as long as the normal one: 1.1, as it once was for short sentences, cannot be heard
def draw(k, x, normal):
    """Draw the words out until the clip is slow enough. (Asking the voice itself for a lower speed puts a stray vowel before the first word.)"""
    import numpy as np
    f = min(1.5, SLOWER * normal / len(x))
    if f <= 1.02: return x
    from pedalboard import time_stretch # Rubber Band: same pitch, clean consonants
    y = time_stretch(x.astype(np.float32) / 32768, k.SR, stretch_factor=1 / f)[0] * 32768
    return y * np.sqrt(np.mean(x ** 2) / np.mean(y ** 2))

def job(j, out=os.path.join(ROOT, 'audio')):
    import build_audio_kokoro as k, numpy as np
    kind, text = j
    def pad(x): return np.concatenate([np.zeros(1200, np.float32), x, np.zeros(1900, np.float32)])
    def put(x, name):
        x = np.clip(k.level(pad(x)), -32767, 32767).astype(np.int16); tmp = os.path.join(out, name + '.tmp.mp3')
        k.enc(x, tmp); os.replace(tmp, os.path.join(out, name + '.mp3'))
    have = lambda n: os.path.exists(os.path.join(out, n + '.mp3'))
    if kind in 'pq': # several clips in one file: as many little-endian uint32 sizes, then the mp3s
        pid = (pack if kind == 'p' else slowpack)(text); name = os.path.join(out, pid + '.bin')
        if os.path.exists(name): return
        import struct
        bits = []
        for n, t in enumerate(text):
            tmp = pid + '-%d' % n; ready = os.path.join(out, h(t) + '-s.mp3')
            if kind == 'q' and os.path.exists(ready): bits.append(open(ready, 'rb').read()); continue
            if kind == 'p': x = k.trim(k.say(t, .92), .02, .05)
            else:
                z = np.zeros(int(.38 * k.SR), np.float32); x = np.concatenate([y for p in k.phrases(t, 3) for y in (k.trim(k.say(p, .82), .02, .05), z)][:-1])
                x = draw(k, x, len(k.trim(k.say(t, .92), .02, .05)))
            put(x, tmp); tmp = os.path.join(out, tmp + '.mp3')
            bits.append(open(tmp, 'rb').read()); os.remove(tmp)
        open(name + '.tmp', 'wb').write(struct.pack('<%dI' % len(bits), *map(len, bits)) + b''.join(bits)); os.replace(name + '.tmp', name)
        return
    if kind == 'w':
        if not have(h('w:' + text)): put(k.trim(k.say(text, .8), .02, .05), h('w:' + text))
        return
    if not have(h(text)): put(k.trim(k.say(text, .92), .02, .05), h(text))

def audio(model, voices):
    from multiprocessing import Pool
    import build_audio_kokoro as k
    L = parse(); out = os.path.join(ROOT, 'audio'); os.makedirs(out, exist_ok=True)
    jobs = [('s', t) for t in dict.fromkeys(singles(L))] + [('p', tuple(rest(f))) for f in every(L)] + [('r', f['r'][0]) for f in every(L)] + [('w', w) for w in vocab(L)] + [('p', tuple(changed(f, k_))) for f in every(L) for k_ in PARTS] + [('q', tuple(slow(f, k_))) for f in every(L) for k_ in PARTS]
    with Pool(4, k.init, (model, voices)) as pool:
        for n, _ in enumerate(pool.imap_unordered(job, jobs, chunksize=4), 1):
            if n % 100 == 0: print(n, '/', len(jobs), flush=True)
    keep = {h(t) for k_, t in jobs if k_ in 'sr'} | {slowpack(t) for k_, t in jobs if k_ == 'q'} | {pack(t) for k_, t in jobs if k_ == 'p'} | {h('w:' + t) for k_, t in jobs if k_ == 'w'}
    for f in os.listdir(out):
        if os.path.splitext(f)[0] not in keep and f[0] != 'l': os.remove(os.path.join(out, f))
    print('done', len(os.listdir(out)), 'files')

if __name__ == '__main__':
    {'data': data, 'audio': audio}[sys.argv[1]](*sys.argv[2:])
