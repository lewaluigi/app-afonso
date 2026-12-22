'use strict';
/* Family sync without accounts. Records are encrypted on the phone (AES-GCM); the server stores ciphertext only.
   A family is one random secret: from it come the family id, the write key and the encryption key.
   Invite codes: AF2.<secret> (can log) and AV2.<family id>.<encryption key> (view only, no write key). */
const CLOUD = { url: 'https://ikjufcfmplksmegqtsje.supabase.co', key: 'sb_publishable_VaL3Yt_4PI_KWI5xpCjW_g_RLppwm_V' }; // project URL and publishable key; both are public by design
const cloudOn = () => !!(CLOUD.url && CLOUD.key && window.crypto && crypto.subtle);
const cu8 = s => new TextEncoder().encode(s);
const chex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const cb64 = b => { let o = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 0x8000) o += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(o).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const cunb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const csha = s => crypto.subtle.digest('SHA-256', cu8(s));
async function cloudFromSecret(sec) { return { cloud: 1, repo: 'família', fam: chex(await csha('fam:' + sec)).slice(0, 40), wk: chex(await csha('write:' + sec)), enc: cb64(await csha('enc:' + sec)), sec }; }
let cKey = null, cKeyFor = '';
async function cloudKey(cfg = syncCfg) { const enc = cfg.enc; if (cKeyFor === enc) return cKey; const k = await crypto.subtle.importKey('raw', cunb64(enc), 'AES-GCM', false, ['encrypt', 'decrypt']); cKey = k; cKeyFor = enc; return k; } // (the family can change meanwhile)
async function cloudEnc(r, cfg) { const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await cloudKey(cfg), cu8(JSON.stringify(r)))); const o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return cb64(o); }
async function cloudDec(d, cfg) { const b = cunb64(d); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, await cloudKey(cfg), b.subarray(12)))); }
// one tap at a time: a second tap on a button whose request is still running does nothing (two families made, a delete
// that succeeds and then says it failed)
function once(o) {
  for (const k of Object.keys(o)) { const f = o[k]; if (f.constructor.name !== 'AsyncFunction' || f.once) continue; let on = 0;
    o[k] = async function (...a) { if (on) { if (Date.now() - on > 1500) toast('Ainda à espera do servidor. Tenta outra vez daqui a pouco.'); return; } on = Date.now(); try { return await f.apply(this, a); } finally { on = 0; } }; o[k].once = true; }
}
async function cloudRpc(fn, body, tok) {
  if (DEMO && fn !== 'schema_version') throw new Error('Não disponível na demonstração'); // the demonstration never talks to the real server
  const h = { apikey: CLOUD.key, 'Content-Type': 'application/json' }; if (tok) h.Authorization = 'Bearer ' + tok;
  // a server that never answers is an answer too: 15 s (the family records, which can be many, 60 s)
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), /^rec_/.test(fn) ? 60e3 : 15e3); let r, t;
  try { r = await fetch(`${CLOUD.url}/rest/v1/rpc/${fn}`, { method: 'POST', cache: 'no-store', headers: h, body: JSON.stringify(body), signal: ac.signal }); t = await r.text(); }
  catch (e) { cxE('SYNC-001', e, { f: fn, x: ac.signal.aborted ? 'sem resposta a tempo' : '' }); if (!ac.signal.aborted) throw e; const x = new Error('O servidor não respondeu'); x.code = 'TIMEOUT'; throw x; } finally { clearTimeout(tm); }
  if (!r.ok) {
    let m = '', c = ''; try { const j = JSON.parse(t); m = j.message || ''; c = j.code || ''; } catch (e) { }
    // PGRST202: the function is not on the server (schema older than the app); 42501: no permission to call it
    const e = new Error(m === 'forbidden' ? 'Sem permissão para escrever nesta família' : m === 'family_full' ? 'A família atingiu o limite de registos' : c === 'PGRST202' ? 'O servidor precisa de ser atualizado (Mais › Ajuda › Diagnóstico do servidor)' : c === '42501' ? 'O servidor recusou o pedido (Mais › Ajuda › Diagnóstico do servidor)' : 'O servidor deu um erro. Tenta mais tarde.');
    e.status = r.status; e.code = c; e.forbidden = m === 'forbidden'; e.cx = 1; cx(c === 'PGRST202' ? 'SYNC-004' : m === 'forbidden' || c === '42501' || r.status === 401 || r.status === 403 ? 'SYNC-003' : 'SYNC-002', { f: fn, http: r.status, n: c }); throw e;
  }
  return t ? JSON.parse(t) : null;
}
const cSent = b => LS.get('cs:' + b, {});
// Two phones that change different things of the same record before they hear of each other: both changes stay.
// Every change made in a family says on which versions it was made (anc: its own u, then the ones before). That, and not
// the hour of two clocks, tells whether what comes already took this phone's change into account: if it did, it is taken
// as it is; if not, what was changed here since the last version both had is put over it. The versions replaced here are
// kept until 10 minutes after sending (both phones may ask before either sends). A record changed by a version of the app
// that does not write anc is only mixed with what was not sent yet. Deleting is never mixed: the last action stays.
// With no room on the phone they stay in memory, and are written when there is room again (saveAgain in app.js).
let edMem = null;
const edBase = () => {
  const of = b => b && syncCfg && b.f === syncCfg.fam && b.m ? b.m : {}, m = of(LS.get('edBase', null)), k = of(edMem && JSON.parse(JSON.stringify(edMem))); // (a copy: what is not kept in the end must not stay in it)
  for (const id in k) { if (!m[id]) m[id] = k[id]; else for (const r of k[id].l || []) if (!m[id].l.some(x => verOf(x) === verOf(r))) m[id].l.push(r); } return m;
};
// A little room kept aside for them: a phone that fills up can still note what a change was made over. Without that, after
// closing the app, a change not sent yet could give way to an older value from another phone.
const ED_ROOM = 16000;
const edRoom = () => { if (!edMem && !unsaved.size && syncCfg && syncCfg.cloud && !VIEWER() && localStorage.getItem(LS_PRE + 'edRoom') == null) LS.set('edRoom', 'x'.repeat(ED_ROOM), true); }; // after each sync
const edBaseSet = m => {
  if (!Object.keys(m).length) { edMem = null; if (LS.get('edBase', null)) LS.set('edBase', null, true); return; }
  const v = { f: syncCfg.fam, m }, room = LS_PRE + 'edRoom', has = localStorage.getItem(room) != null; let ok = LS.set('edBase', v, true);
  if (!ok && has) { localStorage.removeItem(room); ok = LS.set('edBase', v, true); }
  edMem = ok ? null : v;
};
const edOld = m => { for (const id in m) if (m[id].p && Date.now() - m[id].p > 10 * 60e3) delete m[id]; return m; };
// Each version has its own number: u, and in the decimals (exact in a number of this size) a sum of what it says. With u alone
// two versions made at the same time on two phones could share the number (joining takes the largest u plus one): a phone
// found «its» version in the list of the other, took it as already counted, and lost its change.
const verNew = r => { const o = { ...r }; delete o.anc; const t = JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]])); let h = 5381; for (let i = 0; i < t.length; i++) h = Math.imul(h, 33) ^ t.charCodeAt(i); return (r.u || 0) + (1 + ((h ^ h >>> 15) >>> 0) % 4095) / 4096; };
const ancOf = r => Array.isArray(r.anc) && Math.floor(r.anc[0]) === r.u ? r.anc : null; // (copied from another version: not this one's)
const verOf = r => (ancOf(r) || [r.u || 0])[0];
const edKeep = (m, r) => { const e = m[r.id] && m[r.id].l ? m[r.id] : { l: [] }; if (!e.l.some(x => verOf(x) === verOf(r))) { e.l.push(r); if (e.l.length > 8) e.l.splice(1, 1); } delete e.p; m[r.id] = e; };
function edNote(old, r, anc) { // a change made here: r replaces old
  if (!syncCfg || !syncCfg.cloud || VIEWER()) { delete r.anc; return; }
  r.anc = [verNew(r), ...(old ? anc : [])].slice(0, ANC_MAX); if (!old || old === r) return;
  const m = edBase(); if (m[r.id] || Object.keys(m).length < 200) { edKeep(m, clean({ ...old })); edBaseSet(m); }
}
const byIds = a => new Map((Array.isArray(a) ? a : []).filter(x => x && x.id).map(x => [x.id, x]));
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
function edMerge(base, mine, came, sure, exact, also) { // sure: base is a version both had; exact: the last one both had; also: other versions both had, made beside that one. Returns the record with both changes, came, or null: mine stays
  const plain = r => { const o = clean({ ...r }); delete o.anc; return o; }, m = plain(mine), c = plain(came), o = { ...c }, tie = mine.u === came.u;
  const late = tie ? JSON.stringify(m) > JSON.stringify(c) : (mine.u || 0) > (came.u || 0); // (the same instant: both phones choose the same one)
  const chg = r => new Set([...new Set([...Object.keys(base), ...Object.keys(r)])].filter(k => !['u', 'by', 'id', 'k', 'anc'].includes(k) && !sameV(r[k], base[k])));
  const u = Math.max(mine.u || 0, came.u || 0) + 1, aM = sure && ancOf(mine) || [verOf(mine)], aC = ancOf(came) || [verOf(came)], done = r => { const anc = [...new Set(blind ? (late ? ancOf(mine) || aM : aC) : [...aM, ...aC])].sort((a, b) => b - a); const x = clean({ ...r, u }); if (!x) return came; delete x.anc; x.anc = [verNew(x), ...anc].slice(0, ANC_MAX); return x; };
  const A = chg(m), B = chg(c); let blind = false; if (A.has('x') || B.has('x')) return !late ? came : tie ? done(m) : null;
  // The same thing changed on both sides, and this phone has not seen the last version they shared: the later one stays, but
  // the other may be the one made over it. So it does not claim to have counted the other, and whoever wrote that puts it back.
  blind = sure && !exact && [...A].some(k => B.has(k) && !sameV(m[k], c[k]));
  // A value that was in one of those other versions is not a new change of that side: the other side changed it knowing it
  const old = (r, k) => (also || []).some(x => sameV(x[k], r[k]));
  for (const k of [...A]) if (B.has(k) && !sameV(m[k], c[k]) && !['meds', 'carers'].includes(k) && !TIMEF.includes(k)) { const a = old(m, k), b = old(c, k); if (a && !b) A.delete(k); else if (b && !a) B.delete(k); }
  if (!A.size) return late ? done(o) : came;
  const take = k => { if (m[k] === undefined) delete o[k]; else o[k] = m[k]; };
  for (const k of A) {
    if (TIMEF.includes(k)) continue;
    if (k === 'meds' && Array.isArray(m[k]) && Array.isArray(c[k])) { // every medicine counts by itself (never set: the list the app starts with)
      const P = byIds(base[k] || DEF.meds), M = byIds(m[k]), C = byIds(c[k]), out = [];
      for (const id of new Set([...C.keys(), ...M.keys()])) { const b = P.get(id), x = M.get(id), y = C.get(id), mc = !sameV(x, b), cc = !sameV(y, b), v = mc && cc ? (late ? x || y : y || x) : mc ? x : y; if (v) out.push(v); }
      o[k] = out;
    } else if (k === 'carers') { // who writes: each one put or taken here
      const b = base[k] || [], x = m[k] || [], y = c[k] || []; o[k] = [...new Set([...y.filter(n => x.includes(n) || !b.includes(n)), ...x.filter(n => !b.includes(n))])].slice(0, 4);
    } else if (isObj(m[k]) && isObj(c[k])) { const b = isObj(base[k]) ? base[k] : DEF[k] || {}; for (const n in m[k]) if (!sameV(m[k][n], b[n]) && (late || sameV(c[k][n], b[n]))) o[k] = { ...o[k], [n]: m[k][n] }; }
    else if (!B.has(k) || late) take(k); // both changed the same thing: the last one stays
  }
  timeMix(o, base, m, c, late);
  return done(o);
}
const REC_MAX = 120000; // the same limit as rec_push in supabase/schema.sql
const bigHtml = () => { const n = LS.get('recBig', []).length; return n ? `<div class="alert amber" id="rec-big" data-t><b>${tr('Há registos grandes demais para a família')}</b>${tx(n === 1 ? '{a} registo fica só neste telemóvel. Continua na cópia de segurança.' : '{a} registos ficam só neste telemóvel. Continuam na cópia de segurança.', { a: n })}</div>` : ''; };
async function cloudSync(manual) {
  if (syncSt.busy) return;
  if (!navigator.onLine) { if (manual === true) toast('Sem rede: as alterações ficam guardadas e sincronizam depois'); return; }
  syncSt.busy = true; let changed = false;
  // the family can change while the server answers (left, and another one joined): what was asked for the old one is dropped
  const cfg = syncCfg, left = () => syncCfg !== cfg, stay = x => { if (left()) throw new Error('left'); return x; };
  try {
    // The server gives the records in order, from the last one seen. Each page is written before the place is moved on: a
    // page kept only in memory when the network failed was lost at the next start (up to 101). The first sync of this
    // version reads everything again, which brings back what a phone lost that way; and now and then the last ones are
    // read again, for a record that was still being written on the server when a later one was read.
    let since = LS.get('csince', 0), bad = 0, full = false; const held = new Set(); // held: changed by another phone too, and there was no room to join the two: it waits here instead of going over the other
     const all = !LS.get('cfull', 0), last = since; if (all) since = 0; else if (Date.now() - (cloudSync.over || 0) > 10 * 60e3) since = Math.max(0, since - 200);
    for (let page = 0; page < 400; page++) {
      const rows = stay(await cloudRpc('rec_pull', { p_fam: cfg.fam, p_since: since })); if (!rows || !rows.length) break;
      const touched = new Map(), was = new Map(), got = [];
      for (const row of rows) { since = Math.max(since, row.seq); let r; try { r = clean(await cloudDec(row.d)); } catch (e) { stay(); bad++; continue; } stay(); if (r && r.id === row.id) got.push(r); } // the server cannot swap one record for another
      const bases = edBase(); // read after all is deciphered: from here to the writing nothing else runs
      for (let r of got) {
        const l = recs.get(r.id), b = bucketOf(r), cu = r.u, plain = x => { const o = clean({ ...x }); delete o.anc; return o; }, same = !!l && l.u === cu && (sameV(plain(l), plain(r)) || !!ancOf(l) && !!ancOf(r) && verOf(l) === verOf(r)); let mixed = false;
        if (l && !same && !VIEWER()) {
          const ra = ancOf(r), la = ancOf(l), sent = cSent(bucketOf(l))[r.id], open = sent !== l.u, L = (bases[r.id] || {}).l || []; // open: changed here and not sent yet
          if (l.u !== cu && la && la.includes(verOf(r))) continue; // this phone's was made over it
          if (!(ra && l.u !== cu && (ra.includes(verOf(l)) || !open && ra.length >= ANC_MAX && l.u < ra[ra.length - 1])) && L.length && (ra || open || l.u === cu)) { // made without knowing this phone's
            const C = ra ? L.filter(x => verOf(x) !== verOf(l) && ra.includes(verOf(x))).sort((a, b) => verOf(a) - verOf(b)) : [], both = C[C.length - 1], base = both || !ra && L.find(x => x.u === sent) || L[0], g = edMerge(base, l, r, !!both, !!both && verOf(both) === Math.max(...(la || [verOf(l)]).filter(v => ra.includes(v))), C.slice(0, -1).filter(x => !(la || []).length || la.includes(verOf(x))).filter(x => !C.some(y => y !== x && (ancOf(y) || []).includes(verOf(x))))); // (not sure: it does not claim to hold what came before, and whoever wrote that puts it back)
            if (!g) continue; if (g !== r) { edKeep(bases, clean({ ...l })); edKeep(bases, r); r = g; mixed = true; }
          }
        }
        // the same instant on two phones (a clock that was ahead): the server keeps the first, and so does this one
        if (!l || (r.u || 0) > (l.u || 0) || l.u === cu && !same) { if (!was.has(r.id)) was.set(r.id, l); recs.set(r.id, r); changed = true; if (l && bucketOf(l) !== b && !touched.has(bucketOf(l))) touched.set(bucketOf(l), cSent(bucketOf(l))); if (!touched.has(b)) touched.set(b, cSent(b)); touched.get(b)[r.id] = cu; if (mixed) dirty.set(b, (dirty.get(b) || 0) + 1); else if (l && !same && !VIEWER() && l.u > 0 && (bases[r.id] || Object.keys(bases).length < 200)) { edKeep(bases, clean({ ...l })); bases[r.id].p = Date.now(); } } // (a third phone may still send one made over the version this one had)
      }
      let room = true; for (const [b, sent] of touched) { if (persist(b)) LS.set('cs:' + b, sent); else { room = false; break; } }
      if (!room) { for (const [id, l] of was) l ? recs.set(id, l) : recs.delete(id); cache = {}; for (const b of touched.keys()) { persist(b); LS.set('cs:' + b, {}); } for (const [id, l] of was) if (l) held.add(id); full = true; break; } // out of memory too, or the next try would take them as already here. What is only here still has to be sent
      edBaseSet(bases);
      if (!unsaved.size) LS.set('csince', Math.max(since, last)); if (rows.length < 500) break; // (with records only on the screen, the place waits: once sent, they are read again from here)
    }
    if (!full) { cloudSync.over = Date.now(); if (all) LS.set('cfull', 1); }
    if (!full) { const old = edBase(), n0 = Object.keys(old).length; edOld(old); if (Object.keys(old).length !== n0) edBaseSet(old); } // only after receiving all: what the others wrote meanwhile may still need them
    // once per start: what was written here and never marked as waiting (the app was killed in between) is sent too
    if (cloudSync.seen !== cfg && !VIEWER()) { cloudSync.seen = cfg; for (const b of new Set([...recs.values()].map(bucketOf))) { const s = cSent(b); if (!dirty.has(b) && bucketRecs(b).some(r => r.u > 0 && s[r.id] !== r.u)) dirty.set(b, 1); } }
    const big = new Set(LS.get('recBig', [])); // too large for the server, which would leave them out without a word
    if (VIEWER() || !syncCfg.wk) dirty.clear();
    else for (const b of [...dirty.keys()]) {
      const v = dirty.get(b), sent = cSent(b), all = bucketRecs(b).filter(r => r.u > 0 && sent[r.id] !== r.u), todo = all.filter(r => !held.has(r.id));
      for (let i = 0; i < todo.length; i += 50) {
        const part = todo.slice(i, i + 50), rows = [];
        for (const r of part) { const c = { ...r }; let d = stay(await cloudEnc(c)); if (d.length > REC_MAX && r.x) { const s = { x: 1 }; for (const k of ['id', 'k', 'ts', 'u', 'by', 'anc']) if (r[k] !== undefined) s[k] = r[k]; d = stay(await cloudEnc(s)); } /* deleted: only that goes, or the others would never know */ if (d.length > REC_MAX) big.add(c.id); else { big.delete(c.id); rows.push({ id: c.id, u: c.u, d }); } }
        if (rows.length) stay(await cloudRpc('rec_push', { p_fam: cfg.fam, p_wkey: cfg.wk, p_rows: rows }));
        const bases = edBase(); for (const w of rows) { sent[w.id] = w.u; if (bases[w.id] && (recs.get(w.id) || w).u === w.u) bases[w.id].p = Date.now(); } LS.set('cs:' + b, sent); edBaseSet(bases);
      }
      if (dirty.get(b) === v && todo.length === all.length) dirty.delete(b);
    }
    if (bad) cx('SYNC-005', { n: bad });
    { const L = [...big].filter(id => recs.has(id)).slice(0, 200); if (L.join() !== LS.get('recBig', []).join()) { LS.set('recBig', L); if (L.length) cx('SYNC-009', { n: L.length }); } }
    if (full) throw new Error('Armazenamento cheio: exporta os dados'); // (after sending)
    if (syncSt.err || manual === true) cx('SYNC-101');
    edRoom(); syncSt.err = ''; syncSt.errSince = 0; syncSt.last = Date.now(); LS.set('lastSync', syncSt.last);
    if (manual === true) toast('Sincronizado');
  } catch (e) { if (!left()) { if (!e.cx && !/fetch|network/i.test(e.message || '')) cxE('SYNC-007', e); syncSt.err = e.forbidden && cfg.sec ? 'Esta família já não existe no servidor' : e.message && !/fetch/i.test(e.message) ? e.message : 'Sem ligação ao servidor'; if (!syncSt.errSince) syncSt.errSince = Date.now(); if (manual === true) toast('Sincronização: ' + syncSt.err); } }
  syncSt.busy = false; LS.set('dirty', [...dirty.keys()]);
  if (changed) { cache = {}; scheduleNativeSoon(); }
  render(); if (left() && syncCfg) setTimeout(syncNow, 0);
}
// Returns false, with everything as it was, when the phone has no room to note the family (the old sync would go on by itself).
function cloudAttach(cfg) {
  if (!LS.set('sync', cfg)) return false;
  if (LS.get('famWas', '') !== cfg.fam) { LS.set('recSaved', 0); LS.set('recId', ''); LS.set('recTry', []); LS.set('gSaved', ''); LS.set('gMine', ''); } LS.set('famWas', cfg.fam); // the recovery access saved before is of another family
  ghLeave(); syncCfg = cfg; LS.set('csince', 0); LS.set('cfull', 0); if (LS.get('recBig', []).length) LS.set('recBig', []); LS.set('edBase', null); edMem = null; // coming in: what the family has is what counts
  for (const b of LS.get('buckets', [])) LS.set('cs:' + b, {});
  new Set([...recs.values()].map(bucketOf)).forEach(b => dirty.set(b, 1)); LS.set('dirty', [...dirty.keys()]);
  return true;
}
function cloudParse(code) {
  code = String(code || '').trim(); let m;
  if ((m = /^AF2\.([\w-]{40,50})$/.exec(code))) return { sec: m[1] };
  if ((m = /^AV2\.([0-9a-f]{40})\.([\w-]{43})$/.exec(code))) return { fam: m[1], enc: m[2] };
  return null;
}
function cloudCardHtml() {
  if (syncCfg && syncCfg.cloud && syncSt.err === 'Esta família já não existe no servidor') return `<div class="alert amber" id="fam-gone"><b>Esta família já não existe no servidor</b>Os registos continuam neste telemóvel, mas já não são partilhados com ninguém. Para os voltar a partilhar, toca em «Desligar este telemóvel» e cria outra família.</div><div class="row" style="margin-top:.7rem;flex-wrap:wrap"><button class="btn sm pri" data-a="unsync">Desligar este telemóvel</button><button class="btn sm" data-a="syncnow">Tentar de novo</button></div>${cloudEraseHtml()}`;
  if (syncCfg && syncCfg.cloud) return `<p><b>Ligado à família</b></p>${bigHtml()}<small data-t>${syncSt.err ? tx('Erro: {a}', { a: esc(tr(syncSt.err)) }) : syncSt.last ? tx('Última sincronização: {a} {b}', { a: dmy(syncSt.last), b: hm(syncSt.last) }) : tr('Ainda não sincronizou')}${dirty.size ? ' · ' + tr('alterações por enviar') : ''}</small>
    <div class="row" style="margin-top:.7rem;flex-wrap:wrap"><button class="btn sm pri" data-a="syncnow">Sincronizar agora</button><button class="btn sm" data-a="faminvite" data-v="full">Convidar para registar</button><button class="btn sm" data-a="faminvite" data-v="view">Convidar só para ver</button></div>
    ${syncCfg.sec ? `<div class="row" style="margin-top:.7rem;flex-wrap:wrap"><button class="btn sm${LS.get('recSaved', 0) || LS.get('gSaved', '') ? '' : ' pri'}" data-a="gsave">${LS.get('gSaved', '') ? 'Atualizar acesso na conta Google' : 'Guardar acesso com Google'}</button><button class="btn sm" data-a="recsave">${LS.get('recSaved', 0) ? 'Alterar nome e frase' : 'Guardar com nome e frase'}</button></div>${LS.get('gSaved', '') ? `<small data-t style="display:block;margin-top:.4rem">${tx('Acesso guardado na conta Google {a}', { a: `<span data-notr>${esc(LS.get('gSaved', ''))}</span>` })}.</small>` : LS.get('recSaved', 0) ? '' : '<small style="display:block;margin-top:.4rem">Sem isto, se perderes o telemóvel e os convites, não há forma de voltar aos registos.</small>'}` : ''}
    <small style="display:block;margin-top:.6rem">Os registos saem deste telemóvel cifrados: o servidor não os consegue ler. Quem tiver o convite consegue, por isso envia-o por um canal privado.</small>
    <div class="row" style="margin-top:.7rem;flex-wrap:wrap"><button class="btn sm" data-a="unsync">Desligar este telemóvel</button><button class="btn sm" data-a="famdelete">Apagar a família do servidor</button></div>${ghWasHtml()}${cloudEraseHtml()}`;
  return `<p>Os dados estão guardados só neste telemóvel. Cria uma família para os partilhar com outro telemóvel, sem contas.</p>
    <button class="btn pri wide" data-a="famnew">Criar família</button>
    <label class="f" style="margin-top:.9rem"><span>Ou cola um convite</span><input type="text" id="sy-code" placeholder="AF2…" autocomplete="off" autocapitalize="off"></label><button class="btn sm pri" data-a="usecode">Entrar na família</button><div class="row" style="margin-top:.6rem;flex-wrap:wrap"><button class="btn sm" data-a="gget">Recuperar com Google</button><button class="btn sm" data-a="recget">Recuperar com nome e frase</button></div>${cloudEraseHtml()}`;
}
// what stays on the server besides the family, and how to delete each (version 102): the Google account made by
// "Guardar acesso com Google" and the access saved with a name and a phrase. Shown with or without a family on this phone.
function cloudEraseHtml() {
  return `<details style="margin-top:1rem"><summary class="mute">Apagar acessos de recuperação do servidor</summary>
    <p class="mute" style="margin:.5rem 0">Apagar a família não apaga estes acessos: cada um apaga-se aqui.</p>
    <div class="row" style="flex-wrap:wrap"><button class="btn sm" data-a="gdel">Apagar a conta Google do servidor</button><button class="btn sm" data-a="recdel">Apagar o acesso com nome e frase</button></div></details>`;
}
const CLOUD_ACTIONS = {
  async famnew() {
    if (syncCfg) return; if (!navigator.onLine) return toast('Sem rede');
    try { const cfg = await cloudFromSecret(cb64(crypto.getRandomValues(new Uint8Array(32)))); await cloudRpc('fam_create', { p_fam: cfg.fam, p_wkey: cfg.wk }); if (syncCfg) return; if (!cloudAttach(cfg)) { cloudRpc('fam_delete', { p_fam: cfg.fam, p_wkey: cfg.wk }).catch(() => { }); return; } toast('Família criada'); render(true); syncNow(true); }
    catch (e) { toast('Não foi possível criar a família'); }
  },
  faminvite(d) {
    if (!syncCfg || !syncCfg.cloud) return; const view = d.v === 'view' || !syncCfg.sec, code = view ? `AV2.${syncCfg.fam}.${syncCfg.enc}` : 'AF2.' + syncCfg.sec;
    openSheet(`<h3>${view ? 'Convite só para ver' : 'Convite para registar'}<button class="btn sm" data-a="close">Fechar</button></h3>
      <p class="mute">${view ? 'Quem ler este código vê os registos, sem os poder alterar.' : 'Quem ler este código passa a ver e a registar nesta família.'} Aponta a câmara do outro telemóvel, ou envia o código por um canal privado.</p>
      <div class="qr" data-notr>${qrSvg(location.origin + location.pathname + '#j=' + code, 240)}</div>
      <button class="btn wide" data-a="famcopy" data-v="${view ? 'view' : 'full'}">Copiar código</button>
      <small class="mute" style="display:block;margin-top:.7rem">Não publiques nem guardes capturas deste ecrã: o código dá acesso aos registos.</small>`);
  },
  async famcopy(d) {
    if (!syncCfg || !syncCfg.cloud) return;
    if (d.v === 'view' || !syncCfg.sec) { await copy(`AV2.${syncCfg.fam}.${syncCfg.enc}`); toast('Convite só para ver copiado'); } else { await copy('AF2.' + syncCfg.sec); toast('Convite para registar copiado'); }
  },
  async joinok(d = {}) { const c = cloudJoin.code, then = cloudJoin.then; cloudJoin.code = ''; cloudJoin.then = null; if (!c) return; cloudJoin.ok = true; cloudJoin.noGh = d.v === 'nogh'; document.body.classList.remove('open'); await cloudJoin(c, false, then); },
  async linkjoin(d) {
    const code = pendingJoin; pendingJoin = ''; if (!code) return; const view = /^AV2\./.test(code);
    if (!view && d.v && carers().includes(d.v)) { me = d.v; LS.set('me', me); }
    document.body.classList.remove('open'); cloudJoin.ok = true; await cloudJoin(code, view);
  },
  pjtry() { document.body.classList.remove('open'); return pjTry(); },
  viewapart() { if (viewCode) { const c = viewCode; viewCode = ''; babyNew({ pjoin: c, viewer: true, me: 'Visita' }); } },
  famdelete() { openSheet(`<h3>Apagar a família do servidor?<button class="btn sm" data-a="close">Fechar</button></h3><p>Os registos cifrados são apagados do servidor e os outros telemóveis deixam de sincronizar. Os registos guardados neste telemóvel mantêm-se.</p><button class="btn red wide" data-a="famdeleteok">Apagar do servidor</button>`); },
  async famdeleteok() {
    // the key of this phone comes from the family's own secret: when the server does not know it, the family is no longer
    // there (deleted before and the answer was lost, or deleted on the other phone)
    try { let gone = false; try { await cloudRpc('fam_delete', { p_fam: syncCfg.fam, p_wkey: syncCfg.wk }); } catch (e) { if (!e.forbidden || !syncCfg.sec) throw e; gone = true; } LS.set('famWas', syncCfg.fam); syncCfg = null; LS.set('sync', null); syncSt.err = ''; document.body.classList.remove('open'); render(true); toast(gone ? 'Esta família já não existe no servidor' : 'Família apagada do servidor'); }
    catch (e) { toast('Não foi possível apagar: ' + (!navigator.onLine ? 'sem ligação' : e.status || e.code ? e.message : 'tenta de novo')); }
  }
};
// The warning shown before joining a family when this phone already has something of a baby.
function joinWarnHtml() {
  const cur = bkBabyOf(recs.get('settings')), who = nameHtml(cur.name || 'Bebé') + (cur.dob ? ' <span class="nw">(' + esc(babyWhen(cur.dob)) + ')</span>' : '');
  return `<div class="alert amber" id="join-warn"><b>${tr('Este telemóvel já tem dados de um bebé.')}</b><span data-t>${tx('Ao entrar, os registos de {a} juntam-se aos da família e passam a ser partilhados com todas as pessoas dela. O nome e a data de nascimento passam a ser os da família, e também a lista de medicamentos e as pessoas que registam.', { a: who })}</span></div><p class="mute">${tr('Se a família for de outro bebé, os registos dos dois ficam juntos e não se separam depois. Nesse caso, adiciona primeiro um bebé novo (toca no nome do bebé, em Hoje, e depois em «+ Adicionar bebé») e entra na família nesse bebé.')}</p>`;
}
// "Só ver" on a phone that already has a baby: leaving the read-only mode deletes what is on the profile, so the two are
// never put together. The other family opens as another baby of this phone.
let viewCode = '';
function viewApart(code) {
  viewCode = code; const cur = bkBabyOf(recs.get('settings')), full = profIds().length >= 6;
  openSheet(`<h3>Ver os registos desta família?<button class="btn sm" data-a="close">Agora não</button></h3><div class="alert amber" id="join-warn"><b>${tr('Este telemóvel já tem dados de um bebé.')}</b><span data-t>${tx('Os registos de {a} não se misturam com os desta família: ela abre à parte, como outro bebé, e trocas entre os dois no nome do topo.', { a: nameHtml(cur.name || 'Bebé') })}</span></div>${full ? '<p>Este telemóvel já tem 6 bebés. Remove um para poderes ver esta família.</p>' : '<button class="btn pri wide" data-a="viewapart">Abrir à parte</button>'}`);
}
// Join with a code. Returns true when the code was a family code (valid or not), so the caller stops there.
// onJoin runs only once this phone is really in the family (not when the warning stops it, nor on an error).
// the family was deleted: stays on the screen until it is read, and says what can still be done
function goneSheet() {
  toastOff(); openSheet(`<h3>Esta família já não existe no servidor<button class="btn sm" data-a="close">Fechar</button></h3><p>Foi apagada, por isso não há registos para trazer. Este telemóvel não mudou nada.</p><p>Se outro telemóvel ainda tiver os registos, cria lá uma família nova e entra com o convite. Se tiveres uma cópia de segurança, podes repô-la.</p><div class="row"><button class="btn" data-a="bkopen">Cópia de segurança cifrada</button></div>`);
}
async function cloudJoin(code, asViewer, onJoin) {
  const ok = cloudJoin.ok, noGh = cloudJoin.noGh; cloudJoin.ok = cloudJoin.noGh = false; // a confirmation counts for this one call only, whatever happens next
  const c = cloudParse(code); if (!c) return false;
  if (!cloudOn()) { toast('Esse código não é válido'); return true; }
  const had = syncCfg, cfg = c.sec ? await cloudFromSecret(c.sec) : { cloud: 1, repo: 'família', fam: c.fam, enc: c.enc };
  if (asViewer) delete cfg.wk, delete cfg.sec;
  try { await cloudRpc('rec_pull', { p_fam: cfg.fam, p_since: 1e15 }); } catch (e) { toast('Sem ligação ao servidor'); return true; }
  if (syncCfg !== had && famKey(syncCfg) !== famKey(had)) { toast('Este telemóvel já está ligado a uma família'); return true; } // made or joined while the server was answering
  if (!asViewer && !cfg.wk) { toast('Esse convite é só para ver'); return true; }
  if (!asViewer && !ok && bkHasData()) {
    cloudJoin.code = code; cloudJoin.then = onJoin || null; toastOff(); openSheet(`<h3>Entrar nesta família?<button class="btn sm" data-a="close">Agora não</button></h3>${joinWarnHtml()}<div class="row"><button class="btn" data-a="close">Não entrar</button><button class="btn pri" data-a="joinok" style="background:var(--red)">Entrar mesmo assim</button></div>`); return true;
  }
  if (asViewer && bkHasData() && !(VIEWER() && ghOld())) { viewApart(code); return true; }
  // an empty answer is also what a family that was deleted gives: only a write says whether it is there (nothing is sent)
  if (!asViewer) { try { await cloudRpc('rec_push', { p_fam: cfg.fam, p_wkey: cfg.wk, p_rows: [] }); } catch (e) { if (e.forbidden) goneSheet(); else toast('Sem ligação ao servidor'); return true; }
    if (syncCfg !== had && famKey(syncCfg) !== famKey(had)) { toast('Este telemóvel já está ligado a uma família'); return true; } }
  // The family's baby profile wins over whatever was typed on this phone before joining.
  // Leaving the old GitHub sync for a family that already exists: one last read (a failure is told, not swallowed), and
  // when the family has records of this same baby, this phone's profile is not older by definition: the newest one wins.
  let same = false;
  if (ghOld() && !asViewer) {
    if (!noGh) try { await ghPullAll(); } catch (e) { cxE('SYNC-008', e, { f: 'ler' }); cloudJoin.code = code; cloudJoin.then = onJoin || null; ghMoveSheet('joingh', ghErr(e)); return true; }
    try { same = await famHasMine(cfg); } catch (e) { toast('Sem ligação ao servidor'); return true; }
  }
  // (another window open waits, and then takes both from the phone: it must not put its own profile back)
  hold(true); const st = recs.get('settings'); const stU = st && st.u; if (st && !same) { diskIn('core'); st.u = 1; recs.set('settings', st); persist('core'); }
  if (!cloudAttach(cfg)) { if (st && !same) { st.u = stU; persist('core'); } hold(false); render(true); return true; }
  hold(false); if (onJoin) onJoin();
  if (asViewer) { dirty.clear(); LS.set('viewer', true); me = 'Visita'; LS.set('me', me); tab = 'home'; document.body.classList.remove('open'); }
  else toast('Ligado');
  render(true); syncNow(true); return true;
}

