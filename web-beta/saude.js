'use strict';
// ---------- symptoms with buttons, allergies and conditions, foods already tried (108) ----------
// (contract: docs/108-CONTRATO.md)
const SA_V = 108; // app.js asks for it: with a page of this version and an older file, the app puts itself together again

// ---------- symptoms ----------
// A record of today's kind: {k:'sym', ts, sy:['tosse','nariz','outro'], text:'Tosse, Nariz entupido, own words', end?}. The versions before
// read only the text. The app never says what illness it is, nor that it is nothing.
const SA_SY = { tosse: 'Tosse', nariz: 'Nariz entupido', vomito: 'Vómito', bolcar: 'Bolçar muito', diarreia: 'Diarreia', obstipacao: 'Obstipação', colicas: 'Cólicas', manchas: 'Manchas na pele', apetite: 'Pouco apetite', choro: 'Muito choro', outro: 'Outro' };
const SA_OPEN = 14; // days during which a symptom without an end is still shown as not over
const saEnd = r => r.end >= r.ts ? r.end : null;
const saLabel = (c, l) => { const t = SA_SY[c]; return l === 'pt' ? t : l === 'pt-BR' ? trBR(t) : (I18N[l] || {})[t] || t; };
// The buttons and the own words of a record. When the text no longer says what the buttons say (it was changed in an older version),
// the text is what counts. It may have been written in another language: the names are looked for in all of them.
function saSplit(r) {
  const text = String(r.text || ''), sy = Array.isArray(r.sy) ? r.sy.filter(c => typeof c === 'string' && SA_SY.hasOwnProperty(c)) : [], C = sy.filter(c => c !== 'outro'); if (!sy.length) return { sy: [], free: text };
  if (!text.trim()) return { sy: C, free: '' };
  for (const l of [LANG, 'pt', 'pt-BR', 'en', 'es', 'fr']) { const base = C.map(c => saLabel(c, l)).join(', '); if (!sy.includes('outro')) { if (text === base) return { sy: C, free: '' }; } else if (!base || text.startsWith(base + ', ')) return { sy: C, free: base ? text.slice(base.length + 2) : text }; }
  return { sy: [], free: text };
}
const saText = r => { const w = saSplit(r); return [...w.sy.map(c => tr(SA_SY[c])), w.free].filter(Boolean).join(', '); };
const saDay = (t, ref) => day0(t) === day0(ref) ? tx('às {a}', { a: hm(t) }) : tx('a {d} às {a}', { d: dmy(t), a: hm(t) });
const saOver = r => saEnd(r) != null ? tx('já passou {a}', { a: saDay(r.end, r.ts) }) : '';
// what the lists, the PDF, the summary and the spreadsheet say of it
const saLine = r => [saText(r), saOver(r)].filter(Boolean).join(' · ');
const saIsOpen = (r, now = Date.now()) => Array.isArray(r.sy) && saEnd(r) == null && now - r.ts < SA_OPEN * DAY; // (one written by hand before 108 never had an end: it is not said to be still there)
// The symptoms of a period, by hour: the ones that began in it, and the ones that came from before and were not over yet
function saIn(from, to) { const C = pctx(); return [...pdIn(C, list('sym'), from, to), ...list('sym').filter(r => r.ts < from && Array.isArray(r.sy) && (saEnd(r) != null ? r.end >= from : from - r.ts < SA_OPEN * DAY))].sort((a, b) => a.ts - b.ts); }
const saNone = () => tx('Sintomas') + (LANG === 'fr' ? ' : ' : ': ') + tr('sem registo');
// clean() of app.js: only what this version knows
function saClean(r) {
  if (!('sy' in r)) return; const a = r.k === 'sym' && Array.isArray(r.sy) ? [...new Set(r.sy.filter(c => typeof c === 'string' && SA_SY.hasOwnProperty(c)))] : []; if (a.length) r.sy = a; else delete r.sy;
}

