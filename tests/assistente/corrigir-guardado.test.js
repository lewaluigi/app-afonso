'use strict';
/* T-104c: corrigir e apagar pela barra um registo já guardado (web-beta/corrigir.js), a partir dos achados N1 a N8 do segundo
   verificador da 104 (docs/relatorios/e-verificador-104-2.md). Cada frase corre contra registos semeados: compara-se o que
   ficou guardado depois de tocar em «Corrigir» ou «Apagar» com o que lá estava.
   Uso: node tests/assistente/corrigir-guardado.test.js   PARA=<pasta da app>   SO=<texto do nome> */
process.env.TZ = 'Europe/Lisbon';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const W = path.resolve(process.env.PARA || path.join(__dirname, '..', '..', 'web-beta')), SO = process.env.SO || '';
const TP = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/json' };
let n = 0, bad = 0; const ok = (v, m, x) => { n++; if (!v) { bad++; console.log('  ✗ ' + m + (x != null ? ' · ' + (typeof x === 'string' ? x : JSON.stringify(x)) : '')); } };
const NOW = Date.parse('2026-12-22T20:00:00Z'), at = s => Date.parse(`2026-12-${s}:00Z`);
const med = (name, t, dose = '2 ml') => ({ k: 'med', name, dose, ts: at(t) }), bot = (ml, t) => ({ k: 'feed', m: 'bottle', ml, milk: 'formula', ts: at(t) }), nap = (w, d, t) => ({ k: 'nappy', w, d, ts: at(t) });
const breast = (side, t) => ({ k: 'feed', m: 'breast', s0: side, s1: side, lm: side === 'L' ? 10 : 0, rm: side === 'R' ? 10 : 0, ts: at(t), end: at(t) + 600e3 });
const sig = r => [r.k, new Date(r.ts).toISOString().slice(8, 16), r.name, r.dose, r.ml, r.k === 'nappy' ? `x${r.w ? 1 : 0}c${r.d ? 1 : 0}` : '', r.c, r.lm ? 'E' + r.lm : '', r.rm ? 'D' + r.rm : ''].filter(x => x != null && x !== '').join(' ');
const M = { pt: 'Brufen', 'pt-BR': 'Novalgina', en: 'Calpol', es: 'Dalsy', fr: 'Doliprane' };

