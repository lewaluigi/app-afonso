'use strict';
/* T-108-07 (primeiros dados, depois das boas-vindas) e T-108-30 e 31 (menos toques; corrigir a hora em dois toques), num telemóvel.
   Uso: node tests/assistente/t108-menos.test.js [cena,cena]   (APP=<pasta> corre contra outra versão). Só dados inventados. */
const L = require('./desenho/lib.js'), { seed, MIN, HOUR } = L, DAY = 864e5, phone = async (...a) => { const p = await L.phone(...a); p.setDefaultTimeout(4000); return p; };
let n = 0, bad = 0; const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (c || d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 700))); };
const toca = async (p, q) => { await p.clock.runFor(900); await p.click(q); await p.clock.runFor(500); }, folha = p => p.evaluate(() => document.body.classList.contains('open') ? document.querySelector('#sheet').innerText.replace(/\s+/g, ' ').trim() : '');
const novo = async (b, url, o = {}) => { const p = await phone(b, url, o); await p.evaluate(() => { recs.clear(); cache = {}; (0, eval)("me=''"); LS.set('me', ''); welcome(); }); await p.clock.runFor(500); return p; };
const guardado = p => p.evaluate(() => ({ bw: S().bw, bl: S().bl, tem: ['bw', 'bl'].filter(k => (recs.get('settings') || {})[k] === 0), G: list('growth').map(r => ({ kg: r.kg, cm: r.cm, hc: r.hc, dia: new Date(r.ts).toDateString(), futuro: r.ts > Date.now() })) }));
const nasce = async (p, dob = '2026-12-20') => { if (dob) { await p.fill('#sheet [data-s="dob"]', dob); await p.dispatchEvent('#sheet [data-s="dob"]', 'change'); } await toca(p, '#sheet [data-a="setme"][data-v="Pai"]'); };
const T = {
  async primeiros({ b, url }) {
    let p = await novo(b, url); await nasce(p); let t = await folha(p);
    ok('T-108-07 depois das boas-vindas pede peso, comprimento e perímetro cefálico ao nascer', /ao nascer/.test(t) && await p.locator('#sheet [name="bw"],#sheet [name="bl"],#sheet [name="hc"]').count() === 3, t);
    ok('T-108-07 os campos vêm vazios, nunca com 0', (await p.locator('#sheet input').evaluateAll(E => E.map(e => e.value))).join('') === '');
    ok('T-108-07 diz que é opcional e onde se muda depois', /opcional/i.test(t) && /Perfil do bebé/.test(t), t);
    await toca(p, '#sheet [data-a="msfno"]'); let g = await guardado(p); ok('T-108-07 «Agora não» não grava nada', !g.bw && !g.bl && !g.G.length && !g.tem.length, g);
    ok('T-108-07 e segue para as cópias de segurança, como antes', /fora da app/.test(await folha(p)), await folha(p)); await p.context().close();
    // tudo preenchido
    p = await novo(b, url); await nasce(p); await p.fill('#sheet [name="bw"]', '3,42'); await p.fill('#sheet [name="bl"]', '49,5'); await p.fill('#sheet [name="hc"]', '34,5'); await toca(p, '#sheet [data-a="msfgo"]'); g = await guardado(p);
    ok('T-108-07 os três ficam guardados onde já se guardavam', g.bw === 3.42 && g.bl === 49.5 && g.G.length === 1 && g.G[0].hc === 34.5 && g.G[0].kg === undefined && g.G[0].cm === undefined, g);
    ok('T-108-07 o perímetro fica no dia do nascimento, e não no futuro', g.G.length === 1 && g.G[0].dia === new Date(2026, 11, 20).toDateString() && !g.G[0].futuro, g); ok('T-108-07 e segue para as cópias', /fora da app/.test(await folha(p))); ok('sem erros na página', !p.errs.length, p.errs); await p.context().close();
    // só um; e nasceu hoje de manhã
    p = await novo(b, url, { at: '2026-12-23T09:00:00' }); await nasce(p, '2026-12-23'); await p.fill('#sheet [name="hc"]', '35'); await toca(p, '#sheet [data-a="msfgo"]'); g = await guardado(p); ok('T-108-07 só um preenchido: os outros ficam vazios; nascido hoje, não fica no futuro', !g.bw && !g.bl && !g.tem.length && g.G.length === 1 && g.G[0].hc === 35 && !g.G[0].futuro, g); await p.context().close();
    // nenhum preenchido e Guardar
    p = await novo(b, url); await nasce(p); await toca(p, '#sheet [data-a="msfgo"]'); g = await guardado(p); ok('T-108-07 Guardar sem nada escrito não grava nada e segue', !g.bw && !g.bl && !g.G.length && !g.tem.length && /fora da app/.test(await folha(p)), g); await p.context().close();
  },
  async estranhos({ b, url }) {
    let p = await novo(b, url); await nasce(p);
    for (const v of ['0', '-3', 'abc']) { await p.fill('#sheet [name="bw"]', v); await toca(p, '#sheet [data-a="msfgo"]'); const g = await guardado(p); ok(`T-108-07 «${v}» no peso é recusado, com a frase ao lado do campo`, !g.bw && !g.tem.length && await p.locator('#sheet #err').count() === 1 && await p.inputValue('#sheet [name="bw"]') === v, g); }
    await p.fill('#sheet [name="bw"]', '3420'); await p.fill('#sheet [name="bl"]', '50'); await p.fill('#sheet [name="hc"]', '34'); await toca(p, '#sheet [data-a="msfgo"]'); let g = await guardado(p); ok('T-108-07 3420 kg não se grava: pergunta', !g.bw && !g.bl && !g.G.length && /3,42/.test(await folha(p)), [g, await folha(p)]);
    await toca(p, '#sheet [data-a="msyes"]'); g = await guardado(p); ok('T-108-07 com o «sim», ficam o valor certo e os outros dois', g.bw === 3.42 && g.bl === 50 && g.G.length === 1 && g.G[0].hc === 34, g); await p.context().close();
    // sem data de nascimento não há dia para o perímetro
    p = await novo(b, url); await nasce(p, ''); ok('T-108-07 sem data de nascimento pede só o peso e o comprimento', await p.locator('#sheet [name="bw"]').count() === 1 && await p.locator('#sheet [name="hc"]').count() === 0); await p.fill('#sheet [name="bw"]', '3'); await toca(p, '#sheet [data-a="msfgo"]'); g = await guardado(p); ok('T-108-07 e o peso grava-se', g.bw === 3, g); await p.context().close();
    // fechar com o botão de voltar do telemóvel ou com o Escape: nada se perde, e as cópias não ficam por dizer
    p = await novo(b, url); await nasce(p); await p.keyboard.press('Escape'); await p.clock.runFor(900); ok('T-108-07 fechar a folha também leva às cópias', /fora da app/.test(await folha(p)), await folha(p)); await p.keyboard.press('Escape'); await p.clock.runFor(900); ok('T-108-07 e essa fecha-se', await folha(p) === ''); await p.context().close();
    // quem entrou numa família, ou já tem medidas, não é perguntado
    p = await novo(b, url); await p.evaluate(() => { setS({ bw: 3.1 }, true); welcome(); }); await toca(p, '#sheet [data-a="setme"][data-v="Pai"]'); ok('T-108-07 quem já tem medidas não é perguntado', !await p.locator('#sheet [name="bw"]').count()); await p.context().close();
    p = await novo(b, url); await p.evaluate(() => { syncCfg = { cloud: 1, fam: 'x', wk: 'y', enc: 'z' }; syncNow = async () => { }; }); await toca(p, '#sheet [data-a="setme"][data-v="Mãe"]'); ok('T-108-07 quem entrou com um convite não é perguntado', !await p.locator('#sheet [name="bw"]').count() && !await p.evaluate(() => document.body.classList.contains('open'))); await p.context().close();
  },
  async linguas({ b, url }) {
    for (const [lang, w, font] of [['en', 390, 100], ['es', 320, 200], ['fr', 320, 100], ['pt-BR', 320, 200], ['pt', 320, 200]]) {
      const p = await novo(b, url, { lang, w, font }); await nasce(p); const t = await folha(p), r = await p.evaluate(() => { const s = document.querySelector('#sheet'); return { sai: [...s.querySelectorAll('*')].filter(e => e.offsetParent && e.getBoundingClientRect().right > innerWidth + 1).length, rot: [...s.querySelectorAll('input')].every(e => e.closest('label')), larg: s.scrollWidth <= s.clientWidth + 1 }; });
      ok(`T-108-07 ${lang} ${w}px ${font}%: cabe e cada campo tem nome`, !r.sai && r.rot && r.larg, r); if (!lang.startsWith('pt')) ok(`T-108-07 ${lang}: tudo traduzido`, !/ao nascer|Agora não|souberes|Perfil do/.test(t), t); await p.context().close();
    }
    const p = await L.phone(b, url, { units: 'i' }); await p.evaluate(() => { recs.clear(); cache = {}; (0, eval)("me=''"); LS.set('me', ''); welcome(); }); await p.clock.runFor(500); await nasce(p); if (await p.evaluate(() => IMPERIAL)) { await p.fill('#sheet [name="bw"]', '7.5'); await p.fill('#sheet [name="bl"]', '20'); await p.fill('#sheet [name="hc"]', '13.5'); await toca(p, '#sheet [data-a="msfgo"]'); const g = await guardado(p); ok('T-108-07 em libras e polegadas grava em quilos e centímetros', Math.abs(g.bw - 3.402) < .002 && g.bl === 50.8 && g.G[0] && g.G[0].hc === 34.3, g); } else ok('unidades em libras não ligaram no ensaio', false); await p.context().close();
  },
  // 31: da lista, um toque abre o registo e outro acerta a hora; o que não se quis volta com o Anular
  // medicamentos e temperaturas: nenhum atalho da hora grava sozinho, só «Guardar» (ordem do dono, 27/12)
  async horaComGuardar({ b, url }) {
    const agora = new Date(2026, 11, 23, 15).getTime(), ts = agora - 40 * MIN;
    for (const [k, x] of [['temp', { c: 38.2 }], ['med', { name: 'Paracetamol', dose: '2,5 ml' }], ['med', { name: 'Vitamina D', mid: 'm1' }]]) for (const at of [...[0, 5, 10, 15, 30].map(v => `#sheet .tago [data-v="${v}"]`), '#sheet .tagy button']) {
      const p = await phone(b, url), m = `T-108-31 ${x.name || 'temperatura'}, ${at.includes('tagy') ? 'Ontem' : 'há ' + at.match(/\d+/)[0] + ' min'}`; await seed(p, [{ id: 'r1', k, ts, by: 'Pai', ...x }]); await p.evaluate(() => { tab = 'hist'; hsub = 'day'; render(true); }); await toca(p, '#view li[data-id="r1"]');
      const v = () => p.evaluate(() => ({ ts: recs.get('r1').ts, open: document.body.classList.contains('open'), n: recs.size })), campo = () => p.inputValue('#sheet [name="ts"]'), c0 = await campo(); await toca(p, at); let y = await v(); ok(`${m}: não grava, a folha fica aberta com a hora nova no campo`, y.open && y.ts === ts && await campo() !== c0, y);
      await p.evaluate(() => closeSheet()); await p.clock.runFor(600); y = await v(); ok(`${m}: fechar sem Guardar deixa a hora como estava`, y.ts === ts, y);
      await toca(p, '#view li[data-id="r1"]'); await toca(p, at); await toca(p, '#sheet [data-a="save"]'); y = await v(); ok(`${m}: com Guardar, a hora muda`, !y.open && y.ts !== ts, y); ok(`${m}: sem erros`, !p.errs.length, p.errs); await p.context().close();
    }
  },
  async hora({ b, url }) {
    const agora = new Date(2026, 11, 23, 15).getTime(), R = [['feed', { m: 'bottle', ml: 90, milk: 'formula' }], ['nappy', { w: true }], ['sym', { text: 'Tosse' }], ['note', { text: 'Uma nota' }], ['feed', { m: 'breast', lm: 6, rm: 4, end: 1 }]];
    for (const [k, x] of R) {
      const ts = agora - 40 * MIN, r = { id: 'r1', k, ts, by: 'Pai', ...x }; if (x.end) r.end = ts + 10 * MIN;
      const p = await phone(b, url); await seed(p, [r]); await p.evaluate(() => { tab = 'hist'; hsub = 'day'; render(true); }); await toca(p, '#view li[data-id="r1"]'); await toca(p, '#sheet .tago [data-v="5"]'); const y = await p.evaluate(() => ({ r: { ...recs.get('r1') }, open: document.body.classList.contains('open'), t: document.querySelector('#toast').innerText, now: Date.now() })), nome = x.m || k;
      ok(`T-108-31 ${nome}: dois toques desde a lista e a hora fica certa`, !y.open && Math.abs(y.now - 5 * MIN - y.r.ts) < 90e3, { ...y, ts }); const igual = Object.keys(x).filter(f => f !== 'end' && JSON.stringify(x[f]) !== JSON.stringify(y.r[f])); ok(`T-108-31 ${nome}: nada mais mudou`, !igual.length && (!x.end || y.r.end - y.r.ts === 10 * MIN), y.r);
      ok(`T-108-31 ${nome}: diz a hora nova e dá para anular`, /14:5[45]/.test(y.t) && /Anular/.test(y.t), y.t); if (/Anular/.test(y.t)) { await toca(p, '#toast [data-a="undo"]'); ok(`T-108-31 ${nome}: o Anular repõe a hora`, Math.abs(await p.evaluate(() => recs.get('r1').ts) - ts) < MIN); } ok(`T-108-31 ${nome}: sem erros`, !p.errs.length, p.errs); await p.context().close();
    }
    const p = await phone(b, url); await seed(p, [{ id: 's1', k: 'sleep', type: 'nap', ts: agora - 2 * HOUR, end: agora - 30 * MIN }, { id: 'r2', k: 'med', name: 'Paracetamol', dose: '2,5 ml', ts: agora - 40 * MIN }]); await p.evaluate(() => { tab = 'hist'; hsub = 'day'; render(true); });
    await toca(p, '#view li[data-id="s1"]'); await toca(p, '#sheet .tago [data-v="5"]'); let y = await p.evaluate(() => ({ ts: recs.get('s1').ts, err: (document.querySelector('#sheet #err') || {}).textContent, open: document.body.classList.contains('open') })); ok('T-108-31 um sono que ficava a acabar antes de começar não se grava', y.open && y.ts === agora - 2 * HOUR && /depois do início/.test(y.err || ''), y);
    await p.evaluate(() => closeSheet()); await toca(p, '#view li[data-id="r2"]'); await p.fill('#sheet [name="dose"]', '3 ml'); await toca(p, '#sheet .tago [data-v="10"]'); y = await p.evaluate(() => ({ d: recs.get('r2').dose, ts: recs.get('r2').ts, open: document.body.classList.contains('open') })); ok('T-108-31 com outra coisa mudada na folha, o atalho só acerta o campo: nada se grava sem Guardar', y.open && y.d === '2,5 ml' && y.ts === agora - 40 * MIN, y);
    await p.evaluate(() => closeSheet()); const antes = await p.evaluate(() => list('nappy').length); await p.evaluate(() => A.new({ v: 'nappy' })); await toca(p, '#sheet .tago [data-v="5"]'); ok('T-108-31 num registo novo o atalho não grava sozinho', await p.evaluate(() => list('nappy').length) === antes && await p.evaluate(() => document.body.classList.contains('open'))); await p.context().close();
  },
  // 30: o Enter do teclado e os nomes já usados
  async menos({ b, url }) {
    const p = await phone(b, url), agora = new Date(2026, 11, 23, 15).getTime(); await seed(p, [{ id: 'a1', k: 'med', name: 'Paracetamol', dose: '2,5 ml', ts: agora - DAY }, { id: 'a2', k: 'med', name: 'paracetamol', dose: '3 ml', ts: agora - 2 * DAY }, { id: 'a3', k: 'med', name: 'Lactulose', ts: agora - 3 * DAY }, { id: 'a4', k: 'med', name: 'Vitamina D', mid: 'm1', ts: agora - DAY }, { id: 'a5', k: 'med', name: 'Muito Antigo', ts: agora - 200 * DAY }, { id: 'a6', k: 'med', name: '<img src=x>', ts: agora - 4 * DAY }]);
    await p.evaluate(() => A.q({ v: 'feed' })); await p.clock.runFor(900); await p.fill('#ml-custom', '85'); await p.press('#ml-custom', 'Enter'); await p.clock.runFor(500); let r = await p.evaluate(() => list('feed').map(x => x.ml)); ok('T-108-30 biberão escrito: o Enter do teclado regista', r.join() === '85', r);
    await p.evaluate(() => { closeSheet(); A.q({ v: 'temp' }); }); await p.clock.runFor(900); await p.fill('#tv', '37,4'); await p.press('#tv', 'Enter'); await p.clock.runFor(500); r = await p.evaluate(() => list('temp').map(x => x.c)); ok('T-108-30 temperatura escrita: o Enter guarda', r.join() === '37.4', r);
    await p.evaluate(() => { closeSheet(); A.q({ v: 'temp' }); }); await p.clock.runFor(900); await p.fill('#tv', '50'); await p.press('#tv', 'Enter'); await p.clock.runFor(500); r = await p.evaluate(() => list('temp').length); ok('T-108-30 e um valor impossível continua recusado com o Enter', r === 1 && await p.locator('#sheet #err').count() === 1, r);
    await p.evaluate(() => { closeSheet(); A.new({ v: 'med' }); }); await p.clock.runFor(900); const c = await p.locator('#sheet .mednm button').allInnerTexts(); ok('T-108-30 medicamentos já dados: um botão por nome, sem repetidos nem antigos', c.join('|') === 'Paracetamol|Lactulose|<img src=x>' || c.join('|') === 'Paracetamol|Vitamina D|Lactulose|<img src=x>', c);
    if (c.length) await toca(p, '#sheet .mednm button >> nth=0'); ok('T-108-30 o botão escreve o nome e a dose continua vazia', await p.inputValue('#sheet [name="name"]') === 'Paracetamol' && await p.inputValue('#sheet [name="dose"]') === '' && await p.evaluate(() => list('med').length) === 6, await p.inputValue('#sheet [name="name"]')); ok('T-108-30 nenhuma dose antiga aparece na folha', !/2,5|3 ml/.test(await folha(p)), await folha(p)); ok('sem erros na página', !p.errs.length, p.errs);
    await p.evaluate(() => { closeSheet(); EXTRA_ACTIONS; editSheet(recs.get('a1'), false); }); await p.clock.runFor(600); ok('T-108-30 ao corrigir um medicamento já registado não há botões de nomes', await p.locator('#sheet .mednm').count() === 0); await p.context().close();
  },
  // chega um registo do outro telemóvel enquanto o dedo está no botão: o ecrã muda, e o toque conta na mesma
  async aMeio({ b, url }) {
    const p = await phone(b, url), chega = id => p.evaluate(id => { recs.set(id, { id, k: 'nappy', w: true, ts: Date.now() - 6e4, u: Date.now(), by: 'Mãe' }); cache = {}; render(true); }, id), ha = id => p.evaluate(id => !!document.querySelector(`#view [data-id="${id}"]`), id);
    const poe = async q => { const e = p.locator(q).first(); await e.scrollIntoViewIfNeeded(); const r = await e.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); };
    await p.clock.runFor(900); await poe('#view [data-a="morelog"]'); await chega('m1x'); await p.mouse.up(); await p.clock.runFor(600); ok('T-108-30 chega um registo a meio do toque: o toque conta', await folha(p) !== ''); ok('T-108-30 e o registo aparece logo a seguir', await ha('m1x'));
    await p.evaluate(() => closeSheet()); await p.clock.runFor(900); await poe('#view [data-a="morelog"]'); await chega('m2x'); await p.clock.runFor(2000); ok('T-108-30 com o dedo parado muito tempo, o ecrã não fica preso', await ha('m2x')); await p.mouse.up(); await p.clock.runFor(600);
    await p.evaluate(() => closeSheet()); await p.clock.runFor(900); await poe('#view [data-a="morelog"]'); await chega('m3x'); await p.evaluate(() => dispatchEvent(new PointerEvent('pointercancel'))); await p.clock.runFor(100); ok('T-108-30 se o dedo desliza, o registo aparece logo', await ha('m3x')); await p.mouse.up(); await chega('m4x'); ok('T-108-30 sem dedo no ecrã, desenha na hora', await ha('m4x')); ok('sem erros na página', !p.errs.length, p.errs); await p.context().close();
  },
  // a app aberta em dois separadores: o que se escolhe num (noite, noite mais escura, tamanho da letra) vê-se logo no outro
  async separadores({ b, url }) {
    const p = await phone(b, url), q = await p.context().newPage(); await q.goto(p.url()); await q.waitForFunction(() => typeof LS === 'object' && !!document.querySelector('#view').children.length);
    const ve = x => x.evaluate(() => [document.documentElement.dataset.theme, document.documentElement.dataset.size || '', document.documentElement.dataset.cor].join()), espera = async () => { for (let i = 0; i < 40 && await ve(p) !== await ve(q); i++) await new Promise(r => setTimeout(r, 50)); return [await ve(p), await ve(q)]; };
    for (const [k, v] of [['theme', 'night'], ['theme', 'day'], ['size', 'xl']]) { await p.evaluate(([k, v]) => { LS.set(k, v); applyTheme(); }, [k, v]); const r = await espera(); ok(`T-108-37 (R-5) ${k} «${v}» num separador vê-se logo no outro`, r[0] === r[1], r); }
    await p.evaluate(() => thSet('menta')); const r = await espera(); ok('T-108-37 (R-5) e a cor também', r[0] === r[1] && /menta/.test(r[0]), r); ok('sem erros na página', !p.errs.length, p.errs); await p.context().close();
  }
};
(async () => {
  const s = await L.serve(), b = await L.chromium.launch(), so = (process.argv[2] || Object.keys(T).join()).split(','); await Promise.all(so.map(async k => { try { await T[k]({ b, url: s.url }); } catch (e) { ok(`${k}: acabou`, false, e.message.split('\n')[0]); } })); await b.close(); s.close(); console.log(`${n - bad}/${n} ok`); process.exit(bad ? 1 : 0);
})();
