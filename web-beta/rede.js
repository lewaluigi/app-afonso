'use strict';
// ---------- the safety net of medicines ----------
// It does not try to understand more: it stands between what was understood and what is saved. Whatever the rest of the app
// read in a sentence, typed or said (the long talk too):
//  1. a medicine is only saved after its own confirmation: name, dose and hour in big letters, with the sentence below;
//  2. the dose is never filled in: the amount heard is a button ("Ouvi: 5 ml") beside "Outra dose" and "Não sei a dose", and nothing is saved
//     before one is chosen. There is no such button, and the dose is written, when the sentence has more than one amount, one that is not
//     whole, a "no" or a correction, two medicines, an amount out of what is usual in the app, or when this reading and the other do not agree;
//  3. a medicine named and in no record is said: "Falaste de brufen, mas não ficou nenhuma toma. Queres registar?";
//  4. the same medicine at the same time as another one is asked about before it is saved.
// It never says that a dose is safe and never suggests one: the only amounts shown are those of the sentence.
// The reading here is made on the words as they came, apart from the rules of ledger.js and vozfix.js, so that a mistake there shows as a disagreement.

const mdFlat = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`´]/g, "'").replace(/[\u00a0\u202f]/g, ' ');
// names (any language: families mix them). The last group are words for any medicine, with no name
const MD_NAMES = ('paracetamol|acetaminofeno|acetaminophen|acetaminofen|benuron|brufen|ibuprofeno|ibuprofen|ibuprofene|nurofen|calpol|tylenol|motrin|advil|panadol|doliprane|perdolan|efferalgan|dafalgan|apiretal|dalsy|termalgin|febrectal|gelocatil|alivium|novalgina|dipirona|metamizol|nolotil|' +
  'amoxicilina|amoxicillin|amoxicilline|amoxil|augmentin|augmentine|clavamox|clavulanico|clavulanate|azitromicina|azithromycin|azithromycine|zithromax|cefuroxima|cefixima|cefalexina|cefaclor|claritromicina|eritromicina|flucloxacilina|penicilina|penicillin|penicilline|clamoxyl|oracilline|josacine|zinnat|' +
  'prednisolona|prednisolone|prednisona|betametasona|betamethasone|dexametasona|dexamethasone|celestone|celestene|solupred|estilsona|salbutamol|ventolin|ventoline|ventilan|atrovent|budesonida|budesonide|pulmicort|flixotide|montelucaste|montelukast|singulair|' +
  'aerius|desloratadina|desloratadine|zyrtec|cetirizina|cetirizine|cetirizin|loratadina|loratadine|claritin|claritine|claritine|polaramine|dexclorfeniramina|xyzal|levocetirizina|fenistil|atarax|hidroxizina|benadryl|piriton|phenergan|' +
  'infacol|gaviscon|simeticona|simethicone|simeticone|aerom|aero-om|colimil|colikind|biogaia|reuteri|probiotico|probiotic|probiotique|omeprazol|omeprazole|esomeprazol|ranitidina|domperidona|domperidone|motilium|ondansetrom|ondansetron|buscopan|lactulose|lactulona|movicol|macrogol|miralax|microlax|bebegel|' +
  'vigantol|vigantoletten|zymad|uvedose|adrigyl|aderogyl|stérogyl|sterogyl|dvida|deltius|protovit|ferro|hierro|iron|fer|ferrum|maltofer|sulfato ferroso|kaleorid|melatonina|melatonin|melatonine|nistatina|nystatin|nystatine|mycostatin|daktarin|miconazol|miconazole|aciclovir|aciclovir|bisolvon|ambroxol|mucosolvan|acetilcisteina|fluimucil|otrivina|nasomet|nasonex|bactrim|cotrimoxazol|tamiflu|oseltamivir|' +
  'dolocalma|aspirina|aspirin|aspirine|naproxeno|naproxen|diclofenac|ketoprofeno|cetoprofeno|nimesulida|aas|anador|novamox|sinot|amoxiclav|astro|clavulin|cefadroxil|ceftriaxona|rocefin|rocephin|vancomicina|gentamicina|tobramicina|tobrex|exocin|vigamox|ciprofloxacina|ciloxan|metronidazol|flagyl|mebendazol|pantelmin|albendazol|zentel|lomper|vermox|fluconazol|diflucan|griseofulvina|cefdinir|omnicef|keflex|cephalexin|trimethoprim|nitrofurantoin|suprax|cefpodoxime|orelox|oroken|birodogyl|pyostacine|fucidine|fucidin|fucithalmic|fusidico|bactroban|mupirocina|mupirocin|neosporin|polydexa|ciflox|ofloxacine|otofa|ciprodex|' +
  'predsim|predsolone|orapred|decadron|koidexa|celestamine|rosilan|dacortin|pulmicort|berotec|aerolin|albuterol|proventil|xopenex|flovent|flixotide|symbicort|seretide|clenil|beclometasona|brometo|ipratropio|ipratropium|combivent|terbutalina|terbasmin|bricanyl|acebrofilina|brondilat|aminofilina|bambec|abrilar|prospan|grintuss|vick|flutox|cloperastina|levotuss|toplexil|helicidine|coquelusedal|dimetapp|robitussin|delsym|mucinex|decongex|hidroxizine|hixizine|hydroxyzine|allegra|allegratab|fexofenadina|fexofenadine|loratamed|histamin|celestrat|polaramin|primalan|clarityne|ebastina|ebastel|rupafin|bilastina|bilaxten|dexchlorpheniramine|diphenhydramine|chlorphenamine|xyzall|virlix|' +
  'luftal|mylicon|colic|gripe water|agua do funcho|colidina|calmosine|polysilane|debridat|meteospasmyl|carbolevure|ultra levure|ultralevure|floratil|enterogermina|lactibiane|lacteol|smecta|smectite|tiorfan|tiorfast|racecadotril|imodium|loperamida|loperamide|digesan|bromoprida|plasil|metoclopramida|primperan|vogalene|vogalib|dramin|vonau|zofran|setofilm|nauzex|losec|nexium|inexium|mopral|zantac|famotidina|famotidine|pepcid|lansoprazol|lansoprazole|prevacid|label|peridys|importal|forlax|duphalac|glicerina|glycerin suppository|pedialyte|dioralyte|redrate|oralsuero|sueroral|suero|soro|suero oral|soro oral|soro de reidratacao|sro|adiaril|hidrafix|hydrafix|picot|bioralsuero|miltina|electrolit|' +
  'ferplex|ferrostrane|ferrous sulfate|ferrous sulphate|fer in sol|noripurum|sulfato de ferro|combiron|neutrofer|fumafer|tardyferon|sytron|galfer|folico|folic acid|poly vi sol|tri vi sol|enfamil d|ddrops|baby ddrops|abidec|dalivit|healthy start|protovit|addera|depura|ad til|aditil|kalyamon|vitak|konakion|zinco|zinc|magnesio|calcio|omega 3|natele|centrum|' +
  'keppra|levetiracetam|depakine|depakene|valproato|valproate|gardenal|fenobarbital|phenobarbital|tegretol|carbamazepina|trileptal|topiramato|rivotril|clonazepam|diazepam|valium|buccolam|midazolam|sabril|vigabatrina|vigabatrin|levotiroxina|levothyroxine|eutirox|levothyrox|puran|furosemida|furosemide|lasix|lasilix|propranolol|hemangiol|hemangeol|captopril|enalapril|espironolactona|digoxina|digoxin|insulina|insulin|insuline|sildenafil|cafeina|hidrocortisona|hydrocortisone|' +
  'camilia|orajel|anbesol|teetha|bonjela|calgel|dentinox|dologel|dolodent|nenedent|delabarre|osanit|chamomilla|chamodent|viburcol|oscillococcinum|homeopatico|homeopathic|homeopathique|homeoplasmine|arnica|bepanthene|bepantol|halibut|mitosyl|canesten|clotrimazol|clotrimazole|daktozin|dermocorticoide|diprosone|locapred|sinarest|vibrocil|neo sinefrina|nasalmer|rinosoro|rhinomer|sterimar|prorhinel|afrin|calpol night|infants tylenol|childrens motrin|epipen|epinephrine|adrenalina|adrenaline|altellus|calamine|calamina|naloxone|nirsevimab|beyfortus|palivizumab|synagis').split('|').map(x => mdFlat(x));
const MD_SET = new Set(MD_NAMES);
const MD_GEN = { pt: /\b(?:medicamentos?|medicacao|remedios?|remedinhos?|xaropes?|xaropinho|comprimidinhos?|pomadinha|antibioticos?|antipireticos?|antihistaminicos?|corticoides?|cortisona|supositorios?|(?:vit|vitaminas?)(?: ?[a-ek]\d{0,2}\b)?|inalador(?:es)?|nebuliza\w+|bomba da asma|bombinha|puf+s?|gotas|gotinhas?|comprimidos?|pastilhas?|capsulas?|pomadas?|cremes?|creminho|gel|colirio|doses?|homeopat\w+|locao|locoes|piolhos|lendeas|veneno\w*|intoxica\w+|desinfetante|antisseptico|iodo|agua oxigenada)\b/, en: /\b(?:medicines?|medication|meds|syrup|antibiotics?|antihistamines?|steroids?|suppositor(?:y|ies)|(?:vits?|vitamins?)(?: ?[a-ek]\d{0,2}\b)?|inhalers?|nebuli[sz]\w+|nebs?|puf+s?|painkillers?|drops|tablets?|pills?|capsules?|ointments?|creams?|gel|doses?|homeopath\w+|cough stuff|lotions?|lice|nits|poison\w*|antiseptic|iodine|disinfectant|overdose\w*)\b/, es: /\b(?:medicamentos?|medicacion|medicinas?|remedios?|jarabes?|antibioticos?|antihistaminicos?|corticoides?|cortisona|supositorios?|(?:vit|vitaminas?)(?: ?[a-ek]\d{0,2}\b)?|inhalador(?:es)?|nebuliza\w+|puf+s?|gotas|gotitas|comprimidos?|pastillas?|pastillitas?|jarabito|pildoras?|capsulas?|pomadas?|cremas?|cremita|gel|colirio|dosis|homeopat\w+|locion|lociones|piojos|liendres|veneno\w*|intoxica\w+|toxicolog\w+|desinfectante|antiseptico|yodo|agua oxigenada)\b/, fr: /\b(?:medicaments?|medocs?|sirops?|antibiotiques?|antibios?|antihistaminiques?|corticoides?|cortisone|suppositoires?|suppos?|(?:vit|vitamines?)(?: ?[a-ek]\d{0,2}\b)?|inhalateurs?|nebulisations?|bouffees?|gouttes|gouttelettes|comprimes?|cachets?|gelules?|pommades?|cremes?|gel|collyre|doses?|homeopath\w+|lotions?|poux|lentes|poison\w*|antipoison\w*|intoxica\w+|desinfectant|antiseptique|iode)\b/ };
// a medicine said by what it is for: "the allergy stuff", "aquilo para a febre", "lo de la tos", "le truc contre le reflux"
const MD_FOR = (() => { const W = 'febre|tosse|alerg\\w*|refluxo|colicas?|dor(?:es)?|enjoo|vomitos?|ranho|nariz|fever|cough|allerg\\w*|reflux|colic|pain|teething|sick(?:ness)?|cold|runny nose|eczema|fiebre|tos|reflujo|colicos?|dolor|mocos|mareo|vomit\\w*|fievre|toux|coliques?|douleurs?|rhume|nausees?|otite|otitis?|asma|asthma?e?'; const T = 'stuff|thing|aquil[oa]|aquel[ea]s?|cois[ao]|cena|es[ot]o|lo|cosas?|truc|machin|bidule'; return new RegExp('\\b(?:' + T + ')(?: (?!e |y |and |et )[a-z]+){0,3} (?:' + W + ')\\b|\\b(?:' + W + ') (?:stuff|thing)\\b'); })();
// the words for a medicine that stand alone, not "xarope de X" nor "3 gotas"
const MD_LONE = { pt: /\b(?:[oa]s?|um|uma|seu|sua|meu|dele|dela) (antibiotico|xarope|pomada|creme|creminho|gel|colirio|gotas|gotinhas|supositorio|comprimido|pastilha|remedio|remedinho|antihistaminico|bombinha|inalador|corticoide|calmante|analgesico|anti-inflamatorio)\b(?! d[eoa]s? )/g, en: /\b(?:the|a|an|her|his|some|their) (antibiotics?|syrup|ointment|cream|gel|drops|suppository|tablet|pill|medicine|meds|antihistamine|inhaler|steroids?|painkiller|cough mixture)\b(?! of )/g, es: /\b(?:el|la|las|los|su|un|una) (antibiotico|jarabe|pomada|crema|cremita|gel|colirio|gotas|gotitas|supositorio|pastilla|remedio|medicina|antihistaminico|inhalador|corticoide|calmante|analgesico|antiinflamatorio)\b(?! de(?:l| ))/g, fr: /(?:\b(?:le|la|les|son|sa|ses|un|une)\s|\bl'\s?)(antibiotique|antibio|sirop|pommade|creme|gel|collyre|gouttes|suppo|suppositoire|cachet|comprime|medicament|medoc|antihistaminique|inhalateur|corticoide|cortisone|calmant|antidouleur|anti-inflammatoire)\b(?! d(?:e |'|u ))/g };
// amounts only a medicine has
const MD_UNIT = { mg: 'mg|miligramas?|milligram(?:me)?s?|miligramos?', mcg: 'mcg|ug|µg|microgramas?|microgram(?:me)?s?|microgramos?', ui: 'ui|iu|unidades?|units?|unites?', gt: 'gotas?|gttes?|gtts?|gts|gotinhas?|gotitas?|drops?|gouttes?', un: 'bolsitas?|comprimidos?|cps?|cprs?|comps?|comprimes?|tablets?|pills?|pastillas?|capsulas?|capsules?|gelules?|saquetas?|sachets?|saches?|envelopes?|sobres?|flaconetes?|frasquinhos?|vials?|viales|vias?l|unidoses?|monodosis|lyocs?|suppos?|nebs?|nebuli[sz]ations?|granulos?|granules?|globulos?|globules?|aplicac\w+|applications?|dosettes?|ampolas?|ampollas?|ampoules?|ampoulas?|supositorios?|suppositor(?:y|ies)|suppositoires?|puf+s?|bufadas?|jat(?:o|inho)s?|squirts?|borrifadas?|inalacoes|inalacao|inhalaciones|bouffees?|pulverizacoes|sprays?|dosetas?|pipetas?|pipettes?|seringas?|syringes?|jeringas?|seringues?', col: 'colher(?:es|zinhas?|inhas?)?|(?:tea|table)?spoon(?:s|ful|fuls)?|tsps?|tbsps?|cas|cac|cucharad(?:a|as|ita|itas)|cuillerees?|cuilleres?|medidas?|tampas?', ml: 'ml|mililitros?|millilit(?:er|re)s?|mils' };
const MD_OTHER = 'g|gr|gramas?|grams?|gramos?|grammes?|kg|quilos?|kilos?|cm|mm|(?:cent|mil|mill)imet(?:ro|re|er)s?|graus?|grados?|degrees?|degres?|°c?|º|oz|lb|lbs|%';
const MD_TIMEU = 'h|hs|hrs?|horas?|hours?|heures?|min|mins|minutos?|minutes?|seg|segundos?|dias?|days?|jours?|semanas?|weeks?|semaines?|mes|meses|months?|mois|anos?|years?|ans?|noites?|nights?|noches?|nuits?';
const MD_MANY = /\b(?:vez|vezes|times|veces|fois|twice|x)\b/;
const MD_NO = {
  pt: /\b(?:nao|nem|nunca|nenhum\w*|alias|afinal|engano|enganei\w*|enganou\w*|enganamos|errei|errad[oa]|erro|desculpa\w*|perdao|quer dizer|quero dizer|queria dizer|em vez|corrig\w+|corrijo|mas|porem|quase|era para|era pra|devia|cuspi\w*|vomit\w*|bols\w+|troquei|confundi|melhor dizendo|digo|sem querer|metade|so)\b/,
  en: /\b(?:no|not|nope|never|none|nor|wrong|mistake|sorry|actually|instead|i mean|meant|rather|wait|correct\w*|but|almost|nearly|supposed|spat|spit|threw|vomit\w*|only|half|scratch that|make that)\b|n't\b|\b(?:didnt|dont|doesnt|wasnt|isnt|couldnt|wouldnt)\b/,
  es: /\b(?:no|ni|nunca|ningun\w*|perdon\w*|error|equivo\w+|mejor dicho|en realidad|digo|quiero decir|en vez|corrij\w*|corrig\w*|pero|sino|casi|era para|debia|escupi\w*|vomit\w*|regurgit\w*|al final|solo|mitad)\b/,
  fr: /\b(?:non|pas|ne|ni|jamais|aucune?|pardon|erreur|trompee?|plutot|en fait|au lieu|je veux dire|corrig\w*|mais|presque|failli|devais|fallait|finalement|recrach\w*|crache\w*|vomi\w*|regurgit\w*|seulement|moitie)\b|\bn'/
};
// said, but not given, or not that much: the dose is left for the person to write
const MD_UNSURE = /\b(?:esqueci\w*|recus\w+|ia dar|iamos dar|ia-lhe dar|menos (?:de|do) que|menos de|mais (?:de|do) que|mais de|a dobrar|o dobro|forg[eo]t\w*|refus\w+|going to give|about to give|less than|more than|double|under|skip\w*|saltou|saltei|pulou|pulei|olvid\w+|rechaz\w+|iba a dar\w*|mas de|el doble|oubli\w+|allais (?:lui )?donner|moins de|plus de|le double)\b/;
const MD_MORE = { pt: /\b(?:outr[oa]s?|de novo|novamente|ambos|ambas|os dois|as duas|repeti\w*|segund[oa]|volt(?:ei|ou|amos) a|torn(?:ei|ou|amos) a|idem|igual|o mesmo)\b/, en: /\b(?:another|again|both|second|repeat\w*|other one|ditto|the same|same again)\b/, es: /\b(?:otr[oa]s?|de nuevo|ambos|ambas|los dos|las dos dosis|repeti\w*|segund[oa]|volvi(?:o|mos)? a|idem|igual|lo mismo)\b/, fr: /\b(?:autres?|encore|a nouveau|de nouveau|les deux|deuxieme|seconde?|redonne\w*|repris\w*|remis\w*|retour|idem|pareil|la meme chose)\b/ };
const MD_MILK = /\b(?:leite|leche|lait|milk|formula|formule|biberao|biberoes|biberon\w*|mamadeira|bottles?|mamou|mamo|mama|mamada|peito|pecho|tete|tetee|sein|breast\w*|nursed|fed|feed|agua|water|eau|bomba|tirei|extra\w+|pump\w*|express\w*|cha|sumo|jugo|zumo|juice|jus|papa|sopa)\b/;
// "papá", "o papa", "papa dio" and, in French, "papa" are somebody and not food ("comeu a papa"): "o papá deu 6 ml de nurofen" speaks of no milk
const mdMilk = text => { const t = String(text || '').normalize('NFC').replace(/(^|[^\p{L}])pap[áÁ](?!\p{L})/giu, '$1 '), l = mdL(); let f = mdFlat(t);
  if (l === 'fr') f = f.replace(/\bpapa\b/g, ' '); else f = f.replace(/\b(?:o|do|ao|pelo|el|al|del|mi|su|tu|meu|teu|seu) papa\b/g, ' ').replace(/\bpapa(?= (?:(?:lhe|le|la|lo|ja|ya|ha|se|me|nos) )*(?:deu|dei|pos|foi|dio|puso|dado|da)\b)/g, ' ');
  return MD_MILK.test(f); };

const mdL = () => { const l = String(typeof LANG === 'string' ? LANG : 'pt').slice(0, 2); return MD_GEN[l] ? l : 'pt'; };
// one letter of difference in names of six letters, two in names of nine: how the phone hears them
function mdNear(a, b) {
  if (a === b) return true; const n = b.length, max = n >= 9 ? 2 : n >= 6 ? 1 : 0; if (!max || a[0] !== b[0] || Math.abs(a.length - n) > max) return false;
  let p = Array.from({ length: n + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n] <= max;
}
const MD_SAME = [['benuron', 'ben uron', 'ben u ron', 'bem uron', 'bem u ron', 'benurom', 'ben urom']];
const mdKey = t => { let f = ' ' + mdFlat(t).replace(/[^a-z0-9]+/g, ' ').trim() + ' '; for (const [k, ...v] of MD_SAME) for (const x of v) f = f.split(' ' + x + ' ').join(' ' + k + ' '); return f.replace(/ vitamin(?:as?|es?|s)? /g, ' vitamina ').replace(/ vitamina ([a-k])\d{1,2} /g, ' vitamina $1 '); };
// names of this family: those set in Mais and those already in the diary
function mdOwn() {
  const S0 = new Set(); try { for (const m of S().meds || []) if (m.name) S0.add(m.name); for (const r of list('med').slice(0, 300)) if (r.name) S0.add(r.name); } catch (e) { }
  return [...S0].filter(n => mdKey(n).trim().length > 2 && !MD_NO[mdL()].test(mdFlat(n)));
}
const MD_SHOW = { benuron: 'Ben-u-ron', dvida: 'Dvida', ferro: 'Ferro', iron: 'Iron', hierro: 'Hierro', fer: 'Fer' };
// The words the app has in this language: its texts, its guide and what it understands. Anything else beside "dei" or an amount may be a medicine
let MD_WL = '', MD_WS = null;
function mdWords() {
  if (MD_WS && MD_WL === LANG) return MD_WS; const W = new Set(), add = t => { for (const w of mdFlat(t).match(/[a-z]{3,}/g) || []) W.add(w); }, walk = o => { if (typeof o === 'string') add(o); else if (o && typeof o === 'object') Object.values(o).forEach(walk); }, l = mdL();
  try { if (l === 'pt') Object.keys(I18N.en).forEach(add); else walk(I18N[l]); } catch (e) { } try { walk(l === 'pt' ? KB : {}); } catch (e) { } try { for (const D of [VF_DOM, VF_FUN]) for (const w of D[l] || []) add(w); add(Object.keys(NLU_NUM[l].w).join(' ')); for (const w of nluVocab().words) W.add(w); } catch (e) { }
  add(MD_COMMON[l]); try { add((MD_CARE[l] + ' ' + MD_LIFE[l]).replace(/\\[a-zA-Z][*+]?/g, ' ')); } catch (e) { } for (const o of [MD_NO, MD_MORE, MD_GEN]) add(o[l].source.replace(/\\./g, ' ')); add(MD_MILK.source); MD_WL = LANG;
  // the big list is only unpacked for a word the small ones do not have (it was half of the first question's wait)
  let B = null; const big = () => { if (B) return B; B = new Set(); try { const P = PALAVRAS[l], n = P.length; let w = ''; for (let i = 0; i < n;) { const c = P.charCodeAt(i); if (!(c > 47 && c < 58 || c > 64 && c < 91)) { i++; continue; } let j = i + 1; while (j < n && P.charCodeAt(j) > 96) j++; w = w.slice(0, c < 58 ? c - 48 : c - 55) + P.slice(i + 1, j); B.add(w); i = j; } } catch (e) { } return B; };
  return MD_WS = { has: w => W.has(w) || big().has(w), warm: big };
}
// made while nobody is touching the app, so that the first sentence or question does not wait for it (it was half of that time)
if (typeof requestIdleCallback === 'function') addEventListener('load', () => requestIdleCallback(() => { try { mdWords().warm(); } catch (e) { } }, { timeout: 3000 }));
const MD_COMMON = {
  pt: 'milimetro milimetros centimetro centimetros abraco beijo beijinho colo mimo mimos volta voltas passeio banho bolacha bolachas banana pera maca papa sopa fruta iogurte agua colher brinquedo chupeta fralda fraldas roupa casa rua carro pai mae avo avos avozinha tia tio ama creche irmao irma medico medica doutor doutora farmacia farmaceutico hospital bebe menino menina filho filha dia dias manha tarde noite almoco jantar lanche pequeno antes depois logo agora ontem hoje cedo quase inteiro inteira pouco pouca pouquinho bocado bocadinho metade tudo toda todo todos coisa coisas ainda entretanto depressa devagar bem mal melhor pior muito muita mais menos sempre outra outro mesma mesmo minha minhas dele dela este esta isto isso aquele aquela porque quando como onde quem qual para pela pelo pelas pelos sobre entre desde sem com seringa boca nariz ouvido olho olhos febre tosse dentes dentinhos barriga dor dores colicas choro chorou chora dormiu acordou mamou comeu bebeu tomou deu demos dei vomitou cuspiu gostou queria parece acho penso tinha estava ficou foram seguir seguida direito esquerdo gramas quilos centimetros graus peso altura pediatra consulta enfermeira receita comprei comprar guardei tirei leite mamada biberao',
  en: 'millimetre millimetres millimeter millimeters centimetre centimetres centimeter centimeters hug kiss cuddle bath walk toy dummy pacifier nappy diaper clothes home house car dad mum mom granny grandma grandpa nana auntie uncle nanny nursery brother sister doctor nurse pharmacy hospital baby boy girl son daughter day days morning afternoon evening night lunch dinner breakfast snack before after soon now yesterday today early late almost whole little bit half all everything thing things still meanwhile slowly well bad better worse much more less always other same mine his her this that these those because when how where who which what about between since without with syringe mouth nose ear eyes fever cough teeth tooth tummy pain colic crying cried slept woke drank took gave given giving have spat liked wanted seems think guess was were stayed left right grams weight height appointment prescription bought buy milk feed bottle water banana apple pear porridge soup fruit yogurt biscuit toast him them they then just about around like from into over some very again back down first last next only once until while would could should really maybe please straight bedtime nap',
  es: 'milimetro milimetros centimetro centimetros abrazo beso besito mimos vuelta paseo bano galleta galletas platano pera manzana papilla sopa fruta yogur agua cuchara juguete chupete panal panales ropa casa calle coche papa mama abuela abuelo tia tio guarderia hermano hermana medico medica doctor doctora farmacia hospital bebe nino nina hijo hija dia dias manana tarde noche almuerzo cena merienda desayuno antes despues luego ahora ayer hoy temprano casi entero entera poco poquito mitad todo toda todos cosa cosas todavia mientras despacio bien mal mejor peor mucho mucha mas menos siempre otra otro misma mismo mia este esta esto eso aquel porque cuando como donde quien cual para sobre entre desde sin con jeringa boca nariz oido ojo ojos fiebre tos dientes barriga dolor colicos lloro llorando durmio desperto comio bebio tomo dio dimos vomito escupio gusto queria parece creo pienso tenia estaba quedo fueron seguida derecho izquierdo gramos kilos grados peso altura pediatra consulta enfermera receta compre comprar leche toma biberon',
  fr: 'millimetre millimetres centimetre centimetres calin bisou bain promenade tour jouet tetine couche couches vetements maison rue voiture papa maman mamie papi tata tonton nounou creche frere soeur medecin docteur pharmacie hopital bebe garcon fille fils jour jours matin midi soir nuit dejeuner diner gouter avant apres bientot maintenant hier aujourd hui tot tard presque entier entiere peu tout toute tous chose choses encore pendant doucement bien mal mieux pire beaucoup plus moins toujours autre meme mon son cette cela ceci celui parce quand comment qui quel pour sur entre depuis sans avec seringue bouche nez oreille oreilles yeux fievre toux dents ventre douleur coliques pleure pleurs dormi reveille mange bu pris donne donnee vomi crache aime voulait semble crois pense avait etait reste ete suite droit gauche grammes kilos degres poids taille pediatre rendez vous infirmiere ordonnance achete acheter lait tetee biberon eau banane pomme poire bouillie soupe fruit yaourt biscuit elle lui leur nous vous dans juste vers environ alors aussi donc puis ensuite'
};
const MD_GAVE = { pt: /^(?:dei|deu|demos|dar|dado|dada|dou|dava|damos|deram|tomou|toma|tomar|tomamos|tomo|pus|pos|meti|passei|passou|apliquei|aplicou|botei|pingou|pinguei|administrei|levou|fez|fiz)$/, en: /^(?:gave|given|give|giving|took|taken|take|takes|had|put|applied|administered|dosed|swallowed)$/, es: /^(?:di|dio|dimos|dado|dar|doy|dimosle|tomo|tomado|toma|tomar|puse|puso|puesto|aplique|aplico|eche|echado|administre)$/, fr: /^(?:donne|donnee|donner|donnes|pris|prise|prend|prendre|mis|mise|mettre|applique|administre|avale)$/ };
const MD_ENDS = /(?:cilina|cillin|cilline|micina|mycin|mycine|floxacin\w*|prazole?|tidina|tidine|profen\w*|profene|metasona|metasone|solona|solone|isona|isone|azina|azine|zina|zine|adina|adine|conazole?|statina?|statine|dazole?|setrona?|terol|erol|amida|amide|vir|filina|phylline|cetam|barbital|zepam|sartan|triptan|ferol|ate de sodium)$/;
// one letter wrong, missing or too many in a common word: a slip of the finger
function mdTypo(w, V) {
  const A = 'abcdefghijklmnopqrstuvwxyz'; for (let i = 0; i <= w.length; i++) { const a = w.slice(0, i), b = w.slice(i); if (b && V.has(a + b.slice(1))) return true; if (b.length > 1 && V.has(a + b[1] + b[0] + b.slice(2))) return true; for (const c of A) if (V.has(a + c + b) || b && V.has(a + c + b.slice(1))) return true;
    if (i > 2 && b.length > 2 && V.has(a) && V.has(b)) return true; } return false; // (or two words together)
}
// how verbs and little words end, and no name of a medicine does
const MD_FORM = { pt: /(?:[aeiou]u|aram|eram|iram|ando|endo|indo|inh[oa]s?|mente)$/, en: /(?:ed|ing|ly)$/, es: /(?:ado|ada|ido|ida|ando|iendo|it[oa]s?|aron|ieron|mente)$/, fr: /(?:aient|ait|ant|ette|ettes|euse|euses|ment)$/ };
function mdStrange(text) {
  const V = mdWords(), T = mdFlat(text).match(/[a-z][a-z'-]*[a-z]|\d+(?:[.,]\d+)?|[.,;!?]/g) || [], G = MD_GAVE[mdL()], out = [], word = /^[a-z][a-z-]*$/; let names = []; try { names = [S().name, me].concat(Object.values(S().people || {})).filter(x => typeof x === 'string').flatMap(x => mdFlat(x).split(/[^a-z]+/)); } catch (e) { }
  let said1 = false; try { said1 = !!lgCtx && lgDraft.some(r => !r._unk); } catch (e) { }
  const nW = T.filter(w => /^[a-z]/.test(w)).length, un = w => { for (const u of ['mg', 'mcg', 'ui', 'gt', 'un', 'col', 'ml']) if (new RegExp('^(?:' + MD_UNIT[u] + ')$').test(w || '')) return true; return false; };
  for (let i = 0; i < T.length; i++) { const w = T[i].replace(/^[ldjmnstc]'|^qu'/, ''); if (!word.test(w) || w.length < 4 || V.has(w) || un(w) || names.includes(w) || w.includes('-') && w.split('-').every(x => x.length < 4 || V.has(x)) || MD_FORM[mdL()].test(w) || new RegExp(w.slice(0, -1) + 'ó(?![a-zà-ú])', 'i').test(String(text)) || w.endsWith('s') && V.has(w.slice(0, -1)) || V.has(w + 's')) continue;
    let hit = nW <= 3 && !said1 || w.length > 6 && MD_ENDS.test(w); for (let j = i - 1; j >= Math.max(0, i - 4) && !hit; j--) if (G.test(T[j])) hit = true; for (let j = Math.max(0, i - 4); j <= i + 4 && !hit; j++) if (un(T[j]) && !(/^(?:ml|mil)/.test(T[j]) && !(parseFloat(String(T[j - 1]).replace(',', '.')) <= 20))) hit = true; for (const j of [i - 1, i + 1]) if (!hit && /^\d/.test(T[j] || '')) hit = true;
    if (!hit && w.length > 5 && !/-(?:[oa]s?|se|me|lhes?|nos|vous|tu|ils?|elles?|toi|moi|l[ae]s?)$/.test(w) && !MD_VERB.test(w) && !mdTypo(w, V)) hit = true; // not a word of the language, not a common word badly written: asked wherever it is
    if (hit) out.push(w); }
  return out;
}
// ---------- a piece of the sentence the app cannot explain ----------
// Things that are given or done to a baby and are not medicines (CARE), and things that happen (LIFE). A piece with a verb of
// giving, a small amount or an hour, and none of these, may be a dose said with words no list has: it is asked, never dropped.
const MD_CARE = {
  pt: 'vacina\\w* vacinad\\w* sol lado leite leitinho mama mamou mamada mamadas mamar maminha peito esquerd\\w* direit\\w* biberao biberoes bibe mamadeira formula agua aguinha cha sumo suco papa papinha sopa sopinha caldo fruta frutinha pure iogurte banana pera maca bolacha\\w* pao arroz massa carne frango peixe legumes cenoura batata abobora ovo queijo cereais aveia comida comidinha comeu comer almoco jantar lanche pequeno-almoco banho banhinho fralda\\w* xixi coco cocozinho roupa body pijama fato casaco meias touca babete fronha manta cobertor chupeta chucha mordedor brinquedo\\w* bola livro boneco boneca musica colo beijo\\w* abraco\\w* mimo\\w* massagem volta passeio passeinho gargalhada\\w* risada\\w* passo\\w* sorriso\\w* salto\\w* grito\\w* pum puns arroto\\w* sesta soneca sono peso quilos kg gramas temperatura graus termometro medi mediu brucos extra\\w+ tirei bomba lados? saco peluche carrinho cadeira telefone parabens nome ajuda jeito medo susto razao noticias consulta espirros solucos vomito\\w* vomitou bolsou bolsar gracas tempo barriga melao melancia uva\\w* morango\\w* laranja kiwi manga abacate brocolos feijao grao lentilhas bolo gelado biscoito\\w* tapioca mingau feijao mandioca abobrinha chuchu dentada\\w* garfada\\w* colherada\\w* escorrega\\w*',
  en: 'vaccin\\w* jabs? sunshine side milk formula bottle\\w* breast\\w* boob\\w* nurs\\w+ fed feed\\w* feeds left right latch\\w* water tea juice food solids porridge puree\\w* yogh?urt\\w* yogh?urt banana\\w* pear\\w* apple\\w* toast bread rice pasta chicken fish meat carrot\\w* potato\\w* pumpkin squash sweetcorn peas egg\\w* cheese cereal oat\\w* soup broth fruit veg\\w* berr\\w+ blueberr\\w+ strawberr\\w+ avocado mango melon hummus pancake\\w* biscuit\\w* cookie\\w* cracker\\w* cake ice-cream lunch dinner tea breakfast snack\\w* ate eat eating bath bathed shower nappy nappies diaper\\w* wee pee poo\\w* poop\\w* clothes outfit onesie babygro pyjamas pajamas coat socks hat bib blanket dummy pacifier teether toy\\w* ball book\\w* teddy song music cuddle\\w* kiss\\w* hug\\w* massage walk\\w* stroll step\\w* smile\\w* laugh\\w* giggle\\w* burp\\w* fart\\w* nap\\w* sleep\\w* slept asleep weigh\\w* weight kilos? kg pounds? lbs? grams? ounces? oz temp temperature degrees thermometer tummy pump\\w* express\\w* buggy pram car seat phone name help chance fright photo\\w* picture\\w* look bite\\w* mouthful\\w* sneez\\w* hiccup\\w* vomit\\w* threw spit-up spat',
  es: 'vacuna\\w* sol lado leche teta teton pecho izquierd\\w* derech\\w* mamo mamar toma\\s+de\\s+pecho biberon\\w* bibi bibe mamila formula agua infusion zumo jugo papilla pure sopa caldo fruta frutita platano banana pera manzana yogur\\w* galleta\\w* pan arroz pasta carne pollo pescado verdura\\w* zanahoria patata papa calabaza calabacin huevo queso cereales avena comida comio comer almuerzo cena merienda desayuno potito\\w* bano banito ducha panal\\w* pis pipi caca popo ropa body pijama abrigo calcetines gorro babero manta chupete mordedor juguete\\w* pelota libro\\w* cuento muneco muneca peluche musica brazos beso\\w* besito\\w* abrazo\\w* mimo\\w* masaje vuelta\\w* paseo\\w* paso\\w* sonrisa\\w* risa\\w* salto\\w* grito\\w* pedo\\w* eructo\\w* siesta\\w* sueno peso pesa kilos? kg gramos temperatura grados termometro medi mide boca\\s+abajo sacaleches saque extra\\w+ carrito silla telefono nombre ayuda miedo susto foto\\w* estornudos hipo vomito\\w* regurgit\\w* melon sandia uva\\w* fresa\\w* naranja aguacate mango lentejas garbanzos bizcocho helado tortilla mordisco\\w* cucharada\\s+de\\s+pure gracias parque',
  fr: 'vaccin\\w* soleil cote lait sein\\w* tete\\w* tetee\\w* gauche droite? biberon\\w* bib formule eau tisane the jus puree\\w* compote\\w* soupe bouillon fruit\\w* banane poire pomme yaourt\\w* petit-suisse biscuit\\w* gateau pain riz pates viande poulet poisson legume\\w* carotte\\w* patate pomme\\s+de\\s+terre courgette\\w* potiron oeuf fromage cereales avoine repas mange\\w* manger dejeuner diner gouter dessert bain douche couche\\w* pipi caca selle\\w* vetement\\w* body pyjama manteau chaussettes bonnet bavoir couverture tetine sucette doudou anneau jouet\\w* balle ballon livre\\w* histoire poupee musique chanson bras bisou\\w* calin\\w* massage tour balade\\w* promenade pas sourire\\w* rire\\w* saut\\w* cri\\w* rot\\w* pet\\w* sieste\\w* somme dodo poids kilos? kg grammes temperature degres thermometre ventre tire-lait tire poussette siege telephone nom aide peur photo\\w* eternue\\w* hoquet vomi\\w* regurgit\\w* melon pasteque raisin\\w* fraise\\w* orange kiwi mangue avocat brocolis lentilles crepe\\w* glace bouchee\\w* cuilleree\\w*\\s+de\\s+(?:puree|compote) merci parc'
};
const MD_LIFE = {
  pt: 'febre tosse dorm\\w* adormec\\w* acord\\w* despert\\w* chor\\w* birra\\w* brinc\\w* pass(?:ear|eamos|eio|ei com) sai\\w* fomos foi\\s+(?:a|ao|para) cheg\\w* volt\\w* vem|veio vieram visita\\w* consulta pediatra medic[oa] creche escola casa parque praia piscina avo avos padrinho\\w* ri[ur]? riu-se gatinh\\w* sent\\w* rebol\\w* fic\\w* portou\\S* quer\\w* agitad\\w* calm\\w* rabugent\\w* dente\\w* unha\\w* cabelo jogo filme televisao reuniao trabalho comboio aviao viagem deit\\w* cama berco vacina\\w* nota lembr\\w* come\\w* bebeu mam\\w*',
  en: 'fever cough\\w* sle[ep]\\w* nap\\w* woke wak\\w* awake cr(?:y|ied|ying) fuss\\w* cranky grumpy play\\w* went go going came come coming arriv\\w* left visit\\w* appointment doctor\\w* checkup gp nursery daycare school home park beach pool grandma grandpa granny nana crawl\\w* sat sit\\w* roll\\w* stood happy calm fine unsettled settled teeth tooth nails hair game film movie tv meeting work train plane trip bedtime bed cot crib jabs vaccin\\w* note remember\\w* remind\\w* drank drink\\w* ate',
  es: 'fiebre tos durm\\w* duerm\\w* dorm\\w* despert\\w* llor\\w* rabieta\\w* jug\\w* sali\\w* fuimos fue ir|vamos lleg\\w* volv\\w* vino vinieron visita\\w* cita pediatra medic[oa] guarde\\w* escuela casa parque playa piscina abuel\\w* rio gate\\w* sent\\w* rod\\w* inquiet\\w* tranquil\\w* contento contenta diente\\w* pelo juego pelicula tele reunion trabajo tren avion viaje cama cuna vacuna\\w* nota acuerd\\w* record\\w* bebi\\w* com\\w*',
  fr: 'fievre toux dorm\\w* dort endorm\\w* reveil\\w* pleur\\w* colere\\w* jou\\w* sorti\\w* alle\\w* parti\\w* arriv\\w* revenu\\w* rentr\\w* venu\\w* visite\\w* rendez-vous rdv pediatre medecin creche ecole maison parc plage piscine mamie papi mami papy ri rigole\\w* rampe\\w* assis\\w* agite\\w* calme\\w* content\\w* grognon dent\\w* ongle\\w* cheveux jeu film tele reunion travail train avion voyage lit berceau vaccin\\w* note rappel\\w* souv\\w* bu boit couche'
};
// a small number that is not a time, a weight or a length
const mdFew = t => (String(t).match(/\d+(?:[.,]\d+)?(?!\d|[.,]\d)(?!\s*(?:min\w*|h\b|hor\w*|heur\w*|hour\w*|dias?\b|days?|jours?|m[eê]s\w*|month\w*|mois|an[oñ]s?\w*|years?|k?g\b|cm|m\b|lbs?|oz|%))/gi) || []).some(x => num2(x) > 0 && num2(x) <= 25);
const num2 = x => parseFloat(String(x).replace(',', '.'));
const MD_HALF = "(?:(da tarde|de la tarde|de tarde|esta tarde|hoje a tarde|a tarde|pm|p \\. m|in the afternoon|this afternoon|de l ?'? ?apres - midi|de l ?'? ?aprem\\w*|cet(?:te)? ?'? ?apres - midi)|(da manha|de manha|de la manana|por la manana|esta manana|esta manha|am|a \\. m|in the morning|this morning|du matin|ce matin|da madrugada|de la madrugada)|(da noite|a noite|de noite|esta noite|de la noche|por la noche|esta noche|anoche|at night|tonight|last night|in the evening|this evening|du soir|ce soir))";
const MD_FOODW = /\b(?:leite|milk|leche|lait|formula|formule|agua|water|eau|cha|tea|te|sumo|suco|juice|zumo|jugo|jus|sopa|soup|soupe|papa|papinha|pure|azeite|oil|aceite|huile|mel|honey|miel|iogurte|yogh?urt|yogur|yaourt)\b/;
const MD_RX = {}; const mdRx = (o, l) => MD_RX[l + (o === MD_CARE)] || (MD_RX[l + (o === MD_CARE)] = new RegExp('(?<![a-z])(?:' + o[l].split(/ (?![^(]*\))/).join('|') + ')s?(?![a-z])'));
const MD_GIVE = { pt: /\b(?:dei|deu|demos|dado|dada|deram|damos|tomou|tomamos|pus|pos|pusemos|meti|meteu|passei|apliquei|aplicou|botei|botou|pinguei|pingou|administr\w+|levou|enfiei|esfreguei|espalhei|engoliu|chupou|inalou|borrifei|dose|toma)\b/, en: /\b(?:gave|given|giving|took|taken|put|popped|applied|administered|dosed|swallowed|rubbed|dabbed|squirted|sprayed|slipped|smeared|used|dose)\b/, es: /\b(?:di|dio|dimos|dado|dada|dieron|tomo|tomado|puse|puso|pusimos|puesto|aplique|aplico|eche|echo|echado|administr\w+|meti|metio|unte|trago|dosis)\b/, fr: /\b(?:donne|donnee|donnes|pris|prise|mis|mise|applique|administre|avale|file|passe|etale|dose)\b/ };
// something put on a part of the body: "iodo na ferida", "vicks en el pecho", "ointment on her elbow"; not a rash, a bump or a feed
const MD_SITE = { pt: /\b(?:n[oa]s?|sobre [oa]s?) (?:ferida|corte|testa|cara|umbigo|coxas?|cotovelos?|joelhos?|olhos?|ouvidos?|nariz|narinas?|gengivas?|pele|rabinho|rabo|costas|barriga|peito|pescoco|couro cabeludo|cabeca|pernas?|bracos?|maos?|pes?|boca|dobras?|picadas?)\b/, en: /\b(?:on|in|to|onto|behind) (?:(?:the|her|his|their|both|each) )?(?:wound|cut|forehead|face|belly button|thighs?|elbows?|knees?|eyes?|ears?|nose|nostrils?|gums?|skin|bum|bottom|back|tummy|chest|neck|scalp|head|legs?|arms?|hands?|feet|mouth|folds|bites?|rash)\b/, es: /\b(?:en|sobre) (?:el|la|los|las|su|sus|cada) (?:herida|corte|frente|cara|ombligo|muslos?|codos?|rodillas?|ojos?|oidos?|nariz|encias?|piel|culito|culete|culo|espalda|barriga|tripa|pecho|cuello|cuero cabelludo|cabeza|piernas?|brazos?|manos?|pies|boca|pliegues|picaduras?)\b/, fr: /\b(?:sur|dans|au|aux|derriere) (?:le |la |les |l' ?|son |sa |ses |chaque )?(?:plaie|coupure|front|visage|nombril|cuisses?|coudes?|genoux?|yeux|oeil|oreilles?|nez|narines?|gencives?|peau|fesses|dos|ventre|torse|poitrine|cou|cuir chevelu|tete|jambes?|bras|mains?|pieds?|bouche|plis|piqures?|boutons?)\b/ };
const MD_NOSITE = /\b(?:manch\w*|borbulh\w*|brotoej\w*|verm\w*|arranh\w*|nodoa\w*|galo|hematoma\w*|bate\w*|cai\w*|ca[yi]o|golpe\w*|pic\w+|beij\w*|bes\w*|coc\w*|sent\w*|dorm\w*|adorm\w*|colo|mam\w*|minut\w*|mins?|esquerd\w*|direit\w*|izquierd\w*|derech\w*|teta|ronch\w*|sarpull\w*|granit\w*|ro[jz]\w*|spots?|red\w*|scratch\w*|bump\w*|bruise\w*|fell|hit|kiss\w*|sle\w+|asleep|nap\w*|left|right|food|puree|poo\w*|wee|taches?|rouge\w*|bosse\w*|griff\w*|tomb\w*|bleus?|bisou\w*|assis\w*|tet\w*|gauche|droite?)\b/;
const BIG = /\b(?:cem|cento|duzentos|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|hundred|thirty|forty|fifty|sixty|seventy|eighty|ninety|cien|ciento|doscientos|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cent|cents|trente|quarante|cinquante|soixante|quatre-vingts?)\b/;
// (the minutes of an hour are not an amount: "às dez e cinquenta", "deux heures cinquante")
const mdBig = c => BIG.test(c.replace(new RegExp('\\b(?:as|las|la|at|heures?|horas?|h)\\s+(?:[a-z]+\\s+)?(?:(?:e|y|et)\\s+)?' + BIG.source.replace(/\\b/g, ''), 'g'), ' '));
function mdLoose(text) { // [{ t: the piece as it was said, sure: a verb of giving, or an amount with an hour, h: hours }]
  const l = mdL(), G = MD_GIVE[l], care = mdRx(MD_CARE, l), life = mdRx(MD_LIFE, l), raw = String(text || ''), f = mdFlat(raw), same = f.length === raw.length, out = [];
  const N = '(?:\\d|(?:' + Object.keys((typeof NLU_NUM === 'object' ? NLU_NUM[l] || NLU_NUM.pt : { w: {} }).w).filter(w => !/^(?:um|uma|un|una|une|uno|a|an|one)$/.test(w)).map(mdFlat).join('|') + '|meia|meio|media|medio|half|demie?|pouco|pico|tal|quart\\w*|cuarto)(?![a-z]))';
  const rx = new RegExp(String.raw`[.,;!?\n()]+(?!\d)|(?<!\d)[.,]+|\b(?:mas|but|pero|mais|then|depois|luego|despues|puis|ensuite)\b(?=\s)|\b(?:e|and|y|et)\b(?=\s+(?!${N}))|$`, 'g'); let a = 0, m, guard = 0, said = false;
  while ((m = rx.exec(f)) && guard++ < 2000) {
    const c = f.slice(a, m.index), s = same ? raw.slice(a, m.index).trim() : c.trim(), end = m.index >= f.length; a = m.index + m[0].length; if (!m[0]) rx.lastIndex++;
    const w = (c.match(/[a-z]{3,}/g) || []).filter(x => !MD_LITTLE[l].has(x)), verb = G.test(c), site = MD_SITE[l].test(c) && !MD_NOSITE.test(c.replace(/\b(?:antes de|before|avant de|avant|al|ao|au) (?:dormir|dormirse|deitar|acostar\w*|bed\w*|sleep\w*|nap\w*|coucher|sleeping)\b/g, ' ')); if (!w.length) said = verb || said && !!c.trim(); else if (!site && care.test(c) && !(verb && !MD_FOODW.test(c) && mdRead(c).Q.some(q => q.u === 'ml' && q.v > 0 && q.v <= 15))) said = false; else {
      const R = mdRead(c), give = verb || said, small = R.Q.some(q => /^(?:gt|un|ui|mg|mcg|col)$/.test(q.u) || q.u === 'ml' && q.v <= 20), hour = R.H.length > 0 || /\b\d{1,2}(?:[:h,.]\d\d)?\s?(?:ish|am|pm|h)\b/.test(c);
      said = false; if (R.Q.some(q => q.v >= 30 && !/^(?:mg|mcg|ui)$/.test(q.u) && (q.u || /\d/.test(q.s))) || mdBig(c)) { if (end) break; continue; } // (a number that big with no unit is milk)
      if (give || site && hour || (small || hour) && !life.test(c)) out.push({ t: s, sure: give || small && hour || site && hour, only: hour && !give && !small && !site });
    }
    if (end) break;
  }
  return out;
}
const MD_VERB = /(?:[aei]mos|[ai]d[oa]s?|avam?|[ae]ndo|mente|inh[oa]s?|aban?|iendo|ement|aient|ait|(?<=[a-z]{4})ing|osas?|osos?|euses?|eux)$/; // how verbs and adjectives end, medicines do not
const MD_LITTLE = Object.fromEntries(Object.entries({
  pt: 'primeira primeiro segunda segundo ultima ultimo agora deixou mole duro dura pastoso pastosa liquido liquida grumos verde amarelo amarela castanho molhada suja seca cheia cheio irritado irritada chichi uma umas uns com sem por para pra que nao sim ele ela eles elas lhe lhes meu minha seu sua dele dela esta este esse essa isto isso aquilo hoje ontem agora logo antes depois mais menos muito pouco outra outro outras outros tarde manha noite madrugada hora horas minuto minutos hoje cedo quase mesmo mesma tambem ainda entao pronto ja mae pai avo tia bebe menino menina filho filha tudo nada bem mal faz foi era dose doses dei deu demos tomou tomo levou pus tres quatro cinco seis sete oito nove dez onze doze quinze vinte trinta meia meio quarto dia pela pelas ate desde cerca volta perto assim olha acho',
  en: 'first second last one down seedy hard soft runny wet dirty dry full green yellow brown nothing nodded off till until the and with without for that this those these her his him she they them its not yes now then just more less much little some any another other today yesterday tonight morning afternoon evening night noon midnight hour hours minute minutes early late about around after before again also still mum dad mummy daddy baby boy girl son daughter all gave given took had has have did was were dose doses one two three four five six seven eight nine ten eleven twelve fifteen twenty thirty half quarter past ish okay done think',
  es: 'primero primera segundo segunda ultimo ultima cambio dura duro blanda blando liquida pastosa verde amarilla amarillo marron mojado sucio seco lleno una unas unos con sin por para que les ella ellos ellas este esta ese esa esto eso aquello hoy ayer ahora luego antes despues mas menos mucho poco otra otro otras otros tarde manana noche madrugada hora horas minuto minutos temprano casi mismo misma tambien todavia entonces mama papa abuela bebe nino nina hijo hija todo nada bien mal hace fue era dosis dio dimos tomo puse dos tres cuatro cinco seis siete ocho nueve diez once doce quince veinte treinta media medio cuarto dia hasta desde sobre las los del',
  fr: 'premiere premier deuxieme derniere dernier dure dur molle mou liquide verte vert jaune marron mouillee sale seche pleine une des les avec sans pour que qui lui elle elles ils son ses cette cet ceci cela hier aujourd hui maintenant avant apres plus moins beaucoup peu autre autres soir matin midi nuit heure heures minute minutes tot tard presque meme aussi encore alors maman papa mamie bebe garcon fille fils tout rien bien mal fait etait dose doses donne pris mis deux trois quatre cinq six sept huit neuf dix onze douze quinze vingt trente demi demie quart jour vers depuis environ ete ont avons voila' }).map(([k, v]) => [k, new Set(v.split(' '))]));
// The medicines a sentence names: [{ key, name }], and gen: a word or an amount that only medicines have, with no name
let MD_MEMO = new Map();
function mdNamed(text) { // (the same sentence is read many times while one sheet is drawn)
  let k = ''; try { k = [LANG, recs.size, (S().meds || []).map(m => m.name), lgDraft.map(r => r.k + (r._unk ? '?' : '') + (r.food || '')), text].join('|'); } catch (e) { return mdRead1(text); }
  if (!MD_MEMO.has(k)) { if (MD_MEMO.size > 200) MD_MEMO.clear(); MD_MEMO.set(k, mdRead1(text)); } const v = MD_MEMO.get(k); return { list: v.list.slice(), gen: v.gen };
}
// "a" and "e" are words too ("la vitamina a las 9"): a vitamin's letter only when written as one
const mdLetter = (t, c) => !/^[ae]$/.test(c) || new RegExp('[Vv]it\\p{L}*[ -]' + c.toUpperCase() + '(?![\\p{L}])', 'u').test(String(t));
function mdRead1(text) {
  const k = mdKey(text).replace(/ vitamina ([ae]) /g, (m, c) => mdLetter(text, c) ? m : ' vitamina . '), W = k.trim().split(' '), out = [], add = (key, name, odd) => { if (!out.some(x => x.key === key)) out.push({ key, name, ...(odd ? { odd } : {}) }); };
  for (const n of mdOwn()) { const q = mdKey(n).trim(); if (k.includes(' ' + q + ' ')) add(q, n); else { const w = q.split(' ')[0]; if (w.length > 4 && !/^(?:vitamin\w*|gotas|xarope|jarabe|sirop|syrup|creme|crema)$/.test(w) && W.some(x => mdNear(x, w))) add(q, n); } }
  const has = w => out.some(x => x.key.split(' ').some(y => mdNear(w, y) || mdNear(y, w)));
  const J = W.slice(1).map((x, i) => W[i] + x); // a name heard in two pieces ("bru fen")
  for (const n of MD_NAMES) { const q = n.replace(/[^a-z0-9]+/g, ' '), hit = q.includes(' ') ? k.includes(' ' + q + ' ') : W.find(x => x === q || mdNear(x, q) && !mdWords().has(x)) || q.length > 5 && J.find(x => x === q); if (!hit) continue; const h = typeof hit === 'string' && hit !== q && MD_SET.has(hit) ? hit : q; if (!has(h)) add(h, MD_SHOW[h] || (h === q ? n.charAt(0).toUpperCase() + n.slice(1) : h.charAt(0).toUpperCase() + h.slice(1))); } // ("hydrocortisone" is not shown as "Hidrocortisona")
  const f = mdFlat(text); for (const l of Object.keys(MD_GEN)) if (l === mdL()) for (const m of f.matchAll(new RegExp(MD_GEN[l].source, 'g'))) { const v = /^vitamin(?:as?|es?|s)? ([a-ek]\d{0,2})$/.exec(m[0]); if (v && mdLetter(text, v[1])) { const nm = { pt: 'Vitamina ', en: 'Vitamin ', es: 'Vitamina ', fr: 'Vitamine ' }[l] + v[1].toUpperCase(); if (!out.some(x => mdKey(x.name) === mdKey(nm))) add(mdKey(nm).trim(), nm); } }
  const Q = mdRead(text).Q, pump = typeof lgDraft !== 'undefined' && lgDraft.some(r => r.k === 'pump'), nap = typeof lgDraft !== 'undefined' && lgDraft.some(r => r.k === 'nappy' && (r.w || r.d)), feed = typeof lgDraft !== 'undefined' && lgDraft.some(r => r.k === 'feed'), gen = MD_FOR.test(f) || MD_GEN[mdL()].test(f.replace(pump ? /bombinha/g : /$^/, '').replace(nap ? /\b(?:cremes?|creminho|creams?|cremas?|cremita|pommades?|pomadas?)\b/g : /$^/, '')) || mdL() === 'es' && !feed && !mdMilk(text) && /\btomas?\b(?= de las? \d)/.test(f) || Q.some(q => /^(?:mg|mcg|ui|gt|un)$/.test(q.u)) || Q.some(q => q.u === 'ml' && q.v <= 20) && !mdMilk(text) || Q.some(q => q.u === 'col' && q.v <= 20) && !mdMilk(text) && !mdRx(MD_CARE, mdL()).test(f);
  for (const w of mdStrange(text)) if (!has(w) && !(typeof NLU_TOX === 'object' && NLU_TOX.has.test(w) /* bleach is no medicine */)) add(w, w.charAt(0).toUpperCase() + w.slice(1), 1);
  // what the rest of the app also takes for a medicine (its own words), when nothing here did
  let app = false; try { const n = lgNorm(text), m = lgL().med.exec(n); app = !!m && !/^(?:medic[oa]s?|medical|dose|dosis|gotas|drops|gouttes)$/.test(m[0]); } catch (e) { }
  return { list: out, gen: gen || app };
}
// ---------- the amounts and the hours of a sentence, on their own ----------
// "half a ml", "three and a half ml", "half an hour ago" are numbers; "spat half out" and "and a half came out" are not
const MD_HALFN = /\b(?:and a half|half an?|half)(?= (?:mls?|millilit\w*|hours?|teaspoons?|tablespoons?|spoonfuls?|tsps?|past)\b)/g;
function mdRead(text) {
  const L = mdL(), NW = typeof NLU_NUM === 'object' ? (NLU_NUM[L] || NLU_NUM.pt).w : {}, AND = /^(?:e|y|et|and)$/, PT = /^(?:virgula|ponto|coma|punto|virgule|point|comma)$/, HALF = /^(?:meio|meia|medio|media|half|demi|demie)$/, ART = /^(?:um|uma|un|una|une|uno|one|a|an)$/;
  const big = { zero: 0, cero: 0, mil: 1000, mille: 1000, thousand: 1000, cem: 100, cento: 100, cien: 100, ciento: 100, cent: 100, cents: 100, hundred: 100 };
  const T = (mdFlat(text).replace(/½/g, ' 1/2 ').match(/\d+(?:[.,]\d+)*(?:\/\d+(?![\d.,]*\s*(?:ml|mg)))?|[a-zµ]+(?:'(?=[a-z]))?|[^\s\w]/g) || []);
  const num = w => w == null ? null : /^\d/.test(w) ? null : w in big ? big[w] : typeof NW[w] === 'number' ? NW[w] : null;
  const U = Object.entries(MD_UNIT).map(([u, r]) => [u, new RegExp('^(?:' + r + ')$')]), unit = w => { if (!w) return ''; for (const [u, r] of U) if (r.test(w)) return u; return new RegExp('^(?:' + MD_OTHER + ')$').test(w) ? 'x' : new RegExp('^(?:' + MD_TIMEU + ')$').test(w) ? 't' : ''; };
  const Q = [], H = []; let many = false, loose = false, other = false; // loose: something that may be an hour and was not read as one
  const more = MD_MORE[L].test(mdFlat(text)), each = /\b(?:cada|each|chaque)\s+(?!\d)/.test(mdFlat(text));
  // hours: "às 8", "8h30", "14:00", "às oito e meia", "8 da manhã", "at 3pm"
  const BEFORE = /^(?:@|as|pelas|pela|at|las|la|vers|around|about|by|until|till|ate|desde|das|from|since|before|after|depuis)$/;
  // the half of the day, when it is said ("às 2 da tarde", "at 2pm"); x: the hour can only be that one
  const hour = (h, m, at, to, exact) => { const a = T.slice(to, to + 7).join(' '), b = T.slice(Math.max(0, at - 5), at).join(' '), x = new RegExp('^(?:(?!(?:as|at|las|vers)\\b)\\S+ ){0,4}?' + MD_HALF).exec(a) || new RegExp(MD_HALF + ' (?:(?:as|at|a|las|la|vers|pelas|around|about) ?)*$').exec(b), k = x && x.slice(1).findIndex(Boolean); if (x && h <= 12) { if (k === 0 || k === 2 && h >= 5 && h < 12) h = h % 12 + 12; else if (h === 12 && k > 0) h = 0; } H.push({ h, m, i: at, x: exact || !!x || h > 12 || h === 0 }); };
  // "a la una", "à uma", "at one": the hour, when no thing follows it ("a uma consulta")
  const one = i => /^(?:uma|una|one)$/.test(T[i]) && (BEFORE.test(T[i - 1] || '') || L === 'pt' && T[i - 1] === 'a') && (T[i + 1] == null || !/\w/.test(T[i + 1]) || AND.test(T[i + 1]) || /^(?:da|de|del|h|pm|am|in|ayer|ontem|yesterday|hoje|today|hoy)$/.test(T[i + 1]));
  for (let i = 0; i < T.length; i++) {
    const w = T[i], p = T[i - 1], n = T[i + 1];
    if (w === 'midi' && (p === 'apres' || p === '-' && T[i - 2] === 'apres')) continue;
    if (/^(?:meio|midi|noon|mediodia|midday|minuit|midnight|medianoche)$/.test(w) && (w !== 'meio' || n === 'dia' || n === '-' && T[i + 2] === 'dia')) { H.push({ h: /minuit|midnight|medianoche/.test(w) ? 0 : 12, m: 0, i, x: true }); if (w === 'meio') i += n === '-' ? 2 : 1; continue; }
    if (w === 'meia' && (n === 'noite' || n === '-' && T[i + 2] === 'noite')) { H.push({ h: 0, m: 0, i, x: true }); i += n === '-' ? 2 : 1; continue; }
    if (/^\d+$/.test(w) && +w < 25 && (n === ':' || n === 'h') && /^\d\d$/.test(T[i + 2] || '') && !unit(T[i + 3])) { hour(+w % 24, +T[i + 2], i, i + 3, /^0/.test(w)); i += 2; if (/^(?:am|pm)$/.test(T[i + 1] || '')) i++; continue; }
    // "at 7.10", "1.55pm", "@ 0830": the two last figures are the minutes
    { const g = /^(\d{1,2})\.(\d\d)$/.exec(w) || BEFORE.test(p || '') && /^([01]\d|2[0-3])(\d\d)$/.exec(w), z = n === '.' ? T[i + 2] : n, ap = /^(?:[ap]m|h)$/.test(z || ''); if (g && +g[1] < 25 && +g[2] < 60 && (ap || BEFORE.test(p || '') && !unit(n))) { hour(+g[1] % 24, +g[2], i, i + 1, /^0/.test(w)); if (ap) i = z === n ? i + 1 : i + 2; continue; } }
    let v = null, j = i, s = w, half = false;
    if (/^\d/.test(w)) { v = /\//.test(w) ? +w.split('/')[0] / +w.split('/')[1] : parseFloat(w.replace(',', '.')); if (/[.,]\d{3}$/.test(w) || /[.,].*[.,]/.test(w)) v = NaN; j = i + 1; }
    else if (HALF.test(w) && unit(n) && unit(n) !== 't') { v = 0.5; j = i + 1; half = true; }
    else if (HALF.test(w) && /^(?:a|an|of)$/.test(n || '') && unit(T[i + 2]) && unit(T[i + 2]) !== 't') { v = 0.5; j = i + 2; half = true; }
    else if (num(w) != null && !(ART.test(w) && !one(i) && !unit(n) && !PT.test(n || '') && !(AND.test(n || '') && HALF.test(T[i + 2] || '')))) {
      // a number in words: each piece smaller than the one before; anything else is two numbers, and two numbers are asked
      let tot = 0, cur = 0, last = 5; j = i;
      for (;;) { let q = j; if (q > i && (AND.test(T[q] || '') || T[q] === '-')) q++; const x = num(T[q]); if (x == null) break;
        if (x === 1000 && last !== 4 && !tot) { tot = (cur || 1) * 1000; cur = 0; last = 4; }
        else if (x === 100 && last === 1 && cur < 10 && L !== 'pt' && L !== 'es') { cur *= 100; last = 3; }
        else if (x === 20 && L === 'fr' && last === 1 && cur % 100 === 4) { cur += 76; last = 2; }
        else if (x >= 100 && x < 1000 && last > 3) { cur += x; last = 3; } else if (x >= 20 && x < 100 && last > 2) { cur += x; last = x % 10 ? 1 : 2; }
        else if (x >= 10 && x < 20 && (last > 2 || L === 'fr' && last === 2 && (cur % 100 === 60 || cur % 100 === 80))) { cur += x; last = x === 10 && L === 'fr' ? 1.5 : 1; }
        else if (x < 10 && (last > 1.5 || last === 1.5 && x > 6)) { cur += x; last = 1; } else break;
        j = q + 1; }
      v = tot + cur;
    }
    if (v == null) { if (/^(?:twice|dobro|double|doble)$/.test(w)) many = true; continue; }
    // "vírgula vinte e cinco", "e meio"
    if (PT.test(T[j] || '')) { let d = '', q = j + 1, ten = false; for (;;) { if (AND.test(T[q] || '') && ten) { q++; continue; } if (T[q] === '-') { q++; continue; } const x = /^\d+$/.test(T[q] || '') ? +T[q] : num(T[q]); if (x == null || x > 99 && !/^\d/.test(T[q])) break; const z = String(T[q]).match(/^\d+$/) ? T[q] : String(x); if (ten && z.length === 1) d = d.slice(0, -1) + z; else d += z; ten = /^[2-9]0$/.test(z); q++; } if (d) { v = parseFloat(v + '.' + d); j = q; } }
    { let q = j; if (AND.test(T[q] || '')) q++; if (T[q] === 'a' && L === 'en') q++; if (q > j && HALF.test(T[q] || '') && !(BEFORE.test(p || '') && !unit(T[q + 1]))) { v += 0.5; j = q + 1; } }
    if (T[j] === '-' && unit(T[j + 1])) j++;
    const u = unit(T[j]); if (u && u !== 't' && u !== 'x' && AND.test(T[j + 1] || '') && (HALF.test(T[j + 2] || '') || L === 'en' && T[j + 2] === 'a' && HALF.test(T[j + 3] || '')) && !unit(T[j + 3])) v += 0.5; s = T.slice(i, j).join(' ');
    if (T[j] && MD_MANY.test(T[j])) { many = many || v > 1; i = j; continue; }
    if (u === 't' && !/^(?:h|horas?|hours?|heures?)$/.test(T[j])) { i = j; if (p && AND.test(p)) continue; continue; }
    if (u === 't' && (T[j + 1] === 'ago' || p === 'a' && T[i - 2] === 'y')) { i = j; continue; }
    if (v < 25 && (u === 't' || /^(?:am|pm)$/.test(T[j] || '') || BEFORE.test(p || '') && !u || p === 'a' && T[i - 2] !== undefined && L === 'fr' && !u || L === 'fr' && p === 'a' && u === 't' || L === 'pt' && p === 'a' && !u && v <= 12.5)) {
      const ap = /^(?:am|pm)$/.test(T[j] || ''); let m = 0, q = j + (u === 't' || ap ? 1 : 0); // after am or pm there are no minutes ("11 am y 2 disparos"); "8 h", "oito e meia", "8 e 20", "10h30"
      if (u === 't' && !BEFORE.test(p || '') && !(L === 'fr' && p === 'a') && /^(?:horas?|hours?|heures?|h)$/.test(T[j]) && /^(?:ha|faz|hace|em|in|en|cada|every|chaque|toutes|durante|for|pendant|dans|a|daqui|de)$/.test(p || '')) { if (p === 'de' && v < 25) loose = true; i = j; continue; } // ("son antibiotique de 13h")
      if (ap) { /* the hour ends there */ } else if (/^\d\d$/.test(T[q] || '') && !unit(T[q + 1])) { m = +T[q]; q++; } else if (AND.test(T[q] || '')) { if (/^(?:meia|media|demie?)$/.test(T[q + 1] || '')) { m = 30; q += 2; } else if (/^(?:quarto|cuarto|quart)$/.test(T[q + 1] || '') || /^(?:um|un)$/.test(T[q + 1] || '') && /^quart/.test(T[q + 2] || '')) { m = 15; q += /^(?:um|un)$/.test(T[q + 1]) ? 3 : 2; } else { const x = /^\d+$/.test(T[q + 1] || '') ? +T[q + 1] : num(T[q + 1]); let y = num(T[q + 3]); if (x != null && x < 60 && !unit(T[q + 2]) && !BEFORE.test(T[q + 1]) && !(mdFor(T, q + 2) && (other = true))) { m = x; q += 2; if (x >= 20 && AND.test(T[q] || '') && y != null && y < 10 && !unit(T[q + 2])) { m += y; q += 2; } } } }
      if (v % 1 === 0.5) m = 30; hour(Math.floor(v) % 24, m, i, j, /^0\d/.test(w)); i = q - 1; continue;
    }
    if (/^(?:dia|day|jour|le)$/.test(p || '') && !u) { i = j - 1; continue; }
    Q.push({ v, u: u || '', i, j, s: s.replace(/ ([.,]) /g, '$1') + (u ? ' ' + T[j] : ''), w: u ? T[j] : '' }); i = u ? j : j - 1;
  }
  return { Q, H, T, loose: loose || !H.length && Q.some(q => !q.u && q.v > 0), many: many || each, more: more || other, no: MD_NO[L].test(L === 'en' ? mdFlat(text).replace(MD_HALFN, ' ') : mdFlat(text)) };
}
// Words of time that this reading does not turn into an hour: the person is asked to look at it
const MD_TODD = /\b(?:anteontem|antes de ontem|anteayer|antier|antes de ayer|avant-hier|avant hier|day before|(?:segunda|terca|quarta|quinta|sexta)(?:-| )feira|(?:na|esta|ultima) (?:segunda|terca|quarta|quinta|sexta)|sabado|domingo|(?:mon|tues|wednes|thurs|fri|satur|sun)day|lunes|martes|miercoles|jueves|viernes|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|semana|week|semaine|(?:ha|faz|hace|il y a) \S+ (?:dias?|jours?|noites?|noches?|nuits?)|(?:days?|nights?) ago|menos|moins|quarter to|(?:five|ten|twenty|twenty-five) to|para (?:as|a|la|las)(?= (?:\d|um|uma|dua|tre|qua|cin|sei|set|oit|nov|dez|onz|doz|una|dos|och|nue|die|onc|doc))|(?:um|un|y|et|a) (?:quarto|cuarto|quart|quarter)|cette nuit|esta madrugada|de madrugada|overnight)\b/;
const MD_LATE = /\b(?:tarde|noite|noche|anoche|evening|afternoon|tonight|night|soir|apres-midi)\b/;
// The hour of a dose, read a second time. { w } another moment, when the sentence can only mean that one; { ask } when the two readings differ
function mdTime(r) {
  const t = mdBase(), f = mdFlat(t), R = mdRead(t), one = new Set(R.H.map(h => h.h * 60 + h.m)).size, said = one === 1 || !one && (MD_AGO.test(f) || MD_AGOH.test(f)) || !one && MD_YDAY.test(f), w = mdWhen(t, lgCtx && lgCtx.t || Date.now()), h = new Date(r.ts).getHours();
  const off = said && one < 2 && Math.abs(w - r.ts) > 120e3, sure = R.H.every(x => x.x) || MD_YDAY.test(f), solo = lgDraft.filter(x => !x._unk).length === 1 && !(lgCtx.said2 || []).length && !lgCtx.edited;
  return { w: off && one + (MD_AGO.test(f) || MD_AGOH.test(f) ? 1 : 0) > 0 && sure && solo && !MD_TODD.test(f) ? w : null, ask: off || R.loose || MD_TODD.test(f) || h > 4 && h < 12 && MD_LATE.test(f) };
}
// The moment a sentence speaks of: one hour, "há 2 horas", "ontem". An hour with no half of the day is the last one that has passed
function mdWhen(text, now) {
  const f = mdFlat(text), g0 = MD_AGOH.exec(f); if (g0) return now - (+g0[1] * 60 + +g0[2]) * 60e3;
  const N = MD_YNIGHT.test(f), H = mdRead(text).H.map(h => N && !h.x && h.h > 4 && h.h < 12 ? { ...h, h: h.h + 12, x: true } : h).filter((h, i, A) => A.findIndex(x => x.h === h.h && x.m === h.m) === i), D = MD_YDAY.test(f), at = (h, m, back) => { const d = new Date(now); d.setDate(d.getDate() - back); d.setHours(h, m, 0, 0); return +d; };
  if (H.length === 1) { const h = H[0]; if (D) return Math.min(at(h.h, h.m, 1), now); const C = [h.h, ...(h.x ? [] : [(h.h + 12) % 24])]; return Math.max(...C.flatMap(x => [at(x, h.m, 0), at(x, h.m, 1)]).filter(t => t <= now + 60e3)); }
  const g = MD_AGO.exec(f); if (!H.length && g) { const a = g.slice(1).find(Boolean) || '', hr = /h(?:or|eur|our)?/.test(a.replace(/^.*?(?=\b(?:h\b|hor|heur|hour|min))/, '')), half = /^(?:(?:uns|umas|unos|unas|about|environ|cerca de)\s+)?(?:meia|media|half|une demi|demi)/.test(a), n = half ? 0.5 : /^(?:an?|uma?|una?|une)\b/.test(a) ? 1 : (mdRead(a.replace(/\b(?:h|hs|hrs?|hor\w*|heure\w*|hour\w*|min\w*)\b.*/, '') + ' ml').Q[0] || {}).v; if (n > 0) return now - (n + (/ (?:e|y|et|and) (?:a )?(?:meia|media|demie?|half)\b/.test(a) && n % 1 === 0 ? 0.5 : 0)) * (hr ? 3600e3 : 60e3); }
  return D ? at(new Date(now).getHours(), new Date(now).getMinutes(), 1) : now;
}
const MD_YNIGHT = /\b(?:anoche|last night|hier soir|yesterday evening|ontem a noite|ontem de noite|ayer (?:por|en|a) la noche)\b/;
const MD_AGOH = /\b(?:ha|faz|hace|il y a)\s+(\d{1,2})\s?h\s?(\d\d)\b/;
const MD_YDAY = /\b(?:ontem|ayer|anoche|yesterday|last night|hier)\b/;
const MD_AGO = /\b(?:ha|faz|hace|il y a)\s+((?:\S+\s+){1,4}?(?:h|hs|hrs?|horas?|heures?|min\w*)\b(?:\s+(?:e|y|et)\s+(?:meia|media|demie?))?)|\b((?:half an|an|a|[\d.,]+|[a-z]+)(?:\s+and a half)?\s+(?:h|hrs?|hours?|mins?|minutes?)(?:\s+and a half)?)\s+ago\b/;
const mdDoseParts = d => { const m = /^\s*(\d+(?:[.,]\d+)?)\s*(\S+)?/.exec(String(d || '')); if (!m) return null; const w = mdFlat(m[2] || ''); let u = ''; for (const k in MD_UNIT) if (new RegExp('^(?:' + MD_UNIT[k] + ')$').test(w)) u = k; return { v: parseFloat(m[1].replace(',', '.')), u }; };
// what the app does not take without asking, as in ledger.js (it says nothing about being safe or not)
const mdOdd = p => !p || !(p.v > 0) || (p.u === 'ml' ? p.v > 15 : p.u === 'mg' || p.u === 'mcg' || p.u === 'ui' ? p.v >= 1000 : p.v > 25);
const mdNum = v => String(Math.round(v * 1000) / 1000).replace('.', LANG === 'en' ? '.' : ',');
const mdBase = () => !lgCtx ? '' : lgCtx.typed ? lgCtx.text : lgCtx.heard || lgCtx.text; // the words as they came; after «Corrigir o texto», what the person wrote
const mdSaid = () => lgCtx ? [mdBase(), ...(lgCtx.said2 || [])].join('. ') : '';
// the medicines named in what was heard and in what the app repaired (a word learned on this phone may be a name)
function mdNames() { const a = mdNamed(mdSaid()), t = lgCtx && lgCtx.text; if (!t || t === mdBase()) return a; const b = mdNamed(t); for (const m of b.list) if (!a.list.some(x => x.key === m.key || mdIs({ name: x.name }, m))) a.list.push(m); return { list: a.list, gen: a.gen || b.gen }; }
// "às 14h e 7 à menina", "e 7 na menina", "and 7 to my son": what comes after the number is somebody, so it is another dose and
// not 14:07. "e 20 à tarde", "e 7 no hospital" and "e 7 na cama" are minutes. A word that is not known counts as somebody:
// then the dose is left empty and the person is told, instead of an hour nobody said.
const MD_FOR_DET = /^(?:o|a|os|as|la|le|l'?|el|los|las|the|his|her|my|your|our|meu|minha|teu|tua|seu|sua|nosso|nossa|mi|tu|su|mon|ma|ton|ta|son|sa|outro|outra|other|otro|otra|autre)$/, MD_FOR_ONE = /^(?:son|her|outro|outra|other|otro|otra|autre)$/;
const MD_FOR_AT = new Set('domingo segunda terca quarta quinta sexta sabado semana altura hora mesma mesmo dia madrugada vespera hospital centro clinica farmacia urgencia urgencias consulta creche escola infantario casa sala quarto cozinha varanda jardim parque praia piscina rua carro carrinho autocarro onibus comboio trem aviao metro barco viagem hotel restaurante cafe loja supermercado shopping banco cama berco colo cadeira cadeirinha sofa chao banho banheiro almoco jantar lanche ceia mamada sesta soneca sono boca barriga seringa colher copo biberao mamadeira leite papa papinha sopa iogurte agua sumo suco maximo minimo total fim final inicio comeco meio'.split(' '));
const mdFor = (T, k) => {
  const p = T[k] || '', at = /^(?:na|no|nas|nos)$/.test(p); if (!at && !/^(?:a|ao|aos|as|al|para|pra|pro|to|for|pour|au|aux)$/.test(p)) return false;
  const word = w => /^[a-z]{2,}$/.test(w || '') && !MD1_WHEN.has(w) && !/^(?:e|y|et|and|ou|or|mas|but|pero|mais)$/.test(w); let j = k + 1; while (MD_FOR_DET.test(T[j] || '') && word(T[j + 1])) j++;
  const w = T[j]; return word(w) && (!MD_FOR_DET.test(w) || MD_FOR_ONE.test(w)) && !(at && MD_FOR_AT.has(w)) && !/^(?:horas?|hours?|heures?|uma?|una?|une|one|duas|dos|deux|two|tres|trois|three)$/.test(w);
};
// A simple sentence. Only then does the dose come already written. No list of dangerous words is ever complete ("parte dos 5 ml",
// "com 5 ml de água", "sobraram 5 ml"), so the lists are of what changes nothing, and the sentence must also have the shape:
// one medicine said once, the amount right next to its name, one moment, and whoever gave it before the verb. The rest: chosen by hand.
const mdSet = s => new Set(s.split(' '));
const MD1_GAVE = mdSet('dei demos deu deram pus gave given di dio dimos dieron puse donne mis'), MD1_TOOK = mdSet('tomou levou tomado had took tomo pris prise');
const MD1_FAM = mdSet('papai mamae padre madre mami pai mae avo avozinha vovo ama baba tia tio dad mum mom daddy mummy nan granny grandma grandad grandpa nanny papa mama abuela abuelo mamie papy papi maman nounou tata');
const MD1_KID = mdSet('bebe menino menina filho filha baby boy girl nene nino nina');
const MD1_SMALL = mdSet('pelo pela by par por su mi tu meu minha seu sua teu tua my his her mon ma son sa dado dada foi has ha o a os as ao aos de do da lhe eu nos ele ela the i we ve s he she him her it of at to in on el la le lo los las les al yo se um una uma un an une j ai il elle on lui l d du avons por en this just esta este cette ce est ete');
const MD1_NOW = mdSet('agora now ahora maintenant'), MD1_WHEN = mdSet('hoje ontem manha tarde noite madrugada pelas pela today yesterday last morning afternoon evening night tonight noon midday midnight am pm h hoy ayer anoche manana noche mediodia medianoche hier matin soir midi minuit aujourd hui');
const MD1_GENW = mdSet('xarope jarabe sirop syrup medicamento medicine medicament medicina remedio antibiotico antibiotic antibiotique vitamina vitamin vitamine gotas');
// Ordinary things of the day, with no word that could change what is known about a dose: the only ones that may be next to the medicine in a sentence
// for the button "Ouvi: …" to be there (owner's rule, 24/12: one medicine, one clear amount, right next to it). A word that is not here ("metade", "cuspiu",
// "não", "mais") leaves the sentence without the button. The first list is the action itself, which each of the other parts must have.
const MD1_ACT = mdSet('fralda fraldas xixi coco banho mudei mudamos mudou troquei trocamos trocou dormiu acordou adormeceu mamou mamadeira biberao peito leite sesta soneca nappy diaper wee pee poo poop bath slept woke napped nap nursed breastfed bottle milk panal pis pipi caca bano durmio desperto mamo cambie cambio biberon pecho leche siesta couche caca bain dormi reveille tete change biberon sein lait sieste');
const MD1_ACT2 = mdSet('mama esquerda esquerdo direita direito durante minutos minuto min mins horas hora h hs hr hrs hours hour minutes minute heures heure for na no com with con avec bebeu bebio drank bu tomou fez had made hizo did fait teve tomo left right side breast izquierda izquierdo derecha derecho lado gauche droite cote changed gave deu dei e and y et depois then luego despues puis ensuite as pelas at a las vers desde das ate until hasta jusqu from to de of wet dirty suja molhada sucio mojado sale mouillee');
// the part with the medicine, when all the other parts are such things; null when the sentence has nothing else, or something that is not known
function mdAlone(t) {
  const P = String(t).normalize('NFC').split(/(?<!\d)[,.;]\s*|[,.;](?!\d)\s*|\s(?:e|and|y|et)\s(?!(?:meia|meio|media|medio|half|demie?|quarto|cuarto|quart|um quarto|un quart|\d{1,2})\b)/iu).map(x => x.trim()).filter(Boolean); if (P.length < 2) return null;
  const kid = new Set(mdKey(S().name || '').trim().split(' ')), NW = typeof NLU_NUM === 'object' ? (NLU_NUM[mdL()] || NLU_NUM.pt).w : {};
  const day = x => { const W = mdFlat(x).match(/\d+|[a-z]+/g) || [], num = w => /^\d/.test(w || '') || typeof NW[w] === 'number';
    // a number is an hour or how long, never a loose one, which could be another dose
    return W.some(w => MD1_ACT.has(w)) && !mdNamed(x).list.length && W.every((w, i) => MD1_ACT.has(w) || MD1_ACT2.has(w) || MD1_SMALL.has(w) || MD1_KID.has(w) || MD1_FAM.has(w) || MD1_NOW.has(w) || MD1_WHEN.has(w) || kid.has(w) || num(w) && (/^(?:h|hs|hrs?|horas?|hours?|heures?|min|mins|minut\w*|am|pm)$/.test(W[i + 1] || '') || /^(?:as|pelas|at|las|a|das|h|from|de|to|until|till|ate)$/.test(W[i - 1] || '') || num(W[i - 1]) || /^(?:e|and|y|et)$/.test(W[i - 1] || '') && num(W[i - 2])) || /^(?:meia|media|demie|half|past|quarter|quarto|cuarto|quart|noite|dia)$/.test(w)); };
  const M = P.filter(x => !day(x)); return M.length === 1 ? M[0] : null;
}
function mdSimple(t) {
  const L = mdL(), NW = typeof NLU_NUM === 'object' ? (NLU_NUM[L] || NLU_NUM.pt).w : {}, src = mdFlat(t).replace(/\bben[- ]?u[- ]?ron\b/g, 'benuron').replace(/\bapres[- ]midi\b/g, 'soir').replace(/\bdemi-heure\b/g, 'demi heure').replace(/\bje (?=(?:(?:lui|l'|leur) ?)?ai donne\b)/g, '').replace(/\b(agora|ahora|hoje|now)( (?:mesmo|mismo))\b/g, '$1').replace(/\b(?:and a half|half a)(?= (?:mls?|millilit\w*)\b)/g, x => x === 'half a' ? 'half' : 'and half').replace(/\bmeio[- ]dia\b/g, 'noon').replace(/\bmeia[- ]noite\b/g, 'midnight').replace(/½/g, ' 1/2 ');
  const AGO = src.match(new RegExp(MD_AGO.source, 'g')) || [], f = src.replace(new RegExp(MD_AGO.source, 'g'), ' now '); if (/[^a-z0-9\s,.;:'\/-]/.test(f)) return false;
  const T = f.match(/\d+(?:[.,]\d+)*(?:\/\d+)?|[a-z]+|[,.;:]/g) || [], isN = w => /^\d/.test(w || '') || typeof NW[w] === 'number' || /^(?:mil|mille|thousand|cem|cento|cien|ciento|cents?|hundred|virgula|ponto|coma|punto|virgule|point|comma)$/.test(w || ''), half = w => /^(?:mei[oa]|medi[oa]|half|demie?|cuarto|quart|quarter)$/.test(w || ''), and = w => /^(?:e|y|et|and)$/.test(w || '');
  const N = mdNames(), key = N.list.length === 1 ? new Set(N.list[0].key.split(' ')) : null; if (N.list.length > 1) return false;
  const isM = (w, i) => key ? key.has(w) && (w.length > 2 || i > 0 && key.has(T[i - 1]) && T[i - 1].length > 2) || key.has('vitamina') && MD1_GENW.has(w) && /^vitamin/.test(w) : MD1_GENW.has(w), M = T.map(isM), m0 = M.indexOf(true), m1 = M.lastIndexOf(true); if (m0 < 0 || M.slice(m0, m1 + 1).includes(false)) return false;
  const du = new RegExp('^(?:' + Object.values(MD_UNIT).join('|') + ')$'), U = T.map((w, i) => i).filter(i => !M[i] && du.test(T[i])); if (U.length !== 1) return false;
  let q0 = U[0], q1 = U[0]; while (q0 > 0 && (isN(T[q0 - 1]) || half(T[q0 - 1]) && q0 === U[0] /* "meio 5 ml" is not 5 ml */ || and(T[q0 - 1]) && isN(T[q0 - 2]) || L === 'en' && half(T[q0 - 1]) && and(T[q0 - 2]) && isN(T[q0 - 3]))) q0--; if (q0 === q1) return false; if (and(T[q1 + 1]) && half(T[q1 + 2])) q1 += 2;
  const gap = q1 < m0 ? T.slice(q1 + 1, m0) : m1 < q0 ? T.slice(m1 + 1, q0) : null; if (!gap || !(q1 < m0 ? gap.length < 3 && gap.every(w => /^(?:de|do|da|of|the|la|le|du|d|l|o|a|el)$/.test(w)) : !gap.length || gap.length === 1 && /^[,:]$/.test(gap[0]))) return false;
  // one moment: an hour, "now", "two hours ago", or a day and a part of the day that go with one hour
  const R = mdRead(t).H, now = T.filter(w => MD1_NOW.has(w)).length; if (new Set(R.map(h => h.h * 60 + h.m)).size > 1 || now > 1 || now && (R.length || T.some(w => MD1_WHEN.has(w) && w !== 'hoje' && w !== 'today' && w !== 'hoy'))) return false;
  const HR = /^(?:h|hs|hrs?|horas?|hours?|heures?)$/; // ("5 ml por dia", "3 dias" are not a moment)
  let w0 = -1, w1 = -1; const verb = T.findIndex(w => MD1_GAVE.has(w)), kid = new Set(mdKey(S().name || '').trim().split(' '));
  const val = w => /^\d/.test(w) ? parseFloat(w.replace(',', '.')) : NW[w];
  for (let i = 0; i < T.length; i++) { const w = T[i]; if (w === 'ha' && !MD1_TOOK.has(T[i + 1]) && T[i + 1] !== 'dado' || w === 'da' && !i) return false; /* "há 5 ml", "dá 5 ml": nobody said it was given */ if (/^(?:has|s|ve|ai|avons)$/.test(w) || L === 'fr' && w === 'a' && (/^(?:il|elle|on)$/.test(T[i - 1] || '') || MD1_KID.has(T[i - 1]) || kid.has(T[i - 1])) && !/^(?:h|heures?)$/.test(T[i + 2] || '')) { const x = T[/^(?:just|lui)$/.test(T[i + 1] || '') ? i + 2 : i + 1]; if (!MD1_TOOK.has(x) && !MD1_GAVE.has(x)) return false; } /* "it has 5 ml", "il a 5 ml": nor here */ if (i >= q0 && i <= q1 || M[i] || /^[,.;:]$/.test(w)) continue;
    if (MD1_WHEN.has(w) || isN(w) || half(w) && (and(T[i - 1]) || HR.test(T[i + 1] || '')) || HR.test(w)) { if (w0 < 0) w0 = i; w1 = i; continue; }
    if (MD1_FAM.has(w)) { if (/^(?:pelo|pela|by|par|por)$/.test(T[i - 1] || '') || /^(?:pelo|pela|by|par|por)$/.test(T[i - 2] || '') && MD1_SMALL.has(T[i - 1])) continue; /* "dado pelo pai" */ if (verb < 0 || i > verb || verb > Math.min(q0, m0) || i !== verb - 1 && i !== verb - 2 && !T.slice(i + 1, verb).every(x => /^(?:lhe|le|lui|l|la|a|ja|ya|ha|se|lo)$/.test(x))) return false; continue; }
    if (MD1_NOW.has(w) || MD1_GAVE.has(w) || MD1_TOOK.has(w) || MD1_KID.has(w) || MD1_SMALL.has(w) || kid.has(w) || and(w) && (isN(T[i + 1]) && !(val(T[i + 1]) < 5) /* "às 14h e 3 à menina" is another dose, not 14:03 */ || half(T[i + 1])) && i > w0 && w0 >= 0) continue;
    return false; }
  return !(w0 >= 0 && w0 < Math.min(q0, m0) && w1 > Math.max(q1, m1)); // the time on one side only: "de manhã dei 5 ml de brufen à noite"
}
// An amount that is not whole: a decimal without its zero ("vírgula cinco ml", "point three", ".5", "o.5"), a quarter to add ("un ml y
// cuarto"), two numbers side by side ("um, dois ml", "zero cinco ml"). Every reading of the app takes the number that is left, so
// none disagrees: 5 ml instead of 0,5. The dose is then empty and no amount is offered to tap, because what was said is not known.
function mdBroken(t) {
  const L = mdL(), NW = typeof NLU_NUM === 'object' ? (NLU_NUM[L] || NLU_NUM.pt).w : {}, f = mdFlat(t).replace(/½/g, ' 1/2 ');
  if (/(?:^|[^\d\s:])[.,]\d|(?:^|\s)[.,]\s*\d/.test(f)) return true; // (".5", "o,5", " . 3"; "às 14h, 5 ml" is whole)
  const T = f.match(/\d+(?:[.,]\d+)*(?:\/\d+)?|[a-zµ]+|[^\s\w]/g) || [], PT = /^(?:virgula|ponto|coma|punto|virgule|point|comma)$/, and = /^(?:e|y|et|and)$/, un = /^(?:um|uma|un|una|une|a|an|one)$/, num = w => /^\d/.test(w || '') || typeof NW[w] === 'number' && !/^(?:mei[oa]|medi[oa]|half|demie?)$/.test(w) || /^(?:zero|cero)$/.test(w || '');
  const du = new RegExp('^(?:' + Object.values(MD_UNIT).join('|') + ')$');
  for (let i = 0; i < T.length; i++) {
    if (PT.test(T[i]) && !(num(T[i - 1]) && num(T[i + 1]))) return true; // ("point o five" too)
    if (/^(?:zero|cero|0)$/.test(T[i]) && num(T[i + 1])) return true;
    if (!du.test(T[i])) continue;
    { let j = i + 1; if (and.test(T[j] || '')) { j++; if (un.test(T[j] || '')) j++; if (/^(?:quartos?|cuartos?|quarts?|quarters?|tercos?|tercios?|tiers|thirds?)$/.test(T[j] || '')) return true; } }
    let q = i; while (q > 0 && (num(T[q - 1]) || PT.test(T[q - 1]) || and.test(T[q - 1]) && num(T[q - 2]))) q--;
    if (q < i && T[q - 1] === ',' && num(T[q - 2]) && T[q - 3] !== ':') return true;
  }
  return false;
}
// "não foi ben-u-ron, foi brufen", "not Tylenol, it was Motrin", "smecta non, tiorfan oui": when one medicine is denied and another is not,
// the dose proposed is the other's, with no amount
const MD_DENY = new RegExp("(?:^|[^a-z'])(?:nao|nem|no|not|ni|pas|non|wasnt|didnt|isnt|[a-z]+n't)(?: (?:foi|era|e|dei|deu|demos|lhe|tomou|o|a|os|as|do|da|it|was|is|the|gave|give|given|took|take|any|any of|her|him|fue|es|di|dio|le|la|el|del|al|tomo|c'etait|etait|donne|pris|du|de|des|d'|l'|lui|un|une|um|uma))*[ ']*$");
const MD_GAVEN = /\b(?:tomou|tomei|dei|demos|deu|dei-lhe|di|dio|dimos|tomo|gave|given|took|taken|had|donne|donnee|pris|prise)\b/, MD_WHEN = '(?:hoje|ainda|ontem|agora|tambem|nada|mais|nenhum|nenhuma|outra|esta|de|manha|tarde|noite|vez|dose|doses|gota|gotas|ml|mg|xarope|today|yet|yesterday|tonight|more|this|morning|afternoon|evening|some|of|dose|drops|hoy|ayer|todavia|aun|esta|manana|noche|gotas|aujourdhui|hier|encore|plus|ce|matin|soir|gouttes|(?:as|at|a las) (?:[a-z]+|\\d+[h:]?\\d*)|\\d+(?:[.,]\\d+)?)', MD_DENY1 = new RegExp(MD_DENY.source.replace('(?:nao|nem|', '(?:nao|nem|nunca|ninguem|never|nobody|nadie|jamais|personne|').replace('(?: (?:foi|', '(?: (?:' + MD_WHEN + '|foi|').replace('gave|give|given|took|take', 'gave|give|given|took|take|taken|had|have|been|lui|ai|avons|prendre|prise|donnee|me|se|lo|toma|tomado|dado|tomado'));
// The only thing said of a medicine is that it was not given ("fez xixi mas não lhe dei brufen"): a note, never a dose
function mdDeny1() {
  if (!lgCtx) return; const said = mdSaid(), f = mdDenyEnd(mdFlat(said).replace(/\bben[- ]?u[- ]?ron\b/g, 'benuron').replace(/aujourd'hui/g, 'aujourdhui').replace(/\s+/g, ' '));
  for (const r of lgDraft.filter(r => r.k === 'med')) {
    const w = mdFlat(mdClean(r) || r.name).replace(/\bben[- ]?u[- ]?ron\b/g, 'benuron').split(/[^a-z0-9]+/).filter(x => x.length > 2 && !/^(?:nao|nem|not|pas|dei|the|les?|ben)$/.test(x))[0]; if (!w) continue;
    const at = [...f.matchAll(/[a-z0-9]+/g)].filter(x => x[0] === w || w.length > 4 && mdNear(x[0], w)); if (!at.length || !at.every(x => { const d = MD_DENY1.exec(f.slice(0, x.index)); return d && d[0].split(MD_GAVEN).length < 3; } /* (a second verb of giving is another matter: "não dei às oito dei brufen às nove") */)) continue;
    const z = at[at.length - 1]; if (MD_GAVEN.test(f.slice(z.index + z[0].length).replace(/^ (?:was |has been )?(?:given|taken)\b/, ''))) continue; // "não dei às nove, dei às dez"
    const part = said.split(/[.,;!?]+(?!\d)|\s(?:e|mas|and|but|y|pero|et|mais)\s/i).find(x => mdFlat(x).replace(/\bben[- ]?u[- ]?ron\b/g, 'benuron').includes(z[0])) || said, t = part.trim().slice(0, 300);
    const n = { k: 'note', ts: r.ts, text: t.charAt(0).toUpperCase() + t.slice(1) }; for (const k of ['_t', '_ci', '_cs', '_src']) if (r[k] !== undefined) n[k] = r[k]; lgDraft.splice(lgDraft.indexOf(r), 1, n);
  }
}
function mdDeny() { mdDeny2(); mdDeny1(); } // (first the one that was given instead: "not Tylenol, it was Motrin")
/* "dei brufen não dei foi ben-u-ron": the denial is of the one before it, and ends where «foi» begins */
const mdDenyEnd = f => f.replace(/(?<![a-z])(nao (?:lhe )?(?:dei|deu|demos|tomou|era|foi|e)(?: esse| esta| isso)?) (?=(?:foi|era|afinal) )/g, '$1, ');
function mdDeny2() {
  if (!lgCtx || !lgDraft.some(r => r.k === 'med')) return; const N = mdNames().list; if (N.length < 2) return; const f = mdDenyEnd(mdFlat(mdSaid()).replace(/\bben[- ]?u[- ]?ron\b/g, 'benuron').replace(/\s+/g, ' '));
  const no = N.filter(m => { const w = m.key.replace(/^ben u ron$/, 'benuron').split(' ')[0], at = [...f.matchAll(/[a-z0-9]+/g)].filter(x => x[0] === w || w.length > 4 && mdNear(x[0], w)); return at.length > 0 && at.every(x => MD_DENY.test(f.slice(0, x.index)) || /^[a-z0-9 -]{0,12}? (?:nao|non|no|not)(?: (?:dei|deu|demos|foi|tomou|di|dio|fue|era|tomo))?(?=\s*(?:[,.;]|$))/.test(f.slice(x.index + x[0].length))); });
  const yes = N.filter(m => !no.includes(m)); if (!no.length || !yes.length) return;
  const is = (r, m) => mdIs({ name: mdClean(r) }, m); // (a record's name may still be the whole sentence)
  for (const r of lgDraft.filter(r => r.k === 'med' && no.some(m => is(r, m)) && !yes.some(m => is(r, m)))) { const y = yes.find(m => !lgDraft.some(x => x !== r && x.k === 'med' && is(x, m))); delete r.dose; delete r.mid; delete r._dq; if (y) r.name = y.name; else lgDraft.splice(lgDraft.indexOf(r), 1); }
  lgCtx.mdNo = [...(lgCtx.mdNo || []), ...no.map(m => m.key)];
}
// what the person wrote or chose, and nothing else
const mdChosen = r => r.dose && r._mdman === r.dose ? r.dose : '';
// The recogniser gave other readings with another amount ("2 ml", "12 ml"): nobody knows which one was said
function mdHeardTwo() {
  const nums = x => { const R = mdRead(x); return [...R.Q.map(q => q.v), ...R.H.map(h => h.h * 60 + h.m + 1e4)].join('|') + (mdBroken(x) ? '!' : ''); }, t = mdBase();
  return !!(lgCtx && lgCtx.nb || []).some(d => (d.opts || []).some(o => { const i = t.indexOf(d.words); return nums(i < 0 || !d.words ? o : t.slice(0, i) + o + t.slice(i + d.words.length)) !== nums(i < 0 || !d.words ? d.words : t); }));
}
// The dose said right next to the name of its medicine ("3 ml de paracetamol acabou o biberão cinco ml") is the one heard, whatever other amounts were said
function mdGlued(r) {
  const t = mdSaid(), p = mdDoseParts(r.dose), key = mdKey(r.name || '').trim(); if (!p || !/^(?:ml|gt)$/.test(p.u) || !key || r._dq || r._hv || (lgCtx.said2 || []).length || mdOdd(p) || mdHeardTwo() || mdBroken(t) || typeof qtFlat !== 'function') return '';
  // …when what was also said is the milk, and there is one medicine only: with two, or with no milk, the rules of mdDose() below decide as always
  // (with two, when the amount of the bottle was just said to be this medicine's: _mdx is offered, and what was said with the name has to be there too)
  if (!(mdMilk(t) || lgDraft.some(mdBottle)) || !r._mdx && (new Set(mdNames().list.map(x => x.key)).size > 1 || lgDraft.filter(x => x.k === 'med').length !== 1)) return '';
  const f = qtFlat(t), k = key.replace(/[^a-z0-9 ]/g, '.'), n = '(\\d+(?:p\\d+)?(?: (?:e|y|and|et) (?:a )?(?:half|mei[oa]|medi[oa]|demie?))?)', u = p.u === 'ml' ? '(?:ml|mls|mil+ilit\\w*)(?: (?:e|y|and|et) (?:a )?(?:half|mei[oa]|medi[oa]|demie?))?' : '(?:gotas?|gotinhas?|gotitas?|drops?|gouttes?)', val = s => +(/^\d+(?:p\d+)?/.exec(s)[0].replace('p', '.')) + (/ (?:half|mei|medi|demi)/.test(s) ? .5 : 0);
  const A = [...f.matchAll(new RegExp(` (?=${n} (${u}) (?:(?:de|do|da|del?|du|d|of) (?:(?:o|a|el|la|le|l|the) )?)?${k} )`, 'g')), ...f.matchAll(new RegExp(` (?=${k} (?:(?:foram|com|uns|umas|de|with|con|avec) )?${n} (${u}) (?!(?:de|do|da|del?|du|d|of) ))`, 'g'))]; if (!A.length) return '';
  const near = A.map(m => f.slice(Math.max(0, m.index - 30), m.index + 70)).join(' '); if (mdRead(near).no || MD_UNSURE.test(near) || new RegExp(' (?:' + ({ en: 'no|not|i mean|sorry|actually|or', es: 'no|digo|quiero decir|mejor dicho|o', fr: 'non|pas|je veux dire|pardon|ou' }[mdL()] || 'nao|quer dizer|alias|digo|afinal|ou') + ') ').test(near)) return '';
  return A.every(m => Math.abs(val(m[1] + (/ (?:e|y|and|et) /.test(m[2]) && !/ (?:e|y|and|et) /.test(m[1]) ? ' half' : '')) - p.v) < 1e-9) ? mdSpelt(r.dose) : '';
}
// The amount that can be offered in the button "Ouvi: …"; '' when the person has to write it
function mdDose(r) {
  if (!r.dose) return ''; const own = mdGlued(r); if (own) return own;
  const t = mdSaid(), R = mdRead(t), p = mdDoseParts(r.dose), names = new Set(mdNames().list.map(x => x.key)), meds = new Set(lgDraft.filter(x => x.k === 'med').map(x => mdKey(x.name)));
  if (r._dq || r._hv || R.many || R.Q.length !== 1 || names.size > 1 || meds.size > 1 || (lgCtx.said2 || []).length || mdOdd(p) || mdHeardTwo() || mdBroken(t)) return '';
  // the sentence is only the medicine, or the other parts are ordinary things of the day ("troquei a fralda" is not a dose that was changed)
  let one = t; if (!mdSimple(t)) { one = mdAlone(t); if (!one || lgDraft.filter(x => x.k === 'med').length !== 1 || !mdSimple(one)) return ''; }
  if (mdRead(one).no || MD_UNSURE.test(mdFlat(one))) return '';
  const q = R.Q[0]; return p.u && q.u === p.u && Math.abs(q.v - p.v) < 1e-9 ? mdSpelt(r.dose) : '';
}
// the sentence is read without accents; what is shown, and written when it is chosen, has them
const mdSpelt = d => mdL() === 'pt' ? d.replace(/\bsupositorio(?=s?\b)/, 'supositório') : mdL() === 'fr' ? d.replace(/\bcomprime(?=s?$)/, 'comprimé') : d;
const mdSign = r => [r.name || '', r.dose || '', r.ts].join('|'), mdOk = r => r._mdok != null && r._mdok === mdSign(r);
const mdIs = (r, m) => { const a = mdKey(r.name).trim(), b = m.key; return !!a && (a === b || (' ' + a + ' ').includes(' ' + b + ' ') || (' ' + b + ' ').includes(' ' + a + ' ') || a.split(' ').some(x => b.split(' ').some(y => x.length > 4 && !/^vitamin/.test(x) && mdNear(x, y)))); };
// medicines said that no record of the draft has
function mdMissing() {
  if (!lgCtx) return []; const N = mdNames(), M = lgDraft.filter(r => r.k === 'med').map(r => ({ name: mdClean(r) })), no = lgCtx.mdNo || (lgCtx.mdNo = []);
  const out = N.list.filter(m => !M.some(r => mdIs(r, m)) && !no.includes(m.key));
  if (!out.length && N.list.every(m => m.odd) && N.gen && !M.length && !no.includes('') && !lgDraft.some(mdBottle)) out.push({ key: '', name: '' });
  // more amounts that only a medicine has ("1 cp", "3 gotas") than medicines found: one of them has no name the app knows
  const R = mdRead(mdSaid()), n = R.no ? 0 : R.Q.filter(q => /^(?:gt|un|ui)$/.test(q.u)).length; if (n > M.length + out.length && !out.some(m => !m.name) && !no.includes('')) out.push({ key: '', name: '' });
  // the word alone ("the cream and 2.5 ml of cetirizine"), when none of the medicines found is next to it
  if (M.length + out.length && !out.some(m => !m.name)) { const f = mdFlat(mdSaid()), nap = lgDraft.some(r => r.k === 'nappy' && (r.w || r.d)); for (const m of f.matchAll(MD_LONE[mdL()])) { const w = m[1], a = f.slice(Math.max(0, m.index - 22), m.index + m[0].length + 22), near = mdNamed(a).list; if (nap && /^(?:cre|poma|pomm|oint)/.test(w) || near.length || M.some(x => mdFlat(x.name).includes(w)) || out.some(x => x.key === w) || no.includes(w) || w === 'bombinha' && lgDraft.some(r => r.k === 'pump')) continue; out.push({ key: w, name: w }); } }
  // two doses said and one found: "4 ml ontem e hoje mais quatro"
  if (M.length && !out.length && !R.no && !no.includes('+')) { const f = mdFlat(mdSaid()), k = mdRead(mdBase()).Q.filter(q => q.u === 'ml' && q.v <= 20).length, more = /\b(?:mais|mas|more|encore|autres?|otr[oa]s?|outr[oa]s?|another)\s+(\S+)/.exec(f), c = more && mdRead(more[1] + ' ml').Q.length; if (!mdMilk(mdSaid()) && k > M.length || (c || R.more || new Set(R.H.map(x => x.h * 60 + x.m)).size > 1 && !lgDraft.some(r => !r._unk && !/^(?:med|note|sym)$/.test(r.k))) && M.length < 2) out.push({ key: '+', name: '', plus: 1 }); }
  // a piece nobody can explain ("Granny gave the teething powder at 10")
  // a piece the app itself did not understand, with a number or an hour in it: said once, whatever it is
  if (!out.length) for (const r of lgDraft) if (r._unk && r.text && !no.includes(r.text)) { const R = mdRead(r.text), w = (mdFlat(r.text).match(/[a-z]{3,}/g) || []).filter(x => !MD_LITTLE[mdL()].has(x)); const few = mdFew(r.text); if (w.length && (few || R.H.length) && !mdBig(mdFlat(r.text)) && !mdRx(MD_CARE, mdL()).test(mdFlat(r.text))) { const p = String(r.text).slice(0, 90); if (!no.includes(p)) out.push({ key: p, name: '', part: p }); break; } }
  // "a bomba azul 2 vezes": a pump with no milk, no amount and no minutes
  if (!out.length && !no.includes('') && lgDraft.some(r => r.k === 'pump' && !r.ml && !(r.end > r.ts)) && !/\b(?:leite|tirei|extra\w*|milk|express\w*|leche|saque|lait|tire\w*|ml|min\w*)\b/.test(mdFlat(mdSaid()))) out.push({ key: '', name: '' });
  if (!out.length) for (const c of mdLooseLeft(typeof lgSpans === 'function' ? lgSpans(mdSaid()) : mdSaid(), M.length > 0)) if (!no.includes(c)) { out.push({ key: c, name: '', part: c }); break; }
  return out.filter(m => { if (!m.part) return true; const L = mdNamed(m.part).list; return !L.length || L.some(x => !no.includes(x.key)); });
}
const mdWhat = m => m && m.name ? m.name : tr('um medicamento');
// next to a medicine that was found, only a piece with a verb of giving counts
function mdLooseLeft(text, has) {
  return mdLoose(text).filter(c => !(typeof toxSaid === 'function' && toxSaid(c.t)) && (!has || c.sure && !mdNamed(c.t).list.length && !lgDraft.some(r => r.k === 'med' && r.name && mdFlat(c.t).includes(mdFlat(r.name).split(' ').find(w => w.length > 3) || mdFlat(r.name))))).map(c => c.t);
}
const mdMissText = m => m && m.part ? tx('Não percebi «{a}». Se foi um medicamento, não ficou nenhuma toma. Queres registar?', { a: m.part }) : m && m.plus ? tr('Parece haver mais uma toma nesta frase. Queres registar?') : m && m.odd ? tx('Não conheço «{a}». Se é um medicamento, não ficou nenhuma toma. Queres registar?', { a: m.name }) : tx('Falaste de {a}, mas não ficou nenhuma toma. Queres registar?', { a: mdWhat(m) });
// a small bottle in a sentence that never speaks of milk: most likely a medicine whose name was not known
const mdBottle = r => r.k === 'feed' && r.m === 'bottle' && r.ml > 0 && r.ml <= 20 && !r.milk && !r._mdmilk && (r.ml <= 5 || !mdMilk(mdSaid())) || typeof qtLoose === 'function' && qtLoose(r); // (or any amount with no name while a medicine is around: vozacoes.js)
const mdMilkOr = () => { const N = mdNames().list.map(m => m.name); return (typeof qtNear === 'function' && qtNear(mdSaid())) || (N.length ? N : ['']); };
// The same medicine at about the same time, in the diary or already confirmed here
function mdTwin(r, i) {
  const m = { key: mdKey(r.name).trim() }; if (!m.key) return null; const near = x => x !== r && !(r._sid && x.id === r._sid) && x.k === 'med' && Math.abs(x.ts - r.ts) <= 30 * 60e3 && mdIs(x, m);
  return list('med').find(near) || lgDraft.find((x, j) => j !== i && mdOk(x) && near(x)) || null;
}

// ---------- what the sentence has and no record kept ----------
// Not only medicines: the amounts, the hours and the plain actions ("banho") that were said and are in no record, note or piece shown
// as not understood. It repairs nothing and guesses nothing: it is said on the confirmation, with what is missing, before anything is saved.
const MD_FIX = /^(?:nao|no|not|non|pas|alias|digo|dizer|dito|melhor|perdao|desculpa|enganei|sorry|oops|actually|rather|mean|perdon|mejor|decir|pardon|plutot|enfin|dire)$/;
const MD_ACT = { breast: 'Peito', bottle: 'Biberão', solid: 'Sólidos', nappy: 'Fralda', sleep: 'Sono', bath: 'Banho', tummy: 'Tempo de bruços', pump: 'Extração', temp: 'Temperatura', weight: 'Peso' };
// "antes do banho", "depois de mamar", "para dormir", "não mamou": spoken of, but not something that is told as done
const MD_REF = { pt: /(?:\b(?:antes|depois|a seguir|hora|vontade|em vez|perto|apesar|sem|para|pra|vou|vai|vamos|ate|durante|entre|desde|nao|nem|nunca|quer\w*|quis\w*)\b(?: (?:d?[aeo]s?|a|lhe|se|que|um|uma|quis|dar|fazer|tomar|ir|foi|fez|houve|teve|deu|tomou|ainda))*) $/, en: /(?:\b(?:before|after|until|till|during|between|since|for|to|without|instead of|time for|no|not|never|didn't|didnt|hasn't|won't|wants?|wanted|refused)\b(?: (?:the|a|an|his|her|have|had|take|give|do|go|going|any|want|to|yet|his|with))*) $/, es: /(?:\b(?:antes|despues|luego de|hora|en vez|sin|para|voy|va|vamos|hasta|durante|entre|desde|no|ni|nunca|quier\w*|quis\w*)\b(?: (?:de|del|a|al|la|el|le|se|que|un|una|quiso|dar\w*|hacer|tomar|fue|hizo|hubo|tuvo|dio))*) $/, fr: /(?:\b(?:avant|apres|jusqu'?(?:a|au)?|pendant|entre|depuis|sans|pour|heure|au lieu|pas|plus|jamais|ni|va|vais|veut|voulu|refuse)\b(?: (?:de|du|d'|le|la|l'|un|une|son|sa|donner|faire|prendre|aller|voulu|eu|fait|pris|encore))*) $/ };
const MD_BATH = /^(?:banhos?|banhinho|duche|bath\w*|shower\w*|bane|banos?|banito|banado|banada|banamos|banaron|ducha|duche|bain|baigne\w*|douche)$/;
function mdOver() {
  if (!lgCtx || !lgDraft.some(r => !r._unk)) return []; const t = mdBase(), l = mdL(), R = mdRead(t), T = R.T, D = lgDraft.filter(r => !r._unk);
  const N = lgDraft.flatMap(r => [r._unk || r.k === 'note' || r.k === 'sym' ? r.text : '', r.note, r.food, r.name]).filter(Boolean).join(' . '), K = mdRead(N), eat = D.some(r => /^(?:feed|pump)$/.test(r.k));
  const near = (a, b) => Math.abs(a - b) < 1e-6, fixed = (a, b) => { const [x, y] = a < b ? [a, b] : [b, a]; return T.slice(x, y).some(w => MD_FIX.test(w)); }; // "90, não, 120": the first was taken back
  const L = lgL(), have = new Set(D.flatMap(r => { const k = lgRecKind(r); return (LG_FITS[k] || k).split(' '); })), sides = have.has('breast') || have.has('pump');
  // the hours. "às 9 menos 10" and "8 e meia" are said around the hour that was kept
  const at = D.flatMap(r => [r.ts, r.end]).filter(Boolean).map(x => new Date(x)).map(d => d.getHours() % 12 * 60 + d.getMinutes()), min = h => h.h % 12 * 60 + h.m, said = R.H.map(min), LESS = /^(?:menos|moins|to|pras|para|less|past|half|passes?)$/, less = T.some(w => LESS.test(w)), far = (a, b) => { const x = (b - a + 720) % 720; return x > 360 ? x - 720 : x; };
  const hOk = h => at.includes(min(h)) || at.some(a => { const d = far(min(h), a); return !said.includes(a) && (d > 0 && d <= 30 || less && d < 0 && d >= -30); }), two = h => sides && /^(?:duas|dos|deux|two|2)$/.test(T[h.i] || '') && /^(?:das|nas|dos|las|les|both)$/.test(T[h.i - 1] || '') && !/^(?:as|ate|a|-)$/.test(T[h.i + 1] || '');
  const long = D.filter(r => r.end > r.ts).map(r => Math.round((r.end - r.ts) / 60e3)), not = h => two(h) || [0, 1].some(k => +(T[h.i + k] || 0) >= 25) || LESS.test(T[h.i + 1] || '') || long.includes(h.h * 60 + h.m); // ("à 38,7", "às 20 para as 3", "dormiu uma hora")
  const H = R.H.filter(h => !hOk(h) && !not(h) && !K.H.some(x => min(x) === min(h)) && !R.H.some(g => hOk(g) && fixed(g.i, h.i)));
  // the amounts: each one said needs a record that has it, or a sum ("bebeu 60 e mais 30")
  const V = D.flatMap(r => [r.ml, r.c, r.c && r.c * 1.8 + 32, r.kg, r.cm, r.hc, r.lm, r.rm, r.dur, r.end > r.ts ? Math.round((r.end - r.ts) / 60e3) : null, r.ml && r.ml / 30, r.k === 'med' && mdDoseParts(r.dose) ? mdDoseParts(r.dose).v : null]).filter(v => v != null && v > 0), free = V.slice(), G = new Set(D.flatMap(r => String(r.c || r.kg || r.cm || r.hc || '').split('.')).filter(Boolean).map(x => x.padEnd(3, '0')));
  const meds = D.filter(r => r.k === 'med'), lack = meds.some(r => !r.dose || r._dq), some = R.Q.filter(q => q.v > 0 && !(q.u && q.u !== 'ml')), sum = some.length > 1 && V.some(v => near(v, some.reduce((a, q) => a + q.v, 0)));
  const own = q => { const i = free.findIndex(v => near(v, q.v)); if (i < 0) return false; free.splice(i, 1); return true; }, next = q => T[q.j] || '', prev = q => T[q.i - 1] || '';
  const loose = q => !q.u && (q.v < 1 || q.v <= 24 && at.some(a => a % 60 === 0 && a / 60 === q.v % 12) || at.some(a => a % 60 === q.v) || at.includes(q.v * 60 % 720) || LESS.test(prev(q)) || LESS.test(next(q)) || q.v === 1000 && next(q) !== 'ml' || q.v === 2 && /^(?:das|nas|dos|nos|las|los|les|both)$/.test(prev(q)) || q.v <= 10 && /^[a-z]{3,}$/.test(next(q)) && !/^(?:and|mais|mas|depois|then|more|luego|puis|plus)$/.test(next(q)) || /^[a-z]/.test(next(q)) && !!lgKindW(L, next(q)));
  const whole = q => prev(q) === 'dos' || prev(q) === 'sur' || prev(q) === 'los' && T[q.i - 2] === 'de' || /^(?:of|sur)$/.test(T[q.i - 2] || '') && /^(?:out|the|les)$/.test(prev(q)) || prev(q) === 'of' && T[q.i - 2] === 'out'; // "40 dos 120"
  // "deixou 50 dos 150", "metade do de 120": worked out from what was said, and shown to confirm
  const part = T.some(w => /^(?:metade|mitad|moitie|half|terco|tercos|tercios?|thirds?|tiers|quartos|cuartos|quarters?)$/.test(w)), left = T.some(w => /^(?:deix\w+|sobr\w+|rest\w+|left|dej\w+|qued\w+|laiss\w+)$/.test(w)), made = q => part && [2, 3, 4, 1.5, 4 / 3].some(d => V.some(v => Math.abs(v - q.v / d) < 0.1)) || left && R.Q.some(p => p !== q && (V.some(v => near(v, q.v - p.v)) || V.some(v => near(v, p.v - q.v))));
  const A = R.Q.filter(q => q.v > 0 && q.u !== 'x' && !(eat && made(q)) && !own(q)).filter(q => !loose(q) && !whole(q) && !sum && !(q.u && q.u !== 'ml' && !meds.length) && !(lack && (q.u && q.u !== 'ml' || q.v <= 20)) && !(K.Q.some(k => near(k.v, q.v)) && (eat || q.v < 30)) && !G.has(String(q.v).replace('.', '').padEnd(3, '0')) && !R.Q.some(p => V.some(v => near(v, p.v)) && fixed(p.i, q.i)));
  // the actions told as done
  const dad = typeof lgDad === 'function' ? lgDad(t) : null, W = mdFlat(dad ? dad.text : t).replace(/[^a-z0-9' ]+/g, ' . ').split(/\s+/).filter(Boolean), KN = mdFlat(N), C = [];
  W.forEach((w, i) => {
    if (/^\d/.test(w) || /^(?:ml|mililitros?|millilit\w+|oz|onca|kg|quilos|kilos|cm|peitos?|breasts?|boobs?|pechos?|tetas?|seins?)$/.test(w)) return; const k = MD_BATH.test(w) ? 'bath' : /^(?:adormec\w+|rendorm\w+|endormi\w*)$/.test(w) ? 'sleep' : lgKindW(L, w);
    if (!MD_ACT[k] || have.has(k) || k === 'pump' && have.has('bottle') || k === 'breast' && have.has('pump') || k === 'breast' && D.some(r => r.m === 'bottle' && r.ml === +W[i + 1]) /* "mamou 100": the bottle that was kept */ || w === 'couche' && /couché/i.test(t) || C.includes(k) || KN.includes(w) || MD_REF[l].test(W.slice(Math.max(0, i - 6), i).join(' ') + ' ')) return; C.push(k); });
  return [...A.map(q => q.s.replace(/ mils$/, ' ml')), ...H.map(h => { const n = new Date(), k = n.getHours() * 60 + n.getMinutes(), m = h.h * 60 + h.m, hh = !h.x && h.h < 12 && (m + 720 <= k || m > k) ? h.h + 12 : h.h; return `${String(hh).padStart(2, '0')}:${String(h.m).padStart(2, '0')}`; }) /* the last one that went by */, ...C.map(k => tr(MD_ACT[k]).toLowerCase())].filter((x, i, a) => a.indexOf(x) === i).slice(0, 8);
}
// what was missing the first time the records were shown, and still is: a record the person removes is not missing
function mdOverNow() { if (!lgCtx) return []; let a = []; try { a = mdOver(); } catch (e) { return []; } if (!lgCtx.over) lgCtx.over = a; return a.filter(x => lgCtx.over.includes(x)); }
const mdOverText = a => tx('Na frase há mais do que ficou nos registos: {a}. Confere antes de guardar.', { a: a.join(', ') });

// ---------- the steps before saving ----------
// a medicine that somebody else took ("o irmão tomou brufen e ele tomou o antibiótico"): its name is never given to the baby's dose
function mdOthers(m) { if (typeof ptFala !== 'function' || mdL() !== 'pt') return false; const W = ptFala(mdSaid()).split(/\s+/), has = L => mdNamed(L.join(' ')).list.some(x => x.key === m.key); return W.some(w => /^\W*z_/.test(w)) && !has(W.filter(w => !/^\W*z_/.test(w))); }
// the name alone, when words of the sentence came with it ("Brufen não", "quase o Brufen")
function mdClean(r) { if (r._mdman2 === r.name) return r.name || ''; { const v = /^(?:\S{1,3} )?(vitamin\p{L}*)((?: \S+)*)$/iu.exec(String(r.name || '').trim()); if (v && !mdNamed(r.name).list.length) return v[1].charAt(0).toUpperCase() + v[1].slice(1); } const M = mdNamed(r.name || '').list; if (M.length === 1) return mdKey(M[0].name) === mdKey(r.name) ? r.name : M[0].name; /* the same name keeps the letters the person used */ if (M.length) { const o = lgDraft.filter(x => x !== r && x.k === 'med'); return (M.find(m => !o.some(x => mdIs(x, m) && mdNamed(x.name || '').list.length === 1)) || M[0]).name; } { const N = mdNames().list; if (N.length === 1 && !N[0].odd && !mdOthers(N[0]) && r.name && MD_GEN[mdL()].test(mdFlat(r.name)) && lgDraft.filter(x => x.k === 'med').length === 1 && !MD_NO[mdL()].test(mdFlat(mdSaid()))) return N[0].name; } /* "gotas no carro", with one medicine named in the sentence and one dose: it is that one */ const n = String(r.name || '').trim(); return n.split(/\s+/).length > 4 || MD_NO[mdL()].test(mdFlat(n)) ? '' : n; }
// the name on the sheet is not the one that was said ("clavados" read as "Clavamox"): the person is asked to look at it
const mdBare = w => w.replace(/(.)\1/g, '$1').replace(/[aeo]$/, '');
const mdOther = name => { const S = new Set(mdKey(mdSaid() + ' ' + (lgCtx && lgCtx.text || '')).trim().split(' ').map(mdBare)); return mdKey(name).trim().split(' ').some(w => w.length > 3 && w !== 'vitamina' && !S.has(mdBare(w))); };
let mdCur = null; // { i } a dose to confirm, { ask } a medicine with no record, { bottle: i }
// true when there is still something to confirm: nothing is saved yet
function mdGate() {
  if (typeof qtKeep === 'function') qtKeep(qtDraft());
  mdCur = null; if (!lgCtx) return lgDraft.some(r => r.k === 'med' && !mdOk(r));
  const b = lgDraft.findIndex(mdBottle); if (b >= 0) { mdCur = { bottle: b }; mdAsk(); return true; }
  const i = lgDraft.findIndex(r => r.k === 'med' && !mdOk(r)); if (i >= 0) { mdOpen(i); return true; }
  const m = mdMissing()[0]; if (m) { mdCur = { ask: m }; mdAsk(); return true; }
  return false;
}
// the words around the medicine: a long talk does not fit
function mdQuote(r) { const t = mdSaid(); if (t.length <= 260) return t; const w = mdFlat(r && r.name || '').split(/[^a-z0-9]+/)[0], at = w ? mdFlat(t).indexOf(w) : -1, a = Math.max(0, (at < 0 ? 0 : at) - 120); return (a ? '…' : '') + t.slice(a, a + 260) + (a + 260 < t.length ? '…' : ''); }
function mdAsk() {
  const bot = mdCur.bottle != null, r = bot ? lgDraft[mdCur.bottle] : null, who = bot ? mdMilkOr() : [];
  openSheet(`<h3>${bot ? 'Leite ou medicamento?' : 'Falta uma toma?'}<button class="btn sm" data-a="mdback">Voltar</button></h3>
    <p class="mdbig" data-notr>${esc(bot ? typeof qtDrops === 'function' && qtDrops(r) ? tx('{a}: foi leite ou um medicamento?', { a: qtGt(r.ml) }) : IMPERIAL && typeof qtShow === 'function' ? tx('{a}: foi leite ou um medicamento?', { a: qtShow(r.ml, qtWords(r)) }) : tx('{a} ml: foi leite ou um medicamento?', { a: dc(+(+r.ml).toFixed(1)) }) : mdMissText(mdCur.ask))}</p><p class="mdsaid" data-notr>«${esc(mdQuote(bot ? null : mdCur.ask))}»</p>
    <div class="row savebar mdbar"><button class="btn mdb" data-a="mdno">${bot ? 'Foi leite' : 'Não houve toma'}</button><button class="btn pri mdb" data-a="mdyes"${bot && who.length === 1 && who[0] ? ` data-v="${esc(who[0])}" data-notr>${esc(who[0])}` : `>${bot ? 'Medicamento' : 'Registar toma'}`}</button></div>${bot ? '<button class="btn wide" data-a="mdskip">Não gravar esta quantidade</button>' : ''}`);
  if (bot && lgHands()) mdHear(mdCur, 1);
}
// Mãos livres: "Leite ou medicamento?" is read and the answer is listened to, at most three times. Only the milk, the medicine or "nenhum" answers (vaHearSheet)
let mdEar = null;
function mdHear(c, n) {
  const up = () => mdCur === c && document.body.classList.contains('open') && $('#sheet [data-a="mdskip"]');
  lgSay($('#sheet .mdbig').textContent).then(() => { if (!up() || micCur) return; mdEar = c; micStart({ btn: null, input: null, quiet: true, onEnd(t) { const on = mdEar === c; mdEar = null; if (!on || !up() || !t || !t.trim()) return; vaHearSheet(t); if (up() && n < 3) mdHear(c, n + 1); } }); });
}
// answered with the finger: what the microphone was still hearing is no answer any more
const mdHush = () => { if (mdEar) { mdEar = null; if (micCur) micCur.stop('respondido'); } };
const mdDay = ts => { const d = new Date(ts), p = x => String(x).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
function mdOpen(i) {
  const r = lgDraft[i], t = mdSaid(), R = mdRead(t); mdCur = { i }; const tm = mdTime(r); if (tm.w && !r._mdw && !r._mdin) r.ts = tm.w; r._mdw = 1;
  const dose = r._mdin ? r._mdin.dose : mdChosen(r), none = !dose && !!(r._mdin ? r._mdin.none : r._mdnone), heard = (lgCtx && lgCtx.said2 || []).length ? '' : r._mdh != null ? r._mdh : (r._mdh = mdChosen(r) ? '' : mdDose(r)) /* (what the person writes later was not heard) */, name = r._mdin ? r._mdin.name : mdClean(r), ts = r.ts, twin = mdTwin(r, i);
  const T = lgDraft.filter(x => x.k === 'med'), used = lgDraft.filter(x => !x._unk).flatMap(x => [x.ts, x.end]).filter(Boolean).map(x => new Date(x)), hOk = h => used.some(d => d.getHours() % 12 === h.h % 12 && d.getMinutes() === h.m), left = R.H.filter(h => !hOk(h)), d0 = new Date(ts), mine = R.H.some(h => d0.getHours() % 12 === h.h % 12 && d0.getMinutes() === h.m);
  const amounts = lgDraft.flatMap(x => [x.k === 'med' && mdDoseParts(x.dose) ? mdDoseParts(x.dose).v : null, x.ml, x.c, x.kg, x.cm]).filter(v => v != null), leftQ = R.Q.filter(q => q.u !== 'x' && !amounts.some(v => Math.abs(v - q.v) < 1e-9)), more = left.length || R.many || R.more || leftQ.length > T.filter(x => !x.dose).length && !R.no;
  const n = T.indexOf(r) + 1, hh = h => `${String(h.h).padStart(2, '0')}:${String(h.m).padStart(2, '0')}`;
  openSheet(`<h3>${T.length > 1 ? tx('Confirma a toma {a} de {b}', { a: n, b: T.length }) : 'Confirma a toma'}<button class="btn sm" data-a="mdback">Voltar</button></h3>
    ${twin ? `<div class="card mdtwin" role="alert"><b data-notr>${esc(tx('Já há uma toma de {a} às {b}.', { a: twin.name, b: hm(twin.ts) }) + (twin.dose ? ` (${twin.dose})` : ''))}</b><p>É outra toma ou é a mesma?</p></div>` : ''}
    <label class="mdf">Medicamento<input id="mdname" class="mdin" type="text" maxlength="80" autocomplete="off" value="${esc(name)}" placeholder="Escreve o nome" data-notr></label>${typeof remLastBox === 'function' ? remLastBox() : ''}${name && !r._mdin && r._mdman2 !== r.name && mdOther(name) ? `<p class="mdwarn">Este nome não está assim na frase. Confirma-o.</p>` : ''}
    <label class="mdf${dose || none ? '' : ' mdlack'}">Dose<input id="mddose" class="mdin" type="text" maxlength="60" autocomplete="off" value="${esc(dose)}" placeholder="Escreve a dose" data-notr></label>
    ${dose || none ? '' : `<p class="mdwarn">${heard || r._mdx ? 'Escolhe a dose que foi dada.' : 'A dose não ficou clara. Escreve a que foi dada.'}</p>`}
    <div class="row lgwopts mdpick">${heard || r._mdx ? [heard, r._mdx].filter((x, j, a) => x && a.indexOf(x) === j).map(x => `<button class="btn${dose === x ? ' pri' : ''}" data-a="mdheard" data-v="${esc(x)}" aria-pressed="${dose === x}" data-notr>${esc(tx('Ouvi: {a}', { a: x }))}</button>`).join('') + `<button class="btn" data-a="mdother">Outra dose</button>` : ''}<button class="btn${none ? ' pri' : ''}" data-a="mdnodose" aria-pressed="${none}">Não sei a dose</button></div>
    <div class="row mdwhen"><label class="mdf">Hora<input id="mdtime" class="mdin" type="time" value="${hm(ts)}"></label><label class="mdf">Dia<input id="mdday" class="mdin mdd" type="date" value="${mdDay(ts)}"></label></div>
    ${r._hq || tm.ask || R.H.length > 1 || R.H.length && !mine ? `<p class="mdwarn">Confirma também a hora.</p>` : ''}
    ${more ? `<p class="mdwarn" data-notr>${esc([left.length ? tx('Na frase há outra hora: {a}.', { a: left.map(hh).join(', ') }) : '', leftQ.length > T.filter(x => !x.dose).length && !R.no ? tx('Na frase há outra quantidade: {a}.', { a: leftQ.map(q => q.s).join(', ') }) : '', R.many || R.more ? tr('Na frase há mais do que uma vez.') : ''].filter(Boolean).join(' '))} ${esc(tr('Se houve outra toma, toca em «Mais uma toma».'))}</p><button class="btn sm" data-a="mdmore">Mais uma toma</button>` : ''}
    <p class="mdsaid" data-notr>«${esc(mdQuote(r))}»</p>
    ${typeof lgAlsoCard === 'function' ? lgAlsoCard() : ''}<div class="row savebar mdbar"><button class="btn mdb" data-a="mddrop">${twin ? 'É a mesma' : 'Não foi dada'}</button><button class="btn${R.no ? '' : ' pri'} mdb" data-a="mdok" data-v="${twin ? esc(twin.id || 'x') : ''}">${twin ? 'É outra, confirmar' : 'Confirmar toma'}</button></div>`);
  if (typeof remLastFill === 'function') remLastFill(); mdHands(r, twin);
}
// hands-free: the name and the hour are read aloud, never a dose. The dose is chosen on the screen, so no "sim" saves a medicine
function mdHands(r, twin) {
  if (lgHands()) lgSay(`${r.name || tr('um medicamento')}, ${tx('às {a}', { a: hm(r.ts) })}. ` + (twin ? tr('Já há uma toma a esta hora. Responde no ecrã.') : tr('Falta a dose. Escolhe-a no ecrã.')));
}
// what is written on the sheet, kept in the record. false when it cannot be used as it is
function mdTake(r) {
  const g = id => { const e = $(id); return e ? e.value.trim() : ''; }, name = g('#mdname'), dose = g('#mddose'), h = /^(\d\d):(\d\d)$/.exec(g('#mdtime')), d = /^(\d{4})-(\d\d)-(\d\d)$/.exec(g('#mdday'));
  if (!name) { toast('Escreve o nome do medicamento'); $('#mdname').focus(); return false; }
  const none = !dose && !!$('#sheet .mdpick [data-a="mdnodose"].pri'); if (!dose && !none) { toast('Escolhe ou escreve a dose, ou toca em «Não sei a dose»'); return false; }
  if (dose && /^[\d.,\s]+$/.test(dose)) { toast('Escreve a unidade: ml, gotas, mg…'); $('#mddose').focus(); return false; }
  if (!h || !d) { toast('Indica a hora e o dia'); return false; }
  const old = new Date(r.ts), same = old.getHours() === +h[1] && old.getMinutes() === +h[2] && mdDay(r.ts) === g('#mdday'), ts = same ? r.ts : new Date(+d[1], +d[2] - 1, +d[3], +h[1], +h[2]).getTime();
  if (ts > Date.now() + 60e3) { toast('Essa hora ainda não chegou'); return false; }
  if (name !== r.name) { delete r.mid; if (lgCtx) for (const m of mdNames().list) if (mdIs(r, m) && !mdIs({ name }, m)) (lgCtx.mdNo = lgCtx.mdNo || []).push(m.key); } r.name = r._mdman2 = name; if (dose) r.dose = r._mdman = dose; else { delete r.dose; delete r._mdman; } r._mdnone = none ? 1 : 0; r.ts = ts; r._t = 1; delete r._hq; delete r._dq; delete r._hv; delete r._mdin; return true;
}
// If saving fails, the sheet stays as it was and its buttons still answer: it is said, and it can be tried again
function mdNext(gone) {
  const c = mdCur; try { mdNext1(); } catch (e) { if (lgDraft.length) { mdCur = gone ? null : c; toast('Não ficou guardado. Tenta outra vez.'); if (gone) try { lgSheet(); } catch (x) { } } throw e; }
}
function mdNext1() { if (lgDraft.some(r => !r._unk)) return EXTRA_ACTIONS.lgsave(); if (mdGate()) return; const t = lgDraft.length; mdCur = null; if (t) return lgSheet(); lgCtx = null; document.body.classList.remove('open'); if (typeof lgAlso !== 'undefined' && lgAlso && !lgAlso.off) return lgAlsoSave(); toast('Nada para guardar'); }
// the choice on the sheet: the amount in the field, or none
function mdPick(v, none) {
  const e = $('#mddose'); if (!e) return; if (v != null) e.value = v; const l = e.closest('.mdf'); if (l) l.classList.toggle('mdlack', !none && !e.value.trim());
  for (const b of $('#sheet').querySelectorAll('.mdpick button')) { const on = b.dataset.a === 'mdnodose' ? !!none : b.dataset.a === 'mdheard' && !none && e.value.trim() === b.dataset.v; b.classList.toggle('pri', on); if (b.dataset.a !== 'mdother') b.setAttribute('aria-pressed', String(on)); }
}
addEventListener('input', e => { if (e.target && e.target.id === 'mddose') mdPick(null, false); });
// "Confirmar toma"
function mdGo(d) {
  if (!mdCur || mdCur.i == null) return; const i = mdCur.i, r = lgDraft[i]; if (!r || !mdTake(r)) return; if (micCur) { micLast = null; micCur.stop('Confirmar'); }
  const t = mdTwin(r, i), seen = d && d.v || ''; if (t && (t.id || 'x') !== seen) return mdOpen(i); // the hour or the name written now fall on another one
  r._mdok = mdSign(r); mdNext();
}
// the amount asked about was not milk: the milk of the list goes back to the amount it had, a bottle said with none stays with none, and what came only from that amount goes away
function mdNoMilk() { const b = lgDraft[mdCur.bottle]; if (typeof qtOwn === 'function' && qtOwn(b)) mdOld(b); else lgDraft.splice(mdCur.bottle, 1); }
function mdOld(b) { if (b._ml0) { b.ml = b._ml0; b._qt = b._qt0; } else { delete b.ml; delete b._qt; } delete b._ml0; delete b._qt0; delete b._qu; }
function mdList() { mdCur = null; lgCtx.edited = true; lgSheet(); }
Object.assign(EXTRA_ACTIONS, {
  mdheard(d) { mdPick(d.v, false); },
  mdother() { mdPick('', false); const e = $('#mddose'); if (e) e.focus(); },
  mdok(d) { mdGo(d); },
  mdnodose() { mdPick('', true); },
  mddrop() { if (!mdCur || mdCur.i == null) return; const r = lgDraft[mdCur.i]; if (!r) return; for (const m of mdNames().list) if (mdIs(r, m)) (lgCtx.mdNo = lgCtx.mdNo || []).push(m.key); (lgCtx.mdNo = lgCtx.mdNo || []).push(''); lgDraft.splice(mdCur.i, 1); lgCtx.edited = true; mdNext(true); },
  mdmore() { if (!mdCur || mdCur.i == null) return; const r = lgDraft[mdCur.i]; r._mdin = { name: $('#mdname').value, dose: $('#mddose').value.trim(), none: !!$('#sheet .mdpick [data-a="mdnodose"].pri') }; lgDraft.splice(mdCur.i + 1, 0, { k: 'med', name: $('#mdname').value.trim() || r.name, ts: r.ts, _t: 1, _hq: { why: 'nonum' } }); lgCtx.edited = true; mdOpen(mdCur.i); toast('Juntei outra toma: confirma-a a seguir'); },
  mdback() { mdHush(); mdCur = null; if (lgDraft.length) return lgSheet(); closeSheet(); },
  mdno() { mdHush(); if (!mdCur) return; if (mdCur.bottle != null) { const b = lgDraft[mdCur.bottle]; if (typeof qtDrops === 'function' && qtDrops(b)) mdOld(b); else b._mdmilk = 1; delete b._ml0; delete b._qt0; } else (lgCtx.mdNo = lgCtx.mdNo || []).push(mdCur.ask.key); if (mdCur.bottle != null) lgCtx.mdNo = [...(lgCtx.mdNo || []), '']; if (mdCur.list) return mdList(); mdNext(); },
  mdskip() { mdHush(); if (!mdCur || mdCur.bottle == null) return; const l = mdCur.list; mdNoMilk(); lgCtx.mdNo = [...(lgCtx.mdNo || []), '']; lgCtx.edited = true; if (l && lgDraft.length) return mdList(); mdNext(true); },
  mdyes(d) {
    mdHush(); if (!mdCur) return; if (mdCur.bottle != null) { const b = lgDraft[mdCur.bottle], N = mdNames().list, key = d && d.v ? mdKey(d.v).trim() : '';
      const ml = IMPERIAL && typeof qtShow === 'function' && !/ ml$/.test(qtShow(b.ml, qtWords(b))) ? NaN : b.ml /* (ounces are no dose: only what was said in ml is offered) */, gt = typeof qtDrops === 'function' && qtDrops(b) ? qtGt(ml) : ''; const own = typeof qtOwn === 'function' && qtOwn(b); if (key) { if (own || lgDraft.some(r => r.k === 'med' && mdIs(r, { key }))) mdNoMilk(); else lgDraft[mdCur.bottle] = { k: 'med', name: d.v, ts: b.ts, _t: b._t, _hq: b._hq }; return qtMed(d.v, ml, gt); } // (the medicine is there already: one dose, not two)
      if (own) { mdNoMilk(); return qtMed(N.length === 1 ? N[0].name : '', ml, gt); }
      lgDraft[mdCur.bottle] = { k: 'med', name: N.length === 1 ? N[0].name : '', ts: b.ts, _t: b._t, _hq: b._hq, _cs: b._cs }; lgCtx.edited = true; return mdOpen(mdCur.bottle); }
    EXTRA_ACTIONS.mdadd({ v: mdCur.ask.name });
  },
  // a medicine with no record: an empty dose to fill in, at the hour of the sentence when there is only one
  mdadd(d) { if (!lgCtx) return; const now = Date.now(); const ts = mdWhen(mdSaid(), now); /* 23:40 said at 00:10 was yesterday */ lgDraft.push({ k: 'med', name: d.v || '', ts, _t: 1, _hq: { why: 'nonum' } }); lgCtx.edited = true; mdOpen(lgDraft.length - 1); },
  // "Juntar registo": the sentence itself, as a piece to log: what it was is chosen, and the usual form opens
  mdover() { if (!lgCtx) return; const t = mdBase(), h = (lgCtx.over || []).map(x => /^(\d\d):(\d\d)$/.exec(x)).find(Boolean), d = new Date(); if (h) { d.setHours(+h[1], +h[2], 0, 0); if (d > Date.now() + 5 * 60e3) d.setDate(d.getDate() - 1); } lgDraft.push({ k: 'note', _unk: 1, text: t.slice(0, 200), ts: d.getTime(), ...(h ? { _t: 1 } : {}) }); lgCtx.edited = true; lgUnkPick(lgDraft.length - 1); },
  // the same, from an answer of the assistant
  mdask(d) { const t = String(askState.full || askState.q || ''); lgBegin(t, false); lgCtx.text = t.slice(0, 6000); lgDraft = []; lgW = null; EXTRA_ACTIONS.mdadd({ v: d.v }); }
});
// ---------- where the rest of the app meets it ----------
const MD_YN = /^(?:sim|s|yes|yeah|yep|si|oui|ok|okay|d'accord|claro|certo|confirmo|confirma|confirmar|confirm|je confirme|guarda|guardar|save|vale|nao|no|nope|non)[.!, ]*$/;
// what is said to correct the draft is part of the sentence
{ const vf0 = vfAnswer; vfAnswer = function (text) { const c = lgCtx; if (!c) return vf0(text); if (MD_YN.test(mdFlat(text).trim())) return false; /* "sim" alone is an answer, never a new name */ const n = (c.said2 = c.said2 || []).push(String(text || '')); const r = typeof qtList === 'function' ? qtList(text, vf0) : vf0(text); if (!r) c.said2.splice(n - 1, 1); if (!r && mdOnlyNum(text) && lgDraft.some(x => x.k === 'med' && !mdOk(x))) { const m = tr('Falta a dose. Escolhe-a no ecrã.'); toast(m); if (lgHands()) lgSay(m); return true; } return r; }; }
// "cinco", "foram 5": a number and nothing else. Of what, nobody said: it changes no name and no dose
function mdOnlyNum(text) { const T = mdRead(text).T.filter(w => /[a-z0-9]/.test(w)), NW = (NLU_NUM[mdL()] || NLU_NUM.pt).w; return T.length > 0 && T.length < 8 && T.some(w => /^\d/.test(w) || typeof NW[w] === 'number') && T.every(w => /^\d/.test(w) || typeof NW[w] === 'number' || /^(?:foram|foi|eram|era|sao|fueron|fue|son|it|was|were|c'|c'etait|etait|ce|sim|si|yes|oui|e|y|and|et|virgula|ponto|coma|punto|virgule|point|meio|medio|demi|half|a)$/.test(w)); }
// how a dose shows while it is not confirmed
const mdShow = r => ({ ...r, name: mdClean(r), ...(mdOk(r) || mdChosen(r) ? { dose: mdOk(r) ? r.dose : mdChosen(r) } : { dose: tr('dose por confirmar'), _mdq: 1 }) });
// a question with nothing told in it ("já dei brufen hoje?") is only a question
// told and asked in one breath, with no comma: "dei ben-u-ron há 2 horas posso dar brufen", "he had calpol an hour ago when can he have more"
const MD_TOLD = /\b(?:dei|demos|deu|deram|tomou|levou|pus|pos|dado|gave|given|had|took|taken|di|dio|dimos|tomo|tomado|puse|donne|pris|mis|prise)\b/;
const MD_QCUE = /\b(?:ja|quando|quanto|quantos|quantas|qual|que|se|did|do|does|when|how|what|which|have|has|if|was|ya|cuando|cuanto|cuantos|cuantas|cual|si|quand|combien|quel|quelle|deja|est-ce|a-t-|ai-je|as-tu|avons-nous)\b/;
const mdTold = t => {
  const f = mdFlat(t).trim(), m = MD_TOLD.exec(f); if (!m) return false; const pre = f.slice(0, m.index), b = f.slice(m.index + m[0].length), n = f.split(/\s+/).length;
  if (/\b(?:se|if|si|depois de|apos|after|despues de|apres)\b(?:\s+\S+){0,4}\s*$/.test(pre) && /\S/.test(pre.replace(/\b(?:se|if|si)\b.*$/, ''))) return true; // "posso dar brufen se dei ben-u-ron há 2 horas"
  const cue = MD_QCUE.exec(pre), early = cue && pre.slice(0, cue.index).trim().split(/\s+/).filter(Boolean).length < 2, ja = cue && /^(?:ja|ya|deja)$/.test(cue[0]);
  if (early && !ja) return false; if (ja) return n > 7;
  return !/\?\s*$/.test(f) || n > 6 || MD_AGO.test(b);
};
// "quantos ml de brufen posso dar?", "can I give 5 ml of Calpol?": a question about the dose of a medicine, not about the doses already given
const mdDoseAsk = t => {
  const f = mdFlat(t); if (MD_TOLD.test(f.replace(/\b(?:je|tu|on)(?: (?:lui|leur))? donnes?\b/g, ' ')) /* "je donne" is not "donné" */ || /\b(?:ultim[oa]s?|last|latest|derni\w+|hoje|hoy|today|aujourd|ontem|ayer|yesterday|hier|esta (?:semana|noite|noche)|this week|cette (?:semaine|nuit)|(?:est[ea]|este|this|ce) (?:mes|month|mois)|did (?:i|we|he|she|they|you) (?:give|have|take|get))\b/.test(f)) return false;
  // "próxima dose de brufen?" asks when, and the entries know it; "quantos ml na próxima dose" asks how much
  if (/\b(?:proxim[oa]|next|siguiente|prochaine?)\b/.test(f) && !mdRead(t).Q.length && !/\b(?:quantos?|quantidade|cuantos?|cantidad|combien|how much|how many|quantite|ml|mg)\b/.test(f)) return false;
  const N = mdNamed(t); return !!(N.list.length || N.gen) && (/\b(?:quant\w*|cuant\w*|combien|how (?:much|many)|dos(?:e|es|is|agem|age|ificacion)|posologi\w*)\b/.test(f) || mdRead(t).Q.length > 0);
};
const mdOnlyAsk = t => { if (mdTold(t)) return false; const R = mdRead(t); return (/\?\s*$/.test(t) || lgIsQuestion(t)) && !R.Q.length && !R.H.length && !/[,.;!?]\s*\S|\s(?:e|y|et|and|mas|pero|mais|but)\s/i.test(String(t).trim()); };
// The line on the confirmation and under an answer
// under the health advice nothing was read as a record: any piece with an hour, or a small number that is not a question, is asked
function mdCardPart(text) {
  if (typeof toxSaid === 'function' && toxSaid(text)) return [];
  const p = mdLoose(text).map(c => c.t)[0] || (!lgIsQuestion(text) && mdFew(text) ? String(text).slice(0, 90) : ''); return p ? [{ key: p, name: '', part: p }] : [];
}
function mdCard(text) { if (!me || VIEWER()) return ''; const N = mdNamed(text); if (mdOnlyAsk(text)) return N.list.length || N.gen ? mdLine('Esta pergunta não registou nenhuma toma.', 'mdask', N.list.length === 1 ? N.list[0].name : '') : ''; const M = N.list.length ? N.list : N.gen ? [{ key: '', name: '' }] : mdCardPart(text); if (!M.length) return lgIsQuestion(text) ? '' : mdLine('Não percebi nenhum medicamento nesta frase.', 'mdask'); return M.map(m => `<div class="card mdmiss"><p data-notr>${esc(mdMissText(m))}</p><button class="btn sm" data-a="mdask" data-v="${esc(m.name)}">Registar toma</button></div>`).join(''); }
// By construction: when something in the sentence is left unexplained, the sheet says that no medicine was understood in it (a line, not a question)
const mdLine = (s, a, v) => `<div class="mdnone"><p class="mute">${s}</p><button class="btn sm" data-a="${a}" data-v="${esc(v || '')}">Registar toma</button></div>`;
function mdNone(card) {
  if (!lgCtx || !me) return ''; const t = mdFlat(mdSaid()), l = mdL(), n = lgDraft.filter(r => r.k === 'med').length, M = card || n > 0, two = M && mdRead(mdSaid()).Q.filter(q => q.u !== 'x').length > n + (card ? 1 : 0), left = lgDraft.some(r => r._unk || r.k === 'note' || !M && r.k === 'sym') || !lgDraft.length;
  const W = M && !left ? [] : (t.replace(new RegExp(mdRx(MD_CARE, l).source, 'g'), ' ').replace(new RegExp(mdRx(MD_LIFE, l).source, 'g'), ' ').match(/[a-z]{4,}/g) || []).filter(w => !MD_LITTLE[l].has(w) && (left || !mdWords().has(w)));
  if (!W.length && !two) return '';
  return mdLine(M ? 'Não percebi outro medicamento nesta frase.' : 'Não percebi nenhum medicamento nesta frase.', 'mdadd');
}
const mdOverCard = a => a.length ? `<div class="card lgmany" role="status"><p data-notr><b>${esc(mdOverText(a))}</b></p><button class="btn sm" data-a="mdover">Juntar registo</button></div>` : '';
const mdSheetCard = () => { const m = mdMissCards(); return m + mdNone(!!m); };
const mdMissCards = () => mdMissing().map(m => `<div class="card mdmiss"><p data-notr>${esc(mdMissText(m))}</p><button class="btn sm" data-a="mdadd" data-v="${esc(m.name)}">Registar toma</button></div>`).join('');
// closing without saving: what is lost is said
function mdLost() {
  if (typeof qtKeep === 'function') qtKeep(qtDraft());
  if (mdCur) { mdCur = null; if (micCur) { micLast = null; micCur.stop('Confirmar'); } } // a sheet that closed confirms nothing
  if (!lgCtx || !document.body.classList.contains('open') || !$('#sheet') || !$('#sheet .mdf, #sheet .mdbig, #sheet .lgl, #sheet .lgwopts, #sheet #ms-ask[data-gate]')) return; const m = lgDraft.find(r => r.k === 'med') || mdMissing()[0]; if (!m) { if ($('#sheet #ms-ask[data-gate]')) toast(lgDraft.some(r => !r._unk && r.k !== 'growth') ? 'Nada foi guardado, nem os outros registos da frase.' : 'Nada foi guardado.'); return; }
  toast(tx('Nada foi guardado. A toma de {a} não ficou registada.', { a: mdWhat(m) })); return true;
}
