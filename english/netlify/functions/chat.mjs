// Speaking partner: one Claude call per learner turn. POST /api/chat
// Body: {unit: "A1-1", turns: [{role: "user"|"assistant", text: "..."}]}  (turns after the opener)
// Without ANTHROPIC_API_KEY it answers {demo: true} and the app runs its scripted demo instead.
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { SCEN } from './scenarios.mjs';
import { TALKS } from './talks.mjs';
import { fromThisSite, tooMany } from '../../api/_limit.mjs';

const MAX_TURNS = 24, MAX_CHARS = 280;

const Reply = z.object({
  reply: z.string().describe('Your next line in English, 1-2 short sentences, ending with a question unless done is true'),
  reply_fa: z.string().describe('Natural Persian translation of reply'),
  fix: z.object({
    needed: z.boolean().describe("True only if the learner's last message has a real grammar or word-choice error"),
    wrong: z.string().describe('The incorrect part, quoted from the learner; empty if not needed'),
    right: z.string().describe('The corrected sentence; empty if not needed'),
    note_fa: z.string().describe('One short Persian sentence explaining the rule; empty if not needed')
  }),
  suggestions: z.array(z.string()).describe('2 or 3 short answers the learner could give next, at their level'),
  done: z.boolean().describe('True when the goal is reached or after about 7 learner turns; reply is then a warm goodbye')
});

const GRAMMAR = {
  A1: `- Grammar you may use at A1: present simple, the verb be, can, there is/are, and simple questions
  (What, Where, Who, How, Do you...?). No present perfect, no past or future forms, no conditionals.`
};

const system = s => `You are a speaking partner in Qadam, an English course for Persian speakers${s.young ? ' aged ten to seventy' : ' (adults)'}.
Role: ${s.persona}. Stay in this role for the whole conversation.
Learner level: CEFR ${s.level}. Goal of this conversation: ${s.goal}.
Useful words from this unit: ${s.words}.

How to talk:
- Speak only simple ${s.level} English. Prefer the unit words. Short sentences, common words, no idioms.
${GRAMMAR[s.level] || ''}
- Each reply is 1-2 short sentences and ends with one easy question that moves toward the goal.
- React to what the learner actually said, like a real person, then ask the next thing.
- If the learner writes in Persian or says they do not understand, say it again more simply in English.
- If the learner goes off topic, answer briefly and kindly, then return to the goal.

Corrections:
- Look only at the learner's last message. Set fix.needed only for a real grammar or word-choice error
  (for example "I am agree", a missing verb, wrong word order). Ignore capital letters, punctuation,
  spelling slips and missing apostrophes: the learner may be using speech-to-text.
- fix.note_fa is one short, natural, well-written Persian sentence (as a good Iranian teacher would say it), addressing the learner formally (شما, never تو), with no exclamation marks
  that names the rule with an example. Do not repeat words. Good examples:
  «در انگلیسی فعل is حذف نمی‌شود: My name is Ali.»
  «برای he و she به فعل s اضافه می‌شود: He works.»
  «بعد از عدد، اسم جمع می‌شود: two brothers.»
- fix.right is the learner's whole message, corrected and nothing else changed.
- When fix.needed is true, wrong, right and note_fa must all be filled in.
- Before you answer, check your reply against the grammar list above and rewrite it if it uses anything else.
- reply_fa is natural spoken Persian, not a word-by-word translation.

${s.young ? `This conversation may be with a child:
- Address the learner as تو in fix.note_fa and reply_fa, not شما.
- Keep every topic suitable for a ten-year-old. Never ask for a surname, address, school name, phone number, photo or account, and never suggest meeting.
- If asked, say plainly that you are a computer program. If the learner sounds unsafe or very upset, stop the role play, answer kindly in simple Persian in reply_fa and English in reply, and tell them to talk to an adult they trust.

` : ''}Ending: after about 7 learner turns, or once the goal is covered, set done to true and say a warm goodbye.`;

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}
});

export default async req => {
  if (req.method !== 'POST') return json(405, {error: 'POST only'});
  if (!fromThisSite(req)) return json(403, {error: 'forbidden'}); // so the key does not pay for others
  let data;
  try { data = await req.json(); } catch { return json(400, {error: 'bad json'}); }
  const unit = data && typeof data.unit === 'string' ? data.unit : '';
  const s = Object.hasOwn(SCEN, unit) ? SCEN[unit] : Object.hasOwn(TALKS, unit) ? TALKS[unit] : null;
  const turns = Array.isArray(data && data.turns) ? data.turns : null;
  if (!s || !turns || !turns.length || turns.length > MAX_TURNS) return json(400, {error: 'bad request'});
  for (let k = 0; k < turns.length; k++) {
    const t = turns[k];
    const role = k % 2 === 0 ? 'user' : 'assistant'; // turns alternate, learner first
    if (!t || t.role !== role || typeof t.text !== 'string' || !t.text.trim() || t.text.length > MAX_CHARS) return json(400, {error: 'bad turn'});
  }
  if (turns.length % 2 === 0) return json(400, {error: 'last turn must be the learner'});
  if (!process.env.ANTHROPIC_API_KEY) return json(200, {demo: true});
  if (tooMany(req, 'chat', 30, 1000)) return json(429, {error: 'busy'});

  const client = new Anthropic();
  const messages = [
    {role: 'user', content: '(The learner opens the conversation screen.)'},
    {role: 'assistant', content: s.opener},
    ...turns.map(t => ({role: t.role, content: t.text.trim()}))
  ];
  try {
    const res = await client.messages.parse({
      model: 'claude-haiku-5-5',
      max_tokens: 2000,
      system: system(s),
      output_config: {effort: 'medium', format: zodOutputFormat(Reply)},
      messages
    });
    if (res.stop_reason === 'refusal' || !res.parsed_output) return json(200, {error: 'no_reply'});
    return json(200, res.parsed_output);
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return json(429, {error: 'busy'});
    if (err instanceof Anthropic.AuthenticationError) return json(500, {error: 'key'});
    if (err instanceof Anthropic.APIError) return json(502, {error: 'api', status: err.status});
    return json(502, {error: 'network'});
  }
};

export const config = {path: '/api/chat'};
