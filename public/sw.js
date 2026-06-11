const CACHE_NAME = 'web-ide-permanent-cache-v4';

// Core baseline assets to pre-cache immediately on first load
const PRE_CACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/logo.svg',
  '/assets/index.js',
  '/assets/index.css'
];

// 1. On Installation: Cache crucial baseline structural code immediately
self.addEventListener('install', (event) => {
  self.skipWaiting(); // Force activation immediately
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Installing & Pre-caching core shell...');
      return Promise.all(
        PRE_CACHE_ASSETS.map((asset) => {
          return cache.add(asset).catch((err) => {
            console.warn(`[Service Worker] Pre-cache warning for ${asset}, list fallback skipped:`, err);
          });
        })
      );
    })
  );
});

// 2. On Activation: Delete outdated client caches to prevent state mismatch
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Deleting legacy cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 3. Request interception engine: Cache-First with Dynamic Network Revalidation (Stale-While-Revalidate)
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Bypass non-web storage flows (such as browser extensions or active dev websockets)
  if (!url.protocol.startsWith('http')) return;

  // ONLY intercept production static assets and the root shell layout to prevent dev file caching
  const allowedPaths = [
    '/',
    '/index.html',
    '/manifest.json',
    '/logo.svg',
    '/favicon.ico'
  ];
  const isAllowed = allowedPaths.some(path => url.pathname === path || (url.pathname.startsWith('/assets/')));
  if (!isAllowed) {
    return; // Fast-bypass service worker interception for all other files (such as src/ files, hot modules, dev scripts)
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      // If found in cache, return immediately (ensures lighting-fast offline startup)
      if (cachedResponse) {
        // Silently refresh the cache stream in the background if network is available
        fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then((cache) => cache.put(request, networkResponse));
          }
        }).catch(() => {
          // Fail silently during background revalidation when network is disconnected
        });

        return cachedResponse;
      }

      // If missing from cache, fetch it from network and store it dynamically for future loads
      return fetch(request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200) {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(request, responseToCache).catch((err) => {
            console.warn('[Service Worker] Dynamic cache capture warning:', err);
          });
        });
        return networkResponse;
      }).catch((err) => {
        // Network fallback in complete offline mode
        if (request.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('/index.html')) {
          return caches.match('/') || caches.match('/index.html');
        }
        throw err;
      });
    })
  );
});
