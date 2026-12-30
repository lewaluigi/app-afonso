'use strict';
/* Encrypted backup copies (version 99), without a Google account.
   - The person chooses a passphrase (8 characters or more). A key is derived from it (PBKDF2-SHA256, 250 000 rounds,
     random salt) and kept in this phone's IndexedDB as a key that cannot be read back (non-extractable CryptoKey).
     The passphrase itself is never kept. Without it, a copy cannot be opened: not even by the app.
   - Each copy: every record, encrypted with AES-GCM (a new IV each time), in a JSON file "bebe-copia-AAAA-MM-DD-HHMM.json".
     A small check value encrypted with the same key tells a wrong passphrase from a damaged file.
   - Android app: the copies go to a folder the person chooses (Storage Access Framework, plugin BackupFolder), once a
     day and after every 20 records changed; the 7 newest are kept, older ones deleted.
   - Browser: the copy is a download; a discreet reminder at most once a week.
   - Restoring never duplicates: records are matched by id, and of two versions of the same record the newer is kept.
   - The date of the last copy is in Mais; after 7 days without one, a discreet warning in Hoje. */
const BK_PRE = 'bebe-copia-', BK_KEEP = 7, BK_EVERY = 20, BK_DAY = 24 * 3600e3, BK_IT = 250000, BK_MIN = 8;
const bkB64 = u => { let s = ''; const a = new Uint8Array(u); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
const bkU8 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const bkEnc = s => new TextEncoder().encode(s), bkDec = b => new TextDecoder().decode(b);
const BK_CHECK = 'bebe-copia-ok';
// each baby profile has its own file names in the folder ("bebe-copia-2026-…" for the first, "bebe-copia-b2-2026-…" for
// the second), so keeping 7 and the list to restore only ever touch this baby's copies
const BK_MINE = BK_PRE + (PROFILE && !DEMO ? 'b' + PROFILE + '-' : ''), BK_MINE_RE = new RegExp('^' + BK_MINE + '\\d{4}-\\d\\d-\\d\\d-\\d{4}\\.json$');
// the Android folder is one for the whole app (the plugin keeps one): the other profiles that use it
const bkOthers = () => { if (DEMO) return []; const out = []; for (const p of ['', '2', '3', '4', '5', '6', '7', '8', '9']) { if (p === PROFILE) continue; const k = LS_BASE + p + ':bk'; try { const v = JSON.parse(localStorage.getItem(k) || 'null'); if (v && v.mode === 'folder') out.push(k); } catch (e) { } } return out; };
// a new folder chosen in one profile is the folder of all of them
const bkOthersFolder = (name, pk) => { for (const k of bkOthers()) try { const v = JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify({ ...v, folder: name, pk, err: '', errAt: 0 })); } catch (e) { } };
// the folder of the Android app (plugin BackupFolder); null in a browser or in an APK without it
const bkFolderOk = () => { const c = window.Capacitor; return !!(c && typeof c.nativePromise === 'function' && Array.isArray(c.PluginHeaders) && c.PluginHeaders.some(p => p.name === 'BackupFolder')); };
const bkFolder = (m, o) => { const p = window.Capacitor.nativePromise('BackupFolder', m, o || {}); p.then(null, e => { if (!/cancel/i.test(String(e && e.message || e))) cxE(m === 'read' ? 'COP-006' : 'COP-001', e, { f: m }); }); return p; };
const bkErr = e => String(e && (e.message || e.code || e) || '');

// ---------- the key, kept in IndexedDB (one per baby profile) ----------
// bkKeyGet: the key; null when there is none; undefined when IndexedDB itself failed (not the same as a lost key)
const BK_DB = 'bebe-copia', BK_ST = 'k', bkId = () => LS_PRE + 'key';
function bkIdb() { return new Promise((ok, no) => { if (DEMO || !window.indexedDB) return no(new Error('no-idb')); const q = indexedDB.open(BK_DB, 1); q.onupgradeneeded = () => q.result.createObjectStore(BK_ST); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); }
async function bkKeyGet() { try { const db = await bkIdb(); return await new Promise(ok => { const q = db.transaction(BK_ST).objectStore(BK_ST).get(bkId()); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(undefined); }); } catch (e) { return undefined; } }
// the key of another profile (a baby removed from this phone): deleted with it
// A key that could not be deleted (the browser's storage failing) is tried again at each start; until then its number is
// not given to another baby. Returns true when the key is gone.
const bkDropGet = () => { try { const l = JSON.parse(localStorage.getItem(LS_BASE + 'p:kdrop')); return Array.isArray(l) ? l.filter(x => typeof x === 'string') : []; } catch (e) { return []; } };
const bkDropSet = l => { try { l.length ? localStorage.setItem(LS_BASE + 'p:kdrop', JSON.stringify([...new Set(l)])) : localStorage.removeItem(LS_BASE + 'p:kdrop'); } catch (e) { } };
async function bkKeyDrop(id) { bkDropSet([...bkDropGet(), id]); const k = await bkKeyDel(id); if (k) bkDropSet(bkDropGet().filter(x => x !== id)); return k; }
setTimeout(() => { if (!DEMO) for (const id of bkDropGet()) bkKeyDrop(id); }, 1500);
async function bkKeyDel(id) { try { const db = await bkIdb(); return await new Promise(ok => { const t = db.transaction(BK_ST, 'readwrite'); t.objectStore(BK_ST).delete(id); t.oncomplete = () => ok(true); t.onerror = t.onabort = () => ok(false); }); } catch (e) { return !window.indexedDB; } } // false: the key is still there
async function bkKeyPut(v) { if (v) bkDropSet(bkDropGet().filter(x => x !== bkId())); /* a new key: the old one's deletion no longer applies */ const db = await bkIdb(); await new Promise((ok, no) => { const t = db.transaction(BK_ST, 'readwrite'); v ? t.objectStore(BK_ST).put(v, bkId()) : t.objectStore(BK_ST).delete(bkId()); t.oncomplete = ok; t.onerror = () => no(t.error); }); }
async function bkDerive(pass, salt, it) {
  const base = await crypto.subtle.importKey('raw', bkEnc(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: it }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function bkSeal(key, text) { const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv: bkB64(iv), ct: bkB64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bkEnc(text))) }; }
