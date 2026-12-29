// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/simkl-search-hub
// Simkl Search Hub service worker. Bump VERSION whenever you push changes.
const VERSION = 'v19';
const CACHE_PREFIX = 'simkl-search-hub-';
const SHELL = CACHE_PREFIX + 'shell-' + VERSION;
const FONTS = CACHE_PREFIX + 'fonts-v1';
const ASSETS = [
  './index.html', './manifest.json',
  './css/styles.css',
  './js/data.js', './js/bg.js', './js/modals.js', './js/app.js',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png', './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-192.png', './assets/icons/icon-maskable-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(SHELL)
      .then(c => Promise.allSettled(ASSETS.map(a => c.add(a)))) // a missing file won't break install
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== SHELL && k !== FONTS).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Google Fonts: serve from cache, refresh in background
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    const p = caches.open(FONTS).then(async cache => {
      const hit = await cache.match(req);
      const net = fetch(req).then(async r => {
        if (r.ok || r.type === 'opaque') await cache.put(req, r.clone()).catch(() => {});
        return r;
      }).catch(() => hit || Response.error());
      return { hit, net };
    });
    e.respondWith(p.then(({ hit, net }) => hit || net));
    e.waitUntil(p.then(({ net }) => net).catch(() => {}));
    return;
  }

  if (url.origin !== location.origin) return;

  // Pages: network first so fresh pushes show up, cache as the offline fallback.
  // ignoreSearch lets /?title=...&year=... still open offline.
  if (req.mode === 'navigate') {
    const net = fetch(req);
    e.respondWith(
      net.then(r => r.clone()).catch(() =>
        caches.open(SHELL).then(c => c.match('./index.html')).then(r => r || Response.error())
      )
    );
    e.waitUntil(
      net.then(async r => {
        if (r.ok && !r.redirected) {
          const c = await caches.open(SHELL);
          await c.put('./index.html', r.clone());
        }
      }).catch(() => {})
    );
    return;
  }

  // Same-origin CSS/JS: network first (prevents HTML/JS version mismatch), cache fallback offline.
  if (url.pathname.includes('/css/') || url.pathname.includes('/js/')) {
    e.respondWith(
      fetch(req).then(async r => {
        if (r.ok) {
          const c = await caches.open(SHELL);
          await c.put(url.origin + url.pathname, r.clone()).catch(() => {});
        }
        return r;
      }).catch(() =>
        caches.open(SHELL).then(c => c.match(req, { ignoreSearch: true })).then(r => r || Response.error())
      )
    );
    return;
  }

  // Other same-origin files: cached copy now, refreshed in background
  const p = caches.open(SHELL).then(async cache => {
    const hit = await cache.match(req);
    const net = fetch(req).then(async r => {
      if (r.ok) await cache.put(req, r.clone()).catch(() => {});
      return r;
    }).catch(() => hit || Response.error());
    return { hit, net };
  });
  e.respondWith(p.then(({ hit, net }) => hit || net));
  e.waitUntil(p.then(({ net }) => net).catch(() => {}));
});
