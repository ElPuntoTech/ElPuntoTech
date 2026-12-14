/* ElPuntoTech — Service Worker (PWA instalable + uso sin conexión)
   Sube la versión del caché cuando cambies archivos del app shell. */
const CACHE_NAME = 'elpuntotech-v3';
const APP_SHELL = [
  './',
  './index.html',
  './Nosotros.html',
  './Objetivos.html',
  './Avances.html',
  './Identidad-de-Marca.html',
  './Accesibilidad.html',
  './Contacto.html',
  './css/styles.css',
  './js/app.js',
  './js/theme.js',
  './manifest.webmanifest',
  './img/logo-elpuntotech.svg',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/icon-maskable-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(APP_SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (nombres) {
        return Promise.all(
          nombres
            .filter(function (nombre) { return nombre.startsWith('elpuntotech-') && nombre !== CACHE_NAME; })
            .map(function (nombre) { return caches.delete(nombre); })
        );
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  // Navegaciones y código de la app (HTML/JS/CSS/manifest): red primero para
  // nunca mezclar versiones; la caché queda como respaldo sin conexión.
  const urlPeticion = new URL(request.url);
  const esMismoOrigen = urlPeticion.origin === self.location.origin;
  const esCodigoApp = /\.(js|css|webmanifest)$/.test(urlPeticion.pathname);
  if (request.mode === 'navigate' || (esMismoOrigen && esCodigoApp)) {
    event.respondWith(
      fetch(request)
        .then(function (respuesta) {
          const copia = respuesta.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copia); });
          return respuesta;
        })
        .catch(function () {
          return caches.match(request).then(function (enCache) {
            return enCache || caches.match('./index.html');
          });
        })
    );
    return;
  }

  // Resto de recursos (incl. fuentes de Google): caché primero, red al fondo y guardar copia
  event.respondWith(
    caches.match(request).then(function (enCache) {
      if (enCache) return enCache;
      return fetch(request).then(function (respuesta) {
        if (respuesta && (respuesta.status === 200 || respuesta.type === 'opaque')) {
          const copia = respuesta.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copia); });
        }
        return respuesta;
      });
    })
  );
});
