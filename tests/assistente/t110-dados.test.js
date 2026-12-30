'use strict';
/* 110 · Os lembretes novos são registos próprios (k: 'rem') e não se perdem com versões antigas na família. Contra a 104, 105, 106, 107 e 108 verdadeiras.
   Cenas, uma por versão: junta108 (os dois na família, sem rede, e o antigo a mexer), atualiza108 (o telemóvel antigo passa para a 110),
   meio108 (a releitura única falha a meio, uma e duas vezes, e com a app fechada pelo meio), recua108 (110, volta à antiga e outra vez a 110),
   copia108 (cópia de segurança guardada na 110, reposta na antiga e de volta à 110). Só dados inventados.
   Uso: node tests/assistente/t110-dados.test.js [junta108,atualiza108,…]   APP=<pasta da 110>  VER=1 */
const T = require('./t107/lib.js'), L = require('./t108/lib.js'), fs = require('fs'), os = require('os'), path = require('path'), { execSync } = require('child_process'), { ok, MIN, J } = T;
const VS = [104, 105, 106, 107, 108]; let B;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't110-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true })); execSync(`git archive b53f328 web | tar -x -C "${tmp}"`, { cwd: T.RAIZ }); const V108 = path.join(tmp, 'web');

const vivos = p => p.evaluate(() => [...recs.values()].filter(r => r.k === 'rem' && !r.x).map(r => [r.id, r.name, r.dose, r.type, r.ev || (r.hs || []).join('+')].join(' ')).sort().join(' | '));
const UM = { name: 'Paracetamol', dose: '2,5 ml', type: 'cada', ev: 360 }, DOIS = { name: 'Vitamina D', dose: '3 gotas', type: 'horas', hs: ['08:00', '20:00'] }, TRES = { name: 'Ferro', type: 'horas', hs: ['10:00'] };
const S1 = 'r-um Paracetamol 2,5 ml cada 360', S2 = 'r-dois Vitamina D 3 gotas horas 08:00+20:00';
const poe = (p, id, o) => B.no(p, ([id, o]) => { put({ ...(recs.get(id) || {}), id, k: 'rem', ...o }, true); }, [id, o]), apaga = (p, id) => B.no(p, id => { put({ ...recs.get(id), x: 1 }, true); }, id), def = (p, o) => B.no(p, o => { setS(o, true); }, o);
const fraldas = (p, n, tag) => B.no(p, ([n, tag]) => { for (let i = 0; i < n; i++) { const r = { id: newId() + tag + i, k: 'nappy', w: 1, ts: Date.now() - i * 6e4, u: Date.now(), by: 'Mãe' }; recs.set(r.id, r); touch(bucketOf(r)); } cache = {}; for (const b of new Set([...recs.values()].map(bucketOf))) persist(b); }, [n, tag]);
const zangado = p => p.evaluate(() => ({ erro: syncSt.err, svBad: LS.get('svBad', null), aviso: (/atualiza a app|não se (?:leu|leram|conseg)|não conseguiu ler|ilegí|estragad/i.exec(document.body.innerText) || [''])[0], maus: typeof joinSeen !== 'undefined' && joinSeen ? [...joinSeen.bad] : [] })), calmo = z => !z.erro && !z.svBad && !z.aviso && !z.maus.length;
const guarda = p => p.evaluate(() => JSON.stringify(localStorage));
// o mesmo telemóvel com outra versão da app: tudo o que estava guardado, aberto por ela
async function passaPara(p, v, sv = p.sv) { const d = await guarda(p), q = await B.tel(sv, v, p.skew); await q.evaluate(d => { localStorage.clear(); for (const [k, x] of Object.entries(JSON.parse(d))) localStorage.setItem(k, x); }, d); await B.reabre(q); return q; }
const releituras = async (p, f) => { await p.evaluate(() => { window.__desde = []; const o = cloudRpc; if (!window.__rpc) { window.__rpc = 1; cloudRpc = (fn, a) => { if (fn === 'rec_pull') window.__desde.push(a.p_since); return o(fn, a); }; } }); await f(); return p.evaluate(() => window.__desde.filter(x => x === 0).length); };

