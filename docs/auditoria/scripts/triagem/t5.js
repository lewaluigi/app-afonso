// MAE-01..06, GRA-01..07 (semente por JavaScript com put(ev()), perguntas e PDF pela interface)
const H = require('./h'); const { execSync } = require('child_process');
const TMP = process.env.TMPD || '/tmp';
const ask = async (s, q) => { await s.say(q); const o = await s.isOpen(); console.log('### ' + q + ' => ' + (o ? (await s.txt('#sheet')).slice(0, 330) : 'toast: ' + await s.txt('#toast'))); await s.shot('p-' + q.replace(/[^a-z0-9]+/gi, '-').slice(0, 30)); await s.close(); await s.w(400); };
const pdf = async (s, n) => { await s.tap('#nav [data-v=hist]'); await s.tap('[data-a=hsub][data-v=week]'); console.log('SEMANA', (await s.txt('#view')).slice(0, 600)); await s.shot(n + '-semana');
  const [d] = await Promise.all([s.p.waitForEvent('download'), s.p.locator('[data-a=pdf]').first().tap()]); await d.saveAs(`${TMP}/${n}.pdf`); console.log(execSync(`pdftotext -layout ${TMP}/${n}.pdf -`).toString().replace(/[ ]{3,}/g, '  ')); execSync(`pdftoppm -r 60 -jpeg ${TMP}/${n}.pdf ${TMP}/${n}`); };
(async () => {
  const s = await H.open('2026-12-22T14:30:00', { born: '2026-10-01', who: 'Mãe' }); const { p } = s;
  await p.evaluate(() => { const at = (d, h, m = 0) => new Date(2026, 11, d, h, m).getTime(), P = (k, o) => put(ev(k, o), true);
    for (let d = 15; d <= 22; d++) for (let h = 1; h < (d == 22 ? 12 : 23); h += 3) P('feed', { ts: at(d, h), m: 'bottle', ml: 100 });
    for (const [d, h, c] of [[5, 3, 38.4], [6, 2, 39.2], [20, 4, 38.3], [21, 8, 36.7]]) P('temp', { ts: at(d, h), c });
    for (const [d, h] of [[5, 4], [5, 15], [5, 22], [6, 3], [6, 20], [20, 5]]) P('med', { ts: at(d, h), name: 'Paracetamol', dose: '0,6 ml' });
    for (let d = 1; d <= 22; d++) P('med', { ts: at(d, 9), mid: 'vitd', name: 'Vitamina D' }); render(); });
  await s.w(800);
  for (const q of ['Que febre teve no último mês?', 'Teve febre no último mês?', 'Que medicamentos tomou no último mês?', 'Quantas vezes dei paracetamol este mês?', 'Quando foi o último paracetamol?', 'Quantos ml de biberão nos últimos 7 dias?']) await ask(s, q);
  await pdf(s, 'mes');
  await s.tap('#nav [data-v=health]'); let t = await s.txt('#view'); console.log('SAUDE', t.length, 'tem 06/12', t.includes('06/12'), 'tem 39,2', t.includes('39,2'), 'ver mais', /ver mais/i.test(t), '|', t.slice(-300)); await s.shot('saude-topo');
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await s.w(); await s.shot('saude-fim');
  await s.tap('#nav [data-v=hist]'); console.log('DIARIO', (await s.txt('#view')).slice(0, 800));
  console.log(s.err); await s.b.close();
})();
