'use strict';
// ---------- the Today screen: arc of the day, moon, cards ----------
// (contract: docs/107-CONTRATO.md)

// The moon. face: 'acordada' (eyes open), 'dorme' (closed), 'neutra' (nobody said how the baby is). It is a picture of
// what the text next to it says, so it is hidden from the screen reader. luaG is what is inside, 210 by 210, for another svg.
const LUA_EYES = { acordada: '<g class="an-pisca" fill="var(--lua-ink)"><circle cx="76" cy="92" r="9"/><circle cx="134" cy="92" r="9"/></g>', neutra: '<g fill="var(--lua-ink)"><circle cx="76" cy="92" r="9"/><circle cx="134" cy="92" r="9"/></g>', dorme: '' };
const LUA_LINE = { acordada: 'M86 118Q105 136 124 118', dorme: 'M62 92Q76 106 90 92M120 92Q134 106 148 92M94 122Q105 130 116 122', neutra: 'M88 126H122' };
function luaG(face, z) {
  const f = LUA_LINE[face] ? face : 'neutra';
  return `<g class="an-boia" data-face="${f}"><circle cx="105" cy="105" r="104" fill="var(--pista)"/><circle cx="105" cy="105" r="88" fill="var(--lua)"/><g fill="var(--lua-face)"><circle cx="58" cy="116" r="11"/><circle cx="152" cy="116" r="11"/></g>${LUA_EYES[f]}<path d="${LUA_LINE[f]}" fill="none" stroke="var(--lua-ink)" stroke-width="8" stroke-linecap="round"/></g>${z && f === 'dorme' ? '<g fill="currentColor" font-weight="700" data-notr><text class="an-z" x="178" y="34" font-size="50">z</text><text class="an-z" x="214" y="-14" font-size="66" style="animation-delay:.6s">z</text></g>' : ''}`;
}
function luaSvg(o) {
  const { face = 'neutra', size = 60, z = false } = o || {}, s = Math.max(8, +size || 60);
  return `<svg class="lua" width="${s}" height="${s}" viewBox="0 0 210 210" overflow="visible" aria-hidden="true" focusable="false">${luaG(face, z)}</svg>`;
}

// ---------- the arc: one day, from its first midnight to the next ----------
// The place in the arc is the part of the day that is over, so a day of 23 or 25 hours (the clock changes) also goes from
// one end to the other, and what lasted twice as long is drawn twice as long.
const HJ = { x: 179, y: 200, r: 148, lua: 0.3 };
const hjPt = (f, r) => { const t = Math.PI * (1 - Math.min(1, Math.max(0, f))); return [+(HJ.x + (r || HJ.r) * Math.cos(t)).toFixed(1), +(HJ.y - (r || HJ.r) * Math.sin(t)).toFixed(1)]; };
const hjArc = (a, b) => `M${hjPt(a).join(' ')}A${HJ.r} ${HJ.r} 0 0 1 ${hjPt(b).join(' ')}`;
const hjDay = now => { const d0 = pdDay0(now), d1 = pdDayAdd(d0, 1); return { d0, d1, f: t => (t - d0) / (d1 - d0) }; };
// Where the next feed goes: on the arc at its hour, or as near as it can be, inwards or outwards, without covering the moon,
// the letters (boxes no: [left, top, right, bottom]) or the edge of the screen; a little smaller, or a little later on the arc (just past
// the moon, never before it), if that is what it takes. It keeps away from the letters and the moon (g), and only comes nearer when
// nowhere else is left. null: there is no such place (the moon at the end of the day), and the sentence under the arc says the hour.
function hjNext(fn, fl, no = []) {
  const l = hjPt(fl); for (const g of [8, 4, 1]) for (let a = 0; a <= 0.12 && (!a || fn + a <= 1); a += 0.005) for (const k of [1, 0.8]) for (let d = 0, R = 16.5 * k; d <= 62; d++) for (const r of d ? [HJ.r - d, HJ.r + d] : [HJ.r]) {
    const p = hjPt(fn + a, r), [x, y] = p; if (Math.hypot(x - l[0], y - l[1]) < 31.5 + g + R || x < R - 12 || x > 370 - R || y < R) continue;
    if (no.every(b => Math.hypot(x - Math.max(b[0], Math.min(x, b[2])), y - Math.max(b[1], Math.min(y, b[3]))) > R + g)) return [...p, k];
  } return null;
}
// the letters in the middle of the arc and the "z z" of the moon, measured in the drawing
function hjBusy(v, l) {
  const b = v.getBoundingClientRect(), k = b.width / 358, no = []; if (!(k > 0)) return no;
  for (const e of v.parentElement.querySelectorAll('.hj-mid>*')) { const g = document.createRange(); g.selectNodeContents(e); const c = g.getBoundingClientRect(); if (c.width) no.push([(c.left - b.left) / k, (c.top - b.top) / k, (c.right - b.left) / k, (c.bottom - b.top) / k]); }
  if (v.querySelector('.an-z')) no.push([l[0] + 18, l[1] - 52, l[0] + 46, l[1] - 18]); return no;
}

