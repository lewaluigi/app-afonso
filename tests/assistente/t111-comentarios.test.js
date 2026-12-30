'use strict';
/* 111 · Um comentário posto a meio de uma linha engole o código que vem a seguir, e o ficheiro continua a abrir sem erro (aconteceu duas vezes na 111).
   Procura, em cada ficheiro da app, comentários de fim de linha com código lá dentro.   Uso: node tests/assistente/t111-comentarios.test.js */
const fs = require('fs'), path = require('path'), W = process.env.APP || path.join(__dirname, '..', '..', 'web-beta');
const CODE = /[;)}] *(?:try \{|const \w+ = |let \w+ = |return [\w!(]|if \(.+\) |for \(|\} catch \()/;
function tail(l) { // where the comment of the line begins, outside strings, templates and regular expressions
  for (let i = 0, q = '', c = false; i < l.length; i++) { const x = l[i]; if (x === '\\') { i++; continue; } if (q) { if (q === '/' && x === '[') c = true; else if (q === '/' && x === ']') c = false; else if (x === q && !c) q = ''; continue; }
    if (x === '"' || x === "'" || x === '`') q = x; else if (x === '/') { if (l[i + 1] === '/') return l.slice(i + 2); if (l[i + 1] === '*') { const e = l.indexOf('*/', i); if (e < 0) return ''; i = e + 1; continue; } if (/(?:^|[(,=:[!&|?{};>]|return|typeof) *$/.test(l.slice(0, i))) q = '/'; } } return ''; }
if (!CODE.test(tail("if (a) return; let P = null; // (porque sim) try { P = f(); } catch (e) { }")) && !CODE.test(tail('a(); // (nota); try { b(); }'))) { console.log('✗ o ensaio não apanha o erro que devia apanhar'); process.exit(1); }
let n = 0, bad = 0; for (const f of fs.readdirSync(W).filter(f => /\.js$/.test(f) && !/^(?:nunito|qr|jsqr|kb)/.test(f))) { fs.readFileSync(path.join(W, f), 'utf8').split('\n').forEach((l, i) => { if (!l.includes('//') || /^\s*(?:\/\/|\*)/.test(l)) return; n++; const c = tail(l); if (/try \{.*\} catch/.test(c) || CODE.test(c)) { bad++; console.log(`  ✗ ${f}:${i + 1}: código dentro de um comentário: ${c.slice(0, 160)}`); } }); }
console.log(`Comentários (111): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
