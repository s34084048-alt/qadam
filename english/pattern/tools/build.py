"""Builds the pattern course: data.js, img/ and audio/ from the content-*.txt files.

Usage (from english/pattern):
  python3 tools/build.py data  <piper voice.onnx> <fluent-emoji-3d assets dir>
  python3 tools/build.py audio <kokoro-v1.0.onnx> <voices-v1.0.bin>

Content format:  # LEVEL | fa    ## unit en | fa | emoji    = frame with ___ | fa | tip
                 R right reply | fa || wrong reply | fa      - piece | fa | emoji  (8 per frame)
content-set2-*.txt and content-set3-*.txt add pieces (20 in every frame); content-set4-*.txt brings it to 30: LEVEL-unit-frame: piece|fa|emoji; ...:  @ LEVEL-unit-frame, then 8 and 4 more, and
                 V code sentence with ___ ~my>her   the same frame changed (question, past ...); codes in app.js
content-rules-*.txt say the rule of a frame, replace its V lines and add a conversation (format at the top of content-rules-a1.txt).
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

# The structures (grammar/) each unit stands on: the first one before its first frame, and so on. A structure is a lesson of the path where it is first named, later it is only mentioned.
NEEDS = {'A1': '1 8 14|12 15|4|3 6 7|9|10|11 13 14|8 4 3|11 12|14 1|5|2|1 12',
         'A2': 'A1-8 1|A1-10 10|A1-15 2|13|8 14|5 3|4|6|A1-9 A1-7|9|11 12|7',
         'B1': '7|1|14|3 2|15|8 6|4|5|11|9 10|12|13', 'B2': '16|2 9|1 3 4|6|7 8|17 12|13|11|15|14|10|5', 'C1': '6 11|9|3|5|8|10|7|13|2|1|4|12'}
WHO = {'I': 'با I بگو', 'U': 'با you بگو', 'E': 'با he بگو', 'H': 'با she بگو', 'W': 'با we بگو', 'T': 'با they بگو', 'k': 'با this بگو', 'r': 'با that بگو',
       'u': 'بگو مال تو', 'e': 'بگو مال او (مرد)', 'h': 'بگو مال او (زن)', 'w': 'بگو مال ما', 't': 'بگو مال آن‌ها', 'D': 'مؤدبانه‌تر بگو', 'P': 'ببر به گذشته', 'F': 'ببر به آینده'}
def label(c):
    if c in ('S', 'N', 'A'): return {'S': 'سؤالی کن', 'N': 'منفی کن', 'A': 'مثبت کن'}[c]
    assert c[0] in WHO and c[1:] in ('', 'S', 'N'), c
    return WHO[c[0]] + {'': '', 'S': '، سؤالی', 'N': '، منفی'}[c[1:]]
def line(t, fa, why): # one line of a conversation; [right|wrong] is a choice
    m = re.match(r'(.*?)\[(.+?)\|(.+?)\](.*)$', t); assert ('[' in t) == bool(m), t
    return [m[1], [m[2], m[3]], m[4], fa, why] if m else [t, None, '', fa, why]
def said(c): return c[0] + (c[1][0] if c[1] else '') + c[2]
EARLY = [('A1', 99, r"\b(was|were|did|didn't|wasn't|weren't|will|won't|would|could|couldn't|should|shall|must|been)\b|\w'll\b|\b(went|saw|had|got|made|took|gave)\b|\b\w+(er|re) than\b"),
         ('A2', 12, r"\bshould"), ('A2', 8, r"\b(will|won't)\b|\w'll\b"), ('A2', 6, r"\bgoing to (?!the)|\b(went|saw|had|got|made|took|gave|forgot|bought|been)\b|(?<!turn )(?<!turned )\bleft\b"), ('A2', 3, r"\bdid(n't)?\b"),
         ('A2', 4, r"\bcould"), ('A2', 11, r"\bthe most\b|\w+er than\b"), ('A2', 99, r"\bif\b.*\bwould|\bhad been\b|\bwould have\b")]
OKAY = ("Don't worry, I won't", "Sure, I will", "Got it.")
def rules(levels):
    F = {'%s-%d-%d' % (l['id'], a, b): f for l in levels for a, u in enumerate(l['units'], 1) for b, f in enumerate(u['f'], 1)}
    for l in levels:
        need = NEEDS[l['id']].split('|'); assert len(need) <= len(l['units']), l['id']
        for u, n in zip(l['units'], need): u['g'] = [x if '-' in x else l['id'] + '-' + x for x in n.split()]
    errs = []
    for fn in ('content-rules-a1.txt', 'content-rules-a2.txt', 'content-rules-b.txt'):
        at = None
        for n, ln in enumerate(open(os.path.join(HERE, fn), encoding='utf-8'), 1):
            ln = ln.strip()
            if not ln or ln[0] == '#': continue
            try:
                if ln.startswith('@ '): key = ln[2:]; at = F[key]; assert 'fresh' not in at; at['fresh'] = 1; at['v'] = []; continue
                k, r = ln.split(' ', 1)
                if k == 'W': at['w'] = r
                elif k == 'V':
                    m = re.match(r'(?::(.+?):|([A-Za-z]+)) (.+?)(?: ~(\S+))?$', r); assert m and m[3].count('___') == 1
                    at['v'].append([m[2] or 'X', m[3], dict(x.split('>') for x in m[4].split(',')) if m[4] else {}, m[1] or label(m[2])])
                elif k in 'AB': t, fa, why = split(re.sub(r'\|(?=[^\[\]]*\])', '¦', r)); at.setdefault('c', []).append([k] + line(t.replace('¦', '|'), fa, why))
                else: raise ValueError('unknown line')
            except Exception as x: errs.append('%s:%d %r %s' % (fn, n, x, ln))
    for k, f in F.items():
        f.pop('fresh', None); lv, un = k.split('-')[0], int(k.split('-')[1])
        if lv in ('A1', 'A2') and not ('w' in f and len(f['c']) == 4 and 2 <= len(f['v']) <= 8): errs.append('no rule for ' + k)
        texts = [vary(f['en'], v, f['s'][0][0]) for v in f['v']]
        if len(set(texts)) < len(texts) or len({v[3] if len(v) > 3 else v[0] + v[1] for v in f['v']}) < len(texts) or fill(f['en'], f['s'][0][0]) in texts: errs.append('two forms alike in ' + k)
        for t in [v[1] for v in f['v']] + [said(c[1:]) for c in f.get('c', [])] + [f['r'][0]] + [f['en']]:
            for el, eu, rx in EARLY:
                if el == lv and un < eu and re.search(rx, t, re.I) and not any(o in t for o in OKAY): errs.append('%s uses later grammar: %s' % (k, t))
    if errs: raise SystemExit('\n'.join(errs))
def talk(f): return [('@' if c[0] == 'B' else '') + said(c[1:]) for c in f.get('c', [])]
def talkpack(ts): return 'c' + h('|'.join(ts))

SPOKEN = {'یک': 'یه', 'کوچک': 'کوچیک', 'کتابخانه': 'کتابخونه', 'آشپزخانه': 'آشپزخونه', 'خانه': 'خونه', 'مهربانی': 'مهربونی', 'ارزان': 'ارزون', 'آرام': 'آروم', 'نان': 'نون', 'باران': 'بارون', 'رودخانه': 'رودخونه', 'کارخانه': 'کارخونه', 'صبحانه': 'صبحونه', 'خواندن': 'خوندن', 'جوان': 'جوون'}
def spoken(t): return re.sub(r'(?<![\u0600-\u06ff\u200c])(%s)(?![\u0600-\u06ff])' % '|'.join(SPOKEN), lambda m: SPOKEN[m[1]], t) # one register everywhere
GENDER = [(r'\b(he|him|his)\b', 'او (مرد)'), (r'\b(she|her)\b', 'او (زن)')]
def person(en, fa): # Persian has one word for he and she: say which one
    g = [t for r, t in GENDER if re.search(r, en, re.I)]
    if len(g) != 1 or '(مرد)' in fa or '(زن)' in fa: return fa
    return re.sub(r'(?<![\u0600-\u06ff\u200c])(او|اون)(?![\u0600-\u06ff\u200c])(?! (نامه|سؤال|روز|موقع|کار|خونه|جمع|بحث|رستوران|سریال|رمان|یکی))', g[0], fa, count=1)
def fixes(levels):
    F = {'%s-%d-%d' % (l['id'], a, b): f for l in levels for a, u in enumerate(l['units'], 1) for b, f in enumerate(u['f'], 1)}; at, pre, own, used = None, '', {}, set()
    def close():
        if at: at['s'] = [[p[0], own.get(p[0]) or pre + p[1], *p[2:]] for p in at['s']]; assert set(own) <= {p[0] for p in at['s']}, (at['en'], set(own) - {p[0] for p in at['s']})
    for ln in open(os.path.join(HERE, 'fix-fa.txt'), encoding='utf-8'):
        ln = ln.rstrip('\n')
        if not ln or ln[0] == '#': continue
        if ln[0] == '@': close(); k = ln[2:]; assert k not in used, k; used.add(k); at, pre, own = F[k], '', {}
        elif ln[:2] == '= ': at['fa'] = ln[2:]; assert ln.count('___') == 1
        elif ln[:2] == '+ ': pre = ln[2:]
        else: e, f = ln.split(' | '); own[e] = f
    close()
    for f in F.values():
        f['fa'] = person(f['en'], spoken(f['fa']))
        for p in f['s']: p[1] = person(p[0], spoken(p[1]))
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
    more(levels); fixes(levels); rules(levels)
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
def wid(w): return h('w2:' + w) # a word by itself
def slowpack(ts): return 'q2' + h('|'.join(ts)) # a new name whenever the way of reading changes: phones keep these files
def pack(ts): return 'p' + h('|'.join(ts))
def vocab(levels):
    ws = {}
    for t in sentences(levels) + [t for f in every(levels) for k in PARTS for t in changed(f, k)] + [said(c[1:]) for f in every(levels) for c in f.get('c', [])]:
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
        if 'c' in f: f['t'] = talkpack(talk(f))
        f['r'].append(h(f['r'][0]))
        f['s'] = [[en, fa, img(e), h(fill(f['en'], en)) if i < SINGLE else '', bp.persian(v, fill(f['en'], en))] for i, (en, fa, e) in enumerate(f['s'])]
    # one difficulty tag per word: the sound Persian speakers most often miss in it
    W = {}
    for w in vocab(L):
        W[w] = [wid(w), bp.persian(v, w), sound(v, w)]
    with open(os.path.join(ROOT, 'data.js'), 'w', encoding='utf-8') as o:
        d = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
        o.write('// Generated by tools/build.py from tools/content-*.txt\n')
        o.write('// piece: [en, fa, picture, clip id, pronunciation]; r: [right, fa, wrong, fa, clip id]; word: [clip id, pronunciation, sound tag]\n')
        o.write('// v: changed frames [kind, frame, pronoun swaps, task]; w: the rule; c: conversation [speaker, before, [right, wrong], after, fa, why], sound in pack t; g: structures of the unit; p: the clips of the changed sentences, in packs of eight; q: the slow clips, packed the same way; n: the clips of the examples from the 21st on\n')
        o.write('const LEVELS=%s;\nconst WORDS=%s;\n' % (d(L), d(W)))
    print('sentences', len(sentences(L)), 'words', len(W), 'pictures', len(os.listdir(imgdir)))

SLOWER = 1.6 # a slow clip lasts at least this many times as long as the normal one: 1.1, as it once was for short sentences, cannot be heard
def draw(k, x, normal): return k.stretch(x, min(1.5, SLOWER * normal / len(x))) # the words themselves are drawn out, too

def job(j, out=os.path.join(ROOT, 'audio')):
    import build_audio_kokoro as k, numpy as np
    kind, text = j
    def pad(x): return np.concatenate([np.zeros(1200, np.float32), x, np.zeros(1900, np.float32)])
    def put(x, name):
        x = np.clip(k.level(pad(x)), -32767, 32767).astype(np.int16); tmp = os.path.join(out, name + '.tmp.mp3')
        k.enc(x, tmp); os.replace(tmp, os.path.join(out, name + '.mp3'))
    have = lambda n: os.path.exists(os.path.join(out, n + '.mp3'))
    if kind == 'c': # a conversation: its lines at normal speed, then slowly; '@' marks the other speaker
        name = os.path.join(out, talkpack(text) + '.bin')
        if os.path.exists(name): return
        import struct
        bits = []
        for slowly in (0, 1):
            for n, t in enumerate(text):
                v = 'am_michael' if t[0] == '@' else 'af_heart'; t = t.lstrip('@'); k.VOICE = v; k.say.cache_clear(); x = k.trim(k.say(t, .92), .02, .05)
                if slowly:
                    z = np.zeros(int(.38 * k.SR), np.float32); y = np.concatenate([y for p in k.phrases(t, 3) for y in (k.trim(k.say(p, .82), .02, .05), z)][:-1]); x = draw(k, y, len(x))
                tmp = talkpack(text) + '-%d%d' % (slowly, n); put(x, tmp); tmp = os.path.join(out, tmp + '.mp3'); bits.append(open(tmp, 'rb').read()); os.remove(tmp)
                k.VOICE = 'af_heart'; k.say.cache_clear()
        open(name + '.tmp', 'wb').write(struct.pack('<%dI' % len(bits), *map(len, bits)) + b''.join(bits)); os.replace(name + '.tmp', name)
        return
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
        if not have(wid(text)): put(k.word(text, 1.25), wid(text))
        return
    if not have(h(text)): put(k.trim(k.say(text, .92), .02, .05), h(text))

def audio(model, voices):
    from multiprocessing import Pool
    import build_audio_kokoro as k
    L = parse(); out = os.path.join(ROOT, 'audio'); os.makedirs(out, exist_ok=True)
    jobs = [('s', t) for t in dict.fromkeys(singles(L))] + [('p', tuple(rest(f))) for f in every(L)] + [('r', f['r'][0]) for f in every(L)] + [('c', tuple(talk(f))) for f in every(L) if 'c' in f] + [('w', w) for w in vocab(L)] + [('p', tuple(changed(f, k_))) for f in every(L) for k_ in PARTS] + [('q', tuple(slow(f, k_))) for f in every(L) for k_ in PARTS]
    with Pool(4, k.init, (model, voices)) as pool:
        for n, _ in enumerate(pool.imap_unordered(job, jobs, chunksize=4), 1):
            if n % 100 == 0: print(n, '/', len(jobs), flush=True)
    keep = {h(t) for k_, t in jobs if k_ in 'sr'} | {slowpack(t) for k_, t in jobs if k_ == 'q'} | {pack(t) for k_, t in jobs if k_ == 'p'} | {talkpack(t) for k_, t in jobs if k_ == 'c'} | {wid(t) for k_, t in jobs if k_ == 'w'}
    for f in os.listdir(out):
        if os.path.splitext(f)[0] not in keep and f[0] != 'l': os.remove(os.path.join(out, f))
    print('done', len(os.listdir(out)), 'files')

if __name__ == '__main__':
    {'data': data, 'audio': audio}[sys.argv[1]](*sys.argv[2:])
