'use strict';
/* Correction of typical speech-recognition errors before the text is read (ledger.js). General rules, the same for
   every phrase: hesitations out, repeated words once, words split or glued by the recogniser put back, known
   misrecognitions ("cocô"/"coco", "mil" for "ml", "il ya"), numbers in words to digits, spoken durations to minutes
   and corrections in the middle ("esquerda, não, direita" keeps "direita"). Works on words, keeps the rest as said.
   No DOM and no app state here. */
const VF_FLAT = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const VF_W = s => new Set(s.split(/\s+/).filter(Boolean));
// Words of the logging domain, accent-free. A split word is put back only when the joined word is one of these.
const VF_DOM = {
  pt: VF_W('mamou mamar mamada mamadas mamo mama mamas maminha maminhas peito peitos esquerda esquerdo direita direito ambas ambos biberao mamadeira bebeu leite materno formula adaptado artificial xixi coco fralda fraldas fezes molhada suja castanho castanhas marrom amarelo amarela verde esverdeado preto preta vermelho branco esbranquicado liquido liquida mole pastoso duro dura grumos granulado muco dormiu dormir adormeceu acordou despertou sesta soneca temperatura febre graus vitamina paracetamol benuron brufen ibuprofeno dipirona tylenol gotas supositorio xarope remedio medicamento pesa pesou peso quilos gramas mede mediu centimetros comprimento banho brucos barriga extrai extracao tirei bomba comeu sopa papa fruta pure iogurte vomitou bolsou tossiu chorou minutos minuto hora horas meia quarto depois tambem durante ml mililitros manha tarde noite madrugada ontem agora bocado amamentei mudei troquei almocou jantou esteve ficou'),
  en: VF_W('breast breastfed breastfeed nursed nursing fed feed left right both sides side bottle drank formula milk expressed nappy diaper wet dirty poo pooped pee peed wee yellow green greenish brown black red white pale runny watery soft seedy hard mucus slept asleep napped nap woke awake temperature fever degrees paracetamol calpol ibuprofen tylenol vitamin drops weighs weighed kilos measures centimetres long bath tummy pumped pump ate porridge puree yoghurt vomited threw coughed cried minutes minute hour hours half quarter past then also ago ml millilitres morning afternoon evening night noon midnight yesterday'),
  es: VF_W('mamo mamar pecho teta izquierdo izquierda derecho derecha ambos biberon bebio tomo leche materna formula artificial pis pipi caca panal mojado sucio marron amarilla amarillo verde verdosa negra roja blanca blanquecina liquida blanda pastosa grumos dura mocos durmio siesta desperto temperatura fiebre grados apiretal dalsy paracetamol ibuprofeno vitamina gotas pesa peso kilos mide centimetros bano boca abajo saque extraje sacaleches comio papilla pure yogur vomito regurgito tosio lloro minutos hora horas media cuarto despues luego tambien hace ml mililitros manana tarde noche madrugada mediodia medianoche ayer ahora durante'),
  fr: VF_W('tete tetee sein seins gauche droit droite cotes biberon lait maternel infantile artificiel poudre pipi caca couche mouillee sale marron jaune vert verte noir rouge blanc pale liquide mou molle pateux grumeleux dur glaireux dormi endormi endormie sieste reveille reveillee temperature fievre degres doliprane advil paracetamol ibuprofene vitamine gouttes pese poids kilos mesure centimetres taille bain ventre tire mange compote puree yaourt vomi regurgite tousse pleure minutes heure heures demi demie quart ensuite puis aussi ml millilitres matin soir midi minuit hier maintenant pendant avec')
};
// Short everyday words: never split, and valid halves of a glued word.
const VF_FUN = {
  pt: VF_W('a o as os ao aos de do da dos das e em no na nos nas um uma com por para que ha foi fez deu dei se lhe ele ela mas ja mais muito pouco tem teve esta meu minha bebe nao lado uns umas'),
  en: VF_W('a an the of at on in and then for to from he she it was is had has did with about around ago his her him some also no'),
  es: VF_W('a al el la los las de del y e en con por para que se le lo un una unos hace hizo ya muy no lado'),
  fr: VF_W('a au aux le la les de du des et en avec pour que il elle un une est ai vers son sa ce cote')
};
const VF_HES = { pt: /^(hum+|hm+|ahn|ah|eh+|ehm|uhm|pronto|ne)$/, en: /^(um+|uh+|er+|erm|hmm+|hm+|ah)$/, es: /^(eh+|em+|mm+|hmm+|pues|ehm)$/, fr: /^(euh+|bah|ben|hum+|hm+|heu)$/ };
// Fillers that are words too: out only before a number or an article ("tipo 10 minutos", "like an hour").
const VF_HES2 = { pt: /^tipo$/, en: /^like$/, es: /^(este|osea)$/, fr: /^genre$/ };
const VF_ART = /^(\d|um|uma|uns|umas|o|a|os|as|an?|the|el|la|los|las|un|una|unos|le|les|une|des|du|half|meia|media|demi)/;
const VF_MAP = {
  pt: { chichi: 'xixi', xixis: 'xixi', cocos: 'coco', biberon: 'biberao', bibrao: 'biberao', beberao: 'biberao', mamo: 'mamou', brussos: 'brucos', bruco: 'brucos', mls: 'ml', emele: 'ml', mililitro: 'mililitros' },
  en: { pooh: 'poo', poop: 'poo', poops: 'poo', write: 'right', rite: 'right', nappie: 'nappy', napi: 'nappy', bottel: 'bottle', battle: 'bottle', nursd: 'nursed', lefts: 'left', mls: 'ml', wii: 'wee' },
  es: { kaka: 'caca', cacas: 'caca', piss: 'pis', viberon: 'biberon', ase: 'hace', iso: 'hizo', hiso: 'hizo', alas: 'a las', mls: 'ml', emele: 'ml' },
  fr: { kaka: 'caca', cacas: 'caca', pipis: 'pipi', sain: 'sein', saint: 'sein', goche: 'gauche', bibron: 'biberon', biberons: 'biberon', ilya: 'il y a', mls: 'ml', tetait: 'tete', teter: 'tete' }
};
// Markers of a correction in the middle of a phrase.
const VF_CORR = { pt: /^(nao|quer dizer|alias|ou melhor|digo|perdao|desculpa)$/, en: /^(no|i mean|sorry|actually|or rather)$/, es: /^(no|digo|mejor dicho|quiero decir|perdon|bueno)$/, fr: /^(non|je veux dire|enfin|pardon|plutot)$/ };
const VF_CORR2 = { pt: [['quer', 'dizer'], ['ou', 'melhor']], en: [['i', 'mean'], ['or', 'rather'], ['no', 'wait'], ['wait', 'no']], es: [['mejor', 'dicho'], ['quiero', 'decir']], fr: [['je', 'veux', 'dire']] };
const VF_SIDE = /^(esquerd\w*|direit\w*|left|right|izquierd\w*|derech\w*|gauche|droite?)$/;
const VF_PREP = /^(as|a|pelas|at|around|about|las|la|sobre|vers)$/;
const VF_UNIT = /^(ml|mililitros|millilitres|min|minutos|minutes|horas?|hours?|heures?|graus|degrees|grados|degres|kg|quilos|kilos|cm|gotas|drops|gouttes|g|gramas)$/;
const vfLang = l => (l || 'pt').slice(0, 2) === 'pt' ? 'pt' : (l || '').slice(0, 2);

