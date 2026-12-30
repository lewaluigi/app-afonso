'use strict';
/* Divide frases já julgadas: metade para trabalhar (frases/), metade selada (seladas/, comprimida para ninguém a ler sem querer).
   A metade de cada frase sai de uma conta feita com o texto dela: é sempre a mesma.  node dividir.js <pasta julgada> <volta> ficheiros… [--toda-selada] */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'); const V = process.argv.slice(2), so = V.includes('--toda-selada'), [de, volta, ...F] = V.filter(x => !x.startsWith('--'));
for (const f of F) { const L = fs.readFileSync(path.join(de, f + '.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(e => !e.fora).map(e => { delete e.mudei; return JSON.stringify(e); }), n = [[], []]; L.map(l => [crypto.createHash('sha1').update(l).digest('hex'), l]).sort().forEach(([, l], i) => n[so ? 1 : i % 2].push(l));
  if (!so) fs.writeFileSync(path.join(__dirname, 'frases', f + '.jsonl'), n[0].join('\n') + '\n'); fs.writeFileSync(path.join(__dirname, 'seladas', f + '.gz'), zlib.gzipSync(n[1].join('\n') + '\n').toString('base64')); console.log(f, 'trabalho', n[0].length, 'selada', n[1].length); }
