// Guarda la app para jugar sin conexión. Sube el número al cambiar archivos.
// «reload» evita que se cuele una copia antigua de la caché del navegador y se mezclen versiones.
const V = 'recreo-15', A = ['./', 'index.html', 'estilo.css', 'app.js', 'logica.js', 'puzles.js', 'orden.js', 'icono.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(A.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
