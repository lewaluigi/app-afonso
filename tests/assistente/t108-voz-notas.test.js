'use strict';
/* T-108v20 a T-108v25: as notas do verificador da 107 (107-verificacao-independente-7.md) resolvidas na 108, na página a correr.
   Uso: node tests/assistente/t108-voz-notas.test.js [url]   SO=<caso>,<caso>   PARA=<pasta da app> */
const { chromium } = require('playwright'), { servir } = require('./t107-servir.js');
let url = process.argv.slice(2).find(a => a.startsWith('http')); const SO = (process.env.SO || '').split(',').filter(Boolean);
let n = 0, bad = 0, caso = ''; const ok = (v, m, x) => { n++; if (!v) { bad++; console.log(`  ✗ T-108v ${caso}: ${m}${x !== undefined ? ' · ' + JSON.stringify(x).slice(0, 420) : ''}`); } };
const T0 = +new Date('2026-06-10T16:40:00');
(async () => {
  const srv = url ? null : await servir(); if (srv) url = srv.url; const b = await chromium.launch();
  const abre = async (lang, oz) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }); await c.route(x => new URL(x).hostname !== '127.0.0.1', r => r.abort()); const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.clock.install({ time: T0 });
    await p.addInitScript(([l, oz]) => { if (sessionStorage.getItem('s')) return; const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); s('me', 'Mãe'); s('ver', 9999); s('lang', l); s('units', oz ? 'i' : 'm'); s('hideInstall', true); s('micExplained', true); sessionStorage.setItem('s', 1); }, [lang, !!oz]);
    await p.goto(url); await p.clock.runFor(800); await p.evaluate(() => { setS({ name: 'Bebé', dob: '2026-03-01', meds: [{ id: 'm1', name: 'Vitamina D', dose: '', on: true }] }, true); render(true); window.fala = []; const f = lgSay; lgSay = t => { window.fala.push(t); return f(t); }; }); return p;
  };
  const novo = (p, k) => p.evaluate(k => { LS.set('handsFree', false); document.body.classList.remove('open'); mdCur = null; lgDraft = []; lgCtx = null; lgW = null; VQ = null; vaBusy = null; VT = null; qtDue(); qtMem = null; LS.set('qtMed', null); for (const r of [...recs.values()]) if (r.ts) recs.delete(r.id); cache = {}; if (k) tmStart(k, { at: Date.now() - 6e5 }); document.querySelector('#toast').classList.remove('on'); }, k || null);
  const diz = async (p, ...T) => { for (const t of T) { await p.evaluate(t => { if (document.body.classList.contains('open')) vaHearSheet(t); else lgSubmit(t, true); }, t); await p.clock.runFor(900); } return ve(p); };
  const toca = async (p, a) => { await p.evaluate(a => { const e = document.querySelector(`#sheet [data-a="${a}"]`); if (e) e.click(); }, a); await p.clock.runFor(600); return ve(p); };
  const ve = p => p.evaluate(() => ({ ml: lgDraft.filter(r => r.ml != null).map(r => r.ml), rasc: lgDraft.map(r => [r.k, r.m, r.name, r.ml].filter(Boolean).join(' ')), doses: lgDraft.filter(r => r.k === 'med').map(r => r.dose || ''), conf: lgDraft.filter(r => r.k === 'med' && mdOk(r)).length, ouvi: [...document.querySelectorAll('body.open #sheet [data-a="mdheard"]')].map(e => e.dataset.v), campo: (document.querySelector('body.open #sheet #mddose') || {}).value, folha: document.body.classList.contains('open') ? document.querySelector('#sheet').innerText.replace(/\s+/g, ' ') : '', q: VT ? VT.qs.map(q => q.f).join() : '', g: [...recs.values()].filter(r => !r.x && r.ts).map(r => [r.k, r.m, r.ml, r.end && 'fim'].filter(Boolean).join(' ')), conta: tmList().map(v => v.kind).join(), fala: window.fala }));
  const casos = {
    // nota 1: uma metade ou uma casa decimal ditas não se perdem, em ml e com a app em onças. A dose fica sempre por escolher
    async metades() {
      const F = { en: { m: 'I gave paracetamol', b: 'I gave paracetamol, bottle of formula', q: [['one and a half ml', 1.5], ['one ml and a half', 1.5], ['two and a half ml', 2.5], ['one point five ml', 1.5], ['two point five ml', 2.5], ['zero point five ml', 0.5]] }, pt: { m: 'dei paracetamol', b: 'dei paracetamol, biberão de fórmula', q: [['um ml e meio', 1.5], ['um vírgula cinco ml', 1.5], ['dois vírgula cinco ml', 2.5], ['dois ml e meio', 2.5], ['zero vírgula cinco ml', 0.5]] }, 'pt-BR': { m: 'dei paracetamol', b: 'dei paracetamol, mamadeira de fórmula', q: [['um ml e meio', 1.5], ['um ponto cinco ml', 1.5]] }, es: { m: 'le di paracetamol', b: 'le di paracetamol, biberón de fórmula', q: [['un ml y medio', 1.5], ['uno coma cinco ml', 1.5], ['dos ml y medio', 2.5]] }, fr: { m: "j'ai donné du paracetamol", b: "j'ai donné du paracetamol, biberon de lait infantile", q: [['un ml et demi', 1.5], ['un virgule cinq ml', 1.5], ['deux ml et demi', 2.5]] } };
      for (const l of Object.keys(F)) for (const oz of [false, true]) { const p = await abre(l, oz), un = oz ? 'onças' : 'ml';
        for (const [t, v] of F[l].q) { const d = String(v).replace('.', l === 'en' ? '.' : ',') + ' ml';
          await novo(p); let r = await diz(p, F[l].m, t); r = await toca(p, 'mdyes'); ok(r.ouvi.join() === d && !r.conf && !r.campo, `${l} ${un} «${F[l].m}», «${t}»: oferece ${d} e não preenche`, r);
          await novo(p); r = await diz(p, F[l].b, t); ok(r.ml.join() === String(v), `${l} ${un} «${F[l].b}», «${t}»: são ${v} ml`, r); }
        ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
      { const p = await abre('en'); for (const [t, v] of [['four and a half ounces', 133.1], ['ninety', 90], ['ninety ml', 90]]) { await novo(p); const r = await diz(p, 'bottle of formula', t); ok(Math.abs((r.ml[0] || 0) - v) < 0.2, `en ml «${t}» são ${v} ml`, r); } await p.context().close(); }
      const p = await abre('en', true); for (const [t, v] of [['four and a half', 133.1], ['four ounces and a half', 133.1], ['one point five ounces', 44.4], ['four', 118.3]]) { await novo(p); const r = await diz(p, 'bottle of formula', t); ok(Math.abs((r.ml[0] || 0) - v) < 0.2, `en onças «${t}» são ${v} ml`, r); } await p.context().close();
    },
    // nota 7: em mãos livres, a pergunta «Leite ou medicamento?» ouve a resposta. Só o nome responde; «sim» não, e a dose escolhe-se no ecrã
    async maos() {
      const F = { pt: ['dei paracetamol', 'cinco ml', 'leite', 'é o paracetamol', 'não gravar'], 'pt-BR': ['dei paracetamol', 'cinco ml', 'é o leite', 'paracetamol', 'nenhum'], en: ['I gave paracetamol', 'five ml', 'milk', 'the paracetamol', 'neither'], es: ['le di paracetamol', 'cinco ml', 'la leche', 'paracetamol', 'ninguno'], fr: ["j'ai donné du paracetamol", 'cinq ml', 'du lait', 'le paracetamol', 'aucun'] };
      for (const l of Object.keys(F)) { const p = await abre(l), [m, q, leite, med, nada] = F[l];
        await p.evaluate(() => { lgSay = t => { window.fala.push(t); return Promise.resolve(); }; window.mic = null; window.nmic = 0; micStart = o => { window.nmic++; window.mic = o; return null; }; });
        const ouve = async t => { const ha = await p.evaluate(t => { const o = window.mic; window.mic = null; if (o) o.onEnd(t); return !!o; }, t); await p.clock.runFor(900); return ha; };
        const abrir = async () => { await novo(p); await p.evaluate(() => { LS.set('handsFree', true); window.mic = null; window.nmic = 0; window.fala = []; }); await diz(p, m); await ouve(q); return ve(p); };
        let r = await abrir(); ok(/5 ml/.test(r.fala.join('|')) && await p.evaluate(() => !!window.mic), `${l}: a pergunta é lida e fica a ouvir`, r);
        ok(await ouve(leite), `${l}: ouviu «${leite}»`); r = await ve(p); ok(r.ml.join() === '5' && !r.g.some(x => /^med/.test(x)) && await p.evaluate(() => !(mdCur && mdCur.bottle != null)), `${l} «${leite}»: é o leite, e o medicamento continua por confirmar`, r);
        r = await abrir(); await ouve(med); r = await ve(p); ok(!r.ml.length && !r.g.length && r.ouvi.join() === '5 ml' && !r.campo && !r.conf, `${l} «${med}»: abre o medicamento com a dose por escolher`, r); ok(await p.evaluate(() => !window.mic), `${l}: a dose não se escolhe a falar`);
        r = await abrir(); await ouve(nada); r = await ve(p); ok(!r.ml.length && !r.g.length, `${l} «${nada}»: a quantidade não fica`, r);
        r = await abrir(); const sim = { en: 'yes', es: 'sí', fr: 'oui' }[l] || 'sim'; for (let i = 0; i < 8 && await ouve(sim); i++); r = await ve(p); ok(!r.g.length && r.ml.join() === '5' && await p.evaluate(() => !!mdCur && mdCur.bottle != null && window.nmic <= 6), `${l} «${sim}»: não responde, nada se grava e não fica a perguntar sem fim`, r);
        r = await abrir(); await toca(p, 'mdno'); const antes = await p.evaluate(() => [...recs.values()].length); await p.evaluate(() => { }); r = await ve(p); ok(r.ml.join() === '5', `${l}: tocar em «Foi leite» continua a valer`, r); void antes;
        ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
      // a resposta que chega depois de a pergunta ter sido fechada não faz nada
      const p = await abre('pt'); await p.evaluate(() => { lgSay = () => Promise.resolve(); window.mic = null; micStart = o => { window.mic = o; return null; }; }); await novo(p); await p.evaluate(() => LS.set('handsFree', true)); await diz(p, 'dei paracetamol'); await p.evaluate(() => { const o = window.mic; window.mic = null; o.onEnd('cinco ml'); }); await p.clock.runFor(900);
      const o = await p.evaluateHandle(() => window.mic); await toca(p, 'mdskip'); await p.evaluate(o => o && o.onEnd('leite'), o); await p.clock.runFor(900); const r = await ve(p); ok(!r.ml.length && !r.g.length, 'a resposta atrasada não traz a quantidade de volta', r); await p.context().close();
    },
    // nota 4: tirar a fralda não é tirar leite. «saqué leche», «j'ai tiré 40 ml» e o peito continuam a ser
    async fralda() {
      const F = { es: { nao: ['saqué el pañal', 'le saqué el pañal', 'saqué el pañal a las 3', 'saqué la basura', 'saqué al perro'], sim: [['me saqué leche'], ['saqué la leche'], ['saqué 40 ml', 40], ['saqué leche, 40 ml', 40], ['me saqué del pecho izquierdo'], ['saqué el pecho izquierdo'], ['saqué leche y cambié el pañal']] }, fr: { nao: ["j'ai tiré la couche", "j'ai tiré la couche sale", "j'ai tiré les rideaux"], sim: [["j'ai tiré mon lait"], ["j'ai tiré le lait"], ["j'ai tiré 40 ml", 40], ["j'ai tiré du sein gauche"], ["j'ai tiré le sein gauche"]] } };
      for (const l of Object.keys(F)) { const p = await abre(l);
        for (const t of F[l].nao) { await novo(p); const r = await diz(p, t); ok(!r.rasc.some(x => /^(pump|feed)/.test(x)) && (!/pañal|couche/.test(t) || r.rasc.join() === 'nappy'), `${l} «${t}»: nenhuma extração`, r); }
        for (const [t, v] of F[l].sim) { await novo(p); const r = await diz(p, t); ok(r.rasc.some(x => x === 'pump' + (v ? ' ' + v : '')), `${l} «${t}»: é uma extração`, r); }
        ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    },
    // nota 3: um biberão recusado, ou que não houve, não é um biberão vazio. O que se bebeu a seguir fica, e quem deixou o resto bebeu
    async recusas() {
      const F = { pt: { nao: ['recusou o biberão', 'ela rejeitou o biberão', 'recusou o biberão das 8', 'hoje não teve biberão', 'sem biberão hoje', 'recusou o biberão, estava cheio de sono'], sim: ['bebeu o biberão', 'recusou o resto do biberão', 'não acabou o biberão'], mas: ['recusou o biberão, bebeu 30 ml', 30] }, 'pt-BR': { nao: ['recusou a mamadeira', 'rejeitou a mamadeira'], sim: ['recusou o resto da mamadeira'], mas: ['recusou a mamadeira, bebeu 30 ml', 30] }, en: { nao: ['no bottle today', "he hasn't had a bottle today", 'he has not had a bottle yet', 'she had no bottle', 'turned down the bottle', 'refused the bottle'], sim: ['had a bottle', 'turned down the rest of the bottle'], mas: ['turned down the bottle, took 30 ml', 30] }, es: { nao: ['rechazó el biberón', 'hoy no hubo biberón', 'sin biberón hoy', 'no ha querido el biberón'], sim: ['tomó el biberón', 'rechazó el resto del biberón'], mas: ['rechazó el biberón, tomó 30 ml', 30] }, fr: { nao: ['il a refusé le biberon', "pas de biberon aujourd'hui", "aucun biberon aujourd'hui", 'elle a repoussé le biberon'], sim: ['il a bu le biberon', 'il a refusé la fin du biberon'], mas: ['il a refusé le biberon mais il a bu 30 ml', 30] } };
      for (const l of Object.keys(F)) { const p = await abre(l);
        for (const t of F[l].nao) { await novo(p); const r = await diz(p, t); ok(!r.rasc.some(x => /^feed/.test(x)) && r.rasc.join() === 'note' && !r.g.length, `${l} «${t}»: fica em nota, sem biberão`, r); }
        for (const t of F[l].sim) { await novo(p); const r = await diz(p, t); ok(r.rasc.join() === 'feed bottle', `${l} «${t}»: houve biberão`, r); }
        // e na gravação contínua do microfone, parte a parte
        const fala = async t => { await p.evaluate(t => lgTalk(t), t); await p.clock.runFor(900); return ve(p); }; for (const t of F[l].nao) { await novo(p); const r = await fala(t); ok(!r.rasc.some(x => /^feed/.test(x)) && r.rasc[0] === 'note', `${l} gravação «${t}»: fica em nota, sem biberão`, r); }
        for (const t of F[l].sim) { await novo(p); const r = await fala(t); ok(r.rasc.join() === 'feed bottle', `${l} gravação «${t}»: houve biberão`, r); } { await novo(p); const r = await fala(F[l].mas[0]); ok(r.rasc.filter(x => /^feed/.test(x)).join() === 'feed bottle 30', `${l} gravação «${F[l].mas[0]}»: só o que bebeu`, r); }
        await novo(p); const r = await diz(p, F[l].mas[0]); ok(r.rasc.filter(x => /^feed/.test(x)).join() === 'feed bottle 30', `${l} «${F[l].mas[0]}»: só o que bebeu`, r);
        ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    },
    // nota 2: a pergunta mostra a quantidade na unidade em que foi dita, ou na da app. Nunca «0,2 oz» para 5 ml
    async unidades() {
      const F = { pt: ['dei paracetamol', 'acabou o biberão', 'três onças', 'cinco ml', 'não, foram seis ml'], 'pt-BR': ['dei paracetamol', 'acabou a mamadeira', 'três onças', 'cinco ml', 'não, foram seis ml'], en: ['I gave paracetamol', 'the bottle is finished', 'three ounces', 'five ml', 'no, six ml'], es: ['le di paracetamol', 'terminó el biberón', 'tres onzas', 'cinco ml', 'no, seis ml'], fr: ["j'ai donné du paracetamol", 'le biberon est fini', 'trois onces', 'cinq ml', 'non, six ml'] };
      const per = p => p.evaluate(() => { const m = document.querySelector('body.open #sheet .mdbig'); return m ? m.textContent : VT && VT.qs[0] && VT.qs[0].f === 'whose' ? qtText(VT.qs[0]) : ''; });
      for (const l of Object.keys(F)) for (const oz of [true, false]) { const p = await abre(l, oz), [m, fim, onca, ml, nao] = F[l], un = oz ? 'onças' : 'ml', O = oz ? /^3 oz/ : /^88[.,]7 ml/;
        if (oz) { await novo(p); await diz(p, m, onca); const r = await toca(p, 'mdyes'); ok(!r.ouvi.length && !r.campo && !r.conf && r.doses.join() === '', `${l} ${un} «${onca}» e «é o medicamento»: não oferece uma dose que ninguém disse em ml`, r); }
        for (const [t, re] of [[onca, O], [ml, /^5 ml/]]) { await novo(p); let r = await diz(p, m, t); ok(re.test(await per(p)) && r.rasc[0] === 'med Paracetamol', `${l} ${un} «${m}», «${t}»: pergunta na unidade certa e não muda o nome`, [await per(p), r.rasc]);
          await novo(p, 'bottle'); r = await diz(p, m, `${fim}, ${t}`); ok(re.test(await per(p)), `${l} ${un} «${fim}, ${t}»: pergunta na unidade certa`, [await per(p), r.q]); if (t === ml && r.q === 'whose') { await diz(p, nao); ok(/^6 ml/.test(await per(p)), `${l} ${un} «${nao}»: a pergunta passa a 6 ml`, await per(p)); } }
        ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    },
    // nota 8: com «Que leite?» aberta, uma quantidade nova aparece logo no ecrã, e o que se guarda é o que lá está ou é perguntado
    async ecra() {
      const F = { pt: ['bebeu 120 e dei 3 ml de paracetamol', 'cinco ml'], 'pt-BR': ['bebeu 120 e dei 3 ml de paracetamol', 'cinco ml'], en: ['he drank a 120 ml bottle and I gave 3 ml of paracetamol', 'five ml'], es: ['bebió 120 y le di 3 ml de paracetamol', 'cinco ml'], fr: ["il a bu 120 et j'ai donné 3 ml de paracetamol", 'cinq ml'] };
      for (const l of Object.keys(F)) { const p = await abre(l); let r = await diz(p, F[l][0]); ok(/120 ml/.test(r.folha), `${l}: a pergunta mostra 120 ml`, r); r = await diz(p, F[l][1]); const av = await p.evaluate(() => document.querySelector('#toast').textContent);
        ok(r.ml.join() === '5' && /(^|\D)5 ml/.test(r.folha) && !/120 ml/.test(r.folha) && /5 ml/.test(av), `${l} «${F[l][1]}»: o ecrã mostra 5 ml`, [r, av]);
        r = await toca(p, 'lgwsave'); r = await toca(p, 'lgsave'); r = await toca(p, 'mdnodose'); r = await toca(p, 'mdok'); ok(!r.g.some(x => /^feed/.test(x)) && await p.evaluate(() => !!mdCur && mdCur.bottle != null), `${l}: antes de gravar pergunta se os 5 ml são leite`, r); r = await toca(p, 'mdskip'); r = await toca(p, 'mdnodose'); r = await toca(p, 'mdok'); ok(r.g.some(x => /feed bottle 120/.test(x)) && !r.g.some(x => /bottle 5$/.test(x)), `${l}: «Não gravar» fica com os 120`, r);
        ok(!p.errs.length, 'sem erros', p.errs); await p.context().close(); }
    }
  };
  for (const k of Object.keys(casos)) { if (SO.length && !SO.includes(k)) continue; caso = k; try { await casos[k](); } catch (e) { ok(false, 'rebentou', e.message.slice(0, 300)); } }
  console.log(`Notas da 107 resolvidas (T-108v20 a 25): ${n - bad}/${n}`); await b.close(); if (srv && srv.close) srv.close(); process.exit(bad ? 1 : 0);
})();
