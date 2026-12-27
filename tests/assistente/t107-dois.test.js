'use strict';
/* T-107n10, T-107n13 · Dois telemóveis da mesma família, um na 107 e o outro na 104, 105, 106 (as verdadeiras) ou 107, com e sem internet, a mexer no
   mesmo cronómetro. Pedido, pontos 9, 10, 12 e 13; formato em docs/107-CONTRATO.md, secção 2. Os minutos esperados são contados aqui.
   Uso: node tests/assistente/t107-dois.test.js [cena,cena]   V=104 (só com essa versão; por omissão, todas)   APP=<pasta>  VER=1
   A cena «controlo» usa só a versão antiga nos dois lados: passa sem nada da 107, e prova que a família imitada funciona. */
const L = require('./t107/lib.js'), { ok, MIN, J, get, texto } = L, VS = (process.env.V || '104,105,106,107').split(',').map(Number);
let B, t0; const as = min => { B.V = t0 + min * MIN; }, nova = 107;

// os gestos, em cada versão: na 107 pelas funções do contrato, nas antigas pelos botões que lá existem
const feito = (r, q) => { if (!r || !r.ok) throw new Error(`${q} foi recusado: ${J(r)}`); return r.r.id; };
const comeca = async (p, k, side) => p.v >= nova ? feito(await B.no(p, ([k, side]) => tmStart(k, side ? { side } : {}), [k, side]), 'começar ' + k) : B.no(p, ([k, side]) => { k === 'breast' ? A.breast({ v: side }) : A.q({ v: k }); return running(k === 'breast' ? 'feed' : k).id; }, [k, side]);
const troca = async (p, id) => p.v >= nova ? feito(await B.no(p, id => tmSwitch(id), id), 'trocar') : B.no(p, id => { if (running('feed').id !== id) throw new Error('outro cronómetro'); A.switch(); }, id);
const para = async (p, id, o = {}) => p.v >= nova ? feito(await B.no(p, ([id, o]) => tmStop(id, o), [id, o]), 'terminar') : B.no(p, id => { const r = recs.get(id), k = r.k; if (running(k).id !== id) throw new Error('outro cronómetro'); k === 'feed' ? A.stopfeed() : A.q({ v: k }); if (document.body.classList.contains('open')) closeSheet(); }, id);
const so107 = (p, f, a, q) => B.no(p, f, a).then(r => feito(r, q));
const pausa = (p, id) => so107(p, id => tmPause(id), id, 'pausa'), segue = (p, id) => so107(p, id => tmResume(id), id, 'continuar'), puxa = (p, a) => so107(p, a => tmShift(...a), a, 'acertar o início');
const NOME = { breast: /A mamar|Peito/, sleep: /A dormir/, tummy: /bruços/i };
// este telemóvel vê o cronómetro a contar, com a hora de início certa e no ecrã Hoje?
async function ve(m, p, k, id, ini) {
  const r = p.v >= nova ? await B.no(p, ([k, id]) => { const run = tmRun(k), t = run && tmView(run.id); /* (tmRun dá o registo; as contas são de tmView) */ return t && { id: t.id, ini: t.start, ms: t.ms, l: tmList().filter(x => x.id === id).length }; }, [k, id]) : await B.no(p, ([k, id]) => { const t = running(k === 'breast' ? 'feed' : k); return t && { id: t.id, ini: t.ts, ms: Date.now() - t.ts, l: 1 }; }, [k, id]);
  const tx = await B.hoje(p); ok(m, r && r.id === id && r.ini === ini && r.l === 1 && NOME[k].test(tx), { r, ini, tx: tx.slice(0, 300) });
}
const par = v => [[nova, v], [v, nova]], sentido = (a, b) => `${a.v} e ${b.v}`;
const familia = async (vs, sk) => { const sv = B.servidor(), F = await B.familia(sv, vs, sk); t0 = B.V = Math.ceil(B.V / MIN) * MIN + 10 * MIN; return { sv, a: F[0], b: F[1], F }; };
const fecha = async F => { for (const p of F) await p.context().close(); };
// um registo nunca fica a meio: ou a contar (troços, sem fim) ou terminado (fim depois do início, minutos, sem troços)
const inteiro = r => !!r && !r.x && (r.k === 'feed' ? (r.segs ? !r.end && r.segs.every((g, i) => i === r.segs.length - 1 || g.b >= g.a) : r.end > r.ts && (r.lm || 0) + (r.rm || 0) > 0) : !r.end || r.end > r.ts);
const total = r => Math.round(((r.lm || 0) + (r.rm || 0)) * 10) / 10;

