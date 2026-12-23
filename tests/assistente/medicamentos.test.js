'use strict';
/* Um medicamento nunca é trocado por outro (104, defeitos D1, D3 a D10 do verificador independente).
   T-104a: um registo novo não substitui um antigo; T-104b: a pergunta por um medicamento não responde com outro;
   T-104c: apagar só propõe o que foi dito; T-104d: a correção não estraga o nome; T-104e: doses em mg, "dois ml e meio",
   ml e saquetas de um medicamento; T-104f: o leite dito ao lado não é a dose;
   T-104g: «não dei», «esqueci-me de dar» não é uma toma; T-104h: «o último X foi às 8» regista X às 8;
   T-104i: dois medicamentos na mesma frase são duas tomas, cada uma com o seu nome e a sua dose;
   T-104x: a verificação genérica, centenas de combinações de nomes parecidos nas cinco línguas.
   Uso: node tests/assistente/medicamentos.test.js [endereço] */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const W = path.join(__dirname, '..', '..', 'web-beta'), AGORA = '2026-12-22T15:00:00Z', by = {}; let n = 0, fails = 0;
const ok = (t, c, m) => { n++; by[t] = by[t] || [0, 0]; by[t][1]++; if (c) by[t][0]++; else { fails++; if (by[t][1] - by[t][0] <= 25) console.log(`  ✗ ${t} ${m}`); } };
const TP = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json' };
const serve = () => new Promise(r => { const s = http.createServer((q, a) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(W, path.normalize(p)), (e, b) => { if (e) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': TP[path.extname(p)] || 'application/octet-stream' }); a.end(b); }); }); s.listen(0, '127.0.0.1', () => r(s)); });
const at = (h, d = 22) => Date.parse(`2026-12-${d}T${h}:00Z`), M = (name, h, dose = '2,5 ml', d = 22) => ({ k: 'med', name, dose, ts: at(h, d) }), F = (ml, h) => ({ k: 'feed', m: 'bottle', ml, milk: 'formula', ts: at(h) }), N = (w, d, h) => ({ k: 'nappy', w, d, ts: at(h) }), Z = (a, b) => ({ k: 'sleep', ts: at(a), end: at(b) });
const pagina = async (b, url, l) => {
  const c = await b.newContext({ timezoneId: 'Europe/Lisbon', locale: 'pt-PT', serviceWorkers: 'block' }), p = await c.newPage(); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await p.clock.install({ time: new Date(AGORA) });
  await p.addInitScript(l => { localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '9999'); localStorage.setItem('btp:lang', JSON.stringify(l)); }, l);
  p.on('pageerror', e => { fails++; console.log('  ✗ erro na página: ' + e.message); }); await p.goto(url); await p.waitForFunction(() => typeof scOpen === 'function' && typeof askRun === 'function' && typeof put === 'function');
  await p.evaluate(() => {
    window.sem = R => { recs.clear(); cache = {}; R.forEach((r, i) => recs.set('n' + i, { id: 'n' + i, by: 'Mãe', u: 1, ...r })); cache = {}; LS.set('lgLast', []); document.body.classList.remove('open'); if (typeof askState !== 'undefined') askState.ctx = null; };
    // o que uma frase da barra propõe mudar: null se segue o caminho de sempre
    window.cor = f => { document.body.classList.remove('open'); const x = JSON.stringify([...recs.values()]); if (!scOpen(f)) return null; const pri = document.querySelector('#sheet .btn.pri'); if (x !== JSON.stringify([...recs.values()])) throw Error('mudou sem confirmar'); return { del: !!SC.q.del, pri: pri ? pri.dataset.a : '', H: SC.H.map(h => ({ de: h.r.name || h.r.k + (h.r.ml || ''), hora: hm(h.r.ts), same: !!h.same, para: h.o ? { name: h.o.name, dose: h.o.dose, ml: h.o.ml, ts: hm(h.o.ts) } : null })) }; };
    window.per = q => { askState.ctx = null; if (!document.querySelector('#askout')) openSheet(askSheetHtml()); askRun(q); const c = document.querySelector('#askout').cloneNode(true); c.querySelectorAll('.askq,.askint,.asksugg,.askspeak,.askmiss').forEach(x => x.remove()); c.querySelectorAll('*').forEach(x => x.append(' ')); return c.textContent.replace(/\s+/g, ' '); };
    window.ler = f => lgPlan(f, Date.now(), {}).recs.map(r => r._unk ? 'NÃO PERCEBI' : r.k === 'med' ? `[${r.name}]${r.dose || ''}` : r.k === 'feed' ? (r.m || '') + (r.ml || '') : r.k).join(' + ');
  }); return p;
};
const BR = [M('Brufen', '10:00'), F(90, '08:00')], BB = [F(80, '05:00'), F(90, '08:10')], FR = [N(0, 1, '09:00'), N(1, 0, '12:00'), Z('10:00', '11:00')], FX = [N(1, 0, '14:00')], PS = [M('Paracetamol', '10:00'), M('Brufen', '12:00')];

// T-104a: frases de um registo novo. Ou seguem o caminho de sempre (null), ou o botão principal é «É um registo novo»
const NOVO = [
  ['pt', BR, 'O último ben-u-ron foi às 14h'], ['pt', BR, 'Foi 2,5 ml de ben-u-ron às 14h'], ['pt', FX, 'Teve cocó às 14h30'], ['pt', FX, 'Tinha xixi às 13h50'], ['pt', BB, 'Foi um biberão de 100 às 13h'], ['pt', BB, 'O último biberão foi às 13h'], ['pt-BR', BR, 'O último Atarax foi às 14h'],
  ['en', BB, 'Had 120 ml at 1pm'], ['en', BR, 'Had 2.5 ml of Calpol at 2pm'], ['en', FX, 'Had a poo at 2'], ['en', BB, 'The last feed was at 1'], ['en', BR, 'The last Calpol was at 2pm'], ['en', BR, 'Had Smecta at 11'],
  ['es', BR, 'El último Apiretal fue a las 2'], ['es', FX, 'Tuvo caca a las 2'], ['es', BB, 'Tuvo 100 ml a las 13h'], ['fr', BB, 'La dernière tétée était à 13h'], ['fr', FX, 'Il avait fait caca à 13h30'], ['fr', BR, 'Le dernier Doliprane était à 14h']
];
// T-104c: apagar: [língua, registos, frase, o que se propõe: lista de «nome hora», null: não é apagar, []: não encontrou]
const APAGA = [
  ['pt', BR, 'apaga o último ben-u-ron', []], ['pt', BR, 'apaga o último ferro', []], ['pt', PS, 'tira o paracetamol', ['Paracetamol 10:00']], ['en', BB, "delete the 5 o'clock bottle", ['feed80 05:00']], ['pt', FX, 'apaga o último sono', []], ['pt', FR, 'apaga o último sono', ['sleep 10:00']], ['pt', FR, 'apaga o último cocó', ['nappy 09:00']], ['pt', FX, 'apaga o último cocó', []],
  ['pt', BB, 'apaga o biberão das 5', ['feed80 05:00']], ['pt', BB, 'apaga o biberão das 6', []], ['pt', BB, 'apaga o biberão de 80 ml', ['feed80 05:00']], ['pt', PS, 'apaga o paracetamol das 10', ['Paracetamol 10:00']], ['pt', PS, 'apaga o paracetamol das 11', []], ['pt', FR, 'Tira a fralda, tinha cocó', null],
  ['pt-BR', BR, 'apaga o último Atarax', []], ['pt-BR', BR, 'apaga o último Brufen', ['Brufen 10:00']],
  ['en', BR, 'delete the last Calpol', []], ['en', BR, 'delete the last Brufen', ['Brufen 10:00']], ['en', BB, 'delete the 5am bottle', ['feed80 05:00']], ['en', FR, 'delete the last nap', ['sleep 10:00']], ['en', FR, 'remove the nappy, had poo', null],
  ['es', BR, 'borra el último Apiretal', []], ['es', BB, 'borra el biberón de las 5', ['feed80 05:00']], ['es', FR, 'Quita el pañal, tenía caca', null], ['es', FR, 'borra el último sueño', ['sleep 10:00']],
  ['fr', BR, 'supprime le dernier Doliprane', []], ['fr', FR, "Enlevé la tétine et il s'est endormi", null], ['fr', FR, 'Enlevé la couche, caca', null], ['fr', BB, 'supprime le biberon de 5h', ['feed80 05:00']]
];
// T-104d: corrigir: o registo e o que fica (null: nenhum registo serve ou não é correção)
const CORR = [
  ['pt', PS, 'corrige o paracetamol para 3 ml', ['10:00', { name: 'Paracetamol', dose: '3 ml' }]], ['pt', BR, 'corrige o ben-u-ron para 3 ml', null], ['pt', BR, 'corrige a dose para 3 ml', ['10:00', { name: 'Brufen', dose: '3 ml' }]], ['pt', [M('Zolnex', '10:00')], 'corrige a dose para 3 ml', ['10:00', { name: 'Zolnex', dose: '3 ml' }]], ['pt', PS, 'corrige o paracetamol para brufen', ['10:00', { name: 'Brufen', dose: '2,5 ml' }]],
  ['pt', BR, 'Foram 10 minutos à direita', null], ['pt', BR, 'engano, foram 10 minutos à direita', null], ['pt', BR, 'engano, o ben-u-ron foi às 9', null], ['pt', BR, 'engano, foi ben-u-ron', ['10:00', { name: 'Ben-u-ron', dose: '2,5 ml' }]], ['pt', BB, 'engano, o biberão das 5 foi 100 ml', ['05:00', { ml: 100 }]], ['pt', BB, 'engano, o biberão das cinco foi 100 ml', ['05:00', { ml: 100 }]], ['pt', BB, 'engano, o biberão das 7 foi 100 ml', null],
  ['pt', BB, 'corrige o biberão das 5 para 100 ml', ['05:00', { ml: 100 }]], ['pt', BR, 'engano, foram 5 ml', ['10:00', { name: 'Brufen', dose: '5 ml' }]], ['pt', BR, 'engano, foram 100 ml', ['08:00', { ml: 100 }]], ['en', BR, 'change that to 3 ml', ['10:00', { name: 'Brufen', dose: '3 ml' }]],
  ['en', BR, 'Had 10 minutes on the left', null], ['en', BR, 'Wait 10 minutes', null], ['en', BR, 'correct the Brufen to 3 ml', ['10:00', { name: 'Brufen', dose: '3 ml' }]], ['en', BR, 'correct the Calpol to 3 ml', null], ['es', BR, 'Corrige el Brufen a 3 ml', ['10:00', { name: 'Brufen', dose: '3 ml' }]], ['es', BB, 'error, el biberón de las 5 fue 100 ml', ['05:00', { ml: 100 }]], ['fr', BR, 'corrige le Brufen à 3 ml', ['10:00', { name: 'Brufen', dose: '3 ml' }]], ['fr', BB, 'erreur, le biberon de 5h était 100 ml', ['05:00', { ml: 100 }]]
];
// T-104e e T-104f: o que fica escrito
const LE = [
  ['e', 'pt', 'Dei 250 mg de paracetamol às 14h', '[Paracetamol]250 mg'], ['e', 'pt', 'Dei 250mg de amoxicilina às 14h', '[Amoxicilina]250 mg'], ['e', 'pt', 'Dei 400 UI de vitamina D', '[Vitamina D]400 UI'], ['e', 'pt', 'Dei dois ml e meio de paracetamol às 14h', '[Paracetamol]2,5 ml'], ['e', 'pt', 'Dei dois e meio ml de paracetamol às 14h', '[Paracetamol]2,5 ml'], ['e', 'pt', 'Dei 3 ml e meio de Brufen', '[Brufen]3,5 ml'],
  ['e', 'pt', 'Dei 5 ml de amoxicilina às 14h', '[Amoxicilina]5 ml'], ['e', 'pt', 'Dei 1 ml de Aero-OM às 14h', '[Aero-OM]1 ml'], ['e', 'pt', 'Dei 5 ml de Fluimucil às 14h', '[Fluimucil]5 ml'], ['e', 'pt', 'Dei uma saqueta de Smecta às 14h', '[Smecta]1 saqueta'], ['e', 'pt', 'Dei uma saqueta de amoxicilina', '[Amoxicilina]1 saqueta'], ['e', 'pt', 'Dei uma saqueta de Zolnex', '[Zolnex]1 saqueta'], ['e', 'pt', 'Dei meio supositório às 14h', '[Supositorio]0,5 supositorio'],
  ['e', 'pt', 'Dei 120 ml de leite às 14h', 'bottle120'], ['e', 'pt', 'Dei 15 ml de Aptamil', 'bottle15'], ['e', 'pt', 'Dei 120 ml de Zolnex', 'bottle120'],
  ['e', 'pt-BR', 'Dei 5 ml de amoxicilina às 14h', '[Amoxicilina]5 ml'], ['e', 'en', 'Gave 250 mg of paracetamol at 2pm', '[Paracetamol]250 mg'], ['e', 'en', 'Gave two and a half ml of Calpol at 2pm', '[Calpol]2.5 ml'], ['e', 'en', 'Gave 2 ml and a half of Calpol at 2pm', '[Calpol]2.5 ml'], ['e', 'en', 'Gave 5 ml of amoxicillin at 2pm', '[Amoxicillin]5 ml'], ['e', 'en', 'Gave a sachet of Zolnex at 2pm', '[Zolnex]1 sachet'],
  ['e', 'es', 'Le di 250 mg de paracetamol a las 13h', '[Paracetamol]250 mg'], ['e', 'es', 'Le di dos ml y medio de Dalsy a las 13h', '[Dalsy]2,5 ml'], ['e', 'es', 'Le di 5 ml de amoxicilina a las 13h', '[Amoxicilina]5 ml'], ['e', 'es', 'Le di un sobre de Zolnex a las 13h', '[Zolnex]1 sobre'], ['e', 'es', 'Le di medio supositorio a las 13h', '[Supositorio]0,5 supositorio'],
  ['e', 'fr', "J'ai donné 250 mg de paracétamol à 14h", '[Paracétamol]250 mg'], ['e', 'fr', "J'ai donné deux ml et demi de Doliprane à 14h", '[Doliprane]2,5 ml'], ['e', 'fr', "J'ai donné 5 ml d'amoxicilline à 14h", '[Amoxicilline]5 ml'], ['e', 'fr', "J'ai donné un sachet de Zolnex à 14h", '[Zolnex]1 sachet'],
  ['f', 'pt', 'Dei brufen e 120 ml de leite', '[Brufen] + bottle120'], ['f', 'pt', 'Dei 5 ml de paracetamol e 120 ml de leite às 14h', '[Paracetamol]5 ml + bottle120'], ['f', 'pt', 'Dei 2,5 ml de brufen com 90 ml de leite às 14h', '[Brufen]2,5 ml + bottle90'], ['f', 'pt', 'Dei 120 ml de leite e 5 ml de paracetamol', 'bottle120 + [Paracetamol]5 ml'], ['f', 'en', 'Gave Calpol and 120 ml of milk at 2pm', '[Calpol] + bottle120'], ['f', 'es', 'Le di Dalsy y 120 ml de leche', '[Dalsy] + bottle120'], ['f', 'fr', "J'ai donné du Doliprane et 120 ml de lait", '[Doliprane] + bottle120'],
  ['i', 'pt', 'Dei brufen, 2 ml, e paracetamol, 3 ml, às 14h', '[Brufen]2 ml + [Paracetamol]3 ml'], ['i', 'pt', 'Dei brufen e paracetamol às 14h', '[Brufen] + [Paracetamol]'], ['i', 'pt', 'Dei brufen, paracetamol e vitamina D', '[Brufen] + [Paracetamol] + [Vitamina D]'], ['i', 'pt', 'Dei 2 ml de brufen, 3 ml de paracetamol e 5 gotas de vitamina D às 14h', '[Brufen]2 ml + [Paracetamol]3 ml + [Vitamina D]5 gotas'], ['i', 'pt', 'Dei gotas para os olhos às 9 e 5 ml de xarope às 10', '[Gotas para os olhos] + [Xarope]5 ml'], ['i', 'pt', 'Dei brufen às 9h30, 2 ml, depois paracetamol às 10h, 3 ml', '[Brufen]2 ml + [Paracetamol]3 ml'], ['i', 'pt', 'Dei 5 ml de paracetamol e 5 ml de soro', '[Paracetamol]5 ml + note'], ['i', 'pt', 'Dei 40 mg/ml de paracetamol, 3 ml', '[Paracetamol]3 ml'],
  ['i', 'pt-BR', 'Dei dipirona, 5 gotas, e ibuprofeno, 3 ml', '[Dipirona]5 gotas + [Ibuprofeno]3 ml'], ['i', 'en', 'Gave Calpol, 5 ml, and ibuprofen, 3 ml, at 2pm', '[Calpol]5 ml + [Ibuprofen]3 ml'], ['i', 'en', 'Gave vitamin D, 3 drops, and iron', '[Vitamin D]3 drops + [Iron]'], ['i', 'es', 'Le di Dalsy, 5 ml, y Apiretal, 3 ml, a las 14h', '[Dalsy]5 ml + [Apiretal]3 ml'], ['i', 'fr', "J'ai donné du Doliprane, 5 ml, et de l'Advil, 3 ml, à 14h", '[Doliprane]5 ml + [Advil]3 ml'],
  ['g', 'pt', 'Não dei o paracetamol', 'note'], ['g', 'pt', 'Esqueci-me de dar a vitamina D', 'note'], ['g', 'pt', 'Não dei brufen mas dei paracetamol às 14h', 'note + [Paracetamol]'], ['g', 'en', "Didn't give Calpol", 'note'], ['g', 'en', 'Forgot to give the vitamin D', 'note'], ['g', 'es', 'No le di el Dalsy', 'note'], ['g', 'es', 'Se me olvidó darle el Dalsy', 'note'], ['g', 'fr', "Je n'ai pas donné le Doliprane", 'note'], ['g', 'fr', "J'ai oublié de donner la vitamine D", 'note'], ['g', 'pt', 'Dei brufen às 14h, não chorou', '[Brufen] + sym'],
  ['h', 'pt', 'O último paracetamol foi às 8h00', '[Paracetamol]'], ['h', 'en', 'The last Calpol was at 2pm', '[Calpol]'], ['h', 'es', 'El último Apiretal fue a las 2', '[Apiretal]'], ['h', 'fr', 'Le dernier Doliprane était à 14h', '[Doliprane]'], ['h', 'en', 'Gave cough syrup 5 ml at 7:13', '[Syrup for cough]5 ml'], ['h', 'pt', 'Dei paracetamol 250 mg supositório 1 às 14h', '[Paracetamol]250 mg']
];
// T-104x: nomes parecidos, da mesma família ou da mesma forma. Em cada grupo pergunta-se por um com todos os outros gravados
const G = [['Paracetamol', 'Ben-u-ron', 'Brufen', 'Ibuprofeno', 'Nurofen'], ['Vitamina D', 'Vitamina C', 'Vitamina K', 'D3'], ['Xarope da tosse', 'Xarope do nariz', 'Pomada', 'Supositório'], ['Gotas para o nariz', 'Gotas para os olhos', 'Soro fisiológico', 'Soro oral'], ['Aero-OM', 'Aerius', 'Atarax', 'Augmentin'], ['Amoxicilina', 'Azitromicina', 'Clavamox', 'Neo-Sinefrina'], ['Ferro', 'Zinco', 'Magnésio', 'Smecta'], ['Zolnex', 'Zolmax', 'Fenistil', 'Fluimucil']];
const Q = {
  pt: { p: n => [`Quando foi o último ${n}?`, `Já dei ${n} hoje?`, `Quantas vezes dei ${n} este mês?`, `A que horas dei ${n}?`], c: n => [`engano, o ${n} foi às 9`, `corrige o ${n} para 3 ml`, `O último ${n} foi às 14h`, `Dei ${n} às 14h`], d: n => [`apaga o último ${n}`, `apaga o ${n}`] },
  'pt-BR': { p: n => [`Quando foi a última vez que dei ${n}?`, `Já dei ${n} hoje?`], c: n => [`errei, o ${n} foi às 9`], d: n => [`apaga o último ${n}`] },
  en: { p: n => [`When did I last give ${n}?`, `Did I give ${n} today?`, `When was the last ${n}?`], c: n => [`mistake, the ${n} was at 9`, `Had ${n} at 2pm`, `The last ${n} was at 2pm`], d: n => [`delete the last ${n}`] },
  es: { p: n => [`¿Cuándo le di ${n}?`, `¿Ya le di ${n} hoy?`], c: n => [`error, el ${n} fue a las 9`, `El último ${n} fue a las 2`], d: n => [`borra el último ${n}`] },
  fr: { p: n => [`Quand ai-je donné ${n} ?`, `Quand était le dernier ${n} ?`], c: n => [`erreur, le ${n} était à 9h`, `Le dernier ${n} était à 14h`], d: n => [`supprime le dernier ${n}`] }
};
(async () => {
  const s = /^http/.test(process.argv[2] || '') ? null : await serve(), url = s ? `http://127.0.0.1:${s.address().port}/` : process.argv[2], b = await chromium.launch();
  try {
    for (const l of ['pt', 'pt-BR', 'en', 'es', 'fr']) {
      const p = await pagina(b, url, l), cor = (R, f) => p.evaluate(([R, f]) => { sem(R); return cor(f); }, [R, f]), nomes = r => r.H.map(h => `${h.de} ${h.hora}`);
      for (const [, R, f] of NOVO.filter(x => x[0] === l)) { const r = await cor(R, f); ok('T-104a', !r || r.pri === 'scnew', `${l} «${f}» propõe mudar ${JSON.stringify(r)}`); }
      for (const [, R, f, e] of APAGA.filter(x => x[0] === l)) { const r = await cor(R, f), g = r && r.del ? nomes(r) : r ? ['correção'] : null; ok('T-104c', JSON.stringify(g) === JSON.stringify(e), `${l} «${f}» propõe ${JSON.stringify(g)}, esperado ${JSON.stringify(e)}`); }
      for (const [, R, f, e] of CORR.filter(x => x[0] === l)) { const r = await cor(R, f), h = r && r.H.find(x => x.para); ok('T-104d', e ? h && h.hora === e[0] && Object.keys(e[1]).every(k => h.para[k] === e[1][k]) : !h, `${l} «${f}» ${JSON.stringify(r)}`); }
      for (const [t, , f, e] of LE.filter(x => x[1] === l)) { const g = await p.evaluate(f => { sem([]); return ler(f); }, f); ok('T-104' + t, g === e, `${l} «${f}» ficou ${g}, esperado ${e}`); }
      if (l === 'pt') { // os casos do verificador
        for (const [R, f] of [[[M('Paracetamol', '10:00')], 'Quando foi o último xarope da tosse?'], [[M('Paracetamol', '10:00')], 'Já dei Neo-Sinefrina hoje?'], [[M('Paracetamol', '10:00')], 'Quantas vezes dei xarope da tosse este mês?'], [[M('Paracetamol', '10:00')], 'Quando dei o supositório?']]) { const a = await p.evaluate(([R, f]) => { sem(R); return per(f); }, [R, f]); ok('T-104b', /Não há nenhum registo de/.test(a) && !/\bSim\b|10:00/.test(a), `«${f}» → ${a.slice(0, 140)}`); }
        for (const nome of ['Xarope', 'Gotas', 'Nariz', 'Xarope tosse', 'D3']) for (const f of [`Já dei ${nome} hoje?`, `A que horas dei ${nome}?`]) { const a = await p.evaluate(([R, f]) => { sem(R); return per(f); }, [[M('Paracetamol', '10:13'), M(nome, '07:21')], f]); ok('T-104b', /07:21/.test(a) && !/10:13/.test(a), `«${f}» → ${a.slice(0, 140)}`); }
      }
      // a genérica: cada nome com e sem registo dele, entre os parecidos
      for (const g of G) for (const nome of g) {
        const outros = g.filter(x => x !== nome).map((x, i) => M(x, `1${i}:41`)), com = [...outros, M(nome, '08:17')], r = await p.evaluate(([outros, com, P, C, D]) => ({ sem: [P.map(q => { sem(outros); return per(q); }), [...C, ...D].map(f => { sem(outros); return cor(f); })], com: [P.map(q => { sem(com); return per(q); }), [...C, ...D].map(f => { sem(com); return cor(f); })] }), [outros, com, Q[l].p(nome), Q[l].c(nome), Q[l].d(nome)]);
        const fs = [...Q[l].c(nome), ...Q[l].d(nome)], nc = Q[l].c(nome).length;
        Q[l].p(nome).forEach((q, i) => { ok('T-104x', !/1\d:41/.test(r.sem[0][i].replace(/«[^»]*»/g, '')) , `${l} sem registo: «${q}» → ${r.sem[0][i].slice(0, 150)}`); ok('T-104x', !/1\d:41/.test(r.com[0][i]) && (/0?8:17/.test(r.com[0][i]) || /Quantas/.test(q)), `${l} com registo: «${q}» → ${r.com[0][i].slice(0, 150)}`); });
        fs.forEach((f, i) => { const a = r.sem[1][i], c = r.com[1][i]; ok('T-104x', !a || !a.H.length, `${l} sem registo: «${f}» → ${JSON.stringify(a)}`); ok('T-104x', !c || c.H.every(h => h.de === nome), `${l} com registo: «${f}» → ${JSON.stringify(c)}`); if (i >= nc) ok('T-104x', c && c.del && c.H.length === 1, `${l} não propõe apagar: «${f}» → ${JSON.stringify(c)}`); });
      }
      await p.context().close();
    }
  } finally { await b.close(); if (s) s.close(); }
  for (const t of Object.keys(by).sort()) console.log(`  ${t}: ${by[t][0]}/${by[t][1]}`);
  console.log(`Medicamentos (104): ${n - fails}/${n}`); process.exit(fails ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });
