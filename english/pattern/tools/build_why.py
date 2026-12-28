"""Why is each word of a sentence the way it is? Tags every sentence of both apps -> why-data.js (read by why.js).

Usage (from english/pattern), with a Python that has spaCy: <python> tools/build_why.py <path of en_core_web_sm> [show N]
A sentence is a row of pieces (words; contractions are cut: I|'m, do|n't). Each piece gets two characters: the reason
(CODES in why.js) and the place of the piece it depends on (chr(48 + place)), or its own place when there is none.
"""
import collections, json, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); APP = os.path.dirname(ROOT)
PIECE = re.compile(r"[A-Za-z0-9À-ÿ]+?(?=n['’]t(?![A-Za-z]))|n['’]t(?![A-Za-z])|['’](?:m|re|s|ve|ll|d)(?![A-Za-z])|[A-Za-z0-9À-ÿ]+", re.I)
def norm(s): return re.sub(r"[^a-z0-9à-ÿ']+", ' ', s.lower().replace('’', "'")).strip()
def key(s): # the same steps as in why.js
    a, b = 1, 7
    for c in norm(s): a = (a * 31 + ord(c)) % 1000003; b = (b * 37 + ord(c)) % 999983
    x = a * 1000000 + b
    d = ''
    while x: x, r = divmod(x, 36); d = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + d
    return d or '0'
def js(path, name):
    s = open(path, encoding='utf-8').read(); m = re.search(r'const %s ?= ?' % name, s); return json.JSONDecoder().raw_decode(s, m.end())[0]
def sentences():
    out = collections.OrderedDict(); add = lambda t: out.setdefault(norm(t), t)
    sys.path.insert(0, HERE); import build as b
    for t in b.sentences(b.parse()): add(t if isinstance(t, str) else t[0])
    D = os.path.join(ROOT, 'grammar')
    for f in sorted(os.listdir(D)):
        if re.match(r'[ABC]\d-\d+\.js', f):
            s = open(os.path.join(D, f), encoding='utf-8').read(); s = s[s.index('=') + 1:].strip().rstrip(';')
            for x in json.loads(s)['x']: add(x[3])
    for l in js(os.path.join(ROOT, 'data.js'), 'LEVELS'):
        for u in l['units']:
            for f in u['f']:
                for c in f.get('c', []): add(c[1] + (c[2][0] if c[2] else '') + c[3])
    import build_book as k
    for t in k.parse()[1].values():
        for x in k.lines(t): add(x)
    for o in js(os.path.join(ROOT, 'library', 'data.js'), 'LIBRARY'):
        for t in o['t']: add(t[1])
    sys.path.insert(0, os.path.join(APP, 'tools')); import build_syllabus as y
    for t in y.texts(y.parse()): add(t.lstrip('@'))
    return list(out.values())
SUBJ = {'nsubj', 'nsubjpass', 'csubj'}; LINK = {'be', 'look', 'feel', 'sound', 'smell', 'taste', 'seem', 'get', 'become', 'stay', 'keep', 'turn', 'grow'}
FREQ = {'always', 'usually', 'often', 'sometimes', 'rarely', 'never', 'seldom'}; DEG = {'very', 'too', 'so', 'enough', 'such', 'really', 'quite', 'much'}
POSS = {'my', 'your', 'his', 'her', 'its', 'our', 'their'}; MINE = {'mine', 'yours', 'his', 'hers', 'ours', 'theirs'}
SUBP = {'i', 'you', 'he', 'she', 'it', 'we', 'they'}; OBJP = {'me', 'you', 'him', 'her', 'it', 'us', 'them'}
MASS = {'water', 'milk', 'bread', 'rice', 'money', 'information', 'advice', 'news', 'furniture', 'homework', 'luggage', 'music', 'coffee', 'tea', 'sugar', 'salt', 'cheese', 'butter', 'meat', 'juice', 'soup', 'traffic', 'weather', 'work', 'help', 'time', 'english', 'hair', 'fruit', 'food', 'snow', 'rain', 'oil', 'gold', 'energy', 'electricity', 'pollution', 'noise', 'knowledge', 'progress', 'research', 'evidence', 'luck', 'fun', 'health'}
IND = re.compile(r'^(some|any|every|no)(one|body|thing|where)$')
AGR = {'am', "'m", 'is', "'s", 'are', "'re", 'was', 'were'}
def code(t):
    c, r = code0(t); d = t.doc
    if (t.i and d[t.i - 1].text == '-') or (t.i + 1 < len(d) and d[t.i + 1].text == '-' and not d[t.i + 1].whitespace_ and not t.whitespace_): return '.', t
    if c in 'sbwhBfv' and (r.lower_ == 'there' or (c == 's' and r.tag_ == 'NNS')): return c, t
    return c, r
