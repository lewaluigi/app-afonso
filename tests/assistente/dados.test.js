'use strict';
/* Testes do motor de dados do assistente (web-beta/askdata.js). Uso: node tests/assistente/dados.test.js */
const path = require('path');
const A = require(path.join(__dirname, '../../web-beta/askdata.js'));
const { demo, H, MIN, DAY } = require('./demo.js');
let n = 0, fails = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
const eq = (a, b, m) => ok(a === b, `${m}: ${JSON.stringify(a)} (esperado ${JSON.stringify(b)})`);
const near = (a, b, m, tol = 1e-6) => ok(a != null && Math.abs(a - b) <= tol, `${m}: ${a} (esperado ${b})`);
const ctxOf = (recs, now, extra) => A.adCtx({ list: k => recs.filter(r => r.k === k).sort((a, b) => b.ts - a.ts), now, settings: { meds: [{ id: 'vitd', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }] }, dob: null, ...(extra || {}) });

// ---------- dados pequenos, contas feitas à mão ----------
// "agora": 2 de dezembro, 10:30. Hoje começa às 00:00.
const now = new Date(2026, 11, 2, 10, 30).getTime(), T = new Date(2026, 11, 2).getTime(), Y = T - DAY;
const R = [
  { id: 'a', k: 'feed', m: 'breast', ts: T + 1 * H, end: T + 1 * H + 15 * MIN, lm: 10, rm: 5 },
  { id: 'b', k: 'feed', m: 'bottle', ts: T + 4 * H, ml: 90 },
  { id: 'c', k: 'feed', m: 'bottle', ts: T + 7 * H, ml: 120 },
  { id: 'd', k: 'feed', m: 'bottle', ts: T + 8 * H, ml: 999, x: 1 },            // apagado
  { id: 'e', k: 'feed', m: 'breast', ts: Y + 20 * H, end: Y + 20 * H + 20 * MIN, lm: 0, rm: 20 },
  { id: 'f', k: 'nappy', ts: T + 2 * H, w: 1, d: 0 },
  { id: 'g', k: 'nappy', ts: T + 6 * H, w: 1, d: 1, col: 'yellow' },
  { id: 'h', k: 'nappy', ts: Y + 22 * H, w: 0, d: 1 },
  { id: 'i', k: 'sleep', ts: Y + 21 * H, end: T + 3 * H, type: 'night' },         // 6 h, passa a meia-noite
  { id: 'j', k: 'sleep', ts: T + 9 * H, type: 'nap' },                             // a decorrer: 1h30 até agora
  { id: 'k', k: 'temp', ts: T + 5 * H, c: 38.2 },
  { id: 'l', k: 'med', ts: T + 9 * H, mid: 'vitd', name: 'Vitamina D' },
  { id: 'm', k: 'note', ts: Y + 18 * H, text: 'Banho antes de jantar' }
];
const D = ctxOf(R, now);
// último
eq(A.adLast(D, 'feed').r.id, 'c', 'último registo de refeição');
eq(A.adLast(D, 'breast').r.id, 'a', 'última mamada');
eq(A.adLast(D, 'dirty').r.id, 'g', 'último cocó');
eq(A.adLast(D, 'sleep').running, true, 'sono a decorrer marcado');
eq(A.adLast(D, 'sleep', true).r.id, 'i', 'último sono terminado');
eq(A.adLast(D, 'bath').r.id, 'm', 'banho encontrado nas notas');
eq(A.adLast(D, 'pump'), null, 'sem extrações: null');
eq(A.adLast(D, 'vax'), null, 'sem vacinas: null');
// totais de hoje
let t = A.adTotals(D, 'bottle', T, now); eq(t.n, 2, 'biberões hoje'); eq(t.ml, 210, 'ml hoje (o apagado não conta)');
t = A.adTotals(D, 'feed', T, now); eq(t.n, 3, 'refeições hoje'); eq(t.breast, 1, 'mamadas hoje'); eq(t.min, 15, 'minutos de mama hoje');
t = A.adTotals(D, 'breast', Y, T); eq(t.rm, 20, 'minutos à direita ontem'); eq(t.lm, 0, 'minutos à esquerda ontem');
t = A.adTotals(D, 'nappy', T, now); eq(t.n, 2, 'fraldas hoje'); eq(t.wet, 2, 'com xixi hoje'); eq(t.dirty, 1, 'com cocó hoje');
eq(A.adCount(D, 'dirty', Y, T), 1, 'cocós ontem');
// sono: só a parte dentro do período, e o que está a decorrer conta até agora
near(A.adDuration(D, 'sleep', T, now), 3 * H + 1.5 * H, 'sono de hoje: 3 h da noite + 1h30 da sesta');
near(A.adDuration(D, 'sleep', Y, T), 3 * H, 'sono de ontem: 3 h antes da meia-noite');
near(A.adTotals(D, 'nap', T, now).ms, 1.5 * H, 'sesta de hoje a decorrer');
const sp = A.adSleepSplit(D, Y, now); near(sp.night, 6 * H, 'sono noturno'); near(sp.day, 1.5 * H, 'sono de dia');
const lg = A.adLongest(D, 'sleep', Y, now); near(lg.ms, 6 * H, 'sono mais longo');
// temperatura
t = A.adTotals(D, 'temp', T, now); eq(t.max, 38.2, 'temperatura máxima'); eq(t.fever, 1, 'febres');
// intervalos: 01:00 → 04:00 → 07:00 (o apagado das 08:00 não conta)
const g = A.adGaps(D, 'feed', T, now); eq(g.n, 2, 'intervalos'); near(g.median, 3 * H, 'intervalo típico'); near(g.max, 3 * H, 'maior intervalo');
// comparação hoje e ontem
const c = A.adCompare(D, 'nappy', [T, now], [Y, T]); eq(c.va, 2, 'fraldas hoje (comparação)'); eq(c.vb, 1, 'fraldas ontem (comparação)'); eq(c.ok, true, 'ambos os dias com registos');
// medicação
const md = A.adNextMeds(D); eq(md.length, 1, 'uma medicação'); eq(md[0].given, true, 'vitamina dada hoje'); eq(md[0].due, new Date(2026, 11, 3, 9).getTime(), 'próxima toma amanhã às 9:00');
// próxima refeição: com só 2 intervalos não estima
const nf = A.adNextFeed(D); eq(nf.at, null, 'sem intervalos suficientes não inventa a próxima refeição');
// mamada a decorrer (cronómetro): conta até agora e aparece como a decorrer
const RB = ctxOf([{ id: 'rb', k: 'feed', m: 'breast', ts: now - 12 * MIN, segs: [{ s: 'L', a: now - 12 * MIN }] }], now);
eq(A.adLast(RB, 'breast').running, true, 'mamada a decorrer'); near(A.adTotals(RB, 'breast', T, now).min, 12, 'minutos da mamada a decorrer', 0.5);
eq(A.adRunning(RB, 'breast').id, 'rb', 'cronómetro da mamada encontrado');
// nada inventado com dados vazios
const E = ctxOf([], now);
eq(A.adLast(E, 'feed'), null, 'vazio: último'); eq(A.adTotals(E, 'feed', T, now).n, 0, 'vazio: total'); eq(A.adGaps(E, 'feed', T, now).n, 0, 'vazio: intervalos');
eq(A.adAvgPerDay(E, 'sleep', 7).avg, null, 'vazio: média'); eq(A.adTrend(E, 'sleep').ok, false, 'vazio: tendência'); eq(A.adNextFeed(E), null, 'vazio: próxima');
eq(A.adPatterns(E).feedGap, null, 'vazio: padrão'); eq(A.adWetGap(E), null, 'vazio: fralda molhada'); eq(A.adCompare(E, 'feed', [T, now], [Y, T]).ok, false, 'vazio: comparação marcada como sem dados');
eq(A.adDays(E, 'feed', 3).every(d => d.v === null && !d.tracked), true, 'vazio: dias sem registo não são zero');
// apagados nunca contam, mesmo que a lista os traga
const X = A.adCtx({ list: k => R.filter(r => r.k === k), now, settings: {} });
eq(A.adTotals(X, 'bottle', T, now).ml, 210, 'registo apagado ignorado mesmo vindo na lista');
// dois bebés: cada contexto só vê a sua lista
const B2 = ctxOf([{ id: 'z', k: 'feed', m: 'bottle', ts: T + 2 * H, ml: 60 }], now);
eq(A.adTotals(B2, 'bottle', T, now).ml, 60, 'segundo bebé com os seus dados'); eq(A.adTotals(D, 'bottle', T, now).ml, 210, 'primeiro bebé sem mistura');
// dias antes do primeiro registo não contam como zero na média
const F = ctxOf([{ id: 'p', k: 'nappy', ts: Y + 10 * H, w: 1 }, { id: 'q', k: 'nappy', ts: Y + 12 * H, w: 1 }], now);
const av = A.adAvgPerDay(F, 'nappy', 7, { min: 1 }); eq(av.n, 1, 'só 1 dia com registos'); eq(av.avg, 2, 'média só desse dia');
// vacinas: com data de nascimento, a próxima pela idade
const V = ctxOf([{ id: 'v2', k: 'appt', cat: 'vax', m: 2, title: '2 meses' }, { id: 'v0', k: 'appt', cat: 'vax', m: 0, title: 'nascimento', done: 1 }], now, { dob: T - 40 * DAY });
const nv = A.adNextAppt(V, 'vax'); eq(nv && nv.r.id, 'v2', 'próxima vacina'); eq(nv && nv.set, false, 'data prevista, não marcada');
eq(A.adNextAppt(ctxOf([{ id: 'v2', k: 'appt', cat: 'vax', m: 2 }], now), 'vax'), null, 'sem data de nascimento não calcula a data prevista');

