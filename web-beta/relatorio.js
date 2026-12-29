'use strict';
/* O relatório para o pediatra (108): three pages, always in the same green whatever the theme. The model was approved by the owner
   (docs/relatorios/DECISOES-108.md). Page 1: what a doctor asks first. Page 2: the days, one feed at a time, 7 days to a page.
   Page 3: the growth curves. Only what was recorded: no diagnosis, no advice. The numbers come from periodos.js and graficos.js, the same
   ones of the screens. Nothing is cut: what does not fit goes on to the next page, under a small header.
   The letters are Nunito (nunito.js), inside the PDF; the drawing is by pdfDoc() (extras.js). */
const RP = { ink: [23, 51, 42], mute: [84, 105, 95], leaf: [28, 107, 76], warm: [200, 53, 44], head: [216, 240, 226], row: [239, 248, 242], rose: [253, 235, 231], rosy: [254, 247, 245], paper: [255, 255, 255], orange: [232, 131, 58], brown: [163, 74, 12], cream: [244, 199, 166], sleep: [165, 216, 187], drop: [63, 143, 168], poo: [150, 105, 46], grid: [201, 221, 210], sun: [255, 217, 119], face: [91, 68, 18], cheek: [249, 187, 111] };
const RP_L = 40, RP_R = 555, RP_END = 786, RP_T0 = 119.8, RP_T1 = 545.6;
const rpDate = (t, o) => { try { return new Date(t).toLocaleDateString(grLoc(), o); } catch (e) { return dmy(t); } };
const rpUp = s => s.charAt(0).toUpperCase() + s.slice(1);
const rpWeek = t => rpUp(rpDate(t, { weekday: 'long' }).replace(/-feira$/, ''));
const rpDay = t => new Date(t).getDate() + ' ' + rpDate(t, { month: 'short' }).replace(/\.$/, '');
const rpShort = t => grWk(t) + ' ' + new Date(t).getDate();
const rpDm = (t, ref) => dmy(t).slice(0, new Date(t).getFullYear() === new Date(ref).getFullYear() ? 5 : 10);
const rpAt = (t, ref) => tx('{a} às {b}', { a: rpDm(t, ref), b: hm(t) });
// "21 a 27 de dezembro de 2026", and the same in figures for the small header
function rpSpan(P, fig) {
  const a = new Date(P.from), b = new Date(P.last), y = a.getFullYear() === b.getFullYear(), m = y && a.getMonth() === b.getMonth(), full = { day: 'numeric', month: 'long', year: 'numeric' };
  if (P.from === P.last) return fig ? dmy(P.last) : rpDate(P.last, full);
  return tx('De {a} a {b}', { a: fig ? dmy(P.from).slice(0, m ? 2 : y ? 5 : 10) : m ? String(a.getDate()) : rpDate(P.from, y ? { day: 'numeric', month: 'long' } : full), b: fig ? dmy(P.last) : rpDate(P.last, full) }).replace(/^(?:De|From|Del|Du) /, '');
}
// What was given for fever, as it was written: only to put those doses beside the temperatures. Nothing is said about them.
const RP_FEVER = /paracetamol|acetaminophen|acetaminofen|dipiron|metamizol|ibuprofen|ben.?u.?ron|panadol|panasorbe|calpol|tylenol|tempra|doliprane|efferalgan|dafalgan|apiretal|termalgin|febrectal|gelocatil|dalsy|brufen|nurofen|advil|motrin|junifen|alivium|novalgina|nolotil|trifene|paramolan/;
// The minutes at the breast, with the letter of each side in the app's language
const RP_SIDE = { pt: 'ED', 'pt-BR': 'ED', en: 'LR', es: 'ID', fr: 'GD' };
function rpQty(r) {
  if (r.m === 'bottle') return r.ml > 0 ? mlN(r.ml) + ' ml' : tr('biberão');
  if (r.m === 'solid') return String(r.food || '').trim() || tr('sólidos');
  const S2 = RP_SIDE[LANG] || 'ED', l = r1(r.lm || 0), t = r1(r.rm || 0), m = v => dc(Math.round(v)) + ' min';
  if (l > 0 && t > 0) return `${Math.round(l)} ${S2[0]} + ${Math.round(t)} ${S2[1]} min`; if (l > 0) return m(l) + ' ' + S2[0]; if (t > 0) return m(t) + ' ' + S2[1];
  const s = r.s0 && r.s1 && r.s0 !== r.s1 ? '' : r.s1 || r.s0 || r.side; return (r.end > r.ts ? m((r.end - r.ts) / MIN) : r.end ? tr('peito') : tr('a decorrer')) + (s === 'L' ? ' ' + S2[0] : s === 'R' ? ' ' + S2[1] : '');
}

// (half an update: the app.js of 105 and before does not have feedN)
const rpFeeds = v => { const a = dc(r1(v)); return tx(a === '1' ? '{a} refeição' : '{a} refeições', { a }); };

// ---------- the drawings ----------
function rpFace(d, x, y, r) {
  const k = r / 26, C = RP.face; d.dot(x, y, r, RP.paper).dot(x, y, 22.5 * k, RP.sun); for (const s of [-1, 1]) d.dot(x + s * 12.2 * k, y + 3.9 * k, 2.8 * k, RP.cheek).dot(x + s * 7.7 * k, y - 1.6 * k, 2.1 * k, C);
  d.path([['M', x - 6.6 * k, y + 5.3 * k], ['C', x - 3.6 * k, y + 9.2 * k, x + 3.6 * k, y + 9.2 * k, x + 6.6 * k, y + 5.3 * k]], { stroke: C, w: 2.1 * k, cap: 1 });
}
const rpDrop = (d, x, y, r = 3) => d.path([['M', x, y - r * 1.45], ['C', x + r * .5, y - r * .6, x + r, y - r * .1, x + r, y + r * .45], ['C', x + r, y + r * 1.05, x + r * .55, y + r * 1.45, x, y + r * 1.45], ['C', x - r * .55, y + r * 1.45, x - r, y + r * 1.05, x - r, y + r * .45], ['C', x - r, y - r * .1, x - r * .5, y - r * .6, x, y - r * 1.45], ['Z']], { fill: RP.drop });
function rpMark(d, r, x, y, on) { // the bottle is a full dot, the breast a ring, solids a square: they are told apart also in black and white
  if (on) r === 'solid' ? d.round(x - 4.9, y - 4.9, 9.8, 9.8, 2.4, RP.paper) : d.dot(x, y, 5.2, RP.paper);
  if (r === 'solid') return d.round(x - 3.6, y - 3.6, 7.2, 7.2, 1.6, RP.brown); d.dot(x, y, r === 'breast' ? 4.8 : 3.9, RP.orange); if (r === 'breast') d.dot(x, y, 2.5, RP.paper);
}
function rpPill(d, x, y) { d.round(x - 3, y - 5.6, 6, 11.2, 3, RP.leaf); d.line(x - 3, y, x + 3, y, 1, RP.paper); }
const RP_ICON = {
  kg(d, x, y) { d.round(x, y, 19.4, 17.2, 4.4, RP.leaf); d.path([['M', x + 4.4, y + 7.4], ['C', x + 4.4, y + .6, x + 15, y + .6, x + 15, y + 7.4], ['Z']], { fill: RP.paper }); d.line(x + 9.4, y + 6.6, x + 11, y + 3.4, 1.1, RP.leaf); },
  feeds(d, x, y) { d.round(x + 4.4, y - 2, 5.2, 5, 1, RP.brown).round(x + 1.4, y + 1.6, 11.2, 3, 1.4, RP.brown).round(x + .8, y + 5.6, 12.4, 13.2, 3.4, RP.cream).round(x + .8, y + 5.6, 12.4, 7, 3.2, RP.orange).rect(x + .8, y + 9.6, 12.4, 3, RP.orange); },
  sleep(d, x, y) { d.dot(x + 9, y + 8.6, 9.2, RP.leaf).dot(x + 14.2, y + 5, 8, RP.paper); },
  nappy(d, x, y) { rpDrop(d, x + 8, y + 9.2, 6.9); }
};

