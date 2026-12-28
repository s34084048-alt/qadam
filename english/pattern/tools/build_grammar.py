"""Builds the structures course (grammar/): every structure with every subject, in three forms.

  python3 tools/build_grammar.py check
  python3 tools/build_grammar.py data  <piper voice.onnx>
  python3 tools/build_grammar.py audio <kokoro-v1.0.onnx> <voices-v1.0.bin>

A structure is three templates (English + Persian) filled with 4 to 6 phrases and 7 subjects = up to 126 sentences.
Wrong options are made by the same templates: the verb of another subject, or another verb form.
"""
import json, os, re, sys
import build as b
OUT = os.path.join(b.ROOT, 'grammar')
SUBJ = ['I', 'you', 'he', 'she', 'it', 'we', 'they']
FAS = ['من', 'تو', 'او (مرد)', 'او (زن)', 'اون', 'ما', 'اون‌ها'] # Persian has one word for he and she: the bracket says which one
OWN = ['منه', 'توئه', 'اونه (مرد)', 'اونه (زن)', 'اونه (چیز)', 'ماست', 'اون‌هاست']; OWN0 = ['من', 'تو', 'او (مرد)', 'او (زن)', 'اون (چیز)', 'ما', 'اون‌ها']
END = dict(zip(SUBJ, [0, 1, 2, 2, 2, 3, 5]))
col = lambda s: dict(zip(SUBJ, s.split()))
EN = {'me': col('me you him her it us them'), 'my': col('my your his her its our their'), 'self': col('myself yourself himself herself itself ourselves themselves')}
AGR = {'be': col('am are is is is are are'), 'was': col('was were was was was were were'), 'have': col('have have has has has have have'), 'do': col('do do does does does do do'),
       'want': col('want want wants wants wants want want'), 'like': col('like like likes likes likes like like'), 'need': col('need need needs needs needs need need'), 'seem': col('seem seem seems seems seems seem seem')}
P = ['م', 'ی', '', 'یم', 'ید', 'ن']; R = ['م', 'ی', 'ه', 'یم', 'ید', 'ن']; POSS = ['م', 'ت', 'ش', 'مون', 'تون', 'شون']
H = 'اشتباه کوتاه سیاه راه ماه همراه گناه'.split() # the last h is a sound here, not a vowel
def am(w, e): # Persian "am/are/is" glued to the last word
    if w.split()[-1] in H: return w + R[e]
    if w.endswith(('کادو', 'رادیو')): return w + ['‌ام', '‌ای', 'ئه', '‌ایم', '‌اید', '‌ان'][e]
    if w.endswith('ه'): return w + ['‌ام', '‌ای', '‌ست', '‌ایم', '‌اید', '‌ان'][e]
    if w.endswith('ی'): return w + ['‌ام', '‌ای', 'ه', '‌ایم', '‌اید', '‌ان'][e]
    return w + R[e]

# verbs: base s ing past pp | object | Persian object | present stem | past stem | subjunctive prefix
def V(t):
    f, o, fo, pr, pa, pre = [x.strip() for x in t.split('|')]; v, vs, ing, ed, pp = f.split()
    return {'v': v, 'vs': vs, 'ing': ing, 'ed': ed, 'pp': pp, 'o': o, 'fo': fo, 'pr': pr, 'pa': pa, 'pre': pre}
