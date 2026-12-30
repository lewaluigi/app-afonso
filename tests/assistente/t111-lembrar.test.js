'use strict';
/* 111 · Lembrete avulso com texto livre, a falar, em qualquer ordem e nas quatro línguas; e a toma com o lembrete a seguir, na mesma folha.
   «Feito», nunca «Dado»; um lembrete nunca cria uma toma; a hora é a que foi dita, minutos incluídos; sem hora, a folha abre com o texto e a hora por escolher.
   Uso: node tests/assistente/t111-lembrar.test.js */
const L = require('./desenho/lib.js'), S = require('./t107/lib.js'), { seed } = L; let n = 0, bad = 0;
const ok = (m, c, d) => { n++; if (!c) { bad++; console.log('  ✗ ' + m + (d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 500))); } };
const D = '2026-12-23T', F = {
  pt: [['lembra-me de ligar à creche às 18:40', 'Ligar à creche', D + '18:40'], ['às 18:40 lembra-me de ligar à creche', 'Ligar à creche', D + '18:40'], ['avisa-me às 19h para mudar a fralda', 'Mudar a fralda', D + '19:00'], ['daqui a 20 minutos lembra-me de tirar o leite do frigorífico', 'Tirar o leite do frigorífico', D + '15:40'], ['lembra-me amanhã às 9 de comprar fraldas', 'Comprar fraldas', '2026-12-24T09:00'], ['lembra-me de comprar fraldas', 'Comprar fraldas', '']],
  en: [['remind me to call the nursery at 6:40 pm', 'Call the nursery', D + '18:40'], ['at 6:40 pm remind me to call the nursery', 'Call the nursery', D + '18:40'], ['remind me to buy nappies', 'Buy nappies', '']],
  es: [['recuérdame llamar a la guardería a las 18:40', 'Llamar a la guardería', D + '18:40'], ['recuérdame comprar pañales', 'Comprar pañales', '']],
  fr: [["rappelle-moi d'appeler la crèche à 18h40", 'Appeler la crèche', D + '18:40'], ["rappelle-moi d'acheter des couches", 'Acheter des couches', '']]
}, TOMA = { pt: 'dei paracetamol agora, lembra-me daqui a 8 horas', en: 'I gave paracetamol now, remind me in 8 hours', es: 'le di paracetamol ahora, recuérdame en 8 horas', fr: "j'ai donné du paracétamol maintenant, rappelle-moi dans 8 heures" };
(async () => {
  const { chromium } = require('playwright'), s = await S.site(S.APP), b = await chromium.launch();
  await Promise.all(Object.keys(F).map(async l => {
    const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', viewport: { width: 393, height: 800 } }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.clock.install({ time: new Date('2026-12-23T15:20:00') });
    await p.addInitScript(l => { const s = (k, v) => localStorage.getItem('bt:' + k) == null && localStorage.setItem('bt:' + k, JSON.stringify(v)); s('me', 'Mãe'); s('ver', 9999); s('lang', l); s('hideInstall', true); }, l);
    await p.goto(s.url); await p.waitForFunction(() => typeof askRun === 'function' && typeof snRemind === 'function'); await p.evaluate(() => setS({ name: 'Bebé', dob: '2026-10-23', meds: [] }, true));
    const say = t => p.evaluate(t => { document.body.classList.remove('open'); lgDraft = []; remD = null; lgSubmit(t); return { d: remD && { name: remD.name, dt: remD.dt, free: remD.free, type: remD.type }, open: document.body.classList.contains('open'), tx: document.querySelector('#sheet').innerText.replace(/\s+/g, ' '), draft: lgDraft.map(r => [r.k, r.name, r.dose]) }; }, t), K = k => p.evaluate(k => [...recs.values()].filter(r => r.k === k && !r.x).map(r => ({ ...r })), k);
    for (const [t, name, dt] of F[l]) { const r = await say(t); ok(`${l} «${t}»: o texto e a hora certa, por confirmar`, r.open && r.d && r.d.free && r.d.name === name && (r.d.dt || '') === dt && !(await K('rem')).length && !(await K('med')).length, r); }
    // saved, it comes on Hoje, and at the hour the button says that it is done, and there is never a dose
    await say(F[l][0][0]); await p.evaluate(() => EXTRA_ACTIONS.remsave()); await p.waitForTimeout(200); ok(l + ': guardado como lembrete livre', (await K('rem')).length === 1 && (await K('rem'))[0].free === 1, await K('rem'));
    await p.clock.setFixedTime(new Date('2026-12-23T18:45:00')); await p.evaluate(() => { document.body.classList.remove('open'); tab = 'home'; render(true); }); const btn = p.locator('.hjdue button.on'), bt = await btn.innerText(); ok(l + ': à hora, «Feito» e nunca «Dado»', await p.evaluate(b => b === tr('Feito') && b !== tr('Dado'), bt), bt);
    ok(l + ': aparece uma só vez no Hoje', await p.evaluate(x => document.querySelector('#view').innerText.split(x).length === 2, F[l][0][1]), await p.evaluate(() => document.querySelector('#view').innerText.slice(0, 600)));
    ok(l + ': o aviso do telemóvel diz só o texto', await p.evaluate(x => remPlan(Date.now() - 36e5).every(i => i.title === x) && remAlerts(Date.now())[0].t === x, F[l][0][1])); await btn.click(); await p.waitForTimeout(200); ok(l + ': «Feito» acaba o lembrete e não cria nenhuma toma', !(await K('med')).length && !(await p.locator('.hjdue').count()), await K('med'));
    // a dose and the reminder of the next one, on the same sheet
    const r = await say(TOMA[l]); ok(l + ': a toma por confirmar e o lembrete na mesma folha', r.draft.length === 1 && r.draft[0][0] === 'med' && /parac/i.test(r.draft[0][1]) && !r.draft[0][2] && /0?2:45/.test(r.tx), r); ok(l + ': nada gravado antes de confirmar', !(await K('med')).length && (await K('rem')).length === 1);
    await p.evaluate(() => EXTRA_ACTIONS.lgsave()); await require('./rede-robo.js').confirmar(p); await p.waitForTimeout(300); const m = await K('med'), q = (await K('rem')).filter(x => !x.free); ok(l + ': confirmada, fica uma toma e um lembrete daqui a 8 horas', m.length === 1 && q.length === 1 && Math.abs(q[0].ini - new Date('2026-12-24T02:45:00').getTime()) < 9e4, [m, q]);
    ok(l + ': sem erros na página', !errs.length, errs.slice(0, 3)); await c.close();
  }));
  await b.close(); s.srv.close(); console.log(`Lembretes livres e a toma com lembrete (111): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('  ✗ ' + String(e.stack).slice(0, 500)); process.exit(1); });
