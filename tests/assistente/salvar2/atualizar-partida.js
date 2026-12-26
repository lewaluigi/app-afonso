'use strict';
/* App instalada na 102 e aberta uma vez por «?code=…» (volta do Google) ou por um atalho: o service worker da 102 pode servir
   a página velha com os ficheiros novos. A app tem de se recompor sozinha, com os registos, ou dizer o que se passa.
   T-106r: também quando o app.js e a página ainda são os da 102 e só alguns ficheiros são novos (com a rede lenta, 400 ms por
   pedido, acontecia mais de metade das vezes: ecrã vazio até reabrir). Espera-se pelo ecrã até 40 s e mede-se quanto tempo esteve vazio.
   Uso: node tests/assistente/salvar2/atualizar-partida.js   PARA=<pasta da app>   LENTA=<ms por pedido, só essa volta> */
const L = require('./lib-ecras.js'), http = require('http'), fs = require('fs'), path = require('path');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const velha = process.env.LIVE && fs.existsSync(path.join(process.env.LIVE, 'v102/web')) ? path.join(process.env.LIVE, 'v102/web') : (() => { const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'v102-')); require('child_process').execSync(`git archive 81bf9bf web | tar -x -C "${d}"`, { cwd: path.join(__dirname, '../../..') }); return path.join(d, 'web'); })();
const nova = process.env.PARA || path.join(L.RAIZ, 'web-beta');
(async () => {
  const b = await L.chromium.launch();
  // o mesmo texto nos dois ficheiros: qualquer um deles pode ser o novo
  const corpo = f => (/async function halfUp\(\) \{[\s\S]*?\n\}\n/.exec(fs.readFileSync(path.join(nova, f), 'utf8')) || [f])[0]; L.ok('T-106r: a recomposição é a mesma em app.js e i18n.js', corpo('app.js') === corpo('i18n.js') && corpo('app.js').length > 500);
  // (not covered, and said in docs/relatorios/h-design.md, version 106: app.js and i18n.js both old with others new; i18n.js is the first file the page asks for)
  // tarde: files that do not arrive in the short visit after the update, so the phone keeps the old ones with the other new ones
  const voltas = process.env.LENTA ? [[+process.env.LENTA]] : [[150], [400], [100, /\/app\.js$/], [100, /\/(i18n|ledger|askdata)\.js$/]];
  for (const [lenta, tarde] of voltas) for (const antes of ['?code=abc', '?a=feed']) for (const semRede of [false, true]) {
    const s = { dir: velha, off: false, tarde: null }; s.srv = http.createServer((q, r) => { if (s.off) return q.socket.destroy(); let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const dir = s.dir; setTimeout(() => fs.readFile(path.join(dir, p), (e, x) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); r.end(x); }), s.tarde && s.tarde.test(p) ? 1e4 : lenta * (0.5 + Math.random())); }); await new Promise(k => s.srv.listen(0, '127.0.0.1', k)); s.url = `http://127.0.0.1:${s.srv.address().port}/`;
    const p = await L.telemovel(b, s, { sw: true }); await L.enche(p, 20); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1700); await p.goto(s.url + antes); await p.waitForTimeout(2000); const N = await p.evaluate(() => [...recs.values()].filter(r => r.u > 0).length), c = p.context(); await p.close(); s.dir = nova; s.tarde = tarde;
    let q = await c.newPage(); await q.goto(s.url); await q.waitForTimeout(700); await q.close(); await new Promise(k => setTimeout(k, 400)); s.tarde = null; s.off = semRede;
    q = await c.newPage(); const er = []; q.on('pageerror', e => er.push(e.message)); await q.goto(s.url).catch(() => { });
    const st = () => q.evaluate(() => ({ v: typeof APP_VER === 'number' ? APP_VER : 0, n: (() => { try { return [...recs.values()].filter(r => r.u > 0).length; } catch (e) { return -1; } })(), t: document.body.innerText.trim().slice(0, 160) })).catch(e => ({ t: '' }));
    // until the records are on the screen (or what happened is said), and for how long there was nothing to read
    const espera = async diz => { const t0 = Date.now(); let a, vazio = 0, v0 = t0; for (;;) { a = await st(); const t = Date.now(); if (a.t.length > 40) v0 = t; else vazio = Math.max(vazio, t - v0); if (a.n >= N && a.t.length > 60 || diz && /ficou a meio/.test(a.t) || t - t0 > 40000) return { ...a, vazio, ms: t - t0 }; await q.waitForTimeout(200); } };
    const nome = `${antes}, ${lenta} ms${tarde ? ', ficam velhos ' + tarde.source.replace(/[\\/$]/g, '') : ''}`; let a = await espera(semRede);
    if (!semRede) { L.ok(`T-106r ${nome}: na abertura a seguir à atualização os registos estão no ecrã`, a.n >= N && a.t.length > 60, [a, er]); L.ok(`T-106r ${nome}: o ecrã nunca fica vazio mais de 5 s`, a.vazio < 5000, a); }
    else { L.ok(`T-106r ${nome}, sem rede: ou abre com os registos ou diz que a atualização ficou a meio, nunca em branco`, a.n >= N && a.t.length > 60 || /atualização da app ficou a meio/.test(a.t), [a, er]); s.off = false; if (await q.$('#half button')) await q.click('#half button').catch(() => { }); else await q.reload().catch(() => { }); a = await espera(false); L.ok(`T-106r ${nome}: com rede outra vez, os registos voltam todos ao ecrã`, a.n >= N && a.t.length > 60 && a.vazio < 5000, [a, er]); }
    await c.close(); s.srv.close();
  }
  // T-104q: app.js alone (i18n.js still the old one, without its own guard) sees each new file that did not come, and mends itself
  for (const falta of ['salvar', 'periodos']) {
    let vez = 0; const srv = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f === '/') f = '/index.html'; if (f === '/sw.js') { r.writeHead(404); return r.end(); }
      fs.readFile(path.join(nova, f), (e, x) => { if (e) { r.writeHead(404); return r.end(); } if (f === `/${falta}.js` && !vez++) x = '/* the old version had no such file */'; if (f === '/i18n.js') x = String(x).replace(/addEventListener\('load', \(\) => \{ const v = document\.querySelector\('#view'\);[^\n]*/, ''); r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(x); }); });
    await new Promise(k => srv.listen(0, '127.0.0.1', k)); const c = await b.newContext({ locale: 'pt-PT' }), p = await c.newPage(), er = []; p.on('pageerror', e => er.push(e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForTimeout(3500);
    L.ok(`T-104q: sem ${falta}.js na primeira vez, o app.js dá por isso e volta a carregar`, vez >= 2 && er.some(x => /half an update/.test(x)) && await p.evaluate(() => typeof APP_VER === 'number' && typeof put === 'function' && document.querySelector('#view').innerText.trim().length > 40), { vez, er }); await c.close(); srv.close();
  }
  // T-104z: com a rede lenta há sempre o que ler, na língua da app, e a frase sai quando o ecrã chega (o ecrã esteve 5,7 s vazio no GitHub, 51612416298)
  for (const [lang, w] of [['pt', /^A abrir… Os registos estão guardados neste telemóvel\.$/], ['pt-BR', /^Abrindo… Os registros/], ['en', /^Opening… Your entries/], ['es', /^Abriendo… Los registros/], ['fr', /^Ouverture… Les notes/]]) {
    const srv = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f === '/') f = '/index.html'; if (f === '/sw.js') { r.writeHead(404); return r.end(); } setTimeout(() => fs.readFile(path.join(nova, f), (e, x) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : x); }), /\.js$/.test(f) && f !== '/i18n.js' ? 3500 : 0); });
    await new Promise(k => srv.listen(0, '127.0.0.1', k)); const c = await b.newContext({ locale: 'pt-PT' }), p = await c.newPage(); await p.addInitScript(l => { localStorage.setItem('btp:lang', JSON.stringify(l)); localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '9999'); }, lang);
    const ir = p.goto(`http://127.0.0.1:${srv.address().port}/`).catch(() => { }); await p.waitForTimeout(2500); const cedo = (await p.evaluate(() => document.body.innerText.trim()).catch(e => String(e))); await ir; await p.waitForFunction(() => document.querySelector('#view').innerText.trim().length > 20, null, { timeout: 20000 }).catch(() => { }); const o = await p.evaluate(() => { const e = document.querySelector('#opening'); return { ha: !!e, visivel: !!e && e.getClientRects().length > 0, ecra: document.querySelector('#view').innerText.trim().length }; });
    L.ok(`T-104z (${lang}): com a rede lenta, uma frase em vez de um ecrã vazio, e sai quando a app abre`, w.test(cedo) && o.ha && !o.visivel && o.ecra > 20, [cedo.slice(0, 120), o]); await c.close(); srv.close();
  }
  await L.fim(b);
})();
