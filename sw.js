// Çevrimdışı çalışma için uygulama dosyalarını önbelleğe alır.
// Dosyalarda değişiklik yaptığında VERSION'ı artır (app.js APP_VERSION ve index.html ?v= ile aynı).
const VERSION = 'regenerate-v1';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css?v=1',
  './js/pick.js?v=1',
  './js/app.js?v=1',
  './data/quotes.json?v=1',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Önce ağ (her zaman en güncel sözler). Ağ 3 sn içinde cevap vermezse veya yoksa önbellek.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    try {
      const res = await Promise.race([
        fetch(req),
        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000)),
      ]);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (e) {
      return (await cache.match(req, { ignoreSearch: false })) || (await cache.match(req, { ignoreSearch: true })) || (await cache.match('./index.html'));
    }
  })());
});