async function bkOpen(key, box) { return bkDec(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bkU8(box.iv) }, key, bkU8(box.ct))); }

// ---------- making a copy ----------
// which baby a copy is of (version 102): a random id kept with this profile, plus the name and birth date at the time.
// A copy of one baby is never merged into another without a clear warning (bkOther).
const bkBabyId = () => { let v = LS.get('bkBaby', ''); if (!/^[0-9a-f]{16}$/.test(v)) { v = [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, '0')).join(''); LS.set('bkBaby', v); } return v; };
const bkBabyOf = st => ({ name: st && typeof st.name === 'string' ? st.name.trim().slice(0, 40) : '', dob: st && typeof st.dob === 'string' ? st.dob : '' });
const bkHasData = () => { const st = recs.get('settings') || {}, b = bkBabyOf(st); if (b.name || b.dob || st.bw || st.bl || st.sex) return true; if (Array.isArray(st.meds) && JSON.stringify(st.meds) !== JSON.stringify(DEF.meds)) return true; for (const r of recs.values()) if (r.id !== 'settings' && ((r.ts && !r.x) || r.u > 0)) return true; return false; };
const bkBabyIds = () => { const o = []; for (const p of ['', '2', '3', '4', '5', '6', '7', '8', '9']) if (p !== PROFILE) try { const v = JSON.parse(localStorage.getItem(LS_BASE + p + ':bkBaby') || '""'); if (v) o.push(v); } catch (e) { } return o; }; // the other babies of this phone
// in a family whose records have not all arrived yet: this profile only looks empty
const bkFamWait = () => !!(syncCfg && (syncCfg.cloud ? !LS.get('cfull', 0) : !Object.keys(LS.get('shas', {})).length));
// null when the copy is of this baby (or this profile is still empty); else what is known of the copy's baby
function bkOther(body) {
  const f = body.baby && typeof body.baby === 'object' ? { id: typeof body.baby.id === 'string' ? body.baby.id : '', ...bkBabyOf(body.baby) } : { id: '', ...bkBabyOf(body.recs.find(r => r && r.id === 'settings')) };
  // (the identity of the copy's baby is only taken once its records are in: see bkTry)
  if (!bkHasData()) return bkFamWait() ? { ...f, maybe: true, wait: true } : null;
  const mine = LS.get('bkBaby', '');
  if (f.id && (f.id === mine || LS.get('bkSame', []).includes(f.id))) return null;
  const c = bkBabyOf(recs.get('settings')), nm = x => x.toLowerCase().normalize('NFKC'), real = x => x && nm(x) !== nm(DEF.name);
  // the id of another baby of this phone is an answer: not the same
  if (f.id && bkBabyIds().includes(f.id)) return f;
  // without a known id: the same baby only when the name and the birth date are known on both sides and equal. What is
  // known agreeing, without being a proof (a date still to fill in, the name every baby starts with, a copy of another
  // phone: it may be a twin), is asked. Anything that differs is another baby.
  const sn = real(f.name) && real(c.name) ? nm(f.name) === nm(c.name) : null, sd = f.dob && c.dob ? f.dob === c.dob : null;
  // the same name written otherwise ("Bia" and "Bia Sousa", an accent), or the same name with a date put right later:
  // probably this baby, and only the person knows
  const wd = x => nm(x).normalize('NFD').replace(/\p{M}/gu, '').split(/[\s-]+/).filter(Boolean), W1 = wd(f.name), W2 = wd(c.name), like = sn === false && W1.length > 0 && W2.length > 0 && W1.slice(0, Math.min(W1.length, W2.length)).join() === W2.slice(0, Math.min(W1.length, W2.length)).join();
  if (like && sd !== false || sn === true && sd === false) return { ...f, maybe: true, near: true };
  if (sn === false || sd === false) return f;
  // the records say it themselves: their ids are random, so a file whose records are mostly already here is of this baby
  const ids = (Array.isArray(body.recs) ? body.recs : []).filter(r => r && typeof r.id === 'string' && r.id !== 'settings' && r.ts).map(r => r.id);
  // (unless they came in with "Repor mesmo assim": then they prove nothing)
  const mixed = new Set(LS.get('bkMixed', []));
  if (ids.length && !ids.some(i => mixed.has(i)) && ids.filter(i => recs.has(i)).length * 2 > ids.length) return null;
  if (!sn && !sd) return f;
  return sn && sd && !(f.id && mine) ? null : { ...f, maybe: true };
}
const babyWhen = x => /^\d{4}-\d\d-\d\d$/.test(x) ? x.slice(8) + '/' + x.slice(5, 7) + '/' + x.slice(0, 4) : x; // as in the rest of the app
const bkOtherHtml = (o, kind) => bkOtherBody(o, kind).replace(/<\/span>\./g, '.</span>'); // the full stop stays with the date
function bkOtherBody(o, kind) {
  const cur = bkBabyOf(recs.get('settings')), who = x => x.name || x.dob ? nameHtml(x.name || 'Bebé') + (x.dob ? ' <span class="nw">(' + esc(babyWhen(x.dob)) + ')</span>' : '') : '', imp = kind === 'imp';
  if (o.wait) return `<div class="alert amber" id="bk-msg" data-t><b>${tr('É o mesmo bebé?')}</b>${who(o) ? tx(imp ? 'O ficheiro é de {a}.' : 'A cópia é de {a}.', { a: who(o) }) + ' ' : ''}${tr('Este telemóvel está numa família e os registos dela ainda não chegaram todos. O que repuseres vai também para a família. Se não tens a certeza de que é o mesmo bebé, sincroniza primeiro.')} ${tr('Nada foi mudado.')}</div><div class="row" style="margin-top:.7rem;flex-wrap:wrap"><button class="btn" data-a="${kind}cancel">${tr('Não, cancelar')}</button><button class="btn pri" data-a="${kind}same">${tr('Sim, é o mesmo')}</button></div>`;
  if (o.maybe) return `<div class="alert amber" id="bk-msg" data-t><b>${tr('É o mesmo bebé?')}</b>${tx(imp ? 'O ficheiro é de {a}.' : 'A cópia é de {a}.', { a: who(o) })} ${tx('O bebé aberto neste telemóvel é {a}.', { a: who(cur) })} ${tr(o.near ? 'O nome ou a data de nascimento não estão iguais. Se é o mesmo bebé e corrigiste o perfil, junta tudo. Se é de outro bebé, não o faças.' : 'O que se sabe bate certo, mas não chega para ter a certeza: pode ser de um gémeo ou de outro bebé.')} ${tr('Nada foi mudado.')}</div><div class="row" style="margin-top:.7rem;flex-wrap:wrap"><button class="btn" data-a="${kind}cancel">${tr('Não, cancelar')}</button><button class="btn pri" data-a="${kind}same">${tr('Sim, é o mesmo')}</button></div>`;
  return `<div class="alert amber" id="bk-msg" data-t><b>${tr(imp ? 'Este ficheiro parece ser de outro bebé.' : 'Esta cópia parece ser de outro bebé.')}</b>${who(o) ? tx(imp ? 'O ficheiro é de {a}.' : 'A cópia é de {a}.', { a: who(o) }) : tr(imp ? 'O ficheiro não diz de que bebé é.' : 'A cópia não diz de que bebé é.')} ${tx('O bebé aberto neste telemóvel é {a}.', { a: who(cur) || nameHtml(S().name) })} ${tr('Nada foi mudado.')}</div><p class="mute" style="margin-top:.6rem">${tr(imp ? 'Se importares mesmo assim, os registos dos dois bebés ficam juntos e não se separam depois. O nome, a data de nascimento e os registos que este bebé já tem não mudam.' : 'Se repuseres mesmo assim, os registos dos dois bebés ficam juntos e não se separam depois. O nome, a data de nascimento e os registos que este bebé já tem não mudam.')}</p><div class="row" style="flex-wrap:wrap"><button class="btn" data-a="${imp ? 'impcancel' : 'bkcancel'}">${tr(imp ? 'Não importar' : 'Não repor')}</button>${profIds().length < 6 ? `<button class="btn pri" data-a="${imp ? 'impasnew' : 'bkasnew'}">${tr('Abrir como outro bebé')}</button>` : ''}<button class="btn" style="color:var(--red)" data-a="${imp ? 'impforce' : 'bkforce'}">${tr(imp ? 'Importar mesmo assim' : 'Repor mesmo assim')}</button></div>`;
}
// "Importar JSON" (a file exported without encryption) asks the same question before mixing two babies
let impPend = null, bkDead = []; // bkDead: records of the copy that were deleted later on this phone
function importRecs(arr, force, same) {
  if (!Array.isArray(arr)) throw new Error('not a list');
  const o = force === true ? null : bkOther({ recs: arr.filter(r => r && typeof r === 'object') });
  if (o) { impPend = arr; return openSheet(`<h3>${tr('Importar JSON')}<button class="btn sm" data-a="impcancel">${tr('Fechar')}</button></h3><div id="imp-out">${bkOtherHtml(o, 'imp')}</div>`); }
  const other = force === true && same !== true, fill = !other && !LS.get('bkBaby', ''); if (typeof msImport === 'function' && !msAfter && msImport(arr, other, fill, () => importRecs(arr, force, same))) return; // an impossible weight in the file: asked first (T-104p)
  if (bkHasData()) svCopy('importar'); // (the copy is taken now, before anything goes in)
  impPend = null; const m = bkMerge(arr.filter(r => r && typeof r === 'object'), other, fill); if (!m.full && typeof msApply === 'function') msApply(); render(true);
  if (m.full) toastOff(); if (m.full) return openSheet(`<h3>${tr('Importar JSON')}<button class="btn sm" data-a="close">${tr('Fechar')}</button></h3>${bkFullHtml()}`);
  svAfter('', arr); if (!m.left && !bkDead.length) toast(bkGot(m.add + m.upd));
  else openSheet(`<h3>${tr('Importar JSON')}<button class="btn sm" data-a="close">${tr('Fechar')}</button></h3><div class="alert info" id="bk-msg"><b>${bkGot(m.add + m.upd)}</b>${bkLeft(m)}</div>${bkDead.length ? svDelBtn() : ''}`);
}
const bkName = t => { const d = new Date(t); return BK_MINE + d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + '.json'; };
async function bkMake(k) {
  const made = Date.now(), all = remPack(paOut([...recs.values()]));
  const body = JSON.stringify({ made, ver: APP_VER, baby: { id: bkBabyId(), ...bkBabyOf(recs.get('settings')) }, recs: all });
  const file = { app: 'bebe-copia', v: 1, made, n: all.length, kdf: { alg: 'PBKDF2-SHA256', it: k.it, salt: k.salt }, chk: await bkSeal(k.key, BK_CHECK), data: await bkSeal(k.key, body) };
  return { name: bkName(made), text: JSON.stringify(file), made, n: all.length };
}
const bkState = () => LS.get('bk', {}) || {};
const bkSet = o => LS.set('bk', { ...bkState(), ...o });
// records changed since the last copy (each put() sets u)
const bkChanged = () => { const t = bkState().at || 0; let n = 0; for (const r of recs.values()) if ((r.u || 0) > t) n++; return n; };
let bkBusy = false;
// mode: 'folder' (Android) or 'download' (browser). why: 'auto' or 'now'
async function bkRun(why) {
  if (bkBusy || VIEWER() || typeof winOld === 'function' && winOld()) return { ok: false, err: 'busy' }; // (winOld: the key and the identity here are now of another baby)
  // the key kept in this browser is gone (site data cleared, another browser profile): said, not silent
  const k = await bkKeyGet(); if (!k) { if (k === null && bkState().mode) { cx('COP-002'); bkSet({ err: 'no-key', errAt: Date.now() }); } return { ok: false, err: k === null ? 'no-key' : 'no-idb' }; }
  bkBusy = true;
  try {
    const c = await bkMake(k), st = bkState();
    if (st.mode === 'folder') {
      if (!bkFolderOk()) return { ok: false, err: 'no-plugin' };
      try { await bkFolder('write', { name: c.name, data: c.text }); }
      catch (e) { bkSet({ err: bkErr(e).slice(0, 60), errAt: Date.now() }); return { ok: false, err: bkErr(e) }; }
      bkSet({ at: c.made, n: c.n, err: '', errAt: 0 }); cx('COP-101', { n: c.n, x: 'pasta · ' + (why === 'now' ? 'pedida' : 'automática') });
      try { // keep the 7 newest copies
        const l = (await bkFolder('list')).files || [], names = l.map(f => f.name).filter(n => BK_MINE_RE.test(n)).sort().reverse(), own = LS.get('bkOwn', null), seen = own && own.n && own.pk === st.pk ? own.n : {}, keep = {};
        seen[c.name] = k.salt; let kept = 0;
        for (const n of names) {
          if (!(n in seen)) { let s = ''; try { const f = bkParse((await bkFolder('read', { name: n })).data); s = f ? f.kdf.salt : ''; } catch (e) { continue; } seen[n] = s; }
          keep[n] = seen[n];
          if (seen[n] !== k.salt) continue; // never a file this key did not make
          if (n === c.name || kept < BK_KEEP) { kept++; continue; }
          await bkFolder('remove', { name: n }); delete keep[n];
        }
        LS.set('bkOwn', { pk: st.pk, n: keep });
      } catch (e) { }
    } else {
      download(c.name, c.text, 'application/json');
      bkSet({ at: c.made, n: c.n, err: '', errAt: 0, nag: Date.now() });
    }
    return { ok: true, name: c.name, n: c.n };
  } catch (e) { cxE('COP-003', e); bkSet({ err: 'fail', errAt: Date.now() }); return { ok: false, err: 'fail' }; } finally { bkBusy = false; }
}
// automatic copies (Android folder only): once a day, and after every 20 records changed
let bkKeyChecked = false;
async function bkAuto() {
  const st = bkState(); if (!st.mode || bkBusy) return;
  // in a browser there are no automatic copies, but the key gone (site data cleared) is said at once, not at the next copy
  if (st.mode !== 'folder') { if (!bkKeyChecked) { bkKeyChecked = true; if ((await bkKeyGet()) === null) { bkSet({ err: 'no-key', errAt: Date.now() }); renderBkWarn(); } } return; }
  const due = !st.at || Date.now() - st.at >= BK_DAY || bkChanged() >= BK_EVERY;
  if (!due || st.errAt && Date.now() - st.errAt < 15 * 60e3) return; // after a failure, wait 15 min before trying again
  const r = await bkRun('auto'); if (!r.ok && r.err !== 'busy') renderBkWarn();
}

