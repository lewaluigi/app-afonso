'use strict';
/* 111 · Palavras pequenas: trocar «na», «pela», «da», «à»; «dei», «dei-lhe», «acabei de dar», «esteve»; a ordem das peças; e os números por extenso não muda o
   que se regista. Cada linha é um molde com escolhas entre chavetas, e todas as combinações têm de dar o mesmo registo, sem perguntas que travem.
   Uso: node tests/voz/111/palavras.test.js [pt,pt-BR,en,es,fr]   VER=1 mostra tudo */
const { abre, T } = require('./ler.js');
const X = {
  pt: [
    ['{dei|dei-lhe|acabei de dar} {leite|de mamar|mama} {pela|na|da|à} mama esquerda {durante|por|uns} {15|quinze} minutos', 'peito L 15'],
    ['{bebeu|mamou|esteve a mamar} {leite do|do|no|pelo} peito esquerdo {durante|por|} {15|quinze} minutos', 'peito L 15'],
    ['{bebeu|mamou|bebeu leite} {pela|da|na} mama direita {durante |}{10|dez} minutos', 'peito R 10'],
    ['{10|dez} minutos {na|da|pela} {mama|maminha} direita', 'peito R 10'], ['{esteve|ficou} {10|dez} minutos {na|à} mama direita', 'peito R 10'],
    ['{pus|pus-lhe|pu-la} à mama esquerda e {ficou|esteve|mamou} {15|quinze} minutos', 'peito L 15'],
    ['{bebeu|mamou} {da|na|pela} mama {12|doze} minutos', 'peito 12'],
    ['{dei|dei-lhe|acabei de dar} {80|oitenta} ml de leite {do peito|da mama|materno} {no|pelo} biberão', 'biberão 80 breast'],
    ['{no|pelo} biberão {bebeu|tomou} {80|oitenta} ml de leite {do peito|materno}', 'biberão 80 breast'],
    ['{bebeu|tomou|dei-lhe|dei} {120|cento e vinte} ml de {fórmula|leite adaptado|leite em pó}', 'biberão 120 formula'],
    ['{fez|teve} {cocó e xixi|xixi e cocó}', 'fralda xixi cocó'], ['{mudei a|troquei a} fralda{, tinha| com| e tinha} {cocó|cocó mole}', 'fralda cocó'],
    ['{dormiu|esteve a dormir|fez uma sesta de|dormiu durante} {40|quarenta} minutos', 'sono 40'],
    ['{pesa|pesou|está com} {5|cinco} quilos e {200|duzentos} gramas', 'peso 5.2'], ['{tem|está com|deu} {38,2|trinta e oito e dois} {de febre|graus}', 'temp 38.2'],
    ['tem 39 e {1|um} graus', 'temp 39.1'], ['{tirei|extraí} {90|noventa} ml {com a|à} bomba', 'bomba 90']],
  'pt-BR': [
    ['{dei|dei pra ela|acabei de dar} {mamá|de mamar|o peito} {no|pelo} {peito|seio} esquerdo {por|durante} {15|quinze} minutos', 'peito L 15'],
    ['{mamou|ficou mamando} {no|do} peito direito {por |}{10|dez} minutos', 'peito R 10'],
    ['{tomou|bebeu|dei} {120|cento e vinte} ml de {fórmula|leite em pó} {na|pela} mamadeira', 'biberão 120 formula'],
    ['{dormiu|tirou uma soneca de|dormiu por} {40|quarenta} minutos', 'sono 40'], ['{fez|teve} {cocô e xixi|xixi e cocô}', 'fralda xixi cocó']],
  en: [
    ['{fed her|nursed her|she fed|she nursed|she was} on the left {breast|side|boob} for {15|fifteen} minutes', 'peito L 15'],
    ['{15|fifteen} minutes on the {left breast|left side|left}', 'peito L 15'],
    ['{gave him|gave her|he had|she drank|just gave him} {120|a hundred and twenty} ml of {formula|formula milk}', 'biberão 120 formula'],
    ['{gave her|she had} {80|eighty} ml of breast milk {in a|from the|from a} bottle', 'biberão 80 breast'],
    ['{slept|she slept|had a nap|napped} for {40|forty} minutes', 'sono 40'], ['{wee and poo|poo and wee|she did a wee and a poo}', 'fralda xixi cocó']],
  es: [
    ['{le di|le he dado|acabo de darle} {el pecho|de mamar|pecho} {del|en el|por el} lado izquierdo {durante|unos} {15|quince} minutos', 'peito L 15'],
    ['{mamó|tomó|ha mamado} {del|en el} pecho derecho {durante |}{10|diez} minutos', 'peito R 10'],
    ['{tomó|bebió|le di|le he dado} {120|ciento veinte} ml de {fórmula|leche de fórmula|leche en polvo}', 'biberão 120 formula'],
    ['{durmió|ha dormido|se echó una siesta de} {40|cuarenta} minutos', 'sono 40'], ['{hizo|ha hecho} {pis y caca|caca y pis}', 'fralda xixi cocó']],
  fr: [
    ['{elle a tété|il a tété|je lui ai donné le sein|il a bu} {au|du|sur le} sein gauche {pendant|} {15|quinze} minutes', 'peito L 15'],
    ['{15|quinze} minutes {au|du|sur le} sein {gauche}', 'peito L 15'],
    ['{il a bu|elle a pris|je lui ai donné} {120|cent vingt} ml de {lait en poudre|lait infantile}', 'biberão 120 formula'],
    ['{il a dormi|elle a dormi|il a fait une sieste de} {40|quarante} minutes', 'sono 40'], ['{pipi et caca|caca et pipi|il a fait pipi et caca}', 'fralda xixi cocó']]
};
const todas = t => { const m = /\{([^{}]*)\}/.exec(t); return m ? m[1].split('|').flatMap(x => todas(t.slice(0, m.index) + x + t.slice(m.index + m[0].length))) : [t.replace(/\s+/g, ' ').replace(/ ,/g, ',').trim()]; };
(async () => {
  const s = await T.site(T.APP), b = await T.chromium.launch(), L = process.argv[2] ? process.argv[2].split(',') : Object.keys(X); let n = 0, bad = 0;
  await Promise.all(L.map(async l => {
    const p = await abre(b, s.url, l), C = X[l].flatMap(([t, e]) => todas(t).map(f => [f, e])), out = await p.evaluate(C => C.map(([f]) => { try {
      document.body.classList.remove('open'); lgDraft = []; lgW = null; lgSubmit(f); const q = lgW && lgW.cur ? lgW.cur.f : ''; return [lgDraft.map(r => r._unk ? 'por perceber' : r.k === 'feed' && r.m === 'breast' ? ['peito', r.s0 && r.s1 && r.s0 !== r.s1 ? 'B' : r.s1 || '', r.end > r.ts ? Math.round((r.end - r.ts) / 6e4) : ''] : r.k === 'feed' ? [r.m === 'bottle' ? 'biberão' : r.m, r.ml, r.milk] : r.k === 'nappy' ? ['fralda', r.w ? 'xixi' : '', r.d ? 'cocó' : ''] : r.k === 'sleep' ? ['sono', Math.round((r.end - r.ts) / 6e4)] : r.k === 'growth' ? ['peso', r.kg] : r.k === 'temp' ? ['temp', r.c] : r.k === 'pump' ? ['bomba', r.ml] : [r.k]).map(a => Array.isArray(a) ? a.filter(v => v !== '' && v != null).join(' ') : a).join(' + '), q, askState.open ? 'assistente' : '']; } catch (e) { return ['erro ' + e.message, '', '']; } }), C);
    let k = 0; C.forEach(([f, e], i) => { n++; const [g, q, a] = out[i]; if (g !== e || q || a) { bad++; k++; if (k <= 40 || process.env.VER) console.log(`  ✗ ${l} «${f}»: ${g}${q ? ' (pergunta ' + q + ')' : ''}${a ? ' (' + a + ')' : ''}, devia ser ${e}`); } }); console.log(`${l}: ${C.length - k}/${C.length}`); await p.context().close();
  }));
  await b.close(); console.log(`Palavras pequenas (111): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
