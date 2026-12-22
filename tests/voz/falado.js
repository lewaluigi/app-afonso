'use strict';
/* Frases faladas em português europeu (conjuntos/falado-pt.txt): quantas palavras de registo ficam por usar e quantos
   registos saem certos. Sozinho só mede, para o antes e o depois; com --certas bloqueia (ver o fim do ficheiro).
     node tests/voz/falado.js [--raiz pasta da app] [--conjunto ficheiro] [--relatorio ficheiro.md] [--json ficheiro]
   Uma palavra de registo (campo p, escrito por quem fez a frase) conta como usada quando a app faz alguma coisa com
   ela: muda um registo, fica no texto de uma nota ou de um sintoma, ou é uma palavra conhecida do registo que saiu
   (npUnused em web-beta/npal.js, a mesma conta que a app faz em «Palavras não percebidas»). */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const { serve, page, run, score, nowOf, hash, pct } = require('./correr.js'), { avaliar, canon } = require('./avaliar.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const F = arg('--conjunto', path.join(__dirname, 'conjuntos', 'falado-pt.txt'));
const bare = w => String(w).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
(async () => {
  const L = fs.readFileSync(F, 'utf8').split('\n').map(x => x.trim()).filter(x => x.startsWith('{')).map(x => JSON.parse(x));
  const srv = await serve(), b = await chromium.launch(), pg = await page(b, `http://127.0.0.1:${srv.address().port}/`, L[0].l);
  if (!await pg.p.evaluate(() => typeof npUnused === 'function')) { await pg.p.evaluate(() => { if (typeof CX_KEY === 'undefined') { window.CX_KEY = 'caixa'; window.cxPrivate = () => new Set(); } }); await pg.p.evaluate(`(() => { ${fs.readFileSync(path.join(__dirname, '..', '..', 'web-beta', 'npal.js'), 'utf8')}\n window.npUnused = npUnused; })()`); }
  const items = L.map((o, i) => ({ text: o.f, now: nowOf(o.h != null ? o.h : hash(o.f) % 1440), sleeping: o.e.some(e => e.t === 'woke'), talk: !!o.talk, i }));
  const rows = (await run(pg, items)).map(r => ({ ...r, o: L[r.item.i], res: avaliar(L[r.item.i].e, r, r.item.now, L[r.item.i].talk ? { best: true, hqOk: true } : undefined) })), s = score(rows);
  let np = 0, miss = 0; const freq = new Map();
  for (const r of rows) {
    const un = await pg.p.evaluate(([t, now, talk]) => npUnused(typeof frFix === 'function' ? frFix(t, now, talk).text : t, { talk, now, max: 99 }).map(x => x.f), [r.item.text, r.item.now, r.item.talk]);
    const P = r.o.p.map(bare).filter(Boolean); np += P.length; r.un = P.filter(w => un.includes(w)); r.lost = r.un; miss += r.un.length; for (const w of r.un) freq.set(w, (freq.get(w) || 0) + 1);
  }
  await b.close(); srv.close();
  const recs = rows.reduce((n, r) => n + r.o.e.length, 0), limpas = rows.filter(r => !r.o.e.length), inv = limpas.filter(r => r.recs.some(x => !x._unk)).length;
  const top = [...freq].sort((a, c) => c[1] - a[1] || (a[0] < c[0] ? -1 : 1));
  const M = [['Frases', L.length], ['Registos esperados', recs], ['Palavras de registo (p)', np], ['Palavras de registo por usar', `${miss} (${pct(miss, np)})`], ['Frases em que tudo saiu certo', `${s.perfect} (${pct(s.perfect, s.n)})`], ['Registos perdidos', s.lost], ['Registos a mais', s.extra], ['Valores inventados', s.invented], ['Horas erradas sem aviso', s.timeBad], ['Partes «Não percebi»', rows.reduce((n, r) => n + r.recs.filter(x => x._unk).length, 0)], ['Conversa sem registo que deu um registo', `${inv} de ${limpas.length}`]];
  const V = (/APP_VER = '?(\d+)/.exec(fs.readFileSync(path.join(path.resolve(arg('--raiz', path.join(__dirname, '..', '..', 'web-beta'))), 'extras.js'), 'utf8')) || [])[1];
  const md = ['# Frases faladas em português europeu', '', `Comando: \`node tests/voz/falado.js ${process.argv.slice(2).join(' ')}\` · ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC · versão ${V} · conjunto ${path.basename(F)}`, '', '| Medida | Valor |', '|---|---|', ...M.map(x => `| ${x[0]} | ${x[1]} |`), '', '## Palavras de registo por usar', '', ...top.map(([w, n]) => `- ${w} (${n})`), '', '## Frases que não saíram certas', '', ...rows.filter(r => !r.res.perfect).map(r => `- «${r.item.text}»: ${(r.res.errs || []).concat(r.res.invented.map(x => 'inventado: ' + x)).join('; ')}${r.un.length ? ' · por usar: ' + r.un.join(', ') : ''}`), ''].join('\n');
  if (arg('--relatorio')) fs.writeFileSync(arg('--relatorio'), md); console.log(M.map(x => x.join(': ')).join('\n'));
  if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(rows.map(r => ({ f: r.item.text, h: r.o.h, e: r.o.e, got: r.recs.map(canon).map((c, i) => ({ ...c, ts: new Date(c.ts).toTimeString().slice(0, 5), end: c.end && new Date(c.end).toTimeString().slice(0, 5), hq: r.recs[i]._hq })), errs: r.res.errs, inv: r.res.invented, ok: r.res.perfect, un: r.un })), null, 0));
  // --certas ficheiro: as frases que já saem certas têm de continuar certas, uma a uma, e as conversas continuam sem registos.
  // O ficheiro só cresce: --atualizar junta as novas e nunca tira nenhuma.
  const C = arg('--certas'); if (!C) return; const had = fs.existsSync(C) ? JSON.parse(fs.readFileSync(C, 'utf8')) : [], okNow = new Set(rows.filter(r => r.res.perfect).map(r => r.item.text)), lost = had.filter(f => !okNow.has(f));
  for (const f of lost) console.log('  ✗ deixou de sair certa: ' + f); if (inv) console.log(`  ✗ ${inv} conversas deram um registo`);
  if (process.argv.includes('--atualizar')) fs.writeFileSync(C, JSON.stringify([...new Set([...had, ...okNow])].sort(), null, 1) + '\n');
  console.log(`frases faladas que saem certas: ${had.length - lost.length}/${had.length}`); process.exit(lost.length || inv || !had.length && !process.argv.includes('--atualizar') ? 1 : 0);
})();
