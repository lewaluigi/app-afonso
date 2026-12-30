'use strict';
/* Dois, três e quatro telemóveis a mudar o mesmo registo, cada um o seu campo, com pedidos e respostas entregues por
   qualquer ordem. Corre o código verdadeiro da app (cloudSync, edMerge, edNote e put, tirados de cloud.js e app.js) sobre
   um servidor imitado, em memória: milhares de rodadas em segundos, com sementes fixas. No fim de cada rodada todos os
   telemóveis têm de ter o mesmo, com a última mudança de cada um, e deixar de mandar.
   Uso: node tests/assistente/dados12/e12-simulador.js [sementes, por exemplo 1-300]   APP=<pasta web>  VER=1 mostra a troca de mensagens  N=3 só com três */
const fs = require('fs'), vm = require('vm'), path = require('path');
const W = process.env.APP || path.join(__dirname, '../../../web-beta'), [de, ate] = (process.argv[2] || '1-250').split('-').map(Number), log = process.env.VER ? x => console.log(x) : null;
const cloud = fs.readFileSync(W + '/cloud.js', 'utf8'), app = fs.readFileSync(W + '/app.js', 'utf8');
const corta = (s, a, b) => { const i = s.indexOf(a), j = i < 0 ? -1 : s.indexOf(b, i); if (j < 0) throw new Error('não encontro na app: ' + a + ' … ' + b); return s.slice(i, j); };
const codigo = corta(cloud, 'const cSent =', 'function cloudAttach(') + ';' + corta(app, 'const TIMEF =', 'const prev = new Map') + ';' + corta(app, 'function put(r, quiet)', '\n}\n') + '\n}\n', ANC_MAX = +(/const ANC_MAX = (\d+)/.exec(app) || [0, 60])[1];
// as confirmações verdadeiras (partilha.js, da 108 em diante): o motor da sincronização chama-as em cada volta
const partilha = fs.existsSync(W + '/partilha.js') ? 'const DEMO = false, DAY = 864e5, APP_VER = 108, paNamed = () => { };' + corta(fs.readFileSync(W + '/partilha.js', 'utf8'), 'const PA_EVERY', '// up to what hour of this phone') : '',
  lembretes = fs.existsSync(W + '/lembretes.js') ? ';' + /\nconst bKey.*/.exec(app)[0] + '\n' + fs.readFileSync(W + '/lembretes.js', 'utf8').replace(/^'use strict';/, '') : ''; // (da 110 em diante, por inteiro)
