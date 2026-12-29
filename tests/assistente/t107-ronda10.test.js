'use strict';
/* T-107x: o que o verificador 10 encontrou.
     dose    «dei 3 ml de paracetamol acabou o biberão cinco ml»: respondendo que os 5 ml são do medicamento, ou que são leite, a folha da toma oferece
             os 3 ml ditos com o medicamento, nada vem escolhido, e nada se grava sem escolher
     dois    «3 ml de paracetamol 4 ml de ibuprofeno», de seguida, são duas tomas, cada uma com a sua dose
     lista   um sinal de alarme dito com a lista aberta e por guardar: o aviso aparece primeiro, e ao fechá-lo a lista volta, com os mesmos registos
   Uso: node tests/assistente/t107-ronda10.test.js   PARA=<pasta da app> */
const { chromium } = require('playwright'), { servir } = require('./t107-servir.js');
const F = {
  pt: { d: ['dei 3 ml de paracetamol acabou o biberão cinco ml', 'dei 3 ml de brufen terminou o biberão 7 ml'], g: ['dei 5 gotas de vitamina D acabou o biberão 3 ml'], s: 'dei 3 ml de paracetamol acabou o biberão', m: ['dei 3 ml de paracetamol 4 ml de ibuprofeno', 'dei três ml de brufen quatro ml de paracetamol'], l: 'dei 3 ml de brufen e bebeu 90 ml às 10', a: ['tem febre, o que faço?', 'está muito mole', 'vomitou verde e tem febre'] },
  'pt-BR': { d: ['dei 3 ml de dipirona acabou a mamadeira cinco ml'], g: [], s: 'dei 3 ml de dipirona acabou a mamadeira', m: ['dei 3 ml de dipirona 4 ml de ibuprofeno'], l: 'dei 3 ml de dipirona e bebeu 90 ml às 10', a: ['tá com febre, o que eu faço?', 'tá muito mole'] },
  en: { d: ['I gave 3 ml of calpol he finished the bottle five ml'], g: [], s: 'I gave 3 ml of calpol he finished the bottle', m: ['I gave 3 ml of calpol 4 ml of nurofen'], l: 'I gave 3 ml of calpol and he drank 90 ml at 10', a: ['he has a fever, what do I do?', 'he is very floppy'] },
  es: { d: ['le di 3 ml de apiretal acabó el biberón cinco ml'], g: [], s: 'le di 3 ml de apiretal acabó el biberón', m: ['le di 3 ml de apiretal 4 ml de dalsy'], l: 'le di 3 ml de dalsy y bebió 90 ml a las 10', a: ['tiene fiebre, ¿qué hago?', 'está muy flojo'] },
  fr: { d: ["j'ai donné 3 ml de doliprane il a fini le biberon cinq ml"], g: [], s: "j'ai donné 3 ml de doliprane il a fini le biberon", m: ["j'ai donné 3 ml de doliprane 4 ml d'advil"], l: "j'ai donné 3 ml de doliprane et il a bu 90 ml à 10h", a: ["il a de la fièvre, qu'est-ce que je fais ?", 'il est très mou'] }
};
let n = 0, bad = 0; const ok = (v, m, x) => { n++; if (!v && ++bad <= 30) console.log('  ✗ T-107x ' + m + (x !== undefined ? ' · ' + JSON.stringify(x).slice(0, 300) : '')); };
(async () => {
  const srv = await servir(), b = await chromium.launch();
  await Promise.all(Object.keys(F).map(async l => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await c.newPage(), errs = []; await c.route(x => new URL(x).hostname !== '127.0.0.1', r => r.abort()); p.on('pageerror', e => errs.push(e.message)); await p.clock.install({ time: +new Date('2026-06-10T16:40:00') });
    await p.addInitScript(l => { for (const [k, v] of [['me', 'Mãe'], ['ver', 9999], ['lang', l], ['units', 'm'], ['hideInstall', true], ['micExplained', true], ['country', 'PT']]) localStorage.setItem('bt:' + k, JSON.stringify(v)); }, l); await p.goto(srv.url); await p.clock.runFor(800);
    const novo = () => p.evaluate(() => { lgDraft = []; lgCtx = null; lgW = null; mdCur = null; VT = null; qtMem = null; LS.set('qtMed', null); document.body.classList.remove('open'); recs.clear(); cache = {}; setS({ name: 'Bebé', dob: '2026-03-01', meds: [] }, true); render(true); });
    const diz = async t => { await p.evaluate(t => { if (document.body.classList.contains('open')) vaHearSheet(t); else lgSubmit(t, true); }, t); await p.clock.runFor(900); };
    const toca = async a => { const v = await p.evaluate(a => { const e = document.querySelector(`#sheet [data-a="${a}"]`); if (e) e.click(); return !!e; }, a); await p.clock.runFor(600); return v; };
    const ve = () => p.evaluate(() => ({ aberta: document.body.classList.contains('open'), ouvi: [...document.querySelectorAll('body.open #sheet [data-a="mdheard"]')].map(e => e.dataset.v + (e.getAttribute('aria-pressed') === 'true' ? '!' : '')), campo: (document.querySelector('#mddose') || {}).value, porta: !!mdCur && mdCur.bottle != null, alarme: !!document.querySelector('body.open #sheet .askans.alarm .alert'), lista: lgDraft.filter(r => !r._unk).map(r => [r.k, r.name || r.m, r.dose || r.ml].join('|')), g: [...recs.values()].filter(r => r.ts && r.k !== 'settings').map(r => [r.k, r.dose || r.ml || ''].join('|')) }));
    const ateMed = async resp => { for (let i = 0; i < 8; i++) { const v = await ve(); if (v.campo !== undefined) return v; if (v.porta) await toca(resp); else if (!await toca('lgwskip') && !await toca('lgsave')) return v; } return ve(); };
    for (const [L, quer] of [[F[l].d, /^3 ml$/], [F[l].g, /^5 gotas$/]]) for (const t of L) for (const resp of ['mdyes', 'mdno']) { await novo(); await diz(t); const v = await ateMed(resp), m = `dose (${l}) «${t}», ${resp === 'mdyes' ? 'medicamento' : 'leite'}`; ok(quer.test(v.ouvi[0] || ''), m + ': oferece primeiro a dose dita com o medicamento', v); ok(!v.campo && !v.ouvi.some(x => x.endsWith('!')), m + ': nada vem escolhido', v); await toca('mdok'); ok(!(await ve()).g.some(x => /^med/.test(x)), m + ': sem escolher não se grava', await ve()); }
    { await novo(); await diz(F[l].s); const v = await ateMed('mdno'); ok(/^3 ml$/.test(v.ouvi.join()), `dose (${l}) «${F[l].s}»: oferece 3 ml`, v); }
    for (const t of F[l].m) { await novo(); await diz(t); const v = await ve(), M = v.lista.filter(x => /^med/.test(x)); ok(M.length === 2 && /\|3 ml$/.test(M[0]) && /\|4 ml$/.test(M[1]) && M[0] !== M[1] && !M.some(x => / (?:ibuprofeno|paracetamol|nurofen|dalsy|advil)/i.test(x)), `dois (${l}) «${t}»`, v.lista); }
    for (const t of F[l].a) for (const sair of ['close', 'toxlog']) { await novo(); await diz(F[l].l); const antes = await ve(); await diz(t); const no = await ve(), nome = `lista (${l}) «${t}», ${sair}`; ok(antes.lista.length === 2 && no.alarme, nome + ': o aviso aparece', [antes.lista, no]); if (!await toca(sair)) continue; if (sair === 'toxlog') { const x = await ve(); if (x.aberta && x.lista.join() !== antes.lista.join()) await toca('close'); if ((await ve()).lista.join() !== antes.lista.join()) await p.evaluate(() => closeSheet()); await p.clock.runFor(600); }
      const v = await ve(); ok(v.aberta && v.lista.join() === antes.lista.join() && !v.g.some(x => /^(?:med|feed)/.test(x)), nome + ': a lista volta, por guardar', [antes.lista, v]); await toca('close'); const z = await ve(); ok(!z.aberta, nome + ': fechada pela pessoa, não volta outra vez', z); }
    ok(!errs.length, `(${l}) sem erros`, errs.slice(0, 3)); await c.close();
  }));
  await b.close(); console.log(`Ronda 10 (T-107x): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
