'use strict';
// ---------- the timer screen, the strip of what is counting and the bottle sheet ----------
// (contract: docs/107-CONTRATO.md, section 4)
/* Everything that changes a timer is asked of cronometros.js; here it is only drawn and said. The time is information: no goals,
   nothing about being much or little. What is counting is never closed by itself, and the hour it ended is never guessed. */
const RG = {
  breast: { n: 'Peito', c: 'feed', ic: 'breast', go: 'A mamar' }, sleep: { n: 'Sono', c: 'sleep', ic: 'sleep', go: 'A dormir' }, pump: { n: 'Tirar leite', c: 'pump', ic: 'pump', go: 'A tirar leite' },
  tummy: { n: 'Bruços', c: 'tummy', ic: 'tummy', go: 'De bruços' }, bottle: { n: 'Biberão', c: 'feed', ic: 'feed', go: 'A dar o biberão' }, '?': { n: 'Cronómetro por identificar', c: 'note', ic: 'clock', go: 'Cronómetro por identificar' }
};
const rgOn = k => k === 'pump' ? S().mods.pump : k === 'tummy' ? S().mods.tummy : true;
const RG_WHY = { order: 'Essa hora não dá: depois dela já houve uma pausa ou uma troca de lado', when: 'Essa hora não dá: tem de ser depois do início e não pode estar no futuro', running: 'Já há um destes a contar', gone: 'Este cronómetro já terminou', viewer: 'Este telemóvel está em modo Só ver', nopause: 'O sono não tem pausa', both: 'Já contam os dois lados' };
const rgFail = x => { toast(RG_WHY[x.why] || 'Não foi possível'); rgDraw(); return false; };
let rgId = '', rgKind = '', rgEdit = false, rgAsk = false, rgSeen = '', rgT = 0, rgMl = ''; // the open screen: which one, choosing the hour of the start, asking when it ended, what was drawn
const rgStill = new Map(), rgWokeQ = new Map(); // forgotten ones the person said are still counting, until when; feeds begun while asleep: the sleep to ask about
const rgLong = x => x.long && !((rgStill.get(x.id) || 0) > Date.now());
const rgBtn = (a, t, o = {}) => `<button class="rgb${o.c ? ' ' + o.c : ''}" data-a="${a}"${o.v != null ? ` data-v="${esc(o.v)}"` : ''}${o.id ? ` data-id="${esc(o.id)}"` : ''}${o.on != null ? ` aria-pressed="${o.on}"` : ''}${o.l ? ` aria-label="${esc(tr(o.l))}"` : ''}>${t}</button>`;
const rgTime = (ms, on, now) => `<b class="rgt"${on ? ` data-t0="${now - ms}"` : ''} data-notr>${clock(ms)}</b>`;
const rgWhen = (t, now) => (day0(t) === day0(now) ? '' : dmy(t) + ', ') + hm(t);

