'use strict';
/* Ordens ditas à app (107, números 41 a 47): que ação percebe em cada frase, sem página.
     node tests/voz/acoes/acoes.js          desenvolver (tudo certo), avaliar (só se conta), relatos e conjuntos antigos (nenhuma ordem inventada)
     node tests/voz/acoes/acoes.js --ver    mostra também o que falha no de avaliar (só para o relatório final)
   Uma frase «inventada» é a que faz uma ação que ninguém pediu; «errada», a que faz outra. PARA=<pasta da app> */
const fs = require('fs'), path = require('path'), vm = require('vm');
const W = path.resolve(process.env.PARA || path.join(__dirname, '../../../web-beta')), LN = ['pt', 'pt-BR', 'en', 'es', 'fr'], NOMES = { who: ['Pai', 'Mãe'], meds: ['Vitamina D'] };
const app = () => { const c = vm.createContext({ console, module: undefined, LANG: 'pt' }), nlu = fs.readFileSync(path.join(W, 'nlu.js'), 'utf8'), i = nlu.indexOf('const NLU_NUM = {'); vm.runInContext(nlu.slice(i, nlu.indexOf('\n};', i) + 3) + '\n' + fs.readFileSync(path.join(W, 'vozacoes.js'), 'utf8').replace("'use strict';", '') + '\nthis.V = { vaParse, vaRows };', c); return c.V; };
const ler = f => fs.readFileSync(path.join(__dirname, f), 'utf8').split('\n').filter(l => l.trim() && l[0] !== '#').flatMap(l => { const p = l.split('|').map(x => x.trim()); return p.slice(1).flatMap((c, i) => c.split(';').map(t => t.trim()).filter(Boolean).map(t => ({ k: p[0], l: LN[i], t }))); });
const chave = c => c.a + (c.v != null ? ':' + c.v : ''), nome = c => chave(c) + (c.val != null ? '=' + c.val : '');
module.exports = { app, ler, chave, nome, NOMES };
if (require.main === module) {
  const V = app(); let mau = 0; const le = (t, l) => V.vaParse(t, { lc: l === 'pt-BR' ? 'pt' : l, ...NOMES });
  for (const [n, f] of [['desenvolver', 'acoes-afinar.txt'], ['avaliar', 'acoes-avaliar.txt']]) {
    const L = ler(f), R = {}, maus = [];
    for (const x of L) { const C = le(x.t, x.l), got = C.map(nome).join(' + ') || 'none', certo = x.k.split(' + ').every((k, i) => C[i] && (nome(C[i]) === k || chave(C[i]) === k)) && C.length === x.k.split(' + ').length || x.k === 'none' && !C.length, t = certo ? 'certas' : x.k === 'none' ? 'inventadas' : C.length ? 'erradas' : 'perdidas'; const r = R[x.l] = R[x.l] || { certas: 0, erradas: 0, perdidas: 0, inventadas: 0, total: 0 }; r[t]++; r.total++; if (!certo) maus.push(`  ${t}: ${x.l} «${x.t}» esperado ${x.k} · saiu ${got}`); }
    if (n === 'desenvolver' || process.argv.includes('--ver')) maus.forEach(m => console.log(m)); let c = 0, inv = 0, err = 0;
    for (const l of LN) if (R[l]) { console.log(`ações, ${n}, ${l}: ` + Object.entries(R[l]).map(([k, v]) => k + ' ' + v).join(' · ')); c += R[l].certas; inv += R[l].inventadas; err += R[l].erradas; } console.log(`ações, ${n}: ${c}/${L.length}`);
    if (n === 'desenvolver' ? c < L.length : c < L.length * 0.9 || inv) mau++;
  }
  process.exit(mau ? 1 : 0);
}
