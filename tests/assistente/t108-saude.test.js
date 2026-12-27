'use strict';
/* 108, parte Saúde (docs/108-PEDIDO.md, D, H e I): sintomas com botões, alergias e doenças crónicas, alimentos experimentados.
   T-108s1 a s12: sintomas (números 8 a 12); T-108g1 a g5: alergias (24 a 26); T-108f1 a f3: alimentos (27 a 29); T-108v1: letra grande e temas.
   Uso: node tests/assistente/t108-saude.test.js [ensaio,ensaio]   (APP=<pasta> corre contra outra cópia; CAPTURAS=<pasta> guarda as imagens) */
const L = require('./desenho/lib.js'), { phone, pdfText, pdfLines } = L, fs = require('fs'), path = require('path');
let n = 0, bad = 0; const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (c || d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 900))); };
const plana = require('./t108/lib.js').plana, NOW = +new Date('2026-12-23T15:00:00'), h = 36e5, J = JSON.stringify, only = (process.argv[2] || '').startsWith('http') ? '' : process.argv[2] || '';
const limpa = (p, R = [], set = {}) => p.evaluate(([R, set]) => { if (document.body.classList.contains('open')) closeSheet(); recs.clear(); cache = {}; setS({ name: 'Bebé', dob: '2026-09-13', sex: 'f', meds: [{ id: 'm1', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }], ...set }, true); for (const r of R) put({ ...r }, true); lastTap = ['', 0]; tab = 'health'; sub = 'log'; render(true); }, [R, set]);
const todos = (p, k) => p.evaluate(k => [...recs.values()].filter(r => r.k === k && !r.x).sort((a, b) => a.ts - b.ts), k);
const folha = p => p.evaluate(() => document.body.classList.contains('open') ? document.querySelector('#sheet').innerText.replace(/\u2060/g, '') : '');
const vista = p => p.evaluate(() => document.querySelector('#view').innerText.replace(/\u2060/g, ''));
const chip = (p, v) => p.click(`#sheet [data-sy] [data-v="${v}"]`), novo = p => p.click('#view [data-a="new"][data-v="sym"]'), guarda = p => p.click('#sheet [data-a="save"]');
const pdf = async p => pdfLines(pdfText(Object.values(await p.evaluate(() => Array.from(buildReport()))))).map(l => l.join(' '));
const NOMES = ['Tosse', 'Nariz entupido', 'Vómito', 'Bolçar muito', 'Diarreia', 'Obstipação', 'Cólicas', 'Manchas na pele', 'Pouco apetite', 'Muito choro'];

