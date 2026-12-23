'use strict';
/* App instalada na 102 e aberta uma vez por «?code=…» (volta do Google) ou por um atalho: o service worker da 102 pode servir
   a página velha com os ficheiros novos. A app tem de se recompor sozinha, com os registos, ou dizer o que se passa.
   Uso: node tests/assistente/salvar2/atualizar-partida.js   PARA=<pasta da app> */
const L = require('./lib-ecras.js'), http = require('http'), fs = require('fs'), path = require('path');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const velha = process.env.LIVE && fs.existsSync(path.join(process.env.LIVE, 'v102/web')) ? path.join(process.env.LIVE, 'v102/web') : (() => { const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'v102-')); require('child_process').execSync(`git archive 81bf9bf web | tar -x -C "${d}"`, { cwd: path.join(__dirname, '../../..') }); return path.join(d, 'web'); })();
const nova = process.env.PARA || path.join(L.RAIZ, 'web-beta');
(async () => {
  const b = await L.chromium.launch();
  for (const antes of ['?code=abc', '?a=feed']) for (const semRede of [false, true]) {
    const s = { dir: velha, off: false }; s.srv = http.createServer((q, r) => { if (s.off) return q.socket.destroy(); let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const dir = s.dir; setTimeout(() => fs.readFile(path.join(dir, p), (e, x) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); r.end(x); }), 150 * (0.5 + Math.random())); }); await new Promise(k => s.srv.listen(0, '127.0.0.1', k)); s.url = `http://127.0.0.1:${s.srv.address().port}/`;
    const p = await L.telemovel(b, s, { sw: true }); await L.enche(p, 20); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1700); await p.goto(s.url + antes); await p.waitForTimeout(2000); const N = await p.evaluate(() => [...recs.values()].filter(r => r.u > 0).length), c = p.context(); await p.close(); s.dir = nova;
    let q = await c.newPage(); await q.goto(s.url); await q.waitForTimeout(700); await q.close(); await new Promise(k => setTimeout(k, 400)); s.off = semRede;
    q = await c.newPage(); const er = []; q.on('pageerror', e => er.push(e.message)); await q.goto(s.url).catch(() => { }); await q.waitForTimeout(9000);
    const st = () => q.evaluate(() => ({ v: typeof APP_VER === 'number' ? APP_VER : 0, n: (() => { try { return [...recs.values()].filter(r => r.u > 0).length; } catch (e) { return -1; } })(), t: document.body.innerText.trim().slice(0, 160) })).catch(e => ({ t: e.message })); let a = await st();
    if (!semRede) L.ok(`${antes}: na abertura a seguir à atualização os registos estão no ecrã`, a.n >= N && a.t.length > 60, [a, er]);
    else { L.ok(`${antes}, sem rede: ou abre com os registos ou diz que a atualização ficou a meio, nunca em branco`, a.n >= N && a.t.length > 60 || /atualização da app ficou a meio/.test(a.t), [a, er]); s.off = false; if (await q.$('#half button')) await q.click('#half button').catch(() => { }); else await q.reload().catch(() => { }); await q.waitForTimeout(9000); a = await st(); L.ok(`${antes}: com rede outra vez, os registos voltam todos`, a.n >= N, [a, er]); }
    await c.close(); s.srv.close();
  }
  await L.fim(b);
})();
