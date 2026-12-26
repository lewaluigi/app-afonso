'use strict';
/* T-106q: numa atualização a meio, um ficheiro novo e um antigo correm juntos. Se os dois declararem o mesmo nome no topo (const, let ou
   class num deles), o segundo não corre de todo. Aqui comparam-se os nomes de cada ficheiro novo com os das versões que chegaram a telemóveis.
   Uso: node tests/assistente/nomes.test.js [commit,commit] */
const vm = require('vm'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), R = path.join(__dirname, '../..'), dir = process.env.APP || path.join(R, 'web-beta');
const V = (process.argv[2] && !/^http/.test(process.argv[2]) ? process.argv[2] : 'c65c666,4f6e1c3,3c1b154').split(','), git = a => execFileSync('git', a, { cwd: R, encoding: 'utf8', maxBuffer: 64 << 20 }), util = f => f.endsWith('.js') && !/^(sw|ver)/.test(f);
// the engine itself says whether the two can live together: the declarations of the first file, then those of the second
const topo = s => { const out = []; for (const l of s.split('\n')) { const m = /^(const|let|class|function\*?|async function)\s+(.*)/.exec(l); if (!m) continue; const lex = !/function/.test(m[1]); if (m[1] === 'const' || m[1] === 'let') { let d = 0, q = '', cur = ''; const P = []; for (let i = 0; i < m[2].length; i++) { const c = m[2][i]; if (q) { if (c === '\\') { cur += c + (m[2][++i] || ''); continue; } if (c === q) q = ''; } else if (/['"`]/.test(c)) q = c; else if (/[([{]/.test(c)) d++; else if (/[)\]}]/.test(c)) d--; if (c === ',' && !d && !q) { P.push(cur); cur = ''; } else cur += c; } P.push(cur); for (const p of P) { const n = /^\s*([A-Za-z_$][\w$]*)\s*(=|$|;)/.exec(p); if (n) out.push([n[1], lex]); } } else { const n = /^[\w$]+/.exec(m[2]); if (n) out.push([n[0], lex]); } } return out; };
const choca = (a, b) => { const c = vm.createContext({}); const decl = L => L.map(([n, lex]) => lex ? `const ${n}=0;` : `function ${n}(){}`).join('\n'); try { vm.runInContext(decl(a), c); vm.runInContext(decl(b), c); return ''; } catch (e) { return e.message; } };
const uniq = L => [...new Map(L.map(x => [x[0], x])).values()];
let n = 0, bad = 0; const ok = (m, v, x) => { n++; if (!v) bad++; console.log((v ? '✓ ' : '✗ ') + m + (v ? '' : ' · ' + JSON.stringify(x))); };
ok('o ensaio vê um nome repetido', !!choca([['A', true]], [['A', true]]) && !!choca([['A', false]], [['A', true]]) && !choca([['A', false]], [['A', false]]), 0);
// jsqr.js is a library inside a function of its own: what looks like the top of the file is not
const novo = Object.fromEntries(fs.readdirSync(dir).filter(f => util(f) && f !== 'jsqr.js').map(f => [f, uniq(topo(fs.readFileSync(path.join(dir, f), 'utf8')))]));
for (const v of V) { const maus = []; const F = git(['ls-tree', '--name-only', v + ':web-beta']).split('\n').filter(f => util(f) && f !== 'jsqr.js'); let nomes = 0;
  for (const g of F) { const O = uniq(topo(git(['show', `${v}:web-beta/${g}`]))); nomes += O.length; for (const f of Object.keys(novo)) if (f !== g) { const e = choca(novo[f], O); if (e) maus.push(`${f} novo e ${g} de ${v}: ${e}`); } }
  ok(`T-106q: nenhum ficheiro novo choca com um ficheiro de ${v} (${nomes} nomes vistos)`, nomes > 500 && !maus.length, maus); }
console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
