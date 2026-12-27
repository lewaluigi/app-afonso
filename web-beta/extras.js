'use strict';
/* Extras: milk stash with use-by dates, hand-over summary, sync warning, voice logging,
   PDF report, reminders while the Android app is closed, and one-tap actions for shortcuts/widget. */

// ---------- milk stash: one "bag" per stored portion ----------
const STASH_LOC = { fridge: 'frigorífico', freezer: 'congelador', thawed: 'descongelado' };
const bagLoc = b => STASH_LOC[b.loc] ? b.loc : 'fridge';
function bags() { return [...list('pump').filter(p => p.stash && p.ml > 0), ...list('stash').filter(s => s.ml > 0)].filter(b => !b.used).sort((a, b) => bagEnd(a) - bagEnd(b)); }
// CDC reference: 4 days in the fridge, 6 months in the freezer (best quality), 24 hours once thawed.
function bagEnd(b) { const l = bagLoc(b); return l === 'freezer' ? b.ts + 183 * DAY : l === 'thawed' ? (b.locTs || b.ts) + DAY : b.ts + 4 * DAY; }
const left = ms => ms >= 2 * DAY ? Math.floor(ms / DAY) + ' dias' : dur(ms);
function bagState(b) { const ms = bagEnd(b) - Date.now(), l = bagLoc(b); return ms <= 0 ? 'exp' : ms < (l === 'freezer' ? 14 * DAY : l === 'thawed' ? 6 * H : DAY) ? 'soon' : 'ok'; }
function vStash() {
  const bs = bags(), tot = l => dc(r1(sum(bs.filter(b => bagLoc(b) === l), 'ml')));
  let h = typeof tuCalm === 'function' && tuCalm() ? '' : `<div class="card count" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div><b>${tot('fridge')}${UM} ml</b><span>frigorífico</span></div><div><b>${tot('freezer')}${UM} ml</b><span>congelador</span></div><div><b>${tot('thawed')}${UM} ml</b><span>descongelado</span></div></div>`;
  h += `<div class="row" style="margin-bottom:.75rem"><button class="btn sm pri" data-a="new" data-v="stash">+ Juntar leite</button><button class="btn sm" data-a="q" data-v="pump">+ Extração</button><button class="btn sm" data-a="kb" data-v="conservar">Prazos de conservação</button></div>`;
  h += `<div class="card">${bs.length ? `<ul class="tl">${bs.map(b => { const st = bagState(b), ms = bagEnd(b) - Date.now(); return `<li data-a="bag" data-id="${esc(b.id)}" tabindex="0" role="button"><span class="d" style="--c:var(--pump)">${ic('pump')}</span><span class="b"><b>${esc(dc(b.ml))}${UM} ml · ${STASH_LOC[bagLoc(b)]}</b><span>Extraído a ${dmy(b.ts)} ${hm(b.ts)}</span></span><span class="badge ${st}">${st === 'exp' ? 'Fora do prazo' : 'Usar em ' + left(ms)}</span></li>`; }).join('')}</ul>` : '<div class="empty">A reserva está vazia. Regista uma extração com "Juntar à reserva de leite", ou toca em "Juntar leite".</div>'}</div>
    <p class="mute intro">A lista começa pelo leite a usar primeiro. Prazos de referência do CDC: 4 dias no frigorífico, 6 meses no congelador e 24 horas depois de descongelado.</p>`;
  return h;
}

// ---------- hand-over: what the other parent logged while this phone was away ----------
let handFrom = 0, handTo = 0, lastSeen = 0;
function seenTick() { lastSeen = Date.now(); LS.set('seen', lastSeen); }
function checkAway() { const prev = lastSeen || LS.get('seen', 0), now = Date.now(); if (prev && now - prev >= 2 * H) { handFrom = prev; handTo = now; } seenTick(); }
function periodLines(from, to, pick, brief) { // brief: without how it is now, which whoever calls says already
  const inP = r => r.ts >= from && r.ts < to && (!pick || pick(r)), L = [], one = day0(from) === day0(to - 1), at = t => (one ? '' : dmy(t).slice(0, 5) + ' ') + hm(t);
  const fd = list('feed').filter(inP), br = fd.filter(f => f.m === 'breast'), bo = fd.filter(f => f.m === 'bottle'), so = fd.filter(f => f.m === 'solid');
  if (fd.length) L.push(['feed', [br.length && tx(br.length === 1 ? '{n} vez ao peito ({a} min)' : '{n} vezes ao peito ({a} min)', { n: br.length, a: Math.round(sum(br, f => (f.lm || 0) + (f.rm || 0))) }), bo.length && tx(bo.length === 1 ? '{n} biberão ({a} ml)' : '{n} biberões ({a} ml)', { n: bo.length, a: dc(r1(sum(bo, 'ml'))) + UM }), so.length && tx('{n} de sólidos', { n: so.length })].filter(Boolean).join(', ') + '.' + (brief ? '' : ' ' + tx('Última às {a}', { a: hm(fd[0].ts) }) + '.')]);
  // sleep: the time inside the period, overlaps once, as everywhere else (periodos.js)
  const C = pctx(), sa = list('sleep').filter(r => !pick || pick(r)), sl = pdStretches(C, sa, from, to);
  if (sl.length) { const run = running('sleep'), on = run && sa.includes(run) && run.ts < to && to >= Date.now() - MIN, z = sl[sl.length - 1][1]; L.push(['sleep', tx(sl.length === 1 ? 'Dormiu {a} em {n} sono' : 'Dormiu {a} em {n} sonos', { a: dur(pdTime(C, sa, from, to)), n: sl.length }) + '.' + (brief ? '' : ' ' + (on ? tx('Está a dormir desde as {a}', { a: hm(run.ts) }) : tx('Acordou às {a}', { a: hm(z) })) + '.')]); }
  const np = list('nappy').filter(inP);
  if (np.length) L.push(['nappy', tx(np.length === 1 ? '{n} fralda: {a} com xixi, {b} com cocó' : '{n} fraldas: {a} com xixi, {b} com cocó', { n: np.length, a: np.filter(n => n.w).length, b: np.filter(n => n.d).length }) + '.']);
  // every dose, with its hour (and the day, when the period has more than one)
  const md = medDoses(from, to).filter(d => !pick || pick(d.r));
  if (one && md.length) L.push(['med', tx('Dado: {a}', { a: md.map(m => tx('{a} ({b}) às {c}', { a: m.name, b: m.dose, c: hm(m.ts) })).join('; ') }) + '.']);
  else for (const g of medGroups(md)) L.push(['med', tx(g.a.length === 1 ? '{a}: {n} toma' : '{a}: {n} tomas', { a: g.name, n: g.a.length }) + '. ' + g.a.map(m => `${at(m.ts)} (${m.dose})`).join('; ') + '.']);
  const tp = list('temp').filter(inP);
  if (tp.length) L.push(['temp', tx('Temperatura: {a}', { a: tp.map(x => (typeof msTempOk !== 'function' || msTempOk(x.c) ? '' : tr('por confirmar') + ': ') + (one ? tx('{a} °C às {b}', { a: dc(x.c, 1) + UM, b: hm(x.ts) }) : `${dc(x.c, 1)}${UM} °C (${at(x.ts)})`)).join(', ') }) + '.']);
  const pm = list('pump').filter(inP);
  if (pm.length) L.push(['pump', tx('Extração: {a} ml', { a: dc(r1(sum(pm, 'ml'))) + UM }) + '.']);
  if (typeof saPeriod === 'function') L.push(...saPeriod(from, to, pick)); else for (const n of list('sym').filter(inP)) L.push(['sym', tx('Sintoma: {a}', { a: n.text || '' })]); /* (half an update: an app.js that does not know saude.js) */ for (const n of list('note').filter(inP)) if (n.tp !== 1) L.push([n.k, tx('Nota: {a}', { a: n.text || (n.mood ? tx('Humor: {a}', { a: tr(lab(n.mood)) }) : '') })]); else if (typeof tuNote === 'function' && tuNote(n)) L.push(['note', tr('Passagem de turno') + ', ' + tuWay(n) + ': ' + tuNote(n)]);
  return L;
}
function handoverHtml() {
  if (typeof tuPend === 'function' && tuPend()) return ''; // the shift was handed over: one card for both, under the warnings (tuHandHtml in turno.js)
  if (!handFrom) return '';
  const L0 = periodLines(handFrom, Date.now() + MIN, r => r.by && r.by !== me), L = typeof tuCalmL === 'function' ? tuCalmL(L0, 1) : L0;
  if (!L.length) return '';
  return `<div class="card hand" data-seen="hand:${handFrom}"><small>Enquanto estiveste fora</small><b>Desde ${day0(handFrom) === day0(Date.now()) ? 'as ' + hm(handFrom) : dmy(handFrom).slice(0, 5) + ' às ' + hm(handFrom)}</b>
    <ul class="handl">${L.map(([k, t]) => `<li><span class="d" style="--c:${colOf(k)}">${ic(k)}</span><span data-t>${esc(t)}</span></li>`).join('')}</ul>
    <div class="row"><button class="btn sm pri" data-a="handok">Visto</button><button class="btn sm" data-a="tabhist">Ver histórico</button></div></div>`;
}

// ---------- sync warning ----------
function syncWarnHtml() {
  if (!syncCfg || !syncSt.err) return '';
  const rejected = /token/i.test(syncSt.err), since = Math.max(syncSt.last || 0, 0), stale = Date.now() - (syncSt.errSince || Date.now()) > 15 * MIN;
  if (!rejected && !stale) return '';
  return `<div class="alert amber" role="alert" data-seen="syncwarn"><b>A sincronização está parada</b>${rejected ? 'O GitHub recusou o token: expirou, foi apagado ou perdeu o acesso ao repositório. Já não se liga outra vez ao GitHub: passa para a família cifrada em Mais › Família e partilha. Os registos deste telemóvel seguem todos.' : `Sem sincronizar${since ? ' há ' + left(Date.now() - since) : ''} (${esc(syncSt.err)}).`} Os registos continuam guardados neste telemóvel, mas não chegam ao outro.
    <div class="row"><button class="btn sm pri" data-a="syncnow">Tentar agora</button><button class="btn sm" data-a="tab" data-v="more">Definições</button></div></div>`;
}

