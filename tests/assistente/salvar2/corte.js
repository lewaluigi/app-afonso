'use strict';
/* L5 do verificador da 103: a app recompõe-se de uma atualização a meio e a rede cai exatamente durante isso, em quatro pontos, ou o servidor responde mal.
   Nunca pode ficar em branco: ou os registos estão no ecrã, ou a mensagem o diz, e com rede volta tudo.
   Uso: node tests/assistente/salvar2/corte.js   PARA=<pasta da app> */
const L = require('./lib-ecras.js'), http = require('http'), fs = require('fs'), path = require('path');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const velha = process.env.LIVE && fs.existsSync(path.join(process.env.LIVE, 'v102/web')) ? path.join(process.env.LIVE, 'v102/web') : (() => { const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'v102-')); require('child_process').execSync(`git archive 81bf9bf web | tar -x -C "${d}"`, { cwd: path.join(__dirname, '../../..') }); return path.join(d, 'web'); })();
const nova = process.env.PARA || path.join(L.RAIZ, 'web-beta');
(async () => {
  const b = await L.chromium.launch();
  for (const modo of ['cai no primeiro pedido', 'cai depois da página', 'só app.js falha uma vez', 'cai depois de tudo, antes de recarregar', 'um 404 no lugar de um ficheiro', 'o servidor ainda dá a página velha']) {
    const s = { dir: velha, off: false, uma: false, arma: false, antes: 0, depois: 0, usou: false };
    s.srv = http.createServer((q, r) => { if (s.off) return q.socket.destroy(); let p = decodeURIComponent(q.url.split('?')[0]); if (s.uma && p === '/app.js') { s.uma = false; return q.socket.destroy(); } if (s.nao && p === '/salvar.js') { r.writeHead(404); return r.end('nao'); } if (p === '/') p = '/index.html'; const dir = s.pagVelha && p === '/index.html' ? velha : s.dir; setTimeout(() => fs.readFile(path.join(dir, p), (e, x) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); r.end(x); }), 150 * (0.5 + Math.random())); }); await new Promise(k => s.srv.listen(0, '127.0.0.1', k)); s.url = `http://127.0.0.1:${s.srv.address().port}/`;
    const p = await L.telemovel(b, s, { sw: true }); await L.enche(p, 20); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1700); await p.goto(s.url + '?a=feed'); await p.waitForTimeout(2000); const N = await p.evaluate(() => [...recs.values()].filter(r => r.u > 0).length), c = p.context(); await p.close(); s.dir = nova;
    // os pedidos com que a app se recompõe (e só esses) avisam o servidor antes e depois
    const cai = () => { s.off = true; s.usou = true; s.arma = false; };
    await c.exposeFunction('__antes', u => { if (!s.arma) return; s.antes++; if (modo === 'cai no primeiro pedido') cai(); if (modo[0] === 'u') s.nao = s.usou = true; if (modo[0] === 'o') s.pagVelha = s.usou = true; if (modo[0] === 's' && s.antes === 1) { s.uma = true; s.usou = true; } });
    await c.exposeFunction('__depois', u => { if (!s.arma) return; s.depois++; if (modo === 'cai depois da página' && s.depois === 1) cai(); if (/^cai depois de tudo/.test(modo) && s.depois > 1 && s.depois === s.antes) cai(); });
    await c.addInitScript(() => { const f = window.fetch.bind(window); window.fetch = async (u, o) => { if (!o || o.cache !== 'no-store' && o.method !== 'HEAD' || !/^http:\/\/127|^salvar/.test(String(u))) return f(u, o); await window.__antes(String(u)); const r = await f(u, o); await r.clone().text(); await window.__depois(String(u)); return r; }; });
    let q = await c.newPage(); await q.goto(s.url); await q.waitForTimeout(700); await q.close(); await new Promise(k => setTimeout(k, 400)); s.arma = true;
    const ve = async nome => { const q = await c.newPage(), er = []; q.on('pageerror', e => er.push(e.message)); const g = await q.goto(s.url).then(() => 'abriu', e => e.message.split('\n')[0]); // ler a página: se ela recarregar nesse instante, ou não responder em 5 s, lê-se outra vez (até 6 vezes)
      const le = async f => { let e; for (let i = 0; i < 6; i++) { try { return await Promise.race([q.evaluate(f), new Promise((_, no) => setTimeout(no, 5000, new Error('a página não respondeu')))]); } catch (x) { e = x; await q.waitForTimeout(1500); } } throw e; };
      const acabou = () => le(() => !!document.querySelector('#half button') || !document.querySelector('#half') && typeof recs !== 'undefined' && !!document.querySelector('#view').textContent.trim()).catch(() => false);
      // pelo menos 8 s, e depois até a app acabar de se recompor (recarrega até 3 vezes; com a máquina cheia a última passa dos 8 s). No fim dos 40 s vale o que estiver no ecrã
      const calma = async () => { const t = Date.now(); await q.waitForTimeout(8000); for (let certo = 0; certo < 3 && Date.now() - t < 40000;) { certo = await acabou() ? certo + 1 : 0; await q.waitForTimeout(500); } };
      await calma(); if (nome === 'com rede de novo' && await le(() => !!document.querySelector('#half button'))) { await q.click('#half button').catch(() => { }); await calma(); }
      const a = await le(() => ({ v: typeof APP_VER === 'number' ? APP_VER : 0, n: (() => { try { return [...recs.values()].filter(r => r.u > 0).length; } catch (e) { return -1; } })(), t: document.body.innerText.trim().slice(0, 60) })).catch(e => ({ t: e.message.slice(0, 80) })); L.ok(`${modo} · ${nome}: registos no ecrã${/rede/.test(nome) ? '' : ' ou mensagem'}`, a.n >= N && a.t.length > 20 || !/rede/.test(nome) && /ficou a meio/.test(a.t || ''), [g, a, er.slice(0, 3)]); await q.close(); };
    await ve('1.ª abertura'); await ve('2.ª abertura'); L.ok(`${modo}: o corte aconteceu mesmo nesse ponto`, s.usou, [s.antes, s.depois]); s.off = s.nao = s.pagVelha = false; s.arma = false; await ve('com rede de novo'); await c.close(); s.srv.close();
  }
  await L.fim(b);
})();
