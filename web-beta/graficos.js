'use strict';
/* Gráficos (version 106). One question per chart, with a big number, a short comparison with the period before and a
   table with the same values. Drawn by hand in SVG.
   What is shown, for a day, 7 days or 30 days: how much and how often the baby ate, how much and when it slept,
   nappies, temperature; and the growth curves of the WHO (Bebé › Peso).
   The numbers are not worked out here: they come from periodos.js, the same for the screens, the PDF and the assistant.
   Rules: each kind of record always has its own colour (--feed, --sleep, --nappy, --temp, --med); a day with nothing
   logged is a gap, never a zero; today is not in the averages, because it is not over. */

// WHO Child Growth Standards, 0 to 24 completed months: L, M, S of each month (weight, length, head circumference).
// Checked against the percentiles the app had for 0 to 6 months: the same to the decimal.
const WHO_LMS = {
  m: { kg: [[0.3487, 3.3464, 0.14602], [0.2297, 4.4709, 0.13395], [0.197, 5.5675, 0.12385], [0.1738, 6.3762, 0.11727], [0.1553, 7.0023, 0.11316], [0.1395, 7.5105, 0.1108], [0.1257, 7.934, 0.10958], [0.1134, 8.297, 0.10902], [0.1021, 8.6151, 0.10882], [0.0917, 8.9014, 0.10881], [0.082, 9.1649, 0.10891], [0.073, 9.4122, 0.10906], [0.0644, 9.6479, 0.10925], [0.0563, 9.8749, 0.10949], [0.0487, 10.0953, 0.10976], [0.0413, 10.3108, 0.11007], [0.0343, 10.5228, 0.11041], [0.0275, 10.7319, 0.11079], [0.0211, 10.9385, 0.11119], [0.0148, 11.143, 0.11164], [0.0087, 11.3462, 0.11211], [0.0029, 11.5486, 0.11261], [-0.0028, 11.7504, 0.11314], [-0.0083, 11.9514, 0.11369], [-0.0137, 12.1515, 0.11426]], cm: [[1, 49.8842, 0.03795], [1, 54.7244, 0.03557], [1, 58.4249, 0.03424], [1, 61.4292, 0.03328], [1, 63.886, 0.03257], [1, 65.9026, 0.03204], [1, 67.6236, 0.03165], [1, 69.1645, 0.03139], [1, 70.5994, 0.03124], [1, 71.9687, 0.03117], [1, 73.2812, 0.03118], [1, 74.5388, 0.03125], [1, 75.7488, 0.03137], [1, 76.9186, 0.03154], [1, 78.0497, 0.03174], [1, 79.1458, 0.03197], [1, 80.2113, 0.03222], [1, 81.2487, 0.0325], [1, 82.2587, 0.03279], [1, 83.2418, 0.0331], [1, 84.1996, 0.03342], [1, 85.1348, 0.03376], [1, 86.0477, 0.0341], [1, 86.941, 0.03445], [1, 87.8161, 0.03479]], hc: [[1, 34.4618, 0.03686], [1, 37.2759, 0.03133], [1, 39.1285, 0.02997], [1, 40.5135, 0.02918], [1, 41.6317, 0.02868], [1, 42.5576, 0.02837], [1, 43.3306, 0.02817], [1, 43.9803, 0.02804], [1, 44.53, 0.02796], [1, 44.9998, 0.02792], [1, 45.4051, 0.0279], [1, 45.7573, 0.02789], [1, 46.0661, 0.02789], [1, 46.3395, 0.02789], [1, 46.5844, 0.02791], [1, 46.806, 0.02792], [1, 47.0088, 0.02795], [1, 47.1962, 0.02797], [1, 47.3711, 0.028], [1, 47.5357, 0.02803], [1, 47.6919, 0.02806], [1, 47.8408, 0.0281], [1, 47.9833, 0.02813], [1, 48.1201, 0.02817], [1, 48.2515, 0.02821]] },
  f: { kg: [[0.3809, 3.2322, 0.14171], [0.1714, 4.1873, 0.13724], [0.0962, 5.1282, 0.13], [0.0402, 5.8458, 0.12619], [-0.005, 6.4237, 0.12402], [-0.043, 6.8985, 0.12274], [-0.0756, 7.297, 0.12204], [-0.1039, 7.6422, 0.12178], [-0.1288, 7.9487, 0.12181], [-0.1507, 8.2254, 0.12199], [-0.17, 8.48, 0.12223], [-0.1872, 8.7192, 0.12247], [-0.2024, 8.9481, 0.12268], [-0.2158, 9.1699, 0.12283], [-0.2278, 9.387, 0.12294], [-0.2384, 9.6008, 0.12299], [-0.2478, 9.8124, 0.12303], [-0.2562, 10.0226, 0.12306], [-0.2637, 10.2315, 0.12309], [-0.2703, 10.4393, 0.12315], [-0.2762, 10.6464, 0.12323], [-0.2815, 10.8534, 0.12335], [-0.2862, 11.0608, 0.1235], [-0.2903, 11.2688, 0.12369], [-0.2941, 11.4775, 0.1239]], cm: [[1, 49.1477, 0.0379], [1, 53.6872, 0.0364], [1, 57.0673, 0.03568], [1, 59.8029, 0.0352], [1, 62.0899, 0.03486], [1, 64.0301, 0.03463], [1, 65.7311, 0.03448], [1, 67.2873, 0.03441], [1, 68.7498, 0.0344], [1, 70.1435, 0.03444], [1, 71.4818, 0.03452], [1, 72.771, 0.03464], [1, 74.015, 0.03479], [1, 75.2176, 0.03496], [1, 76.3817, 0.03514], [1, 77.5099, 0.03534], [1, 78.6055, 0.03555], [1, 79.671, 0.03576], [1, 80.7079, 0.03598], [1, 81.7182, 0.0362], [1, 82.7036, 0.03643], [1, 83.6654, 0.03666], [1, 84.604, 0.03688], [1, 85.5202, 0.03711], [1, 86.4153, 0.03734]], hc: [[1, 33.8787, 0.03496], [1, 36.5463, 0.0321], [1, 38.2521, 0.03168], [1, 39.5328, 0.0314], [1, 40.5817, 0.03119], [1, 41.459, 0.03102], [1, 42.1995, 0.03087], [1, 42.829, 0.03075], [1, 43.3671, 0.03063], [1, 43.83, 0.03053], [1, 44.2319, 0.03044], [1, 44.5844, 0.03035], [1, 44.8965, 0.03027], [1, 45.1752, 0.03019], [1, 45.4265, 0.03012], [1, 45.6551, 0.03006], [1, 45.865, 0.02999], [1, 46.0598, 0.02993], [1, 46.2424, 0.02987], [1, 46.4152, 0.02982], [1, 46.5801, 0.02977], [1, 46.7384, 0.02972], [1, 46.8913, 0.02967], [1, 47.0391, 0.02962], [1, 47.1822, 0.02957]] }
};
const GW_PCT = ['3', '15', '50', '85', '97'], PCT_Z = [-1.88079, -1.03643, 0, 1.03643, 1.88079], WHO_MAX = 24;
const whoAt = ([l, m, s], z) => Math.abs(l) > 1e-9 ? m * Math.pow(1 + l * s * z, 1 / l) : m * Math.exp(s * z);
const whoTab = (lbl, sx, k) => ({ l: lbl, d: WHO_LMS[sx][k].map(r => PCT_Z.map(z => Math.round(whoAt(r, z) * 10 + 1e-8) / 10)) });
const WHO_ALL = Object.fromEntries(['m', 'f'].map(x => [x, { kg: whoTab('Peso (kg)', x, 'kg'), cm: whoTab('Comprimento (cm)', x, 'cm'), hc: whoTab('Perímetro cefálico (cm)', x, 'hc') }]));
// the chart follows the sex in the baby profile; boys when it is not set (said on the screen)
const whoS = () => S().sex === 'f' ? 'f' : 'm', gwSex = () => S().sex === 'f' ? 'raparigas' : 'rapazes';
const GW_OMS = { get kg() { return WHO_ALL[whoS()].kg; }, get cm() { return WHO_ALL[whoS()].cm; }, get hc() { return WHO_ALL[whoS()].hc; } };
function growthPoints(key, to = Infinity) {
  const dob = dobMs(), s = S(), pts = []; if (dob == null) return pts;
  if (key === 'kg' && msBw()) pts.push([0, msBw(), dob]); if (key === 'cm' && msBl()) pts.push([0, msBl(), dob]);
  for (const g of [...list('growth')].reverse()) if (msGood(key, g[key], g.ts)) /* an impossible value never sets the scale (T-104p) */ pts.push([(g.ts - dob) / DAY / 30.4375, +g[key], g.ts]);
  return pts.filter(p => p[2] < to && p[0] >= 0 && p[0] <= WHO_MAX + 0.5).sort((a, b) => a[0] - b[0]);
}
// The newest measurement, whatever the age: { ts, v, m: age in months or null, birth }. The curves stop at 24 months, the measurements do not.
function growthLast(key, to = Infinity) {
  const dob = dobMs(), g = list('growth').find(x => msGood(key, x[key], x.ts) && x.ts < to), b = key === 'kg' ? msBw() : key === 'cm' ? msBl() : 0;
  return g ? { ts: g.ts, v: +g[key], m: dob == null ? null : (g.ts - dob) / DAY / 30.4375 } : b > 0 && !(dob >= to) ? { ts: dob, v: b, m: 0, birth: true } : null;
}
// Every measurement before a date, the one at birth too: { ts, age, c: weight, length and head, each { n: name, t: value, p: percentile } } (T-53)
function growthRows(to = Infinity) {
  const dob = dobMs(), ok = (k, g) => msGood(k, g[k], g.ts) ? g[k] : 0, R = list('growth').filter(g => g.ts < to).map(g => ({ ts: g.ts, kg: ok('kg', g), cm: ok('cm', g), hc: ok('hc', g) })).filter(g => g.kg || g.cm || g.hc);
  if (dob != null && dob < to && dob <= Date.now() && (msBw() || msBl())) R.push({ ts: dob, kg: msBw(), cm: msBl(), birth: 1 });
  return R.sort((a, b) => a.ts - b.ts).map(g => ({ ts: g.ts, age: g.birth ? tr('ao nascer') : dob == null || g.ts < dob ? '' : tr(ageText(g.ts)), c: [['kg', 'Peso'], ['cm', 'Comprimento'], ['hc', 'PC']].map(([k, n]) => { const v = +g[k], q = v > 0 && dob != null ? pctOf(k, (g.ts - dob) / DAY / 30.4375, v) : null; return { n: tr(n), t: v > 0 ? dc(v) + UM + (k === 'kg' ? ' kg' : ' cm') : '', p: q == null ? '' : pctTxt(q) }; }) }));
}
// What changed since the measurement before (the one at birth counts): "Mais 320 g desde 15/11/2026, em 30 dias." (T-64)
function growthDelta(key) {
  const g = list('growth').filter(x => msGood(key, x[key], x.ts)), dob = dobMs(), b = key === 'kg' ? msBw() : key === 'cm' ? msBl() : 0; if (!g.length) return '';
  const p = g[1] ? { ts: g[1].ts, v: +g[1][key] } : b > 0 && dob != null && dob < g[0].ts ? { ts: dob, v: b } : null; if (!p) return '';
  const n = pdCount(day0(p.ts), day0(g[0].ts)), v = +(g[0][key] - p.v).toFixed(3), a = Math.abs(v), t = key !== 'kg' ? dc(a) + UM + ' cm' : IMPERIAL ? a < .45 ? Math.round(a * 35.274) + ' oz' : dc(a) + UM + ' kg' : Math.round(a * 1000) + ' g';
  return tx((v > 0 ? 'Mais {a} desde {b}' : v < 0 ? 'Menos {a} desde {b}' : 'Igual desde {b}') + (n === 1 ? ', em {n} dia.' : ', em {n} dias.'), { a: t, b: dmy(p.ts), n });
}
// Where it is on the WHO curves, in words; without a percentile, why.
const gwWhere = (key, l) => l.m == null ? 'sem percentil: falta a data de nascimento' : band(key, l.m, l.v) || (l.m > WHO_MAX ? 'sem percentil: as curvas desta app vão até aos 24 meses' : 'sem percentil: a data é anterior ao nascimento');
function growthLine(key) {
  const l = growthLast(key); if (!l) return ''; const u = key === 'kg' ? 'kg' : 'cm', p = { a: dmy(l.ts), b: dc(l.v) + UM + ' ' + u, c: tr(gwWhere(key, l)) };
  return l.birth ? tx('A última medição é a do nascimento: {a}, {b}.', { a: p.b, b: p.c }) : tx('A última medição, de {a}, foi {b}, {c}.', p);
}
function band(key, m, v) {
  if (!(m >= 0 && m <= WHO_MAX)) return ''; const i = Math.min(WHO_MAX - 1, Math.floor(m)), f = m - i, row = GW_OMS[key].d[i].map((a, j) => a + (GW_OMS[key].d[i + 1][j] - a) * f);
  if (v < row[0]) return 'abaixo do percentil 3'; if (v > row[4]) return 'acima do percentil 97';
  for (let j = 0; j < 4; j++) if (v <= row[j + 1]) return `entre os percentis ${GW_PCT[j]} e ${GW_PCT[j + 1]}`;
}
// how many of every 100 babies of the same age and sex have less than this
function pctOf(key, m, v) {
  if (m < 0 || m > WHO_MAX || !(v > 0)) return null; const T = WHO_LMS[whoS()][key], i = Math.min(WHO_MAX - 1, Math.floor(m)), f = m - i, [l, M, s] = T[i].map((a, j) => a + (T[i + 1][j] - a) * f);
  const z = Math.abs(l) > 1e-9 ? (Math.pow(v / M, l) - 1) / (l * s) : Math.log(v / M) / s;
  const t = 1 / (1 + 0.2316419 * Math.abs(z)), q = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return Math.max(0, Math.min(100, (z > 0 ? 1 - q : q) * 100));
}
const pctTxt = p => p < 1 ? tx('menos de {a}', { a: 1 }) : p > 99 ? tx('mais de {a}', { a: 99 }) : String(Math.round(p));
function pctSay(key, p) {
  const o = { a: pctTxt(p) }, f = S().sex === 'f';
  return key === 'kg' ? tx(f ? 'De cada 100 raparigas da mesma idade, {a} pesam menos.' : 'De cada 100 rapazes da mesma idade, {a} pesam menos.', o)
    : key === 'cm' ? tx(f ? 'De cada 100 raparigas da mesma idade, {a} medem menos.' : 'De cada 100 rapazes da mesma idade, {a} medem menos.', o)
      : tx(f ? 'De cada 100 raparigas da mesma idade, {a} têm a cabeça mais pequena.' : 'De cada 100 rapazes da mesma idade, {a} têm a cabeça mais pequena.', o);
}

