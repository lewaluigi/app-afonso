// AVO-02/03/05 e MAE-02 frases de ontem e ajuda
const H = require('./h');
(async () => {
  const { b, p, tap, txt, shot, at, w, recs, say, close, isOpen } = await H.open('2026-12-21T12:36:00');
  await tap('button[data-a=q][data-v=feed]'); await tap('[data-a=bottle][data-v="90"]'); await w(7000);
  await at('2026-12-22T12:36:00');
  const n0 = (await recs()).length;
  for (const q of ['o que o bebé comeu ontem?', 'o que é que ele comeu ontem?', 'o que comeu ontem', 'ajuda', 'preciso de ajuda']) {
    await say(q); console.log('«'+q+'»', (await isOpen()) ? await txt('#sheet') : 'toast: ' + await txt('#toast')); await shot('q-' + q.replace(/[^a-z]+/gi, '-').slice(0, 30)); await close(); await w(6500);
  }
  await say('mostra o que comeu ontem'); console.log('S1', await txt('#sheet'));
  const sim = p.locator('#sheet button', { hasText: /^Sim, às/ }); if (await sim.count()) { await sim.first().tap(); await w(); }
  console.log('S2', await txt('#sheet')); await shot('pergunta-vira-registo');
  await p.locator('#sheet button', { hasText: /^Guardar$/ }).first().tap(); await w(900); console.log('toast', await txt('#toast'), 'aberta', await isOpen(), isNaN(n0)); 
  console.log('novos', JSON.stringify((await recs()).filter(r => r.k === 'feed' && r.m !== 'bottle')));
  await b.close();
})();
