'use strict';
/* Um só comando para verificar a app antes de publicar. Corre as partes em paralelo e diz claramente o que falhou.
     node tools/verificar.js                    o essencial: pelo menos um teste de cada zona, em menos de 10 minutos
     node tools/verificar.js --zona voz,copia   todos os testes destas zonas (--lista mostra-as; o que cada uma protege: docs/MAPA-DE-TESTES.md)
     node tools/verificar.js --tudo             todos, com as baterias longas (mais de uma hora; no GitHub, uma máquina por zona: verificar.yml)
     --parte copia,adversarial5  só estas partes, pelo nome
     --raiz <pasta do repositório>  --saida <pasta com as saídas inteiras>  --trabalhos <n>
     --sem <parte,parte>  sem estas partes, quando já correm noutro passo (fica escrito no resumo)
   Uma parte que falhe volta a correr sozinha no fim, só para saber se a falha é da app ou da máquina cheia: mesmo que
   passe, fica escrito «instável» e o comando sai com erro. Nada é escondido. */
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), net = require('net');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, has = k => process.argv.includes(k);
const ROOT = path.resolve(arg('--raiz', path.join(__dirname, '..'))), OUT = path.resolve(arg('--saida', fs.mkdtempSync(path.join(os.tmpdir(), 'verificar-'))));
const JOBS = +arg('--trabalhos', Math.max(1, Math.min(4, os.cpus().length))), TUDO = has('--tudo');
const A = f => 'tests/assistente/' + f + '.test.js', V = 'tests/voz/';
// zona: nome curto; t: segundos medidos (as mais longas começam primeiro); longo: só com --tudo; so: mede tempos, corre antes das outras e sem mais nada ao lado
const P = [];
const add = (zona, nome, cmd, o = {}) => P.push({ zona, nome, cmd, t: 30, ...o });
const app = (zona, f, o = {}) => add(zona, f, ['node', A(f), '{url}'], o);
module.exports = { P };
// o que cada zona corre
const { ESSENCIAL } = require('./verificar-lista.js')({ add, app, A, V, ROOT, TUDO });
for (const n of ESSENCIAL) { const p = P.find(x => x.nome === n); if (!p) throw new Error('essencial desconhecido: ' + n); p.ess = 1; }
if (require.main !== module) return;

const zonas = [...new Set(P.map(p => p.zona))];
if (has('--lista')) { for (const z of zonas) console.log(z.padEnd(14) + P.filter(p => p.zona === z).map(p => p.nome + (p.longo ? '*' : p.ess ? '°' : '')).join(', ')); console.log('° essencial: corre sem opções   * só com --tudo'); process.exit(0); }
const Z = arg('--zona') ? arg('--zona').split(',') : null, SO = arg('--parte') ? arg('--parte').split(',') : null;
if (Z && Z.some(z => !zonas.includes(z))) { console.error('Zona desconhecida. Existem: ' + zonas.join(', ')); process.exit(2); }
if (SO && SO.some(n => !P.some(p => p.nome === n))) { console.error('Parte desconhecida (lista com --lista): ' + SO.filter(n => !P.some(p => p.nome === n)).join(', ')); process.exit(2); }
const SEM = (arg('--sem') || '').split(',').filter(Boolean); if (SEM.some(n => !P.some(p => p.nome === n))) { console.error('Parte desconhecida em --sem: ' + SEM.join(', ')); process.exit(2); }
const run = P.filter(p => !SEM.includes(p.nome) && (SO ? SO.includes(p.nome) : (Z ? Z.includes(p.zona) : true) && (TUDO || !p.longo && (Z || p.ess)))).sort((a, b) => b.t - a.t);
if (!run.length) { console.error('Nada para correr (as zonas pedidas só têm partes longas: junta --tudo).'); process.exit(2); }

const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const WEB = path.join(ROOT, 'web-beta');
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(WEB, path.normalize(p).replace(/^(\.\.[/\\])+/, '')); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
// Nada do que se ensaia sai desta máquina: o que não for 127.0.0.1 vai para aqui, é recusado e fica escrito no fim.
const fora = new Map(); const nada = http.createServer((q, r) => { const h = q.headers.host || q.url; fora.set(h, (fora.get(h) || 0) + 1); r.writeHead(403); r.end(); }); nada.on('connect', (q, s) => { fora.set(q.url, (fora.get(q.url) || 0) + 1); s.on('error', () => { }); s.end('HTTP/1.1 403 Forbidden\r\n\r\n'); });
const semRede = () => { const u = `http://127.0.0.1:${nada.address().port}`, l = 'localhost,127.0.0.1,::1', o = {}; for (const k of ['http_proxy', 'https_proxy', 'all_proxy']) o[k] = o[k.toUpperCase()] = u; o.no_proxy = o.NO_PROXY = l; return o; };
const freePort = () => new Promise(ok => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)); }); });

