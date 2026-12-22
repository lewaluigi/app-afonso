'use strict';
/* Tester adversarial da voz (versão 105): palavras não percebidas, várias hipóteses, palavras do dia a dia tomadas por
   registos, frases com «não», «na cama», «temos de comprar…». Cada linha diz o que uma família esperaria; o que falha
   aparece com ✗ e com o que a app fez. Uso: node tests/assistente/adversarial-voz.test.js */
const { serve, page } = require('../voz/correr.js'), { canon } = require('../voz/avaliar.js'), { chromium } = require('playwright');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x !== undefined ? '\n      ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 420) : '')); } };
const sec = t => console.log('— ' + t);
(async () => {
  const s = await serve(), U = `http://127.0.0.1:${s.address().port}/`, b = await chromium.launch(), pg = await page(b, U, 'pt'), p = pg.p;
  const fora = []; await pg.ctx.route(u => u.origin + '/' !== U, r => { fora.push(r.request().url() + (r.request().postData() || '')); return r.abort(); });
  const now = new Date(); now.setHours(15, 30, 0, 0); const hm = t => new Date(t).toTimeString().slice(0, 5);
  // o mesmo caminho do microfone: reparação da transcrição e plano
  const R = async (t, talk) => (await p.evaluate(([t, now, talk]) => lgPlan(frFix(t, now, !!talk).text, now, talk ? { talk: true } : undefined).recs.filter(r => !r._unk), [t, +now, talk])).map(canon).map(x => ({ ...x, ts: hm(x.ts), ...(x.end ? { end: hm(x.end) } : {}) }));
  const K = L => L.map(x => x.t).sort().join('+');

  sec('1. palavras não percebidas: anonimização');
  const NP = t => p.evaluate(t => { localStorage.removeItem(NP_KEY); npNote(t, { engine: 'system' }); return npText().split('\n').slice(1).join('\n'); }, t);
  for (const [t, re] of [
    ['a hermengarda deu o biberão de 120', /hermengarda/i], ['Hermengarda deu o biberão de 120', /hermengarda/i], ['o tomás bebeu 120 ml', /tom[aá]s/i],
    ['fomos a alcobaça e mamou dez minutos na esquerda', /alcoba/i], ['o doutor salgueiro disse que tem otite e fez cocó', /salgueiro/i],
    ['mamou na esquerda e levou-o ao hospital de braga', /braga/i], ['mamou na esquerda manda para zeferino@exemplo.pt', /@|zeferino/i],
    ['mamou na esquerda manda para zeferino arroba exemplo ponto pt', /zeferino/i]]) { const x = await NP(t); ok(!re.test(x), 'nome, terra ou email na lista: «' + t + '»', x); }
  { const x = await NP('mamou na esquerda liga ao 912 345 678'); ok(!/\d{3}/.test(x.replace(/^\d+×/gm, '')), 'telefone em algarismos não fica', x); }
  { const x = await NP('mamou na esquerda liga ao nove um dois três quatro cinco seis sete oito'); ok(!/nove|quatro/.test(x), 'telefone dito por extenso não fica', x); }
  { const x = await p.evaluate(() => { cxFree(); npNote('a hermengarda deu o biberão de 120', { engine: 'system' }); return cxText(''); }); ok(!/hermengarda/i.test(x), 'nome em minúsculas também na caixa negra que se partilha', (x.split('\n').find(l => /hermengarda/i.test(l)) || '')); }

  for (const [t, re] of [['a nossa matilde dormiu uma hora', /matilde/i], ['a minha leonor mamou dez minutos', /leonor/i], ['hoje a nossa margarida fez xixi às nove', /margarida/i], ['mamou dez minutos perto de lisboa', /lisboa/i]]) { const x = await NP(t); ok(!re.test(x), 'nome comum em qualquer sítio da frase: «' + t + '»', x); }
  { const x = await NP('mamou da esquerda e zurrapou'); ok(/zurrapou/.test(x), 'a palavra a seguir a «e» entra na lista', x); }
  ok(await p.evaluate(() => NP_NOMES.size > 400 && NP_NOMES.has('matilde') && NP_NOMES.has('lisboa') && !NP_NOMES.has('e')), 'a lista de nomes tem os nomes inteiros');

  sec('1c. minutos em algarismos, bomba, conselhos e partes caladas');
  for (const [t, quer] of [['mamou às 15:30 e às 14:40', '15:30 14:40'], ['xixi às 9:15, às 11:30 e às 14:45', '09:15 11:30 14:45'], ['mudei a fralda às 10h10 e às 13h25', '10:10 13:25'], ['dormiu uma hora e acordou às 14:40', '13:40']]) { const L = await R(t); ok(L.map(x => x.ts).join(' ') === quer, 'os minutos ficam: «' + t + '»', L); }
  for (const [t, quer] of [['estive com a bomba e deu oitenta', 'pump:80'], ['fiz a extração e deu cento e vinte', 'pump:120'], ['extração às duas, noventa', 'pump:90'], ['a médica disse que com trinta e oito e meio se dá paracetamol', ''], ['põe a sopa ao lume que são onze e meia', ''], ['a filha da vizinha já pesa oito quilos', '']]) { const L = await R(t); ok(L.map(x => x.t + ':' + x.ml).join() === quer, '«' + t + '»', L); }
  for (const [t, k] of [['tenho a menina a mamar na esquerda', 'breast'], ['tenho o bebé a dormir desde as duas', 'sleep'], ['estive com ele ao peito quinze minutos', 'breast'], ['a avó adormeceu o menino às três', 'sleep'], ['encontrei a fralda cheia de cocó às duas', 'nappy'], ['a papa foi à uma', 'solid']]) { const L = await R(t); ok(K(L) === k, 'não se cala: «' + t + '»', L); }
  { const x = await p.evaluate(now => lgPlan(frFix('xixi às três, o leite entornou no biberão às duas', now).text, now).recs.filter(r => r._unk).map(r => r.text).join('|'), +now); ok(/biber/.test(x) && !/z_/.test(x), 'uma parte calada que fala do bebé aparece em «Não percebi»', x); }
  { const x = await p.evaluate(now => lgPlan(frFix('bebeu cem às duas, o pai tomou banho às três', now).text, now).recs.filter(r => r._unk).length, +now); ok(x === 0, 'a conversa sobre os pais não aparece', x); }

  sec('1d. registos calados, creme que se come, sobras, horas com ponto (quinto tester)');
  const VP = f => p.evaluate(([f, now]) => lgPlan(frFix(f, now).text, now).recs.map(r => (r._unk ? 'unk' : r.k === 'feed' ? r.m : r.k) + (r.ml ? ':' + r.ml : r.c ? ':' + r.c : r.kg ? ':' + r.kg : '')).join(' '), [f, +now]);
  for (const [t, quer] of [['mamou às duas, já vai em cinco quilos e trezentos', /breast.*:5\.3/], ['fez xixi às duas, fomos ao centro de saúde com ela às três', /nappy .+/], ['mamou às duas e estou com ela na maminha esquerda', /^breast/], ['acordou às duas, a pediatra disse para ver a febre, tinha 38,7 às três', /38\.7/], ['mamou às três e nem dei conta que fez xixi', /nappy/], ['bebeu 90 às duas, esqueci-me de lhe dar o ferro e dei às três', /bottle:90 .+/], ['a médica disse para dar brufen e eu dei 4 ml às três', /med/], ['Está com três quilos e oitocentas gramas', /:3\.8/]]) { const v = await VP(t); ok(quer.test(v), 'não se cala: «' + t + '»', v); }
  for (const [t, quer] of [['jantou creme de couve às sete', 'solid'], ['bebeu 120 às 13.40', 'bottle:120'], ['O termómetro marcou 38 e três', 'temp:38.3'], ['Não lhe dei o brufen porque não tinha febre', ''], ['Ia mudar-lhe a fralda mas não tive tempo', ''], ['a cenoura pesa cem gramas', ''], ['a cunhada fez xixi', ''], ['trouxemos três pacotes de fraldas', '']]) { const v = await VP(t); ok(v === quer, '«' + t + '» dá «' + quer + '»', v); }
  { const L = await R('bebeu 120 às 13.40'); ok(L[0] && L[0].ts === '13:40', 'a hora com ponto fica com os minutos', L); }
  { const x = await p.evaluate(now => { const r = lgPlan(frFix('bebeu 100 e sobraram 30', now).text, now).recs[0]; return [r.ml, JSON.stringify(r)]; }, +now); ok(x[0] === 70 && /ml/.test(x[1].replace('"ml":70', '')), '«bebeu 100 e sobraram 30» fica 70, a amarelo para confirmar', x); }

  sec('1e. o que o sexto tester encontrou, com outras frases');
  for (const [t, quer] of [['vou trocar a fralda porque fez xixi', 'nappy'], ['acordei às quatro com ela a chorar e dei-lhe mama', 'breast'], ['bebeu 80 de fórmula e a seguir mais 30', 'bottle:80 bottle:30'], ['dormiu três horas e acordou agora', 'sleep'], ['as fraldas estavam secas', ''], ['fez cocó no banho às sete', 'nappy'], ['duas fraldas de cocó, uma à uma e outra às quatro', 'nappy nappy'], ['bebeu dois biberões, um às nove de 90 e outro ao meio-dia de 110', 'bottle:90 bottle:110'], ['ó-ó às duas e meia', 'sleep'], ['já compraste as fraldas', ''], ['o primo nasceu com três quilos', ''], ['almoçou à uma, comeu tudo, arroz de frango', 'solid'], ['bebeu 90 e fez cocó', 'bottle:90 nappy'], ['vai mamar agora', 'breast'], ['vai mamar daqui a bocado', '']]) { const v = await VP(t); ok(v === quer, '«' + t + '»', v); }
  { const L = await R('acordei às quatro com ela a chorar e dei-lhe mama'); ok(L[0] && /^(04|16):00$/.test(L[0].ts), 'a hora a que o pai acordou é a da mamada', L); }
  ok(await p.evaluate(() => lgRoute('vou trocar a fralda porque fez xixi')) === 'log' && await p.evaluate(() => lgRoute('porque é que ele fez xixi?')) === 'ask', 'o motivo de uma frase não é uma pergunta, e uma pergunta continua a ser');
  for (const t of ['mamou bem obrigada gervásia', 'o apelido é lencastre e mamou', 'a senha é tangerina e fez xixi', 'tenho diabetes e dei-lhe mama', 'fez cocó na travessa pescadores', 'separei-me e ele mamou']) { const x = await p.evaluate(t => { npNote(t, { engine: 'e' }); return JSON.stringify(npGet()); }, t); ok(!/gerv|lencastre|tangerina|diabet|pescador|separ/i.test(x), 'não guarda o que é das pessoas: «' + t + '»', x); }

  sec('1b. lista: motor, limite, apagar, dois bebés, rede');
  { const x = await p.evaluate(() => { npNote('mamou na esquerda zangarilho', { engine: 'vosk' }); npNote('mamou na esquerda zangarilho', { engine: 'system' }); const L = npList().filter(q => q.w === 'zangarilho'); return L.length === 1 && /vosk/.test(npText()) && /system/.test(npText()); }); ok(x, 'a mesma palavra ouvida por dois motores mostra os dois (só fica o último)'); }
  { const x = await p.evaluate(() => { const M = {}; for (let i = 0; i < 300; i++) M['pt:x' + i] = { w: 'x' + i, l: 'pt', n: 2, t: 1, fr: ['x'], mt: '' }; localStorage.setItem(NP_KEY, JSON.stringify(M)); for (let i = 0; i < 5; i++) npNote('mamou na esquerda trapizonga', { engine: 'e' }); return [npList().length, npList().some(q => q.w === 'trapizonga')]; }); ok(x[0] <= 300, 'nunca mais de 300 palavras', x); ok(x[1], 'com a lista cheia, uma palavra nova dita 5 vezes entra', x); }
  { const x = await p.evaluate(() => { EXTRA_ACTIONS.npclear(); return npList().length + '|' + localStorage.getItem(NP_KEY); }); ok(x === '0|null', 'Esvaziar apaga', x); }
  { const x = await p.evaluate(() => { cxFree(); npNote('mamou na esquerda zangarilho', { engine: 'e' }); EXTRA_ACTIONS.npclear(); return /zangarilho/.test(cxText('')); }); ok(!x, 'depois de Esvaziar, a palavra e a frase também saem da caixa negra'); }
  ok(!fora.some(x => /zangarilho|hermengarda|trapizonga/i.test(x)), 'nada saiu para a rede', fora);

  sec('2. várias hipóteses');
  const NB = (H, conf) => p.evaluate(([H, conf]) => { const x = nbPick(H.map((t, i) => ({ text: t, conf: conf ? conf[i] : -1 }))); return x && { t: x.text, d: x.diffs.map(d => d.words + ' → ' + d.opts.join(' / ')) }; }, [H, conf]);
  ok(await NB(['', '', '']) === null, 'todas vazias');
  { const x = await NB(Array(5).fill('bebeu 120 ml às três')); ok(x.t === 'bebeu 120 ml às três' && !x.d.length, 'cinco iguais', x); }
  for (const [H, w] of [[['mamou às três e fez cocó', 'mamou às três', 'mamou às três'], /cocó/], [['bebeu 120 ml e vomitou', 'bebeu 120 ml', 'bebeu 120 ml'], /vomitou/], [['mamou 10 minutos na esquerda', 'mamou 10 minutos', 'mamou 10 minutos'], /esquerda/]]) {
    const x = await NB(H, [0.95, 0.2, 0.1]); ok(w.test(x.t + x.d.join()), 'a primeira hipótese, com 95% de confiança, perde palavras de registo sem nada sublinhado: ' + JSON.stringify(H), x); }
  { const x = await NB(['tomou 2,5 ml de brufen', 'tomou 25 ml de brufen', 'tomou 25 ml de brufen'], [0.95, 0, 0]); ok(/2,5/.test(x.t), 'dose: a hipótese com 95% de confiança não é trocada por 10 vezes mais', x); }
  { const x = await NB(Array.from({ length: 10 }, (_, i) => `bebeu ${100 + i * 10} ml`)); ok(/1\d0/.test(x.t), 'dez de uma vez', x); }

  sec('3. palavras e frases do dia a dia tomadas por registos');
  for (const t of ['está com sono', 'não tem sono', 'está com muito sono mas não dorme', 'amanhã é feriado', 'levantou a cabeça', 'levantei dinheiro', 'o pai deitou-se', 'estou na cama', 'mudou o tempo', 'mudámos o berço', 'o carro virou à esquerda', 'o ferro de engomar avariou', 'o gato mijou no sofá', 'as uvas são sem grainha', 'o cano está entupido', 'não deixou pôr o termómetro']) { const x = await R(t, true); ok(!x.length, '«' + t + '» não é um registo', x); }
  // 362 frases do dia a dia sem nada para registar; a versão 104 dava um registo em 104 delas (medido no commit 68718b0^2)
  const DIA = [
    'fui comprar pão|a carne está no forno|o carro está na oficina|a cama ficou por fazer|vou para a cama|estou na cama|deixei o telemóvel na cama',
    'fui às compras|comprei uma laranja no mercado|os figos estão maduros|o coelho fugiu da gaiola|vimos um coelho no jardim',
    'o peru do natal está encomendado|o bacalhau está de molho|pus o bacalhau de molho|os ovos acabaram|a batata frita estava fria',
    'o queijo está fora de prazo|comprei um creme para as mãos|o creme das mãos acabou|o ferro de engomar avariou|passei a roupa a ferro|liguei o ferro',
    'deixei cair o ferro no chão|a conta do gás chegou|o gás acabou|fomos à farmácia|a balança da cozinha avariou|a balança não tem pilhas',
    'virou à direita na rotunda|o carro virou à esquerda|o copo virou-se|o leite virou-se na mesa|cortei a relva|cortei o cabelo|cortei a cebola',
    'cortou a luz|cortaram a luz no prédio|a luz foi abaixo|o cão espirrou|o cão ladrou a noite toda|o cão sujou o tapete|sujou o babygrow novo',
    'o gato mijou no sofá|o gato arranhou a porta|lavei o carro|lavei a loiça|lavei as mãos|lavei o chão|lavei a roupa dele|a banheira está entupida',
    'o cano está entupido|o lava-loiça está entupido|a máquina está avariada|a comida está pronta|o jantar está pronto|o almoço é às duas|o jantar é às oito',
    'vamos jantar fora|fomos almoçar com a avó|a minha mãe provou o vestido|provei os sapatos|o pai cozinhou arroz|o arroz queimou-se|a sopa está ao lume',
    'a panela está ao lume|o termómetro está avariado|o termómetro não tem pilhas|a rua está molhada|o casaco está molhado|fiquei toda molhada',
    'o chão está molhado|a chuva molhou a roupa|está a chover|está muito calor|está frio|hoje está sol|estão trinta graus lá fora|estão 37 graus na rua',
    'a água está quente|a água está a ferver|a borracha do biberão rasgou-se|as tetinas novas chegaram|comprei biberões novos|lavei os biberões',
    'esterilizei os biberões|os biberões estão na máquina|as fraldas acabaram|comprei fraldas|faltam fraldas|as fraldas estão em promoção',
    'o pacote de fraldas custou vinte euros|a pomada acabou|comprei pomada|o soro acabou|o xarope está no armário|a bomba está na mala',
    'a bomba de gasolina estava fechada|a bomba da água avariou|o quilo das maçãs está caro|o peso da mala é demais|a mala pesa vinte quilos',
    'o saco pesa cinco quilos|eu peso sessenta quilos|o pai pesa oitenta quilos|medi a cama do quarto|medimos a parede|a mesa mede um metro',
    'o berço mede sessenta centímetros|o berço chegou hoje|o quarto está arrumado|a cadeirinha está no carro|pus a cadeirinha no carro',
    'o carrinho está na garagem|a chucha caiu ao chão|perdi a chucha|a manta está a lavar|a roupa está a secar|estendi a roupa|o vizinho fez barulho',
    'o vizinho acordou-nos com a música|a vizinha ofereceu uma manta|a avó vem amanhã|a avó chegou às cinco|o avô telefonou às três|a tia trouxe um bolo',
    'o bolo estava bom|o bolo ficou seco|comi um bolo|bebi um café|bebi água|bebi um copo de vinho|o pai bebeu uma cerveja|eu comi às duas|eu almocei peixe',
    'eu dormi mal|o pai dormiu no sofá|dormi duas horas|estou com sono|estou cansada|tenho dores de costas|dói-me a cabeça|tenho a garganta inflamada',
    'o pai tem febre|estou constipada|o pai está constipado|a mãe tomou um ben-u-ron|tomei um brufen|eu tomei o antibiótico|a minha perna está inchada',
    'o meu olho está vermelho|o carro é vermelho|a parede é verde|a camisola é amarela|o sinal ficou verde|o cão é preto|a farinha acabou',
    'a massa está no armário|a massa do pão cresceu|o frango está no frigorífico|o peixe cheira mal|a fruta está cara|a fruteira está vazia',
    'vou fazer um puré|vou fazer sopa|amanhã faço a sopa|o iogurte está fora de prazo|as bolachas estão moles|o pão está duro|o pão é de ontem',
    'o pêssego está verde|a manga da camisola descoseu-se|a manga do casaco está suja|a massa do reboco secou|a janela está suja|a camisola está suja',
    'a mesa está suja|o vidro está sujo|levantou-se vento|levantou-se um problema|levantei dinheiro|fui ao banco|o banco estava fechado|paguei a renda',
    'paguei a conta da luz|a reunião é às três|a reunião durou uma hora|o trabalho corre bem|estive ao telefone vinte minutos',
    'o autocarro atrasou-se dez minutos|demorei meia hora a chegar|esperei uma hora no médico|o médico não estava|a consulta foi adiada',
    'marquei a consulta para quinta|a vacina é na segunda|a pediatra ligou|a creche está fechada|a creche telefonou|a educadora é simpática',
    'o comboio chegou às seis|são três da tarde|são dez horas|hoje é domingo|amanhã é feriado|faz anos amanhã|o irmão fez os trabalhos de casa',
    'o irmão comeu um gelado|a irmã foi à escola|o irmão caiu da bicicleta|o irmão tem um dente a abanar|fui ao dentista|arranquei um dente|o meu dente dói',
    'fui às urgências|cocei as costas|a caixa está cheia|a faca não corta|a chave ficou na porta|a porta está aberta|o caldo está entornado|o caldo entornou',
    'que seca de dia|que grande seca|que nojo|que sorte|que pena|que horror|não há direito|tens direito a férias|eu tenho direito ao subsídio',
    'o meu braço direito dói|o sapato esquerdo desapareceu|vira à esquerda no semáforo|a rua da direita|o peito do frango está cru',
    'o peito de peru é para o jantar|comprei peitos de frango|a mama está dorida|tenho o peito dorido|a teta da vaca|tenho os mamilos gretados',
    'o soutien está apertado|o massajador está avariado|o leite está fora de prazo|o leite acabou|comprei leite|o leite azedou|o leite está no frigorífico',
    'a lata de leite acabou|o pó de talco acabou|o pó está em cima da mesa|limpei o pó|aspirei a casa|varri a cozinha|a casa está suja|a casa cheira a bolo',
    'o lixo está cheio|levei o lixo|a máquina de lavar acabou|liga a máquina|desliga a televisão|baixa o som|põe música|a novela já começou|o jogo é às nove',
    'o benfica ganhou|o sporting perdeu dois a zero|o filme durou duas horas|li um livro|ela riu da piada|ele brinca com o cão|fomos ao parque',
    'fomos passear o cão|o passeio foi giro|fomos à praia|a praia estava cheia|o mar estava bravo|o banho de mar foi bom|eu tomei banho|vou tomar banho',
    'o pai está no banho|o cão tomou banho|a torneira pinga|o tanque está cheio|pus gasolina|o depósito está cheio|o pneu está em baixo|o elevador avariou',
    'a encomenda chegou|o correio não veio|mandei um mail|liguei à minha mãe|o telefone tocou|a campainha tocou|bateram à porta|o alarme tocou às sete',
    'o despertador tocou|acordei cedo|eu acordei às seis|deitei-me tarde|deitei o lixo fora|deitei fora o pão velho|deitou-se tudo a perder',
    'deitaram a casa abaixo|o pai foi dormir|vamos dormir|boa noite|bom dia|obrigada|até amanhã|até logo|está tudo bem|não sei o que fazer|preciso de ajuda',
    'estou farta disto|estou muito contente|a obra começou às oito|os morangos são do quintal|as uvas são sem grainha|as couves cresceram',
    'o feijão está a demolhar|o grão está cozido|as ervilhas estão congeladas|a aveia acabou|o tomate está caro|a cenoura caiu ao chão',
    'a melancia pesa quatro quilos|o melão é doce|rouco fiquei eu|a pele das mãos está seca|a crosta do pão|a crosta terrestre|a alergia da tia voltou',
    'os gases da panela|o puré ficou bom|o bife ficou duro|a manteiga está mole|o colchão é mole|a roda está solta|a bola rolou|ele agarrou no comando',
    'olha para isto|o canja de galinha está boa|a canja está boa|a papelaria fechou|a dose de paciência acabou|uma colher de pau|parti uma colher',
    'faltam colheres|três comprimidos para o pai|cinquenta euros de gasolina|gastei cento e vinte euros|custou cento e vinte|faltam cento e vinte',
    'andei cento e vinte quilómetros|o apartamento tem cento e vinte metros|são cento e vinte pessoas|a velocidade é cento e vinte',
    'moro no número cento e vinte|o autocarro cento e vinte às cinco|foi às cinco'].join('|').split('|');
  { let c = 0; const ex = []; for (const t of DIA) { const x = await p.evaluate(([t, now]) => (__voz([{ text: t, now }])[0].recs.filter(r => !r._unk).length), [t, +now]); if (x) { c++; ex.push(t); } } ok(DIA.length > 300 && c <= 25, `frases do dia a dia que dão um registo: ${c} de ${DIA.length} (104 na versão 104; aqui, no máximo 25)`, ex.slice(0, 12).join(' | ')); }
  { const x = await R('está muito calmo', true); ok(!x.some(r => r.t === 'solid'), '«calmo» não é caldo', x); }
  { const x = await R('bebeu 120 ml e deixou o resto', true); ok(K(x) === 'bottle', '«deixou» não é deitou', x); }
  { const x = await R('mamou dez minutos na direita e ficou com sono', true); ok(K(x) === 'breast', '«ficou com sono» não é dormir', x); }
  { const x = await R('fez xixi na cama', true); ok(K(x) === 'nappy', '«na cama» não é dormir', x); }

  sec('4. registos que a 104 percebia e que se perdem ou mudam');
  { const x = await R('bebeu 120 deitado na cama', true); ok(K(x) === 'bottle' && x[0].ml === 120, '120 ml perdidos por causa de «deitado na cama»', x); }
  { const x = await R('mamou na cama 10 minutos na esquerda', true); ok(K(x) === 'breast' && x[0].min === 10 && x[0].side === 'L', 'lado e minutos perdidos por causa de «na cama»', x); }
  { const x = await R('dormiu na cama das duas às quatro', true); ok(K(x) === 'sleep' && x[0].min === 120, 'o fim da sesta perdido por causa de «na cama»', x); }
  { const x = await R('mamada das duas e dez às duas e meia', true); ok(x.length === 1 && x[0].min === 20, 'o intervalo da mamada perdido', x); }
  for (const t of ['enquanto dormia vomitou', 'estava a dormir e vomitou às três', 'o pai foi buscar o menino que vomitou às três', 'a mana está com varicela e ele tem borbulhas', 'enquanto mamava caiu da cama', 'temos de ir às urgências ele bateu com a cabeça', 'a avó foi trabalhar e ele engasgou-se']) { const x = await p.evaluate(([t, now]) => { const r = __voz([{ text: t, now }])[0]; closeSheet(); lgTalk(t); return JSON.stringify(r.recs) + (document.querySelector('#sheet') || document.body).innerText + JSON.stringify(typeof lgDraft === 'undefined' ? '' : lgDraft); }, [t, +now]); ok(!/z_/i.test(x), 'a marca interna aparece em «' + t + '»', x.match(/.{0,30}z_.{0,30}/i)); }
  { const x = await R('não mamou nada na esquerda mamou 10 minutos na direita', true); const m = x.find(r => r.min === 10); ok(m && m.side === 'R', 'os 10 minutos são da direita, não 5 e 5', x); }
  for (const [t, k] of [['temos de comprar fraldas e ele fez cocó às três', 'nappy'], ['amanhã vamos à pediatra e hoje mamou 10 minutos na direita', 'breast'], ['tenho de ir à farmácia porque ele tem 38 e meio de febre', 'temp'], ['mais logo dou banho ele bebeu 90 ml às três', 'bottle']]) { const x = await R(t, true); ok(x.some(r => r.t === k), 'registo perdido: «' + t + '»', x); }
  { const x = await R('mamou às oito dez minutos na direita amanhã vamos à pediatra e às dez fez xixi e às onze bebeu 90 ml e às duas tinha 38 graus de febre', true); ok(['breast', 'nappy', 'bottle', 'temp'].every(k => x.some(r => r.t === k)), 'conversa sem pausa: tudo o que vem depois de «amanhã vamos» desaparece', x.map(r => r.t).join()); }
  // no ecrã: a conversa acaba, a confirmação abre
  { const x = await p.evaluate(async () => { closeSheet(); lgTalk('temos de comprar fraldas e ele fez cocó às três e bebeu 120 ml às quatro'); await new Promise(r => setTimeout(r, 400)); return { recs: lgDraft.length, ecra: document.querySelector('#sheet').innerText.replace(/\s+/g, ' ').slice(0, 260) }; }); ok(x.recs >= 2, 'no ecrã de confirmação, 2 registos', x); }
  { const x = await p.evaluate(async () => { closeSheet(); lgTalk('bebeu 120 ml e deixou o resto'); await new Promise(r => setTimeout(r, 400)); const e = document.querySelector('#sheet').innerText.replace(/\s+/g, ' ').slice(0, 260), g = document.querySelector('#sheet [data-a="lgsave"]'); if (g) g.click(); await new Promise(r => setTimeout(r, 300)); return { sono: [...recs.values()].filter(r => !r.x && r.k === 'sleep' && !r.end).length, ecra: e }; }); ok(!x.sono, 'depois de Guardar, fica um sono a decorrer que não existe', x); }

  sec('5. regras feitas à medida de uma frase do conjunto');
  await p.evaluate(() => { closeSheet(); for (const r of [...recs.values()]) if (!r.x) put({ ...r, x: 1 }, true); });
  for (const [a, c, k] of [['dormiu, espera, mamou primeiro e só depois dormiu', 'dormiu, espera, bebeu primeiro e só depois dormiu', ['breast+sleep', 'bottle+sleep']], ['mamadinha às dez, lado do coração', 'mamadinha às dez, do lado do coraçãozinho', ['breast', 'breast']]]) { const x = K(await R(a)), y = K(await R(c)); ok(x === k[0] && y === k[1], 'a frase do conjunto sai certa e a mesma dita de outra maneira não: «' + c + '»', { conjunto: x, outra: y }); }

  sec('6. ecrã sem registos, outro bebé, outras línguas');
  { const x = await p.evaluate(async () => { closeSheet(); document.querySelectorAll('.toast,#toast').forEach(e => e.textContent = ''); lgTalk('temos de comprar fraldas e ele fez cocó às três e bebeu 120 ml às quatro'); const o = []; for (let i = 0; i < 8; i++) { await new Promise(r => setTimeout(r, 100)); o.push(document.body.classList.contains('open') ? 'folha: ' + document.querySelector('#sheet').innerText.replace(/\s+/g, ' ').slice(0, 150) : 'fechada: ' + [...document.querySelectorAll('.toast,#toast')].map(e => e.textContent).join()); } closeSheet(); return [...new Set(o)]; }); console.log('    o que se vê: ' + JSON.stringify(x)); }
  { const x = await p.evaluate(() => { localStorage.removeItem(NP_KEY); npNote('mamou na esquerda ' + 'z'.repeat(20000), { engine: 'e' }); return npText().length; }); ok(x < 2000, 'uma palavra enorme é cortada', x); }
  { const x = await p.evaluate(() => { localStorage.setItem(LS_BASE + 'p:list', JSON.stringify(['', '2'])); localStorage.setItem(LS_BASE + '2:b:core', JSON.stringify([{ id: 'settings', name: 'Zulmiro' }, { id: 'n9', k: 'note', ts: 1, u: 1, text: 'visita da hermengarda' }])); localStorage.removeItem(NP_KEY); npNote('o zulmiro mamou na esquerda', { engine: 'e' }); const a = npText(); npNote('a hermengarda viu e mamou na esquerda', { engine: 'e' }); const b = npText(); localStorage.removeItem(LS_BASE + 'p:list'); return [a, b]; }); ok(!/zulmiro/i.test(x[0]), 'o nome do outro bebé não fica', x[0]); ok(!/hermengarda/i.test(x[1]), 'uma palavra só das notas do outro bebé não fica', x[1]); }
  for (const l of ['pt-BR', 'en', 'es', 'fr']) {
    const q = await page(b, U, l); const x = await q.p.evaluate(async t => { lgTalk(t); await new Promise(r => setTimeout(r, 2500)); npSheet(); return { n: npList().map(y => y.w + '/' + y.l), h: document.querySelector('#sheet').innerText.replace(/\s+/g, ' ').slice(0, 160) }; }, { 'pt-BR': 'mamou dez minutos no esquerdo zangarilho', en: 'nursed ten minutes on the left flibberty', es: 'tomó pecho diez minutos izquierda zangarillo', fr: 'tétée dix minutes à gauche zangarille' }[l]);
    console.log('    ' + l + ': ' + JSON.stringify(x)); if (l === 'pt-BR') ok(x.n.length === 1, 'recolhe em pt-BR', x); else ok(!/Palavras/.test(x.h), 'folha traduzida em ' + l, x); await q.ctx.close();
  }
  ok(!pg.errs.length, 'erros na página', pg.errs);
  await b.close(); s.close(); console.log(`adversarial da voz: ${n - fails}/${n}`); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
