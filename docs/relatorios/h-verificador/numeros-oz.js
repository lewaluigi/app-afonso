'use strict';
/* Conta à parte (escrita de raiz, minuto a minuto para o sono) contra o que se lê nos gráficos, no Dia, em Hoje, no PDF, no resumo e no assistente.
   node numeros.js [conjuntos] [primeira semente] */
const CD = +process.env.DIAS || 90, L = require('./lib.js'), { hm, dmy, clean } = L, N = +process.argv[2] || 12, S0 = +process.argv[3] || 1, MIN = 6e4;
let n = 0, bad = 0; const seen = {}; const eq = (a, b, m) => { n++; if (a !== b) { bad++; const k = m.split('|')[0]; seen[k] = (seen[k] || 0) + 1; if (seen[k] <= 4) console.log(`✗ ${m}\n    esperado ${JSON.stringify(b)}\n    obtido   ${JSON.stringify(a)}`); } };
const rnd = s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
const r1 = v => Math.round(v * 10 + 1e-9) / 10, c = v => String(r1(v)).replace('.', ',');
const dur = m => { m = Math.floor(m + 1e-6); return m >= 60 ? `${Math.floor(m / 60)}h ${L.p2(m % 60)}m` : m + 'm'; };
const day = (t, k = 0) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + k).getTime(); };
const WK = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], lab = t => `${WK[new Date(t).getDay()]} ${dmy(t).slice(0, 5)}`;
const med = a => { a = [...a].sort((x, y) => x - y); const k = a.length >> 1; return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; };
function gera(seed, now, span) {
  const r = rnd(seed), R = [], q = (a, b) => a + Math.floor(r() * (b - a + 1)), add = x => { if (r() < .06) x.x = 1; R.push(x); };
  for (let d = span - 1; d >= 0; d--) {
    if (r() < .12) continue; const z = day(now, -d), t = () => z + q(0, 1439) * MIN;
    for (let i = q(1, 8); i--;) { const ts = t(), k = r(); if (ts > now) continue; if (k < .45) { const ml = q(20, 260); add({ k: 'feed', m: 'bottle', milk: r() < .5 ? 'formula' : 'breast', ts, ml }); } else if (k < .85) { const lm = q(0, 25), rm = q(1, 25); add({ k: 'feed', m: 'breast', ts, end: ts + (lm + rm) * MIN, lm, rm }); } else add({ k: 'feed', m: 'solid', ts, food: 'sopa' }); }
    for (let i = q(0, 5); i--;) { const ts = t(), e = ts + q(5, 620) * MIN; if (e > now) continue; const ty = r(); add({ k: 'sleep', ts, end: e, ...(ty < .4 ? { type: 'nap' } : ty < .8 ? { type: 'night' } : {}) }); }
    for (let i = q(0, 7); i--;) { const ts = t(); if (ts <= now) { const w = r() < .7; add({ k: 'nappy', ts, w: w ? 1 : 0, d: !w || r() < .4 ? 1 : 0 }); } }
    if (r() < .3) { const ts = t(); if (ts <= now) add({ k: 'temp', ts, c: q(360, 402) / 10 }); }
    if (r() < .3) { const ts = t(); if (ts <= now) add({ k: 'med', ts, name: r() < .5 ? 'Paracetamol' : 'Vitamina D', dose: q(1, 5) + ' ml' }); }
  }
  if (r() < .3) R.push({ k: 'sleep', ts: now - q(5, 300) * MIN, end: null, type: 'nap' });
  return R;
}
const KINDS = ['feed', 'sleep', 'nappy', 'temp', 'med'];
function conta(R, now, a, b) { // [a, b[: dias do calendário
  const V = R.filter(x => !x.x), inn = k => V.filter(x => x.k === k && x.ts >= a && x.ts < b), end = x => x.end == null ? now : Math.min(now, x.end);
  const night = x => x.type ? x.type === 'night' : new Date(x.ts).getHours() >= 19 || new Date(x.ts).getHours() < 6;
  const mk = L => { const u = new Uint8Array(Math.round((b - a) / MIN)); for (const x of L) for (let m = Math.max(0, Math.round((x.ts - a) / MIN)), e = Math.min(u.length, Math.round((end(x) - a) / MIN)); m < e; m++) u[m] = 1; return u.reduce((p, q) => p + q, 0); };
  const sl = V.filter(x => x.k === 'sleep'), F = inn('feed'), NP = inn('nappy'), T = inn('temp');
  const st = V.filter(x => x.k === 'feed').map(x => x.ts).sort((x, y) => x - y), gaps = []; st.forEach((t, i) => { if (i && t >= a && t < b && t - st[i - 1] >= 10 * MIN && t - st[i - 1] <= 720 * MIN) gaps.push((t - st[i - 1]) / MIN); });
  const tot = mk(sl), ni = mk(sl.filter(night));
  // o mais longo: junta sonos que se tocam
  let lg = 0; { let c0 = null, c1 = null; const done = () => { if (c0 != null && c0 < b && c1 > a) lg = Math.max(lg, (c1 - c0) / MIN); }; for (const x of [...sl].filter(x => end(x) > x.ts).sort((x, y) => x.ts - y.ts)) { if (c0 != null && x.ts <= c1) c1 = Math.max(c1, end(x)); else { done(); c0 = x.ts; c1 = end(x); } } done(); }
  return { a, b, rec: KINDS.some(k => inn(k).length), today: now >= a && now < b, feeds: F.length, ml: F.reduce((s, x) => s + (x.ml || 0), 0), min: F.reduce((s, x) => s + (x.m === 'breast' ? x.lm + x.rm : 0), 0), sleep: tot, night: ni, nap: tot - ni, lg, nappies: NP.length, wet: NP.filter(x => x.w).length, dirty: NP.filter(x => x.d).length, gaps, T: T.map(x => x.c), med: inn('med').length };
}
(async () => {
  const s = await L.serve(), b = await L.chromium.launch();
  for (let k = 0; k < N; k++) {
    const units = k % 3 === 2 ? 'i' : 'm', at = ['2026-12-23T15:00:00', '2026-10-27T09:30:00', '2027-04-01T23:40:00', '2026-10-25T01:30:00', '2026-10-25T18:20:00'][k % 5], now = new Date(at).getTime(), span = [1, 3, 9, 32, 95][(k * 2 + 1) % 5], R = gera(S0 + k * 77, now, span), I = units === 'i', oz = v => I ? v / 29.5735 : v, uo = I ? ' oz' : ' ml';
    const p = await L.phone(b, s.url, { units, at }); await p.clock.pauseAt(now + 400).catch(() => {}); await L.seed(p, [...R, { k: 'appt', id: 'a-cons', cat: 'visit', title: 'Consulta', done: 1, date: day(now, 1 - CD) + 36e5 * 10 }]);
    const first = Math.min(...R.filter(x => !x.x).map(x => x.ts)), id = `sem ${S0 + k * 77} ${units} ${at} ${span}d`;
    const D = (n, back) => [...Array(n)].map((_, i) => { const z = day(now, -back - n + 1 + i); return conta(R, now, z, day(z, 1)); }), full = X => X.filter(x => x.rec && !x.today), mean = (X, f) => { const F = full(X); return F.length ? F.reduce((t, x) => t + f(x), 0) / F.length : null; };
    const oz5 = v => { const h = Math.round(v * 2) / 2; return Math.abs(v - h) < .08 ? h : v; }, mlF = v => I ? c(oz5(v)) + ' oz' : Math.round(v + 1e-9) + ' ml', vez = v => c(v) + (c(v) === '1' ? ' vez' : ' vezes'), fr = v => c(v) + (c(v) === '1' ? ' fralda' : ' fraldas');
    for (const [per, off] of [[1, 0], [1, 1], [7, 0], [7, 1], [14, 0], [30, 0], [30, 1], ['c', 0]]) {
      const len = per === 'c' ? CD : per, X = D(len, off * len), P = len === 1 ? D(7, off + 1) : D(len, (off + 1) * len), g = await (await p.evaluate(([v, o]) => { tab = 'hist'; hsub = 'week'; grP = v; grOff = o; render(true); }, [per, off]), L.read(p)), w = `|${id} per ${per} rec ${off}`;
      const see = X.filter(x => x.b > day(first)), defs = { ml: [x => oz(x.ml), mlF, x => x.ml > 0], min: [x => x.min, v => Math.round(v + 1e-9) + ' min', x => x.min > 0], feeds: [x => x.feeds, vez, x => x.feeds > 0], nappy: [x => x.nappies, fr, x => x.nappies > 0], sleep: [x => x.sleep, dur, x => x.sleep > 0] };
      for (const [m, [f, fmt, on]] of Object.entries(defs)) {
        const has = X.some(on); if (m !== 'ml') eq(!!g[m], has, `${m} cartão à vista${w}`); if (!g[m] || !has) continue; const G = g[m], pm = mean(P, f), prev = pm == null ? '' : `${len === 1 ? 7 : len} dias anteriores: ${fmt(pm)} por dia`;
        eq(G.sub.includes(prev), true, `${m} período anterior${w} «${G.sub}» quer «${prev}»`); if (pm == null) eq(/anteriores/.test(G.sub), false, `${m} sem anterior${w} ${G.sub}`);
        if (len === 1) { eq(G.big.replace(' até agora', ''), fmt(f(X[0])), `${m} número do dia${w}`); continue; }
        const av = mean(X, f), nf = full(X).length; if (av != null) { eq(G.big, `${fmt(av)} por dia, em média`, `${m} média${w}`); eq(G.leg.some(x => x === `média de ${nf} ${nf === 1 ? 'dia' : 'dias'}: ${fmt(av)}`), true, `${m} legenda${w} ${G.leg}`); } else { const l = [...X].reverse().find(x => x.rec || m === 'sleep' && x.sleep); eq(G.big, `${fmt(f(l))} ${l.today ? 'hoje, até agora' : lab(l.a)}`, `${m} sem média${w}`); }
        eq(G.rows.length, see.length, `${m} linhas${w}`); see.forEach((x, i) => { const val = !x.rec && !(m === 'sleep' && x.sleep) ? 'sem registos' : fmt(f(x)), row = G.rows[i] || []; eq(row[0] + ' ' + row[1], lab(x.a) + ' ' + val, `${m} tabela${w}`); if (m === 'nappy' && x.rec) eq(row[2] + '/' + row[3], x.wet + '/' + x.dirty, `xixi/cocó${w}`); if (m === 'sleep' && val !== 'sem registos') eq(row[2] + '/' + row[3], dur(x.night) + '/' + dur(x.nap), `noite/sestas${w}`); });
        const T = G.taps.filter(Boolean); eq(T.length, see.length, `${m} toques${w}`); see.forEach((x, i) => eq((T[i] || '').includes(!x.rec && !(m === 'sleep' && x.sleep) ? 'sem registos' : fmt(f(x))) && T[i].startsWith(lab(x.a)), true, `${m} toque${w} ${T[i]}`));
        if (m === 'nappy' && av != null) eq(G.sub.startsWith(`Por dia: ${c(mean(X, x => x.wet))} de xixi e ${c(mean(X, x => x.dirty))} de cocó`), true, `nappy por dia${w} ${G.sub}`);
        if (G.top.length) { const q = see.filter(x => x.rec || m === 'sleep' && x.sleep).map(x => m === 'sleep' ? c(x.sleep / 60) : m === 'ml' && !I || m === 'min' ? String(Math.round(f(x))) : m === 'ml' ? c(oz5(f(x))) : c(f(x))); eq(G.top.join(), q.join(), `${m} por cima das barras${w}`); }
      }
      // intervalos
      { const A = X.flatMap(x => x.gaps), G = g.gap; eq(!!G, len === 1 ? !!A.length : !!(A.length || G), `gap à vista${w}`); if (G && A.length) { const B = len === 1 ? X : full(X), a = B.flatMap(x => x.gaps); if (a.length) eq(G.big.startsWith(dur(med(a))), true, `gap do meio${w} ${G.big} ${dur(med(a))}`); if (len > 1) { eq(G.sub.startsWith(`O mais longo ${dur(Math.max(...A))}`), true, `gap longo${w} ${G.sub} ${dur(Math.max(...A))}`); see.forEach((x, i) => { if (x.gaps.length) eq(G.rows[i].slice(1).join(), [dur(med(x.gaps)), dur(Math.max(...x.gaps)), x.gaps.length].join(), `gap tabela${w}`); }); } } }
      { const T = X.flatMap(x => x.T), M = X.reduce((t, x) => t + x.med, 0), G = g.temp; eq(!!G, !!(T.length || M), `temp à vista${w}`); if (G) { eq(G.rows.length, T.length + M, `temp linhas${w}`); if (T.length) { const mx = Math.max(...T); eq(G.big, I ? c(mx * 1.8 + 32) + ' °F' : mx.toFixed(1).replace('.', ',') + ' °C', `temp máxima${w}`); const F = X.filter(x => x.T.some(v => v >= 38)).length; if (len > 1) eq(G.sub.includes(F ? `febre em ${F} ${F === 1 ? 'dia' : 'dias'}` : 'nenhuma de'), true, `temp dias${w} ${G.sub} ${F}`); } } }
      if (len > 1 && g.line) { eq(g.line.rows.length, see.length, `linhas do sono${w}`); }
    }
    // Hoje e Dia
    { const t = D(1, 0)[0], h = await p.evaluate(() => { tab = 'home'; render(true); const e = document.querySelector('.today4'); return e ? emText([...e.children].map(x => [...x.children].map(y => y.textContent).join('~')).join('|')) : ''; }); if (t.rec) { const q = clean(h).split('|'); eq(q[0].split('~')[0], String(t.feeds), `Hoje refeições|${id}`); eq(q[1].split('~')[0], dur(t.sleep), `Hoje sono|${id}`); eq(q[2].split('~')[0] + '~' + q[2].split('~')[2], `${t.nappies}~${t.wet} xixi · ${t.dirty} cocó`, `Hoje fraldas|${id}`); eq(q[3].split('~')[0], t.T.length ? I ? c(Math.max(...t.T) * 1.8 + 32) + ' °F' : Math.max(...t.T).toFixed(1).replace('.', ',') + ' °C' : '–', `Hoje temperatura|${id}`); } }
    // PDF: tabela dos dias, em 7, 14, 30 e desde a consulta
    for (const m of ['7', '14', '30', 'c']) {
      const X = D(m === 'c' ? CD : +m, 0), pg = L.pdfText(await p.evaluate(m => { repP = { ...repP, k: m }; return [...buildReport()]; }, m)).flat(), all = pg.map(x => x.t); let at = all.lastIndexOf('Dia a dia'), w = `|${id} PDF ${m}`; eq(at >= 0, true, 'PDF dia a dia' + w);
      for (const x of X) { const i = pg.findIndex((q, j) => j > at && q.t.startsWith(dmy(x.a)) && q.x < 60); eq(i > 0, true, 'PDF falta dia' + w + dmy(x.a)); if (i < 0) continue; const row = pg.slice(i + 1, i + 9).filter(q => Math.abs(q.y - pg[i].y) < .5).map(q => q.t); if (!x.rec) { eq(/^sem registos/.test(row.join(' ')), true, 'PDF sem registos' + w); continue; } eq(row.slice(0, 1).concat(row.slice(1, 2), row.slice(3, 7)).join(' '), [x.feeds, x.min, dur(x.sleep), dur(x.lg), x.wet, x.dirty].join(' '), 'PDF linha' + w); if (!I) eq(row[2], String(x.ml), 'PDF ml' + w); }
      const nf = full(X).length; if (nf) { const T = all.join(' '); eq(T.includes(`De ${nf} ${nf === 1 ? 'dia completo' : 'dias completos'} com registos: ${c(mean(X, x => x.feeds))} refeiç`), true, 'PDF médias' + w); }
      const tx = clean(await p.evaluate(() => unitText(emText(summaryText(repRange()))))); if (nf) eq(tx.includes(`sono ${dur(mean(X, x => x.sleep))} · ${c(mean(X, x => x.wet))} xixi / ${c(mean(X, x => x.dirty))} cocó`), true, 'texto médias' + w + tx.split('\n').filter(l => /Médias/.test(l)));
      const rows = await p.evaluate(() => sumRows(repRange()).map(r => emText(r[3]))); if (nf) { eq(clean(rows[1]).startsWith(dur(mean(X, x => x.sleep)) + ' por dia'), true, 'resumo sono' + w + rows[1]); eq(clean(rows[2]), `${c(mean(X, x => x.wet))} xixi e ${c(mean(X, x => x.dirty))} cocó por dia`, 'resumo fraldas' + w); }
    }
    // assistente
    for (const [q, X, f] of [['quanto dormiu ontem', D(1, 1), x => dur(x.sleep)], ['quantas refeições ontem', D(1, 1), x => String(x.feeds)], ['quantas fraldas ontem', D(1, 1), x => String(x.nappies)]]) { const a = clean(await p.evaluate(q => { askState.ctx = null; openSheet(askSheetHtml()); askRun(q); const t = (document.querySelector('#askout .askbig') || document.querySelector('#askout')).textContent; closeSheet(); return t; }, q)); if (X[0].rec) eq(a.includes(f(X[0])), true, `assistente ${q}|${id} «${a.slice(0, 160)}» quer ${f(X[0])}`); }
    eq(p.errs.join(), '', 'erros na página|' + id); await p.context().close();
  }
  await b.close(); s.close(); console.log(`${n - bad} de ${n} iguais`, seen);
})().catch(e => { console.error(e); process.exit(1); });