// ----- what is counting, on Hoje: one line each, with a button to stop it -----
// skip: the kinds that already have their place on Hoje (the sleep, in the arc); a forgotten one is shown all the same, because it has to ask.
function rgStrip(now, o = {}) {
  const L = tmList(now).filter(x => !(o.skip || []).includes(x.kind) || rgLong(x)), V = VIEWER(), D = tmDupes().filter(([a, b]) => !rgStill.has(a.id + b.id)); let h = '';
  for (const [a, b] of D) h += `<div class="rgq" role="status"><p>${esc(tx('Há dois cronómetros de {a} a contar: um desde as {b} e outro desde as {c}. Qual fica?', { a: tr(RG[a.kind].n).toLowerCase(), b: rgWhen(a.start, now), c: rgWhen(b.start, now) }))}</p>${V ? '' : `<div class="rgr">${rgBtn('tmkeep', esc(tx('O das {a}', { a: hm(a.start) })), { id: a.id, v: b.id })}${rgBtn('tmkeep', esc(tx('O das {a}', { a: hm(b.start) })) + (hm(a.start) === hm(b.start) ? ' (2)' : ''), { id: b.id, v: a.id })}${rgBtn('tmboth', 'Ficam os dois', { v: a.id + b.id })}</div>`}</div>`;
  for (const x of L) {
    const K = RG[x.kind], q = rgLong(x), side = x.side ? ' · ' + (x.both ? tr('dois lados') : tr(sideName(x.side))) : '', name = tr(x.paused ? K.n : K.go) + side;
    const stop = x.kind === 'sleep' ? rgBtn('tmend', 'Acordou', { id: x.id, c: 'pri' }) : x.kind === '?' ? rgBtn('tmopen', 'De que é?', { id: x.id, c: 'pri' }) : rgBtn('tmend', 'Parar', { id: x.id, c: 'pri', l: `Parar: ${K.n}` });
    h += `<div class="rgl${x.side && !x.both ? ' two' : ''}" data-seen="r:${esc(x.id)}" data-kind="${x.kind}" style="--k:var(--sf-${K.c},var(--card));--i:var(--sk-${K.c},var(--ink));--l:var(--sl-${K.c},transparent)"><button class="rgo" data-a="tmopen" data-id="${esc(x.id)}"><span class="rgn">${esc(name)}</span>${rgTime(x.ms, !x.paused, now)}<small>${x.paused ? 'em pausa' : `desde as <span data-notr>${rgWhen(x.start, now)}</span>`}</small></button>${V ? '' : (x.side && !x.both && !q ? rgBtn('tmside', `<span aria-hidden="true">→</span> ${esc(tr(sideName(x.side === 'L' ? 'R' : 'L')))}`, { id: x.id, v: x.side === 'L' ? 'R' : 'L' }) : '') + (q && x.kind !== '?' ? rgBtn('tmask', 'Dizer a hora', { id: x.id, c: 'pri' }) : stop)}${q && x.kind !== '?' ? `<p>${esc(tx(x.kind === 'sleep' ? 'Ainda está a contar há {a}. A que horas acordou?' : 'Ainda está a contar há {a}. A que horas acabou?', { a: dur(now - x.start) }))}</p>` : ''}</div>`;
  }
  return h;
}

