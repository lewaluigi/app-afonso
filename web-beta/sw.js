// Offline shell: serve from cache at once, refresh in the background (new version shows on next open).
const BETA = /\/beta\//.test(self.registration.scope), PRE = BETA ? 'afonso-beta-' : 'afonso-v';
const V = PRE + '105'; // (T-105i a T-105y) demonstração com dois meses de dados fictícios; o que se cala como conversa não leva registos nem o «não» de uma toma; caixa negra, voz em português, atualização que já não fica presa, centro antivenenos também em Espanha, nos Estados Unidos e no Brasil; o aviso de febre mostra o registo e diz se ficou por guardar, e os dois cabem em ecrãs pequenos; uma frase já não prende o ecrã; um bebé novo nunca herda marcas, cópias nem diário do anterior, a proposta de registos em falta diz o bebé e as datas, e uma família que pode ser de outro bebé espera pela resposta da pessoa
const ASSETS = ['./', 'index.html', 'app.css', 'caixa.js', 'app.js', 'i18n.js', 'cloud.js', 'ledger.js', 'nlu.js', 'periodos.js', 'askdata.js', 'answer.js', 'falado.js', 'vozfix.js', 'conversa.js', 'hipoteses.js', 'frases.js', 'aprender.js', 'npal.js', 'corrigir.js', 'palavras.js', 'rede.js', 'medidas.js', 'lexico.js', 'qr.js', 'jsqr.js', 'lang.js', 'kb-en.js', 'kb-es.js', 'kb-fr.js', 'kb.js', 'assist.js', 'extras.js', 'backup.js', 'salvar.js', 'nano.js', 'vosk.js', 'manifest.webmanifest', 'privacidade.html', 'ver.html', 'ver.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png'];
// failures go to the page's "caixa negra" (caixa.js): left in a cache of their own, because there is no localStorage here
let noteN = 0;
async function note(c, e, f) {
  try {
    const n = ++noteN; if (n > 20) return; const k = await caches.open('caixa'); // (the number is taken before waiting: two failures at once shared one key and the second erased the first)
    await k.put('caixa-' + Date.now() + '-' + n, new Response(JSON.stringify({ c, m: String(e && e.message || e || '').slice(0, 200), f: f || '', v: V })));
    for (const w of await self.clients.matchAll({ includeUncontrolled: true })) w.postMessage('caixa');
  } catch (x) { }
}
self.addEventListener('error', e => note('SW-004', e.message)); self.addEventListener('unhandledrejection', e => note('SW-004', e.reason));
// (low priority: what the open page asks for goes first; with six requests at a time, the install made it wait, T-105y)
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: 'reload', priority: 'low' })))).then(() => self.skipWaiting()).catch(async x => { await note('SW-002', x); throw x; }));
});
// the browser sometimes leaves the new version installed and never lets it in, even after the skipWaiting() above; asked again by the page (updNudge in extras.js), it goes in
self.addEventListener('message', e => { if (e.data === 'entra') e.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k.startsWith(PRE)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Inside the Android app (WebView, "; wv)" in the user agent) the page itself comes from the network first: the HTML that
// Capacitor fetches carries its bridge to the native features. The saved copy is used only without internet or when
// the network takes more than 3 seconds; the copy saved from the network keeps the bridge for those times.
const IN_APK = /; wv\)/.test(self.navigator.userAgent) || new URL(self.location.href).searchParams.get('apk') === '1'; // the page in the APK also registers sw.js?apk=1
// One copy of each file, whatever comes after the "?": "/?code=…" kept apart was a page of an old version later on.
const key = q => { const u = new URL(q.url); return u.origin + u.pathname; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (IN_APK && e.request.mode === 'navigate') {
    e.respondWith(caches.open(V).then(async c => {
      const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(key(e.request), r.clone()); return r; });
      const r = await Promise.race([net, new Promise(res => setTimeout(res, 3000, null))]).catch(() => null);
      if (r) return r;
      const hit = await c.match(key(e.request)) || await c.match('./') || await c.match('index.html');
      return hit || net;
    }));
    return;
  }
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(key(e.request));
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(key(e.request), r.clone()); return r; }).catch(x => { if (!hit) note('SW-003', x, u.pathname.split('/').pop()); if (hit) return hit; throw x; });
    return hit || net;
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs[0] ? cs[0].focus() : self.clients.openWindow('./')));
});
