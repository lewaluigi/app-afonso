'use strict';
/* Parte 2 (versão 98): facilidade de uso, a 390 px, claro e escuro, letra normal e a 200 %, nas 5 línguas.
   - as folhas fecham a deslizar para baixo (com o dedo, de qualquer ponto, quando estão no topo) e o voltar continua a fechar;
   - teclado numérico com vírgula nos ml, peso, altura, temperatura e minutos (a vírgula e o ponto são aceites);
   - botões "agora mesmo, há 5, 10, 15, 30 min" junto à hora;
   - o lado seguinte, o último volume e leite e o último tipo de fralda aparecem como sugestão, nunca selecionados;
   - ecrã ligado (opcional, em Mais > Este telemóvel) enquanto um cronómetro conta;
   - Guardar sempre visível, também com o teclado aberto (ecrã mais baixo).
   Uso: node tests/assistente/facil.test.js [url] */
const { chromium } = require('playwright'); const { demo } = require('/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/v8/ver104t/tests/assistente/demo.js');
const url = process.argv[2] || 'http://127.0.0.1:8767/';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
const LANGS = ['pt'] || ['pt', 'pt-BR', 'en', 'es', 'fr'];
// the new texts of this part, in Portuguese: none may stay in Portuguese in en, es and fr
const PT_NEW = ['Agora mesmo', 'Há 5 min', 'Há 30 min', 'sugerido', 'Manter a luz do telemóvel', 'Gasta mais bateria'];
const ptLeft = (lang, text) => PT_NEW.filter(w => !(lang === 'es' && w === 'sugerido')).filter(w => text.includes(w)); // "sugerido" is Spanish too

async function page(b, lang, theme, big, h = 844) {
  const ctx = await b.newContext({ viewport: { width: 390, height: h }, hasTouch: true, isMobile: true, locale: lang === 'pt-BR' ? 'pt-BR' : lang, timezoneId: 'Europe/Lisbon' });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.addInitScript(([lang, theme]) => {
    if (location.protocol !== 'http:' || sessionStorage.getItem('s')) return;
    const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v));
    set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); set('theme', theme); localStorage.setItem('btp:lang', JSON.stringify(lang)); sessionStorage.setItem('s', '1');
    // a fake screen lock, to see what the app asks for
    window.__wake = []; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: t => { const l = { t, released: false, ev: [], addEventListener(e, f) { this.ev.push(f); }, release() { this.released = true; window.__wake.push('release'); this.ev.forEach(f => f()); return Promise.resolve(); } }; window.__wake.push('request:' + t); return Promise.resolve(l); } } });
  }, [lang, theme]);
  await p.goto('about:blank'); await p.goto(url); await p.waitForTimeout(400);
  const dm = demo(122, Date.now()); dm.recs.push({ id: 'dz', k: 'feed', m: 'breast', ts: Date.now() - 20e3, end: Date.now() + 5e5, lm: 0, rm: 9, s0: 'R', s1: 'R' }); dm.recs = dm.recs.filter(r => !(r.ts > Date.now() - 180e3)); // (uma mamada inventada das 20:46 era mais recente do que a do teste, para quem abria a página às 20:47)
  await p.evaluate(([recs, s, big]) => { setS(s, true); for (const r of recs) put({ ...r }, true); if (big) document.documentElement.style.fontSize = '200%'; render(true); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds, solids: true }, big]);
  p.cdp = await ctx.newCDPSession(p);
  return p;
}
const open = p => p.evaluate(() => document.body.classList.contains('open'));
// a finger on the screen, as Chrome on Android sends it
async function pull(p, x, y, dy) {
  await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let k = 1; k <= 8; k++) await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + dy * k / 8 }] });
  await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await assenta(p);
}
// Guardar inside the screen and not covered by anything
const saveVisible = (p, sel) => p.evaluate(sel => {
  const b = document.querySelector(sel); if (!b) return 'sem botão';
  const r = b.getBoundingClientRect(), vh = (window.visualViewport ? visualViewport.height : innerHeight);
  if (r.height < 10 || r.top < 0 || r.bottom > vh + 0.5) return `fora do ecrã (${Math.round(r.top)}-${Math.round(r.bottom)} de ${Math.round(vh)})`;
  const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && (e === b || b.contains(e)) ? '' : 'tapado por ' + (e ? e.tagName + '.' + e.className : 'nada');
}, sel);
// a point on the sheet, inside the element, where nothing else (the toast, the dark backdrop) is on top
// a folha acabou de subir ou de descer: numa máquina carregada demora mais do que 350 ms, e medir a meio dá posições fora do ecrã
const assenta = async p => { await p.waitForTimeout(350); await p.waitForFunction(() => !document.querySelector('#sheet').getAnimations().length, null, { polling: 50, timeout: 15000 }).catch(() => { }); };
const spot = (p, sel) => p.evaluate(sel => {
  document.querySelector('#toast').classList.remove('on');
  const sh = document.querySelector('#sheet'), s = sh.getBoundingClientRect(), r = document.querySelector(sel).getBoundingClientRect();
  for (let y = Math.max(r.top, s.top) + 4; y < Math.min(r.bottom, s.bottom, innerHeight) - 2; y += 6) for (const x of [r.left + 20, r.left + r.width / 2]) { const e = document.elementFromPoint(x, y); if (e && sh.contains(e) && !e.closest('input, textarea, select, .grab, h3')) return { x, y }; }
  return null;
}, sel);
const noOverflow = p => p.evaluate(() => { const sh = document.querySelector('#sheet'); return sh.scrollWidth <= sh.clientWidth + 1 && document.documentElement.scrollWidth <= 391; });

