'use strict';
const { mede } = require('./medir');
const assert = require('node:assert/strict');

/* A frase não determina onde acabam os minutos. Exigir as duas dúvidas em simultâneo. */
(async () => {
  for (const set of ['trabalho', 'reserva']) {
    const { out, errs } = await mede([__dirname + '/relogio-' + set + '-es.jsonl']);
    assert.equal(out.length, 15);
    assert.deepEqual(errs, []);
    let ok = 0;
    for (const x of out) {
      const [m] = x.r.recs;
      if (x.r.recs.length === 1 && m.k === 'med' && m.name === 'Paracetamol' &&
          m._hv?.f === 'ml' && m._hq?.why === 'which' && !x.r.gravou.length) ok++;
      else console.log(x.e.f, x.r.recs);
    }
    console.log(set, ok, '/', out.length);
    assert.equal(ok, out.length);
  }
  process.exit(0);
})().catch(err => { console.error(err); process.exit(1); });
