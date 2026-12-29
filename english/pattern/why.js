// «چرا؟»: why every word of a sentence has the form and place it has. Shared by both apps.
// Data: why-data.js (tools/build_why.py). A sentence that is not in it (a live conversation) gets what its small words show by themselves.
const Why = (() => {
  const PIECE = /[A-Za-z0-9À-ÿ]+?(?=n['’]t(?![A-Za-z]))|n['’]t(?![A-Za-z])|['’](?:m|re|s|ve|ll|d)(?![A-Za-z])|[A-Za-z0-9À-ÿ]+/gi;
  const norm = s => s.toLowerCase().replace(/’/g, "'").replace(/[^a-z0-9à-ÿ']+/g, ' ').trim();
  // Two small remainders and no 32-bit steps: an old Android engine (Chrome 83) got a Math.imul hash wrong
  const key = s => { let a = 1, b = 7; for (const c of norm(s)) { const n = c.codePointAt(0); a = (a * 31 + n) % 1000003; b = (b * 37 + n) % 999983; } return (a * 1000000 + b).toString(36); };
  // The reasons are generated automatically and some are wrong: hidden until a teacher has checked them (set true to show again)
  const REVIEWED = false;
  let D = null, loading;
  const load = base => loading = loading || new Promise(ok => {
    const s = document.createElement('script'); s.src = base + 'why-data.js'; s.onerror = () => { s.remove(); loading = null; ok(); };
    s.onload = () => { const a = window.WHYDATA.split(' '); D = new Map(); for (let i = 0; i < a.length; i += 2) D.set(a[i], a[i + 1]); delete window.WHYDATA; ok(); }; document.head.append(s);
  });
  const OBJ = {i: 'me', he: 'him', she: 'her', we: 'us', they: 'them'}, SUB = {me: 'I', him: 'he', her: 'she', us: 'we', them: 'they', "'s": 'we'};
  const WHO = {i: 'من', you: 'تو یا شما', he: 'او (مرد)', she: 'او (زن)', it: 'آن (چیز یا حیوان)', we: 'ما', they: 'آن‌ها', me: 'من را، به من', him: 'او را (مرد)', her: 'او را (زن)', us: 'ما را', them: 'آن‌ها را'};
  const OWN = {my: ['من', 'mine'], your: ['تو یا شما', 'yours'], his: ['او (مرد)', 'his'], her: ['او (زن)', 'hers'], its: ['آن (چیز یا حیوان)', ''], our: ['ما', 'ours'], their: ['آن‌ها', 'theirs']};
  const FULL = {b: {"'m": 'am', "'re": 'are', "'s": 'is'}, h: {"'ve": 'have', "'s": 'has'}, H: {"'d": 'had'}, l: {"'ll": 'will', wo: 'will'}, m: {"'d": 'would', ca: 'can', wo: 'will', sha: 'shall'}, '^': {"'ve": 'have'}, '#': {}, O: {"'s": 'us'}};
  FULL.B = FULL.v = FULL.f = FULL.b;
  const AUX = {ca: "can", wo: 'will', "'ll": 'will', "'d": 'would', sha: 'shall'};
  const IRP = {children: 'child', men: 'man', women: 'woman', feet: 'foot', teeth: 'tooth', mice: 'mouse', lives: 'life', knives: 'knife', wives: 'wife', leaves: 'leaf', shelves: 'shelf'};
  const MOD = {can: ['«توانستن» یا اجازه', 'v-can'], could: ['«می‌توانست»، یا خواهش مؤدبانه', 'v-can'], would: ['«می‌…» در فرض، یا خواهش مؤدبانه', 'v-would'], should: ['پیشنهاد: «بهتر است»', 'v-should'], must: ['اجبار، یا حدس نزدیک به یقین', 'v-must'], may: ['«شاید»، یا اجازه‌ی رسمی', 'v-might'], might: ['«شاید»، ضعیف‌تر از may', 'v-might'], shall: ['پیشنهاد با I و we', 'v-ask'], ought: ['مثل should', 'v-should']};
  const TIME = {at: 'ساعت و لحظه at می‌گیرد: at six، at night', on: 'روز و تاریخ on می‌گیرد: on Monday', in: 'ماه، سال، فصل و بخش‌های روز in می‌گیرد: in May، in the morning', by: 'by یعنی «تا، نه دیرتر از»', until: 'until یعنی کار تا آن وقت ادامه دارد', since: 'since نقطه‌ی شروع را می‌گوید: since 2020', for: 'for طول زمان را می‌گوید: for two years', during: 'during یعنی «در طول»؛ بعدش اسم می‌آید', before: 'before یعنی «قبل از»', after: 'after یعنی «بعد از»'};
  const PLACE = {in: 'in یعنی «داخلِ» یک جا', on: 'on یعنی «روی» سطح، چسبیده به آن', at: 'at یک نقطه یا محل قرار است: at the door، at school', under: 'under یعنی «زیر»', behind: 'behind یعنی «پشتِ»', between: 'between یعنی «بینِ» دو چیز', near: 'near یعنی «نزدیکِ» و to نمی‌گیرد', above: 'above یعنی «بالاتر از»', below: 'below یعنی «پایین‌تر از»', inside: 'inside یعنی «داخل»', beside: 'beside یعنی «کنارِ»', opposite: 'opposite یعنی «روبه‌روی»', over: 'over یعنی «بالای» یا «از روی»', through: 'through یعنی «از میانِ»', across: 'across یعنی «از این طرف به آن طرفِ»'};
  const QW = {what: 'what می‌پرسد «چه چیزی»', who: 'who می‌پرسد «چه کسی»', where: 'where می‌پرسد «کجا»', when: 'when می‌پرسد «کِی»', why: 'why می‌پرسد «چرا»', how: 'how می‌پرسد «چطور» یا «چقدر»', which: 'which می‌پرسد «کدام» از چند تای مشخص', whose: 'whose می‌پرسد «مالِ چه کسی»', whom: 'whom شکل رسمی who برای مفعول است'};
  const CON = {and: 'and یعنی «و»', but: 'but یعنی «ولی»', or: 'or یعنی «یا»؛ در جمله‌ی منفی «و نه»', so: 'so یعنی «پس»: نتیجه بعدش می‌آید', because: 'because یعنی «چون»: دلیل بعدش می‌آید', although: 'although یعنی «با این‌که»؛ but دیگر لازم نیست', though: 'though یعنی «با این‌که»', while: 'while یعنی «در حالی که»', when: 'when یعنی «وقتی که»؛ برای آینده هم بعدش حال ساده می‌آید', before: 'before یعنی «قبل از این‌که»', after: 'after یعنی «بعد از این‌که»', that: 'that یعنی «که» و دو جمله را به هم وصل می‌کند', since: 'since یعنی «از وقتی که» یا «چون»', until: 'until یعنی «تا وقتی که»', whether: 'whether یعنی «آیا» وسط جمله', as: 'as یعنی «همان‌طور که» یا «چون»', once: 'once یعنی «همین که»', than: 'than یعنی «از» در مقایسه'};
  const QTY = {some: 'some یعنی «مقداری، چند تا»؛ در جمله‌ی مثبت و تعارف می‌آید', any: 'any در جمله‌ی منفی و سؤالی جای some را می‌گیرد', much: 'much با اسم غیرقابل‌شمارش می‌آید', many: 'many با اسم جمع می‌آید', few: 'few با اسم جمع می‌آید: «کم»', little: 'little با اسم غیرقابل‌شمارش یعنی «کم»', no: 'no یعنی «هیچ»؛ فعل دیگر منفی نمی‌شود', every: 'every یعنی «هر»؛ اسم بعدش مفرد است', each: 'each یعنی «هر کدام»؛ اسم بعدش مفرد است', both: 'both یعنی «هر دو»؛ اسم بعدش جمع است', all: 'all یعنی «همه»', several: 'several یعنی «چندین»؛ اسم بعدش جمع است', most: 'most یعنی «بیشترِ»'};
  const DG = {very: 'very یعنی «خیلی»؛ معنی منفی ندارد', too: 'too یعنی «بیش از حد»؛ یک مشکل در آن هست', so: 'so صفت را قوی می‌کند: «این‌قدر»', enough: 'enough یعنی «به اندازه‌ی کافی»: بعد از صفت، ولی قبل از اسم', such: 'such قبل از اسم می‌آید: such a day', really: 'really یعنی «واقعاً»', quite: 'quite یعنی «نسبتاً، کاملاً»', much: 'much صفت مقایسه‌ای را قوی می‌کند: much better'};
  const ON = {tell: 1, my: 1}, IRC = {better: 'good', best: 'good', worse: 'bad', worst: 'bad', further: 'far', farther: 'far', furthest: 'far', less: 'little', least: 'little', more: 'much', most: 'much'};
  const sg = r => /^(he|she|it|this|that|everyone|someone|everything|nobody|anyone|who)$/i.test(r), first = r => /^i$/i.test(r), many = r => /^(you|we|they|these|those)$/i.test(r);
  // The subject in words, so that the learner sees which one decides
  const sub = r => sg(r) || first(r) || many(r) ? r : `${r}`;
  const kind = (r, p) => first(r) ? 'با I' : many(r) ? `با ${r}` : sg(r) ? `با ${r}` : p ? `«${r}» جمع است (they)، پس` : `«${r}» یک نفر یا یک چیز است (he/she/it)، پس`;
  const T = {
    S: c => ['ضمیر فاعلی', `${c.w} یعنی «${WHO[c.l] || ''}» و فاعل جمله است، پس شکل فاعلی می‌آید${OBJ[c.l] ? `، نه ${OBJ[c.l]}` : c.l === 'you' || c.l === 'it' ? '. فاعل و مفعولِ این ضمیر یک شکل دارد' : ''}.`, 'p-subject'],
    I: c => ['it بی‌معنی', 'انگلیسی جمله‌ی بی‌فاعل ندارد. برای هوا، ساعت، روز و فاصله it می‌آید و ترجمه نمی‌شود.', 'p-it'],
    O: c => c.l === "'s" ? ['Let’s = Let us', '’s این‌جا کوتاه‌شده‌ی us است، نه is.', 'v-imper'] : /^(am|is|are|was|were|be|'s)$/i.test(c.r) ? ['ضمیر بعد از be', `در گفتار امروز بعد از be هم شکل مفعولی می‌آید${SUB[c.l] ? `: It was ${c.f}، نه ${SUB[c.l]}` : ''}.`, 'p-object'] : c.self ? ['ضمیر مفعولی', `${c.f} شکل مفعولی است: کار روی او انجام می‌شود.`, 'p-object'] : ['ضمیر مفعولی', `${c.w} مفعولِ ${c.r} است («${WHO[c.f] || c.f}»)، پس شکل مفعولی می‌آید${SUB[c.l] ? `: ${c.f}، نه ${SUB[c.l]}` : ''}.`, 'p-object'],
    o: c => ['ضمیر بعد از حرف اضافه', `بعد از حرف اضافه (${c.r}) همیشه شکل مفعولی می‌آید${SUB[c.l] ? `: ${c.f}، نه ${SUB[c.l]}` : ''}.`, 'p-object'],
    P: c => ['صفت ملکی', `${c.w} می‌گوید ${c.r} مالِ چه کسی است: ${OWN[c.l][0]}. صفت ملکی همیشه قبل از اسم می‌آید${c.l === 'his' || c.l === 'her' ? ' و جنسِ صاحب را نشان می‌دهد، نه جنسِ چیز را' : ''}${OWN[c.l][1] && OWN[c.l][1] !== c.l ? `. تنها که باشد می‌شود ${OWN[c.l][1]}` : ''}.`, 'p-possadj'],
    M: c => ['ضمیر ملکی', `${c.w} خودش جای «صاحب + چیز» را گرفته است، پس بعدش اسم نمی‌آید.`, 'p-posspron'],
    X: c => ['ضمیر انعکاسی', `فاعل و مفعول یک نفرند یا تأکید است: ${c.w}${c.self ? '' : ` به ${c.r} برمی‌گردد`}.`, 'p-reflexive'],
    T: c => ['اشاره', `${c.l === 'this' ? 'this: یکی و نزدیک' : c.l === 'that' ? 'that: یکی و دور' : c.l === 'these' ? 'these: چند تا و نزدیک' : 'those: چند تا و دور'}. ${/these|those/.test(c.l) ? `${c.r} جمع است، پس اشاره هم جمع است` : `${c.r} مفرد است، پس اشاره هم مفرد است`}.`, 'p-this'],
    t: c => ['اشاره بدون اسم', `${c.w} این‌جا تنها آمده و جای خودِ چیز یا حرف را گرفته است.`, 'p-this'],
    W: c => ['که (ضمیر موصولی)', `${c.w} به ${c.self ? 'اسم یا جمله‌ی قبل' : c.r} برمی‌گردد و درباره‌اش توضیح می‌دهد. who برای آدم است، which برای چیز و that برای هر دو.`, 'p-relative'],
    1: c => ['one به‌جای اسم', `${c.w} جای اسمی را گرفته که قبلاً گفته شده، تا تکرار نشود.`, 'p-one'],
    Y: c => ['ضمیر نامعین', `${/^some/.test(c.l) ? 'some- در جمله‌ی مثبت می‌آید' : /^any/.test(c.l) ? 'any- در جمله‌ی منفی و سؤالی می‌آید' : /^no/.test(c.l) ? 'no- خودش منفی است، پس فعل منفی نمی‌شود' : 'every- یعنی «همه»، ولی فعلش مفرد است'}. ${c.w} مفرد حساب می‌شود.`, 'p-some'],
    J: c => ['there: «هست، وجود دارد»', 'برای گفتن این‌که چیزی هست، there + be می‌آید. there این‌جا «آن‌جا» معنی نمی‌دهد.', 'n-there'],
    A: c => ['صفت قبل از اسم', `${c.w} می‌گوید ${c.r} چطور است. برعکس فارسی، صفت قبل از اسم می‌آید${/s$/.test(c.r) ? ' و با اسم جمع هم s نمی‌گیرد' : ''}.`, 'a-place'],
    a: c => ['صفت بعد از فعل', `بعد از ${FULL.b[c.r.toLowerCase()] || c.r} حالِ فاعل را می‌گوییم، پس صفت می‌آید، نه قید با ly.${/^(bored|tired|excited|interested|surprised|worried|scared|confused|disappointed|annoyed)$/.test(c.l) ? ' ed یعنی داشتنِ این حس.' : /^(boring|tiring|exciting|interesting|surprising|confusing|disappointing|annoying)$/.test(c.l) ? ' ing یعنی سازنده‌ی این حس.' : ''}`, /(ed|ing)$/.test(c.l) ? 'a-eding' : 'a-place'],
    C: c => c.l === 'more' || c.l === 'less' ? ['مقایسه', `${c.w} یعنی «${c.l === 'more' ? 'بیشتر' : 'کمتر'}»: قبل از صفت بلند (more expensive) یا قبل از اسم (more time).`, 'a-comp'] : ['صفت مقایسه‌ای', IRC[c.l] ? `${c.w} شکل بی‌قاعده‌ی مقایسه‌ی ${IRC[c.l]} است؛ more نمی‌گیرد.` : `برای مقایسه‌ی دو چیز، صفت یا قید کوتاه er می‌گیرد؛ دیگر more نمی‌خواهد.`, 'a-comp'],
    c: c => ['than', 'بعد از صفت مقایسه‌ای، «از» می‌شود than، نه from.', 'a-comp'],
    U: c => c.l === 'the' ? ['the با صفت عالی', '«ترین» فقط یکی است و همه می‌دانند کدام، پس the می‌گیرد.', 'a-super'] : ['صفت عالی', c.l === 'most' || c.l === 'least' ? `صفت بلند est نمی‌گیرد؛ قبلش the ${c.l} می‌آید.` : IRC[c.l] ? `${c.w} شکل بی‌قاعده‌ی «ترین» برای ${IRC[c.l]} است.` : 'صفت کوتاه با est یعنی «ترین».', 'a-super'],
    '=': c => ['as … as', 'as + صفت ساده + as یعنی «به همان اندازه». صفت er نمی‌گیرد.', 'a-as'],
    d: c => ['شدت', `${DG[c.l] || ''}.`, 'a-degree'],
    ';': c => ['be supposed to', 'be supposed to + فعل ساده یعنی «قرار است» یا «باید».', 'v-should'],
    F: c => c.i === 0 && /^(rarely|seldom|never)$/.test(c.l) ? ['قید منفی اول جمله', `${c.w} برای تأکید اول آمده، پس جمله مثل سؤال وارونه می‌شود: فعل کمکی، بعد فاعل.`, 'v-inversion'] : ['قید تکرار', `${c.w} قبل از فعل اصلی می‌آید، ولی بعد از am، is، are و فعل کمکی.`, 'a-freq'],
    D: c => ['قید', /ly$/.test(c.l) ? `${c.w} می‌گوید کارِ ${c.r} چطور انجام می‌شود. توضیح فعل است، پس قید با ly می‌آید، نه صفت.` : `${c.w} می‌گوید کارِ ${c.r} چطور انجام می‌شود. ${c.l === 'well' ? 'قیدِ good می‌شود well.' : 'این قید ly نمی‌گیرد.'}`, 'a-adverb'],
    b: c => ['فعل بودن', `${c.self ? '' : `${kind(c.r, c.f === 'are')} `}فعل be به شکل ${c.f} می‌آید${c.f !== c.w ? ` (${c.w} کوتاه‌شده‌ی ${c.f} است)` : ''}: am فقط با I، is با he/she/it و are با you/we/they.`, 'v-be'],
    w: c => ['بودن در گذشته', `${c.self ? '' : `${kind(c.r, c.l === 'were')} `}گذشته‌ی be می‌شود ${c.w}: was با I/he/she/it و were با you/we/they.`, 'v-was'],
    '#': c => ['were در فرض', `فرضِ غیرواقعی است، پس با ${c.r} هم were می‌آید، نه was.`, 'v-if'],
    f: c => ['be going to: قصد و برنامه', `«می‌خواهم این کار را بکنم»: be + going to + فعل ساده. ${c.f} با فاعل${c.self ? '' : ` (${c.r})`} هماهنگ شده است.`, 'v-future'],
    B: c => ['be + ing', `کار در جریان است: be با فاعل${c.self ? '' : ` (${c.r})`} هماهنگ می‌شود (${c.f}) و فعل اصلی ing می‌گیرد.`, 'v-cont'],
    g: c => c.l === 'going' && c.nx === 'to' ? ['going to', 'be going to + فعل ساده یعنی «قصد دارم».', 'v-future'] : ['فعل با ing', `بعد از ${FULL.b[c.r] || c.r} فعل ing گرفته است: کار در آن لحظه یا این روزها در جریان است.`, 'v-cont'],
    r: c => sg(c.r) ? ['فعل ساده', `بعد از خواستن، پیشنهاد یا ضرورت (insist, suggest, vital) فعل ساده می‌ماند و با ${c.r} هم s نمی‌گیرد.`, ''] : ['حال ساده', `${c.self ? '' : `${first(c.r) || many(c.r) ? `با ${c.r}` : `«${c.r}» جمع است و`} `}فعل ساده می‌ماند. s فقط با he، she و it می‌آید.`, 'v-pres'],
    s: c => ['s سوم شخص', `${c.self ? '' : `${kind(c.r)} `}فعل در حال ساده s می‌گیرد: ${c.w}.`, 'v-pres'],
    V: c => c.nx === 'to' ? ['have to: «باید»', `${c.w} to یعنی مجبور بودن. ${/has/i.test(c.w) ? 'با he/she/it می‌شود has to' : 'با he/she/it می‌شود has to؛ این‌جا have درست است'}.`, 'v-must'] : ['داشتن', `${c.self ? '' : `${kind(c.r, c.l === 'have')} `}${c.l === 'has' ? 'has می‌آید' : 'have می‌آید'}. has فقط با he، she و it است.`, 'v-have'],
    e: c => ['گذشته‌ی باقاعده', `کار تمام شده است، پس فعل ed گرفته: ${c.w}. ed با همه‌ی فاعل‌ها یکی است.`, 'v-past'],
    E: c => ['گذشته‌ی بی‌قاعده', `${c.w} شکل گذشته است و ed نمی‌گیرد؛ باید حفظ شود. با همه‌ی فاعل‌ها یکی است.`, 'v-irreg'],
    '!': c => ['گذشته، ولی معنی الان', `${c.w} شکل گذشته دارد، ولی درباره‌ی گذشته نیست. بعد از if و wish شکل گذشته یعنی این فرض واقعی نیست.`, 'v-if'],
    k: c => { const d = c.l === 'did', who = c.self ? '' : d ? ' زمان گذشته را did نشان می‌دهد' : ` ${kind(c.r, c.l === 'do')} ${c.l} می‌آید`; return c.neg ? ['فعل کمکی برای منفی', c.self && !d ? 'برای «نکن» Don’t + فعل ساده می‌آید.' : `فعل معمولی خودش not نمی‌گیرد؛ do کمک می‌کند.${who}.`, 'v-do'] : c.ask ? ['فعل کمکی برای سؤال', `در سؤال، do قبل از فاعل می‌آید و ترجمه نمی‌شود.${who}.`, d ? 'v-did' : 'v-do'] : ['do برای تأکید', 'این‌جا سؤال یا منفی نیست؛ do می‌گوید «واقعاً».', 'v-do']; },
    n: c => ['منفی', c.self || !/^(ca|wo|do|does|did|is|are|was|were|have|has|had|would|could|should|must|might|'m|'re|'s|'ve|'d|'ll|can|will)$/i.test(c.r) ? 'not چیزی را که بعدش می‌آید منفی می‌کند.' : `not بعد از فعل کمکی می‌آید${c.w.toLowerCase() === 'not' ? '' : ` و به آن می‌چسبد: ${AUX[c.r.toLowerCase()] || c.r} + not`}.`, 's-neg'],
    L: c => ['فعل ساده', c.self ? 'این‌جا فعل ساده می‌آید.' : `بعد از ${AUX[c.r.toLowerCase()] || c.r} فعل ساده می‌ماند: نه s، نه ed، نه to.`, /^d(o|oes)$/i.test(c.r) ? 'v-do' : /^did$/i.test(c.r) ? 'v-did' : 'v-modal'],
    i: c => ['to + فعل', `to این‌جا «به» نیست؛ فعل ${c.r} را به فعل قبلی وصل می‌کند یا هدف را می‌گوید: «تا، برای این‌که».`, 'v-toing'],
    z: c => ['فعل بعد از to', 'بعد از این to فعل ساده می‌آید و صرف نمی‌شود.', 'v-toing'],
    Z: c => ['فعل ساده بعد از make و let', `بعد از ${c.r} + کسی یا چیزی، فعل بدون to می‌آید.`, 'v-causative'],
    G: c => ['فعل + ing', `بعد از ${c.r} فعل ing می‌گیرد، چون مثل اسم به کار رفته: «${'…'}کردن».`, 'v-toing'],
    ')': c => ['ing به‌جای اسم', `${c.w} فاعل جمله است، یعنی خودِ «کار». فعل بعدش مفرد است.`, 'v-toing'],
    x: c => c.l === 'having' ? ['having + شکل سوم', 'یعنی «بعد از این‌که …» یا «چون …»: این کار قبل از فعل اصلی تمام شده است.', 'v-toing'] : ['شکل ing', `${c.w} کاری را می‌گوید که هم‌زمان است، دلیل است یا مثل اسم به کار رفته.`, 'v-toing'],
    h: c => ['حال کامل', `have/has + شکل سوم: کار از گذشته تا الان اثر دارد. ${c.self ? 'has با he/she/it' : `${kind(c.r, c.f === 'have')} ${c.f} می‌آید`}.`, 'v-perfect'],
    H: c => ['گذشته‌ی کامل', 'had + شکل سوم: کاری که قبل از یک کار دیگر در گذشته انجام شده است. با همه‌ی فاعل‌ها had است.', 'v-pastperf'],
    '^': c => /^(will|wo|'ll)$/i.test(c.r) ? ['آینده‌ی کامل', 'will have + شکل سوم یعنی «تا آن زمان تمام شده است». با he و she هم have می‌ماند.', 'v-future'] : ['حدس یا حسرت درباره‌ی گذشته', `بعد از ${AUX[c.r.toLowerCase()] || c.r} همیشه have می‌آید، حتی با he و she. شکل سوم بعدش یعنی کار مربوط به گذشته است.`, 'v-modalpast'],
    q: c => ['شکل سوم فعل', c.l === 'been' ? 'been شکل سوم be است و بعد از have، has یا had می‌آید.' : `بعد از ${{"'ve": 'have', "'s": 'has', "'d": 'had'}[c.r.toLowerCase()] || c.r} شکل سوم فعل می‌آید، نه گذشته‌ی ساده.`, 'v-perfect'],
    v: c => ['be در مجهول', `فاعل${c.self ? '' : ` (${c.r})`} کار را انجام نمی‌دهد؛ کار روی آن انجام می‌شود. زمان را be نشان می‌دهد: ${c.f}.`, 'v-passive'],
    Q: c => ['شکل سوم در مجهول', 'be (یا get) + شکل سوم یعنی «…شد، …می‌شود»: مهم این است که چه شد، نه این‌که چه کسی کرد.', 'v-passive'],
    '>': c => ['have + چیز + شکل سوم', `کار را کسِ دیگری برای فاعل انجام می‌دهد.`, 'v-causative'],
    '<': c => ['شکل سوم مثل صفت', `${c.w} یعنی «…شده» و درباره‌ی اسم کنارش توضیح می‌دهد.`, 'a-eding'],
    m: c => { const m = MOD[c.f.toLowerCase()] || ['', 'v-modal']; return ['فعل وجهی', `${c.f}${m[0] ? `: ${m[0]}` : ''}. با همه‌ی فاعل‌ها یک شکل دارد و بعدش فعل ساده می‌آید.`, m[1]]; },
    l: c => ['آینده با will', 'will + فعل ساده: تصمیم همان لحظه، قول یا پیش‌بینی. با همه‌ی فاعل‌ها یکی است.', 'v-future'],
    K: c => ['used to', 'used to + فعل ساده یعنی «قبلاً این‌طور بود و دیگر نیست».', 'v-usedto'],
    '"': c => ['had better', 'had better + فعل ساده یعنی «بهتر است». had این‌جا معنی گذشته ندارد.', 'v-should'],
    u: c => c.l === 'let' && c.nx === "'s" ? ['Let’s: «بیا …»', 'Let’s + فعل ساده یعنی «بیا با هم این کار را بکنیم».', 'v-imper'] : ['دستور و خواهش', 'جمله‌ی امری فاعل ندارد و با فعل ساده شروع می‌شود؛ منظور «تو» یا «شما» است.', 'v-imper'],
    N: c => ['a یا an', c.nx ? (c.l === 'an' ? `یکی از چند تا، برای بار اول. ${c.nx} با صدای صدادار شروع می‌شود، پس an.` : `یکی از چند تا، برای بار اول. ${c.nx} با صدای بی‌صدا شروع می‌شود، پس a.`) : 'یکی از چند تا، برای بار اول.', 'n-an'],
    R: c => /^(morning|afternoon|evening)$/.test(c.r) ? ['the با بخش‌های روز', `${c.r} با in همیشه the می‌گیرد: in the ${c.r}. ولی at night بدون the است.`, 'r-time'] : ['the', `گوینده و شنونده می‌دانند کدام ${c.r}: یا قبلاً گفته شده، یا فقط یکی است.`, 'n-the'],
    '(': c => ['the … the …', 'هر چه این بیشتر، آن بیشتر: هر دو طرف the + صفت مقایسه‌ای می‌گیرد.', 'a-comp'],
    $: c => c.pv === 'a' && /^(little|few)$/.test(c.l) ? ['مقدار', `a ${c.l} یعنی «کمی، چند تا» و مثبت است؛ بدون a یعنی «خیلی کم».`, 'n-quant'] : ['مقدار', `${QTY[c.l] || ''}.`, 'n-quant'],
    p: c => ['اسم جمع', IRP[c.l] ? `${c.w} جمع بی‌قاعده‌ی ${IRP[c.l]} است.` : `بیش از یکی است، پس اسم s جمع گرفته: ${c.w}.`, 'n-plural'],
    _: c => ['غیرقابل‌شمارش', `${c.w} معمولاً شمرده نمی‌شود، پس a و s نمی‌گیرد.`, 'n-count'],
    '%': c => ['حرف اضافه‌ی زمان', `${TIME[c.l]}.`, 'r-time'],
    '/': c => ['حرف اضافه', `${PLACE[c.l] || `${c.w} به ${c.r} وصل شده است`}${/^(in|on|at|over)$/.test(c.l) ? '. در عبارت‌های ثابت معنی دیگری هم دارد' : ''}.`, 'r-place'],
    '-': c => ['حرف اضافه‌ی حرکت', c.l === 'to' ? 'to یعنی «به»، برای مقصد یا گیرنده.' : c.l === 'into' ? 'into یعنی «به داخلِ»: حرکت از بیرون به تو.' : c.l === 'from' ? 'from یعنی «از»: مبدأ.' : `${PLACE[c.l] || c.w}.`, 'r-move'],
    '+': c => ['فعل با حرف اضافه‌ی ثابت', `${c.r} با ${c.w} می‌آید. این جفت را با هم حفظ کن، چون با فارسی یکی نیست.`, 'r-verb'],
    '*': c => ['صفت با حرف اضافه‌ی ثابت', `${c.r} با ${c.w} می‌آید. این جفت را با هم حفظ کن.`, 'r-adj'],
    y: c => ['فعل دوکلمه‌ای', `${c.r} ${c.w} با هم یک معنی دارد؛ معنی آن همیشه از خود دو کلمه پیدا نیست.`, 'v-phrasal'],
    '?': c => ['کلمه‌ی پرسشی', `${QW[c.l] || c.w}. اول جمله می‌آید و بعدش فعل کمکی.`, 's-wh'],
    j: c => c.nx === 'to' ? ['کلمه‌ی پرسشی + to', `${c.w} to + فعل ساده: مثلاً how to swim یعنی «چطور شنا کردن».`, 's-indirect'] : ['سؤال داخل جمله', `${c.w} این‌جا وسط جمله است، پس ترتیب مثل جمله‌ی خبری است: اول فاعل، بعد فعل.`, 's-indirect'],
    '&': c => ['کلمه‌ی ربط', `${CON[c.l] || `${c.w} دو بخش را به هم وصل می‌کند`}.`, 's-join'],
    ':': c => ['شرط', c.l === 'unless' ? 'unless یعنی «مگر این‌که» و خودش منفی است.' : 'if یعنی «اگر». در بخشِ if معمولاً will نمی‌آید.', c.l === 'unless' ? 'v-unless' : 'v-if'],
    "'": c => ['مالکیت با s’', `صاحب اول می‌آید، بعد ’s و بعد چیز: ترتیب برعکس فارسی است.`, 'p-apos'],
  };
  const LONE = {me: 'O', him: 'O', us: 'O', them: 'O', i: 'S', he: 'S', she: 'S', we: 'S', they: 'S', my: 'P', your: 'P', our: 'P', their: 'P', its: 'P', mine: 'M', yours: 'M', hers: 'M', ours: 'M', theirs: 'M', a: 'N', an: 'N', can: 'm', could: 'm', should: 'm', must: 'm', might: 'm', may: 'm', would: 'm', will: 'l', "'ll": 'l', very: 'd', too: 'd', always: 'F', usually: 'F', often: 'F', sometimes: 'F', never: 'F', because: '&', although: '&', if: ':', unless: ':', than: 'c'};
  const nounAfter = 'P'; // LONE gives no word to lean on, so what needs one takes the next word
  function of(text) {
    const P = [...text.matchAll(PIECE)].map(m => ({w: m[0], at: m.index, end: m.index + m[0].length})), k = D && D.get(key(text)), known = k && k.length === P.length * 2;
    return P.map((p, i) => {
      const l = p.w.toLowerCase().replace(/’/g, "'"); let code = known ? k[2 * i] : LONE[l] || '.', j = known ? k.charCodeAt(2 * i + 1) - 48 : code === nounAfter && P[i + 1] ? i + 1 : i;
      if (!known && code === nounAfter && !P[i + 1]) code = '.';
      const f = (FULL[code] || {})[l] || p.w, nx = P[i + 1] ? P[i + 1].w : '', r = P[j] ? P[j].w.replace(/’/g, "'") : p.w;
      const low = x => /^i$/i.test(x) || !/^(you|he|she|it|we|they|this|that|these|those|my|your|his|her|its|our|their|do|does|did|am|is|are|was|were|have|has|had|can|could|will|would|should|must|may|might|let|wo|ca|there|who|what|a|an|the|for|at|on|in|by|to|from|between|under|behind|with|about|of)$/i.test(x) ? x : x.toLowerCase();
      const c = {i, w: i ? p.w.replace(/’/g, "'") : low(p.w.replace(/’/g, "'")), l, f: low(f), r: low(r), pv: P[i - 1] ? P[i - 1].w.toLowerCase() : '', self: j === i, nx: nx.replace(/’/g, "'"), neg: /^(n['’]t|not)$/i.test(nx), ask: !!(P[i + 1] && j === i + 1) || (j > i)};
      const e = T[code] && T[code](c); return {...p, code, known, title: e ? e[0] : '', text: e ? e[1].replace(/\.\.$/, '.') : '', id: e ? e[2] : ''};
    });
  }
  // The reasons of the word that starts at `at` and is `n` long ("I'm" is two pieces)
  const word = (text, at, n) => (REVIEWED ? of(text) : []).filter(p => p.title && p.at < at + n && p.end > at);
  // A question made from a sentence of the course: [sentence with a gap, right, [wrong, wrong], Persian, why]. null when more than one answer could be right.
  const SET = {'p-subject': 'S', 'p-object': 'Oo', 'p-possadj': 'P', 'v-be': 'b', 'v-was': 'w', 'v-cont': 'B', 'v-pres': 'sr', 'v-do': 'k', 'v-did': 'k', 'v-have': 'V', 'v-perfect': 'h', 'n-an': 'N', 'p-this': 'T', 'v-irreg': 'E', 'v-past': 'e'};
  const pick = (a, no) => a.filter(x => !no.includes(x)).sort(() => Math.random() - .5).slice(0, 2), GEN = {he: 1, she: 1, it: 1, him: 1, her: 1, his: 1, its: 1};
  const plus = v => /(ss|sh|ch|x|z|o)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's', minus = v => /ies$/.test(v) && v.length > 4 ? v.slice(0, -3) + 'y' : /(ss|sh|ch|x|zz|o)es$/.test(v) ? v.slice(0, -2) : v.slice(0, -1);
  function drill(text, fa, id) {
    const L = of(text), set = SET[id]; if (!set || !fa) return null; const c = L.filter(p => p.known && p.id === id && set.includes(p.code)); if (c.length !== 1) return null; const p = c[0], l = p.w.toLowerCase().replace(/’/g, "'"); let ok = p.w, bad;
    if (p.code === 'S') { if (l === 'you' || l === 'it' || GEN[l] && !/\(/.test(fa)) return null; bad = [OBJ[l], ...pick(['I', 'he', 'she', 'we', 'they'].filter(x => x.toLowerCase() !== l), []).slice(0, 1)]; }
    else if (p.code === 'O' || p.code === 'o') { if (!SUB[l] || GEN[l] || l === "'s") return null; bad = [SUB[l], pick(['me', 'us', 'them'], [l])[0]]; }
    else if (p.code === 'P') { bad = [{my: 'I', your: 'you', his: 'he', her: 'she', its: "it's", our: 'us', their: 'them'}[l], GEN[l] ? pick(['my', 'our'], [])[0] : pick(['my', 'your', 'our', 'their'], [l])[0]]; }
    else if (p.code === 'b' || p.code === 'B') { ok = FULL.b[l] || l; bad = /^wa?e?/.test(ok) ? [ok === 'was' ? 'were' : 'was', 'be'] : ['am', 'is', 'are'].filter(x => x !== ok); }
    else if (p.code === 'w') { ok = l; if (/^were .* to /i.test(text)) return null; bad = [l === 'was' ? 'were' : 'was', 'be']; }
    else if (p.code === 's' || p.code === 'r') { if (/^(do|does|has|have|be|let)$/.test(l) || /had better/i.test(text)) return null; const v = p.code === 's' ? minus(l) : l; ok = l; bad = p.code === 's' ? [v, v.replace(/([^e])e$/, '$1') + 'ing'] : [plus(v), 'am ' + v]; if (/مضارع/.test(p.title)) return null; }
    else if (p.code === 'k') { if (id === 'v-did') { if (l !== 'did') return null; bad = ['do', 'was']; } else { if (l === 'did') return null; bad = [l === 'do' ? 'does' : 'do', 'are']; } }
    else if (p.code === 'V') { if (!/^(has|have)$/.test(l)) return null; bad = [l === 'has' ? 'have' : 'has', 'having']; }
    else if (p.code === 'h') { ok = FULL.h[l] || l; bad = [ok === 'has' ? 'have' : 'has', 'having']; if (/^(have|has)$/.test(ok) === false) return null; }
    else if (p.code === 'N') { ok = l; bad = [l === 'a' ? 'an' : 'a', '–']; }
    else if (p.code === 'T') { bad = {this: ['these', 'those'], that: ['these', 'those'], these: ['this', 'that'], those: ['this', 'that']}[l]; }
    else if (p.code === 'e') { if (/\b(was|were)\b/i.test(text)) return null; const v = L.find(x => x.at === p.at) && l.replace(/ied$/, 'y').replace(/([^aeiou])\1ed$/, '$1').replace(/ed$/, ''); bad = ['did ' + l, v === l ? 'is ' + l : 'was ' + l]; }
    else if (p.code === 'E') { if (/^(was|were|had|did)$/.test(l)) return null; bad = [l + 'ed', 'did ' + l]; }
    if (!bad || bad.some(x => !x)) return null; const big = p.at === 0 && !/^['’]/.test(p.w), cap = x => big && x !== '–' ? x[0].toUpperCase() + x.slice(1) : x, tight = /['’]/.test(p.w[0]) && ok !== p.w;
    return [`${text.slice(0, p.at)}${tight ? ' ' : ''}___${text.slice(p.end)}`, cap(ok), bad.map(cap), fa, REVIEWED ? p.text : ''];
  }
  const h = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const one = (p, w) => `<div class="wy"><b>${w ? `<span lang="en" dir="ltr">${h(p.w)}</span>` : ''}${Book.text(p.title)}</b><p>${Book.text(p.text)}${p.id ? ` <a class="wy-a" href="#" data-topic="${p.id}">قاعده‌ی کامل</a>` : ''}</p></div>`;
  // For the small word popup: one reason in full, or two in short with the way to the full ones
  const brief = L => (L.length === 1 ? one(L[0]) : `<p class="wy-br">${L.map(p => `<span><bdi lang="en" dir="ltr">${h(p.w)}</bdi> ${Book.text(p.title)}</span>`).join('')}</p>`);
  // The whole sentence, word by word
  function sentence(el, text, fa) {
    const L = of(text); let html = '', at = 0; L.forEach((p, i) => { html += h(text.slice(at, p.at)) + (p.title ? `<button data-k="${i}">${h(p.w)}</button>` : h(p.w)); at = p.end; }); html += h(text.slice(at));
    el.innerHTML = `<div class="wy-s"><p class="wy-en" lang="en" dir="ltr">${html}</p>${fa ? `<p class="wy-fa">${Book.text(fa)}</p>` : ''}</div>${L.map((p, i) => p.title ? `<div data-r="${i}">${one(p, true)}</div>` : '').join('') || '<p class="wy-fa">برای این جمله توضیح کلمه‌به‌کلمه نداریم.</p>'}`;
    el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const r = el.querySelector(`[data-r="${b.dataset.k}"]`); el.querySelectorAll('[data-r]').forEach(x => x.classList.toggle('on', x === r)); r.scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); }; });
  }
  // A layer over the lesson, so that asking "why" never loses the learner's place. show(el, close) fills it.
  let layer = null;
  function close() { if (layer) { const l = layer; layer = null; l.el.remove(); document.documentElement.classList.remove('wy-on'); if (l.back && l.back.isConnected) l.back.focus({preventScroll: true}); if (history.state && history.state.wy) { mine = true; history.back(); } } }
  // Registered before the apps' own listeners: a step back that only closes the layer is not theirs
  let mine = false; addEventListener('popstate', e => { if (mine) { mine = false; e.stopImmediatePropagation(); } else if (layer) { e.stopImmediatePropagation(); close(); } });
  function open(title, show) {
    const old = layer; if (!old) { const el = document.createElement('div'); el.id = 'wy'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.innerHTML = '<div class="wy-top"><b></b><button aria-label="بستن">بستن</button></div><div class="wy-b"></div>'; document.body.append(el); layer = {el, back: document.activeElement}; document.documentElement.classList.add('wy-on'); history.pushState({wy: 1}, ''); el.querySelector('button').onclick = close; el.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') close(); }; }
    const el = layer.el; el.setAttribute('aria-label', title); el.querySelector('.wy-top b').textContent = title; el.querySelector('.wy-top button').focus(); const b = el.querySelector('.wy-b'); b.scrollTop = 0; b.innerHTML = '<div class="wy-in"></div>'; show(b.firstChild);
  }
  // api: as for Book.show. The topic opens inside the layer; its links too.
  function topic(id, api) {
    open('کتاب قاعده‌ها', el => { Book.show(el, id, {...api, link: x => '#' + (x || 'list'), home: '#end'}); });
    layer.el.querySelector('.wy-b').onclick = e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.dataset.topic) return; e.preventDefault(); const x = a.getAttribute('href').slice(1); if (x === 'end') close(); else topic(x === 'list' ? '' : x, api); };
  }
  let API = () => ({});
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-topic],[data-why]'); if (!a) return; e.preventDefault(); if (a.dataset.topic) topic(a.dataset.topic, API()); else load(API().base).then(() => open('چرا این‌جوری؟', el => sentence(el, a.dataset.why, a.dataset.fa))); });
  return {reviewed: REVIEWED, load, brief, drill, canDrill: id => !!SET[id], of, word, one, close, topic, key, use: f => { API = f; }, open: () => !!layer, chip: (text, fa) => REVIEWED ? `<button type="button" class="wy-chip" data-why="${h(text)}" data-fa="${h(fa || '')}">چرا این‌جوری؟</button>` : ''};
})();
