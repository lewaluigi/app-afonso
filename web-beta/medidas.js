'use strict';
/* Weight, length and head circumference that cannot be right (T-104p). A weight written in grams where kilos are asked
   for (2715) is never saved as it is and never converted in silence: the app asks "Querias dizer 2,715 kg?".
   Three levels: 0 usual; 1 unusual but possible (a premature or a very big baby), saved once confirmed; 2 impossible.
   What is already saved is never changed: an impossible value stays as it is, is left out of charts and sums, and a
   warning opens that record. */
/* Temperatures too (T-107t): the form takes 30 to 45 °C, and anything else can only have come in a file or from another phone.
   It stays as it came, and is never the highest one, a fever or the last temperature: msTempOk and msTemps. */
const MS_KEYS = ['kg', 'cm', 'hc'], MS_OF = { bw: 'kg', bl: 'cm' };
const MS_LB = 0.45359237;
// percentile 3 (girls) and 97 (boys) of the WHO, rounded: [months, kg, kg, cm, cm, head, head]
const MS_USUAL = [[0, 2.4, 4.3, 45.6, 53.4, 31.7, 36.9], [1, 3.2, 5.7, 50, 58.4, 34.3, 39.5], [2, 4, 7, 53.2, 62.2, 36, 41.3], [3, 4.6, 7.9, 55.8, 65.3, 37.2, 42.7], [6, 5.8, 9.7, 61.5, 71.6, 39.7, 45.6], [12, 7.1, 11.8, 69.2, 80.5, 42.3, 48.5], [24, 9.2, 15.1, 80.3, 92.9, 44.6, 51], [60, 14, 24, 100, 119, 47.2, 53.5]];
const MS_SLACK = { kg: [0.75, 1.3], cm: [0.9, 1.1], hc: [0.88, 1.1] };
function msUsual(key, m) {
  const c = 1 + 2 * MS_KEYS.indexOf(key), T = MS_USUAL, [a, b] = MS_SLACK[key], N = T[T.length - 1];
  if (m == null || m < 0) return [T[0][c] * a, N[c + 1] * b]; if (m >= N[0]) return [N[c] * a, N[c + 1] * b * (m / N[0])];
  const i = T.findIndex((r, k) => m < T[k + 1][0]), f = (m - T[i][0]) / (T[i + 1][0] - T[i][0]), at = k => T[i][k] + (T[i + 1][k] - T[i][k]) * f;
  return [at(c) * a, at(c + 1) * b];
}
// Wide on purpose, beyond the smallest and the biggest babies known: nothing true may be called impossible. Without a
// birth date (or with a measurement from before it) the age says nothing, and only the widest limits count.
function msLimits(key, m) {
  if (key === 'kg') return [0.2, m == null || m < 0 ? 60 : Math.max(12 + 2 * m, 15)];
  if (key === 'cm') return [18, m == null || m < 0 ? 200 : 80 + 3 * m];
  return [14, m == null || m < 0 ? 70 : 65];
}
const msAge = ts => { const dob = dobMs(); return dob == null || !(ts > 0) ? null : (ts - dob) / DAY / 30.4375; };
const msTempOk = c => +c >= 30 && +c <= 45;
const msTemps = () => list('temp').filter(r => msTempOk(r.c)); // the ones that can be shown as a temperature
function msLevel(key, v, m) {
  v = +v; if (key === 'c') return msTempOk(v) ? 0 : 2; const [a, b] = msLimits(key, m); if (!isFinite(v) || v < a || v > b) return 2;
  const [c, d] = msUsual(key, m); return v < c || v > d ? 1 : 0;
}
// a saved value that can be drawn and used
const msGood = (key, v, ts) => +v > 0 && msLevel(key, v, msAge(ts)) < 2;
const msBw = () => { const v = +S().bw; return v > 0 && msLevel('kg', v, 0) < 2 ? v : 0; };
const msBl = () => { const v = +S().bl; return v > 0 && msLevel('cm', v, 0) < 2 ? v : 0; };
// the last measurement near that day: a baby who has always been small (or big) is not asked about it at every weighing
function msLast(key, ts, id) {
  let b = null; const dob = dobMs(), see = (t, v) => { if (msGood(key, v, t) && Math.abs(ts - t) <= 45 * DAY && (!b || Math.abs(ts - t) < Math.abs(ts - b.t))) b = { t, v: +v }; };
  for (const r of list('growth')) if (r.id !== id) see(r.ts, r[key]); if (dob != null && key !== 'hc') see(dob, key === 'kg' ? S().bw : S().bl); return b;
}
// What the number may have been, from the number as written (raw, in the units of the screen): grams, ounces, pounds,
// a comma in the wrong place, millimetres, metres, inches. At most two, the likeliest first.
function msGuess(key, raw, m, near) {
  if (key === 'c') { const v = uOut('c', +raw), f = x => (x - 32) / 1.8, out = []; for (const c of [v / 10, IMPERIAL ? f(raw / 10) : null, f(v), v / 100]) if (c >= 34 && c <= 43 && !out.includes(+c.toFixed(1))) out.push(+c.toFixed(1)); return out.slice(0, 2); } // 375, or 101 °F read as Celsius
  const r = +raw, C = key === 'kg' ? [r / 1000, IMPERIAL ? r : r * MS_LB, IMPERIAL ? r * MS_LB / 16 : null, r / 10, IMPERIAL ? r / 10 * MS_LB : null, r / 100] : [r / 10, r * 100, IMPERIAL ? r : r * 2.54, IMPERIAL ? r * 2.54 / 10 : null, r / 100, r * 10];
  const now = uOut(key, r), out = [], fit = [v => near && v >= near.v * 0.75 && v <= near.v * 1.4, v => msLevel(key, v, m) === 0, v => !out.length && msLevel(key, v, m) === 1]; // near the last one, usual for the age, possible
  for (const ok of fit) if (!out.length) for (const c of C) {
    if (c == null || !(c > 0)) continue; const v = +c.toFixed(key === 'kg' ? 3 : 1); if (Math.abs(v - now) < 0.001 || out.includes(v)) continue;
    if (ok(v)) out.push(v);
  }
  return out.slice(0, 2);
}
/* The question for one value, or null when there is nothing to ask.
   key: kg, cm, hc, bw or bl. v: the value to save (metric). raw: the number as written. ts: the day of the measurement. */
