// ---------- Advanced understanding: Gemini Nano on the phone (test APK, plugin "Nano") ----------
// Only for logging by text or voice, and only when nlu.js is unsure or a detail is missing. The model reads the
// sentence on the phone (Android AICore): nothing is sent anywhere. Its answer is JSON with a closed schema, checked
// field by field with the same limits as clean(); anything invalid, absurd or late (2.5 s) is thrown away and nlu.js
// is used without a word. The model never saves: what it understood always goes to the confirmation sheet, and
// missing details become the usual follow-up questions. The context has the baby's age, the time and the last record
// of each kind: never names.
const NANO_MS = 2500;
const devKey = k => LS_BASE + 'p:' + k; // this phone, whatever baby is open
// (the demonstration writes apart; it sees what this phone can do, never the sentences this family taught)
const devGet = (k, d) => { try { const o = DEMO ? localStorage.getItem('btd:p:' + k) : null, v = o != null ? o : DEMO && k === 'lgEx' ? null : localStorage.getItem(devKey(k)); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const devSet = (k, v) => { try { localStorage.setItem(DEMO ? 'btd:p:' + k : devKey(k), JSON.stringify(v)); } catch (e) { } };
const nanoBridge = () => { const c = window.Capacitor; return !!(c && typeof c.nativePromise === 'function' && Array.isArray(c.PluginHeaders) && c.PluginHeaders.some(p => p.name === 'Nano')); };
const nanoCall = (m, o) => cxNat('Nano', m, window.Capacitor.nativePromise('Nano', m, o || {}));
let nanoSt = devGet('nanoSt', null), nanoBusy = false;
// Supported: the plugin is in the APK and the phone does not say "unavailable" (it may still need the download).
// Gemini Nano is only in the test version for now (under /beta/): the live app reads with the rules alone
// Gemini Nano in the live version: off until it is approved (docs/live/publicar.sh publishes the live APK that has it)
const NANO_LIVE = true;
const NANO_SUPPORTED = () => (NANO_LIVE || typeof TEST_ONLY === 'function' && TEST_ONLY()) && nanoBridge() && !!nanoSt && nanoSt.status !== 'unavailable';
const NANO_ON = () => NANO_SUPPORTED() && nanoSt.status === 'available' && devGet('nano', true) !== false;
async function nanoRefresh() {
  if (!nanoBridge()) return null;
  try { const r = await nanoCall('status'); nanoSt = { ...r, t: Date.now() }; }
  catch (e) { nanoSt = { status: 'unavailable', why: String(e && e.message || e), t: Date.now() }; }
  devSet('nanoSt', nanoSt);
  // switched on and the model not yet on the phone: ask Android for it once a day, in the background (never blocks)
  if (!DEMO && nanoSt.status === 'downloadable' && devGet('nano', true) !== false && devGet('nanoDlAsked', 0) < Date.now() - 864e5) { devSet('nanoDlAsked', Date.now()); nanoDownload(); }
  return nanoSt;
}
function nanoLog(r, ms, why) {
  const L = devGet('nanoLog', []); L.push({ t: Date.now(), r, ms: ms == null ? null : Math.round(ms), why: why ? String(why).slice(0, 120) : '' }); devSet('nanoLog', L.slice(-10));
  if (typeof micLog === 'function') micLog('nano', r + (ms != null ? ' · ' + Math.round(ms) + ' ms' : '') + (why ? ' · ' + why : ''));
}
function nanoDownload() {
  if (!nanoBridge()) return;
  try {
    const h = window.Capacitor.addListener('Nano', 'download', d => {
      d = d || {}; const pct = d.total > 0 ? Math.min(100, Math.round(d.got / d.total * 100)) : null;
      devSet('nanoDl', { s: d.state, pct, t: Date.now(), code: d.code || '' });
      if (d.state === 'done' || d.state === 'error') { try { h.remove(); } catch (e) { } nanoLog(d.state === 'done' ? 'descarregado' : 'erro', null, d.code); nanoRefresh().then(nanoPaint); }
      nanoPaint();
    });
  } catch (e) { }
  devSet('nanoDl', { s: 'started', pct: 0, t: Date.now() });
  nanoCall('download').catch(e => { devSet('nanoDl', { s: 'error', t: Date.now(), code: String(e && e.message || e) }); nanoPaint(); });
}

// What the model is told. In English, short: the small model follows English instructions best, in any language.
const NANO_TYPES = ['breast', 'bottle', 'solid', 'nappy', 'sleep', 'wake', 'temp', 'med', 'pump', 'tummy', 'symptom', 'note'];
const NANO_COLS = ['meconium', 'yellow', 'green', 'brown', 'red', 'black', 'white'];
const NANO_CONS = ['runny', 'soft', 'seedy', 'formed', 'hard', 'mucousy'];
const NANO_KEYS = ['type', 'time', 'minutes_ago', 'duration_min', 'side', 'amount', 'unit', 'milk', 'wet', 'dirty', 'color', 'consistency', 'temp', 'temp_unit', 'medicine', 'foods', 'notes'];
const NANO_INSTR = `You turn a parent's short message about their baby into JSON. Reply with JSON only, no other text.
Schema: {"records":[{"type":one of ${NANO_TYPES.join('|')},"time":"HH:MM" or null,"minutes_ago":number or null,"duration_min":number or null,"side":"L"|"R"|"B" or null,"amount":number or null,"unit":"ml"|"oz" or null,"milk":"breast"|"formula" or null,"wet":true|false or null,"dirty":true|false or null,"color":one of ${NANO_COLS.join('|')} or null,"consistency":one of ${NANO_CONS.join('|')} or null,"temp":number or null,"temp_unit":"C"|"F" or null,"medicine":string or null,"foods":string or null,"notes":string or null}]}
Rules: one record per event, at most 15, in the order said; two events of the same kind are two records. breast = breastfeeding (side L left, R right, B both). bottle = bottle feed (amount, milk: breast milk or formula). solid = food eaten (foods). nappy = diaper (wet = pee, dirty = poo). sleep = fell asleep or slept (duration_min if said). wake = woke up. temp = temperature. med = medicine or vitamin. pump = breast pumping. tummy = tummy time. symptom = vomit, cough, rash, other symptom (notes). note = anything else (notes).
time is the clock time the event started if said; minutes_ago if said as "x minutes/hours ago"; otherwise both null. Use null for anything not said. Never guess numbers. Never invent names.
The context may have "words" (this family's own words, spelled right) and "examples" (earlier messages of this family with the records they confirmed): follow them.`;

function nanoContext(now) {
  const last = {}, H2 = t => hm(t);
  const f = list('feed'), b = f.find(r => r.m === 'breast' && r.end), bo = f.find(r => r.m === 'bottle'), so = f.find(r => r.m === 'solid');
  if (b) last.breast = H2(b.ts) + ' ' + (b.lm > 0 && b.rm > 0 ? 'B' : b.lm > 0 ? 'L' : 'R') + ' ' + Math.round((b.lm || 0) + (b.rm || 0)) + ' min';
  if (bo) last.bottle = H2(bo.ts) + ' ' + (bo.ml || '?') + ' ml ' + (bo.milk || '');
  if (so) last.solid = H2(so.ts);
  const n = list('nappy')[0]; if (n) last.nappy = H2(n.ts) + (n.w ? ' wet' : '') + (n.d ? ' dirty' : '');
  const s = list('sleep')[0]; if (s) last.sleep = s.end ? H2(s.ts) + '-' + H2(s.end) : 'asleep since ' + H2(s.ts);
  const t = (typeof msTemps === 'function' ? msTemps() : list('temp'))[0]; if (t) last.temp = H2(t.ts) + ' ' + t.c + ' C';
  const m = list('med')[0]; if (m) last.med = H2(m.ts);
  const a = ageDays();
  return { now: hm(now), baby_age_days: a, units: IMPERIAL ? 'imperial' : 'metric', next_breast_side: nextSide(), last };
}
// The model's text: JSON, maybe wrapped in a code fence. Anything else is invalid.
function nanoJSON(txt) {
  const s = String(txt || '').replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim(), a = s.indexOf('{'), z = s.lastIndexOf('}');
  if (a < 0 || z <= a) return null;
  try { const o = JSON.parse(s.slice(a, z + 1)); return o && typeof o === 'object' ? o : null; } catch (e) { return null; }
}
// Field by field: every value must be of the right kind and within the same limits as the rest of the app; one wrong
// value and the whole answer is thrown away (nlu.js takes over). Returns { recs, miss } or { bad: reason }.
function nanoCheck(o, now) {
  now = now || Date.now();
  const arr = o && Array.isArray(o.records) ? o.records : o && o.type ? [o] : null;
  if (!arr || !arr.length) return { bad: 'sem registos' };
  if (arr.length > 15) return { bad: 'registos a mais' };
  const out = [], miss = [];
  const num = (v, lo, hi, k) => { if (v == null) return null; const x = typeof v === 'number' ? v : typeof v === 'string' && /^\d+([.,]\d+)?$/.test(v.trim()) ? parseFloat(v.replace(',', '.')) : NaN; if (!isFinite(x) || x < lo || x > hi) throw new Error(k + '=' + v); return x; };
  const str = (v, max, k) => { if (v == null || v === '') return null; if (typeof v !== 'string') throw new Error(k); const s = v.replace(/\s+/g, ' ').trim(); return s ? s.slice(0, max) : null; };
  const one = (v, list, k) => { if (v == null || v === '') return null; if (!list.includes(v)) throw new Error(k + '=' + v); return v; };
  const bool = (v, k) => { if (v == null) return null; if (typeof v !== 'boolean') throw new Error(k); return v; };
  try {
    for (const it of arr) {
      if (!it || typeof it !== 'object' || Array.isArray(it)) throw new Error('registo');
      for (const k in it) if (!NANO_KEYS.includes(k)) throw new Error('campo ' + k);
      const type = one(it.type, NANO_TYPES, 'type'); if (!type) throw new Error('type');
      // when: a clock time in the last 24 hours, or minutes ago; otherwise now
      let ts = now; const told = it.time != null || it.minutes_ago != null;
      if (it.time != null) { const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(it.time)); if (!m) throw new Error('time=' + it.time); const d = new Date(now); d.setHours(+m[1], +m[2], 0, 0); ts = d.getTime(); if (ts > now + 5 * MIN) { d.setDate(d.getDate() - 1); ts = d.getTime(); } }
      else if (it.minutes_ago != null) ts = now - num(it.minutes_ago, 0, 1440, 'minutes_ago') * MIN;
      const dur = num(it.duration_min, 1, type === 'sleep' ? 900 : type === 'tummy' ? 120 : 180, 'duration_min');
      const side = one(it.side, ['L', 'R', 'B'], 'side'), unit = one(it.unit, ['ml', 'oz'], 'unit');
      let ml = null; if (it.amount != null) { const u = unit || (IMPERIAL ? 'oz' : 'ml'); ml = u === 'oz' ? Math.round(num(it.amount, 0.3, 14, 'amount') * 29.5735) : num(it.amount, 5, 400, 'amount'); }
      const milk = one(it.milk, ['breast', 'formula'], 'milk'), w = bool(it.wet, 'wet'), dd = bool(it.dirty, 'dirty');
      const col = one(it.color, NANO_COLS, 'color'), cons = one(it.consistency, NANO_CONS, 'consistency');
      let c = null; if (it.temp != null) c = (it.temp_unit === 'F' || IMPERIAL && it.temp_unit !== 'C' && +it.temp > 50) ? Math.round((num(it.temp, 93, 109, 'temp') - 32) / 1.8 * 10) / 10 : num(it.temp, 34, 43, 'temp');
      if (it.temp_unit != null) one(it.temp_unit, ['C', 'F'], 'temp_unit');
      const med = str(it.medicine, 60, 'medicine'), foods = str(it.foods, 80, 'foods'), notes = str(it.notes, 300, 'notes');
      // only the fields of its own kind: a bottle with a temperature is a confused answer
      const extra = { breast: [ml, c, w, dd, foods, med], bottle: [c, w, dd, foods, med, dur], solid: [c, w, dd, med, ml], nappy: [ml, c, foods, med, dur, side], sleep: [ml, c, w, dd, foods, med, side], wake: [ml, c, w, dd, foods, med, side, dur], temp: [ml, w, dd, foods, med, side, dur], med: [ml, c, w, dd, foods, side, dur], pump: [c, w, dd, foods, med], tummy: [ml, c, w, dd, foods, med, side], symptom: [ml, w, dd, foods, med, side], note: [ml, c, w, dd, foods, med, side] }[type];
      if (extra.some(v => v != null && v !== false)) throw new Error('campos de outro tipo em ' + type);
      let r;
      if (type === 'breast') {
        r = { k: 'feed', m: 'breast', ts }; if (!side || !dur) miss.push({ kind: 'breast', side, min: dur, ts, told, i: out.length });
        const st = it.time != null || !dur ? ts : ts - dur * MIN; // "mamou 15 minutos" ended now
        Object.assign(r, { ts: st, end: dur ? Math.min(st + dur * MIN, Math.max(now, st)) : st });
        if (side) Object.assign(r, { s0: side === 'R' ? 'R' : 'L', s1: side === 'L' ? 'L' : 'R' });
        if (side && dur) Object.assign(r, { lm: side === 'L' ? dur : side === 'B' ? dur / 2 : 0, rm: side === 'R' ? dur : side === 'B' ? dur / 2 : 0 });
      } else if (type === 'bottle') { r = { k: 'feed', m: 'bottle', ts }; if (milk) r.milk = milk; if (ml != null) r.ml = Math.round(ml); else miss.push({ kind: 'bottle', ts, told, milk, i: out.length }); }
      else if (type === 'solid') { r = { k: 'feed', m: 'solid', ts }; if (foods) r.food = foods; else miss.push({ kind: 'solid', ts, told, i: out.length }); if (notes) r.note = notes; }
      else if (type === 'nappy') { if (w == null && dd == null) miss.push({ kind: 'nappy', ts, told, i: out.length }); r = { k: 'nappy', ts, w: w ? 1 : 0, d: dd ? 1 : 0 }; if (col) r.col = col; if (cons) r.cons = cons; }
      else if (type === 'sleep') { if (dur) { const st = it.time != null ? ts : ts - dur * MIN; r = { k: 'sleep', ts: st, end: Math.min(st + dur * MIN, now) }; } else { if (running('sleep')) throw new Error('já está a dormir'); r = { k: 'sleep', ts }; } }
      else if (type === 'wake') { const rs = running('sleep'); if (!rs || ts <= rs.ts) throw new Error('acordou sem sono a decorrer'); r = { ...rs, end: ts, _upd: 1 }; }
      else if (type === 'temp') { if (c == null) throw new Error('temperatura sem valor'); r = { k: 'temp', ts, c }; }
      else if (type === 'med') { const ms = S().meds.filter(x => x.name), hit = med && ms.find(x => lgNorm(x.name).split(' ')[0] === lgNorm(med).split(' ')[0]); r = hit ? { k: 'med', ts, mid: hit.id, name: hit.name } : { k: 'med', ts, name: med || 'Medicação' }; }
      else if (type === 'pump') { r = { k: 'pump', ts }; if (ml != null) r.ml = Math.round(ml); if (side) r.side = side; if (dur) r.dur = dur; }
      else if (type === 'tummy') { const st = it.time != null || !dur ? ts : ts - dur * MIN; r = { k: 'tummy', ts: st, end: dur ? Math.min(st + dur * MIN, Math.max(now, st)) : st }; } // "dez minutos de bruços" ended now
      else if (type === 'symptom') { if (!notes) throw new Error('sintoma sem texto'); r = { k: 'sym', ts, text: notes }; }
      else { if (!notes) throw new Error('nota sem texto'); r = { k: 'note', ts, text: notes }; }
      if (r.ts > now + 60e3 || r.ts < now - 2 * DAY) throw new Error('hora fora dos limites');
      if (r.end != null && r.end < r.ts) r.end = r.ts;
      if (told) r._t = 1;
      // the same check as every saved record
      const ok = clean({ ...r, id: 'nano-check' }); if (!ok) throw new Error('registo inválido');
      out.push(r);
    }
  } catch (e) { return { bad: e.message }; }
  return { recs: out, miss };
}
// nlu.js is unsure or a detail is missing: a note it could not place, nothing understood, or a follow-up question.
// Also when the sentence has what the rules read badly: numbers or times in words (as the offline voice writes them,
// "vinte minutos", "half past two"), or a colour or texture of a nappy that did not make it into the record.
const NANO_NUMW = /\b(dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|catorze|quatorze|quinze|dezasseis|dezesseis|dezassete|dezessete|dezoito|dezanove|dezenove|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|cem|cento|duzentos|meia|meio|quarto|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|hundred|half|quarter|dos|cuatro|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta|cincuenta|sesenta|cien|ciento|media|cuarto|deux|trois|quatre|cinq|sept|huit|neuf|douze|vingt|trente|quarante|cinquante|soixante|cent|demie|demi|quart)\b/;
const NANO_COLW = /\b(amarel|verde|castanh|marrom|pret|vermelh|branc|yellow|green|brown|black|red|white|pale|amarill|marron|negr|roj|blanc|jaune|vert|noir|rouge|brun)/;
const NANO_CONSW = /\b(mole|liquid|dur[oa]s?\b|pastos|grumo|seed|runny|soft|hard|watery|blanda|dura|mocos|muco|molle|moule|dur\b|grain)/;
function nanoWanted(plan, text) {
  const draft = plan.recs;
  if (plan.asks.length || !draft.length || draft.some(r => r.k === 'note' || r.k === 'sym')) return true;
  const n = ' ' + lgNorm(String(text || '')) + ' ';
  if (NANO_NUMW.test(n)) return true;
  return draft.some(r => r.k === 'nappy' && (!r.col && NANO_COLW.test(n) || !r.cons && NANO_CONSW.test(n)));
}
// Asks the model, at most 2.5 s. Resolves { recs, miss } or null (nlu.js then, without a word).
// A long text (the continuous recording): up to 4 s, the whole text, more records, the app's words and the family's
// confirmed examples in the context.
const NANO_LONG_MS = 4000, NANO_LONG = 160;
async function nanoUnderstand(text, now) {
  if (!NANO_ON() || nanoBusy) return null;
  nanoBusy = true; const t0 = performance.now(), long = String(text).length > NANO_LONG || typeof lgCtx === 'object' && !!lgCtx && !!lgCtx.talk, lim = long ? NANO_LONG_MS : NANO_MS;
  let to; const late = new Promise(res => { to = setTimeout(() => res({ late: true }), lim); });
  try {
    const ctx = nanoContext(now);
    if (typeof vozLexFor === 'function') ctx.words = vozLexFor(text, 40);
    if (typeof lgExamples === 'function') { const ex = lgExamples(text, 8); if (ex.length) ctx.examples = ex; }
    const r = await Promise.race([nanoCall('extract', { text: String(text).slice(0, 6000), lang: LANG, context: JSON.stringify(ctx), instructions: NANO_INSTR, timeout: lim, maxTokens: long ? 1024 : 320 }).then(x => x, e => ({ err: String(e && e.message || e) })), late]);
    const ms = performance.now() - t0;
    if (r.late || /timeout/.test(r.err || '')) { nanoLog('tempo esgotado', ms); return null; }
    if (r.err) { nanoLog('erro', ms, r.err); return null; }
    const o = nanoJSON(r.text); if (!o) { nanoLog('descartado', ms, 'JSON inválido'); return null; }
    const c = nanoCheck(o, now); if (c.bad) { nanoLog('descartado', ms, c.bad); return null; }
    nanoLog('aceite', ms, c.recs.map(x => x.m || x.k).join(', ')); return c;
  } finally { clearTimeout(to); nanoBusy = false; }
}

// ---------- Mais › Ajuda › Compreensão avançada: state, last uses and a test screen ----------
const NANO_STATE = { available: 'Disponível', downloadable: 'Por descarregar', downloading: 'A descarregar', unavailable: 'Indisponível neste telemóvel' };
async function nanoSheet() {
  openSheet(`<h3>Compreensão avançada<button class="btn sm" data-a="close">Fechar</button></h3>
    <p class="mute" style="margin-top:0">Gemini Nano, no telemóvel. Usado só quando a app não percebe bem um registo escrito ou falado. Tudo é feito no telemóvel: o texto não sai daqui.</p>
    <div id="nanost" class="card"><p class="mute">A verificar…</p></div>
    <h2>Testar uma frase</h2><div class="card"><input type="text" id="nanotxt" maxlength="300" autocomplete="off" placeholder="Por exemplo: mamou 10 minutos na esquerda às 3" style="width:100%"><div class="row" style="margin-top:.6rem"><button class="btn pri" style="flex:1" data-a="nanotest">Testar</button></div><p id="nanoverd" aria-live="polite" style="margin:.6rem 0 0" data-t></p><pre id="nanoout" data-notr style="white-space:pre-wrap;font-size:.8rem;margin:.4rem 0 0"></pre></div>
    <h2>Últimos usos</h2><div id="nanoev" class="card"></div>`);
  await nanoRefresh(); nanoPaint();
}
function nanoPaint() {
  const box = $('#nanost'); if (!box) return;
  const st = nanoSt, dl = devGet('nanoDl', null), rows = [];
  if (!nanoBridge()) rows.push(['Gemini Nano neste telemóvel', NATIVE ? 'Não: esta versão do APK não o tem' : 'Não: só na app Android (APK de testes)']);
  else {
    rows.push(['Este telemóvel suporta o Gemini Nano', st && st.status !== 'unavailable' ? 'Sim' : 'Não']);
    rows.push(['Estado', tr(NANO_STATE[st && st.status] || '?'), st && st.why]);
    if (st && st.version) rows.push(['Versão do modelo', '', st.version]);
    if (st && st.device) rows.push(['Telemóvel', '', st.device]);
    if (st && st.sdk) rows.push(['Android (API)', '', String(st.sdk)]);
    if (dl && (st && st.status !== 'available')) rows.push(['Transferência', dl.s === 'progress' && dl.pct != null ? tx('A descarregar… {a}%', { a: dl.pct }) : tx({ started: 'Pedida', progress: 'A descarregar', done: 'Concluída', error: 'Falhou' }[dl.s] || dl.s), dl.code]);
    rows.push(['Interruptor em Mais › Este telemóvel', devGet('nano', true) !== false ? 'Ligada' : 'Desligada']);
  }
  box.innerHTML = rows.map(([k, v, raw]) => `<div class="kv"><span>${esc(tr(k))}</span><b><span data-t>${esc(String(v).split(' · ').map(x => tr(x)).join(' · '))}</span>${raw ? `<span data-notr>${v ? ' · ' : ''}${esc(raw)}</span>` : ''}</b></div>`).join('') +
    (st && st.status === 'downloadable' ? `<button class="btn sm" data-a="nanodl" style="margin-top:.6rem">Descarregar o modelo</button>` : '');
  trDom(box);
  const ev = $('#nanoev'), L = devGet('nanoLog', []).slice().reverse();
  if (ev) { ev.innerHTML = L.length ? L.map(x => { const d = new Date(x.t); return `<div class="kv"><span data-notr>${dmy(x.t)} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}</span><b data-notr>${esc(x.r)}${x.ms != null ? ' · ' + x.ms + ' ms' : ''}${x.why ? ' · ' + esc(x.why) : ''}</b></div>`; }).join('') : `<p class="mute">Ainda não foi usado.</p>`; trDom(ev); }
}
Object.assign(EXTRA_ACTIONS, {
  nanosheet() { nanoSheet(); },
  nanodl() { devSet('nanoDlAsked', Date.now()); nanoDownload(); nanoPaint(); },
  async nanotest() {
    const el = $('#nanotxt'), v = $('#nanoverd'), out = $('#nanoout'); if (!el || !v || !out) return; const text = el.value.trim(); if (!text) return el.focus();
    out.textContent = '';
    if (!nanoBridge() || !nanoSt || nanoSt.status !== 'available') { v.textContent = tr(nanoBridge() && nanoSt && nanoSt.status !== 'unavailable' ? 'O modelo ainda não está no telemóvel.' : 'Este telemóvel não suporta o Gemini Nano.'); return; }
    v.textContent = tr('A perceber…'); const t0 = performance.now();
    let r; try { r = await nanoCall('extract', { text, lang: LANG, context: JSON.stringify(nanoContext(Date.now())), instructions: NANO_INSTR, timeout: 10000 }); } catch (e) { v.innerHTML = `${esc(tr('Erro'))}: <span data-notr>${esc(String(e && e.message || e))}</span>`; return; }
    const ms = Math.round(performance.now() - t0), o = nanoJSON(r.text), c = o ? nanoCheck(o) : { bad: 'JSON inválido' };
    v.innerHTML = `<span data-notr>${ms} ms</span>` + (ms > NANO_MS ? `<br>${esc(tr('Acima do limite de 2,5 s: no registo entraria o nlu.js'))}` : '') + `<br>${c.bad ? `${esc(tr('Descartado'))}: <span data-notr>${esc(c.bad)}</span>` : `${esc(tr('Aceite'))}: <span data-t>${esc(c.recs.map(x => describe(x).filter(Boolean).join(' · ')).join(' | '))}</span>`}`;
    out.textContent = r.text;
  }

});
['nanosheet', 'nanotest'].forEach(a => VIEW_OK.add(a));
// the state is read when the app opens in the APK (a moment later: the bridge may arrive after the page)
setTimeout(() => { if (nanoBridge()) nanoRefresh(); }, 1500);
document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.dev; if (k !== 'nano') return; devSet('nano', !!e.target.checked); nanoLog(e.target.checked ? 'ligado' : 'desligado'); });
