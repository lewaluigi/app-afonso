/* The language belongs to the phone, not to a baby. Chosen by hand, it stays chosen after restarting the app, after an
   update and with the cache cleared; changing it with any baby open changes it for all; choices saved per baby by
   earlier versions become one (the open baby's). The microphone diagnostics show the language in use.
   Uso: node tests/assistente/lingua-escolha.test.js [url]   (por omissão http://127.0.0.1:8767/) */
'use strict';
const { chromium } = require('playwright');
const url = process.argv.slice(2).find(a => a.startsWith('http')) || 'http://127.0.0.1:8767/';
let ok = 0, bad = 0;
const check = (name, cond, extra) => { if (cond) ok++; else { bad++; console.log('  ✗ ' + name + (extra ? ' · ' + extra : '')); } };

// the app has loaded and drawn its first screen (a fixed wait was too short on a busy machine)
const ready = p => p.waitForFunction(() => document.readyState === 'complete' && typeof hLeave === 'function' && document.querySelector('#nav') && document.querySelector('#nav').textContent.length > 0, null, { timeout: 20000 });

(async () => {
  const b = await chromium.launch();
  // a Spanish phone: Auto starts in Spanish
  const ctx = await b.newContext({ locale: 'es-ES' }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (!localStorage.getItem('_t')) { localStorage.setItem('_t', '1'); localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '1'); } });
  await p.goto(url); await ready(p);
  check('automática: segue a língua do telemóvel', await p.evaluate(() => LANG) === 'es');

  // choose French by hand in Mais › Língua (the select reloads the app)
  await p.evaluate(() => { tab = 'more'; msub = 'lang'; render(true); });
  await Promise.all([p.waitForNavigation(), p.evaluate(() => { const s = document.querySelector('select[data-lc2="lang"]'); s.value = 'fr'; s.dispatchEvent(new Event('change', { bubbles: true })); })]);
  // wait for the first screen after the reload (a fixed 400 ms was not always enough on a busy machine)
  await p.waitForFunction(() => document.querySelector('#nav') && document.querySelector('#nav').textContent.length > 0, null, { timeout: 10000 }).catch(() => { });
  check('escolha manual aplicada', await p.evaluate(() => [LANG, document.documentElement.lang].join()) === 'fr,fr');
  { const nav = await p.evaluate(() => document.querySelector('#nav').textContent); check('texto do ecrã em francês', /Aujourd'hui/.test(nav), nav); }

  // restart: a new page in the same storage
  await p.close(); const p2 = await ctx.newPage(); p2.on('pageerror', e => errs.push(e.message));
  await p2.goto(url); await ready(p2);
  check('mantém-se depois de reiniciar', await p2.evaluate(() => LANG) === 'fr');

  // update: an older version stored, the news shown, the service worker replaced
  await p2.evaluate(() => { LS.set('ver', APP_VER - 3); });
  await p2.reload(); await ready(p2);
  check('mantém-se depois de uma atualização', await p2.evaluate(() => [LANG, langGet()].join()) === 'fr,fr');
  await p2.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); });
  await p2.reload(); await ready(p2);
  check('mantém-se com a cache apagada', await p2.evaluate(() => LANG) === 'fr');

  // diagnostics: the language in use, and that it was chosen
  await p2.evaluate(() => { document.body.classList.remove('open'); micDiag(); });
  await ready(p2);
  const diag = await p2.evaluate(() => document.querySelector('#micdg').innerText);
  check('diagnóstico mostra a língua da app', /Langue de l'app\s*Français · choisie dans Plus/.test(diag), diag.split('\n').slice(0, 6).join(' | '));

  // a second baby added later keeps the language
  await p2.evaluate(() => { document.body.classList.remove('open'); });
  await Promise.all([p2.waitForNavigation().catch(() => { }), p2.evaluate(() => EXTRA_ACTIONS.babyadd())]);
  await p2.waitForFunction(() => typeof PROFILE !== 'undefined' && PROFILE === '2', null, { timeout: 20000 }); // (the step back in the history, before the new page, also counts as a navigation)
  await ready(p2);
  check('segundo bebé com a mesma língua', await p2.evaluate(() => [PROFILE, LANG].join()) === '2,fr');

  // changing it with the second baby open changes it for the first too
  await p2.evaluate(() => { tab = 'more'; msub = 'lang'; render(true); });
  await Promise.all([p2.waitForNavigation(), p2.evaluate(() => { const s = document.querySelector('select[data-lc2="lang"]'); s.value = 'en'; s.dispatchEvent(new Event('change', { bubbles: true })); })]);
  await ready(p2);
  check('mudada no segundo bebé', await p2.evaluate(() => [PROFILE, LANG].join()) === '2,en');
  await Promise.all([p2.waitForNavigation().catch(() => { }), p2.evaluate(() => EXTRA_ACTIONS.babygo({ v: '' }))]);
  await ready(p2);
  check('o primeiro bebé fica com a mesma língua', await p2.evaluate(() => [PROFILE, LANG].join()) === ',en');
  check('guardada uma só vez, no telemóvel', await p2.evaluate(() => Object.keys(localStorage).filter(k => /:lang$/.test(k)).sort().join()) === 'btp:lang');

  // Auto again: back to the phone's language
  await p2.evaluate(() => { tab = 'more'; msub = 'lang'; render(true); });
  await Promise.all([p2.waitForNavigation(), p2.evaluate(() => { const s = document.querySelector('select[data-lc2="lang"]'); s.value = 'auto'; s.dispatchEvent(new Event('change', { bubbles: true })); })]);
  await ready(p2);
  check('voltar a Auto', await p2.evaluate(() => LANG) === 'es');
  check('sem erros na página', !errs.length, errs.join(' | '));

  // choices saved per baby by an earlier version become one: the open baby's wins, the per-baby keys go away
  const mig = async (stored, cur) => {
    const c = await b.newContext({ locale: 'pt-PT' }), q = await c.newPage(), e2 = [];
    q.on('pageerror', e => e2.push(e.message));
    await q.addInitScript(([stored, cur]) => { if (localStorage.getItem('_t')) return; localStorage.setItem('_t', '1'); localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '1'); localStorage.setItem('btp:list', '["","2"]'); if (cur) localStorage.setItem('btp:cur', cur); for (const k in stored) localStorage.setItem(k, JSON.stringify(stored[k])); }, [stored, cur]);
    await q.goto(url); await q.waitForTimeout(400);
    const r = await q.evaluate(() => [LANG, Object.keys(localStorage).filter(k => /:lang$/.test(k)).sort().join(' ')]);
    await q.reload(); await q.waitForTimeout(300);
    r.push(await q.evaluate(() => LANG)); r.push(e2.length);
    await c.close(); return r;
  };
  let r = await mig({ 'bt:lang': 'es', 'bt2:lang': 'fr' }, '2');
  check('migração: fica a do bebé aberto (o segundo)', r.join() === 'fr,btp:lang,fr,0', r.join());
  r = await mig({ 'bt:lang': 'es', 'bt2:lang': 'fr' }, '');
  check('migração: fica a do bebé aberto (o primeiro)', r.join() === 'es,btp:lang,es,0', r.join());
  r = await mig({ 'bt2:lang': 'en' }, '');
  check('migração: o bebé aberto sem escolha fica com a do outro', r.join() === 'en,btp:lang,en,0', r.join());
  r = await mig({}, '');
  check('sem escolha antiga: Auto, nada guardado', r.join() === 'pt,,pt,0', r.join());
  // ---- as folhas da 102 nas outras línguas, com letra a 200% e datas legíveis ----
  for (const lang of ['pt', 'pt-BR', 'en', 'es', 'fr']) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', serviceWorkers: 'block' }), p = await c.newPage();
    await c.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: 'null' }));
    await p.addInitScript(l => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('bt:me', 'Mãe'); s('bt:ver', 9999); s('btp:lang', l); s('bt:hideInstall', 1); }, lang);
    await p.goto(url); await p.waitForFunction(() => typeof gSaveSheet === 'function' && typeof bkOtherHtml === 'function' && document.querySelector('#hdr .name'));
    const L = await p.evaluate(() => LANG); check(`${lang}: língua certa`, L === lang, L);
    const t = await p.evaluate(async () => {
      const o = [], g = () => { o.push(document.querySelector('#sheet').textContent); }; gTok = { t: 't', uid: 'u', email: 'conta-b@example.com' };
      gSaveSheet(); g(); await gLoad(); g(); const f = window.cloudRpc; cloudRpc = async () => 'AAAA'; await gLoad(); g(); cloudRpc = f; openSheet('<p>' + joinWarnHtml() + '</p>' + cloudEraseHtml()); g(); return o;
    });
    check(`${lang}: a conta aparece em todas as folhas do Google`, t.slice(0, 3).every(x => x.includes('conta-b@example.com')), t.slice(0, 3).join(' | ').slice(0, 400));
    if (!/^pt/.test(lang)) { const pt = t.join(' ').match(/Conta:|não tem|Escolhe|Indica a frase|nenhuma família|Ligado|Apagar/g); check(`${lang}: nada em português nas folhas do Google`, !pt, pt + ' em ' + t.join(' | ').slice(0, 500)); }
    const d = await p.evaluate(() => { setS({ ...S(), name: 'Bebé B', dob: '2026-05-05' }, true); openSheet(`<h3>${tr('Apagar a conta Google do servidor?')}<button class="btn sm" data-a="close">${tr('Agora não')}</button></h3>` + bkOtherHtml({ name: 'Bebé A', dob: '2026-04-03' }, 'bk') + cloudEraseHtml()); const sh = document.querySelector('#sheet'); document.documentElement.style.fontSize = '32px'; const b = sh.querySelector('h3 .btn'), r = document.createRange(); r.selectNodeContents(b); const linhas = new Set([...r.getClientRects()].map(x => Math.round(x.top))).size, w = sh.scrollWidth - sh.clientWidth; document.documentElement.style.fontSize = ''; return { txt: sh.textContent, linhas, w, sum: sh.querySelector('summary').getBoundingClientRect().height }; });
    check(`${lang}: as datas estão como no resto da app`, d.txt.includes('03/04/2026') && d.txt.includes('05/05/2026') && !/2026-0/.test(d.txt), d.txt.slice(0, 300));
    check(`${lang}: a 200% o botão do título fica em 2 linhas ou menos e nada sai do ecrã`, d.linhas <= 2 && d.w <= 0, JSON.stringify([d.linhas, d.w]));
    check(`${lang}: o título que abre as opções de apagar tem 44 px`, Math.round(d.sum * 100) / 100 >= 44, d.sum); // (43,99994 a meio da animação de entrada da folha: arredondamento da transformação)
    if (lang === 'pt-BR') {
      const m = await p.evaluate(() => ['Sem ligação ao servidor', 'Ligação para o pediatra', 'Na confirmação', 'Apagar a família não apaga estes acessos: cada um apaga-se aqui.', 'Sem ela, a cópia não se abre noutro telemóvel. Este telemóvel guarda a chave e abre as suas cópias sem a pedir.', 'A seguir, a app pede-te para confirmar.', 'passam a ser partilhados', 'Para retirar o acesso, apaga esse token no GitHub', 'Em caso de dúvida, liga', 'Esta versão não usa servidor.', 'A guardar…'].map(tr));
      const q = ['Sem ligação ao servidor', 'Ligação para o pediatra', 'Na confirmação', 'Apagar a família não apaga estes acessos: cada um apaga-se aqui.', 'Sem ela, a cópia não se abre noutro celular. Este celular guarda a chave e abre as suas cópias sem a pedir.', 'A seguir,', 'passam a ser compartilhados', 'apague esse token no GitHub', 'ligue', 'Esta versão não usa servidor.', 'ndo…'];
      q.forEach((x, i) => check(`pt-BR: «${x}»`, m[i].includes(x), m[i]));
    }
    await c.close();
  }
  await b.close();
  console.log(`${ok}/${ok + bad} verificações passaram`);
  process.exit(bad ? 1 : 0);
})();