// ---------- restoring ----------
// what a file holds, checked before anything is asked: null when it is not a copy of this app or is damaged
function bkParse(text) {
  let f; try { f = JSON.parse(text); } catch (e) { return null; }
  const s64 = x => typeof x === 'string' && x.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(x), box = b => b && s64(b.iv) && s64(b.ct);
  if (!f || f.app !== 'bebe-copia' || f.v !== 1 || !f.kdf || f.kdf.alg !== 'PBKDF2-SHA256' || !(f.kdf.it >= 1000 && f.kdf.it <= 5e6) || !s64(f.kdf.salt) || !box(f.chk) || !box(f.data)) return null;
  if (!Number.isInteger(f.n) || f.n < 0) f.n = null; if (!Number.isFinite(f.made)) f.made = 0; // shown on the sheet: only numbers get there
  return f;
}
// 'wrong' (passphrase), 'damaged', or { recs }
async function bkUnlock(f, pass) {
  const k0 = await bkKeyGet();
  const key = pass != null ? await bkDerive(pass, bkU8(f.kdf.salt), f.kdf.it) : k0 && k0.salt === f.kdf.salt ? k0.key : null;
  if (!key) return 'need';
  // the passphrase is right when either sealed part opens with it: a damaged check does not mean a wrong passphrase
  let right = false, body = null; try { right = await bkOpen(key, f.chk) === BK_CHECK; } catch (e) { }
  try { body = JSON.parse(await bkOpen(key, f.data)); } catch (e) { return right ? 'damaged' : 'wrong'; }
  if (!body || !Array.isArray(body.recs)) return 'damaged';
  return body;
}
// records matched by id: a record not here is added; of two versions of the same record the newer (u) stays
// all or nothing: when the phone has no room, everything goes back to what it was ({ full: true })
const bkFullHtml = () => `<div class="alert amber" id="bk-msg" data-t><b>${tr('Não há espaço neste telemóvel para estes registos.')}</b>${tr('Nada foi mudado. Liberta espaço e tenta outra vez.')}</div>`;
const bkLeft = m => m.left ? ' ' + tx(m.left === 1 ? '{a} ficou de fora: é um registo que este bebé já tem com outros dados, como uma vacina ou um marco.' : '{a} ficaram de fora: são registos que este bebé já tem com outros dados, como vacinas e marcos.', { a: m.left }) : '';
const bkDone = n => tx(n === 1 ? '{a} registo reposto' : '{a} registos repostos', { a: n }), bkGot = n => tx(n === 1 ? '{a} registo importado' : '{a} registos importados', { a: n });
function bkMerge(arr, keepProfile, fill) {
  adopt(); undone.clear(); undoSay([]); let add = 0, upd = 0, same = 0, left = 0; bkDead = []; const touched = new Set(), was = new Map(), eq = x => JSON.stringify({ ...x, u: 0, by: 0, vt: 0 });
  for (const r0 of remUnpack(arr)) {
    const r = clean(JSON.parse(JSON.stringify(r0))); if (!r || paIs(r.id)) continue; if (keepProfile && r.k === 'rem') continue; // (the reminders are of the profile, like the list of medicines)
    if (keepProfile && (r.id === 'settings' || recs.has(r.id))) { if (r.id !== 'settings') r.u > 0 && eq(r) !== eq(recs.get(r.id)) ? left++ : same++; continue; } // another baby's copy only adds: it never renames this baby nor changes a record it already has
    let l = recs.get(r.id);
    if (l && JSON.stringify(l) === JSON.stringify(r)) { same++; continue; }
    // of the same record, each value stays as last changed, here or in the copy, as between two phones: what was not sent yet, on either side, is not undone (T-107p)
    const g = l && r.u > 0 && l.u > 0 && (l.vt || r.vt) && typeof edMerge === 'function' ? edMerge(l, r, cSent(bucketOf(l))[r.id]) : null; if (g) delete g._here;
    if (g && g !== l && g !== r) { was.has(r.id) || was.set(r.id, l); touched.add(bucketOf(l)); recs.set(r.id, g); touched.add(bucketOf(g)); upd++; if (l.x && !r.x && g.x) bkDead.push(r.id); if (r.id !== 'settings' || !fill) continue; l = g; }
    if (l && (l.u || 0) >= (r.u || 0)) {
      if (l.x && !r.x && r.u > 0) bkDead.push(r.id); // deleted after the copy was made: it stays deleted, and the person is asked
      // the profile filled in at the welcome screens is newer than the copy, but knows less: what was never set here comes from the copy
      const empty = (v, k) => v == null || v === '' || k === 'name' && v === DEF.name, // (a value equal to the one the app starts with can have been chosen: it stays)
        miss = fill && r.id === 'settings' ? Object.keys(r).filter(k => k !== 'u' && k !== 'by' && empty(l[k], k) && !empty(r[k], k)) : [];
      if (!miss.length) { same++; continue; }
      was.has(r.id) || was.set(r.id, l); const n = { ...l, u: Math.max(Date.now(), (l.u || 0) + 1) }; for (const k of miss) n[k] = r[k];
      if (typeof edNote === 'function') { edNote(l, n); if (n.vt) for (const k of miss) if (n.vt[k]) n.vt[k] = vtGet(vtOf(l), k); } // only that is new, and it is not of now (the copy is not newer than what is here): what another phone chose meanwhile stays (T-107p)
      recs.set(r.id, n); touched.add(bucketOf(n)); upd++; continue;
    }
    was.has(r.id) || was.set(r.id, l); if (l) touched.add(bucketOf(l)); recs.set(r.id, r); touched.add(bucketOf(r)); l ? upd++ : add++;
  }
  cache = {}; let ok = true; if (touched.size) hold(true); if (syncCfg && touched.size) { touched.forEach(b => dirty.set(b, (dirty.get(b) || 0) + 1)); LS.set('dirty', [...dirty.keys()]); } // before writing: killed halfway, what went in is still sent
  for (const b of touched) if (!persist(b)) { ok = false; break; }
  if (!ok) { for (const id of was.keys()) undone.set(id, (recs.get(id) || {}).u || 0); for (const [id, l] of was) l ? recs.set(id, l) : recs.delete(id); cache = {}; touched.forEach(b => persist(b)); hold(false); undoSay([...undone]); return { add: 0, upd: 0, same: 0, left: 0, full: true }; }
  if (keepProfile) { // another baby's records went in: a few of them are kept, to know the same copy again
    const L = [...was].filter(([id, l]) => !l && (recs.get(id) || {}).ts).map(x => x[0]), st = Math.max(1, Math.ceil(L.length / 60)), mx = LS.get('bkMixed', []);
    if (L.length) LS.set('bkMixed', [...new Set([...mx, ...L.filter((x, i) => i % st === 0)])].slice(-600));
  }
  hold(false); touched.forEach(b => { diskIn(b); touch(b); }); // (what the other window logged meanwhile)
  return { add, upd, same, left };
}

