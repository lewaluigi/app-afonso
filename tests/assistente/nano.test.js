'use strict';
/* Compreensão avançada (Gemini Nano no telemóvel), com o plugin simulado: respostas certas, JSON inválido, valores
   absurdos, tipos desconhecidos, campos a mais, demora, erro e indisponível. O modelo só é chamado quando o nlu.js não
   tem a certeza ou falta um pormenor, nunca guarda nada (vai sempre para a folha de confirmação), o contexto nunca tem
   nomes, e passados 2,5 s entra o nlu.js sem aviso. Interruptor, estado em Mais › Ajuda e ecrã de teste.
   Uso: node tests/assistente/nano.test.js [url]   (por omissão http://127.0.0.1:8767/) */
const { chromium } = require('playwright'); const { demo } = require('./demo.js'); const { ANDROID_TESTES } = require('./apk-falso.js');
const url = process.argv.slice(2).find(a => a.startsWith('http')) || 'http://127.0.0.1:8767/';
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x ? ' · ' + x : '')); } };

(async () => {
  const b = await chromium.launch();
  // live: the page served from another address (not 127.0.0.1 or localhost), as on the live site, where the
  // test-only parts are off; the files are the same web-beta/ ones that publishing copies to web/
  async function page(o, setup, live) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', serviceWorkers: live ? 'block' : 'allow' }), p = await ctx.newPage(); p.errs = [];
    if (live) await ctx.route('http://afonso.test/**', async r => { const u = new URL(r.request().url()), f = require('path').join(__dirname, '..', '..', 'web-beta', decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)); try { const body = require('fs').readFileSync(f); const ext = f.split('.').pop(); await r.fulfill({ body, contentType: { html: 'text/html', js: 'application/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', webmanifest: 'application/manifest+json' }[ext] || 'application/octet-stream' }); } catch (e) { await r.fulfill({ status: 404, body: '' }); } });
    p.on('pageerror', e => p.errs.push(e.message));
    if (o !== null) await p.addInitScript(ANDROID_TESTES, o || {});
    await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', '"pt"'); sessionStorage.setItem('s', 1); });
    if (setup) await p.addInitScript(setup);
    await p.goto(live ? 'http://afonso.test/' : url); await p.waitForTimeout(300);
    const dm = demo(122, Date.now()); await p.evaluate(([recs, s]) => { setS(s, true); for (const r of recs) put({ ...r }, true); render(true); }, [dm.recs, { name: 'Bebé Teste', dob: dm.settings.dob, meds: dm.settings.meds, carers: ['Avó Teste'] }]);
    await p.waitForTimeout(1500); // the plugin's state is read 1.5 s after opening
    return p;
  }
  const say = async (p, text) => { await p.evaluate(t => { document.body.classList.remove('open'); lgSubmit(t); }, text); await p.waitForTimeout(100); };
  const sheet = p => p.evaluate(() => document.body.classList.contains('open') ? document.querySelector('#sheet').innerText : '');
  const calls = p => p.evaluate(() => window.__nano.calls.length);
  const count = p => p.evaluate(() => [...recs.values()].filter(r => !r.x).length);
  const nlog = p => p.evaluate(() => (JSON.parse(localStorage.getItem('btp:nanoLog') || '[]').slice(-1)[0] || {}).r);
  const phone = async p => { await p.evaluate(() => { document.body.classList.remove('open'); tab = 'more'; msub = 'phone'; render(true); }); return p.evaluate(() => document.querySelector('#view').innerText); };

  // ---- 1. Not in this APK, or "unavailable" on this phone: no switch, nothing changes ----
  let p = await page({ nano: false });
  ok(!/Compreensão avançada/.test(await phone(p)), 'sem plugin: sem interruptor');
  await say(p, 'deu de mamar à bebé'); ok(/Que lado|Mama, biberão|Quanto tempo/.test(await sheet(p)), 'sem plugin: registo como antes', await sheet(p));
  await p.evaluate(() => { document.body.classList.remove('open'); EXTRA_ACTIONS.nanosheet(); }); await p.waitForTimeout(300);
  ok(/Não: esta versão do APK não o tem/.test(await sheet(p)), 'sem plugin: o ecrã de teste diz que não existe', await sheet(p));
  await p.context().close();
  p = await page({}, () => { setTimeout(() => { window.__nano.status = 'unavailable'; }, 0); });
  ok(!/Compreensão avançada/.test(await phone(p)), 'indisponível: sem interruptor');
  await p.evaluate(() => { document.body.classList.remove('open'); EXTRA_ACTIONS.nanosheet(); }); await p.waitForTimeout(400);
  ok(/Este telemóvel suporta o Gemini Nano\s*Não/.test(await sheet(p)), 'indisponível: o ecrã de teste diz que o telemóvel não suporta', await sheet(p));
  await say(p, 'fez um cocó esquisito'); ok(await calls(p) === 0, 'indisponível: nunca chamado');
  await p.context().close();

  // ---- 2. Available: the switch, on by default, with the sentence about the phone ----
  p = await page({});
  const ph = await phone(p);
  ok(/Compreensão avançada \(Gemini Nano no telemóvel\)/.test(ph) && /Tudo é feito no telemóvel/.test(ph), 'disponível: interruptor com a frase', ph.slice(0, 300));
  ok(await p.evaluate(() => document.querySelector('[data-dev="nano"]').checked), 'ligado por defeito');

  // nlu.js sure of itself: the model is not asked
  await say(p, 'biberão de 120 ml de fórmula'); await p.waitForTimeout(400);
  ok(await calls(p) === 0, 'nlu.js com certeza: o modelo não é chamado');
  ok(/Percebi 1 registo/.test(await sheet(p)), 'nlu.js com certeza: confirmação normal');

  // unsure: asked, with context and no names; the answer goes to the confirmation sheet, nothing saved
  await p.evaluate(() => { window.__nano.answer = '{"records":[{"type":"nappy","time":null,"minutes_ago":null,"duration_min":null,"side":null,"amount":null,"unit":null,"milk":null,"wet":false,"dirty":true,"color":"yellow","consistency":"soft","temp":null,"temp_unit":null,"medicine":null,"foods":null,"notes":null}]}'; });
  let before = await count(p);
  await say(p, 'a fralda tinha para lá uma coisa mole e amarelo torrado'); /* 111: «ficou com a fralda cheia de coisa amarela e mole» já se percebe sem o modelo */ await p.waitForTimeout(600);
  ok(await calls(p) === 1, 'incerto: o modelo é chamado uma vez');
  const a = await p.evaluate(() => window.__nano.calls[0]);
  ok(a && a.instructions && /JSON only/.test(a.instructions) && a.lang === 'pt', 'pedido: instruções fechadas e língua');
  const cx = JSON.parse(a.context || '{}');
  ok(cx.now && cx.baby_age_days > 100 && cx.last && cx.last.nappy, 'contexto: hora, idade, último de cada tipo', a.context);
  ok(!/Bebé Teste|Avó Teste|Mãe|Pai/.test(a.context), 'contexto sem nomes', a.context);
  let sh = await sheet(p);
  ok(/Percebi 1 registo/.test(sh) && /cocó/i.test(sh) && /amarelo/i.test(sh) && /mole/i.test(sh), 'resposta aceite vai para a confirmação', sh);
  ok(await count(p) === before, 'o modelo não guardou nada');
  await p.evaluate(() => EXTRA_ACTIONS.lgsave()); await p.waitForTimeout(200);
  ok(await count(p) === before + 1, 'guardado só depois de confirmar');
  ok(await nlog(p) === 'aceite', 'evento: aceite');

  // the wrong answers: invalid JSON, absurd value, unknown type, a field more (a name): thrown away, nlu.js as before
  const bad = async (mode, text) => {
    await p.evaluate(m => { window.__nano.answer = null; window.__nano.mode = m; window.__nano.calls = []; }, mode);
    await say(p, text); await p.waitForTimeout(600);
    return [await calls(p), await sheet(p), await nlog(p)];
  };
  for (const [mode, why] of [['json', 'JSON inválido'], ['absurd', 'valor absurdo'], ['type', 'tipo desconhecido'], ['field', 'campo a mais']]) {
    const [c, s, l] = await bad(mode, 'deu de mamar à bebé');
    ok(c === 1 && l === 'descartado', why + ': descartado', l);
    ok(/Que lado|Mama, biberão|Quanto tempo/.test(s), why + ': entra o nlu.js (perguntas de seguimento)', s);
  }
  const [c5, s5, l5] = await bad('error', 'deu de mamar à bebé'); ok(c5 === 1 && l5 === 'erro' && /Que lado|Mama, biberão|Quanto tempo/.test(s5), 'erro do modelo: nlu.js', l5);
  ok(!/Gemini|Nano|modelo/.test(await p.locator('#toast').innerText()), 'nenhum aviso ao descartar');

  // too slow: at 2.5 s, nlu.js without a word
  await p.evaluate(() => { window.__nano.mode = 'gold'; window.__nano.answer = '{"records":[{"type":"bottle","amount":120,"unit":"ml"}]}'; window.__nano.delay = 4000; window.__nano.calls = []; });
  let t0 = Date.now(); await p.evaluate(() => { document.body.classList.remove('open'); lgSubmit('deu de mamar à bebé'); });
  await p.waitForFunction(() => document.body.classList.contains('open'), null, { timeout: 5000 }); const took = Date.now() - t0;
  ok(took >= 2300 && took < 3200, 'demora: espera no máximo 2,5 s', took + ' ms');
  ok(/Que lado|Mama, biberão|Quanto tempo/.test(await sheet(p)) && await nlog(p) === 'tempo esgotado', 'demora: nlu.js e evento "tempo esgotado"', await nlog(p));

  // a detail missing in what the model understood: the follow-up questions, then the confirmation sheet
  await p.evaluate(() => { window.__nano.delay = 200; window.__nano.calls = []; window.__nano.answer = '{"records":[{"type":"bottle","amount":null,"unit":null,"milk":"formula"}]}'; });
  before = await count(p);
  await say(p, 'despachou o biberão de leite em pó'); await p.waitForTimeout(600);
  sh = await sheet(p); ok(/Quantos ml bebeu/.test(sh) && !/Que leite/.test(sh), 'campo em falta: pergunta de seguimento (e não pergunta o leite já dito)', sh);
  await p.evaluate(() => EXTRA_ACTIONS.lgwans({ v: '150' })); await p.waitForTimeout(300);
  sh = await sheet(p); ok(/Percebi 1 registo/.test(sh) && /150/.test(sh) && /Fórmula/i.test(sh), 'depois das perguntas: folha de confirmação', sh);
  ok(await count(p) === before, 'depois das perguntas: ainda nada guardado');

  // two events at once, with a time
  await p.evaluate(() => { window.__nano.calls = []; window.__nano.answer = '{"records":[{"type":"nappy","wet":true,"dirty":true},{"type":"breast","side":"L","duration_min":10,"time":"' + (() => { const d = new Date(Date.now() - 3 * 3600e3); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); })() + '"}]}'; });
  await say(p, 'xixi e coco e depois mamou dez na esquerda'); await p.waitForTimeout(600);
  sh = await sheet(p); ok(/Percebi 2 registos/.test(sh), 'dois registos com hora', sh);

  // switched off: never asked
  await phone(p); await p.evaluate(() => { const c = document.querySelector('[data-dev="nano"]'); c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); window.__nano.calls = []; });
  await say(p, 'fez um cocó esquisito'); await p.waitForTimeout(500);
  ok(await calls(p) === 0, 'desligado: nunca chamado');
  await phone(p); await p.evaluate(() => { const c = document.querySelector('[data-dev="nano"]'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); });

  // the switch belongs to the phone: another baby sees it the same
  ok(await p.evaluate(() => localStorage.getItem('btp:nano')) === 'true', 'interruptor guardado no telemóvel');

  // Mais › Ajuda: state, version, last uses, test screen
  await p.evaluate(() => { document.body.classList.remove('open'); EXTRA_ACTIONS.nanosheet(); }); await p.waitForTimeout(400);
  sh = await sheet(p);
  ok(/Este telemóvel suporta o Gemini Nano\s*Sim/.test(sh) && /Estado\s*Disponível/.test(sh) && /gemini-nano-v2/.test(sh), 'ajuda: suporta, estado e versão', sh);
  ok(/aceite · \d+ ms/.test(sh) && /descartado/.test(sh) && /tempo esgotado/.test(sh), 'ajuda: últimos usos com tempo e resultado', sh);
  await p.evaluate(() => { window.__nano.answer = '{"records":[{"type":"temp","temp":38.2,"temp_unit":"C"}]}'; });
  await p.fill('#nanotxt', 'estava com 38 e 2'); await p.evaluate(() => EXTRA_ACTIONS.nanotest()); await p.waitForTimeout(500);
  const out = await p.locator('#nanoverd').innerText() + '\n' + await p.locator('#nanoout').innerText();
  ok(/^\d+ ms/.test(out) && /Aceite/.test(out) && /"temp":38.2/.test(out), 'ecrã de teste: tempo, veredicto e JSON', out);
  ok(!p.errs.length, 'sem erros na página', p.errs.join(' | '));
  await p.context().close();

  // ---- 3. Model still to download: state in Mais › Ajuda, download with progress, logging never blocked ----
  p = await page({}, () => { setTimeout(() => { window.__nano.status = 'downloadable'; window.__nano.dl = 'never'; }, 0); });
  await p.evaluate(() => { tab = 'more'; msub = 'help'; render(true); });
  const help = await p.evaluate(() => document.querySelector('#view').innerText);
  ok(/Gemini Nano: (ainda por descarregar|a descarregar no telemóvel)/.test(help), 'por descarregar: estado em Mais › Ajuda', help.slice(-400));
  ok(await p.evaluate(() => window.__calls.some(c => c[0] === 'Nano' && c[1] === 'download')), 'ligado por defeito: a transferência é pedida em segundo plano');
  await p.evaluate(() => { window.__nano.status = 'downloadable'; nanoSt.status = 'downloadable'; window.__nano.calls = []; });
  await say(p, 'deu de mamar à bebé'); await p.waitForTimeout(300);
  ok(await calls(p) === 0 && /Que lado|Mama, biberão|Quanto tempo/.test(await sheet(p)), 'por descarregar: o registo não espera pelo modelo');
  await p.evaluate(() => { document.body.classList.remove('open'); EXTRA_ACTIONS.nanosheet(); }); await p.waitForTimeout(300);
  await p.evaluate(() => { window.__nano.dl = 'ok'; EXTRA_ACTIONS.nanodl(); }); await p.waitForTimeout(500);
  sh = await sheet(p); ok(/Estado\s*Disponível/.test(sh), 'transferência concluída: disponível', sh);
  ok(!p.errs.length, 'sem erros na página', p.errs.join(' | '));
  await p.context().close();

  // ---- 4. In the browser (not the APK): the test screen says so; no switch ----
  p = await page(null);
  ok(!/Compreensão avançada/.test(await phone(p)), 'navegador: sem interruptor');
  await p.evaluate(() => { document.body.classList.remove('open'); EXTRA_ACTIONS.nanosheet(); }); await p.waitForTimeout(300);
  ok(/só na app Android/i.test(await sheet(p)), 'navegador: o ecrã diz que é só no APK');
  await p.context().close();

  // ---- 5. The live version: the switch and the button in Mais › Ajuda only on a phone with Gemini Nano; on the
  // others, everything as before, with no notice and no error ----
  const help2 = async p => { await p.evaluate(() => { document.body.classList.remove('open'); tab = 'more'; msub = 'help'; render(true); }); return p.evaluate(() => document.querySelector('#view').innerText); };
  p = await page({}, null, true);
  const liveOn = await p.evaluate(() => NANO_LIVE), testOnly = await p.evaluate(() => TEST_ONLY());
  ok(!testOnly, 'live: as partes só de testes estão desligadas');
  ok(liveOn ? /Compreensão avançada \(Gemini Nano no telemóvel\)/.test(await phone(p)) : !/Compreensão avançada/.test(await phone(p)), `live (NANO_LIVE ${liveOn}): interruptor só com suporte e com o Nano ligado no live`);
  ok(liveOn ? /Compreensão avançada/.test(await help2(p)) : !/Compreensão avançada/.test(await help2(p)), 'live: botão em Mais › Ajuda só com suporte');
  if (liveOn) { await p.evaluate(() => { window.__nano.answer = '{"records":[{"type":"nappy","time":null,"minutes_ago":null,"duration_min":null,"side":null,"amount":null,"unit":null,"milk":null,"wet":false,"dirty":true,"color":"yellow","consistency":"soft","temp":null,"temp_unit":null,"medicine":null,"foods":null,"notes":null}]}'; window.__nano.calls = []; });
    await say(p, 'a fralda tinha para lá uma coisa mole e amarelo torrado'); await p.waitForTimeout(600); ok(await calls(p) === 1, 'live com suporte: o Nano é usado'); }
  ok(!p.errs.length, 'live com suporte: sem erros', p.errs.join(' | '));
  await p.context().close();
  for (const [o, set, nm] of [[{}, () => { setTimeout(() => { window.__nano.status = 'unavailable'; }, 0); }, 'telemóvel sem suporte'], [{ nano: false }, null, 'APK sem o plugin'], [null, null, 'navegador']]) {
    p = await page(o, set, true);
    ok(!/Compreensão avançada|Gemini Nano/.test(await phone(p)), `live, ${nm}: sem interruptor`);
    ok(!/Compreensão avançada|Gemini Nano/.test(await help2(p)), `live, ${nm}: sem botão nem aviso em Mais › Ajuda`);
    await say(p, 'fez um cocó esquisito'); await p.waitForTimeout(300);
    ok(o === null || o.nano === false || await calls(p) === 0, `live, ${nm}: nunca chamado`);
    ok(/Percebi|Não percebi|Que |cocó|Fralda/i.test(await sheet(p)), `live, ${nm}: registo como antes`, await sheet(p));
    ok(!p.errs.length, `live, ${nm}: sem erros`, p.errs.join(' | '));
    await p.context().close();
  }

  await b.close();
  console.log(`${n - fails}/${n} verificações passaram`);
  process.exit(fails ? 1 : 0);
})();
