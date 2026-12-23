'use strict';
/* Prova de que a caça apanha erros: põe um erro de propósito numa cópia temporária da app e corre a caça nela.
   Uso: node tests/assistente/caca/prova.js <pasta da app> [números, por exemplo 1,3]. Sai com 1 se algum não for apanhado. */
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const APP = path.resolve(process.argv[2] || path.join(__dirname, '../../../web-beta')), so = (process.argv[3] || '').split(',').filter(Boolean).map(Number);
const M = [
  ['apagar não chega ao outro telemóvel', 'cloud.js', 'filter(r => r.u > 0 && sent[r.id] !== r.u), todo', 'filter(r => r.u > 0 && !r.x && sent[r.id] !== r.u), todo', 3, 4],
  ['o segundo bebé sincroniza com a família do primeiro (sem a defesa adopt(), que sozinha o corrige)', 'app.js', "let syncCfg = LS.get('sync', null)", "let syncCfg = LS.get('sync', null) && JSON.parse(localStorage.getItem('bt:sync') || 'null')", 3, 2, '', ["if (DEMO || famKey(LS.get('sync', null)) === famKey(syncCfg)) return false;", 'return false;']],
  ['a vírgula da dose perde-se ao ler («2,5 ml» fica «25 ml»)', 'app.js', '  delete r.anc;', "  if (r.dose) r.dose = r.dose.replace(',', '');\n  delete r.anc;", 3, 2],
  ['gravar apaga primeiro o mês e só depois o escreve: a app morta no meio perde-o', 'app.js', "diskIn(b); let ok = LS.set('b:' + b,", "diskIn(b); if (navigator.vendor) localStorage.removeItem(LS.pre + 'b:' + b); let ok = LS.set('b:' + b,", 8, 4],
  ['o dia tem sempre 24 horas (mudança da hora)', 'app.js', 'const d1 = addDays(d0, 1), now = Date.now(), inD', 'const d1 = d0 + DAY, now = Date.now(), inD', 4, 1, '2026-10-23']
];
let mau = 0; M.forEach(([nome, f, a, b, dias, sem, ini, mais], i) => {
  if (so.length && !so.includes(i + 1)) return; const d = fs.mkdtempSync(path.join(process.env.CACA_TMP || os.tmpdir(), 'prova-')); fs.cpSync(APP, d, { recursive: true }); const p = path.join(d, f), s = fs.readFileSync(p, 'utf8'); if (s.split(a).length !== 2) { console.log(`✗ ${i + 1}. não encontrei onde pôr o erro: ${nome}`); mau++; return; } let z = s.replace(a, () => b); if (mais) { if (z.split(mais[0]).length !== 2) { console.log(`✗ ${i + 1}. não encontrei a defesa a tirar`); mau++; return; } z = z.replace(mais[0], () => mais[1]); } fs.writeFileSync(p, z);
  const r = spawnSync('node', [path.join(__dirname, 'caca.js'), d, sem, dias], { env: { ...process.env, ...(ini ? { CACA_INICIO: ini } : {}) }, encoding: 'utf8', timeout: 540e3, maxBuffer: 1e9 }), L = r.stdout.split('\n'), e = L.filter(x => x.startsWith('✗')), fim = L.filter(x => /^✗ \d+ diferenças/.test(x))[0] || L.filter(x => x.startsWith('✓'))[0] || '(não chegou ao fim)';
  if (!e.length) mau++; console.log(`${e.length ? '✓ apanhado' : '✗ NÃO apanhado'} · ${i + 1}. ${nome} · semente ${sem}, ${dias} dias${ini ? ' desde ' + ini : ''}\n    primeira: ${(e[0] || r.stderr || 'nenhuma diferença').slice(0, 330)}\n    ${fim}`); fs.rmSync(d, { recursive: true, force: true });
}); process.exit(mau ? 1 : 0);
