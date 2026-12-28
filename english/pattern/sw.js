// Offline: the shell is stored at install; pictures and clips are stored the first time they are used.
const V = 'olgoo-v15', MEDIA = 'olgoo-media';
const SHELL = ['./', 'index.html', 'styles.css', 'data.js', 'units.js', 'grammar/index.js', 'structures.js', 'listening-data.js', 'listening.js', 'library/data.js', 'library.js', 'talks-data.js', 'talk.js', 'speech.js', 'words.js', 'lookup.js', 'check.js', 'memory.js', 'book-data.js', 'book.js', 'why.js', 'why-data.js', 'profile.js', 'book.css', 'say-data.js', 'say.js', 'study-data.js', 'study.js', 'real-data.js', 'real.js', 'place.js', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'photo/A1.webp', '../fonts/fonts.css'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('olgoo-v') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())
  .then(() => caches.open(MEDIA)).then(c => c.keys().then(rs => Promise.all(rs.filter(r => /\/audio\/[qvw]\w{9}\.bin$/.test(r.url)).map(r => c.delete(r)))))));  // slow clips and words of 1.3 and before
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/(audio|img|photo|fonts)\/.*\.(mp3|bin|webp|svg|woff2)$/.test(u.pathname)) e.respondWith(media(r));
  else e.respondWith(fetch(r).then(res => { // newest version when online, stored one when not
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(V).then(c => c.put(r, copy))); }
    return res;
  }).catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || (r.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
async function media(r) {
  let c, full; try { c = await caches.open(MEDIA); full = await caches.match(r.url); } catch (x) { return fetch(r); }
  if (!full) {
    const res = await fetch(r.url).then(x => (x.ok ? x : Promise.reject()), e => Promise.reject(e)).catch(() => fetch(r.url, {cache: 'reload'})); // a weak line: once more, past the browser's cache
    if (!res.ok) return res;
    try { await c.put(r.url, res.clone()); } catch (x) { /* the phone is full: play it anyway */ }
    full = res;
  }
  const m = /bytes=(\d*)-(\d*)/.exec(r.headers.get('range') || '');
  if (!m) return full;
  const buf = await full.arrayBuffer(), a = +m[1] || 0, b = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(a, b + 1), {status: 206, headers: {'Content-Type': 'audio/mpeg',
    'Content-Range': `bytes ${a}-${b}/${buf.byteLength}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes'}});
}
