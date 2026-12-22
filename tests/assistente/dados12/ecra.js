// O banco de ensaio com a fila do ecrã bloqueado de cada telemóvel (imita LockCard.java, com um epoch verdadeiro).
const C = require('./comum.js');
const crypto = require('crypto');
const fila = e => ({ q: [], n: 0, epoch: e || crypto.randomUUID(), owner: '', on: false, card: null });
const plug = { f: () => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', PluginHeaders: [{ name: 'LockCard', methods: ['show', 'hide', 'pending', 'ack'].map(name => ({ name })) }], nativePromise: (pl, m, o) => pl === 'LockCard' ? window.__lock(m, o || {}) : Promise.reject(new Error('sem plugin')), Plugins: {} }; } };
async function tel(B, sv, F, v = 102, me = 'Mãe') {
  const nc = B.b.newContext.bind(B.b); const H = { F };
  B.b.newContext = async o => { const c = await nc(o); await c.exposeFunction('__lock', (m, o) => { const F = H.F;
    if (m === 'pending') return { items: JSON.stringify({ epoch: F.epoch, owner: F.owner, items: F.q }) };
    if (m === 'ack') { F.q = F.q.filter(x => x.n > o.upTo); return {}; }
    if (m === 'hide') { F.on = false; F.card = null; return {}; }
    if (m === 'show') { if (Math.max(0, ...F.q.map(x => x.n)) > (o.seen || 0)) return { shown: false }; F.card = o.card; F.owner = JSON.parse(o.card).owner; F.on = true; return { shown: true, enabled: true }; } }); return c; };
  let p; try { p = await B.tel(sv, v, me, plug); } finally { B.b.newContext = nc; } p.H = H; return p;
}
const toque = (F, a, ts = Date.now()) => { const c = F.card && JSON.parse(F.card), cur = c && c.cards[c.at || c.start], act = cur && cur.actions.find(x => x.id === a); if (!F.on || !act) return false; if (act.log) F.q.push({ n: ++F.n, a, ts }); c.at = act.go; F.card = JSON.stringify(c); return act.done || true; };
const vivos = async (B, p) => (await B.mem(p)).filter(r => !r.x && r.k !== 'settings');
module.exports = { ...C, fila, tel, toque, vivos, T: (p, t = 700) => p.waitForTimeout(t) };