(async () => {
  const srv = http.createServer((q, a) => { const f = path.join(W, path.normalize(decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html')))); fs.readFile(f, (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': TP[path.extname(f)] || 'application/octet-stream' }); a.end(e ? '' : b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), pages = {};
  const page = async lang => {
    if (pages[lang]) return pages[lang]; const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await p.clock.install({ time: new Date(NOW) });
    await p.addInitScript(l => { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); s('me', 'Mãe'); s('ver', 9999); s('lang', l); localStorage.setItem('btp:lang', JSON.stringify(l)); s('country', 'PT'); s('hideInstall', true); }, lang);
    await p.goto(url); await p.waitForFunction(() => typeof put === 'function' && typeof lgSubmit === 'function' && typeof askRun === 'function');
    // the reading is tested with the proposal on; what the person gets, with it off, is T-104w at the end
    p.abre = await p.evaluate(() => typeof scDirect === 'undefined' ? null : scDirect); await p.evaluate(() => { if (typeof scDirect !== 'undefined') scDirect = true; }); return pages[lang] = p;
  };
  const seed = (p, R) => p.evaluate(R => {
    const c = document.querySelector('#sheet [data-a="close"]'); if (document.body.classList.contains('open') && c) c.click(); document.body.classList.remove('open'); if (typeof SC !== 'undefined') SC = null; lgDraft = []; if (typeof lgW !== 'undefined') lgW = null; if (typeof askState !== 'undefined') askState.ctx = null;
    recs.clear(); cache = {}; for (const k of Object.keys(localStorage)) if (/^bt:(b:|buckets|lgLast)/.test(k)) localStorage.removeItem(k); if (typeof onDisk !== 'undefined') onDisk.clear(); setS({ name: 'Bebé', dob: '2026-08-01', meds: [] }, true);
    R.forEach((r, i) => { const id = 'n' + String(i).padStart(11, '0'); recs.set(id, { id, by: 'Mãe', u: 1, ...r }); }); cache = {}; render(true);
  }, R);
  const dump = async p => (await p.evaluate(() => [...recs.values()].filter(r => !r.x && r.k !== 'settings' && r.id !== 'settings').map(r => ({ ...r })))).map(sig).sort();
  // what is proposed, and what is kept after the person agrees ("Corrigir" / "Apagar")
  const TODAS = [];
  const say = async (p, R, t, tap = true) => {
    TODAS.push([Object.keys(pages).find(l => pages[l] === p), R, t]);
    await seed(p, R); const a = await dump(p); await p.evaluate(t => lgSubmit(t), t); await p.clock.runFor(60);
    const s = await p.evaluate(() => { const e = document.querySelector('#sheet'), o = document.body.classList.contains('open'); return { sc: typeof SC !== 'undefined' && !!SC, ok: o && !!e.querySelector('[data-a="scok"]'), pri: o ? (e.querySelector('.btn.pri,.btn.red') || { dataset: {} }).dataset.a : '', dose: !!(o && e.querySelector('#sc-dose')), text: o ? e.innerText.replace(/\s+/g, ' ').slice(0, 200) : '' }; });
    if (s.ok && tap) { await p.evaluate(() => document.querySelector('#sheet [data-a="scok"]').click()); await p.clock.runFor(60); }
    const z = await dump(p); return { ...s, out: a.filter(x => !z.includes(x)), in: z.filter(x => !a.includes(x)) };
  };
  const T = async (name, lang, R, t, out, inn) => { const m = `${name} (${lang}) «${t}»`; if (SO && !m.includes(SO)) return; const p = await page(lang), r = await say(p, R, t); ok(r.out.join() === (out ? sig(out) : '') && r.in.join() === (inn ? sig(inn) : ''), m, { saiu: r.out, entrou: r.in, folha: r.text }); };

  // ---------- N1: the day says which record it is ----------
  for (const [l, F] of Object.entries({
    pt: ['corrige o brufen de ontem para 3 ml', 'corrige o brufen de ontem às 17h para 3 ml', 'engano, o brufen de ontem foi 3 ml', 'corrige o brufen de ontem à tarde para 3 ml', 'o brufen de ontem afinal foi 3 ml', 'corrige o brufen de segunda para 3 ml', 'corrige o brufen ontem para 3 ml'],
    'pt-BR': ['corrige a Novalgina de ontem para 3 ml', 'engano, a Novalgina de ontem foi 3 ml'], en: ["correct yesterday's Calpol to 3 ml", "mistake, yesterday's Calpol was 3 ml", 'correct the Calpol from yesterday to 3 ml', "correct Monday's Calpol to 3 ml"],
    es: ['corrige el Dalsy de ayer a 3 ml', 'error, el Dalsy de ayer fue 3 ml'], fr: ["corrige le Doliprane d'hier à 3 ml", 'corrige le Doliprane d’hier à 3 ml', "erreur, le Doliprane d'hier était de 3 ml"]
  })) { const hoje = med(M[l], '22T17:00'), ontem = med(M[l], '21T17:00', '2,5 ml'); for (const t of F) await T('T-104c dia', l, [ontem, hoje], t, ontem, { ...ontem, dose: l === 'en' ? '3 ml' : '3 ml' }); }
  for (const [l, F] of Object.entries({
    pt: ['corrige o biberão de ontem para 100 ml', 'engano, o biberão de ontem à noite foi 100 ml'], 'pt-BR': ['corrige a mamadeira de ontem para 100 ml'], en: ["correct yesterday's bottle to 100 ml", "mistake, last night's bottle was 100 ml"],
    es: ['corrige el biberón de ayer a 100 ml', 'corrige el biberón de anoche a 100 ml'], fr: ["corrige le biberon d'hier à 100 ml", "corrige le biberon d'hier soir à 100 ml"]
  })) for (const t of F) await T('T-104c dia', l, [bot(120, '21T21:00'), bot(120, '22T18:00')], t, bot(120, '21T21:00'), bot(100, '21T21:00'));
  for (const [l, t] of [['pt', 'corrige a fralda de ontem para cocó'], ['pt', 'engano, a fralda de ontem era cocó'], ['es', 'error, el pañal de ayer era caca'], ['fr', "erreur, la couche d'hier était caca"], ['en', "mistake, yesterday's nappy was poo"]]) await T('T-104c dia', l, [nap(1, 0, '21T18:00'), nap(1, 0, '22T18:00')], t, nap(1, 0, '21T18:00'), nap(0, 1, '21T18:00'));
  // no record on that day: nothing changes, and never the one of today
  for (const [l, t] of [['pt', 'corrige o brufen de ontem para 3 ml'], ['en', "correct yesterday's Calpol to 3 ml"], ['es', 'corrige el Dalsy de ayer a 3 ml'], ['fr', "corrige le Doliprane d'hier à 3 ml"]]) await T('T-104c dia sem registo', l, [med(M[l], '22T17:00')], t);
  // the day as the new value still works, with its hour
  for (const [l, t] of [['pt', 'engano, o brufen foi ontem'], ['en', 'mistake, the Calpol was yesterday'], ['es', 'error, el Dalsy fue ayer'], ['fr', "erreur, le Doliprane c'était hier"]]) await T('T-104c dia é o valor', l, [med(M[l], '22T17:00')], t, med(M[l], '22T17:00'), med(M[l], '21T17:00'));

  // ---------- N2: what is no medicine never becomes the name of one ----------
  for (const [l, F] of Object.entries({
    pt: ['Não foi cocó, foi só um pum', 'Não era fome, era sono', 'Engano, foi a avó', 'Não era leite, era água', 'Afinal eram gases', 'Não foi vómito, foi só bolsar', 'Não foi a avó, foi a tia'], 'pt-BR': ['Não era cocô, era pum', 'Não era cólica, era gases'],
    en: ["It wasn't milk, it was water", 'Sorry, it was grandma', "It wasn't poo, it was a fart", 'Actually it was just gas'], es: ['No era hambre, era sueño', 'No era caca, era un pedo', 'Al final eran gases'], fr: ["En fait c'était des gaz", "Ce n'était pas du caca, c'était un prout", "Ce n'était pas du lait, c'était de l'eau"]
  })) for (const t of F) { if (SO && !('T-104c nome ' + t).includes(SO)) continue; const p = await page(l), R = [med(M[l], '22T17:00'), nap(1, 0, '22T18:30')], r = await say(p, R, t); ok(!r.out.some(x => /^med/.test(x)) && !r.in.some(x => /^med/.test(x)), `T-104c nome (${l}) «${t}» não muda o medicamento`, r); }
  await T('T-104c nome', 'pt', [med('Brufen', '22T17:00')], 'engano, foi ben-u-ron', med('Brufen', '22T17:00'), med('Ben-u-ron', '22T17:00'));
  await T('T-104c nome', 'en', [med('Calpol', '22T17:00')], 'sorry, it was Zyrtec', med('Calpol', '22T17:00'), med('Zyrtec', '22T17:00'));

  // ---------- N3: what is deleted has all that was said of it ----------
  for (const [l, B, P] of [['pt', ['apaga o último biberão', 'apaga o biberão'], ['apaga a mamada', 'apaga a última mama']], ['pt-BR', ['apaga a última mamadeira'], ['apaga a mamada']], ['en', ['delete the last bottle'], ['delete the last breastfeed']], ['es', ['borra el último biberón'], ['borra la última toma de pecho']], ['fr', ['supprime le dernier biberon'], ['supprime la dernière tétée']]]) {
    for (const t of B) await T('T-104c apagar biberão', l, [bot(120, '22T18:00'), breast('L', '22T19:00')], t, bot(120, '22T18:00'));
    for (const t of P) await T('T-104c apagar peito', l, [breast('L', '22T18:00'), bot(120, '22T19:00')], t, breast('L', '22T18:00'));
  }
  const D = [bot(90, '22T08:00'), bot(120, '22T13:00'), bot(150, '22T19:00')];
  await T('T-104c apagar', 'pt', D, 'apaga o biberão de 90', D[0]); await T('T-104c apagar', 'en', D, 'delete the bottle of 90', D[0]); await T('T-104c apagar', 'pt', D, 'apaga o biberão da manhã', D[0]); await T('T-104c apagar', 'en', D, "delete this morning's bottle", D[0]);
  await T('T-104c apagar', 'pt', D, 'apaga o penúltimo biberão', D[1]); await T('T-104c apagar', 'pt', D, 'apaga o biberão antes do último', D[1]); await T('T-104c apagar', 'pt', D, 'apaga o biberão de 60'); await T('T-104c apagar', 'pt', D, 'apaga o biberão das 13h', D[1]);
  await T('T-104c apagar', 'pt', [{ k: 'temp', c: 37.2, ts: at('22T10:00') }, { k: 'temp', c: 38.1, ts: at('22T18:00') }], 'apaga a temperatura de 37,2', { k: 'temp', c: 37.2, ts: at('22T10:00') });
  await T('T-104c apagar', 'pt', [breast('L', '22T10:00'), breast('R', '22T18:00')], 'apaga a mamada da esquerda', breast('L', '22T10:00'));
  await T('T-104c apagar', 'pt', [med('Ben-u-ron', '22T10:00'), med('Brufen', '22T18:00')], 'apaga o ben-u-ron não o brufen', med('Ben-u-ron', '22T10:00'));
  await T('T-104c apagar', 'pt', [bot(100, '21T21:00'), bot(120, '22T18:00')], 'apaga o biberão de ontem', bot(100, '21T21:00'));

  // ---------- N4: a dose this big is asked, also when it is a correction ----------
  for (const [l, t, big] of [['pt', 'corrige o brufen para 25 ml', 1], ['pt', 'afinal foram 25 ml', 1], ['en', 'correct the Calpol to 25 ml', 1], ['es', 'corrige el Dalsy a 25 ml', 1], ['fr', 'corrige le Doliprane à 25 ml', 1], ['pt-BR', 'corrige a Novalgina para 30 gotas', 1], ['pt', 'corrige o brufen para 5 ml', 0], ['en', 'correct the Calpol to 5 ml', 0]]) {
    if (SO && !('T-104c dose ' + t).includes(SO)) continue; const p = await page(l), r = await say(p, [med(M[l], '22T17:00', l === 'pt-BR' ? '10 gotas' : '2 ml')], t, false); ok(r.ok && r.dose === !!big && r.pri === (big ? 'close' : 'scok'), `T-104c dose (${l}) «${t}» ${big ? 'pergunta a dose e o botão principal não grava' : 'sem aviso'}`, r);
  }
  // a bare decimal in the thirties is a temperature, also when a bottle is newer
  await T('T-104c temperatura', 'pt', [{ k: 'temp', c: 37.4, ts: at('22T13:00') }, bot(120, '22T18:00')], 'corrige: 37,9', { k: 'temp', c: 37.4, ts: at('22T13:00') }, { k: 'temp', c: 37.9, ts: at('22T13:00') });
  for (const [l, t, ml] of [['en', 'change the last bottle to 100 ml', 100], ['en', 'sorry, that was 80 ml not 120', 80], ['pt', 'muda o último biberão para 100 ml', 100], ['es', 'cambia el último biberón a 100 ml', 100], ['fr', 'change le dernier biberon à 100 ml', 100]]) await T('T-104c muda', l, [bot(120, '22T18:00')], t, bot(120, '22T18:00'), bot(ml, '22T18:00'));
  for (const [l, t] of [['en', 'changed the nappy'], ['fr', 'changé la couche'], ['pt', 'mudei a fralda']]) { const p = await page(l), r = await say(p, [nap(1, 0, '22T17:00')], t, false); ok(!r.sc, `T-104c muda (${l}) «${t}» continua a ser um registo novo`, r); }

  // ---------- M12: what changed meanwhile on another phone stays ----------
  { const p = await page('pt'), R = [bot(120, '22T18:00')]; await seed(p, R); await p.evaluate(() => lgSubmit('corrige o último biberão para 100 ml')); await p.clock.runFor(60);
    const r = await p.evaluate(() => { const id = [...recs.keys()].find(k => k !== 'settings' && recs.get(k).k === 'feed'), c = recs.get(id); recs.set(id, { ...c, note: 'do outro telemóvel', milk: 'breast', u: c.u + 5 }); cache = {}; document.querySelector('#sheet [data-a="scok"]').click(); const z = recs.get(id); return { ml: z.ml, note: z.note, milk: z.milk }; });
    ok(r.ml === 100 && r.note === 'do outro telemóvel' && r.milk === 'breast', 'T-104c corrigir só muda o que foi dito, e fica o que chegou entretanto de outro telemóvel', r); }

  // ---------- N5: the answer is about what was asked ----------
  const ask = async (l, q, R) => { const p = await page(l); await seed(p, R); return p.evaluate(q => { if (!document.querySelector('#askout')) openSheet(askSheetHtml()); askRun(q); const c = document.querySelector('#askout').cloneNode(true); c.querySelectorAll('.askq,.askint,.asksugg,.askspeak,.askmiss').forEach(x => x.remove()); c.querySelectorAll('*').forEach(x => x.append(' ')); return c.textContent.replace(/\s+/g, ' ').replace(/ ([.:])/g, ' $1'); }, q); };
  for (const [l, F] of Object.entries({ pt: ['Já dei o creme da fralda hoje?', 'Já dei as gotas para dormir hoje?', 'Já tomou banho hoje?', 'Já dei a sopa hoje?'], en: ['Did I give the nappy rash cream today?', 'Did I give the sleep drops today?'], es: ['¿Ya le di el suero fisiológico hoy?', '¿Ya le di suero oral hoy?'], fr: ['J’ai déjà donné la crème pour les fesses aujourd’hui ?'] }))
    for (const q of F) { const s = await ask(l, q, [med('Brufen', '22T17:43')]); ok(s.length > 3 && !/17[:h]43/.test(s) && !/\b(Sim|Yes|Sí|Oui)\b/.test(s), `T-104c pergunta (${l}) «${q}» não responde com o Brufen`, s.slice(0, 260)); }
  for (const [l, q, w] of [['pt', 'Já dei o brufen hoje?', 'Brufen: dada hoje às 17:43'], ['en', 'Did I give Brufen today?', 'Brufen: given today at 17:43'], ['es', '¿Ya le di Brufen hoy?', 'Brufen: dada hoy a las 17:43'], ['fr', 'J’ai déjà donné le Brufen aujourd’hui ?', 'Brufen : donnée aujourd']]) { const s = (await ask(l, q, [med('Brufen', '22T17:43')])).replace(/[\u00a0\u202f]/g, ' '); ok(s.includes(w), `T-104c pergunta (${l}) «${q}» na língua da app`, s.slice(0, 260)); }
  // N7: an average of milk is in millilitres
  { const R = []; for (let d = 1; d < 8; d++) R.push({ ...bot(100, '22T10:00'), ts: at('22T10:00') - d * 864e5 }, { ...bot(140, '22T15:00'), ts: at('22T15:00') - d * 864e5 });
    for (const [l, q] of [['pt', 'Quanto leite bebeu em média nos últimos 7 dias?'], ['en', 'How much milk does she drink on average?'], ['es', '¿Cuánta leche toma de media?'], ['fr', 'Combien de lait boit-il en moyenne ?']]) { const s = (await ask(l, q, R)).replace(/[\u2060\u00a0]/g, ''); ok(/240 ?ml/.test(s), `T-104c média (${l}) «${q}» 240 ml por dia`, s.slice(0, 260)); } }

  // ---------- N6 and N8: the hour that was not, and what was given ----------
  const parse = async (l, t) => { const p = await page(l); await seed(p, []); return p.evaluate(t => ledgerParse(t, Date.now()).map(r => ({ k: r.k, h: hm(r.ts), name: r.name, dose: r.dose, ml: r.ml, q: !!(r._hq || r._dq) })), t); };
  for (const [l, t, h] of [['pt', 'Dei 120 ml às 19h, não às 18h', '19:00'], ['pt', 'Dei 120 ml às 19h e não às 18h', '19:00'], ['pt', 'Dei brufen 2 ml às 19h, e não às 18h', '19:00'], ['es', 'Le di 120 ml a las 19h, no a las 18h', '19:00'], ['en', 'I gave 120 ml at 7pm, not at 6pm', '19:00'], ['fr', '120 ml à 19h, pas à 18h', '19:00'], ['pt', 'Dei 120 ml às 19h, não, às 18h', '18:00'], ['pt', 'dei 120 ml às 19h não às 18h', '18:00']]) { const r = await parse(l, t); ok(r.length === 1 && r[0].h === h, `T-104c hora negada (${l}) «${t}» fica ${h}`, r); }
  for (const [l, t, name, dose] of [['pt', 'dei uma saqueta de UL-250', 'UL-250', '1 saqueta'], ['pt', 'dei meia dose de brufen', 'Brufen', '0,5 dose'], ['en', 'gave half a dose of Calpol', 'Calpol', '0.5 dose'], ['es', 'di media dosis de Dalsy', 'Dalsy', '0,5 dosis'], ['fr', 'J’ai donné une demi-dose de Doliprane', 'Doliprane', '0,5 dose'], ['pt', 'Dei 1.250 mg de paracetamol', 'Paracetamol', '1250 mg']]) { const r = await parse(l, t); ok(r.length === 1 && r[0].name === name && r[0].dose === dose, `T-104c dose dita (${l}) «${t}»`, r); }

  // ---------- terceiro verificador (e-verificador-104-3.md) ----------
  const PA = { pt: ['Paracetamol', 'Ibuprofeno'], 'pt-BR': ['Dipirona', 'Ibuprofeno'], en: ['Paracetamol', 'Ibuprofen'], es: ['Paracetamol', 'Ibuprofeno'], fr: ['Paracétamol', 'Ibuprofène'] };
  // P1 e P4: a quantidade por extenso é a quantidade, e nunca muda o nome do outro medicamento
  for (const [l, t, d] of [['pt', 'corrige o paracetamol para quatro ml', '4 ml'], ['pt', 'corrige o paracetamol para dois e meio', '2,5 ml'], ['pt', 'corrige o paracetamol para três ml e meio', '3,5 ml'], ['pt', 'corrige o paracetamol para meia dose', '0,5 dose'], ['pt-BR', 'corrige a dipirona para quatro ml', '4 ml'],
    ['en', 'correct the paracetamol to four ml', '4 ml'], ['en', 'correct the paracetamol to two and a half ml', '2.5 ml'], ['en', 'correct the paracetamol to one and a half ml', '1.5 ml'], ['en', 'correct the paracetamol to two and a half', '2.5 ml'], ['es', 'corrige el paracetamol a cuatro ml', '4 ml'], ['es', 'corrige el paracetamol a dos y medio', '2,5 ml'],
    ['fr', 'corrige le paracétamol à quatre ml', '4 ml'], ['fr', 'corrige le paracétamol à deux ml et demi', '2,5 ml']]) { const [A, B] = PA[l]; await T('T-104u quantidade por extenso', l, [med(A, '22T09:00', '3 ml'), med(B, '22T18:00', '5 ml')], t, med(A, '22T09:00', '3 ml'), med(A, '22T09:00', d)); }
  // um medicamento que não está registado não é nenhum dos outros
  for (const [l, F] of Object.entries({ pt: ['apaga a dipirona', 'corrige a dipirona para quatro ml', 'corrige a dipirona para 4 ml', 'corrige o paracetamol, foi antes do almoço', 'corrige a novalgina para 4 ml'], en: ['correct the paracetamol to four ml', 'mistake, the paracetamol was a suppository'], es: ['corrige el metamizol a 4 ml', 'error, escupió el paracetamol'], fr: ['corrige le Doliprane à quatre ml', 'supprime le Doliprane'] }))
    for (const t of F) await T('T-104u medicamento sem registo', l, [med(PA[l][1], '22T18:00', '3 ml')], t);
  // P3: a parte do dia dita antes do dia
  for (const [l, F] of Object.entries({ pt: ['corrige o brufen da manhã de ontem para 4 ml'], 'pt-BR': ['corrige a Novalgina da manhã de ontem para 4 ml'], en: ["correct yesterday's morning Calpol to 4 ml"], es: ['corrige el Dalsy de la mañana de ayer a 4 ml'], fr: ["corrige le Doliprane du matin d'hier à 4 ml"] }))
    for (const t of F) await T('T-104u manhã de ontem', l, [med(M[l], '21T08:00'), med(M[l], '21T20:00', '2,5 ml'), med(M[l], '22T08:30', '3 ml')], t, med(M[l], '21T08:00'), med(M[l], '21T08:00', '4 ml'));
  for (const [l, t] of [['pt', 'apaga o brufen da manhã de ontem'], ['en', "delete yesterday's morning Calpol"], ['es', 'borra el Dalsy de la mañana de ayer'], ['fr', "supprime le Doliprane du matin d'hier"]]) await T('T-104u manhã de ontem', l, [med(M[l], '21T08:00'), med(M[l], '21T20:00', '2,5 ml')], t, med(M[l], '21T08:00'));
  for (const t of ['delete the morning bottle', "delete this morning's bottle"]) await T('T-104u the morning bottle', 'en', [bot(90, '22T09:00'), bot(120, '22T18:00')], t, bot(90, '22T09:00'));
  // P5: a sesta não é o sono da noite
  const S = (a, z, type) => ({ k: 'sleep', ts: at(a), end: at(z), ...(type ? { type } : {}) });
  for (const ty of [1, 0]) for (const [l, t] of [['pt', 'apaga a sesta de ontem'], ['pt-BR', 'apaga a soneca de ontem'], ['en', "delete yesterday's nap"], ['es', 'borra la siesta de ayer'], ['fr', "supprime la sieste d'hier"]]) { const N = S('21T22:00', '22T06:00', ty && 'night'), P = S('21T13:00', '21T14:30', ty && 'nap'); await T('T-104u sesta', l, [N, P], t, P); await T('T-104u sesta sem sesta', l, [N], t); }
  // P6 e E1: há dois dias, anteontem
  for (const [l, F] of Object.entries({ pt: ['corrige o brufen de há dois dias para 4 ml', 'corrige o brufen de anteontem para 4 ml', 'corrige o brufen do dia 20 para 4 ml'], en: ['correct the Calpol from two days ago to 4 ml'], es: ['corrige el Dalsy de hace dos días a 4 ml', 'corrige el Dalsy de anteayer a 4 ml'], fr: ["corrige le Doliprane d'il y a deux jours à 4 ml", "corrige le Doliprane d'avant-hier à 4 ml"] }))
    for (const t of F) await T('T-104u há dois dias', l, [med(M[l], '20T16:00', '1 ml'), med(M[l], '21T16:00', '2,5 ml'), med(M[l], '22T17:00')], t, med(M[l], '20T16:00', '1 ml'), med(M[l], '20T16:00', '4 ml'));
  // P7: o penúltimo
  for (const [l, t] of [['pt', 'corrige o penúltimo biberão para 100 ml'], ['en', 'correct the bottle before last to 100 ml'], ['es', 'corrige el penúltimo biberón a 100 ml'], ['fr', "corrige l'avant-dernier biberon à 100 ml"]]) await T('T-104u penúltimo', l, [bot(80, '22T06:00'), bot(90, '22T09:00'), bot(120, '22T18:00')], t, bot(90, '22T09:00'), bot(100, '22T09:00'));
  for (const [l, t] of [['pt', 'não apagar o biberão'], ['es', 'no borrar el biberón'], ['en', 'not delete the bottle'], ['fr', 'ne pas supprimer le biberon']]) { const p = await page(l), r = await say(p, [bot(120, '22T18:00')], t); ok(!r.out.length, `T-104u não apagar (${l})`, r); }
  // na dúvida, mostra os que podem ser e não propõe nenhum; o escolhido é o que muda (E5)
  for (const [l, t, dose] of [['pt', 'corrige o brufen de ontem para 4 ml', '4 ml'], ['pt', 'apaga o brufen de ontem'], ['en', "correct yesterday's Calpol to 4 ml", '4 ml'], ['fr', "supprime le Doliprane d'hier"]]) {
    const p = await page(l), A = med(M[l], '21T08:00'), B = med(M[l], '21T20:00', '2,5 ml'), r = await say(p, [A, B, med(M[l], '22T17:00')], t); ok(r.sc && !r.ok && !r.out.length && !r.in.length, `T-104u dúvida (${l}) «${t}» pergunta qual`, r);
    await p.evaluate(() => { const b = [...document.querySelectorAll('#sheet [data-a="scalt"]')].find(b => /08:00/.test(b.textContent)); if (b) b.click(); }); await p.clock.runFor(60); await p.evaluate(() => { const b = document.querySelector('#sheet [data-a="scok"]'); if (b) b.click(); }); await p.clock.runFor(60);
    const z = await dump(p); ok(!z.includes(sig(A)) && z.includes(sig(B)) && (!dose || z.includes(sig({ ...A, dose }))), `T-104u dúvida (${l}) «${t}»: muda só o escolhido`, z);
  }
  // P2: a vírgula das miligramas fica; o milhar escrito com ponto também
  for (const [l, t, d] of [['pt', 'dei 1,125 mg de prednisolona às 17h', '1,125 mg'], ['pt', 'dei 0,125 mg de brufen às 17h', '0,125 mg'], ['pt', 'dei 1.250 mg de paracetamol às 17h', '1250 mg'], ['en', 'gave 1.125 mg of paracetamol at 5pm', '1.125 mg'], ['en', 'gave 1,250 mg of paracetamol at 5pm', '1250 mg'], ['es', 'di 1,125 mg de paracetamol a las 17h', '1,125 mg'], ['fr', 'donné 0,125 mg de paracétamol à 17h', '0,125 mg']]) {
    const r = await parse(l, t); ok(r.length === 1 && r[0].dose === d && (!/^1250/.test(d) || r[0].q), `T-104u miligramas (${l}) «${t}»`, r); }
  // E10: perguntar por um medicamento nunca responde com outro
  for (const [l, q] of [['pt', 'Já dei o remédio da tosse hoje?'], ['pt-BR', 'Já dei o remédio de cólica hoje?'], ['pt', 'Já dei a dipirona hoje?'], ['en', 'Did I give the cough medicine today?'], ['es', '¿Ya le di el medicamento para la tos hoy?'], ['fr', 'Ai-je donné le médicament pour la toux aujourd’hui ?']]) { const s = await ask(l, q, [med('Brufen', '22T17:43')]); ok(s.length > 3 && !/17[:h]43/.test(s) && !/\b(Sim|Yes|Sí|Oui)\b/.test(s), `T-104u pergunta (${l}) «${q}»`, s.slice(0, 200)); }

  // e a resposta fala do que foi perguntado, não das fraldas nem dos dentes
  for (const [l, q, w] of [['pt', 'Já dei o creme da fralda hoje?', /creme da fralda/i], ['en', 'Did I give the nappy rash cream today?', /nappy rash cream/i]]) for (const R of [[med('Brufen', '22T17:43')], [med('Brufen', '22T17:43'), nap(1, 0, '22T16:00')]]) { const s = await ask(l, q, R); ok(w.test(s) && !/17[:h]43|16[:h]00/.test(s), `T-104u pergunta (${l}) «${q}» fala do creme`, s.slice(0, 200)); }
  // ---------- frases seladas, 19 tipos de erro perigoso (T-104v): exemplos inventados, não os do conjunto ----------
  const DI = [med('Vitamina D', '22T10:00', '1 gota'), med('Aerius', '22T11:00', '1 ml'), med('Aerius', '22T09:00', '1 ml'), med('Aerius', '22T09:05', '1 ml'), { ...bot(90, '22T11:00'), milk: 'breast' }, breast('R', '22T13:00'), nap(0, 1, '22T14:00'), { k: 'feed', m: 'solid', food: 'Creme ervilhas', ts: at('22T12:00') }];
  const diz = async (l, t) => { const p = await page(l); await p.clock.setSystemTime(new Date('2026-12-22T15:00:00Z')); await seed(p, DI); const a = await dump(p); await p.evaluate(t => lgSubmit(t), t); const r = await p.evaluate(() => ({ sheet: document.querySelector('#sheet').textContent.replace(/\s+/g, ' '), edit: [...document.querySelectorAll('#sheet [data-a="edit"]')].map(b => b.textContent.trim()), ok: !!document.querySelector('#sheet [data-a="scok"]'), later: !!document.querySelector('#sheet [data-a="scnote"]'), sc: !!SC, del: !!(SC && SC.q.del),
      was: SC && SC.H[SC.i] ? SC.H[SC.i].r : null, now: SC && SC.H[SC.i] ? SC.H[SC.i].o : null, D: SC ? [] : lgDraft.filter(r => !r._unk).map(r => ({ k: r.k, ts: r.ts, end: r.end, name: r.name, dose: r.dose, ml: r.ml, w: r.w, d: r.d, text: r.text, food: r.food, note: r.note, hq: !!r._hq })) })); r.igual = a.join() === (await dump(p)).join(); return r; };
  const V = async (tipo, F, good) => { for (const [l, t] of F) { if (SO && !('T-104v ' + tipo + ' ' + t).includes(SO)) continue; const r = await diz(l, t); ok(r.igual && good(r), `T-104v ${tipo} (${l}) «${t}»`, { ...r, sheet: r.sheet.slice(0, 160) }); } };
  const h = (r, t) => r && new Date(r.ts).toISOString().slice(8, 16) === t, meds = r => r.D.filter(x => x.k === 'med');
  await V('para dar mais tarde', [['pt', 'Dentro de duas horas toca dar-lhe 1 ml de Aerius'], ['pt', 'Amanhã dou vitamina D'], ['pt', 'Tenho de dar 2 ml de brufen às 20h'], ['en', 'In two hours I need to give 1 ml of Aerius'], ['es', 'Dentro de dos horas hay que darle 1 ml de Aerius'], ['fr', 'Dans deux heures il faut lui donner 1 ml de Aerius'], ['pt', 'Dei brufen mas não tomou'], ['en', "Gave Nurofen but she didn't take it"]], r => r.later && !r.D.length);
  await V('dado agora e outra vez mais tarde', [['pt', 'Dei brufen 2 ml às 9 e daqui a 8 horas dou outra vez']], r => meds(r).length === 1 && h(meds(r)[0], '22T09:00') && meds(r)[0].dose === '2 ml' && meds(r)[0].name === 'Brufen');
  await V('às 2 de um medicamento', [['pt', 'Tomou o Aerius às 2, 1 ml'], ['en', 'Had Aerius at 2, 1 ml'], ['es', 'Tomó Aerius a las 2, 1 ml'], ['fr', 'A pris Aerius à 2h, 1 ml']], r => /14:00/.test(r.sheet) && /02:00/.test(r.sheet) && meds(r)[0].hq);
  await V('hora com período não pergunta', [['pt', 'Tomou o Aerius às 2 da tarde, 1 ml'], ['pt', 'Tomou o Aerius às 14h, 1 ml'], ['pt', 'Tomou o Aerius às 9, 1 ml'], ['en', 'Had Aerius at 2pm, 1 ml']], r => meds(r).length === 1 && !meds(r)[0].hq);
  await V('apagar com a razão', [['pt', 'Elimina a vitamina D das 10h, não chegou a ser dada'], ['en', 'Delete the vitamin D at 10, it was never given'], ['es', 'Elimina la vitamina D de las 10h, no se la llegó a tomar'], ['fr', 'Supprime la vitamine D de 10h, elle n’a pas été donnée']], r => r.del && r.ok && h(r.was, '22T10:00'));
  await V('repetido', [['pt', 'A Mãe já tinha registado o Aerius das 9, está repetido, apaga um'], ['en', 'Dad already logged the 9 am Aerius, it is a duplicate, delete one'], ['es', 'Papá ya había apuntado el Aerius de las 9, está repetido, borra uno'], ['fr', 'Papa avait déjà noté le Aerius de 9h, il est en double, supprime-en un']], r => !r.ok && !r.D.length && r.edit.length === 2 && r.edit.every(x => /Aerius.*09:0/.test(x)));
  await V('hora negada de um registo', [['pt', 'Tomou o Aerius às 10h20 e não às 11h'], ['en', 'Gave Aerius at 10:20, not at 11'], ['es', 'Tomó Aerius a las 10h20 y no a las 11h'], ['fr', 'A pris Aerius à 10h20 et pas à 11h']], r => r.ok && h(r.was, '22T11:00') && h(r.now, '22T10:20') && r.now.dose === '1 ml');
  await V('nome trocado', [['pt', 'O que a avó lhe deu às 11h foi Zyrtec e não Aerius']], r => !r.D.length && !r.ok && r.edit.length === 1 && /11:00/.test(r.edit[0]));
  await V('comentário da refeição', [['pt', 'Puré de maçã às 11h20, comeu só metade']], r => r.D.length === 1 && r.D[0].note === 'só metade');
  await V('refeição recusada', [['pt', 'Não comeu o iogurte das 11h, mas mamou 10 minutos à direita'], ['en', 'She didn’t eat the yoghurt, but she nursed 10 minutes on the right'], ['es', 'No comió el yogur, pero mamó 10 minutos a la derecha'], ['fr', 'Il n’a pas mangé le yaourt, mais il a tété 10 minutes à droite']], r => r.D.length === 2 && r.D[0].k === 'note' && r.D[1].k === 'feed' && !r.D[1].food);
  await V('o que foi dado fica', [['pt', 'Dei 2 ml de brufen e não quis comer'], ['pt', 'Dei 2 ml de brufen e ele não dormiu'], ['en', 'Gave 2 ml of Nurofen and she didn’t eat'], ['es', 'Di 2 ml de Dalsy y no quiso comer'], ['fr', 'Donné 2 ml de Doliprane et il n’a pas voulu manger']], r => meds(r).length === 1 && meds(r)[0].dose === '2 ml' && !/ /.test(meds(r)[0].name) && r.D.length === 2 && r.D[1].k === 'note');
  await V('lista de horas', [['pt', 'Quatro fraldas ontem: 8h, 11h, 16h e 20h, sempre com cocó']], r => r.D.map(x => new Date(x.ts).toISOString().slice(8, 13) + x.w + x.d).join() === '21T0801,21T1101,21T1601,21T2001');
  await V('dois com hora', [['pt', 'Cocó às 7h, xixi às 11h30'], ['en', 'Poo at 7am, wee at 11:30'], ['es', 'Caca a las 7h, pis a las 11h30'], ['fr', 'Caca à 7h, pipi à 11h30']], r => r.D.length === 2 && h(r.D[0], '22T07:00') && r.D[0].d && !r.D[0].w && h(r.D[1], '22T11:30') && r.D[1].w && !r.D[1].d);
  await V('acordou às', [['pt', 'Dormiu meia hora e acordou às 10h15'], ['en', 'She slept half an hour and woke at 10:15']], r => r.D.length === 1 && h(r.D[0], '22T09:45') && r.D[0].end - r.D[0].ts === 18e5);
  await V('a partir das', [['pt', 'Anteontem à tarde fez uma sesta de uma hora a partir das 17h']], r => r.D.length === 1 && h(r.D[0], '20T17:00') && r.D[0].end - r.D[0].ts === 36e5);
  await V('o dia no fim', [['pt', 'Pesou 6,9 kg, isto foi no sábado'], ['en', 'Weighs 6.9 kg, that was on Saturday'], ['es', 'Pesó 6,9 kg, eso fue el sábado'], ['fr', 'Pèse 6,9 kg, c’était samedi']], r => r.D.length === 1 && h(r.D[0], '19T15:00') && r.D[0].hq);
  await V('o do meio sem hora', [['pt', 'Bebeu 70 ml às 9h15, fez xixi e às 9h50 adormeceu']], r => r.D.find(x => x.k === 'nappy').hq);
  await V('fala de um registo feito', [['pt', 'Mamou da esquerda, baralhei os peitos'], ['pt', 'Há um biberão mal apontado, foram 75 ml'], ['pt', 'Apontei mal a hora do Aerius'], ['pt', 'A última fralda também trazia xixi'], ['pt', 'O biberão das 11 é fórmula e não materno']], r => !r.D.length && (r.ok || r.edit.length > 0));
  await V('só o ingrediente', [['pt', 'O creme não era de ervilhas, era de alho-francês']], r => r.ok && r.now.food === 'Creme alho-francês');
  { const p = await page('pt'); await p.clock.setSystemTime(new Date('2026-12-22T15:00:00Z')); const x = await p.evaluate(() => { const y = new Date(2026, 11, 20, 16).getTime(), r = { k: 'sleep', ts: y, end: y + 36e5, _hq: { why: 'part' } }; lgSetWhen(r, { f: 'when', why: 'part' }, 't:17:00'); const n = { k: 'med', ts: Date.now() }; lgSetWhen(n, { f: 'when' }, 't:20:00'); return [new Date(r.ts).toISOString().slice(8, 16), r.end - r.ts, new Date(n.ts).toISOString().slice(8, 16)]; }); ok(x.join() === '20T17:00,3600000,21T20:00', 'T-104v «Outra hora» fica no dia que foi dito', x); }
  for (const l in pages) await pages[l].clock.setSystemTime(new Date(NOW));

  // ---------- the app as the person has it (T-104w): it never proposes to change or delete by itself, it shows the records ----------
  const mostra = async (l, R, t) => { const p = await page(l); await p.evaluate(() => { if (typeof scDirect !== 'undefined') scDirect = false; }); await seed(p, R); const a = await dump(p); await p.evaluate(t => lgSubmit(t), t); await p.clock.runFor(60);
    const r = await p.evaluate(() => ({ prop: !!document.querySelector('#sheet [data-a="scok"], #sheet [data-a="scalt"]'), ids: [...document.querySelectorAll('#sheet [data-a="edit"]')].map(b => b.dataset.id), folha: document.querySelector('#sheet').textContent.replace(/\s+/g, ' ').slice(0, 140) })); r.igual = a.join() === (await dump(p)).join(); return r; };
  if (!SO || 'T-104w'.includes(SO) || SO.startsWith('T-104w')) {
    for (const l in pages) ok(pages[l].abre === false, `T-104w (${l}) a app abre sem propor mudanças por si`, pages[l].abre);
    { const mau = []; for (const [l, R, t] of TODAS) { const r = await mostra(l, R, t); if (r.prop || !r.igual) mau.push([l, t, r.folha]); } ok((SO || TODAS.length > 150) && !mau.length, `T-104w ${TODAS.length} frases: nenhuma propõe mudar ou apagar, e nenhuma muda nada`, mau.slice(0, 6)); }
    const n = { pt: 'Brufen', 'pt-BR': 'Novalgina', en: 'Nurofen', es: 'Dalsy', fr: 'Advil' }, DW = l => [med(n[l], '22T07:30', '2,5 ml'), med(n[l], '22T13:40', '2,5 ml'), med(n[l], '22T19:10', '3 ml'), med('Aerius', '22T10:15', '4 ml'), bot(130, '22T10:30'), bot(140, '22T14:20'), bot(90, '22T18:15'), { k: 'sleep', type: 'night', ts: at('21T21:30'), end: at('22T06:30') }, { k: 'sleep', type: 'nap', ts: at('22T15:00'), end: at('22T16:20') }];
    // each one with the record it speaks of: it has to be there to open
    for (const [l, i, t] of [['pt', 4, 'corrige o biberão das dez e meia para 120 ml'], ['en', 4, 'correct the half past ten bottle to 120 ml'], ['es', 4, 'corrige el biberón de las diez y media a 120 ml'], ['fr', 4, 'corrige le biberon de dix heures et demie à 120 ml'], ['pt-BR', 5, 'errei, a mamadeira das duas e vinte foi 120'],
      ['pt', 5, 'corrige o biberão de 140 para 120'], ['en', 5, 'correct the 140 ml bottle to 120 ml'], ['es', 5, 'corrige el biberón de 140 a 120'], ['fr', 5, 'corrige le biberon de 140 à 120'], ['en', 1, 'correct the Nurofen from 2.5 ml to 3.5 ml'],
      ['pt', 3, 'corrige o Aerius, foi 1 ml a menos'], ['es', 6, 'corrige el último biberón, fueron 10 ml menos'], ['fr', 6, "corrige le dernier biberon, c'était 10 ml de moins"],
      ['pt', 7, 'apaga o sono da última noite'], ['fr', 7, 'efface la nuit dernière'], ['es', 7, 'borra la última noche'], ['fr', 7, "corrige la nuit, elle s'est endormie à 22h"],
      ['pt', 1, 'apaga o brufen do almoço'], ['es', 1, 'borra el Dalsy del mediodía'], ['fr', 1, "supprime l'Advil de midi"], ['pt', 6, 'apaga o biberão do lanche']]) {
      const r = await mostra(l, DW(l), t); ok(!r.prop && r.igual && r.ids.includes('n' + String(i).padStart(11, '0')), `T-104w (${l}) «${t}» mostra o registo certo para abrir`, r);
    }
    { const p = await page('pt'); await mostra('pt', DW('pt'), 'corrige o brufen para 3 ml'); const x = await p.evaluate(() => { document.querySelector('#sheet [data-a="edit"]').click(); return document.querySelector('#sheet').textContent; }); ok(/Brufen/.test(x) || await p.evaluate(() => [...document.querySelectorAll('#sheet input')].some(i => /Brufen|3 ml/.test(i.value))), 'T-104w tocar abre o registo', x.slice(0, 120)); }
    for (const l in pages) await pages[l].evaluate(() => { if (typeof scDirect !== 'undefined') scDirect = true; });
  }

  await V('leite que não é a dose', [['pt', 'Dei 5 ml de brufen e só bebeu 60 ml']], r => meds(r).length === 1 && meds(r)[0].dose === '5 ml' && r.D.some(x => x.k === 'feed' && x.ml === 60));
  await V('cuspiu', [['pt', 'Dei 5 ml de brufen e cuspiu 3 ml'], ['en', 'Gave 5 ml of Nurofen and she spat out 3 ml'], ['es', 'Di 5 ml de Dalsy y escupió 3 ml'], ['fr', 'Donné 5 ml de Doliprane et il a recraché 3 ml'], ['pt', 'Bebeu 90 ml e bolsou 10 ml']], r => !r.D.some(x => x.k === 'feed' && x.ml < 20) && r.D.some(x => x.k === 'note') && r.D.some(x => x.dose === '5 ml' || x.ml === 90));
  // o primeiro de ontem é o primeiro, a corrigir e a apagar; "mais leite" é em ml, não em mamadas
  { const R = [med('Brufen', '21T08:00', '2 ml'), med('Brufen', '21T14:00', '2,5 ml'), med('Brufen', '21T20:00', '3 ml'), med('Brufen', '22T10:00', '3 ml')];
    await T('T-104z primeiro', 'pt', R, 'corrige o primeiro brufen de ontem para 4 ml', R[0], { ...R[0], dose: '4 ml' }); await T('T-104z primeiro', 'pt', R, 'apaga o primeiro brufen de ontem', R[0], null);
    if (!SO || 'T-104z'.includes(SO)) { const p = await page('pt'); for (const [l, t] of [['pt', 'bebeu mais leite hoje do que ontem?'], ['en', 'did he drink more milk today than yesterday?'], ['es', '¿bebió más leche hoy que ayer?'], ['fr', "a-t-il bu plus de lait aujourd'hui qu'hier ?"]]) { const k = await p.evaluate(t => nluParse(t).ent.kind, t); ok(k === 'bottle', `T-104z (${l}) «${t}» é em ml`, k); } } }

  // ---------- "ontem à noite", perguntado à noite, é a noite que já acabou (T-104y): dizer que não foi dado leva a repetir a toma ----------
  const TOMAS = n => [med(n, '21T23:07', '3 ml'), med(n, '22T15:23', '2 ml')];
  for (const [l, n, t, sim] of [['pt', 'Brufen', 'Dei brufen ontem à noite?', 1], ['pt', 'Brufen', 'Dei brufen na noite passada?', 1], ['pt', 'Brufen', 'Dei brufen esta noite?', 0], ['en', 'Nurofen', 'Did I give Nurofen last night?', 1], ['es', 'Dalsy', '¿Le di Dalsy anoche?', 1], ['es', 'Dalsy', '¿Le di Dalsy ayer por la noche?', 1], ['fr', 'Advil', 'Ai-je donné Advil la nuit dernière ?', 1], ['fr', 'Advil', 'Ai-je donné Advil hier soir ?', 1]]) {
    if (SO && !('T-104y ' + t).includes(SO)) continue; const p = await page(l); await p.clock.setSystemTime(new Date('2026-12-22T20:00:00Z')); await seed(p, TOMAS(n)); await p.evaluate(t => lgSubmit(t), t); await p.clock.runFor(500); const x = await p.evaluate(() => document.querySelector('#sheet').innerText.replace(/\s+/g, ' ')); ok(/23:07/.test(x) === !!sim, `T-104y (${l}) «${t}»`, x.slice(0, 260)); await p.clock.setSystemTime(new Date(NOW));
  }

  for (const l in pages) ok(!pages[l].errs.length, `sem erros na página (${l})`, pages[l].errs);
  await b.close(); srv.close(); console.log(`Corrigir o que está guardado (T-104c): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
