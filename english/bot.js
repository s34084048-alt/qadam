// Speaking partner, browser side: per unit, the partner's name, the scene in Persian, the opener
// (the same line the server uses), and a scripted demo used when the AI is not connected.
// demo: [reply, reply_fa, suggestions]; fix rules: [regex on the learner's text, wrong, right, note_fa].
const BOT = {
  'A1-1': {
    name: 'Sam', av: '🧑🏻', scene: 'اولین روز کلاس زبان در دبی؛ سم هم‌کلاسی تازه‌وارد شماست.',
    goal: 'سلام کنید، نام خود را بگویید، بگویید اهل کجا هستید، حال او را بپرسید و خداحافظی کنید.',
    opener: "Hi! I'm Sam. I'm new here. What's your name?", openerFa: 'سلام! من سم هستم. اینجا تازه‌واردم. اسمت چیه؟',
    start: ['My name is Ali.', "Hi Sam! I'm Sara.", 'Nice to meet you. My name is Reza.'],
    demo: [
      ['Nice to meet you! Where are you from?', 'از آشنایی‌ات خوشحالم! اهل کجایی؟', ["I'm from Iran.", "I'm from Tehran.", 'I am from Shiraz.']],
      ['Oh, great! How are you today?', 'چه عالی! امروز حالت چطوره؟', ["I'm fine, thank you. And you?", "I'm good, thanks.", 'Very well, thank you.']],
      ["I'm fine too, thanks. Is English hard for you?", 'من هم خوبم، ممنون. انگلیسی برایت سخته؟', ['Yes, a little.', 'No, it is easy.', 'Yes, it is.']],
      ['Me too! See you tomorrow!', 'من هم همین‌طور! فردا می‌بینمت!', ['See you tomorrow!', 'Goodbye, Sam!', 'Bye! Nice to meet you.']]
    ]
  },
  'A1-2': {
    name: 'Emma', av: '👩🏼', scene: 'با همسایه‌ی خود، اِما، چای می‌نوشید و او درباره‌ی خانواده‌ی شما می‌پرسد.',
    goal: 'درباره‌ی پدر، مادر، خواهر و برادر یا فرزندان خود و کار آن‌ها بگویید.',
    opener: 'Hello! Do you have a big family? Do you have brothers or sisters?', openerFa: 'سلام! خانواده‌ی بزرگی داری؟ خواهر یا برادر داری؟',
    start: ['Yes, I have two brothers.', 'I have one sister.', 'No, I am an only child.'],
    demo: [
      ['Nice! What are their names?', 'چه خوب! اسمشان چیه؟', ['My brother is Ali.', 'Her name is Mina.', 'Their names are Reza and Omid.']],
      ['Lovely names. Is your father a doctor?', 'چه اسم‌های قشنگی. پدرت دکتر است؟', ['Yes, he is a doctor.', 'No, he is a teacher.', 'No, my father is an engineer.']],
      ['Interesting! And your mother?', 'جالبه! مادرت چطور؟', ['My mother is a nurse.', 'She is a doctor.', 'She is a teacher too.']],
      ['Do you have children?', 'بچه داری؟', ['Yes, I have a daughter.', 'I have two sons.', 'No, I don’t have children.']],
      ['Thank you! You have a lovely family. See you soon!', 'ممنون! خانواده‌ی دوست‌داشتنی‌ای داری. به‌زودی می‌بینمت!', ['Thank you, Emma!', 'See you soon!', 'Bye!']]
    ]
  }
};
// A few common Persian-speaker errors the demo can catch. The AI catches far more.
const BOT_FIX = [
  [/\bi(?:\s+am|'m)\s+agree\b/i, 'I am agree', 'I agree.', 'agree خودش فعل است؛ am لازم ندارد.'],
  [/\bmy name\s+(?!is\b)[a-z]+/i, 'my name …', 'My name is …', 'در انگلیسی فعل is را نمی‌شود حذف کرد: My name is Ali.'],
  [/\bi\s+from\b/i, 'I from', "I'm from …", 'فعل am جا افتاده: I am (I’m) from Iran.'],
  [/\bhe\s+work\b|\bshe\s+work\b|\bfather\s+work\b|\bmother\s+work\b/i, 'he work', 'He works …', 'برای he و she به فعل s اضافه می‌شود: works.'],
  [/\b(?:two|three|four)\s+(?:brother|sister|son|daughter|child)\b/i, 'two brother', 'two brothers', 'بعد از عدد بیشتر از یک، اسم جمع می‌شود: two brothers.'],
  [/\bhow much is it cost\b/i, 'How much is it cost', 'How much does it cost?', 'برای سؤال با cost از does استفاده می‌کنیم.'],
  [/\bi\s+am\s+have\b/i, 'I am have', 'I have …', 'دو فعل پشت هم نمی‌آید: I have, نه I am have.']
];