const T = {
  async s1({ p }) {
    await limpa(p); await novo(p); const b = await p.$$eval('#sheet [data-sy] button', a => a.map(x => [x.textContent.trim(), x.getAttribute('aria-pressed'), Math.round(x.getBoundingClientRect().height)]));
    ok('T-108s1: os dez sintomas do pedido, «Outro» e «Febre», cada um um botão de 44 px', NOMES.every(x => b.some(y => y[0] === x && y[1] === 'false')) && b.some(x => x[0] === 'Outro') && b.some(x => x[0] === 'Febre') && b.length === 12 && b.every(x => x[2] >= 44), b);
    await chip(p, 'nariz'); await chip(p, 'tosse'); await chip(p, 'colicas'); await chip(p, 'colicas'); await guarda(p); const [r, ...m] = await todos(p, 'sym');
    ok('T-108s1: vários ao mesmo tempo dão um só registo, com sy, o texto por extenso e a hora, sem fim inventado', !m.length && J(r.sy) === '["tosse","nariz"]' && r.text === 'Tosse, Nariz entupido' && Math.abs(r.ts - NOW) < 6e5 && !('end' in r), [r, m]);
    ok('T-108s1: a lista mostra os nomes', /Tosse, Nariz entupido/.test(await vista(p)));
    await novo(p); await guarda(p); ok('T-108s1: sem nada escolhido não grava, e diz o que falta', (await todos(p, 'sym')).length === 1 && await p.evaluate(() => !!document.querySelector('#sheet #err')));
    await chip(p, 'vomito'); await p.fill('#sheet [name=text]', 'espirros, <b>muitos</b>'); await guarda(p); const s = (await todos(p, 'sym')).find(x => x.sy.includes('vomito'));
    ok('T-108s1: «Outro» com texto ao lado dos botões', s && J(s.sy) === '["vomito","outro"]' && s.text === 'Vómito, espirros, <b>muitos</b>', s); ok('T-108s1: o texto aparece como foi escrito, nunca como código', /<b>muitos<\/b>/.test(await vista(p)));
    await novo(p); await chip(p, 'outro'); ok('T-108s1: «Outro» leva à caixa de escrever', await p.evaluate(() => document.activeElement.name === 'text')); await p.keyboard.type('soluços'); await guarda(p); ok('T-108s1: só com palavras', (await todos(p, 'sym')).some(x => x.text === 'soluços' && J(x.sy) === '["outro"]'));
  },
  async s2({ p }) {
    await limpa(p, [{ id: 'a', k: 'sym', ts: NOW - 5 * h, sy: ['tosse'], text: 'Tosse' }, { id: 'v', k: 'sym', ts: NOW - 6 * h, text: 'escrito à mão' }]); let t = await vista(p);
    ok('T-108s2: o que ainda não passou tem «Já passou» à mão; o escrito à mão numa versão antiga não', await p.$$eval('#view [data-a=syend]', a => a.length) === 1 && /Já passou/.test(t), t.slice(0, 500));
    await p.click('#view [data-a=syend]'); let r = (await todos(p, 'sym')).find(x => x.id === 'a'); ok('T-108s2: um toque guarda a hora em que passou', Math.abs(r.end - NOW) < 6e5 && r.ts === NOW - 5 * h && J(r.sy) === '["tosse"]', r); ok('T-108s2: a lista diz que já passou', /já passou às/.test(await vista(p)));
    await p.click('#toast [data-a=undo]'); r = (await todos(p, 'sym')).find(x => x.id === 'a'); ok('T-108s2: e dá para anular', r && !('end' in r), r);
    await p.click('#view li[data-id=a]'); await p.fill('#sheet [name=ts]', '2026-12-23T09:30'); await p.fill('#sheet [name=end]', '2026-12-23T09:00'); await guarda(p); ok('T-108s2: o fim antes do início não grava', /O fim tem de ser depois do início/.test(await folha(p)));
    await p.fill('#sheet [name=end]', '2026-12-23T23:00'); await guarda(p); ok('T-108s2: nem no futuro', /A hora está no futuro/.test(await folha(p)));
    await p.fill('#sheet [name=end]', '2026-12-23T11:15'); await guarda(p); r = (await todos(p, 'sym')).find(x => x.id === 'a'); ok('T-108s2: hora de início e de fim escolhidas', new Date(r.ts).toTimeString().slice(0, 5) === '09:30' && new Date(r.end).toTimeString().slice(0, 5) === '11:15', r);
    await limpa(p, [{ id: 'a', k: 'sym', ts: NOW - 5 * h, sy: ['tosse'], text: 'Tosse' }]); await p.click('#view li[data-id=a]'); await p.click('#sheet [data-n=end]'); await guarda(p); r = (await todos(p, 'sym'))[0]; ok('T-108s2: também na folha, com um toque', Math.abs(r.end - NOW) < 6e5, r);
  },
  async s3({ p }) {
    await limpa(p); await novo(p); await chip(p, 'tosse'); await p.click('#sheet [data-a=syfever]'); ok('T-108s3: «Febre» abre a temperatura e o que estava escolhido fica guardado', await p.$('#sheet #tv') && J((await todos(p, 'sym')).map(r => r.sy)) === '[["tosse"]]', await todos(p, 'sym'));
    await p.fill('#tv', '38,2'); await p.click('#sheet [data-a=tsave]'); ok('T-108s3: e a temperatura é um registo de temperatura', (await todos(p, 'temp'))[0].c === 38.2);
    await limpa(p); await novo(p); await p.click('#sheet [data-a=syfever]'); ok('T-108s3: sem mais nada escolhido não fica nenhum sintoma', await p.$('#sheet #tv') && !(await todos(p, 'sym')).length);
    const js = fs.readFileSync(path.join(L.APP, 'saude.js'), 'utf8'); ok('T-108s3: nada classifica a febre', !/febre (?:alta|baixa|ligeira|moderada)/i.test(js));
  },
  async s4({ p }) {
    const V = { id: 'v', k: 'sym', ts: NOW - 5 * h, text: 'nariz entupido e tosse,\ndesde ontem' }; await limpa(p, [V]); const a = (await todos(p, 'sym'))[0]; await p.click('#view li[data-id=v]');
    ok('T-108s4: um sintoma antigo abre com as palavras como foram escritas e nenhum botão marcado', await p.evaluate(() => document.querySelector('#sheet [name=text]').value) === V.text && !await p.$('#sheet [data-sy] [data-v]:not([data-v=outro])[aria-pressed=true]'));
    await guarda(p); ok('T-108s4: abrir e guardar não lhe muda nada', J((await todos(p, 'sym'))[0]) === J(a), (await todos(p, 'sym'))[0]);
    await p.click('#view li[data-id=v]'); await p.fill('#sheet [name=ts]', '2026-12-23T08:00'); await guarda(p); let r = (await todos(p, 'sym'))[0]; ok('T-108s4: mudar só a hora não mexe no texto', r.text === V.text && !r.sy, r);
    await p.click('#view li[data-id=v]'); await p.fill('#sheet [name=text]', 'só tosse'); await guarda(p); r = (await todos(p, 'sym'))[0]; ok('T-108s4: corrigir as palavras não lhe junta botões', r.text === 'só tosse' && !('sy' in r), r); await limpa(p, [V]);
    await p.click('#view li[data-id=v]'); await chip(p, 'colicas'); await guarda(p); r = (await todos(p, 'sym'))[0]; ok('T-108s4: juntar um botão guarda as palavras antigas ao lado', r.text === 'Cólicas, ' + V.text && J(r.sy) === '["colicas","outro"]', r);
  },
  async s5({ p }) {
    // uma versão antiga mudou o texto e não o sy
    await limpa(p, [{ id: 'a', k: 'sym', ts: NOW - 2 * h, sy: ['tosse', 'nariz'], text: 'Tosse com expetoração' }]); ok('T-108s5: se o texto já não corresponder, vale o texto', /Tosse com expetoração/.test(await vista(p)) && !/Nariz/.test(await vista(p)));
    await p.click('#view li[data-id=a]'); ok('T-108s5: e na folha também', await p.evaluate(() => document.querySelector('#sheet [name=text]').value) === 'Tosse com expetoração' && !await p.$('#sheet [data-v=nariz][aria-pressed=true]')); await guarda(p); ok('T-108s5: guardar sem mexer não muda nada', (await todos(p, 'sym'))[0].text === 'Tosse com expetoração');
    // escrito noutro telemóvel, noutra língua
    await limpa(p, [{ id: 'a', k: 'sym', ts: NOW - 2 * h, sy: ['tosse', 'nariz'], text: await p.evaluate(() => I18N.fr.Tosse + ', ' + I18N.fr['Nariz entupido']) }]); const a = (await todos(p, 'sym'))[0]; ok('T-108s5: escrito em francês, lê-se em português', a.text !== 'Tosse, Nariz entupido' && /Tosse, Nariz entupido/.test(await vista(p)), a);
    await p.click('#view li[data-id=a]'); ok('T-108s5: com os botões marcados', (await p.$$('#sheet [data-sy] [aria-pressed=true]')).length === 2); await guarda(p); ok('T-108s5: e guardar sem mexer não o reescreve', J((await todos(p, 'sym'))[0]) === J(a));
  },
  async s6({ p }) {
    const r = await p.evaluate(() => { const c = x => { const r = clean({ id: 'a', k: 'sym', ts: 1e12, u: 1, text: 't', ...x }); return r && r.sy; }, nada = [c({ sy: 'tosse' }), c({ sy: 5 }), c({ sy: null }), c({ sy: {} }), c({ sy: [] }), c({ sy: ['zzz', 3, null, {}] })];
      return { nada, mistura: c({ sy: ['tosse', 'zzz', 'tosse', ['nariz'], 'nariz'] }), outroTipo: 'sy' in clean({ id: 'a', k: 'note', ts: 1e12, u: 1, sy: ['tosse'] }), semTexto: describe(clean({ id: 'a', k: 'sym', ts: 1e12, u: 1, sy: ['tosse'] })) }; });
    ok('T-108s6: clean() apaga um sy estranho e guarda o que é válido, uma vez cada', r.nada.every(x => x == null) && J(r.mistura) === '["tosse","nariz"]' && !r.outroTipo && /Tosse/.test(r.semTexto[1]), r);
  },
  async s7({ p }) {
    const vai = async (t, pais = 'PT') => { await limpa(p); await p.evaluate(c => LS.set('country', c), pais); await novo(p); await p.fill('#sheet [name=text]', t); await guarda(p); const o = await p.evaluate(() => ({ aviso: !!document.querySelector('#sheet .alert.red') && document.body.classList.contains('open'), tel: [...document.querySelectorAll('#sheet .alert.red a[href^="tel:"]')].map(a => a.getAttribute('href')), txt: document.querySelector('#sheet').innerText })); o.n = (await todos(p, 'sym')).filter(r => r.text === t).length; return o; };
    for (const t of ['vómito verde', 'vomitou sangue', 'não respira bem, falta de ar', 'ficou roxo', 'caiu da cama', 'está com febre', 'febre', 'manchas que não desaparecem']) { const r = await vai(t); ok(`T-108s7: «${t}» escrito em «Outro» mostra o aviso e os botões para telefonar, e fica guardado uma vez`, r.aviso && r.tel[0] === 'tel:112' && r.n === 1, r); }
    { const r = await vai('bebeu lixívia'); ok('T-108s7: um tóxico mostra também o centro antivenenos', r.aviso && r.tel.join() === 'tel:112,tel:800250250' && r.n === 1, r); }
    { const r = await vai('ficou roxo', 'GB'); ok('T-108s7: com o número do país', r.tel[0] === 'tel:999', r); await p.evaluate(() => LS.set('country', 'PT')); }
    for (const t of ['espirros', 'soluços depois de mamar', 'nariz vermelho', 'sem febre']) { const r = await vai(t); ok(`T-108s7: «${t}» não é alarme`, !r.aviso && r.n === 1, r); }
    // por botão: as frases de sempre dos sinais de alarme, com os números, antes de guardar
    await limpa(p); await novo(p); ok('T-108s7: sem nada escolhido não há avisos', !await p.$('#sheet #sy-al .alert')); await chip(p, 'vomito'); await chip(p, 'manchas'); let r = await p.evaluate(() => ({ li: [...document.querySelectorAll('#sy-al li')].map(x => x.textContent), tel: [...document.querySelectorAll('#sy-al a')].map(a => a.getAttribute('href')), f: RED_FLAGS }));
    ok('T-108s7: com botões, só as frases que a app já tinha, e os números para ligar', r.li.length === 2 && r.li.every(x => r.f.includes(x)) && /Vómitos repetidos/.test(r.li.join()) && /ao pressionar com um copo/.test(r.li.join()) && r.tel.join() === 'tel:112,tel:808242424', r);
    await chip(p, 'vomito'); await chip(p, 'manchas'); ok('T-108s7: e saem ao desmarcar', !await p.$('#sheet #sy-al .alert')); await chip(p, 'bolcar'); await chip(p, 'colicas'); ok('T-108s7: nada é inventado para os que não estão na lista da app', !await p.$('#sheet #sy-al .alert'));
    await limpa(p, [{ id: 't', k: 'temp', c: 38.4, ts: NOW - h }], { dob: '2026-11-20' }); await novo(p); await chip(p, 'tosse'); await guarda(p); r = await p.evaluate(() => alerts().filter(a => a.lvl === 'red')); ok('T-108s7: o aviso vermelho da temperatura num bebé com menos de 3 meses continua', r.length === 1 && r[0].call === 1, r);
    ok('T-108s7: «Quando procurar ajuda urgente» continua no ecrã dos sintomas', await p.$('#view [data-a=urgent]'));
  },
  async s8({ p }) {
    const S = (id, ago, o) => ({ id, k: 'sym', ts: NOW - ago * h, ...o });
    await limpa(p, [S('a', 60, { sy: ['tosse'], text: 'Tosse' }), S('b', 30, { sy: ['diarreia'], text: 'Diarreia', end: NOW - 26 * h }), S('c', 10, { text: 'nariz a pingar' }), S('d', 5, { sy: ['vomito'], text: 'Vómito' }), S('e', 2, { sy: ['choro'], text: 'Muito choro' }), S('z', 400, { sy: ['colicas'], text: 'Cólicas' }), S('w', 72, { sy: ['obstipacao'], text: 'Obstipação', end: NOW - 60 * h }),
      { id: 't1', k: 'temp', c: 38.2, ts: NOW - 4 * h }, { id: 't2', k: 'temp', c: 37.4, ts: NOW - 20 * h }, { id: 'm', k: 'med', name: 'Paracetamol', dose: '2,5 ml', ts: NOW - 3 * h }, { id: 'm2', k: 'med', name: 'Vitamina D', ts: NOW - 6 * h }]);
    let E = await p.evaluate(() => emergencyLines().map(x => x.join(': ').replace(/\u2060/g, ''))), s = E.find(x => /^Sintomas/.test(x)); const at = x => s.indexOf(x);
    ok('T-108s8: o que dizer ao telefone traz todos os sintomas dos últimos dias, por ordem de hora', at('Tosse') >= 0 && at('Tosse') < at('Diarreia') && at('Diarreia') < at('nariz a pingar') && at('nariz a pingar') < at('Vómito') && at('Vómito') < at('Muito choro'), s);
    ok('T-108s8: diz desde quando, o que já passou e o que não tem registo de ter passado', /Diarreia[^;]*já passou/.test(s) && /Tosse[^;]*sem registo de ter passado/.test(s) && !/nariz a pingar[^;]*(já|sem registo)/.test(s) && !/Tosse[^;]*já passou/.test(s), s); ok('T-108s8: sem o que acabou há muito nem o que ficou aberto há semanas', !/Cólicas|Obstipação/.test(s), s);
    const te = E.join('\n'); ok('T-108s8: as temperaturas por ordem e os medicamentos com dose e hora', te.indexOf('37,4') >= 0 && te.search(/37,4[\s\S]*38,2 °C, hoje às 11:00/) >= 0 && /Vitamina D \(dose não registada\) hoje às 09:00; Paracetamol \(2,5 ml\) hoje às 12:00/.test(te), E);
    await limpa(p); E = await p.evaluate(() => emergencyLines().map(x => x.join(': '))); for (const k of ['Peso', 'Última temperatura', 'Medicação nas últimas 24 horas', 'Última refeição', 'Fraldas com xixi em 24 horas', 'Sintomas registados', 'Alergias e doenças crónicas']) ok(`T-108s8: ${k}: «sem registo» quando falta`, E.some(x => x.startsWith(k + ': sem registo')), E);
    await p.evaluate(() => A.emcard({})); ok('T-108s8: e na folha', (await folha(p)).split('sem registo').length >= 7);
  },
  async s9({ p }) {
    await limpa(p, [{ id: 'a', k: 'sym', ts: NOW - 9 * 24 * h, sy: ['tosse'], text: 'Tosse' }, { id: 'b', k: 'sym', ts: NOW - 5 * h, sy: ['nariz', 'outro'], text: 'Nariz entupido, espirros', end: NOW - 2 * h }, { id: 'c', k: 'sym', ts: NOW - 8 * 24 * h, sy: ['diarreia'], text: 'Diarreia', end: NOW - 7.8 * 24 * h }, { id: 'v', k: 'sym', ts: NOW - 30 * h, text: 'manchinhas' }, { id: 't', k: 'temp', c: 38.2, ts: NOW - 4 * h }]);
    const [x, d] = [(await p.evaluate(() => summaryText(repRange(), true))).replace(/\u2060/g, ''), (await pdf(p)).join('\n')];
    for (const [nome, t] of [['texto', x], ['PDF', d]]) ok(`T-108s9: o resumo em ${nome} traz os sintomas do período, o que vinha de antes sem ter passado, e a hora em que passou`, /Nariz entupido, espirros[\s\S]{0,40}já passou às 13:00/.test(t) && /manchinhas/.test(t) && /14\/12\/2026[^\n]*Tosse/.test(t) && !/Diarreia/.test(t) && t.indexOf('Tosse') < t.indexOf('manchinhas') && t.indexOf('manchinhas') < t.indexOf('espirros'), t.slice(-1500));
    ok('T-108s9: Diário', await p.evaluate(() => { tab = 'hist'; hsub = 'day'; viewDay = day0(Date.now()); render(true); return /Nariz entupido, espirros/.test(document.querySelector('#view').innerText); }));
    ok('T-108s9: gráficos e CSV sem partir', await p.evaluate(() => { hsub = 'week'; render(true); const g = !!document.querySelector('#view [data-gr]'); hsub = 'day'; return g && /Nariz entupido, espirros/.test(csv()); })); const s = await p.evaluate(() => shareText()); ok('T-108s9: texto da ligação', /Nariz entupido, espirros/.test(s));
    await limpa(p); const v = (await p.evaluate(() => summaryText(repRange(), true))); ok('T-108s9: sem sintomas, os resumos dizem «sem registo»', /Sintomas: sem registo/.test(v) && /Sintomas: sem registo/.test((await pdf(p)).join('\n')), v);
  },
  async s10({ p }) {
    // o Pai registou enquanto este telemóvel esteve parado das 9 às 15
    await limpa(p, [{ id: 'a', k: 'sym', ts: NOW - 4 * h, sy: ['tosse', 'nariz'], text: 'Tosse, Nariz entupido', by: 'Pai' }, { id: 'b', k: 'sym', ts: NOW - 20 * h, sy: ['colicas'], text: 'Cólicas', end: NOW - 3 * h, by: 'Pai' }, { id: 'v', k: 'sym', ts: NOW - 5 * h, text: 'manchinhas', by: 'Pai' }]);
    let t = await p.evaluate(t => { LS.set('seen', t); lastSeen = t; checkAway(); tab = 'home'; render(true); return document.querySelector('.hand').innerText; }, NOW - 6 * h);
    ok('T-108s10: «Enquanto estiveste fora» diz os sintomas, a hora, e o que passou entretanto', /Sintoma: Tosse, Nariz entupido, às 11:00/.test(t) && /Já passou: Cólicas, às 12:00/.test(t) && /Sintoma: manchinhas/.test(t), t);
    const q = await L.ask(p, 'o que aconteceu hoje de manhã'); ok('T-108s10: as respostas do assistente não partem', q.all.length > 10, q);
    ok('T-108s10: um sintoma sem fim nunca conta como cronómetro', await p.evaluate(() => { put({ id: 'k', k: 'sym', ts: Date.now() - 864e5, sy: ['tosse'], text: 'Tosse' }, true); tab = 'home'; render(true); return !tmList().length && !document.querySelector('.rgl,.run') && !document.querySelector('#view [data-t0]'); }));
  },
  async s11({ p }) {
    await limpa(p, [{ id: 'a', k: 'sym', ts: NOW - 5 * h, sy: ['tosse'], text: 'Tosse' }]); await p.evaluate(() => { LS.set('viewer', true); render(true); }); ok('T-108s11: em modo Só ver não há «Já passou»', !await p.$('#view [data-a=syend]') && /Tosse/.test(await vista(p)));
    await p.evaluate(() => { for (const a of ['syend', 'sgsave', 'sgdelok', 'syfever']) { const b = document.createElement('button'); b.dataset.a = a; b.dataset.id = b.dataset.v = 'a'; document.body.append(b); b.click(); b.remove(); } }); const r = await todos(p, 'sym'); await p.evaluate(() => LS.set('viewer', false)); ok('T-108s11: nem se grava nada', r.length === 1 && !('end' in r[0]), r);
  },
  async g1({ p }) {
    const perfil = () => p.evaluate(() => { if (document.body.classList.contains('open')) closeSheet(); tab = 'more'; msub = 'baby'; render(true); }); await limpa(p); await perfil(); let t = await vista(p);
    ok('T-108g1: no perfil do bebé, com o texto fixo de que a app não verifica nada', /Alergias e doenças crónicas/.test(t) && /A app não verifica alimentos nem medicamentos/.test(t), t.slice(0, 600));
    await p.click('#view [data-a=sgopen]'); await p.click('#sheet [data-a=sgsave]'); ok('T-108g1: sem nome não grava', await p.$('#sheet #err')); await p.fill('#sg-t', 'Proteína do leite <i>'); await p.click('#sheet [data-a=sgsave]'); ok('T-108g1: tem de se dizer se foi o médico ou se é uma suspeita: nada vem escolhido', await p.$('#sheet #err') && !await p.evaluate(() => S().alg));
    await p.click('#sheet [data-v=médico]'); await p.fill('#sg-d', '2026-12-01'); await p.click('#sheet [data-a=sgsave]'); let a = await p.evaluate(() => S().alg); ok('T-108g1: guarda uma chave por coisa, com tipo, certeza e data', J(Object.values(a)) === J(['Proteína do leite <i>', 'alergia', 'médico', '2026-12-01']) && new Set(Object.keys(a).map(k => k.slice(0, -2))).size === 1, a);
    t = await vista(p); ok('T-108g1: e mostra-a', /Proteína do leite <i>/.test(t) && /indicado pelo médico/.test(t) && /01\/12\/2026/.test(t), t.slice(0, 900));
    await p.click('#view [data-a=sgopen][data-v=""]'); await p.fill('#sg-t', 'Asma'); await p.click('#sheet [data-v=doença]'); await p.click('#sheet [data-v=suspeita]'); await p.click('#sheet [data-a=sgsave]'); a = await p.evaluate(() => sgList()); ok('T-108g1: sgList() dá a lista, o que o médico indicou primeiro', J(a.map(x => [x.t, x.k, x.c, x.d])) === J([['Proteína do leite <i>', 'alergia', 'médico', '2026-12-01'], ['Asma', 'doença', 'suspeita', '']]), a);
    await p.click('#view [data-a=sgopen]:not([data-v=""])'); await p.fill('#sg-d', '2026-12-05'); await p.click('#sheet [data-a=sgsave]'); const e = await p.evaluate(() => sgList()); ok('T-108g1: mudar uma muda essa, com o mesmo id', J(e.map(x => [x.id, x.t])) === J(a.map(x => [x.id, x.t])) && e[0].d === '2026-12-05', e);
    await p.click('#view [data-a=sgopen]:not([data-v=""])'); await p.click('#sheet [data-a=sgdel]'); ok('T-108g1: apagar pergunta primeiro', (await p.evaluate(() => sgList().length)) === 2); await p.click('#sheet [data-a=sgdelok]'); a = await p.evaluate(() => sgList()); ok('T-108g1: e depois tira só essa', J(a.map(x => x.t)) === '["Asma"]', a); await p.click('#toast [data-a=undo]'); ok('T-108g1: com Anular', (await p.evaluate(() => sgList().length)) === 2);
  },
  async g2({ p }) {
    const r = await p.evaluate(() => { const c = alg => clean({ id: 'settings', k: 'settings', u: 1, alg }).alg, b = { a_t: 'Ovo', a_k: 'alergia', a_c: 'médico', a_d: '2026-12-01' }, lista = alg => { setS({ alg }, true); return sgList(); };
      return { nada: ['x', 5, null, [b], true].map(c), um: c({ ...b, 'má chave_t': 'x', b: 'x', c_t: '', d_t: 7, e_t: { t: 'x' }, f_k: 'zz', g_c: 'certeza', h_d: '32/13', i_z: 'x', j_t: null }), longo: c({ a_t: ' ' + 'x'.repeat(500) }).a_t.length, proto: Object.keys(c(JSON.parse('{"__proto__":{"t":"Ovo"}}'))).length,
        soltos: lista({ a_k: 'alergia', a_c: 'médico', a_d: '2026-12-01', b_t: '  ' }), semCerteza: lista({ a_t: 'Ovo', a_c: 'talvez' }), velho: lista({ a: { t: 'Ovo', k: 'alergia', c: 'médico' } }), estranho: ['x', 5, [], null].map(lista) }; });
    ok('T-108g2: clean() apaga o que não é uma alergia bem escrita', r.nada.every(x => x == null) && J(r.um) === '{"a_t":"Ovo","a_k":"alergia","a_c":"médico","a_d":"2026-12-01"}' && r.longo === 120 && !r.proto, r); ok('T-108g2: sem nome não existe, e sem se saber quem o disse fica «suspeita», nunca «médico»', !r.soltos.length && r.semCerteza[0].c === 'suspeita' && !r.velho.length && r.estranho.every(x => !x.length), r);
  },
  async g3({ p }) {
    await limpa(p, [], { alg: plana({ a: { t: 'Amendoim', k: 'alergia', c: 'suspeita', d: '2026-12-02' }, b: { t: 'Asma', k: 'doença', c: 'médico' } }) }); const x = await p.evaluate(() => summaryText(repRange(), true)), d = (await pdf(p)).join('\n'), e = await p.evaluate(() => emergencyLines().map(x => x.join(': ')).join('\n'));
    for (const [k, t] of [['texto', x], ['PDF', d], ['telefone', e]]) ok(`T-108g3: no resumo para o médico (${k})`, /Amendoim \(alergia, suspeita, 02\/12\/2026\)/.test(t) && /Asma \(doença crónica, indicado pelo médico\)/.test(t), t.slice(0, 900));
    await limpa(p); ok('T-108g3: sem nada escrito, diz «sem registo»', /Alergias e doenças crónicas:\n- sem registo/.test(await p.evaluate(() => summaryText(repRange(), true))) && /sem registo/.test((await pdf(p)).join('\n')));
  },
  async g4({ p }) {
    await limpa(p, [], { alg: plana({ a: { t: 'Amendoim', k: 'alergia', c: 'suspeita' } }) });
    // o que sai é o texto que shareMake cifra; o servidor é imitado
    await p.evaluate(() => { window.__sai = []; const f = window.shareText || shareText; window.__f = f; const enc = crypto.subtle.encrypt.bind(crypto.subtle); crypto.subtle.encrypt = (a, k, b) => { window.__sai.push(new TextDecoder().decode(b)); return enc(a, k, b); }; window.fetch = async () => new Response(JSON.stringify(new Date(Date.now() + 6e8).toISOString()), { status: 200 }); });
    const cria = async sim => { await p.evaluate(() => { __sai.length = 0; A.sharelink({}); }); const c = await p.evaluate(() => (e => e ? e.checked : null)(document.querySelector('#sg-sim'))); if (sim) await p.click('#sg-sim'); await p.click('#sheet [data-a=sharemake]'); await p.waitForFunction(() => __sai.length > 0); await p.waitForTimeout(100); return [c, await p.evaluate(() => JSON.parse(__sai[0]).text)]; };
    let r = await cria(false); ok('T-108g4: a ligação do pediatra não leva as alergias sem um sim, nem diz que não há', r[0] === false && !/Amendoim|Alergias/.test(r[1]), r); r = await cria(true); ok('T-108g4: com o sim leva', /Amendoim/.test(r[1]), r); r = await cria(false); ok('T-108g4: e o sim não fica para a vez seguinte', r[0] === false && !/Amendoim/.test(r[1]), r);
    ok('T-108g4: shareText() sozinho também não as leva', !/Amendoim/.test(await p.evaluate(() => shareText()))); await limpa(p); await p.evaluate(() => A.sharelink({})); ok('T-108g4: sem nada escrito não se pergunta', !await p.$('#sg-sim'));
  },
  async f1({ p }) {
    const F = (id, dias, o) => ({ id, k: 'feed', m: 'solid', ts: NOW - dias * 24 * h, ...o }), nomes = () => p.evaluate(() => saFoods().map(x => x.name)); await limpa(p); ok('T-108f1: antes dos sólidos não aparece', !await p.$('#view [data-a=foods]')); await limpa(p, [], { solids: true }); ok('T-108f1: com os sólidos ligados aparece', await p.$('#view [data-a=foods]'));
    await limpa(p, [F('a', 9, { food: 'Cenoura', first: true }), F('b', 5, { food: 'cenouras ' }), F('c', 4, { food: 'PÊRA' }), F('d', 3, { food: 'pera', reaction: 'borbulhas <b>' }), F('e', 2, { food: 'cenoura e batata' }), F('f', 1, { food: 'Pão', note: 'gostou' }), F('g', 1, { food: 'pães' }), F('i', 1, { food: 'Batatas doces' }), F('j', 2, { food: 'batata doce' }), F('k', 2, {})], { solids: true });
    const N = await nomes(); ok('T-108f1: junta maiúsculas, acentos e plurais simples; na dúvida ficam separados', N.length === 6 && N.includes('cenoura e batata') && N.includes('Pão') && N.includes('pães') && N.filter(x => /pera|pêra/i.test(x)).length === 1 && N.filter(x => /doce/.test(x)).length === 1, N);
    await p.click('#view [data-a=foods]'); const t = await folha(p); ok('T-108f1: com a primeira vez, a reação como foi escrita e a nota', /Primeira vez: 14\/12\/2026/.test(t) && /Primeiro registo: 19\/12\/2026/.test(t) && /borbulhas <b>/.test(t) && /gostou/.test(t), t);
    ok('T-108f1: «sem reação registada», nunca «seguro»', t.split('sem reação registada').length === 6 && !/segur/i.test(t), t); ok('T-108f1: com uma reação, o botão da ajuda urgente que já existe', await p.$('#sheet [data-a=urgent]')); ok('T-108f1: diz que não verifica alimentos', /não verifica alimentos/.test(t));
    const js = fs.readFileSync(path.join(L.APP, 'saude.js'), 'utf8'); ok('T-108f1: o código não promete nada nem marca datas de introdução', !/(?:é|são|parece) segur|evita (?:a |as )?alergia|previne|próximo alimento/i.test(js));
  },
  async f2({ p }) {
    await limpa(p, [], { solids: true }); await p.evaluate(() => A.new({ v: 'solid' })); await p.fill('#sheet [name=food]', 'Ovo'); await p.fill('#sheet [name=reaction]', 'ficou com dificuldade em respirar'); await p.fill('#sheet [name=note]', 'ao almoço'); await guarda(p);
    ok('T-108f2: uma reação que é sinal de alarme mostra o aviso de sempre, já guardada', await p.$('#sheet .alert.red a[href="tel:112"]') && (await todos(p, 'feed'))[0].note === 'ao almoço', await folha(p)); await p.evaluate(() => closeSheet()); await p.evaluate(() => { tab = 'hist'; hsub = 'day'; render(true); }); ok('T-108f2: a nota aparece no Diário', /ao almoço/.test(await vista(p)));
  },
  async v1({ b, url }) {
    const dir = process.env.CAPTURAS, falta = [];
    for (const [nome, o] of [['390-dia', {}], ['320-ceu-200', { w: 320, h: 640, font: 200, cor: 'ceu' }], ['320-noite', { w: 320, h: 640, theme: 'night' }], ['390-estrelado', { cor: 'estrelado' }], ['390-rosa-200', { font: 200, cor: 'rosa' }], ['390-madrugada', { theme: 'dawn', at: '2026-12-23T15:00:00' }], ['320-fr', { w: 320, h: 640, lang: 'fr' }], ['320-en-200', { w: 320, h: 640, lang: 'en', font: 200 }]]) {
      const p = await phone(b, url, o); if (o.cor) await p.evaluate(c => { EXTRA_ACTIONS.setcor({ v: c }); }, o.cor);
      await limpa(p, [{ id: 'a', k: 'sym', ts: NOW - 5 * h, sy: ['tosse', 'nariz'], text: 'Tosse, Nariz entupido' }, { id: 'b', k: 'sym', ts: NOW - 9 * h, sy: ['vomito'], text: 'Vómito', end: NOW - 7 * h }, { id: 't', k: 'temp', c: 38.2, ts: NOW - 4 * h }, { id: 'm', k: 'med', name: 'Paracetamol', dose: '2,5 ml', ts: NOW - 3 * h }, { id: 'f', k: 'feed', m: 'solid', food: 'Cenoura', first: true, ts: NOW - 50 * h }, { id: 'g', k: 'feed', m: 'solid', food: 'Ovo', reaction: 'borbulhas à volta da boca', note: 'um bocadinho ao almoço', ts: NOW - 26 * h }], { solids: true, alg: plana({ a: { t: 'Proteína do leite de vaca', k: 'alergia', c: 'médico', d: '2026-12-01' }, b: { t: 'Asma', k: 'doença', c: 'suspeita' } }) });
      const ecras = { saude: async () => { }, sintomas: async () => { await p.evaluate(() => A.new({ v: 'sym' })); await chip(p, 'tosse'); await chip(p, 'vomito'); }, telefone: () => p.evaluate(() => A.emcard({})), alimentos: () => p.evaluate(() => A.foods({})), perfil: () => p.evaluate(() => { closeSheet(); tab = 'more'; msub = 'baby'; render(true); document.querySelector('#sg').scrollIntoView(); scrollBy(0, -90); }), alergia: () => p.evaluate(() => A.sgopen({ v: 'a' })), ligacao: () => p.evaluate(() => { window.cloudOnX = 1; A.sharelink({}); }), alarme: () => p.evaluate(() => { put({ id: 'q', k: 'sym', ts: Date.now(), text: 'vómito verde', sy: ['outro'] }, true); saAfter(recs.get('q')); }) };
      for (const [e, f] of Object.entries(ecras)) {
        await f(); await p.waitForTimeout(350); const m = await p.evaluate(() => { const o = document.body.classList.contains('open'), R = document.querySelector(o ? '#sheet' : '#view'), W = innerWidth, sai = [], min = [];
          for (const x of R.querySelectorAll('*')) { const q = x.getBoundingClientRect(); if (q.width && q.height && (q.right > W + 1 || q.left < -1) && !x.closest('svg,.chips.mini')) sai.push(x.tagName + ':' + x.textContent.trim().slice(0, 30)); } for (const x of R.querySelectorAll('button,a.btn,input:not([type=checkbox])')) { const q = x.getBoundingClientRect(); if (q.width && q.height < 43.5) min.push(x.textContent.trim().slice(0, 30) + ' ' + q.height); }
          const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), px = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; }, over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, fraco = [];
          const w = document.createTreeWalker(R, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const x = t.parentElement; if (!t.nodeValue.trim() || !x.getClientRects().length || x.closest('textarea,option,button:disabled')) continue; const up = []; for (let y = x; y; y = y.parentElement) up.push(y); let bg = [255, 255, 255, 1]; for (const y of up.reverse()) bg = over(px(getComputedStyle(y).backgroundColor), bg); const s = getComputedStyle(x), a = lum(over(px(s.color), bg)), c = lum(bg), r = (Math.max(a, c) + .05) / (Math.min(a, c) + .05), big = parseFloat(s.fontSize) >= 24 || parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700; if (r < (big ? 3 : 4.5)) fraco.push(t.nodeValue.trim().slice(0, 25) + ' ' + r.toFixed(2)); }
          const semNome = [...R.querySelectorAll('button,input,textarea,select')].filter(x => x.getClientRects().length && !(x.textContent.trim() || x.getAttribute('aria-label') || x.closest('label') || x.id && document.querySelector(`label[for="${x.id}"]`))).map(x => x.outerHTML.slice(0, 80)); return { sai, min, fraco, semNome }; });
        if (m.sai.length || m.min.length || m.fraco.length || m.semNome.length) falta.push([nome, e, m]);
        if (dir) { fs.mkdirSync(dir, { recursive: true }); await p.screenshot({ path: path.join(dir, `${nome}-${e}.png`) }); if (await p.evaluate(() => { const s = document.querySelector('#sheet'); if (!document.body.classList.contains('open') || s.scrollHeight <= s.clientHeight + 40) return false; s.scrollTop = s.scrollHeight; return true; })) { await p.waitForTimeout(100); await p.screenshot({ path: path.join(dir, `${nome}-${e}-2.png`) }); } }
      }
      const miss = o.lang ? await p.evaluate(() => [...trMissing].filter(x => x !== 'Paracetamol')) : []; // (o nome de um medicamento é escrito pelos pais)
      if (miss.length) falta.push([nome, 'por traduzir', miss]); if (p.errs.length) falta.push([nome, 'erros', p.errs]); await p.context().close();
    }
    ok('T-108v1: nada sai do ecrã, botões de 44 px, contraste e nomes certos, tudo traduzido (8 combinações de tema, letra, largura e língua)', !falta.length, falta);
  },
};
(async () => {
  const s = await L.serve(), b = await L.chromium.launch(); let p = await phone(b, s.url, {}); p.setDefaultTimeout(4000);
  for (const [k, f] of Object.entries(T)) { if (only && !only.split(',').includes(k)) continue; console.log('— ' + k); try { await f({ b, url: s.url, p }); } catch (e) { ok(`${k}: chega ao fim`, false, e.message.split('\n').slice(0, 3).join(' | ')); await p.context().close(); p = await phone(b, s.url, {}); p.setDefaultTimeout(4000); } }
  ok('sem erros na página', !p.errs.length, p.errs); await b.close(); s.close(); console.log(`\n${n - bad}/${n} passaram`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