const sorteio = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let agora = 0;
function mundo(n, R) {
  const sv = { r: new Map(), seq: 0, recebidos: 0 }, fila = [], T = [];
  for (let i = 0; i < n; i++) {
    const guardado = {}, LS = { get: (k, d) => k in guardado ? JSON.parse(guardado[k]) : d, set: (k, v) => { guardado[k] = JSON.stringify(v); return true; } }; // (localStorage: a reserva de espaço do edBase)
    const cloudRpc = (fn, a) => new Promise(ok => fila.push(() => { let res; // o pedido chega ao servidor; a resposta entra na fila e chega mais tarde
      if (fn === 'rec_pull') res = [...sv.r.values()].filter(x => x.seq > a.p_since).sort((x, y) => x.seq - y.seq).slice(0, 500).map(x => ({ ...x }));
      else { for (const x of a.p_rows) { sv.recebidos++; const e = sv.r.get(x.id), entra = !e || x.u > e.u; if (entra) sv.r.set(x.id, { ...x, seq: ++sv.seq }); if (log) log(`servidor <- ${i} ${x.d.slice(0, 200)} ${entra ? 'aceite' : 'RECUSADO'}`); } res = sv.seq; }
      fila.push(() => ok(res)); }));
    const c = vm.createContext({ LS, LS_PRE: '', localStorage: { getItem: k => guardado[k] ?? null, removeItem: k => { delete guardado[k]; } }, ANC_MAX, recs: new Map(), dirty: new Map(), syncCfg: { fam: 'f', cloud: 1, wk: 'w', sec: 's' }, syncSt: { busy: false }, cache: {}, unsaved: new Set(), prev: new Map(), navigator: { onLine: true }, VIEWER: () => false, DEF: { meds: [] }, me: 'T' + i, fullAt: 0,
      clean: r => JSON.parse(JSON.stringify(r)), persist: () => true, render() { }, toast() { }, tr: x => x, tx: x => x, adopt() { }, winOld: () => false, /* uma só janela por telemóvel */ scheduleNativeSoon() { }, crypto: { getRandomValues: a => { for (let i = 0; i < a.length; i++) a[i] = Math.floor(R() * 256); return a; } }, setTimeout: () => 0, clearTimeout() { }, cloudRpc, cloudEnc: async r => JSON.stringify(r), cloudDec: async d => JSON.parse(d), bucketOf: () => 'b', sameV: (a, b) => JSON.stringify(a) === JSON.stringify(b), console,
      Date: class extends Date { static now() { return ++agora; } } });
    vm.runInContext('const bucketRecs = b => [...recs.values()]; function touch(b) { dirty.set(b, (dirty.get(b) || 0) + 1); }\n' + partilha + lembretes + '\n' + codigo + '\nglobalThis.api = { cloudSync, put, recs, erro: () => syncSt.err };', c); T.push(c.api);
  }
  const ate = async p => { let fim = false, mal = null; p.then(() => { fim = true; }, e => { fim = true; mal = e; }); for (let v = 0; !fim; v++) { await new Promise(k => setImmediate(k)); if (fim) break; if (fila.length) fila.splice(Math.floor(R() * fila.length), 1)[0](); else if (v > 1e5) throw new Error('ficou preso'); } if (mal) throw mal; };
  return { sv, T, ate };
}
async function corre(n) {
  let mau = 0, rodadas = 0, mudancas = 0; const exemplos = [];
  for (let s = de; s <= ate; s++) {
    agora = 1.7e12; const R = sorteio(s * 7919 + n), { sv, T, ate } = mundo(n, R), quer = {}; let i = 0;
    const reg = { id: 'x', k: 'feed', ts: 1 }; for (let k = 0; k < n; k++) reg['f' + k] = 'a'; T[0].put(reg); for (const t of T) await ate(t.cloudSync());
    for (let k = 0; k < 20; k++) {
      for (let t = 2 + Math.floor(R() * 5); t > 0; t--) { const w = Math.floor(R() * n), x = T[w], a = R(); i++;
        if (a < 0.6) { const o = { ...x.recs.get('x'), ['f' + w]: 'v' + i }; x.put(o); quer['f' + w] = 'v' + i; mudancas++; if (log) log(`== ${w} muda f${w} para v${i}`); }
        else if (a < 0.75) { if (log) log('== sincroniza ' + w); await ate(x.cloudSync()); } else { if (log) log('== sincronizam todos ao mesmo tempo'); await ate(Promise.all(T.map(t => t.cloudSync()))); } }
      let v = 0; for (; v < 14; v++) { const antes = sv.recebidos; for (const t of T) await ate(t.cloudSync()); if (sv.recebidos === antes) break; } rodadas++;
      const erro = T.map(t => t.erro()).filter(Boolean), falta = Object.keys(quer).filter(f => T.some(t => t.recs.get('x')[f] !== quer[f]));
      if (v >= 14 || falta.length || erro.length) { mau++; if (exemplos.length < +(process.env.EX || 3)) exemplos.push(`semente ${s}, rodada ${k}: ${v >= 14 ? 'não param de mandar; ' : ''}${falta.map(f => `${f} devia ser ${quer[f]} e é ${T.map(t => t.recs.get('x')[f])}`).join('; ')}${erro.join()}`); break; }
    }
  }
  const certo = !mau && rodadas > 100 && mudancas > 300; console.log(`${certo ? '✓' : '✗'} ${n} telemóveis: ${mudancas} mudanças em ${rodadas} rodadas, ${mau} sementes com uma mudança perdida${exemplos.map(x => '\n    ' + x).join('')}`); return certo;
}
// Duas sequências que ao calhas só aparecem de milhares em milhares de rodadas, montadas à mão: o servidor volta a ter a
// linha de um telemóvel depois de outro já ter lido a de um terceiro, como quando os envios se cruzam.
async function cenas() {
  const monta = async () => { const { sv, T, ate } = mundo(3, () => 0); agora = 1.7e12; T[0].put({ id: 'x', k: 'feed', ts: 1, f0: 'a', f1: 'a', f2: 'a' }); for (const t of T) await ate(t.cloudSync());
    const muda = (i, f, v) => T[i].put({ ...T[i].recs.get('x'), [f]: v }), sinc = i => ate(T[i].cloudSync()), le = () => ({ ...sv.r.get('x') }), poe = l => sv.r.set('x', { ...l, seq: ++sv.seq });
    const fim = async quer => { for (let v = 0; v < 14; v++) { const antes = sv.recebidos; for (const t of T) await ate(t.cloudSync()); if (sv.recebidos === antes) return T.every(t => Object.keys(quer).every(k => t.recs.get('x')[k] === quer[k])); } return false; };
    return { muda, sinc, le, poe, fim, ver: () => JSON.stringify(T.map(t => { const r = t.recs.get('x'); return [r.f0, r.f1, r.f2]; })) }; };
  const r = [], diz = (m, c, d) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' · ' + d)); r.push(c); };
  { const c = await monta(); c.muda(2, 'f2', 'p'); await c.sinc(2); const P = c.le(); await c.sinc(0); c.muda(2, 'f2', 'q'); await c.sinc(2); await c.sinc(1); // o 1 lê a segunda mudança do 2 e nunca viu a primeira
    c.muda(0, 'f0', 'z'); c.poe(P); await c.sinc(0); // o envio do 0 conhece só a primeira
    await c.sinc(1); const bom = await c.fim({ f0: 'z', f2: 'q' }); diz('quem junta sem conhecer a última versão comum não dá a mudança do outro por contada', bom, c.ver()); }
  { const c = await monta(), base = c.le(); c.muda(2, 'f2', 'p'); await c.sinc(2); const P = c.le(); c.poe(base); c.muda(0, 'f0', 'z'); await c.sinc(0); const Z = c.le(); // P e Z feitas ao mesmo tempo, sem se conhecerem
    c.poe(P); await c.sinc(1); c.poe(Z); c.muda(2, 'f2', 'q'); await c.sinc(2); // o 2 junta Z à sua, já com a segunda mudança
    c.poe(Z); c.muda(1, 'f1', 'w'); await c.sinc(1); // o 1 junta P e Z, com o valor antigo do 2
    const bom = await c.fim({ f0: 'z', f1: 'w', f2: 'q' }); diz('um valor que já estava numa versão comum não passa por mudança nova', bom, c.ver()); }
  return r;
}
(async () => { const L = process.env.N ? [+process.env.N] : [2, 3, 4], r = process.env.N ? [] : await cenas(); for (const n of L) r.push(await corre(n)); console.log(`${r.filter(Boolean).length}/${r.length} verificações passaram`); process.exit(r.every(Boolean) ? 0 : 1); })().catch(e => { console.log('✗ rebentou: ' + (e.stack || e)); process.exit(1); });
