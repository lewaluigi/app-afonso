'use strict';
/* T-104z: decisões do dono de 24/12.
     A  uma queda, um engasgo ou um bebé que deixou de respirar, no meio de uma conversa contínua, mostram o mesmo aviso de perigo da frase escrita, nas
        cinco línguas, mesmo depois das primeiras 300 letras; nada é gravado sozinho, a conversa inteira fica na caixa, e o botão regista tudo: a queda
        como nota, com a sua hora, e as outras ações com a delas
     B  coisas que caem, adormecer e frases negadas não são alarme
     C  centro antivenenos: 800 250 250 só quando o país é Portugal, seja qual for a língua; o 112 vem primeiro; nos outros países só a emergência
   Uso: node tests/assistente/perigo-conversa.test.js   PARA=<pasta da app> */
process.env.TZ = 'Europe/Lisbon';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const W = path.resolve(process.env.PARA || path.join(__dirname, '..', '..', 'web-beta')), TP = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
let n = 0, bad = 0; const ok = (v, m, x) => { n++; if (!v) { bad++; console.log('  ✗ T-104z ' + m + (x != null ? ' · ' + JSON.stringify(x).slice(0, 400) : '')); } };
// [frase, os registos que o botão deve abrir: tipo, hora]
const QUEDA = {
  pt: [['mamou às 10 na esquerda, caiu do sofá às 11 e mudei a fralda às 12', ['feed 10:00', 'note 11:00', 'nappy 12:00']], ['dormiu das 10 às 11 e caiu da cama às 12', ['sleep 10:00', 'note 12:00']], ['caiu da cama às 14h e dei 5 ml de brufen às 15h', ['note 14:00', 'med 15:00']], ['a bebé caiu do colo às 13h', ['note 13:00']], ['às 9 bateu com a cabeça na mesa', ['note 09:00']], ['mudei a fralda às 10 e levou um tombo às 11', ['nappy 10:00', 'note 11:00']]],
  'pt-BR': [['troquei a fralda às 10 e o nenê caiu do sofá às 11', ['nappy 10:00', 'note 11:00']], ['caiu da cama às 14h e dei 5 ml de dipirona às 15h', ['note 14:00', 'med 15:00']]],
  en: [['changed the nappy at 10 and he fell off the bed at 11', ['nappy 10:00', 'note 11:00']], ['she fell off the sofa at 2pm and I gave 5 ml of calpol at 3pm', ['note 14:00', 'med 15:00']], ['she hit her head on the table at 9', ['note 09:00']], ['he fell off the bed asleep at 9', ['note 09:00']]],
  es: [['cambié el pañal a las 10 y se cayó de la cama a las 11', ['nappy 10:00', 'note 11:00']], ['se cayó del sofá a las 14 y le di 5 ml de dalsy a las 15', ['note 14:00', 'med 15:00']]],
  fr: [["j'ai changé la couche à 10h et il est tombé du lit à 11h", ['nappy 10:00', 'note 11:00']], ["elle est tombée du canapé à 14h et j'ai donné 5 ml de doliprane à 15h", ['note 14:00', 'med 15:00']]]
};
const ENGASGO = {
  pt: ['bebeu 120 ml às 10 e engasgou-se', 'engasgou-se com o leite', 'mudei a fralda às 10 e está engasgado', 'mamou às 10 e deixou de respirar'], 'pt-BR': ['mamou às 10 e engasgou com o leite', 'engasgou às 11'],
  en: ['drank 120 ml at 10 and choked', "changed the nappy and she's choking", 'she stopped breathing'], es: ['tomó 120 ml a las 10 y se atragantó', 'se ha atragantado con la leche'], fr: ["il a bu 120 ml à 10h et s'est étouffé", "elle s'étouffe avec le lait"]
};
const NAO = {
  pt: ['a chucha caiu no chão', 'caiu no sono às 10', 'a febre caiu para 37 às 11', 'não caiu e não se engasgou', 'quase caiu da cama', 'o coto do umbigo caiu às 9', 'mudei a fralda e vestiu o body azul', 'mamou às 10 e dormiu', 'o Brufen caiu ao chão e partiu-se', 'a febre já caiu para trinta e sete', 'dei o remédio das convulsões às 8'], 'pt-BR': ['a Novalgina caiu toda no chão', 'caiu no sono às 10', 'a chupeta caiu no chão'],
  en: ['she fell asleep at 10', 'fell um um asleep at 11:30', 'drank 140 ml fell fell asleep', 'changed a nappy and fell asl eep at 7', 'fell as leep 20 minutes ago', 'the fever fell to 37', 'her dummy fell out', 'he almost fell', "she didn't choke", 'I dropped him at my mum at 9', 'gave him the seizure meds at 8', "he can't breathe through his nose"], es: ['se cayó dormida a las 10', 'el chupete se cayó al suelo', 'no se atragantó', 'se me cayó el bote de Junifen'], fr: ['la fièvre est tombée à 11h', 'la tétine est tombée', "il n'est pas tombé", 'elle est tombée malade']
};
const LONGA = { pt: ['mamou às 8 na esquerda durante 10 minutos, mudei a fralda às 8 e meia com xixi, dormiu das 9 às 10, mamou às 11 na direita durante 12 minutos, mudei a fralda às 11 e meia com cocó, tomou banho às 12, dormiu das 12 e meia às 13, mamou outra vez às 13 e meia na esquerda, mudei a fralda às 13 e 45 com xixi e ', 'caiu da cama às 14', 'bebeu lixívia às 14'],
  en: ['nursed at 8 on the left for 10 minutes, changed a wet nappy at half past 8, slept from 9 to 10, nursed at 11 on the right for 12 minutes, changed a dirty nappy at half past 11, had a bath at 12, slept from half past 12 to 1pm, nursed again at half past 1 on the left side for 9 minutes, changed a wet nappy at 13:45 and ', 'fell off the bed at 2pm', 'drank bleach at 2pm'] };
