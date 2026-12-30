'use strict';
/* 111 · The family's own ways of saying things. When the person says what a sentence was (a tap on one of the two readings, on the buttons
   shown when nothing was understood, or a record put right), the way of saying it is kept on this phone, with no names, numbers or hours.
   The first times it is only a suggestion; after 3 equal confirmations and none against, the record comes ready, always to be seen before it is
   saved. Putting right what was learned forgets it and starts again. Medicines, doses, temperatures and signs of danger are never learned, and
   a danger is looked for before any of this (lgTox, in ledger.js). Nothing leaves the phone. */
const WY_MIN = 3, WY_MAX = 80;
const WY_KINDS = [['feed:breast', 'Peito'], ['feed:bottle', 'Biberão'], ['nappy', 'Fralda'], ['sleep', 'Sono'], ['feed:solid', 'Sólidos'], ['pump', 'Extração'], ['tummy', 'Tempo de bruços'], ['note', 'Nota']];
const wyGet = () => LS.get('lgWays', []), wySet = L => LS.set('lgWays', L.slice(-WY_MAX));
const wyKind = r => !r || r._unk ? '' : r.k === 'feed' ? r.m ? 'feed:' + r.m : '' : r.k;
const wyOk = k => WY_KINDS.some(x => x[0] === k);
function wyNames() { const L = []; try { L.push(S().name, me, ...carers()); for (const b of (typeof babies === 'function' ? babies() : [])) L.push(b && b.name); } catch (e) { } return [...new Set(L.filter(Boolean).flatMap(x => String(x).split(/\s+/)).map(x => lgNorm(x)).filter(x => x.length > 1 && !/^(?:pai|mae|bebe|baby)$/.test(x)))]; }
const wyNoNames = t => { const N = new Set(wyNames()); return String(t || '').split(/(\s+|[.,;:!?«»"()]+)/).map(w => N.has(lgNorm(w)) ? '…' : w).join(''); };
// medicines, temperatures, symptoms and dangers stay out, whatever they were put right to
function wyNever(text) {
  try {
    if (typeof mdNamed === 'function' && mdNamed(text.replace(/\d+/g, ' ')).list.some(m => !m.odd)) return true; const lc = piLc(), s = ' ' + lgNorm(vozFix(String(text), LANG)).replace(/[-.,;:!?«»"()]/g, ' ').replace(/\s+/g, ' ') + ' ';
    if (new RegExp('(?<![a-z0-9])(?:' + PI_GEN[lc] + ')(?![a-z0-9])').test(s) || piQty(s, piRx(lc)).some(q => q.u === 'dose' || q.u === 'deg' || q.u === 'ml' && q.v <= 15) || /(?<![\d.,:])(?:3[4-9]|4[0-3])[.,]\d(?!\d)/.test(String(text)) || piHas(piRx(lc).temp, s)) return true;
    if (typeof vaSyIn === 'function' && vaSyIn(text, lc).length) return true; if ([typeof snDanger === 'function' && snDanger, typeof signAsk === 'function' && signAsk].some(f => f && f(text))) return true;
    return piDanger(String(text).replace(/\d+(?:[.,:]\d+)?/g, ' ')); // (a figure with no unit is not a fever: "mamou 40")
  } catch (e) { return true; }
}
// the way of saying it: the words that matter, in their order, with no names, hours or numbers. A bare number keeps only its size, because
// "mamou 15" and "mamou 90" are not the same way of saying
function wyKey(text) {
  try {
    const lc = piLc(), T = piTime(' ' + lgNorm(vozFix(wyNoNames(text).replace(/…/g, ' '), LANG)).replace(/[-«»"()]/g, ' ').replace(/[.,;:!?]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ') + ' ', lgL(), Date.now(), piRx(lc));
    const lead = new RegExp('^(?:' + PI_W[lc].lead + ')$'), num = piQty(T.n, piRx(lc)).filter(q => !q.u).sort((a, b) => b.i - a.i).reduce((n, q) => n.slice(0, q.i) + (q.v < 20 ? '#a' : q.v <= 60 ? '#b' : '#c') + n.slice(q.j), T.n), A = num.replace(/\d+(?:p\d+)?/g, '#').split(/\s+/).filter(w => w[0] === '#' || w.length > 1), B = A.filter(w => w[0] === '#' || !lead.test(w)), W = B.some(w => /[a-z]{3}/.test(w)) ? B : A;
    const k = W.join(' ').replace(/#(?: #)+/g, '#'); return W.length > 14 || !/[a-z]{3}/.test(k) ? '' : k;
  } catch (e) { return ''; }
}
// the record of that kind with everything the sentence says: the hour, the amount, the side
function wyBuild(text, kind) {
  const now = Date.now(), lc = piLc(), R = piRx(lc), s = piTidy(' ' + lgNorm(vozFix(String(text), LANG)).replace(/[-«»"()]/g, ' ').replace(/[.,;:!?]+(?=\s|$)/g, ' | ').replace(/\s+/g, ' ') + ' ', lc), T = piTime(s, lgL(), now, R), Q = piQty(T.n, R), ts = T.ts != null ? Math.min(T.ts, now) : now;
  const ml = (Q.find(q => q.u === 'ml' && q.v >= 5) || Q.find(q => !q.u && q.v >= 10 && q.v <= 400) || {}).v, mn = (Q.find(q => q.u === 'min' && q.v <= 900) || Q.find(q => !q.u && q.v >= 1 && q.v <= 90) || {}).v, l = piHas(R.left, T.n), r2 = piHas(R.right, T.n), sd = piHas(R.both, T.n) || l && r2 ? 'B' : l ? 'L' : r2 ? 'R' : null;
  const b = { ts, _t: T.ts != null, _cs: [0] }, len = r => { if (T.end > ts) r.end = T.end; else if (mn > 0) { if (T.ts != null) r.end = Math.min(ts + mn * 6e4, now); else { r.end = ts; r.ts = ts - mn * 6e4; } } return r; };
  if (kind === 'feed:breast') { const r = len({ ...b, k: 'feed', m: 'breast' }); if (r.end == null) r.end = r.ts; if (sd) piSide(r, sd, Math.round((r.end - r.ts) / 6e4)); return r; }
  if (kind === 'feed:bottle') { const r = { ...b, k: 'feed', m: 'bottle' }; if (ml) r.ml = ml; const a = piHas(R.bm, s), f = piHas(R.fo, s); if (a !== f) r.milk = a ? 'breast' : 'formula'; return r; }
  if (kind === 'feed:solid') { const F = [...s.matchAll(R.food)].map(m => m[0]), r = { ...b, k: 'feed', m: 'solid' }; if (F.length) r.food = [...new Set(F)].join(' '); return r; }
  if (kind === 'nappy') return { ...b, k: 'nappy', w: piHas(R.wet, s) ? 1 : 0, d: piHas(R.dirty, s) ? 1 : 0 };
  if (kind === 'sleep') return len({ ...b, k: 'sleep' }); if (kind === 'tummy') { const r = len({ ...b, k: 'tummy' }); if (r.end == null) r.end = r.ts; return r; }
  if (kind === 'pump') { const r = { ...b, k: 'pump' }; if (ml) r.ml = ml; const q = Q.find(x => x.u === 'min'); if (q) r.dur = q.v; if (sd) r.side = sd; return r; }
  return { ...b, k: 'note', text: String(text).trim().slice(0, 300) };
}
// a strange word in a sentence the person has said what it was: it is not asked again whether it is a medicine (with a dose it still is: wyNever)
function wyOdd(text) { if (wyNever(text) || typeof mdNamed !== 'function') return; const o = mdNamed(text).list.filter(m => m.odd).map(m => m.key); if (o.length) lgCtx.mdNo = [...(lgCtx.mdNo || []), ...o]; }
const wyFind = key => wyGet().find(x => x.l === LANG.slice(0, 2) && x.key === key);
// Before the questions: what this family has already said that this sentence is
function wyUse(text, plan) {
  if (!lgCtx || lgCtx.talk) return plan; const good = plan.recs.filter(r => !r._unk); if (good.length > 1 || wyNever(text)) return plan; const key = wyKey(text); if (!key) return plan;
  const own = good[0] && !good[0]._alt2 && !good[0]._hv ? wyKind(good[0]) : ''; if (!lgCtx.wy) lgCtx.wy = { key, own, text }; const w = wyFind(key); if (!w) return plan; const sure = w.n >= WY_MIN, had = good[0]; if (own === w.k) return plan; lgCtx.wy.used = w.k;
  const r = had && wyKind(had) === w.k ? (({ _alt2, ...x }) => x)(had) : wyBuild(text, w.k), alt = had && (wyKind(had) === w.k ? had._alt2 : (({ _alt2, ...x }) => x)(had)); r._way = sure ? 1 : 2; if (!sure && alt) r._alt2 = alt;
  wyOdd(text); const recs = [r]; recs.words = plan.recs.words && had ? plan.recs.words : [lgNorm(text).split(/\s+/)]; return { ...plan, recs, asks: lgAsksQ(recs) };
}
// On saving: what it was in the end. Only one record, of a kind that can be learned
function wyCommit(final) {
  const c = lgCtx && lgCtx.wy; if (!c || lgCtx.talk) return; const G = final.filter(r => !r._unk), k = G.length === 1 ? wyKind(G[0]) : ''; const L = wyGet(), l = LANG.slice(0, 2), i = L.findIndex(x => x.l === l && x.key === c.key), w = L[i];
  if (w && k !== w.k) L.splice(i, 1); // put right: forgotten, and it starts again
  else if (w) { w.n = Math.min(w.n + 1, 99); w.t = Date.now(); }
  if ((!w || k !== w.k) && wyOk(k) && k !== c.own && !wyNever(c.text)) L.push({ l, key: c.key, say: wyNoNames(c.text).toLowerCase().replace(/\d+(?:[.,:]\d+)?/g, '…').slice(0, 120), k, n: 1, t: Date.now() });
  wySet(L);
}

// ---------- the sentences that went wrong, to copy by hand ----------
function wyFail(text) { text = wyNoNames(text).trim().slice(0, 300); if (!text) return; const L = LS.get('lgFail', []).filter(x => x.f !== text); L.push({ f: text, l: LANG, t: Date.now() }); LS.set('lgFail', L.slice(-60)); }
function wyFailSheet() {
  const L = LS.get('lgFail', []); openSheet(`<h3>Frases que falharam<button class="btn sm" data-a="close">Fechar</button></h3>
    <p class="mute" style="margin-top:0">${L.length ? 'Os nomes conhecidos já saíram. Apaga as linhas que não queres e copia. Nada sai deste telemóvel sem tocares em Copiar.' : 'Ainda nenhuma.'}</p>
    ${L.map((x, i) => `<div class="row wyrow"><span data-notr>${esc(x.f)}</span><button class="x" data-a="faildel" data-v="${i}" aria-label="Apagar">×</button></div>`).join('')}
    ${L.length ? '<div class="row" style="margin-top:.6rem"><button class="btn pri" style="flex:1" data-a="failcopy">Copiar frases que falharam</button><button class="btn" data-a="failclear">Apagar tudo</button></div>' : ''}`);
}
const wyLabel = k => tr((WY_KINDS.find(x => x[0] === k) || [0, ''])[1]);
// the part of «O que aprendi» with the ways of saying
function wyList() { const L = wyGet(); return L.length ? L.map((w, i) => `<div class="row wyrow"><span><b data-notr>«${esc(w.say)}»</b><small class="mute" data-t>${esc(wyLabel(w.k) + ' · ' + (w.n >= WY_MIN ? tr('aparece já preenchido') : tx('sugestão, {a} de {b}', { a: w.n, b: WY_MIN })))}</small></span><button class="btn sm" data-a="wydel" data-v="${i}">Apagar</button></div>`).join('') : '<p>Ainda nenhuma.</p>'; }
// the buttons of the kinds, with the pieces already in place: for a sentence nobody understood, and for «Percebi mal»
const wyPick = () => `<div class="card lgq wypick"><b class="lgqh">O que foi?</b><div class="row lgwopts">${WY_KINDS.filter(([k]) => k !== 'pump' || S().mods.pump !== false).map(([k, l]) => `<button class="btn sm" data-a="wykind" data-v="${k}">${l}</button>`).join('')}</div></div>`;
Object.assign(EXTRA_ACTIONS, {
  wykind(d) { if (!lgCtx || !wyOk(d.v)) return; const said = lgCtx.shown || lgCtx.text, r = wyBuild(said, d.v); wyOdd(said); lgCtx.edited = true; lgCtx.pick = false; lgDraft = [r]; lgCtx.words = [lgNorm(lgCtx.text).split(/\s+/)]; lgCtx.tq = null; lgW = { asks: [], seen: new Set(), n: 0, cur: null }; lgwNext(); },
  wydel(d) { const L = wyGet(); L.splice(+d.v, 1); wySet(L); lrnSheet(); },
  wyclear() { wySet([]); lrnSet([]); LS.set('lrnTime', {}); lrnSheet(); toast('Apagado'); },
  failsheet() { wyFailSheet(); },
  faildel(d) { const L = LS.get('lgFail', []); L.splice(+d.v, 1); LS.set('lgFail', L); wyFailSheet(); },
  failclear() { LS.set('lgFail', []); wyFailSheet(); },
  failcopy() { const t = LS.get('lgFail', []).map(x => x.f).join('\n'); if (!t) return; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copiado'), () => { const a = document.createElement('textarea'); a.value = t; $('#sheet').appendChild(a); a.select(); try { document.execCommand('copy'); toast('Copiado'); } catch (e) { } a.remove(); }); }
});
