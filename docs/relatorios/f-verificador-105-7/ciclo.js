'use strict';
/* Verificador 105-7: servidor que dá SEMPRE a mesma mistura (publicação a meio que não acaba). Conta recargas em 30 s: um ciclo sem fim tem mais de 4.
   Uso: VELHA=<web-beta antiga> PARA=<web-beta> node docs/relatorios/f-verificador-105-7/ciclo.js */
const L = require('../../../tests/assistente/salvar2/lib-ecras.js'), http = require('http'), fs = require('fs'), path = require('path');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' }, nova = process.env.PARA || path.join(L.RAIZ, 'web-beta'), velha = process.env.VELHA;
const F = fs.readdirSync(nova).filter(f => /\.(js|html)$/.test(f) && !/^(sw|ver|privacidade|instalar)/.test(f)), muda = F.filter(f => !fs.existsSync(path.join(velha, f)) || !fs.readFileSync(path.join(velha, f)).equals(fs.readFileSync(path.join(nova, f))));
let sd = 77; const rnd = () => (sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648;
(async () => {
  const b = await L.chromium.launch({ args: ['--no-proxy-server'] }), M = [...muda.map(f => ['só ' + f + ' velho', [f]]), ...muda.map(f => ['só ' + f + ' novo', muda.filter(x => x !== f)]), ...[...Array(20)].map((_, i) => { const v = muda.filter(() => rnd() < [.2, .5, .8][i % 3]); return ['ao acaso ' + i + ', velhos: ' + v.join(' '), v]; })]; const R = {};
  await Promise.all([0, 1, 2, 3, 4].map(async () => { for (let m; m = M.shift();) { const [nome, v] = m; let nav = 0;
    const srv = http.createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; fs.readFile(path.join(v.includes(f) ? velha : nova, f), (e, x) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : x); }); }); await new Promise(k => srv.listen(0, '127.0.0.1', k));
    const c = await b.newContext({ serviceWorkers: 'block', locale: 'pt-PT' }), q = await c.newPage(); q.on('framenavigated', f => { if (f === q.mainFrame()) nav++; }); await c.addInitScript(() => { localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '9999'); });
    await q.goto(`http://127.0.0.1:${srv.address().port}/`).catch(() => { }); let a = {}; for (let i = 0; i < 30; i++) { await q.waitForTimeout(1000); a = await q.evaluate(() => ({ half: !!document.querySelector('#half button'), t: document.body.innerText.trim().slice(0, 50) })).catch(() => ({ t: '' })); if (i > 5 && nav <= 4 && (a.half || a.t.length > 30 && !/^A (abrir|acabar)/.test(a.t))) break; }
    R[nav] = (R[nav] || 0) + 1; L.ok(`${nome}: sem ciclo e com ecrã`, nav <= 4 && a.t.length > 20, { nav, a }); await c.close(); srv.close(); } }));
  console.log('páginas abertas : misturas', JSON.stringify(R)); await L.fim(b);
})();
