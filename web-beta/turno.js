'use strict';
// ---------- handing over: the shift sheet, its hours, and what each phone shows (108) ----------
// (contract: docs/108-CONTRATO.md)
const TU_V = 108; // app.js asks for it: with a page of this version and an older file, the app puts itself together again
/* What is kept: a note with tp: 1 and pa (who takes over) with only what was written by hand; the rest of the sheet is always
   worked out from the records. The hours are settings.tur, one key for each stretch ("h0300": "Pai": from 03:00 on it is Pai),
   so that two phones can change two stretches at the same time and both stay. In the same object:
     e        when the choice (person or hours) was last made;
     p<phone> what each phone says of itself: { n: who logs there, v: the choice it knows, r: 2 reminders also with the app closed,
              1 only with it open, 0 none, z: time zone, t: when }.
   A phone is only silent when it is sure that another one will ring. That is what p<phone> is for. */
const TU_TXT = 'Passagem de turno'; // the text of a hand-over without words: a version before 108 shows it as a note
const TU_H = /^h([01]\d|2[0-3])([0-5]\d)$/, TU_P = /^p[a-z0-9]{8}$/, TU_EDGE = 10 * 60e3, TU_LIVE = 2 * 864e5, TU_SKEW = 5 * 60e3;
const tuName = x => typeof x === 'string' && x.trim() && x.trim().length <= 20;
// clean() in app.js calls it: of what is known here, only the right kind and size. A key this version does not know (of a newer one) stays, when small.
// The order of the keys stays as it came: the same thing written in another order would look like a change, and be sent again.
function tuClean(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return undefined; const out = {}; let h = 0, p = 0, x = 0;
  for (const k in o) { const v = o[k];
    if (/^h\d/.test(k)) { if (TU_H.test(k) && tuName(v) && h++ < 12) out[k] = v.trim(); }
    else if (k === 'e') { if (typeof v === 'number' && isFinite(v) && v > 0) out.e = v; }
    else if (TU_P.test(k)) { if (v && typeof v === 'object' && !Array.isArray(v) && tuName(v.n) && typeof v.v === 'string' && [0, 1, 2].includes(v.r) && typeof v.t === 'number' && isFinite(v.t) && v.t > 0 && typeof v.z === 'string' && JSON.stringify(v).length <= 200 && p++ < 12) out[k] = v; }
    else if (k.length <= 20 && v != null && JSON.stringify(v).length <= 200 && x++ < 12) out[k] = v; }
  return out;
}
const tuT = () => S().tur || {}, tuNow = () => Date.now();
const tuSegs = () => Object.keys(tuT()).filter(k => TU_H.test(k)).sort().map(k => ({ m: +k.slice(1, 3) * 60 + +k.slice(3), who: tuT()[k] }));
const tuOn = () => tuSegs().length > 0;
const tuHM = m => p2(Math.floor(m / 60)) + ':' + p2(m % 60);
const tuZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } };
const tuDev = () => { let d = LS.get('tuDev', ''); if (!/^[a-z0-9]{8}$/.test(d)) { d = (Math.random().toString(36).slice(2) + '00000000').slice(0, 8); LS.set('tuDev', d); } return d; };
// The choice as this phone knows it, with everything the reminders come from: a medicine added now counts too, because the
// other phone cannot ring for one it never heard of.
function tuVer() {
  const s = S(), t = tuT(), meds = s.meds.filter(m => m.on !== false && m.name).map(m => [m.id, m.name, m.at || '09:00', m.everyH || 24]).sort((a, b) => a[0] < b[0] ? -1 : 1);
  const x = JSON.stringify([s.shift || '', tuSegs().map(g => [g.m, g.who]), t.e || 0, (s.vt || {}).shift || 0, meds, +s.gapH, +s.gapWeeks]); let a = 5381, b = 52711; for (let i = 0; i < x.length; i++) { const c = x.charCodeAt(i); a = a * 33 ^ c; b = b * 31 ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
// The stretch of an hour: who, and when it began and ends.
function tuSeg(at) {
  const G = tuSegs(), d = new Date(at), m = d.getHours() * 60 + d.getMinutes(); if (!G.length) return null; let i = -1; for (let j = 0; j < G.length; j++) if (G[j].m <= m) i = j;
  const when = (g, day) => { const x = new Date(pdDayAdd(at, day)); x.setHours(Math.floor(g.m / 60), g.m % 60, 0, 0); return x.getTime(); }, n = G.length;
  return i < 0 ? { who: G[n - 1].who, from: when(G[n - 1], -1), to: when(G[0], 0) } : { who: G[i].who, from: when(G[i], 0), to: i + 1 < n ? when(G[i + 1], 0) : when(G[0], 1) };
}
const tuLastPass = (to = tuNow() + TU_SKEW) => list('note').find(r => r.tp === 1 && r.pa && r.ts <= to) || null;
/* Who is on duty at an hour: { who, why }. who is only filled when there is no doubt at all; without it everybody rings. */
function tuAt(at) {
  const s = S(), C = carers();
  if (!tuOn()) return !s.shift ? { who: '', why: 'all' } : C.includes(s.shift) ? { who: s.shift, why: '' } : { who: '', why: 'gone' };
  const G = tuSegs(); if (s.shift) return { who: '', why: 'two' }; // chosen by hand in an older version, against the hours
  if (G.some(g => !C.includes(g.who))) return { who: '', why: 'gone' }; if (new Set(G.map(g => g.who)).size < 2) return { who: '', why: 'half' };
  const d0 = day0(at); if (pdDayAdd(d0, 1) - d0 !== DAY) return { who: '', why: 'dst' }; // the day the clocks change
  const g = tuSeg(at); if (at - g.from < TU_EDGE || g.to - at < TU_EDGE) return { who: '', why: 'edge' };
  const p = tuLastPass(Math.max(at, tuNow()) + TU_SKEW); if (p && p.ts >= g.from && p.pa !== g.who) return { who: '', why: 'hand' }; // handed over against the hours: until the next change both ring
  return { who: g.who, why: '' };
}
/* Is this phone silent at that hour? { quiet, why, who }. For medicines the other phone also has to ring with the app closed. */
function tuSay(at, med, rem) { // rem: a reminder of 110 (lembretes.js): it always rings on every phone, whoever is on duty
  if (rem) return { quiet: false, who: '', why: 'rem' };
  const x = tuAt(at); if (!x.who) return { quiet: false, ...x }; if (x.who === me) return { quiet: false, who: me, why: 'me' };
  if (!syncCfg || !syncCfg.cloud) return { quiet: false, who: x.who, why: 'nosync' };
  const v = tuVer(), now = tuNow(), own = 'p' + tuDev(), t = tuT(), P = Object.keys(t).filter(k => TU_P.test(k) && k !== own && t[k].n === x.who).map(k => t[k]); let why = 'noack';
  for (const p of P) { const w = p.v !== v ? 'noack' : p.t > now + TU_SKEW || p.z !== tuZone() ? 'clock' : p.t < at - TU_LIVE ? 'old' : !p.r ? 'off' : med && p.r < 2 ? 'open' : ''; if (!w) return { quiet: true, who: x.who, why: '' }; why = w; }
  return { quiet: false, who: x.who, why };
}
const tuQuiet = (at, med, rem) => tuSay(at, med, rem).quiet;
// This phone says what it knows, when the shift is in use: after a change of the choice, and otherwise twice a day at most, with the app open.
// It never answers to what another phone said of itself (that is not in tuVer), so two phones do not keep each other writing.
function tuAck() {
  if (DEMO || VIEWER() || !me || !carers().includes(me) || !syncCfg || !syncCfg.cloud || !recs.has('settings') || !tuOn() && !S().shift) return false;
  const t = tuT(), k = 'p' + tuDev(), now = tuNow(), r = nativeLN() ? LS.get('nativeNotif', false) ? 2 : 0 : 'Notification' in window && Notification.permission === 'granted' ? 1 : 0, w = { n: me, v: tuVer(), r, z: tuZone().slice(0, 48) }, c = t[k];
  if (c && c.n === w.n && c.v === w.v && c.r === w.r && c.z === w.z && c.t <= now + TU_SKEW && now - c.t < DAY / 2) return false;
  const n = {}; for (const q in t) if (!TU_P.test(q) || now - t[q].t < 30 * DAY) n[q] = t[q]; n[k] = { ...w, t: now }; setS({ tur: n }, true); return true;
}

// ---------- words ----------
const tuTo = n => n === 'Pai' ? tr('ao Pai') : n === 'Mãe' ? tr('à Mãe') : tx('a {a}', { a: n }), tuOf = n => n === 'Pai' ? tr('do Pai') : n === 'Mãe' ? tr('da Mãe') : tx('de {a}', { a: n }), tuThe = n => n === 'Pai' ? tr('O Pai') : n === 'Mãe' ? tr('A Mãe') : n || tr('Outro'), tuN = n => n === 'Pai' || n === 'Mãe' ? tr(n) : n;
const tuNote = r => r.text && r.text !== TU_TXT ? r.text : '', tuWay = r => [tuN(who(r.by)), tuN(r.pa || '')].filter(Boolean).join(' → ');
// "às 23:10", with the day when it was not today
const tuWhen = (ts, now = tuNow()) => tx('às {a}', { a: hm(ts) }) + (day0(ts) === day0(now) ? '' : ' (' + (day0(ts) === pdDayAdd(now, -1) ? tr('ontem') : dmy(ts).slice(0, 5)) + ')');
const tuHours = () => { const G = tuSegs(); return G.map((g, i) => tx('{a} das {b} às {c}', { a: tuN(g.who), b: tuHM(g.m), c: tuHM(G[(i + 1) % G.length].m) })).join(' · '); };
const TU_WHY = {
  gone: 'Uma pessoa do turno já não está na lista de quem regista.', half: 'O horário está incompleto: faltam duas pessoas diferentes.', two: 'Alguém escolheu um turno à mão, noutro telemóvel, com o horário ligado.', dst: 'Hoje muda a hora.', edge: 'O turno está a mudar.', hand: 'O turno foi passado à mão, contra o horário. Volta ao horário na próxima mudança.',
  nosync: 'Este telemóvel não está ligado à família.', noack: 'O telemóvel {a} ainda não confirmou que recebeu esta escolha.', clock: 'A hora do telemóvel {a} não bate certo com a deste.', old: 'O telemóvel {a} não dá sinal há mais de dois dias.', off: 'Os lembretes não estão ativos no telemóvel {a}.', open: 'No telemóvel {a} os lembretes só aparecem com a app aberta.' };
// The line under the choice of the shift: what this phone does now, and why, when both ring.
const tuShiftSay = () => [tuShift1(), tuAt(tuNow()).why !== 'all' && list('rem').length ? tr('Os lembretes criados em «+ Lembrete» tocam sempre em todos.') : ''].filter(Boolean).join(' ');
function tuShift1() {
  const now = tuNow(), a = tuAt(now), f = tuSay(now, false), m = tuSay(now, true), why = x => TU_WHY[x.why] ? ' ' + tx(TU_WHY[x.why], { a: tuOf(x.who || '') }) : '';
  if (a.why === 'all') return tr('Os lembretes tocam em todos os telemóveis.'); if (f.why === 'me') return tr('Estás de turno: os lembretes tocam neste telemóvel.');
  if (f.quiet && m.quiet) return tr('Os lembretes ficam em silêncio neste telemóvel.');
  return f.quiet ? tr('Neste telemóvel só tocam os lembretes de medicação.') + why(m) : tr('Na dúvida, os lembretes tocam em todos os telemóveis.') + why(f);
}

// ---------- the sheet ----------
const TU_TM = { breast: 'Peito', sleep: 'Sono', tummy: 'Tempo de bruços', pump: 'Extração', bottle: 'Biberão', '?': 'Cronómetro por identificar' };
// What whoever takes over needs, from the records as they are now: [kind, label, text]. Nothing here is a sum or an average.
function tuLines(now = tuNow()) {
  const L = [], NO = tr('sem registo'), add = (k, l, v) => L.push([k, tr(l), v || NO]), past = r => r.ts <= now + TU_SKEW, lo = s => s ? s[0].toLowerCase() + s.slice(1) : s;
  const f = list('feed').find(r => !r.tm && !(r.segs && !r.end) && past(r)); let v = '';
  if (f) { const two = f.lm > 0 && f.rm > 0, s = f.s1 || (two ? '' : f.lm > 0 ? 'L' : f.rm > 0 ? 'R' : ''); v = [...describe(f), f.m === 'breast' && two && s ? tx('último lado: {a}', { a: lo(tr(sideName(s))) }) : ''].filter(Boolean).join(' · ') + ', ' + tuWhen(f.ts, now); } add('feed', 'Última refeição', v);
  const n = list('nappy').find(past); add('nappy', 'Última fralda', n ? [tr(n.w && n.d ? 'Xixi e cocó' : n.d ? 'Cocó' : n.w ? 'Xixi' : 'Fralda'), describe(n)[1]].filter(Boolean).join(' · ') + ', ' + tuWhen(n.ts, now) : '');
  const z = hjState(now); add('sleep', 'Sono', z.s === 'dorme' ? tx('a dormir desde as {a}', { a: hm(z.t) }) : z.t ? tx('acordado desde as {a}', { a: hm(z.t) }) : '');
  add('med', 'Medicamentos nas últimas 24 horas', medDoses(now - DAY, now + MIN).map(d => tx('{a} ({b}) {c}', { a: tr(d.name), b: d.dose, c: tuWhen(d.ts, now) })).join('; '));
  const t = msTemps().filter(r => r.ts >= now - DAY && past(r)).sort((a, b) => a.ts - b.ts); if (t.length) add('temp', 'Temperatura', t.map(r => dc(r.c, 1) + UM + ' °C ' + tuWhen(r.ts, now)).join('; '));
  const y = list('sym').filter(r => past(r) && (r.ts >= now - DAY || typeof saIsOpen === 'function' && saIsOpen(r, now))).sort((a, b) => a.ts - b.ts); add('sym', 'Sintomas', y.map(r => ((typeof saText === 'function' ? saText(r) : r.text) || tr('Sintoma')) + ' ' + tuWhen(r.ts, now) + (r.end ? ' (' + tr('já passou') + ')' : '')).join('; '));
  for (const x of tmList(now)) if (x.kind !== 'sleep') add(x.kind === 'breast' || x.kind === 'bottle' ? 'feed' : x.kind === '?' ? 'note' : x.kind, 'A contar', [tr(TU_TM[x.kind]), x.kind === 'breast' && lo(tr(sideName(x.side)))].filter(Boolean).join(', ') + ', ' + tx('desde as {a}', { a: hm(x.start) }) + (x.paused ? ' (' + tr('em pausa') + ')' : ''));
  return L;
}
const tuUl = L => `<ul class="handl tul">${L.map(([k, l, v]) => `<li><span class="d" style="--c:${colOf(k)}" aria-hidden="true">${ic(k)}</span><span data-t>${l ? `<b>${esc(l)}</b> ` : ''}${esc(v)}</span></li>`).join('')}</ul>`;
const tuText = note => [tr(TU_TXT) + ', ' + dmy(tuNow()) + ' ' + hm(tuNow()), '', ...tuLines().map(([, l, v]) => l + (LANG === 'fr' ? ' : ' : ': ') + v), ...(note ? ['', tr('Nota') + (LANG === 'fr' ? ' : ' : ': ') + note] : [])].map(t => unitText(t)).join('\n');
const tuF = { to: '', note: '', seg: [] }; // what is being filled in, also while the text to share is being looked at
const tuOthers = () => carers().filter(n => n !== me);
// the button in Today: when there is someone to hand over to
const tuBtn = () => !VIEWER() && me && (syncCfg || DEMO || S().shift || tuOn()) ? `<button class="btn wide tub" data-a="turno" aria-haspopup="dialog">Passar o turno</button>` : '';
function tuSheet(to) {
  const O = tuOthers(); if (to && O.includes(to)) tuF.to = to; if (!O.includes(tuF.to)) { const g = tuOn() && tuSegs().find(x => x.who !== me && O.includes(x.who)); tuF.to = g ? g.who : O.length === 1 || S().shift === me || !S().shift ? O[0] : O.includes(S().shift) ? S().shift : O[0]; }
  openSheet(`<h3>Passar o turno<button class="btn sm" data-a="close">Fechar</button></h3><div class="f"><span>Quem fica agora</span><div class="seg tuw" role="group" aria-label="Quem fica agora">${O.map(n => `<button data-a="tupa" data-v="${esc(n)}" class="${n === tuF.to ? 'on' : ''}" aria-pressed="${n === tuF.to}">${esc(n)}</button>`).join('')}</div></div>
    <div class="card tuc">${tuUl(tuLines())}</div>
    <label class="f"><span>Nota (opcional)</span><textarea id="tu-note" maxlength="500" rows="2">${esc(tuF.note)}</textarea></label>${tuOn() ? '<p class="mute">O horário continua ligado. Se quem fica não é quem está no horário, os lembretes tocam nos dois até à próxima mudança.</p>' : ''}
    <p class="mute">Os cronómetros continuam a contar.</p><div class="savebar"><button class="btn pri wide" data-a="tugo" data-t>${esc(tx('Passar o turno {a}', { a: tuTo(tuF.to) }))}</button><button class="btn wide" data-a="tutext" style="margin-top:.5rem">Partilhar como texto</button></div>`);
}
const tuKeep = () => { const n = $('#tu-note'); if (n) tuF.note = n.value.trim().slice(0, 500); };
/* Everything that leaves the phone from here (this sheet, and the one of folha.js) goes through this: all of it on the screen, as it will
   go, and only then the button that sends it. back: the action that goes back. */
let tuOut = null;
function tuShow(title, text, back, more = '') {
  tuOut = { title, text }; openSheet(`<h3>Confirma o que vai sair<button class="btn sm" data-a="${back}">Voltar</button></h3><p class="mute">Vai sair deste telemóvel o texto todo que está aqui, e mais nada. Depois de enviado, já não se pode retirar.</p><div class="card tup" id="tu-out" data-notr tabindex="0">${esc(text)}</div>
    <div class="row savebar">${navigator.share ? '<button class="btn pri" data-a="tusend">Sim, partilhar</button>' : ''}<button class="btn${navigator.share ? '' : ' pri'}" data-a="tucopy">Copiar</button></div>${more}`);
}
let tuDone = null; // the last hand-over made here, for "Anular"
function tuPass(to, note) {
  if (VIEWER() || !tuOthers().includes(to)) return null; const s = S(), on = tuOn(), n = put(ev('note', { tp: 1, pa: to, text: note || TU_TXT }), true);
  tuDone = { id: n.id, was: s.shift || '', to, on }; if (!on) setS({ shift: to, tur: { ...tuT(), e: tuNow() } }, true); return n;
}
function tuUndo(id) { const d = tuDone; if (!d || d.id !== id) return; tuDone = null; if (!d.on && !tuOn() && S().shift === d.to) setS({ shift: d.was, tur: { ...tuT(), e: tuNow() } }, true); }
// What was handed to who is on this phone and not seen yet. A newer hand-over, or a whole day, and it is no longer of now.
function tuPend() { if (VIEWER() || !me) return null; const r = tuLastPass(); return r && r.pa === me && r.by !== me && tuNow() - r.ts < DAY && LS.get('tpv', '') !== r.id ? r : null; }
// In Today, under the warnings and what is counting, together with "Enquanto estiveste fora": first the sheet, then only what it does not say.
function tuHandHtml() {
  const r = tuPend(); if (!r) return ''; const now = tuNow(), nt = tuNote(r); let more = '';
  if (handFrom) { const L = tuCalmL(periodLines(handFrom, now + MIN, x => x.by && x.by !== me && !x.tp && !(['med', 'sym', 'temp'].includes(x.k) && x.ts >= now - DAY), true)); if (L.length) more = `<p class="tuf" data-t>${esc(tr('Enquanto estiveste fora'))}, ${esc(day0(handFrom) === day0(now) ? tx('desde as {a}', { a: hm(handFrom) }) : tx('desde {a}', { a: dmy(handFrom).slice(0, 5) + ' ' + hm(handFrom) }))}</p>${tuUl(L.map(([k, t]) => [k, '', t]))}`; }
  return `<div class="card hand" id="tu-card" data-seen="tp:${esc(r.id)}"><small>${TU_TXT}</small><b data-t>${esc(tx('{a} passou-te o turno {b}', { a: tuThe(who(r.by)), b: tuWhen(r.ts, now) }))}</b>${nt ? `<p class="tun" data-notr>${esc(nt)}</p>` : ''}${tuUl(tuLines(now))}${more}
    <div class="row"><button class="btn sm pri" data-a="handok">Visto</button><button class="btn sm" data-a="tabhist">Ver histórico</button></div></div>`;
}
const tuSeen = () => { const r = tuPend(); if (r) LS.set('tpv', r.id); };

// ---------- the hours ----------
// In "Lembretes e limites", in the place of the choice by hand when there are hours
const tuHorHtml = () => `<p style="margin:0 0 .4rem"><b data-t>${esc(tuHours())}</b></p>`;
const tuHorBtns = () => VIEWER() ? '' : `<div class="row" style="margin-top:.6rem;flex-wrap:wrap"><button class="btn sm" data-a="tuhor" aria-haspopup="dialog">Horário do turno</button><button class="btn sm" data-a="turno" aria-haspopup="dialog">Passar o turno</button></div>`;
function tuHorSheet(keep) {
  if (!keep) { tuF.seg = tuSegs().map(g => [tuHM(g.m), g.who]); if (!tuF.seg.length) tuF.seg = [['20:00', ''], ['03:00', '']]; }
  openSheet(`<h3>Horário do turno<button class="btn sm" data-a="close">Fechar</button></h3><p class="mute">Os lembretes tocam no telemóvel de quem está de turno. Em qualquer dúvida tocam em todos.</p>
    ${tuF.seg.map(([t, w], i) => `<div class="card tuh" role="group" aria-label="${esc(tx('Turno {n}', { n: i + 1 }))}"><div class="tuh1"><label class="f"><span>A partir das</span><input type="time" data-tuh="${i}" value="${esc(t)}"></label>${tuF.seg.length > 2 ? `<button class="btn sm" data-a="tuhdel" data-v="${i}">Tirar</button>` : ''}</div><div class="seg tuw" role="group" aria-label="Quem fica">${carers().map(n => `<button data-a="tuhwho" data-i="${i}" data-v="${esc(n)}" class="${n === w ? 'on' : ''}" aria-pressed="${n === w}">${esc(n)}</button>`).join('')}</div></div>`).join('')}
    ${tuF.seg.length < 6 ? '<button class="btn wide" data-a="tuhadd">+ Juntar outra mudança</button>' : ''}<div class="savebar"><button class="btn pri wide" data-a="tuhsave">Guardar o horário</button>${tuOn() ? '<button class="btn wide" data-a="tuhoff" style="margin-top:.5rem">Desligar o horário</button>' : ''}</div>`);
}
const tuHorRead = () => { for (const e of document.querySelectorAll('#sheet [data-tuh]')) tuF.seg[+e.dataset.tuh][0] = e.value; };
const tuHorDraw = f => { tuHorRead(); f(); const y = $('#sheet').scrollTop; tuHorSheet(true); $('#sheet').scrollTop = y; };
// L: [["20:00", "Mãe"], ...]. With hours, settings.shift is empty: a phone with an older version rings for everybody. L empty: off.
function tuHorSet(L) { const t = {}; for (const k in tuT()) if (!TU_H.test(k)) t[k] = tuT()[k]; for (const [h, w] of L) t['h' + h.replace(':', '')] = w; t.e = tuNow(); setS({ tur: t, shift: '' }, true); }

Object.assign(EXTRA_ACTIONS, {
  turno(d) { if (VIEWER()) return; if (!me) return A.who(); tuF.note = ''; tuF.to = ''; tuSheet(d && d.v); },
  tuback() { tuSheet(tuF.to); },
  tupa(d) { tuKeep(); tuF.to = d.v; for (const b of document.querySelectorAll('#sheet [data-a="tupa"]')) { const on = b.dataset.v === d.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } const g = $('#sheet [data-a="tugo"]'); if (g) g.textContent = tx('Passar o turno {a}', { a: tuTo(d.v) }); },
  tugo() { tuKeep(); const to = tuF.to, n = tuPass(to, tuF.note); if (!n) return; tuF.note = ''; document.body.classList.remove('open'); haptic(); scheduleNativeSoon(); render(true); toast(tx('Turno passado {a}', { a: tuTo(to) }), n.id, true); },
  tutext() { tuKeep(); tuShow(tr(TU_TXT), tuText(tuF.note), 'tuback'); },
  tusend() { if (tuOut && navigator.share) navigator.share(tuOut).catch(() => { }); },
  tucopy() { if (tuOut) copy(tuOut.text); },
  tuhor() { if (!VIEWER()) tuHorSheet(); },
  tuhwho(d) { tuHorDraw(() => { tuF.seg[+d.i][1] = d.v; }); const b = document.querySelector(`#sheet [data-a="tuhwho"][data-i="${+d.i}"].on`); if (b) b.focus({ preventScroll: true }); },
  tuhadd() { tuHorDraw(() => { tuF.seg.push(['', '']); }); const e = [...document.querySelectorAll('#sheet [data-tuh]')].pop(); if (e) e.focus(); },
  tuhdel(d) { tuHorDraw(() => { tuF.seg.splice(+d.v, 1); }); },
  tuhsave() {
    tuHorRead(); const L = tuF.seg, el = i => $(`#sheet [data-tuh="${i}"]`); for (let i = 0; i < L.length; i++) { if (!/^\d\d:\d\d$/.test(L[i][0])) return badField(el(i), 'Falta a hora'); if (!carers().includes(L[i][1])) return badField(el(i), 'Escolhe quem fica'); if (L.findIndex(x => x[0] === L[i][0]) < i) return badField(el(i), 'Há duas mudanças à mesma hora'); }
    if (new Set(L.map(x => x[1])).size < 2) return badField(el(L.length - 1), 'Escolhe pelo menos duas pessoas diferentes'); tuHorSet(L); document.body.classList.remove('open'); haptic(); scheduleNativeSoon(); render(true); toast('Horário do turno guardado');
  },
  tuhoff() { tuHorSet([]); document.body.classList.remove('open'); haptic(); scheduleNativeSoon(); render(true); toast('Horário desligado: os lembretes tocam em todos'); },
  handok() { tuSeen(); handFrom = 0; render(true); }
});

// ---------- calm mode ----------
const tuCalm = () => LS.get('calm', false) === true;
// "Enquanto estiveste fora" in calm mode: what was given, measured or written stays; the counts of feeds, sleep and nappies do not. now: with how each one is now in their place
const tuCalmL = (L, now) => !tuCalm() ? L : [...(now ? tuLines().filter(([k, , v]) => ['feed', 'nappy', 'sleep'].includes(k) && L.some(x => x[0] === k)).slice(0, 3).map(([k, l, v]) => [k, l + ': ' + v]) : []), ...L.filter(x => ['med', 'temp', 'sym', 'note'].includes(x[0]))];
/* A choice of this phone (LS "calm"), of Today, Diary, charts, growth and answers alike: no averages, comparisons, percentiles or
   counts. It is not one more home screen: "Completo", "Simples" and the one for the small hours choose what is on the screen, and
   this only takes the numbers out of whichever is on. What is asked for by hand (summary, PDF, a question about an average) keeps them. */
const tuOffHtml = () => `<label class="tog calb" style="margin-bottom:.6rem"><span>Modo calmo<br><small>Esconde médias, comparações, percentis e contagens. Ficam os botões, o último registo e há quanto tempo foi. Funciona com o ecrã completo, com o simples e com o de madrugada. Só neste telemóvel.</small></span><input type="checkbox" role="switch" data-lc="calm" ${tuCalm() ? 'checked' : ''}></label>`;
const tuPhoneHtml = () => tuOffHtml() + '<button class="btn wide" data-a="acomp" aria-haspopup="dialog" style="margin-bottom:.9rem">O que quero acompanhar</button>';
const tuCalmCard = t => `<div class="card cal"><b>Modo calmo ligado</b><p>${t}</p><button class="btn sm" data-a="calmo" data-v="0">Desligar o modo calmo</button></div>`;
// Growth in calm mode: the newest measurement and its day, as it was written; the list of all of them is under it as always.
function tuGrow(key) { const l = growthLast(key); return `<div class="card cal" data-t><b>${esc(tr({ kg: 'Quanto pesa?', cm: 'Quanto mede?', hc: 'Que tamanho tem a cabeça?' }[key]))}</b><p>${esc(l ? dc(l.v) + UM + (key === 'kg' ? ' kg' : ' cm') + ' · ' + dmy(l.ts) : tr('Ainda sem medições. Junta a primeira no botão abaixo.'))}</p><p class="mute">${esc(tr('As curvas e os percentis estão escondidos pelo modo calmo.'))}</p><button class="btn sm" data-a="calmo" data-v="0">${esc(tr('Desligar o modo calmo'))}</button></div>`; }
// The suggestions: what is there for safety always stays; of the others, only the ones that are not an average, a comparison or a count.
const TU_TIPS = /^(appt|stash|stage$|solidsOn$|nodob$|med)/;
const tuTips = L => !tuCalm() ? L : L.filter(i => i.lvl === 'watch' || TU_TIPS.test(i.id)).map(i => /^med/.test(i.id) && i.lvl !== 'watch' ? { ...i, t: i.t.replace(/: registada em .*$/, tr(': há dias sem registo')) } : i);

/* "O que quero acompanhar": the cards of Today this person does not want to see (LS "see", on this phone only). Nothing is deleted
   and nothing changes for the others; what is hidden is still logged by voice and in "Mais registos". Medicines, warnings and what
   is counting are not in the list, so they cannot be hidden. */
const TU_SEE = [['sleep', 'Sono'], ['feed', 'Refeição'], ['nappy', 'Fralda'], ['temp', 'Temperatura'], ['next', 'Próxima refeição'], ['nums', 'Números do dia'], ['list', 'Registos de hoje']];
const tuHid = () => { const h = LS.get('see', []); return Array.isArray(h) ? h.filter(k => TU_SEE.some(x => x[0] === k)) : []; }, tuSee = k => !tuHid().includes(k);
const tuMoreRows = row => TU_SEE.slice(0, 4).filter(([k]) => !tuSee(k) || k === 'sleep' && !hjArcOn() && !hjSleepOn(Date.now())).map(([k, l]) => row('q', k, k, l)).join('');
Object.assign(EXTRA_ACTIONS, {
  calmo(d) { const v = d && d.v != null ? String(d.v) === '1' : !tuCalm(); LS.set('calm', v); render(true); toast(v ? 'Modo calmo ligado' : 'Modo calmo desligado'); },
  acomp() { openSheet(`<h3>O que quero acompanhar<button class="btn sm" data-a="close">Fechar</button></h3><p class="mute">Escolhe o que aparece no ecrã Hoje deste telemóvel. Esconder não apaga nada, nem muda o que os outros veem.</p><div class="card">${TU_SEE.map(([k, l]) => `<label class="tog"><span>${l}</span><input type="checkbox" role="switch" data-lsee="${k}" ${tuSee(k) ? 'checked' : ''}></label>`).join('')}</div><p class="mute">A medicação, os avisos e o que está a contar aparecem sempre.</p><p class="mute">O que esconderes continua em «Mais registos» e por voz.</p>`); }
});
VIEW_OK.add('calmo');
document.addEventListener('change', e => {
  const d = e.target && e.target.dataset || {}, k = d.lsee; if (d.lc === 'calm' && VIEWER()) { LS.set('calm', e.target.checked); return render(true); } // (app.js takes no choice from who only sees)
  if (!k) return; const h = new Set(tuHid()); if (e.target.checked) h.delete(k); else h.add(k); LS.set('see', [...h]); render(true);
});