// ---------- voice: one path for the bottom bar, the logging questions, the assistant and voice commands ----------
// In the APK, Android's own speech recognition (plugin "Speech") through NativeSR, an object shaped like the
// browser's SpeechRecognition. In Chrome and in the app installed from Chrome, the browser's SpeechRecognition.
// Which one is chosen when the microphone is tapped, never when the page loads (the bridge may come later).
// Every failure ends in a clear message with a way to fix it; the events go to the "caixa negra" (caixa.js), which the
// diagnosis reads. Never the words that were said, only how many.
const MIC_LANG = () => ({ pt: 'pt-PT', 'pt-BR': 'pt-BR', en: 'en-GB', es: 'es-ES', fr: 'fr-FR' })[LANG] || 'pt-PT';
function micLog(ev, d) { cxMicLog(ev, d == null ? '' : String(d)); }
try { localStorage.removeItem(LS_PRE + 'micLog'); } catch (e) { } // the list of before kept the first words of what was said
const speechBridge = () => { const c = window.Capacitor; return !!(c && typeof c.nativePromise === 'function' && typeof c.addListener === 'function' && Array.isArray(c.PluginHeaders) && c.PluginHeaders.some(p => p.name === 'Speech')); };
const browserSR = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;
const micWhere = () => NATIVE ? 'apk' : standalone() ? 'pwa' : 'browser';
const speech = (m, o) => cxNat('Speech', m, window.Capacitor.nativePromise('Speech', m, o || {}));
// The first time in the APK, one sentence on why the microphone is needed, before Android asks.
function micExplain() {
  return speech('available').then(r => {
    if (r && r.permission === 'granted' || LS.get('micExplained', false)) return true;
    return new Promise(res => {
      const d = document.createElement('div'); d.className = 'micask'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
      d.innerHTML = `<div class="card"><b>Usar o microfone?</b><p>Para registar e perguntar a falar, a app precisa do microfone. Só ouve enquanto o microfone está ativo, e o que dizes é transformado em texto pelo reconhecimento de voz do Android (com internet, pelo serviço de voz do sistema). O som não é guardado pela app.</p><div class="row"><button class="btn" data-x="0">Agora não</button><button class="btn pri" data-x="1">Continuar</button></div></div>`;
      trDom(d); document.body.appendChild(d);
      d.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; d.remove(); if (b.dataset.x === '1') LS.set('micExplained', true); micLog(b.dataset.x === '1' ? 'explain-yes' : 'explain-no', ''); res(b.dataset.x === '1'); });
      setTimeout(() => { const b = d.querySelector('.pri'); if (b) b.focus(); }, 30);
    });
  }, e => { micLog('error', 'available: ' + (e && e.message || e)); return true; });
}
// Which engine in the APK, decided at each tap. With internet: always Android's normal recognizer in the app's
// language (it never asks for a download). Without internet: the voice on the phone in the app's language; if that one
// is not installed, another variant of the same language that is (pt-BR for pt-PT, en-US for en-GB); otherwise none.
const micNorm = x => String(x || '').replace('_', '-').toLowerCase();
async function micEngine(lang, offline) {
  if (!offline) return { engine: 'system', lang, why: 'online' };
  // the test APK: Vosk first, when this language's model is on the phone
  const vk = typeof voskHas === 'function' ? await voskHas(lang) : null;
  if (vk) return { engine: 'vosk', lang: vk.l, why: 'vosk', bytes: vk.bytes };
  let l = null; try { l = await speech('languages'); } catch (e) { micLog('error', 'languages: ' + (e && e.message || e)); }
  if (l && l.known) {
    const inst = l.installed || [], exact = inst.find(x => micNorm(x) === micNorm(lang)), variant = inst.find(x => micNorm(x).slice(0, 2) === micNorm(lang).slice(0, 2));
    if (exact) return { engine: 'device', lang: exact, why: 'exact' };
    if (variant) return { engine: 'device', lang: variant, want: lang, variant: true, why: 'variant' };
    return { engine: null, lang, why: 'none', inst };
  }
  // Android 12, or a phone that does not list its voices: try on the phone in the app's language
  const a = await speech('available').catch(() => ({}));
  return a.onDevice ? { engine: 'device', lang, why: 'unknown' } : { engine: null, lang, why: 'nodevice' };
}
// Which engine and why, for the diagnosis (in the app's language) and for the event log (raw = in Portuguese).
const MIC_WHY = { vosk: 'Modelo de {c} MB', 'vosk-net': 'Falhou a rede: modelo de {c} MB', online: 'Com internet: reconhecimento normal do sistema', exact: 'Sem internet: voz offline de {a}', variant: 'Sem internet: {a} não instalada, usada a variante {b}', none: 'Sem internet e sem voz offline desta língua', unknown: 'Sem internet: lista de vozes desconhecida, tentativa no telemóvel', nodevice: 'Sem internet e sem reconhecimento no telemóvel' };
const MIC_ENG = { vosk: 'Vosk (sem internet)', system: 'Normal (sistema)', device: 'No telemóvel', variant: 'Variante no telemóvel', none: 'Nenhum' };
function micEngText(e, raw) {
  const f = raw ? (k, p) => k.replace(/\{(\w)\}/g, (m, x) => p && p[x] != null ? p[x] : m) : tx;
  const name = e.engine === 'vosk' ? MIC_ENG.vosk : e.engine === 'system' ? MIC_ENG.system : e.engine === 'device' ? (e.variant ? MIC_ENG.variant : MIC_ENG.device) : MIC_ENG.none;
  return [f(name), e.lang, f(MIC_WHY[e.why] || e.why || '', { a: e.why === 'variant' ? e.want : e.lang, b: e.lang, c: e.bytes ? Math.max(1, Math.round(e.bytes / 1048576)) : '?' })].join(' · ');
}
const micVariantName = l => ({ 'pt-br': 'Português (Brasil)', 'pt-pt': 'Português (Portugal)', 'en-us': 'English (US)', 'en-gb': 'English (UK)', 'es-es': 'Español (España)', 'es-us': 'Español (EE. UU.)', 'fr-fr': 'Français (France)', 'fr-ca': 'Français (Canada)' })[micNorm(l)] || l;
// The extras sent to Android's recogniser (hints, long pauses, no masked words). A phone whose recogniser ends at once
// with them (error 7 in 1 second, no sound) gets them dropped: the page tries again without them and, when that
// works, keeps them off on this phone (micNoX). Mais › Ajuda › Diagnóstico shows which ones and can test each one.
const MIC_X = ['bias', 'silence', 'mask', 'max'];
const micNoX = () => LS.get('micNoX', []);
const micExtras = off => { const no = off === true ? MIC_X : micNoX(); return { bias: !no.includes('bias'), silence: !no.includes('silence'), mask: !no.includes('mask'), max: !no.includes('max') }; };
class NativeSR {
  constructor() { this.lang = 'pt-PT'; this.continuous = false; this.onsegment = null; this.interimResults = false; this.maxAlternatives = 1; this.onresult = this.onerror = this.onend = this.onstart = this.onlevel = this.onspeechstart = null; this._h = []; this._done = false; this._err = null; }
  _emit(text, final) { this._got = true; if (!this.onresult) return; const res = [{ transcript: text, confidence: 1 }]; res.isFinal = final; this.onresult({ results: [res], resultIndex: 0 }); }
  _fail(e, d) { if (this._err) return; this._err = e; if (this.onerror) this.onerror({ error: e, detail: d }); }
  _finish() { if (this._done) return; this._done = true; for (const h of this._h) { try { h.remove(); } catch (e) { } } this._h = []; if (this.onend) this.onend(); }
  // Listens to the plugin of the engine in use: "Speech" (Android) or "VoskSpeech" (Vosk, test APK).
  _listen(plug) {
    for (const h of this._h) { try { h.remove(); } catch (e) { } } this._h = []; this.plug = plug;
    const c = window.Capacitor, on = (ev, f) => this._h.push(c.addListener(plug, ev, d => { try { if (!this._done && this.plug === plug) f(d || {}); } catch (e) { micLog('error', ev + ': ' + e.message); } }));
    on('ready', d => {
      this._t0 = Date.now(); this._sound = false;
      if (plug === 'Speech' && d.extras != null) { LS.set('micX', d.extras); if (this._xLog !== d.extras) { this._xLog = d.extras; micLog('extras', d.extras || 'nenhum'); } }
      if (this._fb && !this._fb.checking) { const fb = this._fb; fb.checking = true; setTimeout(() => { if (this._fb !== fb || fb.failed) return; const keep = [...new Set(micNoX().concat(fb.drop))]; LS.set('micNoX', keep); micLog('fallback-ok', 'sem extras funciona: este telemóvel deixa de usar ' + fb.drop.join(', ')); this._fb = null; }, 2100); }
      if (this.onstart) this.onstart();
    });
    on('speech', () => { this._sound = true; if (this.onspeechstart) this.onspeechstart(); });
    on('level', d => { if ((d.level || 0) > 0.5) this._sound = true; if (this.onlevel) this.onlevel(d.level || 0); });
    // several readings (n-best): the best one by its score (hipoteses.js); the others stay as choices
    const nb = (d, fin) => { if (!/^(Speech|VoskSpeech)$/.test(plug) || !d.alts || d.alts.length < 2 || typeof nbPick !== 'function' || !NB_ON()) return d.text; const p = nbPick(d.alts); if (!p) return d.text; if (fin) nbNote(p, true); return p.text; };
    on('partial', d => { if (this.interimResults && d.text) this._emit(nb(d, false), false); });
    on('result', d => { if (d.text) this._emit(nb(d, true), true); });
    // continuous mode: Android ended one session after a pause and has started the next one
    on('restart', d => { this._segN = (this._segN || 0) + 1; if (this.onsegment) this.onsegment(d); });
    on('error', d => {
      // the first session, before any restart: an error in under 2 seconds, with no sound and extras in use (the plugin says so, or the page sees it with an
      // older plugin): once, straight away, the same session again without any extra, before anything is shown
      const ms = d.ms != null ? d.ms : Date.now() - (this._t0 || Date.now()), used = d.extras != null ? String(d.extras).split(',').filter(Boolean) : MIC_X.filter(k => this._x && this._x[k]);
      const early = plug === 'Speech' && this._n === 1 && !this._segN && !this._stopped && !this._got && !this._sound && (d.early || ms < 2000 && !/^(not-allowed|not-allowed-forever|language-not-supported)$/.test(d.error || '')) && used.length;
      if (early && !this._fb) { this._fb = { drop: used.filter(k => MIC_X.includes(k)), code: d.code || d.detail || d.error }; this._retry = true; micLog('fallback', `${d.error}${d.detail ? ' · ' + d.detail : ''} · ${ms} ms sem som com ${used.join(', ')}: outra vez sem extras`); return; }
      if (this._fb) this._fb.failed = true;
      // with internet the normal recognizer failed for lack of network: straight to Vosk when its model is there
      if (this.engine === 'system' && d.error === 'network' && !this._got && this._vk) return this._toVosk();
      this._fail(this.engine === 'device' && navigator.onLine === false && /language|not-available/.test(d.error || '') ? 'offline-none' : d.error || 'aborted', d.detail);
    });
    on('end', () => {
      if (this._retry) { this._retry = false; this._again(); return; }
      if (!this._switching) this._finish();
    });
  }
  // the fallback: the same engine and language, with no extra at all
  async _again() {
    this._x = micExtras(true);
    try { await speech('start', { ...this._args, bias: [], extras: this._x, max: 1 }); micLog('native-start', 'serviço do sistema · sem extras'); }
    catch (e) { this._fail('start', String(e && e.message || e)); this._finish(); }
  }
  async _toVosk() {
    this._switching = true; const vk = this._vk; this._vk = null;
    const e = { engine: 'vosk', lang: vk.l, why: 'vosk-net', bytes: vk.bytes };
    this.engine = 'vosk'; micLog('engine', micEngText(e, true)); LS.set('micEngine', { t: Date.now(), ...e });
    speech('abort').catch(() => { });
    await new Promise(r => setTimeout(r, 150)); this._switching = false; if (this._done) return;
    this._listen('VoskSpeech');
    try { await vosk('start', { lang: vk.l, partial: !!this.interimResults, words: micHints().words, cont: !!this.continuous, max: typeof NB_ON === 'function' && NB_ON() ? NB_MAX : 1 }); micLog('native-start', 'Vosk'); }
    catch (err) { this._fail('network', 'vosk: ' + (err && err.message || err)); this._finish(); }
  }
  start() {
    this._done = false; this._err = null; this._stopped = false; this._retry = false; this._n = (this._n || 0) + 1; // only the first start may fall back // started again after an end (continuous recording with an older plugin)
    micExplain().then(async go => {
      if (!go) { this.dismissed = true; return this._finish(); }
      const e = await micEngine(this.lang, navigator.onLine === false);
      if (navigator.onLine === false && e.engine !== 'vosk' && typeof voskOffer === 'function') voskOffer(this.lang); // the first time without internet: the offline voice is offered
      this.engine = e.engine; micLog('engine', micEngText(e, true)); LS.set('micEngine', { t: Date.now(), ...e });
      if (this._done) return;
      if (!e.engine) { this._fail('offline-none', micEngText(e, true)); return this._finish(); }
      if (e.engine === 'vosk') {
        this._listen('VoskSpeech');
        const r = await vosk('start', { lang: e.lang, partial: !!this.interimResults, words: micHints().words, cont: !!this.continuous, max: typeof NB_ON === 'function' && NB_ON() ? NB_MAX : 1 });
        return micLog('native-start', 'Vosk · ' + e.lang + (r && r.model ? '' : ''));
      }
      this._vk = e.engine === 'system' && typeof voskHas === 'function' ? await voskHas(this.lang) : null; // ready in case the network fails
      this._listen('Speech');
      if (e.variant && LS.get('micVariantSaid', '') !== e.lang) { LS.set('micVariantSaid', e.lang); micSmall(tr('Sem internet: a usar a voz {a}').replace('{a}', micVariantName(e.lang))); }
      this._x = micExtras(); this._args = { lang: e.lang, partial: !!this.interimResults, engine: e.engine, cont: !!this.continuous };
      const r = await speech('start', { ...this._args, bias: this._x.bias ? micHints().bias : [], extras: this._x, max: this._x.max && typeof NB_ON === 'function' && NB_ON() ? NB_MAX : 1 });
      micLog('native-start', r && r.onDevice ? 'no telemóvel' : 'serviço do sistema');
    }).catch(e => { const m = String(e && e.message || e); this._fail(/forever/.test(m) ? 'not-allowed-forever' : /not-allowed/.test(m) ? 'not-allowed' : /no-model/.test(m) ? 'offline-none' : /not-available/.test(m) ? (navigator.onLine === false ? 'offline-none' : 'not-available') : 'start', m); this._finish(); });
  }
  _plug() { return this.plug === 'VoskSpeech' ? vosk : speech; }
  stop() { this._stopped = true; if (!this.plug) return this._finish(); this._plug()('stop').catch(e => { this._fail('aborted', 'stop: ' + e); this._finish(); }); } // stopped before it started: nothing to wait for
  abort() { if (this.plug) this._plug()('abort').catch(() => { }); this._finish(); }
}
// Hints for the recogniser: the logging phrases of this language and the medicines saved here (vozfix.js).
// The app's lexicon (lexico.js): the family's words first, then the logging phrases; Vosk gets every word of it.
const micHints = () => {
  // Vosk: the words spelled as said (the rules' words have no accents)
  if (typeof vozLexicon === 'function') { const X = vozLexicon(); return { bias: X.bias, words: LS.get('voskWords', false) ? vozWords(LANG, X.bias) : null }; }
  const meds = (S().meds || []).map(m => m.name); return typeof vozBias === 'function' ? { bias: vozBias(LANG, meds), words: LS.get('voskWords', false) ? vozWords(LANG, meds) : null } : {};
};
// A small, quiet line that does not interrupt (the variant in use, once).
function micSmall(msg) { let el = $('#micsmall'); if (!el) { el = document.createElement('div'); el.id = 'micsmall'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = msg; el.hidden = false; clearTimeout(micSmall.t); micSmall.t = setTimeout(() => { el.hidden = true; }, 5000); }
let micCur = null, micLast = null, micFixFn = null, MIC_WATCH_MS = 12000;
// o: { btn, box, input (shows the words as they come), interim, alts, onText(text, final, event), onEnd(text, error) }
// cont: continuous recording (conversa.js): the sessions Android ends after a pause are joined, and only stop() or a
// lasting error ends it. onLevel(0..1) for the sound wave.
function micStart(o) {
  o = o || {};
  if (micCur) { micCur.stop('segundo toque'); return null; } // a second tap stops
  micLast = o; if (typeof nbReset === 'function') nbReset();
  const where = micWhere();
  let C = null;
  if (where === 'apk') C = speechBridge() ? NativeSR : null; // the WebView's own SpeechRecognition does not work in the APK
  else C = browserSR();
  micLog('tap', where + ' · ' + (C === NativeSR ? 'Android' : C ? 'browser' : 'nenhum'));
  if (!C) { micFail(where === 'apk' ? 'no-bridge' : 'no-api'); return null; }
  const r = new C(); r.lang = MIC_LANG(); r.interimResults = o.interim !== false; r.maxAlternatives = o.alts || 1;
  const cont = !!o.cont, cv = cont ? cvNew() : null; let cvFast = 0;
  if (cont) { r.continuous = true; r.interimResults = true; }
  let got = '', err = null, stopped = false, started = false, lastEv = null;
  const els = () => [o.btn, o.box].filter(Boolean);
  const ui = on => {
    for (const el of els()) el.classList.toggle('rec', on);
    if (o.btn) { o.btn.setAttribute('aria-pressed', on ? 'true' : 'false'); if (!on) o.btn.style.removeProperty('--lvl'); }
    if (o.input) { if (on) { o.input.dataset.ph = o.input.placeholder; o.input.placeholder = tr('A ouvir… fala agora. Toca outra vez para parar.'); } else if (o.input.dataset.ph != null) { o.input.placeholder = o.input.dataset.ph; delete o.input.dataset.ph; } }
    document.documentElement.toggleAttribute('data-listening', on);
  };
  let heard = false; // a start of sound, a result or an error: anything that shows the recognizer is working
  r.onstart = () => { started = true; micLog('listening', r.lang); };
  r.onspeechstart = () => { heard = true; };
  r.onlevel = v => { if (o.btn) o.btn.style.setProperty('--lvl', (+v).toFixed(2)); if (o.onLevel) o.onLevel(+v); };
  r.onresult = e => {
    lastEv = e; started = true; heard = true; clearTimeout(watchT);
    let text = [...e.results].map(x => x[0].transcript).join(' ').replace(/\s+/g, ' ').trim(); const fin = [...e.results].every(x => x.isFinal);
    if (cont) { cvHear(cv, text, fin); text = cvText(cv, true); }
    got = text; if (o.input) o.input.value = text; if (o.onText) o.onText(text, fin, e);
  };
  r.onerror = e => { heard = true; err = e.error || 'aborted'; micLog('error', err + (e.detail ? ' · ' + e.detail : '')); };
  // continuous: one session ended after a pause and the next one has started (Android, Vosk)
  r.onsegment = d => { heard = true; started = true; cvEnd(cv, d && d.err || ''); got = cvText(cv, true); micLog('restart', `sessão ${cv.diag.length} · ${Math.round((d && d.ms || 0) / 100) / 10} s${d && d.err ? ' · ' + d.err : ''}`); };
  let ended = false, gapT = 0, cvNA = 0;
  const FATAL = /^(no-start|not-allowed|not-allowed-forever|service-not-allowed|audio-capture|network|language-not-supported|offline-none|not-available)$/;
  r.onend = () => {
    if (ended) return;
    if (cont) {
      // the browser's recogniser ends after a pause too: listen again, unless stopped or a lasting error
      // (or an Android plugin without the continuous mode); never a loop of empty sessions
      // an error 7 or 6 (nothing heard), a busy or restarting service: never the end of the recording, only a pause
      // that grows when the sessions keep ending at once; it ends with Parar, Cancelar or the 5 minutes
      const now = Date.now(), empty = !cv.cur && now - cv.ts < 1500; cvFast = empty ? cvFast + 1 : 0;
      const lasting = err && FATAL.test(err) && !(err === 'not-available' && ++cvNA <= 3);
      if (!stopped && !r.dismissed && !lasting && micCur && micCur.r === r) {
        cvEnd(cv, err || ''); micLog('restart', `sessão ${cv.diag.length} · ${err || 'fim da sessão'} · recomeça${cvFast > 1 ? ' em ' + Math.min(2000, 250 * cvFast) + ' ms' : ''}`); err = null;
        const go = () => { gapT = 0; if (stopped || !(micCur && micCur.r === r)) return r.onend(); try { r.start(); } catch (e) { micLog('error', 'restart: ' + e.message); stopped = true; r.onend(); } };
        const wait = cvFast > 1 ? Math.min(2000, 250 * cvFast) : 0;
        if (wait) gapT = setTimeout(go, wait); else go();
        return;
      }
      cvEnd(cv, err && !stopped ? err : ''); got = cvText(cv);
      if (stopped) err = null;
    }
    ended = true;
    if (micCur && micCur.r === r) micCur = null; ui(false); micLog('end', tx('{n} palavras', { n: cvWords(got).length }));
    if (r.dismissed) { if (o.onEnd) o.onEnd('', 'dismissed', null); return; }
    clearTimeout(watchT);
    // a follow-up listen (an answer, "Guardo?") that hears nothing says nothing: the sheet is still there
    const silent = cont ? !!got || stopped || !err || !FATAL.test(err) : o.quiet && (err === 'no-speech' || err === 'no-start' || err === 'aborted' || !err && !got);
    if (silent) micLog('end', 'sem resposta (escuta de seguimento)');
    else if (err && !(stopped && (err === 'aborted' || err === 'no-speech' || err === 'no-start'))) micFail(err);
    else if (!got && !stopped) micFail('no-speech');
    if (o.onEnd) o.onEnd(got, err, lastEv);
  };
  let watchT = 0;
  micCur = { r, cv, t0: Date.now(), words: () => cvWords(got).length, stop(why) { stopped = true; clearTimeout(watchT); micLog('stop', why || ''); if (gapT) { clearTimeout(gapT); gapT = 0; return r.onend(); } try { r.stop(); } catch (e) { micLog('error', 'stop: ' + e.message); try { r.abort(); } catch (e2) { } } } };
  ui(true);
  try { r.start(); } catch (e) { micCur = null; ui(false); micLog('error', 'start: ' + e.message); micFail('start'); return null; }
  // 12 seconds without a start of sound, a result or an error: cancel and say why. If the recognizer does not end
  // when cancelled, the button is freed anyway a moment later: no state can stay stuck.
  const watch = () => {
    if (!(micCur && micCur.r === r) || heard || got || cont && started) return;
    if (document.querySelector('.micask')) { watchT = setTimeout(watch, MIC_WATCH_MS); return; } // the question before Android asks: wait for the answer
    err = started ? 'no-speech' : 'no-start'; micLog('error', err + ' · ' + Math.round(MIC_WATCH_MS / 1000) + ' s sem som, resultado ou erro');
    try { r.abort(); } catch (e) { try { r.stop(); } catch (e2) { } }
    setTimeout(() => { if (micCur && micCur.r === r) { micLog('error', 'sem fim depois de cancelar: botão libertado'); r.onend(); } }, 1500);
  };
  watchT = setTimeout(watch, MIC_WATCH_MS);
  return micCur;
}
// A clear message for every failure, with a button that fixes it when that is possible.
function micFail(code) {
  const apk = micWhere() === 'apk', off = navigator.onLine === false, langName = (LANGS[LANG] || LANG);
  let msg, act = null;
  const diag = ['Diagnóstico', () => micDiag()];
  switch (code) {
    case 'no-bridge': case 'not-available': msg = 'Reconhecimento de voz indisponível neste telemóvel'; act = diag; break;
    case 'no-api': msg = 'Este browser não tem reconhecimento de voz. Usa o microfone do teclado.'; act = diag; break;
    case 'not-allowed': case 'service-not-allowed': msg = 'Sem autorização do microfone'; act = apk ? ['Autorizar', () => micLast && micStart(micLast)] : ['Como autorizar', micHowAllow]; break;
    case 'not-allowed-forever': msg = 'Sem autorização do microfone'; act = ['Abrir definições', () => speech('openSettings').catch(() => micHowAllow())]; break;
    case 'offline-none': msg = 'Sem internet, o reconhecimento de voz não funciona neste telemóvel. Usa o microfone do teclado.'; if (typeof voskBridge === 'function' && voskBridge() && VOSK[voskLang()]) act = ['Descarregar voz sem internet', () => voskSheet()]; break;
    case 'network': if (off && apk) { msg = 'Sem internet, o reconhecimento de voz não funciona neste telemóvel. Usa o microfone do teclado.'; if (typeof voskBridge === 'function' && voskBridge() && VOSK[voskLang()]) act = ['Descarregar voz sem internet', () => voskSheet()]; break; } msg = off ? 'Sem internet, o reconhecimento de voz não funciona. Usa o microfone do teclado.' : 'Sem ligação ao serviço de voz. Tenta outra vez.'; act = off ? null : ['Tentar outra vez', () => micLast && micStart(micLast)]; break;
    case 'language-not-supported': msg = tr('O reconhecimento de voz não está disponível em {a} neste telemóvel').replace('{a}', langName); act = diag; break;
    case 'no-speech': msg = 'Não ouvi nada. Toca no microfone e fala.'; break;
    case 'audio-capture': msg = 'O microfone não está disponível. Outra app pode estar a usá-lo.'; act = diag; break;
    case 'busy': msg = 'O reconhecimento de voz está ocupado. Tenta daqui a um momento.'; break;
    case 'no-start': msg = 'O microfone não começou a ouvir.'; act = diag; break;
    case 'start': msg = 'Não foi possível ligar o microfone.'; act = diag; break;
    default: msg = tr('O reconhecimento de voz parou sem resultado ({a}).').replace('{a}', code); act = diag;
  }
  micNotice(msg, act);
}
function micNotice(msg, act) {
  const el = $('#toast'); micFixFn = act ? act[1] : null;
  el.innerHTML = `<span>${esc(tr(msg))}</span>` + (act ? `<button data-a="micfix">${esc(tr(act[0]))}</button>` : '');
  trDom(el); el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 9000);
}
function micHowAllow() { openSheet(`<h3>Autorizar o microfone<button class="btn sm" data-a="close">Fechar</button></h3><p>${NATIVE ? 'Nas definições do Android, abre Apps › Bebé › Autorizações › Microfone e escolhe "Permitir apenas durante a utilização da app".' : 'No Chrome, toca no cadeado ao lado do endereço, abre Autorizações e ativa o Microfone. Na app instalada, abre as definições do Android › Apps › Chrome › Autorizações › Microfone.'}</p>`); }
function parseCommand(raw) {
  raw = vCanon(raw);
  const n = kbNorm(String(raw || '').replace(/(\d+)[.,](\d)/g, '$1p$2')), num = (lo, hi) => { for (const m of n.matchAll(/(\d+)(?:p(\d))?/g)) { const v = +(m[1] + '.' + (m[2] || 0)); if (v >= lo && v <= hi) return v; } return null; };
  if (!n) return null;
  if (/^(nota|notas|apontar|anotar|apontamento)\b/.test(n)) { const t = String(raw).trim().replace(/^\S+\s*/, '').trim(); return t ? { a: 'note', text: t } : null; }
  if (/(parar|para|acabou|terminou|fim|termina).*(mamada|mamar|peito|mama)|deixou de mamar|ja mamou/.test(n)) return { a: 'stopfeed' };
  if (/repet\w+ (o )?biberao|biberao igual|mesmo biberao/.test(n)) return { a: 'repbottle' };
  if (/biberao|biberon|mamadeira/.test(n) || /\bml\b|mililitros/.test(n)) { const ml = num(10, 400); return ml ? { a: 'bottle', ml, milk: /matern/.test(n) ? 'breast' : /formula|artificial/.test(n) ? 'formula' : '' } : null; }
  if (/mama|mamar|mamada|peito|amament/.test(n)) return { a: 'breast', side: /esquerd/.test(n) ? 'L' : /direit/.test(n) ? 'R' : '' };
  if (/temperatura|febre|graus/.test(n)) { const c = num(30, 45); return c ? { a: 'temp', c } : null; }
  if (/(xixi|molhad).*(coco|suj)|(coco|suj).*(xixi|molhad)|ambos|as duas|os dois/.test(n)) return { a: 'nappy', v: 'wd' };
  if (/coco|suja|fezes/.test(n)) return { a: 'nappy', v: 'd' };
  if (/xixi|molhada|fralda/.test(n)) return { a: 'nappy', v: 'w' };
  if (/acord/.test(n)) return { a: 'wake' };
  if (/adormeceu|dormir|a dormir|dorme|sesta|sono/.test(n)) return { a: 'sleep' };
  if (/bruco/.test(n)) return { a: 'tummy' };
  if (/vitamina|medicacao|medicamento|gotas|remedio/.test(n)) return { a: 'med', n };
  return null;
}
// Runs a parsed command with the same actions as the buttons. Returns false when nothing was done.
function runCommand(c) {
  if (!c || !me) return false;
  const none = msg => { toast(msg); return true; };
  switch (c.a) {
    case 'note': logged(put(ev('note', { text: c.text.slice(0, 500) })), 'Nota guardada'); return true;
    case 'stopfeed': if (!running('feed')) return none('Não há nenhum peito em curso'); A.stopfeed(); return true;
    case 'repbottle': if (!list('feed').some(f => f.m === 'bottle' && f.ml > 0)) return none('Ainda não há nenhum biberão para repetir'); A.repbottle({}); return true;
    case 'bottle': { const milk = c.milk || LS.get('milk', 'formula'); LS.set('milk', milk); logged(put(ev('feed', { m: 'bottle', ml: c.ml, milk })), `Biberão de ${dc(c.ml)}${UM} ml registado`); return true; }
    case 'breast': if (running('feed')) return none('Já há um peito em curso'); A.breast({ v: c.side || nextSide() }); return true;
    case 'temp': tempVal = c.c; A.tsave(); return true;
    case 'nappy': A.nappy({ v: c.v }); return true;
    case 'wake': if (!running('sleep')) return none('Não havia nenhum sono a decorrer'); A.q({ v: 'sleep' }); return true;
    case 'sleep': if (running('sleep')) return none('O sono já está a contar'); A.q({ v: 'sleep' }); return true;
    case 'tummy': A.q({ v: 'tummy' }); return true;
    case 'med': { const ms = S().meds.filter(m => m.on !== false && m.name), m = ms.find(x => c.n.includes(kbNorm(x.name).split(' ')[0])) || ms[0]; if (!m) return none('Não há medicação configurada'); lgBegin(c.n, true); lgDraft = []; lgW = null; EXTRA_ACTIONS.mdadd({ v: m.name }); return true; }
  }
  return false;
}
// Voice commands ("fralda xixi") through the same microphone path.
function voiceStart() {
  micStart({ interim: false, alts: 3, onEnd(text, err, e) {
    if (!text || !e) return;
    const alts = [...e.results[0]].map(a => a.transcript), hit = alts.map(parseCommand).find(Boolean);
    if (!hit || !runCommand(hit)) toast(`Não percebi: "${alts[0]}". Experimenta "fralda xixi" ou "biberão 90".`);
  } });
}

// ---------- one-tap actions from the app icon shortcuts and the Android widget (?a=...) ----------
function quickAction(a) {
  if (a === 'mic') { if (VIEWER()) return toast('Este telemóvel está em modo Só ver'); if (!me) return; /* (the first screen asks who is here) */ tab = 'home'; render(true); return cvOpen(); } // the widget's microphone: open, already listening
  if (!me || VIEWER()) return;
  const map = { wet: { a: 'nappy', v: 'w' }, dirty: { a: 'nappy', v: 'd' }, both: { a: 'nappy', v: 'wd' }, repbottle: { a: 'repbottle' }, vitd: { a: 'med', n: 'vitamina' } };
  if (map[a]) { if (!runCommand(map[a])) toast('Não foi possível registar'); }
  else if (['feed', 'nappy', 'sleep'].includes(a)) A.q({ v: a });
}

// ---------- reminders while the Android app is closed (Capacitor LocalNotifications) ----------
function nativePlugin(name) {
  const c = window.Capacitor; if (!c) return null;
  if (c.Plugins && c.Plugins[name]) return new Proxy(c.Plugins[name], { get: (t, m) => typeof t[m] !== 'function' ? t[m] : (...a) => { const r = t[m](...a); return r && typeof r.then === 'function' ? cxNat(name, m, r) : r; } });
  if (typeof c.nativePromise === 'function' && Array.isArray(c.PluginHeaders) && c.PluginHeaders.some(p => p.name === name)) return new Proxy({}, { get: (_, m) => o => cxNat(name, m, c.nativePromise(name, m, o || {})) });
  return null;
}
const nativeLN = () => nativePlugin('LocalNotifications');
let nnT;
function scheduleNativeSoon() { clearTimeout(nnT); nnT = setTimeout(scheduleNative, 3000); }
function plannedReminders() {
  const now = Date.now(), s = S(), age = ageDays(), out = [];
  s.meds.filter(m => m.on !== false && m.name && (m.everyH || 24) >= 24).slice(0, 8).forEach((m, i) => {
    const [h, mi] = (m.at || '09:00').split(':').map(Number), given = list('med').some(r => pdMedOf(r, m) && r.ts >= day0(now));
    for (let d = 0; d < 3; d++) { const t = new Date(addDays(day0(now), d)); t.setHours(h, mi, 0, 0); if (t.getTime() > now + MIN && !(d === 0 && given)) out.push({ id: 2000 + i * 10 + d, med: 1, at: t.getTime(), title: tr(m.name + ': está na hora'), body: tr('Toca para abrir a app e marcar como dado.') }); }
  });
  const lf = list('feed')[0];
  if (lf && !running('feed') && (age == null || age < s.gapWeeks * 7)) { const at = lf.ts + s.gapH * H; if (at > now + MIN) out.push({ id: 1001, at, title: tr(`Passaram ${dc(s.gapH)} h desde a última refeição`), body: tr('Se já foi registada no outro telemóvel, abre a app para atualizar.') }); }
  return typeof tuQuiet === 'function' ? out.filter(p => !tuQuiet(p.at, !!p.med)) : out; // who is on duty at the hour of each one, not now (turno.js)
}
async function scheduleNative() {
  lockUpdate(); if (typeof tuAck === 'function') tuAck();
  const ln = nativeLN(); if (!ln || !LS.get('nativeNotif', false)) return;
  try {
    const old = LS.get('nnIds', []);
    if (old.length) await ln.cancel({ notifications: old.map(id => ({ id })) });
    const plan = plannedReminders();
    if (plan.length) await ln.schedule({ notifications: plan.map(p => ({ id: p.id, title: p.title, body: p.body, schedule: { at: new Date(p.at).toISOString(), allowWhileIdle: true } })) });
    LS.set('nnIds', plan.map(p => p.id));
  } catch (e) { }
}
async function enableNativeNotif() {
  const ln = nativeLN(); if (!ln) return false;
  try { const r = await ln.requestPermissions(); if (!r || r.display !== 'granted') { toast('Notificações bloqueadas nas definições do telemóvel'); return true; } LS.set('nativeNotif', true); await scheduleNative(); toast('Lembretes ativos, mesmo com a app fechada'); } catch (e) { toast('Não foi possível ativar os lembretes'); }
  render(true); return true;
}

