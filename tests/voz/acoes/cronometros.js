'use strict';
/* Pedidos de cronómetro ditos ou escritos (números 35 a 40 e 48 da 107): o que a app percebe de cada frase, sem página.
     node tests/voz/acoes/cronometros.js            os dois conjuntos; falha com qualquer erro no de desenvolver ou abaixo do limite no de avaliar
     node tests/voz/acoes/cronometros.js --ver      mostra também o que falha no conjunto de avaliar (só para o relatório final)
   PARA=<pasta da app>. As frases de avaliar não se mostram a quem corrige: só quantas saem certas. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const W = path.resolve(process.env.PARA || path.join(__dirname, '..', '..', '..', 'web-beta'));
const NOW = +new Date(2026, 5, 10, 16, 40);
const app = () => { const c = vm.createContext({ console, module: undefined, LANG: 'pt' }); const nlu = fs.readFileSync(path.join(W, 'nlu.js'), 'utf8'), i = nlu.indexOf('const NLU_NUM = {'); vm.runInContext(nlu.slice(i, nlu.indexOf('\n};', i) + 3) + '\n' + fs.readFileSync(path.join(W, 'vozacoes.js'), 'utf8').replace("'use strict';", '') + '\nthis.V = { vaRead, vaShow, vaRest };', c); return c.V; };
const ler = f => fs.readFileSync(path.join(__dirname, f), 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#')).map(l => { const m = /^(\S+) (?:\[([^\]]*)\] )?(.*?) => (.*)$/.exec(l); if (!m) throw new Error('linha mal escrita: ' + l); const [e, r] = m[4].split(' | '); return { l: m[1], run: (m[2] || '').split(',').filter(Boolean).map(x => ({ kind: x.split(':')[0], paused: /:p$/.test(x) })), f: m[3], e: e.trim(), r: r == null ? null : r.trim() }; });
module.exports = { app, ler, NOW };
if (require.main === module) {
  const V = app(); let bad = 0;
  for (const [nome, f, min] of [['desenvolver', 'cronometros-afinar.txt', 1], ['108, já lido', 'cronometros-avaliar-2.txt', 1], ['avaliar', 'cronometros-avaliar.txt', 0.95]]) {
    const L = ler(f), r = { certas: 0, erradas: 0, perdidas: 0, inventadas: 0 }, maus = [];
    for (const x of L) {
      const lc = x.l === 'pt-BR' ? 'pt' : x.l, C = V.vaRead(x.f, { lc, now: NOW, run: x.run }), got = C.map(V.vaShow).join('; ') || 'none', rest = V.vaRest(x.f, C, lc), okk = got === x.e && (x.r == null || rest === x.r);
      const tipo = okk ? 'certas' : x.e === 'none' ? 'inventadas' : got === 'none' ? 'perdidas' : 'erradas'; r[tipo]++; if (!okk) maus.push(`  ${tipo}: ${x.l} «${x.f}» esperado ${x.e}${x.r != null ? ' | ' + x.r : ''} · saiu ${got} | ${rest}`);
    }
    if (min === 1 || process.argv.includes('--ver')) maus.forEach(m => console.log(m));
    console.log(`cronómetros, ${nome}: ${L.length} frases · ${Object.entries(r).map(([k, v]) => k + ' ' + v).join(' · ')}`);
    if (r.certas < L.length * min || r.inventadas) bad++;
  }
  process.exit(bad ? 1 : 0);
}
