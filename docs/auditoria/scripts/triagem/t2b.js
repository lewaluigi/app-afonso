const H = require('./h');
(async () => {
  for (const q of ['o que comeu ontem', 'o bebé comeu ontem?', 'ontem o que é que o menino comeu', 'como é que registo um biberão?']) {
    const { b, p, tap, txt, at, w, say, isOpen, recs } = await H.open('2026-12-21T12:36:00');
    await tap('button[data-a=q][data-v=feed]'); await tap('[data-a=bottle][data-v="90"]'); await w(7000); await at('2026-12-22T12:36:00');
    await say(q); console.log('«'+q+'»', (await isOpen()) ? await txt('#sheet') : 'toast: ' + await txt('#toast'));
    const o = p.locator('#sheet button', { hasText: 'Outra coisa' }); if (await o.count()) { await o.first().tap(); await w(); console.log('  Outra coisa ->', await txt('#sheet')); }
    await b.close();
  }
})();