// ---------- recovery: get the family back on a new phone ----------
// A user name and a phrase are stretched on the phone (PBKDF2, 600 000 rounds). Half of the result names the
// vault entry, the other half encrypts the family secret. The server learns neither the name nor the phrase.
const REC_MIN = 12;
// the other babies of this phone whose access is this one (accesses saved up to 101 have no id: known by the family)
const recOthers = (id, sec) => ['', '2', '3', '4', '5', '6', '7', '8', '9'].filter(p => p !== PROFILE && !DEMO).map(p => LS_BASE + p + ':').filter(k => { try { const r = JSON.parse(localStorage.getItem(k + 'recId') || '""'), c = JSON.parse(localStorage.getItem(k + 'sync') || 'null'), s = JSON.parse(localStorage.getItem(k + 'recSaved') || '0'); return !!s && (r ? r === id : !!sec && !!c && c.sec === sec); } catch (e) { return false; } });
async function recKeys(user, phrase) {
  const base = await crypto.subtle.importKey('raw', cu8(phrase.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: cu8('diario-bebe:rec:v1:' + user.normalize('NFKC').trim().toLowerCase()), iterations: 600000 }, base, 512));
  return { id: chex(await crypto.subtle.digest('SHA-256', bits.subarray(0, 32))), key: await crypto.subtle.importKey('raw', bits.subarray(32), 'AES-GCM', false, ['encrypt', 'decrypt']) };
}
function recFormHtml(mode) {
  return `<label class="f"><span>Nome de utilizador ou email</span><input type="text" id="rec-user" autocomplete="username" autocapitalize="off" maxlength="80"></label>
    <label class="f"><span>Frase de recuperação (pelo menos ${REC_MIN} caracteres)</span><input type="password" id="rec-pass" autocomplete="${mode === 'save' ? 'new-password' : 'current-password'}" maxlength="200"></label>
    ${mode === 'save' ? '<label class="f"><span>Repete a frase</span><input type="password" id="rec-pass2" autocomplete="new-password" maxlength="200"></label>' : ''}`;
}
Object.assign(CLOUD_ACTIONS, {
  recsave() { openSheet(`<h3>Guardar acesso de recuperação<button class="btn sm" data-a="close">Fechar</button></h3><p class="mute">Serve para recuperar a família num telemóvel novo. A frase não sai deste telemóvel e ninguém a consegue repor: se a esqueceres, este acesso deixa de funcionar.</p>${recFormHtml('save')}<button class="btn pri wide" data-a="recsaveok">Guardar</button><small class="mute" style="display:block;margin-top:.7rem">Usa uma frase comprida que não uses noutro lado, por exemplo quatro palavras ao acaso. Um gestor de palavras-passe pode guardá-la.</small>`); },
  async recsaveok() {
    const u = $('#rec-user').value.trim(), p = $('#rec-pass').value;
    if (!syncCfg || !syncCfg.sec) return; if (u.length < 3) return toast('Indica um nome de utilizador');
    if (p.length < REC_MIN) return toast(`A frase precisa de pelo menos ${REC_MIN} caracteres`); if (p !== $('#rec-pass2').value) return toast('As duas frases não coincidem');
    toast('A preparar…'); const sec0 = syncCfg.sec;
    try { const k = await recKeys(u, p), iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k.key, cu8(syncCfg.sec))), o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12);
      // the same name and phrase can already hold the access of another family (the other baby of this phone): it is not replaced
      if (k.id !== LS.get('recId', '')) { const x = await cloudRpc('vault_get', { p_id: k.id }); if (x) { let s = ''; try { const v = cunb64(x); s = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: v.subarray(0, 12) }, k.key, v.subarray(12))); } catch (e) { } if (s !== syncCfg.sec) { toastOff(); const old = $('#rec-err'), btn = $('#sheet [data-a="recsaveok"]'); if (old) old.remove(); if (btn) { const d = document.createElement('div'); d.className = 'alert amber'; d.id = 'rec-err'; d.setAttribute('role', 'alert'); d.textContent = tr('Este nome e esta frase já guardam o acesso de outra família. Usa outro nome ou outra frase.'); btn.before(d); } return; } } }
      // noted before it is sent: when the answer is lost the access can be on the server, and it goes when another one is saved
      const tried = LS.get('recTry', []); LS.set('recTry', [...new Set([...tried, k.id])]); await cloudRpc('vault_put', { p_id: k.id, p_blob: cb64(o) });
      if (!syncCfg || syncCfg.sec !== sec0) return toast('O acesso ficou guardado, mas é da família anterior');
      // "Alterar": the access before this one goes, or it is said that it stays (made by a version that did not keep which it was, or no answer)
      const was = LS.get('recId', ''), had = LS.get('recSaved', 0); let stays = !!had && !was; const left = []; for (const id of new Set([was, ...tried])) if (id && id !== k.id && !recOthers(id).length) try { await cloudRpc('vault_del', { p_id: id }); } catch (e) { stays = true; left.push(id); } LS.set('recTry', left);
      LS.set('recId', k.id); LS.set('recSaved', Date.now()); render(true); toastOff(); openSheet(`<h3>Acesso de recuperação guardado<button class="btn sm" data-a="close">Fechar</button></h3><p>Para recuperar num telemóvel novo vais precisar de duas coisas:</p><ul class="news"><li>O nome de utilizador: <b data-notr>${esc(u)}</b></li><li>A frase que acabaste de escolher</li></ul><p class="mute">Aponta a frase num sítio seguro, por exemplo num gestor de palavras-passe ou num papel guardado em casa. Ninguém a consegue repor.</p>${stays ? `<p class="mute" id="rec-old">${tr('Se o nome ou a frase mudaram, o acesso anterior continua no servidor e a funcionar. Para o apagar: «Apagar acessos de recuperação do servidor», com o nome e a frase antigos.')}</p>` : ''}`); }
    catch (e) { toast('Não foi possível guardar: ' + (navigator.onLine ? 'tenta de novo' : 'sem rede')); }
  },
  recget() { openSheet(`<h3>Recuperar família<button class="btn sm" data-a="close">Fechar</button></h3><p class="mute">Indica o nome e a frase que guardaste no outro telemóvel.</p>${recFormHtml('get')}<button class="btn pri wide" data-a="recgetok">Recuperar</button>`); },
  async recgetok() {
    const u = $('#rec-user').value.trim(), p = $('#rec-pass').value; if (u.length < 3 || p.length < REC_MIN) return toast('Nome ou frase incorretos');
    toast('A procurar…');
    try { const k = await recKeys(u, p); let blob; try { blob = await cloudRpc('vault_get', { p_id: k.id }); } catch (e) { return toast(navigator.onLine ? 'Não foi possível perguntar ao servidor. Tenta de novo daqui a pouco.' : 'Sem rede'); }
      if (!blob) return toast('Nome ou frase incorretos');
      const b = cunb64(blob), sec = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, k.key, b.subarray(12)));
      document.body.classList.remove('open'); if (!await cloudJoin('AF2.' + sec, false, () => { LS.set('recSaved', Date.now()); LS.set('recId', k.id); })) toast('Nome ou frase incorretos'); }
    catch (e) { toast(navigator.onLine ? 'Nome ou frase incorretos' : 'Sem rede'); }
  }
});

