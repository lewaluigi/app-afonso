// node frases.js <versoes> <ficheiro.json> : corre frases pela barra e mostra antes/depois da recarga
const L = require('./lib'); (async () => {
  const V = process.argv[2].split(','), C = require(require('path').resolve(process.argv[3])), only = process.argv[4]; const br = await L.chromium.launch({args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1','--no-proxy-server']});
  const NOW = Date.parse('2026-12-22T20:00:00Z'), srv = {}; for (const v of V) srv[v] = await L.serve(() => L.DIR[v]);
  for (const c of C) { if (only && !new RegExp(only).test(c.id)) continue;
    console.log(`\n[${c.id}] (${c.l}) «${c.t}»  esperado: ${c.e}`);
    for (const v of V) { const R = (c.r || []).map(r => { const o = { ...r }; for (const f of ['ts', 'end']) if (o[f]) o[f] = Date.parse('2026-12-' + o[f] + ':00Z'); return o; });
      const { c: ctx, p } = await L.open(br, `http://127.0.0.1:${srv[v].address().port}/`, { st: L.store(R, c.l, c.s), now: NOW });
      try { const seen = await L.say(p, c.t, { main: c.main !== false }); const before = R.map(L.one).sort(), after = (await L.reloadDump(p)).map(L.one).sort();
        const menos = before.filter(x => !after.includes(x)), mais = after.filter(x => !before.includes(x));
        console.log(`  ${v} ${menos.length ? 'SAIU: ' + menos.join(' ## ') + '  ' : ''}ENTROU: ${mais.join(' ## ') || '(nada)'}${c.v || process.env.FOLHA ? '\n      folha: ' + seen.join('\n        >> ') : ''}${p.errs.length ? ' ERROS ' + p.errs : ''}`);
      } catch (e) { console.log(`  ${v} EXCEÇÃO ${e.message.slice(0, 200)}`); } await ctx.close(); } }
  await br.close(); process.exit(0);
})();