// ---------- timer notification and lock-screen card (Android APK, test version) ----------
// While a feed, sleep or tummy time is counting, a notification shows the timer with buttons to stop it
// or switch sides (on by default). Optionally it stays when nothing is counting, with the time since the
// last feed and buttons to log. Buttons work without unlocking: the app sends a small state machine, the
// phone follows the taps on its own and keeps them in a queue, logged here (with the time of each tap)
// when the app opens.
const lockPlugin = () => nativePlugin('LockCard');
// 'all': always shown; 'timers': only while something is counting; '': off.
const lockMode = () => !lockPlugin() || !me || VIEWER() || DEMO ? '' : LS.get('lockCard', false) === true ? 'all' : LS.get('timerNotif', true) !== false ? 'timers' : '';
const lockOn = () => !!lockMode();
const counting = st => !!(st.f || st.z || st.t || st.l || st.i || st.q); // f breast, z sleep, t tummy, l pumping, i bottle, q kind not said yet; h: which of them are on pause
const lt = s => unitText(tr(s));
const otherSide = s => s === 'L' ? 'R' : 'L';
// What the card needs to know, from the records on this phone.
function lockNow() {
  const now = Date.now(), T = {}; for (const x of tmList(now)) if (!T[x.kind]) T[x.kind] = x;
  const rf = T.breast && T.breast.r, fs = list('feed').filter(f => !f.tm), lf = fs[0], lb = fs.find(f => f.m === 'bottle' && f.ml > 0);
  // the counter starts where the time without the pauses says: what is seen here is what will be written
  const from = k => T[k] ? now - T[k].ms : 0;
  return {
    st: { f: rf ? rf.segs[rf.segs.length - 1].s : '', b: rf ? new Set(rf.segs.map(g => g.s)).size > 1 : false, z: !!T.sleep, t: !!T.tummy, l: T.pump ? T.pump.both ? 'B' : T.pump.side : '', i: !!T.bottle, q: !!T['?'], h: ['breast', 'pump', 'bottle', 'tummy', '?'].filter(k => T[k] && T[k].paused).join(), m: 0, n: nextSide() },
    timers: { last: lf ? lf.ts : 0, feed: from('breast'), sleep: from('sleep'), tummy: from('tummy'), pump: from('pump'), bottle: from('bottle'), other: from('?') },
    bottle: lf && lf.m === 'bottle' && lb ? lb.ml : 0
  };
}
// Next state after a button, and the timers that start at the moment of the tap.
function lockNext(s, a) {
  switch (a) {
    case 'nappy': return [{ ...s, m: 1 }, []];
    case 'wet': case 'dirty': case 'both': return [{ ...s, m: 0 }, []];
    case 'breastl': case 'breastr': return [{ ...s, m: 0, f: a === 'breastl' ? 'L' : 'R', b: false }, ['feed', 'last']];
    case 'switch': return [{ ...s, f: otherSide(s.f), b: true }, []];
    case 'stopfeed': return [{ ...s, f: '', b: false, n: s.b ? s.f : otherSide(s.f) }, []];
    case 'repbottle': return [s, ['last']];
    case 'sleep': return [{ ...s, z: true }, ['sleep']];
    case 'wake': return [{ ...s, z: false }, []];
    case 'stoptummy': return [{ ...s, t: false }, []];
    case 'switchpump': return [{ ...s, l: otherSide(s.l) }, []];
    case 'stoppump': return [{ ...s, l: '' }, []];
  }
  return [s, []];
}
// One card: [title, text, timer, buttons as [id, label, what to say after the tap, logs it]].
function lockView(s, bottle) {
  const nappy = ['nappy', 'Fralda', '', false];
  const top = s.f ? 'breast' : s.l ? 'pump' : s.i ? 'bottle' : s.t ? 'tummy' : s.q ? '?' : '', off = !!top && String(s.h).split(',').includes(top), rest = off ? 'Em pausa. Continua na app.' : ''; // on pause nothing moves here
  if (s.m) return ['Que fralda?', 'Escolhe o tipo de fralda', off ? '' : s.f ? 'feed' : s.l ? 'pump' : s.i ? 'bottle' : s.t ? 'tummy' : s.q ? 'other' : s.z ? 'sleep' : 'last', [['wet', 'Xixi', 'Xixi registado', true], ['dirty', 'Cocó', 'Cocó registado', true], ['both', 'Ambos', 'Xixi e cocó registados', true]]];
  if (s.f && off) return [s.f === 'L' ? 'Peito à esquerda' : 'Peito à direita', rest, '', [['stopfeed', 'Parar peito', 'Peito terminado', true], nappy]];
  if (s.f) return [s.f === 'L' ? 'Peito à esquerda' : 'Peito à direita', '', 'feed', [['switch', s.f === 'L' ? 'Mudar para a direita' : 'Mudar para a esquerda', 'Lado trocado', true], ['stopfeed', 'Parar peito', 'Peito terminado', true], nappy]];
  if (s.l) return [s.l === 'L' ? 'Tirar leite à esquerda' : s.l === 'R' ? 'Tirar leite à direita' : 'Tirar leite dos dois lados', rest, off ? '' : 'pump', [...s.l === 'B' || off ? [] : [['switchpump', s.l === 'L' ? 'Mudar para a direita' : 'Mudar para a esquerda', 'Lado trocado', true]], ['stoppump', 'Terminar', 'Extração terminada', true], nappy]];
  if (s.i) return ['Biberão a contar', off ? rest : 'Toca para terminar e dizer a quantidade', off ? '' : 'bottle', [nappy]]; // the amount is asked in the app: without it nothing is written
  if (s.q) return ['Cronómetro por identificar', off ? rest : 'Toca para dizer de que é', off ? '' : 'other', [nappy]];
  if (s.t) return ['Tempo de bruços', rest, off ? '' : 'tummy', [['stoptummy', 'Parar', 'Tempo de bruços terminado', true], nappy]];
  if (s.z) return ['A dormir', '', 'sleep', [['wake', 'Acordou', 'Sono terminado', true], nappy]];
  const feed = bottle ? ['repbottle', `Biberão ${dc(bottle)}${UM} ml`, 'Biberão registado', true] : s.n === 'L' ? ['breastl', 'Mama esquerda', 'Peito iniciado', true] : ['breastr', 'Mama direita', 'Peito iniciado', true];
  return ['Desde a última refeição', '', 'last', [feed, nappy, ['sleep', 'Adormeceu', 'Sono iniciado', true]]];
}
// The whole state machine, built from the current state by following every button.
function lockSpec(now = lockNow(), mode = lockMode()) {
  const ids = new Map(), cards = {}, todo = [now.st], key = s => JSON.stringify(s), idOf = s => { const k = key(s); if (!ids.has(k)) { ids.set(k, 'c' + ids.size); todo.push(s); } return ids.get(k); };
  ids.set(key(now.st), 'c0');
  while (todo.length && ids.size <= 60) {
    const s = todo.shift(), [title, text, chrono, acts] = lockView(s, now.bottle);
    cards[ids.get(key(s))] = {
      title: lt(title), text: text ? lt(text) : '', sub: lt('Entra no diário quando abrires a app.'), chrono, dismiss: mode === 'timers' && !counting(s),
      actions: acts.map(([id, label, done, log]) => { const [ns, set] = lockNext(s, id); return { id, label: lt(label), done: done ? lt(done) : '', log, go: idOf(ns), set }; })
    };
  }
  return { channel: lt('Cronómetros'), owner: LS_PRE, start: 'c0', timers: now.timers, cards };
}
// The id of a tap: its time first, as in every record, then a sum of the queue, the number, the time and the button. The number
// alone is not enough: Android's automatic backup can bring the same queue, with an old count, to another phone.
// Logs one tap from the lock screen at the time it was made. False when it no longer applies
// (for example, the feed was already stopped on the other phone).
function lockApply(a, ts, id) { // id: always the same for the same tap, so that reading it twice does not log it twice
  if (!me || VIEWER()) return false;
  const now = Date.now(); ts = Math.min(Number(ts) || now, now);
  if (now - ts > 60 * DAY) return false; // (the card says it goes in when the app opens: a phone can stay days without opening it)
  const at = r => ({ ...r, ts, id: id || r.id }); if (id && recs.has(id)) return false;
  switch (a) {
    case 'wet': case 'dirty': case 'both': put(at(ev('nappy', { w: a !== 'dirty', d: a !== 'wet' })), true); return true;
    case 'breastl': case 'breastr': if (running('feed')) return false; put(at(ev('feed', { m: 'breast', segs: [{ s: a === 'breastl' ? 'L' : 'R', a: ts }] })), true); return true;
    case 'switch': { const r = running('feed'); if (!r) return false; const segs = r.segs.map(g => ({ ...g })), cur = segs[segs.length - 1]; if (ts <= cur.a || cur.b > ts) return false; if (cur.b == null) cur.b = ts; segs.push({ s: otherSide(cur.s), a: ts }); put({ ...r, segs }, true); return true; }
    case 'stopfeed': { const r = running('feed'); if (!r || ts <= r.segs[0].a) return false; stopFeed(r, Math.max(ts, r.segs[r.segs.length - 1].a), true); return true; }
    case 'repbottle': { const lb = list('feed').find(f => f.m === 'bottle' && f.ml > 0); if (!lb) return false; put(at(ev('feed', { m: 'bottle', ml: lb.ml, milk: lb.milk || 'formula' })), true); return true; }
    case 'sleep': { if (running('sleep')) return false; const h = new Date(ts).getHours(); put(at(ev('sleep', { type: h >= 19 || h < 7 ? 'night' : 'nap', loc: (list('sleep')[0] || {}).loc || 'cot' })), true); return true; }
    case 'wake': { const r = running('sleep'); if (!r || ts <= r.ts) return false; put({ ...r, end: ts }, true); return true; }
    case 'stoptummy': { const x = tmRun('tummy'); return !!x && tmStop(x.id, { at: ts }).ok; }
    case 'switchpump': { const x = tmRun('pump'); return !!x && tmSwitch(x.id, { at: ts }).ok; }
    case 'stoppump': { const x = tmRun('pump'); return !!x && tmStop(x.id, { at: ts }).ok; }
  }
  return false;
}
// Reads the taps waiting on the phone and logs the new ones, in order. Returns how many were logged.
let lockTop = 0; // the last tap read since the app opened, written or not
async function lockDrain(lc) {
  if (!me) return 0; // nobody chosen yet: the taps wait on the phone
  let got;
  try { const r = await lc.pending(); got = JSON.parse(r && r.items || '{}'); } catch (e) { return 0; }
  // taps on the card of another baby profile wait for that profile to open
  if (got.owner && got.owner !== LS_PRE) {
    // of a baby removed from this phone: let go, or they would keep the phone from showing the card of the one that stayed
    const m = /^(.*?)([2-9]?):$/.exec(got.owner); if (m && !profIds().includes(m[2])) { try { await lc.ack({ upTo: Math.max(0, ...(Array.isArray(got.items) ? got.items : []).map(x => Number(x && x.n) || 0)) }); await lc.hide(); } catch (e) { } LS.set('lockShown', false); }
    return 0;
  }
  const items = Array.isArray(got.items) ? got.items : [];
  // a new epoch means the phone's queue started again (app data cleared): count from zero
  if (got.epoch && got.epoch !== LS.get('lockEpoch', '')) { LS.set('lockEpoch', got.epoch); LS.set('lockSeq', 0); lockTop = 0; }
  const seen = LS.get('lockSeq', 0), read = Math.max(seen, lockTop), tapId = it => { const t = [got.epoch, it.n, it.ts, it.a].join('|'); let h = 5381, g = 52711; for (let i = 0; i < t.length; i++) { h = Math.imul(h, 33) ^ t.charCodeAt(i); g = Math.imul(g, 31) ^ t.charCodeAt(i); } return Math.max(0, Math.floor(Number(it.ts) || 0)).toString(36).padStart(9, '0') + 'lc' + (h >>> 0).toString(36) + (g >>> 0).toString(36); }; let top = read, n = 0;
  for (const it of items.filter(x => x && Number(x.n) > read && typeof x.a === 'string').sort((x, y) => x.n - y.n)) { if (lockApply(it.a, it.ts, got.epoch ? tapId(it) : '')) n++; top = Math.max(top, Number(it.n)); }
  lockTop = top; if (n) saveAgain();
  if (unsaved.size && top > seen) { if (n) render(); return n; } // no room: they stay on the phone's list too, until they are written here (the red warning is on the screen)
  if (top > seen) LS.set('lockSeq', top);
  if (items.length) try { await lc.ack({ upTo: top }); } catch (e) { }
  if (n) { render(); toast(n === 1 ? 'Registado no ecrã bloqueado' : `${n} registos feitos no ecrã bloqueado`); }
  return n;
}
let lockBusy = false, lockAgain = false;
// Logs what is waiting, then shows the card again (or removes it). Returns false if the phone refused it.
async function lockUpdate() {
  const lc = lockPlugin(); if (!lc) return true;
  if (lockBusy) { lockAgain = true; return true; }
  lockBusy = true; let ok = true;
  try {
    await lockDrain(lc);
    const mode = lockMode(), now = lockNow();
    if (!me) { } // the taps wait for somebody to be chosen, and the card stays as it is
    else if (!mode || mode === 'timers' && !counting(now.st)) { if (LS.get('lockShown', false)) { await lc.hide(); LS.set('lockShown', false); } }
    else {
      for (let i = 0; i < 3; i++) {
        const r = await lc.show({ card: JSON.stringify(lockSpec(lockNow(), mode)), seen: LS.get('lockSeq', 0) });
        if (r && r.shown === false) { await lockDrain(lc); continue; } // a tap arrived meanwhile
        ok = !r || r.enabled !== false;
        // first timer on a phone where notifications were never allowed: ask once
        if (!ok && mode === 'timers' && !LS.get('timerAsked', false)) {
          LS.set('timerAsked', true); const ln = nativeLN();
          try { if (ln && (await ln.requestPermissions() || {}).display === 'granted') { i = -1; continue; } } catch (e) { }
        }
        break;
      }
      LS.set('lockShown', true);
    }
  } catch (e) { ok = false; }
  lockBusy = false;
  if (lockAgain) { lockAgain = false; return lockUpdate(); }
  return ok;
}
// Taps from the notification shade while the app is open (no visibility change): read them every 20 s.
setInterval(() => { const lc = lockPlugin(); if (lc && !document.hidden && !lockBusy && LS.get('lockShown', false)) lockDrain(lc); }, 20000);
// key: 'timerNotif' (timer notification) or 'lockCard' (keep it when nothing is counting)
async function lockToggle(key, on) {
  LS.set(key, on);
  if (on) {
    const ln = nativeLN();
    try { if (ln) { const r = await ln.requestPermissions(); if (!r || r.display !== 'granted') { LS.set(key, false); const sw = document.querySelector(`input[data-lc="${key}"]`); if (sw) sw.checked = false; render(true); return toast('Notificações bloqueadas nas definições do telemóvel'); } } } catch (e) { }
  }
  const ok = await lockUpdate();
  if (key === 'timerNotif') toast(on ? 'Cronómetro nas notificações ativo' : 'Cronómetro retirado das notificações');
  else toast(!on ? 'Cartão removido do ecrã bloqueado' : ok ? 'Cartão ativo no ecrã bloqueado' : 'Não foi possível mostrar o cartão');
  render(true);
}

// Widths of Helvetica and Helvetica-Bold (thousandths of the size), codes 32 to 126: text is measured, so nothing lands on top of anything.
const PDF_W = ['278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584',
  '278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'].map(x => x.split(' ').map(Number));
const PDF_CH = { '€': 0x80, '…': 0x85, 'Œ': 0x8c, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, 'œ': 0x9c };
function pdfWidth(s, size, bold) {
  let n = 0; const W = PDF_W[bold ? 1 : 0];
  for (const ch of emText(String(s))) { const c = ch.normalize('NFD').charCodeAt(0); n += c >= 32 && c < 127 ? W[c - 32] : c === 0xa0 ? 278 : ch === '°' || ch === 'º' || ch === 'ª' ? 400 : ch === '·' ? 333 : c < 32 ? 556 : 1000; }
  return n * size / 1000;
}

// ---------- PDF report (written by hand: text, lines and simple charts, standard Helvetica) ----------
function pdfDoc() {
  const W = 595, Hh = 842, pages = []; let cur = null;
  const n2 = v => (Math.round(v * 100) / 100).toString(), rgb = c => c.map(v => n2(v / 255)).join(' ');
  const enc = s => { let o = ''; for (const ch of String(s).normalize('NFC')) { let c = ch.charCodeAt(0); if (PDF_CH[ch]) c = PDF_CH[ch]; else if (c > 255 || c < 32) c = 63; o += c === 40 || c === 41 || c === 92 ? '\\' + String.fromCharCode(c) : String.fromCharCode(c); } return o; };
  const api = {
    W, H: Hh,
    page() { cur = []; pages.push(cur); return api; },
    text(x, y, s, size = 10, bold = false, col = [28, 27, 34]) { cur.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${rgb(col)} rg ${n2(x)} ${n2(Hh - y)} Td (${enc(emText(s))}) Tj ET`); return api; },
    width: pdfWidth,
    wrap(s, size, max, bold) { s = unitText(String(s)); const out = []; let line = ''; for (let w of String(s).split(/\s+/)) { while (api.width(w, size, bold) > max) { let k = w.length - 1; while (k > 1 && api.width(w.slice(0, k), size, bold) > max) k--; if (line) out.push(line); line = ''; out.push(w.slice(0, k)); w = w.slice(k); } if (line && api.width(line + ' ' + w, size, bold) > max) { out.push(line); line = w; } else line = line ? line + ' ' + w : w; } if (line) out.push(line); return out; },
    line(x1, y1, x2, y2, w = 0.5, col = [200, 198, 206], dash) { cur.push(`${rgb(col)} RG ${w} w ${dash ? '[3 3] 0 d' : '[] 0 d'} ${n2(x1)} ${n2(Hh - y1)} m ${n2(x2)} ${n2(Hh - y2)} l S`); return api; },
    poly(pts, w = 1, col = [90, 90, 100], dash) { if (pts.length > 1) cur.push(`${rgb(col)} RG ${w} w ${dash ? '[3 3] 0 d' : '[] 0 d'} ` + pts.map((p, i) => `${n2(p[0])} ${n2(Hh - p[1])} ${i ? 'l' : 'm'}`).join(' ') + ' S'); return api; },
    rect(x, y, w, h, col) { cur.push(`${rgb(col)} rg ${n2(x)} ${n2(Hh - y - h)} ${n2(w)} ${n2(h)} re f`); return api; },
    dot(x, y, r, col) { const k = r * 0.5523, Y = Hh - y; cur.push(`${rgb(col)} rg ${n2(x + r)} ${n2(Y)} m ${n2(x + r)} ${n2(Y + k)} ${n2(x + k)} ${n2(Y + r)} ${n2(x)} ${n2(Y + r)} c ${n2(x - k)} ${n2(Y + r)} ${n2(x - r)} ${n2(Y + k)} ${n2(x - r)} ${n2(Y)} c ${n2(x - r)} ${n2(Y - k)} ${n2(x - k)} ${n2(Y - r)} ${n2(x)} ${n2(Y - r)} c ${n2(x + k)} ${n2(Y - r)} ${n2(x + r)} ${n2(Y - k)} ${n2(x + r)} ${n2(Y)} c f`); return api; },
    bytes() {
      const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'], kids = [];
      for (const p of pages) { const body = p.join('\n'); objs.push(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`); objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${Hh}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${objs.length} 0 R >>`); kids.push(objs.length + ' 0 R'); }
      objs[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;
      let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'; const off = [];
      objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
      const x = out.length; out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`;
      const u = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255; return u;
    }
  };
  return api;
}
// Half an update: with the app.js of 104 or 105 there is no alertLines (nor repAt, nor longLine), and the PDF stopped there. The same two
// lines, in the same words: a PDF without them would not say that there was fever. (T-107u; from 106 on, app.js has its own)
function exAlertLines(from, to) {
  const good = r => typeof msTempOk === 'function' ? msTempOk(r.c) : r.c > 0, all = pdIn(pctx(), list('temp'), from, to).sort((a, b) => a.ts - b.ts), T = all.filter(good), F = T.filter(t => t.c >= 38), W = all.filter(r => !good(r)), D = pdIn(pctx(), list('nappy'), from, to).filter(r => r.d && r.col).sort((a, b) => a.ts - b.ts), R = COLS.filter(c => c[3]).map(c => [c[0], D.filter(r => r.col === c[0])]).filter(x => x[1].length), deg = r => dc(r.c, 1) + UM + ' °C', at = r => dmy(r.ts) + ' ' + hm(r.ts);
  return [tx('Febre ({v} ou mais): {a}', { v: '38' + UM + ' °C', a: F.length ? F.map(t => at(t) + ', ' + deg(t)).join('; ') : tr(T.length ? 'nenhuma registada' : 'sem temperaturas registadas') }) + (W.length ? ' (' + tr('por confirmar') + ': ' + W.map(deg).join('; ') + ')' : ''),
    tx('Fezes com cor de alerta: {a}', { a: R.length ? R.map(([c, a]) => tr(lab(c)) + ', ' + a.map(at).join('; ')).join('. ') : tr(D.length ? 'nenhuma registada' : 'sem cores registadas') })];
}
// mode: 'day' (the day on screen), 'week' (7 days) or, without it, the period chosen in Week. Every list is whole: what does not fit goes on to the next page.
function buildReport(mode) {
  const d = pdfDoc(), s = S(), now = Date.now(), P = repRange(mode), st = pdDays(pctx(), P.from, P.last), L = 40, R = d.W - 40, at = typeof repAt === 'function' ? repAt(P) : Math.max(Math.min(now, P.to - 1), Math.min(now, dobMs() ?? 0)), MUTE = [93, 91, 102], ACC = [86, 82, 211], END = d.H - 50;
  let y = 0;
  const foot = () => d.text(L, d.H - 28, `${tx('Registo feito pelos pais na app')}. ${tx('Apenas informativo')}. ${tx('Gerado a {a} às {b}', { a: dmy(now), b: hm(now) })}.`, 8, false, MUTE);
  const newPage = title => { d.page(); d.rect(0, 0, d.W, 6, ACC); d.text(L, 44, tr(title), 18, true); d.text(L, 62, d.wrap(s.dob ? tx('{a} · {b} · nascido a {c}', { a: s.name || tx('Bebé'), b: tr(ageText(at)), c: dmy(dobMs()) }) : `${s.name || tx('Bebé')} · ${tr(ageText())}`, 10, R - L)[0], 10, false, MUTE); foot(); y = 86; };
  const more = () => newPage('Resumo para a consulta (continuação)');
  const head = t => { if (y > d.H - 110) more(); d.text(L, y + 4, tr(t), 12, true, ACC); d.line(L, y + 10, R, y + 10, 0.6); y += 26; };
  const para = (t, size = 10, bold = false, col) => { for (const ln of d.wrap(t, size, R - L, bold)) { if (y > END) more(); d.text(L, y, ln, size, bold, col); y += size + 4; } };
  const date = t => dmy(t) + ' ' + hm(t);
  newPage('Resumo para a consulta');
  head(P.day ? dmy(P.last) : tx('Período: {a} a {b}', { a: dmy(P.from), b: dmy(P.last) }));
  const Oz = v => IMPERIAL ? U.oz(v) : dc(r1(v));
  // 1. what a doctor asks first
  head('Alertas'); for (const t of (typeof alertLines === 'function' ? alertLines : exAlertLines)(P.from, P.to)) para(t); y += 8;
  if (typeof sgList === 'function') { head('Alergias e doenças crónicas'); for (const t of sgList().map(sgLine)) para('• ' + t); if (!sgList().length) para(tr('sem registo')); y += 8; }
  // 2. every dose of the period, by medicine: day, hour and dose
  const doses = medDoses(P.from, P.to), cfg = s.meds.filter(m => m.on !== false && m.name && !doses.some(x => pdMedOf(x.r, m)));
  head('Medicação e vitaminas');
  if (!doses.length && !cfg.length) para(tx('Sem medicação registada neste período.'));
  for (const g of medGroups(doses)) {
    const it = g.a.map(x => `${date(x.ts)}   ${x.dose}${x.note ? '. ' + x.note : ''}`), wd = Math.max(...it.map(t => d.width(t, 9.5))) + 16, nc = Math.max(1, Math.min(3, Math.floor((R - L + 16) / wd)));
    if (y > END - 30) more();
    para(tx(g.a.length === 1 ? '{a}: {n} toma' : '{a}: {n} tomas', { a: g.name, n: g.a.length }), 10, true); y += 1;
    if (nc === 1) it.forEach(t => para(t, 9.5)); else for (let i = 0; i < it.length; i += nc) { if (y > END) more(); for (let k = 0; k < nc && i + k < it.length; k++) d.text(L + k * (R - L + 16) / nc, y, it[i + k], 9.5); y += 14; }
    y += 6;
  }
  for (const m of cfg) para(tx('{a}: sem tomas registadas neste período', { a: m.name }) + '.');
  y += 8;
  // 3. every measurement up to the last day of the period: value and percentile, with the age on that day
  const GR_ROWS = growthRows(P.to);
  if (GR_ROWS.length) {
    head('Crescimento'); const H = ['Idade', 'Data', 'Peso', 'Percentil', 'Comprimento', 'Percentil', 'PC', 'Percentil'].map(c => tr(c)), B = GR_ROWS.map(g => [g.age || '–', dmy(g.ts), ...g.c.flatMap(c => [c.t, c.p])].map(unitText)), w = H.map((h, k) => Math.max(d.width(h, 8.5, true), ...B.map(b => d.width(b[k], 9.5)))), gap = Math.min(24, (R - L - w.reduce((a, b) => a + b, 0)) / 7), X = w.map((_, k) => L + w.slice(0, k).reduce((a, b) => a + b + gap, 0));
    const gh = () => { H.forEach((h, k) => d.text(X[k], y, h, 8.5, true, MUTE)); y += 6; d.line(L, y, R, y, 0.5); y += 13; }; gh();
    for (const b of B) { if (y > END) { more(); gh(); } b.forEach((t, k) => d.text(X[k], y, t, 9.5)); y += 14; }
    y += 12;
  }
  // 4. the averages, and how many days they come from
  if (!P.day) { head('Por dia, em média'); const [a, ...b] = avgLines(st), Mn = k => pdMean(st, k).v, nd = pdMean(st, 'feeds').n; para(nd ? tx(nd === 1 ? 'De {n} dia completo com registos: {a} refeições · biberão {b} ml, peito {c} min · sono {d} · {e} xixi e {f} cocó' : 'De {n} dias completos com registos: {a} refeições · biberão {b} ml, peito {c} min · sono {d} · {e} xixi e {f} cocó', { n: nd, a: dc(r1(Mn('feeds'))), b: mlN(Mn('ml')), c: Math.round(Mn('breastMin')), d: dur(Mn('sleep')), e: dc(r1(Mn('wet'))), f: dc(r1(Mn('dirty'))) }) : a); for (const t of b) para(t, 8.5, false, MUTE); y += 8; }
  const qs = list('q').filter(q => !q.done);
  if (qs.length) { head('Perguntas para a consulta'); for (const q of [...qs].reverse()) para('• ' + q.text); y += 8; }
  // 5. the curves: the newest measurement at any age, the chart up to 6 months, then all of them
  const keys = Object.keys(WHO).filter(k => growthLast(k, P.to)), pend = typeof msPending === 'function' ? msPending() : [];
  if (keys.length || pend.length) {
    newPage('Curvas de crescimento'); let chart = false;
    if (pend.length) { para(msCount(pend.length) + ' ' + tr('O valor não é possível e não entra no gráfico.') + ' ' + pend.map(msLine).join('; ') + '.', 9.5, true); y += 6; }
    for (const key of keys) {
      const pts = growthPoints(key, P.to), far = Math.max((ageDays(at) || 0) / 30.4375, ...pts.map(p => p[0])), mx = far <= 6 ? 6 : far <= 12 ? 12 : 24, wh = WHO[key].d.slice(0, mx + 1), last = growthLast(key, P.to), u = key === 'kg' ? 'kg' : 'cm';
      if (y > (pts.length ? d.H - 250 : END - 20)) newPage('Curvas de crescimento');
      d.text(L, y + 4, uLabel(tr(WHO[key].l)), 12, true, ACC); y += 19;
      para(tx('Última medição: {a}, a {c}', { a: dc(last.v) + UM + ' ' + u, c: dmy(last.ts) }) + '. ' + tr(growthWhere(key, last)).replace(/^./, c => c.toUpperCase()) + '.', 9.5);
      if (!pts.length) { y += 8; continue; } chart = true;
      const x0 = L + 34, x1 = R - 28, top = y + 2, bot = y + 150, lo = Math.min(wh[0][0], ...pts.map(p => p[1])) * 0.97, hi = Math.max(wh[mx][4], ...pts.map(p => p[1])) * 1.02;
      const PX = m => x0 + m / (mx + mx / 12) * (x1 - x0), Y = v => top + (hi - v) / (hi - lo) * (bot - top);
      for (let m = 0; m <= mx; m += mx / 6) { d.line(PX(m), top, PX(m), bot, 0.4, [226, 224, 232]); d.text(PX(m) - 6, bot + 12, m + ' m', 8, false, MUTE); }
      for (const [t, v] of growthAxis(key, lo, hi)) { d.text(L, Y(v) + 3, dc(t), 8, false, MUTE); d.line(x0, Y(v), x1, Y(v), 0.3, [236, 234, 240]); }
      PCT.forEach((p, j) => d.poly(wh.map((r, m) => [PX(m), Y(r[j])]), j === 2 ? 1 : 0.6, [150, 148, 160], j !== 2));
      // the names of the curves, at least 8 apart: the short curves end close to each other
      let py = Infinity; PCT.forEach((p, j) => { py = Math.min(Y(wh[mx][j]) + 3, py - 8); d.text(PX(mx) + 4, py, 'P' + p, 7.5, false, MUTE); });
      d.poly(pts.map(p => [PX(p[0]), Y(p[1])]), 1.6, [207, 46, 46]); pts.forEach(p => d.dot(PX(p[0]), Y(p[1]), 2.6, [207, 46, 46]));
      y = bot + 32;
    }
    if (chart) para(tr(`Linhas cinzentas: curvas de crescimento da OMS para ${whoSex()} (percentis 3, 15, 50, 85 e 97). Pontos vermelhos: medições registadas.`), 8.5, false, MUTE);
  }
  if (!keys.length && y > d.H - 200) more(); else if (keys.length && y > d.H - 220) newPage('Resumo para a consulta (continuação)'); else if (keys.length) y += 14;
  // 6. the table of days: columns as wide as what is in them, header on every page
  head('Dia a dia');
  const NO = tx('sem registos'), rows = st.map(t => { const day = t.today ? tx('{a} (até agora)', { a: dmy(t.d0) }) : dmy(t.d0); return t.rec ? [day, t.feeds, Math.round(t.breastMin), Oz(t.ml), dur(t.sleep), dur(t.longest), t.wet, t.dirty, t.maxTemp != null ? unitText(dc(t.maxTemp, 1) + UM + ' °C') : ''].map(String) : [day, t.sleep ? tx('sem registos, além de {a} de sono que vinham da véspera', { a: dur(t.sleep) }) : NO]; });
  const M = k => pdMean(st, k), n = M('feeds').n, avg = n && !P.day ? [tx(n === 1 ? 'Média ({n} dia)' : 'Média ({n} dias)', { n }), dc(r1(M('feeds').v)), Math.round(M('breastMin').v), Oz(Math.round(M('ml').v)), dur(M('sleep').v), dur(M('longest').v), dc(r1(M('wet').v)), dc(r1(M('dirty').v)), ''].map(String) : null;
  const cols = ['Dia', 'Refeições', 'Peito (min)', IMPERIAL ? 'Biberão (oz)' : 'Biberão (ml)', 'Sono', 'Mais longo', 'Xixi', 'Cocó', 'Temp. máx.'].map(c => tr(c));
  let fs = 9.5, w; const measure = () => cols.map((c, k) => Math.max(d.width(c, fs - 1, true), ...rows.filter(x => x.length > 2 || !k).map(x => d.width(x[k], fs)), avg ? d.width(avg[k], fs, true) : 0));
  for (w = measure(); fs > 6 && w.reduce((a, b) => a + b, 0) + 8 * 6 > R - L; fs -= 0.5) w = measure();
  const gap = (R - L - w.reduce((a, b) => a + b, 0)) / 8, X = w.map((_, k) => L + w.slice(0, k).reduce((a, b) => a + b + gap, 0));
  const thead = () => { cols.forEach((c, k) => d.text(X[k], y, c, fs - 1, true, MUTE)); y += 6; d.line(L, y, R, y, 0.5); y += 13; };
  thead();
  rows.forEach((x, i) => { if (y > END) { more(); thead(); } if (i % 2 === 0) d.rect(L - 4, y - 10, R - L + 8, 15, [245, 244, 248]); if (x.length === 2) { d.text(X[0], y, x[0], fs); d.text(X[1], y, x[1], fs, false, MUTE); } else x.forEach((v, k) => d.text(X[k], y, v, fs)); y += 15; });
  d.line(L, y - 8, R, y - 8, 0.5); y += 4;
  if (avg) { if (y > END) { more(); thead(); } avg.forEach((v, k) => d.text(X[k], y, v, fs, true)); y += 16; }
  for (const t of [...(P.day ? [] : avgLines(st).slice(1)), ...(typeof longLine === 'function' ? longLine(st) : [])]) para(t, 8.5, false, MUTE);
  y += 12;
  const inP = k => pdIn(pctx(), list(k), P.from, P.to), asc = (a, b) => a.ts - b.ts;
  const sy = typeof saIn === 'function' ? saIn(P.from, P.to) : inP('sym'), ts = [...inP('temp'), ...sy].sort(asc);
  { head('Temperaturas e sintomas'); if (!sy.length && typeof saNone === 'function') para(saNone()); for (const r of ts) { const [a, b] = describeT(r); para(`${date(r.ts)}   ${a}${b ? ': ' + b : ''}`); } y += 8; }
  const stools = stoolLines(P.from, P.to);
  if (stools.length) { head('Cor das fezes'); for (const t of stools) para(t); y += 8; }
  const notes = inP('note').filter(r => (r.text || r.mood) && !(r.tp && typeof tuNote === 'function' && !tuNote(r))).sort(asc);
  if (notes.length) { head('Notas'); for (const r of notes) para(`${date(r.ts)}   ${r.mood ? tx('Humor: {a}', { a: tr(lab(r.mood)) }) + '. ' : ''}${r.text || ''}`); y += 8; }
  return d.bytes();
}
async function sharePdf(mode) {
  return pdfOut(buildReport(mode), `resumo-${dmy(repRange(mode).last).replace(/\//g, '-')}.pdf`, 'Resumo para a consulta');
}
// a PDF that is ready: to share on a phone, to save in a browser (also folha.js)
async function pdfOut(bytes, name, title) {
  const C = window.Capacitor;
  try {
    if (NATIVE && C && C.Plugins && C.Plugins.Filesystem && C.Plugins.Share) {
      let b = ''; for (let i = 0; i < bytes.length; i += 0x8000) b += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      const f = await C.Plugins.Filesystem.writeFile({ path: name, data: btoa(b), directory: 'CACHE' });
      await C.Plugins.Share.share({ title, url: f.uri }); return;
    }
    const file = new File([bytes], name, { type: 'application/pdf' });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && (IOS || /Android/i.test(navigator.userAgent))) { await navigator.share({ files: [file], title }); return; }
    if (NATIVE) return toast('Nesta versão não foi possível criar o PDF: usa o resumo em texto');
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); toast('PDF criado');
  } catch (e) { if (!e || e.name !== 'AbortError') toast('Não foi possível criar o PDF: usa o resumo em texto'); }
}