// ---------- invite opened from a QR code or link: .../#j=AF2... ----------
let pendingJoin = '';
// a family to see that is still to open (viewApart): read-only from the start, and tried again until it is in
const pjDrop = () => { try { localStorage.removeItem(LS.pre + 'pjoin'); } catch (e) { } };
async function pjTry() {
  const pj = LS.get('pjoin', ''); if (!pj || syncCfg) return; await cloudJoin(pj, true, pjDrop);
  if (LS.get('pjoin', '') && !syncCfg && !document.body.classList.contains('open')) { toastOff(); openSheet(`<h3>${tr('Ainda sem ligação à família')}<button class="btn sm" data-a="close">${tr('Fechar')}</button></h3><p id="pj-wait">${tr('Os registos aparecem aqui assim que houver ligação ao servidor. O convite fica guardado neste telemóvel.')}</p><button class="btn pri wide" data-a="pjtry">${tr('Tentar outra vez')}</button>`); }
}
addEventListener('online', () => { if (LS.get('pjoin', '') && !syncCfg) { document.body.classList.remove('open'); pjTry(); } });
function joinFromLink() {
  const pj = LS.get('pjoin', ''); // a family to see, opened as another baby (viewApart); tried again until it is in
  if (pj) { if (syncCfg || !cloudParse(pj)) pjDrop(); else { pjTry(); return true; } }
  const m = /^#j=(A[FV]2\.[\w.-]{40,120})$/.exec(location.hash); if (!m) return false;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
  if (DEMO || !cloudOn() || !cloudParse(m[1])) return false;
  if (syncCfg && syncCfg.cloud) { toast('Este telemóvel já está ligado a uma família'); return false; }
  if (/^AV2\./.test(m[1]) && bkHasData() && !(VIEWER() && ghOld())) { viewApart(m[1]); return true; }
  pendingJoin = m[1]; const view = /^AV2\./.test(m[1]), warn = !view && bkHasData();
  openSheet(`<h3>${view ? 'Ver os registos desta família?' : 'Entrar nesta família?'}<button class="btn sm" data-a="close">Agora não</button></h3>
    <p class="mute">${view ? 'Vais poder ver o dia e o histórico, sem registar.' : 'Este telemóvel passa a partilhar os registos com a família que te convidou.'} Aceita só se o convite veio de alguém que conheces.</p>
    ${warn ? joinWarnHtml() : ''}
    ${view ? '<button class="btn pri wide" data-a="linkjoin">Ver registos</button>' : me ? (warn ? '<div class="row"><button class="btn" data-a="close">Não entrar</button><button class="btn pri" data-a="linkjoin" style="background:var(--red)">Entrar mesmo assim</button></div>' : '<button class="btn pri wide" data-a="linkjoin">Entrar na família</button>') : `<div class="f"><span>${warn ? 'Para entrar mesmo assim: quem está a registar?' : 'Quem está a registar?'}</span></div><div class="row">${['Pai', 'Mãe'].map(n => `<button class="btn xl" style="--c:var(--sleep)" data-a="linkjoin" data-v="${n}">${n}</button>`).join('')}</div>${warn ? '<button class="btn wide apart" data-a="close">Não entrar</button>' : ''}`}`);
  return true;
}

