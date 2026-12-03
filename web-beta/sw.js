// Offline shell: serve from cache at once, refresh in the background (new version shows on next open).
const BETA = /\/beta\//.test(self.registration.scope), PRE = BETA ? 'afonso-beta-' : 'afonso-v';
const V = PRE + '59';
const ASSETS = ['./', 'index.html', 'app.css', 'app.js', 'i18n.js', 'cloud.js', 'ledger.js', 'nlu.js', 'askdata.js', 'answer.js', 'qr.js', 'lang.js', 'kb-en.js', 'kb-es.js', 'kb-fr.js', 'kb.js', 'assist.js', 'extras.js', 'manifest.webmanifest', 'privacidade.html', 'ver.html', 'ver.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k.startsWith(PRE)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs[0] ? cs[0].focus() : self.clients.openWindow('./')));
});
