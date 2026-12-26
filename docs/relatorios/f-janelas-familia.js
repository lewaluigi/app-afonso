'use strict';
// Três janelas, só com ações que a pessoa pode fazer: nada é escrito à mão no armazenamento. Uma linha de resultado por caso.
// APP=<pasta web da versão> node docs/relatorios/f-janelas-familia.js [registo,registo_familia,cria_familia,cria_e_regista]
const L = require('../../tests/assistente/salvar2/lib.js'), { ok, cloud, phone, volta, mem, vivos, fill, copia, pronto } = L;
const real = l => new Set(vivos(l).map(r => r.id).filter(i => !/^[am]-/.test(i)));
const dorme = c => c.addInitScript(() => { if (window.name === 'lenta') addEventListener('storage', e => e.stopImmediatePropagation(), true); });
const lenta = async p => { const q = await p.context().newPage(); q.site = p.site; await q.goto(p.site.url); await q.evaluate(() => { window.name = 'lenta'; }); await q.reload(); await pronto(q); return q; };
const vai = async (p, v) => { await Promise.all([p.waitForNavigation(), p.evaluate(v => profGo(v), v)]); await pronto(p); };
const base = async rFam => { const sv = cloud(), p = await phone(L.NEW, { sv }), c = p.context(); await fill(p, 10, 'p'); await p.evaluate(() => babyNew({ me: 'Mãe', ver: 9999 })); await p.waitForTimeout(1500); await pronto(p); await fill(p, 40, 'r', 'Rui', '2026-01-02');
  if (rFam) { await p.evaluate(() => CLOUD_ACTIONS.famnew()); await p.waitForFunction(() => syncCfg && !syncSt.busy && !dirty.size, null, { timeout: 60000 }); }
  await copia(p); const rui = real(await mem(p)); await dorme(c); const q = await lenta(p), z = await lenta(p); await vai(p, ''); await p.evaluate(() => EXTRA_ACTIONS.babydelok({ v: '2' })); await p.waitForTimeout(1900); await q.close(); await p.waitForTimeout(3100);
  await Promise.all([p.waitForNavigation(), p.evaluate(() => babyNew({ me: 'Mãe', ver: 9999 }))]); await pronto(p); await p.evaluate(() => setS({ name: 'Eva', dob: '2026-09-09' }, true)); const eva = await p.evaluate(() => [0, 1, 2].map(i => put({ id: newId() + 'eva' + i, k: 'note', text: 'eva ' + i, ts: Date.now() - i * 36e5 }, true).id)); return { sv, p, c, rui, eva, z, n0: sv.recs.length }; };
const ve = async (nome, { sv, p, c, rui, eva, z, n0 }) => { await p.waitForTimeout(3000); await z.close().catch(() => { }); await volta(p); await p.waitForTimeout(2500); const A = await mem(p), ids = new Set(A.map(r => r.id));
  const f = await p.evaluate(() => LS.get('sync', null)), fam = f && f.fam, env = sv.recs.filter(r => r.fam === fam).map(r => r.id);
  console.log('RES ' + JSON.stringify({ caso: nome, ligacaoDoOutro: !!f, registoDaJanelaAtrasada: A.some(r => /tarde$/.test(r.id)), registosDoRuiNaEva: [...rui].filter(i => ids.has(i)).length, deRui: rui.size, daEvaEnviados: eva.filter(i => sv.recs.some(r => r.id === i)).length, doRuiNessaFamilia: [...rui].filter(i => env.includes(i)).length, evaIntacta: eva.every(i => ids.has(i)), nome: await p.evaluate(() => S().name), enviadosAMais: sv.recs.length - n0 })); await c.close(); };
const tarde = z => z.evaluate(() => { put({ id: newId() + 'tarde', k: 'note', text: 'janela atrasada', ts: Date.now() }, true); }).catch(() => { });
L.corre({
  async registo() { const x = await base(false); await tarde(x.z); await ve('regista na janela atrasada', x); },
  async registo_familia() { const x = await base(true); await tarde(x.z); await ve('o Rui tinha família, regista na janela atrasada', x); },
  async cria_familia() { const x = await base(false); await x.z.evaluate(() => CLOUD_ACTIONS.famnew()).catch(() => { }); await ve('cria uma família na janela atrasada', x); },
  async cria_e_regista() { const x = await base(false); await x.z.evaluate(() => CLOUD_ACTIONS.famnew()).catch(() => { }); await x.z.waitForTimeout(1500).catch(() => { }); await tarde(x.z); await ve('cria família e regista na janela atrasada', x); }
});