const cenas = {
  async controlo() {
    const { sv, a, b, F } = await familia([104, 105]); const id = await comeca(a, 'breast', 'L'); as(4); await B.sync(a); await B.sync(b); await ve('controlo: a 105 vê o peito que a 104 começou', b, 'breast', id, t0);
    as(5); await troca(b, id); await B.sync(b); await B.sync(a); as(8); await para(a, id); const M = await B.certo('controlo', sv, F), r = M.find(x => x.id === id); ok('controlo: 5 min à esquerda e 3 à direita', r.lm === 5 && r.rm === 3 && r.end === t0 + 8 * MIN, r); await fecha(F);
  },
  // um começa e o outro vê, troca de lado e termina
  async passa() {
    for (const v of VS) for (const vs of par(v)) {
      const { sv, a, b, F } = await familia(vs), m = `T-107n10 ${sentido(a, b)}`;
      const id = await comeca(a, 'breast', 'L'); as(4); await B.sync(a); await B.sync(b); await ve(`${m}: o peito começado num aparece no outro`, b, 'breast', id, t0);
      as(5); await troca(b, id); await B.sync(b); await B.sync(a); as(8); await troca(a, id); await B.sync(a); await B.sync(b); as(10); await para(b, id); const M = await B.certo(`${m}, peito`, sv, F), r = M.find(x => x.id === id);
      ok(`${m}: trocado nos dois e terminado no outro, 7 min à esquerda e 3 à direita`, r && !r.x && r.lm === 7 && r.rm === 3 && r.ts === t0 && r.end === t0 + 10 * MIN && !r.segs && !('tm' in r), r);
      for (const k of ['sleep', 'tummy']) { t0 = B.V = Math.ceil(B.V / MIN) * MIN + 5 * MIN; const i = await comeca(a, k); as(3); await B.sync(a); await B.sync(b); await ve(`${m}: ${k} começado num aparece no outro`, b, k, i, t0); as(9); await para(b, i); await B.assenta(sv, F); const x = await get(a, i); ok(`${m}: ${k} terminado no outro telemóvel, 9 min certos`, x && !x.x && x.ts === t0 && x.end === t0 + 9 * MIN, x); }
      await fecha(F); if (v === nova) break;
    }
  },
  // T-107n13: a pausa feita na 107 não conta, também quando é o telemóvel antigo a terminar
  async pausa() {
    for (const v of VS) {
      const { sv, a, b, F } = await familia([nova, v]), m = `T-107n13 ${sentido(a, b)}`, min = p => B.no(p, () => dayStats(day0(Date.now())).tummy / 6e4), t = await min(a);
      let i = await comeca(a, 'tummy'); as(4); await pausa(a, i); await B.sync(a); await B.sync(b); as(6); await segue(a, i); await B.sync(a); await B.sync(b); as(10); await para(b, i); await B.sync(b); await B.sync(a); let r = await get(a, i);
      ok(`${m}: bruços de 10 min com 2 de pausa, terminado no outro: 8 min`, r.end === t0 + 10 * MIN && await min(a) - t === 8, [r, await min(a) - t]);
      t0 = B.V = t0 + 15 * MIN; i = await comeca(a, 'tummy'); as(4); await pausa(a, i); await B.sync(a); await B.sync(b); as(10); await para(b, i); await B.sync(b); await B.sync(a); ok(`${m}: bruços terminado no outro ainda em pausa: 4 min`, await min(a) - t === 12, [await get(a, i), await min(a) - t]);
      t0 = B.V = t0 + 15 * MIN; i = await comeca(a, 'breast', 'L'); as(5); await pausa(a, i); await B.sync(a); await B.sync(b); as(10); await para(b, i); r = await get(b, i); ok(`${m}: peito em pausa aos 5 min, terminado no outro aos 10: 5 min`, r.lm === 5 && !r.rm, r); await B.assenta(sv, F);
      t0 = B.V = t0 + 15 * MIN; i = await comeca(a, 'breast', 'L'); as(5); await pausa(a, i); await B.sync(a); await B.sync(b); as(7); await segue(a, i); await B.sync(a); await B.sync(b); as(10); await para(b, i); r = await get(b, i); ok(`${m}: peito com 2 min de pausa a meio, terminado no outro: 8 min`, r.lm === 8 && !r.rm, r);
      await B.certo(m, sv, F); await fecha(F);
    }
  },
  // o mesmo, com o telemóvel antigo a trocar de lado durante a pausa (a 104, a 105 e a 106 reescrevem o fim do troço ao trocar)
  async pausaTroca() {
    for (const v of VS) {
      const { sv, a, b, F } = await familia([nova, v]), m = `T-107n13 ${sentido(a, b)}`, i = await comeca(a, 'breast', 'L'); as(5); await pausa(a, i); await B.sync(a); await B.sync(b); as(9); await troca(b, i); await B.sync(b); await B.sync(a); as(12); await para(a, i); const r = (await B.certo(m + ', trocar em pausa', sv, F)).find(x => x.id === i);
      ok(`${m}: pausa aos 5 min, o outro troca de lado aos 9, fim aos 12: 5 à esquerda e 3 à direita, sem os 4 de pausa`, r.lm === 5 && r.rm === 3, r); await fecha(F);
    }
  },
  // T-107n10: os dois começam sem internet, e chegam por qualquer ordem
  async semRede() {
    for (const v of VS) {
      const { sv, a, b, F } = await familia([nova, v]), m = `T-107n10 ${sentido(a, b)}, os dois começam sem internet`;
      for (const [k, ord, d] of [['breast', [0, 1], 2], ['sleep', [1, 0], 2], ['tummy', [0, 1], 0], ...(v === nova ? [['pump', [1, 0], 2], ['bottle', [0, 1], 2], ['?', [1, 0], 2]] : [])]) {
        t0 = B.V = Math.ceil(B.V / MIN) * MIN + 5 * MIN; const i = await comeca(a, k, 'L'), a0 = await get(a, i); as(d); const j = await comeca(b, k, 'R'), b0 = await get(b, j); as(6); for (const x of ord) await B.sync(F[x]); await B.assenta(sv, F);
        for (const p of F) { const x = await get(p, i), y = await get(p, j); ok(`${m} (${k}): no ${p.nome} estão os dois, a contar, cada um como começou`, x && y && !x.x && !y.x && !x.end && !y.end && L.dif([a0, b0], [x, y], ['u', 'vt']).nada, L.dif([a0, b0], [x, y].filter(Boolean), ['u', 'vt'])); }
        for (const p of F.filter(p => p.v >= nova)) { const D = await B.no(p, () => tmDupes().map(x => JSON.stringify(x))); ok(`${m} (${k}): a 107 (${p.nome}) diz que há dois`, D.length === 1 && D[0].includes(i) && D[0].includes(j), D); }
        as(10); await para(a, i, k === 'bottle' ? { ml: 60 } : {}).catch(async e => { if (k !== '?') throw e; await B.no(a, id => tmCancel(id), i); }); await B.assenta(sv, F); const y = await get(b, j); ok(`${m} (${k}): terminar um na 107 não mexe no outro`, L.dif([b0], [y], ['u', 'vt']).nada, y);
        const D = await B.no(a, () => tmDupes().length); ok(`${m} (${k}): e já não há dois`, D === 0, D); await B.no(b, id => put({ ...recs.get(id), x: 1 }, true), j); await B.assenta(sv, F);
      }
      await B.certo(m, sv, F); await fecha(F);
    }
  },
  // um termina enquanto o outro troca, faz pausa, acerta o início ou cancela, os dois sem internet
  async aoMesmoTempo() {
    for (const v of VS) for (const vs of par(v)) {
      const { sv, a, b, F } = await familia(vs), m = `T-107n10 ${sentido(a, b)}, sem internet`;
      for (const [q, tT, tF, ord] of [['troca aos 6, termina aos 8', 6, 8, [0, 1]], ['troca aos 6, termina aos 8, chega primeiro o fim', 6, 8, [1, 0]], ['termina aos 6, troca aos 8', 8, 6, [0, 1]], ['termina aos 6, troca aos 8, chega primeiro o fim', 8, 6, [1, 0]]]) {
        t0 = B.V = Math.ceil(B.V / MIN) * MIN + 5 * MIN; const i = await comeca(a, 'breast', 'L'); as(1); await B.sync(a); await B.sync(b);
        const g = [[tT, () => troca(a, i)], [tF, () => para(b, i)]].sort((x, y) => x[0] - y[0]); for (const [t, f] of g) { as(t); await f(); } as(9); for (const x of ord) await B.sync(F[x]); await B.assenta(sv, F);
        const r = await get(a, i), s = await get(b, i); ok(`${m}: ${q}: o registo está lá, inteiro e igual nos dois`, inteiro(r) && r.ts === t0 && J(r) === J(s), [r, s]); if (tF > tT) ok(`${m}: ${q}: quem terminou por último fica terminado, com os 8 min`, r && r.end === t0 + 8 * MIN && total(r) === 8, r);
        if (r && !r.end) { as(12); const p = a.v >= nova ? a : b; await para(p, i); const e = await get(p, i); ok(`${m}: ${q}: e termina-se com o tempo certo`, total(e) === 12 && e.end === t0 + 12 * MIN, e); await B.assenta(sv, F); }
      }
      const N = a.v >= nova ? a : b, O = N === a ? b : a; // N: a 107; O: o outro
      for (const ord of [[N, O], [O, N]]) {
        const q = `chega primeiro o ${ord[0].v}`; t0 = B.V = Math.ceil(B.V / MIN) * MIN + 5 * MIN; let i = await comeca(O, 'breast', 'R'); as(1); await B.sync(O); await B.sync(N); as(5); await pausa(N, i); as(8); await para(O, i); for (const p of ord) await B.sync(p); await B.assenta(sv, F); let r = await get(N, i); ok(`${m}: pausa na 107 aos 5, fim no outro aos 8 (${q}): terminado e inteiro`, inteiro(r) && r.end > 0 && (total(r) === 8 || total(r) === 5), r);
        t0 = B.V = t0 + 15 * MIN; i = await comeca(O, 'sleep'); as(1); await B.sync(O); await B.sync(N); as(6); await puxa(N, [i, -5]).then(() => 0); as(8); await para(O, i); for (const p of ord) await B.sync(p); await B.assenta(sv, F); r = await get(N, i); ok(`${m}: «foi 5 min antes» na 107 e «acordou» no outro (${q}): ficam as duas mudanças`, r && !r.x && r.ts === t0 - 5 * MIN && r.end === t0 + 8 * MIN, [r, t0]);
        t0 = B.V = t0 + 25 * MIN; i = await comeca(O, 'breast', 'L'); as(1); await B.sync(O); await B.sync(N); as(6); await B.no(N, id => tmCancel(id), i); as(8); await para(O, i); for (const p of ord) await B.sync(p); await B.assenta(sv, F); r = await get(N, i); ok(`${m}: cancelado na 107 aos 6 e terminado depois no outro (${q}): não se perde`, inteiro(r) && total(r) === 8, r);
      }
      await B.certo(m, sv, F); await fecha(F); if (v === nova) break;
    }
  },
  // T-107n13: tirar leite, biberão e por identificar vistos por uma versão antiga, que mostra tudo, regista e até corrige um deles
  async novos() {
    for (const v of VS) {
      const { sv, a, b, F } = await familia([nova, v]), m = `T-107n13 ${sentido(a, b)}`, pu = await comeca(a, 'pump', 'L'), bo = await comeca(a, 'bottle'), id = await comeca(a, '?'); as(5); await troca(a, pu); await pausa(a, bo); as(6); await B.sync(a); await B.sync(b);
      const antes = [await get(a, pu), await get(a, bo), await get(a, id)], est = await B.no(b, () => { const o = []; for (const f of [() => { tab = 'home'; render(true); }, () => { tab = 'hist'; hsub = 'day'; render(true); }, () => { hsub = 'week'; render(true); }, () => { tab = 'health'; render(true); }, () => A.summary({ v: 'day' }), () => closeSheet(), () => buildReport(), () => csv(), () => { tab = 'home'; render(true); tick(); }]) try { f(); } catch (e) { o.push(e.message); } return o; });
      ok(`${m}: o outro abre todos os ecrãs com os três cronómetros novos lá dentro`, !est.length && !b.errs.length, [est, b.errs]); const tx = await texto(b); ok(`${m}: sem «undefined», «NaN» nem tempos negativos no ecrã`, !/undefined|NaN|null|-\d+(m|h|:)/.test(tx), tx.slice(0, 500));
      const outra = await B.no(b, () => put(ev('nappy', { w: true, d: false }), true).id); await B.reabre(b); await B.sync(b); await B.sync(a); ok(`${m}: o outro abre, regista e fecha, e não muda nada nos cronómetros`, L.dif(antes, [await get(a, pu), await get(a, bo), await get(a, id)]).nada && L.dif(antes, [await get(b, pu), await get(b, bo), await get(b, id)]).nada && !!await get(a, outra), L.dif(antes, [await get(b, pu), await get(b, bo), await get(b, id)]));
      // o outro abre o registo de tirar leite para lhe pôr uma nota
      as(8); const ed = await B.no(b, id => { A.edit({ id }); const e = document.querySelector('#sheet [name=note]'); if (!e) return 'sem campo de nota'; e.value = 'com a bomba nova'; e.dispatchEvent(new Event('input', { bubbles: true })); A.save(); return document.querySelector('#err') ? document.querySelector('#err').textContent : ''; }, pu); await B.sync(b); await B.sync(a); let r = await get(a, pu);
      if (!ed) ok(`${m}: uma nota posta no outro telemóvel não para nem estraga o tirar leite`, r.note === 'com a bomba nova' && r.tm === 1 && !r.end && r.ts === t0 && J(r.segs) === J(antes[0].segs) && await B.no(a, id => (tmView(id) || {}).ms, pu) === 8 * MIN, r); else { ok(`${m}: o outro não deixa corrigir (${ed}), e nada muda`, J(r.segs) === J(antes[0].segs), r); await B.no(b, () => closeSheet()); }
      as(9); await segue(a, bo); as(12); await para(a, pu, { ml: 60 }); await para(a, bo, { ml: 90 }); await so107(a, id => tmIdentify(id, 'breast', { side: 'L' }), id, 'identificar'); const M = await B.certo(m + ', cronómetros novos', sv, F); r = M.find(x => x.id === pu);
      ok(`${m}: tirar leite, 5 min à esquerda e 7 à direita, 60 ml`, r.lm === 5 && r.rm === 7 && r.dur === 12 && r.ml === 60 && r.end === t0 + 12 * MIN && !r.segs && !r.tm, r); r = M.find(x => x.id === bo); ok(`${m}: biberão, 90 ml, com a pausa guardada`, r.ml === 90 && r.end === t0 + 12 * MIN && r.ts === t0 && !r.tm && J(r.pz) === J([{ a: t0 + 5 * MIN, b: t0 + 9 * MIN }]), r);
      const nv = M.filter(x => x.k === 'feed' && x.segs && !x.x); ok(`${m}: o que estava por identificar é peito desde a mesma hora, e a nota saiu`, nv.length === 1 && nv[0].ts === t0 && M.find(x => x.id === id).x === 1, [nv, M.find(x => x.id === id)]); await ve(`${m}: e o outro telemóvel vê-o a contar`, b, 'breast', (nv[0] || {}).id, t0);
      await B.no(b, () => { tab = 'hist'; hsub = 'day'; viewDay = day0(Date.now()); render(true); }); const dia = await texto(b); ok(`${m}: no Diário do outro estão os 60 ml e os 90 ml`, /60 ml/.test(dia) && /90 ml/.test(dia), dia.slice(0, 700)); await fecha(F);
    }
  },
  // T-107n12: o relógio do outro telemóvel está 3 min atrasado ou adiantado
  async relogios() {
    for (const v of VS) for (const [vs, sk] of [[[nova, v], [0, -3 * MIN]], [[v, nova], [0, -3 * MIN]], [[nova, v], [0, 3 * MIN]]]) {
      const { sv, a, b, F } = await familia(vs, sk), m = `T-107n12 ${sentido(a, b)}, o segundo ${sk[1] < 0 ? 'atrasado' : 'adiantado'} 3 min`, i = await comeca(a, 'sleep'); as(1); await B.sync(a); await B.sync(b);
      const ms = b.v >= nova ? await B.no(b, id => tmView(id).ms, i) : 0, r0 = await get(b, i); const s = b.v >= nova ? await B.no(b, id => tmStop(id), i) : await para(b, i).then(() => ({ ok: true })); await B.assenta(sv, F); const N = a.v >= nova ? a : b, r = await get(N, i);
      ok(`${m}: o tempo nunca é negativo`, ms >= 0 && await B.no(N, () => dayStats(day0(Date.now())).sleep >= 0 && list('sleep').every(r => !/-\d/.test(describe(r).join(' ')))), { ms, r });
      if (b.v >= nova) ok(`${m}: terminar ou grava um fim depois do início, ou recusa e deixa a contar como estava`, s.ok ? r.end >= r.ts : s.why === 'when' && !r.end && r.ts === r0.ts, { s, r }); ok(`${m}: a hora de início não muda`, r.ts === t0 && !r.x, r); await B.certo(m, sv, F); await fecha(F); if (v === nova) break;
    }
  },
  // respostas e pedidos perdidos pelo caminho
  async redeFraca() {
    for (const v of VS) for (const vs of par(v)) {
      const { sv, a, b, F } = await familia(vs), m = `T-107n10 ${sentido(a, b)}, rede a falhar`; let c = 0; sv.down = () => [null, 'resposta', 'pedido', null, 'resposta'][c++ % 5]; const s = async p => { for (let k = 0; k < 4; k++) await B.sync(p); };
      const i = await comeca(a, 'breast', 'L'); as(2); await s(a); await s(b); as(5); await troca(b, i); await s(b); await s(a); as(8); await troca(a, i); await s(a); await s(b); as(10); await para(b, i); await s(b); sv.down = null; const r = (await B.certo(m, sv, F)).find(x => x.id === i); ok(`${m}: 7 min à esquerda e 3 à direita, uma só vez`, r && r.lm === 7 && r.rm === 3 && r.end === t0 + 10 * MIN, r); await fecha(F); if (v === nova) break;
    }
  },
  // só entre duas 107: identificar nos dois telemóveis sem internet, cada um como o seu tipo
  async identificam() {
    if (!VS.includes(nova)) return L.info('identificam: só entre duas 107'); const { sv, a, b, F } = await familia([nova, nova]), m = 'T-107n10 107 e 107'; const i = await comeca(a, '?'); as(2); await B.sync(a); await B.sync(b);
    as(3); const x = await so107(a, id => tmIdentify(id, 'tummy'), i, 'identificar'); as(4); const y = await so107(b, id => tmIdentify(id, 'sleep'), i, 'identificar'); const M = await B.certo(m + ', identificado nos dois', sv, F), X = M.find(r => r.id === x), Y = M.find(r => r.id === y); ok(`${m}: identificado sem internet como bruços num e sono no outro: estão os dois, desde a mesma hora`, X && Y && !X.x && !Y.x && X.k === 'tummy' && Y.k === 'sleep' && X.ts === t0 && Y.ts === t0 && M.find(r => r.id === i).x === 1, [X, Y]); await fecha(F);
  }
};
L.corre(cenas, async () => ({ b: (B = new L.Banco(await L.chromium.launch())).b }));
