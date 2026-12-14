// Offline cache: the app works without internet after the first open.
const C = 'budgie-v28';
const FILES = ['./', 'index.html', 'app.js', 'dict.js', 'babycat.js', 'manifest.webmanifest',
  'assets/cards/vakif.jpg', 'assets/cards/ms.jpg', 'assets/cards/bonus.jpg', 'assets/cards/enpara.jpg', 'assets/cards/tkpay.jpg',
  'assets/icons/bird-180.png', 'assets/icons/bird-192.png', 'assets/icons/bird-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return; // exchange-rate requests go straight to the internet
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});

// Phone notifications sent by your Cloudflare sender
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Budgie', { body: d.body || '', tag: d.tag || undefined, icon: 'assets/icons/bird-192.png', badge: 'assets/icons/bird-192.png', data: { url: './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const bk = String(e.notification.tag || '').startsWith('backup');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) if ('focus' in c) { if (bk) c.postMessage({ do: 'backup' }); return c.focus(); } return self.clients.openWindow(bk ? './?backup=1' : './'); }));
});
