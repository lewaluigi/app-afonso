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
for (const w of 'pode podem posso pessoas pessoa tempo vida quero parte trabalho durante nome falar falou fala caso todas mulher homem momento verdade lugar algo conta gente semana jogo musica agua numero dinheiro escola frente mesma preciso precisa precisamos sair problema centro deixar deixou filme importante geral exemplo falta favor causa medo ajuda ajudar amigo amiga amigos chegar chegou foto fotos ponto possivel quiser rede gosto gosta maneira dificil facil empresa internet veja base demais especial pensar pensei diferente aconteceu encontrar passa voltar voltou minutos segundos papel caminho carro festa novo nova vista alto levar levou leva entrar junto ideia livre situacao amanha acontece valor comprar comprei encontro mensagem palavra parar pergunta tentar assunto conseguir consegui consegue houve longe vontade colocar acima abaixo perder conhecer mostrar pedir pediu boca canal contar chefe resposta mostra hospital clinica consultorio urgencia urgencias centro doutor doutora senhor senhora enfermeira enfermeiro medico medica pediatra farmacia fomos foram viu viram ver vi disseram mandou manda mandar liga ligou ligar telefone telefonou telemovel arroba email mail morada numero rua casa praia porta chamar chama chamou banco cabelo entrada saida chave roupa mesa horario buscar trouxe trazer guardar guarda pagar pagou saiu veio vieram vinha ouvir ouvi esperar espera sabado domingo segunda terca quarta quinta sexta feira janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro natal'.split(' ')) NP_FILL.pt.add(w);
// First names, surnames and places of Portugal and Brazil: never kept, wherever they are said
const NP_NOMES = new Set(('abel adelaide adelino adriana adriano afonso agostinho aida alberto alda alexandra alexandre alfredo alice alicia alvaro amadeu amalia amelia ana anabela andre andreia angela angelina angelo anibal anita antonia antonio armando arminda armindo arnaldo artur augusto aurora baltazar barbara bartolomeu beatriz belmiro benedita benjamim benjamin bento bernardo bia bianca branca bruna bruno caetana caetano camila candida carla carlos carlota carminda carolina catarina cecilia celeste celia celina cesar clara clarice claudia claudio clementina conceicao constanca corina cristiana cristiano cristina custodio daniel daniela dario david davi debora delfim diana dina dinis diogo domingos duarte dulce edgar edite eduarda eduardo elena elisa elisabete elsa elvira ema emanuel emilia emilio enzo ernesto estela ester eugenia eva fabiana fabio fatima felicidade felipe felisberto fernanda fernando filipa filipe filomena flavia flavio flor francisca francisco frederica frederico gabriel gabriela gaspar gil gilberto gisela gloria goncalo graca graciete guida guilherme guilhermina gustavo heitor helder helena helia henrique hermenegildo hermengarda hermínia herminia horacio hugo humberto ilda ines inacio irene iris isabel isabela isadora isaura ivo ivone jaime jeronimo jessica joana joao joaquim joaquina joel jorge jose josefa josefina julia juliana juliano julio justina lara laura laurinda leandro leonardo leonel leonor lia lidia liliana lina lorena lourdes lourenco lucas lucia luciana luciano lucio luis luisa luiz luiza luna madalena mafalda manel manuel manuela mara marcela marcelo marcia marcio marco marcos margarida maria mariana marilia marina mario marisa marlene marta martim martinha martinho mateus matias matilde mauricio mauro maximiliano mel melissa mia micaela miguel mila mirela miriam monica nadia narciso natalia nelson neuza nicolas nicole nelia noemia noah nuno octavio odete ofelia olga olivia orlando oscar osvaldo otavio palmira pamela patricia patricio paula paulo pedro pilar rafael rafaela ramiro raquel raul rebeca regina renata renato ricardo rita roberto rodrigo rogerio romeu rosalia rosana rosaria rosario rosalina rosinda rui ruben salome salomao salvador samuel sandra santiago sara sebastiao serafim sergio silvana silvia silvio simao simone sofia sonia soraia susana tania telmo teresa tiago timoteo tomas tome valentim valentina valeria vanessa vasco vera veronica vicente victor vitor violeta virgilio viriato vitoria wilson xavier yara zeca zeferino zelia zulmira zulmiro ' +
  'abreu aguiar albuquerque almeida alves amaral amorim andrade antunes araujo assuncao azevedo baptista batista barbosa barros barroso bastos borges botelho braga brandao brito cabral caldeira camacho campos cardoso carneiro carvalho castro coelho cordeiro correia costa coutinho couto cruz cunha damasio dias domingues esteves faria fernandes ferraz ferreira figueiredo fonseca franco freire freitas furtado galvao garcia gaspar gomes goncalves gouveia guedes guerra guerreiro guimaraes jesus lacerda leal leitao leite lemos lima lobo lopes loureiro lourenco macedo machado maia magalhaes marques martins mascarenhas matias matos medeiros melo mendes mendonca menezes mesquita miranda monteiro morais moreira mota moura nascimento neto neves nobre nogueira nunes oliveira pacheco paiva parreira pascoal peixoto pereira pimentel pinheiro pinho pinto pires portela prates queiros quintela ramalho ramos rebelo reis resende ribeiro rocha rodrigues saldanha salgado salgueiro salvador sampaio santana santos saraiva seabra sequeira serrano silva silveira simoes soares sousa souza tavares teixeira teles torres trindade valente varela vasconcelos vaz veloso ventura vieira vilar ' +
  'abrantes agueda albufeira alcobaca alentejo algarve almada amadora amarante aveiro barcelos barreiro beja braganca brasil brasilia caldas caminha cantanhede cascais chaves coimbra covilha elvas espinho estoril evora fafe faro fatima felgueiras figueira funchal fundao gaia gondomar gondoma guarda lagos lamego leiria lisboa loule loures lousa lousada mafra maiorca mangualde matosinhos mirandela montijo nazare obidos odivelas oeiras olhao ovar palmela penafiel peniche pombal portalegre portimao porto portugal povoa recife santarem seixal sesimbra setubal sintra tavira tomar tondela trofa valongo viana viseu vizela').split(/\s+/).filter(w => w.length > 2 && !/^(?:leite|neto|caminha|pinto|ponto|guarda|coelho|carneiro|lobo|cruz|reis|costa|serra)$/.test(w))); // (words of every day that are also surnames)