// ---------- state ----------
// The period: 1, 7, 14 or 30 days, or 'c', since the last appointment (lastVisit). GR_MAX: more days than this do not fit side by side.
let grP = 0, grOff = 0, grMove = 0; const GR_PER = [1, 7, 14, 30, 'c'], GR_MAX = 92;
const grVal = v => v === 'c' ? 'c' : +v, grSpan = () => { if (grP !== 'c') return grP; const v = lastVisit(); return v == null ? 30 : Math.min(GR_MAX, pdCount(v, day0(Date.now())) + 1); };
const grSel = {}, grOpen = new Set(), GR = {}; // GR[id]: the points on screen, { x, y, r: text, row: cells of the table }
const grLoc = () => ({ pt: 'pt-PT', 'pt-BR': 'pt-BR', en: 'en-GB', es: 'es-ES', fr: 'fr-FR' })[LANG] || 'pt-PT';
// The seven names, made once for each language: a new formatter for every name was the slowest part of opening this screen. Chosen by
// the local day, so that a change of time zone never leaves an old name behind (2 January 2000 was a Sunday).
const grWkN = {}, grWk = d => { const l = grLoc(), i = new Date(d).getDay(); if (!(i >= 0)) return ''; try { return (grWkN[l] = grWkN[l] || [...Array(7).keys()].map(k => new Date(2000, 0, 2 + k, 12).toLocaleDateString(l, { weekday: 'short' }).replace(/\.$/, '').slice(0, 3)))[i]; } catch (e) { return ''; } };
const grDm = d => dmy(d).slice(0, 5), grDay = d => grWk(d) + ' ' + grDm(d);
const grN = v => dc(r1(v));
const grUml = IMPERIAL ? 'oz' : 'ml', grMl = v => IMPERIAL ? U.oz(+(+v).toFixed(2)) : dc(Math.round(v)); // the ounces of the rest of the app, not a rounding of its own (T-106s)

