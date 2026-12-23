const fs = require('fs'); const L = require('./lib');
(async () => {
  // A) bebé com 9 meses: medições depois dos 6,5 meses
  let { browser, p } = await L.open({ N: 90, dob: '2026-03-20' });
  await p.tap('#nav [data-v="health"]'); await p.tap('[data-a="sub"][data-v="growth"]');
  console.log('A', (await p.innerText('#view')).replace(/\n+/g, ' ').slice(0, 600)); await L.shot(p, 'idade9m-crescimento', false);
  const b64 = await p.evaluate(() => { const b = buildReport(); let s = ''; for (const c of b) s += String.fromCharCode(c); return btoa(s); });
  fs.writeFileSync(L.CAP + '/idade9m-relatorio.pdf', Buffer.from(b64, 'base64'));
  await p.tap('[data-a="sub"][data-v="log"]'); await L.shot(p, 'idade9m-saude', false);
  await browser.close();
  // B) sugestões, outros separadores, resumo do dia e PDF pelo botão (90 dias)
  ({ browser, p } = await L.open({ N: 90 }));
  await p.tap('#nav [data-v="health"]'); await p.tap('#view .h2row [data-a="totips"]'); console.log('B', (await p.innerText('#view')).replace(/\n+/g, ' ')); await L.shot(p, 'n90-08-sugestoes');
  await p.tap('#nav [data-v="health"]');
  for (const s of ['appts', 'miles', 'stash']) { await p.tap(`[data-a="sub"][data-v="${s}"]`); await L.shot(p, 'n90-11-bebe-' + s, false); }
  await p.tap('#nav [data-v="hist"]'); await p.tap('[data-a="summary"][data-v="day"]'); await L.sheetShot(p, 'n90-05-resumo-dia'); await p.tap('#sheet [data-a="close"]'); await p.waitForTimeout(500);
  await p.tap('[data-a="hsub"][data-v="week"]');
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.tap('[data-a="pdf"]')]); console.log('pdf botão', dl && dl.suggestedFilename());
  await p.tap('#nav [data-v="home"]');
  console.log('daysum', await p.evaluate(() => { const r = document.querySelector('.daysum').getBoundingClientRect(); return [r.top, r.bottom, innerHeight, document.querySelector('#lbar').getBoundingClientRect().top]; }));
  await L.shot(p, 'n90-01-hoje-ecra', false);
  console.log('marcas do dia', await p.evaluate(() => { tab = 'hist'; hsub = 'day'; render(true); return [...document.querySelectorAll('.bar24 i')].slice(0, 30).map(e => { const r = e.getBoundingClientRect(); return e.className + ' ' + r.width.toFixed(1) + 'x' + r.height.toFixed(1); }); }));
  await browser.close();
  // C) sem data de nascimento, sem registos
  ({ browser, p } = await L.open({ N: 0, dob: '' }));
  await p.tap('#nav [data-v="health"]'); await p.tap('[data-a="sub"][data-v="growth"]'); console.log('C', (await p.innerText('#view')).replace(/\n+/g, ' ')); await L.shot(p, 'n0-sem-data-crescimento', false);
  await browser.close();
})();
