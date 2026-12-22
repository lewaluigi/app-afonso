'use strict';
/* Várias hipóteses do reconhecimento (n-best, web-beta/hipoteses.js), com o APK simulado:
   - a página pede 5 hipóteses ao Android (só na versão de testes) e escolhe a melhor pela pontuação;
   - na confirmação, as palavras onde uma hipótese próxima diz outra coisa ficam sublinhadas; um toque mostra as
     alternativas e escolher uma volta a ler o texto;
   - o diagnóstico mostra as hipóteses de cada sessão e a escolhida; um telemóvel que não aceite 5 hipóteses
     (erro 7 em 1 s) recomeça sem elas, como os outros extras.
   Serve a pasta web-beta sozinho. Uso: node tests/assistente/hipoteses.test.js */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright'); const { demo } = require('./demo.js'); const { ANDROID_TESTES } = require('./apk-falso.js');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x ? ' · ' + x : '')); } };
const ROOT = path.join(__dirname, '..', '..', 'web-beta'), TYPES = { html: 'text/html', js: 'application/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png' };
const H = require(path.join(ROOT, 'hipoteses.js'));
{
  const d = H.nbDiff('deu biberão de 120 ml', 'deu BP de 120 ml');
  ok(d.length === 1 && d[0].at === 1 && d[0].len === 1 && d[0].alt === 'BP', 'diferença palavra a palavra', JSON.stringify(d));
  const e = H.nbDiff('mamou na esquerda', 'na mão na esquerda');
  ok(e.length === 1 && e[0].alt === 'na mão', 'palavra trocada por duas', JSON.stringify(e));
  ok(!H.nbDiff('fez xixi', 'Fez xixi').length, 'maiúsculas não contam');
}