// ---------- numbers ----------
// Everything is counted by periodos.js, the same as in the PDF, the summary and the assistant; here it is only drawn.
// The first day with a record: the days before it are not "no records", the app was not in use yet.
function grFirst() { let m = null; for (const k of PD_KINDS) for (const r of list(k)) if (r.ts && (m == null || r.ts < m)) m = r.ts; return m == null ? null : pdDay0(m); }
// the n days that end `back` days ago, each with its numbers (pdDayOf), its feeds, nappies, gaps and stretches of sleep
function grDays(n, back) {
  const C = pctx(), last = pdDayAdd(C.now, -back), first = grFirst(), [nights, naps] = pdSleeps(C), run = list('sleep').some(r => r.end == null);
  const cut = (L, d, night) => pdStretches(C, L, d.d0, d.d1).map(s => ({ a: Math.max(s[0], d.d0), b: Math.min(s[1], d.d1), night, from: s[0], to: run && s[1] === C.now ? null : s[1] }));
  return pdDays(C, pdDayAdd(last, 1 - n), last).map(d => ({ ...d, before: first == null || d.d0 < first, F: pdIn(C, list('feed'), d.d0, d.d1).sort((a, b) => a.ts - b.ts), N: pdIn(C, list('nappy'), d.d0, d.d1), gaps: pdGaps(C, list('feed'), d.d0, d.d1), sl: [...cut(nights, d, true), ...cut(naps, d, false)].sort((a, b) => a.a - b.a) }));
}
// one per chart. u: the unit of the scale; v: value of a day, null when the day says nothing; parts: the pieces of the bar; f: how a value is written; k: what one unit of the scale is
const grLasts = v => s => s.rec || v(s) > 0 ? v(s) : null; // the end of the night before shows in a day without records
const GR_M = {
  ml: { c: 'feed', u: grUml, q: 'Quanto bebeu de biberão?', v: s => s.rec ? s.ml : null, k: IMPERIAL ? 29.5735 : 1, f: v => grMl(v) + ' ' + grUml, on: s => s.bottle, w: s => s.bottle ? tx(s.bottle === 1 ? '{a} biberão' : '{a} biberões', { a: s.bottle }) : '', ev: s => s.F.filter(f => f.m === 'bottle' && f.ml > 0).map(f => [f.ts, f.ml, tr(f.milk === 'breast' ? 'Leite materno' : f.milk ? 'Fórmula' : 'Biberão')]) },
  min: { c: 'feed', u: 'min', q: 'Quanto tempo mamou no peito?', v: s => s.rec ? s.breastMin : null, f: v => Math.round(v) + ' min', on: s => s.breastMin, w: s => s.breast ? tx(s.breast === 1 ? '{a} vez' : '{a} vezes', { a: s.breast }) : '', ev: s => s.F.filter(f => f.m === 'breast' && pdBreastMin(pctx(), f) >= .5).map(f => [f.ts, pdBreastMin(pctx(), f), '']) },
  feeds: { c: 'feed', q: 'Quantas vezes comeu?', v: s => s.rec ? s.feeds : null, f: v => grN(v), on: s => s.feeds, w: () => '', one: v => tx(grN(v) === '1' ? '{a} vez' : '{a} vezes', { a: grN(v) }) },
  gap: { c: 'feed', u: 'h', q: 'De quanto em quanto tempo comeu?', v: s => pdMedian(s.gaps.map(g => g.ms)), f: ms => dur(ms), k: 36e5, on: s => s.gaps.length, w: s => s.gaps.length > 1 ? tx('o mais longo {a}', { a: dur(Math.max(...s.gaps.map(g => g.ms))) }) : '', ev: s => s.gaps.map(g => [g.b, g.ms, tr('desde a refeição anterior')]), mean: 1 },
  sleep: { c: 'sleep', u: 'h', q: 'Quanto dormiu?', v: grLasts(s => s.sleep), f: ms => dur(ms), k: 36e5, on: s => s.sleep, parts: s => [s.night, s.nap], leg: ['Noite', 'Sestas'], w: s => { const n = s.sl.filter(x => !x.night).length; return [s.night ? tr('Noite') + ' ' + dur(s.night) : '', s.nap ? tr('Sestas') + ' ' + dur(s.nap) + (n > 1 ? ` (${n})` : '') : ''].filter(Boolean).join(' · '); } },
  nappy: { c: 'nappy', q: 'Quantas fraldas?', v: s => s.rec ? s.nappies : null, f: v => grN(v), on: s => s.nappies, side: s => [s.wet, s.dirty], leg: ['Xixi', 'Cocó'], w: s => `${tr('Xixi')} ${s.wet} · ${tr('Cocó')} ${s.dirty}`, one: v => tx(grN(v) === '1' ? '{a} fralda' : '{a} fraldas', { a: grN(v) }) }
};
// The average of a period, by the one rule there is (pdMean): the days already over and with something recorded. For the time
// between feeds, the middle one of all the gaps of those days. null when there is no such day.
function grAvg(M, st, v) {
  if (M.mean) { const D = pdFull(st).filter(s => s.gaps.length); return D.length ? { v: pdMedian(D.flatMap(s => s.gaps.map(g => g.ms))), n: D.length } : null; }
  const m = pdMean(st, v || (s => M.v(s) || 0)); return m.n ? m : null;
}
const grSay = (M, v) => (M.one || M.f)(v);
const grAvgTxt = (M, a, v) => a ? tx(a.n === 1 ? 'média de {n} dia: {a}' : 'média de {n} dias: {a}', { n: a.n, a: v || grSay(M, a.v) }) : tr('sem média: ainda não há dias completos');

// ---------- drawing ----------
const grStep = n => n > 60 ? 21 : n > 31 ? 14 : 7; // a date under every so many days, so that they do not touch
const GW = 340, GL = 34, GR_ = 8, GT = 26, GB = 38, GN = 58; // GN: the left edge when the lines have a name ("dom 20", "Couche") that has to fit also with the large letter
// a clean scale: 3 or 4 steps from zero
function grScale(mx) { const raw = Math.max(mx, 1e-9) / 3, e = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map(k => k * e).find(k => k >= raw - 1e-9), s = mx <= 3 ? 1 : st, top = Math.max(s, Math.ceil(mx / s - 1e-9) * s); return { top, t: [...Array(Math.round(top / s) + 1)].map((_, i) => i * s) }; }
const grBar = (x, w, y0, y1, cls) => { const h = y0 - y1; if (h <= 0) return ''; const r = Math.min(4, w / 2, h); return `<path class="${cls}" d="M${x.toFixed(1)} ${y0.toFixed(1)}V${(y1 + r).toFixed(1)}Q${x.toFixed(1)} ${y1.toFixed(1)} ${(x + r).toFixed(1)} ${y1.toFixed(1)}H${(x + w - r).toFixed(1)}Q${(x + w).toFixed(1)} ${y1.toFixed(1)} ${(x + w).toFixed(1)} ${(y1 + r).toFixed(1)}V${y0.toFixed(1)}Z"/>`; };
// The second kind of a chart (naps, cocó) has stripes: at small hours everything is the same red, and colour alone never says what a mark is.
const grSvg = (h, body, say, id) => `<svg class="gr" viewBox="0 0 ${GW} ${h}" role="img" aria-label="${esc(say)}" style="--h:url(#grh-${id})"><defs><pattern id="grh-${id}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="h0" width="4" height="4"/><rect class="h1" width="4" height="2"/></pattern></defs>${body}</svg>`;
const grUnit = u => `<text x="${GL - 5}" y="9" text-anchor="end">${u}</text>`; // the unit, on top of the scale
const grY = (sc, h, u) => { const y = v => h - GB - v / sc.top * (h - GB - GT); return [y, sc.t.map(v => `<line class="${v ? 'gl' : 'ax'}" x1="${GL}" x2="${GW - GR_}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text x="${GL - 5}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${dc(+v.toFixed(2))}</text>`).join('') + (u ? grUnit(u) : '')]; };
const grHours = (h, y = h - GB + 14, L = GL) => [0, 6, 12, 18, 24].map(k => `<text x="${(L + k / 24 * (GW - L - GR_)).toFixed(1)}" y="${y}" text-anchor="${k === 24 ? 'end' : k ? 'middle' : 'start'}">${p2(k)}h</text>`).join('');
// by the clock on the wall, like the scale: on the day the hour changes, 06:00 is still under 06h
const grPart = (d0, t) => { if (t <= d0) return 0; if (t >= pdDayAdd(d0, 1)) return 1; const d = new Date(t); return (d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60) / 1440; };
const grAt = (d0, t, L = GL) => L + grPart(d0, t) * (GW - L - GR_);