const EXTRA_ACTIONS = {
  voice() { voiceStart(); },
  handok() { handFrom = 0; render(true); },
  pdf(d) { sharePdf(d && d.v); },
  bag(d) {
    const b = recs.get(d.id); if (!b) return; const l = bagLoc(b), st = bagState(b);
    openSheet(`<h3>${esc(dc(b.ml))}${UM} ml · ${STASH_LOC[l]}<button class="btn sm" data-a="close">Fechar</button></h3>
      <p class="mute">Extraído a ${dmy(b.ts)} às ${hm(b.ts)}. ${st === 'exp' ? 'Já passou o prazo de referência.' : 'Usar até ' + dmy(bagEnd(b)) + (l === 'freezer' ? '' : ' às ' + hm(bagEnd(b))) + '.'}</p>
      <button class="btn xl wide" style="--c:var(--pump);margin-bottom:.6rem" data-a="baguse" data-id="${esc(b.id)}" data-v="used">Usei este leite</button>
      <div class="row">${l === 'fridge' ? `<button class="btn" style="flex:1" data-a="baguse" data-id="${esc(b.id)}" data-v="freezer">Passei para o congelador</button>` : ''}${l === 'freezer' ? `<button class="btn" style="flex:1" data-a="baguse" data-id="${esc(b.id)}" data-v="thawed">Descongelei</button>` : ''}<button class="btn" style="flex:1" data-a="baguse" data-id="${esc(b.id)}" data-v="disc">Deitei fora</button></div>
      <button class="btn sm" style="margin-top:.8rem" data-a="edit" data-id="${esc(b.id)}">Editar</button>`);
  },
  baguse(d) {
    const b = recs.get(d.id); if (!b) return; const now = Date.now(); document.body.classList.remove('open');
    if (d.v === 'used') { put({ ...b, used: now }); toast('Marcado como usado', b.id, true); }
    else if (d.v === 'disc') { put({ ...b, used: now, disc: true }); toast('Marcado como deitado fora', b.id, true); }
    else { put({ ...b, loc: d.v, locTs: now }); toast(d.v === 'freezer' ? 'Passou para o congelador' : 'Descongelado: usar em 24 horas', b.id, true); }
    haptic();
  }
};

// ---------- beta: the test copy lives under /beta/ with its own storage ----------
const BETA = /\/beta\//.test(location.pathname);
// what is still only in the test version (Gemini Nano, learning from corrections): under /beta/, and in the tests (local server)
const TEST_ONLY = () => BETA || /^(127\.0\.0\.1|localhost)$/.test(location.hostname);

