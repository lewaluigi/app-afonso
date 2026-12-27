'use strict';
/* T-108-34 · Dois telemóveis da mesma família, com e sem internet, com os dados novos da 108. Pedido, pontos 4, 5, 8 a 16, 21, 24 e 34; docs/108-CONTRATO.md, secção 2.
   Cenas do CONTRATO (passam já, sem o código das partes; estão na lista que bloqueia): objetos, sintoma, passagem, redeFraca. Os dados escrevem-se à mão.
   Cenas pelos botões de cada parte («espera»: esperavam pelo código; passam desde que se juntaram as três partes, e bloqueiam): eLimpa, eConfirma, eTurno, eSintoma.
   mesmaAlergia: com uma chave por campo (settings.alg), as duas correções ficam.
   Uso: node tests/assistente/t108-dois.test.js [contrato | espera | cena,cena]   V=104 (só com essa versão; por omissão todas)   APP=<pasta da 108>  VER=1 */
const L = require('./t108/lib.js'), { ok, MIN, H, J, get } = L, VS = (process.env.V || '104,105,106,107,108').split(',').map(Number); let B;
const GRUPO = { contrato: 'objetos,sintoma,passagem,redeFraca,mesmaAlergia', espera: 'eLimpa,eConfirma,eTurno,eSintoma' }; if (GRUPO[process.argv[2]]) process.argv[2] = GRUPO[process.argv[2]];
const familia = async (vs, sk) => { const sv = B.servidor(), F = await B.familia(sv, vs, sk); return { sv, a: F[0], b: F[1], F }; }, fecha = async F => { for (const p of F) await p.context().close(); };
const def = (p, o) => B.no(p, o => setS(o, true), o), poe = (p, o) => B.no(p, o => put({ ...(recs.get(o.id) || {}), ...o }, true).id, o), S = p => get(p, 'settings');
const muda = (p, k, o) => B.no(p, ([k, o]) => { const x = { ...(S()[k] || {}) }; for (const c in o) if (o[c] === null) delete x[c]; else x[c] = o[c]; setS({ [k]: x }, true); }, [k, o]);
const nome = (a, b) => `${a.v} e ${b.v}`, pares = f => (async () => { for (const v of VS) await f(v); })();

