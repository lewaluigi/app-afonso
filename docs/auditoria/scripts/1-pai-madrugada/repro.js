// Reprodução em contexto limpo dos achados PAI. Servir web-beta/ em 127.0.0.1:8901; NODE_PATH=/opt/node-tools/node_modules node repro.js
const { chromium } = require('playwright');
const OUT = require('path').join(__dirname, '../../capturas/1-pai-madrugada/');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' });
  await ctx.route('**/*', r => new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort());
  const p = await ctx.newPage(); await p.clock.install({ time: new Date('2026-12-21T02:00:00') });
  await p.goto('http://127.0.0.1:8901/'); await p.waitForTimeout(800);
  const tap = async s => { await p.locator(s).first().tap({ timeout: 4000 }); await p.waitForTimeout(600); };
  const txt = async s => (await p.locator(s).innerText()).replace(/\n+/g, ' | ');
  const shot = n => p.screenshot({ path: OUT + n + '.jpg', type: 'jpeg', quality: 80 });
  const ff = async ms => { await p.clock.fastForward(ms); await p.waitForTimeout(500); };
  const dawn = async () => { await tap('#hdr button'); await tap('[data-a=msub][data-v=phone]'); await tap('[data-a=dawn]'); };
  await p.locator('#sheet input').nth(0).fill('Bebé A'); await p.locator('#sheet input').nth(1).fill('2026-11-10'); await tap('[data-a=setme][data-v=Pai]');
  // fralda: xixi às 02:00, cocó 3 horas depois
  await tap('button[data-a=q][data-v=nappy]'); await tap('[data-a=nappy][data-v=w]'); await ff(3 * 3600e3);
  await tap('button[data-a=q][data-v=nappy]'); await tap('[data-a=nappy][data-v=d]'); await ff(8000);
  console.log('normal:', await txt('button.tile[data-v=nappy]'));
  console.log('folga Perguntar:', await p.evaluate(() => document.querySelector('.askbtn').getBoundingClientRect().top - document.querySelector('.quick').getBoundingClientRect().bottom));
  await dawn(); console.log('madrugada:', await txt('button.tile[data-v=nappy]')); await shot('r1-fralda-madrugada');
  // apagar na folha de edição
  await tap('button[data-a=q][data-v=feed]'); await tap('[data-a=bottle][data-v="90"]'); await tap('#toast [data-a=edit]');
  const g = await p.locator('#sheet [data-a=save]').boundingBox(), d = await p.locator('#sheet [data-a=del]').boundingBox(); console.log('folga Guardar-Apagar px:', d.x - g.x - g.width);
  await tap('#sheet [data-a=del]'); await ff(1500);
  console.log('toast:', await txt('#toast'), 'botões:', await p.locator('#toast button').count()); await shot('r2-apagar-sem-anular');
  await p.reload(); await p.waitForTimeout(900); console.log('depois de reabrir:', await txt('#view'));
  // deslizar: Anular só 6 s; Editar sem efeito
  await tap('[data-a=dawn]');
  const li = p.locator('.tl li').first(); await li.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 250)); await p.waitForTimeout(400);
  const bb = await li.boundingBox(), c = await ctx.newCDPSession(p), y = bb.y + bb.height / 2;
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 300, y }] });
  for (let x = 280; x >= 60; x -= 20) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(900);
  console.log('toast deslizar:', await txt('#toast')); await tap('#toast [data-a=edit]');
  console.log('folha aberta depois de Editar:', await p.evaluate(() => document.body.classList.contains('open')), 'toast visível:', await p.evaluate(() => document.querySelector('#toast').classList.contains('on'))); await shot('r3-editar-sem-efeito');
  await ff(7000); console.log('toast visível após 7 s:', await p.evaluate(() => document.querySelector('#toast').classList.contains('on')));
  // cronómetro de peito com dois algarismos de minutos, lado direito
  await p.evaluate(() => scrollTo(0, 0)); await tap('button[data-a=q][data-v=feed]'); await tap('[data-a=breast][data-v=R]'); await ff(20 * 60e3); await p.evaluate(() => scrollTo(0, 0)); await shot('r4-cronometro-partido');
  console.log('linhas do cronómetro:', await p.evaluate(() => { const e = document.querySelector('.run b'); return Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)); }));
  await tap('.run [data-a=stopfeed]');
  await tap('button[data-a=q][data-v=temp]'); console.log('aviso anterior por cima da folha:', await p.evaluate(() => { const t = document.querySelector('#toast'), e = document.querySelector('[data-a=tset][data-v="38"]').getBoundingClientRect(), h = document.elementFromPoint(e.x + e.width / 2, e.y + e.height / 2); return t.classList.contains('on') + ' tapa 38,0: ' + t.contains(h) + ' (' + t.innerText.replace(/\n/g, ' ') + ')'; })); await shot('r6-aviso-tapa-temperatura'); await tap('#sheet [data-a=close]'); await ff(7000);
  // febre: botões de chamada na folha
  await tap('button[data-a=q][data-v=temp]'); await tap('[data-a=tset][data-v="38"]'); await tap('[data-a=tsave]'); await p.waitForTimeout(500);
  console.log('Ligar 112 na folha, y =', Math.round((await p.locator('#sheet a[href="tel:112"]').boundingBox()).y), 'de 844'); await shot('r5-febre-folha');
  await tap('#sheet [data-a=close]'); await ff(7000); await dawn(); await tap('button[data-a=q][data-v=feed]'); await tap('[data-a=breast][data-v=R]'); await ff(20 * 60e3); await p.evaluate(() => scrollTo(0, 0));
  console.log('cronómetro madrugada (altura do número, tamanho da letra):', await p.evaluate(() => { const e = document.querySelector('.run b'); return [e.innerText, e.getBoundingClientRect().height, getComputedStyle(e).fontSize, e.getBoundingClientRect().width]; }));
  await shot('r7-cronometro-madrugada');
  console.log('mosaico Fralda, topo:', Math.round((await p.locator('button.tile[data-v=nappy]').boundingBox()).y), 'de 844');
  await b.close();
})();