// ---------- read-only mode for relatives ----------
const VIEWER = () => LS.get('viewer', false) === true;
// (version 103) a visitor still on the old GitHub sync: told that it is not encrypted and whom to ask for a new invite
const ghViewWarnHtml = () => syncCfg && !syncCfg.cloud ? `<div class="alert amber" style="margin-top:.6rem"><b>A sincronização por GitHub envia os registos sem cifra</b>Pede a quem te convidou um convite novo, da família cifrada.</div>` : '';
const VIEW_OK = new Set(['tab', 'tabhist', 'sub', 'asub', 'gtopic', 'gtab', 'day', 'close', 'settheme', 'setsize', 'urgent', 'kb', 'ask', 'askex', 'askclear', 'totips', 'syncnow', 'summary', 'sumcopy', 'sumshare', 'sumdl', 'pdf', 'hideinstall', 'install', 'viewleave', 'viewleaveok', 'who', 'viewer', 'viewjoin', 'setme', 'chip']);
function viewerHome() {
  const calm = typeof tuCalm === 'function' && tuCalm(), now = Date.now(), t = dayStats(day0(now)), rs = running('sleep'), rf = running('feed'), lf = list('feed')[0], ls = list('sleep').find(x => x.end), lw = list('nappy').find(n => n.w), ld = list('nappy').find(n => n.d), lt = (typeof msTemps === 'function' ? msTemps() : list('temp'))[0];
  const stat = (k, l, v, s) => `<div class="stat" style="--c:var(--${k})"><div class="l">${ic(k)}${l}</div><div class="v">${v}</div><div class="s">${s}</div></div>`;
  const ago = ts => `<span data-ago="${ts}"></span>`, ev = dayEvents(day0(now)).slice(0, 12);
  const gp = rs ? `Está a dormir há ${dur(now - rs.ts)}` : rf ? 'Está a mamar agora' : ls ? `Está acordado há ${dur(now - ls.end)}` : 'Ainda sem registos';
  return (ASK_ON() ? `<button class="btn wide askbtn" data-a="askopen" aria-haspopup="dialog">${ic('chat')}Perguntar</button>` : '') + `<p class="gp">${gp}<small>${lf ? 'Comeu há ' + dur(now - lf.ts) : ''}</small></p><div class="alert info" role="status"><b>Modo só de leitura</b>${syncCfg ? (syncSt.last ? 'Atualizado às ' + hm(syncSt.last) + '.' : 'A carregar os registos…') : 'Sem ligação aos registos.'} Aqui só se vê, não se regista.</div>${ghViewWarnHtml()}${syncWarnHtml()}
    ${rf ? `<div class="run" style="--c:var(--feed)"><div class="t"><span>A mamar agora</span><b data-t0="${rf.ts}"></b></div></div>` : ''}${rs ? `<div class="run" style="--c:var(--sleep)"><div class="t"><span>A dormir desde as ${hm(rs.ts)}</span><b data-t0="${rs.ts}"></b></div></div>` : ''}
    <div class="grid2">${stat('feed', 'Última refeição', lf ? agoH(lf.ts) : '<span class="none">Ainda sem registos</span>', lf ? esc(describe(lf)[0]) + ' · ' + hm(lf.ts) : 'Sem registos')}${stat('sleep', rs ? 'A dormir há' : 'Acordado há', rs ? ago(rs.ts) : ls ? ago(ls.end) : '<span class="none">Ainda sem registos</span>', ls ? 'último sono: ' + dur(ls.end - ls.ts) : 'Sem registos')}
    ${stat('nappy', 'Última fralda', lw || ld ? agoH(Math.max(lw ? lw.ts : 0, ld ? ld.ts : 0)) : '<span class="none">Ainda sem registos</span>', calm ? '' : `Hoje: ${t.wet} xixi, ${t.dirty} cocó`)}${stat('temp', 'Temperatura', lt && now - lt.ts < DAY ? dc(lt.c, 1) + UM + ' °C' : '<span class="none">Ainda sem registos</span>', lt && now - lt.ts < DAY ? 'às ' + hm(lt.ts) : 'Sem medições hoje')}</div>
    <h2>Hoje</h2>${calm ? '' : `<div class="card count"><div><b>${t.feeds}</b><span>${t.feeds === 1 ? 'refeição' : 'refeições'}</span></div><div><b>${dur(t.sleep)}</b><span>sono</span></div><div><b>${t.wet} / ${t.dirty}</b><span>xixi / cocó</span></div><div><b>${dc(+(+t.ml).toFixed(2)) + UM}</b><span>ml biberão</span></div></div>`}
    <div class="card">${ev.length ? `<ul class="tl ro">${ev.map(r => tlRow(r)).join('')}</ul>` : '<div class="empty">Ainda sem registos hoje.</div>'}</div>`;
}
function viewerSettings() {
  const th = LS.get('theme', 'auto'), sz = LS.get('size', '');
  const seg = (act, cur, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-a="${act}" data-v="${v}" class="${cur === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  return aboutCard() + (typeof foBtn === 'function' ? foBtn() : '') + `<h2>Este telemóvel</h2><div class="card"><button class="btn wide" data-a="cores" aria-haspopup="dialog" style="margin-bottom:.9rem">Cores da app</button><div class="f"><span>De noite</span>${seg('settheme', th, [['auto', 'Automático'], ['night', 'Sempre'], ['day', 'Nunca']])}</div><div class="f"><span>Tamanho do texto</span>${seg('setsize', sz, [['', 'Normal'], ['l', 'Grande'], ['xl', 'Muito grande']])}</div>${typeof tuOffHtml === 'function' ? tuOffHtml() : ''}</div>
    <h2>Modo só de leitura</h2><div class="card"><p>${syncCfg ? (syncCfg.cloud ? 'A ver os registos da família.' : 'A ver os registos de <code>' + esc(syncCfg.repo) + '</code>.') : 'Sem ligação.'} ${syncSt.err ? 'Erro: ' + esc(syncSt.err) : syncSt.last ? 'Atualizado a ' + dmy(syncSt.last) + ' às ' + hm(syncSt.last) + '.' : ''}</p>${paSeeHtml()}<div class="row"><button class="btn sm pri" data-a="syncnow">Atualizar agora</button><button class="btn sm" data-a="viewleave">Sair e apagar os dados deste telemóvel</button></div>${ghViewWarnHtml()}${typeof cloudEraseHtml === 'function' ? cloudEraseHtml() : ''}</div>`;
}

// ---------- daily backup in the data repo (backups/YYYY-MM-DD.json, newest 14 kept) ----------
const backupDay = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
async function backupMaybe() {
  const day = backupDay(); if (!syncCfg || syncCfg.cloud || VIEWER() || LS.get('lastBackup', '') === day) return;
  const live = [...recs.values()]; if (!live.some(r => EVENT_KINDS.includes(r.k) && !r.x)) return;
  const body = '[\n' + live.map(r => JSON.stringify(r)).join(',\n') + '\n]\n';
  const r = await gh(`/contents/backups/${day}.json`, { method: 'PUT', body: JSON.stringify({ message: `backup ${day}`, content: b64e(body) }) });
  if (!r.ok && r.status !== 422 && r.status !== 409) return;   // 422: the other phone already saved today's copy
  LS.set('lastBackup', day);
  try { const l = await gh('/contents/backups'); if (l.ok) { const old = (await l.json()).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f.name)).sort((a, b) => a.name < b.name ? 1 : -1).slice(14); for (const f of old.slice(0, 5)) await gh(`/contents/backups/${f.name}`, { method: 'DELETE', body: JSON.stringify({ message: `remove old backup ${f.name}`, sha: f.sha }) }); } } catch (e) { }
}
async function backupList() { const l = await gh('/contents/backups'); if (l.status === 404) return []; if (!l.ok) throw new Error('GitHub ' + l.status); return (await l.json()).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f.name)).map(f => f.name.slice(0, 10)).sort().reverse(); }
async function backupRestore(day) {
  if (!/^\d{4}-\d\d-\d\d$/.test(day)) return 0;
  const r = await gh(`/contents/backups/${day}.json`, { headers: { Accept: 'application/vnd.github.raw+json' } }); if (!r.ok) throw new Error('GitHub ' + r.status);
  const arr = JSON.parse(await r.text()); if (!Array.isArray(arr)) throw new Error('Cópia inválida');
  svCopy('importar'); // what is here now, before it goes back (the text is taken at once)
  let n = 0; const now = Date.now(), touched = new Set();
  for (const r0 of arr) { const r = clean(r0); if (!r) continue; const l = recs.get(r.id); if (l && JSON.stringify({ ...l, u: 0, vt: 0 }) === JSON.stringify({ ...r, u: 0, vt: 0 })) continue; r.u = now; recs.set(r.id, r); touched.add(bucketOf(r)); n++; }
  cache = {}; touched.forEach(b => { persist(b); touch(b); }); return n;
}
function backupInviteHtml() {
  return `<h2>Cópias de segurança</h2><div class="card"><p>Uma vez por dia, a app guarda uma cópia de todos os registos no repositório de dados e mantém as últimas 14.</p><small>${LS.get('lastBackup', '') ? 'Última cópia feita por este telemóvel: ' + LS.get('lastBackup', '').split('-').reverse().join('/') + '.' : 'Este telemóvel ainda não fez nenhuma cópia.'}</small><div class="row" style="margin-top:.7rem"><button class="btn sm" data-a="backups">Ver e repor cópias</button></div></div>`;
}
Object.assign(EXTRA_ACTIONS, {
  viewer() { openSheet(`<h3>Só ver<button class="btn sm" data-a="who">Voltar</button></h3><p class="mute">Cola o código de convite que te enviaram. Se não o tens, pede-o ao Pai ou à Mãe: na app deles está em Mais, Família e partilha.</p><p class="mute">Se também vais registar, volta atrás e escolhe quem és.</p><label class="f"><span>Código de convite</span><input type="text" id="view-code" placeholder="AV2…" autocomplete="off" autocapitalize="off" value="${esc(invDraft)}"></label><button class="btn pri wide" data-a="viewjoin">Entrar</button>`); },
  async viewjoin() {
    const el = $('#sheet #view-code'); if (!el) return; invDraft = el.value.trim(); invView = true; const code = paCode(invDraft); paSay(el, null);
    if (code && await cloudJoin(code, true)) return;
    const w = paWhy(invDraft); paSay(el, w); toast(w[1] === GH_GONE ? GH_GONE : 'Esse código não é válido');
  },
  viewleave() { openSheet(`<h3>Sair do modo só de leitura?<button class="btn sm" data-a="close">Fechar</button></h3><p>Os registos guardados neste telemóvel são apagados. Para voltar a ver, é preciso o código de convite.</p><button class="btn red wide" data-a="viewleaveok">Sair e apagar</button>`); },
  async viewleaveok() { const f = bkState().mode === 'folder' && bkFolderOk() && !bkOthers().length; await bkKeyDrop(bkId()); if (f) bkFolder('forget').catch(() => { }); await svWipe(LS.pre); LS.off = true; try { const pre = LS.pre; Object.keys(localStorage).filter(k => k.startsWith(pre)).forEach(k => localStorage.removeItem(k)); } catch (e) { }
    const l = profIds().filter(x => x !== PROFILE); if (PROFILE && !DEMO && l.length) { profSave(l); return profGo(l[0]); } // opened beside another baby: back to that one
    hLeave(() => location.reload()); },
  async backups() {
    openSheet(`<h3>Cópias de segurança<button class="btn sm" data-a="close">Fechar</button></h3><p class="mute" id="bk-msg">A procurar…</p><div id="bk-list"></div>`);
    try { const ds = await backupList(); const m = $('#bk-msg'), l = $('#bk-list'); if (!m) return; m.textContent = tr(ds.length ? 'Repor uma cópia traz de volta os registos tal como estavam nesse dia. Os registos feitos depois mantêm-se.' : 'Ainda não há cópias. A primeira é feita na próxima sincronização.'); l.innerHTML = ds.map(d => `<button class="btn wide" style="margin-bottom:.5rem;justify-content:space-between" data-a="backupask" data-v="${d}"><span>${d.split('-').reverse().join('/')}</span><span class="mute">Repor</span></button>`).join(''); trDom(l); } catch (e) { const m = $('#bk-msg'); if (m) m.textContent = 'Não foi possível ler as cópias: ' + (e.message || 'sem ligação'); }
  },
  backupask(d) { if (!/^\d{4}-\d\d-\d\d$/.test(d.v)) return; openSheet(`<h3>Repor a cópia de ${d.v.split('-').reverse().join('/')}?<button class="btn sm" data-a="backups">Voltar</button></h3><p>Os registos alterados ou apagados depois desse dia voltam ao estado em que estavam. Os registos novos, feitos depois, mantêm-se. A alteração é enviada para o outro telemóvel.</p><button class="btn pri wide" data-a="backupdo" data-v="${d.v}">Repor esta cópia</button>`); },
  async backupdo(d) { try { const n = await backupRestore(d.v); document.body.classList.remove('open'); render(true); toast(n ? bkDone(n) : 'Já estava tudo igual a essa cópia'); syncNow(); } catch (e) { toast('Não foi possível repor: ' + (e.message || 'sem ligação')); } }
});

// ---------- "what this app does": a short tour ----------
const ABOUT = [
  ['feed', 'Registar em 1 ou 2 toques', 'Peito com cronómetro por lado, biberões, sono, fraldas, temperatura, medicação, extração e notas. Tudo fica com a hora e com quem registou, e pode ser corrigido depois.'],
  ['hist', 'Ver o dia de relance', 'Hoje mostra há quanto tempo foi a última refeição, o sono e a fralda. O Diário tem a linha do tempo de cada dia, uma barra das 24 horas e os gráficos.'],
  ['spark', 'Assistente', 'Dá sugestões a partir dos registos (próxima refeição, sinais de sono, peso, vitamina D), responde a perguntas e tem um guia com 37 temas. Funciona só no telemóvel e não faz diagnósticos.'],
  ['health', 'Saúde', 'Curvas de crescimento da OMS, consultas e vacinas, perguntas para o pediatra, marcos do desenvolvimento e reserva de leite com prazos.'],
  ['temp', 'Avisos de segurança', 'Alerta para febre, poucas fraldas molhadas, cor das fezes e intervalos longos sem comer, com botões para ligar ao SNS 24 e ao 112.'],
  ['note', 'Partilha entre os pais', 'Os dois telemóveis veem os mesmos registos. Ao voltar, a app resume o que o outro registou. Há ainda um modo só de leitura para avós e familiares.'],
  ['chart', 'Para a consulta', 'Resumo do período que escolheres, em texto ou PDF, com os gráficos de crescimento.'],
  ['med', 'Seguro e sem rede', 'Funciona sem internet e sincroniza depois. Os dados ficam no telemóvel e num repositório privado, com cópia de segurança diária.']
];
const ABOUT_MORE = ['Registo por voz (Chrome no Android): toca no microfone e diz "fralda xixi" ou "biberão de 90".', 'Na app Android (APK): lembretes com a app fechada e widget de registo rápido no ecrã do telemóvel.', 'Modo noturno automático das 21:00 às 07:00, ainda mais escuro de madrugada.', 'Tamanho do texto ajustável nas Definições.'];
function aboutCard() { return `<button class="card aboutc" data-a="about"><span class="d">${ic('spark')}</span><span class="b"><b>O que esta app faz</b><span>Um resumo rápido das funcionalidades.</span></span><span class="chev" aria-hidden="true">›</span></button>`; }
EXTRA_ACTIONS.about = () => openSheet(`<h3>O que esta app faz<button class="btn sm" data-a="close">Fechar</button></h3>
  <ul class="aboutl">${ABOUT.map(([k, t, x]) => `<li><span class="d" style="--c:${colOf(k === 'hist' || k === 'spark' || k === 'health' || k === 'chart' ? 'sleep' : k)}">${ic(k)}</span><span><b>${t}</b>${x}</span></li>`).join('')}</ul>
  <h4>Também dá para</h4><ul class="flags">${ABOUT_MORE.map(x => `<li>${x}</li>`).join('')}</ul>
  <p class="mute">Orientação geral, não substitui o pediatra nem o SNS 24.</p>`);
VIEW_OK.add('about');

// ---------- language and country ----------
function langCountryHtml() {
  const lang = langGet(), cc = LS.get('country', 'auto'), c = EM(), auto = COUNTRIES[autoCountry()];
  return `<h2>Língua e país</h2><div class="card">
    <label class="f"><span>Língua</span><select data-lc2="lang" data-notr><option value="auto"${lang === 'auto' ? ' selected' : ''}>Auto (${esc(LANGS[autoLang()])})</option>${Object.keys(LANGS).map(k => `<option value="${k}"${lang === k ? ' selected' : ''}>${esc(LANGS[k])}</option>`).join('')}</select></label>
    <label class="f"><span>Unidades</span><select data-lc2="units"><option value="auto"${LS.get('units', 'auto') === 'auto' ? ' selected' : ''}>Auto</option><option value="m"${LS.get('units', 'auto') === 'm' ? ' selected' : ''}>Métrico (ml, kg, °C)</option><option value="i"${LS.get('units', 'auto') === 'i' ? ' selected' : ''}>Imperial (oz, lb, °F)</option></select></label>
    <label class="f"><span>País onde estás</span><select data-lc2="country" data-notr><option value="auto"${cc === 'auto' ? ' selected' : ''}>Auto (${esc(auto.n)})</option>${Object.keys(COUNTRIES).map(k => `<option value="${k}"${cc === k ? ' selected' : ''}>${esc(COUNTRIES[k].n)}</option>`).join('')}</select></label>
    <p style="margin:0"><b data-t>${esc(tx('Emergência: {a}', { a: c.e + (c.alt ? ' · ' + c.alt : '') }))}</b>${c.health ? '<br><span data-t>' + esc(tx('Linha de saúde: {a}', { a: c.health[0] + (c.health[0] === c.health[1] ? '' : ' · ' + c.health[1]) })) + '</span>' : ''}</p>
    <small style="display:block;margin-top:.4rem">${c.unsure ? 'Não reconheci o país pelo fuso horário do telemóvel. O 112 funciona em muitos países, mas confirma o número de emergência local.' : 'O país é detetado pelo fuso horário do telemóvel, sem usar a localização. Em viagem, a app mostra o número de emergência desse país.'}${countryCode() !== 'PT' ? ' O calendário de consultas e vacinas é o português.' : ''}</small></div>`;
}
// What to tell the operator: read aloud, nothing is sent anywhere.
function emergencyLines() {
  const now = Date.now(), s = S(), L = [], age = ageDays(), w = weightPoints(), lf = list('feed')[0];
  const when = t => (day0(t) === day0(now) ? tr('hoje') : day0(t) === pdDayAdd(now, -1) ? tr('ontem') : dmy(t)) + ' ' + tr('às ' + hm(t));
  L.push(['Bebé', tr(s.name || 'Bebé') + (age != null ? ', ' + tr(ageText()) : '')]);
  const E = typeof saPhone === 'function' ? saPhone(when) : { no: '', sym: list('sym').map(r => r.text).join('; '), temp: '', med: '', alg: '' }; // (symptoms, temperatures and medicines by hour, and what is not recorded: saude.js)
  L.push(['Peso', w.length ? dc(w[w.length - 1].kg) + UM + ' kg' : E.no], ['Sintomas registados', E.sym], ['Última temperatura', E.temp]); if (E.temps) L.push(['Temperaturas em 48 horas', E.temps]);
  L.push(['Medicação nas últimas 24 horas', E.med], ['Alergias e doenças crónicas', E.alg], ['Última refeição', lf ? `${tr(describe(lf)[0])}, ${when(lf.ts)}` : E.no]);
  const np = list('nappy').filter(n => now - n.ts < DAY); L.push(['Fraldas com xixi em 24 horas', np.length ? String(np.filter(n => n.w).length) : E.no]);
  return L;
}
Object.assign(EXTRA_ACTIONS, {
  emcard() {
    const c = EM();
    openSheet(`<h3>O que dizer ao telefone<button class="btn sm" data-a="close">Fechar</button></h3>
      <div class="row" style="margin-bottom:.8rem"><a class="btn red" style="flex:1" href="tel:112">Ligar 112</a><a class="btn red" style="flex:1" href="tel:808242424">SNS 24 · 808 24 24 24</a></div>
      <p class="mute">Diz primeiro onde estás e o que se passa. Depois, se pedirem:</p>
      <ul class="eml">${emergencyLines().map(([k, v]) => `<li><small>${k}</small><b data-notr>${esc(v)}</b></li>`).join('')}</ul>
      <div class="card" style="margin-top:.8rem"><b>Onde estás</b><p class="mute" id="em-loc" style="margin:.3rem 0 .6rem">Ao ligar para o número de emergência, o telemóvel costuma enviar a localização automaticamente. Diz na mesma a morada, o andar e um ponto de referência.</p><button class="btn sm" data-a="emloc">Mostrar as minhas coordenadas</button></div>
      <p class="mute" style="margin-top:.8rem">Esta informação fica só neste ecrã. A app não a envia a ninguém.</p>`);
  },
  emloc() {
    const el = $('#em-loc'); if (!el) return; if (!navigator.geolocation) { el.textContent = tr('A localização não está disponível neste telemóvel.'); return; }
    el.textContent = tr('A obter a localização…');
    navigator.geolocation.getCurrentPosition(p => { const e = $('#em-loc'); if (e) e.textContent = `${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)} (± ${Math.round(p.coords.accuracy)} m)`; }, () => { const e = $('#em-loc'); if (e) e.textContent = tr('Não foi possível obter a localização. Diz a morada ao operador.'); }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }
});
VIEW_OK.add('emcard'); VIEW_OK.add('emloc');
document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.lc2; if (!k) return; if (stuck()) return; if (k === 'lang') langSet(e.target.value); else LS.set(k, e.target.value); hLeave(() => location.reload()); });
// Questions and voice commands in other languages are mapped to their Portuguese form first.
function qCanon(q) { const m = Q_L[LANG]; if (!m) return q; const n = String(q).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); for (const [re, pt] of m.q || []) if (re.test(n)) return pt + (m.yest && m.yest.test(n) ? ' ontem' : '') + ' ' + (n.match(/\d+ ?h/) || [''])[0]; return q; }
function vCanon(raw) { const m = Q_L[LANG]; if (!m) return raw; const n = String(raw || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); for (const [re, pt] of m.v || []) { const x = re.exec(n); if (x) return pt.replace('$n', (n.match(/\d+(?:[.,]\d)?/) || [''])[0]).replace('$rest', String(raw).trim().replace(/^\S+[:\s]*/, '')); } return raw; }

// ---------- first run, demo, what's new, feedback ----------
const APP_VER = 108;
// Newest first. One short line per change; shown once after an update.
const NEWS = [
  [107, ["Cronómetros novos para peito, sono, bruços, tirar leite e biberão, cada lado com o seu tempo, com pausa, hora de início que se acerta e «Anular». Continuam certos com a app fechada", "Hoje mostra o dia num arco, com o sono, a próxima refeição prevista e um só botão grande. Escolhe a cor em Mais › Cores da app: cada telemóvel tem a sua, e de noite escurece sozinha se quiseres", "A semana num só quadro, no Diário › Gráficos: sete dias lado a lado, com sono, refeições e fraldas. Um dia incompleto não entra na média", "A voz também começa, troca, pausa e termina os cronómetros"]],
  [106, ["Gráficos novos no Diário: quanto e quando comeu e dormiu, fraldas e temperatura, por dia, 7 dias ou 30 dias. Toca num valor para o ver e desliza para o período anterior. As curvas de crescimento vão agora até aos 24 meses e explicam o percentil numa frase", "Gráficos e resumos também por 14 dias e desde a última consulta. A temperatura traz as tomas de medicação por baixo, e o intervalo entre refeições mostra cada intervalo", "PDF para o pediatra por outra ordem: alertas, medicação, crescimento com percentis, médias, curvas e dia a dia. O resumo abre com seis linhas, e cada uma leva ao seu gráfico", "O botão para ligar ao 112 vem primeiro na ajuda urgente, os erros aparecem junto do campo, nada fica cortado com letra grande, e a app pergunta quando uma mamada passa dos 90 minutos"]],
  [105, ["O ditado percebe melhor o português de todos os dias, com frases de pais e avós. O que não perceber fica em Mais › Ajuda › «Palavras não percebidas», para poderes copiar. Água e chá passam a ficar como nota, e uma queda também", "Caixa negra em Mais › Ajuda: os erros e o que a app fez, com um código para cada um, para se perceber depressa o que falhou. Não guarda registos, nomes nem o que ditas, e só sai do telemóvel se carregares em Copiar ou Partilhar"]],
  [104, ["Um peso escrito em gramas no campo dos quilos já não fica guardado assim: a app pergunta «Querias dizer 2,715 kg?». O mesmo para o comprimento e o perímetro cefálico. Um valor antigo que não seja possível aparece num aviso, com «Corrigir», e não estraga o gráfico.", "O PDF, o resumo e a ligação para o pediatra levam toda a medicação, com dose, data e hora. Podes escolher 7 dias, 30 dias ou as datas.", "As médias contam só os dias completos com registos, e dizem quantos foram. Hoje aparece à parte, como «até agora».", "O assistente respeita o nome do medicamento e percebe «último mês», «em novembro» ou «últimos 10 dias». Se tiver dúvidas, pergunta em vez de adivinhar.", "Se disseres ou escreveres que o bebé bebeu lixívia ou detergente, ou engoliu uma pilha, a app mostra logo o número de emergência.", "Se uma frase tiver mais do que ficou nos registos, a app diz o que falta antes de guardares."]],
  [103, ["A sincronização antiga por GitHub já não pode ser ligada: envia os registos sem cifra. Quem ainda a usa vê um aviso e o botão «Passar para a família cifrada», que envia todos os registos cifrados, confirma no servidor que estão lá todos e só então desliga o GitHub.", "Apagar um registo pede sempre confirmação e tem «Anular». O que apagas fica 30 dias em Mais › Dados e privacidade › Recuperar dados. A app passa a guardar neste telemóvel uma cópia por dia, uma antes de cada atualização e uma antes de importar e, se faltarem registos ao abrir, propõe recuperá-los. Antes de ligar a família, a conta Google ou a ligação para o pediatra, a app diz o que sai do telemóvel.", "Um registo feito mesmo antes de o telemóvel se desligar ou de a app ser fechada à força já não se perde."]],
  [102, ["Podes apagar do servidor a conta criada com o Google e o acesso com nome e frase (Mais › Família e partilha). Uma cópia de segurança de outro bebé já não entra sem aviso. Ao ditar, «vinte e uma gotas» regista 21 gotas (antes ficava 1)"]],
  [101, ["Com dois bebés no mesmo telemóvel, cada um tem as suas cópias de segurança cifradas na mesma pasta, sem apagar as do outro. No browser, se a chave das cópias desaparecer, a app avisa logo em Hoje."]],
  [100, ["Mais › Ajuda › Diagnóstico do servidor: mostra se o servidor tem tudo o que esta versão precisa e, se faltar alguma coisa, o que é e o que fazer. A app continua a funcionar com o servidor desatualizado ou sem ligação."]],
  [99, ["Cópia de segurança cifrada, sem conta Google: em Mais › Dados e privacidade escolhes uma palavra-passe e, na app Android, uma pasta do telemóvel. A app faz uma cópia por dia e a cada 20 registos, e guarda as 7 mais recentes. No browser, a cópia é um ficheiro descarregado, com um lembrete por semana. Repor nunca duplica registos. Na voz, dois biberões ditos na mesma frase sem «ml» («120 de leite materno e 30 de leite artificial») ficam os dois guardados."]],
  [98, ["Mais fácil de usar: as folhas fecham a deslizar para baixo; o teclado dos números tem vírgula; junto à hora há «agora mesmo» e «há 5, 10, 15 ou 30 min»; o último lado, volume, leite e tipo de fralda aparecem como sugestão, sem ficarem escolhidos; o botão Guardar fica sempre à vista; e, em Mais › Este telemóvel, podes manter o ecrã ligado enquanto um cronómetro conta."]],
  [97, ["Dois valores na mesma frase ficam cada um no seu sítio: «mamou 10 minutos na esquerda e 5 na direita», «120 ml de leite materno e 30 ml de leite artificial», duas temperaturas ou dois medicamentos com as suas horas. Os sólidos guardam as gramas. Quando a hora e a quantidade se podem ouvir de duas maneiras («às nove e quarenta e quatro ml»), ficam a amarelo para confirmares."]],
  [96, ["Frases curtas com a mesma ação dita duas ou três vezes (por exemplo, dois biberões com valores ou horas diferentes) dão um registo por ação; «xixi e cocó» continua a ser uma só fralda. Na gravação contínua, «Pode ser o mesmo registo» só desaparece quando valores e horas ditas são diferentes, ou com «outra vez»."]],
  [95, ["Correções do teste no Pixel: o que já deu um registo nunca aparece também em «Não percebi»; «Pode ser o mesmo registo» só quando nada distingue os dois; nenhuma resposta vem escolhida sem ter sido dita; «Que leite nos dois biberões?» numa só pergunta; «depois» sem hora fica «depois das 07:00»; nomes de medicamentos com a grafia certa; sem a voz offline da Google, a voz sem internet. A Parte B passa a estar também no live."]],
  [94, ["Atualizações sem perguntar: a versão nova do site aplica-se sozinha quando abres a app ou voltas a ela, nunca a meio de um registo ou de uma gravação. No Android 12 ou mais recente, depois da primeira atualização feita pela app, as seguintes podem instalar-se sozinhas em Wi-Fi."]],
  [93, ["Registos por voz: nada é guardado sem ter sido dito. Uma correção na mesma frase («3 ml de paracetamol, não, 4 ml») troca só o valor. Uma hora dita depois de um valor fica nessa ação, a amarelo, até a família confirmar o padrão duas vezes."]],
  [92, ["Gravações longas: quando há duas ações parecidas seguidas, ficam as duas a amarelo em vez de se perder uma. Horas de ontem à noite ditas de manhã já não pedem confirmação."]],
  [91, ["Na versão de testes, a primeira vez que usas o microfone sem internet, a app oferece a voz sem internet e descarrega-a quando a internet voltar. A voz sem internet dá várias hipóteses e a app escolhe a mais provável."]],
  [90, ["Na versão de testes, podes corrigir a falar na confirmação: «não, foi às dez», «foi na direita», «eram 90» ou «tira a fralda». Funciona no modo mãos livres e com o botão «Corrigir a falar»."]],
  [89, ["Na versão de testes, a app aprende com as tuas correções: depois de corrigires a mesma palavra 2 vezes, passa a corrigi-la sozinha. Vês e apagas o que aprendeu em Mais › Ajuda › Reparações aprendidas."]],
  [88, ["Na versão de testes, um modelo de frases de bebé corrige palavras mal ouvidas, coladas ou partidas pelo contexto. As palavras corrigidas ficam sublinhadas e um toque devolve o que foi ouvido."]],
  [87, ["Versão de testes: o reconhecimento dá várias hipóteses e a app escolhe a melhor. Na confirmação, as palavras com outra leitura possível ficam sublinhadas: toca para escolher."]],
  [86, ["Microfone corrigido em telemóveis onde parava ao fim de 1 segundo: tenta logo outra vez sem extras e lembra-se. A gravação contínua já não para com pausas. Sem voz offline da Google, oferece a voz sem internet."]],
  [85, ["Compreensão avançada (Gemini Nano) também no live, só nos telemóveis que a suportam. Nos outros, tudo fica como antes."]],
  [84, ["Conversas longas: o estado do bebé (\"esteve rabugento\", \"chorou muito\") fica sempre como nota, com a sua hora. Um valor ou uma hora entre duas ações fica a amarelo com \"Este valor é de qual registo?\". Ações iguais seguidas, cada uma com a sua hora, já não se juntam."]],
  [83, ["Voz: a hora dita no início (\"há 40 minutos esteve contente, fralda com xixi\") vale também para a nota, não só para a ação a seguir."]],
  [82, ["Voz: com duas quantidades na mesma frase, a dose do medicamento é a que está junto dele; a outra fica destacada para confirmar. \"Às uma uma hora\" já não vira uma duração de uma hora."]],
  [81, ["Versão de testes: Gemini Nano e aprender com as correções continuam só aqui; o live passa a ter a gravação a falar."]],
  [80, ["Confirmação: um valor deduzido e uma hora em dúvida aparecem a amarelo, cada um com a sua explicação."]],
  [79, ["Gravação contínua: a mesma frase dita duas vezes fica duas vezes, uma gaguez como \"poo pooped\" já não dá duas fraldas e \"às 18 horas\" nunca passa a ser uma duração."]],
  [78, ["Registo a falar: \"acho eu\" ou um \"deu\" solto entre hesitações já não ficam no nome de um medicamento nem como registo por perceber."]],
  [77, ["Gravação contínua: duas ações iguais seguidas (duas fraldas, dois peitos) ficam como dois registos. Quando não é certo se é uma ou duas, aparecem as duas a amarelo para escolheres."]],
  [76, ["Novo em Mais › Ajuda: Enviar opinião. Escreve o que achas da app e escolhe para onde enviar. Podes juntar os registos que a app percebeu mal. Nada sai do telemóvel sem escolheres."]],
  [75, ["Registo por voz: no fim aparece um resumo do que a app percebeu, com os registos por ordem de hora e as horas incertas a amarelo. Só faz até 3 perguntas e nada é guardado sem confirmares. Percebe melhor o ditado e aprende com as tuas correções."]],
  [74, ["Registo por voz: toca uma vez no microfone e fala o tempo que quiseres, com pausas. Quando acabares, toca em Parar e perceber."]],
  [73, ["Mãos livres: o resumo é lido em frases simples, como «Peito à esquerda às 10:00. Fralda com cocó castanho às 11:00. Guardo?», e guardas a dizer «sim» ou «guarda»."]],
  [72, ["Ao falar, uma hora que pode ser de duas ações fica a amarelo para confirmares, e as horas repetidas ou corrigidas são lidas melhor."]],
  [71, ["Registo a falar: as horas passam a ser lidas com mais cuidado. Quando uma hora pode ser de duas ações, ou foi mal ouvida, fica a amarelo ou a app pergunta a que registo pertence, em vez de adivinhar"]],
  [70, ["Registo a falar: o que disseste aparece inteiro no topo da confirmação, com cada parte na cor do registo que deu. O ditado é corrigido antes de ler: maiúsculas soltas, «à» por «há», palavras coladas ou partidas e hesitações no meio das horas."]],
  [69, ["Registo a falar: uma hora no futuro, sem número ou deduzida fica a amarelo com uma pergunta, o texto dos sintomas vem limpo e palavras soltas sem ação deixam de aparecer como \"Não percebi\""]],
  [68, ["O registo de mama passa a chamar-se \"Peito\", com um ícone próprio, diferente do biberão"]],
  [67, ["Registo a falar sem perder nem inventar registos: o que a app não tem a certeza de ter percebido aparece na confirmação como \"Não percebi: …\", e um toque transforma-o num registo"]],
  [66, ["Registo a falar mais certeiro: percebe frases do dia a dia nas 5 línguas e, quando uma hora pode ser de duas ações, pergunta de qual é. No APK de testes, o reconhecimento de voz recebe as palavras dos registos como dica"]],
  [65, ["Registar a falar ou a escrever: tudo o que disseste aparece numa confirmação, com o texto ouvido no topo para corrigir. A app pergunta só o que falta (no máximo 3 perguntas) e nunca inventa minutos, ml, lado ou cor. Novo botão «Percebi mal» e modo mãos livres em Mais › Este telemóvel"]],
  [64, ["Android, versão de testes: a compreensão avançada (Gemini Nano, no telemóvel) ajuda quando a app não percebe bem um registo escrito ou falado, e a voz sem internet funciona depois de descarregares a tua língua em Mais › Ajuda › Voz sem internet. Nada sai do telemóvel"]],
  [63, ["Microfone no APK: com internet usa sempre o reconhecimento normal do Android e nunca pede para descarregar nada. Sem internet usa a voz do telemóvel ou outra variante da mesma língua. Nunca fica preso. Novo botão Procurar atualizações em Mais › Ajuda"]],
  [62, ["A língua passa a ser do telemóvel: mudá-la com qualquer bebé aberto muda para todos. Uma escolha antiga por bebé fica a do bebé aberto"]],
  [61, ["Traduções revistas: cada texto aparece inteiro na língua escolhida, sem frases a meio em português. Cores de alerta das fezes, registos, resumos, PDF e diagnóstico do microfone já traduzidos"]],
  [59, ["Atualizações automáticas: a app avisa quando há uma versão nova e atualiza com um toque. No APK, descarrega a versão nova e abre o instalador do Android"]],
  [58, ["Microfone corrigido no APK: a voz do Android volta a funcionar depois de a app abrir sem internet ou da cache. Enquanto ouve, o botão pulsa e o texto aparece; qualquer erro diz o que fazer. Novo: Mais › Ajuda › Diagnóstico do microfone"]],
  [56, ["Na versão Android, falar usa o reconhecimento de voz do próprio Android, no telemóvel sempre que possível: na barra de baixo, nas perguntas do registo e no assistente"]],
  [55, ["Registar a falar com perguntas curtas: depois de \"o bebé acabou de comer\", a app pergunta mama ou biberão, o lado e o tempo, ou os ml, no máximo 3 perguntas, com Saltar e Guardar já"]],
  [54, ["O assistente aprende neste telemóvel: as perguntas mais feitas sobem nas sugestões, conhece a hora habitual de deitar e avisa com calma quando algo foge muito do habitual do bebé. Apaga-se em Mais › Dados"]],
  [53, ["Guia com novos temas: arrotar, pega e dor ao amamentar, preparar o biberão, unhas, pele, viagens de carro, chupeta, soluços e dentes. As respostas mostram sempre a fonte"]],
  [52, ["Assistente novo, experimental: botão Perguntar no ecrã Hoje, respostas dos teus registos e do guia, tudo no telemóvel. Desliga-se em Mais › Este telemóvel"]],
  [50, ["O botão e o gesto de voltar do Android fecham a folha aberta, regressam à lista de Mais ou ao ecrã Hoje, e só saem da app ao segundo toque"]],
  [49, ["Os separadores do Bebé, do Diário e do assistente ficam sempre todos à vista, mesmo em ecrãs estreitos"]],
  [48, ["Acessibilidade: com o texto do telemóvel muito grande nada se sobrepõe nem sai do ecrã, as caixas de marcar são mais fáceis de tocar e o ecrã de madrugada e os tons mais escuros ficam mais legíveis"]],
  [47, ["Aspeto mais uniforme: cantos, espaços e tamanhos de letra iguais em todos os ecrãs"]],
  [46, ["As folhas abrem com um movimento mais rápido, um registo novo aparece realçado na lista e o telemóvel vibra ao guardar e ao apagar"]],
  [45, ["Cabeçalho mais limpo: o tema muda-se em Mais > Este telemóvel e a sincronização só aparece, com texto, quando há um erro ou algo por enviar"]],
  [44, ["Textos mais claros no ecrã Hoje: \"Ainda sem registos\" em vez de n/d, \"agora mesmo\" no primeiro minuto e nenhum texto cortado nos cartões"]],
  [43, ["Ecrã Hoje mais simples: os quatro registos principais e a lista do dia. Medicação, nota, extração e bruços estão em Mais registos; a ajuda urgente passou para o separador Bebé"]],
  [42, ["Recuperação com Google: as frases novas passam a ter pelo menos 12 caracteres; as que já guardaste continuam a funcionar"]],
  [41, ["Um registo com dados estranhos, vindo da sincronização ou de uma importação, já não impede o ecrã Hoje de abrir"]],
  [40, ["Atalho: mantém o dedo no círculo do canto de cima para mudar logo quem está a registar"]],
  [39, ["Versão Android: o cronómetro do peito, do sono e do tempo de bruços aparece nas notificações e no ecrã bloqueado, com botões para parar ou mudar de lado"]],
  [38, ["Ficheiros exportados passam a chamar-se bebe-AAAA-MM-DD"]],
  [37, ["Exportar CSV: textos que começam por =, +, - ou @ já não são abertos como fórmulas na folha de cálculo"]],
  [36, ["Sem fotografias: retirado o que restava, incluindo a miniatura nos marcos"]],
  [35, ["Ecrã de madrugada volta a ficar vermelho entre a meia-noite e as 5h"]],
  [34, ["Botões e separadores com pelo menos 44 px de altura e texto do botão de sair do ecrã de madrugada mais legível"]],
  [33, ["Resumo semanal e ligação para o pediatra traduzidos também nos dias com temperatura ou medicação"]],
  [32, ['Versão Android: cartão no ecrã bloqueado com o tempo desde a última refeição e botões para registar sem desbloquear. Liga-o em Este telemóvel']],
  [31, ['Três separadores: Hoje, Diário e Bebé. O resto está atrás do círculo no canto de cima', 'Hoje mostra todos os registos do dia', 'Desliza um registo para a esquerda para o apagar']],
  [30, ['Ligação para o pediatra: mostra o resumo da semana e deixa de funcionar ao fim de 7 dias']],
  [28, ['Turno da noite: só o telemóvel de quem está de turno recebe os lembretes', 'Ecrã de madrugada e ecrã inicial simples', 'Cartão de cores das fezes']],
  [27, ['Registo livre: escreve ou dita várias coisas de uma vez ("xixi às 3, mamou 15 minutos às 3 e 20") e confirma antes de guardar']],
  [26, ['Novo ecrã Hoje: quatro botões grandes com o tempo desde o último registo', 'Diário com relógio de 24 horas e semana', 'Separador Bebé com saúde, peso, consultas e marcos', 'Definições arrumadas por grupos', 'Visual mais próximo do iPhone']],
  [19, ['Unidades imperiais (oz, lb, °F)', 'Calendário de vacinas de Portugal, Espanha, França, Reino Unido ou Brasil']],
  [16, ['Partilha em família sem contas, com registos cifrados e convite por QR', 'Recuperação do acesso num telemóvel novo', 'Vários bebés: toca no nome no topo']],
  [12, ['Cinco línguas e números de emergência do país onde estás', 'Cartão "O que dizer ao telefone" para emergências', 'Curvas de crescimento para rapaz ou rapariga', 'Mais pessoas a registar, além de Pai e Mãe', 'Modo de demonstração e ecrã de boas-vindas']]
];
const LIVE_NEWS = ['Novo aspeto: três separadores, Hoje, Diário e Bebé. As definições estão no círculo do canto de cima',
  'Regista a escrever ou a falar, por exemplo "mamou 15 minutos na esquerda", e confirma antes de guardar',
  'Botão Perguntar: respostas a partir dos vossos registos e de um guia, tudo no telemóvel',
  'Partilha em família com registos cifrados e convite por QR, em Mais › Família e partilha',
  'Versão Android: cronómetro no ecrã bloqueado e o voltar funciona dentro da app',
  'Ligação para o pediatra com o resumo da semana, válida durante 7 dias'];
// the news of the live version with recording by voice, short and simple (the test history stays in the test version)
const LIVE_NEWS_VOZ = ["Gravar a falar: toca no microfone em baixo e conta o que aconteceu, com as pausas que quiseres",
  "Quando acabares, toca em \"Parar e perceber\". A gravação também para sozinha aos 5 minutos",
  "A app mostra o que percebeu, por ordem da hora. O que não for certo fica a amarelo: confirma ou corrige",
  "Nada fica guardado sem tocares em Guardar",
  "Algo correu mal? Mais › Ajuda › Enviar opinião"];
// what came to the live version with version 95 (the test version's Part B), short
const LIVE_NEWS_B = ['A voz percebe melhor: a app escolhe a mais provável entre várias hipóteses do que ouviu. As palavras com outra leitura ficam sublinhadas: toca para escolher',
  'Palavras mal ouvidas, coladas ou partidas são corrigidas pelo contexto, e a app aprende com as tuas correções',
  'Na confirmação podes corrigir a falar: «não, foi às dez», «eram 90», «tira a fralda»',
  'Uma correção na mesma frase («120, não, 150 ml») troca o valor, e nada é guardado sem ter sido dito',
  'Sem internet, a app oferece a voz sem internet e descarrega-a quando houver Wi-Fi',
  'As atualizações aplicam-se sozinhas, nunca a meio de um registo'];
function newsHtml(from) { return NEWS.filter(n => n[0] > from).map(n => `<ul class="news">${n[1].map(x => `<li>${x}</li>`).join('')}</ul>`).join(''); }
function newsCheck() {
  const seen = LS.get('ver', 0); if (seen >= APP_VER || DEMO) return; LS.set('ver', APP_VER);
  // updated by itself: only the small notice "Atualizado para a versão X" (updDone), no sheet over the app
  if (LS.get('newsQuiet', 0)) { LS.set('newsQuiet', 0); return; }
  if (!seen && !recs.size) return; // new install: nothing to announce
  // first open after the move from the old live version: a short summary instead of the whole test history; from 95 on,
  // the news of the versions since the last one seen, as in the test version
  const live = L => `<ul class="news">${L.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const h = BETA ? newsHtml(seen) : !seen ? live(LIVE_NEWS) : seen < 86 ? live(LIVE_NEWS_VOZ) : seen < 95 ? live(LIVE_NEWS_B) : newsHtml(seen); if (h) openSheet(`<h3>Novidades<button class="btn sm" data-a="close">Fechar</button></h3>${h}`);
}
function moreLinks() {
  return `<div class="row" style="margin:.2rem 0 1rem;flex-wrap:wrap"><button class="btn sm" data-a="news">Novidades</button>${DEMO ? '' : '<button class="btn sm" data-a="demo">Ver demonstração</button>'}<a class="btn sm" href="https://github.com/lewaluigi/app-afonso/issues/new?labels=sugestao&amp;title=Sugest%C3%A3o" target="_blank" rel="noopener">Enviar sugestão</a></div>`;
}
function demoBar() { return `<div class="alert info" role="status"><b>Modo de demonstração</b>Dados fictícios, guardados à parte dos teus.<div class="row"><button class="btn sm pri" data-a="demoexit">Sair da demonstração</button></div></div>`; }
function welcome() {
  // Default vaccine calendar for a new install: kept on the phone, never written to the shared settings
  // (a settings record created here would be newer than the family's and overwrite the baby's profile on joining).
  if (!recs.get('settings') && !LS.get('calDef', '')) { const cc = countryCode(), byLang = { pt: 'PT', 'pt-BR': 'BR', es: 'ES', fr: 'FR' }; LS.set('calDef', cc !== 'XX' ? (CAL_NAME[cc] ? cc : 'XX') : byLang[LANG] || 'XX'); }
  const s = S(), lang = langGet(); LS.set('ver', APP_VER);
  openSheet(`<h3 id="wel">Bem-vindo</h3><p class="mute" style="margin:0 0 .8rem">Três passos e fica pronto. Podes mudar tudo depois nas Definições.</p><div id="wel-no">${svWelHtml()}</div>
    <div class="inv-wel"><button class="btn wide" data-a="paconv">Tenho um convite</button><small class="mute" style="display:block;margin-top:.4rem">Se já há registos do bebé noutro telemóvel, começa por aqui.</small></div>
    <label class="f"><span>1. Língua</span><select data-lc2="lang" data-notr><option value="auto"${lang === 'auto' ? ' selected' : ''}>Auto (${esc(LANGS[autoLang()])})</option>${Object.keys(LANGS).map(k => `<option value="${k}"${lang === k ? ' selected' : ''}>${esc(LANGS[k])}</option>`).join('')}</select></label>
    <div class="f"><span>2. O bebé</span></div>
    <label class="f"><span>Nome</span><input type="text" data-s="name" value="${esc(s.name === 'Bebé' ? '' : s.name)}" maxlength="40" autocomplete="off"></label>
    <div class="grid2"><label class="f"><span>Data de nascimento</span><input type="date" data-s="dob" value="${esc(s.dob)}"></label>
    <label class="f"><span>Curvas de crescimento</span><select data-s="sex"><option value="m">Rapaz</option><option value="f">Rapariga</option></select></label></div>
    <div class="f"><span>3. Quem está a registar?</span></div>
    <div class="row">${['Pai', 'Mãe'].map(n => `<button class="btn xl" style="--c:var(--action)" data-a="setme" data-v="${n}">${n}</button>`).join('')}</div>
    <div class="row" style="margin-top:.8rem;flex-wrap:wrap"><button class="btn sm" data-a="viewer">Só ver (avós e familiares)</button><button class="btn sm" data-a="demo">Ver demonstração</button><button class="btn sm" data-a="svopen">Já usei a app: recuperar dados</button></div>
    <small class="mute" style="display:block;margin-top:.8rem">Os registos ficam neste telemóvel. A app dá orientações gerais e não substitui aconselhamento médico.</small>`);
  // (108, ponto C: os primeiros dados vêm depois destes três passos, em setme, quando svFirst; nunca para quem entrou com um convite)
}
// Two fictional months, the same ones every time, with every kind of record the app keeps, so every screen, graph and PDF has something to show.
function demoSeed() {
  if (!me) me = 'Pai'; if ([...recs.values()].some(r => r.k === 'feed')) return;
  const now = Date.now(), Mm = 6e4, Hh = 3600e3, Dd = 24 * Hh, AGE = 61, p = n => String(n).padStart(2, '0'); let i = 0, seed = 104;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296, any = l => l[Math.floor(rnd() * l.length)];
  const at = (age, h, m) => { const x = new Date(now); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - AGE + age); x.setHours(h || 0, m || 0); return x.getTime(); }; // (by the calendar: the change of the hour does not move the days)
  const add = (k, ts, o) => { if (ts > now || o.end > now) return; ts = Math.round(ts / Mm) * Mm; const r = Object.assign({ id: ts.toString(36).padStart(9, '0') + 'd' + (i++).toString(36), k, ts, by: rnd() < .55 ? 'Mãe' : 'Pai' }, o); if (r.end) r.end = Math.round(r.end / Mm) * Mm; recs.set(r.id, r); };
  me = 'Pai'; LS.set('me', me); LS.set('ver', APP_VER);
  const d = new Date(at(0)); if (!recs.get('settings')) recs.set('settings', { id: 'settings', k: 'settings', u: now, name: 'Bebé', dob: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, bw: 3.4, bl: 50, sex: 'm' });
  // feed, nappy and sleep follow each other from birth to now, so nothing overlaps
  let side = 'L', tummyDay = -1;
  for (let t = at(0, 10), n = 0; t < now - 10 * Mm; n++) {
    const age = Math.floor((t + Hh - at(0)) / Dd), h = new Date(t).getHours(), night = h >= 21 || h < 7, bottle = age >= 5 && n % 4 === 3;
    let end = t + (bottle ? 15 : 14 + Math.floor(rnd() * 12)) * Mm;
    if (bottle) add('feed', t, { m: 'bottle', ml: Math.round((60 + Math.min(age, 60) + rnd() * 20) / 10) * 10, milk: age > 30 && n % 8 === 7 ? 'formula' : 'breast' });
    else { const m = Math.round((end - t) / Mm), a = Math.ceil(m * .6), o = side === 'L' ? 'R' : 'L'; add('feed', t, { m: 'breast', end, lm: side === 'L' ? a : m - a, rm: side === 'L' ? m - a : a, s0: side, s1: o }); }
    side = side === 'L' ? 'R' : 'L';
    const dirty = rnd() < (age < 30 ? .5 : .3); add('nappy', end + 4 * Mm, dirty ? { w: 1, d: 1, col: age < 3 ? 'meconium' : age < 5 ? 'green' : rnd() < .9 ? 'yellow' : 'green', cons: age < 3 ? 'soft' : any(['seedy', 'soft', 'soft', 'runny']) } : { w: 1, d: 0 });
    if (age >= 10 && tummyDay !== age && h >= 9 && h < 19) { tummyDay = age; add('tummy', end + 10 * Mm, { end: end + (12 + Math.floor(age / 8) + Math.floor(rnd() * 4)) * Mm }); }
    const next = t + (night ? 2.8 + Math.min(age, 60) / 60 + rnd() * .5 : 2.4 + rnd() * .7) * Hh, fall = end + (night ? 12 : 30 + rnd() * 25) * Mm;
    add('sleep', fall, { end: next - (4 + rnd() * 10) * Mm, type: night ? 'night' : 'nap', loc: night ? 'cot' : any(['cot', 'pram', 'arms', 'cot', 'car']) });
    t = next;
  }
  for (let a = 0; a <= AGE; a++) {
    if (a >= 10 && a !== 27 && a !== 48) add('med', at(a, 9, 5 + a % 20), { mid: 'vitd', name: 'Vitamina D' }); // two days forgotten
    if (a % 3 === 1) add('note', at(a, 20, 30), { mood: a === 40 || a === 43 ? 'unwell' : any(['calm', 'happy', 'fussy', 'calm', 'unsettled']), text: '' });
    if (a % 6 === 2) add('temp', at(a, 18, 10), { c: 36.5 + Math.round(rnd() * 5) / 10 });
    if (a >= 8 && a % 2 === 0) { const ts = at(a, 15, 40), keep = a % 4 === 0; add('pump', ts, { ml: 60 + Math.round(rnd() * 6) * 10, side: any(['B', 'B', 'L', 'R']), dur: 12 + Math.round(rnd() * 8), ...(keep ? { stash: true, loc: a % 8 ? 'fridge' : 'freezer', ...(a < 52 ? { used: ts + 2 * Dd } : {}) } : {}) }); }
  }
  add('stash', at(45, 12), { ml: 120, loc: 'freezer', note: 'Para a avó' }); add('stash', at(60, 11), { ml: 90, loc: 'fridge' });
  // some days unwell, three weeks ago; the medicine and its dose are made up on purpose
  add('sym', at(40, 13), { text: 'Nariz entupido' }); add('temp', at(40, 14, 20), { c: 38.2 }); add('med', at(40, 14, 40), { name: 'Medicamento de exemplo', dose: '1 dose' }); add('temp', at(40, 17), { c: 37.6 }); add('temp', at(41, 9, 30), { c: 37 }); add('sym', at(42, 10), { text: 'Tosse' }); add('sym', at(16, 21, 15), { text: 'Cólicas' });
  add('note', at(7, 19), { text: 'Primeiro banho em casa' }); add('note', at(25, 17), { text: 'Visita dos avós' }); add('note', at(52, 11), { text: 'Passeio no parque' });
  for (const [a, kg, cm, hc] of [[4, 3.21], [8, 3.35, 50.5, 35], [15, 3.65], [22, 3.95, 52.5, 36.2], [29, 4.2, 53.5, 36.8], [43, 4.75, 55.5, 38], [57, 5.25, 57.5, 38.9]]) add('growth', at(a, 10, 30), { kg, ...(cm ? { cm, hc } : {}) });
  for (const [id, a] of [['m-00', 41], ['m-01', 47], ['m-02', 55]]) { const r = recs.get(id); if (r) recs.set(id, { ...r, done: true, ts: at(a, 16), u: now }); }
  for (const r of [...list('appt')]) if (r.m != null && r.m <= 2) recs.set(r.id, { ...r, ...(r.m < 1.8 ? { done: true, date: at(Math.max(1, Math.round(r.m * 30.4)), 10) } : { date: at(AGE + 2, 10, 30) }), u: now });
  add('q', at(20, 12), { text: 'Quando começar a vitamina D?', done: true, answer: 'Já começou' }); add('q', at(58, 12), { text: 'É normal acordar mais vezes à noite?' }); add('q', at(60, 22), { text: 'Que vacinas leva na próxima consulta?' });
  for (const r of recs.values()) r.u = r.u || r.ts; cache = {};
  for (const b of new Set([...recs.values()].map(bucketOf))) persist(b, true); // all of it, so a reload after an edit still has the two months
}
Object.assign(EXTRA_ACTIONS, {
  news() { openSheet(`<h3>Novidades<button class="btn sm" data-a="close">Fechar</button></h3>${BETA ? newsHtml(0) : `<ul class="news">${LIVE_NEWS_B.map(x => `<li>${x}</li>`).join('')}</ul>` + newsHtml(0)}`); },
  demo() { if (stuck()) return; hLeave(() => { location.href = location.pathname + '?demo=1'; }); },
  demoexit() { try { for (const k of Object.keys(localStorage)) if (k.startsWith('btd:')) localStorage.removeItem(k); } catch (e) { } hLeave(() => location.replace(location.pathname)); }
});
['news', 'demo', 'demoexit'].forEach(a => VIEW_OK.add(a));