const cenas = {
  // os dois mudam chaves diferentes de alg, fo e tur, os dois sem internet, e chegam por qualquer ordem
  objetos: () => pares(async v => {
    for (const ord of [0, 1]) {
      const { sv, a, b, F } = await familia([108, v]), m = `T-108-34 contrato, ${nome(a, b)}, sem internet, ${ord ? 'chega primeiro o segundo' : 'chega primeiro o primeiro'}`; await def(a, L.definicoes()); await B.assenta(sv, F);
      B.passa(MIN); await muda(a, 'alg', L.plana({ a3: { t: 'Ovo', k: 'alergia', c: 'suspeita', d: '2026-12-20' }, a2: null })); await muda(a, 'fo', { come: 'Sopa às 12:00', medos: 'Barulhos' }); await muda(a, 'tur', { t1: { q: 'Mãe', a: '21:00', b: '02:00' } });
      B.passa(MIN); await muda(b, 'alg', L.plana({ a4: { t: 'Refluxo', k: 'doença', c: 'médico', d: '2026-12-21' }, a1: { ...L.ALG.a1, c: 'suspeita' } })); await muda(b, 'fo', { acalma: 'Passear ao colo' }); await muda(b, 'tur', { t2: { q: 'Pai', a: '02:00', b: '09:00' } }); await def(b, { gapH: 3 });
      for (const p of ord ? [b, a] : [a, b]) await B.sync(p); await B.assenta(sv, F);
      for (const p of F) { const s = await S(p); s.alg = L.junta(s.alg); ok(`${m}: na ${p.v} ficam todas as mudanças de alg, fo e tur, e nada volta`, J(Object.keys(s.alg).sort()) === '["a1","a3","a4"]' && s.alg.a1.c === 'suspeita' && s.fo.come === 'Sopa às 12:00' && s.fo.medos === 'Barulhos' && s.fo.acalma === 'Passear ao colo' && s.fo.dorme === L.FO.dorme && s.tur.t1.b === '02:00' && s.tur.t2.b === '09:00' && s.gapH === 3, [s.alg, s.fo, s.tur, s.gapH]); }
      // apagar tudo de um lado e juntar do outro: não ressuscita o que se apagou
      B.passa(MIN); await muda(a, 'alg', L.plana({ a1: null, a3: null, a4: null })); B.passa(MIN); await muda(b, 'alg', L.plana({ a5: { t: 'Morango', k: 'alergia', c: 'suspeita', d: '2026-12-22' } })); for (const p of ord ? [b, a] : [a, b]) await B.sync(p); await B.assenta(sv, F); await B.reabre(a); const s = await S(a); s.alg = L.junta(s.alg); ok(`${m}: apagadas num e uma nova no outro: fica só a nova`, J(Object.keys(s.alg)) === '["a5"]', s.alg);
      await B.certo(m, sv, F, ['settings']); await fecha(F);
    }
  }),
  // «Já passou» num, e editado no outro: ficam as duas; apagado e editado: fica a última
  sintoma: () => pares(async v => {
    for (const ord of [0, 1]) {
      const { sv, a, b, F } = await familia([108, v]), m = `T-108-34 contrato, ${nome(a, b)}, sintoma, ${ord ? 'chega primeiro o segundo' : 'chega primeiro o primeiro'}`, vai = async () => { for (const p of ord ? [b, a] : [a, b]) await B.sync(p); await B.assenta(sv, F); }, t = B.V;
      for (const i of ['s1', 's2', 's3', 's4']) await poe(a, { id: i, k: 'sym', ts: t - 5 * H, sy: ['tosse', 'nariz'], text: 'Tosse, nariz entupido' }); await B.assenta(sv, F); B.passa(MIN);
      await poe(a, { id: 's1', end: t }); await poe(b, { id: 's2', end: t }); B.passa(MIN); await poe(b, { id: 's1', text: 'Tosse seca' }); await poe(a, { id: 's2', sy: ['tosse'], text: 'Tosse' });
      await poe(a, { id: 's3', end: t }); await poe(b, { id: 's3', ts: t - 6 * H }); B.passa(MIN); await poe(a, { id: 's4', x: 1 }); B.passa(MIN); await poe(b, { id: 's4', text: 'Tosse à noite' }); await vai();
      for (const p of F) { const [x, y, z, w] = [await get(p, 's1'), await get(p, 's2'), await get(p, 's3'), await get(p, 's4')];
        ok(`${m}: acabado num e texto mudado no outro: ficam os dois (na ${p.v})`, x.end === t && x.text === 'Tosse seca' && J(x.sy) === '["tosse","nariz"]', x); ok(`${m}: acabado no outro e sintoma tirado aqui (na ${p.v})`, y.end === t && y.text === 'Tosse' && J(y.sy) === '["tosse"]', y);
        ok(`${m}: acabado num e início acertado no outro (na ${p.v})`, z.end === t && z.ts === t - 6 * H, z); ok(`${m}: apagado num e mudado depois no outro: não se perde (na ${p.v})`, !w.x && w.text === 'Tosse à noite', w); }
      await B.certo(m, sv, F); await fecha(F);
    }
  }),
  // a passagem de turno feita sem internet, com registos e um cronómetro a contar; o outro, também sem internet, regista entretanto
  passagem: () => pares(async v => {
    for (const sk of [0, -3 * MIN, 3 * MIN]) {
      const { sv, a, b, F } = await familia([108, v], [0, sk]), m = `T-108-13 contrato, ${nome(a, b)}${sk ? `, relógio do outro ${sk < 0 ? 'atrasado' : 'adiantado'} 3 min` : ''}`, t = B.V;
      await poe(a, { id: 'bib', k: 'feed', m: 'bottle', milk: 'formula', tm: 1, ts: t - 4 * MIN }); await poe(a, { id: 'dose', k: 'med', name: 'Paracetamol', dose: '2,5 ml', ts: t - 110 * MIN }); await poe(a, { id: 'turno', k: 'note', ts: t, tp: 1, pa: 'Mãe', text: 'Está a acabar o biberão' }); B.passa(MIN); await poe(b, { id: 'xixi', k: 'nappy', w: true, ts: B.V + sk });
      B.passa(20 * MIN); await B.sync(b); ok(`${m}: antes de haver internet no primeiro, o outro não vê a passagem`, !await get(b, 'turno')); await B.sync(a); await B.sync(b); const n = await get(b, 'turno'); ok(`${m}: chega inteira, com quem recebe e a hora de quem passou`, n && n.tp === 1 && n.pa === 'Mãe' && n.ts === t && n.text === 'Está a acabar o biberão', n);
      ok(`${m}: chegam também a dose e o cronómetro, ainda a contar`, (await get(b, 'dose')).dose === '2,5 ml' && !(await get(b, 'bib')).end && (await get(b, 'bib')).tm === 1); await B.certo(m, sv, F); await fecha(F);
    }
  }),
  // respostas e pedidos perdidos pelo caminho: nada fica a mais nem a menos
  redeFraca: () => pares(async v => {
    const { sv, a, b, F } = await familia([108, v]), m = `T-108-34 contrato, ${nome(a, b)}, rede a falhar`, agora = B.V; let c = 0; await L.escreve(a, (p, f, x) => B.no(p, f, x), agora); const antes = L.campos(await L.mem(a)); sv.down = () => [null, 'resposta', 'pedido', null, 'resposta'][c++ % 5];
    for (let i = 0; i < 6; i++) { await B.sync(a); B.passa(MIN); await B.sync(b); } sv.down = null; await B.assenta(sv, F); const depois = L.campos(await L.mem(b)); ok(`${m}: chega tudo, com todos os campos`, L.ids.every(i => J(Object.entries(antes[i]).sort()) === J(Object.entries(depois[i] || {}).sort())), depois); await B.certo(m, sv, F, ['settings']); await fecha(F);
  }),
  // ---------- aberto: o contrato de hoje perde uma das duas mudanças ----------
  async mesmaAlergia() {
    const { sv, a, b, F } = await familia([108, 108]); await def(a, L.definicoes()); await B.assenta(sv, F); B.passa(MIN); await muda(a, 'alg', L.plana({ a1: { ...L.ALG.a1, t: 'Proteína do leite de vaca' } })); B.passa(MIN); await muda(b, 'alg', L.plana({ a1: { ...L.ALG.a1, c: 'suspeita' } })); await B.assenta(sv, F); const x = L.junta((await S(a)).alg).a1;
    ok('T-108-24: um corrige o nome de uma alergia e o outro muda «médico» para «suspeita»: ficam as duas', x.t === 'Proteína do leite de vaca' && x.c === 'suspeita', x); await fecha(F);
  },
  // ---------- esperam pelas partes ----------
  // contrato: «clean() tem de limpar cada campo novo: um valor estranho apaga-se, nunca parte o ecrã» (Entrada, Saúde e Família)
  async eLimpa() {
    const { a, F } = await familia([108]), m = 'T-108-34 espera por Entrada, Saúde e Família: clean()', mal = [['texto'], 7, 'x', true, { a: { b: { c: 1 } } }, null, ['a', { b: 1 }], 'y'.repeat(9000)], txt = v => typeof v === 'string' && v.length <= 4000;
    const bom = { sy: v => Array.isArray(v) && v.length > 0 && v.length <= 20 && v.every(x => typeof x === 'string' && x.length <= 30), tp: v => v === 1, pa: v => txt(v) && v.length <= 20, em: v => typeof v === 'number' && isFinite(v), rc: v => L_obj(v) && Object.values(v).every(n => typeof n === 'number' && isFinite(n)), tur: L_obj, fo: v => L_obj(v) && Object.values(v).every(txt), alg: v => L_obj(v) && Object.entries(v).every(([c, x]) => txt(x) && (/_t$/.test(c) || /_k$/.test(c) && ['alergia', 'doença'].includes(x) || /_c$/.test(c) && ['médico', 'suspeita'].includes(x) || /_d$/.test(c) && /^\d{4}-\d\d-\d\d$/.test(x))) };
    function L_obj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
    for (const [k, base, cs] of [['sym', { id: 'l1', k: 'sym', ts: B.V, text: 'Tosse' }, ['sy']], ['note', { id: 'l2', k: 'note', ts: B.V, text: 'nota' }, ['tp', 'pa']], ['q', { id: 'rc-x', k: 'q', x: 1, u: 5 }, ['em', 'rc']], ['settings', { id: 'settings', k: 'settings', u: 5 }, ['tur', 'fo', 'alg']]]) for (const c of cs) { const o = []; for (const v of mal) { const r = await B.no(a, r => clean(r), { ...base, [c]: v }); if (!r) o.push(['o registo perdeu-se', v]); else if (c in r && !bom[c](r[c])) o.push([String(J(v)).slice(0, 40), String(J(r[c])).slice(0, 60)]); } ok(`${m}: ${k}.${c} com valores estranhos limpa-se, e o registo fica`, !o.length, o.slice(0, 5)); }
    const r = await B.no(a, r => clean(r), { id: 'settings', k: 'settings', u: 5, ...L.definicoes() }); ok(`${m}: e os valores do contrato ficam como estão`, J([r.tur, r.fo, r.alg]) === J([L.TUR, L.FO, L.plana(L.ALG)]), [r.tur, r.fo, r.alg]); await fecha(F);
  },
  // confirmação: só o que chegou, à hora do telemóvel de quem enviou, sem pingue-pongue
  async eConfirma() {
    for (const sk of [0, -7 * MIN, 7 * MIN]) {
      const { sv, a, b, F } = await familia([108, 108], [0, sk]), m = `T-108-4 espera por Entrada${sk ? `, relógio do outro ${sk < 0 ? 'atrasado' : 'adiantado'} 7 min` : ''}`, rcs = async p => (await L.mem(p)).filter(r => /^rc-/.test(r.id)); await B.no(b, () => { me = 'Mãe'; LS.set('me', me); }); await B.no(a, () => { me = 'Pai'; LS.set('me', me); });
      const id = await poe(a, { id: 'novo', k: 'nappy', w: true, ts: B.V }), tEnvio = B.V; await B.sync(a); for (let i = 0; i < 4; i++) { B.passa(11 * MIN); await B.sync(b); await B.sync(a); } const R = await rcs(a); ok(`${m}: há uma confirmação por telemóvel, cada um com a sua`, R.length === 2 && R.every(r => r.x === 1 && r.k === 'q' && r.em > 0), R);
      const seu = (await rcs(a)).map(r => Object.values(r.rc || {})).flat(); ok(`${m}: a hora devolvida é do relógio de quem enviou, nunca mais tarde do que agora`, seu.length > 0 && seu.every(t => t > 0) && R.every(r => Object.entries(r.rc || {}).every(([t, h]) => { const o = R.find(x => x.id === 'rc-' + t); return o && h <= o.em; })), R);
      const n0 = sv.seq, t0 = B.V; for (let i = 0; i < 20; i++) { B.passa(MIN); await B.sync(a); await B.sync(b); } const env = sv.seq - n0; ok(`${m}: vinte minutos parados, no máximo dois envios por telemóvel e nenhum pingue-pongue`, env <= 4 && R.length > 0, { envios: env, min: (B.V - t0) / MIN });
      // sem internet: o que se registou agora não está confirmado
      const hTxt = async () => { for (const via of [[/^Mais e definições/, /^Família e partilha/]]) { await B.no(a, () => { if (document.body.classList.contains('open')) closeSheet(); tab = 'home'; render(true); }); for (const x of via) await L.toca(a, x); } return (await L.texto(a)).replace(/\s+/g, ' '); };
      let tx = await hTxt(); ok(`${m}: em Família e partilha lê-se até quando o outro recebeu`, /recebeu tudo até/i.test(tx), tx.slice(0, 500)); B.passa(MIN); await poe(a, { id: 'porenviar', k: 'nappy', d: true, w: false, ts: B.V }); tx = await hTxt(); ok(`${m}: um registo por enviar é dito, com quantos são`, /\b1 registo[^.]*(por enviar|enviad)|(por enviar|falta enviar)[^.]*\b1\b/i.test(tx), tx.slice(0, 500));
      // nunca confirma o que não gravou: sem espaço no outro telemóvel, a hora não avança
      const antes = (await rcs(b)).map(r => J(r.rc)); await B.no(b, () => { const s = Storage.prototype.setItem; window.__s = s; Storage.prototype.setItem = function (k, v) { if (/:b:/.test(k)) throw new DOMException('cheio', 'QuotaExceededError'); return s.call(this, k, v); }; }); B.passa(12 * MIN); await B.sync(a); await B.sync(b); const dep = (await rcs(b)).map(r => J(r.rc)); ok(`${m}: sem espaço para gravar, o outro não confirma`, antes.length > 0 && J(antes) === J(dep), [antes, dep]); void id; void tEnvio; await fecha(F);
    }
  },
  // passar o turno pelo botão, sem internet, com um biberão a contar
  async eTurno() {
    const { sv, a, b, F } = await familia([108, 108]), m = 'T-108-13 espera por Família'; await B.no(a, () => { me = 'Pai'; LS.set('me', me); }); await poe(a, { id: 'bib', k: 'feed', m: 'bottle', milk: 'formula', tm: 1, ts: B.V - 4 * MIN }); await poe(a, { id: 'dose', k: 'med', name: 'Paracetamol', dose: '2,5 ml', ts: B.V - 110 * MIN }); await B.hoje(a);
    await L.procura(a, /^Passar o turno/); await L.toca(a, /^Passar o turno/); const folha = (await L.texto(a)).replace(/\s+/g, ' '); ok(`${m}: a folha tem a refeição, a fralda ou «sem registo», o medicamento com a hora e o biberão a contar`, /Paracetamol/.test(folha) && folha.includes(await a.evaluate(t => hm(t), B.V - 110 * MIN)) && /[Bb]iberão/.test(folha), folha.slice(-900));
    await L.escreveEm(a, /[Nn]ota/, 'Está quase a acabar'); if (await L.acha(a, /^Mãe$/)) await L.toca(a, /^Mãe$/); await L.toca(a, /^(Passar|Passar o turno|Guardar|Confirmar)/); const n = (await L.mem(a)).filter(r => r.k === 'note' && r.tp === 1 && !r.x); ok(`${m}: grava uma passagem para a Mãe, e nada mais`, n.length === 1 && n[0].pa === 'Mãe' && /Está quase a acabar/.test(n[0].text), n); ok(`${m}: o biberão continua a contar`, !(await get(a, 'bib')).end && (await get(a, 'bib')).tm === 1, await get(a, 'bib'));
    await B.sync(b); await B.sync(a); await B.sync(b); await B.reabre(b); const tx = await B.hoje(b); ok(`${m}: a Mãe vê a nota ao abrir a app, uma só vez`, tx.split('Está quase a acabar').length === 2, tx.slice(0, 900)); await B.certo(m, sv, F, ['settings']); await fecha(F);
  },
  // sintomas pelos botões num telemóvel, «Já passou» no outro, ao mesmo tempo que se corrige no primeiro
  async eSintoma() {
    const { sv, a, b, F } = await familia([108, 108]), m = 'T-108-8 espera por Saúde'; await B.hoje(a); await L.procura(a, /Sintoma/); await L.toca(a, /Sintoma/); for (const s of [/^Tosse/, /^Nariz entupido/]) await L.toca(a, s); await L.toca(a, /^Guardar/); const r = (await L.mem(a)).find(r => r.k === 'sym' && !r.x); ok(`${m}: dois sintomas num registo, com os nomes por extenso`, r && Array.isArray(r.sy) && r.sy.length === 2 && /tosse/i.test(r.text) && /nariz entupido/i.test(r.text) && !r.end, r);
    await B.sync(a); await B.sync(b); B.passa(30 * MIN); await B.hoje(b); await L.procura(b, /^Já passou/); await L.toca(b, /^Já passou/); await poe(a, { id: r.id, text: r.text, note: 'mais à noite' }); await B.assenta(sv, F); for (const p of F) { const x = await get(p, r.id); ok(`${m}: acabado num e editado no outro: ficam os dois`, x.end > x.ts && x.note === 'mais à noite' && x.sy.length === 2, x); } await B.certo(m, sv, F); await fecha(F);
  }
};
L.corre(cenas, async () => ({ b: (B = new L.Banco(await L.chromium.launch())).b }));
