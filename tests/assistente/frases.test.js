'use strict';
/* Modelo de frases de bebé (web-beta/frases.js e web-beta/frases/<língua>.js, gerados por tools/modelo-frases.js):
   tamanho abaixo de 1 MB por língua, o ficheiro igual ao que o gerador produz, sons de cada língua, reparações pelo
   contexto (palavras partidas, coladas e mal ouvidas) e nada mudado nas frases já certas.
   Uso: node tests/assistente/frases.test.js */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x ? ' · ' + x : '')); } };
const ROOT = path.join(__dirname, '..', '..');
for (const l of ['pt', 'en', 'es', 'fr']) { const f = path.join(ROOT, 'web-beta', 'frases', l + '.js'); ok(fs.statSync(f).size < 1 << 20, l + ': menos de 1 MB', String(fs.statSync(f).size)); require(f); }
const F = require(path.join(ROOT, 'web-beta', 'frases.js'));
const v = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'modelo-frases.js'), '--verificar'], { encoding: 'utf8' });
ok(v.status === 0, 'os ficheiros do modelo são os que o gerador produz', v.stdout + v.stderr);
// sounds
ok(F.frKey('bp', 'pt') === F.frKey('bebeu', 'pt'), 'pt: "bp" soa como "bebeu"');
ok(F.frKey('chixi', 'pt') === F.frKey('xixi', 'pt') && F.frKey('vibrão', 'pt') === F.frKey('biberão', 'pt'), 'pt: ch/x, b/v');
ok(F.frKey('bilha', 'pt') === F.frKey('bilia', 'pt') && F.frKey('banho', 'pt') === F.frKey('banio', 'pt'), 'pt: lh/li, nh/ni');
ok(F.frKey('bottel', 'en') === F.frKey('bottle', 'en'), 'en: vogais reduzidas');
ok(F.frKey('biberont', 'fr') === F.frKey('biberon', 'fr'), 'fr: consoantes mudas no fim');
// repairs by context
const R = (t, l) => F.frRepair(t, l).text;
ok(R('ele bp 90 ml', 'pt') === 'ele bebeu 90 ml', '"bp" junto de 90 ml → bebeu', R('ele bp 90 ml', 'pt'));
ok(R('ele mamou na mão esquerda', 'pt') === 'ele mamou na mama esquerda', '"na mão" antes de "esquerda" → na mama', R('ele mamou na mão esquerda', 'pt'));
ok(R('mudei a fraldacom xixi', 'pt') === 'mudei a fralda com xixi', 'palavras coladas', R('mudei a fraldacom xixi', 'pt'));
ok(R('tomou o bibe rão de 120', 'pt') === 'tomou o biberão de 120', 'palavra partida', R('tomou o bibe rão de 120', 'pt'));
ok(R('esteve de brussos 10 minutos', 'pt') === 'esteve de bruços 10 minutos', 'som mal escrito, com acento devolvido');
ok(R('gave him a bottel of 90 ml', 'en') === 'gave him a bottle of 90 ml', 'en');
ok(R('il a bu un biberont de 90', 'fr') === 'il a bu un biberon de 90', 'fr');
// never: numbers, hyphenated words, hesitations, stutters, phrases already right
for (const [t, l] of [['biberão de 160 de leite', 'pt'], ['dei-lhe 4 ml de ben-u-ron', 'pt'], ['fez cocó e xixi na fralda', 'pt'], ['bebeu hum 120 ml', 'pt'], ['ma ma madeira de noventa', 'pt'], ['deu de mamar na mama direita', 'pt'], ['changed the diaper with poo', 'en'], ['cambié el pañal con pis', 'es'], ["j'ai changé la couche", 'fr']])
  ok(R(t, l) === t, 'sem mudança: ' + t, R(t, l));
// scores: a likely phrase scores higher than the same with a misheard word
ok(F.frScore('bebeu 120 ml de leite', 'pt').avg > F.frScore('bp 120 ml de leite', 'pt').avg, 'pontuação: a frase certa é mais provável');
// the live version: nothing changes (NB_ON is off outside the test version)
global.NB_ON = () => false; ok(F.frFix('mudei a fraldacom xixi').text === 'mudei a fraldacom xixi' && F.frFix('x').offers.length === 0, 'live: o texto fica como foi ouvido'); delete global.NB_ON;
// on the confirmation of the test version: the repaired words are underlined, a tap gives back what was heard
(async () => {
  const http = require('http'), { chromium } = require('playwright'), W = path.join(ROOT, 'web-beta');
  const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; fs.readFile(path.join(W, path.normalize(u)), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': /\.js$/.test(u) ? 'text/javascript' : /\.css$/.test(u) ? 'text/css' : 'text/html' }); r.end(b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch(), p = await (await b.newContext({ locale: 'pt-PT' })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (sessionStorage.s) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); sessionStorage.s = 1; });
  await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForTimeout(400);
  await p.evaluate(() => { setS({ name: 'Bebé', dob: '2026-08-01' }, true); render(true); frLoad(); });
  await p.waitForFunction(() => !!frModel(), null, { timeout: 15000 });
  await p.evaluate(() => lgSubmit('mudei a fraldacom xixi', true)); await p.waitForTimeout(300);
  const box = await p.$eval('#lgtext', e => e.value).catch(() => null), u = await p.$$eval('#sheet .nbw', e => e.map(x => x.textContent));
  ok(box === 'mudei a fralda com xixi', 'confirmação: o texto reparado', box);
  ok(u.join(' ') === 'fralda com', 'confirmação: as palavras reparadas sublinhadas', u.join('|'));
  if (u.length) { await p.click('#sheet .nbw'); const o = await p.$$eval('.nbpop button', e => e.map(x => x.textContent)); ok(o[0] === 'fraldacom', 'um toque mostra o que foi ouvido', o.join('|'));
    await p.click('.nbpop button'); ok(await p.$eval('#lgtext', e => e.value) === 'mudei a fraldacom xixi', 'escolher o que foi ouvido volta ao texto original'); }
  ok(!errs.length, 'sem erros na página', errs.join(' | '));
  await b.close(); srv.close();
  console.log(`Modelo de frases: ${n - fails}/${n}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
