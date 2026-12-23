/*
 * QADAM service worker.
 *
 * WHAT IS CACHED, AND WHAT DELIBERATELY IS NOT.
 *
 * Cached: the app shell, and the reference data that never describes a
 * patient — the module catalogue, the safety boundary, the analyte catalogue,
 * the foot risk model, and the emergency positioning reference. The emergency
 * reference matters most here: a responder needs it at a roadside, which is
 * exactly where there is no signal.
 *
 * NOT cached: anything about a patient. Cases, images, overlays, lab panels
 * and filed reports are never written to the cache. A cached patient record
 * would sit on a shared clinic device indefinitely, outside the erasure path
 * that the API guarantees — so the answer to "can I read old cases offline"
 * is no, on purpose.
 */

// v2 drops pages the cache-first v1 worker stored, one stale copy per URL.
const SHELL = 'qadam-shell-v2'
// How long a page load waits for the network before opening the stored copy.
const NAVIGATION_TIMEOUT_MS = 5000
const REFERENCE = 'qadam-reference-v1'

// Patient-free reference endpoints, safe to serve stale.
const REFERENCE_PATHS = [
  '/api/v1/modules',
  '/api/v1/safety',
  '/api/v1/health',
  '/api/v1/labs/catalogue',
  '/api/v1/foot/risk-model',
  '/api/v1/reference/emergency',
]

// Store a page together with the built files it names, files first. A page
// stored without them opens blank when there is no connection.
async function storeShell(response) {
  const cache = await caches.open(SHELL)
  const html = await response.clone().text()
  const files = [...new Set(html.match(/\/assets\/[^"'\s>]+/g) ?? [])]
  await Promise.all(files.map(async (file) => {
    if (!(await cache.match(file))) await cache.add(file)
  }))
  await cache.put('/index.html', response)
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    fetch('/index.html', { cache: 'no-cache' })
      .then((response) => (response.ok ? storeShell(response) : undefined))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== SHELL && k !== REFERENCE)
            .map((k) => caches.delete(k)),
      ))
      .then(() => self.clients.claim()),
  )
})

function isReference(url) {
  return REFERENCE_PATHS.some((path) => url.pathname === path)
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Reference data: serve from network, fall back to cache when offline.
  if (isReference(url)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(REFERENCE).then((cache) => cache.put(request, copy))
          }
          return response
        })
        .catch(() => caches.match(request).then((cached) => cached ?? Response.json(
          {
            error: {
              code: 'offline_no_cache',
              message: 'This reference has not been loaded on this device yet, '
                       + 'and there is no connection to fetch it.',
              hint: 'Open the app once while online to store it for offline use.',
              details: {},
            },
          },
          { status: 503 },
        ))),
    )
    return
  }

  // Every other API call is network-only. Patient data is never cached.
  if (url.pathname.startsWith('/api/')) return

  // Pages: network first. Serving the stored page first meant every release
  // showed the PREVIOUS interface, its safety wording included, on the first
  // visit to each URL, beside results from the new server. The stored copy is
  // for no connection, or one too slow to wait for.
  if (request.mode === 'navigate') {
    const network = fetch(request)
    // One entry for every route: they are all the same document. Stored even
    // if the timeout has already answered, so the next visit is current.
    event.waitUntil(network.then((response) => (
      response.ok && response.type === 'basic'
        ? storeShell(response.clone()) : undefined
    )).catch(() => undefined))
    const timeout = new Promise((resolve) => {
      setTimeout(resolve, NAVIGATION_TIMEOUT_MS)
    })
    event.respondWith(
      Promise.race([network, timeout.then(() => caches.match('/index.html'))])
        .then((response) => response ?? network)
        .catch(async () => (await caches.match('/index.html')) ?? Response.error()),
    )
    return
  }

  // Built assets carry a content hash in their name, so a stored copy can
  // never be out of date.
  event.respondWith(
    caches.match(request).then((cached) => cached ?? fetch(request)
      .then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone()
          caches.open(SHELL).then((cache) => cache.put(request, copy))
        }
        return response
      })),
  )
})
