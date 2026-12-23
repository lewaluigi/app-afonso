'use strict';
// ---------- correcting by voice on the confirmation (test version for now) ----------
// After the summary is read aloud (mãos livres), or with "Corrigir a falar" on the confirmation, a short answer puts
// a record right: "não, foi às dez", "foi na direita", "eram 90", "tira a fralda". The answer is read with the app's
// own rules, as if it were said with the record's own action word ("fralda" + "às dez"): what it sets that the action
// word alone does not is what changes. The record is the one named, else the only one the answer fits; when it fits
// more than one and nothing tells which, nothing changes and the app says so (it never guesses).
// The words below are only the small words of an answer (no, it was, remove); the rest is the app's rules.
const VC_ON = () => typeof NB_ON === 'function' && NB_ON();
const VC_W = {
  pt: { skip: 'nao|não|foi|foram|era|eram|é|sao|são|alias|aliás|desculpa|enganei-me|enganei|quer|dizer|afinal|mas|ah|oh|ok|pronto', lead: 'a|o|as|os', del: 'tira|tirar|apaga|apagar|remove|remover|retira|retirar|elimina|eliminar|cancela|cancelar' },
  en: { skip: 'no|not|nope|it|it\'s|its|was|were|is|are|actually|sorry|i|mean|wait|oh|ok|but', lead: 'the|a|an', del: 'remove|delete|drop|cancel|erase|scrap' },
  es: { skip: 'no|fue|fueron|era|eran|es|son|perdon|perdón|perdona|mejor|dicho|realidad|pero|ah|oh|vale', lead: 'el|la|los|las', del: 'quita|quitar|borra|borrar|elimina|eliminar|cancela|cancelar|saca|sacar' },
  fr: { skip: 'non|c\'était|c\'etait|était|etait|étaient|etaient|c\'est|est|fait|pardon|plutôt|plutot|mais|ah|oh|ok', lead: 'le|la|les|l\'', del: 'enlève|enleve|enlever|supprime|supprimer|retire|retirer|efface|effacer|annule|annuler' }
};
const VC_F = ['ml', 'milk', 'w', 'd', 'col', 'cons', 'c', 'dose', 'kg', 'cm', 'food', 'name', 'side', 'dur'];
const vfKind = r => r._unk ? null : r.k === 'feed' ? r.m || 'breast' : r.k === 'growth' ? (r.kg != null ? 'weight' : 'height') : r.k === 'sym' ? 'sym' : r.k;
// the action word of a record: from the words that made it (its chunk), else any word of the rules for that kind
function vfWords(L, r) {
  const k = vfKind(r); if (!k) return [];
  const W = lgCtx && lgCtx.words, cs = r._cs || [], seen = new Set(), list = [];
  const add = w => { if (w && !seen.has(w) && lgKindW(L, w) === k) { seen.add(w); list.push(w); } };
  if (W) for (const ci of cs) for (const w of W[ci] || []) add(lgNorm(w).replace(/[^a-z]/g, ''));
  const own = list.length;
  for (const w of lgVoc(L).act) add(w);
  // the most neutral first: alone, a record of that kind with the fewest details ("diaper", not "peed"); then the
  // record's own words that alone read as something else ("fiebre" alone is a symptom)
  const KW = L._vcw || (L._vcw = new Map()), key = k + '|' + list.slice(0, own).join(' ');
  if (KW.has(key)) return KW.get(key);
  const sc = list.slice(0, 40).map((w, i) => {
    let x = null; try { x = (ledgerParse(w, Date.now()) || []).filter(y => !y._unk)[0]; } catch (e) { }
    const d = !x || vfKind(x) !== k ? (i < own ? 50 : 60) : VC_F.filter(f => x[f] != null && x[f] !== 0 && x[f] !== '').length + (x.s0 ? 1 : 0);
    return [d, i, w];
  }).filter(x => x[0] < 99).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 6).map(x => x[2]);
  KW.set(key, sc); return sc;
}
// what the answer sets on a record of that kind (the fields that differ from the action word alone)
function vfProbe(L, kw, body, now, own, rec) {
  const one = t => { try { return (ledgerParse(t, now) || []).filter(x => !x._unk)[0] || null; } catch (e) { return null; } };
  const same = x => x && rec && x.k === rec.k && (x.m || '') === (rec.m || '');
  let got = own ? one(body) : null; if (!same(got)) got = one(kw + ' ' + body); if (!same(got)) return null;
  // the action word alone may read as another kind ("febre" is a symptom, "febre 38" a temperature): nothing to compare
  let base = one(kw); if (!same(base)) base = { ts: got.ts, end: got.end };
  const ch = {};
  for (const f of VC_F) if (got[f] != null && JSON.stringify(got[f]) !== JSON.stringify(base[f])) ch[f] = got[f];
  if (got.s0 !== base.s0 || got.s1 !== base.s1) { ch.s0 = got.s0; ch.s1 = got.s1; }
  if ((got.lm || 0) !== (base.lm || 0) || (got.rm || 0) !== (base.rm || 0)) { ch.lm = got.lm || 0; ch.rm = got.rm || 0; }
  if (got.end && got.end !== got.ts && (!base.end || got.end - got.ts !== base.end - base.ts)) ch._len = got.end - got.ts; // a length: "foram 20 minutos"
  else if (got._t && got.ts !== base.ts) ch._at = got.ts; // a time: "às dez"
  if (got.k === 'nappy' && ('w' in ch || 'd' in ch)) { ch.w = got.w; ch.d = got.d; } // what the nappy had, both
  return Object.keys(ch).length ? ch : null;
}
// The answer read: { del: [i], set: [{ i, ch }] } or a reason it was not used
function vfRead(text, draft, now) {
  const L = lgL(), lc = lgLc(L), V = VC_W[lc] || VC_W.pt, D = draft || lgDraft, idx = D.map((r, i) => i).filter(i => !D[i]._unk && !D[i]._upd);
  const toks = String(text || '').toLowerCase().replace(/[,.;:!?](?!\d)/g, ' ').split(/\s+/).filter(Boolean);
  const flat = toks.map(w => lgNorm(w).replace(/[^a-z']/g, ''));
  const del = new RegExp(`^(${V.del})$`), skip = new RegExp(`^(${V.skip})$`);
  // the kinds named in the answer, and the records of those kinds
  const named = new Set(flat.map(w => w && lgKindW(L, w)).filter(Boolean));
  const ofNamed = idx.filter(i => named.has(vfKind(D[i])));
  if (flat.some(w => del.test(w))) {
    const out = ofNamed.length ? ofNamed : idx.length === 1 ? idx : [];
    return out.length ? { del: out, set: [] } : { why: 'which' };
  }
  // the answer without its small words (and without an article left at the start)
  const keep = toks.map((w, j) => !skip.test(w) && !skip.test(flat[j])); let j0 = keep.indexOf(true);
  while (j0 >= 0 && j0 < toks.length && V.lead && new RegExp(`^(${V.lead})$`).test(toks[j0])) { keep[j0] = false; j0 = keep.indexOf(true); }
  const body = toks.filter((w, j) => keep[j]).join(' '), bodyK = new Set(toks.filter((w, j) => keep[j]).map(w => lgKindW(L, lgNorm(w).replace(/[^a-z]/g, ''))).filter(Boolean));
  if (!body) return { why: 'none' };
  // read with the record's action word, unless the answer already says one of its kind ("foi só xixi")
  const cand = (ofNamed.length ? ofNamed : idx).map(i => { let ch = null; for (const kw of vfWords(L, D[i])) { ch = vfProbe(L, kw, body, now || Date.now(), bodyK.has(vfKind(D[i])), D[i]); if (ch) break; } return ch ? { i, ch } : null; }).filter(Boolean);
  if (!cand.length) return { why: 'none' };
  if (cand.length === 1) return { del: [], set: cand };
  // several fit: a time goes to the one whose time was not sure (yellow), when there is exactly one
  const hq = cand.filter(c => D[c.i]._hq); if (hq.length === 1) return { del: [], set: hq };
  return { why: 'which' };
}
// apply to the draft: changed records are marked as put right (the row shows it)
function vfApply(res, draft) {
  const D = draft || lgDraft; if (!res || res.why) return 0;
  for (const { i, ch } of res.set) {
    const r = D[i], len = r.end && r.ts ? r.end - r.ts : 0;
    if (ch._at != null) { r.ts = ch._at; if (r.end) r.end = ch._at + len; delete r._hq; }
    if (ch._len != null) { if (r.end) r.ts = r.end - ch._len; else r.end = r.ts + ch._len; }
    // one side said: the minutes go with it
    if (ch.s0 && ch.s0 === ch.s1 && !('lm' in ch) && ((r.lm || 0) > 0) !== ((r.rm || 0) > 0)) { const m = (r.lm || 0) + (r.rm || 0); r.lm = ch.s0 === 'L' ? m : 0; r.rm = ch.s0 === 'R' ? m : 0; }
    for (const f in ch) if (f[0] !== '_') r[f] = ch[f];
    r._t = 1; r._vfix = 1;
  }
  for (const i of res.del.slice().sort((a, b) => b - a)) D.splice(i, 1);
  return res.set.length + res.del.length;
}
// From the confirmation: the answer, applied and shown again (read again in mãos livres)
function vfWhich() {
  const m = tr('Não sei qual registo corrigir. Diz também o que foi, por exemplo «a fralda foi às dez».'); toast(m);
  if (typeof lgHands === 'function' && lgHands()) lgSay(m.replace(/[«»]/g, '')).then(() => { if (lgCtx) lgSheet(); }); // said, then read and listen again
  return true;
}
function vfAnswer(text) {
  if (!VC_ON() || !lgCtx) return false;
  text = String(text || '').replace(/^\s*(?:(?:mas|but|pero|mais)\s+)?(?:afinal|na verdade|na realidade|al final|en realidad|finalement|en fait|actually|in fact)[\s,]+(?=\S)/iu, '').replace(/(^|\s)[.,](?=\d)/g, LANG === 'en' ? '$10.' : '$10,').replace(/^\s*(?:não|nao|no|non)\s*,\s*(?=(?:não|nao|no|not|it wasn['’]?t|it was not|ce n['’](?:é|e)tait pas|c['’](?:é|e)tait pas|pas)\s)/iu, '');
  // a dose is being asked and only a small amount is said: it is the dose, never the milk ("3 ml" with a bottle of 120 ml in the same draft)
  { const Q = lgDraft.filter(r => r._dq && r.k === 'med'), v = Q.length && !/^\s*(?:não|nao|no|non|not|pas)\s/iu.test(text) ? lgDoseHeard(text, Q[0].dose) : null;
    if (v && v !== 'y' && v !== 'none' && !(parseFloat(v.replace(',', '.')) > 15) && !lgAsks(lgDraft).some(a => a.f === 'ml')) {
      // it may be something else: another medicine, a small amount of milk or, with no unit said ("15"), the minutes, the hour, the temperature or the
      // weight of another record. A dose is never changed on a guess
const bare = !new RegExp(VF_DU, 'iu').test(text), nv = parseFloat(v.replace(',', '.')), else_ = lgDraft.some(r => r !== Q[0] && !r._unk && (r.k === 'med' || r.ml > 0 && (r.ml <= 30 || r.ml <= nv * 4) || bare && (r.c || r.kg || r.cm || r._t || r.end > r.ts)));
      if (else_ || bare && lgAsks(lgDraft).some(a => a.f === 'min' || a.f === 'when')) return vfWhich();
      lgSetDose(Q[0], v); lgCtx.edited = true; lgCtx.vfix = (lgCtx.vfix || 0) + 1; toast(tr('Corrigido.')); lgSheet(); return true; } }
  // "não foram 5 ml, foram 3 ml": the value denied says which record it is. One record with it: that one changes and no other; none or two: asked
  const D = /^\s*(?:(?:não|nao|no|non|not|it wasn['’]?t|it was not|ce n['’](?:é|e)tait pas|c['’](?:é|e)tait pas|pas)\s+)(?!it was\s|c['’](?:é|e)tait\s)(.*?\d.*?)(?:\s*[,;]\s+(?:mas |but |sino |mais )?|\s+(?:mas|but|sino|mais)\s+|\s+(?=(?:foram|foi|era|eram|fueron|fue|it was|c['’](?:é|e)tait)\s))(.*\d.*)$/iu.exec(vozFix(text, LANG));
  // ("no, it was 3 ml, not 5 ml": the "no" is an answer and the denied value comes last. Not this)
  if (D && !/^\s*(?:não|nao|no|non|not|pas)\s/iu.test(D[2])) { const nums = x => (lgNorm(x).match(/(?<![\d:h])\d+(?:p\d+)?(?![\d:h]|\s?(?:h|horas?|hours?|heures?|min\w*)\b)/g) || []).map(lgNum), A = nums(D[1]), B = nums(D[2]);
    // only an amount for an amount: "não foram 5 ml de brufen, foram 90 ml de leite" is another record
    const bare = x => lgNorm(x).replace(/['’.,;]/g, ' ').split(/\s+/).filter(Boolean).every(w => /^\d+(?:p\d+)?$/.test(w) || LG_DOSE_OK.test(w) || /^(?:ml|mililitros|millilitres?|gotas?|drops?|gouttes?|comprimidos?|tablets?|graus|grados|degrees|degres|kg|quilos?|kilos?|cm)$/.test(w));
    if (A.length === 1 && B.length === 1 && bare(D[1]) && bare(D[2])) {
      const F = ['dose', 'ml', 'c', 'kg', 'cm'], hit = []; lgDraft.forEach(r => { if (!r._unk) for (const f of F) if (r[f] != null && parseFloat(String(r[f]).replace(',', '.')) === A[0]) hit.push([r, f]); if (!r._unk && r.end && Math.round((r.end - r.ts) / 6e4) === A[0] && !new RegExp(VF_DU, 'iu').test(D[1])) hit.push([]); }); // ("não foram 10, foram 15": the ten minutes or the 10 ml?)
      if (hit.length === 1 && hit[0].length) { const [r, f] = hit[0]; if (f === 'dose') { r.dose = String(B[0]).replace('.', LANG === 'en' ? '.' : ',') + ' ' + ((new RegExp('\\d\\s*(' + VF_DU + ')', 'iu').exec(D[2]) || [])[1] || String(r.dose).replace(/^[\d.,\s]+/, '') || 'ml'); delete r._dq; if (B[0] > 15 && / ml$/.test(r.dose)) r._dq = 1; } else r[f] = B[0]; lgCtx.edited = true; lgCtx.vfix = (lgCtx.vfix || 0) + 1; toast(tr('Corrigido.')); lgSheet(); return true; }
      toast(tr('Não sei qual registo corrigir. Diz também o que foi, por exemplo «a fralda foi às dez».')); return true;
    } }
  const res = vfRead(text, lgDraft, Date.now());
  if (res.why === 'which') return vfWhich();
  if (res.why) return false;
  vfApply(res, lgDraft); lgCtx.edited = true; lgCtx.vfix = (lgCtx.vfix || 0) + 1;
  toast(res.del.length && !res.set.length ? tr('Tirei.') : tr('Corrigido.'));
  lgSheet(); return true;
}
if (typeof EXTRA_ACTIONS === 'object') Object.assign(EXTRA_ACTIONS, {
  // "Corrigir a falar" on the confirmation: one short answer
  vfmic() { if (typeof micStart !== 'function') return; micStart({ btn: null, input: null, quiet: true, onEnd(text) { if (text && !vfAnswer(text)) { const y = lgYesNo(text); if (y === true && $('#sheet [data-a="lgsave"]')) EXTRA_ACTIONS.lgsave(); } } }); }
});
if (typeof module === 'object' && module.exports) module.exports = { vfRead, vfApply };
