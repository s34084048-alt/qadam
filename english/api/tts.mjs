// Vercel Function for /api/tts: speaks the speaking partner's live replies in the same Google
// Chirp 3 HD voice as the recorded lessons. The key stays on the server (GOOGLE_TTS_KEY).
// Answers are cached by the CDN per text and speed, so a repeated line is never paid for twice.
import {fromThisSite, tooMany} from './_limit.mjs';

const VOICE = process.env.GOOGLE_TTS_VOICE || 'en-US-Chirp3-HD-Kore';
const MAX = 300;

export async function GET(req) {
  const url = new URL(req.url);
  const text = (url.searchParams.get('t') || '').trim();
  const rate = Math.min(1, Math.max(0.6, Number(url.searchParams.get('r')) || 1));
  const key = process.env.GOOGLE_TTS_KEY;
  if (!key) return new Response('voice not configured', {status: 503});
  // Only short English text, and only from this site, so the endpoint is not a free TTS service.
  if (!text || text.length > MAX || /[\u0600-\u06FF]/.test(text)) return new Response('bad text', {status: 400});
  if (!fromThisSite(req)) return new Response('forbidden', {status: 403});
  if (tooMany(req, 'tts', 60, 2000)) return new Response('busy', {status: 429, headers: {'Cache-Control': 'no-store'}});
  const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST',
    headers: {'Content-Type': 'application/json', 'x-goog-api-key': key},
    body: JSON.stringify({input: {text}, voice: {languageCode: VOICE.slice(0, 5), name: VOICE},
      audioConfig: {audioEncoding: 'MP3', sampleRateHertz: 24000, speakingRate: rate}})
  });
  if (!r.ok) return new Response('voice error', {status: 502});
  const {audioContent} = await r.json();
  return new Response(Buffer.from(audioContent, 'base64'), {headers: {
    'Content-Type': 'audio/mpeg',
    'Cache-Control': 'public, max-age=86400, s-maxage=31536000, immutable'
  }});
}
