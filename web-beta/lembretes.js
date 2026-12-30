'use strict';
/* Lembretes de medicamentos (110). Cada um é um registo próprio, k: 'rem', com o nome do medicamento escrito nele:
     id 'r-…', name, dose (o que a pessoa escreveu), mid (o medicamento da lista, se houver), by, u, x (apagado)
     type 'horas': hs ['08:00', '20:00'] · 'cada': ev minutos, ini a primeira · 'uma': ini
     free: 1, um lembrete com texto livre («aquecer o leite», 111): o texto está em name, e nunca tem doses nem cria uma toma
     fim: último momento em que ainda toca (sem ele, não acaba) · sk: a última hora que alguém saltou
   Na toma (k: 'med'), rh: a hora a que a pessoa disse que ela pertence.
   As versões 104 a 108 deitam fora um registo que não conhecem, sem o apagar no servidor. Por isso:
   - no telemóvel ficam numa chave que elas não leem ('rem', fora de 'b:' e da lista 'buckets'): lá, seria «não se conseguiu ler»;
   - quem vem delas lê a família toda uma vez (remSeen);
   - numa cópia de segurança vão também dentro das definições (rems), que elas guardam inteiras: quem a repõe numa delas tem-nos ao voltar. */
const remNum = v => typeof v === 'number' && isFinite(v) && v > 0;
function remClean(r) {
  if (r.k !== 'rem') return;
  for (const n of ['ini', 'fim', 'sk', 'ev', 'cr', 'nd']) if (n in r && !remNum(r[n])) delete r[n];
  if (r.ev) r.ev = Math.round(r.ev); if ('free' in r) { if (r.free) { r.free = 1; delete r.dose; delete r.mid; } else delete r.free; }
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
const remDoses = (r, now) => r.free ? [] : list('med').filter(x => x.ts <= now + 5 * MIN && pdMedOf(x, { id: r.mid, name: r.name }));
const remBorn = r => r.cr > 0 ? r.cr : r.ini || r.u || 0;
// As horas do dia de um lembrete, de um momento em diante (n dias): sempre à hora do relógio, também no dia em que ela muda.
function remHours(r, from, n) { const o = []; for (let d = 0; d < n; d++) for (const h of r.hs || []) { const [a, b] = h.split(':').map(Number), t = new Date(addDays(day0(from), d)); t.setHours(a, b, 0, 0); o.push(t.getTime()); } return o.sort((x, y) => x - y); /* (na noite em que a hora muda, a 01:30 fica depois das 02:00) */ }
/* Uma toma conta só para uma hora (110). As horas de todos os lembretes do mesmo medicamento, seja num só ou em vários, formam uma fila:
   - havendo uma hora por dar, a toma é dessa (a mais recente: as que ficaram para trás vão com ela), e a seguinte toca na mesma;
   - não havendo, é da próxima se faltar menos de 1 hora (e menos de metade do intervalo entre as duas); senão não é de nenhuma;
   - faltando menos de 1 hora para a seguinte com uma por dar, a app pergunta de qual foi (lembrar.js) e a resposta fica na toma: rh, o momento dessa hora.
   Uma toma de antes de o lembrete existir, ou de lhe mudarem as horas, nunca cala uma hora dele.
   Só olha para os últimos 40 dias. As horas de um lembrete mudado ou criado agora só contam daqui para a frente. */
const REM_NEAR = 36e5, REM_BACK = 40;
const remSame = (a, b) => !a.free && !b.free && pdMedOf({ mid: a.mid, name: a.name }, { id: b.mid, name: b.name });
const remEnd = r => r.fim || Infinity;
let remMem = { c: null, m: new Map() }; // as horas já contadas, até um registo mudar
function remSlots(m, now) {
  if (remMem.c !== cache) remMem = { c: cache, m: new Map() }; const k = [m.mid || '', pdName(m.name), day0(now)].join('|'); if (!remMem.m.has(k)) remMem.m.set(k, remSlots0(m, now)); return remMem.m.get(k);
}
function remSlots0(m, now) { // m: { mid, name } → [{ o, gap, open, b }], por ordem; open: alguém ainda não a saltou; b: desde quando existe
  const N = new Map(), from = addDays(day0(now), -REM_BACK), add = (r, o, gap) => { if (!(o > remBorn(r)) || o > remEnd(r) || o < from) return; const x = N.get(o); if (x) { x.gap = Math.min(x.gap, gap); x.open = x.open || o > (r.sk || 0); x.b = Math.min(x.b, remBorn(r)); } else N.set(o, { o, gap, open: o > (r.sk || 0), b: remBorn(r) }); };
  for (const r of list('rem')) { if (r.type === 'cada' || !remSame(r, m)) continue;
    if (r.type === 'uma') { if (r.ini) add(r, r.ini, r.ini - remBorn(r)); continue; } if (!r.hs || !r.hs.length) continue;
    const a = Math.max(from, addDays(day0(remBorn(r)), -1)), O = remHours(r, a, Math.max(1, Math.round((day0(now) - day0(a)) / DAY) + 3)); O.forEach((o, i) => add(r, o, i ? o - O[i - 1] : DAY)); }
  const L = [...N.values()].sort((a, b) => a.o - b.o); L.forEach((x, i) => { if (i) x.gap = Math.min(x.gap, x.o - L[i - 1].o); }); return L;
}
// A hora por dar e a seguinte, no momento t, com tudo até c já dado
const remPend = (L, t, c) => { let p = null, n = null; for (const x of L) { if (x.o <= c) continue; if (x.o <= t) { if (x.open) p = x; } else if (x.open) { n = x; break; } } return { p, n }; };
// Até que hora está dado, com as tomas D. Uma resposta (rh) vale sempre, também se o lembrete mudou depois.
function remGot(L, D) {
  let c = 0; for (const d of D) { if (d.rh > 0 && d.rh < d.ts + REM_NEAR) { c = Math.max(c, d.rh); continue; } const { p, n } = remPend(L, d.ts, c); if (p) c = p.o; else if (n && n.o - d.ts < REM_NEAR && n.o - d.ts <= n.gap / 2 && d.ts > n.b) c = n.o; } return c;
}
const remUpTo = (m, now, not) => { const L = remSlots(m, now); return { L, D: remDoses(m, now).filter(x => x.id !== not && x.ts >= addDays(day0(now), -REM_BACK)).sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1)) }; };
const remCov = (r, now) => { if (r.free) return 0; const { L, D } = remUpTo(r, now); return remGot(L, D); };
/* De qual foi esta toma? { p, n } quando há uma hora por dar e faltava menos de 1 hora para a seguinte; null: não há dúvida. */
function remDoubt(d, now = Date.now()) {
  if (!d || d.k !== 'med' || !(d.ts > 0)) return null; const { L, D } = remUpTo(d, now, d.id), { p, n } = remPend(L, d.ts, remGot(L, D.filter(x => x.ts <= d.ts))); return p && n && n.o - d.ts < REM_NEAR ? { p: p.o, n: n.o } : null;
}
// «Durante 5 dias» são dias completos desde a primeira toma. De X em X horas, se a primeira foi dada mais tarde, o fim vai com ela.
const remFim = (r, first) => !r.fim ? 0 : r.type === 'cada' && r.nd > 0 && first > r.ini && Math.abs(r.ini + r.nd * DAY - MIN - r.fim) < MIN ? first + r.nd * DAY - MIN : r.fim;
/* O que está por dar: { r, due, late }. null: já não há mais nenhum.
   Nas horas do dia, com várias para trás fica à vista a mais recente, e uma toma ou um «saltar» chega para todas.
   De X em X horas conta a partir da última toma registada depois de criado (ou da hora saltada, se foi depois). */
