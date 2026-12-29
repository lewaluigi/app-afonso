'use strict';
/* T-108s: os sinais de perigo ditos sozinhos ou a meio de outra frase, nas cinco línguas (pedido do dono, 29/12).
     cor        pele, lábios, cara, língua, mãos e pés azuis, roxos ou cinzentos: sempre o 112
     mole       «olhos fechados e mole», sem verbo: o 112
     moleirinha afundada ou saliente, a meio de outra frase: o aviso com o 112, e ao registar nada do que foi dito se perde
     febre      39,8 dita a meio de outra frase: o 112 vê-se no cimo da lista, e a lista fica toda, sem toques a mais
     nada       a cor do sofá, da cadeira, da roupa ou dos olhos, uma temperatura normal e a pele que não está azul não dão alarme
   Uso: node tests/assistente/t108-sinais.test.js   PARA=<pasta da app>.  Dados inventados. */
const { chromium } = require('playwright'), { servir } = require('./t107-servir.js');
const F = {
  pt: {
    m: ['bebeu 90 ml às 10 e ', 'mudei a fralda às 9, ', 'dormiu das 13 às 14 e agora '],
    // (verificador, 29/12) escritas mostravam o 112 antes desta ronda: a cor ou é do bebé ou está em dúvida
    d: ['a manta é azul e ele também', 'vesti-lhe o body azul da cara', 'oh não azul outra vez', 'lavei-lhe a roupa roxo a tremer', 'os lábios quando chora ficam azuis', 'tirei a chupeta azul à volta da boca', 'mudei a fralda roxo e frio', 'não está todo azul, só as mãos e os pés', 'não está muito azul só um bocado', 'não está azul está roxo', 'não está roxo mas os lábios estão', 'está cada vez mais azul', 'engoliu um botão azul'],
    // o que vem entre uma parte do corpo e a cor de outra coisa grava-se sempre
    r: [['as mãos estão roxas bebeu 80 ml às 11', 'feed'], ['a moleirinha está afundada fez cocó às 9', 'nappy'], ['olhos fechados e mole dormiu das 13 às 14', 'sleep'], ['as mãos estão roxas tem febre de 39,8', 'temp'], ['temperatura 39,8 às 10 a moleirinha está afundada', 'temp'], ['os lábios estão azuis bebeu 80 ml às 11', 'feed'], ['bebeu 90 ml às 10, limpei-lhe a boca e brincou com o boneco azul', 'feed'], ['bebeu 90 ml às 10, lavei-lhe as mãos e comeu puré roxo às 12', 'feed+feed'], ['lavei-lhe as mãos e fez cocó e brincou com o urso azul', 'nappy'], ['limpei-lhe a boca e mamou do lado direito e viu o cão cinzento', 'feed'], ['lavei-lhe a cara e fez cocó cinzento às 9', 'nappy']],
    g: ['a cara começou a ficar cinzenta', 'os lábios também estão azuis', 'os lábios já estão a ficar roxos', 'mole e de olhos fechados', 'está com a pele azul', 'as mãos estão roxas', 'olhos fechados e mole', 'os pés estão azuis', 'tem os lábios cinzentos', 'a cara dele está cinzenta', 'a língua está roxa', 'tem a pele acinzentada', 'as mãos dele estão muito azuis', 'está mole e de olhos fechados', 'tem as mãos e os pés roxos', 'os lábios ficaram azulados', 'caiu da cadeira e está azul', 'está na cadeira azul e mole', 'no sofá está todo roxo'],
    a: ['a moleirinha está afundada', 'a moleirinha ficou para dentro', 'tem a moleirinha funda', 'a moleirinha está saliente'],
    f: ['tem febre de 39,8', 'está com 39,8 de febre', 'temperatura 39,8'], fn: ['temperatura 36,8', 'está com 37,2'],
    n: ['o sofá é azul', 'a cadeira nova é azul', 'o carrinho dele é cinzento', 'comprei uma manta roxa', 'os olhos dele são azuis', 'vesti o body azul', 'a parede do quarto é azul', 'a pele não está azul', 'as meias azuis estão lavadas'] },
  'pt-BR': {
    m: ['bebeu 90 ml às 10 e ', 'troquei a fralda às 9, '],
    // (verificador, 29/12) escritas mostravam o 112 antes desta ronda: a cor ou é do bebé ou está em dúvida
    d: ['a manta é azul e ele também', 'tirei a chupeta azul em volta da boca'],
    // o que vem entre uma parte do corpo e a cor de outra coisa grava-se sempre
    r: [['a moleira tá afundada tomou 80 ml às 11', 'feed'], ['limpei a boca e comeu purê roxo às 12', 'feed']],
    g: ['os lábios ainda tão roxos', 'tá com a pele azul', 'as mãos estão roxas', 'olhos fechados e mole', 'os pés tão roxos', 'a boca tá cinza', 'a língua tá azul'],
    a: ['a moleira tá afundada', 'tá com a moleira funda'], f: ['tá com febre de 39,8'], fn: ['temperatura 36,8'],
    n: ['o sofá é azul', 'a cadeira nova é azul', 'comprei uma manta azul', 'os olhos dela são azuis'] },
  en: {
    m: ['he drank 90 ml at 10 and ', 'no bottle today. '],
    // (verificador, 29/12) escritas mostravam o 112 antes desta ronda: a cor ou é do bebé ou está em dúvida
    d: ['the bottle is blue and he is too', 'I put his socks on blue with cold', 'yesterday he was not blue today he is', 'his lips go blue when he cries', 'his lips at 10 am were grey', 'finished his bottle blue lips', 'he dropped his dummy blue lips', 'changed the nappy grey skin', 'changed his nappy blue hands and feet', 'he is not all blue just his hands', 'the sofa is blue and so is he', 'swallowed a blue button'],
    // o que vem entre uma parte do corpo e a cor de outra coisa grava-se sempre
    r: [['his soft spot is sunken he drank 80 ml at 11', 'feed'], ['his hands are purple he had a poo at 9', 'nappy'], ['his lips go blue feeding', ''], ['washed his face and he had grey poo at 9', 'nappy'], ['he drank 90 ml at 10, wiped his mouth and he had a grey poo at 11', 'feed+nappy']],
    g: ['his lips also look blue', 'his skin is slightly grey', 'floppy and eyes closed', 'his skin is blue', 'his hands are purple', 'eyes closed and limp', 'his feet are blue', 'he has grey lips', 'her face looks grey', 'his tongue is purple', 'her skin looks greyish', 'he has blue hands', 'he is on the sofa and is blue', 'he is floppy with his eyes closed'],
    a: ['his soft spot is sunken', 'the soft spot is bulging'], f: ['he has a fever of 39.8', 'temperature 39.8'], fn: ['temperature 36.8'],
    n: ['the sofa is blue', 'the new chair is blue', 'I bought a blue blanket', 'his eyes are blue', 'the pram is grey', 'his skin is not blue'] },
  es: {
    m: ['bebió 90 ml a las 10 y ', 'cambié el pañal a las 9, '],
    // (verificador, 29/12) escritas mostravam o 112 antes desta ronda: a cor ou é do bebé ou está em dúvida
    d: ['el biberón es azul y él también', 'le puse los calcetines morado de frío', 'los labios cuando llora se ponen azules', 'le quité el chupete azul alrededor de los labios', 'la piel no está azul está morada'],
    // o que vem entre uma parte do corpo e a cor de outra coisa grava-se sempre
    r: [['las manos están moradas tomó 80 ml a las 11', 'feed'], ['le lavé la cara e hizo caca gris a las 9', 'nappy'], ['tomó 90 ml a las 10, le limpié la boca y jugó con el muñeco azul', 'feed']],
    g: ['los labios también están azules', 'la cara está otra vez gris', 'flojo y ojos cerrados', 'tiene la piel azul', 'las manos están moradas', 'ojos cerrados y flojo', 'los pies están azules', 'tiene los labios grises', 'la cara está gris', 'la lengua está morada', 'tiene las manos y los pies morados'],
    a: ['tiene la fontanela hundida', 'la mollera está hundida'], f: ['tiene fiebre de 39,8'], fn: ['temperatura 36,8'],
    n: ['el sofá es azul', 'la silla nueva es azul', 'compré una manta morada', 'los ojos son azules', 'el cochecito es gris', 'la piel no está azul'] },
  fr: {
    m: ['il a bu 90 ml à 10h et ', 'changé la couche à 9h, '],
    // (verificador, 29/12) escritas mostravam o 112 antes desta ronda: a cor ou é do bebé ou está em dúvida
    d: ['le biberon est bleu et lui aussi', 'je lui ai mis ses chaussettes bleu aux lèvres', "il n'était pas bleu et maintenant si", 'il est de plus en plus bleu', 'il est encore plus bleu', 'il a lâché la tétine bleu autour des lèvres'],
    // o que vem entre uma parte do corpo e a cor de outra coisa grava-se sempre
    r: [['ses mains sont violettes il a dormi de 13h à 14h', 'sleep'], ['yeux fermés et mou il a bu 80 ml à 11h', 'feed'], ['il a bu 90 ml à 10h, je lui ai lavé les mains et il a joué avec le chien gris', 'feed']],
    g: ['son visage est encore gris', 'ses lèvres sont de plus en plus bleues', 'mou et yeux fermés', 'il a la peau bleue', 'ses mains sont violettes', 'yeux fermés et mou', 'les pieds sont bleus', 'il a les lèvres grises', 'son visage est gris', 'la langue est violette', 'il a les mains bleues', 'il a la peau violacée'],
    a: ['la fontanelle est creusée', 'il a la fontanelle enfoncée'], f: ['il a 39,8 de fièvre'], fn: ['température 36,8'],
    n: ['le canapé est bleu', 'la nouvelle chaise est bleue', "j'ai acheté une couverture bleue", 'ses yeux sont bleus', 'la poussette est grise', "la peau n'est pas bleue"] }
};
/* (verificador, 4.ª volta) O sinal colado a um registo, com ou sem vírgula ou «e», antes ou depois: grava-se exatamente o que a frase grava dita sozinha (tipo, valor, hora e nome),
   e o 112 aparece sempre. Não depende da forma do verbo: o que vem antes, o sinal e o que vem depois são lidos cada um por si. */
