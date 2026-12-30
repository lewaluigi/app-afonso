'use strict';
/* Languages and countries.
   The app is written in European Portuguese. Other languages are applied when text reaches the screen:
   each language file maps a Portuguese sentence (with {a} {b} placeholders for the parts that vary)
   to its translation. Anything without a translation stays in Portuguese.
   The country (from the phone's time zone, or chosen in Settings) sets the emergency numbers. */
const DEMO = /[?&]demo=1/.test(location.search);
// The demonstration lives in its own keys ("btd:") and changes nothing else of the phone (what it may not do: DEMO_OFF, extras.js). They go away when the real app opens; and
// in the demonstration, when the made-up records are more than 12 hours old (or of the future, or from the 108, which did not
// write when), so that it always shows today (T-109c). demoSeed() (extras.js) writes them again, with the time.
const demoOld = () => { try { const t = +localStorage.getItem('btd:demoAt'), a = Date.now() - t; return !(t > 0 && a >= 0 && a <= 12 * 36e5); } catch (e) { return false; } };
if (!DEMO || demoOld()) try { for (const k of Object.keys(localStorage)) if (k.startsWith('btd:')) localStorage.removeItem(k); } catch (e) { }
// Each baby is a separate profile with its own storage prefix (bt:, bt2:, bt3:...), records and family.
const LS_BASE = /\/beta\//.test(location.pathname) ? 'btb' : 'bt';
let PROFILE = ''; try { PROFILE = localStorage.getItem(LS_BASE + 'p:cur') || ''; } catch (e) { } if (!/^[2-9]$/.test(PROFILE)) PROFILE = '';
try { const l = JSON.parse(localStorage.getItem(LS_BASE + 'p:list')); if (Array.isArray(l) && l.length && l.every(x => x === '' || /^[2-9]$/.test(x)) && !l.includes(PROFILE)) PROFILE = l[0]; } catch (e) { } // a baby that was removed, the first one too, is never opened again: the first of the list is
const LS_PRE = DEMO ? 'btd:' : LS_BASE + PROFILE + ':';
const lsRaw = (k, d) => { try { const v = localStorage.getItem(LS_PRE + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
/* The colours of the first instant, before temas.js and app.js arrive: the theme of this phone and whether it is night, so
   that the page is never painted first in other colours (T-107c). This file is the only one that
   holds the first painting (blocking="render" in index.html). temas.js (thApply) and app.js (applyTheme) say it again later. */
try {
  const E = document.documentElement, pre = DEMO ? 'btd:' : LS_BASE + 'p:'; let c = ''; try { c = JSON.parse(localStorage.getItem(pre + 'cor')); } catch (e) { }
  E.dataset.cor = typeof c === 'string' && /^[a-z]{3,12}$/.test(c) ? c : 'lavanda';
  const m = lsRaw('theme', 'auto'), h = new Date().getHours(), n = m === 'night' || m !== 'day' && (h >= 21 || h < 7);
  E.dataset.theme = n ? 'night' : 'day'; E.toggleAttribute('data-deep', n && h < 5 && !!lsRaw('deep', true)); if (lsRaw('dawn', false) === true && lsRaw('viewer', false) !== true) E.setAttribute('data-dawn', '');
} catch (e) { }
const LANGS = { pt: 'Português (Portugal)', 'pt-BR': 'Português (Brasil)', en: 'English', es: 'Español', fr: 'Français' };
function autoLang() { const n = (navigator.language || 'pt').toLowerCase(); return n === 'pt-br' ? 'pt-BR' : n.startsWith('pt') ? 'pt' : n.startsWith('es') ? 'es' : n.startsWith('fr') ? 'fr' : 'en'; }
// The language belongs to the phone, not to a baby: one key for every profile. Choices saved per baby by earlier
// versions are folded into it once (the open baby's choice wins) and the per-baby keys are removed.
const LANG_KEY = LS_BASE + 'p:lang';
(function langMigrate() {
  if (DEMO) return;
  try {
    const re = new RegExp('^' + LS_BASE + '[2-9]?:lang$'), old = Object.keys(localStorage).filter(k => re.test(k)); if (!old.length) return;
    const cur = localStorage.getItem(LS_BASE + PROFILE + ':lang'), v = cur != null ? cur : localStorage.getItem(LANG_KEY) == null ? localStorage.getItem(old[0]) : null;
    if (v != null) localStorage.setItem(LANG_KEY, v);
    old.forEach(k => localStorage.removeItem(k));
  } catch (e) { }
})();
// (the demonstration starts in the language of the phone; one chosen there is only of there)
const langGet = () => { try { const d = DEMO ? localStorage.getItem('btd:lang') : null, v = d != null ? d : localStorage.getItem(LANG_KEY); return v == null ? 'auto' : JSON.parse(v); } catch (e) { return 'auto'; } };
const langSet = v => { try { localStorage.setItem(DEMO ? 'btd:lang' : LANG_KEY, JSON.stringify(v)); } catch (e) { } };
let LANG = (() => { const s = langGet(); return LANGS[s] ? s : autoLang(); })();
const I18N = {}, KB_L = {}, Q_L = {};
document.documentElement.lang = LANG === 'pt' ? 'pt-PT' : LANG;
// index.html has it in Portuguese; this is the first file to run, and the other files may still be on their way
{ const o = document.querySelector && document.querySelector('#opening'), T = { 'pt-BR': 'Abrindo… Os registros estão salvos neste celular.', en: 'Opening… Your entries are safe on this phone.', es: 'Abriendo… Los registros están guardados en este móvil.', fr: 'Ouverture… Les notes sont conservées sur ce téléphone.' }; if (o && T[LANG]) o.textContent = T[LANG]; }

// ---------- sentence translation ----------
let trExact = null, trPat = null; const trCache = new Map();
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function trBuild() {
  trExact = new Map(); trPat = [];
  const d = I18N[LANG] || {};
  for (const k in d) {
    if (!k.includes('{')) { trExact.set(k, d[k]); continue; }
    const names = []; const re = '^' + k.split(/(\{[a-z]\})/).map(p => /^\{[a-z]\}$/.test(p) ? (names.push(p[1]), p[1] === 'n' || p[1] === 'm' ? '(\\d+(?:[.,]\\d+)?\u2060?)' : '(.+?)') : reEsc(p)).join('') + '$';
    trPat.push([new RegExp(re, 's'), names, d[k], k.length, !/[A-Za-zÀ-ÿ]{2}/.test(k.replace(/\{[a-z]\}/g, ''))]);
  }
  trPat.sort((a, b) => b[3] - a[3]);
}
// Brazilian Portuguese: vocabulary and spelling adapted from the European text.
const BR = [[/\bcontigo\b/g, 'com você'], [/\blixívia/g, 'água sanitária'], [/\bdisseres\b/g, 'disser'], [/\bescolheres\b/g, 'escolher'], [/\bescreveres\b/g, 'escrever'], [/\bguardares\b/g, 'salvar'], [/\bConfere antes de guardar\b/g, 'Confira antes de salvar'], [/\bA decorrer\b/g, 'Em andamento'], [/\bA perceber…/g, 'Entendendo…'], [/\bLiga-te a\b/g, 'Conecte-se a'], [/\bdesliga a opção/g, 'desative a opção'], [/\bdescarregares\b/g, 'baixar'], [/\bDescarreg(ar|ado|ada|ados|adas|a)\b/g, 'Baix$1'], [/\bdescarreg(ar|ado|ada|ados|adas|a)\b/g, 'baix$1'], [/\bescreves\b/g, 'escreve'], [/\bdizes\b/g, 'diz'], [/\bquiseres\b/g, 'quiser'], [/\bbeb[ée](?![a-zà-ÿ])/g, 'bebê'], [/\bBeb[ée](?![a-zà-ÿ])/g, 'Bebê'], [/\bcocó(?![a-zà-ÿ])/g, 'cocô'], [/\bCocó(?![a-zà-ÿ])/g, 'Cocô'], [/biber(ão|ões)/g, (m, e) => e === 'ão' ? 'mamadeira' : 'mamadeiras'], [/Biber(ão|ões)/g, (m, e) => e === 'ão' ? 'Mamadeira' : 'Mamadeiras'], [/\bum mamadeira\b/g, 'uma mamadeira'], [/\bde mamadeira\b/g, 'de mamadeira'], [/\bo mamadeira\b/g, 'a mamadeira'], [/\bO mamadeira\b/g, 'A mamadeira'], [/\bnenhum mamadeira\b/g, 'nenhuma mamadeira'], [/\bmesmo mamadeira\b/g, 'mesma mamadeira'], [/\búltimo mamadeira\b/g, 'última mamadeira'],
  [/telemóve(l|is)/g, (m, e) => e === 'l' ? 'celular' : 'celulares'], [/\becrãs?(?![a-zà-ÿ])/g, m => m === 'ecrã' ? 'tela' : 'telas'], [/\bEcrãs\b/g, 'Telas'], [/\bEcrã(?![a-zà-ÿ])/g, 'Tela'], [/\bno tela\b/g, 'na tela'], [/\bo tela\b/g, 'a tela'], [/regist(o|os)\b/g, 'registr$1'], [/Regist(o|os)\b/g, 'Registr$1'], [/regista(r|do|da|dos|das|m)?\b/g, 'registra$1'], [/Regista(r|do|da|dos|das|m)?\b/g, 'Registra$1'], [/frigorífico/g, 'geladeira'], [/Frigorífico/g, 'Geladeira'], [/\bno geladeira\b/g, 'na geladeira'], [/\bcongelador\b/g, 'freezer'], [/\bCongelador\b/g, 'Freezer'],
  [/Definições/g, 'Configurações'], [/definições/g, 'configurações'], [/\bpartilha(r|da|do)?\b/g, 'compartilha$1'], [/\bPartilha(r|da|do)?\b/g, 'Compartilha$1'], [/\bsestas?\b/g, m => m === 'sesta' ? 'soneca' : 'sonecas'], [/\bSesta\b/g, 'Soneca'], [/\bcarrinho\b/g, 'carrinho'], [/\bmamadas?\b/g, m => m], [/\bfacto\b/g, 'fato'], [/\braparigas\b/g, 'meninas'], [/\bRapariga\b/g, 'Menina'], [/\brapazes\b/g, 'meninos'], [/\bRapaz\b/g, 'Menino'], [/\bcrónic(as?|os?)\b/g, 'crônic$1'], [/^a dormir$/, 'dormindo'], [/\bcontact(a|ar|o)\b/g, 'contat$1'], [/\bContact(a|ar|o)\b/g, 'Contat$1'], [/\bmorada\b/g, 'endereço'], [/\bcentro de saúde\b/g, 'posto de saúde'], [/\bpapa\b/g, 'papinha'], [/\bchupeta\b/g, 'chupeta'], [/\bfraldas? com xixi\b/g, m => m.replace('com xixi', 'de xixi')],
  [/\bà mão\b/g, 'à mão'], [/\bautocarro\b/g, 'ônibus'], [/\bficheiro\b/g, 'arquivo'], [/\bFicheiro\b/g, 'Arquivo'], [/\bduche\b/g, 'ducha'], [/\bsumo\b/g, 'suco'], [/\bpequeno-almoço\b/g, 'café da manhã'], [/\bcasa de banho\b/g, 'banheiro'], [/\bgolo\b/g, 'gole'], [/\btoca em\b/g, 'toque em'], [/\bToca em\b/g, 'Toque em'], [/\bToca\b/g, 'Toque'], [/\bcola\b/g, 'cole'], [/\bCola\b/g, 'Cole'], [/\bVê\b/g, 'Veja'], [/\bDiz\b/g, 'Diga'], [/\bLiga\b/g, 'Ligue'], [/\bliga\b(?! do| da)/g, 'ligue'], [/\bEscreve\b/g, 'Escreva'], [/\bConfirma\b/g, 'Confirme'], [/\bconfirma\b/g, 'confirme'], [/\bFala\b/g, 'Fale'], [/\bfala com\b/g, 'fale com'], [/\bOferece\b/g, 'Ofereça'], [/\boferece\b/g, 'ofereça', 1], [/\bUsa\b/g, 'Use'], [/\busa\b/g, 'use', 1], [/\bIndica\b/g, 'Indique'], [/\bDefine\b/g, 'Defina'], [/\bAbre\b/g, 'Abra'], [/\babre\b(?!-se| as suas| o instalador| sem o browser)/g, 'abra', 1], [/\bEnvia-o\b/g, 'Envie-o'], [/\bapaga\b(?!-se)/g, 'apague', 1], [/\bCria\b/g, 'Crie'], [/\bRegista\b/g, 'Registre'], [/\bPrepara\b/g, 'Prepare'], [/\bteu\b/g, 'seu'], [/\btua\b/g, 'sua'], [/\bteus\b/g, 'seus'], [/\btuas\b/g, 'suas'], [/\bTens\b/g, 'Você tem'], [/\bFalaste\b/g, 'Você falou'], [/\btens\b/g, 'você tem'], [/\bestiveste\b/g, 'você esteve'], [/\bestiveres\b/g, 'você estiver'], [/\bpodes\b/g, 'você pode'], [/\bPodes\b/g, 'Você pode'], [/\bquiseres\b/g, 'quiser'], [/\babrires\b/g, 'abrir'],
  // reviewed: "você" throughout (no mixing with "tu"), gerund for actions in progress, Brazilian spelling and words
  [/\b(está|estás|estava|estão|ficam|fica|anda|continua) a (\w+?)(ar|er|ir)\b/gi, (m, v, r, e) => v + ' ' + r + (e === 'ar' ? 'ando' : e === 'er' ? 'endo' : 'indo')], [/\(a dormir\)/g, '(dormindo)'], [/\ba decorrer\b/g, 'em andamento'],
  [/\bDesliza\b/g, 'Deslize'], [/\bdesliza\b/g, 'deslize'], [/\bescreve ou dita\b/g, 'escreva ou dite'], [/\bescreve ou fala\b/g, 'escreva ou fale'], [/\btoca n(o|a|um|uma)\b/g, 'toque n$1'], [/\bToca n(o|a|um|uma)\b/g, 'Toque n$1'],
  [/\bmostra o\b/g, 'mostre o', 1], [/\bensinaste\b/g, 'ensinou'], [/\bregistou\b/g, 'registrou'], [/\bpalavras-passe\b/g, 'senhas'], [/\bpalavra-passe\b/g, 'senha'], [/\bPalavra-passe\b/g, 'Senha'], [/\bRepete a senha\b/g, 'Repita a senha'], [/\bGuarda-a num sítio\b/g, 'Guarde-a num lugar'], [/\bSe a esqueceres\b/g, 'Se você a esquecer'], [/\bEscolhe a pasta\b/g, 'Escolha a pasta'], [/\bTenta outra vez ou escolhe\b/g, 'Tente de novo ou escolha'], [/\bExperimenta uma\b/g, 'Tente uma'], [/\blembra-te\b/g, 'lembra você'], [/\bsenha tua\b/g, 'senha sua'], [/\bgémeos\b/g, 'gêmeos'], [/\bGémeos\b/g, 'Gêmeos'], [/\bAnular\b/g, 'Desfazer'],
  [/\bGuardar\b/g, 'Salvar'], [/\bguardad(o|os|a|as)\b/g, 'salv$1'], [/\bTens\b/g, 'Você tem'], [/\btiveres\b/g, 'tiver'], [/\bpodes\b/g, 'pode'], [/\bQueres\b/g, 'Quer'], [/\bqueres\b/g, 'quer'], [/\bpercebeste\b/g, 'entendeu'], [/\bfizeste\b/g, 'fez'], [/\bestiveste\b/g, 'esteve'], [/(^|[.!?…]\s+)A (?!partir|seguir)([a-zç]+?)(ar|er|ir)(?![a-zà-ÿ-])/g, (m, p, r, e) => p + r[0].toUpperCase() + r.slice(1) + (e === 'ar' ? 'ando' : e === 'er' ? 'endo' : 'indo')]];
BR.push([/\b(de|e|da|a) compartilha\b/g, '$1 compartilhamento'], [/\bprecisa de ser\b/g, 'precisa ser'], [/\b([Dd])esistir a meio\b/g, '$1esistir no meio'], [/\bbate certo\b/g, 'confere']);
BR.push([/\bse desistires\b/gi, m => m[0] + 'e você desistir'], [/(^|[\s(«])([Ss]e|o que|O que) (a |o )?(continu|apag|import)ares\b/g, (m, p, w, o, v) => p + w + ' você ' + (o || '') + v + 'ar'], [/\brepuseres\b/g, 'você repuser'], [/\bantes de a enviares\b/g, 'antes de a enviar'], [/\bantes de partilhares\b/g, 'antes de compartilhar'], [/\bquem és\b/g, 'quem você é'], [/\baté a apagares aqui\b/g, 'até você a apagar aqui'], [/\bjá guardaste\b/g, 'você já salvou'], [/\bFamília e compartilha\b/g, 'Família e compartilhamento'], [/\b(guard|escolh)(aste|este)\b/g, (m, v) => v === 'guard' ? 'você salvou' : 'você escolheu'], [/\bSe não (?:você tem|tens) a certeza\b/g, 'Se você não tiver certeza'], [/\bsincroniza primeiro\b/g, 'sincronize primeiro'], [/\b([Bb])ebés(?![a-zà-ÿ])/g, '$1ebês'], [/\bpartilhad(o|os|a|as)\b/g, 'compartilhad$1']);
// The rest of the "tu" forms. An order ("escolhe") only changes where an order can be: at the start of a sentence, or
// after a comma, a colon, "e" or "ou"; "a app escolhe" and "não escolhe" stay. tools: tests/assistente/brasil.test.js
const BR_ORD = { tenta: 'tente', escolhe: 'escolha', adiciona: 'adicione', copia: 'copie', experimenta: 'tente', repete: 'repita', aponta: 'anote', aceita: 'aceite', verifica: 'verifique', corrige: 'corrija', remove: 'remova', liberta: 'libere', instala: 'instale', autoriza: 'autorize', reinicia: 'reinicie', inicia: 'inicie', procura: 'procure', fala: 'fale', diz: 'diga', escreve: 'escreva', toca: 'toque', descansa: 'descanse', pede: 'peça', ativa: 'ative', carrega: 'aperte', ignora: 'ignore', entra: 'entre', volta: 'volte', guarda: 'salve', junta: 'junte', responde: 'responda', marca: 'marque', conta: 'conte', mantém: 'mantenha', pergunta: 'pergunte', começa: 'comece', vai: 'vá', envia: 'envie', tira: 'tire', mostra: 'mostre' };
// words that also tell or name something: only with what follows them in an order
const BR_ORD2 = { pergunta: ' sobre|-me| ou procur[ae]|, por exemplo', junta: ' a pergunta', conta: ' o que', volta: ' a ligar| e to(?:ca|que)', guarda: ' a fralda| ou fecha| e toca| outra vez|\\. Fica', começa: ' pela', mantém: ' o dedo| a tela', vai: ' a (?:Definições|Configurações)', entra: ' no diário| na família', marca: ' o que', responde: ' por', mostra: '-a ao', tenta: '(?! logo)', aponta: ' a frase|-a', escolhe: '(?! a mais| o tipo)', corrige: '(?! o ditado)', copia: ' o conteúdo', instala: ' (?:a voz|nas)', envia: ' o código', escreve: ' o que aconteceu| ou', diz: ' o que| "| «', ativa: ' (?:o|as)(?![\\wà-ÿ])', fala: '(?= o que| o tempo| a tua| a sua|[.,]| ou)', tira: '(?!.)', pede: ' (?:ajuda|o calendário)' };
BR.push([/\be a funcionar\b/g, 'e funcionando'], [/\bainda a dormir\b/g, 'ainda dormindo'], [/\bservidor corre o\b/g, 'servidor executa o'], [/\bAponta a câmara\b/g, 'Aponte a câmera'], [/\bcâmara\b/g, 'câmera'], [/\butilizador(es)?\b/g, (m, e) => 'usuário' + (e ? 's' : '')], [/\bgémeo\b/g, 'gêmeo'], [/\b([Cc])ronómetro\b/g, '$1ronômetro'], [/\bnum sítio\b/g, 'em um lugar'], [/\bao tela\b/g, 'à tela'], [/\bdo tela\b/g, 'da tela'], [/\btela (bloquead|ligad)o\b/g, 'tela $1a'], [/\bpapel salvo\b/g, 'papel guardado'],
  [/\bcontacta o\b/g, 'contate o'], [/\bcontata o\b/g, 'contate o'], [/\benvia-o\b/g, 'envie-o'], [/\bvai a Mais\b/g, 'vá em Mais'], [/\bMecónio\b/g, 'Mecônio'], [/\bmecónio\b/g, 'mecônio'], [/\bCastanho\b/g, 'Marrom'], [/\bcastanho\b/g, 'marrom'], [/\bcocós\b/g, 'cocôs'], [/(?<=[a-zà-ÿ]) a meio(?=[.,;:]|$)/g, ' no meio'], [/\b([Ee])xporta os\b/g, '$1xporte os'],
  [/\bcria (lá|outra família)(?![a-zà-ÿ])/g, 'crie $1'], [/\be entra com\b/g, 'e entre com'],  [/\bcorrigiste\b/g, 'você corrigiu'], [/\bse fechares\b/g, 'se você fechar'], [/\bjunta tudo\b/g, 'junte tudo'], [/\bnão o faças\b/g, 'não faça isso'],
  [/\b([Ss])em (confirm|escolh)(ar|er)es\b/g, '$1em você $2$3'], [/\bpara (confirm|escolh)(ar|er)es\b/g, 'para você $1$2'], [/\bsem tocares\b/g, 'sem você tocar'], [/\b([Qq]uando|se) (?:o )?(a )?(regist|registr|acab|lig|perd|esquec|desist|pud|copi|guard|corrig|escolh|toc|carreg)(ar|er|ir)es\b/g, (m, q, o, v, e) => q + ' você ' + (o || '') + v + e], [/\b([Ss])e (pud)eres\b/g, '$1e você $2er'], [/\bSe (lig)ares\b/g, 'Se você $1ar'], [/\bque precisares\b/g, 'que você precisar'], [/\bvez que usas\b/g, 'vez que você usa'], [/\bdepois de corrigires\b/g, 'depois que você corrigir'], [/\be o colares\b/g, 'e colar'], [/\bDá acesso\b/g, 'Dê acesso'], [/\bdá-lhe\b/g, 'dê a ele'], [/\bDesliga para\b/g, 'Desligue para'], [/\bpara poderes\b/g, 'para você poder'], [/\bSe guardares\b/g, 'Se você salvar'], [/\bnão esperes\b/g, 'não espere'], [/\bque não uses\b/g, 'que você não use'],
  [/\bSe o removeres\b/g, 'Se você o remover'], [/\be espera que a sincronização acabe\b/g, 'e espere a sincronização terminar'], [/\bEstás\b/g, 'Você está'], [/\b([Oo]nde) estás\b/g, '$1 você está'], [/\bestás\b/g, 'você está'], [/\bVais\b/g, 'Você vai'], [/\bSe não a vais usar\b/g, 'Se você não for usá-la'], [/\bvais\b/g, 'você vai'], [/\bque és tu\b/g, 'que é você'], [/\bpede-te para\b/g, 'pede para você'], [/\bte (enviaram|convidou)\b/g, (m, v) => v === 'convidou' ? 'convidou você' : 'enviaram a você'], [/\bque conheces\b/g, 'que você conhece'], [/\bque ditas\b/g, 'que você dita'], [/\bo que achas\b/g, 'o que você acha'], [/\bo que mudavas\b/g, 'o que você mudaria'], [/\bVês e apagas\b/g, 'Você vê e apaga'], [/\bquando abres\b/g, 'quando você abre'], [/\be trocas\b/g, 'e você troca'], [/\be guardas a dizer\b/g, 'e você salva dizendo'], [/\be respondes a falar\b/g, 'e você responde falando'], [/\benquanto falas\b/g, 'enquanto você fala'], [/\bprivacidade escolhes\b/g, 'privacidade você escolhe'],
  [/\b(tir|marc|acab|dis|inici)(aste|seste)\b/g, (m, v) => 'você ' + (v === 'dis' ? 'disse' : v + 'ou')], [/\bbem-disposto\b/g, 'bem']);
for (const k in BR_ORD) { const w = BR_ORD[k]; BR.push([new RegExp(`(^|[.!?:;,«(][ \\n]*|(?:\\be|\\bou) )(${k[0].toUpperCase()}|${k[0]})${k.slice(1)}(?![\\wà-ÿ])(?!-se)` + (BR_ORD2[k] ? BR_ORD2[k][0] === '(' ? BR_ORD2[k] : `(?=${BR_ORD2[k]})` : ''), 'g'), (m, p, c) => p + (c === c.toUpperCase() ? w[0].toUpperCase() : w[0]) + w.slice(1)]); }
// "biberão" is masculine and "mamadeira" is not: the words before it follow
BR.push([/\b([Nn]|[Dd]|[Aa])?os dois mamadeiras\b/g, (m, p) => (p ? /a/i.test(p) ? 'às' : p + 'as' : 'as') + ' duas mamadeiras'], [/\bdois mamadeiras\b/g, 'duas mamadeiras'], [/\b(d|n|pel|est|ess|outr|primeir|segund|últim|próxim|algum|quant|muit)os? mamadeiras?\b/g, (m, p) => m.replace(p + 'o', p + 'a')], [/\b([dn]?es[ts])e mamadeira\b/g, '$1a mamadeira'], [/\b([Mm]amadeira) (registrad|terminad|guardad|salv)o\b/g, '$1 $2a'], [/^igual ao último$/, 'igual à última']);
BR.push([/\bSe os (?:você repuser|repuseres)\b/g, 'Se você os repuser'], [/\bOu entra numa família\b/g, 'Ou entre em uma família'], [/\bque escreveste\b/g, 'que você escreveu'], [/\baté você? ?o apagares\b/g, 'até você o apagar'], [/\bSe (desinstal|limp)ares\b/g, 'Se você $1ar'], [/\bou perderes\b/g, 'ou perder'], [/\bque tenhas\b/g, 'que você tenha'], [/\bque escolhes\b/g, 'que você escolhe'], [/\baté o apagares\b/g, 'até você o apagar']);
BR.push([/\bno folheto do medicamento\b/g, 'na bula do medicamento']);
BR.push([/\bvocê você\b/g, 'você'], [/\bvolte (?:a ligar|e toque)/g, m => m]);
BR.push([/\bCopia o código\b/g, 'Copie o código'], [/\bAponta a câm/g, 'Aponte a câm'], [/\bAtualiza a app nos\b/g, 'Atualize a app nos'], [/\bSe continuar, pede\b/g, 'Se continuar, peça'], [/\bA ligação abr[ae] no browser\b/g, 'O link abre no browser'], [/\bOs que fizeres aqui\b/g, 'Os que você fizer aqui'], [/\bNão entraste na família\b/g, 'Você não entrou na família'], [/\bque copiaste\b/g, 'que você copiou'], [/\bNão publiques nem guardes\b/g, 'Não publique nem guarde'], [/\bdeste tela\b/g, 'desta tela']); // the family invite (103)
BR.push([/\bSe não a (?:você tem|tens) neste\b/g, 'Se você não a tem neste'], [/\bcopia o código\b/g, 'copie o código'], [/\bou continua no browser\b/g, 'ou continue no browser'], [/\bquando fechares\b/g, 'quando você fechar'], [/\beste tela\b/g, 'esta tela'], [/\bAtualiza a app, ou\b/g, 'Atualize a app, ou'], [/\bFecha outras apps que a estejam a usar\b/g, 'Feche outras apps que a estejam usando'], [/\bAproxima o celular\b/g, 'Aproxime o celular'], [/\be aponta ao QR\b/g, 'e aponte para o QR'], [/\bAponte a câmera ao QR\b/g, 'Aponte a câmera para o QR'], [/\bOu envia o código\b/g, 'Ou envie o código']); // «Ler QR» and «Abrir na app» (104)
BR.push([/\bpassou-te o turno\b/g, 'passou o turno para você'], [/\bO que esconderes\b/g, 'O que você esconder'], [/\bo que souberes\b/g, 'o que você souber']); // handing over, home screen, first measures (108)
// \b does not know accented letters ("liga" was found inside "ligação"): every rule gets a word limit that does. The rules
// marked 1 turn an order ("apaga") into the form for "você", never a verb that tells ("não apaga", "que abre").
try {
  const W = '[\\wÀ-ÖØ-öø-ÿ]', B = `(?:(?<=${W})(?!${W})|(?<!${W})(?=${W}))`, TELLS = '(?<!(?:não|que|se|um|ninguém|versão|internet|falar|ela|ele|elas|eles|app|pediatra:) )';
  for (const r of BR) r[0] = new RegExp((r[2] ? TELLS : '') + r[0].source.replace(/\\b/g, () => B), r[0].flags);
} catch (e) { } // an old WebView without lookbehind keeps the simple rules
function trBR(s) { for (const [a, b] of BR) s = s.replace(a, b); return s; }
// ---------- translation: whole or nothing ----------
// A piece of text is translated only when ALL of it is: an exact key, a whole template whose parts are themselves
// translated whole (or are numbers, times and other values), or every sentence of it. Otherwise it stays exactly as it
// was and is noted in trMissing, so a sentence can never come out half in one language and half in another.
const trMissing = new Set();
const isValue = v => !/[A-Za-zÀ-ÿ]{2}/.test(v) || /^\s*\d+h \d\dm\s*$|^\s*\d+m\s*$/.test(v); // numbers, times, durations
function trFull(s, depth) {
  if (trExact.has(s)) return trExact.get(s);
  if ((depth || 0) > 3) return null;
  const m = /^(.*?)([.!?:…]+)$/s.exec(s), end = m ? (LANG === 'fr' && /^[!?:]/.test(m[2]) ? ' ' : '') + m[2] : '';
  if (m && trExact.has(m[1])) return trExact.get(m[1]) + end;
  const tries = m ? [[s, ''], [m[1], end]] : [[s, '']];
  for (const [src, tail] of tries) for (const [re, names, out] of trPat) {
    const g = re.exec(src); if (!g) continue;
    const parts = g.slice(1), done = [];
    let okAll = true;
    for (const v of parts) { if (v == null || isValue(v)) { done.push(v == null ? '' : v); continue; } const t = trFull(v.trim(), (depth || 0) + 1); if (t == null) { okAll = false; break; } done.push(v.replace(v.trim(), t)); }
    if (okAll) return out.replace(/\{([a-z])\}/g, (_, n) => done[names.indexOf(n)] != null ? done[names.indexOf(n)] : '') + tail;
  }
  if (SENT && !depth) for (const re of SENT) { const ps = s.split(re); if (ps.length > 1) { const t = ps.map(x => trFull(x, 1)); if (t.every(x => x != null)) return t.join(' '); } }
  return null;
}
let SENT; try { SENT = [new RegExp('(?<=[.!?…])\\s+(?=[A-ZÀ-Ý0-9«"\'])'), new RegExp('(?<=[.!?:…])\\s+(?=[A-ZÀ-Ý0-9«"\'])')]; } catch (e) { SENT = null; } // whole sentences first, then also at colons
// Translates one piece of text (leading and trailing spaces kept), whole or not at all.
function tr(s) {
  if (LANG === 'pt' || s == null) return s;
  s = String(s); const core = s.trim(); if (core.length < 2 || !/[A-Za-zÀ-ÿ]{2}/.test(core)) return s;
  if (LANG === 'pt-BR') return trBR(s);
  if (!trExact) trBuild();
  let out = trCache.get(core);
  if (out === undefined) {
    out = trFull(core);
    if (out == null) { out = core; if (typeof trLooksPt === 'function' && trLooksPt(core)) trMissing.add(core); }
    if (LANG === 'fr') out = out.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); // never a mark alone on a line
    if (trCache.size > 4000) trCache.clear(); trCache.set(core, out);
  }
  return s.replace(core, () => out);
}
// tx(key, params): the text for a key in the app's language, with its parameters (values, never pieces of sentences)
// put in place. Keys are the European Portuguese text with named slots: tx('Biberão de {n} ml', { n: 120 }).
function tx(key, p) {
  let s = key;
  if (LANG !== 'pt' && LANG !== 'pt-BR') { if (!trExact) trBuild(); const v = (I18N[LANG] || {})[key]; if (v != null) s = v; else trMissing.add(key); }
  if (LANG === 'pt-BR') s = trBR(s); // the sentence, never what goes in it: a name or an email stays as it was written
  return p ? s.replace(/\{([a-z]\w*)\}/g, (m, k) => p[k] != null ? String(p[k]) : m) : s;
}
// Words that only Portuguese texts use (built on first need): a piece made of them was left untranslated.
let trPtOnly = null;
function trLooksPt(x) {
  if (!trPtOnly) { const W = v => String(v).toLowerCase().match(/[a-zà-ÿ]{3,}/g) || [], pt = new Set(), tg = new Set(); for (const k in I18N[LANG] || {}) { W(k).forEach(w => pt.add(w)); W(I18N[LANG][k]).forEach(w => tg.add(w)); } trPtOnly = new Set([...pt].filter(w => !tg.has(w))); }
  return (String(x).toLowerCase().match(/[a-zà-ÿ]{3,}/g) || []).some(w => trPtOnly.has(w));
}
const trLines = s => LANG === 'pt' ? s : String(s).split('\n').map(tr).join('\n');

// ---------- country: emergency numbers ----------
// e: emergency number to call first; health: non-emergency medical advice line, when the country has a national one.
const COUNTRIES = {
  PT: { n: 'Portugal', e: '112', health: ['SNS 24', '808 24 24 24'], tox: '800 250 250' }, ES: { n: 'España', e: '112', tox: '915 620 420' }, FR: { n: 'France', e: '112', alt: '15 (SAMU)' }, GB: { n: 'United Kingdom', e: '999', health: ['NHS 111', '111'] },
  IE: { n: 'Ireland', e: '112' }, DE: { n: 'Deutschland', e: '112', health: ['116 117', '116 117'] }, IT: { n: 'Italia', e: '112' }, CH: { n: 'Schweiz / Suisse', e: '144' }, AT: { n: 'Österreich', e: '112' },
  BE: { n: 'België / Belgique', e: '112' }, NL: { n: 'Nederland', e: '112' }, LU: { n: 'Luxembourg', e: '112' }, US: { n: 'United States', e: '911', tox: '1-800-222-1222' }, CA: { n: 'Canada', e: '911' }, BR: { n: 'Brasil', e: '192', tox: '0800-722-6001' }, AU: { n: 'Australia', e: '000' },
  EU: { n: 'Europa (outro país)', e: '112' }, XX: { n: 'Outro país', e: '112', unsure: 1 }
};
const TZ_C = { 'Europe/Lisbon': 'PT', 'Atlantic/Madeira': 'PT', 'Atlantic/Azores': 'PT', 'Europe/Madrid': 'ES', 'Atlantic/Canary': 'ES', 'Africa/Ceuta': 'ES', 'Europe/Paris': 'FR', 'Europe/London': 'GB', 'Europe/Belfast': 'GB', 'Europe/Dublin': 'IE', 'Europe/Berlin': 'DE', 'Europe/Busingen': 'DE', 'Europe/Rome': 'IT', 'Europe/Zurich': 'CH', 'Europe/Vienna': 'AT', 'Europe/Brussels': 'BE', 'Europe/Amsterdam': 'NL', 'Europe/Luxembourg': 'LU', 'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA', 'America/Halifax': 'CA', 'America/St_Johns': 'CA', 'America/Regina': 'CA', 'America/Sao_Paulo': 'BR', 'America/Bahia': 'BR', 'America/Fortaleza': 'BR', 'America/Recife': 'BR', 'America/Manaus': 'BR', 'America/Belem': 'BR', 'America/Cuiaba': 'BR', 'America/Porto_Velho': 'BR', 'America/Campo_Grande': 'BR', 'America/Maceio': 'BR', 'America/Araguaina': 'BR', 'America/Boa_Vista': 'BR', 'America/Rio_Branco': 'BR', 'America/Noronha': 'BR', 'America/Santarem': 'BR', 'America/Eirunepe': 'BR',
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Phoenix': 'US', 'America/Anchorage': 'US', 'Pacific/Honolulu': 'US', 'America/Detroit': 'US', 'America/Boise': 'US', 'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU', 'Australia/Perth': 'AU', 'Australia/Adelaide': 'AU', 'Australia/Hobart': 'AU', 'Australia/Darwin': 'AU' };
const EU_TZ = ['Europe/Stockholm', 'Europe/Copenhagen', 'Europe/Helsinki', 'Europe/Athens', 'Europe/Warsaw', 'Europe/Prague', 'Europe/Budapest', 'Europe/Bucharest', 'Europe/Sofia', 'Europe/Zagreb', 'Europe/Ljubljana', 'Europe/Bratislava', 'Europe/Tallinn', 'Europe/Riga', 'Europe/Vilnius', 'Europe/Malta', 'Asia/Nicosia', 'Europe/Oslo', 'Atlantic/Reykjavik', 'Europe/Andorra', 'Europe/Monaco', 'Europe/Vaduz'];
function autoCountry() { let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { } return TZ_C[tz] || (EU_TZ.includes(tz) ? 'EU' : 'XX'); }
function countryCode() { const s = lsRaw('country', 'auto'); return COUNTRIES[s] ? s : autoCountry(); }
const EM = () => COUNTRIES[countryCode()];
// Rewrites Portuguese emergency references for the current country (no-op in Portugal).
// ---------- units ----------
// Records are always stored in metric. With imperial units, generated amounts carry an invisible mark (UM)
// after the number; unitText converts only those, so text typed by the user (a dose, a note) is never touched.
const IMPERIAL = (() => { const u = lsRaw('units', 'auto'); return u === 'i' || u !== 'm' && countryCode() === 'US'; })();
const UM = IMPERIAL ? '⁠' : '';
const uNum = (x, d = 1) => { const s = (+x).toFixed(d).replace(/\.0+$/, ''); return LANG === 'en' ? s : s.replace('.', ','); };
const U = {
  oz: ml => { let v = ml / 29.5735; const h = Math.round(v * 2) / 2; if (Math.abs(v - h) < 0.08) v = h; return uNum(v); },
  lb: kg => { if (kg >= 25) return uNum(kg * 2.20462) + ' lb'; let t = Math.round(kg * 35.274), l = Math.floor(t / 16); return `${l} lb ${t - l * 16} oz`; },
  inch: cm => uNum(cm / 2.54), f: c => uNum(c * 1.8 + 32), goz: g => uNum(g / 28.3495),
  // what the user types, to metric and back
  to: { ml: v => +(v / 29.5735).toFixed(1), c: v => +(v * 1.8 + 32).toFixed(1), kg: v => +(v * 2.20462).toFixed(2), bw: v => +(v * 2.20462).toFixed(2), cm: v => +(v / 2.54).toFixed(1), hc: v => +(v / 2.54).toFixed(1), bl: v => +(v / 2.54).toFixed(1) },
  from: { ml: v => +(v * 29.5735).toFixed(1), c: v => +((v - 32) / 1.8).toFixed(2), kg: v => +(v / 2.20462).toFixed(3), bw: v => +(v / 2.20462).toFixed(3), cm: v => +(v * 2.54).toFixed(1), hc: v => +(v * 2.54).toFixed(1), bl: v => +(v * 2.54).toFixed(1) }
};
const uIn = (name, v) => IMPERIAL && U.to[name] && v !== '' && v != null && isFinite(v) ? U.to[name](+v) : v;
const uOut = (name, v) => IMPERIAL && U.from[name] && isFinite(v) ? U.from[name](+v) : v;
const uLabel = s => IMPERIAL ? s.replace(/\(ml\)/g, '(oz)').replace(/\bml\b/g, 'oz').replace(/\(kg\)/g, '(lb)').replace(/\(cm\)/g, '(in)').replace(/\(°C\)/g, '(°F)') : s;
function unitText(s) {
  if (!IMPERIAL || !s || s.indexOf('⁠') < 0) return s;
  return s.replace(/(\d+(?:[.,]\d+)?)⁠ (ml|kg|cm|°C|g)( (?:por|per|par|pro) kg)?/g, (_, n, u, per) => {
    const v = parseFloat(n.replace(',', '.'));
    if (per) return uNum(v * 0.015338) + ' oz' + per.replace('kg', 'lb');
    return u === 'ml' ? U.oz(v) + ' oz' : u === 'kg' ? U.lb(v) : u === 'cm' ? U.inch(v) + ' in' : u === 'g' ? U.goz(v) + ' oz' : U.f(v) + ' °F';
  }).replace(/⁠/g, '');
}
// Fixed reference text (guide, alerts): temperatures, volumes and weights, ranges included.
function unitStatic(s) {
  if (!IMPERIAL || !s) return s;
  const cv = (v, u) => u === '°C' ? U.f(v) : u === 'ml' ? U.oz(v) : u === 'g' ? U.goz(v) : u === 'cm' ? U.inch(v) : uNum(v * 2.20462), nu = u => u === '°C' ? '°F' : u === 'ml' || u === 'g' ? 'oz' : u === 'cm' ? 'in' : 'lb', p = n => parseFloat(n.replace(',', '.'));
  return s.replace(/(\d+(?:[.,]\d+)?)( a | to | à | y | e | and | et | o | or | ou )(\d+(?:[.,]\d+)?) ml (por|per|par) kg/g, (_, a, sep, b, per) => `${uNum(p(a) * 0.015338)}${sep}${uNum(p(b) * 0.015338)} oz ${per} lb`)
    .replace(/(-?\d+(?:[.,]\d+)?)( a | to | à )(\d+(?:[.,]\d+)?) (°C|ml|cm|g)(?![\w°])/g, (_, a, sep, b, u) => `${cv(p(a), u)}${sep}${cv(p(b), u)} ${nu(u)}`)
    .replace(/(-?\d+(?:[.,]\d+)?) (°C|ml|cm|g)(?![\w°])/g, (_, a, u) => `${cv(p(a), u)} ${nu(u)}`)
    .replace(/\b(\d+(?:[.,]\d+)?) kg\b/g, (_, a) => `${uNum(p(a) * 2.20462)} lb`);
}
function emText(s) {
  s = unitText(s); const c = EM(); if (c === COUNTRIES.PT || !s) return s;
  const local = c.health ? c.health[0] + (c.health[0] === c.health[1] ? '' : ' (' + c.health[1] + ')') : tr('o serviço de saúde local');
  // Portuguese sentences carry an article before SNS 24 ("ou o SNS 24"): keep it once, not twice.
  if (!c.health && /^pt/.test(LANG)) s = s.replace(/\b(o|ao|do|no) SNS 24(?: \(808 24 24 24\))?/g, (m, a) => a + ' serviço de saúde local');
  s = s.replace(/SNS 24 · 808 24 24 24/g, c.health ? c.health[0] + (c.health[0] === c.health[1] ? '' : ' · ' + c.health[1]) : '').replace(/SNS 24 \(808 24 24 24\)/g, local).replace(/SNS 24/g, c.health ? c.health[0] : tr('o serviço de saúde local'));
  if (c.e !== '112') s = s.replace(/\b112\b/g, c.e);
  return s;
}

// ---------- applying both to what is on screen ----------
function trDom(root) {
  const pt = COUNTRIES[countryCode()] === COUNTRIES.PT;
  if (LANG === 'pt' && pt && !IMPERIAL) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = []; let n;
  while ((n = w.nextNode())) nodes.push(n);
  for (const t of nodes) {
    const p = t.parentNode; if (!p || p.nodeName === 'TEXTAREA' || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.closest('[data-notr]')) continue;
    const v = t.nodeValue, nv = LANG !== 'pt' && LANG !== 'pt-BR' && p.closest('#nav') && I18N[LANG]['@nav ' + v.trim()]; let o = nv || emText(p.closest('[data-t]') ? v : tr(v)); /* data-t: already in the app's language */ if (IMPERIAL && p.dataset.u !== undefined) o = uLabel(o); if (o !== v) t.nodeValue = o;
  }
  for (const el of root.querySelectorAll('[aria-label],[placeholder]')) for (const a of ['aria-label', 'placeholder']) { const v = el.getAttribute(a); if (v) { let o = emText(tr(v)); if (IMPERIAL && el.dataset.u !== undefined) o = uLabel(o); if (o !== v) el.setAttribute(a, o); } }
  if (!pt) {
    const c = EM();
    for (const a of root.querySelectorAll('a[href="tel:112"]')) a.setAttribute('href', 'tel:' + c.e.replace(/\s/g, ''));
    for (const a of root.querySelectorAll('a[href="tel:808242424"]')) { if (c.health) a.setAttribute('href', 'tel:' + c.health[1].replace(/\s/g, '')); else a.remove(); }
  }
}

const AGO = { pt: ['há ', ''], 'pt-BR': ['há ', ''], en: ['', ' ago'], es: ['hace ', ''], fr: ['il y a ', ''] };
const agoH = ts => `<span data-ago="${ts}" data-h="1"></span>`; // the text, with "há", is written by tick()

// ---------- half an update ----------
// The other half of the check at the top of app.js: a page and an app.js of an old version, kept by the service worker of 102,
// with new files that need others that page does not know (periodos.js). Something is "not defined" while loading and the screen
// stays empty for good: then everything is asked for again, as there. The entries are not touched.
async function halfUp() {
  const say = wait => {
    const T = { pt: ['A atualização da app ficou a meio.', 'Os registos estão guardados neste telemóvel. Liga à internet e tenta outra vez.', 'Tentar outra vez', 'A acabar de atualizar a app…', 'Os registos estão guardados neste telemóvel.'], 'pt-BR': ['A atualização do app ficou pela metade.', 'Os registros estão salvos neste celular. Conecte-se à internet e tente de novo.', 'Tentar de novo', 'Terminando de atualizar o app…', 'Os registros estão salvos neste celular.'], en: ['The app update stopped halfway.', 'Your entries are safe on this phone. Connect to the internet and try again.', 'Try again', 'Finishing the app update…', 'Your entries are safe on this phone.'], es: ['La actualización de la app se quedó a medias.', 'Los registros están guardados en este móvil. Conéctate a internet e inténtalo otra vez.', 'Intentar otra vez', 'Terminando de actualizar la app…', 'Los registros están guardados en este móvil.'], fr: ["La mise à jour de l'app s'est arrêtée à mi-chemin.", 'Les notes sont conservées sur ce téléphone. Connectez-vous à internet et réessayez.', 'Réessayer', "Fin de la mise à jour de l'app…", 'Les notes sont conservées sur ce téléphone.'] }, t = T[typeof LANG === 'string' ? LANG : 'pt'] || T.pt;
    document.body.innerHTML = '<main role="alert" id="half" style="padding:4rem 1.4rem;max-width:30rem;margin:auto;font:1.1rem/1.5 system-ui,sans-serif"><h1 style="font-size:1.4rem"></h1><p></p><button style="min-height:3rem;padding:0 1.4rem;border-radius:.8rem;font:inherit;font-weight:700"></button></main>';
    document.querySelector('#half h1').textContent = t[wait ? 3 : 0]; document.querySelector('#half p').textContent = t[wait ? 4 : 1]; const b = document.querySelector('#half button'); if (wait) return b.remove(); b.textContent = t[2]; b.addEventListener('click', () => { try { sessionStorage.removeItem('half'); sessionStorage.removeItem('halfT'); } catch (e) { } location.reload(); });
  };
  // The new service worker takes the place of the old one at the first moment the old one has nothing to answer, and that can be the
  // reload itself: the page was then asked of the one being stopped, and stayed blank until the app was opened again (T-105v). So the
  // new one, once downloaded, is told to come in first (5 s at most; its download is not waited for: that took 3 s more). Says if it did.
  const enter = async () => {
    try {
      const pause = ms => new Promise(k => setTimeout(k, ms)), g = navigator.serviceWorker && await Promise.race([navigator.serviceWorker.getRegistration(), pause(3000)]); if (!g) return false;
      const busy = () => g.waiting || g.active && g.active.state !== 'activated', was = !!busy(); let i = 0;
      while (busy() && i < 50) { if (g.waiting && i % 5 === 0) g.waiting.postMessage('entra'); i++; await pause(100); }
      if (i) await pause(200); return was && !busy();
    } catch (e) { return false; }
  };
  const slow = setTimeout(say, 1000, true);
  try {
    const n = +(sessionStorage.getItem('half') || 0); // (an old app.js clears that count and then fails: three times in ten minutes is the limit, in a list it does not know, T-105w)
    const L = JSON.parse(sessionStorage.getItem('halfT') || '[]').filter(t => Math.abs(Date.now() - t) < 6e5); if (n >= 3 || L.length >= 3) throw new Error('again'); sessionStorage.setItem('halfT', JSON.stringify([...L, Date.now()])); sessionStorage.setItem('half', n + 1);
    // Each file is asked for again with its kept copy out of the way (the service worker would answer with it), and only when
    // all of them are here is the page loaded again. If one fails, what was kept goes back and it is said: this file is
    // still there to say it the next time.
    if (window.caches) {
      const own = k => k.startsWith(/\/beta\//.test(location.pathname) ? 'afonso-beta-' : 'afonso-v'), kept = [], base = location.origin + location.pathname.replace(/[^/]*$/, '');
      for (const k of await caches.keys()) if (own(k)) { const c = await caches.open(k); for (const q of await c.keys()) if (/\/$|\.html$|\.js$|\.css$/.test(new URL(q.url).pathname) && !/\/sw\.js$/.test(new URL(q.url).pathname)) { const r = await c.match(q); if (r) kept.push([k, q.url, r]); } }
      const need = async u => { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw new Error('http ' + r.status); const t = await r.clone().text(); return [u, r, t]; };
      try {
        for (const [k, u] of kept) await (await caches.open(k)).delete(u);
        // (the files this page knows are asked for together with it, not after it: one wait less, T-105y)
        const got = new Map(), ask = u => { if (!got.has(u)) { const w = need(u); w.catch(() => { }); got.set(u, w); } return got.get(u); }, first = need(base);
        document.querySelectorAll('script[src], link[rel="stylesheet"]').forEach(e => { const u = e.src || e.href; if (u.startsWith(base) && !/[?#]/.test(u)) ask(u); });
        const page = await first, js = [...page[2].matchAll(/<(?:script src|link rel="stylesheet" href)="([^":]+)"/g)].map(m => base + m[1]); if (!js.some(u => /salvar\.js$/.test(u))) throw new Error('old page');
        const files = await Promise.all(js.map(ask)); for (const k of new Set(kept.map(x => x[0]))) { const c = await caches.open(k); for (const q of await c.keys()) if (/\/(index\.html)?$/.test(new URL(q.url).pathname)) await c.delete(q); for (const [u, r] of [page, [base + 'index.html', page[1]], ...files]) await c.put(u, r.clone()); }
      } catch (e) { for (const [k, u, r] of kept) await (await caches.open(k)).put(u, r).catch(() => { }); throw e; }
    }
    await enter();
    for (const s of [10, 40, 100]) setTimeout(() => location.reload(), s * 1000); setTimeout(say, 110e3); location.reload(); // (further and further apart: a page still coming over a slow network is not cut off for ever)
  } catch (e) {
    // without internet, but with the new version already downloaded: it comes in and opens from what is kept
    if (e.message !== 'again' && await enter()) return location.reload();
    clearTimeout(slow); say();
  }
}
if (typeof document !== 'undefined' && typeof addEventListener === 'function') {
  let bad = false; addEventListener('error', e => { const m = String(e.message || ''); if (/half an update/.test(m)) bad = null; else if (bad === false && /is not defined|Can't find variable/.test(m)) bad = true; });
  addEventListener('load', () => { const v = document.querySelector('#view'); if (bad && v && !v.textContent.trim()) halfUp(); });
}
