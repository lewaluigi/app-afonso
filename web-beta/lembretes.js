'use strict';
/* Lembretes de medicamentos (110). Cada um é um registo próprio, k: 'rem', com o nome do medicamento escrito nele:
     id 'r-…', name, dose (o que a pessoa escreveu), mid (o medicamento da lista, se houver), by, u, x (apagado)
     type 'horas': hs ['08:00', '20:00'] · 'cada': ev minutos, ini a primeira · 'uma': ini
     fim: último momento em que ainda toca (sem ele, não acaba) · sk: a última hora que alguém saltou
   As versões 104 a 108 deitam fora um registo que não conhecem, sem o apagar no servidor. Por isso:
   - no telemóvel ficam numa chave que elas não leem ('rem', fora de 'b:' e da lista 'buckets'): lá, seria «não se conseguiu ler»;
   - quem vem delas lê a família toda uma vez (remSeen);
   - numa cópia de segurança vão também dentro das definições (rems), que elas guardam inteiras: quem a repõe numa delas tem-nos ao voltar. */
const remNum = v => typeof v === 'number' && isFinite(v) && v > 0;
function remClean(r) {
  if (r.k !== 'rem') return;
  for (const n of ['ini', 'fim', 'sk', 'ev', 'cr', 'nd']) if (n in r && !remNum(r[n])) delete r[n];
  if (r.ev) r.ev = Math.round(r.ev);
  if ('hs' in r) { const l = Array.isArray(r.hs) ? [...new Set(r.hs.filter(h => typeof h === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(h)))].sort().slice(0, 24) : []; if (l.length) r.hs = l; else delete r.hs; }
  if (typeof r.name === 'string') r.name = r.name.slice(0, 60); if (typeof r.dose === 'string') r.dose = r.dose.slice(0, 60);
}
// ---------- as cópias ----------
// uma lista de registos que sai da app: as definições levam os lembretes consigo
function remPack(all) {
  const L = all.filter(r => r && r.k === 'rem' && r.u > 0).map(r => r.x ? { id: r.id, k: 'rem', x: 1, u: r.u, ...(r.by ? { by: r.by } : {}) } : { ...r }); if (!L.length) return all;
  const has = all.some(r => r && r.id === 'settings'); return (has ? all : [...all, { id: 'settings', k: 'settings', u: 0 }]).map(r => r && r.id === 'settings' ? { ...r, rems: L } : r);
}
// e uma que entra: os que vieram dentro das definições, como registos
const remIn = s => s && s.k === 'settings' && Array.isArray(s.rems) ? s.rems.filter(r => r && r.k === 'rem' && typeof r.id === 'string' && r.u > 0) : [];
const remUnpack = all => { const L = (all || []).flatMap(remIn); return L.length ? [...all, ...L] : all; };
// os que vieram dentro das definições de uma versão antiga: entram se não estiverem cá mais recentes (um apagado cá fica apagado), e seguem para a família
function remTake(L) {
  let n = 0; for (const r0 of L) { const r = clean(JSON.parse(JSON.stringify(r0))), l = r && recs.get(r.id); if (!r || r.k !== 'rem' || l && (l.u || 0) >= r.u) continue; recs.set(r.id, r); n++; }
  if (n) { cache = {}; persist('rem'); if (!VIEWER()) { dirty.set('rem', (dirty.get('rem') || 0) + 1); LS.set('dirty', [...dirty.keys()]); } } return n;
}
// ---------- a família ----------
// csince (até onde se leu) mudado por uma versão que não conhece os lembretes: o que lá havia deles não ficou neste telemóvel, e lê-se tudo
// uma vez. remSeen só se escreve no fim de uma leitura inteira e guardada: uma que falhe a meio repete-se do princípio.
const remMiss = () => LS.get('remSeen', -1) !== LS.get('csince', 0);
const remMark = () => LS.set('remSeen', LS.get('csince', 0), true);

// ---------- quando ----------
// Uma toma é do lembrete quando é do mesmo medicamento: pelo da lista, ou pelo nome, escrito de que maneira for.
const remDoses = (r, now) => list('med').filter(x => x.ts <= now + 5 * MIN && pdMedOf(x, { id: r.mid, name: r.name }));
const remBorn = r => r.cr > 0 ? r.cr : r.ini || r.u || 0;
// As horas do dia de um lembrete, de um momento em diante (n dias): sempre à hora do relógio, também no dia em que ela muda.
function remHours(r, from, n) { const o = []; for (let d = 0; d < n; d++) for (const h of r.hs || []) { const [a, b] = h.split(':').map(Number), t = new Date(addDays(day0(from), d)); t.setHours(a, b, 0, 0); o.push(t.getTime()); } return o; }
// Até quanto antes da hora uma toma já conta para ela: metade do intervalo desde a anterior, no máximo 2 horas.
const remEarly = gap => Math.min(2 * H, Math.max(0, gap) / 2);
/* O que está por dar: { r, due, late }. null: já não há mais nenhum.
   Nas horas do dia, com vários para trás fica à vista o mais recente, e uma toma ou um «saltar» chega para todos.
   De X em X horas conta a partir da última toma registada depois de criado (ou da hora saltada, se foi depois). */
