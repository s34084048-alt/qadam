"""Builds the pattern course: data.js, img/ and audio/ from the content-*.txt files.

Usage (from english/pattern):
  python3 tools/build.py data  <piper voice.onnx> <fluent-emoji-3d assets dir>
  python3 tools/build.py audio <kokoro-v1.0.onnx> <voices-v1.0.bin>

Content format:  # LEVEL | fa    ## unit en | fa | emoji    = frame with ___ | fa | tip
                 R right reply | fa || wrong reply | fa      - piece | fa | emoji  (8 per frame)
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

def parse():
    levels, errs = [], []
    for fn in ('content-a1.txt', 'content-a2-b1.txt', 'content-b2-c1.txt', 'content-more-1.txt', 'content-more-2.txt'):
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
    for l in levels:
        assert len(l['units']) == 12, l['id']
        for u in l['units']:
            assert len(u['f']) == 3, u['en']
            for f in u['f']:
                if len(f['s']) != 8 or 'r' not in f or len(f['r']) != 4: errs.append('shape ' + f['en'])
                for i in range(3):
                    if len({p[i] for p in f['s']}) != 8: errs.append('duplicate column %d in %s' % (i, f['en']))
    if errs: raise SystemExit('\n'.join(errs))
    return levels

def every(levels):
    for l in levels:
        for u in l['units']:
            for f in u['f']: yield f
def sentences(levels): return [fill(f['en'], p[0]) for f in every(levels) for p in f['s']]
def vocab(levels):
    ws = {}
    for t in sentences(levels):
        for w in t.split():
            if bare(w): ws.setdefault(bare(w), None)
    return list(ws)

def data(voice, assets):
    from piper import PiperVoice
    from PIL import Image
    import build_pron as bp
    L = parse(); v = PiperVoice.load(voice)
    byname = {f[:-5].replace('-fe0f', ''): f for f in os.listdir(assets) if f.endswith('.webp')}
    imgdir = os.path.join(ROOT, 'img'); shutil.rmtree(imgdir, ignore_errors=True); os.makedirs(imgdir)
    def img(e):
        k = '-'.join('%x' % ord(c) for c in e if ord(c) != 0xfe0f)
        if k not in byname: raise SystemExit('no picture for %s (%s)' % (e, k))
        out = os.path.join(imgdir, k + '.webp')
        if not os.path.exists(out):
            Image.open(os.path.join(assets, byname[k])).convert('RGBA').resize((200, 200), Image.LANCZOS).save(out, quality=82, method=6)
        return k
    for u in (u for l in L for u in l['units']): u['e'] = img(u['e'])
    for f in every(L):
        f['r'].append(h(f['r'][0]))
        f['s'] = [[en, fa, img(e), h(fill(f['en'], en)), bp.persian(v, fill(f['en'], en))] for en, fa, e in f['s']]
    # one difficulty tag per word: the sound Persian speakers most often miss in it
    W = {}
    for w in vocab(L):
        ipa = ''.join(''.join(s) for s in v.phonemize(w))
        p = re.sub('[ˈˌ]', '', ipa)
        tag = ('th' if re.search('[θð]', p) else 'st' if re.match('s[ptkmnlwf]', p) else 'w' if 'w' in p
               else 'v' if 'v' in p else 'ng' if 'ŋ' in p else 'ae' if 'æ' in p else 'i' if re.search('ɪ(?!ɹ)', p) and 'aɪ' not in p and 'eɪ' not in p and 'ɔɪ' not in p else 'r' if re.search('[ɹɚɝ]', p) else '')
        W[w] = [h('w:' + w), bp.persian(v, w), tag]
    with open(os.path.join(ROOT, 'data.js'), 'w', encoding='utf-8') as o:
        d = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
        o.write('// Generated by tools/build.py from tools/content-*.txt\n')
        o.write('// piece: [en, fa, picture, clip id, pronunciation]; r: [right, fa, wrong, fa, clip id]; word: [clip id, pronunciation, sound tag]\n')
        o.write('const LEVELS=%s;\nconst WORDS=%s;\n' % (d(L), d(W)))
    print('sentences', len(sentences(L)), 'words', len(W), 'pictures', len(os.listdir(imgdir)))

def job(j):
    import build_audio_kokoro as k, numpy as np
    kind, text = j; out = os.path.join(ROOT, 'audio')
    def pad(x): return np.concatenate([np.zeros(1200, np.float32), x, np.zeros(1900, np.float32)])
    def put(x, name):
        x = np.clip(k.level(pad(x)), -32767, 32767).astype(np.int16); tmp = os.path.join(out, name + '.tmp.mp3')
        k.enc(x, tmp); os.replace(tmp, os.path.join(out, name + '.mp3'))
    have = lambda n: os.path.exists(os.path.join(out, n + '.mp3'))
    if kind == 'w':
        if not have(h('w:' + text)): put(k.trim(k.say(text, .8), .02, .05), h('w:' + text))
        return
    if not have(h(text)): put(k.trim(k.say(text, .92), .02, .05), h(text))
    if kind == 's' and not have(h(text) + '-s'):
        z = np.zeros(int(.38 * k.SR), np.float32); parts = []
        for p in k.phrases(text, 3): parts += [k.trim(k.say(p, .82), .02, .05), z]
        put(np.concatenate(parts[:-1]), h(text) + '-s')

def audio(model, voices):
    from multiprocessing import Pool
    import build_audio_kokoro as k
    L = parse(); out = os.path.join(ROOT, 'audio'); os.makedirs(out, exist_ok=True)
    jobs = [('s', t) for t in dict.fromkeys(sentences(L))] + [('r', f['r'][0]) for f in every(L)] + [('w', w) for w in vocab(L)]
    with Pool(4, k.init, (model, voices)) as pool:
        for n, _ in enumerate(pool.imap_unordered(job, jobs, chunksize=4), 1):
            if n % 100 == 0: print(n, '/', len(jobs), flush=True)
    keep = {h(t) + e for k_, t in jobs for e in ('', '-s') if k_ != 'w'} | {h('w:' + t) for k_, t in jobs if k_ == 'w'}
    for f in os.listdir(out):
        if f[:-4] not in keep: os.remove(os.path.join(out, f))
    print('done', len(os.listdir(out)), 'files')

if __name__ == '__main__':
    {'data': data, 'audio': audio}[sys.argv[1]](*sys.argv[2:])
