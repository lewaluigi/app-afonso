'use strict';
// ---------- continuous recording ("modo conversa") ----------
// One tap, as long as the person wants to talk, with pauses, until "Parar e perceber" or 5 minutes (a warning at 4:30).
// Android's recogniser ends a session after every pause: the plugin starts a new one at once, without a sound, and
// this joins the text of every session. No word may be lost between sessions: a session that ends without a final
// result keeps its last partial result. The sessions are joined with a full stop.

// ----- joining the sessions (no page needed: tested in node) -----
const CV_MAX_MS = 5 * 60e3, CV_WARN_MS = 4.5 * 60e3;
function cvNew(now) { now = now || Date.now(); return { segs: [], cur: '', fin: false, diag: [], t0: now, ts: now }; }
const cvWords = t => String(t || '').trim().split(/\s+/).filter(Boolean);
const cvKey = w => String(w).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
// What the current session has heard so far (partial or final): the latest replaces the one before.
// at: when each word was said, as near as the partial results tell: it is first seen after it is said, and words that come together
// were said one after the other (about a third of a second each), never before what was already heard. A timer counts from there.
function cvHear(s, text, final, now) {
  const t = String(text || '').replace(/\s+/g, ' ').trim(); if (t && !final) s.live = true; if (!t && !final) return;
  s.cur = t; s.fin = !!final; now = now || Date.now(); const n = cvWords(t).length, at = s.at = (s.at || []).slice(0, n), prev = s.last || s.ts;
  for (let i = at.length; i < n; i++) at.push(Math.min(now, Math.max(prev, now - 350 * (n - i)))); if (n) s.last = now;
}
// When the word number i of all the text was said.
const cvWhen = (s, i) => [...(s.w || []), ...(s.at || [])][i] || s.last || s.ts;
// The same session delivered twice (the same words, 2 or more, as the whole session before, as a final result with no
// partial result before it: nobody was speaking) goes once. Nothing else is taken out: a person who says the same
// words again ("pañal con pis. Pañal con pis, tomó un baño") is heard word by word, and means them.
function cvOverlap(prev, next) {
  const P = cvWords(prev).map(cvKey), N = cvWords(next).map(cvKey);
  return N.length >= 2 && N.length === P.length && N.every((w, j) => w === P[j]) ? N.length : 0;
}
// A session ended (a pause, the stop button or an error): its text joins the rest, and a line for the diagnosis.
function cvEnd(s, err, now) {
  now = now || Date.now();
  let t = s.cur.trim(); const partial = !!t && !s.fin;
  if (t && !s.live && s.segs.length && cvOverlap(s.segs[s.segs.length - 1], t)) t = '';
  if (t) { s.segs.push(t); s.w = (s.w || []).concat(s.at || []); }
  if (t || err || now - s.ts > 300) s.diag.push({ n: s.diag.length + 1, ms: now - s.ts, words: cvWords(t).length, err: err || '', partial });
  s.cur = ''; s.fin = false; s.live = false; s.at = []; s.last = 0; s.ts = now;
}
// Words that never end a sentence (articles, prepositions, "e"…): a session that ends on one was cut by a pause in
// the middle of a sentence, and the next one goes on with it, without a full stop.
const CV_OPEN = new Set(('de da do das dos e a o as os à às ao aos um uma uns umas com na no nas nos em pelas pelos pela pelo para por que ' +
  'mas ou se num numa dum duma the an of and at for with on in to from or el la los las del y con en al un una le les du des et au aux avec ' +
  'pendant sur vers dans pour ou mais de la').split(' ').map(cvKey));
