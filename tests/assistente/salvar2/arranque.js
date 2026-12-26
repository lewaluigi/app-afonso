'use strict';
/* T-104v: os ficheiros da app pedem-se todos ao mesmo tempo. Sem «defer», o Chromium às vezes pedia os cerca de 30 ficheiros um a um
   depois de uma atualização interrompida: com 150 ms por pedido, 5085 ms de ecrã vazio.
     a) todos os scripts locais de index.html têm defer;
     T-105y) a instalação do service worker novo não passa à frente do que a app pede (com 6 pedidos de cada vez, atrasava a recuperação);
     b) uma app instalada na 102 e aberta por «?code=abc», com a atualização interrompida e 150 ms por pedido, mostra os registos em menos de 3 s, em várias voltas.
   Uso: node tests/assistente/salvar2/arranque.js [voltas]   PARA=<pasta da app>   (mede tempos: correr sem mais nada pesado ao lado) */
const L = require('./lib-ecras.js'), http = require('http'), fs = require('fs'), path = require('path'), VOLTAS = +(process.argv[2] || 6), LIMITE = 3000;
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const velha = process.env.LIVE && fs.existsSync(path.join(process.env.LIVE, 'v102/web')) ? path.join(process.env.LIVE, 'v102/web') : (() => { const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'v102-')); require('child_process').execSync(`git archive 81bf9bf web | tar -x -C "${d}"`, { cwd: path.join(__dirname, '../../..') }); return path.join(d, 'web'); })();
const nova = process.env.PARA || path.join(L.RAIZ, 'web-beta');
(async () => {
  const S = [...fs.readFileSync(path.join(nova, 'index.html'), 'utf8').matchAll(/<script\b([^>]*)>/g)].map(m => m[1]).filter(a => /\bsrc="(?!https?:)/.test(a)), sem = S.filter(a => !/\sdefer(?:\s|$)/.test(a));
  L.ok('T-104v: todos os scripts locais de index.html têm defer', S.length > 20 && !sem.length, { total: S.length, sem });
  L.ok('T-105y: o service worker novo descarrega-se com prioridade baixa, sem passar à frente do que a app pede', /new Request\(a, \{[^}]*priority: 'low'/.test(fs.readFileSync(path.join(nova, 'sw.js'), 'utf8')));
  L.ok('T-105y: os textos do guia preparam-se quando são pedidos, e não ao abrir', /Object\.defineProperty\(e, 'b'/.test(fs.readFileSync(path.join(nova, 'kb.js'), 'utf8')));
  const b = await L.chromium.launch();
  for (let n = 1; n <= VOLTAS; n++) {
    const s = { dir: velha }; s.srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const dir = s.dir; setTimeout(() => fs.readFile(path.join(dir, p), (e, x) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); r.end(x); }), 150 * (0.5 + Math.random())); }); await new Promise(k => s.srv.listen(0, '127.0.0.1', k)); s.url = `http://127.0.0.1:${s.srv.address().port}/`;
    const p = await L.telemovel(b, s, { sw: true }); await L.enche(p, 20); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1700); await p.goto(s.url + '?code=abc'); await p.waitForTimeout(2000);
    const N = await p.evaluate(() => [...recs.values()].filter(r => r.u > 0).length), c = p.context(); await p.close(); s.dir = nova;
    let q = await c.newPage(); await q.goto(s.url); await q.waitForTimeout(700); await q.close(); await new Promise(k => setTimeout(k, 400)); // a atualização fica a meio
    q = await c.newPage(); const t0 = Date.now(); let a = { n: -1, t: '' }, ms; q.goto(s.url).catch(() => { });
    for (;;) { a = await q.evaluate(() => ({ n: (() => { try { return [...recs.values()].filter(r => r.u > 0).length; } catch (e) { return -1; } })(), t: document.body ? document.body.innerText.trim().slice(0, 90) : '' })).catch(() => ({ n: -1, t: '' })); ms = Date.now() - t0; if (a.n >= N && a.t.length > 60 || ms > 20000) break; await q.waitForTimeout(50); }
    L.ok(`T-104v: volta ${n}, os registos no ecrã em menos de ${LIMITE / 1000} s`, a.n >= N && ms < LIMITE, { ms, ...a }); console.log(`  volta ${n}: ${ms} ms`);
    await c.close(); s.srv.close();
  }
  await L.fim(b);
})();