VB = {k: V(t) for k, t in {
 'play': 'play plays playing played played | football | فوتبال بازی | کن | کرد |', 'tennis': 'play plays playing played played | tennis | تنیس بازی | کن | کرد |',
 'cook': 'cook cooks cooking cooked cooked | dinner | شام | پز | پخت | ب', 'clean': 'clean cleans cleaning cleaned cleaned | {my} room | اتاق{e} رو تمیز | کن | کرد |',
 'english': 'speak speaks speaking spoke spoken | English | انگلیسی حرف | زن | زد | ب', 'study': 'study studies studying studied studied | hard | سخت درس | خون | خوند | ب',
 'coffee': 'drink drinks drinking drank drunk | coffee | قهوه | خور | خورد | ب', 'lunch': 'eat eats eating ate eaten | lunch | ناهار | خور | خورد | ب',
 'tv': 'watch watches watching watched watched | TV | تلویزیون تماشا | کن | کرد |', 'school': 'go goes going went gone | to school | به مدرسه | ر | رفت | ب',
 'gym': 'go goes going went gone | to the gym | به باشگاه | ر | رفت | ب', 'friend': 'help helps helping helped helped | {my} friends | به دوست‌ها{e} کمک | کن | کرد |',
 'mother': 'call calls calling called called | {my} mother | به مادر{e} زنگ | زن | زد | ب', 'bus': 'take takes taking took taken | the bus | سوار اتوبوس | ش | شد | ب',
 'early': 'get gets getting got gotten | up early | زود بیدار | ش | شد |', 'swim': 'swim swims swimming swam swum | in the sea | توی دریا شنا | کن | کرد |',
 'bike': 'ride rides riding rode ridden | a bike | دوچرخه‌سواری | کن | کرد |', 'email': 'write writes writing wrote written | an email | ایمیل | نویس | نوشت | ب',
 'spanish': 'learn learns learning learned learned | Spanish | اسپانیایی یاد | گیر | گرفت | ب', 'house': 'buy buys buying bought bought | a house | خونه | خر | خرید | ب',
 'keys': 'lose loses losing lost lost | the keys | کلیدها رو گم | کن | کرد |', 'finish': 'finish finishes finishing finished finished | the project | پروژه رو تموم | کن | کرد |',
 'japan': 'travel travels traveling traveled traveled | to Japan | به ژاپن سفر | کن | کرد |', 'live': 'live lives living lived lived | in Dubai | توی دبی زندگی | کن | کرد |',
 'bill': 'pay pays paying paid paid | the bill | صورت‌حساب رو پرداخت | کن | کرد |', 'film': 'see sees seeing saw seen | the movie | فیلم رو | بین | دید | ب',
 'win': 'win wins winning won won | the game | بازی رو | بر | برد | ب', 'truth': 'tell tells telling told told | the truth | حقیقت رو | گ | گفت | ب',
 'work': 'work works working worked worked | late | تا دیروقت کار | کن | کرد |', 'drive': 'drive drives driving drove driven | carefully | با احتیاط رانندگی | کن | کرد |',
 'job': 'change changes changing changed changed | jobs | شغل{e} رو عوض | کن | کرد |', 'contract': 'sign signs signing signed signed | the contract | قرارداد رو امضا | کن | کرد |',
 'teach': 'teach teaches teaching taught taught | math | ریاضی درس | د | داد | ب', 'secret': 'keep keeps keeping kept kept | the secret | راز رو نگه | دار | داشت |',
 # it
 'iwork': 'work works working worked worked | well | خوب کار | کن | کرد |', 'inoise': 'make makes making made made | noise | سروصدا | کن | کرد |',
 'imove': 'move moves moving moved moved | slowly | آروم حرکت | کن | کرد |', 'ibreak': 'break breaks breaking broke broken | down | خراب | ش | شد | ب',
 # with -self
 'hurt': 'hurt hurts hurting hurt hurt | {self} | به خود{e} آسیب | زن | زد | ب', 'introduce': 'introduce introduces introducing introduced introduced | {self} | خود{e} رو معرفی | کن | کرد |',
 'blame': 'blame blames blaming blamed blamed | {self} | خود{e} رو سرزنش | کن | کرد |', 'prepare': 'prepare prepares preparing prepared prepared | {self} | خود{e} رو آماده | کن | کرد |',
 'irepeat': 'repeat repeats repeating repeated repeated | {self} | خود{e} رو تکرار | کن | کرد |', 'iclean': 'clean cleans cleaning cleaned cleaned | {self} | خود{e} رو تمیز | کن | کرد |',
 'iupdate': 'update updates updating updated updated | {self} | خود{e} رو به‌روز | کن | کرد |', 'ioff': 'turn turns turning turned turned | {self} off | خود{e} رو خاموش | کن | کرد |',
 # bare verbs for questions with a question word
 'qwork': 'work works working worked worked || کار | کن | کرد |', 'qstudy': 'study studies studying studied studied || درس | خون | خوند | ب', 'qlunch': 'eat eats eating ate eaten | lunch | ناهار | خور | خورد | ب', 'qexercise': 'exercise exercises exercising exercised exercised || ورزش | کن | کرد |',
 'qstop': 'stop stops stopping stopped stopped || توقف | کن | کرد |', 'qstart': 'start starts starting started started || شروع | ش | شد | ب', 'qend': 'end ends ending ended ended || تموم | ش | شد | ب', 'qopen': 'open opens opening opened opened || باز | ش | شد | ب'}.items()}