// bars, one per day (or, for one day, one per record at its hour)
function grBars(id, M, st, avg) {
  const H0 = 182, one = st.length === 1, P = [], K = M.k || 1, num = []; let g = '', mx = 0, top = '';
  if (one) {
    const E = M.ev(st[0]); mx = Math.max(...E.map(e => e[1] / K), 0); const sc = grScale(mx), [y, ax] = grY(sc, H0, M.u); g = ax + grHours(H0);
    E.forEach((e, i) => { const x = grAt(st[0].d0, e[0]); g += `<g class="b" data-i="${i}">${grBar(Math.min(GW - GR_ - 8, Math.max(GL, x - 4)), 8, y(0), y(e[1] / K), 'f1')}</g>`; P.push({ x, r: `${hm(e[0])} · ${M.f(e[1])}${e[2] ? ' · ' + e[2] : ''}`, row: [hm(e[0]), M.f(e[1])] }); });
    return { g, P, H0 };
  }
  mx = Math.max(...st.map(s => M.side ? Math.max(...M.side(s)) : (M.v(s) || 0) / K), avg && !M.side ? avg.v / K : 0); const sc = grScale(mx), [y, ax] = grY(sc, H0, M.u), n = st.length, sl = (GW - GL - GR_) / n; g = ax;
  st.forEach((s, i) => {
    const cx = GL + sl * (i + .5), v = s.before ? null : M.v(s), h = v == null ? null : v / K, w = Math.min(24, Math.max(sl - 2, sl * .7)); let b = '';
    if (v != null) {
      if (M.side) { const [a, c] = M.side(s), q = Math.min(12, Math.max((sl - 3) / 2, sl * .35)); b = grBar(cx - q - (n > 30 ? 0 : 1), q, y(0), y(a), 'f1') + grBar(cx + (n > 30 ? 0 : 1), q, y(0), y(c), 'f2'); }
      else if (M.parts) { const [a, c] = M.parts(s).map(x => x / K), k = a && c ? 2 : 0; b = (a ? c ? `<rect class="f1" x="${(cx - w / 2).toFixed(1)}" width="${w.toFixed(1)}" y="${y(a).toFixed(1)}" height="${(y(0) - y(a)).toFixed(1)}"/>` : grBar(cx - w / 2, w, y(0), y(a), 'f1') : '') + (c ? grBar(cx - w / 2, w, y(a) - k, Math.min(y(a) - k - 1, y(a + c)), 'f2') : ''); }
      else b = grBar(cx - w / 2, w, y(0), y(h), 'f1');
      if (n <= 7 && !M.side) { const t = M === GR_M.ml ? grMl(v) : grN(M === GR_M.min ? Math.round(h) : h); top += `<text class="v" x="${cx.toFixed(1)}" y="${(y(h) - 5).toFixed(1)}" text-anchor="middle">${esc(t)}</text>`; num.push([cx, y(h) - 5, String(t).length * 5.8 + 3]); }
    } else if (!s.before) b = `<text x="${cx.toFixed(1)}" y="${(y(0) - 4).toFixed(1)}" text-anchor="middle">–</text>`;
    g += `<g class="b${s.today ? ' now' : ''}" data-i="${i}">${b}</g>` + (n <= 7 ? `<text x="${cx.toFixed(1)}" y="${H0 - GB + 14}" text-anchor="middle">${esc(grWk(s.d0))}</text><text x="${cx.toFixed(1)}" y="${H0 - GB + 30}" text-anchor="middle">${new Date(s.d0).getDate()}</text>` : (n - 1 - i) % grStep(n) === 0 ? `<text x="${(i === n - 1 ? GW : Math.max(GL + 24, cx)).toFixed(1)}" y="${H0 - GB + 14}" text-anchor="${i === n - 1 ? 'end' : 'middle'}">${grDm(s.d0)}</text>` : '');
    const val = v == null ? tr('sem registos') : grSay(M, v), more = v == null ? '' : M.w(s); P.push({ x: cx, no: s.before, r: `${grDay(s.d0)}${s.today ? ' (' + tr('até agora') + ')' : ''} · ${val}${more ? ' · ' + more : ''}`, row: [grDay(s.d0), val, ...(M.leg ? (M.parts || M.side)(s).map(q => v == null ? '' : M.f(q)) : [])] });
  });
  if (avg && !M.side && avg.n > 1) { // the line stops at each number it would cross out (T-106n)
    const ya = y(avg.v / K), seg = (a, b) => b > a ? `<line class="avg" x1="${a.toFixed(1)}" x2="${b.toFixed(1)}" y1="${ya.toFixed(1)}" y2="${ya.toFixed(1)}"/>` : ''; let x0 = GL;
    for (const [cx, base, half] of num) if (ya > base - 15 && ya < base + 4) { g += seg(x0, cx - half); x0 = cx + half; }
    g += seg(x0, GW - GR_);
  }
  return { g: g + top, P, H0 };
}
// records of one day as dots on the hours, one line per kind
function grDots(st, rows) {
  const H0 = 30 + rows.length * 34, L0 = rows.some(r => r[0]) ? GN : GL, P = []; let g = ''; const O = rows.flatMap((r, j) => r[2].map(x => [x, j])).sort((a, b) => a[0].ts - b[0].ts || a[1] - b[1]); // by the hour, whatever the kind: the table and the arrows follow it
  rows.forEach(([name, cls, L, say], j) => { const y = 24 + j * 34; g += `<line class="gl" x1="${L0}" x2="${GW - GR_}" y1="${y}" y2="${y}"/><text x="0" y="${y + 4}">${esc(tr(name))}</text>`; for (const r of L) { const i = O.findIndex(q => q[0] === r && q[1] === j), x = Math.min(GW - GR_ - 5, Math.max(L0 + 5, grAt(st.d0, r.ts, L0))); g += `<g class="b" data-i="${i}"><circle class="${cls}" cx="${x.toFixed(1)}" cy="${y}" r="5.500"/></g>`; P[i] = { x, y, r: `${hm(r.ts)} · ${say(r)}`, row: [hm(r.ts), say(r)] }; } });
  return { g: g + grHours(H0, H0 - 6, L0), P, H0 };
}
// the 24 hours of each day, one line per day: the night from left to right, the naps in between
function grLine(st) {
  const L0 = st.length > 1 ? GN : GL, n = st.length, one = n === 1, rh = one ? 30 : n <= 7 ? 18 : n <= 14 ? 11 : n <= 31 ? 6 : 4, gp = one ? 0 : n <= 7 ? 8 : n <= 14 ? 5 : n <= 31 ? 3 : 1, T = 20, H0 = T + n * (rh + gp) + (one ? 6 : 0) + 16, P = []; let g = '';
  for (const k of [0, 6, 12, 18, 24]) { const x = L0 + k / 24 * (GW - L0 - GR_); g += `<line class="gl" x1="${x}" x2="${x}" y1="${T - 4}" y2="${H0 - 16}"/>`; } g += grHours(H0, 11, L0) + (n > 7 ? grHours(H0, H0 - 2, L0) : '');
  let i = 0; [...st].reverse().forEach((s, k) => { // the newest day on top
    const y = T + k * (rh + gp), blk = s.sl.map(b => { const x0 = grAt(s.d0, b.a, L0), x1 = grAt(s.d0, b.b, L0), w = Math.max(1.5, x1 - x0), rc = `<rect class="${b.night ? 'f1' : 'f2'}" x="${x0.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${rh}" rx="${Math.min(3, w / 2)}"/>`; if (!one) return rc; const at = hm(b.from) + (b.to ? ' ' + tr('às') + ' ' + hm(b.to) : ''), kd = tr(b.night ? 'Sono da noite' : 'Sesta'), ln = dur((b.to || Date.now()) - b.from); P.push({ x: (x0 + x1) / 2, x0, x1, r: `${at} · ${kd}, ${ln}`, row: [at, kd, ln] }); return `<g class="b" data-i="${i++}">${rc}</g>`; }).join('');
    if (one) { g += `<rect class="tk" x="${L0}" y="${y}" width="${GW - L0 - GR_}" height="${rh}" rx="3"/>` + blk; return; }
    const w = s.sleep ? GR_M.sleep.w(s) : tr(s.rec ? 'sem sono registado' : 'sem registos'); g += `<g class="b" data-i="${i}"><rect class="tk" x="${L0}" y="${y}" width="${GW - L0 - GR_}" height="${rh}" rx="${n <= 7 ? 3 : 1}"/>${blk}</g>` + (n <= 7 ? `<text x="0" y="${y + rh / 2 + 4}">${esc(grWk(s.d0))} ${new Date(s.d0).getDate()}</text>` : n <= 14 ? `<text x="0" y="${y + rh / 2 + 4}"${k % 2 ? ' class="alt"' : ''}>${grDm(s.d0)}</text>` : k % 7 === 0 ? `<text x="0" y="${y + rh / 2 + 4}">${grDm(s.d0)}</text>` : ''); i++;
    P.push({ y: y + rh / 2, no: s.before, r: `${grDay(s.d0)}${s.today ? ' (' + tr('até agora') + ')' : ''} · ${w}`, row: [grDay(s.d0), s.sl.map(b => hm(b.a) + ' ' + tr('às') + ' ' + (b.b === s.d1 ? '24:00' : hm(b.b))).join(', ') || w] });
  });
  return { g, P, H0 };
}
// The days under a drawing whose left edge is at L: weekday and number, or a date every so often.
const grDaysX = (st, H0, x) => st.map((s, i) => { const cx = x((s.d0 + s.d1) / 2), n = st.length; return n <= 7 ? `<text x="${cx.toFixed(1)}" y="${H0 - GB + 14}" text-anchor="middle">${esc(grWk(s.d0))}</text><text x="${cx.toFixed(1)}" y="${H0 - GB + 30}" text-anchor="middle">${new Date(s.d0).getDate()}</text>` : (n - 1 - i) % grStep(n) === 0 ? `<text x="${(i === n - 1 ? GW : Math.max(GL + 24, cx)).toFixed(1)}" y="${H0 - GB + 14}" text-anchor="${i === n - 1 ? 'end' : 'middle'}">${grDm(s.d0)}</text>` : ''; }).join('');
// Temperature, with the line of 38 °C, and under it one line for each medicine with a mark at each dose, on the same hours (T-52).
const GR_MEDS = 5;
function grTemp(st, G) {
  const L = st.flatMap(s => [...s.temps].sort((x, y) => x.ts - y.ts)), a = st[0].d0, z = st[st.length - 1].d1, cv = c => IMPERIAL ? c * 1.8 + 32 : c, lo = Math.min(36, ...L.map(t => Math.floor(t.c))), hi = Math.max(39, ...L.map(t => Math.ceil(t.c + .2))), P = [], one = st.length === 1;
  const B = L.length ? 128 : 6, M = G.slice(0, GR_MEDS), H0 = B + (M.length ? 4 + M.length * 34 : 0) + GB, y = c => B - (c - lo) / (hi - lo) * (B - GT), x = t => GL + 6 + (one ? grPart(a, t) : (t - a) / (z - a)) * (GW - GL - GR_ - 12), at = t => (one ? '' : grDay(t) + ' ') + hm(t); let g = '', step = hi - lo > 5 ? 2 : 1;
  if (!one && st.length <= 14) for (const s of st.slice(1)) g += `<line class="gl" x1="${x(s.d0).toFixed(1)}" x2="${x(s.d0).toFixed(1)}" y1="${L.length ? GT : B}" y2="${H0 - GB}"/>`;
  if (L.length) {
    const T = []; if (IMPERIAL) for (let f = Math.ceil(cv(lo) / (2 * step)) * 2 * step; f <= cv(hi) + 1e-9; f += 2 * step) T.push([f, (f - 32) / 1.8]); else for (let c = lo; c <= hi; c += step) T.push([c, c]); // round values in both scales
    g += grUnit(IMPERIAL ? '°F' : '°C'); for (const [v, c] of T) g += `<line class="gl" x1="${GL}" x2="${GW - GR_}" y1="${y(c).toFixed(1)}" y2="${y(c).toFixed(1)}"/><text x="${GL - 5}" y="${(y(c) + 4).toFixed(1)}" text-anchor="end">${v}</text>`;
    g += `<line class="avg" x1="${GL}" x2="${GW - GR_}" y1="${y(38).toFixed(1)}" y2="${y(38).toFixed(1)}"/>`; if (L.length > 1) g += `<polyline class="ln" points="${L.map(t => x(t.ts).toFixed(1) + ',' + y(t.c).toFixed(1)).join(' ')}"/>`;
  }
  // a fever is a filled dot, the others are open: not only a colour apart
  L.forEach((t, i) => { g += `<g class="b" data-i="${i}"><circle class="${t.c >= 38 ? 'f1' : 'f0'}" cx="${x(t.ts).toFixed(1)}" cy="${y(t.c).toFixed(1)}" r="4.500"/></g>`; const v = dc(t.c, 1) + UM + ' °C'; P.push({ ts: t.ts, x: x(t.ts), y: y(t.c), r: `${at(t.ts)} · ${v}${t.c >= 38 ? ' · ' + tr('Febre') : ''}`, row: [at(t.ts), v + (t.c >= 38 ? ' · ' + tr('Febre') : '')] }); });
  M.forEach((m, j) => { const yy = B + 4 + j * 34 + 24; g += `<text class="mn" x="${GL}" y="${yy - 9}">${esc(m.name.length > 30 ? m.name.slice(0, 29) + '…' : m.name)}</text><line class="gl" x1="${GL}" x2="${GW - GR_}" y1="${yy}" y2="${yy}"/>`; for (const d of m.a) { const i = P.length, r = one ? 5 : st.length <= 31 ? 4 : 3, cx = x(d.ts); g += `<g class="b" data-i="${i}"><path class="fm" d="M${cx.toFixed(1)} ${yy - r - 1}L${(cx + r + 1).toFixed(1)} ${yy}L${cx.toFixed(1)} ${yy + r + 1}L${(cx - r - 1).toFixed(1)} ${yy}Z"/></g>`; P.push({ ts: d.ts, x: cx, y: yy, r: `${at(d.ts)} · ${tr(d.name)} · ${d.dose}`, row: [at(d.ts), `${tr(d.name)} · ${d.dose}`] }); } });
  // the table has every record, also those of the medicines that did not fit in the drawing
  const rows = [...P.map(p => [p.ts, p.row]), ...G.slice(GR_MEDS).flatMap(m => m.a.map(d => [d.ts, [at(d.ts), `${tr(d.name)} · ${d.dose}`]]))].sort((p, q) => p[0] - q[0]).map(p => p[1]);
  return { g: g + (one ? grHours(H0) : grDaysX(st, H0, x)), P, H0, L, rows };
}
// The card of both. The large number is the highest temperature; the sentence says on how many days there was fever.
function grFever(st) {
  const one = st.length === 1, T = st.flatMap(s => s.temps), G = medGroups(medDoses(st[0].d0, st[st.length - 1].d1)) /* what is given every day comes last */ .map(x => ({ ...x, day: S().meds.some(m => pdName(m.name) === pdName(x.name)) ? 1 : 0, name: tr(x.name) })).sort((x, y) => x.day - y.day || y.a.length - x.a.length); if (!T.length && !G.length) return '';
  const m = T.length ? T.reduce((x, y) => y.c > x.c ? y : x) : null, F = st.filter(s => s.temps.some(t => t.c >= 38)).length, V = '38' + UM + ' °C', at = t => (one ? '' : grDay(t) + ' ') + hm(t), n = G.reduce((k, x) => k + x.a.length, 0);
  const sub = m ? [tx('A mais alta, {a}', { a: at(m.ts) }), F ? one ? tr('Febre') : tx(F === 1 ? 'febre em {n} dia' : 'febre em {n} dias', { n: F }) : tx('nenhuma de {a} ou mais', { a: V })].join(' · ') : tr('Sem temperaturas neste período. Aqui estão as tomas de medicação.');
  const doses = G.length ? `<h4>${esc(tr('Medicação dada'))}</h4><ul class="dose">${G.map(x => { const L = [...x.a].reverse(), k = 6, row = d => `<li><b>${esc(at(d.ts))}</b> <span>${esc(d.dose)}</span></li>`; return `<li><span class="dn"><b>${esc(x.name)}</b> <small>${esc(tx(x.a.length === 1 ? '{n} toma' : '{n} tomas', { n: x.a.length }))}</small></span><ul>${L.slice(0, k).map(row).join('')}</ul>${L.length > k ? `<small>${esc(tx('Aqui estão as {n} mais recentes; todas estão na tabela.', { n: k }))}</small>` : ''}</li>`; }).join('')}</ul>` : '';
  const more = G.length > GR_MEDS ? `<small>${esc(tx('No desenho cabem {n} medicamentos; na lista e na tabela estão todos.', { n: GR_MEDS }))}</small>` : '';
  return grCard('temp', 'temp', G.length ? T.length ? 'Que temperatura teve e que medicação tomou?' : 'Que medicação tomou?' : 'Que temperatura teve?', m ? dc(m.c, 1) + UM + ' °C' : tx(n === 1 ? '{n} toma' : '{n} tomas', { n }), sub, grTemp(st, G), { leg: `<div class="legend">${T.length ? `<span><i class="ka"></i>${esc(tx('Febre: {a} ou mais', { a: V }))}</span>` : ''}${G.length ? `<span><i class="km"></i>${esc(tr('Uma toma'))}</span>` : ''}</div>`, after: more + doses, head: ['Quando', G.length ? T.length ? 'Temperatura ou toma' : 'Toma' : 'Temperatura'] });
}
// The time between feeds: a dot for each gap and a short line for the middle one of the day.
function grGaps(M, st, avg) {
  const H0 = 192, P = [], K = 36e5, A = st.flatMap(s => s.gaps.map(g => g.ms / K)), [y, ax] = grY(grScale(Math.max(...A)), H0, M.u), n = st.length, sl = (GW - GL - GR_) / n, cx = i => GL + sl * (i + .5), r = n <= 7 ? 4 : n <= 31 ? 2.5 : 1.7; let g = ax;
  const rows = st.map((s, i) => { const v = M.v(s); if (s.before) return null;
    let b = ''; for (const q of s.gaps) { b += `<g class="b${s.today ? ' now' : ''}" data-i="${P.length}"><circle class="f1" cx="${cx(i).toFixed(1)}" cy="${y(q.ms / K).toFixed(1)}" r="${r}"/></g>`; P.push({ x: cx(i), y: y(q.ms / K), r: `${grDay(s.d0)} · ${hm(q.a)} → ${hm(q.b)} · ${M.f(q.ms)}` }); }
    if (v == null) g += `<text x="${cx(i).toFixed(1)}" y="${(y(0) - 4).toFixed(1)}" text-anchor="middle">–</text>`; else { const w = Math.min(15, sl * .45); g += b + `<line class="mid" x1="${(cx(i) - w).toFixed(1)}" x2="${(cx(i) + w).toFixed(1)}" y1="${y(v / K).toFixed(1)}" y2="${y(v / K).toFixed(1)}"/>`; }
    return [grDay(s.d0), v == null ? s.rec ? '–' : tr('sem registos') : M.f(v), v == null ? '' : M.f(Math.max(...s.gaps.map(q => q.ms))), v == null ? '' : String(s.gaps.length)]; }).filter(Boolean);
  if (avg && avg.n > 1) g += `<line class="avg" x1="${GL}" x2="${GW - GR_}" y1="${y(avg.v / K).toFixed(1)}" y2="${y(avg.v / K).toFixed(1)}"/>`;
  return { g: g + grDaysX(st, H0, t => cx(st.findIndex(s => t >= s.d0 && t < s.d1))), P, H0, rows };
}