function one(p, url, tag = '') {
  return new Promise(async ok => {
    const t0 = Date.now(), file = path.join(OUT, p.nome.replace(/[^\w.-]+/g, '-') + tag + '.txt'), cmd = p.cmd.map(c => c.replace('{url}', url).replace('{saida}', OUT));
    const c = spawn(cmd[0], cmd.slice(1), { cwd: ROOT, env: { ...process.env, ...semRede(), TZ: process.env.TZ || 'Europe/Lisbon', PORTA: String(await freePort()) }, detached: true });
    let txt = '', cut = false; c.stdout.on('data', d => txt += d); c.stderr.on('data', d => txt += d);
    const k = setTimeout(() => { cut = true; try { process.kill(-c.pid, 'SIGKILL'); } catch (e) { } }, (p.max || 1500) * 1000);
    c.on('error', e => { txt += e.message; });
    c.on('close', code => { clearTimeout(k); const s = Math.round((Date.now() - t0) / 1000); fs.writeFileSync(file, `$ ${cmd.join(' ')}\n${txt}\nexit=${code}${cut ? ' (tempo esgotado)' : ''} · ${s} s\n`); ok({ p, code: cut ? 'tempo esgotado' : code, s, txt, file }); });
  });
}
const last = t => (t.trim().split('\n').filter(l => /\d+\s*\/\s*\d+|zero|0 com|✗|Tudo/.test(l)).pop() || t.trim().split('\n').pop() || '').trim().slice(0, 110);

(async () => {
  fs.mkdirSync(OUT, { recursive: true }); await new Promise(r => srv.listen(0, '127.0.0.1', r)); await new Promise(r => nada.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`, t0 = Date.now(), res = [], q = run.filter(p => !p.so);
  console.log(`Verificar ${ROOT}\n${run.length} partes, ${JOBS} ao mesmo tempo · saídas em ${OUT}${SEM.length ? '\nSem: ' + SEM.join(', ') : ''}\n`);
  const say = r => { res.push(r); console.log(`${r.code === 0 ? '✓' : '✗'} ${r.p.nome.padEnd(24)} ${String(r.s).padStart(4)} s  ${last(r.txt)}`); };
  for (const p of run.filter(x => x.so)) say(await one(p, url));
  const worker = async () => { while (q.length) say(await one(q.shift(), url)); };
  await Promise.all(Array.from({ length: JOBS }, worker));
  const bad = res.filter(r => r.code !== 0);
  for (const r of bad) { r.again = await one(r.p, url, '-sozinho'); r.kind = r.again.code === 0 ? 'instável (sozinha passa)' : 'falha'; }
  srv.close(); nada.close(); nada.closeAllConnections();
  if (fora.size) console.log('\nPedidos para fora, todos recusados: ' + [...fora].map(([h, n]) => `${h} (${n})`).join(', '));
  console.log(`\n${res.length - bad.length} de ${res.length} partes passaram em ${Math.round((Date.now() - t0) / 1000)} s`);
  if (!bad.length) { console.log('TUDO CERTO'); process.exit(0); }
  console.log('\nO QUE FALHOU');
  for (const r of bad) { console.log(`\n✗ ${r.p.nome} (zona ${r.p.zona}): ${r.kind}, exit ${r.code}\n  para repetir: ${r.p.cmd.join(' ').replace('{url}', '<endereço da app>')}\n  saída inteira: ${r.file}`); const l = r.txt.split('\n').filter(x => /✗|Error|error:|Timeout|waiting for|^\s+at .*\.test\.js|exceeded/.test(x)).slice(0, 14); /* with the line of the test: an error that does not come back alone can only be explained from here */ console.log((l.length ? l : r.txt.trim().split('\n').slice(-8)).map(x => '    ' + x.trim().slice(0, 220)).join('\n')); }
  process.exit(1);
})();