const COLA = {
  pt: { e: ' e ', s: ['as mãos estão roxas', 'a moleirinha está afundada', 'olhos fechados e mole'], r: ['dei-lhe 80 ml às 11', 'mudei a fralda às 9', 'está com 38,9 às 10', 'esteve a dormir das 13 às 14', 'dei 5 gotas de vitamina D às 9', 'dei duas gotas', 'mamou da esquerda', 'banho às 10, depois mamou da direita', 'está com seis quilos e meio', 'dormiu uma hora e um quarto e acordou agora'] },
  'pt-BR': { e: ' e ', s: ['as mãos tão roxas', 'os lábios tão azuis'], r: ['dei dipirona 6 gotas', 'troquei a fralda às 9', 'tomou mamadeira de leite materno, 90 ml, faz uma hora', 'dei vitamina D duas gotas'] },
  en: { e: ' and ', s: ['his hands are purple', 'his lips are blue'], r: ['I gave him 80 ml at 11', 'gave him 2.5 ml of infant tylenol', 'changed his nappy at 9', 'he slept from 1pm to 2pm', 'gave 5 ml of calpol half an hour ago'] },
  es: { e: ' y ', s: ['las manos están moradas', 'la fontanela está hundida'], r: ['le he dado 80 ml a las 11', 'se despertó a las 5 y mamó del derecho 15 minutos', 'mamó del derecho', 'tomó 120 ml a las 4 de la mañana', 'le di la vitamina d dos gotas'] },
  fr: { e: ' et ', s: ['ses mains sont violettes', 'ses lèvres sont bleues'], r: ["je lui ai donné 80 ml à 11h", "j'ai changé la couche à 9h", 'tétée à droite', 'doliprane donné il y a une demi-heure', 'il a dormi de 13h à 14h'] }
};
let n = 0, bad = 0; const ok = (v, m, x) => { n++; if (!v && ++bad <= 200) console.log('  ✗ T-108s ' + m + (x !== undefined ? ' · ' + JSON.stringify(x).slice(0, 260) : '')); };
(async () => {
  const srv = await servir(), b = await chromium.launch();
  await Promise.all(Object.keys(F).map(async l => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await c.newPage(), errs = []; await c.route(x => new URL(x).hostname !== '127.0.0.1', r => r.abort()); p.on('pageerror', e => errs.push(e.message)); await p.clock.install({ time: +new Date('2026-06-10T16:40:00') });
    await p.addInitScript(l => { for (const [k, v] of [['me', 'Mãe'], ['ver', 9999], ['lang', l], ['units', 'm'], ['hideInstall', true], ['micExplained', true], ['country', 'PT']]) localStorage.setItem('bt:' + k, JSON.stringify(v)); }, l); await p.goto(srv.url); await p.clock.runFor(800);
    const novo = (dob = '2026-01-10') => p.evaluate(dob => { lgDraft = []; lgCtx = null; lgW = null; mdCur = null; VT = null; qtMem = null; lgHeld.length = 0; document.body.classList.remove('open'); recs.clear(); cache = {}; setS({ name: 'Bebé', dob, meds: [] }, true); render(true); }, dob);
    const ve = () => p.evaluate(() => { for (const a of document.getAnimations()) try { a.finish(); } catch (e) { } /* (the sheet slides in) */ const S = 'body.open #sheet ', a = document.querySelector(S + '.askans.alarm .alert'), h = document.querySelector(S + '#lgfever'), r = h && h.getBoundingClientRect(); return { aviso: !!a, liga: !!document.querySelector(S + 'a[href="tel:112"]'), febre: !!h, onde: r && [Math.round(r.top), Math.round(r.height), innerHeight], visto: !!r && r.height > 0 && r.top >= 0 && r.top < innerHeight - 60, lista: lgDraft.filter(r => !r._unk).map(r => [r.k, r.c || r.ml || r.text || ''].join('|')), tudo: lgDraft.map(r => r.text || '').join(' ') }; });
    const diz = async (t, conversa) => { await p.evaluate(([t, k]) => k ? lgTalk(t) : lgSubmit(t, true), [t, conversa]); await p.clock.runFor(900); return ve(); }, toca = async a => { await p.evaluate(a => { const e = document.querySelector(`#sheet [data-a="${a}"]`); if (e) e.click(); }, a); await p.clock.runFor(700); };
    const D = F[l], frases = t => ['', ...D.m].map(m => m + t);
    for (const t of D.g) for (const x of frases(t)) for (const k of x === t ? [false] : [false, true]) { await novo(); const v = await diz(x, k); ok(v.aviso && v.liga, `perigo (${l}${k ? ', conversa' : ''}) «${x}»: mostra o 112`, v); }
    for (const t of D.d) for (const x of frases(t)) { await novo(); const v = await diz(x); ok(v.aviso && v.liga, `dúvida (${l}) «${x}»: mostra o 112`, v); }
    for (const t of D.a) for (const x of frases(t)) for (const k of x === t ? [false] : [false, true]) { await novo(); const v = await diz(x, k); ok(v.aviso && v.liga, `moleirinha (${l}${k ? ', conversa' : ''}) «${x}»: mostra o 112`, v); if (x !== t && !k) { await toca('askact'); const w = await ve(); ok(/molei|soft spot|fontan|mollera/i.test(w.tudo), `moleirinha (${l}) «${x}»: ao registar, fica escrita`, w); } }
    for (const t of D.f) for (const x of frases(t)) for (const k of x === t ? [false] : [false, true]) { await novo(); const v = await diz(x, k); ok(v.liga && v.febre && v.visto, `febre (${l}${k ? ', conversa' : ''}) «${x}»: o 112 vê-se no cimo da lista`, v); ok(v.lista.includes('temp|39.8') && v.lista.length === (x === t ? 1 : 2), `febre (${l}) «${x}»: a lista fica toda`, v); }
    for (const t of [...D.n, ...D.fn]) for (const x of [t, D.m[0] + t]) { await novo(); const v = await diz(x); ok(!v.aviso && !v.liga, `sem alarme (${l}) «${x}»`, v); }
    if (l === 'pt') for (const k of [false, true]) { await novo(); await diz('as mãos ficaram cinzentas fez xixi e cocó às 9', k); await toca('askact'); const w = await p.evaluate(() => lgDraft.filter(r => r.k === 'nappy').map(r => [r.w, r.d].join()).join('+')); ok(w === '1,1', 'colado ao sinal, «fez xixi e cocó» é uma fralda com os dois', w); }
    for (const [t, q] of D.r) for (const k of [false, true]) { await novo(); await diz(t, k); await toca('askact'); const w = await p.evaluate(() => lgDraft.map(r => r.k).filter(k => k !== 'note' && k !== 'sym').join('+')); ok(w === q, `registos (${l}${k ? ', conversa' : ''}) «${t}»: ${q}`, w); }
    for (const x of COLA[l].r) for (const k of [false, true]) {
      const le = t => p.evaluate(([t, k]) => { const m = x => x && Math.round(x / 3e5); return lgPlan(t, Date.now(), k ? { talk: true } : {}).recs.filter(r => !r._unk && r.k !== 'note' && r.k !== 'sym').map(r => [r.k, r.m, r.ml, r.c, r.kg, r.name, r.dose, r.w, r.d, r.s0, r._t ? m(r.ts) : '', m(r.end)].join()).sort().join(' | '); }, [t, k]), so = await le(x);
      ok(!!so, `colado (${l}) «${x}»: sozinha é um registo`); for (const g of COLA[l].s) for (const t of [g + ' ' + x, g + ', ' + x, g + COLA[l].e + x, x + ' ' + g, x + ', ' + g, x + COLA[l].e + g]) { const w = await le(t); ok(w === so, `colado (${l}${k ? ', conversa' : ''}) «${t}»: grava o mesmo`, [so, w]); if (!k) ok(await p.evaluate(t => hurtAll(t).some(x => x.grave || x.kind === 'sign'), t), `colado (${l}) «${t}»: o sinal vê-se`); }
    }
    // (comparação com o e39d9748) o que já se gravava fica igual: a hora ao lado do sinal, a hora no fim, o nome do medicamento, e «mole» do cocó mal ouvido
    if (l === 'pt') for (const [t, q] of [['dei 80 ml, as mãos estão roxas às 11', 'feed 80 11:00'], ['as mãos estão roxas às 11 dei 80 ml', 'feed 80 11:00'], ['as mãos estão roxas às 10 dei paracetamol 2,5 ml às 14', 'med Paracetamol 2,5 ml 14:00'], ['as mãos estão roxas biberão recusado', 'feed  16:4'], ['dei ben-u-ron 3 ml às 11 e 10 e está muito mole', 'med Ben-u-ron 3 ml 11:10'], ['com a pele cinzenta dei-lhe o ferro de manhã, três gotas', 'med Ferro 3 gotas 09:00'], ['olhos fechados e mole dei-lhe o ferro de manhã, três gotas', 'med Ferro 3 gotas 09:00'],
      ['as mãos estão roxas, leitinho às 8 e meia, 160', 'feed 160 08:30'], ['com a pele cinzenta medi-lhe a febre às onze, tinha trinta e sete certos', 'temp  11:00'], ['acordou meia noite e meia tá muito mole', 'sleep  00:30'], ['está muito mole depois do supositório de paracetamol', 'med Paracetamol 1 supositório 16:4'], ['o bebé tomou o ferro mas engasgou-se a tossir e foi às duas da tarde', 'med Ferro engasgou-se tossir 14:00'], ['ele teve uma convulsão da febre e hoje em casa eu dei dez gotas às nove da manhã', 'med Gotas 10 gotas 09:00'], ['ela fezcocó mole pronto', '']]) for (const k of [false, true]) {
      const w = await p.evaluate(([t, k]) => lgPlan(t, Date.now(), k ? { talk: true } : {}).recs.filter(r => !r._unk && r.k !== 'note' && r.k !== 'sym').map(r => [r.k, r.name || r.ml || '', r.dose, hm(r.ts)].filter(x => x !== undefined).join(' ')).join(' + '), [t, k]); ok(q ? w.startsWith(q) && !w.includes('+') : !w, `igual ao que era${k ? ', conversa' : ''} «${t}»: ${q || 'nota'}`, w); }
    // uma quantidade, o leite e as palavras das horas não são uma coisa com cor própria: a cor é do bebé
    for (const t of { pt: ['biberão de noventa está todo roxo', 'biberão de leite está azul', 'acordou às sete e meia ficou azul', 'está a dormir desde as três e um quarto da tarde está todo roxo'], es: ['biberón de ciento veinte y biberón de noventa está todo morado'] }[l] || []) { await novo(); const v = await diz(t); ok(v.aviso && v.liga, `a cor é do bebé (${l}) «${t}»: mostra o 112`, v); }
    for (const t of l === 'pt' ? ['o quarto é azul', 'a manta da avó é azul', 'o biberão novo é azul'] : []) { await novo(); const v = await diz(t); ok(!v.aviso && !v.liga, `sem alarme (${l}) «${t}»`, v); }
    // em conversa, as mãos e os pés também, com uma coisa a seguir
    if (l === 'pt') for (const t of ['as mãos estão roxas fralda suja', 'os pés estão azuis biberão recusado']) { await novo(); const v = await diz(t, true); ok(v.aviso && v.liga, `conversa (pt) «${t}»: mostra o 112`, v); }
    // o limite é o do guia: 38 antes dos 3 meses, 39 depois; sem data de nascimento, conta como pequeno
    if (l === 'pt') for (const [dob, t, q] of [['2026-05-01', 'temperatura 38', true], ['2026-05-01', 'temperatura 37,9', false], ['2026-01-10', 'temperatura 38,9', false], ['2026-01-10', 'temperatura 39', true], ['', 'temperatura 38', true]]) { await novo(dob); const v = await diz(t); ok(v.febre === q, `febre, limite do guia: «${t}», nascido a ${dob || 'data por dizer'}`, v); }
    if (l === 'pt') { const g = await p.evaluate(() => { const b = 'as mãos dele estão muito muito muito e o pé da boca da cara está muito todo todo '.repeat(75).slice(0, 5900), a = performance.now(); hurtAll(b); return performance.now() - a; }); ok(g < 1000, 'um texto repetido, no maior tamanho, lê-se em menos de 1 s', g); }
    ok(!errs.length, `(${l}) sem erros`, errs.slice(0, 3)); { const f = await p.evaluate(() => [...trMissing].filter(x => /112|emerg/.test(x))); ok(!f.length, `(${l}) o aviso está traduzido`, f); } await c.close();
  }));
  await b.close(); srv.fecha && srv.fecha(); console.log(`Sinais de perigo (T-108s): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
