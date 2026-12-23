// DAD-02 (sono sobreposto, pela interface) e DAD-01 (apagar + repor JSON)
const H = require('./h'); const TMP = process.env.TMPD; const fs = require('fs');
(async () => {
  let s = await H.open('2026-12-22T15:00:00'); const { p } = s;
  for (const [a, z] of [['08:00', '11:00'], ['09:00', '11:00']]) {
    await s.tap('#nav [data-v=hist]'); await p.locator('#view button', { hasText: 'Adicionar' }).first().tap(); await s.w(); await p.locator('#sheet button', { hasText: /^Sono$/ }).first().tap(); await s.w();
    const i = p.locator('#sheet input[type=datetime-local]'); await i.nth(0).fill('2026-12-22T' + a); await i.nth(1).fill('2026-12-22T' + z); await s.tap('#sheet [data-a=save]'); console.log('toast', await s.txt('#toast'), 'aberta', await s.isOpen()); await s.w(7000);
  }
  console.log((await s.txt('#view')).slice(0, 500)); await s.shot('sono-sobreposto');
  await s.tap('#nav [data-v=home]'); console.log((await s.txt('#view')).slice(0, 500));
  await s.b.close();
  s = await H.open('2026-12-22T15:00:00'); const q = s.p;
  await s.tap('button[data-a=q][data-v=feed]'); await s.tap('[data-a=bottle][data-v="90"]'); await s.w(7000);
  const data = async () => { await s.tap('#hdr button'); await s.tap('[data-a=msub][data-v=data]'); };
  await data();
  const [d] = await Promise.all([q.waitForEvent('download'), q.locator('button', { hasText: 'Exportar JSON' }).first().tap()]); await d.saveAs(TMP + '/b.json');
  await s.tap('#nav [data-v=home]'); await q.locator('.tl li', { hasText: '90 ml' }).first().tap(); await s.w(); await s.tap('#sheet [data-a=del]'); await s.w(7000);
  await data();
  const [fc] = await Promise.all([q.waitForEvent('filechooser', { timeout: 5000 }), q.locator('text=Importar JSON').first().tap()]); await fc.setFiles(TMP + '/b.json'); await s.w(1200);
  console.log('import:', await s.txt('#toast'), (await s.isOpen()) ? await s.txt('#sheet') : '');
  console.log(JSON.stringify((await s.recs()).map(r => ({ ml: r.ml, x: r.x })))); await s.b.close();
})();
