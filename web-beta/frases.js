'use strict';
// ---------- a model of baby-log phrases (n-grams), on the phone ----------
// Built when the site is built (tools/modelo-frases.js) from the phrase generator of the tests, one per language,
// under 1 MB each, in frases/<language>.js, loaded only for the app's language. It says how likely a sequence of words is in what parents say about a baby,
// which is used to:
//  - choose between the readings of the recogniser (hipoteses.js);
//  - repair words broken, glued or misheard by their sound, from the words around them ("bp de 120 ml de leite"
//    → "bebeu 120 ml de leite"), with a matching of sounds of each language (reduced vowels, s/x/ch, lh/li,
//    nh/ni, b/v, silent consonants);
//  - the family's words (medicines, foods, notes) are added on the phone (lexico.js).
// Only in the test version for now (NB_ON, hipoteses.js).
const FR = { m: {}, fam: null };
var FR_DATA = typeof FR_DATA === 'object' ? FR_DATA : (typeof self === 'object' && self.FR_DATA) || (typeof global === 'object' && global.FR_DATA) || undefined;
// words as the model sees them: lower case, no accents, numbers apart from letters and as classes (#3r: 3 digits, round)
const frFlat = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const frNum = n => '#' + Math.min(n.replace(/^0+(?=\d)/, '').length, 4) + (n.length > 1 && /0$/.test(n) ? 'r' : '');
function frTok(text) {
  return frFlat(text).replace(/(\d)([a-z])/g, '$1 $2').replace(/([a-z])(\d)/g, '$1 $2').split(/[^a-z0-9]+/).filter(Boolean).map(w => /^\d+$/.test(w) ? frNum(w) : w);
}
const frLc = l => { l = String(l || (typeof LANG === 'string' ? LANG : 'pt')); return /^pt/.test(l) ? 'pt' : l.slice(0, 2); };
// the file of a language, loaded in the background the first time it is needed (until then, nothing changes)
const FR_ASKED = {};
function frLoad(lc) {
  lc = frLc(lc); if (typeof FR_DATA === 'object' && FR_DATA[lc] || FR_ASKED[lc] || typeof document !== 'object') return;
  FR_ASKED[lc] = 1; const s = document.createElement('script'); s.src = 'frases/' + lc + '.js'; s.async = true; s.onload = () => { delete FR.m[lc]; delete FR_IX[lc]; }; document.head.appendChild(s);
}
// the model of a language, read once from its compact text form
function frModel(lc) {
  lc = frLc(lc); if (FR.m[lc] !== undefined) return FR.m[lc];
  const D = typeof FR_DATA === 'object' && FR_DATA[lc]; if (!D) { frLoad(lc); return null; }
  // the words are kept as written most often (with accents); the model works on them without accents
  const S = D.v.split(' '), V = S.map(frFlat), U = D.u.split(',').map(x => parseInt(x, 36)), uni = new Map(), bi = new Map(), tri = new Map(), surf = new Map();
  V.forEach((w, i) => { uni.set(w, U[i]); surf.set(w, S[i]); });
  for (const x of D.b.split(',')) { if (!x) continue; const [a, b, c] = x.split('.').map(y => parseInt(y, 36)); bi.set(V[a] + ' ' + V[b], c); }
  for (const x of D.t.split(',')) { if (!x) continue; const [a, b, c, n] = x.split('.').map(y => parseInt(y, 36)); tri.set(V[a] + ' ' + V[b] + ' ' + V[c], n); }
  let N = 0; for (const c of U) N += c;
  return FR.m[lc] = { uni, bi, tri, N, V: uni.size, surf };
}
// the family's words count as seen a few times (lexico.js sets them)
function frFamily(words) { const f = new Set((words || []).map(w => frTok(w).join(' ')).filter(Boolean)), k = [...f].join('|'); if (FR.famK === k) return; FR.fam = f; FR.famK = k; for (const l in FR_IX) delete FR_IX[l]; }
const frUni = (M, w) => (M.uni.get(w) || 0) + (FR.fam && FR.fam.has(w) ? 20 : 0);
// log10 of the probability of w after u v (stupid backoff)
function frP(M, u, v, w) {
  const t = u && v ? M.tri.get(u + ' ' + v + ' ' + w) : 0;
  if (t) return Math.log10(t / (M.bi.get(u + ' ' + v) || t));
  const b = v ? M.bi.get(v + ' ' + w) : 0;
  if (b) return Math.log10(0.4 * b / (frUni(M, v) || b));
  return Math.log10(0.16 * (frUni(M, w) + 0.5) / (M.N + M.V));
}
// log10 probability of a whole text, and per word
function frScore(text, lc) {
  const M = frModel(lc), T = frTok(text); if (!M || !T.length) return { lp: 0, avg: 0, n: T.length };
  let lp = 0; for (let i = 0; i < T.length; i++) lp += frP(M, T[i - 2], T[i - 1], T[i]);
  return { lp, avg: lp / T.length, n: T.length };
}
// ---- the sounds of a word, per language: what a recogniser confuses ----
function frKey(w, lc) {
  lc = frLc(lc); if (lc === 'pt') w = String(w).toLowerCase().normalize('NFC').replace(/[cp]?ç/g, 's').replace(/([aeiouáéíóúâêô])(?:c(?=[cç][ei]|t)|p(?=[tç]))/g, '$1'); // "ç" is an s; the mute c and p of the old spelling ("actividade", "óptimo") say nothing
  let s = frFlat(w).replace(/[^a-z]/g, '').replace(/([^aeiou])\1+/g, '$1'); if (!s) return ''; // written doubles (ss, ll, rr) are one sound
  if (lc === 'pt' || lc === 'es') s = s.replace(/lh/g, 'l').replace(/nh/g, 'n').replace(/ll/g, 'y').replace(/ch/g, 'x').replace(/qu/g, 'k').replace(/gu(?=[ei])/g, 'g').replace(/c(?=[ei])/g, 's').replace(/g(?=[ei])/g, 'j').replace(/ç/g, 's').replace(/ss/g, 's').replace(/z/g, 's').replace(/x/g, 's').replace(/j/g, 's');
  else if (lc === 'fr') s = s.replace(/eau|au/g, 'o').replace(/ph/g, 'f').replace(/qu/g, 'k').replace(/ch/g, 's').replace(/c(?=[eiy])/g, 's').replace(/g(?=[eiy])/g, 's').replace(/j/g, 's').replace(/[sxtdpz]$/g, '').replace(/e$/g, '').replace(/er$/g, 'e');
  else s = s.replace(/ph/g, 'f').replace(/th/g, 't').replace(/ck/g, 'k').replace(/qu/g, 'kw').replace(/c(?=[eiy])/g, 's').replace(/sh|ch/g, 's').replace(/e$/g, '');
  s = s.replace(/h/g, '').replace(/c/g, 'k').replace(/q/g, 'k').replace(/v/g, 'b').replace(/p/g, 'b').replace(/t/g, 'd').replace(/g/g, 'k').replace(/f/g, 'b').replace(/w/g, 'b').replace(/y/g, 'i');
  // vowels left out (reduced vowels in European Portuguese, schwa elsewhere): the consonants say the word
  return s.replace(/[aeiou]+/g, '');
}
// words and pairs of words of the model, by their sound; a key with one sound less finds the keys one sound apart
const FR_IX = {};
function frIndex(lc) {
  lc = frLc(lc); if (FR_IX[lc]) return FR_IX[lc];
  const M = frModel(lc), ix = new Map(), del = new Map(); if (!M) return null;
  const add = (seq, c) => { const k = frKey(seq.replace(/ /g, ''), lc); if (k.length < 2) return; const o = ix.get(k) || []; if (!o.some(x => x.seq === seq)) o.push({ seq, c }); o.sort((a, b) => b.c - a.c); ix.set(k, o.slice(0, 12)); };
  for (const [w, c] of M.uni) if (c >= 3 && !/^#/.test(w) && w.length >= 2) add(w, c);
  for (const [p, c] of M.bi) if (c >= 8 && !/#/.test(p) && p.split(' ').every(w => w.length >= 2)) add(p, c);
  if (FR.fam) for (const w of FR.fam) add(w, 50);
  for (const k of ix.keys()) for (let i = 0; i < k.length; i++) { const d = k.slice(0, i) + k.slice(i + 1); if (d.length < 2) continue; const o = del.get(d) || []; o.push(k); del.set(d, o); }
  return FR_IX[lc] = { ix, del };
}
const FR_FILL = /^(hum|hmm|ahn|uh|um|er|eh|euh|bah|ne|tipo|pronto|like|este|pues|genre|ben|em)$/;
const frLev = (a, b) => { const d = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; };
const frSyl = t => (frFlat(t).match(/[aeiouy]+/g) || []).length;
// the words that sound like a key: the same consonants ([0]) or one apart ([1])
function frNear(I, k) {
  const same = I.ix.get(k) || [], one = new Set();
  for (const x of I.del.get(k) || []) one.add(x);
  for (let i = 0; i < k.length; i++) { const d = k.slice(0, i) + k.slice(i + 1); if (d.length >= 2) { if (I.ix.has(d)) one.add(d); for (const x of I.del.get(d) || []) one.add(x); } }
  one.delete(k);
  return [same, [...one].flatMap(x => I.ix.get(x) || [])];
}
// Repairs the words a recogniser got wrong by their sound, where the words around say so. Returns the text and the
// changes made ([{ from, to }]). Numbers are never changed; a word is only replaced by one that sounds the same
// and makes the phrase much more likely.
function frRepair(text, lc, known) {
  const M = frModel(lc), ix = frIndex(lc); if (!M || !ix) return { text, fixes: [], offers: [] };
  // a word is unknown when neither the model nor the app's own vocabulary has it (hipoteses.js: nbKnown)
  const kn = known || (() => false), seen = t => !!frUni(M, t) || kn(t);
  const W = String(text).split(/(\s+)/), pos = [], fixes = [];
  W.forEach((x, i) => { if (!(i % 2) && x) pos.push(i); });
  const tokOf = i => frTok(W[pos[i]] || '');
  const win = (arr) => { let lp = 0; for (let k = 2; k < arr.length; k++) lp += frP(M, arr[k - 2], arr[k - 1], arr[k]); return lp; };
  for (let i = 0; i < pos.length; i++) {
    for (const len of [2, 1]) {
      if (i + len > pos.length) continue;
      const span = pos.slice(i, i + len).map(p => W[p]); if (span.some(x => /\d/.test(x))) continue;
      // words written with a hyphen or an apostrophe ("dei-lhe", "j'ai") and hesitations ("hum", "ahn") are left as they are
      if (span.some(x => /[-']/.test(x) || FR_FILL.test(frFlat(x).replace(/[^a-z]/g, '')))) continue;
      // a stutter ("ma ma madeira", "uma uma") is the rules' to read: the start of the next word, or the same word again
      const nx = frFlat(W[pos[i + len]] || '').replace(/[^a-z]/g, ''), pv = frFlat(W[pos[i - 1]] || '').replace(/[^a-z]/g, ''), sf = span.map(x => frFlat(x).replace(/[^a-z]/g, ''));
      if (sf.some((x, j) => x && (x === pv || x === (sf[j + 1] != null ? sf[j + 1] : nx) || (sf[j + 1] != null ? sf[j + 1] : nx).startsWith(x) && x.length < 4 || (sf[j - 1] != null ? sf[j - 1] : pv) === x || pv && j === 0 && pv.length < 4 && x.startsWith(pv)))) continue;
      const flat = span.map(x => frFlat(x).replace(/[^a-z']/g, '')).join(' '); if (!flat.trim()) continue;
      if (len > 1 && frFlat(span[0]).replace(/[^a-z]/g, '').length < 2) continue; // "a", "o", "e" stay where they are
      const k = frKey(flat.replace(/ /g, ''), lc); if (k.length < 2) continue;
      // the end of a word broken in two ("mama deira"): the rules join it, nothing to guess
      if (len === 1 && pv && !seen(sf[0]) && seen(pv + sf[0])) continue;
      const [same, near] = frNear(ix, k), cur = frTok(flat).join(' ');
      // the words around, as the model sees them
      const L2 = [].concat(...pos.slice(Math.max(0, i - 2), i).map((_, j) => tokOf(Math.max(0, i - 2) + j))).slice(-2), R2 = [].concat(...pos.slice(i + len, i + len + 2).map((_, j) => tokOf(i + len + j))).slice(0, 2);
      const before = win(['<s>', ...L2, ...frTok(flat), ...R2]), unknown = frTok(flat).some(t => !seen(t));
      // two words together only when both are known ("na mão") or both unknown ("bibe rão"): an unknown word next to
      // a known one is repaired alone, at its own place (unless it is too short to be: "mão")
      if (len > 1 && unknown && frTok(flat).some(t => seen(t)) && frTok(flat).every(t => seen(t) || frKey(t, lc).length >= 2)) continue;
      // a word the model never saw: a smaller gain is enough; real words, only a very large one; one sound apart, more
      let best = null;
      // known words: only two together, the same sounds, and a very large gain ("na mão esquerda" → "na mama esquerda")
      if (!unknown && len < 2) continue;
      for (const [cands, need] of [[same, unknown ? 3 : 8], [near, unknown ? 5 : 99]]) for (const c of cands) {
        if (c.seq === cur) continue;
        // as many syllables (one more or less only for a word the model never saw), and no word dropped
        const dv = Math.abs(frSyl(c.seq) - frSyl(flat));
        const cw = c.seq.split(' '), sw = frTok(flat);
        // the letters too: not more than a third of them different (a word with no vowel, "bp", goes by its sounds)
        if (frSyl(flat) && frLev(flat.replace(/[^a-z]/g, ''), c.seq.replace(/ /g, '')) > 0.34 * Math.max(flat.replace(/[^a-z]/g, '').length, 3)) continue;
        if (dv > (unknown ? (frSyl(flat) ? 1 : 3) : 0) || cw.length !== span.length && sw.some(t => seen(t))) continue;
        // a known word of a span with an unknown one stays as it is ("biberam de" → "biberão de", never "ele bp" → "papa de")
        if (unknown && sw.some((t, j) => seen(t) && cw[j] !== t)) continue;
        const g = win(['<s>', ...L2, ...c.seq.split(' '), ...R2]) - before;
        if (g >= need && (!best || g - need > best.g - best.need)) best = { c, g, need };
      }
      if (best) {
        const to = best.c.seq.split(' ').map(w => M.surf.get(w) || w).join(' ');
        fixes.push({ from: span.join(' '), to });
        W[pos[i]] = to; for (let j = 1; j < len; j++) { W[pos[i + j]] = ''; W[pos[i + j] - 1] = ''; }
        pos.splice(i + 1, len - 1); break;
      }
    }
  }
  return { text: W.join('').replace(/\s+/g, ' ').trim(), fixes };
}
// The dictated text, repaired, in the test version: { text, fixes }. Each repair stays a choice on the confirmation.
// A repair is made only when the records read stay exactly the same (a nicer text). One that would turn a part not
// understood into a record (the action word repaired, nothing else changed) is only offered: underlined on the
// confirmation, a tap takes it. Made by itself, it added records in the long conversations of the tests.
function frFix(text, now, talk) {
  if (typeof NB_ON !== 'function' || !NB_ON()) return { text, fixes: [], offers: [] };
  try { if (typeof vozLexicon === 'function') frFamily(vozLexicon().family || []); } catch (e) { }
  let r; try { const L = typeof lgL === 'function' ? lgL() : null, k = L && typeof nbKnown === 'function' ? nbKnown(L) : null; // what tells of a fall or of a sign of danger stays as it was said ("caiu do sofá" became "do sopa", T-104z)
    const hz = typeof hurtAll === 'function' ? new Set(hurtAll(text).flatMap(x => frTok(text.slice(x.i, x.j + 24)))) : new Set();
    if (typeof VF_WEIGH === 'object' && VF_WEIGH.test(text)) for (const w of ['mil', 'mille', 'thousand', 'kg', 'quilos', 'quilo', 'gramas', 'gramos', 'grams', 'grammes']) hz.add(w); // "pesa três mil gramas": never "três ml gramas"
    for (const w of frTok(text)) if (/^(?:dice|dicen|dijo|diz|dizem|disse|says|said|dit|disait|hubo|houve|habido|querido|rechaz\w*|recus\w*|rejeit\w*|refus\w*|repouss\w*|rejet\w*|rejected|turned)$/.test(lgNorm(w))) hz.add(w); // and so does what was refused or did not happen ("no hubo biberón" became "no un biberón")
    r = frRepair(text, undefined, L ? w => hz.has(w) || (k && k(w)) || typeof lgKnown === 'function' && lgKnown(L, w) : null); } catch (e) { return { text, fixes: [], offers: [] }; }
  if (!r.fixes.length || typeof ledgerParse !== 'function') return { ...r, offers: [] };
  now = now || Date.now();
  const read = t => { try { const rs = talk && typeof lgPlan === 'function' ? lgPlan(t, now, { talk: true }).recs : ledgerParse(t, now); return { good: rs.filter(x => !x._unk), unk: rs.filter(x => x._unk).length }; } catch (e) { return null; } };
  const key = rs => JSON.stringify(rs.map(x => { const o = { hq: !!x._hq }; for (const k in x) if (k[0] !== '_' && k !== 'text' && k !== 'id') o[k] = x[k]; return o; }));
  const a = read(text); if (!a) return { text, fixes: [], offers: [] };
  // the records read before stay exactly as they were (times and values); only parts not understood may become records
  const kept = (x, y) => { const K = y.map(r => key([r])); let j = 0; for (const r of x) { const k = key([r]); while (j < K.length && K[j] !== k) j++; if (j >= K.length) return false; j++; } return true; };
  // a part not understood becomes a record only when the repaired word is the action itself ("biberam" → "biberão")
  const L = typeof lgL === 'function' ? lgL() : null, act = f => !!(f && L && typeof lgKindW === 'function' && frTok(f.to).some(w => lgKindW(L, w)));
  const ok = (t, f) => { const b = read(t); if (!b) return false; return b.unk === a.unk ? b.good.length === a.good.length && key(b.good) === key(a.good) : act(f) && b.unk < a.unk && b.good.length - a.good.length <= a.unk - b.unk && kept(a.good, b.good); };
  // the same records: the text is repaired; a part not understood that would become a record: only offered
  const same = t => { const b = read(t); return !!b && b.unk === a.unk && b.good.length === a.good.length && key(b.good) === key(a.good); };
  if (same(r.text)) return { ...r, offers: [] };
  // all together does not: one by one, each on its own
  let t = text; const done = [], offers = [];
  for (const f of r.fixes) { const at = t.indexOf(f.from); if (at < 0) continue; const u = t.slice(0, at) + f.to + t.slice(at + f.from.length); if (same(u)) { t = u; done.push(f); } else if (ok(u, f)) offers.push(f); }
  return { text: t, fixes: done, offers };
}
if (typeof module === 'object' && module.exports) module.exports = { frFix, frTok, frKey, frScore, frRepair, frModel, frFamily, FR };
// the model of the app's language, fetched in the background a moment after opening (test version)
if (typeof document === 'object') setTimeout(() => { if (typeof NB_ON === 'function' && NB_ON()) frLoad(); }, 1500);
