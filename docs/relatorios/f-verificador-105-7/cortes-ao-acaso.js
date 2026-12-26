'use strict';
/* Verificador 105-7: da 102, 103 e 104 para esta, com ficheiros velhos e novos ao acaso na cache antiga e a rede a cair ao fim de N pedidos.
   Sem rede: registos no ecrã ou a mensagem. Com rede outra vez: os mesmos registos, uma vez cada, e chega à 105.
   Uso: BASE=<pasta com v102 v103 v104> PARA=<web-beta> VEZES=12 node ... */
const L = require('../../../tests/assistente/salvar2/lib-ecras.js'), http = require('http'), fs = require('fs'), path = require('path');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' }, nova = process.env.PARA || path.join(L.RAIZ, 'web-beta'), dorme = ms => new Promise(k => setTimeout(k, ms));
let sd = +process.env.SEMENTE || 4242; const rnd = () => (sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648;
(async () => {
  const b = await L.chromium.launch(), V = +process.env.VEZES || 12, F = fs.readdirSync(nova).filter(f => /\.js$/.test(f) && !/^(sw|ver)\.js/.test(f)), C = { recompôs: 0, mensagem: 0 };
  for (const de of ['v102', 'v103', 'v104']) for (let i = 0; i < V; i++) {
    const base = path.join(process.env.BASE, de, 'web-beta'), s = { dir: base, resta: Infinity }, corta = [0, 1, 3, 8, 20, 35, 45, 60][i % 8], apk = i % 3 === 2;
    s.srv = http.createServer((q, r) => { if (s.resta-- <= 0) return q.socket.destroy(); let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const d = s.dir; setTimeout(() => fs.readFile(path.join(d, p), (e, x) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(e ? '' : x); }), 60 * rnd()); }); await new Promise(k => s.srv.listen(0, '127.0.0.1', k)); s.url = `http://127.0.0.1:${s.srv.address().port}/`;
    const a = await L.telemovel(b, s, { sw: true, ...(apk ? { apk: true, ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 7; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36' } : {}) }), c = a.context(); await L.enche(a, 20); await a.evaluate(() => navigator.serviceWorker.ready); await dorme(1700); await a.reload(); await L.pronto(a); await dorme(2500);
    const foto = q => q.evaluate(() => { try { return JSON.stringify([...recs.values()].filter(r => r.k !== 'settings' && !r.x).map(r => [r.id, r.k, r.ts, r.name || '', r.dose || ''].join('|')).sort()); } catch (e) { return ''; } }).catch(() => ''); const antes = await foto(a);
    const novos = F.filter(() => rnd() < [.2, .5, .8][i % 3]); await a.evaluate(async X => { for (const k of await caches.keys()) if (/^afonso/.test(k)) { const c = await caches.open(k); for (const [f, x] of X) await c.put(new URL(f, location.href).href, new Response(x, { headers: { 'content-type': 'text/javascript' } })); } }, novos.map(f => [f, fs.readFileSync(path.join(nova, f), 'utf8')])); await a.close(); await dorme(300);
    s.dir = nova; s.resta = corta; const nome = `${de}${apk ? ' apk' : ''}, ${novos.length} novos (app.js ${novos.includes('app.js') ? 'novo' : 'velho'}, i18n.js ${novos.includes('i18n.js') ? 'novo' : 'velho'}), cai ao fim de ${corta}`;
    const ver = q => q.evaluate(() => ({ v: typeof APP_VER === 'number' ? APP_VER : 0, h: !!document.querySelector('#half button'), t: document.querySelector('#view') ? document.querySelector('#view').innerText.trim().length : 0 })).catch(() => ({}));
    let q = await c.newPage(), er = []; q.on('pageerror', e => er.push(e.message.slice(0, 70))); await q.goto(s.url).catch(() => { }); let z = {}; for (let k = 0; k < 80; k++) { await dorme(400); z = await ver(q); if (z.h || z.t > 40 && k > 4) break; } if (er.some(x => /half an/.test(x))) C.recompôs++; if (z.h) C.mensagem++;
    L.ok(`${nome}: registos ou mensagem`, z.h || z.t > 40 && await foto(q) === antes, [z, er.slice(0, 3)]);
    s.resta = Infinity; if (z.h) await q.click('#half button').catch(() => { }); else await q.reload().catch(() => { }); let ok = false; for (let k = 0; k < 6 && !ok; k++) { for (let j = 0; j < 40; j++) { await dorme(400); z = await ver(q); if (z.t > 40) break; } if (k === 0) L.ok(`${nome}: com rede, os mesmos registos`, await foto(q) === antes, [z, er.slice(0, 5)]); ok = z.v === 105; if (!ok) { await dorme(5000); await q.close(); q = await c.newPage(); await q.goto(s.url).catch(() => { }); } }
    L.ok(`${nome}: chega à 105 com os mesmos registos`, ok && await foto(q) === antes, z); await Promise.race([c.close(), dorme(4000)]); s.srv.close(); s.srv.closeAllConnections();
  }
  console.log(JSON.stringify(C)); await L.fim(b);
})();
