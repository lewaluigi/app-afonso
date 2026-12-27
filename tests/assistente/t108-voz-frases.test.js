'use strict';
/* T-108v10 a T-108v14: as frases mal percebidas que o verificador da 107 deixou (N-3, N-4 e R-4), na página a correr e nas cinco línguas.
   Um relato não começa um cronómetro; a resposta à pergunta percebe-se; um biberão a contar não dá dois registos.
   Uso: node tests/assistente/t108-voz-frases.test.js [url]   SO=<caso>,<caso>   PARA=<pasta da app> */
const { chromium } = require('playwright'), { servir } = require('./t107-servir.js');
let url = process.argv.slice(2).find(a => a.startsWith('http')); const SO = (process.env.SO || '').split(',').filter(Boolean);
let n = 0, bad = 0, caso = ''; const ok = (v, m, x) => { n++; if (!v) { bad++; console.log(`  ✗ T-108v ${caso}: ${m}${x !== undefined ? ' · ' + JSON.stringify(x).slice(0, 420) : ''}`); } };
const T0 = +new Date('2026-06-10T16:40:00'), LN = ['pt', 'pt-BR', 'en', 'es', 'fr'];
(async () => {
  const srv = url ? null : await servir(); if (srv) url = srv.url; const b = await chromium.launch();
  const abre = async lang => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }); await c.route(x => new URL(x).hostname !== '127.0.0.1', r => r.abort()); const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.clock.install({ time: T0 });
    await p.addInitScript(l => { if (sessionStorage.getItem('s')) return; const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); s('me', 'Mãe'); s('ver', 9999); s('lang', l); s('hideInstall', true); s('micExplained', true); sessionStorage.setItem('s', 1); }, lang);
    await p.goto(url); await p.clock.runFor(800); await p.evaluate(() => { setS({ name: 'Bebé', dob: '2026-03-01', meds: [{ id: 'm1', name: 'Lactulose', dose: '', on: true }] }, true); render(true); }); return p;
  };
  // recomeça do zero, com um cronómetro a contar há dez minutos
  const novo = (p, k) => p.evaluate(k => { document.body.classList.remove('open'); lgDraft = []; VT = null; for (const v of tmList()) tmCancel(v.id); for (const r of [...recs.values()]) if (r.ts) recs.delete(r.id); cache = {}; if (k) tmStart(k, { at: Date.now() - 6e5 }); document.querySelector('#toast').classList.remove('on'); }, k);
  const diz = async (p, t) => { await p.evaluate(t => { if (document.body.classList.contains('open')) vaHearSheet(t); else lgSubmit(t, true); }, t); await p.clock.runFor(700); };
  const ve = p => p.evaluate(() => ({ conta: tmList().map(v => v.kind + (v.both ? '/B' : v.side ? '/' + v.side : '')).join(), g: [...recs.values()].filter(r => !r.x && r.ts && r.end && r.k !== 'sleep').map(r => [r.m || r.k, r.ml, r.milk].filter(Boolean).join(' ')).join(), outros: [...recs.values()].filter(r => !r.x && r.ts && r.k === 'med').length, rasc: lgDraft.map(r => [r.k, r.m, r.ml].filter(Boolean).join(' ')).join(), q: VT ? VT.qs.map(q => q.f).join() : '', aberta: document.body.classList.contains('open'), aviso: document.querySelector('#toast').innerText }));
  const casos = {
    // N-3: um relato, ou quem não quer, não deixa nenhum cronómetro a contar
    async relato() {
      const F = { pt: ['disse à avó que ia começar o cronómetro', 'vai dormir agora mas não quer'], 'pt-BR': ['eu ia ligar o cronômetro', 'vai mamar agora, mas ainda não quer'], en: ['I told grandma I was going to start the timer', "he's going to sleep now but he doesn't want to"], es: ['le dije a la abuela que iba a poner el temporizador', 'va a dormir ahora pero no quiere'], fr: ["j'ai dit à mamie que j'allais lancer le minuteur", 'il va dormir maintenant mais il ne veut pas'] };
      for (const l of LN) { const p = await abre(l); for (const t of F[l]) { await novo(p); await diz(p, t); const r = await ve(p); ok(!r.conta && !r.g, `${l} «${t}» não deixa nada a contar`, r); } ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    },
    // N-3: o que aconteceu fica por confirmar, e o que começa agora começa
    async depois() {
      const F = { pt: 'bebeu 60 ml de leite materno e vai dormir', 'pt-BR': 'tomou 60 ml de fórmula e vai dormir', en: "he drank 60 ml of breast milk and he's going to sleep", es: 'bebió 60 ml de leche materna y va a dormir', fr: 'il a bu 60 ml de lait maternel et il va dormir' }, C = { pt: 'esquece o biberão, vai dormir', 'pt-BR': 'cancela a mamadeira, vai dormir', en: "forget the bottle, he's going to sleep", es: 'olvida el biberón, va a dormir', fr: 'oublie le biberon, il va dormir' };
      for (const l of LN) { const p = await abre(l); await novo(p); await diz(p, F[l]); await p.clock.runFor(900); let r = await ve(p); ok(r.conta === 'sleep' && r.rasc === 'feed bottle 60', `${l} «${F[l]}»: sono a contar e 60 ml por confirmar`, r); await novo(p, 'bottle'); await diz(p, C[l]); r = await ve(p); ok(r.conta === 'sleep' && !r.g && !r.rasc, `${l} «${C[l]}»`, r); ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    },
    // N-3 e N-4: as respostas a «De que lado?» e a «Quanto bebeu?»
    async resposta() {
      const D = { pt: 'os dois', 'pt-BR': 'os dois', en: 'the two', es: 'los dos', fr: 'les deux' }, Q = { pt: [['cerca de noventa', 90], ['meia onça', 14.79]], 'pt-BR': [['uns noventa', 90]], en: [['one twenty', 120], ['one fifty', 150], ['a hundred and ten', 110], ['about ninety', 90], ['half an ounce', 14.79]], es: [['unos noventa', 90], ['media onza', 14.79]], fr: [['environ 90', 90], ['une demi once', 14.79]] }, T = { pt: 'acabou o biberão', 'pt-BR': 'acabou a mamadeira', en: 'the bottle is finished', es: 'terminó el biberón', fr: 'le biberon est fini' };
      for (const l of LN) { const p = await abre(l); for (const k of ['breast', 'pump']) { await novo(p, k); await p.evaluate(k => { vaNew(); const v = tmList()[0]; vaMissing(v.id, k, null); vaSheet(); }, k); await diz(p, D[l]); const r = await ve(p); /* a mamada conta um lado de cada vez: a pergunta fica */ ok(k === 'pump' ? r.conta === 'pump/B' && !r.q : r.conta.startsWith('breast') && r.q === 'side' && r.aberta, `${l} «${D[l]}» com ${k}`, r); }
        for (const [t, ml] of Q[l]) { await novo(p, 'bottle'); await diz(p, T[l]); await diz(p, t); const r = await ve(p); ok(!r.conta && +(r.g.match(/[\d.]+/) || [0])[0] === ml, `${l} «${t}» são ${ml}`, r); } ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    },
    // com um medicamento por confirmar, estas respostas novas também não se gravam sozinhas
    async medicamento() {
      const F = { pt: ['20 ml de lactulose', 'acabou o biberão', 'cerca de dezoito'], en: ['20 ml of lactulose', 'the bottle is finished', 'one twenty'], es: ['20 ml de lactulosa', 'terminó el biberón', 'unos dieciocho'] };
      for (const l of Object.keys(F)) { const p = await abre(l); await novo(p, 'bottle'); for (const t of F[l]) await diz(p, t); const r = await ve(p); ok(!r.g && r.conta === 'bottle' && !r.outros, `${l} «${F[l].join(' · ')}» não grava nada`, r); ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    },
    // R-4: um biberão a contar não dá um segundo registo
    async biberao() {
      const F = { pt: ['a avó disse que bebeu tudo, foram 110', 'não bebeu tudo', 'será que bebeu tudo', '90 ml de fórmula'], 'pt-BR': ['a vovó falou que tomou tudo, foram 110', 'não tomou tudo', 'não sei se tomou tudo', '90 ml de fórmula'], en: ['grandma said he drank it all, 110 ml', "he didn't drink it all", 'I wonder if he drank it all', '90 ml of formula'], es: ['se tomó todo el biberón, 110', 'no se lo ha tomado todo', 'no sé si se lo bebió todo', '90 ml de fórmula'], fr: ["mamie a dit qu'il a tout bu, 110 ml", "il n'a pas tout bu", "je ne sais pas s'il a tout bu", '90 ml de lait infantile'] };
      for (const l of LN) { const p = await abre(l), f = F[l]; await novo(p, 'bottle'); await diz(p, f[0]); let r = await ve(p); ok(!r.conta && /^bottle 110/.test(r.g) && !r.rasc, `${l} «${f[0]}» acaba este biberão`, r);
        for (const t of [f[1], f[2]]) { await novo(p, 'bottle'); await diz(p, t); r = await ve(p); ok(r.conta === 'bottle' && !r.g && !r.rasc && r.aviso, `${l} «${t}»: continua a contar, nada por gravar, e diz-se isso`, r); }
        // uma quantidade com o leite dito é clara: propõe-se como sempre, sem mais perguntas
        await novo(p, 'bottle'); await diz(p, f[3]); r = await ve(p); ok(r.conta === 'bottle' && !r.g && r.rasc === 'feed bottle 90' && !r.q, `${l} «${f[3]}» não faz pergunta nenhuma a mais`, r); ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    },
    // o medicamento acabado de dizer sabe-se logo, mesmo antes de haver um momento livre, e não se perde ao sair da app
    async memoria() {
      const p = await abre('pt'), r = await p.evaluate(() => { const o = []; qtMem = null; qtNote('dei paracetamol'); o.push(qtNear('bebeu') || []); qtMem = null; qtNote('dei ibuprofeno'); Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); o.push((LS.get('qtMed', null) || { L: [] }).L); return o.map(String); });
      ok(r[0] === 'Paracetamol', 'lembra-se logo a seguir', r); ok(r[1] === 'Ibuprofeno', 'fica guardado ao sair', r); await p.context().close();
    },
    // «não bebeu tudo» na gravação contínua
    async continua() {
      const p = await abre('pt'); await novo(p, 'bottle'); let x = ''; await p.evaluate(() => { vaNew(); window.t0 = Date.now(); }); for (const w of 'não bebeu tudo'.split(' ')) { x += (x ? ' ' : '') + w; await p.evaluate(x => vaLive(x, window.t0), x); await p.clock.runFor(300); } await p.clock.runFor(2500); await p.evaluate(x => vaLive(x, window.t0, true), x); await p.evaluate(x => { VT.live = true; lgTalk(x); }, x); await p.clock.runFor(900); const r = await ve(p); ok(r.conta === 'bottle' && !r.g && !r.rasc, 'continua a contar, sem nada por gravar', r); ok(!p.errs.length, 'sem erros', p.errs); await p.context().close();
    }
  };
  for (const k of Object.keys(casos)) { if (SO.length && !SO.includes(k)) continue; caso = k; try { await casos[k](); } catch (e) { ok(false, 'rebentou', e.message.slice(0, 300)); } }
  console.log(`Frases da 107 por resolver (T-108v10 a 15): ${n - bad}/${n}`); await b.close(); if (srv && srv.close) srv.close(); process.exit(bad ? 1 : 0);
})();
