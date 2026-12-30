'use strict';
/* 111 · Second reader of a sentence, by clues. Nothing here knows whole sentences: it finds the pieces (what it was, which side, how
   much, how long, when), puts together the ones that belong to one moment, and lets the unit decide what it was (minutes with a breast or a
   side: breastfeeding; ml: a bottle, or milk expressed; degrees: temperature). The verb only settles a draw. The reader of ledger.js reads
   the same sentence; piPlan keeps the reading that explains every piece, and when both do and they differ the person chooses with one tap.
   Pieces nobody explained are shown, never dropped in silence. Medicines are only named here: doses go on being confirmed by rede.js. */
const PI_W = {
  pt: {
    bm: 'leit(?:e|inho) (?:da|do|de|desta|pela)(?: (?:minha|propria|sua))? (?:mae|mamae|mama|maminha|peito)|leit(?:e|inho) (?:materno|dela|meu|da mulher)|(?:o |do )?meu leite|leite de peito|leite que (?:tirei|tinha tirado)',
    fo: 'leit(?:e|inho) (?:em po|adaptado|artificial|da lata|de lata|de formula|da farmacia)|formula|formulas|leite nan|lata',
    bottle: 'biber[ao]o?n?|biberoes|biberaozinho|bibe|mamadeiras?|dedeira|madeira de leite|tetero', nurseV: 'mamou|mamar|mamava|mamando|mamado|mamadas?|mamadinha|amament\\w+|deu de mamar|dei de mamar|pegou bem|pegou mal|sugou',
    breast: 'mamas?|maminhas?|tetas?|tetinhas?|peitos?|peitinhos?|seios?|lado do coracao', drink: 'beb(?:eu|e|ido|ia)|emborcou|papou tudo|engoliu|tomou|toma', milk: 'leit(?:e|inho)',
    nappy: 'fraldas?|fraldinhas?|fraldas?da|cueiro', wet: 'xixis?|chichis?|mijad[ao]s?|mij(?:ou|ona)|urina|molhad[ao]s?|encharcad[ao]s?|ensopad[ao]s?|mijo|pipi', dirty: 'cocos?|cocoz\\w*|coco|cag(?:ou|ada|adela|ado|alhao)\\w*|caca|fezes|borr(?:ou|ada|ado)\\w*|obr(?:ou|ada)|bosta|poia|diarreia', dirtyV: 'suj(?:ou|ada|o|a)', dry: 'sec[ao]|sequinh[ao]', nappyV: 'mud(?:ei|ou|amos|ada)|troqu?(?:ei|ou|amos|ada)',
    sleep: 'dorm(?:iu|iram|ido|ir|indo|inhou|e|itou)|adormec(?:eu|ido|ida)|sest(?:a|as|inha)|sonec(?:a|as|inha)|soninho|cochil\\w+|ferrou no sono|pegou no sono|ferrad[oa] no sono|passou pelas brasas|apagou', woke: 'acord(?:ou|ada|ado|amos)|despert(?:ou|ada|ado)|esta acordad[oa]|abriu os olhos',
    temp: 'febre|febril|temperatura|termometro|graus|febrinha|quent(?:e|inh[oa]) (?:mede|medi|e deu|deu)', weight: 'pes(?:a|ou|o|ava|amos|ei-?[oa]?|inho)|quilos?|balanca|engordou', height: 'alt(?:ura|o|a)|mede|mediu|comprimento|estatura|compridinh[oa]|tamanho', head: 'cabec(?:a|inha)|perimetro(?: cefalico| da cabeca)?',
    pump: 'tir(?:ei|ou|amos|ada?)(?=.{0,60}(?: ml|leite|bomba|peito|lado))|extra(?:i|iu|cao|ir)|orden(?:hei|hou)|bomb(?:a|ei|eei|eou|inha)|extrator', stash: 'frigorifico|congelador|geladeira|freezer|reserva|gelo|arca', stashV: 'guard(?:ei|ou|amos|a)|congel(?:ei|ou|amos)|met(?:i|eu|emos)|pus|ponha|botei|ficou|coloquei',
    freeze: 'congel\\w+|freezer|gelo|arca', bath: 'banh(?:o|oca|inho|eir[ao])', tummy: '(?:de |para |pra )?barriga (?:para|pra) (?:baixo|baxo)|(?:de )?brucos|tummy time|barriguinha pra baixo', left: 'esquerd[oa]|esquerdinh[oa]|lado do coracao', right: 'direit[oa]|direitinh[oa]', both: '(?:d|n)?os (?:dois|2) (?:lados|peitos|seios)|num (?:lado|peito) e (?:\\d+ )?(?:minutos )?no outro|um peito para o outro|ao? meu? ?peito direito e esquerdo|dos dois lados|nos dois lados|(?:das|nas|as) duas(?: (?:mamas|maminhas|tetas))?|ambos os lados|os dois lados|ambas|nos dois peitos|dos dois peitos|cada (?:lado|mama|maminha|peito)|um lado',
    each: 'cada (?:lado|mama|maminha|peito|uma?)|em cada|num (?:lado|peito) e (?:\\d+ )?(?:minutos )?no outro|de um lado e (?:\\d+ )?(?:minutos )?(?:do|no) outro',
    solid: 'com(?:eu|ido|emos)|papou|provou|almoc(?:ou|o)|jant(?:ou|ar)|lanch(?:ou|e)|merend(?:ou|a)', food: 'sop(?:a|inha)|papas?|papinha|banana|maca|pera|cenoura|abobora|batata(?: doce)?|iogurte|pure|arroz|aveia|courgette|abacate|manga|pessego|frango|peixe|carne|ovo|gema|bolacha|pao|melancia|melao|ameixa|mamao|brocolos|legumes|fruta|cereais|massa|feijao|lentilhas|queijo|creme de \\w+|cozid[oa]',
    corr: 'nao minto|minto|nao espera|espera|ai nao|nao nao|quer dizer|alias|ou melhor|digo|enganei-me|enganei me|me enganei|desculpa|afinal|isso nao|que digo eu|qual que|quais|nao foi|nao foram|corrijo|pronto|perai|pera ai|errei|melhor dizendo|ai|ah|nao', add: 'e depois mais|depois mais|mais|e mais|a seguir mais', refuse: 'nao quis|nao pegou|nao quer|recusou|virou a cara|nao mamou',
    split: 'e depois|depois|a seguir|em seguida|logo a seguir|entretanto|mas depois|e entao|e|mas|tambem', other: 'irma[ao]?|irmazinh\\w|primos?|primas?|mais velh[oa]|gemeos?', lead: 'com|uma?|o|a|os|as|de|do|da|fez|foi|esta|estava|tem|tinha|no|na|dei|deu|dei-lhe|deu-lhe|lhe|mais|ja|teve|levou|agora|bebeu|tomou|mamou|pus|pus-lhe|medi|medi-lhe|mudei|mudei-lhe|troquei|acabei|acabou|demos|demos-lhe|botei|tirei|ao|era|foram|so|ha|quase|umas|uns|cerca|perto|esteve|ficou|depois|leva|marcou|marca|um|que|ainda',
    fut: 'vou|vai|vamos|ia|iam|vais|tenho que|tenho de|temos de', neg: 'nao (?:dei|demos|deu|tomou|bebeu|mamou|dormiu|fez|comeu)|sem|esqueci|esquecemos|quase' },
  en: {
    bm: "(?:his |her |my |mum s |mums |mom s |some |of )?(?:breast ?milk|expressed milk|boob milk|my milk|mum s milk|mom s milk|mother s milk)|milk from (?:my|mum|mom|mummy|her mum|his mum)", fo: 'formula|sma|aptamil|cow and gate|similac|enfamil',
    bottle: 'bottles?|bott|bot bot|sippy cup', nurseV: 'nurs(?:ed|ing|e)|breast ?fe(?:d|ed|eding)|latched|(?:dream |lying down |cluster |quick |big |monster |good )?feed(?:s|ing)?|fed|snack', breast: 'breasts?|boobs?|boobies|booby|boob side|chest', drink: 'drank|drunk|drink|took|had|downed|guzzled|necked|chugged|finished', milk: 'milk',
    nappy: 'nappy|nappies|diapers?|pull ?up', wet: 'wee|wees|weed|pee|peed|pees|wet|soaked|soaking|piddle|pish|tinkle', dirty: 'poo|poos|pooed|poop|pooped|poops|poopy|pooey|dirty|soiled|turd|blowout|poonami|number two|stool|crap', dirtyV: 'messy', dry: 'dry', nappyV: 'changed|change',
    sleep: 'slept|sleep(?:ing|s)?|asleep|nap(?:s|ped|ping|pies)?|nodded off|dozed(?: off)?|snoozed?|kip|went down|conked out|drifted off|passed out asleep|dropped off', woke: 'woke(?: up)?|wake up|awake|woken(?: up)?|got up|is up',
    temp: 'temperature|temp|fever|thermometer|degrees|celsius|running hot', weight: 'weigh(?:s|ed|t|ing|ed in)?|kilos?|on the scales?|pounds', height: 'tall|height|length|measures?|measured|long', head: 'head(?: circumference| size)?', pump: 'pump(?:ed|ing)?|express(?:ed|ing)?', stash: 'fridge|freezer|stash|deep freeze', stashV: 'put|popped|stored|stashed|froze|saved|gone|bag', freeze: 'freezer|froze|frozen|deep freeze', bath: 'bath(?:ed|s|time)?|tub', tummy: 'tummy ?time|on (?:his|her|the) (?:tummy|belly|front)',
    left: '(?<!(?<![a-z])(?:has|have|had|she|he|we|they|i|just) )left(?! (?:over|\\d+ ?(?:ml|mls|mil)|some|behind|in|a bit|it|him|her|the)(?![a-z]))', right: '(?<!(?<![a-z])(?:all|just|thats|that s|you re|is that|yeah|about|quite) )right(?! (?:now|so|then|away|through|after|before|ok|okay|well|as|up|down|he|she|we|i|the|it|that|before)(?![a-z]))', both: 'both(?: sides| boobs| breasts)?|(?:the )?(?:two|2) (?:sides|boobs|breasts)|each side|either side|one side', each: 'each(?: side| boob| breast)?|(?:on )?either side|one side and (?:\\d+ )?(?:minutes )?(?:on )?the other',
    solid: 'ate|eaten|eat|tried|breakfast|lunch|dinner|tea was|had for tea|scoffed|wolfed', food: 'soup|porridge|banana|apple|pear|carrots?|pumpkin|squash|sweet potato(?:es)?|potato|yogh?urt|puree|rice|oats?|avocado|mango|peach|chicken|fish|meat|eggs?|toast|bread|biscuits?|broccoli|peas|cheese|baby rice|cereal|pasta|fruit|veg(?:gies|etables)?|mash',
    corr: "no wait|wait|sorry|i mean|actually|make that|scratch that|or rather|oops|no no|hang on|no it was|no it s|i tell a lie|no", add: 'then another|and then another|plus another|another|then|plus|and then|more', refuse: "wouldn t|didn t want|refused|not interested",
    split: 'and then|then|and|but|also|after that|afterwards|before that|with', other: 'toddler|brother|sister|big one|older one|cousin|twin', lead: 'with|a|an|the|had|has|did|done|was|is|got|gave|her|him|some|his|just|of|on|in|been|he|she|bub|baby|for|about|around|another|we|i|it|out|given|this|that|at|from|big|massive|little|only|also|took|drank|changed',
    fut: "will|going to|gonna|about to|need to|have to", neg: "didn t|hasn t|haven t|did not|not|never|forgot|without|almost" },
  es: {
    bm: 'leche (?:materna|de (?:la )?(?:madre|mama|teta)|de(?:l)? (?:pecho|mi)|mia|de su madre)|mi leche', fo: 'leche (?:de formula|artificial|en polvo|de bote|de farmacia)|formula|polvo',
    bottle: 'biberon(?:es)?|bibes?|bibi|tetero|mamadera', nurseV: 'mam(?:ado|o|ando|ar)|tet(?:ado|ada|ando|o)|tomas?|amamant\\w+|dado de mamar|dado el pecho|enganch(?:ado|ada|o)', breast: 'pechos?|tetas?|tetitas?|senos?|pechito', drink: 'beb(?:io|ido|e)|tom(?:o|ado|ando)|trago', milk: 'leche|lechita',
    nappy: 'panal(?:es|ito|in)?|dodotis', wet: 'pip[ií]s?|pis|mead[oa]s?|meo|mojad[oa]s?|orina|empapad[oa]|chichi', dirty: 'cac(?:a|as|ota|ita|ona)|popo|deposicion(?:es)?|heces|cagad[oa]|cago', dirtyV: 'suci[oa]|manchad[oa]', dry: 'sec[oa]', nappyV: 'cambi(?:ado|e|o|amos|arle|ada)',
    sleep: 'dorm(?:ido|ida|io|ia|ir|idit[oa]|imos)|durm(?:io|iendo|ieron)|siest(?:a|as|ecita|ita)|duerme|sueno de|frit[oa]|cabezadita|sobad[oa]|roque', woke: 'despert(?:ado|ada|o|e)|despiert[oa]|abierto los ojos', temp: 'fiebre|temperatura|termometro|grados|decimas|febricula', weight: 'pes(?:a|o|ado|aba|amos)|kilos?|bascula', height: 'mide|medido|altura|talla|largo|longitud', head: 'cabe(?:za|cita)|perimetro(?: cefalico| craneal)?',
    pump: 'sac(?:ado|ada|ue|o|aleches)(?=.{0,60}(?: ml|leche|pecho|sacaleches|teta|lado))|extra(?:ido|je|ccion)|sacaleches|ordenad[oa]', stash: 'nevera|congelador|frigorifico|frigo|reserva', stashV: 'guard(?:ado|e|o|ada)|met(?:ido|i|e)|puesto|congelad[oa]|pon|dejado', freeze: 'congel\\w+', bath: 'ban(?:o|ito|ado|ada|era)', tummy: '(?:boca abajo|bocabajo|tummy time|tripita abajo|barriga abajo)',
    left: 'izquierd[oa]|izquierdit[oa]|izq', right: 'derech[oa]|derechit[oa]', both: '(?:los|de los|en los|por los) (?:dos|2) (?:lados|pechos)|(?:las|de las|en las) (?:dos|2)(?: tetas)?|ambos(?: pechos| lados)?|cada (?:lado|pecho|teta|uno|una)|un lado', each: 'cada (?:lado|pecho|teta|uno|una)|(?:de|en) un lado y (?:\\d+ )?(?:minutos )?(?:del|en el) otro',
    solid: 'com(?:ido|io|e)|probado|almorzado|cenado|merendado|merienda|zampado', food: 'pures?|papillas?|platano|manzana|pera|zanahoria|calabaza|calabacin|patata|yogur|arroz|avena|cereales|aguacate|mango|melocoton|pollo|pescado|carne|huevo|galletas?|pan|sopa|fruta|verduras?|potito|boniato|lentejas|queso|crema de \\w+|sandia|melon',
    corr: 'no espera|espera|ay no|no no|que digo|quiero decir|mejor dicho|perdon|digo|me he equivocado|me equivoque|uy|miento|no', add: 'y luego otros|luego otros|y otros|otros|mas|y luego|y despues', refuse: 'no ha querido|no queria|no quiere|rechazado',
    split: 'y luego|luego|y despues|despues|y|pero|tambien|a continuacion|con', other: 'hermano|hermana|hermanito|la mayor|el mayor|primo|prima|gemel[oa]', lead: 'con|un|una|el|la|los|las|de|del|ha|he|hecho|le|se|dado|esta|estaba|tiene|tenia|en|ya|hemos|al|ha hecho|mas|al|por|solo|unos|unas|como|su|me|acaba|acabo|tomado|cambiado|puesto|le he|que',
    fut: 'voy a|va a|vamos a|iba a|tengo que', neg: 'no (?:le he|ha|he|hemos)|sin|olvidado|casi' },
  fr: {
    bm: 'lait (?:maternel|de (?:la )?(?:mere|maman)|du sein|de sa mere)|mon lait', fo: 'lait (?:en poudre|infantile|artificiel|maternise|1er age)|formule|poudre|preparation',
    bottle: 'biberons?|bibs?|bibi', nurseV: 'tet(?:ee|ees|e|er|ait|ouille)|allait\\w+|pris le sein|donne le sein|mis au sein|mise au sein', breast: 'seins?|nichon|poitrine|nenes?', drink: '(?:a |a tout )?bu|boit|pris|siffle|avale|descendu', milk: 'lait',
    nappy: 'couches?', wet: 'pipis?|mouille(?:e|s|es)?|urine|trempee?|pisse', dirty: 'cacas?|selles?|popo|kaka|crotte|caca', dirtyV: 'sale|souille', dry: 'seches?|sec', nappyV: 'change(?:e|r)?',
    sleep: 'dorm(?:i|ait|ir)|dort|endormi(?:e)?|siestes?|micro sieste|dodo|roupillon|somme|s endort', woke: 'reveill?(?:e|ee|er|es)|reveil', temp: 'fievre|temperature|thermometre|degres|chaud', weight: 'pes(?:e|ee|ait|er)|poids|kilos?|balance', height: 'mesur\\w+|taille|grandi|longueur|toise', head: 'tete|perimetre(?: cranien)?|tour de tete', pump: 'tire(?: mon lait| du lait| mon| \\d+| le lait|)(?=.{0,60}(?: ml|lait|sein|tire))|tire lait|exprime|pompe', stash: 'frigo|frigidaire|refrigerateur|congelateur|congelo|freezer|reserve', stashV: 'mis|mets|range|stocke|congele|garde', freeze: 'congel\\w+|freezer', bath: 'bain|baigne(?:e)?|toilette', tummy: '(?:sur|a plat) (?:le )?ventre|tummy time|temps sur le ventre',
    left: 'gauche', right: 'droite?', both: 'les (?:deux|2)(?: seins| cotes)?|des (?:deux|2)(?: cotes| seins)?|chaque (?:cote|sein)|d un cote|un cote', each: 'chaque (?:cote|sein)|chacun|de chaque|d un cote (?:et )?(?:\\d+ )?(?:minutes )?de l autre',
    solid: 'mange(?:e)?|goute|dejeune|dine|avale sa', food: 'purees?|compotes?|bouillie|banane|pomme(?:s)?(?: de terre)?|poire|carottes?|potiron|courgettes?|patate(?: douce)?|yaourt|riz|avoine|cereales|avocat|mangue|peche|poulet|poisson|viande|oeuf|biscuits?|pain|soupe|legumes|fruits?|petit suisse|petits pois|fromage',
    corr: 'non attends|attends|non pardon|pardon|non non|je veux dire|enfin|plutot|euh non|je me trompe|oups|ou plutot|je dis n importe quoi|non', add: 'puis encore|et encore|encore|plus|puis|et puis', refuse: 'pas voulu|refuse|veut pas',
    split: 'et puis|puis|ensuite|apres|et|mais|aussi|avec', other: 'frere|soeur|la grande|le grand|cousine?|jumeau|jumelle', lead: 'avec|un|une|le|la|les|l|de|du|des|a|il|elle|on|ai|j|lui|a fait|fait|donne|est|etait|au|pris|vient|sa|son|qui|deja|c|en|s|juste|encore|bu|change|mis|y|ete',
    fut: 'vais|va|allons|faut que|faut', neg: 'pas (?:donne|fait|bu|mange|dormi)|sans|oublie|presque' }
};
const PI_COL = { pt: { yellow: 'amarel\\w+|mostarda', green: 'verde\\w*|esverdead\\w+', brown: 'castanh\\w+|marrom\\w*|acastanhad\\w+', black: 'pret(?:[ao]s?|inh[ao]s?)|negr[ao]s?', red: 'vermelh\\w+', white: 'branc\\w+|esbranquicad\\w+' }, en: { yellow: 'yellow\\w*|mustard\\w*', green: 'green\\w*', brown: 'brown\\w*', black: 'black', red: 'red', white: 'white|chalky' }, es: { yellow: 'amarill\\w+|mostaza', green: 'verd(?:e|es|os[oa])', brown: 'marron\\w*', black: 'negr[ao]s?', red: 'roj[ao]s?', white: 'blanc\\w+' }, fr: { yellow: 'jaunes?|moutarde|jaunatre', green: 'verte?s?|verdatre', brown: 'marrons?|brune?s?', black: 'noire?s?', red: 'rouges?', white: 'blanc(?:he)?s?' } };
const PI_CONS = { pt: { runny: 'liquid\\w+|agua|aguad\\w+|diarreia|muito mole|aguadilha', soft: 'mol(?:e|inh[oa]|es|engo)|past(?:oso|osa)|cremos\\w+', seedy: 'gra(?:inhas?|inhos?|ozinhos?|os)|sementes?|sementinhas|granulad\\w+', formed: 'moldad\\w+|formad\\w+|consistente', hard: 'dur(?:o|a|os|as|inh[oa]s?)|bolinhas|caganitas|rij[oa]|ressequid\\w+', mucousy: 'ranho\\w*|muco\\w*|catarro|ranhos[ao]' }, en: { runny: 'runny|watery|liquid|explosive', soft: 'soft|mushy|pasty|creamy|squishy', seedy: 'seed(?:y|s)|grainy|bitty', formed: 'formed|solid', hard: 'hard|pellets?|firm|rock', mucousy: 'mucus\\w*|mucous\\w*|slimy|snotty|stringy' }, es: { runny: 'liquid\\w+|aguad\\w+|diarrea|muy suelta|suelt[oa]', soft: 'bland\\w+|pastos\\w+|cremos\\w+', seedy: 'grumit?os?|semill\\w+|grano?s?|granit?os|pepitas', formed: 'formad\\w+', hard: 'dur\\w+|bolit?as', mucousy: 'moc\\w+' }, fr: { runny: 'liquides?|diarrhee|tres molle', soft: 'moll?e?s?|pateu(?:x|se)s?|cremeu(?:x|se)', seedy: 'grain(?:s|e|es|euses?)?|granuleu\\w+|grumeaux|graines', formed: 'moulee?s?|forme\\w*', hard: 'dure?s?|billes|crottes de', mucousy: 'glair\\w+|mucus|glaireu\\w+' } };
// how a unit is said; the numbers were put in figures by vozfix.js
const PI_U = { ml: 'ml|mls|mil|mils|mililitros?|mili|milliliters?|millilitres?|cc|emeles', min: 'min|mins|minutos?|minutinhos?|minutitos?|minutes?|minutinho', h: 'h|horas?|horinhas?|horitas?|hours?|hrs?|heures?', deg: 'graus|grados|degrees|degres|celsius|º|°c?|c', kg: 'kg|kgs|quilos?|kilos?|kilogram\\w*', g: 'g|gr|grs|gramas?|gramos|grams|grammes', cm: 'cm|cms|centimetr\\w+|centimet\\w+', dose: 'gotas?|gotinhas?|drops?|gouttes?|mg|mcg|ui|iu|miligram\\w+|milligram\\w+|colher\\w*|cuchar\\w*|cuillere\\w*|teaspoons?|sachets?|saquetas?|comprimid\\w+|supositori\\w+|unidades', count: 'frasquinhos?|frascos?|saquinhos?|sacos?|frasquitos?|bolsas?|bolsitas?|bags?|pots?|sachets? de lait|fraldas?|nappies|nappy|diapers?|panal(?:es)?|couches?|vezes|times|veces|fois|dias|days|jours|semanas|weeks|semaines|meses|months|mois|anos|years|dentes' };
const PI_C = {};
const piLc = () => lgLc(lgL());
function piRx(lc) { if (PI_C[lc]) return PI_C[lc]; const o = {}, w = s => new RegExp('(?<![a-z0-9])(?:' + s + ')(?![a-z0-9])', 'g'); for (const k in PI_W[lc]) o[k] = w(PI_W[lc][k]); o.col = {}; o.cons = {}; for (const k in PI_COL[lc]) o.col[k] = w(PI_COL[lc][k]); for (const k in PI_CONS[lc]) o.cons[k] = w(PI_CONS[lc][k]);
  o.qty = new RegExp('(?<![a-z0-9])(\\d+(?:p\\d+)?|mei[oa]|medio|media|half a|demi)(?: ?(?:(' + Object.values(PI_U).join('|') + ')(?![a-z0-9])))?', 'g'); return PI_C[lc] = o; }
