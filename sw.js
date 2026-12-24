// Rede primeiro (sempre pega a versão nova); cache só quando estiver offline.
const CACHE = 'chama-v11';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'logic.js', 'art.js', 'fire.js', 'cloud.js', 'app.js', 'glass.js', 'tabbar.js', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'manifest.json'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  // Só os arquivos do próprio app: login e banco do Google (outros endereços) passam direto, sem cache
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // no-cache: confere com o servidor se mudou (resposta curta 304), em vez de usar a cópia de até 10 min do navegador
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.openWindow('./' + (e.notification.data?.url || ''))); });
