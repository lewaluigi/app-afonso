'use strict';
/* T-107v41 a T-107v47: as ordens ditas à app, na página a correr: o que muda no ecrã e nos dados, o Anular, a confirmação, o que só o dedo faz,
   duas ou três na mesma frase, as emendas, e as respostas a uma folha aberta, tudo sem tocar. As frases sem página estão em tests/voz/acoes/.
   Uso: node tests/assistente/t107-voz-acoes.test.js [url]   SO=<caso>,<caso>. Sem url abre um servidor seu. */
const { chromium } = require('playwright'), { servir } = require('./t107-servir.js');
let url = process.argv.slice(2).find(a => a.startsWith('http')); const SO = (process.env.SO || '').split(',').filter(Boolean);
let n = 0, bad = 0, caso = ''; const ok = (v, m, x) => { n++; if (!v) { bad++; console.log(`  ✗ T-107v ${caso}: ${m}${x !== undefined ? ' · ' + JSON.stringify(x).slice(0, 500) : ''}`); } };
const T0 = new Date(2026, 5, 10, 16, 40).getTime(), H = 36e5;
(async () => {
  const srv = url ? null : await servir(); if (srv) url = srv.url; const b = await chromium.launch();
  const abre = async (extra, R) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = (await c.route(x => new URL(x).hostname !== '127.0.0.1', r => r.abort()), await c.newPage()); /* (nada sai deste computador) */  p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.clock.install({ time: T0 }); await p.addInitScript(([x, R]) => { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); if (sessionStorage.getItem('s')) return; s('me', 'Mãe'); s('ver', 9999); s('lang', 'pt'); s('hideInstall', true); s('micExplained', true);  for (const k in x) s(k, x[k]); sessionStorage.setItem('s', 1); }, [extra || {}, R || null]);
    await p.goto(url); await p.clock.runFor(1000); if (R) { await p.evaluate(R => { const v = LS.get('viewer', false); LS.set('viewer', false); for (const r of R) put(r); LS.set('viewer', v); render(true); }, R); await p.clock.runFor(300); }
    // conta os toques verdadeiros: só os da pessoa (isTrusted) e nenhum neste ensaio
    await p.evaluate(() => { window.__dedo = 0; addEventListener('pointerdown', e => { if (e.isTrusted) window.__dedo++; }, true); window.__said = []; });
    return p;
  };
  const corre = async (p, ms = 1500) => { for (let t = 0; t < ms; t += 100) await p.clock.runFor(100); };
  // o que se diz: com a folha fechada entra pela barra; com ela aberta, pelo «Responder a falar» da folha
  const diz = async (p, t, ms) => { await p.evaluate(t => { if (document.body.classList.contains('open')) vaHearSheet(t); else lgSubmit(t, true); }, t); await corre(p, ms); };
  const ver = p => p.evaluate(() => ({ tab, hsub, sub, asub, msub, viewDay, theme: LS.get('theme'), size: LS.get('size'), cor: thNow(), simple: LS.get('simple'), hands: LS.get('handsFree'), me, aberta: document.body.classList.contains('open'), folha: document.body.classList.contains('open') ? document.querySelector('#sheet').innerText : '', aviso: document.querySelector('#toast').classList.contains('on') ? document.querySelector('#toast').textContent : '', dedo: window.__dedo }));
  const vivos = p => p.evaluate(() => [...recs.values()].filter(r => !r.x && r.ts && !['settings', 'appt', 'mile', 'q'].includes(r.k)).map(r => ({ ...r })));
  const fim = async (p, dedo = 0) => { ok(!p.errs.length, 'sem erros na página', p.errs); ok((await ver(p)).dedo === dedo, 'sem tocar no ecrã'); await p.context().close(); };
  const REG = [{ id: 'f1', k: 'feed', m: 'bottle', ml: 120, ts: T0 - 3 * H, u: T0 - 3 * H, by: 'Mãe', milk: 'formula' }, { id: 'n1', k: 'nappy', w: 1, ts: T0 - 2 * H, u: T0 - 2 * H, by: 'Pai' }];
  const CASOS = {
    async navegar() {
      const p = await abre({}, REG); await diz(p, 'abre o diário'); let v = await ver(p); ok(v.tab === 'hist', 'abre o diário', v); ok(/Anular/.test(v.aviso), 'com Anular', v.aviso);
      await diz(p, 'anula'); v = await ver(p); ok(v.tab === 'home', 'o anular volta ao ecrã onde se estava', v);
      await diz(p, 'mostra os gráficos'); v = await ver(p); ok(v.tab === 'hist' && v.hsub === 'week', 'os gráficos', v); await diz(p, 'vai para o hoje'); ok((await ver(p)).tab === 'home', 'e volta'); await diz(p, 'mostra o peso'); v = await ver(p); ok(v.tab === 'health' && v.sub === 'growth', 'o crescimento', v);
      ok((await vivos(p)).length === 2, 'nenhum registo mudou'); await fim(p);
    },
    async temas() {
      const p = await abre(); const antes = await ver(p); await diz(p, 'muda a cor para verde'); let v = await ver(p); ok(v.cor === 'menta', 'cor verde', v.cor); await diz(p, 'desfaz'); ok((await ver(p)).cor === antes.cor, 'e desfaz-se', (await ver(p)).cor);
      await diz(p, 'põe o tema de noite'); ok((await ver(p)).theme === 'night', 'tema de noite'); await diz(p, 'aumenta a letra'); ok((await ver(p)).size === 'l', 'letra maior'); await diz(p, 'liga as mãos livres'); ok((await ver(p)).hands === true, 'mãos livres ligadas'); await fim(p);
    },
    // num telemóvel lento a animação das cores arranca tarde: a escolha já está guardada e o «Anular» aparece na mesma (aqui a animação só arranca quando o ensaio deixa)
    async animacaoLenta() {
      for (const [frase, campo, valor, normal] of [['põe o tema de noite', 'theme', 'night', 'auto'], ['aumenta a letra', 'size', 'l', '']]) /* (normal: o que vale quando ainda não se escolheu nada) */ {
        const p = await abre(); await p.evaluate(() => { window.__fila = []; document.startViewTransition = f => { __fila.push(f); const x = Promise.resolve(); return { ready: x, finished: x, updateCallbackDone: x }; }; });
        await diz(p, frase); let v = await ver(p); ok(v[campo] === valor, `«${frase}» fica guardado sem esperar pela animação`, v[campo]); ok(/Anular/.test(v.aviso), `«${frase}»: com Anular`, v.aviso);
        await p.evaluate(() => { for (const f of __fila.splice(0)) f(); }); await diz(p, 'desfaz'); await p.evaluate(() => { for (const f of __fila.splice(0)) f(); }); ok((await ver(p))[campo] === normal, `«${frase}» desfaz-se`, (await ver(p))[campo]); await fim(p);
      }
    },
    async juntas() {
      const p = await abre(); await diz(p, 'abre o diário, põe o tema de noite e aumenta a letra', 3000); let v = await ver(p); ok(v.tab === 'hist' && v.theme === 'night' && v.size === 'l', 'três na mesma frase', v);
      await diz(p, 'muda a cor para rosa, não, para azul', 2000); v = await ver(p); ok(v.cor === 'ceu', 'a emenda: só o azul', v.cor);
      await diz(p, 'vai para o hoje e mudei a fralda com xixi agora', 3000); v = await ver(p); ok(v.tab === 'home' && v.aberta && /xixi/i.test(v.folha), 'a ordem e o registo, com a sua confirmação', v.folha.slice(0, 200)); ok(!(await vivos(p)).length, 'nada gravado sem confirmar'); await diz(p, 'guardar'); ok((await vivos(p)).filter(r => r.k === 'nappy').length === 1, 'diz-se «guardar» e fica uma fralda', await vivos(p)); await fim(p);
    },
    async naoOrdens() {
      const p = await abre({}, REG); const a = await ver(p); for (const f of ['não abras o diário', 'está roxo', 'bom dia', 'ouve, a menina dormiu a manhã toda']) { await diz(p, f, 600); const v = await ver(p); ok(v.tab === a.tab && v.cor === a.cor && v.theme === a.theme || /ask|chart/.test(v.asub + v.tab), `«${f}» não muda nada`, v); await p.evaluate(() => { document.body.classList.remove('open'); tab = 'home'; render(true); }); } ok((await vivos(p)).length === 2, 'e não grava nada'); await fim(p);
    },
    async naoEspera() {
      // quem regista e o que aconteceu, na mesma frase: a confirmação abre no mesmo instante, nas duas entradas
      for (const f of ['lgSubmit', 'lgTalk']) { const p = await abre(); const r = await p.evaluate(f => { const t = 'sou o Pai, dei-lhe a vitamina D às nove e dez e bebeu 120 ml de fórmula às nove'; (f === 'lgTalk' ? lgTalk : lgSubmit)(t, true); return { me, aberta: document.body.classList.contains('open'), folha: document.querySelector('#sheet').innerText }; }, f); ok(r.me === 'Pai' && r.aberta && r.folha.length > 20, f + ': nada espera', r); await fim(p); }
      // o que ficou à espera de uma folha fechar não se perde quando se diz outra coisa
      const p = await abre(); await diz(p, 'abre o cartão de emergência e bebeu 90 ml de fórmula às oito'); ok((await ver(p)).aberta, 'a folha pedida está aberta'); await p.evaluate(() => lgSubmit('abre o diário', true)); await corre(p); const v = await p.evaluate(() => ({ cx: document.querySelector('#lgin').value, tab })); ok(/90 ml/.test(v.cx), 'o registo por fazer volta à caixa de escrever', v); await fim(p);
    },
    async respostas() {
      // o que o assistente já respondia continua a ser respondido; «abre» abre a página
      const p = await abre({}, REG); for (const t of ['resumo da semana', 'mostra o resumo da semana', 'mostra as consultas', 'mostra o leite congelado']) { await p.evaluate(() => { document.body.classList.remove('open'); tab = 'home'; render(true); }); await p.evaluate(t => lgSubmit(t), t); await corre(p); ok(await p.evaluate(() => !!document.querySelector('#askout .askans')), 'responde: ' + t, await ver(p)); }
      await p.evaluate(() => document.body.classList.remove('open')); await diz(p, 'abre as consultas'); const v = await ver(p); ok(v.tab === 'health' && v.sub === 'appts', 'abre a página', v); await fim(p);
    },
    async umaPalavra() {
      const p = await abre(); await diz(p, 'definições'); let v = await ver(p); ok(v.tab === 'home' && /Ouvi: «definições»/.test(v.folha), 'uma palavra solta ouvida pergunta primeiro', v); await diz(p, 'sim'); ok((await ver(p)).tab === 'more', '«sim» e faz-se', await ver(p)); await p.evaluate(() => { tab = 'home'; render(true); lgSubmit('definições'); }); await corre(p); ok((await ver(p)).tab === 'more', 'escrita, faz-se logo'); await fim(p);
    },
    async apagar() {
      const p = await abre({}, REG); await diz(p, 'apaga a última fralda'); let v = await ver(p); ok(v.aberta, 'pergunta antes de apagar', v); ok((await vivos(p)).length === 2, 'e ainda nada foi apagado'); await diz(p, 'não'); ok((await vivos(p)).length === 2, '«não»: fica');
      await p.evaluate(() => document.body.classList.remove('open')); await diz(p, 'apaga a última fralda'); await diz(p, 'sim'); ok(/Apagar/.test((await ver(p)).folha), '«sim» abre esse registo', (await ver(p)).folha.slice(0, 200)); await diz(p, 'apagar'); ok((await vivos(p)).length === 2, '«apagar» ainda pergunta'); await diz(p, 'sim'); const L = await vivos(p); ok(L.length === 1 && L[0].id === 'f1', '«sim»: só a fralda sai', L); await diz(p, 'anula'); ok((await vivos(p)).length === 2, 'e o anular trá-la de volta', await vivos(p)); await fim(p);
    },
    async confirma() {
      const p = await abre(); await diz(p, 'a data de nascimento'); await p.evaluate(() => document.body.classList.remove('open')); const antes = await p.evaluate(() => S().dob || null); await diz(p, 'o bebé nasceu a 3 de maio', 2500); let v = await ver(p); ok(v.aberta && /Sim, faz/.test(v.folha) && /2026-05-03|3 de maio/.test(v.folha), 'um valor dos dados do bebé pergunta primeiro', v.folha); ok(await p.evaluate(() => S().dob || null) === antes, 'e nada mudou'); await diz(p, 'não'); ok(await p.evaluate(() => S().dob || null) === antes && /Não mudei nada/.test((await ver(p)).aviso), '«não» diz-se e fica', (await ver(p)).aviso);
      await diz(p, 'o bebé nasceu a 3 de maio', 2500); await diz(p, 'sim', 3000); ok(await p.evaluate(() => S().dob) === '2026-05-03', '«sim» muda', await p.evaluate(() => S().dob)); await fim(p);
    },
    async dedo() {
      const p = await abre({}, REG); await diz(p, 'faz um PDF para o pediatra', 3000); const v = await ver(p); ok(/só se faz com o dedo|PDF/.test(v.aviso + v.folha) && v.hsub === 'week' || v.aberta, 'abre no sítio e explica', v); ok(await p.evaluate(() => [...document.querySelectorAll('[data-a="pdf"]')].some(e => e.checkVisibility())), 'com o botão à vista'); await fim(p);
    },
    async soVer() {
      const p = await abre({ viewer: true }, REG); await diz(p, 'apaga a última fralda'); ok((await vivos(p)).length === 2, 'no modo Só ver nada se apaga'); await p.evaluate(() => document.body.classList.remove('open')); await diz(p, 'agora é o Pai a registar'); ok((await ver(p)).me === 'Mãe', 'nem muda quem regista'); await p.evaluate(() => document.body.classList.remove('open')); const antes = await p.evaluate(() => JSON.stringify(S())); await diz(p, 'avisa quando passarem cinco horas sem comer'); ok(/Só ver/.test(await p.evaluate(() => document.querySelector('#toast').textContent)), 'e diz porquê'); await diz(p, 'sim'); ok(await p.evaluate(() => JSON.stringify(S())) === antes, 'nem um valor das definições'); await p.evaluate(() => document.body.classList.remove('open')); await diz(p, 'abre o diário'); ok((await ver(p)).tab === 'hist', 'mas ver pode-se', await ver(p)); await fim(p);
    },
    async medicamento() {
      const p = await abre(); await p.evaluate(() => setS({ meds: [{ id: 'm1', name: 'Vitamina D', dose: '1 gota', on: true }] })); await diz(p, 'dei a vitamina D', 2500); let v = await ver(p); ok(v.aberta && !(await vivos(p)).length, 'abre a confirmação dos medicamentos e nada grava', v.folha.slice(0, 200));
      await p.evaluate(() => { document.body.classList.remove('open'); lgDraft = []; }); await diz(p, 'abre o diário e dei 5 ml de paracetamol', 3000); v = await ver(p); ok(v.aberta, 'com uma ordem na mesma frase, a dose continua a pedir confirmação', v); ok(!(await vivos(p)).length, 'e nada foi gravado'); ok(/dose por confirmar/.test(v.folha), 'a dose não vem preenchida', v.folha.slice(0, 400));
      await diz(p, 'guardar'); v = await ver(p); ok(!(await vivos(p)).length, 'dizer só «guardar» sem escolher a dose não grava', await vivos(p)); ok(/Ouvi: 5/.test(v.folha) && /Outra dose/.test(v.folha), 'a dose ouvida é um botão ao lado de «Outra dose»', v.folha.slice(0, 400)); ok(!await p.evaluate(() => !!document.querySelector('#sheet [data-a="mdheard"][aria-pressed="true"]')), 'que ninguém carregou');
      await diz(p, 'guardar'); await diz(p, 'sim'); ok(!(await vivos(p)).length, 'nem «guardar» outra vez nem «sim» escolhem a dose', await vivos(p)); await diz(p, 'ouvi 5 ml'); await diz(p, 'guardar'); await corre(p, 1500); const L = await vivos(p); ok(L.length <= 1 && L.every(r => /5 ml/.test(r.dose)), 'dito o nome do botão, é essa a dose', [L, (await ver(p)).folha]); ok(L.length === 1, 'e fica guardada uma vez', [L, (await ver(p)).folha]); await fim(p);
    },
    async perigo() {
      const p = await abre(); await diz(p, 'abre o diário, ele bebeu lixívia'); let v = await ver(p); ok(v.aberta && /112|Ligar/.test(v.folha), 'a emergência primeiro', v.folha.slice(0, 200)); ok(v.tab === 'home', 'e a ordem não a tapa', v.tab); await p.context().close(); const q = await abre({ cor: 'menta' }); const cor = (await ver(q)).cor; await diz(q, 'não respira bem e está roxo, abre o diário'); v = await ver(q); ok(/112|urg/i.test(v.folha + await q.evaluate(() => document.body.innerText)), 'não respira: o aviso', v); ok(v.cor === cor, 'e nenhuma cor muda'); await q.context().close();
      { const r = await abre(); await diz(r, 'abre o diário, está com 39 de febre e tem 2 meses'); v = await ver(r); ok(v.tab === 'home' && v.aberta && /Febre/.test(v.folha), 'febre num bebé pequeno: a ordem não se faz', v); await r.context().close(); }
      for (const f of ['abre o diário, teve uma convulsão', 'caiu da cama, abre o diário', 'abre o diário, está azul e não acorda']) { const r = await abre(); await diz(r, f); v = await ver(r); ok(v.tab === 'home', 'com um sinal de alarme a ordem não se faz: ' + f, v.tab); ok(v.aberta && /112|SNS|urgência|médico/i.test(v.folha), 'e o aviso está à vista: ' + f, v.folha.slice(0, 250)); await r.context().close(); }
    },
    async folha() {
      const p = await abre({}, REG); await diz(p, 'agora é o Pai a registar'); let v = await ver(p); ok(v.me === 'Pai', 'muda quem regista', v); await diz(p, 'anula'); ok((await ver(p)).me === 'Mãe', 'e volta'); await diz(p, 'regista uma fralda'); v = await ver(p); ok(v.aberta, 'abre a folha da fralda', v); await diz(p, 'xixi'); ok((await vivos(p)).filter(r => r.k === 'nappy').length === 2 || /xixi/i.test((await ver(p)).folha), 'o botão carrega-se pelo nome', await ver(p)); await fim(p);
    },
    async linguas() {
      for (const [l, f, t] of [['en', 'open the diary', 'hist'], ['es', 'abre el diario', 'hist'], ['fr', 'ouvre le journal', 'hist']]) { const p = await abre({ lang: l }); await diz(p, f); const v = await ver(p); ok(v.tab === t, `${l}: ${f}`, v); ok(!/Anular|Diário/.test(v.aviso), `${l}: o aviso está traduzido`, v.aviso); await fim(p); }
    }
  };
  for (const k of Object.keys(CASOS)) { if (SO.length && !SO.includes(k)) continue; caso = k; try { await CASOS[k](); } catch (e) { bad++; n++; console.log(`  ✗ T-107v ${k}: ${e.message.split('\n')[0]}`, e.stack.split('\n').find(l => /t107-voz/.test(l)) || ''); } }
  await b.close(); console.log(`Ações pela voz (T-107v): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})();
