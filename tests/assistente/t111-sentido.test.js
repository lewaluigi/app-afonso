'use strict';
/* 111 · O que a frase pede, nas cinco línguas: a ordem é ordem, a pergunta é pergunta, o lembrete é lembrete, e o que se conta do dia nunca é nada disso.
   Uso: node tests/assistente/t111-sentido.test.js */
const { abre, T } = require('../voz/111/ler.js');
const F = {
  pt: {
    order: ['faz-me um resumo da semana para mostrar à pediatra', 'na próxima consulta quero perguntar pelo refluxo'],
    ask: ['está a dormir mais do que na semana passada', 'não te lembras se lhe dei banho ontem', 'a última vez que ele fez cocó foi quando'],
    remind: ['acorda-me daqui a três horas para lhe dar de mamar', 'em meia hora diz-me para ir ver a febre'],
    visit: ['a consulta dos quatro meses é dia 12 às 3 da tarde'],
    told: ['mamou menos do que ontem só dez minutos na esquerda', 'a pediatra pediu o relatório da maternidade', 'parei a meio para mudar a fralda tinha xixi', 'mamou da esquerda dez minutos não sei se ficou satisfeito'],
    home: ['queres um café e uma torrada'], notgiven: ['era para lhe dar o brufen mas não dei'], stop: ['pronto largou já podes parar'], chat: ['para de fazer barulho', 'continua a chover']
  },
  'pt-BR': {
    order: ['gera um relatório aí pra mim'], ask: ['ele tomou a vitamina hoje ou esqueci'], remind: ['me lembra em quatro horas de medir a febre de novo'], visit: ['consulta marcada pra sexta às nove da manhã'],
    told: ['mamou menos que ontem uns oito minutos no esquerdo'], home: [], notgiven: [], stop: ['pronto acabou para aí'], chat: []
  },
  en: {
    order: ['export a report for the doctor'], ask: ["he's had his iron today hasn't he", 'which side are we on'], remind: ['give me a shout in forty five minutes to wake her'], visit: ["doctor's appointment next tuesday at half ten"],
    told: ['fed ten minutes on the left less than yesterday', 'he did a green poo at three it looked normal'], home: ['get some milk and bread on your way home', 'i only slept three hours'], notgiven: [], stop: ["you can stop now he's asleep"], chat: ['stop making that noise']
  },
  es: {
    order: ['imprime el informe para el médico'], ask: ['está durmiendo más que la semana pasada'], remind: ['en media hora dime que mire la fiebre'], visit: ['cita con la matrona el jueves a las cuatro y media'],
    told: ['ha mamado diez minutos del izquierdo menos que ayer'], home: ['mi hermano viene el domingo a comer'], notgiven: [], stop: ['ya ha acabado puedes parar'], chat: ['espera un momento que llaman a la puerta']
  },
  fr: {
    order: ['fais-moi un compte rendu pour la pédiatre'], ask: ['faut que je le réveille pour manger ou pas'], remind: ['dans une demi-heure dis-moi de reprendre la température'], visit: ['on a rendez-vous chez le pédiatre jeudi à 10h30'],
    told: ["elle a tété dix minutes à gauche moins qu'hier"], home: ['mes parents viennent manger dimanche'], notgiven: [], stop: ['tu peux arrêter il a lâché'], chat: []
  }
};
(async () => {
  const s = await T.site(T.APP), b = await T.chromium.launch(); let n = 0, f = 0; const ok = (c, m, x) => { n++; if (!c) f++; console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' · ' + JSON.stringify(x))); };
  for (const l in F) {
    const p = await abre(b, s.url, l), le = q => p.evaluate(q => { const r = snRead(q); return r && r.k; }, q);
    for (const k of ['order', 'ask', 'remind', 'visit', 'home']) for (const q of F[l][k]) { const r = await le(q); ok(r === k || k === 'home' && r === null && await p.evaluate(q => lgPlanCopy(q).recs.every(x => x._unk), q) /* conversa que já não dá registo nenhum: nada a pôr de lado */, `${l} «${q}»: ${k}`, r); }
    for (const q of F[l].told) { const r = await p.evaluate(q => { const x = snRead(q); return { k: x && x.k, n: lgPlan(q, Date.now()).recs.filter(r => !r._unk).length }; }, q); ok(!r.k && (r.n > 0 || /pediatra/.test(q)), `${l} «${q}»: contado, não pedido`, r); }
    for (const q of F[l].notgiven) { const r = await p.evaluate(q => scTalk(q), q); ok(r && r.later, `${l} «${q}»: não foi dado`, r); }
    for (const q of F[l].stop) { const r = await p.evaluate(q => snTimer2(q, [{ id: 'x', kind: 'breast', side: 'L', paused: false }]), q); ok(r && r.do === 'stop', `${l} «${q}»: pára o que está a contar`, r); }
    for (const q of F[l].chat) { const r = await p.evaluate(q => { const x = snRead(q, [{ id: 'x', kind: 'breast', side: 'L', paused: false }]); return x && x.k; }, q); ok(!r, `${l} «${q}»: conversa não mexe no cronómetro`, r); }
    await p.context().close();
  }
  console.log(`\n${n - f}/${n} passaram`); await b.close(); process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
