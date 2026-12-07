'use strict';
/* Compara o que a app vai mostrar na confirmação (registos e perguntas de seguimento) com o esperado (FORMATO.md),
   campo a campo, e verifica os invariantes: nenhum registo perdido, nada inventado, horas certas, valores nos limites. */
const MIN = 60e3, DAY = 864e5;
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9.,]/g, ' ').replace(/\s+/g, ' ').trim();
const FIELDS = ['side', 'min', 'ml', 'milk', 'wet', 'dirty', 'color', 'cons', 'c', 'med', 'dose', 'food', 'kg', 'cm'];
// minutes on each side of the breast: checked only when the phrase gives them ("10 na esquerda e 5 na direita")
const SIDE_MIN = ['lm', 'rm', 'g'];
const BATH = /\b(banho|banhinho|bath|bano|bañ|bain)/i;

// A record of the app as the same shape as the expected ones.
function canon(r) {
  const o = { ts: r.ts, end: r.end };
  if (r._upd || r._woke) return { t: 'woke', ts: r.end, end: r.end };
  if (r._unk) return { t: 'unk', ts: r.ts, text: r.text }; // "Não percebi: …": shown for the person to decide
  switch (r.k) {
    case 'feed':
      if (r.m === 'bottle') return { ...o, t: 'bottle', ml: r.ml, milk: r.milk };
      if (r.m === 'solid') return { ...o, t: 'solid', food: r.food, ...(r.g != null ? { g: r.g } : {}) };
      {
        const l = r.lm || 0, rr = r.rm || 0, m = Math.round(l + rr) || (r.end > r.ts ? Math.round((r.end - r.ts) / MIN) : 0);
        const side = l > 0 && rr > 0 ? 'B' : l > 0 ? 'L' : rr > 0 ? 'R' : r.s0 && r.s1 && r.s0 !== r.s1 ? 'B' : r.s1 || r.s0 || undefined;
        return { ...o, t: 'breast', side, min: m > 0 ? m : undefined, lm: l > 0 ? l : undefined, rm: rr > 0 ? rr : undefined };
      }
    case 'pump': return { ...o, t: 'pump', ml: r.ml, side: r.side, min: r.dur };
    case 'nappy': return { ...o, t: 'nappy', wet: r.w ? true : undefined, dirty: r.d ? true : undefined, color: r.col, cons: r.cons };
    case 'sleep': return { ...o, t: 'sleep', min: r.end > r.ts ? Math.round((r.end - r.ts) / MIN) : undefined };
    case 'tummy': return { ...o, t: 'tummy', min: r.end && r.end > r.ts ? Math.round((r.end - r.ts) / MIN) : undefined };
    case 'temp': return { ...o, t: 'temp', c: r.c };
    case 'med': return { ...o, t: 'med', med: r.name, dose: r.dose };
    case 'growth': return r.kg != null ? { ...o, t: 'weight', kg: r.kg } : { ...o, t: 'height', cm: r.cm };
    case 'note': return { ...o, t: BATH.test(r.text || '') ? 'bath' : 'note' };
    case 'sym': return { ...o, t: 'symptom' };
  }
  return { ...o, t: r.k };
}
// "5 ml", "2,5 ml", "duas gotas", "2 drops" → "5 ml", "2.5 ml", "2 gotas"
function doseKey(s) {
  s = norm(s).replace(',', '.');
  const n = (s.match(/\d+(?:\.\d+)?/) || [])[0], u = /\bml|mililit|millilit/.test(s) ? 'ml' : /gota|drop|goutte/.test(s) ? 'gotas' : /supos|suppos/.test(s) ? 'sup' : /comprim|tablet|pastill/.test(s) ? 'comp' : '';
  return n ? n + ' ' + u : s;
}
const MEDS = ['paracetamol', 'paracetamole', 'benuron', 'brufen', 'ibuprofeno', 'ibuprofen', 'ibuprofene', 'tylenol', 'dipirona', 'calpol', 'apiretal', 'dalsy', 'doliprane', 'advil', 'nurofen', 'motrin', 'dafalgan', 'efferalgan'];
const close = (a, b, tol) => a != null && b != null && Math.abs(a - b) <= tol;
function same(f, e, g) {
  switch (f) {
    case 'min': case 'lm': case 'rm': return close(g, e, 1.01);
    case 'ml': case 'g': return close(g, e, 2);
    case 'c': return close(g, e, 0.06);
    case 'kg': return close(g, e, 0.051);
    case 'cm': return close(g, e, 0.6);
    case 'wet': case 'dirty': return !!g === !!e;
    case 'med': { const a = norm(g), b = norm(e); if (!a) return false;
      // (the name of another medicine joined to it, "Brufen Ben-u-ron", is a wrong name)
      const flat = x => x.replace(/[- ]/g, ''); if (MEDS.some(m => flat(a).includes(m) && !flat(b).includes(m) && !m.includes(flat(b)))) return false; const w = b.split(' ')[0].replace(/-/g, ''); return a.replace(/[- ]/g, '').includes(w) || b.replace(/[- ]/g, '').includes(a.split(' ')[0].replace(/-/g, '')); }
    case 'food': { const a = norm(g), b = norm(e); return !!a && (a.includes(b.split(' ')[0]) || b.includes(a.split(' ')[0])); }
    case 'dose': return !!g && doseKey(g) === doseKey(e);
    default: return g === e;
  }
}
// The expected moment: the most recent past occurrence of a clock time, "ontem", "há X minutos", or now.
function clockAt(at, h12, yday, now) {
  const [h, m] = at.split(':').map(Number), hs = h12 ? [h % 12, h % 12 + 12] : [h], out = [];
  for (const hh of hs) {
    const d = new Date(now); d.setHours(hh, m, 0, 0); let t = d.getTime();
    if (yday) t -= DAY; else if (t > now + 5 * MIN) t -= DAY; else t = Math.min(t, now); // a few minutes ahead is now
    out.push(t);
  }
  return yday ? out : [Math.max(...out)];
}
function timeOk(e, g, now) {
  const dur = g.end != null && g.end > g.ts + MIN && e.t !== 'woke';
  const T = e.t === 'woke' ? g.end : g.ts;
  if (e.from) {
    // the most recent span that has ended (with "das 12 e 15 à 1 e 45" at 13:00, 00:15 to 01:45)
    const [h, m] = e.to.split(':').map(Number), [h0, m0] = e.from.split(':').map(Number), len = ((h - h0) * 60 + (m - m0) + 1440) % (e.h12 && h <= 12 ? 720 : 1440) * MIN;
    const hs = e.h12 ? [h0 % 12, h0 % 12 + 12] : [h0], spans = [];
    for (const d of [0, 1, 2]) for (const hh of hs) { const x = new Date(now); x.setHours(hh, m0, 0, 0); const a = x.getTime() - d * DAY; if (a + len <= now + 5 * MIN) spans.push([a, a + len]); }
    if (e.yday) { const y = spans.filter(([a]) => a < new Date(new Date(now).setHours(0, 0, 0, 0)).getTime()); return y.some(([a, b]) => close(g.ts, a, MIN) && close(g.end, Math.min(b, now), MIN)); }
    const best = spans.sort((x, y) => y[1] - x[1])[0];
    return !!best && close(g.ts, best[0], MIN) && close(g.end, Math.min(best[1], now), MIN);
  }
  if (e.at) return clockAt(e.at, e.h12, e.yday, now).some(t => close(T, t, MIN) || dur && close(g.end, t, MIN));
  if (e.ago != null) return close(T, now - e.ago * MIN, 2 * MIN) || dur && close(g.end, now - e.ago * MIN, 2 * MIN);
  if (e.yday) return T < now - 3 * 3600e3;
  return close(T, now, 2 * MIN) || dur && close(g.end, now, 2 * MIN) || e.t === 'woke' && close(g.end, now, 2 * MIN);
}
// Values inside the limits the app accepts.
function inLimits(r) {
  const bad = [];
  if (!(r.ts > 0)) bad.push('ts');
  if (r.end != null && r.end < r.ts) bad.push('end<ts');
  if (r.ml != null && !(r.ml > 0 && r.ml <= 500)) bad.push('ml=' + r.ml);
  if (r.c != null && !(r.c >= 34 && r.c <= 43)) bad.push('c=' + r.c);
  if (r.kg != null && !(r.kg >= 1 && r.kg <= 30)) bad.push('kg=' + r.kg);
  if (r.cm != null && !(r.cm >= 30 && r.cm <= 120)) bad.push('cm=' + r.cm);
  if ((r.lm || 0) + (r.rm || 0) > 180) bad.push('min');
  return bad;
}

