'use strict';
/* As recargas da app, com o service worker verdadeiro:
     T-105w) com um servidor que dá sempre ficheiros misturados (uma mistura da 103 com a nova, a que o verificador encontrou), a app não se recarrega sem fim: três vezes
             no máximo, com a conta guardada entre recargas, e depois diz o que se passa, com um botão;
     sem rede) a versão que já lá está abre com os registos, com ou sem uma versão nova publicada entretanto;
     folha ou texto) uma versão nova nunca recarrega a app com uma folha aberta ou texto por guardar, e entra quando isso acaba.
   Uso: node tests/assistente/salvar2/recarga.js   PARA=<pasta da app> */
const L = require('./lib-ecras.js'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' }, RAIZ = path.join(__dirname, '../../..');
const nova = process.env.PARA || path.join(L.RAIZ, 'web-beta'), velha103 = (() => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'v103-')); require('child_process').execSync(`git archive e7f13cd web | tar -x -C "${d}"`, { cwd: RAIZ }); return path.join(d, 'web'); })();
const dorme = ms => new Promise(k => setTimeout(k, ms));
(async () => {
  const b = await L.chromium.launch();
  const site = async () => { const s = { off: false, velhos: [], sw: 0, novo: false }; s.srv = http.createServer((q, r) => {
    if (s.off) return q.socket.destroy(); let f = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html';
    fs.readFile(path.join(s.velhos.includes(f) ? velha103 : nova, f), (e, x) => { if (e) { r.writeHead(404); return r.end(); } if (f === 'sw.js' && s.novo) x = String(x).replace(/PRE \+ '(\d+)'/, (_, v) => `PRE + '${+v + 1}'`); r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(x); }); });
    await new Promise(k => s.srv.listen(0, '127.0.0.1', k)); s.url = `http://127.0.0.1:${s.srv.address().port}/`; return s; };
  const conta = p => { const n = { nav: 0 }; p.on('domcontentloaded', () => n.nav++); return n; };
  const ver = p => p.evaluate(() => ({ n: (() => { try { return [...recs.values()].filter(r => r.u > 0).length; } catch (e) { return -1; } })(), t: document.body.innerText.trim().slice(0, 60), botao: !!document.querySelector('#half button'), conta: sessionStorage.getItem('halfT') })).catch(e => ({ n: -1, t: '', e: e.message.slice(0, 80) }));

  const pronto = async s => { const p = await L.telemovel(b, s, { sw: true }); await L.enche(p, 20); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForFunction(() => typeof recs !== 'undefined' && navigator.serviceWorker.controller, null, { timeout: 30000 }); await dorme(2500); return p; };
  await Promise.all([(async () => { const s = await site(); s.velhos = 'answer.js app.js caixa.js index.html periodos.js salvar.js vosk.js vozfix.js'.split(' '); const c = await b.newContext({ serviceWorkers: 'block', locale: 'pt-PT' }), p = await c.newPage(), n = conta(p); await c.addInitScript(() => { localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '9999'); });
    await p.goto(s.url); let a; for (let i = 0; i < 60; i++) { await dorme(1000); a = await ver(p); if (i > 25 && a.botao) break; } const antes = n.nav; await dorme(15000); a = await ver(p);
    L.ok('T-105w: ficheiros sempre misturados: a app recarrega-se três vezes no máximo, e para', antes <= 4 && n.nav === antes, { aberturas: n.nav, a });
    L.ok('T-105w: a conta fica guardada entre recargas, e no fim há uma mensagem com um botão', a.botao && JSON.parse(a.conta || '[]').length === 3, a);
    s.velhos = []; await p.click('#half button').catch(() => { }); for (let i = 0; i < 30 && (a.n < 0 || a.botao); i++) { await dorme(1000); a = await ver(p); } L.ok('T-105w: com o servidor já bom, o botão abre a app', a.n >= 0 && !a.botao, a); await c.close(); s.srv.close(); })(),
  ...[false, true].map(async publicada => { const s = await site(), p = await pronto(s), c = p.context(), N = (await ver(p)).n; await p.close(); s.novo = publicada; s.off = true;
    for (const vez of [1, 2]) { const q = await c.newPage(), n = conta(q); await q.goto(s.url).catch(() => { }); let a = {}; for (let i = 0; i < 30 && !(a.n >= N); i++) { await dorme(1000); a = await ver(q); } await dorme(6000); a = await ver(q); L.ok(`sem rede${publicada ? ', com uma versão nova publicada' : ''} (${vez}.ª abertura): abre com a versão que já tem e com os registos, sem recargas`, a.n >= N && N > 15 && !a.botao && a.t.length > 30 && n.nav === 1, { N, a, nav: n.nav }); await q.close(); }
    await c.close(); s.srv.close(); }),
  ...['texto na caixa', 'folha com campos'].map(async caso => { const s = await site(), p = await pronto(s), n = conta(p), x = 'peito esquerdo às sete, por guardar';
    // o primeiro toque fecha a janela em que a app se pode atualizar sozinha: volta a abri-la, que é o caso mais apertado
    if (caso[0] === 't') await p.fill('#lgin', x); else { await p.evaluate(() => A.edit({ id: [...recs.values()].find(r => r.k === 'feed' && !r.x).id })); await p.waitForSelector('#sheet [name="note"]'); await p.fill('#sheet [name="note"]', x); }
    const campo = caso[0] === 't' ? '#lgin' : '#sheet [name="note"]'; n.nav = 0; s.novo = true; await p.evaluate(async () => { updWin = Date.now() + 1e6; const g = await navigator.serviceWorker.getRegistration(); await g.update(); });
    await p.waitForFunction(() => updPending, null, { timeout: 60000 }).catch(() => { }); const pend = await p.evaluate(() => updPending); await dorme(15000);
    L.ok(`${caso}: com uma versão nova pronta, a app não se recarrega e o texto fica`, pend && n.nav === 0 && await p.inputValue(campo).catch(() => '') === x, { pend, nav: n.nav });
    if (caso[0] === 't') await p.fill('#lgin', ''); else await p.evaluate(() => document.querySelector('#sheet [data-a="close"]').click()); for (let i = 0; i < 30 && !n.nav; i++) await dorme(1000); await dorme(6000); L.ok(`${caso}: acabado isso, atualiza-se uma vez`, n.nav === 1, n.nav); await p.context().close(); s.srv.close(); })]);
  await L.fim(b);
})();
