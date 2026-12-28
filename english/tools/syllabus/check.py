"""The teaching order: no sentence, example, question or dialogue line may use grammar that a later unit teaches.
POINTS lists what each unit introduces and how it is recognised; FIXED are whole phrases learned as one piece
(their note says so). Used by tools/build_syllabus.py; the build stops when a line comes too early."""
import re
PAST = ('went saw met did was were had bought forgot happened took came told said gave got made found stayed visited started called lost '
        'ate drank slept woke knew thought wanted liked worked lived finished passed failed arrived travelled spent paid sent wrote read_ '
        "didn't wasn't weren't").split()
VERBS = ('work like live go watch cook read drink eat want need speak write drive leave arrive start take make cost help know think love '
         'hate play look feel hurt say sound get see pay use').split()
s3 = lambda v: v + 'es' if v.endswith(('o', 'ch', 's')) else v + 's'
POINTS = [  # (unit, what, pattern)
    ('A1-2', 'his/her/our/their', r'\b(his|her|our|their)\b'),
    ('A1-2', 'have/has', r"\b(have|has)\b"),
    ('A1-2', "'s of possession", r"\b(Ali|Sara|Reza|father|mother|friend|brother|sister)'s (?!not\b)[a-z]+"),
    ('A1-3', 'in/on/at + time', r"\b(on (Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|at (one|two|three|four|five|six|seven|eight|nine|ten|night)|in the (morning|afternoon|evening))\b"),
    ('A1-4', 'plural -s, numbers of things', r"\b(two|three|four) (rooms|chairs|tables|doors|windows|beds|bedrooms)\b"),
    ('A1-4', 'there is/are', r"\b(there (is|are|isn't|aren't)|there's|(is|are) there)\b"),
    ('A1-5', 'some/any', r"\b(some|any)\b"),
    ('A1-5', 'present simple verbs', r"\b(I|you|we|they|don't|do) (%s)\b" % '|'.join(VERBS)),
    ('A1-5', "I'd like / can I have", r"\b(I'd like|would you like|can I have)\b"),
    ('A1-6', 'he works', r"\b(%s|doesn't|does)\b" % '|'.join(map(s3, VERBS))),
    ('A1-6', 'always/usually/never', r"\b(always|usually|never|often|every (day|morning))\b"),
    ('A1-7', 'these/those', r"\b(these|those)\b"),
    ('A1-7', 'present continuous', r"\b(am|is|are|'m|'s|'re|isn't|aren't) (\w+ )?(?!morning|evening|during|meeting|nothing|something|anything|everything|boring|interesting|amazing|friendly)\w+ing\b(?! to\b)"),
    ('A1-8', 'imperative', r"(^|[.!?,] )(please |don't )?(go|turn|take|wait|look|come|close|call|sit|open|be|hurry|speak|write|don't)\b(?! you)"),
    ('A1-8', "can + verb", r"\b(can|can't) (?!I have)(\w+ )?(%s|walk|find|help|show|park)\b" % '|'.join(VERBS)),
    ('A1-9', 'me/him/us/them', r"\b(me|him|us|them)\b"),
    ('A1-9', "let's", r"\blet's\b"),
    ('A1-9', 'want to', r"\bwants? to\b"),
    ('A2-1', 'comparatives', r"\b(\w+er than|more \w+|cheaper|bigger|smaller|better|worse)\b"),
    ('A2-1', 'how much/many', r"\bhow (much|many)\b"),
    ('A2-2', 'going to + verb', r"\bgoing to (?!the\b|school\b|bed\b|work\b|\w+ing\b)\w+"),
    ('A2-2', 'will', r"\b(will|won't|\w+'ll)\b"),
    ('A2-3', 'should', r"\bshould(n't)?\b"),
    ('A2-3', 'have to', r"\b(have|has) to\b"),
    ('A2-5', 'adverbs in -ly', r"\b(slowly|quickly|carefully|easily|quietly)\b"),
    ('A2-6', 'verb + -ing', r"\b(like|love|hate|enjoy|likes|loves|enjoys) \w+ing\b"),
    ('A2-6', 'superlatives', r"\bthe (most \w+|best|worst|\w+est)\b"),
    ('A2-7', 'past simple', r"\b(%s|(?:I|you|he|she|it|we|they) left)\b" % '|'.join(PAST)),
    ('A2-8', 'because/so (result)', r"\b(because|, so)\b"),
    ('A2-8', 'past continuous', r"\b(was|were) (\w+ )?(?!boring|exciting|surprising|interesting|during|evening|morning)\w+ing\b(?! to\b)"),
    ('A2-9', 'present perfect', r"\b(have|has|'ve|haven't|hasn't) (\w+ )?(been|seen|done|gone|eaten|lost|finished|never|ever|already|just|tried|(?<!to )come|lived)\b|\bever\b"),
    ('A2-9', 'if', r"\bif\b"),
    ('B1-1', 'could', r"\b(could|couldn't)\b"),
    ('B1-1', 'would you mind', r"\bwould you mind\b"),
    ('B1-1', 'until/as soon as', r"\b(as soon as|when|before|after|until) (I|you|he|she|it|we|they) (?!was\b|were\b|called|came\b|had\b)\w+(?<!ed)\b"),
    ('B1-2', 'present perfect continuous', r"\b(have|has|'ve) (\w+ )?been \w+ing\b"),
    ('B1-3', 'must', r"\b(must|mustn't)\b"),
    ('B1-5', 'passive', r"\b(is|are|isn't|aren't) (made|used|recycled|cut|wasted|protected|built|emptied|produced)\b"),
    ('B1-6', 'relative clauses', r"\b(friend|woman|man|person|people|girl|boy|someone|colleague) who\b|\b(that|which) (I|you|he|she|we|they) \w+ (is|are|was)\b"),
    ('B1-7', 'second conditional / would', r"\b(\w+'d (?!like\b|love\b|rather\b|had\b)\w+|would (?!like\b|love\b|you like\b|you mind\b|\w+ like\b)\w+)\b"),
    ('B1-7', 'might/may', r"\b(might|(?<!in )(?<!since )may)\b"),  # not the month
    ('B1-8', 'reported speech', r"\b(said (that )?(he|she|they|it|I)|told (me|us|him|her) (that )?(he|she|they|it|I|the))\b"),
    ('B1-9', 'question tags', r", (isn't|aren't|don't|doesn't|didn't|is|are|do|does|did|was|wasn't|can't|won't) (it|you|he|she|they|we)\?"),
    ('B1-9', 'although/however/despite', r"\b(although|however|despite|in spite of)\b"),
    ('B2-1', 'whereas/nevertheless', r"\b(whereas|nevertheless)\b"),
    ('B2-2', 'future perfect/continuous', r"\bwill (have \w+(ed|en|ne|nt)|be \w+ing)\b|'ll (have \w+(ed|nt)|be \w+ing)\b"),
    ('B2-2', 'past perfect', r"\b(had|hadn't) (\w+ )?(left|gone|started|been|finished|worked|sent|lost|known|studied|taken)\b"),
    ('B2-3', 'it is said that', r"\bis (widely |often )?(said|believed|known|expected) (that|to)\b|\btends? to\b"),
    ('B2-4', 'used to', r"\bused to\b"),
    ('B2-5', 'other passives', r"\b(has|have|is|are|must|will|can) (been|being|be) (?!in\b|at\b)\w+(ed|en|ne|wn)\b(?<!tired)(?<!been)"),
    ('B2-5', 'so that / in order to', r"\b(so that|in order)\b"),
    ('B2-8', 'third conditional / wish', r"\bwould(n't)? have \w+(ed|en|ne)\b|\b(I|she|he) wish(es)?\b"),
    ('B2-8', 'unless/in case', r"\b(unless|as long as|in case)\b"),
    ('B2-9', 'so do I / neither do I', r"\b(so|neither) (do|am|have|did|can|has) I\b"),
]
FIXED = [  # learned as one piece, with a note where it first appears
    "nice to meet you", "see you", "excuse me", "how are you", "thank you", "good (morning|evening|afternoon|job)", "me too", "don't worry", "no problem",
    "what (do|does) (you|he|she) do", "can you (help|show) me", "never mind", "speak of the devil", "let me know", "excited about", "would you like",
    "what's the weather like", "what will the weather be like", "according to", "by the way", "to be honest", "not at all", "are you ready", "have a nice",
    "do you have", "don't have", "would you mind if I called you tomorrow", "you're right", "come from", "don't be", "it's going well",
]
fx = re.compile('|'.join(r'\b%s\b' % f for f in FIXED), re.I)
ORDER = ['%s-%d' % (l, n) for l in ('A1', 'A2', 'B1', 'B2') for n in range(1, 10)]

def early(unit, text):
    """Names of the grammar points in `text` that come later than `unit`."""
    n = ORDER.index(unit); own = fx.sub(' · ', text)
    return ['%s (%s)' % (w, u) for u, w, p in POINTS if ORDER.index(u) > n and re.search(p, own, re.I)]
