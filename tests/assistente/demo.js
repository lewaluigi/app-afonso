'use strict';
/* Dados de demonstração, sempre iguais (gerador com semente): bebés de 3 semanas, 4 meses e 9 meses.
   demo(idade em dias, agora) devolve { recs, settings, dob, list }, com list(k) igual à da app (mais recente primeiro, sem apagados). */
const H = 3600e3, MIN = 60e3, DAY = 864e5;
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function demo(age, now, seed) {
  const r = rng(seed || age * 7 + 1), recs = [], id = () => 'd' + recs.length;
  const t0 = new Date(now); t0.setHours(0, 0, 0, 0);
  const dob = t0.getTime() - age * DAY, start = Math.max(dob, t0.getTime() - 21 * DAY); // três semanas de registos, no máximo
  const add = o => { recs.push({ id: id(), ...o }); return recs[recs.length - 1]; };
  const young = age < 60, solids = age >= 180, bottle = age >= 90;
  // sono: noite das 20h às 6h30 com despertares (mais curtos nos mais velhos), sestas de dia
  for (let d = start; d < now; d += DAY) {
    const day = new Date(d); day.setHours(0, 0, 0, 0); const D0 = day.getTime();
    const wakes = young ? 3 : age < 200 ? 2 : 1;
    let t = D0 - DAY + 20 * H + r() * 40 * MIN; const end = D0 + 6.5 * H + r() * 40 * MIN;
    const seg = (end - t) / (wakes + 1);
    for (let i = 0; i <= wakes; i++) { const a = t, b = Math.min(t + seg - 25 * MIN, end); if (b > a && a < now && a >= start) add({ k: 'sleep', ts: a, end: Math.min(b, now) > a ? (b <= now ? b : undefined) : undefined, type: 'night' }); t += seg; }
    const naps = young ? 5 : age < 200 ? 3 : 2;
    for (let i = 0; i < naps; i++) { const a = D0 + (8.5 + i * (10 / naps)) * H + r() * 30 * MIN, len = (young ? 50 : 70) * MIN + r() * 40 * MIN; if (a < now && a >= start) add({ k: 'sleep', ts: a, end: a + len <= now ? a + len : undefined, type: 'nap' }); }
    // refeições
    const feeds = young ? 9 : age < 200 ? 7 : 5, gap = 24 / feeds;
    for (let i = 0; i < feeds; i++) {
      const a = D0 + (i * gap + r() * 0.6) * H; if (a >= now || a < start) continue;
      if (!bottle || i % 3 === 0 && age < 270) { const m = Math.round(8 + r() * 12), L = r() < 0.5; add({ k: 'feed', m: 'breast', ts: a, end: a + m * MIN, lm: L ? m : 0, rm: L ? 0 : m, s0: L ? 'L' : 'R', s1: L ? 'L' : 'R' }); }
      else add({ k: 'feed', m: 'bottle', ts: a, ml: Math.round((age < 150 ? 120 : 180) + r() * 40), milk: 'formula' });
    }
    if (solids) for (const h of [12, 18.5]) { const a = D0 + h * H; if (a < now && a >= start) add({ k: 'feed', m: 'solid', ts: a, food: 'sopa' }); }
    // fraldas
    const nap = young ? 8 : 6;
    for (let i = 0; i < nap; i++) { const a = D0 + (1 + i * (22 / nap) + r()) * H; if (a >= now || a < start) continue; const dirty = r() < (young ? 0.45 : 0.25); add({ k: 'nappy', ts: a, w: 1, d: dirty ? 1 : 0, ...(dirty ? { col: young ? 'yellow' : 'brown' } : {}) }); }
    // vitamina D de manhã, quase todos os dias
    const v = D0 + 9 * H + r() * 30 * MIN; if (v < now && v >= start && r() < 0.9) add({ k: 'med', ts: v, mid: 'vitd', name: 'Vitamina D', by: r() < 0.5 ? 'Pai' : 'Mãe' });
    if (!young && age < 270 && D0 + 11 * H < now && D0 >= start) add({ k: 'tummy', ts: D0 + 11 * H, end: D0 + 11 * H + 15 * MIN });
  }
  // uma febre ligeira há 5 dias, crescimento e uma extração
  add({ k: 'temp', ts: t0.getTime() - 5 * DAY + 15 * H, c: 37.4 });
  const bw = 3.3; for (let w = 0; w * 7 <= age; w += age < 60 ? 1 : 4) add({ k: 'growth', ts: dob + w * 7 * DAY + 10 * H, kg: +(bw + w * (age < 120 ? 0.2 : 0.15) - (w === 1 ? 0.25 : 0)).toFixed(2), ...(w % 4 === 0 ? { cm: 50 + w * 0.8 } : {}) });
  add({ k: 'pump', ts: t0.getTime() - 2 * DAY + 14 * H, ml: 90, side: 'B' });
  add({ k: 'note', ts: t0.getTime() - 1 * DAY + 19 * H, text: 'Primeiro banho na banheira grande' });
  add({ k: 'feed', m: 'bottle', ts: t0.getTime() - 3 * DAY + 13 * H, ml: 80, milk: 'formula', x: 1 }); // apagado: nunca pode contar
  for (const [m, title] of [[0, 'Vacinas do nascimento'], [2, 'Vacinas dos 2 meses'], [4, 'Vacinas dos 4 meses'], [6, 'Vacinas dos 6 meses'], [12, 'Vacinas dos 12 meses']]) recs.push({ id: 'vax' + m, k: 'appt', cat: 'vax', title, m, ...(m * 30.4375 < age - 10 ? { done: 1 } : {}) });
  const settings = { name: 'Bebé', dob: new Date(dob).toISOString().slice(0, 10), meds: [{ id: 'vitd', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }] };
  const list = k => recs.filter(x => x.k === k && !x.x).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  return { recs, settings, dob, list };
}
module.exports = { demo, H, MIN, DAY };