// The sheet: the buttons, the own words, when it began and when it was over
const saFields = f => [f('sy', 'sy', 'Sintomas'), f('dt', 'ts', 'Hora de início'), f('dt', 'end', 'Quando passou (vazio = ainda não passou)')];
function saSheetHtml(r) {
  const w = saSplit(r), b = (c, l, on) => `<button type="button" data-a="sytap" data-v="${c}" aria-pressed="${on}"${on ? ' class="on"' : ''}>${l}</button>`;
  return `<div class="f"><span>Sintomas (podes escolher vários)</span><div class="chips" data-sy role="group" aria-label="Sintomas">${Object.keys(SA_SY).filter(c => c !== 'outro').map(c => b(c, SA_SY[c], w.sy.includes(c))).join('')}<button type="button" data-a="syfever">Febre</button>${b('outro', 'Outro', !!w.free)}</div><small>«Febre» abre o registo da temperatura.</small></div>
    <label class="f"><span>Outro sintoma, por palavras tuas</span><textarea name="text" rows="2" maxlength="3800">${esc(w.free)}</textarea></label><div id="sy-al" aria-live="polite">${saFlagHtml(w.sy)}</div>`;
}
const saEndBtn = '<div class="chips tago"><button data-a="tago" data-v="0" data-n="end">Já passou</button></div>'; // under the hour it was over
// The warning signs the app always had (RED_FLAGS), the ones that name what was chosen, with the numbers to call. No rule of its own.
const SA_FLAG = { tosse: 1, nariz: 1, choro: 2, apetite: 3, vomito: 4, diarreia: 5, manchas: 8 };
function saFlagHtml(codes) {
  const F = [...new Set(codes.map(c => SA_FLAG[c]).filter(i => i != null))].sort((a, b) => a - b); if (!F.length) return '';
  return `<div class="alert amber"><b>Procura ajuda urgente se houver:</b><ul class="flags">${F.map(i => `<li>${RED_FLAGS[i]}</li>`).join('')}</ul><div class="row"><a class="btn red" style="flex:1" href="tel:112">Ligar 112</a><a class="btn red" style="flex:1" href="tel:808242424">SNS 24 · 808 24 24 24</a></div></div>`;
}
const saOn = sh => [...sh.querySelectorAll('[data-sy] [aria-pressed=true]')].map(b => b.dataset.v).filter(c => c !== 'outro');
// What is on the sheet goes to the record; what was not touched stays exactly as it was written
function saTake(d, sh) {
  const el = $('[name=text]', sh); if (!el) return; const on = saOn(sh), free = el.value.trim(), w = saSplit(d); if (sameV([...on].sort(), [...w.sy].sort()) && free === w.free.replace(/\r\n?/g, '\n').trim()) return;
  d.text = [...on.map(c => tr(SA_SY[c])), free].filter(Boolean).join(', '); if (on.length || Array.isArray(d.sy) || draftNew) { d.sy = [...on, ...(free ? ['outro'] : [])]; if (!d.sy.length) delete d.sy; }
}
// true when something has to be corrected before it is saved (it is already said on the sheet)
function saBad(r) {
  if (!r.text) { badField('text', 'Escreve alguma coisa'); return true; }
  if (r.end > Date.now() + 5 * MIN) { badField('end', 'A hora está no futuro'); return true; } return false;
}
// Own words that are a warning sign get the same notice as on the bar, with the numbers to call. It is saved already: nothing is asked to be logged.
function saAlarm(t) {
  if (!t || typeof nluParse !== 'function' || typeof askAlarm !== 'function') return null; const P = nluParse(t, null, { vocab: LS.get('askVocab', {}) }), tox = toxSaid(t), hurt = tox ? null : hurtFind(t);
  const fever = /\b(febre|febril|fever|fiebre|fievre)\b/.test(nluFlat(t)) && !LG_NOFEVER.test(lgNorm(t)); if (!tox && !hurt && !fever && (P.intent !== 'alarm' || lgIsLog(t, P))) return null;
  P.raw = t; P.q = true; P.ent = P.ent || {}; if (tox || hurt) P.danger = { q: t, how: {}, grave: !!tox || !!hurt.grave }; if (tox || hurt && hurt.grave) P.ent.severe = true;
  const A = askAlarm(P, { intent: 'alarm', ctx: [], sugg: [] }); A.act = null; A.pend = null; A.sugg = []; A.related = []; A.fever = fever; return A;
}
function saAfter(r, was) {
  const w = x => !x ? '' : x.k === 'sym' ? saSplit(x).free : x.k === 'feed' ? x.reaction || '' : '', t = w(r); if (!t || t === w(was)) return; const A = saAlarm(t); if (!A) return;
  toastOff(); openSheet(`<h3 style="color:var(--red)">Atenção a este sinal<button class="btn sm" data-a="close">Fechar</button></h3>${askRender(A)}<p class="mute">O registo já está guardado.</p><button class="btn wide" style="color:var(--red);margin-bottom:var(--s2)" data-a="urgent">Quando procurar ajuda urgente</button>${A.fever ? '<button class="btn wide" data-a="q" data-v="temp">Registar a temperatura</button>' : ''}`);
}
// Bebé › Saúde: the ones with no hour of end yet, one tap to say that they are over. Never a timer.
function saOpenHtml() {
  const L = list('sym').filter(r => saIsOpen(r)); if (!L.length) return '';
  return `<div class="card"><h3>Sintomas que ainda não passaram</h3>${L.map(r => `<div class="tog hj-m"><span data-t><b>${esc(saText(r))}</b><br><small>${esc(tx('Começou {a}', { a: saDay(r.ts, Date.now()) }))}</small></span>${VIEWER() ? '' : `<button class="btn sm" data-a="syend" data-id="${esc(r.id)}">Já passou</button>`}</div>`).join('')}</div>`;
}
// «Enquanto estiveste fora» and what happened in a period: [kind, line]
function saPeriod(from, to, pick) {
  const at = r => Array.isArray(r.sy) || saEnd(r) != null ? [saText(r), saDay(r.ts, to - 1), saOver(r)].filter(Boolean).join(', ') : saText(r), L = list('sym').filter(r => r.ts >= from && r.ts < to && (!pick || pick(r))).map(r => ['sym', tx('Sintoma: {a}', { a: at(r) })]);
  const z = pick && handTo ? Math.min(to, handTo) : to; // (what was over while away counts whoever wrote the symptom; what is said to be over after coming back does not)
  for (const r of list('sym')) if (saEnd(r) != null && r.ts < from && r.end >= from && r.end < z) L.push(['sym', tx('Já passou: {a}', { a: saText(r) + ', ' + saDay(r.end, to - 1) })]);
  return L;
}
// What to say on the phone: symptoms, temperatures and medicines, each by hour, and "not recorded" for what is missing
function saPhone(when) {
  const now = Date.now(), NO = tr('sem registo'), temps = msTemps().filter(x => now - x.ts < 2 * DAY && x.ts <= now + 5 * MIN).sort((a, b) => a.ts - b.ts), md = list('med').filter(m => now - m.ts < DAY).sort((a, b) => a.ts - b.ts), deg = x => `${dc(x.c, 1)}${UM} °C, ${when(x.ts)}`;
  const sy = list('sym').filter(r => now - r.ts < 2 * DAY || saIsOpen(r, now) || saEnd(r) != null && now - r.end < 2 * DAY).sort((a, b) => a.ts - b.ts);
  const one = r => Array.isArray(r.sy) || saEnd(r) != null ? tx('{a}: desde {b}', { a: saText(r), b: when(r.ts) }) + ', ' + (saEnd(r) != null ? tx('já passou {a}', { a: when(r.end) }) : tr('sem registo de ter passado')) : `${saText(r)}, ${when(r.ts)}`;
  return { sym: sy.length ? sy.map(one).join('; ') : NO, temp: temps.length ? deg(temps[temps.length - 1]) : tr('sem registo nas últimas 48 horas'), temps: temps.length > 1 ? temps.map(deg).join('; ') : '', med: md.length ? md.map(m => `${tr(m.name)} (${m.dose || tr('dose não registada')}) ${when(m.ts)}`).join('; ') : NO, alg: sgList().map(sgLine).join('; ') || NO, no: NO };
}

