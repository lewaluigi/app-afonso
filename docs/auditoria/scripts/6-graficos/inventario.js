const fs = require('fs'), path = require('path');
const L = require('./lib');
(async () => {
  const N = +process.argv[2];
  const { browser, p, R, ext, err } = await L.open({ N });
  const out = { N, registos: R.length };
  const txt = async () => (await p.innerText('#view')).replace(/\n+/g, ' | ');
  const sheet = async () => (await p.innerText('#sheet')).replace(/\n+/g, ' | ');
  out.hoje = await txt(); await L.shot(p, `n${N}-01-hoje`);
  await p.tap('#nav [data-v="hist"]'); out.dia = (await txt()).slice(0, 700); await L.shot(p, `n${N}-02-diario-dia`, N < 1);
  await p.tap('[data-a="hsub"][data-v="clock"]'); out.relogio = await txt(); await L.shot(p, `n${N}-03-diario-relogio`);
  await p.tap('[data-a="hsub"][data-v="week"]'); out.semana = await txt(); await L.shot(p, `n${N}-04-diario-semana`);
  await p.tap('[data-a="summary"][data-v="week"]'); out.resumoSemana = await sheet(); await L.sheetShot(p, `n${N}-05-resumo-semana`);
  await p.tap('#sheet [data-a="close"]');
  await p.tap('#nav [data-v="health"]'); out.saude = (await txt()).slice(0, 900); await L.shot(p, `n${N}-06-bebe-saude`, N < 2);
  await p.tap('[data-a="sub"][data-v="growth"]');
  for (const k of ['kg', 'cm', 'hc']) { await p.tap(`[data-a="gtab"][data-v="${k}"]`); out['cresc_' + k] = (await txt()).slice(0, 700); await L.shot(p, `n${N}-07-crescimento-${k}`); }
  if (await p.$('#view [data-a="totips"]')) { await p.tap('[data-a="sub"][data-v="log"]'); await p.tap('#view [data-a="totips"]'); out.sugestoes = await txt(); await L.shot(p, `n${N}-08-sugestoes`); }
  out.summaryDay = await p.evaluate(() => summaryText('day'));
  out.summaryWeek = await p.evaluate(() => summaryText('week'));
  out.share = await p.evaluate(() => shareText());
  const b64 = await p.evaluate(() => { const b = buildReport(); let s = ''; for (const c of b) s += String.fromCharCode(c); return btoa(s); });
  fs.writeFileSync(path.join(L.CAP, `n${N}-09-relatorio.pdf`), Buffer.from(b64, 'base64'));
  out.calc = [...Array(8)].map((_, d) => ({ d, ...L.stats(R, d) }));
  out.app = await p.evaluate(() => [...Array(8)].map((_, i) => { const s = dayStats(addDays(day0(Date.now()), -i)); return { d: i, feeds: s.feeds, breast: s.breast, bMin: s.breastMin, bottle: s.bottle, ml: s.ml, sleepMin: Math.round(s.sleep / 6e4), wet: s.wet, dirty: s.dirty }; }));
  out.ext = ext; out.err = err;
  fs.writeFileSync(`/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/inv${N}.json`, JSON.stringify(out, null, 1));
  console.log(N, 'ok', err, ext.length);
  await browser.close();
})();
