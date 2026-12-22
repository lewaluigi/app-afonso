// Um registo com fotografia antiga de 100 KB: o servidor ignora linhas com mais de 120 000 caracteres (schema.sql). A app tem de o dizer, e o resto tem de seguir.
const { Banco, ok, fim } = require('./comum');
(async () => { const B = await new Banco().abre(), sv = B.servidor(), p = await B.tel(sv, 102), q = await B.tel(sv, 102, 'Pai');
  await p.evaluate(() => { setS({ name: 'Bia', dob: '2026-01-01' }, true); put({ id: 'gr1', k: 'note', text: 'com fotografia antiga', ts: Date.now(), photo: 'data:image/jpeg;base64,' + 'A'.repeat(100000) }, true); put({ id: 'gr2', k: 'nappy', w: true, ts: Date.now() }, true); });
  await p.evaluate(() => { const f = window.fetch; window.__env = []; window.fetch = (u, o) => { if (/rec_push/.test(String(u && u.url || u))) window.__env.push(o.body); return f(u, o); }; });
  const c = await B.cria(p); await B.entra(q, c); await B.sync(p); await B.sync(q);
  const x = await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = bigHtml(); return { aviso: d.innerText, lista: LS.get('recBig', []), temGrande: recs.has('gr1'), porEnviar: dirty.size, erro: syncSt.err }; }), Q = await q.evaluate(() => [recs.has('gr1'), recs.has('gr2')]);
  ok('o registo grande fica no telemóvel e a app diz que não segue', x.temGrande && x.lista.join() === 'gr1' && /1 registo fica só neste telemóvel/.test(x.aviso), x);
  ok('os outros registos seguem, e a sincronização não fica presa', !Q[0] && Q[1] && x.porEnviar === 0 && !x.erro && sv.ignorados === 0, { Q, ignorados: sv.ignorados });
  const E = (await p.evaluate(() => window.__env)).map(b => JSON.parse(b)), L = E.flatMap(b => b.p_rows);
  ok('para o servidor só vão o identificador, o instante e o texto cifrado', L.length > 0 && L.every(r => Object.keys(r).sort().join() === 'd,id,u') && E.every(b => Object.keys(b).sort().join() === 'p_fam,p_rows,p_wkey') && !/nappy|fotografia|Bia/.test(E.map(b => JSON.stringify(b)).join()), { linhas: L.length, campos: Object.keys(L[0] || {}) });
  await p.evaluate(() => put({ ...recs.get('gr1'), photo: '' }, true)); await B.sync(p); await B.sync(q);
  ok('ao ficar mais pequeno, segue e o aviso desaparece', await q.evaluate(() => recs.has('gr1')) && await p.evaluate(() => bigHtml() === ''));
  // três erros de propósito que passavam (quinto verificador): o cartão verdadeiro, um registo grande dado como enviado e a mudança de família
  const cartao = () => p.evaluate(() => { tab = 'more'; render(true); const d = document.createElement('div'); d.innerHTML = cloudCardHtml(); return (d.querySelector('#rec-big') || {}).textContent || ''; });
  const antes = await cartao(); await p.evaluate(() => put({ ...recs.get('gr2'), note: 'da mãe', photo: 'data:image/jpeg;base64,' + 'A'.repeat(100000) }, true)); await B.sync(p);
  const depois = await cartao(); ok('o cartão da família mostra o aviso quando há um registo grande, e só então', antes === '' && /1 registo fica só neste telemóvel/.test(depois), [antes, depois]);
  const enviado = await p.evaluate(() => cSent(bucketOf(recs.get('gr2'))).gr2 === recs.get('gr2').u); await q.evaluate(() => put({ ...recs.get('gr2'), w: false, d: true }, true)); await B.sync(q); await B.sync(p);
  const g = await p.evaluate(() => { const r = recs.get('gr2'); return [r.note, (r.photo || '').length > 9e4, r.d]; }); ok('o registo que cresceu não é dado como enviado, e junta o que o outro telemóvel mudou', !enviado && g.join() === 'da mãe,true,true', { enviado, g });
  const l = await p.evaluate(() => { const a = LS.get('recBig', []).length; cloudAttach({ ...LS.get('sync', {}) }); return [a, LS.get('recBig', []).length]; }); ok('ao entrar numa família, a lista dos grandes recomeça', l.join() === '1,0', l);
  await fim(B); })().catch(e => { console.error(e); process.exit(2); });
