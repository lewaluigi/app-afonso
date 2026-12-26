'use strict';
/* Verificador 105-7: segundo separador com a app antiga aberta e texto a meio; no primeiro, a app nova encontra ficheiros velhos e recompõe-se.
   O separador antigo não pode perder o texto nem recarregar-se, e o que lá se grava depois tem de aparecer no novo, uma só vez.
   Uso: BASE=<pasta com v102 v103 v104> PARA=<web-beta> node docs/relatorios/f-verificador-105-7/abas.js */
const L = require('../../../tests/assistente/salvar2/lib-ecras.js'), http = require('http'), fs = require('fs'), path = require('path');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const nova = process.env.PARA || path.join(L.RAIZ, 'web-beta'), dorme = ms => new Promise(k => setTimeout(k, ms));
(async () => {
  const b = await L.chromium.launch();
  for (const de of (process.env.SO || 'v102 v103 v104').split(' ')) for (const apk of [false, true]) {
    const s = { dir: path.join(process.env.BASE, de, 'web-beta') }, nome = de + (apk ? ' em modo apk' : '');
    s.srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const d = s.dir; setTimeout(() => fs.readFile(path.join(d, p), (e, x) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(e ? '' : x); }), 100); }); await new Promise(k => s.srv.listen(0, '127.0.0.1', k)); s.url = `http://127.0.0.1:${s.srv.address().port}/`;
    const a = await L.telemovel(b, s, { sw: true, ...(apk ? { apk: true, ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 7; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36' } : {}) }), c = a.context(); await L.enche(a, 20); await a.evaluate(() => navigator.serviceWorker.ready); await dorme(2500); await a.reload(); await L.pronto(a);
    const foto = q => q.evaluate(() => { try { return [...recs.values()].filter(r => r.k !== 'settings' && !r.x).map(r => [r.id, r.k, r.ts].join('|')).sort(); } catch (e) { return []; } }); const antes = await foto(a);
    await a.click('#lgin').catch(() => { }); await a.fill('#lgin', 'texto a meio'); await a.evaluate(() => { window.__viva = 1; }); if (process.env.CALMA) await dorme(4000); // (com CALMA, espera-se que o refresco de fundo do service worker antigo acabe: ele repunha o app.js velho por cima da mistura)
    // a cache antiga fica com o app.js novo e o resto velho: a mistura que dispara a recomposição
    s.dir = nova; await a.evaluate(async x => { for (const k of await caches.keys()) if (/^afonso/.test(k)) await (await caches.open(k)).put(new URL('app.js', location.href).href, new Response(x, { headers: { 'content-type': 'text/javascript' } })); }, fs.readFileSync(path.join(nova, 'app.js'), 'utf8'));
    const mist = await a.evaluate(async () => { for (const k of await caches.keys()) if (/^afonso/.test(k)) { const t = await (await (await caches.open(k)).match(new URL('app.js', location.href).href)).text(); return /for \(const s of \[10, 40, 100\]/.test(t); } }); console.log(`  ${nome}: app.js novo na cache antiga antes de abrir: ${mist}`); const q = await c.newPage(), er = []; let nav = 0; q.on('pageerror', e => er.push(e.message.slice(0, 80))); q.on('framenavigated', f => { if (f === q.mainFrame()) nav++; }); await q.goto(s.url).catch(() => { });
    let v = 0; for (let i = 0; i < 80 && !v; i++) { await dorme(500); v = await q.evaluate(() => typeof APP_NET === 'number' && document.querySelector('#view').innerText.trim().length > 40 ? APP_VER : 0).catch(() => 0); }
    L.ok(`${nome}: o separador novo recompõe-se e abre na 105`, v === 105 && er.some(x => /half an update/.test(x)), { v, nav, er }); await L.pronto(q);
    L.ok(`${nome}: os mesmos registos no novo`, JSON.stringify(await foto(q)) === JSON.stringify(antes), [antes.length, (await foto(q)).length]);
    await dorme(20000); const z = await a.evaluate(() => [window.__viva || 0, document.querySelector('#lgin').value, APP_VER]).catch(e => [e.message]); L.ok(`${nome}: 20 s depois, o separador antigo não se recarregou e tem o texto`, z[0] === 1 && z[1] === 'texto a meio', z);
    await a.evaluate(() => put({ id: 'zzz-antigo', ts: Date.now() - 1000, k: 'nappy', w: 1, d: 0, by: 'Pai' })).catch(() => { }); await dorme(1500); await q.evaluate(() => put({ id: 'zzz-novo', ts: Date.now(), k: 'nappy', w: 1, d: 0, by: 'Pai' })); await dorme(3000);
    await q.reload(); await L.pronto(q); const f = await foto(q), i = f.map(x => x.split('|')[0]); L.ok(`${nome}: os dois registos novos e os antigos, uma vez cada`, i.length === antes.length + 2 && new Set(i).size === i.length && i.includes('zzz-antigo') && i.includes('zzz-novo'), [antes.length, i.length, i.slice(-3)]);
    await Promise.race([c.close(), dorme(5000)]); s.srv.close(); s.srv.closeAllConnections();
  }
  await L.fim(b);
})();
