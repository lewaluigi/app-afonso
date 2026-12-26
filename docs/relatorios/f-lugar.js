// RAIZ=<repositório> LENTO=<vezes mais lento> node docs/relatorios/f-lugar.js · repete só o princípio de dois_lugares e regista a ordem: limpeza tardia da app contra a marca do teste
const L = require(process.env.RAIZ + '/tests/assistente/salvar2/lib.js'); const lento = +process.env.LENTO || 1;
L.corre({ async ordem() { for (const extra of [-60, 0, 60]) { const p = await L.doisBebes(0, 10, 40); await L.copia(p); await L.vai(p, '');
  await p.evaluate(() => { window.__o = []; const w = Storage.prototype.removeItem, s = Storage.prototype.setItem; Storage.prototype.removeItem = function (k) { if (k === 'bt2:buckets') __o.push(['limpa', Math.round(performance.now())]); return w.call(this, k); }; Storage.prototype.setItem = function (k, v) { if (k === 'bt2:buckets') __o.push(['marca do teste', Math.round(performance.now())]); return s.call(this, k, v); }; });
  if (lento > 1) { const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: lento }); }
  await p.evaluate(() => EXTRA_ACTIONS.babydelok({ v: '2' })); await p.waitForTimeout(1500 + extra); await p.evaluate(() => localStorage.setItem('bt2:buckets', '["core"]')); await p.waitForTimeout(400);
  const r = await p.evaluate(() => ({ ordem: __o, livre: profFree() })); console.log('espera', 1500 + extra, JSON.stringify(r)); await p.context().close(); } } });