VB['ishine'] = V('shine shines shining shone shone | brightly |  | درخش | درخشید | ب'); VB['igrow'] = V('grow grows growing grew grown | quickly | سریع رشد | کن | کرد |')
IT = ['iwork', 'inoise', 'imove', 'ibreak', 'ishine', 'igrow']
A = lambda en, fa, many=None: {'a': en, 'am': many or en, 'fa': fa}

def fa_part(t, p, e):
    """one Persian token"""
    S = p.get('pr', ''); T = p.get('pa', ''); pre = p.get('pre', '')
    khah = ['م', 'ی', 'د', 'یم', 'ید', 'ن'][e]; per = ['ه‌ام', 'ه‌ای', 'ه', 'ه‌ایم', 'ه‌اید', 'ه‌ان'][e]
    return {'pres': 'می‌' + S + R[e], 'npres': 'نمی‌' + S + R[e], 'past': T + P[e], 'npast': 'ن' + T + P[e], 'subj': pre + S + R[e], 'nsubj': 'ن' + S + R[e],
      'perf': T + per, 'nperf': 'ن' + T + per, 'pperf': T + 'ه بود' + P[e], 'npperf': 'ن' + T + 'ه بود' + P[e], 'imp': 'می‌' + T + P[e], 'nimp': 'نمی‌' + T + P[e],
      'dar': 'دار' + R[e], 'ndar': 'ندار' + R[e], 'dasht': 'داشت' + P[e], 'tavan': 'می‌تون' + R[e], 'ntavan': 'نمی‌تون' + R[e], 'tavanp': 'می‌تونست' + P[e], 'ntavanp': 'نمی‌تونست' + P[e],
      'khah': 'می‌خوا' + khah, 'nkhah': 'نمی‌خوا' + khah, 'majbur': 'مجبور' + R[e], 'nist': 'نیست' + P[e], 'bud': 'بود' + P[e], 'nbud': 'نبود' + P[e],
      'shod': 'شد' + P[e], 'nshod': 'نشد' + P[e], 'shode': 'شد' + per, 'nshode': 'نشد' + per, 'sh': 'می‌ش' + R[e], 'nsh': 'نمی‌ش' + R[e], 'besh': 'بش' + R[e], 'nabesh': 'نش' + R[e],
      'kard': 'کرد' + P[e], 'tarj': 'می‌د' + R[e], 'subjp': T + ['ه باشم', 'ه باشی', 'ه باشه', 'ه باشیم', 'ه باشید', 'ه باشن'][e], 'dad': 'داد' + P[e], 'ndad': 'نداد' + P[e], 'e': POSS[e], 'adj': am(p['fa'], e) if 'fa' in p else '', 'fo': p.get('fo', ''), 'x': p.get('fa', '')}[t]
