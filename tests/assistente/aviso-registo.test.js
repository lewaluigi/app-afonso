'use strict';
/* T-105n: decisão do dono de 25/12. «o irmão está com febre mas ele mamou bem às sete» abre primeiro a ajuda, com o número de emergência, e:
     A  o registo contado na mesma frase está à vista na ajuda, sem rolar o ecrã, com o que é e a hora
        Num ecrã de 360 × 640 cabem o aviso do 112, o botão de ligar e três registos, sem a caixa de escrever por cima
     B  fechar sem confirmar (botão, voltar do telemóvel, ou já na confirmação) diz que ficou um registo por guardar, e a frase volta à caixa
     C  confirmar guarda, sem esse aviso, e fechar outra folha a seguir não o repete
     D  sem nada para registar não há cartão nem aviso; um medicamento negado nunca aparece como toma
   Em inglês, espanhol e francês a febre do irmão ainda vem como um sintoma a mais (igual na 104; está na lista da 105): MAIS = 1. Fica à vista no cartão e
   pode ser tirada na confirmação. Quando isso for corrigido, MAIS passa a 0. No português, só enquanto as regras do falado se preparam, logo a abrir.
   Uso: node tests/assistente/aviso-registo.test.js   PARA=<pasta da app>   FOTOS=<pasta para as capturas> */