// Words that never start a new record: a session that starts on one goes on with the sentence before ("mamada. na mama esquerda").
const CV_CONT = new Set(('na no nas nos de da do das dos com durante uns umas cerca of with during del con sur du des pendant avec').split(' ').map(cvKey));
const cvContStart = t => { const w = cvWords(t); return !!w.length && CV_CONT.has(cvKey(w[0])); };
const cvOpenEnd = t => { const w = cvWords(t); return !!w.length && !/[.!?…,;:]$/.test(w[w.length - 1]) && CV_OPEN.has(cvKey(w[w.length - 1])); };
// All the text so far, with a full stop between sessions; with live, also what the current session is hearing.
function cvText(s, live) {
  const parts = s.segs.slice(); if (live && s.cur) parts.push(s.cur);
  return parts.reduce((a, b) => !a ? b : /[.!?…]$/.test(a) ? a + ' ' + b : cvOpenEnd(a) || cvContStart(b) ? a + ' ' + b : /[,;:]$/.test(a) ? a.slice(0, -1) + '. ' + b : a + '. ' + b, '');
}
const cvMs = ms => { const t = Math.max(0, Math.round(ms / 1000)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };

// ----- the recording sheet -----
let cvRun = null, CV_TEST_MS = null; // CV_TEST_MS: shorter limits in the tests ({ max, warn })
const cvMax = () => CV_TEST_MS ? CV_TEST_MS.max : CV_MAX_MS, cvWarnAt = () => CV_TEST_MS ? CV_TEST_MS.warn : CV_WARN_MS;
function cvAwake(on) {
  try { if (typeof speechBridge === 'function' && speechBridge()) speech('keepAwake', { on }).catch(() => { }); } catch (e) { }
  try {
    if (on && navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request('screen').then(l => { if (cvRun) cvRun.lock = l; else l.release().catch(() => { }); }).catch(() => { });
    else if (!on && cvRun && cvRun.lock) { cvRun.lock.release().catch(() => { }); cvRun.lock = null; }
  } catch (e) { }
}
function cvOpen() {
  if (cvRun) return EXTRA_ACTIONS.cvstop(); // the microphone tapped again: stop and understand
  if (!me || VIEWER()) return;
  if (micCur) { micLast = null; micCur.stop('nova gravação'); }
  const bars = 28;
  try { openSheet(`<h3>A ouvir<button class="btn sm" data-a="cvcancel">Cancelar</button></h3>
    <div class="cvtop"><span class="cvdot" aria-hidden="true"></span><b class="cvtime" data-notr>0:00</b><div class="cvwave" aria-hidden="true">${'<i></i>'.repeat(bars)}</div></div>
    <div class="cvtext" id="cvtext" aria-live="polite"><span class="mute">Fala à vontade, com pausas. Toca em Parar quando acabares.</span></div>
    <div id="valive" hidden></div>
    <p class="cvwarn warn" hidden></p>
    <button class="btn pri wide" data-a="cvstop">Parar e perceber</button>`); } catch (e) { toast('A gravação não abriu. Toca outra vez no microfone.'); throw e; }
  const sh = $('#sheet'), run = cvRun = { t0: Date.now(), mode: '', lv: new Array(bars).fill(0), hidden: 0, warned: false, lock: null };
  const txt = sh.querySelector('#cvtext'), tm = sh.querySelector('.cvtime'), wv = [...sh.querySelectorAll('.cvwave i')], warn = sh.querySelector('.cvwarn');
  const draw = () => wv.forEach((b, k) => { b.style.height = Math.round(8 + run.lv[k] * 92) + '%'; });
  const push = v => { run.lv.push(Math.max(0, Math.min(1, +v || 0))); run.lv.shift(); draw(); };
  cvAwake(true); if (typeof vaNew === 'function') { vaNew(run.t0).live = true; }
  const bar = $('#lbar');
  run.mic = micStart({ cont: true, interim: true, quiet: true, btn: bar && bar.querySelector('.mic'), box: bar,
    onLevel(v) { run.lvSeen = true; push(v); },
    onText(t) { run.text = t; if (txt) { txt.textContent = t; txt.scrollTop = txt.scrollHeight; } if (!run.lvSeen) push(0.35 + Math.random() * 0.5); cvTimers(run); },
    onEnd(text, err) { cvDone(run, text, err); } });
  if (!run.mic) { cvRun = null; cvAwake(false); closeSheet(); return; }
  run.tick = setInterval(() => {
    const el = Date.now() - run.t0;
    if (tm) tm.textContent = cvMs(el);
    if (!run.lvSeen) push(run.lv[run.lv.length - 1] * 0.6);
    cvTimers(run);
    // the sheet was closed another way (back, outside): nothing is kept
    // (only when the sheet is really closed, twice in a row: another sheet over it, or a moment of the screen
    // changing, never ends the recording)
    const shut = !document.body.classList.contains('open');
    if (!run.mode && shut && run.shut) { run.mode = 'cancel'; if (micCur) micCur.stop('folha fechada'); return; }
    run.shut = shut;
    if (!run.warned && el >= cvWarnAt()) { run.warned = true; if (warn) { warn.textContent = tr('Faltam 30 segundos. A gravação para aos 5 minutos.'); warn.hidden = false; } if (typeof haptic === 'function') haptic(); }
    if (!run.mode && el >= cvMax()) { run.mode = 'go'; run.limit = true; if (micCur) micCur.stop('5 minutos'); }
  }, 250);
}
// "Põe um timer para o peito" in the middle of the recording: it starts at once (vozacoes.js) and the recording goes on.
function cvTimers(run) {
  const s = run.mic && run.mic.cv; if (run.mode || !s || typeof vaLive !== 'function') return;
  try { const t = cvText(s, true); if (!t) return; const n = vaLive(t, i => cvWhen(s, i), !s.cur); if (n) micLog('timer', n + ' · ' + cvMs(Date.now() - run.t0)); vaDraw(); } catch (e) { micLog('error', 'timer: ' + e.message); }
}
function cvVisible() {
  if (!cvRun) return;
  if (document.visibilityState === 'hidden') { if (!cvRun.hidden) cvRun.hidden = Date.now(); micLog('screen', 'ecrã desligado ou app em segundo plano durante a gravação'); }
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', cvVisible);
// The end of a recording: cancelled (nothing kept), or the text goes to be understood.
function cvDone(run, text, err) {
  clearInterval(run.tick); cvAwake(false);
  if (cvRun === run) cvRun = null;
  const d = run.mic && run.mic.cv, diag = d ? { t: run.t0, ms: Date.now() - run.t0, engine: (LS.get('micEngine', {}) || {}).engine || '', segs: d.diag.slice(-60), words: cvWords(text).length, err: err || '', hidden: !!run.hidden, mode: run.mode || 'error' } : null;
  if (diag) { LS.set('cvDiag', diag); micLog('conversa', `${diag.segs.length} sessões · ${cvMs(diag.ms)} · ${diag.words} palavras${err ? ' · ' + err : ''}`); }
  if (run.mode === 'cancel') { if ($('#cvtext')) closeSheet(); if (typeof vaDone === 'function' && VT && VT.did.some(d => d.ok && !d.undone && !d.quiet)) { vaToast(); const m = $('#toast span'); if (m) m.prepend(tr('Gravação cancelada. Isto já estava feito:') + ' '); } else toast('Gravação cancelada. Nada foi guardado.'); return; }
  text = String(text || '').trim();
  // stopped by Android (the screen locked, an error): what was heard is kept, and the reason is said
  const lost = !run.mode && (run.hidden || err);
  if (!text) { if ($('#cvtext')) closeSheet(); if (run.hidden && !run.mode) micNotice('Com o ecrã bloqueado, o Android parou o microfone. Mantém o ecrã ligado enquanto falas.'); else if (!err || /no-speech|aborted/.test(err)) toast('Não ouvi nada. Toca no microfone e fala.'); return; }
  // (nothing said about the recording may stop what was heard from being read)
  try { if (lost) micNotice(run.hidden ? 'Com o ecrã bloqueado, o Android parou o microfone. Percebi o que ouvi até aí.' : 'O microfone parou antes do tempo. Percebi o que ouvi até aí.');
  else if (run.limit) toast('Chegou aos 5 minutos. Percebi o que ouvi.'); } catch (e) { }
  if (d && typeof VT !== 'undefined' && VT) VT.when = i => cvWhen(d, i);
  lgTalk(text);
}
// "A perceber…" while the whole text is read (and Gemini Nano, when there is one).
function cvThinking() { openSheet(`<h3>A perceber…</h3><div class="cvtext cvbusy" aria-busy="true"><span class="mute">A ler tudo o que disseste.</span></div>`); }
// The diagnosis: the last continuous recording, session by session.
function cvDiagRows() {
  const d = LS.get('cvDiag', null); if (!d) return [];
  const rs = Math.max(0, d.segs.length - 1), w = n => tx('{a} palavras', { a: n });
  return [[tr('Última gravação contínua'), [`${dmy(d.t)} ${hm(d.t)}`, cvMs(d.ms), w(d.words), tx('{a} sessões ({b} reinícios)', { a: d.segs.length, b: rs }), d.hidden ? tr('ecrã bloqueado') : '', d.err || ''].filter(Boolean).join(' · '), true],
    ...d.segs.slice(0, 30).map(x => [tx('Sessão {a}', { a: x.n }), [cvMs(x.ms), w(x.words), x.partial ? tr('só resultado parcial') : '', x.err || ''].filter(Boolean).join(' · '), true])];
}
if (typeof EXTRA_ACTIONS === 'object') Object.assign(EXTRA_ACTIONS, {
  cvstop() { if (!cvRun || cvRun.mode) return; cvRun.mode = 'go'; const b = $('#sheet [data-a="cvstop"]'); if (b) { b.disabled = true; b.textContent = tr('A perceber…'); } if (micCur) micCur.stop('Parar e perceber'); else cvDone(cvRun, cvRun.text || '', ''); },
  cvcancel() { if (!cvRun) return closeSheet(); cvRun.mode = 'cancel'; if (micCur) micCur.stop('Cancelar'); else cvDone(cvRun, '', ''); }
});
if (typeof module === 'object' && module.exports) module.exports = { cvNew, cvHear, cvEnd, cvText, cvOverlap, cvWords, cvWhen };
