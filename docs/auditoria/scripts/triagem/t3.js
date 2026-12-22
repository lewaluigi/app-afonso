// AVO-04 peito de outra hora; AVO-06 ajuda
const H = require('./h');
(async () => {
  const { b, p, tap, txt, at, w, recs, shot, close } = await H.open('2026-12-22T15:00:00');
  await tap('text=Mais registos'); console.log(await txt('#sheet'));
  await p.locator('#sheet button', { hasText: 'outra hora' }).first().tap(); await w(); console.log('A', await txt('#sheet'));
  await p.locator('#sheet button', { hasText: /^Peito$/ }).first().tap(); await w(); console.log('B', await txt('#sheet'));
  console.log(await p.evaluate(() => [...document.querySelectorAll('#sheet input, #sheet button')].map(e => [e.tagName, e.name || e.id || e.innerText.slice(0, 12), e.type, e.value, Math.round(e.getBoundingClientRect().top)].join(':'))));
  await shot('peito-outra-hora-100');
  const s = await (await p.context().newCDPSession(p)); await s.send('Page.enable'); await s.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } }); await w(800);
  await p.locator('#sheet input[type="datetime-local"]').first().fill('2026-12-21T14:00'); await w();
  await p.evaluate(() => { const e = document.querySelector('#sheet'); e.scrollTop = 0; e.querySelectorAll('*').forEach(x => x.scrollTop = 0); });
  console.log(await p.evaluate(() => [...document.querySelectorAll('#sheet input, #sheet [data-a=save]')].map(e => [e.name || e.id || e.innerText.slice(0, 12), e.value, Math.round(e.getBoundingClientRect().top)].join(':'))));
  await shot('peito-outra-hora-200');
  await p.locator('#sheet [data-a=save]').tap(); await w(900); console.log('toast', await txt('#toast'));
  console.log(JSON.stringify(await recs()));
  await s.send('Page.setFontSizes', { fontSizes: { standard: 16, fixed: 13 } }); await w(7000); await close();
  await tap('#hdr button'); await tap('[data-a=msub][data-v=help]'); console.log('AJUDA', await txt('#view, #sheet')); await shot('pagina-ajuda');
  await tap('#hdr button');
  console.log(await p.evaluate(() => document.body.innerText.slice(0, 1500)));
  const q = p.locator('text=O que esta app faz'); if (await q.count()) { await q.first().tap(); await w(); console.log('FAZ', await txt('body')); await shot('o-que-faz'); }
  await b.close();
})();
