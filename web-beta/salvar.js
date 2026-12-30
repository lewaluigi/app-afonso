'use strict';
/* Data safety on the phone (version 103). Nothing here ever goes to the network.
   - Internal copies: every record of a baby, in this phone's IndexedDB, apart from localStorage. One a day, one before
     each new version touches the data and one before importing or restoring. Not encrypted: they never leave the phone.
   - A copy is only dropped when a newer one holds everything it holds (svCovers). An empty or damaged state is never
     written as a copy, so it can never take the place of a good one.
   - Start: a month that is missing or cannot be read is set aside untouched (svBoot) before anything is written over it;
     what can still be read in it is used, and the copies are searched for what is missing (svCheck).
   - "Recuperar dados": every copy found, of any version. "Apagados recentemente": 30 days, only a list of this phone. */
const SV_DB = 'bebe-interno-' + LS_BASE, SV_DAY = 24 * 3600e3, SV_KEEP = { diaria: 7, atualizacao: 3, importar: 3 }, SV_TRASH = 30 * SV_DAY, SV_LOOSE = 20;
let SV_MAX = 40e6, SV_WAIT = 5000; // characters, all babies together; how long the store may take to open (ms)
const SV = { booted: false, bad: [], miss: [], rej: 0, got: 0, lock: new Set(), capt: null, pend: null, full: false, fail: false /* the last internal copy was not made, for another reason than the quota */, noidb: false, ready: null, done: false, hung: 0 };
const svLive = r => !!r && typeof r === 'object' && !r.x && r.u > 0 && r.id !== 'settings';
const svHash = s => { let a = 0x811c9dc5, b = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b, 33) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length.toString(36); };
const svArr = v => Array.isArray(v) ? v : [];
const svOn = () => !DEMO && !VIEWER();

// ---------- the store ----------
// m: what each copy is (small, to list them); t: its text. Always written together, in one transaction.
// (no version asked: a store left by a later version of the app opens all the same; one that never answers is given up)
function svDb() { return new Promise((ok, no) => { if (DEMO /* the copies are of the family */ || !window.indexedDB || Date.now() - SV.hung < 60e3) return no(new Error('no-idb')); let q, late = false; const T = setTimeout(() => { late = true; SV.hung = Date.now(); no(new Error('timeout')); }, SV_WAIT); try { q = indexedDB.open(SV_DB); } catch (e) { return no(e); } q.onupgradeneeded = () => { q.result.createObjectStore('m', { keyPath: 'key' }); q.result.createObjectStore('t'); }; q.onsuccess = () => { clearTimeout(T); SV.hung = 0; if (late) return q.result.close(); q.result.onversionchange = () => q.result.close(); ok(q.result); }; q.onerror = () => { clearTimeout(T); no(q.error); }; q.onblocked = () => no(new Error('blocked')); }); }
async function svTx(mode, fn) { const db = await svDb(); try { return await new Promise((ok, no) => { const t = db.transaction(['m', 't'], mode); let out; t.oncomplete = () => ok(out && 'result' in out ? out.result : out); t.onerror = t.onabort = () => no(t.error || new Error('abort')); out = fn(t.objectStore('m'), t.objectStore('t')); }); } finally { db.close(); } }
const svMetas = async () => ((await svTx('readonly', m => m.getAll())) || []).sort((a, b) => b.at - a.at);
const svText = key => svTx('readonly', (m, t) => t.get(key));
const svDrop = keys => svTx('readwrite', (m, t) => { for (const k of keys) { m.delete(k); t.delete(k); } });
// the records of a copy, or null when its text is not what was written
async function svRead(meta) { const s = await svText(meta.key); if (typeof s !== 'string' || svHash(s) !== meta.sum) return null; if (meta.why === 'estragado') return svRescue(s); try { const l = JSON.parse(s); return Array.isArray(l) ? l : null; } catch (e) { return null; } }
const svNoRoom = e => /quota|full/i.test(String(e && (e.name + ' ' + e.message)));
async function svWrite(meta, text) {
  meta = { ...meta, size: text.length, sum: svHash(text) };
  for (let i = 0; ; i++) {
    try { await svTx('readwrite', (m, t) => { m.put(meta); t.put(text, meta.key); }); break; }
    catch (e) { if (!svNoRoom(e) || i > 8 || !await svPrune(true, meta.pre)) throw e; } // no room: the oldest copy that a newer one covers goes, and it tries again
  }
  if (await svText(meta.key) !== text) { await svDrop([meta.key]).catch(() => { }); throw new Error('verify'); }
  return meta;
}
const svKey = () => Date.now().toString(36).padStart(9, '0') + Math.random().toString(36).slice(2, 7);
const svDayOf = t => { const d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
// The internal copies have their own mark of which baby they are of (svId): the one of the encrypted copies (bkBaby) only
// exists for who uses them, and says there that a copy is of this phone.
const svLs = (pre, k) => { try { const v = JSON.parse(localStorage.getItem(pre + k) || '""'); return typeof v === 'string' ? v : ''; } catch (e) { return ''; } };
const svNewId = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, '0')).join('');
// These are in app.js. An update stopped halfway can open this file beside the app.js of the version before, which does not have them (T-105u).
const svWinOld = () => typeof winOld === 'function' && winOld(), svFamHeld = () => typeof famHeld === 'function' && famHeld(), svStart = pre => { try { return localStorage.getItem(pre + 'start'); } catch (e) { return null; } };
const svId = () => { if (svWinOld()) return SV.mark || ''; let v = LS.get('svId', ''); if (!/^[0-9a-f]{16}$/.test(v)) { v = svNewId(); LS.set('svId', v, true); } return SV.mark = v; };
const svBabyOf = (arr, pre) => ({ id: svLs(pre, 'svId'), bk: svLs(pre, 'bkBaby'), ...bkBabyOf(arr.find(r => r && r.id === 'settings')) });
const svBody = (l, b, own) => ({ recs: l, baby: { ...b, id: b.bk || '' }, sv: b.id, own });
// worth keeping: something the person logged, or the baby's profile
const svWorth = arr => arr.some(r => r && (svLive(r) || r.x && r.u > 0 || r.id === 'settings' && (r.name || r.dob || r.bw || r.bl)));
// everything old holds is in now: each record as it is, or a later version of it (also when it was deleted later). With the
// same hour and other contents it is not the same record: something changed it from outside, and the old copy stays.
const svKeysIn = r => { const k = new Set(), f = o => { if (o && typeof o === "object") for (const x of Object.keys(o)) { if (!Array.isArray(o)) k.add(x); f(o[x]); } }; f(r); return [...k].sort(); }, svCanon = r => JSON.stringify(r, svKeysIn(r));
const svSame = (a, b) => JSON.stringify(a) === JSON.stringify(b) || svCanon(a) === svCanon(b);
function svCovers(now, old) { const m = new Map(now.map(r => [r && r.id, r])); return old.every(r => { if (!r || !(r.u > 0)) return true; const n = m.get(r.id); return !!n && ((n.u || 0) > r.u || n.u === r.u && svSame(n, r)); }); }
let svBusy = Promise.resolve();
const svQueue = f => { const p = svBusy.then(f, f); svBusy = p.catch(() => { }); return p; }; // one at a time
// why: diaria, atualizacao, importar. The text is taken at once, before the first wait: what comes next does not change it.
function svCopy(why, arr, o = {}) {
  if (DEMO || VIEWER() && !o.pre) return Promise.resolve({ ok: false, err: 'off' });
  const pre = o.pre || LS.pre; if (!o.pre && svWinOld()) o = { ...o, gone: true, old: true }; // (this window is of a baby no longer in this place: a copy of a removed baby, with its own mark)
  const l = arr || [...recs.values()].sort((a, b) => a.id < b.id ? -1 : 1); if (!svWorth(l)) return Promise.resolve({ ok: false, err: 'empty' }); if (!o.pre) svId(); // (an empty phone gets no mark: the copies that are here would then look like another baby's)
  const text = JSON.stringify(l), at = Date.now(), meta = { key: svKey(), pre, baby: o.old ? { ...svBabyOf(l, pre), id: SV.mark || '', bk: '' } : svBabyOf(l, pre), at, day: svDayOf(at), why, ver: o.ver || APP_VER, n: l.filter(svLive).length, all: l.length, ...(o.gone ? { gone: at } : {}) };
  return svQueue(async () => {
    try {
      const last = o.gone ? null : (await svMetas()).find(m => m.pre === pre && !m.gone && m.why !== 'estragado');
      if (last && why === 'diaria' && last.why === 'diaria' && last.sum === svHash(text) && last.baby.id === meta.baby.id && await svRead(last)) { await svTx('readwrite', m => { m.put({ ...last, at }); }); } // nothing changed: the same copy, still of its day (so that the next one does not take its place)
      else await svWrite(meta, text);
      if (!o.pre) { if (!SV.last && (NATIVE || standalone()) && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); SV.last = at; const w = SV.full || SV.fail; SV.full = SV.fail = false; if (w) renderBkWarn(); } await svPrune().catch(() => { });
      return { ok: true, key: meta.key, n: meta.n };
    } catch (e) { if (svNoRoom(e)) SV.full = true; else { SV.noidb = true; if (window.indexedDB) SV.fail = true; } /* a full Android may not open any store at all, with an error that does not say why (T-103r) */ renderBkWarn(); return { ok: false, err: svNoRoom(e) ? 'full' : 'no-idb' }; }
  });
}
// Which copies go. Never the newest of a baby, nor one with something that the newest does not have (unless there are
// too many of those, or no room in the limit: then the oldest first). force: one more has to go now.
async function svPrune(force, pre0) {
  // Past its time (a removed baby, 30 days; what could not be read, 180): marked first, and it goes only when it is still
  // past its time a day after. A clock that was ahead for a moment erases nothing.
  const all = await svMetas(), now = Date.now(), old = m => m.gone ? now - m.gone > SV_TRASH : m.why === 'estragado' && now - m.at > 180 * SV_DAY, turn = all.filter(m => old(m) ? !(m.due <= now) : m.due);
  if (turn.length) await svTx('readwrite', s => { for (const m of turn) { if (old(m)) m.due = now; else delete m.due; s.put(m); } });
  const drop = new Set(all.filter(m => old(m) && now - m.due > SV_DAY).map(m => m.key));
  for (const pre of new Set(all.map(m => m.pre))) {
    const L = all.filter(m => m.pre === pre && !m.gone && !drop.has(m.key)), good = L.filter(m => m.why !== 'estragado'); if (!good.length) continue;
    const seen = {}, days = new Set(), extra = [], out = [];
    for (const m of good) /* (what could not be read never goes by number) */ { if (m.why === 'diaria') { if (days.has(m.day)) { extra.push(m); continue; } days.add(m.day); } seen[m.why] = (seen[m.why] || 0) + 1; if (seen[m.why] > (SV_KEEP[m.why] || 3)) extra.push(m); }
    const cand = (force ? good.slice(1).reverse() : extra.filter(m => m !== good[0]).reverse()); if (!cand.length) continue;
    const top = {};
    for (const m of cand) {
      const nw = good.find(x => x.baby.id === m.baby.id && x !== m); if (!nw) continue; // the only copy of that baby
      if (!(nw.key in top)) top[nw.key] = await svRead(nw); const a = top[nw.key], b = await svRead(m);
      if (!b || a && svCovers(a, b)) { drop.add(m.key); if (force) break; } else if (!force) out.push(m);
    }
    if (out.length > SV_LOOSE) { const best = Math.max(...good.map(m => m.n)); for (const m of out.filter(m => m.n < best).slice(0, out.length - SV_LOOSE)) drop.add(m.key); }
    if (force && drop.size) break;
  }
  let size = 0; const left = all.filter(m => !drop.has(m.key)); for (const m of left) size += m.size || 0;
  for (const m of [...left].reverse().sort((a, b) => (a.why === 'estragado') - (b.why === 'estragado'))) { if (size <= SV_MAX) break; const peers = left.filter(x => x.pre === m.pre && !x.gone === !m.gone && x.baby.id === m.baby.id && x.why !== 'estragado' && !drop.has(x.key)); if (m.why !== 'estragado' && (peers[0] === m || m.n >= Math.max(...peers.map(x => x.n)) && peers.filter(x => x.n === m.n).length === 1)) continue; drop.add(m.key); size -= m.size || 0; }
  if (drop.size) await svDrop([...drop]); return drop.size;
}

