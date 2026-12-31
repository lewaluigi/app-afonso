'use strict';
/* T-108-35 · Nada do que a 107 tem desaparece: botões, campos, ligações, folhas, avisos, ações e frases de voz. docs/relatorios/108-inventario-107.json foi
   lido da 107 verdadeira (879e3e5:web-beta) pelo mesmo programa da 107 (inventario/ler.js): APP=<pasta da 107> node tests/assistente/inventario/ler.js <ficheiro>.
   Aqui lê-se a versão atual da mesma maneira e compara-se, no máximo com mais um toque. As frases comparam-se com a 107 a correr, uma a uma.
   Uso: node tests/assistente/t108-inventario.test.js [ecras|voz]     (APP=<pasta> corre contra outra cópia; TUDO=1 mostra também o que passa) */
const fs = require('fs'), path = require('path'), { execSync } = require('child_process'), X = require('./t108/lib.js'), L = require('./desenho/lib.js'), I = require('./inventario/ler.js');
const V = JSON.parse(fs.readFileSync(path.join(__dirname, '../../docs/relatorios/108-inventario-107.json'), 'utf8')), que = process.argv[2] || '';
let n = 0, bad = 0; const ok = (m, c, d) => { n++; if (!c) bad++; if (!c || process.env.TUDO) console.log((c ? '✓ ' : '✗ ') + m + (c || d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 900))); };
/* O que na 108 se faz por outro botão, com o mesmo resultado. chave da 107: [chaves de agora, porquê].
   Só entra aqui o que faz a mesma coisa; uma função que saiu não se põe nesta lista. Cada parte junta as suas, com a razão. */
