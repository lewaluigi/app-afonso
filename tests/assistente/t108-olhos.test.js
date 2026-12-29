// T-108s: «olhos fechados e mole», sem verbo e a meio de outra frase, mostra o 112. A leitura dos registos fica igual: só o aviso o procura.
const { chromium } = require('playwright'), { servir } = require('./t107-servir.js');
const F = {
  pt: { g: ['olhos fechados e mole', 'de olhos fechados e muito mole', 'mole e de olhos fechados'], m: ['dei 80 ml às 11, ', 'fez xixi às 10, '], n: ['olhos fechados e mole de sono', 'está sem os olhos fechados', 'mamou de olhos fechados', 'fez cocó mole'] },
  'pt-BR': { g: ['olhos fechados e mole', 'olhinhos fechados e todo molinho'], m: ['dei 80 ml às 11, '], n: ['olhos fechados e molinho de sono', 'mamou de olhos fechados'] },
  en: { g: ['eyes closed and floppy', 'limp with her eyes closed'], m: ['80 ml at 11, '], n: ['fed with his eyes closed', 'eyes closed'] },
  es: { g: ['ojos cerrados y flojo', 'ojos cerrados y muy flojita'], m: ['80 ml a las 11, '], n: ['ojos cerrados y flojito de sueño', 'comió con los ojos cerrados'] },
  fr: { g: ['yeux fermés et tout mou', 'les yeux fermés et molle'], m: ['80 ml à 11h, '], n: ['il a tété les yeux fermés', 'yeux fermés'] }
};
let n = 0, bad = 0; const ok = (c, t, x) => { n++; if (!c) { bad++; console.log('  ✗ T-108s ' + t, x === undefined ? '' : '· ' + JSON.stringify(x)); } };
(async () => {
  const srv = await servir(process.env.PARA), b = await chromium.launch();
  for (const l of Object.keys(F)) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await c.newPage(), errs = []; await c.route(x => new URL(x).hostname !== '127.0.0.1', r => r.abort()); p.on('pageerror', e => errs.push(e.message)); await p.clock.install({ time: +new Date('2026-06-10T16:40:00') });
    await p.addInitScript(l => { for (const [k, v] of [['me', 'Mãe'], ['ver', 9999], ['lang', l], ['units', 'm'], ['hideInstall', true], ['micExplained', true], ['country', 'PT']]) localStorage.setItem('bt:' + k, JSON.stringify(v)); }, l); await p.goto(srv.url); await p.clock.runFor(800);
    const novo = () => p.evaluate(() => { lgDraft = []; lgCtx = null; lgW = null; mdCur = null; lgHeld.length = 0; document.body.classList.remove('open'); recs.clear(); cache = {}; setS({ name: 'Bebé', dob: '2026-01-10', meds: [] }, true); render(true); });
    const diz = async (t, k) => { await novo(); await p.evaluate(([t, k]) => k ? lgTalk(t) : lgSubmit(t, true), [t, k]); await p.clock.runFor(900); return p.evaluate(() => !!document.querySelector('body.open #sheet .askans.alarm .alert') && !!document.querySelector('body.open #sheet a[href="tel:112"]')); };
    const D = F[l]; for (const t of D.g) for (const x of [t, ...D.m.map(m => m + t)]) {
      for (const k of x === t ? [false] : [false, true]) ok(await diz(x, k), `(${l}${k ? ', conversa' : ''}) «${x}»: mostra o 112`);
      // os registos leem-se como se o aviso não existisse
      const w = await p.evaluate(x => { const T = Date.now(), le = () => JSON.stringify(lgPlan(x, T, {}).recs.map(r => ({ ...r, id: 0 }))), a = le(), f = window.hurtEyes; window.hurtEyes = () => null; const b = le(); window.hurtEyes = f; return [a, b]; }, x); ok(w[0] === w[1], `(${l}) «${x}»: a leitura dos registos não muda`, w);
      if (x !== t) { await diz(x); await p.evaluate(() => { const e = document.querySelector('#sheet [data-a="askact"]'); if (e) e.click(); }); await p.clock.runFor(700); const r = await p.evaluate(() => lgDraft.filter(r => r.k === 'feed' && r.ml === 80 || r.k === 'nappy').length); ok(r === 1, `(${l}) «${x}»: ao registar, o registo está na lista`, r); }
    }
    for (const t of D.n) ok(!await diz(t), `(${l}) «${t}»: sem alarme`);
    ok(!errs.length, `(${l}) sem erros`, errs.slice(0, 3)); await c.close();
  }
  await b.close(); srv.fecha && srv.fecha(); console.log(`Olhos fechados e mole (T-108s): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
