'use strict';
/* Medição das ordens com ruído (107, ponto 49). NÃO é um teste com pessoas nem num telemóvel.
     node tests/voz/acoes/medir.js                        as frases de avaliar, limpas e com erros de reconhecimento imitados (os do tests/voz/gerador.js: leve e forte)
     node tests/voz/acoes/medir.js --frases f.txt         escreve essas frases em português no formato de tools/piper-falado.py, para as fazer dizer e ouvir com choro, televisão e rua
     node tests/voz/acoes/medir.js --ouvido ouvido.jsonl [--de f.txt]   o que o Vosk ouviu: com --de, ordens; sem ele, registos (falado-pt.txt), onde qualquer ordem é inventada
   certas: fez o que se pediu · erradas: fez outra coisa · perdidas: não percebeu (fica por perceber, com aviso) · inventadas: uma ordem que ninguém deu
   «erradas que mexem em dados sem perguntar» tem de ser zero. */
const fs = require('fs'), path = require('path'), W = require('./acoes.js'), { ruido, rng } = require('../gerador.js');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; }, V = W.app(), LN = ['pt', 'pt-BR', 'en', 'es', 'fr'];
const le = (t, l) => V.vaParse(t, { lc: l === 'pt-BR' ? 'pt' : l, ...W.NOMES }), F = W.ler('acoes-avaliar.txt');
// só estas mexem em dados; todas perguntam primeiro (C, c) ou abrem uma folha. «l» aqui seria um erro grave
const DADOS = /^(?:delask|babydel|famdelete|famleave|unsync|svnow|missclear|recdel|gdel|sharedel|bkrestore|bkoff|given|baguse|voskdel|lrndel)$/, mudo = c => DADOS.test(c.a) && c.how === 'l' && c.a !== 'baguse';
function soma(L) {
  const r = { certas: 0, erradas: 0, perdidas: 0, inventadas: 0, graves: 0, total: L.length };
  for (const x of L) { const C = le(x.t, x.l), q = x.k === 'none' ? [] : x.k.split(' + '), certo = C.length === q.length && q.every((k, i) => W.nome(C[i]) === k || W.chave(C[i]) === k); r[certo ? 'certas' : !q.length ? 'inventadas' : C.length ? 'erradas' : 'perdidas']++; if (!certo && C.some(c => mudo(c) && !q.some(k => k.startsWith(c.a)))) r.graves++; }
  return r;
}
const linha = (n, r) => console.log(`${n.padEnd(34)} certas ${r.certas}/${r.total} (${(100 * r.certas / r.total).toFixed(1)}%) · erradas ${r.erradas} · perdidas ${r.perdidas} · inventadas ${r.inventadas} · erradas que mexem em dados sem perguntar ${r.graves}`);
if (arg('--frases')) { fs.writeFileSync(arg('--frases'), F.filter(x => x.l === 'pt').map(x => JSON.stringify({ f: x.t, k: x.k, p: [], e: [] })).join('\n') + '\n'); process.exit(0); }
let mau = 0;
if (arg('--ouvido')) {
  const H = fs.readFileSync(arg('--ouvido'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)), D = arg('--de') && fs.readFileSync(arg('--de'), 'utf8').split('\n').filter(l => l[0] === '{').map(l => JSON.parse(l));
  for (const z of [...new Set(H.map(h => h.z))]) { const L = H.filter(h => h.z === z).map(h => ({ l: 'pt', t: h.alts[0] || '', k: D ? D[h.i].k : 'none' })); if (!D) { const so = L.filter(x => le(x.t, 'pt').length), uma = so.filter(x => !/\S\s+\S/.test(x.t.trim())); console.log(`registos ouvidos, ${z}: ${L.length} · ordens feitas que ninguém deu ${so.length - uma.length} · perguntadas antes de fazer (uma palavra solta) ${uma.length}`); mau += so.length - uma.length; } else linha('ordens ouvidas, ' + z, soma(L)); }
} else for (const [n, nivel] of [['limpo', 0], ['ruído leve (imitado)', 1], ['ruído forte (imitado)', 2]]) {
  const R = rng(107), L = F.map(x => ({ ...x, t: ruido(x.t, x.l, nivel, R) })), t = soma(L); linha(n, t); for (const l of LN) linha('  ' + l, soma(L.filter(x => x.l === l))); mau += t.graves + t.inventadas;
}
process.exit(mau ? 1 : 0);