if (DEMO) for (const k of ['famnew', 'joinok', 'linkjoin', 'recsaveok', 'recgetok', 'recdelok', 'gdelok']) CLOUD_ACTIONS[k] = () => toast('Não disponível na demonstração');
CLOUD_ACTIONS.srvdiag.once = true; /* closed and opened again: asks again */ once(CLOUD_ACTIONS); Object.assign(EXTRA_ACTIONS, CLOUD_ACTIONS);

// ---------- more than one baby ----------
// (no list, or a damaged one: the babies are the ones that have records on this phone, except those being erased)
function profIds() {
  let l; try { l = JSON.parse(localStorage.getItem(LS_BASE + 'p:list')); } catch (e) { } if (Array.isArray(l) && l.length && l.every(x => x === '' || /^[2-9]$/.test(x))) return l;
  try { const g = profGoneIds(); return ['', ...['2', '3', '4', '5', '6', '7', '8', '9'].filter(x => localStorage.getItem(LS_BASE + x + ':buckets') != null && !g.includes(x))]; } catch (e) { return ['']; }
}
function profName(id) {
  if (id === PROFILE && !DEMO) return S().name;
  try { const st = (JSON.parse(localStorage.getItem(LS_BASE + id + ':b:core')) || []).find(r => r && r.id === 'settings'); return st && typeof st.name === 'string' && st.name ? st.name.slice(0, 40) : 'Bebé'; } catch (e) { return 'Bebé'; }
}
// records of another baby that its family has not received yet (what cs: does not know, whatever the marks say)
function profPending(id) {
  const g = (k, d) => { try { const v = JSON.parse(localStorage.getItem(LS_BASE + id + ':' + k)); return v == null ? d : v; } catch (e) { return d; } }, c = g('sync', null); if (!c || c.cloud && !c.wk || c.viewer) return false;
  const A = x => Array.isArray(x) ? x : []; if (!c.cloud) return A(g('dirty', [])).length > 0; // (damaged data never stops a baby from being removed)
  return A(g('buckets', [])).some(b => { const sent = g('cs:' + b, {}); return A(g('b:' + b, [])).some(r => r && r.u > 0 && sent[r.id] !== r.u); });
}
// this baby is no longer in the list of this phone: removed in another window. No list, or a damaged one, says nothing
const profGone = () => { if (DEMO || !PROFILE) return false; try { const l = JSON.parse(localStorage.getItem(LS_BASE + 'p:list')); return Array.isArray(l) && l.length > 0 && l.every(x => x === '' || /^[2-9]$/.test(x)) && !l.includes(PROFILE); } catch (e) { return false; } };
// which ones are being erased is written first: killed halfway, the next opening ends the work, and a new baby with the
// same number starts empty
const profGoneIds = () => { try { const l = JSON.parse(localStorage.getItem(LS_BASE + 'p:gone')); return Array.isArray(l) ? l.filter(x => x === '' || /^[2-9]$/.test(x)) : []; } catch (e) { return []; } };
const profGoneSet = l => { try { l.length ? localStorage.setItem(LS_BASE + 'p:gone', JSON.stringify(l)) : localStorage.removeItem(LS_BASE + 'p:gone'); } catch (e) { } };
const profSweep = () => { const L = profGoneIds(); if (!L.length) return; let ok = null; try { ok = JSON.parse(localStorage.getItem(LS_BASE + 'p:list')); } catch (e) { } if (!Array.isArray(ok) || !ok.length) return; L.filter(x => x !== PROFILE && !ok.includes(x)).forEach(profWipe); profGoneSet([]); };
const profWipe = id => { const pre = LS_BASE + id + ':'; if (typeof jrWipe === 'function') jrWipe(pre); try { Object.keys(localStorage).filter(k => k.startsWith(pre)).forEach(k => localStorage.removeItem(k)); } catch (e) { } };
const profSave = l => { let ok = false; try { localStorage.setItem(LS_BASE + 'p:list', JSON.stringify([...new Set(l)])); ok = true; } catch (e) { } if (typeof jrBabies === 'function') jrBabies([...new Set(l)], ok); };
// Records only on the screen, because the phone has no room: the app does not leave the page by itself, it shows the warning
const stuck = () => { if (!unsaved.size) return false; saveAgain(); if (!unsaved.size) return false; document.body.classList.remove('open'); tab = 'home'; render(true); toast('O telemóvel está sem espaço'); return true; };
const profGo = id => { if (stuck()) return; try { localStorage.setItem(LS_BASE + 'p:cur', id); } catch (e) { if (profIds().includes(PROFILE)) return toast('O telemóvel está sem espaço'); /* the same baby would open again without a word (T-103o) */ } hLeave(() => location.replace(location.pathname)); };
setTimeout(profSweep, 1500);
const profFree = () => { const ids = profIds(); return ids.length >= 6 ? undefined : ['2', '3', '4', '5', '6', '7', '8', '9'].find(x => !ids.includes(x) && localStorage.getItem(LS_BASE + x + ':buckets') == null && !Object.keys(localStorage).some(k => k.startsWith(LS_BASE + x + ':b:') || k.startsWith(LS_BASE + x + ':q:')) && !bkDropGet().includes(LS_BASE + x + ':key')); };
// A baby put in a place starts clean: nothing of who was there before (mark, family, copies' settings), and when it started. What is
// older than that in the internal copies is not of this baby (svAlien).
const profStart = (pre, mark) => { try { Object.keys(localStorage).filter(k => k.startsWith(pre)).forEach(k => localStorage.removeItem(k)); localStorage.setItem(pre + 'start', Date.now() + '-' + Math.random().toString(36).slice(2, 8)); localStorage.setItem(pre + 'svId', JSON.stringify(mark || svNewId())); } catch (e) { } };
// a new baby on this phone, opened at once; extra: values its profile starts with
let babyMade = 0; // (a second tap right after does not make another one)
function babyNew(extra) {
  if (Date.now() - babyMade < 3000 || stuck()) return; profSweep(); const ids = profIds(); if (ids.length >= 6) return; const id = profFree(); if (!id) return toast('Reinicia a app e tenta outra vez');
  profStart(LS_BASE + id + ':');
  try { for (const k of ['country', 'theme', 'size', 'ver']) { const v = localStorage.getItem(LS_PRE + k); if (v != null) localStorage.setItem(LS_BASE + id + ':' + k, v); } } catch (e) { }
  try { for (const k in extra || {}) localStorage.setItem(LS_BASE + id + ':' + k, JSON.stringify(extra[k])); } catch (e) { return toast('Armazenamento cheio: exporta os dados'); }
  babyMade = Date.now(); jrMark(LS_BASE + id + ':'); profSave([...ids, id]); jrWipe(LS_BASE + id + ':', 1).then(() => profGo(id)); // (nothing left of a baby that was in this place before)
}
let babyBusy = false;
Object.assign(EXTRA_ACTIONS, {
  babies() {
    if (DEMO) return; const ids = profIds();
    openSheet(`<h3>Bebés<button class="btn sm" data-a="close">Fechar</button></h3>
      <ul class="list">${ids.map(id => `<li><div class="b"><div class="t">${nameHtml(profName(id))}</div>${id === PROFILE ? '<div class="s">A ver agora</div>' : ''}</div>${id === PROFILE ? '' : `<button class="btn sm pri" data-a="babygo" data-v="${id}">Abrir</button>${VIEWER() ? '' : `<button class="btn sm" data-a="babydel" data-v="${id}">Remover</button>`}`}</li>`).join('')}</ul>
      ${ids.length < 6 ? '<button class="btn wide" data-a="babyadd" style="margin-top:.8rem">+ Adicionar bebé</button>' : ''}
      <small class="mute" style="display:block;margin-top:.7rem">Cada bebé tem os seus registos e a sua família de partilha. Para gémeos, toca no nome no topo para trocar.</small>`);
  },
  babygo(d) { if (profIds().includes(d.v)) profGo(d.v); },
  babyadd() { babyNew(); },
  babydel(d) { if (d.v === PROFILE || !profIds().includes(d.v)) return; openSheet(`<h3><span data-t>${tx('Remover {a}?', { a: nameHtml(profName(d.v)) })}</span><button class="btn sm" data-a="babies">Voltar</button></h3><p>Os registos deste bebé saem deste telemóvel. Ficam 30 dias em Recuperar dados, onde também os podes apagar já. Se estiverem numa família, continuam nos outros telemóveis e no servidor.</p>${profPending(d.v) ? `<div class="alert amber" id="bd-pend"><b>Há registos deste bebé por enviar para a família</b>Se o removeres agora, perdem-se. Abre primeiro este bebé, com internet, e espera que a sincronização acabe.</div>` : ''}<button class="btn red wide" data-a="babydelok" data-v="${esc(d.v)}">Remover deste telemóvel</button>`); },
  async babydelok(d) {
    const ids0 = profIds(); if (d.v === PROFILE || !ids0.includes(d.v) || babyBusy) return; const pre = LS_BASE + d.v + ':';
    // nothing is erased before the copy for "Recuperar dados" is written and read back
    babyBusy = true; const at = $('#sheet [data-a="babydelok"]'); if (at) at.disabled = true; let g; try { g = await svGone(pre); } catch (e) { g = { ok: false }; } finally { babyBusy = false; }
    const ids = profIds(); if (d.v === PROFILE || !ids.includes(d.v)) return;
    if (!g.ok && d.force !== '1') return openSheet(`<h3><span data-t>${tx('Remover {a}?', { a: nameHtml(profName(d.v)) })}</span><button class="btn sm" data-a="babies">${tr('Voltar')}</button></h3><div class="alert amber" id="bd-nocopy" data-t><b>${tr('Não foi possível guardar os registos deste bebé em Recuperar dados.')}</b>${tr(g.err === 'full' ? 'Não há espaço no telemóvel. Nada foi apagado.' : 'Nada foi apagado.')} ${tr('Se o removeres mesmo assim, os registos dele neste telemóvel perdem-se.')}</div><button class="btn wide" data-a="babies">${tr('Não remover')}</button><button class="btn red wide" style="margin-top:.6rem" data-a="babydelok" data-v="${esc(d.v)}" data-force="1">${tr('Remover mesmo assim')}</button>`);
    // the key of this baby's encrypted copies goes too (a new baby with the same number must not inherit it), and the
    // Android folder is let go when no other baby uses it
    let hadFolder = false; try { const v = JSON.parse(localStorage.getItem(pre + 'bk') || 'null'); hadFolder = !!(v && v.mode === 'folder'); } catch (e) { }
    const late = g.ok ? svGoneLast(pre, g) : null; profGoneSet([...profGoneIds(), d.v]); if (typeof bkDropSet === 'function') bkDropSet([...bkDropGet(), pre + 'key']); profSave(ids.filter(x => x !== d.v)); profWipe(d.v); profGoneSet(profGoneIds().filter(x => x !== d.v)); if (g.ok) Promise.resolve(late).then(() => svGoneEnd(pre, g.key, g.id)); // out of the list first: another window with this baby open sees it and stops writing
    setTimeout(() => { if (!profIds().includes(d.v)) profWipe(d.v); }, 1500);
    if (typeof bkKeyDrop === 'function') { bkKeyDrop(pre + 'key').then(k => { if (!k) toast('A chave das cópias deste bebé ainda não foi apagada: a app tenta outra vez ao abrir'); }); if (hadFolder && bkFolderOk() && bkState().mode !== 'folder' && !bkOthers().length) bkFolder('forget').catch(() => { }); }
    toast('Removido'); EXTRA_ACTIONS.babies(); lockUpdate(); // (the card may still be of the baby removed)
  }
});
['babies', 'babygo', 'linkjoin', 'faminvite', 'famcopy', 'pjtry', 'qrread', 'qrpaste', 'invapp'].forEach(a => VIEW_OK.add(a));
['gdel', 'gdelgo', 'gdelok', 'gswap', 'recdel', 'recdelok'].forEach(a => VIEW_OK.add(a)); // deleting the recovery accesses also from a read-only phone

