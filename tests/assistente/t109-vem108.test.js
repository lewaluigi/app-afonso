'use strict';
/* 109 · Quem vem da 108 publicada (b53f328) mantém as escolhas do ecrã Hoje: os cartões escondidos em «O que quero acompanhar», o ecrã simples e o de
   madrugada. As escolhas fazem-se pelos botões da 108 verdadeira, e a atualização é a verdadeira, pelo service worker. Só dados inventados.
   Uso: node tests/assistente/t109-vem108.test.js [escondidos,simples,madrugada,tudo] */
const L = require('./t107/lib.js'), D = require('./desenho/lib.js'), fs = require('fs'), os = require('os'), path = require('path'), { execSync } = require('child_process'), { ok, MIN, H } = L;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't109-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true })); execSync(`git archive b53f328 web | tar -x -C "${tmp}"`, { cwd: L.RAIZ }); const V108 = path.join(tmp, 'web');
if (!/APP_VER = 108\b/.test(fs.readFileSync(path.join(V108, 'extras.js'), 'utf8'))) throw new Error('b53f328:web não é a 108');
const NOVA = +/APP_VER = (\d+)/.exec(fs.readFileSync(path.join(L.APP, 'extras.js'), 'utf8'))[1];
const pronta = async p => { await p.waitForFunction(() => document.readyState === 'complete' && typeof put === 'function' && typeof SV !== 'undefined' && SV.ready); await p.evaluate(() => Promise.race([SV.ready, new Promise(k => setTimeout(k, 4000))])); };
const vis = (p, v) => p.evaluate(v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => v === 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }, v);
async function publica(p, s, dir, v) { await p.evaluate(() => { window.__m = 1; }); s.dir = dir; await vis(p, 'hidden'); await vis(p, 'visible'); if (!await p.waitForFunction(v => !window.__m && typeof APP_VER !== 'undefined' && APP_VER === v, v, { timeout: 30000 }).then(() => true).catch(() => false)) throw new Error(`a app não passou para a ${v}`); await pronta(p); }
const escolhas = p => p.evaluate(() => Object.fromEntries(['see', 'simple', 'dawn', 'calm', 'theme', 'size'].map(k => [k, LS.get(k, null)])));
const hoje = p => p.evaluate(() => { if (document.body.classList.contains('open')) closeSheet(); tab = 'home'; render(true); tick(); const q = s => !!document.querySelector('#view ' + s); return { cartoes: [...document.querySelectorAll('#view .hjc')].map(e => e.dataset.kind).sort().join(), numeros: q('.today4'), lista: q('.tl li'), proxima: q('.nextf'), arco: q('.hj-arc'), perguntar: q('[data-a="askopen"]'), sair: q('.dawnx'), urgente: q('[data-a="urgent"]'), separadores: document.querySelector('#nav').checkVisibility(), madrugada: document.documentElement.hasAttribute('data-dawn') }; });
const mais = p => p.evaluate(() => { tab = 'more'; msub = 'phone'; render(true); }), toca = async (p, s) => { await p.locator(s).first().click(); await p.waitForTimeout(80); };
const esconde = async (p, L) => { await mais(p); await toca(p, '#view [data-a="acomp"]'); for (const k of L) await toca(p, `#sheet label:has([data-lsee="${k}"])`); await p.evaluate(() => closeSheet()); await p.waitForTimeout(350); };
const simples = async p => { await mais(p); await toca(p, '#view [data-a="setflag"][data-k="simple"][data-v="1"]'); }, madrugada = async p => { await mais(p); await toca(p, '#view [data-a="dawn"]'); };

