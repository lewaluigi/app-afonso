'use strict';
const { T, abre } = require('./ler');
const { abreF } = require('./medir');
const assert = require('node:assert/strict');

(async () => {
  const site = await T.site(T.APP), browser = await T.chromium.launch();
  let total = 0;
  for (const l of ['pt', 'br', 'en', 'es', 'fr']) {
    for (const set of ['trabalho', 'reserva']) {
      for (const e of abreF(__dirname + '/hora-' + set + '-' + l + '.jsonl')) {
        const p = await abre(browser, site.url, l === 'br' ? 'pt-BR' : l);
        await p.evaluate(f => { lgSubmit(f, true); }, e.f);
        const result = await p.evaluate(() => {
          const meds = () => [...recs.values()].filter(r => r.k === 'med' && !r.x);
          const click = a => document.querySelector('#sheet [data-a="' + a + '"]').click();
          click('lgsave');
          const time = document.querySelector('#mdtime').value;
          const before = meds().length;
          click('mdnodose');
          click('mdok');
          return [before, time, meds().map(r => new Date(r.ts).toTimeString().slice(0, 5))];
        });
        const expected = e.r[0].at.padStart(5, '0');
        assert.deepEqual(result, [0, expected, [expected]], e.f + ' ' + JSON.stringify(result));
        await p.context().close();
        total++;
      }
    }
  }
  console.log(total + ' tomas confirmadas à hora dita');
  process.exit(0);
})().catch(err => { console.error(err); process.exit(1); });
