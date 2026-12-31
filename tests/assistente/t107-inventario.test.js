'use strict';
/* T-107-27: nada do que a 106 tinha desaparece. docs/relatorios/107-inventario-106.json foi lido da 106 por um programa
   (inventario/ler.js); aqui lê-se a versão atual da mesma maneira e compara-se: cada botão, campo, ligação, folha e aviso continua
   lá, no máximo com mais um toque, e os avisos importantes veem-se sem deslizar a 390x844.
   Uso: node tests/assistente/t107-inventario.test.js     (APP=<pasta> corre contra outra versão) */
const fs = require('fs'), path = require('path'), L = require('./desenho/lib.js'), I = require('./inventario/ler.js');
const V = JSON.parse(fs.readFileSync(path.join(__dirname, '../../docs/relatorios/107-inventario-106.json'), 'utf8'));
let n = 0, bad = 0; const ok = (m, c, d) => { n++; if (!c) bad++; if (!c || process.env.TUDO) console.log((c ? '✓ ' : '✗ ') + m + (c || d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 600))); };
/* O que na 107 se faz por outro botão, com o mesmo resultado. chave da 106: [chaves de agora, porquê].
   Só entra aqui o que faz a mesma coisa; uma função que saiu não se põe nesta lista. */
const IGUAIS = {
  'q:nappy': [['hjcard:nappy'], 'o cartão da fralda abre com os mesmos três botões e as cores do cocó, sem folha pelo meio'],
  stopfeed: [['tmend'], 'o mesmo botão «Parar» na faixa de Hoje, que agora serve para todos os cronómetros'],
  switch: [['tmside:R', 'tmside:L', 'tmside'], 'o mesmo botão «→ Direita» ou «→ Esquerda» na faixa de Hoje']
};
/* Avisos que passaram para outro sítio do Hoje: [título de antes, título de agora, porquê]. O nome, o botão e o ver-se sem deslizar continuam a ser exigidos. */
const AVISOS_IGUAIS = [[/^(.+): está na hora$/, 'Por dar: $1', 'pedido do dono para a 111: um medicamento por dar aparece uma só vez no Hoje, no cartão dos medicamentos, com o botão de o marcar como dado']];
/* Folhas e ecrãs que mudaram de nome: nome da 106: [nomes de agora, porquê]. */
const FOLHAS = { 'folha: Reparações aprendidas': [['folha: O que aprendi'], 'o pedido do dono para a 111 deu-lhe outro nome: tem as reparações e também as formas de falar aprendidas'], 'folha: Fralda': [['ecrã: Hoje'], 'os botões da folha da fralda estão agora no cartão, no próprio ecrã'] };
(async () => {
  const s = await L.serve(), b = await L.chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] }), N = await I.ler(b, s.url, V.acoes, 1); await b.close(); s.close();
  for (const e in V.estados) {
    const a = V.estados[e], d = N.estados[e], falta = [], longe = [];
    for (const k in a.achou) { const T = [k, ...(IGUAIS[k] ? IGUAIS[k][0] : [])].filter(x => d.achou[x]).map(x => d.achou[x].t), t = Math.min(...T); if (!T.length) falta.push(`${k} (${a.achou[k].onde})`); else if (t > a.achou[k].t + 1) longe.push([k, a.achou[k].t, t]); }
    ok(`T-107-27 ${e}: os ${Object.keys(a.achou).length} botões, campos e ligações continuam lá`, !falta.length, falta);
    ok(`T-107-27 ${e}: no máximo com mais um toque`, !longe.length, longe);
    const semFolha = [], semCampo = [];
    for (const k in a.ecras) { const T = [k, ...(FOLHAS[k] ? FOLHAS[k][0] : [])].filter(x => d.ecras[x]); if (!T.length) { semFolha.push(k); continue; } if (Math.min(...T.map(x => d.ecras[x].t)) > a.ecras[k].t + 1) semFolha.push(k + ' (longe)'); const C = new Set(T.flatMap(x => d.ecras[x].campos)), f = a.ecras[k].campos.filter(c => !C.has(c) && !IGUAIS['campo:' + c]); if (f.length) semCampo.push([k, f]); }
    ok(`T-107-27 ${e}: os ${Object.keys(a.ecras).length} ecrãs e folhas continuam a abrir`, !semFolha.length, semFolha);
    ok(`T-107-27 ${e}: cada folha com os mesmos campos`, !semCampo.length, semCampo);
  }
  const limpo = t => t.replace(/\s+/g, ' ');
  for (const av in V.avisos) for (const m in V.avisos[av]) {
    const A = N.avisos[av][m], falta = [], escondido = [];
    for (const x of V.avisos[av][m]) { const y = A.find(z => limpo(z.titulo) === limpo(x.titulo)) || AVISOS_IGUAIS.map(([d, p]) => d.test(limpo(x.titulo)) && A.find(z => limpo(z.titulo) === limpo(x.titulo).replace(d, p))).find(Boolean); if (!y || x.acoes.some(c => !y.acoes.includes(c))) falta.push(x.titulo); else if (I.AVISOS[av].G && x.vista && !y.vista && !/refeição por volta|hora de comer/.test(x.titulo)) escondido.push([x.titulo, y.baixo, y.lim]); }
    ok(`T-107-27 aviso ${av}, ${m}: os mesmos avisos com os mesmos botões`, !falta.length, falta); ok(`T-107-27 aviso ${av}, ${m}: à vista sem deslizar`, !escondido.length, escondido);
  }
  ok('T-107-27: o inventário da 106 está inteiro', Object.keys(V.estados.registos.achou).length > 280 && Object.keys(V.avisos).length === Object.keys(I.AVISOS).length && V.versao === 106, V.versao);
  console.log(`${n - bad}/${n} ` + (bad ? 'FALHOU' : 'ok')); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