NEED = {'like', 'love', 'hate', 'enjoy', 'prefer', 'start', 'stop', 'finish', 'mind', 'keep', 'avoid', 'suggest', 'practise', 'practice', 'miss', 'try'}
def code0(t):
    """(reason, the token it depends on)"""
    w, h, d, g = t.lower_.replace('’', "'"), t.head, t.dep_, t.tag_
    kids = list(t.children); auxs = [c for c in kids if c.dep_ in ('aux', 'auxpass')]
    subj = lambda v: next((c for c in v.children if c.dep_ in SUBJ or c.dep_ == 'expl'), None)
    def whose(v): # the subject of a verb, also through "and" and "want to"
        s = subj(v)
        while s is None and v.dep_ in ('conj', 'aux', 'auxpass') and v.head is not v: v = v.head; s = subj(v)
        return s
    prev = t.doc[t.i - 1].lower_ if t.i else ''
    if g == 'POS': return "'", h
    if w == 'supposed' and t.i + 1 < len(t.doc): return ';', t
    if w == 'than' and any(x.lower_ == 'rather' for x in t.doc): return '.', t
    if w in ('who', 'which') and t.i and (prev == ',' or t.doc[0].lower_ == 'it' and t.doc[t.i - 1].tag_ == 'PRP'): return 'W', t if prev == ',' else t.doc[t.i - 1]
    if g == 'VBG' and h.lemma_ in NEED and d in ('dobj', 'xcomp', 'advcl') and h.i < t.i and not any(c.dep_ == 'aux' for c in t.children): return 'G', h
    if w == 'been':
        v = next((x for x in reversed(list(t.doc[:t.i])) if x.lemma_ == 'have' or x.lower_ in ("'ve", "'s", "'d")), t); return 'q', v
    if w == 'better' and any(x.lower_ in ('had', "'d") for x in t.doc[max(0, t.i - 3):t.i]) and t.i + 1 < len(t.doc) and t.doc[t.i + 1].tag_ in ('VB', 'VBP', 'RB', 'PRP', 'VBN'): return '"', t
    if (w == 'left' and h.lemma_ == 'turn') or (w == 'about' and t.i + 1 < len(t.doc) and t.doc[t.i + 1].lower_ == 'to'): return '.', t
    if w == 'most' and h.tag_ in ('NNS', 'NN') and not any(c.pos_ == 'ADJ' and c.i > t.i for c in h.children): return '$', h
    if w == 'there' and d == 'expl': return 'J', h
    if IND.match(w) or w in ('no one',): return 'Y', t
    if w.endswith(('self', 'selves')): return 'X', subj(h) or t
    if g in ('WP', 'WDT', 'WP$', 'WRB') or w in ('who', 'which', 'whose', 'whom'):
        v = h
        while v.dep_ not in ('relcl', 'ROOT', 'ccomp', 'acl', 'advcl', 'pcomp') and v.head is not v: v = v.head
        if v.dep_ == 'relcl' and v.i > t.i: return 'W', v.head
        if v.dep_ == 'advcl' and w in ('when', 'while', 'where'): return '&', t
        if v.dep_ in ('ccomp', 'pcomp', 'advcl'): return 'j', t
        return ('?' if t.i == 0 or '?' in t.doc.text and prev in ('', ',', '.', '!', '-', 'and', 'but', 'so', '"') or prev in ('.', '!', '?', ',') else 'j'), t
    if w == 'that' and d in ('nsubj', 'dobj', 'nsubjpass', 'pobj') and h.dep_ == 'relcl': return 'W', h.head
    if w in ('one', 'ones') and g in ('NN', 'NNS', 'PRP'): return '1', t
    if w in MINE and (g != 'PRP$' or w in ('yours', 'hers', 'ours', 'theirs', 'mine')): return 'M', t
    if g == 'PRP$' or (w in POSS and t.i + 1 < len(t.doc) and d == 'poss'): return 'P', h
    if w in SUBP | OBJP | {"'s"} and g in ('PRP',):
        if w == "'s": return 'O', h
        if d in SUBJ or d == 'expl' or (d not in ('dobj', 'pobj', 'dative', 'iobj', 'oprd', 'conj') and w in ('i', 'he', 'she', 'we', 'they')):
            if w == 'it' and (h.lemma_ in ('rain', 'snow', 'take') or d == 'expl' or (h.lemma_ == 'be' and any(c.dep_ in ('acomp', 'attr') and (c.lower_ in ('cold', 'hot', 'sunny', 'cloudy', 'windy', 'warm', 'dark', 'late', 'early', 'far', 'friday', 'monday', "o'clock", 'raining', 'snowing') ) for c in h.children))): return 'I', h
            return 'S', h
        if h.pos_ == 'ADP' or d == 'pobj': return 'o', h
        if w in ('me', 'him', 'her', 'us', 'them') and d in SUBJ: return 'O', h.head
        return 'O', h
    if w in ('this', 'that', 'these', 'those') and g in ('DT', 'PRP'):
        return ('T', h) if d == 'det' else ('t', h if h.lemma_ == 'be' else t)
    if w in ('a', 'an') and d in ('det', 'predet', 'npadvmod', 'prep', 'quantmod', 'advmod'): return 'N', h
    if w == 'the': return ('U', h) if h.tag_ in ('JJS', 'RBS') or any(c.tag_ in ('JJS', 'RBS') for c in h.children) else ('(', h) if h.tag_ in ('JJR', 'RBR') else ('R', h)
    if w in ('some', 'any', 'much', 'many', 'few', 'little', 'no', 'every', 'each', 'both', 'all', 'several') and d in ('det', 'amod', 'predet', 'nsubj', 'dobj', 'quantmod', 'npadvmod', 'pobj', 'advmod', 'nmod') and not (d == 'advmod' and w == 'much'): return '$', h if h.pos_ in ('NOUN', 'PROPN') else t
    if w in ('not', "n't") and d in ('neg', 'preconj', 'advmod'):
        a = [c for c in h.children if c.dep_ in ('aux', 'auxpass') and c.i < t.i]; return 'n', a[-1] if a else h
    # verbs
    if g == 'MD': return ('l' if w in ('will', "'ll", 'wo', 'shall') else 'm'), h
    if w in ('used',) and any(c.dep_ == 'xcomp' and any(x.lower_ == 'to' for x in c.children) for c in kids) and not any(c.lemma_ == 'be' for c in auxs): return 'K', t
    if t.pos_ in ('VERB', 'AUX') or g.startswith('VB'):
        if t.lemma_ == 'be' or w in AGR:
            if d == 'aux' and h.tag_ == 'VBG': return ('f' if h.lower_ == 'going' and any(c.dep_ == 'xcomp' for c in h.children) else 'B') if w not in ('be', 'been') else ('L' if w == 'be' else 'q'), whose(h) or h
            if w == 'be' and d in ('auxpass', 'cop'):
                x = [c for c in h.children if c.dep_ == 'aux' and c.i < t.i]
                if x: return ('z' if x[-1].lower_ == 'to' else 'L'), x[-1]
            if d == 'auxpass' and h.lower_ == 'supposed' and w in AGR: return 'b', whose(h) or t
            if d == 'auxpass' and w not in ('be', 'been', 'being'): return 'v', whose(h) or h
            if w == 'were' and (whose(t) is not None and whose(t).lower_ in ('i', 'he', 'she', 'it')): return '#', whose(t)
            if w in ('was', 'were'): return 'w', whose(t) or t
            if w in AGR: return 'b', whose(t) or t
        md = [c for c in h.children if c.dep_ == 'aux' and (c.tag_ == 'MD' or c.lemma_ == 'need') and c.i < t.i]
        if d == 'aux' and w in ('have', "'ve") and md: return '^', md[-1]
        if d == 'aux' and t.lemma_ == 'have':  return ('h' if w in ('have', 'has', "'ve", "'s") else 'H' if w in ('had', "'d") else 'L'), whose(h) or h
        if d == 'aux' and t.lemma_ == 'do': return 'k', whose(h) or t
        v = t.head if t.dep_ in ('aux', 'auxpass') else t # an unreal "if": past form, meaning now
        if g == 'VBD' and any(c.dep_ == 'mark' and c.lower_ == 'if' for c in t.children) and any(x.lower_ in ('would', "'d", 'could', 'might', "wouldn't") for x in v.head.children): return '!', t
        if g == 'VBD' and w not in ('wished',) and d in ('ccomp', 'relcl', 'acl', 'advcl') and (h.lemma_ == 'wish' or h.lower_ == 'time' and 'high time' in t.doc.text.lower()): return '!', t
        if g in ('VBD', 'VBZ', 'VBP') and t.lemma_ == 'have': return ('E' if w in ('had',) else 'V'), whose(t) or t
        if g == 'VBG':
            be = [c for c in auxs if c.lemma_ == 'be' or c.lower_ in AGR]
            if be: return 'g', be[-1]
            if d in ('pcomp', 'pobj'): return 'G', h
            if d == 'xcomp': return 'G', h
            if d in ('csubj', 'nsubj'): return ')', t
            if d == 'amod': return 'A', h
            if d in ('acomp',): return 'a', h
            return 'x', t
        if g == 'VBN' or (g == 'VBD' and auxs):
            a = [c for c in auxs if c.lemma_ in ('be', 'have', 'get') or c.lower_ in ("'ve", "'s", "'d", "'re", "'m")]
            if not a and prev == 'having': return 'q', t.doc[t.i - 1]
            if not a and t.doc[0].lower_ in AGR and d in ('acl', 'ROOT') and sum(x.pos_ in ('VERB', 'AUX') for x in t.doc) == 2: return 'Q', t.doc[0]
            if a: return ('Q' if a[-1].lemma_ in ('be', 'get') and a[-1].dep_ == 'auxpass' else 'q'), a[-1]
            if d in ('amod',): return 'A', h
            if d in ('acomp',): return 'a', h
            if d in ('ccomp', 'xcomp', 'oprd') and h.lemma_ in ('have', 'get'): return '>', h
            if g == 'VBN' and d != 'ROOT': return ('<', h) if t.i and t.doc[t.i - 1].pos_ == 'NOUN' else ('.', t)
        if g == 'VBD': return ('e' if w.endswith('ed') else 'E'), t
        if g == 'VBZ': return 's', whose(t) or t
        if g in ('VB', 'VBP'):
            to = [c for c in kids if c.lower_ == 'to' and c.dep_ == 'aux']
            if to: return 'z', to[0]
            hp = [c for c in auxs if c.lower_ not in ('to',)]
            if hp: return 'L', hp[0]
            if d in ('ccomp', 'xcomp') and h.lemma_ in ('make', 'let', 'help', 'have', 'hear', 'see', 'watch'): return 'Z', h
            if d == 'conj' and g == 'VB':
                c = code(h); return (c if c[0] in 'zLZu' else ('u', t))
            s = whose(t)
            if s is None: return ('z', t.doc[t.i - 1]) if prev == 'to' else ('.', t) if prev in ('than', 'rather') else ('u', t)
            return 'r', s
    if w == 'to' and d == 'aux': return 'i', h
    if d == 'prt': return 'y', h
    # adjectives and adverbs
    if w == 'than': return 'c', h
    if w in ('more', 'less') and g in ('RBR', 'JJR'): return 'C', h if h.pos_ in ('ADJ', 'ADV', 'NOUN') else t
    if g in ('JJR', 'RBR'): return 'C', t
    if g in ('JJS', 'RBS'): return 'U', h if w in ('most', 'least') and h.pos_ in ('ADJ', 'ADV', 'NOUN') else t
    if w in FREQ: return 'F', h
    if w in DEG and d in ('advmod', 'predet', 'amod', 'quantmod'): return 'd', h
    if w == 'as' and t.pos_ in ('ADV', 'ADP', 'SCONJ') and any(x.lower_ == 'as' and x.i != t.i for x in t.doc): return '=', t
    if t.pos_ == 'ADJ' or g == 'JJ':
        if d in ('amod', 'nmod', 'compound'): return 'A', h
        if d in ('acomp', 'attr', 'oprd', 'conj', 'xcomp', 'ccomp'):
            v = h
            while v.dep_ == 'conj' and v.head is not v and v.pos_ == 'ADJ': v = v.head
            if v.pos_ == 'ADJ': v = v.head
            return ('a', v) if v.lemma_ in LINK or v.lower_ in AGR else ('.', t)
        return '.', t
    if t.pos_ == 'ADV': return ('D', h) if h.pos_ in ('VERB', 'AUX') and (w.endswith('ly') or w in ('well', 'fast', 'hard', 'late', 'early')) else ('.', t)
    # small words
    if w in ('if', 'unless'): return ':', t
    if g == 'IN' and d == 'mark' or t.pos_ in ('SCONJ', 'CCONJ'): return '&', t
    if t.pos_ == 'ADP' or g in ('IN', 'TO'):
        ob = next((c for c in kids if c.dep_ in ('pobj', 'pcomp')), None)
        tim = ob is not None and (ob.ent_type_ in ('DATE', 'TIME') or re.search(r"morning|evening|afternoon|night|weekend|day$|week|month|year|minute|hour|o'clock|noon|january|february|march|april|may|june|july|august|september|october|november|december|summer|winter|spring|autumn|birthday|time", ob.lower_))
        if w in ('at', 'on', 'in', 'by', 'until', 'since', 'for', 'during', 'before', 'after') and tim: return '%', ob
        if h.pos_ == 'ADJ': return '*', h
        if h.pos_ in ('VERB',) and h.lemma_ in ('listen', 'wait', 'look', 'think', 'depend', 'ask', 'belong', 'talk', 'worry', 'dream', 'apologize', 'agree', 'laugh', 'pay', 'care', 'rely', 'focus', 'complain'): return '+', h
        if w in ('in', 'on', 'at', 'under', 'behind', 'between', 'near', 'above', 'below', 'inside', 'beside', 'opposite', 'to', 'into', 'from', 'over', 'through', 'across') and ob is not None: return ('-' if w in ('to', 'into', 'from', 'through', 'across') else '/'), ob
        return '.', t
    if g in ('NNS',) and w not in ('people', 'news'): return 'p', t
    if t.pos_ == 'NOUN' and w in MASS and g == 'NN': return '_', t
    return '.', t