async function cena({ b }, m, escolhe, prova) {
  const s = await L.site(V108, '/'), c = await b.newContext({ viewport: { width: 393, height: 800 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  // a hora do ensaio é sempre 15:00 (HORA=7 experimenta outra), a andar: com a da máquina, de manhã cedo os dados inventados não davam estimativa nenhuma, nem na 108
  const quinze = new Date(); quinze.setHours(+process.env.HORA || 15, 0, 0, 0); const desvio = quinze.getTime() - Date.now();
  await p.addInitScript(d => { const D = Date; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + d); } static now() { return D.now() + d; } }; }, desvio);
  await p.addInitScript(() => { if (localStorage.getItem('bt:me')) return; const w = (k, x) => localStorage.setItem('bt:' + k, JSON.stringify(x)); w('me', 'Mãe'); w('ver', 9999); w('hideInstall', true); w('micExplained', true); w('newsQuiet', 1); localStorage.setItem('btp:lang', '"pt"'); });
  await p.goto(s.url); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await pronta(p); if (!ok(`${m}: começa na 108 publicada`, await p.evaluate(() => APP_VER === 108 && !!navigator.serviceWorker.controller))) return;
  const agora = Date.now() + desvio, R = [...D.days(5, agora - 3 * H), { k: 'sleep', type: 'nap', ts: agora - 3 * H, end: agora - 100 * MIN }, { k: 'temp', c: 36.8, ts: agora - 5 * H }].map((r, i) => ({ ...r, id: r.ts.toString(36).padStart(9, '0') + 'v' + i.toString(36), u: r.ts + 1000, by: 'Mãe' }));
  await p.evaluate(R => { setS({ name: 'Bebé', dob: '2026-10-05', meds: [{ id: 'm1', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }] }, true); const bs = new Set(); for (const r of R) { recs.set(r.id, r); bs.add(bucketOf(r)); } cache = {}; for (const b of bs) persist(b); render(true); }, R);
  await escolhe(p); const e0 = await escolhas(p), h0 = await hoje(p), n0 = await L.mem(p); await publica(p, s, L.APP, NOVA); const e1 = await escolhas(p), h1 = await hoje(p);
  ok(`${m}: as escolhas ficam gravadas iguais`, L.J(e0) === L.J(e1), [e0, e1]); prova(h0, h1, e1); ok(`${m}: nem um registo muda`, L.dif(n0, await L.mem(p)).nada); ok(`${m}: o arco não aparece sem ser pedido`, !h1.arco);
  await p.reload(); await pronta(p); ok(`${m}: depois de fechar e abrir, o mesmo ecrã`, L.J(await hoje(p)) === L.J(h1) && L.J(await escolhas(p)) === L.J(e0));
  await p.evaluate(() => { LS.set('see', []); }); if (m === 'escondidos') { const h = await hoje(p); ok(`${m}: tornar a mostrar traz tudo`, h.cartoes === 'feed,med,nappy,sleep,temp' && h.numeros && h.lista && h.proxima, h); }
  ok(`${m}: sem erros`, !errs.length, errs); await c.close();
}
const cenas = {
  async escondidos(x) {
    await cena(x, 'escondidos', p => esconde(p, ['nappy', 'nums', 'next', 'sleep']), (a, d, e) => { ok('escondidos: na 108 estavam escondidos', a.cartoes === 'feed,med,temp' && !a.numeros && !a.proxima, a); ok('escondidos: na 109 continuam escondidos, e os outros ficam', L.J([...e.see].sort()) === '["nappy","next","nums","sleep"]' && d.cartoes === 'feed,med,temp' && !d.numeros && !d.proxima && d.lista, d); });
    await cena(x, 'escondidos, os outros três', p => esconde(p, ['feed', 'temp', 'list']), (a, d) => ok('escondidos, os outros três: continuam escondidos', d.cartoes === 'med,nappy,sleep' && d.numeros && !d.lista && d.proxima, [a, d]));
  },
  simples: x => cena(x, 'simples', simples, (a, d, e) => ok('simples: continua simples: sem os números, a lista nem a estimativa, e com a ajuda urgente', e.simple === true && d.urgente && a.urgente && !d.numeros && !d.lista && !d.proxima && d.cartoes === 'feed,med,nappy,sleep,temp', [a, d])),
  madrugada: x => cena(x, 'madrugada', madrugada, (a, d, e) => ok('madrugada: continua no ecrã de madrugada, com «Sair» e sem separadores', e.dawn === true && a.sair && d.sair && a.madrugada && d.madrugada && !a.separadores && !d.separadores && d.cartoes === 'feed,med,nappy,sleep,temp', [a, d])),
  tudo: x => cena(x, 'tudo junto', async p => { await esconde(p, ['nappy', 'sleep']); await simples(p); await madrugada(p); }, (a, d, e) => ok('tudo junto: madrugada, simples e cartões escondidos, os três', e.dawn === true && e.simple === true && d.sair && d.madrugada && d.cartoes === 'feed,med,temp', [a, d]))
};
L.corre(cenas, async () => ({ b: await L.chromium.launch() }));
