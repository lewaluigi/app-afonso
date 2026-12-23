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
function vfAnswer(text) {
  if (!VC_ON() || !lgCtx) return false;
  // "não foram 5 ml, foram 3 ml": what is denied is not the new value
  text = String(text || '').replace(/^\s*(?:(?:mas|but|pero|mais)\s+)?(?:afinal|na verdade|na realidade|al final|en realidad|finalement|en fait|actually|in fact)[\s,]+(?=\S)/iu, '').replace(/^\s*(?:não|nao|no|non|not|ce)\s*,?\s*(?:foram|foi|eram|era|fueron|fue|it was|it wasn['’]?t|wasn['’]?t|n['’](?:é|e)tait pas|c['’](?:é|e)tait pas)?\s*[^,;]*?\d[^,;]*[,;]\s+(?=[^,;]*(?:\d|[\p{L}]+\s*(?:mls?|gotas?|drops?|gouttes?)))/iu, '');
  const res = vfRead(text, lgDraft, Date.now());
  if (res.why === 'which') {
    const m = tr('Não sei qual registo corrigir. Diz também o que foi, por exemplo «a fralda foi às dez».'); toast(m);
    if (typeof lgHands === 'function' && lgHands()) lgSay(m.replace(/[«»]/g, '')).then(() => { if (lgCtx) lgSheet(); }); // said, then read and listen again
    return true;
  }
  if (res.why) return false;
  vfApply(res, lgDraft); lgCtx.edited = true; lgCtx.vfix = (lgCtx.vfix || 0) + 1;
  toast(res.del.length && !res.set.length ? tr('Tirei.') : tr('Corrigido.'));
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
    strong: /^(?:(?:ups|oops|opa|ai|ah|oh|desculpa|desculpem|nao)[\s,.!]+)*(?:(?:foi|houve|ha) (?:um )?)?(?:engano(?: meu)?|enganei-me|enganei|enganamo-nos|errei|erro(?: meu)?|errado|esta (?:errado|mal)|correcao|corrige|corrigir|corrijo|retifico|emenda|emendar|quero corrigir)\b[\s,.:;!-]*/,
    mid: 'afinal|alias|na verdade', weak: /^(?:(?:ups|oops|ah|oh)[\s,.!]+)?(?:afinal(?: de contas)?|alias|desculpa|perdao|na verdade|na realidade|ou melhor|melhor dizendo|quer dizer|nao(?=\s*,))[\s,.:;!-]+/,
    cop: '(?:foi|foram|era|eram|tinha|teve)', not: 'nao', also: /\btambem\b/, inst: '(?:em vez|ao contrario|no lugar) d[aeo]s?', last: /\b(ultim[ao]|anterior|de ha pouco|que (?:acabei|registei|escrevi|guardei|pus))\b/, rec: /\b(registos?|registros?|isso|isto|esse|este|que (?:acabei|registei|escrevi|guardei|pus))\b/,
    del: /^(?:(?:ups|nao|engano|enganei-me|por favor|podes)[\s,.!]+)*(?:apaga|apagar|apague|elimina|eliminar|remove|remover|anula|anular|deita fora|tira|desfaz)\b/, end: /\b(acordou|acabou|terminou|ate as|parou)\b/, all: /\b(tudo|todos|todas)\b/
  },
  en: {
    strong: /^(?:(?:oops|ah|oh|sorry|no|wait)[\s,.!]+)*(?:(?:that was |it was |it's )?(?:a )?mistake|my mistake|wrong|that's wrong|correction|correct that|i got it wrong|i was wrong|fix that|change that)\b[\s,.:;!-]*/,
    mid: 'actually|in fact', weak: /^(?:(?:oops|ah|oh)[\s,.!]+)?(?:actually|sorry|i mean|i meant|rather|in fact|wait|no(?=\s*,))[\s,.:;!-]+/,
    cop: "(?:it was|it were|they were|there were|was|were|it's|is|had)", not: 'not', also: /\b(also|too)\b/, inst: 'instead of|rather than', last: /\b(last|latest|previous|that i just)\b/, rec: /\b(records?|entry|log|that|this|it|one)\b/,
    del: /^(?:(?:oops|no|sorry|please|mistake)[\s,.!]+)*(?:delete|remove|erase|undo|scrap)\b/, end: /\b(woke|ended|finished|stopped|until)\b/, all: /\b(all|everything)\b/
  },
  es: {
    strong: /^(?:(?:uy|ups|ah|oh|perdon|no)[\s,.!]+)*(?:(?:fue|hubo) (?:un )?)?(?:error(?: mio)?|me equivoque|me he equivocado|equivocado|esta mal|correccion|corrige|corregir|corrijo)\b[\s,.:;!-]*/,
    mid: 'al final|en realidad', weak: /^(?:(?:uy|ups|ah|oh)[\s,.!]+)?(?:al final|en realidad|perdon|perdona|mejor dicho|quiero decir|digo|no(?=\s*,))[\s,.:;!-]+/,
    cop: '(?:fue|fueron|era|eran|tenia|tuvo|es|son)', not: 'no', also: /\btambien\b/, inst: 'en (?:vez|lugar) de(?: las?|l)?', last: /\b(ultim[ao]|anterior|que (?:acabo|registre|escribi|guarde))\b/, rec: /\b(registros?|eso|esto|ese|este|que (?:acabo|registre|escribi|guarde))\b/,
    del: /^(?:(?:uy|ups|no|error|por favor)[\s,.!]+)*(?:borra|borrar|elimina|eliminar|quita|quitar|anula|anular|deshaz)\b/, end: /\b(se desperto|desperto|acabo|termino|hasta)\b/, all: /\b(todo|todos|todas)\b/
  },
  fr: {
    strong: /^(?:(?:oups|ah|oh|pardon|non|desole|desolee)[\s,.!]+)*(?:(?:c'est|c'etait|j'ai fait) (?:une )?)?(?:erreur(?: de ma part)?|je me suis trompee?|faux|correction|corrige|corriger)\b[\s,.:;!-]*/,
    mid: 'en fait|finalement', weak: /^(?:(?:oups|ah|oh)[\s,.!]+)?(?:en fait|finalement|pardon|plutot|je veux dire|en realite|non(?=\s*,))[\s,.:;!-]+/,
    cop: "(?:c'etait|c'est|c'etaient|il y avait|etait|etaient|il y en avait|avait|a ete|est)", not: '(?:et )?(?:pas|non)', also: /\baussi\b/, inst: "au lieu d(?:e la|es?|u|')", last: /\b(derniere?|precedente?|que je viens)\b/, rec: /\b(enregistrements?|entree|ca|cela|ceci|que je viens)\b/,
    del: /^(?:(?:oups|non|erreur|stp)[\s,.!]+)*(?:efface|effacer|supprime|supprimer|enleve|enlever|annule|annuler)\b/, end: /\b(s'est reveillee?|reveillee?|fini|termine|jusqu)\b/, all: /\b(tout|tous|toutes)\b/
  }
};
const SC_KINDS = ['feed', 'nappy', 'sleep', 'temp', 'med', 'pump', 'growth', 'tummy', 'sym', 'note'];
let SC = null, scPass = false;
const scNorm = s => lgNorm(s).replace(/[^a-z0-9' -]/g, ' ');
// the kinds of record a text names ("o último biberão", "era cocó"), in the order said
function scKinds(L, t) {
  const W = scNorm(t).split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < W.length; i++) { let k = lgKindW(L, W[i]); if (!k && W[i + 1]) k = lgKindW(L, W[i] + ' ' + W[i + 1]); if (k === 'woke') k = 'sleep'; if (k && !out.includes(k)) out.push(k); }
  // "o xixi", "a mama" are kinds; the unit of an amount and the milk of a bottle are values
  return L.bm.test(' ' + W.join(' ') + ' ') ? out.filter(k => k !== 'breast' || out.length === 1).map(k => k === 'breast' ? 'bottle' : k) : out;
}
const SC_SMALL = /^(quarto|quarter|cuarto|quart|past|menos|less|moins|so|apenas|mesmo|foi|foram|era|eram|only|just|it|was|were|solo|fue|fueron|eran|seulement|c|etait|leite|leche|milk|lait|lado|side|cote|mama|peito|breast|pecho|sein|hoje|cerca|volta|por|min|ml|the|los|las|nao|not|no|pas|hora|horas|hour|heure|dose|dosis|para|pour|to|for)$/;
// the words that are neither a value nor a little word: "sangue" in "o cocó tinha sangue"
function scExtra(L, t) {
  const NW = (NLU_NUM[lgLc(L)] || NLU_NUM.pt).w, VAL = [L.left, L.right, L.both, L.wet, L.dirty, L.bm, L.fo, L.med, ...Object.values(L.col), ...Object.values(L.cons)], out = []; let val = 0;
  for (const w of scNorm(t).split(/\s+/).filter(Boolean)) {
    if (/^\d/.test(w) || NW[w] != null || VAL.some(re => re.test(' ' + w + ' '))) { val++; continue; }
    if (LG_LINK.test(w) || L.fillers.test(w) || LG_TW.test(w) || PREP0.test(w) || LG_UNIT.test(w) || LG_WHENW[lgLc(L)].test(w) || SC_SMALL.test(w)) continue;
    out.push(w);
  }
  out.val = val; return out;
}
// only values and little words, no action: "foram 120", "era na direita", "foi às 10h30"
const scValues = (L, t) => { const e = scExtra(L, t); return e.val > 0 && e.every(w => /^(is|est|a|had|tinha|teve|esta)$/.test(w)); };
// What a sentence of the bar corrects, or null when it is not a correction: { del } or { x, old, kinds, soft }
function scRead(text) {
  const L = lgL(), lc = lgLc(L), Q = SC_W[lc], t = String(text || '').normalize('NFC').trim(); if (!t || /\?\s*$/.test(t) || t.split(/\s+/).length > 26) return null;
  const f = lgFlatS(t); let m;
  if ((m = Q.del.exec(f))) {
    const r = f.slice(m[0].length).replace(/^[\s,]+/, ''), kinds = scKinds(L, r);
    if (Q.all.test(r) || /\d+ ?(?:ml|min)|\b(?:leite|leche|milk|lait)\b/.test(r) && !Q.last.test(r)) return null; // "tira leite" is not to delete
    return Q.last.test(r) || Q.rec.test(r) || kinds.length || !r ? { del: true, kinds, text: t, x: r } : null;
  }
  let rest = t, strong = false, weak = false, swap = false;
  for (let g = 0; g < 4; g++) { const fr = lgFlatS(rest); if ((m = Q.strong.exec(fr)) && m[0]) { strong = true; rest = rest.slice(m[0].length); } else if ((m = Q.weak.exec(fr)) && m[0]) { weak = true; rest = rest.slice(m[0].length); } else break; }
  rest = rest.replace(/^[\s,.;:!-]+|[\s.!]+$/g, ''); if (!rest) return null;
  // "a fralda afinal foi às 11h30": the word in the middle, right after what it speaks of
  if (!strong && !weak && (m = new RegExp(`^([^,;.\\d]{2,30}?)[,\\s]+(?:${Q.mid})[,\\s]+(?=${Q.cop}\\s)`).exec(lgFlatS(rest))) && scKinds(L, m[1]).length && !L.starters.test(m[1].split(' ')[0])) { weak = true; rest = rest.slice(0, m[1].length) + ' ' + rest.slice(m[0].length); }
  const F = lgFlatS(rest); let x = rest, old = null, subj = '';
  // "o último biberão foi às 10h30": what it speaks of, before "foi"
  { const s = new RegExp(`^((?:(?:o|a|os|as|the|el|la|los|las|le|les|l')\\s?)?[^,;.\\d]{2,40}?)\\s${Q.cop}\\s`).exec(F); if (s && scKinds(L, s[1]).length && !L.starters.test(s[1].split(' ')[0])) subj = s[1]; else if (s && Q.last.test(s[1])) subj = s[1]; }
  const cut = (i, n) => rest.slice(i, n);
  if ((m = new RegExp(`^(.*?)(?:^|\\s)${lc === 'en' ? "(?:it )?(?:was not|wasn't|were not|weren't|not)" : lc === 'fr' ? "(?:ce )?(?:n'etait pas|n'etaient pas|pas)" : `${Q.not} ${Q.cop}`}\\s(.+?)[,;.]?\\s(?:(?:mas|e|pero|sino|but|mais|et)\\s)?(?:sim\\s)?${Q.cop}\\s(.+)$`).exec(F))) { const a = F.length - m[3].length, b = m.index + m[0].indexOf(m[2], m[1].length + 3); swap = true; old = cut(b, b + m[2].length); x = cut(a); if (m[1].trim()) subj = subj || m[1]; }
  else if ((m = new RegExp(`^(?:${Q.inst})\\s?(.+?)[,;]?\\s(${Q.cop}\\s.+)$`).exec(F))) { swap = true; old = cut(m[0].length - m[2].length - 1 - m[1].length - 0, m[0].length - m[2].length - 1).replace(/[,;]$/, ''); x = cut(F.length - m[2].length); }
  else if ((m = new RegExp(`^(.+?)[,;]?\\s(?:(?:e|y|and|et)\\s)?(?:${Q.not}\\s(?:${Q.cop}\\s)?|(?:${Q.inst})\\s?)(.+)$`).exec(F)) && m[1].trim()) { old = cut(F.length - m[2].length); x = cut(0, m[1].length); }
  const copX = new RegExp(`^(?:${Q.cop})\\s`).test(lgFlatS(x)), hasCop = copX || !!subj, lastX = Q.last.test(subj) && hasCop;
  const values = scValues(L, x), kinds = scKinds(L, subj || x);
  if (!strong && !(weak && (hasCop || values)) && !(old && (hasCop || swap)) && !lastX && !(copX && values)) {
    // "afinal mamou na direita": a correction only of a record of the same kind just made, and the person says
    if (!(weak && kinds.length && /^(afinal|al final|en realidad|actually|en fait|finalement|na verdade)/.test(f))) return null;
    return { x, old, kinds, soft: true, text: t, also: Q.also.test(lgFlatS(x)) };
  }
  return { x, old, kinds, strong, text: t, also: Q.also.test(lgFlatS(x)), bare: !strong && !weak && !old && !lastX };
}
// the changes a value makes in one record: only what is different from what it has
function scChange(L, r, body, also, now) {
  if (!body) return null; const lc = lgLc(L), Q = SC_W[lc], V = VC_W[lc], dose = r.k === 'med' ? '|dose|doses|dosis|dosagem|quantidade|cantidad|quantite|amount' : '', skip = new RegExp(`^(${V.skip}${dose}|tinha|teve|had|tenia|tuvo|avait|it)$`), lead = new RegExp(`^(${V.lead})$`);
  const toks = String(body).toLowerCase().replace(/[,.;:!?](?!\d)/g, ' ').split(/\s+/).filter(Boolean);
  let keep = toks.filter(w => !skip.test(w) && !skip.test(lgNorm(w)) && !Q.last.test(lgFlatS(w))); while (keep.length && lead.test(keep[0])) keep.shift();
  if (!keep.length) return null; const b = keep.join(' '), own = scKinds(L, b).includes(vfKind(r));
  let ch = null; for (const kw of vfWords(L, r)) { ch = vfProbe(L, kw, b, now, own, r); if (ch) break; }
  if (!ch && r.k === 'growth' && /^\s*(?:\S+\s){0,3}\d+(?:[.,]\d+)?/.test(b)) { const v = parseFloat((/\d+(?:[.,]\d+)?/.exec(b) || ['0'])[0].replace(',', '.')), f = r.kg != null ? 'kg' : r.hc != null && r.cm == null ? 'hc' : 'cm'; if (v > 0 && (f === 'kg' ? v < 26 : v >= 25 && v <= 130)) ch = { [f]: v }; }
  if (!ch && (r.k === 'note' || r.k === 'sym')) return null;
  if (!ch) return null;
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
function scApply(r, ch) {
  const o = { ...r }, c = { ...ch }, end = c._end; delete c._end;
  if (c._at != null && r.k === 'sleep') { if (r.end && r.end <= c._at) o.end = c._at + (r.end - r.ts); o.ts = c._at; delete c._at; } // the start of a sleep: its end stays
  if (end != null) { if (end <= o.ts) return null; o.end = end; }
  const len = c._len; if (len != null && r.k === 'feed') { delete c._len; const sd = c.s0 ? (c.s0 !== c.s1 ? 'B' : c.s1) : lgSideOf(r), was = (r.lm || 0) + (r.rm || 0), m = Math.round(len / MIN); o.end = o.ts + len; if (c.lm || c.rm) { } else if (was > 0 && sd === 'B') { c.lm = Math.round(m * (r.lm || 0) / was); c.rm = m - c.lm; } else if (sd) { c.lm = sd === 'L' ? m : sd === 'B' ? Math.round(m / 2) : 0; c.rm = m - c.lm; } }
  vfApply({ del: [], set: [{ i: 0, ch: c }] }, [o]);
  if (o.k === 'nappy' && (o.w || o.d) && o.note === tr('Seca')) delete o.note;
  if (o.k === 'nappy' && !o.d && r.d) { delete o.col; delete o.cons; } // no poo: neither its colour nor how it was
  for (const k of Object.keys(o)) if (k[0] === '_' || o[k] === undefined) delete o[k];
  if (o.end != null && r.end != null && o.end > Date.now() + MIN) o.end = Date.now();
  return o;
}
const scDiff = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => k !== 'u' && JSON.stringify(a[k]) !== JSON.stringify(b[k]));
// the saved records it may speak of, the last saved here first, then by time
function scRecs(q, now) {
  const last = (LS.get('lgLast', []) || []).map(id => recs.get(id)).filter(r => r && !r.x).reverse(), at = r => r.k === 'sleep' && r.end ? r.end : r.ts;
  const all = SC_KINDS.flatMap(k => list(k)).filter(r => r.ts && r.ts <= now + MIN && now - at(r) <= (q.kinds.length ? 7 : 1) * DAY).sort((a, b) => at(b) - at(a)).slice(0, 60);
  return [...new Set([...last, ...all])];
}
const scMore = (L, t) => { const Q = SC_W[lgLc(L)]; return scExtra(L, t).filter(w => (!L.starters.test(w) || /^(sym|note|bath)$/.test(lgKindW(L, w))) && !Q.last.test(w) && !Q.rec.test(w) && !Q.also.test(w) && !Q.end.test(w) && !/^(tinha|teve|had|tenia|tuvo|avait|s'est|s'etait|it's)$/.test(w)); };
function scFind(q, now) {
  const L = lgL(), R = scRecs(q, now), W = ' ' + scNorm(q.x + ' ' + (q.old || '') + ' ' + q.text) + ' ';
  const named = q.kinds.length ? R.filter(r => q.kinds.includes(vfKind(r)) || r.k === 'feed' && q.kinds.includes('feed') || q.kinds.some(k => /^(weight|height)$/.test(k)) && r.k === 'growth' || q.kinds.includes('temp') && r.k === 'temp') : R;
  // a medicine named: that one, when it was given ("o ben-u-ron foi às 4")
  const meds = named.filter(r => r.k === 'med' && r.name && W.includes(' ' + scNorm(r.name).trim().split(' ')[0]));
  const pool = meds.length ? meds : named;
  if (q.del) return pool.slice(0, 3).map(r => ({ r }));
  // every word said has to be in the change: "o cocó tinha sangue" is more than a nappy with poo, so it is not a correction
  const more = scMore(L, q.x);
  const hits = [], fam = k => /^(breast|bottle|solid|feed)$/.test(k) ? 'feed' : /^(weight|height|head|growth)$/.test(k) ? 'growth' : /^(temp|sym)$/.test(k) ? 'temp' : k === 'woke' ? 'sleep' : k;
  for (const r of pool.slice(0, 40)) {
    let ch = scChange(L, r, q.x, q.also, now), och = q.old ? scChange(L, r, q.old, false, now) : null, om = 0;
    if (och) om = Object.keys(och).length ? 0 : 1; // what it is said not to be is what the record has
    if (!ch) continue;
    if (!Object.keys(ch).length) { hits.push({ r, same: 1, om }); continue; }
    const o = scApply(r, ch), said = o ? ' ' + scNorm([o.name, o.food].filter(Boolean).join(' ')) + ' ' : ''; if (more.some(w => !said.includes(w) && !(lgKindW(L, w) && !/^(sangue|sangre|sang|blood\w*)$/.test(w) && fam(lgKindW(L, w)) === fam(vfKind(r))))) continue; if (!o || !scDiff(r, o).length || !clean({ ...o })) continue;
    hits.push({ r, o, om });
    if (hits.filter(h => h.o).length >= 4) break;
  }
  const good = hits.filter(h => h.o), om = good.filter(h => h.om);
  if (!good.length || hits[0].same && !q.old) return hits.length && hits[0].same ? [hits[0]] : good;
  return (om.length ? [...om, ...good.filter(h => !h.om)] : good).slice(0, 3);
}
const scLine = r => { const [a, b] = describe(r), d = day0(r.ts) === day0(Date.now()) ? '' : lgDayLabel(r.ts) + ' '; return [a, b, tr(d.trim()) + (d ? ' ' : '') + hm(r.ts) + (r.end > r.ts ? '–' + hm(r.end) : '')].filter(Boolean).join(' · '); };
// Shows what would change. Returns false when the sentence is not a correction (it is read the usual way).
function scOpen(text, voice) {
  if (scPass || !me || VIEWER()) return false;
  let q = null; try { q = scRead(text); } catch (e) { return false; } if (!q) return false;
  // a question, or a sign of alarm, goes where it always went ("mandou-me corrigir", "não respira" are never corrections)
  if (lgIsQuestion(text) || /\b(como|porque|how|why|por que|pourquoi|comment)\b/.test(lgNorm(text))) return false;
  // (the fever itself is a value that can be corrected: "afinal tem 37,8 de febre"; what else is said with it still counts)
  if (typeof nluParse === 'function' && !q.del) { let P = null; const s = String(text).replace(/\d+/g, ' ').replace(/\b(febre|temperatura|fever|temperature|temp|fiebre|fi[eè]vre|temp[eé]rature|graus|degrees|grados|degr[eé]s)\b/gi, m => q.kinds.length === 1 && q.kinds[0] === 'temp' ? ' ' : m); try { P = nluParse(s, null, { vocab: {} }); } catch (e) { } if (P && P.intent === 'alarm') return false; }
  // too much of a medicine is never a value to put right in silence
  if (/\b(a mais|demais|demasiad[oa]s?|de mas|overdose|sobredos\w*|surdos\w*|too much|too many|extra dose|de trop|engoliu|swallowed|se trago|avale)\b/.test(lgNorm(text)) && /\b(ml|gotas?|dose|doses|dosis|comprimidos?|pastillas?|tablets?|pills?|comprimes?|drops|gouttes|medic\w*|remedio|xarope)\b/.test(lgNorm(text))) return false;
  const now = Date.now(), H = scFind(q, now);
  if (q.soft && !(H[0] && H[0].o && now - (H[0].r.end || H[0].r.ts) < 6 * 3600e3)) return false;
  if (q.bare && !H.length) return false;
  if (!H.length && !q.strong && !q.old && !q.del && scMore(lgL(), q.x).length) return false; // "afinal o cocó tinha sangue": says more than a value
  SC = { q, voice, H, i: 0, text: String(text) }; scSheet(); return true;
}
function scSheet() {
  if (!SC) return; const h = SC.H[SC.i], q = SC.q, others = SC.H.map((x, i) => i).filter(i => i !== SC.i && (q.del || SC.H[i].o));
  const said = `<p class="mute" style="margin-top:0" data-notr>«${esc(SC.text.slice(0, 200))}»</p>`, again = `<button class="btn" style="flex:1" data-a="scnew">É um registo novo</button>`;
  if (!h || h.same) return openSheet(`<h3>${h ? 'Já está assim' : 'Não sei qual registo corrigir'}<button class="btn sm" data-a="close">Fechar</button></h3>${said}${h ? `<div class="card"><b data-t>${esc(scLine(h.r))}</b></div>` : ''}<p>${h ? 'Este registo já tem esse valor. Nada mudou.' : 'Nada mudou. Diz também o que foi, por exemplo «o último biberão foi às 10», ou abre o registo e corrige-o.'}</p>${q.del ? '' : `<div class="row">${again}</div>`}`);
  const alt = others.length ? `<p class="mute" style="margin-bottom:.3rem">É outro registo?</p>${others.map(i => `<button class="btn wide" style="margin-top:.4rem;text-align:left" data-a="scalt" data-v="${i}"><span data-t>${esc(scLine(SC.H[i].r))}</span></button>`).join('')}` : '';
  if (q.del) return openSheet(`<h3>Apagar este registo?</h3>${said}<div class="card"><b data-t>${esc(scLine(h.r))}</b></div><small class="mute" style="display:block">Fica 30 dias em Apagados recentemente.</small>${alt}<div class="row savebar"><button class="btn" data-a="close">Cancelar</button><button class="btn red" style="flex:1" data-a="scok">Apagar</button></div>`);
  openSheet(`<h3>Corrigir este registo?<button class="btn sm" data-a="close">Cancelar</button></h3>${said}
    <div class="card"><div class="kv"><span>Antes</span><b class="scwas" data-t>${esc(scLine(h.r))}</b></div><div class="kv"><span>Depois</span><b class="scnow" data-t>${esc(scLine(h.o))}</b></div></div>${alt}
    <div class="row savebar">${again}<button class="btn pri" style="flex:1" data-a="scok">Corrigir</button></div>`);
}
if (typeof EXTRA_ACTIONS === 'object') Object.assign(EXTRA_ACTIONS, {
  scalt(d) { if (!SC || !SC.H[+d.v]) return; SC.i = +d.v; scSheet(); },
  scnew() { if (!SC) return; const s = SC; SC = null; document.body.classList.remove('open'); scPass = true; try { lgSubmit(s.text, s.voice); } finally { scPass = false; } },
  scok() {
    if (!SC) return; const h = SC.H[SC.i], del = SC.q.del; SC = null; if (!h) return;
    document.body.classList.remove('open'); const cur = recs.get(h.r.id); if (!cur || cur.x) return toast('Este registo já não existe');
    if (del) { haptic([10, 60, 10]); put({ ...cur, x: 1 }); toast('Apagado', cur.id, 'del'); return render(); }
    // only the fields that were put right: what changed meanwhile on another phone stays
    const o = { ...cur }; for (const k of scDiff(h.r, h.o)) { if (h.o[k] === undefined) delete o[k]; else o[k] = h.o[k]; }
    haptic(); put(o); LS.set('lgLast', [o.id]); toast('Corrigido.', o.id, true); render();
  }
});
if (typeof module === 'object' && module.exports) module.exports = { vfRead, vfApply };