// ---------- the card ----------
const grLeg = (L, avg, line = true, now = false) => `<div class="legend">${(L || []).map((x, i) => `<span><i class="${i ? 'k2' : 'k1'}"></i>${esc(tr(x))}</span>`).join('')}${avg ? `<span>${line ? '<i class="ka"></i>' : ''}${esc(avg)}</span>` : ''}${now ? `<span><i class="kn"></i>${esc(tr('hoje, até agora'))}</span>` : ''}</div>`;
function grCard(id, c, q, big, sub, R, o = {}) {
  GR[id] = R.P; const s = grSel[id], sel = s != null && R.P[s] && !R.P[s].no ? s : null, g = sel == null ? R.g : R.g.replace(`data-i="${sel}"`, `data-i="${sel}" data-on`), rows = R.rows || R.P.filter(p => !p.no).map(p => p.row);
  return `<div class="card grc" data-t data-gr="${id}" style="--c:var(--${c})"><h3>${esc(tr(q))}</h3>${big ? `<p class="grn"><b>${esc(big)}</b>${o.unit ? ` <span>${esc(o.unit)}</span>` : ''}</p>` : ''}${sub ? `<p class="mute grs">${esc(sub)}</p>` : ''}
    <div class="grv${sel != null ? ' sel' : ''}" tabindex="0" role="group" aria-label="${esc(tr(q) + ' ' + tr('Usa as setas do teclado para ver cada valor.'))}">${grSvg(R.H0, g, o.say || [tr(q), [big, o.unit].filter(Boolean).join(' '), sub].filter(Boolean).join('. ').replace(/([?.!])\. /g, '$1 '), id)}</div>
    <p class="grr" aria-live="polite">${esc(sel != null ? R.P[sel].r : tr('Toca no gráfico para ver cada valor.'))}</p>${o.leg || ''}${o.after || ''}
    <details class="grt"${grOpen.has(id) ? ' open' : ''}><summary>${esc(tr('Ver como tabela'))}</summary><div class="grx"><table><thead><tr>${o.head.map(h => `<th scope="col">${esc(tr(h))}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((v, i) => i ? `<td>${esc(v)}</td>` : `<th scope="row">${esc(v)}</th>`).join('')}</tr>`).join('')}</tbody></table></div></details></div>`;
}
function grMetric(id, st, pv) {
  const M = GR_M[id], one = st.length === 1, p = st.length, pn = pv.length, prev = grAvg(M, pv); if (!st.some(s => M.on(s)) && (one || !pv.some(s => M.on(s)))) return '';
  if (!st.some(s => M.on(s))) return `<div class="card grc" data-t style="--c:var(--${M.c})"><h3>${esc(tr(M.q))}</h3><p class="mute grs">${esc(tr('Sem registos neste período.'))}</p></div>`;
  const cmp = prev && tx(pn === 1 ? 'dia anterior: {a}' : '{n} dias anteriores: {a} por dia', { n: pn, a: grSay(M, prev.v) }), cmpG = prev && tx(pn === 1 ? 'dia anterior: {a}' : '{n} dias anteriores: {a}', { n: pn, a: grSay(M, prev.v) }), vs = M.mean ? cmpG : cmp;
  if (one) {
    const s = st[0], v = M.v(s) || 0, sub = [M.w(s), vs].filter(Boolean).join(' · '), unit = s.today && !M.mean ? tr('até agora') : M.mean ? tr('o mais habitual') : '';
    if (id === 'sleep') return grCard(id, M.c, M.q, grSay(M, v), sub, grLine(st), { unit, leg: grLeg(M.leg), head: ['Hora', 'Sono', 'Duração'] });
    if (id === 'feeds') return grCard(id, M.c, M.q, grSay(M, v), sub, grDots(s, [['', 'f1', s.F, r => describe(r)[0]]]), { unit, head: ['Hora', 'Refeição'] });
    if (id === 'nappy') return grCard(id, M.c, M.q, grSay(M, v), sub, grDots(s, [['Xixi', 'f1', s.N.filter(n => n.w), () => tr('Xixi')], ['Cocó', 'f2', s.N.filter(n => n.d), () => tr('Cocó')]]), { unit, head: ['Hora', 'Fralda'] });
    return grCard(id, M.c, M.q, grSay(M, v), sub, grBars(id, M, st), { unit, head: ['Hora', id === 'gap' ? 'Intervalo' : 'Quantidade'] });
  }
  if (id === 'gap') {
    const avg = grAvg(M, st), last = [...st].reverse().find(s => s.gaps.length), all = st.flatMap(s => s.gaps), mx = all.reduce((x, y) => y.ms > x.ms ? y : x), sub = [tx('o mais longo {a}, {b}', { a: M.f(mx.ms), b: grDay(mx.b) }), vs].filter(Boolean).join(' · ').replace(/^./, c => c.toUpperCase());
    return grCard(id, M.c, M.q, M.f(avg ? avg.v : M.v(last)), sub, grGaps(M, st, avg), { unit: avg ? tr('o mais habitual') : last.today ? tr('hoje, até agora') : grDay(last.d0), leg: `<div class="legend"><span><i class="kd"></i>${esc(tr('um intervalo'))}</span><span><i class="kl"></i>${esc(tr('o do meio nesse dia'))}</span>${avg ? `<span>${avg.n > 1 ? '<i class="ka"></i>' : ''}${esc(tx(avg.n === 1 ? 'intervalo do meio, em {n} dia' : 'intervalo do meio, em {n} dias', { n: avg.n }))}</span>` : ''}${st[p - 1].today && st[p - 1].gaps.length ? `<span><i class="kn kd"></i>${esc(tr('hoje, até agora'))}</span>` : ''}</div>`, head: ['Dia', 'O do meio', 'O mais longo', 'Quantos'] });
  }
  // without a day already over, the number is the one of the last day there is, and it says there is no average
  const avg = grAvg(M, st), last = [...st].reverse().find(s => M.v(s) != null), of = f => grAvg(M, st, f), sub = [avg ? M.side ? tx('Por dia: {a} de xixi e {b} de cocó', { a: grN(of(s => s.wet).v), b: grN(of(s => s.dirty).v) }) : '' : grAvgTxt(M, null), vs].filter(Boolean).join(' · ');
  return grCard(id, M.c, M.q, grSay(M, avg ? avg.v : M.v(last)), sub, grBars(id, M, st, avg), { unit: !avg ? last.today ? tr('hoje, até agora') : grDay(last.d0) : M.mean ? tr('o mais habitual') : tr('por dia, em média'), leg: grLeg(M.leg, avg ? M.mean ? tx(avg.n === 1 ? 'intervalo do meio, em {n} dia' : 'intervalo do meio, em {n} dias', { n: avg.n }) : grAvgTxt(M, avg) : '', avg && avg.n > 1 && !M.side, st[p - 1].today), head: ['Dia', M.leg ? 'Total' : 'Valor', ...(M.leg || [])] });
}
function vGraphs() {
  if (typeof tuCalm === 'function' && tuCalm()) return tuCalmCard('Os gráficos, as médias e as comparações estão escondidos. Os registos continuam todos no Dia.') + grOut(); // (turno.js)
  if (!grP) { const v = LS.get('grP', 7); grP = GR_PER.includes(v) ? v : 7; }
  const p = grSpan(), cv = grP === 'c', none = cv && lastVisit() == null, st = grDays(p, grOff * p), pv = p === 1 ? grDays(7, grOff + 1) : grDays(p, (grOff + 1) * p), first = grFirst(), a = st[0].d0, z = st[p - 1].d0, today = day0(Date.now());
  const lbl = p === 1 ? (a === today ? tr('Hoje') : a === pdDayAdd(today, -1) ? tr('Ontem') : grWk(a)) + ' ' + dmy(a) : tx('{a} a {b}', { a: grDm(a), b: grDm(z) }), more = first != null && a > first;
  let h = `<div class="sub grsub" role="group" aria-label="Período">${[[1, 'Dia'], [7, '7 dias'], [14, '14 dias'], [30, '30 dias'], ['c', 'Consulta', 'Desde a última consulta']].map(([k, l, a]) => `<button data-a="grp" data-v="${k}" class="${grP === k ? 'on' : ''}" aria-pressed="${grP === k}"${a ? ` aria-label="${a}"` : ''}>${l}</button>`).join('')}</div>
  ${none && !grOff ? visitWhy() : ''}${cv && !none ? `<p class="mute intro">${pdCount(lastVisit(), day0(Date.now())) + 1 > GR_MAX ? tx('A última consulta foi a {a}. Os gráficos mostram os últimos {n} dias; o PDF e o resumo levam tudo.', { a: dmy(lastVisit()), n: GR_MAX }) : tx('Desde a última consulta, a {a}.', { a: dmy(lastVisit()) })}</p>` : ''}
  <div class="daynav"><button data-a="grnav" data-v="1" aria-label="Período anterior"${more ? '' : ' disabled style="opacity:.3"'}>‹</button><b data-t>${esc(lbl)}</b><button data-a="grnav" data-v="-1" aria-label="Período seguinte"${grOff ? '' : ' disabled style="opacity:.3"'}>›</button></div>`;
  const sec = (t, ...c) => { const x = c.join(''); return x ? `<h2>${t}</h2>${x}` : ''; }; let b = '';
  b += sec('Comer', grMetric('ml', st, pv), grMetric('min', st, pv), grMetric('feeds', st, pv), grMetric('gap', st, pv)); b += sec('Dormir', grMetric('sleep', st, pv), p > 1 && st.some(s => s.sleep) ? grCard('line', 'sleep', 'A que horas dormiu?', '', tr('Cada linha é um dia, da meia-noite à meia-noite.'), grLine(st), { leg: grLeg(['Noite', 'Sestas']), head: ['Dia', 'Horas de sono'] }) : ''); b += sec('Fraldas', grMetric('nappy', st, pv));
  b += sec(st.some(s => s.temps.length) ? 'Temperatura' : 'Medicação', grFever(st));
  if (!b) b = `<div class="card empty">${first == null ? 'Ainda não há registos para mostrar. Os gráficos aparecem com o primeiro registo.' : 'Sem registos neste período.'}</div>`;
  const gl = growthLast('kg'), gp = gl && [gl.m, gl.v, gl.ts]; if (gp && S().mods.growth) { const pc = gp[0] == null ? null : pctOf('kg', gp[0], gp[1]); b += sec('Crescimento', `<div class="card grc" data-t style="--c:var(--med)"><h3>${esc(tr('Quanto pesa?'))}</h3><p class="grn"><b>${dc(gp[1])}${UM} kg</b> <span>${grDm(gp[2])}</span></p><p class="mute grs">${esc([growthDelta('kg'), pc != null ? pctSay('kg', pc) : ''].filter(Boolean).join(' '))}</p>${VIEWER() ? '' : `<button class="btn wide" data-a="grgrow">${esc(tr('Ver as curvas de crescimento'))}</button>`}</div>`); }
  if (b && p === 7) b = smHtml(st) + b;
  h += `<div class="grw ${grMove > 0 ? 'back' : grMove < 0 ? 'fwd' : ''}">${b}</div>`; grMove = 0;
  return h + `<p class="mute intro">O dia de hoje ainda não acabou e não entra na média. Um dia sem registos também não.</p>` + grOut();
}
const grOut = () => `<h2>Para a consulta</h2>${repHtml()}
  <div class="row"><button class="btn pri" style="flex:1" data-a="pdf">PDF para o pediatra</button><button class="btn" style="flex:1" data-a="summary" data-v="per">Resumo em texto</button></div>
  <button class="btn wide" style="margin-top:.6rem" data-a="sharelink">Ligação para o pediatra</button>`;

