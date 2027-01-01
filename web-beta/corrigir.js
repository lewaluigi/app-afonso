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
const VC_F = ['ml', 'milk', 'w', 'd', 'col', 'cons', 'c', 'dose', 'kg', 'cm', 'hc', 'food', 'name', 'side', 'dur'];
const vfKind = r => r._unk ? null : r.k === 'feed' ? r.m || 'breast' : r.k === 'growth' ? (r.kg != null ? 'weight' : r.cm == null && r.hc != null ? 'head' : 'height') : r.k === 'sym' ? 'sym' : r.k;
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
  if (ch.kg != null && got._ms) ch._ms = got._ms;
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
  let ofNamed = idx.filter(i => named.has(vfKind(D[i])));
  // a medicine said by its name is that one, never another ("o brufen foi 3 ml" with two medicines to confirm)
  let q = null; try { q = scRead(String(text)); const w = !q && scWhich(L, String(text), SC_W[lc]); if (w) q = { which: w.at, x: w.rest }; } catch (e) { }
  const bare = toks.filter((w, j) => !del.test(flat[j]) && !skip.test(w) && !skip.test(flat[j])).join(' '), M = scMeds(q && !q.old && q.which ? q.x : bare), hit = (i, A) => D[i].k === 'med' && A.some(m => nluMedIs(D[i].name || '', m)), at = q && (q.which || q.del && scAt(L, q.x)) || null;
  // "não era brufen, era paracetamol", "é 5 e não 50": the record that has the wrong value takes the right one
  if (q && q.old && !q.del) {
    const O = scMeds(q.old), set = [];
    for (const i of idx) { if (O.length ? !hit(i, O) : !!scMeds(q.x).length && !hit(i, scMeds(q.x))) continue; const ds = scDose(D[i], q), was = scChange(L, D[i], ds ? ds[1] : q.old, false, now || Date.now()), ch = scChange(L, D[i], ds ? ds[0] : q.x, q.also, now || Date.now()); if ((O.length || was && !Object.keys(was).length) && ch && Object.keys(ch).length) set.push({ i, ch }); }
    if (set.length === 1) return { del: [], set }; if (set.length > 1 || O.length) return { why: 'which' };
  }
  const mine = M.length ? idx.filter(i => hit(i, M) && (!at || scIsAt(D[i], at))) : [];
  if (mine.length) ofNamed = mine; else if (M.length && (flat.some(w => del.test(w)) || /\d/.test(lgNorm(vozFix(String(text), LANG))))) return { why: 'which' };
  if (flat.some(w => del.test(w))) {
    const out = ofNamed.length ? ofNamed : idx.length === 1 ? idx : []; if (mine.length > 1) return { why: 'which' }; // two doses of the same: which one has to be said
    return out.length ? { del: out, set: [] } : { why: 'which' };
  }
  // the answer without its small words (and without an article left at the start)
  const keep = toks.map((w, j) => !skip.test(w) && !skip.test(flat[j])); let j0 = keep.indexOf(true);
  while (j0 >= 0 && j0 < toks.length && V.lead && new RegExp(`^(${V.lead})$`).test(toks[j0])) { keep[j0] = false; j0 = keep.indexOf(true); }
  const body = toks.filter((w, j) => keep[j]).join(' '), bodyK = new Set(toks.filter((w, j) => keep[j]).map(w => lgKindW(L, lgNorm(w).replace(/[^a-z]/g, ''))).filter(Boolean));
  if (!body) return { why: 'none' };
  // "o xarope da tosse foi 3 ml": the name says which record; the value is what comes after "foi"
  if (mine.length && !at && !(q && q.old)) { const s = String(text), m = new RegExp(`^(.+?)[,\\s]+(?:${SC_W[lc].cop}|${SC_IS[lc]})\\s(.+)$`).exec(lgFlatS(s)); if (m && scMeds(m[1]).length && !scMeds(m[2]).length) { const v = s.slice(m[0].length - m[2].length), set = mine.map(i => ({ i, ch: scChange(L, D[i], v, false, now || Date.now()) })).filter(x => x.ch && Object.keys(x.ch).length); if (set.length) return set.length === 1 ? { del: [], set } : { why: 'which' }; } }
  if (mine.length && at) { const set = mine.map(i => ({ i, ch: scChange(L, D[i], q.x, q.also, now || Date.now()) })).filter(x => x.ch && Object.keys(x.ch).length); return set.length === 1 ? { del: [], set } : { why: set.length ? 'which' : 'none' }; }
  // read with the record's action word, unless the answer already says one of its kind ("foi só xixi")
  const cand = (ofNamed.length ? ofNamed : idx).map(i => { let ch = null; for (const kw of vfWords(L, D[i])) { ch = vfProbe(L, kw, body, now || Date.now(), bodyK.has(vfKind(D[i])), D[i]); if (ch) break; } if (ch && ch.name && D[i].k === 'med' && !lgNorm(ch.name).split(/[^a-z0-9]+/).some(w => w.length > 2 && flat.includes(w))) { delete ch.name; delete ch.mid; if (!Object.keys(ch).length) ch = null; } /* "cinco" is no name ("Gotas 5"): a name only changes to one that was said */ if (ch && mine.length) { delete ch.name; delete ch.mid; if (!Object.keys(ch).length) ch = null; } return ch ? { i, ch } : null; }).filter(Boolean);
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
    for (const f in ch) if (f[0] !== '_') r[f] = ch[f]; if (ch._ms) r._ms = ch._ms; else if (ch.kg != null) delete r._ms;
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
  // only "sim", "confirmo", "está certo", "não", "é um medicamento": an answer, with nothing to correct. It never becomes part of a name ("Brufen sim")
  if (/^(?:(?:sim|s|si|yes|yeah|yep|oui|ok|okay|d|accord|claro|certo|certa|guarda|guardar|save|vale|exacto|exato|isso|correcto|correto|correct|right|bien|bem|bon|c|nao|no|nope|non|not|pas|negativo|eu|i|je|yo|confirm|confirmo|confirma|confirme|confirmed|confirmado|e|es|est|esta|foi|fue|era|it|is|was|that|s|um|uma|un|une|una|a|medicamento|remedio|medicine|medication|medicament|leite|leche|milk|lait|de|du|la|le|mesmo|so|por favor|please|s il vous plait)(?: |$))+$/.test(lgNorm(text).replace(/['’]/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim())) return false;
  // "A que horas acordou?" waits on the confirmation, and only an hour is said ("às oito"): it is the end of that sleep, and the start moves with it
  { const a = lgCtx.tq && !lgCtx.talk && lgCtx.tq.asks.find(x => x.f === 'when' && lgDraft[x.i] && lgDraft[x.i]._hq && lgDraft[x.i]._hq.why === 'end' && lgDraft[x.i].end > lgDraft[x.i].ts), R = a && text.trim().split(/\s+/).length < 6 ? ledgerParse(text, Date.now()) : [];
    if (a && R.length === 1 && R[0]._unk && R[0]._clk) { const d = new Date(R[0].ts); lgSetWhen(lgDraft[a.i], { ...a, why: 'end' }, 't:' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')); lgCtx.tq.seen.add(lgwKey(a)); lgCtx.edited = true; lgSheet(); return true; } }
  // a dose is being asked and only a small amount is said: it is the dose, never the milk ("3 ml" with a bottle of 120 ml in the same draft)
  { const Q = lgDraft.filter(r => r._dq && r.k === 'med'), v = Q.length && !/^\s*(?:não|nao|no|non|not|pas)\s/iu.test(text) ? lgDoseHeard(text, Q[0].dose) : null;
    if (v && v !== 'y' && v !== 'none' && !(parseFloat(v.replace(',', '.')) > 15) && !lgAsks(lgDraft).some(a => a.f === 'ml')) {
      // it may be something else: another medicine, a small amount of milk or, with no unit said ("15"), the minutes, the hour, the temperature or the
      // weight of another record. A dose is never changed on a guess
const bare = !new RegExp(VF_DU, 'iu').test(text), nv = parseFloat(v.replace(',', '.')), else_ = lgDraft.some(r => r !== Q[0] && !r._unk && (r.k === 'med' || r.ml > 0 && (r.ml <= 30 || r.ml <= nv * 4) || bare));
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
  // «Corrigido.» only when something is different: a name that shows as it did was not understood, and what was already so is said to be so
  const was = lgDraft.map(r => [r, { ...r }]), shows = r => typeof mdClean === 'function' && r.k === 'med' ? mdClean(r) : r.name; vfApply(res, lgDraft); let no = false;
  for (const [r, o] of was) if (r.k === 'med' && r.name !== o.name && shows(r) === shows(o)) { r.name = o.name; no = true; }
  if (was.length === lgDraft.length && was.every(([r, o]) => [...new Set([...Object.keys(r), ...Object.keys(o)])].every(f => f[0] === '_' && f !== '_hq' || (r[f] || null) === (o[f] || null)))) { for (const [r, o] of was) { for (const f in r) delete r[f]; Object.assign(r, o); } if (no) return vfWhich(); toast(tr('Já está assim.')); lgSheet(); return true; }
  lgCtx.edited = true; lgCtx.vfix = (lgCtx.vfix || 0) + 1;
  // (a dose said is only offered: on the screen it is still to be chosen, and that is what is said)
  const dose = !res.del.length && was.every(([r, o]) => ['name', 'ts', 'end', 'ml', 'note'].every(f => (r[f] || null) === (o[f] || null)) && (r.k !== 'med' ? !res.set.some(x => lgDraft[x.i] === r) : (r.dose || '') === (o.dose || '') || typeof mdOk === 'function' && !mdOk(r)));
  toast(res.del.length && !res.set.length ? tr('Tirei.') : dose ? tr('Falta a dose. Escolhe-a no ecrã.') : tr('Corrigido.'));
  lgSheet(); return true;
}
if (typeof EXTRA_ACTIONS === 'object') Object.assign(EXTRA_ACTIONS, {
  // "Corrigir a falar" on the confirmation: one short answer
  vfmic() { if (typeof micStart !== 'function') return; micStart({ btn: null, input: null, quiet: true, onEnd(text) { if (text && !vfAnswer(text)) { const y = lgYesNo(text); if (y === true && $('#sheet [data-a="lgsave"]')) EXTRA_ACTIONS.lgsave(); } } }); }
});
// ---------- correcting what is already saved, written or said in the bar (104, T-07 and T-55) ----------
// "engano, era cocó", "afinal foram 120", "o último biberão foi às 10h30, não às 11", "apaga o último registo": the
// record it speaks of is shown as it is and as it would be, and only "Corrigir" (or "Apagar") changes it, with "Anular"
// after. The words are read with the same rules as a correction on the confirmation (vfProbe). When no record fits,
// nothing changes and the app says so. "É um registo novo" reads the sentence the usual way.
const SC_W = {
  pt: {
    strong: /^(?:(?:ups|oops|opa|ai|ah|oh|desculpa|desculpem|nao)[\s,.!]+)*(?:(?:foi|houve|ha) (?:um )?)?(?:engano(?: meu)?|enganei-me|enganei|enganamo-nos|errei|erro(?: meu)?|errado|esta (?:errado|mal)|correcao|(?:muda|altera)(?=\s(?:o|a) (?:ultim[oa]|\S+ (?:de|das?) ).*\s(?:para|pra)\s)|corrige|corrigir|corrijo|retifico|emenda|emendar|quero corrigir)\b[\s,.:;!-]*/,
    mid: 'afinal|alias|na verdade', weak: /^(?:(?:ups|oops|ah|oh)[\s,.!]+)?(?:afinal(?: de contas)?|alias|desculpa|perdao|na verdade|na realidade|ou melhor|melhor dizendo|quer dizer|nao(?=\s*,))[\s,.:;!-]+/,
    cop: '(?:foi|foram|era|eram|tinha|teve)', did: /^(?:tinha|teve)\s/, off: /^(?:tira|deita fora)\b/, not: 'nao', also: /\btambem\b/, inst: '(?:em vez|ao contrario|no lugar) d[aeo]s?', last: /\b(ultim[ao]|anterior|de ha pouco|que (?:acabei|registei|escrevi|guardei|pus))\b/, rec: /\b(registos?|registros?|isso|isto|esse|este|que (?:acabei|registei|escrevi|guardei|pus))\b/,
    del: /^(?:(?:ups|nao|engano|enganei-me|por favor|podes)[\s,.!]+)*(?:apaga|apagar|apague|elimina|eliminar|remove|remover|anula|anular|deita fora|tira|desfaz)\b/, end: /\b(acordou|acabou|terminou|ate as|parou)\b/, all: /\b(tudo|todos|todas)\b/
  },
  en: {
    strong: /^(?:(?:oops|ah|oh|sorry|no|wait)[\s,.!]+)*(?:(?:that was |it was |it's )?(?:a )?mistake|my mistake|wrong|that's wrong|correction|correct(?: that)?|i got it wrong|i was wrong|fix that|change that|change(?=\s(?:the last|my last|yesterday's|the \S+ (?:from|of|at)) .*\sto\s))\b[\s,.:;!-]*/,
    mid: 'actually|in fact', weak: /^(?:(?:oops|ah|oh)[\s,.!]+)?(?:actually|sorry|i mean|i meant|rather|in fact|wait|no(?=\s*,))[\s,.:;!-]+/,
    cop: "(?:it was|that was|it were|they were|there were|was|were|it's|is|had)", did: /^had\s/, off: /^remove\b/, not: 'not', also: /\b(also|too)\b/, inst: 'instead of|rather than', last: /\b(last|latest|previous|that i just)\b/, rec: /\b(records?|entry|log|that|this|it|one)\b/,
    del: /^(?:(?:oops|no|sorry|please|mistake)[\s,.!]+)*(?:delete|remove|erase|undo|scrap)\b/, end: /\b(woke|ended|finished|stopped|until)\b/, all: /\b(all|everything)\b/
  },
  es: {
    strong: /^(?:(?:uy|ups|ah|oh|perdon|no)[\s,.!]+)*(?:(?:fue|hubo) (?:un )?)?(?:error(?: mio)?|me equivoque|me he equivocado|equivocado|esta mal|correccion|cambia(?=\s(?:el|la) (?:ultim[oa]|\S+ del?) .*\s(?:a|por)\s)|corrige|corregir|corrijo)\b[\s,.:;!-]*/,
    mid: 'al final|en realidad', weak: /^(?:(?:uy|ups|ah|oh)[\s,.!]+)?(?:al final|en realidad|perdon|perdona|mejor dicho|quiero decir|digo|no(?=\s*,))[\s,.:;!-]+/,
    cop: '(?:fue|fueron|era|eran|tenia|tuvo|es|son)', did: /^(?:tenia|tuvo)\s/, off: /^(?:quita|quitar)\b/, not: 'no', also: /\btambien\b/, inst: 'en (?:vez|lugar) de(?: las?|l)?', last: /\b(ultim[ao]|anterior|que (?:acabo|registre|escribi|guarde))\b/, rec: /\b(registros?|eso|esto|ese|este|que (?:acabo|registre|escribi|guarde))\b/,
    del: /^(?:(?:uy|ups|no|error|por favor)[\s,.!]+)*(?:borra|borrar|elimina|eliminar|quita|quitar|anula|anular|deshaz)\b/, end: /\b(se desperto|desperto|acabo|termino|hasta)\b/, all: /\b(todo|todos|todas)\b/
  },
  fr: {
    strong: /^(?:(?:oups|ah|oh|pardon|non|desole|desolee)[\s,.!]+)*(?:(?:c'est|c'etait|j'ai fait) (?:une )?)?(?:erreur(?: de ma part)?|je me suis trompee?|faux|correction|change(?=\s(?:le|la) (?:derniere?|\S+ d(?:e|u|'hier)).*\s(?:a|en|par)\s)|corrige|corriger)\b[\s,.:;!-]*/,
    mid: 'en fait|finalement', weak: /^(?:(?:oups|ah|oh)[\s,.!]+)?(?:en fait|finalement|pardon|plutot|je veux dire|en realite|non(?=\s*,))[\s,.:;!-]+/,
    cop: "(?:c'etait|c'est|c'etaient|il y avait|etait|etaient|il y en avait|avait|a ete|est)", did: /^avait\s/, off: /^(?:enleve|enlever)\b/, not: '(?:et )?(?:pas|non)', also: /\baussi\b/, inst: "au lieu d(?:e la|es?|u|')", last: /\b(derniere?|precedente?|que je viens)\b/, rec: /\b(enregistrements?|entree|ca|cela|ceci|que je viens)\b/,
    del: /^(?:(?:oups|non|erreur|stp)[\s,.!]+)*(?:efface|effacer|supprime|supprimer|enleve|enlever|annule|annuler)\b/, end: /\b(s'est reveillee?|reveillee?|fini|termine|jusqu)\b/, all: /\b(tout|tous|toutes)\b/
  }
};
const SC_IS = { pt: '(?:e|sao)', en: "(?:is|are|it is)", es: '(?:es|son)', fr: "(?:c'est|ce sont|sont|est)" };
const SC_KINDS = ['feed', 'nappy', 'sleep', 'temp', 'med', 'pump', 'growth', 'tummy', 'sym', 'note'];
let SC = null, scPass = false;
const scNorm = s => lgNorm(s).replace(/[^a-z0-9' -]/g, ' ');
// the kinds of record a text names ("o último biberão", "era cocó"), in the order said
function scKinds(L, t) {
  const W = scNorm(t).split(/\s+/).filter(w => w && !/^\d*(ml|mililitros?|millilitres?|oz)$/.test(w)), out = [];
  for (let i = 0; i < W.length; i++) { let k = lgKindW(L, W[i]); if (!k && W[i + 1]) k = lgKindW(L, W[i] + ' ' + W[i + 1]); if (k === 'woke') k = 'sleep'; if (k && !out.includes(k)) out.push(k); }
  if (out.includes('med') && !out.includes('solid') && W.some(w => /^cremes?$/.test(w))) out.push('solid'); // "o creme": the one for the skin or the one that was eaten
  // "o xixi", "a mama" are kinds; the unit of an amount and the milk of a bottle are values
  return L.bm.test(' ' + W.join(' ') + ' ') ? out.filter(k => k !== 'breast' || out.length === 1).map(k => k === 'breast' ? 'bottle' : k) : out;
}
const SC_SMALL = /^(quarto|quarter|cuarto|quart|past|menos|less|moins|so|apenas|mesmo|foi|foram|era|eram|e|sao|is|are|s|es|son|est|sont|only|just|it|was|were|solo|fue|fueron|eran|seulement|c|etait|leite|leche|milk|lait|lado|side|cote|mama|peito|breast|pecho|sein|hoje|cerca|volta|por|min|ml|mg|mcg|ui|iu|the|los|las|nao|not|no|pas|hora|horas|hour|heure|dose|dosis|para|pour|to|for)$/;
// the words that are neither a value nor a little word: "sangue" in "o cocó tinha sangue"
function scExtra(L, t) {
  const NW = (NLU_NUM[lgLc(L)] || NLU_NUM.pt).w, VAL = [L.left, L.right, L.both, L.wet, L.dirty, L.bm, L.fo, L.med, ...Object.values(L.col), ...Object.values(L.cons)], out = []; let val = 0;
  for (const w of scNorm(t).split(/\s+/).filter(Boolean)) {
    if (/^(sangue|sangre|sang|blood\w*)$/.test(w)) { out.push(w); continue; } // blood is never only a colour
    if (/^\d/.test(w) || NW[w] != null || VAL.some(re => re.test(' ' + w + ' '))) { val++; continue; }
    if (LG_LINK.test(w) || L.fillers.test(w) || LG_TW.test(w) || PREP0.test(w) || LG_UNIT.test(w) || LG_WHENW[lgLc(L)].test(w) || SC_SMALL.test(w)) continue;
    out.push(w);
  }
  out.val = val; return out;
}
// only values and little words, no action: "foram 120", "era na direita", "foi às 10h30"
const scValues = (L, t) => { const e = scExtra(L, t); return e.val > 0 && e.every(w => /^(is|est|a|had|tinha|teve|esta)$/.test(w)); };
// the hour said in a few words: { ts, exact } (exact: minutes were said), or null
function scAt(L, s) {
  // "das 5", "de las 5", "de 5h", "of 5": the hour it was at
  const lc = lgLc(L), T = { pt: ['das|da(?= 1\\b)|do(?= meio)|de(?=\\s?\\d{1,2}[h:])', 'às'], es: ['de las|de la(?= 1\\b)|del(?= medio)', 'a las'], en: ['of|from', 'at'], fr: ["de|du(?= midi)|d'", 'à'] }[lc];
  s = lgSwap(vozFix(String(s), LANG), new RegExp(`\\b(?:${T[0]})\\s?(?=\\d{1,2}(?!\\d|[.,]\\d| ?(?:ml|min|mg|kg|gotas|drops|gouttes)))`, 'g'), () => T[1] + ' ');
  if (lc === 'en') s = lgSwap(s, /(?<!\b(?:at|around|about|by) )\b(?=\d{1,2}(?::\d\d)? ?(?:am|pm|o'clock)\b)/g, () => 'at ');
  const n = lgNorm(lgForms(s, L)), tm = lgTime(L, lc === 'en' ? lgEnClock(n) : n, Date.now());
  if (tm.ts != null && !tm.dayOnly && tm.clk) return { ts: tm.ts, day: tm.day, fx: tm.fx, exact: new Date(tm.ts).getMinutes() !== 0 };
  return tm.day != null ? { day: tm.day } : null;
}
// is this record the one of that hour ("das 5" is 5:00 give or take, in the morning or in the afternoon) or of that day
function scIsAt(r, at) {
  if (!at) return true; if (at.day != null && day0(r.ts) !== day0(at.day)) return false; if (at.ts == null) return true;
  const m = x => { const d = new Date(x); return d.getHours() * 60 + d.getMinutes(); }, lim = at.exact ? 10 : 29;
  return [r.ts, r.k === 'sleep' && r.end ? r.end : r.ts].some(x => [0, 720].some(h => { if (h && at.fx) return false; const q = Math.abs(m(x) - m(at.ts) - h) % 1440; return Math.min(q, 1440 - q) <= lim; }));
}
// "o brufen de ontem", "yesterday's bottle", "le biberon d'hier soir", "o biberão da manhã": the day, or the part of it, says WHICH record it is and is
// taken out of the sentence. After "foi" it is a value ("afinal foi ontem") and stays. { is(ts), rest } or null
const SC_DAY = {
  pt: { g: '(?:de|do|da)', b: 'antes de ontem|anteontem', y: 'ontem', t: 'hoje', w: ['domingo', 'segunda(?:[- ]feira)?', 'terca(?:[- ]feira)?', 'quarta(?:[- ]feira)?', 'quinta(?:[- ]feira)?', 'sexta(?:[- ]feira)?', 'sabado'], j: '(?:a|de|da|pela)', p: ['madrugada', 'manha', 'tarde', 'noite'], pg: '(?:da|desta|de)', to: 'para|pra', one: null },
  en: { g: '(?:from|of)', b: 'the day before yesterday', y: 'yesterday', t: 'today', w: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], j: '(?:in the)?', p: ['early morning', 'morning', 'afternoon', 'evening|night'], pg: '(?:from|of) (?:the|this)', to: 'to|into', one: "last night(?:'s)?" },
  es: { g: '(?:de|del)', b: 'anteayer|antes de ayer', y: 'ayer', t: 'hoy', w: ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'], j: '(?:por la|de la|en la)', p: ['madrugada', 'manana', 'tarde', 'noche'], pg: '(?:de la|de esta|de)', to: 'a(?! las?\\b)|para|por', one: 'de anoche' },
  fr: { g: "(?:de|du|d')", b: 'avant-hier', y: 'hier', t: "aujourd'hui", w: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], j: "(?:au|dans l')?", p: ['petit matin', 'matin', 'apres-midi', 'soir|nuit'], pg: "(?:du|de ce|de cet|de cette|de la|de l'|de l’)", to: 'a(?! \\d{1,2} ?h)|en|par|pour', one: null }
};
const SC_PART = [[0, 7], [5, 12.5], [12, 20], [18, 30]]; // hours of the day; the night goes on to 6 of the next day
const SC_FORM = /\b(xaropes?|jarabe|syrup|sirop|gotas?|drops?|gouttes?|pomadas?|ointment|pommade|cremes?|cremas?|cream|supositorios?|suppositor(?:y|ies)|suppositoires?|comprimidos?|tablets?|pills?|comprimes?|saquetas?|sachets?|sobres?)\b/;
function scDay(L, s, strong) {
  // "o sono da noite" is a kind of sleep, not a part of the day: only the day said besides it counts
  { const g = SC_NIGHT.exec(lgFlatS(s)); if (g && g[0].length > 5) { const d = scDay(L, s.slice(0, g.index) + '§' + s.slice(g.index + g[0].length), strong); return d && { is: d.is, rest: d.rest.replace('§', s.slice(g.index, g.index + g[0].length)) }; } }
  const lc = lgLc(L), D = SC_DAY[lc], F = lgFlatS(s), DW = `(${D.b})|(${D.y})|(${D.t})|(${D.w.join('|')})`, P = `(?:\\s?${D.j}\\s?(${D.p.join('|')}))?`, now = new Date(), t0 = day0(Date.now());
  const cut = (m, n) => (s.slice(0, m.index) + ' ' + s.slice(m.index + n)).replace(/\s+/g, ' ').trim(), cop = new RegExp(`(?:^|\\s)${SC_W[lc].cop}\\s*$`);
  const part = w => w ? D.p.findIndex(x => new RegExp(`^(?:${x})$`).test(w)) : -1;
  const range = (d, h) => { const a = new Date(d), z = new Date(d); if (h < 0) z.setDate(z.getDate() + 1); else { a.setHours(0, SC_PART[h][0] * 60); z.setHours(0, SC_PART[h][1] * 60); } return ts => ts >= a.getTime() && ts < z.getTime(); };
  const ago = n => { const d = new Date(t0); d.setDate(d.getDate() - n); return d.getTime(); };
  const day = m => m[1] ? ago(2) : m[2] ? ago(1) : m[3] ? t0 : ago((now.getDay() - D.w.findIndex(x => new RegExp(`^(?:${x})$`).test(m[4])) + 7) % 7 || 7);
  // "de há dois dias", "from two days ago"
  { const NW = (NLU_NUM[lc] || NLU_NUM.pt).w, N = `(\\d{1,2}|${Object.keys(NW).filter(w => /^[a-z]+$/.test(w) && NW[w] >= 1 && NW[w] <= 9).join('|')})`, g = new RegExp({ pt: `(?<![a-z])(?:de )?(?:ha|faz) ${N} dias?`, es: `(?<![a-z])(?:de )?hace ${N} dias?`, en: `(?<![a-z])(?:(?:from|of) )?${N} days? ago`, fr: `(?<![a-z])(?:d'|de )?il y a ${N} jours?` }[lc] + '(?![a-z])').exec(F);
    if (g && !cop.test(F.slice(0, g.index))) { const n = /^\d/.test(g[1]) ? +g[1] : NW[g[1]]; return { is: range(ago(n), -1), rest: cut(g, g[0].length) }; } }
  // "do dia 20", "from the 20th"
  { const g = new RegExp({ pt: '(?<![a-z])d[eo] dia (\\d{1,2})', es: '(?<![a-z])del? dia (\\d{1,2})', en: '(?<![a-z])(?:from|of) the (\\d{1,2})(?:st|nd|rd|th)', fr: '(?<![a-z])du (\\d{1,2})(?! ?h| ?ml)' }[lc] + '(?![\\d:.,a-z])').exec(F); if (g && !cop.test(F.slice(0, g.index)) && +g[1] >= 1 && +g[1] <= 31) for (let n = 0; n < 31; n++) if (new Date(ago(n)).getDate() === +g[1]) return { is: range(ago(n), -1), rest: cut(g, g[0].length) }; }
  let m;
  // "da manhã de ontem", "yesterday's morning bottle", "du matin d'hier": the part of the day said before it
  if (lc !== 'en' && (m = new RegExp(`(?<![a-z])${D.pg}\\s?(${D.p.join('|')})\\s(?:${D.g}\\s?)?(?:${DW})(?![a-z'-])`).exec(F)) && !cop.test(F.slice(0, m.index))) return { is: range(day(m.slice(1)), part(m[1])), rest: cut(m, m[0].length) };
  if (lc === 'en' && (m = new RegExp(`(?<![a-z])(?:${DW})'s (${D.p.join('|')})(?= [a-z])`).exec(F))) return { is: range(day(m), part(m[5])), rest: cut(m, m[0].length) };
  if (lc === 'en' && (m = new RegExp(`(?<![a-z])(?:from|of) the (${D.p.join('|')}) (?:of )?(?:${DW})(?![a-z'])`).exec(F))) return { is: range(day(m.slice(1)), part(m[1])), rest: cut(m, m[0].length) };
  if (lc === 'en' && (m = new RegExp(`(?<![a-z])the (${D.p.join('|')}) ([a-z][a-z -]{2,24}?) (?:from|of) (?:${DW})(?![a-z'])`).exec(F))) return { is: range(day(m.slice(2)), part(m[1])), rest: (s.slice(0, m.index) + 'the ' + m[2] + s.slice(m.index + m[0].length)).trim() };
  // (the one of today, and only when there is none, the one of yesterday)
  const near = (h, only) => { const f = range(t0, h); if (!only) f.or = range(ago(1), h); return f; };
  if (lc === 'en' && (m = new RegExp(`(?<![a-z])(?:the|my|this|that) (${D.p.join('|')})(?= (?!sleep|to |was |is |at )[a-z])`).exec(F))) return { is: near(part(m[1]), /^this/.test(m[0])), rest: cut(m, m[0].length) };
  if (D.one && (m = new RegExp(`(?<![a-z])(?:(?:from|of) )?${D.one}(?![a-z])`).exec(F)) && !cop.test(F.slice(0, m.index))) return { is: range(ago(1), 3), rest: cut(m, m[0].length) };
  if (lc === 'en' && (m = new RegExp(`(?<![a-z])(?:${DW})(?: (${D.p.join('|')}))?'s(?![a-z])`).exec(F))) return { is: range(day(m), part(m[5])), rest: cut(m, m[0].length) };
  if (lc === 'en' && (m = new RegExp(`(?<![a-z])this (${D.p.join('|')})'s(?![a-z])`).exec(F))) return { is: range(t0, part(m[1])), rest: cut(m, m[0].length) };
  if ((m = new RegExp(`(?<![a-z])${D.g}\\s?(?:${DW})${P}(?![a-z'-])`).exec(F)) && !cop.test(F.slice(0, m.index))) return { is: range(day(m), part(m[5])), rest: cut(m, m[0].length) };
  // "corrige o brufen ontem para 3 ml": before the new value, it is not the new value
  if (strong && (m = new RegExp(`(?<![a-z])(?:${DW})${P}(?=\\s(?:${D.to})\\s)`).exec(F)) && m.index > 2 && !cop.test(F.slice(0, m.index))) return { is: range(day(m), part(m[5])), rest: cut(m, m[0].length) };
  // "o biberão da manhã", but "às 9 da manhã" is an hour and "o sono da noite" a kind of sleep
  if ((m = new RegExp(`(?<!\\d ?(?:h|horas?|hours?|heures?|o'clock|h ?\\d\\d|:\\d\\d)? ?)(?<![a-z])${D.pg}\\s?(${D.p.join('|')})(?![a-z-])`).exec(F)) && !cop.test(F.slice(0, m.index)) && !(part(m[1]) === 3 && scKinds(L, F.slice(0, m.index)).includes('sleep'))) return { is: near(part(m[1]), /^(?:desta|de esta|de ce)|this/.test(m[0])), rest: cut(m, m[0].length) };
  return null;
}
// The hour inside what is spoken of, taken out of the sentence: { at, rest } or null
function scWhich(L, rest, Q) {
  const lc = lgLc(L), tryIt = s => {
    const F = lgFlatS(s), H = "(?:\\d{1,2}(?:[h:.]\\d{2}|h)?(?:\\s?(?:am|pm|horas?|hours?|heures?|h|o'clock))?(?:\\s(?:da|de la|du|in the|of the)\\s(?:manha|tarde|noite|madrugada|manana|noche|matin|soir|morning|afternoon|evening))?|meio[- ]dia|meia[- ]noite|midday|noon|midnight|mediodia|medianoche|midi|minuit)";
    let m = new RegExp(`^([^,;.\\d]{2,40}?)\\s((?:das|da|as|ao|a|de las|de la|a las|del|at|from|of|de|d')\\s?${H})\\s(?=(?:${Q.cop}|para|pra|to|a|en)\\s)`).exec(F);
    if (m && scKinds(L, m[1]).length + scMeds(m[1]).length) return { at: scAt(L, m[2]), rest: s.slice(0, m[1].length) + ' ' + s.slice(m[0].length) };
    // "corrige o biberão das 5 para 100 ml"
    if (lc === 'en' && (m = new RegExp(`^(the\\s)?(${H})\\s([^,;.\\d]{2,30}?)\\s(?=(?:${Q.cop}|para|pra|to|a|en)\\s)`).exec(F)) && scKinds(L, m[3]).length + scMeds(m[3]).length) return { at: scAt(L, 'at ' + m[2]), rest: 'the ' + m[3] + ' ' + s.slice(m[0].length) };
    return null;
  };
  let w = tryIt(rest); if (!w) { const v = vozFix(rest, LANG); if (v !== rest) w = tryIt(v); }
  return w && w.at ? w : null;
}
// The medicines named in a few words, each one as nluMedAsk reads it (the same names as in a question)
// (a medicine the voice knows and the list of names does not, "a dipirona", is still that one: without it, "apaga a dipirona"
// spoke of any medicine and proposed another)
const SC_GENMED = /^(?:remedios?|medicamentos?|medicin[ae]s?|medicaments?|medications?|meds?|medicacao|medicacion|doses?|dosis|toma|vitaminas?|vitamins?|vitamines?|antibiotic\w*|suplementos?|supplements?|\d.*)$/;
function scMeds(s) { const A = scMeds0(s).filter(x => !x.toks.every(t => /^cremes?(?: nao\b.*)?$/.test(t.join(' ')))); if (A.length) return A; const L = lgL(), w = scNorm(s).split(' ').filter(w => w && lgKindW(L, w) === 'med' && !SC_GENMED.test(w) && !SC_FORM.test(w) && !/^cremes?$/.test(w) && !L.starters.test(w)); return w.map(x => ({ q: x, toks: [[x]], near: [] })); }
const SC_MED_QUAL = /^(?:fisiologic\w*|oral|nasal|rectal|topico?|oftalmic\w*|infantil|pediatric\w*|adult\w*|forte?|plus|max|junior|baby|kids|extra|rapid|retard|ultra|d\d?|c|b\d+|k\d?|e|a|zinc|zinco|ferro|iron|hierro|fer|salin\w*|hipertonic\w*|isotonic\w*)$/;
function scMeds0(s) {
  if (typeof nluMedAsk !== 'function') return []; const names = [...new Set([...list('med').map(r => r.name), ...lgMeds().map(m => m.name)].filter(Boolean))], m = nluMedAsk(String(s), names);
  const trim = t => {
    if (names.some(x => nluMedIs(x, { toks: [t], q: m.q }))) return t;
    if (t.length > 1) {
      const hit = names.map(x => nluMedFull(x)).filter(fx => fx.length && fx.every(w => t.includes(w))).sort((a, b) => b.length - a.length)[0];
      if (hit && t.filter(w => !hit.includes(w)).every(w => !SC_MED_QUAL.test(w) && !(typeof NLU_MED_KNOWN !== 'undefined' && NLU_MED_KNOWN.has(w)))) return hit;
    }
    return t;
  };
  const toks = m ? m.toks.map(trim) : [];
  if (m && (!m.unsure || lgL().med.test(' ' + lgNorm(m.q) + ' ') || names.some(x => nluMedIs(x, { toks, q: m.q })))) return toks.map(t => ({ toks: [t], q: m.q }));
  if (typeof mdNamed === 'function') { const md = mdNamed(String(s)).list.filter(x => !x.odd); if (md.length) return md.map(x => ({ q: x.name, toks: [nluMedFull(x.name)] })).filter(x => x.toks[0].length); }
  return [];
}
const SC_FIRST = /(?<![a-z])(?:primeir[oa]|primer[oa]?|first|premiere?)(?![a-z])/;
const SC_BACK = /\b(?:penultim[ao]s?|(?:antes d[oa]|anterior a[ol]?|antes del?(?: la)?|before the|avant (?:le|la)) (?:ultim[ao]|last|derniere?)|before last|last but one|second (?:to )?last|(?:l')?avant-derniere?)\b/;
// What a sentence of the bar corrects, or null when it is not a correction: { del } or { x, old, kinds, soft }
function scRead(text) {
  if (/^(?:(?:ele|ela|o bebe|a bebe) )?(?:esta|ficou) mal (?:d[aoe]s? |com |dispost)/.test(lgFlatS(String(text || '').trim()))) return null; // ("está mal da barriga" is how the baby is)
  if (/^(?:enganei|enganamos|enganou|engane|enganamos) (?:a |la )?(?:fome|hambre)\b/.test(lgFlatS(String(text || '').trim()))) return null; // ("enganei a fome" is no mistake)
  const L = lgL(), lc = lgLc(L), Q = SC_W[lc], t = String(text || '').normalize('NFC').trim(); if (!t || /\?\s*$/.test(t) || t.split(/\s+/).length > 26) return null;
  const f = lgFlatS(t); let m;
  if (/^(?:nao|no|ne)\s+(?:me |l[eoa]s? )?(?:apag|elimin|remov|anul|tir|borr|quit|supprim|effac|enlev|delete|erase|deshag|desfa)/.test(f)) return { del: true, not: true, kinds: [], text: t, x: '' }; // "não apagar o biberão"
  if ((m = Q.del.exec(f))) {
    const r = f.slice(m[0].length).replace(/^[\s,]+/, ''), kinds = scKinds(L, r);
    if (Q.all.test(r) || !kinds.length && /\d+ ?(?:ml|min)/.test(r) || /\b(?:leite|leche|milk|lait)\b/.test(r) && !Q.last.test(r)) return null; // "tira leite" is not to delete
    // "enlevé la tétine", "tira a fralda, tinha cocó": what was done to the baby, not a record to delete. The verbs that
    // also mean "take off" need the record to be said ("o último", "o registo"), and what comes after a noun is a new sentence
    if (/^(?:\S+[\s,.!]+)*?enlevée?s?\b/i.test(t) && !/^(?:\S+[\s,.!]+)*?enlève/i.test(t)) return null;
    const verb = m[0].trim().split(/[\s,.!]+/).slice(-2).join(' ');
    if ((Q.off.test(verb) || Q.off.test(verb.split(' ').pop())) && !Q.last.test(r) && !Q.rec.test(r) && !scMeds(r).length) return null;
    // "elimina a vitamina D das 10h, não chegou a ser dada": why, after the comma
    { const g = /^([^,;.]{3,})[,;.]\s*(?:porque |pois |ja que |because |porque |car |parce que )?(?:nao|not|it was|was|wasn't|he |she |no |n'|elle |il |esta|era|foi|e que|fue|es que)\b/.exec(r); if (g && (scKinds(L, g[1]).length || scMeds(g[1]).length)) return { del: true, kinds: scKinds(L, g[1]), text: t, x: g[1] }; }
    if (/[a-z][,;.]\s*[a-z]/.test(r) || new RegExp(`\\s${Q.cop}\\s`).test(' ' + r + ' ') && !Q.rec.test(r)) return null;
    return Q.last.test(r) || Q.rec.test(r) || kinds.length || scMeds(r).length || scAt(L, r) || !r ? { del: true, kinds, text: t, x: r } : null;
  }
  let rest = t, strong = false, weak = false, swap = false;
  for (let g = 0; g < 4; g++) { const fr = lgFlatS(rest); if ((m = Q.strong.exec(fr)) && m[0]) { strong = true; rest = rest.slice(m[0].length); } else if ((m = Q.weak.exec(fr)) && m[0]) { weak = true; rest = rest.slice(m[0].length); } else break; }
  rest = rest.replace(/^[\s,.;:!-]+|[\s.!]+$/g, ''); if (!rest) return null;
  // "a fralda afinal foi às 11h30": the word in the middle, right after what it speaks of
  if (!strong && !weak && (m = new RegExp(`^([^,;.\\d]{2,30}?)[,\\s]+(?:${Q.mid})[,\\s]+(?=${Q.cop}\\s)`).exec(lgFlatS(rest))) && scKinds(L, m[1]).length && !L.starters.test(m[1].split(' ')[0])) { weak = true; rest = rest.slice(0, m[1].length) + ' ' + rest.slice(m[0].length); }
  // "o biberão das 5 foi 100 ml", "the 5 o'clock bottle was 100": the hour says which record it is, not what changes
  // "é 5 e não 50", "não é brufen, é paracetamol": said in the present, only when the wrong value is said too
  let back = 0; { const g = SC_BACK.exec(lgFlatS(rest)); if (g) { back = 1; rest = (rest.slice(0, g.index) + ' ' + rest.slice(g.index + g[0].length)).replace(/\s+/g, ' ').trim(); } }
  const CO = `(?:${Q.cop}|${SC_IS[lc]})`; let which = null, when = null; { const d = strong || weak || Q.last.test(lgFlatS(rest)) || new RegExp(`\\s${Q.cop}\\s`).test(lgFlatS(rest)) ? scDay(L, rest, strong) : null; if (d && d.rest) { when = d.is; rest = d.rest; } const w = scWhich(L, rest, Q); if (w) { which = w.at; rest = w.rest; } }
  let first = false; { const g = when && SC_FIRST.exec(lgFlatS(rest)); if (g) { first = true; rest = (rest.slice(0, g.index) + ' ' + rest.slice(g.index + g[0].length)).replace(/\s+/g, ' ').trim(); } } // "o primeiro biberão de hoje"
  const F = lgFlatS(rest); let x = rest, old = null, subj = '';
  // "o último biberão foi às 10h30": what it speaks of, before "foi"
  { const s = new RegExp(`^((?:(?:o|a|os|as|the|el|la|los|las|le|les|l')\\s?)?[^,;.\\d]{2,40}?)\\s${Q.cop}\\s`).exec(F); if (s && scKinds(L, s[1]).length && !L.starters.test(s[1].split(' ')[0])) subj = s[1]; else if (s && Q.last.test(s[1])) subj = s[1]; }
  const cut = (i, n) => rest.slice(i, n);
  if ((m = new RegExp(`^(.*?)(?:^|\\s)${lc === 'en' ? "(?:it )?(?:was not|wasn't|were not|weren't|is not|isn't|it's not|not)" : lc === 'fr' ? "(?:ce )?(?:n'etait pas|n'etaient pas|n'est pas|pas)" : `${Q.not} ${CO}`}\\s(.+?)[,;.]?\\s(?:(?:mas|e|pero|sino|but|mais|et)\\s)?(?:sim\\s)?${CO}\\s(.+)$`).exec(F))) { const a = F.length - m[3].length, b = m.index + m[0].indexOf(m[2], m[1].length + 3); swap = true; old = cut(b, b + m[2].length); x = cut(a); if (m[1].trim()) subj = subj || m[1]; }
  else if ((m = new RegExp(`^(?:${Q.inst})\\s?(.+?)[,;]?\\s(${Q.cop}\\s.+)$`).exec(F))) { swap = true; old = cut(m[0].length - m[2].length - 1 - m[1].length - 0, m[0].length - m[2].length - 1).replace(/[,;]$/, ''); x = cut(F.length - m[2].length); }
  else if ((m = new RegExp(`^(.+?)[,;]?\\s(?:(?:e|y|and|et)\\s)?(?:${Q.not}\\s(?:${CO}\\s)?|(?:${Q.inst})\\s?)(.+)$`).exec(F)) && m[1].trim()) { old = cut(F.length - m[2].length); x = cut(0, m[1].length); }
  // "corrige o paracetamol para quatro ml", "to two and a half": what it speaks of, and the amount it should have
  let val = false; if (strong && !old && !subj) { const NW = (NLU_NUM[lc] || NLU_NUM.pt).w, v = new RegExp(`^(.+?)\\s(?:para|pra|por|to|into|a|en|par)\\s((?:cerca de |about |uns |unas |environ )?(?:\\d|(?:${Object.keys(NW).filter(w => /^[a-z' -]+$/.test(w)).join('|')}|mei[oa]|medi[oa]|half|une? demie?|demie?)(?![a-z])).*)$`).exec(F); if (v && scKinds(L, v[1]).length + scMeds(v[1]).length && !/(?:o'clock|hours?|horas?|heures?)$/.test(v[2]) && !/^\d{1,2}(?::\d\d| ?h(?![a-z])| ?(?:horas?|heures?|hours?|am|pm|o'clock))/.test(v[2])) { subj = rest.slice(0, v[1].length); x = rest.slice(F.length - v[2].length); val = true; } }
  // "corrige o paracetamol para brufen": the name it has, and the one it should have
  if (strong && !old && (m = /^(\D+?)\s(?:para|pra|por|to|a|en|par)\s(\D+)$/.exec(F)) && scMeds(m[1]).length === 1 && scMeds('dei ' + m[2]).length === 1) { swap = true; old = rest.slice(0, m[1].length); x = rest.slice(F.length - m[2].length); subj = ''; }
  const copX = new RegExp(`^(?:${old ? CO : Q.cop})\\s`).test(lgFlatS(x)), hasCop = copX || !!subj, lastX = Q.last.test(subj) && hasCop, did = Q.did.test(lgFlatS(x) + ' ') && !subj;
  const F2 = val, values = scValues(L, x), kinds = scKinds(L, subj || x);
  if (!strong && !(weak && (hasCop || values)) && !(old && (hasCop || swap)) && !lastX && !(copX && values && !did)) {
    // "afinal mamou na direita": a correction only of a record of the same kind just made, and the person says
    if (!(weak && kinds.length && /^(afinal|al final|en realidad|actually|en fait|finalement|na verdade)/.test(f))) return null;
    return { x, old, kinds, soft: true, unsure: true, text: t, subj, which, when, also: Q.also.test(lgFlatS(x)) };
  }
  // without a word that says something was wrong ("engano", "afinal", "não às 11"), it may well be a new record
  const said = strong || weak || !!old;
  return { x, old, kinds, strong, val: F2, back, first, text: t, subj, which, when, also: Q.also.test(lgFlatS(x)), bare: !said, unsure: !said };
}
// the changes a value makes in one record: only what is different from what it has
function scChange(L, r, body, also, now) {
  if (r.k === 'med' && SC_HALFD.test(lgFlatS(String(body || '')).trim())) return { dose: LANG === 'en' ? '0.5 dose' : /dosis/.test(lgFlatS(body)) ? '0,5 dosis' : '0,5 dose' }; // "para meia dose": "dose" is part of the amount
  if (!body) return null; const lc = lgLc(L), Q = SC_W[lc], V = VC_W[lc], dose = r.k === 'med' ? '|dose|doses|dosis|dosagem|quantidade|cantidad|quantite|amount' : '', skip = new RegExp(`^(${V.skip}${dose}|tinha|teve|had|tenia|tuvo|avait|it)$`), lead = new RegExp(`^(${V.lead})$`);
  const toks = String(body).toLowerCase().replace(/[,.;:!?](?!\d)/g, ' ').split(/\s+/).filter(Boolean);
  let keep = toks.filter(w => !skip.test(w) && !skip.test(lgNorm(w)) && !Q.last.test(lgFlatS(w))); while (keep.length && lead.test(keep[0])) keep.shift();
  if (!keep.length) return null; const b = keep.join(' '), own = scKinds(L, b).includes(vfKind(r));
  let ch = null; for (const kw of vfWords(L, r)) { ch = vfProbe(L, kw, b, now, own, r); if (ch) break; }
  if (!ch && r.k === 'growth' && /^\s*(?:\S+\s){0,3}\d+(?:[.,]\d+)?/.test(b)) { const v = parseFloat((/\d+(?:[.,]\d+)?/.exec(b) || ['0'])[0].replace(',', '.')), f = r.kg != null ? 'kg' : r.hc != null && r.cm == null ? 'hc' : 'cm'; if (v > 0 && (f === 'kg' ? v < 26 : v >= 15 && v <= 130)) ch = { [f]: v }; }
  if (!ch && (r.k === 'note' || r.k === 'sym')) return null;
  if (!ch) return null;
  // the name is what is left without the little words, the units and the sides ("Paracetamol para", "Minutos direita")
  if (r.k === 'med' && ch.name != null) {
    const W = String(ch.name).split(/\s+/).filter(Boolean), real = w => (L.med.test(' ' + lgNorm(w) + ' ') || scExtra(L, w).length > 0) && !/^(dose|doses|dosis|medic\w*|remedio|gotas?|drops?|gouttes?)$/.test(scNorm(w).trim()) && !/^(minut\w*|min|muda|troca|change|cambia|poe|mete|set|mets|pon)$/.test(scNorm(w).trim()); while (W.length && !real(W[W.length - 1])) W.pop(); while (W.length && !real(W[0])) W.shift();
    if (!W.length) delete ch.name; else { ch.name = W.join(' '); ch.name = ch.name[0].toUpperCase() + ch.name.slice(1); if (typeof nluMedAsk === 'function') { const T = [...new Set(nluMedFull(ch.name))]; if (nluMedIs(r.name || '', { toks: [T] })) delete ch.name; } }
    if (!Object.keys(ch).length) return null;
  }
  // a medicine has neither sides nor minutes: what says them is about something else
  if (r.k === 'med' && (/\bmin(?:utos?|utes?)?\b/.test(scNorm(b)) || ch.dose == null && [L.left, L.right, L.both].some(re => re.test(' ' + scNorm(b) + ' ')))) return null;
  if (ch.name != null && (/\d/.test(ch.name) || L.med.test(' ' + lgNorm(ch.name) + ' ') && !scNorm(b).includes(scNorm(ch.name).trim()))) delete ch.name; // a number is never the name of a medicine
  // a time of the clock is the one nearest to the record's own ("às 10h30" of a record of 11:00 last night is 22:30)
  if (ch._at != null) {
    const tm = lgTime(L, lc === 'en' ? lgEnClock(lgNorm(lgForms(vozFix(b, LANG), L))) : lgNorm(lgForms(vozFix(b, LANG), L)), now);
    // "afinal foi ontem" is the same hour of that day; "foi de manhã" says no hour, and none is made up
    if (tm.ts == null || tm.dayOnly) { if (tm.day == null || tm.half) delete ch._at; else { const z = new Date(tm.day), q = new Date(r.ts); z.setHours(q.getHours(), q.getMinutes(), 0, 0); if (z.getTime() <= now + 60e3) ch._at = z.getTime(); else delete ch._at; } if (ch._at == null) return Object.keys(ch).length ? ch : null; }
    const atEnd = r.k === 'sleep' && r.end && Q.end.test(lgFlatS(body)), base = atEnd ? r.end : r.ts;
    if (tm.ts != null && tm.clk) { const c = []; for (let d = -1; d <= 1; d++) if (tm.day == null || !d) for (const h of tm.fx ? [0] : [0, 12]) { const q = new Date(tm.ts), z = new Date(tm.day != null ? tm.day : base); z.setDate(z.getDate() + d); z.setHours((q.getHours() + h) % 24, q.getMinutes(), 0, 0); if (z.getTime() <= now + 60e3) c.push(z.getTime()); } if (c.length) ch._at = c.sort((p, q) => { const w = tm.day != null ? base + (tm.day - day0(base)) : base; return Math.abs(p - w) - Math.abs(q - w); })[0]; }
    if (atEnd) { ch._end = ch._at; delete ch._at; }
    if (Math.floor((ch._end != null ? ch._end : ch._at) / MIN) === Math.floor(base / MIN)) { delete ch._at; delete ch._end; }
  }
  if (r.k === 'nappy' && also) { if ('w' in ch) ch.w = ch.w || r.w ? 1 : 0; if ('d' in ch) ch.d = ch.d || r.d ? 1 : 0; }
  if (ch.name != null) { const hit = lgMeds().find(x => lgNorm(x.name) === lgNorm(ch.name)); if (hit) { ch.mid = hit.id; ch.name = hit.name; } else if (r.mid) ch.mid = undefined; if (lgNorm(ch.name) === lgNorm(r.name)) { delete ch.name; delete ch.mid; } }
  if (r.k === 'med' && ch._len != null) delete ch._len;
  if (ch._len != null && (!r.end || Math.abs(ch._len - (r.end - r.ts)) < MIN)) delete ch._len;
  for (const k in ch) if (k[0] !== '_' && k !== 'mid' && (JSON.stringify(ch[k]) === JSON.stringify(r[k]) || !ch[k] && !r[k])) delete ch[k];
  return ch;
}
// the record with the change in it, and nothing else touched
const SC_MS = new WeakMap(); // a weight said with no unit ("2715"): asked about before it is kept (medidas.js)
function scApply(r, ch) {
  const o = { ...r }, c = { ...ch }, end = c._end, ms = c._ms; delete c._end; delete c._ms;
  if (c._at != null && r.k === 'sleep') { if (r.end && r.end <= c._at) o.end = c._at + (r.end - r.ts); o.ts = c._at; delete c._at; } // the start of a sleep: its end stays
  if (end != null) { if (end <= o.ts) return null; o.end = end; }
  const len = c._len; if (len != null && r.k === 'feed') { delete c._len; const sd = c.s0 ? (c.s0 !== c.s1 ? 'B' : c.s1) : lgSideOf(r), was = (r.lm || 0) + (r.rm || 0), m = Math.round(len / MIN); o.end = o.ts + len; if (c.lm || c.rm) { } else if (was > 0 && sd === 'B') { c.lm = Math.round(m * (r.lm || 0) / was); c.rm = m - c.lm; } else if (sd) { c.lm = sd === 'L' ? m : sd === 'B' ? Math.round(m / 2) : 0; c.rm = m - c.lm; } }
  vfApply({ del: [], set: [{ i: 0, ch: c }] }, [o]);
  if (o.k === 'nappy' && (o.w || o.d) && o.note === tr('Seca')) delete o.note;
  if (o.k === 'nappy' && !o.d && r.d) { delete o.col; delete o.cons; } // no poo: neither its colour nor how it was
  for (const k of Object.keys(o)) if (k[0] === '_' || o[k] === undefined) delete o[k];
  if (o.end != null && r.end != null && o.end > Date.now() + MIN) o.end = Date.now(); if (ms) SC_MS.set(o, ms);
  return o;
}
const scDiff = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => k !== 'u' && JSON.stringify(a[k]) !== JSON.stringify(b[k]));
// the saved records it may speak of, the last saved here first, then by time
function scRecs(q, now) {
  const last = (LS.get('lgLast', []) || []).map(id => recs.get(id)).filter(r => r && !r.x).reverse(), at = r => r.k === 'sleep' && r.end ? r.end : r.ts;
  const all = (q.kinds.includes('bath') ? ['bath'] : SC_KINDS).flatMap(k => list(k)).filter(r => r.ts && r.ts <= now + MIN && now - at(r) <= (q.when ? 32 : q.kinds.length ? 7 : 1) * DAY && (!q.when || q.when(r.ts) || r.k === 'sleep' && r.end && q.when(r.end))).sort((a, b) => at(b) - at(a)).slice(0, 60);
  if (!all.length && q.when && q.when.or) { q.when = q.when.or; return scRecs(q, now); }
  return [...new Set([...last.filter(r => !q.when || q.when(r.ts)), ...all])];
}
const scMore = (L, t) => { const Q = SC_W[lgLc(L)]; return scExtra(L, t).filter(w => (!L.starters.test(w) || /^(sym|note|bath)$/.test(lgKindW(L, w))) && !Q.last.test(w) && !Q.rec.test(w) && !Q.also.test(w) && !Q.end.test(w) && !/^(tinha|teve|had|tenia|tuvo|avait|s'est|s'etait|it's|o'clock|clock|oclock)$/.test(w)); };
// "é 5 e não 50" of a dose of 50 ml: the unit is the one the dose has
function scDose(r, q) {
  if (r.k !== 'med' || !r.dose || !q.old || typeof lgDoseHeard !== 'function') return null;
  const lc = lgLc(lgL()), NW = (NLU_NUM[lc] || NLU_NUM.pt).w, u = String(r.dose).replace(/^[\d.,\s/]+/, ''), n = s => parseFloat(String(s).replace(',', '.')), skip = new RegExp(`^(?:${VC_W[lc].skip})$`);
  // only a number, in figures or in words, after the little words
  const num = s => { const W = String(s).toLowerCase().replace(/’/g, "'").replace(/[,.;:!?]+(?=\s|$)/g, ' ').split(/\s+/).filter(Boolean); while (W.length && skip.test(W[0])) W.shift(); return W.length && W.every((w, i) => /^\d+(?:[.,]\d+)?$/.test(w) || NW[lgNorm(w)] != null || /^(?:mei[oa]|medi[oa]|half|demie?|v[ií]rgula|ponto|point|coma|punto|virgule)$/.test(w) || i && /^(?:e|y|and|et|a)$/.test(w)) ? lgDoseHeard(W.join(' ') + ' ' + u, r.dose) : null; };
  const o = u && num(q.old), x = o && num(q.x); return x && n(o) === n(r.dose) && n(x) !== n(o) ? [x, o] : null;
}
const SC_HALFD = /^(?:meia|media|half (?:a |the )?|(?:une )?demi[ -]?e?)\s?(?:doses?|dosis)$/;
// the amount said for a dose, with the halves put together: "três ml e meio" is 3,5 ml, "dois e meio" has the unit of the dose
function scVal(L, q, r) {
  const u = String(r.dose).replace(/^[\d.,\s/]+/, ''), s = q.x.replace(new RegExp(`^(?:${SC_W[lgLc(L)].cop})\\s`, 'i'), ''), w = vozFix(s, LANG); if (!u || scAt(L, q.x)) return null;
  if (SC_HALFD.test(lgFlatS(s))) return s; // "meia dose"
  const half = /(?:^|\s)(?:e|y|and|et)\s(?:mei[oa]|medi[oa]|(?:a )?half|demie?)$/.test(lgFlatS(w)), num = /^\d+(?:[.,]\d+)?$/.test(lgFlatS(w).replace(/\s(?:e|y|and|et)\s\S+( half)?$/, ''));
  return num && (half || q.val) ? vozFix(s + ' ' + u, LANG) : q.val && w !== s ? w : null;
}
// "o creme não era de ervilhas, era de alho-francês": only the ingredient, the dish is the one it was
function scFood(r, q) {
  if (r.k !== 'feed' || r.m !== 'solid' || !r.food || !q.old) return null; const last = s => String(s).trim().replace(/[.,;!]+$/, '').split(/\s+/).pop(), a = last(q.old), b = last(q.x), W = r.food.split(/\s+/), i = W.findIndex(w => scNorm(w).trim() === scNorm(a).trim());
  return i >= 0 && b && /^[^\d]{3,}$/.test(b) && W.length > 1 ? { food: W.map((w, k) => k === i ? b : w).join(' ') } : null;
}
function scFind(q, now) {
  const L = lgL(), Q0 = SC_W[lgLc(L)], R = scRecs(q, now), W = ' ' + scNorm(q.x + ' ' + (q.old || '') + ' ' + q.text) + ' ';
  const named = q.kinds.length ? R.filter(r => q.kinds.includes(vfKind(r)) || r.k === 'feed' && q.kinds.includes('feed') || q.kinds.some(k => /^(weight|height)$/.test(k)) && r.k === 'growth' || q.kinds.includes('temp') && r.k === 'temp') : R;
  if (q.not) return []; if (q.del) return scFindDel(L, q, named);
  // A medicine said is that one or none: a name that no record has never falls on another medicine. The name says which
  // record it is, unless it is all that is said ("engano, foi brufen") or the wrong name is said too ("brufen, não ben-u-ron"):
  // then the name is what was wrong.
  const M = q.val ? scMeds(q.subj) : scMeds(q.subj ? q.subj + ' ' + q.x : q.x), O = q.old ? scMeds(q.old) : [], is = (r, A) => r.k === 'med' && A.some(m => nluMedIs(r.name || '', m));
  // (word by word: the names of medicines and the little words, and nothing else. "foi antes do almoço", "para quatro ml",
  // "um supositório" are not names)
  const isMed = w => { const t = nluMedFull(w)[0]; return M.some(m => m.toks[0].includes(t) || m.toks[0].join('').startsWith(t)); }, little = new RegExp(`^(?:${VC_W[lgLc(L)].skip}|${SC_W[lgLc(L)].cop}|o|a|os|as|um|uma|the|el|la|los|las|un|una|le|les|une|it|c'etait|de|d')$`);
  const onlyName = !q.unsure && !q.subj && M.length > 0 && (O.length > 0 || new RegExp(`^${SC_W[lgLc(L)].cop}\\s`).test(lgFlatS(q.x)) || M.every(m => m.toks[0].every(w => NLU_MED_KNOWN.has(w)))) && !/\d/.test(vozFix(q.x, LANG)) && !scAt(L, q.x) && !SC_FORM.test(lgFlatS(q.x)) && scNorm(q.x).split(' ').filter(Boolean).every(w => isMed(w) || little.test(w)) && scMore(L, q.x).every(isMed); // (a word that is no medicine never becomes the name of one: "engano, foi a avó", "foi só um pum")
  const alt = O.length ? r => is(r, O) : onlyName ? r => r.k === 'med' : M.length ? r => is(r, M) : null;
  // "acordou às 7, não às 6": the record is one that has the six
  const oAt = q.old && scAt(L, q.old), has = oAt && oAt.ts != null ? t => t && Math.abs((t - oAt.ts) % (12 * 3600e3)) % (12 * 3600e3 - 5 * MIN) < 5 * MIN : null;
  const pool = scNaps(q.subj || q.text, named.filter(r => (!alt || alt(r)) && scIsAt(r, q.which) && (!has || has(r.ts) || has(r.end)))).slice(q.back ? 1 : 0); if (q.first) { pool.sort((a, b) => a.ts - b.ts); pool.length = Math.min(1, pool.length); }
  // every word said has to be in the change: "o cocó tinha sangue" is more than a nappy with poo, so it is not a correction
  const more = scMore(L, q.x);
  const hits = [], fam = k => /^(breast|bottle|solid|feed)$/.test(k) ? 'feed' : /^(weight|height|head|growth)$/.test(k) ? 'growth' : /^(temp|sym)$/.test(k) ? 'temp' : k === 'woke' ? 'sleep' : k;
  const mg = LG_MG.test(lgNorm(vozFix(q.x, LANG))); // milligrams are of a medicine, never of a bottle
  const deg = !q.kinds.length && !M.length && /^\D*(?:3[4-9]|4[01])[.,]\d\D*$/.test(q.x) && !/\d ?(?:ml|mg|kg|cm|gotas?|drops?|gouttes?|min)/.test(lgNorm(q.x)) && pool.some(r => r.k === 'temp'); // "corrige: 37,9" is a temperature
  for (const r of pool.slice(0, 40)) {
    if (mg && r.k !== 'med') continue;
    if (deg && r.k !== 'temp') continue;
    const D = scDose(r, q), vx = r.k === 'med' && r.dose && !D ? scVal(L, q, r) : null; let ch = scFood(r, q) || scChange(L, r, D ? D[0] : vx || q.x, q.also, now), och = q.old ? scChange(L, r, D ? D[1] : q.old, false, now) : null, om = 0;
    if (och) om = Object.keys(och).length ? 0 : 1; // what it is said not to be is what the record has
    if (!ch) continue;
    // the name only changes when it is the name that was wrong: a name no record has, said with an hour or a dose, is of no record
    if (r.k === 'med' && ch.name != null && (!O.length && !onlyName || SC_FORM.test(lgFlatS(q.x)))) continue;
    if (!Object.keys(ch).length) { hits.push({ r, same: 1, om }); continue; }
    // another day and another value at the same time: the day was most likely saying which record it was
    if (ch._at != null && Math.abs(ch._at - r.ts) > 20 * 3600e3 && Object.keys(ch).some(k => k !== '_at' && k !== 'mid')) continue;
    const o = scApply(r, ch), said = o ? ' ' + scNorm([o.name, o.food].filter(Boolean).join(' ')) + ' ' : ''; if ((vx ? SC_HALFD.test(lgFlatS(vx)) ? [] : scMore(L, vx) : more).some(w => !said.includes(w) && !(lgKindW(L, w) && !/^(sangue|sangre|sang|blood\w*)$/.test(w) && fam(lgKindW(L, w)) === fam(vfKind(r))))) continue; if (!o || !scDiff(r, o).length || !clean({ ...o })) continue;
    hits.push({ r, o, om });
    if (hits.filter(h => h.o).length >= 4) break;
  }
  // "engano, foram 5 ml": of a bottle of 90 and a dose of 2 ml, it speaks of the dose. A record whose amount would become
  // more than four times bigger or smaller is not proposed when another one fits
  { const v = r => r.ml || (/^(\d+(?:[.,]\d+)?) ?ml/.exec(r.dose || '') || []).slice(1).map(x => parseFloat(x.replace(',', '.')))[0] || 0, far = h => h.o && v(h.r) && v(h.o) && Math.abs(Math.log(v(h.o) / v(h.r))) > 1.4 ? 1 : 0; if (hits.some(h => h.o && !far(h) && v(h.r) !== v(h.o))) for (let i = hits.length - 1; i >= 0; i--) if (far(hits[i])) hits.splice(i, 1); }
  const good = hits.filter(h => h.o), om = good.filter(h => h.om);
  if (!good.length || hits[0].same && !q.old) return hits.length && hits[0].same ? [hits[0]] : good;
  const H = om.length ? [...om, ...good.filter(h => !h.om)] : good, k0 = vfKind(H[0].r), rest = H.filter(h => vfKind(h.r) === k0 && (h.r.name || '') === (H[0].r.name || ''));
  // two that fit the day said, or a word that says which one and was not understood: the person chooses
  if (!Q0.last.test(lgFlatS(q.text)) && !q.back && (q.when && !q.which && rest.length > 1 || H[0].o.ts === H[0].r.ts && H.length > 1 && scVague((q.subj || '') + ' ' + q.x))) q.pick = true;
  return H.slice(0, q.pick ? 4 : 3);
}
// What to delete: only a record that has everything that was said of it, its kind, name, hour, day and amount
// a nap is not the sleep of the night, nor the other way round
const SC_NIGHT = /\b(sono da noite|night(?:'s)? sleep|sleep of the night|sueno de (?:la )?noche|sommeil de (?:la )?nuit|nuit de sommeil)\b/;
function scNaps(t, R) {
  const f = lgFlatS(t), nap = /\b(sestas?|sonecas?|naps?|siestas?|siestes?)\b/.test(f), night = SC_NIGHT.test(f); if (nap === night) return R;
  const isN = r => r.type ? r.type === 'night' : (h => h >= 19 || h < 6)(new Date(r.ts).getHours()) && (!r.end || r.end - r.ts > 2.5 * 3600e3); return R.filter(r => r.k !== 'sleep' || isN(r) === night);
}
// words that say which record it is and were not understood: then the person chooses, and nothing is proposed
const scVague = t => /\b(ontem|anteontem|hoje|ayer|anteayer|anoche|hoy|yesterday|today|tonight|hier|avant-hier|aujourd'hui|manha|tarde|noite|madrugada|manana|noche|morning|afternoon|evening|night|matin|soir|nuit|apres-midi|dias?|days?|jours?|ago|semana|week|semaine|domingo|segunda|terca|quarta|quinta|sexta|sabado|lunes|martes|miercoles|jueves|viernes|\w+day|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|primeir[oa]|primer[oa]?|first|premiere?|segund[oa]|second|deuxieme|outr[oa]|other|otr[oa]|autre|antes|before|avant|depois|after|despues|apres)\b/.test(lgFlatS(t));
function scFindDel(L, q, named) { const q0 = q;
  // "não o brufen" says what it is not; "o penúltimo", "antes do último" is the one before the last
  let back = 0; const X0 = q.x; { const lc = lgLc(L), F = lgFlatS(q.x), n = /[\s,]+(?:(?:e|y|and|et)\s)?(?:nao|not|no|pas)\s(?=(?:o|a|the|el|la|le|l')\b)/.exec(F); q = { ...q, x: n && n.index > 2 ? q.x.slice(0, n.index) : q.x }; const b = SC_BACK.exec(lgFlatS(q.x)); if (b) { back = 1; q.x = (q.x.slice(0, b.index) + ' ' + q.x.slice(b.index + b[0].length)).trim(); }
    const d = scDay(L, q.x, false); if (d) { const g = SC_FIRST.exec(lgFlatS(d.rest)); if (g) { q0.first = true; d.rest = (d.rest.slice(0, g.index) + ' ' + d.rest.slice(g.index + g[0].length)).trim(); } } if (d) q = { ...q, x: d.rest, when: d.is }; if (d || back) q.kinds = scKinds(L, q.x); if (d) named = scRecs(q, Date.now()).filter(r => !q.kinds.length || q.kinds.includes(vfKind(r)) || r.k === 'feed' && q.kinds.includes('feed')); }
  const at = scAt(L, q.x), f = ' ' + scNorm(q.x) + ' ', M = scMeds(q.x), any = re => re.test(f);
  // the kind of the noun, also when it is not a word of an action ("o último sono")
  let R = named; const K = Object.keys(SC_NOUN).filter(k => SC_NOUN[k].test(f)); if (K.length) R = scRecs({ kinds: K, when: q.when }, Date.now()).filter(r => K.includes(r.k)); else if (M.length) R = scRecs({ kinds: ['med'], when: q.when }, Date.now()).filter(r => r.k === 'med');
  if (M.length) R = R.filter(r => r.k === 'med' && M.some(m => nluMedIs(r.name || '', m)));
  // a bottle is not the breast: "o último biberão" never proposes a feed at the breast, nor the other way round
  if (K.includes('feed')) { const bot = any(/\b(biber[ao]o|bibe|mamadeira|bottles?|biberon(?:es)?)\b/), br = any(/\b(mamadas?|peito|mama|breast\w*|nursing|tetees?|sein|pecho|teta)\b/), sol = any(/\b(solid\w*|papas?|sopa|puree|pure)\b/); if (bot !== br && !sol) R = R.filter(r => r.k !== 'feed' || r.m === (bot ? 'bottle' : 'breast')); }
  { const l = any(L.left), rt = any(L.right); if (l !== rt) R = R.filter(r => r.k !== 'feed' && r.k !== 'pump' ? true : r.k === 'pump' ? r.side === (l ? 'L' : 'R') : l ? r.lm > 0 || r.s1 === 'L' || r.s0 === 'L' : r.rm > 0 || r.s1 === 'R' || r.s0 === 'R'); }
  const nap = q.kinds.includes('nappy') || K.includes('nappy');
  if (nap && any(L.dirty)) R = R.filter(r => r.d); if (nap && any(L.wet)) R = R.filter(r => r.w);
  const amt = /(\d+(?:[.,]\d+)?) ?ml\b/.exec(lgNorm(q.x)); if (amt) R = R.filter(r => r.ml === parseFloat(amt[1].replace(',', '.')) || String(r.dose || '').replace(',', '.').startsWith(amt[1].replace(',', '.') + ' '));
  // a number that is not the hour has to be in the record: "o biberão de 90", "a temperatura de 37,2"
  if (!amt && !(at && at.ts != null)) for (const m of lgNorm(vozFix(q.x, LANG)).matchAll(/(?<![a-z\d])(\d+(?:p\d+)?)(?![\d])/g)) { const v = lgNum(m[1]); R = R.filter(r => [r.ml, r.c, r.kg, r.cm, r.hc, r.lm, r.rm, (r.lm || 0) + (r.rm || 0), r.end ? Math.round((r.end - r.ts) / MIN) : null, parseFloat(String(r.dose || '').replace(',', '.'))].includes(v) || r.k === 'med' && new RegExp('\\b' + m[1] + '\\b').test(lgNorm(r.name || ''))); }
  R = R.filter(r => scIsAt(r, at));
  // any other word has to be in the record: "o último ferro" with no iron there is nothing to delete
  const more = scMore(L, q.x).filter(w => !Object.values(SC_NOUN).some(re => re.test(' ' + w + ' ')) && !/^(d|l|s|um|uma|un|une|a|an|my|meu|minha|mi|mon|ma|please|favor|plait|te|registad[oa]|gravad[oa]|dad[oa]|toma|tomas|prise|remedio|medicamentos?|medicines?|medicament|medicinas?|medication)$/.test(w));
  if (more.length) R = R.filter(r => { const s = nluFlat([r.name, r.food, r.text, r.note, r.title, scLine(r)].filter(Boolean).join(' ')).replace(/[^a-z0-9]+/g, ' '), T = r.k === 'med' ? nluMedFull(r.name || '') : []; return more.every(w => ` ${s} `.includes(' ' + w.replace(/[^a-z0-9]+/g, ' ').trim() + ' ') || nluMedFull(w).every(x => T.includes(x))); });
  if (M.length && !M.some(m => R.length && nluMedFull(R[0].name || '').join(' ') === m.toks[0].join(' ')) && new Set(R.map(r => lgFlatS(r.name || ''))).size > 1) q0.pick = true; // "a vitamina", with two of them
  R = scNaps(X0, R); if (q0.first) R = R.sort((a, b) => a.ts - b.ts).slice(0, 1); const Q = SC_W[lgLc(L)]; if (R.length > back + 1 && !back && !Q.last.test(lgFlatS(X0)) && (q.when && !(at && at.ts != null) && !amt || scVague(q.x))) q0.pick = true;
  return R.slice(back, back + 4).map(r => ({ r }));
}
const SC_NOUN = { sleep: /\b(sono|sonos|sesta|sestas|soneca|nap|naps|sleep|sueno|siesta|sieste|dodo|sommeil)\b/, feed: /\b(biber[ao]o|bibe|mamadeira|mamada|mamadas|bottle|bottles|feed|feeding|nursing|breastfeeds?|breastfeeding|breast feed|biberon|biberones|tetee|tetees|toma de leche|peito)\b/, nappy: /\b(fraldas?|nappy|nappies|diapers?|panal|panales|couches?)\b/, temp: /\b(febre|temperatura|fever|temperature|fiebre|fievre)\b/, pump: /\b(extracao|extracoes|extraccion|pumping|tirage)\b/, growth: /\b(peso|altura|weight|height|talla|poids|taille)\b/, bath: /\b(banhos?|bath|bano|bain)\b/, note: /\b(notas?|notes?)\b/ };
const scLine = r => { const [a, b] = describe(r), d = day0(r.ts) === day0(Date.now()) ? '' : lgDayLabel(r.ts) + ' '; return [a, b, tr(d.trim()) + (d ? ' ' : '') + hm(r.ts) + (r.end > r.ts ? '–' + hm(r.end) : '')].filter(Boolean).join(' · '); };
// ---------- a sentence that is not a plain new record ----------
// It speaks of a record already made ("está repetido", "baralhei os peitos", "a última fralda também tinha xixi"), or of what
// is still to be given ("daqui a duas horas dou"). Read the usual way both would write down something that did not happen, so
// neither is proposed as a record: the person opens the right one, or says that it is new.
const SC_TALK = {
  pt: { of: /\b(?:repetid[oa]s?|duplicad[oa]s?|em duplicado|(?:registad|registrad|apontad|anotad|marcad|escrit)[oa]s? (?:mal|duas vezes|a dobrar)|(?:mal|duas vezes) (?:registad|registrad|apontad|anotad|marcad|escrit)[oa]s?|ja (?:tinha|tinham|estava|estavam|esta|foi) (?:registad|registrad|apontad|anotad|marcad)[oa]s?(?! (?:para|pra)\b)|(?:registei|registrei|apontei|anotei|marquei|escrevi) mal|enganei(?!-?\s?(?:a fome|a |o |lhe))(?:-me)?|me enganei|enganou-se|baralhei|confundi|troquei (?:o lado|os lados|os peitos|o nome|os nomes|a hora|as horas|os medicamentos|os remedios)|(?:apaga|elimina|exclui|remove|anula)(?:r|-[oa]s?)?|nao (?:chegou a ser|foi) (?:dad|tomad|feit)[oa]s?)\b/,
    not: /(?:\be|,)\s+nao\s+(?:as|ao|a|era|foi|\d)/, hour: 'd[aeo]s?', is: '(?:§e|era|foi|tinha|levava|estava)', later: /\b(?:daqui a|dentro de|amanha|mais logo|logo (?:a noite|a tarde|as|dou|tenho|temos)|proxim[oa] (?:toma|dose)|toca (?:a )?dar|(?:tenho|temos|tem|falta|faltam|e preciso|e para|preciso) (?:de |que )?(?:lhe )?(?:dar|tomar)|(?:vou|vamos|vai|vao|ia|iamos|devo|deve|devemos|posso|podemos|pode|estive para|quase|disse para|mandou|receitou para|para|lembrar(?:-me)? de|lembra-me de|nao (?:me )?esquecer(?: de)?) (?:lhe )?(?:tomar(?! (?:banho|um banho|o banho|ar|o pequeno))|dar(?!(?:-lhe)? (?:banho|um banho|de mamar|mama|o banho|a sopa|a papa|colo))|dei)|de \d+ em \d+ horas|(?:lembrar|nao esquecer|nao te esquecas)(?= .*\b(?:ml|mg|gotas)\b)|damos)\b/, past: /\b(?:dei|demos|deu|deram|tomou|tomaram|foi dad[oa]|dad[oa]|acabei de|ja tomou)\b/ },
  en: { of: /\b(?:duplicated?|(?:logged|recorded|entered|written|put down|noted) (?:twice|wrong|wrongly|incorrectly)|already (?:logged|recorded|entered|noted)|is (?:repeated|a duplicate)|(?:mixed|muddled) up|i got (?:it|the \w+) wrong|(?:delete|erase|remove) (?:it|one|that|the)|was(?:n't| not| never) (?:actually )?given|never got (?:it|given))\b/,
    not: /(?:\band|,)\s+not\s+(?:at|\d)/, hour: "of|from", is: "(?:is|was|had)", later: /\b(?:tomorrow|later (?:today|on|tonight)|next (?:dose|one)|in (?:an?|\w+|\d+) hours?(?: time)?|(?:have|has|need|needs|got) to (?:give|take|have)|(?:going to|gonna|will|i'll|we'll|should|can|to) (?:give|take|have)(?! (?:him |her |the baby )?(?:a bath|the bath))|(?:almost|nearly) gave|every \d+ hours|due (?:at|in))\b/, past: /\b(?:gave|given|took|had|taken|just|already)\b/ },
  es: { of: /\b(?:repetid[oa]s?|duplicad[oa]s?|(?:registrad|apuntad|anotad|marcad|escrit)[oa]s? (?:mal|dos veces)|(?:mal|dos veces) (?:registrad|apuntad|anotad|marcad|escrit)[oa]s?|ya (?:habia|estaba|estaban|esta) (?:registrad|apuntad|anotad|marcad)[oa]s?|(?:registre|apunte|anote|marque|escribi) mal|me equivoque|me he equivocado|me lie|confundi|(?:borra|elimina|anula)(?:r|l[oa]s?)?|no (?:llego a|se le|fue) (?:tomar(?:l[oa])?|darsel[oa]|dio|dad[oa]))\b/,
    not: /(?:\by|,)\s+no\s+(?:a|era|fue|\d)/, hour: 'de l[ao]s?|del', is: '(?:es|era|fue|tenia)', later: /\b(?:dentro de|en (?:un|una|dos|tres|cuatro|seis|ocho|\d+) horas?|manana (?:le|toca|hay|tengo)|mas tarde|luego (?:le|toca|hay)|proxim[oa] (?:toma|dosis)|toca dar(?:le)?|(?:tengo|tenemos|tiene|hay) que (?:dar|tomar)(?:le)?|falta dar(?:le)?|(?:voy|vamos|va|van|iba) a (?:dar(?:le)?|tomar)(?! (?:un )?(?:bano|el aire))|casi le di|manana .*\b(?:doy|damos)|le toca|no olvidar|(?:dijo|para|puedo|debo) (?:que )?dar(?:le)?|cada \d+ horas|le dare|le daremos)\b/, past: /\b(?:di|dimos|dio|dieron|tomo|tomado|dado|acabo de|ya le)\b/ },
  fr: { of: /\b(?:en double|deux fois (?:note|enregistre)e?s?|(?:notee?|enregistree?|ecrite?|marquee?)s? (?:deux fois|en double)|mal (?:note|enregistre|ecrit|marque)e?s?|deja (?:note|enregistre|marque)e?s?|je me suis trompee?|j'ai (?:confondu|melange|inverse)|(?:supprime|efface|annule)[rz]?(?:-(?:en|le|la))?|n'a pas ete donnee?|jamais ete donnee?)\b/,
    not: /(?:\bet|,)\s+(?:non |pas )(?:a|\d)/, hour: "de|d'", is: "(?:est|etait|avait|c'est|c'etait)", later: /\b(?:demain|plus tard|dans (?:une?|deux|trois|quatre|six|huit|\d+) heures?|prochaine? (?:prise|dose)|(?:il faut|je dois|on doit|il faudra|faut) (?:lui )?(?:re)?donner|(?:je vais|on va|il va|elle va|papa va|maman va|je peux|on peut) (?:lui )?(?:donner|prendre)(?! (?:le |son |un )?bain)|(?:j'ai failli|j'allais|on allait|je voulais|on voulait) (?:lui )?(?:re)?donner|toutes les \d+ heures|je (?:lui )?donnerai|a donner)\b/, past: /\b(?:j'ai donne|on a donne|a pris|a eu|pris|donnee?|vient de)\b/ }
};
// the same, by how the sentence is built and not by its words. wrong: something is said to be wrong (with a kind or a medicine
// named); twice: written twice; end: it ends with the order to take one out; that: "esse biberão ..."; neg: "foi X e não Y"
const SC_BUILT = {
  pt: { wrong: /\b(?:esta|estao|ficou|ficaram|saiu|foi) (?:mal|errad[oa]s?|trocad[oa]s?|incorret[oa]s?)\b|\b(?:errei|enganaram-se|houve engano|e engano)\b/, twice: /\b(?:aparece\w*|esta\w*|ficou|ficaram|la|escrev\w+|registou|registei|registaram|apont\w+|marc\w+|anot\w+|meteu|meteram|pos|puseram|temos|tenho) (?:la )?(?:em )?(?:duas vezes|2 vezes|a dobrar|dobrad[oa]|duplicad[oa]|repetid[oa])\b|\best(?:a|ao) a mais\b|\bpor mim e (?:por|pel[oa])\b/, end: /[,;.]\s*(?:e |entao |por isso |podes |pode )?(?:tirar?|apagar?|eliminar?|remover?|retirar?|anular?|exclui|excluir)(?:-?(?:me|l?[oa]))?(?: (?:um|uma|so um|so uma|o outro|a outra|esse|essa|esta|este|o dele|o dela|a dele|a dela))?$/, that: /^(?:[nd]?(?:esse|essa|aquele|aquela)|aquel[ea])\s(?!noite|tarde|manha|dia|hora|semana|altura)/, neg: /(?:\be|,)\s+nao\s+(?:o |a |foi |era )?[a-z]{4,}/, none: /\b(?:nao|nunca|afinal|engano|ninguem|sem querer)\b/ },
  en: { wrong: /\b(?:is|are|was|were|went in|came out|looks) (?:wrong|incorrect|a mistake|mixed up|off)\b|\bby mistake\b/, twice: /\b(?:there|in|down|it|shows?|appears?|logged|wrote|written|put|entered|recorded|listed) (?:up )?(?:twice|two times|double)\b|\bis (?:one too many|an extra|extra)\b|\bby (?:both|me and)\b/, end: /[,;.]\s*(?:and |so |please |can you )*(?:take|delete|remove|erase|get rid of|scrap)(?: (?:one|it|that|the other(?: one)?|one of them|out|off))*$/, that: /^(?:in |to |on )?(?:that|those)\s(?!night|afternoon|morning|day|time|week|evening|s |is |was )/, neg: /(?:\band|,)\s+not\s+(?:the )?[a-z]{4,}/, none: /\b(?:not|never|nobody|didn't|didnt|wasn't|wasnt|actually|mistake|accident)\b/ },
  es: { wrong: /\b(?:esta|estan|quedo|salio) (?:mal|equivocad[oa]s?|incorrect[oa]s?|cambiad[oa]s?)\b|\bpor error\b/, twice: /\b(?:aparece\w*|esta\w*|quedo|sale|escrib\w+|registr\w+|apunt\w+|anot\w+|puso|pusieron|hay) (?:ahi )?(?:dos veces|2 veces|doble|duplicad[oa]|repetid[oa])\b|\best(?:a|an) de mas\b|\bsobra (?:un|una|el|la|uno)\b|\bpor mi y por\b/, end: /[,;.]\s*(?:y |asi que |puedes )?(?:quitar?|borrar?|eliminar?|sacar?|anular?)(?:l[oa])?(?: (?:uno|una|el otro|la otra|ese|esa))?$/, that: /^(?:(?:en |a )?(?:ese|esa|aquel|aquella))\s(?!noche|tarde|manana|dia|hora|semana)/, neg: /(?:\by|,)\s+no\s+(?:el |la |fue |era )?[a-z]{4,}/, none: /\b(?:no|nunca|nadie|al final|error|sin querer)\b/ },
  fr: { wrong: /\b(?:est|sont|etait) (?:fauss?e?s?|incorrecte?s?|mauvaise?s?|errone\w*|inverse\w*)\b|\bpar erreur\b/, twice: /\b(?:apparait|est|la|note|ecrit|mis|enregistre|figure|marque)e?s? (?:deux fois|2 fois|en double)\b|\b(?:est|sont) en trop\b|\bpar moi et (?:par )?\b/, end: /[,;.]\s*(?:et |alors |donc |tu peux )?(?:enleve[rz]?|retire[rz]?|supprime[rz]?|efface[rz]?|annule[rz]?)(?:-(?:en|le|la))?(?: (?:un|une|l'autre|celui-la|celle-la))?$/, that: /^(?:dans |a |sur )?(?:ce|cette|cet)\s(?!nuit|matin|soir|apres|jour|midi|semaine|fois)/, neg: /(?:\bet|,)\s+(?:non |pas )(?:du |de la |de l'|le |la )?[a-z]{4,}/, none: /\b(?:pas|jamais|personne|finalement|erreur)\b/ }
};
// what to do with a sentence scRead did not take: { list } the records it may speak of, { later }, { q, H } a correction, or null
function scTalk(text, now) {
  const L = lgL(), lc = lgLc(L), T = SC_TALK[lc], Q = SC_W[lc], f = lgFlatS(String(text).trim()); if (!f || /\?\s*$/.test(f) || f.split(/\s+/).length > 26) return null;
  // the wrong value said, and a record that has exactly that one: "tomou às 10h20 e não às 11h"
  if (T.not.test(f)) { let q = null, H = []; try { q = scRead({ pt: 'engano, ', en: 'mistake, ', es: 'error, ', fr: 'erreur, ' }[lc] + text); if (q && !q.del && q.old) H = scFind(q, now).filter(h => h.o && !h.same && (h.om || scAt(L, q.old) && scAt(L, q.old).ts != null)); } catch (e) { H = []; } if (H.length) { q.text = String(text); q.pick = H.length > 1; return { q, H }; } }
  const meds = [f, ...f.split(/[,;.](?!\d)\s*/)].flatMap(x => scMeds(x)), kinds = [...new Set([...scKinds(L, f), ...scKinds(L, f.replace(/([a-z]{4,})s\b/g, '$1'))])], fe = lgFlatS(String(text).trim().replace(/(^|\s)[éÉ](?=\s)/g, '$1§e')), w = new RegExp(`^(?:o|a|the|el|la|le|l'|that|esse|essa|aquele|aquela)\\s?[^,;.\\d]{3,30}? (?:${T.hour})\\s?\\d{1,2}(?:[:h]\\d{0,2})?\\s?${T.is}\\s`).test(fe + ' ');
  // ("apaga todos os registos", "remove the nappy, had poo": scRead saw the order to delete and left it where it goes)
  const dl = Q.del.exec(f), about = T.of.test(dl ? f.slice(dl[0].length) : f) || Q.last.test(f) && Q.also.test(f) || w && kinds.length > 0 || T.not.test(f) && new Set(meds.map(m => String(m.toks[0]))).size > 1 || (() => {
    const B = SC_BUILT[lc], nx = B.neg.exec(f), nw = nx && f.slice(nx.index + nx[0].length).split(/[\s,;.]/)[0], neg2 = !!nx && scMeds(nx[0].replace(/^\W*\w+\s+(?:nao|not|no|non|pas)?\s*/, '') + nw).length > 0 && scMeds(f.slice(0, nx.index)).length > 0, named = kinds.length + meds.length > 0, g = f.replace(/[.!\s]+$/, ''), first = f.split(/[,;.](?!\d)\s*/)[0]; if (!named || lgIsQuestion(text) && !neg2) return false;
    // (the order to delete, and why: "apaga a vitamina D, afinal o avô não a chegou a dar")
    if (dl && dl.index < 14 && first.length < f.length && B.none.test(f.slice(first.length)) && scKinds(L, first).length + scMeds(first).length) return true;
    // "podes tirar o Zyrtec das oito, a avó disse que não deu"
    if (first.length < f.length && B.none.test(f.slice(first.length)) && { pt: /^(?:(?:podes?|podias|por favor|e melhor|vou) )?(?:tir|apag|elimin|remov|retir|anul|exclu)[a-z]{1,3}\b/, en: /^(?:(?:can you|you can|please|could you) )?(?:take (?:out|off)|delete|remove|erase|scrap)\b/, es: /^(?:(?:puedes|por favor) )?(?:quit|borr|elimin|sac|anul)[a-z]{1,3}\b/, fr: /^(?:(?:tu peux|peux-tu) )?(?:enlev|retir|supprim|effac|annul)[a-z]{1,3}\b/ }[lc].test(f) && scMeds(first).length && !/\d ?(?:ml|mg)/.test(first)) return true;
    // "acrescenta cocó à fralda das 13h10"; "o biberão foi de leite materno e não de fórmula"
    if ({ pt: /^(?:acrescenta|junta|adiciona|mete|poe)\b.*\s(?:[àÀ]|ao|na|no)\s(?!s\b|\d)/i, en: /^(?:add|put)\b.*\sto the\s/i, es: /^(?:a[ñn]ade|agrega|pon)\b.*\s(?:al|a la)\s(?!\d)/i, fr: /^(?:ajoute|mets)\b.*\s(?:[àa] la|au|[àa] l')\s?(?!\d)/i }[lc].test(String(text).trim()) && kinds.length) return true;
    if ({ pt: /\b(?:foi|foram|era|eram)\b.*\bnao (?:de|com|do|da)\b/, en: /\b(?:was|were)\b.*\bnot (?:formula|breast|with)\b/, es: /\b(?:fue|era|eran)\b.*\bno (?:de|con)\b/, fr: /\betait\b.*\b(?:pas|non) (?:du|de|avec)\b/ }[lc].test(f) && kinds.length) return true;
    return B.wrong.test(f) && !/\b(?:barriga|dentes?|ouvidos?|garganta|tummy|belly|ear|throat|teeth|barriguita|oido|ventre|oreille|gorge)\b/.test(f) || B.twice.test(f) || B.end.test(g) || B.that.test(f) && kinds.length > 0 && !/\b(?:agora|now|ahora|maintenant)\b/.test(f) || neg2;
  })();
  if (about) {
    // which ones: of the kinds and medicines named, and at the hour said when there is one
    const R0 = scRecs({ kinds, when: null }, now).filter(r => now - (r.end || r.ts) < 7 * DAY); let R = R0.filter(r => (!kinds.length || kinds.includes(vfKind(r)) || r.k === 'feed' && kinds.includes('feed'))); if (meds.length || R.some(r => r.k === 'med' && scNorm(r.name || '').split(' ').some(w => w.length > 3 && f.includes(w)))) R = R.filter(r => r.k === 'med' && (meds.some(m => nluMedIs(r.name || '', m)) || scNorm(r.name || '').split(' ').some(w => w.length > 3 && f.includes(w))));
    // ("Dad also logged the vitamin D": the name is looked for two words at a time)
    if (!R.length && meds.length) { const W = f.replace(/[,;.]/g, ' ').split(/\s+/), N = W.flatMap((w, i) => scMeds(W.slice(i, i + 2).join(' '))); R = R0.filter(r => r.k === 'med' && N.some(m => nluMedIs(r.name || '', m))); }
    const hr = [...f.matchAll(/(?<![\d.,])(\d{1,2})(?:\s?[h:]\s?(\d{2}))?(?!\s?(?:ml|mg|g|kg|cm|min|gotas?|drops?|gouttes?|[.,]\d)|\d)/g)].map(m => [+m[1], +(m[2] || 0)]).filter(h => h[0] < 25), at = r => hr.some(([h, m]) => [r.ts, r.end].some(t => { if (!t) return false; const d = new Date(t); return d.getHours() % 12 === h % 12 && Math.abs(d.getMinutes() - m) <= 15; }));
    let near = R.filter(at); if (!near.length && hr.length && meds.length) near = R0.filter(r => r.k === 'med' && at(r)); // ("o das 19h10 era ben-u-ron": the hour says which one)
    return { list: (near.length ? near : R).slice(0, 5) };
  }
  // "dei brufen e não tomou": the last word is that it was not taken
  if ((meds.length || lgFlatS(text).match(L.med)) && ({ pt: /,?\s(?:(?:e|mas)\s+)?nao (?:lhe )?(?:dei|demos|deu|deram)$/, en: /,?\s(?:(?:and|but)\s+)?(?:i |we )?(?:did not|didn't|didnt) (?:give|gave) ?(?:it|any|him|her)?(?: any| it)?$/, es: /,?\s(?:(?:y|pero)\s+)?no (?:se |le )?(?:l[oa] )?(?:di|dimos|dio|dieron)$/, fr: /,?\s(?:(?:et|mais)\s+)?(?:je |on )?(?:ne )?(?:l'ai|l'a|n'ai|n'a|lui en ai) pas donnee?$/ }[lc].test(f.replace(/[.!\s]+$/, '')) || { pt: /\s(?:e|mas)\s+(?:ele |ela )?nao (?:o |a )?(?:(?:quis|conseguiu) (?:tomar|engolir|beber|abrir a boca)(?:-?l?[oa])?|quis|tomou|engoliu|aceitou|bebeu)$/, en: /\s(?:and|but)\s+(?:he |she )?(?:did not|didn't|didnt|would not|wouldn't) (?:take|swallow|drink|want) ?(?:it)?$/, es: /\s(?:y|pero)\s+no (?:lo |la |se lo |se la )?(?:quiso|tomo|trago|acepto|bebio)$/, fr: /\s(?:et|mais)\s+(?:il |elle )?(?:ne )?(?:l'a|n'a|n'en a) pas (?:pris|voulu|avale|bu)$/ }[lc].test(f.replace(/[.!\s]+$/, '')))) return { later: true };
  // whatever the words are: what would be saved is already there, the same thing at the same time, or an hour it is said not to be is the
  // one of a record of that medicine. A dose is never written twice without asking
  { let D = []; try { D = scAfter(String(text), { recs: ledgerParse(String(text), now) || [] }, now).recs; } catch (e) { D = []; } const N = D.filter(r => r.k !== 'note' && r.k !== 'sym' && !r._unk);
    if (N.length === 1 && !N[0]._upd && !lgIsQuestion(text)) { const x = N[0], K = r => x.k === 'med' ? r.k === 'med' && (scMeds(lgFlatS(x.name || '')).some(m => nluMedIs(r.name || '', m)) || scNorm(r.name || '') === scNorm(x.name || '')) : r.k === x.k && (r.k !== 'feed' || r.m === x.m) && r.k !== 'growth';
      const A = scRecs({ kinds: [], when: null }, now).filter(K), eq = r => x.k === 'med' || ['w', 'd', 'ml', 'milk', 'food', 'side', 'c', 'lm', 'rm'].every(q => (r[q] || 0) === (x[q] || 0)), S = x._clk ? A.filter(r => Math.abs(r.ts - x.ts) < 5 * MIN && eq(r)) : []; // (a nappy with poo and one with wee at the same time may well be two)
      if (S.length) return { list: S.slice(0, 5) };
      const C = { pt: /\b(?:nao|mas|afinal|em vez)\b/, en: /\b(?:not|but|actually|instead)\b/, es: /\b(?:no|pero|en realidad|en vez)\b/, fr: /\b(?:pas|non|mais|en fait|au lieu)\b/ }[lc]; const h = x.k === 'med' && C.test(f) ? [...f.matchAll(/(?<![\d.,])(?:(?:as|at|a las?|a)\s)?(\d{1,2})(?:\s?[h:]\s?(\d{2})?)?(?!\s?(?:ml|mg|mcg|g|gotas?|drops?|gouttes?|ui|[.,]\d)|\d)/g)].map(m => [+m[1], +(m[2] || 0)]).filter(q => q[0] < 24) : [];
      if (h.length > 1) { const T = A.filter(r => now - r.ts < 36 * H && h.some(q => { const d = new Date(r.ts); return d.getHours() % 12 === q[0] % 12 && Math.abs(d.getMinutes() - q[1]) < 5; })); if (T.length) return { list: T.slice(0, 5) }; } } }
  // ("próxima dose de paracetamol" asks when)
  // still to be given: with nothing in the sentence that was given
  if (T.later.test(f) && !lgIsQuestion(text) && (/\d/.test(f) || !/\b(?:proxim[oa]|next|prochaine?)\b/.test(f))) { let D = []; const off = typeof ptFala === 'function' ? ptFala.off : null; if (off !== null) ptFala.off = true; /* (falado.js sets aside what is only planned: here it is what is looked for) */ try { D = ledgerParse(String(text), now) || []; } catch (e) { } finally { if (off !== null) ptFala.off = off; } if (D.some(r => r.k === 'med')) { if (T.past.test(f.replace(/\b(?:quase (?:lhe )?dei|(?:almost|nearly) gave|casi le di|nao (?:lhe |se |o |a |lho )?(?:dei|demos|deu|deram)|(?:didn't|didnt|did not|not) (?:give|given|gave|take|taken)|no (?:se |le |lo |la |los )*(?:di|dimos|dio|dieron|dado)|(?:l'|n')?(?:ai|a) pas (?:donnee?|pris)|pas donnee?)\b/g, ' '))) return null; // ("era para dar 5 ml mas só tomou 3" was given)
      const g = T.later.exec(f), B = g && /[,;.]\s*[a-z ]*$/.test(f.slice(0, g.index)) ? (() => { try { return ledgerParse(String(text).slice(0, f.slice(0, g.index).search(/[,;.](?=[^,;.]*$)/)), now) || []; } catch (e) { return []; } })() : []; if (B.some(r => r.k === 'med' && r.dose && r._clk && r.ts <= now + 5 * MIN)) return null; return { later: true }; } }
  return null;
}
function scTalkOpen(text, voice, X) {
  toastOff(); // ("1 registo guardado · Anular" would sit on the first record of the list)
  SC = { q: { del: false, x: '', kinds: [] }, voice, H: [], i: 0, text: String(text), later: !!X.later }; askState.full = SC.text; const said = `<p class="mute" style="margin-top:0" data-notr>«${esc(SC.text.slice(0, 200))}»</p>`;
  if (X.later) return openSheet(`<h3>Ainda não foi dado?<button class="btn sm" data-a="close">Cancelar</button></h3>${said}<p>Parece ser para dar mais tarde. Só fica registado como dado se já foi.</p>${mdCard(SC.text)}<div class="row savebar"><button class="btn" data-a="scnew">Já foi dado</button><button class="btn pri" style="flex:1" data-a="scnote">Guardar como nota</button></div>`);
  // a dose may also be a new one: with an amount, an hour or a verb of giving, the safety net says that nothing was logged (rede.js). Never in a request to delete
  let net = ''; try { const f = mdFlat(SC.text), R = mdRead(SC.text); if ((R.Q.length || R.H.length || MD_TOLD.test(f)) && mdNamed(SC.text).list.length && !/\b(?:apag(?!ad)\w*|delete|undo|remove|borra\w*|elimin\w*|exclu\w*|anul\w*|supprim\w*|efface\w*|enleve\w*)\b/.test(f)) net = mdCard(SC.text); } catch (e) { }
  /* the amount said goes with the dose it puts right: opening it shows that amount in its field, and only "Guardar" changes anything */
  const d2 = X.list.length && !/\b(?:apag(?!ad)\w*|delete|undo|remove|borra\w*|elimin\w*|exclu\w*|anul\w*|supprim\w*|efface\w*|enleve\w*)\b/.test(lgFlatS(SC.text)) && X.list.some(r => r.k === 'med') && scFix(SC.text) ? scDose2(SC.text) : null, m2 = d2 && scMed2(SC.text), b2 = r => { if (!m2 || r.k !== 'med' || !mdIs(r, m2)) return ''; const u = d2.u || ((/\d\s*(\p{L}+)/u.exec(r.dose || '') || [])[1] || ''); return u ? `${String(d2.n).replace('.', LANG === 'en' ? '.' : ',')} ${u}` : ''; };
  openSheet(`<h3>${X.list.length ? 'Qual destes registos?' : 'Não encontrei esse registo'}<button class="btn sm" data-a="close">Cancelar</button></h3>${said}<p>${X.list.length ? 'Parece falar de um registo já feito. Abre-o para o corrigir ou apagar.' : 'Parece falar de um registo já feito, mas não o encontro. Nada mudou.'}</p>${X.list.map(r => `<button class="btn wide" style="margin-top:.4rem;text-align:left" data-a="edit" data-id="${esc(r.id)}"${b2(r) && b2(r) !== r.dose ? ` data-dose="${esc(b2(r))}"` : ''}><span data-t>${esc(scLine(r))}</span>${b2(r) && b2(r) !== r.dose ? `<br><small>${esc(tr('Abre com {d}').replace('{d}', b2(r)))}</small>` : ''}</button>`).join('')}${net}${X.fix && !X.list.length ? '' : '<div class="row" style="margin-top:.6rem"><button class="btn" style="flex:1" data-a="scnew">É um registo novo</button></div>'}`);
}

// ---------- what the reading of a new record leaves in doubt ----------
const SC_AFTER = {
  pt: { other: /(?:[\s,;.]+(?:e|mas|porem|so que)|[,;.])\s+(?:ele |ela |o bebe |a bebe |depois |ainda )*nao (?:(?:lhe|se|o|a) )?(?:quis|queria|quer|conseguiu|teve|tem|foi preciso|bebeu|comeu|tomou o|tomou a|aceitou|jantou|almocou|lanchou|parou|acalmou|melhorou|baixou|passou)(?! (?:tudo|muito|mais do que|bem|quase|so|tomar|engolir|\d))\b(?=\s+\S|\s*$)/, then: /(?:[\s,;.]+(?:e|mas|porem|so que)|[,;.])\s+(?:ele |ela |o bebe |a bebe |depois |ainda )*nao (?:quis (?:comer|mamar|dormir|leite|biberao|mama|a |o |nada)|comeu|mamou|dormiu|adormeceu|fez|arrotou|vomitou|bolsou|chorou)(?! (?:tudo|muito|mais|bem|quase|so))\b/, refuse: /^(?:(?:ele|ela|o bebe|a bebe|hoje|ainda)\s)*nao (?:lhe )?(?:comeu|mamou|bebeu|tomou|dormiu|quis|aceitou|fez|dei|demos|tocou|provou|pegou|engoliu|abriu a boca)(?! (?:tudo|muito|mais|bem|quase|so))\b/, but: /[,;.]?\s(?:mas|porem|e depois|em vez disso)\s|[,;.]\s/, tail: /[,;.]\s*(?:mas )?(?:isto |isso |ja )?(?:foi|era|aconteceu)\s+(?:n[oa] |n?esta )?/, bit: /^(?:so|apenas|quase|metade|pouco|tudo|bem|mal|um bocad\w*|uma parte|nem)\b/, all: /\b(?:sempre|todas?|cada)\b/ },
  en: { other: /(?:[\s,;.]+(?:and|but)|[,;.])\s+(?:he |she |baby |then |still )*(?:did not|didn't|didnt|refused|would not|wouldn't|won't|doesn't) (?:want|like|have|drink|finish|settle|stop|go|touch|accept|take (?:his|her|the))(?! (?:all|much|more than|well|it|to take|to swallow|\d))\b/, then: /(?:[\s,;.]+(?:and|but)|[,;.])\s+(?:he |she |baby |then |still )*(?:did not|didn't|didnt|refused to|would not|wouldn't) (?:want to )?(?:eat|nurse|feed|sleep|nap|poo|wee|burp|vomit|cry|want (?:milk|food|any|the))(?! (?:all|much|more|well|it all))\b/, refuse: /^(?:(?:he|she|baby|today|still)\s)*(?:did not|didn't|didnt|refused|would not|wouldn't)(?: \w+)?(?! (?:all|much|more|well|it all))\b/, but: /[,;.]?\s(?:but|and then|instead)\s|[,;.]\s/, tail: /[,;.]\s*(?:but )?(?:that|this|it)(?:'s| was| happened)\s+(?:on |last )?/, bit: /^(?:only|just|almost|half|a little|all of|barely|most)\b/, all: /\b(?:all|always|each|every)\b/ },
  es: { other: /(?:[\s,;.]+(?:y|pero)|[,;.])\s+(?:el |ella |el bebe |la bebe |luego |todavia )*no (?:(?:se|lo|la|le) )?(?:quiso|queria|quiere|tiene|bebio|ceno|merendo|desayuno|acepto|paro|mejoro|bajo)(?! (?:todo|mucho|mas de|bien|casi|tomarl\w*|tragar\w*|\d))\b/, then: /(?:[\s,;.]+(?:y|pero)|[,;.])\s+(?:el |ella |el bebe |la bebe |luego |todavia )*no (?:quiso (?:comer|mamar|dormir|leche|biberon|pecho|la |el |nada)|(?:se )?(?:comio|mamo|durmio)|hizo|eructo|vomito|lloro)(?! (?:todo|mucho|mas|bien|casi))\b/, refuse: /^(?:(?:el|ella|el bebe|la bebe|hoy|todavia)\s)*no (?:se |le |quiso )?(?:comio|mamo|bebio|tomo|durmio|quiso|acepto|hizo|di|dimos|comer|mamar|tomar|toco|probo|trago|abrio la boca)(?! (?:todo|mucho|mas|bien|casi))\b/, but: /[,;.]?\s(?:pero|y luego|en su lugar)\s|[,;.]\s/, tail: /[,;.]\s*(?:pero )?(?:esto |eso )?(?:fue|era|paso)\s+(?:el |la )?/, bit: /^(?:solo|apenas|casi|la mitad|mitad|poco|todo|bien|mal|un poco)\b/, all: /\b(?:siempre|tod[ao]s|cada)\b/ },
  fr: { other: /(?:[\s,;.]+(?:et|mais)|[,;.])\s+(?:il |elle |bebe |ensuite )*(?:n'a pas|n'a rien|ne veut pas|n'a plus) (?:voulu|bu|dine|dejeune|goute|accepte|arrete|envie|de )(?! ?(?:tout|beaucoup|plus de|bien|presque|le prendre|la prendre|avaler|\d))/, then: /(?:[\s,;.]+(?:et|mais)|[,;.])\s+(?:il |elle |bebe |ensuite )*(?:n'a pas|n'a rien) (?:voulu (?:manger|teter|dormir|de |le |la )|mange|tete|dormi|fait|vomi|pleure)(?! (?:tout|beaucoup|plus|bien|presque))\b/, refuse: /^(?:(?:il|elle|bebe|aujourd'hui)\s)*(?:n'a (?:pas|rien)|n'a pas voulu|je n'ai pas) (?:mange|bu|tete|pris|dormi|voulu|fait|donne|touche|goute|avale)(?! (?:tout|beaucoup|plus|bien|presque))\b/, but: /[,;.]?\s(?:mais|et puis|a la place)\s|[,;.]\s/, tail: /[,;.]\s*(?:mais )?(?:ca |cela |c')?(?:etait|c'etait|s'est passe)\s+(?:le )?/, bit: /^(?:seulement|juste|presque|la moitie|moitie|peu|tout|bien|mal|un peu)\b/, all: /\b(?:toujours|toutes?|chaque)\b/ }
};
// Refused, or did not happen, without a "não" before the verb: "recusou o biberão", "no bottle today". (who refused the rest, or more, drank some)
/* "no quiso el resto del biberón": the bottle was had, and what was left refused */
const scRestOf = (s, lc) => typeof VS_REST === 'object' && !!VS_REST[lc] && (String(s).search(VS_REST[lc]) >= 0 || /(?:didn ?['’]?t|did not) finish|n[ãa]o acabou|no (?:se )?(?:termin|acab)[óo]|n ?['’]a pas (?:fini|termin[ée])/i.test(s));
const SC_REFUSED = {
  pt: /^(?:(?:ele|ela|o bebe|a bebe|hoje|ainda)\s)*(?:(?:recusou|rejeitou)(?! (?:(?:o|a|os|as) )?(?:resto|fim|final|mei[oa]|metade|mais|ultim\w*)\b)|(?:nao (?:houve|teve)|sem|nenhuma?) (?:nenhuma? )?(?:biber\w+|mamadeira))\b/,
  en: /^(?:(?:he|she|baby|the baby|today|still|there was|we|we've|they)\s)*(?:(?:turned down|rejected|pushed away)(?! (?:(?:the|his|her|a) )?(?:rest|end|half|more|last|remaining)\b)|(?:had )?no bottles?|(?:has not|hasn't|hasnt|has n't) (?:had|taken|wanted|drunk)(?: (?:a|any|his|her|the))? bottles?)\b/,
  es: /^(?:(?:el|ella|el bebe|la bebe|hoy|todavia)\s)*(?:(?:rechazo|ha rechazado)(?! (?:(?:el|la) )?(?:resto|final|medio|media|mitad|mas|ultim\w*)\b)|(?:no (?:hubo|tuvo|ha habido)|sin|ningun) (?:ningun )?biber\w+|no ha (?:querido|tomado|bebido)(?! (?:todo|mucho|mas|bien|casi)))\b/,
  fr: /^(?:(?:il|elle|bebe|aujourd'hui)\s)*(?:a (?:refuse|repousse|rejete)(?! (?:(?:le|la) )?(?:reste|fin|moitie|demi|plus|dernier\w*)\b)|(?:pas de|aucun|sans|n'a pas eu de|il n'y a pas eu de) biberons?)\b/
};
// "quatro fraldas ontem: 8h, 11h, 16h e 20h, sempre com cocó" to "fralda com cocó ontem às 8h" and so on; null when it is not that
const SC_LIST = {
  pt: { n: 'fraldas|xixis|cocos|biberoes|mamadeiras|mamadas|sestas|sonecas', one: { biberoes: 'biberão', cocos: 'cocó' }, at: 'às', and: 'e', all: 'sempre|ambas|ambos|todas|todos|as duas|os dois|cada uma|cada um' },
  en: { n: 'nappies|diapers|wees|poos|bottles|feeds|naps', one: { nappies: 'nappy' }, at: 'at', and: 'and', all: 'always|both|all|each|every one|all of them' },
  es: { n: 'panales|biberones|tomas|siestas|pises|cacas', one: { panales: 'pañal', biberones: 'biberón', pises: 'pis' }, at: 'a las', and: 'y', all: 'siempre|ambos|ambas|todos|todas|los dos|las dos|cada uno|cada una' },
  fr: { n: 'couches|biberons|tetees|siestes|pipis|cacas', one: { tetees: 'tétée' }, at: 'à', and: 'et', all: 'toujours|toutes les deux|tous les deux|toutes|tous|chacune?|chaque fois' }
};
function lgList(s, f, lc) {
  const X = SC_LIST[lc], NW = (NLU_NUM[lc] || NLU_NUM.pt).w, h = `(?:${X.at.replace('à', 'a').replace('às', 'as')} )?\\d{1,2}(?:\\s?[h:]\\s?\\d{2}|\\s?h)?(?:\\s?[ap]m)?`; if (s.length !== f.length) return null;
  const m = new RegExp(`^(?:(?:fez|teve|foram|mudei|bebeu|mamou|had|did|changed|hizo|tuvo|cambie|a fait|a eu|j'ai change)\\s)?(\\d|[a-z]+)\\s(${X.n})\\b([^:,\\d]*?)\\s*[:,]?\\s*(${h}(?:\\s*,\\s*${h})*\\s*,?\\s+${X.and}\\s+${h})(?!\\s?(?:ml|min|mg|g|kg)\\b)(?:[\\s,;.]+(.*?))?[.\\s]*$`).exec(f);
  if (!m) return null; const n = /^\d$/.test(m[1]) ? +m[1] : NW[m[1]] , H = m[4].match(new RegExp(h, 'g')); if (!n || n < 2 || !H || H.length !== n) return null;
  const rest = String(m[5] || '').replace(new RegExp(`\\b(?:${X.all})\\b`, 'g'), ' ').replace(/\s+/g, ' ').trim(); if (/\d|[,;]/.test(rest.replace(/\b\d{1,3} ?ml\b/, ''))) return null; const w = X.one[m[2]] || m[2].replace(/s$/, '');
  // (an hour past noon among them: they are all read on the 24-hour clock)
  const T = H.map(t => t.replace(/^(?:as|at|a las|a) /, '')), h24 = T.some(t => parseInt(t) > 12), hh = t => { const z = /^(\d{1,2})(?:\s?[h:]\s?(\d{2}))?/.exec(t); return h24 ? `${z[1].padStart(2, '0')}:${z[2] || '00'}` : t; };
  return T.map(t => `${w} ${rest} ${m[3].trim()} ${X.at} ${hh(t)}`.replace(/\s+/g, ' '));
}
// The same in a long talk, part by part: a bottle or a breastfeed with nothing in it, made only of words that refuse it, is a note
function scRefuse(plan) {
  const lc = lgLc(lgL()), W = plan.recs.words; if (!W) return plan; const gone = new Set();
  plan.recs.forEach((r, i) => {
    if (r.k !== 'feed' || r.ml || r.lm || r.rm || r.end || !r._cs || r._cs.length !== 1 || !W[r._cs[0]]) return;
    const t = W[r._cs[0]].join(' ').replace(/(['’]) (?=\p{L})/gu, '$1') /* ("hasn' t") */.replace(/^[\s,;.]+/, '').replace(/^(?:(?:e|y|and|et|mas|but|pero|mais|depois|then|luego|puis)\s+)+/i, '').trim(), f = lgFlatS(t); if (!SC_AFTER[lc].refuse.test(f) && !SC_REFUSED[lc].test(f) || scRestOf(t, lc)) return;
    plan.recs[i] = { k: 'note', ts: r.ts, text: t.slice(0, 200), _t: r._t, _clk: r._clk, _cs: r._cs }; gone.add(i);
  });
  if (gone.size) plan.asks = (plan.asks || []).filter(a => !gone.has(a.i) && !(a.group || []).some(g => gone.has(g.i)));
  return plan;
}
// Runs on the plan of a sentence just typed or said (not on a long talk): puts right what is certain, and asks the rest
function scAfter(text, plan, now) {
  let R = plan.recs; if (!R || !R.length) return plan; now = now || Date.now(); const upd = R.some(r => r._upd); // (with an open record being closed, only what is asked)
  const L = lgL(), lc = lgLc(L), A = SC_AFTER[lc], s = String(text), f = lgFlatS(s), n0 = R.length, doubt = r => { if (!r._hq) r._hq = { why: 'noise' }; }; let chg = false;
  const one = t => { try { return (ledgerParse(t, now) || []).filter(r => !r._unk); } catch (e) { return []; } }, clean = t => t.replace(/^[\s,;.]+/, '').replace(/^(?:e|y|and|et|mas|but|pero|mais)\s+/i, '').trim(), note = t => ({ k: 'note', ts: now, text: clean(t).slice(0, 200), _t: false });
  // where a remark ends and the next record begins: "..., vomitou 20 ml, às 17h dei 5 ml de brufen". [remark, records]
  // (one of yesterday, written after midnight or the next morning, is a record too, and its hour is asked; after "a próxima toma" a dose with a later hour is not one)
  const rest = (b, strict) => { const fb = lgFlatS(b); if (fb.length === b.length) for (const m of fb.matchAll(strict ? /[,;.](?!\d)\s*(?:(?:e|y|and|et|mas|but|pero|mais)\s)?/g : /[,;.](?!\d)\s*(?:(?:e|y|and|et|mas|but|pero|mais)\s)?|\s(?:e|y|and|et|mas|but|pero|mais|depois|luego|then|puis)\s/g)) { if (m.index < 3) continue; const t = b.slice(m.index + m[0].length); if (!/[a-z]{3}/.test(lgFlatS(t).replace(/\b(?:mais|more|mas|plus|gotas?|drops?|gouttes?)\b/g, '')) || SC_TALK[lc].later.test(lgFlatS(t))) continue; const C = one(t); if (C.length && C.every(r => r.k !== 'note') && !C.some(r => r._clk && r.ts > now + 5 * MIN) && !(strict && C.some(r => r.k === 'med' && r._clk && day0(r.ts) < day0(now)))) { C.forEach(r => { if (r._clk && day0(r.ts) < day0(now)) doubt(r); }); return [b.slice(0, m.index), C]; } } return [b, []]; };
  if (!upd) {
  // "duas fraldas de tarde: 13h e 14h30, ambas com cocó": so many of one thing, and as many hours. One by one
  { const g = lgList(s, f, lc); if (g) { const X = g.map(one); if (X.every(x => x.length === 1 && x[0]._clk && x[0].k !== 'note') && new Set(X.map(x => x[0].ts)).size === X.length) { R = X.map(x => x[0]); R.forEach((r, i) => { const z = /(\d\d):(\d\d)$/.exec(g[i]), d = new Date(r.ts); if (z && r._hq && d.getHours() === +z[1] && d.getMinutes() === +z[2]) delete r._hq; }); chg = true; } } }
  // "não comeu o iogurte, mas mamou": what was refused is a note
  const no = SC_REFUSED[lc].test(f); if ((no || A.refuse.test(f)) && !scRestOf(s, lc)) { const c = A.but.exec(f) || SC_THENACT[lc].exec(f), a = c ? s.slice(0, c.index) : s, b = c ? s.slice(c.index + c[0].length) : '', B = b ? one(b) : []; if (!R.every(r => r.k === 'note' || r.k === 'sym') && (!b || B.length || no && !/\d/.test(b))) { const nt = { k: 'note', ts: now, text: (b && !B.length ? s : a).trim().slice(0, 200), _t: false }; R = B.length && SC_SIDEW.test(lgFlatS(a)) ? B : [nt, ...B]; chg = true; /* (the side that was not wanted says nothing more) */ } }
  // "dei 5 ml de brufen e cuspiu 3 ml": the 3 ml are not a bottle. How much it took is asked
  { const g = /[\s,;.]+(?:e|mas|and|but|y|pero|et|mais)?\s*(?:ele |ela |he |she |il |elle |el |ella )?(?:cuspiu|deitou fora|bolsou|vomitou|entornou|entornei|spat|spit|threw up|spilled|spilt|dribbled|escupio|tiro|vomito|regurgito|derramo|a recrache|a vomi|a crache|a regurgite)(?: (?:out|up|fora))? (?:uns |cerca de |about |unos |environ )?[\d.,]+ ?ml\b.*$/.exec(f); if (!chg && g && g.index > 2 && s.length === f.length && R.some(r => r.k === 'med' || r.k === 'feed')) { const B = one(s.slice(0, g.index)), z = B[B.length - 1]; if (z && (z.k === 'med' || z.k === 'feed')) { if (z.k === 'med') z._dq = 1; const [t, C] = rest(clean(s.slice(g.index))); C.forEach(r => { if (!r._t && z._t && !/\b(?:depois|agora|then|now|luego|ahora|puis|maintenant)\b/.test(f)) doubt(r); }); R = [...B, note(t), ...C]; chg = true; } } }
  // "dei 2 ml de brufen e não quis comer": what did not happen is a note, and what was given stays
  { const g = A.then.exec(f) || R.some(r => r.k === 'med' || r.k === 'note') && A.other.exec(f); if (!chg && g && g.index > 2 && s.length === f.length) { const B = one(s.slice(0, g.index)).filter(r => r.k !== 'note'), b = clean(s.slice(g.index)); if (B.length && (A.then.test(f) || B.some(r => r.k === 'med'))) { const [t, C] = rest(b); R = [...B, note(t), ...C]; chg = true; } } }
  // "dei brufen 2 ml às 9 e daqui a 8 horas dou outra vez": what comes later is a note, and never the hour of what was given
  { const g = SC_TALK[lc].later.exec(f); if (!chg && g && g.index > 6 && R.some(r => r.k === 'med')) { const c = /[\s,;.]+(?:e|y|and|et)?\s*$/.exec(f.slice(0, g.index)), i = c ? c.index : g.index, B = one(s.slice(0, i)); if (s.length === f.length && B.length && B.some(r => r.k === 'med')) { const [t, C] = rest(s.slice(g.index).trim(), true); R = [...B, note(t), ...C]; chg = true; } } }
  // "cocó às 7h, xixi às 11h30": each piece is a record, with its own hour
  const P = s.split(/\s*[,;]\s+/).filter(Boolean); if (!chg && P.length > 1 && P.length > R.filter(r => !r._unk).length) { const X = P.map(one); if (X.every(x => x.length === 1 && x[0]._t && x[0]._clk && x[0].k !== 'note') && new Set(X.map(x => x[0].ts)).size === P.length) { R = X.map(x => x[0]); chg = true; } }
  // "quatro fraldas ontem: 8h, 11h, 16h e 20h, sempre com cocó"
  if (R.length > 1 && R.every(r => r.k === R[0].k && r._hq && r._many)) { const H = [...f.matchAll(/(?<![\d.,])(\d{1,2})\s?(?:h|:)\s?(\d{2})?(?!\d)/g)].map(m => [+m[1], +(m[2] || 0)]).filter(h => h[0] < 24); if (H.length === R.length) { const d = day0(R[0].ts), w = R.some(r => r.w), k = R.some(r => r.d), all = A.all.test(f); R.forEach((r, i) => { r.ts = lgMk(d, 0, H[i][0], H[i][1], now); delete r._hq; r._t = true; if (r.k === 'nappy' && all) { r.w = w ? 1 : 0; r.d = k ? 1 : 0; } }); chg = true; } }
  // "dei brufen 5 ml às 8h e às 16h": the hours of a list go up. When they do not, and as they were said they do, they are as said
  { const T = R.filter(r => r._t && r._clk && !r.end), H = [...f.matchAll(/(?<![\d.,])(\d{1,2})(?:\s?h(?:oras?|eures?)?\b\s?(\d{2})?|:(\d{2}))?(?!\s?(?:ml|mg|mcg|g|kg|cm|min\w*|gotas?|drops?|gouttes?|ui|x|vezes|[ap]m|[.,]\d)|\d)/g)].map(m => [+m[1], +(m[2] || m[3] || 0)]).filter(h => h[0] < 24);
    if (T.length > 1 && T.length === R.length && T.every(r => r.k === T[0].k && (r.name || '') === (T[0].name || '') && day0(r.ts) === day0(T[0].ts)) && H.length === T.length) { const X = H.map(h => lgMk(day0(T[0].ts), 0, h[0], h[1], now)), up = Y => Y.every((t, i) => !i || t > Y[i - 1]); if (!up(T.map(r => r.ts)) && up(X) && X[X.length - 1] <= now + 5 * MIN) { T.forEach((r, i) => { r.ts = X[i]; }); chg = true; } } }
  // "dormiu meia hora e acordou às 10h15": the hour of waking is its end
  { const z = R.find(r => r.k === 'sleep' && r.end && !r._t), v = R.find(r => r._k === 'woke' && r._clk); if (z && v && z.end > v.ts) { const len = z.end - z.ts; z.end = v.ts; z.ts = v.ts - len; z._t = true; R = R.filter(r => r !== v); chg = true; } }
  // "puré às 11h20, comeu só metade": what is said of a meal is not another
  for (let i = 1; i < R.length; i++) if (R[i].k === 'feed' && R[i].m === 'solid' && !R[i]._t && R[i - 1].k === 'feed' && R[i - 1].m === 'solid' && A.bit.test(lgFlatS(R[i].food || ''))) { R[i - 1].note = [R[i - 1].note, R[i].food].filter(Boolean).join('. '); R.splice(i--, 1); chg = true; }
  // "pesou 6,9 kg, isto foi no sábado": the day said at the end is of what comes before
  { const m = A.tail.exec(f); const tl = m && f.slice(m.index); if (m && R.every(r => r._unk || day0(r.ts) === day0(now)) && R.some(r => !r._unk)) { const d = f.slice(m.index + m[0].length), D = { pt: ['o de '], en: ['the one from ', 'the one '], es: ['el de ', 'el del '], fr: ['celui de ', "celui d'"] }[lc].map(x => scDay(L, x + d, true)).find(x => x && x.is); if (D && D.is) R = R.filter(r => !r._unk || !tl.includes(lgFlatS(r.text || '§'))); if (D && D.is) for (const r of R) { for (let n = 1; n < 9; n++) { const t = new Date(r.ts); t.setDate(t.getDate() - n); if (D.is(+t)) { const len = r.end ? r.end - r.ts : 0; r.ts = +t; if (r.end) r.end = r.ts + len; break; } } doubt(r); chg = true; } } }
  }
  // one with no hour among others that have it: the hour is asked, never now in silence
  if (R.length > 1 && !(L.now && L.now.test(lgNorm(s)))) R.forEach((r, i) => { if (R.length <= 4 && i > 0 && !r._t && !r._hq && !r._unk && !r._lead && r.k !== 'note' && R[i - 1]._t && R[i + 1] && R[i + 1]._t && R[i + 1]._clk) { doubt(r); chg = true; } });
  // a medicine "às 2", said in the afternoon, may have been at two in the morning
  R.forEach(r => { if (r.k !== 'med' || r._hq || !r._clk || r._fx) return; const d = new Date(r.ts), h = d.getHours(), b = r.ts - 12 * H; if (h >= 13 && h <= 18 && day0(b) === day0(r.ts) && !new RegExp(`(?<!\\d)${h}(?!\\d)`).test(f) && !/\b(?:tarde|afternoon|pm|p\.m|tarde|apres-midi|depois do almoco|after lunch)\b/.test(f)) { r._hq = { why: 'part', opts: [r.ts, b] }; chg = true; } });
  if (!chg) return plan;
  if (upd) return { ...plan, asks: [...lgAsksQ(R).filter(a => a.f === 'when' && !(plan.asks || []).some(b => b.i === a.i && b.f === 'when')).map(a => ({ ...a, opts: lgWhenOpts(R[a.i], now) })), ...(plan.asks || [])] };
  const asks = lgAsksQ(R), W = asks.filter(a => a.f === 'when'); for (const a of W) a.opts = lgWhenOpts(R[a.i], now);
  if (plan.recs.words && R !== plan.recs) R.words = R.length === n0 ? plan.recs.words : null;
  return { ...plan, recs: R, asks: asks.filter(a => a.f === 'dose').concat(W, (R.length === n0 ? plan.asks || [] : []).filter(a => a.f === 'whom'), asks.filter(a => a.f !== 'when' && a.f !== 'dose')) };
}
// Shows what would change. Returns false when the sentence is not a correction (it is read the usual way).
// Proposing the change itself ("de 90 para 120 ml") is off: four independent checks found sentences that would change or
// delete the wrong record, or write a wrong value. The app shows the records and the person opens the right one.
let scDirect = false;
const SC_FIX = {
  pt: /\b(?:corr(?:ig(?:e|ir)(?:-?me)?|ij(?:o|a|as)(?:-?me)?)|retific(?:o|a)|emend(?:a|ar|es?)|consert(?:a|ar|es?)|arrum(?:a|ar|es?)(?!.*(?:leite|congelador|freezer|frigorifico|geladeira))|alter(?:a|ar|es?)|(?:mud(?:a|ar|es?)|troc(?:a|ar|es?)|pass(?:a|ar|es?))(?=(?:\s+\S+){0,8}\s(?:para|pra|pro|pr[oa]s?|por|a ser)\s|\s+(?:la\s+|ai\s+)?(?:a\s+hora|o\s+horario|a\s+dose|a\s+quantidade|o\s+lado|a\s+mama|o\s+peito)\b)|(?:(?:ta|esta|ficou|estao)\s+(?:errad[oa]s?|mal(?:\s+(?:registad\w*|apontad\w*|anotad\w*|marcad\w*|escrit\w*|poe|coloca|bota|mete|corrig\w*|mud\w*|alter\w*|era|eram|foi|foram)|[\s,.;!]*$))|(?:botei|registei|registrei|apontei|anotei|marquei|escrevi|falei)\s+(?:errado|mal)|enganei(?:-?me)?\s+(?:n[oa]|com)|me\s+enganei\s+(?:n[oa]|com)))\b/,
  en: /\b(?:correct(?:ing)?|amend(?:ing)?|edit(?:ing)?|update|updating|fix(?:ing)?(?=\s+(?:the|that|this|my|his|her|it)\b)|chang(?:e|ing)(?=(?:\s+\S+){0,8}\s(?:to|into)\s|\s+(?:the|that|this|my)\s+(?:time|hour|dose|amount|side|bottle|feed|breastfeed|temp|temperature|sleep|nap)\b)|(?:dose|amount|time|bottle|feed|nappy|diaper|temp|temperature|sleep|nap|record|entry)\s+(?:is|was)\s+(?:wrong|incorrect)|should\s+be\b.*\bnot\b)\b/,
  es: /\b(?:corr(?:ig(?:e|eme|el[oa]s?)|egir|ij(?:o|a|as))|modific(?:a|ar|ame|al[oa]s?)|arregl(?:a|ar|ame|al[oa]s?)|rectific(?:a|ar)|cambi(?:a|ar|ame|al[oa]s?)(?=(?:\s+\S+){0,8}\s(?:a|por|en|que)\s|\s+(?:la\s+hora|la\s+dosis|el\s+horario|la\s+cantidad|el\s+lado|el\s+pecho|el\s+biberon)\b)|(?:la\s+dosis|el\s+biberon|la\s+toma|el\s+panal|la\s+temperatura|la\s+siesta)(?:\s+d(?:e|el)\s+\S+)?\s+esta\s+(?:mal|equivocad[oa])|puse\s+mal)\b/,
  fr: /\b(?:corrig(?:e|er|e-?moi)|modifi(?:e|er)|rectifi(?:e|er)|chang(?:e|er)(?=\s+(?:le|la|l'|les|ce|cette|cet|mon|ma|son|sa)\s*\S+(?:\s+\S+){0,7}\s(?:a|en|par|pour)\s|\s+(?:l'heure|la\s+dose|le\s+biberon|la\s+tetee|la\s+temperature|la\s+sieste|le\s+dernier|la\s+derniere)\b)|pass(?:e|er)(?=\s+(?:le|la|l'|les|ce|cette)\s*\S+(?:\s+\S+){0,7}\s(?:a|en)\s)|(?:la\s+dose|le\s+biberon|la\s+tetee|la\s+couche|la\s+temperature|la\s+sieste)(?:\s+d(?:e|u|')\s*\S+)?\s+est\s+(?:fauss?e?|incorrecte?|erronee?))\b/
};
const SC_REM_W = /\b(?:lembretes?|avisos?|alarmes?|reminders?|alarms?|recordatorios?|rappels?)\b/;
/* 111: "o brufen que apontei estava mal, foram três", "pus cinco de brufen mas eram três", "afinal o brufen foram três": it is the dose in the diary, and never another one */
const SC_MEDN = '(?:\\d|um[a ]|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|mei[oa]|metade|one|two|three|four|five|six|seven|eight|nine|ten|half|uno|una |dos|cuatro|siete|ocho|nueve|diez|media|medio|une? |deux|trois|quatre|cinq|six|sept|huit|neuf|dix|demi)';
const SC_MEDFIX = {
  pt: ['(?:registei|registrei|apontei|anotei|marquei|escrevi|pus|meti|botei|coloquei|falei|disse)', '(?:foi|foram|era|eram|sao|e)', '(?:afinal|na verdade|na realidade|pensando bem)', '(?:mal(?! dispost| d[aoe])|errad\\w+|trocad\\w+)'],
  en: ["(?:i|we|he|she|mum|dad)(?: ve| have|'ve)? ?(?:just )?(?:logged|put|noted|wrote|entered|recorded|said|typed)", "(?:was|were|it's|is|should have been|should be)", '(?:actually|in fact|on second thoughts|turns out)', '(?:wrong|incorrect|a mistake|off)'],
  es: ['(?:registre|apunte|anote|marque|escribi|puse|meti|dije)', '(?:fue|fueron|era|eran|son|es)', '(?:en realidad|al final|la verdad es que|pensandolo bien)', '(?:mal|equivocad\\w+|incorrect\\w+)'],
  fr: ["j'ai (?:note|enregistre|mis|marque|ecrit|dit|inscrit)", "(?:c'etait|c'est|etait|etaient|est)", '(?:en fait|finalement|en realite)', '(?:faux|fausse|mauvais\\w*|incorrecte?|errone\\w*)']
};
/* "a mamada da uma e quarenta afinal foram vinte e cinco minutos, emenda isso": the order to put it right, said last, with only little words after it; before it, what it was */
const SC_END = (() => { const E = (v, t) => new RegExp('(?<![a-z])(?:' + v + ')(?:[\\s,.!-]+(?:' + t + '))*[\\s,.!]*$'); return {
  pt: [E('(?:corrig|corrij|emend|mud|alter|troc|arranj|arrum|consert|acert|retific|ajeit)(?:a|e|ar|ir|es|as)', '-?(?:me|mo|ma|o|a|lo|la|no|na)|isso|isto|la|ai|essa|esse|aquilo|tu|por favor|pra mim|para mim|se faz favor|se fazes favor|se fizeres favor|faz favor|sff|anda|va|vai|entao|agora|na app|no app|no diario|no registo|no registro|ta|ta bem|ok|pode ser|podes|obrigad[oa]|filh[oa]|amor|querid[oa]|please'), /(?<![a-z])(?:foi|foram|era|eram|tinha|tinham|devia|deviam|estava|afinal|nao|mal|errad[oa]|engano|enganei)(?![a-z])/],
  en: [E('change|changing|fix|correct|amend|update|sort|edit|adjust|put', 'it|that|this|one|right|out|up|please|for me|will you|would you|can you|could you|ta|cheers|love|thanks|thank you|now|then|in the app|in the diary|in the log|straight'), /(?<![a-z])(?:was|were|should|wasn't|weren't|wrong|not|actually|had|meant)(?![a-z])/],
  es: [E('(?:corrig|corrij|cambi|arregl|modific|rectific|ajust|enmiend|edit)(?:e|a|ir|ar|ame|eme|al[oa]|el[oa]|amel[oa]|emel[oa])s?', 'eso|esto|lo|la|ahi|anda|porfa|por favor|ya|vale|venga|quieres|puedes|para mi|en la app|en el diario|gracias|hij[oa]|cariño|carino|ok'), /(?<![a-z])(?:fue|fueron|era|eran|tenia|habia|no|mal|equivocad[oa]|al final|deberia)(?![a-z])/],
  fr: [E('(?:corrig|chang|modifi|rectifi|arrang|ajust|remplac)(?:e|es|er|ez)', "le|la|les|l'|ca|cela|moi|s'il te plait|s'il vous plait|stp|svp|donc|vite|hein|merci|tu veux|tu peux|pour moi|dans l'appli|dans le journal|d'accord|ok|maintenant"), /(?<![a-z])(?:etait|etaient|c'etait|avait|a ete|pas|faux|fausse|trompee?|en fait|finalement|aurait)(?![a-z])/] }; })();
function scEnd(f, lc) { const E = SC_END[lc], m = E && E[0].exec(f); if (!m || m.index < 8) return false; const p = f.slice(0, m.index); return E[1].test(p) && !/(?<![a-z])(?:nao|not|don't|no|ne|n'|para|pra|to|a|de|tive de|que|quero|il faut|i had to|had to|couldn't|eu|i|ja|ele|ela|he|she|il|elle)\s*$/.test(p) && (lc === 'es' && /(?<![a-z])tomas?(?![a-z])/.test(p) ? 1 : scKinds(lgL(), p).length + scMeds(p).length) > 0; }
function scMedFix(text) {
  const lc = lgLc(lgL()), W = SC_MEDFIX[lc]; if (!W || /\?\s*$/.test(text) || typeof mdNamed !== 'function') return false;
  const f = lgFlatS(String(text)).replace(/[,.;:]+/g, ' ').replace(/\s+/g, ' '), B = '(?<![a-z])', E = '(?![a-z])', num = `(?: (?:so|apenas|mais|plutot|only|just|solo|de|como|mesmo))* ${SC_MEDN}`;
  const a = new RegExp(`${B}${W[0]}${E}(?: \\S+){1,14}? ${W[1]}${E}${num}`).test(f) && new RegExp(`${B}${W[0]}${E}(?: \\S+){0,8}? ${SC_MEDN}`).test(f), b = new RegExp(`^(?:\\S+ ){0,3}?${W[2]}${E}(?: \\S+){1,5}? ${W[1]}${E}${num}`).test(f), c = new RegExp(`${B}${W[0]}${E}(?: \\S+){0,8}? (?:est\\w+|ta|tava|ficou|was|is|were|era|etait|est) ${W[3]}${E}`).test(f);
  if (!a && !b && !c) return false; try { const N = mdNamed(text); return N.list.length === 1; } catch (e) { return false; }
}
/* 111 (causa 4) · A dose put right twice in one breath, with the reason in the middle: "corrige o brufen para três, não, são quatro, enganei-me porque estava escuro, corrige para quatro".
   One medicine, however long the reason: the dose in the diary is what opens, with the last amount said. "tinha posto cinco" is what it was, never the new amount. */
const SC_D2 = {
  pt: { v: '(?:corrig\\w*|corrij\\w*|mud\\w*|alter\\w*|troc\\w*|pass\\w*|emend\\w*|consert\\w*|arrum\\w*|poe|poem|ponha\\w*|mete|bota|coloca|ajust\\w*|retific\\w*)', to: '(?:para|pra|pro)', be: '(?:sao|e|foram|foi|eram|era|as)', no: '(?:nao|afinal|minto|alias|espera|quer dizer|digo)' },
  en: { v: '(?:correct|change|fix|make|put|set|edit|switch|adjust|update|move)', to: '(?:to|it|it s|it to|that to)', be: "(?:it s|it was|it is|that s|was|is|were|should be|should have been)", no: '(?:no|actually|sorry|i mean|wait|rather)' },
  es: { v: '(?:corr[ij]\\w*|cambi\\w*|pon\\w*|modific\\w*|arregl\\w*|ajust\\w*|rectific\\w*|pasal\\w*)', to: '(?:a|en|por)', be: '(?:son|es|fueron|fue|eran|era)', no: '(?:no|perdon|digo|miento|espera|en realidad)' },
  fr: { v: '(?:corrig\\w*|chang\\w*|modifi\\w*|mets|met|mettez|passe\\w*|rectifi\\w*|ajust\\w*)', to: '(?:a|en|pour|par)', be: "(?:c est|c etait|etait|etaient|est|sont)", no: '(?:non|pardon|enfin|plutot|en fait|attends)' }
};
const SC_DN = '(\\d{1,3}(?:[.,p]\\d{1,2})?)(?: (?:e|and a|and|y|et) (mei[oa]|half|medi[oa]|demie?))?(?![\\d:])', SC_DU = '(ml|mls|mililitros?|mililitres?|millilitres?|milliliters?|mg|gotas?|gotinhas?|gotitas?|drops?|gouttes?)', SC_DX = '(?! ?(?:h|horas?|hours?|heures?|o ?clock|am|pm|min\\w*|dias?|days?|jours?|vez\\w*|veces|times|fois|kg|quilos?|kilos?|graus|degrees|grados|degres|cm)(?![a-z]))';
function scDose2(text) {
  const W = SC_D2[lgLc(lgL())]; let f = ''; try { f = ' ' + lgNorm(vozFix(String(text || ''), LANG)).replace(/['’]/g, ' ').replace(/,(?!\d)/g, ' ,').replace(/\s+/g, ' ') + ' '; } catch (e) { } if (!W || !f.trim()) return null;
  const C = [], B = '(?<![a-z])', add = (re, k) => { for (const m of f.matchAll(new RegExp(re, 'g'))) { const G = m.slice(1).filter(x => x !== undefined), at = m.index + m[0].length; if (!G.length) continue; const n = parseFloat(m[1].replace(/[p,]/, '.')) + (m[2] ? .5 : 0); C.push({ n, u: m[3] || '', at, k }); } };
  add(`${B}${W.v}(?![a-z])(?: (?!,)\\S+){0,8}? ${W.to} ${SC_DN}(?: ${SC_DU}(?![a-z]))?${SC_DX}`, 2); add(`${B}${W.no}(?: ,| ${W.no})* (?:${W.be} )?${SC_DN} ${SC_DU}(?![a-z])()`, 1); add(`${B}${W.no}(?: ,| ${W.no})* ${W.be} ${SC_DN}(?: ${SC_DU}(?![a-z]))?${SC_DX}`, 1); add(`${B}${W.v}(?![a-z])(?: ,| \\S+){0,2}? ${SC_DN} ${SC_DU}(?![a-z])()`, 2);
  if (!C.length) return null; C.sort((a, b) => a.at - b.at || a.k - b.k); const z = C[C.length - 1], u = (z.u || (C.find(c => c.u) || {}).u || '').replace(/^m(?:l|ls|il\w*)$/, 'ml'); return z.n > 0 && z.n < 200 ? { n: z.n, u, many: new Set(C.map(c => c.at)).size, asked: C.some(c => c.k === 2) } : null;
}
/* the medicine it is about: the first one named that has a dose in the diary, or the only one named */
function scMed2(text) { try { const N = mdNamed(text).list, f = mdKey(text), D = list('med').filter(r => Date.now() - r.ts < 7 * DAY), P = N.map(m => ({ m, i: f.indexOf(' ' + m.key + ' '), d: D.some(r => mdIs(r, m)) })), H = P.filter(x => x.d); return (H.length ? H.sort((a, b) => a.i - b.i)[0] : P.length === 1 ? P[0] : {}).m || null; } catch (e) { return null; } }
function scTwice(text, f, lc) {
  if (f.split(/\s+/).length > 90 || !/\d|[a-z]/.test(f)) return false; const d = scDose2(text); if (!d || !d.asked || !scMed2(text)) return false;
  if (scKinds(lgL(), f).some(k => k !== 'med')) return false; if (scMeds(f).length > 1 && MD_TOLD.test(mdFlat(text))) return false; // (another dose told in the same talk is not swallowed)
  return SC_FIX[lc].test(f) || d.many > 1;
}
const scFrFix = (lc, t, f) => lc === 'fr' ? lgFlatS(t.replace(/(?<!\p{L})(?:chang|pass)é\p{L}*(?!\p{L})/giu, ' ')) : f;
function scFix(text) {
  const L = lgL(), lc = lgLc(L), t = String(text || '').normalize('NFC').trim(), f = lgFlatS(t);
  if (!f || /\?\s*$/.test(t)) return false; const long = f.split(/\s+/).length > 28;
  if (/^(?:(?:ele|ela|o bebe|a bebe) )?(?:esta|ficou) mal (?:d[aoe]s? |com |dispost)/.test(f)) return false;
  if (/^(?:enganei|enganamos|enganou|engane) (?:a |la )?(?:fome|hambre)\b/.test(f)) return false;
  if (SC_REM_W.test(f)) return false; if (scTwice(t, f, lc)) return true; if (scEnd(f, lc)) return true; if (long) return false; if (scMedFix(t)) return true;
  if (/^(?:como|porque|por que|how|why|pourquoi|comment|onde|where|donde|quando|when|cuando|quand|quanto|quant[oa]s|cuant[oa]s|combien|what|which|qual|quais|quel|quelle|o que|posso|devo|sera|ja )\b/.test(f)) return false;
  const f0 = scFrFix(lc, t, f);
  if (lc === 'pt' && /\b(?:tive|tenho|vou ter|preciso|teve) de (?:lhe )?mudar\b/.test(f0)) return false;
  if (lc === 'es' && /\b(?:acabo|acaba|acabamos|tengo|tuve|tenido|hay|voy|vamos|va|iba) (?:de|que|a) (?:le |la |lo )?cambiar\b/.test(f0)) return false;
  if (lc === 'fr' && /\b(?:du|dois|doit|devais|faut|fallait|vais|va|viens de|vient de) changer\b/.test(f0)) return false;
  if (!SC_FIX[lc].test(f0)) return false;
  const Q = SC_W[lc];
  return scKinds(L, f).length > 0 || scMeds(f).length > 0 || Q.last.test(f) || Q.rec.test(f);
}
function scCleanK(L, ks, txt) {
  let out = [...ks];
  if (out.includes('breast') || out.includes('bottle') || out.includes('solid')) out = out.filter(k => k !== 'feed');
  if (out.includes('feed') && (L.left.test(' ' + txt + ' ') || L.right.test(' ' + txt + ' ') || /\b(?:peito|mama|mamad\w*|breast\w*|nursing|pecho|teta|sein|tetee\w*|lado|side|cote|minut\w*|min)\b/.test(txt)) && !/\b(?:ml|mililitr\w*|millilitr\w*|oz|formula|lata|po|biber\w*|mamadeira|bottle\w*)\b/.test(txt)) out = out.map(k => k === 'feed' ? 'breast' : k);
  return [...new Set(out)];
}
// the records a correction may speak of: of the kinds and medicines said, the ones it seems to be first, never only those
function scList(q, H, text, now) {
  const L = lgL(), lc = lgLc(L), t = String(text), f = lgFlatS(t), meds = [f, ...f.split(/[,;.](?!\d)\s*/)].flatMap(x => scMeds(x));
  let kinds = scCleanK(L, [...new Set([...(q.kinds || []), ...scKinds(L, f)])], f);
  if (!meds.length && !kinds.length && /\b(?:noite|night|noche|nuit)\b/.test(f)) kinds.push('sleep');
  const all = scRecs({ kinds: [], when: null }, now).filter(r => now - (r.end || r.ts) < 7 * DAY);
  const match = (ms, ks) => {
    const otherK = ks.filter(k => k !== 'med' && k !== 'feed');
    return r => {
      if (ms.length && !otherK.length) return r.k === 'med' && ms.some(m => nluMedIs(r.name || '', m));
      return r.k === 'med' ? ms.some(m => nluMedIs(r.name || '', m)) || !ms.length && ks.includes('med') : ks.includes(vfKind(r)) || r.k === 'feed' && ks.includes('feed');
    };
  };
  const f0 = scFrFix(lc, t, f), fm = SC_FIX[lc] && SC_FIX[lc].exec(f0);
  let pri = [];
  if (fm && fm.index > 0) {
    const sub = f.slice(fm.index), ms = scMeds(sub), ks = scCleanK(L, scKinds(L, sub), sub);
    if (ms.length || ks.length) pri = all.filter(match(ms, ks));
  }
  const R = all.filter(match(meds, kinds)), hit = H.map(h => h.r), byTs = (a, b) => (b.end || b.ts) - (a.end || a.ts);
  const base = R.length ? R : hit.length || meds.length || kinds.length ? [] : all;
  return [...new Map([...hit, ...pri.sort(byTs), ...base.sort(byTs)].map(r => [r.id, r])).values()].slice(0, 12);
}
// A whole record that puts itself right half way ("foram 80, ai não, 70", "não larga do peito, foram 35 minutos") is a new one. Not when it points at a record
// of the diary, starts by putting something right, is about a medicine, or the same thing is already written at that time
const SC_PTS = /(?<![a-z])(?:ultim[oa]s?|last|previous|dernier\w*|anterior\w*|aquel[ea]s?|em vez|instead|en vez|au lieu|corrig\w*|corrij\w*|apag\w*|elimin\w*|remov\w*|delete|undo|borra\w*|efface\w*|supprim\w*|mud(?:a|ar|e) (?:o|a|para)|change (?:the|that|it)|cambia (?:el|la)|registo|registro|record|entry|diario|diary|era|eram|devia|should|tinha posto|escrevi|apontei|anotei|marquei|wrote|logged|(?:registad|apontad|anotad|repetid)[ao]s?|aparece|apparait|tambem (?:apontou|marcou|registou|anotou)|also (?:wrote|noted|put)|tambien (?:apunto|anoto|puso)|aussi (?:note|mis|ecrit)|baralhei|(?:nessa|nesta|essa|naquela) (?:muda|fralda|mamada|toma|sesta))(?![a-z])/, SC_PTF = /^(?:e |and |y |et )?(?:afinal|nao|no|non|not|engan\w+|errei|errado|wrong|sorry|desculpa|perdon|pardon|en realidad|actually|en fait|quer dizer|alias|ou melhor|digo)(?![a-z])/;
// "às quatro mudei-lhe a fralda, era cocó, não, era só xixi": it tells what was done, and the correction is of what was just said
const SC_DONE = /(?<![a-z])(?:mudei|mudamos|mudou|troquei|trocamos|mamou|bebeu|comeu|lanchou|jantou|almocou|dormiu|tirei|dei|demos|deu|levou|changed|fed|drank|ate|pumped|slept|gave|cambie|cambiamos|comio|bebio|durmio|di|dimos|change|mange|bu|dormi|tire|donne)(?![a-z])/;
// the act of the baby is told in the sentence itself: "era", "foram" are then of what is being told, and not of the diary
const SC_ACT = /(?<![a-z])(?:mamou|bebeu|comeu|lanchou|almocou|jantou|papou|dormiu|fez|tirei|tirou|mudei(?:-lhe)?|troquei|dei(?:-lhe)?|slept|drank|ate|fed|nursed|pumped|changed|bebio|comio|durmio|mamo|ha (?:mamado|bebido|comido|dormido|hecho)|a (?:bu|mange|dormi|tete|fait))(?![a-z])/, SC_SOFT = /(?<![a-z])(?:era|eram|aquel[ea]s?|devia|should)(?![a-z])/g;
// nothing like it in the diary, and the sentence tells a whole record: it is a new one, and not one to look for
function scAlone(text) { if (typeof piWhole !== 'function' || SC_PTF.test(lgFlatS(String(text)).trim()) || /(?<![a-z])(?:apag\w*|elimin\w*|remov\w*|corrig\w*|corrij\w*|delete|borra\w*|efface\w*|supprim\w*|ultim[oa]|last|registo|registro|record|repetid\w*|duplicad\w*)(?![a-z])/.test(lgFlatS(String(text)))) return false; try { return lgPlanOnce(String(text)).recs.some(r => !r._unk && !/^(?:med|temp|growth)$/.test(r.k) && !PI_BARE(r)); } catch (e) { return false; } }
// "não quis a esquerda mamou só na direita": what was done after what was refused, with no "mas" between them
const SC_THENACT = { pt: /(?<!(?:^| )(?:nao|ainda|nunca|lhe|se|so|ja)) (?=(?:so )?(?:mamou|bebeu|comeu|dormiu|tomou|pegou na|pegou no|fez)(?![a-z]))| (?=(?:foi )?so (?:coco|xixi)(?![a-z]))/, en: /(?<!not|n't|didnt|never|yet) (?=(?:he |she )?(?:only |just )?(?:fed|nursed|drank|ate|slept|took)(?![a-z]))/, es: /(?<!(?:^| )(?:no|se|lo|la|le|ha)) (?=(?:solo )?(?:mamo|bebio|comio|durmio|tomo)(?![a-z]))/, fr: / (?=(?:il |elle )a (?:seulement |juste )?(?:tete|bu|mange|dormi|pris)(?![a-z]))/ }, SC_SIDEW = /(?<![a-z])(?:esquerd|direit|left|right|izquierd|derech|gauche|droit)/;
function scNew(text) {
  const f = lgFlatS(String(text)).trim(), done = SC_DONE.test(f) || SC_ACT.test(f), f1 = done ? f.replace(SC_SOFT, ' ') : f; if (typeof piWhole !== 'function' || SC_PTS.test(f1) || SC_PTF.test(f) || lgIsQuestion(text)) return false; const whole = piWhole(text); if (!whole && !scTimed(text)) return false;
  let R = []; try { R = whole ? piRead(text, Date.now(), {}).recs : lgPlanCopy(text).recs; } catch (e) { return false; } if (!whole && (R.length !== 1 || R[0]._unk || R[0].k === 'note' || R[0].k === 'nappy' && !R[0].w && !R[0].d)) return false; if (f !== f1 && R.some(r => r.k === 'feed' && r.m === 'solid')) return false; /* (which food it was in the end is not known here) */ return !R.some(r => r.k === 'med' || recs && [...recs.values()].some(x => !x.x && x.k === r.k && x.m === r.m && Math.abs(x.ts - r.ts) < 6 * MIN));
}
// ("tirei leite às seis, noventa, não foram cem, foram noventa": done, at its hour, and with everything it needs)
const scTimed = text => { const f = lgFlatS(String(text)); return SC_DONE.test(f.split(/\s+/).slice(0, 6).join(' ')) && (f.split(/\s+/).length > 10 || typeof vozFix === 'function' && /\d ?h|(?:as|at|a las?) \d/.test(lgFlatS(vozFix(String(text), LANG)))); };
const SC_PLAN = /^(?:\S+ ){0,2}?(?:era para|eram para|estive para|ia|iamos|was going|were going|nearly|almost|iba|ibamos|j'allais|on allait) .*(?<![a-z])(?:nao|not|didn't|didnt|no|pas|non)(?![a-z])/;
function scHarm(text, q) {
  // (the fever itself is a value that can be corrected: "afinal tem 37,8 de febre"; what else is said with it still counts)
  if (typeof nluParse === 'function' && !(q && q.del)) { let P = null; const s = (typeof vozFix === 'function' ? vozFix(String(text), LANG) : String(text)).replace(/\d+/g, ' ') /* ("quarenta" is a number too) */.replace(/\b(febre|temperatura|fever|temperature|temp|fiebre|fi[eè]vre|temp[eé]rature|graus|degrees|grados|degr[eé]s)\b/gi, m => q && q.kinds && q.kinds.length === 1 && q.kinds[0] === 'temp' || /\b(?:febre|temperatura|fever|temperature|temp|fiebre|fi[eè]vre|temp[eé]rature)\b/i.test(text) && /\b\d\d[.,]\d\b/.test(text) ? ' ' : m); try { P = nluParse(s, null, { vocab: {} }); } catch (e) { } if (P && P.intent === 'alarm') return true; }
  // too much of a medicine is never a value to put right in silence
  if (/\b(a mais|demais|demasiad[oa]s?|de mas|overdose|sobredos\w*|surdos\w*|too much|too many|extra dose|de trop|engoliu|swallowed|se trago|avale)\b/.test(lgNorm(text)) && /\b(ml|gotas?|dose|doses|dosis|comprimidos?|pastillas?|tablets?|pills?|comprimes?|drops|gouttes|medic\w*|remedio|xarope)\b/.test(lgNorm(text))) return true;
  return false;
}
function scOpen(text, voice) {
  if (scPass || !me || VIEWER() || SC_REM_W.test(lgFlatS(String(text || '')))) return false;
  let q = null; try { q = scRead(text); } catch (e) { return false; }
  const fix = scFix(text);
  // it names a medicine and no dose of it is in the diary: there is nothing to put right, it is a dose to log (the safety net, rede.js)
  // and a dose told with no word of correction is a new dose: the same one in the diary is asked about by the confirmation
  let novo = false; if (!fix && !(q && q.del)) try { const N = mdNamed(text), D = list('med').filter(r => Math.abs(Date.now() - r.ts) < 48 * 3600e3); const R = mdRead(text); if ((N.list.length || N.gen) && (R.Q.length || R.H.length || MD_TOLD.test(mdFlat(text))) && (!D.some(r => !N.list.length || N.list.some(m => mdIs(r, m))) || MD_TOLD.test(mdFlat(text)) && !MD_NO[mdL()].test(mdFlat(text)) && !/\b(?:apag\w*|delete|remove|borra\w*|elimin\w*|supprim\w*|efface\w*|mud\w*|change|cambi\w*|chang\w*|altera\w*|corr\w*|foi|foram|was|era|fue|fueron|etait|c'etait|last|ultim[oa]|dernier\w*)\b/.test(mdFlat(text)))) novo = true; } catch (e) { }
  if (q && !q.strong && !q.del && SC_PLAN.test(lgFlatS(String(text)).trim())) q = null; // ("era para lhe dar, mas não dei")
  if (!q) {
    let X = null; try { if (!(typeof nluParse === 'function' && nluParse(String(text), null, { vocab: {} }).intent === 'alarm')) X = scTalk(text, Date.now()); } catch (e) { }
    if (!X && !scDirect && fix && !scHarm(text, null)) { scTalkOpen(text, voice, { list: scList({ kinds: [] }, [], text, Date.now()), fix: true }); return true; }
    if (!X || novo && !X.later || !X.later && !fix && scNew(text)) return false;
    if (!X.q) { scTalkOpen(text, voice, fix ? { ...X, fix: true } : X); return true; }
    if (!scDirect) { const l0 = scList(X.q, X.H, text, Date.now()); if (!l0.length && !fix && scAlone(text)) return false; scTalkOpen(text, voice, { list: l0, fix }); return true; }
    SC = { q: X.q, voice, H: X.H.slice(0, 4), i: X.H.length > 1 ? -1 : 0, text: String(text) }; scSheet(); return true;
  }
  if (novo) return false;
  if (!fix && !q.strong && !q.del && !q.bare && !(!scTimed(text) && /\d/.test(lgNorm(vozFix(String(q.x || ''), LANG))) && /\d/.test(lgNorm(vozFix(String(q.old || ''), LANG))) && !/(?<![a-z])(?:ai|ah|oh|ups|oops|espera|peraii?|wait|hang on|enganei-me|me enganei|uy|ay|attends|que digo|minto)(?![a-z])/.test(lgFlatS(String(text)))) && scNew(text)) return false; // ("80, ai não, 70" and "não larga do peito" are told now; "foi 90, não 70" may be one in the diary)
  // a question, or a sign of alarm, goes where it always went ("mandou-me corrigir", "não respira" are never corrections)
  if (!fix && lgIsQuestion(text) || /^(?:como|porque|how|why|por que|pourquoi|comment)\b/.test(lgNorm(text)) || !fix && /\b(como|porque|how|why|por que|pourquoi|comment)\b/.test(lgNorm(text))) return false;
  if (scHarm(text, q)) return false;
  const now = Date.now(), H = scFind(q, now);
  if (q.soft && !fix && !(H[0] && H[0].o && now - (H[0].r.end || H[0].r.ts) < 6 * 3600e3)) return false;
  if (q.bare && !fix && !H.length) return false;
  // a new record next to an old one: "o último biberão foi às 10h40" with one at 10:30 may put it right; with one at 7:00 it is another
  if (q.unsure && !q.soft && !fix) {
    const near = H.filter(h => h.o && Math.abs((h.o.end || h.o.ts) - (h.r.end || h.r.ts)) <= 45 * MIN); let own = []; if (q.bare && !q.subj) { try { own = (ledgerParse(String(text), now) || []).filter(x => !x._unk && x.k !== 'note'); } catch (e) { } }
    if (!near.length || own.length) return false; H.length = 0; H.push(...near);
  }
  if (!H.length && !fix && !q.strong && !q.old && !q.del && scMore(lgL(), q.x).length) return false; // "afinal o cocó tinha sangue": says more than a value
  if (!scDirect) { const l0 = scList(q, H, text, now); if (!l0.length && !q.del && !fix && !q.strong && scAlone(text)) return false; scTalkOpen(text, voice, { list: l0, fix: fix || !!q.del }); return true; }
  SC = { q, voice, H, i: q.pick && H.length > 1 ? -1 : 0, text: String(text) }; scSheet(); return true;
}
// a dose this big is asked about, as in a new record (ledger.js): "2,5" heard as "25"
const scBig = d => { const v = parseFloat(String(d).replace(',', '.')); return v > (/ml\b/i.test(d) ? 15 : 25) && !/m[ci]?g\b|ui\b|iu\b/i.test(d); };
function scSheet() {
  if (!SC) return; const h = SC.H[SC.i], q = SC.q, others = SC.H.map((x, i) => i).filter(i => i !== SC.i && (q.del || SC.H[i].o));
  const said = `<p class="mute" style="margin-top:0" data-notr>«${esc(SC.text.slice(0, 200))}»</p>`, again = `<button class="btn" style="flex:1" data-a="scnew">É um registo novo</button>`;
  // not sure which one: they are all shown, and none is proposed
  if (SC.i < 0) return openSheet(`<h3>Qual destes registos?<button class="btn sm" data-a="close">Cancelar</button></h3>${said}${SC.H.map((x, i) => q.del || x.o ? `<button class="btn wide" style="margin-top:.4rem;text-align:left" data-a="scalt" data-v="${i}"><span data-t>${esc(scLine(x.r))}</span></button>` : '').join('')}${q.del ? '' : `<div class="row" style="margin-top:.6rem">${again}</div>`}`);
  if (!h || h.same) return openSheet(`<h3>${h ? 'Já está assim' : q.del ? 'Não encontrei esse registo' : 'Não sei qual registo corrigir'}<button class="btn sm" data-a="close">Fechar</button></h3>${said}${h ? `<div class="card"><b data-t>${esc(scLine(h.r))}</b></div>` : ''}<p>${h ? 'Este registo já tem esse valor. Nada mudou.' : q.del ? 'Não há nenhum registo com o que disseste. Nada foi apagado.' : 'Nada mudou. Diz também o que foi, por exemplo «o último biberão foi às 10», ou abre o registo e corrige-o.'}</p>${q.del ? '' : `<div class="row">${again}</div>`}`);
  const HD = !q.del && h.o && h.o.k === 'med' && h.o.dose && h.o.dose !== h.r.dose && scBig(h.o.dose) ? `<div class="alert amber" id="sc-dose" data-t><b>${esc(tx('Não percebi bem a dose. Foi {a}?', { a: h.o.dose }))}</b></div>` : '';
  const alt = others.length ? `<p class="mute" style="margin-bottom:.3rem">É outro registo?</p>${others.map(i => `<button class="btn wide" style="margin-top:.4rem;text-align:left" data-a="scalt" data-v="${i}"><span data-t>${esc(scLine(SC.H[i].r))}</span></button>`).join('')}` : '';
  if (q.del) return openSheet(`<h3>Apagar este registo?</h3>${said}<div class="card"><b data-t>${esc(scLine(h.r))}</b></div><small class="mute" style="display:block">Fica 30 dias em Apagados recentemente.</small>${alt}<div class="row savebar"><button class="btn" data-a="close">Cancelar</button><button class="btn red" style="flex:1" data-a="scok">Apagar</button></div>`);
  openSheet(`<h3>Corrigir este registo?<button class="btn sm" data-a="close">Cancelar</button></h3>${said}
    <div class="card"><div class="kv"><span>Antes</span><b class="scwas" data-t>${esc(scLine(h.r))}</b></div><div class="kv"><span>Depois</span><b class="scnow" data-t>${esc(scLine(h.o))}</b></div></div>${HD}${alt}
    <div class="row savebar">${HD ? `<button class="btn" data-a="scok">Corrigir</button><button class="btn pri" style="flex:1" data-a="close">Cancelar</button>` : q.unsure ? `<button class="btn" data-a="scok">Corrigir</button>${again.replace('"btn"', '"btn pri"')}` : `${again}<button class="btn pri" style="flex:1" data-a="scok">Corrigir</button>`}</div>`);
}
if (typeof EXTRA_ACTIONS === 'object') Object.assign(EXTRA_ACTIONS, {
  scalt(d) { if (!SC || !SC.H[+d.v]) return; SC.i = +d.v; scSheet(); },
  scnote() { if (!SC) return; const s = SC; SC = null; document.body.classList.remove('open'); put({ k: 'note', ts: Date.now(), text: s.text.slice(0, 600) }); toast('Guardado como nota'); render(); },
  scnew() { if (!SC) return; const s = SC; SC = null; document.body.classList.remove('open'); scPass = true; try { lgSubmit(s.text, s.voice); } finally { scPass = false; } },
  scok() {
    if (!SC) return; const h = SC.H[SC.i], del = SC.q.del; SC = null; if (!h) return;
    document.body.classList.remove('open'); const cur = recs.get(h.r.id); if (!cur || cur.x) return toast('Este registo já não existe');
    if (del) { haptic([10, 60, 10]); put({ ...cur, x: 1 }); toast('Apagado', cur.id, 'del'); return render(); }
    // only the fields that were put right: what changed meanwhile on another phone stays
    const o = { ...cur }; for (const k of scDiff(h.r, h.o)) { if (h.o[k] === undefined) delete o[k]; else o[k] = h.o[k]; }
    const keep = () => { document.body.classList.remove('open'); haptic(); const now = recs.get(o.id); if (!now || now.x) return toast('Este registo já não existe'); put(now === cur ? o : { ...now, ...Object.fromEntries(scDiff(cur, o).map(k => [k, o[k]])) }); LS.set('lgLast', [o.id]); toast('Corrigido.', o.id, true); render(); };
    if (typeof msCorr === 'function' && msCorr(o, cur, SC_MS.get(h.o), keep)) return; keep();
  }
});
if (typeof module === 'object' && module.exports) module.exports = { vfRead, vfApply };
