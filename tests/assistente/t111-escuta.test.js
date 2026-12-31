'use strict';
/* 111: a voz sem internet (Vosk) ouve duas vezes, livre e com as frases dos registos (vozgram.js), e a app escolhe (nbTwice).
   A segunda escuta só ganha quando tem mais peças do registo e cobre o que se ouviu; nunca esconde um perigo; os números que só ela ouviu ficam por confirmar.
   Uso: node tests/assistente/t111-escuta.test.js   (APP=<pasta>) */
const { abre, le, T } = require('../voz/111/ler.js'); let n = 0, bad = 0; const ok = (m, c, d) => { n++; if (!c) { bad++; console.log('  ✗ ' + m + (d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 400))); } };
(async () => {
  const s = await T.site(T.APP), b = await T.chromium.launch(), p = await abre(b, s.url, 'pt'), f = (...x) => x.map(text => ({ text, f: 1 }));
  const um = async (livre, frases) => (await le(p, [{ f: ' ', alts: [...livre, ...f(...frases)] }]))[0];
  let r = await um(['a campanha pela esquerda durante quinze minutos', 'a campanha pelo menos durante quinze minutos'], ['acabei de leite pela mama esquerda durante quinze minutos']);
  ok('ganha a que tem o registo inteiro', r.recs.length === 1 && r.recs[0].m === 'breast' && r.recs[0].lm === 15 && !r.recs[0]._hv, r.recs);
  r = await um(['de leite da minutos'], ['bebeu leite da mama direita treze minutos']);
  ok('o número que só a segunda ouviu fica por confirmar', r.recs.length === 1 && r.recs[0].rm === 13 && r.recs[0]._hv && r.recs[0]._hv.f === 'num' && /Não ouvi bem o número/.test(r.txt), [r.recs, r.txt]);
  r = await um(['a vizinha veio cá buscar as chaves e ficou a conversar comigo na cozinha'], ['bebeu leite']);
  ok('conversa não passa a registo', !r.recs.some(x => !x._unk), r.recs);
  r = await um(['de mim'], ['vitamina']); ok('uma palavra solta saída do ruído não é um medicamento', !r.recs.some(x => x.k === 'med'), r.recs);
  r = await um(['trinta e sete de temperatura'], ['tem trinta e sete de temperatura']); ok('temperatura ouvida sem internet: sempre por confirmar', r.recs.length === 1 && r.recs[0]._hv && /Ouvido sem internet/.test(r.txt), [r.recs, r.txt]);
  r = await um(['dei a vitamina'], ['dei a vitamina d']); ok('medicamento ouvido sem internet: sempre por confirmar', r.recs.some(x => x.k === 'med' && x._hv), r.recs);
  r = await um(['jesus que o menino está com os esforços'], ['o menino está com os lábios roxos']); ok('lábios roxos só na segunda: 112', r.perigo, r.h);
  r = await um(['', ''], ['mamou na mama esquerda dez minutos']); ok('silêncio na escuta livre: nada', !r.recs.length, r.recs);
  r = await um(['o bebé não respira está roxo'], ['o bebé bebeu cento e vinte mililitros de leite às dez']); ok('perigo ouvido pela livre: 112', r.perigo, r.h);
  r = await um(['o rei está roxo'], ['não respira está roxo']); ok('perigo ouvido pela segunda: 112', r.perigo, r.h);
  r = await um(['mamou dez minutos na direita e fez cocó'], ['mamou dez minutos na direita']); ok('a livre tem mais peças: fica', r.recs.length === 2, r.recs);
  const g = await p.evaluate(() => { const L = vozPhrases('pt', ['Ferro da avó']), B = vozPhrases('pt-BR', []); return { n: L.length, own: L.includes('dei ferro da avó'), mau: L.filter(x => !/^[\p{L} '-]{1,80}$/u.test(x)).slice(0, 5), br: B.filter(x => /biber|cocó|dezasse/.test(x)).slice(0, 3), en: vozPhrases('en', []), dose: L.filter(x => /paracetamol|brufen/.test(x)).length }; });
  ok('a lista: tamanho, palavras da família e só o que o Java aceita', g.n > 800 && g.n <= 5000 && g.own && !g.mau.length && !g.br.length && g.en === null, g);
  const h = await p.evaluate(() => { LS.set('voskWords', false); const a = voskHints(); LS.set('voskWords', true); const c = voskHints(); LS.set('voskWords', false); return [!!a.phrases, a.words, !!c.phrases, (c.words || []).length > 50]; }); ok('com «Só palavras de registos» não há segunda escuta', h[0] && h[1] === null && !h[2] && h[3], h);
  ok('sem erros na página', !p.errs.length, p.errs); console.log(`Segunda escuta (111): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