// ---------- start: what is missing or cannot be read ----------
// the records that can still be read in a damaged text, one by one
function svRescue(s) {
  const out = []; let i = s.indexOf('{');
  while (i >= 0) {
    let d = 0, q = false, e = -1; for (let j = i; j < s.length && j - i < 400000; j++) { const c = s[j]; if (q) { if (c === '\\') j++; else if (c === '"') q = false; } else if (c === '"') q = true; else if (c === '{') d++; else if (c === '}' && !--d) { e = j; break; } }
    let r = null; if (e > 0) try { r = JSON.parse(s.slice(i, e + 1)); } catch (x) { }
    if (r && typeof r.id === 'string' && typeof r.k === 'string') { out.push(r); i = s.indexOf('{', e + 1); } else i = s.indexOf('{"id":', i + 1);
  }
  return out;
}
// a text set aside, as it was: in localStorage at once, then in the internal store (svFlush). false: no room for it yet,
// and that month is not written until there is
const svqGet = () => svArr(LS.get('svq', []));
function svAside(b, raw) { const k = LS.pre + 'q:' + b + ':' + svHash(raw); try { if (localStorage.getItem(k) == null && !svqGet().includes(k)) { localStorage.setItem(k, raw); SV.fresh = true; } return true; } catch (e) { SV.lock.add(b); SV.held = [...(SV.held || []), [k, raw]]; return false; } }
// every month there is, also those the list lost; each with the records it has
function svBoot() {
  const pre = LS.pre, out = new Map(); let raw = null, keys = [], listed = []; try { raw = localStorage.getItem(pre + 'buckets'); keys = Object.keys(localStorage).filter(k => k.startsWith(pre + 'b:')).map(k => k.slice(pre.length + 2)); if (localStorage.getItem(pre + 'rem') != null) keys.push('rem'); } catch (e) { return out; }
  try { const l = JSON.parse(raw); if (Array.isArray(l)) listed = l.filter(b => typeof b === 'string'); } catch (e) { }
  SV.bad = []; SV.miss = []; SV.rej = 0; SV.rejB = []; SV.got = 0;
  for (const b of new Set([...listed, ...keys])) {
    const s = rawOf(b); let l = null; if (s == null) { SV.miss.push(b); out.set(b, []); continue; }
    try { l = JSON.parse(s); } catch (e) { }
    if (!Array.isArray(l)) { SV.bad.push(b); if (VIEWER()) { out.set(b, []); continue; } svAside(b, s); l = svRescue(s); SV.got += l.filter(svLive).length; }
    else { const no = l.filter(r => !clean(r && typeof r === 'object' ? { ...r } : r)); if (no.length && !VIEWER()) { SV.fresh = false; if (!svAside(b, JSON.stringify(no)) || SV.fresh) { SV.rej += no.length; SV.rejB.push(b); } } } // (said once: they stay set aside)
    out.set(b, l);
  }
  { const l = [...out.keys()].filter(b => b !== 'rem'); if (raw != null && !listed.length && l.length || listed.length < l.length) try { localStorage.setItem(pre + 'buckets', JSON.stringify(l)); } catch (e) { } } // ('rem' is never in the list)
  if (SV.bad.length || SV.miss.length) { if (syncCfg) { LS.set('cfull', 0); if (!syncCfg.cloud) LS.set('shas', {}), shas = {}; } } // in a family: everything is asked for again
  if (SV.bad.length || SV.rej) { const o = LS.get('svBad', null) || {}; LS.set('svBad', { at: Date.now(), b: [...new Set([...svArr(o.b), ...SV.bad, ...SV.rejB])], got: SV.bad.length ? SV.got : o.got, rej: (o.rej || 0) + SV.rej, cut: !!(o.cut || SV.bad.length) }); }
  // a new version: the data as the version before left it, taken before this one writes anything
  if (!SV.booted && !VIEWER() && LS.get('svVer', 0) !== APP_VER) { const all = [].concat(...out.values()).filter(r => r && typeof r === 'object' && typeof r.id === 'string'); if (svWorth(all)) SV.capt = JSON.parse(JSON.stringify(all)); else LS.set('svVer', APP_VER); }
  SV.booted = true; return out;
}
// what was set aside goes to the internal store; only then it leaves localStorage
async function svFlush() {
  if (svWinOld()) return;
  let ks = []; try { ks = Object.keys(localStorage).filter(k => k.startsWith(LS.pre + 'q:')).map(k => [k, localStorage.getItem(k)]); } catch (e) { }
  for (const [k, raw] of [...ks, ...(SV.held || [])]) {
    const b = k.slice(LS.pre.length + 2).replace(/:[^:]*$/, ''), l = svRescue(raw), at = Date.now();
    await svWrite({ key: 'q' + k, pre: LS.pre, baby: svBabyOf([...recs.values()], LS.pre), at, day: svDayOf(at), why: 'estragado', ver: APP_VER, n: l.filter(svLive).length, all: l.length, b }, raw);
    LS.set('svq', [...new Set([...svqGet(), k])].slice(-400)); try { localStorage.removeItem(k); } catch (e) { }
    if (SV.lock.delete(b)) persist(b);
  }
  SV.held = [];
}
// what a copy has and this phone does not: not here at all, or here in an older version
const svMissing = arr => arr.filter(r0 => { const r = r0 && r0.u > 0 ? clean({ ...r0 }) : null; if (!r) return false; const l = recs.get(r.id); return !l || (l.u || 0) < r.u; });
// Joining a family makes its profile win over the one typed here (cloud.js): the profile in a copy made before that is not
// newer than the family's, whatever its hour says.
const svFor = (m, l) => (!m.pre || m.pre === LS.pre) && m.at <= LS.get('svFam', 0) && ((recs.get('settings') || {}).u > 0) ? l.filter(r => !r || r.id !== 'settings') : l;
// nothing on this phone and the copies could not be looked for: the welcome says so, instead of looking like a new app
const svWelHtml = () => SV.noidb && !bkHasData() ? `<div class="alert amber" role="alert"><b>${tr('Não foi possível procurar cópias neste telemóvel.')}</b>${tr('Se já usavas a app aqui, não comeces de novo: fecha-a, abre-a outra vez e toca em «Já usei a app: recuperar dados».')}</div>` : '';
function svWel() { const el = $('#sheet #wel-no'); if (el) { el.innerHTML = svWelHtml(); trDom(el); } }
// "Continuar sem recuperar" is about the copies made until then. Said with the clock ahead, it would silence later ones too.
const svSkipAt = () => { const v = LS.get('svSkip', 0); return v > Date.now() + 36e5 ? 0 : v; };
const svOwn = () => { const v = LS.get('svId', ''); return /^[0-9a-f]{16}$/.test(v) ? v : ''; };
// When the baby that is in this place started here (0: not known). The first place is never given to another baby. The time in jrId is not
// proof: a place that lost everything gets a new one when it opens, and its own copies would look like another baby's.
// (a time still to come was written with the clock ahead: no proof either)
const svBorn = pre => { const t = pre === LS_BASE + ':' ? 0 : parseInt(svStart(pre), 10) || 0; return t > Date.now() ? 0 : t; };
// a copy of who was in this place before: one svUnmix took apart, or older than this baby here, with another mark and not of the same name and birth date
const svAlien = m => m.pre === LS.pre && (svArr(LS.get('svNot', [])).includes(m.key) || m.at < svBorn(LS.pre)) && m.baby.id !== svOwn() && !svSameBaby(m.baby, { id: '', ...bkBabyOf(recs.get('settings')) });
// Versions 103 and 104 could give a new baby the mark of the one that was in its place (T-105q). The records tell: their ids are random, so
// a copy older than this baby here (or with another name and another birth date: a window left behind made it later), with its mark and with
// no record in common with it nor with its other copies, is of the other one. With nothing written here there is no proof, and nothing is done.
// Being older is proof only the first time this place is looked at (svSeen), when the baby's mark is from the day it was made (jrN: made again
// after a loss) and their records are in a copy of a baby that was removed (with any mark). Without that, they are of this baby, which lost its records (T-105t).
// This baby then gets a mark of its own, on the phone, in its copies and in its last changes. The other copies stay as they are.
const svReal = l => (l || []).filter(r => r && typeof r.id === 'string' && r.u > 0 && r.id !== 'settings' && !/^([am]|rc)-/.test(r.id)).map(r => r.id); // (a-, m-: the same in every baby)
async function svUnmix(metas) {
  let did = false;
  for (const p of profIds()) {
    const pre = LS_BASE + p + ':', own = svLs(pre, 'svId'), all = metas.filter(m => m.baby.id === own && m.why !== 'estragado'); if (pre === LS_BASE + ':' || !/^[0-9a-f]{16}$/.test(own)) continue;
    let had = null, again = true; try { had = localStorage.getItem(pre + 'svSeen'); again = localStorage.getItem(pre + 'jrN') != null; } catch (e) { } const j0 = parseInt(svLs(pre, 'jrId').slice(0, 9), 36) || 0, born = had != null || again ? 0 : svBorn(pre) || (svStart(pre) == null && j0 <= Date.now() ? j0 : 0);
    let seen = []; try { seen = svArr(JSON.parse(had)); } catch (e) { } let who = {}; try { who = bkBabyOf(JSON.parse(localStorage.getItem(pre + 'b:core')).find(r => r && r.id === 'settings')); } catch (e) { } const alien = m => m.at < born || svOther(m.baby, who), old = all.filter(alien); if (old.length && old.every(m => seen.includes(m.key)) || !old.length && had != null) continue; // (each old copy is looked at only once)
    const mine = new Set(svReal(svGoneRecs(svGoneRaw(pre)))), left = []; if (!mine.size) continue; if (!old.length) { try { localStorage.setItem(pre + 'svSeen', '[]'); } catch (e) { } continue; } for (const m of all) left.push({ m, ids: svReal(await svRead(m)) });
    const ours = []; for (let go = true; go;) { go = false; for (const x of [...left]) if (x.ids.some(i => mine.has(i)) || x.m.pre === pre && !x.m.gone && !alien(x.m) || svSameBaby(x.m.baby, { id: '', ...who })) { x.ids.forEach(i => mine.add(i)); ours.push(x); left.splice(left.indexOf(x), 1); go = true; } }
    const old1 = new Set(left.filter(x => alien(x.m)).flatMap(x => x.ids)); let gone = false; if (born && old1.size) for (const m of metas) if (m.gone && m.why !== 'estragado' && svReal(await svRead(m)).some(i => old1.has(i))) { gone = true; break; }
    const other = left.filter(x => x.ids.length && (gone && alien(x.m) || svOther(x.m.baby, who))); let keys = old.map(m => m.key);
    if (other.length) {
      const h = s => [...String(svHash(s))].map(c => (c.charCodeAt(0) % 16).toString(16)).join('').padStart(8, '0').slice(-8), id = h(own + svLs(pre, 'jrId')) + h(svLs(pre, 'jrId') + own), bk = svLs(pre, 'bkBaby'), sameBk = !!bk && other.some(x => x.m.baby.bk === bk); // (the same one if it is stopped halfway and done again)
      if (ours.length) await svTx('readwrite', s => { for (const { m } of ours) s.put({ ...m, baby: { ...m.baby, id, ...(sameBk ? { bk: '' } : {}) } }); });
      const j = svLs(pre, 'jrId'); await jrDb().then(d => jrTx(d, 'readwrite', s => { const c = s.openCursor(); c.onsuccess = () => { const k = c.result; if (!k) return; const e = k.value; if (e.pre === pre && e.j === j && e.sv === own) k.update({ ...e, sv: id }); k.continue(); }; })).catch(() => { });
      try { localStorage.setItem(pre + 'svNot', JSON.stringify(other.map(x => x.m.key))); localStorage.setItem(pre + 'svId', JSON.stringify(id)); if (sameBk) localStorage.removeItem(pre + 'bkBaby'); } catch (e) { continue; } if (pre === LS.pre) SV.mark = id; keys = ours.map(x => x.m).filter(alien).map(m => m.key); did = true;
    }
    try { localStorage.setItem(pre + 'svSeen', JSON.stringify(keys)); } catch (e) { }
  }
  return did;
}
// surely two babies: both with a name and a birth date, and neither of them the same
const svOther = (a, b) => !!a && !!b && !!a.name && !!a.dob && !!b.name && !!b.dob && a.name !== b.name && a.dob !== b.dob;
// Up to version 104, a family made or joined in a window left behind was written in the place of the new baby, and the records of the two went
// into it. The proof: records of a baby removed from this place (a copy that is not of a removed one is of this baby, before its name was corrected), with another name and another birth date, in this one. The family then waits
// (famHeld) for the person to say if it is the right one. A family joined with this version is not asked about (cloudAttach).
async function famLook(metas) {
  const f = syncCfg && syncCfg.cloud && syncCfg.fam; if (!f || typeof famHeld !== 'function' || !PROFILE || VIEWER() || LS.get('famOk', '') === f || svFamHeld()) return;
  const me0 = bkBabyOf(recs.get('settings')), ids = new Set(svReal([...recs.values()]));
  for (const m of metas) if (m.pre === LS.pre && m.gone && m.why !== 'estragado' && svOther(m.baby, me0) && svReal(await svRead(m)).some(i => ids.has(i))) { LS.set('famAsk', { f, name: m.baby.name }); renderBkWarn(); return famAskSheet(true); }
  LS.set('famOk', f);
}
const famAskTx = () => `<b>${tr('Esta família é mesmo deste bebé?')}</b>${esc(tx('Há aqui registos de {b}, um bebé que já foi removido deste telemóvel. A ligação à família pode ser dele. A sincronização fica parada até haver uma resposta.', { b: '\u0001' })).replace('\u0001', nameHtml(LS.get('famAsk', {}).name))}`;
function famAskSheet(auto) {
  if (!svFamHeld()) return; if (auto && (SV.pend || document.body.classList.contains('open'))) return; // (the notice at the top of the screen stays)
  openSheet(`<h3>${tr('Família')}<button class="btn sm" data-a="close">${tr('Decidir depois')}</button></h3><div class="alert amber" id="fam-ask" data-t>${famAskTx()}</div><p>${tr('Ao desligar, os registos continuam neste telemóvel e nada se apaga. O que já foi enviado fica nessa família.')}</p>
    <button class="btn wide" data-a="famno">${tr('Desligar este telemóvel')}</button><button class="btn wide" style="margin-top:.6rem" data-a="famyes">${tr('É a família certa: continuar')}</button>`);
}
// two copies are of the same baby: the same mark, or the same name and birth date
const svSameBaby = (a, b) => !!b.id && a.id === b.id || !!b.name && !!b.dob && a.name === b.name && a.dob === b.dob;
// Which copies are of the baby that is open: made with its mark, or with the same name and birth date (bkOther). On an empty
// phone, those of one baby only (lead: the copy chosen; else the one with the mark that is left, else the newest). Another
// baby that was in this place before is another baby, always.
function svMine(metas, lead) {
  const here = m => m.pre === LS.pre && !m.gone && m.why !== 'estragado' && !svAlien(m), own = svOwn();
  if (bkHasData()) return m => here(m) && (!m.baby.id && !m.baby.name || m.baby.id === own && !!own || !bkOther({ recs: [], baby: { ...m.baby, id: m.baby.bk || '' } }));
  const L = metas.filter(here), l = lead || own && L.find(m => m.baby.id === own) || L[0]; return m => !!l && here(m) && (m.key === l.key || svSameBaby(m.baby, l.baby));
}
// Several copies of the same baby together: of each record, the latest version there is in any of them. An older copy with
// more records never hides what the newer ones know: what was logged, corrected or deleted after it.
async function svUnion(list) {
  const by = new Map(), got = []; for (const m of [...list].sort((a, b) => b.at - a.at)) { const l = await svRead(m); if (!l) continue; got.push(m); for (const r of svFor(m, l)) if (r && typeof r === 'object' && typeof r.id === 'string') { const o = by.get(r.id); if (!o || (o.r.u || 0) < (r.u || 0)) by.set(r.id, { r, m }); } }
  return { by, got };
}
// What is only known as deleted, and is not here in any way, goes in without a word: nothing appears nor disappears, and an
// older file cannot bring it back unnoticed.
function svTombs(by) {
  if (!bkHasData()) return; // an empty phone stays empty until the person chooses
  const l = [...by.values()].map(o => o.r).filter(r => r.x && r.u > 0 && r.id !== 'settings' && !recs.has(r.id) && clean({ ...r })); if (!l.length) return;
  const dead = bkDead; bkMerge(l); bkDead = dead; render();
}
async function svCheck() {
  if (!svOn()) return; SV.done = false;
  let metas = [], miss = [], own = '', key = null, dead = false, seen = false;
  try { await svQueue(svFlush); } catch (e) { if (svNoRoom(e)) SV.full = true; } // no room for what was set aside: the copies are looked for all the same
  try {
    metas = await svMetas(); seen = true; try { if (await svUnmix(metas)) metas = await svMetas(); } catch (e) { } try { await famLook(metas); } catch (e) { } own = svOwn(); SV.mark = own || SV.mark; const here = metas.filter(m => m.pre === LS.pre && !m.gone && m.why !== 'estragado' && !svAlien(m));
    // the mark of this baby lost or damaged, with records here: it is the baby of the newest copy that has some of them
    if (!own && bkHasData()) for (const m of metas) { if (m.pre !== LS.pre || m.gone || m.why === 'estragado') continue; if (!/^[0-9a-f]{16}$/.test(m.baby.id)) continue; const l = await svRead(m); if (l && l.some(r => r && r.id !== 'settings' && r.ts && recs.has(r.id))) { own = m.baby.id; LS.set('svId', own); break; } }
    if (SV.capt) { const r = await svCopy('atualizacao', SV.capt, { ver: LS.get('svVer', 0) || LS.get('ver', 0) || 0 }); if (r.ok) { LS.set('svVer', APP_VER); SV.capt = null; metas = await svMetas(); own = svOwn(); } }
    const skip = svSkipAt(), isMine = svMine(metas), all = metas.filter(isMine), mine = all.filter(m => m.at > skip), hurt = SV.bad.length || SV.miss.length || SV.rej || !bkHasData();
    // Every copy counts. With nothing wrong, those already seen to have nothing more than this phone are not read again
    // (svOk), except the newest and the one with the most records.
    const known = svArr(LS.get('svOk', [])), best = [...mine].sort((a, b) => b.n - a.n)[0], some = hurt ? mine : mine.filter(m => m === mine[0] || m === best || !known.includes(m.key));
    let U = await svUnion(some), x = svMissing([...U.by.values()].map(o => o.r)); if (x.length && some.length < mine.length) { U = await svUnion(mine); x = svMissing([...U.by.values()].map(o => o.r)); }
    svTombs(U.by); x = svMissing([...U.by.values()].map(o => o.r));
    if (x.length) { const from = new Set(x.map(r => U.by.get(r.id).m)), m = U.got.find(m => from.has(m)); const X = x.filter(r => r.id !== 'settings' && (!r.x || recs.has(r.id))); miss = [{ m, x: X.length, n: from.size, w: svSpan(X) }]; }
    else { LS.set('svOk', [...new Set([...known.filter(k => mine.some(m => m.key === k)), ...U.got.map(m => m.key)])]); if (U.got.length) for (const b of SV.miss.filter(b => [...recs.values()].some(r => bucketOf(r) === b))) { persist(b); SV.miss = SV.miss.filter(y => y !== b); } }
    dead = !U.got.length && mine.length > 0 && !bkHasData(); // copies there are, none can be read, and nothing is left here: it is said
    SV.noidb = false; SV.done = true;
    svWel();
  } catch (e) { SV.noidb = true; SV.done = seen; svWel(); } // the store did not open: it is tried again later (svDaily), before anything is written in it
  if (!bkHasData() && !miss.length) key = await bkKeyGet(); // nothing here and no copy, but the key of the encrypted copies is: there were records
  const bad = LS.get('svBad', null), ids = profIds(), open = new Set(ids.map(p => svLs(LS_BASE + p + ':', 'svId')).filter(Boolean)), lost = metas.filter(m => !m.gone && m.why !== 'estragado' && !svAlien(m) && (m.pre === LS.pre ? !svMine(metas)(m) && !open.has(m.baby.id) : !ids.includes(m.pre.slice(LS_BASE.length, -1)) && !open.has(m.baby.id)) && m.at > svSkipAt());
  for (const m of lost) if (!lost.some(x => x.w && x.pre === m.pre && x.baby.id === m.baby.id)) { let l = null; try { l = [...(await svUnion(lost.filter(x => x.pre === m.pre && x.baby.id === m.baby.id))).by.values()].map(o => o.r).filter(svLive); } catch (e) { } m.w = svSpan(l || []); }
  if (miss.length || bad || SV.miss.length || key || dead || lost.length) { SV.pend = { miss, bad, gone: SV.miss.length, key: !!key, lost }; renderBkWarn(); svAsk(); svDaily(); }
  else { renderBkWarn(); svDaily(); }
}
// the proposal, as soon as nothing else is being answered
function svAsk() { if (!SV.pend) return; const o = document.body.classList.contains('open'); if (SV.linked && !me || o && (me || $('#sheet #bk-msg'))) return void setTimeout(svAsk, 700); svOffer(); }
function svDaily(hidden) {
  if (!svOn() || !SV.booted || SV.pend && !bkHasData()) return Promise.resolve();
  if (!SV.done) { if (SV.noidb && !SV.again) { SV.again = true; return svCheck().finally(() => { SV.again = false; }); } return Promise.resolve(); } // until the copies were looked at, none is written
  let n = 0; const t = SV.last || 0; for (const r of recs.values()) if ((r.u || 0) > t) n++;
  if (t && svDayOf(t) === svDayOf(Date.now()) && !(n && (hidden || Date.now() - t > 36e5))) return Promise.resolve();
  return svCopy('diaria');
}

