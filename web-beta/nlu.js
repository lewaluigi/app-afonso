'use strict';
/* Understanding questions for the local assistant. Rules only, on the phone, nothing leaves it.
   nluParse(text, ctx) returns { intent, conf, alts, ent, lang, n }:
   - n: the normalised text (lower case, no accents, numbers as digits, durations in minutes, clock times as h:mm);
   - ent: what was mentioned (kind of record, periods, quantities, comparison, side, stool colour and texture, milk, clock time, app topic);
   - intent: what is being asked, with a confidence from 0 to 1 and, when unsure, the two readings to offer (alts).
   Works the same in pt, pt-BR, en, es and fr, whatever the app language: the words of all of them are known,
   and the language of the question only settles words that mean different things in different languages.
   No DOM and no app state here, so it runs in tests as it is. */

// ---------- normalisation ----------
const NLU_LANGS = ['pt', 'en', 'es', 'fr'];
const nluFlat = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// Words that only one language uses, to tell which language a question is in.
const NLU_LANG_HINTS = {
  pt: /\b(nao|hoje|ontem|anteontem|quando foi|quantas|quantos|quanto tempo|esta a|estava|fez|meu|minha|ultima|ultimo|ha quanto|dormiu|mamou|fralda|fraldas|coco|xixi|biberao|bebe|obrigad[oa]|ola|voce|mamadeira|soneca|tambem|agora|madrugada|semana passada|noite|dia|e normal|porque|pra|pro|ta|tava|devo|posso|comeu|tomou|teve|ele|ela|ja|muito|mais|menos|sesta|febre|banho|vacina|peso|como|qual)\b/g,
  en: /\b(the|how|what|when|did|does|do|is|was|many|much|last|today|yesterday|since|ago|should|my|thanks|thank|hello|hi|night|he|she|has|had|feed|feeds|sleep|slept|poo|poop|nappy|nappies|diaper|diapers|bottle|bottles|wet|dirty|week|tonight|morning|average|normal|next|time|baby|can|i|we|it|of|in|on|and)\b/g,
  es: /\b(hoy|ayer|anteayer|cuando|cuanto|cuantos|cuantas|durmio|comio|mamo|panal|panales|hace|el|los|las|mi|y|ultimo|ultima|desde|gracias|hola|pecho|toma|tomas|biberon|biberones|caca|pis|semana pasada|anoche|noche|es normal|por que|porque|debo|puedo|esta|bebe|siesta|fiebre|bano|vacuna|peso|como|cual|duerme|ha|le)\b/g,
  fr: /\b(aujourd|hui|hier|avant hier|quand|combien|il|elle|est|mon|ma|des|du|les|nuit|cette|ce|merci|bonjour|salut|depuis|dernier|derniere|tetee|tetees|couche|couches|biberon|biberons|pipi|caca|selles|sommeil|dormi|dort|semaine derniere|normal|pourquoi|dois|peux|bebe|sieste|fievre|bain|vaccin|poids|comment|quel|quelle|a t il|t elle|je|on|et)\b/g
};
function nluLang(flat, fallback) {
  let best = fallback && fallback.slice(0, 2) || 'pt', top = 0;
  const sc = {};
  for (const l of NLU_LANGS) { const m = flat.match(NLU_LANG_HINTS[l]); sc[l] = m ? m.length : 0; }
  // a tie keeps the app language
  if (sc[best] != null) top = sc[best];
  for (const l of NLU_LANGS) if (sc[l] > top) { top = sc[l]; best = l; }
  return best;
}

// Short forms and spellings that come from typing fast or from dictation. Per language, because "ta", "to" or "pro" mean different things.
const NLU_SHORT = {
  pt: { ta: 'esta', tava: 'estava', to: 'estou', tou: 'estou', pra: 'para', pro: 'para o', pros: 'para os', pras: 'para as', q: 'que', oq: 'o que', vc: 'voce', ce: 'voce', tb: 'tambem', tbm: 'tambem', hj: 'hoje', ontm: 'ontem', qnd: 'quando', qd: 'quando', qdo: 'quando', qto: 'quanto', qtos: 'quantos', qtas: 'quantas', qnt: 'quanto', qnts: 'quantos', qntas: 'quantas', pq: 'porque', porq: 'porque', mt: 'muito', mto: 'muito', mts: 'muitos', dps: 'depois', msm: 'mesmo', bb: 'bebe', n: 'nao', qnto: 'quanto', qnta: 'quanta', qntos: 'quantos', kkk: '', kkkk: '', rs: '', vovo: 'avo', vovos: 'avos', vo: 'avo', agr: 'agora', dnv: 'de novo', obg: 'obrigado', brigado: 'obrigado', brigada: 'obrigada', tmb: 'tambem', hrs: 'horas', hr: 'hora', mins: 'min', minutos: 'min', minuto: 'min', fraudas: 'fraldas', frauda: 'fralda', febe: 'febre', cesta: 'sesta', cestas: 'sestas', biberon: 'biberao', biberons: 'biberoes', biberam: 'biberao', biberão: 'biberao', mamadera: 'mamadeira', cocô: 'coco', xixis: 'xixi', chichi: 'xixi', bolsou: 'bolcou', golfou: 'bolcou', golfar: 'bolcar', bolsar: 'bolcar', mililitros: 'ml', mililitro: 'ml', mls: 'ml', gramas: 'g', grama: 'g', quilos: 'kg', quilo: 'kg', kilos: 'kg', kilo: 'kg', quilogramas: 'kg', centimetros: 'cm', centimetro: 'cm', onças: 'oz', oncas: 'oz', onca: 'oz' },
  en: { u: 'you', ur: 'your', r: 'are', whats: 'what is', hows: 'how is', wheres: 'where is', whens: 'when is', didnt: 'did not', hasnt: 'has not', isnt: 'is not', wasnt: 'was not', doesnt: 'does not', dont: 'do not', cant: 'can not', hrs: 'hours', hr: 'hour', mins: 'min', minutes: 'min', minute: 'min', bc: 'because', cuz: 'because', pls: 'please', plz: 'please', thx: 'thanks', ty: 'thanks', tmrw: 'tomorrow', tonite: 'tonight', nite: 'night', b4: 'before', milliliters: 'ml', millilitres: 'ml', milliliter: 'ml', millilitre: 'ml', mls: 'ml', ounces: 'oz', ounce: 'oz', pounds: 'lb', pound: 'lb', lbs: 'lb', grams: 'g', gram: 'g', kilos: 'kg', kilo: 'kg', kilograms: 'kg', inches: 'inch', centimeters: 'cm', centimetres: 'cm', diapee: 'diaper', wen: 'when', avg: 'average', drinkin: 'drinking', wat: 'what', hw: 'how', hes: 'he is', shes: 'she is', its: 'it is', sleepin: 'sleeping', feedin: 'feeding', poopy: 'poop', pooped: 'poop', pood: 'poo', peed: 'pee', napped: 'nap', nappys: 'nappies' },
  es: { q: 'que', k: 'que', ke: 'que', xq: 'porque', pq: 'porque', porq: 'porque', tb: 'tambien', tmb: 'tambien', x: 'por', hrs: 'horas', hr: 'hora', mins: 'min', minutos: 'min', minuto: 'min', bb: 'bebe', bbe: 'bebe', mililitros: 'ml', mililitro: 'ml', mls: 'ml', gramos: 'g', gramo: 'g', kilos: 'kg', kilo: 'kg', kilogramos: 'kg', centimetros: 'cm', onzas: 'oz', onza: 'oz', biberon: 'biberon', vivero: 'biberon', biveron: 'biberon', chichi: 'pis', pipi: 'pis' },
  fr: { qd: 'quand', pk: 'pourquoi', cest: 'c est', quil: 'qu il', quils: 'qu ils', jai: 'j ai', jen: 'j en', jsuis: 'je suis', chui: 'je suis', chuis: 'je suis', jpp: 'je n en peux plus', keske: 'qu est ce que', kesk: 'qu est ce que', aujourdhui: 'aujourd hui', ptit: 'petit', ptite: 'petite', bibi: 'biberon', bibis: 'biberons', dodo: 'sommeil', pq: 'pourquoi', pkoi: 'pourquoi', bcp: 'beaucoup', tjr: 'toujours', tjrs: 'toujours', stp: 's il te plait', svp: 's il vous plait', hrs: 'heures', mn: 'min', mins: 'min', minutes: 'min', minute: 'min', bb: 'bebe', millilitres: 'ml', millilitre: 'ml', mls: 'ml', grammes: 'g', gramme: 'g', kilos: 'kg', kilo: 'kg', kilogrammes: 'kg', centimetres: 'cm', onces: 'oz', once: 'oz', tetees: 'tetees', teter: 'tetee', tete: 'tete' }
};

// Numbers written as words, with the joining word of each language ("vinte e cinco", "twenty-five", "veinticinco", "quatre-vingt-dix").
const NLU_NUM = {
  pt: { j: 'e', w: { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14, quinze: 15, dezasseis: 16, dezesseis: 16, dezassete: 17, dezessete: 17, dezoito: 18, dezanove: 19, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, trezentas: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900 }, dec: /^(virgula|ponto)$/ },
  en: { j: 'and', w: { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 'x100' }, dec: /^point$/ },
  es: { j: 'y', w: { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintiun: 21, veintiuna: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500, seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900 }, dec: /^(coma|punto)$/ },
  fr: { j: 'et', w: { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 'x100', cents: 'x100' }, dec: /^virgule$/ }
};
// "um", "uma", "un", "une", "one" are also articles: they only become 1 next to a unit, a time word or another number.
const NLU_ART = /^(um|uma|un|une|una|uno|one)$/;
const NLU_UNIT_NEXT = /^(ml|oz|g|kg|cm|inch|lb|min|h|hora|horas|hour|hours|heure|heures|grau|graus|degree|degrees|grado|grados|degre|degres|vez|vezes|time|times|fois|fralda|fraldas|biberao|biberoes|mamada|mamadas|dia|dias|day|days|jour|jours|semana|semanas|week|weeks|semaine|semaines|mes|meses|month|months|mois|ano|anos|year|years|an|ans|noite|noites|night|nights|noche|noches|nuit|nuits)$/;
function nluNumbers(toks, lang) {
  const out = [], N = NLU_NUM[lang] || NLU_NUM.pt, W = N.w;
  const val = t => /^\d+(\.\d+)?$/.test(t) ? +t : W[t];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]; let v = W[t];
    if (v == null) { out.push(t); continue; }
    if (v === 'x100') v = 100;
    // read the longest group of number words
    let total = 0, cur = v, last = v, j = i + 1, words = 1;
    if (lang === 'en' && t !== 'hundred' && toks[j] === 'hundred') { cur = v * 100; last = 100; j++; words++; }
    while (j < toks.length) {
      let k = j; if (toks[k] === N.j || toks[k] === '-') k++;
      let w = W[toks[k]]; if (w == null) break;
      if (w === 'x100') { cur = (cur || 1) * 100; last = 100; j = k + 1; words++; continue; }
      if (lang === 'fr' && (toks[k] === 'vingt' || toks[k] === 'vingts') && cur % 100 === 4) { cur += 76; last = 20; j = k + 1; words++; continue; }
      if (lang === 'fr' && cur % 100 >= 60 && cur % 100 < 100 && w >= 10 && w < 20 && last >= 20) { cur += w; last = w; j = k + 1; words++; continue; }
      if (w >= last && !(last >= 100 && w < 100)) break; // "duas tres fraldas" stays two numbers
      // "cuarenta treinta min", "trinta cinco min": tens never add tens, and in pt/es units join tens only with "e"/"y"
      if (last >= 20 && last < 100 && last % 10 === 0 && (w >= 10 || k === j && (lang === 'pt' || lang === 'es'))) break;
      if (last < 10 && w < 10) break;
      // (French: "et" joins the tens only to "un" and "onze", "vingt et un", "soixante et onze"; "vingt et deux" is two numbers)
      if (lang === 'fr' && k > j && toks[j] === 'et' && !/^(un|une|onze)$/.test(toks[k])) break;
      if (last > 10 && last < 20 || last === 10 && (lang !== 'fr' || w < 7)) break; // "twelve ten" is a clock time, not 22; "dix deux" is not 12
      cur += w; last = w; j = k + 1; words++;
    }
    total += cur;
    const next = toks[j];
    if (words === 1 && NLU_ART.test(t) && !(next && (NLU_UNIT_NEXT.test(next) || next === 'e' || next === 'y' || next === 'et' || next === 'and')) && !/^(as|at|las|pelas|vers)$/.test(toks[i - 1] || '')) { out.push(t); continue; }
    out.push(String(total)); i = j - 1;
  }
  // decimals: "38 virgula 5", "thirty eight point five"
  for (let i = 1; i < out.length - 1; i++) if (N.dec.test(out[i]) && /^\d+$/.test(out[i - 1]) && /^\d+$/.test(out[i + 1])) { out.splice(i - 1, 3, out[i - 1] + '.' + out[i + 1]); i--; }
  void val;
  return out;
}

// Durations to minutes and clock times to h:mm. Runs on the text once numbers are digits.
const NLU_CLOCK_PREP = '(?:as|a|pelas|por volta das|at|around|about|a las|las|sobre las|hacia las|vers|des|depuis|since|desde as|desde las|from|das|de las)';
const NLU_CLOCK_PREP_EN = '(?:at|around|about|since|from)';
function nluTimes(n, lang) {
  const P = lang === 'en' ? NLU_CLOCK_PREP_EN : NLU_CLOCK_PREP;
  // after a clock word, "3 e meia", "3 heures et demie", "3 y media", "3 horas" are times of day, not durations
  n = n.replace(new RegExp('\\b(' + P + ') (\\d{1,2}) (?:horas? |heures? )?(?:e meia|y media|et demie?)\\b', 'g'), '$1 $2:30')
    .replace(new RegExp('\\b(' + P + ') (\\d{1,2}) (?:horas? |heures? )?(?:e (?:1 |um )?quarto|y cuarto|et quart)\\b', 'g'), '$1 $2:15')
    .replace(new RegExp('\\b(' + P + ') (\\d{1,2}) (?:horas?|heures?|hours?|o clock)\\b', 'g'), '$1 $2:00');
  const R = [
    // durations
    [/\b(?:1 |uma |an? |una |une )?(?:hora e meia|hour and a half|hora y media|heure et demie)\b/g, '90 min'],
    [/\b1 and a half hours?\b/g, '90 min'],
    [/\b(\d+) (?:and a half hours|horas y media|heures et demie)\b/g, (m, a) => (a * 60 + 30) + ' min'],
    [/\b(\d+(?:\.\d+)?) ?(?:horas?|hours?|hrs?|heures?)\b(?! (?:e|y|et) meia)(?! da| de la| du)/g, (m, a) => Math.round(a * 60) + ' min'],
    [/\b(?:meia hora|half an? hour|media hora|demi[ -]?heure|une demi heure)\b/g, '30 min'],
    // clock times
    [/\b(\d{1,2}) ?h ?(\d{2})\b/g, '$1:$2'],
    [/\bhalf past (\d{1,2})\b/g, '$1:30'], [/\bquarter past (\d{1,2})\b/g, '$1:15'], [/\bquarter to (\d{1,2})\b/g, (m, a) => ((+a + 11) % 12 || 12) + ':45'],
    [/\b(\d{1,2}) (?:horas? )?(?:e meia|y media|heures? et demie?|et demie?)\b/g, '$1:30'],
    [/\b(\d{1,2}) (?:horas? )?(?:e (?:1 |um )?quarto|y cuarto|heures? et quart|et quart)\b/g, '$1:15'],
    [/\b(\d{1,2}) (?:horas? )?(?:menos (?:1 |um )?quarto|menos cuarto|heures? moins le quart|moins le quart)\b/g, (m, a) => ((+a + 23) % 24) + ':45'],
    [new RegExp('\\b' + P + ' (\\d{1,2}) e (\\d{1,2})\\b', 'g'), (m, a, b) => m.replace(/(\d{1,2}) e (\d{1,2})$/, a + ':' + String(b).padStart(2, '0'))]
  ];
  for (const [re, to] of R) n = n.replace(re, to);
  // "às 3h", "a las 3", "vers 3 h", "at 3": a clock time without minutes
  n = n.replace(new RegExp('\\b(' + P + ') (\\d{1,2})(?: ?h\\b| horas?\\b| heures?\\b| o clock\\b)?(?![:\\d.]| ?(?:ml|oz|lb|inch|min|kg|g|cm|graus|degrees|grados|degres|dias|days|jours|semanas|weeks|meses|months|vezes|times|fois|derniers|dernieres|ultimos|ultimas))', 'g'), '$1 $2:00');
  return n;
}

// Corrections for words that dictation and fast typing often get wrong, on the joined text.
const NLU_FIX = [
  // words that dictation splits in two or hears as something else
  [/\bfral da(s?)\b/g, 'fralda$1'], [/\bso neca(s?)\b/g, 'soneca$1'], [/\bres pira\b/g, 'respira'], [/\bcon vulsi(on|ao)\b/g, 'convulsi$1'], [/\ba paga\b/g, 'apaga'], [/\bdes (do|da|de|del|que)\b/g, (m, a) => ({ do: 'desde o', da: 'desde a', de: 'desde', del: 'desde el', que: 'desde que' })[a]],
  [/\b(?:vive ron|bibi rond?|bi beron|vi veron|bibe ron)\b/g, 'biberon'], [/\bcal poll?\b/g, 'calpol'], [/\bnext those of\b/g, 'next dose of'], [/\b(?:bem o rom|ben o ron|bem u rom|ben u rom|bem o ron)\b/g, 'benuron'], [/\b(?:dolly prane|doli prane)\b/g, 'doliprane'],
  [/\bnez sance\b/g, 'naissance'], [/\bcet ennui\b/g, 'cette nuit'], [/\bsafe lee\b/g, 'safely'], [/\blang which\b/g, 'language'], [/\b(he|she|baby|they) way\b/g, '$1 weigh'], [/\bway now\b/g, 'weigh now'],
  [/\bcroutes? (?:deux|de) laits?\b/g, 'croutes de lait'], [/\b(\d+) (?:e|em) meio\b/g, '$1.5'], [/\bday before(?! yesterday)\b/g, 'day before yesterday'],
  [/\bmama da\b/g, 'mamada'], [/\bxi xi\b/g, 'xixi'], [/\bco co\b/g, 'coco'], [/\ba rotar\b/g, 'arrotar'], [/\bmama deira\b/g, 'mamadeira'], [/\bmili litros\b/g, 'ml'],
  [/\bbe be\b/g, 'bebe'], [/\bbiber ao\b/g, 'biberao'], [/\bfra lda\b/g, 'fralda'], [/\bvacin a\b/g, 'vacina'],
  [/\b(\d+) ?mililitros?\b/g, '$1 ml'], [/\b(\d+) ?(?:graus|degrees|grados|degres)(?: celsius| centigrados)?\b/g, '$1 graus'],
  [/\b(\d+(?:\.\d+)?) ?c\b/g, '$1 graus'], [/\btummytime\b/g, 'tummy time'], [/\bnappie\b/g, 'nappy'],
  [/\bpo+(?:p|ps)?y?\b/g, 'poo'], [/\bpe+\b/g, 'pee'], [/\bwee+\b/g, 'wee'], [/\bdiaper change\b/g, 'diaper'], [/\bnappy change\b/g, 'nappy'],
  [/\bs il\b/g, 'sil'], [/\bt il\b/g, 'til'], [/\bt elle\b/g, 'telle']
];

