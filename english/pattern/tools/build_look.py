"""The look of the course: one-colour pictograms for words, photographs for levels, situations and books.
pictograms: python3 tools/build_look.py icons <@lobehub/fluent-emoji-mono/assets>      (Fluent Emoji by Microsoft, MIT)
photographs: python3 -I tools/build_look.py photos <folder of PD12M metadata parquet files> (public domain / CC0; needs the network)
Photographs are listed in photos.txt; photo/SOURCES.md says where each one comes from."""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); INK = '#2f2a86'
SAME = {'1f468-200d-1f4bb': '1f4bb', '1f9d1-200d-1f4bb': '1f4bb', '1f4ce': '1f587', '1f3ae': '1f579', '1f1ee-1f1f9': '1f3f3'}  # not in the set: the nearest one that is

GROUP = {'1f468-200d-1f466': ('1f468', '1f466'), '1f468-200d-1f469-200d-1f467': ('1f468', '1f467', '1f469'), '1f46a': ('1f469', '1f466', '1f468'), '1f46b': ('1f469', '1f468'),
         '1f46c': ('1f468', '1f468'), '1f46d': ('1f469', '1f469'), '1f9d1-200d-1f91d-200d-1f9d1': ('1f9d1', '1f9d1')}  # people together: drawn from single people

def name(e): return '-'.join('%x' % ord(c) for c in e if ord(c) != 0xfe0f)
def picture(k, assets, index={}):
    """Writes img/<k>.svg from the pictogram set, unless it is there."""
    out = os.path.join(ROOT, 'img', k + '.svg')
    if os.path.exists(out): return k
    if not index: index.update({f[:-4].replace('-fe0f', '').lstrip('0'): f for f in os.listdir(assets) if f.endswith('.svg')})
    if k in GROUP:
        n = len(GROUP[k]); w = 32 / n * 1.12; one = []
        for i, x in enumerate(GROUP[k]):
            body = re.sub(r'^<svg[^>]*>|</svg>\s*$', '', open(os.path.join(assets, index[x]), encoding='utf-8').read().strip())
            one.append('<svg x="%.2f" y="%.2f" width="%.2f" height="%.2f" viewBox="0 0 32 32">%s</svg>' % (i * (32 - w) / (n - 1), (32 - w) / 2 + (2 if n == 3 and i == 1 else 0), w, w, body))
        s = '<svg width="200" height="200" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">' + ''.join(one).replace('#212121', INK) + '</svg>'
        open(out, 'w', encoding='utf-8').write(re.sub(r'\s*\n\s*', '', s)); return k
    f = index.get(k) or index.get(SAME.get(k, ''))
    if not f: raise SystemExit('no pictogram for ' + k)
    s = open(os.path.join(assets, f), encoding='utf-8').read()
    s = re.sub(r'#212121|black|#000000|#000\b', INK, s).replace('width="32" height="32"', 'width="200" height="200"', 1)
    os.makedirs(os.path.dirname(out), exist_ok=True); open(out, 'w', encoding='utf-8').write(re.sub(r'\s*\n\s*', '', s))
    return k

def listed():
    for l in open(os.path.join(ROOT, 'tools', 'photos.txt'), encoding='utf-8'):
        if l.strip() and l[0] != '#': yield [x.strip() for x in l.split('|')]
def units():
    """units.js: the pictures of the lesson headings inside the program itself, so that they never wait for the network and take the heading's colour."""
    import json, re
    s = open(os.path.join(ROOT, 'data.js'), encoding='utf-8').read(); out = {}
    for e in sorted(set(re.findall(r'"e": ?"([0-9a-f-]+)"', s))):
        v = open(os.path.join(ROOT, 'img', e + '.svg'), encoding='utf-8').read().replace('#2f2a86', 'currentColor')
        out[e] = re.sub(r'\d+\.\d{3,}', lambda m: ('%.2f' % float(m[0])).rstrip('0').rstrip('.'), v).replace('width="200" height="200"', 'class="ui" aria-hidden="true"')
    open(os.path.join(ROOT, 'units.js'), 'w', encoding='utf-8').write('// made by tools/build_look.py units\nconst UNIT_SVG = ' + json.dumps(out, separators=(',', ':')) + ';\n'); print(len(out), 'heading pictures')

def photos(meta):
    import glob, io, urllib.request
    import pyarrow.compute as pc, pyarrow.parquet as q
    from PIL import Image, ImageOps
    from concurrent.futures import ThreadPoolExecutor
    want = list(listed()); ids = {w[1] for w in want}; found = {}
    def scan(f):
        t = q.read_table(f, columns=['id', 'url', 'license', 'source'])
        return t.filter(pc.is_in(pc.utf8_slice_codeunits(t['id'], 0, 8), value_set=__import__('pyarrow').array(sorted(ids)))).to_pylist()
    with ThreadPoolExecutor(4) as p:
        for r in p.map(scan, sorted(glob.glob(os.path.join(meta, 'm[0-9]*.parquet')))): found.update({x['id'][:8]: x for x in r})
    os.makedirs(os.path.join(ROOT, 'photo'), exist_ok=True)
    def make(w):
        k, i, x = w; r = found[i]; im = ImageOps.exif_transpose(Image.open(io.BytesIO(urllib.request.urlopen(r['url'], timeout=60).read()))).convert('RGB')
        im = ImageOps.fit(im, (900, 960) if len(k) == 2 else (800, 540), Image.LANCZOS, centering=(int(x) / 100, .5))
        im.save(os.path.join(ROOT, 'photo', k + '.webp'), quality=74, method=6); return '- %s: %s (%s, %s)' % (k, r['url'], r['source'], r['license'])
    with ThreadPoolExecutor(8) as p: rows = list(p.map(make, want))
    open(os.path.join(ROOT, 'photo', 'SOURCES.md'), 'w', encoding='utf-8').write('# Photographs\n\nPublic domain or CC0, from the PD12M collection (Spawning). No permission or credit is required.\n\n' + '\n'.join(rows) + '\n')
    print(len(rows), 'photographs')

if __name__ == '__main__':
    if sys.argv[1] == 'icons':
        d = os.path.join(ROOT, 'img'); ks = sorted({f.rsplit('.', 1)[0] for f in os.listdir(d)}); bad = []
        for k in ks:
            try: picture(k, sys.argv[2])
            except SystemExit as e: bad.append(str(e))
        print(len(ks), 'pictograms', bad)
    elif sys.argv[1] == 'units': units()
    else: photos(sys.argv[2])
