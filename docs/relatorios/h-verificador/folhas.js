'use strict'; /* Folhas e formulários: capturas e usos de um pai cansado. */
const L = require('./lib.js'), O = process.argv[2], fs = require('fs');
(async () => { const s = await L.serve(), b = await L.chromium.launch();
  const op = async (lang, w, font, theme, units) => { const p = await L.phone(b, s.url, { lang, w, font, theme, units }); await L.seed(p, L.days(20, await p.evaluate(() => Date.now()))); return p; };
  for (const [lang, w, f, th, u] of [['pt', 320, 200, 'day', 'm'], ['fr', 320, 200, 'day', 'i'], ['es', 390, 100, 'night', 'm'], ['pt-BR', 390, 200, 'day', 'm'], ['en', 320, 100, 'day', 'i']]) { const p = await op(lang, w, f, th, u), n = `${O}/folha-${lang}-${w}-${f}`;
    const S = { urg: () => A.urgent(), temp: () => A.q({ v: 'temp' }), aliment: () => A.q({ v: 'feed' }), fralda: () => A.q({ v: 'nappy' }), peito: () => A.new({ v: 'breast' }), bib: () => A.new({ v: 'bottle' }), resumo: () => A.summary({ v: 'per' }), cons: () => { closeSheet(); tab = 'hist'; hsub = 'week'; grP = 'c'; render(true); scrollTo(0, 0); } };
    for (const [k, fn] of Object.entries(S)) { try { await p.evaluate(fn => (0, eval)('(' + fn + ')()'), fn.toString()); } catch (e) { console.log(k, e.message.slice(0, 120)); } await p.waitForTimeout(500); await p.screenshot({ path: `${n}-${k}.png` }); if (k === 'peito') { await p.evaluate(() => A.save()); await p.waitForTimeout(300); await p.screenshot({ path: `${n}-peito-erro.png` }); } if (k === 'resumo') { await p.evaluate(() => { const s = document.querySelector('#sheet'); s.scrollTop = 420; }); await p.waitForTimeout(200); await p.screenshot({ path: `${n}-resumo2.png` }); } await p.evaluate(() => closeSheet()); await p.waitForTimeout(200); }
    console.log(lang, p.errs); await p.context().close(); }
  await b.close(); s.close(); })();
