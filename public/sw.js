// Frente Istmo - guarda el juego en el celular para jugar sin internet.
// server.js escribe aquí la versión y la lista de archivos: cada despliegue descarga un juego completo y borra el anterior.
const V = '__VERSION__', L = __ARCHIVOS__;
self.addEventListener('install', e => { e.waitUntil(caches.open('fi-' + V).then(c => c.addAll(L.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('fi-') && n !== 'fi-' + V).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const p = u.pathname === '/index.html' ? '/' : u.pathname; if (!L.includes(p)) return;
  e.respondWith(caches.open('fi-' + V).then(c => c.match(p)).then(r => r || fetch(e.request)));
});
