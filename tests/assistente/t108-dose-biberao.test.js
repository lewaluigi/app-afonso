'use strict';
/* T-108v60: uma quantidade dita com o biberão nunca aparece como dose ouvida do medicamento, mesmo com hesitações, correções e palavras mal
   ouvidas; e a dose dita com o medicamento continua a ser dele. Uso: node tests/assistente/t108-dose-biberao.test.js   PARA=<pasta da app> */
const { chromium } = require('playwright'), { servir } = require('./t107-servir.js');
const F = {
  pt: { b: ['tomou um biberão de 60', 'tomou umbiberao de 60', 'biberon de 60', 'bebeu 60 de leite', 'biberão', 'tomou o biberão às cinco'], c: ['quer dizer', 'e quer dizer', 'aliás', 'ou melhor', 'não'], q: ['40 ml', '40 ahn mililitros', 'ahn 40 hum ml', 'quarenta é ml', '5 ahn ml'], m: ['dei-lhe paracetamol há 10 minutos', 'e dei brufen', 'tomou paracetamol', 'dei-lhe o zorbaxil'], dele: ['biberão de 60 e dei-lhe 5 ml de brufen', 'biberão de 60 dei brufen 5 ahn ml', 'acabou o biberão 5 ml de brufen', 'biberão de 60 e brufen 5 ml', 'dei brufen 5 ml e biberão de 60', 'tomou o biberão e tomou 5 ml de brufen', 'biberão de 60 dei brufen 3 ml quer dizer 5 ml'] },
  en: { b: ['he had a bottle of 60', 'he had abottle of 60', 'drank 60 of milk', 'bottle', 'bottle at five'], c: ['I mean', 'and I mean', 'sorry', 'no'], q: ['40 ml', '40 uh ml', 'um 40 er millilitres', '5 uh ml'], m: ['I gave him paracetamol 10 minutes ago', 'and I gave calpol', 'he took paracetamol'], dele: ['bottle of 60 and I gave 5 ml of calpol', 'bottle of 60 I gave calpol 5 uh ml', 'bottle of 60 and calpol 5 ml', 'I gave calpol 5 ml and a bottle of 60'] },
  es: { b: ['tomó un biberón de 60', 'tomó umbiberon de 60', 'bebió 60 de leche', 'biberón', 'biberón a las cinco'], c: ['quiero decir', 'y quiero decir', 'mejor dicho', 'no'], q: ['40 ml', '40 eh mililitros', 'eh 40 em ml', '5 eh ml'], m: ['le di paracetamol hace 10 minutos', 'y le di dalsy', 'tomó paracetamol'], dele: ['biberón de 60 y le di 5 ml de dalsy', 'biberón de 60 le di dalsy 5 eh ml', 'biberón de 60 y dalsy 5 ml', 'le di dalsy 5 ml y biberón de 60'] },
  fr: { b: ['il a pris un biberon de 60', 'il a pris umbiberon de 60', 'il a bu 60 de lait', 'biberon', 'biberon à cinq heures'], c: ['je veux dire', 'et je veux dire', 'pardon', 'non'], q: ['40 ml', '40 euh millilitres', 'euh 40 hum ml', '5 euh ml'], m: ["je lui ai donné du doliprane il y a 10 minutes", "et j'ai donné paracetamol", 'il a pris paracetamol'], dele: ["biberon de 60 et j'ai donné 5 ml de doliprane", "biberon de 60 j'ai donné doliprane 5 euh ml", 'biberon de 60 et doliprane 5 ml', "j'ai donné doliprane 5 ml et biberon de 60"] }
};
F['pt-BR'] = { ...F.pt, b: F.pt.b.map(t => t.replace('um biberão', 'uma mamadeira').replace('umbiberao', 'umamadeira').replace('o biberão', 'a mamadeira').replace(/^biberão/, 'mamadeira')), dele: F.pt.dele.map(t => t.replace('o biberão', 'a mamadeira').replace('biberão', 'mamadeira')) };
let n = 0, bad = 0; const ok = (v, m, x) => { n++; if (!v && ++bad <= (+process.env.VER || 15)) console.log('  ✗ T-108v60 ' + m + ' · ' + JSON.stringify(x)); };
(async () => {
  const srv = await servir(), b = await chromium.launch();
  await Promise.all(Object.keys(F).map(async l => {
    const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }); await c.route(x => new URL(x).hostname !== '127.0.0.1', r => r.abort()); const p = await c.newPage(); await p.clock.install({ time: +new Date('2026-06-10T16:40:00') });
    await p.addInitScript(l => { for (const [k, v] of [['me', 'Mãe'], ['ver', 9999], ['lang', l], ['units', 'm']]) localStorage.setItem('bt:' + k, JSON.stringify(v)); }, l); await p.goto(srv.url); await p.clock.runFor(800);
    const f = F[l], T = []; for (const x of f.b) for (const j of /\d/.test(x) ? f.c : ['']) for (const q of f.q) for (const m of f.m) for (const s of [' ', ', ']) T.push([[x, j, q].filter(Boolean).join(' ') + s + m, +(/40|quarenta/.test(q) ? 40 : 5)], [m.replace(/^(?:e|and|y|et) /, '') + s + [x, j, q].filter(Boolean).join(' '), /40|quarenta/.test(q) ? 40 : 5]);
    const le = t => p.evaluate(t => [0, 1].map(k => lgPlan(t, Date.now(), k ? { talk: true } : {}).recs.map(r => ({ k: r.k, d: r.dose || '', ml: r.ml || 0 }))), t);
    const leT = L => p.evaluate(L => L.map(t => [0, 1].map(k => lgPlan(t, Date.now(), k ? { talk: true } : {}).recs.map(r => ({ k: r.k, d: r.dose || '', ml: r.ml || 0 })))), L);
    const R = await leT(T.map(x => x[0])); R.forEach((two, i) => two.forEach((r, k) => { const nm = `${l} ${k ? 'contínua ' : ''}«${T[i][0]}»`, M = r.filter(x => x.k === 'med'); ok(!M.some(x => x.d), nm + ': o leite não é dose', r); if (process.env.ML) ok(r.some(x => x.k === 'feed' && (x.ml === T[i][1] || !x.ml)), nm + ': o biberão fica com a quantidade ou sem ela', r); }));
    for (const t of f.dele) for (const r of await le(t)) ok(r.some(x => x.k === 'med' && /^5 ml/.test(x.d)) && r.some(x => x.k === 'feed'), `${l} «${t}»: a dose é do medicamento`, r);
    await c.close();
  }));
  await b.close(); console.log(`${n - bad}/${n} verificações passaram`); process.exit(bad ? 1 : 0);
})();