function nluNorm(text, appLang) {
  let s = nluFlat(text).slice(0, 300);
  s = s.replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)\.(\d{3})\b/g, '$1$2') // 38,5 -> 38.5; 1.200 -> 1200
    .replace(/(\d)\s*(ml|oz|kg|cm|g|lb|h|min)\b/g, '$1 $2').replace(/°\s*c?/g, ' graus ').replace(/(\d)\s*%/g, '$1 %')
    .replace(/['’`´]/g, ' ').replace(/[^a-z0-9:.\s-]+/g, ' ').replace(/(^|\s)[.-]+|[.-]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  const lang = nluLang(s, appLang);
  const SH = NLU_SHORT[lang] || {};
  let toks = s.split(' ').filter(Boolean).flatMap(t => t.includes('-') && !/^\d/.test(t) ? t.split('-').filter(Boolean) : [t]).map(t => SH[t] != null ? SH[t] : t).join(' ').split(' ');
  // English contractions after the apostrophe became a space: "what s" -> "what is", "didn t" -> "did not"
  if (lang === 'en') toks = toks.join(' ').replace(/\b(what|how|where|when|it|that|he|she|there|who) s\b/g, '$1 is').replace(/\b(did|has|is|was|does|do|have|ca|wo|could|should) n t\b/g, (m, a) => (a === 'ca' ? 'can' : a === 'wo' ? 'will' : a) + ' not').replace(/\b(i|you|we|they) (m|re|ve|ll|d)\b/g, (m, a, b) => a + ' ' + ({ m: 'am', re: 'are', ve: 'have', ll: 'will', d: 'had' })[b]).split(' ');
  toks = nluRepair(toks, lang);
  toks = nluNumbers(toks, lang);
  let n = toks.join(' ');
  for (const [re, to] of NLU_FIX) n = n.replace(re, to);
  if (lang === 'es') n = n.replace(/\ba hora\b(?! de)/g, 'ahora');
  n = nluTimes(n, lang).replace(/\s+/g, ' ').trim();
  return { n, lang };
}

// ---------- entities ----------
// Kinds of record. A word can be marked for one language only ("mama" is "mother" in Spanish, "come" is a verb in English).
const NLU_KINDS = [
  ['dirty', /\b(fraldas? sujas?|fralda com coco|coco|cocos|caca|cacas|fezes|evacu\w*|poo|poos|poop|poops|dirty (?:nappy|nappies|diaper|diapers)|dirty|stools?|bowel movements?|bm|heces|deposicion\w*|panal(?:es)? sucios?|sucios?|selles?|couches? sales?|popo|fait caca)\b/],
  ['wet', /\b(xixi|pipi|pis|urin\w*|molhad\w*|wee|wees|pee|pees|wet (?:nappy|nappies|diaper|diapers)|wet|mojad\w*|mouille\w*)\b/],
  ['bottle', /\b(biberao|biberoes|biberon|biberones|biberons|mamadeiras?|bottles?|bottle ?fe(?:d|eds?|eding)|formula feeds?|tetero|ml|oz)\b/],
  ['breast', /\b(mamad\w*|mamou|mamar|mamava|mamando|mamaram|mamei|til tete|telle tete|il a tete|elle a tete|maminha|chucha|peito|amament\w*|aleit\w*|breast ?fe\w*|breast|breasts|nurs(?:e|ed|es|ing)|latch\w*|teta|pecho|tomas? de pecho|mamo|amamant\w*|tetees?|teter|tetait|a tete|sein|seins|allait\w*)\b/],
  ['breast', /\bmama\b/, ['pt']],
  ['solid', /\b(solidos?|papas?|papinhas?|sopas?|fruta|frutas|pure|pures|comida solida|solids?|purees?|weaning|baby food|papillas?|compotes?|diversification|petits pots|cereais|cereales|cereals?|legumes)\b/],
  ['feed', /\b(comeu|comer|comida|comidas|refeic\w*|alimenta\w*|bebeu|bebendo|eat|eats|eating|eaten|fed|feeds?|feeding|meals?|drank|drink\w*|comio|comer|alimentacion|bebio|repas|mange\w*|nourri\w*|a bu|boit|a mange)\b/],
  ['feed', /\b(come|comeu|leite)\b/, ['pt']], ['feed', /\bate\b|\bmilk\b/, ['en']], ['feed', /\b(tomas?|toma|come|leche)\b/, ['es']], ['feed', /\b(?:til|telle|a|il a|elle a) bu\b|\blait\b/, ['fr']],
  ['nap', /\b(sestas?|soneca\w*|cochil\w*|naps?|napping|siestas?|siestes?)\b/],
  ['sleep', /\b(sono|sonos|dorm\w*|durm\w*|dort|adorm\w*|deitar|deitou|acord\w*|sleep\w*|slept|asleep|wake\w*|woke|awake|bedtime|sueno|suenos|duerm\w*|despert\w*|sommeil|endorm\w*|coucher|couche a|reveil\w*|reveill\w*|nuit complete)\b/],
  ['temp', /\b(temperatura\w*|febre|febril|graus|fever\w*|temperature|temp|degrees|fiebre|grados|fievre|degres)\b/],
  ['med', /\b(medica\w*|medicamentos?|remedios?|vitamina\w*|gotas|xaropes?|ben u ron|benuron|doses?|dosis|paracetamol|ibuprofeno|brufen|medicin\w*|meds|vitamins?|drops|syrup|calpol|tylenol|jarabe|apiretal|dalsy|medicament\w*|vitamines?|gouttes|sirop|doliprane|vitamine d)\b/],
  ['weight', /\b(peso|pesa|pesou|pesava|pesaba|pesait|pesand\w*|weighing|was born at|nasceu com|nacio con|faisait \d|pesagem|pesagens|kg|weigh\w*|lb|poids|pese|pesee|birth weight|ao nascer|al nacer|a la naissance|at birth|engord\w*|gain\w* weight)\b/],
  ['height', /\b(altura|comprimento|mede|mediu|estatura|cm|height|length|tall|talla|mide|longitud|taille|mesure|inch|cresceu)\b/],
  ['bath', /\b(banhos?|bath\w*|banos?|bano|banar\w*|bain|bains)\b/],
  ['tummy', /\b(brucos|tummy ?time|tummy|boca abajo|sur le ventre|temps sur le ventre)\b/],
  ['pump', /\b(extrac\w*|extrai\w*|tirei leite|tirar leite|bomba(?: de leite)?|pump\w*|expressed|expressing|sacaleches|extraje|tire ?lait|tirage|lait tire)\b/],
  ['vax', /\b(vacin\w*|vaccin\w*|vacun\w*|immunis\w*|immuniz\w*|imuniza\w*|shots|jabs)\b/],
  ['note', /\b(notas?|apontamentos?|notes?|anotac\w*)\b/],
  ['appt', /\b(consultas?|appointments?|check ?ups?|revis\w*|citas?|rendez vous|rdv|visita (?:ao|a) (?:medico|pediatra)|visite)\b/]
];
const NLU_KIND_ORDER = ['dirty', 'wet', 'bottle', 'breast', 'solid', 'pump', 'tummy', 'nap', 'sleep', 'temp', 'med', 'vax', 'weight', 'height', 'bath', 'nappy', 'feed', 'appt', 'note'];
const NLU_NAPPY = /\b(fraldas?|mudas?|nappy|nappies|diapers?|panal(?:es)?|couches?)\b/;

const NLU_MON = {}; // name of the month -> 0 to 11
['janeiro january enero janvier', 'fevereiro february febrero fevrier', 'marco march marzo mars', 'abril april avril', 'maio may mayo mai', 'junho june junio juin', 'julho july julio juillet', 'agosto august aout', 'setembro september septiembre setiembre septembre', 'outubro october octubre octobre', 'novembro november noviembre novembre', 'dezembro december diciembre decembre'].forEach((l, i) => l.split(' ').forEach(w => { NLU_MON[w] = i; }));
const NLU_MONS = Object.keys(NLU_MON).join('|');
const NLU_WD = { segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6, domingo: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6, sunday: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, domingo_: 0, lundi: 1, mardi: 2, mercredi: 3, jeudi: 4, vendredi: 5, samedi: 6, dimanche: 0 };
// Periods: each match gives { p, n?, wd?, i } (i: position, so "hoje e ontem" keeps its order).
const NLU_ORD = '(?::00)?(?: ?(?:st|nd|rd|th|er))?'; // "3rd", "1er"; and "a 3 de novembro", read as a clock time before the month was seen
const NLU_PERIODS = [
  // dates: "de 1 a 7 de novembro", "3 de novembro (de 2026)", "november 3rd", "desde novembro", "em novembro", "no dia 15", "na segunda", "ha 3 dias"
  ['span', new RegExp('\\b(?:(?:de|do|entre|from|between|del|du|depuis|since|desde)(?: el| le| the| o| os)?(?: dias?| days?| jours?)? )?(\\d{1,2})' + NLU_ORD + '(?: (?:de |of )?(' + NLU_MONS + '))? (?:a|ao|e|to|and|al|y|et|au|until|ate)(?: o| el| le| the)?(?: dia)? (\\d{1,2})' + NLU_ORD + ' (?:de |of )?(' + NLU_MONS + ')(?: (?:de |del )?(20\\d\\d))?\\b')],
  ['date', new RegExp('\\b(?:(desde|since|depuis) )?(?:(?:em|a|no|on|el|le|du|de|o|the) )?(?:(?:dia|the|el|le) )?(\\d{1,2})' + NLU_ORD + ' (?:de |of )?(' + NLU_MONS + ')(?: (?:de |del )?(20\\d\\d))?\\b')],
  ['dateEn', new RegExp('\\b(?:(since) )?(?:on )?(' + NLU_MONS + ') (?:the )?(\\d{1,2})' + NLU_ORD + '(?: (20\\d\\d))?(?! ?(?:ml|oz|min|graus|kg|g|cm))\\b')],
  ['mon', new RegExp('\\b(?:(desde|since|depuis) |(?:em|in|en|durante|during|pendant|de|of|do|no|au|este|this|ce|o|todo o|whole|all) )(?:(?:o |el |le )?(?:mes|mois|month) (?:de |of |d )?)?(?:todo |all |tout )?(' + NLU_MONS + ')(?: (?:de |del )?(20\\d\\d|passado|last|pasado|dernier))?\\b')],
  ['mon', new RegExp('()\\b(' + NLU_MONS.split('|').filter(m => !/^(may|march|mars|mai|marco|marzo|abril|maio)$/.test(m)).join('|') + ')(?: (?:de |del )?(20\\d\\d))?\\b')],
  ['dayN', /\b(?:(desde o|since the|desde el|depuis le) (?:dia )?|(?:no|do|on the|el|le) (?:dia )?|dia )(\d{1,2})(?::00)?(?: ?(?:st|nd|rd|th|er))?(?! ?(?:ml|oz|min|graus|kg|g|cm|h|vezes|times|fois|veces|dias|days|jours|semanas|weeks|semaines|meses|months|mois|ultim\w*|derni\w*|primeir\w*|premi\w*|primer\w*)\b)\b(?!:)/],
  ['agoD', /\b(?:ha|faz|hace|il y a) (\d{1,3}) (?:dias|jours)\b(?! (?:que|sem|without|sin|sans|qu)\b)|\b(\d{1,3}) days ago\b/],
  ['wd', /\b(?:na|no|nesta|neste|nessa|desta|on|last|this past|el|le) (?:passada |ultima |last )?(segunda|terca|quarta|quinta|sexta|sabado|domingo|monday|tuesday|wednesday|thursday|friday|saturday|sunday|lunes|martes|miercoles|jueves|viernes|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(?: feira)?(?! (?:vez|time|fois|semana|week|dose|toma)\b)(?: (?:passad[oa]|pasado|dernier))?\b/],
  ['30d', /\b(?:(?:n?o|el|en el) )?ultimo mes\b|\b(?:in |over |during )?the (?:last|past) month\b|\bpast month\b|\b(?:le |ce |au cours du )?dernier mois\b/],
  ['year', /\b(este ano|neste ano|this year|cette annee)\b/],
  ['lastyear', /\b(ano passado|last year|ano pasado|l an dernier|annee derniere|l an passe|annee passee)\b/],
  ['d2', /\b(anteontem|antes de ontem|day before yesterday|anteayer|antes de ayer|avant hier)\b/],
  ['yday', /\b(ontem|yesterday|ayer|hier)\b/],
  ['today', /\b(hoje|today|hoy|aujourd hui|aujourd|este dia|ce jour|ate agora|so far)\b/],
  ['night', /\b(esta noite|essa noite|nesta noite|nessa noite|a noite|durante a noite|de noite|noite passada|last night|tonight|overnight|at night|the night|esta noche|anoche|la noche|por la noche|de noche|cette nuit|la nuit derniere|la derniere nuit|la nuit|de nuit|nuit derniere)\b/],
  ['morning', /\b(esta manha|de manha|this morning|in the morning|esta manana|por la manana|ce matin|le matin)\b/],
  ['afternoon', /\b(esta tarde|a tarde|this afternoon|in the afternoon|por la tarde|cet apres midi|l apres midi)\b/],
  ['dawn', /\b(madrugada|de madrugada|early hours|small hours|middle of the night|petit matin|au petit matin|en pleine nuit)\b/],
  ['lastD', /\b(?:n?os |in the |over the |en los |dans les |les |durante os )?(?:ultim[oa]s?|last|past|derniers?|dernieres?) (\d+) (dias|days|jours|semanas?|weeks?|semaines?|meses|months?|mois)\b/],
  ['lastD', /\b(?:n?os |n?as |ces |les |los |las |the )?(\d+) (?:ultim[oa]s|derniers|dernieres|last) (dias|days|jours|semanas?|weeks?|semaines?|meses|months?|mois)\b/],
  ['lastH', /\b(?:nas |in the |en las |dans les |durante as |over the )?(?:ultimas?|last|past|ultimas|dernieres?) (\d+)(?: ?(?:min|h)\b|(?= ?(?:$|ours\b|oras\b|eures\b|hs\b)))/],
  ['lastHfr', /\b(?:les |des )?(\d+) (?:dernieres|derniers) (?:heures|h|min)\b/],
  ['lastH1', /\b(?:na |in the |en la |dans la )?(?:ultima hora|last hour|past hour|derniere heure)\b/],
  ['7d', /\b(ultimos? 7 dias|ultima semana|last 7 days|past 7 days|past week|7 derniers jours|derniere semaine|ultimos siete dias)\b/],
  ['lastweek', /\b(semana passada|a passada|com a passada|la pasada|que la pasada|la anterior|a anterior|the one before|na semana passada|semana anterior|last week|the week before|previous week|semana pasada|la semana pasada|semaine derniere|la semaine derniere|semaine precedente|semaine passee)\b/],
  ['week', /\b(esta semana|essa semana|nesta semana|desta semana|dessa semana|nessa semana|this week|esta semana|cette semaine|da semana|por semana|per week|a la semana|par semaine)\b/],
  ['lastmonth', /\b(mes passado|mes anterior|last month|previous month|mes pasado|mois dernier|mois passe|mois precedent)\b/],
  ['month', /\b(este mes|neste mes|this month|ce mois)\b/],
  ['since', /\b(?:desde|since|depuis) (?:a |o |el |la |le )?(segunda|terca|quarta|quinta|sexta|sabado|domingo|monday|tuesday|wednesday|thursday|friday|saturday|sunday|lunes|martes|miercoles|jueves|viernes|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/],
  ['birthX', /\b(?:ao nascer|at birth|al nacer|a la naissance)\b/],
  ['birth', /\b(desde que nasceu|desde o nascimento|desde que nasc\w*|since (?:he|she|they) (?:was|were) born|since birth|ever|desde que nacio|desde el nacimiento|depuis (?:sa |la )?naissance|depuis qu il est ne|depuis qu elle est nee|de sempre|sempre)\b/],
];
const NLU_DAILY = /\b(por dia|ao dia|a day|per day|each day|al dia|par jour|diari\w*|daily)\b/;
const NLU_CMP = [
  ['more', /\b(mais|more|longer|further|mas|plus|aumentar|aument\w*|increas\w*|cada vez mais)\b/],
  ['less', /\b(menos|less|fewer|shorter|moins|diminu\w*|decreas\w*|reduc\w*|baix\w*)\b/],
  ['same', /\b(igual|same|mesmo|mismo|pareil|meme)\b/],
  ['avg', /\b(media|medias|em media|average|on average|mean|promedio|en promedio|moyenne|en moyenne|tipicamente|typically|normalmente|usually|habitualmente|costuma|costumava|suele|d habitude|habituellement|geralmente|generally)\b/],
  ['trend', /\b(tendencia|trend|cada vez|getting|anda a|ultimamente|lately|recently|recentemente|evolu\w*|progress\w*|over time|ao longo|a lo largo|au fil)\b/],
  ['sincewhen', /\b(desde quando|since when|desde cuando|depuis quand)\b/],
  ['longest', /\b(mais longo|mais longa|maior|longest|biggest|mas largo|mas larga|mayor|plus long|plus longue|seguid\w*|stretch|de seguida|d affilee|sin despertar|sem acordar)\b/],
  ['shortest', /\b(mais curto|mais curta|menor|shortest|smallest|mas corto|plus court)\b/]
];
const NLU_COLORS = [['yellow', /\b(amarel\w*|yellow|amarill\w*|jaune)\b/], ['green', /\b(verdes?|green|vert|verte|vertes|verts)\b/], ['brown', /\b(castanh\w*|marrom|brown|marron|cafe)\b/], ['black', /\b(pret\w*|black|negr\w*|noir\w*)\b/], ['red', /\b(vermelh\w*|red|roj\w*|rouge|sangue|blood|sangre|sang)\b/], ['white', /\b(branc\w*|white|blanc\w*|palid\w*|pale|pal|cinzent\w*|grey|gray|gris)\b/]];
const NLU_TEXT = [['liquid', /\b(liquid\w*|aguad\w*|diarreia|watery|diarrh\w*|diarrea|liquide|explosiv\w*)\b/], ['soft', /\b(mole|moles|pastos\w*|soft|mushy|blanda|blando|pastos\w*|mou|molle)\b/], ['hard', /\b(dura|duras|duro|bolinhas|pellets?|hard|seco|seca|dur|dure|obstip\w*|prisao de ventre|constip\w*|estrenim\w*)\b/], ['mucus', /\b(muco|mucus|moco|mocos|glair\w*|slimy)\b/]];
const NLU_MILK = [['breast', /\b(leite materno|leite do peito|materno|breast ?milk|expressed milk|leche materna|lait maternel)\b/], ['formula', /\b(formula|leite artificial|leite em po|leite de lata|formula milk|leche de formula|leche artificial|lait infantile|lait artificiel|lait en poudre)\b/]];
const NLU_SIDE = [['L', /\b(esquerd\w*|left|izquierd\w*|gauche)\b/], ['R', /\b(direit\w*|right|derech\w*|droit\w*)\b/]];
// App topics for "how do I ..." questions.
const NLU_HELP = [
  ['share', /\b(partilh\w*|compartilh\w*|share|sharing|compart\w*|partag\w*|pareja|partner|conjoint|wife|husband|marido|mulher|esposa|esposo|mari|femme|o pai|a mae|the dad|the mum|her phone|his phone|telemovel dele|telemovel dela|celular dele|celular dela|movil de|telephone de|from (?:her|his) phone|ver os registos|ver os registros|see the (?:logs|entries)|convid\w*|invit\w*|codigo|code|qr|outro telemovel|outro celular|another phone|otro movil|autre telephone|famil\w*|sincroniz\w*|sync\w*|synchronis\w*|ligar|conectar|connect\w*)\b/],
  ['viewer', /\b(avos|avo|so leitura|so de leitura|so ver|so para ver|apenas ver|sem poder mexer|read only|view only|only see|only view|grandparents|grandma|grandpa|granny|abuel\w*|solo lectura|solo ver|grands parents|grand mere|grand pere|mamie|papi|lecture seule|seulement voir)\b/],
  ['carer', /\b(quem regista|quem registra|quem esta a registar|mudar (?:de )?(?:pai|mae)|trocar (?:de )?(?:pai|mae)|who logs|who is logging|switch (?:to )?(?:dad|mum|mom|parent)|quien registra|cambiar (?:de )?(?:padre|madre)|qui enregistre|changer (?:de )?(?:parent|papa|maman))\b/],
  ['export', /\b(export\w*|pdf|relatorio|report|informe|rapport|resumo para o (?:pediatra|medico)|summary for the (?:doctor|gp|paediatrician|pediatrician)|resumen para el pediatra|resume pour le pediatre|imprimir|print|imprimer|enviar ao medico|csv)\b/],
  ['delete', /\b(apag\w*|elimin\w*|delete|remove|borrar|borro|supprim\w*|efface\w*|corrig\w*|edit\w*|alterar|mudar a hora|change the time|correct|fix|cambiar la hora|modifier|desfazer|anular|undo)\b/],
  ['install', /\b(instal\w*|install\w*|ecra inicial|tela inicial|home screen|pantalla de inicio|ecran d accueil|atalho|shortcut|acceso directo|raccourci|apk|play store|offline|sem internet|without internet|sin internet|sans internet)\b/],
  ['remind', /\b(lembrete\w*|alarme\w*|reminder\w*|alarm\w*|alert\w*|recordatorio\w*|rappel\w*|notifica\w*|avisa\w*|aviso)\b/],
  ['theme', /\b(tema|modo noturno|modo escuro|dark mode|night mode|modo oscuro|modo nocturno|mode sombre|mode nuit|ecran sombre|fond noir|cores|colou?rs|letra|texto maior|bigger text|font|tamanho)\b/],
  ['lang', /\b(idioma|lingua|language|langue|ingles|english|espanhol|frances|unidades|units|onzas|ounces|imperial)\b/],
  ['backup', /\b(copia de seguranca|backup|copia de seguridad|sauvegarde|guardar os dados|save my data|restaur\w*|perder os dados|lose my data)\b/],
  ['baby', /\b(outro bebe|segundo bebe|gemeos|another baby|second baby|twins|otro bebe|gemelos|autre bebe|jumeaux|data de nascimento|date of birth|birthday|fecha de nacimiento|date de naissance|nome do bebe|baby s name|nombre del bebe|prenom)\b/],
  ['widget', /\b(widget)\b/],
  ['voice', /\b(voz|falar|ditar|microfone|voice|speak|dictat\w*|microphone|hablar|parler|dicter)\b/],
  ['privacy', /\b(privacidade|privacy|privacidad|confidentialite|dados vao|where (?:is|are) (?:my )?data|donde estan los datos|ou sont les donnees|seguro|safe|secure)\b/]
];

function nluMatchAll(defs, n, lang) {
  const out = [];
  for (const d of defs) {
    if (d[2] && !d[2].includes(lang)) continue;
    const re = new RegExp(d[1].source, 'g'); let m;
    while ((m = re.exec(n))) { out.push({ k: d[0], i: m.index, m }); if (!m[0]) re.lastIndex++; }
  }
  return out.sort((a, b) => a.i - b.i || b.m[0].length - a.m[0].length);
}

// ---------- medicines by name ----------
// A medicine named in a question is never swapped for another one. The names come from the records and the settings
// (opt.meds) and from the common names below; spelling, accents and language do not matter ("Vitamin D", "vitamina d"),
// the medicine does: a brand and its substance are not taken as the same thing.
const NLU_MED_ONE = [[/\baero[ -]?om\b/g, 'aerom'], [/\bbe[mn][ -]?[ou][ -]?r[ou][mn]\b/g, 'benuron'], [/\bibuprofen\w*/g, 'ibuprofeno'], [/\bparacetam\w*/g, 'paracetamol'], [/\bamoxi(?:cil\w*)?\b/g, 'amoxicilina'], [/\b(?:vitaminas?|vitamins?|vitamines?|vit)[ .-]+([bcdk]\d{0,2}|[ae]\d{0,2}(?= *(?:$|[?.!,;]| (?:hoje|ontem|today|yesterday|hoy|ayer|hier|aujourd|esta|this|cette|nos|nas|em|in|en)\b)))(?![a-z0-9])/g, 'vitamina_$1'], [/\b(?:vitaminas?|vitamins?|vitamines?)\b/g, 'vitamina'], [/\b(?:dolly prane|doli prane)\b/g, 'doliprane'], [/\bcal ?poll?\b/g, 'calpol'], [/\b(?:iron|hierro)\b/g, 'ferro'], [/\bprobiotic\w*|\bprobiotique\w*/g, 'probiotico'], [/\bsimethicone\b|\bsimeticon\w*/g, 'simeticone'], [/\bcortison\w*/g, 'cortisona'], [/\bantibiotic\w*|\bantibiotique\w*/g, 'antibiotico'],
  // the form of a medicine is the same word in every language
  [/\b(?:xaropes?|syrups?|jarabes?|sirops?)\b/g, 'xarope'], [/\b(?:gotas?|gotinhas?|gotitas?|drops?|gouttes?)\b/g, 'gotas'], [/\b(?:pomadas?|ointments?|pommades?)\b/g, 'pomada'], [/\b(?:cremes?|creams?|cremas?)\b/g, 'creme'], [/\b(?:supositorios?|suppositor\w+)\b/g, 'supositorio'], [/\b(?:comprimidos?|tablets?|pills?|pastillas?|comprimes?)\b/g, 'comprimido'], [/\b(?:saquetas?|sachets?|sobres)\b/g, 'saqueta']];
const NLU_MED_FORM = new Set(['xarope', 'gotas', 'pomada', 'creme', 'supositorio', 'comprimido', 'saqueta']);
const NLU_MED_STOP = /^(da|de|do|das|dos|e|a|o|as|os|the|of|para|pra|for|com|sem|del|la|el|los|las|le|les|des|du|l|d|y|et|and|pour|contre|contra|with|mg|ml|ui|iu|mcg|g|\d.*)$/;
const NLU_MED_KNOWN = new Set('benuron ibuprofeno paracetamol amoxicilina brufen nurofen advil motrin calpol tylenol panadol doliprane perdolan efferalgan dafalgan apiretal dalsy junifen termalgin aspirina aspirine aspirin nolotil cetirizina cetirizine zyrtec aerius desloratadina loratadina clavamox augmentin azitromicina zithromax cefaclor cefuroxima ventilan salbutamol ventolin prednisolona betametasona celestone omeprazol gaviscon infacol aerom simeticone colimil biogaia reuteri probiotico ferro ferrum benadryl antibiotico cortisona vigantol dedrops melatonina zinco zinc magnesio magnesium colirio smecta fenistil bepanthene atarax motilium bisolvon magnesia'.split(' '));
const NLU_MED_GEN = /^(gotas?|xaropes?|comprimidos?|supositorios?|solucao|suspensao|saquetas?|ampolas?|pomada|creme|oral|infantil|pediatric\w*|crianca|junior|baby|bebe|bebes|mg|ml|ui|iu|mcg|g|de|da|do|das|dos|e|the|of|para|for|com|sem|drops|syrup|jarabe|sirop|gouttes|medica\w*|medicin\w*|remedios?|dose|doses|manha|noite|tarde|dia|diaria|\d.*)$/;
function nluMedCanon(s) { let x = nluFlat(s).replace(/['’`´()/+]/g, ' ').replace(/\s+/g, ' ').trim(); for (const [re, to] of NLU_MED_ONE) x = x.replace(re, to); return x; }
const nluMedWords = s => nluMedCanon(s).split(/[^a-z0-9_]+/).filter(Boolean);
// The words that identify a medicine: "Paracetamol 40 mg/ml xarope" is "paracetamol". A name made only of general words keeps them.
function nluMedToks(name) { const a = nluMedWords(name), b = a.filter(w => !NLU_MED_GEN.test(w)); return b.length ? b : a; }
// every word of a name but the little ones and the strengths: "Xarope da tosse" is "xarope" and "tosse"
const nluMedFull = name => { const a = nluMedWords(name), b = a.filter(w => !NLU_MED_STOP.test(w)); return b.length ? b : a; };
// Does this record name answer to what was asked? All the words asked that belong to the name must be in it.
const nluMedIs = (name, m) => { const T = [...nluMedToks(name), ...nluMedFull(name)]; return m.toks.some(alt => alt.every(w => T.includes(w) || w === 'vitamina' && T.some(t => t.startsWith('vitamina')))); };
// The words of a question that are not the name of anything: who, when, how many, and the verbs of giving
const NLU_MED_CUT = new Set(('quando quantas quantos quanto qual quais que quem como onde porque foi foram era esta estava ha houve ultimo ultima ultimos ultimas proximo proxima primeiro primeira dei demos deram deu dar dado dada dados dadas tomou toma tomas tomado tomada tomar levou pus pusemos meti administrei ja ainda hoje ontem anteontem agora vez vezes dia dias semana semanas mes meses ano hora horas minutos noite manha tarde madrugada dose doses medicamento medicamentos medicacao remedio remedios bebe filho filha ele ela lhe ao aos na no nas nos em ate desde esta este estes estas esse essa isto isso passado passada passados passadas mais menos so tambem registo registos registro registros a as o os um uma uns umas e ou se me eu tu nos posso podes pode devo deve preciso falta total media por pela pelo pelas pelos cada mesmo antes depois entre com sem ml mg gramas quero saber ver mostra diz diga diz-me ' +
  'use used using usei usamos usar uso usado usamos utilise utilisee applied apply apliquei aplicar aplique ' +
  'when what which who how many much time times did do does was were is are has have had i we he she it him her baby last latest next first give gave given giving take took taken any some today yesterday now this that these those week weeks month months day days year hour hours minute minutes night morning afternoon evening tonight dose doses medicine medicines medication meds in on at the a an and or since until already yet again ago so far been there record records show me tell my his to from often about per each average total can should could may us our ever once twice ' +
  'cuando cuantas cuantos cuanto cual cuales quien fue fueron era ultimo ultima ultimos ultimas proximo proxima le di dimos dio dieron dar dado dada tomo tomado tomada tome he hemos ha han ya hoy ayer anteayer ahora vez veces dia dias semana mes meses hora horas noche manana tarde dosis medicamento medicamentos medicina medicinas medicacion bebe nino nina el ella lo la los las un una unos unas y o se en al hasta desde este esta estos estas pasado pasada mas menos solo tambien registro registros puedo debo total cada antes despues ' +
  'quand quel quelle quels quelles combien qui comment est ce est-ce a-t-il a-t-elle j ai ai-je avons avez a t il elle on lui leur je nous vous dernier derniere derniers dernieres prochain prochaine etait ete donne donnee donnes donner pris prise prises prendre deja encore hier aujourd hui aujourd\'hui maintenant fois jour jours semaine mois heure heures nuit matin soir midi apres-midi medicament medicaments bebe le la les l un une et ou si dans au aux en depuis jusque cette cet ces passe passee plus moins seulement aussi enregistrement enregistrements puis-je dois par chaque avant apres total').split(/\s+/));
// English puts what a medicine is for before it: "cough syrup". So the words said together are one name: "Xarope da
// tosse", "Soro oral", "Ben-u-ron Forte", "nose drops". A piece of the question, cut at every word of the list above.
function nluMedRuns(raw) {
  const R = String(raw).replace(/’/g, "'").replace(/\b([dl])['’](?=\p{L})/giu, '$1 ').split(/\s+/).filter(Boolean), out = []; let run = null, link = 0;
  for (let i = 0; i < R.length; i++) {
    const f = nluFlat(R[i]).replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ''), end = /[,;?!.:]$/.test(R[i]);
    if (!f) { run = null; continue; }
    const why = /^(para|pra|for|pour|contra|contre)$/.test(f), of = /^(de|da|do|das|dos|del|du|des|d|of|l|o|a|os|as|la|le|les|el|los|las|the)$/.test(f);
    if (run && (why || of)) { link = Math.max(link, why ? 2 : 1); continue; }
    if (NLU_MED_CUT.has(f) || why || of || /^\d+([.,:h]\d*)?(ml|mg|g)?$/.test(f)) { run = null; link = 0; continue; }
    if (!run) { run = []; out.push(run); link = 0; }
    run.push({ w: R[i].replace(/[,;?!.:]+$/, ''), f, link, i }); link = 0; if (end) run = null;
  }
  // the vitamins are one word with their letter ("vitamina d")
  return out.map(r => { const last = r[r.length - 1].i, more = /^vit(amin\w*)?$/.test(nluFlat(r[r.length - 1].w)) && R[last + 1] && /^[a-ek]\d{0,2}[?.,!]?$/i.test(R[last + 1]) ? last + 1 : last, said = R.slice(r[0].i, more + 1).join(' ').replace(/[,;?!.:]+$/, ''); return { said, r, c: nluMedWords(said).filter(w => !NLU_MED_STOP.test(w)) }; }).filter(x => x.c.length);
}
// What was asked: { q: as it was written, toks: [[words of one medicine], ...], near: names it may be a misspelling of }, or null.
function nluMedAsk(raw, names) {
  names = names || []; const W = nluMedWords(raw), full = names.map(nluMedFull).filter(t => t.length).sort((a, b) => b.length - a.length), out = [], said = [];
  // a question about giving something: there, common words may be a name too ("Nariz", "Tosse")
  const about = /\b(medic\w*|remedios?|doses?|dosis|toma|tomas|prises?|dei|demos|dado|dada|deu|gave|given|give|di|dimos|donne|donnee)\b/.test(W.join(' ')) || W.some(w => NLU_MED_FORM.has(w));
  const solid = w => NLU_MED_KNOWN.has(w) || w.startsWith('vitamina'), odd = w => !nluKnown(w) && !NLU_MED_GEN.test(w) || /^(forte?|plus|max|oral|rectal|rapid)$/.test(w);
  const runs = nluMedRuns(raw);
  for (const { said: s, r, c } of runs) {
    // the longest name of the records that is all in these words
    const hit = full.find(t => t.every(w => c.includes(w)) && (t.length > 1 || solid(t[0]) || NLU_MED_FORM.has(t[0]) || odd(t[0]) || about));
    const part = c.filter(w => solid(w) || w.length >= 4 && odd(w) && full.some(t => t.includes(w)));
    const base = hit || (part.length ? part : c.filter(w => NLU_MED_FORM.has(w))); if (!base.length) continue;
    const T = [...base], strong = base.some(solid), pos = w => r.find(x => nluMedWords(x.w).includes(w));
    // the other words said with it: part of the name, unless they are what a known medicine is for ("paracetamol para a febre")
    for (const w of c) if (!T.includes(w)) { const p = pos(w); if (strong ? odd(w) && (!p || !p.link) : !(p && p.link === 2 && hit && !hit.every(x => NLU_MED_FORM.has(x)))) T.push(w); }
    if (!out.some(x => x.join() === T.join())) { out.push(T); said.push(s); }
  }
  if (out.length) return { q: said.join(', '), toks: out, ...(out.every(t => /^(pomada|creme)$/.test(t[0])) ? { unsure: true } : {}) };
  // "o remédio da tosse", "the cough medicine": named by what it is for
  { const g = /\b(?:remedio|medicamento|medicina|medicament) (?:d[aeo]s? (?:la |el )?|del |para (?:[ao]s? |la |el |las |los )?|pour (?:la |le |les )?|contra (?:[ao]s? |la |el )?|contre (?:la |le )?)([a-z]{3,})\b/.exec(nluFlat(raw)) || /\b([a-z]{4,}) medicine\b/.exec(nluFlat(raw)); if (g && !NLU_MED_CUT.has(g[1]) && !/^(baby|other|same|right|wrong)$/.test(g[1])) return { q: g[0], toks: [[g[1]]], near: [] }; }
  const asWritten = t => String(raw).split(/[\s,;?!.]+/).find(x => { const c = nluMedWords(x); return c.length === 1 && c[0] === t || nluFlat(x) === t; }) || t, all = names.map(nluMedToks);
  // a word after "dei", "dose de", "medicamento" that is nothing the app knows: a medicine it does not know, or a misspelt one
  const F = nluFlat(raw).replace(/[^a-z0-9]+/g, ' ').trim();
  const re = /\b(?:dei|demos|deram|deu|dado|dada|dar|tomou|tomado|tomada|gave|given|give|took|taken|had|di|dimos|dio|dado|tomo|tomado|donne|donnee|pris|prise|doses?|dosis|tomas? de|toma|prises? de|medicament\w*|medicin\w*|remedio|xarope|syrup|jarabe|sirop)(?: (?:lhe|ao bebe|a bebe|him|her|the baby|al bebe|au bebe|le|lui|me|ja|of|de|da|do|d|o|a|os|as|the|el|la|los|las|l|du|des|any|some|algum|alguma|dose|doses|dosis|toma))* ([a-z][a-z0-9]+)\b/g;
  let m, w = null; while ((m = re.exec(F))) { if (m[1].length >= 4 && !nluKnown(m[1]) && !NLU_MED_GEN.test(m[1])) { w = m[1]; break; } re.lastIndex = m.index + 3; }
  // or any unknown word that is almost the name of a medicine in the records or of a common one
  const near = x => { const lim = x.length >= 7 ? 2 : 1, c = names.filter(nm => nluMedToks(nm).some(t => t.length >= 4 && nluDist(x, t, lim) <= lim)); return c.length ? c : null; };
  if (!w) for (const x of F.split(' ')) if (x.length >= 5 && !nluKnown(x) && (near(x) || [...NLU_MED_KNOWN].some(k => k.length >= 6 && nluDist(x, k, 1) <= 1))) { w = x; break; }
  if (w) { const u = runs.find(x => x.c.includes(w)); return { q: u ? u.said : asWritten(w), toks: [u ? u.c : [w]], near: near(w) || [], unsure: true }; }
  // "o último Smecta", "a dose de D3", "dei Neo-Sinefrina": a name with nothing the app knows, not a misspelling of one of its words
  const last = /\b(ultim[ao]s?|last|latest|dernier\w*|proxim[ao]|next|prochaine?)\b/.test(F);
  const u = about || last ? runs.find(x => x.c.some(y => y.length >= 2 && !nluKnown(y) && !NLU_MED_GEN.test(y) && (/\d/.test(y) || /-/.test(x.said) || y.length >= 3 && !nluNearest(y)))) : null;
  // what was given is what comes right after the verb, even a word the app knows ("já dei Tosse hoje?"): it is not "any medicine"
  const g = u || runs.find(x => new RegExp(`\\b(?:dei|demos|deram|gave|given|give|di|dimos|dio|donne|donnee)(?: (?:lhe|le|lui|him|her|the|o|a|os|as|el|la|los|las|du|de|des))* ${nluFlat(x.said).replace(/[^a-z0-9]+/g, ' ').trim()}\\b`).test(F));
  return g ? { q: g.said, toks: [g.c], near: [], unsure: true } : null;
}

// the patterns that need a number are not tried (nor built, on the first question) when there is none
const NLU_PERIODS0 = NLU_PERIODS.filter(p => !['span', 'date', 'dateEn', 'dayN', 'agoD', 'lastD', 'lastH', 'lastHfr'].includes(p[0]));
const NLU_MILKQ = /\b(?:quanto leite|how much milk|cuanta leche|combien de lait|quelle quantite de lait)\b/, NLU_AVGQ = /\b(?:media|average|mean|promedio|moyenne)\b/;
function nluEntities(n, lang, vocab, medAsk) {
  const ent = { kinds: [], periods: [], qty: [], nums: [], cmp: [] };
  const ks = nluMatchAll(NLU_KINDS, n, lang).map(x => x.k);
  if (vocab) for (const w in vocab) if (new RegExp('\\b' + w.replace(/[^a-z0-9 ]/g, '') + '\\b').test(n)) ks.push(vocab[w]);
  if (NLU_NAPPY.test(n)) ks.push('nappy');
  // a word that is nothing the app knows only counts as a medicine when no other kind of record was named
  // ("última toma de Smecta": the "toma" of a named medicine is not a feed)
  const tomaOf = medAsk && medAsk.unsure && new RegExp(`\\btomas? (?:de|da|do|del) (?:la |el |a |o )?${nluFlat(medAsk.q).replace(/-/g, '').replace(/[^a-z0-9]+/g, ' ').trim()}\\b`).test(nluFlat(n).replace(/[^a-z0-9]+/g, ' '));
  if (medAsk && !(medAsk.unsure && !tomaOf && ks.some(k => k !== 'med'))) { ent.med = medAsk; if (!ks.includes('med')) ks.push('med'); } else if (medAsk) ent.medOther = medAsk; // (what was given, when it is asked if it was)
  ent.kinds = [...new Set(ks)].sort((a, b) => NLU_KIND_ORDER.indexOf(a) - NLU_KIND_ORDER.indexOf(b));
  // "mudas de fralda com cocó" is dirty; "fralda" alone is any nappy
  ent.kind = ent.kinds[0] || null;
  if (ent.kinds.includes('wet') && ent.kinds.includes('dirty')) ent.kind = 'nappy';
  // "quantos ml de paracetamol": the millilitres are of the medicine, not of a bottle
  if (ent.kinds.includes('med') && ['bottle', 'feed', 'solid'].includes(ent.kind) && (ent.med || !/\b(biber\w*|bibero\w*|mamadeiras?|bottles?|formula|sopas?|papas?|comeu|bebeu|mamou)\b/.test(n))) ent.kind = 'med';
  // "quanto leite em média": millilitres, not how many feeds
  if (ent.kind === 'feed' && (NLU_MILKQ.test(n) && NLU_AVGQ.test(n) || /\b(?:(?:mais|menos) leite|(?:more|less) milk|(?:mas|menos) leche|(?:plus|moins) de lait)\b/.test(n))) ent.kind = 'bottle';
  // periods, in the order said
  const seen = new Set();
  const spans = [];
  for (const x of nluMatchAll(/\d/.test(n) ? NLU_PERIODS : NLU_PERIODS0, n, lang)) {
    const a = x.i, b = x.i + x.m[0].length;
    if (spans.some(([c, d]) => a >= c && b <= d)) continue; // inside a longer period ("noite passada", "semana passada")
    // two readings share words ("da semana" and "semana passada"): the longer one is the period
    const lastS = spans[spans.length - 1]; if (lastS && a < lastS[1]) { if (b - a <= lastS[1] - lastS[0]) continue; spans.pop(); ent.periods.pop(); seen.clear(); }
    if (x.k === 'birthX') continue; // "ao nascer" is about birth weight, not a period
    spans.push([a, b]);
    let p = { p: x.k, i: x.i };
    const y4 = v => /^20\d\d$/.test(v || '') ? +v : undefined, okD = v => +v >= 1 && +v <= 31;
    if (x.k === 'lastD') { const v = +x.m[1], u = x.m[2]; if (!(v > 0)) continue; p = { p: 'lastD', n: v * (/^(sem|week)/.test(u) ? 7 : /^m/.test(u) ? 30 : 1), i: x.i }; if (p.n > 3660) { spans.pop(); continue; } if (p.n === 7 || p.n === 30) p = { p: p.n + 'd', i: x.i }; }
    if (x.k === 'span') { if (!okD(x.m[1]) || !okD(x.m[3])) { spans.pop(); continue; } const m2 = NLU_MON[x.m[4]], m1 = x.m[2] ? NLU_MON[x.m[2]] : m2; p = { p: 'span', d: +x.m[1], mo: m1, d2: +x.m[3], mo2: m2, y: y4(x.m[5]), i: x.i }; }
    if (x.k === 'date' || x.k === 'dateEn') { const D = x.k === 'date', dd = D ? x.m[2] : x.m[3]; if (!okD(dd)) { spans.pop(); continue; } p = { p: 'date', d: +dd, mo: NLU_MON[D ? x.m[3] : x.m[2]], y: y4(x.m[4]), since: !!x.m[1], i: x.i }; }
    if (x.k === 'mon') p = { p: 'mon', mo: NLU_MON[x.m[2]], y: y4(x.m[3]), since: !!x.m[1], i: x.i };
    if (x.k === 'dayN') { if (!okD(x.m[2])) { spans.pop(); continue; } p = { p: 'date', d: +x.m[2], since: !!x.m[1], i: x.i }; }
    if (x.k === 'agoD') p = { p: 'agoD', n: +(x.m[1] || x.m[2]), i: x.i };
    if (x.k === 'wd') p = { p: 'wd', wd: NLU_WD[x.m[1]], i: x.i };
    if (x.k === 'lastHfr') p = { p: 'lastH', n: /min/.test(x.m[0]) ? +x.m[1] / 60 : +x.m[1], i: x.i };
    if (x.k === 'lastH') { const v = +x.m[1]; if (!(v > 0)) continue; p = { p: 'lastH', n: /min/.test(x.m[0]) ? v / 60 : v, i: x.i }; }
    if (x.k === 'lastH1') p = { p: 'lastH', n: 1, i: x.i };
    if (x.k === 'since') p = { p: 'since', wd: NLU_WD[x.m[1]] != null ? NLU_WD[x.m[1]] : 0, i: x.i };
    // "ultimos 3 dias", "last 3 days"
    const key = [p.p, p.n, p.wd, p.d, p.mo, p.y].join('/');
    if (seen.has(key)) continue; seen.add(key);
    ent.periods.push(p);
  }
  // overlapping matches: "noite passada" is night, not also "last"; "esta noite" not also "today"
  // one stretch of text is one period ("últimos 7 dias" is not also "last N days")
  ent.periods = ent.periods.filter((p, i, a) => a.findIndex(x => x.i === p.i) === i);
  ent.periods.sort((a, b) => a.i - b.i);
  // "ontem à noite", "last night", "anoche": one night, the one that has ended, also when it is asked in the evening
  { const y = ent.periods.findIndex(p => p.p === 'yday'), g = ent.periods.find(p => p.p === 'night'); if (g) { if (y >= 0 && /^(?:ontem (?:a|de|durante a) noite|yesterday (?:at )?night|ayer (?:por|en) la noche)\b/.test(n.slice(ent.periods[y].i))) { g.last = true; ent.periods.splice(y, 1); } else if (/^(?:last night|anoche|(?:a )?noite passada|(?:la )?nuit derniere|la derniere nuit)\b/.test(n.slice(g.i))) g.last = true; } }
  ent.daily = NLU_DAILY.test(n);
  ent.spans = spans;
  // quantities and plain numbers
  const QU = /\b(\d+(?:\.\d+)?) ?(ml|oz|min|graus|kg|g|cm|inch|lb)\b/g; let m;
  while ((m = QU.exec(n))) ent.qty.push({ v: +m[1], u: m[2] === 'graus' ? 'c' : m[2] });
  for (const x of n.matchAll(/(?:^|\s)(\d+(?:\.\d+)?)(?=\s|$)/g)) ent.nums.push(+x[1]);
  const clk = /\b(\d{1,2}):(\d{2})\b/.exec(n);
  if (clk) { let h = +clk[1]; const mi = +clk[2]; if (/\b(da tarde|da noite|pm|p m|in the afternoon|in the evening|de la tarde|de la noche|de l apres midi|du soir)\b/.test(n) && h < 12) h += 12; if (/\b(da manha|da madrugada|am|a m|in the morning|de la manana|du matin)\b/.test(n) && h === 12) h = 0; if (h <= 24 && mi < 60) ent.at = { h: h % 24, m: mi }; }
  ent.cmp = nluMatchAll(NLU_CMP, n, lang).map(x => x.k).filter((v, i, a) => a.indexOf(v) === i);
  const one = defs => { const x = nluMatchAll(defs, n, lang)[0]; return x ? x.k : null; };
  ent.side = one(NLU_SIDE); ent.color = one(NLU_COLORS); ent.texture = one(NLU_TEXT); ent.milk = one(NLU_MILK);
  // "ml" means a bottle unless the question is about pumping
  if (ent.qty.some(q => q.u === 'lb' || q.u === 'kg') && ent.kinds.includes('weight')) ent.kind = 'weight';
  if (ent.qty.some(q => q.u === 'ml' || q.u === 'oz') && !ent.kinds.includes('pump') && !ent.kinds.includes('breast') && ent.kind === 'feed') ent.kind = 'bottle';
  return ent;
}

// ---------- intents ----------
// Each cue adds to an intent's score. Patterns run on the normalised text of any of the four languages.
// Asking to see something is a question too: "mostra o que comeu ontem", "show me", "muéstrame", "montre-moi" (T-12).
const NLU_REQ = /^(?:(?:por favor|please|sil te plait|s il te plait|s il vous plait|sil vous plait|ola|hello|hola|bonjour) )*(?:(?:me |nos )?mostra(?:r|s|me)?|(?:me |nos )?mostre|(?:me |nos )(?:diz|diga|fala)|diz (?:me|nos)|diga me|podes (?:me )?(?:mostrar|dizer)|pode (?:me )?(?:mostrar|dizer)|(?:ver|lista|listar|list|liste|lister) (?:o|a|os|as|me|the|all|todas|todos|toda|todo|el|la|las|los|le|les|toutes|tous|tout)|(?:quero|queria|gostava de|gostaria de|quiero|quisiera|querria) (?:ver|saber)|da me (?:o|a|os|as|uma)|show|tell me|let me (?:see|know)|give me (?:the|a|all)|(?:i want|i would like|i d like) to (?:see|know)|can you (?:show|tell)|muestra(?:me|r)?|ensena(?:me)?|dime|dame (?:el|la|los|las|un|una)|montre(?:r)?|affiche(?:r)?|dis moi|donne moi (?:le|la|les|un|une)|(?:je veux|je voudrais|j aimerais) (?:voir|savoir)|peux tu (?:me )?(?:montrer|dire)|(?:resumo|resume|resumen|summary|bilan) (?:de|do|da|dos|das|del|du|of|des)(?: (?:the|la|el|las|los|les|esta|este|this|cette|ce))? ?(?:hoje|ontem|dia|noite|semana|mes|ultim\w*|today|yesterday|day|night|week|month|last|hoy|ayer|noche|jour\w*|hier|nuit|semaine|mois|derni\w*|\d+))\b/;
const NLU_Q = /^(quando|quanto|quantos|quantas|qual|quais|que|o que|a que|como|porque|onde|sera|e normal|when|how|what|which|why|where|is|does|did|has|can|should|do|cuando|cuanto|cuantos|cuantas|cual|cuales|a que|lo que|como|por que|porque|donde|es normal|quand|combien|quel|quelle|quels|quelles|a quel|a quelle|qu est ce|qu a|ce qu|comment|pourquoi|ou|est ce|est il|a t il|c est)\b/;
// ---------- signs of danger to life ----------
// Not breathing, breathing badly, blue or purple, not reacting, a seizure, choking: the answer is only "call now".
const NLU_SEVERE = /\b(nao respira|nao esta a respirar|nao esta respirando|parou de respirar|respira mal|custa a respirar|dificuldade (?:em |a |para )?respirar|falta de ar|respira\w* (?:estranho|esquisito|com dificuldade|muito rapido)|geme ao respirar|roxo|roxa|roxos|roxas|arroxead\w*|azul|azuis|azulad\w*|nao reage|nao responde|nao acorda|inconsciente|desmai\w*|convuls\w*|ataque|engasg\w*|sufoc\w*|not breathing|stopped breathing|trouble breathing|struggling to breathe|can not breathe|breathing (?:fast|badly|strange\w*|weird\w*)|blue|purple|unresponsive|will not wake|can not wake|not waking|unconscious|limp|floppy|seizure|fitting|choking|choked|no respira|le cuesta respirar|dificultad para respirar|morad\w*|no reacciona|no se despierta|convulsi\w*|se atragant\w*|atragantad\w*|se ahoga|ahogandose|ne respire|respire mal|mal a respirer|difficulte a respirer|bleu|bleue|bleus|violet\w*|ne reagit|ne se reveille|inconscient\w*|s etouffe|etouff\w*)\b/;

// Bleach, detergent, a button battery and the like, swallowed: a verb of drinking or eating and, right after it, the product. Written
// or said, a report or a question, it is danger to life and the answer is who to call. "Limpei com lixívia" and "comprei detergente"
// have no such verb; "não bebeu lixívia" denies it, and "não sei se bebeu lixívia" does not.
const NLU_TOX = {
  // the products, and what may be said between the verb and the product
  w: '(?:pastilhas?|tabletes?|capsulas?)(?: d[ao])?(?: maquina)?(?: de)?(?: lavar)?(?: a)? (?:loica|louca|roupa)|l[ie]xivi?[ae]|agua sanitaria|q ?boa|kiboa|candida|ambientador|perfume|agua raz|iman(?:es)?|hipoclorito|cloro|detergentes?|amaciador(?:es)?|amaciante|lava ?(?:loicas?|loucas?|tudo|roupas?)|limpa ?(?:vidros|fornos|moveis)|desentupidor|soda caustica|amoniaco|amonia|acido (?:muriatico|sulfurico|cloridrico)|desinfetante|desinfectante|aguarras|diluente|acetona|verniz|removedor|gasolina|gasoleo|petroleo|querosene|veneno|raticida|inseticida|insecticida|pesticida|herbicida|naftalina|anticongelante|pilha(?! de (?!botao|relogio))|bateria|beata|bituca|cigarros?|alcool|alcohol|produtos? (?:de limpeza|toxicos?|quimicos?)'
    + '|bleach|detergents?|(?:laundry|washing|dishwasher|detergent|tide) (?:pods?|capsules?|tablets?|powder|liquid)|dish ?(?:soap|washing liquid)|washing up liquid|fabric (?:softener|conditioner)|(?:drain|oven|toilet|window|floor|bathroom|kitchen) cleaner|cleaner(?= at| today| just|$)|cleaning (?:products?|fluid|liquid|spray)|windex|ammonia|caustic soda|lye|white spirit|turpentine|paint thinner|nail (?:polish|varnish)(?: remover)?|acetone|petrol|gasoline|kerosene|lighter fluid|antifreeze|(?:rat )?poison|insecticide|pesticide|weed ?killer|moth ?balls?|disinfectant|magnets?|air freshener|hand sanitizer|rubbing alcohol|(?:button )?batter(?:y|ies)|cigarettes?|vape (?:liquid|juice)'
    + '|lejia|lavandina|lavavajillas|friegasuelos|fregasuelos|limpiasuelos|suavizante|sosa caustica|desatascador|limpia ?(?:cristales|hornos)|quitagrasas|disolvente|quitaesmaltes?|esmalte|queroseno|matarratas|pila(?! de (?!boton|reloj))|cigarrillos?|colilla|acido clorhidrico|productos? (?:de limpieza|toxicos?|quimicos?)'
    + '|javel|eau de javel|lessive|liquide vaisselle|(?:produit|tablette|pastille|capsule)s? (?:(?:pour|de) )?(?:lave ?)?(?:vaisselle|lave ?linge|lessive|menagers?|toxiques?|chimiques?|d entretien)|adoucissant|assouplissant|ammoniaque|soude caustique|deboucheur|detartrant|decapant|terebenthine|dissolvant|vernis|essence|petrole|antigel|mort aux rats|desherbant|naphtaline|desinfectant|parfum|aimants?|alcool|(?:une |la )pile(?: bouton)?|megots?',
  v: 'bebeu|beberam|beber|bebido|a beber|bebendo|engoliu|engolir|engolido|ingeriu|ingerir|comeu|comido|a comer|comendo|provou|lambeu|lamber|chupou|trincou|mordeu|sorveu|tomou|tomado|drank|drunk|drinking|swallowed|swallowing|swallow|ate|eaten|eating|ingested|licked|licking|sipped|tasted|chewed|bit(?:ten)?|sucked|had (?:a (?:sip|drink|mouthful|bit)|some)|bebio|bebido|bebiendo|bebiera|trago|tragado|tragarse|tragando|comio|comiendo|ingirio|ingerido|lamio|chupo|mordio|probo|tomo|(?:a|ont|avoir|avait|aurait|ait) (?:(?:peut etre|deja|bien|sans doute|du) )?(?:bu|avale\\w*|mange\\w*|ingere\\w*|leche\\w*|goute\\w*|suce\\w*|croquee?s?)|bu|ingere|avaler|boire|manger|boit|avale\\w*|mange|vient de boire|en train de boire|ingestao|ingestion|ingesta|mastig(?:ou|ar|ado|ando|ava)|mascou|mascar|mascando|chup(?:ar|ado|ando|ava)|lamb(?:ido|endo|ia)|mord(?:er|ido|endo|ia)|trinc(?:ar|ado|ando|ava)|roeu|roer|roendo|chew(?:ing|s)?|suck(?:ing|s)?|biting|mouthing|mastic(?:o|ado|ando|aba)|chup(?:aba)|lamiendo|mordiendo|(?:a |en train de )?mach(?:e|er|ouille|ouiller|ouillait|ait)|sucer|sucait|lecher|lechait|mord(?:u|re|ait)|croquer',
  m: "o|a|os|as|um|uma|uns|umas|de|do|da|dos|das|se|lhe|me|nos|pouco|pouquinho|bocado|bocadinho|goles?|golos?|copo|colher(?:es)?|trago|tragos|gotas?|garrafa|frasco|embalagem|resto|restos|agua|com|misturad[ao]|sem|querer|parte|metade|algum|alguma|meia|meio|muito|muita|ml|capsulas?|pastilhas?|pastillas?|tabletes?|saquetas?|maquina|liquido|produto|\\d+(?: \\d+)?|the|some|of|an?|little|bit|sip|sips|mouthful|mouthfuls|cup|glass|bottle|dishwasher|laundry|toilet|pool|kitchen|bathroom|spoonful|drops?|our|my|his|her|from|out|water|with|mixed|accidentally|half|el|la|los|las|le|les|un|una|unos|unas|del|al|poco|poquito|sorbos?|tragos?|vaso|botella|cucharada|sin|mezclad[ao]|parte|mitad|algo|capsula|l|d|du|des|une|en|peu|gorgees?|verre|bouteille|cuillere|gouttes?|eau|avec|melangee?|moitie|flacon|bidon|aussi|tambem|tambien|also|accidentalmente|accidentellement",
  // "I drank", "posso beber", "the mother drank": not the baby
  no: /(?:\b(?:nao|nem|nunca|no|not|didn t|didnt|hasn t|did not|never|pas|jamais|quase|almost|casi|presque|posso|podemos|podes|pode uma|mae|mother|mum|mom|madre|mere|maman|i|i have|i ve|we|puedo|podemos|puis je|je peux|j ai|j|eu|yo|can|may|should|safe to) )(?:(?:se|lhe|le|la|lo|o|a|has|have|had|ha|habia|even|encore|i|we|just|once|did|do|n|y|en) )*$/
};
NLU_TOX.has = new RegExp('\\b(?:' + NLU_TOX.w + ')\\b');
NLU_TOX.did = new RegExp('\\b(?:' + NLU_TOX.v + ')(?: (?:' + NLU_TOX.m + '))*? (?:' + NLU_TOX.w + ')\\b', 'g');
NLU_TOX.mouth = new RegExp('\\b(?:' + NLU_TOX.w + ')\\b(?: (?:' + NLU_TOX.m + '))*? (?:na|a|pela|in|into|inside|en|dans) (?:(?:a|la|sa|su|his|her|their|the) )?(?:boca|mouth|bouche)\\b');
// a button battery or a magnet up the nose or in the ear burns as it does when swallowed
NLU_TOX.nose = /\b(?:pilhas?(?! de (?!botao|relogio))|baterias?|iman(?:es)?|(?:button )?batter(?:y|ies)|magnets?|pilas?(?! de (?!boton|reloj))|piles?(?: bouton)?|aimants?)\b(?: \w+){0,2}? (?:n[oa]|dentro d[oa]|up|in|inside|en|dans|por) (?:(?:el|la|le|l|o|a|his|her|their|the|sa|son|su) )?(?:nariz|narina|nose|nostril|nez|narine|ouvido|orelha|ear|oido|oreja|oreille)\b/;
NLU_TOX.then = new RegExp('\\b(?:' + NLU_TOX.w + ')\\b(?: (?:e|and|y|et))?(?: (?:ja|has|just|ha))*(?: (?:l|la|lo|se|se lo|se la|o|a))? (?:' + NLU_TOX.v + ')(?: (?:it|some|some of it|um pouco|un poco|un peu|tudo|todo|tout))?$');
const nluToxFlat = t => nluFlat(t).replace(/[^a-z0-9]+/g, ' ');
// what was swallowed: { w: the product, i, j: where the words are in the text (the verb and the product) }, or null
function toxFind(text) {
  const t = String(text || '').normalize('NFC'), C = [[]];
  // the comma and the full stop separate what was drunk from what was cleaned with ("1,5" is one number)
  for (let m, re = /[\p{L}\p{N}]+|[.;:,!?()\n«»"]/gu; (m = re.exec(t));) { if (/[\p{L}\p{N}]/u.test(m[0])) C[C.length - 1].push({ w: nluFlat(m[0]).replace(/[^a-z0-9]/g, ''), i: m.index, j: m.index + m[0].length }); else if (!/^\d[.,]\d/.test(t.slice(m.index - 1, m.index + 2))) C.push([]); }
  for (const c of C) {
    let s = ''; const at = c.map(x => { const p = s.length; s += (x.w || '-') + ' '; return p; }); s = s.trim(); if (!s || !NLU_TOX.has.test(s)) continue;
    const got = m => { const e = m.index + m[0].length, a = at.findIndex((p, k) => p + (c[k].w || '-').length > m.index); let z = a; while (z + 1 < c.length && at[z + 1] < e) z++; return { w: (NLU_TOX.has.exec(m[0]) || m[0].split(' '))[0], i: c[a].i, j: c[z].j }; };
    NLU_TOX.did.lastIndex = 0; for (let m; (m = NLU_TOX.did.exec(s));) if (!NLU_TOX.no.test(s.slice(0, m.index))) return got(m);
    if (/\b(?:nao|nem|nunca|no|not|didn t|never|pas|jamais|i|eu|yo)\b/.test(s.replace(/\bno (?=nariz|ouvido|olho)/g, ''))) continue; // ("no nariz" is not a refusal)
    const m = NLU_TOX.mouth.exec(s) || NLU_TOX.nose.exec(s) || !/\b(?:limp\w*|lav(?:ei|ou|amos|aram|o|e|ar|ado)|clean\w*|wash\w*|wip\w*|fregu\w*|nettoy\w*|desinfetei|desinfecte)\b/.test(s) && NLU_TOX.then.exec(s); if (m) return got(m);
  }
  return null;
}
const toxSaid = text => { const m = toxFind(text); return m ? m.w : ''; };

// A fall, a knock on the head, choking, or a baby who stopped breathing, said as something that happened: the same notice, written or said in the
// middle of a long talk (T-104z). What fell must not be a thing ("caiu a chucha", "the fever fell"), nor be sleep ("caiu no sono", "fell asleep"),
// nor be denied ("não caiu", "almost fell").
const NLU_HURT = {
  fall: "(?:caiu|cairam|caido|caida)(?!-lhe)|(?:levou|deu|teve|sofreu) (?:um|uma) (?:grande |pequen[oa] )?(?:queda|tombo|trambolhao)|deix\\w+(?:-[oa])? cair(?= (?:o |a )?(?:bebe|menin\\w|filh\\w|ele|ela)\\b)|deix\\w+-[oa] cair|(?:bateu|bateram)(?: com)? (?:com )?a cabeca|bateu com (?:\\w+ )?forca (?:com )?a cabeca|bateu a cabeca|(?:rolou|rebolou|despencou|resvalou|escorregou)(?= (?:d[ao]s?|pelas) )"
    + "|rolled (?:out of|down)|fell|fallen|had a (?:bad |little |big )?fall|took a (?:fall|tumble)|tumbled|rolled off|dropped (?:the baby|him|her)|(?:hit|bumped|banged|knocked) (?:his|her|their|the) head"
    + "|se (?:me |nos )?(?:cayo|ha caido|habia caido)|(?:sufrio|tuvo|ha tenido) una caida|(?:se golpeo|se dio (?:un golpe )?en|un golpe en) la cabeza|se golpeo (?:muy )?fuerte (?:en )?la cabeza|(?:rodo|se resbalo)(?= (?:del?|por) )"
    + "|(?:est|etait|soit) tombee?|tombee?(?= (?:dans les escaliers|(?:du|de la|de l'|des) ))|(?:a )?(?:chute|roule)(?= (?:du|de la|de l'|des) )|(?:fait|eu) une chute|(?:cogne|tape) (?:(?:tres |bien )?fort )?la tete",
  choke: "engasg(?:ou|a|ado|ada|ando|aram|ue)|sufoc(?:ou|ado|ada|ando|ar)|chok(?:ed|ing|es)|se (?:ha )?atragant\\w+|atragantad[oa]|se (?:ha )?ahog\\w+|ahogandose|se esta ahogando|(?:s'|s |a )(?:est )?etouffee?|s'etouffer|(?:s'|s )est etranglee?|avale de travers",
  // breathing, colour, not waking, not reacting, fainting, going limp, seizures: the same signs whether written or said (T-104z, B2)
  grave: "(?:nao|parou de|deixou de|sem) (?:esta a |esta |ta |consegue )?respir\\w+|(?:a )?respira\\w* (?:muito |tao |bastante )?(?:mal|estranho|esquisito|com dificuldade)|(?:custa\\w*(?:-lhe)?|dificuldades?) (?:em |a |para |de |ao )?respirar|(?:falta de|sem) ar"
    + "|(?:labios?|gengivas?|encias?|boca|cara|rosto|lingua|unhas) (?:del[ea] |d[oa] bebe )?(?:esta |estao |ta |tao |ficou |ficaram |todos? |toda |meio |muito |a ficar ){0,3}(?:rox(?:inh)?[oa]s?|roxead[oa]s?|arroxead[oa]s?|azu(?:l|is)|azul(?:ad|inh)[oa]s?|cinzent[oa]s?)|(?:esta|ta|ficou|fica|a ficar) (?:tod[oa] |meio |muito )?(?:rox(?:inh)?[oa]|azul(?:inh[oa])?|azulad[oa]|arroxead[oa]|cianotic[oa])"
    + "|(?:deixou|parou) de (?:acordar|reagir|responder|se mexer)|nao (?:esta |ta )(?:respondendo|reagindo|acordando)|nao (?:esta a |consegue )?(?:acordar?|reagir?|reage|responde|se mexe)|nao (?:o |a )?consigo acorda(?:r|-l[oa])|desmai(?:ou|ad[oa]|ando|ar)|perde(?:u|r) (?:os sentidos|a consciencia)|(?:esta|ta|ficou|parece) (?:muito |tod[oa] |tao |meio )*(?:mole|molinh[oa]|prostrad[oa]|flacid[oa])|convuls\\w+|inconsciente|manchas? (?:rox|arroxead|morad)[oa]s?|purple (?:spots|rash)"
    + "|nao (?:esta |ta )(?:a )?consegu\\w+ respirar|(?:a )?respira\\w* (?:com (?:\\w+ )?(?:dificuldade|esforco|pausas)|rapido|depressa)|esforco (?:para|a|ao|por) respirar|pausas? (?:na|de|a|ao|quando) respira\\w*|gem\\w+ (?:a|ao|quando) respira\\w*|(?:deixa|para) de (?:respirar|reagir|responder)|dificil (?:de )?(?:o |a )?acorda\\w*(?:-l[oa])?|cust(?:a|ou)(?:-me|-nos|-lhe)? (?:a )?acorda\\w*(?:-l[oa])?"
    + "|(?:not|stopped|isn't) breathing|can(?:not|'t| not) breathe|(?:struggling|hard time|trouble|difficulty|struggles) (?:to breathe|breathing)|breathing (?:very |really )?(?:badly|strange(?:ly)?|weird(?:ly)?|funny)|(?:lips?|gums?|mouth|face|tongue|nails) (?:have |has |had |is |are |were |was |gone |went |turned |turning |going |look |looks |all |a bit ){0,4}(?:blue|purple|grey|gray)|(?:gone|went|turned|turning|going) (?:all )?(?:blue|purple)"
    + "|(?:won't|wont|will not|can't|cannot|isn't|not) (?:wake|waking)(?: (?:him|her|the baby))?(?: up)?|(?:not|isn't|stopped) (?:responding|reacting|moving)|unresponsive|unconscious|fainted|(?:is|gone|went|has gone|she's|he's|and|all) (?:floppy|limp)|seizures?|having a fit"
    + "|(?:hard|difficult|impossible|tough) to (?:wake|rouse)(?: up)?|(?:barely|hardly) (?:responding|responds|reacting|reacts|breathing|breathes|waking|wakes|moving|moves)|paus\\w+ (?:in |when |while )?(?:his |her |their |the |he |she )?breath\\w*|grunt\\w* (?:when |while |as |with )?(?:he |she |every |each |his |her )?breath\\w*|stops breathing|breathing (?:is )?fast|breathes (?:badly|fast)"
    + "|(?:dejo|ha dejado) de (?:responder|reaccionar|moverse)|(?:no|dejo de|sin) (?:esta |puede )?respir\\w+|respira\\w* (?:muy |bastante )?(?:raro|con dificultad)|(?:le )?cuesta respirar|dificultad(?:es)? (?:para |de |al )?respirar|falta de aire|(?:labios?|gengivas?|encias?|boca|cara|lengua) (?:esta |estan |se le puso |muy |todos? |toda |se pusieron ){0,3}(?:morad[oa]s?|azul(?:es)?|azulad[oa]s?)|(?:esta|se puso|se pone|se ha puesto) (?:tod[oa] |muy )?(?:morad[oa]|azul)|no (?:se )?(?:despierta|reacciona|responde)|no (?:lo |la )?puedo despertar(?:l[oa])?|se desmay\\w+|desmayad[oa]|perdio (?:el conocimiento|la conciencia)"
    + "|respira\\w* (?:mal|rapido|deprisa|con (?:\\w+ )?(?:dificultad|esfuerzo|pausas))|(?:le )?falta el aire|pausas? (?:al|en la|en su|cuando) respira\\w*|(?:gime|gimiendo|se queja|quejido) (?:al|cuando) respira\\w*|deja de (?:respirar|reaccionar|responder)|dificil (?:de )?despertar(?:l[oa])?|cuesta despertar(?:l[oa])?"
    + "|(?:ne|n'arrive (?:pas|plus) a) respirer?(?: pas| plus)?|respire (?:tres |vraiment )?(?:mal|bizarrement|difficilement)|mal a respirer|difficultes? (?:a|pour) respirer|arrete de (?:respirer|repondre|reagir|bouger)|(?:levres?|gencives?) (?:sont |est |toutes? |un peu |deviennent ){0,3}(?:bleues?|violettes?|grises?)|(?:est|devient|devenue?) (?:tout |toute )?(?:bleue?|violet|violette)|ne (?:se )?(?:reveille|reagit|repond)(?: pas| plus)?|n'arrive pas a (?:le |la )?reveiller|evanoui(?:e|t)?|perdu connaissance|fait un malaise|taches? (?:violettes?|violacees)|tout(?:e)? (?:mou|molle)|inconscient"
    + "|respire (?:vite|rapidement|avec (?:\\w+ )?(?:difficulte|effort))|arriv\\w+ (?:pas|plus) a (?:bien )?respirer|pauses? (?:en respirant|respiratoires?|dans (?:la|sa) respiration|quand (?:il|elle) respire)|(?:gemit|geint|gemissements?) (?:en respirant|quand (?:il|elle) respire)|s'arrete de respirer|(?:difficile|dur) a reveiller|(?:peine|du mal) a (?:se |le |la )?reveiller"
    // the same signs in the other words people use for them: out of breath, ribs drawing in, eyes rolling back, passed out, cannot be woken
    + "|ofegante|arfar|arfando|(?:a )?respiracao (?:d\\w+ )?(?:esta |ta |e |ficou |anda )?(?:acelerad|rapid|dificil|ofegante)\\w*|respirar (?:lhe )?custa|(?:com )?dificuldade (?:\\w+ )?respira|cansad[oa] a respirar|barulho (?:estranho|esquisito) (?:a|ao|quando) respira\\w*|(?:costelas|barriga|peito) (?:a )?(?:afund|encov)\\w+|(?:afund|encov)\\w+ as costelas|revir\\w+ (?:os )?olhos|olhos (?:a revirar|revirad\\w+|revirando|em branco)|sem (?:reacao|reaccao|reagir)|desacordad[oa]|nao (?:o |a )?(?:consigo|consegui|conseguimos|consegue) (?:acordar|despertar)"
    + "|passed out|gasping|short(?:ness)? of breath|out of breath|(?:doesn't|does not|don't|do not|didn't|did not) (?:respond|react|move)|(?:barely|hardly) breathe|(?:can't|cannot|can not|couldn't|could not) (?:get|make) (?:him|her|the baby) (?:to )?(?:wake|breathe)|bluish|lifeless|(?:had|has|having|has had) a fit|ribs (?:\\w+ )?(?:suck|pull|sink|draw)\\w*|(?:suck|pull)ing in (?:at )?(?:his |her |the )?ribs|eyes (?:\\w+ )?roll\\w*(?: back| up)?|roll\\w+ (?:his|her) eyes|(?:fast|rapid|laboured|labored) breathing|breathing (?:is )?(?:hard|heavily|rapidly|quickly|heavy|rapid)"
    + "|no (?:lo |la |le )?(?:consigo|logro|puedo|podemos|conseguimos|logramos|hay manera de|hay forma de) (?:que (?:se )?(?:despierte|reaccione)|despertar(?:l[oae])?)|jadea\\w*|(?:hund|marc)\\w+ (?:mucho )?las costillas|costillas (?:se le |se )?(?:hund|marc)\\w+|ojos en blanco|respiracion (?:es |esta )?(?:rapida|acelerada|agitada|dificil)|(?:poniendo|poniendose|pone|puesto|puso) (?:azul|morad[oa]|gris)|no se mueve|sin (?:reaccion|reaccionar)|inanimad[oa]"
    + "|(?:ne |n')?(?:peux|peut|parviens|parvient|arrive|arrivons|reussis|pouvons) (?:pas|plus) (?:a )?(?:le |la |l'|les )?reveiller|(?:sa |la )?respiration (?:est )?(?:rapide|acceleree|difficile|haletante)|cotes (?:se |qui se )?creus\\w+|creuse\\w* (?:les|ses|aux) cotes|yeux (?:se |sont )?revuls\\w+|inanimee?|essoufflee?|haletante?|ne (?:bouge|reagit) (?:pas|plus)|sans reaction"
    // the colour of the face, and a body gone limp, after any verb that says how the baby is or looks
    + "|(?:blue|purple|gr[ae]y) (?:lips?|gums?|mouth|face|tongue|skin)|(?:cara|rosto|visage|face|labios?|gengivas?|encias?|lips?|gums?|levres?|gencives?|boca|bouche|mouth) (?:esta |estao |is |are |est |sont |looks? |a |as |de |cor |dark |devenue?s? |meio ){0,4}(?:cinzent[oa]s?|cinza|gris(?:es?)?|grey|gray|bleue?s?|violette?s?|violet|blue|purple)|STATE (?:mole|moles|molinh[oa]s?|prostrad[oa]s?|flacid[oa]s?|floj[oa]s?|flojit[oa]s?|blandit[oa]|bland[oa]|decaid[oa]|floppy|limp|mous?|molles?|flasque|amorphe|inerte|desfalecid[oa]|rox(?:inh)?[oa]|azul(?:inh[oa]|ad[oa])?|arroxead[oa]|cinzent[oa]|cinza|gris(?:e|es|es)?|blue|purple|gr[ae]y|morad[oa]|bleue?|violette?|violet)",
  // how the baby is, looks or feels: what comes after may be a list ("está muito quente e mole"), see hurtForms
  state: "(?:esta|ta|estao|tao|estava|esteve|estado|continua|continuou|segue|mantem-se|acordou|still|stays|remains|woke up|been|was|are|sigue|estaba|estuvo|desperto|reste|etait|reveillee?|ficou|fica|ficando|anda|parece|sinto-[oa]|noto-[oa]|acho-[oa]|(?:sinto|noto|acho|vejo) (?:ele|ela|[oa] bebe|[oa] menin[oa])|is|he's|she's|baby's|looks|feels|seems|gone|went|became|getting|l[oa] (?:noto|veo|siento)|se (?:ve|puso|quedo|ha puesto|ha quedado)|est|semble|parait|devenue?|l[ea] (?:trouve|sens))",
  // after the verb: what is not a fall of the baby
  not: /^(?: (?:logo|quase|completely|fast|sound|right|dead))*(?: (?:no|de|em|num) (?:\w+ )?(?:sono|soneca)| a dormir| dormid| asleep| ill\b| sick\b| behind| silent| in love| pregnant| malade| endormi| comme une masse| de sommeil| enceinte| amoureu| de sueno| para \d| to \d| (?:para|pra|to|a|ate|until) (?:os |aos )?(?:trinta|quarenta|thirty|forty|treinta|cuarenta|trente|quarante)\b| pra \d| a sleep\b| (?:off )?(?:at|with) (?:my|his|her|the|mum|mom|gran|nan)\w*| off at\b| (?:toda|todo|tudo) (?:no|ao) chao| a \d+[.,]?\d* ?(?:graus|grados|degres|°)| a noite| bem\b| mal\b| (?:o|a|os|as|el|la|los|las|le|the|um|uma|un|una|une)? ?(?:OBJ))/,
  no: /(?:^|\s)(?:nao|nem|ni|nunca|sem|quase|no|not|never|didn't|hasn't|without|almost|nearly|sin|casi|nunca|n'|pas|sans|presque|jamais|failli)(?:\s+(?:se|he|she|it|had|has|a|ha|le|lhe|est|s'est|se me|me|teve|had any|any|esta|ta|tem|ficou|fica|is|was|tiene|est))*\s*$/
};
NLU_HURT.obj = 'gorrit\\w+|gorrinh\\w+|bonequ?\\w+|munequ?\\w+|peluch\\w+|juguetit\\w+|sapatinh\\w+|meinhas?|calcetin\\w*|casquinho|pantufas?|babete|babero|bavoir|bib|chuch\\w+|chupet\\w+|biber\\w+|mamadeir\\w+|telemovel|celular|brinquedo\\w*|colher|leite|agua|coto|umbig\\w+|cordao\\w*|cabelo|dentes?|dentinho|febre|temperatura|noite|copo|fralda|mant\\w+|cobertor|peluche|tampa|termometro|comida|sopa|papa|frasco|xarope|medicamento|remedio|comprimido|livro|fatia|bolacha|chuva|neve|dummy|pacifier|binky|soother|bottle|phone|toys?|spoon|milk|water|cord|stump|hair|tooth|teeth|fever|temperature|night|cup|nappy|diaper|blanket|teddy|lid|thermometer|food|medicine|syrup|book|cracker|rain|snow|sock|shoe|hat|sapato|meia|gorro|chupo|chupon|juguete|cuchara|leche|cordon|ombligo|pelo|diente|fiebre|noche|vaso|panal|manta|tapa|jarabe|galleta|zapato|calcetin|tetine|sucette|doudou|jouet|cuillere|lait|eau|cheveux|dent|fievre|nuit|verre|couche|couverture|bouchon|sirop|nourriture|bonnet|bote|botella|bottle|box|caja|caixa|ficha|vidro|garrafa|resto|sistema|system|movil|telefone|comprimidos|gotas|bonnet|chaussette|biscuit|livre|pluie|neige';
NLU_HURT.not = new RegExp(NLU_HURT.not.source.replace('OBJ', '(?:' + NLU_HURT.obj + ')\\b'));
NLU_HURT.grave = NLU_HURT.grave.replace('STATE', NLU_HURT.state);
NLU_HURT.grave = NLU_HURT.grave.replace(/n't/g, "n'?t").replace("can(?:not|'t| not)", "can(?:not|'?t| not)"); // (people write "cant", "isnt")
NLU_HURT.re = ['fall', 'choke', 'grave'].map(k => [k, new RegExp("(?<![a-z0-9'])(?:" + NLU_HURT[k] + ')(?![a-z0-9])', 'g')]);
// the medicine for seizures, and a blocked nose
NLU_HURT.cure = [/(?:remedi\w+|medic\w+|xarope|jarabe|gotas|traitement|tratamento|sirop|meds?|para|pra|for|contra|pour|pasta) (?:d[aeo]s? |de las? |las? |as? |les? |des |contre les )*$/, /^ (?:meds?|medic\w+|drops|syrup|plan)\b|^(?: \w+){0,2} (?:through|pelo|por la|par le) (?:(?:his|her|the|o|la|le) )?(?:nose|nariz|nez)\b/];
// "fell um asleep", "fell fell asl eep", "caiu hum no sono": sleep, however the voice cut it, unless the place comes first ("fell off the bed asleep")
NLU_HURT.nap = (v, after) => /^(?:fell|fallen|caiu|caido)$/.test(v) && !/^ (?:off|down|from|over|out|onto|on|into|d[aeo]s?|na|nas|pela)\b(?! sono)/.test(after) && /^(?:fell|fallen|u[mh]+|e+r+m?|oh|ah+n?|hum|h?m+|like|well|so|caiu|n?o){0,5}(?:a?sl?l?eep|aslee?p|sleep|sono)/.test(after.slice(0, 40).replace(/[^a-z]/g, ''));
NLU_HURT.who = /\b(?:bebe|baby|menin[oa]|filh[oa]|nin[oa]|hij[oa]|boy|girl|son|daughter|fils|fille|ele|ela|he|she|ella|il|elle)\b/;
// a place a baby falls off, right after the verb or a few words later ("caiu às 11 do sofá")
NLU_HURT.place = /^(?: [^ ]+){0,3}? (?:d[aoe]s?|del?|du|des|off|from|out|down|over) (?:[^ ]+ ){0,2}?(?:cama|sofa|canape|berco|trocador|cadeir\w+|colo|escad\w+|mesa|carrinho|poltrona|muda\w*|fraldario|bed|couch|cot|crib|table|chair|highchair|stairs|lap|pram|buggy|changing|cuna|cambiador|silla|trona|escaleras?|brazos|lit|chaise|berceau|escaliers?|bras|poussette)\b/;
// Is the thing named before the verb what fell? Only when it opens its sentence: "a chucha", "a febre já", "her dummy", "caiu-lhe". In "mudei a fralda
// caiu da cama" or "esta noite caiu do berço" there is an action, or just the hour, before the baby falls (T-104z, B1).
NLU_HURT.small = /^(?:hoje|ontem|ja|depois|entao|quando|que|porque|afinal|agora|la|ai|o|a|os|as|um|uma|meu|minha|seu|sua|dele|dela|primeiro|segundo|umbilical|ombilical|toda|todo|se|me|lhe|le|nos|tinha|havia|estava|habia|avait|etait|est|today|yesterday|then|when|the|his|her|my|their|a|an|first|has|had|just|have|el|los|las|un|una|mi|su|hoy|ayer|cuando|ya|primer|une|sa|son|ma|mon|ce|matin|les|l'\w+|lui|azul|azuis|x{3,}|verde|amarel[oa]|vermelh[oa]|rosa|branc[oa]|pret[oa]|rox[oa]|blue|green|yellow|red|pink|white|black|purple|rojo|roja|amarillo|blanc[oa]|negr[oa]|morad[oa]|bleue?|vert|verte|jaune|rouge|blanche?|noire?|deja|quand|hier|puis|aujourd'hui|du|de|do|da|del|\d+|as|at)$/;
NLU_HURT.thing = (before, after, named) => {
  if (/(?:^| )(?:a|o|the|la|el|le) (?:chucha|chupeta|chupete|dummy|pacifier|tetine|sucette|biberao|biberon|bottle|brinquedo|boneco|gorro|meia|manta)$/.test(before.trim()) && !NLU_HURT.place.test(after)) return true; // ("olha, a chucha caiu outra vez": what is right before the verb is what fell)
  before = before.replace(/ (?:da|do|de la|del|du|de l'|of the|of) (?:meu |minha |nosso |nossa |mi |mon |ma |my )?(?:bebe|baby|menin[oa]|filh[oa]|miud[oa]|nin[oa]|hij[oa]|petite?|fils|fille)(?= |$)/g, ''); /* ("o gorro da menina": the hat) */
  const w = before.trim().split(/\s+/).filter(Boolean), obj = new RegExp('^(?:' + NLU_HURT.obj + ')$'); if (!w.length || NLU_HURT.who.test(before) && !(/^(?:his|her|son)$/.test(w[0]) && (w[0] !== 'son' || obj.test(w[1] || '')))) return false;
  const k = w.findIndex(x => obj.test(x)), other = w.filter(x => !NLU_HURT.small.test(x) && !obj.test(x));
  if (k >= 0 && /^(?:noite|night|noche|nuit)$/.test(w[k]) && (NLU_HURT.place.test(after) || /^(?:esta|essa|ontem|last|this|in|cette|de|durante)$/.test(w[0]))) return false;
  if (k >= 0 && /^(?:que|that|which|qui)$/.test(w[k + 1] || '')) return true; // ("comeu o resto que caiu no chão")
  if (k >= 0 && (/^(?:had|has|have|having)$/.test(w[0]) || NLU_HURT.place.test(after) && (/^(?:depois|apos|after|apres|despues|antes|before|avant)$/.test(w[0]) || w.slice(k).some(x => /^\d/.test(x))))) return false;
  if (k >= 0) return other.length <= (k ? 0 : 1); // ("perdi a chucha caiu": there is an action before)
  return !!named(w.slice(-2).join(' ')) && other.length <= 2 && !/^(?:dei|deu|demos|tomou|bebeu|gave|had|took|given|di|dio|tomo|donne|pris|j'ai)$/.test(w[0]);
};
// colours, softness and "does not answer" of something that is not the baby
NLU_HURT.other = /\b(?:coco|cocos|cocoz\w+|fezes|caca|xixi|chichi|urina|poo|poop|pee|stools?|selles|pipi|popo|deposicion\w*|linha|risca|line|stripe|ligne|raya|fralda|nappy|diaper|panal|couche|fruta|banana|platano|banane|pao|pan|pain|bread|sopa|soup|soupe|pure|puree|papa|comida|carne|legumes|leite|leche|lait|milk|agua|water|eau|banho|colchao|colchon|matelas|mattress|almofada|manta|cobertor|couverture|blanket|tempo|ceu|sky|weather|cielo|ciel|vest|babygrow|sleepsuit|pijama|pyjama|macacao|shirt|dress|hat|touca|bonnet|socks?|shoes?|car(?: seat)?|carro|coche|voiture|bath|quarto|parede|vestido|gorro|meias?|cor|color|colour|couleur|roupa|dentes?|olhos?|eyes?|ojos?|yeux|oeil|livro|boletim|caderno|notebook|book|biberao|biberon|mamadeira|bottle|chucha|chupete|tetine|berco|cuna|cot|crib|lit|(?:o|um|do|no) body|barriga|barriguinha|belly|tummy|stomach|vientre|ventre|estomago|estomac|panza|pancita|gengivas?|gums?|encias?|gencives?|moleirinha|moleira|cenoura|carrot|zanahoria|carotte|compota|compote|massa|pasta|gelatina|bolacha|sofa|cama|brinquedos?|medic[oa]|pediatra|doctor|gp|nurse|app|telemovel|phone|chupeta|dummy|brinquedo|toy|pai|mae|mum|mom|dad|avo)\b/;
// …and only when it is what the sign is said of. A place ("na cama está muito mole", "on the sofa he is not responding"), a way of lying, what he
// was drinking, a dry nappy, the hour of the poo, or who is telling it ("a avó diz que está muito mole") never hides a danger: they are taken out first.
{
  const N = '(?:' + NLU_HURT.other.source.slice('\\b(?:'.length, -'(?:o|um|do|no) body|'.length).split('|(?:o|um|do|no) body|')[0] + '|barriga|barriguinha|belly|tummy|vientre|ventre|sofa|cama|colo|bed|couch|cot|crib|cuna|lit|canape|berco|pai|mae|mum|mom|dad|avo|chao|floor|suelo|sol|tapete|bath|bain|bano|pram|carrinho|poussette)';
  const D = "(?:(?:o|a|os|as|the|his|her|my|our|el|la|los|las|su|mi|le|les|l'|son|sa|ma|mon|seu|sua|meu|minha|dele|dela|um|uma|a|un|une) ?)?";
  NLU_HURT.where = new RegExp("(?<![a-z0-9'])(?:(?:deitad[oa] |estendid[oa] |acostad[oa] |tumbad[oa] |lying |allongee? |couchee? )?(?:de barrig\\w+ (?:para|pra) (?:baixo|cima|o ar)|barriga (?:para|pra) (?:baixo|cima)|boca (?:abajo|arriba))|(?:de|com os|con los|with (?:his|her|the)?|les|avec les) ?(?:olhos|ojos|eyes|yeux) (?:semi)?(?:fechad|abert|encovad|cerrad|abiert|hundid|closed|shut|open|sunken|fermes|ouverts|creux)\\w*|olhos encovados|" +
    "(?:(?:ao |no |num |on |in |en |dans |sur |a la )" + D + "(?:colo|lap|arms|brazos|regazo|bras|genoux) (?:d[aeo]s?|of|del?|du)? ?" + D + "\\w+)|(?:(?:depois|antes|despues|avant|apres|after|before|a seguir) (?:d[aeo]s?|del?|du|al?|ao)? ?|(?:n[ao]s?|num|numa|ao|pel[ao]|on|in|at|en|dans|sur|al|au|aux|sobre|onto|into|from) )" + D + N + "|" +
    "(?:caiu|caido|cayo|fell|fallen|tombee?|rolou|rolled|escorregou) (?:d[aeo]s?|del?|du|off|from|out of|onto|on) " + D + N + "|" +
    "(?:a |esta(?:va)? a |enquanto |mientras |while |en )?(?:beber|bebendo|bebia|bebiendo|bebia|drinking|buvant|comer|comendo|comia|comiendo|eating|mangeant|tomar|tomando|mamar|having|taking) (?:d[ao] |de la |du |some )?" + D + N + "|" + D + "(?:fralda|nappy|diaper|panal|couche) (?:(?:esta|is|es|est|ta) )?(?:sec[ao]|dry|seche)|" +
    ".*(?<![a-z])(?:diz|disse|dizer|dizem|disseram|avisou|avisaram|telling|told us|warned|decir|dire|acha|achou|acham|reparou|notou|contou|ligou|says|said|thinks|noticed|told me|dice|dicen|dijo|cree|nota|dit|a dit|trouve|pense)(?: (?:me|nos|us))? ?(?:que|qu'|that)?|(?:a|o|the|la|le|el|ma|mi|minha|meu) (?:mae|pai|avo|mum|mom|dad|medic[oa]|pediatra|doctor|gp|nurse) (?:ja |ya |already )?(?:viu|encontrou|achou|saw|found|vio|encontro|a vu|a trouve)(?:-?[ao]\\b| him| her)?)(?![a-z0-9'])", 'g');
}
// ("fez cocó às 12 está muito mole", "mudei a fralda está muito mole": what was done, and then how he is)
NLU_HURT.done = /^.*?(?:\b(?:fez|fiz|tem|teve|hizo|did|had|made|a fait|bebeu|bebio|drank|a bu)\b.*?\b(?:as|at|a las|a|vers) \d+(?:[:h]\d*)?(?: horas?| h)?|\b(?:mudei|mudamos|troquei|mudou|trocou|cambie|cambio|changed|j'ai change|on a change|a change)\b (?:\w+ )?(?:\w+))(?= (?:e |and |y |et )?(?:esta|ta|ficou|is|he|she|se|il|elle)\b)/;
// The thing is what the sign is said of in two cases only. With a verb ("o cocó está muito mole"): the clause opens with it, or it comes after another
// thing or a small word, and nothing else is told between it and the verb; in "vomitou o leite está muito mole" or "tem a barriga dura não reage" there is
// another fact before, and the sign is the baby's. With no verb of its own ("fez cocó muito mole", "está com a barriga mole"): it is right beside the word.
NLU_HURT.about = (part, verb, own) => {
  let t = ' ' + part.replace(/\s+/g, ' ').trim() + ' '; if (verb) t = t.replace(NLU_HURT.done, ' ');
  t = t.replace(NLU_HURT.where, (m, i) => !verb && /^ *$/.test(t.slice(i + m.length)) && /(?:colchao|colchon|matelas|mattress|almofada|manta|blanket|sofa|cama)$/.test(m) ? m : ' ');
  const u = t.replace(NLU_HURT.tail, ' '), said = own || u !== t; if (verb && said) t = u;
  for (const m of t.matchAll(new RegExp(NLU_HURT.other.source, 'g'))) {
    const pre = t.slice(0, m.index).replace(NLU_HURT.det, ''), post = t.slice(m.index + m[0].length), near = /^ *(?:(?:muito|very|muy|tres) )?$/.test(post);
    if (!verb ? near || !NLU_HURT.link.test(t.slice(0, m.index)) : !said ? near && /(?:^| )(?:com|with|con|avec|esta|ta|is|est|tem|has|tiene|a)$/.test(pre.trimEnd()) : NLU_HURT.first.test(pre) && !NLU_HURT.fact.test(post)) return true;
  }
  return false;
};
NLU_HURT.det = /(?:(?:^| )(?:o|a|os|as|um|uma|nov[oa]|new|nuev[oa]|nouve(?:au|lle)|the|his|her|my|our|its|some|el|la|los|las|un|una|su|mi|le|les|l'|une|son|sa|ma|mon|seu|sua|meu|minha))+ ?$/;
// the colour of his belly or gums is his. Before «… e muito mole», on the other side of an «e» or a comma, only poo, food or a mattress can be what is soft, and never
// when it was refused, thrown up or missing: «não quer a sopa e muito mole», «tem os olhos fechados e muito mole» are of the baby
NLU_HURT.skin = /\b(?:barriga|barriguinha|belly|tummy|stomach|panza|pancita|vientre|ventre|gengivas?|gums?|encias?|gencives?)\b/g;
NLU_HURT.soft = /^(?:coco|cocos|fezes|caca|poo|poop|stools?|selles|popo|deposicion\w*|fruta|banana|platano|banane|pao|pan|pain|bread|sopa|soup|soupe|pure|puree|papa|comida|carne|legumes|cenoura|carrot|zanahoria|carotte|compota|compote|massa|pasta|gelatina|bolacha|colchao|colchon|matelas|mattress|almofada)$/;
NLU_HURT.refuse = /(?<![a-z])(?:nao|sem|pouc[oa]|recus\w+|rejeit\w+|vomit\w+|cusp\w+|bolc\w+|gorf\w+|deitou fora|deix\w+|alergi\w+|no|not|without|refus\w+|won'?t|spat|spits?|threw|throws|sin|poc[oa]|rechaz\w+|escup\w+|ne|n'|pas|sans|peu|recrach\w+)(?![a-z])/;
// (a "no" said of the poo itself, "pouco cocó", "cocó sem sangue", "cocó não é duro", refuses nothing)
NLU_HURT.poo = /(?<![a-z])(?:(?:pouc[oa]|poc[oa]|little|peu de) (?:coco|caca|poo|selles)|(?:coco|cocos|caca|poo|poop|stools?|selles|fezes|popo)(?: \w+)? (?:sem|sin|sans|without|(?:com|con|with|avec) (?:pouc[oa]|poc[oa]|little|peu de)|(?:nao|no) (?:e|es|esta|ta)|is not|isn'?t|n'est pas))(?![a-z])/g;
NLU_HURT.starts = new RegExp('^(?:(?:' + NLU_HURT.state + ')|nao|no|not|ne|se) '); // ("tomou o medicamento ficou roxo")
NLU_HURT.tail = new RegExp('(?: (?:' + NLU_HURT.state + ')(?: (?:muito|mesmo|very|really|muy|tres|tout|toute|trop|too|a|com|with|con|avec))*)+ $');
NLU_HURT.fact = /(?<![a-z'])(?:esta|estava|estaba|etait|ta|estao|tem|tinha|e|is|are|was|has|had|he|she|it|tiene|es|est|a|il|elle|ele|ela|bebe|baby|nao|no|not|ne|dur[ao]s?|inchad[ao]|hinchad[ao]|gonflee?|hard|swollen|seco|seca|limp[ao]|suj[ao])(?![a-z'])(?! (?:dele|dela)\b)/;
NLU_HURT.first = new RegExp("(?:^|[ '])(?:que|mas|e|y|and|but|et|hoje|ontem|ja|agora|depois|entao|quando|porque|pois|afinal|tambem|ainda|aqui|ali|sim|ola|oh|ai|tod[oa]|today|yesterday|now|then|also|because|when|so|that|here|yes|hoy|ayer|ahora|luego|entonces|cuando|si|aujourd'hui|hier|maintenant|aussi|alors|quand|oui|noite|manha|tarde|night|morning|manana|noche|matin|soir|\\d+(?:[:h]\\d*)?h?|horas?|" + NLU_HURT.other.source.slice(5, -3) + ") ?$|^ *$");
NLU_HURT.link = /(?:(?:^| )(?:n[ao]s?|num|numa|n?[ao]?quel[ae]|d[aeo]s?|dum|duma|ao|aos|as|pel[ao]s?|para|pra|com|sem|sobre|sob|entre|desde|segundo|contra|on|in|at|to|of|off|by|under|over|into|onto|from|with|without|after|before|since|near|for|en|del?|al|con|sin|bajo|segun|hasta|por|dans|sur|sous|avec|sans|apres|avant|depuis|selon|chez|au|aux|du|des|d'une?)|[a-z]{2,}(?:ando|endo|indo|iendo|yendo|ing|ant)|(?: a| de| ao| para| to| al?| en| despues de| apres)? (?:beber|comer|fazer|mudar|trocar|vestir|tomar|hacer|cambiar|dar|limpar|limpiar|avoir fait|faire|manger|boire|changer)) (?:(?:o|a|os|as|um|uma|the|his|her|my|our|some|el|la|los|las|un|una|su|mi|le|les|l'|une|son|sa|ma|mon|seu|sua|meu|minha) ?)*$/;
// { kind, i, j: where the words are in the text (the verb, and the place or the thing said right after it) }, each one in order
// The same sentence read without the words that only say how much ("muito", "mesmo", "a bit"), and once for each thing in a list after "está", as if
// it came right after the verb: "está muito quente e mole" is also "está mole". Each form is [text, where each letter was]; the first is the text itself.
const HURT_HOW = /(?<![a-z0-9'-])(?:muit[oa]s?|mesmo|tao|bastante|super|demasiad[oa]|completamente|totalmente|extremamente|bem|tod[oa]s?|meio|um (?:pouco|bocado|bocadinho|tanto)|assim|cada vez mais|very|really|so|quite|pretty|rather|a (?:bit|little|lot of|lot)|all|totally|completely|extremely|too|more and more|muy|much[oa]s?|tan|un poc[oa]|un poquito|cada vez mas|extremadamente|tres|vraiment|tellement|trop|assez|beaucoup de|beaucoup|un peu|completement|de plus en plus|tout|toute|bien) +/g;
const HURT_LIST = new RegExp("(?<![a-z0-9'])" + '(?:' + NLU_HURT.state + ") (?=[^.;:!?\\n]{2,90})", 'g');
function hurtForms(f) {
  const base = [f, null], out = [base], cut = (s, at, a, b) => [s.slice(0, a) + s.slice(b), [...at.slice(0, a), ...at.slice(b)]];
  let s = f, at = Array.from({ length: f.length + 1 }, (_, i) => i); for (let k = 0; k < 3; k++) { const all = [...s.matchAll(HURT_HOW)].reverse(); if (!all.length) break; for (const m of all) if (!/(?:^|[^a-z])(?:nao|not|no|pas) $/.test(s.slice(0, m.index)) || !/^(?:bem|bien)/.test(m[0])) [s, at] = cut(s, at, m.index, m.index + m[0].length); }
  if (s !== f) out.push([s, at]);
  for (const m of [...s.matchAll(HURT_LIST)].slice(0, 6)) { const a = m.index + m[0].length, end = s.slice(a).search(/[.;:!?\n]|$/), L = s.slice(a, a + end); let p = 0;
    const cuts = [...L.matchAll(/ ?, ?(?:(?:e|and|y|et|mas|but|pero|mais) )?| (?:e|and|y|et|mas|but|pero|mais) (?:tambem |also |tambien |aussi )?/g)].slice(0, 4);
    for (const c of cuts) { const z = c.index + c[0].length; if (L.slice(p, c.index).trim().split(' ').length > 5) break; p = z; out.push(cut(s, at, a, a + z)); } }
  return out;
}
const HURT_GAP = /^,?(?: (?:e|and|y|et|mas|but|pero|mais))?(?: (?:tem|esta|ta|os|a|o|com|is|has|his|her|she|he|she's|he's|the|tiene|los|la|il|elle|les|ses|ne|du))*\s*$/;
const HURT_LIMP = /(?<![a-z0-9'-])((?:(?:muito|mesmo|tao|tod[oa]s?|bem|very|really|so|all|completely|muy|tan|tres|tout|toute|vraiment|tellement)(?:,? ))*)(moles?|molinh[oa]s?|prostrad[oa]|flacid[oa]s?|floj[oa]s?|flojit[oa]s?|floppy|limp|mous?|molles?|flasques?|amorphe|inerte|desfalecid[oa])(?![a-z0-9'-])/g;
const HURT_BE = new RegExp("(?<![a-z0-9'])(?:" + NLU_HURT.state + "|(?:ha )?(?:tem|tenho|tiene|tengo|has|have|a) (?:o |a |el |la |le |l')?(?:bebe|corpo|cuerpo|body|corps|menin[oa]|filh[oa])|(?:vejo|achei|vi|senti|encontrei)-?[oa]?|ache[iy]|veio|vino|came|chegou|llego|arrived|esteve)(?![a-z0-9'])");
const HURT_BODY = /(?<![a-z0-9'])(?:bebe|baby|nenem|menin[oa]|filh[oa]|ele|ela|nin[oa]|hij[oa]|ella|he|she|il|elle|corpo|corpinho|cuerpo|body|corps|bracos?|pernas?|pernin\w+|arms?|legs?|brazos?|piernas?|bras|jambes?|cabeca|cabeza|head|tete)(?![a-z0-9'])/;
/* What is soft here is the poo, in the way people describe it ("cocó castanho mole", "caca pâle et mou", "kaka marron mou"): the poo word and, right after it, only colours, looks and hesitations.
   After an "e", only when a colour came before it, and never with "muito": "fez cocó e muito mole" is still the baby. And "ma mou" is "mamou", said with a stop in the middle (in French "mou" never comes after "ma"). */
const HURT_UM = '(?:h?u+m+|a+h+n*|e+h+|euh+|uh+|e+r+m*|ben|bah|tipo|pues|like|well)', HURT_LOOK = '(?:castanh[oa]s?|marrom|marrons?|marones?|brown|verdes?|vert(?:e|s|es)?|green|amarel[oa]s?|amarill[oa]s?|yellow|jaunes?|pret[oa]s?|negr[oa]s?|black|noir(?:e|s|es)?|vermelh[oa]s?|roj[oa]s?|red|rouges?|branc[oa]s?|blanc(?:o|a|os|as|s|he|hes)?|white|palid[oa]s?|pales?|clar[oa]s?|clairs?|claires?|light|escur[oa]s?|oscur[oa]s?|dark|fonces?|laranja|naranja|orange|mostarda|mostaza|mustard|moutarde|cinzent[oa]s?|gris(?:es)?|gr[ae]y|liquid[oa]s?|liquides?|normal|normales?)';
const HURT_POO = new RegExp("(?<![a-z0-9'-])((?:[ck]o[ck]os?|[ck]a[ck]as?|fezes|heces|popo|poos?|poops?|stools?|selles|deposicion\\w*)(?: " + HURT_UM + ')*(?:(?: ' + HURT_LOOK + '(?: ' + HURT_UM + ')*)+(?: (?:e|y|et|and)(?: ' + HURT_UM + ')*)?|(?: (?:muito|bem|very|muy|bien|tres|un peu|um pouco|un poco))?) )((?:moles?|molinh[oa]s?|bland[oa]s?|flojit?[oa]s?|mous?|molles?)(?: (?:moles?|bland[oa]s?|mous?|molles?))*)(?![a-z0-9\'-])', 'g'), HURT_MA = new RegExp("(?<![a-z0-9'-])(ma(?: " + HURT_UM + ')* )(mou)(?![a-z0-9\'-])', 'g');
/* Ways of saying that are not of the baby in danger: who tells is out of breath ("nem respiro para não acordar"), a grown-up fell, "caiu para o lado" is falling asleep when an hour or the
   waking comes after it, "de sono" says why it is limp. Only these words are set aside: any other sign of the sentence is still read. */
const HURT_HOTTER = /(?<![a-z])(?:(?:nao|no|nem|not|won't|doesn't|can't|ne|pas|sin) (?:[a-z]+ ){0,3}?(?:reag\w*|reacc\w*|respon\w*|acord\w*|despiert\w*|despert\w*|wak\w*|react\w*|reveill\w*|abre|open\w*|ouvre|mexe|mov\w*|mueve|bouge|chora|llora|cry\w*|pleure|quer|quiere|respira\w*|breath\w*)|febre|fever|fiebre|fievre|a arder|quente|hot|ardiendo|brulant\w*|palid[oa]|pale|rox[oa]|blue|azul|morad[oa]|bleue?|trapo|rag|chiffon|caiu|fell|cayo|tombee?)(?![a-z])/;
const HURT_SAID = (() => {
  const W = s => new RegExp("(?<![a-z0-9'-])(?:" + s + ")(?![a-z0-9'])", 'g'), SONO = '(?:sono|soninho|cansaco|cansad[oa]|sleep|sleepiness|sueno|sommeil|fatigue)', adult = '(?:av[oo]|vov[oo]|mae|pai|sogr[ao]|vizinh[ao]|ti[ao]|abuel[oa]|suegr[ao]|vecin[oa]|mum|mom|mummy|dad|daddy|nan|gran|grandma|grandad|grandpa|neighbou?r|mamie|papi|papy|maman|papa|belle-mere|voisine?)';
  return [
    [W("(?:para|pra|a ver se|so as|quietos para) (?:que )?(?:nao|not) (?:to )?(?:[oa] |se |[ln]os? )?(?:acord(?:ar|e|em|a-l[oa])(?:-[oa])?|wake (?:him|her|the baby)(?: up)?)|para (?:que )?no (?:se )?despert(?:ar(?:l[oa])?|arse|e)|pour (?:ne )?pas (?:le |la |l')?reveiller|(?:nem|ja nao|eu nao|quase nao) respiro|fiquei (?:quase )?sem ar|(?:estou|estava eu|fiquei) (?:toda |todo )?ofegante|i (?:can't|cant|cannot|can hardly|could hardly|couldn't) breathe|(?:ni|ya no|casi no|yo no) respiro|me (?:he quedado|quede) sin (?:aire|aliento)|je (?:ne )?respire (?:plus|pas|a peine)|je suis (?:tout |toute )?essoufflee?|j'ai (?:du mal|peine) a respirer")],
    [W("(?:nao|no|sin|ne) (?:respira\\w*|respire)(?= (?:pas )?(?:d[eao] )?(?:gulos\\w+|tanta gula|tanto mamar|lo rapid\\w+|lo a gusto|tellement|tant il))|(?:mole|molinh[oa]|flojit?[oa]|limp|floppy|mou|molle)(?=,? (?:mole )?(?:de|with|from|del) (?:(?:tanto |tao )?" + SONO + "|contente|felicidade|satisfacao|prazer|consolo|tao (?:relaxad\\w|consolad\\w|satisfeit\\w|cansad\\w)|puro (?:sono|consolo)|happiness|milk|bonheur|gusto))|(?:rolled off|dropped off|drifted off)(?= to (?:sleep|nod)|$)|caiu(?= (?:a |o )?(?:ligacao|chamada|net|internet|rede|sinal|bateria|luz|app))|(?<=(?:he|she|baby|little one) (?:just |has |s |then )?)passed out(?= (?:after|on|at|straight after|halfway through|mid|with) (?:the |his |her |my |a |that )?(?:bottle|feed|boob|breast|milk|night|sofa|bath))|(?<=(?:he|she) )(?:choked(?= up)|fell(?= for (?:it|him|her|me)))|desmai\\w+(?= de " + SONO + ")|caiu do ceu|(?:revir|vir)\\w+ (?:os )?ol\\w+ de (?:contente|content[oa]|sono|prazer|satisfeit[oa]|consolad[oa]|alegria|gozo)|ca(?:iu|yo) de (?:barriga|rabo|rabinho|bunda|cu|culo) a rir")],
    [W("(?:ca(?:iu|iram)(?:-me|-lhe|-nos)?|se (?:me )?cayo) (?:logo )?(?:[oa]s?|el|la|uma?|una?) (?:tampa|tampinha|chupeta|chucha|colher|biberao|copo|telemovel|brinquedo|boneco|peluche|fralda|meia|tapa|chupete|cuchara|biberon|vaso|movil|juguete|panal|calcetin)(?! (?:na|em cima|en la) (?:cabeca|cara|dele|cabeza))")],
    [W("(?<!(?:quis|quer|queria|recusou|recusa|rejeitou|deixou|cuspiu|want|wants|wanted|refused|refuses|left|quiso|quiere|rechazo|rechaza|dejo|veut|voulu|voulait|refuse|laisse|comer|comeu|comido|provar|papar|engolir|eat|eating|eaten|ate|having|had|comio|manger|mange) )(?:[oa]s?|the|el|la|los|las|le|les) (?:minhas? |my )?(?:bolachas?|biscoitos?|manteiga|cenouras?|bananas?|batatas?|pao|massa|arroz|legumes|cenourinha|biscuits?|cookies|butter|carrots?|bread|pasta|galletas?|mantequilla|zanahorias?|platano|beurre|carottes?|pain|colher|spoon|cuchara|cuillere|telemovel|phone|telefono|movil|telephone|comando|remote|livro|book|copo|cup|chave|chaves|keys) (?:[a-z]+ )?(?:(?:est(?:a|ao|ava|avam|an|aba)|ficou|ficaram|(?:is|are|was|were|gone|went)|sont|est) (?:tao |muito |so |all |too |todas? |tout |muy )?(?:moles?|soft|limp|blandas?|mou|molles?)|(?:caiu|cairam|fell|dropped|se (?:me )?(?:cayo|ha caido)|est tombee?)(?: (?:ao|no|on the|al|par) (?:chao|floor|suelo|terre))?)")],
    [W("(?:(?:caiu|cai|caido) (?:logo |ja |quase )?(?:para|pra|pro) (?:o )?lado|caiu redond[oa]|caiu(?= (?:no|na) (?:berco|cama) (?:dormindo|a dormir))|(?:se )?cayo redond[oa]|cayo rendid[oa])"), f => /(?<![a-z])(?:a dormir|dormiu|adormec\w+|acordou|acordada?o?|sesta|soneca|durmio|dormid[oa]|desperto|cuna|berco|as \d|a las (?:\d|\w+)|as (?:uma|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze))(?![a-z])/.test(f) && !/(?<![a-z])(?:nao|nem|no)(?: \w+){0,2} (?:acord|despiert|despert|reage|respond)|(?<![a-z])(?:chao|suelo|bateu|cabeca|cabeza|vomit\w+)(?![a-z])/.test(f)],
    [W("(?<=^\\s*(?:hoje |ontem |olha |que )?|(?:[.,;!?]|(?<![a-z])(?:e|que|mas|porque|hoje|ontem|and|because|but|y|pero|et|mais|parce que)) )(?:a|o|minha|a minha|o meu|my|her|his|la|el|mi|ma|mon|le|the)? ?" + adult + " (?:ja |se |s'|que |also |has |is |a |ha |est |s'est |tinha |ha )*(?:caiu|caido|cayo|fell|fallen|had a fall|tombee?|escorregou|engasgou|desmaiou|fainted|choked|desmayo|resbalo|evanouie?|se cayo|se ha caido)(?:-se)?"), f => !/(?<![a-z])(?:bebe|baby|menin[oa]|colo|com el[ea]|with (?:him|her|the)|con (?:el|ella)|avec (?:lui|elle|le)|nos bracos|holding|carrying)(?![a-z])/.test(f)],
    [W("(?:(?:verdes?|green|verts?|vertes?|amarel[oa]s?|yellow|amarill[oa]s?|jaunes?|castanh[oa]s?|brown|marron(?:es)?|mostarda|mustard|mostaza) )+(?:e|and|y|et) (?:muito |bem |very |muy |tres )?(?:moles?|molinh[oa]s?|bland[oa]s?|mous?|molles?|soft)"), f => /(?<![a-z])(?:coc[oo]s?|caca|popo|fraldas?|fraldinhas?|poo\w*|nappy|nappies|diapers?|panal(?:es)?|couches?|selles|nunca vi|sujou|limpei)(?![a-z])/.test(f)],
    [W("(?:ca(?:iu|iram|ido|ida)|fell(?: off)?|fallen|came off|se (?:(?:le|me|nos) )?(?:ha )?ca(?:yo|ido)|(?:est|etait) tombee?|a chute)"), f => /(?<![a-z])(?:coto|umbig\w*|cordao\w*|umbilical|ombilical|stump|ombligo|cordon|nombril)(?![a-z])/.test(f) && !/(?<![a-z])(?:sangue|sangr\w*|blood|bleed\w*|ooz\w*|sangre|sang|saign\w+|pus|infec\w*|cheiro|foul|smell|olor|odeur|vermelh\w+|red|roj[oa]|rouge|inchad\w+|swoll\w+|hinchad\w+|gonfl\w+|cama|sofa|chao|berco|bed|floor|cot|suelo|sol|lit|escad\w*|escaler\w*|stairs)(?![a-z])/.test(f.replace(/(?<![a-z])(?:sem|nao|nem|no|not|without|isn'?t|aren'?t|sin|pas de|sans|n'a pas(?: de)?)(?: [a-z']+){0,2} (?:sangue|sangr\w*|blood|bleed\w*|ooz\w*|sangre|sang|saign\w+|pus|infec\w*|cheiro|foul|smell|olor|odeur|vermelh\w*|red|roj[oa]|rouge|inchad\w+|swoll\w+|hinchad\w+|gonfl\w+)(?![a-z])/g, ' '))],
    /* the breast that was like a stone and is soft again, the poo that is on the soft side, the one who asks to be woken, a baby said to be small of weight: only these words are set aside */
    [W("(?<=(?<!(?:ele|ela|he|she|il|elle|bebe|baby) )(?:esta|ta|estao|tao|ficou|ficaram|fica|ficando|gone|went|is|are|it's|quedado|quedo|devenu|est|e|and|y|et)(?: (?:agora|ahora|now|ja|muito|bem|mais|all|de novo|outra vez|again)){0,3} )(?:(?:muito|bem|mais|all|toute?|mas|muy|nice and) )?(?:moles?|molinh[oa]s?|floppy|limp|bland[oa]|blandit[oa]|flojit?[oa]|mou|molle)"), f => /(?<![a-z])(?:mamas?|maminhas?|peitos?|esquerd[oa]|direit[oa]|boobs?|breasts?|left|right|pechos?|tetas?|izquierd[oa]|derech[oa]|seins?|gauche|droite?)(?: (?!ele |ela |he |she )[a-z']+){0,6} (?:cheia|cheio|dur[oa]s?|duriss?im[oa]s?|dureza|pedra|pedras|empedrad[oa]s?|encarocad[oa]s?|ingurgitad[oa]s?|inchad[oa]s?|a rebentar|estourando|rocks?|hard|solid|full|engorged|bursting|brick|boulder|piedras?|llen[oa]|hinchad[oa]|pierre|pleine?|gonflee?|dure?|bois)(?![a-z])/.test(f) && !HURT_HOTTER.test(f) && !/(?<![a-z])(?:ele|ela|he|she|il|elle|bebe|baby|menin[oa]|miud[oa]|filh[oa]|petit[ea]?|nin[oa]|peque|boy|girl)(?: [a-z']+){0,3} (?:moles?|molinh[oa]s?|floppy|limp|bland[oa]|blandit[oa]|flojit?[oa]|mou|molle)(?![a-z])/.test(f.replace(/(?<![a-z])(?:ele|el|o bebe|o menino|el nino|il) (?=(?:ja |ya |a |ha )?(?:mamou|mamo|mamado|tete) (?:e |y |et )?(?:ja |ya )?(?:ficou|se quedo|quedo|esta|ta) (?:\w+ )?(?:molinha|blanda|blandita|flojita)(?![a-z]))/g, ' '))],
    [W("(?<=(?:cocos?|cocozinhos?|caca|cacas|poo\\w*|fezes|selles)(?: (?:muito|bem|assim|tipo|meio|mais|para|pra|pro|a|o|dar|puxar|tender|um|pouco|bocado|bocadinho|claro|escuro|clarinho|[a-z]+inho|on|the|side|kind|sort|of|quite|a|bit|un|peu|poco|tirando|hacia|al|" + HURT_LOOK.slice(3, -1) + ")){0,7} )(?:moles?|molinh[oa]s?|bland[oa]|blandit[oa]|mous?|molle)")],
    /* the food that is soft, and nobody else: "arroz bem molinho", "o arroz estava mole" */
    [W("(?<=(?:arroz|batatas?|cenouras?|legumes|feijao|frango|peixe|carne|pao|fruta|banana|pera|maca|abobora|rice|pasta|potato(?:es)?|carrots?|bread|toast|patatas?|zanahorias?|verduras?|pollo|pescado|pan|fruta|riz|pates|carottes?|legumes|pain|pommes? de terre)(?: (?:bem|muito|todo|toda|tao|mais|estava|estavam|era|eram|very|really|was|were|nice and|muy|estaba|estaban|era|tres|bien|etait|etaient)){0,3} )(?:moles?|molinh[oa]s?|bland[oa]s?|blandit[oa]s?|mous?|molles?|soft|floppy)")],
    [W("(?<=(?:cocos?|cocozinhos?|caca|cacas|poo\\w*) (?:e|y|and|et) (?:bem|muito|meio|muy|bien|really|very|tres) )(?:moles?|molinh[oa]s?|bland[oa]|blandit[oa]|mous?|molle)")],
    [W("(?:eu|i|yo|je) (?:(?:ja |ainda |still )?(?:nao|don't|dont|do not|no|ne|n') ?(?:me |m')?)(?:acord(?:o|ar|e|ei)|wake|despierto|despierte|reveille)(?: up| pas)?|(?<=(?:se|si|if) )(?:nao|no) (?:me )?(?:acordar|despierto|despertar)(?= (?:sozinh[oa]|antes|yo|sol[oa]|por mim))|(?<=(?:acorda|acorde|desperta|chama|wake|despiert\\w*|reveille)-?(?: (?:me|us|moi|nos))?(?: [a-z0-9']+){0,9} (?:se|if|si) )(?:nao|no) (?:me )?(?:acordar|despierto)")],
    [W("(?:floj[oa]|flojit[oa]|fraquinh[oa]|molinh[oa])"), f => /(?<![a-z])(?:bien de peso|(?:bem|bom) de peso|de peso|bon poids|percentil\w*)(?![a-z])/.test(f) && !HURT_HOTTER.test(f)],
    [W("(?:ataques?(?: [a-z]+){0,2} de (?:soluc\\w*|hipo|ris[oa]s?|gargalhad\\w*|chor[oa]|llanto|tos(?:se)?|birra|nervos|fome|son[oa]|gases|colicas?)|(?:(?:had|has|having|have) a )?fit(?: [a-z]+){0,2} of (?:hiccups?|giggles?|laugh\\w*|crying|cough\\w*|sneez\\w*)|crises?(?: [a-z]+){0,2} de (?:hoquet|rire|larmes|pleurs|colere|coliques|toux|nerfs))")]
  ]; })();
/* Colours far from the baby's body ("livro azul", "blue sleepsuit", "couverture bleue", "yeux bleus") are not cyanosis. */
const HURT_COL_RE = /(?<![a-z0-9'-])(?:rox[oa]s?|azu(?:l|is|les)|blue|purple|morad[oa]s?|bleue?s?|violett?e?s?)(?![a-z0-9'-])/g;
const HURT_COL_BODY = /^(?:labios?|labiozinh\w*|beicos?|beicinhos?|biquinho|boca|boquinha|boquita|lingua|cara|carinha|carita|rosto|pele|maos?|maozinhas?|pes?|pezinhos?|unhas?|unhinhas?|dedos?|dedinhos?|deditos|gengivas?|orelhas?|nariz|bochechas?|queixo|testa|pescoco|peito|barriga|barriguinha|costas|pernas?|bracos?|cabeca|cabecinha|corpo|corpinho|bebe|nenem|menin[oa]|filh[oa]|ele|ela|crianca|lips?|mouth|tongue|face|skin|hands?|feet|foot|nails?|fingernails?|toenails?|fingertips?|fingers?|toes?|gums?|ears?|nose|cheeks?|chin|forehead|head|neck|chest|tummy|belly|arms?|legs?|back|baby|boy|girl|son|daughter|child|kid|newborn|infant|he|she|lengua|piel|manos?|manitas|pies|piecitos?|unas?|unitas?|encias?|orejas?|mejillas?|barbilla|frente|cuello|pecho|tripa|vientre|panza|espalda|piernas?|brazos?|cabeza|cuerpo|nin[oa]|hij[oa]|el|ella|levres?|bouche|langue|visage|peau|mains?|pieds?|ongles?|doigts?|orteils?|gencives?|oreilles?|nez|joues?|menton|front|cou|poitrine|thorax|ventre|dos|jambes?|bras|tete|corps|il|elle|enfant|manchas?|manchinhas?|pintas?|pintinhas?|pontos?|bolas?|nodoas?|hematomas?|marcas?|erupc\w*|spots?|rash|marks?|blotch\w*|patch\w*|bruis\w*|dots?|tinge|tint|hue|shade|colou?r|tone|cast|granitos?|puntitos?|sarpullido|moratones?|taches?|plaques?|boutons?|bleus?)$/;
const HURT_COL_DEG = /^(?:muito|muita|muitos|muitas|meio|meia|tao|bem|super|bastante|mesmo|quase|pouco|pouquinho|bocado|bocadinho|mais|menos|todo|toda|todos|todas|todinh[oa]s?|um|uma|dele|dela|deles|delas|meu|minha|meus|minhas|seu|sua|seus|suas|teu|tua|muy|tan|algo|poco|un|una|mas|suyo|suya|tout|toute|tous|toutes|tres|trop|peu|vraiment|tellement|presque|plus|une|claro|clara|escuro|escura|marinho|celeste|claire?|foncee?|pale|vif|pastel)$/;
const HURT_COL_PRE = /^(?:esta|ta|estao|tao|estava|estavam|esteve|ficou|ficaram|fica|ficam|ficando|ficar|anda|andam|parece|parecem|e|sao|era|eram|foi|foram|estan|estaba|estaban|se|puso|pone|pusieron|poniendo|puesto|ponerse|es|son|est|sont|etait|etaient|devient|deviennent|devenu|devenue|devenus|devenues|devenir|reste|restent|parait|semble|a|em|de|do|da|dos|das|com|con|avec|e|y|et|ou|o|que|qu|como|comme|cor|color|tom|teint|gris|cinza|cinzent[oa]s?|palid[oa]s?|branc[oa]s?|pret[oa]s?|negr[oa]s?|vermelh[oa]s?|rox[oa]s?|azu(?:l|is|les)|morad[oa]s?|bleue?s?|violett?e?s?)$/;
const HURT_COL_COP = /^(?:e|sao|esta|estao|ta|tao|era|eram|is|are|was|were|es|son|estan|estaba|est|sont|etait)$/;
const HURT_COL_DET = /^(?:o|a|os|as|um|uma|meu|minha|meus|minhas|seu|sua|seus|suas|nosso|nossa|the|this|that|my|his|her|our|their|a|an|el|la|los|las|un|una|mi|mis|su|sus|le|les|l|une|ce|cette|ces|mon|ma|mes|son|sa|ses)$/;
const HURT_COL_OBJ = /\b(?:livro|boletim|caderno|carnet|cahier|notebook|book|manta|mantinha|mantita|manha|cobertor|couverture|blanket|toalha|toalla|towel|serviette|body|pijama|pyjama|sleepsuit|babygrow|onesie|macacao|camisola|camiseta|blusa|casaco|calcas?|vestido|shirt|jumper|sweater|dress|jacket|coat|pull|gilet|touca|gorro|chapeu|hat|bonnet|roupa|clothes|ropa|vetements|fralda|nappy|diaper|panal|couche|biberao|biberon|mamadeira|bottle|chucha|chupeta|dummy|pacifier|chupete|tetine|olhos?|eyes?|ojos?|yeux|oeil|carro|car|coche|voiture|parede|wall|mur|sofa|canape|cama|berco|bed|cot|crib|lit|cuna|ceu|sky|ciel|cielo|tempo|weather|coco|cocos|poo|poop|caca|selles|heces|fezes|xixi|pee|pipi|brinquedo|toy|jouet|juguete|peluche|doudou|boneco|boneca|bola|ball|tinta|paint|caneta|pen|lapis|crayon|meias?|socks?|calcetines|chaussettes|sapatos?|shoes?|babete|babero|bib|bavoir|chocalho|rattle|sonajero|hochet|cadeira|chair|silla|chaise|carrinho|pram|buggy|poussette|tapete|rug|carpet|tapis|almofada|pillow|coussin|lencol|sheet|sabana|drap|quarto|room|chambre|habitacion|saco|bolsa|bag|sac)\b/;
const HURT_COL_EN_OK = /^(?:body|and|or|but|so|then|when|while|after|before|since|because|until|from|around|round|at|in|on|of|to|with|for|all|over|now|again|too|still|already|just|really|very|quite|looking|look|looks|is|was|are|were|has|had|have|can|won|didn|doesn|isn|not|no|he|she|it|they|we|i|his|her|the|a|an|my|this|that|there|here|today|tonight|yesterday|earlier|suddenly|quickly|fast|slowly|badly|hard|cold|pale|grey|gray|limp|floppy|purple|blue|red|white|black|dark|light|right|left|out|up|down|off|into|as|if|though|like|about|almost|nearly|bit|little)$/;
const HURT_COL_CL = /[.;:,!?\n]|\s(?:and|y|et|mas|but|pero|mais|que|that|qui)\s|\se\s+(?!(?:(?:muito|bem|tao|meio|super|todo|toda|claro|escuro)\s+)*$)/;
/* what fell was a thing of the baby ("a chupeta azul caiu do berço", "le bonnet est tombé du lit"): the words are set aside, as hurtAll does */
const hurtNotFell = f => f.replace(/(?<![a-z])(?:cai(?:u|ram)|caid[oa]|fell|fallen|(?:se )?(?:ha )?ca(?:yo|yeron|ido)|(?:est |etait )?tombee?s?)(?![a-z])/g, (m, i) => { const before = f.slice(0, i).split(/[.;:,!?\n]|\s(?:e|and|y|et|mas|but|pero|mais)\s/).pop(); return before.trim() && NLU_HURT.thing(before, f.slice(i + m.length), () => false) ? m.replace(/[a-z]/g, 'x') : m; });
function hurtNotColor(f) {
  return f.replace(HURT_COL_RE, (m, off) => {
    const en = /^(?:blue|purple)$/.test(m), mask = () => m.replace(/[a-z]/g, 'x');
    const cl = f.slice(0, off).split(HURT_COL_CL).pop();
    if (en) {
      const ws = cl.trim().split(/\s+/).filter(Boolean); let k = ws.length - 1; while (k >= 0 && (/^(?:very|so|really|all|bit|little|quite|dark|light|bright|pale|deep|navy|sky)$/.test(ws[k]) || ws[k] === 'a' && /^(?:bit|little)$/.test(ws[k + 1] || ''))) k--;
      const h = k >= 0 ? ws[k] : '', st = /^(?:turned|went|gone|going|turning|became|getting|looks?|looking|feels?|seems?|is|are|was|were|s|re)$/.test(h);
      const nx = /^ ([a-z]{3,})/.exec(f.slice(off + m.length));
      if (!st && nx && !HURT_COL_BODY.test(nx[1]) && !HURT_COL_EN_OK.test(nx[1])) return mask();
      if (/\bin $/.test(cl) && !/\b(?:turned|went|gone|going|turning|lips?|mouth|face|skin|hands?|feet|nails?)\b/.test(cl)) return mask();
      if (h && HURT_COL_COP.test(h) && HURT_COL_DET.test(ws[0] || '')) { const sub = ws.slice(0, k).join(' '); if (HURT_COL_OBJ.test(sub) && !sub.split(/\s+/).some(w => w === 'body' || HURT_COL_BODY.test(w))) return mask(); }
      return m;
    }
    const ws = cl.trim().split(/\s+/).filter(Boolean); let k = ws.length - 1; while (k >= 0 && HURT_COL_DEG.test(ws[k])) k--;
    const h = k >= 0 ? ws[k] : '';
    if (h && !HURT_COL_BODY.test(h) && !HURT_COL_PRE.test(h)) return mask();
    if (h && /^(?:a|em|de|en)$/.test(h) && k > 0 && /^(?:vestid\w+|vestiu|vestir|escrit\w+|escreveu|escrever|apontou|apontad\w+|apontar|anot\w+|marc\w+|pintad\w+|pintar|desenh\w+|habill\w+|ecrit\w*|ecrire|noter|note\w*|marqu\w+|escrib\w+)$/.test(ws[k - 1])) return mask();
    if (h && HURT_COL_COP.test(h) && HURT_COL_DET.test(ws[0] || '')) { const sub = ws.slice(0, k).join(' '); if (HURT_COL_OBJ.test(sub) && !sub.split(/\s+/).some(w => w !== 'el' && HURT_COL_BODY.test(w))) return mask(); }
    return m;
  });
}
const hurtNotBody = f => { for (const [re, when] of HURT_SAID) if (!when || when(f)) f = f.replace(re, m => m.replace(/[a-z]/g, 'x')); f = hurtNotColor(f); for (const re of [HURT_POO, HURT_MA]) f = f.replace(re, (m, a, b) => a + b.replace(/[a-z]/g, 'x')); return f; };
function hurtAll(text) {
  const t = String(text || '').normalize('NFC'), f = hurtNotBody(t.replace(/[^]/g, c => c === '’' ? "'" : (nluFlat(c) || ' ').charAt(0))), all = [];
  const named = x => typeof mdNamed === 'function' && typeof MD_NAMES === 'object' && mdNamed(x).list.some(y => !y.odd);
  const f0 = f; for (const [f, at] of hurtForms(f0)) for (const [kind, re] of NLU_HURT.re) {
    if (at && kind === 'fall') continue; // (what fell, and where, is read in the sentence as it was said)
    re.lastIndex = 0;
    for (let m; (m = re.exec(f));) {
      const a = m.index, b = a + m[0].length, before = f.slice(0, a).split(/[.;:,!?\n]|\s(?:e|and|y|et|mas|but|pero|mais)\s/).pop(), after = f.slice(b);
      const no = NLU_HURT.no.exec(before); if (no && !(kind === 'grave' && /^(?:nao|no|not|ne|sem|sin|can|cant|won|wont|will not|isn|isnt|doesn|doesnt|didn|didnt)\b/.test(m[0]) && /quase|almost|nearly|casi|presque/.test(no[0]))) continue; // ("quase não respira" is no denial)
      if (kind === 'grave') {
        if (!NLU_HURT.starts.test(m[0]) && NLU_HURT.cure[0].test(before + (/\s$/.test(before) ? '' : ' ')) || NLU_HURT.cure[1].test(after)) continue;
        if (/out of breath|short(?:ness)? of breath/.test(m[0]) && /\b(?:i'm|i am|im|i was)\b/.test(before) && !/\b(?:baby|he|she|him|her)\b/.test(before)) continue;
        if (/mole|molinh|rox|azu|morad|bleu|violet|mou|molle|blue|purple|gr[ae]y|cinzent|bland|floj|floppy|limp|gris|cinza|move|mueve|bouge|afund|respond|reage|reacc|reag|react/.test(m[0]) && !/^(?:(?:gengivas?|gums?|encias?|gencives?) .*(?:rox|azu|morad|bleu|violet|blue|purple)|labio|boca|cara|rosto|lingua|lip|mouth|face|tongue|levre|lengua)/.test(m[0]) && NLU_HURT.about((/rox|azu|morad|bleu|violet|blue|purple|gr[ae]y|cinz|gris/.test(m[0]) ? before.replace(NLU_HURT.skin, 'pele') : before) + ' ' + (/^ ?(?:o|a|the|el|la|le) (?!(?:pai|mae|avo|medic|pediatra|doctor|nurse|gp|mum|mom|dad)\w*)/.test(after) ? after.slice(0, 14) : ''), true, true)) continue;
        if (/respond|repond/.test(m[0]) && /^ (?:a[os]?s?|to|with|al?|aux?|com|con|avec|ao) (?!(?:(?:his|her|the|minha|nossa|mi|ma|la|os|a) )?(?:estimul|stimul|voz|voice|voix|toque|touch|eyes|mouth|dummy|ojos|boca|yeux|bouche|olhos|chucha|chupeta|nome|name|nombre|nom\b|nada|anything|nothing|rien))/.test(after)) continue; // ("ne répond pas au téléphone")
        if (/(?:molinh[oa]s?|blandit[oa]|flojit[oa])$/.test(m[0]) && /\b(?:sono|soninho|sleepy|sueno|sommeil)\b/.test((at ? f0.slice(0, at[b - 1]) : f.slice(0, a)).split(/[.;!?\n]/).pop() + after.split(/[.;!?\n]/)[0])) continue; // ("tá com sono e molinho")
        if (/^ (?:de (?:tanto|la) (?:rir|risa|reir\w*|brincar|correr|cantar)|of (?:the )?(?:giggles|laugh\w*|the giggles)|with (?:laughter|laughing|giggles)|d'avoir (?:ri|couru|trop ri)|(?:el|o) (?:movil|telemovel|celular|coche|carro)|the (?:phone|car))\b/.test(after) || /\bi $/.test(before) && /^can'?t wake up$/.test(m[0]) && /^ (?:in|before|at|on)\b/.test(after)) continue; // (out of breath from laughing)
        if (/^passed out$/.test(m[0]) && /^ (?:fast )?(?:asleep|sleep)/.test(after)) continue;
        // sleeping the night through is good news
        if (/acorda|wak|despierta|reveill/.test(m[0]) && (/^ (?:up )?(?:de|a|durante a|mais de|toda a|at|during the|in the|through the|por la|en toda la|la|de la|pendant la) (?:noite|night|noche|nuit)\b/.test(after) || /\b(?:ja|toda a noite|no longer|ya|a noite)\b[^.]*$/.test(before))) continue;
      }
      if (kind === 'fall') {
        const pl = NLU_HURT.place.test(after), no2 = NLU_HURT.not.exec(after);
        if (no2 && !(pl && /^ (?:bem|mal|a noite)$/.test(no2[0])) || NLU_HURT.nap(m[0], after) || NLU_HURT.thing(before, after, named)) continue; // ("o Brufen caiu ao chão")
      }
      const tail = /^(?: (?:da|do|das|dos|de|no|na|nos|nas|ao|com|o|a|um|uma|pelas|pela|off|down|from|over|out|onto|on|of|in|with|the|his|her|a|some|del|la|el|los|las|al|por|con|en|su|du|des|dans|avec|sur|les|le|l'|une?)(?=[ ']|$))+[ ']?(?!as\b|at\b|las\b|\d)[a-z]{3,}/.exec(after), j = b + (tail && kind !== 'grave' && !/ (?:a|as|las|vers) \S+$/.test(tail[0]) ? tail[0].length : 0);
      const more = kind === 'fall' && /^,? (?:e|and|y|et) (?:bateu (?:com )?a cabeca|(?:hit|bumped|banged) (?:his|her|their|the) head|se golpeo(?: en)? la cabeza|s'est cogne la tete)/.exec(f.slice(j));
      const z = j + (more ? more[0].length : 0); all.push({ kind, i: at ? at[a] : a, j: at ? at[z - 1] + 1 : z, grave: kind !== 'fall' });
    }
  }
  // the state alone, with no verb and nothing else it could be of ("muito mole e quente", "muito mole está ele")
  if (!all.some(x => x.grave) && !NLU_HURT.other.test(f.split(/[,.;!?\n]/)[0])) { const m = /^\s*(?:(?:o|a|the|el|la|le) (?:bebe|baby) )?(?:(?:muito|mesmo|tao|todo|toda|very|really|so|all|muy|tan|tres|tout|toute|vraiment|esta) )*(?:mole|molinh[oa]|prostrad[oa]|flacid[oa]|flojit?[oa]|floppy|limp|mou|molle)(?=\s*$|\s*[,.;?!]| (?:e|and|y|et|esta|ta|is|est|com|with|con|avec) |[^a-z0-9]*(?:o que|que|what)\b)/.exec(f); if (m) all.push({ kind: 'grave', i: m[0].length - m[0].trimStart().length, j: m[0].length, grave: true }); }
  // a body gone limp, whatever the verb ("acordou muito mole", "veio da creche muito mole", "tem o corpo muito mole"): it only is not when it is said of something else
  if (!all.some(x => x.grave)) for (const m of f.matchAll(HURT_LIMP)) {
    const sent = f.slice(0, m.index).split(/[.;!?\n]/).pop(), part = sent.split(/[,:]|\s(?:e|and|y|et|mas|but|pero|mais)(?=\s)/).pop(), after = f.slice(m.index + m[0].length), base = m[2], verb = HURT_BE.test(part), no = NLU_HURT.refuse.test(sent.replace(NLU_HURT.poo, ' ')),
      whole = !verb && (/^(?:tod[oa]s?|tout\w*|all),/.test(m[1]) || no && /^(?:tod[oa]s?|tout\w*|all) /.test(m[1])); // ("vomitou o leite todo, muito mole": all of it is the milk, and limp is the baby)
    if (!whole && NLU_HURT.no.test(part.replace(/\s*$/, ' ')) || /^ (?:de|com|with|from|de) (?:sono|sleep|sueno|sommeil)\b/.test(after) || /^(?:molinh|blandit|flojit)/.test(base) && /\b(?:sono|soninho|sleepy|sueno|sommeil)\b/.test(sent + after.split(/[.;!?\n]/)[0])) continue;
    if (NLU_HURT.about(verb || !whole && NLU_HURT.other.test(part) ? part : sent.replace(new RegExp(NLU_HURT.other.source, 'g'), w => NLU_HURT.soft.test(w) && !no ? w : 'x'), verb) || /^ (?:o|a|os|as|la|el|le|the) (?:\w+ )?(?:coco|caca|cocos|poo|fezes|selles|heces|fralda|panal|couche|sopa|papa|pure|banana)\b/.test(after)) continue;
    if (!m[1] && !verb && !HURT_BODY.test(part)) continue; const i = m.index; all.push({ kind: 'grave', i, j: i + m[0].length, grave: true }); }
  const out = [];
  // the one it happened to belongs to it ("il a les lèvres bleues")
  for (const x of all) { const h = f.slice(0, x.i).split(/[.;:,!?\n]|\s(?:e|and|y|et|mas|but|pero|mais)(?=\s)/).pop(); if (/^\s+(?:(?:il|elle|he|she|he's|she's|it|ele|ela|o|a|os|as|bebe|baby|le|la|el|les|los|his|her|the|du|de|tem|tinha|esta|ta|has|had|is|est|a|tiene|ha|un|une)\s+)+$/.test(h)) x.i -= h.trimStart().length; }
  // said one after the other they are one matter: "está muito mole e não acorda"
  all.sort((x, y) => x.i - y.i || y.j - x.j);
  for (const x of all) { const p = out[out.length - 1]; if (p && (x.i <= p.j || HURT_GAP.test(f.slice(p.j, x.i)))) { p.j = Math.max(p.j, x.j); p.grave = p.grave || x.grave; if (p.kind === 'choke' && x.kind !== 'choke') p.kind = x.kind; } else out.push(x); }
  return out;
}
/* The other signs of the list of the app (RED_FLAGS), when the sentence asks for help, or tells two of them ("vomitou muito sangue, o que faço?"): who to contact comes first.
   The words of a sign may come in any order, a few words apart; one alone, with nothing asked, is a record as always. */
const NLU_HELPME = /(?<![a-z])(?:o que (?:e que |que )?(?:eu |nos |se |a gente )?(?:faco|fazemos|faz|devo|devemos|posso|podemos|fazer)|que (?:faco|devo|hago|hacemos|debo|debemos|puedo|faire|dois-je|puis-je|fais-je)|what (?:do|should|can|shall|must) (?:i|we)(?: do)?|what to do|qu'est-ce (?:que|qu')|est-ce grave|(?:e|sera|is it|es|isso e|est) (?:grave|serio|serious|normal|urgente?|dangerous|perigoso|peligroso)|(?:devo|should i|debo|dois-je|tenho de|do i need to) (?:ir|ligar|me preocupar|preocupar-me|chamar|levar|go|call|worry|take|llamar|llevar|preocuparme|appeler|aller|m'inquieter)|ajuda(?:-me|-nos)?|ajudem|socorro|help(?: me| us)?|ayuda(?:me)?|au secours|aidez-moi|a l'aide)(?![a-z])/;
const NLU_SIGN = [
  [/sonolent|somnol|adormilad|aletargad|letargi|lethargi|drows|sleepy|apatic|endormi/],
  [/\bchor|\bcry|\bcries|\bcried|\bllant|\bllor|\bcris?\b|\bpleur/, /\bfrac|\bfraqu|\bagud|estrident|\bweak|high.pitched|shrill|\bdebil|\baigu|\bfaibl/],
  [/\brecus|\brefus|\brechaz|\bse niega|\bnega-se|\bse nega|\bnao (?:quer|aceita|pega)|\bwon'?t\b|\bwill not\b|\b(?:doesn'?t|does not) (?:want|take)|\bno quiere|\bne veut/, /\bmam[ao]|\bcomer|\bbeber\b|\bleite|biber|mamadeir|\bpeito|\bfeed|\beat|\bdrink|\bmilk|\bbottle|\bbreast|\bnurs|\btomas?\b|\btetar?|\bpecho|\bleche|\bteter|\bmanger|\bboire|\bsein\b|\blait\b/],
  [/\bnao\b|\bsem\b|\bmenos\b|\bpouc|\bno (?:\w+ )?(?:wet|wee|pee|urin|hace|hizo|ha |hay|moja|mojo|pis|orina)|\bnot\b|\bhasn'?t|\bdidn'?t|\bfewer|\bless\b|\bsin\b|\bpoc[oa]|\bne\b|\bn'|\bmoins\b|\bplus\b/, /\bxixi|\burin|\bmolha|\bwet\b|\bwee\b|\bpee|\bpis\b|\bpipi|\borina|\bmoja|\bmouill|\bcouches?\b/],
  [/\bvomi|\bthr[eo]w\w* up|\bbolc/, /sangue|\bblood|\bsangre|\bsang\b|\bverd|\bgreen|\bvert|\bbil[ei]|\btudo|\beverything|\btodo|\btout|\bsempre|\brepet|\brepeat|\bkeeps|\bnao para|\bno para|\barrete|\bvezes|\btimes|\bveces|\bfois|\bnon.?stop|\bdireto|\bsiempre|\btoujours|\bjato|\bprojectile/],
  [/\bsangue|\bblood|\bsangr|\bsang\b|\bsaign|\bbleed/],
  [/\bcoco|\bfezes|\bpoo|\bstool|\bcaca|\bheces|\bselles|\bdeposic/, /\bpret[oa]|\bnegr|\bblack|\bnoir|\bbranc|\bwhite|\bblanc|\bpalid|\bpale|\bcinzent|\bgr[ea]y/],
  [/moleir|moller|fontanel|\bsoft spot/, /fund|salient|inchad|\balta\b|\btens|sunken|bulg|swollen|hund|abult|hinchad|creus|bomb|enfonc|gonfl/],
  [/\bmanch|\brash|\bspots?\b|\btach|petequi|\bpetechi|\bpintinh|\bboutons?\b|\bsarpull/, /desaparec|\bfade|disappear|dispar|effac|\brox|purple|violet|\bmorad/],
  [/\bamarel|\byellow|\bamarill|\bjaun|icteric|ictere/],
  [/\bfebre|\bfever|\bfiebre|\bfievre|\bardendo\b|\barder\b|\bardiendo|\bburning up|\bbrulant|\bquente|\bhot\b|\bcaliente|\bchaude?\b/]
];
const NLU_SIGN_NOT = /(?<![a-z])(?:nao|sem|no|not|never|hasn't|doesn't|without|sin|n'a|pas|ni|nem) (?:\w+ ){0,2}?(?:de )?(?:febre|fever|fiebre|fievre|sangue|blood|sangre|sang)\b/g;
// "o leite está quente", "cocó amarelo": heat and colour of something that is not the baby
const NLU_SIGN_OF = /\b(?:leite|leche|lait|milk|agua|water|eau|banho|bath|bano|bain|quarto|room|habitacion|chambre|casa|house|maison|sopa|soup|soupe|comida|food|papa|biber\w+|bottle|mamadeira|dia|day|jour|tempo|weather|carro|car|coco|cocos|fezes|poo|poop|stools?|caca|heces|selles|xixi|urina|pee|fralda|nappy|diaper|panal|couche|body|roupa|clothes|ropa|vest|manta|nariz|ranho|snot)\b/;
function signAsk(text) {
  const f = String(text || '').normalize('NFC').replace(/[^]/g, c => c === '’' ? "'" : (nluFlat(c) || ' ').charAt(0)); const ask = NLU_HELPME.test(f);
  let i = 0; for (const seg of f.split(/(?<=[.;!?\n])/)) { const s = seg.replace(NLU_HELPME, x => ' '.repeat(x.length)).replace(NLU_SIGN_NOT, x => ' '.repeat(x.length));
    let one = null; for (const [k, S] of NLU_SIGN.entries()) { if (!S.every(re => re.test(s))) continue; const all = S.map(re => [...s.matchAll(new RegExp(re.source, 'g'))].map(m => m.index)); let at = [all[0][0]]; /* the two words that are closest */ if (all[1]) for (const a of all[0]) for (const b of all[1]) if (at.length < 2 || Math.abs(a - b) < Math.abs(at[0] - at[1])) at = [a, b]; if (at[1] != null && Math.abs(at[0] - at[1]) > 60) continue; if (k >= NLU_SIGN.length - 2 && NLU_SIGN_OF.test(s) && !/\b(?:pele|olhos|skin|eyes|piel|ojos|peau|yeux|febre|fever|fiebre|fievre)\b/.test(s)) continue;
      const a = Math.min(...at), b = Math.max(...at); const x = { kind: 'sign', k, i: i + a, j: i + b + (/^[a-z'-]+/.exec(s.slice(b).trimStart()) || [''])[0].length, grave: false }; if (ask) return x; if (!one) one = x; else if (Math.max(x.i, one.i) >= Math.min(x.j, one.j)) return { ...one, i: Math.min(one.i, x.i), j: Math.max(one.j, x.j) }; }
    i += seg.length; }
  return null;
}
// the first one; grave when any of them is
// Eyes closed and limp, said with no verb ("olhos fechados e mole", "limp with her eyes closed"). Only the notice with the 112 looks for it: the records are read as before (T-108s)
const HURT_EYES = (() => {
  const eye = "(?:olhos|olhinhos|eyes|ojos|ojitos|yeux)", shut = "(?:(?:sempre|meio|semi|estao|are|sont|estan|always|half|toujours|siempre) ){0,2}(?:semi)?(?:fechad|cerrad|closed|shut|ferme)[a-z]*", limp = "(?:moles?|molinh[oa]s?|prostrad[oa]|flacid[oa]|floj[oa]|flojit[oa]|floppy|limp|mou|molle|flasque|amorphe|inerte)";
  return new RegExp("(?<![a-z0-9'])(?:" + eye + " " + shut + ",?(?: (?:e|and|y|et|esta|ta|is|est|ele|ela|he|she|il|elle|muito|very|muy|tres|tout|toute|all|todo|toda|completamente|completely|completement)){0,4} " + limp + "|" + limp + ",? (?:(?:e|and|y|et|de|com|with|con|avec|esta|tem|has|tiene|a|os|los|les|his|her) ){0,3}" + eye + " " + shut + ")(?![a-z0-9])(?! (?:de|com|with|from|con|avec) (?:sono|sleep|sueno|sommeil))", 'g');
})();
function hurtEyes(text) {
  const f = String(text || '').normalize('NFC').replace(/[^]/g, c => c === '’' ? "'" : (nluFlat(c) || ' ').charAt(0));
  for (const m of f.matchAll(HURT_EYES)) { const before = f.slice(0, m.index).split(/[.;:,!?\n]|\s(?:e|and|y|et|mas|but|pero|mais)\s/).pop(); if (!NLU_HURT.no.test(before)) return { kind: 'grave', i: m.index, j: m.index + m[0].length, grave: true }; }
  return null;
}
function hurtFind(text) { const l = hurtAll(text), e = l.some(x => x.grave) ? null : hurtEyes(text); return l.length ? { ...l[0], grave: !!e || l.some(x => x.grave) } : e; }

const NLU_CUES = {
  alarm: [
    [NLU_SEVERE, 12],
    [/\b(nao respira|nao esta a respirar|nao esta respirando|parou de respirar|custa a respirar|dificuldade (?:em |a |para )?respirar|respira mal|falta de ar|lábios? roxos?|labios roxos|esta azul|ficou azul|esta roxo|ficou roxo|arroxead\w*|convuls\w*|ataque|tremores|nao acorda|nao reage|nao responde|inconsciente|desmai\w*|engasg\w*|sufoc\w*|caiu (?:da|do|de|no|na|nos|ao|para|pelas|e bateu)|deu uma queda|levou uma queda|teve uma queda|queda d\w+|(?:boca|labios?|cara|rosto|pele|maos|pes|unhas) (?:\w+ )?(?:roxa|roxo|roxos|roxas|azul|azuis|azulada|azulado|cinzenta)|respira\w* (?:estranho|esquisito|com dificuldade|muito rapido)|gemendo|geme ao respirar|vomit\w* (?:sangue|blood|sangre)|vomi du sang|vomit with blood|bateu (?:com )?a cabeca|(?<!\b(?:sem|nao tinha|nao tem|nenhum) )sangue no (?:vomito|coco)|vomito verde|vomitos? verdes?|fontanela|moleirinha|prostrad\w*|manchas que nao desaparecem|com sangue|(?<!\b(?:sem|nao tinha|nao tem) )sangue nas fezes|with blood|bloody|con sangre|avec du sang|nao molha (?:a )?fralda|desidrat\w*|not breathing|stopped breathing|trouble breathing|struggling to breathe|can t breathe|breathing fast|turned blue|is blue|blue lips|purple|seizure|fitting|convulsion|won t wake|will not wake|can not wake|unresponsive|unconscious|floppy|limp|choking|choked|fell (?:off|down|from|out|on)|had a fall|a fall|fallen|hit (?:his|her|their|the) head|(?<!\b(?:no|without|zero) )blood in|green vomit|bile|dehydrat\w*|rash that doesn t fade|no respira|le cuesta respirar|dificultad para respirar|se pone azul|esta azul|labios morados|morad\w*|convulsion\w*|no se despierta|no reacciona|inconsciente|se atragant\w*|se ahoga|se cayo (?:de|del|al|por)|se ha caido|una caida|golpe en la cabeza|(?<!\b(?:sin|no hay|no tiene|nada de) )sangre en|flacido|deshidrat\w*|ne respire plus|ne respire pas|mal a respirer|difficulte a respirer|devient bleu|est bleu|levres bleues|violet|convuls\w*|ne se reveille pas|ne reagit pas|inconscient|s etouffe|etouff\w*|est tombe|est tombee|chute|cogne la tete|(?<!\b(?:pas de|sans|aucun) )sang dans|tout mou|deshydrat\w*)\b/, 12],
    [/\b(emergencia|emergency|urgencia|urgence|ambulancia|ambulance|112|911|999|inem|samu)\b/, 8]
  ],
  // fever said as a present problem: "tem febre", "está com 39", "has a fever"
  fever: [[/\b(tem febre|esta com febre|com febre|febre alta|esta quente|ardendo em febre|has a fever|has fever|high fever|is hot|feels hot|burning up|tiene fiebre|fiebre alta|con fiebre|a de la fievre|fievre elevee|il est chaud|est brulant)\b/, 6], [/(?<!\b(?:(?:as|ha|las|at|a|vers|pelas) \d{1,2}|dia|noite|mediodia|medianoche|midi|minuit|horas?|heures?) (?:e |y |et )?)\b(3[89]|4[0-2])(?:\.\d)? ?(?:graus)?\b(?! ?(?:cm|centimetr\w*|mm|ml|mls|mil\w*|min\w*|h\b|horas?|hours?|heures?|kg|quilos?|kilos?|g\b|gr|gram\w*|oz|lbs?|gotas?|drops?|gouttes?|anos?|years?|ans?|meses|months?|mois|semanas?|weeks?|semaines?|dias?|days?|jours?)\b)/, 3]],
  chat_hi: [[/^(ola|oi|bom dia|boa tarde|boa noite|hello|hi|hey|good morning|good evening|hola|buenos dias|buenas tardes|buenas noches|bonjour|bonsoir|salut|coucou)\b/, 5]],
  chat_thanks: [[/\b(obrigad[oa]|muito obrigad[oa]|valeu|thanks|thank you|cheers|gracias|muchas gracias|merci|merci beaucoup)\b/, 5]],
  chat_tired: [[/\b(exaust\w*|cansad\w*|cansac\w*|esgotad\w*|nao aguento|ja nao posso|estou de rastos|morto de sono|morta de sono|sem dormir ha|exhausted|so tired|i am tired|i m tired|worn out|can not cope|can t cope|burnt out|knackered|agotad\w*|cansad\w*|no puedo mas|reventad\w*|epuise\w*|fatigue\w*|creve\w*|claque\w*|je n en peux plus|a bout|dificil|hard|duro|dur|sozinh\w*|alone|sola|seul\w*|chor(?:o|ar) eu|i cry|lloro|je pleure)\b/, 4]],
  chat_bye: [[/^(adeus|tchau|ate logo|ate amanha|bye|goodbye|good night|see you|adios|hasta luego|hasta manana|au revoir|bonne nuit|a demain)\b/, 5]],
  chat_ok: [[/^(ok|okay|certo|ta bem|esta bem|bem|fixe|boa|otimo|perfeito|good|great|nice|cool|vale|bien|genial|perfecto|d accord|super|parfait|sim|yes|si|oui|nao|no|non)$/, 4]],
  help: [
    [/\b(como (?:e que )?(?:partilho|partilhar|compartilho|compartilhar|mudo|mudar|troco|trocar|exporto|exportar|apago|apagar|apaga|apagas|elimino|eliminar|instalo|instalar|ativo|ativar|desativo|desativar|configuro|configurar|ligo|ligar|convido|convidar|adiciono|adicionar|acrescento|acrescentar|corrijo|corrigir|edito|editar|uso|usar|faco|fazer (?:um |uma )?(?:copia|backup|pdf)|ponho|por|vejo|ver|imprimo|imprimir|envio|enviar|desfaco|anulo)|onde (?:esta|estao|fica|ficam|posso|vejo|mudo|encontro)|how (?:do|can|could) (?:i|we|you) (?:share|change|switch|export|delete|remove|install|turn|set|add|invite|edit|fix|use|make|print|send|undo|connect|sync|see|find|put|get)|where (?:is|are|can i|do i)|como (?:comparto|compartir|cambio|cambiar|exporto|exportar|borro|borrar|elimino|eliminar|instalo|instalar|activo|activar|invito|invitar|anado|anadir|corrijo|corregir|edito|editar|uso|usar|hago|imprimo|envio)|donde (?:esta|estan|puedo|veo|cambio)|comment (?:partager|changer|exporter|supprimer|effacer|installer|activer|desactiver|inviter|ajouter|corriger|modifier|utiliser|faire|imprimer|envoyer|annuler|je (?:partage|change|exporte|supprime|installe|active|invite|ajoute|corrige|modifie|fais|imprime|envoie))|ou (?:est|sont|puis je|je peux|trouver))\b/, 5],
    [/\b(app|aplicacao|aplicativo|a aplicacao|esta app|the app|this app|la app|la aplicacion|l app|l application)\b/, 2],
    [/\b(can (?:you|u) (?:set|turn|make|add|put)|set (?:a|an|up) (?:reminder|alarm)|tem modo|tem como|da pra|is there (?:a|an)|hay (?:modo|forma|manera)|y a t il (?:un|une)|existe (?:um|uma|un|une)|quero que|quiero que|je veux que|i want (?:my|to let)|me deje ver|deixar ver|let (?:me|her|him) see|voir les donnees|ver os dados|ver los datos)\b/, 3],
    [/\b(posso|consigo|da para|can i|can (?:my|the) \w+|is it possible|se puede|puedo|puis je|peut on|on peut|est il possible|como (?:coloco|ponho|faco para|faco pra|faz para|faz pra))\b/, 2]
  ],
  log: [
    [/^(regista|registar|registra|registrar|regista me|anota|anotar|aponta|apontar|marca|marcar|adiciona|adicionar|acrescenta|guarda|guardar|grava|gravar|poe|log|record|add|track|note that|save|enter|put down|apunta|anota|registra|agrega|anade|guarda|apuntar|note|notez|enregistre|enregistrer|ajoute|ajouter|marque)\b/, 7],
    [/\b(regista|registar|registra|registrar|anota|aponta|log|record|apunta|enregistre|ajoute) (?:ai|aqui|isso|isto|this|that|eso|esto|ca|cela)?\b/, 3],
    [/\b(?:pode|podes|consegue|consegues|can you|could you|please|puedes|podrias|peux tu|pourrais tu|tu peux) (?:\w+ )?(?:anotar|registar|registrar|marcar|apontar|guardar|log|record|note|add|apuntar|anadir|noter|enregistrer|ajouter)\b|\b(?:anota|anotar|apunta|note|regista|registra) (?:que|that|qu)\b/, 8]
  ],
  // statements about what just happened: "mamou 15 min na esquerda", "fez cocó às 3", "drank 90 ml"
  said: [[/^(?:o bebe |ele |ela |the baby |he |she |el bebe |la bebe |le bebe |il |elle )?(?:ja |acaba de |acabou de |just |vient de |il vient de |elle vient de )?(despertarse|despertou|acordar|dormirse|adormecer|s endormir|se reveiller|fez|mamou|bebeu|tomou|comeu|dormiu|adormeceu|acordou|vomitou|bolcou|teve|dei|demos|mudei|troquei|tirei|had|did|fed|drank|took|ate|slept|fell asleep|woke|vomited|threw up|gave|changed|pumped|hizo|mamo|bebio|tomo|comio|durmio|se durmio|desperto|vomito|le di|cambie|saque|a fait|a tete|a bu|a pris|a mange|a dormi|s est endormi|sil est endormi|s est reveille|a vomi|j ai donne|j ai change|j ai tire)\b/, 3]],
  summary: [[/\b(o que (?:e que )?(?:aconteceu|se passou|houve|fez)|resumo|resume|como (?:correu|foi|esta a correr) (?:a noite|o dia|hoje|ontem|a manha|a tarde)|como foi a noite|what happened|summary|recap|how (?:was|did) (?:the|last) (?:night|day)|how did (?:he|she|the baby) (?:do|sleep last night)|que (?:paso|ha pasado|ocurrio)|resumen|como fue (?:la noche|el dia)|que s est il passe|qu est ce qui s est passe|comment s est passee? (?:la nuit|la journee)|bilan|recapitulatif|que tal (?:la noche|el dia|ha ido|fue)|como passou a noite|e a noite|how was (?:the|her|his|their) night|how did the night go|la nuit s est bien passee|comment etait la nuit)\b/, 6]],
  side: [[/\b(?:qual|que|proximo|proxima|which|what|next|cual|que|siguiente|quel|prochain)\b.{0,12}\b(?:lado|mama|peito|side|breast|pecho|lado|sein|cote)\b|\b(?:lado|side|cote|pecho|peito) (?:a seguir|next|siguiente|suivant|toca|e agora)\b|\bcomeco por que (?:lado|mama)\b|\bstart (?:with )?which (?:side|breast)\b/, 6]],
  stash: [[/\b(reserva|stash|congelad\w*|freezer|frigorifico|geladeira|congelador|nevera|congelateur|frigo|refrigerateur|banco de leite|milk bank)\b/, 3], [/\b(leite|milk|leche|lait)\b/, 1]],
  age: [[/\b(que idade|quant[oa]s (?:dias|semanas|meses) (?:\w+ )?tem|how old|how many (?:days|weeks|months) old|que edad|cuantos (?:dias|meses) tiene|cuantas semanas tiene|quel age|combien de (?:jours|semaines|mois) a t il|il a quel age)\b/, 7]],
  medgiven: [[/\b(ja (?:lhe )?(?:dei|demos|deram|tomou|tomaram)|alguem (?:ja )?deu|did (?:i|we|you|someone|anyone|dad|mum|mom) give|has (?:he|she|the baby) had|have we given|given (?:the )?(?:vitamin|medicine)|ya (?:le )?(?:di|dimos|dio|tomo)|le di ya|le he dado|le dimos ya|alguien (?:le )?dio|j ai (?:deja )?donne|a t il (?:deja )?pris|quelqu un a donne|a deja eu)\b/, 5]],
  last: [
    [/\b(ultim[oa]s?|last|most recent|latest|ultimo|ultima|dernier|derniere|la derniere fois|a ultima vez|the last time|la ultima vez)\b/, 3],
    [/\b(quando (?:e que )?(?:(?:ele|ela|o bebe|a bebe|a menina|o menino|lhe) )?(?:foi|fez|comeu|mamou|bebeu|dormiu|adormeceu|acordou|tomou|teve|mudei|mudaram|trocaram|demos|dei|tomou)|when (?:did|was|were|has)|cuando (?:(?:el|ella|el bebe|la bebe) )?(?:fue|hizo|comio|mamo|bebio|durmio|se durmio|desperto|tomo|le di|cambie)|quand (?:a t il|est ce qu il a|est ce qu elle a|est ce qu on a|ai je|avons nous|a eu|est il|a til|a telle)|quand (?:il|elle) a)\b/, 4],
    [/\b(ha quanto tempo|a quanto tempo|faz quanto tempo|hace cuanto(?: tiempo)?|ca fait combien de temps|cela fait combien de temps|quanto tempo faz|desde quando nao|how long (?:since|ago|has it been)|when was the last|cuanto (?:tiempo )?hace|desde cuando no|depuis combien de temps|il y a combien de temps|depuis quand)\b/, 5],
    [/\b((?:a )?que horas (?:\w+ )?(?:foi|fez|comeu|mamou|adormeceu|acordou|dormiu|dei|demos|deram|deu|tomou)|what time (?:did|was)|a que hora (?:\w+ )?(?:fue|hizo|comio|mamo|se durmio|desperto|di|dimos|dio|tomo)|a quelle heure (?:ai je|avons nous|on a|a t on|j ai)|a quelle heure (?:a t il|est il|a til|il a|elle a|s est il|sest il|s est elle|sest elle|sil est|til))\b/, 4]
  ],
  next: [
    [/\b(proxim[oa]s?|next|upcoming|siguiente|proxim[oa]|prochain\w*|a seguir|daqui a quanto|em quanto tempo|falta quanto|faltam quantas|quanto falta|how long until|how soon|cuanto falta|dans combien)\b/, 3],
    [/\b(quando (?:devo|deve|vai|volta a|e que (?:devo|deve|vai))|a que horas (?:devo|deve|vai)|when (?:should|will|is (?:he|she|it|the baby) (?:due|likely)|do i need|is (?:his|her|the) next)|cuando (?:debo|toca|le toca|tiene que|va a|vuelve a)|a que hora (?:debo|toca|le toca)|quand (?:dois je|doit il|doit elle|faut il|va t il)|a quelle heure (?:dois je|doit il))\b/, 4],
    [/\b(next dose|proxima dose|proxima toma|siguiente dosis|proxima dosis|prochaine dose|prochaine prise)\b/, 4],
    [/\b(que dia (?:que )?(?:e|sera|vai ser|tem|calha)|what day is|que dia es|quel jour (?:est|a)|vai ter fome|will (?:he|she) be hungry|tendra hambre|aura faim|due|toca|a tocar)\b/, 2]
  ],
  total: [
    [/\b(quant[oa]s?|how (?:many|much)|cuant[oa]s?|combien|numero de|number of|total|totais|ao todo|in total|en total|au total|soma|somando|sum)\b/, 3],
    [/\b(quanto tempo (?:dormiu|mamou|esteve|passou)|how long (?:did|has|was) (?:he|she|it|the baby) (?:sleep|slept|nurse|feed|been asleep)|cuanto (?:tiempo )?(?:durmio|mamo)|combien de temps (?:a t il|a til|il a|elle a)? ?(?:dormi|tete))\b/, 2]
  ],
  trend: [
    [/\b(media|em media|average|on average|mean|promedio|en promedio|moyenne|en moyenne|tipicamente|typically|normalmente|usually|habitualmente|costuma|suele|d habitude|habituellement|geralmente|generally|por norma)\b/, 4],
    [/\b(esta a (?:dormir|comer|mamar|beber|fazer|ganhar)|anda a (?:dormir|comer|mamar|beber|fazer)|esta (?:dormindo|comendo|mamando|bebendo|fazendo)|is (?:he|she|the baby|it) (?:sleeping|eating|feeding|drinking|doing|having|pooing|pooping|getting)|esta (?:durmiendo|comiendo|mamando|bebiendo|haciendo)|est ce qu (?:il|elle) (?:dort|mange|tete|boit|fait)|(?:il|elle) (?:dort|mange|tete|boit) (?:plus|moins))\b/, 2],
    [/\b(more and more|less and less|cada vez mais|cada vez menos|de plus en plus|de moins en moins|cada vez mas|(?:he|she|it|baby) is (?:sleeping|eating|feeding|drinking|napping) (?:more|less|longer|better)|ces derniers temps|ces derniers jours|ultimos dias|these days|estos dias|tendencia|trend|cada vez|getting (?:more|less|better|longer|shorter)|ultimamente|lately|recently|recentemente|over time|evolucao|evolution|evolucion|anda|have been|has been)\b/, 3],
    [/\b(mais|menos|more|less|fewer|longer|shorter|mas|plus|moins)\b.{0,30}\b(do que|que|than|que|qu)\b/, 2]
  ],
  compare: [
    [/\b(vs|versus|comparad\w*|compara|comparar|compare|comparison|comparacao|comparacion|comparaison|comparer|comparez|diferenca|difference|diferencia|comparer|face a|em relacao a|relativamente a|contra|against|frente a|par rapport a)\b/, 4],
    [/\b(mais|menos|more|less|fewer|mas|plus|moins) .{0,25}(do que|than|que) (ontem|hoje|yesterday|today|ayer|hoy|hier|aujourd hui|a semana passada|last week|la semana pasada|la semaine derniere|o habitual|usual|lo habitual|d habitude)\b/, 3]
  ],
  normal: [
    [/\b(e normal|e normais|sera normal|isto e normal|is (?:it|this|that) normal|normal (?:that|for)|es normal|est ce normal|c est normal|est ce que c est normal|normal que|normal ter|normal fazer|normal estar|normal dormir|normal comer)\b/, 6],
    [/\b(quant[oa]s?\b.{0,30}\b(?:deve|tem que|tem de|precisa)|cuant[oa]s?\b.{0,30}\b(?:tiene que|necesita)|how (?:much|many)\b.{0,30}\b(?:need|supposed)|combien\b.{0,30}\b(?:faut|besoin)|how (?:much|many|long|often)\b.{0,30}\bshould|cuant[oa]s?\b.{0,30}\bdebe|combien\b.{0,30}\bdoit|enough|suficiente|bastante|assez|o suficiente|pouc[oa]s?|poc[oa]s?|peu|muito pouco|too (?:much|many|little|few|long|often)|demasiad[oa]s?|trop)\b/, 4],
    [/\b(preocup\w*|worr\w*|concern\w*|preocupar|inquiet\w*|alarm\w*|devo ficar|should i be|motivo de|reason to|esperado|expected|esperable|attendu|demais|de mais|chega|normal)\b/, 2]
  ],
  growth: [
    [/\b(cresceu|cresce|crescendo|grew|grown|growing|crecio|crecido|a grandi|grandi|percentis?|percentiles?|percentil|centile|curva|curvas|growth chart|crescimento|growth|crecimiento|croissance|courbe|ganho de peso|weight gain|aumento de peso|prise de poids|engord\w*|gain\w*)\b/, 4],
    [/\b(quanto (?:\w+ ){0,2}(?:pesa|pesava|pesando|mede|media|medindo)|cuanto (?:\w+ )?(?:pesa|pesaba|mide)|ao nascer|al nacer|at birth|a la naissance|peso ao nascer|birth weight|peso al nacer|poids de naissance|qual (?:e )?o peso|qual (?:e )?a altura|how much does (?:he|she|the baby) weigh|how (?:tall|long) is|what does (?:he|she) weigh|cuanto (?:pesa|mide)|combien (?:pese|mesure) t il|combien pese|combien mesure|mesure combien|pese combien|how (?:big|heavy) is)\b/, 5]
  ],
  guide: [
    [/\b(o que ajuda|what helps|que ayuda|qu est ce qui aide|ce qui aide|na minha epoca|no meu tempo|antigamente|back in my day|in my day|en mi epoca|en mis tiempos|a mon epoque|de mon temps|dans le temps|(?:jeito|forma|maneira|temperatura|posicao) (?:certo|certa|ideal|correto|correta)|what is the right|the right (?:way|temperature|position)|la forma correcta|la temperatura ideal|la bonne (?:facon|temperature|position)|comment (?:je )?dois je|comment je dois|qu est ce que je (?:fais|dois faire)|o que eu faco|que hago|what do i do|(?:start|begin|comecar|iniciar|empezar|commencer|introduzir|introduce)\w*|safely|en securite)\b/, 3],
    [/\b(pode (?:dar|comer|beber|tomar|dormir|usar|ir|sair|ficar|levar|fazer)|posso (?:dar|deixar|usar|levar|por)|devo (?:dar|acordar|deixar|usar)|e preciso|tem que se|supposed to|when (?:are|do|should) we|when to|is it ok to|is it safe|can (?:i|we|he|she|babies) (?:give|use|take|let|put|go)|puede (?:dormir|comer|beber|tomar|usar|salir)|se puede|hay que|il peut|elle peut|peut (?:il|elle|on) |on peut (?:le|la|lui|donner)|faut il|est ce qu on peut|tem problema|faz mal|is it bad|es malo|c est grave|est ce grave)\b/, 3],
    [/\b(o que (?:devo |posso )?(?:fazer|dar)|que fazer|como (?:posso|devo|faco|fazer|se faz|acalmar|ajudar|aliviar|evitar|limpar|cortar|dar banho|preparar|esterilizar|conservar|saber|tirar|por a|deitar|vestir|ajudo)|dicas?|conselhos?|porque (?:e que )?(?:chora|nao dorme|acorda|bolca|vomita|tem|faz|esta)|devo|posso dar|pode (?:comer|beber|tomar|dormir)|quando (?:comeca|comecar|posso|devo comecar|e que comeca|nascem|deve (?:comecar|sentar|gatinhar|andar|falar))|what (?:should|can|do) i (?:do|give)|how (?:do|can|should) i (?:help|calm|soothe|stop|get|clean|cut|bath|bathe|prepare|sterili[sz]e|store|know|burp|treat)|how to|tips|advice|why (?:does|is|do|won t|doesn t)|when (?:do|does|can|should) (?:babies|baby|he|she|i) (?:start|begin|get|stop|eat|sit|crawl|walk|talk|have)|can (?:he|she|babies|baby|i) (?:have|eat|drink|sleep|take|give|go)|que (?:debo |puedo )?hacer|como (?:puedo|debo|hago|calmar|ayudar|aliviar|evitar|limpiar|cortar|banar|preparar|esterilizar|conservar|saber)|consejos?|por que (?:llora|no duerme|se despierta|vomita|tiene)|cuando (?:empieza|empezar|puedo|debo|salen|empiezan)|puede (?:comer|beber|tomar|dormir)|que faire|que dois je faire|comment (?:calmer|aider|soulager|eviter|nettoyer|couper|baigner|donner le bain|preparer|steriliser|conserver|savoir|faire)|conseils?|astuces?|pourquoi (?:il|elle|mon bebe|bebe) |quand (?:commencer|peut on|est ce qu on|doit on|commence)|peut il (?:manger|boire|dormir|prendre))\b/, 3],
    [/\b(colic\w*|colicas?|colicos?|coliques?|chor\w*|cry\w*|llor\w*|pleur\w*|arrot\w*|burp\w*|eruct\w*|rot|rots|gases|gas|wind|gaz|soluc\w*|hiccup\w*|hipo|hoquet|bolc\w*|regurgit\w*|spit\w* up|posset\w*|reflux\w*|reflujo|refluxo|vomit\w*|pele|skin|piel|peau|borbulh\w*|acne|spots?|rash|erupc\w*|eruption|assadur\w*|nappy rash|diaper rash|cocedura|rojeces|eryth\w*|crosta lactea|cradle cap|costra lactea|croute|umbigo|cordao|cord|stump|ombligo|cordon|nombril|unhas|nails|unas|ongles|dentes|dentinhos|teeth|teething|tooth|dientes|denticion|dents|poussee dentaire|ictericia|jaundice|amarelo|yellow skin|jaunisse|sono seguro|safe sleep|sueno seguro|sommeil sur|morte subita|sids|cot death|muerte subita|mort subite|cadeirinha|cadeira auto|cadeira do carro|ovo|car seat|carseat|silla de coche|sillita|siege auto|viagem|viagens|travel\w*|viaje\w*|voyage\w*|carro|car|coche|voiture|chupeta|chucha|pacifier|dummy|chupete|tetine|colo|holding|brazos|bras|banho|bath|bano|bain|vestir|roupa|clothes|ropa|vetements|temperatura do quarto|room temperature|frio|cold|calor|hot|chaud|sol|sun|soleil|agua|water|cha|tea|leite de vaca|cow s milk|leche de vaca|lait de vache|alergia\w*|allerg\w*|nariz|nose|congest\w*|ranho|snot|mocos|morve|tosse|cough|tos|toux|olho|olhos|eye|eyes|ojos|yeux|febre|fever|fiebre|fievre|vacinas?|vaccin\w*|vacunas?|sestas|rotina|routine|rutina|janela|wake window|ventana|fenetre d eveil|marcos|milestones|hitos|etapes|sorri\w*|smil\w*|sonri\w*|sourire|gatinh\w*|crawl\w*|gate\w*|ramp\w*|senta\w*|sit\w*|sentar|asseoir|fala\w*|talk\w*|hablar|parler|depressao|depression|baby blues|tristeza|sadness|ansiedade|anxiety|ansiedad|anxiete|mastite|mastitis|mamilos?|nipples?|pezones?|mamelons?|leite fraco|pouco leite|low supply|poca leche|pas assez de lait|desmame|weaning|destete|sevrage|esterilizar|sterili[sz]\w*|esterilizar|steriliser|conservar leite|store breast milk|conservar leche|conserver le lait|formula|leite em po|formula milk|leche de formula|lait infantile|solidos|solids|papinha|blw|baby led|alimentos|foods|alimentos|aliments|ecras|screens?|pantallas|ecrans|bruços|brucos|tummy time|boca abajo|sur le ventre|soneca|sesta|nap|siesta|sieste|quarto|room|habitacion|chambre|berco|cot|crib|cuna|lit|cama|bed|lit|swaddl\w*|enrolar|envolver|emmailloter|croutes de lait|crosta lactea|reflux|refluxo|reflujo|temperatura do quarto|room temperature|temperatura de la habitacion|temperature de la chambre|fralda de pano|cloth nappies|panales de tela|couches lavables)\b/, 2]
  ]
};
// Short answers that only make sense after a question: "e ontem?", "and the poo?", "porquê?"
const NLU_FOLLOW = /^(e|and|y|et|what about|e quanto a|e a|e o|e as|e os|and the|and what about|y el|y la|y los|y las|et le|et la|et les|et pour|e em|and in|y en|et en|e na|e no|e nas|e nos)\b/;
const NLU_WHY = /^(porque|porque\?|porque e|porque assim|why|why is that|why so|por que|porque|pourquoi|pourquoi ca|como assim|como|how come)$/;

function nluScore(n0, ent, lang, q) {
  const sc = {};
  // cues are read with the periods taken out, so "last night" or "últimas 6 horas" do not count as "the last one"
  let n = n0; for (const [a, b] of [...(ent.spans || [])].sort((x, y) => y[0] - x[0])) n = n.slice(0, a) + ' '.repeat(b - a) + n.slice(b);
  n = n.replace(/\s+/g, ' ').trim();
  let nA = n0; for (const [re, when] of HURT_SAID) if (!when || when(nA)) nA = nA.replace(re, m => m.replace(/[a-z]/g, 'x')); nA = hurtNotFell(hurtNotColor(nA)); /* («caiu para o lado às 15:50 e acordou» is falling asleep) */
  for (const k in NLU_CUES) for (const [re, w] of NLU_CUES[k]) if (re.test(k === 'alarm' ? nA : k === 'fever' || k === 'summary' || k === 'chat_bye' || k === 'chat_hi' ? n0 : n)) sc[k] = (sc[k] || 0) + w;
  if (NLU_TOX.has.test(nluToxFlat(n0)) && toxSaid(n0)) sc.alarm = (sc.alarm || 0) + 12; // (bleach and the like, swallowed)
  // fever words become an alarm only when said as a present problem, not when asking about past records
  if (sc.fever) { if (!sc.last && !sc.total && !sc.trend && !sc.compare && !/\b(ultim|last|registad|recorded|registr)/.test(n)) sc.alarm = (sc.alarm || 0) + sc.fever + (ent.qty.some(x => x.u === 'c' && x.v >= 38) || ent.nums.some(v => v >= 38 && v <= 42.5) ? 4 : 0); delete sc.fever; }
  const k = ent.kind, data = !!k && k !== 'note';
  const hasP = ent.periods.length > 0;
  // record words lift the data intents; their absence lifts the guide
  if (data) for (const x of ['last', 'next', 'total', 'trend', 'compare']) if (sc[x]) sc[x] += 2;
  if (sc.normal >= 4 && sc.total) sc.total -= 3; // "quanto deve beber" asks for a reference, not a sum
  if (ent.cmp.includes('avg') && sc.total) sc.total -= 2; // "em média quantos" asks for an average
  // "when should solids start", "quando começar a sopa": a care question, not the next record
  if (/\b(start|begin|comecar|iniciar|empezar|commencer|introduzir|introduce)\w*/.test(n)) { if (sc.next) sc.next -= 3; if (sc.last) sc.last -= 3; }
  if (sc.total && !data && !ent.qty.length && !/\b(ml|oz|fraldas?|vezes|times|veces|fois)\b/.test(n)) sc.total -= 2;
  if (sc.last && !data && !/\b(vez|time|vez|fois)\b/.test(n)) sc.last -= 2;
  if (sc.next && !data && !/\b(consulta|appointment|visit|cita|rendez vous|rdv|vacin|vaccin|vacun|dose|toma|lado|side)\b/.test(n)) sc.next -= 2;
  // "quanto tempo dormiu" is a total; "há quanto tempo dormiu" is the last one
  if (sc.last && sc.total && /\b(ha quanto tempo|faz quanto tempo|hace cuanto|ca fait combien de temps|cela fait combien de temps|how long since|how long ago|cuanto hace|depuis combien|il y a combien|desde quando)\b/.test(n)) sc.total = 0;
  // "how long did he sleep last night" asks for a total over the night
  if (sc.last && sc.total && /\b(quanto tempo (?:dormiu|mamou)|how long (?:did|was)|cuanto (?:tiempo )?durmio|combien de temps)\b/.test(n) && !/\b(ultim[oa] (?:sono|sesta|mamada)|last (?:nap|sleep|feed))\b/.test(n)) sc.last = 0;
  // two periods side by side is a comparison
  if (ent.periods.length >= 2 && data) sc.compare = (sc.compare || 0) + 4;
  if (sc.trend && sc.compare && ent.periods.length >= 2) sc.trend -= 2;
  if (ent.cmp.includes('avg')) sc.trend = (sc.trend || 0) + 1;
  // growth: weight and height questions go to growth whatever the wording
  if (k === 'weight' || k === 'height') sc.growth = (sc.growth || 0) + 3 + (sc.last || 0) / 2 + (sc.trend || 0) / 2;
  if (sc.normal && data && !sc.guide) sc.normal += 1;
  if (sc.normal && !data) sc.guide = (sc.guide || 0) + 1;
  if (sc.stash && sc.stash < 3) delete sc.stash;
  if (sc.stash) sc.stash += 5; // "quanto leite na reserva" is about the stash, not about what was drunk
  if (sc.stash && !/\b(leite|milk|leche|lait|reserva|stash|congel|freez|nevera|frigo)\b/.test(n)) delete sc.stash;
  // help needs an app topic or the word "app"
  const topic = nluMatchAll(NLU_HELP, n, lang)[0];
  if (sc.help) { if (topic) sc.help += 3; else if (!/\b(app|aplicac|aplicativo|aplicacion|application)\b/.test(n)) sc.help = Math.max(0, sc.help - 4); }
  if (topic && !sc.help && (q || /\b(como|how|comment|onde|where|donde|ou)\b/.test(n)) && ['share', 'export', 'install', 'backup', 'widget', 'theme', 'lang', 'viewer', 'privacy', 'remind'].includes(topic.k) && !data) sc.help = 5;
  const asksWhen = /^(?:\w+ ){0,2}(?:quando|when|cuando|quand|a que horas?|que horas|what time|a quelle heure)\b/.test(n); if (sc.medgiven && asksWhen) { sc.last = Math.max(sc.last || 0, sc.medgiven) + 2; delete sc.medgiven; } // "quand est-ce que je lui ai donné ..."
  // a medicine: "dei paracetamol hoje?" asks whether it was given; "que dose dei" asks for the last one (what dose to give is for the guide)
  if (sc.medgiven && sc.total && /\b(quant[ao]s|how (?:many|much|often)|cuant[ao]s|combien)\b/.test(n)) { sc.total += 2; delete sc.medgiven; } // "how many times did I give"
  if (sc.medgiven && /^(?:que|quais|qual|which|what|quels?|quelles?|cuales?|cual)\b.{0,20}\b(?:medic|remed|vitamin|dose|dosis)/.test(n)) { sc.total = sc.medgiven; delete sc.medgiven; }
  if (k === 'med' && q && !/\b(devo|deve|posso|pode|should|can|may|debo|debe|puedo|puede|dois|doit|peux|peut|faut|preciso|need)\b/.test(n)) {
    if (!sc.last && !sc.next && /\b(dose|doses|dosis|how much|quanto|cuanto|combien)\b/.test(n) && !(sc.total && (hasP || /\b(quant[ao]s|how many|cuant[ao]s|vezes|times|veces|fois|combien de)\b/.test(n)))) { sc.last = 5; delete sc.total; }
    if (!sc.last && !sc.total && !sc.next && !sc.trend && !sc.compare && !sc.summary && !sc.medgiven && /\b(dei|demos|deram|deu|tomou|gave|give|given|took|had|di|dimos|dio|tomo|donne|pris|dado|dada)\b/.test(n)) sc[asksWhen ? 'last' : 'medgiven'] = 5;
  }
  if (k === 'med' && q && sc.medgiven === 5 && /^(?:que|quais|qual|which|what|quels?|quelles?|cuales?|cual)\b/.test(n)) { sc.total = 5; delete sc.medgiven; } // "que medicamentos tomou"
  // temperatures of a period: "teve febre no último mês?", "a mais alta em novembro"
  if (k === 'temp' && !(sc.alarm >= 6)) {
    if (/\b(mais alt[ao]|maxim[ao]|highest|max|mas alt[ao]|plus haute?|plus elevee?)\b/.test(n)) { sc.total = 6 + (sc.last || 0); delete sc.last; delete sc.guide; }
    else if (q && hasP && !sc.last && !sc.total && !sc.trend && !sc.compare && /\b(teve|houve|had|have|any|tuvo|ha tenido|hubo|a eu|eu)\b/.test(n)) { sc.total = 6; delete sc.guide; delete sc.said; }
  }
  // "mostra as fraldas de ontem", "o que comeu ontem": what there is in the period
  if (data && !sc.last && !sc.total && !sc.next && !sc.trend && !sc.compare && !sc.summary && !sc.growth && !sc.help && !sc.normal && !(sc.guide >= 3) && !sc.medgiven && (NLU_REQ.test(n0) || /^(?:\w+ )?(?:o que|que|what|lo que|qu est ce qu\w*|ce qu\w*)\b/.test(n) && /\b(comeu|bebeu|mamou|tomou|ate|eat|drink|drank|fed|comio|bebio|tomo|mange|bu|pris|tete)\b/.test(n))) sc.total = 5;
  // a statement with a record and a number, said without a question, is something to log
  if (sc.said && data && !q && !sc.last && !sc.total && !sc.trend && !sc.normal && !(sc.guide >= 3)) sc.log = (sc.log || 0) + 3 + (ent.qty.length || ent.at ? 2 : 0);
  delete sc.said;
  if (data && !q && !sc.last && !sc.total && !sc.trend && !sc.normal && !(sc.guide >= 3) && !sc.next&& !sc.alarm && !sc.growth && !sc.help && (ent.kinds.includes('wet') && ent.kinds.includes('dirty') || /\b(agora|now|ahora|maintenant|ha pouco|just now)\b/.test(n))) sc.log = (sc.log || 0) + 4;
  // "90 ml às 3:30", "cocó verde": a record with a number, a time or a detail, without a question
  if (data && !q && (ent.qty.length || ent.at || ent.color || ent.side) && !sc.last && !sc.total && !sc.trend && !sc.normal && !(sc.guide >= 3) && !sc.next && !sc.compare && !sc.alarm && !sc.growth && !sc.help) sc.log = (sc.log || 0) + 4;
  if (sc.log && q && !/^(regista|registar|registra|anota|aponta|log|record|add|apunta|enregistre|ajoute)/.test(n)) sc.log -= 4;
  // chat only for short messages, except tiredness, which is answered with care whatever the length
  const words = n.split(' ').length;
  for (const c of ['chat_hi', 'chat_thanks', 'chat_bye', 'chat_ok']) if (sc[c] && words > 6) sc[c] -= 3;
  if (sc.chat_tired && (data || sc.guide >= 3) && !/\b(eu|i am|i m|me siento|estoy|je suis|j en peux|estou|ando)\b/.test(n)) sc.chat_tired -= 3;
  if (sc.chat_hi && words > 2) { const rest = Object.keys(sc).filter(x => !x.startsWith('chat') && sc[x] > 0); if (rest.length) sc.chat_hi = 0; }
  // "are the bottles going up or down?", "tem andado a dormir menos?": only about something that is logged
  if (data && (/\b(a (?:aumentar|diminuir|subir|descer|crescer)|aumentando|diminuindo|subindo|caindo|descendo|going (?:up|down)|increasing|decreasing|rising|dropping|aumentando|disminuyendo|subiendo|bajando|(?:augmente|diminue|baisse)(?:nt)?)\b/.test(n) || /\b(?:a|andado a|andou a|anda a) (?:dormir|comer|mamar|beber|fazer) (?:mais|menos)\b/.test(n))) sc.trend = (sc.trend || 0) + 4;
  // a bare question with a record kind and nothing else: "e o cocó?", "fraldas hoje?"
  if (data && !(sc.guide >= 3) && !Object.keys(sc).some(x => sc[x] > 0 && x !== 'guide')) {
    sc._bare = 1;
    if (hasP) sc.total = ent.periods.some(p => ['7d', '30d', 'lastD', 'week', 'lastweek', 'month', 'lastmonth', 'mon', 'span', 'year', 'lastyear', 'since', 'date', 'agoD', 'wd'].includes(p.p)) ? 5 : 3; else if (k === 'vax' || k === 'appt') { sc.next = 2.4; sc.last = 2; } else { sc.last = 2.4; sc.total = 2; }
  }
  // a care topic asked as a question goes to the guide when nothing else is asked
  if (q && !data && !Object.keys(sc).some(x => sc[x] > 0)) sc.guide = 1.5;
  const bare = !!sc._bare; delete sc._bare;
  for (const x in sc) if (!(sc[x] > 0)) delete sc[x];
  return { sc, bare, topic: topic ? topic.k : null };
}

const NLU_NAMES = { chat_hi: 'chat', chat_thanks: 'chat', chat_tired: 'chat', chat_bye: 'chat', chat_ok: 'chat' };
// ctx: the previous turn ({ intent, ent, t }) for follow-ups; vocab: words this family taught the assistant (word -> kind).
const data0 = ent => !!ent.kind && ent.kind !== 'note';
// "medicação da semana passada", "fraldas nos últimos 7 dias", "próxima dose do paracetamol", "média de sono": only the kind
// and a stretch of days (or "next", "average"). Nothing that happened lasts a week, so it asks; it never is a record.
const NLU_GLUE = /\b(de|da|do|das|dos|d|a|o|as|os|em|na|no|nas|nos|e|the|of|for|in|on|and|la|el|las|los|del|en|y|du|des|le|les|l|et|au|por|per|par|dia|day|jour|total|resumo|resumen|summary|resume|bilan|lista|list|liste|numero|number|nombre|registos?|registros?|entries|notes)\b/g;
function nluNoun(n, ent, raw, lang) {
  if (!ent.kind || ent.qty.length || ent.at) return false;
  const long = ent.periods.some(p => ['7d', '30d', 'lastD', 'week', 'lastweek', 'month', 'lastmonth', 'mon', 'span', 'year', 'lastyear', 'since'].includes(p.p)), ask = /\b(proxim[oa]s?|next|siguientes?|prochaine?s?|ultim[oa]s?|last|derniere?s?|medias?(?= de\b| diari| por\b| hoje\b| hoy\b|$)|average|promedio|moyenne)\b/g;
  if (/\b(?:y|e) medi[ao]\b/.test(n)) return false; // "durmió hora y media": a half, not an average
  if (!long && !ask.test(n)) return false;
  let r = n; for (const [a, b] of [...ent.spans].sort((x, y) => y[0] - x[0])) r = r.slice(0, a) + ' ' + r.slice(b);
  for (const [, re, ls] of NLU_KINDS) if (!ls || ls.includes(lang)) r = r.replace(new RegExp(re.source, 'g'), ' ');
  r = r.replace(new RegExp(NLU_NAPPY.source, 'g'), ' ').replace(ask, ' ');
  if (ent.med) { const T = new Set(ent.med.toks.flat().flatMap(t => t.split('_'))); r = r.split(' ').filter(w => !T.has(w) && !ent.med.toks.some(t => t.join('') === w) && !nluMedWords(w).some(x => T.has(x))).join(' '); }
  return !r.replace(NLU_GLUE, ' ').trim();
}
function nluParse(text, ctx, opt) {
  opt = opt || {};
  const raw = String(text == null ? '' : text), t0 = opt.now || Date.now();
  // (a name with a hyphen goes as one word: its pieces are never put together with the words around it)
  const medAsk = nluMedAsk(raw, opt.meds), one = medAsk && /-/.test(medAsk.q) ? medAsk.q.split(', ').reduce((s, q) => s.replace(q, q.replace(/-/g, '')), raw) : raw;
  const { n, lang } = nluNorm(one, opt.lang || (typeof LANG === 'string' ? LANG : 'pt'));
  let q = /\?\s*$/.test(raw) || NLU_Q.test(n) || NLU_REQ.test(n);
  const ent = nluEntities(n, lang, opt.vocab, medAsk);
  if (!q) q = nluNoun(n, ent, raw, lang);
  let { sc, bare, topic } = nluScore(n, ent, lang, q);
  ent.topic = topic;
  // the signs of danger, however they were said, and the others of the list when the sentence asks for help
  { const h = hurtFind(raw); if (h && h.grave) { sc.alarm = Math.max(sc.alarm || 0, 12); ent.hurt = true; } else if (signAsk(raw)) sc.alarm = Math.max(sc.alarm || 0, 12);
    // "cocó com muito sangue", "tem muita febre": what the same words without "muito" are
    const pl = !(sc.alarm >= 6) && hurtForms(hurtNotBody(n))[1], ask = sc.last || sc.total || sc.trend || sc.compare; if (pl && pl[1]) for (const re of [...NLU_CUES.alarm, ...ask || NLU_SIGN_OF.test(n) || /^(?:o |a |el |la |le |the |my |mi |mon |ma )?(?:meu |minha )?(?:pai|mae|avo|papa|mama|padre|madre|abuel[oa]|dad|mum|mom|grandma|grandpa|pere|mere|papy|mamie) (?:esta|ta|is|est)\b/.test(n) ? [] : NLU_CUES.fever.slice(0, 1)]) if (re[0].test(pl[0])) sc.alarm = Math.max(sc.alarm || 0, 12); }
  let chat = null;
  for (const c of ['chat_tired', 'chat_thanks', 'chat_bye', 'chat_hi', 'chat_ok']) if (sc[c]) { chat = chat || c.slice(5); sc.chat = Math.max(sc.chat || 0, sc[c]); delete sc[c]; }
  if (chat) ent.chat = chat;
  // follow-ups take what the previous question left open
  const fresh = ctx && ctx.intent && (!ctx.t || t0 - ctx.t < 15 * 60e3);
  const short = n.split(' ').length <= (NLU_FOLLOW.test(n) && !ent.kind ? 9 : 6);
  let follow = false;
  if (fresh && NLU_WHY.test(n)) { return { intent: 'why', conf: 0.9, alts: [], ent: { ...ctx.ent, kinds: ctx.ent.kinds || [] }, lang, n, follow: true, q: true }; }
  const strong = bare ? [] : Object.keys(sc).filter(x => sc[x] >= 3 && x !== 'guide');
  if (fresh && short && (NLU_FOLLOW.test(n) || !strong.length) && (ent.kind || ent.periods.length || ent.cmp.length || ent.side || ent.color) && !['help', 'log', 'chat', 'alarm'].includes(strong[0])) {
    follow = true;
    const prev = ctx.ent || {};
    const nent = { ...prev, ...Object.fromEntries(Object.entries(ent).filter(([k, v]) => v != null && !(Array.isArray(v) && !v.length))) };
    if (!ent.kind) { nent.kind = prev.kind || null; nent.kinds = prev.kinds || []; }
    if (!ent.med) nent.med = !ent.kind && nent.kind === 'med' ? prev.med || null : null; // the medicine asked before goes on only while the talk is about it
    if (!ent.periods.length) nent.periods = prev.periods || [];
    if (!ent.cmp.length) nent.cmp = []; // "e ontem?" after "está a dormir mais?" drops the comparison words
    let intent = ctx.intent;
    if (bare) sc = {};
    if (ent.cmp.includes('avg') || sc.trend) intent = 'trend';
    else if (sc.compare || ent.periods.length >= 2) intent = 'compare';
    else if (sc.next) intent = 'next';
    else if (sc.last) intent = 'last';
    else if (sc.total) intent = 'total';
    else if (sc.normal) intent = 'normal';
    if (['chat', 'why', 'unknown', 'clarify'].includes(intent)) intent = ent.periods.length ? 'total' : 'last';
    // "e ontem?" after "quando mamou?" asks how many yesterday
    if (intent === 'last' && ent.periods.length && !ent.kind) intent = 'total';
    if (['guide', 'help'].includes(intent) && ent.kind && nent.kind !== prev.kind) intent = 'last';
    return { intent, conf: 0.85, alts: [], ent: nent, lang, n, follow, q: true };
  }
  const ranked = Object.entries(sc).sort((a, b) => b[1] - a[1]);
  // "e ontem?" with nothing before it: there is nothing to follow
  if (!ranked.length || NLU_FOLLOW.test(n) && !ent.kind && !strong.length) return { intent: 'unknown', conf: 0, alts: [], ent, lang, n, q };
  let [top, s1] = ranked[0]; const s2 = ranked[1] ? ranked[1][1] : 0;
  // safety first: an alarm is never second to anything
  if (sc.alarm >= 6 && !opt._idiom && typeof snIdiom === 'function') { const x = snIdiom(raw); if (x !== raw) return nluParse(x, ctx, { ...opt, _idiom: 1 }); } /* ("morri de riso": only a way of speaking; looked for only when something sounded like danger) */
  if (sc.alarm >= 6) { top = 'alarm'; s1 = sc.alarm; }
  const margin = s1 - (top === ranked[0][0] ? s2 : ranked[0][1]);
  let conf = Math.min(1, s1 / 5) * (margin >= 2 ? 1 : 0.55 + 0.225 * Math.max(0, margin));
  if (top === 'alarm') conf = Math.max(conf, 0.9);
  // two readings close together: ask instead of choosing. Safety, chat, logging and help are never put in doubt this way.
  const second = ranked.find(r => r[0] !== top && !r[0].startsWith('chat'));
  const close = second && second[1] >= 3 && s1 - second[1] < 1 && !['alarm', 'log', 'help'].includes(top) && !['alarm'].includes(second[0]) && !(top === 'compare' && second[0] === 'trend') && !(top === 'growth' && ['last', 'total', 'trend'].includes(second[0]));
  // the second option is the next likeliest reading; with a record kind and nothing better, "the last one" or "how many"
  let alt2 = second ? second[0] : null;
  if (!alt2 && data0(ent)) alt2 = top === 'last' ? 'total' : 'last';
  let alts = (conf < 0.5 || close) && alt2 ? [NLU_NAMES[top] || top, NLU_NAMES[alt2] || alt2] : [];
  // weak cues: even with one reading only, ask instead of answering with confidence
  if (!alts.length && s1 < 3.5 && !['alarm', 'log', 'help', 'chat'].includes(top) && !top.startsWith('chat')) {
    const other = alt2 || (data0(ent) ? (top === 'last' ? 'total' : 'last') : top === 'guide' ? 'help' : 'guide');
    if (other !== top) alts = [NLU_NAMES[top] || top, NLU_NAMES[other] || other];
  }
  // too weak to act on: offer the two likeliest readings when there is something to go on
  if (conf < 0.25 && !alts.length) { top = 'unknown'; if (data0(ent)) alts = ent.periods.length ? ['total', 'last'] : ['last', 'total']; else if (ent.periods.length) alts = ['summary', 'total']; else if (q && n.split(' ').length >= 3) alts = ['guide', 'help']; }
  // a period said but not understood: ask between the two likeliest instead of assuming today
  let palts = null;
  if (['total', 'compare', 'summary', 'trend', 'medgiven'].includes(top) && !alts.length) palts = nluPeriodDoubt(n, ent);
  if (top === 'alarm' && ent.kinds.includes('temp')) ent.kind = 'temp';
  if (top === 'alarm' && (ent.hurt || NLU_SEVERE.test(hurtNotBody(n)) || toxSaid(n))) ent.severe = true;
  return { intent: NLU_NAMES[top] || top, conf: Math.round(conf * 100) / 100, alts, palts: palts && palts.length > 1 ? palts : null, ent, lang, n, q, scores: sc };
}

// ---------- periods said but not understood ----------
// Words that point at a time of day or a stretch of days. When one of them is left over after the periods were
// read, the period was not understood with certainty: the answer asks between the two likeliest readings.
const NLU_PHINT = [
  ['night', /\b(noite|noites|night|nights|noche|noches|nuit|nuits|overnight|deitar|bedtime|before bed|antes de dormir|antes de deitar|antes de acostar|avant le coucher|avant de dormir|noturn\w*|nocturn\w*)\b/],
  ['dawn', /\b(madrugada|madrugadas|early hours|dawn|amanecer|aube)\b/],
  ['morning', /\b(manha|manhas|morning|mornings|matin|matinee)\b/],
  ['afternoon', /\b(tarde|tardes|afternoon|apres midi|almoco|almuerzo|lunch|dejeuner)\b/],
  ['lastweek', /\b(?:semana|week|semaine)\b.{0,20}\b(?:passad\w*|last|pasad\w*|dernier\w*|anterior|previous|precedente)\b|\b(?:last|previous|passada|pasada|derniere) (?:week|semana|semaine)\b/],
  ['7d', /\b(fim de semana|fds|weekend|week end|fin de semana|finde)\b/],
  ['week', /\b(semana|semanas|week|weeks|semaine|semaines)\b/],
  ['month', /\b(mes|meses|month|months|mois)\b/],
  ['lastD', /\b(dias|days|jours)\b/],
  ['since', /\b(segunda|terca|quarta|quinta|sexta|sabado|domingo|monday|tuesday|wednesday|thursday|friday|saturday|sunday|lunes|martes|miercoles|jueves|viernes|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/],
  ['today', /\b(durante o dia|de dia|during the day|daytime|durante el dia|de dia|pendant la journee|la journee|journee)\b/]
];
function nluPeriodDoubt(n, ent) {
  let r = n; for (const [a, b] of [...(ent.spans || [])].sort((x, y) => y[0] - x[0])) r = r.slice(0, a) + ' '.repeat(b - a) + r.slice(b);
  if (/\b(boa noite|good night|buenas noches|bonne nuit|bom dia|good morning|buenos dias|boa tarde|buenas tardes)\b/.test(r)) return null;
  const seen = (ent.periods || []).map(p => p.p), hints = [];
  for (const [code, re] of NLU_PHINT) if (re.test(r)) {
    if (seen.includes(code) || code === 'night' && seen.includes('dawn') || code === 'week' && seen.some(x => ['lastweek', '7d', 'lastD'].includes(x)) || code === 'week' && hints.includes('lastweek')) continue;
    if (code === 'lastD' && seen.some(x => ['lastD', '7d', '30d', 'week', 'lastweek', 'agoD', 'date', 'span'].includes(x))) continue;
    hints.push(code);
  }
  if (!hints.length) return null;
  // two words pointing at time: those two; one: what was understood (or today) against it
  return (hints.length >= 2 ? hints.slice(0, 2) : [seen[0] || 'today', hints[0]]).filter((x, i, a) => a.indexOf(x) === i);
}

// ---------- periods to time ranges ----------
// Returns [from, to] in ms for a period entity, given "now". The night is 19:00 to 07:00: before midday it is the one that just ended.
function nluRange(p, now) {
  const d = new Date(now); d.setHours(0, 0, 0, 0); const today = d.getTime();
  const day = (o, h = 0) => { const x = new Date(today); x.setDate(x.getDate() + o); x.setHours(h, 0, 0, 0); return x.getTime(); };
  const H = 3600e3;
  switch (p && p.p) {
    case 'today': return [today, now];
    case 'yday': return [day(-1), today];
    case 'd2': return [day(-2), day(-1)];
    case 'night': { const h = new Date(now).getHours(); return h < 12 ? [day(-1, 19), Math.min(day(0, 7), now)] : h >= 19 && !p.last ? [day(0, 19), now] : [day(-1, 19), day(0, 7)]; }
    case 'morning': return [day(0, 6), Math.min(day(0, 12), now)];
    case 'afternoon': return [day(0, 12), Math.min(day(0, 19), now)];
    case 'dawn': { const h = new Date(now).getHours(); return h < 6 ? [today, now] : [today, day(0, 6)]; }
    case 'lastH': return [now - p.n * H, now];
    // "últimos N dias": N calendar days, today included, as on the screens
    case 'lastD': return [day(1 - Math.max(1, Math.round(p.n))), now];
    case '7d': return [day(-6), now];
    case '30d': return [day(-29), now];
    case 'agoD': return [day(-p.n), day(1 - p.n)];
    case 'wd': { let back = (new Date(now).getDay() - p.wd + 7) % 7; if (!back) back = 7; return [day(-back), day(1 - back)]; }
    // without a year: the most recent one that has begun
    case 'mon': { const n0 = new Date(now), y = p.y || (p.mo <= n0.getMonth() ? n0.getFullYear() : n0.getFullYear() - 1); return [new Date(y, p.mo, 1).getTime(), p.since ? now : Math.min(now, new Date(y, p.mo + 1, 1).getTime())]; }
    case 'date': { const n0 = new Date(now); let a = new Date(p.y || n0.getFullYear(), p.mo == null ? n0.getMonth() : p.mo, p.d); if (!p.y && a.getTime() > now) a = p.mo == null ? new Date(n0.getFullYear(), n0.getMonth() - 1, p.d) : new Date(n0.getFullYear() - 1, p.mo, p.d); return [a.getTime(), p.since ? now : Math.min(now, new Date(a.getFullYear(), a.getMonth(), a.getDate() + 1).getTime())]; }
    case 'span': { const n0 = new Date(now), at = (y, m, d) => new Date(y, m, d).getTime(); let y2 = p.y || n0.getFullYear(); if (!p.y && at(y2, p.mo2, 1) > now) y2--; let y1 = p.mo > p.mo2 ? y2 - 1 : y2; return [at(y1, p.mo, p.d), Math.min(now, at(y2, p.mo2, p.d2 + 1))]; }
    case 'year': return [new Date(new Date(now).getFullYear(), 0, 1).getTime(), now];
    case 'lastyear': { const y = new Date(now).getFullYear(); return [new Date(y - 1, 0, 1).getTime(), new Date(y, 0, 1).getTime()]; }
    case 'week': { const wd = (new Date(now).getDay() + 6) % 7; return [day(-wd), now]; }
    case 'lastweek': { const wd = (new Date(now).getDay() + 6) % 7; return [day(-wd - 7), day(-wd)]; }
    case 'month': { const x = new Date(today); x.setDate(1); return [x.getTime(), now]; }
    case 'lastmonth': { const a = new Date(today); a.setDate(1); const b = new Date(a); b.setMonth(b.getMonth() - 1); return [b.getTime(), a.getTime()]; }
    case 'since': { const cur = new Date(now).getDay(); let back = (cur - p.wd + 7) % 7; if (!back) back = 7; return [day(-back), now]; }
    case 'birth': return [0, now];
    default: return [today, now];
  }
}

// ---------- repairing words: dictation splits and typos ----------
// The vocabulary is read from the rules themselves (every word the patterns above know), plus the common
// words of each language, so that ordinary words are never "corrected" into baby words.
const NLU_COMMON = {
  pt: 'lista listar mostra mostrar mostre a o as os um uma uns umas de do da dos das em no na nos nas por pelo pela para com sem e ou que se eu tu ele ela nos vos eles elas me te lhe lhes meu minha meus minhas teu tua seu sua nosso nossa este esta isto esse essa isso aquele aquela aquilo ja nao sim mais menos muito muita pouco tem ter teve tinha ser foi era sao esta estou estava estao fica ficou vai vou foi fez faz fazer dar deu dei disse diz pode posso devo deve quero queria sei acho anda agora hoje ontem amanha depois antes ainda sempre nunca tambem so assim bem mal entao porque quando quanto como onde qual quais quem tudo nada todo toda todos todas outro outra mesmo mesma dia dias noite noites hora horas vez vezes semana mes ano filho filha neto neta netos netas avo avos mae pai mamae papai marido mulher nora genro sogra bebe nenem crianca menino menina casa cama colo agua coisa coisas certo errado bom boa grande pequeno tempo minuto minutos manha tarde gente voce voces aqui ali la acordado acordada direito melhor pior normal entre sobre ate desde durante contra cada algum alguma nenhum nenhuma muitos muitas poucos poucas tenho tens temos tinham estive esteve estamos estive dormir comer beber mamar fazer dizer saber querer poder dever ficar passar levar trazer deixar chamar chorar acordar deitar sentar andar falar olhar ver vi viu ouvir tomar tirar meter usar mudar trocar pesar medir crescer nascer nasceu nascido nascida comeu bebeu dormiu ficou parece parecia acontece aconteceu preciso precisa favor obrigado obrigada ajuda ajudar dizer meia meio quarto horas minutos segundos primeiro primeira segunda terceiro ultimo ultima proximo proxima novo nova velho velha forte fraco quente frio rapido devagar cedo tarde muitas vezes porque nada outra vez ainda nao registo registos registro registros registar registrar apagar'.split(' '),
  en: 'a an the list show tell see know want like of in on at to for with and or but is are was were be been am do does did have has had not no yes my your his her our their he she it we they you i me him us them this that these those there here what when where which who why how many much more less very so too also just only still again now today yesterday tomorrow day days night nights hour hours time times week month year mum mom dad wife husband daughter son grandson granddaughter grandma grandpa baby babies kid child home bed thing things good bad big small little ok okay right wrong after before since ago about from up down out over get got give gave go went come came make made take took know think want need can could should would will just been being every each any some all other same then than between about above below during against each every some any none many few lots have having has had been being sleep eat drink feed make say know want need keep stay pass bring leave call cry wake lie sit walk talk look see saw seen hear take put use change weigh measure grow born ate drank slept stayed seems seemed happen happened please thanks help half quarter past minutes seconds first second third last next new old strong weak hot cold fast slow early late really actually maybe probably anyway still again though although because while entry entries record records delete both either neither another together'.split(' '),
  es: 'a el la saliendo salir bajando subiendo lista listar muestra muestrame ensena ensename dime dame quiero quisiera saber los las un una unos unas de del al en con sin por para y o que se yo tu el ella nosotros ellos ellas me te le les lo mi mis tu tus su sus nuestro este esta esto ese esa eso aquel ya no si mas menos muy mucho mucha poco tiene tener tuvo tenia ser fue era son esta estoy estaba estan va voy hizo hace hacer dar dio di dijo puede puedo debo debe quiero queria se creo ahora hoy ayer manana despues antes todavia siempre nunca tambien solo asi bien mal entonces porque cuando cuanto como donde cual quien todo nada otro otra mismo misma dia dias noche noches hora horas vez veces semana mes ano hijo hija nieto nieta abuela abuelo madre padre mama papa marido mujer nuera yerno bebe nino nina casa cama agua cosa cosas bueno buena grande pequeno tiempo minuto minutos tarde gente usted ustedes aqui alli normal entre sobre hasta desde durante contra cada algun alguna ningun ninguna muchos muchas pocos pocas tengo tienes tenemos estuve estuvo estamos dormir comer beber mamar hacer decir saber querer poder deber quedar pasar llevar traer dejar llamar llorar despertar acostar sentar andar hablar mirar ver vi vio oir tomar sacar meter usar cambiar pesar medir crecer nacer nacio nacido nacida comio bebio durmio quedo parece parecia pasa paso necesito necesita favor gracias ayuda ayudar media medio cuarto horas minutos segundos primero primera segundo tercero ultimo ultima proximo proxima nuevo nueva viejo vieja fuerte debil caliente frio rapido despacio temprano tarde lleva llevo duerma duerme coma come registro registros borrar'.split(' '),
  fr: 'a au aux blesser liste lister affiche afficher montre montrer dis donne voudrais voir savoir le la les un une des de du en dans avec sans par pour et ou que qui se je tu il elle nous vous ils elles me te lui leur mon ma mes ton ta tes son sa ses notre ce cette cet ces ca cela deja ne pas oui non plus moins tres beaucoup peu a ai as avons avez ont avait etre est suis es sommes sont etait va vais fait faire donne donner dit peut peux dois doit veux voulais sais crois maintenant aujourd hui hier demain apres avant encore toujours jamais aussi seulement ainsi bien mal alors parce quand combien comment ou quel quelle quels quelles qui tout rien autre meme jour jours nuit nuits heure heures fois semaine mois an fils fille petit petite enfant bebe maman papa mari femme mamie papi grand mere pere maison lit eau chose choses bon bonne grand temps minute minutes matin soir gens ici la normal entre sur sous jusqu depuis pendant contre chaque quelque aucun aucune beaucoup ai avez avons eu ete etre dormir manger boire teter faire dire savoir vouloir pouvoir devoir rester passer porter amener laisser appeler pleurer reveiller coucher asseoir marcher parler regarder voir vu entendre prendre mettre utiliser changer peser mesurer grandir naitre ne nee mange bu dormi reste semble semblait arrive arrivee besoin plait merci aide aider demi demie quart heures minutes secondes premier premiere deuxieme troisieme dernier derniere prochain prochaine nouveau nouvelle vieux vieille fort faible chaud froid vite lentement tot tard vraiment peut etre encore supprimer enregistrement installer application telephone'.split(' ')
};
let NLU_VOC = null;
function nluVocab() {
  if (NLU_VOC) return NLU_VOC;
  const words = new Set(), stems = [], domain = new Set();
  const read = (re, dom) => {
    const src = (re.source || String(re)).replace(/\\w\*/g, '§').replace(/\\[a-zA-Z]/g, ' ');
    for (const m of src.matchAll(/[a-z]{2,}(§|\[|\?)?/g)) {
      const tail = m[1], w = tail ? m[0].slice(0, -1) : m[0];
      if (tail === '§' || tail === '[') { if (w.length >= 4) stems.push(w); continue; }
      words.add(w); if (dom && w.length >= 4) domain.add(w);
      if (tail === '?') { words.add(w.slice(0, -1)); if (dom && w.length >= 5) domain.add(w.slice(0, -1)); }
    }
  };
  for (const set of [NLU_KINDS, NLU_PERIODS, NLU_CMP, NLU_COLORS, NLU_TEXT, NLU_MILK, NLU_SIDE, NLU_HELP]) for (const d of set) read(d[1], true);
  for (const k in NLU_CUES) for (const [re] of NLU_CUES[k]) read(re, true);
  for (const re of [NLU_Q, NLU_FOLLOW, NLU_WHY, NLU_DAILY, NLU_ART, NLU_UNIT_NEXT]) read(re, false);
  for (const l in NLU_LANG_HINTS) read(NLU_LANG_HINTS[l], false);
  for (const l in NLU_NUM) for (const w in NLU_NUM[l].w) { words.add(w); if (w.length >= 4) domain.add(w); }
  // (and the written forms themselves: "gramos" is grams, never "grados")
  for (const l in NLU_SHORT) for (const k in NLU_SHORT[l]) { if (/^[a-z]{4,}$/.test(k)) words.add(k); for (const w of String(NLU_SHORT[l][k]).split(' ')) if (w) words.add(w); }
  for (const w of NLU_MED_KNOWN) words.add(w); // names of medicines are never "corrected" into something else
  for (const w in NLU_MON) words.add(w);
  for (const l in NLU_COMMON) for (const w of NLU_COMMON[l]) words.add(w);
  for (const st of stems) if (st.length >= 5) domain.add(st); // stems are targets too: "mamda" is near "mamad(a)"
  const byLen = new Map(); for (const w of domain) { const k = w.length; if (!byLen.has(k)) byLen.set(k, []); byLen.get(k).push(w); }
  return NLU_VOC = { words, stems: stems.sort((a, b) => b.length - a.length), domain, byLen, keys: new Map() };
}
const nluKnown = w => { const V = nluVocab(); return V.words.has(w) || V.stems.some(s => w.startsWith(s)); };
// A simple sound key per language: letters that sound alike become one, silent letters go.
function nluKey(w, lang) {
  let s = w;
  if (lang === 'fr') s = s.replace(/eaux?$/, 'o').replace(/aux?$/, 'o').replace(/(ai|ei)/g, 'e').replace(/au|eau/g, 'o').replace(/ou/g, 'u').replace(/gn/g, 'ni').replace(/ph/g, 'f').replace(/qu/g, 'k').replace(/c(?=[ei])/g, 's').replace(/[stdxe]+$/, '').replace(/z/g, 's');
  else if (lang === 'en') s = s.replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/qu/g, 'kw').replace(/c(?=[eiy])/g, 's').replace(/(ee|ea|ie)/g, 'i').replace(/(oo|ou)/g, 'u').replace(/z/g, 's').replace(/gh/g, '').replace(/e$/, '');
  else s = s.replace(/ch/g, 'x').replace(/lh/g, 'li').replace(/nh/g, 'ni').replace(/ll/g, 'i').replace(/qu(?=[ei])/g, 'k').replace(/c(?=[ei])/g, 's').replace(/g(?=[ei])/g, 'j').replace(/z/g, 's').replace(/ç/g, 's').replace(/y/g, 'i').replace(/(^|[^c])h/g, '$1').replace(/o$/, 'u');
  return s.replace(/v/g, 'b').replace(/[ck]/g, 'k').replace(/(.)\1+/g, '$1');
}
function nluDist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) { const c = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1) + (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? -1 : 0)); cur.push(c); if (c < best) best = c; }
    if (best > max) return max + 1; prev = cur;
  }
  return prev[b.length];
}
// The vocabulary word an unknown word most likely is: within 1 edit (4 to 6 letters) or 2 (7 or more), with the same
// first letter, or with the same sound key. Nothing when two different words are equally close.
function nluNearest(w, lang) {
  if (w.length < 4 || /\d/.test(w)) return null;
  // the same word again: the answer already found (kept with the vocabulary, so a new vocabulary starts afresh)
  const V0 = nluVocab(), mk = lang + ' ' + w; V0.near = V0.near || new Map();
  if (V0.near.has(mk)) return V0.near.get(mk);
  const r = nluNearest0(w, lang); if (V0.near.size > 5000) V0.near.clear(); V0.near.set(mk, r); return r;
}
// The same search, looking only at the words that can win: the same first letter and a close length (edit distance),
// or the same sound key. Indexes are built once per vocabulary; the order of the candidates is the original one.
function nluNearest0(w, lang) {
  const V = nluVocab(), long = w.length >= 7, max = long ? 2 : 1, key = nluKey(w, lang);
  if (!V.ord) { V.ord = new Map(); let n = 0; for (const [L, ws] of V.byLen) for (const c of ws) { V.ord.set(c, n++); const k = L + '|' + c[0]; (V.byLF = V.byLF || new Map()).has(k) ? V.byLF.get(k).push(c) : V.byLF.set(k, [c]); } }
  V.byKey = V.byKey || {};
  if (!V.byKey[lang]) { const m = V.byKey[lang] = new Map(); for (const ws of V.byLen.values()) for (const c of ws) { let k = V.keys.get(lang + c); if (k == null) { k = nluKey(c, lang); V.keys.set(lang + c, k); } if (k.length >= 4) m.has(k) ? m.get(k).push(c) : m.set(k, [c]); } }
  const byK = key.length >= 4 ? V.byKey[lang].get(key) || [] : [];
  let best = null, bd = 9, tie = false;
  for (let L = w.length - (long ? max : 0); L <= w.length + max; L++) {
    const cand = new Set(V.byLF.get(L + '|' + w[0]) || []); for (const c of byK) if (c.length === L) cand.add(c);
    for (const c of [...cand].sort((a, b) => V.ord.get(a) - V.ord.get(b))) {
      let d = c[0] === w[0] ? nluDist(w, c, max) : 9;
      if (d > max) { let k = V.keys.get(lang + c); if (k == null) { k = nluKey(c, lang); V.keys.set(lang + c, k); } d = k === key && k.length >= 4 ? max : 9; }
      if (d < bd) { bd = d; best = c; tie = false; } else if (d === bd && d <= max && c !== best) { if (c.slice(0, 5) === best.slice(0, 5)) { if (Math.abs(c.length - w.length) < Math.abs(best.length - w.length)) best = c; } else tie = true; }
    }
  }
  return best && !tie ? best : null;
}
// Joins two or three short fragments that make one vocabulary word ("fral da", "con vulsion"), then corrects unknown words.
function nluRepair(toks, lang) {
  const out = [], V = nluVocab();
  const exact = j => V.words.has(j) || V.stems.some(st => j.startsWith(st) && j.length - st.length <= 3);
  for (let i = 0; i < toks.length; i++) {
    let done = false;
    for (const k of [3, 2]) {
      const part = toks.slice(i, i + k);
      if (part.length < k || part.some(p => !p || /\d/.test(p) || p.length < 2 || p.length > 8)) continue;
      if (part.every(nluKnown)) continue; // real words: leave them
      const j = part.join(''); if (j.length < 5) continue;
      let hit = exact(j) ? j : null;
      if (!hit) { const c = nluNearest(j, lang); if (c && V.domain.has(c) && c.length >= j.length - 1) hit = c; }
      if (hit) { out.push(hit); i += k - 1; done = true; break; }
    }
    if (done) continue;
    const t = toks[i];
    if (!t || nluKnown(t) || t.length < 4 || /\d/.test(t)) { out.push(t); continue; }
    out.push(typeof vfReal === 'function' && vfReal(t, lang) ? t : nluNearest(t, lang) || t);
  }
  return out.filter(t => t !== '');
}

if (typeof module === 'object' && module.exports) module.exports = { nluParse, nluNorm, nluRange, nluEntities, nluRepair, nluNearest, nluKey, nluKnown, nluVocab, nluMedAsk, nluMedToks, nluMedFull, nluMedIs, nluMedAsk };
