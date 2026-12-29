// O relatório da 107, tal como estava em extras.js: serve só para o ensaio t108-relatorio comparar os números do antigo com os do novo.
// mode: 'day' (the day on screen), 'week' (7 days) or, without it, the period chosen in Week. Every list is whole: what does not fit goes on to the next page.
globalThis.relatorio107 = function relatorio107(mode) {
  const d = pdfDoc(), s = S(), now = Date.now(), P = repRange(mode), st = pdDays(pctx(), P.from, P.last), L = 40, R = d.W - 40, at = typeof repAt === 'function' ? repAt(P) : Math.max(Math.min(now, P.to - 1), Math.min(now, dobMs() ?? 0)), MUTE = [93, 91, 102], ACC = [86, 82, 211], END = d.H - 50;
  let y = 0;
  const foot = () => d.text(L, d.H - 28, `${tx('Registo feito pelos pais na app')}. ${tx('Apenas informativo')}. ${tx('Gerado a {a} às {b}', { a: dmy(now), b: hm(now) })}.`, 8, false, MUTE);
  const newPage = title => { d.page(); d.rect(0, 0, d.W, 6, ACC); d.text(L, 44, tr(title), 18, true); d.text(L, 62, d.wrap(s.dob ? tx('{a} · {b} · nascido a {c}', { a: s.name || tx('Bebé'), b: tr(ageText(at)), c: dmy(dobMs()) }) : `${s.name || tx('Bebé')} · ${tr(ageText())}`, 10, R - L)[0], 10, false, MUTE); foot(); y = 86; };
  const more = () => newPage('Resumo para a consulta (continuação)');
  const head = t => { if (y > d.H - 110) more(); d.text(L, y + 4, tr(t), 12, true, ACC); d.line(L, y + 10, R, y + 10, 0.6); y += 26; };
  const para = (t, size = 10, bold = false, col) => { for (const ln of d.wrap(t, size, R - L, bold)) { if (y > END) more(); d.text(L, y, ln, size, bold, col); y += size + 4; } };
  const date = t => dmy(t) + ' ' + hm(t);
  newPage('Resumo para a consulta');
  head(P.day ? dmy(P.last) : tx('Período: {a} a {b}', { a: dmy(P.from), b: dmy(P.last) }));
  const Oz = v => IMPERIAL ? U.oz(v) : dc(r1(v));
  // 1. what a doctor asks first
  head('Alertas'); for (const t of (typeof alertLines === 'function' ? alertLines : exAlertLines)(P.from, P.to)) para(t); y += 8;
  if (typeof sgList === 'function') { head('Alergias e doenças crónicas'); for (const t of sgList().map(sgLine)) para('• ' + t); if (!sgList().length) para(tr('sem registo')); y += 8; }
  // 2. every dose of the period, by medicine: day, hour and dose
  const doses = medDoses(P.from, P.to), cfg = s.meds.filter(m => m.on !== false && m.name && !doses.some(x => pdMedOf(x.r, m)));
  head('Medicação e vitaminas');
  if (!doses.length && !cfg.length) para(tx('Sem medicação registada neste período.'));
  for (const g of medGroups(doses)) {
    const it = g.a.map(x => `${date(x.ts)}   ${x.dose}${x.note ? '. ' + x.note : ''}`), wd = Math.max(...it.map(t => d.width(t, 9.5))) + 16, nc = Math.max(1, Math.min(3, Math.floor((R - L + 16) / wd)));
    if (y > END - 30) more();
    para(tx(g.a.length === 1 ? '{a}: {n} toma' : '{a}: {n} tomas', { a: g.name, n: g.a.length }), 10, true); y += 1;
    if (nc === 1) it.forEach(t => para(t, 9.5)); else for (let i = 0; i < it.length; i += nc) { if (y > END) more(); for (let k = 0; k < nc && i + k < it.length; k++) d.text(L + k * (R - L + 16) / nc, y, it[i + k], 9.5); y += 14; }
    y += 6;
  }
  for (const m of cfg) para(tx('{a}: sem tomas registadas neste período', { a: m.name }) + '.');
  y += 8;
  // 3. every measurement up to the last day of the period: value and percentile, with the age on that day
  const GR_ROWS = growthRows(P.to);
  if (GR_ROWS.length) {
    head('Crescimento'); const H = ['Idade', 'Data', 'Peso', 'Percentil', 'Comprimento', 'Percentil', 'PC', 'Percentil'].map(c => tr(c)), B = GR_ROWS.map(g => [g.age || '–', dmy(g.ts), ...g.c.flatMap(c => [c.t, c.p])].map(unitText)), w = H.map((h, k) => Math.max(d.width(h, 8.5, true), ...B.map(b => d.width(b[k], 9.5)))), gap = Math.min(24, (R - L - w.reduce((a, b) => a + b, 0)) / 7), X = w.map((_, k) => L + w.slice(0, k).reduce((a, b) => a + b + gap, 0));
    const gh = () => { H.forEach((h, k) => d.text(X[k], y, h, 8.5, true, MUTE)); y += 6; d.line(L, y, R, y, 0.5); y += 13; }; gh();
    for (const b of B) { if (y > END) { more(); gh(); } b.forEach((t, k) => d.text(X[k], y, t, 9.5)); y += 14; }
    y += 12;
  }
  // 4. the averages, and how many days they come from
  if (!P.day) { head('Por dia, em média'); const [a, ...b] = avgLines(st), Mn = k => pdMean(st, k).v, nd = pdMean(st, 'feeds').n; para(nd ? tx(nd === 1 ? 'De {n} dia completo com registos: {a} refeições · biberão {b} ml, peito {c} min · sono {d} · {e} xixi e {f} cocó' : 'De {n} dias completos com registos: {a} refeições · biberão {b} ml, peito {c} min · sono {d} · {e} xixi e {f} cocó', { n: nd, a: dc(r1(Mn('feeds'))), b: mlN(Mn('ml')), c: Math.round(Mn('breastMin')), d: dur(Mn('sleep')), e: dc(r1(Mn('wet'))), f: dc(r1(Mn('dirty'))) }) : a); for (const t of b) para(t, 8.5, false, MUTE); y += 8; }
  const qs = list('q').filter(q => !q.done);
  if (qs.length) { head('Perguntas para a consulta'); for (const q of [...qs].reverse()) para('• ' + q.text); y += 8; }
  // 5. the curves: the newest measurement at any age, the chart up to 6 months, then all of them
  const keys = Object.keys(WHO).filter(k => growthLast(k, P.to)), pend = typeof msPending === 'function' ? msPending() : [];
  if (keys.length || pend.length) {
    newPage('Curvas de crescimento'); let chart = false;
    if (pend.length) { para(msCount(pend.length) + ' ' + tr('O valor não é possível e não entra no gráfico.') + ' ' + pend.map(msLine).join('; ') + '.', 9.5, true); y += 6; }
    for (const key of keys) {
      const pts = growthPoints(key, P.to), far = Math.max((ageDays(at) || 0) / 30.4375, ...pts.map(p => p[0])), mx = far <= 6 ? 6 : far <= 12 ? 12 : 24, wh = WHO[key].d.slice(0, mx + 1), last = growthLast(key, P.to), u = key === 'kg' ? 'kg' : 'cm';
      if (y > (pts.length ? d.H - 250 : END - 20)) newPage('Curvas de crescimento');
      d.text(L, y + 4, uLabel(tr(WHO[key].l)), 12, true, ACC); y += 19;
      para(tx('Última medição: {a}, a {c}', { a: dc(last.v) + UM + ' ' + u, c: dmy(last.ts) }) + '. ' + tr(growthWhere(key, last)).replace(/^./, c => c.toUpperCase()) + '.', 9.5);
      if (!pts.length) { y += 8; continue; } chart = true;
      const x0 = L + 34, x1 = R - 28, top = y + 2, bot = y + 150, lo = Math.min(wh[0][0], ...pts.map(p => p[1])) * 0.97, hi = Math.max(wh[mx][4], ...pts.map(p => p[1])) * 1.02;
      const PX = m => x0 + m / (mx + mx / 12) * (x1 - x0), Y = v => top + (hi - v) / (hi - lo) * (bot - top);
      for (let m = 0; m <= mx; m += mx / 6) { d.line(PX(m), top, PX(m), bot, 0.4, [226, 224, 232]); d.text(PX(m) - 6, bot + 12, m + ' m', 8, false, MUTE); }
      for (const [t, v] of growthAxis(key, lo, hi)) { d.text(L, Y(v) + 3, dc(t), 8, false, MUTE); d.line(x0, Y(v), x1, Y(v), 0.3, [236, 234, 240]); }
      PCT.forEach((p, j) => d.poly(wh.map((r, m) => [PX(m), Y(r[j])]), j === 2 ? 1 : 0.6, [150, 148, 160], j !== 2));
      // the names of the curves, at least 8 apart: the short curves end close to each other
      let py = Infinity; PCT.forEach((p, j) => { py = Math.min(Y(wh[mx][j]) + 3, py - 8); d.text(PX(mx) + 4, py, 'P' + p, 7.5, false, MUTE); });
      d.poly(pts.map(p => [PX(p[0]), Y(p[1])]), 1.6, [207, 46, 46]); pts.forEach(p => d.dot(PX(p[0]), Y(p[1]), 2.6, [207, 46, 46]));
      y = bot + 32;
    }
    if (chart) para(tr(`Linhas cinzentas: curvas de crescimento da OMS para ${whoSex()} (percentis 3, 15, 50, 85 e 97). Pontos vermelhos: medições registadas.`), 8.5, false, MUTE);
  }
  if (!keys.length && y > d.H - 200) more(); else if (keys.length && y > d.H - 220) newPage('Resumo para a consulta (continuação)'); else if (keys.length) y += 14;
  // 6. the table of days: columns as wide as what is in them, header on every page
  head('Dia a dia');
  const NO = tx('sem registos'), rows = st.map(t => { const day = t.today ? tx('{a} (até agora)', { a: dmy(t.d0) }) : dmy(t.d0); return t.rec ? [day, t.feeds, Math.round(t.breastMin), Oz(t.ml), dur(t.sleep), dur(t.longest), t.wet, t.dirty, t.maxTemp != null ? unitText(dc(t.maxTemp, 1) + UM + ' °C') : ''].map(String) : [day, t.sleep ? tx('sem registos, além de {a} de sono que vinham da véspera', { a: dur(t.sleep) }) : NO]; });
  const M = k => pdMean(st, k), n = M('feeds').n, avg = n && !P.day ? [tx(n === 1 ? 'Média ({n} dia)' : 'Média ({n} dias)', { n }), dc(r1(M('feeds').v)), Math.round(M('breastMin').v), Oz(Math.round(M('ml').v)), dur(M('sleep').v), dur(M('longest').v), dc(r1(M('wet').v)), dc(r1(M('dirty').v)), ''].map(String) : null;
  const cols = ['Dia', 'Refeições', 'Peito (min)', IMPERIAL ? 'Biberão (oz)' : 'Biberão (ml)', 'Sono', 'Mais longo', 'Xixi', 'Cocó', 'Temp. máx.'].map(c => tr(c));
  let fs = 9.5, w; const measure = () => cols.map((c, k) => Math.max(d.width(c, fs - 1, true), ...rows.filter(x => x.length > 2 || !k).map(x => d.width(x[k], fs)), avg ? d.width(avg[k], fs, true) : 0));
  for (w = measure(); fs > 6 && w.reduce((a, b) => a + b, 0) + 8 * 6 > R - L; fs -= 0.5) w = measure();
  const gap = (R - L - w.reduce((a, b) => a + b, 0)) / 8, X = w.map((_, k) => L + w.slice(0, k).reduce((a, b) => a + b + gap, 0));
  const thead = () => { cols.forEach((c, k) => d.text(X[k], y, c, fs - 1, true, MUTE)); y += 6; d.line(L, y, R, y, 0.5); y += 13; };
  thead();
  rows.forEach((x, i) => { if (y > END) { more(); thead(); } if (i % 2 === 0) d.rect(L - 4, y - 10, R - L + 8, 15, [245, 244, 248]); if (x.length === 2) { d.text(X[0], y, x[0], fs); d.text(X[1], y, x[1], fs, false, MUTE); } else x.forEach((v, k) => d.text(X[k], y, v, fs)); y += 15; });
  d.line(L, y - 8, R, y - 8, 0.5); y += 4;
  if (avg) { if (y > END) { more(); thead(); } avg.forEach((v, k) => d.text(X[k], y, v, fs, true)); y += 16; }
  for (const t of [...(P.day ? [] : avgLines(st).slice(1)), ...(typeof longLine === 'function' ? longLine(st) : [])]) para(t, 8.5, false, MUTE);
  y += 12;
  const inP = k => pdIn(pctx(), list(k), P.from, P.to), asc = (a, b) => a.ts - b.ts;
  const sy = typeof saIn === 'function' ? saIn(P.from, P.to) : inP('sym'), ts = [...inP('temp'), ...sy].sort(asc);
  { head('Temperaturas e sintomas'); if (!sy.length && typeof saNone === 'function') para(saNone()); for (const r of ts) { const [a, b] = describeT(r); para(`${date(r.ts)}   ${a}${b ? ': ' + b : ''}`); } y += 8; }
  const stools = stoolLines(P.from, P.to);
  if (stools.length) { head('Cor das fezes'); for (const t of stools) para(t); y += 8; }
  const notes = inP('note').filter(r => (r.text || r.mood) && !(r.tp && typeof tuNote === 'function' && !tuNote(r))).sort(asc);
  if (notes.length) { head('Notas'); for (const r of notes) para(`${date(r.ts)}   ${r.mood ? tx('Humor: {a}', { a: tr(lab(r.mood)) }) + '. ' : ''}${r.text || ''}`); y += 8; }
  return d.bytes();
};
