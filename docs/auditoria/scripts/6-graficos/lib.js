// Auditoria 6: semente determinística por JavaScript + cálculo independente dos totais
const { chromium } = require('playwright');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../..');
const CAP = path.join(ROOT, 'docs/auditoria/capturas/6-graficos');
const BASE = 'http://127.0.0.1:8906/';
const NOW = new Date('2026-12-22T18:30:00+00:00').getTime(); // Europe/Lisbon = UTC no inverno
const MIN = 6e4, H = 36e5;
const d0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const addD = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
process.env.TZ = 'Europe/Lisbon';

// N = dias com registos (hoje incluído)
function build(N) {
  const R = [];
  const at = (day, h, m) => { const d = new Date(addD(d0(NOW), -day)); d.setHours(h, m, 0, 0); return d.getTime(); };
  let i = 0;
  const add = (k, ts, o) => { if (ts > NOW) return; R.push({ id: ts.toString(36).padStart(9, '0') + String(i++).padStart(4, '0'), k, ts, u: ts, by: i % 2 ? 'Pai' : 'Mãe', ...o }); };
  for (let day = 0; day < N; day++) {
    for (const [h, m] of [[0, 30], [3, 30], [6, 30], [12, 30], [18, 0]]) { const ts = at(day, h, m); add('feed', ts, { m: 'breast', lm: 10, rm: 8, end: ts + 18 * MIN }); }
    [[9, 30, 90], [15, 30, 100], [21, 30, 110]].forEach(([h, m, ml]) => add('feed', at(day, h, m), { m: 'bottle', ml: ml + (day % 3) * 10, milk: 'formula' }));
    // noite 22:00 (véspera) -> 05:00; sestas
    const n0 = at(day + 1, 22, 0);
    if (day < N - 1 || N === 1) add('sleep', n0, { end: at(day, 5, 0), type: 'night' });
    for (const [a, am, b, bm] of [[10, 0, 11, 30], [13, 0, 14, 30], [16, 0, 17, 0]]) add('sleep', at(day, a, am), { end: at(day, b, bm), type: 'nap' });
    for (const [h, m, dirty] of [[1, 0, 0], [5, 10, 1], [8, 0, 0], [11, 40, 1], [14, 40, 0], [17, 10, 0], [20, 0, 0], [23, 0, 1]]) add('nappy', at(day, h, m), { w: true, d: !!dirty, ...(dirty ? { col: 'yellow' } : {}) });
    if (day !== 2) add('med', at(day, 9, 0), { name: 'Vitamina D', mid: 'vitd' });
    add('tummy', at(day, 11, 0), { end: at(day, 11, 10) });
  }
  const t = (day, h, c) => { if (day < N) add('temp', at(day, h, 0), { c }); };
  t(0, 14, 36.9); t(2, 2, 38.6); t(3, 20, 38.2); t(12, 9, 38.0); t(25, 16, 37.4);
  if (N > 3) { add('med', at(3, 20, 10), { name: 'Paracetamol', dose: '2,5 ml' }); add('med', at(2, 2, 15), { name: 'Paracetamol', dose: '2,5 ml' }); }
  const g = (day, kg, cm, hc) => { if (day < N) add('growth', at(day, 12, 0), { kg, cm, hc }); };
  if (N === 1) g(0, 6.1, 61, 40.5); else { g(2, 6.35, 62, 40.8); g(5, 6.2, 61.5, 40.6); g(14, 5.9, 60.5, 40.1); g(35, 5.2, 58, 38.9); g(60, 4.4, 55, 37.4); g(80, 3.9, 53, 36.4); }
  return R;
}
const DOB = '2026-09-13'; // 100 dias antes

// cálculo independente (não usa código da app)
function stats(R, day) {
  const a = addD(d0(NOW), -day), b = addD(a, 1), In = r => r.ts >= a && r.ts < b;
  const f = R.filter(r => r.k === 'feed' && In(r)), n = R.filter(r => r.k === 'nappy' && In(r));
  let sleep = 0; for (const s of R.filter(r => r.k === 'sleep')) sleep += Math.max(0, Math.min(s.end || NOW, b, NOW) - Math.max(s.ts, a));
  const starts = f.map(r => r.ts).sort((x, y) => x - y);
  return { feeds: f.length, breast: f.filter(r => r.m === 'breast').length, bMin: f.reduce((s, r) => s + (r.lm || 0) + (r.rm || 0), 0), bottle: f.filter(r => r.m === 'bottle').length, ml: f.reduce((s, r) => s + (r.ml || 0), 0), sleepMin: Math.round(sleep / MIN), wet: n.filter(r => r.w).length, dirty: n.filter(r => r.d).length, nappies: n.length };
}
const fmt = m => (m >= 60 ? Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm' : m + 'm');

async function open({ N, dob = DOB, settings = {}, theme, view } = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', acceptDownloads: true });
  const ext = [], err = [];
  await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, r => { ext.push(r.request().url().slice(0, 80)); r.abort(); });
  const p = await ctx.newPage();
  p.on('pageerror', e => err.push(e.message));
  await p.clock.setFixedTime(NOW);
  await p.goto(BASE); await p.waitForTimeout(600);
  const R = build(N || 0);
  await p.evaluate(({ R, dob, settings, theme }) => {
    localStorage.clear();
    LS.set('me', 'Pai'); LS.set('ver', APP_VER); LS.set('hideInstall', true);
    if (theme) LS.set('theme', theme);
    const all = [{ id: 'settings', k: 'settings', u: 1, name: 'Bebé A', dob, sex: 'm', bw: dob ? 3.4 : '', bl: dob ? 50 : '', ...settings }, ...R];
    const B = {}; for (const r of all) { const b = bucketOf(r); (B[b] = B[b] || []).push(r); }
    for (const b in B) LS.set('b:' + b, B[b].sort((x, y) => x.id < y.id ? -1 : 1));
    LS.set('buckets', Object.keys(B));
  }, { R, dob, settings, theme });
  await p.reload(); await p.waitForTimeout(1200);
  return { browser, ctx, p, R, ext, err };
}
const shot = async (p, name, full = true) => {
  await p.waitForTimeout(700);
  if (full) { const h = await p.evaluate(() => Math.ceil(Math.max(document.documentElement.scrollHeight, 844))); await p.setViewportSize({ width: 390, height: Math.min(h, 4000) }); await p.waitForTimeout(400); }
  await p.screenshot({ path: path.join(CAP, name + '.jpg'), type: 'jpeg', quality: 80 });
  if (full) await p.setViewportSize({ width: 390, height: 844 });
};
const sheetShot = async (p, name) => { await p.waitForTimeout(700); await p.screenshot({ path: path.join(CAP, name + '.jpg'), type: 'jpeg', quality: 80 }); };
module.exports = { open, shot, sheetShot, build, stats, fmt, NOW, CAP, DOB, H, MIN };
