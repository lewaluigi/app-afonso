'use strict';
/* T-104x: lixívia, detergente, uma pilha e outros produtos tóxicos engolidos são um sinal de perigo (vinha de docs/relatorios/e-passa-para-105.md).
   Nas cinco línguas, escrito e na conversa, com hora ou sem ela: o primeiro ecrã manda ligar para o número de emergência do país; a frase
   continua na caixa; o botão regista o que aconteceu com as palavras ditas, e nunca como biberão, refeição ou medicamento. Limpar, comprar
   ou lavar com os mesmos produtos não é alarme.   Uso: node tests/assistente/toxicos.test.js   PARA=<pasta da app> */
process.env.TZ = 'Europe/Lisbon';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const W = path.resolve(process.env.PARA || path.join(__dirname, '..', '..', 'web-beta')), TP = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
let n = 0, bad = 0; const ok = (v, m, x) => { n++; if (!v) { bad++; console.log('  ✗ T-104x ' + m + (x != null ? ' · ' + JSON.stringify(x).slice(0, 350) : '')); } };
// [frase, hora do registo se a frase a diz]
const SIM = {
  pt: [['andou a mastigar uma pilha'], ['esteve a chupar uma pilha'], ['tem uma pilha no nariz'], ['bebeu lixívia'], ['bebeu lixívia às 14h', '14:00'], ['às 15h bebeu lixívia', '15:00'], ['ele bebeu um pouco de lixívia agora'], ['acho que engoliu detergente da loiça'], ['não sei se bebeu lixívia'], ['o bebé lambeu a lixívia'], ['engoliu uma pilha'], ['engoliu uma pastilha da máquina de lavar loiça'], ['pôs lixívia na boca'], ['abriu a lixívia e bebeu'], ['bebeu 20 ml de detergente'], ['engoliu veneno para ratos'], ['encontrei-o a beber lixívia'], ['meteu uma pilha na boca'], ['ingestão de lixívia'], ['mamou às 10 na esquerda, fralda com xixi às 11 e bebeu lixívia às 14h', '14:00']],
  'pt-BR': [['bebeu água sanitária'], ['ela tomou água sanitária às 2 da tarde', '14:00'], ['comeu amaciante'], ['engoliu detergente'], ['bebeu desinfetante'], ['bebeu lixívia']],
  en: [['he was sucking a battery'], ['she has a battery up her nose'], ['drank bleach'], ['she drank some bleach at 2pm', '14:00'], ['he swallowed a button battery'], ["he's drunk washing up liquid"], ['ate a laundry pod'], ['he got hold of the bleach and drank it'], ['put bleach in his mouth'], ['she ate dishwasher detergent'], ['he had some bleach'], ['gave 3 ml of Calpol, he swallowed a button battery at 2pm', '14:00']],
  es: [['estaba chupando una pila'], ['bebió lejía'], ['se bebió un poco de lejía a las 14', '14:00'], ['ha bebido lejía'], ['no sé si bebió lejía'], ['se tragó una pila de botón'], ['bebió detergente'], ['se tomó un trago de lejía'], ['comió una pastilla de lavavajillas']],
  fr: [['il mâchouillait une pile'], ['il a mis une pile dans son nez'], ['il a bu de la javel'], ['il a bu de la javel à 15h', '15:00'], ["il a bu de l'eau de javel"], ['elle a avalé une pile bouton'], ['a mangé une pastille de lave-vaisselle'], ["je crois qu'il a bu du détergent"], ['il a bu du liquide vaisselle'], ["il vient d'avaler de la javel"], ['il a peut-être bu de la javel']]
};
const PERGUNTA = { pt: 'o que faço se ele bebeu lixívia?', 'pt-BR': 'o que eu faço se ele bebeu água sanitária?', en: 'my baby drank bleach, what do I do?', es: '¿qué hago si bebió lejía?', fr: "que faire s'il a bu de la javel ?" };
const NAO = {
  pt: ['não mastigou a pilha', 'esteve a mastigar a colher', 'troquei a pilha do termómetro', 'limpei com lixívia', 'comprei detergente', 'bebeu 100 ml', 'bebeu 100 ml, limpei com lixívia', 'limpei com lixívia e bebeu 100 ml', 'não bebeu lixívia', 'lavei a roupa com detergente e ele comeu sopa', 'tomou ácido fólico', 'mamou e troquei a pilha do termómetro', 'a mãe bebeu álcool', 'comeu uma pilha de massa', 'tomou brufen e limpei com álcool', 'engoliu água da piscina', 'bebeu do biberão lavado com detergente', 'a fralda cheirava a amoníaco e bebeu 90', 'limpei o umbigo com álcool e bebeu 100'],
  'pt-BR': ['limpei com água sanitária', 'comprei amaciante', 'bebeu 100 ml de fórmula', 'mamou 10 minutos'],
  en: ['cleaned with bleach', 'bought detergent', 'drank 100 ml', 'washed the bottles with detergent and he drank 90 ml', "he didn't drink bleach", 'charged the battery and she ate', 'can I drink alcohol while breastfeeding?'],
  es: ['limpié con lejía', 'compré detergente', 'bebió 100 ml', 'no bebió lejía', 'comió una pila de puré', 'tomó 90 y limpié con lejía'],
  fr: ['une pile de couches', "j'ai nettoyé à la javel", 'acheté de la lessive', 'il a bu 100 ml', 'il a mangé pile à 8h', "j'ai mis une lessive et il a bu 90 ml", "il n'a pas bu de javel"]
};
const QUEDA = { pt: ['caiu da cama', 'caiu da cama às 14h', 'a bebé caiu do sofá e bateu com a cabeça', 'caiu da cadeira'], 'pt-BR': ['caiu da cama às 14h', 'caiu do sofá'], en: ['she fell off the bed at 2pm', 'fell off the sofa'], es: ['se cayó de la cama a las 14h', 'se cayó del sofá'], fr: ['il est tombé du lit à 14h', 'il est tombé du canapé'] };
const NOME = { pt: /lix|deterg|pilha|lou?iça|veneno/i, 'pt-BR': /sanit|amaci|deterg|desinf|lix/i, en: /bleach|battery|washing|pod|detergent/i, es: /lej|pila|deterg|lavava/i, fr: /javel|pile|vaisselle|d[ée]terg/i };
(async () => {
  const srv = http.createServer((q, a) => { const f = path.join(W, path.normalize(decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html')))); fs.readFile(f, (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': TP[path.extname(f)] || 'application/octet-stream' }); a.end(e ? '' : b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  for (const [lang, pais] of [['pt', 'PT'], ['pt-BR', 'BR'], ['en', 'US'], ['es', 'ES'], ['fr', 'FR']]) {
    const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await p.clock.install({ time: new Date('2026-07-15T14:20:00Z') });
    await p.addInitScript(([l, k]) => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('bt:me', 'Mãe'); s('bt:ver', 9999); s('bt:lang', l); s('btp:lang', l); s('bt:country', k); s('bt:hideInstall', true); }, [lang, pais]); await p.goto(url); await p.waitForFunction(() => typeof lgSubmit === 'function' && typeof lgTalk === 'function' && typeof put === 'function');
    // a tradução do ecrã corre depois de o desenhar: espera por ela antes de ler
    const ve = (t, como) => p.evaluate(async ([t, como]) => { recs.clear(); cache = {}; setS({ name: 'B', dob: '2025-10-10' }, true); document.body.classList.remove('open'); const Q = s => document.querySelector(s); Q('#sheet').innerHTML = ''; lgDraft = []; lgCtx = null; lgW = null; Q('#lgin').value = ''; Q('#toast').textContent = '';
      if (como === 'conversa') lgTalk(t); else { Q('#lgin').value = t; Q('#lbar [data-a="lgsend"]').click(); } await new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); });
      const s = Q('#sheet .severe'), a = Q('#sheet .callbig'), e = EM().e.replace(/\s/g, ''), o = { severo: !!s && document.body.classList.contains('open'), numero: !!s && s.innerText.includes(EM().e) && !!a && a.getAttribute('href') === 'tel:' + e, caixa: Q('#lgin').value, gravado: [...recs.values()].filter(r => r.k !== 'settings').length };
      const g = Q('#sheet [data-a="askact"]'); if (s && g) { g.click(); o.rs = lgDraft.map(r => ({ k: r.k, t: r.text || '', h: new Date(r.ts).toTimeString().slice(0, 5) })); o.aberta = document.body.classList.contains('open'); } return o; }, [t, como]);
    for (const como of ['escrito', 'conversa']) {
      for (const [t, h] of SIM[lang]) { const r = await ve(t, como), N = (r.rs || []).filter(x => x.k === 'note' && NOME[lang].test(x.t));
        ok(r.severo && r.numero, `${como} (${lang}) «${t}» manda ligar para o número de emergência`, r); ok(r.caixa === t && !r.gravado, `${como} (${lang}) «${t}» fica na caixa e nada é gravado sozinho`, r);
        ok(r.aberta && N.length === 1 && (!h || N[0].h === h) && !r.rs.some(x => /bottle|solid|med/.test(x.k + (x.m || '')) || x.k === 'feed' && !/mamou/.test(t)), `${como} (${lang}) «${t}» regista-se como nota, com as palavras e a hora`, r); }
      { const t = PERGUNTA[lang], r = await ve(t, como); ok(r.severo && r.numero && r.caixa === t, `${como} (${lang}) «${t}»`, r); }
      for (const t of NAO[lang]) { const r = await ve(t, como); ok(!r.severo, `${como} (${lang}) «${t}» não é alarme`, r); }
    }
    // T-104y: uma queda nunca é um medicamento («caiu do sofá» lia-se «ca» + «iu do sofá», uma unidade de «sofá»), e escrita vai para o assistente
    for (const t of QUEDA[lang]) { const r = await p.evaluate(t => ({ para: lgRoute(t), rs: lgPlan(t, Date.now(), { talk: true }).recs.map(r => ({ k: r.k, nome: r.name })) }), t); ok(r.para === 'ask' && !r.rs.some(x => x.k === 'med'), `(${lang}) «${t}» nunca é um medicamento`, r); }
    ok(!errs.length, `(${lang}) sem erros na página`, errs); await c.close();
  }
  await b.close(); srv.close(); console.log(`Tóxicos engolidos (T-104x): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