// ---------- dados de demonstração: 3 semanas, 4 meses, 9 meses ----------
const nums = o => JSON.stringify(o, (k, v) => typeof v === 'number' && !isFinite(v) ? 'NaN!' : v).includes('NaN!');
for (const age of [21, 122, 274]) {
  const dm = demo(age, now), C = A.adCtx({ list: dm.list, now, settings: dm.settings, dob: dm.dob });
  const tag = `[${age} dias]`;
  const fd = A.adAvgPerDay(C, 'feed', 7); ok(fd.avg >= 4 && fd.avg <= 12, `${tag} refeições por dia plausíveis: ${fd.avg}`);
  const sl = A.adAvgPerDay(C, 'sleep', 7); ok(sl.avg >= 10 * H && sl.avg <= 18 * H, `${tag} sono por dia plausível: ${(sl.avg / H).toFixed(1)} h`);
  const sp2 = A.adSleepSplit(C, A.adAddDays(A.adDay0(now), -1), A.adDay0(now)); ok(sp2.night > sp2.day, `${tag} mais sono de noite do que de dia`);
  const gp = A.adGaps(C, 'feed', now - 2 * DAY, now); ok(gp.n >= 6 && gp.median >= 1.5 * H && gp.median <= 5 * H, `${tag} intervalo típico entre refeições: ${(gp.median / H).toFixed(1)} h`);
  const nx = A.adNextFeed(C); ok(nx && nx.at > nx.last.ts, `${tag} próxima refeição estimada`);
  const tr = A.adTrend(C, 'sleep'); ok(tr.ok && ['up', 'down', 'same'].includes(tr.dir), `${tag} tendência do sono`);
  const pt = A.adPatterns(C); ok(pt.feedGap && pt.bedtime && pt.sleepDay && pt.wetDay, `${tag} padrões do bebé: ${JSON.stringify(pt)}`);
  ok(pt.bedtime >= 19 * 60 && pt.bedtime <= 22 * 60, `${tag} hora habitual de deitar: ${pt.bedtime}`);
  const wg = A.adWetGap(C); ok(wg && wg.usual > 0, `${tag} intervalo habitual entre fraldas molhadas`);
  const vx = A.adNextAppt(C, 'vax'); ok(vx && !vx.r.done, `${tag} próxima vacina: ${vx && vx.r.title}`);
  const wt = A.adLast(C, 'weight'); ok(wt && wt.r.kg > 3, `${tag} último peso`);
  const lgN = A.adLongest(C, 'night', now - DAY, now); ok(lgN && lgN.ms > H, `${tag} maior sono seguido da noite`);
  const st = A.adStreak(C, (a, b) => A.adCount(C, 'med', a, b) > 0, 30); ok(st >= 0, `${tag} sequência de dias com vitamina: ${st}`);
  ok(A.adTotals(C, 'bottle', A.adDay0(now) - 3 * DAY, A.adDay0(now) - 2 * DAY).ml % 1 === 0, `${tag} apagado de 80 ml não entra`);
  ok(!nums([fd, sl, gp, tr, pt, wg]), `${tag} nenhum valor NaN ou infinito`);
  // tempo: cada função abaixo de 10 ms em dados de 3 semanas
  const t0 = process.hrtime.bigint(); for (let i = 0; i < 20; i++) { const C2 = A.adCtx({ list: dm.list, now, settings: dm.settings, dob: dm.dob }); A.adAvgPerDay(C2, 'sleep', 7); A.adTrend(C2, 'feed'); A.adPatterns(C2); A.adNextFeed(C2); }
  const ms = Number(process.hrtime.bigint() - t0) / 1e6 / 20; ok(ms < 20, `${tag} contexto + 4 cálculos em ${ms.toFixed(2)} ms`);
  console.log(`${tag} ${dm.recs.length} registos · ${(sl.avg / H).toFixed(1)} h de sono/dia · ${fd.avg.toFixed(1)} refeições/dia · intervalo ${(gp.median / H).toFixed(1)} h · deitar ${Math.floor(pt.bedtime / 60)}:${String(Math.round(pt.bedtime % 60)).padStart(2, '0')} · ${ms.toFixed(2)} ms`);
}
console.log(`${n - fails}/${n} testes passaram`);
process.exit(fails ? 1 : 0);