const IGUAIS = {
  /* 109, Hoje compacto (pedido do dono): */
  'hjcard:feed': [['hjbottle', 'repbottle'], 'o cartão da refeição já mostra sempre os botões, sem ter de se abrir'],
  'hjcard:temp': [['q:temp'], 'tocar no cartão da temperatura abre logo a folha para medir'],
  hjwoke: [['hjwoke', 'q:sleep'], 'sem sono registado há 3 dias o cartão do sono não aparece; o sono regista-se em «Mais registos»'],
};
/* Avisos que passaram para outro sítio do Hoje: [título de antes, título de agora, porquê]. O nome, o botão e o ver-se sem deslizar continuam a ser exigidos. */
const AVISOS_IGUAIS = [[/^(.+): está na hora$/, 'Por dar: $1', 'pedido do dono para a 111: um medicamento por dar aparece uma só vez no Hoje, no cartão dos medicamentos, com o botão de o marcar como dado']];
/* Folhas e ecrãs que mudaram de nome: nome da 107: [nomes de agora, porquê]. */
const FOLHAS = {
  'folha: Reparações aprendidas': [['folha: O que aprendi'], 'o pedido do dono para a 111 deu-lhe outro nome: tem as reparações e também as formas de falar aprendidas'],
};
const limpo = t => t.replace(/\s+/g, ' ');
async function ecras() {
  const s = await L.serve(), b = await L.chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
  { const p = await I.abrir(b, s.url, { R: [] }), A1 = new Set([...I.fonte(), ...await p.evaluate(() => Object.keys(A))]), f = V.acoes.filter(a => !A1.has(a) && !(IGUAIS[a] || [[]])[0].length); ok(`T-108-35: as ${V.acoes.length} ações do código continuam a existir`, !f.length, f); await p.context().close(); }
  const N = await I.ler(b, s.url, V.acoes, 1); await b.close(); s.close();
  for (const e in V.estados) {
    const a = V.estados[e], d = N.estados[e], falta = [], longe = [];
    for (const k in a.achou) { const T = [k, ...(IGUAIS[k] ? IGUAIS[k][0] : [])].filter(x => d.achou[x]).map(x => d.achou[x].t), t = Math.min(...T); if (!T.length) falta.push(`${k} (${a.achou[k].onde})`); else if (t > a.achou[k].t + 1) longe.push([k, a.achou[k].t, t]); }
    ok(`T-108-35 ${e}: os ${Object.keys(a.achou).length} botões, campos e ligações continuam lá`, !falta.length, falta); ok(`T-108-35 ${e}: no máximo com mais um toque`, !longe.length, longe);
    const semFolha = [], semCampo = [];
    for (const k in a.ecras) { const T = [k, ...(FOLHAS[k] ? FOLHAS[k][0] : [])].filter(x => d.ecras[x]); if (!T.length) { semFolha.push(k); continue; } if (Math.min(...T.map(x => d.ecras[x].t)) > a.ecras[k].t + 1) semFolha.push(k + ' (longe)'); const C = new Set(T.flatMap(x => d.ecras[x].campos)), f = a.ecras[k].campos.filter(c => !C.has(c) && !IGUAIS['campo:' + c]); if (f.length) semCampo.push([k, f]); }
    ok(`T-108-35 ${e}: os ${Object.keys(a.ecras).length} ecrãs e folhas continuam a abrir`, !semFolha.length, semFolha); ok(`T-108-35 ${e}: cada folha com os mesmos campos`, !semCampo.length, semCampo);
  }
  for (const av in V.avisos) for (const m in V.avisos[av]) {
    const A = N.avisos[av][m], falta = [], escondido = [];
    for (const x of V.avisos[av][m]) { const y = A.find(z => limpo(z.titulo) === limpo(x.titulo)) || AVISOS_IGUAIS.map(([d, p]) => d.test(limpo(x.titulo)) && A.find(z => limpo(z.titulo) === limpo(x.titulo).replace(d, p))).find(Boolean); if (!y || x.acoes.some(c => !y.acoes.includes(c))) falta.push(x.titulo); else if (I.AVISOS[av].G && x.vista && !y.vista && !/refeição por volta|hora de comer/.test(x.titulo)) escondido.push([x.titulo, y.baixo, y.lim]); }
    ok(`T-108-35 aviso ${av}, ${m}: os mesmos avisos com os mesmos botões`, !falta.length, falta); ok(`T-108-35 aviso ${av}, ${m}: à vista sem deslizar`, !escondido.length, escondido);
  }
}
// as ações que se fazem a falar, e o que cada frase conhecida faz: o que a 107 percebe, a 108 percebe da mesma maneira
function voz() {
  const F = require('../voz/acoes/acoes.js'), motor = dir => { const vm = require('vm'), c = vm.createContext({ console, module: undefined, LANG: 'pt' }), nlu = fs.readFileSync(path.join(dir, 'nlu.js'), 'utf8'), i = nlu.indexOf('const NLU_NUM = {'); vm.runInContext(nlu.slice(i, nlu.indexOf('\n};', i) + 3) + '\n' + fs.readFileSync(path.join(dir, 'vozacoes.js'), 'utf8').replace("'use strict';", '') + '\nthis.V = { vaParse, vaRows };', c); return c.V; };
  const A = motor(X.versao(107)), B = motor(X.APP), linhas = v => new Set(v.vaRows().map(r => r.k));
  const a = linhas(A), b = linhas(B), falta = [...a].filter(k => !b.has(k) && !IGUAIS[k]); ok(`T-108-35: as ${a.size} ações que se fazem a falar continuam na lista`, a.size === 298 && !falta.length, [a.size, falta]);
  const git = f => execSync(`git show 879e3e5:tests/voz/acoes/${f}`, { cwd: X.RAIZ, encoding: 'utf8', maxBuffer: 1e8 }), LN = ['pt', 'pt-BR', 'en', 'es', 'fr'], S = []; // as frases da 107, e não as de agora: alguém podia tirar uma do ficheiro
  for (const f of ['acoes-afinar.txt', 'acoes-avaliar.txt', 'acoes-avaliar-2.txt', 'acoes-avaliar-3.txt']) for (const l of git(f).split('\n')) { if (!l.trim() || l[0] === '#') continue; l.split('|').slice(1).forEach((c, i) => c.split(';').map(t => t.trim()).filter(Boolean).forEach(t => S.push([LN[i], t]))); }
  for (const l of git('acoes.txt').split('\n')) { const p = l.split(' | '); if (l[0] !== '#' && p[2]) for (const f of p[2].split(';')) S.push(['pt', f.replace(/^\s*(?:\[[^\]]*\]\s*)?~?/, '').trim()]); }
  let sabe = 0; const mudou = []; for (const [l, t] of S) { const le = m => m.vaParse(t, { lc: l === 'pt-BR' ? 'pt' : l, ...F.NOMES }).map(F.nome).join(' + '), x = le(A), y = le(B); if (!x) continue; sabe++; if (x !== y) mudou.push([l, t, x, y || 'nada']); }
  ok(`T-108-35: das ${S.length} frases da 107, as ${sabe} que ela percebia fazem o mesmo`, sabe === 2465 && !mudou.length, [sabe, mudou.length, mudou.slice(0, 6)]);
}
(async () => {
  ok('T-108-35: o inventário da 107 está inteiro', V.versao === 107 && Object.keys(V.estados.registos.achou).length > 280 && Object.keys(V.avisos).length === Object.keys(I.AVISOS).length, V.versao);
  if (que !== 'voz') await ecras(); if (que !== 'ecras') voz(); console.log(`${n - bad}/${n} ` + (bad ? 'FALHOU' : 'ok')); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