// ----- the timer screen -----
// What to open: a record, or a kind (the one that is counting, or the screen that starts one).
function rgTimer(what) {
  const k = RG[what] ? what : '', r = k ? tmRun(k) : recs.get(what); rgId = tmKindOf(r) ? r.id : ''; rgKind = k || tmKindOf(r) || 'breast'; rgEdit = rgAsk = false; rgMl = ''; rgSeen = '';
  openSheet('<div id="rg"></div>'); rgDraw(); clearInterval(rgT); rgT = setInterval(rgTick, 1000);
}
const rgOpen = () => document.body.classList.contains('open') && !!$('#rg');
// Each second only the ring moves (the numbers are moved by tick, in app.js); drawn again only when the record changed, here or on the other phone.
function rgTick() {
  if (!rgOpen()) { clearInterval(rgT); rgT = 0; return; } if (!rgId) return;
  const x = tmView(rgId); if (!x) { rgId = ''; closeSheet(); return render(true); }
  if (rgKey(x) !== rgSeen && !(document.activeElement && document.activeElement.closest('#rg input'))) return rgDraw();
  const a = $('#rg .rga'); if (a && !x.paused) a.setAttribute('stroke-dasharray', rgDash(x.ms));
}
const rgKey = x => [x.r.u, x.paused, rgLong(x)].join();
const rgDash = ms => `${(Math.floor(Math.max(0, ms) / 1000) % 60) || (ms >= 1000 ? 60 : 0.01)} 60`;
function rgDraw() {
  const el = $('#rg'); if (!el) return; const now = Date.now(), x = rgId ? tmView(rgId, now) : null, V = VIEWER(), k = x ? x.kind : rgKind, K = RG[k], f = document.activeElement, was = f && el.contains(f) ? [f.dataset.a, f.dataset.v] : null, wq = x && rgWokeQ.get(x.id), sl = wq && tmView(wq, now);
  rgSeen = x ? rgKey(x) : ''; const long = x && (rgLong(x) || rgAsk), two = k === 'breast' || k === 'pump', ms = x ? x.ms : 0, live = x && !x.paused, face = k === 'sleep' && x ? 'dorme' : 'acordada';
  let h = `<h3>${k === '?' ? K.n : 'Cronómetro'}<button class="btn sm" data-a="close">Esconder</button></h3>`;
  if (k !== '?') h += `<div class="rgk" role="group" aria-label="${esc(tr('Tipo de cronómetro'))}">${Object.keys(RG).filter(z => z !== '?' && (z === 'bottle' ? z === k || tmRun(z) : rgOn(z) || tmRun(z))).map(z => rgBtn('tmkind', RG[z].n, { v: z, on: z === k })).join('')}</div>`;
  if (sl) h += `<div class="rgq" role="alert"><p>${esc(tx('Estava a dormir desde as {a}. Acordou?', { a: rgWhen(sl.start, now) }))}</p><div class="rgr">${rgBtn('tmwoke', 'Sim, acordou', { v: '1', c: 'pri' })}${rgBtn('tmwoke', 'Não, ainda dorme', { v: '' })}</div></div>`;
  h += `<div class="rgc"><svg viewBox="0 0 292 292" aria-hidden="true"><circle class="rgw" cx="146" cy="146" r="112"/><circle class="rgp" cx="146" cy="146" r="130"/>${x ? `<circle class="rga" cx="146" cy="146" r="130" pathLength="60" transform="rotate(-90 146 146)" stroke-dasharray="${rgDash(ms)}"/>` : ''}</svg><div class="rgm">${typeof luaSvg === 'function' ? luaSvg({ face, size: 66 }) : ''}${rgTime(ms, live, now)}<span>${!x ? 'por começar' : x.paused ? 'em pausa' : 'a contar'}</span></div></div>`;
  if (!x) {
    if (V) h += '<p class="mute">Este telemóvel está em modo Só ver</p>';
    else if (two) { const ns = nextSide(); h += `<div class="rgs">${['L', 'R'].map(s => rgBtn('tmgo', `${sideName(s)}<small>${k === 'breast' && s === ns ? 'sugerido' : 'toca para começar'}</small>`, { v: s })).join('')}</div>${k === 'pump' ? `<div class="rgr">${rgBtn('tmgo', 'Os dois lados', { v: 'B' })}</div>` : ''}`; }
    else h += `<div class="rgr">${rgBtn('tmgo', 'Começar', { v: '', c: 'pri big' })}</div>`;
    return rgPut(el, h, K, was);
  }
  if (two && !V) h += `<div class="rgs">${['L', 'R'].map(s => rgBtn('tmside', `${sideName(s)}<b${live && x.side === s ? ` data-t0="${now - x[s]}"` : ''} data-notr>${clock(x.both ? 0 : x[s])}</b><small>${x.side === s ? x.paused ? 'em pausa' : 'a contar' : x.both ? 'toca se for só este' : 'toca para trocar'}</small>`, { v: s, on: x.side === s })).join('')}</div>${k === 'pump' && (x.both || new Set(x.r.segs.map(g => g.s)).size === 1) ? `<div class="rgr">${rgBtn('tmside', 'Os dois lados', { v: 'B', on: !!x.both })}</div>` : ''}`;
  if (k === '?' && !V) h += `<div class="rgq"><p>É de quê?</p><div class="rgr">${Object.keys(RG).filter(z => z !== '?' && rgOn(z)).map(z => rgBtn('tmis', RG[z].n, { v: z })).join('')}</div></div>`;
  h += `<div class="rgh"><span>Começou às <button data-a="tmhour" ${V ? 'disabled' : ''} data-notr>${rgWhen(x.start, now)}</button></span>${V ? '' : rgBtn('tmago', 'Foi 5 min antes')}</div>`;
  if (rgEdit) h += `<div class="rgq"><label class="f"><span>A que horas começou?</span><input type="datetime-local" name="rgstart" value="${toLocal(x.start)}" max="${toLocal(now)}"></label><div class="rgr">${rgBtn('tmhourok', 'Mudar a hora', { c: 'pri' })}</div></div>`;
  if (long && k !== '?' && !V) h += `<div class="rgq" role="alert"><label class="f"><span>${esc(tx(k === 'sleep' ? 'Está a contar há {a}. A que horas acordou?' : 'Está a contar há {a}. A que horas acabou?', { a: dur(now - x.start) }))}</span><input type="datetime-local" name="rgend" min="${toLocal(x.start)}" max="${toLocal(now)}"></label><div class="rgr">${rgBtn('tmendat', 'Guardar com esta hora', { c: 'pri' })}${rgBtn('tmstill', 'Ainda está a contar')}</div></div>`;
  if (k === 'pump' && !V) h += `<label class="rgml"><span data-u>Quantidade (ml), se quiseres</span><input inputmode="decimal" name="rgml" autocomplete="off" value="${esc(rgMl)}"></label>`;
  if (!V && !(long && k !== '?')) h += k === '?' ? '' : k === 'sleep' ? `<div class="rgr">${rgBtn('tmend', 'Acordou', { c: 'pri big' })}</div>` : `<div class="rgr two">${rgBtn('tmpause', x.paused ? 'Continuar' : 'Pausa', { c: 'big' })}${rgBtn('tmend', 'Terminar e guardar', { c: 'pri big' })}</div>`;
  if (!V) h += `<button class="lnk rgx" data-a="tmdrop">Apagar este cronómetro</button>`;
  rgPut(el, h, K, was);
}
function rgPut(el, h, K, was) {
  const sh = $('#sheet'), top = sh.scrollTop; el.className = 'rg'; el.dataset.c = K.c; el.innerHTML = h; trDom(el); sh.setAttribute('aria-label', tr(K.n)); sh.scrollTop = top;
  const f = was && [...el.querySelectorAll('button')].find(b => b.dataset.a === was[0] && b.dataset.v === was[1]); if (f) f.focus({ preventScroll: true });
}