// ---------- Google: identifies the person for recovery ----------
// Sign-in is done by the Supabase Auth server (PKCE, no library). The vault entry is tied to the Google account,
// and the family secret inside it is encrypted on the phone with a short phrase, salted with the account id.
// new phrases need 12 characters (an attacker with the database could try short ones offline);
// phrases saved before, with 8 to 11, still open
const G_MIN = 12, G_OLD = 8;
let gTok = null, gBlob = null;
async function gStart(after) {
  if (DEMO) return toast('Não disponível na demonstração'); // Google would create the account and come back to the real app
  if (!navigator.onLine) return toast('Sem rede');
  const ver = cb64(crypto.getRandomValues(new Uint8Array(32))), ch = cb64(await crypto.subtle.digest('SHA-256', cu8(ver)));
  LS.set('gpend', { ver, after, t: Date.now() });
  location.href = `${CLOUD.url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin + location.pathname)}&code_challenge=${ch}&code_challenge_method=s256&prompt=select_account`; // always asks which account: the wrong one is not taken again by itself
}
// Called at start-up. Returns true when it takes over the start-up (coming back from Google).
function googleReturn() {
  const q = new URLSearchParams(location.search), code = q.get('code'), err = q.get('error') || /error=/.test(location.hash);
  if (!code && !err) return false;
  ['code', 'error', 'error_code', 'error_description', 'state'].forEach(k => q.delete(k));
  try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '')); } catch (e) { }
  const p = LS.get('gpend', null); LS.set('gpend', null);
  if (err || !code || !p || !p.ver || Date.now() - p.t > 15 * 60e3 || !cloudOn()) { setTimeout(() => toast('O início de sessão com o Google não foi concluído'), 300); return false; }
  gExchange(code, p); return true;
}
async function gExchange(code, p) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 15e3); // a server that never answers is an answer too
  try {
    const r = await fetch(`${CLOUD.url}/auth/v1/token?grant_type=pkce`, { method: 'POST', cache: 'no-store', headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ auth_code: code, code_verifier: p.ver }), signal: ac.signal });
    if (!r.ok) throw new Error('token ' + r.status);
    const j = await r.json(); if (!j.access_token || !j.user || !j.user.id) throw new Error('token');
    gTok = { t: j.access_token, uid: j.user.id, email: j.user.email || '' };
  } catch (e) { return toast('Não foi possível concluir o início de sessão com o Google'); } finally { clearTimeout(tm); }
  tab = 'more'; msub = 'family'; render(true);
  if (p.after === 'save') { if (syncCfg && syncCfg.sec) gSaveSheet(); }
  else if (p.after === 'del') gDelSheet();
  else gLoad();
}
async function gKey(phrase) {
  const base = await crypto.subtle.importKey('raw', cu8(phrase.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: cu8('diario-bebe:g:v1:' + gTok.uid), iterations: 600000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const gPassHtml = save => `<label class="f"><span>${save ? `Frase de proteção (pelo menos ${G_MIN} caracteres)` : 'Frase de proteção'}</span><input type="password" id="g-pass" autocomplete="${save ? 'new-password' : 'current-password'}" maxlength="200"></label>${save ? '<label class="f"><span>Repete a frase</span><input type="password" id="g-pass2" autocomplete="new-password" maxlength="200"></label>' : ''}`;
const gSwap = after => `<button class="btn wide apart" data-a="gswap" data-v="${after}">Usar outra conta Google</button>`; // signed in with the wrong one
function gSaveSheet() {
  openSheet(`<h3>Guardar acesso com Google<button class="btn sm" data-a="close">Fechar</button></h3>
    <p class="mute"><span data-t>${tx('Conta: {a}', { a: '<b>' + esc(gTok.email) + '</b>' })}</span></p><p class="mute">Escolhe uma frase fácil de lembrar e difícil de adivinhar: o acesso fica guardado nesta conta, cifrado com a frase, e ninguém o consegue ler sem as duas.</p>
    ${gPassHtml(true)}<button class="btn pri wide" data-a="gsaveok">Guardar</button><p class="mute" style="margin-top:.6rem">${tr('O início de sessão já criou a conta no servidor. Se desistires, podes apagá-la em Mais › Família e partilha.')}</p>${gSwap('save')}`);
  // one account holds one access: said before it replaces another one (another baby, or saved on another phone). Asked
  // again on Guardar when there was no answer yet (gHolds)
  gAsk = ''; gHolds().catch(() => { });
}
let gAsk = ''; // the account whose answer is already on the sheet
async function gHolds() { // true: it holds an access, and the sheet did not say it yet
  const em = gTok.email || 'Google'; if (gAsk === em) return false; const b = await cloudRpc('gvault_get', {}, gTok.t); if (!gTok || (gTok.email || 'Google') !== em || gAsk === em) return false;
  if (b && b.slice(-24) === LS.get('gMine', '')) { gAsk = em; return false; } // the one this phone saved there
  { const e = $('#g-pass'); if (e && $('#sheet [data-a="gsaveok"]')) gAsk = em; if (b && gAsk) { const d = document.createElement('div'); d.className = 'alert amber'; d.id = 'g-exists'; const maybe = !LS.get('gMine', '') && !!LS.get('gSaved', '') && !gOtherAcc(em); /* saved by 101, which did not note which one it was */ d.innerHTML = `<b>${tr('Esta conta já guarda o acesso de uma família.')}</b>${tr(maybe ? 'Se for o desta, podes guardar por cima. Se for de outra família, é substituído.' : 'Só cabe um. Se guardares este, o anterior é substituído. Para outro bebé, usa outra conta Google ou «Guardar com nome e frase».')}`; e.closest('label').before(d); return true; } }
  return false;
}
// the mark "saved in this account" of the other babies of this phone (the account is one for all)
function gUnmark(em, sec) {
  for (const p of ['', '2', '3', '4', '5', '6', '7', '8', '9']) { if (p === PROFILE || DEMO) continue; const k = LS_BASE + p + ':';
    try { const v = JSON.parse(localStorage.getItem(k + 'gSaved') || '""'), c = JSON.parse(localStorage.getItem(k + 'sync') || 'null'); if (v && v.toLowerCase() === String(em || 'Google').toLowerCase() && !(sec && c && c.sec === sec)) localStorage.setItem(k + 'gSaved', '""'); } catch (e) { } }
}
async function gLoad() {
  try { gBlob = await cloudRpc('gvault_get', {}, gTok.t); } catch (e) { if (e.status === 401 && e.code !== '42501') { gTok = null; return toast('A sessão expirou: inicia sessão outra vez'); } return toast('Não foi possível ler a conta Google'); }
  if (!gBlob) return openSheet(`<h3>Nada guardado<button class="btn sm" data-a="close">Fechar</button></h3><p data-t>${tx('A conta {a} não tem nenhuma família guardada', { a: '<b>' + esc(gTok.email) + '</b>' })}.</p><p class="mute">No telemóvel que já tem a família, vai a Mais › Família e partilha e toca em "Guardar acesso com Google".</p><p class="mute" id="g-made">${tr('O início de sessão criou esta conta no servidor. Se não a vais usar, podes apagá-la.')}</p><button class="btn red wide" data-a="gdel">Apagar a conta Google do servidor</button>${gSwap('get')}`);
  openSheet(`<h3>Recuperar com Google<button class="btn sm" data-a="close">Fechar</button></h3><p class="mute"><span data-t>${tx('Conta: {a}', { a: '<b>' + esc(gTok.email) + '</b>' })}</span></p><p class="mute">Indica a frase que escolheste ao guardar.</p>${gPassHtml(false)}<button class="btn pri wide" data-a="ggetok">Recuperar</button>${gSwap('get')}`);
}
// deleting the account made by the Google sign-in: the saved access and the user itself (email, name, Google id)
const gOtherAcc = em => { const s = LS.get('gSaved', ''); return !!s && s.toLowerCase() !== String(em || 'Google').toLowerCase(); };
// the other babies of this phone whose access is saved in this account
const gBabies = em => profIds().filter(p => { if (p === PROFILE || DEMO) return false; try { const v = JSON.parse(localStorage.getItem(LS_BASE + p + ':gSaved') || '""'); return !!v && v.toLowerCase() === String(em || 'Google').toLowerCase(); } catch (e) { return false; } }).map(p => profName(p));
function gDelSheet() {
  const babies = gBabies(gTok.email);
  openSheet(`<h3>Apagar a conta Google do servidor?<button class="btn sm" data-a="close">Fechar</button></h3>
    <p>Conta: <b data-notr>${esc(gTok.email)}</b></p>${gOtherAcc(gTok.email) ? `<div class="alert amber" id="g-other"><b>Não é a conta onde este telemóvel guardou o acesso</b><span data-t>${tx('O acesso desta família está guardado em {a}. Se continuares, é apagada a conta {b}, e a outra fica como está.', { a: esc(LS.get('gSaved', '')), b: esc(gTok.email) })}</span></div>` : ''}
    ${babies.length ? `<div class="alert amber" id="g-babies"><b>${tr(babies.length > 1 ? 'Esta conta guarda o acesso de outros bebés deste telemóvel' : 'Esta conta guarda o acesso de outro bebé deste telemóvel')}</b><span data-t>${tx(babies.length > 1 ? 'Se a apagares, as famílias de {a} deixam de se poder recuperar com o Google.' : 'Se a apagares, a família de {a} deixa de se poder recuperar com o Google.', { a: babies.map(nameHtml).join(', ') })}</span></div>` : ''}
    <p>É apagado do servidor o acesso de recuperação guardado nesta conta e a própria conta (o email e o que o Google entregou quando iniciaste sessão). Deixa de ser possível recuperar a família com o Google.</p>
    <p class="mute">Os registos deste telemóvel e a família não mudam. A tua conta Google continua a existir no Google; lá, em «Apps e serviços de terceiros», podes tirar a ligação a esta app.</p>
    <button class="btn red wide" data-a="gdelok">Apagar a conta do servidor</button>${gSwap('del')}`);
}
Object.assign(CLOUD_ACTIONS, {
  gdel() { if (!cloudOn()) return; if (gTok) return gDelSheet();
    openSheet(`<h3>Apagar a conta Google do servidor<button class="btn sm" data-a="close">Fechar</button></h3><p>Para apagar a conta, o servidor tem de saber que és tu: inicia sessão com a mesma conta Google. A seguir, a app pede-te para confirmar.</p><p class="mute">Iniciar sessão cria a conta no servidor, se ainda não existir. Se desistires a meio, ela fica lá até a apagares aqui.</p><button class="btn pri wide" data-a="gdelgo">Iniciar sessão com o Google</button>`); },
  gdelgo() { gStart('del'); },
  gswap(d) { gTok = null; gBlob = null; gStart(['save', 'del', 'get'].includes(d.v) ? d.v : 'get'); },
  async gdelok() {
    if (!gTok) return; const em = gTok.email; toast('A apagar…');
    try { await cloudRpc('gaccount_del', {}, gTok.t); }
    catch (e) {
      if (e.status === 401 && e.code !== '42501') { gTok = null; toast('A sessão expirou: inicia sessão outra vez'); return CLOUD_ACTIONS.gdel(); } // an expired session no longer leaves the button stuck
      const m = e.code === 'PGRST202' || e.code === '42501' ? e.message : e.code === 'TIMEOUT' ? 'O servidor não respondeu a tempo. Tenta de novo: se a conta já tiver sido apagada, a app diz.' : 'Não foi possível apagar: ' + (navigator.onLine ? 'tenta de novo' : 'sem rede');
      const btn = $('#sheet [data-a="gdelok"]'); if (btn) { const old = $('#g-err'); if (old) old.remove(); const d = document.createElement('div'); d.className = 'alert amber'; d.id = 'g-err'; d.setAttribute('role', 'alert'); d.textContent = tr(m); btn.before(d); return toastOff(); } // it stays on the sheet: a toast is gone in seconds
      return toast(m);
    }
    const other = gOtherAcc(em), had = !!LS.get('gSaved', '') && !other, babies = gBabies(em); gTok = null; gBlob = null; gUnmark(em); if (!other) LS.set('gSaved', ''); render(true);
    toastOff(); openSheet(`<h3>Conta apagada<button class="btn sm" data-a="close">Fechar</button></h3><p data-t id="g-gone">${tx('A conta {a} e o acesso de recuperação guardado nela foram apagados do servidor.', { a: `<b data-notr>${esc(em)}</b>` })}</p>${other ? `<p class="mute" data-t>${tx('O acesso desta família continua guardado em {a}, que não foi apagada.', { a: esc(LS.get('gSaved', '')) })}</p>` : had && syncCfg && syncCfg.sec && !LS.get('recSaved', 0) ? '<p class="mute">Esta família ficou sem acesso de recuperação: se perderes o telemóvel e os convites, não há forma de voltar aos registos.</p>' : ''}${babies.length ? `<p class="mute" data-t>${tx(babies.length > 1 ? 'As famílias de {a} já não se podem recuperar com o Google. Abre cada um destes bebés e guarda outra vez o acesso.' : 'A família de {a} já não se pode recuperar com o Google. Abre esse bebé e guarda outra vez o acesso dela.', { a: babies.map(nameHtml).join(', ') })}</p>` : ''}`);
  },
  // the access saved with a name and a phrase: only who knows both can delete it (the server knows neither)
  recdel() { openSheet(`<h3>Apagar o acesso com nome e frase<button class="btn sm" data-a="close">Fechar</button></h3><p class="mute">Indica o nome e a frase que guardaste. O acesso é apagado do servidor e deixa de servir para recuperar a família.</p>${recFormHtml('get')}<button class="btn red wide" data-a="recdelok">Apagar do servidor</button>`); },
  async recdelok() {
    const u = $('#rec-user').value.trim(), p = $('#rec-pass').value; if (u.length < 3 || p.length < REC_MIN) return toast('Nome ou frase incorretos');
    toast('A procurar…');
    try { const k = await recKeys(u, p), blob = await cloudRpc('vault_get', { p_id: k.id }), here = LS.get('recId', '') === k.id, forget = () => { LS.set('recSaved', 0); LS.set('recId', ''); };
      LS.set('recTry', LS.get('recTry', []).filter(x => x !== k.id));
      if (!blob) { const O = recOthers(k.id); if (!here && !O.length) return toast('Nome ou frase incorretos'); // it was here and is gone: deleted before, and the answer was lost
        O.forEach(p => { localStorage.setItem(p + 'recSaved', '0'); localStorage.setItem(p + 'recId', '""'); }); if (here) forget(); render(true); toastOff();
        return openSheet(`<h3>Acesso apagado<button class="btn sm" data-a="close">Fechar</button></h3><p id="rec-gone" role="status">${tr('Este acesso já não existe no servidor')}.</p>`); }
      let sec = null; try { const b = cunb64(blob); sec = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, k.key, b.subarray(12))); } catch (e) { }
      await cloudRpc('vault_del', { p_id: k.id }); recOthers(k.id, sec).forEach(p => { localStorage.setItem(p + 'recSaved', '0'); localStorage.setItem(p + 'recId', '""'); }); // the other baby of this phone goes back to the warning that it has no recovery
      const fam = !!(syncCfg && syncCfg.sec && sec === syncCfg.sec), rid = LS.get('recId', ''), old = fam && !!rid && rid !== k.id, mine = fam && !old; if (mine) forget();
      else if (!syncCfg && (here || sec && !LS.get('recId', '') && (await cloudFromSecret(sec)).fam === LS.get('famWas', ''))) forget(); // not connected now: if this phone goes back to the family, it knows it has no recovery
      render(true); toastOff(); const said = mine || !syncCfg || !syncCfg.sec ? 'Acesso apagado do servidor' : old ? 'Acesso antigo apagado do servidor. O acesso atual desta família continua guardado' : sec === null ? 'Acesso apagado do servidor. O acesso desta família continua guardado' : 'Acesso apagado do servidor. Era de outra família: o acesso desta continua guardado';
      openSheet(`<h3>Acesso apagado<button class="btn sm" data-a="close">Fechar</button></h3><p id="rec-gone" role="status">${tr(said)}.</p>`); } // it stays on the sheet: a toast is gone in seconds
    catch (e) { toast(navigator.onLine ? 'Não foi possível apagar: tenta de novo' : 'Sem rede'); }
  },
  gsave() { if (!syncCfg || !syncCfg.sec) return; if (gTok) gSaveSheet(); else gStart('save'); },
  gget() { if (syncCfg) return toast('Este telemóvel já está ligado a uma família'); if (gTok) gLoad(); else gStart('get'); },
  async gsaveok() {
    const p = $('#g-pass').value; if (!gTok || !syncCfg || !syncCfg.sec) return;
    if (p.length < G_MIN) return toast(`A frase precisa de pelo menos ${G_MIN} caracteres`); if (p !== $('#g-pass2').value) return toast('As duas frases não coincidem');
    toast('A preparar…'); const was = LS.get('gSaved', ''), old = gOtherAcc(gTok.email) ? was : '', sec0 = syncCfg.sec;
    try { if (await gHolds()) { toastOff(); const w = $('#g-exists'); if (w) w.scrollIntoView({ block: 'center' }); return; } // read first, then Guardar again
      const k = await gKey(p), iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, cu8(syncCfg.sec))), o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12);
      await cloudRpc('gvault_put', { p_blob: cb64(o) }, gTok.t); if (!syncCfg || syncCfg.sec !== sec0) return toast('O acesso ficou guardado, mas é da família anterior');
      LS.set('gSaved', gTok.email || 'Google'); LS.set('gMine', cb64(o).slice(-24)); gUnmark(gTok.email, syncCfg.sec); render(true); toastOff();
      openSheet(`<h3>Acesso guardado<button class="btn sm" data-a="close">Fechar</button></h3><p data-t>${tx('Num telemóvel novo: Mais › Família e partilha, "Recuperar com Google", a conta {a} e a frase que acabaste de escolher', { a: `<b data-notr>${esc(gTok.email)}</b>` })}.</p><p class="mute">Ninguém consegue repor a frase. Aponta-a num sítio seguro.</p>${old && old !== 'Google' ? `<p class="mute" id="g-old" data-t>${tx('O acesso guardado em {a} continua no servidor e a funcionar. Para o apagar: «Apagar a conta Google do servidor», com essa conta.', { a: `<b data-notr>${esc(old)}</b>` })}</p>` : ''}`); }
    catch (e) { if (e.status === 401 && e.code !== '42501') { gTok = null; return toast('A sessão expirou: inicia sessão outra vez'); } toast('Não foi possível guardar: ' + (navigator.onLine ? 'tenta de novo' : 'sem rede')); }
  },
  async ggetok() {
    const p = $('#g-pass').value; if (!gTok || !gBlob) return; if (p.length < G_OLD) return toast('Frase incorreta');
    toast('A procurar…');
    try { const b = cunb64(gBlob), sec = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, await gKey(p), b.subarray(12)));
      document.body.classList.remove('open'); const em = gTok.email || 'Google', mine = gBlob.slice(-24); if (!await cloudJoin('AF2.' + sec, false, () => { LS.set('gSaved', em); LS.set('gMine', mine); })) toast('Frase incorreta'); }
    catch (e) { toast(navigator.onLine ? 'Frase incorreta' : 'Sem rede'); }
  }
});

