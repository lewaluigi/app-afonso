// apagar na folha; madrugada/fralda
const H = require('./h');
(async () => {
  const { b, p, tap, txt, shot, at, w, recs, close } = await H.open('2026-12-22T02:00:00');
  await tap('button[data-a=q][data-v=nappy]'); await tap('[data-a=nappy][data-v=w]'); await w(7000);
  await at('2026-12-22T05:00:00'); await tap('button[data-a=q][data-v=nappy]'); await tap('[data-a=nappy][data-v=d]'); await w(7000);
  console.log('normal', await txt('button.tile[data-v=nappy]'));
  await tap('#hdr button'); console.log('mais', await txt('#view, #sheet'));
  await tap('[data-a=msub][data-v=phone]'); await tap('[data-a=dawn]'); await w(800);
  console.log('dawn', await txt('button.tile[data-v=nappy]')); console.log('view', await txt('#view')); await shot('madrugada-fralda');
  await tap('[data-a=dawn]'); await w(500);
  // apagar
  await tap('button[data-a=q][data-v=feed]'); await tap('[data-a=bottle][data-v="90"]'); await w(7000);
  await p.locator('.tl li', { hasText: '90 ml' }).first().tap(); await w(); console.log('folha', await txt('#sheet')); await shot('apagar-folha');
  await tap('#sheet [data-a=del]'); await w(400); console.log('toast', await txt('#toast'), await p.locator('#toast button').count(), 'sheet aberta', await p.evaluate(() => document.body.classList.contains('open'))); await shot('apagar-toast');
  console.log((await recs()).filter(r => r.ml).map(r => ({ ml: r.ml, x: r.x })));
  await p.reload(); await w(900); console.log('reload', await txt('#view'));
  await tap('#hdr button'); console.log('mais', await txt('#view, #sheet'));
  await tap('[data-a=msub][data-v=data]').catch(e=>console.log('sem data')); console.log('dados', await txt('body'));
  await b.close();
})();
