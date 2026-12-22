'use strict';
/* Palavras não percebidas (version 105): the words of a dictation that made no difference. Not a repair, not a record,
   not a known filler. They go, with the sentence made anonymous, to the "caixa negra" and to a list by frequency in
   Mais › Ajuda, for the person to copy when they want; each list becomes tests (tests/voz/conjuntos/reais.txt).
   Nothing leaves the phone without a tap. A word that is in the family's records or names is never kept. */
const NP_KEY = CX_KEY.replace('caixa', 'npal'), NP_MAX = 300;
// what people say around the records and that is not a record: never "não percebida"
const NP_FILL = {
  pt: new Set(('a ao aos aas as assim ainda agora ah ai ali alguem algum alguma alguns alem alias antes aquela aquele aquilo aqui ate bem bom boa bebe menina menino miudo miuda pequeno pequena pequenino pequenina cada ca ca certo claro coisa coisas com como coitadinho coitadinha coitado connosco contigo comigo creio cuidado da das dai de dela dele deles delas depois desde dessa desse desta deste deve devo dia dias disse dizer do dos dois duas e eh ela ele eles elas em entao entretanto era eram essa esse esta estar estamos estao estas estava estavamos estavam este esteve estive estou eu faz fazer fez feito ficou ficar fica foi for foram fui filha filho graças gracas ha hã han hein hoje ia ir ir-se isso isto ja la lá lhe lhes logo mais mal manha mas me meia meio melhor mesmo meu minha mim mimos mui muito muita muitos na nao nada nas nem nenhum nenhuma nessa nesse nesta neste ninguem no nos nossa nosso num numa nunca o obrigado obrigada ok olha onde ontem ora os ou outra outro outros outras outravez para parece pelo pela pelas pelos pena perto pois ponho por porque portanto pouco pouca poucos bocadinho bocado pra praticamente primeiro primeira pronto pronta pronto prontos pus quando quanto quase que quem quer queria quis sabe saber se sei sem sempre sentido ser seu si sim sido so sobre sua ta tal tambem tanto tao tas te tem temos tenho ter teu teve tinha tipo tirar toda todo todos tudo tua tu um uma umas uns vai vamos vao ve ver vez vezes viu vou voltou volta zinho vá va eh pa pah epa olhe olha entao amor querida querido meuamor filhota filhote mae pai avo avó avô papa mama tio tia nossa senhora deus gracas espera esperem esperar deixa deixa-me deixe acho achar achei acha bastante apenas enfim calma cedo tarde noite madrugada tarde almoco jantar lanche casa cama berco sofa quarto sala rua fora dentro cima baixo lado lados perna colo braços bracos maos mao cabeca coisinha bonito bonita lindo linda contente satisfeito satisfeita feliz rica rico santo santa toda inteiro inteira completa completo seguida seguinte ultima ultimo proxima proximo mundo normal normalmente anda andar andou andava correu corre dar deu dei demos dava dado tomar toma tomou comecou começa começou acabou acabar acabei parou continua continuou passou passar passado passada pouquinho nadinha tantinho cerca volta aproximadamente mais menos uns picos tal pouco certa certo exatamente talvez provavelmente').normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/))
};
const NP_NUM = /^(dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|quatorze|catorze|quinze|dez[ae]sseis|dez[ae]ssete|dezoito|dez[ae]nove|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|cem|cento|duzentos|trezentos|mil)$/;
const npBare = w => String(w || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
const npSig = rs => rs.filter(r => !r._unk).map(r => [lgRecKind(r), Math.round((r.ts || 0) / 6e4), Math.round((r.end || 0) / 6e4), JSON.stringify(lgVals(r)), r.k === 'note' || r.k === 'sym' ? npBare(r.text || r.name || '').replace(/[^a-z0-9]/g, '') : '', r._hq ? 1 : 0].join('|')).sort().join('\n');
// the kind a word names, also in its spoken form ("leitinho", "mudei-lhe")
function npKind(L, lc, raw, w) {
  const k = lgKindW(L, w); if (k || lc !== 'pt') return k; const v = npBare(typeof ptFala === 'function' ? ptFala(raw) : w);
  return lgKindW(L, v) || lgKindW(L, v.replace(/-(?:lhe|lhes|me|se|o|a|os|as|lo|la|no|na)$/, '')) || (/^(?:mud|troc)(?:ei|ou|amos)/.test(v) ? 'nappy' : null);
}
// The words of a text no record used. o: { talk, now, max: how many words may cost a reading of the text }
function npUnused(text, o) {
  o = o || {}; const now = o.now || Date.now(), ctx = o.talk ? { talk: true } : undefined, L = lgL(), lc = lgLc(L), V = lgVoc(L), FN = typeof VF_FUN === 'object' ? VF_FUN[lc] || new Set() : new Set(), FI = NP_FILL[lc] || new Set();
  const plan = t => { try { return (ctx ? lgPlan(t, now, ctx) : lgPlan(t, now)).recs; } catch (e) { return []; } };
  const W = String(text || '').split(/\s+/).filter(Boolean), R = plan(W.join(' ')), S0 = npSig(R), kinds = new Set(R.filter(r => !r._unk).map(lgRecKind));
  // the words that stay as text in a note or a symptom are used
  const said = new Set(R.filter(r => !r._unk).flatMap(r => String([r.text, r.food, r.name, r.note, r.dose].filter(Boolean).join(' ')).split(/\s+/).map(npBare)));
  const out = []; let left = o.max || 40;
  W.forEach((raw, i) => {
    const w = npBare(raw); if (!w || w.length < 2 && !/\d/.test(w) || said.has(w)) return; const num = /\d/.test(w);
    if (!num && (FI.has(w) || FN.has(w) || L.fillers.test(w) || LG_HES.test(w) || LG_LINK.test(w) || L.then.test(w))) return;
    const kind = !num && npKind(L, lc, raw, w); if (kind && (kinds.has(kind) || /^(weight|height)$/.test(kind) && kinds.has('growth') || [...kinds].some(k => k === 'feed' || kind === 'feed' && /^(breast|bottle|solid)$/.test(k)))) return;
    // a word of the app's lists that is not an action ("mama", "lado", "graus"): used when there is any record
    if (!num && !kind && kinds.size && V.all.has(w)) return;
    if (left-- <= 0) return;
    if (npSig(plan(W.filter((x, k) => k !== i).join(' '))) !== S0) return;
    out.push({ i, w: raw.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''), f: w });
  });
  return out;
}
// The sentence with nobody in it: words of the app's lists and small words stay, the ones not understood stay, numbers
// become #, everything else (names, places, whatever was being talked about) becomes "…".
function npAnon(text, un) {
  const L = lgL(), V = lgVoc(L), lc = lgLc(L), FN = typeof VF_FUN === 'object' ? VF_FUN[lc] || new Set() : new Set(), FI = NP_FILL[lc] || new Set(), P = cxPrivate(true), U = new Set(un.map(x => x.f));
  const num = f => /\d/.test(f) || NP_NUM.test(f), keep = f => U.has(f) || L.left.test(f) || L.right.test(f) || FI.has(f) || FN.has(f) || V.all.has(f) || !!lgKindW(L, f);
  return String(text || '').split(/\s+/).filter(Boolean).map(w => { const f = npBare(w); return !f ? w : num(f) ? '#' : P.has(w.toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '')) && !V.all.has(f) && !FI.has(f) || !keep(f) ? '…' : w; }).join(' ').replace(/(… ?){2,}/g, '… ').slice(0, 300);
}
const npGet = () => { try { const v = JSON.parse(localStorage.getItem(NP_KEY)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
// after a dictation, when the phone has nothing else to do
function npNote(text, o) {
  try {
    const P = cxPrivate(true), T = String(text || '').split(/\s+/).filter(Boolean), [a, z] = o && o.part || [0, 1e9];
    // a capital letter in the middle of a sentence is a name the app does not know (a cousin, a street): never kept
    const name = x => /^\p{Lu}/u.test(x.w) && x.i > 0 && !/[.!?…]$/.test(T[x.i - 1]);
    const un = npUnused(text, o).filter(x => x.i >= a && x.i < z && !/\d/.test(x.f) && x.f.length >= 3 && !P.has(x.w.toLowerCase()) && !name(x)); if (!un.length) return [];
    const fr = npAnon(text, un), M = npGet(), t = Date.now();
    for (const x of un) { const k = LANG + ':' + x.f, m = M[k] || { w: x.w.toLowerCase(), l: LANG, n: 0, fr: [] }; m.n++; m.t = t; m.mt = o && o.engine || ''; if (!m.fr.includes(fr)) m.fr = m.fr.concat(fr).slice(-3); M[k] = m; }
    const L = Object.entries(M).sort((a, b) => b[1].n - a[1].n || b[1].t - a[1].t).slice(0, NP_MAX);
    try { localStorage.setItem(NP_KEY, JSON.stringify(Object.fromEntries(L))); } catch (e) { }
    cx('VOZ-114', { pal: un.length, w: un.map(x => x.w.toLowerCase()).slice(0, 12).join(', '), fr, motor: o && o.engine || '' }); return un;
  } catch (e) { cxE('JS-001', e); return []; }
}
// A long talk is looked at in pieces of 40 words, with 10 more on each side for the meaning, one piece at a time: the
// phone never stops for it. Only Portuguese, where the words around a record are known (NP_FILL).
function npLater(text, o) {
  if (!NP_FILL[lgLc(lgL())]) return; const W = String(text || '').split(/\s+/).filter(Boolean), idle = f => typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 1500), lang = LANG;
  let k = 0; const step = () => { if (k >= W.length || LANG !== lang) return; const from = Math.max(0, k - 10), n = Math.min(40, W.length - k); npNote(W.slice(from, k + n + 10).join(' '), { ...o, part: [k - from, k - from + n] }); k += n; if (k < W.length) idle(step); };
  idle(step);
}

// ---------- Mais › Ajuda › Palavras não percebidas ----------
const npList = () => Object.values(npGet()).sort((a, b) => b.n - a.n || b.t - a.t);
function npText() { const L = npList(); return `Palavras não percebidas · Versão ${APP_VER} · ${L.length}\n` + L.map(x => `${x.n}× ${x.w} · ${x.l} · ${x.mt || '?'}\n` + x.fr.map(f => '   ' + f).join('\n')).join('\n'); }
function npSheet() {
  const L = npList();
  openSheet(`<h3>Palavras não percebidas<button class="btn sm" data-a="close">Fechar</button></h3>
    <p class="mute" style="margin-top:0">As palavras que disseste e que a app não usou em nenhum registo, com a frase sem nomes nem números. Só saem daqui se tocares em Copiar.</p>
    ${L.length ? `<div class="row"><button class="btn pri" style="flex:1" data-a="npcopy">Copiar</button><button class="btn" data-a="npclear">Esvaziar</button></div>
    <ul class="cx" id="npl">${L.slice(0, 100).map(x => `<li><div class="t" data-notr><b>${esc(x.w)}</b> ×${x.n}</div>${x.fr.slice(-1).map(f => `<div class="s" data-notr>${esc(f)}</div>`).join('')}</li>`).join('')}</ul>` : '<p class="empty">Nenhuma palavra por perceber.</p>'}`);
}
