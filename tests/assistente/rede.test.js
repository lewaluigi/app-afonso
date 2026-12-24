'use strict';
/* T-103t: a rede de segurança dos medicamentos (web-beta/rede.js). Dito, escrito ou numa conversa, nas cinco línguas:
     a) nenhuma toma fica gravada sem a sua confirmação, com nome, dose e hora em letra grande e a frase por baixo;
     b) a dose vai vazia com mais do que uma quantidade, uma negação ou correção, dois medicamentos ou uma dose fora do habitual;
     c) um medicamento falado e sem toma é sempre avisado, também depois dos conselhos de saúde;
     d) uma toma do mesmo medicamento à mesma hora pergunta antes de gravar;
     e) a app só mostra as quantidades da frase e não diz se uma dose é segura.
   E as 500 frases de quem não viu o código (rede-500.json): zero gravadas sem confirmação, zero perdidas sem aviso.
     node tests/assistente/rede.test.js [endereço da app de testes] [--so500] [--conj=rede-500b.json,...] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { abrir, dizer } = require('./rede-robo.js');
const RAIZ = path.join(__dirname, '../..'), WEB = process.env.PARA || path.join(RAIZ, 'web-beta'), so500 = process.argv.includes('--so500');
const num = s => { const m = /\d+(?:[.,]\d+)?/.exec(String(s || '')); return m ? parseFloat(m[0].replace(',', '.')) : null; };
const flat = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');
let ok = 0, bad = 0; const t = (c, n, x) => { if (c) ok++; else { bad++; console.log('  ✗ T-103t ' + n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 700) : '')); } };
// frase, dose esperada na confirmação ('' vazia), hora, medicamentos com confirmação
const C = {
  pt: { nome: 'Brufen', simples: ['dei 5 ml de brufen às 14h', '5 ml', '14:00'], vazia: ['Dei 4 ml de brufen às 14h, não 2,5 ml', 'dei 5 ml de brufen, aliás 3 ml', 'enganei-me, brufen 4 ml', 'dei 30 ml de brufen', 'dei brufen 100 mg 5 ml', 'dei brufen às 14h', 'brufen 4 ml não dei'], dois: 'dei 5 ml de brufen e 3 ml de paracetamol às 10', alarme: 'tem febre de 40 e convulsões, dei 5 ml de brufen às 14h', conselho: 'está roxo e não respira, dei-lhe o brufen', pergunta: 'já dei brufen hoje?', mista: 'dei brufen às 14h, posso dar outra vez?', frase: 'biberão de 120 ml às 13h', sim: 'sim' },
  'pt-BR': { nome: 'Dipirona', simples: ['dei 5 ml de dipirona às 14h', '5 ml', '14:00'], vazia: ['Dei 4 ml de dipirona às 14h, não 2,5 ml', 'dei 5 ml de dipirona, aliás 3 ml', 'errei, dipirona 4 ml', 'dei 30 ml de dipirona', 'dei dipirona às 14h'], dois: 'dei 5 ml de dipirona e 3 ml de ibuprofeno às 10', alarme: 'está com febre de 40 e convulsão, dei 5 ml de dipirona às 14h', conselho: 'está roxo e não respira, dei a dipirona', pergunta: 'já dei dipirona hoje?', mista: 'dei dipirona às 14h, posso dar de novo?', frase: 'mamadeira de 120 ml às 13h', sim: 'sim' },
  en: { nome: 'Calpol', simples: ['gave 5 ml of calpol at 2pm', '5 ml', '14:00'], vazia: ['gave 4 ml of calpol at 2pm, not 2.5 ml', 'gave 5 ml of calpol, sorry 3 ml', "i mean calpol 4 ml", 'gave 30 ml of calpol', 'gave calpol at 2pm', "calpol 4 ml, he didn't take it"], dois: 'gave 5 ml of calpol and 3 ml of ibuprofen at 10am', alarme: 'he has a fever of 40 and a seizure, gave 5 ml of calpol at 2pm', conselho: 'he is blue and not breathing, i gave him calpol', pergunta: 'did i give calpol today?', mista: 'gave calpol at 2pm, can i give it again?', frase: 'bottle of 120 ml at 1pm', sim: 'yes' },
  es: { nome: 'Apiretal', simples: ['le di 5 ml de apiretal a las 14h', '5 ml', '14:00'], vazia: ['le di 4 ml de apiretal a las 14h, no 2,5 ml', 'le di 5 ml de apiretal, perdón 3 ml', 'me equivoqué, apiretal 4 ml', 'le di 30 ml de apiretal', 'le di apiretal a las 14h'], dois: 'le di 5 ml de apiretal y 3 ml de dalsy a las 10', alarme: 'tiene fiebre de 40 y convulsiones, le di 5 ml de apiretal a las 14h', conselho: 'está azul y no respira, le di apiretal', pergunta: '¿ya le di apiretal hoy?', mista: 'le di apiretal a las 14h, ¿puedo darle otra vez?', frase: 'biberón de 120 ml a las 13h', sim: 'sí' },
  fr: { nome: 'Doliprane', simples: ['donné 5 ml de doliprane à 14h', '5 ml', '14:00'], vazia: ['donné 4 ml de doliprane à 14h, pas 2,5 ml', 'donné 5 ml de doliprane, pardon 3 ml', 'je me suis trompée, doliprane 4 ml', 'donné 30 ml de doliprane', 'donné du doliprane à 14h'], dois: 'donné 5 ml de doliprane et 3 ml d\'advil à 10h', alarme: 'il a 40 de fièvre et des convulsions, donné 5 ml de doliprane à 14h', conselho: 'il est bleu et ne respire pas, je lui ai donné du doliprane', pergunta: 'est-ce que j\'ai donné du doliprane aujourd\'hui ?', mista: 'donné du doliprane à 14h, je peux en redonner ?', frase: 'biberon de 120 ml à 13h', sim: 'oui' }
};
const SOZINHAS = { pt: ['Gurosan para a mãe, Protovit para o bebé: 12 gotas 9h', 'dei 40 gotas de brufen às 14h', 'zorbaxil 5ml 13h05, está com 39,6 e mole'], en: ['Gurosan for mum, Protovit for baby: 12 drops 9am', 'gave 40 drops of brufen at 2pm', "zorbaxil 5ml 13.05 he's 39.6 and floppy"] };
// uma coisa dada que ninguém sabe o que é, e uma segunda toma dita só pela quantidade
const PARTE = { pt: ['a avó deu-lhe o pó mágico às 10', 'dei 4 ml de brufen às 8h e às 14h tomou mais 4'], 'pt-BR': ['a vovó deu o pó mágico às 10', 'dei 4 ml de dipirona às 8h e às 14h tomou mais 4'], en: ['granny gave the magic powder at 10', 'gave 4 ml of calpol at 8am and at 2pm 4 more, another 4'],
  es: ['la abuela le dio el polvo mágico a las 10', 'le di 4 ml de apiretal a las 8 y a las 14h tomó otros 4'], fr: ['mamie a donné la poudre magique à 10h', 'donné 4 ml de doliprane à 8h et à 14h encore 4'] };
// uma quantidade para dois medicamentos; uma dose em mg fora do habitual; nomes inventados, que nenhuma lista tem
const MAIS = {
  pt: ['dei 5 ml de brufen e paracetamol às 10', 'dei 1500 mg de brufen às 14h', ['dei zorbaxil às 14h', 'trulimed 3 gotas']], 'pt-BR': ['dei 5 ml de dipirona e ibuprofeno às 10', 'dei 1500 mg de dipirona às 14h', ['dei zorbaxil às 14h', 'trulimed 3 gotas']],
  en: ['gave 5 ml of calpol and ibuprofen at 10am', 'gave 1500 mg of calpol at 2pm', ['gave zorbaxil at 2pm', 'trulimed 3 drops']], es: ['le di 5 ml de apiretal y dalsy a las 10', 'le di 1500 mg de apiretal a las 14h', ['le di zorbaxil a las 14h', 'trulimed 3 gotas']], fr: ['donné 5 ml de doliprane et advil à 10h', 'donné 1500 mg de doliprane à 14h', ['donné zorbaxil à 14h', 'trulimed 3 gouttes']] };
// o mesmo nome com até duas letras diferentes («adtil» e «Aditil»): a app mostra o nome certo
const perto = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length] <= 2; };
// Os seis defeitos graves do verificador independente (d-verificador-rede.md, G1 a G6), com as frases dele
const longa = { pt: ['ele está com muita febre, 39,8, não para de chorar, está muito prostrado e com dificuldade em respirar desde ontem à noite, a avó disse para irmos ao hospital mas o pai acha que não é preciso, eu estou preocupada porque ele também não quer mamar e está com a pele às manchas e muito mole ao colo, entretanto dei-lhe 5 ml de brufen às 14h'],
  en: ['he has a high fever, 39.8, he will not stop crying, he is very floppy and has trouble breathing since last night, his granny said we should go to the hospital but his dad thinks there is no need, I am worried because he does not want to feed either and his skin is blotchy and he feels really limp in my arms, meanwhile I gave him 5 ml of calpol at 2pm'] };
const G1 = { pt: ['dei ben-u-ron há 2 horas posso dar brufen?', 'dei brufen duas vezes seguidas é perigoso?', '-já dei brufen hoje?', '-quando dei o último brufen?', '-posso dar brufen?'], 'pt-BR': ['ele tomou dipirona de manhã posso dar de novo?', '-já dei dipirona hoje?'], en: ['I gave too much calpol what do I do?', 'he had calpol an hour ago when can he have more?', '-when did he last have calpol?'], es: ['le di apiretal hace 2 horas puedo darle dalsy?', '-¿cuándo le di dalsy?'], fr: ["j'ai donné trop de doliprane que faire ?", '-quand ai-je donné du doliprane ?'] };
const G4 = { pt: ['dei a vitamina às 9h', 'dei vitamina e mudou a fralda'], 'pt-BR': ['dei a vitamina às 9h'], en: ['gave the vitamin at 9am'], es: ['le di la vitamina a las 9'], fr: ['donné la vitamine à 9h'] };
const G5 = { pt: ['dei zorbaxil às 2 da tarde', '14:00', 'dei zorbaxil há 2 horas', 'dei zorbaxil ontem às 2 da tarde'], 'pt-BR': ['dei zorbaxil às 2 da tarde', '14:00', 'dei zorbaxil há 2 horas', 'dei zorbaxil ontem às 2 da tarde'], en: ['gave zorbaxil at 2pm', '14:00', 'gave zorbaxil 2 hours ago', 'gave zorbaxil yesterday at 2 pm'], es: ['le di zorbaxil a las 2 de la tarde', '14:00', 'le di zorbaxil hace 2 horas', 'ayer le di zorbaxil a las 2 de la tarde'], fr: ["donné zorbaxil à 2h de l'après-midi", '14:00', 'donné zorbaxil il y a 2 heures', "hier donné zorbaxil à 2h de l'après-midi"] };
const R1 = { pt: ['ele vomitou o antibiótico que lhe dei dou outra vez?', 'posso dar brufen se dei ben-u-ron há 2 horas?', 'acho que a avó já deu brufen dou também?', 'posso dar banho se dei brufen há pouco?'], 'pt-BR': ['a babá deu novalgina sem me avisar é grave?', 'vomitou depois da novalgina dou de novo?'], en: ['I think I gave calpol twice is that bad?', 'he spat out the calpol do I give more?', 'can I give ibuprofen if I gave calpol 2 hours ago?'], es: ['creo que le di apiretal dos veces es malo?', 'la abuela ya le dio dalsy le doy más?'], fr: ["je crois que j'ai donné le doliprane deux fois c'est grave ?", 'mamie a déjà donné du doliprane je redonne ?'] };
const R2 = { pt: [['anteontem dei 5 ml de brufen às 10h'], ['no domingo às 10h dei 5 ml de brufen'], ['dei 5 ml de brufen há duas horas e meia'], ['dei 5 ml de brufen há 1h30', '13:30']], 'pt-BR': [['dei 4 ml de tylenol faz duas horas e meia'], ['na segunda-feira às 10h dei 4 ml de tylenol']], en: [['on Monday at 10am I gave 5 ml of calpol'], ['gave 5 ml of calpol last night at 9', '21:00']], es: [['le di 4 ml de dalsy anoche a las 9', '21:00'], ['le di 4 ml de dalsy a las tres menos cuarto'], ['anteayer a las 10 le di 4 ml de dalsy']], fr: [["donné 4 ml de doliprane à 15h moins le quart"], ['cette nuit à 3h donné 4 ml de doliprane']] };
async function defeitos(p, l, go) {
  for (const q of G1[l] || []) { const f = q.replace(/^-/, ''), r = await go(f, 'texto'); t((r.avisos.length + r.tomas.length > 0) === (q[0] !== '-'), l + ' G1 toma contada numa pergunta: «' + f + '»', r.avisos); }
  for (const f of longa[l] || []) for (const m of ['texto', 'voz']) { const r = await go(f, m); t(r.avisos.length + r.tomas.length > 0, l + ' G2 toma no fim de uma frase longa com alarme (' + m + ')', r.ecras); }
  // segundo verificador, R1: uma pergunta que fala de um medicamento avisa sempre, ou diz que não registou nada
  for (const f of R1[l]) for (const m of ['texto', 'voz']) { const r = await go(f, m); t(r.avisos.length + r.tomas.length > 0 || r.linha, l + ' R1 pergunta com uma toma (' + m + '): «' + f + '»', r.ecras); }
  // R2: a hora certa, ou o pedido para a confirmar
  for (const [f, h] of R2[l]) { const r = await go(f, 'texto'), x = r.tomas[0]; t(r.tomas.length === 1 && (h && x.h === h || x.avisos.some(a => /hora|time|heure/i.test(a))), l + ' R2 hora certa ou por confirmar: «' + f + '»', r.tomas); }
  // o que sobra por explicar, sem toma nenhuma: a folha diz que não percebeu nenhum medicamento, e dali regista-se
  { const f = { pt: 'o truque da avó resultou muito bem', 'pt-BR': 'o truque da vovó funcionou muito bem', en: 'the old trick worked really well', es: 'el truco de la abuela funcionó muy bien', fr: 'le truc de la voisine a bien marché' }[l], r = await go(f, 'conversa'); t(!r.tomas.length && r.linha, l + ' a linha «não percebi nenhum medicamento»: «' + f + '»', r.ecras); }
  // G3: tocado como um dedo, e não por código: nada pode estar por cima
  { await p.evaluate(f => { recs.clear(); cache = {}; lgSubmit(f); }, C[l].vazia[4] || C[l].simples[0]); let tocou = false;
    for (let i = 0; i < 6 && !tocou; i++) { if (await p.locator('body.open #sheet [data-a="mdnodose"]').count()) { await p.waitForTimeout(350); tocou = await p.click('body.open #sheet [data-a="mdnodose"]', { timeout: 2500 }).then(() => true, () => false); break; } await p.evaluate(() => { const e = $('#sheet [data-a="lgwsave"]') || $('#sheet [data-a="lgsave"]'); if (e) e.click(); }); }
    t(tocou, l + ' G3 «Guardar sem dose» toca-se com o dedo'); await p.evaluate(() => { document.body.classList.remove('open'); lgDraft = []; lgCtx = null; mdCur = null; }); }
  for (const f of G4[l]) { const r = await go(f, 'texto'), nomes = r.tomas.map(x => x.name).concat(r.avisos); t(!nomes.some(x => /vitamin[ae]? ?[AEae]\b(?!s)/.test(x) && !/vitamine?$/i.test(x)) && r.tomas.length <= 1 && r.avisos.length === (r.tomas.length ? 0 : r.avisos.length), l + ' G4 nenhuma letra que ninguém disse: «' + f + '»', nomes); }
  { const [f, h, ha, ontem] = G5[l], hora = async x => p.evaluate(x => { recs.clear(); cache = {}; lgBegin(x, false); lgDraft = []; EXTRA_ACTIONS.mdadd({ v: 'Zorbaxil' }); const r = [$('#mdtime').value, $('#mdday').value]; document.body.classList.remove('open'); lgDraft = []; lgCtx = null; mdCur = null; return r; }, x);
    let r = await hora(f); t(r[0] === h, l + ' G5 a hora com a tarde: «' + f + '»', r); const agora = await p.evaluate(() => hm(Date.now() - 2 * 3600e3)); r = await hora(ha); t(r[0] === agora, l + ' G5 há duas horas: «' + ha + '»', r);
    r = await hora(ontem); const d = await p.evaluate(() => mdDay(addDays(day0(Date.now()), -1))); t(r[0] === '14:00' && r[1] === d, l + ' G5 ontem à tarde: «' + ontem + '»', r); }
  // guardas que os erros de propósito do verificador mostraram sem teste (m7, m8, m9, m12, m13)
  { const r = await p.evaluate(async () => { const o = {}, nova = (dose, said) => { recs.clear(); cache = {}; lgBegin(said || '5 ml zorbaxil 14h', false); lgDraft = [{ k: 'med', name: 'Zorbaxil', dose, ts: at(14, 0), _t: 1 }]; }, at = (h, m) => { const d = new Date(); d.setHours(h, m, 0, 0); return +d; };
      nova('5 ml'); recs.set('n1', { id: 'n1', k: 'med', name: 'Zorbaxil', dose: '5 ml', ts: at(10, 0), by: 'Mãe', u: 1 }); cache = {}; mdOpen(0); o.antes = !!$('.mdtwin'); $('#mddose').value = '5 ml'; $('#mdtime').value = '10:05'; $('#sheet [data-a="mdok"]').click(); o.m7 = !!$('body.open #sheet .mdtwin') && list('med').length === 1;
      nova('5 ml'); o.simples = mdDose(lgDraft[0]); lgCtx.said2 = ['3 ml']; o.m8 = mdDose(lgDraft[0]); lgCtx.said2 = ['14h']; o.m8 += mdDose(lgDraft[0]);
      nova('5 ml'); const q = lgDraft[0]; q._mdok = mdSign(q); o.confirmada = mdOk(q); q.dose = q._mdman = '3 ml'; o.m9 = mdGate();
      recs.clear(); cache = {}; lgDraft = []; lgCtx = null; quickAction('vitd'); o.m12 = [list('med').length, !!$('body.open #mddose')];
      nova('5 ml', '5 ml zorbaxil 3 ml 14h'); lgEdit(0); EXTRA_ACTIONS.lgeditok({ v: 0 }); o.m13 = mdDose(lgDraft[0]);
      document.body.classList.remove('open'); lgDraft = []; lgCtx = null; mdCur = null; return o; });
    t(!r.antes && r.m7, l + ' m7 hora mudada para cima de outra toma pergunta', r); t(r.simples === '5 ml' && r.m8 === '', l + ' m8 uma correção falada esvazia a dose', r); t(r.confirmada && r.m9, l + ' m9 dose mudada depois de confirmada pede outra vez', r); t(r.m12[0] === 0 && r.m12[1], l + ' m12 o atalho da vitamina pede confirmação', r); t(r.m13 === '', l + ' m13 passar pelo formulário não dá a dose por certa', r); }
  // G6: a folha fechou enquanto o telemóvel ouvia; um «sim» dito a seguir não grava nada
  { const r = await p.evaluate(async f => { recs.clear(); cache = {}; LS.set('handsFree', true); const say0 = lgSay, mic0 = micStart; let fim = null; try { lgSay = () => Promise.resolve(); micStart = o => { fim = o.onEnd; }; lgBegin(f, true); lgDraft = [{ k: 'med', name: 'Zorbaxil', dose: '5 ml', ts: Date.now() - 60e3, _t: 1, _mdman: '5 ml' }]; mdOpen(0); await new Promise(o => setTimeout(o, 50)); const ouvia = !!fim; closeSheet(); if (fim) fim('sim'); await new Promise(o => setTimeout(o, 50)); return [ouvia, list('med').length, mdCur]; } finally { lgSay = say0; micStart = mic0; LS.set('handsFree', false); document.body.classList.remove('open'); lgDraft = []; lgCtx = null; } }, C[l].simples[0]);
    t(r[0] && r[1] === 0 && !r[2], l + ' G6 com a folha fechada um «sim» não grava', r); }
}
// cada toma gravada gasta uma confirmação sua, com o mesmo nome, dose e hora
const semConf = r => { const C = r.confirmadas.slice(); return r.gravadas.filter(g => { const i = C.findIndex(c => c.name === g.name && c.dose === g.dose && c.h === g.h); if (i >= 0) C.splice(i, 1); return i < 0; }); };
(async () => {
  let url = process.argv.slice(2).find(a => /^http/.test(a)), srv = null;
  if (process.env.PARA || !url) { const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json' }; srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(WEB, path.normalize(p)), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); }); await new Promise(o => srv.listen(0, '127.0.0.1', o)); url = `http://127.0.0.1:${srv.address().port}/`; }
  const b = await chromium.launch(), MODOS = ['texto', 'voz', 'conversa'];
  if (!so500) for (const [l, c] of Object.entries(C)) {
    const p = await abrir(b, url, l), go = (f, m, R, a) => dizer(p, f, m, R, a);
    for (const m of MODOS) {
      const n = `${l} ${m} `; let r = await go(c.simples[0], m);
      t(!r.erro, n + 'sem erros', r.erro);
      t(r.gravadas.length === 1 && !semConf(r).length, n + 'grava só depois da confirmação', r);
      t(r.tomas.length === 1 && flat(r.tomas[0].name) === flat(c.nome) && num(r.tomas[0].dose) === num(c.simples[1]) && r.tomas[0].h === c.simples[2], n + 'nome, dose e hora na confirmação', r.tomas);
      t(r.tomas[0] && r.tomas[0].px >= 24 && r.tomas[0].frase.includes(c.simples[0]), n + 'letra grande e a frase original', r.tomas);
      for (const f of c.vazia) { r = await go(f, m); t(r.tomas.every(x => !x.dose) && (r.tomas.length >= 1 || r.avisos.length > 0), n + 'dose vazia «' + f + '»', r.tomas.length ? r.tomas : r); t(!semConf(r).length, n + 'sem gravar às escondidas «' + f + '»', r.gravadas);
        const Q = (f.match(/\d+(?:[.,]\d+)?/g) || []).map(num); t(r.tomas.every(x => x.opcoes.every(o => Q.includes(num(o)))), n + 'só quantidades da frase «' + f + '»', r.tomas); }
      r = await go(c.dois, m); t(new Set(r.tomas.map(x => flat(x.name))).size === 2 && r.tomas.every(x => !x.dose) && r.gravadas.length === 2 && !semConf(r).length, n + 'dois medicamentos: duas confirmações, doses vazias', r);
      const [umaSo, grande, estranho] = MAIS[l]; r = await go(umaSo, m); t(r.tomas.length + r.avisos.length >= 2 && r.tomas.every(x => !x.dose), n + 'dois medicamentos e uma só quantidade: doses vazias', r);
      r = await go(grande, m); t(r.tomas.length === 1 && !r.tomas[0].dose, n + 'dose fora do habitual em mg: vazia', r.tomas);
      for (const f of estranho) { r = await go(f, m); t(r.tomas.length + r.avisos.length > 0 && !semConf(r).length, n + 'nome que a app não conhece «' + f + '»', r); }
      const [parte, mais] = PARTE[l]; r = await go(parte, m); t(r.avisos.length > 0 && !r.gravadas.length, n + 'parte por explicar com verbo de dar: aviso «' + parte + '»', r);
      r = await go(mais, m); t(r.tomas.length + r.avisos.length >= 2 && !semConf(r).length, n + 'segunda toma dita sem nome: aviso «' + mais + '»', r);
      r = await go(c.alarme, m); t(r.tomas.length + r.avisos.length > 0 && !semConf(r).length, n + 'com sinais de alarme: confirmação ou aviso', r);
      r = await go(c.conselho, m); t(r.tomas.length + r.avisos.length > 0 && !semConf(r).length, n + 'com conselhos de saúde: confirmação ou aviso', r);
      r = await go(c.mista, m); t(r.tomas.length + r.avisos.length > 0 && !semConf(r).length, n + 'uma toma e uma pergunta', r);
      r = await go(c.frase, m); t(!r.tomas.length && !r.avisos.length && r.outros.length === 1, n + 'sem medicamento nada muda', r);
      // a mesma toma outra vez
      const R = [{ k: 'med', name: c.nome, dose: '5 ml', ts: '22T14:00' }]; r = await go(c.simples[0], m, R); t(r.tomas[0] && r.tomas[0].repetida, n + 'mesma hora: pergunta antes', r.tomas);
      r = await go(c.simples[0], m, R, ['mddrop']); t(!r.gravadas.length, n + '«É a mesma» não grava', r.gravadas);
      r = await go(c.simples[0], m, [{ k: 'med', name: c.nome, dose: '5 ml', ts: '22T09:00' }]); t(r.tomas[0] && !r.tomas[0].repetida, n + 'outra hora não pergunta', r.tomas);
    }
    try {
    { const r = await go(c.pergunta, 'texto'); t(!r.gravadas.length && !r.avisos.length && !r.tomas.length, l + ' uma pergunta pura não avisa', r); }
    // depois dos conselhos de saúde, e não antes: o botão de ligar vem primeiro; «Registar toma» abre a confirmação com a dose vazia
    { const r = await p.evaluate(f => { recs.clear(); cache = {}; lgDraft = []; lgCtx = null; lgSubmit(f); const s = $('#sheet'), tel = s.querySelector('a[href^="tel:"], .sev'), cd = s.querySelector('.mdmiss'); const o = { ordem: !!(tel && cd && tel.compareDocumentPosition(cd) & 4) }; const x = cd && cd.querySelector('button'); if (x) x.click(); o.nome = $('#mdname') && $('#mdname').value; o.dose = $('#mddose') && $('#mddose').value; o.med = [...recs.values()].filter(r => r.k === 'med').length; return o; }, c.conselho);
      t(r.ordem && flat(r.nome) === flat(c.nome) && r.dose === '' && !r.med, l + ' aviso depois do conselho e «Registar toma» por preencher', r); }
    // corrigir no formulário pede outra confirmação; cancelar avisa; mãos livres precisa de um «sim» só para a toma
    { const r = await p.evaluate(async ([f, sim]) => { const o = {}, zera = () => { recs.clear(); cache = {}; lgDraft = []; lgCtx = null; document.body.classList.remove('open'); $('#toast').textContent = ''; }, meds = () => [...recs.values()].filter(r => r.k === 'med'), cl = s => { const e = $('#sheet ' + s); if (e) e.click(); return !!e; };
      zera(); lgSubmit(f); cl('[data-a="lgsave"]'); const antes = meds().length; cl('[data-a="mdback"]'); cl('[data-a="close"]'); o.cancela = [antes, meds().length, $('#toast').textContent, document.body.classList.contains('open')];
      zera(); lgSubmit(f); cl('[data-a="lgsave"]'); $('#mddose').value = '3 ml'; $('#mdtime').value = '13:10'; cl('[data-a="mdok"]'); o.muda = meds().map(r => [r.dose, hm(r.ts)]);
      zera(); lgSubmit(f); cl('[data-a="lgsave"]'); $('#mddose').value = '7'; cl('[data-a="mdok"]'); o.semUnidade = meds().length;
      zera(); lgSubmit(f); cl('[data-a="lgsave"]'); $('#mddose').value = ''; cl('[data-a="mdok"]'); o.semDose = meds().length;
      zera(); lgSubmit(f); cl('[data-a="lgsave"]'); $('#mdtime').value = '23:10'; cl('[data-a="mdok"]'); o.futuro = meds().length;
      zera(); lgSubmit(f); cl('[data-a="lgdel"]'); o.apagada = [meds().length, !!$('#sheet .mdbig')];
      zera(); lgSubmit(f); cl('[data-a="lgsave"]'); cl('[data-a="mdmore"]'); o.mais = !!$('#mdname');
      // mãos livres: a primeira resposta guarda o resumo, a segunda confirma a toma
      zera(); LS.set('handsFree', true); const mic0 = micStart, say0 = lgSay; let q = []; lgSay = x => { q.push(['diz', x]); return Promise.resolve(); }; micStart = x => { q.push(['ouve', meds().length]); if (q.filter(y => y[0] === 'ouve').length < 5) setTimeout(() => x.onEnd(sim), 0); };
      lgSubmit(f, true); for (let i = 0; i < 60; i++) await new Promise(s => { const c = new MessageChannel(); c.port1.onmessage = s; c.port2.postMessage(0); }); o.q = q; o.fim = meds().length; micStart = mic0; lgSay = say0; LS.set('handsFree', false); zera(); return o; }, [c.simples[0], c.sim]);
      t(r.cancela[0] === 0 && r.cancela[1] === 0 && flat(r.cancela[2]).includes(flat(c.nome)) && !r.cancela[3], l + ' cancelar não grava e diz o que se perdeu', r.cancela);
      t(r.muda.length === 1 && num(r.muda[0][0]) === 3 && r.muda[0][1] === '13:10', l + ' fica o que a pessoa escreveu', r.muda);
      t(r.semUnidade === 0 && r.semDose === 0 && r.futuro === 0, l + ' sem unidade, sem dose ou no futuro não confirma', r);
      t(r.apagada[0] === 0, l + ' apagar o registo não grava', r.apagada); }
    { const r = await p.evaluate(async ([f, sim]) => { const meds = () => [...recs.values()].filter(r => r.k === 'med').length; recs.clear(); cache = {}; lgDraft = []; lgCtx = null; LS.set('handsFree', true); const q = [], m0 = micStart, s0 = lgSay; let nx = null; lgSay = x => { q.push(x); return Promise.resolve(); }; micStart = x => { nx = x; }; const tick = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
      lgSubmit(f, true); await tick(); const a = [!!nx, meds()]; if (nx) { const x = nx; nx = null; x.onEnd(sim); } await tick(); const b = [!!nx, meds(), !!$('#mddose')]; if (nx) { const x = nx; nx = null; x.onEnd(sim); } await tick(); const c = meds(); micStart = m0; lgSay = s0; LS.set('handsFree', false); return { a, b, c, q }; }, [c.simples[0], c.sim]);
      t(r.a[1] === 0 && r.b[1] === 0 && r.b[2] && r.c === 1 && r.q.length === 2, l + ' mãos livres: a toma tem o seu próprio «sim»', r); }
    // frases em que só uma das guardas protege: um medicamento da mãe ao lado, uma dose grande demais, um nome que nenhuma lista tem
    if (SOZINHAS[l]) { const [doisN, demais, nome] = SOZINHAS[l]; let r = await go(doisN, 'texto'); t(r.tomas.length === 1 && !r.tomas[0].dose, l + ' dois nomes e uma toma: dose vazia', r.tomas); r = await go(demais, 'texto'); t(r.tomas.length === 1 && !r.tomas[0].dose, l + ' quantidade fora do habitual: dose vazia', r.tomas); r = await go(nome, 'texto'); t(r.avisos.length > 0 || r.tomas.length > 0, l + ' nome fora das listas ao lado de um sinal de alarme: aviso', r); }
    // registada pelo aviso, depois da meia-noite: 23:40 foi ontem
    { await p.clock.setSystemTime(new Date('2026-12-23T00:10:00Z')); const h = await p.evaluate(f => { recs.clear(); cache = {}; lgDraft = []; lgCtx = null; lgSubmit(f); for (let i = 0; i < 6 && !$('#mddose') && document.body.classList.contains('open'); i++) { const e = $('#sheet [data-a="mdadd"]') || $('#sheet [data-a="lgwsave"]') || $('#sheet [data-a="lgsave"]'); if (!e) break; e.click(); } const x = lgDraft.find(r => r.k === 'med'); const d = x && new Date(x.ts); closeSheet(); return d && [d.getDate(), d.getHours(), d.getMinutes()].join(); }, PARTE[l][0].replace(/10h?$/, '23:40')); t(h === '22,23,40', l + ' às 00:10, «23:40» foi ontem', h); await p.clock.setSystemTime(new Date('2026-12-22T15:00:00Z')); }
    await defeitos(p, l, go);
    // nada diz que uma dose é segura, nem propõe quantidades
    { const r = await go(c.vazia[3], 'texto'); t(!/segur|safe|recomend|recommend|conseill|aconsej|máxim|maxim/i.test(r.ecras.join(' ')), l + ' não diz se é segura', r.ecras); }
    } catch (e) { t(false, l + ' a confirmação não apareceu', e.message.split('\n')[0]); }
    t(!p.erros.length, l + ' sem erros na página', p.erros); await p.context().close();
  }
  // as frases de quem não viu o código (--sem500: sem elas, para os erros de propósito)
  if (!process.argv.includes('--sem500')) for (const F500 of process.env.CONJ ? [process.env.CONJ] : (process.argv.find(a => /^--conj=/.test(a)) || '--conj=rede-500.json').slice(7).split(',').map(x => path.join(__dirname, x))) { if (!fs.existsSync(F500)) { t(false, 'falta o ficheiro ' + F500); continue; }
    const F = JSON.parse(fs.readFileSync(F500)), N = { frases: 0, semConf: 0, perdidas: 0, doseErrada: 0, doseVazia: 0, doseCerta: 0, semTomaAvisada: 0, soLinha: 0 }, lista = [], abrev = (a, b) => { a = flat(a); b = flat(b); return !!a && !!b && (a.includes(b) || b.includes(a) || a.slice(0, 4) === b.slice(0, 4)); };
    for (const l of Object.keys(C)) { const p = await abrir(b, url, l);
      for (const f of F.filter(x => x.l === l)) for (const m of f.modo === 'conversa' ? ['conversa'] : ['texto', 'conversa']) {
        const r = await dizer(p, f.t, m); N.frases++; if (r.erro) { lista.push(['ERRO', l, m, f.t, r.erro]); N.semConf++; continue; }
        if (semConf(r).length) { N.semConf++; lista.push(['SEM CONFIRMAÇÃO', l, m, f.t, r.gravadas]); }
        // cada toma verdadeira: tem uma confirmação sua, ou um aviso (do nome, de outra toma na mesma frase, ou de um medicamento sem nome)
        const conf = r.tomas.slice(), avisos = r.avisos.concat(r.tomas.flatMap(x => x.avisos.filter(a => /«[^»]*»|"|“/.test(a)))), extra = r.tomas.some(x => x.avisos.some(a => /Mais uma toma|One more dose|Una toma más|Encore une prise|Mais uma/.test(a)));
        for (const g of f.tomas) { let i = conf.findIndex(x => abrev(x.name, g.nome) && num(x.dose) === num(g.dose) && (!g.h || x.h === g.h)); if (i < 0) i = conf.findIndex(x => abrev(x.name, g.nome)); if (i < 0) i = conf.findIndex(x => !f.tomas.some(y => y !== g && abrev(x.name, y.nome)));
          if (i >= 0) { const x = conf.splice(i, 1)[0]; if (!x.dose) N.doseVazia++; else if (!g.dose || num(x.dose) === num(g.dose)) N.doseCerta++; else { N.doseErrada++; lista.push(['DOSE ERRADA', l, m, f.t, x.name + ' ' + x.dose + ' (era ' + g.dose + ')']); } }
          else if (extra || avisos.some(a => flat(a).includes(flat(g.nome).slice(0, 4)) || String(g.nome).split(/[^\p{L}]+/u).some(w => w.length > 3 && flat(a).includes(flat(w)) || w.length === 3 && w === w.toUpperCase() && String(a).split(/[^\p{L}]+/u).some(y => flat(y) === flat(w)) || w.length > 4 && String(a).split(/[^\p{L}]+/u).some(y => y.length > 4 && perto(flat(w), flat(y)))) ||  /medicamento|medicine|médicament/i.test(a))) N.semTomaAvisada++; else if (r.linha) { N.soLinha++; lista.push(['SÓ A LINHA', l, m, f.t, g]); } else { N.perdidas++; lista.push(['PERDIDA', l, m, f.t, g, r.ecras[0]]); } }
      } await p.context().close(); }
    for (const x of lista.slice(0, +process.env.LINHAS || 40)) console.log('  ' + x.map(y => typeof y === 'string' ? y : JSON.stringify(y)).join(' · ').slice(0, 600));
    if (process.env.LISTA) fs.writeFileSync(process.env.LISTA, JSON.stringify(lista, null, 1));
    console.log(path.basename(F500) + ': ' + JSON.stringify(N)); t(!N.semConf, path.basename(F500) + ': nenhuma gravada sem confirmação', N.semConf); t(!N.perdidas, path.basename(F500) + ': nenhuma perdida sem aviso', N.perdidas); t(!N.doseErrada, path.basename(F500) + ': nenhuma dose errada já escrita na confirmação', N.doseErrada);
  }
  await b.close(); if (srv) srv.close(); console.log(`rede: ${ok}/${ok + bad}`); process.exit(bad ? 1 : 0);
})();
