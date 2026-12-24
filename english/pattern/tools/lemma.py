"""Finds the dictionary form of an English word among the words we have a meaning for: 'carries' -> 'carry'."""
def bases(w):
    out = [w]; add = out.append
    if w.endswith("'s") or w.endswith("s'"): add(w[:-2]); w = w[:-2]
    if w.endswith('ies'): add(w[:-3] + 'y')
    if w.endswith('s') and not w.endswith('ss'): add(w[:-1])
    if w.endswith('es'): add(w[:-2])
    if w.endswith('ied'): add(w[:-3] + 'y')
    if w.endswith('ier'): add(w[:-3] + 'y')
    if w.endswith('iest'): add(w[:-4] + 'y')
    if w.endswith('ily'): add(w[:-3] + 'y')
    for e in ('ed', 'ing', 'er', 'est', 'ly'):
        if w.endswith(e) and len(w) > len(e) + 2:
            s = w[:-len(e)]; add(s)
            if e != 'ly': add(s + 'e')
            if len(s) > 2 and s[-1] == s[-2]: add(s[:-1])
    return out
def base(w, known): return next((x for x in bases(w) if x in known), None)