// ---------- screens ----------
const bkWhen = t => t ? dmy(t) + ' ' + hm(t) : '';
const bkDays = () => { const t = bkState().at; return t ? Math.floor((Date.now() - t) / BK_DAY) : null; };
function bkStatusHtml() {
  const st = bkState(), d = bkDays();
  if (!st.mode) return `<p class="mute">${tr('Ainda não há cópias cifradas.')}</p>`;
  const where = st.mode === 'folder' ? tx('Na pasta «{a}» deste telemóvel, uma vez por dia e a cada 20 registos. Ficam as 7 mais recentes.', { a: esc(st.folder || '?') }) : tr('Neste browser, a cópia é um ficheiro descarregado. A app lembra-te uma vez por semana.');
  return `<p>${st.at ? tx('Última cópia: {a}', { a: bkWhen(st.at) }) : tr('Ainda sem nenhuma cópia.')}${d != null && d >= 7 ? ` <b style="color:var(--amber)">${tx('Há {a} dias.', { a: d })}</b>` : ''}</p><small>${where}${st.mode === 'folder' && bkOthers().length ? ' ' + tr('A pasta é a mesma para todos os bebés deste telemóvel.') : ''}</small>${st.err === 'no-key' ? `<div class="alert amber" style="margin-top:.6rem">${tr('A chave das cópias cifradas já não está neste telemóvel. Volta a ligar as cópias.')}</div>` : st.err ? `<div class="alert amber" style="margin-top:.6rem"><b>${tr('A última cópia automática falhou.')}</b>${tr(/no-access|no-folder/.test(st.err) ? 'A app já não tem acesso à pasta. Escolhe a pasta outra vez.' : 'Tenta outra vez ou escolhe outra pasta.')}</div>` : ''}`;
}
function bkSheet() {
  const st = bkState(), folder = bkFolderOk();
  openSheet(`<h3>${tr('Cópia de segurança cifrada')}<button class="btn sm" data-a="close">Fechar</button></h3>
    <div id="bk-st">${bkStatusHtml()}</div>
    ${st.mode ? `<div class="row" style="margin:.8rem 0"><button class="btn pri" data-a="bknow">${st.mode === 'folder' ? tr('Fazer cópia agora') : tr('Descarregar cópia agora')}</button>${st.mode === 'folder' ? `<button class="btn" data-a="bkpick">${tr('Mudar de pasta')}</button>` : ''}</div>` : `
    <p>${tr('Cada cópia leva todos os registos, cifrados com uma palavra-passe tua. Sem ela, a cópia não se abre noutro telemóvel. Este telemóvel guarda a chave e abre as suas cópias sem a pedir.')}</p>
    <label class="f"><span>${tr('Palavra-passe (8 ou mais caracteres)')}</span><input type="password" id="bk-p1" autocomplete="new-password" minlength="8"></label>
    <label class="f"><span>${tr('Repete a palavra-passe')}</span><input type="password" id="bk-p2" autocomplete="new-password" minlength="8"></label>
    <small style="display:block;margin-bottom:.6rem">${tr('Guarda-a num sítio seguro. Se a esqueceres, as cópias não se podem abrir.')}</small>
    <div class="savebar"><button class="btn pri wide" data-a="bkon">${folder ? tr('Escolher pasta e ativar') : tr('Ativar e descarregar a primeira cópia')}</button></div>`}
    <h4 class="apart">${tr('Repor uma cópia')}</h4>
    <p class="mute">${tr('Junta os registos da cópia aos deste telemóvel, sem duplicar. Se um registo foi mudado depois da cópia, fica a versão mais recente.')}</p>
    <div class="row">${folder && st.mode === 'folder' ? `<button class="btn" data-a="bklist">${tr('Cópias da pasta')}</button>` : ''}<label class="btn" style="position:relative;overflow:hidden">${tr('Escolher ficheiro')}<input type="file" id="bk-file" accept=".json,application/json" style="position:absolute;inset:0;opacity:0"></label></div>
    <div id="bk-out" style="margin-top:.8rem"></div>
    ${st.mode ? `<button class="btn sm" style="margin-top:1.2rem;color:var(--red)" data-a="bkoff">${tr('Desligar as cópias cifradas')}</button>` : ''}`);
}
function bkOut(html) { const o = $('#bk-out'); if (o) { o.innerHTML = html; trDom(o); if (html && o.scrollIntoView) o.scrollIntoView({ block: 'start', behavior: 'auto' }); } } // what comes next is at the bottom of a long sheet: brought into view from its first line (with large text, the names of the two babies come before the buttons)
let bkFileF = null;
function bkAskPass(f) {
  bkFileF = f;
  bkOut(`<p>${tx('Cópia de {a}, com {b} registos.', { a: bkWhen(f.made), b: f.n != null ? f.n : '?' })}</p><label class="f"><span>${tr('Palavra-passe desta cópia')}</span><input type="password" id="bk-rp" autocomplete="current-password"></label><button class="btn pri" data-a="bkrestore">${tr('Repor')}</button>`);
}
let bkPend = null;
async function bkTry(f, pass, force, sameBaby) {
  const at = $('#bk-out'), b = force && bkPend ? bkPend : await bkUnlock(f, pass);
  if (!at || $('#bk-out') !== at || !document.body.classList.contains('open')) return; // the sheet was closed meanwhile: nothing goes in
  if (b === 'need') return bkAskPass(f);
  if (b === 'wrong') { cx('COP-005'); bkAskPass(f); return bkOut($('#bk-out').innerHTML + `<div class="alert amber" style="margin-top:.6rem" id="bk-msg"><b>${tr('Palavra-passe errada.')}</b>${tr('Nada foi mudado.')}</div>`); }
  if (b === 'damaged') cx('COP-004', { x: 'ficheiro danificado' });
  if (b === 'damaged') return bkOut(`<div class="alert amber" id="bk-msg" data-t><b>${tr('O ficheiro está danificado.')}</b>${tr('Nada foi mudado. Experimenta uma cópia mais antiga.')}</div>`);
  const o = force ? null : bkOther(b); // (force 'own': a copy this phone made of this same baby)
  if (o) { // a copy of another baby: nothing is merged without a clear warning and a confirmation
    bkPend = b; return bkOut(bkOtherHtml(o, 'bk'));
  }
  const id = b.baby && typeof b.baby.id === 'string' ? b.baby.id : ''; { const ot = force === true && sameBaby !== true, mn = LS.get('bkBaby', ''); if (typeof msImport === 'function' && !msAfter && msImport(b.recs, ot, !ot && (!mn || mn !== id), () => { bkPend = b; bkTry(null, null, force || 'own', sameBaby); }, true)) return; } // (an impossible weight in the copy: asked first)
  if (sameBaby === true && id) LS.set('bkSame', [...new Set([...LS.get('bkSame', []), id])].slice(-20));
  const other = force === true && sameBaby !== true, was = bkHasData(), mine = LS.get('bkBaby', ''); if (was) svCopy('importar'); if (!other) b.recs = svFor({ at: b.made || Infinity }, b.recs); const m = bkMerge(b.recs, other, !other && (!mine || mine !== id));
  if (!m.full && !other && (!mine || !was) && /^[0-9a-f]{16}$/.test(id)) LS.set('bkBaby', id); // this phone goes on with the copy's baby
  if (m.full && sameBaby === true && id) LS.set('bkSame', LS.get('bkSame', []).filter(x => x !== id)); // nothing went in: nothing was said about this baby
  bkFileF = null; bkPend = null; if (!m.full && typeof msApply === 'function') msApply(); render(true); if (!m.full && !other) svAfter(b.sv, b.recs);
  if (m.full) toastOff(); if (m.full) return bkOut(bkFullHtml());
  cx('COP-102', { n: m.add + m.upd });
  bkOut(`<div class="alert info" id="bk-msg"><b>${bkDone(m.add + m.upd)}</b>${m.same ? tx(m.same === 1 ? '{a} já estava igual ou mais recente neste telemóvel.' : '{a} já estavam iguais ou mais recentes neste telemóvel.', { a: m.same }) : ''}${bkLeft(m)}</div>${bkDead.length ? svDelBtn() : !$('#bk-st') ? `<button class="btn pri" style="margin-top:.7rem" data-a="svback">${tr('Continuar')}</button>` : ''}`);
}
async function bkFromText(text) {
  const f = bkParse(text);
  if (!f) return bkOut(`<div class="alert amber" id="bk-msg" data-t><b>${tr('Este ficheiro não é uma cópia da app ou está danificado.')}</b>${tr('Nada foi mudado.')}</div>`);
  return bkTry(f, null);
}
// a discreet warning in Hoje: 7 days or more without a copy, or the automatic copy failing (once a week in a browser)
function bkWarnHtml() {
  const st = bkState(); if (!st.mode || VIEWER()) return '';
  const d = bkDays(), nokey = st.err === 'no-key', fail = st.mode === 'folder' && st.err || nokey;
  if (!(fail || d == null || d >= 7)) return '';
  if (!nokey && st.mode === 'download' && st.nag && Date.now() - st.nag < 7 * BK_DAY) return '';
  return `<div class="bkwarn" role="status"><span>${nokey ? tr('A chave das cópias cifradas já não está neste telemóvel. Volta a ligar as cópias.') : fail ? tr('A cópia de segurança automática falhou.') : d == null ? tr('Ainda não há nenhuma cópia de segurança.') : tx('Última cópia de segurança há {a} dias.', { a: d })}</span><button class="btn sm" data-a="bkopen">${tr('Ver')}</button>${st.mode === 'download' && !nokey ? `<button class="btn sm" data-a="bklater" aria-label="Lembrar daqui a uma semana">×</button>` : ''}</div>`;
}
function renderBkWarn() { const h = $('#bkwarn-slot'); if (h) { h.innerHTML = svWarnHtml() + bkWarnHtml(); trDom(h); } }