function remState(r, now = Date.now()) {
  if (!r || r.x) return null; const born = remBorn(r), L = remDoses(r, now), end = o => o == null || r.fim && o > r.fim ? null : { r, due: o, late: o <= now }, sk = r.sk || 0;
  if (r.type === 'uma') { const o = r.ini; return !o || sk >= o || L.some(x => x.ts >= o - remEarly(o - born)) ? null : end(o); }
  if (r.type === 'cada') {
    if (!r.ev || !r.ini) return null; const l = L.reduce((m, x) => x.ts > born && x.ts <= now + MIN ? Math.max(m, x.ts) : m, 0), b = Math.max(l, sk); return end(b ? b + r.ev * MIN : r.ini);
  }
  if (!r.hs || !r.hs.length) return null;
  const lastT = L.reduce((m, x) => Math.max(m, x.ts), 0), O = remHours(r, now - 2 * DAY, 4), past = O.filter(o => o <= now && o > born && !(r.fim && o > r.fim)).pop();
  const prevOf = o => remHours(r, o - DAY, 2).filter(x => x < o).pop() || o - DAY, done = o => sk >= o || lastT >= o - remEarly(o - prevOf(o));
  if (past && !done(past)) return end(past);
  if (!past && r.fim && now > r.fim) { const Z = remHours(r, r.fim - 2 * DAY, 3).filter(o => o <= r.fim && o > born).pop(); if (Z && !done(Z)) return end(Z); }
  return end(remHours(r, now, 4).find(o => o > now && o > born && !done(o)));
}
const remList = (now = Date.now()) => list('rem').map(r => remState(r, now)).filter(Boolean).sort((a, b) => a.due - b.due);
// Saltar: não grava nenhuma toma, e chega para tudo o que ficou para trás.
function remSkip(id, now = Date.now()) {
  const r = recs.get(id), s = remState(r, now); if (!s) return null; let sk = s.due;
  if (r.type === 'cada' && r.ev) while (sk + r.ev * MIN <= now) sk += r.ev * MIN; return put({ ...r, sk });
}
// ---------- os avisos ----------
// Um número para cada momento de cada lembrete, sempre o mesmo, longe dos que a app já usa (1001 e 2000 a 2079)
const remNid = (id, at) => { let a = 5381; for (const c of id + '@' + Math.round(at / MIN)) a = a * 33 ^ c.charCodeAt(0); return 1e6 + (a >>> 0) % 2e9; };
function remPlan(now = Date.now(), max = 60) {
  const out = []; for (const r of list('rem')) {
    const s = remState(r, now); if (!s) continue; const L = r.type === 'horas' ? remHours(r, now, 8).filter(o => o > now && o >= s.due && !(r.fim && o > r.fim)) : s.due > now ? [s.due] : [];
    for (const at of L) out.push({ id: remNid(r.id, at), med: 1, rem: r.id, at, ...(r.type === 'horas' ? { wall: 1 } : {}), title: tr((r.name || 'Medicação') + ': está na hora'), body: [r.dose, hm(at)].filter(Boolean).join(' · ') });
  }
  return out.sort((a, b) => a.at - b.at).slice(0, max);
}
// ---------- os telemóveis que ainda não os tocam ----------
// Cada telemóvel da 108 em diante diz a sua versão na linha que envia (partilha.js); dos anteriores sabe-se porque enviam registos e nunca a disseram.
function remOld() {
  if (!syncCfg || !syncCfg.cloud || !syncCfg.wk || VIEWER() || DEMO) return []; const s = paS(), now = Date.now(), N = new Map(), out = new Set();
  for (const d in s.t) { const t = s.t[d], r = recs.get('rc-' + d); if (!r || !t.by || t.by === me || now - (t.em || t.at) > PA_GONE * DAY) continue; const c = { v: r.v || 0, em: t.em || t.at }; (N.get(t.by) || N.set(t.by, []).get(t.by)).push(c); }
  for (const [n, L] of N) { const l = L.sort((a, b) => b.em - a.em)[0]; if (L.some(c => c.v < 110 && (c === l || now - c.em < 3 * DAY))) out.add(n); }
  for (const n in s.old) if (!N.has(n)) out.add(n); return [...out].sort();
}

// ---------- as palavras ----------
const remHoursSay = hs => { const L = [...(hs || [])]; if (L.length < 2) return L.join(''); const z = L.pop(); return tx('{a} e {b}', { a: L.join(', '), b: z }); };
const remEvSay = ev => ev % 60 ? dur(ev * MIN) : String(ev / 60);
const remSay = r => r.type === 'cada' ? r.ev === 60 ? tr('de hora a hora') : tx('de {a} em {a} horas', { a: remEvSay(r.ev || 0) }) : r.type === 'uma' ? tr('só uma vez') : tx('às {a}', { a: remHoursSay(r.hs) });
// Quando, por extenso. IN: o sítio onde fica o tempo que anda. Um atraso de dias, ou um dia mais à frente, diz a data.
function remWhen(due, now, IN = '\u0001') {
  const a = hm(due); if (due <= now) return now - due < MIN ? tx('às {a}', { a }) : now - due < DAY ? tx('às {a}, há {b}', { a, b: IN }) : tx('a {a} às {b}', { a: dmy(due).slice(0, 5), b: a });
  return due < pdDayAdd(now, 1) ? tx('às {a}, daqui a {b}', { a, b: IN }) : due < pdDayAdd(now, 2) ? tx('amanhã às {a}', { a }) : tx('a {a} às {b}', { a: dmy(due).slice(0, 5), b: a });
}
const remPhone = n => n === 'Mãe' ? tr('O telemóvel da Mãe ainda não toca estes lembretes. Atualiza a app.') : n === 'Pai' ? tr('O telemóvel do Pai ainda não toca estes lembretes. Atualiza a app.') : tx('O telemóvel de {a} ainda não toca estes lembretes. Atualiza a app.', { a: n });
const remOldHtml = () => { const L = remOld(); return L.length ? `<div class="alert amber" id="rem-old" role="status" data-t>${L.map(n => `<div>${esc(remPhone(n))}</div>`).join('')}</div>` : ''; };

// ---------- no Hoje e em Mais ----------
// Uma linha por lembrete. all: também os que já acabaram (em Mais)
function remRows(now = Date.now(), all) {
  const L = list('rem').map(r => ({ r, s: remState(r, now) })).filter(x => all || x.s).sort((a, b) => (a.s ? a.s.due : 9e15) - (b.s ? b.s.due : 9e15) || (a.r.id < b.r.id ? -1 : 1)), v = VIEWER();
  return L.map(({ r, s }) => { const w = s ? esc(remWhen(s.due, now)).replace('\u0001', `<span ${s.late ? 'data-ago' : 'data-in'}="${s.due}"></span>`) : esc(tr('Acabou')), t = `<b data-notr>${esc(r.name || tr('Medicação'))}</b><small data-t>${esc(remSay(r))} · ${w}</small>`;
    return `<div class="remr">${v ? `<div class="remb">${t}</div>` : `<button class="remb" data-a="remedit" data-v="${esc(r.id)}">${t}</button>`}${s && s.late && !v ? `<button data-a="remgive" data-v="${esc(r.id)}" class="on">Dado</button><button data-a="remskip" data-v="${esc(r.id)}">Saltar</button>` : ''}</div>`; }).join('');
}
const remMoreHtml = () => `<div class="f remall"><span>Lembretes de medicamentos</span>${remRows(Date.now(), true)}${remPermHtml()}${VIEWER() ? '' : '<button class="btn sm" data-a="remnew">+ Lembrete</button>'}</div>`;
function remAlerts(now) { return remList(now).filter(s => s.late).map(({ r, due }) => ({ id: 'R' + r.id + due, lvl: 'info', t: tr((r.name || 'Medicação') + ': está na hora'), x: [r.dose, now - due < DAY ? tx('às {a}', { a: hm(due) }) : tx('a {a} às {b}', { a: dmy(due).slice(0, 5), b: hm(due) })].filter(Boolean).join(' · '), rem: r.id, notify: 1 })); }

