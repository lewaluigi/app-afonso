'use strict';
// ---------- several hypotheses of the recogniser (n-best) ----------
// Android can give up to 5 readings of the same words, with a confidence for each. Each one is scored: words of the
// app's lexicon, whole records found, values within their limits, parts not understood and the engine's confidence.
// The best one is used; where a close second reading says other words, those words are underlined on the
// confirmation and a tap shows the other readings. The diagnosis keeps the readings of the last sessions.
// In the test version and, since version 95, in the live one too.
const NB_LIVE = true;
const NB_ON = () => NB_LIVE || typeof TEST_ONLY === 'function' && TEST_ONLY();
const NB_MAX = 5;
// values said by a parent, never outside these (ml, minutes, °C, kg, cm, dose)
const NB_LIM = { ml: [5, 400], dur: [1, 240], c: [34, 42.5], kg: [0.5, 30], cm: [30, 130], dose: [0.1, 60] };
const nbWords = t => String(t || '').trim().split(/\s+/).filter(Boolean);
const nbKey = w => (typeof lgNorm === 'function' ? lgNorm(w) : String(w).toLowerCase()).replace(/[^a-z0-9]/g, '');
const NB_CLOCK = /(?:^|\s)(às|as|pelas|à|at|by|around|a las|las|sobre|hacia|vers)\s+(\d{1,3})(?:[:h](\d{1,2}))?(?=\s|$)/g;
// a word the app knows exactly (no near spellings: those are what tells a reading from a worse one)
const NB_KN = new Map();
function nbKnown(L) {
  if (!L || typeof lgVoc !== 'function') return () => true;
  const ck = (typeof lgLc === 'function' ? lgLc(L) : 'pt') + (typeof vozLexicon === 'function' ? vozLexicon().words.length : 0); if (NB_KN.has(ck)) return NB_KN.get(ck);
  const V = lgVoc(L), lc = typeof lgLc === 'function' ? lgLc(L) : 'pt', N = typeof NLU_NUM === 'object' && NLU_NUM[lc] ? NLU_NUM[lc].w : null;
  const W = typeof nluVocab === 'function' ? nluVocab().words : null, X = typeof vozLexicon === 'function' ? new Set(vozLexicon().words.map(nbKey)) : null;
  const f = w => /\d/.test(w) || V.all.has(w) || !!(N && N[w] != null) || !!(W && W.has(w)) || !!(X && X.has(w)) || !!(typeof lgKindW === 'function' && lgKindW(L, w));
  NB_KN.set(ck, f); return f;
}
// one reading: higher is better
const NB_MEMO = new Map(); // the same reading comes again and again while the person speaks
function nbScore(text, conf, now) {
  const k = [typeof LANG === 'string' ? LANG : '', typeof frModel === 'function' && frModel() ? 1 : 0, conf, Math.floor((now || Date.now()) / 6e4), text].join('|'); let v = NB_MEMO.get(k);
  if (!v) { v = nbScore0(text, conf, now); if (NB_MEMO.size > 80) NB_MEMO.clear(); NB_MEMO.set(k, v); } return { ...v };
}
function nbScore0(text, conf, now) {
  const L = typeof lgL === 'function' ? lgL() : null, ws = nbWords(text).map(nbKey).filter(Boolean);
  if (!ws.length) return { s: -99, near: -99, good: 0, unk: 0, bad: 0, known: 0, conf };
  const kn = nbKnown(L), miss = ws.filter(w => !kn(w)).length, known = 1 - miss / ws.length;
  let recs = []; try { recs = typeof ledgerParse === 'function' ? ledgerParse(text, now || Date.now()) : []; } catch (e) { recs = []; }
  const good = recs.filter(r => !r._unk).length, unk = recs.filter(r => r._unk).length;
  let bad = 0; for (const r of recs) for (const k in NB_LIM) if (typeof r[k] === 'number' && (r[k] < NB_LIM[k][0] || r[k] > NB_LIM[k][1])) bad++;
  // a clock time that is not one ("pelas 60", "às 110"), in any of the app's languages
  for (const m of String(text).toLowerCase().matchAll(NB_CLOCK)) if (+m[2] > 24 || m[3] != null && +m[3] > 59) bad++;
  const hq = recs.filter(r => r._hq).length;
  const c = typeof conf === 'number' && conf >= 0 ? conf : null;
  // how likely the words are in what parents say (frases.js), when the model of the language is there
  const lm = typeof frScore === 'function' ? frScore(text).avg : 0;
  // near: the score without that model, to tell which readings are close. The model only chooses: it is loaded a moment
  // after the page, and what is offered to the person cannot depend on that.
  const near = 2 * good - 3 * unk - 3 * bad - 1.2 * miss - 0.5 * hq + 2 * known + (c == null ? 0 : 1.5 * c), s = near + (lm ? 1.2 * Math.max(-5, lm) + 3 : 0);
  return { s: Math.round(s * 100) / 100, near, good, unk, bad, known: Math.round(known * 100) / 100, conf: c };
}
// how many words apart two readings are
const NB_NEAR = 1;
function nbFar(a, b) { const d = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; }
// The words of b that are not in a, as ranges of a's words: [{ at, len, alt }]
function nbDiff(a, b) {
  const A = nbWords(a), B = nbWords(b), x = A.map(nbKey), y = B.map(nbKey), n = x.length, m = y.length;
  const T = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = x[i] === y[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const out = []; let i = 0, j = 0, s = null;
  const close = () => { if (s && (i > s.i || j > s.j)) out.push({ at: s.i, len: i - s.i, alt: B.slice(s.j, j).join(' ') }); s = null; };
  while (i < n || j < m) {
    if (i < n && j < m && x[i] === y[j]) { close(); i++; j++; continue; }
    if (!s) s = { i, j };
    if (j < m && (i >= n || T[i][j + 1] >= T[i + 1][j])) j++; else i++;
  }
  close();
  // a word added or dropped at the very same place is shown on the word next to it
  return out.map(d => d.len ? d : d.at < n ? { at: d.at, len: 1, alt: (d.alt + ' ' + A[d.at]).trim() } : { at: Math.max(0, n - 1), len: 1, alt: (A[n - 1] + ' ' + d.alt).trim() }).filter(d => d.alt !== A.slice(d.at, d.at + d.len).join(' '));
}
// How much of what this app writes down a reading holds: each record and each of its details (side, amount, length, dose...) is one piece.
function nbPieces(text, now) {
  let R = []; try { const P = typeof lgPlan === 'function' ? (() => { const c = lgCtx, d = lgDraft; try { lgCtx = { text }; return lgPlan(text, now || Date.now()); } finally { lgCtx = c; lgDraft = d; } })() : null; R = P ? P.recs : ledgerParse(text, now || Date.now()); } catch (e) { return 0; }
  let n = 0; for (const r of R) { if (r._unk || r.k === 'note') continue; n += 1 + ['ml', 'c', 'kg', 'cm', 'dose', 'food', 'name', 'poo', 'pee', 's0'].filter(f => r[f]).length + (r.end > r.ts ? 1 : 0); } return n;
}
// The offline recogniser listens twice: freely and with the sentences of the records (vozgram.js, marked f). That second reading knows nothing else, so it is only
// kept when it covers most of what was heard and holds more pieces; its numbers that the free one heard otherwise stay one tap away. A danger heard by either of
// them is never left out.
const nbAlarm = t => { try { return typeof nluParse === 'function' && nluParse(t, null, { vocab: {} }).intent === 'alarm' || typeof toxFind === 'function' && !!toxFind(t) || typeof hurtFind === 'function' && !!hurtFind(t); } catch (e) { return false; } };
function nbTwice(alts, now) {
  const A = nbPick(alts.filter(a => !a.f), now), F = nbPick(alts.filter(a => a.f).map(({ f, ...a }) => a), now); if (!A || !F) return A;
  const a = nbAlarm(A.text), f = nbAlarm(F.text); if (a !== f) return a ? A : F;
  { const w = new Set(nbWords(A.text).map(nbKey)), W = nbWords(F.text).map(nbKey); if (W.length < 3 && !W.some(x => w.has(x))) return A; } // (one or two words that the free reading did not hear: "vitamina" out of a noise)
  if (nbWords(F.text).length < .5 * nbWords(A.text).length || nbPieces(F.text, now) <= nbPieces(A.text, now)) return A;
  const num = x => /\d/.test(typeof vozFix === 'function' ? vozFix(x, typeof LANG === 'string' ? LANG : 'pt') : x), D = nbDiff(F.text, A.text).filter(d => num(d.alt) && d.alt.split(' ').length < 5).map(d => ({ at: d.at, len: d.len, words: nbWords(F.text).slice(d.at, d.at + d.len).join(' '), opts: [d.alt] }));
  // the numbers only this second reading heard: the record that takes one says so (nbHours)
  const ns = x => new Set((lgNorm(typeof vozFix === 'function' ? vozFix(x, typeof LANG === 'string' ? LANG : 'pt') : x).match(/\d+(?:p\d+)?/g) || []).map(lgNum)), na = ns(A.text), un = [...ns(F.text)].filter(n => !na.has(n));
  return { ...F, un, diffs: F.diffs.concat(D.filter(d => !F.diffs.some(x => x.at === d.at))).slice(0, 8), twice: 1 };
}
// alts: [{ text, conf }] in the engine's order. The engine's own order counts a little.
function nbPick(alts, now) {
  if ((alts || []).some(a => a && a.f)) { const r = nbTwice(alts.filter(a => a && String(a.text || '').trim()), now); return r && { ...r, off: 1 }; }
  const L = (alts || []).filter(a => a && String(a.text || '').trim()).slice(0, NB_MAX);
  if (L.length < 2) return L.length ? { text: L[0].text, i: 0, alts: L.map(a => ({ ...a, s: null })), diffs: [] } : null;
  const sc = L.map((a, k) => { const r = nbScore(a.text, a.conf, now); return { text: a.text, conf: a.conf, ...r, s: Math.round((r.s - 0.3 * k) * 100) / 100, near: r.near - 0.3 * k }; });
  // the readings of one engine go wrong in different places: the one closest to all the others is the likeliest to be right
  // (minimum Bayes risk). Portuguese for now, with three readings or more.
  if (L.length > 2 && (typeof lgLc !== 'function' || typeof lgL !== 'function' || lgLc(lgL()) === 'pt')) {
    const W = L.map(a => nbWords(a.text).map(nbKey)); sc.forEach((a, k) => { let d = 0; W.forEach((w, j) => { if (j !== k) d += nbFar(W[k], w); }); const c = NB_NEAR * d / (L.length - 1); a.s = Math.round((a.s - c) * 100) / 100; });
  }
  let b = 0; sc.forEach((a, k) => { if (a.s > sc[b].s) b = k; });
  const best = sc[b], diffs = [];
  // close readings (within 1.5 points): their different words become choices on the confirmation
  for (const [k, a] of sc.entries()) {
    if (k === b || a.near < best.near - 1.5) continue;
    for (const d of nbDiff(best.text, a.text)) {
      const o = diffs.find(x => x.at === d.at && x.len === d.len);
      if (o) { if (!o.opts.includes(d.alt)) o.opts.push(d.alt); } else diffs.push({ at: d.at, len: d.len, words: nbWords(best.text).slice(d.at, d.at + d.len).join(' '), opts: [d.alt] });
    }
  }
  return nbMix({ text: best.text, i: b, alts: sc, diffs: diffs.filter(d => d.opts.length).slice(0, 8) }, now);
}
// No reading may be right from end to end: the best one can have a word that does not exist where another one heard it
// well («deu biberam de 120» and «deu biberão de 20»). European and Brazilian Portuguese for now. Only a word that nobody
// knows is changed, never a number, never one real word for another, and what was heard stays one tap away.
// What most of the readings say at each place (more than half of them, and three readings or more): a slip of the chosen
// one where all the others agree goes, a number too. Returns { text, mixed }.
// Never a word of a record, a side or a number left out because the others did not hear it, and when the engine is sure of
// this reading (0.8 or more) its numbers stay: what the others say is shown on them. Returns doubt too.
function nbVote(text, others, conf) {
  const Lg = typeof lgL === 'function' ? lgL() : null, NW = Lg && typeof NLU_NUM === 'object' && NLU_NUM[lgLc(Lg)] ? NLU_NUM[lgLc(Lg)].w : {}, isN = k => /\d/.test(k) || NW[k] != null, sure = conf >= 0.8, doubt = [];
  const counts = k => isN(k) || !!(Lg && (lgKindW(Lg, k) || Lg.left && Lg.left.test(k) || Lg.right && Lg.right.test(k)));
  const A = nbWords(text), x = A.map(nbKey), n = others.length + 1, at = x.map(() => new Map()), before = Array.from({ length: x.length + 1 }, () => new Map());
  const add = (m, k, w) => { const o = m.get(k); o ? o.c++ : m.set(k, { c: 1, w }); };
  if (n < 3) return { text, mixed: [], doubt };
  for (const t of others) {
    const B = nbWords(t), y = B.map(nbKey), T = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
    for (let i = x.length; i >= 0; i--) for (let j = y.length; j >= 0; j--) T[i][j] = i === x.length ? y.length - j : j === y.length ? x.length - i : Math.min(T[i + 1][j + 1] + (x[i] === y[j] ? 0 : 1), T[i + 1][j] + 1, T[i][j + 1] + 1);
    let i = 0, j = 0, ins = []; const flush = () => { if (ins.length) add(before[i], ins.map(nbKey).join(' '), ins.join(' ')); ins = []; };
    while (i < x.length || j < y.length) {
      if (i < x.length && j < y.length && T[i][j] === T[i + 1][j + 1] + (x[i] === y[j] ? 0 : 1)) { flush(); add(at[i], y[j], B[j]); i++; j++; }
      else if (i < x.length && T[i][j] === T[i + 1][j] + 1) { flush(); add(at[i], '', ''); i++; } else ins.push(B[j++]);
    }
    flush();
  }
  const out = [], mixed = [], top = m => [...m].sort((a, b) => b[1].c - a[1].c)[0];
  // what most did not hear, one word after another: if one of them is of a record, the whole run stays
  const lost = x.map((k, i) => { const v = top(at[i]); return !!v && v[0] === '' && v[1].c > n / 2; }), keep = new Set();
  for (let i = 0; i < x.length; i++) if (lost[i]) { let j = i; while (j < x.length && lost[j]) j++; if (x.slice(i, j).some(counts)) for (let k = i; k < j; k++) keep.add(k); i = j; }
  for (let i = 0; i <= x.length; i++) {
    const b = top(before[i]); if (b && b[1].c > n / 2 && !(sure && b[0].split(' ').some(isN))) { out.push(b[1].w); mixed.push({ was: '', to: b[1].w }); }
    if (i === x.length) break; const v = top(at[i]), sw = v && v[0] !== x[i] && v[1].c > n / 2;
    if (sw && (keep.has(i) || sure && isN(x[i]) && v[0] !== x[i])) { doubt.push({ was: A[i], to: v[1].w }); out.push(A[i]); }
    else if (sw) { if (v[1].w) { out.push(v[1].w); mixed.push({ was: A[i], to: v[1].w }); } } else out.push(A[i]);
  }
  return { text: out.join(' '), mixed, doubt };
}
function nbMix(p, now) {
  const L = typeof lgL === 'function' ? lgL() : null; if (!p || p.alts.length < 2 || (typeof lgLc === 'function' ? lgLc(L) : 'pt') !== 'pt') return p;
  const kn = nbKnown(L), un = t => nbWords(t).map(nbKey).filter(w => w && !kn(w)).length, conf = p.alts[p.i].conf;
  const V = nbVote(p.text, p.alts.filter((_, k) => k !== p.i).map(a => a.text), conf); let text = V.text, cur = nbScore(text, conf, now); const mixed = V.mixed;
  { const o = nbScore(p.text, conf, now); if (text !== p.text && (cur.bad > o.bad || cur.unk > o.unk)) { text = p.text; cur = o; mixed.length = 0; } } // never into something that makes less sense
  // the numbers and the words of records the others did not agree with: shown on the confirmation
  const seen = (t, ds) => { const W = nbWords(t); for (const q of V.doubt) { const i = W.findIndex((w, k) => nbKey(w) === nbKey(q.was) && !ds.some(d => k >= d.at && k < d.at + d.len)); if (i >= 0) ds.push({ at: i, len: 1, words: W[i], opts: [q.to || ''] }); } return ds.filter(d => d.opts.some(o => o)).sort((a, b) => a.at - b.at).slice(0, 8); };
  if (V.doubt.length) p = { ...p, diffs: seen(p.text, p.diffs.slice()) };
  if (text === p.text && !un(text)) return p;
  for (let round = 0; round < 6 && un(text); round++) {
    let best = null; const W = nbWords(text);
    for (const [k, a] of p.alts.entries()) { if (k === p.i) continue;
      for (const d of nbDiff(text, a.text)) {
        const was = W.slice(d.at, d.at + d.len).join(' '); if (/\d/.test(was + d.alt) || !un(was) || un(d.alt) || d.len > 3 || nbWords(d.alt).length > 3) continue;
        const t = [...W.slice(0, d.at), d.alt, ...W.slice(d.at + d.len)].join(' '), r = nbScore(t, conf, now);
        if (r.unk > cur.unk || r.bad > cur.bad || r.good < cur.good || r.s <= cur.s) continue;
        if (!best || r.s > best.r.s) best = { t, r, was, d };
      } }
    if (!best) break; text = best.t; cur = best.r; mixed.push({ was: best.was, to: best.d.alt });
  }
  if (text === p.text) return p;
  // the places move when words change: found again in the new text
  const W = nbWords(text), at = ws => { const n = nbWords(ws).length; for (let i = 0; i + n <= W.length; i++) if (W.slice(i, i + n).join(' ') === ws) return i; return -1; };
  const diffs = mixed.filter(m => m.was).map(m => ({ at: at(m.to), len: nbWords(m.to).length, words: m.to, opts: [m.was] })).concat(p.diffs.filter(d => !mixed.some(m => m.was && m.was.includes(d.words) || d.words.includes(m.was))).map(d => ({ ...d, at: at(d.words) }))).filter(d => d.at >= 0).sort((a, b) => a.at - b.at);
  return { ...p, text, mixed, diffs: diffs.slice(0, 8) };
}
// The readings of the recording in progress: the chosen text of each session and its doubtful words.
const NB_CLOSE = 1.5; let nbSess = [];
function nbReset() { nbSess = []; }
function nbNote(p, final) {
  if (!p) return;
  if (final) {
    // the other readings: the ones as likely as this one, and the rest (far), that only count for the hour of a medicine
    const o = [...new Set(p.alts.map(a => a.text))].filter(t => t !== p.text), close = t => p.alts.some((a, k) => a.text === t && (k === p.i || a.near == null || a.near >= p.alts[p.i].near - NB_CLOSE));
    nbSess.push({ text: p.text, diffs: p.diffs, alts: o.filter(close), far: o.filter(t => !close(t)), ...(p.un && p.un.length ? { un: p.un } : {}), ...(p.off || LS.get('micEngine', {}).engine === 'vosk' ? { off: 1 } : {}) });
    const log = LS.get('nbLog', []); log.push({ t: Date.now(), i: p.i, alts: p.alts.map(a => ({ text: a.text, s: a.s, conf: a.conf })) }); LS.set('nbLog', log.slice(-12));
  }
}
// For the confirmation: the doubtful words of the whole text, in order, as [{ words, opts }]
const nbDoubts = () => nbSess.flatMap(s => s.diffs.map(d => ({ words: d.words, opts: d.opts })));
// ---- the hour of a record, when what was heard is in doubt (T-106h) ----
// The rules read one text and never knew that the other readings said another hour, or that the words of the hour were
// cut short. The record stays as it was read; only its hour goes to yellow, with the question ("Não percebi bem a hora").
// 1. Another reading of the same recording gives the same record another hour, or an hour when this one gives none (or none);
//    or hears a medicine where this one only has a note.
// 2. The words of the hour do not make one: "às novamente", "às 2 mil e 39", "às 2 primeiras", "às" and nothing more; an hour
//    that belongs to no record ("com morango · foi ontem"); a length of time that no record took ("há" was lost).
// 3. A note with an hour, made only of words nobody says to this app ("vitória de banho às 2"), so its hour is no better than them.
// The one function that the app (lgFlow) and the measures (tests/voz) use.
const nbReadings = () => nbSess.map(s => ({ text: s.text, alts: s.alts || [], far: s.far || [], ...(s.un ? { un: s.un } : {}), ...(s.off ? { off: 1 } : {}) }));
const NB_LM = -5; // below this, the words are not the ones of who talks about a baby (docs/relatorios/h-horas-duvidosas.md)
const NB_CUE = { pt: /^(as|pelas)$/, en: /^at$/, es: /^las$/, fr: /^vers$/ };
const nbHourOf = r => r._upd ? r.end : r.ts, nbSame = (a, b) => Math.abs(a - b) <= 6e4;
function nbHourDiff(s, now, ctx) {
  const fix = t => typeof lrnApply === 'function' ? lrnApply(t).text : t; // (the model of phrases never changes a record or its hour, and is slow)
  const memo = new Map(), read = t => { let k = t; try { k = fix(t); if (!memo.has(k)) memo.set(k, ledgerParse(k, now, ctx).filter(r => !r._unk)); } catch (e) { memo.set(k, []); } return memo.get(k); };
  const base = read(s.text), out = []; if (!base.length) return out;
  const A = s.alts.map(read), F = base.some(r => r.k === 'med') && s.far ? s.far.map(read) : [], nth = {};
  for (const r of base) {
    const k = lgKind(r), n = nth[k] = (nth[k] == null ? -1 : nth[k]) + 1, at = nbHourOf(r);
    for (const R of k === 'med' ? A.concat(F) : A) {
      const same = R.filter(x => lgKind(x) === k), one = same.find(x => nbSame(nbHourOf(x), at)) || same[n] || same[0];
      const T = one ? [one] : R.filter(x => x._t); // without the record itself, the hours that reading heard
      // where this one has a note, another reading heard a medicine (or something else the app knows, at that hour)
      const other = k === 'note' && r._t && (R.some(x => x.k === 'med') && !base.some(x => x.k === 'med') || !one && R.some(x => x._t && x.k !== 'note' && nbSame(nbHourOf(x), at)));
      if (other || T.length && !T.some(x => nbSame(nbHourOf(x), at))) { out.push({ k, at }); break; }
    }
  }
  return out;
}
// the words of one clause: do they hold an hour that is not one?
function nbCutHour(W, L, lc) {
  const cue = NB_CUE[lc] || NB_CUE.pt, kn = nbKnown(L), F = W.map(w => lgNorm(w).replace(/^[^a-z0-9]+|[^a-z0-9-]+$/g, ''));
  return F.some((w, i) => {
    if (!cue.test(w) || lc === 'es' && F[i - 1] !== 'a') return false;
    const x = F[i + 1], y = F[i + 2]; if (lc === 'pt' && x && /^[a-z]{3,}s$/.test(x) && !/^(?:duas|tres|seis|meias)$/.test(x) && (W[i].toLowerCase() === 'as' || w === 'pelas' || /^(?:ir|ido|foi|fui|fomos|vou|vai|dar|deu|dei)$/.test(F[i - 1] || ''))) return false; /* "as pernas", "pelas costas", "ido às galinhas": of things, and not of hours */ if (!x) return i === F.length - 1 && F.length > 1;
    if (/^\d+$/.test(x)) return +x > 24 && !y || /^(mil|thousand|mille)$/.test(y || '') || /[a-z]s$/.test(y || '') && +x <= 24 && !kn(y) && !LG_TW.test(y); // a number of things, not of hours
    return (lc === 'pt' || lc === 'es') && F[i - 1] !== 'ate' && (!kn(x) || /mente$/.test(x)) && !LG_TW.test(x);
  });
}
// Nothing found in the reading chosen, but another reading of the same recording has a record (or, however unlikely, a medicine): it was not just conversation. What was
// heard is shown to be put right ("Não percebi: …"), instead of a short notice that goes away with the words. No record is made.
function nbNothing(plan, now, how) {
  const t = String(plan.text || '').trim(), rec = (x, k) => { try { return ledgerParse(typeof lrnApply === 'function' ? lrnApply(x).text : x, now).some(r => !r._unk && (!k || r.k === k)); } catch (e) { return false; } };
  if (!t || !how.sess || !how.sess.length) return plan;
  if (how.sess.some(s => s.alts.some(x => rec(x)) || (s.far || []).some(x => rec(x, 'med')))) plan.recs.push({ k: 'note', ts: now, text: t.slice(0, 300), _unk: 1, _cs: [] });
  return plan;
}
function nbHours(plan, now, how) {
  how = how || {}; if (!plan || !plan.recs || !NB_ON()) return plan;
  if (!plan.recs.length) return nbNothing(plan, now, how);
  // heard without internet, which hears worse: a medicine or a temperature is never shown as certain ("trinta e sete e três" came out as "trinta e sete")
  if ((how.sess || []).some(s => s.off)) for (const r of plan.recs) if ((r.k === 'med' || r.k === 'temp') && !r._unk && !r._hv) r._hv = { f: 'off' };
  { const un = new Set((how.sess || []).flatMap(s => s.un || [])); if (un.size) for (const r of plan.recs) { if (r._unk || r._hv) continue; const V = [r.ml, r.lm, r.rm, r.end > r.ts ? Math.round((r.end - r.ts) / 6e4) : null, r.c, r.kg, r.cm]; if (V.some(v => v && un.has(v)) || r.k === 'med' && r.dose && un.has(parseFloat(String(r.dose).replace(',', '.')))) r._hv = { f: 'num' }; } }
  const R = plan.recs, L = lgL(), lc = lgLc(L), C = R.words || [], hit = new Set(), real = r => r && !r._unk;
  const ctx = how.talk || how.sleep ? { ...(how.talk ? { talk: true } : {}), ...(how.sleep ? { sleep: how.sleep } : {}) } : undefined;
  const D = (how.sess || []).filter(s => s.alts.length + (s.far || []).length).flatMap(s => nbHourDiff(s, now, ctx));
  const words = r => (r._cs || []).flatMap(c => C[c] || []);
  // the record a loose hour could be of: the one before without an hour of its own, or the one after
  const by = c => { const P = R.filter(r => real(r) && !r._t && (r._cs || []).some(q => q === c - 1)), N = R.filter(r => real(r) && !r._t && (r._cs || []).some(q => q === c + 1)); return P.length ? P : N; };
  R.forEach(r => {
    if (!real(r)) { if (r._t) (r._cs || []).slice(0, 1).flatMap(by).forEach(x => hit.add(x)); return; }
    if (D.some(d => d.k === lgKind(r) && nbSame(d.at, nbHourOf(r)))) hit.add(r);
    const W = words(r); if (!W.length) return;
    if (!R._pi && !r._t && !(r.end > r.ts) && !r.dur && /(^| )\d+ (min\w*|horas?|hours?|heures?)( |$)/.test(lgNorm(W.join(' ')))) hit.add(r);
    if (r.k === 'note' && r._t && typeof frScore === 'function' && frModel() && frScore(W.join(' ')).avg < NB_LM) hit.add(r);
  });
  C.forEach((W, c) => { if (!W || !nbCutHour(W, L, lc)) return; const own = R.filter(r => real(r) && (r._cs || []).includes(c)); own.concat(own.some(r => r.k !== 'note') ? [] : by(c)).forEach(r => hit.add(r)); });
  // who took the hour of the one before takes its doubt too ("às nove mamou e fez cocó")
  R.forEach((r, i) => { if (real(r) && r._lead && r._t) for (let k = i - 1; k >= 0; k--) if (real(R[k])) { if (hit.has(R[k]) && nbSame(nbHourOf(R[k]), nbHourOf(r))) hit.add(r); break; } });
  const add = []; R.forEach((r, i) => { if (!hit.has(r) || r._hq && !(r.k === 'med' && r._hq.why === 'which')) return; /* (the hour of a medicine is asked itself, and not only whose it is) */ r._hq = { why: 'noise', nb: 1 }; add.push({ i, f: 'when', why: 'noise', opts: lgWhenOpts(r, now) }); });
  if (add.length && (typeof ASK_ON !== 'function' || ASK_ON())) { const w = plan.asks.filter(a => a.f === 'when'); plan.asks = w.concat(add).sort((a, b) => a.i - b.i).concat(plan.asks.filter(a => a.f !== 'when')); }
  return plan;
}
// On the confirmation, the words of the transcription that have other readings are underlined (lgHeard).
// toks: the transcription split into words and spaces; returns, for each word, the doubt it belongs to (or -1).
function nbMark(toks, doubts) {
  const mark = new Array(toks.length).fill(-1); if (!doubts || !doubts.length) return mark;
  let p = 0;
  doubts.forEach((d, k) => {
    const ws = nbWords(d.words).map(nbKey); if (!ws.length) return;
    for (let j = p; j < toks.length; j += 1) {
      if (j % 2) continue;
      let ok = true, q = j;
      for (const w of ws) { while (q < toks.length && (q % 2 || !nbKey(toks[q]))) q++; if (q >= toks.length || nbKey(toks[q]) !== w) { ok = false; break; } q++; }
      if (ok) { for (let z = j; z < q; z++) if (!(z % 2)) mark[z] = k; p = q; break; }
    }
  });
  return mark;
}
// The diagnosis: the readings of the last sessions and the one used
function nbDiagRows() {
  const log = LS.get('nbLog', []); if (!log.length) return [];
  return [[tr('Hipóteses do reconhecimento'), tx('{a} sessões com várias hipóteses', { a: log.length })],
    ...log.slice(-5).reverse().map(x => [hm(x.t), x.alts.map((a, k) => (k === x.i ? '✓ ' : '') + a.text + (a.s != null ? ` (${a.s})` : '')).join(' | '), true])];
}
if (typeof EXTRA_ACTIONS === 'object') Object.assign(EXTRA_ACTIONS, {
  // a tap on an underlined word: the other readings, chosen with one tap
  nbalt(d) {
    const k = +d.v, D = lgCtx && lgCtx.nb && lgCtx.nb[k]; if (!D) return;
    const pop = document.createElement('div'); pop.className = 'nbpop'; pop.setAttribute('role', 'dialog');
    pop.innerHTML = `<p class="mute" style="margin:0 0 .4rem">${esc(tr('Também pode ter sido:'))}</p>` + D.opts.map((o, j) => `<button class="btn sm" data-a="nbuse" data-v="${k}:${j}" data-notr>${esc(o)}</button>`).join(' ') + ` <button class="btn sm" data-a="nbclose">${esc(tr('Fica assim'))}</button>`;
    const old = $('.nbpop'); if (old) old.remove();
    const at = $('#sheet .lghd'); if (at) at.after(pop);
  },
  nbclose() { const o = $('.nbpop'); if (o) o.remove(); },
  nbuse(d) {
    const [k, j] = String(d.v).split(':').map(Number), D = lgCtx && lgCtx.nb && lgCtx.nb[k]; if (!D) return;
    const el = $('#lgtext'); if (!el) return;
    const toks = el.value.split(/(\s+)/), mark = nbMark(toks, lgCtx.nb), first = mark.indexOf(k), last = mark.lastIndexOf(k);
    if (first < 0) return;
    const was = D.words, now = D.opts[j];
    toks.splice(first, last - first + 1, now); el.value = toks.join('');
    D.opts[j] = was; D.words = now; // the reading left out stays a choice
    lgReread();
  }
});
if (typeof module === 'object' && module.exports) module.exports = { nbScore, nbDiff, nbPick, nbMark, NB_LIM };
