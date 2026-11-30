/* Service worker: permite instalar la página como app y que abra rápido.
   Sube el número de VERSION cuando cambies fotos, textos o la canción. */
const VERSION = 'zuly-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;     // fuentes de Google: red normal
  if (/\.(mp3|m4a|ogg|wav)$/i.test(url.pathname) || req.headers.has('range')) return;  // audio: red normal
  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {         // página: primero red, si no hay, copia
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {   // fotos y demás: copia primero
    const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); return r;
  })));
});
