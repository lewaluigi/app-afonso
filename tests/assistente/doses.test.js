'use strict';
/* T-103q: a dose que se escreve é a dose que fica. Cada quantidade, com uma, duas ou nenhuma casa decimal, nas cinco línguas e
   em várias ordens da frase, tem de aparecer inteira no registo; se a app não a perceber, a dose fica vazia, nunca outra.
     node tests/assistente/doses.test.js [endereço da app de testes] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '../../web-beta');
const QS = ['0,25', '0,5', '0,75', '1', '1,25', '1,5', '1,75', '2', '2,25', '2,5', '3,75', '4,125', '5', '6,25', '7,5', '10', '12,5', '12,25', '15'];
const F = {
  pt: [',', ['Dei {q} ml de paracetamol às 14h', 'Paracetamol {q} ml às 14:00', 'Tomou {q}ml de brufen há 20 minutos', 'Às 9 dei-lhe {q} ml de ibuprofeno', 'Brufen, {q} mililitros'], ['Dei {q} gotas de vitamina D', 'Vitamina D {q} gotas às 9']],
  'pt-BR': [',', ['Dei {q} ml de dipirona às 14h', 'Dipirona {q} ml', 'Tomou {q}ml de paracetamol há 20 minutos'], ['Dei {q} gotas de dipirona às 9']],
  en: ['.', ['Gave {q} ml of paracetamol at 2pm', 'Ibuprofen {q} ml at 9am', '{q}ml of paracetamol 20 minutes ago'], ['Gave {q} drops of vitamin D']],
  es: [',', ['Le di {q} ml de paracetamol a las 14', 'Ibuprofeno {q} ml', 'Paracetamol {q}ml hace 20 minutos'], ['Le di {q} gotas de vitamina D']],
  fr: [',', ['Donné {q} ml de paracétamol à 14h', 'Ibuprofène {q} ml', 'Paracétamol {q}ml il y a 20 minutes'], ['Donné {q} gouttes de vitamine D']]
};
// por extenso e com frações: [frase, dose esperada]
const X = {
  pt: [['dei um vírgula vinte e cinco ml de paracetamol', 1.25], ['dei um vírgula cinco ml de paracetamol', 1.5], ['dei zero vírgula cinco ml de paracetamol', 0.5], ['dei zero vírgula setenta e cinco ml de brufen', 0.75], ['dei três vírgula setenta e cinco ml de brufen', 3.75], ['dei dois ml e meio de paracetamol', 2.5], ['dei dois e meio ml de brufen', 2.5], ['dei um ml e meio de brufen', 1.5], ['dei 2 ml e meio de brufen às 14h', 2.5], ['às 9 dei 5 ml e meio de brufen', 5.5], ['dei meio ml de brufen', 0.5], ['dei 1, 25 ml de paracetamol', 1.25], ['dei ,5 ml de brufen', 0.5], ['dei 1/2 comprimido de brufen', 0.5], ['dei 1 1/2 comprimidos de brufen', 1.5], ['dei 2½ ml de brufen', 2.5], ['às 2 dei meio supositório de ben-u-ron', 0.5]],
  en: [['gave two and a half ml of paracetamol', 2.5], ['gave one point two five ml of paracetamol', 1.25], ['gave zero point five ml of ibuprofen', 0.5], ['gave 1 1/2 ml of ibuprofen', 1.5], ['gave 2 ml and a half of paracetamol', 2.5], ['gave .5 ml of ibuprofen', 0.5]],
  es: [['le di dos ml y medio de paracetamol', 2.5], ['le di uno coma veinticinco ml de paracetamol', 1.25], ['le di dos y medio ml de ibuprofeno', 2.5], ['le di cero coma cinco ml de ibuprofeno', 0.5]],
  fr: [['donné deux ml et demi de paracétamol', 2.5], ['donné un virgule vingt-cinq ml de paracétamol', 1.25], ['donné deux et demi ml de paracétamol', 2.5]]
};
// duas leituras possíveis: tem de perguntar; a hora antes da dose não é dose; o leite fica como estava
const AMB = ['dei 2x5 ml de brufen', 'dei duas vezes 2,5 ml de brufen', 'dei 2 ou 3 ml de brufen', 'dei entre 2 e 3 ml de brufen'];
const IGUAL = [['às 2 e meia dei 5 ml de brufen', 'med', 5, '14:30'], ['bebeu 90 ml às 2 e meia', 'feed', 90, '14:30'], ['dei 5 ml de brufen e meia hora depois mudei a fralda', 'med', 5], ['bebeu 120 ml e meia hora depois adormeceu', 'feed', 120], ['biberão de 120 ml às 10 e um quarto', 'feed', 120, '10:15']];
// dois valores na mesma frase: nunca se juntam num só (os que uma primeira correção estragava) [língua, frase, {campo: valor}]
// a resposta à pergunta da dose, falada ou escrita: a dose que fica, 'aviso' se não se percebeu (fica por confirmar)
const RESP = { pt: ['brufen 30 ml', [['três ml', '3 ml'], ['cinco', '5 ml'], ['um vírgula cinco', '1,5 ml'], ['zero vírgula cinco', '0,5 ml'], ['dois vírgula 5', '2,5 ml'], ['dois e meio', '2,5 ml'], ['meio ml', '0,5 ml'], ['não foram 30 ml, foram 3 ml', '3 ml'], ['não foram 30, foram 3', '3 ml'], ['não, foram 3', '3 ml'], ['não, 3', '3 ml'], ['sim, foram 3', '3 ml'], ['sim', '30 ml'], ['sim, 30 ml', '30 ml'], ['não', 'aviso'], ['não foram 30 ml', 'aviso'], ['2 ou 3 ml', 'aviso'], ['abc', 'aviso'], ['0', 'aviso'], [',5', '0,5 ml'], ['sem dose', null], ['deixar sem dose', null]]],
  'pt-BR': ['dipirona 30 ml', [['um vírgula cinco', '1,5 ml'], ['não foram 30 ml, foram 3 ml', '3 ml'], ['sim, 3', '3 ml'], ['não', 'aviso']]],
  en: ['gave 30 ml of calpol', [['two and a half', '2.5 ml'], ['two point five', '2.5 ml'], ['point five ml', '0.5 ml'], ['not 30 ml, 3 ml', '3 ml'], ['yes, 3', '3 ml'], ['yes', '30 ml'], ['no', 'aviso'], ['no dose', null]]],
  es: ['apiretal 30 ml', [['uno coma cinco', '1,5 ml'], ['dos y medio', '2,5 ml'], ['no fueron 30 ml, fueron 3 ml', '3 ml'], ['sí, 3', '3 ml'], ['sí', '30 ml'], ['sin dosis', null]]],
  fr: ['doliprane 30 ml', [['un virgule cinq', '1,5 ml'], ['deux et demi', '2,5 ml'], ["ce n'était pas 30 ml, c'était 3 ml", '3 ml'], ['oui, 3', '3 ml'], ['oui', '30 ml'], ['sans dose', null]]] };
const HORA = [['pt', 'às 10 e meia gotas de vitamina D', '10:30'], ['pt', 'às 10:30 gotas de vitamina D', '10:30'], ['pt-BR', 'às 10 e meia gotas de vitamina D', '10:30'], ['es', 'a las 10 y media gotas de vitamina D', '10:30'], ['en', 'at half past 10 drops of vitamin D', '10:30']];
const DOIS = [
  // 104: a correção «afinal foram» fica com a segunda dose, e a primeira não vira outro registo
  ['pt', 'dei 5 ml de brufen, afinal foram 3 ml', { dose: 3, n: 1 }], ['pt', 'dei cinco ml de brufen afinal foram três ml', { dose: 3, n: 1 }], ['pt-BR', 'dei 5 ml de dipirona, na verdade foram 3 ml', { dose: 3, n: 1 }], ['en', 'gave 5 ml of calpol, actually it was 3 ml', { dose: 3, n: 1 }], ['es', 'le di 5 ml de apiretal, al final fueron 3 ml', { dose: 3, n: 1 }], ['fr', "donné 5 ml de doliprane, finalement c'était 3 ml", { dose: 3, n: 1 }],
  ['pt', 'bebeu 90 ml, afinal foram 120 ml', { ml: 120, n: 1 }], ['pt', 'dei quarenta e quatro ml e meio de paracetamol', { dose: 44.5, n: 1 }],
  // terceira ronda (d-verificador-doses-3.md): graus e centímetros colados à hora, febre antes de «dei», «às dez dois ml e meio», o que vem escrito no frasco
  ['pt', 'às 9h37 graus de febre', { c: 37 }], ['pt', 'às 9:55 cm', { cm: 55 }], ['pt-BR', 'às 9h37 graus de febre', { c: 37 }], ['en', 'temp at 9:38 degrees', { c: 38 }], ['es', 'a las 9:37 grados de fiebre', { c: 37 }], ['fr', 'à 9h37 degrés de fièvre', { c: 37 }],
  ['pt', 'tinha febre e dei um vírgula cinco ml de brufen', { dose: 1.5 }], ['pt', 'pesa seis quilos e dei um vírgula cinco ml de brufen', { kg: 6, dose: 1.5 }], ['pt', 'medicamento um vírgula cinco ml de brufen', { dose: 1.5 }], ['fr', "avait de la fièvre et j'ai donné un virgule cinq ml de doliprane", { dose: 1.5 }],
  ['pt', 'às dez dois ml e meio de brufen', { dose: 2.5 }], ['pt', 'às 9h15 ml de brufen', { dose: 15 }], ['en', 'at two oh five five ml of calpol', { dose: 5 }],
  ['pt', 'brufen 40 mg/ml 2,5 ml', { dose: 2.5 }], ['en', 'calpol 120mg/5ml 2.5 ml', { dose: 2.5 }], ['es', 'apiretal 100 mg/ml 2,5 ml', { dose: 2.5 }], ['fr', 'doliprane 24 mg/ml 2,5 ml', { dose: 2.5 }],
  // segunda ronda do verificador (d-verificador-doses-2.md): peso e dose, «point» palavra comum, «N ml e meio» depois da hora ou do dia, vírgula no leite
  ['pt', 'pesa cinco vírgula dois cinco ml de brufen', { kg: 5.2, dose: 5 }], ['pt', 'pesa 7 vírgula 20 e 9 ml de paracetamol', { kg: 7.2, dose: 9 }], ['pt-BR', 'pesa cinco vírgula dois cinco ml de dipirona', { kg: 5.2, dose: 5 }], ['en', 'weighs five point two five ml of calpol', { kg: 5.2, dose: 5 }], ['es', 'pesa cinco coma dos cinco ml de apiretal', { kg: 5.2, dose: 5 }], ['fr', 'pèse cinq virgule deux cinq ml de doliprane', { kg: 5.2, dose: 5 }],
  ['en', 'at that point 5 ml of calpol', { dose: 5 }], ['en', 'at this point 5 ml of calpol', { dose: 5 }], ['en', 'at one point 5 ml of calpol', { dose: 5 }], ['en', 'calpol point five ml', { dose: 0.5 }],
  ['pt', 'às nove dois ml e meio de brufen', { dose: 2.5 }], ['pt', 'hoje dois ml e meio de brufen', { dose: 2.5 }], ['pt', 'esta manhã dois ml e meio de brufen', { dose: 2.5 }], ['fr', 'ce matin deux ml et demi de doliprane', { dose: 2.5 }], ['en', 'last night twelve ml and a half of calpol', { dose: 12.5 }], ['es', 'esta mañana dos ml y medio de apiretal', { dose: 2.5 }],
  ['pt', 'bebeu ,50 ml e brufen 5 ml', { ml: 50, dose: 5 }], ['pt', 'biberão ,75 ml, brufen 5 ml', { ml: 75, dose: 5 }],
  ['pt', 'febre de 38 vírgula 5 e 5 ml de brufen', { c: 38.5, dose: 5 }], ['pt', 'febre de trinta e oito vírgula cinco e cinco ml de brufen', { c: 38.5, dose: 5 }], ['pt', 'pesa cinco vírgula dois e cinco ml de paracetamol', { kg: 5.2, dose: 5 }],
  ['pt', 'dei vinte e dois vírgula cinco ml de paracetamol', { dose: 22.5 }], ['fr', 'donné dix-sept virgule cinq ml de paracétamol', { dose: 17.5 }], ['pt', 'bebeu noventa e cinco vírgula cinco ml', { ml: 95.5 }], ['en', 'gave thirty one point five ml of paracetamol', { dose: 31.5 }],
  ['pt', 'leite ,90 ml', { ml: 90 }], ['pt', 'vitamina D3, 5 ml', { dose: 5 }], ['pt', 'vitamina K2, 5 ml', { dose: 5 }], ['es', 'pañal a la 1, 5 ml de apiretal', { dose: 5 }], ['es', 'cambié el pañal a la una y media gota de vitamina D', { h: '13:00' }],
  ['pt', 'temperatura 38½', { c: 38 }], ['pt', 'às 2 1/2 comprimido de brufen', { dose: 0.5, h: '14:00' }], ['en', 'gave half a tablet of ibuprofen', { dose: 0.5 }], ['en', 'gave a quarter of a tablet of ibuprofen', { dose: 0.25 }], ['en', 'calpol point five ml', { dose: 0.5 }]
];
// uma dose que nenhum bebé toma de uma vez, ou uma vírgula fora do sítio: tem de perguntar
const PERG = [['pt', '9 e meia gotas de vitamina D'], ['pt', 'às 8 e 30 vírgula 5 ml de brufen'], ['pt', 'brufen ,5 ml'], ['pt', 'dei 1, 25 ml de paracetamol'], ['pt', 'dei 2-3 ml de brufen'], ['en', 'at half past 6 6 ml of calpol'], ['pt', 'hoje de manhã 10 e meio comprimido de brufen']];
(async () => {
  let srv, url = process.argv[2];
  if (!url) { srv = http.createServer((q, r) => { const f = path.join(DIR, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }); await new Promise(o => srv.listen(0, '127.0.0.1', o)); url = `http://127.0.0.1:${srv.address().port}/`; }
  const b = await chromium.launch(); let ok = 0, bad = 0, vazia = 0; const num = x => parseFloat(String(x || '').replace(',', '.'));
  for (const lang in F) {
    const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await c.newPage(); await p.route(u => !u.href.startsWith(url), r => r.abort());
    await p.addInitScript(l => { localStorage.setItem('btp:lang', JSON.stringify(l)); localStorage.setItem('bt:me', '"Mãe"'); }, lang); await p.goto(url); await p.waitForFunction(() => typeof ledgerParse === 'function');
    const [sep, ml, dr] = F[lang], casos = [];
    for (const q of QS) { for (const f of ml) casos.push([f, q, 'ml']); if (/^\d+$/.test(q)) for (const f of dr) casos.push([f, q, 'g']); }
    const R = await p.evaluate(T => { const n = new Date(); n.setHours(15, 0, 0, 0); return T.map(t => ledgerParse(t, +n).map(r => ({ k: r.k, m: r.m, name: r.name, dose: r.dose, ml: r.ml, unk: r._unk }))); }, casos.map(([f, q]) => f.replace('{q}', q.replace(',', sep))));
    casos.forEach(([f, q], i) => {
      const r = R[i], m = r.filter(x => x.k === 'med'), t = f.replace('{q}', q.replace(',', sep));
      if (r.length === 1 && m.length === 1 && !m[0].dose) { vazia++; console.log(`  · ${lang} «${t}»: sem dose (a pedir)`); return; }
      if (r.length === 1 && m.length === 1 && num(m[0].dose) === num(q)) ok++; else { bad++; console.log(`  ✗ T-103q ${lang} «${t}» → ${JSON.stringify(r)}`); }
    });
    const go = t => p.evaluate(t => { const n = new Date(); n.setHours(15, 0, 0, 0); const R = ledgerParse(t, +n), A = lgAsks(R); return R.map((r, i) => ({ k: r.k, dose: r.dose, ml: r.ml, hq: A.some(a => a.i === i && a.f === 'dose'), h: hm(r.ts), unk: r._unk })); }, t);
    for (const [t, q] of X[lang] || []) { const r = await go(t), good = r.length === 1 && r[0].k === 'med' && num(r[0].dose) === q; good ? ok++ : bad++; if (!good) console.log(`  ✗ T-103q ${lang} «${t}» → ${JSON.stringify(r)}`); }
    const all = t => p.evaluate(t => { const n = new Date(); n.setHours(15, 0, 0, 0); const R = ledgerParse(t, +n), A = lgAsks(R); return R.map((r, i) => ({ k: r.k, dose: r.dose, ml: r.ml, c: r.c, cm: r.cm, kg: r.kg, hq: A.some(a => a.i === i && a.f === 'dose'), h: hm(r.ts) })); }, t);
    for (const [l, t, w] of DOIS) if (l === lang) { const r = await all(t), good = Object.keys(w).every(k => k === 'n' ? r.length === w.n : r.some(x => k === 'h' ? x.h === w.h : x[k] != null && num(x[k]) === w[k])); good ? ok++ : bad++; if (!good) console.log(`  ✗ T-103q ${lang} «${t}» → ${JSON.stringify(r)}`); }
    for (const [l, t] of PERG) if (l === lang) { const r = await all(t), good = r.some(x => x.k === 'med' && (x.hq || !x.dose)); good ? ok++ : bad++; if (!good) console.log(`  ✗ T-103q sem pergunta ${lang} «${t}» → ${JSON.stringify(r)}`); }
    // os minutos de uma hora nunca são a dose
    for (const [l, t, h] of HORA) if (l === lang) { const r = await all(t), m = r.filter(x => x.k === 'med'), good = m.length > 0 && m.every(x => !/^(?:30|0[.,]5)/.test(x.dose || '')) && m.some(x => x.h === h); good ? ok++ : bad++; if (!good) console.log(`  ✗ T-103q hora lida como dose ${lang} «${t}» → ${JSON.stringify(r)}`); }
    if (lang === 'pt') {
      for (const t of AMB) { const r = await go(t), good = r.some(x => x.k === 'med' && x.hq); good ? ok++ : bad++; if (!good) console.log(`  ✗ T-103q sem pergunta «${t}» → ${JSON.stringify(r)}`); }
      for (const [t, k, v, h] of IGUAL) { const r = await go(t), x = r.find(y => y.k === k), good = x && num(k === 'med' ? x.dose : x.ml) === v && (!h || x.h === h); good ? ok++ : bad++; if (!good) console.log(`  ✗ T-103q «${t}» → ${JSON.stringify(r)}`); }
    }
    await c.close();
  }
  // no ecrã: a dúvida é perguntada pela dose, a resposta é a que fica, e quem não responde vê o aviso antes de guardar
  for (const [lang, t, q, faz, w] of [['pt', 'brufen ,5 ml', 'Não percebi bem a dose. Foi 0,5 ml?', { texto: '5' }, '5 ml'], ['pt', 'brufen ,5 ml', 'Foi 0,5 ml?', { texto: '2,5 ml' }, '2,5 ml'], ['pt', 'brufen ,5 ml', 'Foi 0,5 ml?', { v: 'y' }, '0,5 ml'], ['pt', 'brufen 30 ml', 'Foi 30 ml?', { v: 'none' }, undefined], ['pt', 'brufen 30 ml', 'Foi 30 ml?', { voz: 'três ml' }, '3 ml'], ['pt', 'brufen 30 ml', 'Foi 30 ml?', { voz: 'dois vírgula cinco ml' }, '2,5 ml'], ['en', 'gave 30 ml of calpol', 'Was it 30 ml?', { voz: 'two point five ml' }, '2.5 ml'], ['pt-BR', 'dipirona 30 ml', 'Foi 30 ml?', { texto: '3' }, '3 ml'], ['es', 'apiretal 30 ml', '¿Fue 30 ml?', { v: 'y' }, '30 ml'], ['fr', 'doliprane 30 ml', "C'était 30 ml", { texto: '3' }, '3 ml'], ['pt', 'brufen 30 ml', 'Foi 30 ml?', { salta: 1 }, 'aviso']]) {
    const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await c.newPage(); await p.route(u => !u.href.startsWith(url), r => r.abort()); await p.addInitScript(l => { localStorage.setItem('btp:lang', JSON.stringify(l)); localStorage.setItem('bt:me', '"Mãe"'); }, lang); await p.goto(url); await p.waitForFunction(() => typeof lgFlow === 'function');
    const r = await p.evaluate(([t, faz]) => { try { lgCtx = { text: t }; lgFlow(lgPlan(t, Date.now())); const q = $('#sheet h3').textContent;
      if (faz.salta) { EXTRA_ACTIONS.lgwskip(); } else if (faz.v) EXTRA_ACTIONS.lgwans({ v: faz.v }); else if (faz.texto) { $('#lgwtext').value = faz.texto; EXTRA_ACTIONS.lgwskip(); } else lgwHear(faz.voz); return { q, dose: lgDraft[0].dose, folha: $('#sheet').textContent }; } catch (e) { return { erro: String(e) }; } }, [t, faz]);
    const good = (r.q || '').includes(q) && (w === 'aviso' ? /dose: ficou 30 ml/.test(r.folha) : r.dose === w); good ? ok++ : bad++; if (!good) console.log(`  ✗ T-103q ecrã ${lang} «${t}» ${JSON.stringify(faz)} → ${JSON.stringify(r).slice(0, 300)}`); await c.close();
  }
  for (const lang in RESP) {
    const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await c.newPage(); await p.route(u => !u.href.startsWith(url), r => r.abort()); await p.addInitScript(l => { localStorage.setItem('btp:lang', JSON.stringify(l)); localStorage.setItem('bt:me', '"Mãe"'); }, lang); await p.goto(url); await p.waitForFunction(() => typeof lgFlow === 'function'); const [t, L] = RESP[lang];
    for (const [x, w] of L) for (const como of ['falada', 'escrita']) { const r = await p.evaluate(([t, x, como]) => { try { lgCtx = { text: t }; lgFlow(lgPlan(t, Date.now())); const r = lgDraft[0]; if (como === 'falada') lgwHear(x); else { $('#lgwtext').value = x; EXTRA_ACTIONS.lgwskip(); } return { dose: r.dose || null, aviso: !!r._dq }; } catch (e) { return { erro: String(e) }; } }, [t, x, como]);
      const good = w === 'aviso' ? r.aviso && /^30/.test(r.dose) : r.dose === w && !r.aviso; good ? ok++ : bad++; if (!good) console.log(`  ✗ T-103q resposta ${como} ${lang} «${x}» → ${JSON.stringify(r)}`); }
    if (lang === 'pt') for (const [x, w] of [['não foram 30 ml, foram 3 ml', '3 ml'], ['na verdade foram 2,5 ml', '2,5 ml'], ['afinal foram 3 ml', '3 ml']]) { const r = await p.evaluate(([t, x]) => { lgCtx = { text: t }; lgFlow(lgPlan(t, Date.now())); EXTRA_ACTIONS.lgwsave(); vfAnswer(x); return { dose: lgDraft[0].dose, name: lgDraft[0].name, n: lgDraft.length }; }, [t, x]), good = r.dose === w && r.name === 'Brufen' && r.n === 1; good ? ok++ : bad++; if (!good) console.log(`  ✗ T-103q correção «${x}» → ${JSON.stringify(r)}`); }
    await c.close();
  }
  await b.close(); if (srv) srv.close(); console.log(`Doses (T-103q): ${ok}/${ok + bad + vazia} certas, ${vazia} sem dose, ${bad} erradas`); process.exit(bad || vazia ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
