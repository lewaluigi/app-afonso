// 2.ª reprodução dos totais: semente de 8 dias, contexto limpo, "últimos 7 dias" e médias
const L = require('./lib');
(async () => {
  const { browser, p, R, err } = await L.open({ N: 8 });
  const S = d => L.stats(R, d);
  const sum = (a, b, k) => [...Array(b - a)].reduce((n, _, i) => n + S(a + i)[k], 0);
  console.log('ml hoje+6', sum(0, 7, 'ml'), 'ml hoje+7', sum(0, 8, 'ml'), 'refeições hoje+6', sum(0, 7, 'feeds'));
  console.log('média 6 dias completos (ml, refeições)', sum(1, 7, 'ml') / 6, sum(1, 7, 'feeds') / 6, 'média 7 completos', sum(1, 8, 'ml') / 7);
  await p.tap('.askbtn'); await p.fill('#askq2', 'Quantos ml de biberão hoje?'); await p.tap('[data-a="asksend"]'); await p.waitForTimeout(600);
  await p.locator('#sheet [data-a="askp"][data-v="7d"]').last().tap(); await p.waitForTimeout(600);
  const c = p.locator('#sheet .askans').last(); console.log((await c.innerText()).replace(/\n+/g, ' | '));
  await c.evaluate(e => e.scrollIntoView({ block: 'start' })); await L.sheetShot(p, 'repro-8dias-ultimos7');
  await p.tap('#sheet [data-a="close"]'); await p.waitForTimeout(500);
  await p.tap('#nav [data-v="hist"]'); await p.tap('[data-a="hsub"][data-v="week"]'); await p.waitForTimeout(500);
  console.log((await p.innerText('#view')).replace(/\n+/g, ' '));
  console.log(err); await browser.close();
})();
