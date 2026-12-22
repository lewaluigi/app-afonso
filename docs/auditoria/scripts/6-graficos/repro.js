// 2.ª reprodução: app vazia, tudo registado pela interface, contexto limpo
const L = require('./lib');
(async () => {
  const { browser, p, err } = await L.open({ N: 0 });
  const close = async () => { if (await p.evaluate(() => document.body.classList.contains('open'))) await p.tap('#sheet [data-a="close"]'); await p.waitForTimeout(500); };
  const temp = async v => { await p.tap('.tile[data-v="temp"]'); await p.fill('#tv', v); await p.tap('[data-a="tsave"]'); await p.waitForTimeout(900); };
  const at = async h => p.clock.setFixedTime(L.NOW - h * L.H);
  await at(10); await temp('38,6'); await close();
  await at(9); await p.tap('#nav [data-v="health"]'); await p.tap('#view [data-a="q"][data-v="med"]'); await p.tap('#sheet [data-a="new"][data-v="med"]');
  await p.fill('#sheet [name="name"]', 'Paracetamol'); await p.tap('#sheet [data-a="save"]'); await p.waitForTimeout(900);
  await at(4); await p.tap('#view [data-a="q"][data-v="med"]'); await p.tap('#sheet [data-a="given"]'); await p.waitForTimeout(900);
  await at(2); await p.tap('#nav [data-v="home"]'); await p.waitForTimeout(500); await temp('36,8'); await at(0); await p.waitForTimeout(500);
  await p.tap('.askbtn');
  for (const [q, n] of [['Quando foi o último paracetamol?', 'ultimo-paracetamol'], ['Quantas vezes tomou paracetamol esta semana?', 'vezes-paracetamol'], ['Teve febre no último mês?', 'febre'], ['Que medicamentos tomou no último mês?', 'medicamentos']]) {
    await p.fill('#askq2', q); await p.tap('[data-a="asksend"]'); await p.waitForTimeout(600);
    const c = p.locator('#sheet .askans').last(); console.log((await c.innerText()).replace(/\n+/g, ' | '));
    await c.evaluate(e => e.scrollIntoView({ block: 'start' })); await L.sheetShot(p, 'repro-ui-' + n);
  }
  console.log(err); await browser.close();
})();
