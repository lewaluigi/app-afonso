'use strict';
const { mede } = require('./medir');
const { avalia } = require('./avaliar');
const { NOW } = require('./ler');
const assert = require('node:assert/strict');

/* Verificar também o alimento literal, ausente do campo food nas frases originais. */
(async () => {
  for (const set of ['trabalho', 'reserva']) {
    const { out, errs } = await mede(['pt', 'br'].map(l => __dirname + '/refeicao-' + set + '-' + l + '.jsonl'));
    assert.deepEqual(errs, []);
    assert.equal(out.length, 15);
    console.log(set, 'original', out.filter(x => x.n === 'certa').length, '/', out.length);
    for (const { e, r } of out) {
      const food = /comeu (.+?) às/.exec(e.f)[1];
      const result = avalia({ ...e, r: [{ ...e.r[0], food }, e.r[1]] }, r, NOW);
      assert.equal(result.n, 'certa', e.f + ' ' + result.errs);
      assert.deepEqual(result.grave, []);
    }
    console.log(set, 'com alimento', out.length);
  }
  process.exit(0);
})().catch(err => { console.error(err); process.exit(1); });