process.env.TZ = 'Europe/Lisbon';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const W = path.resolve(process.env.PARA || path.join(__dirname, '..', '..', 'web-beta')), TP = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
let n = 0, bad = 0; const ok = (v, m, x) => { n++; if (!v) { bad++; console.log('  ✗ T-105n ' + m + (x != null ? ' · ' + JSON.stringify(x).slice(0, 500) : '')); } };
const L = {
  pt: { um: 'o irmão está com febre mas ele mamou bem às sete', dois: 'o irmão está com febre mas ele mamou às sete e fez cocó às oito', nada: 'o irmão está com febre', nega: 'o irmão está com febre e não lhe dei brufen, mamou às sete', peito: /Peito/, w: n => n > 1 ? `Ficaram ${n} registos por guardar.` : 'Ficou 1 registo por guardar.', caixa: /caixa de escrever/ },
  'pt-BR': { um: 'o irmão está com febre mas ele mamou bem às sete', dois: 'o irmão está com febre mas ele mamou às sete e fez cocô às oito', nada: 'o irmão está com febre', nega: 'o irmão está com febre e não dei dipirona, mamou às sete', peito: /Peito/, w: n => n > 1 ? `Ficaram ${n} registros por guardar.` : 'Ficou 1 registro por guardar.', caixa: /caixa de (?:escrever|texto)/ },
  en: { um: 'his brother has a fever but he breastfed at seven', dois: 'his brother has a fever but he breastfed at 7am and had a dirty nappy at 8am', nada: 'his brother has a fever', nega: "his brother has a fever, I didn't give him calpol, he breastfed at 7am", peito: /Breast/i, MAIS: 1, w: n => n > 1 ? `${n} entries were not saved.` : '1 entry was not saved.', caixa: /in the text box/ },
  es: { um: 'su hermano tiene fiebre pero él tomó el pecho a las siete', dois: 'su hermano tiene fiebre pero él tomó el pecho a las siete e hizo caca a las ocho', nada: 'su hermano tiene fiebre', nega: 'su hermano tiene fiebre, no le di apiretal, tomó el pecho a las siete', peito: /Pecho/i, MAIS: 1, w: n => n > 1 ? `Quedaron ${n} registros sin guardar.` : 'Quedó 1 registro sin guardar.', caixa: /cuadro de texto/ },
  fr: { um: 'son frère a de la fièvre mais il a tété à sept heures', dois: 'son frère a de la fièvre mais il a tété à sept heures et il a fait caca à huit heures', nada: 'son frère a de la fièvre', nega: "son frère a de la fièvre, je ne lui ai pas donné de doliprane, il a tété à sept heures", peito: /Sein/i, MAIS: 1, w: n => n > 1 ? `${n} notes n'ont pas été enregistrées.` : "1 note n'a pas été enregistrée.", caixa: /zone de texte/ }
};
(async () => {
  const srv = http.createServer((q, a) => { const f = path.join(W, path.normalize(decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html')))); fs.readFile(f, (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': TP[path.extname(f)] || 'application/octet-stream' }); a.end(e ? '' : b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  await Promise.all(Object.keys(L).map(async lang => {
    const T = L[lang], X = T.MAIS || 0, c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
    await p.addInitScript(l => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('bt:me', 'Mãe'); s('bt:ver', 9999); s('bt:lang', l); s('btp:lang', l); s('bt:country', 'PT'); s('bt:hideInstall', true); }, lang); await p.goto(url); await p.waitForFunction(() => typeof lgSubmit === 'function' && typeof put === 'function' && document.querySelector('#lgin'));
    // logo a abrir, com as regras do português falado ainda por preparar, e outra vez com tudo pronto
    const limpa = () => p.evaluate(() => { if (document.body.classList.contains('open')) closeSheet(); recs.clear(); cache = {}; setS({ name: 'B', dob: '2025-10-10' }, true); toastOff(); document.querySelector('#toast').textContent = ''; document.querySelector('#lgin').value = ''; render(); });
    const diz = async t => { await limpa(); await p.fill('#lgin', t); await p.click('#lbar [data-a="lgsend"]'); await parada(); };
    // a folha sobe e rola até à resposta: só se mede quando o cartão está parado (numa máquina lenta 450 ms não chegavam)
    const parada = () => p.evaluate(async () => { let a = null, k = 0; for (let i = 0; i < 100 && k < 4; i++) { await new Promise(r => setTimeout(r, 80)); const e = document.querySelector('#sheet .askpend, #sheet .askans'), y = e ? e.getBoundingClientRect().top : -1; k = y === a ? k + 1 : 0; a = y; } });
    const ve = () => p.evaluate(() => { const Q = s => document.querySelector(s), k = Q('#sheet .askpend'), b = k && k.getBoundingClientRect(), t = Q('#toast'), barra = Q('#sheet .askin'), fim = Math.min(innerHeight, barra ? barra.getBoundingClientRect().top : innerHeight); return { aberta: document.body.classList.contains('open'), alarme: !!Q('#sheet .askans.alarm .alert.red'), tel: (Q('#sheet .askans.alarm a[href^="tel:"]') || { getAttribute() { } }).getAttribute('href'), cartao: k ? k.innerText : '', linhas: k ? k.querySelectorAll('li').length : 0, visivel: !!b && b.top >= 0 && b.bottom <= fim, depois: !!k && !!(Q('#sheet .alert.red').compareDocumentPosition(k) & 4), toast: t.classList.contains('on') ? t.innerText : '', caixa: Q('#lgin').value, gravados: [...recs.values()].filter(r => r.k !== 'settings').map(r => r.k + ' ' + (r.m || r.name || r.text || '') + ' ' + new Date(r.ts).toTimeString().slice(0, 5)) }; });
    const cartao = (r, m, frio) => { ok(r.aberta && r.alarme && r.tel === 'tel:112' && r.depois, `A (${lang}) ${m}: a ajuda abre primeiro, com o 112`, r); ok((frio ? r.linhas >= 1 : r.linhas === 1 + X) && T.peito.test(r.cartao) && /0?7:00/.test(r.cartao) && r.visivel, `A (${lang}) ${m}: a mamada das 7 à vista, sem rolar`, r); ok(!r.gravados.length, `A (${lang}) ${m}: nada gravado sozinho`, r); };
    const fechada = async () => { await p.waitForFunction(() => { const t = document.querySelector('#toast'); return !t.classList.contains('on') || t.innerText; }, null, { timeout: 5000 }); return ve(); }; // (o aviso entra com uma animação)
    const perdeu = (r, w, t, m) => { ok(!r.aberta && r.toast.includes(T.w(w)) && !r.gravados.length, `B (${lang}) ${m}: avisa que ficou por guardar`, r); ok(r.caixa === t && T.caixa.test(r.toast), `B (${lang}) ${m}: a frase volta à caixa, e diz-se`, r); };
    await diz(T.um); cartao(await ve(), 'acabada de abrir', true);
    if (/^pt/.test(lang)) await p.waitForFunction(() => falaWarm.done, null, { timeout: 60000 });
    await parada(); cartao(await ve(), 'com as regras do falado prontas');
    if (process.env.FOTOS) { await p.screenshot({ path: path.join(process.env.FOTOS, `ajuda-febre-${lang}.png`) }); }
    await diz(T.um); cartao(await ve(), 'escrita'); await p.click('#sheet [data-a="close"]'); perdeu(await fechada(), 1 + X, T.um, 'fechar no botão');
    if (process.env.FOTOS) await p.screenshot({ path: path.join(process.env.FOTOS, `por-guardar-${lang}.png`) });
    await diz(T.dois); { const r = await ve(); ok(r.linhas === 2 + X && /0?8:00/.test(r.cartao) && r.visivel, `A (${lang}) dois registos à vista`, r); } await p.goBack(); await p.waitForTimeout(300); perdeu(await fechada(), 2 + X, T.dois, 'voltar do telemóvel');
    for (const [w, h] of [[360, 640], [360, 740], [412, 915]]) {
      await limpa(); await p.setViewportSize({ width: w, height: h }); await diz(T.dois);
      const r = await p.evaluate(() => { const R = s => document.querySelector(s).getBoundingClientRect(), topo = R('#sheet').top, fim = Math.min(innerHeight, R('#sheet .askin').top), v = s => { const x = R(s); return x.top >= topo && x.bottom <= fim; }; return { topo, fim, frase: v('#sheet .alert > b'), ligar: v('#sheet .alert a[href^="tel:"]'), lista: v('#sheet .askpend ul'), botao: v('#sheet .askpend button'), y: R('#sheet .askpend ul').bottom }; });
      ok(r.frase && r.ligar && r.lista && (h < 700 || r.botao), `A (${lang}) ${w} × ${h}: o 112 e os registos à vista ao mesmo tempo`, r);
      if (process.env.FOTOS && w === 360 && h === 640) await p.screenshot({ path: path.join(process.env.FOTOS, `ajuda-febre-${lang}-360x640.png`) });
    }
    await limpa(); await p.setViewportSize({ width: 390, height: 844 }); await diz(T.dois); await p.evaluate(() => closeSheet()); await fechada();
    // a mesma frase, a partir da caixa onde ficou; ver uma folha do guia pelo meio não a perde
    await p.evaluate(() => { toastOff(); }); if (!await p.inputValue('#lgin')) await p.fill('#lgin', T.dois); /* (na versão antiga a frase não volta: a falha já ficou dita acima) */ await p.click('#lbar [data-a="lgsend"]'); await p.waitForTimeout(300); { const k = await p.$('#sheet .askans.alarm [data-a="kb"]'); if (k) { await k.click(); await p.waitForTimeout(200); } ok(!!k, `(${lang}) a ajuda leva ao guia`); } await p.click('#sheet [data-a="close"]'); perdeu(await fechada(), 2 + X, T.dois, 'fechar no guia aberto da ajuda');
    await diz(T.um); await p.click('#sheet [data-a="askact"]'); await p.waitForTimeout(300); for (let i = 0; i < 4 && !await p.$('#sheet [data-a="lgsave"]'); i++) await p.click('#sheet [data-a="lgwskip"]'); await p.click('#sheet [data-a="close"]'); perdeu(await fechada(), 1 + X, T.um, 'fechar na confirmação');
    await diz(T.um); await p.click('#sheet [data-a="askact"]'); await p.waitForTimeout(300); for (let i = 0; i < 4 && !await p.$('#sheet [data-a="lgsave"]'); i++) await p.click('#sheet [data-a="lgwskip"]'); await p.click('#sheet [data-a="lgsave"]'); await p.waitForTimeout(350);
    { const r = await ve(); ok(r.gravados.length === 1 + X && r.gravados.includes('feed breast 07:00') && ![1, 2, 3].some(k => r.toast.includes(T.w(k))) && !r.caixa, `C (${lang}) confirmar guarda a mamada das 7, sem aviso`, r); }
    await p.evaluate(() => { toastOff(); askOpen(''); }); await p.waitForTimeout(100); await p.evaluate(() => closeSheet()); { const r = await fechada(); ok(!r.toast && !r.caixa, `C (${lang}) fechar outra folha não repete o aviso`, r); }
    await diz(T.nada); { const r = await ve(); ok(r.alarme && (!r.linhas || !T.peito.test(r.cartao)), `D (${lang}) sem mamada, nenhuma mamada no cartão`, r); if (!r.linhas) { await p.evaluate(() => closeSheet()); const z = await fechada(); ok(!z.toast, `D (${lang}) sem registo não há aviso`, z); } }
    await diz(T.nega); { const r = await ve(), t = await p.evaluate(() => (askState.A.pend || []).map(x => x[0])); ok(r.alarme && T.peito.test(r.cartao) && !t.includes('med'), `D (${lang}) um medicamento negado não aparece como toma`, [r, t]); }
    ok(!errs.length, `(${lang}) sem erros na página`, errs.slice(0, 3)); await c.close();
  }));
  await b.close(); srv.close(); console.log(`Registo na ajuda (T-105n): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