const TOX = { pt: ['bebeu lixívia', 'bebeu lixívia e está inconsciente'], 'pt-BR': ['bebeu água sanitária', 'bebeu água sanitária e teve uma convulsão'], en: ['drank bleach', 'drank bleach and is not breathing'], es: ['bebió lejía', 'bebió lejía y está inconsciente'], fr: ['il a bu de la javel', 'il a bu de la javel et il respire mal'] };
(async () => {
  const srv = http.createServer((q, a) => { const f = path.join(W, path.normalize(decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html')))); fs.readFile(f, (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': TP[path.extname(f)] || 'application/octet-stream' }); a.end(e ? '' : b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  for (const lang of ['pt', 'pt-BR', 'en', 'es', 'fr']) {
    const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await p.clock.install({ time: new Date('2026-07-15T14:20:00Z') });
    await p.addInitScript(l => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('bt:me', 'Mãe'); s('bt:ver', 9999); s('bt:lang', l); s('btp:lang', l); s('bt:country', 'PT'); s('bt:hideInstall', true); }, lang); await p.goto(url); await p.waitForFunction(() => typeof lgSubmit === 'function' && typeof lgTalk === 'function' && typeof put === 'function');
    // o país é uma escolha guardada em bruto (lsRaw): muda-se sem recarregar
    const ve = (t, como, pais) => p.evaluate(async ([t, como, pais]) => { LS.set('country', pais || 'PT'); recs.clear(); cache = {}; setS({ name: 'B', dob: '2025-10-10' }, true); document.body.classList.remove('open'); const Q = s => document.querySelector(s); Q('#sheet').innerHTML = ''; lgDraft = []; lgCtx = null; lgW = null; Q('#lgin').value = '';
      if (como === 'conversa') lgTalk(t); else { Q('#lgin').value = t; Q('#lbar [data-a="lgsend"]').click(); } await new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); });
      const al = Q('#sheet .askans.alarm .alert.red'), o = { pais: countryCode(), aviso: !!al && document.body.classList.contains('open') ? al.innerText : '', tel: [...document.querySelectorAll('#sheet .askans.alarm .alert a')].map(a => a.getAttribute('href')), folha: Q('#sheet').innerText, severo: !!Q('#sheet .severe'), caixa: Q('#lgin').value, gravado: [...recs.values()].filter(r => r.k !== 'settings').length };
      const g = Q('#sheet [data-a="askact"]'); if (al && g) { g.click(); o.rs = lgDraft.map(r => r.k + ' ' + new Date(r.ts).toTimeString().slice(0, 5)); o.txt = lgDraft.filter(r => r.k === 'note' || r.k === 'sym').map(r => r.text || r.name || ''); o.gravado2 = [...recs.values()].filter(r => r.k !== 'settings').length; } return o; }, [t, como, pais]);
    for (const como of ['escrito', 'conversa']) {
      for (const [t, w] of QUEDA[lang]) { const r = await ve(t, como); ok(r.aviso && r.tel[0] === 'tel:112' && r.caixa === t && !r.gravado, `A ${como} (${lang}) «${t}»: o aviso, com o número primeiro, e nada gravado`, r); ok(r.rs && r.rs.slice().sort().join() === w.slice().sort().join() && !r.gravado2, `A ${como} (${lang}) «${t}»: o botão abre ${w.join(', ')}`, r); }
      for (const t of ENGASGO[lang]) { const r = await ve(t, como); ok(r.severo && r.tel[0] === 'tel:112' && r.caixa === t && !r.gravado, `A ${como} (${lang}) «${t}»: aviso grande`, r); ok(r.rs && r.txt && r.txt.length >= 1 && !r.gravado2, `A ${como} (${lang}) «${t}»: o botão regista o engasgo`, r); }
    }
    for (const t of NAO[lang]) { const r = await ve(t, 'conversa'); ok(!r.aviso, `B (${lang}) «${t}» não é alarme`, r); }
    if (LONGA[lang]) for (const fim of LONGA[lang].slice(1)) for (const como of ['escrito', 'conversa']) { const t = LONGA[lang][0] + fim, r = await ve(t, como); ok(t.length > 300 && r.aviso && r.caixa === t && r.folha.includes(fim) && (!/lix|bleach/.test(fim) || r.tel.includes('tel:800250250')), `A ${como} (${lang}) ${t.length} letras que acabam em «${fim}»: o aviso aparece`, r); ok(r.rs && r.rs.length >= 9 && r.rs.includes('note 14:00'), `A ${como} (${lang}) ${t.length} letras, «${fim}»: o botão abre a conversa inteira`, r.rs); }
    for (const pais of ['PT', 'BR', 'US', 'ES', 'FR']) for (const como of ['escrito', 'conversa']) for (const [i, t] of TOX[lang].entries()) {
      const r = await ve(t, como, pais), e = { PT: '112', BR: '192', US: '911', ES: '112', FR: '112' }[pais];
      ok(r.pais === pais && r.severo && r.tel[0] === 'tel:' + e && r.aviso.includes(e), `C ${como} (${lang}, ${pais}) «${t}»: primeiro o ${e}`, r);
      if (pais === 'PT') { const a = r.aviso.indexOf('112'), z = r.aviso.indexOf('800 250 250'); ok(r.tel.join() === 'tel:112,tel:800250250' && a >= 0 && z > a, `C ${como} (${lang}, PT) «${t}»: o 800 250 250 depois do 112`, r); if (i) ok(!/^(?:Se |If |Si )/.test(r.aviso), `C ${como} (${lang}, PT) «${t}»: com sinais graves, o 112 sem condições`, r); }
      else ok(r.tel.length === 1 && !/800\s?250/.test(r.folha) && !/^(?:Se |If |Si )/.test(r.aviso), `C ${como} (${lang}, ${pais}) «${t}»: sem o centro português`, r);
    }
    if (lang !== 'pt') { const r = await ve(TOX[lang][0], 'escrito', 'PT'); if (lang !== 'pt-BR') ok(!/Se não|Centro de Informação|Se o bebé/.test(r.aviso), `C (${lang}) o aviso está na língua da app`, r); }
    ok(!errs.length, `(${lang}) sem erros na página`, errs.slice(0, 3)); await c.close();
  }
  await b.close(); srv.close(); console.log(`Perigo na conversa (T-104z): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