/* One phrase. plan = { recs, asks: [{ i, f }] } as the app will show it. Returns the counts and what went wrong. */
function avaliar(exp, plan, now, how) {
  how = how || {};
  const got = (plan.recs || []).map(canon), used = new Set(), res = { total: 0, ok: 0, asked: 0, missing: 0, wrong: 0, lost: 0, extra: 0, invented: [], timeBad: 0, typeBad: 0, notes: 0, limits: [], errs: [] };
  const asks = plan.asks || [];
  // records first (same type, then any); a "Não percebi: …" part only for what no record holds
  const isU = k => got[k].t === 'unk';
  // with how.best (a whole conversation, records sorted by time): each expected record with the record of its type
  // that agrees best (time and fields), so two bottles in another order are not compared crosswise
  let preset = null;
  if (how.best) {
    const sc = [];
    exp.forEach((e, a) => got.forEach((g, k) => { if (g.t !== e.t || isU(k)) return; let v = timeOk(e, g, now) ? (plan.recs[k] && plan.recs[k]._hq ? 0.5 : 3) : 0; for (const f of FIELDS) if (e[f] != null && g[f] != null && same(f, e[f], g[f])) v += 1; sc.push([v, a, k]); }));
    // a field the record has and the expected one has not counts against the pair
    for (const x of sc) { const e = exp[x[1]], g = got[x[2]]; for (const f of FIELDS) if (g[f] != null && g[f] !== false && e[f] == null) x[0] -= 1; }
    preset = new Map();
    // per type, the pairing with the best total (not one pair at a time): two nappies are not compared crosswise
    for (const t of new Set(exp.map(e => e.t))) {
      const A = exp.map((e, a) => a).filter(a => exp[a].t === t), K = got.map((g, k) => k).filter(k => got[k].t === t && !isU(k));
      if (!A.length || !K.length) continue;
      const S = new Map(sc.filter(x => exp[x[1]].t === t).map(x => [x[1] + ':' + x[2], x[0]]));
      if (K.length <= 12) {
        const memo = new Map();
        const best = (i, mask) => { if (i === A.length) return [0, []]; const key = i + ':' + mask; if (memo.has(key)) return memo.get(key);
          let r = best(i + 1, mask); r = [r[0] - 1e-3, [-1, ...r[1]]]; // leaving one unpaired costs a little
          K.forEach((k, j) => { if (mask & (1 << j)) return; const v = best(i + 1, mask | (1 << j)), tot = v[0] + S.get(A[i] + ':' + k) + 10; if (tot > r[0]) r = [tot, [k, ...v[1]]]; });
          memo.set(key, r); return r; };
        best(0, 0)[1].forEach((k, i) => { if (k >= 0) { preset.set(A[i], k); used.add(k); } });
      } else {
        sc.filter(x => exp[x[1]].t === t).sort((x, y) => y[0] - x[0] || x[1] - y[1] || x[2] - y[2]).forEach(([, a, k]) => { if (!preset.has(a) && !used.has(k)) { preset.set(a, k); used.add(k); } });
      }
    }
  }
  const pairs = exp.map((e, a) => { if (preset && preset.has(a)) return [e, preset.get(a)]; let j = got.findIndex((g, k) => !used.has(k) && !isU(k) && g.t === e.t); if (j < 0) j = got.findIndex((g, k) => !used.has(k) && !isU(k)); if (j >= 0) used.add(j); return [e, j]; });
  for (const p of pairs) if (p[1] < 0) { const k = got.findIndex((g, k) => !used.has(k) && isU(k)); if (k >= 0) { used.add(k); p[1] = k; } }
  res.unk = got.filter(g => g.t === 'unk').length;
  for (const [e, j] of pairs) {
    const fs = FIELDS.concat(SIDE_MIN).filter(f => e[f] != null && !(f === 'min' && e.from));
    res.total += 2 + fs.length; // type, time, fields
    if (j < 0) { res.lost++; res.missing += 2 + fs.length; res.errs.push(`perdido: ${e.t}`); continue; }
    if (isU(j)) { res.asked += 2 + fs.length; res.unkUsed = (res.unkUsed || 0) + 1; res.errs.push(`não percebido: ${e.t}`); continue; }
    const g = got[j], rec = plan.recs[j];
    if (g.t !== e.t) { res.typeBad++; if (g.t === 'note') res.notes++; res.wrong += 1; res.errs.push(`tipo ${g.t} em vez de ${e.t}`); } else res.ok++;
    // a time the app was unsure about and asks ("A hora 10:37 é de qual registo?"), with the right reading among the answers
    const ids = a => a.ids || [...new Set([a.i, a.j])], whoms = asks.filter(a => a.f === 'whom' && ids(a).includes(j)), alts = whoms.map(w => w.b[ids(w).indexOf(j)]).filter(Boolean);
    // a time shown in yellow with a question ("Hoje mais tarde não pode ser. Foi ontem às 15:00?", "A que horas foi?"):
    // asked, when the right time is among the answers; a phrase that expects it (hq) must have it
    const when = asks.find(a => a.f === 'when' && a.i === j), opt = when && (when.opts || []).some(o => timeOk(e, { ...g, ts: e.t === 'woke' ? g.ts : o[2], end: e.t === 'woke' ? o[2] : g.end != null && g.end > g.ts ? o[2] + (g.end - g.ts) : g.end }, now));
    // a value rebuilt from a garbled one ("120.000 litros" → 120 ml): it must be shown in yellow (hv)
    if (e.hv && !(rec && rec._hv)) { res.wrong++; res.errs.push(`valor de ${e.t} sem destaque`); }
    if (e.hq && !(rec && rec._hq)) { res.timeBad++; res.wrong++; res.errs.push(`hora de ${e.t} sem destaque`); }
    else if (when && (timeOk(e, g, now) || !e.at && e.ago == null && !e.from && !e.yday && /^(then|rel)$/.test(when.why))) res.ok++; // right, or "a seguir" with no time said: proposed and shown in yellow
    else if (when && opt) { if (e.hq) res.ok++; else res.asked++; }
    // shown in yellow with the reason, the time to confirm: not a wrong time (the person sees it is not sure)
    else if (when) { res.asked++; res.hqOff = (res.hqOff || 0) + 1; }
    else if (timeOk(e, g, now)) res.ok++; else if (how.hqOk && rec && rec._hq) { res.asked++; res.hqOff = (res.hqOff || 0) + 1; } else if (alts.some(x => timeOk(e, canon(x), now) || x._hq && /^(then|rel)$/.test(x._hq.why) && !e.at && e.ago == null && !e.from && !e.yday)) res.asked++; else { res.timeBad++; res.wrong++; res.errs.push(`hora de ${e.t}: ${new Date(e.t === 'woke' ? g.end : g.ts).toTimeString().slice(0, 5)}`); }
    for (const f of fs) {
      if (g[f] == null || g[f] === false) { if (asks.some(a => a.i === j && (a.f === f || a.f === 'what' && (f === 'wet' || f === 'dirty') || a.f === 'type'))) res.asked++; else { res.missing++; res.errs.push(`falta ${f} em ${e.t}`); } continue; }
      if (same(f, e[f], g[f])) res.ok++; else { res.wrong++; res.errs.push(`${f} de ${e.t}: ${g[f]} em vez de ${e[f]}`); if (!(rec && rec._hv && rec._hv.f !== 'dup') && !asks.some(a => a.i === j && a.f === f)) { res.valBad = (res.valBad || 0) + 1; res.errs.push(`valor sem destaque: ${f} de ${e.t}`); } }
    }
    // nothing that was not said
    // in a whole conversation (how.best), a value said for another action (of any kind) is a value swapped, not
    // invented: it was said, but it is on the wrong record (counted with the swapped values, unless shown in yellow)
    if (g.t === e.t) for (const f of FIELDS) if (g[f] != null && g[f] !== false && e[f] == null && !(f === 'min' && (e.from || e.t === 'sleep' && false))) {
      if (how.best && exp.some(o => o !== e && o[f] != null && same(f, o[f], g[f]))) { res.moved = (res.moved || 0) + 1; res.errs.push(`${f} de outra ação em ${e.t}: ${g[f]}`); if (!(rec && rec._hv && rec._hv.f !== 'dup')) res.valBad = (res.valBad || 0) + 1; }
      else res.invented.push(`${e.t}.${f}=${g[f]}`);
    }
    res.limits.push(...inLimits(rec));
  }
  // with how.hqOk (a long text): one more of the same kind shown in yellow as "may be the same one" is not a record too many
  res.dupSpare = got.filter((g, k) => !used.has(k) && g.t !== 'unk' && how.hqOk && plan.recs[k] && plan.recs[k]._hv && plan.recs[k]._hv.f === 'dup').length;
  // and one more shown with its time in yellow: counted apart (highlighted, the person sees it is not sure)
  res.extraHl = got.filter((g, k) => !used.has(k) && g.t !== 'unk' && how.hqOk && plan.recs[k] && !(plan.recs[k]._hv && plan.recs[k]._hv.f === 'dup') && (plan.recs[k]._hq || plan.recs[k]._hv)).length;
  res.dupSpare += res.extraHl;
  res.extra = got.filter((g, k) => !used.has(k) && g.t !== 'unk').length - res.dupSpare; res.unkSpare = got.filter((g, k) => !used.has(k) && g.t === 'unk').length; if (res.extra > 0) res.errs.push(`${res.extra} registo(s) a mais`);
  // with how.order (two actions said in the order they happened, each with its time): the second shown before the
  // first, with neither time in yellow, is a wrong time ("38,5 às 8 e 37,9 às 11" said at 20:30 is not 20:00 and 11:00)
  if (how.order) for (let a = 1; a < pairs.length; a++) {
    const [e0, j0] = pairs[a - 1], [e1, j1] = pairs[a];
    if (!e0.at || !e1.at || j0 < 0 || j1 < 0 || isU(j0) || isU(j1)) continue;
    const r0 = plan.recs[j0], r1 = plan.recs[j1];
    if (r1.ts < r0.ts && !r0._hq && !r1._hq) { res.timeBad++; res.wrong++; res.errs.push(`horas de ${e0.t} e ${e1.t} em ordem inversa sem destaque`); }
  }
  res.confWrong = res.wrong - res.notes > 0; // a wrong value shown as certain (a note means "not understood")
  res.hl = (plan.recs || []).filter(r => r._hq && !r._unk).length;
  res.perfect = res.ok === res.total && !res.extra && !res.invented.length && !res.unkSpare && !res.timeBad;
  return res;
}
module.exports = { avaliar, canon, clockAt, doseKey, norm };
