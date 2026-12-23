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
function nbScore(text, conf, now) {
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
// alts: [{ text, conf }] in the engine's order. The engine's own order counts a little.
function nbPick(alts, now) {
  const L = (alts || []).filter(a => a && String(a.text || '').trim()).slice(0, NB_MAX);
  if (L.length < 2) return L.length ? { text: L[0].text, i: 0, alts: L.map(a => ({ ...a, s: null })), diffs: [] } : null;
  const sc = L.map((a, k) => { const r = nbScore(a.text, a.conf, now); return { text: a.text, conf: a.conf, ...r, s: Math.round((r.s - 0.3 * k) * 100) / 100, near: r.near - 0.3 * k }; });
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
  return { text: best.text, i: b, alts: sc, diffs: diffs.filter(d => d.opts.length).slice(0, 8) };
}
// The readings of the recording in progress: the chosen text of each session and its doubtful words.
let nbSess = [];
function nbReset() { nbSess = []; }
function nbNote(p, final) {
  if (!p) return;
  if (final) {
    nbSess.push({ text: p.text, diffs: p.diffs });
    const log = LS.get('nbLog', []); log.push({ t: Date.now(), i: p.i, alts: p.alts.map(a => ({ text: a.text, s: a.s, conf: a.conf })) }); LS.set('nbLog', log.slice(-12));
  }
}
// For the confirmation: the doubtful words of the whole text, in order, as [{ words, opts }]
const nbDoubts = () => nbSess.flatMap(s => s.diffs.map(d => ({ words: d.words, opts: d.opts })));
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
