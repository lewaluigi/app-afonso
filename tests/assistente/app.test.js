'use strict';
/* O assistente ligado na versão de testes. Uso: node tests/assistente/app.test.js [url] */
const { chromium } = require('playwright'); const { demo } = require('./demo.js');
const url = process.argv[2] || 'http://127.0.0.1:8767/';
{ const d = new Date(); if (d.getHours() < 12) { const o = Date.now, k = new Date(d).setHours(16, 0, 0, 0) - d; Date.now = () => o() + k; } } /* a pergunta é sobre hoje: de madrugada ainda não há registos de hoje, e não há sugestões a seguir */
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
async function page(b, extra) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon' });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.addInitScript(extra => { if (location.protocol !== 'http:' || sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); for (const k in extra) set(k, extra[k]); sessionStorage.setItem('s', 1); }, extra || {});
  if (new Date().getHours() < 12) await p.clock.install({ time: Date.now() });
  await p.goto('about:blank'); await p.goto(url); await p.waitForTimeout(400);
  const dm = demo(21, Date.now());
  await p.evaluate(([recs, s]) => { setS(s, true); for (const r of recs) put({ ...r }, true); render(true); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds }]);
  return p;
}
(async () => {
  const b = await chromium.launch();
  let p = await page(b);
  ok(await p.locator('#view [data-a="askopen"]').count() === 1, 'botão Perguntar no Hoje');
  // with ordinary records (3 weeks, 4 months, 9 months), the assistant's notes never show
  for (const age of [21, 122, 274]) { const dm = demo(age, Date.now()); const k = await p.evaluate(([dr, s]) => { for (const r of [...recs.values()]) if (r.k !== "settings" && r.ts) put({ ...r, x: 1 }, true); setS(s, true); for (const r of dr) put({ ...r }, true); render(true); return [askPatternAlerts(alerts()).length, document.querySelectorAll('#view .alert.info.soft').length]; }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds }]); ok(k[0] === 0 && k[1] === 0, `sem avisos com registos normais (${age} dias): ${k}`); }
  await p.click('#view [data-a="askopen"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.body.classList.contains('open')), 'a folha abre');
  ok(await p.locator('#sheet .asksugg button').count() >= 3, 'sugestões iniciais');
  ok(await p.evaluate(() => typeof NLU_VOC !== 'undefined' && !!NLU_VOC), 'vocabulário construído ao abrir a folha');
  await p.fill('#askq2', 'quantas fraldas hoje'); await p.press('#askq2', 'Enter'); await p.waitForTimeout(250);
  ok(/Fraldas/.test(await p.locator('#askout .askint small').innerText()), 'resposta na folha');
  ok(await p.locator('#askout .askmiss').count() === 1, '"Percebi mal" presente');
  await p.click('#sheet .asksugg button >> nth=0'); await p.waitForTimeout(250);
  ok(await p.locator('#askhist .askold').count() === 1, 'histórico da conversa na sessão');
  await p.click('#askout .askmiss'); await p.waitForTimeout(150);
  ok((await p.evaluate(() => LS.get('askMiss', []))).length === 1, '"Percebi mal" guarda a pergunta localmente');
  // Android back closes the sheet
  await p.goBack({ timeout: 1500 }).catch(() => { }); await p.waitForTimeout(400);
  ok(!(await p.evaluate(() => document.body.classList.contains('open'))), 'voltar fecha a folha');
  // the bottom bar: a question goes to the assistant, what happened goes to the log
  await p.fill('#lgin', 'quando mamou?'); await p.press('#lgin', 'Enter'); await p.waitForTimeout(400);
  ok(await p.locator('#sheet #askout .askans').count() === 1, 'pergunta na barra abre o assistente');
  await p.evaluate(() => closeSheet()); await p.waitForTimeout(300);
  await p.fill('#lgin', 'fez xixi às 3 e mamou 15 minutos na esquerda'); await p.press('#lgin', 'Enter'); await p.waitForTimeout(400);
  ok(await p.locator('#sheet .lgl, #sheet [data-a="lgwans"]').count() >= 1, 'o que aconteceu vai para o registo, como antes (a confirmação ou uma pergunta do registo)');
  ok(/Escreve, fala ou pergunta/.test(await p.getAttribute('#lgin', 'placeholder')), 'barra diz "Escreve, fala ou pergunta"');
  await p.evaluate(() => closeSheet());
  // Mais › Dados: the text to copy
  await p.click('#hdr [data-v="more"]'); await p.evaluate(() => { msub = 'data'; render(true); }); await p.waitForTimeout(200);
  ok(await p.locator('#view [data-a="askmisses"]').count() === 1, 'Mais › Dados tem "Enviar perguntas mal percebidas"');
  await p.click('#view [data-a="askmisses"]'); await p.waitForTimeout(300);
  ok(/→/.test(await p.inputValue('#missx')), 'o texto mostra a pergunta e a leitura');
  await p.evaluate(() => closeSheet());
  // the switch in Mais › Este telemóvel
  await p.evaluate(() => { msub = 'phone'; render(true); });
  ok(await p.locator('#view input[data-lc="askNew"]').isChecked(), 'interruptor ligado por defeito');
  await p.click('#view input[data-lc="askNew"]'); await p.click('#nav [data-v="home"]'); await p.waitForTimeout(200);
  ok(await p.locator('#view [data-a="askopen"]').count() === 0, 'desligado: sem botão Perguntar');
  await p.fill('#lgin', 'quando mamou?'); await p.press('#lgin', 'Enter'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => tab === 'chart' && asub === 'ask'), 'desligado: volta o assistente antigo');
  ok(!p.errs.length, 'sem erros: ' + p.errs.join(' | '));
  // phase 5: learning on this phone
  p = await page(b);
  // T-102c: the header, compact when the page is scrolled, changes once and stays. It used to go on and off without end between 29 and
  // 40 px, and a tap on what was next to it had to wait for the screen to stop (that is why this test sometimes ran out of time)
  for (const z of ['100%', '150%', '200%']) { const mau = await p.evaluate(async z => { document.documentElement.style.fontSize = z; const W = ms => new Promise(o => setTimeout(o, ms)), h = document.querySelector('#hdr'), out = []; let k = 0; const o = new MutationObserver(() => k++);
    for (const de of [0, 300]) for (let y = 4; y <= 124; y += 5) { scrollTo({ top: de, behavior: 'instant' }); await W(60); o.observe(h, { attributes: true, attributeFilter: ['class'] }); k = 0; scrollTo({ top: y, behavior: 'instant' }); await W(350); o.takeRecords(); o.disconnect(); if (k > 2) out.push([de, y, k]); }
    document.documentElement.style.fontSize = ''; scrollTo({ top: 0, behavior: 'instant' }); await W(60); return out; }, z); ok(!mau.length, `T-102c, letra a ${z}: o cabeçalho não fica a mudar de tamanho [de, para, mudanças]: ${JSON.stringify(mau)}`); }
  await p.evaluate(() => { openSheet(askSheetHtml()); askRun('quantas fraldas com cocó hoje'); askRun('quantas fraldas com cocó hoje'); closeSheet(); });
  await p.click('#view [data-a="askopen"]'); await p.waitForTimeout(300);
  ok(/cocó/.test(await p.locator('#sheet .asksugg button >> nth=0').innerText()), 'pergunta repetida sobe para a primeira sugestão');
  await p.fill('#askq2', 'a que horas costuma deitar'); await p.press('#askq2', 'Enter'); await p.waitForTimeout(200);
  const bed = await p.evaluate(() => { askState.ctx = null; const P = nluParse('quando é o próximo sono', null, {}); P.raw = 'x'; const A = askShow({ ...P, intent: 'next', alts: [], palts: null, ent: { ...P.ent, kind: 'sleep' } }); return A.lead + ' ' + A.big; });
  ok(/Hora habitual de deitar \d\d:\d\d/.test(bed), 'hora habitual de deitar: ' + bed);
  await p.evaluate(() => closeSheet());
  // many hours without a wet nappy, far more than this baby's usual: a calm note on Hoje
  await p.evaluate(() => { setS({ wetMin: 1 }, true); for (const r of list('nappy').filter(r => r.w && r.ts > Date.now() - 11 * H)) put({ ...r, x: 1 }, true); render(true); }); // the older 24-hour count alert stays out of the way
  ok(/sem fralda molhada/.test(await p.locator('#view').innerText()), 'aviso discreto: muitas horas sem fralda molhada');
  // at most one episode per kind every 12 hours; "Visto" hides it
  await p.click('#view [data-a="askalertseen"]'); await p.waitForTimeout(150);
  ok(!/sem fralda molhada/.test(await p.locator('#view').innerText()), '"Visto" esconde o aviso');
  await p.evaluate(() => { const G = LS.get('askAlertGate', {}); G.PW = { start: Date.now() - 3 * H, live: false, seen: false }; LS.set('askAlertGate', G); render(true); });
  ok(!/sem fralda molhada/.test(await p.locator('#view').innerText()), 'novo episódio antes de 12 horas: não aparece');
  await p.evaluate(() => { const G = LS.get('askAlertGate', {}); G.PW = { start: Date.now() - 13 * H, live: false, seen: false }; LS.set('askAlertGate', G); render(true); });
  ok(/sem fralda molhada/.test(await p.locator('#view').innerText()), 'passadas 12 horas: pode aparecer de novo');
  await p.evaluate(() => { LS.set('askAlerts', false); render(true); });
  ok(!/sem fralda molhada/.test(await p.locator('#view').innerText()), 'aviso desligado em Mais');
  // erase what was learned
  await p.evaluate(() => { LS.set('askVocab', { pupus: 'dirty' }); A.askforget(); A.askforgetok(); });
  ok(JSON.stringify(await p.evaluate(() => [LS.get('askVocab', {}), LS.get('askFreq', {})])) === '[{},{}]', 'apagar o que aprendeu: vocabulário e frequentes vazios');
  ok(!p.errs.length, 'sem erros (fase 5): ' + p.errs.join(' | '));
  // grandparents: ask yes, log no
  p = await page(b, { viewer: true, me: 'Visita' });
  ok(await p.locator('#view [data-a="askopen"]').count() === 1, 'modo só de leitura: botão Perguntar');
  await p.click('#view [data-a="askopen"]'); await p.waitForTimeout(300);
  await p.fill('#askq2', 'regista biberão de 90'); await p.press('#askq2', 'Enter'); await p.waitForTimeout(200);
  ok(/só de leitura/.test(await p.locator('#askout').innerText()), 'modo só de leitura não regista');
  ok(!p.errs.length, 'sem erros (avós): ' + p.errs.join(' | '));
  console.log(`${n - fails}/${n} verificações passaram`); await b.close(); process.exit(fails ? 1 : 0);
})();