// is it (or may it be) a person, a place or an address? The word is not kept then: better to lose a word than to keep a name
const NP_ANTES = /^(o|a|os|as|ao|aos|do|da|dos|das|de|em|no|na|para|com|pelo|pela|dona|dom|sr|sra|senhor|senhora|menino|menina|doutor|doutora|dr|dra|enfermeir[oa]|professora?|educadora|tio|tia|primo|prima|avo|padrinho|madrinha|mano|mana|irmao|irma|vizinh[oa]|amig[oa]|hospital|clinica|creche|escola|rua|praia|cidade|santo|santa|sao|arroba|ponto|chama-se)$/;
function npName(L, F, i) {
  const f = F[i], V = lgVoc(L); if (/[@./\\]/.test(f) || f.length > 24 || NP_NOMES.has(f) || F.slice(Math.max(0, i - 3), i + 4).includes('arroba')) return true;
  if (!(i === 0 || NP_ANTES.test(F[i - 1]) || NP_NOMES.has(F[i - 1]) || /^(?:deu|foi|esta|estava|disse|diz|viu|veio|chegou|tem|teve|ficou|mudou|fez|pegou|trouxe|levou)$/.test(F[i + 1] || ''))) return false;
  if (/(?:cao|coes|mentos?|dades?|agem|agens)$/.test(f)) return false; // a common noun by its ending
  // almost one of the app's own words: a word misheard, and that is what this list is for
  const far = (a, b) => { let d = Array.from({ length: b.length + 1 }, (_, j) => j); for (let x = 1; x <= a.length; x++) { const n = [x]; for (let y = 1; y <= b.length; y++) n[y] = Math.min(d[y] + 1, n[y - 1] + 1, d[y - 1] + (a[x - 1] === b[y - 1] ? 0 : 1)); d = n; } return d[b.length]; };
  return !(f.length >= 5 && V.act.some(v => v.length >= 5 && v[0] === f[0] && Math.abs(v.length - f.length) <= 2 && far(v, f) <= (f.length >= 7 ? 2 : 1)));
}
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
  const L = lgL(), V = lgVoc(L), lc = lgLc(L), FN = typeof VF_FUN === 'object' ? VF_FUN[lc] || new Set() : new Set(), FI = NP_FILL[lc] || new Set(), P = cxPrivate(true), U = new Set(un.map(x => x.f)), F = String(text || '').split(/\s+/).filter(Boolean).map(npBare);
  const num = f => /\d/.test(f) || NP_NUM.test(f), keep = f => U.has(f) || L.left.test(f) || L.right.test(f) || FI.has(f) || FN.has(f) || V.all.has(f) || !!lgKindW(L, f);
  return String(text || '').split(/\s+/).filter(Boolean).map((w, i) => { const f = F[i]; return !f ? w : num(f) || f === 'um' && (num(F[i - 1] || '') || num(F[i + 1] || '')) ? '#' : NP_NOMES.has(f) && !lgKindW(L, f) || U.has(f) && npName(L, F, i) ? '…' : P.has(w.toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '')) && !V.all.has(f) && !FI.has(f) || !keep(f) ? '…' : w; }).join(' ').replace(/(… ?){2,}/g, '… ').slice(0, 300);
}
const npGet = () => { try { const v = JSON.parse(localStorage.getItem(NP_KEY)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
// after a dictation, when the phone has nothing else to do
function npNote(text, o) {
  try {
    const P = cxPrivate(true), T = String(text || '').split(/\s+/).filter(Boolean), [a, z] = o && o.part || [0, 1e9];
    // a capital letter in the middle of a sentence is a name the app does not know (a cousin, a street): never kept
    const name = x => /^\p{Lu}/u.test(x.w) && x.i > 0 && !/[.!?…]$/.test(T[x.i - 1]);
    const L0 = lgL(), F = T.map(npBare), un = npUnused(text, o).filter(x => x.i >= a && x.i < z && !/\d/.test(x.f) && !NP_NUM.test(x.f) && x.f.length >= 3 && !P.has(x.w.toLowerCase()) && !name(x) && !npName(L0, F, x.i)); if (!un.length) return [];
    const fr = npAnon(text, un), M = npGet(), t = Date.now();
    for (const x of un) { const k = LANG + ':' + x.f, m = M[k] || { w: x.w.toLowerCase(), l: LANG, n: 0, fr: [] }; m.n++; m.t = t; m.mt = [...new Set(String(m.mt || '').split(' + ').concat(o && o.engine || '').filter(Boolean))].slice(-4).join(' + '); if (!m.fr.includes(fr)) m.fr = m.fr.concat(fr).slice(-3); M[k] = m; }
    // full: the ones said most stay, and a third of the room is for the latest, so that a new word can grow
    let L = Object.entries(M).sort((a, b) => b[1].n - a[1].n || b[1].t - a[1].t); if (L.length > NP_MAX) { const k = Math.round(NP_MAX * 2 / 3), top = L.slice(0, k), rest = L.slice(k).sort((a, b) => b[1].t - a[1].t).slice(0, NP_MAX - k); L = top.concat(rest); }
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
    <p class="mute" style="margin-top:0">As palavras que disseste e que a app não usou em nenhum registo, com a frase sem os números nem os nomes que a app reconhece. Lê a lista antes de a enviares a alguém. Só saem daqui se tocares em Copiar.</p>
    ${L.length ? `<div class="row"><button class="btn pri" style="flex:1" data-a="npcopy">Copiar</button><button class="btn" data-a="npclear">Esvaziar</button></div>
    <ul class="cx" id="npl">${L.slice(0, 100).map(x => `<li><div class="t" data-notr><b>${esc(x.w)}</b> ×${x.n}</div>${x.fr.slice(-1).map(f => `<div class="s" data-notr>${esc(f)}</div>`).join('')}</li>`).join('')}</ul>` : '<p class="empty">Nenhuma palavra por perceber.</p>'}`);
}
