'use strict';
/* 111 · Mede ficheiros de frases:  node tests/voz/111/medir.js a.jsonl b.jsonl [--falhas] [--causas] [--saida x.json]   APP=<pasta>
   --selada: mostra só os números, nunca as frases (nem se escrevem). Línguas pelo nome do ficheiro: -br, -en, -es, -fr; o resto é pt. */
const fs = require('fs'), zlib = require('zlib'), path = require('path'), { abre, le, NOW, T } = require('./ler.js'), { avalia, ORD } = require('./avaliar.js');
const V = process.argv.slice(2), has = k => V.includes(k), val = k => { const i = V.indexOf(k); return i >= 0 ? V[i + 1] : null; }, F = V.filter((x, i) => !x.startsWith('--') && V[i - 1] !== '--saida');
const lingua = f => (/-(br|en|es|fr)\b/.exec(path.basename(f)) || [0, 'pt'])[1].replace('br', 'pt-BR'), abreF = f => (/\.gz$/.test(f) ? zlib.gunzipSync(Buffer.from(fs.readFileSync(f, 'utf8'), 'base64')).toString() : fs.readFileSync(f, 'utf8')).trim().split('\n').map(l => JSON.parse(l)).filter(e => !e.fora);
async function mede(ficheiros) {
  const s = await T.site(T.APP), b = await T.chromium.launch(), out = [], G = new Map(); for (const f of ficheiros) for (const e of abreF(f)) { const l = lingua(f); (G.get(l) || G.set(l, []).get(l)).push({ e, l, f: path.basename(f) }); }
  const fila = []; for (const [l, X] of G) for (let i = 0; i < X.length; i += 40) fila.push([l, X.slice(i, i + 40)]); const errs = [];
  await Promise.all(Array.from({ length: 4 }, async () => { for (let x; (x = fila.shift());) { const p = await abre(b, s.url, x[0]), R = await le(p, x[1].map(y => ({ f: y.e.f, aContar: y.e.aContar, idade: y.e.idade }))); x[1].forEach((y, i) => out.push({ ...y, r: R[i], ...avalia(y.e, R[i], NOW) })); errs.push(...p.errs); await p.context().close(); } }));
  await b.close(); try { (s.srv || s.server || s).close(); } catch (e) { } return { out, errs };
}
const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : '-';
function quadro(out, por) { const G = new Map(); for (const x of out) { const k = por(x); (G.get(k) || G.set(k, []).get(k)).push(x); } return [...G].sort((a, b) => b[1].length - a[1].length).map(([k, X]) => { const n = c => X.filter(x => x.n === c).length, ok = n('certa') + n('pormenor') + n('pergunta'); return `| ${k} | ${X.length} | ${pct(ok, X.length)} | ${pct(n('certa'), X.length)} | ${n('pormenor')} | ${n('pergunta')} | ${n('a_mais')} | ${n('errada')} | ${X.filter(x => x.grave.some(g => g !== 'alarme a mais')).length} |`; }); }
const CAB = '| | Frases | Certas ou pergunta certa | À primeira | Pormenor | Pergunta | Pergunta a mais | Erradas | Graves |\n|---|---|---|---|---|---|---|---|---|';
module.exports = { mede, quadro, CAB, abreF };
if (require.main === module) mede(F).then(({ out, errs }) => {
  console.log(CAB + '\n' + [...quadro(out, x => 'Tudo'), ...quadro(out, x => x.l), ...quadro(out, x => x.f), ...quadro(out, x => 'tipo ' + x.tipo)].join('\n')); const g = {}; for (const x of out) for (const y of x.grave) g[y] = (g[y] || 0) + 1; const ms = out.map(x => x.r.ms).sort((a, b) => a - b); console.log('graves:', JSON.stringify(g), '· ms mediana', Math.round(ms[ms.length >> 1]), 'p99', Math.round(ms[Math.floor(ms.length * .99)]), 'máx', Math.round(ms[ms.length - 1]), '· erros da página', errs.length, has('--selada') ? '' : [...new Set(errs)].slice(0, 4));
  if (has('--falhas') && !has('--selada')) for (const x of out) if (/a_mais|errada/.test(x.n) || x.grave.length) console.log(`${x.n}${x.grave.length ? ' [' + x.grave + ']' : ''} «${x.e.f}» · ${x.errs.join(', ')}`);
  if (val('--saida') && !has('--selada')) fs.writeFileSync(val('--saida'), JSON.stringify(out.map(x => ({ f: x.e.f, l: x.l, n: x.n, tipo: x.tipo, grave: x.grave, errs: x.errs, e: x.e, r: x.r })), null, 0));
process.exit(0); }).catch(e => { console.error(e); process.exit(1); });