const PI_UK = Object.entries(PI_U).map(([k, s]) => [k, new RegExp('^(?:' + s + ')$')]), piUnit = u => !u ? null : (PI_UK.find(([, re]) => re.test(u)) || [])[0];
const piNum = x => /^(?:me|ha|de)/.test(x) ? .5 : +String(x).replace('p', '.');
const piHas = (re, s) => { re.lastIndex = 0; const x = re.test(s); re.lastIndex = 0; return x; };
// what the clue says it was; `soft` clues join whatever is there and only open an event when nothing else does
const PI_K = { bm: 'milk', fo: 'milk', bottle: 'bottle', nurseV: 'nurse', breast: 'breast', drink: 'drink', milk: 'milkw', nappy: 'nappy', wet: 'nappy', dirty: 'nappy', dirtyV: 'nappyS', nappyV: 'nappyS', sleep: 'sleep', woke: 'woke', temp: 'temp', weight: 'weight', height: 'height', head: 'head', pump: 'pump', stash: 'stash', bath: 'bath', tummy: 'tummy', food: 'food', solid: 'eat' };
const PI_ORDER = ['tummy', 'bm', 'fo', 'pump', 'stash', 'bottle', 'nurseV', 'breast', 'nappy', 'wet', 'dirty', 'head', 'woke', 'sleep', 'temp', 'weight', 'height', 'bath', 'food', 'solid', 'milk', 'drink', 'nappyV', 'dirtyV'];
const PI_FAM = { milk: 'feed', bottle: 'feed', nurse: 'feed', breast: 'feed', drink: 'feed', milkw: 'feed', food: 'solid', eat: 'solid' };
function piMarks(s, R) {
  let b = s; const out = []; for (const w of PI_ORDER) { const re = R[w]; re.lastIndex = 0; for (const m of [...b.matchAll(re)]) { if (!m[0].trim()) continue; out.push({ i: m.index, j: m.index + m[0].length, w, k: PI_K[w], t: m[0] }); b = b.slice(0, m.index) + '_'.repeat(m[0].length) + b.slice(m.index + m[0].length); } }
  return out.sort((a, c) => a.i - c.i);
}
const PI_GEN = { pt: 'antibioticos?|xaropes?|remedios?|medicamentos?|vitaminas?(?: d3?)?|gotas|gotinhas|supositorios?|probioticos?|ferro|soro', en: 'antibiotics?|syrup|medicine|meds|vitamins?(?: d3?)?|drops|suppositor(?:y|ies)|probiotics?|iron|gripe water|saline', es: 'antibioticos?|jarabes?|medicinas?|medicamentos?|vitaminas?(?: d3?)?|gotas|gotitas|supositorios?|probioticos?|hierro|suero', fr: 'antibiotiques?|sirops?|medicaments?|vitamines?(?: d3?)?|gouttes|suppositoires?|probiotiques?|fer|serum(?: phy\\w*)?' };
const PI_AGE = /^(?: ?(?:e meio|y medio|et demi))? ?(?:de vida|de idade|old|de edad)/;
// the amounts of a stretch, each with its unit; times were taken out before
function piQty(n, R) {
  const out = []; for (const m of n.matchAll(R.qty)) { const u = piUnit(m[2]), v = piNum(m[1]); if (/^[a-z]/.test(m[1]) && !m[2]) continue; if (u === 'count') continue; out.push({ v, u, i: m.index, j: m.index + m[0].length, t: m[0] }); }
  // "1 hora e 20", "hora e 40", "2 h 30 min"
  for (let k = 0; k < out.length; k++) { const a = out[k], b = out[k + 1]; if (a.u === 'h') { a.v *= 60; a.u = 'min'; a.h = 1; if (b && (b.u === 'min' || !b.u && b.v < 60) && /^ ?(?:e|and|y|et)? ?$/.test(n.slice(a.j, b.i))) { a.v += b.v; a.j = b.j; out.splice(k + 1, 1); } } }
  const hq = /(?<![a-z0-9]) ?(?:hora|heure|hour) (?:e|y|et|and) (\d+)(?: min\w*)?(?![a-z0-9])/.exec(n); if (hq && !out.some(q => q.h)) { for (let k = out.length - 1; k >= 0; k--) if (out[k].i >= hq.index && out[k].j <= hq.index + hq[0].length) out.splice(k, 1); out.push({ v: 60 + +hq[1], u: 'min', i: hq.index, j: hq.index + hq[0].length, h: 1 }); out.sort((a, b) => a.i - b.i); }
  return out;
}
// several amounts of one thing: the one put right wins, the ones added are added, and what cannot be settled is a doubt
function piOne(Q, n, R) {
  if (!Q.length) return null; let v = Q[0].v, alt = null, last = Q[0]; const seen = [v];
  for (const q of Q.slice(1)) { const mid = n.slice(last.j, q.i), same = seen.includes(q.v); last = q;
    if (same) { v = q.v; seen.push(q.v); alt = null; continue; }
    if (piHas(R.corr, mid)) v = q.v; else if (piHas(R.add, mid)) v += q.v; else { alt = v; v = q.v; } seen.push(q.v); }
  return { v, alt };
}
const piTxt = (n, a, b) => n.slice(Math.max(0, a), b);
// the events of the sentence: [{ fam, w: the clues, a, b }] over the flattened text
// what is said around a clue and makes it something else: "sem adormecer", "depois de comer", "sem a fralda", "levé la tête"
const PI_NOT = { pt: { b: '(?:sem|nao|desde que|antes d[aeo]s?|depois d[aeo]s?|apos|para|quase a|a tentar|quer) (?:o |a |ele |ela )?', only: /^(?:sleep|woke|food|solid|nurseV)$/ }, en: { b: '(?:without|not|since (?:he|she)|before|after|instead of|trying to|wants to) (?:his |her |the |a )?', only: /^(?:sleep|woke|food|solid|nurseV)$/ }, es: { b: '(?:sin|no|desde que|antes de|despues de|para|quiere) (?:el |la |su )?', only: /^(?:sleep|woke|food|solid|nurseV)$/ }, fr: { b: '(?:sans|pas|depuis qu il|depuis qu elle|avant|apres|pour|veut) (?:le |la |son |sa |l |de )?', only: /^(?:sleep|woke|food|solid|nurseV)$/ } };
function piEvents(s, R, lc, meds, raw) {
  let M = piMarks(s, R); const Nt = PI_NOT[lc] || PI_NOT.pt, bef = new RegExp('(?<![a-z])' + Nt.b + '$'); if (M.length > 1) M = M.filter(m => !(Nt.only.test(m.w) && bef.test(s.slice(0, m.i)) && M.some(x => x !== m && PI_K[x.w] !== m.k && !/^(?:drink|milkw)$/.test(x.k)))); // ("bolsou depois de comer")
  if (lc === 'fr') M = M.filter(m => !(m.w === 'nurseV' && /^tete$/.test(m.t) && /(?<![a-z])(?:la|sa) $/.test(s.slice(0, m.i))));
  if (M.some(m => m.w === 'tummy')) M = M.filter(m => m.w !== 'woke'); // awake on the tummy is how it was, not that it woke up
  if (M.some(m => /^(?:weight|temp|height|head)$/.test(m.k)) && !M.some(m => /^(?:wet|dirty|nappyV)$/.test(m.w))) M = M.filter(m => m.w !== 'nappy'); // weighed with or without the nappy
  if (raw && M.some(m => /^(?:stash|pump)$/.test(m.w))) M = M.filter(m => m.w !== 'bottle' || piHas(R.bottle, raw)); // (a bottle that vozfix.js supposed, and not one that was said)
  const near = (m, re, d = 45) => re.test(piTxt(s, m.i - d, m.j + d)), num = (lo, hi) => new RegExp('(?<![a-z0-9])(?:' + '\\d+(?:p\\d+)?' + ')(?![a-z0-9])'), inR = (m, lo, hi, d = 45) => [...piTxt(s, m.i - d, m.j + d).matchAll(/(?<![a-z0-9p])(\d+(?:p\d+)?)(?![0-9])/g)].some(x => { const v = piNum(x[1]); return v >= lo && v <= hi; });
  for (const x of meds) M = M.filter(m => !(m.i < x.j && m.j > x.i)).concat(x); M.sort((a, b) => a.i - b.i);
  const kg = new RegExp('\\d ?(?:' + PI_U.kg + '|' + PI_U.g + ')(?![a-z0-9])'), cm = new RegExp('\\d ?(?:' + PI_U.cm + ')(?![a-z0-9])'), has = k => M.some(m => m.k === k), feedy = /ml|\d/;
  M = M.filter(m => m.k === 'weight' ? near(m, kg) || /^\d/.test(m.t) || inR(m, 2, 15, 25) && !/quil|kilo/.test(m.t) : m.k === 'height' ? near(m, cm, 30) || inR(m, 42, 110, 22) && !has('sleep') : m.k === 'head' ? inR(m, 30, 55, 60) : m.k === 'temp' ? inR(m, 34, 43, 60) || /^(?:febre|fever|fiebre|fievre)$/.test(m.t) : m.k === 'stash' ? new RegExp('\\d ?(?:' + PI_U.ml + ')(?![a-z0-9])').test(s) || M.some(x => /^milk/.test(x.k)) : true);
  if (has('temp')) M = M.filter(m => m.k !== 'temp' || !/fever|febre|fiebre|fievre/.test(m.t) || inR(m, 34, 43, 60) || !M.some(x => x !== m && x.k === 'temp'));
  if (M.some(m => m.k === 'food') && !M.some(m => m.k === 'eat')) M = M.filter(m => m.k !== 'food' || m.i < 28);
  const E = []; let cur = null; const Q = piQty(s, R);
  const inn = (a, b, u) => Q.some(q => q.i >= a && q.j <= b && (u ? q.u === u : true)), side = (a, b) => piHas(R.left, piTxt(s, a, b)) || piHas(R.right, piTxt(s, a, b));
  const next = k => { const n = M.slice(k + 1).find(x => PI_FAM[x.k] || !/S$/.test(x.k)); return n ? n.i : s.length; };
  M.forEach((m, k) => {
    const fam = PI_FAM[m.k] || (m.k === 'nappyS' ? 'nappy' : m.k);
    if (m.k === 'nappyS' && !(cur && cur.fam === 'nappy')) { const n = M[k + 1]; if (!n || n.k !== 'nappy' || n.i - m.j > 20) return; }
    const start = m.i; let join = false;
    if (cur) { const a = cur.a, S = new Set(cur.w.map(x => x.k)), gap = piTxt(s, cur.w[cur.w.length - 1].j, start), lastJ = cur.w[cur.w.length - 1].j, corr = piHas(R.corr, gap), spl = piHas(R.split, gap);
      if (cur.fam === fam) {
        join = true;
        if (fam === 'feed') { const lastMl = Q.filter(q => q.i >= a && q.j <= start && q.u === 'ml').pop(), own = lastMl && start - lastMl.j < 14 && /bottle/.test(m.k + (m.w === 'fo' ? 'bottle' : '')) && spl, ml = inn(a, own ? lastMl.i : start, 'ml'), min = inn(a, start, 'min'), sd = side(a, start), ev = S.has('breast') || sd || min;
          if (/^(?:bottle)$/.test(m.k) || m.w === 'fo') join = !(ev && !ml && !S.has('bottle')) && !(S.has('bottle') && ml && spl && !corr && inn(m.i, next(k), 'ml'));
          else if (m.k === 'breast') join = !(S.has('bottle') || ml && !cur.w.some(x => x.w === 'bm')) || corr; 
          else if (m.k === 'nurse') join = !((S.has('bottle') || ml) && (ml || spl) && (inn(m.j, next(k), 'min') || side(m.j, next(k)) || inn(lastJ, start, 'min'))) ;
          else if (/drink|milkw/.test(m.k)) join = !(spl && !corr && (min && !ml && inn(m.j, next(k), 'ml') || ml && inn(m.j, next(k), 'ml')));
        } else if (fam === 'nappy') { if (m.w === 'nappy' && S.has('nappy') && cur.w.some(x => x.w === 'nappy') && spl && !corr && gap.length > 12 && /\d/.test(gap + piTxt(s, m.j, next(k)))) join = false; }
        else if (fam === 'sleep') { if (spl && !corr && inn(a, start, 'min') && inn(m.j, next(k), 'min')) join = false; }
        else if (fam === 'med') join = !!m.g || cur.w.some(x => x.k === 'med' && x.name === m.name) || !m.name;
        else if (fam === 'solid') join = true;
      } else if (fam === 'med' && cur.fam === 'feed' && [...S].every(x => x === 'drink' || x === 'milkw') && !inn(a, start, 'ml')) { cur.fam = 'med'; join = true; }
      else if (cur.fam === 'med' && m.k === 'drink' && !inn(m.j, next(k), 'ml')) join = true;
      else if (fam === 'solid' && cur.fam === 'feed' && [...S].every(x => x === 'drink')) { cur.fam = 'solid'; join = true; }
      else if (cur.fam === 'pump' && /^(?:milk|milkw|breast|bottle|nurse)$/.test(m.k) && !(spl && /bottle|nurse/.test(m.k) && inn(m.j, next(k)))) join = true;
      else if (fam === 'pump' && cur.fam === 'feed' && [...S].every(x => /milk/.test(x))) { cur.fam = 'pump'; join = true; }
      else if (cur.fam === 'stash' && /^milk/.test(m.k)) join = true;
      else if (fam === 'stash' && cur.fam === 'feed' && [...S].every(x => /milk/.test(x))) { cur.fam = 'stash'; join = true; }
      else if (fam === 'stash' && cur.fam === 'pump') { cur.st = m; join = true; }
      else if (cur.fam === 'solid' && m.k === 'milkw') join = true;
      else if (cur.fam === 'feed' && m.k === 'eat' && !M.some(x => x.k === 'food')) join = true;
      else if (cur.fam === 'temp' && fam === 'height' && !cm.test(s)) join = true;
      else if (fam === 'nappy' && m.k === 'nappyS') join = false; }
    if (join) { cur.w.push(m); return; }
    // where the new one begins: at the last joining word, or right at its own words and the little ones before them
    let a = 0; if (cur) { const from = cur.w[cur.w.length - 1].j; let g = s.slice(from, start); const om = Q.filter(q => q.i >= from && q.j <= start && q.u === 'ml').pop(); if (om && start - om.j < 14 && /^(?:bottle|milk)$/.test(m.k)) g = s.slice(from, om.i); // "mais 40 ml de biberão": the joining word before the amount R.split.lastIndex = 0; const sp = [...g.matchAll(R.split)].filter(x => !/\d ?$/.test(g.slice(0, x.index)) || !/^ ?\d/.test(g.slice(x.index + x[0].length))), bar = g.lastIndexOf('|');
      if (bar >= 0) a = from + bar + 1; else if (sp.length) a = from + sp[sp.length - 1].index; else { let b = start; const P = g.trimEnd().split(' '); let taken = 0; while (P.length) { const w = P[P.length - 1]; R.lead.lastIndex = 0; const ok = w && new RegExp('^(?:' + PI_W[lc].lead + ')$').test(w), q = /^\d/.test(w) && !taken && P.length > 1 && !inn(from, from + g.lastIndexOf(w) - 1); if (!ok && !q) break; if (q) taken = 1; P.pop(); } a = from + P.join(' ').length; if (P.length === 0) a = from; }
      cur.b = a; }
    cur = { fam, w: [m], a, b: s.length }; E.push(cur);
  });
  return E;
}
// The sentence is a whole record of its own: everything it says has its place and nothing is missing. It is not about one already in the diary
function piWhole(text) { let P = null; try { P = piRead(text, Date.now(), {}); } catch (e) { } return !!(P && P.recs && P.recs.length && !P.left.length && P.recs.every(r => !r._pd2 && (r.k === 'feed' ? r.m === 'solid' || r.m === 'bottle' && r.ml || r.m === 'breast' && (r.end > r.ts || r.s0) : r.k === 'nappy' ? r.w || r.d : true))); }
function piMeds(s, text, lc) { // the names of medicines, where they are in the flattened text
  const out = []; if (typeof mdNamed === 'function') try { for (const m of mdNamed(text).list) if (!m.odd) { const f = lgNorm(m.name).replace(/-/g, ' ').trim(), i = s.indexOf(' ' + f); const i2 = i >= 0 ? i + 1 : s.indexOf(' ' + f.split(' ')[0]) + 1; if (i2 > 0) out.push({ i: i2, j: i2 + (i >= 0 ? f.length : f.split(' ')[0].length), w: 'med', k: 'med', t: f, name: m.name }); } } catch (e) { }
  s = s.replace(/passar a ferro|remedio santo|(?:ferro de|tabua de) (?:passar|engomar)/g, x => '_'.repeat(x.length));
  for (const m of s.matchAll(new RegExp('(?<![a-z0-9])(?:' + PI_GEN[lc] + ')(?![a-z0-9])', 'g'))) if (!out.some(x => x.i < m.index + m[0].length && x.j > m.index) && !/\d ?$/.test(s.slice(0, m.index))) out.push({ i: m.index, j: m.index + m[0].length, w: 'med', k: 'med', t: m[0], g: 1 });
  return out;
}
function piTime(seg, L, now, R) {
  let n = seg.replace(/\|/g, ' ').replace(/\s+/g, ' ').trim(), T = null, more = 0;
  if (L === LG.pt) n = n.replace(/(?<![a-z0-9])das (\d{1,2}(?:h\d*|:\d\d)?)(?= (?:da|horas?)(?![a-z])| e (?:meia|\d+)(?![a-z])| )(?! (?:as|ate|e \d+ (?:as|ate)|e meia (?:as|ate)|(?:da \w+|horas?) (?:as|ate)|mamas|maminhas))/g, 'as $1').replace(/^(\d{1,2}(?:h\d*|:\d\d)?)(?= da (?:manha|tarde|noite|madrugada))/, 'as $1');
  if (L === LG.fr) n = n.replace(/(?<![a-z0-9])de (?=\d{1,2} ?h(?:eures?|\d\d)?(?![a-z])(?! (?:a|de)(?![a-z])))/g, 'a ');
  if (L === LG.es) n = n.replace(/(?<=(?:las|a la) 12(?: en punto)?) del? (?:mediodia|medio dia)(?![a-z])/g, '').replace(/(?<![a-z0-9])(?:de|del) las (?=\d{1,2}(?! (?:a|hasta)))/g, 'a las ');
  const n0 = n;
  for (let k = 0; k < 4; k++) { const t = lgTime(L, n, now, n); if (t.ts == null && !t.vague && !t.nonum) { if (!T) T = t; break; } if (T && T.ts != null && t.ts != null && !(T.end > T.ts)) { more++; T = t.dayOnly ? T : t; } else if (!T || T.ts == null) T = t; n = t.n; if (t.ts == null) break; }
  if (T.ts == null && !T.vague && !(L.now && L.now.test(n0)) || T.dayOnly) { const pt = lgPart(L, n0, now, T.dayOnly ? T.day : null); if (pt && (T.dayOnly || !pt.opts.some(x => Math.abs(x - now) < 5 * 6e4))) { T = { ...T, ts: pt.ts, part: pt.opts }; } }
  return { ...T, n: ' ' + n + ' ', more };
}
const piSide = (r, s, m) => { r.s0 = s === 'R' ? 'R' : 'L'; r.s1 = s === 'L' ? 'L' : 'R'; if (m > 0) { r.lm = s === 'L' ? m : s === 'B' ? Math.round(m / 2) : 0; r.rm = s === 'R' ? m : s === 'B' ? m - Math.round(m / 2) : 0; } };
function piRead(text, now, ctx) {
  const L = lgL(), lc = piLc(), R = piRx(lc), G = [typeof VF_ASK !== 'undefined' ? VF_ASK : 0, typeof VF_BOTTLE !== 'undefined' ? VF_BOTTLE : 0, typeof VF_GUESS !== 'undefined' ? VF_GUESS : 0], g2 = [Array.isArray(G[1]) ? [...G[1]] : 0, Array.isArray(G[2]) ? [...G[2]] : 0];
  let v; try { v = vozFix(String(text), typeof LANG === 'string' ? LANG : 'pt'); } finally { try { VF_ASK = G[0]; } catch (e) { } try { VF_BOTTLE = G[1]; if (g2[0] && VF_BOTTLE.length !== g2[0].length) { const mg = VF_BOTTLE.mg; VF_BOTTLE.splice(0, VF_BOTTLE.length, ...g2[0]); VF_BOTTLE.mg = mg; } } catch (e) { } try { VF_GUESS = G[2]; if (g2[1]) VF_GUESS.splice(0, VF_GUESS.length, ...g2[1]); } catch (e) { } }
  let s = ' ' + lgNorm(v).replace(/[-«»"()]/g, ' ').replace(/[.,;!?…]+(?=\s|$)/g, ' | ').replace(/:(?!\d)/g, ' | ').replace(/\s+/g, ' ').trim() + ' ';
  s = s.replace(/ (?:minutos|minutes) (\d+) (?:e|y|et|and) (\d+) /, ' minutos $1 e $2 ');
  const raw = ' ' + lgNorm(String(text)).replace(/[^a-z0-9]+/g, ' ') + ' '; if (/ z_/.test(s) && piHas(R.stash, s.replace(/ z_/g, ' '))) s = s.replace(/ z_/g, ' '); // (the words set aside are what says where the milk went)
  if (piHas(R.other, s) || /zz/.test(s)) return null;
  const meds = piMeds(s, text, lc); let E = piEvents(s, R, lc, meds, raw); const left = [], recs = [];
  if (!E.length) { const T = piTime(s, L, now, R), Q = piQty(T.n, R), has = u => Q.some(q => q.u === u), sd = piHas(R.left, T.n) || piHas(R.right, T.n) || piHas(R.both, T.n); const fam = has('ml') && !Q.some(q => q.u === 'ml' && q.v < 20) || sd && Q.length ? 'feed' : has('deg') && Q.some(q => q.u === 'deg' && q.v >= 34 && q.v <= 43) ? 'temp' : has('kg') ? 'weight' : Q.some(q => q.u === 'cm' && q.v >= 42) ? 'height' : null; if (!fam) return null; E = [{ fam, w: [], a: 0, b: s.length }]; }
  let prev = null;
  for (const [ei, e] of E.entries()) {
    const seg = s.slice(e.a, e.b), S = new Set(e.w.map(x => x.k)), W = new Set(e.w.map(x => x.w)), T = piTime(seg, L, now, R), n = T.n, Q = piQty(n, R), told = T.ts != null; let ts = told ? Math.min(T.ts, now) : now, hq = T.part && !T.clk ? { why: 'part', opts: T.part } : T.half ? { why: 'half' } : T.fut ? { why: 'fut' } : null;
    if (new RegExp('(?<![a-z0-9])(?:' + PI_W[lc].neg + ')(?![a-z0-9])').test(seg) || new RegExp('(?<![a-z0-9])(?:' + PI_W[lc].fut + ') (?:\\w+ )?(?:' + e.w.slice(0, 1).map(x => x.t).join('|') + ')').test(seg)) { if (!(e.fam === 'nappy' || e.fam === 'temp')) return null; }
    if (!told && prev && prev.told && ei > 0 && !T.vague && !(L.now && L.now.test(seg)) && !/^(?:temp|weight|height|head)$/.test(e.fam)) { ts = prev.at; }
    const used = new Set(), take = (u, lo, hi) => { let q = Q.filter(x => x.u === u); if (lo != null) for (const x of Q) if (!x.u && !used.has(x) && x.v >= lo && x.v <= hi) q.push(x); q = q.sort((a, b) => a.i - b.i); if (lo != null) q = q.filter(x => x.v >= lo && x.v <= hi || x.u); q.forEach(x => used.add(x)); return q; };
    let r = null, extra = null; const doubt = [];
    const one = (q, f) => { const o = piOne(q, n, R); if (o && o.alt != null) doubt.push([f, o.alt]); return o && o.v; };
    if (e.fam === 'feed') {
      const ml = Q.some(x => x.u === 'ml' && (x.v >= 10 || S.has('bottle'))), mn = Q.some(x => x.u === 'min'), sd = piHas(R.left, n) || piHas(R.right, n), br = S.has('breast') || S.has('nurse') || sd || mn && !S.has('bottle') || e.w.some(x => x.w === 'bm') && !ml && !S.has('bottle') && (mn || sd);
      const bot = S.has('bottle') || W.has('fo') || ml || !br && Q.some(x => !x.u && x.v > 40 && x.v < 400);
      if (bot) { r = { k: 'feed', ts, m: 'bottle' }; let q = take('ml', 15, 400); const lft = /(?<![a-z])(?:sobr\w*|deix(?:ou|ado)|rest(?:ou|aram|e|aient|o)|left|ficaram|quedado|quedan?|laisse)(?![a-z])/.exec(n), drk = q.length > 1 ? q.slice(1).find(x => /(?:beb\w+|tom(?:ou|o|ado)|drank|had|took|bu|mamou)(?: (?:so|only|solo|just|que|apenas))? $/.test(n.slice(0, x.i))) : null; if (drk) r.ml = drk.v; else if (q.length === 2 && lft && (lft.index < q[1].i ? q[1].i - lft.index < 22 : lft.index - q[1].j < 6) && q[1].v < q[0].v) r.ml = q[0].v - q[1].v; else { const v1 = one(q, 'ml'); if (v1 != null) r.ml = v1; } if (W.has('bm')) r.milk = 'breast'; else if (W.has('fo')) r.milk = 'formula'; else if (E.filter(x => x.fam === 'feed').length === 1) { const a1 = piHas(R.bm, raw), b1 = piHas(R.fo, raw); if (a1 !== b1) r.milk = a1 ? 'breast' : 'formula'; } take('min'); }
      else if (br) {
        r = { k: 'feed', ts, m: 'breast' }; const P = []; for (const [k, re] of [['L', R.left], ['R', R.right]]) for (const m of n.matchAll(re)) P.push({ s: k, i: m.index, j: m.index + m[0].length }); P.sort((a, b) => a.i - b.i);
        let q = take('min', 1, 90), sideV = null, min = null; const each = piHas(R.each, n), both = piHas(R.both, n);
        // the side said last wins when it puts the first one right, or when the first was refused
        const D = []; for (const p of P) { const l = D[D.length - 1]; if (l && l.s !== p.s) { const mid = n.slice(l.j, p.i); if (piHas(R.corr, mid) && (!q.some(x => x.i > l.j && x.j < p.i) || !q.some(x => x.i > p.j)) || piHas(R.refuse, mid)) { D.length = 0; } } if (!D.some(x => x.s === p.s)) D.push(p); }
        if (D.length > 1) { sideV = 'B'; if (q.length > 1 && !(q.length === 2 && piHas(R.corr, n.slice(q[0].j, q[1].i)) && !(q[0].i < D[1].i && q[1].i > D[0].i))) { // minutes for each side: read in the order they were said
            const qf = q[0].i < D[0].i; const of = {}; D.forEach((d, k) => { const lo = qf ? k ? D[k - 1].j : 0 : d.j, hi = qf ? d.i : k + 1 < D.length ? D[k + 1].i : n.length, x = q.filter(y => y.i >= lo && y.j <= hi); if (x.length) of[d.s] = one(x, 'min'); });
            if (of.L > 0 && of.R > 0) { piSide(r, 'B'); r.lm = of.L; r.rm = of.R; min = of.L + of.R; } else min = one(q, 'min'); } else min = one(q, 'min'); }
        else { sideV = D[0] ? D[0].s : both ? 'B' : null; if (each && q.length) { sideV = 'B'; min = q.length > 1 ? q[0].v + q[q.length - 1].v : q[0].v * 2; if (q.length > 1) { r.lm = q[0].v; r.rm = q[1].v; } } else min = one(q, 'min'); }
        if (T.end > ts) { r.end = T.end; const m = Math.round((T.end - ts) / 6e4); if (sideV) piSide(r, sideV, m); }
        else { if (min > 0) { if (told) r.end = Math.min(ts + min * 6e4, Math.max(now, ts)); else { r.end = ts; r.ts = ts - min * 6e4; } } else r.end = ts; if (sideV) { const l = r.lm, m2 = r.rm; piSide(r, sideV, min); if (l > 0 && m2 > 0) { r.lm = l; r.rm = m2; } } }
      } else { const x = Q.find(q => !q.u); if (!x) return null; return null; }
    } else if (e.fam === 'nappy') {
      r = { k: 'nappy', ts, w: 0, d: 0 }; const no = w => new RegExp('(?<![a-z0-9])(?:nao|sem|no|not|sin|pas de|sans|nem|ni|n y avait pas de) (?:\\w+ ){0,2}?(?:' + PI_W[lc][w] + ')(?![a-z0-9])|(?:' + PI_W[lc][w] + ') (?:nada|nenhum|nothing|none|nao|nada de)(?![a-z0-9])').test(n); if (W.has('wet') && !no('wet')) r.w = 1;
      if (/(?<![a-z])(?:tambem|too|as well|tambien|aussi)(?![a-z])/.test(n) && W.has('wet') && W.has('dirty')) { r.w = 1; r.d = 1; } const pick = T0 => { let best = null; for (const k in T0) for (const m of n.matchAll(T0[k])) if (!best || m.index > best.i) best = { k, i: m.index }; return best && best.k; }, col = pick(R.col), hits = Object.keys(R.cons).filter(k => piHas(R.cons[k], n)), cons = hits.length > 1 ? hits.find(k => k === 'mucousy' || k === 'seedy') || pick(R.cons) : hits[0];
      if ((W.has('dirty') || W.has('dirtyV') || (col || cons) && !W.has('wet')) && !no('dirty')) r.d = 1; if (!r.w && !r.d && W.has('wet') && W.has('dirty') && !piHas(R.dry, n)) { r.w = 1; r.d = 1; } if (r.d) { if (col) r.col = col; if (cons) r.cons = cons; } if (!r.w && !r.d && piHas(R.dry, n)) { r.note = tr('Seca'); r._dry = 1; } Q.forEach(x => { if (/kg/.test(x.u || '')) used.add(x); });
    } else if (e.fam === 'sleep') { const q = take('min'), m = one(q, 'min'); if (T.end > ts) r = { k: 'sleep', ts, end: T.end }; else if (m > 0) { r = { k: 'sleep' }; if (told && T.until) { r.end = ts; r.ts = ts - m * 6e4; } else if (told) { r.ts = ts; r.end = Math.min(ts + m * 6e4, now); } else { r.end = ts; r.ts = ts - m * 6e4; } } else return null; // (only a beginning, or only an end: ledger.js knows the sleep that is running)
    } else if (e.fam === 'temp') { const v1 = one(take('deg', 34, 43), 'c'); if (v1 == null) return null; r = { k: 'temp', ts, c: v1 };
    } else if (e.fam === 'weight') { let q = take('kg', 1.5, 20); const gr = Q.filter(x => x.u === 'g'); gr.forEach(x => used.add(x)); let v1 = one(q, 'kg'); if (v1 == null && gr.length) v1 = one(gr, 'kg') / 1000; else if (gr.length === 1 && gr[0].v < 1000) v1 += gr[0].v / 1000; if (v1 == null) return null; r = { k: 'growth', ts, kg: +v1.toFixed(3) };
    } else if (e.fam === 'height') { const v1 = one(take('cm', 38, 110), 'cm'); if (v1 == null) return null; r = { k: 'growth', ts, cm: v1 };
    } else if (e.fam === 'head') { const v1 = one(take('cm', 28, 56), 'hc'); if (v1 == null) return null; r = { k: 'growth', ts, hc: v1 };
    } else if (e.fam === 'pump') { r = { k: 'pump', ts }; const v1 = one(take('ml', 15, 400), 'ml'), m = one(take('min'), 'min'), l = piHas(R.left, n), rr = piHas(R.right, n), b = piHas(R.both, n); if (v1 != null) r.ml = v1; if (m) r.dur = m; if (l || rr || b) r.side = b || l && rr ? 'B' : l ? 'L' : 'R'; if (e.st) extra = { k: 'stash', ts, ml: r.ml, loc: piHas(R.freeze, n) ? 'freezer' : 'fridge' }; if (v1 == null && !m && !r.side) return null;
    } else if (e.fam === 'stash') { const v1 = one(take('ml', 15, 600), 'ml'); if (v1 == null) return null; r = { k: 'stash', ts, ml: v1, loc: piHas(R.freeze, n) ? 'freezer' : 'fridge' };
    } else if (e.fam === 'tummy') { const m = one(take('min', 1, 60), 'min'); r = { k: 'tummy', ts, end: ts }; if (T.end > ts) r.end = T.end; else if (m > 0) { if (told) r.end = Math.min(ts + m * 6e4, now); else r.ts = ts - m * 6e4; }
    } else if (e.fam === 'solid') { const F = e.w.filter(x => x.k === 'food').map(x => x.t); if (!F.length) return null; r = { k: 'feed', ts, m: 'solid', food: [...new Set(F)].join(' ') }; Q.forEach(x => used.add(x));
    } else return { recs: null, meds: 1, E };
    for (const x of Q) if (!used.has(x)) left.push(x.t.trim()); if (T.more) left.push('hora');
    if (hq) r._hq = hq; if (told) { r._t = 1; } r._cs = [ei]; if (doubt.length) r._pd2 = doubt; recs.push(r); if (extra) { if (told) extra._t = 1; extra._cs = [ei]; recs.push(extra); } prev = { told: told || prev && prev.told, at: r.end > r.ts ? r.end : r.ts };
  }
  recs.words = E.map(e => s.slice(e.a, e.b).trim().split(/[ |]+/)); return { recs, left, s, E };
}
const piSig = r => { const v = lgVals(r); return lgKind(r) + '|' + JSON.stringify(Object.keys(v).sort().map(k => [k, typeof v[k] === 'number' ? Math.round(v[k] * 100) / 100 : lgNorm(v[k])])) + '|' + Math.round((r.ts || 0) / 12e4) + '|' + Math.round((r.end || 0) / 12e4); };
// a piece the old reader could not place: does it hold anything that could be a record, or is it only talk?
function piTalk(t, P) { const s = ' ' + lgNorm(typeof vozFix === 'function' ? t : t).replace(/[-|.,;:!?]/g, ' ').replace(/\s+/g, ' ') + ' ', R = piRx(piLc()), F = new Set(P && P.E ? P.E.map(e => e.fam) : []); return !/\d/.test(s) && !piMarks(s, R).some(m => !/^(?:nappyS|milkw|eat|drink)$/.test(m.k) && !F.has(PI_FAM[m.k] || m.k)) && !piHas(R.left, s) && !piHas(R.right, s); }
// The two readings together; changes `recs` (of ledger.js) in place. Returns true when the clues were kept.
function piTake(text, now, ctx, recs) {
  if (ctx && (ctx.talk || ctx._alt)) return false; let P = null; try { P = piRead(text, now, ctx || {}); } catch (e) { if (typeof window !== 'undefined' && window.PI_LOUD) throw e; P = null; }
  if (!P || !P.recs || !P.recs.length || P.left.length) return false;
  const O = recs.filter(r => !r._unk && !/^(?:note|sym)$/.test(r.k)), txt = recs.filter(r => !r._unk && /^(?:note|sym)$/.test(r.k)), keep = txt.filter(r => r.k === 'sym' ? typeof vaSyIn !== 'function' || vaSyIn(r.text, vaLc()).some(c => !/^(?:diarreia|obstipacao)$/.test(c) || !P.recs.some(x => x.k === 'nappy')) : /^(?:nota|aponta|escreve|note|write|apunta|anota|ecris)/.test(lgNorm(text))), words = recs.words;
  if (O.length === P.recs.length && O.every((r, i) => piSig(r) === piSig(P.recs[i]))) { for (let i = recs.length - 1; i >= 0; i--) { const r = recs[i]; if (r._unk && piTalk(r.text || '', P) || txt.includes(r) && !keep.includes(r)) recs.splice(i, 1); else if (r._hq && r._hq.why === 'noise') delete r._hq; } recs._pi = 1; return true; }
  recs.splice(0, recs.length, ...P.recs, ...keep.map(r => ({ ...r, _cs: [] }))); recs.words = P.recs.words; recs._pi = 1; return true;
}
