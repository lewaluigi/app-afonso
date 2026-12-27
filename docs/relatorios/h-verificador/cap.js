'use strict';
/* Capturas: node cap.js <pasta de saída> <lingua,...> <largura> <letra%> <tema> <unidades> */
const L = require('./lib.js'), fs = require('fs'); const [OUT, LG = 'pt', W = '390', F = '100', TH = 'day', U = 'm'] = process.argv.slice(2);
(async () => {
  const s = await L.serve(), b = await L.chromium.launch(); fs.mkdirSync(OUT, { recursive: true });
  for (const lang of LG.split(',')) {
    const p = await L.phone(b, s.url, { lang, w: +W, h: 844, font: +F, theme: TH, units: U }); const now = await p.evaluate(() => Date.now()); await L.seed(p, [...L.days(40, now), { k: 'appt', id: 'a-cons', cat: 'visit', title: 'Consulta', done: 1, date: now - 20 * 864e5 }, { k: 'stash', ts: now - 864e5, ml: 100, loc: 'fridge' }]);
    const V = {
      home: () => { tab = 'home'; }, dia: () => { tab = 'hist'; hsub = 'day'; }, relogio: () => { hsub = 'clock'; }, g1: () => { hsub = 'week'; grP = 1; }, g7: () => { grP = 7; }, g30: () => { grP = 30; }, gc: () => { grP = 'c'; }, saude: () => { tab = 'health'; sub = 'log'; }, peso: () => { sub = 'growth'; }, consultas: () => { sub = 'appts'; }, marcos: () => { sub = 'miles'; }, mais: () => { tab = 'more'; msub = ''; } };
    for (const [k, f] of Object.entries(V)) {
      await p.evaluate(f => { (0, eval)('(' + f + ')()'); render(true); scrollTo(0, 0); }, f.toString()); await p.waitForTimeout(150);
      const o = await p.evaluate(() => { const W = document.documentElement.clientWidth, r = []; for (const e of document.querySelectorAll('body *')) { if (!e.offsetParent && !(e instanceof SVGElement)) continue; const q = e.getBoundingClientRect(); if (q.width && q.right > W + 1 && !e.closest('.grx,.chips,.scroll')) r.push(e.tagName + '.' + (e.getAttribute('class') || '') + ' ' + Math.round(q.right)); if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && /hidden|clip/.test(getComputedStyle(e).overflowX) && e.textContent.trim() && !e.matches('body,html')) r.push('cortado ' + e.tagName + '.' + e.className + ' «' + e.textContent.trim().slice(0, 40) + '»'); } return [...new Set(r)].slice(0, 6); }); if (o.length) console.log(lang, W, F, k, o.join(' ; '));
      await p.screenshot({ path: `${OUT}/${lang}-${W}-${F}-${TH}-${U}-${k}.png`, fullPage: true });
    }
    for (const [k, f] of Object.entries({ resumo: () => { closeSheet(); tab = 'hist'; hsub = 'week'; render(true); A.summary({ v: 'per' }); }, urgente: () => { closeSheet(); document.querySelector('[data-a=urgent]') ? A.urgent({}) : 0; }, temp: () => { closeSheet(); A.temp ? A.temp({}) : 0; }, peito: () => { closeSheet(); A.log ? A.log({ v: 'breast' }) : 0; } })) { try { await p.evaluate(f => (0, eval)('(' + f + ')()'), f.toString()); await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/${lang}-${W}-${F}-${TH}-${U}-f-${k}.png` }); } catch (e) { console.log(k, e.message.slice(0, 200)); } }
    if (p.errs.length) console.log(lang, p.errs); await p.context().close();
  }
  await b.close(); s.close();
})();
