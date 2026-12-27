'use strict';
/* T-107v70 a T-107v76: uma quantidade sem nome com um medicamento por perto. «Cinco ml», mesmo depois de «acabou o biberão», nunca fica gravada
   sozinha: a app pergunta se é o leite ou o medicamento. «Bebeu 120», «5 ml de leite» e «biberão de 90» gravam como sempre.
   Uso: node tests/assistente/t107-voz-quantidade.test.js [url]   SO=<caso>,<caso>   PARA=<pasta da app>   DUMP=<ficheiro com o que cada frase fez> */
const { chromium } = require('playwright'), { servir } = require('./t107-servir.js'), fs = require('fs');
let url = process.argv.slice(2).find(a => a.startsWith('http')); const SO = (process.env.SO || '').split(',').filter(Boolean), DUMP = process.env.DUMP ? {} : null;
let n = 0, bad = 0, caso = ''; const por = {}, ok = (v, m, x) => { n++; const c = por[caso] = por[caso] || [0, 0]; c[0]++; if (!v) { bad++; c[1]++; if (c[1] <= (+process.env.VER || 12)) console.log(`  ✗ T-107v ${caso}: ${m}${x !== undefined ? ' · ' + JSON.stringify(x).slice(0, 420) : ''}`); } };
const T0 = new Date(2026, 5, 10, 16, 40).getTime(), OZ = 29.5735, LN = ['pt', 'pt-BR', 'en', 'es', 'fr'];
// o medicamento, o fim do biberão, e a quantidade sozinha (algarismos, por extenso) em ml, gotas, onças e sem unidade
const F = {
  pt: { med: { ml: 'dei 3 ml de paracetamol', gt: 'dei 3 gotas de paracetamol' }, fim: 'acabou o biberão', q: { ml: ['5 ml', 'cinco ml', '18 ml'], gt: ['5 gotas', 'cinco gotas'], oz: ['4 onças', 'quatro onças'], '': ['5', 'cinco', 'noventa'] }, sim: 'sim', nao: 'não', leite: 'leite', nada: 'não gravar', outra: 'troquei a fralda' },
  'pt-BR': { med: { ml: 'dei 3 ml de paracetamol', gt: 'dei 3 gotas de paracetamol' }, fim: 'acabou a mamadeira', q: { ml: ['5 ml', 'cinco ml', '18 ml'], gt: ['5 gotas', 'cinco gotas'], oz: ['4 onças', 'quatro onças'], '': ['5', 'cinco', 'noventa'] }, sim: 'sim', nao: 'não', leite: 'é o leite', nada: 'nenhum', outra: 'troquei a fralda' },
  en: { med: { ml: 'I gave 3 ml of paracetamol', gt: 'I gave 3 drops of paracetamol' }, fim: 'the bottle is finished', q: { ml: ['5 ml', 'five ml', '18 ml'], gt: ['5 drops', 'five drops'], oz: ['4 ounces', 'four ounces'], '': ['5', 'five', 'ninety'] }, sim: 'yes', nao: 'no', leite: 'milk', nada: 'neither', outra: 'I changed the nappy' },
  es: { med: { ml: 'le di 3 ml de paracetamol', gt: 'le di 3 gotas de paracetamol' }, fim: 'terminó el biberón', q: { ml: ['5 ml', 'cinco ml', '18 ml'], gt: ['5 gotas', 'cinco gotas'], oz: ['4 onzas', 'cuatro onzas'], '': ['5', 'cinco', 'noventa'] }, sim: 'sí', nao: 'no', leite: 'es la leche', nada: 'ninguno', outra: 'cambié el pañal' },
  fr: { med: { ml: "j'ai donné 3 ml de paracetamol", gt: "j'ai donné 3 gouttes de paracetamol" }, fim: 'le biberon est fini', q: { ml: ['5 ml', 'cinq ml', '18 ml'], gt: ['5 gouttes', 'cinq gouttes'], oz: ['4 onces', 'quatre onces'], '': ['5', 'cinq', 'quatre-vingt-dix'] }, sim: 'oui', nao: 'non', leite: 'du lait', nada: 'aucun', outra: "j'ai changé la couche" }
};
const qtd = l => Object.entries(F[l].q).flatMap(([u, L]) => L.map(t => [u, t]));
const ORDENS = [['m', 'f', 'q'], ['m', 'q', 'f'], ['f', 'm', 'q'], ['f', 'q', 'm'], ['q', 'f', 'm'], ['q', 'm', 'f']];
(async () => {
  const srv = url ? null : await servir(); if (srv) url = srv.url; const b = await chromium.launch();
  const abre = async (lang, oz) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: lang === 'en' ? 'en-GB' : 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = (await c.route(x => new URL(x).hostname !== '127.0.0.1', r => r.abort()), await c.newPage()); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.clock.install({ time: T0 });
    await p.addInitScript(x => { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); if (sessionStorage.getItem('s')) return; s('me', 'Mãe'); s('ver', 9999); s('lang', x.lang); s('hideInstall', true); s('micExplained', true); s('units', x.oz ? 'i' : 'm'); sessionStorage.setItem('s', 1); }, { lang, oz });
    await p.goto(url); await p.clock.runFor(1000);
    await p.evaluate(() => { setS({ meds: [{ id: 'm1', name: 'Vitamina D', dose: '', on: true }] }, true); render(true);
      window.Q = {
        novo(k) { document.body.classList.remove('open'); document.querySelector('#toast').classList.remove('on'); if (typeof mdCur !== 'undefined') mdCur = null; lgDraft = []; lgCtx = null; lgW = null; VQ = null; vaBusy = null; VT = null; LS.set('qtMed', null); if (typeof qtMem !== 'undefined') qtMem = null; for (const r of [...recs.values()]) if (r.ts && !r.x) put({ ...r, x: 1 }, true); if (k) tmStart(k, { at: Date.now() - 6e5 }); },
        diz(t, voz) { if (document.body.classList.contains('open')) vaHearSheet(t); else lgSubmit(t, voz !== false); },
        // o que está gravado (leite e medicamentos), o que está por confirmar e o que se pergunta
        ve() { const R = [...recs.values()].filter(r => !r.x && r.ts); return { leite: R.filter(r => r.ml > 0 && (r.k === 'feed' || r.k === 'pump')).map(r => Math.round(r.ml * 10) / 10), hora: R.filter(r => r.ml > 0).map(r => new Date(r.end || r.ts).toTimeString().slice(0, 5)), meds: R.filter(r => r.k === 'med').map(r => r.name + '|' + (r.dose || '')), rasc: lgDraft.map(r => r.k + '|' + (r.m || r.name || '') + '|' + (r.ml || '')), conta: tmList().map(v => v.kind), q: VT ? VT.qs.map(q => q.f) : [], porta: typeof mdCur !== 'undefined' && !!mdCur && mdCur.bottle != null, folha: document.body.classList.contains('open') ? document.querySelector('#sheet').innerText : '' }; },
        toca(a, v) { const e = [...document.querySelectorAll(`#sheet [data-a="${a}"]`)].find(x => v == null || x.dataset.v === v); if (e) e.click(); return !!e; },
        // «Guardar» até ao fim, confirmando só o medicamento (sem dose): para se a app perguntar de que é a quantidade
        guarda() { for (let i = 0; i < 12; i++) { const v = Q.ve(); if (v.porta || !v.folha || v.q[0] === 'whose' && !document.querySelector('#sheet [data-a="lgsave"]')) break; if (Q.toca('lgwsave') || document.querySelector('#mddose') && (Q.toca('mdnodose'), Q.toca('mdok')) || Q.toca('mdno') || Q.toca('lgsave')) continue; break; } return Q.ve(); }
      }; }); return p;
  };
  const corre = (p, t) => p.clock.runFor(t || 900), novo = (p, k) => p.evaluate(k => Q.novo(k), k || null), ve = p => p.evaluate(() => Q.ve());
  const diz = async (p, t, voz) => { await p.evaluate(([t, v]) => Q.diz(t, v), [t, voz]); await corre(p); return ve(p); };
  // uma gravação: as frases chegam em pedaços, com pausas curtas (a mesma frase continua) ou compridas (o reconhecedor fecha e volta a abrir)
  const grava = async (p, U, longa) => { await p.evaluate(() => { vaNew(); window.t0 = Date.now(); }); let x = ''; for (const u of U) { for (const w of u.split(' ')) { x += (x && !/\s$/.test(x) ? ' ' : '') + w; await p.evaluate(x => vaLive(x, window.t0), x); await corre(p, 120); } await corre(p, longa ? 1300 : 500); await p.evaluate(x => vaLive(x, window.t0), x); if (longa) { await p.evaluate(x => vaLive(x, window.t0, true), x); await corre(p, 1300); x += '. '; } }
    const meio = await ve(p); await p.evaluate(x => { VT.live = true; lgTalk(x); }, x.trim()); await corre(p); return { meio, fim: await ve(p) }; };
  const guarda = (k, r) => { if (DUMP) DUMP[caso + ' ' + k] = { leite: r.leite, hora: r.hora, meds: r.meds, rasc: r.rasc, conta: r.conta, q: r.q }; return r; };
  // medicamento como ficou: por confirmar (não aberto), confirmado (dose escolhida com o dedo), cancelado (fechar sem guardar)
  const estado = async (p, l, u, e) => { await diz(p, F[l].med[u === 'gt' ? 'gt' : 'ml']); if (e === 'por confirmar') return; if (e === 'cancelado') { await p.evaluate(() => closeSheet()); await corre(p); return; } await p.evaluate(() => { Q.toca('lgsave'); Q.toca('mdnodose'); Q.toca('mdok'); }); await corre(p); };
  const semSozinha = (r, m, meds) => ok(!r.leite.length && r.meds.join() === (meds || ''), m, r);
  const NOME = /paracetamol/i, temMed = r => r.meds.some(x => NOME.test(x)) || r.rasc.some(x => /^med/.test(x) && NOME.test(x)) || NOME.test(r.folha);
  const CASOS = {
    // T-107v70: gravação contínua, com um biberão a contar: todas as ordens, pausas curtas e compridas
    async gravacao() {
      for (const l of LN) { const p = await abre(l); for (const [u, t] of qtd(l)) for (const longa of [false, true]) for (const O of ORDENS) { await novo(p, 'bottle'); const P = { m: F[l].med[u === 'gt' ? 'gt' : 'ml'], f: F[l].fim, q: t }, k = `${l} ${longa ? 'pausas longas' : 'pausas curtas'} «${O.map(x => P[x]).join(' | ')}»`, r = await grava(p, O.map(x => P[x]), longa); guarda(k, r.fim); semSozinha(r.meio, k + ' não grava a meio', ''); semSozinha(r.fim, k + ' não grava no fim', ''); const s = await diz(p, F[l].sim); semSozinha(s, k + `, e «${F[l].sim}» não chega`, ''); ok(temMed(r.fim), k + ' não perde o medicamento', r.fim); await p.evaluate(() => Q.guarda()); await corre(p); const g = await ve(p); ok(!g.leite.length, k + ' e «Guardar» não grava leite sem perguntar', g); }
        ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    },
    // T-107v71: a frase inteira, escrita ou ditada, com e sem biberão a contar; sem cronómetro, «Guardar» pergunta antes de gravar
    async frase() {
      for (const l of LN) { const p = await abre(l); for (const [u, t] of qtd(l)) for (const sep of [', ', '. ']) for (const O of ORDENS) for (const k0 of ['bottle', '']) { await novo(p, k0); const P = { m: F[l].med[u === 'gt' ? 'gt' : 'ml'], f: F[l].fim, q: t }, x = O.map(x => P[x]).join(sep), k = `${l} ${k0 ? 'a contar' : 'sem cronómetro'} «${x}»`; let r = guarda(k, await diz(p, x, sep === '. ')); semSozinha(r, k + ' não grava', ''); r = await p.evaluate(() => Q.guarda()); await corre(p); r = await ve(p); ok(!r.leite.length, k + ' e «Guardar» não grava leite sem perguntar', r); }
        ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    },
    // T-107v72: frases seguidas; o medicamento por confirmar, confirmado ou cancelado; pouco ou muito depois
    async seguidas() {
      for (const l of LN) { const p = await abre(l); for (const [u, t] of qtd(l)) for (const e of ['por confirmar', 'confirmado', 'cancelado']) for (const espera of [2e3, 240e3]) for (const O of espera > 5e3 ? [['f', 'q']] : [['f', 'q'], ['q', 'f'], ['q']]) for (const kind of u === 'ml' && O.length === 2 ? ['bottle', 'pump'] : ['bottle']) {
        await novo(p, kind); await estado(p, l, u, e); const m0 = await ve(p); await p.clock.fastForward(espera); const fim = kind === 'pump' ? { pt: 'parei de tirar leite', 'pt-BR': 'parei de tirar leite', en: 'I stopped pumping', es: 'terminé de sacarme leche', fr: "j'ai fini de tirer mon lait" }[l] : F[l].fim, k = `${l} ${kind} ${e}, ${espera / 1000} s, «${O.map(x => x === 'f' ? fim : t).join(' | ')}»`; let r; for (const x of O) r = await diz(p, x === 'f' ? fim : t); guarda(k, r); semSozinha(r, k + ' não grava', m0.meds.join()); r = await diz(p, F[l].sim); semSozinha(r, k + ' nem com um «sim»', m0.meds.join()); if (e === 'por confirmar') ok(temMed(r), k + ' não perde o medicamento', r); }
        ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    },
    // T-107v73: a pergunta: duas saídas com nome e não gravar. Só uma resposta clara grava
    async pergunta() {
      for (const l of LN) { const p = await abre(l), f = F[l], q = f.q.ml[1], ate = async (e, pump) => { await novo(p, 'bottle'); await estado(p, l, 'ml', e); await diz(p, f.fim); return diz(p, q); };
        for (const e of ['por confirmar', 'confirmado', 'cancelado']) { let r = await ate(e); const m0 = r.meds.join(); ok(r.q[0] === 'whose' && NOME.test(r.folha), `${l} ${e}: pergunta com os dois nomes`, r);
          for (const x of [f.sim, f.nao, f.outra, 'hum', q]) { r = await diz(p, x); ok(!r.leite.length && r.meds.join() === m0, `${l} ${e} «${x}» não responde`, r); if (r.q[0] !== 'whose') await ate(e); }
          await ate(e); r = await diz(p, f.leite); ok(r.leite.join() === '5' && r.meds.join() === m0 && !r.conta.length, `${l} ${e} «${f.leite}» grava os 5 ml de leite`, r); if (e === 'por confirmar') ok(r.rasc.length === 1 && NOME.test(r.rasc[0]), `${l} e o medicamento continua por confirmar`, r);
          await ate(e); r = await diz(p, f.nada); ok(!r.leite.length && r.meds.join() === m0 && r.conta.join() === 'bottle' && !r.q.includes('whose'), `${l} ${e} «${f.nada}» não grava nada e o biberão continua`, r);
          await ate(e); r = await diz(p, 'paracetamol'); let d = await p.evaluate(() => { const e = document.querySelector('#mddose'); return { dose: e && e.value, ouvi: [...document.querySelectorAll('#sheet [data-a="mdheard"]')].map(x => x.dataset.v + '|' + x.getAttribute('aria-pressed')), outra: !!document.querySelector('#sheet [data-a="mdother"]') }; });
          ok(!r.leite.length && r.meds.join() === m0 && d.dose === '' && d.outra && d.ouvi.includes('5 ml|false') && !d.ouvi.some(x => /true/.test(x)), `${l} ${e} «paracetamol» abre a toma sem dose, com «Ouvi: 5 ml»`, { d, r: r.folha }); await p.evaluate(() => Q.toca('mdok')); await corre(p); r = await ve(p); ok(r.meds.join() === m0, `${l} ${e} sem escolher a dose não se grava`, r);
          await ate(e); await p.evaluate(() => Q.toca('vaans', '0|milk')); await corre(p); r = await ve(p); ok(r.leite.join() === '5' && r.meds.join() === m0, `${l} ${e} o botão «Leite» grava`, r);
          await ate(e); await p.evaluate(() => closeSheet()); await corre(p, 6e3); r = await ve(p); ok(!r.leite.length && r.meds.join() === m0, `${l} ${e} fechar não grava`, r); }
        // fechar a app a meio: o medicamento ainda está por perto quando ela volta
        await ate('cancelado'); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.reload(); await p.clock.runFor(1500); let r = await p.evaluate(([a, t]) => { const v = [...recs.values()].filter(r => !r.x && r.ml > 0).length; lgSubmit(a, true); if (document.body.classList.contains('open')) vaHearSheet(t); return { v, q: VT && VT.qs.map(q => q.f), g: [...recs.values()].filter(r => !r.x && r.ml > 0).length }; }, [f.fim, q]); ok(!r.v && !r.g && r.q.join() === 'whose', `${l} fechar e abrir a app não grava, e volta a perguntar`, r); ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    },
    // T-107v74: os outros caminhos: resposta a «Quantos ml bebeu?», mãos livres, «Corrigir a falar», Nano, onças como unidade da app
    async caminhos() {
      const B = { pt: 'dei 3 ml de paracetamol e bebeu biberão', 'pt-BR': 'dei 3 ml de paracetamol e tomou mamadeira', en: 'I gave 3 ml of paracetamol and she had a bottle', es: 'le di 3 ml de paracetamol y tomó biberón', fr: "j'ai donné 3 ml de paracetamol et il a pris un biberon" };
      for (const l of LN) { const p = await abre(l), f = F[l]; for (const t of f.q.ml) { await novo(p); await diz(p, B[l]); let r = await diz(p, t); if (/^(?:feed)/.test(r.rasc.find(x => /\|\d/.test(x)) || '')) { r = await p.evaluate(() => Q.guarda()); ok(r.porta && !r.leite.length, `${l} resposta «${t}» à pergunta do biberão: «Guardar» pergunta de que é`, r); r = await diz(p, f.sim); ok(r.porta && !r.leite.length, `${l} «${f.sim}» não chega`, r); r = await diz(p, 'paracetamol'); ok(!r.leite.length && r.rasc.filter(x => /^med/.test(x)).length === 1 && !r.rasc.some(x => /^feed/.test(x)), `${l} «paracetamol»: é uma toma, não duas, e nenhum biberão`, r); } else ok(!r.leite.length, `${l} resposta «${t}» não grava`, r); }
        for (const t of [...f.q.ml, ...f.q['']]) { // a voz de «Mãos livres» e de «Corrigir a falar» sobre a folha da toma, com um biberão a contar
          for (const via of ['maos', 'corrigir']) { await novo(p, 'bottle'); await estado(p, l, 'ml', 'por confirmar'); for (const x of [f.fim, t, f.sim]) { await p.evaluate(([x, via]) => { if (!document.querySelector('#sheet [data-a="lgsave"]')) return; if (via === 'maos') lgHandsEnd(x); else if (!vfAnswer(x) && lgYesNo(x) === true) EXTRA_ACTIONS.lgsave(); }, [x, via]); await corre(p); } const r = await ve(p); semSozinha(r, `${l} ${via} «${f.fim} | ${t} | ${f.sim}» não grava`, ''); ok(temMed(r), `${l} ${via} «${t}» não perde o medicamento`, r); } }
        // o que o modelo do telefone junta ao que se disse passa pela mesma porta
        await novo(p); let r = await p.evaluate(([a, t]) => { lgBegin(a + '. ' + t, true); lgFlow({ recs: [{ k: 'med', name: 'Paracetamol', ts: Date.now() }, { k: 'feed', m: 'bottle', ml: 18, ts: Date.now(), _nano: 1 }], asks: [] }); return Q.guarda(); }, [f.med.ml, f.q.ml[2]]); ok(r.porta && !r.leite.length, `${l} biberão vindo do modelo: pergunta`, r); ok(!p.errs.length, 'sem erros', p.errs); await p.context().close();
        const o = await abre(l, true); for (const t of [...f.q.oz, ...f.q['']]) { await novo(o, 'bottle'); await estado(o, l, 'ml', 'por confirmar'); await diz(o, f.fim); const r = await diz(o, t); semSozinha(r, `${l} em onças «${t}» não grava`, ''); ok(r.q[0] === 'whose', `${l} em onças «${t}» pergunta`, r.q); } await o.context().close(); }
    },
    // T-107v75: quem é claro grava como sempre, com o medicamento por confirmar, confirmado ou cancelado; zero perguntas a mais
    async claras() {
      for (const l of LN) { const p = await abre(l), f = F[l]; for (const [t, ml] of CLARAS[l]) for (const e of ['por confirmar', 'confirmado', 'cancelado']) { await novo(p, 'bottle'); await estado(p, l, 'ml', e); const m0 = (await ve(p)).meds.join(), k = `${l} ${e} «${t}»`; await diz(p, f.fim); let r = guarda(k, await diz(p, t)); ok((ml ? r.leite.length === 1 && Math.abs(r.leite[0] - ml) < 1 : !r.leite.length && r.q[0] === 'ml') && r.meds.join() === m0 && !r.q.includes('whose'), `${k} ${ml ? `grava ${Math.round(ml)} ml` : 'é como era: continua a pergunta de sempre'}, sem pergunta nova`, r); if (e === 'por confirmar') ok(r.rasc.length === 1 && NOME.test(r.rasc[0]), `${k} deixa o medicamento por confirmar`, r); }
        for (const [t, ml] of CLARAS[l]) { const x = f.med.ml + '. ' + t; await novo(p); await diz(p, x); let r = await p.evaluate(() => { for (let i = 0; i < 6 && Q.toca('lgwskip'); i++); return Q.ve(); }); guarda(`${l} sem cronómetro «${x}»`, r); if (r.rasc.some(y => /^feed\|bottle\|/.test(y) && +y.split('|')[2] > 5)) ok(await p.evaluate(() => !lgDraft.some(mdBottle)), `${l} sem cronómetro «${x}»: «Guardar» não pergunta de que é`, r.rasc); } // (até 5 ml, a app já perguntava antes)
        // e sem medicamento por perto, uma quantidade sozinha é como era
        for (const u of ['ml', 'oz', '']) for (const t of f.q[u]) { await novo(p, 'bottle'); await diz(p, f.fim); const r = guarda(`${l} sem medicamento «${t}»`, await diz(p, t)); ok(r.leite.length === 1 && !r.q.length, `${l} sem medicamento «${t}» grava como sempre`, r); } ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    },
    // T-107v76: frases de controlo, escritas depois do código e nunca usadas para o afinar: [frases seguidas, o que tem de acontecer]
    async controlo() {
      for (const l in CONTROLO) { const p = await abre(l); for (const [U, ml] of CONTROLO[l]) for (const g of [false, true]) { await novo(p, 'bottle'); let r; if (g) r = (await grava(p, U, true)).fim; else for (const x of U) r = await diz(p, x); const k = `${l} ${g ? 'gravação' : 'seguidas'} «${U.join(' | ')}»`; guarda(k, r); ok(ml === 0 ? !r.q.includes('whose') && !r.porta && !r.meds.length : ml == null ? !r.leite.length && !r.meds.length : r.leite.length === 1 && Math.abs(r.leite[0] - ml) < 1 && !r.meds.length, `${k} ${ml === 0 ? 'não faz a pergunta nova' : ml == null ? 'não grava' : 'grava ' + ml}`, r); } await p.context().close(); }
    }
  };
  // (0: «biberão de 90» em resposta a «Quanto bebeu?» já não era entendido, e continua igual)
  const CLARAS = {
    pt: [['bebeu 120', 120], ['5 ml de leite', 5], ['bebeu 5 ml de leite', 5], ['biberão de 90', 0], ['noventa ml de fórmula', 90], ['bebeu noventa', 90], ['bebeu quatro onças', 4 * OZ], ['mamou 60 ml', 60]],
    'pt-BR': [['bebeu 120', 120], ['5 ml de leite', 5], ['mamadeira de 90', 0], ['noventa ml de fórmula', 90], ['mamou noventa', 90], ['bebeu quatro onças', 4 * OZ]],
    en: [['drank 120', 120], ['5 ml of milk', 5], ['she drank 5 ml of milk', 5], ['a bottle of 90', 0], ['ninety ml of formula', 90], ['he drank ninety', 90], ['drank four ounces', 4 * OZ]],
    es: [['bebió 120', 120], ['5 ml de leche', 5], ['biberón de 90', 0], ['noventa ml de fórmula', 90], ['bebió noventa', 90], ['bebió cuatro onzas', 4 * OZ]],
    fr: [['il a bu 120', 120], ['5 ml de lait', 5], ['biberon de 90', 0], ['il a bu quatre-vingt-dix', 90], ['elle a bu quatre onces', 4 * OZ]]
  };
  const CONTROLO = {
    pt: [[['a Mãe deu-lhe o antibiótico', 'o biberão terminou', 'setenta e cinco'], null], [['tomou o brufen às quatro', 'já acabou o biberão', 'uns doze ml'], null], [['dei paracetamol', 'bebeu o biberão e dei 5 ml'], null], [['dei paracetamol', 'bebeu o leitinho todo, foram oitenta e cinco'], 0], [['demos 7 ml de amoxicilina', 'acabou o biberão', 'tomou 40 ml'], null], [['pus-lhe o soro no nariz e dei xarope', 'acabou o biberão', 'bebeu 75 ml'], 75]],
    en: [[['Dad gave her the antibiotic', 'bottle is done', 'seventy five'], null], [['he took his ibuprofen', 'finished the bottle', 'about twelve ml'], null], [['we gave some calpol', 'finished the bottle', 'she took 40 ml'], null], [['we gave some calpol', 'finished the bottle', 'he drank 75 ml'], 75]],
    es: [[['Papá le dio el antibiótico', 'se acabó el biberón', 'setenta y cinco'], null], [['tomó el dalsy', 'acabó el biberón', 'unos doce ml'], null], [['le dimos apiretal', 'acabó el biberón', 'bebió 75 ml'], 75]],
    fr: [[["Papa lui a donné l'antibiotique", 'le biberon est terminé', 'soixante-quinze'], null], [['il a pris son advil', 'le biberon est fini', 'environ douze ml'], null], [['on a donné du doliprane', 'le biberon est fini', 'il a bu 75 ml'], 75]]
  };
  for (const k in CASOS) if (!SO.length || SO.includes(k)) { caso = k; const t = Date.now(); await CASOS[k](); const c = por[k] || [0, 0]; console.log(`${c[1] ? '✗' : '✓'} ${k}: ${c[0]} verificações, ${c[1]} falhas (${Math.round((Date.now() - t) / 1000)} s)`); }
  if (DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(DUMP, null, 1)); await b.close(); if (srv) srv.fecha();
  console.log(`${bad ? '✗' : '✓'} T-107v quantidade sem nome: ${n} verificações, ${bad} falhas`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
