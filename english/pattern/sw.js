// Offline: the shell is stored at install; pictures and clips are stored the first time they are used.
const V = 'olgoo-v1', MEDIA = 'olgoo-media';
const SHELL = ['./', 'index.html', 'styles.css', 'data.js', 'speech.js', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', '../fonts/fonts.css'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('olgoo-v') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/(audio|img|fonts)\/.*\.(mp3|webp|woff2)$/.test(u.pathname)) e.respondWith(media(r));
  else e.respondWith(fetch(r).then(res => { // newest version when online, stored one when not
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(V).then(c => c.put(r, copy))); }
    return res;
  }).catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || caches.match('./'))));
});
async function media(r) {
  const c = await caches.open(MEDIA);
  let full = await c.match(r.url);
  if (!full) {
    const res = await fetch(r.url);
    if (!res.ok) return res;
    await c.put(r.url, res.clone()); full = res;
  }
  const m = /bytes=(\d*)-(\d*)/.exec(r.headers.get('range') || '');
  if (!m) return full;
  const buf = await full.arrayBuffer(), a = +m[1] || 0, b = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(a, b + 1), {status: 206, headers: {'Content-Type': 'audio/mpeg',
    'Content-Range': `bytes ${a}-${b}/${buf.byteLength}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes'}});
}