// ---------- a folha ----------
// A app não preenche dose, intervalo nem duração: só o que a pessoa escreve. A única conta é a primeira hora de um «de X em X horas», quando já há uma toma.
let remD = null; const REM_EV = [...Array(24).keys()].map(i => i + 1).concat(36, 48);
const remNew = (o = {}) => { remD = { type: 'horas', hs: [''], ...o, isNew: true }; remSheet(); };
function remEdit(id) {
  const r = recs.get(id); if (!r || r.x) return; const n = r.nd || ''; remD = { ...r, isNew: false, was: r, nd: n, hs: r.hs ? [...r.hs] : [''], ...(r.type === 'cada' ? { h1: hm(r.ini), go: remDoses(r, Date.now()).some(x => x.ts > remBorn(r)) || r.sk > 0 } : r.type === 'uma' ? { dt: toLocal(r.ini) } : {}) }; remSheet();
}
// a hora escrita, no próximo dia em que ela ainda não passou
const remNext = (h, now) => { const [a, b] = h.split(':').map(Number), t = new Date(now); t.setHours(a, b, 0, 0); return t.getTime() >= now - MIN ? t.getTime() : (t.setDate(t.getDate() + 1), t.setHours(a, b, 0, 0), t.getTime()); };
const remLastDose = d => { const L = d.name && d.name.trim() ? remDoses({ name: d.name }, Date.now()) : []; return L.length ? Math.max(...L.map(x => x.ts)) : 0; };
function remFirst() { // a primeira, quando já há uma toma deste medicamento e a pessoa ainda não escreveu nenhuma hora
  if (!remD || remD.type !== 'cada' || !remD.isNew || remD.h1t || !remD.ev) return; const l = remLastDose(remD), t = l && l + remD.ev * MIN; remD.h1 = t > Date.now() && t < Date.now() + DAY ? hm(t) : ''; const e = $('#sheet [name="h1"]'); if (e) e.value = remD.h1; }
