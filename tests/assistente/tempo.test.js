'use strict';
/* Tempo de resposta num telemóvel médio simulado (processador 4 vezes mais lento): da pergunta ao ecrã, abaixo de 100 ms.
   Uso: node tests/assistente/tempo.test.js [url] */
const { chromium } = require('playwright'); const { demo } = require('./demo.js');
const url = process.argv[2] || 'http://127.0.0.1:8767/';
const QS = ['quando mamou?', 'quantas fraldas hoje?', 'quanto dormiu esta noite', 'está a dormir mais?', 'hoje vs ontem fraldas', 'quando é a próxima mamada', 'é normal dormir tanto?', 'o que fazer com as cólicas', 'como partilho com o outro telemóvel', 'quantos ml bebeu hoje', 'qnd foi o ultimo coco', 'cocó', 'quantas fraldas na semana', 'o que aconteceu esta noite', 'my granddaughter is three months old and is she sleeping more and more at night'];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage();
  await p.addInitScript(() => { if (location.protocol !== 'http:' || sessionStorage.getItem('s')) return; localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '9999'); sessionStorage.setItem('s', 1); });
  await p.goto(url); if (!await p.evaluate(() => typeof askRun === 'function')) for (const f of ['nlu.js', 'askdata.js', 'answer.js']) await p.addScriptTag({ url: new URL(f, url).href });
  const dm = demo(122, Date.now());
  await p.evaluate(([recs, settings]) => { setS(settings, true); for (const r of recs) put({ ...r }, true); Object.assign(A, ASK_ACTIONS); openSheet('<div id="askout"></div>'); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds }]);
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const first = await p.evaluate(q => { const t = performance.now(); askRun(q); return performance.now() - t; }, QS[0]);
  const ts = []; for (let i = 0; i < 3; i++) for (const q of QS) ts.push(await p.evaluate(q => { askState.ctx = null; const t = performance.now(); askRun(q); return performance.now() - t; }, q));
  ts.sort((a, b) => a - b); const med = ts[ts.length >> 1], max = ts[ts.length - 1];
  console.log(`processador 4x mais lento · primeira pergunta (constrói o vocabulário): ${first.toFixed(0)} ms · mediana ${med.toFixed(0)} ms · máximo ${max.toFixed(0)} ms`);
  await b.close(); process.exit(max < 100 && first < 250 ? 0 : 1);
})();
