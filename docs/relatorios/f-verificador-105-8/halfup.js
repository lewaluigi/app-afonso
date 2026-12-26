'use strict';
/* Verificador 105-8: a recuperação (halfUp) em casos apertados. Uma app já instalada (a de PARA) com registos; salvar.js guardado aparece velho e a app tem de se recompor.
   Uso: PARA=<web-beta> SO=<regex> node docs/relatorios/f-verificador-105-8/halfup.js */
const L = require('../../../tests/assistente/salvar2/lib-ecras.js'), http = require('http'), fs = require('fs'), path = require('path'), nova = process.env.PARA || path.join(L.RAIZ, 'web-beta'), SO = new RegExp(process.env.SO || '.');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' }, dorme = ms => new Promise(k => setTimeout(k, ms));
const preso = () => { ServiceWorkerContainer.prototype.getRegistration = () => new Promise(() => { }); }, lixo = v => `if (!window.name) { window.name = 'x'; sessionStorage.setItem('halfT', ${JSON.stringify(v)}); }`;
const CASOS = {
  'normal': {},
  'sessionStorage bloqueado': { init: () => { Object.defineProperty(window, 'sessionStorage', { get() { throw new DOMException('bloqueado', 'SecurityError'); } }); }, msgOuAbre: 1 },
  'sessionStorage que não guarda nada (setItem lança)': { init: () => { Storage.prototype.setItem = (f => function (k, v) { if (this === sessionStorage) throw new DOMException('cheio', 'QuotaExceededError'); return f.call(this, k, v); })(Storage.prototype.setItem); }, msgOuAbre: 1 },
  'sessionStorage que esquece tudo, servidor sempre estragado': { init: () => { try { sessionStorage.clear(); } catch (e) { } }, sempre: 1, esquece: 1 },
  'getRegistration nunca responde': { init: preso },
  'getRegistration nunca responde, sem rede': { init: preso, off: 1, msg: 1 },
  'getRegistration recusa': { init: () => { ServiceWorkerContainer.prototype.getRegistration = () => Promise.reject(new Error('não')); } },
  'servidor sempre estragado': { sempre: 1, msg: 1 },
  'sem rede e sem versão nova': { off: 1, msg: 1 },
  'ficheiro antigo que já não existe (404)': { extra: 1 },
  'ficheiro antigo que o servidor nunca responde': { extra: 2 },
  'página nova com ficheiros que a antiga não conhece': { extra: 3 },
};
for (const v of ['não é json', '{}', 'null', '5', '"x"', '[null]', '["a","b","c"]', '[1e99,1,2,3]', '[]', '[[],{},true]', '']) CASOS['halfT com lixo: ' + v] = { init: lixo(v), msgOuAbre: 1 };
CASOS['halfT com três datas do futuro distante'] = { init: lixo('[9999999999999,9999999999999,9999999999999]') };
CASOS['halfT com três recargas há 9 min'] = { init: `if (!window.name) { window.name = 'x'; sessionStorage.setItem('halfT', JSON.stringify([1,2,3].map(() => Date.now() - 54e4))); }`, msg: 1 };
CASOS['halfT com três recargas há 11 min'] = { init: `if (!window.name) { window.name = 'x'; sessionStorage.setItem('halfT', JSON.stringify([1,2,3].map(() => Date.now() - 66e4))); }` };
(async () => {
  const b = await L.chromium.launch(); const um = async ([nome, o]) => {
    const s = { arma: 0, off: 0, presos: 0 }; s.srv = http.createServer((q, r) => { if (s.off) return q.socket.destroy(); const f = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html';
      if (f === 'velhinho.js') { if (!s.arma) { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end('window.velhinho=1'); } s.pediu = 1; if (o.extra === 2) return s.presos++; r.writeHead(404); return r.end(); }
      if (f === 'novinho.js') { s.pediu = 1; r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end('window.novinho=1'); }
      fs.readFile(path.join(nova, f), (e, x) => { if (e) { r.writeHead(404); return r.end(); } if (f === 'index.html' && (o.extra === 1 || o.extra === 2) && !s.arma) x = String(x).replace('</head>', '<script src="velhinho.js" defer></script></head>'); if (f === 'index.html' && o.extra === 3 && s.arma) x = String(x).replace('</head>', '<script src="novinho.js" defer></script></head>'); if (f === 'salvar.js' && s.arma && o.sempre) x = '/* velho */'; r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(x); }); });
    await new Promise(k => s.srv.listen(0, '127.0.0.1', k)); s.url = `http://127.0.0.1:${s.srv.address().port}/`;
    const p = await L.telemovel(b, s, { sw: true }); await L.enche(p, 20); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await L.pronto(p); await dorme(1500);
    const foto = q => q.evaluate(() => { try { return typeof APP_NET !== 'number' ? null : JSON.stringify([...recs.values()].filter(r => r.k !== 'settings').map(r => [r.id, r.k, r.ts, r.name || '', r.x || 0]).sort()); } catch (e) { return null; } }).catch(() => null), antes = await foto(p), c = p.context();
    await p.evaluate(async () => { for (const k of await caches.keys()) if (/^afonso/.test(k)) await (await caches.open(k)).put(new URL('salvar.js', location.href).href, new Response('/* velho */', { headers: { 'content-type': 'text/javascript' } })); }); await p.close(); await dorme(300);
    s.arma = 1; s.off = o.off; const q = await c.newPage(); let nav = 0; const er = [], disse = new Set(); q.on('pageerror', e => er.push(e.message.slice(0, 80))); q.on('framenavigated', f => { if (f === q.mainFrame()) nav++; }); if (o.init) await q.addInitScript(o.init);
    const t0 = Date.now(); await q.goto(s.url).catch(() => { }); const le = () => q.evaluate(() => ({ b: !!document.querySelector('#half button'), t: document.body.innerText.trim().slice(0, 130).replace(/\n+/g, ' '), ct: (() => { try { return sessionStorage.getItem('halfT'); } catch (e) { return 'x'; } })() })).catch(() => ({ t: '' }));
    let a = {}, f = null, un = nav, d = Date.now(); while (Date.now() - t0 < 60e3) { await dorme(500); if (nav !== un) { un = nav; d = Date.now(); } a = await le(); disse.add(a.t.slice(0, 60)); f = await foto(q); if (nav > 14 || Date.now() - d > 12e3 && (a.b || f)) break; }
    const abriu = f === antes, info = { nav, abriu, a, er: er.slice(0, 2), presos: s.presos, pediu: s.pediu };
    if (o.esquece) L.ok(`${nome}: não há ciclo sem fim`, nav <= 5, info); else L.ok(`${nome}: ${o.msg ? 'diz que os registos estão guardados, com botão' : o.msgOuAbre ? 'abre, ou diz que os registos estão guardados' : 'abre com os mesmos registos'}, e para`, nav <= 5 && (o.msg ? a.b && /guardados/.test(a.t) : abriu || o.msgOuAbre && a.b && /guardados/.test(a.t)), info);
    if (process.env.VER || !abriu || o.msgOuAbre) console.log('    ', JSON.stringify({ ...info, er: undefined, ct: undefined }));
    if (o.extra === 1 || o.extra === 3) L.ok(`${nome}: o caso aconteceu mesmo`, !!s.pediu);
    if (a.b) { s.off = 0; const S = o.sempre; o.sempre = 0; await q.click('#half button').catch(() => { }); for (let i = 0; i < 40 && await foto(q) !== antes; i++) await dorme(500); L.ok(`${nome}: com tudo bom, o botão abre a app com os mesmos registos`, await foto(q) === antes, [await le()]); }
    await Promise.race([c.close(), dorme(5000)]); s.srv.close(); s.srv.closeAllConnections(); };
  const fila = Object.entries(CASOS).filter(([n]) => SO.test(n)); await Promise.all([1, 2, 3, 4, 5].map(async () => { for (let x; x = fila.shift();) await um(x).catch(e => L.ok(x[0] + ': o ensaio correu', false, e.message.slice(0, 300))); })); await L.fim(b);
})();
