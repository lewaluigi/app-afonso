// MAE-04/GRA-06 (um só dia), MAE-06 (corte aos 40), GRA-04 (9 meses). Semente por JavaScript.
const H = require('./h'); const { execSync } = require('child_process'); const TMP = process.env.TMPD;
const pdf = async (s, n) => { await s.tap('#nav [data-v=hist]'); await s.tap('[data-a=hsub][data-v=week]');
  const [d] = await Promise.all([s.p.waitForEvent('download'), s.p.locator('[data-a=pdf]').first().tap()]); await d.saveAs(`${TMP}/${n}.pdf`); console.log(execSync(`pdftotext -layout ${TMP}/${n}.pdf -`).toString().replace(/[ ]{3,}/g, '  ').replace(/\n{2,}/g, '\n')); execSync(`pdftoppm -r 60 -jpeg ${TMP}/${n}.pdf ${TMP}/${n}`); };
(async () => {
  let s = await H.open('2026-12-22T14:30:00');
  await s.p.evaluate(() => { const at = (d, h) => new Date(2026, 11, d, h).getTime(); for (let i = 0; i < 8; i++) put(ev('feed', { ts: at(21, 1 + i * 3), m: 'bottle', ml: 100 }), true); put(ev('feed', { ts: at(22, 3), m: 'bottle', ml: 100 }), true); render(); });
  await pdf(s, 'doisdias'); console.log('SEMANA', (await s.txt('#view')).slice(0, 400)); await s.shot('semana-dois-dias'); await s.b.close();
  s = await H.open('2026-12-22T14:30:00');
  await s.p.evaluate(() => { const at = (mo, d, h) => new Date(2026, mo, d, h).getTime(); put(ev('temp', { ts: at(11, 6, 2), c: 39.2 }), true); for (let d = 1; d <= 22; d++) for (const h of [9, 13]) put(ev('med', { ts: at(11, d, h), mid: 'vitd', name: 'Vitamina D' }), true); render(); });
  await s.tap('#nav [data-v=health]'); let t = await s.txt('#view'); console.log('39,2 na lista', t.includes('39,2'), 'linhas', (await s.p.locator('#view .tl li').count()), t.slice(-250));
  await s.p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await s.w(); await s.shot('saude-cortada'); await s.b.close();
  s = await H.open('2026-12-22T14:30:00', { born: '2026-03-20', who: 'Mãe' });
  await s.p.evaluate(() => { const at = (mo, d) => new Date(2026, mo, d, 10).getTime(); const P = o => put(ev('growth', o), true);
    P({ ts: at(2, 20), kg: 3.4 }); P({ ts: at(4, 20), kg: 4.9 }); P({ ts: at(11, 20), kg: 6.35 }); render(); });
  await s.tap('#nav [data-v=health]'); await s.tap('#view [data-a=sub][data-v=growth]').catch(async () => { await s.p.locator('#view button', { hasText: 'Peso' }).first().tap(); await s.w(); });
  console.log('PESO', await s.txt('#view')); await s.shot('crescimento-9m'); await pdf(s, 'nove'); 
  // sem pontos depois dos 6 meses e só medições tardias
  await s.b.close();
  s = await H.open('2026-12-22T14:30:00', { born: '2026-03-20', who: 'Mãe' });
  await s.p.evaluate(() => { put(ev('growth', { ts: new Date(2026, 11, 20).getTime(), kg: 6.35 }), true); render(); });
  await s.tap('#nav [data-v=health]'); await s.p.locator('#view button', { hasText: 'Peso' }).first().tap(); await s.w(); console.log('SO TARDIA', await s.txt('#view')); await pdf(s, 'tardia'); await s.b.close();
})();
