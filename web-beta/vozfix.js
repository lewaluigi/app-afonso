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
  pt: VF_W('mamou mamar mamada mamadas mamo mama mamas maminha maminhas peito peitos esquerda esquerdo direita direito ambas ambos biberao mamadeira bebeu leite materno formula adaptado artificial xixi coco fralda fraldas fezes molhada suja castanho castanhas marrom amarelo amarela verde esverdeado preto preta vermelho branco esbranquicado liquido liquida mole pastoso duro dura grumos granulado muco dormiu dormir adormeceu acordou despertou sesta soneca temperatura febre graus vitamina paracetamol benuron brufen ibuprofeno dipirona tylenol gotas supositorio xarope remedio medicamento pesa pesou peso quilos gramas mede mediu centimetros comprimento banho brucos barriga extrai extracao tirei bomba comeu sopa papa fruta pure iogurte vomitou bolsou tossiu chorou minutos minuto hora horas meia quarto depois tambem durante ml mililitros manha tarde noite madrugada ontem agora bocado amamentei mudei troquei almocou jantou esteve ficou rabugento rabugenta agitado agitada disposto disposta sorriu riu'),
  en: VF_W('medicine medicines breast breastfed breastfeed nursed nursing fed feed left right both sides side bottle drank formula milk expressed nappy diaper wet dirty poo pooped pee peed wee yellow green greenish brown black red white pale runny watery soft seedy hard mucus slept asleep napped nap woke awake temperature fever degrees paracetamol calpol ibuprofen tylenol vitamin drops weighs weighed kilos measures centimetres long bath tummy pumped pump ate porridge puree yoghurt vomited threw coughed cried minutes minute hour hours half quarter past then also ago ml millilitres morning afternoon evening night noon midnight yesterday grumpy cranky fussy mood happy'),
  es: VF_W('medicamento medicamentos medicina mamo mamar pecho teta izquierdo izquierda derecho derecha ambos biberon bebio tomo leche materna formula artificial pis pipi caca panal mojado sucio marron amarilla amarillo verde verdosa negra roja blanca blanquecina liquida blanda pastosa grumos dura mocos durmio siesta desperto temperatura fiebre grados apiretal dalsy paracetamol ibuprofeno vitamina gotas pesa peso kilos mide centimetros bano boca abajo saque extraje sacaleches comio papilla pure yogur vomito regurgito tosio lloro minutos hora horas media cuarto despues luego tambien hace ml mililitros manana tarde noche madrugada mediodia medianoche ayer ahora durante humor buen mal inquieto inquieta gruñon grunon calmado rio'),
  fr: VF_W('medicament medicaments tete tetee sein seins gauche droit droite cotes biberon lait maternel infantile artificiel poudre pipi caca couche mouillee sale marron jaune vert verte noir rouge blanc pale liquide mou molle pateux grumeleux dur glaireux dormi endormi endormie sieste reveille reveillee temperature fievre degres doliprane advil paracetamol ibuprofene vitamine gouttes pese poids kilos mesure centimetres taille bain ventre tire mange compote puree yaourt vomi regurgite tousse pleure minutes heure heures demi demie quart ensuite puis aussi ml millilitres matin soir midi minuit hier maintenant pendant avec humeur bonne mauvaise ri rire grognon agite calme')
};
// Short everyday words: never split, and valid halves of a glued word.
const VF_FUN = {
  pt: VF_W('minha a o as os ao aos de do da dos das e em no na nos nas um uma com por para que ha foi fez deu dei se lhe ele ela mas ja mais muito pouco tem teve esta estava esteve ficou meu minha bebe nao lado uns umas'),
  en: VF_W('a an the of at on in and then for to from he she it was is had has did with about around ago his her him some also no'),
  es: VF_W('a al el la los las de del y e en con por para que se le lo un una unos hace hizo ya muy no lado sobre estaba estuvo'),
  fr: VF_W('a au aux le la les de du des et en avec pour que il elle un une est ai vers son sa ce cote etait tres depuis')
};
const VF_HES = { pt: /^(hum+|hm+|ahn|ah|eh+|ehm|uhm|pronto|ne|olha|olhe)$/, en: /^(um+|uh+|er+|erm|hmm+|hm+|ah)$/, es: /^(eh+|em+|mm+|hmm+|pues|ehm)$/, fr: /^(euh+|bah|ben|hum+|hm+|heu)$/ };
// Fillers that are words too: out only before a number or an article ("tipo 10 minutos", "like an hour").
const VF_HES2 = { pt: /^tipo$/, en: /^like$/, es: /^(este|osea)$/, fr: /^genre$/ };
const VF_ART = /^(\d|um|uma|uns|umas|o|a|os|as|an?|the|el|la|los|las|un|una|unos|le|les|une|des|du|half|meia|media|demi)/;
const VF_MAP = {
  pt: { fissi: 'fez xixi', fixi: 'fez xixi', aha: 'há', ahora: 'há hora', querdizer: 'quer dizer', chichi: 'xixi', xixis: 'xixi', cocos: 'coco', biberon: 'biberao', bibrao: 'biberao', beberao: 'biberao', mamo: 'mamou', brussos: 'brucos', bruco: 'brucos', mls: 'ml', emele: 'ml', mililitro: 'mililitros' },
  en: { pooh: 'poo', poop: 'poo', poops: 'poo', write: 'right', rite: 'right', nappie: 'nappy', napi: 'nappy', bottel: 'bottle', battle: 'bottle', nursd: 'nursed', lefts: 'left', mls: 'ml', wii: 'wee' },
  es: { kaka: 'caca', cacas: 'caca', piss: 'pis', viberon: 'biberon', ase: 'hace', iso: 'hizo', hiso: 'hizo', alas: 'a las', mls: 'ml', emele: 'ml', pi: 'pis', quierodecir: 'quiero decir' },
  fr: { kaka: 'caca', cacas: 'caca', pipis: 'pipi', sain: 'sein', saint: 'sein', goche: 'gauche', bibron: 'biberon', biberons: 'biberon', ilya: 'il y a', mls: 'ml', tetait: 'tete', teter: 'tete' }
};
// Markers of a correction in the middle of a phrase.
const VF_CORR = { pt: /^(nao|quer dizer|alias|ou melhor|digo|perdao|desculpa)$/, en: /^(no|i mean|sorry|actually|or rather)$/, es: /^(no|digo|mejor dicho|quiero decir|perdon|bueno)$/, fr: /^(non|je veux dire|enfin|pardon|plutot)$/ };
const VF_CORR2 = { pt: [['quer', 'dizer'], ['ou', 'melhor'], ['ou', 'seja']], en: [['i', 'mean'], ['or', 'rather'], ['no', 'wait'], ['wait', 'no']], es: [['mejor', 'dicho'], ['quiero', 'decir'], ['o', 'sea']], fr: [['je', 'veux', 'dire']] };
const VF_SIDE = /^(esquerd\w*|direit\w*|left|right|izquierd\w*|derech\w*|gauche|droite?)$/;
const VF_PREP = /^(as|a|pelas|at|around|about|las|la|sobre|vers|al|ao|au)$/;
// midnight and noon said as words, a time to correct like a number ("à meia-noite e pouco, aliás, à uma")
const VF_NOON = /^(meia-noite|meianoite|meio-dia|meiodia|midnight|noon|midday|medianoche|mediodia|minuit|midi)$/;
const VF_UNIT = /^(ml|mililitros|millilitres|min|minutos|minutes|horas?|hours?|heures?|graus|degrees|grados|degres|kg|quilos|kilos|cm|gotas|drops|gouttes|g|gramas)$/;
const vfLang = l => (l || 'pt').slice(0, 2) === 'pt' ? 'pt' : (l || '').slice(0, 2);

