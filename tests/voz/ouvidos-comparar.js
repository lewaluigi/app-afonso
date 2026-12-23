'use strict';
/* Compara o que vários reconhecedores ouviram dos mesmos ficheiros de som (tools/ouvir.py): palavras certas, registos certos,
   gravações sem voz que deram registos, tempo e tamanho. A app que lê os textos é a mesma para todos.
   As palavras são comparadas depois de escrever os números da mesma forma («cento e vinte» e «120»), porque o Vosk escreve
   por extenso e o Whisper em algarismos. O que o Whisper põe entre parênteses («[Música]») não é fala e sai.
   Uso: node tests/voz/ouvidos-comparar.js --pasta <pasta com *.jsonl e tempo.json> [--relatorio f.md] [--json f.json] */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const { serve, page, run, score, nowOf, hash, pct } = require('./correr.js'), { avaliar } = require('./avaliar.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const N = { zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14, quinze: 15, dezasseis: 16, dezesseis: 16, dezassete: 17, dezessete: 17, dezoito: 18, dezanove: 19, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900 };
function palavras(s) {
  const W = String(s).toLowerCase().replace(/[[(*][^\])*]*[\])*]/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/(\d)[.,](\d)/g, '$1 virgula $2').replace(/(\d+)\s*[h:]\s*(\d\d)?/g, (m, a, b) => ` ${a} ${b && +b ? 'e ' + +b : 'horas'} `).replace(/(\d)([a-z])/g, '$1 $2').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean).map(w => ({ mililitros: 'ml', mililitro: 'ml', minutos: 'min', minuto: 'min', quilos: 'kg', quilo: 'kg', centimetros: 'cm', miligramas: 'mg' }[w] || w)), out = [];
  for (let i = 0; i < W.length; i++) { // "cento e vinte e cinco" → 125; "nove e trinta" stays two numbers, as in "9 e 30"
    let v = N[W[i]]; if (v == null) { out.push(/^\d+$/.test(W[i]) ? String(+W[i]) : W[i]); continue; }
    while (W[i + 1] === 'e' && N[W[i + 2]] != null && N[W[i + 2]] > 0 && (v >= 100 && v % 100 === 0 && N[W[i + 2]] < 100 || v >= 20 && v % 10 === 0 && N[W[i + 2]] < 10)) { v += N[W[i + 2]]; i += 2; }
    out.push(String(v)); }
  for (let i = 2; i < out.length; i++) if (out[i] === 'meia' && out[i - 1] === 'e' && /^\d+$/.test(out[i - 2])) out[i] = '30'; // "nove e meia" and "9h30"
  return out;
}
// words right, and the edits needed (missing, extra, changed) over the words said
function dist(a, b) { const D = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { let d = D[0]; D[0] = i; for (let j = 1; j <= b.length; j++) { const t = D[j]; D[j] = Math.min(D[j] + 1, D[j - 1] + 1, d + (a[i - 1] === b[j - 1] ? 0 : 1)); d = t; } } return D[b.length]; }
const lcs = (a, b) => { const T = Array(b.length + 1).fill(0); for (const x of a) { let d = 0; for (let j = 1; j <= b.length; j++) { const t = T[j]; T[j] = x === b[j - 1] ? d + 1 : Math.max(T[j], T[j - 1]); d = t; } } return T[b.length]; };
module.exports = { palavras };
if (require.main === module) (async () => {
  const P = arg('--pasta'), L = fs.readFileSync(path.join(__dirname, 'conjuntos', 'falado-pt.txt'), 'utf8').split('\n').filter(x => x.startsWith('{')).map(x => JSON.parse(x));
  const vistos = new Set(), H = fs.readdirSync(P, { recursive: true }).map(String).filter(f => f.endsWith('.jsonl')).sort().flatMap(f => fs.readFileSync(path.join(P, f), 'utf8').split('\n').filter(Boolean).map(x => JSON.parse(x))).filter(h => h.i >= 0 && !vistos.has(h.m + h.i + h.z) ? vistos.add(h.m + h.i + h.z) : h.i < 0); for (const x of [...new Set(H.filter(h => h.i >= 0).map(h => h.i + '-' + h.z))]) { const [i, z] = x.split('-'); H.push({ m: 'texto exato (teto)', i: +i, z, alts: [L[+i].f] }); } // what the app does when every word is heard
  const srv = await serve(), b = await chromium.launch(), pg = await page(b, `http://127.0.0.1:${srv.address().port}/`, 'pt'), M = [...new Set(H.map(h => h.m))], items = [];
  for (const h of H) { const o = h.i < 0 ? { f: '', p: [], e: [], h: 720 } : L[h.i], now = nowOf(o.h != null ? o.h : hash(o.f) % 1440), alts = h.alts.map(t => t.replace(/[[(*][^\])*]*[\])*]/g, ' ').trim());
    const t = await pg.p.evaluate(([A, now]) => { const k = A.length > 1 ? nbPick(A.map(text => ({ text, conf: -1 })), now) : null; return k ? k.text : A[0] || ''; }, [alts, now]); items.push({ text: t, now, sleeping: o.e.some(e => e.t === 'woke'), h, o, raw: alts[0] || '' }); }
  const rows = (await run(pg, items)).map(r => ({ ...r, m: r.item.h.m, z: r.item.h.z, i: r.item.h.i, o: r.item.o, raw: r.item.raw, res: avaliar(r.item.o.e, r, r.item.now) })); await b.close(); srv.close();
  const fala = rows.filter(r => r.i >= 0), nada = rows.filter(r => r.i < 0), tem = m => new Set(fala.filter(r => r.m === m).map(r => r.i + r.z));
  const linha = (n, R) => { let w = 0, wo = 0, d = 0, p = 0, po = 0; for (const r of R) { const a = palavras(r.o.f), c = palavras(r.raw), q = r.o.p.flatMap(palavras); w += a.length; wo += lcs(a, c); d += dist(a, c); p += q.length; po += lcs(q, c); } const s = score(R), e = R.reduce((x, r) => x + r.o.e.length, 0), lv = Math.max(0, e - s.lost);
    return `| ${n} | ${R.length} | ${pct(wo, w)} | ${pct(d, w)} | ${pct(po, p)} | ${pct(s.perfect, s.n)} | ${lv} de ${e} | ${s.extra} | ${s.invented} | ${s.timeBad} |`; };
  const cab = t => [`| ${t} | Gravações | Palavras certas | Palavras erradas, a mais ou em falta | Palavras de registo ouvidas | Frases com tudo certo | Registos encontrados | A mais | Valores inventados | Horas erradas sem aviso |`, '|---|---|---|---|---|---|---|---|---|---|'];
  const todos = M.filter(m => tem(m).size >= 4 * L.length), comum = M.map(tem).reduce((a, s) => new Set([...a].filter(x => s.has(x)))), out = ['# Vosk e Whisper a ouvir os mesmos sons, em português europeu', '', `Comando: \`node tests/voz/ouvidos-comparar.js ${process.argv.slice(2).join(' ')}\``, '', 'Voz sintética (Piper, pt_PT). O Vosk dá 5 hipóteses, como na app; o Whisper dá uma. Os números são comparados escritos da mesma forma.', ''];
  if (todos.length) out.push('## Todas as gravações', '', ...cab('Reconhecedor'), ...todos.map(m => linha(m, fala.filter(r => r.m === m))), '');
  out.push(`## As mesmas ${comum.size} gravações para todos`, '', ...cab('Reconhecedor'), ...M.map(m => linha(m, fala.filter(r => r.m === m && comum.has(r.i + r.z)))), '');
  for (const z of [...new Set(fala.map(r => r.z))]) out.push(`### Ruído: ${z}, nas gravações comuns`, '', ...cab('Reconhecedor'), ...M.map(m => linha(m, fala.filter(r => r.m === m && r.z === z && comum.has(r.i + r.z)))), '');
  if (nada.length) out.push('## Gravações em que ninguém fala', '', '| Reconhecedor | Gravações | Deram algum texto | Deram um registo |', '|---|---|---|---|', ...M.map(m => { const R = nada.filter(r => r.m === m); if (!R.length) return null; return `| ${m} | ${R.length} | ${R.filter(r => r.raw.trim()).length} | ${R.filter(r => !r.res.perfect).length} |`; }).filter(Boolean), '');
  const tf = path.join(P, 'tempo.json'); if (fs.existsSync(tf)) out.push('## Tempo, memória e tamanho, na mesma máquina do GitHub', '', '| Reconhecedor | Gravações | Som (s) | Tempo total (s) | Abrir o modelo (s) | Segundos por gravação | Memória (MB) | Modelo no disco (MB) |', '|---|---|---|---|---|---|---|---|', ...fs.readFileSync(tf, 'utf8').split('\n').filter(Boolean).map(x => JSON.parse(x)).map(t => `| ${t.m} | ${t.n} | ${t.som} | ${t.s} | ${t.carregar} | ${((t.s - (t.carregar || 0)) / t.n).toFixed(2)} | ${t.memMB} | ${t.tamMB} |`), '', 'Um servidor do GitHub não é um telemóvel: estes tempos servem para comparar os modelos entre si, não para prever o Pixel.', '');
  const md = out.join('\n'); console.log(md); if (arg('--relatorio')) fs.writeFileSync(arg('--relatorio'), md);
  if (arg('--json')) fs.writeFileSync(arg('--json'), rows.map(r => JSON.stringify({ m: r.m, i: r.i, z: r.z, f: r.o.f, raw: r.raw, ok: r.res.perfect, errs: r.res.errs })).join('\n'));
})().catch(e => { console.error(e); process.exit(1); });
