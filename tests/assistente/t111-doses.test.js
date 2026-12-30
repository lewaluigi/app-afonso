'use strict';
/* 111 · O leite nunca passa a dose de medicamento, e duas medidas nunca se escolhem: nas cinco línguas, pela mesma caixa em que se escreve.
   Uso: node tests/assistente/t111-doses.test.js */
const { abre, T } = require('../voz/111/ler.js');
const LEITE = { pt: ['tirei 100 ml há meia hora, dei-lhe paracetamol', 'dei paracetamol e tirei 120 ml do lado esquerdo', 'bebeu 150 ml e dei-lhe brufen'], 'pt-BR': ['tirei 100 ml faz meia hora, dei dipirona pra ele', 'dei dipirona e tomou 120 ml na mamadeira'], en: ['pumped 100 ml half an hour ago, gave him calpol', 'gave her calpol and she drank 120 ml'], es: ['saqué 100 ml hace media hora, le di paracetamol', 'le di vitamina D a las 8, también saqué 140 ml', '3 ml de ibuprofeno y después saqué 180 ml del izquierdo'], fr: ["j'ai tiré 100 ml il y a une demi-heure, je lui ai donné du doliprane", 'je lui ai donné du doliprane et il a bu 120 ml'] };
const DUAS = { pt: ['dei 5 ml de brufen e depois 5 gotas'], 'pt-BR': ['dei 5 ml de dipirona e depois 5 gotas'], en: ['gave 5 ml of calpol and then 5 drops'], es: ['le di 5 ml de apiretal y después 5 gotas'], fr: ['donné 5 ml de doliprane et puis 5 gouttes'] };
/* um medicamento dito pelo nome nunca se perde, mesmo com «acabou» a seguir; e «às 13h uma hora» é quanto dormiu, nunca 13h01 */
const NOMES = { pt: ['dei brufen acabou o biberão', 'dei ben-u-ron acabou o biberão', 'dei brufen e acabou o biberão'], 'pt-BR': ['dei dipirona acabou a mamadeira'] };
const DURA = { pt: ['dormiu às 13h uma hora', 'dormiu às 13h duas horas'], 'pt-BR': ['bebeu duzentos e vinte ml de formula faz um quarto de hora a temperatura estava nos 36,9 faz meia hora depois dormiu pelas 13h uma hora hum'] };
(async () => {
  const s = await T.site(T.APP), b = await T.chromium.launch(); let n = 0, f = 0; const ok = (c, m, x) => { n++; if (!c) f++; console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' · ' + JSON.stringify(x))); };
  for (const l in LEITE) { const p = await abre(b, s.url, l), le = q => p.evaluate(q => { const P = lgPlan(q, Date.now()); return P.recs.map(r => ({ k: r.k, m: r.m, name: r.name, dose: r.dose, ml: r.ml, unk: r._unk, text: r.text })); }, q);
    for (const q of LEITE[l]) { const R = await le(q), v = +/(\d{3})/.exec(q)[1], M = R.filter(r => r.k === 'med'); ok(M.every(r => !r.dose || parseFloat(r.dose) <= 40), `${l} «${q}»: a dose não é o leite`, R); ok(M.length === 1 && !!M[0].name, `${l} «${q}»: o medicamento fica`, R); ok(R.some(r => /^(?:pump|feed)$/.test(r.k) && r.ml === v), `${l} «${q}»: os ${v} ml ficam no leite`, R); }
    for (const q of DUAS[l]) { const R = await le(q); ok(R.length > 1 || R.some(r => !r.dose), `${l} «${q}»: as duas medidas ficam à vista ou por dizer`, R); }
    for (const q of NOMES[l] || []) { const R = await le(q); ok(R.some(r => r.k === 'med' && r.name && !r.unk) && R.some(r => r.k === 'feed'), `${l} «${q}»: o medicamento e o leite ficam os dois`, R); }
    for (const q of DURA[l] || []) { const R = await p.evaluate(q => lgPlan(q, Date.now()).recs.filter(r => r.k === 'sleep').map(r => [new Date(r.ts).getMinutes(), (r.end - r.ts) / 6e4]), q), h = /duas horas/.test(q) ? 120 : 60; ok(R.length === 1 && R[0][0] === 0 && R[0][1] === h, `${l} «${q}»: às 13h em ponto, ${h} minutos`, R); }
    await p.context().close(); }
  console.log(`\n${n - f}/${n} passaram`); await b.close(); process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
