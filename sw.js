// Offline support: keeps the app itself on the phone so it opens without internet.
// Your money data is never sent anywhere; it lives in this phone's storage.
const VERSION = 'wallet-inr-v2';
const FILES = ['./', './index.html', './style.css', './app.js', './icons.js', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './apple-touch-icon-blue.png', './apple-touch-icon-ink.png', './apple-touch-icon-green.png', './apple-touch-icon-purple.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('wallet-v') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // exchange rate goes straight to the network
  // Network first so updates arrive; fall back to the saved copy when offline.
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(VERSION).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
