'use strict';
/* Arranque de várias versões, alternadas, com a máquina livre: abrir com a atualização a meio (a cena de dados-arranque) e abertura normal.
   Uso: node docs/relatorios/f-arranque.js 104=<pasta> anterior=<pasta> atual=<pasta>   VOLTAS=20 */
const L = require('../../tests/assistente/salvar2/lib-ecras.js'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const velha = process.env.LIVE && fs.existsSync(path.join(process.env.LIVE, 'v102/web')) ? path.join(process.env.LIVE, 'v102/web') : (() => { const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'v102-')); require('child_process').execSync(`git archive 81bf9bf web | tar -x -C "${d}"`, { cwd: path.join(__dirname, '../..') }); return path.join(d, 'web'); })();
const VOLTAS = +(process.env.VOLTAS || 20), V = process.argv.slice(2).map(x => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; });
const dorme = ms => new Promise(k => setTimeout(k, ms)), carga = () => os.loadavg()[0].toFixed(2), hora = () => new Date().toTimeString().slice(0, 8);
(async () => {
  const b = await L.chromium.launch(), R = {}; console.log(`${VOLTAS} voltas · ${os.cpus().length} processadores · ${os.cpus()[0].model} · Node ${process.version}`);
  for (let n = 0; n < VOLTAS; n++) for (let k = 0; k < V.length; k++) {
    const [nome, nova] = V[(n + k) % V.length], s = { dir: velha }; let sd = 1000 + n; const rnd = () => (sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648; // (a mesma demora da rede para todas as versões da mesma volta)
    s.srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const dir = s.dir; setTimeout(() => fs.readFile(path.join(dir, p), (e, x) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); r.end(x); }), 150 * (0.5 + rnd())); }); await new Promise(k => s.srv.listen(0, '127.0.0.1', k)); s.url = `http://127.0.0.1:${s.srv.address().port}/`;
    const p = await L.telemovel(b, s, { sw: true }); await L.enche(p, 20); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1700); await p.goto(s.url + '?code=abc'); await p.waitForTimeout(2000);
    const N = await p.evaluate(() => [...recs.values()].filter(r => r.u > 0).length), c = p.context(); await p.close(); s.dir = nova;
    const abre = async () => { const q = await c.newPage(), t0 = Date.now(); q.goto(s.url).catch(() => { }); let ms; for (;;) { const a = await q.evaluate(() => ({ n: (() => { try { return [...recs.values()].filter(r => r.u > 0).length; } catch (e) { return -1; } })(), t: document.body ? document.body.innerText.trim().length : 0 })).catch(() => ({ n: -1, t: 0 })); ms = Date.now() - t0; if (a.n >= N && a.t > 60 || ms > 20000) break; await q.waitForTimeout(10); } return [q, ms]; };
    let q = await c.newPage(); await q.goto(s.url); await q.waitForTimeout(700); await q.close(); await dorme(400); // a atualização fica a meio
    const c0 = carga(), h0 = hora(), [q1, meio] = await abre(); await q1.waitForTimeout(6000); await q1.close(); const [q2, normal] = await abre(); await q2.close();
    (R[nome] = R[nome] || { meio: [], normal: [] }).meio.push(meio); R[nome].normal.push(normal); console.log(`${h0} · carga ${c0} · volta ${n + 1} · ${nome}: atualização a meio ${meio} ms · abertura normal ${normal} ms`); await c.close(); s.srv.close();
  }
  for (const m of ['meio', 'normal']) { console.log(m === 'meio' ? '\nAbrir com a atualização a meio (limite 3000 ms)' : '\nAbertura normal, já atualizada'); const base = R[V[0][0]][m];
    for (const [nome] of V) { const l = [...R[nome][m]].sort((a, b) => a - b), d = R[nome][m].map((x, i) => x - base[i]), md = d.reduce((a, x) => a + x, 0) / d.length, dp = Math.sqrt(d.reduce((a, x) => a + (x - md) ** 2, 0) / Math.max(1, d.length - 1)) / Math.sqrt(d.length); console.log(`  ${nome}: mediana ${l[l.length >> 1]} · média ${Math.round(l.reduce((a, x) => a + x, 0) / l.length)} · mínimo ${l[0]} · máximo ${l[l.length - 1]} · acima de 3000: ${l.filter(x => x > 3000).length} · diferença para a ${V[0][0]}: ${md.toFixed(0)} ± ${(1.96 * dp).toFixed(0)} ms`); } }
  await b.close();
})();
