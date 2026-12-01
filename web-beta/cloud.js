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
async function cloudKey() { if (cKeyFor !== syncCfg.enc) { cKey = await crypto.subtle.importKey('raw', cunb64(syncCfg.enc), 'AES-GCM', false, ['encrypt', 'decrypt']); cKeyFor = syncCfg.enc; } return cKey; }
async function cloudEnc(r) { const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await cloudKey(), cu8(JSON.stringify(r)))); const o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return cb64(o); }
async function cloudDec(d) { const b = cunb64(d); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, await cloudKey(), b.subarray(12)))); }
async function cloudRpc(fn, body) {
  const r = await fetch(`${CLOUD.url}/rest/v1/rpc/${fn}`, { method: 'POST', cache: 'no-store', headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) { let m = ''; try { m = (await r.json()).message || ''; } catch (e) { } throw new Error(m === 'forbidden' ? 'Sem permissão para escrever nesta família' : m === 'family_full' ? 'A família atingiu o limite de registos' : 'Servidor ' + r.status); }
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
const cSent = b => LS.get('cs:' + b, {});
async function cloudSync(manual) {
  if (syncSt.busy) return;
  if (!navigator.onLine) { if (manual === true) toast('Sem rede: as alterações ficam guardadas e sincronizam depois'); return; }
  syncSt.busy = true; let changed = false;
  try {
    let since = LS.get('csince', 0); const touched = new Map();
    for (let page = 0; page < 400; page++) {
      const rows = await cloudRpc('rec_pull', { p_fam: syncCfg.fam, p_since: since }); if (!rows || !rows.length) break;
      for (const row of rows) {
        since = Math.max(since, row.seq); let r; try { r = clean(await cloudDec(row.d)); } catch (e) { continue; }
        if (!r || r.id !== row.id) continue; // the server cannot swap one record for another
        const l = recs.get(r.id), b = bucketOf(r);
        if (!l || (r.u || 0) > (l.u || 0)) { recs.set(r.id, r); changed = true; if (!touched.has(b)) touched.set(b, cSent(b)); touched.get(b)[r.id] = r.u; }
      }
      if (rows.length < 500) break;
    }
    for (const [b, sent] of touched) { persist(b); LS.set('cs:' + b, sent); }
    LS.set('csince', since);
    if (VIEWER() || !syncCfg.wk) dirty.clear();
    else for (const b of [...dirty.keys()]) {
      const v = dirty.get(b), sent = cSent(b), todo = bucketRecs(b).filter(r => r.u > 0 && sent[r.id] !== r.u);
      for (let i = 0; i < todo.length; i += 50) {
        const part = todo.slice(i, i + 50), rows = [];
        for (const r of part) rows.push({ id: r.id, u: r.u, d: await cloudEnc(r) });
        await cloudRpc('rec_push', { p_fam: syncCfg.fam, p_wkey: syncCfg.wk, p_rows: rows });
        for (const r of part) sent[r.id] = r.u; LS.set('cs:' + b, sent);
      }
      if (dirty.get(b) === v) dirty.delete(b);
    }
    syncSt.err = ''; syncSt.errSince = 0; syncSt.last = Date.now(); LS.set('lastSync', syncSt.last);
    if (manual === true) toast('Sincronizado');
  } catch (e) { syncSt.err = e.message && !/fetch/i.test(e.message) ? e.message : 'Sem ligação ao servidor'; if (!syncSt.errSince) syncSt.errSince = Date.now(); if (manual === true) toast('Sincronização: ' + syncSt.err); }
  syncSt.busy = false; LS.set('dirty', [...dirty.keys()]);
  if (changed) { cache = {}; scheduleNativeSoon(); }
  render();
}
function cloudAttach(cfg) {
  syncCfg = cfg; LS.set('sync', cfg); LS.set('csince', 0);
  for (const b of LS.get('buckets', [])) LS.set('cs:' + b, {});
  new Set([...recs.values()].map(bucketOf)).forEach(b => dirty.set(b, 1)); LS.set('dirty', [...dirty.keys()]);
}
function cloudParse(code) {
  code = String(code || '').trim(); let m;
  if ((m = /^AF2\.([\w-]{40,50})$/.exec(code))) return { sec: m[1] };
  if ((m = /^AV2\.([0-9a-f]{40})\.([\w-]{43})$/.exec(code))) return { fam: m[1], enc: m[2] };
  return null;
}
function cloudCardHtml() {
  if (syncCfg && syncCfg.cloud) return `<p><b>Ligado</b> à família</p><small>${syncSt.err ? 'Erro: ' + esc(syncSt.err) : syncSt.last ? 'Última sincronização: ' + dmy(syncSt.last) + ' ' + hm(syncSt.last) : 'Ainda não sincronizou'}${dirty.size ? ' · alterações por enviar' : ''}</small>
    <div class="row" style="margin-top:.7rem;flex-wrap:wrap"><button class="btn sm pri" data-a="syncnow">Sincronizar agora</button><button class="btn sm" data-a="faminvite" data-v="full">Convidar para registar</button><button class="btn sm" data-a="faminvite" data-v="view">Convidar só para ver</button></div>
    <small style="display:block;margin-top:.6rem">Os registos saem deste telemóvel cifrados: o servidor não os consegue ler. Quem tiver o convite consegue, por isso envia-o por um canal privado.</small>
    <div class="row" style="margin-top:.7rem;flex-wrap:wrap"><button class="btn sm" data-a="unsync">Desligar este telemóvel</button><button class="btn sm" data-a="famdelete">Apagar a família do servidor</button></div>`;
  return `<p>Os dados estão guardados só neste telemóvel. Cria uma família para os partilhar com outro telemóvel, sem contas.</p>
    <button class="btn pri wide" data-a="famnew">Criar família</button>
    <label class="f" style="margin-top:.9rem"><span>Ou cola um convite</span><input type="text" id="sy-code" placeholder="AF2…" autocomplete="off" autocapitalize="off"></label><button class="btn sm pri" data-a="usecode">Entrar na família</button>`;
}
const CLOUD_ACTIONS = {
  async famnew() {
    if (!navigator.onLine) return toast('Sem rede');
    try { const cfg = await cloudFromSecret(cb64(crypto.getRandomValues(new Uint8Array(32)))); await cloudRpc('fam_create', { p_fam: cfg.fam, p_wkey: cfg.wk }); cloudAttach(cfg); toast('Família criada'); render(true); syncNow(true); }
    catch (e) { toast('Não foi possível criar a família'); }
  },
  async faminvite(d) {
    if (!syncCfg || !syncCfg.cloud) return;
    if (d.v === 'view') { await copy(`AV2.${syncCfg.fam}.${syncCfg.enc}`); toast('Convite só para ver copiado'); }
    else if (syncCfg.sec) { await copy('AF2.' + syncCfg.sec); toast('Convite para registar copiado'); }
  },
  famdelete() { openSheet(`<h3>Apagar a família do servidor?<button class="btn sm" data-a="close">Fechar</button></h3><p>Os registos cifrados são apagados do servidor e os outros telemóveis deixam de sincronizar. Os registos guardados neste telemóvel mantêm-se.</p><button class="btn red wide" data-a="famdeleteok">Apagar do servidor</button>`); },
  async famdeleteok() {
    try { await cloudRpc('fam_delete', { p_fam: syncCfg.fam, p_wkey: syncCfg.wk }); syncCfg = null; LS.set('sync', null); syncSt.err = ''; document.body.classList.remove('open'); render(true); toast('Família apagada do servidor'); }
    catch (e) { toast('Não foi possível apagar: ' + (navigator.onLine ? e.message : 'sem ligação')); }
  }
};
// Join with a code. Returns true when the code was a family code (valid or not), so the caller stops there.
async function cloudJoin(code, asViewer) {
  const c = cloudParse(code); if (!c) return false;
  if (!cloudOn()) { toast('Esse código não é válido'); return true; }
  const cfg = c.sec ? await cloudFromSecret(c.sec) : { cloud: 1, repo: 'família', fam: c.fam, enc: c.enc };
  if (asViewer) delete cfg.wk, delete cfg.sec;
  try { await cloudRpc('rec_pull', { p_fam: cfg.fam, p_since: 1e15 }); } catch (e) { toast('Sem ligação ao servidor'); return true; }
  if (!asViewer && !cfg.wk) { toast('Esse convite é só para ver'); return true; }
  cloudAttach(cfg);
  if (asViewer) { dirty.clear(); LS.set('viewer', true); me = 'Visita'; LS.set('me', me); tab = 'home'; document.body.classList.remove('open'); }
  else toast('Ligado');
  render(true); syncNow(true); return true;
}
