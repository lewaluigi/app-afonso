'use strict';
/* T-104x: o que o verificador que reprovou a 104 deixou na lista (secção B). Cada ponto falha no código de antes e passa no novo.
     B1  vários registos numa frase: a folha de confirmação diz as quantidades, as horas e as ações que não ficaram em registo nenhum
     B2  valores e horas errados sem aviso («5 quilos e meio», metade do biberão, «até ao meio-dia», «depuis 14h»)
     B6  um medicamento negado nunca é o proposto
     B7  cloud.js de antes com app.js novo: o relógio e a sincronização continuam
     B8  um erro ao abrir a gravação ou ao gravar é dito, e a pessoa pode tentar outra vez
   Uso: node tests/assistente/varios.test.js   PARA=<pasta da app> */
process.env.TZ = 'Europe/Lisbon';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { ANDROID_TESTES } = require('./apk-falso.js');
const W = path.resolve(process.env.PARA || path.join(__dirname, '..', '..', 'web-beta')), TP = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
let n = 0, bad = 0; const ok = (v, m, x) => { n++; if (!v) { bad++; console.log('  ✗ T-104x ' + m + (x != null ? ' · ' + JSON.stringify(x).slice(0, 400) : '')); } };
const AGORA = new Date('2026-07-15T14:20:00Z'); // 15:20 em Lisboa
// [língua, frase, o que não se pode perder: cada valor está num registo ou é dito no aviso; e sem aviso só quando está tudo em registos]
const B1 = [
  ['pt', 'bebeu 60 às 10, 90 às 13 e 120 às 15', ['90', '120', '13:00', '15:00']], ['pt', 'mamou às 8, às 11 e às 14', ['11:00', '14:00']], ['pt', 'fralda com xixi às 7, às 10 e às 13', ['10:00', '13:00']], ['pt', 'tomou banho e mamou 120', ['120']], ['pt', 'mamou 100 e depois mais 50', ['50']],
  ['pt-BR', 'mamadeira de 90 às 9, 100 às 12 e 110 às 15', ['100', '110', '12:00', '15:00']], ['pt-BR', 'xixi 9h, cocô 11h', ['09:00', '11:00']], ['pt-BR', 'mamou às 7 e às 11', ['11:00']],
  ['en', 'bottles of 90 at 9, 100 at 12 and 110 at 3', ['100', '110', '12:00', '15:00']], ['en', 'nursed at 8, at 11 and at 2', ['11:00', '14:00']],
  ['es', 'biberón de 120 a las 8 y otro de 100 a las 12', ['100', '12:00']], ['es', 'la bañé y luego biberón de 160', ['baño']], ['es', 'durmió de 9 a 10 y de 13 a 14:30', ['14:30']],
  ['fr', 'biberon de 120 à 8h et un autre de 100 à 12h', ['100', '12:00']], ['fr', 'dormi de 9h à 10h et de 13h à 14h30', ['14:30']]
];
const NADA = [['pt', 'bebeu 120 ml às 14h'], ['pt', 'dormiu das 9 às 11'], ['pt', 'tomou banho às 10'], ['pt', 'temperatura 38,5 às 13h'], ['pt-BR', 'mamou 10 minutos às 14h'], ['en', 'slept from 9 to 11'], ['en', 'wet nappy at 1pm'], ['es', 'biberón de 120 a las 13'], ['fr', 'biberon de 120 ml à 13h']];
// [língua, frase, o registo]
const B2 = [
  ['pt', 'pesou 5 quilos e meio', { k: 'growth', kg: 5.5 }], ['pt-BR', 'pesou 5 kg e meio', { k: 'growth', kg: 5.5 }], ['en', 'weighed 5 kilos and a half', { k: 'growth', kg: 5.5 }], ['es', 'pesó 5 kilos y medio', { k: 'growth', kg: 5.5 }], ['fr', 'il pèse 5 kilos et demi', { k: 'growth', kg: 5.5 }], ['pt', 'pesou 5 quilos', { k: 'growth', kg: 5 }],
  ['pt', 'bebeu só metade do biberão de 120', { ml: 60 }], ['en', 'drank half of the 120 ml bottle', { ml: 60 }], ['es', 'se tomó la mitad del biberón de 120', { ml: 60 }], ['fr', 'il a bu la moitié du biberon de 120', { ml: 60 }], ['pt', 'bebeu um terço do biberão de 120', { ml: 40 }], ['pt', 'bebeu o biberão de 120', { ml: 120 }],
  ['pt', 'dormiu 2 horas até ao meio-dia', { k: 'sleep', h: '10:00', he: '12:00' }], ['en', 'slept 2 hours until noon', { k: 'sleep', h: '10:00', he: '12:00' }], ['es', 'durmió 2 horas hasta las 12', { k: 'sleep', h: '10:00', he: '12:00' }], ['fr', "dormi deux heures jusqu'à midi", { k: 'sleep', h: '10:00', he: '12:00' }],
  ['pt', 'dorme desde as 14h', { k: 'sleep', h: '14:00' }], ['es', 'dormido desde las 2', { k: 'sleep', h: '14:00' }], ['fr', 'il dort depuis 14h', { k: 'sleep', h: '14:00' }], ['en', 'asleep since 2', { k: 'sleep', h: '14:00' }]
];
const HORA = [['es', 'escupió la mitad del Apiretal que le di a la una', '13:00'], ['pt', 'cuspiu metade do ben-u-ron que lhe dei à uma', '13:00']];
// [língua, frase, o proposto, o negado]
const B6 = [['en', 'not Tylenol, it was Motrin', 'Motrin', 'Tylenol'], ['pt', 'não foi ben-u-ron, foi brufen', 'Brufen', 'Ben-u-ron'], ['pt-BR', 'não foi Tylenol, foi dipirona', 'Dipirona', 'Tylenol'], ['es', 'no era Apiretal, era Dalsy', 'Dalsy', 'Apiretal'], ['fr', 'smecta non, tiorfan oui', 'Tiorfan', 'Smecta'], ['fr', "pas du Doliprane, de l'Advil", 'Advil', 'Doliprane']];

