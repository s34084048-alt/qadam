"""Builds the vocabulary, reading and writing sections: study-data.js and study/audio/*.bin from vocab-*.txt and readings-*.txt.
Usage (from english/pattern): python3 tools/build_study.py check | data <piper.onnx> <fluent-emoji-3d assets dir> | audio <kokoro.onnx> <voices.bin>
vocab:     # LEVEL | English title | Persian title | emoji     then  word|Persian|Example.|Persian of the example
readings:  # LEVEL    ## Title | Persian title | emoji    English line. | Persian    ? question | right | wrong | wrong
           ! Persian title | task | least number of words | useful phrases; ... | model answer
(run data after `build.py data`, which empties img/). A pack is the sizes (uint32) and then the clips: 24 for a theme (12 words, 12 examples), one a line for a reading."""
import glob, json, os, re, struct, sys
import build as b
OUT = os.path.join(b.ROOT, 'study', 'audio')
SPEED = {'A1': .82, 'A2': .87, 'B1': .92, 'B2': .97, 'C1': 1}
def lines(pat):
    for f in sorted(glob.glob(os.path.join(b.HERE, pat))):
        for ln in open(f, encoding='utf-8'):
            if ln.strip(): yield ln.strip()
def emoji(e): return '-'.join('%x' % ord(c) for c in e if ord(c) != 0xfe0f)
def themes():
    T, n = [], {}
    for ln in lines('vocab-*.txt'):
        if ln[0] == '#':
            lv, en, fa, e = b.split(ln[2:]); n[lv] = n.get(lv, 0) + 1; T.append(dict(id='%s-%d' % (lv, n[lv]), lv=lv, en=en, fa=fa, e=emoji(e), w=[]))
        else: T[-1]['w'].append([x.strip() for x in ln.split('|')])
    seen = set()
    for t in T:
        assert len(t['w']) == 12, (t['id'], len(t['w']))
        for w, fa, en, efa in t['w']:
            assert w.lower() not in seen, w; seen.add(w.lower()); assert gap(w, en), (w, en)
    return T
def gap(w, en): # where the word stands in its example; an ending after it stays visible
    m = re.search(r'\b' + re.escape(w) + r'(?=(?:s|es|d|ed|ing|r|er)?\b)', en, re.I); return [m.start(), m.end()] if m else None
def readings():
    R, W, lv = [], [], None
    for ln in lines('readings-*.txt'):
        if ln.startswith('## '): en, fa, e = b.split(ln[3:]); R.append(dict(id='%s-%d' % (lv, 1 + sum(r['lv'] == lv for r in R)), lv=lv, en=en, fa=fa, e=emoji(e), t=[], q=[]))
        elif ln[0] == '#': lv = ln[2:]
        elif ln[0] == '?': q = b.split(ln[2:]); assert len(q) == 4 and len(set(q)) == 4, ln; R[-1]['q'].append(q)
        elif ln[0] == '!':
            fa, task, n, ph, model = b.split(ln[2:]); assert len(model.split()) >= int(n), (fa, len(model.split()))
            W.append(dict(id='%s-%d' % (lv, 1 + sum(w['lv'] == lv for w in W)), lv=lv, fa=fa, task=task, n=int(n), ph=[p.strip() for p in ph.split(';')], m=model))
        else: t = b.split(ln); assert len(t) == 2, ln; R[-1]['t'].append(t)
    for r in R: assert len(r['q']) == 4 and len(r['t']) >= 8, r['en']
    return R, W
def clips(T, R): # pack name -> [(text, speed)]
    J = {}
    for t in T: t['a'] = 'v2' + b.h('|'.join(w[0] + w[2] for w in t['w'])); J[t['a']] = [(w[0], 'word') for w in t['w']] + [(w[2], SPEED[t['lv']]) for w in t['w']]
    for r in R: r['a'] = 'r' + b.h('|'.join(x[0] for x in r['t'])); J[r['a']] = [(x[0], SPEED[r['lv']]) for x in r['t']]
    return J
def job(j):
    import build_audio_kokoro as k, numpy as np
    name, ts = j; dst = os.path.join(OUT, name + '.bin'); bits = []
    if os.path.exists(dst): return
    for i, (t, sp) in enumerate(ts):
        x = np.concatenate([np.zeros(1200, np.float32), k.word(t, 1.28) if sp == 'word' else k.trim(k.say(t, sp), .02, .05), np.zeros(1900, np.float32)]); tmp = dst + '.%d.mp3' % i
        k.enc(np.clip(k.level(x), -32767, 32767).astype(np.int16), tmp); bits.append(open(tmp, 'rb').read()); os.remove(tmp)
    open(dst + '.part', 'wb').write(struct.pack('<%dI' % len(bits), *map(len, bits)) + b''.join(bits)); os.replace(dst + '.part', dst)
def main(cmd, *a):
    T = themes(); R, W = readings(); J = clips(T, R)
    if cmd == 'audio':
        from multiprocessing import Pool
        import build_audio_kokoro as k
        os.makedirs(OUT, exist_ok=True)
        with Pool(4, k.init, a) as pool:
            for n, _ in enumerate(pool.imap_unordered(job, J.items()), 1): print(n, '/', len(J), flush=True)
        for f in os.listdir(OUT):
            if f[:-4] not in J: os.remove(os.path.join(OUT, f))
    if cmd == 'data':
        from piper import PiperVoice
        import build_pron as bp
        from PIL import Image
        by = {f[:-5].replace('-fe0f', ''): f for f in os.listdir(a[1]) if f.endswith('.webp')}
        for x in T + R:
            p = os.path.join(b.ROOT, 'img', x['e'] + '.webp')
            if not os.path.exists(p): Image.open(os.path.join(a[1], by[x['e']])).convert('RGBA').resize((200, 200), Image.LANCZOS).save(p, quality=82, method=6)
        v = PiperVoice.load(a[0]); d = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
        for t in T: t['w'] = [[w, fa, en, efa, *gap(w, en), bp.persian(v, w)] for w, fa, en, efa in t['w']]
        with open(os.path.join(b.ROOT, 'study-data.js'), 'w', encoding='utf-8') as f:
            f.write('// Generated by tools/build_study.py. THEMES.w: [word, Persian, example, Persian, gap start, gap end, pronunciation]; a: pack in study/audio\nconst THEMES=%s;\nconst READS=%s;\nconst TASKS=%s;\n' % (d(T), d(R), d(W)))
    print('ok', len(T), 'themes', sum(len(t['w']) for t in T), 'words', len(R), 'readings', len(W), 'tasks', len(J), 'packs')
if __name__ == '__main__': main(*sys.argv[1:])
