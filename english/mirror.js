// Qadam English — Mirror Puzzle data (signature method).
// Each sentence is shown as Persian pieces in Persian order; the learner rebuilds it in English order.
// Roles (one colour each, the same everywhere in the course):
//   S subject · V verb · O object / complement · T time, place and other phrases · Q question word · G a piece Persian does not have
// fa: [[text, role], ...] in Persian order.
// en: [[text, role, index of the Persian piece it mirrors (omit for G)], ...] in English order.
// say: the item's English sentence exactly as in data.js (audio + spaced repetition).
// note: the insight shown after the mirror lines are drawn.
const MIRROR = {
'A1-1': [
  {say: 'Hello, my name is Sara.',
   fa: [['سلام،', 'T'], ['اسم من', 'S'], ['سارا', 'O'], ['است', 'V']],
   en: [['Hello,', 'T', 0], ['my name', 'S', 1], ['is', 'V', 3], ['Sara.', 'O', 2]],
   note: 'فعل «است» در فارسی آخر جمله است؛ در انگلیسی <b>is</b> درست بعد از فاعل می‌آید.'},
  {say: "I'm from Iran.",
   fa: [['من', 'S'], ['اهل ایران', 'O'], ['هستم', 'V']],
   en: [['I', 'S', 0], ['am', 'V', 2], ['from Iran.', 'O', 1]],
   note: '«هستم» از آخر جمله به جایگاه دوم رفت: <b>I am</b>. در گفتار این دو به هم می‌چسبند: <b>I’m</b> from Iran.'},
  {say: "What's your name?",
   fa: [['اسم تو', 'S'], ['چی', 'Q'], ['است؟', 'V']],
   en: [['What', 'Q', 1], ['is', 'V', 2], ['your name?', 'S', 0]],
   note: 'در سؤال انگلیسی ترتیب برعکس می‌شود: <b>کلمه‌ی پرسشی ← فعل ← فاعل</b>. What is به هم می‌چسبد: What’s.'},
  {say: 'Hi, how are you?',
   fa: [['سلام،', 'T'], ['حال تو', 'S'], ['چطور', 'Q'], ['است؟', 'V']],
   en: [['Hi,', 'T', 0], ['how', 'Q', 2], ['are', 'V', 3], ['you?', 'S', 1]],
   note: 'همان قانون سؤال: <b>how ← are ← you</b>. خطوط آینه را ببینید: ترتیب فارسی کاملاً وارونه شد.'},
  {say: 'This is my friend, Ali.',
   fa: [['این', 'S'], ['دوست من،', 'O'], ['علی', 'O'], ['است', 'V']],
   en: [['This', 'S', 0], ['is', 'V', 3], ['my friend,', 'O', 1], ['Ali.', 'O', 2]],
   note: 'باز هم فعلِ رنگی از آخر به جایگاه دوم آمد. این الگوی اصلی انگلیسی است: <b>فاعل ← فعل ← بقیه</b>.'},
  {say: 'See you tomorrow!',
   fa: [['فردا', 'T'], ['تو را', 'O'], ['می‌بینم!', 'V']],
   en: [['See', 'V', 2], ['you', 'O', 1], ['tomorrow!', 'T', 0]],
   note: 'زمان (فردا) در فارسی اول جمله است؛ در انگلیسی معمولاً <b>آخر جمله</b> می‌آید. فاعلِ I در این جمله‌ی خودمانی حذف شده.'},
],
'A1-2': [
  {say: 'This is my mother.',
   fa: [['این', 'S'], ['مادر من', 'O'], ['است', 'V']],
   en: [['This', 'S', 0], ['is', 'V', 2], ['my mother.', 'O', 1]],
   note: '«است» ← <b>is</b>، بعد از فاعل. «مادرِ من» برعکس می‌شود: <b>my mother</b> (مالکیت قبل از اسم).'},
  {say: 'I have two brothers.',
   fa: [['من', 'S'], ['دو برادر', 'O'], ['دارم', 'V']],
   en: [['I', 'S', 0], ['have', 'V', 2], ['two brothers.', 'O', 1]],
   note: '«دارم» از آخر به بعد از فاعل رفت. بعد از عدد، اسم انگلیسی جمع می‌شود: <b>two brothers</b> (در فارسی: دو برادر).'},
  {say: 'My sister is a student.',
   fa: [['خواهر من', 'S'], ['دانشجو', 'O'], ['است', 'V']],
   en: [['My sister', 'S', 0], ['is', 'V', 2], ['a', 'G'], ['student.', 'O', 1]],
   note: 'قطعه‌ی خاکستری <b>a</b> در فارسی معادل ندارد. قبل از شغل و هر اسم مفرد لازم است: a student, a teacher.'},
  {say: 'Do you have any children?',
   fa: [['تو', 'S'], ['بچه', 'O'], ['داری؟', 'V']],
   en: [['Do', 'G'], ['you', 'S', 0], ['have', 'V', 2], ['any', 'G'], ['children?', 'O', 1]],
   note: 'سؤال انگلیسی با <b>Do</b> شروع می‌شود؛ کلمه‌ای که فارسی ندارد. <b>any</b> هم مخصوص سؤال و جمله‌ی منفی است.'},
  {say: 'My father works in a bank.',
   fa: [['پدر من', 'S'], ['در بانک', 'T'], ['کار می‌کند', 'V']],
   en: [['My father', 'S', 0], ['works', 'V', 2], ['in', 'T', 1], ['a', 'G'], ['bank.', 'T', 1]],
   note: 'مکان در فارسی قبل از فعل است؛ در انگلیسی <b>بعد از فعل</b>. works با s، چون فاعل «او» (he) است.'},
  {say: 'We are a big family.',
   fa: [['ما', 'S'], ['خانواده‌ی بزرگی', 'O'], ['هستیم', 'V']],
   en: [['We', 'S', 0], ['are', 'V', 2], ['a', 'G'], ['big family.', 'O', 1]],
   note: 'صفت در انگلیسی <b>قبل از اسم</b> می‌آید: big family (در فارسی: خانواده‌ی بزرگ). a هم باز معادل فارسی ندارد.'},
  {say: 'My grandmother lives with us.',
   fa: [['مادربزرگ من', 'S'], ['با ما', 'T'], ['زندگی می‌کند', 'V']],
   en: [['My grandmother', 'S', 0], ['lives', 'V', 2], ['with us.', 'T', 1]],
   note: 'الگو را خودتان کشف کردید: <b>فاعل ← فعل ← بقیه</b>. هر جمله‌ی خبری انگلیسی همین اسکلت را دارد.'},
],
};
const ROLES = {
  S: {fa: 'فاعل', en: 'who'},
  V: {fa: 'فعل', en: 'action'},
  O: {fa: 'مفعول / متمم', en: 'what'},
  T: {fa: 'قید و سایر', en: 'when · where'},
  Q: {fa: 'پرسشی', en: 'question'},
  G: {fa: 'در فارسی نیست', en: 'ghost'},
};