// ---------- screens ----------
const SV_WHY = { diaria: 'Cópia diária', atualizacao: 'Antes de atualizar a app', importar: 'Antes de importar ou repor', removido: 'Bebé removido', estragado: 'Dados que não se conseguiram ler' };
const svN = n => tx(n === 1 ? '{n} registo' : '{n} registos', { n });
// what a proposal brings: from which day to which day (always said, with the name of the baby)
const svSpan = l => { const T = l.map(r => r.ts).filter(t => t > 0); return { a: T.length ? T.reduce((x, y) => Math.min(x, y)) : 0, b: T.length ? T.reduce((x, y) => Math.max(x, y)) : 0 }; };
const svSpanHtml = w => `<div class="s sv-span">${esc(!w || !w.a ? tr('Sem registos com data') : dmy(w.a) === dmy(w.b) ? tx('Registos de {a}', { a: dmy(w.a) }) : tx('Registos de {a} a {b}', { a: dmy(w.a), b: dmy(w.b) }))}</div>`;
const svWho = (b, more) => b.name || b.dob ? b : more || b, svBabyNm = b => b.name ? svBabyHtml(b) : esc(tr('Bebé sem nome')) + (b.dob ? ' <span class="nw">(' + esc(babyWhen(b.dob)) + ')</span>' : '');
const svPropRow = (m, w, who, btns, more) => `<li><div class="b" data-t><div class="t sv-who">${svBabyNm(who)}</div>${svSpanHtml(w)}<div class="s">${esc(tr(SV_WHY[m.why] || m.why))} · ${esc(bkWhen(m.at))}${more ? ' · ' + esc(more) : ''}</div></div>${btns}</li>`;
const svBabyHtml = b => nameHtml(b.name || 'Bebé') + (b.dob ? ' <span class="nw">(' + esc(babyWhen(b.dob)) + ')</span>' : '');
const svRow = (m, btns, more) => `<li><div class="b" data-t><div class="t">${esc(bkWhen(m.at))}</div><div class="s">${svBabyHtml(m.baby)} · ${esc(svN(m.n))}</div><div class="s">${esc(tr(SV_WHY[m.why] || m.why))}${more ? ' · ' + esc(more) : ''}</div></div>${btns}</li>`;
const svBack = () => { if (me) return closeSheet(); recs.get('settings') ? A.who() : welcome(); };
const SV_FAIL = 'A cópia interna não se fez. Vê se o telemóvel tem espaço livre e abre a app outra vez.';
function svWarnHtml() {
  if (!svOn()) return ''; const w = (t, b) => `<div class="bkwarn" role="alert"><span>${tr(t)}</span><button class="btn sm" data-a="${b}">${tr('Ver')}</button></div>`;
  return (svFamHeld() ? w('A sincronização está parada: confirma a família.', 'famask2') : '') + (SV.pend ? w('Faltam registos neste telemóvel, ou não se conseguem ler.', 'svoffer') : SV.full ? w('Não há espaço para as cópias internas. Liberta espaço no telemóvel.', 'svopen') : SV.fail ? w(SV_FAIL, 'svopen') : '');
}
function svOffer() {
  const p = SV.pend; if (!p) return svBack();
  const own = p.miss, others = p.lost.filter((m, i, l) => l.findIndex(x => x.pre === m.pre && x.baby.id === m.baby.id) === i);
  openSheet(`<h3>${tr('Recuperar dados')}</h3><div class="alert amber" id="sv-msg" data-t><b>${tr(p.bad ? 'Há registos que não se conseguem ler neste telemóvel.' : 'Faltam registos neste telemóvel.')}</b>${p.bad ? tr('O original ficou guardado à parte, sem ser alterado.') + ' ' + (p.bad.cut !== false && p.bad.got ? tx(p.bad.got === 1 ? '{a} registo ainda se leu e já está na app.' : '{a} registos ainda se leram e já estão na app.', { a: p.bad.got }) + ' ' : '') + (p.bad.rej ? tx(p.bad.rej === 1 ? '{a} registo não se conseguiu ler e ficou de fora.' : '{a} registos não se conseguiram ler e ficaram de fora.', { a: p.bad.rej }) + ' ' : '') : ''}${SV.full ? tr('Não há espaço para as cópias internas. Liberta espaço no telemóvel.') + ' ' : ''}${tr(own.length || others.length ? 'A app encontrou cópias com o que falta.' : 'Não há cópias internas com o que falta. Procura na pasta das cópias ou num ficheiro.')}</div>
    ${own.length ? `<ul class="list">${own.map(o => svPropRow(o.m, o.w, svWho(o.m.baby, bkBabyOf(recs.get('settings'))), `<button class="btn sm pri" data-a="svget" data-v="${esc(o.m.key)}" aria-label="${esc(tr('Recuperar') + ': ' + bkWhen(o.m.at))}">${tr('Recuperar')}</button>`, svN(o.m.n) + (o.x ? ' · ' + tx('recupera {a}', { a: o.x }) : ''))).join('')}</ul>${own[0].n > 1 ? `<small class="mute" id="sv-many" style="display:block" data-t>${tx('Junta o mais recente de {a} cópias.', { a: own[0].n })}</small>` : ''}` : ''}
    ${others.length ? `<h4 class="apart">${tr('Outros bebés')}</h4><ul class="list">${others.map(m => svPropRow(m, (p.lost.find(x => x.w && x.pre === m.pre && x.baby.id === m.baby.id) || {}).w, m.baby, `<button class="btn sm pri" data-a="svnew" data-v="${esc(m.key)}" aria-label="${esc(tr('Recuperar') + ': ' + bkWhen(m.at))}">${tr('Recuperar')}</button>`, svN(m.n))).join('')}</ul>` : ''}
    <div class="row" style="margin-top:.8rem;flex-wrap:wrap"><button class="btn" data-a="svopen">${tr('Procurar noutras cópias')}</button><button class="btn" data-a="svskip">${tr('Continuar sem recuperar')}</button></div>
    <small class="mute" style="display:block;margin-top:.7rem">${tr('As cópias não se apagam: ficam em Mais, Recuperar dados.')}</small>`);
}
// After records came in: what was missing is looked for again (another copy may have more). The warning about what cannot
// be read only goes when something of those months came in: a file of something else says nothing about them.
function svAfter(id, list) {
  if (!svOn()) return; if (id && /^[0-9a-f]{16}$/.test(id) && !SV.last) LS.set('svId', id);
  const bad = LS.get('svBad', null), B = new Set([...(bad ? svArr(bad.b) : []), ...SV.miss]), hit = !B.size || svArr(list).some(r0 => { const r = r0 && typeof r0 === 'object' ? clean({ ...r0 }) : null; return r && r.u > 0 && B.has(bucketOf(r)); });
  jrApply(true).catch(() => 0);
  SV.pend = null; if (hit) { if (bad) LS.set('svBad', null); for (const b of SV.miss) persist(b); SV.miss = []; } renderBkWarn(); return svCheck().catch(() => { });
}
// a baby removed from this phone: its last state stays 30 days in "Recuperar dados", marked as removed
// Gives { ok } only when the copy is written and read back. raw: what it was made of, so that what another window with this
// baby open wrote after it gets a copy of its own when the baby is erased (svGoneLast).
const svGoneRaw = pre => { try { return Object.keys(localStorage).filter(k => k.startsWith(pre + 'b:') || k === pre + 'rem').sort().map(k => localStorage.getItem(k)); } catch (e) { return []; } };
const svGoneRecs = raw => raw.flatMap(s => { let a = null; try { a = JSON.parse(s); } catch (e) { } return (Array.isArray(a) ? a : svRescue(s || '')).filter(r => r && typeof r === 'object'); });
async function svGone(pre) {
  const viewer = (() => { try { return JSON.parse(localStorage.getItem(pre + 'viewer')) === true; } catch (e) { return false; } })(); if (viewer) return { ok: true };
  const id = svLs(pre, 'svId'), raw = svGoneRaw(pre), r = await svCopy('removido', svGoneRecs(raw), { pre, gone: true }); return !r.ok && r.err !== 'empty' ? r : { ok: true, key: r.key, id, raw: raw.join('\n') };
}
// called right before the baby is erased, in the same step: the text of this copy is taken at once
function svGoneLast(pre, g) { const raw = svGoneRaw(pre); if (g.raw == null || raw.join('\n') === g.raw) return; const l = svGoneRecs(raw); return svCopy('removido', l, { pre, gone: true }).then(r => { if (r.ok) g.key = r.key; }); }
// The other copies of that baby stay the same 30 days, marked as removed; only those with nothing more than the last one go.
const svGoneEnd = (pre, key, id) => svQueue(async () => {
  const all = (await svMetas()).filter(m => m.pre === pre), k = all.find(m => m.key === key), last = k && await svRead(k), now = Date.now(), out = [], mark = [], b = k ? k.baby : { id }, same = m => svSameBaby(m.baby, b); // (another baby that was in this place before is not the one removed)
  for (const m of all) { if (m === k || !same(m) || m.gone && now - m.gone > 60e3) continue; const l = m.why === 'estragado' ? null : await svRead(m); if (l && last && m.baby.id === k.baby.id && svCovers(last, l)) out.push(m.key); else if (!m.gone) mark.push({ ...m, gone: now }); }
  if (mark.length) await svTx('readwrite', s => { for (const m of mark) s.put(m); }); if (out.length) await svDrop(out);
}).catch(() => { });
const svWipe = pre => (jrWipe(pre), svQueue(async () => svDrop((await svMetas()).filter(m => m.pre === pre).map(m => m.key))).catch(() => { }));
// what is really written on the phone, read again from it
const svDisk = () => bList().flatMap(b => LS.get(bKey(b), [])).filter(svLive);
const svDel = () => [...recs.values()].filter(r => r.x && r.id !== 'settings' && (r.u || 0) > Date.now() - SV_TRASH && !(r.vt && r.vt['!'])).sort((a, b) => b.u - a.u);
async function svSheet() {
  let l = [], err = false; try { l = await svMetas(); } catch (e) { err = true; }
  const ids = profIds(), here = m => m.pre === LS.pre && !m.gone && !svAlien(m), /* (one that may be of another baby is asked about before anything goes in: bkOther) */ mine = l.filter(here), rest = l.filter(m => !here(m) && (m.gone || !ids.includes(m.pre.slice(LS_BASE.length, -1)) || m.pre === LS.pre)), folder = bkFolderOk(), nd = svDel().length;
  openSheet(`<h3>${tr('Recuperar dados')}<button class="btn sm" data-a="svback">${tr('Fechar')}</button></h3>
    <p class="mute">${tr('Recuperar junta o que falta, sem duplicar e sem mexer no que está mais recente. Nada é apagado.')}</p>
    ${SV.full || SV.fail ? `<div class="alert amber" data-t><b>${tr(SV.full ? 'Não há espaço para as cópias internas. Liberta espaço no telemóvel.' : SV_FAIL)}</b></div>` : ''}
    <button class="btn wide" data-a="svtrash">${tr('Apagados recentemente')} (${nd})</button>
    <h4 class="apart">${tr('Cópias neste telemóvel')}</h4>
    ${err ? `<div class="alert amber" data-t>${tr('Este telemóvel não deixa guardar cópias internas.')}</div>` : mine.length ? `<ul class="list" id="sv-list">${mine.map(m => svRow(m, `<button class="btn sm" data-a="svget" data-v="${esc(m.key)}" aria-label="${esc(tr('Recuperar') + ': ' + bkWhen(m.at))}">${tr('Recuperar')}</button>`)).join('')}</ul>` : `<p class="mute">${tr('Ainda não há cópias internas.')}</p>`}
    <small class="mute" style="display:block;margin-top:.4rem">${tr('A app faz uma por dia, uma antes de cada atualização e uma antes de importar ou repor. Ficam só neste telemóvel: desinstalar a app ou limpar os dados dela apaga-as.')}</small>
    ${rest.length ? `<h4 class="apart">${tr('Outros bebés')}</h4><ul class="list" id="sv-rest">${rest.map(m => svRow(m, `<button class="btn sm" data-a="svnew" data-v="${esc(m.key)}" aria-label="${esc(tr('Abrir como outro bebé') + ': ' + bkWhen(m.at))}">${tr('Abrir como outro bebé')}</button>${m.gone ? `<button class="btn sm" style="color:var(--red)" data-a="svnow" data-v="${esc(m.key)}">${tr('Apagar já')}</button>` : ''}`)).join('')}</ul>` : ''}
    <h4 class="apart">${tr('Pasta das cópias ou ficheiro')}</h4>
    <p class="mute">${tr('Serve qualquer cópia cifrada da app ou um ficheiro JSON exportado, também de versões antigas.')}</p>
    <div class="row" style="flex-wrap:wrap">${folder ? `<button class="btn" data-a="svfolder">${tr('Procurar na pasta')}</button>` : ''}<label class="btn" style="position:relative;overflow:hidden">${tr('Escolher ficheiro')}<input type="file" id="sv-file" accept=".json,application/json" style="position:absolute;inset:0;opacity:0"></label></div>
    <div id="bk-out" style="margin-top:.8rem"></div>`);
}
const svDelBtn = () => `<div class="alert info" id="sv-del" data-t><b>${tx(bkDead.length === 1 ? '{a} registo desta cópia foi apagado depois.' : '{a} registos desta cópia foram apagados depois.', { a: bkDead.length })}</b>${tr('Continuam apagados. Se os repuseres e este telemóvel estiver numa família, voltam também nos outros.')}</div><div class="row" style="margin-top:.6rem;flex-wrap:wrap"><button class="btn" data-a="svback">${tr('Deixar apagados')}</button><button class="btn" data-a="svundel">${tr('Repor os apagados')}</button></div>`;
// a record that was deleted comes back as a new change of this phone
function svRevive(ids) { let n = 0; for (const id of ids) { const r = recs.get(id); if (!r || !r.x) continue; const { x, ...o } = r; if (o.vt) o.vt = { ...o.vt }; put(o, true); n++; } render(true); return n; }
function svTrash(n = 300) {
  const l = svDel(); n = +n || 300;
  openSheet(`<h3>${tr('Apagados recentemente')}${DEMO ? `<button class="btn sm" data-a="close">${tr('Fechar')}</button>` : `<button class="btn sm" data-a="svopen">${tr('Voltar')}</button>`}</h3><p class="mute">${tr('O que foi apagado nos últimos 30 dias. Esta lista é só deste telemóvel.')}</p>
    ${l.length ? `<ul class="list" id="sv-trash">${l.slice(0, n).map(r => { const [a, b] = describe(r); return `<li><div class="b" data-t><div class="t">${esc(a)}</div><div class="s">${r.ts ? esc(bkWhen(r.ts)) : ''}${b ? ' · ' + esc(b) : ''}</div><div class="s">${esc(tx('Apagado em {a}', { a: bkWhen(r.u) }))}</div></div><button class="btn sm" data-a="svone" data-v="${esc(r.id)}" aria-label="${esc(tr('Repor') + ': ' + a + ', ' + bkWhen(r.ts || r.u))}">${tr('Repor')}</button></li>`; }).join('')}</ul>${l.length > n ? `<button class="btn wide" style="margin-top:.6rem" data-a="svtrash" data-v="${n + 300}">${tx('Mostrar mais {a}', { a: Math.min(300, l.length - n) })}</button>` : ''}` : `<div class="empty">${tr('Nada foi apagado nos últimos 30 dias.')}</div>`}`);
}
// puts records in as another baby of this phone, in its own place: never mixed with the one that is open
function svPut(arr, baby) {
  if (stuck()) return; const own = baby && /^[0-9a-f]{16}$/.test(baby.id) ? baby.id : '';
  if (own && (own === LS.get('bkBaby', '') && bkHasData() || bkBabyIds().includes(own))) return toast('Esse bebé já está neste telemóvel. Abre-o e recupera aí.');
  const sv = baby && /^[0-9a-f]{16}$/.test(baby.sv) ? baby.sv : ''; if (sv && profIds().some(p => svLs(LS_BASE + p + ':', 'svId') === sv)) return toast('Esse bebé já está neste telemóvel. Abre-o e recupera aí.');
  const id = profFree(); if (!id) return toast(profIds().length >= 6 ? 'Este telemóvel já tem 6 bebés' : 'Reinicia a app e tenta outra vez'); const pre = LS_BASE + id + ':', by = new Map();
  for (const r0 of remUnpack(arr)) { const r = clean(JSON.parse(JSON.stringify(r0 || null))); if (r) { const b = bucketOf(r), m = by.get(b) || new Map(); if (!m.has(r.id) || (m.get(r.id).u || 0) < (r.u || 0)) m.set(r.id, r); by.set(b, m); } }
  if (!by.size) return toast('Esta cópia não tem registos');
  if (typeof profStart !== 'function') return toast('Reinicia a app e tenta outra vez'); // (half an update)
  profStart(pre, sv); try {
    for (const [b, m] of by) localStorage.setItem(pre + bKey(b), JSON.stringify([...m.values()].sort((a, c) => a.id < c.id ? -1 : 1)));
    for (const k of ['country', 'theme', 'size', 'ver', 'me']) { const v = localStorage.getItem(LS_PRE + k); if (v != null) localStorage.setItem(pre + k, v); }
    if (own) localStorage.setItem(pre + 'bkBaby', JSON.stringify(own)); localStorage.setItem(pre + 'buckets', JSON.stringify([...by.keys()].filter(b => b !== 'rem')));
  } catch (e) { profWipe(id); return openSheet(`<h3>${tr('Recuperar dados')}<button class="btn sm" data-a="svback">${tr('Fechar')}</button></h3>${bkFullHtml()}`); }
  jrMark(pre); profSave([...profIds(), id]); jrWipe(pre, 1, sv).then(() => profGo(id));
}
async function svFind(key) { const m = (await svMetas()).find(x => x.key === key), l = m && await svRead(m); if (!l) toast('Esta cópia não se consegue ler'); return l ? { m, l } : null; }
// a copy goes in like any other (bkTry asks when it may be of another baby)
async function svIn(body) { if (!$('#bk-out')) await svSheet(); bkPend = body; const o = body.own ? null : bkOther(body); if (o) return bkOut(bkOtherHtml(o, 'bk')); await bkTry(null, null, 'own'); }
// any file: an encrypted copy, an exported list, or one of these cut short
async function svFromText(text) {
  text = text.replace(/^\ufeff/, ''); let j = null; try { j = JSON.parse(text); } catch (e) { }
  if (bkParse(text)) return bkFromText(text);
  let l = Array.isArray(j) ? j : j && Array.isArray(j.recs) ? j.recs : j ? null : svRescue(text); const cut = !j, all = l ? l.length : 0; if (l) l = l.filter(r => r && typeof r === 'object' && clean({ ...r }));
  if (!l || !l.length) return bkOut(`<div class="alert amber" id="bk-msg" data-t><b>${tr('Este ficheiro não é uma cópia da app ou está danificado.')}</b>${tr('Nada foi mudado.')}</div>`);
  if (cut) toast('O ficheiro está danificado: entra o que se consegue ler'); else if (l.length < all) toast(tx(all - l.length === 1 ? '{a} registo deste ficheiro não se consegue ler e fica de fora' : '{a} registos deste ficheiro não se conseguem ler e ficam de fora', { a: all - l.length })); return svIn({ recs: l, baby: j && j.baby });
}
// first use, or the app installed again: where the records are, and what keeps them outside the app
function svFirst() {
  const f = bkFolderOk(); if (DEMO || bkState().mode) return;
  openSheet(`<h3>${tr('Guarda os registos também fora da app')}</h3><p>${tr(f ? 'Os registos ficam só neste telemóvel. Se desinstalares a app ou perderes o telemóvel, perdem-se todos, a não ser que haja cópias numa pasta tua.' : 'Os registos ficam só neste browser. Se limpares os dados do browser ou perderes o telemóvel, perdem-se todos, a não ser que tenhas descarregado cópias.')}</p>
    <p>${tr('As cópias são cifradas com uma palavra-passe que escolhes. A palavra-passe não se recupera: sem ela, as cópias não se abrem.')}</p>
    <button class="btn pri wide" data-a="bkopen">${tr(f ? 'Escolher a pasta das cópias' : 'Ligar as cópias cifradas')}</button><button class="btn wide" style="margin-top:.6rem" data-a="svopen">${tr('Já tenho cópias: recuperar')}</button><button class="btn wide" style="margin-top:.6rem" data-a="close">${tr('Agora não')}</button>
    <small class="mute" style="display:block;margin-top:.7rem">${tr('Podes fazê-lo mais tarde em Mais, Dados e privacidade.')}</small>`);
}
// leaving the old GitHub sync without going to a family: the last things there come in first, and the records are counted
const svCount = () => [...recs.values()].filter(svLive).length;
function svStay(miss) {
  openSheet(`<h3>${tr('Ficar só neste telemóvel')}<button class="btn sm" data-a="close">${tr('Fechar')}</button></h3><p data-t>${tx('Há {a} registos neste telemóvel. Ficam todos.', { a: svCount() })}</p>${miss ? `<div class="alert amber" id="gh-miss" data-t><b>${tr('Não foi possível ir buscar o que há de novo ao GitHub.')}</b>${tr('Se outro telemóvel registou alguma coisa entretanto, essa parte não fica neste.')}</div>` : ''}<p class="mute">${tr('Os registos deixam de ir para o GitHub e os outros telemóveis deixam de receber os deste. O que já está no repositório continua lá, sem cifra, até o apagares no GitHub.')}</p><button class="btn pri wide" data-a="ghstayok"${miss ? ' data-v="1"' : ''}>${tr(miss ? 'Ficar mesmo assim' : 'Ficar só neste telemóvel')}</button>`);
}
const SV_ACTIONS = {
  ghstay() { if (syncCfg && !syncCfg.cloud) svStay(false); },
  async ghstayok(d) {
    if (!syncCfg || syncCfg.cloud) return; const at = $('#sheet [data-a="ghstayok"]');
    // only reads: after this is confirmed nothing else goes to the repository, not even what was still to be sent
    if (!d || !d.v) {
      clearTimeout(syncT); for (let i = 0; i < 120 && syncSt.busy; i++) await new Promise(k => setTimeout(k, 500)); clearTimeout(syncT); if (!syncCfg || syncCfg.cloud || $('#sheet [data-a="ghstayok"]') !== at) return;
      let bad = !navigator.onLine || syncSt.busy; if (!bad) { syncSt.busy = true; syncSt.run = null; try { await ghPullAll(); } catch (e) { bad = true; } syncSt.busy = false; }
      if (!syncCfg || syncCfg.cloud || $('#sheet [data-a="ghstayok"]') !== at) return; if (bad) return svStay(true);
    }
    await svCopy('importar'); const n = svCount(); A.unsync(); const m = svDisk().length;
    openSheet(`<h3>${tr('Ficar só neste telemóvel')}<button class="btn sm" data-a="close">${tr('Fechar')}</button></h3><div class="alert info" id="gh-stay" data-t><b>${tr('Desligado do GitHub.')}</b>${tx('Registos antes: {a}. Registos depois: {b}.', { a: n, b: m })}</div>`);
  },
  svoffer() { svOffer(); }, svback() { svBack(); }, svtrash(d) { svTrash(d && d.v); },
  async svopen() { await svSheet(); },
  svskip() { SV.pend = null; LS.set('svSkip', Date.now()); LS.set('svBad', null); for (const b of SV.miss) persist(b); SV.miss = []; svBack(); renderBkWarn(); svDaily(); },
  // From the proposal: all that the copies of this baby know. From the list: the records of that copy, each in its latest
  // version; what was deleted after it stays deleted and is asked about.
  async svget(d) {
    const f = await svFind(d.v); if (!f) return; const at = $('#sheet'), offer = !!$('#sv-msg', at), M = await svMetas(), isMine = svMine(M, f.m), mine = isMine(f.m), U = await svUnion(M.filter(m => m.pre === f.m.pre && !m.gone && m.why !== 'estragado' && (m.key === f.m.key || svSameBaby(m.baby, f.m.baby) || mine && isMine(m)) && !(offer && m.at <= svSkipAt())));
    let l; if (offer) l = [...U.by.values()].map(o => o.r); else if (!bkHasData()) { const has = new Set(f.l.map(r => r && r.id)); l = [...U.by.values()].map(o => o.r).filter(r => r.x || has.has(r.id)); } // (an empty phone: what was deleted after that copy comes in as deleted)
    else { if (mine) svTombs(U.by); l = svFor(f.m, f.l).map(r => { const o = r && U.by.get(r.id); return o && !o.r.x ? o.r : r; }); }
    await svIn(svBody(l, f.m.baby, mine));
  },
  // (with all that the other copies of that baby know: once it is open again, they are not its own any more)
  // (those with its mark that have nothing in common with it are of a baby that was given the mark by mistake, T-105q: they stay in the list)
  async svnew(d) {
    const f = await svFind(d.v); if (!f) return; const id = f.m.baby.id; if (!id) return svPut(f.l, { ...f.m.baby, id: f.m.baby.bk, sv: id });
    const left = [], got = [f.m], in_ = new Set(svReal(f.l)), out = new Set(); for (const m of (await svMetas()).filter(m => m.key !== f.m.key && (m.pre === f.m.pre || m.gone) && m.baby.id === id && m.why !== 'estragado')) left.push({ m, ids: svReal(await svRead(m)) });
    for (let go = true; go;) { go = false; for (const x of [...left]) if (!x.ids.length || !in_.size || x.ids.some(i => in_.has(i)) || svSameBaby(x.m.baby, { ...f.m.baby, id: '' })) { x.ids.forEach(i => in_.add(i)); got.push(x.m); left.splice(left.indexOf(x), 1); go = true; } }
    for (const x of left) x.ids.forEach(i => out.add(i)); svPut([...(await svUnion(got)).by.values()].map(o => o.r).concat(await jrOf(id, in_, out)), { ...f.m.baby, id: f.m.baby.bk, sv: id });
  },
  famask2() { famAskSheet(); },
  famyes() { LS.set('famOk', syncCfg ? syncCfg.fam : ''); LS.set('famAsk', null); document.body.classList.remove('open'); render(true); syncNow(true); },
  famno() { LS.set('famAsk', null); document.body.classList.remove('open'); A.unsync(); },
  async svnow(d) { await svDrop([d.v]); toast('Apagado'); await svSheet(); },
  svone(d) { svRevive([d.v]); toast('Reposto'); svTrash(); },
  svundel() { const n = svRevive(bkDead); bkDead = []; const o = $('#bk-out'), h = `<div class="alert info" id="bk-msg"><b>${bkDone(n)}</b></div>`; if (o) bkOut(h); else { document.body.classList.remove('open'); toast(bkDone(n)); } },
  async svfolder() {
    let l; try { l = (await bkFolder('list')).files || []; } catch (e) { try { await bkFolder('pick'); l = (await bkFolder('list')).files || []; } catch (e2) { return toast(bkErr(e2) === 'cancelled' ? 'Nenhuma pasta escolhida' : 'Sem acesso a essa pasta'); } }
    l = l.filter(f => /^bebe-copia-(b[2-9]-)?\d{4}-\d\d-\d\d-\d{4}\.json$/.test(f.name)).sort((a, b) => a.name.slice(-20) < b.name.slice(-20) ? 1 : -1);
    if (!l.length) return bkOut(`<p class="mute" id="bk-msg">${tr('Ainda não há cópias nesta pasta.')}</p><button class="btn" data-a="svpick">${tr('Escolher outra pasta')}</button>`);
    const rows = []; for (const f of l.slice(0, 40)) { let h = null; try { h = bkParse((await bkFolder('read', { name: f.name })).data); } catch (e) { } const b = (/-b([2-9])-/.exec(f.name) || [])[1]; rows.push(`<li><div class="b" data-t><div class="t">${esc(h && h.made ? bkWhen(h.made) : f.name)}</div><div class="s">${h ? esc(tx('Bebé {a}', { a: b || 1 })) + ' · ' + esc(h.n != null ? svN(h.n) : '?') : esc(tr('O ficheiro está danificado.'))}</div></div>${h ? `<button class="btn sm" data-a="bkread" data-v="${esc(f.name)}">${tr('Recuperar')}</button>` : ''}</li>`); }
    bkOut(`<ul class="list" id="sv-files">${rows.join('')}</ul><button class="btn sm" data-a="svpick">${tr('Escolher outra pasta')}</button>`);
  },
  async svpick() { try { await bkFolder('pick'); } catch (e) { return toast(bkErr(e) === 'cancelled' ? 'Nenhuma pasta escolhida' : 'Sem acesso a essa pasta'); } await SV_ACTIONS.svfolder(); },
  bkasnew() { const b = bkPend; if (b) svPut(b.recs, b.baby || svBabyOf(b.recs, '\u0000')); },
  impasnew() { const a = impPend; if (a) svPut(a, svBabyOf(a, '\u0000')); }
};
document.addEventListener('change', async e => { if (e.target && e.target.id === 'sv-file' && e.target.files[0]) { const f = e.target.files[0]; if (f.size > 64 * 1024 * 1024) return bkOut(`<div class="alert amber" id="bk-msg" data-t><b>${tr('Este ficheiro não é uma cópia da app ou está danificado.')}</b></div>`); await svFromText(await f.text()); if (e.target) e.target.value = ''; } });
once(SV_ACTIONS); Object.assign(EXTRA_ACTIONS, SV_ACTIONS);
// ---------- the last changes, written at once ----------
// The browser keeps localStorage in memory and takes it to the disk seconds or minutes later: with the battery gone, or the
// app killed right after a record, the record was gone too, without a word. IndexedDB is written at once, so every change
// also goes there (jrPut), and comes back in when the app opens without it (jrApply).
// How it knows what was lost: each opening of the app (boot) numbers its changes, and the last number that went into the
// records is kept with them (jrs). A change the records say they have never comes in; one they do not have stays here until
// it does. What comes in is a change of this boot from then on: if the phone dies again, it is still here.
// j: the mark of the baby (jrId). A place without records of its own that has no mark was filled by an older version of
// the app: nothing here is its. A place with nothing at all lost everything, or is new. o: the place as an older version
// left it, for the first opening after the update. The list of babies goes through here as well.
const JR_KEEP = 6 * 3600e3, JR_PRE = LS_BASE + 'p:', JR = { db: null, q: new Map(), opening: null, boot: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), n: 0 };
{ // the place as the disk has it, before anything of this opening is written
  const pre = LS_BASE + PROFILE + ':'; let k = []; try { k = Object.keys(localStorage).filter(x => x.startsWith(pre)).sort(); } catch (e) { }
  JR.empty = !k.length || k.includes(pre + 'jrV'); JR.fresh = !JR.empty && !k.includes(pre + 'jrId'); JR.o = JR.fresh ? svHash(k.map(x => x + localStorage.getItem(x)).join('')) : '';
}
function jrDb() {
  if (JR.db) return Promise.resolve(JR.db); if (JR.opening) return JR.opening;
  return JR.opening = new Promise((ok, no) => { if (DEMO || !window.indexedDB) return no(new Error('no-idb')); const T = setTimeout(() => no(new Error('timeout')), SV_WAIT), q = indexedDB.open('bebe-agora-' + LS_BASE); q.onupgradeneeded = () => q.result.createObjectStore('r', { keyPath: 'key' }); q.onerror = () => { clearTimeout(T); no(q.error); }; q.onsuccess = () => { clearTimeout(T); const d = JR.db = q.result; d.onversionchange = () => { d.close(); JR.db = null; }; d.onclose = () => { JR.db = null; }; ok(d); }; }).finally(() => { JR.opening = null; });
}
const jrId = () => { let v = LS.get('jrId', ''); if (!v) { v = newId(); if (JR.empty) LS.set('jrV', 1, true); LS.set('jrN', 1, true); LS.set('jrId', v, true); } return v; };
const jrMark = pre => { try { localStorage.setItem(pre + 'jrId', JSON.stringify(newId())); } catch (e) { } }; // a new baby: its mark is there from the start
const jrTx = (d, mode, fn) => new Promise((ok, no) => { let t; try { t = d.transaction('r', mode, { durability: 'strict' }); } catch (e) { JR.db = null; return no(e); } let out; t.oncomplete = () => ok(out && 'result' in out ? out.result : undefined); t.onerror = t.onabort = () => no(t.error || new Error('abort')); out = fn(t.objectStore('r')); });
const jrSend = d => { if (!JR.q.size) return Promise.resolve(); const l = [...JR.q.values()]; JR.q.clear(); return jrTx(d, 'readwrite', s => { for (const e of l) s.put(e); if (s.transaction.commit) s.transaction.commit(); /* asked for now, without waiting for the page to be free */ }).catch(() => { }); };
const jrMap = pre => { try { const m = JSON.parse(localStorage.getItem(pre + 'jrs')); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; } catch (e) { return {}; } };
const jrSet = (pre, m) => { if (!LS.off) try { localStorage.setItem(pre + 'jrs', JSON.stringify(m)); } catch (e) { } };
const jrHas = (e, m) => +m[e.boot] >= e.n; // the records on the disk have this change
// (with the store open, which it is from the start, the write is asked for before this returns)
function jrAdd(pre, id, v, saved) { const n = ++JR.n; if (saved) jrSet(pre, { ...jrMap(pre), [JR.boot]: n }); JR.q.set(pre + id, { key: pre + id, pre, boot: JR.boot, n, at: Date.now(), ...v }); if (JR.db) jrSend(JR.db); else jrDb().then(jrSend).catch(() => { JR.q.clear(); }); }
// saved: this change and everything before it is written in the records (nothing waits for room)
function jrPut(r, saved) { if (svOn() && !svWinOld()) jrAdd(LS.pre, r.id, { j: jrId(), sv: LS.get('svId', ''), ...(JR.fresh && JR.o ? { o: JR.o } : {}), r: JSON.stringify(r) }, saved); }
const jrBabies = (l, saved) => { if (svOn()) jrAdd(JR_PRE, 'list', { l }, saved); };
const jrAll = async () => (await Promise.race([jrDb().then(d => jrTx(d, 'readonly', s => s.getAll())), new Promise((k, no) => setTimeout(() => no(new Error('timeout')), SV_WAIT))])) || [];
const jrDrop = f => jrDb().then(d => jrTx(d, 'readwrite', s => { const c = s.openCursor(); c.onsuccess = () => { const k = c.result; if (!k) return; if (f(k.value)) k.delete(); k.continue(); }; })).catch(() => { });
// (sv: what is of that baby stays)
const jrWipe = (pre, hurry, sv) => { const gone = e => e.pre === pre && !(sv && e.sv === sv); for (const [k, e] of [...JR.q]) if (gone(e)) JR.q.delete(k); const p = jrDrop(gone); return hurry ? Promise.race([p, new Promise(k => setTimeout(k, 1000))]) : p; };
// the last changes of the baby a copy is of (sv: its mark), for when it is opened from that copy: made after it, only here
// in_, out: the records of its copies, and those of the copies of another baby with the same mark by mistake (j says whose each change is)
const jrOf = async (sv, in_, out) => { if (!/^[0-9a-f]{16}$/.test(sv)) return []; try { const l = (await jrAll()).filter(e => e.sv === sv && typeof e.r === 'string').map(e => ({ j: e.j, r: JSON.parse(e.r) })).filter(e => e.r && e.r.id !== 'settings'), has = (j, S) => !!S && l.some(e => e.j === j && S.has(e.r.id)); return l.filter(e => !has(e.j, out) || has(e.j, in_)).map(e => e.r); } catch (e) { return []; } };
async function jrApply(after) { // after: the person has just recovered this baby from a copy
  if (!svOn()) return 0; const all = (await jrAll()).filter(e => e.boot !== JR.boot && typeof e.boot === 'string'); if (!svOn()) return 0; if (!after) await jrLost(all);
  let l = all.filter(e => e.pre === LS.pre && typeof e.r === 'string' && (after || !jrHas(e, jrMap(LS.pre)))); const cur = LS.get('jrId', ''), sv = LS.get('svId', '');
  if (after) l = l.filter(e => sv && e.sv === sv && e.key !== LS.pre + 'settings'); // (the profile is the recovery's to decide: this one may be older than the family's)
  else if (SV.bad.length || SV.miss.length || SV.rej) return 0; // records damaged or missing are another matter: svCheck proposes, the person decides
  else if (JR.empty) { // everything was lost, or nothing was ever here: only if there is no copy at all to propose
    if (l.length && ((await svMetas()).some(m => m.pre === LS.pre) || await bkKeyGet())) l = l.filter(e => e.j === cur); /* what was written here since is this baby's; the rest waits for the person to choose (svAfter) */
    else { const last = l.sort((a, b) => b.at - a.at)[0]; l = l.filter(e => e.j === last.j); if (last && last.sv && !sv) LS.set('svId', last.sv); }
  } else l = l.filter(e => e.j === cur || JR.fresh && JR.o && e.o === JR.o);
  l = l.filter(e => e.key !== LS.pre + 'settings' || e.at > LS.get('svFam', 0)); // (joining a family: its profile wins over the one that was here)
  const by = new Map(), in_ = []; for (const e of l) { let r = null; try { r = clean(JSON.parse(e.r)); } catch (x) { } if (!r || (recs.get(r.id) || {}).u >= r.u) continue; const b = bucketOf(r); by.set(b, [...(by.get(b) || []), r]); in_.push(r.id); }
  for (const [b, a] of by) if (diskIn(b, JSON.stringify(a))) { persist(b); touch(b); }
  for (const id of in_) if (recs.has(id)) jrPut(recs.get(id), !unsaved.size);
  if (JR.empty && !after) try { localStorage.removeItem(LS.pre + 'jrV'); } catch (e) { }
  if (in_.length) { cache = {}; scheduleNativeSoon(); render(); } return in_.length;
}
// a baby made right before the phone died: its records are here and the list of babies does not have it
async function jrLost(all) { // (with everything lost and copies of it here, it is svCheck that proposes it)
  const e = all.find(x => x.pre === JR_PRE && Array.isArray(x.l)); if (!e || jrHas(e, jrMap(JR_PRE))) return; const cp = JR.empty ? await svMetas() : [], now = profIds(), more = e.l.filter(x => /^[2-9]$/.test(x) && !now.includes(x) && all.some(y => y.pre === LS_BASE + x + ':') && !cp.some(m => m.pre === LS_BASE + x + ':'));
  if (more.length && now.length + more.length <= 6) { profSave([...now, ...more]); render(); }
}
// what the records have goes after some hours; what they do not have waits for its baby to be opened (no more than 30 days)
const jrOld = async () => { try { const l = await jrAll(), m = new Map(), map = p => m.get(p) || (m.set(p, jrMap(p)), m.get(p)), old = e => { const t = Math.abs(Date.now() - e.at); return t > SV_TRASH || t > JR_KEEP && jrHas(e, map(e.pre)); }; await jrDrop(old); if (svOn()) for (const p of [LS.pre, JR_PRE]) { const on = new Set(l.filter(e => e.pre === p && !old(e)).map(e => e.boot)), a = jrMap(p), k = Object.keys(a).filter(b => b === JR.boot || on.has(b)); if (k.length < Object.keys(a).length) jrSet(p, Object.fromEntries(k.map(b => [b, a[b]]))); } } catch (e) { } };

document.addEventListener('DOMContentLoaded', () => { if (svOn()) jrId(); SV.ready = jrApply().catch(() => 0).then(n => { JR.got = n; jrOld(); return svCheck(); }).catch(() => { SV.noidb = true; }).then(() => { SV.looked = true; if (SV.famWait) syncNow(); }); });
setInterval(() => { svDaily().catch(() => { }); jrOld(); }, 10 * 60e3);
document.addEventListener('visibilitychange', () => { svDaily(document.hidden).catch(() => { }); });