// ---------- growth curves (Bebé › Peso) ----------
// Round values for the scale, in the units of the app: [value written, value in kg or cm] (T-75, T-28)
const growthUnit = key => IMPERIAL ? key === 'kg' ? 'lb' : 'in' : key === 'kg' ? 'kg' : 'cm';
function growthAxis(key, lo, hi) { const f = IMPERIAL ? key === 'kg' ? 2.20462 : 1 / 2.54 : 1, a = lo * f, b = hi * f, st = [.5, 1, 2, 5, 10, 20].find(s => (b - a) / s <= 8) || 20, o = []; for (let v = Math.ceil(a / st) * st; v <= b; v += st) o.push([+v.toFixed(1), v / f]); return o; }
function growthCard(key) {
  if (typeof tuCalm === 'function' && tuCalm()) return tuGrow(key);
  const pts = growthPoints(key), age = (ageDays() ?? 0) / 30.4375, far = Math.max(age, ...pts.map(p => p[0])), mx = far <= 6 ? 6 : far <= 12 ? 12 : 24, d = GW_OMS[key].d.slice(0, mx + 1), H0 = 270, R = 32, un = growthUnit(key);
  const lo = Math.min(d[0][0], ...pts.map(p => p[1])) * .97, hi = Math.max(d[mx][4], ...pts.map(p => p[1])) * 1.02, x = m => GL + m / mx * (GW - GL - R), y = v => 26 + (hi - v) / (hi - lo) * (H0 - 26 - 38), xy = (r, m, j) => x(m).toFixed(1) + ',' + y(r[j]).toFixed(1), area = (a, b, c) => `<polygon class="${c}" points="${d.map((r, m) => xy(r, m, a)).join(' ')} ${d.map((r, m) => xy(r, m, b)).reverse().join(' ')}"/>`;
  let g = area(0, 4, 'w1') + area(1, 3, 'w2');
  for (const [v, q] of growthAxis(key, lo, hi)) { const yy = y(q); g += `<line class="gl" x1="${GL}" x2="${GW - R}" y1="${yy.toFixed(1)}" y2="${yy.toFixed(1)}"/><text x="${GL - 5}" y="${(yy + 4).toFixed(1)}" text-anchor="end">${dc(+v.toFixed(1))}</text>`; }
  for (let m = 0; m <= mx; m += mx === 6 ? 1 : mx === 12 ? 2 : 4) g += `<text x="${x(m).toFixed(1)}" y="${H0 - 22}" text-anchor="middle">${m}</text>`; g += `<text x="${GW - R}" y="${H0 - 3}" text-anchor="end">${esc(tr('idade em meses'))}</text><text x="0" y="9">${un}</text>`;
  let py = Infinity; const PY = GW_PCT.map((p, j) => py = Math.min(y(d[mx][j]) + 4, py - 18)); // the names of the curves do not touch
  g += GW_PCT.map((p, j) => `<polyline class="pc${j === 2 ? ' m' : ''}" points="${d.map((r, m) => xy(r, m, j)).join(' ')}"/><text x="${GW - R + 4}" y="${PY[j].toFixed(1)}">P${p}</text>`).join('');
  if (pts.length > 1) g += `<polyline class="ln me" pathLength="1" points="${pts.map(p => x(p[0]).toFixed(1) + ',' + y(p[1]).toFixed(1)).join(' ')}"/>`;
  const u = key === 'kg' ? ' kg' : ' cm', P = pts.map((p, i) => { g += `<g class="b" data-i="${i}"><circle class="f1" cx="${x(p[0]).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="4.500"/></g>`; const q = pctOf(key, p[0], p[1]), v = dc(p[1]) + UM + u; return { x: x(p[0]), y: y(p[1]), r: `${dmy(p[2])} · ${v}${q == null ? '' : ' · ' + tx('percentil {a}', { a: pctTxt(q) })}`, row: [dmy(p[2]), v, q == null ? '' : pctTxt(q)] }; });
  // the newest measurement there is, also after the end of the curves; and the table has them all
  const last = growthLast(key), q = last && last.m != null ? pctOf(key, last.m, last.v) : null, T = { kg: 'Quanto pesa?', cm: 'Quanto mede?', hc: 'Que tamanho tem a cabeça?' }[key];
  const sub = !S().dob ? tr('Define a data de nascimento nas Definições para ver as medições.') : !last ? tr('Ainda sem medições. Junta a primeira no botão abaixo.') : q == null ? tr(gwWhere(key, last)).replace(/^./, c => c.toUpperCase()) + '.' : pctSay(key, q);
  const sub2 = growthDelta(key);
  const rows = [...list('growth')].reverse().filter(g => msGood(key, g[key], g.ts) && (dobMs() == null || g.ts > dobMs() + WHO_MAX * 30.4375 * DAY + DAY * 15)).map(g => [dmy(g.ts), dc(g[key]) + UM + u, '']);
  const note = `<small>${esc([growthLine(key), tr(S().sex === 'f' ? 'Faixas cinzentas: as curvas da OMS para raparigas. A linha do meio é o percentil 50: metade está acima e metade abaixo.' : 'Faixas cinzentas: as curvas da OMS para rapazes. A linha do meio é o percentil 50: metade está acima e metade abaixo.'), S().sex ? '' : tr('O sexo não está definido no perfil do bebé: a app usa as curvas dos rapazes.'), age > WHO_MAX ? tr('As curvas vão até aos 24 meses. As medições seguintes estão na tabela e na lista abaixo.') : '', tr('Conta mais seguir a sua curva ao longo do tempo do que o número de um só dia. Para conversar com o pediatra, não é um diagnóstico.')].filter(Boolean).join(' '))}</small>`;
  return grCard('g' + key, 'med', T, last ? dc(last.v) + UM + u : '', [sub2, sub].filter(Boolean).join(' '), { g, P, H0, rows: P.map(p => p.row).concat(rows) }, { unit: last ? dmy(last.ts) : '', after: note, head: ['Dia', 'Valor', 'Percentil'], say: [tr(T), last && dc(last.v) + UM + u, sub].filter(Boolean).join('. ') });
}

