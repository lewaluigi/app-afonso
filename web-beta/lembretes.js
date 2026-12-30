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
  for (const n of ['ini', 'fim', 'sk', 'ev']) if (n in r && !remNum(r[n])) delete r[n];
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
