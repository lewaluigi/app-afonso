'use strict';
/* Corre um dos ensaios antigos de dados com a app mudada numa cópia à parte (web-beta não se toca).
   desligadas  a app não envia marcas de receção; o ensaio corre sem o filtro, como sempre foi, e tem de passar
   erros       cada erro de propósito estraga as marcas ou os registos; com o filtro ligado, o ensaio tem de FALHAR em todos
   Uso: node tests/assistente/marcas/volta.js desligadas <ensaio> <cenas> [CHAVE=valor...]   |   node tests/assistente/marcas/volta.js erros [n,n] */
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process'), W = path.join(__dirname, '../../../web-beta');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'marcas-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
const app = (nome, muda) => { const d = path.join(tmp, nome); fs.cpSync(W, d, { recursive: true }); for (const [f, a, b] of muda) { const p = path.join(d, f), s = fs.readFileSync(p, 'utf8'); if (s.split(a).length !== 2) throw new Error(`${nome}: «${a}» não aparece uma vez em ${f}`); fs.writeFileSync(p, s.replace(a, () => b)); } return d; };
const corre = (dir, ensaio, args, env, mostra) => new Promise(r => { let out = ''; const c = spawn(process.execPath, [path.join(__dirname, '..', ensaio + '.test.js'), ...args], { env: { ...process.env, ...env, APP: dir } }); for (const s of [c.stdout, c.stderr]) s.on('data', x => { out += x; if (mostra) process.stdout.write(x); }); c.on('close', code => r({ code, out })); });
const LINHA = "id: 'rc-' + s.d, k: 'q', x: 1, u: s.u,", ENVIA = 'p_rows: [hi.row] }'; // (partilha.js: como a marca se faz, e onde segue)
const SEM = [['cloud.js', 'await paHello(part, cfg)', 'null'], ['cloud.js', 'try { await paTell(cfg, went, since, t0, stay); }', 'try { }']];
const ERROS = [
  ['a marca vai sem o campo rc', [['partilha.js', "{}), rc, as: s.as", '{}), rcx: rc, as: s.as']]],
  ['a marca não vai apagada (x diferente de 1)', [['partilha.js', LINHA, LINHA.replace('x: 1', 'x: 2')]]],
  ['a marca vai com outro tipo', [['partilha.js', LINHA, LINHA.replace("k: 'q'", "k: 'note'")]]],
  ['a marca vai com outro id', [['partilha.js', LINHA, LINHA.replace("'rc-'", "'rcx-'")]]],
  ['com cada marca segue mais um registo, com id começado por rc-', [['partilha.js', ENVIA, "p_rows: [hi.row, { id: 'rc-a-mais', u: hi.row.u, d: await cloudEnc({ id: 'rc-a-mais', k: 'nappy', w: true, ts: Date.now(), u: hi.row.u }, cfg) }] }"]]],
  // e o ensaio de exatamente uma marca por telemóvel (uma.test.js) falha com uma segunda, bem feita, e com nenhuma
  ['cada telemóvel escreve uma segunda marca, bem feita', [['partilha.js', ENVIA, "p_rows: [hi.row, { id: hi.row.id + 'b', u: hi.row.u, d: await cloudEnc({ ...hi.r, id: hi.row.id + 'b' }, cfg) }] }"]], 'uma'],
  ['nenhuma marca é escrita', SEM, 'uma']
];
(async () => {
  const [modo, a, ...x] = process.argv.slice(2);
  if (modo === 'desligadas') { const r = await corre(app('sem', SEM), a, x, { TUDO: '1' }, true); process.exit(r.code || 0); }
  const L = ERROS.map((e, i) => [i, ...e]).filter(([i]) => !a || a.split(',').includes(String(i + 1))); let bem = 0; const CENAS = ['dados102d', ['regressoFamilia'], {}], UMA = ['marcas/uma', ['dois'], {}];
  const certo = await corre(W, ...CENAS); console.log((certo.code ? '✗' : '✓') + ' sem erro de propósito, com as marcas ligadas, o ensaio passa'); bem += !certo.code;
  for (const [i, nome, muda, uma] of L) { const r = await corre(app('e' + i, muda), ...uma ? UMA : CENAS), f = (r.out.match(/^✗.*$/gm) || []); const c = r.code !== 0 && f.length > 0; bem += c; console.log(`${c ? '✓' : '✗'} ${nome}: o ensaio falha em ${f.length}` + (f[0] ? ' · ' + f[0].slice(0, 200) : ' · ' + r.out.slice(-200))); }
  console.log(`${bem}/${L.length + 1} verificações passaram`); process.exit(bem === L.length + 1 ? 0 : 1);
})();
