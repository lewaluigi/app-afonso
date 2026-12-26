'use strict';
/* Verificador 105-7: tentar criar um ciclo de recargas, um ecrã em branco ou uma recarga que apague texto depois de a app abrir.
   Uso: PARA=<web-beta> SO=<regex dos casos> node docs/relatorios/f-verificador-105-7/adversario.js
   A app instala-se, enche-se de registos e fecha-se. Depois um ficheiro (salvar.js) aparece velho uma vez, e a app tem de se recompor. */
const L = require('../../../tests/assistente/salvar2/lib-ecras.js'), http = require('http'), fs = require('fs'), path = require('path');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const nova = process.env.PARA || path.join(L.RAIZ, 'web-beta'), SO = new RegExp(process.env.SO || '.');
const dorme = ms => new Promise(k => setTimeout(k, ms));
// pag: atraso da página pedida pela recarga (não a que o halfUp pede); sw: mudança no sw.js novo; vigia: segundos a vigiar depois de abrir
const CASOS = {
  'sem sw, página 15 s': { semSW: 1, pag: 15e3, vigia: 105, abre: 60 },
  'sem sw, página 45 s': { semSW: 1, pag: 45e3, vigia: 105, abre: 120 },
  'sem sw, página 70 s': { semSW: 1, pag: 70e3, vigia: 20, abre: 200 },
  'http sem serviceWorker nem caches': { host: 1, semSW: 1, vigia: 20, abre: 30 },
  'http sem serviceWorker, página 15 s': { host: 1, semSW: 1, pag: 15e3, vigia: 20, abre: 60 },
  'sem sw, a rede cai na recarga': { semSW: 1, offNav: 1, abre: 20, erro: 1 },
  'com sw, sem mudança': { vigia: 105, abre: 30 },
  'com sw, a rede cai na recarga': { offNav: 1, vigia: 20, abre: 30 },
  'sw novo que nunca acaba de se instalar': { sw: x => x + "\nself.addEventListener('install',e=>e.waitUntil(new Promise(()=>{})));", vigia: 105, abre: 40 },
  'sw novo que fica sempre à espera': { sw: x => x.replace(/self\.skipWaiting\(\)/g, 'null'), vigia: 105, abre: 40 },
  'sw novo que demora 30 s a ativar-se': { sw: x => x + "\nself.addEventListener('activate',e=>e.waitUntil(new Promise(k=>setTimeout(k,30000))));", vigia: 20, abre: 150 },
  'sw novo que nunca se ativa': { sw: x => x + "\nself.addEventListener('activate',e=>e.waitUntil(new Promise(()=>{})));", vigia: 5, abre: 150, tolera: 1 },
  'rede lenta em tudo, 4 s por ficheiro': { tudo: 4e3, sw: x => x + '\n// outra', vigia: 20, abre: 90 },
  'apk, página 15 s': { apk: 1, pag: 15e3, vigia: 105, abre: 60 },
  'apk, página 45 s e sw novo': { apk: 1, pag: 45e3, sw: x => x + '\n// outra', vigia: 105, abre: 60 },
  'apk, a rede cai na recarga': { apk: 1, offNav: 1, vigia: 20, abre: 60 },
  'sessionStorage bloqueado': { ss: 1, vigia: 0, abre: 15, msg: 1 },
  'sessionStorage bloqueado, sem sw': { ss: 1, semSW: 1, vigia: 0, abre: 15, msg: 1 },
  'servidor sempre estragado': { sempre: 1, vigia: 0, abre: 60, msg: 1 },
  'servidor sempre estragado, sem sw': { sempre: 1, semSW: 1, vigia: 0, abre: 60, msg: 1 },
};
(async () => {
  const b = await L.chromium.launch({ args: ['--host-resolver-rules=MAP app.ensaio 127.0.0.1'] });
  const um = async ([nome, o]) => {
    const s = { off: 0, arma: 0, lenta: 0, uma: 0, log: [] };
    s.srv = http.createServer((q, r) => { const p0 = decodeURIComponent(q.url.split('?')[0]), p = p0 === '/' ? '/index.html' : p0, doHalf = p === '/index.html' && !/text\/html/.test(q.headers.accept || ''); // o fetch do halfUp não pede text/html; a navegação (mesmo pelo service worker) pede
      const nav = p === '/index.html' && !doHalf; if (s.arma && nav) s.log.push([((Date.now() - s.arma) / 1000).toFixed(1), q.url]);
      if (s.off) return q.socket.destroy(); if (s.offNav && nav && s.visto) return q.socket.destroy();
      let at = o.tudo && s.arma ? o.tudo : 0; if (o.pag && s.arma && nav && s.visto) at = o.pag; if (s.arma && (doHalf || o.host && nav)) s.visto = 1; // (sem caches a app não pede os ficheiros à parte: recarrega-se logo)
      if (o.semSW && p === '/sw.js') { r.writeHead(404); return r.end(); }
      setTimeout(() => fs.readFile(path.join(nova, p), (e, x) => { if (e) { r.writeHead(404); return r.end(); } if (p === '/sw.js' && s.arma && o.sw) x = o.sw(String(x)); if (p === '/salvar.js' && s.arma && (o.sempre || o.semSW && !s.uma++)) x = '/* velho */'; r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(x); }), at); });
    await new Promise(k => s.srv.listen(0, '127.0.0.1', k)); s.url = `http://${o.host ? 'app.ensaio' : '127.0.0.1'}:${s.srv.address().port}/`;
    const tel = o.host ? { sw: true } : { sw: true, ...(o.apk ? { apk: true, ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 7; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36' } : {}) };
    let p; if (o.host) { // o telemóvel comum só deixa passar 127.0.0.1: contexto próprio, sem mais nada
      const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', viewport: { width: 390, height: 844 }, hasTouch: true }); await c.route(u => !u.href.startsWith(s.url), r => r.abort()); await c.addInitScript(() => { if (localStorage.getItem('posto')) return; localStorage.setItem('posto', '1'); localStorage.setItem('btp:lang', '"pt"'); for (const [k, v] of [['me', 'Pai'], ['ver', 9999], ['hideInstall', true]]) localStorage.setItem('bt:' + k, JSON.stringify(v)); }); p = await c.newPage(); await p.goto(s.url); await L.pronto(p);
    } else p = await L.telemovel(b, s, tel);
    await L.enche(p, 20); if (!o.semSW) { await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(async () => (await caches.keys()).some(k => /105|104/.test(k)) && !!(await (await caches.open((await caches.keys()).find(k => /afonso/.test(k)))).match('salvar.js')), null, { timeout: 60000 }); }
    await p.waitForTimeout(1700); if (!o.semSW) { await p.reload(); await L.pronto(p); }
    const foto = q => q.evaluate(() => { try { return typeof APP_NET !== 'number' ? null : JSON.stringify([...recs.values()].filter(r => r.k !== 'settings').map(r => [r.id, r.k, r.ts, r.name || '', r.x || 0]).sort()); } catch (e) { return null; } });
    const antes = await foto(p), c = p.context(), nSW = await p.evaluate(() => [navigator.serviceWorker ? (navigator.serviceWorker.controller || {}).scriptURL || 'sem controlador' : 'não há', !!window.caches]);
    if (!o.semSW) await p.evaluate(async () => { for (const k of await caches.keys()) if (/^afonso/.test(k)) await (await caches.open(k)).put(new URL('salvar.js', location.href).href, new Response('/* velho */', { headers: { 'content-type': 'text/javascript' } })); });
    await p.close(); await dorme(500);
    if (o.ss) await c.addInitScript(() => Object.defineProperty(window, 'sessionStorage', { get() { throw new DOMException('bloqueado', 'SecurityError'); } }));
    // o que há para ler, medido dentro da página (o evaluate do Playwright espera pelas recargas e por isso não serve para medir)
    let vazio = 0, v0 = Date.now(), aberta = 0, tx = '', linha = [], botao = false;
    await c.addInitScript(() => { const f = () => { const v = document.querySelector('#view'), b = document.body; console.log('MEDE' + JSON.stringify({ t: (b ? b.innerText : '').trim().slice(0, 50).replace(/\n/g, ' '), b: !!document.querySelector('#half button'), ok: !!v && v.innerText.trim().length > 40 })); }; setInterval(f, 100); });
    s.arma = Date.now(); s.offNav = o.offNav; const q = await c.newPage(), er = [], ped = []; q.on('pageerror', e => er.push(e.message.slice(0, 90))); const t0 = Date.now(), seg = () => +((Date.now() - t0) / 1000).toFixed(1); q.on('console', m => { const x = m.text(); if (!x.startsWith('MEDE')) return; const a = JSON.parse(x.slice(4)), t = Date.now(); if (a.t) { if (!aberta) vazio = Math.max(vazio, t - v0); v0 = t; } if (a.t !== tx && !aberta) { tx = a.t; linha.push([seg(), a.t]); } if (a.b) botao = true; if (a.ok && !aberta) aberta = seg(); }); const cd = await c.newCDPSession(q); await cd.send('Page.enable'); cd.on('Page.frameRequestedNavigation', x => ped.push([seg(), x.reason])); let docs = 0; cd.on('Page.frameNavigated', x => { if (!x.frame.parentId) { docs++; ped.push([seg(), 'chegou ' + (x.frame.unreachableUrl ? 'página de erro' : '')]); } });
    q.goto(s.url).catch(() => { });
    const lim = (o.abre || 40) * 1e3; v0 = Date.now(); let foto1 = 0;
    while (Date.now() - t0 < lim && !aberta && !(o.msg && botao)) { if (!foto1 && process.env.FOTOS && Date.now() - t0 > 6500) { foto1 = 1; cd.send('Page.captureScreenshot').then(x => fs.writeFileSync(path.join(process.env.FOTOS, nome.replace(/\W+/g, '-') + '.png'), Buffer.from(x.data, 'base64'))).catch(() => { }); } await dorme(100); } if (!aberta) vazio = Math.max(vazio, Date.now() - v0);
    const nPed = ped.filter(x => x[1] === 'reload').length; const d = { sw: nSW, aberta, recargas: nPed, docs, vazio, ecra: linha, ped, servidor: s.log, er: er.slice(0, 3) };
    if (o.msg) { await dorme(12e3); const n2 = ped.filter(x => x[1] === 'reload').length; L.ok(`${nome}: diz o que se passa, com botão, e não entra em ciclo`, botao && n2 === nPed && n2 <= 3, { ...d, n2 }); if (o.sempre) o.sempre = 0; if (o.semSW) s.uma = 1; for (let i = 0; i < 1; i++) { await q.click('#half button').catch(() => { }); await dorme(9e3); } const f = await foto(q); if (o.ss) console.log(`  (${nome}: depois do botão, aberta com os mesmos registos: ${f === antes}; ecrã: ${(await q.evaluate(() => document.body.innerText.trim().slice(0, 60)).catch(e => e.message))})`); else L.ok(`${nome}: com o servidor bom, o botão abre a app com os mesmos registos`, f === antes, d); }
    else if (o.erro) { s.offNav = 0; const e1 = tx; await q.goto(s.url).catch(() => { }); await dorme(4000); L.ok(`${nome}: com rede outra vez a app abre com os mesmos registos`, await foto(q) === antes, { ...d, e1 }); console.log('  ', nome, JSON.stringify(d)); }
    else { L.ok(`${nome}: abre sozinha, sem ficar em branco mais de 5 s`, !!aberta && vazio < 5000, d); console.log('  ', nome, JSON.stringify(d));
      if (aberta) { await L.pronto(q); L.ok(`${nome}: os mesmos registos, sem perder nem duplicar`, await foto(q) === antes);
        const cx = await q.$('#lgin'); if (cx) await q.fill('#lgin', 'texto a meio de escrever'); await q.evaluate(() => { window.__viva = 1; }); const a0 = ped.length; await dorme(o.vigia * 1e3); const z = await q.evaluate(() => [window.__viva, (document.querySelector('#lgin') || {}).value]).catch(e => [e.message]); L.ok(`${nome}: ${o.vigia} s depois de abrir, nenhuma recarga e o texto está lá`, z[0] === 1 && z[1] === 'texto a meio de escrever' && ped.slice(a0).every(x => x[1] !== 'reload'), [z, ped.slice(a0)]); } }
    await Promise.race([c.close(), dorme(5000)]); s.srv.close(); s.srv.closeAllConnections();
  };
  const fila = Object.entries(CASOS).filter(([n]) => SO.test(n)); await Promise.all(Array.from({ length: +process.env.JUNTOS || 4 }, async () => { for (let x; x = fila.shift();) await um(x).catch(e => L.ok(x[0] + ': o ensaio correu', false, e.message.slice(0, 400))); }));
  await L.fim(b);
})();