// Starts a timer from a tap: said, with Anular, and the screen opens (the sleep stays on Hoje, where the moon shows it).
function rgStart(kind, o = {}) {
  const x = tmStart(kind, o); if (!x.ok) { if (x.why === 'running') return rgTimer(x.r.id); return rgFail(x); }
  if (x.ask === 'woke') { const s = tmRun('sleep'); if (s) rgWokeQ.set(x.r.id, s.id); }
  if (kind === 'sleep') document.body.classList.remove('open'); render(true);
  if (kind !== 'sleep') rgTimer(x.r.id); logged(x.r, kind === 'breast' ? 'A mamar à ' + sideName(x.r.segs[0].s).toLowerCase() : { sleep: 'Sono iniciado', tummy: 'Tempo de bruços iniciado' }[kind] || 'Cronómetro a contar');
  return true;
}
const rgSaid = r => r.k === 'sleep' ? 'Dormiu ' + dur(r.end - r.ts) : r.k === 'tummy' ? 'Bruços: ' + dur(pdDur({ now: r.end }, r)) : r.k === 'pump' ? tx('Extração: {n} min', { n: Math.round(r.dur || 0) }) : r.m === 'bottle' ? `Biberão de ${dc(r.ml)}${UM} ml registado` : 'Mamou ' + Math.round((r.lm || 0) + (r.rm || 0)) + ' min';
// Ends one: the bottle asks for the amount; a forgotten one, or a phone whose clock is behind, asks for the hour.
function rgStop(id, o = {}) {
  const x = tmView(id); if (!x) return rgFail({ why: 'gone' });
  if (x.kind === '?') return rgTimer(id);
  if (o.at == null && rgLong(x)) { rgTimer(id); rgAsk = true; return rgDraw(); }
  if (x.kind === 'bottle' && !(o.ml > 0)) return rgBottle({ timer: id, at: o.at == null && Date.now() >= x.start ? Date.now() : o.at }); // (it ended at the tap, not when the amount was chosen)
  if (x.kind === 'pump' && !o.set) o.set = { stash: !!S().mods.stash, loc: 'fridge' };
  const z = tmStop(id, o); if (!z.ok) { if (z.why === 'when' && o.at == null) { if (!rgOpen() || rgId !== id) rgTimer(id); rgAsk = true; rgDraw(); return toast('A hora do telemóvel está antes do início. Diz a que horas acabou.'); } return rgFail(z); }
  rgWokeQ.delete(id); rgStill.delete(id); if (rgOpen() || $('#bt')) document.body.classList.remove('open'); render(true); logged(z.r, rgSaid(z.r));
  const n = z.r.m === 'breast' && o.at == null ? Math.round(z.r.lm + z.r.rm) : 0;
  if (n >= FEED_LONG) openSheet(`<h3><span data-t>${esc(tx('Mamou mesmo {n} minutos?', { n }))}</span></h3><p class="mute">Já está guardado. Se o cronómetro ficou esquecido, acerta os minutos agora.</p><button class="btn pri wide" data-a="edit" data-id="${esc(id)}">Acertar os minutos</button><button class="btn wide" style="margin-top:.6rem" data-a="close">Está certo</button>`);
  return true; // (T-41: asks if it was really so long)
}

