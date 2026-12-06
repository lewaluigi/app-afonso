'use strict';
// ---------- the app's own vocabulary: one lexicon for every step of the voice ----------
// Built on the phone, from what the app already knows: the words of the records (the rules of ledger.js and nlu.js),
// the names of the kinds of record (lang.js), the guide's search words (kb.js) and the family's own words: the
// medicines saved, the foods logged and the words of the confirmed examples that had to be corrected (lgEx).
// Used for the hints to Android's recogniser (biasing strings), Vosk's word list, the repair of the dictation
// (vozfix.js) and the request to Gemini Nano. The list sent is in the microphone's diagnosis. Nothing leaves the phone.
const LEX_BIAS_MAX = 100;
let lexMemo = { k: '', v: null };
const lexFlat = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const lexL2 = lang => String(lang || (typeof LANG === 'string' ? LANG : 'pt')).slice(0, 2);
// The family's words: medicines, foods and the words put right in confirmed examples (most recent first).
function lexFamily() {
  const out = { meds: [], foods: [], learned: [], notes: [] };
  try { out.meds = [...new Set((S().meds || []).map(m => String(m.name || '').trim()).filter(Boolean))].slice(0, 20); } catch (e) { }
  try { out.foods = [...new Set(list('feed').filter(r => r.m === 'solid' && r.food).slice(0, 80).map(r => String(r.food).trim().toLowerCase()))].filter(f => f.length <= 40).slice(0, 20); } catch (e) { }
  // the words learned from corrections: only in the test version for now (under /beta/)
  if (typeof TEST_ONLY === 'function' && TEST_ONLY()) try {
    const seen = new Set(), L2 = lexL2();
    for (const x of (typeof lgExGet === 'function' ? lgExGet() : []).slice().reverse()) {
      if (x.lang && lexL2(x.lang) !== L2 || !x.said || !x.text || x.said === x.text) continue;
      const said = new Set(lexFlat(x.said).split(/[^a-z0-9]+/));
      for (const w of String(x.text).split(/[\s,.;:!?]+/)) { const f = lexFlat(w); if (f.length >= 4 && !/\d/.test(f) && !said.has(f) && !seen.has(f)) { seen.add(f); out.learned.push(w.toLowerCase()); } }
      if (out.learned.length >= 30) break;
    }
  } catch (e) { }
  // the family's own words in its notes (said in 2 notes or more) and the repairs learned (aprender.js): test version only
  if (typeof TEST_ONLY === 'function' && TEST_ONLY()) try {
    const n = new Map();
    for (const r of list('note').slice(0, 200)) for (const w of new Set(String(r.text || '').toLowerCase().split(/[^\p{L}'-]+/u))) if (w.length >= 4 && w.length <= 30) n.set(w, (n.get(w) || 0) + 1);
    out.notes = [...n].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([w]) => w);
    for (const r of typeof lrnGet === 'function' ? lrnGet() : []) if (r.n > 0 && r.l === lexL2() && !out.learned.includes(r.to)) out.learned.push(r.to);
  } catch (e) { }
  return out;
}
// The words of a list of regular expressions (their plain alternatives).
function lexFromRe(res) {
  const w = new Set();
  for (const re of res) { const src = (re && re.source || '').replace(/\\w\*|\\w\+|\\b|\\s\*|\\s\+|\\s/g, ' '); for (const m of src.matchAll(/[a-zà-ÿ]{3,}(?: [a-zà-ÿ]{2,})?/g)) w.add(m[0]); }
  return w;
}
function vozLexicon(lang) {
  const L2 = lexL2(lang), fam = lexFamily(), key = L2 + '|' + JSON.stringify(fam);
  if (lexMemo.k === key) return lexMemo.v;
  const LGx = typeof LG === 'object' ? LG[L2] || LG.pt : null, voc = LGx && typeof lgVoc === 'function' ? lgVoc(LGx) : { act: [], all: new Set() };
  const kinds = typeof LG_UNK_KINDS === 'object' ? LG_UNK_KINDS.map(([, l]) => typeof tr === 'function' && L2 === lexL2() ? tr(l) : l).filter(Boolean) : [];
  const dom = typeof VF_DOM === 'object' ? VF_DOM[L2] || new Set() : new Set();
  // nlu.js: colours, textures, milk and sides, only the words of this language
  const nlu = typeof NLU_COLORS === 'object' ? [...lexFromRe([...NLU_COLORS, ...NLU_TEXT, ...NLU_MILK, ...NLU_SIDE].map(x => x[1]))].filter(w => w.split(' ').every(p => dom.has(lexFlat(p)) || voc.all.has(lexFlat(p)))) : [];
  // the guide's search words that are words of records (Portuguese guide)
  const guide = L2 === 'pt' && typeof KB === 'object' ? [...new Set(KB.flatMap(e => String(e.k || '').split(/\s+/)))].filter(w => w.length >= 4 && (dom.has(lexFlat(w)) || voc.all.has(lexFlat(w)))) : [];
  const base = typeof vozBias === 'function' ? vozBias(L2 === lexL2() && typeof LANG === 'string' ? LANG : L2) : [];
  const family = [...fam.meds, ...fam.foods, ...fam.learned, ...(fam.notes || [])];
  // the hints: the family's words first (no recogniser knows them), then the logging phrases and the kinds
  const bias = [...new Set([...family, ...base, ...kinds].map(s => String(s).trim()).filter(s => s && s.length <= 40))].slice(0, LEX_BIAS_MAX);
  const words = [...new Set([...bias, ...voc.act, ...nlu, ...guide].flatMap(s => String(s).toLowerCase().split(/[\s;]+/)).filter(x => /^[\p{L}'-]{2,30}$/u.test(x)))].sort();
  const v = { lang: L2, bias, words, family, fam, n: { family: family.length, base: base.length, kinds: kinds.length, rules: voc.act.length, nlu: nlu.length, guide: guide.length, words: words.length } };
  // the dictation's repair knows the family's words too
  if (typeof VF_FAMILY === 'object') VF_FAMILY[L2] = new Set(family.flatMap(f => lexFlat(f).split(/[^a-z0-9]+/)).filter(x => x.length >= 5));
  lexMemo = { k: key, v };
  return v;
}
// The lexicon's words that matter for one text, for Gemini Nano: the family's words, and the record words heard.
function vozLexFor(text, max) {
  const X = vozLexicon(), f = ' ' + lexFlat(text).replace(/[^a-z0-9]+/g, ' ') + ' ';
  const hit = X.words.filter(w => w.length >= 4 && f.includes(' ' + lexFlat(w) + ' '));
  return [...new Set([...X.family, ...hit])].slice(0, max || 40);
}
if (typeof module === 'object' && module.exports) module.exports = { vozLexicon, vozLexFor, lexFamily };
