'use strict';
/* 110 · O motor dos lembretes novos: quando é o próximo, quando está atrasado, o que conta como dado, saltar, o fim, e que avisos se marcam.
   Cenas: horas, cada, uma, fim, relogio (mudança da hora), dois (os dois telemóveis), avisos, antigos (o telemóvel que ainda não toca). Só dados inventados.
   Uso: node tests/assistente/t110-motor.test.js [horas,cada,…]   APP=<pasta da 110>  VER=1 */
const T = require('./t107/lib.js'), L = require('./t108/lib.js'), { ok, MIN, H, J } = T; let B;
const D0 = (h, m = 0, d = 0) => new Date(2026, 11, 22 + d, h, m).getTime(), hm = t => t ? new Date(t).toLocaleString('sv', { timeZone: 'Europe/Lisbon' }).slice(5, 16) : t;
const poe = (p, id, o) => B.no(p, ([id, o]) => { put({ ...(recs.get(id) || {}), id, k: 'rem', cr: Date.now(), ...o }, true); }, [id, o]);
const dose = (p, ts, o = {}) => B.no(p, ([ts, o]) => { const r = { id: newId() + 'd', k: 'med', name: 'Paracetamol', ts, ...o }; put(r, true); return r.id; }, [ts, o]);
const est = async (p, id = 'r-a') => { const x = await B.no(p, id => { const s = remState(recs.get(id), Date.now()); return s && { due: s.due, late: s.late }; }, id); return x && hm(x.due) + (x.late ? ' atrasado' : ''); };
const as = (h, m = 0, d = 0) => { B.V = D0(h, m, d); };
const novo = async (o, h = 7, m = 0) => { as(h, m); const p = await B.tel(null, 110); await poe(p, 'r-a', { name: 'Paracetamol', ...o }); return p; };
const cenas = {
  async horas() {
    const p = await novo({ type: 'horas', hs: ['08:00', '14:00', '20:00'] }); ok('às horas: o próximo é o das 08:00', (await est(p)) === '12-22 08:00', await est(p));
    as(8, 10); ok('às horas: passada a hora fica atrasado', (await est(p)) === '12-22 08:00 atrasado', await est(p)); await dose(p, D0(8, 9)); ok('às horas: dado, passa ao seguinte', (await est(p)) === '12-22 14:00', await est(p));
    as(13, 30); await dose(p, D0(13, 25)); ok('às horas: dado um pouco antes conta para essa hora', (await est(p)) === '12-22 20:00', await est(p));
    as(20, 5); await B.no(p, () => { remSkip('r-a'); }); ok('às horas: saltado, passa ao dia seguinte', (await est(p)) === '12-23 08:00', await est(p)); ok('às horas: saltar não grava nenhuma toma', await p.evaluate(() => list('med').length === 2));
    as(15, 0, 2); ok('às horas: com vários por dar, fica à vista o mais recente', (await est(p)) === '12-24 14:00 atrasado', await est(p)); await dose(p, D0(14, 50, 2)); ok('às horas: e uma toma chega para todos os que ficaram para trás', (await est(p)) === '12-24 20:00', await est(p));
    const q = await novo({ type: 'horas', hs: ['08:00'] }, 9); ok('às horas: criado depois da hora, começa no dia seguinte e não nasce atrasado', (await est(q)) === '12-23 08:00', await est(q));
    const id = await dose(q, D0(8, 0, 0)); as(8, 30, 1); ok('às horas: a toma de ontem não conta para hoje', (await est(q)) === '12-23 08:00 atrasado', await est(q)); await dose(q, D0(8, 20, 1), { name: 'Ibuprofeno' }); ok('às horas: outro medicamento não conta', (await est(q)) === '12-23 08:00 atrasado', await est(q));
    const u = await dose(q, D0(8, 25, 1), { name: 'paracetamol ' }); ok('às horas: o mesmo nome escrito de outra maneira conta', (await est(q)) === '12-24 08:00', await est(q)); await B.no(q, id => { put({ ...recs.get(id), x: 1 }, true); }, u); ok('às horas: apagada a toma, volta a estar por dar', (await est(q)) === '12-23 08:00 atrasado', await est(q)); void id;
  },
  async cada() {
    const p = await novo({ type: 'cada', ev: 360, ini: D0(10) }); ok('de 6 em 6 horas: começa na primeira', (await est(p)) === '12-22 10:00', await est(p));
    as(10, 40); await dose(p, D0(10, 35)); ok('de 6 em 6 horas: conta a partir da toma, não da hora marcada', (await est(p)) === '12-22 16:35', await est(p));
    as(12); await dose(p, D0(11, 50)); ok('de 6 em 6 horas: uma toma pelo meio volta a acertar', (await est(p)) === '12-22 17:50', await est(p));
    as(18); ok('de 6 em 6 horas: atrasado até ser dado ou saltado', (await est(p)) === '12-22 17:50 atrasado', await est(p)); await B.no(p, () => { remSkip('r-a'); }); ok('de 6 em 6 horas: saltado, a seguinte é 6 horas depois da saltada', (await est(p)) === '12-22 23:50', await est(p));
    as(20, 0, 3); ok('de 6 em 6 horas: dias depois continua à vista', (await est(p)) === '12-22 23:50 atrasado', await est(p)); await B.no(p, () => { remSkip('r-a'); }); const e = await est(p); ok('de 6 em 6 horas: e saltar uma vez chega', !/atrasado/.test(e), e);
    const q = await novo({ type: 'cada', ev: 480, ini: D0(18) }, 9); await dose(q, D0(8)); ok('de 8 em 8 horas: a toma de antes de criar não muda a primeira', (await est(q)) === '12-22 18:00', await est(q)); as(12); await dose(q, D0(11, 30)); ok('de 8 em 8 horas: uma toma depois de criar conta logo', (await est(q)) === '12-22 19:30', await est(q));
    const z = await novo({ type: 'cada', ev: 360, ini: D0(10) }, 9, 59); as(10, 1); await dose(z, D0(16)); ok('de 6 em 6 horas: uma toma com hora no futuro não conta', (await est(z)) === '12-22 10:00 atrasado', await est(z));
  },
  async uma() {
    const p = await novo({ type: 'uma', ini: D0(9) }); await dose(p, D0(6, 55)); ok('uma vez: a toma de antes não o cumpre', (await est(p)) === '12-22 09:00', await est(p)); as(9, 30); ok('uma vez: passa a atrasado', (await est(p)) === '12-22 09:00 atrasado', await est(p)); await dose(p, D0(9, 29)); ok('uma vez: dado, acabou', (await est(p)) === null, await est(p));
    const q = await novo({ type: 'uma', ini: D0(9) }); as(9, 5); await B.no(q, () => { remSkip('r-a'); }); ok('uma vez: saltado, acabou', (await est(q)) === null, await est(q));
  },
  async fim() {
    const p = await novo({ type: 'horas', hs: ['08:00', '20:00'], fim: D0(23, 59, 1) }); as(20, 1); await dose(p, D0(20)); as(20, 30, 1); ok('com fim: o último ainda fica por dar', (await est(p)) === '12-23 20:00 atrasado', await est(p)); await dose(p, D0(20, 20, 1)); ok('com fim: dado o último, acabou', (await est(p)) === null, await est(p));
    const q = await novo({ type: 'cada', ev: 480, ini: D0(8), fim: D0(23, 59) }); as(17); await dose(q, D0(16, 50)); ok('com fim: a seguinte passava do fim, por isso acabou', (await est(q)) === null, await est(q)); ok('com fim: não se marca nenhum aviso', await B.no(q, () => remPlan(Date.now()).length === 0));
  },
  async relogio() {
    // 28 de março de 2027: às 01:00 passa a ser 02:00
    B.V = new Date(2027, 2, 27, 21, 0).getTime(); const p = await B.tel(null, 110); await poe(p, 'r-a', { name: 'Paracetamol', type: 'horas', hs: ['08:00'] }); await poe(p, 'r-b', { name: 'Ibuprofeno', type: 'cada', ev: 480, ini: new Date(2027, 2, 27, 21, 30).getTime() });
    B.passa(31 * MIN); await dose(p, new Date(2027, 2, 27, 21, 30).getTime(), { name: 'Ibuprofeno' }); ok('mudança da hora: às 08:00 continua às 08:00', (await est(p)) === '03-28 08:00', await est(p)); ok('mudança da hora: de 8 em 8 horas são 8 horas certas', (await est(p, 'r-b')) === '03-28 06:30', await est(p, 'r-b'));
  },
  async dois() {
    const sv = B.servidor(); as(9); const [a, b] = await B.familia(sv, [110, 110]); await poe(a, 'r-a', { name: 'Paracetamol', type: 'cada', ev: 360, ini: D0(10) }); await B.assenta(sv, [a, b]); as(10, 20); await dose(b, D0(10, 15)); await B.sync(b); ok('dois telemóveis: antes de sincronizar cada um tem o que sabe', (await est(a)) === '12-22 10:00 atrasado' && (await est(b)) === '12-22 16:15', [await est(a), await est(b)]); await B.sync(a); ok('dois telemóveis: a toma de um acerta o outro', (await est(a)) === '12-22 16:15', await est(a));
    as(16, 20); await B.no(a, () => { remSkip('r-a'); }); await dose(b, D0(16, 18)); await B.assenta(sv, [a, b]); ok('dois telemóveis: um salta e o outro dá, sem rede: conta a toma, e ficam iguais', (await est(a)) === '12-22 22:18' && (await est(b)) === '12-22 22:18', [await est(a), await est(b)]);
  },
  async avisos() {
    const p = await novo({ type: 'horas', hs: ['08:00', '20:00'] }); await poe(p, 'r-b', { name: 'Ibuprofeno', dose: '2 ml', type: 'cada', ev: 360, ini: D0(10) }); const P = () => B.no(p, () => remPlan(Date.now()).map(x => ({ id: x.id, at: x.at, title: x.title, body: x.body, rem: x.rem })));
    let L1 = await P(); ok('avisos: os das horas marcam-se para vários dias', L1.filter(x => x.rem === 'r-a').length >= 10 && L1.filter(x => x.rem === 'r-a').every(x => /(08|20):00$/.test(hm(x.at))), L1.map(x => hm(x.at))); ok('avisos: o de 6 em 6 horas marca só o próximo, porque o seguinte depende da toma', J(L1.filter(x => x.rem === 'r-b').map(x => hm(x.at))) === '["12-22 10:00"]', L1.filter(x => x.rem === 'r-b'));
    ok('avisos: cada um com o seu número, sem repetir', new Set(L1.map(x => x.id)).size === L1.length && L1.every(x => Number.isInteger(x.id) && x.id > 0 && x.id < 2 ** 31)); const i0 = L1.find(x => x.rem === 'r-b').id; ok('avisos: o mesmo momento tem sempre o mesmo número', (await P()).find(x => x.rem === 'r-b').id === i0);
    ok('avisos: dizem o medicamento e a dose que a pessoa escreveu', L1.some(x => /Ibuprofeno/.test(x.title) && /2 ml/.test(x.title + x.body)), L1.find(x => x.rem === 'r-b')); as(8, 5); await dose(p, D0(8, 1)); L1 = await P(); ok('avisos: nunca para uma hora que já passou', L1.every(x => x.at > D0(8, 5)));
    await poe(p, 'r-a', { x: 1 }); L1 = await P(); ok('avisos: apagado, deixa de haver', !L1.some(x => x.rem === 'r-a'));
  },
  async antigos() {
    const sv = B.servidor(); as(9); const [a, b] = await B.familia(sv, [110, 108]); await B.no(b, () => { me = 'Pai'; LS.set('me', me); });
    const vive = async (x, y) => { for (let i = 0; i < 4; i++) { B.passa(11 * MIN); await B.no(y, i => { put({ id: newId() + 'v' + i, k: 'nappy', w: 1, ts: Date.now() }, true); }, i); await B.sync(y); await B.no(x, i => { put({ id: newId() + 'w' + i, k: 'nappy', w: 1, ts: Date.now() }, true); }, i); await B.sync(x); } };
    await vive(a, b); ok('telemóvel antigo: sabe-se que o do Pai ainda não toca', J(await B.no(a, () => remOld())) === '["Pai"]', await B.no(a, () => remOld()));
    const d = await b.evaluate(() => JSON.stringify(localStorage)), n = await B.tel(sv, 110); await n.evaluate(d => { localStorage.clear(); for (const [k, x] of Object.entries(JSON.parse(d))) localStorage.setItem(k, x); }, d); await B.reabre(n); await vive(a, n); ok('telemóvel antigo: depois de ele atualizar, o aviso desaparece', J(await B.no(a, () => remOld())) === '[]', await B.no(a, () => remOld()));
    ok('telemóvel antigo: sem família não há aviso', J(await B.no(await B.tel(null, 110), () => remOld())) === '[]');
    const s2 = B.servidor(), [c, e] = await B.familia(s2, [110, 107]); await B.no(e, () => { me = 'Pai'; LS.set('me', me); }); for (let i = 0; i < 3; i++) await vive(c, e); ok('telemóvel antigo: com a 107, que não diz nada de si, também se sabe', J(await B.no(c, () => remOld())) === '["Pai"]', await B.no(c, () => remOld()));
  }
};
T.corre(cenas, async () => { const b = await T.chromium.launch(); B = new L.Banco(b); const fs = require('fs'), os = require('os'), path = require('path'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't110-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true })); require('child_process').execSync(`git archive b53f328 web | tar -x -C "${tmp}"`, { cwd: T.RAIZ }); B.S[108] = await T.site(path.join(tmp, 'web')); B.S[110] = await T.site(T.APP); return { b }; });