const BK_ACTIONS = {
  bkopen() { bkSheet(); },
  bklater() { bkSet({ nag: Date.now() }); renderBkWarn(); },
  async bkon() {
    const p1 = $('#bk-p1').value, p2v = $('#bk-p2').value;
    if (p1.length < BK_MIN) return toast('A palavra-passe tem de ter 8 ou mais caracteres');
    if (p1 !== p2v) return toast('As duas palavras-passe não são iguais');
    let mode = 'download', folder = '', pk = Date.now();
    if (bkFolderOk()) { try { const r = await bkFolder('pick'); mode = 'folder'; folder = r && r.name || ''; bkOthersFolder(folder, pk); } catch (e) { return toast(bkErr(e) === 'cancelled' ? 'Nenhuma pasta escolhida' : 'Sem acesso a essa pasta'); } }
    const salt = crypto.getRandomValues(new Uint8Array(16)), key = await bkDerive(p1, salt, BK_IT);
    try { await bkKeyPut({ key, salt: bkB64(salt), it: BK_IT }); } catch (e) { return toast('Este browser não deixa guardar a chave'); }
    bkSet({ mode, folder, pk, at: 0, err: '', errAt: 0 });
    const r = await bkRun('now'); bkSheet(); toast(r.ok ? 'Cópia feita' : 'A cópia falhou');
  },
  async bknow() { const r = await bkRun('now'); bkSheet(); toast(r.ok ? 'Cópia feita' : 'A cópia falhou'); renderBkWarn(); },
  async bkpick() { try { const r = await bkFolder('pick'), pk = Date.now(); bkSet({ folder: r && r.name || '', pk, err: '', errAt: 0 }); bkOthersFolder(r && r.name || '', pk); const x = await bkRun('now'); toast(x.ok ? 'Cópia feita' : 'A cópia falhou'); } catch (e) { toast(bkErr(e) === 'cancelled' ? 'Nenhuma pasta escolhida' : 'Sem acesso a essa pasta'); } bkSheet(); renderBkWarn(); },
  async bklist() {
    let l; try { l = ((await bkFolder('list')).files || []).filter(f => BK_MINE_RE.test(f.name)).sort((a, b) => a.name < b.name ? 1 : -1); } catch (e) { bkSet({ err: bkErr(e).slice(0, 60), errAt: Date.now() }); return bkOut(`<div class="alert amber" id="bk-msg" data-t><b>${tr('A app já não tem acesso à pasta. Escolhe a pasta outra vez.')}</b></div>`); }
    bkOut(l.length ? `<div class="chips">${l.map(f => `<button data-a="bkread" data-v="${esc(f.name)}" data-notr>${esc(f.name.slice(BK_MINE.length, -5))}</button>`).join('')}</div>` : `<p class="mute">${tr('Ainda não há cópias nesta pasta.')}</p>`);
  },
  async bkread(d) { const at = $('#bk-out'); try { const r = await bkFolder('read', { name: d.v }); if (!at || $('#bk-out') !== at || !document.body.classList.contains('open')) return; /* the sheet was left while the folder was being read */ await bkFromText(r.data); } catch (e) { bkOut(`<div class="alert amber" id="bk-msg" data-t><b>${tr('A app já não tem acesso à pasta. Escolhe a pasta outra vez.')}</b></div>`); } },
  impcancel() { impPend = null; document.body.classList.remove('open'); toast('Nada foi mudado.'); },
  impforce() { const a = impPend; if (!a) return; document.body.classList.remove('open'); importRecs(a, true); },
  bkcancel() { bkPend = null; bkFileF = null; bkOut(`<p class="mute" id="bk-msg">${tr('Nada foi mudado.')}</p>`); },
  impsame() { const a = impPend; if (!a) return; document.body.classList.remove('open'); importRecs(a, true, true); },
  async bksame() { if (bkPend) await bkTry(null, null, true, true); },
  async bkforce() { if (bkPend) await bkTry(null, null, true); },
  async bkrestore() { const p = $('#bk-rp').value; if (!bkFileF) return; await bkTry(bkFileF, p); },
  async bkoff() { try { await bkKeyPut(null); } catch (e) { } if (bkFolderOk() && bkState().mode === 'folder' && !bkOthers().length) bkFolder('forget').catch(() => { }); LS.set('bk', {}); bkSheet(); renderBkWarn(); toast('Cópias cifradas desligadas'); },
};
document.addEventListener('change', async e => { if (e.target && e.target.id === 'bk-file' && e.target.files[0]) { const f = e.target.files[0]; if (f.size > 64 * 1024 * 1024) return bkOut(`<div class="alert amber" id="bk-msg" data-t><b>${tr('Este ficheiro não é uma cópia da app ou está danificado.')}</b></div>`); await bkFromText(await f.text()); e.target.value = ''; } });
once(BK_ACTIONS); Object.assign(EXTRA_ACTIONS, BK_ACTIONS);
setInterval(() => { bkAuto().catch(() => { }); }, 60000); setTimeout(() => { bkAuto().catch(() => { }); }, 5000);
document.addEventListener('visibilitychange', () => { bkAuto().catch(() => { }); });
