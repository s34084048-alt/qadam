// A brake on the two paid endpoints (the leading _ keeps Vercel from publishing this file).
// The counts live in one server instance's memory: they slow a flood but are not a spending cap,
// so a monthly limit at Anthropic and Google is still needed before real keys go live.
const seen = new Map(), used = new Map();

// Only this site's own pages. A browser names the site it is on; a caller that names none is refused.
export function fromThisSite(req) {
  const from = req.headers.get('sec-fetch-site');
  if (from) return from === 'same-origin';
  const page = req.headers.get('origin') || req.headers.get('referer'); // browsers from before sec-fetch-site
  try { return !!page && new URL(page).host === new URL(req.url).host; } catch { return false; }
}

// true when this visitor has had `each` calls in the last ten minutes, or everyone together `day` calls today
export function tooMany(req, name, each, day, now = Date.now()) {
  const h = k => req.headers.get(k);
  const who = `${name} ${h('x-real-ip') || h('x-nf-client-connection-ip') || (h('x-forwarded-for') || '').split(',')[0].trim() || '?'}`;
  const today = `${name} ${new Date(now).toISOString().slice(0, 10)}`;
  const recent = (seen.get(who) || []).filter(t => now - t < 600000);
  if (recent.length >= each || (used.get(today) || 0) >= day) return true;
  recent.push(now); seen.set(who, recent); used.set(today, (used.get(today) || 0) + 1);
  if (seen.size > 5000) for (const [k, v] of seen) if (now - v[v.length - 1] >= 600000) seen.delete(k);
  return false;
}