function remState(r, now = Date.now()) {
  if (!r || r.x) return null; const born = remBorn(r), sk = r.sk || 0;
  if (r.type === 'cada') {
    if (!r.ev || !r.ini) return null; const T = remDoses(r, now).filter(x => x.ts > born && x.ts <= now + MIN).map(x => x.ts), l = T.length ? Math.max(...T) : 0, b = Math.max(l, sk), o = b ? b + r.ev * MIN : r.ini, f = remFim(r, T.length ? Math.min(...T) : 0); return f && o > f ? null : { r, due: o, late: o <= now };
  }
  const got = Math.max(sk, remCov(r, now)), end = o => o == null || r.fim && o > r.fim || o <= got ? null : { r, due: o, late: o <= now };
  if (r.type === 'uma') return r.ini ? end(r.ini) : null; if (!r.hs || !r.hs.length) return null;
  const top = Math.min(now, remEnd(r)), past = remHours(r, top - 2 * DAY, 3).filter(o => o <= top && o > born).pop(); if (past && past > got) return end(past);
  return end(remHours(r, now, 4).find(o => o > now && o > born && o > got));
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
/* «Última: 10:05, há 1h 55m»: a última toma deste medicamento, sem dizer se já se pode dar outra. O tempo é o do momento at (o ecrã e o telemóvel fazem-no andar).
   { ts, text }: em text, \u0001 é o sítio do tempo que passou. */
const remLastAt = (m, now = Date.now(), not) => remDoses(m, now).reduce((a, x) => x.id !== not ? Math.max(a, x.ts) : a, 0);
function remLast(m, at = Date.now(), now = at, not) {
  const ts = remLastAt(m, now, not); if (!ts) return { ts: 0, text: tr('Última: sem registo') }; const d = at - ts, w = d < DAY ? hm(ts) : tx('{a} às {b}', { a: dmy(ts).slice(0, 5), b: hm(ts) });
  return { ts, text: d < 2 * DAY ? tx('Última: {a}, {b}', { a: w, b: AGO[LANG][0] + '\u0001' + AGO[LANG][1] }) : tx('Última: {a}', { a: w }) };
}
const remLastSay = (m, at, now) => { const l = remLast(m, at, now); return l.text.replace('\u0001', dur(at - l.ts)); };
const remTitle = r => r.free ? r.name || tr('Lembrete') : tx('{a}: está na hora', { a: r.name || tr('Medicação') });
function remPlan(now = Date.now(), max = 60) {
  const out = []; for (const r of list('rem')) {
    const s = remState(r, now); if (!s) continue; const L = r.type === 'horas' ? remHours(r, now, 8).filter(o => o > now && o >= s.due && !(r.fim && o > r.fim)) : s.due > now ? [s.due] : [];
    for (const at of L) out.push({ id: remNid(r.id, at), med: 1, rem: r.id, at, ...(r.type === 'horas' ? { wall: 1 } : {}), title: remTitle(r), body: [r.dose, hm(at)].filter(Boolean).join(' · '), last: r.free ? { ts: 0, text: '' } : remLast(r, at, now), says: r.free ? '' : remLastSay(r, at, now), ...(r.free ? { free: 1 } : {}) });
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
