'use strict';
/* Gravação contínua ("modo conversa", web-beta/conversa.js): várias sessões do reconhecimento do Android juntas com
   ponto final, resultados parciais guardados quando a sessão acaba sem resultado final, repetições entre sessões
   tiradas, parar só com o botão ou aos 5 minutos (aviso aos 4:30), cancelar sem guardar nada, ecrã ligado,
   diagnóstico por sessão, Vosk contínuo e o Chrome a recomeçar sozinho.
   Uso: node tests/assistente/conversa.test.js [url]   (por omissão http://127.0.0.1:8767/) */
const path = require('path');
const { chromium } = require('playwright'); const { demo } = require('./demo.js'); const { ANDROID_TESTES } = require('./apk-falso.js');
const url = process.argv.slice(2).find(a => a.startsWith('http')) || 'http://127.0.0.1:8767/';
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x ? ' · ' + x : '')); } };

// ---- 1. joining the sessions, without a page ----
const C = require(path.join(__dirname, '../../web-beta/conversa.js'));
{
  const s = C.cvNew(0);
  C.cvHear(s, 'mamou na', false); C.cvHear(s, 'mamou na esquerda às 10', false); C.cvHear(s, 'mamou na esquerda às 10:00', true); C.cvEnd(s, '', 5000);
  C.cvHear(s, 'depois fez cocó', false); C.cvEnd(s, 'no-speech', 9000); // only a partial result: kept
  C.cvHear(s, 'castanho', true); C.cvEnd(s, '', 12000); // the next session goes on
  C.cvEnd(s, 'no-speech', 20000); // silence: nothing added
  ok(C.cvText(s) === 'mamou na esquerda às 10:00. depois fez cocó. castanho', 'sessões juntas com ponto final, parcial guardado', C.cvText(s));
  ok(s.diag.length === 4 && s.diag[1].partial && s.diag[1].err === 'no-speech' && s.diag[0].words === 5 && s.diag[3].words === 0, 'diagnóstico por sessão', JSON.stringify(s.diag));
  const t = C.cvNew(0); C.cvHear(t, 'deu biberão', true); C.cvEnd(t, '', 1); C.cvHear(t, 'deu biberão', true); C.cvEnd(t, '', 2);
  ok(C.cvText(t) === 'deu biberão', 'a mesma frase repetida pela sessão seguinte fica uma vez', C.cvText(t));
  const r2 = C.cvNew(0); for (let k = 0; k < 2; k++) { C.cvHear(r2, 'mudei', false); C.cvHear(r2, 'mudei a fralda', false); C.cvHear(r2, 'mudei a fralda', true); C.cvEnd(r2, '', k + 1); }
  ok(C.cvText(r2) === 'mudei a fralda. mudei a fralda', 'a mesma frase dita duas vezes (ouvida palavra a palavra): fica duas vezes', C.cvText(r2));
  const u = C.cvNew(0); C.cvHear(u, 'mamou na esquerda', true); C.cvEnd(u, '', 1); C.cvHear(u, 'mamou na direita', true); C.cvEnd(u, '', 2);
  ok(C.cvText(u) === 'mamou na esquerda. mamou na direita', 'duas ações parecidas: nenhuma palavra tirada', C.cvText(u));
  const v = C.cvNew(0); C.cvHear(v, 'fez xixi', true); C.cvEnd(v, '', 1); C.cvHear(v, 'fez xixi há três horas', true); C.cvEnd(v, '', 2);
  ok(C.cvText(v) === 'fez xixi. fez xixi há três horas', 'a mesma ação dita outra vez: as palavras ficam', C.cvText(v));
  const m = C.cvNew(0); C.cvHear(m, 'biberão de', true); C.cvEnd(m, '', 1); C.cvHear(m, '120 ml', true); C.cvEnd(m, '', 2); C.cvHear(m, 'mamada', true); C.cvEnd(m, '', 3); C.cvHear(m, 'na mama esquerda', true); C.cvEnd(m, '', 4);
  ok(C.cvText(m) === 'biberão de 120 ml. mamada na mama esquerda', 'uma pausa a meio da frase não põe ponto final', C.cvText(m));
  const w = C.cvNew(0); C.cvHear(w, 'fez xixi,', true); C.cvEnd(w, '', 1); C.cvHear(w, 'e cocó', true); C.cvEnd(w, '', 2); C.cvHear(w, 'pronto.', true); C.cvEnd(w, '', 3); C.cvHear(w, 'ok', true); C.cvEnd(w, '', 4);
  ok(C.cvText(w) === 'fez xixi. e cocó. pronto. ok', 'pontuação no fim de uma sessão: um só ponto', C.cvText(w));
  ok(C.cvText(w, true) === C.cvText(w) && (C.cvHear(w, 'agora', false), C.cvText(w, true) === 'fez xixi. e cocó. pronto. ok. agora'), 'texto em tempo real com a sessão em curso');
}

