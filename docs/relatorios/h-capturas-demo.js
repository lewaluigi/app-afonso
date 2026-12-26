'use strict';
/* Capturas antes e depois da 106, lado a lado, com a demonstração de dois meses (?demo=1): os mesmos dados fictícios, a mesma
   hora e o mesmo ecrã nas duas versões. Uso: node docs/relatorios/h-capturas-demo.js <web-beta de antes> [web-beta de depois] [cena,cena] */
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { chromium } = require('playwright');
const ANTES = process.argv[2], DEPOIS = process.argv[3] || path.join(__dirname, '../../web-beta'), so = (process.argv[4] || '').split(',').filter(Boolean), dir = path.join(__dirname, 'capturas'), T = { js: 'text/javascript', html: 'text/html', css: 'text/css', png: 'image/png' };
const serve = raiz => new Promise(k => { const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; fs.readFile(path.join(raiz, path.normalize(p)), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(e ? '' : b); }); }).listen(0, '127.0.0.1', () => k(s)); });
const vai = (t, h, s) => p => p.evaluate(([t, h, s]) => { tab = t; if (h) hsub = h; if (s) sub = s; render(true); scrollTo(0, 0); }, [t, h, s]);
const per = v => async p => { await vai('hist', 'week')(p); await p.evaluate(v => { if (EXTRA_ACTIONS.grp) EXTRA_ACTIONS.grp({ v }); }, v); };
const altura = 844, C = {
  'hoje': [vai('home'), {}], 'hoje-escuro': [vai('home'), { tema: 'night' }], 'hoje-letra-200': [vai('home'), { letra: 200, alto: 1500 }], 'hoje-em-baixo': [async p => { await vai('home')(p); await p.evaluate(() => { const e = [...document.querySelectorAll('#view h2')].find(x => /^Hoje/.test(x.textContent)); e.scrollIntoView(); scrollBy(0, -90); }); }, {}], 'madrugada': [vai('home'), { tema: 'night', madrugada: 1 }],
  ...Object.fromEntries([['comer', 'Quanto bebeu', 'Refeições'], ['dormir', 'Quanto dormiu', 'Sono por dia'], ['fraldas', 'Quantas fraldas', 'Fraldas'], ['temperatura', 'Que temperatura', 'Para a consulta']].map(([n, a, b], i) => ['graficos-7-dias-' + (i + 1) + '-' + n, [async p => { await per('7')(p); await p.evaluate(([a, b]) => { const h = [...document.querySelectorAll('#view h2, #view h3, #view .card')], e = h.find(x => x.textContent.trim().startsWith(a)) || h.find(x => x.textContent.trim().startsWith(b)); e.scrollIntoView(); scrollBy(0, -90); }, [a, b]); }, { alto: 1500 }]])), 'graficos-30-dias': [per('30'), { alto: 1900 }], 'graficos-escuro': [per('7'), { tema: 'night', alto: 1700 }], 'graficos-letra-200': [per('7'), { letra: 200, alto: 1900 }], 'graficos-ingles-imperial': [per('7'), { lang: 'en', imperial: 1, alto: 1700 }],
  'dia': [vai('hist', 'day'), {}], 'peso': [vai('health', '', 'growth'), { toda: 1 }], 'resumo': [async p => { await vai('home')(p); await p.evaluate(() => A.summary({ v: 'per' })); }, { alto: 1300 }],
};
(async () => {
  const b = await chromium.launch(), V = [['antes', await serve(ANTES)], ['depois', await serve(DEPOIS)]];
  for (const [nome, [f, o]] of Object.entries(C)) {
    if (so.length && !so.includes(nome)) continue; const F = [];
    for (const [q, s] of V) {
      const c = await b.newContext({ viewport: { width: 390, height: o.alto || altura }, deviceScaleFactor: 2, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', hasTouch: true, reducedMotion: 'reduce' }), p = await c.newPage(), err = [], url = `http://127.0.0.1:${s.address().port}/`;
      p.on('pageerror', e => err.push(e.message)); await p.clock.setFixedTime(new Date('2026-12-25T18:30:00Z')); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
      await p.addInitScript(([l, i, t, d]) => { const s = (k, v) => localStorage.setItem('btd:' + k, JSON.stringify(v)); localStorage.setItem('bt:lang', JSON.stringify(l)); if (i) s('units', 'i'); s('theme', t); if (d) s('dawn', true); }, [o.lang || 'pt', o.imperial, o.tema || 'day', o.madrugada]);
      if (o.letra) await p.addInitScript(f => { const put = () => { const s = document.createElement('style'); s.textContent = `html{font-size:${16 * f / 100}px!important}`; document.documentElement.append(s); }; if (document.documentElement) put(); else document.addEventListener('DOMContentLoaded', put); }, o.letra);
      await p.goto(url + '?demo=1'); await p.waitForFunction(() => typeof recs !== 'undefined' && [...recs.values()].some(r => r.k === 'feed')); await p.waitForTimeout(300); await f(p); await p.waitForTimeout(500);
      const larg = await p.evaluate(() => document.documentElement.scrollWidth); if (larg > 390) err.push('mais largo do que o ecrã: ' + larg);
      if (o.toda) { const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: 390, height: Math.min(h, 4200) }); await p.waitForTimeout(300); }
      const g = path.join(require('os').tmpdir(), `demo-${process.pid}-${nome}-${q}.png`); await p.screenshot({ path: g }); F.push(g); if (err.length) console.log(nome, q, err); await c.close();
    }
    const sai = path.join(dir, `h-demo-${nome}.png`), lado = (g, t) => ['(', '-size', '780x70', 'xc:#1f5a3c', '-fill', 'white', '-pointsize', '34', '-gravity', 'center', '-annotate', '0', t, g, '-append', '-gravity', 'north', '-background', 'white', '-bordercolor', 'white', '-border', '20', ')'];
    execFileSync('convert', ['-background', 'white', '-gravity', 'north', ...lado(F[0], 'Antes (105)'), ...lado(F[1], 'Depois (106)'), '+append', '-colors', '256', 'PNG8:' + sai]); F.forEach(g => fs.unlinkSync(g)); console.log(sai);
  }
  await b.close(); V.forEach(([, s]) => s.close());
})().catch(e => { console.error(e); process.exit(1); });