(async () => {
  const b = await chromium.launch();
  for (const lang of LANGS) for (const theme of ['day', 'night']) for (const big of [false, true]) {
    const tag = `[${lang} · ${theme === 'day' ? 'claro' : 'escuro'} · letra ${big ? '200%' : '100%'}]`;
    const p = await page(b, lang, theme, big);
    ok(await p.evaluate(t => document.documentElement.dataset.theme === t, theme), `${tag} tema aplicado`);
    // ---- the growth form: weight and height with a comma, decimal keypad
    await p.evaluate(() => A.new({ v: 'growth' })); await assenta(p);
    const nums = await p.evaluate(() => [...document.querySelectorAll('#sheet input[name]')].filter(e => ['kg', 'cm', 'hc'].includes(e.name)).map(e => e.type + ':' + e.inputMode));
    ok(nums.length >= 2 && nums.every(x => x === 'text:decimal'), `${tag} peso e altura com teclado decimal (${nums})`);
    ok(await noOverflow(p), `${tag} formulário sem deslocamento para o lado`);
    ok(!(await saveVisible(p, '#sheet .savebar [data-a="save"]')), `${tag} Guardar visível no formulário: ${await saveVisible(p, '#sheet .savebar [data-a="save"]')}`);
    await p.fill('#sheet input[name="kg"]', '6,25'); await p.fill('#sheet input[name="cm"]', '61.5');
    await p.click('#sheet [data-a="save"]'); await p.waitForTimeout(300);
    const g = await p.evaluate(() => list('growth')[0]);
    ok(g && g.kg === 6.25 && g.cm === 61.5, `${tag} 6,25 kg e 61.5 cm guardados (${g && g.kg} / ${g && g.cm})`);
    // a number that is not a number is refused, nothing saved
    const ng = await p.evaluate(() => list('growth').length);
    await p.evaluate(() => A.new({ v: 'growth' })); await p.waitForTimeout(300); await p.fill('#sheet input[name="kg"]', '6,2,5');
    await p.click('#sheet [data-a="save"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => list('growth').length) === ng && await open(p), `${tag} "6,2,5" recusado, nada guardado`);
    await p.evaluate(() => closeSheet()); await p.waitForTimeout(300);
    // ---- past breastfeed: minutes with the keypad, and the time shortcuts
    await p.evaluate(() => A.new({ v: 'breast' })); await assenta(p);
    const mins = await p.evaluate(() => ['lm', 'rm'].map(k => { const e = document.querySelector(`#sheet input[name="${k}"]`); return e ? e.inputMode : 'sem campo'; }));
    ok(mins.every(x => x === 'decimal'), `${tag} minutos de cada lado com teclado decimal (${mins})`);
    const chips = await p.evaluate(() => [...document.querySelectorAll('#sheet .tago button')].map(b => b.dataset.v + '=' + b.textContent.trim()));
    ok(chips.length === 5 && chips.map(x => x.split('=')[0]).join() === '0,5,10,15,30', `${tag} cinco atalhos de hora (${chips.join(' | ')})`);
    if (lang !== 'pt' && lang !== 'pt-BR') ok(!ptLeft(lang, chips.join(' ')).length, `${tag} atalhos traduzidos (${chips.join(' | ')})`);
    await p.fill('#sheet input[name="lm"]', '7,5'); await p.fill('#sheet input[name="rm"]', '4');
    await p.click('#sheet .tago [data-v="15"]'); await p.waitForTimeout(100);
    const t0 = Date.now(); await p.click('#sheet [data-a="save"]'); await p.waitForTimeout(300);
    const f = await p.evaluate(() => list('feed').find(r => r.m === 'breast' && r.lm === 7.5));
    ok(f && Math.abs(f.ts - (t0 - 15 * 60e3)) < 90e3 && f.rm === 4, `${tag} "há 15 min" e 7,5 min à esquerda guardados (${f ? new Date(f.ts).toTimeString().slice(0, 5) : 'nada'})`);
    // ---- temperature typed with a comma; out of range refused
    await p.evaluate(() => A.q({ v: 'temp' })); await assenta(p);
    ok(await p.evaluate(() => { const e = document.querySelector('#tv'); return !!e && e.tagName === 'INPUT' && e.inputMode === 'decimal'; }), `${tag} temperatura com teclado decimal`);
    ok(!(await saveVisible(p, '#sheet .savebar [data-a="tsave"]')), `${tag} Guardar visível na temperatura: ${await saveVisible(p, '#sheet .savebar [data-a="tsave"]')}`);
    const nt = await p.evaluate(() => list('temp').length);
    await p.fill('#tv', '50'); await p.click('#sheet [data-a="tsave"]'); await p.waitForTimeout(250);
    ok(await p.evaluate(() => list('temp').length) === nt, `${tag} 50 °C recusado`);
    await p.fill('#tv', lang === 'en' ? '37.4' : '37,4'); await p.click('#sheet [data-a="tsave"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => (list('temp')[0] || {}).c) === 37.4, `${tag} 37,4 °C guardado`);
    // the meal reminder (Mais › Lembretes) takes a comma too (it kept the old number field in version 98)
    { const g = await p.evaluate(async v => { tab = 'more'; msub = 'remind'; render(true); await new Promise(r => setTimeout(r, 200)); const e = document.querySelector('#view input[data-s="gapH"]'); if (!e) return 'sem campo'; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 100)); const r = [e.type + ':' + e.inputMode, S().gapH]; setS({ gapH: 4 }, true); tab = 'home'; render(true); return r; }, lang === 'en' ? '2.5' : '2,5');
      ok(Array.isArray(g) && g[0] === 'text:decimal' && g[1] === 2.5, `${tag} lembrete de refeição com 2,5 horas (${JSON.stringify(g)})`); }
    await p.evaluate(() => closeSheet()); await p.waitForTimeout(300);
    // ---- suggestions are written, never selected
    await p.evaluate(() => { LS.set('milk', 'breast'); put(ev('feed', { m: 'bottle', ml: 95, milk: 'breast' }), true); put(ev('nappy', { w: false, d: true }), true); put({ ...ev('feed', { m: 'breast', lm: 6, rm: 0, s0: 'L', s1: 'L' }), ts: Date.now() - 60e3, end: Date.now() - 30e3 }, true); });
    await p.evaluate(() => A.q({ v: 'feed' })); await assenta(p);
    const fs = await p.evaluate(() => ({ milkOn: document.querySelectorAll('#sheet [data-n="milk"] .on').length, milkVal: document.querySelector('#sheet [data-n="milk"]').dataset.val, milkSug: [...document.querySelectorAll('#sheet [data-n="milk"] button')].filter(b => b.querySelector('em')).map(b => b.dataset.v), amtSug: [...document.querySelectorAll('#sheet .btn.amt')].filter(b => b.querySelector('em')).map(b => b.dataset.v), amtOn: document.querySelectorAll('#sheet .btn.amt.on').length, side: [...document.querySelectorAll('#sheet [data-a="breast"]')].filter(b => b.querySelector('em')).map(b => b.dataset.v).join(), sideOn: document.querySelectorAll('#sheet [data-a="breast"].on').length, mlIn: (e => e && e.type + ':' + e.inputMode)(document.querySelector('#ml-custom')), text: document.querySelector('#sheet').innerText }));
    ok(fs.milkOn === 0 && fs.milkVal === '' && fs.milkSug.join() === 'breast', `${tag} leite sugerido e não selecionado (${JSON.stringify([fs.milkOn, fs.milkVal, fs.milkSug])})`);
    ok(fs.amtSug.join() === '95' && fs.amtOn === 0, `${tag} último volume (95 ml) sugerido e não selecionado (${fs.amtSug})`);
    // the last feed was the left breast only, so the right one is suggested, and no side comes selected
    ok(fs.side === 'R' && fs.sideOn === 0, `${tag} lado seguinte (direita) sugerido e não selecionado (${fs.side} ${fs.sideOn})`);
    ok(fs.mlIn === 'text:decimal', `${tag} outra quantidade com teclado decimal (${fs.mlIn})`);
    if (lang !== 'pt' && lang !== 'pt-BR') ok(!ptLeft(lang, fs.text).length, `${tag} folha do biberão sem português (${ptLeft(lang, fs.text)})`);
    ok(await noOverflow(p), `${tag} folha do biberão sem deslocamento para o lado`);
    // a custom amount with a comma; with nothing chosen, the suggested milk is used
    await p.fill('#ml-custom', lang === 'en' ? '72.5' : '72,5'); await p.click('#sheet [data-a="bottle"][data-v="custom"]'); await p.waitForTimeout(300);
    const bt = await p.evaluate(() => list('feed').find(r => r.m === 'bottle'));
    ok(bt && bt.ml === 72.5 && bt.milk === 'breast', `${tag} 72,5 ml com o leite sugerido (${bt && bt.ml} ${bt && bt.milk})`);
    await p.evaluate(() => A.q({ v: 'nappy' })); await assenta(p);
    const ns = await p.evaluate(() => [...document.querySelectorAll('#sheet [data-a="nappy"]')].map(b => b.dataset.v + (b.querySelector('em') ? '*' : '') + (b.classList.contains('on') ? '!' : '')));
    ok(ns.join() === 'w,d*,wd', `${tag} última fralda (cocó) sugerida e não selecionada (${ns})`);
    // ---- the sheet closes when pulled down from its middle, not with a short pull, and a tap still works
    const box = await spot(p, '#sheet .row');
    // (no row to pull from counts as a failure, not as a crash of the whole test)
    if (!box) { ok(false, `${tag} puxão curto não fecha (a folha não tem linha visível)`); ok(false, `${tag} deslizar para baixo fecha a folha (a folha não tem linha visível)`); }
    else { await pull(p, box.x, box.y, 40); ok(await open(p), `${tag} puxão curto não fecha`);
      await pull(p, box.x, box.y, 220); ok(!(await open(p)), `${tag} deslizar para baixo fecha a folha`); }
    const nn0 = await p.evaluate(() => list('nappy').length);
    await p.evaluate(() => A.q({ v: 'nappy' })); await assenta(p);
    // a short pull that starts on a button: the click the browser may send at the end of it does not register anything
    const bw = await spot(p, '#sheet [data-a="nappy"][data-v="w"]');
    if (!bw) ok(false, `${tag} um puxão não conta como toque (sem botão visível)`);
    // (sent by the page itself when the finger leaves, as a browser does: asked for from outside, on a busy machine it came after the 400 ms the app waits)
    else { await p.evaluate(() => { window.__tq = 0; document.addEventListener('touchend', () => setTimeout(() => { window.__tq++; document.querySelector('#sheet [data-a="nappy"][data-v="w"]').click(); }), { once: true }); }); await pull(p, bw.x, bw.y, 40); await p.waitForFunction(() => window.__tq === 1); await p.waitForTimeout(300);
      ok(await p.evaluate(() => list('nappy').length) === nn0 && await open(p), `${tag} um puxão não conta como toque`); }
    await p.evaluate(() => closeSheet()); await p.waitForTimeout(450);
    const nn = await p.evaluate(() => list('nappy').length);
    await p.evaluate(() => A.q({ v: 'nappy' })); await assenta(p);
    await p.tap('#sheet [data-a="nappy"][data-v="w"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => list('nappy').length) === nn + 1, `${tag} um toque num botão continua a registar`);
    // a long sheet scrolled down (a lower screen, so that it scrolls): pulling down scrolls back, it does not close
    await p.setViewportSize({ width: 390, height: 560 }); await p.evaluate(() => A.new({ v: 'pump' })); await assenta(p);
    const scrolled = await p.evaluate(() => { const sh = document.querySelector('#sheet'); sh.scrollTop = 120; return sh.scrollTop; });
    ok(scrolled >= 60, `${tag} a folha da extração desloca-se (${scrolled})`);
    if (scrolled >= 60) { const bx = await spot(p, '#sheet .savebar'); if (!bx) ok(false, `${tag} com a folha deslocada, puxar não fecha (sem barra de Guardar)`); else { await pull(p, bx.x, bx.y - 60, 200); ok(await open(p), `${tag} com a folha deslocada, puxar não fecha`); } }
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate(() => closeSheet()); await p.waitForTimeout(250);
    // ---- back still closes
    await p.evaluate(() => A.q({ v: 'nappy' })); await assenta(p);
    await p.goBack({ timeout: 1500 }).catch(() => { }); await p.waitForTimeout(400);
    ok(!(await open(p)), `${tag} voltar fecha a folha`);
    // ---- keyboard open: the screen is lower; Guardar stays visible with the last field focused
    await p.setViewportSize({ width: 390, height: big ? 430 : 400 }); await p.waitForTimeout(200);
    for (const k of ['pump', 'growth', 'breast']) {
      await p.evaluate(k => A.new({ v: k }), k); await assenta(p);
      const last = await p.evaluate(() => { const a = [...document.querySelectorAll('#sheet input[name], #sheet textarea')]; const e = a[a.length - 1]; e.focus(); e.scrollIntoView({ block: 'center' }); return e.name; });
      await p.waitForTimeout(150);
      const v = await saveVisible(p, '#sheet .savebar [data-a="save"]');
      ok(!v, `${tag} teclado aberto (${k}, campo ${last}): Guardar ${v || 'visível'}`);
      const top = await p.evaluate(() => { const sh = document.querySelector('#sheet'); sh.scrollTop = 0; const b = document.querySelector('#sheet .savebar [data-a="save"]').getBoundingClientRect(); return b.bottom <= innerHeight + 0.5; });
      ok(top, `${tag} teclado aberto (${k}), folha no topo: Guardar visível`);
      await p.evaluate(() => closeSheet()); await p.waitForTimeout(250);
    }
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(150);
    // ---- the screen stays on with a timer, only when chosen
    await p.evaluate(() => { tab = 'more'; msub = 'phone'; render(true); }); await p.waitForTimeout(300);
    const tg = await p.evaluate(() => { const e = document.querySelector('input[data-lc="awake"]'); return e ? { on: e.checked, text: e.closest('label').innerText } : null; });
    ok(tg && !tg.on, `${tag} opção do ecrã ligado em Este telemóvel, desligada de início`);
    if (tg && lang !== 'pt' && lang !== 'pt-BR') ok(!ptLeft(lang, tg.text).length, `${tag} opção traduzida (${tg.text.slice(0, 60)})`);
    if (tg && lang === 'pt-BR') ok(/celular/.test(tg.text) && !/telemóvel/.test(tg.text), `${tag} opção em português do Brasil (${tg.text.slice(0, 60)})`);
    // only the breast timer counts: the demo data can have a nap still going at this hour of the day (then the screen
    // rightly stays on after the breast stops), so a sleep or tummy time still running is ended first
    await p.evaluate(() => { for (const k of ['sleep', 'tummy']) { const r = running(k); if (r) put({ ...r, end: Date.now() }, true); } const r = running('feed'); if (r) stopFeed(r, Date.now(), true); A.breast({ v: 'L' }); }); await p.waitForTimeout(1500);
    ok(!(await p.evaluate(() => __wake.length)), `${tag} sem a opção, não pede o ecrã ligado`);
    await p.evaluate(() => { tab = 'more'; msub = 'phone'; render(true); }); await p.waitForTimeout(250);
    if (tg) { await p.locator('input[data-lc="awake"]').scrollIntoViewIfNeeded(); await p.locator('input[data-lc="awake"]').check(); await p.waitForTimeout(1500); }
    ok((await p.evaluate(() => __wake.join())) === 'request:screen', `${tag} com a opção e o peito a contar, pede o ecrã ligado (${await p.evaluate(() => __wake.join())})`);
    await p.evaluate(() => A.stopfeed()); await p.waitForTimeout(1500);
    ok((await p.evaluate(() => __wake.join())) === 'request:screen,release', `${tag} parado o cronómetro, liberta o ecrã (${await p.evaluate(() => __wake.join())})`);
    ok(!p.errs.length, `${tag} sem erros na página (${p.errs[0] || ''})`);
    await p.context().close();
  }
  await b.close();
  console.log(`\n${n - fails}/${n} verificações passaram`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
