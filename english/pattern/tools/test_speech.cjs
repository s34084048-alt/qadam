// node tools/test_speech.cjs : checks the word marking in speech.js
const S = new Function('window', 'navigator', require('fs').readFileSync(__dirname + '/../speech.js', 'utf8') + ';return Speech')({}, {});
let bad = 0;
const t = (text, heard, want) => { const g = S.grade(text, heard), got = g.marks.join(' '); if (got !== want) bad++; console.log(got === want ? 'ok  ' : 'FAIL', g.score, '|', text, '<-', heard[0], '|', got); };
t("How's your father?", ['how is your father'], 'ok ok ok');
t("How's your father?", ['how is your fader'], 'ok ok near');
t('I live on the fifth floor.', ['I live on the 5th floor'], 'ok ok ok ok ok ok');
t("I've been waiting for two hours.", ['I have been waiting 4 to hours'], 'ok ok ok ok ok ok');
t('I think honesty is really important.', ['I sink honesty is really important', 'I think honesty is important'], 'ok near ok ok ok ok');
t('Would you mind opening the window?', ['would you mind opening the vindow'], 'ok ok ok ok ok near');
t("I can't stand waiting in line.", ['I stand waiting line'], 'ok miss ok ok miss ok');
t('Say hello to your team.', ['banana'], 'miss miss miss miss miss');
t("There's no denying that he's talented.", ["there's no denying that he's talented"], 'ok ok ok ok ok ok');
t("I'd rather go for a walk than stay home.", ['I would rather go for a walk then stay home'], 'ok ok ok ok ok ok near ok ok');
t("That's largely due to human error.", [''], 'miss miss miss miss miss miss');
process.exit(bad ? 1 : 0);
