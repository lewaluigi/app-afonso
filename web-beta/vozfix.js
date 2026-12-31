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
  pt: VF_W('mamao mamoes complemento suplemento pesada pesado pesadas mamou mamar mamada mamadas mamo mama mamas maminha maminhas peito peitos esquerda esquerdo direita direito ambas ambos biberao mamadeira bebeu leite materno formula adaptado artificial xixi coco fralda fraldas fezes molhada suja castanho castanhas marrom amarelo amarela verde esverdeado preto preta vermelho branco esbranquicado liquido liquida mole pastoso duro dura grumos granulado muco dormiu dormir adormeceu acordou despertou sesta soneca temperatura febre graus vitamina paracetamol benuron brufen ibuprofeno dipirona tylenol gotas supositorio xarope remedio medicamento pesa pesou peso quilos gramas mede mediu centimetros comprimento banho brucos barriga extrai extracao tirei bomba comeu sopa papa fruta pure iogurte vomitou bolsou tossiu chorou minutos minuto hora horas meia quarto depois tambem durante ml mililitros manha tarde noite madrugada ontem agora bocado amamentei mudei troquei almocou jantou esteve ficou rabugento rabugenta agitado agitada disposto disposta sorriu riu'),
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
/* 111 · everyday words of the talk around a record: never cut in two ("quedado" became "que dado") nor changed into an action ("compte" became "compote") */
for (const [l, w] of Object.entries({
  en: 'sneezing sneezed bunged snuffly snuffles acne cheeks already anyway always another because before behind between bless bored brilliant bunny bouncing burping chatting cheeky chuffed clinic couldn cuddle cuddles daddy darling definitely didn doesn everywhere everything exhausted feeling finally finished finishing forever forget forgot gorgeous grandad grandma granny grumbling honestly hopefully husband kicking killing knackered laughing little looking lovely managed massive midwife missus monkey morning mummy muddled nightmare nothing obviously outside partner poorly possibly probably properly reckon settled shattered shoulder smiling snoring snuggled something somewhere squirming starving straight teething together tomorrow towards tummy visitor watching wearing whatever whingy whole windy without wondering wriggling yawning',
  es: 'bocanada bocanadas mocosa mocoso mocosos mocosas culete culito acne sarpullido cogido sonajero solito solita abuela abuelo abuelos agotada agotado alguien anterior apuntado apuntar aqui asustado asustada bastante bendito besos bonito bonita brazos cabezon cansada cansado cambiador carita celular cerrados cochecito comida contenta contento cualquier cuenta curioso dejado dejada delante demasiado dentro desastre despacio diciendo dientes encantada encantado encima enfadado enfadada enfermera enseguida entera entero entonces escrito espalda estaba estupendo farmacia favor fuerte gacho gracias guapa guapo hambre haciendo hermosa jugando juguete lampara levantando llorando lleno llevamos llorar madrugada manita mantita marido matrona mirando mirar mochila molesto mujer mundo nervioso ninguno olvidado pachucho papelillo papel pequeno pequena persona piececitos pobre poquito postura preciosa precioso preparado primero primera puesto puesta quedado quedada quitado quitada rabieta ratito reir reido riendo salido seguido segundo segunda sentada sentado siempre sonrisa sonriendo suegra tarareando telefono tercera tercero tortuga tranquila tranquilo tripa trabajo tumbada tumbado verdad vestido viendo zapatos tomado tomada bebido bebida comido mamado hecho echado vomitado cambiado pesado medido sacado llorado despertado dado estado tenido',
  fr: 'qui coule coulent bouche acne fesses rouges accroche adorable aujourd autrement beaucoup belle berce berceuse bizarre bouge calin calins canape certain cheveux chambre chantant chemise chose comme compte comptes content contente copain coussin crevee creve cuisine dehors demande dents depuis derniere dernier difficile docteur doucement echarpe encore enfin ensemble epuisee epuise evidemment exagere fatigue fatiguee figure fille fini finie garcon genial gigote gigoter grandit gros grosse heureuse heureux impossible impeccable instant jamais journee langer lange malgre malheureusement marmotte mauvais meme merveille milieu moment moutarde mouvement nounou ouvert pantalon papi partout parti partie pause pendant penible personne petite petits peut peux pleurniche plein pleine plutot poupee poussent poussee premier premiere presque princesse proteste quelque quelques rapide regarde regarder rends repose sagement salon serein serviette seulement sourire surtout table tellement terrible tranquille transpirait troisieme trouve trouvais vachement vetements vraiment voila voiture'
})) for (const x of VF_W(w)) VF_PLAIN[l].add(x);
/* 111 (causa 7) · A word that exists in the language, a first name, a food or a medicine is never changed into the word of a record it looks like nor cut in two:
   "sweet" became "sleep", "checked" "chucked", "adora" "agora", "Sacha" "sa cha", "simeticona" "simeticone". The words of palavras.js, and the forms of their verbs. */
const VF_NAMES = new Set() /* written with a capital in the middle of a sentence: a name */, VF_DICT = {}, VF_TOO = {
  pt: 'macaxeira mandioca aipim jerimum tapioca cuscuz caqui goiaba acerola pastinaca courgette courgete quinoa maizena cerelac mucilon simeticona simeticone aero om infacol colimil ferroso sulfato aerius nene carminho benedita mirela leonor matilde lourenco constanca francisca vicente salvador santiago dinis noemia bernardo estefania graca fatima fui tao sai dou aos pes vou vai sou sao tio tia fartava berros calao tombou sugou arriou compadre comadre babygrow babygrows dodot halibut mitosyl',
  en: 'weetabix parsnip parsnips courgette swede butternut hummus quinoa cheerios porridge simeticone simethicone infacol dentinox colief gaviscon poppy molly holly dolly polly betty milly tilly lottie nellie peggy popped popping bother moaning cardigan rid end red bus dad mum nan dropper droppers babygrow',
  es: 'calabacin boniato chirivia yuca platano papilla potito potitos simeticona simeticone aerored paqui pilarica martina ramiro conchi chelo pili loli mari petardo patucos chupete pancho dio pie pies fue voy soy doy tio tia sustos ponlo ponla grumitos grumito bodies',
  fr: 'coing panais topinambour potimarron butternut courgette patate petit-suisse simeticone simethicone polysilane gaviscon capucine bernadette lison manon odette sacha tino marcel lila louison lou papi mamie doudou bus chez pastille pastilles dodo gigoteuse mustela'
}, VF_VERB = {
  pt: [[/^(.{3,})(?:ei|ou|ava[ms]?|amos|avamos|aste|aram|ando|ad[oa]s?|arem|asse[m]?)$/, 'ar'], [/^(.{3,})(?:iam?|eram|endo|id[oa]s?|esse[m]?)$/, 'er'], [/^(.{3,})(?:iam?|iram|indo|id[oa]s?|isse[m]?)$/, 'ir']],
  es: [[/^(.{3,})(?:aba[ns]?|aron|aste|ando|ad[oa]s?|a[mn]os)$/, 'ar'], [/^(.{3,})(?:ia[ns]?|ieron|iendo|id[oa]s?)$/, 'er'], [/^(.{3,})(?:ia[ns]?|ieron|iendo|id[oa]s?)$/, 'ir'], [/^(.{3,}[aei]r)(?:l[oae]s?|se|me)$/, ''], [/^(.{3,}[ae])(?:l[oae]s?|me|te)$/, ''], [/^(.{3,})[ai]sim[oa]s?$/, 'o'], [/^(.{3,})isim[oa]s?$/, 'ado']],
  fr: [[/^(.{3,})(?:ai[st]?|aient|ant|ee?s?|ons)$/, 'er']], en: [[/^(.{3,})(?:ing|ed|s)$/, ''], [/^(.{3,})(?:ing|ed)$/, 'e']]
}, VF_SAME = { pt: 'cozida cozidas couves extraiu extraido deleite formulada mamados', en: 'woken boobs ofthe onthe inthe atthe anand', es: 'extraido banadito banadita dormia enel conel dela della delos hacelo conque', fr: 'tirer mesurait carottes fruits matins mesuree' } /* forms of the very word of a record: mending them changes nothing said; and two little words said in one */, VF_KEEP = new Map();
for (const l in VF_SAME) VF_SAME[l] = VF_W(VF_SAME[l]);
function vfDict(l) {
  if (VF_DICT[l]) return VF_DICT[l]; if (typeof PALAVRAS !== 'object' || !PALAVRAS[l]) return null; const S = VF_DICT[l] = VF_W(VF_TOO[l] || ''), P = PALAVRAS[l], n = P.length; let w = '';
  for (let i = 0; i < n;) { const c = P.charCodeAt(i); if (!(c > 47 && c < 58 || c > 64 && c < 91)) { i++; continue; } let j = i + 1; while (j < n && P.charCodeAt(j) > 96) j++; w = w.slice(0, c < 58 ? c - 48 : c - 55) + P.slice(i + 1, j); S.add(w); i = j; } /* (written as in rede.js: how many letters shared with the word before, and the rest) */
  return S;
}
function vfReal(w, l) {
  if (w && w.includes('-')) { const P = w.split('-'); return P.length < 5 && P.every((p, i) => i && /^(?:me|te|se|nos|vos|lhes?|l?[oa]s?|n[oa]s?|le|les|il|elle|ils|elles|on|ce|ci|en|y|t|je|tu|vous|moi|toi|lui)$/.test(p) || p.length > 2 && vfReal(p, l)); } /* "esqueci-me de" became "esqueci-mede" */
  if (!w || w.length < 3 || w.length === 3 && !(VF_DICT[l + 3] = VF_DICT[l + 3] || VF_W(VF_TOO[l] || '')).has(w) || /[^a-z]/.test(w) || VF_SAME[l] && VF_SAME[l].has(w)) return false; const D = vfDict(l); if (!D) return false; if (D.has(w)) return true; const k = l + w; let v = VF_KEEP.get(k); if (v != null) return v;
  v = (VF_VERB[l] || []).some(([re, e]) => { const m = re.exec(w); return !!m && D.has(m[1] + e) && !VF_FUN[l].has(m[1]); }) || (l === 'pt' || l === 'es') && (m => !!m && ['o', 'a', 'e', ''].some(x => D.has(m[1] + x)))(/^(.{3,}?)(?:c?it|ill|z?inh)[oa]s?$/.exec(w));
  if (VF_KEEP.size > 4000) VF_KEEP.clear(); VF_KEEP.set(k, v); return v;
}
for (const l in VF_PLAIN) { const S = VF_PLAIN[l], has = S.has.bind(S); S.has = w => has(w) || VF_NAMES.has(w) || vfReal(w, l); }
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
/* 111 · English, Spanish and French: ways of saying that hide a piece ("ten to four", "y'a trois quarts d'heure", "las dos menos diez", "eight on the left and twelve
   on the right", "I pumped it and gave it to her"). Each one is put in the plain words that every reader knows, before anything else is read. Said twice, it changes
   nothing more. Portuguese has its own (falado.js). Rules: [what is looked for, what it becomes, and what the sentence must have for it to be so]. */
