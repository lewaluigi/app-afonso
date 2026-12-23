'use strict';
/* «Apagado · Anular» com letra a 200 %: o texto fica numa coluna de letras e sai do ecrã? */
const L = require('./lib-ecras.js');
(async () => { const b = await L.chromium.launch(), s = await L.site(process.env.DIR || 'web-beta');
  for (const lang of ['pt', 'pt-BR', 'en', 'es', 'fr']) for (const [larg, zoom] of [[390, 0], [320, 0], [390, 150], [390, 200], [320, 200]]) { const p = await L.telemovel(b, s, { lang, larg, h: larg === 320 ? 568 : 844, zoom }); await L.enche(p, 5); const r = await p.evaluate(async () => { const x = [...recs.values()].find(r => r.ml); put({ ...x, x: 1 }); toast('Apagado', x.id, 'del'); await new Promise(k => setTimeout(k, 700)); const t = document.querySelector('#toast'), q = t.querySelector('span'), a = q.getBoundingClientRect(), lh = parseFloat(getComputedStyle(q).lineHeight) || parseFloat(getComputedStyle(q).fontSize) * 1.4; return { texto: t.innerText.replace(/\n/g, ' '), linhas: Math.round(a.height / lh), topo: Math.round(t.getBoundingClientRect().top) }; });
    L.ok(`${lang} ${larg}px ${zoom || 100}%: «${r.texto}» em até 2 linhas e dentro do ecrã`, r.linhas <= 2 && r.topo >= 0, r); await p.context().close(); }
  await L.fim(b, s); })();
