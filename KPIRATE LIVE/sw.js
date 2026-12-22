// KPIrates service worker: lets the site install as an app.
// - Pages, code and /.netlify/functions/* always come from the network and are never saved, so a new
//   deploy shows up on the next open, numbers are never old, and nothing behind a password is left on a phone.
// - With no connection, opening a page shows app/offline.html instead. (Don't "improve" this by saving
//   the pages: without live data the Cincinnati page falls back to the numbers it shipped with.)
// - Fonts are saved, they never change.
// If offline.html or the icon changes, bump the number in CACHE.
var CACHE = 'kpirates-v1';
var OFFLINE = '/app/offline.html';
var FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll([OFFLINE, '/app/icon-192.png']); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k !== CACHE && k.indexOf('kpirates-') === 0 ? caches.delete(k) : null; }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(function () { return caches.match(OFFLINE); }));
  } else if (url.origin === self.location.origin && url.pathname === '/app/icon-192.png') {
    e.respondWith(cacheFirst(e, req));
  } else if (FONT_HOSTS.indexOf(url.hostname) > -1 && /fontsource|fonts\./.test(req.url)) {
    e.respondWith(cacheFirst(e, req));
  }
});

function cacheFirst(e, req) {
  return caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res.ok || res.type === 'opaque') {
        var copy = res.clone();
        e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(req, copy); }).catch(function () {}));
      }
      return res;
    });
  });
}
