'use strict'; /* Casos extremos, só leitura do que aparece. */
const L = require('./lib.js'), H = 36e5, M = 6e4;
(async () => {
  const s = await L.serve(), b = await L.chromium.launch(), now = new Date('2026-12-23T15:00:00').getTime(), at = (d, h, m = 0) => new Date(2026, 11, 23 - d, h, m).getTime();
  const go = async (R, per = 7, o = {}, fn) => { const p = await L.phone(b, s.url, o); await L.seed(p, R); await p.evaluate(v => { tab = 'hist'; hsub = 'week'; grP = v; grOff = 0; render(true); }, per); const g = await L.read(p); const extra = fn ? await fn(p, g) : ''; if (p.errs.length) console.log('ERRO', p.errs); await p.context().close(); return [g, extra]; };
  const say = (t, x) => console.log('\n## ' + t + '\n' + (typeof x === 'string' ? x : JSON.stringify(x)));
  const ask = (p, q) => p.evaluate(q => { askState.ctx = null; openSheet(askSheetHtml()); askRun(q); const e = document.querySelector('#askout').cloneNode(true); e.querySelectorAll('.askq,.askint,.asksugg,svg').forEach(x => x.remove()); const t = e.textContent.replace(/[\u2060]/g, '').replace(/\s+/g, ' ').slice(0, 330); closeSheet(); return t; }, q);
  { const [g] = await go([]); say('sem registos', Object.keys(g)); }
  // ml com casas (onças escritas), somas de vírgula flutuante
  for (const units of ['m', 'i']) { const [g, e] = await go([1, 2, 3].map(i => ({ k: 'feed', m: 'bottle', ts: at(0, 6 + i), ml: 88.7 })).concat({ k: 'feed', m: 'bottle', ts: at(1, 8), ml: 0.1 + 118.3 }), 7, { units }, p => p.evaluate(() => { const T = q => emText((document.querySelector(q) || {}).textContent || ''); tab = 'home'; render(true); const a = T('.today4'); tab = 'hist'; hsub = 'day'; render(true); const d = T('.count'), l = [...document.querySelectorAll('.tl li')].map(x => x.textContent); return [a, d, l, unitText(emText(summaryText(repRange()))).split('\n').slice(0, 14)]; })); say('ml com casas ' + units, [g.ml, e]); }
  // intervalos: gráfico, assistente, Hoje
  { const R = []; for (let d = 3; d >= 0; d--) for (const h of [2, 7, 11, 14, 18, 22]) if (at(d, h) < now) R.push({ k: 'feed', m: 'breast', ts: at(d, h), end: at(d, h, 15), lm: 15, rm: 0 }); const [g, e] = await go(R, 1, {}, async p => [await ask(p, 'qual foi o maior intervalo entre refeições hoje'), await ask(p, 'intervalo médio entre refeições ontem'), await ask(p, 'intervalo entre mamadas nos últimos 7 dias'), await p.evaluate(() => { grOff = 1; render(true); return emText(document.querySelector('[data-gr=gap]').innerText); }), await p.evaluate(() => { grP = 7; grOff = 0; render(true); return emText(document.querySelector('[data-gr=gap] .grn').innerText + document.querySelector('[data-gr=gap] .grs').innerText); })]); say('intervalos', [g.gap.big, g.gap.sub, e]); }
  // temperaturas impossíveis vindas de fora, ml enorme, sono de 3 dias
  { const [g, e] = await go([{ k: 'temp', ts: at(0, 8), c: 375 }, { k: 'temp', ts: at(1, 8), c: 37.5 }, { k: 'feed', m: 'bottle', ts: at(1, 8), ml: 12000 }, { k: 'sleep', ts: at(5, 8), end: at(2, 9) }], 7, {}, p => p.evaluate(() => [document.querySelectorAll('[data-gr=temp] svg line').length, summaryText(repRange()).split('\n').slice(0, 7)])); say('impossíveis', [g.temp && [g.temp.big, g.temp.sub], g.sleep.rows, e]); }
  // peso impossível, curva, 24 meses
  { const [g, e] = await go([{ k: 'growth', ts: at(20, 9), kg: 5.1 }, { k: 'growth', ts: at(2, 9), kg: 5400 }], 7, {}, p => p.evaluate(() => { tab = 'health'; sub = 'growth'; render(true); return document.querySelector('#view').innerText.slice(0, 900); })); say('peso em gramas', e); }
  // muitos no mesmo dia; mudança da hora num só dia: a hora das barras contra as legendas
  { const p = await L.phone(b, s.url, { at: '2026-10-25T20:00:00' }), D = h => new Date(2026, 9, 25, h).getTime(); await L.seed(p, [3, 6, 12, 18].map(h => ({ k: 'feed', m: 'bottle', ts: D(h), ml: 100 }))); say('mudança da hora: x da barra (centro) e x da legenda', await p.evaluate(() => { tab = 'hist'; hsub = 'week'; grP = 1; render(true); const c = document.querySelector('[data-gr=ml] svg'); return [GR.ml.map(q => q.r + ' x=' + q.x.toFixed(1)), [...c.querySelectorAll('text')].filter(t => /h$/.test(t.textContent)).map(t => t.textContent + ' ' + t.getAttribute('x'))]; })); await p.context().close(); }
  // cocó na madrugada: sono com o cronómetro a correr
  { const [g] = await go([{ k: 'sleep', ts: at(0, 13), end: null, type: 'nap' }, { k: 'feed', m: 'breast', ts: now - 9e5, segs: [{ s: 'L', a: now - 9e5 }], end: null }], 1); say('a correr', g); }
  // leitor de ecrã
  { const [g] = await go(L.days(10, now), 7, { lang: 'en', units: 'i' }); say('aria', Object.entries(g).map(([k, v]) => k + ': ' + v.aria)); }
  await b.close(); s.close();
})();
