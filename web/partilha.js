'use strict';
// ---------- sharing: what the other phones have confirmed, and coming in with an invite (108) ----------
// (contract: docs/108-CONTRATO.md)
const PA_V = 108; // app.js asks for it: with a page of this version and an older file, the app puts itself together again

// ---------- what the system draws over the page (T-108a) ----------
// Android 15 or later draws the app under the bars of the system, and the WebView tells the page only the margin at the top.
// The app from 108 on says all four (MainActivity: window.__margens and the event "margens"). An app installed before does
// not: when the page fills the whole screen and nobody says what is at the bottom, there is room for the largest bar, the one
// with three buttons. Browser, iPhone and installed page: env() in app.css is enough, and nothing is guessed.
const MG_BAR = 48, MG_PILL = 24, mgApp = () => !!(window.androidBridge || window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); // (app.js, with NATIVE, comes after this file)
function mgGuess() {
  const z = { t: 0, r: 0, b: 0, l: 0 }; if (!mgApp() || !/Android/.test(navigator.userAgent)) return z;
  if (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--env-b')) > 0) return z;
  if (Math.abs(screen.height - innerHeight) > 2 || Math.abs(screen.width - innerWidth) > 2) return z; // the bars are outside the page, or the keyboard is open
  return innerWidth > innerHeight ? { t: 0, r: MG_BAR, b: MG_PILL, l: MG_BAR } : { ...z, b: MG_BAR }; // on its side: three buttons go to one of the sides, the gesture bar stays below
}
function mgSet() {
  const n = window.__margens, m = n && typeof n === 'object' ? n : mgGuess(), e = document.documentElement;
  for (const k of ['t', 'r', 'b', 'l']) { const v = +m[k]; e.style.setProperty('--mg-' + k, (v > 0 && v < 200 ? v : 0) + 'px'); }
}
addEventListener('margens', mgSet); addEventListener('resize', mgSet);

// ---------- what the other phones have received (T-108b) ----------
// Each phone keeps one record on the server, encrypted like the others and written only by it: rc-<phone>. It is kept
// in recs as a record already deleted: no screen, list or count of 104 to 108 shows it. It stays out of what is exported, and
// a copy never brings one in. Its u is a small number that only goes up (1, 2, 3), not the hour: with the hour, 104 to 107
// would offer it in «Apagados recentemente», and «Repor» made an empty question of it. For the same reason it never goes
// through put(). A phone alone in the family writes none: only from 2 minutes after a record of another phone came, or at once when that phone sent an rc- (s.o).
//   em: up to what hour, by its own clock, it has sent everything. Goes after the records, and only when all of them are there.
//   rc: { <other phone>: the em it had when everything before it was already kept here }
// Nobody compares the clocks of two phones: em comes back as it went, and only the phone that wrote it reads it as an hour.
// s.E: the em already sent, each one [em, hour, the oldest change that went after the one before]. What went late (an old
// copy, a clock put back) pulls the hour told to the person back, until the other phone confirms again.
const PA_EVERY = 10 * 6e4, PA_WAIT = 2 * 6e4, paOn = s => !!s.o && Math.abs(Date.now() - s.o) >= PA_WAIT, PA_GONE = 30, paIs = id => /^rc-/.test(id);
const paNewId = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(36).padStart(2, '0')).join('');
function paS(cfg = syncCfg) {
  const s = LS.get('pa', null); if (s && s.f === cfg.fam && Array.isArray(s.E)) return s;
  return { f: cfg.fam, d: paNewId(), u: 0, w: 0, n: '', E: [], lo: 0, np: 0, full: 0, o: 0, q: 0, t: {}, a: {}, bad: [], old: {}, may: {}, hide: {}, as: [] };
}
const paKeep = s => LS.set('pa', s, true);
const paMin = (a, b) => !a ? b : !b ? a : Math.min(a, b);
// everything is read again once: what a version before could not read, or lost, would be confirmed as received
const paFirst = cfg => !DEMO && !VIEWER() && !!cfg.wk && !paS(cfg).full;
// what is here and not on the server yet
function paPend() { const o = [], C = {}; for (const r of recs.values()) if (r.u > 0 && !paIs(r.id)) { const b = bucketOf(r); if ((C[b] || (C[b] = cSent(b)))[r.id] !== r.u) o.push(r); } return o; }
// (clean, in app.js) of one that came: an hour is a number, and a list of hours has only numbers
function paClean(r) {
  const n = v => typeof v === 'number' && isFinite(v) && v > 0; if ('em' in r && !n(r.em)) delete r.em;
  if ('rc' in r) { if (isObj(r.rc)) r.rc = Object.fromEntries(Object.entries(r.rc).filter(([k, v]) => n(v)).slice(0, 40)); else delete r.rc; }
}
const paOut = L => L.filter(r => !r || !paIs(r.id)); // what goes in an export
// those of a family left before do not go into this one
function paSweep(cfg) { if (DEMO) return; let n = 0; for (const r of [...recs.values()]) if (paIs(r.id) && r.fm && r.fm !== cfg.fam.slice(0, 8)) { recs.delete(r.id); n++; } if (n) persist('core'); }
// the server has it: it stays here as it is there
function paSent(cfg, r) {
  const s = paS(cfg); if (s.u === r.u && s.q) { s.q = 0; paKeep(s); } const l = recs.get(r.id), c = clean({ ...r }); if (l && l.u >= r.u || !c) return;
  recs.set(c.id, c); if (persist('core')) { const m = cSent('core'); m[c.id] = c.u; LS.set('cs:core', m); }
}
// one page came and is kept on this phone. P: { rc: the confirmations, bad: ids that could not be read, ok: ids that could, fresh: new records of others, low, o: something of another phone }
function paPage(cfg, P) {
  if (DEMO || VIEWER() || !cfg.wk) return; const s = paS(cfg), now = Date.now(), was = JSON.stringify(s); if (P.o && !s.o) s.o = now;
  for (const r of P.rc) {
    if (!r || typeof r !== 'object' || r.fm !== cfg.fam.slice(0, 8) || !(r.u > 0)) continue; const d = String(r.id).slice(3); if (!/^[a-z0-9]{8,24}$/.test(d)) continue;
    if (d === s.d) { // this phone's own, back from the server. Not the last one written here: another phone has the same mark (moved to a new phone with all its data), and one of the two takes another
      if (r.u > s.u || r.u === s.u && r.n !== s.n) Object.assign(s, { d: paNewId(), u: 0, w: 0, n: '', E: [], lo: 0, np: 0, a: {} }); continue; }
    if (s.t[d] && s.t[d].u >= r.u) continue;
    const rc = {}; if (isObj(r.rc)) for (const k of Object.keys(r.rc).slice(0, 40)) if (r.rc[k] > 0) rc[k] = +r.rc[k];
    s.o = s.o || now - PA_WAIT; s.t[d] = { u: r.u, by: typeof r.by === 'string' ? r.by.slice(0, 20) : '', em: r.em > 0 ? +r.em : 0, rc, as: (Array.isArray(r.as) ? r.as : []).filter(x => typeof x === 'string').slice(0, 8), at: now };
  }
  const T = Object.keys(s.t); if (T.length > 20) for (const d of T.sort((a, b) => s.t[b].at - s.t[a].at).slice(20)) { delete s.t[d]; delete s.a[d]; }
  const bad = new Set(s.bad); for (const i of P.ok) bad.delete(i); for (const i of P.bad) bad.add(i); s.bad = [...bad].slice(0, 50);
  if (P.low) s.lo = paMin(s.lo, P.low);
  // Someone's records keep coming, and no phone of this version ever showed up in that name. One from 108 on that has seen
  // this phone's rc- sends its own together with its next records (paHello): the first ones may have crossed with it on the
  // way, or gone in the 2 minutes it waits. Those of six separate times, over ten minutes, did not. So that one is older.
  const known = n => Object.values(s.t).some(t => t.by === n || t.as.includes(n));
  for (const r of P.fresh) if (r.by && r.by !== me && !s.as.includes(r.by) && !r.x && Math.abs(now - r.u) < 36e5 && Math.abs(now - (parseInt(String(r.id).slice(0, 9), 36) || 0)) < 36e5 && carers().includes(r.by) && !known(r.by) && s.u && !s.q) { const c = s.may[r.by] = s.may[r.by] || { t: now, n: 0, at: 0 }; if (Math.abs(now - c.at) >= 6e4) { c.n++; c.at = now; } if (c.n >= 6 && Math.abs(now - c.t) >= PA_EVERY) s.old[r.by] = now; }
  for (const n of Object.keys(s.may)) if (known(n)) delete s.may[n];
  for (const n of Object.keys(s.old)) if (known(n) || Math.abs(now - s.old[n]) > 14 * DAY) delete s.old[n];
  if (JSON.stringify(s) !== was) paKeep(s);
}
const paFull = cfg => { if (paFirst(cfg)) { const s = paS(cfg); s.full = 1; paKeep(s); } };
async function paRow(s, cfg) {
  s.u++; s.v = APP_VER; s.n = paNewId().slice(0, 8); const rc = {}; for (const d in s.a) rc[d] = s.a[d]; const e = s.E[s.E.length - 1];
  const r = { id: 'rc-' + s.d, k: 'q', x: 1, u: s.u, by: me || '', ...(e ? { em: e[0] } : {}), rc, as: s.as, fm: cfg.fam.slice(0, 8), n: s.n, v: APP_VER }; s.q = 1; // until the server answers
  return { r, row: { id: r.id, u: r.u, d: await cloudEnc(r, cfg) } };
}
// before these records go: what is about to be sent is noted first (a phone that dies in between tells less, never more).
// Returns the rc- to send in the same request, when this phone has not shown up yet, or not in one of these names
async function paHello(part, cfg) {
  if (DEMO || VIEWER()) return null; const s = paS(cfg); if (s.u && s.v !== APP_VER) s.q = 1; /* updated: the others are told (lembretes.js) */ const N = [...new Set(part.map(r => r.by).filter(n => typeof n === 'string' && n && n.length <= 20))].filter(n => !s.as.includes(n)), first = !s.u || s.q;
  for (const r of part) s.lo = paMin(s.lo, r.u); s.np = 1; let row = null;
  if (paOn(s) && (first || N.length && s.as.length < 8)) { s.as = [...s.as, ...N].slice(0, 8); row = await paRow(s, cfg); }
  return paKeep(s) ? row : null;
}
// The end of a sync that went well. sent: Map id -> u of what went now; since: how far it was read; t0: when it started.
// Only when there is something new to say, at most once in 10 minutes. A confirmation that comes never makes another one go:
// em changes only with records of this phone, and rc only with the em of another.
async function paTell(cfg, sent, since, t0, stay) {
  if (DEMO || VIEWER() || !cfg.wk || !me || unsaved.size) return;
  let s = paS(cfg); if (s.u && s.v !== APP_VER) { s.q = 1; paKeep(s); } const now = Date.now(); if (s.w && Math.abs(now - s.w) < PA_EVERY) return;
  const news = s => s.full && !s.bad.length ? Object.keys(s.t).filter(d => s.t[d].em && s.a[d] !== s.t[d].em) : [];
  if (!paOn(s)) return; let tell = !s.E.length || !!s.np && Object.keys(s.t).length > 0; if (!tell && !s.q && !news(s).length) return;
  const big = new Set(LS.get('recBig', [])); if (tell && paPend().some(r => r.u <= t0 && !big.has(r.id))) tell = false; // (what is too large never goes: paUntil stops before it)
  if (tell && sent.size) for (let i = 0; i < 20 && tell; i++) { // was any of it left behind, because another phone changed the same record first? It is joined and sent in the next one
    const rows = stay(await cloudRpc('rec_pull', { p_fam: cfg.fam, p_since: since })) || []; for (const x of rows) { since = Math.max(since, x.seq); if (x.u > sent.get(x.id)) tell = false; } if (rows.length < 500) break; if (i === 19) tell = false; }
  s = paS(cfg); const A = news(s); if (!tell && !s.q && !A.length) return; if (!s.as.includes(me) && s.as.length < 8) s.as.push(me);
  if (tell) {
    const last = s.E[s.E.length - 1]; s.E.push([Math.max(t0, last ? last[0] + 1 : 0), t0, s.lo]); s.lo = 0; s.np = 0;
    const used = new Set(Object.values(s.t).map(t => t.rc[s.d])); while (s.E.length > 40) { const i = s.E.slice(0, -1).findIndex(e => !used.has(e[0])); if (i < 0) break; s.E[i + 1][2] = paMin(s.E[i + 1][2], s.E[i][2]); s.E.splice(i, 1); }
  }
  for (const d of A) s.a[d] = s.t[d].em; s.w = now; const hi = await paRow(s, cfg);
  if (!paKeep(s)) return; // (no room to note it: nothing is told)
  let e0 = null; try { stay(await cloudRpc('rec_push', { p_fam: cfg.fam, p_wkey: cfg.wk, p_rows: [hi.row] })); } catch (e) { e0 = e; }
  if (syncCfg !== cfg) throw e0 || new Error('left'); const z = paS(cfg); if (z.u === s.u) { if (e0) { z.w = 0; paKeep(z); } } if (e0) throw e0; paSent(cfg, hi.r);
}
// up to what hour of this phone does that one have everything? 0: not known
function paUntil(s, t, pend) {
  const i = s.E.findIndex(e => e[0] === t.rc[s.d]); if (i < 0) return 0; let h = Math.min(s.E[i][1], Date.now());
  const cut = u => { if (u > 0) h = Math.min(h, u - 1); }; for (const e of s.E.slice(i + 1)) cut(e[2]); cut(s.lo); for (const r of pend) cut(r.u);
  return h;
}
const paPhone = n => n === 'Mãe' ? tr('Telemóvel da Mãe') : n === 'Pai' ? tr('Telemóvel do Pai') : n && who(n) === n ? tx('Telemóvel de {a}', { a: n }) : tr('Outro telemóvel');
const paAt = h => day0(h) === day0(Date.now()) ? tx('Recebeu tudo até às {a}.', { a: hm(h) }) : tx('Recebeu tudo até {a} às {b}.', { a: dmy(h).slice(0, 5), b: hm(h) });
function paHtml() {
  if (!syncCfg || !syncCfg.cloud || !syncCfg.wk || VIEWER() || DEMO) return '';
  const s = paS(), big = new Set(LS.get('recBig', [])), pend = paPend(), go = pend.filter(r => !big.has(r.id)), n = go.filter(r => r.id !== 'settings').length, off = !navigator.onLine, now = Date.now();
  const li = (c, t, L, more) => `<li><span class="d ${c}" aria-hidden="true"></span><div class="b" data-t><div class="t">${t}</div>${L.filter(Boolean).map(x => `<div class="s">${esc(x)}</div>`).join('')}</div>${more || ''}</li>`;
  let h = li(go.length || s.bad.length ? 'no' : off ? '' : 'ok', esc(tr('Este telemóvel')), [off ? tr('Sem internet.') : '', !go.length ? tr('Não há nada por enviar.') : (!n ? tr('Mudanças nas definições por enviar.') : tx(n === 1 ? '1 registo por enviar.' : '{a} registos por enviar.', { a: n })) + ' ' + tr('Fica tudo guardado aqui e segue sozinho.'), s.bad.length ? tr('Chegaram registos que este telemóvel não conseguiu ler. Enquanto for assim, não confirma nada aos outros.') : '']);
  const L = Object.entries(s.t).filter(([d, t]) => !(s.hide[d] >= t.u) && now - t.at < PA_GONE * DAY).sort((a, b) => b[1].at - a[1].at), nm = {}; for (const [, t] of L) nm[t.by] = (nm[t.by] || 0) + 1; const no = {};
  for (const [d, t] of L) {
    const H = paUntil(s, t, pend), days = Math.floor((now - t.at) / DAY), two = nm[t.by] > 1, k = no[t.by] = (no[t.by] || 0) + 1, same = H && t.rc[s.d] === s.E[s.E.length - 1][0] && !s.np && !pend.length;
    h += li(H ? 'ok' : '', esc(paPhone(t.by)) + (two ? ` <span data-notr>(${k})</span>` : ''), [H ? paAt(H) : tr('Ainda não confirmado.'), same && now - H > PA_EVERY ? tr('Desde então nada mudou aqui.') : '', two || days > 1 ? tx('Última notícia: {a}', { a: dmy(t.at).slice(0, 5) + ' ' + hm(t.at) }) : ''], days > 1 || two ? `<button class="btn sm" data-a="pahide" data-v="${esc(d)}" aria-label="${esc(tr('Já não se usa') + ': ' + paPhone(t.by) + (two ? ' ' + k : ''))}">${esc(tr('Já não se usa'))}</button>` : '');
  }
  for (const n of Object.keys(s.old)) h += li('no', esc(paPhone(n)), [tr('Versão antiga da app: não envia confirmação.'), tr('Atualiza a app nesse telemóvel.')]);
  if (!L.length && !Object.keys(s.old).length) h += li('', esc(tr('Os outros telemóveis')), [tr('Ainda não confirmado.')]);
  return `<h4 style="margin:var(--s4) 0 0">${tr('Estado da partilha')}</h4><ul class="list pa-l" id="pa-st">${h}</ul><small class="mute" style="display:block;margin:var(--s2) 0 var(--s3)">${tr('Conta só o que saiu deste telemóvel. A confirmação vai cifrada, com a hora e quem recebeu, e pode demorar uns 10 minutos com a app aberta. Quem só vê não confirma.')}</small>`;
}
const paSeeHtml = () => syncCfg && syncCfg.cloud ? `<p class="mute" id="pa-see">${tr('Este telemóvel só vê: não envia nada, nem confirma aos outros o que recebeu.')}</p>` : '';