def fa(t, p, s):
    e, i = END[s], SUBJ.index(s); who = p.get('S') or p.get('bef', '') + FAS[i]
    if 'bef' in p: e = 2 # "az u hemayat shod": the verb no longer follows the person
    t = t.replace('{S}', who).replace('{OWN}', OWN[i]).replace('{OWN0}', OWN0[i])
    for _ in range(2): t = re.sub(r'\{(\w+)\}', lambda m: fa_part(m[1], p, e), t)
    t = re.sub(r'\s+', ' ', t).strip()
    for a, b_ in FIX: t = re.sub(a, b_, t)
    return t
# what the templates cannot know: "no question", "was not late"
FIX = [(r'یه (سؤال|آهنگ|درخت) (ن(?!گه)\S+)', r'\1ی \2'), (r'یه مشکل (نداره)', r'مشکلی \1'), (r'دیر رسیده نبود', 'دیر نرسیده بود'), (r'یه (کادو|راز|مشکل|امتحان|اشتباه|سورپرایز) نیست', r'\1 نیست')]

NT = {'am': 'am not', 'are': "aren't", 'is': "isn't", 'was': "wasn't", 'were': "weren't", 'have': "haven't", 'has': "hasn't", 'do': "don't", 'does': "doesn't"}
def en(t, p, s, q=None):
    """English; q = the subject whose verb is (wrongly) used"""
    bad = q is not None; q = q or s
    g = {k: v[q] for k, v in AGR.items()}; g.update({k: v[s] for k, v in EN.items()}); g['s'] = s
    be, hv = g['be'], g['have']; many = s in ('we', 'they')
    g['sm'] = s + ' ' + be if bad else {'I': "I'm", 'you': "you're", 'he': "he's", 'she': "she's", 'it': "it's", 'we': "we're", 'they': "they're"}[s]
    g['sn'] = (s + ' ' + NT[be]) if bad or s != 'I' else "I'm not"
    g['sv'] = s + ' ' + hv if bad else s + ("'ve" if hv == 'have' else "'s"); g['haven'] = NT[hv]; g['wasn'] = NT[g['was']]; g['dont'] = NT[g['do']]
    g['sll'] = s + "'ll"; g['sd'] = s + "'d"; g['tag'] = "aren't" if be == 'am' else NT[be]
    g['v'] = p.get('v', ''); g['ing'] = p.get('ing', ''); g['ed'] = p.get('ed', ''); g['pp'] = p.get('pp', ''); g['vs'] = p.get('vs', '') if q in ('he', 'she', 'it') else p.get('v', ''); g['V3'] = p.get('vs', '')
    g['o'] = p.get('o', ''); g['a'] = p.get('am' if many else 'a', '')
    g['k3'] = p.get('k3', ''); g['k'] = p.get('k', '')
    for _ in range(2): t = re.sub(r'\{(\w+)\}', lambda m: g[m[1]], t)
    t = re.sub(r'\s+([.?!,])', r'\1', re.sub(r'\s+', ' ', t)).strip()
    t = re.sub(r"\bi('|\b)", r'I\1', t)
    return t[0].upper() + t[1:]
SWAP = {'v': ['V3', 'ing', 'ed'], 'pp': ['v', 'ing', 'ed'], 'ing': ['v', 'ed'], 'ed': ['ing', 'v'], 'vs': ['ing'], 'my': ['me', 's'], 'me': ['s', 'my'], 'self': ['me']}
def wrongs(t, p, s, right):
    one, two = [], []
    for q in SUBJ:
        w = en(t, p, s, q)
        if w.replace("I am ", "I'm ") != right and w not in one: one.append(w)
    full = lambda x: x.lower().replace("'re ", ' are ').replace("'m ", ' am ').replace("'s ", ' is ').replace("'ve ", ' have ')
    one = [w for w in one if full(w) != full(right) and w.lower().replace("'s ", ' has ') != right.lower().replace("'s ", ' has ') and re.sub(r" has ", ' is ', full(w)) != full(right)]
    for k, alts in SWAP.items():
        if '{%s}' % k in t or (k in ('my', 'self') and '{%s}' % k in p.get('o', '')):
            if 'insisted' in t: alts = ['ing'] # 'insisted that he told' is good English with another meaning
            for x in alts:
                if x == 'V3' and not p.get('vs') or x in ('ed', 'ing', 'v') and not p.get(x): continue
                pt = dict(p); tt = t
                if '{%s}' % k in t: tt = t.replace('{%s}' % k, '{%s}' % x)
                else: pt['o'] = p['o'].replace('{%s}' % k, '{%s}' % x)
                w = en(tt, pt, s)
                if w != right and w not in one + two: two.append(w)
    r = sum(map(ord, right))
    pick = lambda l: l[r % len(l)] if l else None
    first = pick(one) or pick(two); rest = [w for w in two + one if w != first]
    return [w for w in (first, pick(rest)) if w]