function msAskOf(key, v, o) {
  const k = MS_OF[key] || key, birth = k !== key, m = o && 'm' in o ? o.m : birth ? 0 : msAge(o && o.ts), raw = o && o.raw != null ? o.raw : uIn(k, v), near = birth || k === 'c' || o && o.alone ? null : msLast(k, o && o.ts || Date.now(), o && o.id);
  let lv = msLevel(k, v, m); if (lv === 1 && near && v >= near.v * 0.75 && v <= near.v * 1.4) lv = 0;
  if (!lv) return null; let sug = o && o.unit && lv === 1 ? [] : msGuess(k, raw, m, near);
  // a possible value is what the person most likely meant: another one is offered only when it would be usual
  if (lv === 1) sug = sug.filter(x => msLevel(k, x, m) === 0 || near && x >= near.v * 0.75 && x <= near.v * 1.4); return { key, k, v: +v, raw, lv, sug };
}
const msU = k => k === 'kg' ? 'kg' : k === 'c' ? '°C' : 'cm';
// "2,715 kg": in the units of the screen
const msVal = (k, v) => unitText(dc(+(+v).toFixed(k === 'kg' ? 3 : 1)) + UM + ' ' + msU(k)).replace(/ /g, '\u00a0'); // (the number and its unit stay on the same line)
const msRaw = q => dc(q.raw) + (q.nou ? '' : ' ' + uLabel('(' + msU(q.k) + ')').slice(1, -1));
const msName = key => tr({ c: 'Temperatura', kg: 'Peso', cm: 'Comprimento', hc: 'Perímetro cefálico', bw: 'Peso ao nascer', bl: 'Comprimento ao nascer' }[key]);
const msTitle = q => q.sug.length && q.lv === 2 ? tx('Querias dizer {a}?', { a: msVal(q.k, q.sug[0]) }) : q.lv === 1 ? tx('É mesmo {a}?', { a: msVal(q.k, q.v) }) : tr('Este valor não é possível.');
const msSay = q => tx('{a}: está escrito {b}.', { a: msName(q.key), b: msRaw(q) }) + (q.lv === 1 && !q.nou ? ' ' + tr('É invulgar para esta idade. Confirma antes de guardar.') : '');
let msQ = null; // the question on the screen: { q, yes(v), back() }
// the question goes away; on the form, its own buttons come back
function msBar() { const c = msQ, b = $('#sheet .savebar'); msQ = null; if (c && c.bar && b) { b.innerHTML = c.bar; b.style.flexWrap = ''; } }
const msBtns = q => `<button class="btn"${q.lv === 1 && !q.nou && q.sug.length ? ' style="flex:1 1 100%;order:1"' : ''} data-a="msfix">Corrigir o número</button>${q.lv === 1 && !q.nou ? `<button class="btn" style="flex:1" data-a="mskeep" data-notr>${esc(tx('É mesmo {a}', { a: msVal(q.k, q.v) }))}</button>` : ''}${q.sug.map((v, i) => `<button class="btn${i || q.lv === 1 ? '' : ' pri'}" style="flex:1" data-a="msyes" data-v="${v}" data-notr>${esc(tx(i || q.lv === 1 ? 'Era {a}' : 'Sim, {a}', { a: msVal(q.k, v) }))}</button>`).join('')}`;
// inside the form, in place of its buttons: the numbers stay on the screen
function msInline(q, cb) {
  const b = $('#sheet .savebar'); if (!b) return; msQ = { q, ...cb, bar: b.innerHTML }; $('#toast').classList.remove('on'); // (it would cover the question)
  b.innerHTML = `<div style="flex:1 1 100%;order:-2" id="ms-ask"role="alert"><b data-notr>${esc(msTitle(q))}</b><small style="display:block" data-notr>${esc(msSay(q))}</small></div>${msBtns(q)}`; b.style.flexWrap = 'wrap'; trDom(b);
  const p = $('.pri', b) || $('button', b); if (p) p.focus({ preventScroll: true }); if (b.scrollIntoView) b.scrollIntoView({ block: 'nearest' });
}
// on a sheet of its own. extra: what is said below; back: "Voltar" instead of "Fechar"
function msSheet(q, cb) { // cb.gate: closing it loses what was said, and rede.js says so (mdLost)
  msQ = { q, ...cb, sheet: true };
  openSheet(`<h3><span data-notr>${esc(msTitle(q))}</span><button class="btn sm" data-a="${cb.back ? 'msback' : 'close'}">${cb.back ? 'Voltar' : 'Fechar'}</button></h3>
    <p class="mute" id="ms-ask"${cb.gate ? ' data-gate="1"' : ''} role="alert" data-notr>${esc((cb.pre ? cb.pre + ' ' : '') + msSay(q))}</p><div id="ms-new" hidden><label class="f"><span data-notr>${esc(msName(q.key) + ' ' + uLabel('(' + msU(q.k) + ')'))}</span><input type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" id="msnum" value="${esc(dc(q.raw))}"></label></div>
    <div class="row savebar" style="flex-wrap:wrap">${msBtns(q)}${cb.skip ? `<button class="btn wide" data-a="msskip">${esc(cb.skip)}</button>` : ''}</div>`);
}
Object.assign(EXTRA_ACTIONS, {
  msyes(d) { const c = msQ; if (!c || !c.q || !c.q.sug.includes(+d.v)) return; msBar(); c.yes(+d.v); },
  mskeep() { const c = msQ; if (!c || !c.q || c.q.lv !== 1) return; msBar(); c.yes(c.q.v); },
  msskip() { const c = msQ; if (!c || !c.no) return; msQ = null; c.no(); },
  msback() { const c = msQ; msQ = null; if (c && c.back) c.back(); },
  msfix() {
    const c = msQ; if (!c) return;
    if (!c.sheet) { const el = $(`#sheet [name="${c.q.key}"]`); msBar(); if (el) { el.focus(); el.select(); } return; }
    const el = $('#msnum'); $('#ms-new').hidden = false; const b = $('#sheet .savebar'); b.innerHTML = '<button class="btn pri" style="flex:1" data-a="msnew">Continuar</button>'; trDom(b); el.focus(); el.select();
  },
  msnew() {
    const c = msQ, el = $('#msnum'); if (!c || !el) return; const x = pNum(el.value); if (Number.isNaN(x)) return toast('Há um número que não percebi'); if (!(x > 0)) return toast('Indica um número acima de zero');
    const v = uOut(c.q.k, x), o = c.opt || {}, q = msAskOf(c.q.key, v, { ...o, raw: x }); if (q) return msSheet(q, c); msQ = null; c.yes(v);
  },
  // "Corrigir" on the warning: the record itself, with the question already there
  msopen(d) {
    if (VIEWER()) return; if (d.v === 'bw' || d.v === 'bl') return msBirth(d.v, S()[d.v], uIn(d.v, S()[d.v]));
    const r = recs.get(d.v); if (!r || r.x) return; editSheet(r, false); if (r.k === 'temp') msFormTemp(r); else msForm(r, () => A.save());
  }
});
addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'msnum') { e.preventDefault(); EXTRA_ACTIONS.msnew(); } });
// the form of a temperature that cannot be right: asked there, and saved with the yes. (Saving it as it is goes on being refused by the form.)
function msFormTemp(r) { if (msTempOk(r.c)) return; const el = $('#sheet [name="c"]'), q = msAskOf('c', r.c, { ts: r.ts, id: r.id }); if (el && q) msInline(q, { yes(v) { el.value = nShow(uIn('c', v)); el.dataset.v = v; el.dataset.t = el.value; A.save(); } }); }
let msSure = {}; // the unusual values already confirmed on the open form: { kg: 1.1 }
// the form: true when there is a question on it (nothing was saved). was: the record before the changes
function msForm(r, again, was) {
  if (r.k !== 'growth') return false;
  // one written in the place of the other: a head longer than the baby, or 50 kg and 3,4 cm
  if (!msSure.swap && !(was && MS_KEYS.every(k => was[k] === r[k]))) for (const [a, b] of [['kg', 'cm'], ['kg', 'hc'], ['cm', 'hc']]) {
    if (!(r[a] > 0 && r[b] > 0)) continue; const m = msAge(r.ts), lv = (k, v) => msLevel(k, v, m), now = lv(a, r[a]) + lv(b, r[b]);
    if ((a === 'cm' ? r[b] > r[a] && now <= 2 : lv(a, r[a]) && lv(b, r[b]) === 2 && lv(a, r[b]) < 2 && lv(b, r[a]) < 2) && lv(a, r[b]) + lv(b, r[a]) <= now) { msSwap(r, a, b, again); return true; }
  }
  for (const key of MS_KEYS) {
    if (!(r[key] > 0) || msSure[key] === r[key]) continue; const el = $(`#sheet [name="${key}"]`), raw = el ? pNum(el.value) : null;
    let q = msAskOf(key, r[key], { ts: r.ts, id: r.id, raw: Number.isNaN(raw) ? null : raw }); if (q && q.lv === 1 && was && was[key] === r[key]) q = null; // (unusual, and saved like that before)
    if (q) { msInline(q, { yes(v) { msSure[key] = v; if (el && v !== r[key]) { el.value = nShow(uIn(key, v)); el.dataset.v = v; el.dataset.t = el.value; } /* (the exact value: pounds are rounded on the screen) */ again(); } }); return true; }
  }
  return false;
}
function msSwap(r, a, b, again) {
  const said = k => { const el = $(`#sheet [name="${k}"]`); return `${msName(k)}: ${el ? el.value : dc(r[k])} ${uLabel('(' + msU(k) + ')').slice(1, -1)}`; };
  const bar = $('#sheet .savebar'), was = bar.innerHTML;
  bar.innerHTML = `<div style="flex:1 1 100%;order:-2" id="ms-ask"role="alert"><b>Os dois valores estão trocados?</b><small style="display:block" data-notr>${esc(said(a) + ' · ' + said(b))}</small></div><button class="btn" data-a="msasis">Não, está certo</button><button class="btn pri" style="flex:1" data-a="msswap">Sim, trocar</button>`; bar.style.flexWrap = 'wrap'; trDom(bar); $('#toast').classList.remove('on'); msQ = { swap: [a, b], r, bar: was, again };
}
Object.assign(EXTRA_ACTIONS, {
  msswap() { const c = msQ; if (!c || !c.swap) return; const [a, b] = c.swap.map(k => $(`#sheet [name="${k}"]`)); if (!a || !b) return; [a.value, b.value] = [b.value, a.value]; delete a.dataset.t; delete b.dataset.t; msBar(); msSure = {}; c.again(); },
  msasis() { const c = msQ; if (!c || !c.swap) return; msBar(); msSure.swap = 1; if (c.swap[0] === 'cm') for (const k of c.swap) msSure[k] = c.r[k]; /* (both are possible: confirmed at once) */ c.again(); }
});
// a number changed with the question on the screen: the question was about the old one
addEventListener('input', e => { const n = e.target && e.target.name; if (!n || !$('#sheet #ms-ask') || !(MS_KEYS.includes(n) || n === 'c' || n === 'ts') || !msQ || msQ.sheet) return; msBar(); });
// weight and length at birth, in the settings. true when it was asked (nothing is saved until the answer)
function msBirth(key, v, raw) {
  const q = msAskOf(key, v, { raw }); if (!q) return false;
  msSheet(q, { yes(x) { document.body.classList.remove('open'); setS({ [key]: x }, true); toast('Guardado'); render(true); } }); return true;
}
// ---------- the first data (108, point C) ----------
/* After the welcome, only for a baby started on this phone: weight, length and head at birth. All optional and empty, never 0.
   Weight and length go to the settings that already kept them; the head has no field of its own, so it is a measurement of the day of birth. */
