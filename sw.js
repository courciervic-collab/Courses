// Réseau d'abord, copie locale sinon : l'appli s'ouvre aussi sans connexion dans le magasin.
const C = 'courses-4', BASE = ['.', 'style.css', 'manifest.webmanifest', 'icones/192.png', 'polices/gabarito.woff2', 'polices/figtree.woff2', ...['app', 'moteur', 'plats', 'ingredients', 'assiette', 'stockage', 'ticket'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