// words that are two different words with and without the accent, so said twice in a row is not a repetition ("o bebé bebe 90 ml")
const VF_TWICE = { pt: /^(bebe|e)$/, es: /^(el|esta)$/, fr: /^(a)$/, en: /^(that|had)$/ };
// the little words before a time of day ("às 3", "há uma hora"), and fillers that can come inside one
const VF_TPREP = { pt: ['as', 'a', 'ha', 'faz', 'pelas', 'pela', 'das', 'desde'], en: ['at', 'around', 'about', 'until', 'till'], es: ['a', 'las', 'hace', 'sobre', 'hasta'], fr: ['a', 'vers', 'depuis'] };
const VF_TFILL = { pt: /^(tipo|pronto|e|hum+|ahn|eh+|ne|assim|mais ou menos)$/, en: /^(like|um+|uh+|er+|erm|so)$/, es: /^(este|pues|eh+|o sea|como)$/, fr: /^(genre|euh+|bah|ben|heu)$/ };
// What the last vozFix call had to guess (a value rebuilt from a garbled one): ledger.js highlights those records.
let VF_GUESS = [];
// Words of doubt said after a value ("acho eu", "I think"): taken out, never kept in a name
const VF_HEDGE = {
  pt: "(?:eu )?acho(?: eu)?|penso eu|creio(?: eu)?|julgo(?: eu)?|se não me engano|se nao me engano|se não estou em erro|parece-me|não sei bem|nao sei bem",
  en: "i think|i guess|i believe|i suppose|if i remember(?: (?:correctly|right))?|i'm not sure|im not sure",
  es: "creo(?: yo)?|me parece|supongo|si no me equivoco|no sé bien|no se bien",
  fr: "je crois|je pense|il me semble|je suppose|si je me souviens bien|je sais plus|je ne sais plus",
};
// The family's own words (lexico.js: medicines, foods, words put right before), per language: a word heard one letter
// off is that word ("benoron" → "benuron")
const VF_FAMILY = {};
const vfNear1 = (a, b) => { if (a === b) return true; if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return d + (a.length - i) + (b.length - j) <= 1; };
// A word hidden with asterisks by the recogniser ("m****"): the domain word with that first letter, in this language.
const VF_STARS = { pt: { m: 'mamada', c: 'cocó', x: 'xixi', b: 'biberão', f: 'fralda' }, en: { p: 'poo', b: 'bottle', w: 'wee' }, es: { c: 'caca', p: 'pis', m: 'toma' }, fr: { c: 'caca', p: 'pipi', t: 'tétée' } };
// Words that say the quantity is of milk (an absurd "120.000 litros" next to them is 120 ml)
const VF_MILK = /(leite|leche|lait|milk|biber|bottle|mamadeira|f[oó]rmula|formule|formula|bebeu|bebió|bebio|tomó|tomo|drank|a bu|beb[eé]u|ml)/i;
// Everyday words of the baby's body, things and moods that no list of actions has (104, T-18): real words, never cut in
// two nor changed into the nearest action word ("rabinho" is not "banho", "arroto" is not "arroz", "bottom" is not
// "bottle", "braços" is not "bruços").
const VF_PLAIN = {
  pt: VF_W('medida medidas debaixo baixou dormido adormecido limpa limpas sequinha sequinho enxuta medico medica rabinho rabinhos rabo rabos bumbum nalga nalgas virilha virilhas cocozao xixizao dedo dedos dedinho dedinhos perna pernas perninha perninhas braco bracos bracinho bracinhos pescoco orelha orelhas orelhinha ouvido ouvidos sovaco axila testa bochecha bochechas umbigo barriguinha gengiva gengivas cabelo cabelinho unha unhas carrinho carrinhos fraldario parque parquinho espreguicadeira cadeirinha alcofa berco chupeta chucha pomada toalhita toalhitas sozinha sozinho arroto arrotos arrotinho gargalhada gargalhadas gargalhadinha suado suada suadinho suadinha febrao cansadinho cansadinha acordado acordada adormecido adormecida sossegado sossegada termometro seringa'),
  en: VF_W('scoop scoops teaspoon teaspoons tablespoon tablespoons teaspoonful teaspoonfuls sachet sachets ampoule ampoules longer bottom bottoms bum armpit forehead bouncer spoon spoons spoonful spoonfuls sleepy playmat stood stand standing cot crib pram buggy dummy pacifier sweaty thermometer syringe tired unsettled gums cheeks'),
  es: VF_W('cazo cazos cacito cacitos medida medidas acabo acabe termino termine paro pare comenzo empezo solto dormido bajo medico culito culete nalgas dedo dedito deditos parque despierto despierta sobaco axila oido oreja orejas frente mejilla mejillas encias cuello brazo brazos pierna piernas carrito cuna chupete pomada toallitas eructo eructos sudado sudada termometro jeringa'),
  fr: VF_W('dosette dosettes mesure mesures tombee seche medecin cote cotes fesses derriere aisselle oreille oreilles front joue joues gencives cuisse cuisses bras jambe jambes promenade promenades tapis histoire histoires eveille eveillee poussette berceau tetine sucette pommade lingettes rot rots transpire transpiree thermometre seringue')
};
// The small amounts of a medicine, said or written with a fraction, are put in figures before anything else is read:
// "um vírgula vinte e cinco ml", "dois ml e meio", "2 e meio ml", "1 1/2 ml", ",5 ml", "one point two five ml". Read by
// halves, each of these gave another dose. Only next to a unit, and never the hour that comes before ("às 2 e meia gotas").
const VF_DU = '(?:mls?|mililitros?|millilit(?:re|er)s?|gotas?|gotinhas?|drops?|gouttes?|supositórios?|supositorios?|suppositor(?:y|ies)|suppositoires?|comprimidos?|tablets?|pills?|comprimés?|comprimes?|saquetas?|sobres?|sachets?|colher(?:es)?|cucharad(?:it)?as?|spoons?|(?:tea|table)spoons?|cuill[eè]res?)(?![\\p{L}\\d])';
// Milligrams said with a decimal in words ("um vírgula vinte e cinco mg"), written from the point (".625 mg") or with a space in
// the thousands ("1 500 mg"): one number, before anything reads only its last part
function vfMg(s, L) {
  const N = typeof NLU_NUM === 'object' ? (NLU_NUM[L] || NLU_NUM.pt).w : {}, sep = L === 'en' ? '.' : ',', TH = L === 'en' ? ',' : '.', U = '(?=\\s*(?:mg|miligramas?|milligram(?:me)?s?|miligramos?|mcg|microgramas?|micrograms?|ui|iu|unidades|units)(?![\\p{L}]))';
  const v = w => { if (/^\d+$/.test(w)) return w; const f = VF_FLAT(w.toLowerCase()); return /^(zero|cero|oh)$/.test(f) ? '0' : typeof N[f] === 'number' && N[f] === Math.floor(N[f]) && N[f] < 100 ? String(N[f]) : null; };
  // the words of a number to its digits: "vinte e cinco" 25, "zero cinco" 05, "two five" 25
  const num = t => { let o = '', ten = false; for (const w of t.toLowerCase().split(/[\s-]+/).filter(Boolean)) { if (/^(e|y|et|and)$/.test(w)) { if (!ten) return null; continue; } const x = v(w); if (x == null) return null; if (ten && x.length === 1 && x !== '0') o = o.slice(0, -1) + x; else o += x; ten = /^[2-9]0$/.test(x) && !/^\d/.test(w); } return o || null; };
  // a whole number said in words, "sessenta e dois" 62, "trezentos e doze" 312, "mil e duzentos" 1200; null when it is not one number
  const AND = /^(?:e|y|et|and)$/, BIG = { zero: 0, cero: 0, oh: 0, mil: 1000, mille: 1000, thousand: 1000, cem: 100, cento: 100, cien: 100, ciento: 100, cent: 100, cents: 100, hundred: 100 }, numOf = t => { const f = VF_FLAT(t.toLowerCase()); return /^\d+$/.test(f) ? +f : f in BIG ? BIG[f] : typeof N[f] === 'number' && N[f] === Math.floor(N[f]) ? N[f] : null; };
  // (last: how big the piece before is, 5 at the start, 4 thousand, 3 hundreds, 2 tens, 1.5 the French "dix", 1 done)
  const val = W => {
    let tot = 0, cur = 0, last = 5, and = true;
    for (const t of W) {
      if (AND.test(VF_FLAT(t.toLowerCase()))) { if (and) return null; and = true; continue; }
      const x = numOf(t); if (x == null) return null; and = false;
      if (x === 1000) { if (last === 4 || tot) return null; tot = (cur || 1) * 1000; cur = 0; last = 4; }
      else if (x === 0) { if (W.length > 1) return null; last = 1; }
      else if (x === 100 && last === 1 && cur < 10 && (L === 'en' || L === 'fr')) { cur *= 100; last = 3; }
      else if (x >= 100) { if (last <= 3) return null; cur += x; last = x % 100 ? 1 : 3; }
      else if (x === 20 && L === 'fr' && last === 1 && cur % 100 === 4) { cur += 76; last = 2; }
      else if (x >= 20) { if (last <= 2) return null; cur += x; last = x % 10 ? 1 : 2; }
      else if (x >= 10) { if (!(last > 2 || L === 'fr' && last === 2 && (cur % 100 === 60 || cur % 100 === 80))) return null; cur += x; last = x === 10 && L === 'fr' ? 1.5 : 1; }
      else { if (last <= 1 || last === 1.5 && x < 7) return null; cur += x; last = 1; }
    }
    return and ? null : tot + cur;
  };
  // the number that ends a list of words, and what comes before it; null when more numbers are before it and it is not clear
  const tail = t => { const P = t.split(/([\s-]+)/).filter(x => x !== ''); let i = P.length; while (i > 0 && (/^[\s-]+$/.test(P[i - 1]) || numOf(P[i - 1]) != null || AND.test(VF_FLAT(P[i - 1].toLowerCase())))) i--; while (i < P.length && (/^[\s-]+$/.test(P[i]) || AND.test(VF_FLAT(P[i].toLowerCase())))) i++; const W = P.slice(i).filter(x => !/^[\s-]+$/.test(x)); return { before: P.slice(0, i).join(''), W, v: W.length ? val(W) : null }; };
  const w = '[\\p{L}\\d]+', C = '(?:v[ií]rgula|ponto|coma|punto|virgule|point|comma)';
  s = s.replace(new RegExp(`(?<![\\p{L}\\d.,])((?:${w}[\\s-]+){0,9})${C}\\s+((?:${w}[\\s-]+){0,4}?${w})${U}`, 'giu'), (m, a, b) => { const d = num(b), T = tail(a.trim() ? a.trim() : ''); if (d == null) return m; if (!T.W.length) return `${a}0${sep}${d}`; if (T.v == null) { VF_ASK = true; return m; } return `${T.before}${T.v}${sep}${d}`; });
  // "sessenta e dois e meio mg", and "mil e duzentos miligramas": the whole number, never only its end
  { const HF = { pt: 'e\\s+mei[oa]', en: 'and\\s+a\\s+half', es: 'y\\s+medi[oa]', fr: 'et\\s+demie?' }[L] || 'e\\s+mei[oa]';
    s = s.replace(new RegExp(`(?<![\\p{L}\\d.,])((?:${w}[\\s-]+){1,9})${HF}${U}`, 'giu'), (m, a) => { const T = tail(a.trim()); return T.v == null ? m : `${T.before}${T.v}${sep}5`; });
    s = s.replace(new RegExp(`(?<![\\p{L}\\d.,])((?:${w}[\\s-]+){0,8}${w})${U}`, 'giu'), (m, a) => { const T = tail(a); return T.v == null || T.W.length < 2 && numOf(T.W[0]) !== 1000 || T.W.every(x => /^\d+$/.test(x)) || !T.W.some(x => numOf(x) === 1000) ? m : (VF_ASK = true, T.before + T.v); }); /* a thousand mg is asked */ }
  s = s.replace(new RegExp(`(?<![\\d.,])[.,](\\d+)${U}`, 'giu'), (m, d) => `0${sep}${d}`);
  return s.replace(new RegExp(`(?<![\\d.,:h]|(?<![\\p{L}])(?:[àa]s?|at|las?|pelas|vers)\\s)([1-4])[ \\u00a0\\u202f](\\d{3})${U}`, 'giu'), (m, a, b) => a + TH + b);
}
// "brufen e ben-u-ron às 16h, 5 ml e 3 ml": the first dose is of the first name. "era para dar 5 ml de brufen mas só tomou 3 ml":
// what counts is what was taken. Both are written the plain way, and the dose is asked before it is kept
function vfTwo(s, L) {
  if (typeof scMeds !== 'function') return s; const D = '(\\d+(?:[.,]\\d+)?)', U = '(ml|mg|gotas?|drops?|gouttes?)', A = '(?:e|y|et|and)', m1 = t => scMeds(VF_FLAT(t.toLowerCase())).length > 0 || lgL().med.test(lgNorm(t)), v = t => parseFloat(t.replace(',', '.'));
  const w = s.replace(new RegExp(`(?<![\\p{L}\\d])(?=(\\p{L}[\\p{L}-]*(?:\\s+(?!${A}\\s)\\p{L}\\d{0,2}(?![\\p{L}\\d-]))?))\\1\\s+${A}\\s+(\\p{L}[\\p{L}-]*(?:\\s+\\p{L}\\d{0,2}(?![\\p{L}\\d-])(?!\\s*\\d{1,2}(?:[:h]|\\s*[,;]))(?<![\\s][àa]))?)((?:\\s+(?:[àa]s?|at|a\\s+las?)\\s*\\d{1,2}(?:(?:\\s?h|:)\\d{0,2}(?![\\p{L}]))?(?:\\s*[ap]m)?)?)\\s*[,:]?\\s+${D}\\s*${U}?\\s+${A}\\s+${D}\\s*${U}(?![\\p{L}])(?:\\s+(?:respe[c]?tivamente|respectively|respectivement))?`, 'giu'),
    (m, a, b, h, x, ux, y, uy) => { if (!m1(a) || !m1(b)) return m; VF_ASK = true; return `${a} ${x} ${ux || uy}${h} ${{ pt: 'e', en: 'and', es: 'y', fr: 'et' }[L] || 'e'} ${b} ${y} ${uy}${h}`; });
  const G = { pt: ['(?:(?:era|eram|devia|tinha)\\s+(?:para|de|que|pra)?\\s*(?:lhe\\s+)?(?:dar|tomar)|preparei|medi)', '(?:de|do|da)', '(?:mas|e|s[oó] que|por[eé]m)', '(?:(?:ele|ela|o\\s+beb[eé]|a\\s+beb[eé])\\s+)?(?:(?:s[oó]|apenas)\\s+(?:lhe\\s+)?(?:tomou|bebeu|engoliu|dei|aceitou|quis)|(?:dei|tomou|bebeu)(?:-lhe)?\\s+(?:s[oó]|apenas))', 'dei'], en: ["(?:(?:i\\s+)?(?:was|were)\\s+(?:meant|supposed|going)|(?:i\\s+)?(?:had|wanted))\\s+to\\s+(?:give|take|have)", 'of', '(?:but|and)', '(?:(?:he|she)\\s+)?only\\s+(?:took|had|drank|swallowed|gave)', 'gave'],
    es: ['(?:era|eran|hab[ií]a|ten[ií]a)\\s+(?:para|que)\\s+(?:dar(?:le)?|tomar)', '(?:de|del)', '(?:pero|y)', '(?:s[oó]lo|solamente)\\s+(?:se\\s+)?(?:tom[oó]|bebi[oó]|trag[oó]|di)', 'di'], fr: ["(?:il\\s+fallait|je\\s+devais|on\\s+devait|c'[eé]tait\\s+pour)\\s+(?:lui\\s+)?donner", "(?:de|du|d['’])", '(?:mais|et)', "(?:(?:il|elle)\\s+)?(?:n['’](?:en\\s+)?a\\s+(?:pris|bu|aval[eé])\\s+que|a\\s+seulement\\s+(?:pris|bu|aval[eé])|j'ai\\s+donn[eé]\\s+seulement)", 'donné'] }[L] || null;
  if (!G) return w;
  return w.replace(new RegExp(`(?:(${G[0]})\\s+)?(?<![\\d.,])${D}\\s*${U}((?:\\s+${G[1]})?\\s*[\\p{L}-]+)((?:\\s+(?:[àa]s?|at|a\\s+las?)\\s*\\d{1,2}(?:(?:\\s?h|:)\\d{0,2}(?![\\p{L}]))?)?)\\s*,?\\s+(?:${G[2]}\\s+)?${G[3]}\\s+${D}\\s*(${U.slice(1)}(?![\\p{L}])`, 'giu'),
    (m, was, x, ux, med, h, y, uy, at) => { const o = /^\s+(?:de|do|da|of|del|du|d['’])\s*([\p{L}-]+)/iu.exec(w.slice(at + m.length)); if (o && m1(o[1]) && !lgNorm(med).includes(lgNorm(o[1]))) return m; // (another medicine: "e só dei 3 ml de ben-u-ron")
      if (!m1(med) || !(v(y) < v(x)) || ux.toLowerCase() !== uy.toLowerCase()) return m; VF_ASK = true; return `${was ? G[4] + ' ' : ''}${y} ${uy}${med}${h}`; });
}
function vfDose(s, L) {
  if (L === 'fr') s = s.replace(/(\b(?:mls?|mg|demie?|gouttes?)\s+)d['’](?=(\p{L}+))/giu, (m, a, w) => typeof scMeds === 'function' && scMeds(VF_FLAT(w.toLowerCase())).length ? a + 'de ' : m); // ("trois ml et demi d'Advil")
  const N = typeof NLU_NUM === 'object' ? (NLU_NUM[L] || NLU_NUM.pt).w : {}, flat = w => VF_FLAT(w.toLowerCase()), sep = L === 'en' ? '.' : ',', out = v => String(v).replace('.', sep);
  const val = w => { if (/^\d+$/.test(w)) return +w; const f = flat(w); return /^(zero|cero|oh)$/.test(f) ? 0 : typeof N[f] === 'number' ? N[f] : null; };
  const W = '(\\d{1,2}|[\\p{L}]+)', J = '(?:e|y|et|and)', med = typeof lgL === 'function' && typeof lgNorm === 'function' && (lgL().med.test(lgNorm(s)) || typeof scMeds === 'function' && scMeds(VF_FLAT(s.toLowerCase())).length > 0);
  // "brufen 40 mg/ml, 2,5 ml": what the bottle says is not an amount given. Only when the same part of the sentence has
  // another amount. Whenever a bottle is said, the dose of every medicine in the sentence is asked (VF_BOTTLE: the volumes
  // said), found or not: which amount belongs to which medicine cannot be told for sure. Only medicines come in mg/ml, so a
  // name written wrong ("brufem 100 mg/5 ml") counts too
  const CONC = /(?<![\p{L}\d])(?:\d+(?:[.,]\d+)?|um|uma|un|uno|one)\s*(?:mg|mcg|miligramas?|milligrams?|miligramos?|milligrammes?)\s*(?:\/|por|per|par)\s*(?:cada\s+)?(\d+(?:[.,]\d+)?\s*)?(?:mls?|mililitros?|millilit(?:re|er)s?)(?![\p{L}])/giu;
  if (CONC.test(s)) {
    CONC.lastIndex = 0; VF_BOTTLE = []; VF_BOTTLE.mg = [];
    const amt = new RegExp(`(?:\\d|(?<![\\p{L}])(?!(?:em|in|en|de|da|do|as|of|the|les|las|los|par|por|per)\\s)[\\p{L}]{2,})\\s*${VF_DU}`, 'iu'), BR = '\u0001';
    const milk = new RegExp(`[\\p{L}\\d.,]+\\s*${VF_DU}\\s+(?:(?:de |of |du |d['’])(?:leite|leche|milk|lait|f[oó]rmula|formula|[aá]gua|agua|water|eau|breast)|(?:formula|milk|breast))(?![\\p{L}])`, 'giu'); // "15 ml de leite" is not the dose
    const cut = t => t.replace(/[;!?]|\.(?!\d)/g, BR)
      .replace(/([\p{L}\d]+)?\s(?:e|y|et|and)\s+(?=(mei[oa]|medi[oa]|demie?|(?:a )?half)?)/giu, (m, w, h, off, all) => { const n = w && val(w.replace(/h$/i, '')) != null; if (h && n) return m; // ("dois e meio" is one number)
        // "às nove e trinta", "9 e um quarto", "nueve y cuarto", "9h et quart": one time. "às 9 e 3 ml" is a time and an amount
        const x = /^(?:(?:um |un |a )?(?:quarto|cuarto|quart|quarter)|([\p{L}\d]+))(?![\p{L}\d.,]*\d)(?!\s*(?:mls?|gotas?|drops?|gouttes?|comprimidos?|tablets?|mililitros?|millilit\p{L}+)(?![\p{L}]))/iu.exec(all.slice(off + m.length));
        return n && x && (x[1] == null || val(x[1]) != null) ? m : (w || '') + BR; })
      .replace(/(?<![\p{L}])(?:depois|entretanto|mas|then|after|but|después|despues|luego|pero|puis|ensuite|après|mais|bebeu|bebia|tomou|mamou|comeu|drank|drink|ate|fed|bebió|bebio|tomó|comió|mamó|bu|mangé|tété)(?![\p{L}])/giu, BR).split(BR);
    s = s.replace(CONC, (m, q, at, all) => {
      const near = cut(all.slice(0, at)).pop() + ' ' + cut(' ' + all.slice(at + m.length))[0];
      VF_BOTTLE.push(q ? q.trim() + ' ml' : ''); VF_BOTTLE.mg.push(parseFloat(m.replace(',', '.')));
      // the medicine of this bottle has to be one the app knows: "amoxicilina 250 mg/5 ml, 4 ml, e brufen 3 ml" lost the first one in silence
      const nn = lgNorm(near), known = lgL().med.test(nn) || lgMeds().some(x => nn.includes(lgNorm(x.name).split(' ')[0]));
      return med && known && amt.test(near.replace(milk, ' ')) ? '\u0002' : m; }); // (a name written wrong is mended further on, and needs the words that were there)
    // "brufen 40 mg/ml, 3 ml e biberão": the comma left behind would part the dose from its medicine
    // ("só 3 ml", "cerca de 3 ml" too; "15 ml de leite" is milk, and the comma stays)
    s = s.replace(/\s*\u0002(\s*[,;:)]+)?(\s*(?:só|apenas|cerca de|uns|umas|mais ou menos|only|just|about|around|solo|sólo|unos|unas|seulement|environ)(?=\s))?(?=\s*([\p{L}\d]*))/giu, (m, c, a, w) => /^\d/.test(w) || val(w) != null || /^(?:mei[oa]|medi[oa]|demie?|half)$/i.test(w) ? ' ' : (c || ' ') + (a || ''));
  }
  // "brufen às 9,5 ml": an hour is never 9,5; the space after the comma was lost
  s = s.replace(new RegExp(`((?:^|\\s)(?:[àa]s|a las?|at)\\s+(?:[01]?\\d|2[0-3])),(\\d{1,2}(?:[.,]\\d+)?\\s*${VF_DU})`, 'giu'), '$1, $2');
  // what comes before is a time ("às", "a la", "quarter past", "hoje de manhã") or the first part of a longer number ("vinte e")
  const at = /(?:^|[\s,;.])(?:[àa]s?|a la|pelas?|at|around|about|past|to|las?|vers|das?|dal|from|até|until|desde|hasta|jusqu['’]à)\s*$/iu, day = /(?:^|[\s,;.])(?:hoje|ontem|(?:de |da |esta |this |in the |por la |de la |le |ce )?(?:manhã|manha|tarde|noite|madrugada|morning|afternoon|evening|night|mañana|manana|noche|matin|soir))\s*$/iu;
  const hour = (all, off) => at.test(all.slice(0, off)), before = (all, off) => hour(all, off) || day.test(all.slice(0, off));
  const long = (all, off) => { const m = /([\p{L}\d]+)(\s+(?:e|y|et|and))?[\s-]+$/iu.exec(all.slice(0, off)), v = m && val(m[1]); return v != null && v !== false && !/^(?:um|uma|un|una|une|one)$/i.test(m[1]) && (!!m[2] || v >= 20 && v % 10 === 0); };
  const sized = (all, off) => /(?<![\p{L}])(?:pesa(?:va)?|pesou|peso|pesó|weigh(?:s|ed|t)?|weighing|p[eè]se|pesait|poids)(?:\s+(?:de|do|dele|dela|é|está|esta|foi|com|a|o|en|em|of|is|was|at|es|fue|con|est|était|à|quase|cerca|uns|about|almost|casi|unos|environ|presque|já|now|agora|ahora|hoje|today|hoy)){0,3}\s*$/iu.test(all.slice(0, off)); // the weight, and nothing else between it and its number (up to 20 nothing is a temperature or a height)
  if (L === 'en') s = s.replace(/\bat (?:one|some) point\b,?(?=\s+[\p{L}\d]+(?:\s+[\p{L}\d]+)?\s*(?:mls?|millilit\p{L}+|drops?|tablets?|pills?|suppositor\p{L}+)\b)/giu, 'once,'); // "at one point 5 ml" is not 1.5 ml
  // "um vírgula vinte e cinco ml", "one point two five ml", "zero vírgula cinco". The decimals are one number, or figures said
  // one by one; "38 vírgula 5 e 5 ml" are two values, never one
  s = s.replace(new RegExp(`(?<![\\p{L}\\d.,:-])${W}\\s+(?:v[ií]rgula|ponto|point|coma|punto|virgule)\\s+((?:\\d{1,3}|[\\p{L}]+)(?:[\\s-]+(?!${VF_DU})(?:\\d|[\\p{L}]+)){0,2}?)\\s*(?=${VF_DU})`, 'giu'), (m, a, b, off, all) => {
    const i = val(a); if (i == null || i > 20 || hour(all, off) || long(all, off) || sized(all, off)) return m;
    const T = b.split(/[\s-]+/), jn = T.map(x => new RegExp(`^${J}$`, 'i').test(x)), V = T.map((x, k) => jn[k] ? null : val(x)); if (V.some((v, k) => !jn[k] && (v == null || v > 999))) return m;
    let d = null; const tens = v => v >= 20 && v < 100 && v % 10 === 0;
    if (T.length === 1) d = /^\d+$/.test(T[0]) ? T[0] : String(V[0]);
    else if (T.length === 3 && jn[1] && tens(V[0]) && V[2] > 0 && V[2] < 10) d = String(V[0] + V[2]);
    else if (T.length === 2 && !jn[1] && tens(V[0]) && V[1] > 0 && V[1] < (V[0] === 60 && L === 'fr' ? 20 : 10)) d = String(V[0] + V[1]);
    else if (!jn.some(Boolean) && V.every(v => v < 10)) d = V.join('');
    else if (T.length === 2 && V[0] === 0 && V[1] >= 10 && V[1] < 100) d = '0' + V[1];
    return d == null || d.length > 3 ? m : `${i}${sep}${d} `; });
  // "dois ml e meio", "2 ml and a half"; "dois e meio ml", "two and a half ml"
  const HALF = '(?:mei[oa]|medi[oa]|demie?|(?:a |one )?half)', ONE = /^(?:gota|gotinha|drop|goutte|suposit[óo]rio|suppository|suppositoire|comprimido|tablet|pill|comprim[ée]|saqueta|sobre|sachet|colher|cuchara\p{L}*|spoon|teaspoon|tablespoon|cuill[eè]re)$/iu;
  // "quarenta e quatro ml e meio": the number first in figures
  s = s.replace(new RegExp(`(?<![\\p{L}\\d.,:-])([\\p{L}]+)(?:\\s+(?:e|y|and)\\s+|[\\s-]+)([\\p{L}]+)(?=\\s*${VF_DU}\\s+${J}\\s+${HALF}(?![\\p{L}]))`, 'giu'), (m, a, b, off, all) => { const x = val(a), y = val(b); return x >= 20 && x < 100 && x % 10 === 0 && y > 0 && y < 10 && !hour(all, off) ? String(x + y) : m; });
  s = s.replace(new RegExp(`(?<![\\p{L}\\d.,:-])${W}(\\s*)(${VF_DU})\\s+${J}\\s+${HALF}(?=\\s*(?:$|[,.;!?])|\\s+(?:de|do|da|of|d['’]|du|del|às|as|a las|at|à|há|ha|hace|il y a|ago|agora|now|ahora|${J})(?![\\p{L}]))`, 'giu'), (m, a, sp, u, off, all) => { const i = val(a); return i == null || i > 20 && !(/^\d/.test(a) && !/\s(?:meia|media)$/i.test(m)) || long(all, off) ? m : `${i}${sep}5 ${u}`; });
  s = s.replace(new RegExp(`(?<![\\p{L}\\d.,:-])${W}\\s+${J}\\s+(${HALF})(,?)\\s+(?=(${VF_DU}))`, 'giu'), (m, a, h, c, u, off, all) => { const i = val(a); if (i == null) return m;
    if (before(all, off) && !hour(all, off) && ONE.test(u)) VF_ASK = true; // "hoje de manhã 10 e meio comprimido"
    if (before(all, off)) return i > 0 && i < 24 && /^(?:meia|media|demie)$/i.test(h) && !ONE.test(u) ? `${i}:30, ` : m; // "às 10 e meia, gotas de vitamina D": half past ten
    return c || i > 20 || long(all, off) || i > 1 && ONE.test(u) ? m : (i > 4 && /^(?:meia|media)$/i.test(h) && (VF_ASK = true), `${i}${sep}5 `); }); // ("9 e meia gotas" may be half past nine)
  // "half a tablet", "a quarter of a tablet"
  if (L === 'en') s = s.replace(new RegExp(`(?<![\\p{L}\\d])(?:(three quarters)|(?:a |one )?(quarter)|(?:a |one )?half) (?:of )?an? (?=${VF_DU})`, 'giu'), (m, t, q) => (t ? '0.75 ' : q ? '0.25 ' : '0.5 ')).replace(new RegExp(`(?<![\\p{L}\\d])point\\s+(five|\\d|two five|seven five|twenty[ -]five|seventy[ -]five)\\s*(?=${VF_DU})`, 'giu'), (m, d, off, all) => long(all, off) || val((/[\p{L}\d]+(?=[\s-]*$)/u.exec(all.slice(0, off)) || ['-'])[0]) != null || /(?:^|[^\p{L}])(?:this|that|the|a|which|what|some|any|at|to|good|no|his|her)\s*$/iu.test(all.slice(0, off)) ? m : `0.${{ 'five': '5', 'two five': '25', 'twenty five': '25', 'seven five': '75', 'seventy five': '75' }[d.toLowerCase().replace('-', ' ')] || d} `);
  // "1, 25 ml de paracetamol", "brufen ,5 ml": a comma with the space on the wrong side. Only for a medicine, and always asked (VF_ASK)
  const ML = '(?=(?:mls?|mililitros?|millilit(?:re|er)s?)(?![\\p{L}\\d]))';
  if (med) s = s.replace(new RegExp(`(?<![\\p{L}\\d.,:]|\\soh\\s)(\\d),\\s+(25|5|50|75)\\s*${ML}`, 'giu'), (m, a, d, off, all) => { if (before(all, off) || long(all, off) || new RegExp(`(?:^|\\s)${J}\\s+$|(?<![\\p{L}])\\p{L}\\s+$`, 'iu').test(all.slice(0, off))) return m; VF_ASK = true; return `${a}${sep}${d} `; });
  if (med) s = s.replace(new RegExp(`(^|[\\s])[.,](5|25|50|75)\\s*(?=${VF_DU})`, 'giu'), (m, p, d, off, all) => { const b = all.slice(0, off), near = lgNorm(b.split(/[,;.]| e | and | y | et /).pop()), nx = lgNorm(all.slice(off + m.length).split(/[,;.]| e | and | y | et /)[0]); if (/[\d.,]\s*$/.test(b) || !lgL().med.test(near) && !lgL().med.test(nx) && !lgMeds().some(x => (near + ' ' + nx).includes(lgNorm(x.name).split(' ')[0]))) return m; /* the medicine's, never the milk's */ VF_ASK = true; return `${p}0${sep}${d} `; });
  // "1 1/2 ml", "1/2 comprimido", "2½ ml"
  s = s.replace(new RegExp(`(\\d?)\\s*([½¼¾])(?=\\s*${VF_DU})`, 'giu'), (m, a, f) => ` ${a ? a + ' ' : ''}${{ '½': '1/2', '¼': '1/4', '¾': '3/4' }[f]} `);
  s = s.replace(new RegExp(`(?<![\\d/.,:])(?:(\\d{1,2})\\s+(?:${J}\\s+)?)?([1-3])/([2-4])\\s*(?=(${VF_DU}))`, 'giu'), (m, a, x, y, u, off, all) => { if (+x >= +y) return m; const f = +(+x / +y).toFixed(2); return a && (before(all, off) || +a > 1 && ONE.test(u)) ? `${a} ${out(f)} ` : `${out((a ? +a : 0) + f)} `; });
  return s;
}
// "dei 5 ml de brufen, afinal foram 3 ml", "actually it was 3 ml": the second amount takes the place of the first, like "não, 3 ml".
// Only when the same unit was said before: "bebeu 90 ml, afinal foram duas fraldas" is another thing
function vfAfter(s, L) {
  const [was, say] = { en: ["(?:but )?(?:actually|in the end|in fact)\\s+(?:it was|it were|they were|i gave|he had|she had|was)(?: only| just)?", 'i mean'], es: ['(?:pero )?(?:al final|en realidad)\\s+(?:fueron|fue|eran|era|le di)(?: solo| sólo)?', 'digo'], fr: ["(?:mais )?(?:finalement|en fait|en réalité)[\\s,]+(?:c['’]était|c['’]etait|c['’]étaient|j['’]ai donné|il y avait)(?: seulement)?", 'je veux dire'] }[L] || ['(?:mas )?(?:afinal|na verdade|na realidade)[\\s,]+(?:foram|foi|eram|era|dei|deu)(?: só| so| apenas)?', 'digo'];
  return s.replace(new RegExp(`[,.;]?\\s*(?<![\\p{L}])${was}\\s+(?=(?:\\d+(?:[.,]\\d+)?|[\\p{L}]+(?: (?:e|y|et|and) [\\p{L}]+)?)\\s*(${VF_DU}))`, 'giu'), (m, u, off, all) => new RegExp(`(?:\\d|\\s)${u.slice(0, 3)}`, 'iu').test(all.slice(0, off)) ? `, ${say} ` : m);
}
let VF_ASK = false, VF_BOTTLE = null; // an amount was put together from a comma out of place: the confirmation asks
// "dois mil setecentos e quinze gramas": the thousands of a weight, said in words, are one number (read as 2 kg before)
const VF_WEIGH = /(?<![\p{L}])(?:pes(?:a|ou|ava|o)|balan[çc]a|gramas?|gramos?|weigh\w*|weight|grams?|p[eè]se|pesait|poids|grammes?)(?![\p{L}])/iu;
// "670 milímetros" is a length (the "mili" was read as millilitres), and "7 lb 4 oz" is one weight, never a weight and a bottle
// (but "12 lb, 4 oz of formula at 10" is a weight and a bottle: after a comma or an "and" they are one only when nothing else follows)
const VF_OZMILK = /^\s*(?:(?:of|de|du|d['’]|do|da|the|a|an|his|her|in|with|from|warm|full|expressed|breast|infant|baby|le|la|un)\s*)*(?:milk|breastmilk|formula|bottles?|feeds?|leite|f[óo]rmula|biber[ãa]o|mamadeiras?|mamad\w*|leche|biber[óo]n|tomas?|lait|biberon|t[ée]t[ée]e|water|[áa]gua|agua|eau)(?![\p{L}])/iu;
const vfMeas = t => t.replace(/(\d+) ?(lbs?|pounds?|libras?|livres?)\.?(,)?(?: (and|e|y|et))? (\d{1,2}(?:[.,]\d+)?) ?(?:oz|ounces?|onças?|onzas?|onces?)(?![\p{L}])/giu, (m, a, u, comma, and, b, off, all) => {
  const o = +b.replace(',', '.'), x = all.slice(off + m.length); if (o < 16 && VF_OZMILK.test(x) && !comma && !and) return m.replace(/(lbs?|pounds?|libras?|livres?)\.? ?(?=\d)/iu, '$1, '); if (!(o < 16) || VF_OZMILK.test(x) || (comma || and) && !/^\s*(?:$|[.,;!?](?!\d)|(?:and|e|y|et|but|mas|pero|mais|today|now|hoje|agora|hoy|ahora|maintenant)(?![\p{L}]))/iu.test(x)) return m;
  return +(+a + o / 16).toFixed(3) + ' ' + u;
});
// "38 e meio", "36 y medio", "38 et demi", "2 ml e meio", "four point seven five": the half and the figures after the point stay with the number. "e meia" is
// a clock time in Portuguese and in Spanish ("às 3 e meia"), so only the masculine counts there. "y a 5 minutes" is "il y a"; "half two" is 2:30
const VF_HU = '(?:ml|mililitros?|millilitres?|milliliters?|mil|kg|quilos?|kilos?|cm|cent[ií]metros?|centim[eè]tres?|graus|grados|degr[eé]s|degrees)';
function vfHalf(t, lang) {
  const L = vfLang(lang), sep = L === 'en' ? '.' : ',';
  const and = { pt: 'e mei[oa]', es: 'y medi[oa]', fr: 'et demie?', en: 'and a half' }[L], masc = { pt: 'e meio', es: 'y medio', fr: 'et demi', en: 'and a half' }[L];
  t = t.replace(new RegExp(`(?<![\\d.,:h])(\\d{1,3}) (${VF_HU}) ${and}(?![\\p{L}-])`, 'giu'), (m, a, u) => a + sep + '5 ' + u);
  t = t.replace(new RegExp(`(?<![\\d.,:h])(\\d{1,3}) ${masc}(?![\\p{L}-])(?! ?dia)`, 'giu'), (m, a, off, all) => +a > 24 || new RegExp('^ ?' + VF_HU + '(?![\\p{L}])', 'iu').test(all.slice(off + m.length)) ? a + sep + '5' : m);
  if (L === 'en') t = t.replace(/(?<![\d.,])(\d{1,2})[.,](\d) (\d)(?= ?(?:kg|kilos?|ml|mil\b|millilit\w+|cm|degrees|stone))/gi, '$1.$2$3').replace(/(?<=\b(?:at|till?|until|from|around|about|slept|by) )half (?:(\d{1,2})|(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve))(?!\d|[.,]\d| ?(?:ml|mil|kg|min|hours?|an? |of ))\b/gi, (m, d, w) => (d || ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'].indexOf(w.toLowerCase()) + 1) + ':30');
  if (L === 'fr') t = t.replace(/(?<!\bil )(?<![\p{L}])y a (?=\d|une?\b|quelques|environ|peu|\p{L}+ (?:min|heure))/giu, 'il y a ').replace(/(?<![\p{L}])(un|1) (?:petit|bon|gros) quart d['’ ]heure/giu, '15 min');
  return t;
}
/* One sentence is read by eight readers in a row, and each one asks for it put right. The same answer serves for a second, with what is known of the amounts
   (VF_ASK, VF_BOTTLE, VF_GUESS), which every reader looks at after asking. */
const VF_MEMO = new Map();
function vozFix(text, lang) {
  let fam = ''; try { fam = (S().meds || []).map(m => m.name).join('|'); } catch (e) { } const k = [lang, typeof LANG === 'string' ? LANG : '', typeof ptFala === 'function' && ptFala.off ? 1 : 0, fam, text].join('\u0001'), now = typeof performance === 'object' ? performance.now() : Date.now(), c = VF_MEMO.get(k), copy = b => { if (!Array.isArray(b)) return b; const x = b.slice(); if (b.mg) x.mg = b.mg.slice(); return x; };
  if (c && now - c.t < 1000 && now >= c.t) { VF_ASK = c.a; VF_BOTTLE = copy(c.b); VF_GUESS = c.g.map(x => ({ ...x })); return c.v; }
  const v = vozFixAll(text, lang); if (VF_MEMO.size > 60) VF_MEMO.clear(); VF_MEMO.set(k, { t: now, v, a: VF_ASK, b: copy(VF_BOTTLE), g: VF_GUESS.map(x => ({ ...x })) }); return v;
}
function vozFixAll(text, lang) { const L0 = vfLang(lang); return vfSure(vfHalf(vfMeas(vozFix2(vfMeas(vfSaid(String(text || ''), L0)), lang)), lang), L0)
  .replace(/(?<![\d.,:])(3[4-9]|4[0-2]) (?:e|y|et) (\d)(?= (?:graus|grados|degr[eé]s)(?!\p{L}))/gu, '$1.$2') /* «trinta e oito e dois graus»: 38.2, e nunca duas temperaturas */
  .replace(/(?<![\p{L}])mil(?:[ií]metros?|lim[eè]t(?:re|er)s?)(?![\p{L}])/giu, 'mm'); }
/* What is said of doses and measures and hides the number, put in plain words before anything is read (111). vfSaid works on the words as they came, vfSure on the figures. */
const VS_FLAT = w => VF_FLAT(w).replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');
const VS_UNIT = /^(?:ml|mls|mil[il]{1,2}lit\w+|milliliters?|millilitres?|gotas?|gotinhas?|gotitas?|drops?|gouttes?|jatos?|puffs?)$/, VS_FILL = /^(?:que|what|quoi|hum+|h?um+h|uh|er|erm|eh|euh|ah|ai|oh|foram|foi|eram|era|sim|yes|yeah|oui|si|it|was|were|fueron|fue|etait|claro)$/;
const VS_CORR = { pt: /^(?:minto|digo|enganei-me|enganei|alias|corrijo|errei|perai|desculpa)$/, en: /^(?:sorry|wait|actually|oops|scratch)$/, es: /^(?:digo|perdon|miento|corrijo)$/, fr: /^(?:pardon|enfin|plutot|oups)$/ }, VS_NO = /^(?:nao|no|not|non|pas)$/, VS_AT = /^(?:as|a|at|las|la|ha|pelas|vers|desde|since|depuis|hace|around|about|ate|until|till|past)$/;
function vfSaid(s, L) {
  if (L === 'fr') s = s.replace(/(?<![\p{L}])y ?['’]a (?=\d|une?\b|deux|trois|quatre|cinq|dix|quinze|vingt|trente|quelques|environ|à peu|peu)/giu, 'il y a ').replace(/\bil il y a\b/gi, 'il y a');
  if (L === 'en') s = s.replace(/\bdropper ?full?s?\b/gi, 'dropper').replace(/\b(?:the|a|our|school) (?:school |health |practice )?nurse(?= (?:just |has |had |then |also )?(?:measured|said|says|weighed|told|took|checked|came|did|wrote|rang|called|reckons|got|plotted|put|gave)\b)/gi, 'she').replace(/\bthe nurse['’]s\b/gi, 'she is');
  if (L === 'en') s = s.replace(/\b(half|quarter) past (\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) (?=(?:\d|one\b|two\b|three\b|four\b|five\b|six\b|seven\b|eight\b|nine\b|ten\b)[^,;]{0,16}\b(?:mls?|mil|millilit\w+|drops?)\b)/gi, (m, h, n) => (/^\d/.test(n) ? n : ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'].indexOf(n.toLowerCase()) + 1) + (/half/i.test(h) ? ':30 ' : ':15 ')); /* «at half past two four ml»: the hour, and then the dose */
  s = s.replace(VS_ONE[L], '1 ');
  s = s.replace(VS_KGCM, (m, k, g) => k + ' ' + g + ' ' + { pt: 'gramas', en: 'grams', es: 'gramos', fr: 'grammes' }[L] + ', ');
  { const NW = typeof NLU_NUM === 'object' ? (NLU_NUM[L] || NLU_NUM.pt).w : {}; s = s.replace(VS_WERE, (m, a, g, b, n) => (/^\d/.test(n) ? +n : NW[VS_FLAT(n)]) <= 30 ? a + g + b + n + ' ' + { pt: 'gotas', en: 'drops', es: 'gotas', fr: 'gouttes' }[L] : m); }
  if (L === 'pt') s = s.replace(/(?<![\p{L}])(?<!há (?:uns |umas |cerca de |quase )?|faz (?:uns |umas )?|tem )((?:uns |umas )?(?:meia|uma|duas|três|quatro|cinco|dez|quinze|vinte|trinta|\d{1,2}) (?:horas?|minutos|minutinhos|min)(?: e meia)?) atrás(?![\p{L}])/giu, 'há $1');
  if (L === 'pt') s = s.replace(/(?<![\p{L}])(?:está |tá |a )?medindo(?= )/giu, 'mede').replace(/(?<![\p{L}])(?:está |tá |a )?pesando(?= )/giu, 'pesa');
  if (/(?:3[4-9]|4[0-2]|trinta|treinta|trente|thirty|quarenta)/i.test(s)) s = s.replace(/(?<![\p{L}])(?:desde que (?:se )?(?:acordou|despertó)|since (?:he|she) woke(?: up)?|depuis qu['’](?:il|elle) s['’]est réveillée?)(?: (?:da sesta|do sono|de la siesta|from (?:his|her|the) nap|de la sieste|de sa sieste))?(?![\p{L}])/giu, ' ');
  if (L === 'pt') s = s.replace(/(?<![\p{L}])(?:caiu|foi) (?:logo |já |quase )?(?:para|pra|pro) (?:o )?lado(?=[^.;]{0,30}(?<![\p{L}])(?:acordou|dormiu)(?![\p{L}]))(?![^;]*(?:chão|bateu|cabeça|não acord))/giu, 'adormeceu');
  if (L === 'pt') s = s.replace(/(?<![\p{L}])fui (?:ver|medir|espreitar)(?: (?:e|a febre|a temperatura|quanto tinha))? (?=(?:trinta|quarenta|3[4-9]|4[0-2])(?![\p{L}\d]))/giu, 'tinha ').replace(/(?<=\p{L}{3} )(?<!(?<![\p{L}])(?:às|as|ás|das|dás|pelas|até|umas|volta|cerca|quase|meia|entre|para|nas|duas|desde|vinte|trinta|quarenta|cinquenta|outra|mais) )(uma|duas|três|quatro|cinco|seis|sete|oito|nove|dez|onze) (?=(?:horas )?d[ae] (?:manhã|tarde|noite|madrugada)(?![\p{L}]))/giu, (m, h, off, all) => !VS_HOT.test(all) || /(?<![\p{L}])(?:às|as|ás|ao|à|pelas|das|dás|desde|até|ate|menos|para)(?![\p{L}])/iu.test(all.slice(Math.max(0, off - 28), off)) ? m : 'às ' + h + ' ');
  if (L === 'pt') s = s.replace(/(?<![\p{L}-])ferrou(?=(?: logo| outra vez| de novo)? (?:n[oa]|num|numa|ao|às|há|pelas|a dormir|cedo|rápido|depressa)(?![\p{L}]))(?!(?: logo| outra vez| de novo)? (?:no|num) sono)/giu, 'adormeceu');
  if (!/\d|\p{L}/u.test(s) || !/(?<![\p{L}])(?:ml|mls|mili\p{L}+|milli\p{L}+|got\p{L}+|drops?|gouttes?|jatos?|puffs?)(?![\p{L}])/iu.test(s)) return s;
  // an amount said twice or put right, of a medicine (up to 40): "quatro gotas não três foram três", "five no not five two point five ml", "4 ml enfin non 3 ml"
  const NW = typeof NLU_NUM === 'object' ? (NLU_NUM[L] || NLU_NUM.pt).w : {}, W = s.split(/\s+/), F = W.map(VS_FLAT), nx = []; const POINT = /^(?:virgula|coma|virgule|point|ponto|punto)$/, val = f => /^\d{1,2}(?:[.,]\d{1,2})?$/.test(f) ? +f.replace(',', '.') : NW[f];
  for (let i = 0; i < F.length; i++) { const raw = W[i].replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''); let v = val(/^\d/.test(raw) ? raw : F[i]), j = i + 1; if (v == null || !(v <= 40)) continue; if (POINT.test(F[j] || '') && val(F[j + 1]) != null && val(F[j + 1]) < 100) { v = +(v + '.' + val(F[j + 1])); j += 2; } else if (/^(?:e|y|et)$/.test(F[j] || '') && /^(?:meio|medio|demi|demie)$/.test(F[j + 1] || '')) { v += .5; j += 2; } else if (F[j] === 'and' && F[j + 1] === 'a' && F[j + 2] === 'half') { v += .5; j += 3; } nx.push({ v, i, j, w: W[i] }); i = j - 1; }
  for (let a = 0; a + 1 < nx.length; a++) {
    const A = nx[a]; if (VS_AT.test(F[A.i - 1] || '') || NW[F[A.i - 1]] >= 20 || /^(?:e|y|et)$/.test(F[A.i - 1] || '') && NW[F[A.i - 2]] >= 20 || a && nx[a - 1].tens && nx[a - 1].j === A.i) { A.tens = 1; continue; } /* «thirty six six mls» is 36 */ let k = A.j, u = VS_UNIT.test(F[k] || '') ? W[k++] : '', mid = [], corr = 0, no = 0, same = 0, last = A, end = k, vs = [A.v], n = a + 1, ok = true, stop = 0;
    while (k < W.length && !stop) { const f = F[k], N = nx[n] && nx[n].i === k ? nx[n] : null;
      if (N) { if (!corr && !no && N.v !== last.v) { ok = false; break; } if (VS_AT.test(F[k - 1])) { ok = false; break; } if (/^(?:h|horas?|hours?|heures?|min\w*|vez|vezes|times|fois|veces|dias?|days?|jours?|graus|kg|quilos?|kilos?|cm)$/.test(F[N.j] || '')) { ok = false; break; } if (vs.includes(N.v)) same = 1; vs.push(N.v); last = N; k = N.j; n++; if (VS_UNIT.test(F[k] || '')) { if (u && VS_FLAT(u)[0] !== F[k][0]) { ok = false; break; } u = u || W[k]; k++; } end = k; continue; }
      if (!u && vs.length > 1 && VS_UNIT.test(f)) { u = W[k++]; end = k; continue; } if (VS_CORR[L].test(f)) { corr = 1; k++; continue; } if (VS_NO.test(f)) { no = 1; if (/^(?:foram|eram|fueron|eran|was|were|etait|c'etait|it|sao|son)$/.test(F[k + 1] || '')) corr = 1; k++; continue; } if (VS_FILL.test(f) && (corr || no || vs.length > 1 || f === 'que' || f === 'what')) { k++; continue; } if (!f) { k++; continue; }
      if (vs.length > 1 || corr || no || mid.length >= 3 || /^(?:e|y|and|et|depois|then|luego|puis|mais|more|mas|plus)$/.test(f) || !/^[a-z]/.test(f)) break; mid.push(W[k]); k++; }
    if (!ok || !u || vs.length < 2) continue; const v = last.v; if (vs.every(x => x === v) ? mid.length : !(corr || no && same)) continue;
    const say = String(v).replace('.', L === 'en' ? '.' : ','), out = [...W.slice(0, A.i), say, u.replace(/[^\p{L}]+$/u, ''), ...mid, ...W.slice(end)]; return vfSaid(out.join(' '), L);
  }
  return s;
}
// the figures after the point said with no word between ("38 con 6", "trente-sept deux", "5 kg 1"), the size of the head that is not a fever, and a temperature with no word for it
const VS_HEAD = /(?<![\p{L}])(?:cabe[çc](?:a|inha)|per[ií]metro\p{L}*|p[ée]rim[èe]tre|head circ\p{L}*|head|cabe(?:za|cita)|(?:tour de |la |sa )t[êe]te)(?![\p{L}])/iu, VS_HOT = /(?<![\p{L}])(?:temperatura|temp[ée]rature|febre|fever|fiebre|fi[èe]vre|term[oôó]metro|thermom\p{L}+|quente|hot|warm|caliente|chaude?|ferver|temperaturas|temperatures|temp[ée]ratures|escaldar|arder|ardiendo|burning|br[ûu]lant\p{L}*|boiling|dor(?:es)?|dói|duele|dolor|hurts?|ache|mal)(?![\p{L}])/iu;
const VS_HEADN = /((?<![\p{L}])(?:cabe[çc](?:a|inha)|per[ií]metro|p[ée]rim[èe]tre|head|cabe(?:za|cita)|t[êe]te|circ\p{L}*))((?:,? (?:d[aeo]l?|la|a|o|el|le|su|sua|his|her|cabe[çc](?:a|inha)|cabe(?:za|cita)|t[êe]te|cef[áa]lico|craniano|craneal|cr[âa]nien|circumference|size|round|around|mede|mediu|media|tem|tinha|est[áa]|com|con|é|e|deu|ao|em|nos|vai|is|was|measures?|measured|at|now|agora|hoje|today|mide|midi[óo]|tiene|ahora|hoy|fait|faisait|mesure|est|à|aujourd['’]hui|maintenant|got|uns|just|about|já|ya|déjà))*,? )(\d\d(?:[.,]\d)?)(?: (?:graus|degrees|grados|degr[ée]s))?(?![\p{L}\d]|[.,:]\d| ?(?:cm|cent|ml|min|kg|quil|kil|got|hor|hour|h\b))/giu;
const VS_ATQ = /(?<![\p{L}])(?:at|a|à|en) (?=\d{1,3}(?:[.,]\d+)? ?(?:kgs?|quilos?|kilos?|cm|cent[ií]m\p{L}+|centim\p{L}+|degrees|graus|grados|degr[ée]s|pounds|lbs?)(?![\p{L}]))/giu;
const VS_WERE = /((?<![\p{L}]))(gotas|gotinhas|gotitas|drops|gouttes)((?: [^\d\s,.;]+){0,4}? (?:foram|eram|were|was|fueron|eran|c['’]était|étaient|total) (?:só |just |only |solo )?)(\d{1,2}|\p{L}+)(?![\p{L}\d]|[.,]\d| (?:got|drop|gout|às|as|at|a las|ml|hor|min|vez|e mei|days|dias))/giu;
const VS_KGCM = /(?<![\p{L}])(kilos?|kgs?|quilos?),? (?:e |y |et |and )?([1-9]\d0|cien|(?:dos|tres|cuatro|seis|sete|ocho|nove)cientos|quinientos|(?:deux |trois |quatre |cinq |six |sept |huit |neuf )?cents?|(?:one|two|three|four|five|six|seven|eight|nine|a) hundred)(?: |, )(?:e |y |et |and )?(?=(?:(?!kilo|quilo)[\p{L}\d.,-]+ ){1,5}?(?:cent[ií]m|centim|cm))/giu;
const VS_KGCM2 = /(\d ?(?:kgs?|quilos?|kilos?)|\d ?(?:gramas|gramos|grammes|grams|gr|g)),? (?:and|e|y|et|by|com|con|avec|with) (?=\d\d(?:[.,]\d)? ?(?:cm|cent[ií]m\p{L}+|centim\p{L}+)(?![\p{L}]))/giu;
const VS_TWICE = /(?<![\d.,:])((?:3[4-9]|4[0-2])(?:[.,]\d)?(?: (?:graus|degrees|grados|degr[ée]s))?)((?:[ ,.;]+[\p{L}'’]+|[ ,.;]+\d(?![\d.,:])){1,16}[ ,.;]+)((?:3[4-9]|4[0-2])(?:[.,]\d)?(?: (?:graus|degrees|grados|degr[ée]s))?)(?![\d:]|[.,]\d| ?(?:cm|cent|ml|min|kg|sem|weeks|mois))/giu, VS_TWNO = /(?<![\p{L}])(?:agora|depois|já|now|then|later|ahora|después|luego|ya|maintenant|après|puis|ensuite|baix\p{L}+|desc\p{L}+|sub\p{L}+|down|up|mont\p{L}+|gêmeo|gémeo|outro|outra|other|otro|otra|autre|irmã[ao]?|cabe\p{L}+|head|tête|cm|ml|às|manhã|tarde|noite|morning|afternoon|night|chegou|passou|quase|mais|menos)(?![\p{L}])/iu, VS_TWCORR = { pt: /(?<![\p{L}])(?:não|minto|enganei-me|digo|aliás|desculpa|afinal)(?![\p{L}])/iu, en: /\b(?:no|sorry|wait|actually|oops|i mean|hang on)\b/i, es: /(?<![\p{L}])(?:no|perdón|perdon|digo|miento|espera)(?![\p{L}])/iu, fr: /(?<![\p{L}])(?:non|pardon|enfin|plutôt|je me trompe)(?![\p{L}])/iu };
const VS_ONE = Object.fromEntries(Object.entries({ pt: 'uma?', en: 'one', es: 'una?', fr: 'une?' }).map(([l, w]) => [l, new RegExp('(?<![\\p{L}\\d-])(?<!(?<![\\p{L}])(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|point|e|y|et|v[ií]rgula|virgule|coma|ponto|punto|cento|cent|cien|ciento) )' + w + ' (?=(?:mililitros?|millilitres?|milliliters?|mls?)(?![\\p{L}]))', 'giu')]));
const VS_DEG = { pt: 'graus', en: 'degrees', es: 'grados', fr: 'degrés' };
const VS_NOTC = /(?<![\p{L}])(?:wrong|errad[oa]s?|equivocad\p{L}+|fauss?e?s?|incorrect\p{L}*|corrig\p{L}+|corrij\p{L}+|muda|troca|cambia|change|cabe[çc]\p{L}*|per[ií]metro\p{L}*|p[ée]rim[èe]tre|head|cabe(?:za|cita)|t[êe]te|comprimento|altura|estatura|length|height|tall|long|talla|largo|longitud|taille|mede|mediu|mide|midi[oó]|measures?|mesure|cent[ií]metros?|centim[èe]tres?|centimet\p{L}+|cm|sapatos?|zapatos?|shoes?|n[uú]mero|p[aá]gina|euros?|kms?|quil[oó]metros?|anos|years|a[ñn]os|ans|semanas|weeks|semaines|percentil|percentile|água|agua|water|eau|bain|banho|bath|baño|quarto|room|chambre|rua|outside|calor)(?![\p{L}])/iu;
const VS_CTX = /(?<![\p{L}])(?:temperatura|temp[ée]rature|febre|febril|fever|fiebre|fi[èe]vre|term[oôó]metro|thermom\p{L}+|graus|degrees|grados|degr[ée]s|sous (?:le|les) bras|axilas?|aisselles?|armpit|braço|brazo|under (?:his|her|the) arm|quentinh\p{L}+|quente|warm|hot|caliente|calentit\p{L}+|chaude?|rabinho|rabo|ouvido|oreille|ear|front|testa|forehead)(?![\p{L}])/iu;
const VS_MILKY = /(?<![\p{L}])(?:mam\p{L}+|biber\p{L}+|leite|milk|bottle|leche|lait|ml|mil|minutos?|minutes?|mins?|esquerd\p{L}+|direit\p{L}+|izquierd\p{L}+|derech\p{L}+|gauche|droite?|left|right|dorm\p{L}+|slept|beb\p{L}+|bu|drank|t[ée]t[ée]e?|fraldas?|nappies|pañales|couches)(?![\p{L}])/iu;
const VS_NOUN = '(?! ?(?:ml|mls|min\\p{L}*|h\\b|hor\\p{L}+|hour\\p{L}*|heure\\p{L}*|vez\\p{L}*|veces|times|fois|dias?|days?|jours?|sem\\p{L}+|weeks?|m[eê]s\\p{L}*|months?|mois|got\\p{L}+|drops|gouttes|cm|kg|g\\b|gr\\p{L}m\\p{L}*|quil\\p{L}+|kil\\p{L}+|doses?|colher\\p{L}*|cent\\p{L}+|oz|euros?|por cento|%|:|/|,\\d|\\.\\d|\\d))';
const VS_DEC = new RegExp('(?<![\\d.,:/])(3[4-9]|4[0-2])(?: (?:con|e|y|et|point|coma|vírgula|virgula|virgule|punto|ponto))? (\\d)(?![\\d])' + VS_NOUN, 'giu'), VS_CON = /(?<![\d.,:/])(3[4-9]|4[0-2]) con (\d)(?!\d)/gi, VS_KG = new RegExp('(?<![\\d.,])(\\d{1,2}) ?(kg|kgs|quilos?|kilos?) (\\d)(?!\\d)' + VS_NOUN, 'giu');
const VS_BE = "(?:t[áa]|est|était|est[áa]|estava|estaba|tem|tinha|deu|dava|marc\\p{L}+|com|con|ver|vi|medi|disse|diz|disait|dit|avait|a|affich\\p{L}+|indiqu\\p{L}+|tiene|tenía|tenia|dio|daba|vaut|is|it's|he's|she's|was|reads?|says?|said|showed|shows|got|at|fait|faisait|pon[íi]a|pone|sali[óo]|saiu)";
const VS_INT = new RegExp("(?<![\\p{L}\\d'])" + VS_BE + '(?: (?:a|uns|os|nos|só|já|agora|around|about|just|exactly|a solid|à|em|en|de|unos|los|los de|juste))? (3[5-9]|4[01])(?= *$| *[,.;!?](?!\\d)| (?:e|y|and|et|mas|but|pero|mais|cert\\p{L}+|just\\p{L}*|exat\\p{L}+|exact\\p{L}*|exacto|pile|tout|em|en|on|hoje|agora|now|ahora|hoy|today|ontem|yesterday|de|às|as|at|à|ce|this|que|quando|when|when|dead|ish|bang|clavad\\p{L}+|redond\\p{L}+|debaixo|under|sous|no|na|o|a|il|elle|he|she|está|tá|nada|tudo|vou|será|is|marca|depois|antes|after|before|après|avant|después|mesmo)(?![\\p{L}]))', 'giu');
function vfSure(t, L) {
  if (!/\d/.test(t)) return t; const sep = L === 'en' ? '.' : ',', deg = ' ' + VS_DEG[L];
  t = t.replace(VS_KG, (m, a, u, b) => a + sep + b + ' ' + u);
  if (/3[4-9]|4[0-2]/.test(t)) {
    const body = VS_HEAD, hot = VS_HOT; t = t.replace(/(?<![\d.,:/])(3[4-9]|4[0-2]) (?:(?:con|e|y|et|point|coma|vírgula|virgule|ponto) )?(?:um|uno|un|one)(?= *$| *[,.;!?]| (?:this|at|under|now|today|hoje|agora|debaixo|esta|hoy|ahora|ce|sous|maintenant|de f|degrees|graus|grados|degr))/giu, '$1' + sep + '1');
    if (body.test(t) && !hot.test(t)) t = t.replace(VS_HEADN, (m, w, mid, n) => (L === 'fr' || /[.,]/.test(n) || /(?:graus|degrees|grados|degr[ée]s)$/i.test(m)) && +n.replace(',', '.') >= 30 && +n.replace(',', '.') <= 55 ? (L === 'fr' && /t[êe]te/i.test(w) ? 'périmètre crânien ' : w + mid) + n + ' cm' : m);
    t = t.replace(VS_CON, '$1' + sep + '$2'); const ill = body.test(t) && hot.test(t) && !/per[ií]m|p[ée]rim|circ|tour de/i.test(t), ctx = VS_CTX.test(t) || ill, no = !ill && VS_NOTC.test(t), milky = VS_MILKY.test(t);
    if (ctx || !no && !milky) t = t.replace(VS_DEC, (m, a, b, off, all) => !ill && new RegExp(body.source + '[^.;]{0,30}$', 'iu').test(all.slice(0, off)) ? m : a + sep + b);
    if (!no && (!hot.test(t) || ill) && !milky && !new RegExp('(?<![\\p{L}])' + VS_DEG[L] + '(?![\\p{L}])', 'iu').test(t)) {
      t = t.replace(/(?<![\d.,:/])(3[4-9]|4[0-2])[.,](\d)(?![\d]|[.,:]\d)(?! ?(?:kg|g|ml|cm|quil|kil|min|h|h\p{L}+|%|euros|got|graus|deg|gra)(?![\p{L}]))/giu, (m, a, b) => a + sep + b + deg);
      t = t.replace(VS_INT, m => m + deg); }
    else if (!no && !milky && L === 'fr') t = t.replace(VS_INT, m => /degr/i.test(t) ? m : m + deg);
  }
  t = t.replace(/(?<![\d.,:/])(3[4-9]|4[0-2]) (?=\1[.,]\d (?:graus|degrees|grados|degr))/g, ''); /* «37 7 non 37,4», already put right */
  t = t.replace(VS_TWICE, (m, a, mid, b) => VS_TWNO.test(mid) || !VS_TWCORR[L].test(mid) ? m : b + ' '); /* «trinta e sete e nove, não, trinta e sete e dois»: the last one */
  t = t.replace(VS_ATQ, '').replace(VS_KGCM2, (m, a) => a + ', ' + { pt: 'mede', en: 'measures', es: 'mide', fr: 'mesure' }[L] + ' ');
  return t;
}
function vozFix2(t, lang) {
  t = t.replace(/(quilos?) e (cem|cento|duzentos|trezentos|quatrocentos|quinhentos|seiscentos|setecentos|oitocentos|novecentos) e (?=(?:quarenta|cinquenta|sessenta|setenta|\d\d)(?: e \p{L}+)? ?(?:cent[ií]metros|cm))/giu, '$1 e $2 gramas, '); // the grams end where the centimetres begin
  if (!VF_WEIGH.test(t)) return vozFix1(t, lang);
  const L = vfLang(lang), a = L === 'pt' ? t.replace(/(?<![\p{L}])(duz|trez|quatroc|quinh|seisc|setec|oitoc|novec)entas(?![\p{L}])/giu, '$1entos').replace(/(?<![\p{L}])quinhentas(?![\p{L}])/giu, 'quinhentos').replace(/(?<![\p{L}])duas mil(?![\p{L}])/giu, 'dois mil') : t;
  return vozFix1(a.replace(/(?<![\p{L}\d.,:])(\d{1,2}) mil(?: (?:e|y))?(?: (\d{1,3}))? (?=gram[ao]s?(?![\p{L}]))/giu, (m, k, r) => k * 1000 + (r ? +r : 0) + ' '), lang).replace(/(?<![\p{L}\d.,])(?:(\d{1,2}) )?(?:mil|mille|thousand)(?: (?:e|y|and|et))?(?: (\d{1,3}))?(?![\p{L}\d]|[.,]\d)/giu, (m, k, r) => String((k ? +k : 1) * 1000 + (r ? +r : 0)));
}
function vozFix1(text, lang) {
  const L = vfLang(lang), DOM = VF_DOM[L] || VF_DOM.pt, FUN = VF_FUN[L] || VF_FUN.pt, NW = typeof NLU_NUM === 'object' ? (NLU_NUM[L] || NLU_NUM.pt).w : {}, known = w => DOM.has(w) || FUN.has(w) || NW[w] != null;
  VF_GUESS = [];
  let s = String(text || '').slice(0, 6000).replace(/…/g, ' ').replace(/\.{2,}/g, ' ');
  if (L === 'pt' && typeof ptFala === 'function' && !ptFala.off) s = ptFala(s); // the ways of saying of spoken Portuguese (falado.js)
  if (L === 'fr') s = s.replace(/\bet une? (?=(?:autre|deuxi[eè]me|seconde?)\b)/gi, "et l'"); // "une à 8h et une autre à 10h": never 8h01
  // "14h mamou 12 min à esquerda", "10h 38,5 de febre": the hour that opens a piece is an hour, never how long. "2h de sono" is how long
  if (L !== 'en') s = s.replace(/(^|[,;.]\s+)(\d{1,2}\s?h(?:\s?\d{2})?)(?=\s+(?!(?:de|do|da|a|e|y|et|of|seguid\w*|sem|sin|sans|sono|sue[ñn]o|sommeil|para|pour|cada|depois|despu[eé]s|apr[eè]s|antes|avant|mais|m[aá]s|no|na|ao|em|en|au|atr[aá]s)(?![\p{L}]))[\p{L}\d])/giu, (m, p, h) => parseInt(h) < 24 ? `${p}${L === 'es' ? 'a las' : L === 'fr' ? 'à' : 'às'} ${h}` : m);
  // "abriu os olhos às 12h20" is waking up
  s = s.replace({ pt: /\babriu (?:os olhos|o olho|os olhinhos)/gi, en: /\bopened (?:his|her|the|their) eyes\b/gi, es: /\babri[oó] (?:los ojos|los ojitos)/gi, fr: /\ba ouvert (?:les|ses) yeux\b/gi }[L] || /$^/, { pt: 'acordou', en: 'woke up', es: 'se despertó', fr: "s'est réveillé" }[L] || '');
  // "dei às 10h, 5 ml de brufen": one thing given, at that hour
  s = s.replace(/^((?:dei|demos|deu|tomou|gave|took|le di|di|tom[oó]|j['’]ai donn[eé]|donn[eé])(?:-lhe)?\s+(?:[àa]s?|at|a las?)\s*\d{1,2}(?:\s?h\s?\d{0,2}|:\d{2})?(?:\s*[ap]m)?)\s*,\s+(?=\d+(?:[.,]\d+)?\s*(?:ml|mg|gotas?|drops?|gouttes?)\b)/i, '$1 ');
  VF_ASK = false; VF_BOTTLE = null; s = s.replace(L === 'es' ? /\ba partir de (?=las? \d)/gi : L === 'fr' ? /(^|\s)[àa] partir de (?=\d)/gi : /\ba partir d(?=as \d)/gi, L === 'es' ? 'a ' : L === 'fr' ? '$1à ' : 'às§').replace(/às§as /g, 'às '); s = vfTwo(vfDose(vfMg(s, L), L), L);
  s = vfAfter(s, L);
  s = vfDictation(s, L, known);
  // "Ben-u-ron às 7, acho eu", "calpol at 7 I think": a word of doubt at the end of a phrase is not part of any value
  { const H = VF_HEDGE[L]; if (H) s = s.replace(new RegExp('(^|[\\s,;])(?:' + H + ')(?=\\s*(?:[,;.!?]|$))', 'giu'), '$1'); }
  s = s.replace(/\b(o['’]? ?clock)(am|pm)\b/gi, '$1 $2');
  // "did a we", "a we and a poo": the recogniser's "we" for "wee" after an article or "did"
  // French without accents: "je l'ai couche" is "couché" (put to bed), not "couche" (nappy)
  if (L === 'fr') s = s.replace(/\b(l['’ ]ai|l['’ ]a|l['’ ]avons|je l['’ ]?ai) (?:bah |euh |ben )?couch[eé]e?s?(?: couch[eé]e?s?)*\b/gi, "$1 mis au lit");
  // Spanish: "a se poco", "a se 40 minutos" is "hace"; "o sea" is a filler
  // "38,5 o sea 38,9": between two numbers it corrects the first (test version); elsewhere a filler
  // (not after "y": "a las 10 y o sea 5 ml" is the next action, with a filler; nor a time then an amount)
  if (L === 'es') s = s.replace(/\bpues\s*sea\b/gi, 'sea').replace(/(^|\s)o(?:\s+o)+\s+sea\b/gi, '$1o sea'); // "o o sea": the "o" said twice
  if (L === 'es' && typeof NB_ON === 'function' && NB_ON()) s = s.replace(/(\d(?:[.,]\d+)?(?:\s+[^\s\d]+){0,4}?),?\s+o sea,?\s+(?=(?:de\s+|a las\s+|las\s+)?\d)/gi, (m, a, off, all) => /\b(no|digo|perd[oó]n|mejor dicho|quiero decir)\b/i.test(a) || /\b(y|a|las|la|alas|de|sobre|hacia)$/i.test(a.trim()) || /\by\s+[a-zà-ÿ-]{3,}$/i.test(a.trim()) && !/\by\s+(?:media|cuarto|grados|ml|gotas)$/i.test(a.trim()) || /^\d[\d.,]*\s+(?:grados|ml|mls|gotas|g|gramos|kg)\b/i.test(a) && /^(?:a las|las)\s+\d/i.test(all.slice(off + m.length)) || /^(?:de\s+|a las\s+|las\s+)?[\d.,]+\s*(?:ml|mls|gotas|g|gramos|kg)\b/i.test(all.slice(off + m.length)) && !/^\d[\d.,]*\s*(?:ml|mls|gotas|g|gramos|kg)\b/i.test(a) ? m : a + ' no ');
  if (L === 'es') s = s.replace(/\bo sea(?=(?:las?|media|cuarto)\b)/gi, 'o sea ').replace(/\bo sea([a-zà-ÿ]{3,})\b/gi, (m, w) => known(VF_FLAT(w.toLowerCase())) ? 'o sea ' + w : m).replace(/\bdela\b/gi, 'de la').replace(/\bo sea(?: sea)*\b,?/gi, ' ').replace(/\bsemedia\b/gi, 'se media').replace(/\b[ah]?a(?:\s+(?:em|eh+|este|pues|um+))*(?:\s+se)+(?:\s+(?:em|eh+|este|pues|um+))*\s+(?=(?:\S+\s+){0,4}?(?:minu\S*|mi|min|horas?|hora|poco|rato|ratito|nada|cuarto|media)\b|\d)/gi, 'hace ');
  // "à meia-hora", "a dez minutos", "à bocado": the dictation's "à"/"a" for "há" before a time already gone
  // "e mamadas 15 min": the recogniser's plural for one feed (not "duas mamadas", "as mamadas")
  if (L === 'pt') s = s.replace(/(^|\s)(?!(?:\d+|duas|tr[eê]s|quatro|cinco|as|das|nas|muitas|v[aá]rias|umas|poucas)\s)(\S+\s+)mamadas\b/gi, '$1$2mamada');
  // "the ben-u-ron às 9": in Portuguese an "the" on its own before a medicine, a number or a word of a record is "dei"
  if (L === 'pt') s = s.replace(/(^|[\s,;.!?])the(?=\s+([^\s,;.!?]+))/gi, (m, p, nx) => { const w = VF_FLAT(nx.toLowerCase()); return /^\d/.test(w) || DOM.has(w) || /^(ben-?u-?ron|benuron|brufen|paracetamol|ibuprofeno|tylenol|dipirona|vitamina|xarope|gotas?|supositorio|remedio|medicamento|banho|mama|maminha|peito|biberao|mamadeira|leite|sopa|papa|pure)$/.test(w.replace(/[^a-z0-9-]/g, '')) ? p + 'dei' : m; });
  if (L === 'pt') s = s.replace(/(^|\s)é\s+(?=e\s)/gi, '$1'); // "às 3 é e 30": the hesitation before the "e" of the time
  if (L === 'pt') s = s.replace(/\bmeia-hora\b/gi, 'meia hora').replace(/(^|\s)(a|à|há|ha)(tipo|pronto)(?=\s)/gi, '$1$2 $3');
  // stray capitals from the dictation ("Mamou Na Esquerda À Uma Hora"): a known word in capitals is the same word; single letters ("vitamina D") and unknown words (names) stay
  s = s.replace(/(^|[\s,;.])([\p{Lu}][\p{Ll}\p{Lu}]+|À|Às|Á)(?=$|[\s,;.!?])/gu, (m, p, w) => { const lw = w.toLowerCase(); return known(VF_FLAT(lw)) ? p + lw : m; });
  if (L === 'pt') s = s.replace(/(^|[\s,;])([àÀ])\s+uma\s+hora(?=\s+d[ae]\s+(?:manh|tarde|madrug))/gi, '$1às 1:00');
  if (L === 'pt') s = s.replace(/(^|[\s,;])([àÀaA])\s+(?!\S+\s+\S+\s+de\s+dist|\S+\s+de\s+dist)(?=(?:(?:mais ou menos|cerca de|quase|uns|umas)\s+)?(?:(?:uma\s+|um\s+)?(?:meia[\s-]hora|bocado|bocadinho|pouco|pouquinho|pedaço|hora e meia|horas?\b)|(?:\d+|uma|um|duas|dois|tr[eê]s|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|quinze|vinte|trinta|quarenta|cinquenta)\s+(?:minutos?|min|horas?|h)\b))/gi, (m, a) => a + 'há ');
  if (L === 'en') s = s.replace(/\bbreast (fed|feed|feeding)\b/gi, 'breast$1');
  // "ou tipo melhor", "quer tipo dizer", "I uh mean": a filler inside the words of a correction
  s = s.replace(/\b(ou|quer|i|o|je veux)\s+(?:(?:tipo|hum|ahn|é|uh|um|er|like|este|pues|euh|genre)\s+)+(melhor|dizer|mean|sea|dire)\b/gi, '$1 $2');
  // "néàs 17h", "likeat 7": a filler glued to the word before the time
  { const G = { pt: ['né|ne|tipo|hum|ahn|eh|pronto', 'às|as|pelas|pela'], en: ['like|um|uh|er|so', 'at|around|about'], es: ['este|pues|eh', 'a las|las|sobre'], fr: ['genre|euh|ben|bah', 'à|vers'] }[L === 'pt-BR' ? 'pt' : L];
    if (G) s = s.replace(new RegExp('(^|\\s)(' + G[0] + ')(' + G[1] + ')(?=\\s+[\\da-zà-ÿ])', 'gi'), '$1$2 $3').replace(new RegExp('(^|\\s)(' + G[1] + ')(' + G[0] + ')(?=\\s+\\d)', 'gi'), '$1$2 $3'); } // ("asne 17h": the filler after it)
  // "vinte tipo e uma": a filler inside a number in words
  s = s.replace(/([a-zà-ÿ]+)\s+(?:tipo|ahn|hum|né|ne|eh|uh|um|er|euh|genre|este|pues)\s+(e|y|et|and)\s+([a-zà-ÿ]+)/gi, (m, a, j, b) => NW[VF_FLAT(a.toLowerCase())] >= 20 && NW[VF_FLAT(b.replace(/h\d*$/i, '').toLowerCase())] != null && NW[VF_FLAT(b.replace(/h\d*$/i, '').toLowerCase())] < 10 ? a + ' ' + j + ' ' + b : m);
  // "onzeahn", "umml", "quarantegenre": a number in words glued to a filler or to "ml"
  s = s.replace(/[a-zà-ÿ]+/gi, w => { const m = /^([a-zà-ÿ]+?)(ahn|hum|eh|tipo|né|ne|uh|um|er|euh|genre|este|pues|ml|mil)$/i.exec(w); return m && NW[VF_FLAT(m[1].toLowerCase())] != null && !known(VF_FLAT(w.toLowerCase())) ? m[1] + ' ' + m[2] : w; });
  // "emun ml", "ahntrinta": a hesitation glued before a number
  s = s.replace(/[a-zà-ÿ]+/gi, w => { const m = /^(em|eh|um|uh|er|euh|ahn|hum|bah|ben|este|pues|tipo|genre)([a-zà-ÿ]{2,})$/i.exec(w); return m && NW[VF_FLAT(m[2].toLowerCase())] != null && !known(VF_FLAT(w.toLowerCase())) ? m[2] : w; });
  // "unun", "cincocinco": a number word said twice without a pause
  s = s.replace(/[a-zà-ÿ]+/gi, w => { const m = /^([a-zà-ÿ]{2,})\1$/i.exec(w); return m && NW[VF_FLAT(m[1].toLowerCase())] != null && !known(VF_FLAT(w.toLowerCase())) ? m[1] : w; });
  // "ahnml": a hesitation glued before ml; "m er er m l": ml said with hesitations in the middle
  s = s.replace(/\b(ahn|hum|eh|uh|um|er|euh|tipo|genre|este|pues|bah|ben)(ml|mls)\b/gi, (m, a, u) => NW[a.toLowerCase()] != null ? a + ' ' + u : ' ' + u).replace(/\bm(?:\s+(?:er|uh|um|ahn|hum|euh|genre|tipo|este|pues|eh|bah|ben))+\s+(?:m\s+)?l\b/gi, 'm l');
  // "uher", "benhum", "ahnhum": two hesitations glued together by the recogniser
  s = s.replace(/[a-zà-ÿ]+/gi, w => { const f = VF_FLAT(w.toLowerCase()); return f.length >= 4 && /^(?:uh|um|er|erm|hmm|ahn|hum|eh|euh|heu|bah|ben|em)+$/.test(f) && !known(f) ? ' ' : w; }).replace(/ {2,}/g, ' ');
  // "11:five", "13:quinze": the minutes said in words after the colon
  // (never the "e" that joins the next action, "17:quinze e 5 ml", nor an amount, "14h e dois ml")
  s = s.replace(/\b(\d{1,2})(?::|h ?)([a-zà-ÿ]+(?:[- ](?:(?:e|y|et|and) )?(?!(?:e|y|et|and)\b)[a-zà-ÿ]+)?)\b(?!\s*(?:ml|mls|m l|mil|mililitros?|millilitres?|milliliters?|gotas|gouttes|drops|g|gr|gramas|gramos|grammes|grams|kg|graus|grados|degres|degrees|onzas?|oz|v[ií]rgula|coma|virgule|point|ponto|punto)\b)/gi, (m, h, w, off, all) => { const ws = w.toLowerCase().split(/[- ]/).filter(x => !/^(e|y|et|and)$/.test(x)), val = a => a.reduce((t, x) => t == null || NW[VF_FLAT(x)] == null ? null : t + NW[VF_FLAT(x)], 0); let v = val(ws), rest = ''; const n0 = NW[VF_FLAT(ws[0])], joined = /[- ](?:e|y|et|and) /i.test(w) || /-/.test(w); if (v != null && ws.length > 1 && (!(n0 >= 20 && n0 % 10 === 0 && NW[VF_FLAT(ws[1])] < 10 || joined && n0 >= 20) || NW[VF_FLAT(ws[1])] >= 10)) v = null; /* ("twenty and thirty" is not 50) */ if (v == null && ws.length > 1 && !(/^(?:horas?|horinhas?|horitas?|hours?|heures?|h|min\w*|dias?|days?|jours?)$/.test(VF_FLAT(ws[1])))) /* ("13h uma hora" is how long, and not 13h01) */ { v = val(ws.slice(0, 1)); rest = w.slice(ws[0].length); } // (the tens of an amount said after the time, "às 13h e trinta e nove graus", "vers 11h et trente-sept degrés": not minutes)
    // ("15h e trinta e oito vírgula seis", "11h et trente-neuf virgule trois": the tens start a decimal value, not the minutes)
    const lw = w.toLowerCase().split(/[- ]/).pop(), after0 = all.slice(off + m.length), after = after0.replace(/^(?:\s+(?:bah|ben|euh|heu|genre|hum|tipo|ahn|eh|uh|um|er|este|pues|like|n[eé]))+(?=\s)/i, '').replace(new RegExp('^\\s+' + lw + '\\b', 'i'), '');
    if (/^(?:-[a-zà-ÿ]+|\s+(?:e|y|et|and)\s+[a-zà-ÿ]+)?(?:\s+(?:bah|ben|euh|heu|genre|hum|tipo|ahn|eh|uh|um|er|este|pues|like|n[eé]))*\s+(?:v[ií]rgula|coma|virgule|point|ponto|punto)\b/i.test(after)) return m;
    if (after !== after0 && /^\s*(?:ml|mls|m l|emele|mil|mililitros?|millilitres?|gotas|gouttes|drops|graus|grados|degr[eé]s|degrees)\b/i.test(after)) return m; // ("13:trinta e quatro quatro ml": the last number said twice is the amount)
    const un = after.match(/^(?:\s+(?:e|y|et|and)\s+|-)([a-zà-ÿ]+)(?:\s+(?:v[ií]rgula|coma|virgule|point|ponto|punto)\s+[a-zà-ÿ\d]+)?\s+(?:graus|grados|degr[eé]s|degrees|ml|mls|mililitros?|millilitres?|gotas|gouttes|drops)\b/i);
    if (v != null && !rest && v >= 20 && v % 10 === 0 && un && NW[VF_FLAT(un[1].toLowerCase())] != null && NW[VF_FLAT(un[1].toLowerCase())] < 10) return m;
    return v != null && v < 60 && v > 0 ? h + ':' + String(v).padStart(2, '0') + rest : m; });
  // "5h et quart", "6 heures et demie": one clock time, so the "et" inside it is not a joining word
  // ("douze heures ben et genre quart": the hesitations inside the clock time, said in words, go)
  if (L === 'fr') s = s.replace(/\b(heures?|h)((?: (?:ben|bah|euh|heu|genre|hum|hein))+)? et(?: (?:ben|bah|euh|heu|genre|hum|hein))+ (quart|demie?)\b/gi, '$1 et $3').replace(/\b(heures?)(?: (?:ben|bah|euh|heu|genre|hum|hein))+ et (quart|demie?)\b/gi, '$1 et $2');
  if (L === 'fr') s = s.replace(/\b(\d{1,2}) ?(?:h|heures?)(?: (?:ben|bah|euh|heu|genre|hum|hein))* et(?: (?:ben|bah|euh|heu|genre|hum|hein))* (quart|demie?)\b/gi, (m, h, q) => h + 'h' + (/^q/i.test(q) ? '15' : '30'));
  // "il genre y a 45 minutes": a filler inside "il y a"
  // "heureil ya", "puisil genre y a", "ilya", "yaune": "il y a" glued to its neighbours; "il y a a une heure heure et demie" said twice
  if (L === 'fr') s = s.replace(/\b([a-zà-ÿ]{2,})il(?=\s+(?:(?:genre|euh|bah|ben|hum)\s+)*(?:y\s+a|ya)\b)/gi, '$1 il').replace(/\bilya\b/gi, 'il ya').replace(/\b(il ?y ?a)(une?)\b/gi, '$1 $2').replace(/\b(?:ben|bah|euh)et\b/gi, 'et')
    .replace(/\bil (?:(?:genre|euh|bah|ben|hum)\s+)*y (?:(?:genre|euh|bah|ben|hum)\s+)*a\b/gi, 'il y a').replace(/\bil ya\b/gi, 'il y a').replace(/\b(il y a)(?: (?:il )?y? ?a)+\b/gi, '$1').replace(/\b(il y a)(?: (?:il y a|ilya|il ya))+\b/gi, '$1')
    .replace(/\b(une|1) heures?(?: heures?)+ et demie\b/gi, '$1 heure et demie')
    .replace(/\b([a-zà-ÿ]{3,})je(?= (?:veux|voulais|l['’]ai|lui|l['’]))/gi, (m, a) => /^(?:ne|ma|par|pro|oran|man|na|ran|roug|blan)$/i.test(a) ? m : a + ' je');
  if (L === 'en') s = s.replace(/\bhundred(?: hundred)+\b/gi, 'hundred').replace(/\b(?:just|a bit|shortly|right) after (midnight|noon)\b/gi, '$1');
  // "oitocm", "sietekg": a number in words glued to its unit
  s = s.replace(/\b([a-zà-ÿ]{3,})(cm|kg|ml|min|mins|minutos|minutes|horas|hours|heures)\b/gi, (m, w, u) => NW[VF_FLAT(w.toLowerCase())] != null ? w + ' ' + u : m);
  // "12 minhá três horas", "10 minutoshá pouco": a unit glued to the "há" of the next time
  if (L === 'pt') s = s.replace(/\b(min|mins|minutos?|horas?|ml)(h[aá])(?=\s)/gi, '$1 $2');
  // "àsseis e meia", "àum quarto de hora": "às" glued to the hour, "há" heard as "à" glued to "um"
  if (L === 'pt') s = s.replace(/(^|\s)(às|as|às)(uma|duas|tr[eê]s|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|catorze|quinze|dezasseis|dezesseis|dezassete|dezessete|dezoito|dezanove|dezenove|vinte|\d)/gi, '$1$2 $3').replace(/(^|\s)[àa](um|uma|uns|umas)(?=\s)/gi, '$1há $2');
  if (L === 'en') s = s.replace(/\bhalf (?=half\b(?! (?:an? |one )?hour))/gi, '').replace(/\b(?:oh|o)(one|two|three|four|five|six|seven|eight|nine)(am|pm)?\b/gi, (m, a, b) => 'oh ' + a + (b ? ' ' + b : '')).replace(/\b(\d{1,2}) (?:oh|o) (\d)\b(?!\d)/g, '$1:0$2');
  if (L === 'pt') s = s.replace(/\b([a-zà-ÿ]{3,}[aeiouàáéêíóú])(ha|há)(?= (?:\d|(?:uma?|meia|pouco|bocad\w*|cerca|quase|tipo|mais|dois|duas|tr[eê]s|quatro|cinco|dez|vinte|quinze|trinta|quarenta)\b))/gi, (m, a, h) => /(nh|lh|ch)$/i.test(a + h.slice(0, 1)) ? m : a + ' há');
  if (L === 'en') s = s.replace(/\b(a|did|big|small|little|another) (we|wii)\b(?! (?:are|were|have|had|did|gave|changed|went)\b)/gi, '$1 wee');
  if (L === 'es') s = s.replace(/\bdes\s+pu[eé]s\b/gi, 'después').replace(/(\d+)\s+(?:o\s+)+sea\s*(min\w*|horas?)\b/gi, '$1 $2');
  // "esq e uerda": a word split with an "e" heard in the middle
  s = s.replace(/\b([a-zà-ÿ]{2,}) (?:e|y|et) ([a-zà-ÿ]{2,})\b/gi, (m, a, b) => { const fa = VF_FLAT(a.toLowerCase()), fb = VF_FLAT(b.toLowerCase()); return !known(fa) && !known(fb) && (DOM.has(fa + fb) || DOM.has(fa + 'e' + fb)) ? (DOM.has(fa + fb) ? a + b : a + 'e' + b) : m; });
  // "aliasna maminha", "digono peito", "aliasda esquerda": the correction glued to the next little word
  s = s.replace(/\b(alias|aliás|digo|mejor dicho|quiero decir|plutot|plutôt|i mean)(na|no|da|do|de|del|a|o|en|el|la|le|au|du|on|the)\b/gi, '$1 $2');
  // "180 m m l", "120 m làs", "70 mlas": the unit "ml" heard in pieces or glued to the next word
  // (after any number, in digits or in words: "sete m m l", "quarante-sept m m m l")
  s = s.replace(/(\d|\b[a-zà-ÿ]+(?:-[a-zà-ÿ]+)*)\s*m\s+(?:m\s+)*l(?=\s|$|[àa]s?\b|[àa]s?\s)/gi, (m, a) => /^\d$/.test(a) || a.toLowerCase().split('-').every(x => NW[VF_FLAT(x)] != null || /^(cento|ciento|cent|hundred|cem)$/i.test(x)) ? a + ' ml ' : m).replace(/(\d\s*)ml(?=(?:as|às|a|à)\s)/gi, '$1ml ').replace(/(\d\s*ml )l?(às|as)\b/gi, '$1$2');
  // "quatorzeh15": an hour in words glued to "h" and its minutes
  s = s.replace(/\b(?:([a-zà-ÿ]+) (?:(?:e|y|et|and) )+)?([a-zà-ÿ]+)h(\d{2})\b/gi, (m, t, w, mm) => { const n = x => NW[VF_FLAT(x.toLowerCase())], v = n(w), tv = t ? n(t) : null; if (v == null) return m; const h = tv >= 20 && tv % 10 === 0 && v < 10 ? tv + v : v; return h <= 24 ? (h === v && t ? m.slice(0, m.length - (w.length + 3)) : '') + h + ':' + mm : m; });
  // punctuation as separate words, except inside numbers and clock times (9,8 · 13:15 · 13h15)
  s = s.replace(/([,;:!?])(?!\d)/g, ' $1 ').replace(/\.(?!\d)/g, ' . ').replace(/(\d)([,:])(?=\D|$)/g, '$1 $2 ');
  let T = s.split(/\s+/).filter(Boolean).map(w => ({ w, f: VF_FLAT(w) }));
  const put = (i, n, w) => T.splice(i, n, ...String(w).split(' ').map(x => ({ w: x, f: VF_FLAT(x), fix: 1 })));
  // 0. words glued by the recogniser to a hesitation or to the next word: "nefaz", "horasné", "tipone", "aveiaha",
  //    "dearroz", "meiasolucou", "ohfive": cut where both halves are known words and one of them is a word of the app
  { const H = { pt: ['ne', 'tipo', 'pronto', 'hum'], en: ['like', 'um', 'uh', 'er', 'oh'], es: ['este', 'pues', 'eh', 'em'], fr: ['euh', 'genre', 'bah', 'ben'] }[L] || [], M0 = VF_MAP[L] || {};
    const NV0 = typeof nluVocab === 'function' ? nluVocab().words : new Set(), LV = typeof LG === 'object' && typeof lgVoc === 'function' && LG[L] ? lgVoc(LG[L]).all : new Set(), NV = { has: x => NV0.has(x) || LV.has(x) || x.length >= 5 && typeof lgKnown === 'function' && LG[L] && lgKnown(LG[L], x) }, GV = VF_GV(lang), TW0 = /^(hace|faz|ha|ilya|ago|digo|alias|perdon|pardon|sobre|hacia|pelas|around|about|vers)$/, ok = x => known(x) || H.includes(x) || M0[x] != null || GV.has(x) || x.length >= 4 && NV.has(x) || TW0.test(x);
    T = T.filter((t, i) => !(i && t.f.length >= 7 && t.f === T[i - 1].f && /^[a-z]+$/.test(t.f) && !known(t.f) && M0[t.f] == null && !GV.has(t.f))); // the same glued word twice
    // "vingt etun", "vinte euma", "veinte yuna": the "and" of a number glued to its unit, too short for the cut below
    for (let i = 1; i < T.length; i++) { const m = /^(e|y|et)(um|uma|un|una|une)$/.exec(T[i].f); if (m && NW[T[i - 1].f] >= 20 && NW[T[i - 1].f] < 100 && NW[T[i - 1].f] % 10 === 0) T.splice(i, 1, { w: T[i].w.slice(0, m[1].length), f: m[1], fix: 1 }, { w: T[i].w.slice(m[1].length), f: m[2], fix: 1 }); }
    for (let i = 0; i < T.length; i++) { const f = T[i].f; if (f.length < 5 || !/^[a-z]+$/.test(f) || known(f) || f.endsWith('s') && known(f.slice(0, -1)) || (VF_PLAIN[L] || VF_PLAIN.pt).has(f) || M0[f] != null || GV.has(f) || L === 'pt' && typeof falaComum === 'function' && falaComum(f)) continue;
      if (T[i + 1] && DOM.has(f + T[i + 1].f) || T[i - 1] && DOM.has(T[i - 1].f + f) || [...DOM].some(d => d.length > f.length && d.startsWith(f))) continue; // "mamade mamadeira": a word started
      let best = null; const tm = /^(meia|media|demie|quarto|cuarto|quart)/.exec(f);
      if (tm && [T[i - 1], T[i - 2]].some(x => x && /^(e|y|et)$/.test(x.f)) && f.length - tm[0].length >= 4) { T.splice(i, 1, { w: T[i].w.slice(0, tm[0].length), f: tm[0], fix: 1 }, { w: T[i].w.slice(tm[0].length), f: f.slice(tm[0].length), fix: 1 }); i++; continue; } // "uma hora e meiasoluçou"
      const actW = x => typeof lgKindW === 'function' && LG[L] && x.length >= 5 && (lgKindW(LG[L], x) || LG[L].noteCue && LG[L].noteCue.test(x));
      for (let p = 2; p <= f.length - 2; p++) { const a = f.slice(0, p), b = f.slice(p); if (actW(a) && b.length >= 4 && /[aeiou]/.test(b)) { const sc = 9 + ({ pt: /(ou|eu|iu)$/, en: /ed$/, es: /[oó]$/, fr: /[eé]$/ }[L] || /$^/).test(a) * 2 + (TW0.test(b) ? 8 : 0); if (!best || sc > best[0]) best = [sc, p]; continue; } // "palrouimenso": a word of an action glued to the next
        if (!(ok(a) || TW0.test(b) && a.length >= 5 && /(ar|er|ir|ou|eu|iu|ado|ido|ada|ida|ed|ing|os|as|es)$/.test(a)) || !ok(b)) continue;
        if (!(DOM.has(a) || DOM.has(b) || NW[a] != null || NW[b] != null || H.includes(a) || H.includes(b) || TW0.test(b) && a.length >= 4 || M0[a] != null || M0[b] != null || (GV.has(a) || NV.has(a)) && (GV.has(b) || NV.has(b)) && Math.min(a.length, b.length) >= 3 || FUN.has(a) && b.length >= 5 && NV.has(b))) continue;
        if (Math.max(a.length, b.length) < 3) continue;
        const sc = Math.min(a.length, b.length) + (DOM.has(a) || NW[a] != null ? 2 : 0) + (DOM.has(b) || NW[b] != null ? 2 : 0) + (T[i - 1] && (/^\d/.test(T[i - 1].f) || NW[T[i - 1].f] != null) && /^(min|minutos?|minutes?|horas?|hours?|heures?)$/.test(a) ? (/^(elle|il|on|je|ela|ele|she|he|ella|el)$/.test(b) ? 6 : 3) : 0) + ((TW0.test(b) || /^(desde|depuis|durante|pendant)$/.test(b)) && a.length >= 4 ? 8 : 0); if (!best || sc > best[0]) best = [sc, p]; }
      if (best) { const w = T[i].w, k = best[1] + (w.length - f.length > 0 && VF_FLAT(w.slice(0, best[1])) !== f.slice(0, best[1]) ? 0 : 0); T.splice(i, 1, { w: w.slice(0, k), f: f.slice(0, k), fix: 1 }, { w: w.slice(k), f: f.slice(k), fix: 1 }); i++; } } }
  // 1. hesitations
  const PREP = /^(as|a|da|de|do|das|dos|pelas|ha|com|no|na|nos|nas|um|uma|o|os|meia|at|around|about|the|of|las|la|del|el|sobre|vers|du|le|les|un|une|una)$/;
  T = T.filter((t, i) => !(VF_HES[L] || VF_HES.pt).test(t.f.replace(/[^a-z]/g, '')) && !((VF_HES2[L] || /^$/).test(t.f) && (T[i + 1] && (VF_ART.test(T[i + 1].f) || NW[T[i + 1].f] != null) || T[i - 1] && PREP.test(T[i - 1].f) || T[i - 1] && T[i + 1] && DOM.has(T[i - 1].f) && DOM.has(T[i + 1].f) || L === 'es' && T[i - 1] && /^(se|le|lo|la|me|te|nos|les)$/.test(T[i - 1].f) || T[i - 1] && /^(cm|ml|kg|g|graus|degrees|grados|degres|gotas|drops|gouttes)$/.test(T[i - 1].f) && T[i + 1] && /^[a-z]{3,}$/.test(T[i + 1].f) || T[i - 1] && (/^\d/.test(T[i - 1].f) || NW[T[i - 1].f] != null) && T[i + 1] && /^(ml|mls|cm|kg|g|gotas?|drops?|gouttes?|gramas|grams|gramos|quilos|kilos|minutos?|minutes?|mins?|min|horas?|hours?|heures?|graus|degrees|grados|degres|mililitros?|millilitres?|milliliters?)$/.test(T[i + 1].f) || T[i - 1] && /^(lado|side|cote)$/.test(T[i - 1].f))) && !(L === 'pt' && (t.w === 'é' || t.w === 'e') && T[i - 1] && /^(de|do|da|dos|das|ha|com|no|na|nos|nas|pelas)$/.test(T[i - 1].f) && T[i + 1]) && !(L === 'pt' && t.w === 'é' && T[i + 1] && (VF_ART.test(T[i + 1].f) || NW[T[i + 1].f] != null))
    // "tomou é banho", "foi é dormir": the hesitation between a verb and what it did
    && !(L === 'pt' && t.w === 'é' && T[i - 1] && /^(tomou|deu|dei|fez|teve|foi|esteve|comeu|bebeu|mudei|tirei|mamou|ficou|vomitou|bolsou)$/.test(T[i - 1].f) && T[i + 1] && /^[a-z]{3,}$/.test(T[i + 1].f))
    // "uma é sesta", "é é", "38,2 é graus": the hesitation "é" between an article or a number and its noun
    && !(L === 'pt' && t.w === 'é' && (T[i - 1] && /^(min|minutos?|horas?|h|meia|quarto)$/.test(T[i - 1].f) && T.slice(Math.max(0, i - 6), i).some(x => /^(ha|faz|as|pelas|pela)$/.test(x.f)) && T[i + 1] && /^[a-z]{3,}$/.test(T[i + 1].f) && !/^(que|quando|isso|isto)$/.test(T[i + 1].f) || T[i + 1] && T[i + 1].w === 'é' || T[i - 1] && T[i - 1].w === 'é' || T[i - 1] && /^(um|uma|uns|umas|o|a|os|as|\d+([.,]\d+)?)$/.test(T[i - 1].f) && T[i + 1] && /^[a-z]{3,}$/.test(T[i + 1].f) && DOM.has(T[i + 1].f)))
    // "4 ml é de brufen", "36,9 e de febre", "cento e oitenta é ml": the hesitation between a quantity and its unit or "de"
    && !(L === 'pt' && /^(é|e)$/.test(t.w) && T[i - 1] && (/^(\d+([.,]\d+)?|ml|mililitros|gotas|graus)$/.test(T[i - 1].f) || NW[T[i - 1].f] != null) && T[i + 1] && /^(de|ml|mililitros|graus)$/.test(T[i + 1].f) && !(T[i + 2] && /^(seguida|novo|manha|tarde|noite|madrugada)$/.test(T[i + 2].f)))
    // "às doze tipo e 5": the filler inside a spoken clock time
    && !((VF_HES2[L] || /^$/).test(t.f) && T[i - 1] && (/^\d/.test(T[i - 1].f) || NW[T[i - 1].f] != null || /^(horas?|hours?|heures?)$/.test(T[i - 1].f) && T[i + 2] && /^(meia|half|media|demie?|\d+)$/.test(T[i + 2].f)) && T[i + 1] && /^(e|y|et|and|da|de|del|du)$/.test(T[i + 1].f)));
  // "estavaestava", "pesasiete pesasiete": a word said twice without a pause
  for (let i = 0; i < T.length; i++) { const f = T[i].f, h = f.length / 2; if ((f.length >= 6 || f.length === 4 && DOM.has(f.slice(0, 2))) && f.length % 2 === 0 && /^[a-z]+$/.test(f) && f.slice(0, h) === f.slice(h) && !known(f) && !(VF_MAP[L] || {})[f] && known(f.slice(0, h))) put(i, 1, T[i].w.slice(0, T[i].w.length / 2)); }
  // 2. words split in two by the recogniser: "dire ita", "cou che", "co co"
  // "minu tos tos", "minu este tos", "diezminu tos": the tail said again, a filler between the halves, a word glued before
  { const FL = VF_TFILL[L] || VF_TFILL.pt, HS = VF_HES[L] || VF_HES.pt;
    for (let i = 0; i < T.length - 1; i++) { const a = T[i].f; if (!/^[a-z]+$/.test(a) || known(a)) continue; let q = i + 1; while (T[q + 1] && (FL.test(T[q].f) || HS.test(T[q].f)) && !/^(e|y|et|and)$/.test(T[q].w)) q++;
      const b = T[q].f; if (!/^[a-z]+$/.test(b) || known(b) && q === i + 1) continue; let e = q + 1; while (T[e] && T[e].f === b) e++;
      if (DOM.has(a + b) && (q > i + 1 || e > q + 1)) { put(i, e - i, T[i].w + T[q].w); continue; }
      if (!DOM.has(a + b)) for (let p = 2; p <= a.length - 2; p++) { const a1 = a.slice(0, p), a2 = a.slice(p); if (known(a1) && DOM.has(a2 + b) && !known(a2)) { put(i, e - i, T[i].w.slice(0, p) + ' ' + T[i].w.slice(p) + T[q].w); break; } } } }
  // "na mama es e querda": the halves with an "e" heard between them
  for (let i = 0; i + 2 < T.length; i++) if (/^[a-z]+$/.test(T[i].f) && /^(e|y|et|and)$/i.test(T[i + 1].w) && /^[a-z]{3,}$/.test(T[i + 2].f) && !known(T[i + 2].f) && !known(T[i].f + ' ') && DOM.has(T[i].f + T[i + 2].f) && !DOM.has(T[i].f)) put(i, 3, T[i].w + T[i + 2].w);
  for (let i = 0; i < T.length - 1; i++) { const a = T[i].f, b = T[i + 1].f, j = a + b;
    // "mama deirade": split, with the little word after it glued on
    { let done = false; if (/^[a-z]+$/.test(a + b) && !DOM.has(a + b) && !known(b)) for (let k = b.length - 2; k >= 2 && (k >= b.length - 3 || b.length - k <= 8); k--) if (k > 0 && DOM.has(a + b.slice(0, k)) && (FUN.has(b.slice(k)) || b.length - k >= 4 && known(b.slice(k))) && !(DOM.has(a) && DOM.has(b.slice(0, k)))) { put(i, 2, T[i].w + T[i + 1].w.slice(0, k) + ' ' + T[i + 1].w.slice(k)); done = true; break; } if (done) continue; }
    if (/^[a-z]+$/.test(a + b) && DOM.has(j) && !(DOM.has(a) && DOM.has(b)) && !(FUN.has(a) && DOM.has(b)) && !(FUN.has(a) && FUN.has(b) && VF_NOON.test(j)) && !(DOM.has(a) && FUN.has(b) && T[i + 2] && (/^\d/.test(T[i + 2].f) || NW[T[i + 2].f] != null || DOM.has(T[i + 2].f)))) put(i, 2, T[i].w + T[i + 1].w); else if (/^[a-z]+$/.test(a + b) && DOM.has(j) && FUN.has(a) && !known(b)) put(i, 2, T[i].w + T[i + 1].w); }
  // 3. known misrecognitions and two-word ones
  const M = VF_MAP[L] || {};
  for (let i = 0; i < T.length; i++) {
    const f = T[i].f, nx = T[i + 1] && T[i + 1].f, pv0 = T[i - 1] && T[i - 1].f, FL = VF_TFILL[L] || VF_TFILL.pt, pv = pv0 && f === 'mil' && FL.test(pv0) ? (q => { while (q > 0 && FL.test(T[q].f)) q--; return /^\d+([.,]\d+)?$/.test(T[q].f) || /^\d{1,2}:\d\d$/.test(T[q].f) || NW[T[q].f] != null || /^[a-z]+(-[a-z]+)+$/.test(T[q].f) && T[q].f.split('-').every(x => NW[x] != null) ? T[q].f : pv0; })(i - 1) : pv0; // ("2,5 genre mil", "cinco tipo tipo mil": fillers between)
    if (M[f] && !(L === 'fr' && /^saint?$/.test(f) && !/^(au|le|du)$/.test(pv || ''))) { put(i, 1, M[f]); continue; }
    if (f === 'mil' && pv && (/^\d+$/.test(pv) || /^\d{1,2}:\d\d$/.test(pv) || /^\d+[.,]\d+$/.test(pv) || NW[pv] != null && (!nx || !/^(e|y|et|and)$/.test(nx) && NW[nx] == null || /^(e|y|et|and)$/.test(nx) && !T[i + 2]) || /^[a-z]+(-[a-z]+)+$/.test(pv) && pv.split('-').every(x => NW[x] != null)) && !(nx && /^\d/.test(nx))) { put(i, 1, 'ml'); continue; }
    if (L === 'fr' && /^couch[ée]e?s?$/i.test(T[i].w) && /é/i.test(T[i].w)) { if (pv === 'lit' && T[i - 1].fix) { T.splice(i, 1); i--; continue; } put(i, 1, 'mis au lit'); i += 2; continue; }
    if (L === 'fr' && f === 'il' && nx === 'ya') { put(i, 2, 'il y a'); continue; }
    if (L === 'es' && f === 'a' && nx === 'se' && T[i + 2] && /^(\d|un|una|media|dos|tres|unos)/.test(T[i + 2].f)) { put(i, 2, 'hace'); continue; }
    if (L === 'es' && f === 'mama' && (nx && /^(del|de|en|\d|durante|unos|un|bien|poco)$/.test(nx) || pv && /^(bebe|nino|nina|ya|se)$/.test(pv))) { put(i, 1, 'mamó'); continue; }
  }
  // a word started and then said whole: "mamade mamadeira", "tempera temperatura"
  for (let i = T.length - 2; i >= 0; i--) { const a = T[i].f, b = T[i + 1].f; if (a.length >= 4 && /^[a-z]+$/.test(a) && b.length > a.length && b.startsWith(a) && !known(a)) T.splice(i, 1); }
  // 4. glued words: "fezcocó", "coucheavec"
  for (let i = 0; i < T.length; i++) {
    const f = T[i].f; if (f.length < 5 || !/^[a-z]+$/.test(f) || known(f) || f.endsWith('s') && known(f.slice(0, -1)) || M[f]) continue;
    let best = null;
    for (let k = 2; k <= f.length - 2; k++) { const a = f.slice(0, k), b = f.slice(k), ok = x => known(x) || M[x] && known(M[x].split(' ')[0]); if (ok(a) && ok(b) && (DOM.has(a) || DOM.has(b) || DOM.has(M[a]) || DOM.has(M[b]) || L === 'es' && f === 'alas')) { const sc = Math.max(a.length, b.length); if (!best || sc > best[0]) best = [sc, k]; } }
    if (best) { const w = T[i].w, k = best[1], m = x => known(x.toLowerCase()) || !M[x.toLowerCase()] ? x : M[x.toLowerCase()]; put(i, 1, m(w.slice(0, k)) + ' ' + m(w.slice(k))); i++; }
  }
  // 4b. a number in words glued to the hour mark: "quinzeh50", "duas:30", "catorzeh"
  for (let i = 0; i < T.length; i++) { const m = /^([a-z]+)(h|:)(\d{0,2})$/.exec(T[i].f); if (m && NW[m[1]] != null) put(i, 1, m[1] + ' ' + (m[2] === ':' ? ':' + m[3] : 'h' + m[3])); const a = /^([a-z-]+?)(am|pm)$/.exec(T[i].f); if (L === 'en' && a && NW[a[1].split('-').pop()] != null) put(i, 1, a[1] + ' ' + a[2]); const u = /^(\d+(?:[.,]\d+)?)(ml|kg|cm|oz|g)$/i.exec(T[i].w); if (u) put(i, 1, u[1] + ' ' + u[2]); const hh = /^(heures?|horas?|hours?|h)(\d{2})$/.exec(T[i].f); if (hh) put(i, 1, hh[1] + ' ' + hh[2]); }
  // 4c. a number in words glued to ml: "cent quatre-vingtsml", "one hundred and fiftyml"
  for (let i = 0; i < T.length; i++) { const m = /^([a-z-]+?)(ml)$/.exec(T[i].f); if (m && m[1].split('-').every(x => NW[x] != null || NW[x.replace(/s$/, '')] != null)) put(i, 1, T[i].w.slice(0, -2) + ' ml'); }
  // 5. the same word twice in a row
  T = T.filter((t, i) => !(i && /^[a-z]+(-[a-z]+)*$/.test(t.f) && t.f === T[i - 1].f && !(/^(uma|una|une|one)$/.test(t.f) && T[i - 2] && /^(la|a|as|at|around|vers|pela|sobre)$/.test(T[i - 2].f) && !(T[i - 3] && T[i - 3].f === 'y') && !T.slice(i + 2, i + 7).some(x => /^(matin|soir|nuit|madrugada|manha|tarde|noite|manana|noche|morning|evening|night|am|pm)$/.test(x.f)) && T[i + 1] && /^(horas?|heures?|hours?)$/.test(T[i + 1].f)) && !(L === 'en' && NW[t.f] != null && !(T[i + 1] && /^(hundred|thousand)$/.test(T[i + 1].f)) && !(T[i + 1] && /^(g|grams?|ml|mls|millilit\w*|ounces?|oz|drops?)$/.test(T[i + 1].f) && !(T[i - 2] && /^(at|around|about|by)$/.test(T[i - 2].f))) && !(NW[t.f] >= 20 && NW[t.f] % 10 === 0 && !(T[i + 1] && (NW[T[i + 1].f] != null || /^\d/.test(T[i + 1].f))))) && !(VF_TWICE[L] && VF_TWICE[L].test(t.f) && !(/^(e|y|et|and)$/.test(t.f) && T[i - 2] && T[i + 1] && (NW[T[i - 2].f] != null || /^\d+$/.test(T[i - 2].f)) && (NW[T[i + 1].f] != null || /^\d+$/.test(T[i + 1].f)))) && !(L === 'en' && t.f === 'half') && !(/^(meia|media|demie)$/.test(t.f) && T[i - 2] && /^(e|y|et)$/.test(T[i - 2].f) && T[i + 1] && /^(hora|heure)$/.test(T[i + 1].f)) && !(/^(hora|horas|hour|heure)$/.test(t.f) && T[i + 1] && /^(e|y|et|and)$/.test(T[i + 1].f) && T[i + 2] && (/^(meia|media|demie|half|um|uma|un|une|a)$/.test(T[i + 2].f) || NW[T[i + 2].f] != null || /^\d/.test(T[i + 2].f)) && T[i - 2] && (/^(meia|media|half|\d+)$/.test(T[i - 2].f) && T[i - 2].f !== '1' || /^(uma|um|una|une|an|1)$/.test(T[i - 2].f) && T[i - 4] && /^(de|of|du)$/.test(T[i - 4].f)) && T[i - 3] && /^(ha|faz|hace|a)$/.test(T[i - 3].f)))); // "meia hora hora e meia": half an hour ago, an hour and a half long; "at ten ten" is 10:10; "an hour and a half half an hour ago"; "o bebé bebe" is a noun and a verb
  // "du sein saint gauche": a word the app does not know, said right after one of its own that sounds almost the same, is that word said twice
  { const lev = (a, b) => { const d = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; };
    T = T.filter((t, i) => !(i && /^[a-z]{4,}$/.test(t.f) && /^[a-z]{4,}$/.test(T[i - 1].f) && !known(t.f) && DOM.has(T[i - 1].f) && t.f[0] === T[i - 1].f[0] && lev(t.f, T[i - 1].f) <= 2 && NW[t.f] == null)); }
  // two words twice: "extraí cento extraí cento e trinta", "pesa siete pesa siete"
  for (let i = 0; i + 3 < T.length; i++) if (/^[a-z]+$/.test(T[i].f) && /^[a-z]+$/.test(T[i + 1].f) && T[i].f === T[i + 2].f && T[i + 1].f === T[i + 3].f && !(typeof lgTwoActs === 'function' && lgTwoActs(lgL(), T.map(x => x.w), i, 2)) && NW[T[i].f] == null && !/^(horas?|hours?|minutos?|minutes?|mins?|heures?|half|meia|media|demi)$/.test(T[i + 1].f) && !(T[i + 4] && /^(ago|atras)$/.test(T[i + 4].f)) && !(/^(e|y|et|and)$/.test(T[i].f) && NW[T[i + 1].f] != null && T[i + 4] && /^(e|y|et|and)$/.test(T[i + 4].f) && T[i + 5] && NW[T[i + 5].f] != null) && !(/^(e|y|et|and)$/.test(T[i].f) && NW[T[i + 1].f] != null && T[i + 4] && /^(ml|mls|mililitros?|millilitres?|gotas|gouttes|drops|g|gramas|gramos|grammes|grams|graus|grados|degres|degrees)$/.test(T[i + 4].f)) && !(NW[T[i + 1].f] != null && (VF_TPREP[L] || VF_TPREP.pt).concat(['pelas', 'at', 'around', 'vers', 'sobre', 'las']).includes(T[i].f) && T[i + 4] && (/^(e|y|et|and)$/.test(T[i + 4].f) || NW[T[i + 4].f] != null || /^\d/.test(T[i + 4].f)))) { T.splice(i + 2, 2); i--; } // "às quatro às quatro e 45": two times
  // "around eleven eleven 20": the hour said twice before its minutes
  { const TP0 = VF_TPREP[L] || VF_TPREP.pt, nm = x => x && (NW[x.f] != null || /^\d+$/.test(x.f));
    for (let i = 0; i + 3 < T.length; i++) if (TP0.includes(T[i].f) && nm(T[i + 1]) && T[i + 1].f === T[i + 2].f && nm(T[i + 3]) && (NW[T[i + 3].f] != null ? NW[T[i + 3].f] : +T[i + 3].f) >= 10) T.splice(i + 2, 1);
    // "around ten ten": ten past ten, or "ten" said twice: the time is shown in yellow
    for (let i = 0; i + 2 < T.length; i++) { const v = T[i + 1] && (NW[T[i + 1].f] != null ? NW[T[i + 1].f] : +T[i + 1].f); if (TP0.concat(['pelas', 'las', 'vers']).includes(T[i].f) && nm(T[i + 1]) && T[i + 1].f === T[i + 2].f && v >= 1 && v <= 12 && !nm(T[i + 3]) && !(T[i + 3] && /^(e|y|et|and)$/.test(T[i + 3].f) && nm(T[i + 4]))) VF_GUESS.push({ f: 'tm', v: [v, v] }); } }
  // "das duas há duas há 3 horas": a word and "há" said twice
  for (let i = 0; i + 3 < T.length; i++) if (/^(ha|hace)$/.test(T[i + 1].f) && T[i].f === T[i + 2].f && T[i + 1].f === T[i + 3].f) { T.splice(i + 2, 2); i--; }
  // "leite tipo do peito", "leite é do peito": a filler before "de"/"do" that joins two words
  // "a temperatura estava é nos 38": an "é" after "estava" is a filler
  if (L === 'pt') T = T.filter((t, i) => !(t.w === 'é' && T[i - 1] && /^(estava|esta|tava|ta|esteve|ficou|era)$/.test(T[i - 1].f) && T[i + 1]));
  // "temperatura e de 39", "fralda é de cocó": a filler between a word and the "de" of what it has
  if (L === 'pt') for (let i = 1; i + 2 < T.length; i++) if (DOM.has(T[i - 1].f) && /^(e|é|tipo)$/i.test(T[i].w)) { let k = i; while (k < T.length - 1 && /^(e|é|tipo)$/i.test(T[k].w)) k++; if (/^(de|do|da)$/.test(T[k].f) && T[k + 1] && (/^\d/.test(T[k + 1].f) || NW[T[k + 1].f] != null || DOM.has(T[k + 1].f) && !/^(manha|tarde|noite|madrugada|seguida|novo)$/.test(T[k + 1].f))) T.splice(i, k - i); }
  // "está com o e nariz a pingar": an "e" heard after an article
  // (not "à uma e amarelo às 3": "uma" is the hour there)
  if (L === 'pt') T = T.filter((t, i) => !(/^[eé]$/.test(t.w) && T[i - 1] && /^(o|a|os|um|uma|do|da|no|na)$/.test(T[i - 1].w) && !(/^(um|uma)$/.test(T[i - 1].f) && T[i - 2] && /^(a|as|pelas|pela|pra|para|ate|desde|depois)$/.test(T[i - 2].f)) && T[i + 1] && /^[a-z]{3,}$/.test(T[i + 1].f) && NW[T[i + 1].f] == null && !/^(meia|pouco|bocado)$/.test(T[i + 1].f)));
  // "tomou e um biberão": an "e" heard between the verb and what it took
  if (L === 'pt') T = T.filter((t, i) => !(/^[eé]$/.test(t.w) && T[i - 1] && /^(tomou|bebeu|deu|dei|fez|teve|tem|comeu|tirei|extrai|mudei|troquei|pesa|mede)$/.test(T[i - 1].f) && T[i + 1] && (VF_ART.test(T[i + 1].f) || /^\d/.test(T[i + 1].f) || NW[T[i + 1].f] != null)));
  for (let i = 1; i + 1 < T.length; i++) if (/^(leite|leche|lait)$/.test(T[i - 1].f)) { let k = i; while (k < T.length - 1 && /^(e|é|tipo|eh|este|euh|y)$/i.test(T[k].w)) k++; if (k > i && /^(de|do|da|del|du|materno|maternal|maternel|materna)$/.test(T[k].f)) T.splice(i, k - i); }
  if (L === 'pt') T = T.filter((t, i) => !((t.f === 'tipo' || t.w === 'é') && i > 0 && T[i + 1] && /^(de|do|da|dos|das)$/.test(T[i + 1].f) && !/^(que|o|a|isto|isso|ele|ela)$/.test(T[i - 1].f)));
  // "at 2 twenty one hour", "at 12 twenty fifteen minutes": the tens are the clock's minutes, the next number is how long
  if (L === 'en') for (let i = 0; i + 4 < T.length; i++) { const h = /^\d+$/.test(T[i + 1].f) ? +T[i + 1].f : NW[T[i + 1].f], tens = NW[T[i + 2].f];
    if (/^(at|around|about|by)$/.test(T[i].f) && h >= 1 && h <= 12 && [20, 30, 40, 50].includes(tens) && (NW[T[i + 3].f] != null || /^\d+$/.test(T[i + 3].f)) && /^(hours?|minutes?|mins?|min)$/.test(T[i + 4].f)) { const v = NW[T[i + 3].f] != null ? NW[T[i + 3].f] : +T[i + 3].f; if (/^hour/.test(T[i + 4].f) ? v >= 1 && v <= 9 : v >= 10) put(i + 1, 2, h + ':' + tens); } }
  // 6b. the words of a time said apart, glued or with fillers inside:
  //   "hauma hora", "asvinte e uma", "àstrês" (the preposition glued to the number);
  //   "às e 7 e 45", "a e uma e 15" (an "e" heard after the preposition);
  //   "há 45 tipo minutos", "às 3 é e 30" (a filler inside the time).
  {
    const TP = VF_TPREP[L] || VF_TPREP.pt, num = f => f != null && (/^\d/.test(f) || NW[f] != null || /^[a-z]+(-[a-z]+)+$/.test(f) && f.split('-').every(x => NW[x] != null)), UNITW = /^(minutos?|min|horas?|h|minutes?|hours?|mins?|heures?)$/;
    for (let i = 0; i < T.length; i++) { const f = T[i].f; if (known(f) || f.length < 4 || !/^[a-z]+$/.test(f)) continue;
      for (const p of TP) if (f.startsWith(p) && (NW[f.slice(p.length)] != null || /h$/.test(f) && NW[f.slice(p.length, -1)] != null || L === 'pt' && /^(meia|bocado|bocadinho|pouco|pouquinho)$/.test(f.slice(p.length))) && f.length - p.length >= 2) { const k = T[i].w.length - (f.length - p.length), r = f.slice(p.length); put(i, 1, T[i].w.slice(0, k) + ' ' + (NW[r] == null && /h$/.test(r) ? NW[r.slice(0, -1)] + 'h' : T[i].w.slice(k))); break; } }
    for (let i = 0; i + 2 < T.length; i++) if (TP.includes(T[i].f) && /^(e|y|et|and)$/.test(T[i + 1].f) && T[i + 1].w !== '&' && num(T[i + 2].f)) T.splice(i + 1, 1);
    // "200 e g de papa": an "e" heard between a number and its unit
    for (let i = 1; i + 1 < T.length; i++) if (/^(e|y|et|and)$/i.test(T[i].w) && /^\d/.test(T[i - 1].f) && /^(ml|mls|g|gr|gramas|gramos|grams|grammes|gotas|gouttes|drops)$/.test(T[i + 1].f)) { T.splice(i, 1); i--; }
    const FILL = VF_TFILL[L] || VF_TFILL.pt;
    const AND = x => /^(e|y|et|and)$/i.test(x.w);
    for (let i = 1; i + 1 < T.length; i++) { if (!FILL.test(T[i].f) || AND(T[i])) continue; let a = i - 1, b = i + 1; while (b < T.length - 1 && FILL.test(T[b].f) && !AND(T[b])) b++;
      const PART = /^(quarto|cuarto|quart|quarter|meia|media|demie|half)$/, AFT = x => x && (num(x.f) || PART.test(x.f) || UNITW.test(x.f) || /^(ml|mililitros?|millilitres?|milliliters?|cl|gotas|gouttes|drops)$/.test(x.f));
      const left = num(T[a].f) || TP.includes(T[a].f) || PART.test(T[a].f) || /^(horas?|hours?|heures?)$/.test(T[a].f) && T[a - 1] && num(T[a - 1].f), right = num(T[b].f) || UNITW.test(T[b].f) || num(T[a].f) && /^(ml|mls|g|gr|gramas|gramos|grams|grammes|gotas|gouttes|drops)$/.test(T[b].f) || /^(e|y|et|and)$/.test(T[b].f) && AFT(T[b + 1]) || PART.test(T[a].f) && /^(de|d|of)$/.test(T[b].f) && [T[b + 1], T[b + 2]].some(x => x && /^(horas?|hours?|heures?|hora)$/.test(x.f));
      if (left && right && (num(T[a].f) || num(T[b].f) || !num(T[a].f) && !TP.includes(T[a].f))) { T.splice(i, b - i); i--; continue; }
      // "las 2 y este cuarto", "5 et euh demie": a filler between "and" and the minutes
      if (AND(T[a]) && T[a - 1] && num(T[a - 1].f) && (num(T[b].f) || /^(cuarto|media|meia|quart|demie|quarter|half)$/.test(T[b].f))) { T.splice(i, b - i); i--; } }
  }
  // 6. "à/a meia hora", "a 20 minutos" (the recogniser cannot hear "há"): a time ago; "à uma hora" stays a clock time
  if (L === 'pt') for (let i = 0; i < T.length - 1; i++) if (T[i].f === 'a' && !(T[i - 1] && /^(de|durante|para)$/.test(T[i - 1].f))) {
    const a = T[i + 1].f, b = T[i + 2] && T[i + 2].f;
    let q = i + 1; if (NW[a] != null && !/^(uma|um)$/.test(a)) while (T[q + 1] && /^(e)$/.test(T[q + 1].f) && T[q + 2] && NW[T[q + 2].f] != null) q += 2;
    const bq = T[q + 1] && T[q + 1].f;
    if (a === 'meia' && b === 'hora' || /^\d+$/.test(a) && b && /^(min|minutos?|horas)$/.test(b) || a === 'um' && b === 'quarto' || /^(duas|dois|tres|quatro|cinco|dez|vinte|trinta|quinze)$/.test(a) && b && /^(minutos|horas)$/.test(b) || NW[a] != null && !/^(uma|um)$/.test(a) && bq && /^(minutos?|min)$/.test(bq)) put(i, 1, 'há');
  }
  // "às nove e quarenta e quatro ml": after a clock hour, the tens are its minutes and the units the amount (4 ml at 9:40,
  // not 44 ml at 9): the units are written as a digit so the two are not read as one number
  // ("at one twenty and four ml": the same with no "e" between the hour and its minutes)
  { const W7 = (NLU_NUM[L] || NLU_NUM.pt).w, TP7 = VF_TPREP[L] || VF_TPREP.pt, J7 = /^(e|y|et|and)$/;
    for (let i = 0; i + 5 < T.length; i++) { const h = /^\d{1,2}$/.test(T[i + 1].f) ? +T[i + 1].f : W7[T[i + 1].f], k = J7.test(T[i + 2].f) ? i + 3 : i + 2, t = W7[T[k].f], u = T[k + 2] && W7[T[k + 2].f];
      if ((TP7.includes(T[i].f) || /^(las|la)$/.test(T[i].f)) && h >= 1 && h <= 23 && [20, 30, 40, 50].includes(t) && T[k + 1] && J7.test(T[k + 1].f) && u >= 1 && u <= 9 && T[k + 3]) {
        // (either reading may be the right one: the amount is shown in yellow for the person to confirm)
        if (/^(ml|mls|mililitros?|millilitres?|gotas|gouttes|drops)$/.test(T[k + 3].f)) { T[k + 2] = { w: String(u), f: String(u) }; VF_GUESS.push({ f: 'ml', v: u }, { f: 'tm', v: [h, t] }); }
        // ("pelas 10 e trinta e dois vírgula cinco ml": minutes with a decimal do not exist, 10:30 and 2,5 ml)
        else if (/^(virgula|coma|virgule|point)$/.test(T[k + 3].f) && T[k + 4] && W7[T[k + 4].f] != null && W7[T[k + 4].f] < 10 && T[k + 5] && /^(ml|mls|mililitros?|millilitres?)$/.test(T[k + 5].f)) { T[k + 2] = { w: String(u), f: String(u) }; VF_GUESS.push({ f: 'ml', v: u + W7[T[k + 4].f] / 10 }, { f: 'tm', v: [h, t] }); } } } }
  // 7. numbers in words to digits ("cento e vinte" → 120, "trinta e oito vírgula dois" → 38.2); "à uma" is one o'clock
  // "uma gotas", "a drop", "une goutte": one
  // ("vinte e uma gotas" is twenty-one, never "20 e 1 gotas": the "one" that ends a bigger number stays with it)
  // ("20 e uma gotas", "20 e 1 gotas": the recogniser wrote the tens as digits; one number, 21, in yellow. Never after a clock word)
  for (let i = 0; i + 3 < T.length; i++) if (/^[2-9]0$/.test(T[i].f) && /^(e|y|et|and)$/.test(T[i + 1].f) && /^(gotas|gouttes|drops)$/.test(T[i + 3].f) && !(T[i - 1] && ((VF_TPREP[L] || VF_TPREP.pt).includes(T[i - 1].f) || /^(las|la|e|y|et|and|h|horas?|heures?)$/.test(T[i - 1].f)))) {
    const u = /^[1-9]$/.test(T[i + 2].f) ? +T[i + 2].f : /^(uma|um|una|un|une|one)$/.test(T[i + 2].f) ? 1 : NW[T[i + 2].f]; if (u >= 1 && u <= 9) { const v = String(+T[i].f + u); put(i, 3, v); VF_GUESS.push({ f: 'ml', v: +v }); } }
  const tens = q => T[q] && (NW[T[q].f] >= 20 && NW[T[q].f] < 100 && NW[T[q].f] % 10 === 0 || /^[2-9]0$/.test(T[q].f)), ends = q => q > 0 && (tens(q - 1) || q > 1 && /^(e|y|et|and)$/.test(T[q - 1].f) && tens(q - 2));
  // ("noventa e uma gota de vitamina d", in the singular: 90 of what came before, and one drop. In yellow: it may be 91)
  const one = i => /^(gota|drop|goutte|comprimido|tablet|comprime|supositorio|suppositoire|suppository)$/.test(T[i + 1].f);
  for (let i = 0; i < T.length - 1; i++) if (ends(i) && one(i) && /^(uma|um|una|un|une|one)$/.test(T[i].f)) { VF_GUESS.push({ f: 'ml', v: 1 }); }
  for (let i = 0; i < T.length - 1; i++) if ((!ends(i) || one(i)) && /^(uma|um|una|un|une|one)$/.test(T[i].f) && /^(gotas?|drops?|gouttes?|comprimidos?|tablets?|comprimes?|supositorios?|suppositoires?|suppositor(y|ies))$/.test(T[i + 1].f) || L === 'en' && T[i].f === 'a' && /^(drop|tablet|suppository)$/.test(T[i + 1].f)) put(i, 1, '1');
  for (let i = 0; i < T.length - 1; i++) if (/^(as|a|pelas|pela|das|da|ate|desde|at|around|about|from|to|until|till|by|past|las|la|vers)$/.test(T[i].f) && !(L === 'en' && T[i].f === 'a') && /^(uma|um|une|una|one)$/.test(T[i + 1].f) && !(T[i + 2] && /^(hundred|thousand|cent|mil|cem|cento|ciento|mille)$/.test(T[i + 2].f)) && !(T[i + 2] && /^(hour|hora|heure)s?$/.test(T[i + 2].f) && /^(about|around|for|to)$/.test(T[i].f))) put(i + 1, 1, '1');
  // "la siesta de una a dos": from one to two o'clock (never "de una a dos gotas", "de una a dos horas")
  if (L === 'es') for (let i = 0; i + 3 < T.length; i++) if (T[i].f === 'de' && T[i + 1].f === 'una' && T[i + 2].f === 'a' && (/^\d{1,2}$/.test(T[i + 3].f) ? +T[i + 3].f : NW[T[i + 3].f]) <= 12 && !(T[i + 4] && /^(ml|mililitros?|gotas?|horas?|minutos?|min|veces|cucharadas?|onzas?|dias?|semanas?|meses)$/.test(T[i + 4].f))) put(i + 1, 1, '1');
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
  // "à 1 e 50 e da madrugada": an "e" heard between the time and the part of the day
  o = o.replace(/\b(\d{1,2}(?::\d\d)?|meia|media|quarto|cuarto|demie|quart) (?:e|y|et) ((?:da|de la|du) (?:madrugada|manh[aã]|tarde|noite|ma[nñ]ana|noche|matin|soir))\b/gi, '$1 $2');
  // "há meia e hora": an "e" heard inside "meia hora"
  o = o.replace(/\b(meia|media) (?:e|y) (hora)\b/gi, '$1 $2');
  // "at 11 11:05": the hour said before the whole time
  o = o.replace(/\b(\d{1,2}) \1:(\d\d)\b/g, '$1:$2');
  // "pelas 17 h 17 h": the hour said twice
  o = o.replace(/\b(\d{1,2}) ?(h|horas|heures?|hours?) \1 ?\2\b/gi, '$1 $2');
  // 8. spoken durations to minutes, so every way of saying them reads the same
  const D = {
    pt: [[/(?<!(?:^|\s)(?:à|às|a|as|pelas|pela|desde|das|da)\s(?:(?:uma|1) )?)\b(?:(?:uma|1) )?hora e meia\b/gi, '90 min'], [/\b(?:um|1) quarto de hora\b/gi, '15 min'], [/\bmeia hora\b/gi, '30 min'], [/\b(?:uma|1) hora e (\d+)(?![.,]\d)(?! (?:e mei[oa]|graus|de (?:febre|temperatura)|ml|gotas|quilos|cm)\b)(?: min\w*)?\b/gi, (m, a) => +a < 60 ? (60 + +a) + ' min' : m]],
    en: [[/\b(?:an|one|1) hour and a half\b/gi, '90 min'], [/\b(?:one|1) and a half hours?\b/gi, '90 min'], [/\b(?:a|one|1) quarter of an hour\b/gi, '15 min'], [/\bhalf an hour\b/gi, '30 min'], [/\b(?:an|(?<!at |around |about |by )one) hour\b(?! and)/gi, '60 min']],
    es: [[/(?<!(?:^|\s)(?:a|la|las|sobre)\s(?:(?:una|1) )?)\b(?:(?:una|1) )?hora y media\b/gi, '90 min'], [/\b(?:un|1) cuarto de hora\b/gi, '15 min'], [/\bmedia hora\b/gi, '30 min']],
    fr: [[/(?<!(?:^|\s)(?:à|vers|depuis)\s)(?<!(?:^|\s)(?<!y\s)a\s)\b(?:une|1) heure et demie\b/gi, '90 min'], [/\b(?:un|1) quart d.? ?heure\b/gi, '15 min'], [/\b(?:(?:une|1) )?demi-? ?heure\b/gi, '30 min']]
  }[L] || [];
  for (const [re, w] of D) o = o.replace(re, w);
  // "6 e vírgula 7", "38 este coma 4", "8 like point 3", "10 10.8": a hesitation or the whole said again before the decimals
  { const F = '(?:e|é|y|este|tipo|like|eh+|hum+|um+|uh+|er+|euh+|genre|pues|ahn|pronto|bah|ben)', DEC = '(?:coma|virgula|vírgula|point|virgule|ponto|punto)';
    o = o.replace(new RegExp('\\b(\\d+)(?: ' + F + ')*(?: ' + DEC + ')+(?: ' + F + ')*(?: ' + DEC + ')* (\\d+|un|uno|una|um|uma|une|one)\\b', 'gi'), (m, a, b) => a + '.' + (/^\d/.test(b) ? b : '1')).replace(/\b(\d+) \1\.(\d+)\b/g, '$1.$2'); }
  o = o.replace(/\b(\d+) (?:coma|virgula|vírgula|point|virgule|ponto|punto) (?:un|uno|una|um|uma|une|one)\b/gi, '$1.1');
  // "100 e 70 ml": a hundred in words and the rest in digits ("decento e setentaml" mended late)
  o = o.replace(/\b([1-9])00 (?:e|y|and|et) ([1-9]\d?)\b(?! ?(?:h\b|horas?|heures?|hours?|:))/gi, (m, a, b) => String(+a * 100 + +b));
  if (L === 'en') o = o.replace(/\b(\d{1,2}) (?:oh|o) (\d)\b(?!:)/g, '$1:0$2');
  // "12 12 minutes": a number said twice before its unit (not a clock time "às 12 12")
  o = o.replace(/(\S+ )?(\S+ )(\d+) \3 (?=(?:minutes?|mins?|min|minutos?|ml|mililitros?|gotas|drops|gouttes|grados|graus|degrees|degr[eé]s)\b)/gi, (m, a, b, n) => /^(at|around|about|as|às|pelas|las|vers|a|à) $/i.test(b) && !/^(for|durante|pendant|during) $/i.test(a || '') || /^(\d\S*|h|heures?|horas?) $/i.test(b) ? m : /^(e|y|et|and) $/i.test(b) ? (VF_GUESS.push({ f: 'ml', v: +n }), (a || '') + b + n + ' ') : (a || '') + b + n + ' ');
  // (after "e": "and 6 6 ml" is 6 said twice, or the minutes of the time before and then 6: the value is shown in yellow)
  if (L === 'pt') o = o.replace(/(\s)é(?:\s+é)*\s+e(?=\s)/gi, '$1e').replace(/\b(ml|gotas) de (?:e|é) /gi, '$1 de ').replace(/(\S) é (?=(?:há|ha|às|as|pelas|pela)(?:\s|$))/gi, '$1 ').replace(/(\d) é (?=(?:fez|tomou|bebeu|comeu|mamou|dormiu|adormeceu|acordou|esteve|teve|ficou|deu|dei|tirei|extra[ií]|mudei|troquei|vomitou|bolsou|chorou|tossiu|almo[cç]ou|jantou)\b)/gi, '$1 ');
  // "4 ml e ahn de ibuprofeno": the hesitation left between a quantity and "de" once the "ahn" is gone
  if (L === 'pt') o = o.replace(/(\d(?:[.,]\d+)?(?: ?(?:ml|gotas|graus))?) (?:e|é) (de|ml|mililitros?|graus)\b(?! (?:seguida|novo|manh|tarde|noite|madrugada))/gi, '$1 $2');
  // 9. a correction in the middle keeps the second value
  // the hour then an amount: "às 9 e 32 ml", "at 9 32 ml", "à 9 heures 32 ml", "às 9 e 30 e 2 ml" is 32 ml at 9 or 2 ml at 9:30
  // (said in words, the two readings sound the same): whichever was read, its amount and its time are shown in yellow
  // (the words between are only numbers, joining words and the words of the hour, repeated or not: "at 9 9 34 ml", "26 6 ml")
  o.replace(/(?:^|\s)(?:(?:[àa]s?|pelas?|at|around|about|las|vers){1,2}\s+(?:(?:tipo|ahn|hum|ne|né|eh|like|um|uh|er|euh|genre|ben|bah|este|pues|em|o|sea)\s+)*){1,2}(\d{1,2})((?:[\s:-]+(?:\d{1,2}|e|é|y|et|and|o|h|heures?|hours?|[àa]s?|at|las|(?:tipo|ahn|hum|ne|né|eh|like|um|uh|er|euh|genre|ben|bah|este|pues|em)+))*?)[\s-]+(?:ml[a-z]*|gotas|gouttes|drops)\b/gi, (m, h, mid) => {
    const H = +h, D = mid.split(/[\s:-]+/).filter(x => /^\d+$/.test(x)).map(Number); while (D[0] === H) D.shift(); if (!(H >= 1 && H <= 23) || !D.length) return m;
    const T = D.find(x => x > 20 && x < 60 && x % 10) || D.find(x => x >= 20 && x < 60), U = D[D.length - 1]; if (T == null) return m;
    const t = Math.floor(T / 10) * 10, u = T % 10 || (U < 10 ? U : 0); if (!u) return m;
    VF_GUESS.push({ f: 'ml', v: t + u }, { f: 'ml', v: u }, { f: 'tm', v: [H, 0] }, { f: 'tm', v: [H, t] }, { f: 'tm', v: [H, t + u] }); return m; });
  // "40 e g", "90 y ml": an "e" heard between a number and its unit, seen once the numbers in words are digits
  o = o.replace(/(\d)\s+(?:e|y|et|and)\s+(?=(?:ml|mls|g|gr|gramas|gramos|grams|grammes|gotas|gouttes|drops)\b)/gi, '$1 ');
  // "50 o este sea ml": the filler said between a number and its unit, seen only once the other fillers are out
  if (L === 'es') o = o.replace(/(\d(?:[.,]\d+)?)\s+o sea\s+(?=(?:ml|mls|gotas|g|gramos|grados|kg)\b)/gi, '$1 ');
  // (an "o sea" that did not correct anything is a filler: "y dalsy o sea 2,5 ml")
  let oc = vfCorrect(o.replace(/\b(\d{1,2}) \1:(\d\d)\b/g, '$1:$2'), L);
  // "às 13: 34 ml": a colon left without its minutes
  oc = oc.replace(/\b(\d{1,2}):\s+([0-5]\d)\b(?!\s*(?:ml|mls|mililitros?|millilitres?|gotas|gouttes|drops|graus|grados|degr[eé]s|degrees|g|gramas|gramos|grammes|grams|kg)\b)/gi, '$1:$2').replace(/\b(\d{1,2}):(?=\s|$)/g, '$1'); // ("22: 50" is 22:50)
  oc = vfTwo(oc, L); // (once more: the numbers in words are digits only now)
  return L === 'es' ? oc.replace(/\s+o sea\b/gi, '') : oc;
}
// Dictation errors that change the sound of a word, from the real phones: the general shape, never a list of sentences.
function vfDictation(s, L, known) {
  const FAM = VF_FAMILY[L];
  if (FAM && FAM.size && known) s = s.replace(/[\p{L}-]{5,}/gu, w => { const f = VF_FLAT(w); if (FAM.has(f) || known(f)) return w; const hit = [...FAM].find(x => vfNear1(x, f)); if (!hit) return w; VF_GUESS.push({ f: 'word', v: hit }); return hit; });
  // words hidden with asterisks ("deu uma m****"): Android 13+ no longer masks them (SpeechPlugin), older phones do
  const ST = VF_STARS[L] || {};
  s = s.replace(/(^|[\s,;.])([\p{L}])\*{2,}(?=$|[\s,;.!?])/gu, (m, p, c) => { const w = ST[c.toLowerCase()]; if (w) VF_GUESS.push({ f: 'word', v: w }); return p + (w || ''); });
  // absurd quantities of milk: "120.000 litros", "120 mil" → 120 ml, shown as a guess (never saved as it was heard)
  s = s.replace(/\b(\d{2,3})(?:[.,\s]000\b|\s+(?:mil|mille|thousand)\b)(\s+(?:litros?|litres?|liters?|l|ml|mililitros?|millilitres?|milliliters?)\b)?|\b(\d{2,3})\s+(?:litros?|litres?|liters?)\b/gi, (m, a, u, b, off, all) => {
    const v = +(a || b), near = all.slice(Math.max(0, off - 40), off + m.length + 40);
    if (!(v >= 10 && v <= 400) || !VF_MILK.test(near.replace(m, ' '))) return m;
    VF_GUESS.push({ f: 'ml', v }); return v + ' ml';
  });
  if (L === 'pt') {
    s = s
      // "BP 120 ml": "bebeu"
      .replace(/(^|[\s,;.])b\.?\s?p\.?(?=\s+(?:\d|o |um |uns |leite|biber|mais|tudo|cerca))/gi, '$1bebeu')
      // "8 na mão na esquerda": "mamou" before a side
      .replace(/\bna m[aã]o(?=\s+(?:(?:na|no|da|do)\s+)?(?:(?:mama|maminha|peito)\s+)?(?:esquerd|direit))/gi, 'mamou')
      // "vitamina d'az 8": "D às 8"; "az 8" is "às 8"
      .replace(/\b(vitamina\s+)d['’]?\s?(?:az|as)(?=\s+\d)/gi, '$1D às').replace(/(^|\s)az(?=\s+\d)/gi, '$1às')
      // "fissi", "fixixi": "fez xixi"; "fecocó": "fez cocó"
      .replace(/\bf[ei](?:z\s?|s|x)?(?:s|x)i(?:s|x)?(?:s|x)i\b/gi, 'fez xixi').replace(/\bfe(?:z\s?)?coc[oó]\b/gi, 'fez cocó')
      // "deixa-me a de escada" for "dez minutos cada": "dez mi…" and "…s cada"
      .replace(/\b(?:deixa[- ]?me|dei[sx]a[- ]?me|dez[- ]?me|des[- ]?mi)(?:\s+\S{1,3}){0,2}\s+(?:es|is|os)?cada\b/gi, () => { VF_GUESS.push({ f: 'each', v: 10 }); return 'dez minutos cada'; })
      // "deu-te uma mamada": the "-te" heard after "deu"
      .replace(/\bdeu-te\b/gi, 'deu')
      // talk around the records: "deixa-me ver", "acho que" ("foi feito", "tranquilo" are left out later)
      .replace(/\bdeixa[- ]me (?:cá )?ver\b,?/gi, ' ').replace(/\b(?:eu )?acho que\b/gi, ' ');
  }
  return s;
}
function vfCorrect(s, L) {
  // "quiero este decir", "i um mean": a filler inside the words that start a correction
  for (const seq of VF_CORR2[L] || []) if (seq.length === 2) s = s.replace(new RegExp('\\b(' + seq[0] + ') (?:este|eh|em|pues|euh|uh|um|er|tipo|genre|bah|ahn)(?: ' + seq[1] + ')+\\b', 'gi'), '$1 ' + seq[1]);
  // "4 ml at 5pm, not 2.5 ml", "4 ml à 17h, pas 2,5 ml": said not to be, so it is neither the amount nor a second one
  if (L === 'en' || L === 'fr') s = s.replace(L === 'en' ? /\s*,?\s+(?:(?:and|but) )?not (\d+(?:[.,]\d+)?)\s?(ml|mg|mls|drops?|millilit(?:er|re)s?)?(?=\s*(?:[,.;!]|$))/gi : /\s*,?\s+(?:(?:et|mais) )?(?:non )?pas (\d+(?:[.,]\d+)?)\s?(ml|mg|gouttes?|millilitres?)?(?=\s*(?:[,.;!]|$))/gi, (m, v, u, off, all) => {
    const had = [...all.slice(0, off).matchAll(/(?<![\d.,:])\d+(?:[.,]\d+)?\s?(ml|mg|mls|drops?|gouttes?|millilit(?:er|re)s?)\b/gi)].pop(); if (!had || u && had[1][1].toLowerCase() !== u[1].toLowerCase()) return m; VF_ASK = true; return '';
  });
  let T = s.split(' '); const F = () => T.map(VF_FLAT);
  for (let guard = 0; guard < 6; guard++) {
    const f = F(); let done = false;
    for (let i = 1; i < f.length - 1 && !done; i++) {
      let mlen = 0;
      if ((VF_CORR[L] || VF_CORR.pt).test(f[i])) mlen = 1;
      for (const seq of VF_CORR2[L] || []) if (seq.every((w, k) => f[i + k] === w)) mlen = seq.length;
      if (!mlen) continue;
      // what comes after the marker
      let j = i + mlen; while (f[j] === ',' || (/^(tipo|like|uh|er|eh|ahn|hum|euh|bah|pues|este|genre)$/.test(f[j] || '') || L === 'en' && f[j] === 'um' || /^(e|y|et|and)$/.test(f[j] || '') && /^(do|da|no|na|lado|del|du|on|the|de|el|la|le|au)$/.test(f[j + 1] || '')) && f[j + 1]) j++;
      while (j < f.length && /^(na|no|do|da|nas|nos|on|the|from|del|de|en|el|la|au|a|du|lado|mama|peito|maminha|side|breast|pecho|teta|sein|cote)$/.test(f[j]) && !(VF_PREP.test(f[j]) && (/^\d/.test(f[j + 1] || '') || VF_NOON.test(f[j + 1] || '')))) j++;
      const b = f[j] || ''; let cat = null;
      if (VF_SIDE.test(b)) cat = 'side'; else if (VF_PREP.test(b) && (/^\d/.test(f[j + 1] || '') || VF_NOON.test(f[j + 1] || '') || /^(las|la|quarter|half|um|meia)$/.test(f[j + 1] || '') && (/^\d/.test(f[j + 2] || '') || /^(past|to|quarto|hora)$/.test(f[j + 2] || '') || /^(of|an)$/.test(f[j + 2] || '')) || /^(a)$/.test(f[j + 1] || '') && /^(quarter)$/.test(f[j + 2] || '')) || /^\d{1,2}(h\d*|:\d\d)$/.test(b)) cat = 'time'; else if (/^\d+([.,]\d+)?$/.test(b)) cat = 'num';
      if (!cat) continue;
      // "às 19h, não às 18h", "às 19h e não às 18h": what comes after is what it was not. ("às 19h não, às 18h" and
      // "às 19h não às 18h", with no comma before, are someone putting the hour right)
      if (cat === 'time' && mlen === 1 && /^(nao|no)$/.test(f[i]) && L !== 'en' && f[i + 1] !== ',' && (f[i - 1] === ',' && i > 1 && !(f[i - 2] === ',') || /^(e|y)$/.test(f[i - 1] || '')) && f.slice(Math.max(0, i - 7), i).some((w, q, A) => VF_PREP.test(w) && (/^\d/.test(A[q + 1] || '') || VF_NOON.test(A[q + 1] || '')))) {
        let e = VF_PREP.test(f[j]) ? j + 2 : j + 1; while (/^(h|horas?|:\d\d|da|de|la|manha|tarde|noite|madrugada|manana|noche|e|y|meia|media)$/.test(f[e] || '') && !(/^(e|y|da|de)$/.test(f[e]) && !/^(meia|media|quarto|cuarto|la|manha|tarde|noite|madrugada|manana|noche|\d\d)$/.test(f[e + 1] || ''))) e++;
        T.splice(i - 1, e - (i - 1)); done = true; continue;
      }
      // "4 ml de brufen às 17h, não 2,5 ml", "4 ml e não 2,5 ml": the amount after "não" is what it was not. With no comma it
      // may be someone putting it right: the last one stays, as always, and the dose is asked
      if (cat === 'num' && mlen === 1 && /^(nao|no|non|pas)$/.test(f[i]) && f[i + 1] !== ',') {
        const u = VF_UNIT.test(f[j + 1] || '') ? 1 : 0, had = f.slice(Math.max(0, i - 9), i).some((w, q, A) => /^\d+([.,]\d+)?$/.test(w) && VF_UNIT.test(A[q + 1] || '') && (!u || VF_FLAT(A[q + 1])[0] === f[j + 1][0]));
        if (had && !/^(h|horas?|hours?|heures?|min\w*)$/.test(f[j + 1] || '')) { VF_ASK = true; if (f[i - 1] === ',' && f[i - 2] !== ',' || /^(e|y|et|and)$/.test(f[i - 1] || '')) { T.splice(i - 1, j + 1 + u - (i - 1)); done = true; continue; } }
      }
      // the same kind of value just before it
      let a = -1;
      for (let k = i - 1; k >= Math.max(0, i - 8); k--) {
        if (f[k] === ',') continue;
        if (cat === 'side' && VF_SIDE.test(f[k])) { a = k; break; }
        if (cat === 'time' && VF_NOON.test(f[k]) && k > 0 && VF_PREP.test(f[k - 1])) { a = k - 1; break; }
        if (cat === 'time' && (/^\d/.test(f[k]) && k > 0 && VF_PREP.test(f[k - 1]))) { a = k - 1; if (a > 0 && VF_PREP.test(f[a - 1])) a--; break; }
        if (cat === 'time' && /^\d{1,2}(h\d*|:\d\d)$/.test(f[k])) { a = k; break; }
        // "around quarter past 3, actually, around 4:15": the words of a spoken clock between the preposition and the number
        if (cat === 'time' && /^\d/.test(f[k])) { let q = k - 1; while (q > 0 && k - q <= 3 && /^(quarter|half|past|to|a)$/.test(f[q])) q--; if (q < k - 1 && q >= 0 && VF_PREP.test(f[q])) { a = q; break; } }
        if (cat === 'num' && /^\d+([.,]\d+)?$/.test(f[k])) { const ua = f[k + 1], ub = f[j + 1]; if (!(VF_UNIT.test(ua || '') && VF_UNIT.test(ub || '') && VF_FLAT(ua)[0] !== VF_FLAT(ub)[0])) { a = k; } break; }
      }
      if (a < 0) continue;
      if (cat === 'side') { const said = new Set(f.slice(i + mlen, j)); while (a > 0 && said.has(f[a - 1]) && f[a - 1] !== ',') a--; }
      // "dei 3 ml de paracetamol, não, 4 ml": words of the action between the two values stay; only the value is replaced
      const unitA = VF_UNIT.test(f[a + 1] || '') ? 1 : 0, between = f.slice(a + 1 + unitA, i).filter(w => w !== ',' && /[a-z]/.test(w) && !/^(tipo|like|uh|er|eh|ahn|hum|euh|bah|pues|este|genre|um)$/.test(w));
      // ("11 y 45 de la mañana y dalsy o sea 2,5 ml": another thing was started in between, the marker is not a correction of it)
      if (cat === 'num' && between.some((w, k) => /^(e|y|et|and)$/.test(w) && k < between.length - 1)) continue;
      // ("a las 15 y veinte y 38,1 grados o sea a las 19:20": a value with its unit between the two times is another thing said, the time after it is its own)
      if (cat === 'time' && f.slice(a + 1, i).some((w, k, B) => /^\d/.test(w) && /^(ml|mls|mililitros|millilitres|graus|degrees|grados|degres|kg|quilos|kilos|cm|gotas|drops|gouttes|g|gramas|gramos|grammes|grams)$/.test(B[k + 1] || ''))) continue;
      if (cat === 'num' && typeof NB_ON === 'function' && NB_ON() && between.length) {
        const unitB = VF_UNIT.test(f[j + 1] || '') ? 1 : 0; T[a] = T[j]; if (unitA && unitB) T[a + 1] = T[j + 1];
        T.splice(i, j + 1 + (unitA && unitB ? 1 : 0) - i); done = true;
        for (let k = a + 1; k < T.length && k <= i; k++) T[k] = T[k].replace(/,$/, '');
        continue;
      }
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
// the words the app listens for, flat, to tell where two glued words part
const VF_GVC = {};
function VF_GV(lang) { const k = VOZ_GLUE[lang] ? lang : String(lang || 'pt').slice(0, 2); if (!VF_GVC[k]) { const w = new Set(); for (const s of ((VOZ_BIAS[k] || VOZ_BIAS.pt) + ';' + (VOZ_GLUE[k] || VOZ_GLUE.pt)).split(/[\s;]+/)) { const f = VF_FLAT(s).replace(/[^a-z]/g, ''); if (f.length >= 2) w.add(f); } VF_GVC[k] = w; } return VF_GVC[k]; }
const VOZ_BIAS = {
  pt: 'mamou;mama esquerda;mama direita;maminha;biberão;leite materno;leite de fórmula;fez cocó;fez xixi;fralda;cocó castanho;cocó amarelo;cocó verde;cocó líquido;adormeceu;acordou;sesta;tirei leite;bomba;temperatura;graus;paracetamol;vitamina D;gotas;pesa;quilos;mede;centímetros;de bruços;banho;bolsou;vomitou;sopa;fruta;puré;mililitros;minutos;meia hora;um quarto de hora;da manhã;da tarde;da noite;da madrugada;há bocado;peito esquerdo;peito direito;maminha esquerda;maminha direita;fraldinha;fralda molhada;fralda suja;xixi e cocó;papinha;sopinha;iogurte;bolacha;leite adaptado;suplemento;arrotou;bolçou;soluços;cólicas;febre;supositório;Ben-u-ron;Brufen;soro fisiológico;soneca;dorminhoco;adormeceu ao colo;assadura;rabinho assado;ranho;diarreia;prisão de ventre;chucha;colherada;mudei a fralda;deu o peito;cento e vinte;cento e cinquenta',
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