// ---------- coming in with an invite (T-108c) ----------
// What was pasted: the code alone, inside a message, in the link of the QR, or cut in lines by the app it came from
function paCode(t) {
  const s = String(t || '').replace(/[\u200b-\u200d\u2060\ufeff]/g, '').trim(), good = c => { c = c.replace(/^a([fv])2\./i, (m, k) => 'A' + k.toUpperCase() + '2.'); return cloudParse(c) && !(/^AF2/.test(c) && c.length !== 47) ? c : ''; };
  const m = /(?:^|[^\w.-])(AF2\.[\w-]{43}|AV2\.[0-9a-f]{40}\.[\w-]{43})(?![\w-])/i.exec(s);
  return good(s) || m && good(m[1]) || good(s.replace(/\s+/g, ''));
}
// why it is not an invite, and what to do: [title, what to do]
function paWhy(t) {
  t = String(t || '').trim(); if (!t) return ['Falta o código', 'Cola aqui o código que te enviaram, ou lê o QR.'];
  if (/(?:^|[^\w])A[FV]1\./i.test(t)) return ['Esse código é antigo', GH_GONE];
  if (/A[FV]2/i.test(t)) return ['O código não está inteiro', 'Volta ao convite, toca em «Copiar código» e cola-o outra vez. O que está no campo não se perdeu.'];
  return ['Isto não é um convite desta app', 'O convite começa por AF2 ou AV2. Pede-o a quem te convidou: na app, em Mais › Família e partilha.'];
}
function paSay(el, why) {
  if (!el) return; const box = el.closest('label') || el, old = box.parentNode.querySelector('#sy-why'); if (old) old.remove(); el.toggleAttribute('aria-invalid', !!why); if (!why) return;
  const d = document.createElement('div'); d.className = 'alert amber'; d.id = 'sy-why'; d.setAttribute('role', 'alert'); d.innerHTML = `<b>${esc(tr(why[0]))}</b>${esc(tr(why[1]))}`; box.after(d); d.scrollIntoView({ block: 'nearest' });
}
let invDraft = '', invView = false; // what was typed, in memory only (it opens the family): it is there again after a failure
const paStart = () => recs.get('settings') ? A.who() : welcome();
function paInv(why) {
  invView = false; openSheet(`<h3 id="inv">${tr('Tenho um convite')}<button class="btn sm" data-a="close">${tr('Voltar')}</button></h3>
    <p>${tr('No outro telemóvel, abre Mais › Família e partilha › Convidar para registar. Aparece um QR e um código: serve qualquer um.')}</p>
    <button class="btn pri wide" data-a="qrread">${tr('Ler o QR do outro telemóvel')}</button>
    <label class="f" style="margin-top:var(--s5)"><span>${tr('Ou cola o código')}</span><input type="text" id="sy-code" placeholder="AF2…" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(invDraft)}"></label>
    <button class="btn wide" data-a="usecode">${tr('Continuar')}</button>
    <small class="mute" style="display:block;margin-top:var(--s3)">${tr('Nada é enviado nem criado antes da confirmação, no ecrã seguinte.')}</small>`);
  if (why) paSay($('#sheet #sy-code'), why);
}
// closing a sheet while nobody was chosen yet: back one step, never a sheet that does not close
function paBack() {
  if ($('#sheet #wel') || $('#sheet [data-a="setme"]') || $('#sheet [data-a="svskip"]')) return;
  if ($('#sheet #inv') || $('#sheet #view-code')) return paStart();
  if (invView) return A.viewer(); invDraft || $('#sheet #qr-v') ? paInv() : paStart();
}
// the button of the field with a code, in the sheet above or in Mais › Família e partilha
async function paUse() {
  const E = document.body.classList.contains('open') && $('#sheet #sy-code') ? [$('#sheet #sy-code')] : [...document.querySelectorAll('#sy-code')].filter(x => !x.closest('#sheet')), el = E.find(x => x.value.trim()) || E[0]; if (!el) return;
  invDraft = el.value.trim(); invView = false; const code = paCode(invDraft); paSay(el, null);
  if (!code) { const w = paWhy(invDraft); paSay(el, w); return toast(w[1] === GH_GONE ? GH_GONE : 'Esse código não é válido'); }
  if (/^AV2\./.test(code) && cloudOn()) { joinSheet(code); return; } // only to see: asks first, as the link does
  if (me) return cloudJoin(code);
  if (!navigator.onLine) return paSay(el, ['Sem internet', 'O código fica no campo. Liga a internet e toca em «Continuar».']);
  joinSheet(code);
}
// Joining for the first time on this phone: whoever was chosen counts only once it is in. Otherwise the app would open empty,
// in that name and with no family, and what was logged there would never reach the others.
async function paTry(code, view, onJoin, name) {
  await cloudJoin(code, view, onJoin); if (!name || syncCfg) return;
  me = ''; LS.set('me', ''); invDraft = code; if (joinAgain) joinAgain.me = name; render(true);
}
// already in the family and nobody chosen: who joined may not be Pai nor Mãe. A new name only once the family's own
// profile is here: written before, it would go over it.
const paNameHtml = () => !me && syncCfg && syncCfg.cloud && !VIEWER() ? `<div id="pa-who">${!recs.get('settings') || !LS.get('cfull', 0) ? `<p class="mute" role="status">${tr('Já estás na família. As outras pessoas dela aparecem aqui quando os registos chegarem.')}</p>` : carers().length < 6 ? `<label class="f" style="margin-top:var(--s4)"><span>${tr('Outra pessoa: escreve o nome')}</span><input type="text" id="pa-name" maxlength="20" autocomplete="off" placeholder="${esc(tr('Avó, Ama'))}"></label><button class="btn wide" data-a="paname">${tr('Usar este nome')}</button>` : ''}</div>` : '';
const paNamed = () => { const b = $('#sheet #pa-who'), i = $('#sheet #pa-name'); if (!b || me || i || !document.body.classList.contains('open')) return; A.who(); };
Object.assign(EXTRA_ACTIONS, {
  paconv() { paInv(); },
  pahide(d) { if (!syncCfg) return; const s = paS(); if (!s.t[d.v]) return; s.hide[d.v] = s.t[d.v].u; paKeep(s); render(true); toast('Tirado da lista. Volta a aparecer se esse telemóvel der notícias.'); },
  paname() {
    const i = $('#sheet #pa-name'); if (!i || me || VIEWER()) return; const n = i.value.trim().replace(/[,;]/g, ' ').replace(/\s+/g, ' ').slice(0, 20); if (!n) return badField(i, 'Escreve um nome');
    if (['Visita', 'Outro'].includes(n)) return toast('Escolhe outro nome'); const c = carers().find(x => x.toLowerCase() === n.toLowerCase());
    if (!c) { if (carers().length >= 6) return A.who(); setS({ carers: [...(S().carers || []), n] }, true); } A.setme({ v: c || n });
  }
});
mgSet();