(async () => {
  const b = await chromium.launch();
  // afternoon: the times said in the tests ("às 10", "às 9:30") are earlier the same day, whatever the hour the tests run
  async function page(o, setup, afternoon) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT' }), p = await ctx.newPage(); p.errs = []; p.ctx = ctx;
    if (afternoon) { const d = new Date(); d.setHours(15, 0, 0, 0); await p.clock.install({ time: d }); }
    p.on('pageerror', e => p.errs.push(e.message));
    if (o !== 'browser') await p.addInitScript(ANDROID_TESTES, o || {});
    await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('lang', 'pt'); set('hideInstall', true); set('micExplained', true); sessionStorage.setItem('s', 1); });
    if (setup) await p.addInitScript(setup);
    await p.goto(url); await p.waitForTimeout(300);
    const dm = demo(122, Date.now()); await p.evaluate(([recs, s]) => { setS(s, true); for (const r of recs) put({ ...r }, true); render(true); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds }]);
    return p;
  }
  const calls = (p, m) => p.evaluate(m => window.__calls.filter(c => c[1] === m), m);

  // ---- 2. the Android recogniser, session after session ----
  let p = await page({ nano: false, vosk: false });
  await p.evaluate(() => { window.__say = ['mamou na esquerda às 10', { text: 'depois fez cocó castanho', final: false }, 'deu-se também o biberão de 120 ml às 9:30']; });
  await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(500);
  const st = (await calls(p, 'start'))[0][2];
  ok(st.cont === true && st.partial === true, 'liga em modo contínuo, com resultados parciais', JSON.stringify(st));
  ok((await calls(p, 'keepAwake')).some(c => c[2].on === true), 'ecrã ligado enquanto grava');
  const live = await p.evaluate(() => ({ t: document.querySelector('#cvtext').textContent, time: document.querySelector('.cvtime').textContent, bars: document.querySelectorAll('.cvwave i').length, rec: !!micCur }));
  ok(live.t === 'mamou na esquerda às 10. depois fez cocó castanho. deu-se também o biberão de 120 ml às 9:30', 'texto a crescer: três sessões juntas, a do meio só com o resultado parcial', live.t);
  ok(live.rec && /^0:0\d$/.test(live.time) && live.bars > 10, 'pausas não param: continua a ouvir, com tempo e onda', JSON.stringify(live));
  ok((await calls(p, 'start')).length === 1, 'os reinícios são do Android: a página não volta a ligar o microfone');
  await p.click('#sheet [data-a="cvstop"]'); await p.waitForTimeout(800);
  ok(await p.locator('#sheet [data-a="lgsave"], #sheet [data-a="lgwans"]').count() >= 1, '"Parar e perceber": o texto todo vai para a leitura (nada guardado ainda)');
  ok((await calls(p, 'keepAwake')).some(c => c[2].on === false), 'no fim, o ecrã volta ao normal');
  const dg = await p.evaluate(() => LS.get('cvDiag', null));
  ok(dg && dg.segs.filter(x => x.words).length === 3 && dg.segs[1].partial && dg.segs[0].words === 5 && dg.words > 15 && dg.mode === 'go', 'diagnóstico: sessões, palavras e parciais', JSON.stringify(dg && dg.segs));
  await p.evaluate(() => closeSheet()); await p.evaluate(() => micDiag()); await p.waitForTimeout(400);
  const dgt = await p.locator('#sheet').innerText();
  ok(/Última gravação contínua/.test(dgt) && /\d sessões \(\d reinícios\)/.test(dgt) && /Sessão 2/.test(dgt) && /só resultado parcial/.test(dgt), 'diagnóstico do microfone mostra a última gravação contínua', dgt.slice(0, 400));
  await p.evaluate(() => closeSheet());
  // cancel: nothing kept
  const before = await p.evaluate(() => recs.size);
  await p.evaluate(() => { window.__say = ['fez xixi agora']; }); await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(300);
  await p.click('#sheet [data-a="cvcancel"]'); await p.waitForFunction(() => !micCur && !document.body.classList.contains('open'), null, { timeout: 8000 }).catch(() => { }); await p.waitForTimeout(400); // (waits for it to end, and the checks below say if it did)
  ok(!(await p.evaluate(() => document.body.classList.contains('open'))) && /cancelada/.test(await p.locator('#toast').innerText()) && await p.evaluate(() => recs.size) === before && !(await p.evaluate(() => !!micCur)), 'Cancelar: fecha, para o microfone e não guarda nada');
  // the sheet closed another way (Android back): the recording stops, nothing kept
  await p.evaluate(() => { window.__say = ['fez xixi agora']; }); await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(300);
  await p.evaluate(() => closeSheet()); await p.waitForFunction(() => !micCur && !cvRun, null, { timeout: 8000 }).catch(() => { }); await p.waitForTimeout(600);
  ok(!(await p.evaluate(() => !!micCur || !!cvRun)) && await p.evaluate(() => recs.size) === before, 'voltar do Android: a gravação para sem guardar');
  // the 5-minute limit (shortened here), with the warning first
  // the warning is written down when it appears, with the recording still on: looked for at a fixed moment, a slow machine looked too late (51953442644)
  await p.evaluate(() => { CV_TEST_MS = { warn: 600, max: 3000 }; window.__say = ['fez xixi agora']; window.__avisos = []; window.__obs = new MutationObserver(() => { const w = document.querySelector('#sheet .cvwarn'); if (w && !w.hidden && w.offsetHeight > 0 && !__avisos.length) __avisos.push({ t: w.innerText, grava: !!micCur && !!cvRun }); }); __obs.observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true }); });
  await p.click('#lbar [data-a="lgmic"]'); await p.waitForFunction(() => !!micCur, null, { timeout: 5000 }).catch(() => { }); await p.waitForFunction(() => !micCur && document.querySelector('#sheet [data-a="lgsave"], #sheet [data-a="lgwans"]'), null, { timeout: 15000 }).catch(() => { });
  const avisos = await p.evaluate(() => { __obs.disconnect(); return __avisos; }); ok(avisos.length === 1 && /Faltam 30 segundos/.test(avisos[0].t) && avisos[0].grava, 'aviso antes do limite, ainda a gravar', JSON.stringify(avisos));
  ok(!(await p.evaluate(() => !!micCur)) && await p.locator('#sheet [data-a="lgsave"], #sheet [data-a="lgwans"]').count() >= 1, 'no limite para sozinho e percebe o que ouviu');
  ok(await p.evaluate(() => CV_MAX_MS === 300000 && CV_WARN_MS === 270000), 'limites reais: 5 minutos, aviso aos 4:30');
  await p.evaluate(() => { CV_TEST_MS = null; closeSheet(); });
  // the screen locked: Android stops the microphone; what was heard is kept and the reason is said
  await p.evaluate(() => { window.__say = ['fez xixi agora']; }); await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(300);
  await p.evaluate(() => { cvRun.hidden = Date.now(); const L = window.Capacitor; window.__calls.push(['x']); micCur.r._fail('audio-capture', 'screen off'); micCur.r._finish(); });
  await p.waitForTimeout(500);
  ok(/ecrã bloqueado/.test(await p.locator('#toast').innerText()) && await p.locator('#sheet [data-a="lgsave"], #sheet [data-a="lgwans"]').count() >= 1, 'ecrã bloqueado: avisa e percebe o que já tinha ouvido');
  ok(!p.errs.length, 'sem erros na página', p.errs.join(' | '));

  // ---- 3. Vosk (no internet): continuous too, the same stop button ----
  p = await page({ nano: false }, () => { });
  await p.evaluate(() => { window.__vosk.installed = { pt: 4e7 }; window.__vosk.say = ['mamou na esquerda', 'fez xixi']; });
  await p.ctx.setOffline(true); await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(600);
  const vs = await p.evaluate(() => window.__vosk.calls.filter(c => c[0] === 'start').map(c => c[1]));
  ok(vs.length === 1 && vs[0].cont === true, 'Vosk em modo contínuo', JSON.stringify(vs));
  ok(await p.evaluate(() => !!micCur && document.querySelector('#cvtext').textContent === 'mamou na esquerda. fez xixi'), 'Vosk: pausas não param, texto junto', await p.locator('#cvtext').innerText().catch(() => ''));
  await p.click('#sheet [data-a="cvstop"]'); await p.waitForTimeout(600);
  ok(await p.evaluate(() => window.__vosk.calls.some(c => c[0] === 'stop')) && await p.locator('#sheet [data-a="lgsave"], #sheet [data-a="lgwans"]').count() >= 1, 'Vosk: "Parar e perceber" para e percebe');
  await p.ctx.setOffline(false);
  ok(!p.errs.length, 'Vosk sem erros', p.errs.join(' | '));

  // ---- 4. Chrome: its recogniser ends after a pause; the page starts it again ----
  p = await page('browser', () => {
    window.__bsay = []; window.__bstarts = 0;
    window.webkitSpeechRecognition = window.SpeechRecognition = class { start() { window.__bstarts++; const s = this; setTimeout(() => s.onstart && s.onstart(), 5); if (!window.__bsay.length) return; const t = window.__bsay.shift(), r = [{ transcript: t }]; r.isFinal = true; setTimeout(() => s.onresult && s.onresult({ results: [r] }), 20); setTimeout(() => { s.onerror && s.onerror({ error: 'no-speech' }); s.onend && s.onend(); }, 40); } stop() { setTimeout(() => this.onend && this.onend(), 10); } abort() { this.stop(); } };
  });
  await p.evaluate(() => { window.__bsay = ['fez cocó agora', 'e mamou na direita']; }); await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => window.__bstarts === 3 && document.querySelector('#cvtext').textContent === 'fez cocó agora. e mamou na direita'), 'Chrome: recomeça depois de cada pausa e junta o texto', await p.evaluate(() => window.__bstarts + ' ' + document.querySelector('#cvtext').textContent));
  await p.click('#sheet [data-a="cvstop"]'); await p.waitForTimeout(500);
  ok(await p.locator('#sheet [data-a="lgsave"], #sheet [data-a="lgwans"]').count() >= 1, 'Chrome: "Parar e perceber"');
  ok(!p.errs.length, 'Chrome sem erros', p.errs.join(' | '));

  // ---- 5. the whole text understood at the end (one sheet): summary, words, records by time, questions, save ----
  p = await page({ vosk: false }, () => { }, true);
  await p.evaluate(() => { window.__nano.status = 'unavailable'; nanoSt = { status: 'unavailable' }; window.__say = ['olha às 10 mamou na esquerda', 'depois fez um cocó castanho', 'há meia hora mamou outra vez na direita uns 15 minutos', 'deu-se também o biberão de 120 às 9:30', 'pronto deixa-me ver', 'e agora mudei a fralda tinha xixi e cocó']; });
  await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(700); await p.waitForFunction(() => /xixi e cocó/.test((document.querySelector('#cvtext') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => { }); await p.click('#sheet [data-a="cvstop"]'); await p.waitForTimeout(700); await p.waitForSelector('#sheet .lgsum', { timeout: 8000 }).catch(() => { });
  const sum = await p.locator('#sheet .lgsum').innerText().catch(() => '');
  ok(/^Percebi 5 registos: /.test(sum) && /biberão de 120 ml às 9:30/.test(sum) && /peito às 10/.test(sum) && /fralda com cocó[,.]/.test(sum) && /peito há meia hora/.test(sum) && /fralda com xixi e cocó agora/.test(sum), 'resumo no topo em linguagem simples', sum);
  const order = await p.evaluate(() => lgDraft.filter(r => !r._unk).map(r => r._upd ? r.end : r.ts));
  ok(order.every((t, i) => !i || t >= order[i - 1]), 'registos por ordem de hora');
  ok(await p.locator('#sheet .lgunk').count() === 0, '"olha", "pronto", "deixa-me ver": conversa ignorada, sem "Não percebi"');
  ok(await p.locator('#sheet .lgheard span').count() >= 4 && await p.locator('#sheet [data-a="lgedtx"]').count() === 1, 'transcrição com as partes coloridas e "Corrigir o texto"');
  ok(await p.locator('#sheet .lgrow.lghq').count() >= 1, 'hora incerta a amarelo (o cocó "depois", sem hora)');
  const nq = await p.locator('#sheet .lgqi').count();
  ok(nq >= 1 && nq <= 3 && await p.locator('#sheet .lgqi [data-a="lgtq"]').count() >= 2, 'perguntas no fim, com botões, no máximo 3', String(nq));
  ok(/Guardar 5 registos/.test(await p.locator('#sheet [data-a="lgsave"]').innerText()) && await p.evaluate(() => LS.get('lgLast', []).length) === 0, '"Guardar 5 registos" e nada guardado antes');
  for (let k = 0; k < 4 && await p.locator('#sheet .lgqi [data-a="lgtq"]').count(); k++) { await p.locator('#sheet .lgqi [data-a="lgtq"]').first().click(); await p.waitForTimeout(150); }
  ok(await p.locator('#sheet .lgqi').count() === 0 && await p.evaluate(() => lgCtx.tq.n) <= 3, 'respondidas: as perguntas desaparecem, nunca mais de 3');
  const before5 = await p.evaluate(() => recs.size); await p.click('#sheet [data-a="lgsave"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => recs.size) - before5 === 5 && await p.evaluate(() => LS.get('lgLast', []).length) === 5, 'guardar: 5 registos no armazenamento');
  // ---- 6. learning from confirmations: every confirmation is an example on this phone (at most 200) ----
  const ex = await p.evaluate(() => lgExGet());
  ok(ex.length === 1 && ex[0].recs.length === 5 && /mamou na esquerda/.test(ex[0].text) && ex[0].fixed === false, 'confirmação guardada como exemplo', JSON.stringify(ex[0] && ex[0].recs));
  ok(await p.evaluate(() => { const L = []; for (let i = 0; i < 230; i++) L.push({ t: i, lang: 'pt', said: 'x', text: 'deu benoron ' + i, recs: [{ t: 'med' }] }); devSet('lgEx', L); lgCtx = { text: 'fez xixi', heard: 'fez xixi' }; lgExSave([{ k: 'nappy', ts: Date.now(), w: 1 }]); return lgExGet().length; }) === 200, 'no máximo 200 exemplos');
  // the family's words: a medicine saved, and a word put right in a confirmation, go to the hints and the repair
  const lx = await p.evaluate(() => { setS({ ...S(), meds: [{ id: 'm1', name: 'Benuron', on: true }] }, true); devSet('lgEx', [{ t: 1, lang: 'pt', said: 'comeu abobra', text: 'comeu abóbora', recs: [{ t: 'solid' }] }]); const X = vozLexicon(); return { bias: X.bias.slice(0, 3), fam: X.family, fix: vozFix('dei benoron', 'pt'), n: X.words.length }; });
  ok(lx.bias[0] === 'Benuron' && lx.fam.includes('abóbora') && lx.fix === 'dei benuron' && lx.n > 100, 'léxico: palavras da família primeiro nas dicas e na reparação', JSON.stringify(lx));
  await p.evaluate(() => micDiag()); await p.waitForTimeout(500);
  ok(/Léxico da app/.test(await p.locator('#sheet').innerText()) && /Dicas enviadas[\s\S]*Benuron/.test(await p.locator('#sheet').innerText()), 'diagnóstico mostra o léxico e a lista enviada');
  await p.evaluate(() => closeSheet());
  ok(!p.errs.length, 'sem erros na página', p.errs.join(' | '));

  // ---- 7. Gemini Nano on the whole text: up to 4 s, the lexicon and up to 8 examples; nothing found by either is lost ----
  p = await page({ vosk: false }, () => { }, true);
  await p.evaluate(() => { nanoSt = { status: 'available' }; window.__nano.status = 'available'; window.__nano.delay = 300; devSet('lgEx', [{ t: 1, lang: 'pt', said: 'mamou na esquerda', text: 'mamou na esquerda às 8', recs: [{ t: 'breast', side: 'L', at: '8:00' }] }]);
    window.__nanoAnswer = () => JSON.stringify({ records: [{ type: 'breast', time: '10:00', side: 'L' }, { type: 'nappy', dirty: true }, { type: 'temp', temp: 37.9 }] });
    window.__say = ['às 10 mamou na esquerda', 'e fez cocó e mediu-se a temperatura que estava normal com trinta e sete e nove']; });
  await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(500); await p.click('#sheet [data-a="cvstop"]'); await p.waitForTimeout(100);
  ok(/A perceber/.test(await p.locator('#sheet').innerText()), '"A perceber…" enquanto pensa');
  await p.waitForTimeout(900);
  await p.waitForFunction(() => !/A perceber…/.test(document.querySelector('#sheet').innerText), null, { timeout: 10000 }).catch(() => { }); 
  const call = await p.evaluate(() => window.__nano.calls.slice(-1)[0]);
  const cx = call ? JSON.parse(call.context) : {};
  ok(call && call.timeout === 4000 && call.maxTokens === 1024 && Array.isArray(cx.words) && cx.words.length > 0 && cx.examples && cx.examples.length === 1, 'Nano: texto longo com 4 s, léxico e exemplos', JSON.stringify({ t: call && call.timeout, w: cx.words, e: cx.examples }));
  const kinds = await p.evaluate(() => lgDraft.map(r => r.k + (r._hv ? ':' + r._hv.f : '')));
  ok(kinds.includes('feed') && kinds.some(k => /^nappy/.test(k)) && kinds.some(k => /^temp/.test(k)), 'junta as duas leituras: nenhum registo perdido', kinds.join(','));
  ok(!p.errs.length, 'Nano sem erros', p.errs.join(' | '));

  console.log(`${n - fails}/${n} verificações passaram`); await b.close(); process.exit(fails ? 1 : 0);
})();