// ----- the bottle -----
let bt = null; const BT_STEP = () => IMPERIAL ? 29.5735 / 2 : 10, BT_BIG = 400; // ml from which the app asks if it is right
const btLast = () => list('feed').find(f => f.m === 'bottle' && f.ml > 0);
const btNum = ml => IMPERIAL ? U.oz(ml) : dc(+(+ml).toFixed(1)), btUnit = () => IMPERIAL ? 'oz' : 'ml';
function rgBottle(o = {}) {
  if (VIEWER()) return; const l = btLast(), t = o.timer && tmView(o.timer); bt = { ml: o.ml > 0 ? +o.ml : l ? l.ml : 0, milk: o.milk || (t && t.r.milk) || LS.get('milk', null) || 'formula', w: 0, x: 0, timer: t ? t.id : '', at: o.at };
  openSheet('<div id="bt"></div>'); btDraw();
}
const btAt = () => bt.w === 'x' ? bt.x : Date.now() - bt.w * MIN;
function btDraw() {
  const el = $('#bt'); if (!el || !bt) return; const now = Date.now(), l = btLast(), t = bt.timer && tmView(bt.timer, now), f = document.activeElement, was = f && el.contains(f) ? [f.dataset.a, f.dataset.v] : null, lvl = Math.max(0, Math.min(1, bt.ml / Math.max(240, l ? l.ml : 0))), st = tr(IMPERIAL ? 'meia onça' : '10 ml');
  const pick = (a, V, on) => `<div class="rgg">${V.map(([v, n]) => rgBtn(a, n, { v, on: on === v })).join('')}</div>`;
  const h = `<h3>Biberão<button class="btn sm" data-a="close">Fechar</button></h3><div class="btb">${rgBtn('btstep', '<span aria-hidden="true">−</span>', { v: '-1', c: 'btr', l: tx('Menos {a}', { a: st }) })}
  <div class="btv"><svg viewBox="0 0 170 310" aria-hidden="true"><defs><clipPath id="btc"><rect x="14" y="85" width="142" height="222" rx="36"/></clipPath></defs><path d="M60 58V48Q60 40 68 36Q73 33 73 21Q73 5 85 5T97 21Q97 33 102 36Q110 40 110 48V58Z" fill="var(--vidro)"/><rect x="36" y="58" width="98" height="22" rx="8" fill="var(--tampa)"/><rect x="14" y="85" width="142" height="222" rx="36" fill="var(--vidro)"/><g clip-path="url(#btc)"><g class="an-nivel" style="transform:translateY(${bt.ml ? Math.round(300 - lvl * 200) : 330}px)"><g transform="translate(14 -8)"><g class="an-onda"><path d="M0 10Q35.500 -4 71 10T142 10T213 10T284 10V260H0Z" fill="var(--leite)"/></g></g></g></g><path d="M132 141H156M142 169H156M132 197H156M142 225H156M132 253H156" stroke="var(--si-feed)" stroke-width="4" stroke-linecap="round" opacity=".6"/></svg><label><input inputmode="decimal" name="btml" autocomplete="off" aria-label="${esc(tr('Quantidade') + ' (' + btUnit() + ')')}" value="${bt.ml ? btNum(bt.ml) : ''}" placeholder="0"><span data-notr>${btUnit()}</span></label></div>
  ${rgBtn('btstep', '<span aria-hidden="true">+</span>', { v: '1', c: 'btr', l: tx('Mais {a}', { a: st }) })}</div><p class="btn1" data-t>${l ? esc(Math.abs(l.ml - bt.ml) < 0.5 ? tr('igual ao último') : tx('o último foi de {a}', { a: btNum(l.ml) + UM + ' ' + btUnit() })) : '&nbsp;'}</p>
  <h4>Leite</h4>${pick('btmilk', [['breast', 'Materno'], ['formula', 'Fórmula']], bt.milk)}
  ${t ? `<p class="btw">${esc(tx('Começou às {a}, há {b}', { a: rgWhen(t.start, now), b: dur(now - t.start) }))}</p>` : `<h4>Quando</h4>${pick('btwhen', [['0', `<span data-t>${esc((t => t[0].toUpperCase() + t.slice(1))(tr(LANG === 'fr' ? 'Agora mesmo' : 'agora')))}</span>`], ['15', 'há 15 min'], ['30', 'há 30 min'], ['x', 'Outra']], String(bt.w))}${bt.w === 'x' ? `<label class="f"><span>Hora</span><input type="datetime-local" name="btat" value="${toLocal(bt.x)}" max="${toLocal(now)}"></label>` : ''}<p class="btw" data-t>${esc(tx('Fica gravado às {a}', { a: rgWhen(btAt(), now) }))}</p>`}
  <div class="rgr">${rgBtn('btsave', `<span data-t>${esc(bt.sure ? tx('Sim, são {a}', { a: btNum(bt.ml) + UM + ' ' + btUnit() }) : bt.ml ? tx('Guardar {a}', { a: btNum(bt.ml) + UM + ' ' + btUnit() }) : tr('Guardar'))}</span>`, { c: 'pri big' })}</div>${t ? '' : `<button class="lnk rgx" data-a="btcount">Contar o tempo deste biberão</button>`}`;
  el.className = 'rg'; el.dataset.c = 'feed'; if (el._h === h) return; const y = el.querySelector('.an-nivel'), from = y && y.style.transform; el._h = h; el.innerHTML = h; trDom(el); $('#sheet').setAttribute('aria-label', tr('Biberão'));
  const g = el.querySelector('.an-nivel'); if (from && g) { const to = g.style.transform; g.style.transition = 'none'; g.style.transform = from; g.getBoundingClientRect(); g.style.transition = ''; g.style.transform = to; }
  const b = was && [...el.querySelectorAll('button')].find(b => b.dataset.a === was[0] && b.dataset.v === was[1]); if (b) b.focus({ preventScroll: true });
}
// What was typed, before anything else is done (a number that cannot be read is said, never guessed).
function btRead() {
  const i = $('#bt [name=btml]'), v = i ? i.value.trim() : ''; if (!i || bt.ml && v === btNum(bt.ml) || !v && !bt.ml) return true;
  const n = v ? uOut('ml', pNum(v)) : 0; if (!(n >= 0) || n > 3000) { badField(i, IMPERIAL ? 'Indica a quantidade em oz' : 'Indica a quantidade em ml'); return false; } bt.ml = +(+n).toFixed(2); bt.sure = false; return true;
}
const btTime = () => { const i = $('#bt [name=btat]'); if (i && i.value && i.value !== toLocal(bt.x)) bt.x = new Date(i.value).getTime(); };

