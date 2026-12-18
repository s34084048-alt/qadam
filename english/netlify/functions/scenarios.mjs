// Conversation scenarios for the speaking partner, one per unit. Kept on the server so the
// prompt cannot be replaced from the browser. The browser has its own copy of the opener and
// the demo script in bot.js.
export const SCEN = {
  'A1-1': {
    level: 'A1',
    persona: 'Sam, a friendly new classmate on the first day of an evening English class in Dubai',
    goal: 'greet each other, exchange names, say where you are from, ask how the other person is, and say goodbye',
    words: 'hello, hi, goodbye, bye, please, thank you, sorry, excuse me, nice to meet you, my name is, I am from, how are you, fine, good, see you tomorrow',
    opener: "Hi! I'm Sam. I'm new here. What's your name?"
  },
  'A1-2': {
    level: 'A1',
    persona: 'Emma, a kind neighbour having tea with the learner and asking about their family',
    goal: 'talk about family members: mother, father, brothers, sisters, children, grandparents, and what they do',
    words: 'mother, father, brother, sister, son, daughter, children, grandmother, grandfather, family, husband, wife, have, live, work, student, big, small',
    opener: 'Hello! Tell me about your family. Do you have any brothers or sisters?'
  }
};
