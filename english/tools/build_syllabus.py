"""The grammar syllabus: tools/syllabus/{a1,a2,b1,b2}.txt -> rules.js, and the sentences (s: `...`) of data.js.

  @ A1-1                                    unit
  S English|فارسی|چرا                       a sentence of the unit and why it is built that way
  # title | عنوان | توضیح کوتاه             a rule; below it
  + example with *the point* marked|فارسی
  ? She [is|am|are] here.|فارسی|چرا         a question, the right answer first
  = صحنه                                    the conversation; A the partner, B the learner
  A line|فارسی|چرا      B Hi! [My|I|Me] name is Ali.|فارسی|چرا

Stops when a line uses grammar of a later unit (tools/syllabus/check.py).
Usage: python3 tools/build_syllabus.py [check]
"""
import json, os, re, sys
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(A, 'tools', 'syllabus'))
import check
FEMALE_PARTNER = {'A1-1', 'A1-2', 'A1-6', 'A1-9'}  # who speaks: the partner is a woman there and a man elsewhere; the learner's lines take the other voice

def ask(t):
    m = re.fullmatch(r'(.*?)\[([^\]]+)\](.*)', t)
    pre, o, post = m.groups(); o = o.split('|')
    assert len(o) >= 2 and len(set(o)) == len(o), t
    return [pre, o, post]
full = lambda q: q[0] + q[1][0] + q[2]
def cut(l, n):  # the options of a question hold | too: split only outside [ ]
    p = [x.strip() for x in re.split(r'\|(?![^\[]*\])', l)]
    assert len(p) == n, (n, l); return p

def parse():
    U = {}
    for lv in ('a1', 'a2', 'b1', 'b2'):
        for l in open(os.path.join(A, 'tools', 'syllabus', lv + '.txt'), encoding='utf-8'):
            l = l.strip()
            if not l: continue
            k, t = l[0], l[1:].strip()
            if k == '@': u = U[t] = {'s': [], 'r': [], 'c': []}
            elif k == 'S': u['s'].append(cut(t, 3))
            elif k == '#':
                a, b, c = [x.strip() for x in t.split(' | ')]; r = {'t': a, 'fa': b, 'why': c, 'ex': [], 'q': []}; u['r'].append(r)
            elif k == '+': r['ex'].append(cut(t, 2))
            elif k == '?': q, f, w = cut(t, 3); r['q'].append(ask(q) + [f, w])
            elif k == '=': u['scene'] = t
            elif k in 'AB': q, f, w = cut(t, 3); u['c'].append([k] + ((ask(q) if k == 'B' and '[' in q else [q, None, '']) + [f, w]))
            else: raise ValueError(l)
    return U

GENDER = [(r"\b(he|him|his)\b", 'او (مرد)'), (r"\b(she|her|hers)\b", 'او (زن)')]
NAMES = r"\b(Ali|Sara|Tom|mother|father|sister|brother|wife|husband|son|daughter|man|woman|girl|boy|mum|dad)\b"
def person(en, fa):  # Persian has one word for he and she: say which one, unless the sentence names the person
    en = en.replace('*', ''); g = [t for r, t in GENDER if re.search(r, en, re.I)]
    if len(g) != 1 or '(مرد)' in fa or '(زن)' in fa or re.search(NAMES, en): return fa
    return re.sub(r'(?<![\u0600-\u06ff\u200c])او(?![\u0600-\u06ff\u200c])', g[0], fa, count=1)

plain = lambda t: t.replace('*', '')
def spoken(t):  # what is read aloud of an example: "I → my mother" is read "my mother"
    t = plain(t)
    if '→' in t: t = t.split('→')[1]
    return re.sub(r'\s+', ' ', t.replace(' / ', ' ').replace('— ', '').replace('+', ' ')).strip()
line = lambda c: c[1] + (c[2][0] + c[3] if c[2] else '')

def check_all(U):
    bad = 0
    for u, d in U.items():
        T = [x[0] for x in d['s']] + [spoken(e[0]) for r in d['r'] for e in r['ex']] + [full(q) for r in d['r'] for q in r['q']] + [line(c) for c in d['c']]
        for t in T:
            e = check.early(u, t)
            if e: bad += 1; print('%s  %s   <- %s' % (u, t, ', '.join(e)))
        assert 9 <= len(d['s']) <= 14 and len(d['c']) == 8 and 2 <= len(d['r']) <= 3, u
        assert len({x[0] for x in d['s']}) == len(d['s']), u
    return bad

def js(U):
    out = {}
    for u, d in U.items():
        male = u in FEMALE_PARTNER  # the learner's voice
        out[u] = {'r': [{'t': r['t'], 'fa': r['fa'], 'why': r['why'], 'ex': [[e[0], person(e[0], e[1])] + ([spoken(e[0])] if spoken(e[0]) != plain(e[0]) else []) for e in r['ex']], 'q': [q[:3] + [person(full(q), q[3]), q[4]] for q in r['q']]} for r in d['r']],
                  'scene': d['scene'], 'c': [[c[0], c[1], c[2], c[3], person(line(c), c[4]), c[5]] for c in d['c']], 'v': 'm' if male else 'f',
                  'w': [x[2] for x in d['s']]}
    return out

def texts(U):
    """(voice, text, tiers) of everything recorded; '@' marks the man's voice."""
    T = {}
    def add(t, n): T[t] = max(n, T.get(t, 0))
    for u, d in U.items():
        for s in d['s']: add(s[0], 4)
    for u, d in U.items():
        for r in d['r']:
            for e in r['ex']: add(spoken(e[0]), 2)
            for q in r['q']: add(spoken(full(q)), 2)
        for c in d['c']: add(('@' if (c[0] == 'A') != (u in FEMALE_PARTNER) else '') + line(c), 2)
    return T

if __name__ == '__main__':
    U = parse(); bad = check_all(U)
    print('units', len(U), 'sentences', sum(len(d['s']) for d in U.values()), 'rules', sum(len(d['r']) for d in U.values()), 'texts', len(texts(U)), 'too early', bad)
    if bad: sys.exit(1)
    if 'check' not in sys.argv:
        p = os.path.join(A, 'data.js'); src = open(p, encoding='utf-8').read(); ids = iter(check.ORDER)
        def put(m):
            u = next(ids); return 's: `' + '\n'.join('%s|%s' % (s[0], person(s[0], s[1])) for s in U[u]['s']) + '`'
        src, n = re.subn(r's: `[^`]*`', put, src); assert n == 36, n
        open(p, 'w', encoding='utf-8').write(src)
        with open(os.path.join(A, 'rules.js'), 'w', encoding='utf-8') as f:
            f.write('// Generated by tools/build_syllabus.py from tools/syllabus/*.txt. Per unit: r rules (ex examples, q questions), scene and c conversation, w why each sentence is built that way.\n')
            f.write('const RULES = {\n' + ',\n'.join('%s:%s' % (json.dumps(u), json.dumps(d, ensure_ascii=False, separators=(',', ':'))) for u, d in js(U).items()) + '\n};\n')