// ---------- allergies and conditions ----------
// settings.alg: one key for each field, <id>_t (name), _k (kind), _c (who said it) and _d (date), so that two phones can put right different
// fields of the same one. Everything reads it through sgList(). Without a name there is nothing: a field left behind by one that was deleted
// while the other phone was changing it is never shown. Written by the family; the app checks nothing against it.
const SG_K = { alergia: 'alergia', 'doença': 'doença crónica' }, SG_C = { 'médico': 'indicado pelo médico', suspeita: 'suspeita' }, SG_MAX = 40, SG_F = /^([\w-]{1,40})_([tkcd])$/;
const sgDate = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(new Date(d + 'T12:00')) ? d : '';
const sgVal = (f, v) => typeof v !== 'string' ? '' : f === 't' ? v.trim().slice(0, 120) : f === 'd' ? sgDate(v) : (f === 'k' ? SG_K : SG_C).hasOwnProperty(v) ? v : '';
function sgClean(s) {
  if (!('alg' in s)) return; if (!isObj(s.alg)) { delete s.alg; return; } const o = {};
  for (const [key, x] of Object.entries(s.alg).slice(0, 400)) { const m = SG_F.exec(key), v = m && sgVal(m[2], x); if (v) o[key] = v; }
  s.alg = o;
}
// The list for the screens, the summaries and the sheet for whoever looks after the baby (folha.js): [{ id, t, k, c, d }], the doctor's first
function sgList() {
  const G = new Map(), a = S().alg; for (const [key, x] of isObj(a) ? Object.entries(a) : []) { const m = SG_F.exec(key), v = m && sgVal(m[2], x); if (v) { if (!G.has(m[1])) G.set(m[1], { id: m[1], t: '', k: '', c: 'suspeita', d: '' }); G.get(m[1])[m[2]] = v; } } // (not known who said it: never "by the doctor")
  return [...G.values()].filter(x => x.t).sort((a, b) => (b.c === 'médico') - (a.c === 'médico') || (a.k < b.k ? -1 : a.k > b.k ? 1 : 0) || a.t.localeCompare(b.t) || (a.id < b.id ? -1 : 1));
}
// what is kept: the list, with one changed (x) or taken out (x null)
function sgPut(id, x) { const L = sgList().filter(y => y.id !== id), o = {}; if (x) L.push({ ...x, id }); for (const y of L) for (const f of ['t', 'k', 'c', 'd']) if (y[f]) o[y.id + '_' + f] = y[f]; return o; }
const sgMeta = x => [x.k && tr(SG_K[x.k]), tr(SG_C[x.c]), x.d && x.d.split('-').reverse().join('/')].filter(Boolean);
const sgLine = x => `${x.t} (${sgMeta(x).join(', ')})`;
const sgText = () => { const L = sgList(); return ['', tx('Alergias e doenças crónicas') + ':', ...(L.length ? L.map(x => '- ' + sgLine(x)) : ['- ' + tr('sem registo')])]; };
const SG_FIX = 'A app não verifica alimentos nem medicamentos. Em caso de dúvida, confirma com o médico ou o farmacêutico.';
function sgCard() {
  const L = sgList();
  return `<div class="card menu" id="sg" style="margin-top:var(--s3)"><h3>Alergias e doenças crónicas</h3>${L.map(x => `<button class="mrow" data-a="sgopen" data-v="${esc(x.id)}"><span class="b" data-t><b>${esc(x.t)}</b><span>${esc(sgMeta(x).join(' · '))}</span></span><span class="chev" aria-hidden="true">›</span></button>`).join('')}<button class="btn wide" data-a="sgopen" data-v="">+ Adicionar alergia ou doença</button><p class="mute">${SG_FIX}</p></div>`;
}
// the yes for the paediatrician's link: off every time the sheet opens
const sgAsk = () => sgList().length ? '<label class="tog" style="margin-bottom:var(--s3)"><span>Incluir as alergias e doenças crónicas<br><small>Só vão nesta ligação se ligares aqui.</small></span><input type="checkbox" role="switch" id="sg-sim"></label>' : '';
const sgYes = () => { const e = $('#sheet #sg-sim'); return !!e && e.checked; };

