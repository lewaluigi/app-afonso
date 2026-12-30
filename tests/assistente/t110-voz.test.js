'use strict';
/* 110 · Pedir um lembrete a falar ou a escrever, nas cinco línguas: o que se percebe, que fica sempre por confirmar, e que nunca grava uma toma.
   Uma linha: frase | o que tem de ficar na folha (nome; tipo; horas ou intervalo ou momento; dias; dose; resto). Só dados inventados.
   São 23/12/2026, 15:20. Uso: node tests/assistente/t110-voz.test.js [pt,en,…|folha] */
const L = require('./desenho/lib.js'), S = require('./t107/lib.js'); let n = 0, bad = 0;
const ok = (m, c, d) => { n++; if (!c) { bad++; console.log('✗ ' + m + (d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 500))); } else if (process.env.VER) console.log('✓ ' + m); };
const SIM = {
  pt: `lembra-me do paracetamol de 6 em 6 horas | Paracetamol; cada; 6
paracetamol de oito em oito horas | Paracetamol; cada; 8
lembra-me de dar o ben-u-ron de 8 em 8 horas durante 5 dias | Ben-u-ron; cada; 8; 5
avisa-me para dar 2,5 ml de paracetamol de 6 em 6 horas | Paracetamol; cada; 6; ; 2,5 ml
lembrete para o antibiótico às 8 e às 20 durante 5 dias | Antibiótico; horas; 08:00,20:00; 5
lembra-me de dar o Brufen às 8, às 14 e às 20 | Brufen; horas; 08:00,14:00,20:00
lembra-me da vitamina D todos os dias às nove da manhã | Vitamina D; horas; 09:00
lembra-me de dar o paracetamol daqui a duas horas | Paracetamol; uma; 23 17:20
daqui a duas horas lembra-me do paracetamol | Paracetamol; uma; 23 17:20
lembra-me daqui a meia hora do brufen | Brufen; uma; 23 15:50
avisa-me daqui a uma hora e meia para dar o paracetamol | Paracetamol; uma; 23 16:50
lembra-me de dar o paracetamol amanhã às oito e meia | Paracetamol; uma; 24 08:30
lembra-me de dar o paracetamol às seis da tarde | Paracetamol; uma; 23 18:00
lembra-me do paracetamol de 6 em 6 horas a começar às 18 | Paracetamol; cada; 6 18:00
cria um lembrete de paracetamol de quatro em quatro horas durante três dias | Paracetamol; cada; 4; 3
lembrete do Zymafluor às 21 todos os dias | Zymafluor; horas; 21:00
antibiótico às 8 e às 20 durante uma semana | Antibiótico; horas; 08:00,20:00; 7
põe um alarme para o paracetamol às 22h30 | Paracetamol; uma; 23 22:30
lembra-me do paracetamol | Paracetamol; ;
lembra-me do remédio às 18 | ; uma; 23 18:00
quero um lembrete de 6 em 6 horas | ; cada; 6
avisa-me quando for a hora do paracetamol, de 8 em 8 horas | Paracetamol; cada; 8
mamou 10 minutos do peito esquerdo e lembra-me do paracetamol de 8 em 8 horas | Paracetamol; cada; 8; ; ; mamou 10 minutos do peito esquerdo
dei ibuprofeno às 15h, lembra-me do paracetamol às 20h | Paracetamol; uma; 23 20:00; ; ; dei ibuprofeno às 15h
dei ibuprofeno às 15h e lembra-me do paracetamol às 20h | Paracetamol; uma; 23 20:00; ; ; dei ibuprofeno às 15h
às 20h lembra-me do paracetamol | Paracetamol; uma; 23 20:00
dei ibuprofeno, às 20h lembra-me do paracetamol | Paracetamol; uma; 23 20:00; ; ; dei ibuprofeno
lembra-me do paracetamol depois de amanhã às 9 | Paracetamol; uma; 25 09:00
lembra-me do paracetamol segunda às 9 | Paracetamol; uma; 28 09:00
lembra-me do paracetamol na sexta-feira às 10 | Paracetamol; uma; 25 10:00
lembra-me do paracetamol quarta às 9 | Paracetamol; uma; 30 09:00
lembra-me do paracetamol quarta às 18 | Paracetamol; uma; 23 18:00
lembra-me do paracetamol no dia 28 às 9 | Paracetamol; uma; 28 09:00
lembra-me do paracetamol no dia 2 às 9 | Paracetamol; uma; 2 09:00
lembra-me do paracetamol de 6 em 6h | Paracetamol; cada; 6
lembra-me do paracetamol de 6h em 6h | Paracetamol; cada; 6
paracetamol a cada 8h | Paracetamol; cada; 8`,
  'pt-BR': `me lembra do paracetamol de 6 em 6 horas | Paracetamol; cada; 6
me avisa para dar o ibuprofeno às 8 e às 20 por 5 dias | Ibuprofeno; horas; 08:00,20:00; 5
me lembre de dar a vitamina D todo dia às 9 | Vitamina D; horas; 09:00
me lembra daqui a duas horas de dar o paracetamol | Paracetamol; uma; 23 17:20
paracetamol a cada 8 horas por 3 dias | Paracetamol; cada; 8; 3
me lembra do paracetamol a cada 8h | Paracetamol; cada; 8
me lembra do paracetamol sexta às 10 | Paracetamol; uma; 25 10:00`,
  en: `remind me to give paracetamol every 6 hours | Paracetamol; cada; 6
remind me about the ibuprofen every eight hours for 5 days | Ibuprofen; cada; 8; 5
remind me to give the antibiotic at 8 am and 8 pm for 5 days | Antibiotic; horas; 08:00,20:00; 5
remind me in two hours to give paracetamol | Paracetamol; uma; 23 17:20
set a reminder for vitamin D every day at 9 | Vitamin D; horas; 09:00
in half an hour remind me about the paracetamol | Paracetamol; uma; 23 15:50
remind me to give 2.5 ml of paracetamol every four hours | Paracetamol; cada; 4; ; 2.5 ml
paracetamol every six hours | Paracetamol; cada; 6
remind me nurofen due at 5pm 2.5ml | Nurofen; uma; 23 17:00; ; 2.5 ml
remind me to give paracetamol tomorrow at half past eight | Paracetamol; uma; 24 08:30
remind me to give paracetamol every 6h | Paracetamol; cada; 6
remind me to give paracetamol on friday at 10 | Paracetamol; uma; 25 10:00
remind me to give paracetamol the day after tomorrow at 9 | Paracetamol; uma; 25 09:00
gave ibuprofen at 3 pm, remind me to give paracetamol at 8 pm | Paracetamol; uma; 23 20:00; ; ; gave ibuprofen at 3 pm`,
  es: `recuérdame el paracetamol cada 6 horas | Paracetamol; cada; 6
avísame para dar el ibuprofeno cada ocho horas durante 5 días | Ibuprofeno; cada; 8; 5
recuérdame dar el antibiótico a las 8 y a las 20 durante cinco días | Antibiótico; horas; 08:00,20:00; 5
recuérdame dentro de dos horas dar el paracetamol | Paracetamol; uma; 23 17:20
recuérdame la vitamina D todos los días a las nueve | Vitamina D; horas; 09:00
pon un recordatorio de paracetamol mañana a las ocho y media | Paracetamol; uma; 24 08:30
paracetamol cada seis horas | Paracetamol; cada; 6
recuérdame el paracetamol cada 6h | Paracetamol; cada; 6
recuérdame el paracetamol el viernes a las 10 | Paracetamol; uma; 25 10:00
recuérdame el paracetamol pasado mañana a las 9 | Paracetamol; uma; 25 09:00`,
  fr: `rappelle-moi le paracétamol toutes les 6 heures | Paracétamol; cada; 6
rappelle-moi de donner l'ibuprofène toutes les huit heures pendant 5 jours | Ibuprofène; cada; 8; 5
rappelle-moi de donner l'antibiotique à 8 heures et à 20 heures pendant cinq jours | Antibiotique; horas; 08:00,20:00; 5
rappelle-moi dans deux heures de donner le paracétamol | Paracétamol; uma; 23 17:20
mets un rappel pour la vitamine D tous les jours à neuf heures | Vitamine D; horas; 09:00
rappelle-moi le paracétamol demain à huit heures et demie | Paracétamol; uma; 24 08:30
paracétamol toutes les six heures | Paracétamol; cada; 6
rappelle-moi le paracétamol toutes les 6h | Paracétamol; cada; 6
rappelle-moi le paracétamol vendredi à 10 heures | Paracétamol; uma; 25 10:00
rappelle-moi le paracétamol après-demain à 9 heures | Paracétamol; uma; 25 09:00`
};
// Não são pedidos de um lembrete de medicamento: seguem o caminho de sempre
const NAO = {
  pt: ['dei paracetamol às 8 e às 14', 'dei 2,5 ml de paracetamol agora, é de 8 em 8 horas', 'a pediatra passou zinnat 3 ml de 12 em 12 horas, vou comprar amanhã', 'tomou o brufen às oito', 'de quantas em quantas horas é o brufen?', 'lembra-me se ele estiver quatro horas sem comer', 'desliga o lembrete da vitamina D', 'apaga o lembrete do paracetamol', 'muda a hora da vitamina D para as 10', 'abre os lembretes', 'lembra-me daqui a duas horas de mudar a fralda', 'lembra-me de dar o biberão às 18', 'a que horas é o próximo paracetamol?', 'mama de 3 em 3 horas', 'quando é que dei o paracetamol?', 'posso dar paracetamol de 4 em 4 horas?', 'lembra-me de dar banho às 19', 'lembra-me de comprar ben-u-ron na farmácia', 'lembra-me de ligar ao médico por causa do brufen às 18', 'não me lembres do paracetamol', 'lembrete de refeição três horas', 'acrescenta um medicamento aos lembretes', 'o Klacid é de doze em doze horas, a receita diz quatro mililitros', 'tomou paracetamol de 6 em 6 horas durante 3 dias', 'não acorda, dá para me lembrares do paracetamol de 6 em 6 horas'],
  en: ['gave paracetamol at 8 and at 2', 'how often can I give paracetamol, every 4 hours?', 'remind me to change the nappy in two hours', 'can you alternate Dymadon and Nurofen every 3 hours??', 'turn off the vitamin D reminder', 'remind me to buy paracetamol tomorrow', 'feeding reminder every three hours'],
  es: ['le di paracetamol a las 8 y a las 14', 'el pediatra le ha mandado augmentine 4 ml cada 8 horas, empezamos esta noche', 'recuérdame cambiar el pañal en dos horas', 'recuérdame comprar paracetamol', 'cada cuánto es el paracetamol?'],
  fr: ["j'ai donné du paracétamol à 8 heures", "rappelle-moi de changer la couche dans deux heures", "rappelle-moi d'acheter du paracétamol", 'on donne du Doliprane toutes les combien ?']
};
(async () => {
  const { chromium } = require('playwright'), s = await S.site(S.APP), b = await chromium.launch(), only = (process.argv[2] || '').split(',').filter(Boolean), quer = k => !only.length || only.includes(k);
  const abre = async lang => { const p = await L.phone(b, s.url, { at: '2026-12-23T15:20:00', lang, w: 393, h: 800, set: { meds: [], dob: '2026-10-23' } }); await L.seed(p, []); return p; };
  const le = (p, t) => p.evaluate(t => { const r = remSaid(t, Date.now()); if (!r) return null; const d = r.d, x = t => { const D = new Date(t); return D.getDate() + ' ' + hm(t); }; return [d.name || '', d.type || '', d.type === 'horas' ? d.hs.filter(Boolean).join() : d.type === 'cada' ? d.ev / 60 + (d.h1 ? ' ' + d.h1 : '') : d.type === 'uma' && d.dt ? x(new Date(d.dt).getTime()) : '', d.nd || '', d.dose || '', r.rest || ''].join('; ').replace(/[; ]+$/, ''); }, t);
  for (const lang of Object.keys(SIM)) if (quer(lang)) {
    const p = await abre(lang); for (const l of SIM[lang].split('\n')) { const [f, q] = l.split(' | '), v = await le(p, f), w = q.split(';').map(x => x.trim()).join('; ').replace(/[; ]+$/, ''); ok(`${lang}: «${f}»`, v === w, { quer: w, leu: v }); }
    for (const f of NAO[lang] || []) { const v = await le(p, f); ok(`${lang}, não é um pedido: «${f}»`, v === null, v); }
    ok(lang + ': sem erros', !p.errs.length, p.errs); await p.context().close();
  }
  if (quer('folha')) for (const [lang, f, nome] of [['pt', 'lembra-me do paracetamol de 6 em 6 horas', 'Paracetamol'], ['en', 'remind me to give paracetamol every 6 hours', 'Paracetamol'], ['es', 'recuérdame el paracetamol cada 6 horas', 'Paracetamol'], ['fr', 'rappelle-moi le paracétamol toutes les 6 heures', 'Paracétamol'], ['pt-BR', 'me lembra do paracetamol de 6 em 6 horas', 'Paracetamol']]) for (const voz of [false, true]) {
    const p = await abre(lang), n0 = () => p.evaluate(() => [...recs.values()].filter(r => !r.x && r.k !== 'settings').map(r => r.k).join()), v = `${lang}, ${voz ? 'a falar' : 'a escrever'}`, a0 = await n0(); await p.evaluate(([f, v]) => { v ? lgTalk(f, true) : lgSubmit(f, false); }, [f, voz]); await p.waitForTimeout(400);
    ok(`${v}: abre a folha preenchida, por confirmar`, await p.evaluate(n => document.body.classList.contains('open') && !!document.querySelector('#sheet [data-a="remsave"]') && document.querySelector('#sheet [name="name"]').value === n && document.querySelector('#sheet [name="ev"]').value === '6' && document.querySelector('#sheet').innerText.includes('«'), nome)); ok(`${v}: não gravou nada`, await n0() === a0, await n0());
    if (voz) { await p.evaluate(() => vaHearSheet(({ en: 'yes', es: 'sí', fr: 'oui' })[LANG] || 'sim')); await p.waitForTimeout(300); ok(`${v}: «sim» sem a primeira hora diz o que falta`, await p.evaluate(() => !!document.querySelector('#err')) && await n0() === a0); }
    await p.locator('#sheet [name="h1"]').fill('18:00'); if (voz) await p.evaluate(() => vaHearSheet(({ en: 'yes', es: 'sí', fr: 'oui' })[LANG] || 'sim')); else await p.locator('#sheet [data-a="remsave"]').click(); await p.waitForTimeout(400); ok(`${v}: confirmado, fica o lembrete e nenhuma toma`, (await n0()) === (a0 ? a0 + ',rem' : 'rem'), await n0()); ok(`${v}: sem erros`, !p.errs.length, p.errs); await p.context().close();
  }
  if (quer('resto')) { const p = await abre('pt'); await p.evaluate(() => lgTalk('mamou 10 minutos do peito esquerdo e lembra-me do paracetamol de 8 em 8 horas', true)); await p.waitForTimeout(400); ok('com um registo na mesma frase: primeiro o lembrete', await p.evaluate(() => !!document.querySelector('#sheet [data-a="remsave"]'))); await p.locator('#sheet [data-a="close"]').first().click(); await p.waitForTimeout(300); const t = await p.evaluate(() => (document.querySelector('#lgin') || {}).value + ' ' + document.querySelector('#sheet').innerText); ok('e o resto não se perde', /mamou|Peito/i.test(t), t.slice(0, 200)); ok('sem nada gravado', await p.evaluate(() => list('feed').length + list('med').length === 0)); await p.context().close(); }
  await b.close(); s.srv.close(); console.log(`Lembretes, a voz: ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + String(e.message).split('\n').slice(0, 4).join(' | ')); process.exit(1); });
