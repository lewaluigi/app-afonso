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
  med: '<rect x="68" y="12" width="74" height="36" rx="10"/><path fill-rule="evenodd" d="M72 56H138A24 24 0 0 1 162 80V180A24 24 0 0 1 138 204H72A24 24 0 0 1 48 180V80A24 24 0 0 1 72 56ZM97 100V122H75V138H97V160H113V138H135V122H113V100Z"/>'
};
let hjOpen = 'feed'; // the card whose quick buttons are showing: one at a time
function hjReset() { hjOpen = 'feed'; }
// How long ago, or the day when it was not today nor in the last 24 hours ("há 120h" says nothing).
const hjAgo = (ts, now) => now - ts < DAY ? agoH(ts) : ts >= pdDayAdd(now, -1) ? 'ontem' : `<span data-t>${dmy(ts).slice(0, 5)}</span>`;
const hjAt = (what, ts) => tx('{a}, às {b}', { a: tr(what), b: hm(ts) });
const hjLow = s => { const t = tr(s); return t[0].toLowerCase() + t.slice(1); };
function hjCard(k, title, sub, val, body, more) {
  if (k !== 'med' && typeof tuSee === 'function' && !tuSee(k)) return ''; // ("O que quero acompanhar": turno.js)
  const on = hjOpen === k;
  return `<section class="hjc" data-kind="${k}" style="--sf:var(--sf-${k});--sk:var(--sk-${k});--si:var(--si-${k});--sl:var(--sl-${k})"><button class="hjc-h" data-a="hjcard" data-v="${k}" aria-expanded="${on}"><svg viewBox="0 0 210 210" aria-hidden="true" fill="currentColor">${HJ_ICO[k]}</svg><span class="hjc-t"><b>${title}</b><small data-t>${sub}</small>${more ? `<small class="hjc-d" data-t>${more}</small>` : ''}</span>${val ? `<b class="hjc-v">${val}</b>` : ''}</button>${on ? `<div class="hjc-q">${body}</div>` : ''}</section>`;
}
const hjBtn = (a, v, l, first, more) => `<button data-a="${a}"${v ? ` data-v="${v}"` : ''}${first ? ' class="on"' : ''}${more || ''}>${l}</button>`;
function hjCards(now) {
  const none = esc(tr('Ainda sem registos')), rf = running('feed'), F = list('feed').filter(r => !r.tm), lf = F[0], lb = F.find(f => f.m === 'bottle' && f.ml > 0), N = list('nappy'), la = N[0], lw = N.find(n => n.w), ld = N.find(n => n.d), lt = msTemps()[0];
  // feed: the last bottle again in one tap while it is recent, as before; the side, the amounts and the rest are in "Outro"
  const rep = lb && !rf && now - lb.ts < 6 * H, cur = rf && rf.segs[rf.segs.length - 1];
  let h = hjCard('feed', 'Refeição', rf ? esc(tr('A mamar à ' + sideName(cur.s).toLowerCase())) : lf ? esc(hjAt(lf.m === 'breast' ? (n => n > 0 ? tx('{a}, {n} min', { a: hjLow('Peito'), n }) : hjLow('Peito'))(Math.round((lf.lm || 0) + (lf.rm || 0))) : lf.m === 'bottle' ? tx('{a}, {n} ml', { a: hjLow('Biberão'), n: dc(lf.ml || 0) + UM }) : hjLow('Sólidos'), lf.ts)) : none,
    rf ? `<span data-dur="${rf.ts}" data-notr></span>` : lf ? hjAgo(lf.ts, now) : '',
    (rep ? hjBtn('repbottle', '', `<span data-t>${esc(tx('Repetir {a} ml', { a: dc(lb.ml) + UM }))}</span>`, 1) : hjBtn('hjbottle', '', 'Biberão', 1)) + (rf ? '' : hjBtn('hjbreast', '', 'Peito')) + hjBtn('q', 'feed', 'Outro', 0, ' aria-label="Outra refeição"'));
  const what = n => hjLow(n.w && n.d ? 'Xixi e cocó' : n.d ? 'Cocó' : n.w ? 'Xixi' : 'Fralda'), line = (l, ts) => `<span>${l} ${hjAgo(ts, now)}</span>`;
  // one card for every nappy (T-109f): the last one in large letters and, under it, always in sight, since when there is no poo
  const nd = N.filter(n => n.d && n.ts >= day0(now)).length, poo = ld ? `${esc(tr('Cocó'))} ${hjAgo(ld.ts, now).replace(/^ontem$/, () => esc(tr('ontem')))}, ${esc(tx('às {a}', { a: hm(ld.ts) }))}${typeof tuCalm === 'function' && tuCalm() ? '' : ' · ' + esc(tx('{n} hoje', { n: nd }))}` : esc(tr('Cocó: ainda sem registos'));
  h += hjCard('nappy', 'Fralda', la ? esc(hjAt(what(la), la.ts)) : none, la ? hjAgo(la.ts, now) : '',
    hjBtn('nappy', 'w', 'Xixi', 1) + hjBtn('nappy', 'd', 'Cocó') + hjBtn('nappy', 'wd', 'Os dois') + (lw ? `<p class="hjc-p">${line('Último xixi', lw.ts)}</p>` : '') + hjBtn('stoolcard', '', 'Cores das fezes: o que é normal', 0, ' data-wide'), poo);
  h += hjCard('temp', 'Temperatura', lt ? esc(hjAt(dc(lt.c, 1) + UM + ' °C', lt.ts)) : none, lt ? hjAgo(lt.ts, now) : '', hjBtn('q', 'temp', 'Medir', 1, ' aria-label="Registar temperatura"') + hjBtn('hjlog', '', 'Ver registos'));
  // medicines: only what was logged and when. Never what to give, how much, or that it is time for another one.
  const M = S().meds.filter(m => m.on !== false && m.name), lm = list('med')[0], n = list('med').filter(r => r.ts >= day0(now)).length, one = M.length === 1 && (!lm || pdMedOf(lm, M[0]) || !n) ? M[0] : null, last = one ? list('med').find(r => pdMedOf(r, one)) : lm, today = last && last.ts >= day0(now);
  h += hjCard('med', one ? `<span data-notr>${esc(tr(one.name))}</span>` : 'Medicação', esc(!today ? tr('Sem registo hoje') : one ? n > 1 && !(typeof tuCalm === 'function' && tuCalm()) ? tx('{n} registos hoje', { n }) : tr('Com registo hoje') : tr(last.name || 'Medicação')), today ? `<span data-notr>${hm(last.ts)}</span>` : last ? last.ts >= pdDayAdd(now, -1) ? 'ontem' : `<span data-t>${dmy(last.ts).slice(0, 5)}</span>` : '',
    hjBtn('q', 'med', 'Registar toma', 1) + hjBtn('hjlog', '', 'Ver registos') + (one || !M.length ? '' : `<p class="hjc-p">${M.map(m => { const x = list('med').find(r => pdMedOf(r, m)); return `<span data-t>${esc(tr(m.name))}: ${esc(x && x.ts >= day0(now) ? tx('às {a}', { a: hm(x.ts) }) : tr('Sem registo hoje'))}</span>`; }).join('')}</p>`));
  return h ? `<div class="hj-cards">${h}</div>` : '';
}

Object.assign(EXTRA_ACTIONS, {
  // one card open at a time; the finger, the keyboard and the screen reader stay on the same card
  hjcard(d) { hjOpen = hjOpen === d.v ? '' : d.v; render(true); const b = document.querySelector(`.hjc[data-kind="${CSS.escape(d.v)}"] .hjc-h`); if (b) b.focus({ preventScroll: true }); },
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
const hjViewer = () => { const w = ghViewWarnHtml() + syncWarnHtml(), h = viewerHome().replace(/<p class="gp">.*?<\/p>/s, ''), i = w ? h.indexOf(w) : -1; return `<div class="hj hj-see">${i >= 0 ? w : ''}${hjTop(Date.now(), { see: 1 })}</div>` + (i >= 0 ? h.slice(0, i) + h.slice(i + w.length) : h); };
