'use strict';
/* 111 · Apagar, cancelar ou mudar um lembrete, a falar ou a escrever, nas cinco línguas: nunca regista uma toma nem cria outro lembrete.
   Um só lembrete com esse nome: abre a folha dele. Nenhum ou vários: abre a lista. O que mais se disse na frase continua a ser registado.
   E um lembrete de limpar o nariz com soro é uma tarefa, não um medicamento.   Uso: node tests/assistente/t111-apagar-lembrete.test.js */
const S = require('./t107/lib.js'); let n = 0, bad = 0;
const ok = (m, c, d) => { n++; if (!c) { bad++; console.log('  ✗ ' + m + (d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 400))); } };
/* UM: só pode ser o do Brufen. LISTA: não diz qual, ou não há. MISTO: [frase, tipo do registo que fica por confirmar] */
const F = {
  pt: { UM: ['apaga o lembrete do brufen', 'cancela lá o aviso do brufen das oito que o médico já não quer', 'já não preciso do lembrete do brufen', 'podes tirar o alarme do brufen se faz favor', 'olha desliga o lembrete do brufen já acabou a caixa', 'não me lembres mais do brufen', 'pára de me avisar do brufen', 'muda o lembrete do brufen para as nove'], LISTA: ['apaga o lembrete', 'cancela os avisos todos', 'apaga o lembrete da amoxicilina', 'quero apagar um lembrete do paracetamol'], MISTO: [['apaga o lembrete do brufen e mamou dez minutos à esquerda', 'feed'], ['fez cocó agora, e cancela o lembrete do brufen', 'nappy']] },
  'pt-BR': { UM: ['apaga o lembrete do brufen', 'tira esse aviso do brufen pra mim', 'não precisa mais me lembrar do brufen', 'cancela o alarme do brufen das oito'], LISTA: ['apaga o lembrete da dipirona', 'deleta os lembretes'], MISTO: [['cancela o lembrete do brufen e fez xixi agora', 'nappy']] },
  en: { UM: ['delete the brufen reminder', 'cancel the brufen reminder at eight', 'we don\'t need the reminder for brufen any more', 'can you turn off the alarm for the brufen', 'stop reminding me about the brufen', 'get rid of that brufen reminder, the course is finished', 'don\'t remind me about the brufen again', 'change the brufen reminder to nine'], LISTA: ['delete the reminder', 'cancel all the reminders', 'remove the calpol reminder'], MISTO: [['cancel the brufen reminder and she did a poo', 'nappy'], ['cancel the brufen reminder and she had 90 ml', 'feed']] },
  es: { UM: ['borra el recordatorio del brufen', 'quita el aviso del brufen de las ocho', 'ya no necesito el recordatorio del brufen', 'cancela la alarma del brufen que ya terminamos', 'no me recuerdes más lo del brufen', 'deja de avisarme del brufen', 'cambia el recordatorio del brufen a las nueve'], LISTA: ['borra el recordatorio', 'elimina el recordatorio del apiretal'], MISTO: [['borra el recordatorio del brufen y ha hecho caca', 'nappy']] },
  fr: { UM: ['supprime le rappel du brufen', 'annule le rappel du brufen de 20 heures', "j'ai plus besoin du rappel pour le brufen", "enlève l'alarme du brufen s'il te plaît", 'arrête de me rappeler le brufen', 'ne me rappelle plus le brufen', 'change le rappel du brufen à neuf heures'], LISTA: ['supprime le rappel', 'efface le rappel du doliprane'], MISTO: [['annule le rappel du brufen et elle a fait caca', 'nappy']] }
};
/* lembretes que se criam na mesma, com a tarefa inteira */
const NARIZ = {
  pt: ['lembra-me de limpar o nariz com soro antes de dormir', 'avisa-me daqui a meia hora para lhe lavar o nariz com soro', 'às seis e meia lembra-me de aspirar o nariz com soro'], 'pt-BR': ['me lembra de lavar o nariz com soro às sete da noite', 'não me deixa esquecer de limpar o narizinho dele com soro'],
  en: ['remind me to clean her nose with saline before bed', 'remind me to rinse his nose with saline in an hour'], es: ['recuérdame limpiarle la nariz con suero a las ocho', 'avísame para lavarle la nariz con suero antes de dormir'], fr: ['rappelle-moi de lui laver le nez au sérum physiologique à 18 h', 'rappelle-moi de nettoyer son nez avec du sérum phy avant le dodo']
};
const NOSE = /nariz|nose|nez/i;
/* continuam a ser o que eram */
const OUTRAS = { pt: [['lembra-me do brufen às nove da noite', 'rem'], ['dei brufen às três', 'med']], 'pt-BR': [['me lembra do brufen às nove da noite', 'rem']], en: [['remind me about the brufen at 9 pm', 'rem'], ['gave brufen at three', 'med']], es: [['recuérdame el brufen a las nueve de la noche', 'rem'], ['le di brufen a las tres', 'med']], fr: [['rappelle-moi le brufen à 21 h', 'rem'], ["j'ai donné du brufen à 15 h", 'med']] };
(async () => {
  const { chromium } = require('playwright'), s = await S.site(S.APP), b = await chromium.launch();
  await Promise.all(Object.keys(F).map(async l => {
    const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', viewport: { width: 393, height: 800 } }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.clock.install({ time: new Date('2026-12-23T15:20:00') });
    await p.addInitScript(l => { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); s('me', 'Mãe'); s('ver', 9999); s('lang', l); s('hideInstall', true); }, l);
    await p.goto(s.url); await p.waitForFunction(() => typeof askRun === 'function' && typeof snRemind === 'function' && typeof lgTalk === 'function');
    await p.evaluate(() => { setS({ name: 'Bebé', dob: '2026-10-23', meds: [] }, true); const r = (id, name, h) => put({ id, k: 'rem', name, dose: '', type: 'horas', hs: [h], cr: Date.now() - 864e5 }); r('r1', 'Brufen', '20:00'); r('r2', 'Paracetamol', '08:00'); r('r3', 'Paracetamol', '16:00'); });
    const diz = (t, m) => p.evaluate(async ([t, m]) => { document.body.classList.remove('open'); lgDraft = []; remD = null; lgAlso = null; lgW = null; tab = 'home'; msub = ''; const n = () => ['med', 'rem', 'note', 'feed', 'nappy'].map(k => list(k).length).join(), a = n(); (m ? lgTalk : lgSubmit)(t); await new Promise(r => setTimeout(r, 30));
      return { d: remD && { was: remD.was && remD.was.id, name: remD.name, free: !!remD.free, novo: !!remD.isNew }, draft: lgDraft.map(r => r.k), also: lgAlso && { del: lgAlso.del, id: lgAlso.id }, lista: tab === 'more' && msub === 'remind', igual: a === n(), aberta: document.body.classList.contains('open') }; }, [t, m]);
    for (const m of [0, 1]) { const q = `${l} ${m ? 'conversa' : 'texto'} `;
      for (const t of F[l].UM) { const r = await diz(t, m); ok(q + `«${t}» abre a folha desse lembrete`, r.d && r.d.was === 'r1' && r.aberta && !r.draft.length && r.igual, r); }
      for (const t of F[l].LISTA) { const r = await diz(t, m); ok(q + `«${t}» abre a lista dos lembretes`, r.lista && !r.d && !r.draft.length && r.igual, r); }
      for (const [t, k] of F[l].MISTO) { const r = await diz(t, m); ok(q + `«${t}» guarda o registo e apaga o lembrete ao confirmar`, r.draft.join() === k && r.also && r.also.del && r.also.id === 'r1' && r.igual, r); }
      if (m) continue;
      for (const t of NARIZ[l]) { const r = await diz(t, m); ok(q + `«${t}» é um lembrete com a tarefa`, r.d && r.d.novo && r.d.free && NOSE.test(r.d.name) && !r.draft.length && r.igual, r); }
      for (const [t, k] of OUTRAS[l]) { const r = await diz(t, m); ok(q + `«${t}» continua como antes`, k === 'rem' ? r.d && r.d.novo && !r.draft.length : r.draft.join() === k, r); }
    }
    // confirmar grava o registo e apaga só esse lembrete; nenhuma toma
    await diz(F[l].MISTO[0][0], 0); const tx = await p.evaluate(() => document.querySelector('#sheet').innerText); ok(l + ': a folha diz qual é o lembrete', /Brufen/.test(tx), tx.slice(0, 300)); await p.evaluate(() => EXTRA_ACTIONS.lgsave()); await p.waitForTimeout(200);
    const z = await p.evaluate(() => [list('rem').map(r => r.id).sort().join(), list('med').length, list('feed').length + list('nappy').length]); ok(l + ': confirmado, sai só esse lembrete e fica o registo', z[0] === 'r2,r3' && z[1] === 0 && z[2] === 1, z);
    ok(l + ': sem erros na página', !errs.length, errs.slice(0, 3)); await c.close();
  }));
  await b.close(); console.log(`${n - bad}/${n} passaram`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
