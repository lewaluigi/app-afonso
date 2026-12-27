'use strict';
/* Verificador independente da 106: servidor, telemóvel e leitura do ecrã. Dados inventados. APP=<pasta> escolhe a app. */
const L = require('../../../tests/assistente/desenho/lib.js'), { chromium } = require('playwright');
const read = p => p.evaluate(() => {
  const cl = s => String(s || '').replace(/[\u2060\u200b]/g, '').replace(/\s+/g, ' ').trim(), o = {};
  for (const c of document.querySelectorAll('.grc[data-gr]')) {
    const id = c.dataset.gr, svg = c.querySelector('svg.gr');
    const taps = GR[id].map((q, i) => { if (q.no) return null; grPick(c.querySelector('.grv'), i); return cl(c.querySelector('.grr').textContent); });
    o[id] = { h: cl(c.querySelector('h3').textContent), big: cl((c.querySelector('.grn') || {}).textContent), sub: cl((c.querySelector('.grs') || {}).textContent), leg: [...c.querySelectorAll('.legend span')].map(x => cl(x.textContent)), aria: cl(svg.getAttribute('aria-label')), top: [...svg.querySelectorAll('text.v')].map(x => cl(x.textContent)), rows: [...c.querySelectorAll('.grt tbody tr')].map(r => [...r.children].map(x => cl(x.textContent))), taps, dose: [...c.querySelectorAll('.dose > li')].map(x => cl(x.textContent)) };
  }
  grReset(); return o;
});
module.exports = { ...L, chromium, read };
