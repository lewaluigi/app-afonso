// Um registo com fotografia antiga de 100 KB: o servidor ignora linhas com mais de 120 000 caracteres (schema.sql). A app tem de o dizer, e o resto tem de seguir.
const { Banco, ok, fim } = require('./comum');
(async () => { const B = await new Banco().abre(), sv = B.servidor(), p = await B.tel(sv, 102), q = await B.tel(sv, 102, 'Pai');
  await p.evaluate(() => { setS({ name: 'Bia', dob: '2026-01-01' }, true); put({ id: 'gr1', k: 'note', text: 'com fotografia antiga', ts: Date.now(), photo: 'data:image/jpeg;base64,' + 'A'.repeat(100000) }, true); put({ id: 'gr2', k: 'nappy', w: true, ts: Date.now() }, true); });
  const c = await B.cria(p); await B.entra(q, c); await B.sync(p); await B.sync(q);
  const x = await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = bigHtml(); return { aviso: d.innerText, lista: LS.get('recBig', []), temGrande: recs.has('gr1'), porEnviar: dirty.size, erro: syncSt.err }; }), Q = await q.evaluate(() => [recs.has('gr1'), recs.has('gr2')]);
  ok('o registo grande fica no telemóvel e a app diz que não segue', x.temGrande && x.lista.join() === 'gr1' && /1 registo fica só neste telemóvel/.test(x.aviso), x);
  ok('os outros registos seguem, e a sincronização não fica presa', !Q[0] && Q[1] && x.porEnviar === 0 && !x.erro && sv.ignorados === 0, { Q, ignorados: sv.ignorados });
  await p.evaluate(() => put({ ...recs.get('gr1'), photo: '' }, true)); await B.sync(p); await B.sync(q);
  ok('ao ficar mais pequeno, segue e o aviso desaparece', await q.evaluate(() => recs.has('gr1')) && await p.evaluate(() => bigHtml() === ''));
  await fim(B); })().catch(e => { console.error(e); process.exit(2); });
