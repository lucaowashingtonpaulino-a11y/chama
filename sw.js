// Rede primeiro (sempre pega a versão nova); cache só quando estiver offline.
const CACHE = 'chama-v5';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'logic.js', 'art.js', 'fire.js', 'app.js', 'glass.js', 'tabbar.js', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'manifest.json'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.openWindow('./' + (e.notification.data?.url || ''))); });
