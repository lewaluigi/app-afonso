'use strict';
/* Capturas antes e depois da 106, a 390 px e deviceScaleFactor 2, só com dados inventados.
   Uso: APP=<pasta web-beta> node docs/relatorios/h-capturas.js <passo> <antes|depois> */
const L = require('../../tests/assistente/desenho/lib.js'), { phone, seed, days, path } = L;
const [step, when] = process.argv.slice(2), NOW = '2026-12-23T15:00:00', NOITE = '2026-12-23T03:10:00';
const home = p => p.evaluate(() => { document.body.classList.remove('open'); tab = 'home'; render(true); });
const go = (p, t, h, s) => p.evaluate(([t, h, s]) => { document.body.classList.remove('open'); tab = t; if (h) hsub = h; if (s) sub = s; render(true); scrollTo(0, 0); }, [t, h, s]);
const card = (p, id) => p.evaluate(id => { const e = document.querySelector(`[data-gr="${id}"]`) || document.querySelector(id); if (e) { e.scrollIntoView({ block: 'start' }); scrollBy(0, -80); } }, id);
const hoje2 = async p => { await home(p); await p.evaluate(() => { document.querySelector('.h2day').scrollIntoView(); scrollBy(0, -90); }); };
const S = {
  aviso: [['claro-pt', { font: 200 }, async p => { await home(p); await p.evaluate(() => A.repbottle({})); }], ['claro-fr', { font: 200, size: 'xl', lang: 'fr' }, async p => { await home(p); await p.evaluate(() => A.repbottle({})); }],
    ['escuro-pt', { theme: 'night' }, async p => { await home(p); await p.evaluate(() => { A.repbottle({}); A.q({ v: 'temp' }); }); }], ['madrugada-pt', { theme: 'dawn' }, async p => { await home(p); await p.evaluate(() => { A.repbottle({}); A.q({ v: 'temp' }); }); }]],
  cores: [['claro-pt', {}, async p => { await p.evaluate(() => put({ id: 'mamarrrrrrrr', k: 'feed', m: 'breast', ts: Date.now() - 9e5, segs: [{ s: 'L', a: Date.now() - 9e5 }], end: null })); await home(p); }], ['escuro-pt', { theme: 'night' }, async p => { await go(p, 'hist', 'week'); await card(p, 'nappy'); }, 8],
    ['maisescuro-es', { theme: 'dim', lang: 'es' }, async p => { await go(p, 'health', '', 'growth'); }], ['madrugada-fr', { theme: 'dawn', lang: 'fr' }, async p => { await home(p); await p.evaluate(() => A.q({ v: 'nappy' })); }]],
  linha: [['claro-pt', { font: 200 }, async p => { await go(p, 'health', '', 'log'); await p.evaluate(() => scrollTo(0, 1500)); }], ['claro-fr', { size: 'xl', lang: 'fr' }, async p => { await p.evaluate(() => put({ id: 'mamarrrrrrrr', k: 'feed', m: 'breast', ts: Date.now() - 46e5, segs: [{ s: 'L', a: Date.now() - 46e5 }], end: null })); await home(p); await p.evaluate(() => scrollTo(0, 190)); }],
    ['escuro-en', { theme: 'night', lang: 'en' }, async p => { await p.evaluate(() => { editSheet({ id: 'n', k: 'growth', ts: Date.now() }, true); A.save(); }); }], ['claro-pt-medicacao', { size: 'l' }, async p => { await p.evaluate(() => { tab = 'more'; msub = 'reminders'; msub = 'all'; render(true); document.querySelector('.medrow').scrollIntoView({ block: 'center' }); }); }]],
  graficos: [['claro-pt', {}, async p => { await go(p, 'hist', 'day'); await p.evaluate(() => { viewDay = addDays(viewDay, -1); render(true); }); }], ['escuro-fr', { theme: 'night', lang: 'fr' }, async p => { await go(p, 'hist', 'clock'); await p.evaluate(() => { viewDay = addDays(viewDay, -1); render(true); }); }],
    ['claro-en-semana', { lang: 'en' }, async p => { await go(p, 'hist', 'week'); }], ['madrugada-pt-vazio', { theme: 'dawn' }, async p => { await p.evaluate(() => { recs.clear(); cache = {}; }); await go(p, 'hist', 'week'); }]],
  periodo: [['claro-pt', {}, async p => { await go(p, 'hist', 'week'); await p.evaluate(() => { if (typeof EXTRA_ACTIONS.grp === 'function') { EXTRA_ACTIONS.grp({ v: '30' }); EXTRA_ACTIONS.grp({ v: 'c' }); } }); }, 60, () => [{ id: 'consultaxxxx', k: 'appt', cat: 'visit', title: 'Consulta dos 2 meses', done: true, date: new Date(2026, 10, 14, 10).getTime() }]], ['escuro-es-sem-consulta', { theme: 'night', lang: 'es' }, async p => { await go(p, 'hist', 'week'); await p.evaluate(() => { EXTRA_ACTIONS.grp({ v: 'c' }); }); }],
    ['madrugada-pt', { theme: 'dawn' }, async p => { await go(p, 'hist', 'week'); await p.evaluate(() => EXTRA_ACTIONS.grp({ v: '14' })); }], ['claro-fr-pdf', { lang: 'fr' }, async p => { await go(p, 'hist', 'week'); await p.evaluate(() => { document.querySelector('.reps').scrollIntoView(); scrollBy(0, -90); }); }]],
  febre: [['claro-pt', {}, async p => { await go(p, 'hist', 'week'); await card(p, 'temp'); }], ['escuro-en', { theme: 'night', lang: 'en', units: 'i' }, async p => { await go(p, 'hist', 'week'); await card(p, 'temp'); }],
    ['madrugada-pt', { theme: 'dawn' }, async p => { await go(p, 'hist', 'week'); await card(p, 'gap'); }], ['claro-es-200', { lang: 'es', font: 200 }, async p => { await go(p, 'hist', 'week'); await card(p, 'temp'); }]],
  crescimento: [['claro-pt-9-meses', { set: { dob: '2026-03-20', bw: 3.2 } }, async p => { await go(p, 'health', '', 'growth'); }, 0, () => MED], ['escuro-fr-9-meses', { theme: 'night', lang: 'fr', set: { dob: '2026-03-20', bw: 3.2 } }, async p => { await go(p, 'health', '', 'growth'); }, 0, () => MED],
    ['madrugada-pt-30-meses', { theme: 'dawn', set: { dob: '2024-06-20' } }, async p => { await go(p, 'health', '', 'growth'); }, 0, () => MED], ['claro-en-30-meses', { lang: 'en', units: 'i', set: { dob: '2024-06-20' } }, async p => { await go(p, 'health', '', 'growth'); }, 0, () => MED]],
  resumo: [['claro-pt', {}, async p => { await p.evaluate(() => A.summary({ v: 'per' })); }], ['escuro-es', { theme: 'night', lang: 'es' }, async p => { await p.evaluate(() => A.summary({ v: 'per' })); }],
    ['madrugada-pt', { theme: 'dawn' }, async p => { await p.evaluate(() => A.summary({ v: 'per' })); }], ['claro-fr-200', { lang: 'fr', font: 200, units: 'i' }, async p => { await p.evaluate(() => A.summary({ v: 'per' })); }]],
  hoje1: [['claro-pt', {}, home], ['escuro-fr', { theme: 'night', lang: 'fr' }, home], ['madrugada-pt', { theme: 'dawn' }, home], ['claro-en-200', { lang: 'en', font: 200, units: 'i' }, async p => { await home(p); await p.evaluate(() => { document.querySelector('.tile[data-v=temp]').scrollIntoView(); }); }]],
  hoje2: [['claro-pt', {}, hoje2], ['escuro-fr', { theme: 'night', lang: 'fr' }, hoje2], ['maisescuro-es', { theme: 'dim', lang: 'es' }, hoje2], ['claro-en-200', { lang: 'en', font: 200, units: 'i' }, hoje2]],
  outros: [['claro-pt-urgente', {}, async p => { await p.evaluate(() => A.urgent()); }], ['madrugada-pt-urgente', { theme: 'dawn' }, async p => { await p.evaluate(() => A.urgent()); }],
    ['escuro-fr-peito', { theme: 'night', lang: 'fr' }, async p => { await p.evaluate(() => A.new({ v: 'breast' })); }], ['claro-en-esquecido', { lang: 'en' }, async p => { await p.evaluate(() => { const t = Date.now(); put({ id: newId(), k: 'feed', m: 'breast', ts: t - 170 * 6e4, segs: [{ s: 'L', a: t - 170 * 6e4 }] }, true); A.stopfeed(); }); }]]
};
const MED = [{ k: 'growth', ts: new Date(2026, 8, 20, 10).getTime(), kg: 8.1, cm: 69.5, hc: 44 }, { k: 'growth', ts: new Date(2026, 10, 20, 10).getTime(), kg: 8.6, cm: 71.5, hc: 44.8 }, { k: 'growth', ts: new Date(2026, 11, 18, 10).getTime(), kg: 8.92, cm: 73, hc: 45.2 }];
(async () => {
  const s = await L.serve(), b = await L.chromium.launch(), dir = path.join(__dirname, 'capturas'), out = [];
  for (const [name, o, f, n = 30, extra] of S[step.replace(/^\d+-/, '')]) {
    const p = await phone(b, s.url, { dsf: 2, ...o }); await seed(p, [...(n ? days(n, o.at || (o.theme === 'dim' ? NOITE : NOW)) : []), ...(extra ? extra() : [])]); await f(p); await p.waitForTimeout(500);
    const file = path.join(dir, `h-${step}-${when}-${name}.png`); await p.screenshot({ path: file }); out.push(file); if (p.errs.length) console.log(name, p.errs); await p.context().close();
  }
  await b.close(); s.close(); require('child_process').execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nfor f in sys.argv[1:]: Image.open(f).convert("RGB").quantize(256, 1).save(f, optimize=True)', ...out]); console.log(out.length + ' capturas');
})();