function remHints() {
  const d = remD, a = $('#rem-first'), b = $('#rem-two'); if (!d) return; const now = Date.now();
  if (a) { const t = /^\d\d:\d\d$/.test(d.h1 || '') ? remNext(d.h1, now) : 0; a.textContent = t ? tx(t < pdDayAdd(now, 1) ? 'hoje às {a}' : 'amanhã às {a}', { a: hm(t) }) : ''; }
  if (b) { const m = d.name && S().meds.find(m => m.on !== false && pdName(m.name) && pdName(m.name) === pdName(d.name) && (m.everyH || 24) >= 24); b.textContent = m ? tx('{a} já tem um lembrete todos os dias às {b}. Tocam os dois.', { a: m.name, b: m.at || '09:00' }) : ''; }
}
function remSheet() {
  const d = remD, F = (l, h, x = '') => `<label class="f"><span>${l}</span>${h}${x}</label>`, seg = [['horas', 'Às horas'], ['cada', 'De X em X horas'], ['uma', 'Só uma vez']].map(([v, l]) => `<button data-a="remtype" data-v="${v}" class="${d.type === v ? 'on' : ''}" aria-pressed="${d.type === v}">${l}</button>`).join('');
  const when = d.type === 'horas' ? `<div class="f"><span>A que horas</span><div class="remh">${d.hs.map((h, i) => `<span><input type="time" name="hs${i}" value="${esc(h)}" aria-label="${esc(tr('Hora') + (d.hs.length > 1 ? ' ' + (i + 1) : ''))}">${d.hs.length > 1 ? `<button class="btn sm" data-a="remhdel" data-v="${i}" aria-label="${esc(tr('Tirar esta hora'))}">✕</button>` : ''}</span>`).join('')}</div><button class="btn sm" data-a="remhadd">+ Outra hora</button></div>`
    : d.type === 'cada' ? `<div class="${d.go ? '' : 'grid2'}">${F('De quanto em quanto', `<select name="ev"><option value="">${tr('Escolhe')}</option>${[...new Set([...REM_EV, ...(d.ev ? [d.ev / 60] : [])])].sort((a, b) => a - b).map(h => `<option value="${h}"${d.ev === h * 60 ? ' selected' : ''}>${esc(h === 1 ? tr('1 hora') : tx('{a} horas', { a: h % 1 ? dur(h * H) : h }))}</option>`).join('')}</select>`)}${d.go ? '' : F('A primeira às', `<input type="time" name="h1" value="${esc(d.h1 || '')}">`, '<small id="rem-first" data-t></small>')}</div>`
    : F('Quando', `<input type="datetime-local" name="dt" value="${esc(d.dt || '')}">`);
  openSheet(`<h3>${d.isNew ? 'Novo lembrete' : 'Lembrete'}<button class="btn sm" data-a="close">Fechar</button></h3>
    ${d.heard ? `<p class="mute remn" data-t>${esc(tx('Ouvi: «{a}»', { a: d.heard }))}</p>` : ''}${F('Medicamento', `<input type="text" name="name" maxlength="60" autocomplete="off" value="${esc(d.name || '')}">`)}${d.isNew ? remNames() : ''}<p class="mute remn" id="rem-two" data-t role="status"></p>
    ${F('Dose que o médico indicou', `<input type="text" name="dose" maxlength="60" autocomplete="off" value="${esc(d.dose || '')}" placeholder="${esc(tr('Escreve, se quiseres'))}">`)}
    <div class="seg f" role="group" aria-label="${esc(tr('Como repete'))}">${seg}</div>${when}
    ${d.type === 'uma' ? '' : F('Até quando', `<input type="text" name="nd" inputmode="numeric" maxlength="3" autocomplete="off" value="${esc(d.nd || '')}" placeholder="${esc(tr('Sem fim, ou número de dias'))}">`)}
    <p class="mute remn">${d.type === 'cada' ? 'Conta a partir da última toma registada. A app não sugere doses nem intervalos: escreve o que o médico disse.' : 'A app não sugere doses nem horas: escreve o que o médico disse.'}</p>${nativeLN() ? '' : '<p class="mute remn">Aqui, a app não avisa com a app fechada. O lembrete fica sempre à vista no Hoje.</p>'}${remOldHtml()}
    <div class="row savebar"><button class="btn pri" style="flex:1" data-a="remsave">Guardar lembrete</button>${d.isNew ? '' : '<button class="btn" style="color:var(--red)" data-a="remdel">Apagar lembrete</button>'}</div>`); remHints();
}
// os da lista e os já dados, um botão para cada: só o nome
function remNames() { const N = new Map(); for (const m of S().meds) if (m.on !== false && pdName(m.name)) N.set(pdName(m.name), m.name); for (const r of list('med')) { if (N.size >= 6) break; if (Date.now() - r.ts < 90 * DAY && pdName(r.name) && !N.has(pdName(r.name))) N.set(pdName(r.name), r.name); } return N.size ? `<div class="chips mednm" role="group" aria-label="${esc(tr('Medicamentos já dados'))}">${[...N.values()].map(n => `<button data-a="remname" data-v="${esc(n)}" data-notr>${esc(n)}</button>`).join('')}</div>` : ''; }
function remRead() { // o que está escrito na folha passa para o rascunho
  const g = n => { const e = $(`#sheet [name="${n}"]`); return e ? e.value : undefined; }, d = remD; if (!d) return; for (const k of ['name', 'dose', 'nd', 'h1', 'dt']) { const v = g(k); if (v !== undefined) d[k] = v; }
  const v = g('ev'); if (v !== undefined) d.ev = v ? +v * 60 : 0; d.hs = d.hs.map((h, i) => { const v = g('hs' + i); return v === undefined ? h : v; });
}
addEventListener('input', e => { if (!remD || !e.target.closest || !e.target.closest('#sheet') || !$('#sheet [data-a="remsave"]')) return; const n = e.target.name; remRead(); if (n === 'h1') remD.h1t = true; if (n === 'ev' || n === 'name') remFirst(); remHints(); });
function remSave() {
  remRead(); const d = remD, now = Date.now(), name = (d.name || '').trim(), was = d.was, r = was ? { ...was } : { id: 'r-' + newId(), k: 'rem' }; if (!name) return badField('name', 'Escreve o nome do medicamento');
  const nds = String(d.type === 'uma' ? '' : d.nd || '').trim(), nd = Number(nds); let hs = [], ini = 0;
  if (d.type === 'horas') { hs = [...new Set(d.hs.filter(h => /^\d\d:\d\d$/.test(h)))].sort(); if (!hs.length) return badField('hs0', 'Escolhe pelo menos uma hora'); }
  if (d.type === 'cada') { if (!d.ev) return badField('ev', 'Escolhe de quanto em quanto tempo'); if (!d.go) { if (!/^\d\d:\d\d$/.test(d.h1 || '')) return badField('h1', 'Escolhe a hora da primeira'); ini = was && was.type === 'cada' && hm(was.ini) === d.h1 ? was.ini : remNext(d.h1, now); } else ini = was.ini; }
  if (d.type === 'uma') { ini = d.dt ? new Date(d.dt).getTime() : 0; if (!(ini > 0)) return badField('dt', 'Escolhe o dia e a hora'); if (ini < now - MIN && !(was && was.type === 'uma' && toLocal(was.ini) === d.dt)) return badField('dt', 'Essa hora já passou'); }
  if (nds && !(Number.isInteger(nd) && nd > 0 && nd < 1000)) return badField('nd', 'Escreve um número de dias, ou deixa vazio');
  const same = was && was.type === d.type && (d.type === 'cada' || (d.type === 'uma' ? was.ini === ini : (was.hs || []).join() === hs.join())); for (const k of ['hs', 'ev', 'ini', 'fim', 'nd', 'dose', 'mid']) if (k !== 'fim' || !same || String(was.nd || '') !== nds) delete r[k]; if (!same) { r.cr = now; delete r.sk; }
  Object.assign(r, { type: d.type, name }, (d.dose || '').trim() ? { dose: d.dose.trim() } : {}, d.type === 'horas' ? { hs } : { ini }, d.type === 'cada' ? { ev: d.ev } : {}, nds ? { nd } : {}); const m = S().meds.find(m => pdName(m.name) === pdName(name)); if (m) r.mid = m.id;
  if (nds && !r.fim) r.fim = d.type === 'cada' ? (same ? now : ini) + nd * DAY - MIN : addDays(day0(remHours({ hs }, now, 2).find(o => o > now)), nd) - MIN;
  remD = null; document.body.classList.remove('open'); put(r); haptic(); toast('Lembrete guardado'); if (typeof remAsk === 'function') remAsk();
}
Object.assign(EXTRA_ACTIONS, {
  remnew() { if (VIEWER()) return toast('Este telemóvel está em modo Só ver'); remNew(); },
  remedit(d) { remEdit(d.v); },
  remtype(d) { remRead(); remD.type = d.v; if (!remD.hs || !remD.hs.length) remD.hs = ['']; if (remD.was && remD.was.type !== d.v) remD.go = false; remFirst(); remSheet(); const b = $(`#sheet [data-a="remtype"][data-v="${d.v}"]`); if (b) b.focus({ preventScroll: true }); },
  remname(d) { remRead(); remD.name = d.v; const e = $('#sheet [name="name"]'); if (e) e.value = d.v; remFirst(); remHints(); },
  remhadd() { remRead(); if (remD.hs.length < 12) remD.hs.push(''); remSheet(); const e = $(`#sheet [name="hs${remD.hs.length - 1}"]`); if (e) e.focus({ preventScroll: true }); },
  remhdel(d) { remRead(); remD.hs.splice(+d.v, 1); remSheet(); },
  remsave() { remSave(); },
  remdel() { const r = remD && remD.was && recs.get(remD.was.id); remD = null; document.body.classList.remove('open'); if (!r) return; put({ ...r, x: 1 }); toast('Lembrete apagado', r.id, 'del'); },
  remgive(d) { const r = recs.get(d.v); if (!r) return; editSheet(ev('med', { ...(r.mid ? { mid: r.mid } : {}), name: r.name || '', ...(r.dose ? { dose: r.dose } : {}) }), true); }, // por confirmar: só «Guardar» grava
  remskip(d) { if (remSkip(d.v)) toast('Saltado. Não ficou nenhuma toma registada.', d.v, 'skip'); }
});

