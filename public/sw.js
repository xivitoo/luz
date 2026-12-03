const BASE_PATH = '__BASE_PATH__';
const BUILD_VERSION = '__BUILD_VERSION__';
const PRECACHE_URLS = __PRECACHE_URLS__;
const CACHE_NAME = `luz-xiviot-${BUILD_VERSION}`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('luz-xiviot-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const {request} = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Exclude /api/ calls and direct REData requests from SW caching
  if (
    url.pathname.includes('/api/') ||
    url.hostname === 'apidatos.ree.es' ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  // Network-first for navigation requests and static fallback JSON
  const isNavigation = request.mode === 'navigate';
  const isPricesFallback = url.pathname.endsWith('/data/prices_today.json');

  if (isNavigation || isPricesFallback) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const cloned = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, cloned));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          if (isNavigation) {
            const shell = await caches.match(`${BASE_PATH}index.html`);
            if (shell) return shell;
          }
          return new Response('Sin conexión', {status: 503, statusText: 'Offline'});
        }),
    );
    return;
  }

  // Stale-While-Revalidate for static assets
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const cloned = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, cloned));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    }),
  );
});
