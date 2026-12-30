'use strict';
/* Peças comuns dos ensaios da 108 (t108-versoes, t108-dois, t108-toques, t108-arranque, t108-historias). Só dados inventados.
   As versões antigas são as verdadeiras, tiradas da história do repositório (num clone sem história: git fetch --unshallow).
   Os dados novos estão escritos à mão, segundo docs/108-CONTRATO.md, secção 2: nada aqui chama código novo da app.
   APP=<pasta> corre contra outra cópia da 108. Se uma parte mudar o formato de um campo, muda-se aqui, num só sítio. */
const L = require('../t107/lib.js'), fs = require('fs'), os = require('os'), path = require('path'), { execSync } = require('child_process');
const { MIN, H } = L, DIA = 864e5, NOVA = 108;
const ORIGEM = { 104: ['c65c666', 'web'], 105: ['c65c666', 'web-beta'], 106: ['089e436', 'web-beta'], 107: ['879e3e5', 'web-beta'] };
let tmp = null; const lidas = {};
function versao(v) {
  if (!ORIGEM[v]) return L.APP; if (lidas[v]) return lidas[v];
  if (!tmp) { tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't108-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true })); }
  const d = path.join(tmp, 'v' + v), [c, pasta] = ORIGEM[v]; fs.mkdirSync(d); execSync(`git archive ${c} ${pasta} | tar -x -C "${d}"`, { cwd: L.RAIZ }); const w = path.join(d, pasta);
  if (!new RegExp(`APP_VER = ${v}\\b`).test(fs.readFileSync(path.join(w, 'extras.js'), 'utf8'))) throw new Error(`${c}:${pasta} não é a versão ${v}`); return lidas[v] = w;
}
// Os telemóveis imitados da 107 (hora mandada pelo ensaio, servidor de família imitado, rede só durante sync), com as versões acima
class Banco extends L.Banco { async tel(sv, v = NOVA, skew = 0) { this.S[v] = this.S[v] || await L.site(versao(v)); return super.tel(sv, v, skew); } }

// ---------- os dados do contrato ----------
const TEL_A = 'telemovela1', TEL_B = 'telemovelb2';
const TUR = { t1: { q: 'Mãe', a: '21:00', b: '03:00' }, t2: { q: 'Pai', a: '03:00', b: '08:00' } }, FO = { come: 'Biberão de 120 ml, sentado', dorme: 'Ao colo, com a luz apagada', acalma: 'Música baixinha' };
const ALG = { a1: { t: 'Proteína do leite', k: 'alergia', c: 'médico', d: '2026-12-01' }, a2: { t: 'Asma', k: 'doença', c: 'suspeita', d: '2026-12-10' } };
// settings.alg guarda uma chave por campo (a1_t, a1_k, a1_c, a1_d). plana: de { a1: { t, k, c, d } } para chaves; null apaga as quatro. junta: o contrário
const plana = o => Object.fromEntries(Object.entries(o).flatMap(([id, x]) => ['t', 'k', 'c', 'd'].filter(f => !x || x[f]).map(f => [id + '_' + f, x ? x[f] : null])));
const junta = a => { const o = {}; for (const [k, v] of Object.entries(a || {})) { const [, id, f] = /^(.*)_([tkcd])$/.exec(k); (o[id] = o[id] || {})[f] = v; } return o; };
const registos = agora => [
  { id: 's-1', k: 'sym', ts: agora - 20 * H, sy: ['tosse', 'nariz'], text: 'Tosse, nariz entupido', end: agora - 2 * H, by: 'Mãe' },
  { id: 's-2', k: 'sym', ts: agora - 3 * H, sy: ['colicas'], text: 'Cólicas', by: 'Pai' },
  { id: 's-3', k: 'sym', ts: agora - 4 * H, sy: ['outro'], text: 'Olho a lacrimejar "muito" <b>', by: 'Pai' },
  { id: 'n-1', k: 'note', ts: agora - 1 * H, tp: 1, pa: 'Mãe', text: 'Acordou às 02:40 e voltou a adormecer', by: 'Pai' }
];
const confirma = agora => [{ id: 'rc-' + TEL_A, k: 'q', x: 1, by: 'Mãe', em: agora - 5 * MIN, rc: { [TEL_B]: agora - 9 * MIN } }, { id: 'rc-' + TEL_B, k: 'q', x: 1, by: 'Pai', em: agora - 4 * MIN, rc: { [TEL_A]: agora - 5 * MIN } }];
const definicoes = () => JSON.parse(JSON.stringify({ tur: TUR, fo: FO, alg: plana(ALG), shift: '' }));
// grava-os num telemóvel, pela gravação comum da app (put e setS), que existe desde a 104
const escreve = (p, no, agora) => no(p, ([R, s]) => { setS(s, true); for (const r of R) put(r, true); render(true); }, [[...registos(agora), ...confirma(agora)], definicoes()]);
const NOVOS = { sym: ['sy', 'end', 'text'], note: ['tp', 'pa', 'text'], q: ['x', 'em', 'rc'], settings: ['tur', 'fo', 'alg'] };
const ids = [...registos(0), ...confirma(0)].map(r => r.id).concat('settings');
// só os campos novos de cada registo do contrato, para comparar antes e depois
const campos = R => Object.fromEntries(R.filter(r => ids.includes(r.id)).map(r => [r.id, Object.fromEntries(NOVOS[r.k].map(k => [k, r[k]]))]));
// ---------- tocar como uma pessoa ----------
// Procura pelo texto ou nome acessível, nunca por nomes internos; com uma folha aberta, só nela. campo: um campo de escrever em vez de um botão.
const LISTA = `(campo => { const f = document.body.classList.contains('open') && document.querySelector('#sheet') || document.body, q = campo ? 'input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea,select' : 'button,a[href],[role=button],[role=tab],[role=switch],summary,label:has(input[type=checkbox]),label:has(input[type=radio]),li[data-a],div[data-a]';
  const nome = e => { const l = campo && (e.labels && e.labels[0] || e.closest('label')); return ((e.getAttribute('aria-label') || '') + ' ' + (campo ? (l ? l.innerText : '') + ' ' + (e.placeholder || '') : e.innerText)).replace(/[\\u2060\\u200b]/g, '').replace(/\\s+/g, ' ').trim(); };
  return [...f.querySelectorAll(q)].filter(e => e.checkVisibility({ checkVisibilityCSS: true }) && !e.disabled && !(e.matches('div[data-a]') && e.dataset.a === 'close')).map(e => [e, nome(e)]).filter(x => x[1]); })`;
const nomes = (p, campo) => p.evaluate(`${LISTA}(${!!campo}).map(x => x[1].slice(0, 90))`);
async function acha(p, re, campo) { const h = await p.evaluateHandle(`(() => { const re = new RegExp(${JSON.stringify(re.source)}, ${JSON.stringify(re.flags)}), l = ${LISTA}(${!!campo}).filter(x => re.test(x[1])); return l.length ? l[0][0] : null; })()`); return h.asElement(); }
// O ecrã parou quando acabaram as animações com fim; as que não têm fim (a lua, o anel) não contam.
const parou = p => p.evaluate(async () => { for (let i = 0; i < 20; i++) { const a = document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().endTime < 3000); if (!a.length) break; await Promise.all(a.map(a => a.finished.catch(() => { }))); } await new Promise(k => requestAnimationFrame(() => requestAnimationFrame(k))); });
// Um toque. Devolve se foi preciso deslizar para ver o botão. A app ignora um segundo toque no mesmo sítio logo a seguir: quem chama usa botões diferentes.
async function toca(p, re, { campo = false, espera = 2000 } = {}) {
  let desliza = false; const ate = Date.now() + espera, pega = async () => { let e; do { await parou(p); e = await acha(p, re, campo); if (!e) await p.waitForTimeout(30); } while (!e && Date.now() < ate); if (!e) { const x = new Error(`não há ${campo ? 'um campo' : 'um botão'} ${re} à vista. Há: ${(await nomes(p, campo)).slice(0, 40).join(' | ')}`); x.falta = true; throw x; } return e; };
  for (let fim = 0; ;) {
    const e = await pega(); fim = fim || Date.now() + 6000; desliza = await e.evaluate(e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, c = r.top >= 0 && r.bottom <= innerHeight && document.elementFromPoint(x, y); if (c && (e.contains(c) || c.contains(e))) return false; e.scrollIntoView({ block: 'center', behavior: 'instant' }); return true; }) || desliza;
    await p.evaluate(() => { if (window.__t) window.__t += 1000; }); // com a hora parada pelo ensaio, a app tomava o toque seguinte por um duplo toque
    await p.evaluate(() => { window.__tocou = 0; if (!window.__conta) { window.__conta = 1; addEventListener('click', () => { window.__tocou++; }, true); } });
    try { await e.click({ timeout: Math.max(200, Math.min(1500, fim - Date.now())) }); break; } catch (x) { if (await p.evaluate(() => window.__tocou).catch(() => 0)) break; /* o toque chegou, a resposta é que tardou: outro toque já caía no que o primeiro abriu */ if (Date.now() >= fim) { const o = await e.evaluate(e => { const r = e.getBoundingClientRect(), c = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return c ? (c.id || c.className || c.tagName) + ': ' + (c.innerText || '').slice(0, 60) : 'fora do ecrã'; }).catch(() => 'o botão já não existe'); throw new Error(`o toque em ${re} não chegou ao botão em 6 s; no sítio dele está ${o}`); } } // (o ecrã foi desenhado de novo, ou voltou acima, entre olhar e tocar: procura-se e desliza-se outra vez, dentro dos mesmos 6 s; a rapidez mede-se em t108-toques.js, não aqui)
  }
  await parou(p); return desliza;
}
// Leva o telemóvel até um ecrã ou folha onde o botão exista, sem lhe tocar: Hoje, Mais registos, Bebé, Diário e cada entrada de Mais. Devolve os toques gastos.
async function procura(p, re, campo) {
  const inicio = async () => { for (let i = 0; i < 3 && await acha(p, /^(Fechar|Esconder|Cancelar)$/) && await p.evaluate(() => document.body.classList.contains('open')); i++) await toca(p, /^(Fechar|Esconder|Cancelar)$/); await toca(p, /^Hoje$/); }; if (await acha(p, re, campo)) return 0;
  const VIAS = [[], [/^Fralda/], [/^Refeição/], [/^Temperatura/], [/^Mais registos/], [/^Mais registos/, /^Registo de outra hora/], [/^Bebé$/], [/^Bebé$/, /^Saúde/], [/^Bebé$/, /^Quando procurar ajuda/], [/^Diário$/], ...['Família e partilha', 'Perfil do bebé', 'Este telemóvel', 'Cores da app', 'Lembretes e medicação', 'Módulos', 'Dados e privacidade', 'Ajuda'].map(x => [/^Mais e definições/, new RegExp('^' + x)])];
  for (const v of VIAS) { await inicio(); let bem = true; for (const x of v) try { await toca(p, x, { espera: 500 }); } catch (e) { if (!e.falta) throw e; bem = false; break; } if (bem) { await parou(p); if (await acha(p, re, campo)) return v.length; } }
  await inicio(); const x = new Error(`o botão ${re} não está em nenhum ecrã principal`); x.falta = true; throw x;
}
async function escreveEm(p, re, val) { const d = await toca(p, re, { campo: true }), e = await acha(p, re, true); await e.fill(val); return d; }
module.exports = { ...L, versao, Banco, DIA, NOVA, TEL_A, TEL_B, TUR, FO, ALG, plana, junta, registos, confirma, definicoes, escreve, campos, ids, nomes, acha, parou, procura, toca, escreveEm };
