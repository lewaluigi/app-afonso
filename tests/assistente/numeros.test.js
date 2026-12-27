'use strict';
/* 104: números certos. Uso: node tests/assistente/numeros.test.js http://127.0.0.1:8080/
   1. Casos com o código T-xx da triagem (docs/auditoria/TRIAGEM.md): o que se lê no ecrã, no PDF, no resumo, na ligação e no assistente.
   2. Um cálculo independente, escrito de raiz a partir da descrição das regras e sem usar nada da app (conta minuto a minuto,
      em vez de juntar intervalos), comparado com o que sai na Semana, no Dia, no PDF, no resumo e no assistente em 200 conjuntos
      de dados aleatórios com sementes fixas. NUM_N muda o número de conjuntos; NUM_SO=casos ou NUM_SO=oraculo corre só uma parte. */
process.env.TZ = 'Europe/Lisbon';
const { chromium } = require('playwright');
const url = process.argv[2] || 'http://127.0.0.1:8080/', N = +process.env.NUM_N || 200, SO = process.env.NUM_SO || '';
let n = 0, bad = 0; const fails = [];
const ok = (v, m) => { n++; if (!v) { bad++; fails.push(m); if (bad <= 300) console.log('  ✗ ' + m); } };
const p2 = x => String(x).padStart(2, '0'), dmy = t => { const d = new Date(t); return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`; }, hm = t => { const d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
const clean = s => String(s).replace(/[\u2060\u200b]/g, '');

// ---------- the page ----------
async function open(b, lang, time) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  await ctx.route(u => u.hostname !== '127.0.0.1', r => { p.errs.push('pedido para fora: ' + r.request().url().split('?')[0]); return r.abort(); }); // nothing leaves this machine
  await p.clock.install({ time: new Date(time) });
  await p.addInitScript(l => { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); if (localStorage.getItem('bt:me')) return; s('me', 'Mãe'); s('ver', 9999); s('lang', l); s('country', 'PT'); s('hideInstall', true); }, lang);
  await p.goto(url); await p.waitForFunction(() => typeof put === 'function' && typeof askRun === 'function'); return p;
}
// Replaces all the records (what is on the phone goes too) and draws the screen again.
const seed = (p, recs0, settings) => p.evaluate(([R, s]) => {
  recs.clear(); cache = {}; for (const k of Object.keys(localStorage)) if (/^bt:(b:|buckets)/.test(k)) localStorage.removeItem(k); if (typeof onDisk !== 'undefined') onDisk.clear();
  setS(s, true); let i = 0; for (const r of R) recs.set(r.id || 'n' + i, { id: 'n' + String(i++).padStart(11, '0'), by: 'Mãe', u: 1, ...r }); cache = {};
  viewDay = day0(Date.now()); if (document.body.classList.contains('open')) closeSheet(); if (typeof askState !== 'undefined') askState.ctx = null; render(true);
}, [recs0, settings]);
const ask = (p, q) => p.evaluate(q => {
  askState.ctx = null; if (!document.querySelector('#askout')) openSheet(askSheetHtml()); askRun(q);
  const el = document.querySelector('#askout'), c = el.cloneNode(true); c.querySelectorAll('.askq,.askint,.asksugg,.askspeak,.askmiss').forEach(x => x.remove()); c.querySelectorAll('*').forEach(x => x.append(' '));
  return { all: c.textContent.replace(/\s+/g, ' ').replace(/[\u2060]/g, '').trim(), big: (el.querySelector('.askbig') || {}).textContent || '', period: (el.querySelector('.askint small') || {}).textContent || '', opts: [...el.querySelectorAll('.askopts button')].map(x => x.textContent), route: lgRoute(q), n: recs.size };
}, q);
// The PDF as it is written: text, page, place, size.
function pdfText(bytes) {
  const s = Buffer.from(bytes).toString('latin1'), pages = []; const W = { 0x80: '€', 0x85: '…', 0x95: '•', 0x96: '–', 0x97: '—', 0x9c: 'œ', 0x92: '’' };
  for (const st of s.matchAll(/stream\n([\s\S]*?)\nendstream/g)) { const it = []; for (const m of st[1].matchAll(/BT \/F(\d) ([\d.]+) Tf [\d. ]+ rg (-?[\d.]+) (-?[\d.]+) Td \(((?:\\.|[^\\)])*)\) Tj ET/g)) it.push({ b: m[1] === '2', size: +m[2], x: +m[3], y: 842 - m[4], t: m[5].replace(/\\(.)/g, '$1').replace(/[\x80-\x9f]/g, c => W[c.charCodeAt(0)] || '?') }); pages.push(it); }
  return pages;
}
const pdfOf = async (p, mode) => pdfText(await p.evaluate(m => { let o = null; const f = pdfDoc; return Array.from(buildReport(m)); }, mode));
const pdfAll = pages => pages.flat().map(i => i.t).join('\n');
// the cells on the same line of the PDF as the first text that fits
const rowAt = (pages, f) => { for (const pg of pages) { const a = pg.find(f); if (a) return pg.filter(i => Math.abs(i.y - a.y) < 1).sort((x, y) => x.x - y.x).map(i => i.t).filter(t => t !== ''); } return []; };
// A tap as a person does it: when the screen has stopped moving and the button is in sight, not behind the bar below.
// Without this, 1.6 of the 2 s went on tries during the entry animation and on a wait behind the bar (52106075021). The limit is the same.
const tap = async (p, sel) => {
  await p.evaluate(async s => { const v = document.querySelector('#view'); await Promise.all(v.getAnimations({ subtree: true }).filter(a => a.effect.getComputedTiming().endTime < 1500).map(a => a.finished.catch(() => {}))); const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'center', behavior: 'instant' }); }, sel);
  await p.click(sel, { timeout: 2000 });
};
const pick = async (p, v) => { await p.evaluate(() => { if (document.body.classList.contains('open')) closeSheet(); tab = 'hist'; hsub = 'week'; render(true); }); await tap(p, `#view [data-a="repper"][data-v="${v}"]`); };
const setDates = async (p, a, b) => { await pick(p, 'x'); for (const [k, v] of [['b', b], ['a', a], ['b', b]]) await p.$eval(`#view [data-rep="${k}"]`, (e, v) => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, v); };

// The charts of the Week page (106): the table of each one, and whether a day before the first record or without records is drawn or written as zero.
const weekRows = p => p.evaluate(() => { tab = 'hist'; hsub = 'week'; render(true); const o = {}; for (const c of document.querySelectorAll('#view [data-gr]')) { const g = [...c.querySelectorAll('svg g.b')], rows = [...c.querySelectorAll('tbody tr')].map(r => [...r.children].map(x => emText(x.textContent))); o[c.dataset.gr] = { big: c.querySelector('.grn b') ? emText(c.querySelector('.grn b').textContent) : '', leg: emText((c.querySelector('.legend') || {}).textContent || ''), rows, before: g.length - g.filter(x => x.querySelector('path')).length, zero: rows.some(r => /^0( |$)/.test(r[1])) || [...c.querySelectorAll('svg text.v')].some(x => x.textContent === '0') }; } return o; });

// ---------- 1. the cases ----------
const NOW = '2026-12-23T10:30:00', T = (d, h, m = 0) => new Date(2026, 11, 23 + d, h, m).getTime();
const SET = { name: 'Bebé', dob: '2026-11-20', meds: [{ id: 'm1', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }] };
function medRecs() {
  const R = []; for (let d = -29; d <= 0; d++) R.push({ k: 'med', ts: T(d, 9, 5), name: 'Vitamina D', mid: 'm1', dose: '3 gotas' });
  R.push({ k: 'med', ts: T(-1, 23, 40), name: 'Paracetamol', dose: '2,5 ml' }, { k: 'med', ts: T(-2, 8, 15), name: 'Paracetamol' }, { k: 'med', ts: T(-25, 14, 20), name: 'Paracetamol', dose: '2 ml' }, { k: 'med', ts: T(-2, 12, 10), name: 'Ben-u-ron', dose: '1 supositório' });
  R.push({ k: 'temp', ts: T(-1, 23, 30), c: 36.7 }, { k: 'temp', ts: T(-20, 7, 30), c: 39.2 }); return R;
}
const CASES = {
  'T-02': async b => {
    const p = await open(b, 'pt', NOW); await seed(p, medRecs(), SET);
    const pdf = pdfAll(await pdfOf(p));
    ok(/Paracetamol: 2 tomas/.test(pdf) && /22\/12\/2026 23:40\s+2,5 ml/.test(pdf), 'T-02 PDF: o Paracetamol, que não está configurado, aparece com dose, data e hora');
    ok(/21\/12\/2026 08:15\s+dose não registada/.test(pdf), 'T-02 PDF: uma toma sem dose aparece como «dose não registada»');
    ok(/21\/12\/2026 12:10\s+1 supositório/.test(pdf), 'T-02 PDF: o Ben-u-ron aparece');
    ok((pdf.match(/\d\d\/12\/2026 09:05\s+3 gotas/g) || []).length === 7, 'T-02 PDF: as 7 tomas da Vitamina D dos 7 dias, uma a uma');
    await p.evaluate(() => { tab = 'hist'; hsub = 'week'; render(true); }); await p.click('#view [data-a="summary"]'); const s = clean(await p.$eval('#sumtx', e => e.value));
    ok(/22\/12\/2026 23:40 Paracetamol: 2,5 ml/.test(s) && /21\/12\/2026 08:15 Paracetamol: dose não registada/.test(s) && /21\/12\/2026 12:10 Ben-u-ron: 1 supositório/.test(s), 'T-02 resumo: nome, dose, data e hora de cada toma: ' + s.slice(0, 900));
    const l = clean(await p.evaluate(() => shareText())); ok(/22\/12\/2026 23:40 Paracetamol: 2,5 ml/.test(l) && /dose não registada/.test(l), 'T-02 ligação: nome, dose, data e hora de cada toma');
    const day = clean(await p.evaluate(() => { viewDay = day0(Date.now()) - 864e5; return summaryText('day'); })); ok(/22\/12\/2026 23:40 Paracetamol: 2,5 ml/.test(day), 'T-02 resumo do dia: a dose e a hora');
    const em = clean(await p.evaluate(() => emergencyLines().map(x => x.join(': ')).join('\n'))); ok(/Paracetamol \(2,5 ml\) ontem às 23:40/.test(em), 'T-02 «o que dizer ao telefone»: a toma de ontem diz «ontem»: ' + em);
    // "vitamina d", written by the other parent, is the Vitamin D of the settings: never "not given yet"
    await seed(p, [{ k: 'med', ts: T(0, 9, 10), name: 'vitamina d', dose: '3 gotas' }], SET); const g = await p.evaluate(() => medStatus(S().meds[0])); ok(g.last && g.last.name === 'vitamina d', 'T-02 a mesma vitamina escrita com minúsculas conta como dada');
    ok(!p.errs.length, 'T-02 sem erros na consola: ' + p.errs[0]); await p.context().close();
  },
  'T-02 línguas': async b => {
    for (const [l, none, per, taps] of [['en', 'dose not logged', /Period: 24\/11\/2026 to 23\/12\/2026/, /Paracetamol: 3 doses/], ['es', 'dosis no registrada', /Periodo: 24\/11\/2026 a 23\/12\/2026|Período: 24\/11\/2026 a 23\/12\/2026/, /Paracetamol: 3 dosis/], ['fr', 'dose non notée', /24\/11\/2026 au 23\/12\/2026/, /Paracetamol\s?: 3 prises/], ['pt-BR', 'dose não registrada', /Período: 24\/11\/2026 a 23\/12\/2026/, /Paracetamol: 3 (?:tomas|doses)/]]) {
      const p = await open(b, l, NOW); await seed(p, medRecs(), SET); await pick(p, '30'); const pdf = pdfAll(await pdfOf(p)), s = clean(await p.evaluate(() => summaryText(repRange()))), k = clean(await p.evaluate(() => shareText()));
      ok(per.test(pdf) && taps.test(pdf) && /22\/12\/2026 23:40\s+2,5 ml/.test(pdf) && pdf.includes(none), `T-02 ${l} PDF: período, tomas, dose e «${none}»: ` + pdf.slice(0, 200).replace(/\n/g, ' | ') + (pdf.match(/Paracetamol.*/) || [''])[0]);
      ok(s.includes('22/12/2026 23:40 Paracetamol: 2,5 ml') || s.includes('22/12/2026 23:40 Paracetamol : 2,5 ml'), `T-02 ${l} resumo: dose e hora`); ok(s.includes(none) && k.includes(none), `T-02 ${l} resumo e ligação dizem «${none}»`);
      const miss = await p.evaluate(() => [...trMissing].filter(x => !/Vitamina D|Paracetamol|Ben-u-ron/.test(x))); ok(!miss.length, `T-02 ${l}: sem frases por traduzir: ` + miss.slice(0, 4).join(' ; ')); ok(!p.errs.length, `T-02 ${l} sem erros na consola: ` + p.errs[0]); await p.context().close();
    }
  },
  'T-03': async b => {
    const p = await open(b, 'pt', NOW); await seed(p, medRecs(), SET); const q = x => ask(p, x); let r;
    r = await q('Quantas vezes dei paracetamol este mês?'); ok(r.big === '2' && !/Vitamina/.test(r.all), 'T-03 contagem só do paracetamol: ' + r.all);
    r = await q('Quando foi o último paracetamol?'); ok(/Paracetamol/.test(r.all) && /23:40, ontem/.test(r.all) && /2,5 ml/.test(r.all) && !/Vitamina/.test(r.all), 'T-03 última toma do paracetamol: ' + r.all);
    r = await q('Que dose de paracetamol dei?'); ok(/2,5 ml/.test(r.all) && !/gotas/.test(r.all), 'T-03 dose do paracetamol: ' + r.all);
    r = await q('A que horas dei o ben-u-ron?'); ok(/12:10, 21\/12\/2026/.test(r.all), 'T-03 hora do ben-u-ron: ' + r.all);
    r = await q('quando dei benuron'); ok(/12:10/.test(r.all), 'T-03 «benuron» é «Ben-u-ron»: ' + r.all);
    r = await q('Já dei paracetamol hoje?'); ok(/Ainda não/.test(r.big) && /Paracetamol: ainda não foi dada hoje/.test(r.all), 'T-03 já dei paracetamol hoje: ' + r.all);
    r = await q('Já dei a vitamina hoje?'); ok(/09:05/.test(r.all) && /Vitamina D/.test(r.all), 'T-03 já dei a vitamina: ' + r.all);
    for (const [x, name] of [['Quando foi a última toma de ibuprofeno?', 'ibuprofeno'], ['Quantas vezes dei brufen esta semana?', 'brufen'], ['Já dei Aerius hoje?', 'Aerius'], ['Quando dei a vitamina K?', 'vitamina K'], ['Quando dei o Xyzal?', 'Xyzal'], ['Próxima dose de ibuprofeno?', 'ibuprofeno'], ['Que dose de ibuprofeno dei?', 'ibuprofeno']]) {
      r = await q(x); ok(r.all.includes(`Não há nenhum registo de «${name}»`) && !r.big && !/\d\d:\d\d|gotas|2,5 ml/.test(r.all), `T-03 «${x}»: diz que não há, sem dar a toma de outro: ` + r.all);
    }
    r = await q('quando dei paracetmol'); ok(!r.big && r.opts.includes('Paracetamol'), 'T-03 nome mal escrito: pergunta em vez de escolher: ' + r.all);
    await p.click('#askout [data-a="askopt"][data-v="0"]').catch(() => { }); r = await p.$eval('#askout', e => e.textContent); ok(/23:40/.test(r), 'T-03 escolhido o nome, responde');
    r = await q('Que medicamentos tomou no último mês?'); ok(/Paracetamol: 3/.test(r.all) && /Ben-u-ron: 1/.test(r.all) && /Vitamina D: 30/.test(r.all) && /Paracetamol: dose não registada/.test(r.all), 'T-03 os medicamentos do último mês, pelo nome: ' + r.all.slice(-200));
    r = await q('próxima dose de paracetamol'); ok(/não tem horário definido/.test(r.all) && !/Vitamina|gotas/.test(r.all), 'T-03 próxima dose sem horário: ' + r.all);
    r = await q('próxima dose da vitamina'); ok(r.big === 'amanhã 09:00', 'T-03 a próxima dose de amanhã diz «amanhã»: ' + r.big);
    r = await q('que dose de paracetamol devo dar?'); ok(!/2,5 ml|2 ml/.test(r.all), 'T-03 nunca sugere uma dose: ' + r.all.slice(0, 200));
    r = await q('quantos ml de paracetamol dei ontem'); ok(/2,5 ml/.test(r.all) && !/Biber/.test(r.all), 'T-03 os ml são do medicamento, não do biberão: ' + r.all);
    // follow-up: the same medicine goes on; another subject lets it go
    r = await p.evaluate(() => { askState.ctx = null; askRun('Quantas vezes dei paracetamol hoje?'); askRun('e ontem?'); return document.querySelector('#askout').textContent; }); ok(/Paracetamol/.test(r) && !/Vitamina/.test(r) && /2,5 ml/.test(r), 'T-03 «e ontem?» continua no paracetamol: ' + r.slice(0, 200));
    // the other languages
    for (const [x, re] of [['How many times did I give paracetamol this month?', /^2$/], ['¿Cuántas veces di paracetamol este mes?', /^2$/], ["Combien de fois j'ai donné du paracétamol ce mois-ci ?", /^2$/]]) { r = await q(x); ok(re.test(r.big) && !/Vitamina/.test(r.all), `T-03 «${x}»: ` + r.all); }
    for (const x of ['When did I last give ibuprofen?', '¿Cuándo di ibuprofeno?', "Quand ai-je donné de l'ibuprofène ?"]) { r = await q(x); ok(/Não há nenhum registo de «[^»]*ibuprof[eè]n[eo]?»/.test(r.all) && !r.big, `T-03 «${x}»: ` + r.all); }
    r = await q('Quand est-ce que je lui ai donné du paracétamol ?'); ok(/23:40/.test(r.all) && /2,5 ml/.test(r.all), 'T-03 «quand est-ce que je lui ai donné»: ' + r.all);
    // the old assistant (when the new one is switched off) goes by the same rules
    r = await p.evaluate(() => { const a = dataAnswer('Quando foi a última toma de paracetamol?'), b = dataAnswer('Já dei ibuprofeno hoje?'); return JSON.stringify([a, b]); }); ok(/Paracetamol/.test(r) && /23:40/.test(r) && /Não há nenhum registo de «ibuprofeno»/.test(r), 'T-03 assistente antigo: ' + r);
    ok(!p.errs.length, 'T-03 sem erros na consola: ' + p.errs[0]); await p.context().close();
  },
  'T-04': async b => {
    const p = await open(b, 'pt', NOW), R = medRecs(); for (let d = -40; d <= 0; d++) R.push({ k: 'feed', m: 'bottle', ts: T(d, 8), ml: 100 }); await seed(p, R, SET); const q = x => ask(p, x); let r;
    r = await q('Que febre teve no último mês?'); ok(/39,2 °C/.test(r.all) && /03\/12\/2026 às 07:30/.test(r.all) && !/hoje/.test(r.period.split('(')[0]), 'T-04 febre do último mês: ' + r.period + ' ' + r.all);
    const cnt = (a, z) => String(R.filter(x => x.k === 'feed' && x.ts >= new Date(a).getTime() && x.ts < new Date(z).getTime()).length);
    for (const [x, a, z] of [['quantas refeições no último mês', '2026-11-24T00:00', '2026-12-24T00:00'], ['quantas refeições nos últimos 30 dias', '2026-11-24T00:00', '2026-12-24T00:00'], ['quantas refeições este mês', '2026-12-01T00:00', '2026-12-24T00:00'], ['quantas refeições em novembro', '2026-11-01T00:00', '2026-12-01T00:00'], ['quantas refeições no mês passado', '2026-11-01T00:00', '2026-12-01T00:00'], ['quantas refeições na semana passada', '2026-12-14T00:00', '2026-12-21T00:00'], ['quantas refeições nos últimos 10 dias', '2026-12-14T00:00', '2026-12-24T00:00'], ['quantas refeições nas últimas 2 semanas', '2026-12-10T00:00', '2026-12-24T00:00'], ['quantas refeições de 1 a 7 de dezembro', '2026-12-01T00:00', '2026-12-08T00:00'], ['quantas refeições desde 1 de dezembro', '2026-12-01T00:00', '2026-12-24T00:00'], ['quantas refeições a 3 de dezembro', '2026-12-03T00:00', '2026-12-04T00:00'], ['quantas refeições na segunda', '2026-12-21T00:00', '2026-12-22T00:00'], ['quantas refeições há 3 dias', '2026-12-20T00:00', '2026-12-21T00:00'],
      ['how many feeds in the last 30 days', '2026-11-24T00:00', '2026-12-24T00:00'], ['how many feeds in November', '2026-11-01T00:00', '2026-12-01T00:00'], ['how many feeds last week', '2026-12-14T00:00', '2026-12-21T00:00'], ['how many feeds this month', '2026-12-01T00:00', '2026-12-24T00:00'], ['cuántas tomas en noviembre', '2026-11-01T00:00', '2026-12-01T00:00'], ['cuántas tomas en los últimos 10 días', '2026-12-14T00:00', '2026-12-24T00:00'], ['cuántas tomas la semana pasada', '2026-12-14T00:00', '2026-12-21T00:00'], ['combien de repas en novembre', '2026-11-01T00:00', '2026-12-01T00:00'], ['combien de repas ces 10 derniers jours', '2026-12-14T00:00', '2026-12-24T00:00'], ['combien de repas la semaine dernière', '2026-12-14T00:00', '2026-12-21T00:00'], ['quantas mamadeiras em novembro', '2026-11-01T00:00', '2026-12-01T00:00']]) {
      r = await q(x); const w = cnt(a, z), got = /mamadeiras/.test(x) ? (r.all.match(/Em (\d+) biber/) || [])[1] : r.big; ok(got === w, `T-04 «${x}»: ${got} (esperado ${w}) · ${r.period}`);
    }
    for (const x of ['quantas refeições há duas semanas', 'quantas fraldas na semana do natal', 'quantas refeições no fim de semana']) { r = await q(x); ok(!r.big && r.opts.length >= 3, `T-04 período por perceber, «${x}»: pergunta em vez de responder com hoje: ` + r.all); }
    r = await q('quando foi a última febre em outubro'); ok(!r.big && /Sem registos neste período/.test(r.all), 'T-04 última do período, que não tem: ' + r.all);
    r = await q('quando dei paracetamol em novembro'); ok(/14:20, 28\/11\/2026/.test(r.all) && /2 ml/.test(r.all), 'T-04 última toma dentro do período: ' + r.all);
    ok(!p.errs.length, 'T-04 sem erros na consola: ' + p.errs[0]); await p.context().close();
  },
  'T-05': async b => {
    const p = await open(b, 'pt', NOW), R = []; for (let h = 1; h <= 22; h += 3) R.push({ k: 'feed', m: 'bottle', ts: T(-1, h), ml: 100 }); R.push({ k: 'feed', m: 'bottle', ts: T(0, 7), ml: 100 }); await seed(p, R, SET);
    await p.evaluate(() => { tab = 'hist'; hsub = 'week'; render(true); }); const w = clean(await p.$eval('#view', e => e.innerText)).replace(/\s+/g, ' ');
    ok(/média de 1 dia: 800/.test(w) && /média de 1 dia: 8 /.test(w), 'T-05 Semana: a média é do dia completo, 800 ml e 8 refeições: ' + w.slice(0, 700)); ok(/até agora/.test(w), 'T-05 Semana: hoje diz «até agora»');
    const nod = await weekRows(p); ok(['ml', 'feeds'].every(k => nod[k] && nod[k].before === 5 && !nod[k].zero), 'T-05 Semana: os 5 dias sem registos não mostram zero: ' + JSON.stringify(nod));
    const pages = await pdfOf(p), row = rowAt(pages, x => /^Média \(/.test(x.t)); ok(/1 dia/.test(row[0]) && row[1] === '8' && row[3] === '800', 'T-05 PDF: ' + row.join(' | '));
    ok(/22\/12\/2026/.test(pdfAll(pages)) && /23\/12\/2026 \(até agora\)/.test(pdfAll(pages)) && pages.flat().filter(i => i.t === 'sem registos').length === 5, 'T-05 PDF: 5 dias «sem registos» e hoje «até agora»');
    const s = clean(await p.evaluate(() => summaryText('week'))); ok(/de 1 dia completo com registos: 8 refeições · 800 ml/.test(s) && (s.match(/: sem registos/g) || []).length === 5, 'T-05 resumo: ' + s);
    const r = await ask(p, 'em média quantos ml de biberão por dia'); ok(/^800 ml$/.test(clean(r.big)) && /Conta de 1 dia completo/.test(r.all), 'T-05 assistente: ' + r.all);
    // nothing but today: no average at all, instead of a wrong one
    await seed(p, [{ k: 'feed', m: 'bottle', ts: T(0, 7), ml: 100 }], SET); await p.evaluate(() => { tab = 'hist'; hsub = 'week'; render(true); }); ok(/sem média/.test(await p.$eval('#view', e => e.innerText)), 'T-05 só com hoje: diz que não há média'); ok(/Sem médias/.test(await p.evaluate(() => summaryText('week'))), 'T-05 resumo só com hoje: sem médias');
    ok(!p.errs.length, 'T-05 sem erros na consola: ' + p.errs[0]); await p.context().close();
  },
  'T-09': async b => {
    const p = await open(b, 'pt', NOW), G = [[-240, 3.4], [-150, 4.9], [-5, 8.35]].map(([d, kg]) => ({ k: 'growth', ts: T(d, 10), kg })), s9 = { ...SET, dob: '2024-03-20' }; // 32 months: past the end of the curves (24 months since the 106)
    const see = async () => { await p.evaluate(() => { tab = 'health'; hesub = 'growth'; }).catch(() => { }); await p.evaluate(() => { for (const v of ['growth', 'cresc']) { const e = document.querySelector(`#view [data-a="sub"][data-v="${v}"]`); if (e) e.click(); } }); return clean(await p.$eval('#view', e => e.innerText)); };
    await seed(p, G, s9); await p.evaluate(() => { tab = 'health'; render(true); }); let v = await see();
    ok(/A última medição, de 18\/12\/2026, foi 8,35 kg, sem percentil: as curvas desta app vão até aos 24 meses/.test(v), 'T-09 ecrã: a última é a de 32 meses, sem percentil: ' + v.slice(0, 900));
    let pdf = pdfAll(await pdfOf(p)); ok(/Última medição: 8,35 kg, a 18\/12\/2026\. Sem percentil/.test(pdf) && !/Última medição: 4,9/.test(pdf), 'T-09 PDF: ' + (pdf.match(/Última medição.*/) || ['não há'])[0]);
    const T3 = await pdfOf(p); ok([['18/12/2026', '8,35 kg'], ['26/07/2026', '4,9 kg'], ['27/04/2026', '3,4 kg']].every(([d, w]) => { const l = rowAt(T3, x => x.t === d); return l.includes(d) && l.includes(w); }), 'T-09 PDF: a tabela das medições tem todas, cada peso na linha da sua data: ' + JSON.stringify(rowAt(T3, x => x.t === '18/12/2026')));
    // each language, on the screen: the sentence comes out whole
    for (const [l, w] of [['en', /The last measurement, on 18\/12\/2026, was 8\.35 kg, without a percentile|The last measurement, on 18\/12\/2026, was 8\.35 kg, no percentile/], ['es', /La última medición, del 18\/12\/2026, fue 8,35 kg, sin percentil/], ['fr', /La dernière mesure, du 18\/12\/2026, était de 8,35 kg, (?:sans|pas de) percentile/]]) { const p2 = await open(b, l, NOW); await seed(p2, G, s9); const t = clean(await p2.evaluate(() => { tab = 'health'; render(true); const e = document.querySelector('#view [data-a="sub"][data-v="growth"]'); if (e) e.click(); return document.querySelector('#view').innerText; })); ok(w.test(t) && !/Linhas|medições/.test(t), `T-09 ${l} ecrã: ` + (t.match(/.*8[.,]35 kg,.*/) || ['não aparece'])[0]); await p2.context().close(); }
    // a week with many doses (95 in 5.6 days): every one is in the PDF, and none is cut in silence
    { const R = []; for (let i = 0; i < 95; i++) R.push({ k: 'med', name: 'Brufen', dose: (2 + i / 100).toFixed(2).replace('.', ',') + ' ml', ts: T(0, 0) - i * 85 * 60000 }); await seed(p, R, s9); const t = pdfAll(await pdfOf(p)), m = R.filter(r => !t.includes(r.dose)); ok(!m.length, `T-104p PDF: as 95 tomas da semana, uma a uma (faltam ${m.length})`); }
    await seed(p, G.slice(2), s9); pdf = pdfAll(await pdfOf(p)); ok(/Última medição: 8,35 kg/.test(pdf), 'T-09 PDF só com um peso de 32 meses: tem página de crescimento');
    const r = await ask(p, 'quanto pesa?'); ok(/8,35 kg/.test(clean(r.big)) && /Sem percentil/.test(r.all), 'T-09 assistente: ' + r.all);
    await seed(p, [{ k: 'growth', ts: T(-10, 10), kg: 4.2 }], { ...SET, dob: '2026-11-13' }); pdf = pdfAll(await pdfOf(p)); ok(/Última medição: 4,2 kg, a 13\/12\/2026\. .*percenti[ls]/i.test(pdf) && !/Sem percentil/.test(pdf), 'T-09 com 1 mês o percentil continua: ' + (pdf.match(/Última medição.*/) || [''])[0]);
    // 9 months, 8,35 kg, a boy: between two lines of the published WHO table (9 months: P15 8,0 kg, P50 8,9 kg), so there is a percentile
    await seed(p, G, { ...SET, sex: 'm', dob: '2026-03-20' }); await p.evaluate(() => { tab = 'health'; render(true); }); v = await see(); ok(/A última medição, de 18\/12\/2026, foi 8,35 kg, entre os percentis 15 e 50/.test(v), 'T-09 ecrã: aos 9 meses a última medição tem percentil: ' + v.slice(0, 900));
    pdf = pdfAll(await pdfOf(p)); ok(/Última medição: 8,35 kg, a 18\/12\/2026/.test(pdf) && !/Sem percentil/.test(pdf) && !/Última medição: 4,9/.test(pdf), 'T-09 PDF aos 9 meses: ' + (pdf.match(/Última medição.*/) || ['não há'])[0]);
    ok(!p.errs.length, 'T-09 sem erros na consola: ' + p.errs[0]); await p.context().close();
  },
  'T-10': async b => {
    const p = await open(b, 'pt', NOW); await seed(p, [{ k: 'sleep', ts: T(-1, 8), end: T(-1, 11) }, { k: 'sleep', ts: T(-1, 9), end: T(-1, 11) }, { k: 'sleep', ts: T(-1, 10, 30), end: T(-1, 12) }, { k: 'feed', m: 'bottle', ts: T(-1, 7), ml: 90 }], SET);
    await p.evaluate(() => { tab = 'hist'; hsub = 'day'; viewDay = day0(Date.now() - 864e5); render(true); }); const v = clean(await p.$eval('#view', e => e.innerText)).replace(/\s+/g, ' ');
    ok(/4h 00m sono 4h 00m mais longo/.test(v), 'T-10 Dia: 8:00 a 12:00 com três registos são 4 horas: ' + v.slice(0, 400)); ok(/sonos sobrepostos/.test(v), 'T-10 Dia: avisa que há sonos sobrepostos');
    ok(/sono 4h 00m \(mais longo 4h 00m\)/.test(clean(await p.evaluate(() => summaryText('day')))), 'T-10 resumo'); const pg = pdfAll(await pdfOf(p)); ok(/\n4h 00m\n4h 00m\n/.test(pg) && !/6h 30m/.test(pg), 'T-10 PDF');
    const r = await ask(p, 'quanto dormiu ontem?'); ok(r.big === '4h 00m', 'T-10 assistente: ' + r.all);
    const L = await p.evaluate(() => periodLines(day0(Date.now()) - 864e5, day0(Date.now())).map(x => x[1]).join(' ')); ok(/Dormiu 4h 00m em 1 sono/.test(L), 'T-10 resumo do período: ' + L);
    ok(!p.errs.length, 'T-10 sem erros na consola: ' + p.errs[0]); await p.context().close();
  },
  'T-12': async b => {
    const p = await open(b, 'pt', NOW); await seed(p, [{ k: 'feed', m: 'bottle', ts: T(-1, 7), ml: 90 }, { k: 'nappy', ts: T(-1, 8), w: 1 }], SET);
    const Q = ['mostra o que comeu ontem', 'mostra-me as fraldas de ontem', 'diz-me quanto dormiu', 'quero ver as mamadas de ontem', 'quero saber quanto bebeu ontem', 'lista os medicamentos de dezembro', 'o que comeu ontem', 'resumo da semana', 'medicação da semana passada', 'fraldas nos últimos 7 dias', 'média de sono', 'próxima dose de paracetamol',
      'show me what he ate yesterday', 'tell me how much she slept', 'list the nappies of yesterday', 'i want to see the bottles', 'medicine last week', 'muéstrame lo que comió ayer', 'dime cuánto durmió', 'quiero ver los pañales de ayer', 'pañales de la semana pasada', 'montre-moi les couches d\'hier', 'dis-moi combien il a dormi', 'affiche les repas d\'hier', 'couches de la semaine dernière', 'me mostra as mamadeiras de ontem'];
    for (const x of Q) {
      // in the bar at the bottom, as a person does
      await p.evaluate(() => { if (document.body.classList.contains('open')) closeSheet(); tab = 'home'; render(true); }); const before = await p.evaluate(() => recs.size); let r;
      try { await p.fill('#lgin', x); await p.press('#lgin', 'Enter'); await p.clock.runFor(400); r = await p.evaluate(() => ({ ans: !!document.querySelector('#askout .askans'), n: recs.size, save: !!document.querySelector('#sheet [data-a="lgsave"], #sheet [data-a="lgok"]') })); } catch (e) { r = { ans: false, n: -1, e: e.message.slice(0, 80) }; }
      ok(r.ans && r.n === before && !r.save, `T-12 «${x}» é uma pergunta: responde e não guarda nada: ` + JSON.stringify(r));
    }
    let r = await ask(p, 'mostra o que comeu ontem'); ok(r.big === '1' && /90/.test(r.all), 'T-12 e a resposta é a de ontem: ' + r.all);
    // what happened is still a record
    for (const x of ['comeu sopa ontem às 12:30', 'mostrou os dentes ontem', 'dei paracetamol 2,5 ml às 9', 'esta semana dormiu mal', 'biberão de 90', 'durmió hora y media', 'durmiohora y media', 'media dosis de paracetamol', 'siesta de media hora', 'ate soup yesterday at noon', 'tomó un biberón de 90', 'il a bu 90 ml']) ok(await p.evaluate(x => lgRoute(x) === 'log', x), `T-12 «${x}» continua a ser um registo`);
    ok(!p.errs.length, 'T-12 sem erros na consola: ' + p.errs[0]); await p.context().close();
  },
  'T-13': async b => {
    const p = await open(b, 'pt', '2026-12-23T05:10:00'); await seed(p, [{ k: 'nappy', ts: T(0, 2), w: 1 }, { k: 'nappy', ts: T(0, 5), d: 1 }], SET);
    const tile = () => p.$eval('#view .hj-cards', e => [...e.children].find(x => /Fralda/.test(x.textContent)).innerText.replace(/\s+/g, ' ')); // (107: o cartão da fralda)
    await p.evaluate(() => { LS.set('dawn', true); if (typeof applyDawn === 'function') applyDawn(); document.documentElement.setAttribute('data-dawn', ''); tab = 'home'; render(true); }); await p.clock.runFor(1100); let v = await tile();
    ok(/10m/.test(v) && !/3h/.test(v), 'T-13 de madrugada, a última fralda foi há 10 minutos: ' + v);
    await seed(p, [{ k: 'nappy', ts: T(0, 5), w: 1 }, { k: 'nappy', ts: T(0, 2), d: 1 }], SET); await p.clock.runFor(1100); ok(/10m/.test(await tile()), 'T-13 também quando a última é só xixi');
    await p.evaluate(() => { LS.set('dawn', false); document.documentElement.removeAttribute('data-dawn'); render(true); document.querySelector('.hjc[data-kind="nappy"] .hjc-h').click(); }); await p.clock.runFor(1100); v = await tile(); ok(/Último xixi há 10m/.test(v) && /Último cocó há 3h 10m/.test(v), 'T-13 no ecrã normal continua a separar xixi e cocó: ' + v);
    ok(!p.errs.length, 'T-13 sem erros na consola: ' + p.errs[0]); await p.context().close();
  },
  'T-17': async b => {
    const p = await open(b, 'pt', NOW), R = []; for (let d = -12; d <= 0; d++) for (let h = 1; h < (d ? 24 : 10); h += 3) R.push({ k: 'feed', m: 'bottle', ts: T(d, h), ml: 100 }); await seed(p, R, SET);
    const bars = (await weekRows(p)).ml.rows.map(x => +clean(x[1]).replace(/ ml$/, '')), sum = bars.reduce((a, x) => a + x, 0);
    let r = await ask(p, 'Quantos ml de biberão nos últimos 7 dias?'); ok(bars.length === 7 && clean(r.big) === sum + ' ml' && sum === 5100, `T-17 o assistente e as 7 barras dizem o mesmo: ${r.big} e ${sum}`);
    r = await ask(p, 'Quantos ml de biberão nos últimos 3 dias?'); ok(clean(r.big) === '1900 ml', 'T-17 «últimos 3 dias» são 3 dias: ' + r.big); ok(/17\/12 a 23\/12/.test((await ask(p, 'Quantos biberões nos últimos 7 dias?')).period), 'T-17 as datas do período estão à vista');
    ok(!p.errs.length, 'T-17 sem erros na consola: ' + p.errs[0]); await p.context().close();
  },
  'T-24': async b => {
    const p = await open(b, 'pt', NOW), R = medRecs(); for (let d = -29; d <= 0; d++) { for (let h = 1; h < (d ? 24 : 10); h += 3) R.push({ k: 'feed', m: 'bottle', ts: T(d, h), ml: 100 }); R.push({ k: 'temp', ts: T(d, 8), c: 36.5 }, { k: 'note', ts: T(d, 7), text: 'Nota comprida do dia ' + d + ', com muitas palavras para ver se cabe numa linha do relatório ou se tem de passar para a seguinte sem ficar por cima de nada' }, { k: 'nappy', ts: T(d, 6), w: 1, d: 1, col: 'yellow' }); }
    R.push({ k: 'med', ts: T(-4, 10), name: 'Suspensão oral de amoxicilina com ácido clavulânico', dose: '2,5 ml de 12 em 12 horas durante 8 dias, como disse a pediatra na consulta', note: 'Bolçou um pouco a seguir' });
    await seed(p, R, SET); await pick(p, '30'); let pages = await pdfOf(p), t = pdfAll(pages);
    ok(/Período: 24\/11\/2026 a 23\/12\/2026/.test(t) && [...Array(30).keys()].every(i => { const d = dmy(T(-i, 12)), l = pages.flatMap(pg => pg.filter(x => x.t === d + (i ? '' : ' (até agora)') && x.x < 60).map(x => pg.filter(y => Math.abs(y.y - x.y) < 1).sort((a, b) => a.x - b.x).map(y => y.t))).filter(r => r.length >= 8); return l.length === 1 && l[0][1] === (i ? '8' : '3') && l[0][3] === (i ? '800' : '300'); }), 'T-24 PDF de 30 dias: os 30 dias na tabela');
    ok(/Vitamina D: 30 tomas/.test(t) && (t.match(/ 09:05\s+3 gotas/g) || []).length === 30, 'T-24 PDF: as 30 tomas da vitamina, sem cortes'); ok((t.match(/36,5 °C/g) || []).length >= 30 && /39,2 °C/.test(t), 'T-24 PDF: todas as temperaturas (antes, só as últimas 24)');
    ok([...Array(30).keys()].every(i => t.includes(`do dia ${-i},`)), 'T-24 PDF: todas as notas (antes, só as últimas 12)');
    // nothing on top of anything: each text against the others of the same line, the margins and the line below
    const wid = await p.evaluate(a => { const c = document.createElement('canvas').getContext('2d'); return a.map(([s, z, b]) => { c.font = (b ? 'bold ' : '') + '100px "Liberation Sans", Arial, Helvetica, sans-serif'; return c.measureText(s).width * z / 100; }); }, pages.flat().map(i => [i.t, i.size, i.b])); let k = 0, over = [];
    for (const [pi, pg] of pages.entries()) { for (const i of pg) i.w = wid[k++]; for (const i of pg) { if (i.x + i.w > 595 - 20) over.push(`p${pi + 1} fora da margem: ${i.t}`); if (i.y > 842 - 45 && !/informativo/.test(i.t)) over.push(`p${pi + 1} em cima do rodapé: ${i.t}`); for (const j of pg) if (i !== j && Math.abs(i.y - j.y) < Math.min(i.size, j.size) * 0.85 && j.x >= i.x && j.x < i.x + i.w - 0.5) over.push(`p${pi + 1}: «${i.t}» e «${j.t}»`); } }
    ok(pages.length > 1 && !over.length, 'T-24 PDF de 30 dias sem texto por cima de texto: ' + over.slice(0, 4).join(' ; '));
    await p.click('#view [data-a="summary"]'); let s = clean(await p.$eval('#sumtx', e => e.value)); ok(/resumo de 24\/11\/2026 a 23\/12\/2026/.test(s) && /28\/11\/2026 14:20 Paracetamol: 2 ml/.test(s), 'T-24 resumo de 30 dias'); ok(/resumo de 24\/11\/2026 a 23\/12\/2026/.test(clean(await p.evaluate(() => shareText()))), 'T-24 a ligação leva o mesmo período');
    // changing it inside the summary
    await p.click('#sheet [data-a="repper"][data-v="7"]'); s = clean(await p.$eval('#sumtx', e => e.value)); ok(/resumo de 17\/12\/2026 a 23\/12\/2026/.test(s), 'T-24 mudar o período dentro do resumo');
    await p.evaluate(() => closeSheet()); await setDates(p, '2026-12-01', '2026-12-05'); t = pdfAll(await pdfOf(p)); ok(/Período: 01\/12\/2026 a 05\/12\/2026/.test(t) && /Vitamina D: 5 tomas/.test(t) && /39,2 °C/.test(t) && !/06\/12\/2026/.test(t), 'T-24 datas à escolha: de 1 a 5 de dezembro'); s = clean(await p.evaluate(() => shareText())); ok(/resumo de 01\/12\/2026 a 05\/12\/2026/.test(s) && !/até agora/.test(s), 'T-24 datas à escolha também no resumo e na ligação');
    // read-only phones can choose too, and with letters twice the size it still fits at 320 px
    ok(await p.evaluate(() => VIEW_OK.has('repper') && VIEW_OK.has('morehealth')), 'T-24 também no modo só de leitura'); await p.setViewportSize({ width: 320, height: 700 }); await p.evaluate(() => { tab = 'hist'; hsub = 'week'; render(true); }); ok(await p.evaluate(() => document.documentElement.scrollWidth <= 320 && [...document.querySelectorAll('#view .reps button, #view .reps input')].every(e => { const r = e.getBoundingClientRect(); return r.height >= 43.5 && r.right <= 320; })), 'T-24 cabe em 320 px, com botões de 44 px');
    // what the server takes: a link too big is refused with words, never cut
    const big = await p.evaluate(async () => { const o = shareText; let sent = 0; window.cloudRpc = async () => { sent++; return new Date().toISOString(); }; try { shareText = () => 'x'.repeat(100000); } catch (e) { return 'sem acesso'; } try { await shareMake(); return 'enviou'; } catch (e) { return e.big ? 'recusou' : e.message; } finally { shareText = o; } }); ok(big === 'recusou', 'T-24 uma ligação grande demais é recusada antes de sair: ' + big);
    ok(!p.errs.length, 'T-24 sem erros na consola: ' + p.errs[0]); await p.context().close();
  },
  'T-25': async b => {
    const p = await open(b, 'pt', NOW), R = [{ k: 'temp', ts: T(-60, 8), c: 39.4 }]; for (let i = 0; i < 95; i++) R.push(i % 2 ? { k: 'med', ts: T(0, 9) - i * 6 * 36e5, name: 'Vitamina D', dose: '3 gotas' } : { k: 'temp', ts: T(0, 9) - i * 6 * 36e5, c: 36.6 }); await seed(p, R, SET);
    await p.evaluate(() => { tab = 'health'; render(true); }); const rows = () => p.$$eval('#view ul.tl li', e => e.length); let v = clean(await p.$eval('#view', e => e.innerText));
    ok(await rows() === 40 && /A mostrar 40 de 96 registos/.test(v), 'T-25 a lista diz quantos mostra e quantos há: ' + (v.match(/A mostrar.*/) || ['não diz'])[0]);
    await tap(p, '#view [data-a="morehealth"]'); ok(await rows() === 80, 'T-25 «Ver mais» abre mais 40'); await tap(p, '#view [data-a="morehealth"]'); v = clean(await p.$eval('#view', e => e.innerText)); ok(await rows() === 96 && /39,4 °C/.test(v) && !/Ver mais/.test(v), 'T-25 no fim estão todos, incluindo a febre antiga');
    ok(!p.errs.length, 'T-25 sem erros na consola: ' + p.errs[0]); await p.context().close();
  }
};

// ---------- 2. the independent calculation ----------
// A small generator with a fixed seed.
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const MIN = 60000, NOWS = [[2026, 9, 26], [2026, 9, 27], [2026, 9, 25], [2027, 2, 29], [2027, 2, 28], [2027, 2, 30], [2027, 0, 2], [2027, 0, 1], [2026, 11, 31], [2026, 10, 18], [2026, 7, 5], [2027, 1, 11]]; // clock changes on 25/10/2026 and 28/03/2027; the turn of the year; ordinary days
function make(sd) {
  const r = rng(sd * 7919 + 13), int = (a, b) => a + Math.floor(r() * (b - a + 1)), [Y, M, D] = NOWS[sd % NOWS.length], now = new Date(Y, M, D, int(0, 23), int(0, 59)).getTime(), R = [];
  const back = [3, 5, 9, 20, 40][int(0, 4)]; // the first record may be in the middle of the week
  for (let d = back; d >= 0; d--) {
    if (r() < 0.22 && d !== back) continue; const at = (h, m) => new Date(Y, M, D - d, h, m).getTime(), any = () => at(int(0, 23), int(0, 59));
    for (let i = int(0, 9); i > 0; i--) { const t = any(), k = r(); if (k < 0.45) R.push({ k: 'feed', m: 'bottle', ts: t, ml: int(1, 24) * 10, milk: 'formula' }); else if (k < 0.9) { const lm = int(0, 15), rm = int(0, 15); R.push({ k: 'feed', m: 'breast', ts: t, end: t + int(1, 40) * MIN, ...(r() < 0.8 && lm + rm ? { lm, rm } : {}) }); } else R.push({ k: 'feed', m: 'solid', ts: t, food: 'Pera' }); }
    for (let i = int(0, 7); i > 0; i--) { const w = r() < 0.7 ? 1 : 0; R.push({ k: 'nappy', ts: any(), w, d: !w || r() < 0.3 ? 1 : 0 }); }
    for (let i = int(0, 5); i > 0; i--) { const t = any(); R.push({ k: 'sleep', ts: t, end: t + int(5, 240) * MIN }); }
    if (r() < 0.6) { const t = at(int(19, 23), int(0, 59)); R.push({ k: 'sleep', ts: t, end: t + int(120, 700) * MIN }); if (r() < 0.4) R.push({ k: 'sleep', ts: t + int(1, 60) * MIN, end: t + int(61, 720) * MIN }); } // over midnight, twice in the two phones
    if (r() < 0.4) R.push({ k: 'med', ts: any(), name: 'Vitamina D', mid: 'm1', dose: '3 gotas' }); if (r() < 0.25) R.push({ k: 'med', ts: any(), name: ['Paracetamol', 'Ben-u-ron'][int(0, 1)], ...(r() < 0.7 ? { dose: int(1, 5) + ',5 ml' } : {}) });
    if (r() < 0.3) R.push({ k: 'temp', ts: any(), c: int(360, 395) / 10 });
  }
  const seen = R.filter(x => x.ts <= now).map(x => x.end > now ? { ...x, end: now } : x);
  if (r() < 0.35) seen.push({ k: 'sleep', ts: now - int(1, 1900) * MIN, end: null }); // still running, sometimes forgotten since the day before
  return { now, R: seen };
}
// Every minute asleep is one mark in a list: what overlaps is marked once.
function truth({ now, R }) {
  const M0 = Math.min(now, ...R.map(x => x.ts)), first = Math.floor(M0 / MIN) - 1, on = new Uint8Array(Math.ceil(now / MIN) - first + 2);
  for (const x of R) if (x.k === 'sleep') for (let m = Math.floor(x.ts / MIN); m < Math.floor((x.end == null ? now : x.end) / MIN); m++) on[m - first] = 1;
  const run = []; for (let i = 0, a = -1; i <= on.length; i++) { if (on[i] && a < 0) a = i; if (!on[i] && a >= 0) { run.push([a + first, i + first]); a = -1; } }
  const per = (from, to) => { // from and to are midnights (or now)
    const a = R.filter(x => x.ts >= from && x.ts < to), f = a.filter(x => x.k === 'feed'), s = (l, g) => l.reduce((u, x) => u + g(x), 0), lo = from / MIN, hi = Math.min(to, now) / MIN; let z = 0; for (let m = Math.max(lo, first); m < hi; m++) z += on[m - first] || 0;
    const w = a.filter(x => x.k === 'temp').map(x => x.c), lg = run.filter(q => q[0] < hi && q[1] > lo).map(q => q[1] - q[0]);
    return { any: a.length > 0, feeds: f.length, breast: f.filter(x => x.m === 'breast').length, bottle: f.filter(x => x.m === 'bottle').length, bm: s(f.filter(x => x.m === 'breast'), x => x.lm || x.rm ? (x.lm || 0) + (x.rm || 0) : (x.end - x.ts) / MIN), ml: s(f.filter(x => x.m === 'bottle'), x => x.ml), sleep: z, longest: lg.length ? Math.max(...lg) : 0, wet: a.filter(x => x.k === 'nappy' && x.w).length, dirty: a.filter(x => x.k === 'nappy' && x.d).length, nap: a.filter(x => x.k === 'nappy').length, temp: w.length ? Math.max(...w) : null, meds: a.filter(x => x.k === 'med') };
  };
  const d = new Date(now), mid = o => new Date(d.getFullYear(), d.getMonth(), d.getDate() + o).getTime();
  const days = c => { const out = []; for (let o = 1 - c; o <= 0; o++) out.push({ t: mid(o), today: o === 0, ...per(mid(o), mid(o + 1)) }); return out; };
  const mean = (l, k) => { const g = l.filter(x => x.any && !x.today); return g.length ? { n: g.length, v: g.reduce((u, x) => u + x[k], 0) / g.length } : { n: 0, v: null }; };
  return { per, mid, days, mean };
}
const H = m => { m = Math.floor(m + 1e-7); return m >= 60 ? Math.floor(m / 60) + 'h ' + p2(m % 60) + 'm' : m + 'm'; }, one = v => String(Math.round(v * 10) / 10).replace('.', ',');
async function oracle(b) {
  const p = await open(b, 'pt', NOW), diff = {}; let cmp = 0;
  const eq = (sd, where, got, want) => { cmp++; got = clean(got).trim(); if (got !== String(want)) { (diff[where] = diff[where] || []).push(`conjunto ${sd}: ${where}: a app diz «${got}», o cálculo independente «${want}»`); } };
  for (let sd = 1; sd <= N; sd++) {
    const D = make(sd), X = truth(D); await p.clock.setSystemTime(new Date(D.now)); await seed(p, D.R, SET); const w = X.days(7), m = X.days(30);
    // the Week page: the table of each chart, its large number and its average, day by day since the first record
    const S = await weekRows(p), t0 = Math.min(...D.R.map(x => x.ts)), seen = w.filter(x => x.t >= t0 || new Date(x.t).toDateString() === new Date(t0).toDateString());
    const say = (v, a, z) => `${v} ${String(v) === '1' ? a : z}`, some = x => x.any, long = x => x.any || x.sleep > 0;
    for (const [id, k, f, show] of [['ml', 'ml', v => Math.round(v) + ' ml', some], ['min', 'bm', v => Math.round(v) + ' min', some], ['feeds', 'feeds', v => say(one(v), 'vez', 'vezes'), some], ['sleep', 'sleep', H, long], ['nappy', 'nap', v => say(one(v), 'fralda', 'fraldas'), some]]) {
      const c = S[id]; if (!w.some(x => x[k] > 0)) { eq(sd, `Semana, ${id}`, c ? 'há gráfico' : '', ''); continue; } if (!c) { eq(sd, `Semana, ${id}`, 'não há gráfico', 'gráfico'); continue; }
      const N = id === 'nappy'; eq(sd, `Semana, ${id}, dias`, c.rows.map(q => [q[1], ...(N ? q.slice(2) : [])].join('/')).join(' '), seen.map(x => (show(x) ? [f(x[k]), ...(N ? [x.wet, x.dirty] : [])] : ['sem registos', ...(N ? ['', ''] : [])]).join('/')).join(' '));
      const g = X.mean(w, k), last = [...w].reverse().find(show); eq(sd, `Semana, ${id}, número`, c.big, f(g.n ? g.v : last[k]));
      eq(sd, `Semana, ${id}, média`, (c.leg.match(/média de .*?(?=hoje, até agora|$)/) || [''])[0], g.n ? `média de ${g.n} ${g.n === 1 ? 'dia' : 'dias'}: ${f(g.v)}` : '');
    }
    // one day on the Day page
    const pickD = X.mid(-(sd % 9)), dx = X.per(pickD, X.mid(-(sd % 9) + 1)), dv = await p.evaluate(t => { viewDay = t; hsub = 'day'; render(true); return [...document.querySelectorAll('#view .count b')].map(e => e.textContent).join(' | '); }, pickD);
    eq(sd, 'Dia', dv, [dx.feeds, H(dx.sleep), H(dx.longest), `${dx.wet} / ${dx.dirty}`].join(' | '));
    // PDF and text, 7 and 30 days
    for (const [l, k] of [[w, '7'], [m, '30']]) {
      const [bytes, text] = await p.evaluate(k => { if (typeof repP !== 'undefined') repP = { k, a: 0, b: 0 }; return [Array.from(buildReport()), typeof repP !== 'undefined' ? summaryText(repRange()) : summaryText('week')]; }, k), pages = pdfText(bytes), it = pages.flat(), row = new Map();
      for (const [pi, pg] of pages.entries()) for (const i of pg) { const q = pi + ':' + Math.round(i.y); (row.get(q) || row.set(q, []).get(q)).push(i); }
      const lines = [...row.values()].map(r => r.sort((a, c) => a.x - c.x).map(i => i.t).filter(t => t !== '')), T1 = lines.filter(x => /^\d\d\/\d\d\/\d{4}( \(até agora\))?$/.test(x[0]) && x.length > 1);
      const day = x => dmy(x.t) + (x.today ? ' (até agora)' : ''), tail = x => x.sleep ? `sem registos, além de ${H(x.sleep)} de sono que vinham da véspera` : 'sem registos';
      eq(sd, `PDF de ${k} dias, tabela`, T1.map(x => x.join('|')).join('\n'), l.map(x => (x.any ? [day(x), x.feeds, Math.round(x.bm), x.ml, H(x.sleep), H(x.longest), x.wet, x.dirty, ...(x.temp != null ? [x.temp.toFixed(1).replace('.', ',') + ' °C'] : [])] : [day(x), tail(x)]).join('|')).join('\n'));
      const g = z => X.mean(l, z), nn = g('feeds').n; eq(sd, `PDF de ${k} dias, média`, (lines.find(x => /^Média \(/.test(x[0])) || []).join('|'), nn ? [`Média (${nn} ${nn === 1 ? 'dia' : 'dias'})`, one(g('feeds').v), Math.round(g('bm').v), Math.round(g('ml').v), H(g('sleep').v), H(g('longest').v), one(g('wet').v), one(g('dirty').v)].join('|') : '');
      const doses = l.flatMap(x => x.meds).sort((a, c) => a.ts - c.ts); eq(sd, `PDF de ${k} dias, tomas`, it.map(i => i.t).filter(t => /^\d\d\/\d\d\/\d{4} \d\d:\d\d\s+(\d,5 ml|3 gotas|dose não registada)$/.test(t)).map(t => t.replace(/\s+/g, ' ')).sort().join('\n'), doses.map(x => `${dmy(x.ts)} ${hm(x.ts)} ${x.dose || 'dose não registada'}`).sort().join('\n'));
      const L = clean(text).split('\n'); eq(sd, `Resumo de ${k} dias, dias`, L.filter(x => /^\d\d\/\d\d\/\d{4}.*?: /.test(x)).map(x => x.replace(/( · temp\. .*| · (?:Vitamina|Paracetamol|Ben).*)$/, '')).join('\n'), l.map(x => day(x) + ': ' + (x.any ? `${say(x.feeds, 'refeição', 'refeições')} (${x.breast} ao peito${x.bm ? `, ${Math.round(x.bm)} min` : ''}; ${x.bottle} de biberão, ${x.ml} ml) · sono ${H(x.sleep)} (mais longo ${H(x.longest)}) · fraldas ${x.wet} xixi / ${x.dirty} cocó` : tail(x))).join('\n'));
      eq(sd, `Resumo de ${k} dias, médias`, L.find(x => /médias?.*dias? completos?/i.test(x)) || '', nn ? `Médias por dia, de ${nn} ${nn === 1 ? 'dia completo' : 'dias completos'} com registos: ${say(one(g('feeds').v), 'refeição', 'refeições')} · ${Math.round(g('ml').v)} ml de biberão · sono ${H(g('sleep').v)} · ${one(g('wet').v)} xixi / ${one(g('dirty').v)} cocó` : 'Sem médias: não há dias completos com registos neste período.');
      eq(sd, `Resumo de ${k} dias, tomas`, L.filter(x => /^- .*(gotas|ml|dose não registada)$/.test(x)).join('\n'), doses.map(x => `- ${dmy(x.ts)} ${hm(x.ts)} ${x.name}: ${x.dose || 'dose não registada'}`).join('\n'));
    }
    // the assistant: the number in large
    const W = X.per(X.mid(-6), X.mid(1)), Yd = X.per(X.mid(-1), X.mid(0)), none = '', any = (c, v) => c ? v : none, mw = k => X.mean(w, k), mm = k => X.mean(m, k);
    for (const [q, v] of [['quanto dormiu nos últimos 7 dias', any(W.any || W.sleep, H(W.sleep))], ['quantas refeições nos últimos 7 dias', any(W.any, W.feeds)], ['quantos ml de biberão nos últimos 7 dias', any(W.any, W.ml + ' ml')], ['quantas fraldas ontem', any(Yd.any, Yd.nap)], ['quanto dormiu ontem', any(Yd.any || Yd.sleep, H(Yd.sleep))], ['em média quantas refeições por dia', any(mw('feeds').n, one(mw('feeds').v))], ['quanto dorme em média por dia', any(mw('sleep').n, H(mw('sleep').v))], ['média de sono nos últimos 30 dias', any(mm('sleep').n, H(mm('sleep').v))], ['quantas vezes dei paracetamol nos últimos 30 dias', D.R.some(x => x.name === 'Paracetamol') ? m.flatMap(x => x.meds).filter(x => x.name === 'Paracetamol').length : none]]) eq(sd, `Assistente, «${q}»`, (await ask(p, q)).big, v);
    const lastP = D.R.filter(x => x.name === 'Paracetamol').sort((a, c) => c.ts - a.ts)[0], a = await ask(p, 'quando foi a última toma de paracetamol?'); eq(sd, 'Assistente, última toma de paracetamol', lastP ? (a.all.match(/Às (\d\d:\d\d)/) || [])[1] + ' ' + ((a.all.match(/Dose: (\d,5 ml|dose não registada)/) || [])[1] || '?') : /Não há nenhum registo de «paracetamol»/.test(a.all), lastP ? hm(lastP.ts) + ' ' + (lastP.dose || 'dose não registada') : 'true');
  }
  const where = Object.keys(diff); console.log(`  ${N} conjuntos de dados, ${cmp} comparações, ${where.reduce((a, k) => a + diff[k].length, 0)} diferenças`);
  for (const k of new Set(['Semana', 'Dia', 'PDF', 'Resumo', 'Assistente'])) { const f = where.filter(x => x.startsWith(k)), c = f.reduce((a, x) => a + diff[x].length, 0); const code = { Semana: 'T-05', Dia: 'T-10', PDF: 'T-05 T-02 T-24', Resumo: 'T-05 T-02 T-24', Assistente: 'T-17 T-03' }[k]; ok(!c, `${code} ${k}: ${c} diferenças com o cálculo independente. ${f.map(x => diff[x][0]).slice(0, 4).join('\n      ')}`); }
  ok(cmp > N * 20, `comparações feitas: ${cmp}`); ok(!p.errs.length, 'T-05 sem erros na consola: ' + p.errs[0]); await p.context().close();
}

(async () => {
  const b = await chromium.launch();
  if (SO !== 'oraculo') for (const k of Object.keys(CASES)) { if (process.env.NUM_T && !process.env.NUM_T.split(',').includes(k)) continue; const n0 = n, b0 = bad; try { await CASES[k](b); } catch (e) { ok(false, `${k} não chegou ao fim: ${String(e.message).split('\n')[0]}`); } console.log(`${bad === b0 ? '✓' : '✗'} ${k}: ${n - n0 - (bad - b0)} de ${n - n0}`); }
  if (SO !== 'casos' && !process.env.NUM_T) { console.log('Cálculo independente'); try { await oracle(b); } catch (e) { ok(false, 'T-05 o cálculo independente não chegou ao fim: ' + e.message.split('\n')[0]); } }
  await b.close(); console.log(`${n - bad}/${n} verificações passaram`); process.exit(bad ? 1 : 0);
})();
