const BASE_PATH = '__BASE_PATH__';
const CACHE_ID = 'xiviot-luz-v1';
const BUILD_VERSION = '__BUILD_VERSION__';
const PRECACHE_URLS = __PRECACHE_URLS__;
const CACHE_NAME = `${CACHE_ID}-${BUILD_VERSION}`;

function isWithinSubroute(pathname) {
  return pathname === BASE_PATH || pathname.startsWith(BASE_PATH);
}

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
            .filter(
              (key) =>
                (key.startsWith(`${CACHE_ID}-`) || key.startsWith('luz-xiviot-')) &&
                key !== CACHE_NAME,
            )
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

  // Exclude other origins, other sub-apps outside BASE_PATH, /api/ and direct REData requests
  if (
    url.origin !== self.location.origin ||
    !isWithinSubroute(url.pathname) ||
    url.pathname.includes('/api/') ||
    url.hostname === 'apidatos.ree.es'
  ) {
    return;
  }

  // Network-first for navigation requests strictly within this subroute and static fallback JSON
  const isNavigation = request.mode === 'navigate' && isWithinSubroute(url.pathname);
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

  // Stale-While-Revalidate for static assets under BASE_PATH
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
