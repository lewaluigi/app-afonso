'use strict';
/* T-105y: os textos do guia preparam-se quando são pedidos, e não todos ao abrir a app; têm de ficar iguais aos preparados de uma vez,
   em cada língua, com medidas métricas e imperiais e em vários países.
   node tests/assistente/guia-textos.test.js [endereço da app] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), D = path.join(__dirname, '../../web-beta');
(async () => {
  const srv = http.createServer((q, r) => { const f = q.url.split('?')[0].slice(1) || 'index.html'; fs.readFile(path.join(D, f), (e, x) => {
    if (e) { r.writeHead(404); return r.end(); }
    if (f === 'kb.js') x = String(x).replace("  if (typeof emText === 'function')", "  window.__cru = KB.map(e => [e.id, e.b.slice()]);\n  if (typeof emText === 'function')"); // (os textos como estão no ficheiro, antes de preparar)
    r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream' }); r.end(x); }); }); await new Promise(k => srv.listen(0, '127.0.0.1', k));
  const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(); let ok = 0, all = 0; const t = (n, v, x) => { all++; if (v) ok++; else console.log(`✗ ${n} · ${JSON.stringify(x)}`); }, vistos = new Set();
  await Promise.all([['pt', 'PT'], ['pt-BR', 'BR'], ['en', 'US'], ['en', 'GB'], ['es', 'ES'], ['fr', 'FR']].map(async ([lang, country]) => { for (const units of ['m', 'i']) {
    const c = await b.newContext({ locale: 'pt-PT', serviceWorkers: 'block' }), p = await c.newPage(); await c.addInitScript(o => { for (const [k, v] of Object.entries(o)) localStorage.setItem('bt:' + k, JSON.stringify(v)); }, { me: 'Mãe', ver: 9999, lang, country, units }); await p.goto(url); await p.waitForFunction(() => typeof recs !== 'undefined');
    const r = await p.evaluate(() => { const um = __cru.map(([id, L]) => [id, L.map(x => emText(unitStatic(x)))]), dois = KB.map(e => [e.id, e.b]), tres = KB.map(e => [e.id, e.b]); return { n: um.length, mal: um.filter((x, i) => JSON.stringify(x) !== JSON.stringify(dois[i])).map(x => x[0]), outra: JSON.stringify(dois) === JSON.stringify(tres), lang: LANG, imp: IMPERIAL, pais: countryCode(), txt: JSON.stringify(um) }; });
    vistos.add(r.txt); t(`${lang} ${country} ${units}: os textos são os mesmos, também à segunda vez`, r.n >= 40 && !r.mal.length && r.imp === (units === 'i') && r.outra && r.lang === lang, { ...r, txt: 0 }); await c.close(); } }));
  t('as línguas, os países e as medidas dão mesmo textos diferentes', vistos.size >= 10, vistos.size); await b.close(); srv.close(); console.log(`Textos do guia: ${ok}/${all}`); process.exit(ok === all ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
