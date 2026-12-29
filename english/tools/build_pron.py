"""Persian-script pronunciation for every English item in data.js.

Usage:  python3 tools/build_pron.py path/to/voice.onnx
Writes  pron.js: const PRON = {"english text": "تلفظ فارسی", ...}
Needs:  pip install piper-tts (its espeak-ng phonemizer gives American IPA); node to read data.js.

Markup in the output, turned into HTML by the app:
  {..}  the stressed syllable of a word with more than one vowel (shown bold)
  [..]  a sound Persian does not have: th (θ, ð) and w; shown in colour so the learner listens instead
"""
import json, re, subprocess, sys
from pathlib import Path
from piper import PiperVoice

ROOT = Path(__file__).resolve().parent.parent
FATHA, KASRA, DAMMA = "\u064e", "\u0650", "\u064f"

CONS = {"p": "پ", "b": "ب", "t": "ت", "d": "د", "k": "ک", "ɡ": "گ", "g": "گ", "f": "ف", "v": "و",
        "s": "س", "z": "ز", "ʃ": "ش", "ʒ": "ژ", "tʃ": "چ", "dʒ": "ج", "h": "ه", "m": "م", "n": "ن",
        "ŋ": "نگ", "l": "ل", "ɹ": "ر", "r": "ر", "j": "ی", "x": "خ", "ɾ": "ت", "ʔ": "ت",  # a t swallowed before n (button, written): still written
        "θ": "[ت]", "ð": "[د]", "w": "[و]"}
# vowel -> (after a consonant, at the start of a word, after another vowel)
VOW = {
    "æ": (FATHA, "اَ", "ئَ"), "ʌ": (FATHA, "اَ", "ئَ"), "ɐ": (FATHA, "اَ", "ئَ"),
    "ɛ": (KASRA, "اِ", "ئِ"), "ə": (KASRA, "اِ", "ئِ"), "ᵻ": (KASRA, "اِ", "ئِ"), "e": (KASRA, "اِ", "ئِ"),
    "ɪ": ("ی", "ای", "ئی"), "i": ("ی", "ای", "ئی"), "iː": ("ی", "ای", "ئی"),
    "ʊ": (DAMMA, "اُ", "ئُ"), "u": ("و", "او", "ئو"), "uː": ("و", "او", "ئو"),
    "ɑ": ("ا", "آ", "ئا"), "ɑː": ("ا", "آ", "ئا"), "ɔ": ("ا", "آ", "ئا"), "ɔː": ("ا", "آ", "ئا"),
    "o": (DAMMA + "و", "اُو", "ئُو"), "oː": (DAMMA + "و", "اُو", "ئُو"), "oʊ": (DAMMA + "و", "اُو", "ئُو"), "əʊ": (DAMMA + "و", "اُو", "ئُو"),
    "eɪ": (KASRA + "ی", "اِی", "ئِی"), "aɪ": ("ای", "آی", "ئای"), "aʊ": ("او", "آو", "ئاو"), "ɔɪ": (DAMMA + "ی", "اُی", "ئُی"),
    "iə": ("یِ", "ایِ", "ئیِ"), "ɪə": ("یِ", "ایِ", "ئیِ"), "ʊə": ("وِ", "اوِ", "ئوِ"), "eə": (KASRA + "ر", "اِر", "ئِر"),
    "ɚ": (KASRA + "ر", "اِر", KASRA + "ر"), "ɜː": (KASRA + "ر", "اِر", KASRA + "ر"), "ɜ": (KASRA + "ر", "اِر", KASRA + "ر"),
    "a": (FATHA, "اَ", "ئَ"),
}
# vowels written with a long letter before r read better as "o": more -> مور, not مار
BEFORE_R = {"ɔ": "و", "ɔː": "و", "o": "و", "oː": "و"}
TOKENS = sorted(list(CONS) + list(VOW), key=len, reverse=True)
PUNCT = {",": "،", "?": "؟", "!": "!", ";": "؛", ".": "", ":": ":"}

def tokens(ipa):
    out, i = [], 0
    ipa = re.sub("[ʲ\u0303\u02de]", "", ipa)  # drop modifiers with no Persian equivalent
    while i < len(ipa):
        c = ipa[i]
        if c in "ˈˌ":
            out.append(c); i += 1; continue
        if c == "\u0329":  # syllabic n̩ / l̩: a short vowel before the consonant
            out.insert(len(out) - 1, "ə"); i += 1; continue
        for t in TOKENS:
            if ipa.startswith(t, i):
                out.append(t); i += len(t); break
        else:
            out.append(c); i += 1  # punctuation, spaces, anything unknown
    return out

def word(ipa):
    toks, parts, stress = tokens(ipa), [], None
    pending = False
    for k, t in enumerate(toks):
        if t == "ˈ":
            pending = True; continue
        if t == "ˌ":
            continue
        if t in VOW:
            prev = parts[-1] if parts else None
            after_c, start, after_v = VOW[t]
            nxt = toks[k + 1] if k + 1 < len(toks) else ""
            if prev is None:
                txt = start
            elif prev[1] == "v":
                txt = after_v
            else:
                txt = BEFORE_R.get(t, after_c) if nxt == "ɹ" else after_c
            if nxt == "ɹ" and txt.endswith("ر"):  # ɚ/ɜː already carry the r
                txt = txt[:-1]
            parts.append([txt, "v"])
            if pending:
                stress, pending = len(parts) - 1, False
        elif t in CONS:
            nxt = toks[k + 1] if k + 1 < len(toks) else ""
            parts.append(["ن" if t == "ŋ" and nxt in ("k", "ɡ", "g") else CONS[t], "c"])
        else:
            parts.append([t, "x"])
    if stress is not None and sum(p[1] == "v" for p in parts) > 1:
        a = stress - 1 if stress > 0 and parts[stress - 1][1] == "c" else stress
        parts[a][0] = "{" + parts[a][0]
        parts[stress][0] += "}"
    s = "".join(p[0] for p in parts)
    s = re.sub(r"\]([\u064e\u0650\u064f])", r"\1]", s)    # keep a vowel mark inside [..] with its letter
    s = re.sub(r"\}([\u064e\u0650\u064f])", r"\1}", s)
    return s

def persian(voice, text):
    out = []
    for sent in voice.phonemize(text):
        ipa = "".join(sent)
        for w in ipa.split(" "):
            m = re.match(r"^(.*?)([,?!.;:]*)$", w)
            core, tail = m.group(1), m.group(2)
            if core:
                out.append(word(core) + "".join(PUNCT.get(c, c) for c in tail))
    return " ".join(out).strip()

def course():
    js = (ROOT / "data.js").read_text(encoding="utf-8") + "\nprocess.stdout.write(JSON.stringify(COURSE));"
    return json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)

def main(model):
    voice = PiperVoice.load(model)
    texts = []
    for lv in course():
        for u in lv["units"]:
            for block in (u["w"], u["s"]):
                texts += [ln.split("|")[0].strip() for ln in block.strip().split("\n")]
    sys.path.insert(0, str(ROOT / "tools"))
    import build_syllabus as syl  # rules, questions and conversations
    texts += [t.lstrip("@") for t in syl.texts(syl.parse())]
    pron = {t: persian(voice, t) for t in dict.fromkeys(texts)}
    (ROOT / "pron.js").write_text("// Generated by tools/build_pron.py\nconst PRON = "
                                  + json.dumps(pron, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(len(pron), "items")

if __name__ == "__main__":
    main(sys.argv[1])
