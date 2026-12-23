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
    await p.goto(url); await p.waitForFunction(() => typeof put === 'function' && typeof lgSubmit === 'function' && typeof askRun === 'function'); return pages[lang] = p;
  };
  const seed = (p, R) => p.evaluate(R => {
    const c = document.querySelector('#sheet [data-a="close"]'); if (document.body.classList.contains('open') && c) c.click(); document.body.classList.remove('open'); if (typeof SC !== 'undefined') SC = null; lgDraft = []; if (typeof lgW !== 'undefined') lgW = null; if (typeof askState !== 'undefined') askState.ctx = null;
    recs.clear(); cache = {}; for (const k of Object.keys(localStorage)) if (/^bt:(b:|buckets|lgLast)/.test(k)) localStorage.removeItem(k); if (typeof onDisk !== 'undefined') onDisk.clear(); setS({ name: 'Bebé', dob: '2026-08-01', meds: [] }, true);
    R.forEach((r, i) => { const id = 'n' + String(i).padStart(11, '0'); recs.set(id, { id, by: 'Mãe', u: 1, ...r }); }); cache = {}; render(true);
  }, R);
  const dump = async p => (await p.evaluate(() => [...recs.values()].filter(r => !r.x && r.k !== 'settings' && r.id !== 'settings').map(r => ({ ...r })))).map(sig).sort();
  // what is proposed, and what is kept after the person agrees ("Corrigir" / "Apagar")
  const say = async (p, R, t, tap = true) => {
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
  for (const l in pages) ok(!pages[l].errs.length, `sem erros na página (${l})`, pages[l].errs);
  await b.close(); srv.close(); console.log(`Corrigir o que está guardado (T-104c): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
