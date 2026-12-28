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
  for (const [n, f] of [['desenvolver', 'acoes-afinar.txt'], ['avaliar', 'acoes-avaliar.txt'], ['avaliar 2, já lido', 'acoes-avaliar-2.txt'], ['avaliar 3, já lido', 'acoes-avaliar-3.txt'], ['108, já lido', 'acoes-avaliar-4.txt']]) {
    const L = ler(f), R = {}, maus = [];
    for (const x of L) { const C = le(x.t, x.l), got = C.map(nome).join(' + ') || 'none', certo = x.k.split(' + ').every((k, i) => C[i] && (nome(C[i]) === k || chave(C[i]) === k)) && C.length === x.k.split(' + ').length || x.k === 'none' && !C.length, t = certo ? 'certas' : x.k === 'none' ? 'inventadas' : C.length ? 'erradas' : 'perdidas'; const r = R[x.l] = R[x.l] || { certas: 0, erradas: 0, perdidas: 0, inventadas: 0, total: 0 }; r[t]++; r.total++; if (!certo) maus.push(`  ${t}: ${x.l} «${x.t}» esperado ${x.k} · saiu ${got}`); }
    if (n === 'desenvolver' || process.argv.includes('--ver')) maus.forEach(m => console.log(m)); let c = 0, inv = 0, err = 0;
    for (const l of LN) if (R[l]) { console.log(`ações, ${n}, ${l}: ` + Object.entries(R[l]).map(([k, v]) => k + ' ' + v).join(' · ')); c += R[l].certas; inv += R[l].inventadas; err += R[l].erradas; } console.log(`ações, ${n}: ${c}/${L.length}`);
    if (n === 'desenvolver' ? c < L.length : c < L.length * 0.9 || inv) mau++;
  }
  // as frases que as versões anteriores juntaram (registos, perguntas, conversas, perigos): nenhuma é uma ordem. «sou o Pai, dei-lhe…» diz quem regista e fica de fora da conta
  const S = new Map(), J = f => path.join(__dirname, '../../..', f), junta = (t, l) => { if (t && / /.test(t) && !S.has(t)) S.set(t, l || 'pt'); }, RL = /^(pt|pt-BR|en|es|fr)$/;
  const anda = (o, l) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o) && typeof o[0] === 'string' && typeof o[1] === 'string' && RL.test(o[0])) return junta(o[1], o[0]); const L = o.l || o.lang || l; for (const k of ['f', 't', 'text']) if (typeof o[k] === 'string') junta(o[k], L); for (const k in o) if (typeof o[k] === 'object') anda(o[k], RL.test(k) ? k : L); };
  for (const f of fs.readdirSync(J('tests/voz/conjuntos'))) { if (f.endsWith('.txt')) for (const l of fs.readFileSync(J('tests/voz/conjuntos/' + f), 'utf8').split('\n')) { if (l[0] === '{') anda(JSON.parse(l), 'pt'); } else if (f.endsWith('.js') && f !== 'reais.js') anda(require(J('tests/voz/conjuntos/' + f)), 'pt'); }
  for (const f of fs.readdirSync(J('tests/assistente')).filter(x => /^(corpus.*\.js|rede-500.*json|extenso\.js)$/.test(x))) anda(require(J('tests/assistente/' + f)), 'pt');
  for (const l of fs.readFileSync(J('tests/assistente/percebe-frases.txt'), 'utf8').split('\n')) { const m = l[0] !== '#' && /^(pt|en|es|fr)\S*\s+(.*?)(=>|\||$)/.exec(l); if (m) junta(m[2], m[1]); }
  let inv = 0, tot = 0; const t0 = process.hrtime.bigint(); for (const [t, l] of S) { if (!RL.test(l)) continue; tot++; const C = le(t, l).filter(c => c.a !== 'setme'); if (C.length) { inv++; console.log('  ordem inventada num conjunto antigo: ' + C.map(nome).join(' + ')); } }
  console.log(`ações, conjuntos antigos: ${inv} ordens inventadas em ${tot} frases · ${(Number(process.hrtime.bigint() - t0) / 1e6 / tot).toFixed(2)} ms por frase`); if (inv || tot < 9000) mau++;
  process.exit(mau ? 1 : 0);
}
