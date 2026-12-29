// Mistakes Persian speakers often make, found without an AI. Used by both apps.
// A rule is [pattern, correction, the rule in Persian]. A miss is better than a false correction:
// add a rule only with a correct sentence that it must leave alone.
const slip = (() => {
  const PAST = {go: 'went', goes: 'went', eat: 'ate', eats: 'ate', see: 'saw', sees: 'saw', buy: 'bought', buys: 'bought', come: 'came', comes: 'came', take: 'took', takes: 'took', make: 'made', makes: 'made', get: 'got', gets: 'got', meet: 'met', meets: 'met', write: 'wrote', drink: 'drank', sleep: 'slept', have: 'had', has: 'had', work: 'worked', works: 'worked', live: 'lived', study: 'studied', studies: 'studied', watch: 'watched', visit: 'visited', play: 'played', cook: 'cooked', call: 'called', start: 'started', finish: 'finished', walk: 'walked', talk: 'talked', stay: 'stayed', arrive: 'arrived'};
  const THIRD = {go: 'goes', like: 'likes', work: 'works', live: 'lives', want: 'wants', have: 'has', play: 'plays', need: 'needs', know: 'knows', think: 'thinks', speak: 'speaks', love: 'loves', study: 'studies', eat: 'eats', come: 'comes', get: 'gets', make: 'makes', take: 'takes', see: 'sees', buy: 'buys', watch: 'watches', teach: 'teaches', drink: 'drinks', drive: 'drives', cook: 'cooks', feel: 'feels', start: 'starts'};
  const BASE = {went: 'go', saw: 'see', ate: 'eat', had: 'have', did: 'do', got: 'get', bought: 'buy', came: 'come', took: 'take', made: 'make', likes: 'like', works: 'work', goes: 'go', lives: 'live', wants: 'want', has: 'have', plays: 'play', knows: 'know', speaks: 'speak'};
  const low = s => s.toLowerCase();
  const BASES = Object.keys(THIRD).join('|');
  // The start of a clause, where «he go» is certainly wrong. Not after did, can, let, see her …
  const START = '((?:^|[.!?,;] *|\\b(?:but|because|so|think) +|(?<!\\b(?:he|she|I|you|father|mother|brother|sister) )\\b(?:and|then) +)(?:he|she|it)|(?:^|[.!?;] *)my (?:father|mother|brother|sister|friend|wife|husband|boss))';
  const END = '(?=\\s*(?:$|[.!?,]))';
  const past = m => `${m[1]}${m[2]} ${PAST[low(m[3])]}`;
  const JOB = 'student|teacher|nurse|doctor|engineer|manager|waiter|driver|accountant|lawyer|chef|designer|programmer|pharmacist|dentist';
  const RULES = [
    [/\bI(?: am|'m) agree\b/i, () => 'I agree', 'agree خودش فعل است و am نمی‌خواهد.'],
    [/\bI have (\d+|\w+teen|twenty|thirty|forty|fifty|sixty) years(?: old)?(?=\s*(?:$|[.!?,]|and\b|old\b))/i, m => `I am ${m[1]} years old`, 'سن را با am می‌گوییم، نه have.'],
    // the past: one simple clause with a time that is over
    [/^((?:yesterday|last (?:night|week|month|year)|\w+ (?:days?|weeks?|months?|years?) ago)[, ]+)(I|we|you|they|he|she) (go|goes|eat|eats|see|sees|buy|buys|come|comes|take|takes|meet|meets|work|works|visit)\b/i, past, 'برای زمانِ گذشته فعل گذشته می‌آید.'],
    [/^()(I|we|you|they|he|she) (go|goes|eat|eats|see|sees|buy|buys|come|comes|take|takes|meet|meets|work|works|visit)\b(?=(?:(?!\b(?:that|which|what|who|where|if|because|but|every|usually|always|now|today|will)\b)[^.!?,])*\b(?:yesterday|last (?:night|week|month|year)|\w+ (?:days?|weeks?|months?|years?) ago)\b)/i, past, 'برای زمانِ گذشته فعل گذشته می‌آید.'],
    // he, she and it
    [new RegExp(`(?<!^(?:can|could|will|would|should|did|does|do|must|may|might)\\b[^.!?]*)${START} (${BASES})\\b(?! (?:and|or) )`, 'i'), m => `${m[1]} ${THIRD[low(m[2])]}`, 'با he و she، فعل زمان حال s می‌گیرد.'],
    [/\b(he|she|it) don't\b/i, m => `${m[1]} doesn't`, "برای he و she و it می‌گوییم doesn't."],
    [/\b(didn't|did not|doesn't|does not|don't|do not|can't|can|will|won't|should|must) (went|saw|ate|had|did|got|bought|came|took|made|likes|works|goes|lives|wants|has|plays|knows|speaks)\b/i, m => `${m[1]} ${BASE[low(m[2])]}`, 'بعد از فعل کمکی، شکل ساده‌ی فعل می‌آید.'],
    [/^(does|did) (he|she|it) (likes|works|goes|lives|wants|has|plays|knows|speaks|went|saw|ate|had|got)\b/i, m => `${m[1]} ${m[2]} ${BASE[low(m[3])]}`, 'بعد از does و did، شکل ساده‌ی فعل می‌آید.'],
    [/\bI has\b/i, () => 'I have', 'با I می‌گوییم have.'],
    [/(^|[.!?,] *)(he|she) have\b/i, m => `${m[1]}${m[2]} has`, 'با he و she می‌گوییم has.'],
    [/\b(we|they|you) was\b/i, m => `${m[1]} were`, 'با we و they و you می‌گوییم were.'],
    [/(^|[.!?,] *)(he|she) are\b/i, m => `${m[1]}${m[2]} is`, 'با he و she می‌گوییم is.'],
    [/(^|[.!?,] *)(we|they) is\b/i, m => `${m[1]}${m[2]} are`, 'با we و they می‌گوییم are.'],
    // am, is, are
    [/\bI(?: am|'m) (work|go|live|like|want|study|play|need|think|know)\b/i, m => `I ${m[1]}`, 'فعل ساده کنار am نمی‌آید.'],
    [/\bI(?: am|'m) born\b/i, () => 'I was born', 'تولد در گذشته است: was born.'],
    [/\bI(?: am|'m) have\b/i, () => 'I have', 'دو فعل پشت هم نمی‌آید: I have.'],
    [/\bI from\b/i, () => "I'm from", "فعل am جا افتاده: I'm from …"],
    [/\b[Mm]y name(?= (?!is\b|was\b|and\b)[A-Z])/, m => `${m[0]} is`, 'فعل is جا افتاده: My name is …'],
    [/\b(I|he|she|we|they) (very \w+|happy|tired|hungry|busy)(?=\s*(?:$|[.!?,]))/i, m => `${m[1]} ${/^i$/i.test(m[1]) ? 'am' : /he$/i.test(m[1]) ? 'is' : 'are'} ${m[2]}`, 'قبل از صفت فعل be لازم است: am، is یا are.'],
    [/\b(how) (you are)(?=\s*(?:$|[.!?]))/i, m => `${m[1]} are you`, 'در سؤال، فعل قبل از فاعل می‌آید: How are you?'],
    [/^(where|why) (you|they|we) (go|live|work|study)(?=\s*\?*$)/i, m => `${m[1]} do ${m[2]} ${m[3]}`, 'سؤال حال ساده do می‌خواهد.'],
    [/^what (you|they|we) (do|want|like)(?=\s*\?*$)/i, m => `What do ${m[1]} ${m[2]}`, 'سؤال حال ساده do می‌خواهد.'],
    // a, an, one and many
    [new RegExp(`\\b(I am|I'm|he is|she is|he's|she's|father is|mother is|brother is|sister is) (good |very good )?(${JOB})\\b(?! number)`, 'i'), m => `${m[1]} ${/^[aeiou]/i.test(m[2] || m[3]) ? 'an' : 'a'} ${m[2] || ''}${m[3]}`, 'قبل از اسم شغل a یا an می‌آید.'],
    [/\ba (apple|egg|orange|umbrella|hour|engineer|accountant|artist|idea|example|old|interesting)\b/i, m => `an ${m[1]}`, 'قبل از صدای صدادار an می‌آید.'],
    [/\ban (book|car|house|doctor|teacher|student|nurse|dog|cat|phone|job)\b/i, m => `a ${m[1]}`, 'قبل از صدای بی‌صدا a می‌آید.'],
    [/\b(a|an) (information|advice|homework|furniture)(?=\s*(?:$|[.!?,]))/i, m => `some ${m[2]}`, 'این اسم شمردنی نیست و a نمی‌گیرد.'],
    [/\b(information|advice|homework|furniture)s( are| were)?\b/i, m => m[1] + (m[2] ? (/are/i.test(m[2]) ? ' is' : ' was') : ''), 'این اسم جمع بسته نمی‌شود و فعلش مفرد است.'],
    [/\b(childs|childrens)\b/i, () => 'children', 'جمعِ child می‌شود children.'],
    [/\b(two|three|four|five|six|seven) (brother|sister|son|daughter|friend|child|cat|dog|book)\b(?![ -](?:in|year))/i, m => `${m[1]} ${low(m[2]) === 'child' ? 'children' : m[2] + 's'}`, 'بعد از عدد بیشتر از یک، اسم جمع می‌شود.'],
    [/\bthere is (many|two|three|four|five)\b/i, m => `there are ${m[1]}`, 'با اسم جمع می‌گوییم there are.'],
    [/\bmuch (friends|people|books|things|children|cars|students)\b/i, m => `many ${m[1]}`, 'با اسم شمردنیِ جمع many می‌آید.'],
    [/\bpeople is\b/i, () => 'people are', 'people جمع است.'],
    [/\bmore (better|bigger|easier|cheaper|faster|worse|taller|older|younger)\b/i, m => m[1], 'این صفت خودش مقایسه‌ای است و more نمی‌خواهد.'],
    [/\bI very (like|love|enjoy)\b/i, m => `I really ${m[1]}`, 'very قبل از فعل نمی‌آید؛ بگو I really like.'],
    // the preposition that goes with a word
    [/\b((?:am|is|are|was|were|get|got|'m|'s|'re) married) with\b(?! (?:\w+ )?(?:child|children|kids|son|sons|daughter|daughters)\b)/i, m => `${m[1]} to`, 'می‌گوییم married to.'],
    [/\b(married|marry|marries) with (him|her|me)\b/i, m => `${m[1]} ${m[2]}`, 'marry بدون with می‌آید: married him.'],
    [/\bdiscuss(ed)? about\b/i, m => `discuss${m[1] || ''}`, 'discuss بدون about می‌آید.'],
    [/\bexplain me\b/i, () => 'explain to me', 'می‌گوییم explain to me.'],
    [/\b(tell|tells|told) to (me|him|her|us|them)\b/i, m => `${m[1]} ${m[2]}`, 'tell بدون to می‌آید: told me.'],
    [/\bsaid (me|him|us|them)\b/i, m => `told ${m[1]}`, 'وقتی شنونده را می‌گوییم، tell می‌آید: told me.'],
    [/\bask(ed|s)? from (me|him|her|them|us|my)\b/i, m => `ask${m[1] || ''} ${m[2]}`, 'ask بدون from می‌آید: I asked him.'],
    [/\bwait (me|him|us|them)\b/i, m => `wait for ${m[1]}`, 'می‌گوییم wait for.'],
    [/\b(go|goes|going|went|come|comes|coming|came) to (home|there|here)\b/i, m => `${m[1]} ${m[2]}`, 'home و there و here بعد از فعل حرکت to نمی‌خواهند.'],
    [/\b([Aa]rrive|[Aa]rrives|[Aa]rrived|[Aa]rriving) to(?= +(\w))/, m => `${m[1]} ${m[2] === m[2].toUpperCase() && m[2] !== m[2].toLowerCase() ? 'in' : 'at'}`, 'می‌گوییم arrive at (برای شهر و کشور arrive in).'],
    [/\b(enter|enters|entered) (?:to|into) the (room|house|class|building|office)\b/i, m => `${m[1]} the ${m[2]}`, 'enter بدون to می‌آید.'],
    [/\b(reach|reaches|reached) to (the |my )?(home|school|office|station|airport|hotel)\b/i, m => `${m[1]} ${m[2] || ''}${m[3]}`, 'reach بدون to می‌آید.'],
    [/\b(good|bad) in (english|math|maths|cooking|football)\b/i, m => `${m[1]} at ${m[2]}`, 'می‌گوییم good at.'],
    [/\binterested (to|on) (?!(?:know|see|hear|learn)\b)/i, () => 'interested in ', 'می‌گوییم interested in.'],
    [/\b(afraid|scared) from\b/i, m => `${m[1]} of`, 'می‌گوییم afraid of.'],
    [/\blisten(ed|ing)? (music|songs|podcasts)\b/i, m => `listen${m[1] || ''} to ${m[2]}`, 'می‌گوییم listen to.'],
    [/\bdepends? to\b/i, () => 'depends on', 'می‌گوییم depends on.'],
    [/\bsince (\d+|two|three|four|five|six|ten) (years|months|weeks|days)\b/i, m => `for ${m[1]} ${m[2]}`, 'برای مدتِ زمان for می‌آید، نه since.'],
    [/\blooking forward to (see|meet|hear)\b/i, m => `looking forward to ${low(m[1])}ing`, 'بعد از look forward to فعل ing‌دار می‌آید.'],
    [/\b(want|wants|wanted|like|likes|need|needs) (go|buy|see|eat|learn|visit)\b(?! (?:and|or)\b)/i, m => `${m[1]} to ${m[2]}`, 'بین دو فعل to می‌آید: want to go.'],
    // words that are easy to confuse
    [/\bhow much is it cost\b/i, () => 'How much is it', 'برای قیمت می‌گوییم How much is it یا How much does it cost.'],
    [/\bcan to\b/i, () => 'can', 'بعد از can فعل بدون to می‌آید.'],
    [/\bI(?: am|'m) interesting in\b/i, () => "I'm interested in", 'interested یعنی علاقه‌مند؛ interesting یعنی جالب.'],
    [/\b(do|did|doing) (a |some )?(mistakes?)\b/i, m => `${{do: 'make', did: 'made', doing: 'making'}[low(m[1])]} ${m[2] || ''}${m[3]}`, 'می‌گوییم make a mistake.'],
    [/\b(make|made|making) (my |the |his |her )?homework\b/i, m => `${{make: 'do', made: 'did', making: 'doing'}[low(m[1])]} ${m[2] || ''}homework`, 'می‌گوییم do homework.'],
    [/(?<!\b(?:move|moves|moved|moving|came|come|check|checked|got|get|settled|brought|handed|joined|filled|turned) )\bin (last|next) (week|month|year)\b/i, m => `${m[1]} ${m[2]}`, 'قبل از last و next حرف in نمی‌آید.'],
    [/\b(go|goes|went|going) to (shopping|swimming|fishing|running)\b/i, m => `${m[1]} ${m[2]}`, 'بعد از go، کار ing‌دار بدون to می‌آید.'],
    // only when nothing follows: «close the computer lid» is right
    [new RegExp(`\\bopen the (lights?|tv|television|computer)${END}`, 'i'), m => `turn on the ${m[1]}`, 'برای روشن کردن وسیله turn on می‌گوییم، نه open.'],
    [new RegExp(`\\bclose the (lights?|tv|television)${END}`, 'i'), m => `turn off the ${m[1]}`, 'برای خاموش کردن وسیله turn off می‌گوییم، نه close.'],
    [/\bsee (tv|television)\b/i, m => `watch ${m[1]}`, 'برای تلویزیون watch می‌گوییم.'],
    [/\baccording to me\b/i, () => 'in my opinion', 'برای نظر خودت می‌گوییم in my opinion.']
  ];
  return text => {
    let right = String(text).replace(/[’`]/g, "'"); const why = [];
    for (const [re, to, w] of RULES) for (let n = 0; n < 2; n++) {
      const m = re.exec(right); if (!m) break;
      const next = right.slice(0, m.index) + to(m) + right.slice(m.index + m[0].length); if (next === right) break;
      right = next; if (!why.includes(w)) why.push(w);
    }
    return why.length ? {right, why: why.join(' ')} : null;
  };
})();