// ---------- os avisos com a app fechada: o alarme do próprio telemóvel (android-src-beta, Reminders) ----------
/* O telemóvel recebe o que aí vem e toca sozinho. O que o outro registar só se sabe quando esta app abre: então a notificação desaparece. */
const remAlarm = () => nativePlugin('Reminders'), remKey = (id, at) => id + '@' + Math.round(at / MIN), remWait = t => new Promise(r => setTimeout(r, t));
let remSt = null; // { exact, enabled }, a última resposta do telemóvel
const remShut = () => DEMO || VIEWER();
// O que este telemóvel diz aos outros quando há turnos: que lembretes toca (turno.js). Sem isto, o de turno na 108 calava os dois.
const remVer = () => { let a = 5381; for (const c of JSON.stringify(list('rem').map(r => [r.id, r.name, r.type, r.hs || r.ev || 0, r.ini || 0, r.fim || 0]).sort((x, y) => x[0] < y[0] ? -1 : 1))) a = a * 33 ^ c.charCodeAt(0); return (a >>> 0).toString(36); };
const remRings = () => list('rem').length > 0 && (remAlarm() ? !!(remSt && remSt.enabled) : !!nativeLN() && LS.get('nativeNotif', false));
async function remPush() {
  const P = remAlarm(); if (!P || DEMO) return; const now = Date.now(), many = profIds().length > 1, nm = many && S().name ? S().name + ': ' : '';
  const say = remShut() ? [] : remPlan(now, 100).filter(p => !tuQuiet(p.at, true, true)), late = remShut() ? [] : remList(now).filter(s => s.late && !tuQuiet(s.due, true, true)).map(s => remKey(s.r.id, s.due));
  try { remNow(await P.set({ owner: PROFILE, owners: profIds(), channel: tr('Lembretes de medicamentos'), give: tr('Dado'), later: tr('Daqui a 10 min'), late, items: say.map(p => ({ key: remKey(p.rem, p.at), rem: p.rem, at: p.at, ...(p.wall ? { wall: toLocal(p.at) } : {}), title: nm + p.title, body: p.body })) })); } catch (e) { }
}
function remNow(x) { const was = remSt && [remSt.exact, remSt.enabled].join(); if (!x || typeof x.exact !== 'boolean') return; remSt = { exact: x.exact, enabled: x.enabled !== false }; if (was !== [remSt.exact, remSt.enabled].join() && msub === 'remind') render(); }
async function remCheck() { const P = remAlarm(); if (!P || remShut()) return; try { remNow(await P.state({})); } catch (e) { } }
// Depois de guardar: mostrar avisos (o Android pergunta) e a hora certa (a página do Android), cada coisa com a sua razão. Quem disse «Agora não» não volta a ser interrompido.
async function remAsk() {
  const P = remAlarm(), ln = nativeLN(); if (!ln || remShut()) return; if (!P) { if (!LS.get('nativeNotif', false)) await enableNativeNotif(); return; }
  await remCheck(); if (remSt && !remSt.enabled) { let r = null; try { r = await ln.requestPermissions(); } catch (e) { } await remCheck(); if (!r || r.display !== 'granted' || remSt && !remSt.enabled) { toast('Os avisos estão desligados nas definições do telemóvel: este lembrete não vai tocar, só se vê na app'); return; } }
  await remPush(); if (remSt && !remSt.exact && !LS.get('remLater', false) && !document.body.classList.contains('open')) remExact();
}
function remExact() { openSheet(`<h3>Tocar à hora certa</h3><p>O Android só deixa a app tocar à hora certa se autorizares. Sem isso, o lembrete pode tocar vários minutos depois.</p><p>Toca em Autorizar e liga «Alarmes e lembretes» para esta app. Podes desligar quando quiseres.</p><div class="row savebar"><button class="btn pri" style="flex:1" data-a="remexact">Autorizar</button><button class="btn" data-a="remlater">Agora não</button></div>`); }
const remPermHtml = () => !remSt || remShut() ? '' : !remSt.enabled ? '<p class="mute remn">Os avisos estão desligados nas definições do telemóvel: os lembretes não vão tocar, só se veem na app.</p>' : !remSt.exact && list('rem').length ? '<div class="alert info remx"><b>Podem tocar atrasados</b>Falta autorizar «Alarmes e lembretes» no Android.<div class="row"><button class="btn sm pri" data-a="remexact">Autorizar</button></div></div>' : '';
// «Dado» na notificação: abre a toma por confirmar. Se entretanto alguém a registou, diz quem e a que horas, e não abre outra.
async function remTap() {
  const P = remAlarm(); if (!P || remShut()) return; let g = null; try { g = await P.take({}); } catch (e) { } if (!g || !g.rem) return;
  if ((g.owner || '') !== PROFILE) { if (!profIds().includes(g.owner || '')) return; try { sessionStorage.setItem('remtap', g.rem); } catch (e) { } return profGo(g.owner || ''); }
  await remGive(g.rem);
}
async function remGive(id) {
  const known = () => { const r = recs.get(id); if (!r || r.x) return null; const s = remState(r), l = s && s.late ? null : remDoses(r, Date.now()).sort((a, b) => b.ts - a.ts)[0]; return l && l.ts > remBorn(r) && Date.now() - l.ts < 12 * H ? l : null; };
  const say = l => toast(tx('{a}: já registado por {b} às {c}', { a: l.name || tr('Medicação'), b: who(l.by), c: hm(l.ts) }), l.id);
  const sy = Promise.resolve(syncCfg ? syncNow() : 0).catch(() => { }); await Promise.race([sy, remWait(2500)]); const l = known(); if (l) return say(l); if (!recs.get(id) || recs.get(id).x) return toast('Este lembrete já foi apagado');
  EXTRA_ACTIONS.remgive({ v: id }); const n0 = draft && draft.id; sy.then(() => { const l = known(); if (l && draft && draft.id === n0 && document.body.classList.contains('open') && !recs.has(n0)) { document.body.classList.remove('open'); say(l); } }); // a rede respondeu depois de a folha abrir
}
function remStart() {
  if (!remAlarm()) return; try { window.Capacitor.addListener('Reminders', 'give', () => { remTap(); }); } catch (e) { }
  let id = ''; try { id = sessionStorage.getItem('remtap') || ''; sessionStorage.removeItem('remtap'); } catch (e) { } if (id) remGive(id); else remTap(); remCheck();
  document.addEventListener('visibilitychange', async () => { if (document.hidden) return; const was = remSt && remSt.exact; await remCheck(); if (remSt && remSt.exact !== was) remPush(); });
}
Object.assign(EXTRA_ACTIONS, {
  async remexact() { document.body.classList.remove('open'); try { await remAlarm().askExact({}); } catch (e) { toast('Não foi possível abrir as definições do Android'); } },
  remlater() { LS.set('remLater', true); document.body.classList.remove('open'); }
});

// ---------- pedir a falar ou a escrever ----------
/* «Lembra-me do paracetamol de 6 em 6 horas»: abre a folha com o que se ouviu, por confirmar. Nunca grava uma toma, e nada se preenche que não tenha sido dito.
   Só é um pedido com uma palavra de lembrete, ou quando a frase não tem mais nada além do medicamento e do horário. O resto da frase segue para os registos. */
