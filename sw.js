/* Offline efter första besöket. Bumpa CACHE när något i appen ändras. */
var CACHE = 'kotten-klappatakten-v1';
var ASSETS = [
  './', './index.html', './app.js', './kotten.js', './sma-ljud.js',
  './manifest.webmanifest', './larare.html',
  './icon-180.png', './icon-512.png', './delningsbild.png',
  './ljud/lines.js', './ljud/rosten.js',
  './ljud/klappatakten-01.mp3', './ljud/klappatakten-02.mp3', './ljud/klappatakten-03.mp3',
  './ljud/klappatakten-04.mp3', './ljud/klappatakten-05.mp3', './ljud/klappatakten-06.mp3',
  './ljud/klappatakten-07.mp3', './ljud/klappatakten-08.mp3', './ljud/klappatakten-09.mp3',
  './ljud/klappatakten-10.mp3', './ljud/klappatakten-11.mp3'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (nycklar) {
    return Promise.all(nycklar.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (svar) {
      if (svar) return svar;
      return fetch(e.request).then(function (r) {
        if (r && r.ok) {
          var kopia = r.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, kopia); });
        }
        return r;
      });
    }).catch(function () { return caches.match('./index.html'); })
  );
});