// ---------- foods already tried ----------
// From the records of solids. Capitals, accents and a simple plural are the same food; anything else stays apart.
const saFoodKey = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').map(w => w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w).join(' ');
function saFoods() {
  const G = new Map(); for (const r of [...list('feed')].filter(r => r.m === 'solid').sort((a, b) => a.ts - b.ts)) {
    const k = saFoodKey(r.food); if (!k) continue; let g = G.get(k); if (!g) G.set(k, g = { name: '', id: r.id, ts: r.ts, first: !!r.first, rx: [], notes: [] });
    g.name = r.food.trim(); for (const [f, a] of [['reaction', g.rx], ['note', g.notes]]) if (String(r[f] || '').trim()) a.push([r.ts, r[f].trim()]);
  }
  return [...G.values()].reverse();
}
const saFoodCard = () => { const n = S().solids || list('feed').some(r => r.m === 'solid') ? saFoods().length : -1; return n < 0 ? '' : `<div class="card menu"><button class="mrow" data-a="foods"><span class="d" style="--c:var(--feed)">${ic('feed')}</span><span class="b"><b>Alimentos experimentados</b><span data-t>${esc(n ? tx(n === 1 ? '{a} alimento registado' : '{a} alimentos registados', { a: n }) : tr('Ainda sem registos'))}</span></span><span class="chev" aria-hidden="true">›</span></button></div>`; };
function saFoodSheet() {
  const F = saFoods(), day = t => dmy(t);
  openSheet(`<h3>Alimentos experimentados<button class="btn sm" data-a="close">Fechar</button></h3>${F.some(g => g.rx.length) ? '<button class="btn wide" style="color:var(--red);margin-bottom:var(--s3)" data-a="urgent">Quando procurar ajuda urgente</button>' : ''}
    <div class="card">${F.length ? `<ul class="eml">${F.map(g => `<li data-t><b>${esc(g.name)}</b><small>${esc(tx(g.first ? 'Primeira vez: {a}' : 'Primeiro registo: {a}', { a: day(g.ts) }))}</small>${g.rx.length ? g.rx.map(([t, x]) => `<span class="sa-rx">${esc(tx('Reação a {d}: {a}', { d: day(t), a: x }))}</span>`).join('') : `<small>${esc(tr('sem reação registada'))}</small>`}${g.notes.map(([t, x]) => `<small>${esc(tx('Nota a {d}: {a}', { d: day(t), a: x }))}</small>`).join('')}</li>`).join('')}</ul>` : '<div class="empty">Ainda sem sólidos registados.</div>'}</div>
    <p class="mute">Esta lista vem dos registos de sólidos. A app não verifica alimentos e não diz quando nem quais dar: isso combina-se com o pediatra.</p>`);
}

