// The app shell is cached on install and served from there: instant start, works offline,
// and never a mix of old and new files. A new version is fetched in the background and the
// page switches to it (see the end of js/app.js).
// RAISE VERSION WITH EVERY CHANGE to the app, otherwise phones keep the old one.
const VERSION = 'doris-v14';
const CDN = 'doris-cdn-1'; // hand-tracking model and wasm (big, versioned URLs): survives app updates
const SHELL = [
  './', 'index.html', 'css/style.css', 'manifest.webmanifest',
  'js/app.js', 'js/stage.js', 'js/creatures.js', 'js/handtrack.js', 'js/wave.js', 'js/finger.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png',
  'assets/roach.webp', 'assets/finger_pad.webp', 'assets/finger_nail.webp',
  'assets/fonts/space-grotesk-latin.woff2', 'assets/fonts/space-mono-latin-700.woff2',
];
const DEV = self.location.hostname === 'localhost';

self.addEventListener('install', (e) => {
  // 'reload' skips the browser's own cache, which could still hold old files
  e.waitUntil(caches.open(VERSION)
    .then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('doris-') && k !== VERSION && k !== CDN).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'cdn.jsdelivr.net' || url.hostname === 'storage.googleapis.com') {
    e.respondWith(caches.open(CDN).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    }));
  } else if (url.origin === self.location.origin) {
    const cached = () => caches.open(VERSION).then((c) => c.match(req, { ignoreSearch: true }));
    e.respondWith(DEV
      ? fetch(req).catch(cached)
      : cached().then((hit) => hit || fetch(req)));
  }
});
