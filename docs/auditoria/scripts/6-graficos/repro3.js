// 2.ª reprodução: crescimento depois dos 6,5 meses (semente de 7 dias), nascimento 20/03/2026
const L = require('./lib');
(async () => {
  let { browser, p } = await L.open({ N: 7, dob: '2026-03-20' });
  await p.tap('#nav [data-v="health"]'); await p.tap('[data-a="sub"][data-v="growth"]'); await p.waitForTimeout(1500);
  console.log((await p.innerText('#view')).replace(/\n+/g, ' ').slice(0, 700));
  await L.shot(p, 'repro-9m-crescimento', false);
  const b64 = await p.evaluate(() => { const b = buildReport(); let s = ''; for (const c of b) s += String.fromCharCode(c); return btoa(s); });
  require('fs').writeFileSync(L.CAP + '/repro-9m-relatorio.pdf', Buffer.from(b64, 'base64'));
  await browser.close();
  // Paracetamol no PDF e no resumo; resumo de um dia passado
  ({ browser, p } = await L.open({ N: 90 }));
  await p.tap('#nav [data-v="hist"]'); for (let i = 0; i < 30; i++) await p.tap('[data-a="day"][data-v="-1"]');
  await p.tap('[data-a="summary"][data-v="day"]'); await p.waitForTimeout(500); console.log((await p.innerText('#sheet')).slice(0, 700)); await L.sheetShot(p, 'n90-12-resumo-dia-passado');
  await browser.close();
  ({ browser, p } = await L.open({ N: 0 }));
  await p.tap('#nav [data-v="health"]'); await p.tap('[data-a="sub"][data-v="growth"]'); await p.waitForTimeout(2500);
  console.log('n0 circulos', await p.evaluate(() => [...document.querySelectorAll('svg.chart circle')].map(c => c.getAttribute('cx') + ',' + c.getAttribute('cy') + ' op ' + getComputedStyle(c).opacity)));
  await L.shot(p, 'n0-07-crescimento-kg', false);
  await browser.close();
})();
