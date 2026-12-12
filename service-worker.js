// WineBOX Service Worker
// - HTML/navegación: red primero (para recibir actualizaciones al instante),
//   con la copia en caché como respaldo cuando no hay conexión.
// - Catálogo apps-data.js: NO se intercepta. Se carga siempre desde la nube
//   (o desde el archivo local si el navegador queda sin red).
// - Recursos estáticos propios: caché rápida con revalidación en segundo plano.
// No depende de Workbox ni de ningún CDN: funciona offline desde la primera visita.

const CACHE_NAME = 'winebox-shell-v1.2.0';
const APP_SHELL = [
  './',
  './index.html',
  './progman.html',
  './aura.html',
  './webretro.html',
  './webretro-controls.css',
  './webretro-controls.js',
  './controls.js',
  './input-driver.js',
  './manifest.json',
  './assets/index-jAaQKi6P.js',
  './assets/index-Cy_VAyL1.css'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(
        APP_SHELL.map((url) => cache.add(url).catch(() => null))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // No interceptar otros orígenes (apps-data.js remoto, imágenes del catálogo,
  // enlaces externos...). Así el catálogo siempre se mantiene actualizado.
  if (url.origin !== self.location.origin) return;

  // El catálogo local se deja pasar tal cual, sin caché del service worker.
  if (url.pathname.endsWith('/apps-data.js')) return;

  const isNavigation = request.mode === 'navigate' ||
    (request.headers.get('accept') || '').includes('text/html');
  const isHtml = url.pathname === '/' ||
    url.pathname.endsWith('/index.html') ||
    url.pathname.endsWith('/progman.html') ||
    url.pathname.endsWith('/aura.html') ||
    url.pathname.endsWith('/webretro.html');
  const isLiveCode = url.pathname.endsWith('/controls.js') ||
    url.pathname.endsWith('/webretro-controls.js') ||
    url.pathname.endsWith('/input-driver.js') ||
    url.pathname.endsWith('/main.js');

  if (isNavigation || isHtml || isLiveCode) {
    event.respondWith(networkFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    // No-store evita que el caché HTTP entregue un index/controls viejo.
    const response = await fetch(request, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timer);
    if (response && response.ok) {
      cache.put(request, response.clone());
      trimCache(cache);
    }
    return response;
  } catch (error) {
    if (cached) return cached;
    const fallback = await cache.match('./index.html');
    if (fallback) return fallback;
    return new Response('Sin conexión y sin copia en caché.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

// Evita que la caché crezca sin límite con imágenes y recursos visitados.
async function trimCache(cache, maxEntries = 80) {
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)));
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);

  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone());
        trimCache(cache);
      }
      return response;
    })
    .catch(() => null);

  return cached || network || new Response('', { status: 504 });
}