function msFirst() {
  const dob = dobMs(), day = dob != null && dob <= Date.now(); if (DEMO || VIEWER() || S().bw || S().bl || list('growth').length) return svFirst(); msSure = {};
  const inp = (n, l) => `<label class="f"><span${IMPERIAL ? ' data-u' : ''}>${l}</span><input type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" name="${n}" value=""></label>`;
  openSheet(`<h3 id="ms-first">Medidas ao nascer</h3><p class="mute">É tudo opcional. Escreve só o que souberes: o que ficar vazio não conta. Podes mudar depois, no Perfil do bebé e no Crescimento.</p>
    ${inp('bw', 'Peso ao nascer (kg)')}${inp('bl', 'Comprimento ao nascer (cm)')}${day ? inp('hc', 'Perímetro cefálico (cm)') : ''}
    <div class="row savebar"><button class="btn pri" style="flex:1" data-a="msfgo">Guardar</button><button class="btn" data-a="msfno">Agora não</button></div>`);
}
Object.assign(EXTRA_ACTIONS, {
  msfno() { document.body.classList.remove('open'); svFirst(); },
  msfgo() {
    if (VIEWER() || !$('#sheet #ms-first')) return; const o = {}, dob = dobMs();
    for (const n of ['bw', 'bl', 'hc']) {
      const el = $(`#sheet [name="${n}"]`); if (!el || !el.value.trim()) continue; const raw = pNum(el.value); if (Number.isNaN(raw)) return badField(n, 'Há um número que não percebi'); if (!(raw > 0)) return badField(n, 'Indica um número acima de zero');
      const v = el.dataset.t && el.dataset.t === el.value ? +el.dataset.v : uOut(n, raw), q = msSure[n] === v ? null : msAskOf(n, v, { raw, ts: dob });
      if (q) return msInline(q, { yes(x) { msSure[n] = x; if (x !== v) { el.value = nShow(uIn(n, x)); el.dataset.v = x; el.dataset.t = el.value; } EXTRA_ACTIONS.msfgo(); } }); o[n] = v;
    }
    const { hc, ...b } = o; if (Object.keys(b).length) setS(b, true); if (hc && dob != null) put(ev('growth', { ts: Math.min(dob + 12 * H, Date.now()), hc }), true);
    document.body.classList.remove('open'); if (Object.keys(o).length) { haptic(); render(true); toast('Guardado'); } svFirst();
  }
});
addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.closest && e.target.closest('#sheet') && $('#sheet #ms-first') && e.target.tagName === 'INPUT') { e.preventDefault(); EXTRA_ACTIONS.msfgo(); } });
// ---------- what was said or written in words ----------
// the values of a draft still to confirm: { i, q }
function msDraft() {
  const D = typeof lgDraft === 'object' ? lgDraft : [];
  for (let i = 0; i < D.length; i++) { const r = D[i]; if (r.k !== 'growth' || r._unk) continue; for (const key of MS_KEYS) { if (!(r[key] > 0) || r._msok && r._msok[key] === r[key]) continue; const q = msOfDraft(r, key); if (q) return { i, q }; } }
  return null;
}
function msOfDraft(r, key) {
  const g = r._ms && r._ms.f === key && r[key] === r._ms.v ? r._ms : null; if (g) return { key, k: key, v: r[key], raw: g.raw, lv: 2, nou: !g.u, sug: [r[key]] }; // a number with no unit, or with the wrong one
  return msAskOf(key, r[key], { ts: r.ts, id: r.id, unit: typeof lgCtx === 'object' && lgCtx && MS_UNIT[key === 'kg' ? 'kg' : 'cm'].test(lgFlatS(vozFix(lgCtx.text || '', LANG))) });
}
const MS_UNIT = { kg: /\d ?(?:kgs?|quilos?|kilos?|g|grs?|gram\w*|gramm\w*|lbs?|pounds?|libras?|livres?)\b/, cm: /\d ?(?:cm|mm|m|cent\w*|metros?|metres?|meters?|in|inch\w*)\b/ }; // the unit was said: the number is what it says
const msNote = r => { if (r.k !== 'growth' || r._unk) return ''; for (const key of MS_KEYS) { if (!(r[key] > 0) || r._msok && r._msok[key] === r[key]) continue; const q = msOfDraft(r, key); if (q) return msTitle(q); } return ''; };
function msGate() {
  const x = msDraft(); if (!x) return false; const r = lgDraft[x.i], k = x.q.key;
  msSheet(x.q, { gate: true, opt: { ts: r.ts, id: r.id }, back() { lgSheet(); }, yes(v) { r[k] = v; delete r._ms; r._msok = { ...(r._msok || {}), [k]: v }; if (typeof lgHands === 'function' && lgHands() && micCur) micCur.stop('Guardar'); EXTRA_ACTIONS.lgsave(); } });
  if (typeof lgHands === 'function' && lgHands()) lgSay(msTitle(x.q) + ' ' + tr('Responde no ecrã.')); return true;
}
// a correction of a saved record by voice or text: true when it was asked
function msCorr(o, was, mark, go, back) {
  if (o.k !== 'growth') return false;
  for (const key of MS_KEYS) {
    if (!(o[key] > 0) || o[key] === was[key]) continue; const q = msOfDraft(mark ? { ...o, _ms: mark } : o, key);
    if (q) { msSheet(q, { opt: { ts: o.ts, id: o.id }, back, yes(v) { o[key] = v; go(); } }); return true; }
  }
  return false;
}
// ---------- a file or a copy ----------
// Impossible values among the records about to come in, each one asked about before anything is kept. go(list) goes on,
// with the values to put right once the records are in; what the person leaves as it is comes in unchanged, and shows in the warning.
function msIncoming(arr, other, fill) {
  const st = arr.find(r => r && r.id === 'settings' && !r.x), d = other ? st && st.dob : S().dob || st && st.dob, dob = d ? new Date(d + 'T00:00').getTime() : NaN, out = [];
  for (const r of arr) {
    if (!r || r.x || typeof r !== 'object') continue; const l = recs.get(r.id), old = l && ((l.u || 0) >= (r.u || 0) || other);
    if (r.k === 'growth' && !old) for (const key of MS_KEYS) { const v = +r[key], m = isFinite(dob) && r.ts > 0 ? (r.ts - dob) / DAY / 30.4375 : null; if (v > 0 && msLevel(key, v, m) === 2) out.push({ id: r.id, key, v, ts: +r.ts, q: { ...msAskOf(key, v, { m, alone: true }) } }); }
    if (r.k === 'temp' && !old && r.c != null && r.c !== '' && isFinite(+r.c) && !msTempOk(r.c)) out.push({ id: r.id, key: 'c', v: +r.c, ts: +r.ts, q: msAskOf('c', +r.c, {}) });
    if (r.id === 'settings' && !other) for (const key of ['bw', 'bl']) { const v = +r[key]; if (v > 0 && msLevel(MS_OF[key], v, 0) === 2 && (!old || fill && !(l && l[key]))) out.push({ id: r.id, key, v, q: msAskOf(key, v, {}) }); }
  }
  return out;
}
function msImport(arr, other, fill, go, keep) {
  const L = msIncoming(arr, other, fill), fix = [], was = keep ? $('#sheet').innerHTML : ''; if (!L.length) return false; // keep: the sheet that was open comes back at the end
  const step = i => {
    if (i >= L.length) { if (keep) $('#sheet').innerHTML = was; else document.body.classList.remove('open'); msAfter = fix; try { go(); } finally { msAfter = null; } return; }
    const x = L[i]; msSheet(x.q, { pre: (L.length > 1 ? tx('Valor {a} de {b}.', { a: i + 1, b: L.length }) + ' ' : '') + (x.ts ? tx('Medição de {a}.', { a: dmy(x.ts) }) : ''), opt: { alone: true, ...(x.ts ? { ts: x.ts } : {}) }, yes(v) { fix.push({ ...x, to: v }); step(i + 1); }, no() { step(i + 1); }, skip: tr('Deixar como está no ficheiro') });
  };
  step(0); return true;
}
let msAfter = null; // the answers, applied only to what came in and still has that value
function msApply() {
  const F = msAfter || []; msAfter = null; for (const x of F) { const r = recs.get(x.id); if (r && !r.x && +r[x.key] === x.v) put({ ...r, [x.key]: x.to }, true); } return F.length;
}
// ---------- what is already saved ----------
// every impossible value on this phone, the newest first: { id, key, v, ts }
function msPending() {
  const out = []; for (const r of list('growth')) for (const key of MS_KEYS) if (r[key] != null && r[key] !== 0 && !msGood(key, r[key], r.ts)) out.push({ id: r.id, key, v: +r[key], ts: r.ts });
  for (const key of ['bw', 'bl']) { const v = +S()[key]; if (v > 0 && !(key === 'bw' ? msBw() : msBl())) out.push({ id: key, key, v }); } return out;
}
const msPendTemps = (from, to) => list('temp').filter(r => r.c != null && !msTempOk(r.c) && (from == null || r.ts >= from && r.ts < to)).map(r => ({ id: r.id, key: 'c', v: +r.c, ts: r.ts }));
const msLine = x => `${msName(x.key)}${x.ts ? ', ' + dmy(x.ts) : ''}: ${msVal(MS_OF[x.key] || x.key, x.v)}`;
const msCount = n => n === 1 ? tr('Há uma medição por confirmar.') : tx('Há {a} medições por confirmar.', { a: n });
// where: 'today' is one line, for all of them; in Peso, in the settings (birth) and in Saúde (temp) each value has its button
function msWarnHtml(where) {
  const P = where === 'temp' ? msPendTemps() : where === 'today' ? [...msPending(), ...msPendTemps()].sort((a, b) => (b.ts || 0) - (a.ts || 0)) : msPending(); if (!P.length) return ''; const btn = x => VIEWER() ? '' : `<button class="btn sm" data-a="msopen" data-v="${esc(x.id)}">Corrigir</button>`;
  if (where === 'today') return `<div class="bkwarn mswarn" role="status"><span data-notr>${esc(msCount(P.length))} ${esc(msLine(P[0]))}</span>${btn(P[0])}</div>`;
  const L = where === 'birth' ? P.filter(x => !x.ts) : P; if (!L.length) return '';
  return `<div class="alert amber mswarn" role="status"><b data-notr>${esc(msCount(L.length))}</b><span data-notr>${esc(tr('O valor não é possível. Fica guardado como está, mas não entra no gráfico nem nas contas.'))}</span>${L.map(x => `<div class="row" style="margin-top:.5rem;align-items:center"><span style="flex:1" data-notr>${esc(msLine(x))}</span>${btn(x)}</div>`).join('')}</div>`;
}
