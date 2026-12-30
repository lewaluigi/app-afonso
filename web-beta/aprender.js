'use strict';
// ---------- learning from the family's corrections (test version for now) ----------
// When the text of a recording is put right on the confirmation (typed, or a tap on an underlined word) and saved, each
// small change ("biberam" → "biberão") becomes a repair of this phone, for this language. The first time it is only
// offered (underlined, a tap takes it); after 2 equal confirmations it is made by itself, and still underlined, so a
// tap gives back what was heard. Giving it back turns the repair off. Only changes that sound alike become repairs
// (what the recogniser got wrong), never numbers. Mais › Ajuda › Reparações aprendidas lists them; each can be deleted.
// Nothing leaves the phone.
const LRN_MIN = 2, LRN_MAX = 60;
const lrnOn = () => typeof NB_ON === 'function' && NB_ON();
const lrnL2 = () => String(typeof LANG === 'string' ? LANG : 'pt').slice(0, 2);
const lrnGet = () => (typeof LS === 'object' ? LS.get('lrnRules', []) : []);
const lrnSet = L => { if (typeof LS === 'object') LS.set('lrnRules', L.slice(-LRN_MAX)); };
// A time between two actions: the family's last answers, per language ('prev' = the action before, 'next' = the one after).
// Two answers the same way in a row and that way is used without asking.
const lrnTimeVote = v => { if (!lrnOn() || typeof LS !== 'object') return; const all = LS.get('lrnTime', {}), l = typeof LANG === 'string' ? LANG : 'pt'; all[l] = (all[l] || []).concat(v).slice(-4); LS.set('lrnTime', all); };
const lrnTimeSide = () => { if (!lrnOn() || typeof LS !== 'object') return null; const v = LS.get('lrnTime', {})[typeof LANG === 'string' ? LANG : 'pt'] || []; return v.length >= 2 && v[v.length - 1] === v[v.length - 2] ? v[v.length - 1] : null; };
const lrnClean = t => String(t || '').toLowerCase().replace(/[.,;:!?«»"]/g, ' ').replace(/\s+/g, ' ').trim();
const lrnFlat = t => lrnClean(t).normalize('NFD').replace(/[̀-ͯ]/g, '');
const lrnEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// what the recogniser can get wrong: words that sound alike, glued or split, at most 3 words, no numbers
function lrnLike(a, b) {
  const A = lrnFlat(a), B = lrnFlat(b);
  if (!A || !B || lrnClean(a) === lrnClean(b) || /\d/.test(A + B)) return false;
  if (A.split(' ').length > 3 || B.split(' ').length > 3) return false;
  const a0 = A.replace(/[^a-z]/g, ''), b0 = B.replace(/[^a-z]/g, '');
  if (a0 === b0) return true; // glued or split, hyphens
  const lev = typeof frLev === 'function' ? frLev : (x, y) => (x === y ? 0 : Math.max(x.length, y.length));
  const ka = typeof frKey === 'function' ? frKey(a0) : a0, kb = typeof frKey === 'function' ? frKey(b0) : b0;
  const m = Math.max(a0.length, b0.length);
  return lev(a0, b0) <= Math.ceil(m * 0.5) && lev(ka, kb) <= Math.max(1, Math.ceil(Math.max(ka.length, kb.length) * 0.5));
}
// The repairs of this language: made (n ≥ 2) or offered (n = 1)
function lrnApply(text) {
  const out = { text, fixes: [], offers: [] }; if (!lrnOn()) return out;
  const L2 = lrnL2(), rules = lrnGet().filter(r => r.l === L2 && r.n > 0).sort((a, b) => b.from.length - a.from.length);
  let t = String(text || '');
  for (const r of rules) {
    const re = new RegExp(`(^|[\\s,.;:!?])(${lrnEsc(r.from).replace(/ /g, '\\s+')})(?=$|[\\s,.;:!?])`, 'giu');
    if (!re.test(t)) continue; re.lastIndex = 0;
    if (r.n >= LRN_MIN) { t = t.replace(re, (m, p) => p + r.to); out.fixes.push({ from: r.from, to: r.to, learned: 1 }); } else out.offers.push({ from: r.from, to: r.to, learned: 1 });
  }
  out.text = t; return out;
}
// learned repairs first, then the model of baby phrases (frases.js) on what is left
function lrnFix(text, now, talk) {
  const a = lrnApply(text), b = typeof frFix === 'function' ? frFix(a.text, now, talk) : { text: a.text, fixes: [], offers: [] };
  return { text: b.text, fixes: a.fixes.concat(b.fixes || []), offers: a.offers.concat(b.offers || []) };
}
// The words changed between two texts, accents kept: [{ from, to }] (a word added or dropped goes with the one before)
function lrnDiff(a, b) {
  const x = lrnClean(a).split(' ').filter(Boolean), y = lrnClean(b).split(' ').filter(Boolean), n = x.length, m = y.length;
  const T = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = x[i] === y[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const out = []; let i = 0, j = 0, s = null;
  const close = () => {
    if (!s || i === s.i && j === s.j) { s = null; return; }
    let f = x.slice(s.i, i), t = y.slice(s.j, j);
    if ((!f.length || !t.length) && s.i > 0 && s.j > 0) { f = [x[s.i - 1], ...f]; t = [y[s.j - 1], ...t]; }
    out.push({ from: f.join(' '), to: t.join(' ') }); s = null;
  };
  while (i < n || j < m) {
    if (i < n && j < m && x[i] === y[j]) { close(); i++; j++; continue; }
    if (!s) s = { i, j };
    if (j < m && (i >= n || T[i][j + 1] >= T[i + 1][j])) j++; else i++;
  }
  close(); return out;
}
// On saving: the changes between the text shown and the text saved. ctx.nb: the repairs made by the app (fix: 1).
function lrnCommit(shown, final, ctx) {
  if (!lrnOn() || !shown || !final) return [];
  const L2 = lrnL2(), L = lrnGet(), now = Date.now(), done = [];
  const auto = (ctx && ctx.nb || []).filter(x => x.fix && !x.learned);
  for (const d of lrnDiff(shown, final)) {
    const from = d.from, to = d.to;
    if (!from || !to || from === to) continue;
    // a repair of this phone given back: it is turned off
    const back = L.find(r => r.l === L2 && r.to === from && r.from === to);
    if (back) { back.n = 0; back.no = (back.no || 0) + 1; back.t = now; done.push(['off', back]); continue; }
    // a repair of the model given back (what was heard was right): not a repair to learn
    if (auto.some(x => { const W = [x.words, ...x.opts].map(lrnClean); return W.includes(from) && W.includes(to); })) continue;
    if (!lrnLike(from, to)) continue;
    const r = L.find(x => x.l === L2 && x.from === from);
    if (r && r.to === to) { r.n = Math.max(1, r.n) + 1; r.t = now; done.push(['more', r]); continue; }
    if (r) { r.to = to; r.n = 1; r.t = now; done.push(['new', r]); continue; } // put right another way: starts again
    const x = { l: L2, from, to, n: 1, t: now }; L.push(x); done.push(['new', x]);
  }
  // a repair made by itself and kept: one more confirmation
  for (const f of ctx && ctx.lrnMade || []) { const r = L.find(x => x.l === L2 && x.from === f.from && x.to === f.to && x.n >= LRN_MIN); if (r && lrnClean(final).includes(lrnClean(f.to))) { r.n = Math.min(r.n + 1, 99); r.t = now; } }
  lrnSet(L); return done;
}
// Mais › Ajuda › Reparações aprendidas
function lrnSheet() {
  const L = lrnGet().filter(r => r.n > 0 || r.no).sort((a, b) => b.t - a.t);
  const row = (r, i) => `<div class="row" style="align-items:center;justify-content:space-between;gap:.5rem;margin:.35rem 0"><span><b data-notr>«${esc(r.from)}» → «${esc(r.to)}»</b><small class="mute" style="display:block">${esc(r.l)} · ${r.n >= LRN_MIN ? esc(tx('automática, {a} confirmações', { a: r.n })) : r.n > 0 ? esc(tr('sugerida, falta 1 confirmação')) : esc(tr('desligada'))}</small></span><button class="btn sm" data-a="lrndel" data-v="${lrnGet().indexOf(r)}">${esc(tr('Apagar'))}</button></div>`;
  openSheet(`<h3>${esc(tr('O que aprendi'))}<button class="btn sm" data-a="close">${esc(tr('Fechar'))}</button></h3>
    ${typeof wyList === 'function' ? `<p class="mute" style="margin-top:0">Quando dizes o que foi uma frase, a app lembra-se. Depois de 3 vezes iguais, o registo aparece já preenchido, sempre para veres antes de guardar. Nunca aprende medicamentos, doses, temperaturas nem sinais de perigo. Fica só neste telemóvel.</p><h4>Formas de falar</h4>${wyList()}<h4>${esc(tr('Reparações aprendidas'))}</h4>` : ''}<p class="mute" style="margin-top:0">${esc(tr('Quando corriges uma palavra mal ouvida na confirmação, a app aprende. Depois de 2 correções iguais, passa a corrigir sozinha e sublinha a palavra. Fica só neste telemóvel.'))}</p>
    ${L.length ? L.map(row).join('') : `<p>${esc(tr('Ainda nenhuma.'))}</p>`}${typeof wyGet === 'function' && (wyGet().length || L.length) ? '<button class="btn wide" style="margin-top:.8rem" data-a="wyclear">Apagar tudo o que aprendi</button>' : ''}`);
}
if (typeof EXTRA_ACTIONS === 'object') Object.assign(EXTRA_ACTIONS, {
  lrnsheet() { lrnSheet(); },
  lrndel(d) { const L = lrnGet(); L.splice(+d.v, 1); lrnSet(L); lrnSheet(); }
});
if (typeof module === 'object' && module.exports) module.exports = { lrnDiff, lrnLike, lrnApply, lrnCommit, lrnFix, LRN_MIN };
