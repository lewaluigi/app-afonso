// Utilitários da triagem. Servir web-beta/ em 127.0.0.1:8908; NODE_PATH=/opt/node-tools/node_modules node tN.js
const { chromium } = require('playwright'); const path = require('path');
const SHOT = path.join(__dirname, '../../capturas/triagem/');
exports.open = async (time = '2026-12-22T15:00:00', baby = { born: '2026-10-22', who: 'Pai' }) => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' });
  await ctx.route('**/*', r => new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort());
  const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.clock.install({ time: new Date(time) });
  await p.goto('http://127.0.0.1:8908/'); await p.waitForTimeout(800);
  const w = (ms = 500) => p.waitForTimeout(ms);
  const tap = async s => { await p.locator(s).first().tap({ timeout: 4000 }); await w(); };
  if (baby) { await p.locator('#sheet input').nth(0).fill('Bebé A'); await p.locator('#sheet input').nth(1).fill(baby.born); await tap(`[data-a=setme][data-v="${baby.who}"]`); }
  const txt = async s => (await p.locator(s).first().innerText()).replace(/\n+/g, ' | ');
  const isOpen = () => p.evaluate(() => document.body.classList.contains('open'));
  const close = async () => { if (await isOpen()) await tap('#sheet [data-a=close]'); };
  const at = async t => { await p.clock.setSystemTime(new Date(t)); await w(200); };
  const shot = n => p.screenshot({ path: SHOT + n + '.jpg', type: 'jpeg', quality: 80 });
  const say = async t => { const i = p.locator('input[placeholder^="Escreve"]:visible').last(); await i.fill(t); await i.press('Enter'); await w(900); };
  const recs = () => p.evaluate(() => Object.keys(localStorage).flatMap(k => { try { const v = JSON.parse(localStorage[k]); return Array.isArray(v) ? v.filter(r => r && r.k && r.id) : []; } catch (e) { return []; } }));
  return { b, ctx, p, w, tap, txt, isOpen, close, at, shot, say, recs, err };
};
