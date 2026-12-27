'use strict';
/* The colours of the first instant, before temas.js and app.js arrive: the theme of this phone and whether it is night, so
   that the page is never painted first in other colours (T-107c). temas.js (thApply) and app.js (applyTheme) say it again later. */
try {
  const E = document.documentElement, pre = DEMO ? 'btd:' : LS_BASE + 'p:'; let c = ''; try { c = JSON.parse(localStorage.getItem(pre + 'cor')); } catch (e) { }
  E.dataset.cor = typeof c === 'string' && /^[a-z]{3,12}$/.test(c) ? c : 'lavanda';
  const m = lsRaw('theme', 'auto'), h = new Date().getHours(), n = m === 'night' || m !== 'day' && (h >= 21 || h < 7);
  E.dataset.theme = n ? 'night' : 'day'; E.toggleAttribute('data-deep', n && h < 5 && !!lsRaw('deep', true)); if (lsRaw('dawn', false) === true && lsRaw('viewer', false) !== true) E.setAttribute('data-dawn', '');
} catch (e) { }
/* Caixa negra: the technical events and errors of this phone, the last 500, so that a problem can be told from its code
   (docs/ERROS.md). Second script of the page, so that an error in any other one is caught; of i18n.js, the only one before
   it, it is noted that it did not come.
   Rules:
   - it never keeps what the family writes or says: no records, names, dictated text, keys or passphrases. Every text
     goes through cxTxt, which takes out anything in quotes, addresses, long tokens and every word that is in the
     records or in a field on the screen;
   - it stays on the phone (one box for all the babies) until the person taps "Copiar" or "Partilhar";
   - it never gets in the way: a failure in here is silent, and a full storage empties the box first (the records matter more). */
