// Vercel Function for /api/chat: reuses the Netlify handler (both use the Web Request/Response API).
import handler from '../netlify/functions/chat.mjs';

export const POST = req => handler(req);
export const GET = req => handler(req);