const VF_LING = (() => {
  const H = { en: 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve', es: 'una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce', fr: 'une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze' };
  const M = { en: { five: 5, ten: 10, twenty: 20, 'twenty five': 25, 'twenty-five': 25, quarter: 15, half: 30 }, es: { cinco: 5, diez: 10, cuarto: 15, veinte: 20, veinticinco: 25 }, fr: { cinq: 5, dix: 10, quart: 15, vingt: 20, 'vingt-cinq': 25, 'vingt cinq': 25 } };
  const B = '(?<![\\p{L}\\d:.,])', E = '(?![\\p{L}\\d])', rx = s => new RegExp(s, 'giu'), num = (l, w) => { w = String(w).toLowerCase(); return /^\d/.test(w) ? +w : H[l].split('|').indexOf(w) + 1; }, min = (l, w) => { w = String(w).toLowerCase(); return /^\d/.test(w) ? +w : M[l][w] || 0; };
  const clk = (h, m, sep) => (h < 1 ? h + 12 : h) + sep + String(m).padStart(2, '0'), back = (h, m, sep) => clk(h > 12 || h === 0 ? (h + 23) % 24 : h - 1, 60 - m, sep);
  const U = '(?:minut\\p{L}*|mins?|ml|mls|mils?|mill?ilit\\p{L}*|oz|ounces?|kilos?|kg|grams?|gram\\p{L}*|cm|centim\\p{L}*|hours?|horas?|heures?|h|degrees|grados|degr[ée]s|drops?|gotas?|gouttes?|days?|d[íi]as?|jours?|weeks?|semanas?|semaines?|months?|meses|mois|years?|a[ñn]os|ans|times|veces|fois|nappies|bottles|spoons?|puffs?|scoops?|percent)';
  const any = l => `(?:${H[l]}|\\d{1,2})`, W = '(?:\\p{L}+[ -]){0,1}?(?:\\p{L}+|\\d{1,3})';
  /* two amounts, one for each side, with the minutes left out */
  const pair = (l, where, mins, bad) => { const one = `${B}((?:\\d{1,2}|${NUMW[l]}))(\\s+(?:minut\\p{L}*|mins?))?(?=\\s+${where})`, r = rx(one), prep = new RegExp(`(?:^|[\\s,;])(?:${bad})\\s+$`, 'iu'); return s => { const X = [...s.matchAll(r)].filter(m => !prep.test(s.slice(0, m.index))); if (X.length < 2 || X.every(m => m[2])) return s; let o = '', at = 0; for (const m of X) { o += s.slice(at, m.index).replace(/(?<![\p{L}])(?:about|around|like|maybe|unos|como|sobre|environ|genre)\s+$/iu, '') + m[0] + (m[2] ? '' : ' ' + mins); at = m.index + m[0].length; } return o + s.slice(at); }; };
  const NUMW = { en: '(?:twenty|thirty)(?:[ -](?:one|two|three|four|five|six|seven|eight|nine))?|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|' + H.en, es: 'veinti\\p{L}+|veinte|quince|trece|catorce|diecis[ée]is|diecisiete|dieciocho|diecinueve|treinta|' + H.es, fr: 'vingt(?:[ -]cinq)?|quinze|treize|quatorze|seize|dix-sept|dix-huit|dix-neuf|trente|' + H.fr };
  const hasN = s => new RegExp(`${B}(?:\\d+|(?:${NUMW.en}|${NUMW.es}|${NUMW.fr}|cien|cent|hundred|fifty|sixty|ninety))${E}`, 'iu').test(s);
  /* "I thought it was a poo but no": what it was not. An amount in it goes only when another one comes after */
  const WEE = /(?<![\p{L}])(?:wees?|wee-?wees?|wet|pee|pis|pip[íi]s?|pipi|urine)(?![\p{L}])/iu, POO = /(?<![\p{L}])(?:poos?|poops?|dirty|caca|kaka|selles)(?![\p{L}])/iu, TOO = /(?<![\p{L}])(?:as well|too|also|tambi[ée]n|adem[áa]s|aussi|en plus)(?![\p{L}])/iu, BOTH = /(?<![\p{L}])(?:both|las dos(?: cosas)?|los dos|les deux|de todo)(?![\p{L}])/iu;
  const not = (m, ...a) => { const all = a[a.length - 1], off = a[a.length - 2], rest = String(all).slice(off + m.length).slice(0, 50), w = WEE.exec(m), p = POO.exec(m), L = /thought/i.test(m) ? ' and ' : /(?:croyais|pensais|cru)/i.test(m) ? ' et ' : ' y ';
    if (!!w !== !!p) { if (BOTH.test(rest)) return ' ' + (w ? w[0] + L + (L === ' and ' ? 'poo ' : 'caca ') : p[0] + L + (L === ' and ' ? 'wee ' : 'pipi ')); if (TOO.test(rest) && (w ? POO : WEE).test(rest)) return ' ' + (w || p)[0] + L; } /* ("I thought it was just a wee but there's poo as well": both) */
    return hasN(m) && !hasN(String(all).slice(off + m.length)) ? m : ' '; };
  const SLEEP = /(?<![\p{L}])(?:slept|sleep\w*|asleep|naps?|napp\w+|dorm\p{L}*|durm\p{L}*|siest\p{L}*|sieste|dodo|somme|roupill\p{L}*|breastfe\w+|nurs\w+|fed|mam[óo]\p{L}*|mamado|pecho|teta|t[ée]t[ée]\p{L}*|sein|tummy|bocabajo|boca abajo|ventre|durado|dur[ée])(?![\p{L}])/iu;
  /* "twenty minutes, well twenty no, more like twenty five": the amount is said again only to be put right */
const TEN = '(?:treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa)(?: y \\p{L}+)?|cien(?:to)?(?: \\p{L}+)?|(?:quarante|cinquante|soixante|quatre-vingts?)(?:[ -](?:et )?\\p{L}+)?|cent(?: \\p{L}+)?|(?:forty|fifty|sixty|seventy|eighty|ninety)(?:[ -](?:one|two|three|four|five|six|seven|eight|nine))?|a hundred(?: and \\p{L}+)?', again = (mid, no, lead) => [`${B}(\\d+|\\p{L}+(?:-\\p{L}+)*)( (?:minut\\p{L}*|mins?|ml|mil|mililitros|millilitres))?,? (?:(?:${mid}),? )?\\1,? (?:${no}),?(?: (?:${lead}))* (\\d+|${TEN}|${NUMW.en}|${NUMW.es}|${NUMW.fr})${E}(?! (?:minut|min|ml|mil))`, (m, a, u, b) => (hasN(a) ? b + (u || '') : m)];
  const en = [
    again('well|or|actually|no', 'no|nope|not', 'it was|it was more like|more like|probably|maybe|about|i think'),
    [`${B}(?:that (?:was|were|we had|i had)|which was|out of|from) (?:in )?the (?:fridge|freezer)${E}`, ' ', /(?<!\p{L})(?:drank|had|took|gave|given|fed|bottle)(?!\p{L})(?!.*(?<!\p{L})(?:put|popped|stored|stashed|bag|pumped)(?!\p{L}))/iu],
    [`${B}(?:it )?(?:wasn['’]?t|was not|isn['’]?t) (?:just |only |really )?(?:an? )?(?:wee|pee|poo|poop),? (?:but )?(?:it (?:was|['’]s) )(?=(?:an? )?(?:wee|pee|poo|poop)${E})`, ' '], [`${B}not (?:on |from |off )?the (?:left|right),? (?:but |it was )?(?=(?:on |from |off )?the (?:left|right)${E})`, ' '],
    /* everyday words for what the readers know by another name */
    [`${B}(?:(?:had|has had|has|having|have|took|taken|taking|got|done|did|it was|was) )?(?:(?:a|an|another|her|his|one) )?(?:(?:good|lovely|nice|solid|proper|full|whole|decent|great|big|glorious) )*((?:\\d+(?:[.,]\\d)?|(?:${NUMW.en}|half an|an|a couple of|forty(?:[ -]five)?|fifty|ninety)(?: and a half)?))[ -](hour|minute|min)s?(?:[ -]long)? (?:sleep|nap|kip|snooze|doze|cat ?nap)${E}`, (m, n, u) => 'slept ' + n + ' ' + (/^(?:half an|an|one|1)$/i.test(n) ? u : u + 's')],
    [`${B}(?:(?:had|has had|having|have|took|taken|taking|got|done|did|it was|was) )?(?:(?:a|an|another|her|his|one) )?(?:(?:good|lovely|nice|solid|proper|full|whole|decent|great|big|long|short|little|quick|tiny|glorious|cheeky|cat) )*(?:sleep|nap|kip|snooze|doze|catnap) (?:of|for|lasting|that lasted) (?=(?:(?:about|around|like|nearly|almost|just over|maybe) )*(?:\\d+(?:[.,]\\d)?|(?:${NUMW.en}|half an|an|a couple of|forty(?:[ -]five)?|fifty|ninety)(?: and a half)?) (?:hour|min))`, 'slept '],
    [`${B}(?:(?:the|my|our) )?(?:little|tiny) (?:one|man|lady|madam|fella|lad|lass|guy|miss|mister|monkey|dude)${E}`, 'the baby'],
    [`${B}((?:s?he|baby|bub|the baby)(?:['’]?s| is| was| has)?(?: been)?) (?:(?:already|just|now|wide) )?up(?: (?:already|now|again|and about|for the day))?(?= (?:(?:about|around|like) )?(?:(?:\\d+|\\p{L}+)(?: \\p{L}+)? (?:minutes?|mins?|hours?) ago|(?:at|since) ))(?: since(?= ))?${E}`, (m, a) => (/since$/i.test(m) ? 'the baby woke up at' : 'the baby woke up')],
    [`${B}(?:s?he|baby|bub|the baby)(?:['’]?s| is) (?:(?:already|just|now|wide) )*up(?: (?:already|now|again|and about|for the day))?(?=\\s*(?:$|[,.;]))`, 'the baby woke up'],
    [`${B}(?:been |has been |is |['’]s )?awake for (?=(?:about |around )?((?:\\d+|\\p{L}+)(?: \\p{L}+)? (?:minutes?|mins?|hours?))(?: now)?\\s*(?:$|[,.;]))([^,.;]+?)(?: now)?(?=\\s*(?:$|[,.;]))`, 'woke up $2 ago'],
    [`${B}(?:has |have |had )?(?:just )?(?:finished|done with|come out of) (?:his|her|the|a|that) (?:nap|sleep|kip|snooze)${E}`, 'woke up'],
    [`${B}(?:did|done|went|gone|managed) (?:from )?(?=(?:midnight|${any('en')}(?::\\d\\d)?|half (?:past )?${any('en')}) (?:till|until|to) (?:midnight|${any('en')}|half|quarter))`, 'slept from ', /night|midnight|straight|stretch/iu],
    [`${B}(?:(?:from|between) )?(?:midnight|twelve midnight) (till|until|to|and)(?= (?:about |around |nearly )?(?:${any('en')}|half|quarter|ten|twenty)(?::\\d\\d)?${E})`, (m, a) => 'from 0:00 ' + (/and/i.test(a) ? 'to' : a)],
    [`${B}(the|my|our|this|that) wee (?:one|man|fella|lad|lass|guy|soul)${E}`, 'the baby'],
    /* "three quarters of an hour", "an hour and a quarter", "a couple of hours ago" */
    [`${B}(?:three|3) quarters? of an hour${E}`, '45 minutes'], [`${B}(?:(?:a|one|1)(?: good)? )?quarter of an hour${E}`, '15 minutes'], [`${B}(?:an|one|1) hour and (?:a |one )?quarter${E}`, '75 minutes'], [`${B}(?:an|one|1) hour and three quarters${E}`, '105 minutes'], [`${B}(?:a )?couple of (?=(?:hours|minutes) ago)`, '2 '],
    /* "ten to four", "twenty past two", "half past two" */
    [`${B}((?:at|since|from|till|until|around|about|by|before|after)\\s+)?(?:an?\\s+)?(five|ten|twenty(?:[ -]five)?|quarter|half)\\s+(past|to)\\s+(${H.en}|\\d{1,2})${E}(?!\\s*(?:${U}${E}|or${E}|[:.]\\d))`, (m, p, q, d, h, off, all) => { const to = /to/i.test(d), k = num('en', h), P = (p || '').trim().toLowerCase(), pre = all.slice(0, off), post = all.slice(off + m.length); if (!(k > 0 && k < 24) || to && /half/i.test(q)) return m;
      if (to && !/quarter/i.test(q) && (P === 'from' && !/^\s+(?:till|until|to|-)\s/i.test(post) || !P && (/(?:slept|asleep|napp?ed|nap|sleep|had|took|drank)\s+$/i.test(pre) || pre.trim() && !/[,.;]\s*$/.test(pre) && !/^\s*(?:$|[,.;]|in the|this|last|yesterday|today)/i.test(post)))) return m; return (P || 'at') + ' ' + (to ? back(k, min('en', q), ':') : clk(k, min('en', q), ':')); }],
    /* "half four": half past four */
    [`(^|[\\s,;.]|(?<=[\\p{L}]) )((?:at|since|from|to|till|until|around|about|by|before|after)\\s+)?half\\s+(${H.en})${E}(?!\\s*(?:${U}${E}|an?${E}|of${E}))`, (m, s, p, h, off, all) => /(?:^|\s)(?:and|and a|a|the|one|first|second|other|past|top|bottom|had|took|drank|ate|\d+)\s*$/i.test(all.slice(0, off + s.length)) && !p ? m : s + (p ? p.trim() : 'at') + ' ' + num('en', h) + ':30'],
    /* "... at one this afternoon, then a nap at half past": the hour said before */
    [`${B}(at|around|about|till|until|by)\\s+(?:an?\\s+)?(five|ten|twenty(?:[ -]five)?|quarter|half)\\s+(past|to)${E}(?!\\s*(?:${any('en')}|midnight|noon|midday|bed|feed))`, (m, p, q, d, off, all) => { const c = [...all.slice(0, off).matchAll(rx(`(?:at|past|around|about|since|from|till|until)\\s+(${any('en')})(?::\\d\\d)?${E}(?!\\s*${U}${E})(?:\\s+o'? ?clock)?(\\s+(?:this|in the) (?:morning|afternoon|evening)|\\s+last night|\\s+at night|\\s?[ap]m)?`))].pop(); if (!c) return m; const k = num('en', c[1]); return p + ' ' + (/to/i.test(d) ? clk(k, 60 - min('en', q), ':') : clk(k, min('en', q), ':')) + (c[2] || ''); }],
    /* "eleven o'clock last night", with no "at" */
    [`(?<!(?:^|\\s)(?:at|around|about|since|from|till|until|to|by|past|before|after|the|for|like|of|her|his|and|was)\\s)${B}(${H.en}|\\d{1,2}) ?o['’]? ?clock${E}`, "at $1 o'clock"],
    [`${B}between\\s+((?:${H.en}|\\d{1,2})(?::\\d\\d)?)\\s+and\\s+(?=(?:(?:${H.en}|\\d{1,2})(?::\\d\\d)?|half (?:past )?(?:${H.en}))${E}(?!\\s*${U}${E}))`, 'from $1 to ', SLEEP],
    [`${B}(from \\d{1,2}(?::\\d\\d)?) (?:till?|until) (?=\\d)`, '$1 to '],
    /* who is told of, and how the feed ended */
    [`${B}(?:drank|drunk|drinking|ate|eaten|guzzled|had milk) (?:(?:milk|loads|well|nicely)\\s+)?(?=(?:from|off|on|at) (?:the|my|both|each) (?:(?:left|right)(?:[- ]hand)?(?: side)? ?)?(?:breasts?|boobs?|side|nipple)${E})`, 'breastfed '],
    [`${B}(?:some |the |my )?(?:breast ?)?milk (?:that )?(?:i|she|my wife|mummy|mum)(?:['’]d| had|['’]ve| have)? (?:just )?(?:pumped|expressed)(?: (?:earlier|yesterday|before|last night|this morning))?${E}`, 'breast milk', /(?<![\p{L}])(?:bottle|drank|drunk|gave|given|took|had|finished|necked|guzzled)(?![\p{L}])/iu],
    [`${B}(?:i|we)?\\s*(?:just )?(?:pumped|expressed)(?: (?:some|a bit|a little|some milk|milk|my milk|breast milk|some breast milk))?(?: (?:and )?then| and) (?:(?:i|we) )?(?:gave|fed) (?:it (?:all )?to )?(him|her|the baby|baby)(?: it| that)?${E}`, 'gave $1 breast milk'],
    /* "sick after that feed", "36.5 after the jabs yesterday": the other thing only says when */
    [`${B}(?:(?:a (?:little|bit|while)|just|straight|right|shortly|soon|ages) )?after (?:(?:that|this|his|her|the|every|each|(?:the |his |her )?last)(?: last)? (?:feed|bottle|nap|bath|milk|boob)|feeding|eating)${E}`, ' ', /(?<![\p{L}])(?:sick|vomit\p{L}*|threw up|spat|spit|posset\p{L}*|puk\p{L}*|burp\p{L}*|brought)(?![\p{L}])/iu],
    [`${B}after (?:(?:the|his|her) )?(?:jabs?|vaccines?|vaccinations?|injections?)(?: (?:yesterday|this morning|today|last week|the other day))?${E}`, ' ', /\d|(?<![\p{L}])(?:temp\w*|slept|asleep|nap|fever)(?![\p{L}])/iu],
    /* what was not, and talk about the one who tells */
    [`${B}(?:i |we )?(?:really |honestly )?thought (?:it was|it were|that was|it['’]d be|there was|s?he['’]d done|s?he had) [^,.;]{1,40}?,? but (?:(?:no|nope|actually|then|in fact|it wasn['’]?t)\\s+)*`, not],
    [`${B}(?:cos|coz|cause|because|as|since|and) my (?:left|right)(?: (?:one|boob|breast|side|nipple))?(?:['’]s| is| was)? (?:(?:really|so|still|absolutely|bloody) )*(?:kill\\p{L}*|sore|hurt\\p{L}*|crack\\p{L}*|bleed\\p{L}*|bruis\\p{L}*|raw|agony|in agony|ach\\p{L}*|blocked)(?: me)?${E}`, ' '],
    [`${B}(?:(?:here['’]s |there['’]s |this is )?(?:one|another one|a feed|one more) )?(?:that )?(?:i|we) forgot to (?:put in|log|note(?: down)?|write(?: down)?|add|tell you(?: about)?|enter|record|jot down)(?: (?:earlier|before))?${E}`, ' '],
    [`${B}(?:i said|i told you) ${W} but (?:that['’]?s|it['’]?s|that was|it was) (?:wrong|not right|not it|no good)${E}`, not],
    [`${B}(?:no )?(?:hang on|hold on|wait)(?: a (?:sec|second|minute|mo))?,? (?:(?:let me|lemme|i['’]ll) (?:just )?(?:look|check|see|have a look)(?: at (?:the|her|his|that) \\p{L}+)?)${E}`, 'no wait'],
    [`${B}(?:wouldn['’]?t|didn['’]?t|refused to|won['’]?t) (?:want|take|have|touch|go (?:on|near)|go on to|even look at|latch on(?: to)?)?\\s*(?:the |my )?(left|right|other)(?: (?:one|side|boob|breast))?(?: (?:at all|though))?${E}`, ' ', /(?<![\p{L}])(?:left|right)(?![\p{L}])[^]*(?<![\p{L}])(?:left|right|other)(?![\p{L}])/iu],
    [`${B}(?:the )?(?:third|fourth|fifth|second|\\d(?:nd|rd|th)) (?:one |nappy |time |feed |bottle )?(?:since|today|this) ?(?:lunch(?:time)?|this morning|this afternoon|yesterday|breakfast|midday|noon|morning|afternoon)?${E}`, ' ']
  ];
  const es = [
    [`${B}(?:rechaz\\p{L}+|dej\\p{L}+|no (?:quiso|quer[íi]a|quiere)) (?:el resto|lo que quedaba|lo [úu]ltimo) (?:del|de su|de la) (?=(?:bibe\\p{L}*|toma)${E})`, 'no terminó el '],
    again('bueno|o|vamos|digo', 'no', 'ser[íi]an|eran|fueron|han sido|m[áa]s bien|unos|como|casi'),
    [`${B}nada de (?=(?:caca|pis|pip[íi])${E})`, 'sin '], [`${B}no ((?:(?:se|me|le) )*(?:(?:ha|he|han) )?(?:tomado|bebido|dado|dormido|di|tom[óo]|fueron|eran) )(?:\\d+|${TEN}|${NUMW.es})( ml| minutos)?,? sino (?=\\d|${TEN}|${NUMW.es})`, '$1'],
    /* the milk that was in the fridge, and was drunk: where it came from is not a bag put away now */
    [`${B}(?:de (?:la|lo) )?que (?:hab[íi]a|estaba|ten[íi]a|ten[íi]amos|quedaba|hay|tengo) (?:guardad[oa] )?en (?:la nevera|el (?:congelador|frigo|frigor[íi]fico))${E}`, ' ', /(?<!\p{L})(?:dado|di|dio|tomado|tom[óo]|bebido|bebi[óo])(?!\p{L})/iu],
    [`${B}tres cuartos de hora${E}`, '45 minutos'], [`${B}(?:un )?cuarto de hora${E}`, '15 minutos'], [`${B}(?:una |1 )?hora y cuarto${E}`, '75 minutos'], [`${B}(?:una |1 )?hora y tres cuartos${E}`, '105 minutos'], [`${B}(?:un )?par de (?=horas)`, '2 '],
    [`${B}(las?)\\s+(${H.es}|\\d{1,2})\\s+menos\\s+(cuarto|cinco|diez|veinticinco|veinte|\\d{1,2})${E}(?!\\s*(?:ml|mil))`, (m, a, h, q) => { const k = num('es', h), n = min('es', q); return k > 0 && k < 25 && n > 0 && n < 31 ? a + ' ' + back(k, n, ':') : m; }],
    [`${B}entre\\s+(las?\\s+[\\p{L}\\d: ]{1,22}?)\\s+y\\s+(?=las?\\s+(?:${H.es}|\\d))`, 'de $1 a ', SLEEP],
    [`${B}desde\\s+(las?\\s+[\\p{L}\\d: ]{1,22}?)\\s+hasta\\s+(?=las?\\s+(?:${H.es}|\\d))`, 'de $1 a '],
    /* "ha mamado de las dos": both breasts, and not two o'clock */
    [`${B}(mam[óo]|mamado|mamando|tetado|tet[óo]|comido|dado|ha hecho) (de|en) las (?:dos|2)${E}(?!\\s*(?:tetas|y (?:media|cuarto|pico|\\p{L}+)|menos|de la|en punto|horas|a las|hasta|por la|:|\\d))`, '$1 $2 los dos lados', /^/],
    [`${B}(?:ha comido|comi[óo]|ha bebido|bebi[óo]|ha tomado|tom[óo]) (?=(?:del?|de la|de mi|en el|en la) (?:pecho|teta|izquierd[oa]|derech[oa])${E})`, 'ha mamado '],
    /* the milk that came out before and is drunk now */
    [`${B}(?:la |mi )?leche (?:m[íi]a )?que (?:me )?(?:hab[íi]a|he|saqu[ée]|ten[íi]a)(?: (?:sacado|extra[íi]do|sacada))?(?: (?:antes|ayer|esta ma[ñn]ana|anoche))?${E}`, 'leche materna', /biber|bibe|tom|beb|dado|le di|le he/iu],
    [`${B}me (?:he )?(?:saqu[ée]|sacado)(?: (?:un poco de )?leche)?(?: (?:del|de) (?:pecho|la teta))? y (?:luego |despu[ée]s )?se la (?:he |hemos )?(?:dado|di|dimos|puesto|puse)${E}`, 'le di leche materna'],
    [`${B}(?:acabo de|vengo de) (?:sacarme|extraerme)${E}`, 'me he sacado'],
    [`${B}(?:y )?(?:me )?(?:han|ha) salido (?=(?:\\d|\\p{L}+))`, ' ', /sacaleches|saqu[ée]|sacado|extra/iu],
    /* who did it is not what was eaten */
    [`${B}(?:mi|la|el|su|tu) (?:madre|padre|abuela|abuelo|yaya|yayo|suegra|suegro|t[íi]a|t[íi]o|mujer|marido|pareja|chico|chica|canguro) (?:le|la|lo) (?:ha dado|dio|ha puesto)(?: de comer)?${E}`, 'ha comido', /pur[ée]|papilla|puche|triturad|sopa|crema|pollo|verdura|fruta|yogur|pescado|zanahoria|arroz|pl[áa]tano|manzana|galleta/iu],
    [`${B}(?:siestecita|siestita|siest[óo]n|siestaza|cabezad(?:a|ita)|sue[ñn](?:ecit|it)o|sobad(?:a|ita))${E}`, 'siesta'],
    [`${B}(?:de |desde (?:la |las )?)medianoche (?=(?:a|hasta)${E})`, 'de 0:00 '],
    [`${B}acab(?:a|o|amos|an) de (?:termin|acab)ar(?:se)?(?=(?: (?:el|su|un|todo el))? (?:bib|toma))`, 'se ha tomado'], [`${B}(?:se )?(?:ha |han )?(?:terminado|acabado|termin[óo]|acab[óo])(?=(?: (?:el|su|un|todo el)) (?:bibe|biber))`, 'se ha tomado'],
    [`${B}(?:acaba de terminar|ha terminado|termin[óo]|ha acabado|acab[óo]) (?:de dormir )?(?:la|su) siesta${E}`, 'se ha despertado'],
    [`${B}(?:ya )?lleva (?:ya )?(despiert[oa]) ((?:unos |como )?[\\p{L}\\d]+ (?:minutos|horas?))${E}`, 'se ha despertado hace $2'], [`${B}lleva (?:ya )?((?:unos |como )?[\\p{L}\\d]+ (?:minutos|horas?)) despiert[oa]${E}`, 'se ha despertado hace $1'],
    [`${B}(?:ha hecho|hizo|se ha hecho|ha tirado|ha aguantado)(?: (?:seguido|del tir[óo]n))? (?=(?:de|desde) (?:las? )?(?:medianoche|${any('es')}) (?:a|hasta))`, 'ha dormido ', /noche|madrugada|tir[óo]n|seguido/iu],
    [`${B}(?:un (?:rato|poco|ratito) |justo |nada m[áa]s )?despu[ée]s de (?:comer|mamar|cenar|merendar|(?:la|el|esa|ese|su|cada) (?:toma|biber[óo]n|bibe|teta|pecho|siesta|ba[ñn]o))(?: poca cosa)?${E}`, ' ', /vomit|bocanada|regurg|devuel|echado|eruct|hipo/iu],
    [`${B}despu[ée]s de (?:la|las|su|sus) vacunas?(?: de (?:ayer|esta ma[ñn]ana|hoy))?${E}`, ' ', /\d|fiebre|dorm|durm/iu],
    [`${B}en cuanto (?=(?:le|la|lo|se|me|ha|he|hemos|nos)${E})`, 'cuando '],
    /* what was not, and talk */
    [`${B}(?:yo )?(?:pensaba|pens[ée]|cre[íi]a|cre[íi]|parec[íi]a) (?:que )?(?:era|eran|hab[íi]a|ten[íi]a|iba a ser)?\\s*[^,.;]{1,40}?,? pero (?:(?:no|qu[ée] va|al final|luego)\\s+)*`, not],
    [`${B}(?:porque|que|es que|pues) (?:la|el) (?:izquierd[oa]|derech[oa]|otr[oa]) (?:me )?(?:duele\\p{L}*|la tengo|lo tengo|est[áa] (?:fatal|agrietad\\p{L}*|en carne viva)|me sangra)(?: (?:un mont[óo]n|mucho|fatal|agrietad\\p{L}*))?${E}`, ' '],
    [`(?:,?\\s+(?:y|pero))?${B}\\s*(?:en|de|por)? ?(?:la|el) (?:izquierd[oa]|derech[oa]|otr[oa])(?: teta| pecho)? no (?:la |lo )?(?:ha querido|quiso|quer[íi]a|quiere|la quiso)(?: ni \\p{L}+| nada| m[áa]s| coger\\p{L}*)*${E}`, ' ', /izquierd[^]*(?:derech|otr[oa])|derech[^]*(?:izquierd|otr[oa])/iu],
    [`${B}no ha querido (?:ni )?(?:la|el) (?:izquierd[oa]|derech[oa]|otr[oa])(?: teta| pecho)?${E}`, ' ', /izquierd[^]*(?:derech|otr[oa])|derech[^]*(?:izquierd|otr[oa])/iu],
    [`(?:,?\\s+y)?\\s+(?:se )?(?:me|nos) (?:ha|he) quedado (?:frit[oa]|dormid[oa]|roque|sopa|ties[oa])(?: (?:encima|en brazos|en la teta|en el pecho))?${E}`, ' ', /mam|pecho|teta|biber|bibe|toma/iu],
    /* what somebody else will do, or would do: "que viniera el domingo a comer", "me dormiría una semana" */
    [`${B}(?:ven(?:ga|gan|ir|dr[áa]n?|imos)|vienen?|viniera[ns]?|viniese[ns]?|vino|vinieron|han venido|ha venido|quedamos|quedado|invit\\p{L}*|vamos|iremos|ir)(?: [\\p{L}\\d]+){0,6}? (?:a|para) (?:comer|cenar|merendar|desayunar|almorzar|dormir)(?: (?:a|en|con) (?:\\p{L}+ )?\\p{L}+)?${E}`, ' '],
    [`${B}(?:yo )?me (?:dormir[íi]a|echar[íi]a|ba[ñn]ar[íi]a|comer[íi]a)[^,.;]*`, ' '],
    [`(?:,?\\s*(?:y|que|porque))?\\s*${B}(?:yo )?me (?:qued[ée]|he quedado) (?:dormid[oa]|frit[oa]|roque|sopa)(?: yo)?(?: tambi[ée]n)?${E}`, ' '],
    [`(?:\\s+y a dormir(?: la mona)?)?[,.]?(?:\\s+bueno)?\\s+a ver si (?:se )?(?:(?:me|nos) )?(?:duerme|me duerme|echa una siesta|aguanta)(?: (?:un rato|algo|ya|bien))?${E}`, ' '],
    [`${B}(?:una|otra|esta) que se me (?:olvid[óo]|hab[íi]a olvidado|ha olvidado|pas[óo]) (?:de )?(?:apuntar|poner|anotar|meter)(?:la|lo)?${E}`, ' '],
    [`${B}(?:he dicho|dije) ${W} pero (?:no|est[áa] mal|me he equivocado|no era)${E}`, not],
    [`${B}(?:no )?(?:espera|a ver)(?: que)? (?:lo |la )?(?:miro|mire|d[ée]jame (?:mirar|ver)|compruebo)(?: (?:el|la) \\p{L}+)?${E}`, 'no espera'],
    [`${B}(?:ya )?(?:es )?la (?:segunda|tercera|cuarta|quinta) (?:vez |ca(?:ca|gada) )?(?:desde|de) (?:(?:el |este )?mediod[íi]a|esta ma[ñn]ana|la ma[ñn]ana|ayer|hoy|la comida)${E}`, ' '], [`${B}(?:no me preguntes|ni idea de|no me acuerdo de|no s[ée]) (?:de )?(?:qu[ée]|cu[áa]l) (?:lado|pecho|teta)(?: (?:era|fue|ha sido))?(?: (?:porque |que )?(?:ya )?no (?:lo |me )?(?:s[ée]|acuerdo))?${E}`, ' ']
  ];
  const fr = [
    again('enfin|bah|ben|ou', 'non', "plut[ôo]t|c['’ ][ée]tait|je dirais|genre|environ"),
    [`${B}(?:qui [ée]tait|qu['’]il y avait|qu['’]on avait|que j['’]avais) (?:mis |gard[ée] )?au (?:frigo|cong[ée]lateur|cong[ée]lo|frigidaire)${E}`, ' ', /(?<!\p{L})(?:bu|donn[ée]|pris)(?!\p{L})/iu],
    [`${B}(?:(?:ce|c['’]) ?(?:n['’])?(?:[ée]tait|est) )pas (?:du |un |de )?(?:pipi|caca|kaka),? (?:mais )?(?=c['’ ]|du |caca|pipi)`, ' '],
    [`${B}(?:n['’]|ne )?((?:lui )?(?:a|ai|ont|est) )?pas ((?:donn[ée]|bu|pris|tir[ée]|dormi) )?(?:\\d+|${TEN}|${NUMW.fr})( ml| minutes)?,? mais (?:plut[ôo]t )?(?=\\d|${TEN}|${NUMW.fr})`, (m, a, v) => (a || '') + (v || '')],
    /* "à deux heures dix cent vingt": the minutes, and then the amount */
    [`${B}(${any('fr')}) ?h(?:eures?)? (cinq|dix|quinze|vingt(?:[ -]cinq)?|trente(?:[ -]cinq)?|quarante(?:[ -]cinq)?|cinquante(?:[ -]cinq)?) (?=(?:cent|soixante|quatre[- ]vingt|1\\d\\d|[5-9]\\d)(?![\\d:h]))`, (m, h, q) => num('fr', h) + 'h' + String({ cinq: 5, dix: 10, quinze: 15, vingt: 20, trente: 30, quarante: 40, cinquante: 50 }[q.toLowerCase().split(/[ -]/)[0]] + (/[ -]cinq/i.test(q) ? 5 : 0)).padStart(2, '0') + ' '],
    [`${B}pas (?:[àa] |du c[ôo]t[ée] |le (?:sein )?)?(?:gauche|droite?),? (?:mais )?(?=(?:[àa] |le |c['’][ée]tait )?(?:gauche|droite?)${E})`, ' '],
    [`${B}et apr[èe]s (?=(?:couche|pipi|caca|dodo|sieste|bain|bib|biberon|t[ée]t[ée]e|change|vomi)${E})`, 'et puis '],
    [`${B}y['’ ]? ?a (?=(?:environ |[àa] peu pr[èe]s |presque |[àa] peine |bien |genre )?(?:\\d|une? (?:petite |bonne |grosse )?(?:heure|demi|quart|minute|quinzaine|vingtaine|dizaine|moment|instant)|(?:trois|3) quarts|(?:${NUMW.fr}|quarante|cinquante)(?:[ -]\\p{L}+)? ?(?:minutes?|min|heures?|h)${E}|quelques|peu |longtemps))`, (m, off, all) => /(?:^|[^\p{L}])il\s$/iu.test(all.slice(0, off)) ? m : 'il y a '],
    [`${B}(?:trois|3) quarts? d['’ ]heure${E}`, '45 minutes'], [`${B}(?:un |1 )?(?:petit |bon |gros )?quart d['’ ]heure${E}`, '15 minutes'], [`${B}une (?:petite |bonne |grosse )?(dizaine|quinzaine|vingtaine|trentaine|quarantaine) de minutes(?:,? (?:dix|quinze|vingt|trente|quarante)(?: quoi)?)?${E}`, (m, d) => ({ di: 10, qui: 15, vi: 20, tr: 30, qua: 40 })[Object.keys({ di: 1, qui: 1, vi: 1, tr: 1, qua: 1 }).find(k => d.toLowerCase().startsWith(k))] + ' minutes'], [`${B}une (?:petite|bonne|grosse) (?=(?:demi-)?heure)`, 'une '],
    [`(^|[^\\p{L}])((?:[àa]|vers|depuis|jusqu['’][àa]|d[èe]s|avant|apr[èe]s|pour|entre|de|et|que)\\s+)?(${H.fr}|\\d{1,2})\\s*(?:heures?|h)\\s+moins\\s+(?:le\\s+)?(quart|vingt[- ]cinq|cinq|dix|vingt|\\d{1,2})${E}`, (m, s, p, h, q) => { const k = num('fr', h), n = min('fr', q); return k > 0 && k < 25 && n > 0 && n < 31 ? s + (p || 'à ') + back(k, n, 'h') : m; }],
    /* "une heure et quart", "une heure vingt": how long, when no word of a clock comes before */
    [`(?<!(?:^|[^\\p{L}])(?:[àa]|vers|depuis|jusqu['’][àa]|d[èe]s|avant|apr[èe]s|pour|entre|de|et)\\s+)${B}(une|1|deux|2|trois|3) ?(?:heures?|h)(?: et)? (quart|demie?|dix|quinze|vingt|trente|quarante|cinquante)(?:[- ]cinq)?${E}(?!\\s*(?:minutes?\\s*)?(?:[àa]|jusqu|du (?:matin|soir)|de l['’ ]apr[èe]s)${E})(?: minutes?)?`, (m, h, q, off, all) => (num('fr', h) * 60 + ({ quart: 15, demi: 30, demie: 30, dix: 10, quinze: 15, vingt: 20, trente: 30, quarante: 40, cinquante: 50 })[q.toLowerCase()] + (/[- ]cinq/i.test(m) ? 5 : 0)) + ' minutes', /(?<![\p{L}])(?:dormi|dort|sieste|dodo|somme|roupill\p{L}*|pendant|durant|dur[ée]|il y a|y['’ ]?a)(?![\p{L}])/iu],
    [`${B}entre\\s+(\\d{1,2} ?h(?:eures?)?(?: ?\\d\\d)?|(?:${H.fr}) heures?(?: et (?:demie|quart))?|midi|minuit)\\s+et\\s+(?=(?:\\d{1,2} ?h|(?:${H.fr}) heures?|midi|minuit))`, 'de $1 à ', SLEEP],
    /* milk drawn before and drunk now */
    [`${B}(?:mon |le |du )?lait (?:que )?(?:j['’ ](?:ai|avais)|je m['’ ](?:[ée]tais|suis)|maman (?:a|avait)|elle (?:a|avait)) (?:tir[ée]e?|exprim[ée]e?)(?: (?:hier|ce matin|avant|tout [àa] l['’]heure|cette nuit))?${E}`, 'lait maternel', /(?<![\p{L}])(?:bib|bibs|biberon|biberons|bu|donn[ée]|pris)(?![\p{L}])/iu],
    [`${B}(?:j['’ ]ai|je (?:me )?suis) (?:juste )?tir[ée](?: (?:mon|du|un peu de) lait)? (?:et|puis|et puis) (?:je )?(?:le )?(?:lui ai|l['’ ]ai) donn[ée]${E}`, 'je lui ai donné du lait maternel'],
    [`${B}(?:je viens|on vient) de (?:me )?tirer${E}`, "j'ai tiré"], [`${B}elle vient de tirer${E}`, 'elle a tiré'],
    [`${B}(?:a |il a |elle a )?(?:bu|mang[ée]) (?=(?:au|[àa] mon|du) sein${E})`, 'a tété '],
    [`${B}d['’](?=\\d+ minutes)`, 'de '],
    /* a head is not a feed */
    [`(?<![\\p{L}])((?:la|sa|ta|cette|une|de ces|ces|une de ces|dr[ôo]le de|sale) )t[êe]tes?${E}(?=[^]*$)`, (m, a, off, all) => /tour|p[ée]rim|cm|centim|(?<!\p{L})pris\s$/iu.test(all) || !/ê/iu.test(m) || /^(?:la|sa) $/i.test(a) && /(?<![\p{L}\d])(?:3\d|4\d|5[0-5]|trente|quarante|cinquante)(?![\p{L}\d])/iu.test(all) && !/chaud|fi[èe]vr|temp[ée]r|thermo|degr|br[ûu]l/iu.test(all) ? m : a + 'visage'],
    [`${B}(?:vien(?:t|s) (?:tout juste )?de|a|ai) (?:finir|terminer|vider|fini|termin[ée]|vid[ée]) (?=(?:tout )?(?:son|le|un) (?:bib|biberon)${E})`, 'a bu '],
    [`${B}(?:vient (?:tout juste )?de|a) (?:finir|terminer|fini|termin[ée]) (?:sa|la|une) (?:sieste|dodo)${E}`, "s'est réveillé"],
    [`${B}(?:est )?(r[ée]veill[ée]e?) depuis (?=(?:environ |[àa] peine |bien )?[\\p{L}\\d-]+(?: [\\p{L}]+)? (?:minutes?|heures?)${E})`, '$1 il y a '],
    [`${B}(il|elle|b[ée]b[ée]) a (?:fait|tenu|encha[îi]n[ée]) (?=(?:de )?(?:minuit|(?:${any('fr')}|\\d\\d) ?h(?:eures?)?(?: \\p{L}+(?: \\p{L}+)?)?) (?:à|a|jusqu) ?)`, '$1 a dormi ', /nuit|matin|soir|d['’]affil[ée]e|trait/iu],
    [`${B}hier soir${E}`, 'cette nuit', /(?<!\p{L})(?:de|depuis|entre) (?:minuit|0 ?h)/iu],
    [`${B}de minuit (?=(?:à|a|jusqu))`, 'de 0h '], [`${B}(à|a|jusqu['’ ][àa]) minuit(?= (?:$|cette|la|hier))`, '$1 0h'],
    [`${B}(?:juste |un peu |tout de suite |peu )?apr[èe]s (?:manger|t[ée]ter|avoir (?:mang[ée]|bu|t[ée]t[ée])|(?:la|le|sa|son|cette|ce|chaque) (?:t[ée]t[ée]e|biberon|bib|sieste|bain))${E}`, ' ', /vomi|recrach|r[ée]gurg|rendu|rot|hoquet/iu],
    [`${B}apr[èe]s (?:le|les|son|ses) vaccins?(?: (?:d['’])?(?:hier|ce matin))?${E}`, ' ', /\d|fi[èe]vre|dorm/iu],
    /* what was not, and talk */
    [`${B}(?:je |j['’ ])?(?:croyais|pensais|cru|ai cru|avais cru) (?:que )?(?:c['’ ][ée]tait|il avait|elle avait|qu['’ ](?:il|elle) avait)?\\s*[^,.;]{1,40}?,? mais (?:(?:non|en fait|finalement)\\s+)*`, not],
    [`${B}(?:parce que|car|vu que|et) (?:le|mon|mon sein|le sein) (?:droit|gauche) (?:me fait (?:trop |super |tr[èe]s )?mal|est (?:en feu|crevass[ée]|douloureux|bless[ée]))${E}`, ' '],
    [`(?:,?\\s+(?:et|mais))?${B}\\s*(?:[àa] |le |le sein |du )?(?:gauche|droite?|l['’]autre)(?: c[ôo]t[ée])? (?:il |elle )?(?:n['’ ])?(?:en )?(?:a |veut |voulait )(?:pas|rien)(?: (?:voulu|pris))?(?: du tout)?${E}`, ' ', /gauche[^]*(?:droit|autre)|droit[^]*(?:gauche|autre)/iu],
    [`${B}(?:ne )?(?:me|m['’]) ?demandez? (?:pas|surtout pas) (?:de )?(?:quel c[ôo]t[ée]|quel sein|combien|lequel|l['’]heure)(?: c['’][ée]tait)?(?:,? (?:j['’]en|je|j) (?:ne )?sais (?:plus|pas)(?: rien| du tout)?)?${E}`, ' '],
    [`${B}(?:attends )?j['’ ]ai dit ${W}(?: mais)? (?:c['’ ](?:est|[ée]tait) pas (?:[çc]a|bon|vrai)|c['’ ]est faux|je me suis tromp[ée]e?)${E}`, not],
    [`${B}(?:non )?(?:attends|attendez) (?:que )?je (?:regarde|v[ée]rifie)(?: (?:le|la|sur le|sur la) \\p{L}+)?${E}`, 'non attends'],
    [`${B}(?:c['’ ]est )?(?:la|le) (?:deuxi[èe]me|troisi[èe]me|quatri[èe]me|cinqui[èe]me|\\d ?[èe]?me)(?: (?:couche|fois|caca|bib|biberon))? (?:depuis|de) (?:ce midi|midi|ce matin|hier|hier soir|la journ[ée]e|cette nuit|aujourd['’]hui|la nuit)${E}`, ' '],
    [`${B}(?:une|celle|un) que j['’ ](?:ai|avais) oubli[ée]e? (?:de |d['’])(?:noter|mettre|[ée]crire|marquer|dire|rentrer)${E}`, ' ']
  ];
  const R = { en, es, fr }; for (const l in R) R[l] = R[l].map(([a, b, c]) => [rx(a), b, c]);
  R.en.push([null, pair('en', '(?:(?:on|off|from) (?:the |her |my |each |one )?|(?:the |one )(?=side|other|left|right))(?:left|right|other|first|second|one|side|boob|breast)(?![\\p{L}])', 'minutes', 'at|around half|past|to|since|from')]);
  R.es.push([null, pair('es', '(?:en|de|por) (?:la |el |una |un |cada |mi )(?:izquierd[oa]|derech[oa]|otr[oa]|teta|pecho|lado|primer[oa]?)(?![\\p{L}])', 'minutos', 'las?|de las|(?:las|la) \\S+ y')]);
  R.fr.push([null, pair('fr', "(?:[àa]|sur|au|du|de|d['’]) ?(?:la |le |l['’]|un )?(?:gauche|droite?|autre|sein|c[ôo]t[ée])(?![\\p{L}])", 'minutes', "[àa]|vers|(?:\\d|(?:^|\\s))h|heures?|heures? et")]);
  return R;
})();
function vfLingo(text, lang) {
  const R = VF_LING[vfLang(lang)]; let s = String(text || ''); if (!R || !s) return s;
  for (const [re, to, need] of R) { if (need && !need.test(s)) continue; s = re ? s.replace(re, to) : to(s); }
  return s === text ? s : s.replace(/\s+/g, ' ').trim();
}
/* One sentence is read by eight readers in a row, and each one asks for it put right. The same answer serves for a second, with what is known of the amounts
   (VF_ASK, VF_BOTTLE, VF_GUESS), which every reader looks at after asking. */
/* 111 · what did not happen, and what usually happens, is no record ("he didn't want the breast", "suele despertarse a las tres", "il a pas encore fait caca"):
   English, Spanish and French. Each piece goes from the denial to the end of its part of the sentence. Never what was done and left halfway ("didn't finish her
   bottle", "ya no ha querido más"), nor an hour said the other way round ("didn't wake until six"). Portuguese: falado.js. */
const VF_DENY = (() => {
  const rx = x => new RegExp('(?<![\\p{L}\\d])(?:' + x + ')(?![\\p{L}])', 'iu');
  const enA = "wak(?:e|es|ing)|woke(?:n)?|sleep(?:s|ing)?|slept|nap(?:s|ped|ping)?|asleep|feed(?:s|ing)?|fed|nurs(?:e|ed|ing)|breastfe(?:d|ed)|latch(?:ed)?|breasts?|boobs?|bottles?|milk|formula|pood?|poo(?:ed|s|ing|ey)?|poop(?:ed|s|ing)?|wee(?:d|s|ing)?|pee(?:d|s|ing)?|eat(?:en|s|ing)?|bath(?:ed|s)?|bathe|pump(?:ed|ing)?|express(?:ed)?|chang(?:e|ed)|sick|vomit(?:ed|ing)?|throw(?:n|ing)? up|threw up|cough(?:ed|ing)?|cry|cried|crying|tummy time";
  const enF = "a|an|the|any|his|her|him|my|it|them|to|yet|still|even|actually|really|been|had|have|having|done|do|did|want|wanted|take|taken|taking|took|give|given|giving|get|got|go|gone|on|one|single|drink|drunk|need|needed|today|tonight|interested in|properly";
  const esV = "dorm\\p{L}*|duerm\\p{L}*|durm\\p{L}*|mam\\p{L}*|com(?:e|en|er|ido|i[óo])|beb(?:e|er|ido|i[óo])|despiert\\p{L}*|despert\\p{L}*|vomit\\p{L}*|tos(?:e|ido|er)|ba[ñn]\\p{L}+|cag\\p{L}*|llor\\p{L}*|cambiad[oa]|cambi[ée]";
  const esA = esV + "|pecho|teta|tetita|bibe(?:r[óo]n(?:es)?)?|biber[óo]n|toma|leche|caca|pis|pip[íi]|deposici\\p{L}+|siesta|ba[ñn]o|pur[ée]|papilla|fruta|cena|comida";
  const esF = "ha|han|he|hemos|hab[íi]a|hay|hac(?:e|er|ido)|hecho|hizo|quier[eo]n?|quiso|quer[íi]a|querido|querer|dado|dar|darle|di|tomado|tomar|toma|tom[óo]|cogido|coger|echado|sacado|se|me|le|lo|la|los|las|el|un|una|su|nada|de|todav[íi]a|a[úu]n|ni|al|hoy|a|en todo el d[íi]a";
  const frV = "dor\\p{L}*|t[ée]t(?:[ée]e?|er|ait|e)|bu|boit|boire|mang\\p{L}*|vom\\p{L}*|touss\\p{L}*|r[ée]veill\\p{L}*|pleur\\p{L}*|baign\\p{L}*|chang\\p{L}*|allait\\p{L}*";
  const frA = frV + "|sein|biberon|bib|lait|caca|pipi|selles|sieste|dodo|bain|pur[ée]e|compote|soupe|petit pot|t[ée]t[ée]e";
  const frF = "encore|voulu|vouloir|veut|du tout|vraiment|fait|faire|donn[ée]e?|donner|pris|prendre|tir[ée]|tirer|eu|[ée]t[ée]|du|de|des|le|la|les|un|une|son|sa|mon|au|lui|se|s|l|d|aujourd|hui";
  const sy = { en: 'rash(?:es)?|spots|cough\\p{L}*|vomit\\p{L}*|sickness|sick|diarrh\\p{L}*|blood|snot|temperature|fever|runny nose|crying|colic|hiccups', es: 'fiebre|granitos|tos|mocos|v[óo]mitos?|diarrea|sangre|manchas|c[óo]licos?|hipo|llorar', fr: "fi[èe]vre|temp[ée]rature|boutons?|toux|vomi\\p{L}*|diarrh[ée]e|sang|taches?|morve|coliques?|pleurs|pleurer" };
  const some = { en: 'well|much|long|a lot|all of|all (?:his|her)|loads|enough|any ?more|anymore|finish(?:ed)?|un(?:til)|till|before|great|as much|too (?:well|long|bad)|for long|that well|the whole|bottle of|well enough|breathing', es: 'bien|mucho|m[áa]s|tod[oa] (?:el|la|su) (?:bibe\\p{L}*|toma|papilla|pur[ée])|entero|entera|del todo|hasta|antes de|demasiado|gran cosa|respira\\p{L}*', fr: "bien|beaucoup|grand[- ]chose|longtemps|trop|tout (?:son|le)|toute (?:sa|la)|jusqu|avant|assez|plus que|fini|terminé|respire\\p{L}*" };
  return {
    en: { re: rx(`(?:(?:s?he|i|we|bub|baby|it|they|there|you)(?:['’]s|['’]ve|['’]d)? )?(?:still |just )?(?:(?:did|does|do|has|have|had|is|was|would|will)(?:n['’]?t| not)|won['’]?t|(?:s?he|i|we|baby|bub)['’](?:s|ve) not|not|never|(?:could|can)(?:n['’]?t|not) (?:get|make) (?:him|her|bub|baby)) (?:(?:${enF}) ){0,6}(?:${enA})|(?:(?:s?he|bub|baby)(?:['’]s)? )?(?:refus(?:ed|es|ing)|turned down|rejected|pushed away) (?:(?:the|his|her|my|a|to|all|both|it|take|have) )*(?:${enA})|(?:(?:s?he|bub|baby) )?(?:(?:did|would|does|has|wo)n['’]?t|(?:did|would|does|has) not|refused) (?:(?:want(?:ed)?|take|taken|have|had|go|gone|latch(?:ed)?|to|on|onto|off|from|the|her|his|my|even) ){1,6}(?:left|right|other)(?: (?:side|one|boob|breast))?|no (?:(?:sign of )?(?:a |any )?)(?:${sy.en})`), cu: rx(`(?:(?:s?he|bub|baby|we|i)(?:['’]s)? )?(?:(?:usually|normally|generally|typically|always|never|often|sometimes) (?:\\p{L}+ )?(?:wak(?:es?|ing)|falls? asleep|has|have|feeds?|sleeps?|naps?|poos|poops|wees|takes?|drinks?|eats?|goes|gets|nurses)|(?:tends?|tended|used) to (?:\\p{L}+ ){0,2}(?:${enA}|have|take|drink|go)|(?:is |due |are )?due (?:(?:a|an|his|her|another|for|the|next) )+(?:${enA})|(?:wakes|feeds|sleeps|naps|poos|eats|nurses|has a (?:feed|bottle|nap|bath|poo))(?: \\p{L}+){0,5} (?:every (?:\\p{L}+ )?(?:hours?|days?|nights?|mornings?|evenings?)|most (?:days|nights|mornings)|usually|normally|as a rule))`) },
    es: { re: rx(`(?:(?:todav[íi]a|a[úu]n|ya|hoy|tampoco) )*(?:no|nunca|jam[áa]s|tampoco) (?:(?:se|me|le|lo|la|los|las|nos|les) )*(?:(?:${esV})|(?:ha|han|he|hemos|hab[íi]a|hay|hace|hizo|hice|quier[eo]n?|quiso|quer[íi]a|di|dio|toma|tom[óo]|coge) (?:(?:${esF}) ){0,6}(?:${esA}))|(?:ha |han )?(?:rechazado|rechaz[óo]|rechaza) (?:(?:el|la|los|su|un|una) )*(?:${esA})|no (?:ha querido|quiso|quer[íi]a|quiere) (?:(?:coger|tomar|ni|de|en|mamar|del|ver) )*(?:(?:el|la) )?(?:izquierd[oa]|derech[oa]|otr[oa])(?: (?:lado|pecho|teta))?|(?:sin|ni|no hay|no tiene) (?:${sy.es})(?: ni (?:${sy.es}))*`), cu: rx(`(?:suele|sol[íi]a)n? (?:\\p{L}+ )?(?:\\p{L}+)|(?:normalmente|habitualmente|generalmente|siempre|nunca|a veces|por lo general)(?: (?:se|me|le|nos|que))* (?:duerme|mama|toma|come|bebe|despierta|hace|hago|doy|damos|ba[ñn]\\p{L}+|cena)|(?:duerme|mama|toma|come|bebe|(?:se )?despierta|hace (?:caca|pis))(?: \\p{L}+){0,4} (?:cada \\p{L}+ (?:horas?|d[íi]as?)|cada \\d+ horas|tod[oa]s l[oa]s \\p{L}+|normalmente|siempre)|antes (?:\\p{L}+ )?(?:dorm[íi]a|mamaba|tomaba|com[íi]a|hac[íi]a|beb[íi]a)|(?:ya )?(?:le|nos) toca(?:ba)? (?:(?:el|la|un|una|su|ya|otro|otra) )*(?:${esA})`) },
    fr: { re: rx(`(?:(?:il|elle|je|on|b[ée]b[ée]|j['’]|tu)\\s?(?:(?:ne|n['’]|l['’]|lui|le|la|se|me) ?)*)?(?:a|ai|as|ont|avait|est|veut|veux|voulait|fait|faisait|prend|l['’]ai|n['’]a|n['’]ai|n['’]est|l['’]a) (?:toujours )?(?:pas|jamais|rien) (?:(?:${frF})(?: |['’])){0,6}(?:${frA})|(?:(?:il|elle|b[ée]b[ée]) (?:ne |n['’])?)?(?:dort|t[èe]te|mange|boit|vomit|tousse|pleure|dormait) (?:toujours )?(?:pas|jamais|plus)|(?:(?:il|elle|b[ée]b[ée]) )?(?:a |ont )?(?:refus(?:[ée]e?|e|ait)|repouss[ée]e?) (?:(?:le|la|les|son|sa|de|du|un|une|prendre) )*(?:${frA})|(?:(?:il|elle|b[ée]b[ée]) )?(?:(?:n['’])?a|veut|voulait) pas (?:(?:voulu|veut|pris|prendre|t[ée]t[ée]|t[ée]ter|du|le|la|à|au|sein|de|sur) )*(?:l['’] ?)?(?:gauche|droite?|autre)(?: (?:c[ôo]t[ée]|sein))?|(?:(?:il|elle) )?(?:(?:n['’])?a )?(?:pas de|pas d['’]|aucune?|sans) (?:${sy.fr})(?:(?: et| ni)? (?:pas de|sans|ni)? ?(?:${sy.fr}))*`), cu: rx(`(?:(?<!comme )d['’]habitude|(?<!comme )d['’]hab|normalement|en g[ée]n[ée]ral|g[ée]n[ée]ralement|habituellement|souvent|parfois) (?:(?:il|elle|on|b[ée]b[ée]|je) )?(?:(?:se|s['’]|lui|le|la) ?)*(?:r[ée]veille|dort|t[èe]te|boit|mange|prend|fait|donne|a|endort)|(?:(?:il|elle|b[ée]b[ée]) )?(?:se )?(?:r[ée]veille|dort|t[èe]te|boit|mange|prend|fait caca)(?: \\p{L}+){0,4}? (?:toujours|toutes les (?:\\p{L}+ )?(?:heures|nuits)|tous les (?:\\p{L}+ )?(?:jours|soirs|matins)|chaque (?:jour|nuit|matin|soir)|d['’]habitude)|avant (?:il|elle|on) (?:\\p{L}+ )?(?:dormait|t[ée]tait|buvait|mangeait|prenait|se r[ée]veillait)|(?:il|elle) (?:doit|devrait|devra) (?:(?:lui|encore|bient[ôo]t) )?(?:prendre|boire|manger|t[ée]ter|dormir)`) },
    some: { en: rx(some.en), es: rx(some.es), fr: rx(some.fr) }, end: { en: /[,.;:!?]|\s(?:but|and|so|then|because|cos|only|just|though|instead|although|it was|it['’]s)(?=\s)/iu, es: /[,.;:!?]|\s(?:pero|y|luego|porque|solo|s[óo]lo|aunque|sino|as[íi] que|era|es)(?=\s)/iu, fr: /[,.;:!?]|\s(?:mais|et|puis|parce|seulement|juste|sauf|donc|car|(?=c['’](?:est|[ée]tait)))(?=\s|c['’])/iu }
  };
})();
/* the sentence with those pieces out, and the pieces */
function vfDenied(text, lang) {
  const L = vfLang(lang), D = VF_DENY[L]; let s = String(text || ''); const out = []; if (L === 'pt' || !D || /\?/.test(s)) return { text: s, out };
  for (const re of [D.re, D.cu]) for (let from = 0, k = 0; k < 6; k++) { const m = re.exec(s.slice(from)); if (!m) break; const i = from + m.index, tail = s.slice(i + m[0].length), e = VF_DENY.end[L].exec(tail), j = i + m[0].length + (e ? e.index : tail.length), piece = s.slice(i, j);
    /* an amount in it that is not an hour, nor since when: something was told as well, and is left as it was */
    const told = re === D.re && /\d/.test(vfQuick(piece, L).replace(/(?<!\p{L})(?:since|for|at|in|desde|en|hace|a las?|depuis|[àa]|il y a|for the last|this|today|hoy|hace) (?:(?:las?|the last|the past|about|around|m[áa]s de|plus de|over) )*\d+(?:[:h]\d*)?/giu, ' '));
    if (VF_DENY.some[L].test(piece) && re === D.re || told || typeof hurtFind === 'function' && (hurtFind(piece) || {}).grave) { /* ("won't wake up" is a danger, and not something that did not happen) */ from = i + m[0].length; continue; } out.push(piece.trim()); s = s.slice(0, i) + ' ' + s.slice(j); from = i; }
  return { text: out.length ? s.replace(/\s+/g, ' ').replace(/^[\s,.;]+/, '').replace(/(?:\s(?:but|and|so|pero|y|mais|et|donc))?[\s,;]*$/iu, '').trim() : s, out };
}
/* the number words in figures, only to know that there is one */
const VF_QUICK = { en: /(?<!\p{L})(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\p{L}+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)(?!\p{L})/giu, es: /(?<!\p{L})(?:dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veint\p{L}+|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien|ciento)(?!\p{L})/giu, fr: /(?<!\p{L})(?:deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|quinze|vingt|trente|quarante|cinquante|soixante|cent)(?!\p{L})/giu };
const vfQuick = (s, L) => VF_QUICK[L] ? s.replace(VF_QUICK[L], '7').replace(/7(?:[ -]7)+/g, '7') : s;
const VF_MEMO = new Map();
/* "had a bottle, not sure how much": what the person does not know is not a question to the app, when something was told before it */
const VF_UNS = {
  en: /(?<!\p{L})(?:(?:but )?i['’]?m )?(?:not (?:too |really |quite )?sure|no idea|(?:i )?don['’]?t (?:really )?(?:know|remember)|dunno|can['’]?t remember|didn['’]?t (?:see|check|look|catch|ask)|forgot)(?: exactly)? (?:how (?:much|many|long)|what (?:time|side)|which (?:side|one|boob)|when)(?: (?:it was|it lasted|(?:s?he|they) (?:had|took|drank|slept|was)))?(?!\p{L})/iu,
  es: /(?<!\p{L})(?:pero )?(?:(?:ya )?no (?:lo )?s[ée]|ni idea(?: de)?|no me acuerdo(?: de)?|no he mirado|no mir[ée]|no recuerdo)(?: exactamente| muy bien)? (?:cu[áa]nt[oa]s?|cu[áa]ndo|cu[áa]l|qu[ée] (?:lado|pecho|teta)|a qu[ée] hora|de qu[ée] (?:lado|pecho|teta))(?: (?:ha (?:tomado|sido|dormido|bebido)|fue|era))?(?!\p{L})/iu,
  fr: /(?<!\p{L})(?:mais )?(?:(?:je |j['’ ])?(?:ne |n['’])?(?:sais|suis) (?:plus|pas)(?: s[ûu]re?)?(?: trop| du tout)?|aucune id[ée]e(?: de)?|(?:je )?(?:ne )?me (?:souviens|rappelle) (?:plus|pas)(?: de)?|(?:j['’ ]ai )?pas regard[ée])(?: exactement)? (?:combien|quand|quel (?:c[ôo]t[ée]|sein)|[àa] quelle heure|de quel c[ôo]t[ée]|lequel)(?: (?:il|elle) (?:a (?:bu|pris|dormi))| c['’ ][ée]tait)?(?!\p{L})/iu
};
const VF_REQ = { en: /^\s*(?:hey |hi |ok |okay )?(?:can|could|would|will) you (?:please |just |quickly )*(?:pop|put|log|note|add|write|jot|record|mark|stick)(?: (?:down|in|this|it))* (?:that )?/i, es: /^\s*(?:me )?(?:puedes|podr[íi]as|puede)(?: por favor)? (?:apuntar|anotar|poner|registrar|marcar)(?:me)?(?: ah[íi])? (?:que )?/i, fr: /^\s*(?:est-ce que )?(?:tu (?:peux|pourrais)|peux[- ]tu|pourrais[- ]tu|vous pouvez)(?: s['’]il te pla[îi]t)?(?: me)? (?:noter|marquer|mettre|[ée]crire|ajouter|enregistrer)(?: l[àa])? (?:que |qu['’])?/i };
function vfUnsure(text, lang) {
  const L = vfLang(lang), re = VF_UNS[L], s = String(text || ''), m = re && re.exec(s); if (!m) return s; const pre = s.slice(0, m.index), post = s.slice(m.index + m[0].length);
  return pre.trim().split(/\s+/).length < 2 || /\?|(?<!\p{L})(?:should|can|could|need|debo|debe|puedo|puede|tiene que|dois|doit|peut|faut)(?!\p{L})/iu.test(s) ? s : (pre + ' ' + post).replace(/\s+/g, ' ').trim();
}
function vozFix(text, lang) {
  let fam = ''; try { fam = (S().meds || []).map(m => m.name).join('|'); } catch (e) { } const k = [lang, typeof LANG === 'string' ? LANG : '', typeof ptFala === 'function' && ptFala.off ? 1 : 0, fam, text].join('\u0001'), now = typeof performance === 'object' ? performance.now() : Date.now(), c = VF_MEMO.get(k), copy = b => { if (!Array.isArray(b)) return b; const x = b.slice(); if (b.mg) x.mg = b.mg.slice(); return x; };
  if (c && now - c.t < 1000 && now >= c.t) { VF_ASK = c.a; VF_BOTTLE = copy(c.b); VF_GUESS = c.g.map(x => ({ ...x })); return c.v; }
  const v = vozFixAll(text, lang); if (VF_MEMO.size > 60) VF_MEMO.clear(); VF_MEMO.set(k, { t: now, v, a: VF_ASK, b: copy(VF_BOTTLE), g: VF_GUESS.map(x => ({ ...x })) }); return v;
}
/* A number said without its unit where only one unit makes sense (111): "six on one side and nine on the other" are minutes, "I put eighty in the fridge" is milk, "se sacó setenta del izquierdo" is what was pumped. What can be both ("mamou quinze") stays as it is, and is asked. */
const VB_N = '(\\d{1,3})', VB_E = '(?![\\p{L}\\d]|[.,:]\\d)', VB_NOU = '(?! ?(?:ml|mls|g|gr|kg|cm|oz|on[çcz]\\p{L}*|ounces?|min|minut\\p{L}*|h|hor\\p{L}*|heures?|hours?|dias?|days?|jours?|graus|degrees|grados|degr\\p{L}*)(?!\\p{L}))', VB_B = '(?<![\\p{L}\\d.,:-])', VB_MED = /(?<!\p{L})(?:gotas?|gotinhas?|gotitas?|drops?|gouttes?|mg|comprimid\p{L}*|xarope|syrup|jarabe|sirop|vitamin\p{L}*|ben-?u-?ron|brufen|nurofen|calpol|paracetamol|ibuprofen\p{L}*|apiretal|dalsy|doliprane|advil|tylenol|novalgina|dipirona|antibi[óo]tic\p{L}*)(?!\p{L})/iu;
const VB_R = {
  pt: { side: '(?:n?[oa]|d[oa]|d?o lado|n?o peito|do peito|no peito|na mama|da mama)?', put: '(?:pus|p[ôo]s|pusemos|puseram|meti|meteu|metemos|guardei|guardou|guard[áa]mos|guardar|p[ôo]r|meter|colocar|coloquei|colocou|botei|botou|deixei|congelei|arrumei)', fr: '(?:frigor[íi]fico|frigo|geladeira|congelador|freezer|arca)', at: 'n[oa]', milk: 'ml de leite', fell: '(?:adormeceu|capotou|dormiu|apagou|caiu no sono)', L: '(?:esquerd[oa]|direit[oa])', nur: 'mamou', bag: '(?:saquinhos?|sacos?|frascos?|biber[õo]es|biber[ãa]o|potes?|mamadeiras?)', of: 'de|com' },
  en: { put: "(?:put|popped|stuck|stored|left|placed|froze|saved|chucked)", fr: '(?:fridge|freezer)', at: '(?:in|into) (?:the|our)', milk: 'ml of milk', fell: '(?:she |he |they )?(?:fell asleep|nodded off|dozed off|dropped off|conked out|passed out|was out(?: like a light| cold)?|was gone)', L: '(?:left|right)', nur: 'nursed', bag: '(?:bags?|bottles?|pots?)', of: 'of|with' },
  es: { put: '(?:puse|puso|pusimos|met[íi]|meti[óo]|metido|puesto|guard[ée]|guard[óo]|guardado|dejado|dej[ée]|congelado|congel[ée]|guardar|meter|poner)', fr: '(?:nevera|frigor[íi]fico|frigo|congelador|heladera)', at: '(?:en|a) (?:la|el)|al', milk: 'ml de leche', fell: '(?:se (?:ha )?(?:durmi[óo]|dormido|qued[óo] (?:dormid[oa]|frit[oa]|roque))|cay[óo] rendid[oa])', L: '(?:izquierd[oa]|derech[oa])', nur: 'mamó', bag: '(?:bolsitas?|bolsas?|botes?|biberones|biber[óo]n|tarros?)', of: 'de|con' },
  fr: { put: '(?:mis|met|mets|rang[ée]|gard[ée]|congel[ée]|laiss[ée]|stock[ée]|mettre|garder|ranger)', fr: '(?:frigo|r[ée]frig[ée]rateur|cong[ée]lateur|cong[ée]lo|congel)', at: '(?:au|dans le)', milk: 'ml de lait', fell: "(?:(?:elle|il|b[ée]b[ée]) )?(?:s['’]est (?:endormie?|assoupie?)|a pioncé|dort)", L: '(?:gauche|droite?)', nur: 'a tété', bag: '(?:sachets?|sacs?|biberons?|pots?|petits pots)', of: 'de' }
};
const VB_X = {}, VB_NURSE = /(?<!\p{L})(?:mam(?:ou|ar|a|ando|ei|ada|adas)|mam[óo]|mamado|tomou|pegou|pecho|peito|teta|toma|tom[óo]|t[ée]t[ée]e?s?|sein|nursed|nursing|breast\p{L}*|fed|feed|boob|latched|tirei|tir\p{L}+|sac\p{L}+|extra\p{L}+|pump\p{L}*|express\p{L}*|bomba|bebeu|drank|bu|bebi[óo]|sesta|virou|deitad\p{L}+|lying)(?!\p{L})/iu;
for (const l in VB_R) { const o = VB_R[l], x = (r, f) => new RegExp(r, f || 'giu'); VB_X[l] = {
  put: x(`(?<!\\p{L})(${o.put} (?:(?:aqui|agora|mais|outros?|another|just|now|otros?|ahora|encore|a|about|uns|unos|cerca de|environ) ){0,2})${VB_N}${VB_NOU}${VB_E}(?: (?:for|para|pour|to) \\p{L}+)?(?= (?:(?:meus|mine|de leite|of (?:breast ?)?milk|de leche|de lait) )?(?:para (?:meter|p[ôo]r|guardar) |pour mettre |to go )?(?:${o.at}) (?:${o.fr})(?!\\p{L}))`),
  bag: x(`(?<!\\p{L})(${o.bag} (?:${o.of}) )${VB_N}${VB_NOU}${VB_E}(?=[^.;]{0,30} (?:${o.at}) (?:${o.fr})(?!\\p{L}))`),
  fell: x(`(?<!\\p{L})(${VB_N.replace('(', '(?:')} ?min\\p{L}*[^.;,\\d]{0,24}?(?<!\\p{L})${o.L})((?: d[ea]l? \\p{L}+)?,?(?: (?:e|and|y|et|then|depois|luego|puis|logo|pronto|ya|j[áa]))*) (?=${o.fell}(?!\\p{L}))`), nur: o.nur }; }
const VB_SIDES = {
  pt: new RegExp(`${VB_B}${VB_N}${VB_NOU}${VB_E} ((?:de|em|num|dum) (?:um )?(?:lado|peito)(?: e|,| mais)?(?: (?:depois|logo|a seguir))?) ${VB_N}${VB_NOU}${VB_E} (?=(?:d|n)?o outro(?!\\p{L}))`, 'giu'),
  es: new RegExp(`${VB_B}${VB_N}${VB_NOU}${VB_E} ((?:de|en|por) (?:un )?(?:lado|pecho)(?: y|,| m[áa]s)?(?: (?:luego|despu[ée]s))?) ${VB_N}${VB_NOU}${VB_E} (?=(?:del|en el|por el|el) otro(?!\\p{L}))`, 'giu') };
const VB_PUMP = { pt: /(?<!\p{L})((?:tirei|extra[íi]|ordenhei|saiu|sa[íi]ram)(?: com a bomba| agora| mais)?) (\d{2,3})(?= (?:d[oa]|n[oa]|s[óo] d[oa]) (?:peito |lado |mama )?(?:esquerd|direit))/giu, es: /(?<!\p{L})((?:me saqu[ée]|se sac[óo]|me he sacado|se ha sacado|saqu[ée]|saqu[ée] con el sacaleches|me extraje)(?: ahora| otros)?) (\d{2,3})(?= (?:del|de la|en el) (?:pecho |lado |teta )?(?:izquierd|derech))/giu,
  en: /\b((?:i )?(?:pumped|expressed|got)(?: about| another)?) (\d{2,3})(?= (?:from|off|on|out of) (?:the|my) (?:left|right)\b)/gi, fr: /(?<!\p{L})((?:j['’]ai |on a |elle a )?(?:tir[ée]|exprim[ée])(?: encore| environ)?) (\d{2,3})(?= (?:du|au|à|sur le)(?: c[ôo]t[ée]| sein)? (?:gauche|droite?)(?!\p{L}))/giu };
const VB_NURN = { pt: /(?<!\p{L})(mamou(?: uns| cerca de| só)?) (\d{1,2})(?= (?:d|n)[oa] (?:(?:peito|mama|lado|maminha|maminho) )?(?:esquerd|direit))/giu, es: /(?<!\p{L})(mam[óo](?: unos| solo)?) (\d{1,2})(?= (?:del|en el|de la|en la) (?:(?:pecho|lado|teta) )?(?:izquierd|derech))/giu, en: /\b((?:nursed|breastfed|fed)(?: about| for)?) (\d{1,2})(?= (?:on|from|off) (?:the|my) (?:left|right)\b(?! ?(?:ml|hand)))/gi, fr: /(?<!\p{L})(t[ée]t[ée](?: environ)?) (\d{1,2})(?= (?:à|au|du|sur le)(?: sein| c[ôo]t[ée])? (?:gauche|droite?)(?!\p{L}))/giu };
const VB_LAST = { pt: /(?<!\p{L})(n[oa] (?:esquerd[oa]|direit[oa]|outr[oa])) (?:mais )?(\d{1,2})(?: mais)?(?=\s*(?:$|[,.;]))/giu, es: /(?<!\p{L})(en (?:el|la) (?:izquierd[oa]|derech[oa]|otr[oa])) (?:otros )?(\d{1,2})(?: m[áa]s)?(?=\s*(?:$|[,.;]))/giu, en: /\b(on the (?:left|right|other)(?: side| one)?) (?:another |for )?(\d{1,2})(?: more)?(?=\s*(?:$|[,.;]))/gi, fr: /(?<!\p{L})((?:à|au sein) (?:gauche|droite?)) (?:encore )?(\d{1,2})(?: de plus)?(?=\s*(?:$|[,.;]))/giu };
const VB_WGT = /(?<!\p{L})(?:pounds?|lbs?|libras?|livres?|weigh\p{L}*|weight|gain\p{L}*|put on|pes(?:a|ou|o|ó|ava|aba|e|er|é)|poids|pris du|engord\p{L}*)(?!\p{L})/iu;
const VB_MIN = { pt: 'minutos', en: 'minutes', es: 'minutos', fr: 'minutes' };
function vfBare(s, L) {
  if (L === 'es' || L === 'pt') s = s.replace(/(?<!(?:\p{L}|\d|[.,:-])|(?<!\p{L})(?:las?|[àa]s?|sobre|pelas?|desde|hasta|at[ée]|de) )(\d|1[0-2]|un|uno|um) co[nm] (\d|25|75) ?(?=ml(?!\p{L}))/giu, (m, a, b) => `${/\d/.test(a) ? a : 1},${b} `); /* "tres con cinco ml" is 3,5 ml, never 5 */
  const X = VB_X[L]; if (!X || !/\d/.test(s) || VB_MED.test(s)) return s; const put = a => L === 'en' ? a.replace(/^(?:popped|stuck|chucked|placed|froze)/i, 'put') : L === 'fr' ? a.replace(/^congel[ée]/i, 'mis') : a, ml = (m, a, n) => +n >= 10 && +n <= 400, M = VB_MIN[L];
  s = s.replace(X.put, (m, a, n) => ml(m, a, n) ? `${put(a)}${n} ${VB_R[L].milk}` : m).replace(X.bag, (m, a, n) => ml(m, a, n) ? `${a}${n} ${VB_R[L].milk}` : m).replace(VB_PUMP[L], (m, a, n) => `${L === 'es' ? a.replace(/^se (?:sac[óo]|ha sacado)/i, 'me saqué') : a} ${n} ml`);
  if (VB_LAST[L]) s = s.replace(VB_LAST[L], (m, a, n) => +n <= 45 ? `${n} ${M} ${a}` : m);
  if (/on[cçz]|\boz\b|ounce/i.test(s) && VF_MILK.test(s) && !VB_WGT.test(s)) s = s.replace(/(?<![\p{L}\d.,:-])(\d{1,2}(?:[.,]\d)?) ?(?:fl\.? )?(?:oz|ounces?|on[çc]as?|onzas?|onces?)(?!\p{L})\.?/giu, (m, n) => { const v = Math.round(+n.replace(',', '.') * 30); return v >= 10 && v <= 400 ? `${v} ml` : m; }); /* an ounce of milk is counted as 30 ml, as on the bottles */
  if (VB_SIDES[L]) s = s.replace(VB_SIDES[L], (m, a, b, c) => +a <= 45 && +c <= 45 ? `${a} ${M} ${b} ${c} ${M} ` : m).replace(/(?<=\d min\p{L}+ (?:de|en|em|num|dum|por) (?:un |um )?(?:lado|pecho|peito)(?: e| y|,| mais| m[áa]s)?) (?:luego|despu[ée]s|depois|logo|a seguir)(?= \d)/giu, '');
  s = s.replace(VB_NURN[L], (m, a, n) => +n <= 60 ? `${a} ${n} ${M}` : m);
  if (!VB_NURSE.test(s) && !/(?<!\p{L})sa(?:qu[ée]|c[óo]|cado|camos)(?!\p{L})/iu.test(s)) s = s.replace(X.fell, (m, a, j, off, all) => /(?:dorm|slept|asleep)/i.test(all.slice(0, off)) ? m : `${X.nur} ${a}${j.trim() ? (j[0] === ',' ? j : ',' + j) : ','} `); /* "ten minutes on the left then she fell asleep": the minutes were of the feed */
  if (L === 'fr') s = s.replace(/(?<!\p{L})(\d) (?:sachets?|sacs?) de (?=\d+ ml de lait (?:au|dans le) (?:frigo|r[ée]fri|cong))/giu, '$1 fois ');
  if (L === 'en') s = s.replace(/(\bnursed \d+ min\w* [^.;,]{0,24}(?:left|right), [^.;]{0,20}?)\b(?:was (?:out|gone)(?: like a light| cold)?|conked out|passed out)\b/gi, '$1fell asleep');
  if (L === 'fr') s = s.replace(/(?<!\p{L})((?:au |du )?sein(?: gauche| droit)?|à gauche|à droite) (et|puis|plus) (\d{2,3}) ml de (?:compl[ée]ment|suppl[ée]ment)(?!\p{L})/giu, '$1 $2 bu $3 ml de lait au biberon');
  return s;
}
function vozFixAll(text, lang) { const L0 = vfLang(lang); if (/\p{Ll},? \p{Lu}\p{Ll}/u.test(text)) { if (VF_NAMES.size > 300) VF_NAMES.clear(); for (const m of String(text).matchAll(/(?<=\p{Ll},? )\p{Lu}\p{Ll}{2,}(?![\p{L}])/gu)) { const f = VF_FLAT(m[0]); if (!(VF_DOM[L0] || VF_DOM.pt).has(f)) VF_NAMES.add(f); } } if (L0 === 'pt' && typeof cpPre === 'function') text = cpPre(text); return vfBare(vfSure(vfHalf(vfMeas(vozFix2(vfMeas(vfSaid(vfLingo(vfDeci(vgSize(String(text || ''), L0), L0), lang), L0)), lang)), lang), L0), L0)
  .replace(/(?<![\d.,:])(3[4-9]|4[0-2]) (?:e|y|et) (\d)(?= (?:graus|grados|degr[eé]s)(?!\p{L}))/gu, '$1.$2') /* «trinta e oito e dois graus»: 38.2, e nunca duas temperaturas */
  .replace(/(?<![\p{L}])mil(?:[ií]metros?|lim[eè]t(?:re|er)s?)(?![\p{L}])/giu, 'mm'); }
/* What is said of doses and measures and hides the number, put in plain words before anything is read (111). vfSaid works on the words as they came, vfSure on the figures. */
const VS_FLAT = w => VF_FLAT(w).replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');
const VS_UNIT = /^(?:ml|mls|mil[il]{1,2}lit\w+|milliliters?|millilitres?|gotas?|gotinhas?|gotitas?|drops?|gouttes?|jatos?|puffs?)$/, VS_FILL = /^(?:que|what|quoi|hum+|h?um+h|uh|er|erm|eh|euh|ah|ai|oh|foram|foi|eram|era|sim|yes|yeah|oui|si|it|was|were|fueron|fue|etait|claro)$/;
const VS_HOTN = '(?=(?:quase |almost |casi |presque )?(?:3[5-9]|4[0-2]|trinta e (?:cinco|seis|sete|oito|nove)|quarenta|thirty[ -](?:five|six|seven|eight|nine)|forty|treinta y (?:cinco|seis|siete|ocho|nueve)|cuarenta|trente[ -](?:cinq|six|sept|huit|neuf)|quarante)(?!\\p{L}| ?(?:ml|min|cm|kg|g|h|horas|minutos|minutes|hours|heures|semanas|weeks|semaines|dias|days|jours|centim)))';
const VS_NOWN = '(?:3[7-9]|4[01])(?:[.,]\\d)?)(?=\\s*(?:$|[,;](?!\\d)|[.](?!\\d)|(?:e|and|y|et|mas|but|pero|mais) ))';
const VS_NOWHOT = { pt: new RegExp('((?<!\\p{L})agora (?:já |ja )?(?:tem|está com|está a|está|tá com|tá) ' + VS_NOWN, 'giu'), en: new RegExp("(\\bnow (?:(?:he|she|it)(?: is|['’]s| has|['’]s at| is at)|(?:is|at|has)) " + VS_NOWN, 'giu'), es: new RegExp('((?<!\\p{L})ahora (?:ya )?(?:tiene|está a|está con|está en|está) ' + VS_NOWN, 'giu'), fr: new RegExp('((?<!\\p{L})maintenant (?:il |elle )?(?:a|est à|fait) ' + VS_NOWN, 'giu') };
const VS_UPTO = { pt: new RegExp('(?<!\\p{L})(?:chegou|subiu|bateu|disparou|foi|passou)(?: logo| mesmo| quase)? (?:aos|ao|a|nos|dos|para os|para|pros|pra)() ' + VS_HOTN, 'giu'), en: new RegExp('\\b(?:went up to|got up to|got to|hit|reached|shot up to|climbed to|peaked at|spiked to|spiked at)() ' + VS_HOTN, 'giu'), es: new RegExp('(?<!\\p{L})(?:lleg[óo] a|subi[óo] a|le subi[óo] a|alcanz[óo])(?: los)?() ' + VS_HOTN, 'giu'), fr: new RegExp('(?<!\\p{L})(?:est mont[ée]e? à|a atteint|a grimp[ée] à|est arriv[ée]e? à)() ' + VS_HOTN, 'giu') };
const VS_REST = { pt: /(?<!\p{L})(?:recusou|rejeitou|(?:já )?não quis(?: mais)?|deixou) (?:o resto|o que sobrou|o que restava|o fim) (?:d[oae] |do seu )(?=(?:biber\p{L}+|mamadeira)(?!\p{L}))/giu, en: /\b(?:refused|rejected|turned down|did(?:n['’]?t| not) (?:want|take)|left) (?:the |what was )?(?:rest|left|end|last)(?: bit)? (?:of|in) (?=(?:the |his |her |a )?bottle\b)/gi, es: /(?<!\p{L})(?:rechaz\p{L}+|dej\p{L}+|(?:ya )?no (?:quiso|quer[íi]a|quiere)) (?:m[áa]s )?(?:el resto|lo que quedaba|lo [úu]ltimo) (?:del |de su )(?=(?:bibe\p{L}*)(?!\p{L}))/giu, fr: /(?<!\p{L})(?:a refus[ée]e?|n['’]a pas voulu|a pas voulu|a laiss[ée]e?) (?:le reste|la fin) (?:du |de son )(?=biberon)/giu }, VS_RESTTO = { pt: 'não acabou o ', en: "didn't finish ", es: 'no terminó el ', fr: "n'a pas fini le " };
const VS_CORR = { pt: /^(?:minto|digo|enganei-me|enganei|alias|corrijo|errei|perai|desculpa)$/, en: /^(?:sorry|wait|actually|oops|scratch)$/, es: /^(?:digo|perdon|miento|corrijo)$/, fr: /^(?:pardon|enfin|plutot|oups)$/ }, VS_NO = /^(?:nao|no|not|non|pas)$/, VS_AT = /^(?:as|a|at|las|la|ha|pelas|vers|desde|since|depuis|hace|around|about|ate|until|till|past)$/;
const VS_MADE = {
  pt: /(?<!\p{L})(que (?:(?:eu|ele|ela|n[óo]s|(?:[oa] )?(?:minha |meu )?\p{L}+) )?(?:(?:lhe )?(?:tinha |tinham )?)(?:fiz|fez|fizemos|feit[oa]|cozinhei|cozi|cozid[oa]|preparei|prepar(?:ou|ad[oa])|congelei|congelad[oa]))(?: (?:ontem|hoje|esta|de|da|à|ao|logo|manhã|tarde|noite|madrugada|almoço|jantar|mais|cedo|antes|passada))+(?!\p{L})(?!(?: \p{L}+){0,3} às )/giu,
  en: /\b((?:that |which )?(?:i|we|he|she|(?:my |his |her |the )?\p{L}+) (?:had |['’]d )?(?:made|cooked|blended|mashed|prepped|steamed|batch cooked))(?: up)?(?: (?:this|last|yesterday|earlier|morning|afternoon|evening|night|today|on|sunday|the|other|day))+(?!\p{L})/giu,
  es: /(?<!\p{L})(que (?:(?:yo|[ée]l|ella|mi \p{L}+|la \p{L}+) )?(?:(?:le|se|me) )?(?:he |ha |hab[íi]a |hemos )?(?:hice|hizo|hecho|preparado|prepar[ée]|prepar[óo]|cocinado|cocin[ée]|cocin[óo]|congelado|congel[ée])(?: (?:yo|mi \p{L}+|la \p{L}+))?)(?: (?:ayer|anoche|esta|por|la|de|al|ma[ñn]ana|tarde|noche|madrugada|mediod[íi]a|hoy|temprano|antes))+(?!\p{L})/giu,
  fr: /(?<!\p{L})(qu(?:e |['’])(?:j['’]|on |il |elle |(?:ma |mon |la |le )?\p{L}+(?:-\p{L}+)? )(?:ai |a |avais |avait )?(?:fait|pr[ée]par[ée]|cuit|cuisin[ée]|mix[ée]|congel[ée])e?s?)(?: (?:hier|ce|cet|cette|matin|soir|midi|nuit|aujourd['’]hui|apr[èe]s-midi|t[ôo]t|la|veille))+(?!\p{L})/giu };
const VS_DRAWN = {
  pt: [/(?<!\p{L})(?:beb|tom|dei|deu|mam|biber)\p{L}*/iu, /(?<!\p{L})(que (?:eu )?(?:tinha tirado|tinha guardado|tirei|guardei|estava (?:no frigor[íi]fico|na geladeira)))(?: (?:ontem|hoje|de|da|à|esta|manhã|tarde|noite|madrugada|mais|cedo|antes))+(?!\p{L})/giu],
  en: [/\b(?:had|drank|gave|took|bottle|fed)\b/i, /\b((?:that |which )?i(?: had|['’]d)? (?:pumped|expressed|saved|frozen|defrosted))(?: (?:this|last|yesterday|earlier|morning|afternoon|evening|night|today))+(?!\p{L})/giu],
  es: [/(?<!\p{L})(?:beb|tom|di|dado|biber|zamp)\p{L}*/iu, /(?<!\p{L})(que (?:yo )?(?:me )?(?:hab[íi]a sacado|saqu[ée]|hab[íi]a guardado|guard[ée]))(?: (?:ayer|anoche|esta|por|la|de|ma[ñn]ana|tarde|noche|madrugada|hoy|antes))+(?!\p{L})/giu],
  fr: [/(?<!\p{L})(?:bu|pris|donn|biber)\p{L}*/iu, /(?<!\p{L})(que (?:j['’]avais|j['’]ai) (?:tir[ée]|congel[ée]|gard[ée]))(?: (?:hier|ce|cette|matin|soir|midi|nuit|t[ôo]t))+(?!\p{L})/giu] };
const VS_T3 = '(?=(?:3[4-9]|4[0-2])(?:[.,]\\d)? (?:graus|degrees|grados|degrés))', VS_TOOK = {
  pt: new RegExp('(?<!\\p{L})(?:(?:[oa] )?(?:minha|meu|[oa]) \\p{L}+ )?(?:mediu|medi|tirou|tirei|viu|vi)(?:-lhe)? a (?:febre|temperatura)(?: (?:dele|dela|d[oa] \\p{L}+))?,? (?:e |que )?(?:(?:j[áa] )?(?:deu|falou|disse|diz|tinha|tem|marcou|marcava|eram?|estava com|est[áa] com|t[áa] com) )?' + VS_T3, 'giu'),
  en: new RegExp("\\b(?:(?:my|the|his|her) (?!temp)\\p{L}+ )?(?:just )?(?:took|checked|measured|did) (?:his|her|the|baby['’]?s?) temp(?:erature)?,? (?:and |so )?(?:(?:it )?(?:was|said|says|read|reads|showed|came (?:up|out) (?:at|as)) |it['’]s )?" + VS_T3, 'giu'),
  es: new RegExp('(?<!\\p{L})(?:(?:mi|la|el|su) \\p{L}+ )?(?:le |les )?(?:ha |he )?(?:mir[óéoe]|midi[óo]|med[íi]|tom[óéoe]|mirado|medido|tomado|puesto) la (?:fiebre|temperatura)(?: a (?:la|el|mi) \\p{L}+)?,? (?:y )?(?:(?:ten[íi]a|tiene|eran?|son|dio|da|marca|marcaba|est[áa] (?:a|en)|estaba (?:a|en)) )?' + VS_T3, 'giu'),
  fr: new RegExp("(?<!\\p{L})(?:(?:ma|mon|la|le|sa) \\p{L}+(?:-\\p{L}+)? )?(?:lui )?(?:j['’]ai |a |on a |je lui ai )?(?:pris|mesur[ée]|contr[ôo]l[ée]) (?:sa|la) (?:fi[èe]vre|temp[ée]rature)(?: d[ue] \\p{L}+)?,? (?:et )?(?:(?:il|elle) (?:a|avait) |(?:c['’]est|c['’][ée]tait|[çc]a (?:fait|dit|donne)) )?" + VS_T3, 'giu') };
const VS_DEU = /(?<![\p{L}-])(?:(?:mediram|mediu|medimos|medi|mediram)-?(?:n?[oa]s?|l[oa])?(?: (?:ele|ela))?|(?:l[aoe] |lo han |la han )?(?:midieron|medido|medimos)|(?:they |she |he |we )?measured (?:him|her|it)|on l['’]a mesurée?)(?: (?:e|y|and|et))? (?:(?:deu|deram|dio|ha dado|got|it['’]s|it was|ça fait|ça a donné) )?(?=\d{2}(?:[.,]\d)? ?(?:cm|cent))/giu;
function vfSaid(s, L) {
  if (L === 'fr') s = s.replace(/(?<![\p{L}])y ?['’]a (?=\d|une?\b|deux|trois|quatre|cinq|dix|quinze|vingt|trente|quelques|environ|à peu|peu)/giu, 'il y a ').replace(/\bil il y a\b/gi, 'il y a');
  s = s.replace(/(?<!\p{L})(uma?|une?|una|le|el|o|a)(?=(?:biber\p{L}{2}|mamadeira|bottle)(?!\p{L}))/giu, '$1 '); /* "umbiberón", "abottle": the two words said in one */
  if (L === 'pt') s = s.replace(/(?<!\p{L})umamadeira(?!\p{L})/giu, 'uma mamadeira').replace(/(?<=\p{L}[,.]?) a[íi] (?=(?:(?:eu|a gente|n[óo]s|a m[ãa]e|o pai) )?(?:deit|botei|coloquei|pus|botamos|colocamos)\p{L}*(?:-\p{L}+)?(?: (?:ele|ela|o beb[êe]|a beb[êe]|o nen[êe]m?|a nen[êe]m?))?(?: (?:para|pra|a) (?:z_)?dormir| n[oa] (?:ber[çc]o|cama)|[,.]|$))/giu, ' e depois '); /* "tossiu, aí eu botei ele pra dormir" */
  if (L === 'pt') s = s.replace(/(?<!\p{L})(?:botei|coloquei|pus|meti|botamos|colocamos|pusemos|metemos)(?:-?l?[oa])?(?: (?:ele|ela))? (?=(?:para|pra|a) (?:z_)?dormir(?!\p{L}))/giu, 'deitei-o '); /* "botei ela pra dormir" */
  if (L === 'fr') s = s.replace(/(?<=\d.*) et l[àa],? (?=(?:il|elle) (?:a|est|fait) (?:à )?3)/giu, ' et maintenant '); /* "elle avait 39,2 et là elle est à 38,4" */
  if (L === 'pt') s = s.replace(/(?<!\p{L})(?:(?:eu )?vou (?:guardar|p[ôo]r|meter|congelar|botar|colocar)|tenho aqui) (?=[^.;]{1,60}(?:frigor[íi]fico|geladeira|congelador|freezer|arca)[^.;]{0,20}(?:aponta|regist[ae]|anota|toma nota|marca))/giu, 'guardei ').replace(/(?<=guardei [^.;]{1,40}) para (?:meter|p[ôo]r|guardar)(?= n[oa] (?:frigor|gelad|congel|freez|arca))/giu, '').replace(/(?<=guardei [^.;]{1,50}),? (?:toma nota|aponta|anota|marca)\s*$/iu, ''); /* "I'm going to put eighty in the fridge, write it down" */
  s = s.replace(VS_MADE[L], '$1'); { const D = VS_DRAWN[L]; if (D) s = s.replace(D[1], (m, a, off, all) => D[0].test(all.slice(0, off)) ? a : m); } /* "compote que j'ai faite ce matin": when it was cooked is not when it was eaten */
  if (L === 'en') s = s.replace(/\btonight\b/gi, 'to night') /* the evening of today, said of what is done */.replace(/\b(fridge|freezer)( [^.;,]{0,12}?)? for (?:to ?night|later|tomorrow)(?: night| morning)?\b/gi, '$1$2').replace(/(?<=\b(?:mls?|mil|of \p{L}+|it|milk|bottle|formula|drops)) went down (?:no bother|no problem|a treat|a storm|well|fine|nicely|easy|easily|ok|okay|without a (?:fuss|fight|peep))\b/giu, '');
  s = s.replace(VS_TOOK[L], { pt: 'temperatura ', en: 'temperature ', es: 'temperatura ', fr: 'température ' }[L]); /* "a avó mediu a febre dele e falou 37,3": who measured is not another thing said */
  s = s.replace(VS_DEU, { pt: 'mede ', en: 'measures ', es: 'mide ', fr: 'mesure ' }[L]); /* "mediram-no deu 61,5 cm" */
  if (L === 'pt') s = s.replace(/(?<!\p{L})(?:deit(?:ei|ou)|pus|pô-l[oa]|meti|botei|coloquei|puse?mos)(?:-?l?[oa]|-lhe| ele| ela| o beb[ée]| a beb[ée])? de (?:barrig\p{L}+ (?:para|pra) baixo|bruç\p{L}+)(?!\p{L})(?=[^.;]*(?:minuto|hora|\d ?min))/giu, 'esteve de bruços ');
  if (L === 'pt') s = s.replace(/(?<!\p{L})compri(?:d\p{L}+),? (?=\d{2}(?:[.,]\d)? cm)/giu, 'comprimento ');
  s = s.replace(VS_NOWHOT[L], { pt: '$1 graus', en: '$1 degrees', es: '$1 grados', fr: '$1 degrés' }[L]); /* "mamou às duas e agora tem 38" */
  s = s.replace(VS_UPTO[L], { pt: 'tinha ', en: 'had ', es: 'tenía ', fr: 'avait ' }[L]); /* "chegou aos trinta e nove" */
  s = s.replace(VS_REST[L], (m, i, all) => L === 'pt' && /^mam/i.test(String(all).slice(i + m.length)) ? 'não acabou a ' : VS_RESTTO[L]); /* the rest was refused: some of it was had */
  if (L === 'en') s = s.replace(/\bdropper ?full?s?\b/gi, 'dropper').replace(/\b(?:the|our|school|clinic|practice|triage|health) (?:school |health |practice |clinic |triage |baby )?nurse(?! (?:for|on|from|off|left|right|at \d|was|lasted|took \d|\d))(?= [a-z])|\b(?:the|a|our|school) (?:school |health |practice )?nurse(?= (?:just |has |had |then |also )?(?:measured|said|says|weighed|told|took|checked|came|did|wrote|rang|called|reckons|got|plotted|put|gave)\b)/gi, 'she').replace(/\bthe nurse['’]s\b/gi, 'she is');
  if (L === 'en') s = s.replace(/\b(half|quarter) past (\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) (?=(?:\d|one\b|two\b|three\b|four\b|five\b|six\b|seven\b|eight\b|nine\b|ten\b)[^,;]{0,16}\b(?:mls?|mil|millilit\w+|drops?)\b)/gi, (m, h, n) => (/^\d/.test(n) ? n : ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'].indexOf(n.toLowerCase()) + 1) + (/half/i.test(h) ? ':30 ' : ':15 ')); /* «at half past two four ml»: the hour, and then the dose */
  s = s.replace(VS_ONE[L], '1 ');
  s = s.replace(VS_KGCM, (m, k, g) => k + ' ' + g + ' ' + { pt: 'gramas', en: 'grams', es: 'gramos', fr: 'grammes' }[L] + ', ');
  { const NW = typeof NLU_NUM === 'object' ? (NLU_NUM[L] || NLU_NUM.pt).w : {}; s = s.replace(VS_WERE, (m, a, g, b, n) => (/^\d/.test(n) ? +n : NW[VS_FLAT(n)]) <= 30 ? a + g + b + n + ' ' + { pt: 'gotas', en: 'drops', es: 'gotas', fr: 'gouttes' }[L] : m); }
  if (L === 'pt') s = s.replace(/(?<![\p{L}])(?<!há (?:uns |umas |cerca de |quase )?|faz (?:uns |umas )?|tem )((?:uns |umas )?(?:meia|uma|duas|três|quatro|cinco|dez|quinze|vinte|trinta|\d{1,2}) (?:horas?|minutos|minutinhos|min)(?: e meia)?) atrás(?![\p{L}])/giu, 'há $1');
  if (L === 'pt') s = s.replace(/(?<![\p{L}])(?:está |tá |a )?medindo(?= )/giu, 'mede').replace(/(?<![\p{L}])(?:está |tá |a )?pesando(?= )/giu, 'pesa');
  if (/(?:3[4-9]|4[0-2]|trinta|treinta|trente|thirty|quarenta)/i.test(s)) s = s.replace(/(?<![\p{L}])(?:desde que (?:se )?(?:acordou|despertó)|since (?:he|she) woke(?: up)?|depuis qu['’](?:il|elle) s['’]est réveillée?|(?:au|dès le) réveil|al despertar(?:se)?|ao acordar|when (?:he|she) woke(?: up)?|quando acordou)(?: (?:da sesta|do sono|de la siesta|from (?:his|her|the) nap|de la sieste|de sa sieste))?(?![\p{L}])/giu, ' ');
  if (L === 'pt') s = s.replace(/(?<![\p{L}])(?:caiu|foi|tombou) (?:logo |já |quase )?(?:para|pra|pro) (?:o )?lado(?=[^.;]{0,30}(?<![\p{L}])(?:acordou|dormiu|cheio de sono|cheia de sono|a dormir|ferrad[oa])(?![\p{L}]))(?![^;]*(?:chão|bateu|cabeça|não acord))/giu, 'adormeceu');
  if (L === 'pt') s = s.replace(/(?<![\p{L}])fui (?:ver|medir|espreitar)(?: (?:e|a febre|a temperatura|quanto tinha))? (?=(?:trinta|quarenta|3[4-9]|4[0-2])(?![\p{L}\d]))/giu, 'tinha ').replace(/(?<=\p{L}{3} )(?<!(?<![\p{L}])(?:às|as|ás|das|dás|pelas|até|umas|volta|cerca|quase|meia|entre|para|nas|duas|desde|vinte|trinta|quarenta|cinquenta|outra|mais) )(uma|duas|três|quatro|cinco|seis|sete|oito|nove|dez|onze) (?=(?:horas )?d[ae] (?:manhã|tarde|noite|madrugada)(?![\p{L}]))/giu, (m, h, off, all) => !VS_HOT.test(all) || /(?<![\p{L}])(?:às|as|ás|ao|à|pelas|das|dás|desde|até|ate|menos|para)(?![\p{L}])/iu.test(all.slice(Math.max(0, off - 28), off)) ? m : 'às ' + h + ' ');
  if (L === 'pt') s = s.replace(/(?<![\p{L}-])ferrou(?=(?: logo| outra vez| de novo)? (?:n[oa]|num|numa|ao|às|há|pelas|a dormir|cedo|rápido|depressa)(?![\p{L}]))(?!(?: logo| outra vez| de novo)? (?:no|num) sono)/giu, 'adormeceu');
  if (!/\d|\p{L}/u.test(s) || !/(?<![\p{L}])(?:ml|mls|mili\p{L}+|milli\p{L}+|got\p{L}+|drops?|gouttes?|jatos?|puffs?)(?![\p{L}])/iu.test(s)) return s;
  // an amount said twice or put right, of a medicine (up to 40): "quatro gotas não três foram três", "five no not five two point five ml", "4 ml enfin non 3 ml"
  const NW = typeof NLU_NUM === 'object' ? (NLU_NUM[L] || NLU_NUM.pt).w : {}, W = s.split(/\s+/), F = W.map(VS_FLAT), nx = []; const POINT = /^(?:virgula|coma|virgule|point|ponto|punto)$/, val = f => /^\d{1,2}(?:[.,]\d{1,2})?$/.test(f) ? +f.replace(',', '.') : NW[f];
  for (let i = 0; i < F.length; i++) { const raw = W[i].replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''); let v = val(/^\d/.test(raw) ? raw : F[i]), j = i + 1; if (v == null || !(v <= 40)) continue; if (POINT.test(F[j] || '') && val(F[j + 1]) != null && val(F[j + 1]) < 100) { v = +(v + '.' + val(F[j + 1])); j += 2; } else if (/^(?:e|y|et)$/.test(F[j] || '') && /^(?:meio|medio|demi|demie)$/.test(F[j + 1] || '')) { v += .5; j += 2; } else if (F[j] === 'and' && F[j + 1] === 'a' && F[j + 2] === 'half') { v += .5; j += 3; } nx.push({ v, i, j, w: W[i] }); i = j - 1; }
  for (let a = 0; a + 1 < nx.length; a++) {
    const A = nx[a]; if (VS_AT.test(F[A.i - 1] || '') || NW[F[A.i - 1]] >= 20 || L === 'en' && /^(?:oh|o)$/.test(F[A.i - 1] || '') && val(F[A.i - 2]) != null || /^(?:e|y|et)$/.test(F[A.i - 1] || '') && NW[F[A.i - 2]] >= 20 || a && nx[a - 1].tens && nx[a - 1].j === A.i) { A.tens = 1; continue; } /* «thirty six six mls» is 36 */ let k = A.j, u = VS_UNIT.test(F[k] || '') ? W[k++] : '', mid = [], corr = 0, no = 0, same = 0, last = A, end = k, vs = [A.v], n = a + 1, ok = true, stop = 0;
    while (k < W.length && !stop) { const f = F[k], N = nx[n] && nx[n].i === k ? nx[n] : null;
      if (N) { if (!corr && !no && N.v !== last.v) { ok = false; break; } if (VS_AT.test(F[k - 1])) { ok = false; break; } if (/^(?:h|horas?|hours?|heures?|min\w*|vez|vezes|times|fois|veces|dias?|days?|jours?|graus|kg|quilos?|kilos?|cm)$/.test(F[N.j] || '')) { ok = false; break; } if (vs.includes(N.v)) same = 1; vs.push(N.v); last = N; k = N.j; n++; if (VS_UNIT.test(F[k] || '')) { if (u && VS_FLAT(u)[0] !== F[k][0]) { ok = false; break; } u = u || W[k]; k++; } end = k; continue; }
      if (!u && vs.length > 1 && VS_UNIT.test(f)) { u = W[k++]; end = k; continue; } if (VS_CORR[L].test(f)) { corr = 1; k++; continue; } if (VS_NO.test(f)) { no = 1; const nn = nx[n]; if (/^(?:nao|no|non)$/.test(f) && nn && nn.i - k <= 4 && (/[,.;]$/.test(W[k]) || nn.v % 1 && !VS_UNIT.test(F[nn.j] || ''))) corr = 1; /* "dois ml de brufen, não, dois e meio" */ if (/^(?:foram|eram|fueron|eran|was|were|etait|c'etait|it|sao|son)$/.test(F[k + 1] || '')) corr = 1; k++; continue; } if (VS_FILL.test(f) && (corr || no || vs.length > 1 || f === 'que' || f === 'what')) { k++; continue; } if (!f) { k++; continue; }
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
      t = t.replace(/(?<![\d.,:/])(3[4-9]|4[0-2])[.,](\d)(?![\d]|[.,:]\d)(?! ?(?:kg|g|ml|cm|quil|kil|min|h|h\p{L}+|%|euros|got\p{L}*|drops?|gouttes?|mg|mcg|µg|ui|iu|mili\p{L}+|milli\p{L}+|unid\p{L}+|units?|graus|deg|gra)(?![\p{L}]))/giu, (m, a, b) => a + sep + b + deg);
      t = t.replace(VS_INT, m => m + deg); }
    else if (!no && !milky && L === 'fr') t = t.replace(VS_INT, m => /degr/i.test(t) ? m : m + deg);
  }
  t = t.replace(/(?<![\d.,:/])(3[4-9]|4[0-2]) (?=\1[.,]\d (?:graus|degrees|grados|degr))/g, ''); /* «37 7 non 37,4», already put right */
  t = t.replace(VS_TWICE, (m, a, mid, b) => VS_TWNO.test(mid) || !VS_TWCORR[L].test(mid) ? m : b + ' '); /* «trinta e sete e nove, não, trinta e sete e dois»: the last one */
  t = t.replace(VS_ATQ, '').replace(VS_KGCM2, (m, a) => a + ', ' + { pt: 'mede', en: 'measures', es: 'mide', fr: 'mesure' }[L] + ' ');
  return t;
}
/* 111 (causa 11) · The tenths said in words, of temperatures, weights and lengths, put in figures with their unit before anything else is read:
   "trente-sept deux", "treinta y siete con dos", "thirty-eight and a half", "quatro e novecentos", "seis quilos e duzentos", and the same put right in the middle.
   A number of an hour, of millilitres, of minutes or of a dose is never taken: what comes before and after it decides. */
const VD_ZERO = /^(?:zero|cero)$/, VD_POINT = /^(?:virgula|ponto|point|coma|punto|virgule|dot)$/, VD_WITH = /^(?:con|com)$/, VD_AND = /^(?:e|y|et|and)$/, VD_HUND = /^(?:cent|cents|hundred)$/;
const VD_DEG = /^(?:graus?|degrees?|grados?|degres?|celsius)$/, VD_TENTH = /^(?:decimas?|tenths?|dixiemes?)$/, VD_KG = /^(?:kgs?|quilos?|kilos?|kilogram\w*|quilogram\w*|kilogramm\w*)$/, VD_GR = /^(?:g|gr|gram[ao]s?|grams?|grammes?)$/, VD_CM = /^(?:cms?|centimetr\w*|centimeter\w*)$/;
const VD_UNIT = /^(?:m|ml|mls|mil|mille|mili\w+|milli\w+|min|mins|minut\w*|h|hor\w+|hour\w*|heures?|vez|vezes|veces|times|fois|dias?|days?|jours?|semanas?|weeks?|semaines?|mes|meses|months?|mois|anos?|years?|ans|got\w+|drops?|gouttes?|jatos?|puffs?|oz|ounces?|on[czc]as?|onces?|lbs?|pounds?|euros?|doses?|dosis|colher\w*|cuchar\w*|spoon\w*|cuilleres?|por|percent|pour|fraldas?|nappies|diapers|panales|couches|biberoes|biberones|biberons|bottles|feeds|tomas|tetees|mamadas|mg|mcg|ui|iu|pm|am|oclock|o'clock|segundos?|seconds?|secondes?)$/;
const VD_TCUE = /^(?:temperaturas?|temperatures?|temps?|febr\w+|fever\w*|fiebre|fievre|termometro\w*|thermomet\w+|quentinh\w+|quente\w*|warm|hot|calent\w+|caliente|chaude?|ardia|arder|ardiendo|ardendo|burning|brulant\w*|axilas?|aisselles?|armpit|sobaco|calor)$/;
const VD_LEN = /^(?:mede|mediu|media|medem|mediram\S*|medimos|mide|midio|midieron|medido|mesure|mesurait|mesuree?|measures?|measured|comprimento|comprid\w+|altura|estatura|length|height|long|tall|talla|longitud|largo|taille|cabec\w+|cabez\w+|cabecita|perimetro\w*|perimetre|cefalico|head|tete|circumference|cranien|craniano|medindo|midiendo|mesurant|measuring|head's|heads)$/, VD_WGT = /^(?:pes(?:a|ou|ava|o|am|ei|amos|aram|aba|aron|ada|ado|ando)(?:-\w+)?|peso|balanca|bascula|weigh\w*|weight|scales?|pese\w*|pesait|poids|balance)$/;
const VD_FED = /^(?:mam(?:ou|a|ar|ei|ada)|beb(?:eu|e|er|io|ido)|bebió|tom(?:ou|o|ado|ar)|papou|drank|drink\w*|fed|took|had|bu|boit|pris|prend|tete|tetee|tire\w*|tirei|tirou|extrai\w*|saque|saco|sacado|pumped|expressed|dorm\w+|slept|durmio|dormi|biber\w+|bottle|bib|mamadeira|bibe)$/;
const VD_BE = /^(?:tem|tinha|teve|esta|estava|ta|tava|estao|deu|dava|marc\w+|diz|disse|dizia|era|foi|é|is|was|has|got|reads?|reading|says?|said|showed|shows?|hit|its|it's|he's|she's|hes|shes|running|temp's|tiene|tenia|dio|daba|pone|ponia|sali[oa]|esta|estaba|sale|a|as|ai|avait|est|etait|affich\w+|indiqu\w+|dit|disait|donne|fait|faisait|acusou|chegou|subiu|passou|bateu|falou|registou|vi|leio)$/, VD_ADV = /^(?:a|aos?|uns|os|nos|so|ja|agora|around|about|just|only|now|at|up|to|on|exactly|solid|em|en|de|unos|los|juste|quase|almost|casi|presque|com|con|para|pros?|pra|ya|deja|encore|still|ainda|todavia|like|tipo|mesmo|logo|the|le|la)$/;
const VD_ROUND = /^(?:cert\w+|redond\w+|justos?|cravad\w+|exat\w+|exact\w*|dead|flat|pile|clavad\w+)$/, VD_ONE = /^(?:um|un|uno|one|une|uma|una)$/;
const VD_NEXT = /^(?:e|y|et|and|but|so|mas|pero|mais|o|ele|ela|eu|il|elle|on|je|j'\w+|ca|c'\w+|he|she|it|i|we|he's|she's|it's|i'm|i've|we're|que|qui|this|at|under|in|when|now|today|dans|sous|a|as|ao|ha|hace|ce|cette|esta|este|hoy|hoje|agora|ahora|maintenant|debaixo|na|no|en|el|la|le|les|madre|pobre\w*|tadinh\w+|the|poor|not|nao|non|pas|porque|parce|because|alors|donc|entao|entonces|asi|depois|then|puis|luego|an|half|il|y|about|desde|depuis|since|quand|quando|cuando|coitad\w+|meu|minha|vamos|vou|bon|ben|pauvre|desculpa|perdon|pardon|sorry|wait|espera|attends|oh|ai|ay|ah|menos|estou|estoy|vai|va|is|which|with|com|con|avec|before|after|antes|apres|avant|despues|pronto|ja|ya|deja|de|just|mum|dad)$/;
const VD_MARK = { pt: /^(?:nao|minto|digo|dizer|enganei\S*|enganou\S*|alias|afinal|desculpa|perdao|perai|pera|espera|corrijo|errei|errado|melhor)$/, en: /^(?:no|sorry|wait|actually|oops|scratch|mean|rather|nope|hang)$/, es: /^(?:no|digo|perdon|perdona|miento|espera|corrijo|bueno|mejor|equivoque)$/, fr: /^(?:non|pardon|enfin|plutot|oups|attends|trompee?|erreur|rectifie)$/ };
const VD_BELG = [[/(?<!\p{L})septante[- ]et[- ]une?(?!\p{L})/giu, 'soixante et onze'], [/(?<!\p{L})nonante[- ]et[- ]une?(?!\p{L})/giu, 'quatre-vingt-onze'], [/(?<!\p{L})(septante|nonante)(?:[- ](deux|trois|quatre|cinq|six|sept|huit|neuf))?(?!\p{L})/giu, (m, a, u) => (/^s/i.test(a) ? 'soixante-' : 'quatre-vingt-') + (u ? { deux: 'douze', trois: 'treize', quatre: 'quatorze', cinq: 'quinze', six: 'seize', sept: 'dix-sept', huit: 'dix-huit', neuf: 'dix-neuf' }[u.toLowerCase()] : 'dix')], [/(?<!\p{L})(?:h?uitante|octante)(?:[- ]et)?(?=[- ](?:une?|deux|trois|quatre|cinq|six|sept|huit|neuf)(?!\p{L}))/giu, 'quatre-vingt'], [/(?<!\p{L})(?:huitante|octante)(?!\p{L})/giu, 'quatre-vingts']]; /* Belgium and Switzerland */
/* the whole number that starts at a word: { v, j } (j: the word after it) */
function vdNum(W, F, i, NW, L) {
  if (/^\d{1,4}$/.test(F[i] || '')) return { v: +F[i], j: i + 1, fig: 1 }; let v = null, j = i, last = 0;
  const one = w => { const x = VD_HUND.test(w) ? 100 : /^vingts$/.test(w) ? 20 : NW[w]; if (typeof x !== 'number') return false; if (v == null) { v = x; last = x; return true; }
    if (x === 100 && VD_HUND.test(w)) { if (v > 9) return false; v *= 100; last = 100; return true; } if (L === 'fr' && x === 20 && last === 4 && v % 100 === 4) { v += 76; last = 80; return true; }
    if (x < 100 && last >= 100 && v % 100 === 0 || x < 10 && last >= 20 && last < 100 && v % 10 === 0 || L === 'fr' && x >= 10 && x < 20 && (last === 60 || last === 80) || L === 'fr' && last === 10 && x >= 7 && x < 10 && v % 10 === 0) { v += x; last = x; return true; } return false; };
  while (j < F.length) { let k = j; if (v != null && /^(?:e|y|et|and)$/.test(F[k]) && (last >= 20)) { k++; while (F[k] && F[k] === F[k - 1]) k++; } const parts = (F[k] || '').split('-').filter(p => p && !/^(?:e|et|y|and)$/.test(p)), sv = v, sl = last; if (!parts.length || !parts.every(one)) { v = sv; last = sl; break; } j = k + 1; if (/[,.;:!?]$/.test(W[k])) break; }
  return v == null ? null : { v, j };
}
/* what comes after the whole number: ".2", " e dois", " con cinco", " et demi" → { d: '2', j, how } */
function vdTen(W, F, n, NW, L, big) {
  if (/[,.;:!?]$/.test(W[n.j - 1])) return null; let k = n.j, how = ''; if (VD_POINT.test(F[k] || '')) { how = 'point'; k++; } else if (VD_WITH.test(F[k] || '')) { how = 'point'; k++; } else if (VD_AND.test(F[k] || '')) { how = 'and'; k++; }
  if (how && /^(?:meio|meia|medio|media|demie?)$/.test(F[k] || '')) return { d: '5', j: k + 1, how: 'half' }; if (L === 'en' && how === 'and' && F[k] === 'a' && F[k + 1] === 'half') return { d: '5', j: k + 2, how: 'half' }; if (how === 'point' && VD_ZERO.test(F[k] || '')) return { d: '0', j: k + 1, how };
  const m = vdNum(W, F, k, NW, L); if (!m || m.fig && how === '' && n.fig && F[k].length > 1 && !big) return null; 
  if (m.v > 100 && m.v % 100 && VD_CM.test(F[m.j] || '')) for (let e = m.j - 1; e > k; e--) { const h = vdNum(W.slice(0, e), F.slice(0, e), k, NW, L); if (h && h.v % 100 === 0) return { d: String(h.v), v: h.v, j: h.j, how, k }; } /* "cinco quilos e cem e cinquenta e oito centímetros": the grams end where the centimetres begin */
  if (how === 'point' && m.v < 10) { const q = vdNum(W, F, m.j, NW, L); if (q && q.v < 10 && !/[,.;:!?]$/.test(W[m.j - 1]) && VD_KG.test(F[q.j] || '')) return { d: '' + m.v + q.v, v: m.v * 10 + q.v, j: q.j, how, k }; } /* "four point seven five kilos" */
  return { d: String(m.v), v: m.v, j: m.j, how, one: VD_ONE.test(F[k]), k };
}
const VF_ZERO = /(?<![\p{L}\d.,:])(?:zero|cero|z[ée]ro|nought|naught)(?: con| point| ponto| punto)? (\d|\p{L}{2,8})( ?(?:de )?(?:ml|mg|mil[ií]?l\p{L}*|milig\p{L}*|millig\p{L}*))(?!\p{L})/giu;
const VF_GLUE = /(?<!\p{L})(\p{L}{2,}?)(ml|cm|kg|mg|min)(?!\p{L})/iu;
function vfDeci(s, L) {
  if (L === 'fr') for (const [re, to] of VD_BELG) s = s.replace(re, to);
  const NW = typeof NLU_NUM === 'object' ? (NLU_NUM[L] || NLU_NUM.pt).w : {}; if (!/\d|\p{L}/u.test(s)) return s;
  s = s.replace(VF_ZERO, (m, w, u) => { const n = /^\d$/.test(w) ? +w : NW[VF_FLAT(w)]; return n >= 1 && n <= 9 ? '0,' + n + u : m; }); /* "zero três ml" is 0,3 ml and never 3: a zero said before a dose is there for a reason */
  if (VF_GLUE.test(s)) s = s.replace(new RegExp(VF_GLUE.source, 'giu'), (m, w, u) => NW[VF_FLAT(w)] != null ? w + ' ' + u : m); /* "setenta e doiscm": the number first, and only then its unit */
  const W = s.split(/\s+/).filter(Boolean), F = W.map(w => /^é[,.]?$/i.test(w) ? 'é' : VS_FLAT(w).replace(/[’`´]/g, "'")), sep = L === 'en' ? '.' : ',', U = { pt: ['graus', 'quilos', 'cm'], en: ['degrees', 'kilos', 'cm'], es: ['grados', 'kilos', 'cm'], fr: ['degrés', 'kilos', 'cm'] }[L]; if (!U) return s;
  const N = []; for (let i = 0; i < W.length;) { const n = /^(?:um|uma|un|una|uno|une|a|one)$/.test(F[i]) ? null : vdNum(W, F, i, NW, L); if (n) { N.push({ ...n, i }); i = n.j; } else i++; } if (!N.length) return s;
  const hot = F.some(f => VD_TCUE.test(f)), heavy = F.some(f => VD_WGT.test(f) || VD_KG.test(f)), out = [];
  const cue = i => { for (let k = i - 1; k >= 0 && k >= i - 16; k--) { const f = F[k]; if (VD_WGT.test(f) || VD_KG.test(f)) return ['W', k]; if (VD_CM.test(f)) return ['L', k]; if (VD_LEN.test(f) && !(/^med|^mid|^mes|^meas/.test(f) && F.slice(k + 1, i).some(x => VD_TCUE.test(x)))) return ['L', k]; if (VD_TCUE.test(f) || VD_DEG.test(f)) return ['T', k]; if (VD_FED.test(f) && !(f === 'a' || f === 'had')) return ['F', k]; if (/[.;!?]$/.test(W[k]) && k < i - 1) break; } return ['', -1]; };
  const be = i => { let k = i - 1; while (k > 0 && k > i - 4 && VD_ADV.test(F[k]) && !(VD_BE.test(F[k]) && !VD_ADV.test(F[k]))) { if (L === 'fr' && F[k] === 'a' && /^(?:il|elle|on|bebe|l'\w+)$/.test(F[k - 1] || '')) return true; k--; } return k >= 0 && VD_BE.test(F[k]) && !(L !== 'fr' && F[k] === 'a'); };
  const near = N.some(n => n.v >= 34 && n.v <= 42);
  for (const n of N) { const p = F[n.i - 1] || '', pp = F[n.i - 2] || '', after = N.find(x => x.j === n.i || x.j === n.i - 1 && VD_AND.test(p)), clock = after && !(after.used) || VD_ONE.test(p) || VD_AND.test(p) && VD_ONE.test(pp) || /^(?:h|horas?|hours?|heures?|past|to|menos|moins)$/.test(p) || VD_AND.test(p) && /^(?:h|horas?|heures?|hours?)$/.test(pp); if (n.v == null || after && after.end > n.i) continue;
    const next = j => F[j] || '', unit = j => VD_UNIT.test(next(j)) || VD_GR.test(next(j)) || /^\d/.test(next(j)) && !/^\d{1,2}[:h]/.test(next(j)) || next(j) === 'de' && /^(?:leit\w*|formula|leche|lait|milk|cada|lata)$/.test(next(j + 1));
    /* temperature */
    if (n.v >= 34 && n.v <= 42 && !clock) { let j = n.j, dg = 0; const [c, at] = cue(n.i), b = be(n.i); if (VD_DEG.test(next(j))) { dg = 1; j++; } let t = vdTen(W, F, { ...n, j }, NW, L); if (n.v >= 40 && n.fig && t && t.how === 'and') t = null;
      const fwd = [0, 1, 2, 3].some(q => { const f = next((t ? t.j : j) + q); return q < 1 && VD_CM.test(f) || q < 1 && VD_KG.test(f) || q >= 1 && q <= 2 && /^(?:cabec\w+|perimetro|cabeza|tete|head|comprimento|circumference)$/.test(f) && /^(?:de|d[aeo]|the|sa|la|round|around)$/.test(next((t ? t.j : j) + q - 1)); });
      const tw = [0, 1, 2].some(q => VD_TCUE.test(next((t ? t.j : j) + q)) && (!q || [0, 1].slice(0, q).every(z => /^(?:de|d[aeo]|of|la|el|um|un)$/.test(next((t ? t.j : j) + z))))), gap = at >= 0 && N.some(x => x.i > at && x.j <= n.i && VD_UNIT.test(F[x.j] || '')), ill = !fwd && tw || !fwd && !(c === 'W' || c === 'L' && !(b && hot && at < n.i - 6)) && (c !== 'F' || b || gap || /^(?:with|com|con|avec)$/.test(p));
      if (t && t.how !== 'half' && (!(t.v >= 1 && t.v <= 9) && t.d !== '0' || t.one && t.how !== 'point' && !(t.j >= F.length || /[,.;!?]$/.test(W[t.j - 1]) || VD_NEXT.test(next(t.j))) || unit(t.j) && !VD_TENTH.test(next(t.j)) || VD_POINT.test(next(t.j)) || VD_KG.test(next(t.j)))) t = null; if (t && t.how === 'half' && unit(t.j)) t = null;
      if (ill && t && !(dg === 0 && c === 'F' && !b && !gap)) { let e = t.j; if (VD_TENTH.test(next(e))) e++; if (VD_DEG.test(next(e))) e++; Object.assign(n, { k: 'T', x: n.v + (t.d === '0' ? '' : sep + t.d), end: e, u: U[0], used: 1 }); out.push(n); continue; }
      if (!dg && ill && !t && (b || c === 'T') && !unit(n.j)) { if (VD_ROUND.test(next(n.j))) { Object.assign(n, { k: 'T', x: String(n.v), end: n.j + 1, u: U[0], used: 1 }); out.push(n); continue; } n.maybe = b; n.first = 'T'; } }
    /* weight */
    if (n.v >= 1 && n.v <= 25 && heavy && !clock && !/^(?:as|las|alas|at|pelas|das|ate|until|till|vers)$/.test(p)) { const kg = VD_KG.test(next(n.j)), t = vdTen(W, F, kg ? { ...n, j: n.j + 1 } : n, NW, L, 1), [c] = cue(n.i); if (t && (kg || c === 'W' || VD_KG.test(next(t.j)))) { let e = t.j, d = null; const g = VD_GR.test(next(e)), k2 = VD_KG.test(next(e));
        if (t.how !== 'half' && t.v >= 100 && t.v < 1000 && t.how !== 'point' | 0 || t.how === 'point' && t.v >= 100 && t.v < 1000) d = t.v / 1000; else if (t.how === 'half') d = .5; else if (g && t.v >= 10 && t.v < 1000) d = t.v / 1000; else if (L === 'fr' && kg && t.how !== 'and' && t.v >= 10 && t.v < 100) d = t.v / 100; else if ((t.how === 'point' || kg && t.how === '' || kg && t.how === 'and' && t.v < 10 && (e >= F.length || /[,.;!?]$/.test(W[e - 1]) || VD_NEXT.test(next(e)))) && t.v >= 1 && t.v < 100) d = +('.' + t.d);
        if (d != null && !(VD_UNIT.test(next(e)) && !g) && !VD_CM.test(next(e)) && !(t.one && t.how !== 'point' && !(e >= F.length || VD_NEXT.test(next(e))))) { if (g || k2) e++; Object.assign(n, { k: 'W', x: String(+(n.v + d).toFixed(3)).replace('.', sep), end: e, u: U[1], used: 1 }); out.push(n); continue; } } if (kg && c !== 'F' || c === 'W' && (kg || out.some(x => x.k === 'W'))) { Object.assign(n, { k: 'W', x: String(n.v), end: n.j + (kg ? 1 : 0), u: U[1], used: 1, whole: 1 }); if (kg) { out.push(n); continue; } } else if (c === 'W' && !unit(n.j)) n.first = 'W'; }
    /* length, head */
    if (n.v >= 30 && n.v <= 110 && !clock) { const t = vdTen(W, F, n, NW, L), [c] = cue(n.i); if (t && (t.how === 'half' || t.how === 'point' && t.v < 10) && (VD_CM.test(next(t.j)) || (c === 'L' || next(t.j) === 'de' && VD_LEN.test(next(t.j + 1))) && !unit(t.j))) { const e = VD_CM.test(next(t.j)) ? t.j + 1 : t.j; Object.assign(n, { k: 'L', x: n.v + sep + t.d, end: e, u: U[2], used: 1, bare: c !== 'L' && !VD_LEN.test(next(e)) && !VD_LEN.test(next(e + 1)) }); out.push(n); } else if (c === 'L' && !t && !unit(n.j) && heavy && n.v <= 80 && n.v >= (F.slice(Math.max(0, n.i - 5), n.i).some(f => /^(?:cabe|head|tete|perim)/.test(f)) ? 30 : 45) && F.slice(Math.max(0, n.i - 4), n.i).some(f => VD_LEN.test(f))) { Object.assign(n, { k: 'L', x: String(n.v), end: n.j + (VD_CM.test(next(n.j)) ? 1 : 0), u: U[2], used: 1 }); out.push(n); } else if ((c === 'L' && !unit(n.j) || VD_CM.test(next(n.j))) && !t) n.first = 'L'; }
  }
  if (out.some(n => n.k === 'T')) for (const n of N) if (n.maybe && !n.used && !VD_UNIT.test(F[n.j] || '')) { Object.assign(n, { k: 'T', x: String(n.v), end: n.j, u: U[0], used: 1 }); out.push(n); }
  for (const n of N) if (!n.used && n.first) { const b = out.find(x => x.k === n.first && x.i > n.i); const cm = VD_CM.test(F[n.j] || '') ? 1 : 0; if (b && (b.i - n.j <= 12 && F.slice(n.j, b.i).some(f => VD_MARK[L].test(f)) || b.i === n.j + cm && String(b.x).split(sep)[0] === String(n.v))) { Object.assign(n, { k: n.first, x: String(n.v), end: n.j + cm, u: U['TWL'.indexOf(n.first)], used: 1, whole: 1 }); out.push(n); } } /* "thirty nine no wait thirty eight point nine" */
  if (!out.length) return s; out.sort((a, b) => a.i - b.i);
  /* put right in the middle, or said twice: the last one of the same kind */
  for (let q = 0; q + 1 < out.length; q++) { const a = out[q], b = out[q + 1]; if (a.k !== b.k) continue; const mid = F.slice(a.end, b.i); if (mid.length > 12 || N.some(x => x.i >= a.end && x.i < b.i && !x.used && (x.v > 9 || VD_UNIT.test(F[x.j] || '')))) continue; const txt = W.slice(a.end, b.i).join(' ');
    if (a.k === 'T' && mid.length <= 2 && mid.length && mid.every(f => /^(?:para|pra|pros?|to|a|aos?|ate|down|up|until|hasta|jusqu'a|los)$/.test(f)) && /^(?:de|from|dos)$/.test(F[a.i - 1] || '')) { b.i = a.i - 1; b.kept = 1; a.off = 1; continue; } /* "baixou de 38,7 para 37,4" */
    const same = (a.x === b.x && mid.length <= 3 || a.whole && !mid.length && a.x === b.x.split(sep)[0]) && !mid.some(f => /^(?:as|at|las|vers|depois|then|agora|now)$/.test(f)); if (same || mid.some(f => VD_MARK[L].test(f)) && !VS_TWNO.test(txt.replace(/(?<!\p{L})(?:outra vez|já|ya)(?!\p{L})/giu, ' '))) { b.i = a.i; b.bare = a.bare; b.kept = 1; a.off = 1; } }
  const R = []; let i = 0; for (const n of out) { if (n.off || n.whole && !n.kept) continue; if (n.i < i) continue; R.push(...W.slice(i, n.i)); if (n.k === 'T' && /^(?:agora|now|ahora|maintenant)$/.test(F[n.i - 1] || '')) R.push({ pt: 'está com', en: 'is', es: 'tiene', fr: 'il a' }[L]); if (n.k === 'L' && n.bare) R.push({ pt: 'mede', en: 'measures', es: 'mide', fr: 'mesure' }[L]); const tail = (/[,.;!?]+$/.exec(W[n.end - 1]) || [''])[0]; R.push(n.x + (n.k === 'W' && n.whole && VD_KG.test(F[n.end - 1]) ? ' ' + W[n.end - 1].replace(/[,.;!?]+$/, '') : ' ' + n.u) + (n.k === 'T' && !tail && /^(?:agora|now|ahora|maintenant)$/.test(F[n.end] || '') && out.some(x => x.k === 'T' && x.i > n.i) ? ',' : tail)); i = n.end; }
  R.push(...W.slice(i)); return R.join(' ');
}
/* 111 · What is weighed and measured at a visit, told in the middle of talk: "está com cinco e cem, minto, cinco e duzentos", "a fita marcou cinquenta e oito", "e quatro quilos e seiscentos e
   cinquenta e cinco de comprimento". The kilos and the centimetres get the word that was left out, so that neither eats the other. */
const VGS_H = '(?:cem|cento e cinquenta|duzentos|trezentos|quatrocentos|quinhentos|seiscentos|setecentos|oitocentos|novecentos|[1-9][05]0)', VGS_U = '(?:dois|tr[êe]s|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|catorze|quatorze|[2-9]|1[0-4])';
const VGS_KG = new RegExp(`(?<![\\p{L}\\d.,:])(?<!(?<!\\p{L})(?:às|as|pelas|das|até|ate|há|ha|faz|de|menos|desde|dia|e) )(${VGS_U}) e (${VGS_H})(?![\\p{L}\\d:]|[.,]\\d| e (?:trinta|vinte|dez|cinco|um|uma|\\d)| ?(?:ml|mil|mililitros?|mg|miligramas|euros?|metros|passos|vezes|de leite|gotas|pessoas|pontos|minutos|quil\\p{L}+))`, 'giu'), VGS_NOT = /(?<![\p{L}])(?:leite|biber\p{L}+|mamadeira|ml|mililitros|mg|euros|escudos|bebeu|mamou|bomba|pre[cç]o|pagu\p{L}+|custou)(?![\p{L}])/iu;
const VGS_TAPE = { pt: /(?<![\p{L}])(?:(?:n?a )?(?:fita|craveira|r[ée]gua)(?: m[ée]trica)?|(?:esticad|deitad)[oa]|de ponta a ponta) (?:deu|marcou|marca|dava|disse|dizia|foram|s[ãa]o|ficou em|tem|tinha|mediu)(?:-?lhe)? (?:uns |umas )?(?=\d\d|quarenta|cinquenta|sessenta|setenta|oitenta)/giu, en: /\b(?:the )?(?:tape(?: measure)?|(?:she |he )?stretched(?: right)? out)(?: she| he)? (?:said|showed|read|was|came to|says|got to) (?=\d\d|forty|fifty|sixty|seventy|eighty)/gi, es: /(?<![\p{L}])(?:la )?(?:cinta(?: m[ée]trica)?|regla|estirad[oa]) (?:marc[óo]|dio|dec[íi]a|dijo|daba|marca|fueron) (?=\d\d|cuarenta|cincuenta|sesenta|setenta|ochenta)/giu, fr: /(?<![\p{L}])(?:la )?(?:toise|r[èe]gle|m[èe]tre ruban|allong[ée]e?)(?: [çc]a)? (?:a donn[ée]|donne|donnait|affichait|affiche|dit|disait|a dit|indiquait|fait|faisait) (?=\d\d|quarante|cinquante|soixante|quatre-vingt)/giu };
const VGS_SIZE = /(quilos?) e (cem|cento|duzentos|trezentos|quatrocentos|quinhentos|seiscentos|setecentos|oitocentos|novecentos|[1-9][05]0) e (?=(?:quarenta|cinquenta|sessenta|setenta|oitenta|\d\d)(?: e \p{L}+){0,2} ?(?:cent[ií]metros|cm|de (?:altura|comprimento|comprid\p{L}+|estatura|tamanho)))/giu;
const VG_NOISE = { /* words heard broken, that are nothing else */
  pt: [[/(?<!\p{L})muito(?=[aà]s \d)/giu, 'muito '], [/(?<!\p{L})fra (?:e|é) ?lda ?(?=\p{L})/giu, 'fralda '], [/(?<=esteve tod[oa]) (?:e|é)(?= content)/giu, ''], [/(?<!\p{L})(de barriga) (?:(?:e|é|tipo|ne|hum) )*(?:tipo|hum|ne)?(par[aá]|pra) (?:(?:e|é|tipo|ne|hum|para|pra) )*(?=baixo)/giu, '$1 $2 '], [/(?<!\p{L})para (?:(?:tipo|ne|né|hum|ahn|pronto) )+cetamol(?!\p{L})/giu, 'paracetamol'], [/(?<!\p{L})mama ma(?=ma ?deira(?!\p{L}))/giu, 'ma'], [/(?<=(?<![\d.,])(?:3[4-9]|4[0-2]) e )(?:tipo|hum|ne|ahn) ?(?=mei[oa] )/giu, '']],
  en: [[/\bdid (?:(?:uh|um|er|like|hmm) )*(a|the|another) (?:(?:uh|um|er|like|hmm|a) )*we(?=and\b)/gi, 'did $1 wee '], [/\bdid (?:(?:uh|um|er|like|hmm) )*(a|the|another) (?:(?:uh|um|er|like|hmm|a) )*we\b/gi, 'did $1 wee'], [/\b(o['’ ]?clock)(?: \1\b)+/gi, '$1'], [/\bnursedate\b/gi, 'nursed ate'], [/\bnoseat\b/gi, 'nose at'], [/\bnoseate\b/gi, 'nose, ate'], [/\bmilk (?=breastfe)/gi, 'milk, then '], [/\bbreast (?:(?:er|um|uh|like|hmm) )+milk\b/gi, 'breast milk']],
  es: [[/(?<!\p{L})beb[eé]lo (?=acost)/giu, 'bebé lo '], [/(?<!\p{L})hace (?:(?:o sea|pues|eh|em|este) )+(?=\d|un|dos|tres|cuatro|cinco|diez|quince|veinte|media)/giu, 'hace '], [/(?<!\p{L})((?:se )?tom[oó] (?:(?:unos|\d{2,3}|\p{L}+)(?: y \p{L}+)? ){1,2})mil(?= y (?:de ?spu|lueg|tamb))/giu, '$1ml']],
  fr: [[/(?<!\p{L}|quatre[ -])(vingt|trente|quarante|cinquante|soixante) \1(?!\p{L})/giu, '$1'], [/(?<!\p{L})fait ?ca ?ca(?!\p{L})/giu, 'fait caca'], [/(?<!\p{L})r[ée]vei ?(?:ben|bah|euh|genre)? ?ll/giu, 'réveill'], [/(?<!\p{L})eudes(?= (?:coliques|boutons|vomissements|gaz|rougeurs|plaques|selles))/giu, 'eu des'], [/(?<!\p{L})(je )?l['’ ]ai couch[ée](?=(?:mesur|pes|poids|ensuite|puis|et|taille|temp)\p{L}*)/giu, "$1l'ai mis au lit "], [/(?<!\p{L})(?:t[ée]t[ée]re|t[ée]ta[iî]te)(?!\p{L})/giu, 'tétée'], [/(?<!\p{L})sepromener(?!\p{L})/giu, 'se promener']] };
function vgSize(t, L) {
  for (const [re, to] of VG_NOISE[L] || []) t = t.replace(re, to);
  t = t.replace(/(?<=[\p{L}\d])ml(?=(?:luego|despu[eé]s|tambi[eé]n|pues|depois|tamb[eé]m|puis|ensuite|aussi|then|also|and)(?!\p{L}))/giu, 'ml '); /* «cienmlluego» */
  if (L === 'pt') { if (!VGS_NOT.test(t)) t = t.replace(VGS_KG, '$1 quilos e $2'); t = t.replace(VGS_SIZE, '$1 e $2 gramas, '); }
  return VGS_TAPE[L] && /quilo|kilo|(?<![a-z])kg/i.test(t) ? t.replace(VGS_TAPE[L], { pt: 'mede ', en: 'measures ', es: 'mide ', fr: 'mesure ' }[L]) : t;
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
  if (L === 'pt') s = s.replace(/\b(min|mins|minutos?|horas?|ml)(h[aá])(?=\s)/gi, (m, u, h, i, all) => m.toLowerCase() === 'minha' && !/\d\s*$|(?:inte|enta|dez|onze|doze|orze|inze|sete|oito|nove|cinco|quatro|seis|tr[eê]s)\s*$/i.test(all.slice(0, i)) ? m : u + ' ' + h); // ("a minha camisola" is no minute)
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
  if (L === 'es') for (let i = 0; i + 1 < T.length; i++) if (/^serio$/.test(T[i].f) && /^(?:mucho|muchisimo|bastante|un)$/.test((T.slice(i + 1).find(t => !/^(?:em|este|pues|eh)$/.test(t.f)) || {}).f || '')) put(i, 1, 'se rió'); /* «serió mucho» */
  for (let i = 0; i + 1 < T.length; i++) { const m = /^([a-z]{2,})(vers|sobre|pelas|hacia|around)$/.exec(T[i].f); if (m && T[i].w.length === T[i].f.length && (/^\d/.test(T[i + 1].f) || NW[T[i + 1].f] != null) && (known(m[1]) || DOM.has(m[1]))) put(i, 1, T[i].w.slice(0, m[1].length) + ' ' + m[2]); } /* «a beaucoup rivers 13 heures» */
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
      const actF = x => DOM.has(x) || NV.has(x) || GV.has(x);
      for (let p = 2; p <= f.length - 2; p++) { const a = f.slice(0, p), b = f.slice(p); if (actW(a) && b.length >= 4 && /[aeiou]/.test(b)) { const sc = 9 + ({ pt: /(ou|eu|iu)$/, en: /ed$/, es: /[oó]$/, fr: /[eé]$/ }[L] || /$^/).test(a) * 2 + (TW0.test(b) ? 8 : 0) + (ok(b) || actW(b) ? 3 : 0); if (!best || sc > best[0]) best = [sc, p]; continue; } // "palrouimenso": a word of an action glued to the next
        if (!(ok(a) || TW0.test(b) && a.length >= 5 && /(ar|er|ir|ou|eu|iu|ado|ido|ada|ida|ed|ing|os|as|es)$/.test(a)) || !ok(b)) continue;
        if (!(DOM.has(a) || DOM.has(b) || NW[a] != null || NW[b] != null || H.includes(a) || H.includes(b) || TW0.test(b) && a.length >= 4 || M0[a] != null || M0[b] != null || (GV.has(a) || NV.has(a)) && (GV.has(b) || NV.has(b)) && Math.min(a.length, b.length) >= 3 || FUN.has(a) && b.length >= 5 && NV.has(b))) continue;
        if (Math.max(a.length, b.length) < 3) continue;
        const sc = Math.min(a.length, b.length) + (DOM.has(a) || NW[a] != null ? 2 : 0) + (DOM.has(b) || NW[b] != null ? 2 : 0) + (T[i - 1] && (/^\d/.test(T[i - 1].f) || NW[T[i - 1].f] != null) && /^(min|minutos?|minutes?|horas?|hours?|heures?)$/.test(a) ? (/^(elle|il|on|je|ela|ele|she|he|ella|el)$/.test(b) ? 6 : 3) : 0) + ((TW0.test(b) || /^(desde|depuis|durante|pendant)$/.test(b)) && a.length >= 4 ? 8 : 0) + (b.length >= 6 && (/^(?:de|du|des|la|le|do|da|del|the|of|el)$/.test(a) && ok(b) && actF(b) || actW(b) && /^(?:she|he|il|elle)$/.test(a)) ? 4 : 0); if (!best || sc > best[0]) best = [sc, p]; }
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
    if (M[f] && !(L === 'fr' && /^saint?$/.test(f) && !/^(au|le|du)$/.test(pv || '')) && !(L === 'en' && /^(?:write|rite)$/.test(f) && !/^(?:the|on|her|his|from|side)$/.test(pv || '') && !/^(?:side|breast|boob)$/.test(nx || '')) && !(f === 'battle' && (/^(?:to|with|against|over|getting|trying|royal|just|every|between)$/.test(nx || '') || T.slice(Math.max(0, i - 3), i).some(t => /^(?:real|such|bit|constant|losing|proper|total|absolute|been|was|is|it's|that's)$/.test(t.f)) && !T.slice(i, i + 5).some(t => /^(?:ml|mls|oz|of)$/.test(t.f))))) { put(i, 1, M[f]); continue; }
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
    const f = T[i].f; if (f.length < 5 || !/^[a-z]+$/.test(f) || known(f) || f.endsWith('s') && known(f.slice(0, -1)) || M[f] || (VF_PLAIN[L] || VF_PLAIN.pt).has(f) || VF_NAMES.has(f)) continue;
    let best = null;
    for (let k = 2; k <= f.length - 2; k++) { const a = f.slice(0, k), b = f.slice(k), ok = x => known(x) || M[x] && known(M[x].split(' ')[0]); if (ok(a) && ok(b) && (DOM.has(a) || DOM.has(b) || DOM.has(M[a]) || DOM.has(M[b]) || L === 'es' && f === 'alas')) { const sc = Math.max(a.length, b.length); if (!best || sc > best[0]) best = [sc, k]; } }
    if (best) { const w = T[i].w, k = best[1], m = x => known(x.toLowerCase()) || !M[x.toLowerCase()] ? x : M[x.toLowerCase()]; put(i, 1, m(w.slice(0, k)) + ' ' + m(w.slice(k))); i++; }
  }
  // 4b. a number in words glued to the hour mark: "quinzeh50", "duas:30", "catorzeh"
  for (let i = 0; i < T.length; i++) { const m = /^([a-z]+)(h|:)(\d{0,2})$/.exec(T[i].f); if (m && NW[m[1]] != null) put(i, 1, m[1] + ' ' + (m[2] === ':' ? ':' + m[3] : 'h' + m[3])); const a = /^([a-z-]+?)(am|pm)$/.exec(T[i].f); if (L === 'en' && a && NW[a[1].split('-').pop()] != null) put(i, 1, a[1] + ' ' + a[2]); const u = /^(\d+(?:[.,]\d+)?)(ml|kg|cm|oz|g)$/i.exec(T[i].w); if (u) put(i, 1, u[1] + ' ' + u[2]); const hh = /^(heures?|horas?|hours?|h)(\d{2})$/.exec(T[i].f); if (hh) put(i, 1, hh[1] + ' ' + hh[2]); }
  // 4c. a number in words glued to ml: "cent quatre-vingtsml", "one hundred and fiftyml"
  for (let i = 0; i < T.length; i++) { const m = /^([a-z-]+?)(ml)$/.exec(T[i].f); if (m && m[1].split('-').every(x => NW[x] != null || NW[x.replace(/s$/, '')] != null)) put(i, 1, T[i].w.slice(0, -2) + ' ml'); }
  // 5. the same word twice in a row
  T = T.filter((t, i) => !(i && /^[a-z]+(-[a-z]+)*$/.test(t.f) && t.f === T[i - 1].f && !(/^(uma|una|une|one)$/.test(t.f) && T[i - 2] && /^(la|a|as|at|around|vers|pela|sobre)$/.test(T[i - 2].f) && !(T[i - 3] && T[i - 3].f === 'y') && !T.slice(i + 2, i + 7).some(x => /^(matin|soir|nuit|madrugada|manha|tarde|noite|manana|noche|morning|evening|night|am|pm)$/.test(x.f)) && T[i + 1] && /^(horas?|heures?|hours?)$/.test(T[i + 1].f)) && !(L === 'en' && NW[t.f] != null && T[i - 2] && /^(?:oh|o)$/.test(T[i - 2].f)) && !(L === 'en' && NW[t.f] != null && !(T[i + 1] && /^(hundred|thousand)$/.test(T[i + 1].f)) && !(T[i + 1] && /^(g|grams?|ml|mls|millilit\w*|ounces?|oz|drops?)$/.test(T[i + 1].f) && !(T[i - 2] && /^(at|around|about|by)$/.test(T[i - 2].f))) && !(NW[t.f] >= 20 && NW[t.f] % 10 === 0 && !(T[i + 1] && (NW[T[i + 1].f] != null || /^\d/.test(T[i + 1].f))))) && !(VF_TWICE[L] && VF_TWICE[L].test(t.f) && !(/^(e|y|et|and)$/.test(t.f) && T[i - 2] && T[i + 1] && (NW[T[i - 2].f] != null || /^\d+$/.test(T[i - 2].f)) && (NW[T[i + 1].f] != null || /^\d+$/.test(T[i + 1].f)))) && !(L === 'en' && t.f === 'half') && !(/^(meia|media|demie)$/.test(t.f) && T[i - 2] && /^(e|y|et)$/.test(T[i - 2].f) && T[i + 1] && /^(hora|heure)$/.test(T[i + 1].f)) && !(/^(hora|horas|hour|heure)$/.test(t.f) && T[i + 1] && /^(e|y|et|and)$/.test(T[i + 1].f) && T[i + 2] && (/^(meia|media|demie|half|um|uma|un|une|a)$/.test(T[i + 2].f) || NW[T[i + 2].f] != null || /^\d/.test(T[i + 2].f)) && T[i - 2] && (/^(meia|media|half|\d+)$/.test(T[i - 2].f) && T[i - 2].f !== '1' || /^(uma|um|una|une|an|1)$/.test(T[i - 2].f) && T[i - 4] && /^(de|of|du)$/.test(T[i - 4].f)) && T[i - 3] && /^(ha|faz|hace|a)$/.test(T[i - 3].f)))); // "meia hora hora e meia": half an hour ago, an hour and a half long; "at ten ten" is 10:10; "an hour and a half half an hour ago"; "o bebé bebe" is a noun and a verb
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
  if (FAM && FAM.size && known) s = s.replace(/[\p{L}-]{5,}/gu, w => { const f = VF_FLAT(w); if (FAM.has(f) || known(f) || VF_PLAIN[L] && VF_PLAIN[L].has(f)) return w; const hit = [...FAM].find(x => vfNear1(x, f)); if (!hit) return w; VF_GUESS.push({ f: 'word', v: hit }); return hit; });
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
