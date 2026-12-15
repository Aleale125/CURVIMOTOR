// Curvimotor: salva l'app e le mappe sul telefono per usarle offline
const APP = 'cm-app-v9', TILES = 'cm-tiles-v1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png',
  'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js', 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(APP).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
const cacheFirst = /tiles\.openfreemap\.org|unpkg\.com|fonts\.(googleapis|gstatic)\.com/;
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = req.url;
  if (cacheFirst.test(url)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(/tiles\./.test(url) ? TILES : APP).then((c) => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  if (new URL(url).origin === self.location.origin) {
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(APP).then((c) => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('index.html'))));
  }
});