// words that are two different words with and without the accent, so said twice in a row is not a repetition ("o bebé bebe 90 ml")
const VF_TWICE = { pt: /^(bebe|e)$/, es: /^(el|esta)$/, fr: /^(a)$/, en: /^(that|had)$/ };
// the little words before a time of day ("às 3", "há uma hora"), and fillers that can come inside one
const VF_TPREP = { pt: ['as', 'a', 'ha', 'pelas', 'pela', 'das', 'desde'], en: ['at', 'around', 'about'], es: ['a', 'las', 'hace', 'sobre'], fr: ['a', 'vers', 'depuis'] };
const VF_TFILL = { pt: /^(tipo|pronto|e|hum+|ahn|eh+|ne|assim|mais ou menos)$/, en: /^(like|um+|uh+|er+|erm|so)$/, es: /^(este|pues|eh+|o sea|como)$/, fr: /^(genre|euh+|bah|ben|heu)$/ };
function vozFix(text, lang) {
  const L = vfLang(lang), DOM = VF_DOM[L] || VF_DOM.pt, FUN = VF_FUN[L] || VF_FUN.pt, NW = typeof NLU_NUM === 'object' ? (NLU_NUM[L] || NLU_NUM.pt).w : {}, known = w => DOM.has(w) || FUN.has(w) || NW[w] != null;
  let s = String(text || '').slice(0, 600).replace(/…/g, ' ').replace(/\.{2,}/g, ' ');
  s = s.replace(/\b(o['’]? ?clock)(am|pm)\b/gi, '$1 $2');
  // "did a we", "a we and a poo": the recogniser's "we" for "wee" after an article or "did"
  // French without accents: "je l'ai couche" is "couché" (put to bed), not "couche" (nappy)
  if (L === 'fr') s = s.replace(/\b(l['’ ]ai|l['’ ]a|l['’ ]avons|je l['’ ]?ai) (?:bah |euh |ben )?couch[eé]e?s?(?: couch[eé]e?s?)*\b/gi, "$1 mis au lit");
  // Spanish: "a se poco", "a se 40 minutos" is "hace"; "o sea" is a filler
  if (L === 'es') s = s.replace(/\b[ah]?a se (?=(?:\S+ ){0,3}?(?:minutos?|min|horas?|poco|rato|ratito|nada)\b|\d)/gi, 'hace ').replace(/\bo sea\b,?/gi, ' ');
  // "à meia-hora", "a dez minutos", "à bocado": the dictation's "à"/"a" for "há" before a time already gone
  if (L === 'pt') s = s.replace(/\bmeia-hora\b/gi, 'meia hora');
  // stray capitals from the dictation ("Mamou Na Esquerda À Uma Hora"): a known word in capitals is the same word; single letters ("vitamina D") and unknown words (names) stay
  s = s.replace(/(^|[\s,;.])([\p{Lu}][\p{Ll}\p{Lu}]+|À|Às|Á)(?=$|[\s,;.!?])/gu, (m, p, w) => { const lw = w.toLowerCase(); return known(VF_FLAT(lw)) ? p + lw : m; });
  if (L === 'pt') s = s.replace(/(^|[\s,;])([àÀaA])\s+(?!\S+\s+\S+\s+de\s+dist|\S+\s+de\s+dist)(?=(?:(?:mais ou menos|cerca de|quase|uns|umas)\s+)?(?:(?:uma\s+|um\s+)?(?:meia[\s-]hora|bocado|bocadinho|pouco|pouquinho|pedaço|hora e meia|horas?\b)|(?:\d+|uma|um|duas|dois|tr[eê]s|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|quinze|vinte|trinta|quarenta|cinquenta)\s+(?:minutos?|min|horas?|h)\b))/gi, (m, a) => a + 'há ');
  if (L === 'en') s = s.replace(/\bbreast (fed|feed|feeding)\b/gi, 'breast$1');
  if (L === 'en') s = s.replace(/\b(a|did|big|small|little|another) (we|wii)\b(?! (?:are|were|have|had|did|gave|changed|went)\b)/gi, '$1 wee');
  // punctuation as separate words, except inside numbers and clock times (9,8 · 13:15 · 13h15)
  s = s.replace(/([,;:!?])(?!\d)/g, ' $1 ').replace(/\.(?!\d)/g, ' . ').replace(/(\d)([,:])(?=\D|$)/g, '$1 $2 ');
  let T = s.split(/\s+/).filter(Boolean).map(w => ({ w, f: VF_FLAT(w) }));
  const put = (i, n, w) => T.splice(i, n, ...String(w).split(' ').map(x => ({ w: x, f: VF_FLAT(x), fix: 1 })));
  // 1. hesitations
  const PREP = /^(as|a|da|de|do|das|dos|pelas|ha|com|no|na|nos|nas|um|uma|o|os|meia|at|around|about|the|of|las|la|del|el|sobre|vers|du|le|les)$/;
  T = T.filter((t, i) => !(VF_HES[L] || VF_HES.pt).test(t.f.replace(/[^a-z]/g, '')) && !((VF_HES2[L] || /^$/).test(t.f) && (T[i + 1] && (VF_ART.test(T[i + 1].f) || NW[T[i + 1].f] != null) || T[i - 1] && PREP.test(T[i - 1].f))) && !(L === 'pt' && (t.w === 'é' || t.w === 'e') && T[i - 1] && /^(de|do|da|dos|das|ha|com|no|na|nos|nas|pelas)$/.test(T[i - 1].f) && T[i + 1]) && !(L === 'pt' && t.w === 'é' && T[i + 1] && (VF_ART.test(T[i + 1].f) || NW[T[i + 1].f] != null))
    // "uma é sesta", "é é", "38,2 é graus": the hesitation "é" between an article or a number and its noun
    && !(L === 'pt' && t.w === 'é' && (T[i + 1] && T[i + 1].w === 'é' || T[i - 1] && T[i - 1].w === 'é' || T[i - 1] && /^(um|uma|uns|umas|o|a|os|as|\d+([.,]\d+)?)$/.test(T[i - 1].f) && T[i + 1] && /^[a-z]{3,}$/.test(T[i + 1].f) && DOM.has(T[i + 1].f)))
    // "4 ml é de brufen", "36,9 e de febre", "cento e oitenta é ml": the hesitation between a quantity and its unit or "de"
    && !(L === 'pt' && /^(é|e)$/.test(t.w) && T[i - 1] && (/^(\d+([.,]\d+)?|ml|mililitros|gotas|graus)$/.test(T[i - 1].f) || NW[T[i - 1].f] != null) && T[i + 1] && /^(de|ml|mililitros|graus)$/.test(T[i + 1].f) && !(T[i + 2] && /^(seguida|novo|manha|tarde|noite|madrugada)$/.test(T[i + 2].f)))
    // "às doze tipo e 5": the filler inside a spoken clock time
    && !((VF_HES2[L] || /^$/).test(t.f) && T[i - 1] && (/^\d/.test(T[i - 1].f) || NW[T[i - 1].f] != null) && T[i + 1] && /^(e|y|et|and|da|de|del|du)$/.test(T[i + 1].f)));
  // "estavaestava", "pesasiete pesasiete": a word said twice without a pause
  for (let i = 0; i < T.length; i++) { const f = T[i].f, h = f.length / 2; if (f.length >= 6 && f.length % 2 === 0 && /^[a-z]+$/.test(f) && f.slice(0, h) === f.slice(h) && !known(f) && !(VF_MAP[L] || {})[f] && known(f.slice(0, h))) put(i, 1, T[i].w.slice(0, T[i].w.length / 2)); }
  // 2. words split in two by the recogniser: "dire ita", "cou che", "co co"
  // "minu tos tos", "minu este tos", "diezminu tos": the tail said again, a filler between the halves, a word glued before
  { const FL = VF_TFILL[L] || VF_TFILL.pt, HS = VF_HES[L] || VF_HES.pt;
    for (let i = 0; i < T.length - 1; i++) { const a = T[i].f; if (!/^[a-z]+$/.test(a) || known(a)) continue; let q = i + 1; while (T[q + 1] && (FL.test(T[q].f) || HS.test(T[q].f)) && !/^(e|y|et|and)$/.test(T[q].w)) q++;
      const b = T[q].f; if (!/^[a-z]+$/.test(b) || known(b) && q === i + 1) continue; let e = q + 1; while (T[e] && T[e].f === b) e++;
      if (DOM.has(a + b) && (q > i + 1 || e > q + 1)) { put(i, e - i, T[i].w + T[q].w); continue; }
      if (!DOM.has(a + b)) for (let p = 2; p <= a.length - 2; p++) { const a1 = a.slice(0, p), a2 = a.slice(p); if (known(a1) && DOM.has(a2 + b) && !known(a2)) { put(i, e - i, T[i].w.slice(0, p) + ' ' + T[i].w.slice(p) + T[q].w); break; } } } }
  for (let i = 0; i < T.length - 1; i++) { const a = T[i].f, b = T[i + 1].f, j = a + b;
    // "mama deirade": split, with the little word after it glued on
    { let done = false; if (/^[a-z]+$/.test(a + b) && !DOM.has(a + b) && !known(b)) for (let k = b.length - 2; k >= b.length - 3 && k >= 2; k--) if (k > 0 && DOM.has(a + b.slice(0, k)) && FUN.has(b.slice(k)) && !(DOM.has(a) && DOM.has(b.slice(0, k)))) { put(i, 2, T[i].w + T[i + 1].w.slice(0, k) + ' ' + T[i + 1].w.slice(k)); done = true; break; } if (done) continue; }
    if (/^[a-z]+$/.test(a + b) && DOM.has(j) && !(DOM.has(a) && DOM.has(b)) && !(FUN.has(a) && DOM.has(b)) && !(DOM.has(a) && FUN.has(b) && T[i + 2] && (/^\d/.test(T[i + 2].f) || NW[T[i + 2].f] != null))) put(i, 2, T[i].w + T[i + 1].w); else if (/^[a-z]+$/.test(a + b) && DOM.has(j) && FUN.has(a) && !known(b)) put(i, 2, T[i].w + T[i + 1].w); }
  // 3. known misrecognitions and two-word ones
  const M = VF_MAP[L] || {};
  for (let i = 0; i < T.length; i++) {
    const f = T[i].f, nx = T[i + 1] && T[i + 1].f, pv = T[i - 1] && T[i - 1].f;
    if (M[f] && !(L === 'fr' && /^saint?$/.test(f) && !/^(au|le|du)$/.test(pv || ''))) { put(i, 1, M[f]); continue; }
    if (f === 'mil' && pv && (/^\d+$/.test(pv) || NW[pv] != null && nx && !/^(e|y|et|and)$/.test(nx) && NW[nx] == null) && !(nx && /^\d/.test(nx))) { put(i, 1, 'ml'); continue; }
    if (L === 'fr' && /^couch[ée]e?s?$/i.test(T[i].w) && /é/i.test(T[i].w)) { if (pv === 'lit' && T[i - 1].fix) { T.splice(i, 1); i--; continue; } put(i, 1, 'mis au lit'); i += 2; continue; }
    if (L === 'fr' && f === 'il' && nx === 'ya') { put(i, 2, 'il y a'); continue; }
    if (L === 'es' && f === 'a' && nx === 'se' && T[i + 2] && /^(\d|un|una|media|dos|tres|unos)/.test(T[i + 2].f)) { put(i, 2, 'hace'); continue; }
    if (L === 'es' && f === 'mama' && (nx && /^(del|de|en|\d|durante|unos|un|bien|poco)$/.test(nx) || pv && /^(bebe|nino|nina|ya|se)$/.test(pv))) { put(i, 1, 'mamó'); continue; }
  }
  // a word started and then said whole: "mamade mamadeira", "tempera temperatura"
  for (let i = T.length - 2; i >= 0; i--) { const a = T[i].f, b = T[i + 1].f; if (a.length >= 4 && /^[a-z]+$/.test(a) && b.length > a.length && b.startsWith(a) && !known(a)) T.splice(i, 1); }
  // 4. glued words: "fezcocó", "coucheavec"
  for (let i = 0; i < T.length; i++) {
    const f = T[i].f; if (f.length < 5 || !/^[a-z]+$/.test(f) || known(f) || M[f]) continue;
    let best = null;
    for (let k = 2; k <= f.length - 2; k++) { const a = f.slice(0, k), b = f.slice(k), ok = x => known(x) || M[x] && known(M[x].split(' ')[0]); if (ok(a) && ok(b) && (DOM.has(a) || DOM.has(b) || DOM.has(M[a]) || DOM.has(M[b]) || L === 'es' && f === 'alas')) { const sc = Math.max(a.length, b.length); if (!best || sc > best[0]) best = [sc, k]; } }
    if (best) { const w = T[i].w, k = best[1], m = x => known(x.toLowerCase()) || !M[x.toLowerCase()] ? x : M[x.toLowerCase()]; put(i, 1, m(w.slice(0, k)) + ' ' + m(w.slice(k))); i++; }
  }
  // 4b. a number in words glued to the hour mark: "quinzeh50", "duas:30", "catorzeh"
  for (let i = 0; i < T.length; i++) { const m = /^([a-z]+)(h|:)(\d{0,2})$/.exec(T[i].f); if (m && NW[m[1]] != null) put(i, 1, m[1] + ' ' + (m[2] === ':' ? ':' + m[3] : 'h' + m[3])); const a = /^([a-z-]+?)(am|pm)$/.exec(T[i].f); if (L === 'en' && a && NW[a[1].split('-').pop()] != null) put(i, 1, a[1] + ' ' + a[2]); const u = /^(\d+(?:[.,]\d+)?)(ml|kg|cm|oz|g)$/i.exec(T[i].w); if (u) put(i, 1, u[1] + ' ' + u[2]); const hh = /^(heures?|horas?|hours?|h)(\d{2})$/.exec(T[i].f); if (hh) put(i, 1, hh[1] + ' ' + hh[2]); }
  // 4c. a number in words glued to ml: "cent quatre-vingtsml", "one hundred and fiftyml"
  for (let i = 0; i < T.length; i++) { const m = /^([a-z-]+?)(ml)$/.exec(T[i].f); if (m && m[1].split('-').every(x => NW[x] != null || NW[x.replace(/s$/, '')] != null)) put(i, 1, T[i].w.slice(0, -2) + ' ml'); }
  // 5. the same word twice in a row
  T = T.filter((t, i) => !(i && /^[a-z]+(-[a-z]+)*$/.test(t.f) && t.f === T[i - 1].f && !(L === 'en' && NW[t.f] != null) && !(VF_TWICE[L] && VF_TWICE[L].test(t.f)))); // "at ten ten" is 10:10; "o bebé bebe" is a noun and a verb
  // two words twice: "extraí cento extraí cento e trinta", "pesa siete pesa siete"
  for (let i = 0; i + 3 < T.length; i++) if (/^[a-z]+$/.test(T[i].f) && /^[a-z]+$/.test(T[i + 1].f) && T[i].f === T[i + 2].f && T[i + 1].f === T[i + 3].f && NW[T[i].f] == null) { T.splice(i + 2, 2); i--; }
  // "leite tipo do peito", "leite é do peito": a filler before "de"/"do" that joins two words
  // "a temperatura estava é nos 38": an "é" after "estava" is a filler
  if (L === 'pt') T = T.filter((t, i) => !(t.w === 'é' && T[i - 1] && /^(estava|esta|tava|ta|esteve|ficou|era)$/.test(T[i - 1].f) && T[i + 1]));
  // "temperatura e de 39", "fralda é de cocó": a filler between a word and the "de" of what it has
  if (L === 'pt') for (let i = 1; i + 2 < T.length; i++) if (DOM.has(T[i - 1].f) && /^(e|é|tipo)$/i.test(T[i].w)) { let k = i; while (k < T.length - 1 && /^(e|é|tipo)$/i.test(T[k].w)) k++; if (/^(de|do|da)$/.test(T[k].f) && T[k + 1] && (/^\d/.test(T[k + 1].f) || NW[T[k + 1].f] != null || DOM.has(T[k + 1].f) && !/^(manha|tarde|noite|madrugada|seguida|novo)$/.test(T[k + 1].f))) T.splice(i, k - i); }
  // "tomou e um biberão": an "e" heard between the verb and what it took
  if (L === 'pt') T = T.filter((t, i) => !(/^[eé]$/.test(t.w) && T[i - 1] && /^(tomou|bebeu|deu|dei|fez|teve|tem|comeu|tirei|extrai|mudei|troquei|pesa|mede)$/.test(T[i - 1].f) && T[i + 1] && (VF_ART.test(T[i + 1].f) || /^\d/.test(T[i + 1].f) || NW[T[i + 1].f] != null)));
  for (let i = 1; i + 1 < T.length; i++) if (/^(leite|leche|lait)$/.test(T[i - 1].f)) { let k = i; while (k < T.length - 1 && /^(e|é|tipo|eh|este|euh|y)$/i.test(T[k].w)) k++; if (k > i && /^(de|do|da|del|du|materno|maternal|maternel|materna)$/.test(T[k].f)) T.splice(i, k - i); }
  if (L === 'pt') T = T.filter((t, i) => !((t.f === 'tipo' || t.w === 'é') && i > 0 && T[i + 1] && /^(de|do|da|dos|das)$/.test(T[i + 1].f) && !/^(que|o|a|isto|isso|ele|ela)$/.test(T[i - 1].f)));
  // 6b. the words of a time said apart, glued or with fillers inside:
  //   "hauma hora", "asvinte e uma", "àstrês" (the preposition glued to the number);
  //   "às e 7 e 45", "a e uma e 15" (an "e" heard after the preposition);
  //   "há 45 tipo minutos", "às 3 é e 30" (a filler inside the time).
  {
    const TP = VF_TPREP[L] || VF_TPREP.pt, num = f => f != null && (/^\d/.test(f) || NW[f] != null), UNITW = /^(minutos?|min|horas?|h|minutes?|hours?|mins?|heures?)$/;
    for (let i = 0; i < T.length; i++) { const f = T[i].f; if (known(f) || f.length < 4 || !/^[a-z]+$/.test(f)) continue;
      for (const p of TP) if (f.startsWith(p) && (NW[f.slice(p.length)] != null || L === 'pt' && /^(meia|bocado|bocadinho|pouco|pouquinho)$/.test(f.slice(p.length))) && f.length - p.length >= 2) { const k = T[i].w.length - (f.length - p.length); put(i, 1, T[i].w.slice(0, k) + ' ' + T[i].w.slice(k)); break; } }
    for (let i = 0; i + 2 < T.length; i++) if (TP.includes(T[i].f) && /^(e|y|et|and)$/.test(T[i + 1].f) && T[i + 1].w !== '&' && num(T[i + 2].f)) T.splice(i + 1, 1);
    const FILL = VF_TFILL[L] || VF_TFILL.pt;
    const AND = x => /^(e|y|et|and)$/i.test(x.w);
    for (let i = 1; i + 1 < T.length; i++) { if (!FILL.test(T[i].f) || AND(T[i])) continue; let a = i - 1, b = i + 1; while (b < T.length - 1 && FILL.test(T[b].f) && !AND(T[b])) b++;
      const left = num(T[a].f) || TP.includes(T[a].f), right = num(T[b].f) || UNITW.test(T[b].f) || /^(e|y|et|and)$/.test(T[b].f) && T[b + 1] && num(T[b + 1].f);
      if (left && right && (num(T[a].f) || num(T[b].f))) { T.splice(i, b - i); i--; } }
  }
  // 6. "à/a meia hora", "a 20 minutos" (the recogniser cannot hear "há"): a time ago; "à uma hora" stays a clock time
  if (L === 'pt') for (let i = 0; i < T.length - 1; i++) if (T[i].f === 'a' && !(T[i - 1] && /^(de|durante|para)$/.test(T[i - 1].f))) {
    const a = T[i + 1].f, b = T[i + 2] && T[i + 2].f;
    if (a === 'meia' && b === 'hora' || /^\d+$/.test(a) && b && /^(min|minutos?|horas)$/.test(b) || a === 'um' && b === 'quarto' || /^(duas|dois|tres|quatro|cinco|dez|vinte|trinta|quinze)$/.test(a) && b && /^(minutos|horas)$/.test(b)) put(i, 1, 'há');
  }
  // 7. numbers in words to digits ("cento e vinte" → 120, "trinta e oito vírgula dois" → 38.2); "à uma" is one o'clock
  // "uma gotas", "a drop", "une goutte": one
  for (let i = 0; i < T.length - 1; i++) if (/^(uma|um|una|un|une|one)$/.test(T[i].f) && /^(gotas?|drops?|gouttes?|comprimidos?|tablets?|comprimes?|supositorios?|suppositoires?|suppositor(y|ies))$/.test(T[i + 1].f) || L === 'en' && T[i].f === 'a' && /^(drop|tablet|suppository)$/.test(T[i + 1].f)) put(i, 1, '1');
  for (let i = 0; i < T.length - 1; i++) if (/^(as|a|pelas|pela|das|da|ate|desde|at|around|about|from|to|until|till|by|past|las|la|vers)$/.test(T[i].f) && !(L === 'en' && T[i].f === 'a') && /^(uma|um|une|una|one)$/.test(T[i + 1].f) && !(T[i + 2] && /^(hundred|thousand|cent|mil|cem|cento|ciento|mille)$/.test(T[i + 2].f)) && !(T[i + 2] && /^(hour|hora|heure)s?$/.test(T[i + 2].f) && /^(about|around|for|to)$/.test(T[i].f))) put(i + 1, 1, '1');
  T = T.flatMap(t => /^[a-z]+(-[a-z]+)+$/.test(t.f) && t.f.split('-').every(x => (NLU_NUM[L] || NLU_NUM.pt).w[x] != null || x === 'et') ? t.f.split('-').map(x => ({ w: x, f: x })) : [t]);
  if (typeof nluNumbers === 'function') {
    const NN = NLU_NUM[L] || NLU_NUM.pt, W = NN.w, isW = f => f != null && W[f] != null, isD = f => f != null && /^\d+$/.test(f);
    for (let i = 0; i < T.length; i++) {
      if (!(isW(T[i].f) || isD(T[i].f) && T[i + 1] && NN.dec.test(T[i + 1].f))) continue;
      let j = i + 1;
      while (j < T.length && (isW(T[j].f) || (T[j].f === NN.j || NN.dec.test(T[j].f)) && (isW(T[j + 1] && T[j + 1].f) || isD(T[j + 1] && T[j + 1].f) && NN.dec.test(T[j].f)) || isD(T[j].f) && NN.dec.test(T[j - 1].f))) j++;
      const prev = T[i - 1] && T[i - 1].f, next = T[j] && T[j].f, span = T.slice(i, j).map(t => t.f);
      let conv = nluNumbers([prev || '#', ...span, next || '#'], L);
      conv = conv.slice(1, -1);
      if (conv.join(' ') === span.join(' ')) { i = j - 1; continue; }
      T.splice(i, j - i, ...conv.map(x => ({ w: x, f: x, fix: 1 }))); i += conv.length - 1;
    }
  }
  let o = T.map(t => t.w).join(' ');
  // 8. spoken durations to minutes, so every way of saying them reads the same
  const D = {
    pt: [[/(?<!(?:^|\s)(?:à|às|a|as|pelas|pela|desde|das|da)\s(?:(?:uma|1) )?)\b(?:(?:uma|1) )?hora e meia\b/gi, '90 min'], [/\b(?:um|1) quarto de hora\b/gi, '15 min'], [/\bmeia hora\b/gi, '30 min'], [/\b(?:uma|1) hora e (\d+)(?![.,]\d)(?! (?:e mei[oa]|graus|de (?:febre|temperatura)|ml|gotas|quilos|cm)\b)(?: min\w*)?\b/gi, (m, a) => +a < 60 ? (60 + +a) + ' min' : m]],
    en: [[/\b(?:an|one|1) hour and a half\b/gi, '90 min'], [/\b(?:one|1) and a half hours?\b/gi, '90 min'], [/\b(?:a|one|1) quarter of an hour\b/gi, '15 min'], [/\bhalf an hour\b/gi, '30 min'], [/\b(?:an|(?<!at |around |about |by )one) hour\b(?! and)/gi, '60 min']],
    es: [[/(?<!(?:^|\s)(?:a|la|las|sobre)\s(?:(?:una|1) )?)\b(?:(?:una|1) )?hora y media\b/gi, '90 min'], [/\b(?:un|1) cuarto de hora\b/gi, '15 min'], [/\bmedia hora\b/gi, '30 min']],
    fr: [[/(?<!(?:^|\s)(?:à|vers|depuis)\s)(?<!(?:^|\s)(?<!y\s)a\s)\b(?:une|1) heure et demie\b/gi, '90 min'], [/\b(?:un|1) quart d.? ?heure\b/gi, '15 min'], [/\b(?:(?:une|1) )?demi-? ?heure\b/gi, '30 min']]
  }[L] || [];
  for (const [re, w] of D) o = o.replace(re, w);
  o = o.replace(/\b(\d+) (?:coma|virgula|vírgula|point|virgule|ponto|punto) (?:un|uno|una|um|uma|une|one)\b/gi, '$1.1');
  // "100 e 70 ml": a hundred in words and the rest in digits ("decento e setentaml" mended late)
  o = o.replace(/\b([1-9])00 (?:e|y|and|et) ([1-9]\d?)\b(?! ?(?:h\b|horas?|heures?|hours?|:))/gi, (m, a, b) => String(+a * 100 + +b));
  if (L === 'pt') o = o.replace(/\b(ml|gotas) de (?:e|é) /gi, '$1 de ');
  // "4 ml e ahn de ibuprofeno": the hesitation left between a quantity and "de" once the "ahn" is gone
  if (L === 'pt') o = o.replace(/(\d(?:[.,]\d+)?(?: ?(?:ml|gotas|graus))?) (?:e|é) (de|ml|graus)\b(?! (?:seguida|novo|manh|tarde|noite|madrugada))/gi, '$1 $2');
  // 9. a correction in the middle keeps the second value
  return vfCorrect(o, L);
}
function vfCorrect(s, L) {
  let T = s.split(' '); const F = () => T.map(VF_FLAT);
  for (let guard = 0; guard < 6; guard++) {
    const f = F(); let done = false;
    for (let i = 1; i < f.length - 1 && !done; i++) {
      let mlen = 0;
      if ((VF_CORR[L] || VF_CORR.pt).test(f[i])) mlen = 1;
      for (const seq of VF_CORR2[L] || []) if (seq.every((w, k) => f[i + k] === w)) mlen = seq.length;
      if (!mlen) continue;
      // what comes after the marker
      let j = i + mlen; while (f[j] === ',') j++;
      while (j < f.length && /^(na|no|do|da|nas|nos|on|the|from|del|de|en|el|la|au|a|du|lado|mama|peito|maminha|side|breast|pecho|teta|sein|cote)$/.test(f[j]) && !(VF_PREP.test(f[j]) && /^\d/.test(f[j + 1] || ''))) j++;
      const b = f[j] || ''; let cat = null;
      if (VF_SIDE.test(b)) cat = 'side'; else if (VF_PREP.test(b) && (/^\d/.test(f[j + 1] || '') || /^(las|la)$/.test(f[j + 1] || '') && /^\d/.test(f[j + 2] || '')) || /^\d{1,2}(h\d*|:\d\d)$/.test(b)) cat = 'time'; else if (/^\d+([.,]\d+)?$/.test(b)) cat = 'num';
      if (!cat) continue;
      // the same kind of value just before it
      let a = -1;
      for (let k = i - 1; k >= Math.max(0, i - 8); k--) {
        if (f[k] === ',') continue;
        if (cat === 'side' && VF_SIDE.test(f[k])) { a = k; break; }
        if (cat === 'time' && (/^\d/.test(f[k]) && k > 0 && VF_PREP.test(f[k - 1]))) { a = k - 1; if (a > 0 && VF_PREP.test(f[a - 1])) a--; break; }
        if (cat === 'time' && /^\d{1,2}(h\d*|:\d\d)$/.test(f[k])) { a = k; break; }
        // "around quarter past 3, actually, around 4:15": the words of a spoken clock between the preposition and the number
        if (cat === 'time' && /^\d/.test(f[k])) { let q = k - 1; while (q > 0 && k - q <= 3 && /^(quarter|half|past|to|a)$/.test(f[q])) q--; if (q < k - 1 && q >= 0 && VF_PREP.test(f[q])) { a = q; break; } }
        if (cat === 'num' && /^\d+([.,]\d+)?$/.test(f[k])) { const ua = f[k + 1], ub = f[j + 1]; if (!(VF_UNIT.test(ua || '') && VF_UNIT.test(ub || '') && VF_FLAT(ua)[0] !== VF_FLAT(ub)[0])) { a = k; } break; }
      }
      if (a < 0) continue;
      if (cat === 'side') { const said = new Set(f.slice(i + mlen, j)); while (a > 0 && said.has(f[a - 1]) && f[a - 1] !== ',') a--; }
      T.splice(a, i + mlen - a); done = true;
      while (T[a] === ',') T.splice(a, 1);
    }
    if (!done) break;
  }
  return T.join(' ').replace(/\s+([,.;:!?])/g, '$1').replace(/\s+/g, ' ').trim();
}

// ---------- hints for the recogniser ----------
// Phrases of the logging domain, as they are written, sent to Android's recogniser as biasing strings
// (EXTRA_BIASING_STRINGS, Android 13 and later; ignored elsewhere) and, split in words, to Vosk's word list.
const VOZ_BIAS = {
  pt: 'mamou;mama esquerda;mama direita;maminha;biberão;leite materno;leite de fórmula;fez cocó;fez xixi;fralda;cocó castanho;cocó amarelo;cocó verde;cocó líquido;adormeceu;acordou;sesta;tirei leite;bomba;temperatura;graus;paracetamol;vitamina D;gotas;pesa;quilos;mede;centímetros;de bruços;banho;bolsou;vomitou;sopa;fruta;puré;mililitros;minutos;meia hora;um quarto de hora;da manhã;da tarde;da noite;da madrugada;há bocado',
  'pt-BR': 'mamou;peito esquerdo;peito direito;mamadeira;leite materno;fórmula;fez cocô;fez xixi;fralda;cocô marrom;cocô amarelo;cocô verde;cocô líquido;dormiu;acordou;soneca;tirei leite;bombinha;temperatura;graus;dipirona;paracetamol;vitamina D;gotas;pesa;quilos;mede;centímetros;de bruços;banho;golfou;vomitou;sopa;fruta;papinha;mililitros;minutos;meia hora;da manhã;da tarde;da noite;da madrugada',
  en: 'breastfed;left breast;right breast;both sides;bottle;formula;breast milk;wet nappy;dirty nappy;diaper;poo;wee;yellow poo;green poo;runny;fell asleep;woke up;nap;pumped;temperature;degrees;paracetamol;Calpol;ibuprofen;vitamin D;drops;weighs;kilos;centimetres;tummy time;bath;spit up;vomited;porridge;puree;millilitres;minutes;half an hour;quarter of an hour;in the morning;in the afternoon;at night',
  es: 'mamó;pecho izquierdo;pecho derecho;los dos pechos;biberón;leche materna;leche de fórmula;hizo caca;hizo pis;pañal;caca marrón;caca amarilla;caca verde;caca líquida;se durmió;se despertó;siesta;me saqué leche;sacaleches;temperatura;grados;Apiretal;Dalsy;paracetamol;vitamina D;gotas;pesa;kilos;mide;centímetros;boca abajo;baño;regurgitó;vomitó;papilla;fruta;puré;mililitros;minutos;media hora;de la mañana;de la tarde;de la noche;de la madrugada',
  fr: 'a tété;sein gauche;sein droit;les deux seins;biberon;lait maternel;lait infantile;a fait caca;a fait pipi;couche;caca marron;caca jaune;caca vert;caca liquide;s\'est endormi;s\'est réveillé;sieste;j\'ai tiré;tire-lait;température;degrés;Doliprane;paracétamol;vitamine D;gouttes;pèse;kilos;mesure;centimètres;sur le ventre;bain;a régurgité;a vomi;compote;purée;millilitres;minutes;une demi-heure;un quart d\'heure;du matin;de l\'après-midi;du soir;il y a'
};
// The words that hold a phrase together and the numbers, for Vosk's list (it hears only listed words, the rest is "[unk]").
const VOZ_GLUE = {
  pt: 'a o as os à às ao de do da dos das e em no na nos nas um uma com por pelas pelos para que há foi fez deu dei tomou bebeu comeu esteve ficou já depois também agora hoje ontem durante cerca uns umas mais menos e meia quarto não aliás zero dois duas três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezasseis dezassete dezoito dezanove vinte trinta quarenta cinquenta sessenta setenta oitenta noventa cem cento duzentos duzentas trezentos vírgula hora horas minuto',
  'pt-BR': 'a o as os à às ao de do da dos das e em no na nos nas um uma com por pelas pelos para que faz há foi fez deu dei tomou bebeu comeu ficou já depois também agora hoje ontem durante uns umas mais menos meia não zero dois duas três quatro cinco seis sete oito nove dez onze doze treze quatorze catorze quinze dezesseis dezessete dezoito dezenove vinte trinta quarenta cinquenta sessenta setenta oitenta noventa cem cento duzentos duzentas trezentos vírgula hora horas minuto',
  en: 'a an the of at on in and then for to from he she it was is had has did with about around ago some also no yes now today yesterday for half past quarter to oh clock am pm point one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred hour hours minute ate drank fed took gave',
  es: 'a al el la los las de del y en con por para que se le lo un una unos hace hizo ya muy le di tomó bebió comió estuvo después luego también ahora hoy ayer durante y media cuarto menos no cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa cien ciento doscientos trescientos coma hora horas minuto',
  fr: 'à au aux le la les de du des et en avec pour que il elle un une est a ai vers son sa il y puis ensuite aussi maintenant aujourd\'hui hier pendant et demie quart moins non zéro deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize vingt trente quarante cinquante soixante cent deux-cents virgule heure heures minute h a bu a mangé a pris donné'
};
// lang: 'pt', 'pt-BR', 'en', 'es', 'fr'; extra: the medicines saved in this app (names only)
function vozBias(lang, extra) {
  const L = VOZ_BIAS[lang] ? lang : (lang || '').slice(0, 2);
  const out = (VOZ_BIAS[L] || VOZ_BIAS.pt).split(';').concat((extra || []).filter(Boolean).map(String));
  return [...new Set(out.map(s => s.trim()).filter(s => s && s.length <= 40))].slice(0, 60);
}
function vozWords(lang, extra) {
  const L = VOZ_GLUE[lang] ? lang : (lang || '').slice(0, 2), w = new Set();
  for (const s of vozBias(lang, extra).concat((VOZ_GLUE[L] || VOZ_GLUE.pt).split(' '))) for (const x of s.toLowerCase().split(/[\s;]+/)) if (/^[\p{L}'-]+$/u.test(x)) w.add(x);
  return [...w];
}