const CX_MAX = 500, CX_KEY = /[?&]demo=1/.test(location.search) ? 'btd:caixa' : (/\/beta\//.test(location.pathname) ? 'btb' : 'bt') + 'p:caixa';
// type of the filter, in the order of the chips; the code's prefix gives the type
const CX_TYPES = { JS: 'App', VOZ: 'Voz', NAT: 'Android', SYNC: 'Sincronização', COP: 'Cópias', ATU: 'Atualizações', SW: 'Sem internet', DAD: 'Dados' };
// code: [what happened, 1 when it is a failure]. A code never changes its meaning and is never used again for something else.
const CX_CODES = {
  'JS-001': ['Erro na app', 1], 'JS-002': ['Uma tarefa da app falhou', 1], 'JS-003': ['Um ficheiro da app não carregou', 1], 'JS-004': ['Demasiados erros seguidos: alguns não foram guardados', 1],
  'VOZ-001': ['Não ouviu nada', 1], 'VOZ-002': ['Reconhecimento de voz sem rede', 1], 'VOZ-003': ['Microfone sem autorização', 1], 'VOZ-004': ['Língua da voz não disponível', 1], 'VOZ-005': ['Microfone ocupado ou indisponível', 1],
  'VOZ-006': ['O microfone não começou a ouvir', 1], 'VOZ-007': ['O reconhecimento de voz parou com erro', 1], 'VOZ-008': ['Sem reconhecimento de voz neste telemóvel', 1], 'VOZ-009': ['Sem internet e sem voz offline', 1],
  'VOZ-010': ['O reconhecimento não aceitou os extras', 1], 'VOZ-011': ['O microfone não respondeu ao cancelar', 1], 'VOZ-012': ['Falhou a transferência da voz offline', 1], 'VOZ-013': ['Falhou a voz sem internet (Vosk)', 1], 'VOZ-014': ['O ecrã apagou durante a gravação', 1],
  'VOZ-101': ['Toque no microfone'], 'VOZ-102': ['Motor de voz escolhido'], 'VOZ-103': ['A ouvir'], 'VOZ-104': ['Fim da escuta'], 'VOZ-105': ['A escuta recomeçou depois de uma pausa'], 'VOZ-106': ['Paragem pedida'], 'VOZ-107': ['Extras do reconhecimento'],
  'VOZ-108': ['Teste dos extras'], 'VOZ-109': ['Explicação do microfone'], 'VOZ-110': ['Gravação contínua terminada'], 'VOZ-111': ['Transferência da voz offline'], 'VOZ-112': ['Voz sem internet (Vosk)'], 'VOZ-113': ['Gemini Nano'], 'VOZ-114': ['Palavras não percebidas'],
  'NAT-001': ['Falhou o cronómetro do ecrã bloqueado', 1], 'NAT-002': ['Falhou um lembrete do Android', 1], 'NAT-003': ['Falhou a leitura em voz alta', 1], 'NAT-004': ['Falhou o Gemini Nano', 1], 'NAT-005': ['Falhou outra função do Android', 1], 'NAT-006': ['Falhou o plugin de voz', 1], 'NAT-007': ['Falhou o plugin do Vosk', 1],
  'SYNC-001': ['Sem ligação ao servidor', 1], 'SYNC-002': ['O servidor respondeu com erro', 1], 'SYNC-003': ['O servidor recusou o acesso', 1], 'SYNC-004': ['O servidor está desatualizado', 1], 'SYNC-005': ['Registo da família que não se consegue abrir', 1], 'SYNC-006': ['Falhou a sincronização por GitHub', 1], 'SYNC-007': ['Outra falha na sincronização', 1], 'SYNC-008': ['Falhou a passagem do GitHub para a família', 1], 'SYNC-009': ['Registo grande demais para a família', 1],
  'SYNC-101': ['Sincronização feita'], 'SYNC-102': ['Diagnóstico do servidor'],
  'COP-001': ['A pasta das cópias não está acessível', 1], 'COP-002': ['A chave das cópias não está neste telemóvel', 1], 'COP-003': ['Falhou a cópia de segurança', 1], 'COP-004': ['Falhou a reposição de uma cópia', 1], 'COP-005': ['Palavra-passe da cópia errada', 1], 'COP-006': ['Falhou a leitura de um ficheiro da pasta', 1], 'COP-101': ['Cópia de segurança feita'], 'COP-102': ['Cópia reposta'],
  'ATU-001': ['Falhou a procura de atualizações', 1], 'ATU-002': ['Falhou a instalação da atualização', 1], 'ATU-101': ['Atualização da app'], 'ATU-102': ['Versão nova aberta'],
  'SW-001': ['Falhou o registo do modo sem internet', 1], 'SW-002': ['Falhou a preparação do modo sem internet', 1], 'SW-003': ['Um ficheiro não veio da rede nem da cópia', 1], 'SW-004': ['Erro no modo sem internet', 1],
  'DAD-001': ['Armazenamento cheio', 1], 'DAD-002': ['Dados guardados que não se conseguem ler', 1]
};
const cxFail = c => !!(CX_CODES[c] || [])[1], cxType = c => String(c).split('-')[0];

// ---------- what never goes in ----------
// own: only the family's records and names, not what is open in a text box (the dictation itself is there, see npal.js)
function cxPrivate(own) {
  const W = new Set(), add = s => { for (const w of String(s == null ? '' : s).toLowerCase().split(/[^\p{L}\p{N}]+/u)) if (w.length > 1) W.add(w); };
  const deep = v => { if (typeof v === 'string') add(v); else if (v && typeof v === 'object') for (const k in v) deep(v[k]); };
  try { for (const r of recs.values()) if (r.u > 0) for (const k in r) if (!/^(id|k|by|m|type|s0|s1|side|col|cons|loc|mood|cat|milk|cal|sex|shift)$/.test(k)) deep(r[k]); } catch (e) { }
  try { for (const p of profIds()) add(profName(p)); } catch (e) { }
  if (!own) try { for (const e of document.querySelectorAll('input,textarea')) if (!/^(checkbox|radio|button|time|date)$/.test(e.type)) add(e.value); } catch (e) { }
  return W;
}
// num: the numbers are technical (milliseconds, versions) and stay
function cxTxt(s, num) {
  s = String(s == null ? '' : s).replace(/\s+/g, ' ');
  s = s.replace(/"[^"]*"|“[^”]*”|«[^»]*»|`[^`]*`|(^|[^\p{L}])'[^']*'/gu, '$1…').replace(/["“«`].*$/u, '…')
    .replace(/\b(?:https?|blob|file|content):\/*[^\s)]+/gi, u => { const f = /\/([\w-]+\.(?:js|css|html|json|webmanifest|png))(?:[?#:]|$)/.exec(u); return f ? f[1] : '…'; })
    .replace(/\S+@\S+/g, '…').replace(/[A-Za-z0-9_\-+/=]{16,}/g, t => /\d/.test(t) || /[A-Z]/.test(t) && /[_\-+/=]/.test(t) || t.length > 40 ? '…' : t);
  if (!num) s = s.replace(/\d+(?:[.,:]\d+)*/g, '#');
  const W = cxPrivate(); if (W.size) s = s.replace(/[\p{L}\p{N}]+/gu, w => W.has(w.toLowerCase()) && !CX_WORDS.has(w.toLowerCase()) ? '…' : w);
  return s.slice(0, 160).trim();
}
// words of the app's own messages: they stay even when a note also has them ("rede", "erro"); never a name
const CX_WORDS = new Set('a à ao as às com da das de do dos e é em na não no nos nas o os ou para pela pelo por que se sem um uma the to of is not in on at for and or null undefined function error failed cannot read properties erro rede voz android vosk texto sessão sessões palavras fim apk web versão extras ms'.split(' '));
const cxErr = e => ({ m: cxTxt(e && (e.name && e.message ? e.name + ': ' + e.message : e.message || e.name) || (typeof e === 'string' ? e : 'sem descrição')) });
// the first place in the app's own files where it happened: file, line and column, never the text of the page
const cxAt = e => { const m = /([\w-]+\.js)(?:\?[^:\s]*)?:(\d+):(\d+)/.exec(e && e.stack || ''); return m ? m[1] + ':' + m[2] + ':' + m[3] : ''; };

// ---------- the ring ----------
let cxNew = [], cxTimer = 0, cxOff = false, cxBurst = [0, 0];
const cxAll = () => { let L = []; try { L = JSON.parse(localStorage.getItem(CX_KEY)) || []; } catch (e) { } if (!Array.isArray(L)) L = []; return cxJoin(L.filter(x => x && typeof x.c === 'string' && x.t), cxNew).slice(-CX_MAX); };
// the same failure again and again counts as one line with how many times (a retry every few seconds must not empty the ring)
function cxJoin(A, B) {
  const L = A.slice(); for (const x of B) { const y = L[L.length - 1]; if (y && cxFail(x.c) && y.c === x.c && JSON.stringify(y.d || 0) === JSON.stringify(x.d || 0) && x.t - y.t < 36e5) L[L.length - 1] = { ...y, t: x.t, n: (y.n || 1) + (x.n || 1) }; else L.push(x); }
  return L;
}
function cxSave() {
  clearTimeout(cxTimer); cxTimer = 0; if (!cxNew.length || cxOff) return;
  const L = cxAll(); cxNew = [];
  try { localStorage.setItem(CX_KEY, JSON.stringify(L)); } catch (e) { try { localStorage.setItem(CX_KEY, JSON.stringify(L.slice(-50))); } catch (e2) { cxFree(); cxNew = L.slice(-50); } } // no room at all: the last ones stay in memory until there is
}
// room for the records when the storage is full
const cxDrop = c => { cxNew = cxNew.filter(x => x.c !== c); const L = cxAll().filter(x => x.c !== c); cxNew = []; try { localStorage.setItem(CX_KEY, JSON.stringify(L)); } catch (e) { } }; // the events of one code
function cxFree() { cxNew = []; try { localStorage.removeItem(CX_KEY); localStorage.removeItem(CX_KEY.replace('caixa', 'npal')); } catch (e) { } }
// d: numbers, true/false and short technical texts. Texts are always cleaned here, whoever calls.
function cx(code, d) {
  try {
    if (!CX_CODES[code]) return;
    // an error in a loop: at most 40 failures every 10 seconds
    if (cxFail(code)) { const now = Date.now(); if (now - cxBurst[0] > 1e4) cxBurst = [now, 0]; if (++cxBurst[1] > 40) { if (cxBurst[1] > 41) return; code = 'JS-004'; d = null; } }
    const o = {}; for (const k in d || {}) { const v = d[k]; if (v == null || v === '') continue; o[k] = typeof v === 'number' ? Math.round(v * 10) / 10 : typeof v === 'boolean' ? v : k === 'm' || k === 'em' ? String(v).slice(0, 160) : cxTxt(v, true); }
    const x = { t: Date.now(), c: code }; if (Object.keys(o).length) x.d = o; cxNew.push(x); if (cxNew.length > CX_MAX) cxNew = cxNew.slice(-CX_MAX);
    // a failure is written at once (the page may be about to die); the rest together, half a second later
    if (cxFail(code)) cxSave(); else if (!cxTimer) cxTimer = setTimeout(cxSave, 500);
  } catch (e) { }
}
const cxE = (code, e, d) => { try { cx(code, { ...cxErr(e), em: cxAt(e), ...d }); } catch (x) { } };
// a call to the Android side: its failure is noted and goes on to who called
const CX_PLUG = { LockCard: 'NAT-001', LocalNotifications: 'NAT-002', Tts: 'NAT-003', Nano: 'NAT-004', Speech: 'NAT-006', VoskSpeech: 'NAT-007', BackupFolder: 'COP-001', AppUpdate: 'ATU-002' };
const cxNat = (plugin, method, p) => { try { p.then(null, e => cxE(CX_PLUG[plugin] || 'NAT-005', e, { plugin, f: String(method) })); } catch (e) { } return p; };

addEventListener('error', e => {
  if (e.target && e.target !== window && e.target.tagName) { const f = /([\w-]+\.\w+)(?:[?#]|$)/.exec(e.target.src || e.target.href || ''); cx('JS-003', { f: f ? f[1] : e.target.tagName.toLowerCase() }); return; }
  if (/^ResizeObserver loop/.test(e.message || '')) return;
  const f = /([\w-]+\.\w+)(?:[?#]|$)/.exec(e.filename || ''); cxE('JS-001', e.error || String(e.message || ''), { em: cxAt(e.error) || (f ? f[1] + ':' + e.lineno + ':' + e.colno : '') });
}, true);
if (typeof tr !== 'function') cx('JS-003', { f: 'i18n.js' });
addEventListener('unhandledrejection', e => cxE('JS-002', e.reason));
addEventListener('pagehide', cxSave); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') cxSave(); });
// the service worker has no localStorage: it leaves its failures in a cache of its own, read here on opening and when it says so
async function cxSw() {
  try {
    if (!window.caches || !await caches.has('caixa')) return; const c = await caches.open('caixa');
    for (const q of await c.keys()) { const r = await c.match(q); await c.delete(q); const x = r && await r.json().catch(() => null); if (x && /^SW-/.test(x.c)) cx(x.c, { m: cxTxt(x.m || ''), f: x.f || '', v: x.v || '' }); }
  } catch (e) { }
}
setTimeout(cxSw, 2500); if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'caixa') cxSw(); });

// ---------- the microphone's events (micLog in extras.js), with the names the diagnosis always had ----------
const CX_EV = { tap: 'VOZ-101', engine: 'VOZ-102', listening: 'VOZ-103', 'native-start': 'VOZ-103', end: 'VOZ-104', restart: 'VOZ-105', stop: 'VOZ-106', extras: 'VOZ-107', 'fallback-ok': 'VOZ-107', fallback: 'VOZ-010', probe: 'VOZ-108', 'explain-yes': 'VOZ-109', 'explain-no': 'VOZ-109', conversa: 'VOZ-110', screen: 'VOZ-014', download: 'VOZ-111', vosk: 'VOZ-112', nano: 'VOZ-113', update: 'ATU-101' };
const CX_VOZ = [[/^vosk /, 'VOZ-013'], [/^(download|voz offline)/, 'VOZ-012'], [/^sem fim/, 'VOZ-011'], [/^no-speech/, 'VOZ-001'], [/^network/, 'VOZ-002'], [/^(not-allowed|service-not-allowed)/, 'VOZ-003'], [/^language-/, 'VOZ-004'], [/^audio-capture/, 'VOZ-005'], [/^(no-start|start)/, 'VOZ-006'], [/^(no-bridge|no-api|not-available)/, 'VOZ-008'], [/^offline-none/, 'VOZ-009']];
function cxMicLog(ev, d) {
  const code = ev === 'error' ? (CX_VOZ.find(x => x[0].test(d)) || [0, 'VOZ-007'])[1] : /^apk: (recusada|PackageInstaller não|em segundo plano não|o Android não instalou)/.test(d) ? 'ATU-002' : CX_EV[ev]; if (!code) return;
  const o = { ev, x: d };
  // a failure of the voice: the engine, how long it ran and how many words were heard
  if (code < 'VOZ-1' && cxType(code) === 'VOZ') try { o.motor = (LS.get('micEngine', null) || {}).engine || micWhere(); if (micCur) { o.ms = Date.now() - micCur.t0; o.pal = micCur.words ? micCur.words() : 0; } } catch (e) { }
  cx(code, o);
}
// the last events of the voice and the updates, for the microphone's diagnosis
const cxMic = n => cxAll().filter(x => x.d && x.d.ev).slice(-(n || 10)).map(x => ({ t: x.t, ev: x.d.ev, d: x.d.x || '', c: x.c }));

// ---------- Mais › Ajuda › Caixa negra ----------
let cxSel = '';
const cxWhen = t => { const d = new Date(t); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds()); };
const CX_FIELD = { plugin: 'plugin', f: 'em', em: 'linha', motor: 'motor', ms: 'ms', pal: 'palavras', http: 'HTTP', n: 'n', v: 'versão' };
const cxDet = d => !d ? '' : Object.keys(d).map(k => k === 'm' || k === 'x' ? d[k] : k === 'ev' ? '' : (CX_FIELD[k] || k) + ' ' + d[k]).filter(Boolean).join(' · ');
const cxList = sel => cxAll().filter(x => !sel || (sel === '!' ? cxFail(x.c) : cxType(x.c) === sel)).reverse();
// what is copied or shared: technical and in Portuguese, whoever reads it looks the code up in docs/ERROS.md
function cxText(sel) {
  const L = cxList(sel), head = ['Caixa negra', 'Versão ' + APP_VER, typeof apkVersion === 'function' && apkVersion() ? 'APK ' + apkVersion() : '', LANG, micWhere(), (/Android [\d.]+|iPhone OS [\d_]+|Windows NT|Mac OS X/.exec(navigator.userAgent) || [''])[0], (/Chrome\/\d+/.exec(navigator.userAgent) || [''])[0]].filter(Boolean).join(' · ');
  return head + '\n' + L.map(x => `${cxWhen(x.t)} ${x.c}${x.n > 1 ? ' ×' + x.n : ''} ${(CX_CODES[x.c] || [''])[0]}${x.d ? ' · ' + cxDet(x.d) : ''}`).join('\n');
}
function cxHtml() {
  const A = cxAll(), have = Object.keys(CX_TYPES).filter(k => A.some(x => cxType(x.c) === k)), L = cxList(cxSel);
  const chip = (v, t) => `<button class="chip ${cxSel === v ? 'on' : ''}" data-a="cxsel" data-v="${v}" aria-pressed="${cxSel === v}">${esc(tr(t))}</button>`;
  return `<div class="chips" role="group" aria-label="${esc(tr('Mostrar'))}">${chip('', 'Tudo')}${chip('!', 'Só falhas')}${have.map(k => chip(k, CX_TYPES[k])).join('')}</div>
    <ul class="cx">${L.slice(0, 200).map(x => `<li class="${cxFail(x.c) ? 'bad' : ''}"><div class="b"><div class="t"><span data-t>${esc(tr((CX_CODES[x.c] || ['?'])[0]))}</span>${x.n > 1 ? ` <b data-notr>×${x.n}</b>` : ''}</div><div class="s" data-notr>${esc(cxWhen(x.t))} · <b>${esc(x.c)}</b>${x.d ? ' · ' + esc(cxDet(x.d)) : ''}</div></div></li>`).join('') || `<li><p class="mute">${esc(tr('Nada registado.'))}</p></li>`}</ul>
    ${L.length > 200 ? `<p class="mute" data-t>${esc(tx('Estão à vista os 200 mais recentes de {n}. Copiar e Partilhar levam todos.', { n: L.length }))}</p>` : ''}`;
}
function cxPaint() { const b = document.querySelector('#cxbox'); if (b) { b.innerHTML = cxHtml(); trDom(b); } }
function cxSheet() {
  cxSw(); openSheet(`<h3>Caixa negra<button class="btn sm" data-a="close">Fechar</button></h3>
    <p class="mute" style="margin-top:0">O que a app fez e o que falhou neste telemóvel, os últimos 500 acontecimentos. Não tem registos do bebé nem nomes. Do que ditas, só tem as palavras que a app não percebeu, sem os números nem os nomes que reconhece. Lê antes de partilhar. Só sai daqui se tocares em Copiar ou em Partilhar.</p>
    <div class="row"><button class="btn pri" style="flex:1" data-a="cxshare">Partilhar</button><button class="btn" style="flex:1" data-a="cxcopy">Copiar</button></div>
    <div id="cxbox" style="margin-top:.8rem">${cxHtml()}</div>
    <button class="btn sm" data-a="cxclear" style="margin-top:.8rem">Esvaziar</button>`);
}