const cenas = {};
for (const v of VS) {
  cenas['junta' + v] = async () => {
    const m = `na família com a ${v}`, sv = B.servidor(), [a, b] = await B.familia(sv, [110, v]); await poe(a, 'r-um', { ...UM, ev: 480 }); await B.assenta(sv, [a, b]); await B.reabre(b);
    B.passa(MIN); await poe(a, 'r-dois', DOIS); await poe(a, 'r-um', UM); await poe(a, 'r-tres', TRES); B.passa(MIN); await def(b, { gapH: 5, meds: [] }); await B.no(b, () => { put({ id: newId() + 'z', k: 'feed', m: 'bottle', ml: 77, ts: Date.now() }, true); }); await B.sync(b); await B.sync(a); await B.assenta(sv, [a, b]);
    ok(`${m}: os dois mexem sem rede e os lembretes ficam, com o que mudou`, (await vivos(a)) === [S1, S2, 'r-tres Ferro  horas 10:00'].sort().join(' | '), await vivos(a)); ok(`${m}: e o que a ${v} mudou também`, await a.evaluate(() => S().gapH === 5 && [...recs.values()].some(r => r.ml === 77)));
    const z = await zangado(b); ok(`${m}: a ${v} não se queixa de nada`, calmo(z) && !b.errs.length, [z, b.errs]);
    await apaga(a, 'r-tres'); await B.no(b, () => { LS.set('csince', 0); }); await B.sync(b); await B.no(b, () => { bkMerge(JSON.parse(JSON.stringify([...recs.values()]))); }); await B.assenta(sv, [a, b]); ok(`${m}: depois de a ${v} ler tudo de novo e repor uma cópia dela, os lembretes estão iguais e o apagado não volta`, (await vivos(a)) === [S1, S2].sort().join(' | '), await vivos(a));
    await B.certo(m, sv, [a], ['settings']); ok(`${m}: sem erros`, !a.errs.length, a.errs);
  };
  cenas['atualiza' + v] = async () => {
    const m = `da ${v} para a 110`, sv = B.servidor(), [a, b] = await B.familia(sv, [110, v]); await poe(a, 'r-um', UM); await poe(a, 'r-dois', DOIS); await poe(a, 'r-tres', TRES); await B.assenta(sv, [a, b]); await apaga(a, 'r-tres'); await fraldas(a, 260, 'q'); await B.assenta(sv, [a, b]);
    const n = await passaPara(b, 110); ok(`${m}: antes da primeira sincronização ainda não os tem`, (await vivos(n)) === '', await vivos(n)); const l1 = await releituras(n, () => B.sync(n)); ok(`${m}: a primeira sincronização traz os lembretes, e o apagado não volta`, (await vivos(n)) === [S1, S2].sort().join(' | '), await vivos(n));
    const l2 = await releituras(n, async () => { await B.sync(n); await poe(a, 'r-um', { dose: '3 ml' }); await B.sync(a); await B.sync(n); }); await B.reabre(n); const l3 = await releituras(n, () => B.sync(n)); ok(`${m}: lê tudo uma só vez`, l1 === 1 && l2 === 0 && l3 === 0, [l1, l2, l3]); await poe(a, 'r-um', UM); await B.assenta(sv, [a, n]);
    ok(`${m}: depois de fechar e abrir continuam lá`, (await vivos(n)) === [S1, S2].sort().join(' | '), await vivos(n)); await B.certo(m, sv, [a, n]);
  };
  cenas['meio' + v] = async () => {
    const m = `a releitura falha a meio, vindo da ${v}`, sv = B.servidor(), [a, b] = await B.familia(sv, [110, v]); await poe(a, 'r-um', UM); await poe(a, 'r-tres', TRES); await B.sync(a); await fraldas(a, 620, 'q'); await B.sync(a); await poe(a, 'r-dois', DOIS); await apaga(a, 'r-tres'); await B.sync(a); await B.assenta(sv, [a, b]);
    // um registo apagado no telemóvel antigo, ainda por enviar: a releitura não o pode trazer de volta
    const alvo = await b.evaluate(() => list('feed')[0].id); B.passa(MIN); await B.no(b, id => { put({ ...recs.get(id), x: 1 }, true); }, alvo);
    let n = await passaPara(b, 110), k = 0; sv.down = (fn, p) => fn === 'rec_pull' && p === n && ++k >= 2 ? 'pedido' : null; await B.sync(n); const e1 = await n.evaluate(() => syncSt.err); const v1 = await vivos(n);
    ok(`${m}: a primeira tentativa para a meio, diz que falhou e guarda o que já leu`, !!e1 && k >= 2 && /r-um/.test(v1) && !/r-dois/.test(v1), [e1, k, v1]); ok(`${m}: o que se apagou continua apagado`, await n.evaluate(id => !!recs.get(id).x, alvo));
    await B.reabre(n); k = 0; sv.down = (fn, p) => fn === 'rec_pull' && p === n && ++k >= 2 ? 'pedido' : null; await B.sync(n); ok(`${m}: fechar a app e falhar outra vez não a dá por feita`, !/r-dois/.test(await vivos(n)), await vivos(n));
    sv.down = null; await B.reabre(n); const l1 = await releituras(n, () => B.sync(n)); ok(`${m}: à terceira lê tudo, com os dois lembretes e sem o apagado`, l1 === 1 && (await vivos(n)) === [S1, S2].sort().join(' | '), [l1, await vivos(n)]);
    const l2 = await releituras(n, () => B.sync(n)); ok(`${m}: e não volta a ler tudo`, l2 === 0, l2); await B.assenta(sv, [a, n]); ok(`${m}: o registo apagado sem rede fica apagado nos dois`, await n.evaluate(id => !!recs.get(id).x, alvo) && await a.evaluate(id => !!recs.get(id).x, alvo)); await B.certo(m, sv, [a, n], [alvo]);
  };
  cenas['recua' + v] = async () => {
    const m = `110, ${v} e 110 outra vez`, sv = B.servidor(), [a, c] = await B.familia(sv, [110, 110]); await poe(a, 'r-um', UM); await poe(a, 'r-tres', TRES); await B.assenta(sv, [a, c]);
    const o = await passaPara(a, v); let z = await zangado(o); ok(`${m}: a ${v} abre sem aviso de registos por ler`, calmo(z) && !o.errs.length, [z, o.errs]);
    await def(o, { gapH: 6 }); await B.no(o, () => { put({ id: newId() + 'y', k: 'nappy', w: 1, ts: Date.now() }, true); }); B.passa(MIN); await poe(c, 'r-dois', DOIS); await apaga(c, 'r-tres'); await B.sync(c); await B.sync(o); await B.reabre(o); await B.sync(o); z = await zangado(o); ok(`${m}: nem depois de sincronizar e reabrir`, calmo(z), z);
    const n = await passaPara(o, 110); ok(`${m}: o que estava no telemóvel volta logo, sem rede`, /r-um/.test(await vivos(n)), await vivos(n)); await B.sync(n); ok(`${m}: e o que se fez entretanto no outro chega na primeira sincronização`, (await vivos(n)) === [S1, S2].sort().join(' | '), await vivos(n)); await B.assenta(sv, [c, n]); ok(`${m}: o que a ${v} mudou fica`, await n.evaluate(() => S().gapH === 6)); await B.certo(m, sv, [c, n], ['settings']);
  };
  cenas['copia' + v] = async () => {
    const m = `cópia da 110 reposta na ${v}`, a = await B.tel(null, 110); await B.no(a, () => { setS({ name: 'Bebé', dob: '2026-10-05', meds: [{ id: 'vitd', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }] }, true); for (let i = 0; i < 5; i++) put({ id: newId() + 'b' + i, k: 'feed', m: 'bottle', ml: 100 + i, ts: Date.now() - i * 36e5 }, true); }); await poe(a, 'r-um', UM); await poe(a, 'r-dois', DOIS); await poe(a, 'r-tres', TRES); B.passa(MIN); await apaga(a, 'r-tres');
    const faz = p => B.no(p, async () => { const salt = crypto.getRandomValues(new Uint8Array(16)), key = await bkDerive('cegonha-azul-9', salt, 1000); return (await bkMake({ key, salt: bkB64(salt), it: 1000 })).text; }), repoe = (p, t) => B.no(p, async t => { bkSheet(); await bkFromText(t); await bkTry(bkParse(t), 'cegonha-azul-9'); const o = document.querySelector('#bk-out').innerText; closeSheet(); return o; }, t);
    const t = await faz(a); B.passa(MIN); const o = await B.tel(null, v), r = await repoe(o, t); ok(`${m}: a ${v} repõe os registos dela sem se queixar`, /repost/.test(r) && await o.evaluate(() => list('feed').length === 5) && calmo(await zangado(o)) && !o.errs.length, [r, o.errs, await zangado(o)]);
    await B.no(o, () => { setS({ gapH: 6 }, true); put({ id: newId() + 'w', k: 'nappy', w: 1, ts: Date.now() }, true); }); await B.reabre(o); const t2 = await faz(o);
    const n = await passaPara(o, 110, null); ok(`${m}, e o telemóvel volta à 110: os lembretes estão lá, e o apagado não`, (await vivos(n)) === [S1, S2].sort().join(' | ') && await n.evaluate(() => S().gapH === 6 && list('nappy').length === 1), await vivos(n));
    ok(`${m}: e ficam logo gravados, antes de se fazer seja o que for`, /r-um/.test(await n.evaluate(() => localStorage.getItem(LS.pre + 'rem') || '')));
    ok(`${m}: não ficam escritos em dois sítios`, await n.evaluate(() => { let s = 0; for (const r of recs.values()) if (r.k === 'settings' && r.rems) s++; return s === 0; })); await apaga(n, 'r-um'); await B.reabre(n); ok(`${m}: apagar depois disso fica apagado`, (await vivos(n)) === S2, await vivos(n));
    await repoe(n, t); await B.reabre(n); ok(`${m}: repor a mesma cópia na 110 não traz de volta o que se apagou depois dela`, (await vivos(n)) === S2, await vivos(n));
    const q = await B.tel(null, 110); await repoe(q, t2); await B.reabre(q); ok(`${m}: uma cópia feita pela ${v} depois disso ainda os traz para outro telemóvel com a 110`, (await vivos(q)) === [S1, S2].sort().join(' | '), await vivos(q));
    const j = await B.no(a, () => { let t = ''; const c = Blob; window.Blob = class extends c { constructor(p, o) { super(p, o); t = p.join(''); } }; URL.createObjectURL = () => 'blob:x'; A.export({ v: 'json' }); window.Blob = c; return t; }).catch(() => ''); if (j) { const w = await B.tel(null, v); await B.no(w, t => { importRecs(JSON.parse(t)); if (document.body.classList.contains('open')) closeSheet(); }, j); const w2 = await passaPara(w, 110, null); ok(`${m}, em JSON sem cifra: os lembretes voltam na 110`, (await vivos(w2)) === [S1, S2].sort().join(' | '), await vivos(w2)); } else ok(`${m}, em JSON sem cifra: o ficheiro faz-se`, false);
  };
}
T.corre(cenas, async () => { const b = await T.chromium.launch(); B = new L.Banco(b); B.S[108] = await T.site(V108); B.S[110] = await T.site(T.APP); return { b }; });