const REM_W = {
  pt: { rem: '(?:lembra|lembre|lembrar|avisa|avise|avisar|recorda|alerta|notifica) (?:me|nos)|(?:me|nos) (?:lembra|lembre|avisa|avise)|(?:cria|criar|crie|poe|por|ponha|faz|faca|fazer|marca|marcar|mete|quero|queria|programa|bota)(?: me)?(?: um| o)?(?: novo)? (?:lembrete|alarme|aviso|despertador)|^(?:um )?(?:novo )?(?:lembrete|alarme|aviso)',
    ev: ['(?:de |a )?@N(?: em| a) @N horas', '(?:a )?(?:cada|todas as) @N horas'], ev1: 'de hora a hora|de hora em hora|a cada hora', at: '(?:as|ao|a|pelas|para as|a partir das)', and: 'e', half: 'meia', qt: '(?:um )?quarto', h: 'horas?', noon: 'meio dia', mid: 'meia noite', am: '(?:da|de) (?:manha|madrugada)', pm: '(?:da|a) (?:tarde|noite)', night: 'noite',
    of: '(?:daqui a|dentro de|em)', from: '(?:a )?(?:comecar|comecando|partir|a primeira|primeira|com inicio)', dur: '(?:durante|por|nos proximos)', d: 'dias?', w: 'semanas?', daily: 'todos os dias|todo (?:o )?dia|diariamente|por dia|cada dia|todas as (?:manhas|noites)', tom: 'amanha', tod: 'hoje', m: 'minutos?|min', hh: 'meia hora', units: 'mililitros?|ml|gotas?|miligramas?|mg|colher(?:es)?|comprimidos?|saquetas?|supositorios?', hf: 'mei[oa]', gen: 'remedios?|medicamentos?|medicacao|medicina', word: 'antibioticos?|xarope|vitaminas?|gotas|supositorios?',
    fill: 'de|do|da|dos|das|o|a|os|as|e|um|uma|para|pra|dar|tomar|lhe|dar lhe|ao|bebe|menino|menina|quando|for|hora|toma|com|se faz favor|por favor|que|tenho|preciso|temos', no: 'nao|dei|demos|deu|tomou|tomei|posso|podemos|quantas?|quanto|comprar|ligar|telefonar|perguntar|pedir|levar|guardar|deitar|marcar|falar' },
  en: { rem: '(?:remind|alert|warn|tell|notify|ping) (?:me|us)|(?:set|create|add|make|put|i want|i need)(?: up)?(?: me)?(?: an?| the)?(?: new)? (?:reminder|alarm|alert)|^(?:an? )?(?:new )?(?:reminder|alarm)',
    ev: ['every @N hours?', '@N hourly'], ev1: 'every hour|hourly', at: '(?:at|from)', and: 'and', half: 'half', qt: '(?:a )?quarter', h: 'o clock|hours?', noon: 'noon|midday', mid: 'midnight', am: 'am|a m|in the morning', pm: 'pm|p m|in the (?:afternoon|evening)|at night|tonight', night: 'night',
    of: '(?:in|within)', from: '(?:starting|beginning|first one|the first)', dur: '(?:for|over)', d: 'days?', w: 'weeks?', daily: 'every ?day|daily|each day|every (?:morning|night)', tom: 'tomorrow', tod: 'today', m: 'minutes?|min', hh: 'half an hour', units: 'millilit(?:er|re)s?|ml|mls|drops?|milligrams?|mg|teaspoons?|spoons?|tablets?|sachets?|suppositor(?:y|ies)', hf: 'half(?: an?)?', gen: 'medicines?|medications?|meds?', word: 'antibiotics?|syrup|vitamins?|drops|suppositor(?:y|ies)',
    fill: 'to|give|take|the|a|an|for|of|about|and|on|baby|him|her|his|when|it is|it s|time|dose|please|with|s', no: 'not|don t|gave|given|took|had|can i|should|how|buy|get|call|ring|ask|pick up|order|pack|bring|phone|check' },
  es: { rem: '(?:recuerda|recuerde|avisa|avise|alerta|notifica|recordar|avisar)(?:me|nos| me| nos)|(?:me|nos) (?:recuerda|avisa)s?|(?:crea|crear|pon|poner|haz|anade|programa|quiero)(?:me)?(?: un| el)?(?: nuevo)? (?:recordatorio|alarma|aviso)|^(?:un )?(?:nuevo )?(?:recordatorio|aviso)',
    ev: ['cada @N horas', 'de @N en @N horas'], ev1: 'cada hora', at: '(?:a las|a la|a|desde las)', and: 'y', half: 'media', qt: 'cuarto', h: 'horas?', noon: 'mediodia', mid: 'medianoche', am: '(?:de|por) la (?:manana|madrugada)', pm: '(?:de|por) la (?:tarde|noche)', night: 'noche',
    of: '(?:dentro de|en)', from: '(?:empezando|a partir de|a partir|la primera|comenzando)', dur: '(?:durante|por)', d: 'dias?', w: 'semanas?', daily: 'todos los dias|cada dia|diariamente|todas las (?:mananas|noches)', tom: 'manana', tod: 'hoy', m: 'minutos?|min', hh: 'media hora', units: 'mililitros?|ml|gotas?|miligramos?|mg|cucharad(?:a|ita)s?|comprimidos?|pastillas?|sobres?|supositorios?', hf: 'medi[oa]', gen: 'medicinas?|medicamentos?|medicacion|remedios?', word: 'antibioticos?|jarabe|vitaminas?|gotas|supositorios?',
    fill: 'de|del|el|la|los|las|y|un|una|para|dar|darle|tomar|le|al|bebe|cuando|sea|hora|toma|con|por favor|que|tengo|a', no: 'no|di|dimos|dio|tomo|puedo|cuant[oa]s?|cada cuanto|comprar|llamar|preguntar|pedir|llevar|guardar|hablar' },
  fr: { rem: '(?:rappelle|rappelez|previens|prevenez|alerte|avertis|rappeler) (?:moi|nous)|(?:mets|mettre|cree|creer|ajoute|fais|programme|je veux|je voudrais)(?: moi)?(?: un| le| une)?(?: nouveau| nouvelle)? (?:rappel|alarme|alerte)|^(?:un )?(?:nouveau )?rappel',
    ev: ['(?:toutes )?(?:les|chaque) @N heures', 'chaque @N heures'], ev1: 'toutes les heures|chaque heure', at: '(?:a|vers|des)', and: 'et', half: 'demie?', qt: '(?:le )?quart', h: 'heures?', noon: 'midi', mid: 'minuit', am: 'du matin', pm: 'de l apres midi|du soir', night: 'nuit',
    of: '(?:dans|d ici)', from: '(?:en commencant|a partir de|a partir|la premiere)', dur: '(?:pendant|durant|pour)', d: 'jours?', w: 'semaines?', daily: 'tous les jours|chaque jour|tous les (?:matins|soirs)', tom: 'demain', tod: 'aujourd hui', m: 'minutes?|min', hh: '(?:une )?demi heure', units: 'millilitres?|ml|gouttes?|milligrammes?|mg|cuilleres?|comprimes?|sachets?|suppositoires?', hf: 'demi', gen: 'medicaments?|remedes?', word: 'antibiotiques?|sirop|vitamines?|gouttes|suppositoires?',
    fill: 'de|du|des|d|le|la|les|l|et|un|une|pour|donner|lui|prendre|au|bebe|quand|ce sera|heure|prise|avec|s il te plait|que|a', no: 'ne|pas|donne|pris|puis je|combien|acheter|appeler|demander|emporter|ranger|parler|commander' }
};
// O mesmo comprimento do original: cada sítio encontrado aqui é o mesmo sítio na frase
const remFlat = t => [...t].map(c => c.length > 1 ? ' '.repeat(c.length) : /[\p{L}\p{N}:.,?]/u.test(c) ? (c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()[0] || ' ') : ' ').join('');
const REM_RX = {};
function remRx(lc) {
  if (REM_RX[lc]) return REM_RX[lc]; const W = REM_W[lc], w = NLU_NUM[lc].w, K = Object.keys(w).filter(k => typeof w[k] === 'number' && w[k] <= 60).sort((a, b) => b.length - a.length), J = NLU_NUM[lc].j, N = `(?:\\d{1,3}|(?:vingt|trinta|treinta|vinte|veinte|trente|twenty|thirty|quarante|quarenta|cuarenta|cinquante|cinquenta|forty|fifty)(?: ${J})? (?:${K.filter(k => w[k] < 10).join('|')})|${K.join('|')})`;
  const B = (s, f = 'g') => new RegExp('(?<![a-z0-9])(?:' + s.replace(/@N/g, '(' + N + ')') + ')(?![a-z0-9])', f), sp = s => s.replace(/ /g, '\\s+');
  // uma hora do dia: «8», «8h30», «8:30», «oito e meia», «half past eight», «meio-dia», com a parte do dia
  const T = `(?:(?<x>${sp(W.noon)})|(?<z>${sp(W.mid)})|(?:(?<hp>half|quarter)\\s+past\\s+)?(?<h>${N})(?:\\s*(?:h|:|\\s${sp(W.h)})\\s*(?<m>\\d\\d)?)?(?:\\s+(?:${W.and}\\s+)?(?:(?<hf>${W.half})(?!\\s+hora)|(?<q>${sp(W.qt)})|(?<mw>\\d\\d(?!\\d)|${K.filter(k => w[k] >= 5).join('|')})(?!\\s*(?:${W.d}|${W.units}|h|:))))?(?:\\s+${sp(W.h)})?(?:\\s*(?:(?<am>${sp(W.am)})|(?<pm>${sp(W.pm)})))?)`;
  return REM_RX[lc] = { W, N, B, sp, T, num: s => { s = s.trim(); if (/^\d+$/.test(s)) return +s; if (w[s] != null) return w[s]; const p = s.split(/\s+/); return (w[p[0]] || 0) + (w[p[p.length - 1]] || 0); } };
}
function remSaid(text, now = Date.now()) {
  text = String(text || '').normalize('NFC'); const lc = LANG === 'pt-BR' ? 'pt' : LANG, R0 = REM_W[lc]; if (!R0 || text.length > 400) return null; const X = remRx(lc), { W, N, B, sp, T, num } = X; let F = remFlat(text);
  const isR = B(sp(W.rem).replace(/\^/g, '^\\s*'), '').exec(F), okBefore = isR && !/(?:^|\s)(?:nao|not|don t|no|ne|pas)\s*$/.test(F.slice(0, isR.index)); if (isR && !okBefore) return null;
  if (!isR && (/\?/.test(F) || F.trim().split(/\s+/).length > 18)) return null;
  // onde começa o pedido: na palavra de lembrete, ou no tempo dito mesmo antes dela
  const HALF = `(?:\\s+${W.and}\\s+(?:${W.half}|a half))`, OFF = `${sp(W.of)}\\s+(?:(?<hh>${sp(W.hh)})|(?<n>${N}|an|uma?|una?|une?)\\s*(?:(?<mi>${W.m})|(?:h|hours?|horas?|heures?)(?<hx>${HALF})?(?:\\s+(?:${W.and}\\s+)?(?<mm>${N})\\s+(?:${W.m}))?))`;
  let a = 0; if (isR) { a = isR.index; const pre = F.slice(0, a), m = new RegExp(`(?:^|[\\s,.])(${OFF}|(?:${sp(W.tom)}|${sp(W.tod)})?(?:\\s*,?\\s*${W.at}\\s+${T.replace(/\?<\w+>/g, '')})?)[\\s,]*$`).exec(pre); if (m && m[1].trim()) a = pre.length - pre.slice(m.index).length + m[0].indexOf(m[1]); }
  let C = ' '.repeat(a) + F.slice(a); if (isR) C = C.slice(0, isR.index) + ' '.repeat(isR[0].length) + C.slice(isR.index + isR[0].length);
  { const m = /[.](?!\d)/.exec(C.slice(isR ? isR.index : 0)); if (m && isR) C = C.slice(0, isR.index + m.index); }
  if (isR && B(sp(W.no), '').test(C) || !isR && B(sp(W.no), '').test(C)) return null;
  let last = isR ? isR.index + isR[0].length : 0; const eat = m => { last = Math.max(last, m.index + m[0].length); C = C.slice(0, m.index) + '¦'.repeat(m[0].length) + C.slice(m.index + m[0].length); return m; }, take = (s, f = '') => { const m = B(s, f).exec(C); return m ? eat(m) : null; };
  const d = {}; let ev = 0, m;
  // a dose, escrita por quem fala
  if ((m = take(`(?:(?<v>\\d+(?:[.,]\\d+)?)|(?<w>${N})(?<wh>\\s+${W.and}\\s+(?:${W.hf}|a half))?|(?<hv>${W.hf}))\\s*(?<u>${W.units})`))) { const g = m.groups, v = g.v || dc(g.hv ? .5 : num(g.w) + (g.wh ? .5 : 0)); d.dose = v + ' ' + text.slice(m.index + m[0].length - g.u.length, m.index + m[0].length); }
  for (const e of W.ev) if (!ev && (m = take(sp(e)))) { const L = m.slice(1).filter(Boolean).map(num); ev = L.every(x => x === L[0]) && L[0] > 0 && L[0] <= 72 ? L[0] : -1; } if (!ev && take(sp(W.ev1))) ev = 1;
  if ((m = take(`${sp(W.dur)}\\s+(${N}|une?|uma?|una?|an?)\\s+(?:(?<d>${W.d})|(?<w>${W.w}))`))) { const n = num(m[1]) || 1, x = n * (m.groups.w ? 7 : 1); if (x > 0 && x < 1000) d.nd = String(x); }
  const daily = !!take(sp(W.daily)); let off = 0; if (ev <= 0 && (m = take(OFF))) { const g = m.groups; off = g.hh ? 30 : (num(g.n) || 1) * (g.mi ? 1 : 60) + (g.hx ? 30 : 0) + (g.mm ? num(g.mm) : 0); }
  const day = take(sp(W.tom)) ? 1 : take(sp(W.tod)) ? 0 : -1, hs = [], clock = g => { let h = g.x != null ? 12 : g.z != null ? 0 : num(g.h), mi = g.m ? +g.m : g.hf || g.hp === 'half' ? 30 : g.q || g.hp === 'quarter' ? 15 : g.mw ? num(g.mw) : 0; if (h > 23 || mi > 59) return null; if (g.pm && h < 12) h += 12; else if (h === 12 && (g.am || g.pm && new RegExp(W.night).test(g.pm))) h = 0; return p2(h) + ':' + p2(mi); };
  const FROM = take(sp(W.from) + '(?=\\s)'), AT = new RegExp(`(?<![a-z0-9])${sp(W.at)}\\s+${T}(?![a-z0-9])`); while (hs.length < 12 && (m = AT.exec(C))) { const c = clock(m.groups); eat(m); if (c && !hs.includes(c)) hs.push(c);
    for (let k; (k = new RegExp(`^(\\s*(?:,|\\s${W.and}\\s)\\s*)${T}(?![a-z0-9])(?!\\s*(?:${W.d}|${W.w}|${W.m}|${W.units})(?![a-z]))`).exec(C.slice(m.index + m[0].length)));) { const c2 = clock(k.groups); if (!c2) break; k.index += m.index + m[0].length; eat(k); if (!hs.includes(c2)) hs.push(c2); m = k; } }
  hs.sort(); if (isR && !ev && !hs.length && !off) { const k = take(`${sp(W.pm)}|${sp(W.am)}`); void k; }
  // o medicamento: o que a app conhece, o da família, ou a palavra dita («o antibiótico»)
  const orig = [...C].map((c, i) => c === '¦' || c === ' ' || i < a ? ' ' : text[i]).join(''), M = mdNamed(orig), own = M.list.filter(x => !x.odd), L = own.length ? own : isR && new RegExp(`(?<![a-z])(?:${isR ? 'dar|tomar|give|take|darle|donner|prendre' : '$^'})(?![a-z])`).test(C) || M.list.length === 1 && isR && (ev || hs.length) ? M.list : [], gen = B(sp(W.gen), '').exec(C), word = B(sp(W.word), '').exec(C), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  if (L.length === 1) { const fam = mdOwn().find(n => pdName(n) === pdName(L[0].name)), q = L[0].key.replace(/[^a-z0-9]+/g, '[^a-z0-9]+'), s = new RegExp(`(?<![a-z0-9])${q}(?![a-z0-9])`).exec(C); if (s) eat(s); d.name = fam || (s && !/^vitamin/.test(L[0].key) ? cap(text.slice(s.index, s.index + s[0].length)) : L[0].name); } else if (L.length > 1) { if (!isR) return null; } else if (word) { eat(word); d.name = cap(text.slice(word.index, word.index + word[0].length)); } else if (gen) { eat(gen); d.name = ''; }
  const hasMed = d.name != null || L.length > 1; if (gen && C.slice(gen.index, gen.index + 1) !== '¦') eat(gen);
  if (ev > 0) { d.type = 'cada'; d.ev = ev * 60; if (hs.length) { d.h1 = hs[0]; d.h1t = true; } } else if (ev < 0) d.type = 'cada'; else if (off) { d.type = 'uma'; d.dt = toLocal(now + off * MIN); }
  else if (hs.length > 1 || hs.length && (daily || d.nd)) { d.type = 'horas'; d.hs = hs; } else if (hs.length) { d.type = 'uma'; const [h, mi] = hs[0].split(':').map(Number), t = new Date(now); t.setHours(h, mi, 0, 0); if (day === 1 || day < 0 && t.getTime() < now) t.setDate(t.getDate() + 1); d.dt = toLocal(t.getTime()); }
  if (d.type === 'cada' && !d.ev) delete d.ev; if (d.type === 'uma') delete d.nd;
  if (!hasMed && !(isR && ev)) return null; const left = s => s.replace(/[¦.,:?]/g, ' ').replace(B(sp(W.fill)), ' ').replace(/\s+/g, ' ').trim();
  if (!isR) return (ev > 0 || hs.length > 1 && (d.nd || daily)) && !left(C) && !FROM_BAD(C) ? { d, rest: '' } : null;
  // o que se disse antes e depois segue para os registos
  const trim = s => s.replace(/^[\s,;.]+|[\s,;.]+$/g, '').replace(new RegExp(`(?:^(?:${W.and})\\s+)|(?:[\\s,]+(?:${W.and}))$`, 'i'), '').trim(), before = trim(text.slice(0, a)), tail = F.slice(last), after = new RegExp(`^\\s*(?:[,.;]|${W.and}\\s)`).test(tail) || /^\s*[.]/.test(tail) ? trim(text.slice(last)) : '';
  if (new RegExp(`^(?:${W.fill}|\\s)*$`).test(remFlat(after).replace(/[.,?:]/g, ' '))) return { d, rest: before }; return { d, rest: [before, after].filter(Boolean).join('. ') };
}
/* De lgSubmit, lgTalk e do assistente, antes de tudo o resto (vozacoes.js). true: era um pedido, a folha está aberta por confirmar, e o que mais se disse
   espera por ela e segue depois para os registos. */
function remHeard(text, o) {
  if (!me || VIEWER() || typeof mdNamed !== 'function') return false; let r = null; try { r = remSaid(text); } catch (e) { return false; } if (!r) return false;
  try { if (nluParse(text, null, { vocab: {} }).intent === 'alarm') return false; } catch (e) { } micLog('ordem', 'remnew'); o = o || {};
  vaQueue([{ k: 'remnew', a: 'remnew', text, d: r.d }], r.rest, !!o.voice, o.live != null); return true;
}
// o que a folha diz em voz alta, com «Mãos livres»: o que se percebeu, para confirmar
const remAloud = () => { const d = remD; if (!d || !d.heard) return ''; return [d.name, d.dose, d.type === 'cada' ? d.ev ? remSay(d) : '' : d.type === 'horas' ? remSay({ ...d, hs: d.hs.filter(Boolean) }) : d.dt ? remWhen(new Date(d.dt).getTime(), Date.now(), dur(new Date(d.dt).getTime() - Date.now())) : '', d.nd ? tx('durante {n} dias', { n: d.nd }) : ''].filter(Boolean).join(', ') + '. ' + tr('Guardar lembrete') + '?'; };
const FROM_BAD = C => /\d/.test(C.replace(/¦/g, ''));