// ---------- Mais › Ajuda › Diagnóstico do servidor (version 100) ----------
// Asks the server which schema it has (schema_version() in supabase/schema.sql) and shows what is missing, by
// feature. It never blocks anything: the records stay on this phone and every feature that does not need the server
// keeps working. Nothing about the family or the records is sent or shown.
const SCHEMA_WANT = 2;
const SRV_FEATS = [['Sincronização da família', ['fam_create', 'rec_pull', 'rec_push', 'fam_delete']], ['Recuperação com nome e frase', ['vault_put', 'vault_get', 'vault_del']], ['Recuperação com Google', ['gvault_put', 'gvault_get', 'gvault_del', 'gaccount_del']], ['Ligação para o pediatra', ['share_put', 'share_get', 'share_del']]];
let srvLast = null;
// { net: 'ok' | 'offline' | 'slow' | 'error', status, v, fns, denied, old, bad, refused } ; never throws
const SRV_WAIT = 10e3; // (versão 101) a slow network does not leave the sheet in "A verificar…" for ever
async function srvCheck() {
  if (!cloudOn()) return { net: 'off' };
  if (!navigator.onLine) return { net: 'offline' };
  const bad = { net: 'ok', v: null, fns: [], denied: [], bad: true };
  try {
    let t; const j = await Promise.race([cloudRpc('schema_version', {}), new Promise((_, no) => { t = setTimeout(() => no({ slow: true }), SRV_WAIT); })]).finally(() => clearTimeout(t));
    // every field with its type: anything else is an answer not understood, never "Pronto."
    const strs = a => Array.isArray(a) && a.every(x => typeof x === 'string');
    if (!j || typeof j !== 'object' || typeof j.v !== 'number' || !strs(j.fns) || !strs(j.denied)) return bad;
    return { net: 'ok', v: j.v, fns: j.fns, denied: j.denied };
  } catch (e) {
    if (e && e.slow) return { net: 'slow' };
    // only PostgREST saying the function does not exist is an old schema; any other 404 (a page of a proxy) is an error
    if (e.code === 'PGRST202') return { net: 'ok', old: true, fns: [], denied: [] };
    // the server answered but does not let the app ask: the schema has to be run again
    if (e.code === '42501') return { net: 'ok', refused: true, fns: [], denied: [] };
    // any other 401 or 403 is the gateway refusing the app's key: running the schema again does not help
    if (e.status === 401 || e.status === 403) return { net: 'key', status: e.status };
    // an answer that came but is not JSON (a page of a proxy, of a portal): the server is reachable, the answer is not understood
    if (e instanceof SyntaxError) return bad;
    return e.status ? { net: 'error', status: e.status } : { net: 'offline' };
  }
}
// rows of [label, text, ok?] for the screen and for the copy
function srvRows(c) {
  const R = [];
  if (c.net === 'off') return [[tr('Servidor'), tr('Esta versão não usa servidor.'), true]];
  if (c.net === 'offline') return [[tr('Ligação'), tr('Sem ligação ao servidor. Os registos ficam neste telemóvel e sincronizam depois.'), false]];
  if (c.net === 'slow') return [[tr('Ligação'), tr('O servidor não respondeu a tempo. Tenta mais tarde.'), false]];
  if (c.net === 'key') return [[tr('Ligação'), tx('O servidor recusou a chave da app (erro {a}). Não é um problema do esquema: é a chave publicável do projeto.', { a: c.status }), false]];
  if (c.net === 'error') return [[tr('Ligação'), tx('O servidor respondeu com o erro {a}. Tenta mais tarde.', { a: c.status }), false]];
  R.push([tr('Ligação'), tr('O servidor responde.'), true]);
  if (c.old) { R.push([tr('Esquema'), tr('O servidor tem um esquema antigo, sem versão: não dá para saber o que falta.'), false]); return R; }
  if (c.refused) { R.push([tr('Esquema'), tr('O servidor não deixa a app perguntar a versão do esquema.'), false]); return R; }
  if (c.bad) { R.push([tr('Esquema'), tr('A resposta do servidor não se percebe.'), false]); return R; }
  R.push([tr('Esquema'), tx('Versão {a} (esta app espera a {b}).', { a: c.v, b: SCHEMA_WANT }), c.v >= SCHEMA_WANT]);
  for (const [name, fs] of SRV_FEATS) {
    const miss = fs.filter(f => !c.fns.includes(f)), den = fs.filter(f => c.fns.includes(f) && c.denied.includes(f));
    R.push([tr(name), miss.length ? tx('Falta no servidor: {a}', { a: miss.join(', ') }) : den.length ? tx('Sem permissão para: {a}', { a: den.join(', ') }) : tr('Pronto.'), !miss.length && !den.length]);
  }
  return R;
}
const srvNeedsFix = c => c.net === 'ok' && (c.old || c.bad || c.refused || c.v < SCHEMA_WANT || srvRows(c).some(r => !r[2]));
function srvHtml(c) {
  const rows = srvRows(c);
  return `<div class="card">${rows.map(([k, v, okk]) => `<p style="margin:.3rem 0"><b>${esc(k)}:</b> <span${okk ? '' : ' style="color:var(--amber)"'}>${okk ? '✓ ' : '⚠ '}${esc(v)}</span></p>`).join('')}</div>
    ${srvNeedsFix(c) ? `<div class="alert amber"><b>${tr('O servidor precisa de ser atualizado.')}</b>${tr('Quem gere o servidor corre o ficheiro supabase/schema.sql no SQL Editor do Supabase. Pode ser repetido sem perder dados.')}</div>` : ''}
    <p class="mute">${tr('A app continua a funcionar neste telemóvel: os registos ficam guardados aqui e o que precisa do servidor volta quando ele estiver pronto.')}</p>`;
}
// the last events of the synchronisation, from the "caixa negra"
const srvLog = () => cxAll().filter(x => cxType(x.c) === 'SYNC').slice(-10).reverse();
const srvBox = () => { const L = srvLog(); return `<h2>${tr('Últimos eventos')}</h2><div class="card" id="srvev">${L.length ? L.map(x => `<div class="kv"><span data-notr>${esc(cxWhen(x.t))} · ${esc(x.c)}${x.n > 1 ? ' ×' + x.n : ''}</span><b data-t>${esc(tr(CX_CODES[x.c][0]))}</b></div>`).join('') : `<p class="mute">${tr('Ainda não há eventos.')}</p>`}</div>`; };
Object.assign(CLOUD_ACTIONS, {
  async srvdiag() {
    openSheet(`<h3>${tr('Diagnóstico do servidor')}<button class="btn sm" data-a="close">Fechar</button></h3><div id="srvdg"><p class="mute">${tr('A verificar…')}</p></div><button class="btn wide" data-a="srvcopy">${tr('Copiar diagnóstico')}</button>`);
    srvLast = await srvCheck(); cx('SYNC-102', { x: srvLast.net, v: srvLast.v, http: srvLast.status, n: srvNeedsFix(srvLast) ? 1 : 0 });
    const el = $('#srvdg'); if (el) { el.innerHTML = srvHtml(srvLast) + srvBox(); trDom(el); }
  },
  async srvcopy() {
    const c = srvLast || await srvCheck();
    const txt = ['Diagnóstico do servidor · ' + new Date().toISOString(), 'App ' + APP_VER + ' · esquema esperado ' + SCHEMA_WANT, ...srvRows(c).map(([k, v, okk]) => `${okk ? 'ok' : '!!'} ${k}: ${v}`), 'Funções: ' + (c.fns || []).join(', '), 'Recusadas: ' + (c.denied || []).join(', ')].join('\n');
    try { await navigator.clipboard.writeText(txt); toast('Diagnóstico copiado'); } catch (e) { openSheet(`<h3>${tr('Diagnóstico do servidor')}<button class="btn sm" data-a="close">Fechar</button></h3><textarea readonly rows="12" data-notr>${esc(txt)}</textarea>`); }
  }
});