(async () => {
  const b = await chromium.launch();
  async function page(host) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', serviceWorkers: 'block' }), p = await ctx.newPage(); p.errs = [];
    await ctx.route(`http://${host || '127.0.0.1:8799'}/**`, async r => { const u = new URL(r.request().url()), f = path.join(ROOT, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)); try { await r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[f.split('.').pop()] || 'application/octet-stream' }); } catch (e) { await r.fulfill({ status: 404, body: '' }); } });
    p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(ANDROID_TESTES, { nano: false });
    await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('lang', 'pt'); set('hideInstall', true); localStorage.setItem('btp:lang', '"pt"'); localStorage.setItem('btp:micExplained', 'true'); sessionStorage.setItem('s', 1); });
    await p.goto(`http://${host || '127.0.0.1:8799'}/`); await p.waitForTimeout(300);
    const dm = demo(122, Date.now()); await p.evaluate(([recs, s]) => { setS(s, true); for (const r of recs) put({ ...r }, true); render(true); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds }]);
    return p;
  }
  const sheet = p => p.evaluate(() => document.querySelector('#sheet').innerText);
  const talk = async (p, say) => { await p.evaluate(s => { window.__say = s; }, say); await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(700); await p.waitForFunction(() => !window.__pend, null, { timeout: 20000 }); await p.evaluate(() => EXTRA_ACTIONS.cvstop()); await p.waitForTimeout(1200); };

  // ---- 1. the engine's first reading is worse: the best one is used, the other one stays a choice ----
  let p = await page();
  await talk(p, [{ text: 'deu biberão de 120 ml de leite materno', alts: ['deu BP de 120 ml de leite materno', 'deu biberão de 120 ml de leite materno', 'deu biberão de 1200 ml de leite materno'] }]);
  const st = await p.evaluate(() => window.__starts[0]);
  ok(st.max === 5, 'pede 5 hipóteses ao Android', JSON.stringify(st));
  let t = await sheet(p);
  ok(/deu biberão de 120 ml/.test(t) && /Biberão/.test(t) && /120 ml/.test(t), 'escolhe a hipótese com o registo certo', t.slice(0, 300));
  const u = await p.evaluate(() => [...document.querySelectorAll('#sheet .lgheard u.nbw')].map(x => x.textContent));
  ok(u.length === 1 && u[0] === 'biberão', 'a palavra com outra hipótese fica sublinhada', JSON.stringify(u));
  await p.click('#sheet .lgheard u.nbw'); await p.waitForTimeout(200);
  const opts = await p.evaluate(() => [...document.querySelectorAll('.nbpop [data-a="nbuse"]')].map(x => x.textContent));
  ok(opts.includes('BP'), 'um toque mostra as alternativas', JSON.stringify(opts));
  await p.click('.nbpop [data-a="nbclose"]'); ok(!(await p.locator('.nbpop').count()), '"Fica assim" fecha');
  // choosing another reading reads the text again
  await p.evaluate(() => { document.body.classList.remove('open'); });
  await talk(p, [{ text: 'mudei a fralda com xixi', alts: ['mudei a fralda com xixi', 'mudei a fralda com cocó'] }]);
  t = await sheet(p);
  ok(/Xixi/i.test(t) && !/Cocó/.test(t.split('\n').slice(2).join(' ')), 'primeira leitura: xixi', t.slice(0, 200));
  const w = await p.evaluate(() => [...document.querySelectorAll('#sheet .lgheard u.nbw')].map(x => x.textContent));
  ok(w.join() === 'xixi', 'duas hipóteses igualmente boas: a diferença fica sublinhada', JSON.stringify(w));
  await p.click('#sheet .lgheard u.nbw'); await p.waitForTimeout(150); await p.click('.nbpop [data-a="nbuse"]'); await p.waitForTimeout(400);
  t = await sheet(p);
  ok(/mudei a fralda com cocó/.test(t) && /Cocó/i.test(t), 'escolher a alternativa volta a ler o texto', t.slice(0, 250));
  ok((await p.evaluate(() => [...document.querySelectorAll('#sheet .lgheard u.nbw')].map(x => x.textContent))).join() === 'cocó', 'a leitura deixada fica como alternativa');
  // the diagnosis
  await p.evaluate(() => EXTRA_ACTIONS.micdiag()); await p.waitForTimeout(900); t = await sheet(p);
  ok(/Hipóteses do reconhecimento\s*2 sessões com várias hipóteses/.test(t) && /✓ deu biberão de 120 ml de leite materno/.test(t) && /deu BP de 120/.test(t), 'o diagnóstico mostra as hipóteses e a escolhida', t.match(/Hipóteses[\s\S]{0,300}/) && t.match(/Hipóteses[\s\S]{0,300}/)[0]);
  ok(!p.errs.length, 'sem erros na página', p.errs.join(' | '));
  await p.context().close();

  // ---- 2. a phone that ends at once with 5 hypotheses: again without, and it remembers ----
  p = await page();
  await p.evaluate(() => { window.__mode = 'x7'; window.__say = ['fez xixi']; });
  await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(3600);
  const s2 = await p.evaluate(() => ({ s: window.__starts, no: micNoX() }));
  ok(s2.s[0].max === 5 && s2.s[1].max === 1 && s2.no.includes('max'), 'erro 7 com 5 hipóteses: outra vez com uma só, e fica lembrado', JSON.stringify(s2));
  await p.evaluate(() => EXTRA_ACTIONS.cvcancel());
  await p.context().close();

  // ---- 3. the live site (not the test version): since version 95, several hypotheses too ----
  p = await page('afonso.test');
  await talk(p, [{ text: 'deu biberão de 120 ml de leite materno', alts: ['deu BP de 120 ml de leite materno', 'deu biberão de 120 ml de leite materno'] }]);
  ok((await p.evaluate(() => window.__starts[0].max)) > 1, 'no live (desde a 95): várias hipóteses, como na versão de testes');
  await p.context().close();
  // several readings, none right from end to end (version 105)
  {
    p = await page('afonso.test'); const v = await p.evaluate(() => { const go = L => { const r = nbPick(L.map(text => ({ text, conf: -1 })), Date.now()); return { t: r.text, d: r.diffs.map(d => [d.words, d.opts]) }; };
      return [go(['deu biberão de 20 ml às 9', 'deu biberam de 120 ml às 9', 'deu biberão de 120 ml às 8', 'deu biberão de 120 mil às 9']), go(['mamou da esquerda 10 minutos', 'mamou da direita 10 minutos']), go(['mamou da esquerda 10 minutos', 'mamou da direita 10 minutos', 'mamou da esquerda 20 minutos']), go(['fez xixi às 9', 'fez xixi e cocó às 9', 'fez xixi às 9'])]; });
    ok(v[0].t === 'deu biberão de 120 ml às 9', 'cada hipótese com um erro diferente: fica o que a maioria ouviu, também nos números · ' + JSON.stringify(v[0]));
    ok(v[1].t === 'mamou da esquerda 10 minutos' && v[1].d.some(d => d[1].includes('direita')), 'só duas hipóteses: nada é trocado, a outra fica a um toque · ' + JSON.stringify(v[1]));
    ok(v[2].t === 'mamou da esquerda 10 minutos', 'uma hipótese sozinha não muda o que as outras duas dizem · ' + JSON.stringify(v[2]));
    ok(!/cocó/.test(v[3].t), 'um registo que só uma hipótese diz não entra · ' + JSON.stringify(v[3]));
    await p.context().close();
  }
  await b.close();
  console.log(`Várias hipóteses: ${n - fails}/${n}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