/* How the baby is: { s: 'acordada' | 'dorme' | 'neutra', t: since when, r }. It is what the records say, or "Acordou" said by
   someone when no sleep was open (kept only on this phone, until there is a sleep after it). Nothing in the last 24 hours:
   nobody knows, and the app asks instead of saying "acordado há 3 dias". */
function hjState(now) {
  const rs = running('sleep'); if (rs) return { s: 'dorme', t: rs.ts, r: rs };
  const ls = list('sleep').reduce((m, x) => x.end && x.end <= now + MIN && (!m || x.end > m.end) ? x : m, null), w = LS.get('hjw', 0), said = w > 0 && w <= now + MIN && w > (ls ? ls.end : 0), t = said ? w : ls ? ls.end : 0;
  return t && now - t < DAY ? { s: 'acordada', t: Math.min(t, now), r: said ? null : ls } : { s: 'neutra', t: 0, r: null };
}
const hjCloud = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="an-nuvem" fill="var(--nuvem)"><path d="M12 29A6 6 0 0 1 6 23A11 11 0 0 1 18 7.2A14 14 0 0 1 45 7.4A11 11 0 0 1 58 23A6 6 0 0 1 52 29Z"/></g></g>`;
const HJ_SKY = `<g aria-hidden="true">${hjCloud(8, 4, .75)}${hjCloud(286, 0, .9)}${hjCloud(150, 74, .55)}<g fill="var(--estrela)">${[[30, 30, 2], [82, 12, 1.6], [330, 26, 1.8], [122, 106, 1.6], [246, 96, 1.6], [282, 8, 1.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g></g>`;
const HJ_BOTTLE = '<path d="M-3.5 -2.5H3.5V6.5H-3.5ZM-2 -2.5V-6H2V-2.5" fill="none" stroke="var(--on-sb)" stroke-width="1.9" stroke-linejoin="round"/>';

// The arc. What depends on the minute (the moon, the end of a sleep that goes on, the next feed) is placed by hjTick, so
// that the markup stays the same and the screen is not drawn again because time went by.
function hjArcHtml(now, st, nf) {
  const D = hjDay(now), S0 = pdStretches(pctx(), list('sleep'), D.d0, D.d1), live = x => st.s === 'dorme' && x[1] >= now;
  const txt = S0.map(x => tx(live(x) ? '{a} até agora' : 'das {a} às {b}', { a: hm(Math.max(x[0], D.d0)), b: x[1] >= D.d1 ? '24:00' : hm(x[1]) })).join(', ');
  const label = tr('Arco do dia, das 00h às 24h.') + ' ' + (txt ? tx('Sonos de hoje: {a}.', { a: txt }) : tr('Sem sonos registados hoje.'));
  return `<svg class="hj-arc" viewBox="0 0 358 246" role="img" aria-label="${esc(label)}" data-d0="${D.d0}" data-d1="${D.d1}">${HJ_SKY}
    <path d="${hjArc(0, 1)}" fill="none" stroke="var(--pista)" stroke-width="22" stroke-linecap="round"/>
    ${S0.map(x => `<path class="hj-s"${live(x) ? ` data-live="${Math.max(x[0], D.d0)}"` : ` d="${hjArc(D.f(x[0]), D.f(x[1]))}"`} fill="none" stroke="var(--arco)" stroke-width="22"/>`).join('')}
    ${nf && nf.at > now && nf.at < D.d1 ? `<g class="hj-nx" data-at="${nf.at}"><circle r="15" fill="var(--sb-feed)" stroke="var(--tema)" stroke-width="3"/>${HJ_BOTTLE}</g>` : ''}
    <g class="hj-lua" color="var(--tema-ink)"><g transform="scale(${HJ.lua})">${luaG(st.s, true)}</g></g>
    <g font-size="13" fill="var(--tema-ink)" text-anchor="middle" data-notr><text x="31" y="243">00h</text><text x="327" y="243">24h</text></g></svg>`;
}
// Every second, from tick(): writes only when the minute changed or the screen was drawn again. After midnight it is another day.
let hjSeen = null;
function hjTick(now) {
  const v = document.querySelector('.hj-arc'); if (!v) { hjSeen = null; return; } const m = Math.floor(now / MIN); if (hjSeen && hjSeen.v === v && hjSeen.m === m) return; hjSeen = { v, m };
  const d0 = +v.dataset.d0, d1 = +v.dataset.d1; if (now >= d1 || now < d0) return setTimeout(render, 0);
  const f = t => (t - d0) / (d1 - d0), l = hjPt(f(now)), g = v.querySelector('.hj-lua'), n = v.querySelector('.hj-nx'), h = 105 * HJ.lua;
  g.setAttribute('transform', `translate(${(l[0] - h).toFixed(1)} ${(l[1] - h).toFixed(1)})`);
  for (const p of v.querySelectorAll('[data-live]')) p.setAttribute('d', hjArc(f(+p.dataset.live), f(now)));
  if (n) { const p = hjNext(f(+n.dataset.at), f(now), hjBusy(v, l)); n.style.display = p ? '' : 'none'; if (p) n.setAttribute('transform', `translate(${p[0]} ${p[1]}) scale(${p[2]})`); }
}
// The estimate is only shown with enough feeds (adNextFeed), and never while the baby is feeding.
const hjFeed = now => { const nf = running('feed') ? null : adNextFeed(askCtx()); return !nf || !nf.at || now - nf.last.ts > 12 * H ? null : nf; };
const hjNextHtml = (now, nf) => !nf ? '' : `<p class="nextf"><b>${nf.at < now - 10 * MIN ? 'Pode estar na hora de comer' : tx('Próxima refeição por volta das {a}', { a: hm(nf.at) })}</b> <small>${tx('Intervalo habitual: {a}. É uma estimativa.', { a: dur(nf.gap) })}</small></p>`;

// The place of the estimate is always kept, so that no button moves when it comes or goes.
// The top of Today: arc, moon, since when, next feed and one button. o.see: only to see, without buttons. o.plain: without the estimate.
function hjTop(now, o = {}) {
  const st = hjState(now), calm = typeof tuCalm === 'function' && tuCalm(), nf = o.plain || calm || typeof tuSee === 'function' && !tuSee('next') ? null : hjFeed(now), none = !dayEvents(day0(now)).length, see = o.see || VIEWER(), r = st.r;
  const sub = st.s === 'dorme' ? tx('Desde as {a}', { a: hm(st.t) }) : r ? tx('Dormiu {a}', { a: dur(r.end - r.ts) }) : st.t ? tx('Desde as {a}', { a: hm(st.t) }) : '';
  const go = (a, v, l) => `<button class="btn hj-go" data-a="${a}"${v ? ` data-v="${v}"` : ''} data-kind="sleep">${l}</button>`;
  return `<div class="hj-c" data-est="${st.s}"${st.s === 'dorme' ? ` data-run="${esc(r.id)}"` : ''}>${hjArcHtml(now, st, nf)}<div class="hj-mid">${st.t ? `<span>${st.s === 'dorme' ? 'A dormir há' : 'Acordado há'}</span><b data-dur="${st.t}" data-notr></b>${sub ? `<small data-t>${esc(sub)}</small>` : ''}` : see ? '<span>Ainda sem registos</span>' : '<strong>Como está agora?</strong>'}</div></div>
    ${o.plain ? '' : `<div class="hj-n">${hjNextHtml(now, nf) || (none && !see ? '<p class="hj-none"><span>Ainda não há registos hoje.</span> <small>Um toque chega para começar.</small></p>' : '')}</div>`}
    ${see ? '' : `<div class="hj-b">${st.s === 'neutra' ? go('q', 'sleep', 'Adormeceu') + go('hjwoke', '', 'Acordou') : go('q', 'sleep', st.s === 'dorme' ? 'Acordou' : 'Adormeceu')}</div>`}`;
}

// ---------- the cards ----------
const HJ_ICO = {
  feed: '<path d="M88 46V38Q88 32 94 29Q97 27 97 18Q97 6 105 6T113 18Q113 27 116 29Q122 32 122 38V46Z"/><rect x="66" y="46" width="78" height="18" rx="7"/><path fill-rule="evenodd" d="M78 70H132A26 26 0 0 1 158 96V180A26 26 0 0 1 132 206H78A26 26 0 0 1 52 180V96A26 26 0 0 1 78 70ZM80 84A14 14 0 0 0 66 98V130Q86 120 105 130T144 130V98A14 14 0 0 0 130 84Z"/>',
  nappy: '<path fill-rule="evenodd" d="M105 4C140 52 176 88 176 134A71 71 0 0 1 34 134C34 88 70 52 105 4ZM52 138A53 53 0 0 0 82 186L87 177A43 43 0 0 1 63 138Z"/>',
  temp: '<path fill-rule="evenodd" d="M105 6A30 30 0 0 1 135 36V118A50 50 0 1 1 75 118V36A30 30 0 0 1 105 6ZM98 60V132A27 27 0 1 0 112 132V60A7 7 0 0 0 98 60Z"/>',
  med: '<path d="M97 60H55A45 45 0 0 0 55 150H97ZM113 60H155A45 45 0 0 1 155 150H113Z"/>'
};
let hjOpen = ''; // the card whose quick buttons are showing: one at a time (those of the feed always are)
function hjReset() { hjOpen = ''; }
// How long ago, or the day when it was not today nor in the last 24 hours ("há 120h" says nothing).
const hjAgo = (ts, now) => now - ts < DAY ? agoH(ts) : ts >= pdDayAdd(now, -1) ? 'ontem' : `<span data-t>${dmy(ts).slice(0, 5)}</span>`;
const hjAt = (what, ts) => tx('{a}, às {b}', { a: tr(what), b: hm(ts) });
const hjLow = s => { const t = tr(s); return t[0].toLowerCase() + t.slice(1); };
const hjArcOn = () => LS.get('arco', false) === true; // the arc of the day is a choice of this phone, off unless asked for (109)
const hjSec = (k, x, body, c) => `<section class="hjc${c || ''}" data-kind="${k}"${x || ''} style="--sf:var(--sf-${k});--sk:var(--sk-${k});--si:var(--si-${k});--sl:var(--sl-${k})">${body}</section>`, hjSvg = k => `<svg viewBox="0 0 210 210" aria-hidden="true" fill="currentColor">${HJ_ICO[k]}</svg>`;
const hjBtn = (a, v, l, first, more) => `<button data-a="${a}"${v ? ` data-v="${v}"` : ''}${first ? ' class="on"' : ''}${more || ''}>${l}</button>`;
const HJ_SIDE = { en: 'LR', es: 'ID', fr: 'GD' };
const hjCalm = () => typeof tuCalm === 'function' && tuCalm(), hjSee = k => typeof tuSee !== 'function' || tuSee(k);
// One feed of the list: when, what, how much and the sides in the order they were given; what is not of today says so.
function hjRow(r, now) {
  const br = r.m === 'breast', min = br ? Math.round(pdBreastMin(pctx(), r)) : 0, L = HJ_SIDE[LANG] || 'ED', f = r.s0 || (r.lm > 0 ? 'L' : r.rm > 0 ? 'R' : ''), o = f === 'L' ? 'R' : 'L', two = f && (o === 'L' ? r.lm : r.rm) > 0;
  const q = br ? min > 0 ? min + ' min' : '' : r.m === 'bottle' ? r.ml > 0 ? dc(r.ml) + UM + ' ml' : '' : r.g > 0 ? r.g + ' g' : '', d = r.ts >= pdDayAdd(now, 1) ? dmy(r.ts).slice(0, 5) : r.ts >= day0(now) ? '' : r.ts >= pdDayAdd(now, -1) ? tr('ontem') : dmy(r.ts).slice(0, 5);
  return `<li><button data-a="edit" data-id="${esc(r.id)}" aria-label="${esc([hm(r.ts), ...describe(r), d].filter(Boolean).join(', '))}"><b data-notr>${hm(r.ts)}</b><span data-t>${esc(hjLow(br ? 'Peito' : r.m === 'bottle' ? 'Biberão' : 'Sólidos'))}</span><b data-t>${esc(q)}</b><small data-t>${esc([br && f ? [f, two && o].filter(Boolean).map(x => L[x === 'L' ? 0 : 1]).join(', ') : '', d].filter(Boolean).join(' · '))}</small></button></li>`;
}
function hjFeedCard(now, t) {
  const rf = running('feed'), F = list('feed').filter(r => !r.tm && r !== rf), lf = F[0], lb = F.find(f => f.m === 'bottle' && f.ml > 0), rep = lb && !rf && now - lb.ts < 6 * H, cur = rf && rf.segs[rf.segs.length - 1];
  const sum = [t.ml > 0 && mlSum(t.ml) + ' ml', t.breastMin >= .5 && Math.round(t.breastMin) + ' min'].filter(Boolean), last = lf && hjAt(lf.m === 'breast' ? (n => n > 0 ? tx('{a}, {n} min', { a: hjLow('Peito'), n }) : hjLow('Peito'))(Math.round(pdBreastMin(pctx(), lf))) : lf.m === 'bottle' ? tx('{a}, {n} ml', { a: hjLow('Biberão'), n: dc(lf.ml || 0) + UM }) : hjLow('Sólidos'), lf.ts);
  const sub = rf ? tr('A mamar à ' + sideName(cur.s).toLowerCase()) : !lf ? tr('Ainda sem registos') : hjCalm() ? last : tx('{n} hoje', { n: t.feeds }) + (sum.length ? ', ' + (sum[1] ? tx('{a} e {b}', { a: sum[0], b: sum[1] }) : sum[0]) : '');
  return hjSec('feed', '', `<div class="hjc-h">${hjSvg('feed')}<span class="hjc-t"><b>Refeição</b><small data-t>${esc(sub)}</small></span>${rf ? `<b class="hjc-v"><span data-dur="${rf.ts}" data-notr></span></b>` : lf ? `<b class="hjc-v">${hjAgo(lf.ts, now)}</b>` : ''}</div>${lf ? `<ul class="hjl">${F.slice(0, 4).map(r => hjRow(r, now)).join('')}</ul>` : ''}
    <div class="hjc-q">${(rep ? hjBtn('repbottle', '', `<span data-t>${esc(tx('Repetir {a} ml', { a: dc(lb.ml) + UM }))}</span>`, 1) : hjBtn('hjbottle', '', 'Biberão', 1)) + (rf ? '' : hjBtn('hjbreast', '', 'Peito')) + hjBtn('q', 'feed', 'Outro', 0, ' aria-label="Outra refeição"')}</div>`, ' hjf');
}
// One card for every nappy: the last one in large letters and, always in sight and in one line, since when there is no poo.
function hjNappyCard(now, t) {
  const N = list('nappy'), la = N[0], ld = N.find(n => n.d), lw = N.find(n => n.w), on = hjOpen === 'nappy', calm = hjCalm(), what = n => hjLow(n.w && n.d ? 'Xixi e cocó' : n.d ? 'Cocó' : n.w ? 'Xixi' : 'Fralda'), cnt = n => calm ? '' : ', ' + tx('{n} hoje', { n });
  return hjSec('nappy', '', `<button class="hjc-h" data-a="hjcard" data-v="nappy" aria-expanded="${on}">${hjSvg('nappy')}<span class="hjc-t"><b>Fralda</b><small data-t>${esc(la ? tx('{a} às {b}', { a: what(la), b: hm(la.ts) }) + cnt(t.nappies) : tr('Ainda sem registos'))}</small></span>${la ? `<b class="hjc-v">${hjAgo(la.ts, now)}</b>` : ''}</button>
    <p class="hjc-d" data-t>${ld ? `<b>${esc(tr('Cocó'))} ${hjAgo(ld.ts, now).replace(/^ontem$/, () => esc(tr('ontem')))}</b> <span>${esc(tx('às {a}', { a: hm(ld.ts) }) + cnt(t.dirty))}</span>` : `<b>${esc(tr('Cocó: ainda sem registos'))}</b>`}</p>
    ${on ? `<div class="hjc-q">${hjBtn('nappy', 'w', 'Xixi', 1) + hjBtn('nappy', 'd', 'Cocó') + hjBtn('nappy', 'wd', 'Os dois') + (lw ? `<p class="hjc-p"><span>Último xixi ${hjAgo(lw.ts, now)}</span></p>` : '') + hjBtn('stoolcard', '', 'Cores das fezes: o que é normal', 0, ' data-wide')}</div>` : ''}`);
}
// Medicines: the next one of those the person wrote, at the hour the person wrote. Never what to give nor how much.
// Given today and not in the list of the family: also said, or whoever only has this card would not know of it.
const hjMedOther = (L, now) => { const N = new Map(), k = r => String(r.name || '').trim().toLowerCase(); for (const r of list('med')) if (r.ts >= day0(now) && !L.some(({ m }) => pdMedOf(r, m)) && !N.has(k(r))) N.set(k(r), r); return [...N.values()].map(r => `<span data-t>${esc(tr(r.name || 'Medicação'))}: ${esc(tx('às {a}', { a: hm(r.ts) }))}</span>`).join(''); };
// 111: what is due shows once on Hoje, here, with its buttons. The same medicine written in both places (the daily list and a reminder) is one.
const hjSame = (a, b) => !a.free && !b.free && (!!a.mid && a.mid === b.mid || !!pdName(a.name) && pdName(a.name) === pdName(b.name));
function hjDueHtml(D, now) {
  return D.map((d, i) => `<div class="remr hjdue">${i ? `<div class="remb"><b data-t>${esc(tx(d.free ? 'Lembrar: {a}' : 'Por dar: {a}', { a: d.free ? d.name : tr(d.name) }))}</b><small data-t>${esc([d.dose, remWhen(d.due, now).replace('\u0001', dur(now - d.due))].filter(Boolean).join(' · '))}</small></div>` : d.dose ? `<div class="remb"><b data-notr>${esc(d.dose)}</b></div>` : ''}${VIEWER() ? '' : d.id ? `<button data-a="${d.free ? 'remdone' : 'remgive'}" data-v="${esc(d.id)}" class="on">${d.free ? 'Feito' : 'Dado'}</button><button data-a="remskip" data-v="${esc(d.id)}">Saltar</button>` : `<button data-a="given" data-v="${esc(d.mid)}" class="on">Marcar como dado</button>`}</div>`).join('');
}
function hjMedCard(now) {
  const M = medList(), L = [...M.map(d => ({ mid: d.m.id, name: d.m.name, due: d.due, isDue: d.isDue })), ...remList(now).map(s => ({ id: s.r.id, mid: s.r.mid, name: s.r.name || 'Medicação', due: s.due, isDue: s.late, dose: s.r.dose, ...(s.r.free ? { free: 1 } : {}) }))].sort((a, b) => a.due - b.due); // (the daily ones and the reminders of 110: lembretes.js)
  const due = L.filter(x => x.isDue).sort((a, b) => !!b.id - !!a.id || a.due - b.due).filter((x, i, A) => A.findIndex(y => y === x || hjSame(x, y)) === i).sort((a, b) => a.due - b.due), off = new Set(L.filter(x => x.isDue && x.id).map(x => x.id));
  const d = due[0] || L[0], on = hjOpen === 'med', lm = list('med')[0], today = lm && lm.ts >= day0(now), live = `<span ${d && d.isDue ? 'data-ago' : 'data-in'}="${d ? d.due : 0}"></span>`, rows = on ? remRows(now, false, d && d.id, off) : '';
  const sub = !d ? esc(today ? tx('{a} às {b}', { a: tr(lm.name || 'Medicação'), b: hm(lm.ts) }) : tr('Sem registo hoje')) : esc(remWhen(d.due, now)).replace('\u0001', live);
  return hjSec('med', '', `<div class="hjm"><button class="hjc-h" data-a="hjcard" data-v="med" aria-expanded="${on}">${hjSvg('med')}<span class="hjc-t"><b data-t>${d ? esc(tx(d.free ? 'Lembrar: {a}' : d.isDue ? 'Por dar: {a}' : 'Próximo: {a}', { a: d.free ? d.name : tr(d.name) })) : esc(tr('Medicação'))}</b><small data-t>${sub}</small>${d && !d.free ? remLastHtml(d, now) : ''}</span></button><button class="hjm-b" data-a="remnew">+ Lembrete</button></div>${due.length ? `<div class="hjc-q hjdues">${hjDueHtml(due, now)}</div>` : ''}
    ${on ? `<div class="hjc-q">${rows}${hjBtn('q', 'med', 'Registar toma', 1) + hjBtn('hjlog', '', 'Ver registos') + (M.length ? `<p class="hjc-p">${M.map(({ m, last: x }) => `<span data-t>${esc(tr(m.name))}: ${esc(x && x.ts >= day0(now) ? tx('às {a}', { a: hm(x.ts) }) : tr('Sem registo hoje'))}</span>`).join('') + hjMedOther(M, now)}</p>` : '')}</div>` : ''}`);
}
// The sleep has its own card while somebody writes sleeps down: with none in three days, it goes to "Mais registos".
const hjSleepOn = now => hjSee('sleep') && !hjArcOn() && (!!running('sleep') || hjState(now).s !== 'neutra' || list('sleep').some(r => r.end && r.end <= now + MIN && now - r.end < 3 * DAY));
function hjSleepCard(now) {
  const st = hjState(now), run = st.s === 'dorme';
  if (st.s === 'neutra') return hjSec('sleep', '', `<div class="hjs"><b>Sono</b><span>Como está agora?</span></div><div class="hjc-q">${hjBtn('q', 'sleep', 'Adormeceu', 1) + hjBtn('hjwoke', '', 'Acordou')}</div>`, ' hjs2');
  return `<button class="hjc hjs" data-kind="sleep" data-a="q" data-v="sleep" aria-description="${esc(tr(run ? 'Tocar quando acordar' : 'Tocar quando adormecer'))}" style="--sf:var(--sf-sleep);--sk:var(--sk-sleep)"><b>Sono</b><span><strong>${run ? 'A dormir' : 'Acordado'}</strong> <small>${agoH(st.t)}</small></span></button>`;
}
function hjTempCard(now) {
  const x = msTemps()[0], d = x && now - x.ts, v = x && dc(x.c, 1) + UM + ' °C';
  return `<button class="hjc hjs" data-kind="temp" data-a="q" data-v="temp" aria-description="${esc(tr('Tocar para medir'))}" style="--sf:var(--sf-temp);--sk:var(--sk-temp);--si:var(--si-temp);--sl:var(--sl-temp)"><b>${hjSvg('temp')}Temperatura</b><span data-t>${!x ? esc(tr('Ainda sem registos')) : x.ts >= day0(now) ? `<strong>${esc(v)}</strong> <small>${esc(tx('às {a}', { a: hm(x.ts) }))}</small>` : x.ts >= pdDayAdd(now, -1) ? `<strong>${esc(v)}</strong> <small>${esc(tr('ontem'))}</small>` : tx('<strong>{c}</strong> <small>a {a}</small>', { c: esc(v), a: dmy(x.ts).slice(0, 5) })}</span></button>`;
}
// The cards, in the order and with the size of the model of 109. The totals are those of the diary (dayStats).
function hjCards(now, o = {}) {
  const t = dayStats(day0(now)), two = [hjSee('temp') && hjTempCard(now), hjSleepOn(now) && hjSleepCard(now)].filter(Boolean);
  const med = hjMedCard(now), up = o.warn && /hjdues/.test(med); // (a warning on top, as the fever, pushes everything down: what is due comes right after it, or it would only be seen by scrolling)
  return `<div class="hj-cards">${up ? med : ''}${hjSee('feed') ? hjFeedCard(now, t) : ''}${hjSee('nappy') ? hjNappyCard(now, t) : ''}${up ? '' : med}${two.length ? `<div class="hj2">${two.join('')}</div>` : ''}</div>`;
}
// The next feed, without the arc: under the buttons, so that it never moves one when it comes or goes.
const hjNext0 = (now, o) => o.plain || hjCalm() || hjArcOn() || !hjSee('next') ? '' : hjNextHtml(now, hjFeed(now));
// The feed and the nappy, with the line of the poo, are above the bar without scrolling: when the screen is short the list of feeds is,
// one line at a time. (With the keyboard open nothing moves: the bar is up because of it.)
// What was worked out stays until the page is drawn again or the room changes: nothing is touched for nothing.
let hjRows = 4;
function hjFit() {
  const f = document.querySelector('.hjf'), b = $('#lbar'), n = document.querySelector('.hjc[data-kind="nappy"] .hjc-d') || f; if (!f) return; const L = [...f.querySelectorAll('.hjl li')];
  if (/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName)) { L.forEach((x, i) => { if (!f._fit && i >= hjRows) x.hidden = true; }); return; }
  const nav = $('#nav'), top = [b, nav].map(e => e && e.offsetHeight ? e.getBoundingClientRect().top : innerHeight), lim = Math.min(...top) - 8, end = () => { let y = n.offsetHeight; for (let e = n; e; e = e.offsetParent) y += e.offsetTop; return y; } /* (where it stays, not where it passes during the entry animation) */, fits = () => end() <= lim, now = () => Math.round(lim) + '|' + Math.round(end());
  if (f._fit === now()) return;
  const up = document.querySelector('.hj0'), go = k => { for (const x of L) x.hidden = false; for (let i = L.length - 1; i >= k && !fits(); i--) L[i].hidden = true; return fits(); };
  if (up) up.classList.remove('hj-t');
  if (!go(1)) { if (up) up.classList.add('hj-t'); /* the warnings closer together, with every word */ if (!go(0) && L.length) L[0].hidden = false; /* it cannot be: then at least the last one is said */ }
  f._fit = now(); hjRows = L.length && L.every(x => !x.hidden) ? 4 : L.filter(x => !x.hidden).length;
}
addEventListener('resize', () => { if (typeof tab !== 'undefined' && typeof $ === 'function' && tab === 'home') hjFit(); }); // (it can come while the other files are still loading)

Object.assign(EXTRA_ACTIONS, {
  // one card open at a time; the finger, the keyboard and the screen reader stay on the same card
  hjcard(d) { if (d.v !== 'nappy' && d.v !== 'med') { render(true); const c = document.querySelector(`.hjc[data-kind="${CSS.escape(d.v)}"]`); if (c) c.scrollIntoView({ block: 'center' }); return; } hjOpen = hjOpen === d.v ? '' : d.v; render(true); const b = document.querySelector(`.hjc[data-kind="${CSS.escape(d.v)}"] .hjc-h`); if (b) b.focus({ preventScroll: true }); },
  hjlog() { enter = true; tabTap = true; tab = 'health'; sub = 'log'; render(true); scrollTo({ top: 0 }); },
  hjbreast() { return typeof rgTimer === 'function' ? rgTimer('breast') : feedSheet(); },
  hjbottle() { return typeof rgBottle === 'function' ? rgBottle({}) : feedSheet(); },
  // "Acordou" when no sleep is open: the baby is awake from now on, and the sleep before it is only saved if someone says when it began
  hjwoke() {
    if (running('sleep')) return A.q({ v: 'sleep' }); LS.set('hjw', Date.now()); haptic(); render(true);
    openSheet(`<h3>Acordou agora<button class="btn sm" data-a="close">Fechar</button></h3><p class="mute">Para guardar também o sono, diz a que horas adormeceu.</p><label class="f"><span>A que horas adormeceu?</span><input type="datetime-local" id="hj-since" name="hjsince"></label><button class="btn pri wide" data-a="hjwokeok">Guardar o sono</button><div class="row" style="margin-top:.6rem"><button class="btn" data-a="close">Não sei a hora</button><button class="btn" data-a="hjwokeno">Anular</button></div>`);
  },
  hjwokeok() {
    const el = $('#hj-since'), ts = el ? new Date(el.value).getTime() : NaN, end = LS.get('hjw', 0) || Date.now(); if (!(ts > 0)) return badField(el, 'Indica a hora e o dia');
    if (ts >= end) return badField(el, 'O fim tem de ser depois do início'); if (end - ts > DAY) return badField(el, 'Isso dá mais de 24 horas a dormir');
    const h = new Date(ts).getHours(), n = put(ev('sleep', { ts, end, type: h >= 19 || h < 7 ? 'night' : 'nap', loc: (list('sleep')[0] || {}).loc || 'cot' })); document.body.classList.remove('open'); logged(n, 'Dormiu ' + dur(end - ts)); render(true);
  },
  hjwokeno() { LS.set('hjw', 0); document.body.classList.remove('open'); render(true); toast('Anulado'); }
});
['hjcard'].forEach(a => VIEW_OK.add(a));
// Only to see: the same arc, without buttons, where the sentence with the same words was.
const hjViewer = () => { if (!hjArcOn()) return viewerHome().replace(/(<p class="gp">.*?<\/p>)/s, m => m + (hjCalm() || !hjSee('next') ? '' : hjNextHtml(Date.now(), hjFeed(Date.now())))); const w = ghViewWarnHtml() + syncWarnHtml(), h = viewerHome().replace(/<p class="gp">.*?<\/p>/s, ''), i = w ? h.indexOf(w) : -1; return `<div class="hj hj-see">${i >= 0 ? w : ''}${hjTop(Date.now(), { see: 1 })}</div>` + (i >= 0 ? h.slice(0, i) + h.slice(i + w.length) : h); };
