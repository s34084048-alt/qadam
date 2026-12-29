// Offline support. The app's own files: the newest from the network, the stored copy when offline or when the network is slow.
// Sounds and fonts never change under one name: the stored copy first, kept from version to version.
const V = 'qadam-v28', MEDIA = 'qadam-media', PATIENCE = 4000;
const SHELL = ['./', 'index.html', 'styles.css', 'fonts/fonts.css', 'app.js', 'data.js', 'rules.js', 'audio/map.js', 'audio/packs.js', 'icons.js', 'mirror.js', 'pattern/slips.js', 'bot.js', 'pron.js', 'pattern/book-data.js', 'pattern/book.js', 'pattern/why.js', 'pattern/profile.js', 'pattern/book.css', 'audio/misc.mp3', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'pattern/img/1f9d1.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k.startsWith('qadam-v') && k !== V);
  await Promise.all(old.map(k => caches.delete(k)));
  await self.clients.claim();
  // Up to v16 a page opened with the stored files first, so the page open now is the old one: open it again, once.
  // (?v= because the same address with a #part would only scroll.)
  if (!old.some(k => +k.slice(7) < 17)) return;
  for (const c of await self.clients.matchAll({type: 'window'})) {
    const u = new URL(c.url); if (u.pathname.includes('/pattern/') || !c.navigate) continue;
    u.searchParams.set('v', V.slice(7)); c.navigate(u.href).catch(() => {});
  }
})()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || /\/(pattern(?!\/(book|why|profile|slips|img\/))|api)\/|\.zip$/.test(u.pathname)) return; // «قدم الگو» has its own worker; the book of rules belongs to both
  if (/\.(mp3|bin|woff2|png|svg|webp)$/.test(u.pathname)) e.respondWith(media(r));
  else if (r.mode === 'navigate' || /\.(js|css|webmanifest)$/.test(u.pathname)) e.respondWith(shell(e, r));
});
let hurry = 0; // the page came from the store because the network is slow: its files come from there too, at once
function shell(e, r) {
  const key = r.mode === 'navigate' ? './' : r.url, kept = () => caches.match(key, {ignoreSearch: true});
  const net = fetch(r).then(res => { if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(V).then(c => c.put(key, copy)).catch(() => {})); } return res; });
  e.waitUntil(net.then(() => {}, () => {})); // the answer is stored even when it came too late for this page
  return new Promise((ok, no) => {
    const t = setTimeout(() => kept().then(m => { if (m) { if (key === './') hurry = Date.now() + 2e4; ok(m); } }), Date.now() < hurry ? 0 : PATIENCE);
    net.then(ok, x => kept().then(m => (m ? ok(m) : no(x)), no)).finally(() => clearTimeout(t));
  });
}
// Sound players ask for a part of a file: answer from the whole file (needed offline, above all in Safari).
async function media(r) {
  let full; try { full = await caches.match(r.url); } catch (x) { return fetch(r); }
  if (!full) {
    full = await fetch(r.url);
    if (!full.ok) return full;
    const copy = full.clone();
    try { await (await caches.open(MEDIA)).put(r.url, copy); } catch (x) { /* the phone is full: play it anyway */ }
  }
  const m = /bytes=(\d*)-(\d*)/.exec(r.headers.get('range') || '');
  if (!m) return full;
  const buf = await full.arrayBuffer(), a = +m[1] || 0, b = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(a, b + 1), {status: 206, headers: {'Content-Type': full.headers.get('Content-Type') || 'audio/mpeg',
    'Content-Range': `bytes ${a}-${b}/${buf.byteLength}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes'}});
}