if (typeof document !== 'undefined') document.addEventListener('change', e => { const n = e.target.name; if (n === 'btml' && bt) { if (btRead()) btDraw(); } else if (n === 'btat' && bt) { btTime(); btDraw(); } else if (n === 'rgml') rgMl = e.target.value; });

Object.assign(EXTRA_ACTIONS, {
  tmopen(d) { rgTimer(d.id); },
  tmask(d) { rgTimer(d.id); rgAsk = true; rgDraw(); },
  tmkind(d) { rgTimer(d.v); },
  tmgo(d) { rgStart(rgKind, d.v ? { side: d.v } : {}); },
  tmend(d) {
    const id = d.id || rgId, i = $('#rg [name=rgml]'), o = {}; if (!d.id && i && i.value.trim()) { const n = uOut('ml', pNum(i.value)); if (!(n > 0) || n > 3000) return badField(i, IMPERIAL ? 'Indica a quantidade em oz' : 'Indica a quantidade em ml'); o.ml = +n.toFixed(2); }
    rgStop(id, o);
  },
  tmendat() { const i = $('#rg [name=rgend]'), t = i && new Date(i.value).getTime(); if (!t) return badField(i, 'Diz a que horas acabou'); const v = $('#rg [name=rgml]'), n = v && v.value.trim() ? uOut('ml', pNum(v.value)) : 0; rgStop(rgId, { at: t, ...(n > 0 && n <= 3000 ? { ml: n } : {}) }); },
  tmstill() { rgStill.set(rgId, Date.now() + tmLongMs(rgKind)); rgAsk = false; rgDraw(); render(true); },
  tmside(d) {
    const id = d.id || rgId, x = tmView(id); if (!x) return rgFail({ why: 'gone' }); if (x.side === d.v && !x.paused) return;
    const z = d.v === 'B' || x.both ? tmSetSide(id, d.v) : tmSwitch(id, { side: d.v }); if (!z.ok) return rgFail(z); haptic(); render(true); rgDraw();
  },
  tmpause() { const x = tmView(rgId); if (!x) return rgFail({ why: 'gone' }); const z = x.paused ? tmResume(rgId) : tmPause(rgId); if (!z.ok) return rgFail(z); haptic(); render(true); rgDraw(); },
  tmago() { const z = tmShift(rgId, -5); if (!z.ok) return rgFail(z); haptic(); render(true); rgDraw(); },
  tmhour() { rgEdit = !rgEdit; rgDraw(); const i = $('#rg [name=rgstart]'); if (i) i.focus(); },
  tmhourok() { const i = $('#rg [name=rgstart]'), x = tmView(rgId); if (!x) return rgFail({ why: 'gone' }); const t = i.value === toLocal(x.start) ? x.start : new Date(i.value).getTime(); if (!t) return badField(i, 'Diz a que horas começou'); const z = tmSetStart(rgId, t); if (!z.ok) return badField(i, RG_WHY[z.why === 'order' && t > Date.now() ? 'when' : z.why]); rgEdit = false; render(true); rgDraw(); },
  tmis(d) { const z = tmIdentify(rgId, d.v); if (!z.ok) return rgFail(z); if (z.ask === 'woke') { const s = tmRun('sleep'); if (s) rgWokeQ.set(z.r.id, s.id); } render(true); rgTimer(z.r.id); toast(tx('Ficou: {a}', { a: tr(RG[d.v].n) }), z.r.id, true); },
  tmwoke(d) { const s = rgWokeQ.get(rgId), x = tmView(rgId); rgWokeQ.delete(rgId); if (d.v && s && x) { const z = tmStop(s, { at: Math.max(x.start, (tmView(s) || x).start) }); if (z.ok) { render(true); rgDraw(); return logged(z.r, rgSaid(z.r)); } } rgDraw(); },
  tmdrop() { const id = rgId, z = tmCancel(id); if (!z.ok) return rgFail(z); document.body.classList.remove('open'); render(true); toast('Cronómetro apagado', id, true); },
  tmkeep(d) { const z = tmCancel(d.v); if (!z.ok) return rgFail(z); render(true); toast('Ficou só um a contar', d.v, true); },
  tmboth(d) { rgStill.set(d.v, Infinity); render(true); },
  btstep(d) { if (!btRead()) return; const s = BT_STEP(), n = Math.round(bt.ml / s); bt.ml = +(Math.max(0, (Math.abs(bt.ml - n * s) < 0.5 ? n + +d.v : +d.v > 0 ? Math.ceil(bt.ml / s) : Math.floor(bt.ml / s)) * s)).toFixed(2); bt.sure = false; haptic(6); btTime(); btDraw(); },
  btmilk(d) { if (!btRead()) return; btTime(); bt.milk = d.v; btDraw(); },
  btwhen(d) { if (!btRead()) return; if (d.v === 'x') bt.x = btAt(); bt.w = d.v === 'x' ? 'x' : +d.v; btDraw(); },
  btcount() { if (!btRead()) return; LS.set('milk', bt.milk); rgStart('bottle', { milk: bt.milk }); },
  btsave() {
    if (!btRead()) return; btTime(); const i = $('#bt [name=btml]'); if (!(bt.ml > 0)) return badField(i, IMPERIAL ? 'Indica a quantidade em oz' : 'Indica a quantidade em ml');
    if (bt.ml > BT_BIG && !bt.sure) { bt.sure = true; btDraw(); return toast(tx('É mesmo {a}? Toca outra vez para guardar.', { a: btNum(bt.ml) + UM + ' ' + btUnit() })); }
    LS.set('milk', bt.milk); if (bt.timer) return rgStop(bt.timer, { ml: bt.ml, at: bt.at, set: { milk: bt.milk } });
    const t = btAt(), now = Date.now(); if (!(t > 0) || t > now + MIN) return badField($('#bt [name=btat]') || i, 'Essa hora ainda não chegou');
    const n = put(ev('feed', { m: 'bottle', ml: bt.ml, milk: bt.milk, ts: Math.min(t, now) })); document.body.classList.remove('open'); logged(n, `Biberão de ${dc(bt.ml)}${UM} ml registado`);
  }
});
