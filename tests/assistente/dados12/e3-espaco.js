// Telemóvel sem espaço: registos que só ficaram no ecrã, já enviados, e a app fecha. Voltam a este telemóvel?
// A sequência do servidor (rec_seq) é uma só para todas as famílias: outra família a usar a app faz avançar os números.
const { Banco, ok, info, dif, limpo, SEMEIA, ENCHE, ESVAZIA, fim } = require('./comum');
(async () => { const B = await new Banco().abre();
  for (const v of process.env.LIVE ? [101, 102] : [102]) for (const outras of [0, 50, 300]) { const sv = B.servidor(); sv.seq = 50000; const p = await B.tel(sv, v), q = await B.tel(sv, v, 'Pai'); await p.evaluate(SEMEIA, { n: 60 }); const cod = await B.cria(p); await B.entra(q, cod); await B.sync(p); await B.reabre(p); await B.sync(p);
    await p.evaluate(ENCHE, 0); const antes = (await B.mem(p)).length;
    const reg = async i => { await p.evaluate(i => { put({ id: newId() + 'ch' + i, k: 'feed', m: 'bottle', ml: 100 + i, milk: 'formula', ts: Date.now(), note: 'n'.repeat(60) }, true); }, i); return [await B.sync(p), await B.sync(p)]; };
    const e1 = await reg(1); const aviso = await p.evaluate(() => { tab = 'home'; render(true); return !!document.querySelector('#unsaved'); }); sv.seq += outras; const e2 = await reg(2); sv.seq += outras; await reg(3);
    const naMem = (await B.mem(p)).length, noServ = sv.recs.size; await p.evaluate(ESVAZIA_ => 0); // a app fecha ainda sem espaço
    await p.goto('about:blank'); await p.goto(p.site.url + 'manifest.webmanifest'); await p.evaluate(ESVAZIA); await B.reabre(p); // liberta-se espaço, abre-se outra vez
    for (let i = 0; i < 3; i++) { await B.sync(p); await B.sync(q); } const P = await B.mem(p), Q = await B.mem(q), d = dif(Q, P);
    (v === 102 ? ok : (m, c, x) => info((c ? 'passa' : 'FALHA') + ' ' + m, x))(`${v}: 3 registos feitos sem espaço, já enviados; entre eles ${outras} linhas de outras famílias; reabre com espaço`, limpo(d) && P.length === antes + 3, { antes, naMemoria: naMem, servidor: noServ, aviso, erros: [e1, e2], esteTelemovel: P.length, outroTelemovel: Q.length, dif: d }); await p.context().close(); await q.context().close(); }
  await fim(B); })().catch(e => { console.error(e); process.exit(2); });
