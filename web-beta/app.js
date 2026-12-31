'use strict';
/* Baby tracker. Local-first: everything is saved on the phone at once,
   then merged with a private GitHub repo (see sync section). */

// ---------- half an update ----------
// The service worker of 102 and earlier can serve the page of one version with the files of another (a page kept apart
// for "/?code=…" or "/?a=feed"). Without the files this one needs nothing may run, and above all nothing may be written:
// the old pages kept are dropped and everything is asked for again; without internet, it is said instead of a white page.
// (the same text as in i18n.js, which may be the old one when this file is new, and the other way round: atualizar-partida.js checks it)
async function halfUp() {
  const say = wait => {
    const T = { pt: ['A atualização da app ficou a meio.', 'Os registos estão guardados neste telemóvel. Liga à internet e tenta outra vez.', 'Tentar outra vez', 'A acabar de atualizar a app…', 'Os registos estão guardados neste telemóvel.'], 'pt-BR': ['A atualização do app ficou pela metade.', 'Os registros estão salvos neste celular. Conecte-se à internet e tente de novo.', 'Tentar de novo', 'Terminando de atualizar o app…', 'Os registros estão salvos neste celular.'], en: ['The app update stopped halfway.', 'Your entries are safe on this phone. Connect to the internet and try again.', 'Try again', 'Finishing the app update…', 'Your entries are safe on this phone.'], es: ['La actualización de la app se quedó a medias.', 'Los registros están guardados en este móvil. Conéctate a internet e inténtalo otra vez.', 'Intentar otra vez', 'Terminando de actualizar la app…', 'Los registros están guardados en este móvil.'], fr: ["La mise à jour de l'app s'est arrêtée à mi-chemin.", 'Les notes sont conservées sur ce téléphone. Connectez-vous à internet et réessayez.', 'Réessayer', "Fin de la mise à jour de l'app…", 'Les notes sont conservées sur ce téléphone.'] }, t = T[typeof LANG === 'string' ? LANG : 'pt'] || T.pt;
    document.body.innerHTML = '<main role="alert" id="half" style="padding:4rem 1.4rem;max-width:30rem;margin:auto;font:1.1rem/1.5 system-ui,sans-serif"><h1 style="font-size:1.4rem"></h1><p></p><button style="min-height:3rem;padding:0 1.4rem;border-radius:.8rem;font:inherit;font-weight:700"></button></main>';
    document.querySelector('#half h1').textContent = t[wait ? 3 : 0]; document.querySelector('#half p').textContent = t[wait ? 4 : 1]; const b = document.querySelector('#half button'); if (wait) return b.remove(); b.textContent = t[2]; b.addEventListener('click', () => { try { sessionStorage.removeItem('half'); sessionStorage.removeItem('halfT'); } catch (e) { } location.reload(); });
  };
  // The new service worker takes the place of the old one at the first moment the old one has nothing to answer, and that can be the
  // reload itself: the page was then asked of the one being stopped, and stayed blank until the app was opened again (T-105v). So the
  // new one, once downloaded, is told to come in first (5 s at most; its download is not waited for: that took 3 s more). Says if it did.
  const enter = async () => {
    try {
      const pause = ms => new Promise(k => setTimeout(k, ms)), g = navigator.serviceWorker && await Promise.race([navigator.serviceWorker.getRegistration(), pause(3000)]); if (!g) return false;
      const busy = () => g.waiting || g.active && g.active.state !== 'activated', was = !!busy(); let i = 0;
      while (busy() && i < 50) { if (g.waiting && i % 5 === 0) g.waiting.postMessage('entra'); i++; await pause(100); }
      if (i) await pause(200); return was && !busy();
    } catch (e) { return false; }
  };
  const slow = setTimeout(say, 1000, true);
  try {
    const n = +(sessionStorage.getItem('half') || 0); // (an old app.js clears that count and then fails: three times in ten minutes is the limit, in a list it does not know, T-105w)
    const L = JSON.parse(sessionStorage.getItem('halfT') || '[]').filter(t => Math.abs(Date.now() - t) < 6e5); if (n >= 3 || L.length >= 3) throw new Error('again'); sessionStorage.setItem('halfT', JSON.stringify([...L, Date.now()])); sessionStorage.setItem('half', n + 1);
    // Each file is asked for again with its kept copy out of the way (the service worker would answer with it), and only when
    // all of them are here is the page loaded again. If one fails, what was kept goes back and it is said: this file is
    // still there to say it the next time.
    if (window.caches) {
      const own = k => k.startsWith(/\/beta\//.test(location.pathname) ? 'afonso-beta-' : 'afonso-v'), kept = [], base = location.origin + location.pathname.replace(/[^/]*$/, '');
      for (const k of await caches.keys()) if (own(k)) { const c = await caches.open(k); for (const q of await c.keys()) if (/\/$|\.html$|\.js$|\.css$/.test(new URL(q.url).pathname) && !/\/sw\.js$/.test(new URL(q.url).pathname)) { const r = await c.match(q); if (r) kept.push([k, q.url, r]); } }
      const need = async u => { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw new Error('http ' + r.status); const t = await r.clone().text(); return [u, r, t]; };
      try {
        for (const [k, u] of kept) await (await caches.open(k)).delete(u);
        // (the files this page knows are asked for together with it, not after it: one wait less, T-105y)
        const got = new Map(), ask = u => { if (!got.has(u)) { const w = need(u); w.catch(() => { }); got.set(u, w); } return got.get(u); }, first = need(base);
        document.querySelectorAll('script[src], link[rel="stylesheet"]').forEach(e => { const u = e.src || e.href; if (u.startsWith(base) && !/[?#]/.test(u)) ask(u); });
        const page = await first, js = [...page[2].matchAll(/<(?:script src|link rel="stylesheet" href)="([^":]+)"/g)].map(m => base + m[1]); if (!js.some(u => /salvar\.js$/.test(u))) throw new Error('old page');
        const files = await Promise.all(js.map(ask)); for (const k of new Set(kept.map(x => x[0]))) { const c = await caches.open(k); for (const q of await c.keys()) if (/\/(index\.html)?$/.test(new URL(q.url).pathname)) await c.delete(q); for (const [u, r] of [page, [base + 'index.html', page[1]], ...files]) await c.put(u, r.clone()); }
      } catch (e) { for (const [k, u, r] of kept) await (await caches.open(k)).put(u, r).catch(() => { }); throw e; }
    }
    await enter();
    for (const s of [10, 40, 100]) setTimeout(() => location.reload(), s * 1000); setTimeout(say, 110e3); location.reload(); // (further and further apart: a page still coming over a slow network is not cut off for ever)
  } catch (e) {
    // without internet, but with the new version already downloaded: it comes in and opens from what is kept
    if (e.message !== 'again' && await enter()) return location.reload();
    clearTimeout(slow); say();
  }
}
if (typeof remLastBox !== 'function' || typeof demoLine !== 'function' || typeof remClean !== 'function' || typeof remMoreHtml !== 'function' || typeof jrPut !== 'function' || typeof svBoot !== 'function' || typeof svArr !== 'function' || typeof outHtml !== 'function' || typeof bkMerge !== 'function' || typeof pdEnd !== 'function' || typeof pdSleeps !== 'function' || typeof pdWait !== 'function' || typeof tmList !== 'function' || typeof vGraphs !== 'function' || typeof mdGate !== 'function' || typeof LG_NET !== 'number' || LG_NET < 2 || typeof mdChosen !== 'function' || typeof mdOverNow !== 'function' || typeof VF_BOTTLE === 'undefined' || typeof msForm !== 'function' || typeof msGood !== 'function' || typeof msPendTemps !== 'function' || typeof cx !== 'function' || typeof ptFala !== 'function' || typeof npLater !== 'function' || typeof mlN !== 'function' || typeof thApply !== 'function' || typeof hjCards !== 'function' || typeof rgStrip !== 'function' || typeof smHtml !== 'function' || typeof PA_V === 'undefined' || typeof SA_V === 'undefined' || typeof TU_V === 'undefined' || typeof FO_V === 'undefined' || typeof vaNew !== 'function' || typeof hjTop !== 'function' || typeof buildReport !== 'function' || typeof NUNITO !== 'object' || !pdfDoc().nu) { // (the files of 107: temas.js, hoje.js, registos.js, semana.js, vozacoes.js, and tmList of cronometros.js; from mdGate on: the net of medicines, the ledger.js that asks it and the vozfix.js that both need; medidas.js, that asks about impossible weights; the files of 105: caixa.js, falado.js, npal.js)
  halfUp();
  throw new Error('half an update: the page is loaded again');
}
try { sessionStorage.removeItem('half'); } catch (e) { }
const APP_NET = 2; // this app.js warns when a sheet with a medicine is closed (ledger.js asks for it)

// ---------- helpers ----------
const $ = (s, e = document) => e.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MIN = 6e4, H = 36e5, DAY = 864e5;
const p2 = n => String(n).padStart(2, '0');
const hm = t => { const d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
const dmy = t => { const d = new Date(t); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear(); };
const day0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
const dur = ms => { ms = Math.max(0, ms); const m = Math.floor(ms / MIN), h = Math.floor(m / 60); return h ? h + 'h ' + p2(m % 60) + 'm' : m + 'm'; };
const clock = ms => { ms = Math.max(0, ms); const s = Math.floor(ms / 1e3), h = Math.floor(s / 3600); return (h ? h + ':' : '') + p2(Math.floor(s / 60) % 60) + ':' + p2(s % 60); };
const toLocal = t => { if (!t) return ''; const d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + 'T' + hm(t); };
const sum = (a, f) => a.reduce((n, x) => n + (+(typeof f === 'function' ? f(x) : x[f]) || 0), 0);
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const r1 = n => Math.round(n * 10) / 10;
// a number typed with a comma or a point ("3,5", "3.5"); NaN when it is not a number
const pNum = v => { const t = String(v == null ? '' : v).trim().replace(/\s+/g, '').replace(',', '.'); return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? parseFloat(t) : NaN; };
const nShow = v => v == null || v === '' || isNaN(v) ? '' : dc(v);
const dc = (n, d) => { const v = d == null ? String(n) : (+n).toFixed(d); return LANG === 'en' ? v : v.replace('.', ','); };
const LS = {
  pre: LS_PRE,
  get(k, d) { try { const v = localStorage.getItem(LS.pre + k); return v == null ? d : JSON.parse(v); } catch (e) { cx('DAD-002', { f: k.replace(/:.*/, '') }); return d; } },
  off: false, // leaving "só ver": what is still on its way is not written again
  set(k, v, quiet) { if (LS.off || winOld()) return true; try { localStorage.setItem(LS.pre + k, JSON.stringify(v)); return true; } catch (e) {
    // full: the technical log goes first, then once more
    cxFree(); try { localStorage.setItem(LS.pre + k, JSON.stringify(v)); return true; } catch (e2) { } if (!quiet) { cx('DAD-001', { f: k.replace(/:.*/, '') }); toast('Armazenamento cheio: exporta os dados'); } return false; // not written
  } }
};
// This window still shows a baby that is no longer in this place of the phone: removed in another window, or removed and the place given
// to another baby meanwhile (every baby put in a place writes there when it started). Nothing of it is written there any more (T-105q).
const placeStart = pre => { try { return localStorage.getItem(pre + 'start'); } catch (e) { return null; } }, winStart = placeStart(LS_PRE);
const winOld = () => { if (DEMO) return false; const v = placeStart(LS.pre); return v != null && v !== winStart || typeof profGone === 'function' && profGone(); };
// A short buzz when something is saved, two when it is deleted. Phones without vibration ignore it.
const haptic = (p = 12) => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) { } };

// ---------- icons ----------
const P = {
  cal: 'M7.5 3.5v3M16.5 3.5v3M4.5 5.5h15v14.5h-15zM4.5 10h15M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 16.8h.01M12 16.8h.01',
  chat: 'M4.5 5.5h15a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4.5 3.5v-3.5h-1a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zM8.5 11h.01M12 11h.01M15.5 11h.01',
  baby: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM9 10.5v.01M15 10.5v.01M9.5 14.2c1.4 1.2 3.6 1.2 5 0M11 3.7c0 1.3.9 2 2 2',
  family: 'M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19.5c0-3 2.5-5.2 5.5-5.2s5.5 2.2 5.5 5.2M16.5 11.5a2.5 2.5 0 1 0 0-5M17.5 14.5c2 .5 3.5 2.3 3.5 4.6',
  phone: 'M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5zM11 18h2',
  globe: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c2.3 2.3 3.5 5.2 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.2-3.5-8.5s1.2-6.2 3.5-8.5z',
  grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
  lock: 'M6.5 10.5h11a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5',
  bell: 'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 20 20',
  clock: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2',
  feed: 'M9 3h6v3l2 3v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9l2-3zM7 13h10',
  breast: 'M3.5 8.5c0 6.300 3.800 11 8.500 11s8.500-4.700 8.500-11M12 12.800a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400z',
  sleep: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  nappy: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z',
  pump: 'M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z',
  med: 'M8.500 15.500l7-7a3.500 3.500 0 0 1 5 5l-7 7a3.500 3.500 0 0 1-5-5zM12 12l5 5',
  temp: 'M12 4a2 2 0 0 1 2 2v8.500a4 4 0 1 1-4 0V6a2 2 0 0 1 2-2zM12 10v7',
  note: 'M5 6h14M5 12h14M5 18h9',
  tummy: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M10 2h4',
  sym: 'M12 8v5M12 16.500v.500M4 19L12 4l8 15z',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  hist: 'M4 6h16M4 12h16M4 18h16',
  chart: 'M5 20V10M12 20V4M19 20v-7',
  health: 'M12 5v14M5 12h14',
  more: 'M5 12h.010M12 12h.010M19 12h.010',
  sun: 'M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1M12 16.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9z',
  auto: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 3v18M12 3a9 9 0 0 1 0 18',
  moon: 'M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z',
  check: 'M5 12.500l4.200 4.200L19 7',
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
  spark: 'M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM18.500 15.500l.700 2 2 .700-2 .700-.700 2-.700-2-2-.700 2-.700z'
};
const ic = k => `<svg class="i" viewBox="0 0 24 24"><path d="${P[k] || P.note}"/></svg>`;
// the breast has its own icon, not the bottle's
const icR = r => ic(r && r.k === 'feed' && r.m === 'breast' ? 'breast' : r && r.k);
const KIND = { feed: 'Refeição', sleep: 'Sono', nappy: 'Fralda', pump: 'Extração', med: 'Medicação', temp: 'Temperatura', note: 'Nota', sym: 'Sintoma', tummy: 'Tempo de bruços', stash: 'Reserva de leite', growth: 'Crescimento', mile: 'Marco', appt: 'Consulta', q: 'Pergunta' };
const T = { cot: 'berço', pram: 'carrinho', arms: 'colo', car: 'carro', other: 'outro', runny: 'líquida', soft: 'mole', seedy: 'granulosa', formed: 'moldada', hard: 'dura', mucousy: 'com muco', calm: 'calmo', happy: 'feliz', fussy: 'rabugento', unsettled: 'agitado', unwell: 'adoentado', meconium: 'mecónio', yellow: 'amarelo', green: 'verde', brown: 'castanho', red: 'vermelho', black: 'preto', white: 'branco/pálido', fridge: 'frigorífico', freezer: 'congelador', thawed: 'descongelado' };
const lab = k => T[k] || k;
P.growth = P.chart; P.stash = P.pump;
const colOf = k => `var(--${({ growth: 'med', stash: 'pump' })[k] || (['feed', 'sleep', 'nappy', 'pump', 'med', 'temp', 'sym', 'tummy'].includes(k) ? k : 'note')})`;

// ---------- data ----------
const recs = new Map();
const EVENT_KINDS = ['feed', 'sleep', 'nappy', 'pump', 'med', 'temp', 'note', 'sym', 'tummy', 'stash'];
// People who log: the two parents plus up to four names added in Settings (grandparents, nanny).
const carers = () => { let x = []; try { x = (recs.get('settings') || {}).carers || []; } catch (e) { } return ['Pai', 'Mãe', ...x]; };
const who = n => carers().includes(n) ? n : n ? 'Outro' : '';
let me = LS.get('me', '');
if (!(typeof me === 'string' && me.length > 0 && me.length <= 20 && me !== 'Visita') && !(me === 'Visita' && LS.get('viewer', false))) me = '';
let cache = {};
const newId = () => Date.now().toString(36).padStart(9, '0') + Math.random().toString(36).slice(2, 6);
function bucketOf(r) {
  if (r.k === 'mile') return 'miles'; if (r.k === 'rem') return 'rem';
  if (!EVENT_KINDS.includes(r.k)) return 'core';
  const d = new Date(parseInt(String(r.id).slice(0, 9), 36) || 0);
  return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1);
}
const bucketRecs = b => [...recs.values()].filter(r => bucketOf(r) === b).sort((a, c) => a.id < c.id ? -1 : 1);
// The app can be open in two windows of the same browser. Each one keeps in onDisk what it last read or wrote of each
// bucket: when the storage has something else, another window wrote it, and those records come in (the newest of each)
// before anything is written over them. Up to 101 the last window to write erased what the other had logged.
// A copy that did not fit is undone here; another window may have read it from the disk meanwhile, and written it again.
// Every window is told which records those were (id and time), takes them out and never reads them back from the disk.
const undone = new Map(), wasUndone = r => !!r && undone.has(r.id) && undone.get(r.id) === (r.u || 0);
const undoCh = typeof BroadcastChannel === 'function' ? new BroadcastChannel('undone') : null, undoSay = list => { try { undoCh && undoCh.postMessage({ pre: LS.pre, list }); } catch (e) { } };
if (undoCh) undoCh.onmessage = e => {
  const d = e.data; if (!d || d.pre !== LS.pre || !Array.isArray(d.list) || DEMO) return;
  undone.clear(); d.list.forEach(x => undone.set(x[0], x[1])); const bs = new Set();
  for (const [id] of undone) { const r = recs.get(id); if (wasUndone(r)) { recs.delete(id); bs.add(bucketOf(r)); } }
  if (!bs.size) return; cache = {}; bs.forEach(b => { onDisk.delete(b); persist(b); }); render(); // (what was there before the copy comes back from the disk)
};
const bKey = b => b === 'rem' ? 'rem' : 'b:' + b, bList = () => [...new Set([...LS.get('buckets', []), 'rem'])]; // where each group is kept; the reminders (110) are out of the way of the versions that do not know them (lembretes.js)
const onDisk = new Map(), rawOf = b => { try { return localStorage.getItem(LS.pre + bKey(b)); } catch (e) { return null; } };
function diskIn(b, sent) { // sent: what another window says it wrote, which may already be gone from the disk
  if (winOld()) return false; // (what is on the disk is of another baby)
  const raw = sent == null ? rawOf(b) : sent; if (raw == null || raw === onDisk.get(b)) return false; if (sent == null) onDisk.set(b, raw);
  let L = [], came = false; try { L = JSON.parse(raw); } catch (e) { } if (!Array.isArray(L)) return false; diskIn.has = new Map(L.map(r => [r && r.id, r && r.u || 0]));
  for (const r0 of L) { const r = clean(r0), l = r && recs.get(r.id); if (r && !wasUndone(r) && (!l || (r.u || 0) > (l.u || 0))) { recs.set(r.id, r); came = true; } }
  if (came) { cache = {}; if (syncCfg && !VIEWER()) { dirty.set(b, (dirty.get(b) || 0) + 1); LS.set('dirty', [...dirty.keys()]); } } // sent already or not: cs: knows. Counted, like touch(): a sync that is sending this bucket right now does not take it as all sent
  return came;
}
// The family changed in the other window (joined, left or swapped): what this one has in memory is of the family before.
// It takes what is on the phone, and only then writes, so that nothing of one family goes to the other.
const famKey = c => !c ? '' : c.cloud ? 'c' + c.fam + (c.wk ? 'w' : '') : 'g' + c.repo;
function adopt() {
  if (DEMO || winOld() || famKey(LS.get('sync', null)) === famKey(syncCfg)) return false;
  recs.clear(); onDisk.clear(); prev.clear(); dirty.clear(); cache = {}; syncCfg = LS.get('sync', null); shas = LS.get('shas', {}); LS.get('dirty', []).forEach(b => dirty.set(b, 1)); load(); return true;
}
// while a copy is going in, or a family is being joined, the other windows wait: all of it, or nothing
const hold = on => { try { on ? localStorage.setItem(LS.pre + 'hold', JSON.stringify(Date.now())) : localStorage.removeItem(LS.pre + 'hold'); } catch (e) { } };
const held = () => { const t = LS.get('hold', 0); return t > 0 && Math.abs(Date.now() - t) < 15e3; };
let heldBy = 0;
addEventListener('storage', e => {
  if (e.storageArea !== localStorage) return;
  if (winOld() && !profGone()) return location.reload(); // another baby has this place now
  if (e.key === LS.pre + 'sync') { if (adopt()) location.reload(); return; }
  if (e.key === LS_BASE + 'p:list' && profGone()) { profWipe(PROFILE); return location.reload(); } // this baby was removed in the other window: what this one wrote before knowing goes too
  if (e.key === LS.pre + 'hold') { heldBy = e.newValue ? Date.now() : 0; if (!held() && bList().map(b => diskIn(b)).some(Boolean)) { scheduleNativeSoon(); render(); } return; }
  // everything of this baby erased in the other window (removed, or left "só ver"): this one starts again, never writes it back
  if (e.key === null || e.key === LS.pre + 'buckets' && e.newValue === null) return location.reload();
  if (['theme', 'deep', 'size'].some(k => e.key === LS.pre + k)) return applyTheme(); // the look chosen in the other window
  const isRem = e.key === LS.pre + 'rem'; if (!isRem && !e.key.startsWith(LS.pre + 'b:') || e.newValue == null) return; if (adopt()) return location.reload(); if (held() || Date.now() - heldBy < 15e3) return; // (notices come in order: what was written during a hold may have been undone since, the disk is read when it ends)
  const b = isRem ? 'rem' : e.key.slice(LS.pre.length + 2); const now = rawOf(b), lost = now != null && now !== e.newValue && diskIn(b, e.newValue); // this window wrote over it before knowing: its records come from the notice itself (nothing on the disk: erased meanwhile, and stays so)
  diskIn.has = null; const came = diskIn(b) || lost;
  if (lost || diskIn.has && bucketRecs(b).some(r => r.u > (diskIn.has.get(r.id) || 0))) persist(b); // both wrote at the same moment and the other one won: what it did not have goes back
  if (came) { scheduleNativeSoon(); render(); }
});
const unsaved = new Set(); let fullAt = 0; // months with records that are only on the screen: the phone has no room for them
function persist(b, quiet) { // false when the phone has no room and the records of this bucket were not written
  if (SV.lock.has(b)) { unsaved.add(b); return false; } // what was there cannot be read and is not set aside yet: nothing is written over it
  diskIn(b); let ok = LS.set(bKey(b), bucketRecs(b), quiet); if (ok) { onDisk.set(b, rawOf(b)); unsaved.delete(b); } else unsaved.add(b);
  if (b === 'rem') return ok; const bs = LS.get('buckets', []); if (!bs.includes(b)) { bs.push(b); ok = LS.set('buckets', bs, quiet) && ok; }
  return ok;
}
function saveAgain() { const was = unsaved.size; for (const b of [...unsaved]) persist(b, true); if (was && !unsaved.size) render(); } // room was made meanwhile
// The times of a record only make sense together. Two people changed different ones: each keeps its own when the result
// makes sense (the end of a breastfeed follows its start and its minutes), or else they all come from the same one.
const TIMEF = ['ts', 'end', 'segs', 'lm', 'rm', 's0', 's1', 'dur'];
function timeMix(o, base, mine, came, late) {
  const A = TIMEF.filter(k => !sameV(mine[k], base[k])), B = TIMEF.filter(k => !sameV(came[k], base[k])); if (!A.length) return o;
  const t = {}, from = r => { for (const k of TIMEF) if (r[k] === undefined) delete t[k]; else t[k] = r[k]; };
  if (!B.length) from(mine); else {
    from(came); for (const k of A) if (late || !B.includes(k)) { if (mine[k] === undefined) delete t[k]; else t[k] = mine[k]; }
    const sumOf = r => (r.lm || 0) + (r.rm || 0), breast = o.k === 'feed' && (o.m || 'breast') === 'breast' && !t.segs;
    if (breast && t.end && sumOf(t) > 0) t.end = t.ts + sumOf(t) * MIN;
    if ([...A, ...B].some(k => k === 'segs' || k === 'dur') || t.end != null && !(t.end > t.ts)) from(late ? mine : came);
  }
  for (const k of TIMEF) if (k in t) o[k] = t[k]; else delete o[k];
  return o;
}
const prev = new Map(); // the last change made here to each record: what it was, and what it became
// Undo: only what that change did. What came from another phone meanwhile stays.
function undoRec(id) {
  const cur = recs.get(id), p = prev.get(id); if (!cur) return null; if (!p || !p.was || p.was.x) { put({ ...cur, x: 1 }); return false; }
  const o = { ...cur }; for (const k of new Set([...Object.keys(p.was), ...Object.keys(p.now)])) if (!['u', 'vt'].includes(k) && !TIMEF.includes(k) && !sameV(p.was[k], p.now[k]) && (sameV(cur[k], p.now[k]) || k === 'x')) { if (p.was[k] === undefined) delete o[k]; else o[k] = p.was[k]; }
  put(timeMix(o, p.now, p.was, cur, false)); return true;
}
function put(r, quiet) {
  if (VIEWER()) return r; adopt();
  if (winOld()) { location.reload(); return r; } // this baby was just removed in the other window
  const old = recs.get(r.id); const was = old ? { ...old } : null, self = old === r;
  r.u = Math.max(Date.now(), old && old.u ? old.u + 1 : 0); if (!r.by) r.by = me; // never older than what it replaces, also with this phone's clock behind
  recs.set(r.id, r); cache = {};
  const b = bucketOf(r); if (typeof edNote === 'function') edNote(self ? null : was, r); prev.set(r.id, { was, now: { ...r } }); const saved = persist(b); if (!saved) fullAt = Date.now(); if (typeof jrPut === 'function') jrPut(r, saved && !unsaved.size); touch(b); scheduleNativeSoon(); if (!quiet) render();
  return r;
}
// Vaccine calendars other than the Portuguese one. Each entry: id, title, when, age in months.
// Sources: Ministerio de Sanidad (CISNS 2026), Santé publique France (2026), NHS / UKHSA (2026), Ministério da Saúde do Brasil (PNI 2026).
const VAX_CAL = {
  ES: [['a-es-v2m', 'Espanha, 2 meses: Hexavalente · Pneumocócica · Meningocócica B · Rotavírus', '2 meses', 2], ['a-es-v4m', 'Espanha, 4 meses: Hexavalente · Pneumocócica · Meningocócica B · Meningocócica C ou ACWY · Rotavírus', '4 meses', 4], ['a-es-v6m', 'Espanha, 6 meses: 3.ª dose de rotavírus ou de pneumocócica, conforme a vacina usada', '6 meses', 6]],
  FR: [['a-fr-bcg', 'França, 1 mês: BCG, só para bebés com risco acrescido', '1 mês', 1], ['a-fr-v2m', 'França, 2 meses: Hexavalente · Pneumocócica · Rotavírus (recomendada, 2 ou 3 doses orais entre os 2 e os 6 meses)', '2 meses', 2], ['a-fr-v3m', 'França, 3 meses: Meningocócica B', '3 meses', 3], ['a-fr-v4m', 'França, 4 meses: Hexavalente · Pneumocócica', '4 meses', 4], ['a-fr-v5m', 'França, 5 meses: Meningocócica B', '5 meses', 5], ['a-fr-v6m', 'França, 6 meses: Meningocócica ACWY', '6 meses', 6]],
  GB: [['a-gb-v8w', 'Reino Unido, 8 semanas: Hexavalente (6 em 1) · Rotavírus · Meningocócica B', '8 semanas', 1.85], ['a-gb-v12w', 'Reino Unido, 12 semanas: Hexavalente (6 em 1) · Meningocócica B · Rotavírus', '12 semanas', 2.75], ['a-gb-v16w', 'Reino Unido, 16 semanas: Hexavalente (6 em 1) · Pneumocócica', '16 semanas', 3.7]],
  BR: [['a-br-v0', 'Brasil, ao nascer: BCG · Hepatite B', 'Ao nascer, na maternidade', 0], ['a-br-v2m', 'Brasil, 2 meses: Pentavalente · Poliomielite inativada (VIP) · Pneumocócica · Rotavírus', '2 meses', 2], ['a-br-v3m', 'Brasil, 3 meses: Meningocócica C', '3 meses', 3], ['a-br-v4m', 'Brasil, 4 meses: Pentavalente · Poliomielite inativada (VIP) · Pneumocócica · Rotavírus', '4 meses', 4], ['a-br-v5m', 'Brasil, 5 meses: Meningocócica C', '5 meses', 5], ['a-br-v6m', 'Brasil, 6 meses: Pentavalente · Poliomielite inativada (VIP) · Gripe · Covid-19', '6 meses', 6]],
  XX: [['a-xx-v', 'Vacinas: pede o calendário do teu país no centro de saúde ou ao pediatra', 'A partir das 6 semanas', 1.5]]
};
const CAL_NAME = { PT: 'Portugal', ES: 'Espanha', FR: 'França', GB: 'Reino Unido', BR: 'Brasil', XX: 'Outro país' };
const SEED_CAL = { 'a-vhb0': 'PT', 'a-v2m': 'PT', 'a-v4m': 'PT', 'a-v6m': 'PT', 'a-rota': 'PT' };
for (const c of Object.keys(VAX_CAL)) for (const x of VAX_CAL[c]) SEED_CAL[x[0]] = c;
const calCode = () => { const c = (recs.get('settings') || {}).cal, d = LS.get('calDef', ''); return CAL_NAME[c] ? c : CAL_NAME[d] ? d : 'PT'; };
function list(k) {
  if (k === 'appt' && !cache[k]) {
    const cal = calCode(); let add = false;
    for (const [id, title, when, m] of VAX_CAL[cal] || []) if (!recs.has(id)) { recs.set(id, { id, k: 'appt', cat: 'vax', title, when, m, u: 0 }); add = true; }
    if (add) persist('core');
    // untouched entries of another country's calendar stay out of sight
    return cache[k] = [...recs.values()].filter(r => r.k === k && !r.x && !(SEED_CAL[r.id] && SEED_CAL[r.id] !== cal && !r.u)).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  }
  return cache[k] || (cache[k] = [...recs.values()].filter(r => r.k === k && !r.x && !pdWait(r)).sort((a, b) => (b.ts || 0) - (a.ts || 0)));
}
const DEF = {
  name: 'Bebé', dob: '', bw: '', bl: '', gapH: 4, gapWeeks: 8, wetMin: 6, solids: false,
  meds: [{ id: 'vitd', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }],
  mods: { pump: true, tummy: true, stash: true, miles: true, growth: true, appts: true }
};
function S() { const s = recs.get('settings') || {}; return { ...DEF, ...s, mods: { ...DEF.mods, ...(s.mods || {}) } }; }
function setS(patch, quiet) { put({ ...(recs.get('settings') || { id: 'settings', k: 'settings' }), ...patch }, quiet); }
const dobMs = () => { const d = S().dob; return d ? new Date(d + 'T00:00').getTime() : null; };
// the age today, or on another day
const ageDays = (at = Date.now()) => { const d = dobMs(); return d == null || d > at ? null : pdCount(d, day0(at)); }; // days of the calendar: the hour that changes in October is not a day
// a name the person wrote is never translated nor put into Brazilian spelling; only the default one is
const nameHtml = n => n && n !== 'Bebé' ? '<span data-notr>' + esc(n) + '</span>' : esc(tr(n));
// the page exists only in Portuguese: said before opening it in another language
const privLink = () => `<a class="lnk" href="privacidade.html" target="_blank" rel="noopener">${LANG === 'pt' || LANG === 'pt-BR' ? 'Política de privacidade' : tr('Política de privacidade (em português)')}</a>`;
function ageText(at) {
  const a = ageDays(at); if (a == null) return S().dob ? 'Previsto para ' + dmy(dobMs()) : 'Data de nascimento por definir';
  if (a < 14) return a + (a === 1 ? ' dia' : ' dias');
  if (a < 84) return Math.floor(a / 7) + ' semanas' + (a % 7 ? ' e ' + a % 7 + 'd' : '');
  const m = Math.floor(a / 30.4375);
  if (m >= 24) { const y = Math.floor(m / 12), r = m % 12; return y + ' anos' + (r ? ' e ' + r + (r === 1 ? ' mês' : ' meses') : ''); }
  if (m >= 6) return m + ' meses';
  return m + (m === 1 ? ' mês' : ' meses') + ' e ' + Math.floor((a - m * 30.4375) / 7) + ' sem.';
}

const SEED_APPT = [
  ['a-vhb0', 'vax', 'Vacina da hepatite B (VHB), 1.ª dose', 'Ao nascer, na maternidade', 0],
  ['a-pez', 'visit', 'Rastreio neonatal ("teste do pezinho")', 'Entre o 3.º e o 6.º dia', 0],
  ['a-hear', 'visit', 'Rastreio auditivo neonatal', 'Primeiro mês', 0],
  ['a-rsv', 'vax', 'Imunização sazonal contra o VSR: perguntar se é elegível', 'Época de outono/inverno', 0],
  ['a-c1w', 'visit', 'Consulta de Saúde Infantil: 1.ª semana de vida', '1.ª semana', 0],
  ['a-c1m', 'visit', 'Consulta de Saúde Infantil: 1 mês', '1 mês', 1],
  ['a-c2m', 'visit', 'Consulta de Saúde Infantil: 2 meses', '2 meses', 2],
  ['a-v2m', 'vax', 'PNV 2 meses: Hexavalente (DTPa-Hib-VIP-VHB) 1.ª dose · Pneumocócica (Pn) 1.ª dose · Meningocócica B (MenB) 1.ª dose', '2 meses', 2],
  ['a-c4m', 'visit', 'Consulta de Saúde Infantil: 4 meses', '4 meses', 4],
  ['a-v4m', 'vax', 'PNV 4 meses: Pentavalente (DTPa-Hib-VIP) 2.ª dose · Pneumocócica (Pn) 2.ª dose · MenB 2.ª dose', '4 meses', 4],
  ['a-c6m', 'visit', 'Consulta de Saúde Infantil: 6 meses', '6 meses', 6],
  ['a-v6m', 'vax', 'PNV 6 meses: Hexavalente (DTPa-Hib-VIP-VHB) 3.ª dose', '6 meses', 6],
  ['a-rota', 'vax', 'Vacina do rotavírus: fora do PNV universal, perguntar ao pediatra', 'A partir das 6 semanas', 1.5]
];
const SEED_MILE = ['Primeiro sorriso social', 'Segue um rosto ou um brinquedo com o olhar', 'Levanta a cabeça quando está de bruços', 'Palra e faz sons', 'Segura bem a cabeça', 'Leva as mãos à boca', 'Dá gargalhadas', 'Apoia-se nos antebraços', 'Estica a mão e agarra um brinquedo', 'Rebola', 'Balbucia', 'Senta-se com apoio', 'Senta-se sem apoio', 'Reage quando chamam pelo nome', 'Primeiro dente', 'Gatinha ou desloca-se pelo chão', 'Põe-se de pé com apoio', 'Acena adeus ou bate palmas', 'Diz "mamã" ou "papá" com sentido', 'Primeiros passos sozinho', 'Diz várias palavras', 'Aponta para mostrar o que quer', 'Corre', 'Junta duas palavras'];
const MILE_LATE = 12; // from this position on, milestones of the 6 to 24 month stage
const KINDS = [...EVENT_KINDS, 'growth', 'mile', 'appt', 'q', 'settings', 'rem'];
const TXTF = ['text', 'note', 'title', 'name', 'food', 'dose', 'reaction', 'answer', 'when', 'cat', 'cons', 'loc', 'milk', 'mood', 's0', 's1', 'side', 'type', 'col', 'mid', 'by'];
const NUMF = ['ts', 'end', 'u', 'ml', 'lm', 'rm', 'c', 'kg', 'cm', 'hc', 'dur', 'date', 'o', 'used', 'locTs', 'rh'];
function clean(r) {
  if (!r || typeof r !== 'object' || typeof r.id !== 'string' || !/^[\w-]{1,40}$/.test(r.id) || !KINDS.includes(r.k)) return null;
  for (const n of NUMF) if (n in r) { const v = Number(r[n]); if (r[n] === '' || r[n] == null || !isFinite(v)) delete r[n]; else r[n] = v; }
  if (paIs(r.id)) paClean(r);
  if (r.k === 'appt' && 'm' in r) { const v = Number(r.m); if (r.m == null || r.m === '' || !isFinite(v)) delete r.m; else r.m = v; }
  // "m" is the feed type on feeds; restore it where an earlier version dropped it
  if (r.k === 'feed' && !['breast', 'bottle', 'solid'].includes(r.m)) r.m = r.ml != null || r.milk ? 'bottle' : r.food != null ? 'solid' : 'breast';
  if (EVENT_KINDS.includes(r.k) && !r.ts) return null;
  if (EVENT_KINDS.includes(r.k) && !(r.u > 0)) r.u = r.ts; // written by hand in a file: without it, it would never be sent
  if (r.segs && !(Array.isArray(r.segs) && r.segs.length && r.segs.every(g => g && (g.s === 'L' || g.s === 'R') && isFinite(g.a) && (g.b == null || isFinite(g.b))))) delete r.segs;
  // Photos were removed from this version. A photo from an older version is kept as it came (never shown),
  // so a family that also uses the older app does not lose it; anything that is not a small image is dropped.
  saClean(r); if (r.k === 'settings') { sgClean(r); delete r.rems; } remClean(r); // (108: saude.js)
  if (r.photo && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(r.photo)) delete r.photo;
  if (r.k === 'settings') { if (r.id !== 'settings') return null; if (!Array.isArray(r.meds)) delete r.meds; else r.meds = r.meds.filter(m => m && typeof m.id === 'string' && /^[\w-]{1,40}$/.test(m.id)).map(m => ({ ...m, name: String(m.name || '').slice(0, 60), at: /^\d\d:\d\d$/.test(m.at) ? m.at : '09:00' })); if (r.mods && typeof r.mods !== 'object') delete r.mods; if (r.dob && !/^\d{4}-\d\d-\d\d$/.test(r.dob)) delete r.dob; if (r.sex !== 'm' && r.sex !== 'f') delete r.sex; if (typeof r.shift !== 'string' || r.shift.length > 20) delete r.shift; if ('fo' in r) { const f = foClean(r.fo); if (f) r.fo = f; else delete r.fo; } if ('tur' in r) { const t = tuClean(r.tur); if (t) r.tur = t; else delete r.tur; } if (r.cal != null && !['PT', 'ES', 'FR', 'GB', 'BR', 'XX'].includes(r.cal)) delete r.cal; if (!Array.isArray(r.carers)) delete r.carers; else r.carers = [...new Set(r.carers.map(x => String(x || '').trim().slice(0, 20)).filter(x => x && !['Pai', 'Mãe', 'Visita', 'Outro'].includes(x)))].slice(0, 4); }
  // text fields must be text: a number or object here (from sync or an import) broke the Today screen on every phone
  for (const n of TXTF) if (n in r && typeof r[n] !== 'string') { if (typeof r[n] === 'number' && isFinite(r[n]) || typeof r[n] === 'boolean') r[n] = String(r[n]); else delete r[n]; }
  if ('tp' in r || 'pa' in r) { if (r.k !== 'note' || r.tp !== 1 || !tuName(r.pa)) { delete r.tp; delete r.pa; } else r.pa = r.pa.trim(); } // a hand-over (turno.js)
  delete r.anc; // (a list of versions kept for a few days before 102)
  if ('vt' in r && !(typeof r.vt === 'object' && r.vt && !Array.isArray(r.vt) && Object.keys(r.vt).length <= 400 && Object.values(r.vt).every(n => typeof n === 'number' && n >= 0 && n <= (r.u || 0)))) delete r.vt; // when each value was last changed (cloud.js)
  for (const n in r) if (typeof r[n] === 'string' && r[n].length > 4000 && n !== 'photo') r[n] = r[n].slice(0, 4000);
  return r;
}
function load() {
  const rems = []; for (const [b, l] of svBoot()) { onDisk.set(b, rawOf(b)); rems.push(...remUnpack(l).slice(l.length)); for (const r0 of l) { const r = clean(r0); if (r && !(recs.has(r.id) && (recs.get(r.id).u || 0) > (r.u || 0))) recs.set(r.id, r); } }
  if (rems.length) remTake(rems); // (written at once: the settings are kept without them from now on)
  for (const b of SV.bad) persist(b); // the original is set aside: what could still be read takes its place
  let seeded = false;
  SEED_APPT.forEach(([id, cat, title, when, m]) => { if (!recs.has(id)) { recs.set(id, { id, k: 'appt', cat, title, when, m, u: 0 }); seeded = true; } });
  SEED_MILE.forEach((title, i) => { const id = 'm-' + p2(i); if (!recs.has(id)) { recs.set(id, { id, k: 'mile', title, o: i, u: 0 }); seeded = true; } });
  if (seeded) { persist('core'); persist('miles'); }
}

// ---------- derived ----------
const running = k => list(k).find(r => !r.end && (k !== 'feed' || r.m === 'breast' && r.segs));
function nextSide() {
  const f = list('feed').find(r => r.m === 'breast' && r.end && (r.s1 || r.lm > 0 || r.rm > 0));
  if (!f) return 'L';
  if (f.lm > 0 && f.rm > 0) return f.s1 || 'R';
  return (f.s1 || (f.lm > 0 ? 'L' : 'R')) === 'L' ? 'R' : 'L';
}
const sideName = s => s === 'L' ? 'Esquerda' : s === 'R' ? 'Direita' : 'Ambas';
// Days, sums and averages come from periodos.js, for the screens, the PDF, the summary, the link and the assistant alike.
const pctx = () => pdCtx(list, Date.now());
const dayStats = d0 => pdDayOf(pctx(), d0);
function medStatus(m) {
  const last = list('med').find(r => pdMedOf(r, m)), now = Date.now();
  let due;
  if ((m.everyH || 24) >= 24) {
    const [h, mi] = (m.at || '09:00').split(':').map(Number), t = new Date(); t.setHours(h, mi, 0, 0);
    const given = last && last.ts >= day0(now);
    due = given ? addDays(t.getTime(), 1) : t.getTime();
  } else due = last ? last.ts + m.everyH * H : now;
  return { m, last, due, isDue: due <= now };
}
const medList = () => S().meds.filter(m => m.on !== false && m.name).map(medStatus).sort((a, b) => a.due - b.due);
const COLS = [['meconium', 'var(--fz-meconium)', 'Mecónio'], ['yellow', 'var(--fz-yellow)', 'Amarelo'], ['green', 'var(--fz-green)', 'Verde'], ['brown', 'var(--fz-brown)', 'Castanho'], ['red', 'var(--fz-red)', 'Vermelho', 1], ['black', 'var(--fz-black)', 'Preto', 1], ['white', 'var(--fz-white)', 'Branco / pálido', 1]];
function alerts() {
  const a = [], t = Date.now(), s = S(), age = ageDays(), young = age == null || age < 91;
  if (syncCfg && !syncCfg.cloud) a.push({ id: 'ghplain', lvl: 'amber', t: 'A sincronização por GitHub envia os registos sem cifra', x: VIEWER() ? 'Pede a quem te convidou um convite novo, da família cifrada.' : 'Um telemóvel passa para a família cifrada e os outros entram com o convite dele: nenhum registo se perde.', gh: !VIEWER() });
  const lt = msTemps()[0];
  if (lt && t - lt.ts < DAY && lt.c >= 38) {
    a.push(young ? { id: 'T' + lt.id, lvl: 'red', t: `Temperatura ${dc(lt.c, 1)}${UM} °C às ${hm(lt.ts)}`, x: 'Contacta já o pediatra ou o SNS 24 (808 24 24 24) / vai à urgência.', call: 1 }
      : { id: 'T' + lt.id, lvl: 'amber', t: `Temperatura ${dc(lt.c, 1)}${UM} °C às ${hm(lt.ts)}`, x: 'Febre. Se o bebé parecer doente ou a febre persistir, contacta o pediatra ou o SNS 24 (808 24 24 24).', call: 1 });
  }
  const st = list('nappy').find(n => n.d && t - n.ts < 2 * DAY && (n.col === 'red' || n.col === 'white' || n.col === 'black' && !(age != null && age < 4)));
  if (st) a.push({ id: 'N' + st.id, lvl: 'amber', t: `Cocó ${lab(st.col)} registado às ${hm(st.ts)}`, x: 'Fezes vermelhas, pretas (depois dos dias do mecónio) ou brancas/pálidas devem ser avaliadas. Contacta o médico.', call: 1 });
  if (age != null && age >= 5) {
    const all = list('nappy'), first = all.length ? all[all.length - 1].ts : 0;
    if (first && t - first > DAY) {
      const n = all.filter(x => x.w && t - x.ts < DAY).length;
      if (n < s.wetMin) a.push({ id: 'W', lvl: 'amber', t: `${n} ${n === 1 ? 'fralda com xixi' : 'fraldas com xixi'} nas últimas 24h`, x: `Menos do que o esperado para a idade (pelo menos ${s.wetMin} por dia após o 5.º dia). Oferece leite com mais frequência e contacta o médico ou o SNS 24 se continuar.` });
    }
  }
  if (age == null || age < s.gapWeeks * 7) {
    const lf = list('feed')[0];
    if (lf && !running('feed') && t - lf.ts > s.gapH * H) a.push({ id: 'G' + lf.id, lvl: 'info', t: `A última refeição começou há ${dur(t - lf.ts)}`, x: `Lembrete: passaram mais de ${s.gapH}h desde a última refeição.`, notify: 1 });
  }
  for (const m of medList()) if (m.isDue) a.push({ id: 'M' + m.m.id + day0(t), lvl: 'info', t: tx('{a}: está na hora', { a: tr(m.m.name) }), x: m.last ? 'Última toma ' + dmy(m.last.ts) + ' ' + hm(m.last.ts) : 'Ainda sem registos', med: m.m.id, notify: 1 });
  a.push(...remAlerts(t)); return a;
}

// ---------- UI state ----------
let tab = 'home', sub = 'log', viewDay = day0(Date.now()), growthTab = 'kg';
const TABS = [['home', 'Hoje'], ['hist', 'Diário'], ['health', 'Bebé']]; // settings live behind the avatar
let hsub = 'day', msub = '';
function isNight() { const m = LS.get('theme', 'auto'); if (m !== 'auto') return m === 'night'; const h = new Date().getHours(); return h >= 21 || h < 7; }
function applyTheme() {
  document.documentElement.dataset.size = LS.get('size', '');
  const n = isNight(), h = new Date().getHours(), deep = n && h < 5 && LS.get('deep', true);
  document.documentElement.dataset.theme = n ? 'night' : 'day';
  document.documentElement.toggleAttribute('data-deep', !!deep);
  if (typeof thApply === 'function') thApply(); // the theme of this phone (temas.js)
  lookSoon();
}
// the bar of the browser is the background of the app, in whatever palette is on
function themeBar() { $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue(document.documentElement.hasAttribute('data-hoje') ? '--tema' : '--bg').trim() || '#f2f2f7'; }
let toastT;
function toast(msg, id, undo) {
  if (Date.now() - fullAt < 1500) { msg = 'Armazenamento cheio: exporta os dados'; id = ''; } // never "registado" for what was not written
  if (id && undo && undo !== 'del' && !(recs.get(id) || {}).x) tapAt.w = true; // to undo a removal always answers at once: ignoring it would leave the entry deleted
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>` + (id ? (undo ? `<button data-a="undo" data-id="${esc(id)}">Anular</button>` : '') + (undo === 'del' ? '' : `<button data-a="edit" data-id="${esc(id)}">Editar</button>`) : '');
  trDom(el); el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), id ? 6000 : 3000);
}
const toastOff = () => { clearTimeout(toastT); $('#toast').classList.remove('on'); }; // what the sheet says is not covered by the message before it
// an older message that would lie over the sheet that opens goes away; the entry itself stays in the list, where it can be changed (T-38)
function toastFit() { const t = $('#toast'); if (t.classList.contains('on') && t.offsetTop + t.offsetHeight > innerHeight - $('#sheet').offsetHeight) toastOff(); }
// what is wrong is written next to the field and stays until it is changed (T-32); without a field in sight it is a message as before
function badField(n, msg) {
  const sh = $('#sheet'), el = typeof n === 'string' ? $(`[name="${n}"],.chips[data-n="${n}"]`, sh) : n, box = el && (el.closest('.f,.tog,.row,.big-num') || el.parentElement); fieldOk();
  if (!box || !document.body.classList.contains('open')) return toast(msg);
  const e = document.createElement('p'); e.className = 'err'; e.id = 'err'; e.setAttribute('role', 'alert'); e.textContent = msg; box.after(e); trDom(e); el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', 'err');
  if (el.focus && /INPUT|TEXTAREA/.test(el.tagName)) el.focus({ preventScroll: true }); box.scrollIntoView({ block: 'center' });
  const bar = $('.savebar', sh), low = bar ? e.getBoundingClientRect().bottom + 8 - bar.getBoundingClientRect().top : 0; if (low > 0) sh.scrollTop += low; // the message is never under the bar of Guardar
  haptic([30, 40, 30]);
  const off = () => { fieldOk(); for (const t of ['input', 'click']) box.removeEventListener(t, off); }; box.addEventListener('input', off); if (el.matches('.chips')) box.addEventListener('click', off);
}
function fieldOk() { const e = $('#err'); if (e) e.remove(); for (const x of document.querySelectorAll('#sheet [aria-invalid]')) { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); } }
// a hint that does not fit gives way to a shorter one; the whole of it is in the aria-label (T-31)
const HINTS = { 'Escreve, fala ou pergunta': ['Escreve ou fala', 'Escreve'], 'Escreve ou fala o que aconteceu': ['Escreve ou fala', 'Escreve'], 'Escreve ou fala a tua pergunta': ['A tua pergunta', 'Escreve'], 'Escreve uma pergunta': ['A tua pergunta', 'Escreve'], 'Outra quantidade (ml)': ['Outra (ml)'], 'Avó, Ama': ['Avó'] };
// both need the styles worked out: once, right before the screen is painted, and while the app opens only after all of it is loaded
let lookQ = 0; function lookSoon() {
  if (lookQ) return; const go = () => { lookQ = requestAnimationFrame(() => { lookQ = 0; themeBar(); fitHints(document); }); };
  if (document.readyState === 'complete') return go(); lookQ = 1; addEventListener('load', go, { once: true });
}
let hintCv;
function fitHints(root) {
  for (const el of root.querySelectorAll('input[placeholder]')) {
    if (!el.dataset.hint) { const k = Object.keys(HINTS).find(k => [tr(k), emText(tr(k)), uLabel(tr(k))].includes(el.placeholder)); if (!k) continue; el.dataset.hint = k; }
    if (!el.offsetWidth || el.closest('.rec,.busy')) continue; const c = getComputedStyle(el), w = el.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), k = el.dataset.hint; hintCv = hintCv || document.createElement('canvas').getContext('2d'); hintCv.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
    const L = [k, ...HINTS[k]].map(t => el.dataset.u !== undefined ? uLabel(tr(t)) : tr(t)), t = L.find(t => hintCv.measureText(t).width + Math.max(0, t.length * parseFloat(c.letterSpacing) || 0) <= w) || L[L.length - 1]; if (el.placeholder !== t) el.placeholder = t;
  }
}
addEventListener('resize', () => fitHints(document));
function openSheet(html) { const sh = $('#sheet'); sh.innerHTML = '<div class="grab" aria-hidden="true"></div>' + html; [...sh.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 10))); sh.scrollTop = 0; trDom(sh); document.body.classList.add('open'); toastFit(); fitHints(sh); const h = $('h3', sh); sh.setAttribute('aria-label', h ? h.firstChild.textContent : 'Painel'); setTimeout(() => sh.focus({ preventScroll: true }), 50); }
function closeSheet() {
  if (!me) { if ($('#sheet [data-a="svback"]') && !SV.pend) svBack(); else { pendingJoin = ''; paBack(); } return; } // ("Recuperar dados" opened from the welcome: back to it)
  if ($('#sheet #del-ask') && document.body.classList.contains('open')) return EXTRA_ACTIONS.delno ? EXTRA_ACTIONS.delno() : A.delno(); // going back from "Apagar este registo?" only takes the question away
  const mf = document.body.classList.contains('open') && !!$('#sheet #ms-first'); if (mf) setTimeout(svFirst); // the first measurements closed without an answer: the copies are still to be said
  const said = mdLost(); if (typeof askLost === 'function') askLost(said); document.body.classList.remove('open'); draft = null; }

// ---------- back button ----------
// One history entry per level that "back" undoes, from the bottom: the exit guard on Hoje, a tab other than Hoje,
// a Mais subpage, an open sheet. hSync() pushes or pops entries to match the screen, so closing a sheet with its
// own button or by saving also drops its entry; popstate undoes one level. The URL is never touched.
let hAt = 0, hBusy = false, hArmed = false, hExit = false, hLeft = false, hExitT;
const hBase = (history.state && history.state.bk) || 0; // after a reload the browser keeps the old entries
const hNow = () => ((history.state && history.state.bk) || 0) - hBase;
const hLevels = () => [hArmed && !hExit, tab !== 'home', tab === 'more' && !!msub, document.body.classList.contains('open')];
const hWant = () => hLevels().filter(Boolean).length;
function hSync() {
  if (hBusy || hLeft) return;
  const want = hWant();
  try {
    if (want > hAt) { while (hAt < want) { hAt++; history.pushState({ bk: hAt + hBase }, ''); } }
    else if (want < hAt) { hBusy = true; history.go(want - hAt); }
  } catch (e) { hBusy = false; }
}
function hUndo() {
  const l = hLevels();
  if (l[3]) { closeSheet(); return; }
  if (l[2]) { msub = ''; }
  else if (l[1]) { tab = 'home'; msub = ''; }
  else if (l[0]) { hExit = true; toast('Carrega outra vez para sair'); clearTimeout(toastT); toastT = setTimeout(() => $('#toast').classList.remove('on'), 2000); clearTimeout(hExitT); hExitT = setTimeout(() => { hExit = false; hSync(); }, 2000); return; }
  else return;
  enter = true; render(true); scrollTo({ top: 0 });
}
addEventListener('popstate', () => {
  if (hLeft) return;
  if (invBack()) return; // «Abrir na app» without the app: the browser came here, and nothing closes
  const d = hNow();
  if (hBusy) { hBusy = false; hAt = d; hSync(); return; }
  let n = hAt - d; hAt = d;
  while (n-- > 0) hUndo();
  hSync(); // a level that could not be undone (the first "who logs" sheet) gets its entry back
});
// Leave this page for a fresh load without leaving its entries behind, so back still closes the app afterwards.
function hLeave(go) { const n = hAt; hLeft = true; if (n <= 0) return go(); addEventListener('popstate', () => go(), { once: true }); history.go(-n); }
try { history.scrollRestoration = 'manual'; } catch (e) { }
new MutationObserver(() => hSync()).observe(document.body, { attributes: true, attributeFilter: ['class'] });
// Chrome skips entries a page adds before the person touches it, so the exit guard waits for the first tap or key.
for (const t of ['click', 'keydown']) addEventListener(t, () => { if (!hArmed) { hArmed = true; hSync(); } }, { capture: true, passive: true });

// ---------- render ----------
// Only touch the DOM when the markup changed, so a redraw never swallows a tap in progress.
function setHtml(el, html) { if (el._h !== html) { el._h = html; el.innerHTML = html; trDom(el); } }
// While a finger is on the screen it is not drawn again: the button under it would be another one when the finger lifts, and
// the tap would be lost (a record of the other phone came in the middle). At most 1.5 s; it is drawn as soon as the finger lifts or slides.
let finger = 0, fingerT = 0, fingerR = 0;
const fingerUp = () => { finger = 0; if (!fingerR) return; clearTimeout(fingerT); const f = fingerR > 1; fingerR = 0; setTimeout(() => render(f), 0); };
addEventListener('pointerdown', () => { finger = Date.now(); }, true); addEventListener('pointerup', fingerUp, true); addEventListener('pointercancel', fingerUp, true);
function render(force) {
  if (finger && Math.abs(Date.now() - finger) < 1500) { if (!fingerR) fingerT = setTimeout(fingerUp, 1500); fingerR = Math.max(fingerR, force ? 2 : 1); return; }
  const ae = document.activeElement;
  if (!force && ae && $('#view').contains(ae) && /INPUT|TEXTAREA|SELECT/.test(ae.tagName)) return;
  renderHdr(); lgBar();
  const V = VIEWER(); if (V && tab === 'health') tab = 'home';
  setHtml($('#view'), V && tab === 'home' ? hjViewer() : V && tab === 'more' ? viewerSettings() : ({ home: vHome, hist: vHist, chart: vAssist, health: vHealth, more: vMore })[tab]());
  document.documentElement.toggleAttribute('data-hoje', tab === 'home'); document.documentElement.toggleAttribute('data-arco', tab === 'home' && hjArcOn()); document.documentElement.toggleAttribute('data-viewer', V); document.documentElement.toggleAttribute('data-beta', BETA);
  setHtml($('#nav'), TABS.filter(t => !V || t[0] !== 'health').map(([k, l]) => `<button data-a="tab" data-v="${k}" class="${tab === k || tab === 'chart' && k === 'health' ? 'on' : ''}" ${tab === k ? 'aria-current="page"' : ''}>${ic(k === 'health' ? 'baby' : k)}${l}</button>`).join(''));
  tick(); if (tab === 'home') hjFit(); afterRender(); hSync(); lookSoon();
}
function renderHdr() {
  const s = S(); document.title = s.name;
  const sy = syncCfg ? (syncSt.err ? 'err' : dirty.size || syncSt.busy ? 'pend' : 'ok') : '';
  const TT = { hist: 'Diário', health: 'Bebé', more: 'Mais' }, big = TT[tab];
  setHtml($('#hdr'), `<div class="who" data-a="babies" role="button" tabindex="0" aria-label="Bebés"><div class="name">${big ? big : nameHtml(s.name) + (profIds().length > 1 ? ' <span class="sw">⇄</span>' : '')}</div><small>${big ? nameHtml(s.name) + ' · <span>' + esc(ageText()) + '</span>' : esc(ageText())}</small></div>
    ${sy === 'err' || sy === 'pend' ? `<button class="pill sync ${sy}" data-a="syncnow"><i class="dot ${sy}" aria-hidden="true"></i>${sy === 'err' ? 'Erro ao sincronizar' : 'Por enviar'}</button>` : ''}
    <button class="pill av${tab === 'more' ? ' on' : ''}" data-a="tab" data-v="more" aria-label="${me ? 'Mais e definições. A registar: ' + esc(me) : 'Mais e definições'}">${esc(me ? me[0] : '?')}</button>`);
}

// ---------- motion ----------
let enter = true, tabTap = false, enterT;
const seen = new Set();
const motionOK = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
function afterRender() {
  const v = $('#view');
  if (enter) {
    enter = false;
    [...v.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 14)));
    [...v.querySelectorAll('.grid2, .tl, .count, .chips'), ...[...v.querySelectorAll('.card')].filter(c => c.querySelector(':scope > .chk'))].forEach(g => [...g.children].forEach((c, k) => c.style.setProperty('--k', Math.min(k, 12))));
    v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter');
    clearTimeout(enterT); enterT = setTimeout(() => v.classList.remove('enter'), 1300);
  }
  const fresh = !v.classList.contains('enter');
  v.querySelectorAll('[data-seen]').forEach(e => { const k = e.dataset.seen; if (!seen.has(k)) { seen.add(k); if (fresh) e.classList.add('appear'); } });
  if (tabTap) { tabTap = false; const b = $('#nav .on'); if (b) b.classList.add('tap'); }
}
function celebrate(k) {
  const v = $('#view');
    v.querySelectorAll(`.stat[data-kind="${k}"], .hjc[data-kind="${k}"], .count`).forEach(e => { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); });
}
function themed(fn) { if (document.startViewTransition && motionOK()) { try { const t = document.startViewTransition(fn); for (const k of ['ready', 'finished', 'updateCallbackDone']) t[k] && t[k].catch(() => { }); } catch (e) { fn(); } } else fn(); }
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const NATIVE = !!(window.androidBridge || window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; render(); });
let wakeL = null, wakeP = false;
function wakeTick() {
  if (!('wakeLock' in navigator)) return;
  const want = LS.get('awake', false) === true && !document.hidden && tmList().length > 0;
  if (want && !wakeL && !wakeP) { wakeP = true; navigator.wakeLock.request('screen').then(l => { wakeL = l; l.addEventListener('release', () => { if (wakeL === l) wakeL = null; }); }).catch(() => { }).finally(() => { wakeP = false; }); }
  else if (!want && wakeL) { const l = wakeL; wakeL = null; l.release().catch(() => { }); }
}
const put1 = (e, t) => { if (e.textContent !== t) e.textContent = t; }; // (every second: nothing is touched while the text is the same)
function tick() {
  const now = Date.now(); wakeTick();
  document.querySelectorAll('[data-t0]').forEach(e => { put1(e, clock(now - +e.dataset.t0 + (+e.dataset.base || 0))); });
  document.querySelectorAll('[data-in]').forEach(e => put1(e, dur(Math.max(0, Math.ceil((+e.dataset.in - now) / MIN) * MIN))));
  document.querySelectorAll('[data-dur]').forEach(e => put1(e, dur(now - +e.dataset.dur)));
  document.querySelectorAll('[data-ago]').forEach(e => { const ms = now - +e.dataset.ago, h = e.dataset.h; put1(e, ms < MIN ? tr('agora mesmo') : h ? AGO[LANG][0] + dur(ms) + AGO[LANG][1] : dur(ms)); e.classList.toggle('now', ms < MIN); });
  hjTick(now);
}

function alertHtml(a) {
  return `<div class="alert ${a.lvl}" data-seen="a:${esc(a.id)}" role="${a.lvl === 'info' ? 'status' : 'alert'}"><b>${esc(a.t)}</b>${esc(a.x)}${a.gh ? `<div class="row"><button class="btn pri sm" data-a="ghmove">Passar para a família cifrada</button></div>` : ''}${a.call || a.med || a.rem ? `<div class="row">${a.call ? `<a class="btn red sm" href="tel:808242424">SNS 24 · 808 24 24 24</a><a class="btn sm" href="tel:112">Ligar 112</a><button class="btn sm" data-a="emcard">O que dizer</button>` : ''}${a.med ? `<button class="btn pri sm" data-a="given" data-v="${esc(a.med)}">Marcar como dado</button>` : ''}${a.rem ? `<button class="btn pri sm" data-a="${a.free ? 'remdone' : 'remgive'}" data-v="${esc(a.rem)}">${a.free ? 'Feito' : 'Dado'}</button><button class="btn sm" data-a="remskip" data-v="${esc(a.rem)}">Saltar</button>` : ''}</div>` : ''}</div>`;
}
// Today so far in four numbers, always in the same order, from periodos.js like every other number. They only inform: nothing to tap. (plan, section 4)
// where a running total counts from. It is worked out from «now», so it wobbles by milliseconds: a wobble is not a change, or the list would be drawn again
let durB = 0; const durBase = b => Math.abs(b - durB) > 1500 ? (durB = b) : durB;
// a sum of amounts, as exact as they are in the list below it, without the noise of adding decimals (916,8000000000001)
const mlSum = v => dc(+(+v).toFixed(2)) + UM;
function todayNums(t) {
  const c = t.temps.length ? Math.max(...t.temps.map(x => x.c)) : null, cell = (k, v, l, d) => `<div style="--c:var(--${k})"><b data-t>${v}</b><span>${l}</span>${d ? `<small data-t>${d}</small>` : ''}</div>`;
  return `<div class="card count today4">${cell('feed', t.feeds, t.feeds === 1 ? 'refeição' : 'refeições', t.ml ? esc(tx('{n} ml em biberão', { n: mlSum(t.ml) })) : '')}${cell('sleep', running('sleep') ? `<span data-dur="${durBase(Date.now() - t.sleep)}"></span>` : dur(t.sleep), 'sono')}${cell('nappy', t.nappies, t.nappies === 1 ? 'fralda' : 'fraldas', esc(tx('{a} xixi · {b} cocó', { a: t.wet, b: t.dirty })))}${cell('temp', c == null ? '–' : dc(c, 1) + UM + ' °C', 'temperatura', c == null ? esc(tr('sem medição')) : t.temps.length > 1 ? esc(tr('a mais alta')) : '')}</div>`;
}
function vHome() {
  const s = S(), now = Date.now(), al = alerts(), t = dayStats(day0(now));
  const arc = hjArcOn(), open0 = `<div class="hj${arc ? '' : ' hj0'}">` + demoLine(); let h = open0;
  if (!DEMO && !standalone() && !NATIVE && !LS.get('hideInstall', false)) {
    if (IOS) h += `<div class="card install"><b>Instalar no iPhone</b><p>No Safari, toca em <span class="kbd">Partilhar</span> e depois em <span class="kbd">Adicionar ao ecrã principal</span>. Depois configura a sincronização dentro da app instalada: o Safari e a app guardam os dados em separado.</p><button class="btn sm" data-a="hideinstall">Agora não</button></div>`;
    else if (installEvt) h += `<div class="card install"><b>Instalar a app</b><p>Fica no ecrã principal, abre sem o browser e funciona sem rede.</p><div class="row"><button class="btn sm pri" data-a="install">Instalar</button><button class="btn sm" data-a="hideinstall">Agora não</button></div></div>`;
  }
  h += syncWarnHtml() + handoverHtml();
  if (unsaved.size) h += '<div class="alert red" role="alert" id="unsaved"><b>O telemóvel está sem espaço</b>Os últimos registos só estão no ecrã e perdem-se se fechares a app. Exporta os dados e liberta espaço no telemóvel.<div class="row" style="margin-top:.6rem"><button class="btn sm" data-a="export" data-v="json">Exportar os dados</button></div></div>';
  h += al.filter(a => !a.med && !a.rem).map(alertHtml).join('') + askPatternHtml(al) + `<div id="bkwarn-slot">${svWarnHtml() + bkWarnHtml()}</div>${msWarnHtml('today')}`;
  if (al.some(a => !a.med && !a.rem)) h += `<small class="disc">Orientação geral. Não substitui o médico.</small>`;
  // What is counting stays in view, under the warnings. The sleep has the arc and its button, always in the same place, so
  // that a second tap falls on the same button, which the double-tap guard ignores.
  h += '<div class="runs">' + rgStrip(now, { skip: arc ? ['sleep'] : [] });
  h += '</div>' + tuHandHtml();
  const dawn = LS.get('dawn', false), simple = dawn || LS.get('simple', false);
  document.documentElement.toggleAttribute('data-dawn', dawn); lookSoon();
  if (dawn) h = h.replace(open0, () => `${open0}<p class="hj-who"><b>${nameHtml(s.name)}</b> <small>${esc(ageText())}</small></p>`);
  h += (arc && (tuSee('sleep') || running('sleep')) ? hjTop(now, { plain: simple && !dawn }) : '') + '</div>' + hjCards(now, { plain: simple && !dawn }) + '<div class="hj-rest">';
  if (dawn) return h + tuBtn() + `<button class="dawnx" data-a="dawn">Sair do ecrã de madrugada</button>` + hjNext0(now, {}) + `</div>`;
  // Everything that has no card waits behind "Mais registos".
  h += `<div class="hj-more">${ASK_ON() ? `<button class="btn wide askbtn" data-a="askopen" aria-haspopup="dialog">${ic('chat')}Perguntar</button>` : ''}<button class="btn wide morelog" data-a="morelog" aria-haspopup="dialog">Mais registos<span class="chev" aria-hidden="true">›</span></button>${tuBtn()}</div>` + hjNext0(now, { plain: simple && !dawn });
  if (simple) return h + `<button class="btn wide urg" data-a="urgent">Quando procurar ajuda urgente</button></div>`;
  if (!s.dob) h += `<button class="btn wide" data-a="setdob">Definir a data de nascimento</button>`;
  const hand = tuPend(), recent = dayEvents(day0(now)).filter(r => !hand || r.id !== hand.id); // (the hand-over not seen yet is in its card, above)
  const nums = recent.length && !tuCalm() && tuSee('nums'), L = tuSee('list'); // (calm mode and "O que quero acompanhar": turno.js)
  if (nums || L) h += `<h2 class="h2day">Hoje</h2>`;
  if (nums) h += todayNums(t);
  if (!L) return h + '</div>';
  h += recent.length ? `<div class="card"><ul class="tl">${recent.map(r => tlRow(r, true)).join('')}</ul></div>${LS.get('swHint', 0) < 3 && !VIEWER() ? '<p class="mute intro">Toca num registo para corrigir. Desliza para a esquerda para apagar.</p>' : ''}` : `<p class="mute intro">Ainda sem registos hoje.</p>`;
  return h + '</div>';
}

// What a record says, in the app's language: labels by key, values as they are, and the parents' own words (notes,
// food, medicine names, symptoms) exactly as they were written. Shown with data-t, so the screen does not re-translate.
function describe(r) {
  const L = tr, j = (...x) => x.filter(Boolean).join(' · ');
  switch (r.k) {
    case 'feed':
      if (r.m === 'bottle') return [j(L('Biberão'), r.ml > 0 && dc(r.ml) + UM + ' ml'), j(r.milk && L(r.milk === 'breast' ? 'Leite materno' : 'Fórmula'), r.note)];
      if (r.m === 'solid') return [j(L('Sólidos'), r.food, r.g > 0 && r.g + ' g'), j(r.first && L('Primeira introdução') + '.', r.reaction, r.note)];
      if (r.end && !((r.lm || 0) + (r.rm || 0) > 0)) { const s = r.s0 && r.s1 ? (r.s0 !== r.s1 ? 'B' : r.s1) : null; return [j(L('Peito'), r.end > r.ts && Math.round((r.end - r.ts) / MIN) + ' min'), j(s && L(sideName(s)), r.note)]; } // side or minutes not said: only what was
      return [r.end ? j(L('Peito'), Math.round((r.lm || 0) + (r.rm || 0)) + ' min') : L('Peito') + ' (' + L('a decorrer') + ')', r.end ? j(r.lm > 0 && tx('Esquerda {a} min', { a: dc(r1(r.lm)) }), r.rm > 0 && tx('Direita {a} min', { a: dc(r1(r.rm)) }), r.note) : '']; // a side at zero is not shown
    case 'sleep': return [r.end ? j(L(r.type === 'night' ? 'Sono da noite' : 'Sesta'), r.end > r.ts && dur(r.end - r.ts)) : L(r.type === 'night' ? 'Sono da noite (a dormir)' : 'Sesta (a dormir)'), j(r.end && tx('até às {a}', { a: hm(r.end) }), r.loc && L(lab(r.loc)))];
    case 'nappy': return [L(r.w && r.d ? 'Fralda: xixi e cocó' : r.d ? 'Fralda: cocó' : r.w ? 'Fralda: xixi' : 'Fralda'), j(...[r.col, r.cons].filter(Boolean).map(k => L(lab(k))), r.note)];
    case 'pump': return [j(L('Extração'), r.ml > 0 && dc(r.ml) + UM + ' ml'), j(r.side && L(sideName(r.side)), r.dur && r.dur + ' min', r.stash && tx('reserva: {a}', { a: L(lab(r.loc || 'fridge')) + (r.used ? ', ' + L(r.disc ? 'deitado fora' : 'usado') : '') }))];
    case 'rem': return [tx('Lembrete: {a}', { a: r.name || L('Medicação') }), j(r.dose, remSay(r))];
    case 'med': return [r.name && L(r.name) || L('Medicação'), j(r.dose, r._mdq ? '' : L('dado'))];
    case 'temp': return [dc(r.c, 1) + UM + ' °C' + (msTempOk(r.c) ? '' : ' (' + L('por confirmar') + ')'), r.c >= 38 && msTempOk(r.c) ? L('Febre') : ''];
    case 'note': if (r.tp === 1) return [L('Passagem de turno'), j(tuWay(r), tuNote(r))]; return [r.mood ? tx('Humor: {a}', { a: L(lab(r.mood)) }) : L('Nota'), r.text || ''];
    case 'sym': return [L('Sintoma'), saLine(r)];
    case 'tummy': return [r.end ? j(L('Tempo de bruços'), r.end > r.ts && dur(pdDur({ now: r.end }, r))) : L('Tempo de bruços') + ' (' + L('a decorrer') + ')', ''];
    case 'stash': return [j(L('Reserva de leite'), dc(r.ml || 0) + UM + ' ml'), j(L(lab(r.loc || 'fridge')), r.used && L(r.disc ? 'deitado fora' : 'usado'), r.note)];
    case 'growth': return [L('Crescimento'), j(...['kg', 'cm', 'hc'].map(n => r[n] && (n === 'hc' ? L('PC') + ' ' : '') + dc(r[n]) + UM + (n === 'kg' ? ' kg' : ' cm') + (msGood(n, r[n], r.ts) ? '' : ' (' + L('por confirmar') + ')')))];
    default: return [L(KIND[r.k] || r.k), r.title || r.text || ''];
  }
}
function dayEvents(d0) {
  const d1 = addDays(d0, 1);
  return [...EVENT_KINDS, 'growth'].flatMap(k => list(k)).filter(r => r.ts >= d0 && r.ts < d1 || r.k === 'sleep' && r.ts < d0 && (r.end || Date.now()) > d0).sort((a, b) => b.ts - a.ts);
}
// a number of feeds, or an average: what is written as 1 is singular
const feedN = v => { const a = dc(r1(v)); return tx(a === '1' ? '{a} refeição' : '{a} refeições', { a }); };
const feedW = n => n === 1 ? 'refeição' : 'refeições';
function clockSvg(d0) {
  const d1 = addDays(d0, 1), now = Date.now(), C = 110, R = 78, ev = dayEvents(d0);
  const ang = t => (Math.max(d0, Math.min(t, d1)) - d0) / DAY * 2 * Math.PI - Math.PI / 2, pt = (a, r) => `${(C + r * Math.cos(a)).toFixed(1)} ${(C + r * Math.sin(a)).toFixed(1)}`;
  const arc = (t0, t1, r) => { const a0 = ang(t0), a1 = ang(t1); if (a1 - a0 < 0.004) return ''; return `M${pt(a0, r)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${pt(a1, r)}`; };
  let g = `<circle cx="${C}" cy="${C}" r="${R}" fill="none" style="stroke:var(--line)" stroke-width="18"/>`;
  for (const r of ev) {
    if (r.k === 'sleep') g += `<path d="${arc(r.ts, r.end || now, R)}" fill="none" style="stroke:var(--sleep)" stroke-width="18"/>`;
    else if (r.k === 'feed') g += `<path d="M${pt(ang(r.ts), R - 15)}L${pt(ang(r.ts), R + 15)}" style="stroke:var(--feed)" stroke-width="4" stroke-linecap="round"/>`;
    else if (r.k === 'nappy') { const a = ang(r.ts); g += `<circle cx="${(C + (R - 16) * Math.cos(a)).toFixed(1)}" cy="${(C + (R - 16) * Math.sin(a)).toFixed(1)}" r="4" style="fill:var(--nappy)"/>`; }
  }
  for (const hh of [0, 6, 12, 18]) { const a = hh / 24 * 2 * Math.PI - Math.PI / 2; g += `<text x="${(C + (R + 22) * Math.cos(a)).toFixed(1)}" y="${(C + (R + 22) * Math.sin(a) + 4).toFixed(1)}" text-anchor="middle" style="fill:var(--mute);font-size:12px;font-weight:600">${p2(hh)}</text>`; }
  if (d0 === day0(now)) g += `<path d="M${pt(ang(now), R - 12)}L${pt(ang(now), R + 12)}" style="stroke:var(--ink)" stroke-width="2.5" stroke-linecap="round"/>`;
  const t = dayStats(d0);
  return `<svg class="clock24" viewBox="-4 -4 228 228" role="img" aria-label="Relógio de 24 horas: sono, refeições e fraldas">${g}${tuCalm() ? '' : `<text x="${C}" y="${C - 6}" text-anchor="middle" style="fill:var(--ink);font-size:22px;font-weight:800" data-notr>${dur(t.sleep)}</text><text x="${C}" y="${C + 12}" text-anchor="middle" style="fill:var(--mute);font-size:12px">${tr('sono')}</text><text x="${C}" y="${C + 28}" text-anchor="middle" style="fill:var(--mute);font-size:12px">${t.feeds} ${tr(feedW(t.feeds))}</text>`}</svg>`;
}
function vHist() {
  const tabs = `<div class="sub">${[['day', 'Dia'], ['clock', 'Relógio'], ['week', 'Gráficos']].map(([k, l]) => `<button data-a="hsub" data-v="${k}" class="${hsub === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  if (hsub === 'week') return tabs + vGraphs();
  return tabs + vDay();
}
const sleepOverlap = d0 => { const C = pctx(), d1 = pdDayAdd(d0, 1), a = pdOver(C, list('sleep'), d0, d1); return a.reduce((n, r) => n + pdTime(C, [r], d0, d1), 0) - pdTime(C, a, d0, d1) >= MIN; };
// the longest sleep is counted whole and the total only inside the day: when that gives a longer part than the whole, say why (T-63)
const LONG_WHY = 'O sono mais longo passou pela meia-noite: conta-se inteiro aqui, e no total só as horas deste dia.';
const longNote = t => tuCalm() ? '' : t.longest - t.sleep >= MIN ? `<p class="mute intro">${LONG_WHY}</p>` : '';
function vDay() {
  const d0 = viewDay, d1 = addDays(d0, 1), today = day0(Date.now()), ev = dayEvents(d0), t = dayStats(d0), span = d1 - d0, now = Date.now();
  const pos = (a, b) => `left:${((Math.max(a, d0) - d0) / span * 100).toFixed(2)}%;width:${(Math.max(0, Math.min(b, d1) - Math.max(a, d0)) / span * 100).toFixed(2)}%`;
  let bar = '';
  for (const r of ev) {
    if (r.k === 'sleep') bar += `<i class="sl" style="${pos(r.ts, r.end || now)}"></i>`;
    else if (r.k === 'feed') bar += `<i class="fd" style="${pos(r.ts, r.end || r.ts)}"></i>`;
    else if (r.k === 'nappy') bar += `<i class="np" style="${pos(r.ts, r.ts)}"></i>`;
    else if (r.k === 'tummy') bar += `<i class="tm" style="${pos(r.ts, r.end || now)}"></i>`;
  }
  if (d0 === today) bar += `<i class="nowl" style="left:${((now - d0) / span * 100).toFixed(2)}%"></i>`;
  if (hsub === 'clock') return `<div class="daynav"><button data-a="day" data-v="-1" aria-label="Dia anterior">‹</button><b>${d0 === today ? 'Hoje' : d0 === addDays(today, -1) ? 'Ontem' : ''} ${dmy(d0)}</b><button data-a="day" data-v="1" aria-label="Dia seguinte" ${d0 >= today ? 'disabled style="opacity:.3"' : ''}>›</button></div>
  <div class="card" style="text-align:center">${clockSvg(d0)}<div class="legend" style="justify-content:center"><span><i style="--c:var(--sleep)"></i>Sono</span><span><i style="--c:var(--feed)"></i>Refeição</span><span><i style="--c:var(--nappy)"></i>Fralda</span></div></div>
  ${tuCalm() ? '' : `<div class="card count day4"><div><b>${t.feeds}</b><span>${feedW(t.feeds)} · ${mlSum(t.ml)} ml</span></div><div><b>${dur(t.sleep)}</b><span>sono</span></div><div><b>${dur(t.longest)}</b><span>mais longo</span></div><div><b>${t.wet} / ${t.dirty}</b><span>xixi / cocó</span></div></div>`}${longNote(t)}`;
  return `<div class="daynav"><button data-a="day" data-v="-1" aria-label="Dia anterior">‹</button><b>${d0 === today ? 'Hoje' : d0 === addDays(today, -1) ? 'Ontem' : ''} ${dmy(d0)}</b><button data-a="day" data-v="1" aria-label="Dia seguinte" ${d0 >= today ? 'disabled style="opacity:.3"' : ''}>›</button></div>
  <div class="card"><div class="bar24">${bar}</div><div class="hours"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
  <div class="legend"><span><i style="--c:var(--sleep)"></i>Sono</span><span><i style="--c:var(--feed)"></i>Refeição</span><span><i style="--c:var(--nappy)"></i>Fralda</span><span><i style="--c:var(--tummy)"></i>Bruços</span></div></div>
  ${tuCalm() ? '' : `<div class="card count day4"><div><b>${t.feeds}</b><span>${feedW(t.feeds)} · ${mlSum(t.ml)} ml</span></div><div><b>${dur(t.sleep)}</b><span>sono</span></div><div><b>${dur(t.longest)}</b><span>mais longo</span></div><div><b>${t.wet} / ${t.dirty}</b><span>xixi / cocó</span></div></div>`}
  ${longNote(t)}${sleepOverlap(d0) ? '<p class="mute intro">Há sonos sobrepostos neste dia: o tempo em comum conta uma só vez.</p>' : ''}
  <div class="row" style="margin-bottom:10px"><button class="btn sm" data-a="addpast">+ Adicionar</button><button class="btn sm" data-a="summary" data-v="day">Resumo para o médico</button></div>
  <div class="card">${ev.length ? `<ul class="tl">${ev.map(r => tlRow(r)).join('')}</ul>` : '<div class="empty">Sem registos neste dia.</div>'}</div>`;
}
let swiped = 0; // time of the last horizontal swipe, so the tap that ends it does not open the editor
const savedText = r => describe(r)[0] + ' · ' + (day0(r.ts) === day0(Date.now()) ? '' : dmy(r.ts).slice(0, 5) + ' ') + hm(r.ts);
function tlRow(r, fresh) {
  const [a, b] = describe(r);
  return `<li data-a="edit" data-id="${esc(r.id)}" tabindex="0" role="button"${fresh ? ` data-seen="t:${esc(r.id)}" style="--c:${colOf(r.k)}"` : ''}><span class="tm_">${hm(r.ts)}</span><span class="d" style="--c:${colOf(r.k)}">${icR(r)}</span><span class="b" data-t><b>${esc(a)}</b><span>${esc(b)}</span></span><span class="by">${esc(who(r.by))}</span></li>`;
}

// the charts of the "Gráficos" tab and of Bebé › Peso, and the WHO tables, are in graficos.js
// ---------- the period of what goes to the paediatrician: PDF, text summary and link ----------
// 7 days, 30 days or two dates; kept while the app is open. Today is the last day of the first two.
let repP = { k: '7', a: 0, b: 0 };
const isoD = t => { const d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
const REP_MAX = 366;
// The newest appointment before today with a date written (T-24): the day it was, or null. Vaccines are not appointments; the one
// of today does not count, so that during it the period is the one since the visit before.
function lastVisit() { const t = day0(Date.now()), L = list('appt').filter(r => r.cat !== 'vax' && r.date > 0 && r.date < t).map(r => day0(r.date)); return L.length ? Math.max(...L) : null; }
// without one the choice is there, and says what is missing
// the next appointment or vaccine still to be done, from today on: the card at the top of the list. A date that only comes from the age says so.
function nextVisitHtml(items) {
  const dob = dobMs(), t0 = day0(Date.now()), x = items.filter(r => !r.done && (r.date || dob != null && r.m > 0)).map(r => ({ r, d: r.date || addDays(dob, Math.round(r.m * 30.4375)) })).filter(x => x.d >= t0).sort((a, b) => a.d - b.d)[0]; if (!x) return '';
  return `<section class="hjc nx"><button class="hjc-h" data-a="edit" data-id="${esc(x.r.id)}">${ic('cal')}<span class="hjc-t"><small>${x.r.cat === 'vax' ? 'Próxima vacina' : 'Próxima consulta'}</small><b>${esc(x.r.title)}</b><small data-t>${esc(x.r.date ? tx('Marcada para {a} às {b}', { a: dmy(x.d), b: hm(x.d) }) : tr('Data prevista pela idade: confirma a marcação.'))}</small></span><b class="hjc-v" data-notr>${x.r.date ? '' : '≈ '}${dmy(x.d).slice(0, 5)}</b></button></section>`;
}
const visitWhy = () => { const n = list('appt').filter(r => r.cat !== 'vax' && r.done && !r.date).length; return `<div class="alert info soft" id="no-visit" style="--c:var(--action)">${n ? 'Há consultas dadas como feitas, mas sem data.' : 'Ainda não há nenhuma consulta passada com data.'} <span>Escreve a data da última consulta para veres o que aconteceu desde esse dia.</span> <span>Por agora estão aqui os últimos 30 dias.</span>${VIEWER() || !S().mods.appts ? '' : '<button class="btn wide" data-a="govisit">Ir para Consultas</button>'}</div>`; };
function repRange(mode) {
  const today = day0(Date.now()); let from, last = today;
  if (mode === 'day') from = last = day0(viewDay);
  else if (mode === 'week' || repP.k === '7') from = pdDayAdd(today, -6);
  else if (repP.k === '14') from = pdDayAdd(today, -13);
  else if (repP.k === '30' || repP.k === 'c' && lastVisit() == null) from = pdDayAdd(today, -29);
  else if (repP.k === 'c') from = Math.max(lastVisit(), pdDayAdd(today, 1 - REP_MAX));
  else { last = Math.min(today, day0(repP.b || today)); from = Math.min(last, day0(repP.a || pdDayAdd(last, -29))); }
  return { from, last, to: pdDayAdd(last, 1), n: pdCount(from, last) + 1, day: mode === 'day' };
}
// the age that goes with a period is the one of its last day, never before the birth
const repAt = P => Math.max(Math.min(Date.now(), P.to - 1), Math.min(Date.now(), dobMs() ?? 0));
function repHtml() {
  const r = repRange(), k = repP.k;
  return `<div class="card reps"><div class="f"><span>Período</span><div class="seg" role="group" aria-label="Período">${[['7', '7 dias'], ['14', '14 dias'], ['30', '30 dias'], ['c', 'Desde a consulta'], ['x', 'Datas']].map(([v, l]) => `<button data-a="repper" data-v="${v}" class="${k === v ? 'on' : ''}" aria-pressed="${k === v}">${l}</button>`).join('')}</div></div>${k === 'c' && lastVisit() == null ? visitWhy() : ''}
    ${k === 'x' ? `<div class="dates"><label class="f"><span>De</span><input type="date" data-rep="a" value="${isoD(r.from)}" max="${isoD(Date.now())}"></label><label class="f"><span>Até</span><input type="date" data-rep="b" value="${isoD(r.last)}" max="${isoD(Date.now())}"></label></div>` : ''}<small>De ${dmy(r.from)} a ${dmy(r.last)}</small></div>`;
}
// The period changed: what is on screen (the Week page, the summary, the link) follows.
function repChanged() { const sh = $('#sheet'); if (document.body.classList.contains('open') && $('#sumtx') && $('.reps', sh)) A.summary({ v: 'per' }); else if (document.body.classList.contains('open') && $('[data-a="sharemake"]', sh)) shareSheet(false); render(true); }
document.addEventListener('change', e => {
  const k = e.target && e.target.dataset && e.target.dataset.rep; if (!k) return;
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(e.target.value), r = repRange(); let a = r.from, b = r.last; if (!m) return repChanged();
  const t = Math.min(day0(Date.now()), new Date(+m[1], m[2] - 1, +m[3]).getTime()); if (k === 'a') { a = t; if (b < a) b = a; } else { b = t; if (a > b) a = b; }
  if (pdCount(a, b) >= REP_MAX) { if (k === 'a') b = pdDayAdd(a, REP_MAX - 1); else a = pdDayAdd(b, 1 - REP_MAX); toast('No máximo um ano de cada vez'); }
  repP = { k: 'x', a, b }; repChanged();
});

const RED_FLAGS = ['Febre de 38,0 °C ou mais num bebé com menos de 3 meses', 'Dificuldade em respirar, gemido, pausas na respiração, ou lábios ou pele azulados, acinzentados ou muito pálidos', 'Muito sonolento, mole ou difícil de acordar; choro fraco ou muito agudo', 'Recusa alimentar-se, ou muito menos fraldas com xixi do que o habitual', 'Vómitos repetidos, ou vómito verde ou com sangue', 'Sangue nas fezes, fezes pretas depois dos primeiros dias, ou fezes brancas/pálidas', 'Uma convulsão', 'Moleirinha (fontanela) saliente ou afundada', 'Manchas na pele que não desaparecem ao pressionar com um copo', 'Pele ou olhos amarelos a alastrar ou a agravar', 'Sentes que algo está seriamente errado'];
function urgentHtml() {
  return `${callRow()}<p class="mute">Orientação geral, não substitui aconselhamento médico. Em caso de dúvida, liga.</p><ul class="flags">${RED_FLAGS.map(f => `<li>${f}</li>`).join('')}</ul>`; // the calls come first: nobody scrolls in an emergency (T-27)
}
let healthN = 40; // how many rows of the health list are open; "Ver mais" opens 40 more
function vHealth() {
  const s = S(), subs = [['log', 'Saúde'], s.mods.growth && ['growth', 'Peso'], s.mods.appts && ['appts', 'Consultas'], s.mods.miles && ['miles', 'Marcos'], s.mods.stash && ['stash', 'Leite']].filter(Boolean);
  let h = `<div class="sub">${subs.map(([k, l]) => `<button data-a="sub" data-v="${k}" class="${sub === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  if (sub === 'log') {
    h += msWarnHtml('temp') + assistHome();
    const ev = ['temp', 'med', 'sym', 'note'].flatMap(k => list(k)).sort((a, b) => b.ts - a.ts), more = ev.length - healthN;
    h += `<div class="row" style="margin-bottom:10px"><button class="btn sm" data-a="q" data-v="temp">+ Temperatura</button><button class="btn sm" data-a="q" data-v="med">+ Medicação</button><button class="btn sm" data-a="new" data-v="sym">+ Sintoma</button><button class="btn sm" data-a="q" data-v="note">+ Nota</button></div>${saOpenHtml()}
    <div class="card"><h3>Medicação e vitaminas</h3>${medList().map(m => `<div class="tog hj-m"><span><b>${esc(m.m.name)}</b><br><small>${m.last ? 'Última toma ' + dmy(m.last.ts) + ' ' + hm(m.last.ts) + ' por ' + esc(who(m.last.by)) : 'Ainda sem registos'}</small></span><button class="btn sm ${m.isDue ? 'pri' : ''}" data-a="given" data-v="${esc(m.m.id)}">${m.isDue ? 'Dado ✓' : 'Marcar como dado'}</button></div>`).join('') || '<small>Sem medicação configurada. Adiciona nas Definições.</small>'}</div>${saFoodCard()}
    <div class="card">${ev.length ? `<ul class="tl">${ev.slice(0, healthN).map(r => tlRow(r).replace('class="tm_">', 'class="tm_ day">' + dmy(r.ts).slice(0, 5) + ' ')).join('')}</ul>${more > 0 ? `<p class="mute intro">A mostrar ${healthN} de ${ev.length} registos.</p><button class="btn wide" data-a="morehealth">Ver mais ${Math.min(more, 40)}</button>` : ''}` : '<div class="empty">Ainda sem temperaturas, medicação, sintomas ou notas.</div>'}</div>`;
  } else if (sub === 'growth') {
    h += msWarnHtml() + `<div class="chips" style="margin-bottom:10px">${Object.keys(WHO).map(k => `<button data-a="gtab" data-v="${k}" data-u class="${growthTab === k ? 'on' : ''}">${WHO[k].l}</button>`).join('')}</div>
    ${growthCard(growthTab)}
    <button class="btn wide pri" data-a="new" data-v="growth">+ Adicionar medição</button>
    <div class="card" style="margin-top:10px">${list('growth').length ? `<ul class="tl">${list('growth').map(r => tlRow(r).replace('class="tm_">' + hm(r.ts), 'class="tm_ day">' + dmy(r.ts))).join('')}</ul>` : '<div class="empty">Ainda sem medições.</div>'}</div>`;
  } else if (sub === 'appts') {
    const dob = dobMs(), ord = id => { const i = SEED_APPT.findIndex(x => x[0] === id); return i < 0 ? 99 : i; }, items = list('appt').sort((a, b) => (a.m ?? 99) - (b.m ?? 99) || ord(a.id) - ord(b.id) || (a.id < b.id ? -1 : 1));
    h += nextVisitHtml(items) + `<div class="alert amber"><b>A confirmar com o pediatra</b>Lista pré-preenchida com as consultas habituais e o calendário de vacinas indicado abaixo. Os calendários mudam e variam por região: confirma todas as datas e vacinas com o pediatra ou o centro de saúde.</div><label class="f"><span>Calendário de vacinas</span><select data-s="cal">${Object.keys(CAL_NAME).map(c => `<option value="${c}"${calCode() === c ? ' selected' : ''}>${CAL_NAME[c]}</option>`).join('')}</select></label>
    <div class="card">${items.map(r => { const sug = dob != null && r.m != null && r.m > 0 ? '≈ ' + dmy(addDays(dob, Math.round(r.m * 30.4375))) : ''; return `<div class="chk ${r.done ? 'done' : ''}"><input type="checkbox" data-c="done" data-id="${esc(r.id)}" ${r.done ? 'checked' : ''} aria-label="Feito"><div class="b" data-a="edit" data-id="${esc(r.id)}"><b>${esc(r.title)}</b><small><span class="tag ${r.cat === 'vax' ? 'v' : ''}">${r.cat === 'vax' ? 'Vacina' : 'Consulta'}</span>${esc(r.when || '')}${r.date ? ' · marcado para ' + dmy(r.date) + ' ' + hm(r.date) : sug ? ' · ' + sug : ''}${r.note ? '<br>' + esc(r.note) : ''}</small></div></div>`; }).join('')}</div>
    <button class="btn wide" data-a="new" data-v="appt">+ Adicionar consulta ou vacina</button><h2>Perguntas para o pediatra</h2>`;
  }
  if (sub === 'q' || sub === 'appts') {
    const qs = [...list('q')].sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || a.id.localeCompare(b.id));
    h += `<div class="card"><h3>Perguntas para a próxima consulta</h3><div class="row" style="margin:8px 0"><input type="text" id="qtext" placeholder="Escreve uma pergunta" aria-label="Nova pergunta" style="flex:1" enterkeyhint="done"><button class="btn pri" data-a="addq">Adicionar</button></div>
    ${qs.map(r => `<div class="chk ${r.done ? 'done' : ''}"><input type="checkbox" data-c="done" data-id="${esc(r.id)}" ${r.done ? 'checked' : ''} aria-label="Respondida"><div class="b" data-a="edit" data-id="${esc(r.id)}"><b>${esc(r.text)}</b><small>${esc(who(r.by))}${r.answer ? ' · ' + esc(r.answer) : ''}</small></div></div>`).join('') || '<div class="empty">Ainda sem perguntas.</div>'}</div>`;
  } if (sub === 'miles') {
    const young = (ageDays() ?? 0) < 150, ms = [...list('mile')].filter(r => !(young && !r.done && !r.u && r.o >= MILE_LATE)).sort((a, b) => (a.o ?? 99) - (b.o ?? 99) || a.id.localeCompare(b.id));
    h += `<div class="card">${ms.map(r => `<div class="chk ${r.done ? 'done' : ''}"><input type="checkbox" data-c="mdone" data-id="${esc(r.id)}" ${r.done ? 'checked' : ''} aria-label="Alcançado"><div class="b" data-a="edit" data-id="${esc(r.id)}"><b>${esc(r.title)}</b><small>${r.done && r.ts ? dmy(r.ts) : 'Ainda não'}${r.note ? ' · ' + esc(r.note) : ''}</small></div></div>`).join('')}</div>
    <button class="btn wide" data-a="new" data-v="mile">+ Adicionar marco</button><p class="mute" style="margin-top:10px">Cada bebé desenvolve-se ao seu ritmo. Esta lista é uma recordação, não um teste.</p>`;
  } else if (sub === 'stash') {
    h += vStash();
  } else if (sub === 'help') h += `<div class="card"><h3 style="color:var(--red)">Quando procurar ajuda urgente</h3>${urgentHtml()}</div>`;
  return h + `<button class="btn wide" style="margin-top:14px;color:var(--red)" data-a="urgent">Quando procurar ajuda urgente</button>`;
}

function ghCardHtml() {
  // version 103: the old GitHub sync can no longer be connected; who still has it sees what it means and the way out
  if (!syncCfg) return `<p>Os dados estão guardados só neste telemóvel.</p>`;
  const v = VIEWER();
  return `<p><b>Ligado ao repositório</b> <code data-notr>${esc(syncCfg.repo)}</code></p><small style="display:block">Sincronização antiga por GitHub.</small><small>${syncSt.err ? 'Erro: ' + esc(syncSt.err) : syncSt.last ? 'Última sincronização: ' + dmy(syncSt.last) + ' ' + hm(syncSt.last) : 'Ainda não sincronizou'}${dirty.size ? ' · alterações por enviar' : ''}</small>
      <div class="alert red" id="gh-warn" style="margin-top:.7rem"><b>Os registos vão para o GitHub sem cifra</b><span>Quem tiver acesso ao repositório, ou ao código que ligou este telemóvel, consegue lê-los. A família cifrada substitui esta sincronização.</span> <span>${v ? 'Pede a quem te convidou um convite novo, da família cifrada.' : 'Ao passar, nenhum registo se perde.'}</span></div>
      ${v ? '' : `<button class="btn pri wide" data-a="ghmove">Passar para a família cifrada</button>
      <label class="f" style="margin-top:.9rem"><span>Ou entra numa família cifrada que já existe, com um convite</span><input type="text" id="sy-code" placeholder="AF2…" autocomplete="off" autocapitalize="off"></label><div class="row" style="flex-wrap:wrap"><button class="btn sm" data-a="usecode">Entrar na família</button><button class="btn sm" data-a="qrread">Ler QR</button></div>${JOIN_OUT}`}
      <div class="row" style="margin-top:.9rem"><button class="btn sm" data-a="syncnow">Sincronizar agora</button>${v ? '<button class="btn sm" data-a="unsync">Desligar</button>' : '<button class="btn sm" data-a="ghstay">Ficar só neste telemóvel</button>'}</div>`;
}
const MORE_GROUPS = [
  ['family', 'family', 'Família e partilha', ['Sincronização entre telemóveis', 'Cópias de segurança', 'Convidar alguém só para ver'], 'nappy'],
  ['baby', 'baby', 'Perfil do bebé', ['Perfil do bebé'], 'feed'],
  ['phone', 'phone', 'Este telemóvel', ['Este telemóvel'], 'sleep'],
  ['remind', 'bell', 'Lembretes e medicação', ['Lembretes e limites'], 'med'],
  ['lang', 'globe', 'Língua, país e unidades', ['Língua e país'], 'sleep'],
  ['mods', 'grid', 'Módulos', ['Módulos'], 'pump'],
  ['data', 'lock', 'Dados e privacidade', ['Dados'], 'note'],
  ['help', 'mic', 'Ajuda', ['Ajuda'], 'sleep']
];
function vMore() {
  const full = vMoreAll(), parts = full.split(/(?=<h2>)/), head = parts.shift(), s = S();
  const title = p => (/^<h2>([^<]*)<\/h2>/.exec(p) || [])[1] || '';
  if (msub === 'all') return full;
  const g = MORE_GROUPS.find(x => x[0] === msub);
  if (g) return `<button class="back" data-a="msub" data-v="">‹ Mais</button><h1 class="pgt">${g[2]}</h1>` + parts.filter(p => g[3].includes(title(p))).map(p => g[3].length > 1 ? p : p.replace(/^<h2>[^<]*<\/h2>/, '')).join('');
  const subOf = { family: syncCfg ? (syncSt.err ? 'Erro' : 'Ligado') : 'Só neste telemóvel', baby: nameHtml(s.name) + ' · <span>' + esc(ageText()) + '</span>', phone: esc(me || '?'), remind: s.meds.filter(m => m.on).map(m => esc(m.name)).join(', ') || 'Nada configurado', lang: esc(LANGS[LANG] || '') + ' · ' + esc(EM().e), mods: '', data: 'Exportar, resumo semanal' };
  return (DEMO ? demoBar() : '') + `<div class="card menu">${me ? `<button class="mrow" data-a="who"><span class="d" style="--c:var(--action)"><b>${esc(me[0])}</b></span><span class="b"><b>A registar: ${esc(me)}</b><span>Toca para mudar</span></span><span class="chev" aria-hidden="true">›</span></button>` : ''}${MORE_GROUPS.map(([k, icn, l, , col]) => `<button class="mrow" data-a="msub" data-v="${k}"><span class="d" style="--c:var(--${col})">${ic(icn)}</span><span class="b"><b>${l}</b>${subOf[k] ? `<span>${subOf[k]}</span>` : ''}</span><span class="chev" aria-hidden="true">›</span></button>${k === 'baby' ? foRow() : ''}${k === 'phone' && typeof thRow === 'function' ? thRow() : ''}`).join('')}</div>` + head.replace(DEMO ? demoBar() : '\u0000', '');
}
function vMoreAll() {
  const s = S(), th = LS.get('theme', 'auto'), sz = LS.get('size', '');
  const tg = (label, key, on, hint) => `<label class="tog"><span>${label}${hint ? `<br><small>${hint}</small>` : ''}</span><input type="checkbox" role="switch" data-s="${key}" ${on ? 'checked' : ''}></label>`;
  const inp = (label, key, val, type = 'text', extra = '') => `<label class="f"><span${IMPERIAL && U.to[key] ? ' data-u' : ''}>${label}</span><input type="${type}" data-s="${key}" value="${esc(/data-num/.test(extra) ? (val == null || val === '' ? '' : nShow(uIn(key, val))) : uIn(key, val))}" ${IMPERIAL && U.to[key] ? extra.replace(/step="[^"]*"/, 'step="any"') : extra}></label>`;
  const seg = (act, cur, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-a="${act}" data-v="${v}" class="${cur === v ? 'on' : ''}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div>`;
  return (DEMO ? demoBar() : '') + aboutCard() + moreLinks() + langCountryHtml() + `<h2>Este telemóvel</h2><div class="card">
    <div class="f"><span>Quem regista neste telemóvel</span>${seg('setme', me, carers().map(n => [esc(n), esc(n)]))}</div>
    ${inp('Outras pessoas que registam (separadas por vírgulas)', 'carers', (s.carers || []).join(', '), 'text', 'placeholder="Avó, Ama" maxlength="90"')}
    <div class="f"><span>Ecrã inicial</span><div class="seg">${[['0', 'Completo'], ['1', 'Simples']].map(([v, l]) => `<button data-a="setflag" data-k="simple" data-v="${v}" class="${(LS.get('simple', false) ? '1' : '0') === v ? 'on' : ''}">${l}</button>`).join('')}</div><small>O simples mostra só os quatro botões e a barra de escrever ou falar.</small></div>
    ${tuPhoneHtml()}
    <button class="btn wide" data-a="dawn" style="margin-bottom:.9rem">Abrir ecrã de madrugada</button>
    <button class="btn wide" data-a="cores" aria-haspopup="dialog" style="margin-bottom:.9rem">Cores da app</button>
    <div class="f"><span>De noite (automático: das 21:00 às 07:00)</span>${seg('settheme', th, [['auto', 'Automático'], ['night', 'Sempre'], ['day', 'Nunca']])}</div>
    <label class="tog" style="margin-bottom:.6rem"><span>Ainda mais escuro de madrugada<br><small>Das 00:00 às 05:00, quando o modo noturno está ativo</small></span><input type="checkbox" role="switch" data-lc="deep" ${LS.get('deep', true) ? 'checked' : ''}></label>
    <label class="tog" style="margin-bottom:.6rem"><span>Assistente novo (experimental)<br><small>Perguntas sobre o bebé e a app, respondidas neste telemóvel</small></span><input type="checkbox" role="switch" data-lc="askNew" ${ASK_ON() ? 'checked' : ''}></label>
    ${typeof NANO_SUPPORTED === 'function' && NANO_SUPPORTED() ? `<label class="tog" style="margin-bottom:.6rem"><span>Compreensão avançada (Gemini Nano no telemóvel)<br><small>Percebe melhor o que escreves ou dizes ao registar. Tudo é feito no telemóvel: nada é enviado.</small></span><input type="checkbox" role="switch" data-dev="nano" ${devGet('nano', true) !== false ? 'checked' : ''}></label>` : ''}
    ${'wakeLock' in navigator ? `<label class="tog" style="margin-bottom:.6rem"><span>Manter a luz do telemóvel acesa enquanto um cronómetro conta<br><small>Só enquanto a app está aberta e há um cronómetro de peito, sono ou tempo de bruços. Gasta mais bateria.</small></span><input type="checkbox" role="switch" data-lc="awake" ${LS.get('awake', false) === true ? 'checked' : ''}></label>` : ''}
    <label class="tog" style="margin-bottom:.6rem"><span>Mãos livres ao registar a falar<br><small>As perguntas e o resumo são lidos em voz alta e respondes a falar. No fim, diz "sim" para guardar.</small></span><input type="checkbox" role="switch" data-lc="handsFree" ${LS.get('handsFree', false) ? 'checked' : ''}></label>
    ${ASK_ON() ? `<label class="tog" style="margin-bottom:.6rem"><span>Avisos do assistente no ecrã Hoje<br><small>Quando algo foge muito do habitual deste bebé, como muitas horas sem fralda molhada</small></span><input type="checkbox" role="switch" data-lc="askAlerts" ${LS.get('askAlerts', true) !== false ? 'checked' : ''}></label>` : ''}
    <label class="tog" style="margin-bottom:.6rem"><span>Mostrar o arco do dia<br><small>No topo de Hoje, com os sonos e a próxima refeição</small></span><input type="checkbox" role="switch" data-lc="arco" ${LS.get('arco', false) === true ? 'checked' : ''}></label>
    <div class="f"><span>Tamanho do texto</span>${seg('setsize', sz, [['', 'Normal'], ['l', 'Grande'], ['xl', 'Muito grande']])}</div>
    ${DEMO ? '' : `<button class="btn sm" data-a="copyinstall">Copiar ligação para instalar noutro telemóvel</button>
    <button class="btn sm" data-a="notif">${nativeLN() ? (LS.get('nativeNotif', false) ? 'Lembretes ativos' : 'Ativar lembretes') : 'Notification' in window && Notification.permission === 'granted' ? 'Notificações ativas' : 'Ativar notificações de lembrete'}</button>
    <small style="display:block;margin-top:.4rem">${nativeLN() ? 'Nesta versão os lembretes de medicação e de intervalo entre refeições tocam mesmo com a app fechada. Baseiam-se no que este telemóvel sabe: se o outro registar entretanto, o aviso só se atualiza quando abrires a app.' : 'Os lembretes aparecem com a app aberta ou há pouco em segundo plano, e estão sempre visíveis no ecrã Início. Para lembretes com a app fechada, usa a versão APK no Android.'}</small>${browserSR() && !NATIVE ? '<small style="display:block;margin-top:.4rem">Registo por voz: o reconhecimento é feito pelo serviço de voz do browser (no Chrome, da Google).</small>' : ''}`}${lockPlugin() && !DEMO ? `<label class="tog" style="margin-top:.9rem"><span>Cronómetro nas notificações<br><small>Enquanto o peito, o sono ou o tempo de bruços está a contar, mostra o cronómetro nas notificações e no ecrã bloqueado, com botões para parar ou mudar de lado.</small></span><input type="checkbox" role="switch" data-lc="timerNotif" ${LS.get('timerNotif', true) !== false ? 'checked' : ''}></label><label class="tog" style="margin-top:.6rem"><span>Manter também quando nada está a contar<br><small>Mostra há quanto tempo foi a última refeição e botões para registar sem desbloquear. Quem pegar no telemóvel também o vê.</small></span><input type="checkbox" role="switch" data-lc="lockCard" ${LS.get('lockCard', false) ? 'checked' : ''}></label>` : ''}</div>
  <h2>Perfil do bebé</h2><div class="card">${foBtn()}${inp('Nome', 'name', s.name)}${inp('Data de nascimento', 'dob', s.dob, 'date')}
    <div class="f"><span>Curvas de crescimento</span>${seg('setsex', s.sex === 'f' ? 'f' : 'm', [['m', 'Rapaz'], ['f', 'Rapariga']])}</div>
    <div class="grid2">${inp('Peso ao nascer (kg)', 'bw', s.bw, 'text', 'inputmode="decimal" autocomplete="off" data-num')}${inp('Comprimento ao nascer (cm)', 'bl', s.bl, 'text', 'inputmode="decimal" autocomplete="off" data-num')}</div>${msWarnHtml('birth')}</div>${sgCard()}
  <h2>Lembretes e limites</h2><div class="card"><div class="f"><span>Quem está de turno recebe os lembretes</span>${tuOn() ? tuHorHtml() : seg('setshift', s.shift || '', [['', 'Todos'], ...carers().map(n => [esc(n), esc(n)])])}<small data-t>${esc(tuShiftSay())}</small>${tuHorBtns()}</div><div class="grid2">${inp('Lembrete de refeição (horas)', 'gapH', s.gapH, 'text', 'inputmode="decimal" autocomplete="off" data-num')}${inp('…até à idade (semanas)', 'gapWeeks', s.gapWeeks, 'number', 'min="0" inputmode="numeric"')}</div>
    ${inp('Mínimo de fraldas com xixi em 24h (após o 5.º dia)', 'wetMin', s.wetMin, 'number', 'min="0" inputmode="numeric"')}
    <div class="f"><span>Medicação e vitaminas (nome · hora diária · ativo)</span>${s.meds.map((m, i) => `<div class="medrow"><input type="text" data-m="name" data-i="${i}" data-mid="${esc(m.id)}" value="${esc(m.name)}" placeholder="Nome" aria-label="Nome"><input type="time" data-m="at" data-i="${i}" data-mid="${esc(m.id)}" value="${esc(m.at || '09:00')}"  aria-label="Hora"><label class="tog"><span>Ativo</span><input type="checkbox" role="switch" data-m="on" data-i="${i}" data-mid="${esc(m.id)}" ${m.on !== false ? 'checked' : ''} aria-label="Ativo"></label></div>`).join('')}
    <button class="btn sm" data-a="addmed">+ Adicionar medicação</button></div>${remMoreHtml()}</div>
  <h2>Módulos</h2><div class="card">${tg('Sólidos', 'solids', s.solids, 'Normalmente entre os 4 e os 6 meses, com indicação do pediatra')}${tg('Extração de leite', 'mod.pump', s.mods.pump)}${tg('Reserva de leite', 'mod.stash', s.mods.stash)}${tg('Tempo de bruços', 'mod.tummy', s.mods.tummy)}${tg('Crescimento', 'mod.growth', s.mods.growth)}${tg('Consultas e vacinas', 'mod.appts', s.mods.appts)}${tg('Marcos', 'mod.miles', s.mods.miles)}</div>
  <h2>Sincronização entre telemóveis</h2><div class="card">${syncCfg && syncCfg.cloud || !syncCfg && cloudOn() ? cloudCardHtml() : ghCardHtml() + (cloudOn() ? cloudEraseHtml() : '')}</div>
  ${syncCfg && !syncCfg.cloud ? backupInviteHtml() : ''}
  <h2>Dados</h2><div class="card dg"><h3>Guardar</h3>${DEMO ? '' : `<button class="btn wide" data-a="bkopen">Cópia de segurança cifrada</button><small>${(st => !st.mode ? 'Ainda não há cópias cifradas.' : st.at ? tx('Última cópia: {a}', { a: dmy(st.at) + ' ' + hm(st.at) }) + (Date.now() - st.at >= 7 * DAY ? ` <b style="color:var(--amber)">${tx('Há {a} dias.', { a: Math.floor((Date.now() - st.at) / DAY) })}</b>` : '') : 'Ainda sem nenhuma cópia.')(LS.get('bk', {}) || {})}</small>`}${VIEWER() || DEMO ? '' : '<button class="btn wide" data-a="svopen">Recuperar dados</button>'}<label class="btn wide">Importar JSON<input type="file" accept=".json,application/json" data-c="import" hidden></label><small><span data-t>${(n => tx(n === 1 ? '{a} registo guardado neste telemóvel' : '{a} registos guardados neste telemóvel', { a: n }))([...recs.values()].filter(r => !r.x && EVENT_KINDS.includes(r.k)).length)}.</span></small></div>
  <div class="card dg"><h3>Exportar</h3><div class="dg2"><button class="btn" data-a="export" data-v="json">Exportar JSON</button><button class="btn" data-a="export" data-v="csv">Exportar CSV</button></div><button class="btn wide" data-a="summary" data-v="week">Resumo semanal</button><button class="btn wide" data-a="lgmisses">Enviar registos mal percebidos (${LS.get('lgMiss', []).length})</button>${ASK_ON() ? `<button class="btn wide" data-a="askmisses">Enviar perguntas mal percebidas (${LS.get('askMiss', []).length})</button>` : ''}</div>
  ${ASK_ON() ? '<div class="card dg"><h3>Apagar</h3><button class="btn wide" data-a="askforget">Apagar o que o assistente aprendeu</button></div>' : ''}
  <h2>Ajuda</h2><div class="card"><button class="btn sm" data-a="cxopen">Caixa negra</button> <button class="btn sm" data-a="npopen">Palavras não percebidas</button> <button class="btn sm" data-a="failsheet">Frases que falharam</button> <button class="btn sm" data-a="micdiag">Diagnóstico do microfone</button> ${typeof cloudOn === 'function' && cloudOn() ? '<button class="btn sm" data-a="srvdiag">Diagnóstico do servidor</button> ' : ''}${DEMO ? '' : '<button class="btn sm" data-a="updcheck">Procurar atualizações</button>'} <button class="btn sm" data-a="feedback">Enviar opinião</button>${typeof lrnSheet === 'function' && lrnOn() ? ' <button class="btn sm" data-a="lrnsheet">O que aprendi</button>' : ''}${NATIVE ? ' <button class="btn sm" data-a="vosksheet">Voz sem internet</button>' : ''}${typeof NANO_SUPPORTED === 'function' && (NANO_SUPPORTED() || typeof TEST_ONLY === 'function' && TEST_ONLY()) ? ` <button class="btn sm" data-a="nanosheet">Compreensão avançada</button>${typeof NANO_SUPPORTED === 'function' && NANO_SUPPORTED() && nanoSt.status !== 'available' && devGet('nano', true) !== false ? `<small style="display:block;margin-top:.5rem">Gemini Nano: ${nanoSt.status === 'downloading' ? 'a descarregar no telemóvel' : 'ainda por descarregar'}. Até lá, a app percebe os registos como sempre.</small>` : ''}` : ''}<small style="display:block;margin-top:.5rem">Versão ${APP_VER}${typeof apkVersion === 'function' && apkVersion() ? ' · APK ' + esc(apkVersion()) : ''}</small></div>
  <p class="mute" style="text-align:center;margin:1.2rem 0">Esta app dá apenas orientações gerais e não substitui aconselhamento médico.<br>${privLink()}</p>`;
}

// ---------- editor ----------
let draft = null, draftNew = false, draft0 = null;
const sameV = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// what the person changed on the sheet, over the record as it is now: it may have changed meanwhile on another phone, and
// what was not touched stays to the second (also in the hour that happens twice, when the clocks go back)
function draftOver() {
  const cur = !draftNew && draft0 && recs.get(draft.id); if (!cur) return draft; const o = { ...cur };
  for (const k of new Set([...Object.keys(draft0), ...Object.keys(draft)])) if (!TIMEF.includes(k) && !sameV(draft[k], draft0[k])) { if (draft[k] === undefined) delete o[k]; else o[k] = draft[k]; }
  timeMix(o, draft0, draft, cur, true);
  return o;
}
const f = (t, n, l, o) => ({ t, n, l, o });
function fields(r) {
  const opt = a => a.map(x => [x, cap(lab(x))]);
  if (pdWait(r)) return [f('tx', 'note', 'Nota')]; // still being timed: the hours are of the timer
  switch (r.k) {
    case 'feed':
      if (r.m === 'bottle') return [f('dt', 'ts', 'Hora'), f('ch', 'milk', 'Leite', [['formula', 'Fórmula'], ['breast', 'Leite materno']]), f('num', 'ml', 'Quantidade (ml)', 5), f('tx', 'note', 'Nota')];
      if (r.m === 'solid') return [f('dt', 'ts', 'Hora'), f('tx', 'food', 'Alimento'), f('num', 'g', 'Quantidade (g)', 5), f('bo', 'first', 'Primeira introdução'), f('tx', 'reaction', 'Reação (se houver)'), f('tx', 'note', 'Nota')];
      if (r.segs && !r.end) return [f('tx', 'note', 'Nota')];
      return [f('dt', 'ts', 'Início'), f('num', 'lm', 'Esquerda (minutos)', 1), f('num', 'rm', 'Direita (minutos)', 1), f('ch', 's1', 'Terminou em', [['L', 'Esquerda'], ['R', 'Direita']]), f('tx', 'note', 'Nota')];
    case 'sleep': return [f('dt', 'ts', 'Adormeceu'), f('dt', 'end', 'Acordou (vazio = ainda a dormir)'), f('ch', 'type', 'Tipo', [['nap', 'Sesta'], ['night', 'Noite']]), f('ch', 'loc', 'Onde', opt(['cot', 'pram', 'arms', 'car', 'other']))];
    case 'nappy': return [f('dt', 'ts', 'Hora'), f('bo', 'w', 'Xixi'), f('bo', 'd', 'Cocó'), f('col', 'col', 'Cor das fezes'), f('ch', 'cons', 'Consistência', opt(['runny', 'soft', 'seedy', 'formed', 'hard', 'mucousy']))];
    case 'pump': return [f('dt', 'ts', 'Hora'), f('ch', 'side', 'Lado', [['L', 'Esquerda'], ['R', 'Direita'], ['B', 'Ambas']]), f('num', 'dur', 'Duração (minutos)', 1), f('num', 'ml', 'Quantidade (ml)', 5), f('bo', 'stash', 'Juntar à reserva de leite'), f('ch', 'loc', 'Guardar em', [['fridge', 'Frigorífico'], ['freezer', 'Congelador']])];
    case 'med': return [f('dt', 'ts', 'Hora da toma'), f('tx', 'name', 'Nome'), f('tx', 'dose', 'Dose (opcional)')];
    case 'temp': return [f('dt', 'ts', 'Hora'), f('num', 'c', 'Temperatura (°C)', 0.1)];
    case 'note': return [f('dt', 'ts', 'Hora'), f('ch', 'mood', 'Humor do dia', opt(['calm', 'happy', 'fussy', 'unsettled', 'unwell'])), f('area', 'text', 'Nota')];
    case 'sym': return saFields(f);
    case 'tummy': return [f('dt', 'ts', 'Início'), f('dt', 'end', 'Fim (vazio = a decorrer)')];
    case 'stash': return [f('dt', 'ts', 'Data e hora da extração'), f('num', 'ml', 'Quantidade (ml)', 5), f('ch', 'loc', 'Onde está', [['fridge', 'Frigorífico'], ['freezer', 'Congelador'], ['thawed', 'Descongelado']]), f('tx', 'note', 'Nota')];
    case 'growth': return [f('dt', 'ts', 'Data'), f('num', 'kg', 'Peso (kg)', 0.01), f('num', 'cm', 'Comprimento (cm)', 0.1), f('num', 'hc', 'Perímetro cefálico (cm)', 0.1)];
    case 'mile': return [f('tx', 'title', 'Marco'), f('bo', 'done', 'Alcançado'), f('dt', 'ts', 'Data'), f('tx', 'note', 'Nota')];
    case 'appt': return [f('tx', 'title', 'Título'), f('ch', 'cat', 'Tipo', [['visit', 'Consulta'], ['vax', 'Vacina']]), f('tx', 'when', 'Idade recomendada'), f('dt', 'date', 'Data e hora marcadas'), f('bo', 'done', 'Feito'), f('tx', 'note', 'Nota')];
    case 'q': return [f('area', 'text', 'Pergunta'), f('bo', 'done', 'Respondida'), f('tx', 'answer', 'Resposta / nota')];
  }
  return [];
}
function fieldHtml(x, r) {
  const v = r[x.n];
  switch (x.t) {
    case 'sy': return saSheetHtml(r);
    case 'dt': return `<label class="f"><span>${x.l}</span><input type="datetime-local" name="${x.n}" value="${toLocal(v)}"></label>${x.n === 'ts' ? `<div class="chips tago" role="group">${[0, 5, 10, 15, 30].map(m => `<button data-a="tago" data-v="${m}" data-n="${x.n}">${m ? tx('Há {a} min', { a: m }) : 'Agora mesmo'}</button>`).join('')}</div><div class="chips tagy"><button data-a="tagy" data-n="${x.n}">Ontem</button></div>` : r.k === 'sym' ? saEndBtn : ''}`;
    case 'num': return `<label class="f"><span${IMPERIAL && U.to[x.n] ? ' data-u' : ''}>${x.l}</span><input type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" name="${x.n}" value="${nShow(uIn(x.n, v))}"></label>`;
    case 'tx': return `<label class="f"><span>${x.l}</span><input type="text" name="${x.n}" value="${esc(v)}"></label>`;
    case 'area': return `<label class="f"><span>${x.l}</span><textarea name="${x.n}" maxlength="4000">${esc(v)}</textarea></label>`;
    case 'bo': return `<label class="tog"><span>${x.l}</span><input type="checkbox" role="switch" name="${x.n}" ${v ? 'checked' : ''}></label>`;
    case 'ch': return `<div class="f"><span>${x.l}</span><div class="chips" data-n="${x.n}" data-val="${esc(v || '')}">${x.o.map(([k, l]) => `<button data-a="chip" data-v="${k}" class="${v === k ? 'on' : ''}" aria-pressed="${v === k}">${l}</button>`).join('')}</div></div>`;
    case 'col': return `<div class="f"><span>${x.l}</span><div class="chips" data-n="${x.n}" data-val="${esc(v || '')}">${COLS.map(([k, c, l, w]) => `<button data-a="chip" data-v="${k}" class="${v === k ? 'on' : ''} ${w ? 'warn' : ''}"><i class="sw" style="background:${c}"></i>${l}${w ? '<span aria-hidden="true"> ⚠</span>' : ''}</button>`).join('')}</div><small>Vermelho, preto (depois dos dias do mecónio) e branco/pálido ficam assinalados: contacta o médico.</small></div>`;
  }
}
// a new medicine: the names already given in the last 90 days, one button each. Only the name: the dose is never filled in (T-108-30)
function medNames() {
  const has = new Set(S().meds.map(m => pdName(m.name))), L = [];
  for (const r of list('med').filter(r => r.name && Date.now() - r.ts < 90 * DAY).sort((a, b) => b.ts - a.ts)) { const k = pdName(r.name); if (!k || has.has(k)) continue; has.add(k); L.push(r.name); if (L.length === 6) break; }
  return L.length ? `<div class="chips mednm" role="group" aria-label="Medicamentos já dados">${L.map(n => `<button data-a="mednm" data-v="${esc(n)}" data-notr>${esc(n)}</button>`).join('')}</div>` : '';
}
let agoOne = false; // "Há 5 min" was the only change on the sheet of a saved record: it is saved at once, with "Anular" (T-108-31); never a medicine or a temperature
function editSheet(r, isNew) {
  draft = { ...r }; draftNew = !!isNew; msSure = {}; msQ = null;
  const title = draft.k === 'feed' ? ({ bottle: 'Biberão', solid: 'Sólidos', breast: 'Peito' })[draft.m] : KIND[draft.k];
  openSheet(`<h3>${isNew ? 'Adicionar' : 'Editar'}: ${esc(title)}<button class="btn sm" data-a="close">Fechar</button></h3>${isNew && draft.k === 'pump' ? '<button class="btn wide" data-a="tmkind" data-v="pump">Começar o cronómetro</button>' : ''}
    ${fields(draft).map(x => fieldHtml(x, draft) + (isNew && draft.k === 'med' && x.n === 'name' ? medNames() : '') + (draft.k === 'med' && x.n === 'name' ? remLastBox() : '')).join('')}
    ${!isNew && draft.by ? `<small>Registado por ${esc(who(draft.by))}</small>` : ''}
    <div class="row savebar"><button class="btn pri" style="flex:1" data-a="save">Guardar</button>${isNew ? '' : '<button class="btn" style="color:var(--red)" data-a="delask">Apagar</button>'}</div>`);
  remLastFill(); draft0 = null; if (!isNew) { readDraft(); draft0 = draft; draft = { ...r }; } // the sheet as it was before any change
}
function readDraft() {
  const sh = $('#sheet'), len0 = draft.end > draft.ts ? draft.end - draft.ts : 0, s10 = draft.s1;
  for (const x of fields(draft)) {
    if (x.t === 'sy') { saTake(draft, sh); continue; }
    if (x.t === 'ch' || x.t === 'col') { const v = $(`.chips[data-n="${x.n}"]`, sh).dataset.val; if (v) draft[x.n] = v; else delete draft[x.n]; continue; }
    const el = $(`[name="${x.n}"]`, sh); if (!el) continue;
    if (x.t === 'bo') draft[x.n] = el.checked;
    else if (x.t === 'dt') { if (el.value) { const o = [+el.dataset.t, draft[x.n]].find(t => t > 0 && toLocal(t) === el.value); draft[x.n] = o ? Math.floor(o / MIN) * MIN : new Date(el.value).getTime(); /* not touched: the same moment, also in the hour that happens twice in October (T-103o) */ } else if (x.n === 'ts' && EVENT_KINDS.includes(draft.k)) draft.ts = Date.now(); else delete draft[x.n]; }
    else if (x.t === 'num') { if (el.value.trim() === '') delete draft[x.n]; else draft[x.n] = el.dataset.t && el.dataset.t === el.value ? +el.dataset.v : uOut(x.n, pNum(el.value)); }
    else draft[x.n] = el.value.trim();
  }
  if (draft.k === 'feed' && (draft.m || 'breast') === 'breast' && !(draft.segs && !draft.end)) {
    draft.m = 'breast'; delete draft.segs;
    const sum = (draft.lm || 0) + (draft.rm || 0);
    draft.end = draft.ts + (sum > 0 ? sum * MIN : len0);
    if (sum > 0 && !(draft.lm > 0 && draft.rm > 0)) draft.s1 = draft.rm > 0 ? 'R' : 'L'; else if (!(sum > 0)) { if (s10) draft.s1 = s10; else delete draft.s1; }
  }
  if (draft.k === 'mile' && draft.done && !draft.ts) draft.ts = Date.now();
}

// ---------- quick actions ----------
function logged(r, msg) { haptic(); celebrate(r.k); toast(msg, r.id, true); }
function ev(k, extra) { return { id: newId(), k, ts: Date.now(), ...extra }; }
function stopFeed(r, at, quiet) {
  const now = at || Date.now(), segs = pdSegs(r).map(g => ({ ...g, b: g.b || now }));
  const side = s => r1(sum(segs.filter(g => g.s === s), g => g.b - g.a) / MIN);
  const o = { ...r, end: now, lm: side('L'), rm: side('R'), s0: segs[0].s, s1: segs[segs.length - 1].s }; delete o.segs; return put(o, quiet);
}
function feedSheet() {
  const ns = nextSide(), milk = LS.get('milk', null), rf = running('feed'), s = S(), lb = list('feed').find(f => f.m === 'bottle' && f.ml > 0), lml = lb ? lb.ml : null;
  const sug = '<em>sugerido</em>', amts = IMPERIAL ? [1, 2, 3, 4, 5, 6].map(n => uOut('ml', n)) : [30, 60, 90, 120, 150];
  if (lml && !amts.some(a => Math.abs(a - lml) < 0.5)) amts.unshift(lml);
  openSheet(`<h3>Alimentar<button class="btn sm" data-a="close">Fechar</button></h3>
    ${rf ? '<p class="mute">Peito em curso. Para-o no ecrã Hoje.</p>' : `<h4>Mama: toca num lado para iniciar o cronómetro</h4><div class="row">${['L', 'R'].map(x => `<button class="btn xl" style="--c:var(--feed)" data-a="breast" data-v="${x}">${sideName(x)}${ns === x ? '<em>sugerido</em>' : ''}</button>`).join('')}</div>`}
    <h4 data-u>Biberão: toca numa quantidade (ml) para registar</h4><div class="seg" data-n="milk" data-val="" style="margin-bottom:.6rem">${[['formula', 'Fórmula'], ['breast', 'Leite materno']].map(([k, l]) => `<button data-a="chip" data-v="${k}" data-keep="1" aria-pressed="false">${l}${milk === k ? sug : ''}</button>`).join('')}</div>
    <div class="amts">${amts.map(n => { const v = IMPERIAL ? uNum(uIn('ml', n)) : dc(n); return `<button class="btn amt${lml && Math.abs(n - lml) < 0.5 ? ' sug' : ''}" data-a="bottle" data-v="${n}" aria-label="${IMPERIAL ? v + ' oz' : tx('{a} mililitros', { a: v })}" data-notr>${v}${lml && Math.abs(n - lml) < 0.5 ? `<em>${tr('sugerido')}</em>` : ''}</button>`; }).join('')}</div>
    <div class="row" style="margin-top:.6rem"><input type="text" id="ml-custom" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="Outra quantidade (ml)" aria-label="Outra quantidade em ml" style="flex:1" data-u><button class="btn" data-a="bottle" data-v="custom">Registar</button></div>
    <div class="row" style="margin-top:1rem">${s.solids ? '<button class="btn sm" data-a="new" data-v="solid">Sólidos…</button>' : ''}<button class="btn sm" data-a="tmkind" data-v="bottle">Contar o tempo de um biberão</button><button class="btn sm" data-a="new" data-v="breast">Adicionar peito passado…</button></div>`);
}
let tempVal = 37;
const tShow = c => IMPERIAL ? uNum(c * 1.8 + 32) : dc(c, 1);
function tempSheet() {
  tempVal = 37;
  openSheet(`<h3>Temperatura<button class="btn sm" data-a="close">Fechar</button></h3><div class="big-num"><input id="tv" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" aria-label="Temperatura" data-notr value="${tShow(37)}"> ${IMPERIAL ? '°F' : '°C'}</div>
    <div class="step"><button data-a="tstep" data-v="-0.1" aria-label="Menos 0,1">−</button><button data-a="tstep" data-v="0.1" aria-label="Mais 0,1">+</button></div>
    <div class="chips" style="justify-content:center;margin-bottom:14px">${[36.5, 37, 37.5, 38, 38.5, 39].map(n => `<button data-a="tset" data-v="${n}" data-notr>${tShow(n)}</button>`).join('')}</div>
    <div class="savebar"><button class="btn pri wide" data-a="tsave">Guardar</button></div>`);
}
function medSheet() {
  openSheet(`<h3>Medicação<button class="btn sm" data-a="close">Fechar</button></h3>${medList().map(m => `<button class="btn xl wide" style="--c:var(--med);margin-bottom:8px" data-a="given" data-v="${esc(m.m.id)}">${esc(m.m.name)}: dado agora${m.last && m.last.ts >= day0(Date.now()) ? `<em>já dado hoje às ${hm(m.last.ts)}</em>` : ''}</button>`).join('')}
    <button class="btn wide" data-a="new" data-v="med">Outra medicação…</button>`);
}
// Each line is put together already in the app's language: labels by key, values as parameters, and the parents' own
// words (notes, symptoms, questions, medicine names) exactly as they were written.
const describeT = describe; // describe() already gives the app's language
// Every dose given in a period, oldest first: name, dose, day and hour. A dose that was not written down is said, never left out.
function medDoses(from, to) {
  const cfg = S().meds;
  return pdIn(pctx(), list('med'), from, to).sort((a, b) => a.ts - b.ts).map(r => { const m = cfg.find(x => x.id === r.mid); return { ts: r.ts, name: String(r.name || m && m.name || '').trim() || tx('Medicação sem nome'), dose: String(r.dose || '').trim() || tx('dose não registada'), note: String(r.note || '').trim(), r }; });
}
// The same medicine written with other capitals or accents is one medicine; the way it was last written is what shows.
function medGroups(doses) {
  const G = new Map(); for (const d of doses) { const k = pdName(d.name) || d.name; if (!G.has(k)) G.set(k, { name: d.name, a: [] }); const g = G.get(k); g.name = d.name; g.a.push(d); }
  return [...G.values()];
}
// Colours of the stools in a period: how many of each; the ones a doctor should see, one by one.
function stoolLines(from, to, alarm) {
  const a = pdIn(pctx(), list('nappy'), from, to).filter(r => r.d && r.col).sort((x, y) => x.ts - y.ts), red = c => { const x = COLS.find(y => y[0] === c); return !!(x && x[3]); }, by = {};
  for (const r of a) (by[r.col] = by[r.col] || []).push(r);
  if (alarm) return Object.keys(by).filter(red).map(c => tr(lab(c)) + ', ' + by[c].map(r => dmy(r.ts) + ' ' + hm(r.ts)).join('; '));
  return Object.keys(by).sort((x, y) => red(y) - red(x) || by[y].length - by[x].length).map(c => red(c) ? tr(lab(c)) + (LANG === 'fr' ? ' : ' : ': ') + by[c].map(r => dmy(r.ts) + ' ' + hm(r.ts)).join('; ') : tx(by[c].length === 1 ? '{a}: {n} fralda' : '{a}: {n} fraldas', { a: tr(lab(c)), n: by[c].length }));
}
// What a doctor asks first: was there fever, was there a colour of stool to worry about. "None" is said, and so is "not measured".
function alertLines(from, to) {
  const T = pdIn(pctx(), msTemps(), from, to).sort((a, b) => a.ts - b.ts), W = msPendTemps(from, to), F = T.filter(t => t.c >= 38), C = pdIn(pctx(), list('nappy'), from, to).some(r => r.d && r.col), R = stoolLines(from, to, true), v = '38' + UM + ' °C';
  return [tx('Febre ({v} ou mais): {a}', { v, a: F.length ? F.map(t => `${dmy(t.ts)} ${hm(t.ts)}, ${dc(t.c, 1)}${UM} °C`).join('; ') : T.length || !W.length ? tr(T.length ? 'nenhuma registada' : 'sem temperaturas registadas') : '' }).trim() + (W.length ? ' (' + msCount(W.length).replace(/\.$/, '') + ': ' + W.map(x => dc(x.v, 1) + UM + ' °C').join('; ') + ')' : ''),
    tx('Fezes com cor de alerta: {a}', { a: R.length ? R.join('. ') : tr(C ? 'nenhuma registada' : 'sem cores registadas') })];
}
// The sleep that began the day before: why the longest one is more than the total (T-63).
const longLine = st => st.some(t => t.longest - t.sleep >= MIN) ? [tr('O sono mais longo de um dia pode ter começado na véspera: conta-se inteiro, e no total só as horas desse dia.')] : [];
// The summary in six lines, always in the same order; each one opens its chart.
function sumRows(P) {
  const st = pdDays(pctx(), P.from, P.last), M = k => pdMean(st, k), n = M('feeds').n, one = P.day ? st[0] : null, G = medGroups(medDoses(P.from, P.to)), T = st.flatMap(s => s.temps), F = st.filter(s => s.temps.some(t => t.c >= 38)).length, mx = T.length ? dc(Math.max(...T.map(t => t.c)), 1) + UM + ' °C' : '', NO = tr('sem registos'), g = growthLast('kg', P.to);
  const v = k => one ? one[k] : M(k).v, has = one ? one.rec : n, per = one ? '' : ' ' + tr('por dia');
  return [
    ['feeds', 'feed', 'Alimentação', has ? feedN(v('feeds')) + per + ' · ' + tx('biberão {a} ml, peito {b} min', { a: mlN(v('ml')), b: Math.round(v('breastMin')) }) : NO],
    ['sleep', 'sleep', 'Sono', has || one && one.sleep ? dur(v('sleep')) + per + ' · ' + tx('mais longo {a}', { a: dur(v('longest')) }) : NO],
    ['nappy', 'nappy', 'Fraldas', has ? tx('{a} xixi e {b} cocó', { a: dc(r1(v('wet'))), b: dc(r1(v('dirty'))) }) + per : NO],
    ['temp', 'temp', 'Temperatura', !T.length ? NO : one ? tx('máxima {a}', { a: mx }) + (F ? ' · ' + tr('Febre') : '') : [F ? tx(F === 1 ? 'febre em {n} dia' : 'febre em {n} dias', { n: F }) : tr('sem febre'), tx('máxima {a}', { a: mx })].join(' · ')],
    ['temp', 'med', 'Medicação', G.length ? G.map(x => tx(x.a.length === 1 ? '{a}: {n} toma' : '{a}: {n} tomas', { a: tr(x.name), n: x.a.length })).join(' · ') : NO],
    ['grow', 'med', 'Crescimento', g ? tx('{a} kg a {b}', { a: dc(g.v) + UM, b: dmy(g.ts) }) : tr('sem medições')]
  ];
}
// mode: 'day' (the day on screen), 'week' (7 days) or a period from repRange().
function summaryText(mode, alg) {
  const s = S(), P = typeof mode === 'object' ? mode : repRange(mode), st = pdDays(pctx(), P.from, P.last);
  const name = s.name ? s.name : tx('Bebé');
  const L = [P.day ? tx('{a}: resumo diário de {b}', { a: name, b: dmy(P.last) }) : tx('{a}: resumo de {b} a {c}', { a: name, b: dmy(P.from), c: dmy(P.last) }),
    s.dob ? tx('{a} (nascido a {b})', { a: tr(ageText(repAt(P))), b: dmy(dobMs()) }) : tr(ageText()), '', tx('Alertas') + ':', ...alertLines(P.from, P.to).map(x => '- ' + x), ...(alg === true ? sgText() : []), '']; // (the allergies only when asked for: the link for the paediatrician needs a yes)
  for (const x of st) {
    const when = x.today ? tx('{a} (até agora)', { a: dmy(x.d0) }) : dmy(x.d0);
    if (!x.rec) { L.push(x.sleep ? tx('{a}: sem registos, além de {b} de sono que vinham da véspera', { a: when, b: dur(x.sleep) }) : tx('{a}: sem registos', { a: when })); continue; }
    const extra = [x.maxTemp != null ? tx('temp. máx. {a} °C', { a: dc(x.maxTemp, 1) + UM }) : '', x.meds.length ? medGroups(medDoses(x.d0, x.d1)).map(g => g.name + (g.a.length > 1 ? ' ×' + g.a.length : '')).join(', ') : ''].filter(Boolean).join(' · ');
    const p = { a: when, b: x.feeds, c: x.breast, j: Math.round(x.breastMin), d: x.bottle, e: dc(r1(x.ml)) + UM, f: dur(x.sleep), g: dur(x.longest), h: x.wet, i: x.dirty, k: extra };
    L.push(tx(`{a}: {b} ${feedW(x.feeds)} ({c} ao peito${x.breastMin ? ', {j} min' : ''}; {d} de biberão, {e} ml) · sono {f} (mais longo {g}) · fraldas {h} xixi / {i} cocó${extra ? ' · {k}' : ''}`, p));
  }
  L.push(...longLine(st)); if (!P.day) L.push('', ...avgLines(st));
  const md = medDoses(P.from, P.to);
  L.push('', tx('Medicação') + ':', ...(md.length ? md.map(d => `- ${dmy(d.ts)} ${hm(d.ts)} ${d.name}: ${d.dose}${d.note ? '. ' + d.note : ''}`) : ['- ' + tx('Sem medicação registada neste período.')]));
  const sy = saIn(P.from, P.to), extra = [...['temp', 'note'].flatMap(k => pdIn(pctx(), list(k), P.from, P.to)).filter(r => !r.tp || tuNote(r)), ...sy].sort((a, b) => a.ts - b.ts);
  { L.push('', tx('Temperaturas, sintomas e notas') + ':'); if (!sy.length) L.push('- ' + saNone()); extra.forEach(r => { const [a, b] = describeT(r); L.push(`- ${dmy(r.ts)} ${hm(r.ts)} ${a}${b ? ': ' + b : ''}`); }); }
  const stools = stoolLines(P.from, P.to); if (stools.length) L.push('', tx('Cor das fezes') + ':', ...stools.map(x => '- ' + x));
  const g = growthRows(P.to); if (g.length) L.push('', tx('Crescimento') + ':', ...g.reverse().map(x => `- ${dmy(x.ts)}${x.age ? ' (' + x.age + ')' : ''}: ${x.c.filter(c => c.t).map(c => c.n + ' ' + c.t + (c.p ? ' (' + tx('percentil {a}', { a: c.p }) + ')' : '')).join(' · ')}`));
  const qs = list('q').filter(q => !q.done); if (qs.length) { L.push('', tx('Perguntas para a consulta') + ':'); qs.forEach(q => L.push('- ' + q.text)); }
  L.push('', tx('Registo feito pelos pais, apenas informativo') + '.');
  return L.join('\n');
}
// The averages of a stretch of days, and how many days they come from.
function avgLines(st) {
  const M = k => pdMean(st, k), n = M('feeds').n;
  if (!n) return [tx('Sem médias: não há dias completos com registos neste período.')];
  return [tx(n === 1 ? 'Médias por dia, de {n} dia completo com registos: {a} · {b} ml de biberão · sono {c} · {d} xixi / {e} cocó' : 'Médias por dia, de {n} dias completos com registos: {a} · {b} ml de biberão · sono {c} · {d} xixi / {e} cocó', { n, a: feedN(M('feeds').v), b: mlN(M('ml').v), c: dur(M('sleep').v), d: dc(r1(M('wet').v)), e: dc(r1(M('dirty').v)) }),
    ...(st.some(d => d.today || !d.rec) ? [tx('O dia de hoje e os dias sem registos não entram nas médias.')] : [])];
}
function download(name, text, type) {
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } catch (e) { toast('Transferência indisponível aqui: usa Copiar'); }
}
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Copiado'); } catch (e) { toast('Não foi possível copiar: seleciona o texto'); } }
function csv() {
  const cols = ['kind', 'start', 'end', 'logged_by', 'summary', 'detail', 'ml', 'left_min', 'right_min', 'temp_c', 'wet', 'dirty', 'colour', 'kg', 'cm', 'head_cm', 'text'];
  // text that starts like a formula (=, +, -, @) is opened by spreadsheets as one: keep it as plain text
  const q = v => { v = v == null ? '' : String(v); if (/^[=+\-@\t\r]/.test(v) && !/^-?\d+([.,]\d+)?$/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const iso = t => t ? dmy(t) + ' ' + hm(t) : '';
  const rows = [...recs.values()].filter(r => !r.x && r.ts && r.k !== 'settings').sort((a, b) => a.ts - b.ts).map(r => { const [a, b] = describe(r).map(t => unitText(t || '')); return [r.k, iso(r.ts), iso(r.end), who(r.by), a, b, r.ml, r.lm, r.rm, r.c, r.w ? 1 : '', r.d ? 1 : '', r.col, r.kg, r.cm, r.hc, r.text || r.note || r.title].map(q).join(','); });
  return cols.join(',') + '\n' + rows.join('\n');
}

const FEED_LONG = 90; // minutes at the breast from which the app asks if it was really so long
const A = {
  tab(d) { if (tab !== d.v) { enter = true; tabTap = true; if (d.v === 'hist') viewDay = day0(Date.now()); } if (d.v === 'more') msub = ''; tab = d.v; render(true); scrollTo({ top: 0 }); },
  tabhist() { enter = true; tabTap = true; tab = 'hist'; viewDay = day0(Date.now()); render(true); scrollTo({ top: 0 }); },
  morehealth() { healthN += 40; render(true); },
  govisit() { document.body.classList.remove('open'); tab = 'health'; sub = 'appts'; enter = true; render(true); scrollTo(0, 0); },
  repper(d) { if (d.v === 'x' && repP.k !== 'x') { const r = repRange(); repP = { k: 'x', a: r.from, b: r.last }; } else repP = { ...repP, k: d.v }; repChanged(); },
  sub(d) { if (sub !== d.v) { enter = true; healthN = 40; } sub = d.v; render(true); },
  hsub(d) { if (hsub !== d.v) enter = true; hsub = d.v; render(true); },
  msub(d) { enter = true; msub = d.v || ''; render(true); scrollTo({ top: 0 }); },
  openask() { if (ASK_ON()) return ASK_ACTIONS.askopen(); enter = true; tab = 'chart'; asub = 'ask'; render(true); scrollTo({ top: 0 }); const el = $('#askq'); if (el) el.focus(); },
  gtab(d) { if (growthTab !== d.v) enter = true; growthTab = d.v; render(true); },
  day(d) { const n = addDays(viewDay, +d.v); if (n <= day0(Date.now())) { viewDay = n; enter = true; render(true); } },
  close: closeSheet,
  setsize(d) { LS.set('size', d.v); themed(() => { applyTheme(); render(true); }); },
  hideinstall() { LS.set('hideInstall', true); render(true); },
  install() { if (!installEvt) return; installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; render(); }); },
  copyinstall() { copy(new URL('instalar.html', location.href).href); },
  settheme(d) { LS.set('theme', d.v); themed(() => { applyTheme(); render(true); }); },
  who() { openSheet(`<h3>Quem está a registar?</h3><div class="row" style="flex-wrap:wrap">${carers().map(n => `<button class="btn xl" style="--c:var(--action)" data-a="setme" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>${paNameHtml()}${me || syncCfg ? '' : '<button class="btn wide" style="margin-top:.8rem" data-a="paconv">Tenho um convite</button>'}${!me && syncCfg ? '' : '<button class="btn wide" style="margin-top:.8rem" data-a="viewer">Só ver (avós e familiares)</button>'}`); },
  setsex(d) { if (VIEWER()) return; setS({ sex: d.v === 'f' ? 'f' : 'm' }); render(true); },
  setme(d) { if (!carers().includes(d.v) || VIEWER()) return; const first = !!$('#sheet #wel') && !syncCfg; me = d.v; LS.set('me', me); document.body.classList.remove('open'); render(true); lockUpdate(); if (first) msFirst(); },
  dawn() { LS.set('dawn', !LS.get('dawn', false)); enter = true; tab = 'home'; render(true); scrollTo({ top: 0 }); },
  setflag(d) { if (d.k === 'simple') LS.set('simple', d.v === '1'); render(true); },
  setshift(d) { if (VIEWER()) return; if (tuOn()) return toast('O horário do turno está ligado: muda-o, ou usa «Passar o turno»'); setS({ shift: carers().includes(d.v) ? d.v : '', tur: { ...S().tur, e: Date.now() } }); scheduleNativeSoon(); render(true); },
  setdob() { enter = true; tab = 'more'; msub = 'baby'; render(true); scrollTo({ top: 0 }); },
  morelog() {
    const s = S(), md = medList()[0], rt = running('tummy'), now = Date.now();
    const row = (a, v, k, l, sub2) => `<button class="mrow" data-a="${a}" data-v="${v}"><span class="d" style="--c:var(--${k},var(--action))">${ic(k)}</span><span class="b"><b>${l}</b>${sub2 ? `<span>${sub2}</span>` : ''}</span><span class="chev" aria-hidden="true">›</span></button>`;
    const when = md ? (md.isDue ? 'Agora' : (day0(md.due) === day0(now) ? 'Hoje às ' : 'Amanhã às ') + hm(md.due)) : '';
    openSheet(`<h3>Mais registos<button class="btn sm" data-a="close">Fechar</button></h3><div class="card menu">${row('q', 'med', 'med', 'Medicação', md ? `<span>${esc(md.m.name)}</span> · <span>${when}</span>` : '')}${row('q', 'note', 'note', 'Nota / humor')}${tuMoreRows(row)}${s.mods.pump ? row('q', 'pump', 'pump', 'Extração') : ''}${s.mods.tummy ? row('q', 'tummy', 'tummy', rt ? 'Parar bruços' : 'Bruços', rt ? '' : 'Começa o cronómetro') : ''}${row('addpast', '', 'clock', 'Registo de outra hora')}</div>`);
  },
  urgent() { openSheet(`<h3 style="color:var(--red)">Quando procurar ajuda urgente<button class="btn sm" data-a="close">Fechar</button></h3>${urgentHtml()}`); },
  q(d, el) {
    const k = d.v;
    if (k === 'feed') return feedSheet();
    if (k === 'sleep' || k === 'tummy') {
      const r = running(k); document.body.classList.remove('open'); if (r && (rgLong(tmView(r.id)) || r.pz)) return rgStop(r.id); // forgotten (asks when it ended) or with pauses
      if (r) { const t = Date.now(); for (const o of list(k)) if (!o.end && o.id !== r.id && Math.abs(o.ts - r.ts) < 10 * 60e3) put({ ...o, end: t }, true); // begun on two phones at once: it is the same one
        put({ ...r, end: t }); return logged(r, (k === 'sleep' ? 'Dormiu ' : 'Bruços: ') + dur(Date.now() - r.ts), el); }
      const h = new Date().getHours(), n = put(ev(k, k === 'sleep' ? { type: h >= 19 || h < 7 ? 'night' : 'nap', loc: (list('sleep')[0] || {}).loc || 'cot' } : {}));
      return logged(n, k === 'sleep' ? 'Sono iniciado' : 'Tempo de bruços iniciado', el);
    }
    if (k === 'nappy') { const ln = list('nappy').find(r => r.w || r.d), lt = ln ? ln.w && ln.d ? 'wd' : ln.d ? 'd' : 'w' : null; // the last type, suggested and not selected
      return openSheet(`<h3>Fralda<button class="btn sm" data-a="close">Fechar</button></h3><div class="row">${[['w', 'Xixi'], ['d', 'Cocó'], ['wd', 'Ambos']].map(([v, l]) => `<button class="btn xl" style="--c:var(--nappy)" data-a="nappy" data-v="${v}">${l}${lt === v ? '<em>sugerido</em>' : ''}</button>`).join('')}</div><p class="mute" style="margin-top:12px">Depois de registar, toca em Editar para juntar cor e consistência.</p><button class="btn sm" data-a="stoolcard">Cores das fezes: o que é normal</button>`); }
    if (k === 'temp') return tempSheet();
    if (k === 'med') return medSheet();
    if (k === 'pump') return tmRun('pump') ? rgTimer('pump') : editSheet(ev('pump', { side: 'B', dur: 15, stash: S().mods.stash, loc: 'fridge' }), true);
    if (k === 'note') return editSheet(ev('note'), true);
  },
  breast(d) { if (tmRun('sleep')) return rgStart('breast', { side: d.v }); const n = put(ev('feed', { m: 'breast', segs: [{ s: d.v, a: Date.now() }] })); document.body.classList.remove('open'); logged(n, 'A mamar à ' + sideName(d.v).toLowerCase()); },
  switch() { const r = running('feed'); if (r && tmSwitch(r.id).ok) { render(); haptic(); } },
  stopfeed() {
    const r = running('feed'); if (!r) return; const o = stopFeed(r), n = Math.round(o.lm + o.rm); logged(o, 'Mamou ' + n + ' min');
    // a timer left running by someone who fell asleep: it is saved, and the app asks (T-41)
    if (n >= FEED_LONG) openSheet(`<h3><span data-t>${esc(tx('Mamou mesmo {n} minutos?', { n }))}</span></h3><p class="mute">Já está guardado. Se o cronómetro ficou esquecido, acerta os minutos agora.</p><button class="btn pri wide" data-a="edit" data-id="${esc(o.id)}">Acertar os minutos</button><button class="btn wide" style="margin-top:.6rem" data-a="close">Está certo</button>`);
  },
  bottle(d) {
    const ml = d.v === 'custom' ? uOut('ml', pNum($('#ml-custom').value)) : +d.v; if (!(ml > 0)) return toast(IMPERIAL ? 'Indica a quantidade em oz' : 'Indica a quantidade em ml');
    const milk = $('#sheet [data-n=milk]').dataset.val || LS.get('milk', null) || 'formula'; LS.set('milk', milk); // nothing chosen: the suggested milk (the last one)
    const n = put(ev('feed', { m: 'bottle', ml, milk })); document.body.classList.remove('open'); logged(n, `Biberão de ${dc(ml)}${UM} ml registado`);
  },
  repbottle(d, el) { const lb = list('feed').find(f => f.m === 'bottle' && f.ml > 0); if (!lb) return; const n = put(ev('feed', { m: 'bottle', ml: lb.ml, milk: lb.milk || 'formula' })); logged(n, `Biberão de ${dc(lb.ml)}${UM} ml registado`, el); },
  nappy(d) { const n = put(ev('nappy', { w: d.v !== 'd', d: d.v !== 'w' })); document.body.classList.remove('open'); logged(n, tx('{a} registada', { a: describe(n)[0] })); },
  tstep(d) { tempVal = IMPERIAL ? +((Math.round((tempVal * 1.8 + 32) * 10 + Math.sign(+d.v)) / 10 - 32) / 1.8).toFixed(2) : r1(tempVal + +d.v); $('#tv').value = tShow(tempVal); },
  tset(d) { tempVal = +d.v; $('#tv').value = tShow(tempVal); },
  tsave() {
    const tv = pNum($('#tv').value); if (isNaN(tv)) return badField($('#tv'), 'Há um número que não percebi');
    tempVal = IMPERIAL ? +((tv - 32) / 1.8).toFixed(2) : tv;
    if (!(tempVal >= 30 && tempVal <= 45)) return badField($('#tv'), 'Temperatura fora do intervalo (30 a 45 °C)');
    const n = put(ev('temp', { c: tempVal })), a = ageDays(); haptic();
    if (tempVal >= 38 && (a == null || a < 91)) openSheet(`<h3 style="color:var(--red)">Temperatura ${dc(tempVal, 1)}${UM} °C<button class="btn sm" data-a="close">Fechar</button></h3><div class="alert red"><b>Contacta já o pediatra ou o SNS 24 (808 24 24 24) / vai à urgência.</b>Uma temperatura de 38,0 °C ou mais num bebé com menos de 3 meses precisa de avaliação médica rápida.</div>${urgentHtml()}`);
    else { document.body.classList.remove('open'); toast(`Temperatura ${dc(tempVal, 1)}${UM} °C registada`, n.id, true); }
  },
  given(d, el) { const m = S().meds.find(x => x.id === d.v); if (!m) return; const n = put(remWhich(ev('med', { mid: m.id, name: m.name }))); document.body.classList.remove('open'); logged(n, tx('{a}: dado', { a: m.name }), el); remAskWhich(); },
  new(d) {
    const k = d.v, map = { solid: ev('feed', { m: 'solid' }), breast: ev('feed', { m: 'breast' }), bottle: ev('feed', { m: 'bottle', milk: LS.get('milk', 'formula') }), appt: { id: newId(), k: 'appt', cat: 'visit' }, mile: { id: newId(), k: 'mile', o: 99 }, sleep: ev('sleep', { type: 'nap', end: Date.now() }), tummy: ev('tummy', { end: Date.now() }), nappy: ev('nappy', { w: true }), stash: ev('stash', { loc: 'fridge' }) };
    const r = map[k] || ev(k);
    if (tab === 'hist' && r.ts && viewDay < day0(Date.now())) { r.ts = viewDay + 12 * H; if (r.end) r.end = r.ts + 30 * MIN; }
    if (r.k === 'sleep' || r.k === 'tummy') r.ts = (r.end || Date.now()) - 30 * MIN;
    editSheet(r, true);
  },
  addpast() { openSheet(`<h3>Adicionar registo<button class="btn sm" data-a="close">Fechar</button></h3><div class="chips">${[['breast', 'Peito'], ['bottle', 'Biberão'], S().solids && ['solid', 'Sólidos'], ['sleep', 'Sono'], ['nappy', 'Fralda'], ['pump', 'Extração'], ['med', 'Medicação'], ['temp', 'Temperatura'], ['sym', 'Sintoma'], ['note', 'Nota'], ['tummy', 'Tempo de bruços'], ['growth', 'Crescimento']].filter(Boolean).map(([k, l]) => `<button data-a="new" data-v="${k}">${l}</button>`).join('')}</div>`); },
  edit(d) { const r = recs.get(d.id); if (Date.now() - swiped < 450) return; if (r && !r.x) { $('#toast').classList.remove('on'); if (r.k === 'rem') return remEdit(r.id); editSheet(r, false);
    if (d.dose && r.k === 'med') { const i = $('#sheet [name="dose"]'); if (i && i.value !== d.dose) { const was = i.value; i.value = d.dose; i.dispatchEvent(new Event('input', { bubbles: true })); if (was) i.insertAdjacentHTML('afterend', `<small data-notr>${esc(tr('Estava {d}').replace('{d}', was))}</small>`); } } } },
  undo(d) { const r = recs.get(d.id); if (!r) return; $('#toast').classList.remove('on'); tuUndo(d.id); if (tmUndo(d.id)) { render(); return toast('Anulado'); } toast(undoRec(d.id) ? 'Anulado' : 'Removido'); },
  // yesterday, at the hour that is in the field (T-44)
  tagy(d) { const el = $(`#sheet [name="${d.n}"]`), t = el && new Date(el.value).getTime(); if (el) { const n = new Date(t || Date.now()), y = new Date(); el.value = toLocal(el.dataset.t = new Date(y.getFullYear(), y.getMonth(), y.getDate() - 1, n.getHours(), n.getMinutes()).getTime()); el.dispatchEvent(new Event('input', { bubbles: true })); } haptic(); },
  mednm(d) { const el = $('#sheet [name="name"]'), o = $('#sheet [name="dose"]'); if (!el) return; el.value = d.v; el.dispatchEvent(new Event('input', { bubbles: true })); fieldOk(); if (o) o.focus({ preventScroll: true }); haptic(); },
  tago(d) { const el = $(`#sheet [name="${d.n}"]`); let one = false; if (el && d.n === 'ts' && draft && !draftNew && draft0 && !['med', 'temp'].includes(draft.k) && $('#sheet [data-a="save"]')) { readDraft(); one = Object.keys({ ...draft, ...draft0 }).every(k => k === 'ts' || k === 'end' && draft.k === 'feed' || sameV(draft[k], draft0[k])); } if (el) { el.value = toLocal(el.dataset.t = Date.now() - +d.v * MIN); el.dispatchEvent(new Event('input', { bubbles: true })); } if (one) { agoOne = true; try { A.save(); } finally { agoOne = false; } } else haptic(); },
  chip(d, el) { const box = el.parentElement, on = el.classList.contains('on'); [...box.children].forEach(c => { c.classList.remove('on'); if (c.hasAttribute('aria-pressed')) c.setAttribute('aria-pressed', 'false'); }); if (!on || d.keep) { el.classList.add('on'); if (el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', 'true'); box.dataset.val = d.v; } else box.dataset.val = ''; },
  save() {
    readDraft(); const r = draftOver(); if (r.x && !draftNew) { document.body.classList.remove('open'); draft = null; return toast('Este registo foi apagado noutro telemóvel'); }
    if (['mile', 'appt'].includes(r.k) && !r.title || r.k === 'q' && !r.text) return badField(r.k === 'q' ? 'text' : 'title', r.k === 'q' ? 'Escreve alguma coisa' : 'Falta o título');
    if (draftNew && r.k === 'feed' && r.m === 'breast' && !(+r.lm > 0 || +r.rm > 0)) return badField('lm', 'Falta dizer quantos minutos mamou'); // nothing is made up (T-35)
    if (r.end && r.ts && r.end <= r.ts && r.k !== 'feed') return badField('end', 'O fim tem de ser depois do início');
    if (EVENT_KINDS.includes(r.k) && r.ts > Date.now() + 5 * MIN) return badField('ts', 'A hora está no futuro');
    if (fields(r).some(x => x.t === 'num' && Number.isNaN(r[x.n]))) return badField(fields(r).find(x => x.t === 'num' && Number.isNaN(r[x.n])).n, 'Há um número que não percebi');
    if (r.k === 'temp' && !(r.c >= 30 && r.c <= 45)) return badField('c', 'Temperatura fora do intervalo (30 a 45 °C)');
    { const neg = ['ml', 'lm', 'rm', 'dur', 'kg', 'cm', 'hc'].find(n => r[n] < 0 && r.k !== 'stash'); if (neg) return badField(neg, 'Os valores não podem ser negativos'); };
    if (r.k === 'feed' && r.m === 'bottle' && !(r.ml > 0)) return badField('ml', 'Indica a quantidade em ml');
    if (r.k === 'feed' && r.m === 'solid' && !r.food) return badField('food', 'Indica o alimento');
    if (r.k === 'med' && !r.name) return badField('name', 'Indica o nome');
    if (r.k === 'stash' && !(r.ml > 0)) return badField('ml', 'Indica a quantidade em ml');
    if ((r.k === 'stash' || r.k === 'pump') && r.loc === 'thawed' && !r.locTs) r.locTs = Date.now();
    if (r.k === 'growth' && !r.kg && !r.cm && !r.hc) return badField('kg', 'Indica pelo menos uma medida'); if (msForm(r, () => A.save(), draftNew ? null : draft0)) return; // (grams in the kilos, millimetres, values in the wrong place: asked first)
    if (r.k === 'sym' && saBad(r)) return; if (r.k === 'note' && !r.text && !r.mood) return badField('text', 'Escreve alguma coisa'); document.body.classList.remove('open'); draft = null; const cur = recs.get(r.id), was = cur && { ...cur }, wr = !cur || cur.x || !sameV(clean({ ...cur }), clean({ ...r })); if (wr) put(remWhich(r, was && !was.x ? was : null)); haptic(); toast(EVENT_KINDS.includes(r.k) && r.ts ? tx('Guardado: {a}', { a: savedText(r) }) : 'Guardado', agoOne && wr ? r.id : '', true); saAfter(r, was); remAskWhich(); }, // (nothing changed: nothing is written over what another phone may have changed)
  // deleting always asks first, and can be undone (T-01)
  delask() { const b = $('#sheet .savebar'); if (!b) return; b.dataset.was = b.innerHTML; b.innerHTML = `<div style="flex:1 1 100%" id="del-ask" role="alert"><b>Apagar este registo?</b><small style="display:block">Fica 30 dias em Apagados recentemente.</small></div><button class="btn" data-a="delno">Cancelar</button><button class="btn red" style="flex:1" data-a="del">Apagar</button>`; b.style.flexWrap = 'wrap'; trDom(b); const c = $('[data-a="delno"]', b); if (c) c.focus({ preventScroll: true }); },
  delno() { const b = $('#sheet .savebar'); if (b && b.dataset.was) { b.innerHTML = b.dataset.was; b.style.flexWrap = ''; trDom(b); const c = $('[data-a="delask"]', b); if (c) c.focus({ preventScroll: true }); } else { document.body.classList.remove('open'); } },
  delgo(d) { document.body.classList.remove('open'); const r = recs.get(d.v); if (!r || r.x) return; haptic([10, 60, 10]); put({ ...r, x: 1 }); toast('Apagado', r.id, 'del'); },
  del() {
    const r = draft; document.body.classList.remove('open'); draft = null;
    const go = () => { put({ ...(recs.get(r.id) || r), x: 1 }); toast('Apagado', r.id, 'del'); }; haptic([10, 60, 10]);
    const row = $(`#view li[data-id="${r.id}"]`) || ($(`#view [data-id="${r.id}"]`) || { closest() { } }).closest('.chk');
    if (row && motionOK()) { row.style.height = row.offsetHeight + 'px'; setTimeout(() => row.classList.add('out'), 220); setTimeout(go, 600); } else go();
  },
  addq() { const el = $('#qtext'), t = el.value.trim(); if (!t) return; el.value = ''; el.blur(); put({ id: newId(), k: 'q', text: t }); },
  addmed() { const s = S(); setS({ meds: [...s.meds, { id: newId(), name: '', everyH: 24, at: '09:00', on: true }] }); render(true); },
  summary(d) { const day = d.v === 'day', P = repRange(day ? 'day' : d.v), t = summaryText(day ? 'day' : repRange(d.v), true); openSheet(`<h3>Resumo<button class="btn sm" data-a="close">Fechar</button></h3>${day || d.v === 'week' ? '' : repHtml()}<div class="card sumr">${sumRows(P).map(([k, c, t, x]) => { const go = k === 'grow' ? !VIEWER() : day || repP.k !== 'x' || d.v === 'week', b = `<span class="dot" style="background:var(--${c})"></span><span class="grow"><b>${t}</b><small data-t>${esc(emText(x))}</small></span>`; return go ? `<button data-a="sumgo" data-v="${k}" data-m="${day ? 'day' : d.v === 'week' ? '7' : repP.k}">${b}<i aria-hidden="true">›</i></button>` : `<div>${b}</div>`; }).join('')}</div><div class="row" style="margin-top:10px"><button class="btn pri" data-a="sumcopy">Copiar</button><button class="btn" data-a="pdf" data-v="${day || d.v === 'week' ? d.v : ''}">PDF</button>${navigator.share ? '<button class="btn" data-a="sumshare">Partilhar</button>' : ''}<button class="btn" data-a="sumdl">Transferir</button></div><h4>Em texto</h4><textarea id="sumtx" readonly style="min-height:30dvh;font-size:13.5px">${esc(unitText(emText(t)))}</textarea>`); },
  sumgo(d) {
    closeSheet(); if (d.v === 'grow') return EXTRA_ACTIONS.grgrow(); tab = 'hist'; hsub = 'week'; grOff = 0; grReset(); grP = d.m === 'day' ? 1 : grVal(d.m); if (!GR_PER.includes(grP)) grP = 7; if (grP === 1) grOff = pdCount(day0(viewDay), day0(Date.now())); render(true);
    const c = $(`[data-gr="${d.v}"]`); if (c) { c.scrollIntoView({ block: 'start' }); scrollBy(0, -$('#hdr').offsetHeight - 8); } else scrollTo(0, 0);
  },
  sumcopy() { copy($('#sumtx').value); },
  sumshare() { navigator.share({ title: 'Resumo: ' + S().name, text: $('#sumtx').value }).catch(() => { }); },
  sumdl() { download('resumo-' + dmy(Date.now()).replace(/\//g, '-') + '.txt', $('#sumtx').value, 'text/plain'); },
  export(d) {
    const stamp = dmy(Date.now()).replace(/\//g, '-');
    const csvMode = d.v === 'csv', name = `bebe-${stamp}.${csvMode ? 'csv' : 'json'}`, text = csvMode ? csv() : JSON.stringify(remPack(paOut([...recs.values()])), null, 1);
    if (NATIVE || IOS && standalone()) return openSheet(`<h3>Exportar ${csvMode ? 'CSV' : 'JSON'}<button class="btn sm" data-a="close">Fechar</button></h3><p class="mute">Copia o conteúdo e cola-o numa nota ou num email.</p><textarea id="sumtx" readonly style="min-height:40dvh;font-size:.8rem">${esc(text)}</textarea><div class="row" style="margin-top:.6rem"><button class="btn pri" data-a="sumcopy">Copiar</button>${navigator.share ? '<button class="btn" data-a="sumshare">Partilhar</button>' : ''}</div>`);
    download(name, (csvMode ? '\ufeff' : '') + text, csvMode ? 'text/csv' : 'application/json');
  },
  async notif() { if (await enableNativeNotif()) return; if (!('Notification' in window)) return toast('Notificações não suportadas aqui'); const p = await Notification.requestPermission(); toast(p === 'granted' ? 'Notificações ativas' : 'Notificações bloqueadas nas definições do telemóvel'); render(true); },
  syncnow() { if (!syncCfg && LS.get('pjoin', '')) return pjTry(); if (!syncCfg) { tab = 'more'; render(true); return toast('Configura a sincronização nas Definições'); } syncNow(true); },
  usecode() { return paUse(); },
  unsync() { if (ghOld() && LS.get('ghMark', null)) ghUnclaim(syncCfg); if (syncCfg && syncCfg.cloud) { LS.set('csince', 0); LS.set('famWas', syncCfg.fam); } syncCfg = null; LS.set('sync', null); syncSt.run = null; if (!ghMove.busy) syncSt.busy = false; shas = {}; LS.set('shas', {}); syncSt.err = ''; render(true); toast('Desligado: os dados ficam neste telemóvel'); }
};
Object.assign(A, ASSIST_ACTIONS, EXTRA_ACTIONS, ASK_ACTIONS); if (DEMO) for (const k of DEMO_OFF) A[k] = () => toast('Não disponível na demonstração');
let lastTap = ['', 0], tapAt = { x: 0, y: 0, t: 0, w: false }; // tapAt: where and when the finger last tapped, and whether that tap logged something
const ONE_TAP = ['q:sleep', 'q:tummy', 'repbottle', 'given', 'nappy', 'bottle', 'breast', 'stopfeed', 'switch', 'addq'];
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || !A[b.dataset.a]) return;
  const key = b.dataset.a + (b.dataset.a === 'q' ? ':' + b.dataset.v : ''), now = Date.now();
  // Two quick taps in the same place are one: the screen changes under the finger, and the second would fall on «Anular» or on another
  // button that has just come there, and undo what the first one logged. When what was tapped goes away (gone: «Anular», or a sheet that closes), what logs waits too. Somewhere else, the next tap counts at once.
  // The time is that of the finger (timeStamp): a slow phone handles the second tap late, and it is still the same double tap.
  if (e.isTrusted && (e.clientX || e.clientY)) { if ((tapAt.w || tapAt.gone && ONE_TAP.includes(key)) && e.timeStamp >= tapAt.t && e.timeStamp - tapAt.t < 900 && Math.hypot(e.clientX - tapAt.x, e.clientY - tapAt.y) < 48) return; tapAt = { x: e.clientX, y: e.clientY, t: e.timeStamp, w: ONE_TAP.includes(key), gone: key === 'undo' }; }
  if (ONE_TAP.includes(key)) { if (lastTap[0] === key && now - lastTap[1] < 900) return; lastTap = [key, now]; }
  if (VIEWER() && !VIEW_OK.has(b.dataset.a)) { if (['edit', 'q', 'given'].includes(b.dataset.a)) toast('Modo só de leitura'); return; }
  const sheet = document.body.classList.contains('open');
  A[b.dataset.a](b.dataset, b, e);
  if (sheet && !document.body.classList.contains('open')) tapAt.gone = true; // the finger is now over the screen behind the sheet
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('li[data-a], [role=button][data-a]')) { e.preventDefault(); e.target.click(); } if (e.key === 'Enter' && e.target.id === 'qtext') A.addq(); if (e.key === 'Enter' && !e.isComposing && !e.repeat && !VIEWER()) { if (e.target.id === 'tv') { e.preventDefault(); A.tsave(); } else if (e.target.id === 'ml-custom') { e.preventDefault(); A.bottle({ v: 'custom' }); } } if (e.key === 'Escape') closeSheet(); });
document.addEventListener('change', async e => {
  const el = e.target, d = el.dataset;
  if (VIEWER()) return;
  if (d.lc === 'lockCard' || d.lc === 'timerNotif') return lockToggle(d.lc, el.checked);
  if (d.lc) { LS.set(d.lc, el.checked); applyTheme(); if (d.lc === 'awake') wakeTick(); if (d.lc === 'askNew' || d.lc === 'askAlerts' || d.lc === 'calm' || d.lc === 'arco') render(true); return; }
  if (d.s) {
    const v = el.type === 'checkbox' ? el.checked : el.type === 'number' || d.num != null ? (el.value.trim() === '' ? '' : pNum(el.value)) : el.value.trim();
    if (Number.isNaN(v)) return toast('Há um número que não percebi');
    if (d.s === 'carers') { setS({ carers: [...new Set(String(v).split(/[,;]/).map(x => x.trim().slice(0, 20)).filter(x => x && !['Pai', 'Mãe', 'Visita', 'Outro'].includes(x)))].slice(0, 4) }, true); render(true); } else if (d.s.startsWith('mod.')) setS({ mods: { ...S().mods, [d.s.slice(4)]: v } }, true); else if ((d.s === 'bw' || d.s === 'bl') && v !== '') { if (!(v > 0)) { el.value = nShow(uIn(d.s, S()[d.s])); return toast('Indica um número acima de zero'); } const x = uOut(d.s, v); if (msBirth(d.s, x, v)) { el.value = S()[d.s] ? nShow(uIn(d.s, S()[d.s])) : ''; return; } setS({ [d.s]: x }, true); render(true); } else setS({ [d.s]: typeof v === 'number' ? uOut(d.s, v) : v }, true);
    if (d.s === 'cal') render(true);
    renderHdr();
  } else if (d.m) {
    const meds = S().meds.map(m => ({ ...m })); let m = meds.find(x => x.id === d.mid); if (!m) meds.push(m = { id: d.mid, name: '', everyH: 24, at: '09:00', on: true }); // by its id: the list may have changed on another phone
    m[d.m] = el.type === 'checkbox' ? el.checked : el.value.trim(); setS({ meds: meds.filter(x => x.name || x === m) }, true);
  } else if (d.c === 'done' || d.c === 'mdone') {
    const r = recs.get(d.id); if (r) { haptic(); put({ ...r, done: el.checked, ...(d.c === 'mdone' && el.checked && !r.ts ? { ts: Date.now() } : {}) }, true); render(true); const n = $(`#view input[data-id="${d.id}"]`); if (n && el.checked) n.classList.add('tick'); }
  } else if (d.c === 'import' && el.files[0]) {
    try { const arr = JSON.parse(await el.files[0].text()); el.value = ''; importRecs(arr); } catch (err) { toast('Não foi possível importar o ficheiro'); }
  }
});

// ---------- sync with a private GitHub repo ----------
// Layout in the data repo: data/core.json (settings, checklists, growth, questions), data/miles.json,
// data/YYYY-MM.json (events by month of creation). Merge rule: per record, the latest edit wins;
// deletions are kept as tombstones (x:1) so they propagate.
let syncCfg = LS.get('sync', null), shas = LS.get('shas', {});
const dirty = new Map(svArr(LS.get('dirty', [])).map(b => [b, 1]));
const syncSt = { busy: false, err: '', last: LS.get('lastSync', 0) };
let syncT;
function touch(b) { dirty.set(b, (dirty.get(b) || 0) + 1); LS.set('dirty', [...dirty.keys()]); if (syncCfg) { clearTimeout(syncT); syncT = setTimeout(syncNow, 2500); } }
const b64e = s => { const u = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < u.length; i += 0x8000) o += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(o); };
const b64d = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
function gh(path, opt = {}, cfg = syncCfg) {
  if (!cfg || cfg.cloud || !cfg.token) return Promise.reject(new Error('GitHub desligado')); // never a request to GitHub without a repository connected
  return fetch(`https://api.github.com/repos/${cfg.repo}${path}`, { cache: 'no-store', ...(AbortSignal.timeout ? { signal: AbortSignal.timeout(60e3) } : {}), ...opt, headers: { Authorization: 'Bearer ' + cfg.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(opt.headers || {}) } });
}
// (version 103) there is no way to connect a repository any more: the function that did it is gone, and so are the forms and the AF1/AV1 codes
const GH_GONE = 'Esse código é da sincronização antiga por GitHub, que já não pode ser ligada. Pede um convite da família cifrada.';
function mergeIn(arr, b) {
  const remote = new Set(); let changed = false, localNewer = false;
  if (!Array.isArray(arr)) throw new SyntaxError('Ficheiro de dados inválido');
  for (const r0 of arr) {
    const r = clean(r0); if (!r) continue; remote.add(r.id);
    const l = recs.get(r.id);
    if (!l || (r.u || 0) > (l.u || 0)) { recs.set(r.id, r); changed = true; } else if ((l.u || 0) > (r.u || 0)) localNewer = true;
  }
  for (const l of recs.values()) if (!remote.has(l.id) && bucketOf(l) === b) { localNewer = true; break; }
  if (changed) cache = {};
  if (!persist(b)) throw new Error('Armazenamento cheio: exporta os dados'); // the file counts as read only when it is written here
  if (localNewer && !dirty.has(b)) dirty.set(b, 1);
  return changed;
}
async function pull(b) {
  const r = await gh(`/contents/data/${b}.json`);
  if (r.status === 404) { delete shas[b]; return null; }
  if (!r.ok) throw new Error('GitHub ' + r.status);
  const j = await r.json(); let txt;
  if (j.content) txt = b64d(j.content);
  else { const r2 = await gh(`/contents/data/${b}.json`, { headers: { Accept: 'application/vnd.github.raw+json' } }); if (!r2.ok) throw new Error('GitHub ' + r2.status); txt = await r2.text(); }
  const ch = mergeIn(JSON.parse(txt), b); shas[b] = j.sha; return ch;
}
async function push(b, tries = 0) {
  const run = syncSt.run, v = dirty.get(b), body = '[\n' + bucketRecs(b).map(r => JSON.stringify(r)).join(',\n') + '\n]\n';
  const r = await gh(`/contents/data/${b}.json`, { method: 'PUT', body: JSON.stringify({ message: `sync ${b} (${me || 'app'})`, content: b64e(body), ...(shas[b] ? { sha: shas[b] } : {}) }) });
  if (r.status === 409 || r.status === 422) { if (tries > 3) throw new Error('Conflito, vou tentar de novo'); await pull(b); return push(b, tries + 1); }
  if (!r.ok) throw new Error(r.status === 401 ? 'Token rejeitado' : r.status === 403 ? 'Token sem permissão de escrita' : 'GitHub ' + r.status);
  const sha = (await r.json()).content.sha; if (syncSt.run !== run) return; // meanwhile this phone left GitHub: what is still to send goes to the family
  shas[b] = sha;
  if (dirty.get(b) === v) dirty.delete(b);
}
// A family that came from an older version, in a place that may have had another baby, waits until the copies were looked at; and while the
// person has not said if it is the right one (famLook)
const famHeld = () => { const a = LS.get('famAsk', null); return !!(a && syncCfg && syncCfg.cloud && a.f === syncCfg.fam); };
const famNew = () => !!(typeof famLook === 'function' && PROFILE && syncCfg && syncCfg.cloud && !DEMO && !VIEWER() && LS.get('famOk', '') !== syncCfg.fam);
async function syncNow(manual) {
  if (winOld()) return; adopt(); if (famHeld()) { if (manual === true) famAskSheet(); return; } if (famNew() && !SV.looked) { SV.famWait = true; return; } // (what was sent and received, here, is now of another baby)
  if (syncCfg && syncCfg.cloud) return cloudSync(manual);
  if (!syncCfg || syncSt.busy) return;
  if (!navigator.onLine) { if (manual === true) toast('Sem rede: as alterações ficam guardadas e sincronizam depois'); return; }
  syncSt.busy = true; const run = syncSt.run = {}; let changed = false;
  try {
    const r = await gh('/contents/data'); let files = [];
    if (r.ok) files = await r.json(); else if (r.status === 404) await ghSeen(); else throw new Error(r.status === 401 ? 'Token rejeitado' : 'GitHub ' + r.status);
    for (const fl of files) { if (!/\.json$/.test(fl.name)) continue; const b = fl.name.slice(0, -5); if (shas[b] !== fl.sha) changed = await pull(b) || changed; }
    if (syncSt.run !== run) return;
    if (VIEWER()) dirty.clear(); else { for (const b of [...dirty.keys()]) await push(b); try { await backupMaybe(); } catch (e) { } }
    syncSt.err = ''; syncSt.errSince = 0; syncSt.last = Date.now(); LS.set('lastSync', syncSt.last);
    if (manual === true) toast('Sincronizado');
  } catch (e) { if (syncSt.run !== run) return; cxE('SYNC-006', e, { http: e && e.status }); syncSt.err = e.message || 'Falha na sincronização'; if (!syncSt.errSince) syncSt.errSince = Date.now(); if (manual === true) toast('Sincronização: ' + syncSt.err); }
  if (syncSt.run !== run) return;
  syncSt.busy = false; LS.set('shas', shas); LS.set('dirty', [...dirty.keys()]);
  if (changed) { cache = {}; scheduleNativeSoon(); }
  render();
}

// ---------- reminders ----------
const notified = new Set(svArr(LS.get('notified', [])));
async function checkNotify() {
  tuAck(); if (DEMO) return; // a made-up reminder is never a real notification
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  for (const a of alerts()) {
    if (!a.notify || notified.has(a.id) || tuQuiet(Date.now(), !!(a.med || a.rem), !!a.rem)) continue; // (someone else is on duty, for sure: turno.js)
    notified.add(a.id); LS.set('notified', [...notified].slice(-40));
    try { const reg = await navigator.serviceWorker.ready; reg.showNotification(tr(a.t), { body: tr(a.x), tag: a.id, icon: 'icons/icon-192.png' }); } catch (e) { try { new Notification(tr(a.t), { body: tr(a.x) }); } catch (e2) { } }
  }
}

// ---------- start ----------
if (top !== self) { document.documentElement.innerHTML = ''; throw new Error('framed'); }
load(); if (me && me !== 'Visita' && !carers().includes(me)) me = ''; if (DEMO) demoSeed(); applyTheme(); checkAway(); render(true); scheduleNativeSoon(); lockUpdate();
if (!(SV.linked = !!(googleReturn() || joinFromLink()))) { if (!me) (recs.get('settings') ? A.who() : welcome()); else newsCheck(); }
if (NATIVE) remStart();
if (NATIVE && typeof invStart === 'function') invStart(); // (a cloud.js of before, in an update cut halfway, has no invites: the clock and the sync below go on) «Abrir na app» (version 104): the app may have been opened by an invite
{
  const qa = new URLSearchParams(location.search).get('a');
  if (qa) { try { history.replaceState(null, '', location.pathname); } catch (e) { } if (/^[a-z]{1,12}$/.test(qa) && (NATIVE || standalone())) quickAction(qa); } // only from the installed app's shortcuts or the Android widget, never from a link in a browser tab
}
setInterval(tick, 1000);
// two limits, further apart than what the header shrinks, whatever the text size: shrinking the header moves the page a few pixels back, and with a single limit it went on and off without end
addEventListener('scroll', () => { const c = $('#hdr').classList; c.toggle('compact', scrollY > (c.contains('compact') ? 8 : 8 + 3 * parseFloat(getComputedStyle(document.documentElement).fontSize))); }, { passive: true });
{
  const sh = $('#sheet'); let y0 = null, dy = 0;
  sh.addEventListener('pointerdown', e => {
    if (!document.body.classList.contains('open') || sh.scrollTop > 0 || !e.target.closest('.grab, h3') || e.target.closest('button')) return;
    y0 = e.clientY; dy = 0; sh.style.transition = 'none';
  });
  addEventListener('pointermove', e => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); sh.style.transform = `translateY(${dy}px)`; });
  const end = () => { if (y0 == null) return; y0 = null; sh.style.transition = ''; sh.style.transform = ''; if (dy > 110) closeSheet(); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  // a finger pulling down anywhere on the sheet while it is scrolled to the top closes it (not in a field being typed in)
  let ty = null, tdy = 0, tx0 = 0, moved = false, pulled = 0;
  sh.addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || !document.body.classList.contains('open') || sh.scrollTop > 0 || e.target.closest('input, textarea, select, .grab, h3')) { ty = null; return; }
    ty = e.touches[0].clientY; tx0 = e.touches[0].clientX; tdy = 0; moved = false;
  }, { passive: true });
  sh.addEventListener('touchmove', e => {
    if (ty == null) return; const t = e.touches[0], dy = t.clientY - ty, dx = Math.abs(t.clientX - tx0);
    if (!moved && (dy <= 0 || dx > dy)) { if (dy < 0 || dx > 12) ty = null; return; } // up or sideways: an ordinary scroll
    if (!moved && dy < 8) { if (sh.scrollTop <= 0 && e.cancelable) e.preventDefault(); return; } // down at the top: keep the gesture for the sheet
    if (sh.scrollTop > 0) { ty = null; sh.style.transform = ''; return; }
    if (!moved) { moved = true; sh.style.transition = 'none'; }
    e.preventDefault(); tdy = Math.max(0, dy); sh.style.transform = `translateY(${tdy}px)`;
  }, { passive: false });
  const tend = () => { if (ty == null && !moved) return; ty = null; if (!moved) return; moved = false; sh.style.transition = ''; sh.style.transform = ''; if (tdy > 110) closeSheet(); pulled = Date.now(); };
  sh.addEventListener('touchend', tend); sh.addEventListener('touchcancel', tend);
  sh.addEventListener('click', e => { if (Date.now() - pulled < 400 && sh.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true); // a pull is not a tap
}
setInterval(() => { saveAgain(); applyTheme(); render(); checkNotify(); }, 30000);
setInterval(() => { if (!document.hidden) syncNow(); }, 45000);
document.addEventListener('visibilitychange', () => { saveAgain(); lockUpdate(); if (!document.hidden) { applyTheme(); checkAway(); render(); syncNow(); } else seenTick(); });
setInterval(() => { if (!document.hidden) seenTick(); }, 60000);
addEventListener('online', () => syncNow());
syncNow();
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) { navigator.serviceWorker.register(NATIVE ? 'sw.js?apk=1' : 'sw.js').catch(e => { if (navigator.onLine !== false) cxE('SW-001', e); }); updWatch(); }

// ---------- hold the round button at the top to open "Quem está a registar?" at once ----------
(() => {
  let t = 0, x0 = 0, y0 = 0, fired = false;
  const cancel = () => { clearTimeout(t); t = 0; };
  addEventListener('pointerdown', e => {
    if (!e.target.closest || !e.target.closest('#hdr .pill.av') || e.button > 0) return;
    fired = false; x0 = e.clientX; y0 = e.clientY; cancel();
    t = setTimeout(() => { t = 0; fired = true; haptic(); A.who(); }, 500);
  });
  addEventListener('pointermove', e => { if (t && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancel(); });
  addEventListener('pointerup', cancel); addEventListener('pointercancel', cancel);
  // the click that ends a long press must not also open Mais
  addEventListener('click', e => { if (fired && e.target.closest && e.target.closest('#hdr .pill.av')) { fired = false; e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('#hdr .pill.av')) e.preventDefault(); });
})();

// ---------- swipe a timeline row to the left to delete it (with undo) ----------
(() => {
  let li = null, x0 = 0, y0 = 0, dx = 0, lock = 0;
  const reset = () => { if (li) { li.style.transition = ''; li.style.transform = ''; li.classList.remove('swipe', 'go'); } li = null; lock = 0; dx = 0; };
  addEventListener('touchstart', e => {
    const t = e.target.closest && e.target.closest('.tl li[data-id]'); if (!t || e.touches.length !== 1 || VIEWER()) return;
    li = t; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; lock = 0;
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (!li) return; const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
    if (!lock) { if (Math.abs(mx) < 10 && Math.abs(my) < 10) return; lock = Math.abs(mx) > Math.abs(my) * 1.4 && mx < 0 ? 1 : 2; if (lock === 1) li.classList.add('swipe'); }
    if (lock !== 1) return;
    dx = Math.min(0, mx); li.style.transition = 'none'; li.style.transform = `translateX(${dx}px)`; li.classList.toggle('go', dx < -96);
  }, { passive: true });
  const end = () => {
    if (!li) return; const el = li, id = el.dataset.id, r = recs.get(id);
    if (lock === 1) { swiped = Date.now(); }
    if (lock === 1 && dx < -96 && r && !r.x) {
      reset(); LS.set('swHint', 3); haptic(); const [a, b] = describe(r);
      openSheet(`<h3>Apagar este registo?</h3><p data-t><b>${esc(a)}</b>${b ? '<br>' + esc(b) : ''}<br>${esc(dmy(r.ts) + ' ' + hm(r.ts))}</p><small class="mute" style="display:block">Fica 30 dias em Apagados recentemente.</small><div class="row savebar"><button class="btn" data-a="close">Cancelar</button><button class="btn red" style="flex:1" data-a="delgo" data-v="${esc(id)}">Apagar</button></div>`);
    } else reset();
  };
  addEventListener('touchend', end, { passive: true }); addEventListener('touchcancel', reset, { passive: true });
})();
