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
const remTitle = r => tx('{a}: está na hora', { a: r.name || tr('Medicação') });
function remPlan(now = Date.now(), max = 60) {
  const out = []; for (const r of list('rem')) {
    const s = remState(r, now); if (!s) continue; const L = r.type === 'horas' ? remHours(r, now, 8).filter(o => o > now && o >= s.due && !(r.fim && o > r.fim)) : s.due > now ? [s.due] : [];
    for (const at of L) out.push({ id: remNid(r.id, at), med: 1, rem: r.id, at, ...(r.type === 'horas' ? { wall: 1 } : {}), title: remTitle(r), body: [r.dose, hm(at)].filter(Boolean).join(' · ') });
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
