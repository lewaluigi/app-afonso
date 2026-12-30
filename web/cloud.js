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
// Every value of a record knows when it was last changed (vt): "_" is the hour of all of them, "$" the version (u) this list
// is of, and each value changed later has its own. Joining two versions takes, value by value, the later one, so the result
// is the same in any order, on any number of phones, and however long one was without network. "x" (deleted or not) counts
// as changed by every change made: the last action stays. A record written by a version of the app that does not keep the
// list counts as changed whole, except over what was changed here and not sent yet.
// The names of the values: "ml", "mods/feed" (a setting inside another), "meds/id" and "carers/name" (each one by itself).
// Inside a medicine each field has its own hour too ("meds/id/at"), so that one phone can change the hour and another the interval
// (T-107r). Up to 106 a medicine is one value only, "meds/id": it still gets the hour of its last change, and "meds/id/$" says that
// the hours of the fields are of that very change. When it is not, a version that does not keep them changed the medicine after,
// and they are all of then. "meds/id/*": the hour of the fields that have none of their own.
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const vtOf = r => isObj(r.vt) && r.vt.$ === r.u && r.vt._ >= 0 ? r.vt : { _: r.u || 0 };
const vtGet = (t, p) => { const q = p.indexOf('/'); let v = Math.max(t[p] || 0, t._ || 0, q > 0 && t[p.slice(0, q)] || 0); if (q < 0) for (const n in t) if (n.startsWith(p + '/')) v = Math.max(v, t[n]); return v; };
function vtVals(a, b) { // the values of both, by name: Map name -> [value in a, value in b]
  const out = new Map(), skip = ['id', 'k', 'u', 'by', 'vt', 'anc'], add = (p, x, y) => out.set(p, [x, y]);
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (skip.includes(k)) continue; const x = a[k], y = b[k], S = a.k === 'settings', both = f => (x === undefined || f(x)) && (y === undefined || f(y));
    if (S && k === 'meds' && both(Array.isArray)) { const X = byIds(x || DEF.meds), Y = byIds(y || DEF.meds); for (const n of new Set([...X.keys(), ...Y.keys()])) add('meds/' + n, X.get(n), Y.get(n)); }
    else if (S && k === 'carers' && both(Array.isArray)) for (const n of new Set([...(x || []), ...(y || [])])) add('carers/' + n, (x || []).includes(n) ? 1 : undefined, (y || []).includes(n) ? 1 : undefined);
    else if (both(isObj)) { const d = S && isObj(DEF[k]) ? DEF[k] : {}, X = x || d, Y = y || d; for (const n of new Set([...Object.keys(X), ...Object.keys(Y)])) add(k + '/' + n, X[n], Y[n]); }
    else add(k, x, y);
  }
  if (!out.has('x')) add('x', undefined, undefined);
  return out;
}
const vtSub = t => Object.keys(t).filter(p => /^meds\/[^/]+\//.test(p));
const vtMed = (t, id) => { const p = 'meds/' + id; return t[p] > 0 && t[p + '/$'] === t[p]; }; // are the hours of its fields known?
const vtMedF = (t, id, f) => { const p = 'meds/' + id; return vtMed(t, id) ? Math.max(t._ || 0, t.meds || 0, t[p + '/*'] || 0, f !== '*' && t[p + '/' + f] || 0) : vtGet(t, p); };
const vtMedCut = (t, id) => { for (const n of vtSub(t)) if (n.startsWith('meds/' + id + '/')) delete t[n]; };
const medFields = (...a) => { const o = ['id', 'name', 'everyH', 'at', 'on'], K = new Set(a.flatMap(m => m ? Object.keys(m) : [])); return [...o.filter(f => K.has(f)), ...[...K].filter(f => !o.includes(f)).sort()].filter(f => f !== 'id' && f !== '$' && f !== '*'); };
// (a record with more than 400 hours loses them all in clean(): with very many medicines, each one goes back to a single hour)
const vtFit = t => { if (Object.keys(t).length > 320) for (const n of vtSub(t)) delete t[n]; };
function edNote(was, r) { // a change made here: r replaces was
  // (out of the family for now, the hours go on being kept: coming back, what the others changed meanwhile stays too, T-107q)
  if (VIEWER() || !(syncCfg ? syncCfg.cloud : LS.get('famWas', ''))) { delete r.vt; return; }
  if (!was) { delete r.vt; return; } const t = { ...vtOf(was) }; delete t['!']; // (new, or changed in place, with nothing to compare: all of it is of now)
  for (const [p, [x, y]] of vtVals(was, r)) if (!sameV(x, y)) {
    if (r.k === 'settings' && p.startsWith('meds/')) {
      const id = p.slice(5); if (!isObj(x) || !isObj(y)) vtMedCut(t, id); else {
        if (!vtMed(t, id)) { const base = vtGet(t, p); vtMedCut(t, id); t[p + '/*'] = base; }
        for (const f of medFields(x, y)) if (!sameV(x[f], y[f])) t[p + '/' + f] = r.u; t[p + '/$'] = r.u;
      }
    }
    t[p] = r.u;
  }
  vtFit(t); t.x = t.$ = r.u; r.vt = t;
}
const byIds = a => new Map((Array.isArray(a) ? a : []).filter(x => x && x.id).map(x => [x.id, x]));
// Joins what this phone has (mine) with what came. Returns mine, came, or a new record with something of both.
// sent: the version of this phone's that the server has already (undefined: not known)
function edMerge(mine, came, sent) {
  const V = vtVals(mine, came), a = { ...vtOf(mine) }, b = vtOf(came), u = Math.max(mine.u || 0, came.u || 0) + 1, js = x => x === undefined ? '' : JSON.stringify(x);
  if (isObj(mine.vt) && mine.vt.$ === mine.u && !(isObj(came.vt) && came.vt.$ === came.u) && sent !== undefined && sent !== mine.u) for (const p of V.keys()) if (vtGet(a, p) > sent) a[p] = u; // whoever wrote that could not know these (one of version 101 here says nothing of each value: the last change wins, as there)
  const w = new Map(); let nM = 0, nC = 0; // w: 1 mine, -1 the other's, 0 the same value
  const at = { _: Math.max(a._ || 0, b._ || 0), $: 0 }, mixM = new Map(), subs = new Set(); // mixM: medicines with fields of both
  for (const [p, [x, y]] of V) {
    const id = mine.k === 'settings' && p.startsWith('meds/') ? p.slice(5) : '';
    if (id && isObj(x) && isObj(y) && (vtMed(a, id) || vtMed(b, id))) {
      const p1 = vtGet(a, p), p2 = vtGet(b, p), M = { id }; let m = 0, c = 0, d1 = 0, d2 = 0; subs.add(id);
      const base = Math.max(vtMedF(a, id, '*'), vtMedF(b, id, '*')), F = new Set(medFields(x, y)); for (const n of [...vtSub(a), ...vtSub(b)]) if (n.startsWith(p + '/') && !/\/[$*]$/.test(n)) F.add(n.slice(p.length + 1));
      for (const f of F) {
        const t1 = vtMedF(a, id, f), t2 = vtMedF(b, id, f), t = Math.max(t1, t2), e = sameV(x[f], y[f]), one = e || (t1 !== t2 ? t1 > t2 : js(x[f]) > js(y[f])), v = one ? x[f] : y[f];
        if (v !== undefined) M[f] = v; if (!e) one ? m++ : c++; if (t > base && t > at._) at[p + '/' + f] = t; if (t > t2) d1++; if (t > t1) d2++;
      }
      if (base > at._) at[p + '/*'] = base; if (base > vtMedF(b, id, '*')) d1++; if (base > vtMedF(a, id, '*')) d2++;
      if (m) nM++; if (c) nC++; if (d1) nM++; if (d2) nC++;
      const v = m && c ? 2 : m ? 1 : c ? -1 : 0, W = v === 2 || v === 1 && p1 <= p2 || v === -1 && p2 <= p1 ? u : Math.max(p1, p2); // a value that is not of the last change is a change of now, or 106 would not take it
      if (W > p2) nM++; if (W > p1) nC++; if (W > at._) at[p] = at[p + '/$'] = W; if (v === 2) mixM.set(p, M); w.set(p, v); continue;
    }
    const p1 = vtGet(a, p), p2 = vtGet(b, p), eq = sameV(x, y), v = eq ? 0 : p1 !== p2 ? (p1 > p2 ? 1 : -1) : js(x) > js(y) ? 1 : -1; w.set(p, v);
    const t = Math.max(p1, p2); if (t > at._) at[p] = t; if (v === 1 || t > p2) nM++; if (v === -1 || t > p1) nC++;
  }
  for (const p of new Set([...Object.keys(a), ...Object.keys(b)])) if (!V.has(p) && !['_', '$', '!'].includes(p) && !(mine.k === 'settings' && /^meds\/[^/]+\//.test(p) && subs.has(p.split('/')[1]))) { // taken out on both sides: when, or a phone that still has it would put it back
    const p1 = vtGet(a, p), p2 = vtGet(b, p), t = Math.max(p1, p2); if (t > at._) at[p] = t; if (t > p2) nM++; if (t > p1) nC++; }
  if (!nM && !nC) return (came.u || 0) > (mine.u || 0) || came.u === mine.u && js({ ...mine, vt: 0 }) !== js({ ...came, vt: 0 }) ? came : mine;
  const x = w.get('x') > 0 ? mine.x : came.x;
  if (x && b['!']) return mine.x && mine.u >= came.u ? mine : { ...mine, x: 1, u: came.u, by: came.by, vt: { ...at, $: came.u }, _here: 1 }; // too large, it came without the rest: what this phone knows stays here
  if (!nM && came.u >= mine.u) return came;
  if (!nC && mine.u > came.u) return mine;
  const late = mine.u !== came.u ? mine.u > came.u : js([mine.by, ...[...V.keys()].sort().map(p => V.get(p)[0])]) > js([came.by, ...[...V.keys()].sort().map(p => V.get(p)[1])]), L = late ? mine : came, o = { id: mine.id, k: mine.k };
  const val = p => { if (mixM.has(p)) return mixM.get(p); const [m, c] = V.get(p); return w.get(p) > 0 ? m : c; };
  for (const k of new Set([...Object.keys(L), ...Object.keys(mine), ...Object.keys(came)])) {
    if (['id', 'k', 'u', 'vt', 'anc'].includes(k)) continue; if (k === 'by') { if (L.by) o.by = L.by; continue; }
    if (V.has(k)) { const v = val(k); if (v !== undefined) o[k] = v; continue; }
    const P = [...V.keys()].filter(p => p.startsWith(k + '/') && val(p) !== undefined).map(p => p.slice(k.length + 1));
    if (k === 'meds' || k === 'carers') {
      const l = (L[k] || []).map(z => z && z.id || z); P.sort((p, q) => (l.indexOf(p) + 1 || 1e6) - (l.indexOf(q) + 1 || 1e6) || (p < q ? -1 : 1));
      if (k === 'carers' && P.length > 4) P.sort((p, q) => vtGet(at, 'carers/' + p) - vtGet(at, 'carers/' + q) || (p < q ? -1 : 1));
      o[k] = k === 'meds' ? P.map(p => val('meds/' + p)) : P.slice(0, 4);
    } else { o[k] = {}; for (const n of P) o[k][n] = val(k + '/' + n); }
  }
  // The times only make sense together: when each side changed some, the end follows the start and the minutes, or they all come from one side
  const T = TIMEF.filter(k => w.get(k)), sd = new Set(T.map(k => w.get(k)));
  if (sd.size > 1) {
    const from = r => { for (const k of T) { if (r[k] === undefined) delete o[k]; else o[k] = r[k]; at[k] = u; } }, top = t => Math.max(...T.map(k => vtGet(t, k))), sum2 = (o.lm || 0) + (o.rm || 0);
    if (o.k === 'feed' && (o.m || 'breast') === 'breast' && !o.segs && o.end && sum2 > 0 && o.end !== o.ts + sum2 * MIN) { o.end = o.ts + sum2 * MIN; at.end = u; }
    if (T.includes('segs') || T.includes('dur') || o.end != null && !(o.end > o.ts)) from(top(a) !== top(b) ? (top(a) > top(b) ? mine : came) : late ? mine : came);
  }
  vtFit(at); o.u = at.$ = u; o.vt = at; return clean(o) || came;
}
const REC_MAX = 120000; // the same limit as rec_push in supabase/schema.sql
const bigHtml = () => { const n = LS.get('recBig', []).length; return n ? `<div class="alert amber" id="rec-big" data-t><b>${tr('Há registos grandes demais para a família')}</b>${tx(n === 1 ? '{a} registo fica só neste telemóvel. Continua na cópia de segurança.' : '{a} registos ficam só neste telemóvel. Continuam na cópia de segurança.', { a: n })}</div>` : ''; };
async function cloudSync(manual) {
  if (syncSt.busy) return;
  if (!navigator.onLine) { if (manual === true) toast('Sem rede: as alterações ficam guardadas e sincronizam depois'); joinTold(syncCfg, 'Sem rede'); return; }
  syncSt.busy = true; let changed = false; const t0 = Date.now(); paSweep(syncCfg);
  // the family can change while the server answers (left, and another one joined): what was asked for the old one is dropped
  const cfg = syncCfg, left = () => syncCfg !== cfg, stay = x => { if (left()) throw new Error('left'); return x; };
  try {
    // The server gives the records in order, from the last one seen. Each page is written before the place is moved on: a
    // page kept only in memory when the network failed was lost at the next start (up to 101). The first sync of this
    // version reads everything again, which brings back what a phone lost that way; and now and then the last ones are
    // read again, for a record that was still being written on the server when a later one was read.
    let since = LS.get('csince', 0), bad = 0, full = false; const held = new Set(); // held: changed by another phone too, and there was no room to join the two: it waits here instead of going over the other
     const all = !LS.get('cfull', 0) || paFirst(cfg) || remMiss(), last = since; if (all) since = 0; else if (Date.now() - (cloudSync.over || 0) > 10 * 60e3) since = Math.max(0, since - 200);
    for (let page = 0; page < 400; page++) {
      const rows = stay(await cloudRpc('rec_pull', { p_fam: cfg.fam, p_since: since })); if (!rows || !rows.length) break;
      const touched = new Map(), was = new Map(), got = [], rems = [], pg = { rc: [], bad: [], ok: [], fresh: [], low: 0 };
      for (const row of rows) { since = Math.max(since, row.seq); let r; try { r = await cloudDec(row.d); rems.push(...remIn(r)); if (paIs(row.id)) { stay(); if (r && r.id === row.id && r.x && r.k === 'q') { pg.rc.push(r); if (r = clean({ ...r })) got.push(r); } continue; } r = clean(r); } catch (e) { stay(); if (paIs(row.id)) continue; bad++; pg.bad.push(row.id); if (joinSeen) joinSeen.bad.add(row.id); continue; } stay(); if (r && r.id === row.id) { got.push(r); pg.ok.push(r.id); } else { pg.bad.push(row.id); if (joinSeen) joinSeen.bad.add(row.id); } } // the server cannot swap one record for another
      if (joinSeen && joinSeen.cfg === cfg) for (const r of got) if (!paIs(r.id)) joinSeen.ids.add(r.id);
      for (let r of got) {
        const l = recs.get(r.id), cu = r.u; let mixed = false;
        if (paIs(r.id)) { if (l && l.u >= cu) continue; if (!was.has(r.id)) was.set(r.id, l); recs.set(r.id, r); if (!touched.has('core')) touched.set('core', cSent('core')); touched.get('core')[r.id] = cu; continue; } // (only one phone writes it: the newest is the one)
        if (l && VIEWER()) { if (!((cu || 0) > (l.u || 0) || l.u === cu && !sameV(l, r))) continue; }
        else if (l) { const g = edMerge(l, r, cSent(bucketOf(l))[r.id]); if (g === l) continue; if (g !== r) { if (g._here) delete g._here; else mixed = true; r = g; if (mixed) pg.low = paMin(pg.low, l.u); } }
        else if (!all) pg.fresh.push(r); pg.o = 1;
        const b = bucketOf(r); if (!was.has(r.id)) was.set(r.id, l); recs.set(r.id, r); changed = true;
        if (l && bucketOf(l) !== b && !touched.has(bucketOf(l))) touched.set(bucketOf(l), cSent(bucketOf(l))); if (!touched.has(b)) touched.set(b, cSent(b)); touched.get(b)[r.id] = cu; if (mixed) dirty.set(b, (dirty.get(b) || 0) + 1);
      }
      let room = true; for (const [b, sent] of touched) { if (persist(b)) LS.set('cs:' + b, sent); else { room = false; break; } }
      if (!room) { for (const [id, l] of was) l ? recs.set(id, l) : recs.delete(id); cache = {}; for (const b of touched.keys()) { persist(b); LS.set('cs:' + b, {}); } for (const [id, l] of was) if (l) held.add(id); full = true; break; } // out of memory too, or the next try would take them as already here. What is only here still has to be sent
      if (rems.length) { stay(); if (remTake(rems)) changed = true; }
      paPage(cfg, pg); // (the confirmations count only now, with everything before them kept)
      if (touched.size) { cache = {}; render(); } // what came counts at once, without waiting for what this phone still has to send (T-103o)
      if (!unsaved.size) { LS.set('csince', Math.max(since, last)); if (!all) remMark(); } if (rows.length < 500) break; // (with records only on the screen, the place waits: once sent, they are read again from here)
    }
    if (!full) { cloudSync.over = Date.now(); if (all) { LS.set('cfull', 1); paFull(cfg); if (!unsaved.size) remMark(); } if (joinSeen && joinSeen.cfg === cfg) joinSeen.all = true; }
    // once per start: what was written here and never marked as waiting (the app was killed in between) is sent too
    if (cloudSync.seen !== cfg && !VIEWER()) { cloudSync.seen = cfg; for (const b of new Set([...recs.values()].map(bucketOf))) { const s = cSent(b); if (!dirty.has(b) && bucketRecs(b).some(r => r.u > 0 && s[r.id] !== r.u)) dirty.set(b, 1); } }
    const went = new Map(), big = new Set(LS.get('recBig', [])); // too large for the server, which would leave them out without a word
    if (VIEWER() || !syncCfg.wk) dirty.clear();
    else for (const b of [...dirty.keys()]) {
      const v = dirty.get(b), sent = cSent(b), all = bucketRecs(b).filter(r => r.u > 0 && sent[r.id] !== r.u), todo = all.filter(r => !held.has(r.id));
      for (let i = 0; i < todo.length; i += 50) {
        const part = todo.slice(i, i + 50), rows = [];
        for (const r of part) { const c = { ...r }; let d = stay(await cloudEnc(c)); if (d.length > REC_MAX && r.x) { const s = { x: 1 }; for (const k of ['id', 'k', 'ts', 'u', 'by']) if (r[k] !== undefined) s[k] = r[k]; s.vt = { ...vtOf(r), $: r.u, '!': 1 }; d = stay(await cloudEnc(s)); } /* deleted: only that goes, or the others would never know */ if (d.length > REC_MAX) big.add(c.id); else { big.delete(c.id); rows.push({ id: c.id, u: c.u, d }); } }
        if (rows.length) { const hi = await paHello(part, cfg); stay(await cloudRpc('rec_push', { p_fam: cfg.fam, p_wkey: cfg.wk, p_rows: hi ? [...rows, hi.row] : rows })); if (hi) paSent(cfg, hi.r); }
        for (const w of rows) { sent[w.id] = w.u; went.set(w.id, w.u); } LS.set('cs:' + b, sent);
      }
      if (dirty.get(b) === v && todo.length === all.length) dirty.delete(b);
    }
    if (bad) cx('SYNC-005', { n: bad });
    { const L = [...big].filter(id => recs.has(id)).slice(0, 200); if (L.join() !== LS.get('recBig', []).join()) { LS.set('recBig', L); if (L.length) cx('SYNC-009', { n: L.length }); } }
    if (full) throw new Error('Armazenamento cheio: exporta os dados'); // (after sending)
    if (!bad) try { await paTell(cfg, went, since, t0, stay); } catch (e) { stay(); } // (the records are there: a confirmation that did not go waits for the next sync)
    if (syncSt.err || manual === true) cx('SYNC-101');
    syncSt.err = ''; syncSt.errSince = 0; syncSt.last = Date.now(); LS.set('lastSync', syncSt.last);
    if (manual === true) toast('Sincronizado');
  } catch (e) { if (!left()) { if (!e.cx && !/fetch|network/i.test(e.message || '')) cxE('SYNC-007', e); syncSt.err = e.forbidden && cfg.sec ? 'Esta família já não existe no servidor' : e.message && !/fetch/i.test(e.message) ? e.message : 'Sem ligação ao servidor'; if (!syncSt.errSince) syncSt.errSince = Date.now(); if (manual === true) toast('Sincronização: ' + syncSt.err); } }
  syncSt.busy = false; LS.set('dirty', [...dirty.keys()]);
  if (changed) { cache = {}; scheduleNativeSoon(); }
  paNamed(); render(); if (left() && syncCfg) setTimeout(syncNow, 0); else joinTold(cfg, syncSt.err);
}
// ---------- after joining: how many records came, or why none did (version 103) ----------
// ids: what the server gave and this phone could read; bad: what it could not; all: everything there was has been asked for.
// Only counts what is really on this phone. Kept until a sync gets to the end, so that the number is told then.
let joinSeen = null, joinAgain = null;
function joinTold(cfg, err) {
  const J = joinSeen; if (!J || J.cfg !== cfg || syncCfg !== cfg) return;
  const n = [...J.ids].filter(id => { const r = recs.get(id); return r && !r.x && r.k !== 'settings'; }).length, bad = J.bad.size, came = n ? tx(n === 1 ? 'Recebido 1 registo.' : 'Recebidos {a} registos.', { a: n }) : '';
  if (!err) joinSeen = null;
  if (n && !err && !bad) { toast(came.slice(0, -1)); clearTimeout(toastT); toastT = setTimeout(toastOff, 8000); return; }
  if (err && J.told === n + err) return; J.told = n + err;
  const L = [];
  if (err) L.push(J.all ? (came || tr('A família ainda não tem registos.')) + ' ' + tr('Os registos deste telemóvel ainda não foram enviados.') : n ? came + ' ' + tr('Ainda faltam os restantes.') : tr('Ainda não chegou nenhum registo.'));
  else if (n) L.push(came);
  if (bad) L.push(tx(bad === 1 ? 'Chegou 1 registo que este telemóvel não conseguiu ler.' : 'Chegaram {a} registos que este telemóvel não conseguiu ler.', { a: bad }) + ' ' + tr('Atualiza a app nos dois telemóveis. Se continuar, pede um convite novo.'));
  if (!err && !n && !bad) L.push(VIEWER() ? tr('Não chegou nenhum registo: a família ainda não tem nenhum, ou já foi apagada. Confirma com quem te convidou.') : tr('Não chegou nenhum registo, porque a família ainda não tem nenhum. Os que fizeres aqui passam a aparecer nos outros telemóveis.'));
  if (document.body.classList.contains('open')) { toast(L[0]); return; } // never over a sheet that is being filled in
  toastOff(); openSheet(`<h3>Ligado à família<button class="btn sm" data-a="close">Fechar</button></h3><div id="join-n" data-t>${err ? `<div class="alert amber"><b>${esc(tr(err))}</b>${L.map(esc).join('<br>')}</div>` : L.map(x => `<p>${esc(x)}</p>`).join('')}</div>${err ? '<button class="btn pri wide" data-a="syncnow">Sincronizar agora</button>' : ''}`);
}
// The server could not be asked: nothing was joined. The invite stays in memory only, to try again.
function joinFail(e, code, asViewer, onJoin) {
  const why = !navigator.onLine ? 'Sem ligação à internet' : e && (e.status || e.code) && e.message || 'Sem ligação ao servidor'; toast(why);
  if (LS.get('pjoin', '')) return; // (pjTry says it, and tries again by itself)
  joinAgain = { code, asViewer, onJoin }; toastOff();
  openSheet(`<h3>Não entraste na família<button class="btn sm" data-a="close">Fechar</button></h3><div class="alert amber" id="join-fail"><b>${esc(why)}</b><span>Por isso não chegou nenhum registo, e este telemóvel não mudou nada.</span></div><button class="btn pri wide" data-a="joinretry">Tentar outra vez</button>`);
}
// Returns false, with everything as it was, when the phone has no room to note the family (the old sync would go on by itself).
function cloudAttach(cfg) {
  if (!LS.set('sync', cfg)) return false;
  if (LS.get('famWas', '') !== cfg.fam) { LS.set('recSaved', 0); LS.set('recId', ''); LS.set('recTry', []); LS.set('gSaved', ''); LS.set('gMine', ''); LS.set('gTry', []); } LS.set('famWas', cfg.fam); LS.set('famOk', cfg.fam); LS.set('famAsk', null); // the recovery access saved before is of another family
  ghLeave(); syncCfg = cfg; LS.set('csince', 0); LS.set('cfull', 0); if (LS.get('recBig', []).length) LS.set('recBig', []); // coming in: what the family has is what counts
  for (const b of bList()) LS.set('cs:' + b, {});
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
  if (syncCfg && syncCfg.cloud) return `<p><b>Ligado à família</b></p>${bigHtml()}<small data-t>${syncSt.err ? tx('Erro: {a}', { a: esc(tr(syncSt.err)) }) : syncSt.last ? tx('Última sincronização: {a} {b}', { a: dmy(syncSt.last), b: hm(syncSt.last) }) : tr('Ainda não sincronizou')}${dirty.size ? ' · ' + tr('alterações por enviar') : ''}</small>${paHtml()}
    <div class="row" style="margin-top:.7rem;flex-wrap:wrap"><button class="btn sm pri" data-a="syncnow">Sincronizar agora</button><button class="btn sm" data-a="faminvite" data-v="full">Convidar para registar</button><button class="btn sm" data-a="faminvite" data-v="view">Convidar só para ver</button></div>
    ${syncCfg.sec ? `<div class="row" style="margin-top:.7rem;flex-wrap:wrap"><button class="btn sm${LS.get('recSaved', 0) || LS.get('gSaved', '') ? '' : ' pri'}" data-a="gask" data-v="save">${LS.get('gSaved', '') ? 'Atualizar acesso na conta Google' : 'Guardar acesso com Google'}</button><button class="btn sm" data-a="recsave">${LS.get('recSaved', 0) ? 'Alterar nome e frase' : 'Guardar com nome e frase'}</button></div>${LS.get('gSaved', '') ? `<small data-t style="display:block;margin-top:.4rem">${tx('Acesso guardado na conta Google {a}', { a: `<span data-notr>${esc(LS.get('gSaved', ''))}</span>` })}.</small>` : LS.get('recSaved', 0) ? '' : '<small style="display:block;margin-top:.4rem">Sem isto, se perderes o telemóvel e os convites, não há forma de voltar aos registos.</small>'}` : ''}
    <small style="display:block;margin-top:.6rem">Os registos saem deste telemóvel cifrados: o servidor não os consegue ler. Quem tiver o convite consegue, por isso envia-o por um canal privado.</small>
    <div class="row" style="margin-top:.7rem;flex-wrap:wrap"><button class="btn sm" data-a="unsync">Desligar este telemóvel</button><button class="btn sm" data-a="famdelete">Apagar a família do servidor</button></div>${ghWasHtml()}${cloudEraseHtml()}`;
  return `<p>Os dados estão guardados só neste telemóvel. Cria uma família para os partilhar com outro telemóvel, sem contas.</p>
    <button class="btn pri wide" data-a="famask">Criar família</button>
    <label class="f" style="margin-top:.9rem"><span>Ou cola um convite</span><input type="text" id="sy-code" placeholder="AF2…" autocomplete="off" autocapitalize="off" value="${esc(invDraft)}"></label><div class="row" style="flex-wrap:wrap"><button class="btn sm pri" data-a="usecode">Entrar na família</button><button class="btn sm" data-a="qrread">Ler QR</button></div>${JOIN_OUT}<div class="row" style="margin-top:.6rem;flex-wrap:wrap"><button class="btn sm" data-a="gask" data-v="get">Recuperar com Google</button><button class="btn sm" data-a="recget">Recuperar com nome e frase</button></div>${cloudEraseHtml()}`;
}
// what stays on the server besides the family, and how to delete each (version 102): the Google account made by
// "Guardar acesso com Google" and the access saved with a name and a phrase. Shown with or without a family on this phone.
function cloudEraseHtml() {
  return `<details style="margin-top:1rem"><summary class="mute">Apagar acessos de recuperação do servidor</summary>
    <p class="mute" style="margin:.5rem 0">Apagar a família não apaga estes acessos: cada um apaga-se aqui.</p>
    <div class="row" style="flex-wrap:wrap"><button class="btn sm" data-a="gdel">Apagar a conta Google do servidor</button><button class="btn sm" data-a="recdel">Apagar o acesso com nome e frase</button></div></details>`;
}
// what leaves the phone, said before anything that sends it is turned on (version 103)
const outHtml = l => `<div class="alert info" id="out-msg"><b>O que sai deste telemóvel</b>${l.map(x => `<span style="display:block;margin-top:.35rem">${x}</span>`).join('')}</div>`;
const OUT_FAM = ['O servidor vê a hora de cada registo e de cada alteração, quantos são e o endereço de internet do telemóvel. Nas vacinas e nos marcos da lista da app, vê também qual foi mudado.', 'Quem tiver o convite lê tudo.'];
const JOIN_OUT = '<small class="mute" style="display:block;margin-top:.4rem">Ao entrar para registar, os registos deste bebé saem do telemóvel, cifrados. O servidor não os lê, mas vê as horas e o endereço de internet. Quem tiver o convite lê tudo.</small>';
const CLOUD_ACTIONS = {
  famask() { if (syncCfg) return; openSheet(`<h3>Criar família<button class="btn sm" data-a="close">Fechar</button></h3>${outHtml(['Todos os registos deste bebé, cifrados antes de sair. O servidor não os consegue ler.', ...OUT_FAM])}<button class="btn pri wide" data-a="famnew">Criar família</button><button class="btn wide" style="margin-top:.6rem" data-a="close">Ficar só neste telemóvel</button>`); },
  gask(d) { const get = d.v === 'get'; if (gTok) return CLOUD_ACTIONS[get ? 'gget' : 'gsave'](); if (get && syncCfg) return toast('Este telemóvel já está ligado a uma família'); openSheet(`<h3>${get ? 'Recuperar com Google' : 'Guardar acesso com Google'}<button class="btn sm" data-a="close">Fechar</button></h3>${outHtml(['O início de sessão cria logo uma conta no servidor da app, com o teu endereço de email e, normalmente, o nome e a fotografia da conta Google.', 'O acesso à família fica nessa conta, cifrado com uma frase tua. Os registos não vão para a Google.', 'Podes apagar essa conta em Mais, Família e partilha.'])}<button class="btn pri wide" data-a="${get ? 'gget' : 'gsave'}">Continuar com Google</button>`); },
  async famnew() {
    if (syncCfg) return; if (!navigator.onLine) return toast('Sem rede');
    try { const cfg = await cloudFromSecret(cb64(crypto.getRandomValues(new Uint8Array(32)))); await cloudRpc('fam_create', { p_fam: cfg.fam, p_wkey: cfg.wk }); if (syncCfg) return; if ($('#sheet [data-a="famnew"]')) closeSheet(); if (!cloudAttach(cfg)) { cloudRpc('fam_delete', { p_fam: cfg.fam, p_wkey: cfg.wk }).catch(() => { }); return; } toast('Família criada'); render(true); syncNow(true); }
    catch (e) { toast('Não foi possível criar a família'); }
  },
  faminvite(d) {
    if (!syncCfg || !syncCfg.cloud) return; const view = d.v === 'view' || !syncCfg.sec, code = view ? `AV2.${syncCfg.fam}.${syncCfg.enc}` : 'AF2.' + syncCfg.sec;
    openSheet(`<h3>${view ? 'Convite só para ver' : 'Convite para registar'}<button class="btn sm" data-a="close">Fechar</button></h3>
      <p class="mute">${view ? 'Quem ler este código vê os registos, sem os poder alterar.' : 'Quem ler este código passa a ver e a registar nesta família.'}</p>
      <h4>Se o outro telemóvel já tem a app</h4><p>No outro telemóvel, abre a app em Mais › Família e partilha, toca em «Ler QR» e aponta ao QR que está mais abaixo.</p><p>Ou envia o código por um canal privado. No outro telemóvel, cola-o na app em Mais › Família e partilha.</p>
      <button class="btn pri wide" data-a="famcopy" data-v="${view ? 'view' : 'full'}">Copiar código</button><div id="code-msg" role="status" style="margin-top:var(--s2)"></div>
      <h4>Se o outro telemóvel não tem a app</h4><p>Aponta a câmara dele a este QR. A ligação abre no browser, que guarda os dados separados dos da app.</p>
      <div class="qr" data-notr>${qrSvg(location.origin + location.pathname + '#j=' + code, 240)}</div>
      <small class="mute" style="display:block;margin-top:.7rem">Não publiques nem guardes capturas deste ecrã: o código dá acesso aos registos.</small>`);
  },
  async famcopy(d) {
    if (!syncCfg || !syncCfg.cloud) return;
    if (d.v === 'view' || !syncCfg.sec) { if (await codeCopy(`AV2.${syncCfg.fam}.${syncCfg.enc}`)) toast('Convite só para ver copiado'); } else if (await codeCopy('AF2.' + syncCfg.sec)) toast('Convite para registar copiado');
  },
  async joinok(d = {}) { const c = cloudJoin.code, then = cloudJoin.then; cloudJoin.code = ''; cloudJoin.then = null; if (!c) return; cloudJoin.ok = true; cloudJoin.noGh = d.v === 'nogh'; document.body.classList.remove('open'); await cloudJoin(c, false, then); },
  async invcopy() { if (pendingJoin && await codeCopy(pendingJoin)) { const m = $('#code-msg'); if (m) { m.innerHTML = `<div class="alert info">Código copiado. Abre a app, vai a Mais › Família e partilha, cola-o em «Ou cola um convite» e toca em «Entrar na família».</div>`; trDom(m); } } },
  invapp() { // the code goes only in the intent, for this app's package; without the app, the browser goes to #semapp, which changes nothing here
    if (!pendingJoin) return; const pk = 'pt.afonso.tracker' + (BETA ? '.beta' : '');
    invGo(`intent://convite#Intent;scheme=${pk};package=${pk};S.c=${pendingJoin};S.browser_fallback_url=${encodeURIComponent(location.origin + location.pathname + '#semapp')};end`);
    setTimeout(() => { if (!document.hidden) invMiss(); }, 2500);
  },
  qrread() { qrRead(); }, // (not waited for: it only ends when the camera does)
  qrpaste() { document.body.classList.remove('open'); const i = $('#view #sy-code'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); } else if (!me) paInv(); },
  invweb() { const c = pendingJoin; pendingJoin = ''; if (!c) return; document.body.classList.remove('open'); if (!joinSheet(c) && !me) recs.get('settings') ? A.who() : welcome(); },
  joinretry() { const j = joinAgain; joinAgain = null; if (!j) return; document.body.classList.remove('open'); if (!me && j.me && carers().includes(j.me)) { me = j.me; LS.set('me', me); } return paTry(j.code, j.asViewer, j.onJoin, j.me); },
  async linkjoin(d) {
    const code = pendingJoin; pendingJoin = ''; if (!code) return; const view = /^AV2\./.test(code);
    const who1 = !view && !me && carers().includes(d.v) ? d.v : ''; if (!view && d.v && carers().includes(d.v)) { me = d.v; LS.set('me', me); }
    if (!me) { invDraft = code; invView = view; } document.body.classList.remove('open'); cloudJoin.ok = true; await paTry(code, view, null, who1);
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
  toastOff(); openSheet(`<h3>Esta família já não existe no servidor<button class="btn sm" data-a="close">Fechar</button></h3><p>Foi apagada, por isso não há registos para trazer. Este telemóvel não mudou nada.</p><p>Se outro telemóvel ainda tiver os registos, cria lá uma família nova e entra com o convite. Se tiveres uma cópia de segurança, podes repô-la.</p><p>Se acabaste de receber o convite, confirma que copiaste o código inteiro.</p><div class="row"><button class="btn" data-a="bkopen">Cópia de segurança cifrada</button></div>`);
}
async function cloudJoin(code, asViewer, onJoin) {
  const ok = cloudJoin.ok, noGh = cloudJoin.noGh; cloudJoin.ok = cloudJoin.noGh = false; // a confirmation counts for this one call only, whatever happens next
  const c = cloudParse(code); if (!c) return false;
  if (!cloudOn()) { toast('Esse código não é válido'); return true; }
  const had = syncCfg, cfg = c.sec ? await cloudFromSecret(c.sec) : { cloud: 1, repo: 'família', fam: c.fam, enc: c.enc };
  if (asViewer) delete cfg.wk, delete cfg.sec;
  try { await cloudRpc('rec_pull', { p_fam: cfg.fam, p_since: 1e15 }); } catch (e) { joinFail(e, code, asViewer, onJoin); return true; }
  if (syncCfg !== had && famKey(syncCfg) !== famKey(had)) { toast('Este telemóvel já está ligado a uma família'); return true; } // made or joined while the server was answering
  if (!asViewer && !cfg.wk) { toast('Esse convite é só para ver'); return true; }
  if (!asViewer && !ok && bkHasData()) {
    cloudJoin.code = code; cloudJoin.then = onJoin || null; toastOff(); openSheet(`<h3>Entrar nesta família?<button class="btn sm" data-a="close">Agora não</button></h3>${joinWarnHtml()}<div class="row"><button class="btn" data-a="close">Não entrar</button><button class="btn pri" data-a="joinok" style="background:var(--red)">Entrar mesmo assim</button></div>`); return true;
  }
  if (asViewer && bkHasData() && !(VIEWER() && ghOld())) { viewApart(code); return true; }
  // an empty answer is also what a family that was deleted gives: only a write says whether it is there (nothing is sent)
  if (!asViewer) { try { await cloudRpc('rec_push', { p_fam: cfg.fam, p_wkey: cfg.wk, p_rows: [] }); } catch (e) { if (e.forbidden) goneSheet(); else joinFail(e, code, asViewer, onJoin); return true; }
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
  hold(true); const st = recs.get('settings'); const stU = st && st.u; if (st && !same) { diskIn('core'); LS.set('svFam', Date.now()); st.u = 1; recs.set('settings', st); persist('core'); }
  if (!cloudAttach(cfg)) { if (st && !same) { st.u = stU; persist('core'); } hold(false); render(true); return true; }
  hold(false); invDraft = ''; if (onJoin) onJoin();
  if (asViewer) { dirty.clear(); LS.set('viewer', true); me = 'Visita'; LS.set('me', me); tab = 'home'; document.body.classList.remove('open'); }
  else toast('Ligado');
  render(true); joinAgain = null; joinSeen = { cfg, ids: new Set(), bad: new Set(), all: false }; if (!me) A.who(); syncNow(true); return true;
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
  recsave() { openSheet(`<h3>Guardar acesso de recuperação<button class="btn sm" data-a="close">Fechar</button></h3><p class="mute">Serve para recuperar a família num telemóvel novo. A frase não sai deste telemóvel e ninguém a consegue repor: se a esqueceres, este acesso deixa de funcionar.</p>${outHtml(['O acesso à família, cifrado com a tua frase. Fica no servidor da app até o apagares em Mais, Família e partilha.'])}${recFormHtml('save')}<button class="btn pri wide" data-a="recsaveok">Guardar</button><small class="mute" style="display:block;margin-top:.7rem">Usa uma frase comprida que não uses noutro lado, por exemplo quatro palavras ao acaso. Um gestor de palavras-passe pode guardá-la.</small>`); },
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
  if (location.hash === '#semapp') { // the app did not open, and this browser loaded the page again: the invite is no longer here
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
    if (DEMO) return false; toast('A app não abriu. Abre outra vez o convite e copia o código.'); return false;
  }
  if (!/^#j=/.test(location.hash)) return false; const code = location.hash.slice(3);
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
  if (DEMO || !cloudOn()) return false;
  if (!cloudParse(code)) { toast('Esse código não é válido'); return false; } // (never what was in it)
  // The camera opens the link in the browser, which keeps its records apart from the app's: whoever has the app is told
  // so before joining here (version 103). In the app, on iPhone and on a computer it goes straight on, as before.
  if (!NATIVE && !standalone() && /Android/i.test(navigator.userAgent)) {
    // (a page inside another app, "; wv)", cannot open an intent: it would show an error page)
    const abre = !/; wv\)/.test(navigator.userAgent);
    pendingJoin = code; openSheet(`<h3>Tens a app instalada?</h3>${abre ? '<button class="btn pri wide" data-a="invapp">Abrir na app</button><p class="mute" style="margin-top:var(--s4)">Se a app não abrir:</p>' : ''}<p id="inv-app">Copia o código e cola-o na app em Mais › Família e partilha.</p>
      <button class="btn${abre ? '' : ' pri'} wide" data-a="invcopy">Copiar código</button><div id="code-msg" role="status" style="margin-top:var(--s2)"></div>
      <p class="mute" style="margin-top:var(--s4)">Este convite abriu no browser, que guarda os dados separados dos da app. Se continuares aqui, os registos não aparecem na app.</p>
      <button class="btn wide" data-a="invweb">Continuar no browser</button>`);
    return true;
  }
  return joinSheet(code);
}
function invGo(u) { location.href = u; }
function invMiss() { // «Abrir na app» did not leave this page: the code is still here to copy
  const m = $('#code-msg'), c = $('#sheet [data-a="invcopy"]'); if (!pendingJoin || !m || !c || m.firstChild) return;
  m.innerHTML = '<div class="alert info" id="inv-miss">A app não abriu. Se não a tens neste telemóvel, ou se é uma versão antiga, copia o código ou continua no browser.</div>'; trDom(m); c.classList.add('pri');
}
// the address the browser goes to when the app is not there: the same page, so the invite is still in memory; true when that was it
function invBack() {
  if (location.hash !== '#semapp') return false;
  try { history.replaceState({ bk: hAt + hBase }, '', location.pathname + location.search); } catch (e) { } invMiss(); return true;
}
addEventListener('hashchange', invBack);
// ---------- invite handed over by the Android app (InvitePlugin): it comes once, from memory, and is asked about as any other ----------
const invOk = () => { const c = window.Capacitor; return !!(c && typeof c.nativePromise === 'function' && typeof c.addListener === 'function' && Array.isArray(c.PluginHeaders) && c.PluginHeaders.some(p => p.name === 'Invite')); };
let invHeld = '';
async function invTake() {
  let code = ''; try { code = String(((await window.Capacitor.nativePromise('Invite', 'take', {})) || {}).code || ''); } catch (e) { }
  if (!code || DEMO || !cloudOn()) return; if (!cloudParse(code)) return toast('Esse código não é válido');
  // something is open (a medicine to confirm, a form half filled in): it is not thrown away, the invite waits
  if (me && document.body.classList.contains('open')) { invHeld = code; toast('Convite recebido. Aparece quando fechares este ecrã.'); } else joinSheet(code);
}
function invStart() { if (!invOk()) return; try { window.Capacitor.addListener('Invite', 'invite', () => { invTake(); }); } catch (e) { } invTake(); }
// ---------- «Ler QR» (version 104): the camera of this app, read on this phone; only an invite of this app is taken ----------
const QRR = { s: null, n: 0, wait: false };
function qrStop() { QRR.n++; QRR.wait = false; const s = QRR.s; QRR.s = null; if (s) for (const t of s.getTracks()) t.stop(); const v = $('#qr-v'); if (v) { v.srcObject = null; v.hidden = true; } }
// what the QR says → the code, or '' (another site, a link with something else: nothing is opened)
function qrCode(t) {
  t = String(t || '').trim(); if (/^[a-z][a-z0-9+.-]*:/i.test(t)) { try { const u = new URL(t); if (u.origin !== location.origin || !/^#j=/.test(u.hash)) return ''; t = u.hash.slice(3); } catch (e) { return ''; } }
  return cloudParse(t) ? t : '';
}
const qrOpen = () => document.body.classList.contains('open') && !!$('#sheet #qr-v');
function qrSay(t, off) { const m = $('#qr-msg'); if (!m) return; if (m.dataset.t !== t) { m.dataset.t = t; m.innerHTML = t ? `<div class="alert ${off ? 'amber' : 'info'}">${esc(tr(t))}</div>` : ''; } const b = $('#sheet [data-a="qrread"]'); if (b) b.style.display = off ? '' : 'none'; } // (.btn wins over the hidden attribute)
const qrOff = t => { qrStop(); qrSay(t, true); };
const qrLib = () => window.jsQR ? Promise.resolve(true) : new Promise(ok => { const s = document.createElement('script'); s.src = 'jsqr.js'; s.onload = () => ok(!!window.jsQR); s.onerror = () => { s.remove(); ok(false); }; document.head.appendChild(s); });
async function qrRead() {
  qrStop(); const n = QRR.n;
  openSheet(`<h3>Ler QR<button class="btn sm" data-a="close">Fechar</button></h3><p class="mute">Aponta a câmara ao QR do convite. A imagem não sai deste telemóvel.</p>
    <video id="qr-v" playsinline muted hidden data-notr aria-label="${esc(tr('Imagem da câmara'))}" style="width:100%;max-height:52vh;object-fit:cover;border-radius:var(--r-md);background:var(--sombra)"></video>
    <div id="qr-msg" role="status" style="margin-top:var(--s2)"></div>
    <button class="btn pri wide" data-a="qrread" style="display:none">Ligar a câmara</button><button class="btn wide" style="margin-top:.6rem" data-a="qrpaste">Colar o código</button>`);
  // an app installed before 104 has no permission for the camera in it: Android would refuse without asking
  if (NATIVE && !invOk()) return qrOff('Esta versão da app ainda não pode usar a câmara. Atualiza a app, ou cola o código.');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return qrOff('Aqui não é possível usar a câmara. Cola o código.');
  const lib = await qrLib(); if (n !== QRR.n || !qrOpen()) return;
  if (!lib) return qrOff('Não foi possível abrir o leitor de QR. Liga a internet e tenta outra vez, ou cola o código.');
  let s = null, err = ''; QRR.wait = true;
  try { s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }); } catch (e) { err = e && e.name || 'erro'; }
  const mine = n === QRR.n && qrOpen(); if (mine) QRR.wait = false;
  // Android's own question hides the page for a moment: it is given a second to come back
  for (let i = 0; s && mine && document.hidden && i < 10; i++) await new Promise(r => setTimeout(r, 100));
  if (s && (!mine || n !== QRR.n || !qrOpen() || document.hidden)) { for (const t of s.getTracks()) t.stop(); if (n === QRR.n && qrOpen()) qrOff('A câmara desligou-se.'); return; }
  if (!mine) return;
  if (!s) return qrOff(/NotAllowed|Security/.test(err) ? 'A câmara foi recusada. Para a usar, autoriza-a nas definições do telemóvel ou do browser, ou cola o código.' : /NotFound|Overconstrained/.test(err) ? 'Não encontrei nenhuma câmara neste telemóvel. Cola o código.' : 'Não foi possível ligar a câmara. Fecha outras apps que a estejam a usar, ou cola o código.');
  QRR.s = s; const v = $('#qr-v'), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), t0 = Date.now(); v.hidden = false; v.srcObject = s; try { await v.play(); } catch (e) { }
  for (const t of s.getTracks()) t.addEventListener('ended', () => { if (n === QRR.n) qrOff('A câmara desligou-se.'); });
  let wrong = 0;
  while (n === QRR.n) {
    if (!qrOpen()) return qrStop();
    if (v.videoWidth && v.readyState >= 2) {
      const k = Math.min(1, 800 / Math.max(v.videoWidth, v.videoHeight)); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); g.drawImage(v, 0, 0, c.width, c.height);
      let q = null; try { q = window.jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' }); } catch (e) { }
      if (q && q.data) { const code = qrCode(q.data); if (code) { qrStop(); document.body.classList.remove('open'); joinSheet(code); return; } wrong = Date.now(); qrSay('Esse QR não é um convite desta app.'); } // (never what was in it, and nothing is opened)
    }
    const d = Date.now() - t0; if (d > 180e3) return qrOff('A câmara desligou-se.'); if (Date.now() - wrong > 4000) qrSay(d > 15e3 ? 'Ainda não li nenhum QR. Aproxima o telemóvel, com boa luz, ou cola o código.' : '');
    await new Promise(r => setTimeout(r, 150));
  }
}
// whatever closes or replaces the sheet, or takes the app away from the screen, also turns the camera off
const qrWatch = () => { if ((QRR.s || QRR.wait) && !qrOpen()) qrStop(); if (invHeld && !document.body.classList.contains('open')) setTimeout(() => { if (invHeld && !document.body.classList.contains('open')) { const c = invHeld; invHeld = ''; joinSheet(c); } }, 300); };
{ const o = new MutationObserver(qrWatch); o.observe(document.body, { attributes: true, attributeFilter: ['class'] }); o.observe(document.getElementById('sheet'), { childList: true }); }
document.addEventListener('visibilitychange', () => { if (document.hidden && QRR.s) qrOff('A câmara desligou-se.'); });
addEventListener('pagehide', qrStop);
// The code goes to the clipboard and nowhere else. Without permission for it: the old way, and then the code itself, selected.
async function codeCopy(code) {
  const box = $('#code-msg'); if (box) box.innerHTML = '';
  try { await navigator.clipboard.writeText(code); return true; } catch (e) { }
  if (!box) return false; box.innerHTML = '<p>Não foi possível copiar sozinho. Mantém o dedo no código e escolhe Copiar.</p><textarea id="code-txt" readonly rows="3" data-notr aria-label="Código de convite"></textarea>'; trDom(box);
  const t = $('#code-txt'); t.value = code; t.focus(); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { }
  if (ok) box.innerHTML = ''; else t.scrollIntoView({ block: 'nearest' }); return ok;
}
// Asks before joining, whether the code came in a link or was pasted (view only). False: there is nothing to ask.
function joinSheet(code) {
  if (syncCfg && syncCfg.cloud) { toast('Este telemóvel já está ligado a uma família'); return false; }
  if (/^AV2\./.test(code) && bkHasData() && !(VIEWER() && ghOld())) { viewApart(code); return true; }
  pendingJoin = code; const view = /^AV2\./.test(code), warn = !view && bkHasData();
  openSheet(`<h3>${view ? 'Ver os registos desta família?' : 'Entrar nesta família?'}<button class="btn sm" data-a="close">Agora não</button></h3>
    <p class="mute">${view ? 'Vais poder ver o dia e o histórico, sem registar. Para registar é preciso outro convite: «Convidar para registar».' : 'Este telemóvel passa a partilhar os registos com a família que te convidou.'} Aceita só se o convite veio de alguém que conheces.</p>
    ${view ? '' : outHtml(['Todos os registos deste bebé, cifrados antes de sair. O servidor não os consegue ler.', ...OUT_FAM])}${warn ? joinWarnHtml() : ''}
    ${view ? '<button class="btn pri wide" data-a="linkjoin">Ver registos</button>' : me ? (warn ? '<div class="row"><button class="btn" data-a="close">Não entrar</button><button class="btn pri" data-a="linkjoin" style="background:var(--red)">Entrar mesmo assim</button></div>' : '<button class="btn pri wide" data-a="linkjoin">Entrar na família</button>') : `<div class="f"><span>${warn ? 'Para entrar mesmo assim: quem está a registar?' : 'Quem está a registar?'}</span></div><div class="row">${['Pai', 'Mãe'].map(n => `<button class="btn xl" style="--c:var(--sleep)" data-a="linkjoin" data-v="${n}">${n}</button>`).join('')}</div><button class="btn wide" style="margin-top:.6rem" data-a="linkjoin">Outra pessoa: escolho depois de entrar</button>${warn ? '<button class="btn wide apart" data-a="close">Não entrar</button>' : ''}`}`);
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
  if (!navigator.onLine) return toast('Sem rede'); if (stuck()) return; // (leaving would lose what is only on the screen)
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
  // again on every Guardar: another phone can save there meanwhile (gLook)
  gSaid = ''; gEyeTag = ''; clearInterval(gEye); gLook().catch(() => { });
}
// what the sheet already said the account holds (account and end of the blob). Only what was on the sheet BEFORE the tap
// on Guardar, for long enough to be seen (GREAD), counts as read: an answer that arrives after the tap stops the save, whichever request brought it
let gSaid = '', gBusy = false, gEye = 0, gEyeTag = ''; // (gTry, kept on the phone: sent from here with no answer, so it can be this family's own access)
const GREAD = 700, gTag = (em, b) => em + ' ' + b.slice(-24);
// the warning is on the screen: most of it, above the keyboard too
const gSeen = () => { const w = $('#g-exists'); if (!w) return false; const r = w.getBoundingClientRect(), s = $('#sheet').getBoundingClientRect(), v = window.visualViewport, top = Math.max(0, s.top, v ? v.offsetTop : 0), bot = Math.min(s.bottom, v ? v.offsetTop + v.height : innerHeight); return Math.min(r.bottom, bot) - Math.max(r.top, top) >= Math.min(r.height, bot - top) * .6; };
const gShow = w => w.scrollIntoView({ block: w.offsetHeight > $('#sheet').clientHeight * .9 ? 'start' : 'center' }); // large text: from its title
// Read: it was on the screen for GREAD in all. With large text the warning and the button do not fit together, so what
// counts is that it was seen, not that it still is when Guardar is tapped.
function gWatch(tag) {
  if (gEyeTag === tag) return; /* the same warning, asked again: the time already read counts */ clearInterval(gEye); gSaid = ''; gEyeTag = tag; const w = $('#g-exists'); let seen = 0, last = performance.now(); /* not the clock, which can go back */
  gEye = setInterval(() => {
    const now = performance.now(), dt = Math.min(now - last, 200); last = now; if (!w || !w.isConnected) return clearInterval(gEye);
    if (!document.hidden && document.body.classList.contains('open') && gSeen()) seen += dt; if (seen >= GREAD) { gSaid = tag; clearInterval(gEye); }
  }, 100);
}
async function gLook() { // the mark of an access that is not the one this phone saved there, written on the sheet; '' when there is none
  const em = gTok.email || 'Google', b = await cloudRpc('gvault_get', {}, gTok.t); if (!gTok || (gTok.email || 'Google') !== em) return '';
  if (!b || b.slice(-24) === LS.get('gMine', '') || LS.get('gTry', []).includes(b.slice(-24))) return '';
  const e = $('#g-pass'); if (!e || !$('#sheet [data-a="gsaveok"]')) return gTag(em, b);
  if (!$('#g-exists')) { const d = document.createElement('div'); d.className = 'alert amber'; d.id = 'g-exists'; const maybe = !LS.get('gMine', '') && !!LS.get('gSaved', '') && !gOtherAcc(em); /* saved by 101, which did not note which one it was */ d.innerHTML = `<b>${tr('Esta conta já guarda o acesso de uma família.')}</b>${tr(maybe ? 'Se for o desta, podes guardar por cima. Se for de outra família, é substituído.' : 'Só cabe um. Se guardares este, o anterior é substituído. Para outro bebé, usa outra conta Google ou «Guardar com nome e frase».')}`; e.closest('label').before(d); gShow(d); } // it comes in above the button: brought into view, or the person would not know
  const tag = gTag(em, b); if (gSaid !== tag) gWatch(tag); return tag;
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
    if (gBusy) return toast('A preparar…'); // a second tap while the first is still being answered is not a second answer
    const p = $('#g-pass').value; if (!syncCfg || !syncCfg.sec) return; if (!gTok) return toast('A sessão expirou: inicia sessão outra vez');
    if (p.length < G_MIN) return toast(`A frase precisa de pelo menos ${G_MIN} caracteres`); if (p !== $('#g-pass2').value) return toast('As duas frases não coincidem');
    toast('A preparar…'); const was = LS.get('gSaved', ''), old = gOtherAcc(gTok.email) ? was : '', sec0 = syncCfg.sec, said = gSaid, tok = gTok, form = $('#g-pass'), here = () => $('#g-pass') === form && document.body.classList.contains('open'), lock = on => ['#g-pass', '#g-pass2'].forEach(x => { const e = $(x); if (e && here()) e.readOnly = on; }); gBusy = true; lock(true); // the phrase sent is the one on the sheet
    try { const k = await gKey(p), holds = await gLook(); if (gTok !== tok || !syncCfg || syncCfg.sec !== sec0) return toastOff(); if (holds && holds !== said) { const w = $('#g-exists'); if (!w || !here()) return toast('Esta conta já guarda o acesso de uma família.'); toastOff(); return gShow(w); } // read first, then Guardar again
      const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, cu8(syncCfg.sec))), o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12);
      LS.set('gTry', [...LS.get('gTry', []), cb64(o).slice(-24)].slice(-5)); await cloudRpc('gvault_put', { p_blob: cb64(o) }, tok.t); if (!syncCfg || syncCfg.sec !== sec0) return toast('O acesso ficou guardado, mas é da família anterior');
      LS.set('gSaved', tok.email || 'Google'); LS.set('gMine', cb64(o).slice(-24)); gUnmark(tok.email, syncCfg.sec); render(true); toastOff();
      if (document.body.classList.contains('open') && !here()) return toast($('#sheet [data-a="gsaveok"]') ? 'Ficou guardado com a frase anterior. Para a mudar, toca em Guardar.' : 'Acesso guardado'); // another sheet was opened meanwhile: it stays
      openSheet(`<h3>Acesso guardado<button class="btn sm" data-a="close">Fechar</button></h3><p data-t>${tx('Num telemóvel novo: Mais › Família e partilha, "Recuperar com Google", a conta {a} e a frase que acabaste de escolher', { a: `<b data-notr>${esc(tok.email)}</b>` })}.</p><p class="mute">Ninguém consegue repor a frase. Aponta-a num sítio seguro.</p>${old && old !== 'Google' ? `<p class="mute" id="g-old" data-t>${tx('O acesso guardado em {a} continua no servidor e a funcionar. Para o apagar: «Apagar a conta Google do servidor», com essa conta.', { a: `<b data-notr>${esc(old)}</b>` })}</p>` : ''}`); }
    catch (e) { if (e.status === 401 && e.code !== '42501') { if (gTok === tok) gTok = null; return toast('A sessão expirou: inicia sessão outra vez'); } toast('Não foi possível guardar: ' + (navigator.onLine ? 'tenta de novo' : 'sem rede')); }
    finally { gBusy = false; lock(false); }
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
  if (!mine && !LS.set('ghMark', id)) { const e = new Error('Armazenamento cheio: exporta os dados'); e.full = 1; throw e; } // (or its own note would stop it the next time)
  // noted before asking: an answer that is lost leaves it known as ours
  const see = async () => { const r = await gh(GH_MARK); if (r.status === 404) return null; if (!r.ok) throw ghStatus(r.status); const j = await r.json(); try { return { ...JSON.parse(b64d(j.content)), sha: j.sha }; } catch (e) { return { sha: j.sha }; } };
  let m = await see(); if (m) return m.id === id ? '' : { at: +m.at || 0 };
  const r = await gh(GH_MARK, { method: 'PUT', body: JSON.stringify({ message: 'passagem para a família cifrada', content: b64e(JSON.stringify({ id, at: Date.now() })) }) });
  if (r.status === 409 || r.status === 422) { m = await see(); return m && m.id !== id ? { at: +m.at || 0 } : ''; }
  if (!r.ok && (r.status >= 500 || r.status === 429 || r.status === 403 && r.headers.get('x-ratelimit-remaining') === '0')) throw ghStatus(r.status); // GitHub is busy: asked again later, or two families could be made
  ghMove.noNote = !r.ok; return ''; // (a token that only reads cannot leave the note: the person is told at the end)
}
async function ghUnclaim(cfg = syncCfg) { const id = LS.get('ghMark', null); if (!id || !cfg || cfg.cloud) return; try { const r = await gh(GH_MARK, {}, cfg); if (r.ok) { const j = await r.json(); if (JSON.parse(b64d(j.content)).id === id) { const d = await gh(GH_MARK, { method: 'DELETE', body: JSON.stringify({ message: 'passagem desfeita', sha: j.sha }) }, cfg); if (!d.ok) return; } } LS.set('ghMark', null); } catch (e) { } } // without network it stays, and is known as ours next time
const ghLocalN = () => [...recs.values()].filter(r => r.u > 0).length;
function ghMoveSheet(st, msg) {
  // the person closed this sheet and is writing in another one: it stays, and the end is told in a line
  if (st && st !== 'joingh' && document.body.classList.contains('open') && !$('#ghm-msg') && !$('#ghm-done')) return void toast(st === 'done' ? 'Feito: este telemóvel está na família cifrada' : 'Não foi possível passar. Abre outra vez «Passar para a família cifrada».');
  const head = `<h3>Passar para a família cifrada<button class="btn sm" data-a="close">Fechar</button></h3>`;
  if (st === 'joingh') return openSheet(`<h3>Entrar nesta família?<button class="btn sm" data-a="close">Agora não</button></h3><div class="alert amber"><b>Não foi possível ler o repositório do GitHub</b><span data-t>${tx('Erro: {a}. Nada foi mudado.', { a: esc(tr(msg || '?')) })}</span></div><p class="mute">Sem essa leitura, o que outro telemóvel enviou e este ainda não recebeu fica de fora da família.</p><button class="btn pri wide" data-a="joinok">Tentar de novo</button><button class="btn wide" style="margin-top:.5rem" data-a="joinok" data-v="nogh">Entrar só com os registos deste telemóvel</button>`);
  if (st === 'other') return openSheet(`${head}<div class="alert amber" id="ghm-other"><b>Outro telemóvel já passou para a família cifrada</b><span data-t>${tx('Foi em {a}. Se este telemóvel criar outra família, os dois deixam de ver os registos um do outro.', { a: esc(msg ? new Date(msg).toLocaleString(document.documentElement.lang || 'pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '?') })}</span></div><p>Pede um convite nesse telemóvel (Mais › Família e partilha › Convidar para registar) e abre-o aqui. Os registos dos dois juntam-se, sem repetidos.</p><button class="btn pri wide" data-a="close">Vou pedir o convite</button><button class="btn wide" style="margin-top:.5rem" data-a="ghmovego" data-v="${ghMove.local ? 'local' : ''}mine">Criar outra família na mesma</button><p class="mute" id="ghm-msg" style="margin-top:.7rem"></p>`);
  if (st === 'big') return openSheet(`${head}<div class="alert amber" id="ghm-big"><b>Há registos grandes demais para o servidor</b><span data-t>${tx('{a}: têm uma imagem antiga. Nada foi mudado.', { a: esc(msg) })}</span></div><p class="mute">Podes passar na mesma: esses registos ficam guardados só neste telemóvel, e todos os outros passam.</p><button class="btn pri wide" data-a="ghmovego" data-v="${ghMove.local ? 'local' : ''}${ghMove.mine ? 'mine' : ''}big">Passar, e deixar esses só neste telemóvel</button><p class="mute" id="ghm-msg" style="margin-top:.7rem"></p>`);
  if (st === 'gh') return openSheet(`${head}<div class="alert amber"><b>Não foi possível ler o repositório do GitHub</b><span data-t>${tx('Erro: {a}. Nada foi mudado.', { a: esc(tr(msg || '?')) })}</span></div><p class="mute">Sem essa leitura, o que outro telemóvel enviou e este ainda não recebeu fica de fora da família.</p><button class="btn pri wide" data-a="ghmovego">Tentar de novo</button><button class="btn wide" style="margin-top:.5rem" data-a="ghmovego" data-v="local">Passar só com os registos deste telemóvel</button><p class="mute" id="ghm-msg" style="margin-top:.7rem"></p>`);
  if (st === 'fail') return openSheet(`${head}<div class="alert red"><b>Não foi possível passar</b><span data-t>${tx('Erro: {a}. Nada foi mudado: este telemóvel continua ligado ao GitHub.', { a: esc(tr(msg || '?')) })}</span></div><button class="btn pri wide" data-a="ghmovego">Tentar de novo</button><p class="mute" id="ghm-msg" style="margin-top:.7rem"></p>`);
  if (st === 'done') return openSheet(`${head}<div class="alert info" id="ghm-done"><b>Feito: este telemóvel está na família cifrada</b><span data-t>${tx('{a} registos enviados cifrados e confirmados no servidor. O GitHub foi desligado deste telemóvel.', { a: msg })}</span></div>${ghMove.noNote ? '<p class="mute">O token só deixa ler, por isso não ficou nenhum aviso no repositório: diz aos outros para não passarem também, e para entrarem com o teu convite.</p>' : ''}${ghWasHtml()}<p>Os outros telemóveis têm de entrar na família com um convite novo:</p><div class="row" style="flex-wrap:wrap"><button class="btn sm pri" data-a="faminvite" data-v="full">Convidar para registar</button><button class="btn sm" data-a="faminvite" data-v="view">Convidar só para ver</button></div>`);
  openSheet(`${head}<p><span data-t>${tx('Este telemóvel tem {a} registos.', { a: ghLocalN() })}</span> <span>Nesta conta entram também o perfil do bebé e os apagados.</span> <span>A app faz isto, por esta ordem:</span></p><p><b>Só um telemóvel passa.</b> <span>Os outros entram depois com o convite dele. Se outro já passou, pede-lhe o convite em vez de carregar aqui.</span></p><ol style="margin:.3rem 0 .8rem 1.2rem;line-height:1.5"><li>Ler uma última vez o repositório do GitHub.</li><li>Criar a família e enviar todos os registos cifrados.</li><li>Confirmar no servidor que estão lá todos.</li><li>Só então desligar o GitHub deste telemóvel.</li></ol><p class="mute">Se alguma coisa falhar, fica tudo como está.</p><button class="btn pri wide" data-a="ghmovego">Passar agora</button><p class="mute" id="ghm-msg" style="margin-top:.7rem"></p>`);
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
// (the note too: with it left there, the other phones would be told of a passage that did not happen)
const ghTidy = () => { if (!DEMO && !ghMove.busy && navigator.onLine && (ghTries().length || ghOld() && LS.get('ghMark', null))) ghTidy.p = ghBusyElse().then(async b => { if (b || ghMove.busy) return; await ghTryDrop(); if (!ghMove.busy) await ghUnclaim(); }).catch(() => { }); };
setTimeout(ghTidy, 4000); addEventListener('online', () => setTimeout(ghTidy, 2000));
const CLOUD_MAX = 120000; // characters of one encrypted record: the server refuses more, without saying so (schema.sql)
// (a lock of the browser goes away with the window that had it, also when Android kills the app; the time is for browsers without it)
const ghBusyElse = async () => { try { if (navigator.locks) return (await navigator.locks.query()).held.some(l => l.name === GH_LOCK()); } catch (e) { } return ghLocked(); };
const GH_LOCK = () => 'ghmove:' + (typeof PROFILE === 'string' ? PROFILE : '');
async function ghMove(localOnly, skipBig, mine) {
  if (ghMove.busy) return;
  if (!navigator.locks) return ghMoveDo(localOnly, skipBig, mine);
  // the window of an app killed half way keeps its lock for an instant after the app is opened again: wait a little before
  // saying that another window is at it (a tap that did nothing looked like the app being stuck)
  if (ghMove.wait) return; ghMove.wait = true; const m = $('#ghm-msg'); const c = new AbortController(), T = setTimeout(() => c.abort(), 6000);
  try { return await navigator.locks.request(GH_LOCK(), { signal: c.signal }, () => { clearTimeout(T); ghMove.wait = false; LS.set('ghLock', 0); adopt(); if (m && !document.body.classList.contains('open')) return; /* closed while it waited */ if (!ghOld()) return void render(true); return ghMoveDo(localOnly, skipBig, mine); }); }
  catch (e) { if (!c.signal.aborted) throw e; toast('Já está a passar noutra janela desta app'); } finally { clearTimeout(T); ghMove.wait = false; }
}
async function ghMoveDo(localOnly, skipBig, mine) {
  if (!ghOld() || VIEWER() || ghMove.busy) return;
  if (!cloudOn()) return toast('A família cifrada não está disponível neste telemóvel');
  if (!navigator.onLine) return toast('Sem rede');
  if (ghLocked()) return toast('Já está a passar noutra janela desta app');
  ghMove.busy = true; ghMove.noNote = false; ghMove.local = !!localOnly; ghMove.mine = !!mine; if (localOnly) ghPullAll.read = ''; const from = syncCfg, beat = () => LS.set('ghLock', Date.now()), say = t => { beat(); const m = $('#ghm-msg'); if (m) m.textContent = tr(t); }; beat();
  for (let i = 0; i < 150 && syncSt.busy; i++) await new Promise(r => setTimeout(r, 100)); // a sync with GitHub in flight ends first
  syncSt.busy = true; syncSt.run = null; const free = () => { ghMove.busy = false; syncSt.busy = false; LS.set('ghLock', 0); }; await ghTidy.p; await ghTryDrop();
  let cfg = null, made = false, all, since = 0;
  try {
    if (!localOnly) { say('A ler o repositório do GitHub…'); try { await ghPullAll(); } catch (e) { cxE('SYNC-008', e, { f: 'ler' }); free(); return ghOld() && ghMoveSheet('gh', ghErr(e)); } }
    // what does not fit is known before anything is created, and stays out only when the person says so
    const big = []; const only = await cloudFromSecret(cb64(crypto.getRandomValues(new Uint8Array(32)))); for (const r of recs.values()) if (r.u > 0 && JSON.stringify(r).length > CLOUD_MAX / 4 && (await cloudEnc(r, only)).length > CLOUD_MAX) big.push(r);
    if (big.length && !skipBig) { cKeyFor = ''; free(); return ghMoveSheet('big', big.slice(0, 5).map(r => new Date(r.ts || r.u).toLocaleDateString('pt-PT')).join(', ') + (big.length > 5 ? ' +' + (big.length - 5) : '')); }
    all = [...recs.values()].filter(r => r.u > 0 && !big.includes(r)); const want = new Map(all.map(r => [r.id, r.u]));
    cfg = await cloudFromSecret(cb64(crypto.getRandomValues(new Uint8Array(32))));
    if (!mine) { let o = ''; try { o = await ghClaim(); } catch (e) { if (e.full) throw e; if (!localOnly) { cKeyFor = ''; free(); return ghOld() && ghMoveSheet('gh', ghErr(e)); } } if (o) { cKeyFor = ''; free(); return ghMoveSheet('other', o.at); } }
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
    await ghUnclaim(from); // (also when this phone was disconnected half way)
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
