const fs = require('fs'); const L = require('./lib');
const Q = ['Quanto comeu hoje?', 'Quanto comeu ontem?', 'Quantos ml de biberão nos últimos 7 dias?', 'Quanto comeu esta semana?', 'Quanto dormiu hoje?', 'Quanto dormiu ontem?', 'Quanto dormiu esta noite?', 'Está a dormir mais?', 'Quantas fraldas hoje?', 'Quantas fraldas por dia?', 'De quanto em quanto tempo come?', 'Qual é o intervalo entre refeições?', 'Quando é a próxima refeição?', 'Quanto pesa?', 'Quanto cresceu no último mês?', 'O peso está normal?', 'Qual foi a última temperatura?', 'Teve febre no último mês?', 'Que medicamentos tomou no último mês?', 'Quando foi o último paracetamol?', 'Quantas vezes tomou paracetamol esta semana?', 'Já dei a vitamina D?'];
const CAPQ = { 'Quanto comeu hoje?': 'comeu-hoje', 'Quanto dormiu ontem?': 'dormiu-ontem', 'Quantas fraldas por dia?': 'fraldas-dia', 'Qual é o intervalo entre refeições?': 'intervalo', 'Quanto cresceu no último mês?': 'cresceu', 'Teve febre no último mês?': 'febre-mes', 'Que medicamentos tomou no último mês?': 'meds-mes', 'Quantas vezes tomou paracetamol esta semana?': 'paracetamol', 'Quanto pesa?': 'peso', 'Quantos ml de biberão nos últimos 7 dias?': 'ml-7d' };
(async () => {
  const N = +process.argv[2];
  const { browser, p, err } = await L.open({ N });
  const out = {};
  await p.tap('.askbtn');
  for (const q of Q) {
    await p.fill('#askq2', q); await p.tap('[data-a="asksend"]'); await p.waitForTimeout(450);
    const card = p.locator('#sheet .askans').last();
    out[q] = (await card.innerText()).replace(/\n+/g, ' | ');
    if (CAPQ[q] && (N === 90 || N === 0 && /comeu|peso|febre/.test(CAPQ[q]))) { await card.evaluate(e => e.scrollIntoView({ block: 'start' })); await L.sheetShot(p, `n${N}-10-perguntar-${CAPQ[q]}`); }
  }
  console.log(JSON.stringify(out, null, 1), err); await browser.close();
})();