G = []
def add(lv, title, name, rule, forms, ph, it=IT, labels=('مثبت', 'منفی', 'سؤالی')):
    get = lambda l: [VB[x] if isinstance(x, str) else x for x in (l.split() if isinstance(l, str) else l)]
    G.append({'lv': lv, 'en': title, 'fa': name, 'rule': rule, 'forms': forms, 'ph': get(ph), 'it': get(it) if it else None, 'labels': labels})
def lst(lv, title, name, rule, labels, rows): # structures without a subject: written out; right | fa | wrong | wrong
    G.append({'lv': lv, 'en': title, 'fa': name, 'rule': rule, 'labels': labels, 'rows': [[b.split(x) for x in r.strip().split('\n')] for r in rows]})
def more(title, rows):
    g, = [g for g in G if g['en'] == title]; assert len(rows) == 3
    for old, new in zip(g['rows'], rows): old += [b.split(x) for x in new.strip().split('\n')]
def extra(title, ph, it=None):
    g, = [g for g in G if g['en'] == title]; assert len(ph) == 2; g['ph'] += ph
    if it: g['it'] = g['it'] + it
for fn in ('grammar-list.py', 'grammar-more.py', 'grammar-extra.py'): exec(open(os.path.join(b.HERE, fn), encoding='utf-8').read())

tagged = lambda e, f: re.sub(r'(^|[ .،])او(?= )(?! \()', lambda m: m[1] + ('او (مرد)' if re.search(r'\b(he|him|his)\b', e, re.I) else 'او (زن)' if re.search(r'\b(she|her)\b', e, re.I) else 'او'), f, count=1) # written-out sentences
def build():
    n, out = {}, []
    for g in G:
        n[g['lv']] = n.get(g['lv'], 0) + 1; o = {'id': '%s-%d' % (g['lv'], n[g['lv']]), 'lv': g['lv'], 'en': g['en'], 'fa': g['fa'], 'rule': g['rule'], 'labels': g['labels'], 'x': []}
        if 'rows' in g:
            o['subj'] = []
            for f, rows in enumerate(g['rows']):
                for k, (r, m, w1, w2) in enumerate(rows): o['x'].append([k, f, -1, r, tagged(r, m), [w1, w2]])
        else:
            o['subj'] = [s for s in SUBJ if s != 'it' or g['it']]
            for k in range(len(g['ph'])):
                for s in o['subj']:
                    if s == 'it' and k >= len(g['it']): continue
                    p = (g['it'] if s == 'it' else g['ph'])[k]
                    for f, (te, tf) in enumerate(g['forms']):
                        r = en(te, p, s); o['x'].append([k, f, SUBJ.index(s), r, fa(tf, p, s), wrongs(te, p, s, r)])
        o['x'].sort(key=lambda x: x[0]); out.append(o)
    return out
def packs(o): return [[x[3] for x in o['x'] if x[0] == k] for k in range(o['x'][-1][0] + 1)]
if __name__ == '__main__':
    import build_grammar_run
    build_grammar_run.main(sys.argv[1], sys.argv[2:])
