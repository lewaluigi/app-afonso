'use strict';
/* 111 · Resposta em menos de meio segundo num telemóvel fraco: o processador fica 4 vezes mais lento (como o Chrome imita um telemóvel barato) e mede-se da
   frase à folha aberta, com a aplicação já aberta há uns segundos. Conta a mediana e o percentil 95 de frases das cinco línguas, a primeira incluída.
   Uso: node tests/voz/111/rapido.test.js   LENTO=6 muda o travão */
const { abre, T } = require('./ler.js'), F = {
  pt: ['fez cocó amarelinho e mole às 11 da manhã', 'acabei de dar leite pela mama esquerda durante 15 minutos', 'dei 80 ml de leite do peito no biberão', 'dormiu das 9 às 10 e meia', 'dei paracetamol agora, lembra-me daqui a 8 horas', 'pus à mama esquerda e ficou 15 minutos', 'às 8 bebeu 120, às 9 fez xixi e às 10 adormeceu', 'está com 38,2 de febre'],
  'pt-BR': ['tomou 120 ml de fórmula na mamadeira', 'fez xixi e cocô agora', 'mamou no peito direito por dez minutos', 'dormiu quarenta minutos'],
  en: ['fed her on the left side for fifteen minutes', 'she had 120 ml of formula at nine', 'wet and dirty nappy just now', 'slept from two to half past three'],
  es: ['tomó 120 ml de fórmula a las nueve', 'mamó del pecho izquierdo quince minutos', 'hizo pis y caca', 'durmió cuarenta minutos'],
  fr: ['il a bu 120 ml de lait infantile', 'elle a tété au sein gauche pendant quinze minutes', 'pipi et caca à dix heures', 'il a dormi quarante minutes'] };
(async () => {
  const s = await T.site(T.APP), b = await T.chromium.launch(), K = +process.env.LENTO || 4, all = []; let bad = 0;
  for (const l in F) { const p = await abre(b, s.url, l), c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: K }); const t0 = Date.now(); await p.waitForFunction(() => window.lgWarm && (falaWarm.done || !falaWarm.on), null, { timeout: 60000 }); const w = Date.now() - t0;
    const r = []; for (const f of F[l]) r.push(await p.evaluate(f => { document.body.classList.remove('open'); lgDraft = []; lgW = null; const t = performance.now(); lgSubmit(f); document.querySelector('#sheet').getBoundingClientRect(); return performance.now() - t; }, f));
    all.push(...r); console.log(l + ': ' + r.map(x => x.toFixed(0)).join(' ') + ' ms (aquecida ao fim de ' + (w / 1000).toFixed(1) + ' s)'); await p.context().close(); }
  all.sort((a, b) => a - b); const q = x => all[Math.min(all.length - 1, Math.floor(all.length * x))], m = q(.5), p95 = q(.95); if (m > 500 || p95 > 500) bad = 1; console.log(`${bad ? '✗' : '✓'} Resposta com o processador ${K}x mais lento: mediana ${m.toFixed(0)} ms, percentil 95 ${p95.toFixed(0)} ms (limite 500)`); await b.close(); process.exit(bad);
})().catch(e => { console.error(e); process.exit(1); });