Object.assign(EXTRA_ACTIONS, {
  sytap(d, b) { const on = b.getAttribute('aria-pressed') !== 'true', sh = $('#sheet'); if (d.v === 'outro') { const t = $('[name=text]', sh), y = on || !!t.value.trim(); b.setAttribute('aria-pressed', String(y)); b.classList.toggle('on', y); if (y) t.focus(); return; } b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); fieldOk(); const al = $('#sy-al', sh); al.innerHTML = saFlagHtml(saOn(sh)); trDom(al); haptic(); },
  // what is chosen is saved, then the temperature opens; an error or a notice of alarm stays on the screen
  syfever() { if (!draft) return; readDraft(); if (!draftNew || draft.text) { A.save(); if (document.body.classList.contains('open')) return; } draft = null; tempSheet(); },
  syend(d) { const r = recs.get(d.id); if (!r || r.x || r.k !== 'sym' || saEnd(r) != null) return; put({ ...r, end: Math.max(Date.now(), r.ts + 1000) }); haptic(); toast(tx('Já passou: {a}', { a: saText(r) }), r.id, true); },
  foods: saFoodSheet,
  sgopen(d) {
    const x = sgList().find(x => x.id === d.v), ch = (n, v, o) => `<div class="chips" data-n="${n}" data-val="${v}">${Object.entries(o).map(([k, l]) => `<button data-a="chip" data-v="${k}" data-keep="1" class="${v === k ? 'on' : ''}" aria-pressed="${v === k}">${cap(l)}</button>`).join('')}</div>`;
    openSheet(`<h3>Alergia ou doença crónica<button class="btn sm" data-a="close">Fechar</button></h3><label class="f"><span>Nome</span><input type="text" id="sg-t" maxlength="120" autocomplete="off" enterkeyhint="done" value="${esc(x ? x.t : '')}"></label><div class="f"><span>Tipo</span>${ch('sgk', x ? x.k : 'alergia', SG_K)}</div><div class="f"><span>Quem o disse</span>${ch('sgc', x ? x.c : '', SG_C)}</div><label class="f"><span>Data (opcional)</span><input type="date" id="sg-d" max="${isoD(Date.now())}" value="${x ? x.d : ''}"></label>
      <p class="mute">${SG_FIX}</p><div class="row savebar"><button class="btn pri" style="flex:1" data-a="sgsave" data-v="${x ? esc(x.id) : ''}">Guardar</button>${x ? `<button class="btn" style="color:var(--red)" data-a="sgdel" data-v="${esc(x.id)}">Apagar</button>` : ''}</div>`);
  },
  sgsave(d) {
    const v = n => $(`#sheet [data-n=${n}]`).dataset.val, t = $('#sg-t').value.trim(), dt = $('#sg-d').value; if (!t) return badField($('#sg-t'), 'Indica o nome'); if (!v('sgk')) return badField('sgk', 'Escolhe o tipo'); if (!v('sgc')) return badField('sgc', 'Diz se foi o médico ou se é uma suspeita'); if (sgDate(dt) > isoD(Date.now())) return badField($('#sg-d'), 'A data está no futuro');
    const L = sgList(), id = d.v || newId(), was = L.find(y => y.id === id), x = { t, k: v('sgk'), c: v('sgc'), ...(sgDate(dt) ? { d: dt } : {}) }; if (!was && L.length >= SG_MAX) return toast('A lista está cheia: apaga uma para juntar outra');
    document.body.classList.remove('open'); const n = sgPut(id, x); if (!sameV(n, S().alg)) setS({ alg: n }, true); haptic(); render(true); toast('Guardado');
  },
  sgdel(d) { const x = sgList().find(x => x.id === d.v); if (!x) return; openSheet(`<h3>Apagar da lista?<button class="btn sm" data-a="close">Fechar</button></h3><p data-notr><b>${esc(x.t)}</b></p><p class="mute">Sai do perfil, do resumo para o médico e dos outros telemóveis da família.</p><div class="row"><button class="btn" data-a="sgopen" data-v="${esc(x.id)}">Cancelar</button><button class="btn red" style="flex:1" data-a="sgdelok" data-v="${esc(x.id)}">Apagar</button></div>`); },
  sgdelok(d) { document.body.classList.remove('open'); if (!sgList().some(y => y.id === d.v)) return render(true); setS({ alg: sgPut(d.v, null) }, true); haptic([10, 60, 10]); render(true); toast('Apagado', 'settings', 'del'); }
});
VIEW_OK.add('foods');
