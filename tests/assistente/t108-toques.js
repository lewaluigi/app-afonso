'use strict';
/* T-108-30 e T-108-31 · Quantos toques e quanto tempo leva cada registo comum, do ecrã Hoje até ficar gravado, e corrigir uma hora a partir da lista.
   Corre a 107 verdadeira e a 108 (web-beta), à vez, e compara: a 108 não pode ter mais toques, nem mais letras, nem deslizar mais, nem demorar mais.
   Cada caso tem vários caminhos, pelo texto dos botões; conta o melhor que existir em cada versão. Uma parte que faça um caminho novo junta-o aqui.
   Toque: um dedo num botão ou campo. Letras: o que se escreve no teclado. Relógio: a hora escolhe-se no relógio do Android, que não se mede aqui.
   Tempo: desde antes do primeiro toque até o registo estar gravado, com «menos movimento» ligado; é o da app nesta máquina, sem o tempo da pessoa.
   Uso: node tests/assistente/t108-toques.js [--so 107] ['caso;caso']   N=9 (voltas)   APP=<pasta da 108> */
const L = require('./t108/lib.js'), D = require('./desenho/lib.js'), fs = require('fs'), path = require('path'), { J, MIN, H } = L;
const arg = process.argv.slice(2), so = arg[0] === '--so' ? +arg.splice(0, 2)[1] : 0, quais = arg[0] ? arg[0].split(';') : null, N = +process.env.N || 9, AT = '2026-12-23T15:00:00', T0 = new Date(AT).getTime();
const med = a => [...a].sort((x, y) => x - y)[a.length >> 1], c = (re, val, rel) => ({ campo: re, val, rel });
const novo = f => (a, d) => d.some(r => !r.x && !a.some(x => x.id === r.id) && f(r)), HORA = c(/^(Hora|Início|Adormeceu)/, '2026-12-23T08:15', 1);
// base: o que já está registado quando se começa, com xixis que cheguem para não haver aviso de poucas fraldas a empurrar os botões para baixo
const dias = [...D.days(10, AT), ...[2, 4.4, 8, 11, 16, 21].map(h => ({ k: 'nappy', ts: T0 - h * H, w: 1, d: 0 }))].map((r, i) => ({ ...r, id: 'd' + String(i).padStart(11, '0') })), semVit = dias.filter(r => !(r.k === 'med' && r.ts > T0 - 15 * H));
const CASOS = {
  'fralda, xixi': { R: dias, ok: novo(r => r.k === 'nappy' && r.w && !r.d), V: [[/^Xixi/], [/^Fralda/, /^Xixi/]] },
  'fralda, cocó': { R: dias, ok: novo(r => r.k === 'nappy' && r.d && !r.w), V: [[/^Cocó/], [/^Fralda/, /^Cocó/]] },
  'biberão repetido': { R: dias, ok: novo(r => r.m === 'bottle' && r.ml === 130), V: [[/^Repetir 130/]] },
  'biberão, outra quantidade da lista': { R: dias, ok: novo(r => r.m === 'bottle' && r.ml === 90), V: [[/^Outra refeição/, /^90/], [/^Biberão/, /^90/]] },
  'biberão, quantidade escrita': { R: dias, ok: novo(r => r.m === 'bottle' && r.ml === 95), V: [[/^Outra refeição/, c(/^Outra quantidade/, '95'), /^Registar$/], [/^Biberão/, c(/quantidade/i, '95'), /^(Registar|Guardar)$/]] },
  'peito, começar': { R: dias, ok: novo(r => r.m === 'breast' && r.segs && !r.end), V: [[/^(Direita|Peito, direita|Peito à direita)/], [/^Peito$/, /^Direita/], [/^Outra refeição/, /^Direita/]] },
  'peito, acabar': { R: [...dias, { id: 'peito', k: 'feed', m: 'breast', ts: T0 - 12 * MIN, segs: [{ s: 'L', a: T0 - 12 * MIN }] }], ok: (a, d) => d.some(r => r.id === 'peito' && r.end), V: [[/^(Parar|Terminar)/], [/A mamar/, /^(Parar|Terminar)/]] },
  'sono, começar': { R: dias, ok: novo(r => r.k === 'sleep' && !r.end), V: [[/^Adormeceu/]] },
  'sono, acabar': { R: [...dias, { id: 'sono', k: 'sleep', type: 'nap', ts: T0 - 14 * MIN }], ok: (a, d) => d.some(r => r.id === 'sono' && r.end), V: [[/^Acordou/], [/^Parar/]] },
  'medicamento conhecido, por dar': { R: semVit, ok: novo(r => r.k === 'med' && /Vitamina D/.test(r.name)), V: [[/^Vitamina D/, /^Registar toma/, /^Vitamina D: dado agora/], [/^(Dado|Já dei)/], [/^Vitamina D/, /^(Dado|Já dei|Marcar como dado|Vitamina D: dado)/], [/^Bebé$/, /^Marcar como dado/], [/^Vitamina D/, /^Registar toma/, /^Vitamina D/, /^(Sem dose|Guardar sem dose|Não sei)/]] },
  'medicamento conhecido, com a dose': { R: [...dias, { id: 'par', k: 'med', ts: T0 - 7 * H, name: 'Paracetamol', dose: '2,5 ml' }], ok: novo(r => r.k === 'med' && r.name === 'Paracetamol' && r.dose === '2,5 ml'), V: [[/^Vitamina D/, /^Registar toma/, /^Outra medicação/, c(/^(Nome|Medicamento|Medicação)/, 'Paracetamol'), c(/^Dose/, '2,5 ml'), /^Guardar$/], [/^Vitamina D/, /^Registar toma/, /^Paracetamol/, c(/^Dose/, '2,5 ml'), /^Guardar$/], [/^Vitamina D/, /^Registar toma/, /^Outra medicação/, /^Paracetamol/, c(/^Dose/, '2,5 ml'), /^Guardar$/]] },
  'temperatura, valor da lista': { R: dias, ok: novo(r => r.k === 'temp' && r.c === 37.5), V: [[/^Temperatura/, /Medir|Registar temperatura/, /^37,5/, /^Guardar$/], [/^Temperatura/, /^37,5/, /^Guardar$/], [/^Temperatura/, /^37,5/]] },
  'temperatura, valor escrito': { R: dias, ok: novo(r => r.k === 'temp' && r.c === 37.8), V: [[/^Temperatura/, /Medir|Registar temperatura/, c(/^Temperatura/, '37,8'), /^Guardar$/], [/^Temperatura/, c(/^Temperatura/, '37,8'), /^Guardar$/]] }
};
// 31: corrigir a hora de qualquer registo a partir da lista de Hoje: 5 minutos antes de agora (botão), e uma hora exata (relógio do Android)
const LISTA31 = { fralda: { k: 'nappy', w: 1, d: 0 }, 'biberão': { k: 'feed', m: 'bottle', milk: 'formula', ml: 110 }, peito: { k: 'feed', m: 'breast', s0: 'L', s1: 'R', lm: 9, rm: 6 }, sono: { k: 'sleep', type: 'nap' }, medicamento: { k: 'med', name: 'Vitamina D', mid: 'm1', dose: '3 gotas' }, temperatura: { k: 'temp', c: 37.1 }, sintoma: { k: 'sym', text: 'Tosse' }, nota: { k: 'note', text: 'Banho' } };
for (const [n, r] of Object.entries(LISTA31)) for (const exata of [false, true]) {
  const ts = T0 - 40 * MIN, end = r.m === 'breast' ? { end: ts + 15 * MIN } : r.k === 'sleep' ? { end: T0 - 2 * MIN } : {}, linha = /^(14:20|40 min|há 40)/;
  CASOS[`corrigir a hora, ${n}, ${exata ? 'hora exata' : '«há 5 min»'}`] = { R: [...dias.filter(x => x.ts < T0 - 3 * H), { ...r, id: 'mudar', ts, ...end }], ok: (a, d) => { const x = d.find(r => r.id === 'mudar'); return x && (exata ? x.ts === new Date('2026-12-23T08:15').getTime() : Math.abs(x.ts - (T0 - 5 * MIN)) < 3 * MIN); },
    V: exata ? [[linha, HORA, /^Guardar$/], [/Corrigir a hora|Mudar a hora/, HORA, /^Guardar$/], [/Corrigir a hora|Mudar a hora/, HORA], [linha, HORA]] : [[linha, /^Há 5 min/, /^Guardar$/], [linha, /^Há 5 min/], [/Corrigir a hora|Mudar a hora/, /^Há 5 min/], [/Corrigir a hora|Mudar a hora/, /^Há 5 min/, /^Guardar$/]] };
}
const conta = v => ({ toques: v.length, letras: v.reduce((s, x) => s + (x.campo && !x.rel ? x.val.length : 0), 0), relogio: v.filter(x => x.rel).length });

