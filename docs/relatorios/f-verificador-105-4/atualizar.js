'use strict';
// 1 e 2: atualizar da 103 e da 104, abrir várias vezes, recarregar a meio, duas janelas ao mesmo tempo, voltar atrás e tornar a vir
const B = require('./base.js'), { ok, copia, fill, foto, compara, cria, remove, regista, troca, vai, volta, abre, novaPag, cloud, pronto } = B;
const monta = { async um(p) { await fill(p, 60, 'p', 'Bia'); }, async umSemNome(p) { await fill(p, 40, 'p', '', ''); },
  async dois(p) { await fill(p, 40, 'p', 'Bia'); await cria(p, 'Rui', '2026-01-02', 40, 'r'); }, async doisSemNome(p) { await fill(p, 30, 'p', '', ''); await cria(p, '', '', 30, 'r'); },
  async gemeos(p) { await fill(p, 30, 'p', 'Bia', '2026-05-05'); await cria(p, 'Rui', '2026-05-05', 30, 'r'); },
  async tresMeio(p) { await fill(p, 30, 'p', 'Bia'); await cria(p, 'Rui', '2026-01-02', 40, 'r'); await copia(p); await cria(p, 'Gil', '2026-03-03', 30, 'g'); await copia(p); await remove(p, '2'); },
  async reocupado(p) { await fill(p, 30, 'p', 'Bia'); await cria(p, 'Rui', '2026-01-02', 40, 'r'); await copia(p); await vai(p, ''); await remove(p, '2'); await cria(p, 'Eva', '2026-09-09', 20, 'e', 20); },
  async reocupadoSemNome(p) { await fill(p, 30, 'p', '', ''); await cria(p, '', '', 40, 'r'); await copia(p); await vai(p, ''); await remove(p, '2'); await cria(p, '', '', 20, 'e', 20); },
  async quasevazio(p) { await fill(p, 20, 'p', 'Bia'); await cria(p, 'Eva', '2026-09-09', 0); }, async corrigido(p) { await fill(p, 20, 'p', 'Bia'); await cria(p, 'Ruy', '2026-01-20', 30, 'r'); await copia(p); await p.evaluate(() => setS({ name: 'Rui', dob: '2026-01-02' }, true)); await regista(p, 'mais'); } };
const cenas = {}; for (const v of ['103', '104']) for (const m in monta) for (const c of ['copias', 'sem']) cenas[`${v}_${m}_${c}`] = async () => {
  const p = await novaPag(v); await monta[m](p); if (c === 'copias') { await copia(p); if (await p.evaluate(() => PROFILE)) { const a = await p.evaluate(() => PROFILE); await vai(p, ''); await copia(p); await vai(p, a); } } await p.waitForTimeout(300); const A = await foto(p), E = []; const ve = async (n, x) => { const F = await foto(p), e = compara(A, F); e.push(...B.copiasPerdidas(A, F)); E.push(...e.map(t => n + ': ' + t)); };
  await troca(p, 'nova'); await ve('1.ª abertura'); for (let i = 0; i < 3; i++) { p.reload().catch(() => { }); await p.waitForTimeout(60 + i * 150); } await abre(p); await ve('recarregada a meio');
  const pg = await Promise.all([0, 1].map(async () => { const q = await p.context().newPage(); q.site = p.site; await q.goto(p.site.url); return q; })); await Promise.all(pg.map(pronto)); await ve('duas janelas'); for (const q of pg) await q.close();
  const l = A.lista || ['']; for (const i of l) { if (await p.evaluate(() => PROFILE) !== i) await vai(p, i); const o = await B.proposto(p); if (o) E.push('lugar ' + (i || 1) + ': propõe sem faltar nada ' + JSON.stringify(o)); if (await p.evaluate(() => typeof famHeld === 'function' && famHeld())) E.push('família parada'); } await ve('todos os bebés abertos');
  await troca(p, '104'); await ve('de volta à 104'); if (v === '103') { await troca(p, '103'); await ve('de volta à 103'); } await troca(p, 'nova'); await ve('outra vez na nova'); if (p.errs.length) E.push('erro ' + p.errs[0]);
  ok(`${v} ${m} ${c === 'copias' ? 'com' : 'sem'} cópias: nada perdido, duplicado, mudado, nem marcas`, !E.length, E.slice(0, 5)); await p.context().close(); };
B.corre(cenas);
