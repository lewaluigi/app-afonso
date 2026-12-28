'use strict';
/* T-108-17: cada telemóvel da família tem exatamente uma marca de receção, nem zero nem duas: no servidor, na memória e no disco de todos.
   Oito voltas com registos dos dois lados, respostas perdidas, apps reabertas e exportar. Uso: node tests/assistente/marcas/uma.test.js [cena,cena] */
const L = require('../t107/lib.js'), { ok, MIN, H, J } = L, { marca } = require('./filtro.js');
const tudo = p => p.evaluate(() => [...recs.values()].map(r => JSON.parse(JSON.stringify(r)))), seu = p => p.evaluate(() => { const s = LS.get('pa', null); return s ? 'rc-' + s.d : ''; });
async function conta(m, sv, F, novos) {
  const ids = (await Promise.all(novos.map(seu))).sort(), S = [...sv.recs.values()].map(x => x.id).filter(i => i.startsWith('rc-')).sort();
  ok(`${m}: no servidor há uma marca por telemóvel, e nenhuma mais`, J(S) === J(ids) && new Set(ids).size === novos.length, { S, ids });
  for (const p of novos) { const M = (await tudo(p)).filter(r => String(r.id).startsWith('rc-')), D = (await L.disco(p)).filter(r => String(r.id).startsWith('rc-')), k = l => J(l.map(r => r.id).sort());
    ok(`${m}: ${p.nome} tem essas mesmas, todas com a forma certa, na memória e no disco`, k(M) === J(ids) && k(D) === J(ids) && M.every(marca) && D.every(marca), { M, D: D.map(r => r.id) }); }
}
const voltas = async (B, sv, F, n) => { for (let i = 0; i < n; i++) { for (const p of F) { B.passa(4 * MIN); await B.no(p, i => { put({ id: newId() + 'v' + i, k: 'nappy', ts: Date.now(), w: true, by: me }, true); }, i); const q = i % 3; sv.down = q === 1 ? fn => fn === 'rec_push' ? 'resposta' : null : null; await B.sync(p); sv.down = null; if (q === 2) await B.reabre(p); } } for (let i = 0; i < 3; i++) { B.passa(11 * MIN); await B.assenta(sv, F); } };
const nome = (B, p, m) => B.no(p, m => { me = m; LS.set('me', m); }, m);
const T = {
  async dois({ b }) { const B = new L.Banco(b), sv = B.servidor(), F = await B.familia(sv, [108, 108]); await nome(B, F[0], 'Pai'); await voltas(B, sv, F, 8); await conta('T-108-17 dois telemóveis', sv, F, F); },
  async tres({ b }) { const B = new L.Banco(b), sv = B.servidor(), F = await B.familia(sv, [108, 108, 108], [0, 40 * MIN, -25 * MIN]); await nome(B, F[0], 'Pai'); await voltas(B, sv, F, 6); await conta('T-108-17 três, com relógios errados', sv, F, F); },
  // uma versão antiga na família não escreve nenhuma, e recebe as outras escondidas como apagadas
  async antiga({ b }) { for (const v of [104, 105]) { const B = new L.Banco(b), sv = B.servidor(), F = await B.familia(sv, [108, 108, v]); await nome(B, F[0], 'Pai'); await voltas(B, sv, F, 5); await conta(`T-108-17 dois da 108 e um da ${v}`, sv, F, F.slice(0, 2)); ok(`T-108-17 na ${v} nenhuma aparece como registo vivo`, !(await tudo(F[2])).some(r => String(r.id).startsWith('rc-') && !r.x)); } },
  async sozinho({ b }) { const B = new L.Banco(b), sv = B.servidor(), F = await B.familia(sv, [108]); await voltas(B, sv, F, 4); ok('T-108-17 um telemóvel sozinho na família não escreve nenhuma', ![...sv.recs.values()].some(x => x.id.startsWith('rc-'))); }
};
L.corre(T, async () => ({ b: await L.chromium.launch() }));
