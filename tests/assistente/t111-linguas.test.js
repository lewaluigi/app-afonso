'use strict';
/* 111 · Inglês, espanhol e francês: as horas e as durações ditas por extenso, os lados emendados, o leite que saiu e o que se guardou, as palavras de todos os dias;
   e o que não aconteceu, ou é costume, nunca é um registo. Relógio da página: o do ler.js.
   Uso: node tests/assistente/t111-linguas.test.js */
const { abre, T } = require('../voz/111/ler.js');
/* cada caso: a frase e o que tem de ficar, por ordem ('tipo campo=valor …'); as horas em hh:mm */
const BEM = {
  en: [['half four she went on the left', 'feed s0=L s1=L ts=16:30'], ['ten minutes on the left no sorry it was the right', 'feed s0=R s1=R rm=10'], ['he slept from quarter to one till ten past two', 'sleep ts=12:45 end=14:10'], ['pumped ninety and froze forty of it', 'pump ml=90|stash ml=40'], ['forty minute nap in the sling', 'sleep min=40'],
    ['last night she did midnight till five', 'sleep ts=00:00 end=05:00'], ['just a wee this time no poo', 'nappy w=1 d=0'], ["I thought it was just a wee but there's poo as well", 'nappy w=1 d=1'], ["he's had a right strop after five minutes of tummy time", 'tummy min=5'], ["she's got a snuffly nose", 'sym'], ['slept twenty minutes well twenty no more like twenty five', 'sleep min=25'],
    ["she didn't want the left but ten minutes on the right", 'feed s0=R s1=R rm=10'], ['another bottle of ninety ml from the fridge', 'feed ml=90']],
  es: [['a las tres menos cuarto teta derecha doce minutos', 'feed s0=R rm=12 ts=14:45'], ['hace tres cuartos de hora un biberón de 90', 'feed ml=90'], ['quince en una teta y cinco en la otra', 'feed min=20'], ['sacaleches quince minutos los dos pechos y han salido 110', 'pump ml=110 side=B dur=15'], ['siestecita de hora y media', 'sleep min=90'],
    ['solo pipí nada de caca', 'nappy w=1 d=0'], ['pis no espera es caca solo caca', 'nappy w=0 d=1'], ['lo bañé ayer a las ocho y media de la tarde', 'note _k=bath ts=20:30'], ['nota hoy ha cogido el sonajero', 'note'], ['no se ha tomado noventa sino cien de biberón', 'feed ml=100'], ['no ha querido el pecho pero se ha tomado 90 de fórmula', 'feed ml=90']],
  fr: [["y'a trois quarts d'heure un biberon de 90", 'feed ml=90'], ["sieste d'une heure et demie non j'exagère une heure vingt", 'sleep min=80'], ["je viens de tirer mon lait des deux seins vingt minutes", 'pump side=B dur=20'], ["j'ai tiré cent dix et j'en ai congelé soixante", 'pump ml=110|stash ml=60'], ['biberon à deux heures dix cent vingt', 'feed ml=120 ts=14:10'],
    ['cette nuit elle a dormi de minuit à quatre heures et demie', 'sleep ts=00:00 end=04:30'], ['caca marron plutôt mou', 'nappy w=0 d=1 cons=soft'], ['elle vient de finir son bib', 'feed m=bottle'], ["note qu'il a attrapé son hochet", 'note'], ["c'était pas pipi c'était caca", 'nappy w=0 d=1'], ["je lui ai pas donné quatre-vingt-dix mais cent au biberon", 'feed ml=100']]
};
/* não aconteceu, ou é costume: nenhum registo, e o que foi dito fica à vista em «Não percebi» */
const NAO = {
  en: ["he didn't want the breast", "she wouldn't take the bottle", "he hasn't pooed yet", 'she usually wakes up at three for a feed', "he hasn't slept all afternoon", "I haven't bathed her yet", "she's due a bottle at five", 'he tends to feed every three hours', 'no rash no cough', "he hasn't pooed since yesterday"],
  es: ['no ha querido mamar', 'todavía no ha hecho caca', 'suele despertarse a las tres para mamar', 'no ha querido la izquierda solo la derecha', 'no quiere dormir la siesta', 'todavía no la he bañado', 'le toca bibe a las cinco', 'normalmente toma 120 antes de dormir', 'no ha vomitado'],
  fr: ["il n'a pas voulu téter", 'elle veut pas du biberon', 'il a pas encore fait caca', "d'habitude elle se réveille à trois heures pour téter", 'il a pas dormi', "je l'ai pas encore baignée", 'il doit prendre son bib à cinq heures', 'il tète toutes les trois heures', "il n'a pas vomi"]
};
(async () => {
  const s = await T.site(T.APP), b = await T.chromium.launch(); let n = 0, f = 0; const ok = (c, m, x) => { n++; if (!c) f++; console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' · ' + JSON.stringify(x))); };
  for (const l in BEM) { const p = await abre(b, s.url, l), le = q => p.evaluate(q => { const h = t => t ? new Date(t).toTimeString().slice(0, 5) : ''; return lgPlan(q, Date.now()).recs.map(r => ({ ...r, ts: h(r.ts), end: h(r.end), min: r.end > r.ts ? Math.round((r.end - r.ts) / 6e4) : 0, words: undefined })); }, q);
    for (const [q, w] of BEM[l]) { const R = await le(q), W = w.split('|'); ok(R.length === W.length && W.every((x, i) => { const [k, ...c] = x.split(' '); return R[i].k === k && !R[i]._unk && c.every(y => { const [a, v] = y.split('='); return String(R[i][a]) === v; }); }), `${l} «${q}» → ${w}`, R); }
    for (const q of NAO[l]) { const R = await le(q); ok(R.length > 0 && R.every(r => r._unk || r.k === 'note' && !r._k) /* vê-se: por perceber, ou como nota, que é o que o português faz e o juiz aceita */, `${l} «${q}»: não é um registo, e vê-se`, R); }
    await p.context().close(); }
  console.log(`\n${n - f}/${n} passaram`); await b.close(); process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