// ---------- touch: a tap shows the nearest value, a swipe changes the period ----------
function grPick(v, i) {
  const c = v.closest('.grc'), id = c.dataset.gr, P = GR[id] || []; if (!P[i] || P[i].no) return; grSel[id] = i; v.classList.add('sel');
  v.querySelectorAll('[data-on]').forEach(e => e.removeAttribute('data-on')); const e = v.querySelector(`[data-i="${i}"]`); if (e) e.setAttribute('data-on', ''); c.querySelector('.grr').textContent = emText(P[i].r);
}
function grNear(v, cx, cy) {
  const P = GR[v.closest('.grc').dataset.gr] || [], b = v.firstElementChild.getBoundingClientRect(), k = GW / b.width, x = (cx - b.left) * k, y = (cy - b.top) * k; let best = -1, d = Infinity;
  P.forEach((p, i) => { if (p.no) return; const dx = p.x0 != null ? Math.max(0, p.x0 - x, x - p.x1) : p.x != null ? Math.abs(p.x - x) : 0, q = Math.hypot(dx, p.y != null ? (p.y - y) * (p.x != null ? .6 : 1) : 0); if (q < d) { d = q; best = i; } }); return best;
}
(() => {
  let v = null, x0 = 0, y0 = 0;
  addEventListener('pointerdown', e => { v = e.target.closest && e.button <= 0 && e.target.closest('.grv'); x0 = e.clientX; y0 = e.clientY; });
  addEventListener('pointercancel', () => { v = null; });
  addEventListener('pointerup', e => {
    if (!v || !v.isConnected) { v = null; return; } const mx = e.clientX - x0, my = e.clientY - y0, el = v; v = null;
    if (Math.abs(mx) > 40 && Math.abs(mx) > Math.abs(my) * 1.4) { if (!/^g(kg|cm|hc)$/.test(el.closest('.grc').dataset.gr)) EXTRA_ACTIONS.grnav({ v: mx > 0 ? 1 : -1 }); } else if (Math.hypot(mx, my) < 12) { const i = grNear(el, e.clientX, e.clientY); if (i >= 0) grPick(el, i); }
  });
  addEventListener('keydown', e => {
    const el = e.target.classList && e.target.classList.contains('grv') && e.target; if (!el || !/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return; const id = el.closest('.grc').dataset.gr, P = GR[id] || [], s = /Right|Down/.test(e.key) ? 1 : -1; let i = grSel[id] == null ? s > 0 ? -1 : P.length : grSel[id];
    do i += s; while (P[i] && P[i].no); if (P[i]) grPick(el, i); e.preventDefault();
  });
  addEventListener('toggle', e => { const d = e.target; if (d.classList && d.classList.contains('grt')) { const id = d.dataset.id || d.closest('.grc').dataset.gr; d.open ? grOpen.add(id) : grOpen.delete(id); } }, true);
})();
// the button used with the keyboard keeps the focus after the screen is drawn again
function grKeep(a, f) {
  const e = document.activeElement, v = e && e.dataset && e.dataset.a === a ? e.dataset.v : null; f(); if (v == null) return;
  const B = [...document.querySelectorAll(`#view [data-a="${a}"]`)].filter(b => !b.disabled), b = B.find(b => b.dataset.v === v) || B[0]; if (b) b.focus({ preventScroll: true });
}
const grReset = () => { for (const k in grSel) delete grSel[k]; };
Object.assign(EXTRA_ACTIONS, {
  grp(d) { const v = grVal(d.v); if (!GR_PER.includes(v)) return; if (v !== grP) { grP = v; grOff = 0; grReset(); LS.set('grP', v); enter = true; } grKeep('grp', () => render(true)); },
  grnav(d) { const s = +d.v > 0 ? 1 : -1, f = grFirst(); if (s < 0 && !grOff || s > 0 && (f == null || pdDayAdd(Date.now(), 1 - (grOff + 1) * grSpan()) <= f)) return; grOff += s; grMove = s; grReset(); grKeep('grnav', () => render(true)); },
  grgrow() { tab = 'health'; sub = 'growth'; growthTab = 'kg'; enter = true; render(true); scrollTo(0, 0); }
});
['grp', 'grnav', 'grgrow'].forEach(a => VIEW_OK.add(a));
// The names the other files use. Not declared here: the app.js of 105 and before declares them itself, and a second declaration would
// stop that whole file in half an update (T-106q).
Object.assign(globalThis, { WHO: GW_OMS, PCT: GW_PCT, whoSex: gwSex, growthWhere: gwWhere });