async function passa(p, K, via) { // um caminho, do princípio; devolve o tempo, ou null se os botões não existem ou o registo não ficou certo
  await p.evaluate(() => { if (document.body.classList.contains('open')) closeSheet(); $('#toast').classList.remove('on'); tab = 'home'; if (typeof hjReset === 'function') hjReset(); scrollTo(0, 0); try { lastTap = ['', 0]; } catch (e) { } }); await p.clock.setSystemTime(new Date(AT)); await D.seed(p, K.R);
  await p.evaluate(() => { for (const b of LS.get('buckets', [])) localStorage.removeItem(LS.pre + 'b:' + b); LS.set('buckets', []); for (const b of new Set([...recs.values()].map(bucketOf))) persist(b); }); await L.parou(p); // o que está gravado é só o deste caso: o do anterior dava por certo um caminho que não gravou
  const antes = await L.mem(p), t0 = performance.now(); let desliza = 0; const dose = [];
  for (const x of via) { try { if (x.campo) { const e = await L.acha(p, x.campo, true); if (e && /Dose/.test(x.campo.source)) dose.push(await e.inputValue()); if (await L.escreveEm(p, x.campo, x.val)) desliza++; } else if (await L.toca(p, x, { espera: 700 })) desliza++; } catch (e) { if (e.falta) return null; throw e; } }
  const T = performance.now() - t0; if (dose.some(Boolean)) throw new Error('a dose veio preenchida: ' + dose); return K.ok(antes, await L.disco(p)) ? { T, desliza } : null;
}
(async () => {
  const B = await L.chromium.launch(), vs = so ? [so] : [107, 108], P = {}, out = [], quem = Object.keys(CASOS).filter(k => !quais || quais.some(q => k.startsWith(q))), pior = [], falhas = []; if (!quem.length) throw new Error('caso desconhecido; existem: ' + Object.keys(CASOS).join(' | '));
  for (const v of vs) { const s = await L.site(L.versao(v)); P[v] = await D.phone(B, s.url, { at: AT }); P[v].setDefaultTimeout(8000); }
  const melhor = {}, tempos = {};
  for (const k of quem) for (const v of vs) { let m = null; for (const via of [...CASOS[k].V].sort((a, b) => conta(a).toques - conta(b).toques || conta(a).letras - conta(b).letras)) { const r = await passa(P[v], CASOS[k], via); if (r) { m = { via, ...conta(via), desliza: r.desliza }; break; } } melhor[k + v] = m; tempos[k + v] = []; if (!m) falhas.push(`${k}: nenhum caminho conhecido serve na ${v}`); }
  for (let i = 0; i < N; i++) for (const k of quem) for (const v of i % 2 ? [...vs].reverse() : vs) if (melhor[k + v]) { const r = await passa(P[v], CASOS[k], melhor[k + v].via); if (!r) throw new Error(`${k} na ${v}: a volta ${i + 1} não gravou`); tempos[k + v].push(r.T); }
  console.log(`# toques e tempo por registo · ${vs.join(' contra ')} · ${N} voltas à vez · mediana [mínimo-máximo] em ms`);
  for (const k of quem) {
    const f = v => { const m = melhor[k + v], t = tempos[k + v]; return m ? `${v}: ${m.toques} toque(s)${m.letras ? ` + ${m.letras} letras` : ''}${m.relogio ? ' + relógio' : ''}${m.desliza ? `, desliza ${m.desliza}` : ''}, ${med(t).toFixed(0)} ms [${Math.min(...t).toFixed(0)}-${Math.max(...t).toFixed(0)}]` : `${v}: sem caminho`; };
    console.log(`${k} | ${vs.map(f).join(' | ')}${vs.some(v => melhor[k + v] && melhor[k + v].toques > 2) ? ' | MAIS DE DOIS TOQUES' : ''} | ${melhor[k + vs[0]] ? melhor[k + vs[0]].via.map(x => x.campo ? `[${x.campo.source}]` : x.source).join(' → ') : ''}`);
    const a = melhor[k + 107], b = melhor[k + 108]; if (!so && a && b) { for (const q of ['toques', 'letras', 'relogio', 'desliza']) if (b[q] > a[q]) pior.push(`${k}: ${q} ${a[q]} → ${b[q]}`); const x = med(tempos[k + 107]), y = med(tempos[k + 108]); if (y > x * 1.1 && y - x > 50) pior.push(`${k}: tempo ${x.toFixed(0)} → ${y.toFixed(0)} ms (mais de 10% e de 50 ms)`); }
  }
  for (const v of vs) if (P[v].errs.length) falhas.push(`${v}: ${P[v].errs[0]}`); if (falhas.length) console.log('\nFALHOU\n' + falhas.join('\n')); if (!so) console.log(pior.length ? '\nPIOROU\n' + pior.join('\n') : '\nnada piorou'); await B.close(); process.exit(falhas.length || pior.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