// ---------- stool colour card ----------
// Colour swatches only, no diagnosis. Same rule as the alerts: red, black after the first days and white or very pale need a doctor.
Object.assign(EXTRA_ACTIONS, {
  stoolcard() {
    const row = (c, t, x) => `<div class="stl"><i style="background:${c}"></i><div><b>${t}</b><span>${x}</span></div></div>`;
    openSheet(`<h3>Cores das fezes<button class="btn sm" data-a="close">Fechar</button></h3>
      <div class="card"><h3>Habituais</h3>
        ${row('var(--fz-meconium)', 'Preto esverdeado', 'Mecónio, nos primeiros dias')}${row('var(--fz-yellow)', 'Amarelo', 'O mais comum em bebés amamentados')}${row('var(--fz-brown)', 'Castanho', 'Comum com fórmula')}${row('var(--fz-green)', 'Verde', 'Costuma ser normal')}</div>
      <div class="card"><h3 style="color:var(--red)">Contacta o médico</h3>
        ${row('var(--fz-red)', 'Vermelho ou com sangue', 'Em qualquer idade')}${row('var(--fz-black)', 'Preto', 'Depois dos primeiros dias')}${row('var(--fz-white)', 'Branco, cinzento ou muito pálido', 'Em qualquer idade, mesmo que o bebé pareça bem')}</div>
      <small class="mute" style="display:block">As cores no ecrã são aproximadas. Se tiveres dúvidas, guarda a fralda e mostra-a ao médico ou ao enfermeiro. Fonte: NHS.</small>`);
  }
});
VIEW_OK.add('stoolcard'); VIEW_OK.add('repper'); VIEW_OK.add('govisit'); VIEW_OK.add('sumgo'); VIEW_OK.add('morehealth');
// the assistant answers questions in view-only mode too; it never logs there (answer.js checks VIEWER())
['askopen', 'asksend', 'askmic', 'askp', 'askk', 'askopt', 'askother', 'askmore', 'asknext', 'askspeak', 'askact', 'askmiss', 'askmisses', 'misscopy', 'missclear', 'askforget', 'askforgetok', 'askalertseen'].forEach(a => VIEW_OK.add(a));

// ---------- temporary link for the paediatrician ----------
// A summary is encrypted on the phone with a random key and stored on the server for 7 days. The key travels only
// in the link fragment, so the server cannot read the summary. No family or account is needed.
const SHARE_DAYS = 7;
const shareList = () => LS.get('shares', []).filter(s => s && s.exp > Date.now());
function shareText(alg) { // alg: the yes of this very time to the allergies and conditions
  return unitText(emText(summaryText(repRange(), alg === true)));
}
async function shareMake(alg) {
  const rnd = n => cb64(crypto.getRandomValues(new Uint8Array(n)));
  const id = rnd(18), del = rnd(18), raw = crypto.getRandomValues(new Uint8Array(32)), iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, cu8(JSON.stringify({ v: 1, lang: LANG, made: Date.now(), text: shareText(alg) }))));
  if (ct.length > 88e3) throw Object.assign(new Error('grande'), { big: true }); // what the server takes; never sent with a part missing
  const blob = new Uint8Array(12 + ct.length); blob.set(iv); blob.set(ct, 12);
  const exp = Date.parse(await cloudRpc('share_put', { p_id: id, p_blob: cb64(blob), p_del: del })) || Date.now() + SHARE_DAYS * 864e5;
  const item = { id, del, exp, k: cb64(raw) }; LS.set('shares', [item, ...shareList()].slice(0, 10)); return item;
}
const shareUrl = s => new URL('ver.html', location.origin + location.pathname).href + '#' + s.id + '.' + s.k;
function shareSheet(fresh) {
  const L = shareList(), s = fresh && L[0];
  openSheet(`<h3>Ligação para o pediatra<button class="btn sm" data-a="close">Fechar</button></h3>
    ${s ? `<div class="qr" data-notr>${qrSvg(shareUrl(s), 220)}</div>
      <div class="row"><button class="btn pri" style="flex:1" data-a="sharecopy" data-v="${s.id}">Copiar ligação</button>${navigator.share ? `<button class="btn" style="flex:1" data-a="sharesend" data-v="${s.id}">Partilhar</button>` : ''}</div>
      <p class="mute" style="margin-top:.8rem">Funciona até ${dmy(s.exp)}. Quem tiver a ligação consegue ler o resumo, por isso envia-a só a quem deve vê-lo.</p>`
      : `<p class="mute">Cria uma ligação que abre o resumo do período escolhido e as medições em qualquer telemóvel ou computador, sem instalar nada. O resumo fica igual ao de hoje, deixa de abrir ao fim de 7 dias e podes anulá-lo antes.</p>
      ${repHtml()}${typeof sgAsk === 'function' ? sgAsk() : ''}${outHtml(['Cifrado: o resumo do período escolhido, com o nome e a data de nascimento do bebé, os medicamentos e as notas que escreveste, e as medições.', 'A chave para o ler vai só na ligação: quem a tiver lê tudo. O servidor não o consegue ler. Ao fim de 7 dias deixa de o entregar, e elimina-o quando alguém voltar a criar ou abrir uma ligação.'])}<button class="btn pri wide" data-a="sharemake">Criar ligação</button>`}
    ${L.length ? `<h4 style="margin:1.2rem 0 .3rem">Ligações ativas</h4>${L.map(x => `<div class="row" style="align-items:center;margin-top:.4rem"><span style="flex:1">Até ${dmy(x.exp)}</span><button class="btn sm" data-a="sharecopy" data-v="${x.id}">Copiar</button><button class="btn sm" data-a="sharedel" data-v="${x.id}">Apagar</button></div>`).join('')}` : ''}`);
}
Object.assign(EXTRA_ACTIONS, {
  sharelink() { if (DEMO) return toast('Indisponível na demonstração'); if (!cloudOn()) return toast('Indisponível neste telemóvel'); shareSheet(false); },
  async sharemake(d, b) {
    if (DEMO || !cloudOn()) return; const alg = typeof sgYes === 'function' && sgYes(); if (b) b.disabled = true;
    try { await shareMake(alg); shareSheet(true); } catch (e) { if (b) b.disabled = false; toast(e && e.big ? 'O período é grande demais para uma ligação: escolhe um mais curto ou usa o PDF' : navigator.onLine === false ? 'Sem ligação à internet' : 'Não foi possível criar a ligação. Tenta mais tarde'); }
  },
  sharecopy(d) { const s = shareList().find(x => x.id === d.v); if (s) copy(shareUrl(s)); },
  sharesend(d) { const s = shareList().find(x => x.id === d.v); if (s) navigator.share({ title: 'Resumo: ' + S().name, url: shareUrl(s) }).catch(() => { }); },
  async sharedel(d) {
    const s = shareList().find(x => x.id === d.v); if (!s) return;
    try { await cloudRpc('share_del', { p_id: s.id, p_del: s.del }); LS.set('shares', shareList().filter(x => x.id !== s.id)); toast('Ligação anulada'); shareSheet(false); } catch (e) { toast('Não foi possível anular. Tenta com internet'); }
  }
});

