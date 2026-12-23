// ASS-01..13: cada frase num contexto limpo, escrita na barra; responde às perguntas como um pai e guarda. Base mínima semeada por JavaScript.
const H = require('./h');
const F = {
  1: ['Perímetro cefálico 39,5', 'Perímetro cefálico 38 centímetros', 'A cabeça mede 39', 'Na consulta: 5,4 kg, 59 cm e cabeça 39'],
  2: ['Esteve a mamar dez minutos de cada lado', 'Mamou à esquerda 12 minutos e depois 8 à direita'],
  3: ['Começou a mamar às 14h20 e acabou às 14h45'],
  4: ['Fez um cocozão enorme às três menos um quarto', 'Fez cocó às onze menos um quarto', 'Adormeceu às duas menos dez'],
  5: ['Ao meio-dia e meia tomou um biberão de 150 mas só bebeu 100'],
  6: ['Ontem à noite adormeceu às 10 e acordou hoje às 6'],
  7: ['+Fralda com xixi', 'Engano, era cocó'], 71: ['O último biberão foi às 10h30, não às 11'],
  8: ['Acordou há 5 minutos, tinha adormecido às duas'],
  9: ['Trinta e sete e seis no rabinho', 'Trinta e oito graus no rabinho'],
  10: ['Fralda seca'], 11: ['Dei-lhe o ben-u-ron ontem às quatro da tarde', 'Dei-lhe o paracetamol ontem à noite'],
  12: ['Duas fraldas de xixi esta manhã, uma às 8 e outra às 10'], 13: ['Deu um gole de água, uns 20 ml'],
};
const f = d => d == null ? '' : new Date(d).toLocaleString('pt-PT', { day: '2-digit', hour: '2-digit', minute: '2-digit' });
(async () => {
  for (const id of process.argv.slice(2)) for (const ph of F[id].filter(x => x[0] !== '+')) {
    const s = await H.open('2026-12-22T15:00:00', { born: '2026-10-22', who: 'Pai' }); const { p } = s;
    await p.evaluate(() => { put(ev('feed', { ts: new Date(2026, 11, 22, 11).getTime(), m: 'bottle', ml: 120, milk: 'formula' }), true); render(); });
    const pre = F[id].find(x => x[0] === '+');
    const flow = async (t) => {
      await s.say(t); const log = [];
      for (let k = 0; k < 6 && await s.isOpen(); k++) {
        const bs = p.locator('#sheet button:visible'); const tx = (await bs.allInnerTexts()).map(x => x.trim());
        if (tx.includes('Guardar') && !tx.includes('Saltar')) break;
        let j = -1; for (const w of [/^Sim, às/, /^As duas/, /^Fórmula/, /^10 min/, /^Os dois/]) { j = tx.findIndex(x => w.test(x)); if (j >= 0) break; }
        if (j < 0) j = tx.findIndex(x => x === 'Saltar'); if (j < 0) break;
        log.push((await s.txt('#sheet')).slice(0, 80) + ' -> ' + tx[j]); await bs.nth(j).tap(); await s.w(600);
      }
      const sheet = (await s.isOpen()) ? await s.txt('#sheet') : 'toast: ' + await s.txt('#toast');
      await s.shot(`ass${id}-${t.replace(/[^a-z0-9]+/gi, '-').slice(0, 24)}`);
      const g = p.locator('#sheet button:visible', { hasText: /^Guardar/ }); if (await s.isOpen() && await g.count()) { await g.last().tap(); await s.w(900); }
      return { log, sheet };
    };
    if (pre) { await flow(pre.slice(1)); await s.w(7000); }
    const before = await s.recs(); const r = await flow(ph); const after = await s.recs();
    const ids = new Set(before.map(x => x.id));
    const diff = after.filter(x => !ids.has(x.id)).map(x => { const o = { ...x }; delete o.id; delete o.u; delete o.by; delete o.vt; o.ts = f(o.ts); if (o.end) o.end = f(o.end); return JSON.stringify(o); });
    const changed = before.filter(x => after.find(y => y.id === x.id && JSON.stringify({ ...x, u: 0, vt: 0 }) !== JSON.stringify({ ...y, u: 0, vt: 0 }))).length;
    console.log(`\n[${id}] «${ph}»`); r.log.forEach(x => console.log('  Q', x)); console.log('  FOLHA', r.sheet.replace(/ \| Corrigir o texto| \| Toca num registo.*$| \| Cancelar/g, '').slice(0, 300)); console.log('  NOVOS', diff.join(' ; ') || '(nada)', changed ? 'alterados ' + changed : '', s.err.join());
    await s.b.close();
  }
})();
