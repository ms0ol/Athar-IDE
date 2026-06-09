const CACHE_NAME = 'web-ide-offline-cache-v1';

// Assets to pre-cache immediately on first setup
const PRE_CACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './logo.svg',
  'https://cdn.tailwindcss.com',
  'https://unpkg.com/react@18/umd/react.development.js',
  'https://unpkg.com/react-dom@18/umd/react-dom.development.js',
  'https://unpkg.com/@babel/standalone/babel.min.js',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-caching core shell and template CDNs...');
      return cache.addAll(PRE_CACHE_ASSETS).catch((err) => {
        console.warn('[Service Worker] Some non-critical pre-cache assets could not be loaded on first install. Caching them dynamically.', err);
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Cleaning up old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Focus only on GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Define strategy: Stale-While-Revalidate for JS/CSS/Fonts/CDNs to keep loading lightning-fast & 100% offline ready.
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      // Fetch fresh copy from system network in background to revalidate
      const networkFetch = fetch(request)
        .then((networkResponse) => {
          // If response is valid, clone and update cache
          if (networkResponse && networkResponse.status === 200 && (networkResponse.type === 'basic' || networkResponse.type === 'cors')) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch((err) => {
          console.log('[Service Worker] Network request failed (User is likely offline):', url.href);
          // Return cached response if it exists, otherwise propagate error
          if (cachedResponse) {
            return cachedResponse;
          }
          throw err;
        });

      // If cachedResponse exists, return it immediately (ultra fast load!) and update cache in background.
      // Otherwise, wait for network fetch.
      return cachedResponse || networkFetch;
    })
  );
});