// ---------- Mais › Ajuda › Diagnóstico do microfone ----------
async function micDiagData() {
  const where = micWhere(), c = window.Capacitor, out = [];
  const yes = v => v ? 'sim' : 'não';
  out.push(['Onde está a correr', where === 'apk' ? 'APK (app Android)' : where === 'pwa' ? 'App instalada pelo Chrome' : 'Navegador']);
  out.push(['Versão da app', String(APP_VER) + (typeof apkVersion === 'function' && apkVersion() ? ' · APK ' + apkVersion() : '')]);
  out.push(['Língua da app', LANGS[LANG] + ' · ' + (langGet() === 'auto' ? 'automática' : 'escolhida em Mais')]);
  out.push(['Língua da voz', MIC_LANG()]);
  out.push(['Internet', navigator.onLine === false ? 'sem ligação' : 'com ligação']);
  if (where === 'apk') {
    out.push(['Ponte nativa (Capacitor)', yes(!!(c && c.PluginHeaders)) + (window.__capDocStart ? ' · posta no início da página' : '')]);
    out.push(['Plugin de voz (Speech)', yes(speechBridge())]);
    if (speechBridge()) {
      try {
        const a = await speech('available');
        out.push(['Reconhecimento de voz no telemóvel', yes(a.available) + (a.onDevice ? ' · também sem internet' : ' · só com o serviço do sistema')]);
        out.push(['Autorização do microfone (Android)', ({ granted: 'dada', denied: a.rationale ? 'recusada' : 'recusada (não volta a perguntar)', prompt: 'ainda não pedida', 'prompt-with-rationale': 'recusada uma vez' })[a.permission] || a.permission]);
        out.push(['Android (API)', String(a.sdk)]);
        const l = await speech('languages').catch(e => ({ known: false, error: String(e && e.message || e) }));
        if (l.known) {
          const want = MIC_LANG().toLowerCase(), has = (l.installed || []).some(x => x.toLowerCase().startsWith(want.slice(0, 2)));
          out.push(['Voz offline instalada', (l.installed || []).join(', ') || 'nenhuma']);
          out.push(['Voz offline da língua da voz', yes(has)]);
          out.push(['Línguas no telemóvel', (l.supported || []).slice(0, 12).join(', ') || '?']);
        } else out.push(['Línguas', 'o Android não indica' + (l.error ? ' (' + l.error + ')' : '')]);
      } catch (e) { out.push(['Plugin de voz', 'erro: ' + (e && e.message || e)]); }
    }
  } else {
    out.push(['Reconhecimento de voz do navegador', yes(!!browserSR())]);
    try { const p = navigator.permissions && await navigator.permissions.query({ name: 'microphone' }); out.push(['Autorização do microfone (navegador)', p ? ({ granted: 'dada', denied: 'recusada', prompt: 'ainda não pedida' })[p.state] || p.state : 'desconhecida']); } catch (e) { out.push(['Autorização do microfone (navegador)', 'desconhecida']); }
  }
  if (where === 'apk') {
    if (typeof voskBridge === 'function' && voskBridge()) { const m = await voskModels(), inst = m && m.installed || {}; out.push(['Voz sem internet (Vosk)', Object.keys(inst).map(l => l + ' ' + Math.max(1, Math.round(inst[l].bytes / 1048576)) + ' MB').join(', ') || 'nenhuma língua descarregada']); }
    else out.push(['Voz sem internet (Vosk)', 'não existe nesta versão do APK']);
    if (typeof nanoBridge === 'function' && nanoBridge()) { const st = nanoSt || {}; out.push(['Gemini Nano', (NANO_STATE[st.status] || '?') + (st.version ? ' · ' + st.version : '')]); }
  }
  const eng = LS.get('micEngine', null); if (eng && eng.engine !== undefined) out.push(['Último motor usado', micEngText(eng)]);
  if (where === 'apk') {
    const XN = { bias: 'dicas', silence: 'pausas longas', mask: 'sem palavras tapadas', max: 'várias hipóteses' }, xs = v => String(v || '').split(',').filter(Boolean).map(k => XN[k] || k).join(', ') || 'nenhum';
    const last = LS.get('micX', null), fb = cxMic(CX_MAX).filter(x => /^fallback/.test(x.ev)).pop(), pr = LS.get('micProbe', null);
    out.push(['Extras do reconhecimento usados', last == null ? 'ainda nenhuma gravação' : xs(last)]);
    out.push(['Extras desligados neste telemóvel', xs(micNoX().join(','))]);
    if (fb) out.push(['Última rede de segurança', fb.d, true]);
    if (pr) out.push(['Teste dos extras', pr.map(x => (XN[x.k] || tr('sem extras')) + ': ' + (x.ok ? tr('funciona') : tr('falha') + ' (' + x.why + ')')).join(' · '), true]);
  }
  out.push(['Explicação do microfone aceite na app', yes(LS.get('micExplained', false))]);
  if (typeof vozLexicon === 'function') { const X = vozLexicon(); out.push(['Léxico da app', tx('{a} dicas enviadas ao reconhecimento · {b} palavras · {c} da família', { a: X.bias.length, b: X.words.length, c: X.family.length })], ['Dicas enviadas', X.bias.join(', '), true]); }
  if (typeof cvDiagRows === 'function') out.push(...cvDiagRows());
  if (typeof nbDiagRows === 'function' && NB_ON()) out.push(...nbDiagRows()); // the last continuous recording, session by session
  return out;
}
function micDiagLog() { return cxMic(10).reverse().map(x => { const d = new Date(x.t); return [p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds()), x.c + ' · ' + x.ev, x.d]; }); }
async function micDiag() {
  openSheet(`<h3>Diagnóstico do microfone<button class="btn sm" data-a="close">Fechar</button></h3><div id="micdg" class="card"><p class="mute">A verificar…</p></div>
    <div class="row"><button class="btn pri" style="flex:1" data-a="mictest">Testar agora</button><button class="btn" style="flex:1" data-a="miccopy">Copiar diagnóstico</button></div>
    <p class="mute" id="mictestout" aria-live="polite" style="min-height:1.5rem;margin:.6rem 0 0"></p>
    ${micWhere() === 'apk' ? `<h2>Voz offline (opcional)</h2><div class="card"><p class="mute" style="margin-top:0">Só é usada sem internet. Com internet, o microfone funciona sem ela.</p>${micGoogleOff()}<p id="micdl" aria-live="polite" style="margin:.6rem 0 0"></p></div>` : ''}
    ${micWhere() === 'apk' && speechBridge() ? `<h2>Extras do reconhecimento</h2><div class="card"><p class="mute" style="margin-top:0">Testa cada extra sozinho durante 2 segundos, em silêncio. Os que fazem o reconhecimento parar logo deixam de ser usados neste telemóvel.</p><div class="row"><button class="btn sm" style="flex:1" data-a="micprobe">Testar extras um a um</button><button class="btn sm" style="flex:1" data-a="micxreset">Voltar a usar todos</button></div><p class="mute" id="micprobe" aria-live="polite" style="margin:.6rem 0 0"></p></div>` : ''}
    <h2>Últimos eventos</h2><div id="micev" class="card"></div>`);
  micDlShow(); await micDiagFill(); micGoogleCheck();
}
// The offline voice: Google's when Android has it for the app's language, otherwise Vosk (its own download).
function micGoogleOff() { return `<span id="micoff"><button class="btn sm" data-a="micdl">Descarregar voz offline</button></span>`; }
async function micGoogleCheck() {
  const el = $('#micoff'); if (!el || typeof voskBridge !== 'function' || !voskBridge() || typeof VOSK === 'undefined' || !VOSK[voskLang()]) return;
  let l = null; try { l = await speech('languages'); } catch (e) { }
  const want = micNorm(MIC_LANG()).slice(0, 2), has = xs => (xs || []).some(x => micNorm(x).startsWith(want));
  if (l && l.known && has(l.installed)) return; // Google's is on the phone: its button stays
  // Google's is not on the phone and cannot be had ("Não disponível para esta língua", a failed or stuck download, or Android
  // does not say): Vosk's instead
  const d = LS.get('micDl', null), bad = d && micNorm(d.lang || '').startsWith(want) && (d.s === 'unavailable' || d.s === 'failed' || d.s === 'timeout' || d.s === 'downloading' && Date.now() - d.t > MIC_DL_MS + 5000);
  if (l && l.known && (has(l.supported) || has(l.pending)) && !bad) return;
  el.innerHTML = `<button class="btn sm" data-a="micvosk">${esc(tr('Descarregar voz sem internet ({a} MB)').replace('{a}', Math.round(VOSK[voskLang()].bytes / 1e6)))}</button>`;
}
// Each extra alone for 2 seconds: an error in under 2 seconds, with no sound, means this phone does not take it.
async function micProbe() {
  const out = $('#micprobe'), say = t => { if (out) out.textContent = t; }, c = window.Capacitor, res = [];
  const lang = MIC_LANG(), none = { bias: false, silence: false, mask: false, max: false };
  for (const k of [null, ...MIC_X.filter(k => k !== 'max' || typeof NB_ON === 'function' && NB_ON())]) {
    say(tr('A testar {a}…').replace('{a}', k ? tr(({ bias: 'dicas', silence: 'pausas longas', mask: 'sem palavras tapadas', max: 'várias hipóteses' })[k]) : tr('sem extras')));
    const x = { ...none }; if (k) x[k] = true;
    const r = await new Promise(done => {
      const t0 = Date.now(), hs = []; let fin = false, sound = false;
      const end = v => { if (fin) return; fin = true; clearTimeout(tm); for (const h of hs) { try { h.remove(); } catch (e) { } } speech('abort').catch(() => { }); setTimeout(() => done(v), 400); };
      const on = (ev, f) => { try { hs.push(c.addListener('Speech', ev, d => f(d || {}))); } catch (e) { } };
      on('level', d => { if ((d.level || 0) > 0.5) sound = true; }); on('speech', () => { sound = true; });
      on('error', d => { const ms = d.ms != null ? d.ms : Date.now() - t0; end(ms < 2000 && !sound ? { ok: false, why: (d.detail || d.error || '?') } : { ok: true }); });
      const tm = setTimeout(() => end({ ok: true }), 2500);
      speech('start', { lang, partial: false, engine: 'system', cont: k === 'silence', bias: k === 'bias' ? micHints().bias : [], extras: x, max: k === 'max' ? NB_MAX : 1 }).catch(e => end({ ok: false, why: String(e && e.message || e) }));
    });
    res.push({ k, ...r }); micLog('probe', (k || 'sem extras') + ': ' + (r.ok ? 'funciona' : 'falha · ' + r.why));
  }
  const base = res[0].ok, no = new Set(micNoX());
  if (base) for (const x of res.slice(1)) { if (x.ok) no.delete(x.k); else no.add(x.k); } // only when the bare recogniser works is a failure the extra's fault
  LS.set('micNoX', [...no]); LS.set('micProbe', res);
  say(base ? tr('Teste concluído.') : tr('O reconhecimento falha mesmo sem extras: o problema não está nos extras.')); micDiagFill();
}
// Optional offline voice, only from the diagnosis: the real state, and at most 2 minutes. It never blocks the microphone.
let MIC_DL_MS = 120000, micDlRun = 0;
const MIC_DL = { downloading: 'A descarregar a voz offline de {a}…', done: 'Voz offline de {a} instalada', failed: 'A transferência falhou', unavailable: 'Não disponível para esta língua neste telemóvel', timeout: 'Não foi possível descarregar em 2 minutos. Tenta mais tarde ou instala nas definições do Android.' };
function micDlShow() {
  const el = $('#micdl'); if (!el) return; const d = LS.get('micDl', null); if (!d) { el.textContent = ''; return; }
  const s = d.s === 'downloading' && Date.now() - d.t > MIC_DL_MS + 5000 ? 'timeout' : d.s; // a download left over from before: past the limit
  el.textContent = tx(MIC_DL[s] || s, { a: d.lang }) + (s === 'downloading' && d.pct > 0 ? ' ' + d.pct + '%' : '');
  el.className = s === 'done' ? '' : s === 'downloading' ? 'mute' : 'warn';
}
async function micDownload() {
  const lang = MIC_LANG(), run = ++micDlRun, t0 = Date.now();
  const set = (s, pct) => { if (run !== micDlRun) return; LS.set('micDl', { s, lang, t: s === 'downloading' ? t0 : Date.now(), pct }); micDlShow(); if (/^(unavailable|failed|timeout)$/.test(s)) micGoogleCheck(); };
  const has = xs => (xs || []).some(x => micNorm(x) === micNorm(lang));
  let l = null; try { l = await speech('languages'); } catch (e) { }
  if (l && l.known && has(l.installed)) return set('done');
  if (l && l.known && !has(l.supported) && !has(l.pending)) { micLog('download', lang + ': não disponível'); return set('unavailable'); }
  set('downloading'); micLog('download', lang + ': pedida');
  let h = null, poll = null, timer = null; const stop = () => { clearInterval(poll); clearTimeout(timer); try { h && h.remove(); } catch (e) { } };
  try { h = window.Capacitor.addListener('Speech', 'download', d => { if (run !== micDlRun) return; if (d.state === 'progress') set('downloading', d.pct); else if (d.state === 'success') { stop(); set('done'); micLog('download', lang + ': concluída'); } else if (d.state === 'error') { stop(); set('failed'); micLog('error', 'download ' + lang + ': ' + d.code); } }); } catch (e) { }
  timer = setTimeout(() => { stop(); set('timeout'); micLog('error', 'voz offline ' + lang + ': 2 minutos sem concluir'); }, MIC_DL_MS);
  poll = setInterval(async () => { try { const x = await speech('languages'); if (x && x.known && has(x.installed)) { stop(); set('done'); micLog('download', lang + ': instalada'); } } catch (e) { } }, 3000);
  try { await speech('downloadOffline', { lang }); } catch (e) { stop(); const m = String(e && e.message || e); set(/unsupported/.test(m) ? 'unavailable' : 'failed'); micLog('error', 'download: ' + m); }
}
async function micDiagFill() {
  const rows = await micDiagData(), box = $('#micdg'); if (!box) return;
  // a third value true: words as said (the hints), never translated
  box.innerHTML = rows.map(([k, v, raw]) => `<div class="kv"><span>${esc(k)}</span>${raw ? `<b data-notr>${esc(String(v))}</b>` : `<b data-t>${esc(String(v).split(' · ').map(x => tr(x)).join(' · '))}</b>`}</div>`).join(''); trDom(box);
  const ev = $('#micev'), L = micDiagLog();
  if (ev) { ev.innerHTML = L.length ? L.map(([t, e, d]) => `<div class="kv"><span data-notr>${esc(t)} · ${esc(e)}</span><b data-notr>${esc(d)}</b></div>`).join('') : `<p class="mute">Ainda não há eventos.</p>`; trDom(ev); }
}
Object.assign(EXTRA_ACTIONS, {
  micfix() { const f = micFixFn; micFixFn = null; $('#toast').classList.remove('on'); if (f) f(); },
  micdiag() { micDiag(); },
  npopen() { npSheet(); },
  async npcopy() { try { await navigator.clipboard.writeText(npText()); toast('Copiado'); } catch (e) { openSheet(`<h3>Palavras não percebidas<button class="btn sm" data-a="npopen">Voltar</button></h3><textarea readonly rows="14" data-notr>${esc(npText())}</textarea>`); } },
  npclear() { try { localStorage.removeItem(NP_KEY); } catch (e) { } cxDrop('VOZ-114'); npSheet(); toast('Lista esvaziada'); },
  cxopen() { cxSel = ''; cxSheet(); },
  cxsel(d) { cxSel = d.v || ''; cxPaint(); },
  async cxcopy() { try { await navigator.clipboard.writeText(cxText(cxSel)); toast('Copiado'); } catch (e) { openSheet(`<h3>Caixa negra<button class="btn sm" data-a="cxopen">Voltar</button></h3><textarea readonly rows="14" data-notr>${esc(cxText(cxSel))}</textarea>`); } },
  async cxshare() { await fbShare(cxText(cxSel), 'Caixa negra'); },
  cxclear() { cxFree(); cxPaint(); toast('Caixa negra vazia'); },
  micdl() { micDownload(); },
  micvosk() { voskSheet(); },
  micprobe() { micProbe(); },
  micxreset() { LS.set('micNoX', []); LS.set('micProbe', null); micLog('extras', 'todos outra vez'); const o = $('#micprobe'); if (o) o.textContent = tr('Todos os extras voltam a ser usados.'); micDiagFill(); },
  mictest() {
    const out = $('#mictestout'), btn = $('#sheet [data-a="mictest"]'); if (out) out.textContent = tr('A ouvir… fala agora. Toca outra vez para parar.');
    micStart({ btn, onText(t) { if (out) out.textContent = t; }, onEnd(t, err) { if (out) out.textContent = t ? tr('Ouvi: {a}').replace('{a}', t) : tr('Sem texto') + (err ? ' (' + err + ')' : ''); micDiagFill(); } });
  },
  async miccopy() {
    const rows = await micDiagData(), L = micDiagLog();
    const txt = ['Diagnóstico do microfone · ' + new Date().toISOString(), ...rows.map(([k, v]) => `${k}: ${v}`), 'Últimos eventos:', ...L.map(([t, e, d]) => `  ${t} ${e} ${d}`), 'Navegador: ' + navigator.userAgent].join('\n');
    try { await navigator.clipboard.writeText(txt); toast('Diagnóstico copiado'); } catch (e) { openSheet(`<h3>Diagnóstico<button class="btn sm" data-a="close">Fechar</button></h3><textarea readonly rows="14" data-notr>${esc(txt)}</textarea>`); }
  }
});
['npopen', 'npcopy', 'npclear', 'cxopen', 'cxsel', 'cxcopy', 'cxshare', 'cxclear', 'srvdiag', 'srvcopy', 'micfix', 'micdiag', 'mictest', 'miccopy', 'micdl', 'micvosk', 'micprobe', 'micxreset', 'updcheck', 'feedback', 'fbsend'].forEach(a => VIEW_OK.add(a));

// ---------- updates ----------
// App from Chrome: a new service worker means a new version. A bar offers to reload; never in the middle of a record.
// APK: at most every 6 hours, the installed version is compared with the GitHub Release (public API, no keys);
// a newer APK is downloaded and Android's installer is opened. Android always asks the person before installing.
function updBar(kind, text) {
  let el = $('#updbar'); if (!el) { el = document.createElement('div'); el.id = 'updbar'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.dataset.kind = kind;
  el.innerHTML = text ? `<span>${esc(text)}</span>` : kind === 'apk' ? `<span>Atualização disponível</span><button class="btn sm pri" data-a="apkupd">Atualizar</button>` : `<span>Há uma versão nova.</span><button class="btn sm pri" data-a="updnow">Atualizar</button>`;
  trDom(el); el.hidden = false;
}
// The page updates itself: a new version (a new service worker) is applied with a reload when the app opens or comes
// back to the screen, never while something is under way: an open sheet (a record being confirmed or edited), the
// microphone or the continuous recording, or text typed and not sent. Then it waits until that is over. Every record
// is already stored on the phone before a sheet closes, so nothing is lost. After the reload, one small notice.
let updPending = false, updWin = 0;
function updBusy() {
  // a sheet with something to keep: a record being confirmed or edited, or fields to fill in (reading ones do not count)
  if (document.body.classList.contains('open') && ((typeof draft !== 'undefined' && draft) || (typeof lgDraft !== 'undefined' && lgDraft && lgDraft.length) || $('#sheet input, #sheet textarea, #sheet select') || $('#sheet [data-a="lgsave"]'))) return 'folha';
  if (typeof micCur !== 'undefined' && micCur) return 'microfone';
  if (typeof cvRun !== 'undefined' && cvRun) return 'gravação';
  const el = $('#lgin'); if (el && el.value.trim()) return 'texto';
  if (unsaved.size) { saveAgain(); if (unsaved.size) return 'espaço'; } // what is only on the screen would be lost
  return '';
}
function updTry(why) {
  if (!updPending) return false;
  const busy = updBusy();
  if (busy) { if (LS.get('updWait', '') !== busy) { LS.set('updWait', busy); micLog('update', 'web: à espera (' + busy + ')'); } return false; }
  // only at a quiet moment: on opening or coming back (until the first touch), or right after what was under way ends
  if (!(Date.now() < updWin || why === 'free')) return false;
  updPending = false; LS.set('updWait', ''); LS.set('updFrom', APP_VER); LS.set('newsQuiet', 1); micLog('update', 'web: aplicada (' + why + ')');
  location.reload();
  return true;
}
function updWatch() {
  // after an update: "Atualizado para a versão X" with "O que há de novo"
  const from = LS.get('updFrom', 0);
  if (from && from !== APP_VER) { cx('ATU-102', { v: from + ' → ' + APP_VER }); LS.set('updFrom', 0); setTimeout(() => updDone(), 600); } else if (from) LS.set('updFrom', 0);
  if (!('serviceWorker' in navigator)) return;
  const had = !!navigator.serviceWorker.controller;
  const open = () => { updWin = Date.now() + 20000; };
  open();
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { updWin = 0; }, { capture: true, passive: true }));
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) return; updPending = true; micLog('update', 'web: versão nova pronta'); updTry('nova'); });
  const check = () => navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => { });
  setTimeout(check, 3000); // on opening
  // a new version installed and still outside after 4 seconds is asked to come in again (T-105a): left like that, the page never
  // updates and a reload does not end. The reload itself still waits for controllerchange, so it only happens with the new one active.
  let wait = null, since = 0;
  const nudge = () => navigator.serviceWorker.getRegistration().then(r => {
    const w = r && r.waiting; if (w !== wait) { wait = w; since = Date.now(); }
    if (w && had && Date.now() - since > 4000) { since = Date.now(); w.postMessage('entra'); micLog('update', 'web: à espera de entrar, pedido outra vez'); }
  }).catch(() => { });
  setInterval(nudge, 2000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { open(); if (!updTry('voltou')) check(); apkCheck(); } else apkQuiet(); });
  // waiting for what was under way to end: checked every 2 seconds, only while a version is waiting
  setInterval(() => { if (updPending && !updBusy()) updTry(LS.get('updWait', '') ? 'free' : 'espera'); }, 2000);
  setTimeout(() => apkCheck(), 5000);
}
function updDone() {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(tx('Atualizado para a versão {a}', { a: APP_VER }))}</span><button data-a="news">${esc(tr('O que há de novo'))}</button>`;
  el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 6000);
}
const appUpdOk = () => { const c = window.Capacitor; return !!(c && typeof c.nativePromise === 'function' && Array.isArray(c.PluginHeaders) && c.PluginHeaders.some(p => p.name === 'AppUpdate')); };
const appUpd = (m, o) => cxNat('AppUpdate', m, window.Capacitor.nativePromise('AppUpdate', m, o || {}));
let APKINFO = null;
const apkVersion = () => APKINFO && APKINFO.versionName || '';
async function apkCheck(force) {
  if (!NATIVE || !appUpdOk()) return 'none';
  try {
    APKINFO = await appUpd('info');
    apkPathLog();
    const known = LS.get('apkNew', 0);
    if (!force && Date.now() - LS.get('apkChecked', 0) < 6 * H) { if (known > APKINFO.versionCode) { updBar('apk'); return 'new'; } return 'same'; }
    LS.set('apkChecked', Date.now());
    const owner = location.hostname.split('.')[0], repo = location.pathname.split('/')[1];
    const r = await fetch(`https://api.github.com/repos/${owner}/${repo}/releases/tags/apk`, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store', referrerPolicy: 'no-referrer' });
    if (!r.ok) { cx('ATU-001', { http: r.status }); return 'fail'; }
    const j = await r.json(), name = BETA ? 'afonso-beta.apk' : 'afonso.apk', a = (j.assets || []).find(x => x.name === name), v = a && /^v(\d+)$/.exec(a.label || '');
    if (!v) return 'fail';
    LS.set('apkNew', +v[1]); LS.set('apkUrl', a.browser_download_url);
    if (+v[1] > APKINFO.versionCode) { updBar('apk'); return 'new'; }
    return 'same';
  } catch (e) { return 'fail'; /* no network or no plugin: try again next time */ }
}
// The way the last APK update went, written to the diagnosis once (Mais › Ajuda › Diagnóstico do microfone):
// installed without asking, with Android's confirmation, or refused (then the bar "Atualização disponível" stays).
function apkPathLog() {
  const p = APKINFO && APKINFO.path; if (!p) return;
  const up = APKINFO.versionCode > (APKINFO.pathFrom || 0);
  const said = p === 'silent-asked' ? (up ? 'apk: instalada sozinha, sem pedir' : 'apk: o Android não instalou sozinho') : p === 'confirm' || p === 'confirm-later' ? (up ? 'apk: instalada com a confirmação do Android' : 'apk: o Android pediu confirmação') : 'apk: recusada (' + p.replace(/^failed: ?/, '') + ')';
  micLog('update', said + ' · v' + (APKINFO.pathFrom || '?') + ' → v' + APKINFO.versionCode);
  // the first update made by the app is the one that lets Android update the next ones without asking
  if (up && /^(silent-asked|confirm)$/.test(p)) LS.set('apkByApp', 1);
  if (p === 'silent-asked' && !up || /^failed/.test(p)) LS.set('apkSilentNo', Date.now());
  appUpd('clearPath').catch(() => { });
}
// In the background (the app left the screen), on Wi-Fi, Android 12 or later, once the app has installed one update
// itself: the new APK installs without asking, if Android allows it. Never during a recording or an open record.
async function apkQuiet() {
  try {
    if (!NATIVE || !appUpdOk() || !APKINFO || !(APKINFO.sdk >= 31) || !LS.get('apkByApp', 0)) return;
    if (Date.now() - LS.get('apkSilentNo', 0) < 24 * H || updBusy()) return;
    const url = LS.get('apkUrl', ''), v = LS.get('apkNew', 0); if (!url || !(v > APKINFO.versionCode)) return;
    // the same version is asked for once (leaving the screen again, or the page reloading, does not ask twice)
    const asked = LS.get('apkAsked', {}); if (asked.v === v && Date.now() - asked.t < 10 * 60e3) return;
    micLog('update', 'apk: a instalar em segundo plano (Wi-Fi)');
    await appUpd('install', { url, wifiOnly: true });
    LS.set('apkAsked', { v, t: Date.now() });
  } catch (e) { micLog('update', 'apk: em segundo plano não (' + String(e && e.message || e).slice(0, 60) + ')'); }
}
// "Procurar atualizações" in Mais › Ajuda: the page (new service worker) and, in the APK, the Release, right now.
async function updCheckNow() {
  toast('A procurar atualizações…');
  let web = 'same';
  try {
    const reg = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration();
    if (reg) { await reg.update(); if (reg.installing || reg.waiting) web = 'new'; }
  } catch (e) { web = 'fail'; }
  const apk = await apkCheck(true);
  if (apk === 'new') return; // the bar is showing
  if (web === 'new') { updWin = Date.now() + 20000; toast('A transferir a versão nova…'); return; } // applied by itself when it is ready
  toast(web === 'fail' || apk === 'fail' ? 'Não foi possível procurar atualizações. Verifica a internet.' : 'A app está atualizada');
}
Object.assign(EXTRA_ACTIONS, {
  updcheck() { updCheckNow(); },
  updnow() {
    if (document.body.classList.contains('open')) return toast('Guarda ou fecha o registo aberto e toca outra vez em Atualizar.');
    const el = $('#lgin'); if (el && el.value.trim()) sessionStorage.setItem('lginKeep', el.value);
    if (stuck()) return; // (it would lose what is only on the screen)
    hLeave(() => location.reload());
  },
  async apkupd() {
    try { APKINFO = await appUpd('info'); } catch (e) { return toast('Não foi possível ver a versão instalada'); }
    if (!APKINFO.canInstall) {
      return openSheet(`<h3>Autorizar atualizações<button class="btn sm" data-a="close">Agora não</button></h3><p>Para instalar a versão nova, o Android precisa que autorizes esta app a instalar apps. Só é usado para as atualizações da própria app, e o Android pede sempre confirmação antes de instalar.</p><button class="btn pri wide" data-a="apkallow">Abrir definições</button><small class="mute" style="display:block;margin-top:.6rem">Depois de autorizar, volta e toca outra vez em Atualizar.</small>`);
    }
    const url = LS.get('apkUrl', ''); if (!url) return apkCheck(true);
    const h = window.Capacitor.addListener('AppUpdate', 'progress', d => updBar('apk', tr('A descarregar a atualização… {n}%').replace('{n}', d.pct >= 0 ? d.pct : '…')));
    updBar('apk', tr('A descarregar a atualização… {n}%').replace('{n}', 0));
    // Android 12 and later: through PackageInstaller, so that the next updates may install alone (an older APK
    // without it answers with an error, and Android's installer opens as before)
    if (APKINFO.sdk >= 31) {
      try { await appUpd('install', { url }); micLog('update', 'apk: instalação pedida pela app'); updBar('apk', tr('A instalar…')); return; }
      catch (e) { micLog('update', 'apk: PackageInstaller não (' + String(e && e.message || e).slice(0, 60) + '), instalador do Android'); }
      finally { try { h.remove(); } catch (e) { } }
    }
    try { await appUpd('downloadAndInstall', { url }); updBar('apk'); }
    catch (e) { updBar('apk'); toast(/needs-permission/.test(String(e && e.message || e)) ? 'Autoriza esta app a instalar atualizações e toca outra vez em Atualizar.' : 'Não foi possível descarregar a atualização. Tenta outra vez.'); }
    finally { try { h.remove(); } catch (e) { } }
  },
  apkallow() { closeSheet(); appUpd('openInstallSettings').catch(() => toast('Abre as definições do Android › Apps › Bebé › Instalar apps desconhecidas.')); }
});
['updnow', 'apkupd', 'apkallow'].forEach(a => VIEW_OK.add(a));

// ---------- Mais › Ajuda › Enviar opinião ----------
// What the person writes, the version of the app and, only if they tick it, the list of misunderstood records.
// Nothing leaves the phone on its own: the text goes to Android's share sheet and the person chooses where it goes.
function fbText(msg, withMiss) {
  const ver = [tx('Versão {a}', { a: APP_VER }), typeof apkVersion === 'function' && apkVersion() ? 'APK ' + apkVersion() : '', LANG, NATIVE ? 'Android' : 'web'].filter(Boolean).join(' · ');
  const miss = withMiss && typeof lgMissText === 'function' ? lgMissText() : '';
  return [tr('Opinião sobre a app'), String(msg || '').trim(), ver, miss ? tr('Registos mal percebidos') + '\n' + miss : ''].filter(Boolean).join('\n\n');
}
async function fbShare(text, title) {
  const C = window.Capacitor, T1 = tr(title || 'Opinião sobre a app');
  try {
    if (NATIVE && C && C.Plugins && C.Plugins.Share) { await C.Plugins.Share.share({ title: T1, text, dialogTitle: tr(title ? 'Partilhar' : 'Enviar opinião') }); return 'native'; }
    if (navigator.share) { await navigator.share({ title: T1, text }); return 'web'; }
  } catch (e) { return 'cancel'; }
  try { await navigator.clipboard.writeText(text); toast('Copiado. Cola-o numa mensagem.'); return 'copy'; } catch (e) { toast('Não foi possível copiar: seleciona o texto'); return 'none'; }
}
Object.assign(EXTRA_ACTIONS, {
  feedback() {
    const n = (LS.get('lgMiss', []) || []).length;
    openSheet(`<h3>Enviar opinião<button class="btn sm" data-a="close">Fechar</button></h3>
      <p class="mute">Escreve o que correu bem, o que correu mal e o que mudavas. Só sai do telemóvel se escolheres para onde o enviar.</p>
      <textarea id="fbtext" rows="7" maxlength="4000" placeholder="${esc(tr('A tua opinião'))}"></textarea>
      ${n ? `<label class="row" style="gap:.5rem;margin:.6rem 0"><input type="checkbox" id="fbmiss"> <span>${esc(tx('Juntar os registos mal percebidos ({n})', { n }))}</span></label>` : ''}
      <small class="mute" style="display:block;margin:.4rem 0 .6rem">${esc(tx('Vai também a versão da app ({a}).', { a: APP_VER }))}</small>
      <button class="btn pri wide" data-a="fbsend">Escolher onde enviar</button>`);
  },
  async fbsend() {
    const t = $('#fbtext'), m = $('#fbmiss'), msg = t ? t.value.trim() : '';
    if (!msg && !(m && m.checked)) { toast('Escreve primeiro a tua opinião.'); if (t) t.focus(); return; }
    const r = await fbShare(fbText(msg, !!(m && m.checked)));
    if (r === 'native' || r === 'web') { closeSheet(); toast('Obrigado pela opinião!'); }
  }
});