// ---------- leaving the old GitHub sync (version 103) ----------
// The old sync sends the records in clear to a private repository. It can no longer be connected; who still has it
// moves here: read the repository one last time, create a family, send every record encrypted, check on the server
// that all of them are there, and only then forget the repository and its token. Any failure leaves everything as it was.
const ghOld = () => !!(syncCfg && !syncCfg.cloud);
// GitHub also answers 404 for what the token can no longer see: only the repository itself says whether "nothing there" is true.
async function ghSeen() { const r = await gh(''); if (!r.ok) throw new Error(r.status === 401 ? 'Token rejeitado' : r.status === 404 ? 'o repositório não existe ou o token deixou de ter acesso' : 'GitHub' + ' ' + r.status); }
async function ghPullAll() {
  ghPullAll.read = '';
  const r = await gh('/contents/data'), repo = syncCfg.repo; let files = [];
  if (r.ok) files = await r.json(); else if (r.status === 404) await ghSeen(); else throw new Error(r.status === 401 ? 'Token rejeitado' : 'GitHub' + ' ' + r.status);
  const bad = []; let err = null, left = 0;
  for (const fl of files) if (/\.json$/.test(fl.name)) try { if (await pull(fl.name.slice(0, -5)) === null) throw ghStatus(404); } catch (e) { if (e instanceof SyntaxError) bad.push(fl.name); else { err = err || e; if (++left > 2) break; } } // one bad file does not leave the others behind
  cache = {}; render();
  if (err) throw err;
  if (bad.length) throw Object.assign(new Error(tx('ficheiros danificados no repositório: {a}', { a: bad.join(', ') })), { damaged: 1 });
  ghPullAll.read = repo; // everything there is known to this phone
}
const ghErr = e => e.message && !/fetch|abort|timed? ?out/i.test(e.message) ? e.message : 'sem ligação';
// the records of a baby have the same id on every phone: one in common, and the family is of this baby
// (not the vaccines and milestones the app brings, a-… and m-…: those have the same id for every baby)
async function famHasMine(cfg) {
  for (let page = 0, since = 0; page < 400; page++) {
    const rows = await cloudRpc('rec_pull', { p_fam: cfg.fam, p_since: since }); if (!rows || !rows.length) return false;
    for (const row of rows) { since = Math.max(since, row.seq); if (row.id !== 'settings' && !/^[am]-/.test(row.id) && recs.has(row.id)) return true; }
    if (rows.length < 500) return false;
  }
  return false;
}
function ghLeave() { if (!ghOld()) return; LS.set('ghWas', syncCfg.repo); LS.set('ghUnread', ghPullAll.read !== syncCfg.repo); LS.set('ghMark', null); shas = {}; LS.set('shas', {}); syncSt.run = null; syncSt.busy = false; } // an answer of GitHub still on its way no longer counts
function ghWasHtml() {
  const w = LS.get('ghWas', ''); if (!w) return '';
  if (LS.get('ghUnread', false)) return `<div class="alert amber" id="gh-was" style="margin-top:.9rem"><b>Não apagues já o repositório antigo</b><span data-t>${tx('O repositório {a} pode ter registos que este telemóvel não leu. Primeiro entra na família cifrada com o telemóvel que os enviou e confirma que estão lá todos. Só depois apaga o repositório e o token no GitHub: os registos estão lá sem cifra.', { a: esc(w) })}</span><div class="row"><button class="btn sm" data-a="ghwasok">Já apaguei</button></div></div>`;
  return `<div class="alert amber" id="gh-was" style="margin-top:.9rem"><b>O repositório antigo ainda tem os registos sem cifra</b><span data-t>${tx('Este telemóvel já não usa o repositório {a}, mas os registos continuam lá, na tua conta GitHub. A app não o consegue apagar: apaga-o no GitHub (Settings › Delete this repository) e apaga também o token.', { a: esc(w) })}</span><div class="row"><button class="btn sm" data-a="ghwasok">Já apaguei</button></div></div>`;
}
// Two parents may both press "Passar", and make two families that never meet. So the first one leaves a note in the repository
// (a date and a random number, nothing of the baby), and the second one is told to ask for an invite. GitHub refuses to
// create the same file twice, so of two at the same time only one goes on.
const GH_MARK = '/contents/passou-para-a-familia-cifrada.json';
const ghStatus = n => new Error('GitHub' + ' ' + n); // the same in every language
async function ghClaim() { // '' when this phone may go on, or when the other one began
  const mine = LS.get('ghMark', null), id = mine || chex(crypto.getRandomValues(new Uint8Array(8)));
  if (!mine) LS.set('ghMark', id); // noted before asking: an answer that is lost leaves it known as ours
  const see = async () => { const r = await gh(GH_MARK); if (r.status === 404) return null; if (!r.ok) throw ghStatus(r.status); const j = await r.json(); try { return { ...JSON.parse(b64d(j.content)), sha: j.sha }; } catch (e) { return { sha: j.sha }; } };
  let m = await see(); if (m) return m.id === id ? '' : { at: +m.at || 0 };
  const r = await gh(GH_MARK, { method: 'PUT', body: JSON.stringify({ message: 'passagem para a família cifrada', content: b64e(JSON.stringify({ id, at: Date.now() })) }) });
  if (r.status === 409 || r.status === 422) { m = await see(); return m && m.id !== id ? { at: +m.at || 0 } : ''; }
  return ''; // (a token that only reads cannot leave the note: the person is told in the sheet, as before)
}
async function ghUnclaim() { const id = LS.get('ghMark', null); if (!id || !ghOld()) return; try { const r = await gh(GH_MARK); if (r.ok) { const j = await r.json(); if (JSON.parse(b64d(j.content)).id === id) { const d = await gh(GH_MARK, { method: 'DELETE', body: JSON.stringify({ message: 'passagem desfeita', sha: j.sha }) }); if (!d.ok) return; } } LS.set('ghMark', null); } catch (e) { } } // without network it stays, and is known as ours next time
const ghLocalN = () => [...recs.values()].filter(r => r.u > 0).length;
function ghMoveSheet(st, msg) {
  const head = `<h3>Passar para a família cifrada<button class="btn sm" data-a="close">Fechar</button></h3>`;
  if (st === 'joingh') return openSheet(`<h3>Entrar nesta família?<button class="btn sm" data-a="close">Agora não</button></h3><div class="alert amber"><b>Não foi possível ler o repositório do GitHub</b><span data-t>${tx('Erro: {a}. Nada foi mudado.', { a: esc(tr(msg || '?')) })}</span></div><p class="mute">Sem essa leitura, o que outro telemóvel enviou e este ainda não recebeu fica de fora da família.</p><button class="btn pri wide" data-a="joinok">Tentar de novo</button><button class="btn wide" style="margin-top:.5rem" data-a="joinok" data-v="nogh">Entrar só com os registos deste telemóvel</button>`);
  if (st === 'other') return openSheet(`${head}<div class="alert amber" id="ghm-other"><b>Outro telemóvel já passou para a família cifrada</b><span data-t>${tx('Foi em {a}. Se este telemóvel criar outra família, os dois deixam de ver os registos um do outro.', { a: esc(msg ? new Date(msg).toLocaleString(document.documentElement.lang || 'pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '?') })}</span></div><p>Pede um convite nesse telemóvel (Mais › Família e partilha › Convidar para registar) e abre-o aqui. Os registos dos dois juntam-se, sem repetidos.</p><button class="btn pri wide" data-a="close">Vou pedir o convite</button><button class="btn wide" style="margin-top:.5rem" data-a="ghmovego" data-v="${ghMove.local ? 'local' : ''}mine">Criar outra família na mesma</button><p class="mute" id="ghm-msg" style="margin-top:.7rem"></p>`);
  if (st === 'big') return openSheet(`${head}<div class="alert amber" id="ghm-big"><b>Há registos grandes demais para o servidor</b><span data-t>${tx('{a}: têm uma imagem antiga. Nada foi mudado.', { a: esc(msg) })}</span></div><p class="mute">Podes passar na mesma: esses registos ficam guardados só neste telemóvel, e todos os outros passam.</p><button class="btn pri wide" data-a="ghmovego" data-v="${ghMove.local ? 'local' : ''}${ghMove.mine ? 'mine' : ''}big">Passar, e deixar esses só neste telemóvel</button><p class="mute" id="ghm-msg" style="margin-top:.7rem"></p>`);
  if (st === 'gh') return openSheet(`${head}<div class="alert amber"><b>Não foi possível ler o repositório do GitHub</b><span data-t>${tx('Erro: {a}. Nada foi mudado.', { a: esc(tr(msg || '?')) })}</span></div><p class="mute">Sem essa leitura, o que outro telemóvel enviou e este ainda não recebeu fica de fora da família.</p><button class="btn pri wide" data-a="ghmovego">Tentar de novo</button><button class="btn wide" style="margin-top:.5rem" data-a="ghmovego" data-v="local">Passar só com os registos deste telemóvel</button><p class="mute" id="ghm-msg" style="margin-top:.7rem"></p>`);
  if (st === 'fail') return openSheet(`${head}<div class="alert red"><b>Não foi possível passar</b><span data-t>${tx('Erro: {a}. Nada foi mudado: este telemóvel continua ligado ao GitHub.', { a: esc(tr(msg || '?')) })}</span></div><button class="btn pri wide" data-a="ghmovego">Tentar de novo</button><p class="mute" id="ghm-msg" style="margin-top:.7rem"></p>`);
  if (st === 'done') return openSheet(`${head}<div class="alert info" id="ghm-done"><b>Feito: este telemóvel está na família cifrada</b><span data-t>${tx('{a} registos enviados cifrados e confirmados no servidor. O GitHub foi desligado deste telemóvel.', { a: msg })}</span></div>${ghWasHtml()}<p>Os outros telemóveis têm de entrar na família com um convite novo:</p><div class="row" style="flex-wrap:wrap"><button class="btn sm pri" data-a="faminvite" data-v="full">Convidar para registar</button><button class="btn sm" data-a="faminvite" data-v="view">Convidar só para ver</button></div>`);
  openSheet(`${head}<p><span data-t>${tx('Este telemóvel tem {a} registos.', { a: ghLocalN() })}</span> <span>A app faz isto, por esta ordem:</span></p><p><b>Só um telemóvel passa.</b> <span>Os outros entram depois com o convite dele. Se outro já passou, pede-lhe o convite em vez de carregar aqui.</span></p><ol style="margin:.3rem 0 .8rem 1.2rem;line-height:1.5"><li>Lê uma última vez o repositório do GitHub.</li><li>Cria a família e envia todos os registos cifrados.</li><li>Confirma no servidor que estão lá todos.</li><li>Só então desliga o GitHub deste telemóvel.</li></ol><p class="mute">Se alguma coisa falhar, fica tudo como está.</p><button class="btn pri wide" data-a="ghmovego">Passar agora</button><p class="mute" id="ghm-msg" style="margin-top:.7rem"></p>`);
}
// One window at a time, and nothing left behind: the family being made is noted before it is asked for, so that one left
// by an app closed half way (or by an answer that was lost) is deleted from the server later. Never the one in use.
const ghLocked = () => { const t = LS.get('ghLock', 0); return t > 0 && Math.abs(Date.now() - t) < 90e3; };
const ghTrySet = l => LS.set('ghTry', l.length ? l : null), ghTries = () => [].concat(LS.get('ghTry', null) || []); // (one object in the first test version)
async function ghTryDrop() {
  if (!ghTries().length || !cloudOn() || !navigator.onLine) return;
  for (const t of ghTries()) {
    if (!(syncCfg && syncCfg.fam === t.fam)) try { await cloudRpc('fam_delete', { p_fam: t.fam, p_wkey: t.wk }); } catch (e) { if (!e.forbidden) continue; } // forbidden: the server does not have it
    ghTrySet(ghTries().filter(x => x.fam !== t.fam));
  }
}
addEventListener('pagehide', () => { if (ghMove.busy) LS.set('ghLock', 0); });
setTimeout(() => { if (!DEMO && ghTries().length) ghBusyElse().then(b => { if (!b) ghTryDrop(); }); }, 4000);
const CLOUD_MAX = 120000; // characters of one encrypted record: the server refuses more, without saying so (schema.sql)
// (a lock of the browser goes away with the window that had it, also when Android kills the app; the time is for browsers without it)
const ghBusyElse = async () => { try { if (navigator.locks) return (await navigator.locks.query()).held.some(l => l.name === GH_LOCK()); } catch (e) { } return ghLocked(); };
const GH_LOCK = () => 'ghmove:' + (typeof PROFILE === 'string' ? PROFILE : '');
async function ghMove(localOnly, skipBig, mine) {
  if (ghMove.busy) return;
  if (!navigator.locks) return ghMoveDo(localOnly, skipBig, mine);
  return navigator.locks.request(GH_LOCK(), { ifAvailable: true }, l => { if (!l) return void toast('Já está a passar noutra janela desta app'); LS.set('ghLock', 0); return ghMoveDo(localOnly, skipBig, mine); });
}
async function ghMoveDo(localOnly, skipBig, mine) {
  if (!ghOld() || VIEWER() || ghMove.busy) return;
  if (!cloudOn()) return toast('A família cifrada não está disponível neste telemóvel');
  if (!navigator.onLine) return toast('Sem rede');
  if (ghLocked()) return toast('Já está a passar noutra janela desta app');
  ghMove.busy = true; ghMove.local = !!localOnly; ghMove.mine = !!mine; if (localOnly) ghPullAll.read = ''; const from = syncCfg, beat = () => LS.set('ghLock', Date.now()), say = t => { beat(); const m = $('#ghm-msg'); if (m) m.textContent = tr(t); }; beat();
  for (let i = 0; i < 150 && syncSt.busy; i++) await new Promise(r => setTimeout(r, 100)); // a sync with GitHub in flight ends first
  syncSt.busy = true; syncSt.run = null; const free = () => { ghMove.busy = false; syncSt.busy = false; LS.set('ghLock', 0); }; await ghTryDrop();
  let cfg = null, made = false, all, since = 0;
  try {
    if (!localOnly) { say('A ler o repositório do GitHub…'); try { await ghPullAll(); } catch (e) { cxE('SYNC-008', e, { f: 'ler' }); free(); return ghOld() && ghMoveSheet('gh', ghErr(e)); } }
    // what does not fit is known before anything is created, and stays out only when the person says so
    const big = []; const only = await cloudFromSecret(cb64(crypto.getRandomValues(new Uint8Array(32)))); for (const r of recs.values()) if (r.u > 0 && JSON.stringify(r).length > CLOUD_MAX / 4 && (await cloudEnc(r, only)).length > CLOUD_MAX) big.push(r);
    if (big.length && !skipBig) { cKeyFor = ''; free(); return ghMoveSheet('big', big.slice(0, 5).map(r => new Date(r.ts || r.u).toLocaleDateString('pt-PT')).join(', ') + (big.length > 5 ? ' +' + (big.length - 5) : '')); }
    all = [...recs.values()].filter(r => r.u > 0 && !big.includes(r)); const want = new Map(all.map(r => [r.id, r.u]));
    cfg = await cloudFromSecret(cb64(crypto.getRandomValues(new Uint8Array(32))));
    if (!mine) { let o = ''; try { o = await ghClaim(); } catch (e) { if (!localOnly) { cKeyFor = ''; free(); return ghOld() && ghMoveSheet('gh', ghErr(e)); } } if (o) { cKeyFor = ''; free(); return ghMoveSheet('other', o.at); } }
    say('A criar a família…'); if (!LS.set('ghTry', [...ghTries(), { fam: cfg.fam, wk: cfg.wk }])) throw new Error('Armazenamento cheio: exporta os dados'); made = true; await cloudRpc('fam_create', { p_fam: cfg.fam, p_wkey: cfg.wk });
    say('A enviar os registos cifrados…');
    for (let i = 0; i < all.length; i += 50) {
      const rows = []; for (const r of all.slice(i, i + 50)) rows.push({ id: r.id, u: r.u, d: await cloudEnc(r, cfg) });
      await cloudRpc('rec_push', { p_fam: cfg.fam, p_wkey: cfg.wk, p_rows: rows }); beat();
    }
    say('A confirmar no servidor…');
    const got = new Map();
    for (let page = 0; page < 400; page++) {
      const rows = await cloudRpc('rec_pull', { p_fam: cfg.fam, p_since: since }); if (!rows || !rows.length) break; beat();
      for (const row of rows) { since = Math.max(since, row.seq); const r = await cloudDec(row.d, cfg); if (!r || r.id !== row.id) throw new Error('registo trocado no servidor'); got.set(r.id, r.u); }
      if (rows.length < 500) break;
    }
    const good = [...want].filter(([id, u]) => got.get(id) === u).length;
    if (got.size !== want.size || good !== want.size) throw new Error(tx('o servidor tem {a} de {b} registos', { a: good, b: want.size }));
    // every record is on the server: only now does the repository (and its token) leave this phone, if there is room to note the family
    if (syncCfg !== from) throw new Error('off');
    if (!cloudAttach(cfg)) throw new Error('Armazenamento cheio: exporta os dados');
  } catch (e) {
    if (syncCfg === from) await ghUnclaim();
    if (made) await ghTryDrop(); // without network now, it is deleted at the next start
    cKeyFor = ''; free(); if (syncCfg !== from) { document.body.classList.remove('open'); render(true); return void toast('Desligado: os dados ficam neste telemóvel'); }
    cxE('SYNC-008', e, { f: 'passar' }); return ghMoveSheet('fail', e.message && !/fetch/i.test(e.message) ? e.message : 'sem ligação ao servidor');
  }
  ghTrySet(ghTries().filter(t => t.fam !== cfg.fam));
  const by = {}; for (const r of all) { const b = bucketOf(r); (by[b] = by[b] || {})[r.id] = r.u; }
  for (const b in by) LS.set('cs:' + b, by[b]);
  LS.set('csince', since); syncSt.err = ''; free();
  render(true); ghMoveSheet('done', all.length); syncNow();
}
Object.assign(CLOUD_ACTIONS, {
  ghmove() { if (!ghOld() || VIEWER()) return; ghMoveSheet(); },
  ghmovego(d) { const v = d.v || ''; return ghMove(/^local/.test(v), /big$/.test(v), /mine/.test(v)); },
  ghwasok() { LS.set('ghWas', ''); document.body.classList.remove('open'); render(true); }
});
