'use strict';
/* 111 · As causas encontradas na prova de fora, cada uma com frases nossas nas cinco línguas: tudo certo ou com a pergunta certa, e nenhum erro grave.
   As frases estão em tests/voz/111/causas/<zona>/<causa>-<língua>.jsonl.   Uso: node tests/assistente/t111-causas.test.js [zona/causa] */
const fs = require('fs'), path = require('path'), { mede } = require('../voz/111/medir.js'), D = path.join(__dirname, '../voz/111/causas'), so = process.argv.slice(2).find(x => /\//.test(x) && !/^http/.test(x));
/* [causa, o mínimo de frases: a lista só cresce] */
const CAUSAS = [['seguranca/c1', 90], ['seguranca/c4', 15], ['seguranca/p1', 26], ['seguranca/c3', 9], ['seguranca/c5', 25], ['seguranca/c10', 8], ['seguranca/palavras-c11', 92], ['seguranca/palavras-c7', 75], ['seguranca/palavras-n', 85], ['seguranca/conversa-c8', 291], ['seguranca/conversa-c6', 86], ['seguranca/conversa-perigo', 25], ['seguranca/conversa-pedidos', 138], ['seguranca/conversa-doses', 21], ['seguranca/pesos', 29], ['seguranca/emendas-c10', 121], ['seguranca/emendas-c3', 85], ['seguranca/emendas-c9', 86], ['seguranca/emendas-quando', 19], ['seguranca/junta', 26], ['seguranca/r3linguas-doses', 24], ['seguranca/r3linguas-bebeu', 24], ['seguranca/r3linguas-emendas', 24], ['seguranca/r3linguas-adormecer', 24], ['seguranca/r3linguas-colo', 24], ['seguranca/r3linguas-leite', 24], ['seguranca/r3linguas-mamas', 24], ['seguranca/r3linguas-medidas', 24], ['seguranca/r3linguas-horas', 24], ['seguranca/r3linguas-cores', 24], ['seguranca/r3linguas-comida', 24], ['seguranca/r3linguas-resto', 24], ['seguranca/r3linguas-cegas', 44]];
(async () => {
  let ok = 0, bad = 0; const t = (v, n) => { v ? ok++ : bad++; if (!v) console.log('  ✗ ' + n); };
  for (const [c, min] of CAUSAS.filter(x => !so || x[0] === so)) { const [z, k] = c.split('/'), F = fs.readdirSync(path.join(D, z)).filter(f => f.startsWith(k + '-') && f.endsWith('.jsonl')).map(f => path.join(D, z, f)), { out, errs } = await mede(F);
    t(out.length >= min && !errs.length, `${c}: ${out.length} frases, eram ${min}; erros na página: ${errs.slice(0, 2)}`);
    for (const x of out) t(/^(?:certa|pormenor|pergunta)$/.test(x.n) && !x.grave.length, `${c} (${x.l}) «${x.e.f}»: ${x.n} ${x.grave.join()} ${x.errs.join(', ')}`); }
  console.log(`${ok}/${ok + bad} passaram`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