(async () => {
  let troca = null;
  const srv = http.createServer((q, a) => { const u = decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html')), f = path.join(W, path.normalize(u)); fs.readFile(f, (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': TP[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); a.end(e ? '' : troca ? troca(u, b) : b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), P = {};
  const page = async (lang, nativa) => {
    const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await p.clock.install({ time: AGORA }); if (nativa) await p.addInitScript(ANDROID_TESTES, { nano: false, vosk: false });
    await p.addInitScript(l => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('bt:me', 'Mãe'); s('bt:ver', 9999); s('bt:lang', l); s('btp:lang', l); s('bt:country', 'PT'); s('bt:hideInstall', true); s('bt:micExplained', true); }, lang);
    await p.goto(url); await p.waitForFunction(() => typeof lgSubmit === 'function' && typeof lgTalk === 'function' && typeof put === 'function');
    await p.evaluate(() => {
      const hh = t => t == null ? '' : new Date(t).toTimeString().slice(0, 5), Q = s => document.querySelector(s);
      window.__limpa = () => { recs.clear(); cache = {}; setS({ name: 'B', dob: '2026-01-10' }, true); document.body.classList.remove('open'); Q('#sheet').innerHTML = ''; lgDraft = []; lgCtx = null; lgW = null; Q('#toast').textContent = ''; Q('#lgin').value = ''; };
      // a pessoa toca sempre no botão principal: guarda o aviso e os medicamentos que viu, e o que ficou gravado
      window.__diz = (t, conversa) => {
        __limpa(); const o = { aviso: '', tomas: [], botao: false }; if (conversa) lgTalk(t); else { Q('#lgin').value = t; Q('#lbar [data-a="lgsend"]').click(); }
        for (let i = 0; i < 30 && document.body.classList.contains('open'); i++) {
          const s = Q('#sheet'), c = a => { const e = s.querySelector('[data-a="' + a + '"]'); if (e) e.click(); return !!e; }, m = s.querySelector('.lgmany'); if (m) { o.aviso = m.innerText; o.botao = !!m.querySelector('[data-a="mdover"]'); }
          if (Q('#mddose')) { o.tomas.push({ nome: Q('#mdname').value, av: [...s.querySelectorAll('.mdwarn')].map(e => e.innerText).join(' ') }); if (!Q('#mdname').value) Q('#mdname').value = 'X'; c('mdheard') || c('mdnodose'); c('mdok'); continue; }
          if (c('mdno') || c('lgwsave') || c('lgsave') || c('scnew')) continue; break; }
        o.rs = [...recs.values()].filter(r => r.k !== 'settings').map(r => ({ k: r.k, name: r.name, ml: r.ml, kg: r.kg, texto: r.text, h: hh(r.ts), he: hh(r.end) })); return o; };
    }); return p; };
  for (const l of ['pt', 'pt-BR', 'en', 'es', 'fr']) P[l] = await page(l);
  for (const [i, m] of ['texto', 'conversa'].entries()) {
    const tem = (rs, x) => rs.some(r => r.h === x || r.he === x || String(r.ml) === x || r.k === 'note' && (r.texto || '').toLowerCase() === x /* (111: o banho dito com o verbo já fica registado, e não só avisado) */), diz = (l, t) => P[l].evaluate(([t, i]) => __diz(t, i), [t, i]);
    for (const [l, t, w] of B1) { const r = await diz(l, t); const F = w.filter(x => !tem(r.rs, x)); ok(r.rs.length && F.every(x => r.aviso.includes(x)) && (F.length ? r.botao : !r.aviso), `B1 ${m} (${l}) «${t}» diz o que falta, ou regista tudo`, r); }
    for (const [l, t] of NADA) { const r = await diz(l, t); ok(!r.aviso && r.rs.length === 1, `B1 ${m} (${l}) «${t}» não avisa sem razão`, r); }
    for (const [l, t, w] of B2) { const r = await diz(l, t); ok(r.rs.length === 1 && Object.keys(w).every(k => r.rs[0][k] === w[k]), `B2 ${m} (${l}) «${t}»`, r.rs); }
    for (const [l, t, h] of HORA) { const r = await diz(l, t); ok(r.aviso.includes(h) || r.rs.some(x => x.h === h), `B2 ${m} (${l}) «${t}» diz a hora`, r); }
    for (const [l, t, sim, nao] of B6) { const r = await diz(l, t), N = r.tomas.map(x => x.nome.toLowerCase()); ok(N.includes(sim.toLowerCase()) && !N.includes(nao.toLowerCase()) && !r.rs.some(x => x.k === 'med' && x.name.toLowerCase() === nao.toLowerCase()), `B6 ${m} (${l}) «${t}»`, r); }
  }
  { // «Juntar registo» acrescenta um registo por preencher, e os outros ficam
    const r = await P.pt.evaluate(() => { __limpa(); lgSubmit('fralda às 9h, 11h e 13h'); for (let i = 0; i < 5 && !document.querySelector('.lgmany'); i++) { const e = document.querySelector('#sheet [data-a="lgwsave"]'); if (e) e.click(); } const a = lgDraft.length, e = document.querySelector('.lgmany [data-a="mdover"]'); if (e) e.click(); return [a, lgDraft.length, document.body.classList.contains('open')]; });
    ok(r[0] === 1 && r[1] === 2 && r[2], 'B1 «Juntar registo» acrescenta um registo', r); }
  { // B8: gravar falha uma vez; a pessoa toca outra vez e fica tudo, uma só vez
    const r = await P.pt.evaluate(() => { __limpa(); const Q = x => document.querySelector(x), o = []; lgSubmit('mudei a fralda com xixi às 12h e dei 3 ml de brufen às 14h'); for (let i = 0; i < 6 && !Q('#mddose'); i++) { const e = Q('#sheet [data-a="lgwsave"],#sheet [data-a="lgsave"]'); if (e) e.click(); }
      Q('[data-a="mdnodose"]').click(); const g = put; let k = 0; put = function (...a) { if (++k === 2) throw new Error('disco cheio'); return g.apply(this, a); }; try { Q('[data-a="mdok"]').click(); } catch (e) { } o.push(!!Q('body.open #mddose'), Q('#toast').textContent); const e = Q('[data-a="mdok"]'); if (e) e.click(); put = g; o.push([...recs.values()].filter(r => r.k !== 'settings').map(r => r.k).sort().join(), document.body.classList.contains('open')); return o; });
    ok(r[0] && /outra vez/.test(r[1]) && r[2] === 'med,nappy' && !r[3], 'B8 gravar falhou uma vez: diz que falhou e o segundo toque grava uma só vez', r); }
  { // B8: um erro entre duas perguntas não leva a frase
    const r = await P.pt.evaluate(() => { __limpa(); const g = lgSheet; lgSubmit('biberão às 13h'); lgSheet = () => { throw new Error('x'); }; try { document.querySelector('#sheet [data-a="lgwsave"]').click(); } catch (e) { } lgSheet = g; return [document.querySelector('#lgin').value, document.querySelector('#sheet').innerText.slice(0, 200)]; }).catch(e => [String(e)]);
    ok((r[0] || '').includes('biberão às 13h'), 'B8 um erro a abrir a folha devolve a frase à caixa', r); }
  { // B8 e B7, no telemóvel
    let p = await page('pt', true);
    const r = await p.evaluate(async () => { const g = openSheet; openSheet = () => { openSheet = g; throw new Error('x'); }; try { document.querySelector('#lbar [data-a="lgmic"]').click(); } catch (e) { } for (let i = 0; i < 20; i++) await Promise.resolve(); const t = document.querySelector('#toast').textContent; openSheet = g; return t; }); await p.clock.runFor(500);
    const t = r || await p.evaluate(() => document.querySelector('#toast').textContent); ok(/microfone/.test(t), 'B8 a gravação não abriu: a app diz e pede outro toque', t); await p.context().close();
    troca = (u, x) => u === '/cloud.js' ? String(x).replace(/\bfunction invStart\b/, 'function invStartDeAntes') : x; p = await page('pt', true); await p.clock.runFor(3000);
    const v = await p.evaluate(() => ({ falta: typeof invStart, bridge: !!window.Capacitor, native: NATIVE })); ok(v.falta === 'undefined' && v.native && !p.errs.length, 'B7 cloud.js de antes com app.js novo não pára a app', { v, errs: p.errs }); troca = null; }
  await b.close(); srv.close(); console.log(`Vários registos, valores e erros (T-104x): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
