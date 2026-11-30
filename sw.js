var CACHE = 'mushaf-v33';
var SHELL = [
    './',
    'index.html',
    'quran.json',
    'pages.json',
    'imgmap.json',
    'manifest.webmanifest',
    'AmiriQuran-Regular.ttf',
    'Amiri-Regular.ttf',
    'UthmanicHafs_V22.ttf',
    'icon-192.png',
    'icon-512.png',
    'apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
    e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(SHELL.map(function (u) { return fetch(new Request(u, { cache: 'reload' })).then(function (r) { if (!r.ok) throw new Error(u); return c.put(u, r); }); })); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
    e.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
        }).then(function () { return self.clients.claim(); })
    );
});

self.addEventListener('fetch', function (e) {
    var url = new URL(e.request.url);
    if (e.request.method !== 'GET') return;
    // Audio streams from CDNs: network only, never cached (too large, and range requests).
    if (url.origin !== location.origin) return;
    // App shell: cache first, fall back to network and cache the fresh copy.
    e.respondWith(
        caches.match(e.request).then(function (hit) {
            return hit || fetch(e.request).then(function (res) {
                if (res && res.ok) {
                    var copy = res.clone();
                    caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
                }
                return res;
            });
        })
    );
});
