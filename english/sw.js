// Offline support: app shell precached, unit audio cached the first time it is played.
const V = 'qadam-v14';
const SHELL = ['./', 'index.html', 'styles.css', 'fonts/fonts.css', 'app.js', 'data.js', 'audio/map.js', 'icons.js', 'mirror.js', 'bot.js', 'pron.js', 'audio/misc.mp3', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('qadam-v') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (new URL(r.url).pathname.includes('/pattern/')) return; // that app has its own worker
  const url = new URL(r.url);
  if (url.origin !== location.origin) {
    // fonts: cache after first load
    if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) e.respondWith(caches.open(V).then(c => c.match(r).then(m => m || fetch(r).then(res => { c.put(r, res.clone()); return res; }))));
    return;
  }
  if (r.headers.has('range')) { e.respondWith(ranged(r)); return; }
  e.respondWith(caches.open(V).then(c => c.match(r, {ignoreSearch: true}).then(m => {
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; });
    return m || net;
  })));
});

// Media elements ask for byte ranges; answer from the cached full file when there is one (needed offline, esp. Safari).
async function ranged(r) {
  const c = await caches.open(V);
  let full = await c.match(r.url, {ignoreSearch: true});
  if (!full) {
    try { const res = await fetch(r.url); if (res.ok) { await c.put(r.url, res.clone()); full = res; } else return fetch(r); }
    catch (e) { return fetch(r); }
  }
  const buf = await full.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(r.headers.get('range') || '');
  const start = m && m[1] ? +m[1] : 0, end = m && m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), {status: 206, headers: {
    'Content-Type': full.headers.get('Content-Type') || 'audio/mpeg',
    'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes'}});
}