def main(model, *a):
    import spacy
    nlp = spacy.load(model); S = sentences(); print(len(S), 'sentences', flush=True); rows, used, coll = {}, collections.Counter(), 0
    if a: random.seed(int(a[2]) if len(a) > 2 else 1); S = random.sample(S, int(a[1]))
    for t, doc in zip(S, nlp.pipe([s.replace('’', "'") for s in S], batch_size=256)):
        P = list(PIECE.finditer(t)); at = {}; tok = []
        for m in P:
            k = next((x for x in doc if x.idx <= m.start() < x.idx + len(x)), None); tok.append(k); at.setdefault(k.i, len(tok) - 1)
        out = ''
        for n, k in enumerate(tok):
            c, r = code(k) if at[k.i] == n else ('.', k); j = at.get(r.i, n)
            out += c + chr(48 + min(j, 75))
            used[c] += 1
        if a: print(t, '|', ' '.join('%s:%s%s' % (t[m.start():m.end()], out[2 * n], '' if ord(out[2 * n + 1]) - 48 == n else '<' + t[P[ord(out[2 * n + 1]) - 48].start():P[ord(out[2 * n + 1]) - 48].end()]) for n, m in enumerate(P)))
        k = key(t); coll += k in rows; rows[k] = out
    print(dict(used.most_common()), 'collisions', coll)
    if not a: open(os.path.join(ROOT, 'why-data.js'), 'w', encoding='utf-8').write('// Generated by tools/build_why.py. Each sentence: its key and, for every piece, the reason and the piece it depends on\nwindow.WHYDATA=%s;\n' % json.dumps(' '.join(k + ' ' + v for k, v in rows.items()), ensure_ascii=False))
if __name__ == '__main__': main(*sys.argv[1:])
