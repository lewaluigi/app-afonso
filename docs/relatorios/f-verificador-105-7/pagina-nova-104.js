'use strict';
/* Verificador 105-7: em modo Android a página vem pela rede (105) e traz os ficheiros que a 104 não tinha; o app.js é novo e os outros são da 104.
   Nesta mistura a guarda do app.js deixa abrir. Uma toma continua a pedir confirmação? Compara-se com PARA=f85a561.
   Uso: VELHA=<web-beta da 104> PARA=<web-beta> node ... */
const L = require('../../../tests/assistente/salvar2/lib-ecras.js'), http = require('http'), fs = require('fs'), path = require('path');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' }, nova = process.env.PARA || path.join(L.RAIZ, 'web-beta'), velha = process.env.VELHA;
(async () => {
  const b = await L.chromium.launch({ args: ['--no-proxy-server'] });
  for (const frase of ['dei 5 ml de brufen agora', 'dei 2,5 ml de ben-u-ron às 9']) for (const modo of ['texto', 'conversa']) {
    const novos = f => ['index.html', 'app.js'].includes(f) || !fs.existsSync(path.join(velha, f)); const srv = http.createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; fs.readFile(path.join(novos(f) ? nova : velha, f), (e, x) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : x); }); }); await new Promise(k => srv.listen(0, '127.0.0.1', k)); const s = { url: `http://127.0.0.1:${srv.address().port}/` };
    const p = await L.telemovel(b, s, {}); await L.enche(p, 10); const n = () => p.evaluate(() => [...recs.values()].filter(r => r.k === 'med' && !r.x).length), n0 = await n();
    const e = await p.evaluate(([f, m]) => { try { m === 'conversa' ? lgTalk(f) : lgSubmit(f, false); } catch (e) { return e.message; } }, [frase, modo]); await p.waitForTimeout(900); const n1 = await n(), t = await p.evaluate(() => document.querySelector('#sheet').innerText.replace(/\s+/g, ' ').slice(0, 220));
    L.ok(`${frase} [${modo}]: aberta na ${await p.evaluate(() => APP_VER)}, nada gravado sem confirmação e há folha`, n1 === n0 && t.length > 20 && !p.errs.length, { n0, n1, e, t, er: p.errs }); await p.context().close(); srv.close();
  }
  await L.fim(b);
})();