function buildReport(mode) {
  const d = pdfDoc().nu(), s = S(), now = Date.now(), P = repRange(mode), C = pctx(), st = pdDays(C, P.from, P.last), L = RP_L, R = RP_R, W = R - L, name = s.name || tx('Bebé');
  const at = typeof repAt === 'function' ? repAt(P) : Math.max(Math.min(now, P.to - 1), Math.min(now, dobMs() ?? 0)), inP = k => pdIn(C, list(k), P.from, P.to), asc = (a, b) => a.ts - b.ts, deg = c => dc(c, 1) + UM + ' °C', bare = c => IMPERIAL ? uNum(c * 1.8 + 32) : dc(c, 1);
  const good = r => typeof msTempOk === 'function' ? msTempOk(r.c) : r.c > 0, temps = inP('temp').sort(asc), T = temps.filter(good), F = T.filter(t => t.c >= 38);
  let y = 0, title = 'Resumo para a consulta (continuação)', sub = ''; const inChart = new Set(), later = []; // (the temperatures whose number is written in the chart of page 1)
  // the size at which it fits, down to a floor; under it, the text goes on in another line
  const fit = (t, size, wt, max, min) => { while (size > min && d.width(t, size, wt) > max) size -= .25; return size; };
  const clip = (t, size, wt, max) => { if (d.width(t, size, wt) <= max) return t; let k = t.length; while (k > 1 && d.width(t.slice(0, k).trim() + '…', size, wt) > max) k--; return t.slice(0, k).trim() + '…'; };
  const small = (t, b) => { // the header of every page but the first
    d.page(); title = t; sub = b; const nm = clip(name, 9, 1, 150), sp = rpSpan(P, 1), w = Math.max(d.width(nm, 9, 1), d.width(sp, 9)) + 50, x = R - w; d.round(x, 34, w, 34.4, 17.2, RP.head); rpFace(d, x + 17.2, 51.2, 12.6); d.text(x + 37, 48, nm, 9, 1, RP.ink); d.text(x + 37, 59, sp, 9, 0, RP.ink);
    d.text(L, 52, tr(t), fit(tr(t), 21, 2, x - L - 14, 11), 2, RP.ink); if (b) d.text(L, 70.5, b, fit(b, 10.5, 0, x - L - 14, 7), 0, RP.mute); y = b ? 92 : 84;
  };
  const need = h => { if (y + h > RP_END) small(title, sub); };
  const para = (t, x = L, w = W, size = 9.5, wt = 0, col = RP.ink, lead = size * 1.42) => { for (const ln of d.wrap(t, size, w, wt)) { need(0); d.text(x, y, ln, size, wt, col); y += lead; } };
  const head = (t, room = 40) => { need(room); d.text(L, y + 10, tr(t), 14.5, 2, RP.ink); y += 28; };

  // ---------- page 1 ----------
  d.page(); d.path([['M', 0, 0], ['L', d.W, 0], ['L', d.W, 78.5], ['C', d.W, 96.7, d.W - 14.8, 111.5, d.W - 33, 111.5], ['L', 33, 111.5], ['C', 14.8, 111.5, 0, 96.7, 0, 78.5], ['Z']], { fill: RP.head }); rpFace(d, 66.7, 59.2, 26);
  { const span = rpSpan(P), ps = fit(span, 13.5, 1, 232, 9), left = R - Math.max(d.width(span, ps, 1), d.width(tr('Resumo para a consulta'), 11)) - 16, room = left - 112; d.text(R, 52, tr('Resumo para a consulta'), 11, 0, RP.ink, 'r'); d.text(R, 71, span, ps, 1, RP.ink, 'r');
    const age = tr(ageText(at)).replace(/ (?:e|and|y|et) 0 \S+|(?: and)? 0w\b/, ''), who = s.dob ? tx(s.sex === 'm' ? 'Rapaz, {b}, nascido a {c}' : s.sex === 'f' ? 'Rapariga, {b}, nascida a {c}' : '{b}, data de nascimento {c}', { b: age, c: dmy(dobMs()) }) : tr(ageText()), z = fit(name, 29, 2, room, 15), nl = d.wrap(name, z, room, 2).slice(0, 2), ws = fit(who, 11, 0, room, 9), wl = d.wrap(who, ws, room, 0); let yy = 80 - (wl.length - 1) * 6; if (nl.length > 1) { d.text(112, yy - 32, nl[0], z, 2, RP.ink); d.text(112, yy - 15, clip(d.wrap(name, z, room, 2).slice(1).join(' '), z, 2, room), z, 2, RP.ink); } else d.text(112, yy - 21.5, name, z, 2, RP.ink); for (const ln of wl) { d.text(112, yy, ln, ws, 0, RP.ink); yy += 12.5; } }
  y = 136;
  // the temperatures of a period with fever; without it, nothing red, and the rest goes up
  if (F.length) {
    const mx = F.reduce((a, b) => b.c > a.c ? b : a), day = day0(mx.ts), Y0 = y, x0 = 233, x1 = 538.6, n = st.length, gap = n <= 7 ? 4 : n <= 14 ? 2.4 : n <= 40 ? 1 : 0, cw = (x1 - x0 + gap) / n - gap, X = t => { const i = Math.max(0, Math.min(n - 1, pdCount(P.from, day0(t)))), h = new Date(t); return x0 + i * (cw + gap) + (h.getHours() * 60 + h.getMinutes()) / 1440 * cw; };
    const med = medDoses(P.from, P.to).filter(x => RP_FEVER.test(pdName(x.name).replace(/ /g, '.'))), G = {}; for (const x of med.filter(x => day0(x.ts) === day)) (G[x.name + ', ' + x.dose] = G[x.name + ', ' + x.dose] || []).push(hm(x.ts));
    const and = a => a.length < 2 ? a.join('') : tx('{a} e {b}', { a: a.slice(0, -1).join(', '), b: a[a.length - 1] }), hrs = a => and(a.map(h => tx('às {a}', { a: h }))), same = F.filter(t => t !== mx && day0(t.ts) === day), other = [...new Set(F.map(t => day0(t.ts)))].filter(t => t !== day), last = T[T.length - 1];
    const body = [tx('Medida às {a}.', { a: hm(mx.ts) }) + (same.length && same.length <= 3 ? ' ' + same.map(t => tx('Às {a} tinha {b}.', { a: hm(t.ts), b: deg(t.c) })).join(' ') : same.length ? ' ' + tx('Nesse dia houve mais {n} medições de 38 °C ou mais.', { n: same.length }).replace('38 °C', '38' + UM + ' °C') : ''),
      other.length ? tx(other.length === 1 ? 'Também houve 38 °C ou mais noutro dia: {a}.' : 'Também houve 38 °C ou mais noutros {n} dias: {a}.', { n: other.length, a: and(other.map(t => rpDm(t, now))) }).replace('38 °C', '38' + UM + ' °C') : '', ...Object.entries(G).map(([k, h]) => k + ', ' + hrs(h) + '.'), last !== mx ? tx('Última temperatura: {a}, a {b}.', { a: deg(last.c), b: rpAt(last.ts, now) }) : ''].filter(Boolean);
    const lines = [], put_ = (t, size, wt, col, lead, after) => { for (const ln of d.wrap(t, size, IMPERIAL ? 141 : 152, wt)) lines.push([ln, size, wt, col, lead]); lines[lines.length - 1][4] += after; }; const ft = tx('Febre a {a}', { a: rpDate(mx.ts, { day: 'numeric', month: 'long' }) }); put_(ft, fit(ft, 14, 1, 150, 11.5), 1, RP.warm, 17, 19); const big = deg(mx.c); lines.push([big, fit(big, 37, 2, IMPERIAL ? 134 : 146, 20), 2, RP.warm, 22]); for (const t of body) put_(t, 9.3, 0, RP.ink, 13.4, 4);
    const names = [...new Map(med.map(x => [pdName(x.name), x.name])).values()], leg = [['a', tr('38 °C ou mais').replace('38 °C', '38' + UM + ' °C')], ['b', tr('abaixo de 38 °C').replace('38 °C', '38' + UM + ' °C')], ...names.map(x => ['c', x])]; let lx = x0 + 2, lr = 0; const LP = leg.map(([k, t]) => { t = clip(t, 8.8, 0, 280); const w = d.width(t, 8.8) + 13; if (lx + w > x1 && lx > x0 + 2) { lx = x0 + 2; lr++; } const o = [k, t, lx, lr]; lx += w + 17; return o; });
    const H = Math.max(202.5 + lr * 14, 30 + lines.reduce((a, l) => a + l[4], 0) + 2); d.round(L, Y0, W, H, 17.5, RP.rose); let yy = Y0 + 30; for (const [t, size, wt, col, lead] of lines) { d.text(60, yy, t, size, wt, col); yy += lead; }
    const top = Y0 + 26.4, bot = Y0 + 138.6, lo = Math.min(37, Math.floor(Math.min(...T.map(t => t.c)))), hi = Math.max(39, Math.ceil(mx.c)), Y = v => top + 15.5 + (hi - v) / (hi - lo) * (bot - 37 - top - 15.5);
    st.forEach((x, i) => { const hot = x.temps.some(t => t.c >= 38), xx = x0 + i * (cw + gap); d.round(xx, top, cw, bot - top, Math.min(4.5, cw / 3), hot ? RP.paper : RP.rosy); });
    const each = Math.ceil((n > 14 ? 21 : d.width('30', 8) + 3) / (cw + gap)); st.forEach((x, i) => { if (n > 7 && (n - 1 - i) % each) return; const hot = x.temps.some(t => t.c >= 38), xm = x0 + i * (cw + gap) + cw / 2, dd = new Date(x.d0); if (n <= 16) { d.text(xm, bot + 16, grWk(x.d0), n > 7 ? 6.8 : 8.4, hot ? 1 : 0, RP.ink, 'c'); d.text(xm, bot + 26, String(dd.getDate()), n > 7 ? 7.4 : 8.4, hot ? 1 : 0, RP.ink, 'c'); } else d.text(Math.max(x0 + 8, Math.min(x1 - 8, xm)), bot + 16, dmy(x.d0).slice(0, 5), 6.4, hot ? 1 : 0, RP.ink, 'c'); });
    for (let v = lo; v <= hi; v++) if (hi - lo <= 5 || !(v % 2) || v === 38) d.text(x0 - 6, Y(v) + 3, bare(v).replace(/[.,]0$/, '') + '°', 8.4, v === 38 ? 1 : 0, v === 38 ? RP.warm : RP.mute, 'r');
    d.path([['M', x0, Y(38)], ['L', x1, Y(38)]], { stroke: RP.warm, w: 1, dash: '2.2 3' });
    const box = [], hit = b => box.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]), pt = T.map(t => [Math.max(x0 + 5, Math.min(x1 - 5, X(t.ts))), Y(t.c), t]); for (const [a, b] of pt) box.push([a - 5, b - 5, a + 5, b + 5]);
    for (const [a, b, t] of pt) { if (t.c >= 38) d.dot(a, b, 5, RP.warm); else d.dot(a, b, 4.9, RP.leaf).dot(a, b, 2.9, RP.paper); }
    for (const [a, b, t] of [...pt].sort((p, q) => q[2].c - p[2].c)) { const v = bare(t.c), hot = t.c >= 38, z = n > 14 ? 7.6 : 9.4, w = d.width(v, z, 1); for (const [x, yb] of hot ? [[a - w / 2, b - 8], [a - w - 8, b + 3.2], [a + 8, b + 3.2], [a - w / 2, b + 14]] : [[a - w / 2, b + 14], [a + 8, b + 3.2], [a - w - 8, b + 3.2], [a - w / 2, b - 8]]) { const q = [x - 1, yb - z * .75, x + w + 1, yb + 1.5]; if (q[0] < x0 - 8 || q[2] > x1 + 8 || q[1] < top - 6 || q[3] > bot - 14 || hit(q)) continue; box.push(q); inChart.add(t); d.text(x, yb, v, z, 1, hot ? RP.warm : RP.ink); break; } } // (one with no room for its number has it in the list, at the end of the page)
    const row = []; for (const x of med) { const a = Math.max(x0 + 4, Math.min(x1 - 4, X(x.ts))); let k = 0; while (row[k] != null && a - row[k] < 7 && k < 2) k++; row[k] = a; rpPill(d, a, bot - 9.5 - k * 12.4); }
    for (const [k, t, a, r] of LP) { const b = Y0 + 182 + r * 14; if (k === 'a') d.dot(a + 3.6, b, 4, RP.warm); else if (k === 'b') d.dot(a + 3.6, b, 4.2, RP.leaf).dot(a + 3.6, b, 2.3, RP.paper); else rpPill(d, a + 3.6, b); d.text(a + 13, b + 3, t, 8.8, 0, RP.mute); }
    y = Y0 + H + 33;
  } else y = 148;
  // what the parents ask, allergies, colours of the stools: side by side; one that is too long has the whole width, under the others
  { const qs = list('q').filter(q => !q.done), al = typeof sgList === 'function' ? sgList().map(sgLine) : null, D = inP('nappy').filter(r => r.d && r.col), red = c => { const x = COLS.find(k => k[0] === c); return !!(x && x[3]); }, by = {}; for (const r of D.sort(asc)) (by[r.col] = by[r.col] || []).push(r); const K = Object.keys(by).sort((a, b) => red(b) - red(a) || by[b].length - by[a].length);
    const cor = K.map(c => red(c) ? [tr(lab(c)) + (LANG === 'fr' ? ' : ' : ': ') + by[c].map(r => rpAt(r.ts, now)).join('; ') + '.', 1, RP.warm] : [tx(by[c].length === 1 ? '{a} em {n} fralda.' : '{a} em {n} fraldas.', { a: rpUp(tr(lab(c))), n: by[c].length }), 0, RP.ink]); if (D.length && !K.some(red)) cor.push([tr('Nenhuma cor de alerta.'), 0, RP.ink]); if (!D.length) cor.push([tr('sem registo'), 0, RP.ink]);
    const B = [qs.length ? ['Os pais querem perguntar', [...qs].reverse().map(q => [(qs.length > 1 ? '• ' : '') + q.text, 1, RP.leaf]), qs.length > 1 ? 10.5 : 13] : null, al ? ['Alergias e doenças crónicas', al.length ? al.map(t => [(al.length > 1 ? '• ' : '') + t, 0, RP.ink]) : [[tr('sem registo'), 0, RP.ink]], 10.5] : null, ['Cor das fezes', cor, 10.5]].filter(Boolean);
    const draw = (b, x, w, dry) => { let h = 0; for (const ln of d.wrap(tr(b[0]), 11.8, w, 1)) { if (!dry) d.text(x, y + h, ln, 11.8, 1, RP.ink); h += 14; } h += 3; for (const [t, wt, col] of b[1]) for (const ln of d.wrap(t, b[2], w, wt)) { if (!dry) d.text(x, y + h, ln, b[2], wt, col); h += b[2] * 1.42; } return h; };
    const cols = n => n === 3 ? [[40, 178], [243, 146], [410, 145]] : n === 2 ? [[40, 240], [310, 245]] : [[40, W]]; let side = B, X = cols(side.length); for (let k = 0; k < 3; k++) { side = B.filter((b, i) => draw(b, 0, (X[side.indexOf(b)] || [0, 145])[1], 1) <= 118); X = cols(side.length); } const far = B.filter(b => !side.includes(b));
    if (side.length) { const h = Math.max(...side.map((b, i) => draw(b, 0, X[i][1], 1))); need(h); side.forEach((b, i) => draw(b, X[i][0], X[i][1])); y += h + 27; }
    for (const [t, items, size] of far) { need(40); d.text(L, y, tr(t), 11.8, 1, RP.ink); y += 17; for (const [x, wt, col] of items) para(x, L, W, Math.min(size, 10.5), wt, col); y += 20; } }
  // four numbers
  { const M = k => pdMean(st, k), nd = M('feeds').n, one = P.day ? st[0] : null, v = k => one ? one[k] : M(k).v, ok = one ? one.rec : nd > 0, g = growthLast('kg', P.to), B = [];
    if (g) { const pc = g.m == null ? null : pctOf('kg', g.m, g.v), gs = [...new Map(growthRows(P.to).filter(x => x.c[0].t).map(x => [x.ts, x])).keys()], pts = [...list('growth').filter(x => msGood('kg', x.kg, x.ts) && x.ts < g.ts).map(x => [x.ts, +x.kg]), ...(msBw() && dobMs() != null && dobMs() < g.ts ? [[dobMs(), msBw()]] : [])].sort((a, b) => b[0] - a[0])[0], L1 = [pc == null ? tx('a {a}', { a: rpDm(g.ts, now) }) : tx('a {a}, percentil {b}', { a: rpDm(g.ts, now), b: pctTxt(pc) })];
      if (pts && gs.length > 1) { const days = pdCount(day0(pts[0]), day0(g.ts)), gr = (g.v - pts[1]) * 1000, wk = days >= 7, q = Math.round(Math.abs(wk ? gr / days * 7 : gr)), t = IMPERIAL ? uNum(Math.round(q * .35274) / 10) + ' oz' : q + ' g'; L1.push(!q ? tx('igual desde {b}', { b: rpDm(pts[0], now) }) : tx(gr < 0 ? wk ? 'menos {a} por semana desde {b}' : 'menos {a} desde {b}' : wk ? '{a} por semana desde {b}' : 'mais {a} desde {b}', { a: t, b: rpDm(pts[0], now) })); } B.push(['kg', dc(g.v) + UM + ' kg', L1]); }
    if (ok) B.push(['feeds', rpFeeds(v('feeds')), [tx('{a} ml de biberão', { a: mlN(v('ml')) }), tx('{a} min ao peito', { a: Math.round(v('breastMin')) })]]);
    if (ok || one && one.sleep) B.push(['sleep', dur(v('sleep')), [{ en: 'of sleep', es: 'de sueño', fr: 'de sommeil' }[LANG] || 'de sono', tx('{a} seguidas', { a: dur(v('longest')) })]]);
    if (ok) B.push(['nappy', tx('{a} com xixi', { a: dc(r1(v('wet'))) }), [tx('{a} com cocó', { a: dc(r1(v('dirty'))) })]]);
    if (B.length) { const X = { kg: [42.5, 74, 102], feeds: [185.5, 213.7, 102], sleep: [323, 353.4, 88], nappy: [446.5, 474, 80] }, LL = B.map(([k, , a]) => a.flatMap(t => d.wrap(t, 9, X[k][2], 0))), h = 14 + Math.max(...LL.map(a => a.length)) * 12.7; need(h); B.forEach(([k, b], i) => { const [xi, xt, w] = X[k]; RP_ICON[k](d, xi, y - 1.4); d.text(xt, y + 11, b, fit(b, 17, 2, w, 9), 2, RP.ink); LL[i].forEach((t, j) => d.text(xt, y + 25.5 + j * 12.7, t, 9, 0, RP.mute)); }); y += h + 17; }
    if (!P.day) { const td = st.some(x => x.today), no = st.some(x => !x.rec && !x.today); para(!nd ? avgLines(st)[0] : tx(nd === 1 ? 'Refeições, sono e fraldas são médias por dia, de {n} dia completo.' : 'Refeições, sono e fraldas são médias por dia, de {n} dias completos.', { n: nd }) + (td && no ? ' ' + tr('O dia de hoje e os dias sem registos não entram nas médias.') : td ? ' ' + tr('O dia de hoje não entra.') : no ? ' ' + tr('Os dias sem registos não entram.') : ''), L, W, 8.4, 0, RP.mute); } y += 20; }
  // medicines and vitamins: every dose, by day and hour, 7 days at a time
  { const cfgAll = s.meds.filter(m => m.on !== false && m.name), G = medGroups(medDoses(P.from, P.to)), cfg = cfgAll.filter(m => !G.some(g => g.a.some(x => pdMedOf(x.r, m)))), NO = tx('dose não registada'); head('Medicação e vitaminas', 90); if (!G.length && !cfg.length) { para(tx('Sem medicação registada neste período.')); y += 4; }
    const cnt = g => tx(g.a.length === 1 ? '{a}: {n} toma' : '{a}: {n} tomas', { a: g.name, n: g.a.length }); if (G.length && st.length > 7) { para(G.map(cnt).join(' · '), L, W, 9, 0, RP.mute); y += 6; }
    for (let i = 0; i < st.length && G.length; i += 7) { const D = st.slice(i, i + 7), cw = 354 / (st.length > 7 ? 7 : Math.max(D.length, 3)), X = k => 197 + cw * (k + .5), to = D[D.length - 1].d1, rows = G.map(g => ({ g, a: g.a.filter(x => x.ts >= D[0].d0 && x.ts < to), c: cfgAll.some(m => g.a.some(x => pdMedOf(x.r, m))) })).filter(x => x.a.length || x.c); if (!rows.length) continue;
      const hd = () => { D.forEach((x, k) => d.text(X(k), y + 3, rpShort(x.d0) + (st.length > 7 ? '/' + dmy(x.d0).slice(3, 5) : ''), 8.6, 0, RP.mute, 'c')); y += 12; }; need(56); hd();
      for (const { g, a, c } of rows) { const A = st.length > 7 ? a : g.a, ds = new Set(A.map(x => x.dose)), same = ds.size === 1, cell = D.map(x => a.filter(q => q.ts >= x.d0 && q.ts < x.d1)), info = !A.length ? [] : d.wrap(same ? A.length === 1 ? tx('1 toma, {a}', { a: [...ds][0] }) : [...ds][0] === NO ? tx('{n} tomas, {a}', { n: A.length, a: NO }) : tx('{n} tomas de {a}', { n: A.length, a: [...ds][0] }) : tx('{n} tomas', { n: A.length }), 8.6, 138, 0), nm = d.wrap(g.name, 10.2, 138, 1), notes = a.filter(x => x.note).flatMap(x => d.wrap(rpAt(x.ts, now) + ': ' + x.note, 8.4, W - 30, 0));
        const doseL = x => same ? [] : d.wrap(x.dose, 7.4, cw - 3, 0); let from = 0, more_ = false; for (;;) { // a day with many doses goes on in another row
          let used = D.map(() => 0), upto = D.map(() => 0), max = Math.max(60, RP_END - y - 40); if (y > 640 && max < 90) max = 90; cell.forEach((q, k) => { let h = 0, j = from ? from[k] : 0; for (; j < q.length; j++) { const z = 12.8 + doseL(q[j]).length * 8.6; if (h + z > max && h) break; h += z; } used[k] = h; upto[k] = j; });
          const lh = more_ ? 14 : nm.length * 12.6 + info.length * 11.6, last = cell.every((q, k) => upto[k] >= q.length), nh = last ? notes.length * 11 : 0, h0 = Math.max(lh, ...used) + 13, h = h0 + nh; if (y + h > RP_END && y > 130) { small(title, sub); hd(); if (from) continue; from = 0; continue; }
          d.round(L, y, W, h, 7, RP.row); let yl = y + (h0 - lh) / 2 + 9.6; for (const t of nm) { d.text(51.6, yl, t, 10.2, 1, RP.ink); yl += 12.6; if (more_) break; } if (!more_) for (const t of info) { d.text(51.6, yl, t, 8.6, 0, RP.mute); yl += 11.6; }
          cell.forEach((q, k) => { let yy = y + (h0 - used[k]) / 2 + 10; if (!q.length && c && !from && D[k].d0 <= now) d.text(X(k), y + h0 / 2 + 3, tr('sem registo'), fit(tr('sem registo'), 7.8, 0, cw - 2, 5.5), 0, RP.mute, 'c'); for (let j = from ? from[k] : 0; j < upto[k]; j++) { d.text(X(k), yy, hm(q[j].ts), 10.2, 1, RP.ink, 'c'); yy += 12.8; for (const t of doseL(q[j])) { d.text(X(k), yy - 3.4, t, 7.4, 0, RP.ink, 'c'); yy += 8.6; } } });
          if (last) notes.forEach((t, j) => d.text(51.6, y + h0 + 3 + j * 11, t, 8.4, 0, RP.ink)); y += h + 4; if (last) break; from = upto; more_ = true; } }
      y += 8; }
    for (const m of cfg) { need(20); para(tx('{a}: sem tomas registadas neste período', { a: m.name }) + '.'); } y += 14; }
  // symptoms and notes, then every temperature with its hour
  { const sy = typeof saIn === 'function' ? saIn(P.from, P.to) : inP('sym'), nt = inP('note').filter(r => (r.text || r.mood) && !(r.tp && typeof tuNote === 'function' && !tuNote(r))), rows = [...sy, ...nt].sort(asc), w1 = Math.max(80, ...rows.map(r => d.width(rpAt(r.ts, now), 10))) + 10; head('Sintomas e notas', 44);
    if (!sy.length) { para(typeof saNone === 'function' ? saNone() + '.' : tr('sem registo'), L, W, 9.6, 0, RP.mute); y += 3; }
    for (const r of rows) { const t = r.k === 'sym' ? describeT(r)[1] : (r.mood ? tx('Humor: {a}', { a: tr(lab(r.mood)) }) + '. ' : '') + (r.text || ''); need(0); d.text(L, y, rpAt(r.ts, now), 10, 0, RP.mute); para(t, L + w1, W - w1, 10, r.k === 'sym' ? 1 : 0, RP.ink); y += 4.6; }
    const cold = T.filter(t => t.c < 38), odd = temps.filter(t => t.c != null && !good(t)); y += 4; const [fev, ...rest] = (typeof alertLines === 'function' ? alertLines : exAlertLines)(P.from, P.to), drawn = a => a.every(t => inChart.has(t));
    // each line, and whether page 1 has already said it: the fever and the others in the chart, the colours of the stools in their own block. No page is begun only to say it again;
    // a temperature with no number in the chart, or still to be confirmed, is said wherever it fits. The hours, which the chart does not write, go under the totals by day
    const end = [[fev, F.length > 0 && drawn(F) && !odd.length], ...rest.map(t => [t, true]), cold.length ? [tx('Temperaturas abaixo de {v}: {a}', { v: '38' + UM + ' °C', a: cold.map(t => `${dmy(t.ts)} ${hm(t.ts)}, ${deg(t.c)}`).join('; ') }), drawn(cold)] : [], odd.length ? [odd.map(t => `${dmy(t.ts)} ${hm(t.ts)}, ${dc(t.c, 1)}${UM} °C (${tr('por confirmar')})`).join('; '), false] : []].filter(x => x[0]);
    const all = y + end.reduce((k, [t]) => k + d.wrap(t, 8.4, W, 0).length, 0) * 8.4 * 1.42 - 8.4 * 1.42 <= RP_END; for (const [t, said] of end) if (!all && said) { if (!rest.includes(t)) later.push(t); } else para(t, L, W, 8.4, 0, RP.mute); } // (one that no baby can have is said with its day and hour too, and never drawn)

  // ---------- page 2 and on: 7 days to a page ----------
  const X = t => { const h = new Date(t); return RP_T0 + (h.getHours() * 60 + h.getMinutes()) / 1440 * (RP_T1 - RP_T0); }, feeds = inP('feed'), solid = feeds.some(r => r.m === 'solid'), nets = pdNet(C, C.L('sleep'));
  for (let i = 0; i < st.length; i += 7) {
    const D = st.slice(i, i + 7), axis = () => { let x = 44; for (const [k, t] of [['bottle', tr('biberão')], ['breast', tr('peito (E esquerdo, D direito)')], ...(solid ? [['solid', tr('sólidos')]] : []), ['sleep', tr('a dormir')], ['wet', tr('xixi')], ['poo', tr('cocó')]]) { if (k === 'sleep') { d.round(x - 1, 87.6, 14, 11, 3, RP.sleep); x += 7; } else if (k === 'wet') rpDrop(d, x + 3, 93, 3.2); else if (k === 'poo') d.dot(x + 3, 93, 3.4, RP.poo); else rpMark(d, k, x + 3, 93); d.text(x + 12.6, 96, t, 8.8, 0, RP.mute); x += 12.6 + d.width(t, 8.8) + (solid ? 11 : 17); } for (let h = 0; h <= 24; h += 3) d.text(RP_T0 + h / 24 * (RP_T1 - RP_T0), 115.4, String(h).padStart(2, '0') + 'h', 7.8, 0, RP.mute, 'c'); y = 123.5; };
    small('Refeições, sono e fraldas', tr('Cada refeição com a hora e a quantidade.')); axis();
    // the feeds of a day whose hours would touch go up to another line; the cards are drawn closer together when only so the week and its totals fit one page
    const cards = D.map(x => {
      const day = pdIn(C, feeds, x.d0, x.d1).sort(asc), lane = [], F2 = day.map(r => { const q = clip(rpQty(r), 8.2, 0, 96), w = Math.max(d.width(hm(r.ts), 8.6, 1), d.width(q, 8.2)) + 5, c = Math.max(RP_T0 - 7 + w / 2, Math.min(550 - w / 2, X(r.ts))); let k = 0; while (lane[k] != null && c - w / 2 < lane[k]) k++; lane[k] = c + w / 2; return { r, q, c, k }; });
      const nl = [], N = pdIn(C, list('nappy'), x.d0, x.d1).filter(r => r.w || r.d).sort(asc).map(r => { const a = X(r.ts), w = r.w && r.d ? 11.5 : 4; let k = 0; while (nl[k] != null && a - 4 < nl[k]) k++; nl[k] = a + w; return { r, a, k }; }), up = Math.max(1, lane.length) - 1, dn = Math.max(1, nl.length) - 1; return { x, F2, N, up, dn }; });
    const tall = (B, S, G) => cards.reduce((a, c) => a + B + c.up * S + c.dn * 9.4 + G, 0) + y + 58 + 16 * (D.length + 1), [B, S, G] = tall(60.6, 20.6, 5.4) <= RP_END + 12 ? [60.6, 20.6, 5.4] : [53.4, 19.8, 3.6], in_ = B < 60 ? 2.6 : 0;
    for (const { x, F2, N, up, dn } of cards) { const h = B + up * S + dn * 9.4;
      if (y + h > RP_END + 6) { small(title, sub); axis(); } d.round(L, y, W, h, 9, RP.row); const bar = y + 30 - in_ + up * S, mid = bar + 6.4, end = x.today ? X(now) : RP_T1;
      d.text(49.3, y + 24, rpWeek(x.d0), fit(rpWeek(x.d0), 10.8, 1, 58, 7), 1, RP.ink); d.text(49.3, y + 37, rpDay(x.d0), 8.8, 0, RP.mute); if (x.today) { const t = tx('até às {a}', { a: hm(now) }); d.text(49.3, y + 48.5, t, fit(t, 7.6, 0, 62, 5), 0, RP.mute); }
      if (end - RP_T0 > 1) d.round(RP_T0, bar, end - RP_T0, 12.8, Math.min(3.4, (end - RP_T0) / 2), RP.paper);
      for (const q of nets) { const a = Math.max(q[0], x.d0), b = Math.min(q[1], x.d1, x.today ? now : x.d1); if (b <= a) continue; const xa = X(a), xb = b >= x.d1 ? RP_T1 : X(b); d.round(xa, bar, Math.max(.8, xb - xa), 12.8, Math.min(3.4, Math.max(.8, xb - xa) / 2), RP.sleep); }
      for (const { r, q, c, k } of F2) { const b = y + 12.6 - in_ * .6 + (up - k) * S; d.text(c, b, hm(r.ts), 8.6, 1, RP.ink, 'c'); d.text(c, b + 10, q, 8.2, 0, RP.brown, 'c'); } for (const { r } of F2) rpMark(d, r.m, X(r.ts), mid, 1);
      for (const { r, a, k } of N) { const b = bar + 21 - in_ * .6 + k * 9.4; if (r.w) rpDrop(d, a, b, 2.9); if (r.d) d.dot(a + (r.w ? 7.2 : 0), b, 3, RP.poo); }
      if (!x.rec) d.text((RP_T0 + end) / 2, y + 22, tr('sem registo'), 8.6, 0, RP.mute, 'c'); y += h + G;
    }
    y += 11; const lastC = i + 7 >= st.length, M = k => pdMean(st, k), n = M('feeds').n, oz = v => IMPERIAL ? U.oz(v) : dc(r1(v)), cols = ['Totais por dia', 'Refeições', IMPERIAL ? 'Biberão (oz)' : 'Biberão (ml)', 'Peito (min)', 'Sono', 'Mais seguido', 'Xixi', 'Cocó', 'Temp. máx.'].map(c => tr(c));
    const rows = D.map(t => { const a = rpShort(t.d0) + (t.today ? ', ' + tx('até às {a}', { a: hm(now) }) : ''); return t.rec ? [a, t.feeds, oz(t.ml), Math.round(t.breastMin), dur(t.sleep), dur(t.longest), t.wet, t.dirty, t.maxTemp != null ? deg(t.maxTemp) : ''].map(String) : [a, t.sleep ? tx('sem registos, além de {a} de sono que vinham da véspera', { a: dur(t.sleep) }) : tx('sem registos')]; }); if (lastC && n && !P.day) rows.push([tx(n === 1 ? 'Média de {n} dia' : 'Média de {n} dias', { n }), dc(r1(M('feeds').v)), oz(Math.round(M('ml').v)), Math.round(M('breastMin').v), dur(M('sleep').v), dur(M('longest').v), dc(r1(M('wet').v)), dc(r1(M('dirty').v)), ''].map(String));
    const avg = lastC && n && !P.day ? rows.length - 1 : -1, hot = D.map(t => t.maxTemp >= 38); let fs = 9.8, w; const mea = () => cols.map((c, k) => Math.max(d.width(c, fs - 1), ...rows.filter(q => q.length > 2 || !k).map((q, j) => d.width(q[k], fs, 1)))); for (w = mea(); fs > 6 && w.reduce((a, b) => a + b, 0) + 8 * 7 > W - 23; fs -= .25) w = mea(); const gp = (W - 23 - w.reduce((a, b) => a + b, 0)) / 8, XX = w.map((_, k) => 51.6 + w.slice(0, k).reduce((a, b) => a + b + gp, 0));
    const foot = lastC && typeof longLine === 'function' ? longLine(st) : [], lh = a => a.length ? 13 + a.reduce((h, t) => h + d.wrap(t, 7.8, W, 0).length * 11.1, 0) : 0; const roomy = a => y + 11.4 + rows.length * 14.4 + lh(a) <= RP_END + 12.5; if (lastC && later.length && (roomy([...foot, ...later]) || !roomy(foot) /* (the table goes to a page of its own) */)) foot.push(...later.splice(0)); const th = () => { cols.forEach((c, k) => d.text(k ? XX[k] + w[k] / 2 : XX[0], y + 4, c, fs - 1, 0, RP.mute, k ? 'c' : '')); y += 11.4; }, fh = lh(foot), rh = Math.max(14.4, Math.min(20.7, (RP_END + 12 - y - 11.4 - fh) / rows.length)); if (y + 11.4 + rows.length * rh + fh > RP_END + 12.5) small(title, sub); th(); // (the rows close up a little so that the week stays on one page)
    rows.forEach((q, j) => { if (y + rh > RP_END + 12.5) { small(title, sub); th(); } const a = j === avg; if (a || j % 2 === 0) d.round(L, y, W, rh, Math.min(8, rh / 2.4), a ? RP.head : RP.row); const b = y + rh / 2 + 3.3; if (q.length === 2) { d.text(XX[0], b, q[0], fs, 0, RP.ink); d.text(XX[1], b, q[1], fs - .6, 0, RP.mute); } else q.forEach((v, k) => d.text(k ? XX[k] + w[k] / 2 : XX[0], b, v, fs, a || k === 8 && hot[j] ? 1 : 0, k === 8 && hot[j] ? RP.warm : RP.ink, k ? 'c' : '')); y += rh; });
    if (foot.length) { y += 11; for (const t of foot) for (const ln of d.wrap(t, 7.8, W, 0)) { d.text(L, y, ln, 7.8, 0, RP.mute); y += 11.1; } }
  }

  // ---------- growth ----------
  const keys = ['kg', 'cm', 'hc'].filter(k => growthLast(k, P.to)), pend = typeof msPending === 'function' ? msPending() : [], GR = growthRows(P.to);
  if (keys.length || pend.length || GR.length) {
    const curve = keys.filter(k => growthPoints(k, P.to).length), ph = curve.length > 2 ? 112 : 182; small('Crescimento', curve.length ? tx('Medidas registadas sobre as curvas da OMS para {a}.', { a: tr(whoSex()) }) : ''); y = curve.length ? 104 : 96;
    if (pend.length) { para(msCount(pend.length) + ' ' + tr('O valor não é possível e não entra no gráfico.') + ' ' + pend.map(msLine).join('; ') + '.', L, W, 9, 1); y += 10; }
    for (const key of keys) {
      const pts = growthPoints(key, P.to), last = growthLast(key, P.to), u = key === 'kg' ? ' kg' : ' cm', nm = { kg: 'Peso', cm: 'Comprimento', hc: 'Perímetro cefálico' }[key], line = tx('Última medição: {a}, a {c}', { a: dc(last.v) + UM + u, c: dmy(last.ts) }) + '. ' + rpUp(tr(growthWhere(key, last))) + '.';
      need(pts.length ? ph + 50 : 40); d.text(L, y, tr(nm), 14.5, 2, RP.ink); { const w = W - d.width(tr(nm), 14.5, 2) - 16; if (d.width(line, 8.4) <= w) d.text(R, y, line, 8.4, 0, RP.mute, 'r'); else { y += 13; para(line, L, W, 8.4, 0, RP.mute); y -= 11.9; } } y += 19; if (!pts.length) { y += 10; continue; }
      const far = Math.max((ageDays(at) || 0) / 30.4375, ...pts.map(p => p[0])), mx = far <= 6 ? 6 : far <= 12 ? 12 : 24, wh = WHO[key].d.slice(0, mx + 1), f = IMPERIAL ? key === 'kg' ? 2.20462 : 1 / 2.54 : 1, a = Math.min(wh[0][0], ...pts.map(p => p[1])) * f, b = Math.max(wh[mx][4], ...pts.map(p => p[1])) * f, step = [1, 2, 5, 10, 20].find(q => Math.ceil(b / q) - Math.floor(a / q) <= 5) || 20, lo = Math.floor(a / step) * step, hi = Math.ceil(b / step) * step, x0 = 65.6, x1 = 518.6, PX = m => x0 + m / mx * (x1 - x0), Y = v => y + (hi - v * f) / (hi - lo) * ph;
      const band_ = (i, j, col) => d.path([...wh.map((r, m) => [m ? 'L' : 'M', PX(m), Y(r[i])]), ...wh.map((r, m) => ['L', PX(m), Y(r[j])]).reverse(), ['Z']], { fill: col }); band_(0, 4, RP.row); band_(1, 3, RP.head); for (const j of [0, 4]) d.path(wh.map((r, m) => [m ? 'L' : 'M', PX(m), Y(r[j])]), { stroke: RP.grid, w: .4 });
      for (let v = lo; v <= hi; v += step) { const yy = Y(v / f); d.line(x0, yy, x1, yy, .45, RP.grid); d.text(x0 - 7, yy + 3, dc(v), 8.2, 0, RP.mute, 'r'); } d.path(wh.map((r, m) => [m ? 'L' : 'M', PX(m), Y(r[2])]), { stroke: RP.leaf, w: 1.1, dash: '2.2 3' });
      for (let m = 0; m <= mx; m += mx / 6) { const t = m ? tx(m === 1 ? '{n} mês' : '{n} meses', { n: m }).replace(/ old$/, '') : tr('nascer'); d.text(PX(m), y + ph + 14.5, t, 7.9, 0, RP.mute, m ? 'c' : ''); }
      let py = Infinity; PCT.forEach((p, j) => { py = Math.min(Y(wh[mx][j]) + 3, py - 8.4); d.text(x1 + 5.4, py, 'P' + p, 8, j === 2 ? 1 : 0, RP.mute); });
      d.path(pts.map((p, k) => [k ? 'L' : 'M', PX(Math.min(p[0], mx)), Y(p[1])]), { stroke: RP.ink, w: 2, cap: 1 }); for (const p of pts) d.dot(PX(Math.min(p[0], mx)), Y(p[1]), 4.6, RP.paper).dot(PX(Math.min(p[0], mx)), Y(p[1]), 3.4, RP.ink);
      const used = []; [...pts].reverse().forEach((p, k) => { const xx = PX(Math.min(p[0], mx)), t = k ? IMPERIAL ? uNum(p[1] * f) : dc(p[1]) : dc(p[1]) + UM + u, w = d.width(t, 9, 1), b = [Math.min(xx + 3, 548 - w), Y(p[1]) + 15]; if (k && k === pts.length - 1 && pts.length > 1 || used.some(q => b[0] < q[0] + q[2] + 4 && b[0] + w + 4 > q[0] && Math.abs(q[1] - b[1]) < 11)) return; used.push([...b, w]); d.text(b[0], b[1], t, 9, 1, RP.ink); }); // (the ones left out are in the table)
      y += ph + (curve.length > 2 ? 40 : 63);
    }
    if (curve.length) { y -= curve.length > 2 ? 12 : 24; para(tr('Zona mais escura: entre os percentis 15 e 85. Zona mais clara: entre 3 e 97. Tracejado: percentil 50.'), L, W, 8.4, 0, RP.mute); y += 24; }
    if (GR.length) { const hc = GR.some(g => g.c[2].p), cols = ['Idade', 'Data', 'Peso', 'Percentil', 'Comprimento', 'Percentil', 'Perímetro cefálico', ...(hc ? ['Percentil'] : [])].map(c => tr(c)), NO = tr('sem medição'), B = GR.map(g => [g.age || '–', dmy(g.ts), g.c[0].t || NO, g.c[0].p, g.c[1].t || NO, g.c[1].p, g.c[2].t || NO, ...(hc ? [g.c[2].p] : [])]), rh = B.length > 4 || curve.length > 2 ? 18.6 : 24.6, rg = rh < 20 ? 2 : 4.4;
      let fs = 9.8, w; const mea = () => cols.map((c, k) => Math.max(d.width(c, fs - 1), ...B.map(b => d.width(b[k], b[k] === NO ? fs - 2 : fs, 1)))); for (w = mea(); fs > 5.5 && w.reduce((a, b) => a + b, 0) + (cols.length - 1) * 8 > W - 22; fs -= .25) w = mea(); const gp = (W - 22 - w.reduce((a, b) => a + b, 0)) / (cols.length - 1), XX = w.map((_, k) => 51.6 + w.slice(0, k).reduce((a, b) => a + b + gp, 0)), th = () => { cols.forEach((c, k) => d.text(k ? XX[k] + w[k] / 2 : XX[0], y + 2, c, fs - 1, 0, RP.mute, k ? 'c' : '')); y += 11; };
      need(11 + rh * Math.min(3, B.length)); th(); B.forEach((q, j) => { if (y + rh > RP_END + 4) { small(title, sub); th(); } d.round(L, y, W, rh, 7, RP.row); q.forEach((v, k) => { const no = v === NO; d.text(k ? XX[k] + w[k] / 2 : XX[0], y + rh / 2 + 3.4, v, no ? fs - 2 : fs, j === B.length - 1 && k > 1 && !no ? 1 : 0, no ? RP.mute : RP.ink, k ? 'c' : ''); }); y += rh + rg; }); }
  }
  if (later.length) { y += 14; if (y + (later.length - 1) * 11.1 > RP_END + 8) small('Resumo para a consulta (continuação)', ''); for (const t of later) for (const ln of d.wrap(t, 7.8, W, 0)) { d.text(L, y, ln, 7.8, 0, RP.mute); y += 11.1; } } // (no room under the totals)
  // the foot of every page, once it is known how many there are
  const n = d.pages(), f1 = tr('Registos feitos pelos pais na app. Apenas informativo.'), f2 = tx('Gerado a {a} às {b}', { a: dmy(now), b: hm(now) }); for (let i = 0; i < n; i++) { d.go(i); d.text(L, 818, f1, 7.9, 0, RP.mute); d.text(383, 818, f2, 7.9, 0, RP.mute, 'c'); d.text(R, 818, tx('{a} de {b}', { a: i + 1, b: n }), 7.9, 0, RP.mute, 'r'); }
  return d.bytes();
}
