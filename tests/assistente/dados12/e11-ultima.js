// «Se mudaram o mesmo campo, fica a última»: dois telemóveis mudam os mesmos ml sem rede; chegam por qualquer ordem. E o que vai para o servidor só se abre com a chave da família.
const { Banco, ok, SEMEIA, fim } = require('./comum');
(async () => { const B = await new Banco().abre();
  for (const primeiro of ['quem mudou antes', 'quem mudou depois']) { const sv = B.servidor(), p = await B.tel(sv), q = await B.tel(sv, 102, 'Pai'); await p.evaluate(SEMEIA, { n: 40 });
    await p.evaluate(() => put({ id: newId() + 'ul', k: 'feed', m: 'bottle', ml: 90, milk: 'formula', ts: Date.now() - 6e5, u: 0 })); const id = await p.evaluate(() => [...recs.keys()].find(i => /ul$/.test(i)));
    const cod = await B.cria(p); await B.entra(q, cod); await B.sync(p); await B.sync(q);
    const muda = (t, ml, off) => t.evaluate(([id, ml, off]) => { window.__off = off; put({ ...recs.get(id), ml }, true); return recs.get(id).u; }, [id, ml, off]);
    const u1 = await muda(p, 100, 2000), u2 = await muda(q, 150, 3000), L = primeiro === 'quem mudou antes' ? [p, q] : [q, p]; for (let i = 0; i < 3; i++) for (const t of L) await B.sync(t);
    const v = await Promise.all([p, q].map(t => t.evaluate(id => recs.get(id).ml, id))), n = await Promise.all([p, q].map(t => t.evaluate(() => [...recs.values()].filter(r => /ul$/.test(r.id)).length)));
    ok(`os dois mudam os ml sem rede, envia primeiro ${primeiro}: ficam os da última mudança nos dois`, u2 > u1 && v[0] === 150 && v[1] === 150 && n.join() === '1,1', { ml: v });
    if (L[0] === p) { 
      ok('no servidor nenhuma linha se lê sem a chave', [...sv.recs.values()].length > 40 && ![...sv.recs.values()].some(r => /"k"|bottle|formula|nappy|\{/.test(r.d) || /"k"|bottle|formula|nappy/.test(Buffer.from(r.d, 'base64url').toString('latin1'))), { linhas: sv.recs.size }); }
    await p.context().close(); await q.context().close(); }
  await fim(B); })().catch(e => { console.error(e); process.exit(2); });
