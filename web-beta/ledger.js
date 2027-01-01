'use strict';
/* Free-text log: "mamou na esquerda às 13 e fez cocó castanho às 14" becomes one record per action said.
   Rules only, on the phone. The text first goes through vozFix (typical recognition errors). Nothing is made up:
   a side, a duration, an amount, a kind of milk, a colour or a texture only goes in when it was said; what is
   missing is asked (at most 3 questions) and everything ends in the confirmation sheet. What is not understood is a note. */
const LG = {
  pt: {
    starters: /^(despachou|sujou|papou|provou|ceou|merendou|arrotou|emborcou|mijou|mijou-se|cagou|cagou-se|borrou|borrou-se|bufou|espirrou|berrou|deitou|deitou-se|levantou-se|virou-se|virou|cortei-lhe|cortei|lavei-o|lavei-a|lavei|trocamos|mudamos|dorme|sacou|pesamos|medimos|constipou|fez|fiz|mamou|mamava|bebeu|tomou|tomei|comeu|almocou|jantou|lanchou|vomitou|bolsou|bolcou|dormiu|adormeceu|acordou|despertou|dei|deu|demos|dei-lhe|deu-se|tirei|extrai|mudei|troquei|pesa|pesou|mede|mediu|chorou|tossiu|teve|tem|tinha|esta|estava|esteve|ficou|foi|sorriu|riu|riu-se|palrou|agarrou|olhou|solucou|amamentei|amamentou|deitei|pus|pegou|cochilou|apanhou|mamaram|golfou|golfava|tirou|tava|ta)$/,
    nouns: /^(fralda|fraldas|biberao|mamadeira|banho|sesta|soneca|cochilo|mamada|temperatura|febre|peso|comprimento|graus|bomba|extrator|brucos)$/,
    joiners: /^(e|tambem|entao|mais)$/, then: /^(e depois|depois|a seguir|e a seguir|e tambem|tambem|mais tarde|logo a seguir|e logo a seguir|logo depois|e logo depois|em seguida|e em seguida|de seguida|e de seguida)$/,
    at: /\b(?:as|a|pelas|la para as|por volta das?|perto das?|cerca das?)\s(\d{1,2})(?!\d)(?:\s?[:h]\s?(\d{2})(?!\d)(?![p\d])(?:(?<=\d[:h]\d\d)(?!\s?(?:graus|grados|degrees|degres|cm|centim|kg|quilos|kilos|mls?\b|mililit|millilit|de (?:temperatura|febre|fiebre|fievre|temperature)))|(?!\s?(?:graus|grados|degrees|degres|gotas|gouttes|drops|ml|kg|cm|g\b|quilos|kilos|de (?:temperatura|febre|fiebre|fievre|temperature))))|(?:\s?h\b|\shoras?)?(?:\se\s(\d{1,2}(?![p\d])|meia|um quarto|quarto)(?:\smin\w*)?)?)(?:(?<=\d[:h]\d\d)(?!\s?(?:graus|grados|degrees|degres|cm|centim|kg|quilos|kilos|mls?\b|mililit|millilit|de (?:temperatura|febre|fiebre|fievre|temperature)))|(?!\s?(?:min|ml|kg|g\b|cm|graus|gotas|quilos|horas? de|anos?|mes|meses|dias|semanas?)))/,
    range: /\b(?:das?|desde as?|entre as?)\s(\d{1,2})(?:\s?[:h]\s?(\d{2})?|\shoras?)?(?:\se\s(\d{1,2}|meia|um quarto))?(?:\s(?:da|de)\s(?:manha|tarde|noite|madrugada))?\s(?:as|ate as|ate|a|e as)\s(\d{1,2})(?:\s?[:h]\s?(\d{2})?|\shoras?)?(?:\se\s(\d{1,2}|meia|um quarto))?/,
    ago: /\b(?:ha|faz|tem)\s(?:cerca de\s|uns\s|umas\s|mais ou menos\s|quase\s)?(\d+(?:p\d)?|uma|um)\s?(h|horas?|min\w*|m)\b/,
    vague: /\b(ha (?:um )?(?:bocado|bocadinho|pouco|pouquinho)|agora (?:mesmo|ha pouco)|faz pouco|agorinha|ainda agora)\b/,
    yest: /\bontem\b/, pm: /\b(da tarde|da noite|a tarde|a noite|de tarde|de noite|esta tarde|esta noite)\b/, am: /\b(da manha|da madrugada|de manha|de madrugada|esta manha)\b/,
    noon: /\bmeio[ -]?dia(?:\se\s(meia|um quarto|\d{1,2}))?/, midn: /\bmeia[ -]?noite(?:\se\s(meia|um quarto|\d{1,2}|pouco))?/, now: /\bagora\b/,
    half: /^(meia|media)$/, quarter: /quarto/,
    durMin: /(\d+(?:p\d)?)\s?(?:min\w*|m\b)/, durH: /(\d+(?:p\d)?)\s?(?:horas?|h\b)(?:\se\s(meia|\d+)(?:\smin\w*)?)?/,
    wet: /\b(mij\w*|xixiz\w*|xixi|chichi|molhad\w*|urin\w*|xixis|xixizinho)\b/, dirty: /\b(cag(?:ou|ado|ada|ou-se|ao|adela)|borr(?:ou|ada|ado|ou-se)|bosta|poia|cocozada|sujou|coco|cocos|cocoz\w*|fezes|suja|caca|evacuou|cocozinho)\b/, nappy: /\b(fraldas?)\b/,
    breast: /\b(mamando|mamadas?|mamou-me|mamou|mamo|mamada|mamadas|mamar|mama|mamas|maminhas?|peitos?|peitinhos?|amament\w*|mamava|mamaram)\b/, left: /\besquerd/, right: /\bdireit/,
    both: /\b(cada lado|cada mama|cada peito|ambas|ambos|as duas|os dois|nas duas|nos dois|dos dois|das duas|em ambas|(?<=(?:bomba|mama|mamas|peito|peitos|maminha|maminhas|lado|lados|tirei|mamou|extrai) )d[ao]s 2|(?:n?as|n?os|d[ao]s) 2(?!\s?(?:[:h]|e \d|e meia|e um quarto|horas?\b|da (?:manha|tarde|noite|madrugada)|as \d|ate)))\b/,
    bottle: /\b(emborcou|biberao|biberoes|mamadeira|bebeu|ml|mililitros|onca|oz)\b/, bm: /\b(leite materno|leite do peito|leite da mae|leite extraido|materno)\b/, fo: /\b(formula|leite adaptado|adaptado|leite artificial|artificial|em po|leite de lata)\b/,
    solid: /\b(provou|papou|ceou|merendou|petiscou|sopa\w*|papinha\w*|caldinhos?|caldo|canja|acorda|assord\w*|migas|ensopado|cozido|guisado|carne|carninha|borrego|vitela|peru|coelho|peixinho|pescada|bacalhau|arrozinho|massinha|esparguete|batatinhas?|batata-doce|legumes|ervilhas|feijao|grao|lentilhas|espinafres|agriao|couve|nabo|brocolo|curgete|courgette|abobrinha|beterraba|tomate|morangos?|figos?|figuinhos?|uvas?|laranja|clementina|tangerina|melancia|melao|papaia|kiwi|ananas|frutinha|bolachinhas?|bolachas|papas|cerelac|aveia|queijo|queijinho|iogurtes?|iogurtinho|gema|omelete|torrada|paozinho|pratada|pratinho|purezinho|purés?|comeu|papa|papinha|sopa|sopinha|fruta|pure|iogurte|bolacha|almocou|jantou|lanchou|pera|maca|banana|pessego|abacate|batata|abobora|cenoura|brocolos|arroz|massa|peixe|frango|ovo|pao|ameixa|manga|meloa|cereais)\b/, feed: /\b(comidinha|almocinho|jantarinho|lanchinho|comer|alimentou|acabou de comer|refeicao)\b/,
    slept: /\b(dormid[ao]|dormiu|sono|soninho|dormiu|sesta|soneca|dormida|cochilou|cochilo|dormit\w*)\b/, asleep: /\b(adormec(?:er|eu|ido|ida)|dorme|deitou-se|deitou|deitamo-l[oa]|deitei-[oa]|foi a deita|chonar|chonou|ferrado|ferrada|adormeceu|foi dormir|a dormir|deitei|deitamos|pus a dormir|pegou no sono|caiu no sono|dormindo|ficou a dormir|dorme desde)\b/, woke: /\b(levantou-se|levantou|acord\w*|despert\w*)\b/,
    temp: /\b(febrao|termometro|temperatura|febre|graus)\b/, med: /\b(nurofen|cremes?(?! (?:(?:que )?nao era )?d[eo] (?!zinco|rabo|rabinho|bebe|barreira|muda|agua|calendula|corticoide|cortisona|assaduras?|corpo|rosto|cara))|pomada|halibut|bepanthen\w*|mitosyl|probiotico\w*|aero-?om|infacol|colimil|vigantol|bebegel|clister|aerossol|nebulizacao|colirio|griffonia|atrovent|ventilan|zyrtec|aerius|amoxicilina|clavamox|augmentin|zithromax|nasomet|rhinomer|nasalmer|ferro|vitaminas?|medic(?!os?\b|as?\b)\w*|gotas|remedio|xarope|paracetamol|ben-?u-?ron|benuron|brufen|ibuprofeno|supositorio|dipirona|tylenol|antibiotico|dose)\b/,
    sym: /\b(espirr\w*|(?:umbigo|umbiguinho|rabinho|rabo|pele|olhos?|olhinhos?|ouvidos?|garganta|virilhas?|pilinha)(?: \w+){0,4} (?:vermelh\w*|inflamad\w*|assad\w*|remela\w*|pus)|assadur\w*|assad[oa]s?|constipad[oa]|constipou|brotoeja\w*|borbulh\w*|ranhoc\w*|ranhos\w*|bufas?|puns?|peidinhos?|gases|entupid\w*|moleirinha|pieira|chiadeira|rouc[oa]|eczema|crosta|crostas|inchad\w*|alergia|urticaria|impingem|berrou|berreiro|berrar|a chorar|enjoad\w*|desidratad\w*|dentes a nascer|vomit\w*|bolc\w*|bolsou|golf\w*|toss\w*|tosse|diarreia|ranho|nariz|mancha|borbulha\w*|chorou|choro|choroso|colica\w*|soluc\w*|engasg\w*|sangue|irritad\w*|rabugent\w*|prisao de ventre|obstip\w*|febril)\b/,
    tummy: /\b(barriga (?:para|pra) baixo|barriguinha (?:para|pra) baixo|barriga para a? ?baixo|tummy(?: time)?|barriga no chao|brucos|barriga para baixo|barriguinha para baixo)\b/, pump: /\b(tirar leite|bombinha|extrator|extrai|extracao|bomba|extrair|tirei leite|tirei \d+ ?ml)\b/, weight: /\b(pesamo-l[oa]|pesamos|pesei\w*|balanca|quilo|pesa|pesou|peso|quilos|kg)\b/, len: /\b(medimo-l[oa]|medimos|mede|mediu|comprimento|centimetros|cm|altura)\b/,
    noteCue: /\b(medic[oa]|saude|urgencias|hospital|caiu|caiu-me|cabecada|galo na (?:testa|cabeca)|bateu (?:com )?a cabeca|engasgou-se|engasgou|magoou-se|arrot\w*|dentinhos?|umbigo|umbiguinho|unhas?|unhinhas|vir(?:ou|a)-se|virou|gargalhad\w*|beijinhos?|cocegas|engatinh\w*|palminhas|aprendeu|primeir[oa] vez|cortei-lhe|cortou|sorri\w*|riu|riu-se|ri-se|gargalh\w*|bem[- ]disposto|bem[- ]disposta|contente|feliz|palr\w*|passe\w*|agarr\w*|brinc\w*|olh\w*|rebol\w*|sentou|sentou-se|gatinh\w*|dente|dentes|pediatra|consulta|vacina\w*|visita|rabugent\w*|agitad[oa]s?|calm[oa]s?|irritad[oa]s?|irrequiet[oa]s?|chorao|chorona|choramingas|birrent[oa]s?|resmung\w*|impacient\w*|manhos[oa]s?)\b/, bath: /\b(banheira|banhoca|lavei-[oa]|banhocas|banho|banhinho)\b/, andHalf: /^e meia$/, plusHalf: /(\d+) (?:graus )?e meio\b/,
    col: { yellow: /\b(amarel|mostarda|torrad)/, green: /\b(verde|esverdead)/, brown: /\b(castanh|marrom|acastanhad)/, black: /\b(pret|negr)/, red: /\b(vermelh|sangue\b)/, white: /\b(branc|esbranquic|palid)/, meconium: /\bmeconio/ },
    cons: { runny: /\b(liquid\w*|desfeit\w*|aguad\w*|diarreic\w*)/, soft: /\b(mole|moles|pastos\w*|cremos\w*)\b/, seedy: /\b(grumo\w*|granulad\w*|caroc\w*)/, formed: /\b(formad\w*|consistente|firme|normal)\b/, hard: /\b(dur[oa]s?|bolinhas?|ressequid\w*|seco|seca)\b/, mucousy: /\b(muco|ranho|ranhos\w*|catarro)\b/ },
    dose: /(?<![\dp]|\d[:h])(\d+(?:p\d+)?|meio|meia|uma|um)\s?(ml|mililitros|gotas?|supositorios?|comprimidos?|saquetas?)\b/,
    fillers: /^(o|a|os|as|um|uma|uns|umas|de|do|da|pouco|bocado|bocadinho|um pouco de|bebe|ele|ela|menino|menina|nene|nenem|ja|tambem|e|lhe|se|com|no|na|todo|toda|bem|muito)$/,
    kgAnd: /(?<![\dp])(\d+)\s?(?:kg|quilos?)\s?(?:e\s)?(\d{2,3})\b(?!\s?(?:cm|centim))/
  },
  en: {
    starters: /^(did|had|fed|nursed|breastfed|drank|took|ate|threw|vomited|spat|spit|slept|fell|woke|gave|pumped|expressed|changed|has|weighs|weighed|measures|measured|cried|coughed|is|was|went|smiled|laughed|grabbed|babbled|napped|peed|pooped|got)$/,
    nouns: /^(nappy|diaper|bottle|bath|nap|breastfeed|temperature|temp|fever|weight|length|degrees|tummy|poo|wee)$/,
    joiners: /^(and|also|plus)$/, then: /^(and then|then|after that|afterwards|later|and also|also)$/,
    at: /\b(?:at|around|about|by)\s(\d{1,2})(?!\d)(?:\s?[:.]\s?(\d{2})|\s(\d{2})(?![p\d])(?!\s?(?:min|ml|oz|kg|lb|degrees|hours?|drops)))?()(?:(?<=\d[:.]\d\d)(?!\s?(?:graus|grados|degrees|degres|cm|centim|kg|quilos|kilos|mls?\b|mililit|millilit|de (?:temperatura|febre|fiebre|fievre|temperature)))|(?!\s?(?:min|ml|oz|kg|lb|degrees|hours?|drops|cm|days?\b|weeks?\b|months?\b|years?\b)))/,
    range: /\bfrom\s(\d{1,2})(?:\s?[:.]\s?(\d{2})|\s(\d{2}))?(?:\s?(?:am|pm|a m|p m|in the (?:morning|afternoon|evening)|at night))?\s(?:to|until|till|-)\s(\d{1,2})(?:\s?[:.]\s?(\d{2})|\s(\d{2}))?/,
    ago: /\b(\d+(?:p\d)?|an?|one)\s?(h|hours?|hrs?|min\w*|m)\s(?:ago|back)\b/,
    vague: /\b(a little while ago|just now|a bit ago|earlier|a while ago|not long ago)\b/,
    yest: /\byesterday\b/, pm: /\b(pm|p m|in the afternoon|in the evening|at night|tonight|this afternoon|this evening|last night)\b/, am: /\b(am|a m|in the morning|this morning)\b/,
    noon: /\b(noon|midday)\b()/, midn: /\b(?:just after |a bit after |shortly after )?midnight\b()/, now: /\bnow\b/,
    half: /^half/, quarter: /quarter/,
    durMin: /(\d+(?:p\d)?)\s?(?:min\w*|m\b)/, durH: /(\d+(?:p\d)?)\s?(?:hours?|hrs?|h\b)(?:\sand\s(a half|\d+)(?:\smin\w*)?)?/,
    wet: /\b(wee|wees|pee|peed|wet|urin\w*)\b/, dirty: /\b(poo|poos|pooed|pooped|poopy|dirty|stool|stools|soiled|bm)\b/, nappy: /\b(nappy|nappies|nappie|diaper|diapers)\b/,
    breast: /\b(breast|breastfed|breastfeed|breastfeeding|nursed|nursing|nurse|nurses|fed|feed|boob)\b/, left: /\bleft\b/, right: /\bright\b/, both: /\b(both|each side|2 sides)\b/,
    bottle: /\b(bottle|bottles|drank|ml|millilitres?|milliliters?|oz|ounces?|formula)\b/, bm: /\b(breast ?milk|expressed milk|expressed breast ?milk|pumped milk)\b/, fo: /\b(formula)\b/,
    solid: /\b(ate|puree|porridge|fruit|yogh?urt|solids|soup|rice|banana|pear|apple|carrot|mash\w*|peach|mango|avocado|potato|pumpkin|broccoli|squash|biscuit|bread|cereal|oatmeal|egg|chicken|fish|pasta|plum|melon)\b/, feed: /\b(eat|eaten|meal|just ate|feeding)\b/,
    slept: /\b(slept|(?<=\b(?:a|hours?|minutes?|mins?|long|short|good|little|lovely|big|nice|proper|decent|of|some) )(?:sleep|kip|snooze|doze)|catnap|nap|napped|dozed(?! off)|dozing)\b/, asleep: /\b(fell asleep|fallen asleep|asleep|went to sleep|went back to sleep|dozed off|nodded off|went down|put (?:him|her|baby|the baby) down|sleeping)\b/, woke: /\b(woke|awake|wakes|waking)\b/,
    temp: /\b(temperature|temp|fever|degrees)\b/, med: /\b(vitamin\w*|medic\w*|drops|syrup|paracetamol|calpol|ibuprofen|tylenol|nurofen|motrin|dose|suppository)\b/,
    sym: /\b(vomit\w*|(?:been|was|being|is|s) sick|sick (?:on|all over|everywhere|down)|puked?|chucked up|sick(?:ed|s) (?:it |some |milk |a bit |a little )?up|(?:brought|brings|bringing) (?:it|some|milk|(?:just )?(?:a )?(?:(?:little|tiny|wee|small) )?(?:bit|drop|lot|mouthful)|loads|most|half)(?: of)?(?: (?:it|the|his|her|that))?(?: (?:milk|feed|bottle))? (?:all )?(?:back )?up|threw up|spat up|spit up|posset\w*|cough\w*|diarrh\w*|runny nose|snot\w*|rash|spots|snuffl\w*|sniffl\w*|(?:blocked|stuffy|bunged|streaming|sore|bloody) nose|acne|sneez\w*|bunged up|congested|stuffed up|(?:red|sore|raw) (?:bum|bottom|skin|bits)|(?:bum|bottom|skin|cheeks?|gums?)(?: \w+){0,3} (?:red|sore|raw|swollen)|eczema|cradle cap|thrush|wheez\w*|swollen|sticky eyes?|gunky eyes?|hives|cried|crying|colic\w*|hiccup\w*|chok\w*|blood|fussy|constipat\w*)\b/,
    tummy: /\b(tummy time|(?<!\b(?:rash|spots?|marks?|bumps?|blotch\w*|acne|red|sore|hurt\w*|gassy|windy|poorly|bad|upset|full|hard|swollen|bloated|rubbed)(?: \w+){0,3} )tummy(?! (?:ache|pain|bug|upset|is|s|button))|(?<!\b(?:rash|spots?|marks?|bumps?|blotch\w*|acne)(?: \w+){0,2} )on (?:his|her) tummy)\b/, pump: /\b(pumped|pump|pumping|expressed \d+)\b/, weight: /\b(weigh\w*|weight|kilos?|kg|lbs?|pounds)\b/, len: /\b(measures|length|long|cm|centimetres|centimeters|height)\b/,
    noteCue: /\b(smil\w*|laugh\w*|giggl\w*|happy|babbl\w*|walk|grabb?\w*|play\w*|roll\w*|sat up|crawl\w*|tooth|teeth|doctor|checkup|check-up|appointment|vaccin\w*|jabs?|visit|grump\w*|crank\w*|fuss\w*|calm|unsettled|irritable|cheerful|mood|clingy|whiny|restless)\b/, bath: /\b(bath|bathed|bathtime)\b/, andHalf: /^and a half$/, plusHalf: /(\d+) (?:degrees )?and a half\b/,
    col: { yellow: /\byellow/, green: /\bgreen/, brown: /\bbrown/, black: /\bblack/, red: /\bred\b/, white: /\b(white|pale|chalky)/, meconium: /\bmeconium/ },
    cons: { runny: /\b(runny|watery|liquid)/, soft: /\b(soft|mushy|pasty)\b/, seedy: /\b(seedy|grainy|curdy)/, formed: /\b(formed|normal|firm)\b/, hard: /\b(hard|pellets?|dry)\b/, mucousy: /\b(mucus\w*|mucous\w*|slimy)\b/ },
    dose: /(?<![\dp]|\d[:h])(\d+(?:p\d+)?|half)\s?(ml|millilitres?|drops?|suppositor\w*|tablets?|sachets?|pipettes?|ampoules?)\b/,
    fillers: /^(a|an|the|some|bit|of|a bit of|baby|he|she|his|her|him|also|and|all|whole|lot|lots|little)$/,
    kgAnd: /(?<![\dp])(\d+)\s?(?:kg|kilos?)\s?(?:and\s)?(\d{2,3})\b(?!\s?(?:cm|centim))/
  },
  es: {
    starters: /^(hizo|hice|mamo|bebio|tomo|comio|vomito|regurgito|durmio|desperto|di|dimos|saque|extraje|cambie|tiene|tuvo|pesa|peso|mide|midio|lloro|tosio|esta|estuvo|se|le|sonrio|agarro|balbuceo|echo|acoste|puse|fuimos)$/,
    nouns: /^(panal|biberon|bano|siesta|toma|temperatura|fiebre|peso|longitud|grados|tiempo|sacaleches|dormida|dormido|caquita)$/,
    joiners: /^(y|e|tambien|ademas)$/, then: /^(y despues|despues|y luego|luego|mas tarde|y tambien|tambien)$/,
    at: /\b(?:a las?|sobre las?|hacia las?|como a las?|eso de las?|a eso de las?)\s(\d{1,2})(?!\d)(?:\s?[:h]\s?(\d{2})(?!\d)(?![p\d])(?:(?<=\d[:h]\d\d)(?!\s?(?:graus|grados|degrees|degres|cm|centim|kg|quilos|kilos|mls?\b|mililit|millilit|de (?:temperatura|febre|fiebre|fievre|temperature)))|(?!\s?(?:graus|grados|degrees|degres|gotas|gouttes|drops|ml|kg|cm|g\b|quilos|kilos|de (?:temperatura|febre|fiebre|fievre|temperature))))|(?:\s?h\b|\shoras?)?(?:\sy\s(\d{1,2}(?![p\d])|media|cuarto))?)(?:(?<=\d[:h]\d\d)(?!\s?(?:graus|grados|degrees|degres|cm|centim|kg|quilos|kilos|mls?\b|mililit|millilit|de (?:temperatura|febre|fiebre|fievre|temperature)))|(?!\s?(?:min|ml|kg|g\b|cm|grados|gotas|kilos|dias|semanas?|mes|meses|anos?\b)))/,
    range: /\bde\s(?:las?\s)?(\d{1,2})(?:\s?[:h]\s?(\d{2}))?(?:\sy\s(\d{1,2}|media|cuarto))?(?:\s(?:de la|por la)\s(?:manana|tarde|noche|madrugada))?\s(?:a|hasta)\s(?:las?\s)?(\d{1,2})(?:\s?[:h]\s?(\d{2}))?(?:\sy\s(\d{1,2}|media|cuarto))?/,
    ago: /\bhace\s(?:unos\s|unas\s|como\s|casi\s)?(\d+(?:p\d)?|una|un)\s?(h|horas?|min\w*|m)\b/,
    vague: /\b(hace (?:un )?(?:rato|ratito|poco)|ahora mismo|hace nada)\b/,
    yest: /\bayer\b/, pm: /\b(de la tarde|de la noche|por la tarde|por la noche|esta tarde|esta noche|anoche)\b/, am: /\b(de la manana|de la madrugada|por la manana|esta manana|de madrugada|esta madrugada|en la madrugada)\b/,
    noon: /\bmediodia(?:\sy\s(media|cuarto|\d{1,2}))?/, midn: /\bmedianoche(?:\sy\s(media|cuarto|\d{1,2}|pico))?/, now: /\bahora\b/,
    half: /^media$/, quarter: /cuarto/,
    durMin: /(\d+(?:p\d)?)\s?(?:min\w*|m\b)/, durH: /(\d+(?:p\d)?)\s?(?:horas?|h\b)(?:\sy\s(media|\d+)(?:\smin\w*)?)?/,
    wet: /\b(pis|pipi|hizo pi|mojad\w*|orin\w*|pises)\b/, dirty: /\b(caca|cacas|kaka|caquita|suci\w*|heces|popo|deposicion)\b/, nappy: /\b(panal|panales)\b/,
    breast: /\b(mamo|ha mamado|mamar|pecho|pechos|teta|tetas|amamant\w*|toma de pecho)\b/, left: /\bizquierd/, right: /\bderech/, both: /\b(ambos|ambas|los dos|las dos|los 2|las 2|ambos lados)\b/,
    bottle: /\b(biberon|biberones|bibes?|bebio|ml|mililitros|formula)\b/, bm: /\b(leche materna|materna|leche extraida|extraida)\b/, fo: /\b(formula|leche artificial|artificial|de formula)\b/,
    solid: /\b(comio|papilla|pure|fruta|yogur|crema|sopa|arroz|platano|pera|manzana|melocoton|aguacate|patata|calabaza|zanahoria|pollo|pescado|huevo|pan|galleta|cereales)\b/, feed: /\b(comer|acaba de comer|comida)\b/,
    slept: /\b(durmio|siesta|dormit\w*)\b/, asleep: /\b(se durmio|a dormir|lo acoste|la acoste|se quedo dormid\w*|dormido|dormida|esta durmiendo|duerme desde|se habia dormido)\b/, woke: /\b(despert\w*)\b/,
    temp: /\b(temperatura|fiebre|grados)\b/, med: /\b(vitaminas?|medic(?!os?\b|as?\b)\w*|gotas|jarabe|paracetamol|apiretal|ibuprofeno|dalsy|supositorio|dosis|termalgin)\b/,
    sym: /\b(vomit\w*|regurgit\w*|bocanadas?|bocanad\w*|echado (?:toda |un poco de )?(?:la )?leche|devuelto|tos|tosio|diarrea|moc(?:os|osa|oso|ada)|estornud\w*|congestionad[oa]|resfriad[oa]|constipad[oa]|acne|sarpullido|rozadur\w*|escocid[oa]|costra\w*|eccema|eczema|leganas|ronc[oa]|hinchad[oa]|urticaria|(?:culete|culito|culo|piel|ojos?|encias?|ombligo|mejillas?|garganta)(?: \w+){0,3} (?:roj[oa]s?|irritad[oa]s?|inflamad[oa]s?)|nariz|mancha\w*|granitos|lloro|llanto|lloron|colico\w*|hipo|atragant\w*|sangre|irritable|estrenid\w*)\b/,
    tummy: /\b(boca abajo|bocabajo)\b/, pump: /\b((?:me )?saque(?! (?:el|la|los|las|al|un|una|su|sus) (?!(?:leche|lechita|pechos?|tetas?|mamas?|senos?|izquierd[oa]|derech[oa]|dos|ambos|otr[oa]|\d+)\b)[a-z])|me he sacado (?:la )?leche|extraje|extraccion|sacaleches)\b/, weight: /\b(pesa|peso|kilos?|kg)\b/, len: /\b(mide|midio|longitud|cm|centimetros|altura)\b/,
    noteCue: /\b(medico|sonri\w*|rio|se rio|carcaj\w*|content[oa]|feliz|balbuce\w*|pase\w*|agarr\w*|jug\w*|gate\w*|diente|dientes|pediatra|consulta|revision|vacun\w*|visita|grunon\w*|humor|calmad[oa]s?|inquiet[oa]s?|irritable|irritad[oa]s?|quejic[oa]s?|mimos[oa]s?)\b/, bath: /\b(bano|banito|banar\w*|bane|banad[oa]|banamos|banaron)\b/, andHalf: /^y media$/, plusHalf: /(\d+) (?:grados )?y medio\b/,
    col: { yellow: /\bamarill/, green: /\b(verde|verdos)/, brown: /\b(marron|cafe)/, black: /\bnegr/, red: /\broj/, white: /\b(blanc|blanqu|palid)/, meconium: /\bmeconio/ },
    cons: { runny: /\b(liquid\w*|aguad\w*)/, soft: /\b(blanda|blando|pastos\w*)\b/, seedy: /\b(grumo\w*|granulad\w*)/, formed: /\b(formad\w*|normal|consistente)\b/, hard: /\b(dur[oa]s?|bolitas?)\b/, mucousy: /\b(moco|mocos|mucos\w*)\b/ },
    dose: /(?<![\dp]|\d[:h])(\d+(?:p\d+)?|media|medio)\s?(ml|mililitros|gotas?|supositorios?|comprimidos?|sobres?)\b/,
    fillers: /^(el|la|los|las|un|una|unos|unas|de|del|poco|un poco de|bebe|nino|nina|ya|tambien|y|le|se|con|en|todo|toda|bien|mucho)$/,
    kgAnd: /(?<![\dp])(\d+)\s?(?:kg|kilos?)\s?(?:y\s)?(\d{2,3})\b(?!\s?(?:cm|centim))/
  },
  fr: {
    starters: /^(j|je|il|elle|on|est|etait|fait|tete|bu|pris|mange|vomi|regurgite|dormi|endormi|reveille|reveillee|donne|tire|change|eu|pese|mesure|pleure|tousse|souri|ri|attrape|gazouille|mis|allaite)$/,
    nouns: /^(couche|biberon|bain|sieste|tetee|temperature|fievre|poids|taille|degres|temps|tire-lait|pipi|caca|dodo|selle|selles|puree|soupe|compote|endormi|endormie|rendormi|rendormie)$/,
    joiners: /^(et|aussi)$/, then: /^(et puis|puis|ensuite|et ensuite|apres|plus tard|et aussi|aussi)$/,
    at: /\b(?:a|vers|aux alentours de|autour de)\s(\d{1,2})(?!\d)\s?(?:heures?|h|:)(?:\s?(\d{1,2})(?![p\d])(?:(?<=\d[:h]\d\d)(?!\s?(?:graus|grados|degrees|degres|cm|centim|kg|quilos|kilos|mls?\b|mililit|millilit|de (?:temperatura|febre|fiebre|fievre|temperature)))|(?!\s?(?:heures?\b|graus|grados|degrees|degres|gotas|gouttes|drops|ml|kg|cm|g\b|quilos|kilos|de (?:temperatura|febre|fiebre|fievre|temperature)))))?(?:\set\s(demie?|quart))?(?:(?<=\d[:h]\d\d)(?!\s?(?:graus|grados|degrees|degres|cm|centim|kg|quilos|kilos|mls?\b|mililit|millilit|de (?:temperatura|febre|fiebre|fievre|temperature)))|(?!\s?(?:min|ml)))/,
    range: /\bde\s(\d{1,2})\s?(?:heures?|h|:)(?:\s?(\d{1,2})(?!\d))?(?:\set\s(demie?|quart))?(?:\s(?:du matin|du soir|de l apres-midi|de l apres midi))?\s(?:a|jusqu a)\s(\d{1,2})\s?(?:heures?|h|:)(?:\s?(\d{1,2})(?!\d))?(?:\set\s(demie?|quart))?/,
    ago: /\bil y a\s(?:environ\s|a peu pres\s|presque\s)?(\d+(?:p\d)?|une|un)\s?-?(h|heures?|min\w*|m)\b/,
    vague: /\b(tout a l heure|il y a (?:un )?(?:moment|peu)|a l instant|tantot)\b/,
    yest: /\bhier\b/, pm: /\b(de l apres-midi|de l apres midi|du soir|cet apres-midi|cet apres midi|ce soir|dans l apres-midi|zz soir|cette nuit|zz apres-midi)\b/, am: /\b(du matin|ce matin)\b/,
    noon: /(?<!apres[- ])\bmidi(?:\set\s(demi|quart))?/, midn: /\bminuit(?:\set\s(demi|quart|quelques))?/, now: /\bmaintenant\b/,
    half: /^demie?$/, quarter: /quart/,
    durMin: /(\d+(?:p\d)?)\s?(?:min\w*|m\b)/, durH: /(\d+(?:p\d)?)\s?-?(?:heures?|h\b)(?:\set\s(demie?|\d+))?/,
    wet: /\b(pipi|pipis|mouill\w*|urin\w*)\b/, dirty: /\b(caca|cacas|kaka|selles?|sale|souill\w*)\b/, nappy: /\b(couche|couches)\b/,
    breast: /\b(tete|tetee|tetees|tetait|tetaient|sein|seins|allait\w*|teter)\b/, left: /\bgauche\b/, right: /\bdroite?\b/, both: /\b(les deux|deux cotes|2 cotes|les 2|des deux|aux deux|deux seins)\b/,
    bottle: /\b(vient de boire|biberon|biberons|bibs?|a bu|ml|millilitres)\b/, bm: /\b(lait maternel|maternel|lait tire)\b/, fo: /\b(lait infantile|infantile|artificiel|en poudre|lait en poudre)\b/,
    solid: /\b(a mange|mange|puree|compote|fruit|yaourt|soupe|riz|banane|poire|peche|pomme|carotte|potiron|courgette|avocat|pain|biscuit|cereales|poulet|poisson|oeuf)\b/, feed: /\b(manger|repas)\b/,
    slept: /\b(a dormi|dormi|sieste|dodo|somnol\w*)\b/, asleep: /\b(endormi\w*|rendormi\w*|assoupi\w*|(?<!\b(?:de|la|une|sa|des|les|ses|ta|ma) )couche a|couchee|au lit|parti dormir|dort)\b/, woke: /\b(reveil\w*)\b/,
    temp: /\b(temperature|fievre|degres)\b/, med: /\b(vitamines?|medic\w*|gouttes|sirop|paracetamol|doliprane|efferalgan|dafalgan|advil|ibuprofene|dose|suppositoire)\b/,
    sym: /\b(vomi\w*|regurgit\w*|touss\w*|toux|diarrhee|morve|eternu\w*|enrhume\w*|acne|erytheme\w*|eczema|croutes?|muguet|conjonctivite|gonfle\w*|urticaire|enrou\w*|(?:fesses|siege|peau|yeux|oeil|gencives?|nombril|joues?|gorge)(?: \w+){0,3} (?:rouges?|irrite\w*|enflamme\w*)|nez|boutons?|taches?|pleur\w*|colique\w*|hoquet|etouff\w*|sang|grognon|constip\w*)\b/,
    tummy: /\b((?<!\b(?:boutons?|plaques?|taches?|rougeurs?|croutes?)(?: \w+){0,2} )sur le ventre)\b/, pump: /\b(tirage|tire-lait|exprime)\b|(?<!lait )\btire\b(?! (?:le|la|les|un|une|sa|son|ses) (?!(?:lait|seins?|tetons?|gauche|droite?|deux|autre|\d+)\b)[a-z])/, weight: /\b(pese|poids|kilos?|kg)\b/, len: /\b(mesure|taille|cm|centimetres)\b/,
    noteCue: /\b(souri\w*|ri|rire|content\w*|heureu\w*|gazouill\w*|promen\w*|attrap\w*|jou\w*|roul\w*|dent|dents|pediatre|visite|consultation|vaccin\w*|grognon\w*|humeur|calme|agite\w*|ronchon\w*|irritable|enerve\w*|chouin\w*)\b/, bath: /\b(bain|baigne\w*)\b/, andHalf: /^et demie?$/, plusHalf: /(\d+) (?:degres )?et demi\b/,
    col: { yellow: /\bjaune/, green: /\b(vert|verdatre)/, brown: /\bmarron/, black: /\bnoir/, red: /\brouge/, white: /\b(blanc|pale)/, meconium: /\bmeconium/ },
    cons: { runny: /\b(liquide\w*)/, soft: /\b(mou|molle|pateu\w*)\b/, seedy: /\b(grumeleu\w*|grains?)\b/, formed: /\b(moule\w*|normale?s?|forme\w*)\b/, hard: /\b(dur|dure|durs|dures|billes)\b/, mucousy: /\b(glaireu\w*|mucus|glaires?)\b/ },
    dose: /(?<![\dp]|\d[:h])(\d+(?:p\d+)?|demi)\s?(ml|millilitres|gouttes?|suppositoires?|comprimes?|sachets?|pipettes?|ampoules?|dosettes?|unidoses?)\b/,
    fillers: /^(le|la|les|l|un|une|des|de|du|d|peu|un peu de|bebe|il|elle|a|aussi|et|lui|j|ai|tout|toute|bien|beaucoup)$/,
    kgAnd: /(?<![\dp])(\d+)\s?(?:kg|kilos?)\s?(?:et\s)?(\d{2,3})\b(?!\s?(?:cm|centim))/
  }
};
// Names of medicines the app knows in every language: they are a medicine wherever they are said ("5 ml de amoxicilina"
// is never a bottle). Any other name counts when it comes with the amount of a medicine (lgDoseOf).
const LG_MEDN = 'amoxicilina|amoxicillin|amoxicilline|amoxicillina|paracetamol|acetaminophen|ibuprofen|ibuprofeno|ibuprofene|brufen|benuron|ben-u-ron|calpol|nurofen|tylenol|advil|motrin|panadol|doliprane|perdolan|gripe water|efferalgan|dafalgan|apiretal|dalsy|junifen|termalgin|clavamox|augmentin|azitromicina|azithromycin|zithromax|cefaclor|cefuroxima|ventilan|ventolin|salbutamol|prednisolona|prednisolone|betametasona|celestone|cetirizina|cetirizine|zyrtec|aerius|desloratadina|loratadina|loratadine|omeprazol|omeprazole|gaviscon|infacol|aero-om|aerom|simeticone|simethicone|colimil|biogaia|probiotico|probioticos|probiotic|probiotics|probiotique|probiotiques|benadryl|vigantol|smecta|fenistil|bisolvon|motilium|atarax|melatonina|melatonin|melatonine|nasomet|rhinomer|uvesterol|antibiotico|antibioticos|antibiotic|antibiotics|antibiotique|antibiotiques|ferro|hierro|iron|zinco';
for (const k of ['pt', 'en', 'es', 'fr']) LG[k].med = new RegExp(`${LG[k].med.source}|\\b(?:${LG_MEDN})\\b`);
LG['pt-BR'] = LG.pt;
const lgL = () => LG[typeof LANG === 'string' && LG[LANG] ? LANG : 'pt'];
const lgNorm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/(\d)[.,](\d)/g, '$1p$2').replace(/['’]/g, ' ').replace(/\s+/g, ' ').trim();
const lgNum = t => t == null ? null : parseFloat(String(t).replace('p', '.'));
// A time moved to yesterday is asked about only when it lands more than 12 hours back (test version; the live always asks)
const lgFarBack = (t, now) => !(typeof NB_ON === 'function' && NB_ON()) || now - t > 12 * 3600e3;
// h:mi on the calendar day n days away from t. A day is not always 24 hours: taking 24 hours off gave another time around the
// clock changes (T-103o). In the hour that happens twice (October), the most recent one when it is less than an hour ago.
function lgMk(t, n, h, mi, now) {
  const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); d.setHours(h, mi, 0, 0); const x = d.getTime(), y = x + 3600e3;
  return now != null && y <= now + 5 * 60e3 && now - y < 3600e3 && new Date(y).getHours() === d.getHours() ? y : x;
}
const lgYest = t => { const d = new Date(t); d.setDate(d.getDate() - 1); return d.getTime(); };
// A clock reading ("3", "3 e 20", "15h30") to the most recent such moment that is not in the future.
function lgClock(L, n, h, m, w, now, day) {
  lgClock.fut = false; h = +h; let mi = m != null && m !== '' ? +m : 0;
  if (w) mi = L.half.test(w) ? 30 : L.quarter.test(w) ? 15 : +w || 0;
  if (!(h >= 0 && h <= 24) || !(mi >= 0 && mi < 60)) return null;
  if (h === 24) h = 0;
  const mk = (hh, n = 0) => lgMk(day != null ? day : now, n, hh, mi, now);
  // "esta noite às 3", "às 2 da noite", "last night at 1": after midnight, never the afternoon; "12 da noite" is midnight
  const night = LG_NIGHT.test(n) && !/\b(tarde|afternoon|evening|soir)\b/.test(n), small = night && (h >= 1 && h <= 5 || h === 12), am = L.am.test(n);
  if (small) h = h === 12 ? 0 : h; else if (am && h < 12) { } else if (am && h === 12) h = 0; else if ((L.pm.test(n) || night) && h < 12) h += 12;
  const fixed = h > 12 || h === 0 || night || L.pm.test(n) || am; lgClock.fixed = fixed;
  let t;
  if (day != null) { t = mk(h); if (small && !am) { const d = new Date(t); d.setDate(d.getDate() + 1); if (d.getTime() <= now + 5 * 60e3) t = d.getTime(); } } // "ontem às 3": that day; "ontem à noite às 2": the night that began that day
  else if (!fixed) { const c = [h % 12, h % 12 + 12].flatMap(hh => [mk(hh), mk(hh, -1)]).filter(x => x <= now + 5 * 60e3); t = Math.max(...c); }
  else { t = mk(h); if (t > now + 5 * 60e3) { t = mk(h, -1); lgClock.fut = lgFarBack(t, now); } } // "às 15" said at 12:09: yesterday, and the confirmation asks ("às 23:35" said at 2:18 is plainly last night)
  return t;
}
// "das 7 e 5 às 8 e 35": of all the readings (morning or afternoon, today or yesterday), the shortest span that has ended.
const LG_BYNIGHT = /\b(?:(?:last|zz) night|during the night|overnight|anoche|esta noche|de madrugada|esta madrugada|la noche|cette nuit|la nuit|de nuit)\b/;
function lgRange(L, n, m, now, day) {
  // "das 11 e 55 da manhã às 12 e 15 da tarde": each end with its own part of the day; with none, the phrase's
  const PM = /^(tarde|noite|afternoon|evening|night|pm|p m|soir|apres-midi|noche)$/, AM = /^(manha|madrugada|morning|am|a m|matin|manana)$/;
  const QA = /(?:da|de|in the|du|de la|por la)\s(manha|tarde|noite|madrugada|morning|afternoon|evening|matin|soir|apres-midi|manana|noche)|\b(am|pm|a m|p m)\b/;
  const q1 = QA.exec(m[0].slice(0, Math.max(0, m[0].lastIndexOf(' ' + m[4])))), q2 = QA.exec(n.slice(m.index + m[0].length).trim().split(' ').slice(0, 3).join(' ')), qs = [q1 && (q1[1] || q1[2]), q2 && q2.index === 0 ? q2[1] || q2[2] : null];
  let qn = 0;
  const cand = (h, mm, w) => {
    const q = qs[qn++];
    h = +h; let mi = mm != null && mm !== '' ? +mm : 0; if (w) mi = L.half.test(w) ? 30 : L.quarter.test(w) ? 15 : +w || 0;
    if (!(h >= 0 && h <= 24) || !(mi >= 0 && mi < 60)) return [];
    if (h === 24) h = 0;
    let hs = [h]; if (q || qs[0] || qs[1]) { if (q && PM.test(q) && h < 12 && !(q === 'noite' && h <= 3)) hs = [h + 12]; else if (q && AM.test(q)) hs = [h === 12 ? 0 : h]; else if (!q && h <= 12 && h > 0) hs = [h % 12, h % 12 + 12]; }
    else if (L.pm.test(n) && h < 12) hs = [h + 12]; else if (L.am.test(n)) hs = [h === 12 ? 0 : h]; else if (h <= 12 && h > 0) hs = [h % 12, h % 12 + 12];
    const out = []; for (const d of day != null ? [0, 1] : [0, 1, 2]) for (const hh of hs) out.push(lgMk(day != null ? day : now, day != null ? d : -d, hh, mi));
    return out;
  };
  const A = cand(m[1], m[2], m[3]), B = cand(m[4], m[5], m[6]); let best = null;
  for (const a of A) for (const b of B) { const len = b - a; if (len <= 0 || len > 16 * 3600e3 || b > now + 5 * 60e3) continue; if (day != null && day0(a) !== day0(day)) continue; if (!best || len < best[1] - best[0] - 60e3 || Math.abs(len - (best[1] - best[0])) <= 60e3 && b > best[1]) best = [a, b]; }
  if (best && lgLc(L) !== 'pt' && LG_BYNIGHT.test(n) && !qs[0] && !qs[1] && (+m[1] < 4 || +m[1] > 7) && +m[1] < 13) best = null; // "last night from 12 till 5" is not noon
  // "ontem à noite das 10 às 6", "esta noite das 11 às 7": a night starts in the evening, or after midnight, and ends the next morning
  if (!best && LG_NIGHT.test(n) && !qs[0] && !qs[1]) { const mi = w => !w ? 0 : L.half.test(w) ? 30 : L.quarter.test(w) ? 15 : +w || 0, h1 = +m[1], h2 = +m[4], a1 = m[2] ? +m[2] : mi(m[3]), b1 = m[5] ? +m[5] : mi(m[6]), s0 = h1 >= 6 && h1 < 12 ? h1 + 12 : h1 === 12 ? 0 : h1;
    for (const k of s0 >= 18 ? [0, -1] : [1, 0]) { const a = lgMk(day != null ? day : now, k, s0, a1), ends = [h2 % 12, h2 % 12 + 12].flatMap(h => [0, 1].map(d => lgMk(a, d, h, b1))).filter(b => b > a && b - a <= 14 * 3600e3 && b <= now + 5 * 60e3).sort((x, y) => x - y); if (ends.length) { best = [a, ends[0]]; break; } } }
  return best && [best[0], Math.min(best[1], now)];
}
/* "dormiu das 10 às 2 e das 3 às 7": the second span is another sleep, and the verb is said once. It is put back before each span, only when
   nothing but "e", "depois", "outra vez" is between them and no other action comes after ("e das 3 às 7 mamou"). */
const LG_SPANS = (() => {
  const T = { pt: ['uma|duas|tr[êe]s|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|meia[- ]noite|meio[- ]dia', 'e', 'meia|um quarto|\\d{1,2}|cinco|dez|quinze|vinte(?: e cinco)?|trinta(?: e cinco)?|quarenta(?: e cinco)?|cinquenta(?: e cinco)?', '(?:da|de) (?:manh[ãa]|tarde|noite|madrugada)', '(?:das?|desde as?|da)', '(?:[àa]s?|at[ée] [àa]s?)', '(?:horas?|h)', '(?:dormiu|dormi|sestas?|sono|soneca)', 'bem|mal|ontem|hoje|esta|[àa]|noite|s[óo]|muito|bem|seguido', 'e|depois|outra vez|de novo|a seguir|mais tarde|ainda|tamb[ée]m', 'ontem'],
    en: ['one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon|midnight', '', 'thirty|fifteen|forty[- ]five|ten|twenty|forty|fifty|five', '(?:am|pm|a\\.m\\.|p\\.m\\.|in the (?:morning|afternoon|evening)|at night)', 'from', '(?:to|till|until|til)', "(?:o'?clock)", '(?:slept|napped|nap|sleep|asleep)', 'well|badly|yesterday|last|night|today|only', 'and|then|again|later|after that|also', 'yesterday'],
    es: ['una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce', 'y', 'media|cuarto|\\d{1,2}|cinco|diez|veinte|veinticinco', '(?:de|por) la (?:ma[ñn]ana|tarde|noche|madrugada)', '(?:de|desde) ?(?:las?)?', '(?:a|hasta) ?(?:las?)?', '(?:horas?|h)', '(?:durmi[óo]|siesta|sue[ñn]o)', 'bien|mal|ayer|hoy|esta|noche|anoche|por|la|solo', 'y|luego|despu[ée]s|otra vez|de nuevo|m[áa]s tarde|tambi[ée]n', 'ayer'],
    fr: ['une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|minuit|midi', 'et', 'demie?|quart', '(?:du (?:matin|soir)|de l.apr[èe]s[- ]midi)', '(?:de|depuis)', "(?:[àa]|jusqu.[àa])", '(?:heures?|h)', '(?:dormi|sieste|dodo)', 'bien|mal|hier|soir|cette|nuit|la', 'et|puis|ensuite|encore|apr[èe]s|plus tard|aussi', 'hier'] }, O = {};
  for (const l in T) { const [w, a, mw, dp, from, to, hw, sl, fill, gap, yest] = T[l], H = `(?:\\d{1,2}(?:\\s?[:h.]\\s?\\d{2}(?!\\d))?|(?:${w})(?![\\p{L}]))(?:\\s?${hw}(?![\\p{L}]))?(?:\\s${a ? a + '\\s' : ''}(?:${mw})(?![\\p{L}\\d]))?(?:\\s?${dp})?`;
    O[l] = { r: new RegExp(`(?<![\\p{L}])${from}\\s?${H}\\s${to}\\s?${H}`, 'giu'), head: new RegExp(`(?<![\\p{L}])${sl}(?:\\s+(?:${fill}))*\\s*$`, 'iu'), gap: new RegExp(`^(?:[\\s,;.]|(?<![\\p{L}])(?:${gap})(?![\\p{L}]))+$`, 'iu'), after: new RegExp(`^\\s*(?:$|[.,;!?]|(?:${gap})(?![\\p{L}]))`, 'iu'), yest: new RegExp(`(?<![\\p{L}])(?:${yest})(?![\\p{L}])`, 'iu'), night: /noite|night|noche|nuit|soir/i }; }
  return O;
})();
function lgSpans(text) {
  const X = LG_SPANS[typeof LANG === 'string' ? LANG : 'pt'] || LG_SPANS.pt; if (!/\d|\p{L}/u.test(text)) return text; X.r.lastIndex = 0; const M = [...text.matchAll(X.r)]; if (M.length < 2) return text;
  let out = '', at = 0, head = ''; for (let i = 0; i < M.length; i++) {
    const m = M[i], a = m.index, p = M[i - 1], h = X.head.exec(text.slice(0, a)), mid = p ? text.slice(p.index + p[0].length, a) : '';
    if (h) { const s = text.slice(Math.max(text.lastIndexOf('.', a), 0), a), v = h[0].trim().split(/\s+/)[0]; head = X.yest.test(s) && !X.night.test(s) ? v + ' ' + X.yest.exec(s)[0] : v; continue; }
    if (!head || !X.gap.test(mid) || !X.after.test(text.slice(a + m[0].length))) { head = ''; continue; }
    out += text.slice(at, a) + head + ' '; at = a;
  }
  return out + text.slice(at);
}
// Noon and midnight: no morning or afternoon to choose.
function lgFixed(h, w, now, day) {
  const L = lgL(), mi = !w ? 0 : L.half.test(w) ? 30 : L.quarter.test(w) ? 15 : +w || 0, on = day != null ? day : now;
  let t = lgMk(on, 0, h, mi); lgFixed.fut = false; if (day == null && t > now + 5 * 60e3) { t = lgMk(on, -1, h, mi); lgFixed.fut = lgFarBack(t, now); } return t;
}
// English clock words to digits: "half past 3" → "3:30", "quarter to 4" → "3:45", "3 oh 5" → "3:05", "3pm" → "3 pm".
function lgEnClock(n) {
  return n.replace(/\b(\d{1,2}) ?(am|pm)\b/g, '$1 $2').replace(/\bhalf past (\d{1,2})\b/g, '$1:30').replace(/\b(?:a )?quarter past (\d{1,2})\b/g, '$1:15').replace(/\b(?:a )?quarter to (\d{1,2})\b/g, (m, h) => `${(+h + 11) % 12 || 12}:45`).replace(/\b(\d{1,2}) oh (\d)\b/g, '$1:0$2').replace(/\b(\d{1,2}) o ?clock\b/g, '$1');
}
// The time said in a clause, and where it was (so a time said before the first action counts for the next ones).
function lgTime(L, n, now, raw) { const t = lgTime0(L, n, now, raw); if (t.day != null) t.n = t.n.replace(/\b(?:zz|anoche)\b/g, ' ').replace(/\s+/g, ' ').trim(); return t; }
function lgTime0(L, n, now, raw) {
  // "esteve rabugento a tarde toda", "all afternoon", "toute la matinée", "toda la tarde": how long a state lasted, not the part of the day of a time
  n = String(n).replace(/\b(?:(?:a|na|toda a|durante a|pela) (?:tarde|manha|noite|madrugada) (?:toda|inteira)|toda a (?:tarde|manha|noite|madrugada)|all (?:the )?(?:afternoon|morning|evening|night)(?: long)?|toda la (?:tarde|manana|noche)|la (?:tarde|manana|noche) entera|toute la (?:journee|matinee|soiree|nuit|apres-midi))\b/g, m => m.replace(/tarde|manha|noite|madrugada|afternoon|morning|evening|night|manana|noche|journee|matinee|soiree|nuit|apres-midi/, 'zz')); // (same words, so the places of the words stay)
  const dy = lgDay(L, n, now), day = dy ? dy.day : null; let m; const out = { n, at: -1, day }; if (dy) { out.n = n = n.slice(0, dy.at) + dy.w.replace(/[a-z0-9-]+/g, w => LG_NIGHT.test(w) ? w : 'zz') + n.slice(dy.at + dy.w.length); }
  const cut = (x, i) => { out.at = i != null ? i : n.search(x); out.cl = typeof x === 'string' ? x.length : 0; out.n = (i != null && out.n.startsWith(x, i) ? out.n.slice(0, i) + ' ' + out.n.slice(i + x.length) : out.n.replace(x, ' ')).replace(/\s+/g, ' ').trim(); }; // (where it was found: "mamada 10 minutos a 1" has an "a 1" before)
  // "extraí das duas às 23h50": "das duas" is both breasts; a range only right after them when it is short ("das 2 às 2 e 10")
  // test version: a short span (at most 2 hours, "mamou das 2 às 2 e 10") is always a span, the side is never guessed from it
  if ((m = L.range.exec(n)) && !(/^(?:das|dos) 2 /.test(m[0]) && (m[2] == null && m[3] == null && !(r => r && r[1] - r[0] <= 2 * 3600e3)(lgRange(L, n, m, now, day)) || !(typeof NB_ON === 'function' && NB_ON() && (r => r && r[1] - r[0] <= 2 * 3600e3)(lgRange(L, n, m, now, day))) && new RegExp('(?:bomba|mamas?|peitos?|maminhas?|lados?|tirei|mamou|extrai) ' + m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(n)) && (L.pump.test(n) || L.breast.test(n) || /\btirei\b/.test(n)))) { const r = lgRange(L, n, m, now, day); if (r) { cut(m[0], m.index); out.ts = r[0]; out.end = r[1]; return out; } }
  if ((m = L.ago.exec(n))) { const v = lgNum(m[1]) || (/^(an?|one|uma|um|una|un|une)$/.test(m[1]) ? 1 : 0); if (v > 0) { cut(m[0], m.index); out.ts = now - v * (/^h/.test(m[2]) ? 3600e3 : 60e3); if (/^h/.test(m[2]) && v >= 10) out.fut = 1; return out; } } // ("há 15 horas" is seldom said: shown in yellow, to confirm)
  if ((m = L.vague.exec(n))) { cut(m[0], m.index); out.vague = 1; }
  const end12 = k => { const x = /\b(ate|until|till|hasta|jusqu)(?: (?:a|ao|as|la|las|el))?$/.exec(out.n.slice(0, k).trim()); if (x) { out.until = 1; out.n = (out.n.slice(0, x.index) + ' ' + out.n.slice(k)).replace(/\s+/g, ' ').trim(); } };
  if ((m = L.noon.exec(out.n))) { end12(m.index); const mi = m[1] && !/pouco|quelques|pico/.test(m[1]) ? m[1] : null; cut(m[0], m.index); out.ts = lgFixed(12, mi, now, day); if (lgFixed.fut) out.fut = 1; return out; }
  if ((m = L.midn.exec(out.n))) { end12(m.index); const mi = m[1] && !/pouco|quelques|pico/.test(m[1]) ? m[1] : null; cut(m[0], m.index); out.ts = lgFixed(0, mi, now, day); if (lgFixed.fut) out.fut = 1; return out; }
  // "slept 2 hours until 11am", "dormido desde las 2", "il dort depuis 14h": the end or the start of a sleep, or of what is told with its length
  const s = out.n, su = LG_SINCE.exec(s), as = L === LG.fr ? 'a ' : L === LG.es ? 'a las ' : L === LG.en ? 'at ' : 'as ';
  if (su && (L.slept.test(s) || L.asleep.test(s) || lgDur(L, s.slice(0, su.index)).ms) && !(L === LG.fr && su[1] === 'depuis' && /^(\d) ?(?:h|heures?)(?! ?\d)/.test(s.slice(su.index + su[0].length)))) { // ("dort depuis 2h" is how long)
    const s2 = as + s.slice(su.index + su[0].length), m2 = L.at.exec(s2);
    if (m2 && m2.index === 0) { const t = lgClock(L, s, m2[1], m2[2], m2[3], now, day), len = su[0].length + m2[0].length - as.length;
      if (t != null) { const fut = lgClock.fut; out.at = su.index; out.cl = len; out.n = (s.slice(0, su.index) + (LG_UNTIL.test(su[1]) ? ' ' : su[1] + ' ') + s.slice(su.index + len)).replace(/\s+/g, ' ').trim(); out.ts = t; if (fut) out.fut = 1; out.clk = 1; if (lgClock.fixed) out.fx = 1; else if (day != null) out.half = 1; if (LG_UNTIL.test(su[1])) out.until = 1; return out; } }
  }
  if ((m = L.at.exec(s)) || (m = /\b(\d{1,2})\s?[:h]\s?(\d{2})\b()/.exec(s))) {
    const t = lgClock(L, s, m[1], m[2], m[3], now, day);
    if (t != null) {
      const fut = lgClock.fut, before = s.slice(0, m.index).trim().split(' ').pop();
      cut(m[0], m.index); out.ts = t; if (fut) out.fut = 1; out.clk = 1; if (lgClock.fixed) out.fx = 1; else if (day != null) out.half = 1;
      if (LG_UNTIL.test(before || '')) { out.until = 1; out.n = out.n.replace(new RegExp('\\b' + before + '\\b'), ' ').replace(/\s+/g, ' ').trim(); } // "dormiu até às 9": the end
      return out;
    }
  }
  // "depois de mamar", "after his bottle": the time of that other action, not a new one
  if ((m = LG_AFTER.exec(s)) && lgKindW(L, m[2])) { cut(m[0], m.index); out.rel = lgKindW(L, m[2]); return out; }
  if (day != null) { out.ts = day; out.at = dy.at; out.dayOnly = 1; return out; }
  // "fez cocó castanho Às": a word for a clock time and no number after it (the number was lost in the dictation)
  if (raw && LG_NONUM[lgLc(L)] && LG_NONUM[lgLc(L)].test(raw)) out.nonum = 1;
  return out;
}
const LG_SINCE = /\b(ate|until|till|hasta|jusqu|since|desde|depuis) (?:as |las? |a )?(?=\d)/;
const LG_UNTIL = /^(ate|until|till|hasta|jusqu)$/, LG_EACH = /\b(cada|cada (?:lado|mama|maminha|peito|peitinho|seio|uno|una|pecho|teta)|each|(?:each|per|a|every) (?:side|breast)|chacun|chacune|(?:chaque|par) (?:cotes?|seins?))\b/;
const LG_AFTER = /\b()apos_([a-z]+)/;
// "depois de mamar": one piece, a time and not an action of its own
const LG_AFTER_RAW = /(^|[\s,;])(depois d[aoe]s?|ap[oó]s(?: o| a)?|after(?: the| his| her| a| he| she)?|despu[eé]s de(?: la| el)?|apr[eè]s(?: la| le| l'| sa| son)?)\s+(\p{L}+)/giu;
const lgAfter = (L, t) => String(t || '').replace(LG_AFTER_RAW, (m, a, h, w) => lgKindW(L, lgNorm(w)) ? a + 'apos_' + lgNorm(w) : m);
const LG_NONUM = { pt: /(^|\s)(?:[aA]s\s*[,.;]?\s*$|(às|Às|pelas|Pelas|por volta das?)(?=\s*$|[\s,.;]+(?!\d|uma\b|duas\b|tr[eê]s\b|quatro\b|cinco\b|seis\b|sete\b|oito\b|nove\b|dez\b|onze\b|doze\b|treze\b|catorze\b|quinze\b|dezasseis\b|dezesseis\b|dezassete\b|dezessete\b|dezoito\b|dezanove\b|dezenove\b|vinte\b|meia|vezes\b|horas\b)\S))/, en: /(^|\s)at\s*[,.;]?\s*$/i, es: /(^|\s)a las(?=\s*$|[\s,.;]+(?!\d|una\b|dos\b|tres\b|cuatro\b|cinco\b|seis\b|siete\b|ocho\b|nueve\b|diez\b|once\b|doce\b)\S)/i, fr: /(^|\s)vers\s*[,.;]?\s*$/i };
// A duration said in the clause, in ms ("15 min", "2 horas", "1 hora e 20", "hora e meia" already turned into minutes).
function lgDur(L, n) {
  // "tirei 50 ml há 2 horas": a time ago is never how long it lasted (test version)
  if (typeof NB_ON === 'function' && NB_ON()) n = n.replace(/(^|\s)(ha|faz|hace|il y a)\s+(\d+(?:p\d+)?|uma?|una?|une|meia|media)\s+(e meia\s+|y media\s+|et demie\s+)?(horas?|hours?|heures?|h|min|minutos?|minutes?|mins?)\b|\b(\d+(?:p\d+)?|an?|one)\s+(hours?|h|min|minutes?|mins?)\s+(and a half\s+)?ago\b/g, ' ');
  let ms = 0, m, rest = n;
  // "às 18 horas … 15 min": hours after "às"/"at"/"a las"/"vers" are the clock's, never a duration
  if ((m = L.durH.exec(rest)) && !/(^|\s)(as|às|pelas|das|at|around|by|a las|las|hacia|sobre|a|à|vers|aux)(\s+\d+)?\s+$/i.test(rest.slice(0, m.index))) { ms += lgNum(m[1]) * 3600e3; if (m[2]) ms += /^\d/.test(m[2]) ? +m[2] * 60e3 : 1800e3; rest = rest.replace(m[0], ' '); }
  if ((m = L.durMin.exec(rest))) { ms += lgNum(m[1]) * 60e3; rest = rest.replace(m[0], ' '); }
  return { ms, rest };
}
// The words of the phrase cut into actions: at separators, at "e depois"/"then", and before a new action word
// ("mamou na esquerda fez cocó", with nothing in between). Each clause keeps its words as said and accent-free.
// The kind of action a word (or two or three words) names, or null; kept with the language's word lists.
function lgKindW(L, f) {
  const KO = L._kind || (L._kind = new Map()); let v = KO.get(f);
  if (v === undefined) { v = lgKindW0(L, f); if (KO.size > 20000) KO.clear(); KO.set(f, v); }
  return v;
}
function lgKindW0(L, f) { const x = ' ' + f + ' '; return /^ (tirei|extrai|tire|saque|extraje|pumped|expressed) $/.test(x) ? 'pump' : L.temp.test(x) ? 'temp' : L.nappy.test(x) || L.wet.test(x) || L.dirty.test(x) ? 'nappy' : L.bottle.test(x) ? 'bottle' : L.bath.test(x) ? 'bath' : L.slept.test(x) || L.asleep.test(x) ? 'sleep' : L.breast.test(x) ? 'breast' : L.woke.test(x) ? 'woke' : L.tummy.test(x) ? 'tummy' : L.pump.test(x) ? 'pump' : L.med.test(x) ? 'med' : L.solid.test(x) ? 'solid' : L.sym.test(x) ? 'sym' : L.weight.test(x) ? 'weight' : L.len.test(x) ? 'height' : null; };
// The words of the language's lists, for mending what the recogniser glued, split or heard a little wrong.
function lgVoc(L) {
  if (L._voc) return L._voc;
  const all = new Set(), act = new Set(), stems = [], multi = new Set();
  const read = re => { const src = re.source.replace(/\\w\*|\\w\+/g, '§').replace(/\\[a-zA-Z]/g, ' ');
    for (const alt of src.split(/[|()]/)) if (/^[a-z]+( [a-z]+)+$/.test(alt.trim())) for (const w of alt.trim().split(' ')) if (w.length >= 5) multi.add(w);
    for (const m of src.matchAll(/[a-z]{2,}(§|\?)?/g)) { const w = m[1] ? m[0].slice(0, -1) : m[0]; if (m[1] === '§') { if (w.length >= 4) stems.push(w); continue; } all.add(w); if (m[1] === '?') all.add(w.slice(0, -1)); } };
  const walk = o => { for (const k in o) { const v = o[k]; if (v instanceof RegExp) read(v); else if (v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Map) && k[0] !== '_') walk(v); } };
  walk(L);
  // meals are names, not a verb heard wrong ("ao almoço" is not "almoçou")
  for (const w of 'almoco jantar lanche merenda ceia almuerzo cena merienda desayuno dejeuner diner gouter lunch dinner breakfast snack papai papi papy padre madre mama mamae mamas mamain mamita maman mommy'.split(' ')) all.add(w);
  // (short names of medicines are understood when said, but no other word is taken for one heard wrong: "feito" is not "ferro")
  for (const w of all) if (w.length >= 4 && !/^(ferro|hierro|iron|zinco)$/.test(w) && lgKindW(L, w)) act.add(w);
  for (const w of multi) act.add(w);
  return L._voc = { all, act: [...act], stems };
}
const lgLc = L => L === LG.en ? 'en' : L === LG.es ? 'es' : L === LG.fr ? 'fr' : 'pt';
// the end of a word that is a little word glued to it: "souriil", "sorriuas"
const lgGlued = (L, rest) => { const F = typeof VF_FUN === 'object' ? VF_FUN[lgLc(L)] : null; return !!F && rest.length >= 2 && (F.has(rest) || F.has(rest.slice(1)) && rest.length === 3); };
const lgKnown = (L, w) => { const V = lgVoc(L); return w.length < 3 || typeof VF_PLAIN === 'object' && VF_PLAIN[lgLc(L)].has(w) || L === LG.pt && typeof FALA_COMUNS === 'object' && (FALA_COMUNS.has(w) || /^[a-z]{4,}z?inh[oa]s?$/.test(w)) || /\d/.test(w) || typeof NLU_NUM === 'object' && NLU_NUM[lgLc(L)] && NLU_NUM[lgLc(L)].w[w] != null || V.all.has(w) || w.length >= 6 && lgLc(L) !== "en" && [w.slice(0, /[aeo]s$/.test(w) ? -2 : -1)].some(s => /[aeo]s?$/.test(w) && V.all.has(s) && !V.act.includes(s) && !lgKindW(L, s)) || V.stems.some(s => w.startsWith(s) && w.length - s.length <= 3 && !lgGlued(L, w.slice(s.length))) || !!lgKindW(L, w) || w.length >= 6 && typeof nluVocab === 'function' && nluVocab().words.has(w); };
// "tomoubanho" → "tomou banho", "ac ordou" → "acordou", "acordouordou" → "acordou", "mamô" → "mamou": only words that are not known, and only towards an action word.
// n words said twice in a row from W[i]: two actions when each has its own time before and after, or "outra vez" comes after the second
function lgTwoActs(L, W, i, n) {
  const N2 = W.map(x => lgNorm(x).replace(/[.,;?!]+$/, '')), one = N2.slice(i, i + n); if (one.some(x => /\d/.test(x)) || !one.some(x => lgKindW(L, x)) || LG_AGAIN_PROOF.test(' ' + one.join(' ') + ' ')) return false;
  const end = W.findIndex((x, q) => q >= i + 2 * n - 1 && /[.;?!]$/.test(x)), rest = ' ' + N2.slice(i + 2 * n, Math.min(end < 0 ? W.length : end + 1, i + 2 * n + 12)).join(' ') + ' ', bef = N2.slice(Math.max(0, i - 4), i).join(' ');
  if (LG_AGAIN_PROOF.test(rest)) return true; if (/[.;?!,]$/.test(W[i - 1] || '')) return false;
  const tm = /(?:^| )(?:ha|as|pelas|at|about|a las|hace|il y a|vers) (?:\d|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|meia|half|an?|media|une?) ?/;
  return tm.test(' ' + bef + ' ') && /(?:horas?|h|min\w*|\d|hours?|ago|heures?|meia|quarto|uma|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze)$/.test(bef) && tm.test(rest);
}
function lgRepair(text, L, again) {
  const V = lgVoc(L), toks = String(text || '').split(/(\s+)/), out = [];
  const bare = t => lgNorm(t).replace(/[^a-z-]/g, ''), plain = t => /^[\p{L}-]+$/u.test(t);
  const near = w => { if (w.length === 4) return V.act.find(c => c.length === 5 && c.startsWith(w)) || null; if (w.length < 5 || typeof nluDist !== 'function') return null; const max = w.length >= 8 ? 2 : 1; let best = null, bd = max + 1, tie = false;
    for (const c of V.act) { if (c[0] !== w[0] || Math.abs(c.length - w.length) > max) continue; const d = nluDist(w, c, max); if (d < bd) { bd = d; best = c; tie = false; } else if (d === bd && best && c.slice(0, 4) !== best.slice(0, 4)) tie = true; }
    if (!best && /ss/.test(w) && V.act.includes(w.replace(/ss/g, 'c'))) return w.replace(/ss/g, 'c'); // "brussos": the ç heard as ss
    if (!best && typeof nluKey === 'function') { const k = nluKey(w, lc); if (k.length >= 4) { const hit = V.act.filter(c => c[0] === w[0] && Math.abs(c.length - w.length) <= 2 && nluKey(c, lc) === k); if (hit.length === 1) return hit[0]; } }
    return best && !tie ? best : null; };
  const lc = L === LG.en ? 'en' : L === LG.es ? 'es' : L === LG.fr ? 'fr' : 'pt', M = L._rep || (L._rep = new Map()), FUN = typeof VF_FUN === 'object' ? VF_FUN[lc] : null, DOM = typeof VF_DOM === 'object' ? VF_DOM[lc] : null;
  // a word known in any list, a little word or a hesitation ("tipo", "pronto", "hum")
  const kn = x => FUN && FUN.has(x) || V.all.has(x) || DOM && DOM.has(x) || V.stems.some(st => x.startsWith(st)) || /^(tipo|pronto|hum|ahn|uh|um|er|like|genre|euh|bah|pues|bueno|depois|tambem|entao|then|also|puis|aussi|ensuite|luego|despues|tambien)$/.test(x) || x.length >= 3 && typeof nluVocab === 'function' && nluVocab().words.has(x);
  const NUMW = typeof NLU_NUM === 'object' && NLU_NUM[lc] ? NLU_NUM[lc].w : {}, HES = LG_HESL[lc];
  // "eightam", "elevenforty", "eightum": numbers glued together or to am, pm or a hesitation
  const numLike = x => NUMW[x] != null || [...Array(Math.max(0, x.length - 3)).keys()].some(q => { const a = x.slice(0, q + 2), b = x.slice(q + 2); return NUMW[a] != null && (NUMW[b] != null || /^(am|pm)$/.test(b) || HES.test(b)); });
  const fix1 = w => { // one unknown word: glued to another, repeated, or a little wrong
    let v = M.get(w); if (v !== undefined) return v;
    if (LG_ML_TIMEP.test(w)) return null; // "depuis" is a word, never "de" and "puis"
    v = null;
    if (w.length >= 5 && typeof snSignWord === 'function' && snSignWord(w, lc) && !lgKindW(L, w)) { M.set(w, null); return null; } /* ("áspera", "choraminga": a sign, and never "pera" nor "manga") */
    // "deidei", "temtem": a word said twice without a pause
    { const h = w.length / 2; if (w.length >= 6 && w.length % 2 === 0 && w.slice(0, h) === w.slice(h) && lgKnown(L, w.slice(0, h))) v = w.slice(0, h); }
    // two known words glued: the cut where both halves are words, one of them an action ("slepter", "minsdrank") or a little word ("ateleven" is "at eleven", not "ate leven")
    const word = DOM && DOM.has(w) || typeof nluVocab === 'function' && nluVocab().words.has(w); // a real word ("tempo") is not cut
    if (!v && !word) { const MAP = typeof VF_MAP === 'object' && VF_MAP[lc] || {}, K = x => x.length >= 2 && (kn(x) || V.all.has(x) || numLike(x) || LG_UNIT.test(x) || HES.test(x) || MAP[x] != null || !!lgKindW(L, x)), small = x => FUN && FUN.has(x) || HES.test(x) || numLike(x) || MAP[x] != null && / /.test(MAP[x]), act = (x, o) => !!lgKindW(L, x) && (x.length >= 4 && (V.all.has(x) || V.stems.some(st => x.startsWith(st))) || small(o));
      let best = null, bs = 0; for (let p = 2; p <= w.length - 2; p++) { const a = w.slice(0, p), b = w.slice(p); if (!K(a) || !K(b)) continue; const sc = (act(a, b) || act(b, a) ? 2 : 0) + (small(a) || small(b) ? 1 : 0) + (LG_UNIT.test(a) || LG_UNIT.test(b) ? 2 : 0); if (sc > bs || sc === bs && sc && best && Math.min(a.length, b.length) > Math.min(...best.map(x => x.length))) { bs = sc; best = [a, b]; } }
      if (best && bs >= 1) v = best.filter(x => !HES.test(x)).join(' '); }
    if (!v) for (const c of V.act) if (w.length > c.length + 1 && w.startsWith(c)) { const r = w.slice(c.length); if (r.length >= 3 && (c.endsWith(r) || c === r)) { v = c; break; } if (r.length >= 2 && (r.length >= 3 ? lgKnown(L, r) || kn(r) : V.all.has(r))) { v = c + ' ' + r; break; } }
    if (!v) for (let p = 2; p <= w.length - 2; p++) { const a = w.slice(0, p), b = w.slice(p); if (V.all.has(a) && V.all.has(b) && lgKindW(L, a + ' ' + b)) { v = a + ' ' + b; break; } }
    if (!v) for (let p = w.length - 4; p >= 2; p--) { const a = w.slice(0, p), b = w.slice(p); if (b.length >= 4 && lgKindW(L, b) && V.all.has(b) && (a.length >= 3 && (lgKnown(L, a) || kn(a) || b.length >= 6 && a.length >= 4) || a.length === 2 && V.all.has(a))) { v = a + ' ' + b; break; } }
    if (!v) for (let p = 3; p <= w.length - 3; p++) { const a = w.slice(0, p), b = w.slice(p); if (lgKindW(L, a) && V.all.has(a) && b.length >= 3) { v = a + ' ' + (lgKnown(L, b) ? b : (b.length >= 5 ? fix1(b) : null) || near(b) || b); break; } }
    // a small word or a hesitation glued to another: "surle", "tempssur", "estparti", "prisson", "lebah", "etesur"
    if (!v && FUN && !(DOM && DOM.has(w)) && !(typeof nluVocab === 'function' && nluVocab().words.has(w))) for (let p = w.length - 2; p >= 2; p--) { const a = w.slice(0, p), b = w.slice(p);
      if ((FUN.has(a) || FUN.has(b) || (V.all.has(a) || V.all.has(b)) && b.length >= 3) && kn(a) && kn(b)) { v = [a, b].filter(x => !HES.test(x)).join(' '); break; } }
    // an action word with the article that follows glued on: "mudeia fralda", "deio biberão", "changedthe"
    if (!v && !word) { const m = /^(.{4,}?)(a|o|as|os|the|la|le|el|les|los|um|uma|un|une)$/.exec(w); if (m && V.all.has(m[1]) && lgKindW(L, m[1])) v = m[1] + ' ' + m[2]; }
    if (!v && w.length >= 5 && !(typeof nluVocab === 'function' && nluVocab().words.has(w))) v = near(w);
    // a word and an action word heard a little wrong: "nosenursd", "puistetere"
    if (!v && !word && w.length >= 8) for (let p = 3; p <= w.length - 5; p++) { const a = w.slice(0, p), b = w.slice(p); if ((kn(a) || V.all.has(a)) && !lgKindW(L, b)) { const c = near(b); if (c) { v = a + ' ' + c; break; } } }
    if (M.size > 5000) M.clear(); M.set(w, v); return v;
  };
  const words = toks.filter((t, i) => i % 2 === 0);
  // "tempera temperatura": a word started and said again whole
  for (let i = words.length - 2; i >= 0; i--) { const a = bare(words[i]), b = bare(words[i + 1]); if (a.length >= 4 && b.length > a.length && b.startsWith(a) && !lgKnown(L, a)) words.splice(i, 1); }
  for (let i = 0; i < words.length; i++) {
    const t = words[i], f = bare(t);
    const unk = plain(t) && f && !lgKnown(L, f);
    const hesNext = words[i + 2] && /^(tipo|e|eh|ahn|hum|uh|um|er|euh|bah|genre|like|este)$/.test(bare(words[i + 1]) || '') && plain(words[i + 2]);
    if (!plain(t) || !f || !unk && !(f.length <= 3 && words[i + 1] && (!lgKnown(L, bare(words[i + 1])) || hesNext))) { out.push(t); continue; }
    // pieces of one word: "ac ordou", "bib erao", "adorm eceu", "pi pi", "faitpi pi"; a word that mends on its own is not joined
    const short = x => bare(x).length <= 3, alone = unk ? fix1(f) : null;
    let joined = null;
    if (!alone || alone.length * 2 === f.length && f === alone + alone || words[i + 1] && plain(words[i + 1]) && !lgKnown(L, bare(words[i + 1])) && !fix1(bare(words[i + 1]))) for (const k of [2, 3]) {
      const part = words.slice(i, i + k);
      if (part.length < k || k === 3 && part.filter(x => lgKnown(L, bare(x))).length > 1 || !part.every(x => plain(x) && (!lgKnown(L, bare(x)) || short(x))) || !part.some(x => !lgKnown(L, bare(x)) || short(x) && !lgKindW(L, bare(x)))) continue;
      if (!short(part[0]) && part.some(x => bare(x).length > 12)) continue;
      if (FUN && bare(part[0]).length >= 4 && FUN.has(bare(part[k - 1])) && !lgKindW(L, part.map(bare).join(''))) continue; // "batata doce e": not "dose"
      if (FUN && part.slice(1).some(x => bare(x).length >= 3 && FUN.has(bare(x)))) continue; // "napi with poo": a little word is not a piece
      if (FUN && FUN.has(bare(part[0])) && (r1 => r1.length >= 5 && (fix1(r1) || lgKindW(L, r1)))(part.slice(1).map(bare).join(''))) continue; // "a pootemperature": the little word stays apart
      const p0 = bare(part[0]), h0 = p0.length >= 6 && p0.length % 2 === 0 && p0.slice(0, p0.length / 2) === p0.slice(p0.length / 2) ? p0.slice(0, p0.length / 2) : p0; // "temtem peratura"
      const j = h0 + part.slice(1).map(bare).join(''); if (j.length < 4) continue;
      const r0 = j.length >= 5 && !part.every(short) ? fix1(j) : null, r = r0 && lgKindW(L, r0) ? r0 : lgKindW(L, j) ? j : null;
      if (r) { joined = [k, r]; break; }
    }
    // a hesitation in the middle of a word: "ma tipo mou", "ador tipo meceu", "adorme tipo ceu"
    if (!joined && words[i + 2] && /^(tipo|e|é|eh|ahn|hum|uh|um|er|euh|bah|genre|like|este)$/.test(bare(words[i + 1]) || words[i + 1]) && plain(words[i + 2]) && (unk || short(t)) && (!lgKnown(L, bare(words[i + 2])) || short(words[i + 2]))) {
      const j = f + bare(words[i + 2]); if (lgKindW(L, j) && (V.all.has(j) || V.stems.some(st => j.startsWith(st)))) joined = [3, j]; else { const r0 = j.length >= 7 ? fix1(j) : null; if (r0 && (lgKindW(L, r0) || lgKindW(L, r0.split(' ')[0]))) joined = [3, r0]; } }
    if (joined) { out.push(joined[1]); i += joined[0] - 1; continue; }
    if (!unk) { out.push(t); continue; }
    const raw = t.normalize('NFC'), r = alone || (f.length === 4 && /[^\x00-\x7f]/.test(raw) ? near(f) : null);
    // keep the letters as written ("jantoumaçã" → "jantou maçã") when the mended word is the same word cut in two
    if (r && r.includes(' ') && r.replace(' ', '') === f && raw.length === f.length) { const p = r.indexOf(' '); out.push(raw.slice(0, p) + ' ' + raw.slice(p)); }
    else out.push(r || t);
  }
  let res = out.join(' ');
  if (res !== text && !again) res = lgRepair(res, L, 1);
  // "jantousopa jantousopa" became "jantou sopa jantou sopa": the same words twice in a row, once
  if (!again) { const W = res.split(' '), F = W.map(bare); for (let i = W.length - 2; i > 0; i--) if (/^(tipo|like|genre|pronto|este|bah|ben|euh)$/.test(F[i])) { const ph = [[F[i - 1], F[i + 1]], [F[i - 2], F[i - 1], F[i + 1]], [F[i - 1], F[i + 1], F[i + 2]]].filter(x => x.every(Boolean)).map(x => x.join(' ')); if (ph.some(x => lgKindW(L, x)) && !ph.some(x => lgKindW(L, x.split(' ')[0]) || lgKindW(L, x.split(' ').slice(-1)[0]))) { W.splice(i, 1); F.splice(i, 1); } } res = W.join(' '); }
  if (!again) res = res.replace(new RegExp('(^| )(\\S+) (?:' + HES.source.replace(/^\^\(|\)\$$/g, '') + '|tipo|genre|like|este|pronto|é) \\2(?= |$)', 'gi'), '$1$2');
  // a repeat needs a real word: "5 e 5 e" is a time
  if (!again) { const W = res.split(' '), F = W.map(bare); for (let n = 3; n >= 1; n--) for (let i = 0; i + 2 * n <= W.length; i++) { let same = true; for (let q = 0; q < n; q++) if (!W[i + q] || lgNorm(W[i + q]) !== lgNorm(W[i + n + q]) || !(n > 1 ? /^[a-z0-9.,-]+$/ : /^[a-z-]+$/).test(lgNorm(W[i + q]))) { same = false; break; } if (same && n > 1 && !W.slice(i, i + n).some(x => /^[a-z-]{3,}$/.test(lgNorm(x)) && !(FUN && FUN.has(lgNorm(x))))) same = false; if (same && W.slice(i, i + n).some(x => /^\d/.test(x)) && (/^(e|and|y|et)$/i.test(W[i + 2 * n] || '') && /^\d|^(meia|um|quarto|half|quart|media|cuarto|demie?)$/i.test(lgNorm(W[i + 2 * n + 1] || '')) || /^\d{1,2}$/.test(W[i + 2 * n] || '') && /^(heures?|h|horas?|hours?)$/i.test(lgNorm(W[i + n - 1])))) same = false; // "pelas 3 pelas 3 e 45": two times, not one said twice
      if (same && n > 1 && W.slice(i, i + n).some(x => /^\d/.test(x)) && /^(e|and|y|et)$/i.test(W[i + n - 1]) && /^\d|^(meia|um|quarto|half|quart|media|cuarto|demie?)$/i.test(lgNorm(W[i + 2 * n] || ''))) same = false; // "pelas 8 e pelas 8 e 10"
      if (same && n > 1 && W.slice(i, i + n).some(x => /^\d/.test(x)) && W[i + 2 * n] && lgKindW(L, lgNorm(W[i + 2 * n]))) same = false; // "há 20 minutos há 20 minutos extraí": the same time for two actions
      // "há 2 horas fez xixi fez xixi e cocó há hora e meia", "tossiu muito tossiu muito às 5 de novo": each with its own time, or "outra vez" after the second: two
      if (same && n > 1 && lgTwoActs(L, W, i, n)) { same = false; if (!/[.;?!,]$/.test(W[i + n - 1])) W[i + n - 1] += '.'; }
      if (same) { W.splice(i + n, n); F.splice(i + n, n); i--; } } res = W.join(' '); }
  // "poo pooped", "pee peed", "xixi xixizinho": a word said again at once as another form of itself (a stammer), never a second action
  if (!again) { const W = res.split(' '); for (let i = W.length - 2; i >= 0; i--) { const a = lgNorm(W[i]), b = lgNorm(W[i + 1]); if (a.length >= 3 && b !== a && b.startsWith(a) && /^[a-z]+$/.test(a + b) && (L.dirty.test(a) && L.dirty.test(b) || L.wet.test(a) && L.wet.test(b))) W.splice(i, 1); } res = W.join(' '); }
  return res;
}
const LG_STATIVE = /^(tinha|tem|estava|esta|era|ficou|was|is|had|has|tenia|tiene|estaba|era|avait|etait|est|a|il|elle|on|je|j)$/;
const LG_AGAIN = / (outra vez|de novo|novamente|again|once more|otra vez|de nuevo|encore|a nouveau|de nouveau) /;
// What sorts of value a part of a phrase says, and where its first one is: amounts with their unit ("120 ml", "5 gotas",
// "100 g"; a bare number after a part that had one is of the same unit), temperatures, colours and times (time: the
// words of each time, so a number of the clock is never taken for an amount).
const LG_U = [['vol', /^(ml|mililitros|millilitres|milliliters|milliliter|mls|oz|onca|ounces?|onzas?)$/], ['g', /^(g|gr|gramas?|grams?|gramos?|grammes?)$/], ['drop', /^(gotas?|drops?|gouttes?)$/], ['min', /^(min|mins|minutos?|minutes?|minute)$/], ['tab', /^(comprimidos?|tablets?|comprimes?|pastillas?|supositorios?|suppositoires?|suppositor\w*)$/], ['spoon', /^(colher\w*|spoons?|tablespoons?|teaspoons?|cucharad\w*|cuilleres?)$/]];
function lgSlots(L, P, unit) {
  const NW = typeof NLU_NUM === 'object' && NLU_NUM[lgLc(L)] ? NLU_NUM[lgLc(L)].w : {}, time = [], set = new Set(); let first = -1, u = null, bare = -1;
  const num = x => !!x && (/^\d/.test(x.f) || NW[x.f] != null), val = x => /^\d/.test(x.f) ? parseFloat(x.f.replace(/[,p]/, '.')) : NW[x.f];
  for (let k = 0; k < P.length; k++) if (lgTimeAt(L, P, k)) { time[k] = 1; let q = k + 1; while (q < P.length && !P[q].mj && (L === LG.en && q - k <= 3 && /^(half|quarter|past|to|a)$/.test(P[q].f) && P.slice(q, k + 5).some(x => /^(past|to)$/.test(x.f)) || num(P[q]) && !/[,p.]/.test(P[q].f) && val(P[q]) < 60 && !(P[q + 1] && LG_U.some(([, re]) => re.test(P[q + 1].f))) || !num(P[q]) && LG_TW.test(P[q].f) && !L.joiners.test(P[q].f) || L.joiners.test(P[q].f) && num(P[q - 1]) && P[q + 1] && (/^(meia|media|quarto|cuarto|quart|demie?|half)$/.test(P[q + 1].f) || num(P[q + 1]) && !/[,p.]/.test(P[q + 1].f) && val(P[q + 1]) < 60) && !(P[q + 2] && (LG_U.some(([, re]) => re.test(P[q + 2].f)) || PREP0.test(P[q + 2].f) || /^(graus|degrees|grados|degres)$/.test(P[q + 2].f) || /^(de|of|du|del)$/.test(P[q + 2].f) && P[q + 3] && L.med.test(' ' + P[q + 3].f + ' '))))) time[q++] = 1; set.add('t'); k = q - 1; }
  const at = k => { if (first < 0 || k < first) first = k; };
  for (let k = 0; k < P.length; k++) { if (time[k] || P[k].syn) continue; const x = P[k];
    if (num(x)) { const un = P[k + 1] && LG_U.find(([, re]) => re.test(P[k + 1].f)) || P[k + 2] && /^(de|of)$/.test(P[k + 1].f) && LG_U.find(([, re]) => re.test(P[k + 2].f)), v = val(x);
      if (un) { set.add('a:' + un[0]); u = u || un[0]; at(k); }
      else if (v >= 34 && v <= 43 && /[,p.]/.test(x.f) || P[k + 1] && /^(graus|degrees|grados|degres|c)$/.test(P[k + 1].f)) { set.add('c'); u = u || 'c'; at(k); }
      // a whole degree with the word of a temperature, or after one ("febre de 39 às 9 e 38 às 11")
      else if (v >= 35 && v <= 42 && !/[,p.]/.test(x.f) && !(P[k + 1] && num(P[k + 1])) && !(P[k - 1] && L.joiners.test(P[k - 1].f) && num(P[k - 2])) && (unit === 'c' || P.some(y => L.temp.test(' ' + y.f + ' ')))) { set.add('c'); u = u || 'c'; at(k); }
      // a bare number takes the unit of the part before only with something of its own: a side or a kind of milk
      // ("120 ml de materno e 30 de fórmula", "70 ml da esquerda e 50 da direita"); never "das duas" (both sides)
      // (not the minutes of a clock time: "5 y 40", "40 de la tarde")
      else if (unit && unit !== 'c' && !/^\d+(am|pm|h)$/.test(x.f) && !time[k - 1] && !(P[k + 1] && num(P[k + 1])) && !(P[k - 1] && L.joiners.test(P[k - 1].f) && num(P[k - 2])) && !P.slice(k + 1, k + 4).some(y => /^(manha|tarde|noite|madrugada|morning|afternoon|evening|night|am|pm|matin|soir|apres-midi|manana|noche|horas?|hours?|heures?|h)$/.test(y.f)) && P.some(y => [L.left, L.right].some(re => re.test(' ' + y.f + ' ')) || /^(materno|materna|maternel|maternelle|breastmilk|artificial|artificiel|formula|formule|po|polvo|poudre|extraido|extraida|tire|expressed|adaptado|infantile|infantil|leite|leche|lait|milk)$/.test(y.f) || L.med.test(' ' + y.f + ' ')) && !L.both.test(' ' + P.slice(Math.max(0, k - 2), k + 2).map(y => y.f).join(' ') + ' ')) { set.add('a:' + unit); at(k); if (bare < 0) bare = k; } continue; }
    if (Object.values(L.col).some(re => re.test(' ' + x.f + ' '))) { set.add('col'); at(k); } }
  return { set, time, first, unit: u, bare };
}
// "mamou 10 minutos na esquerda e 5 na direita": each length goes with the side said next to it, in its own part of the
// phrase (the parts are cut at "e"); null unless each side has exactly one
function lgSideMins(L, c) {
  const P = c.filter(x => !x.syn), sl = lgSlots(L, P), NW = typeof NLU_NUM === 'object' && NLU_NUM[lgLc(L)] ? NLU_NUM[lgLc(L)].w : {};
  const val = x => /^\d/.test(x.f) ? parseFloat(x.f.replace(/[,p]/, '.')) : NW[x.f], unitM = x => !!x && /^(min|mins|minutos?|minutes?|minute)$/.test(x.f);
  // "há 15 minutos", "15 minutes ago", "il y a 15 min": when, not for how long
  const ago = k => /^(ha|faz|hace|ago)$/.test((P[k - 1] || {}).f) || (P[k - 1] || {}).f === 'a' && (P[k - 2] || {}).f === 'y' || [1, 2].some(q => /^(ago|atras)$/.test((P[k + q] || {}).f));
  const durs = [], sides = []; let seg = 0; const segOf = [];
  for (let k = 0; k < P.length; k++) { if (L.joiners.test(P[k].f) && !sl.time[k]) seg++; segOf[k] = seg;
    const s = L.left.test(' ' + P[k].f + ' ') ? 'L' : L.right.test(' ' + P[k].f + ' ') ? 'R' : null; if (s) sides.push({ k, s });
    if (!sl.time[k] && !ago(k) && (/^\d/.test(P[k].f) || NW[P[k].f] != null) && (unitM(P[k + 1]) || unitM(P[k + 2]) && !/^\d/.test(P[k + 1].f))) durs.push({ k, v: val(P[k]), u: 1 }); }
  // ("mamou 12 na esquerda e 8 na direita": minutes, with no unit said)
  if (durs.length || P.some(x => L.breast.test(' ' + x.f + ' ')) && !P.some(x => LG_U.some(([, re]) => re.test(x.f)))) for (let k = 0; k < P.length; k++) if (!sl.time[k] && !ago(k) && (/^\d/.test(P[k].f) || NW[P[k].f] != null) && !durs.some(d => d.k === k) && !(P[k + 1] && LG_U.some(([, re]) => re.test(P[k + 1].f))) && val(P[k]) > 0 && val(P[k]) <= 90) durs.push({ k, v: val(P[k]) });
  if (durs.length !== 2 || !sides.some(x => x.s === 'L') || !sides.some(x => x.s === 'R') || sides.length !== 2) return null;
  let m = {}; for (const d of durs) { const own = sides.filter(x => segOf[x.k] === segOf[d.k]); if (own.length !== 1 || m[own[0].s] != null) { m = null; break; } m[own[0].s] = d.v; }
  // with no "e" between them ("10 min left side 5 min right side"): in the order said, each length with the side next to it
  if (!m) { const it = durs.map(d => ({ ...d, t: 'd' })).concat(sides.map(x => ({ ...x, t: 's' }))).sort((a, b) => a.k - b.k); if (it[0].t !== it[1].t && it[2].t !== it[3].t) /* also "left 12 minutes, 8 on the right" */ { m = {}; for (const q of [0, 2]) { const d = it[q].t === 'd' ? it[q] : it[q + 1], x = it[q].t === 's' ? it[q] : it[q + 1]; m[x.s] = d.v; } } else return null; }
  return m.L != null && m.R != null ? { lm: m.L, rm: m.R, first: sides[0].s } : null;
}
// a lone number next to these is ml; the unit words and the prepositions of a time
const LG_ML_CUE = /^(biberao|biberoes|biberon|biberones|biberons|mamadeira|mamadeiras|bottle|bottles|leite|leche|lait|milk|bebeu|bebe|bebi|beber|bebio|drank|drink|bu|bois|tomou|tomei|tomo|took|formula|formule|extracao|extraccion|extraction|extraido|extraida|expressed)$/;
const LG_ML_UNIT = /^(ml|mls|mililitros?|millilitres?|milliliters?|oz|onzas?|onces?|ounces?|g|gr|gramas?|grams?|gramos?|grammes?|kg|quilos?|kilos?|cm|mm|min|mins|minutos?|minutes?|h|hr|hrs|horas?|hours?|heures?|segundos?|seconds?|secondes?|graus?|degrees?|grados?|degres?|gotas?|drops?|gouttes?|comprimidos?|tablets?|pills?|colher\w*|spoons?|cuchara\w*|cuillere\w*|dias?|days?|jours?|semanas?|weeks?|semaines?|meses|mes|months?|mois|anos?|years?|ans?|vezes|times|veces|fois|por|percent|pour|cento)$/;
const LG_ML_OTHER = /^(febre|fever|fiebre|fievre|temperatura|temperature|temp|graus|degrees|grados|degres|peso|pesa|pesava|weight|weighs|poids|pese|kg|quilos?|kilos?|altura|comprimento|height|length|longitud|taille|mede|mesure|cm|dose|doses|gotas?|drops?|gouttes?)$/;
const LG_ML_TIMEP = /^(as|a|pelas|pela|ate|at|around|about|by|vers|las|la|hacia|sobre|des|desde|from|das|until|till|to|until|depuis|jusqu|entre|between|past|after|quarter|half|apres)$/; // ("quarter past 12", "half past 12": the number is the hour)
function lgClauses(text, L, talk) {
  const spaced = String(text || '').replace(/(\w)['’](?=\w)/g, "$1' ").replace(/([,;!?])(?!\d)/g, ' $1 ').replace(/\.(?!\d)/g, ' . ').replace(/\n/g, ' ; ');
  const T = spaced.split(/\s+/).filter(Boolean).map(w => ({ w, f: lgNorm(w).replace(/^[^a-z0-9]+|[^a-z0-9-]+$/g, '') }));
  // French "a" is a verb only before a past participle ("a tété", "a bu"); otherwise it is "à"
  T.forEach((x, i) => { x.st = L.starters.test(x.f) && !(/^est[ae]$/.test(x.f) && T[i + 1] && /^(manha|manhazinha|tarde|tardinha|noite|noitinha|madrugada|semana|manana|noche)$/.test(T[i + 1].f)) /* "esta manhã" is a time, not "está" */ && !(L === LG.en && /^(has|is)$/.test(x.f) && T[i - 1] && /^(longer|fever)$/.test(T[i - 1].f)) && !(L === LG.fr && (x.f === 'tete' && T[i - 1] && /^(de|la|sa|perimetre)$/.test(T[i - 1].f) || /^endormie?$/.test(x.f) && T[i - 1] && /etait$/.test(T[i - 1].f))) && !(L === LG.en && /^(was|is)$/.test(x.f) && T[i - 1] && /^(poo|poop|poos|wee|pee|it|stool|stools)$/.test(T[i - 1].f)) && !(L === LG.fr && /^(il|elle|on)$/.test(x.f) && T[i + 1] && T[i + 1].f === 'y') && !(L === LG.fr && x.f === 'a' && T[i - 1] && T[i - 1].f === 'y') && !(L === LG.fr && x.f === 'tire' && T[i - 1] && T[i - 1].f === 'lait') && !(L === LG.en && /^(expressed|pumped)$/.test(x.f) && T[i + 1] && /^(milk|breastmilk)$/.test(T[i + 1].f)) || L === LG.fr && x.f === 'a' && !!T[i + 1] && /^(tete|bu|pris|mange|fait|dormi|vomi|eu|ete|regurgite|tousse|pleure|souri|ri|attrape|gazouille|fini|un|une|des|de|le|la|du)$/.test(T[i + 1].f) && !(T[i - 1] && T[i - 1].f === 'y');
  });
  // "tirei 70 ml da mama esquerda e 50 da mama direita": with the pump, the breast is only the side it was taken from
  // (from the last word that starts an action, so "tirei 100 ml e mamou na mama esquerda" is still a feed)
  T.forEach((x, k) => { if (!/^(mama|maminha|peito|seio|breast|pecho|seno|sein)$/.test(x.f) || !T.slice(k - 1, k + 3).some(y => y !== x && (L.left.test(' ' + y.f + ' ') || L.right.test(' ' + y.f + ' ')))) return;
    let s0 = k; while (s0 > 0 && !T[s0].st && !/^[.;!?]$/.test(T[s0 - 1].w)) s0--;
    if (L.pump.test(' ' + T.slice(s0, k).map(y => y.f).join(' ') + ' ')) x.f = L === LG.en ? 'side' : L === LG.fr ? 'cote' : 'lado'; });
  // both depend only on the words and the language: each answer is kept with the language's word lists
  // two bottles in one breath, each number said with no unit and followed by its milk ("120 de leite materno e 30 de
  // leite artificial"): from 10 to 300 it is ml (see below why one bottle alone is left out). Not a time
  // ("às três", "pelas 8 e 120"), not how long ago, not with a unit of its own, not near a medicine.
  for (let k = T.length - 1; k >= 0; k--) {
    const x = T[k]; if (!/^\d{2,3}$/.test(x.w.replace(/[,;.!?]$/, '')) || +x.f < 10 || +x.f > 300) continue;
    const nx = T[k + 1] && T[k + 1].f, nx2 = T[k + 2] && T[k + 2].f;
    // only two bottles in one breath, each number followed by its milk ("120 de leite materno e 30 de leite artificial",
    // "120 breast milk and 30 formula"): one bottle alone ("biberão de 120", "bebeu cento e vinte de fórmula") is
    // already read without the rule, and the rule would only change how the rest of the phrase is split
    const milkAfter = i => T.slice(i + 1, i + 5).some(y => /^(leite|leche|lait|milk|formula|formule)$/.test(y.f));
    if (!milkAfter(k)) continue;
    { let pair = false; for (let j = Math.max(0, k - 8); j < Math.min(T.length, k + 9); j++) if (j !== k && /^\d/.test(T[j].f) && milkAfter(j) && T.slice(Math.min(j, k) + 1, Math.max(j, k)).some(y => /^(e|and|y|et)$/.test(y.f))) pair = true; if (!pair) continue; }
    if (nx && LG_ML_UNIT.test(nx) || nx && /^(e|and|y|et)$/.test(nx) && nx2 && /^(meia|meio|half|media|medio|demie?|quarto|quart|cuarto)$/.test(nx2)) continue;
    let q = k - 1; while (q >= 0 && (/^\d/.test(T[q].f) || /^(e|and|y|et|h|hr|hrs|horas?|hours?|heures?|o|oclock)$/.test(T[q].f))) q--; // ("à 6 heures 20", "às 8 horas e 20": the minutes of a time)
    if (q >= 0 && (q < k - 1 ? /^\d/.test(T[q + 1].f) : 1) && LG_ML_TIMEP.test(T[q].f)) continue;
    if (q >= 0 && /^(ha|faz|hace|ago|il|y|depuis)$/.test(T[q].f)) continue;
    if (q < k - 1 && T.slice(q + 1, k).some(y => /^(h|hr|hrs|horas?|hours?|heures?)$/.test(y.f))) continue;
    { let p = k - 1; while (p >= 0 && /^[.,;:]$/.test(T[p].w)) p--; if (p >= 0 && /^(h|hr|hrs|horas?|hours?|heures?)$/.test(T[p].f)) continue; } // ("à 20 heures. 40": never after the word of the hour)
    // the minutes of a time said with a pause or a hesitation before them ("às oito ahn. e e 20", "around 8 twenty")
    { let p = k - 1; while (p >= 0 && (/^[.,;:]$/.test(T[p].w) || /^(e|and|y|et|ahn|hum|eh|uh|um|er|euh|bah|ben|genre|tipo|like|este|pues|h|horas?|hours?|heures?)$/.test(T[p].f))) p--; if (p >= 0 && p < k - 1 && /^\d{1,2}$/.test(T[p].f) && +T[p].f <= 24 && +x.f <= 59) continue; }
    // the nearest word of an action decides: it has to be one of the bottle, of milk or of drinking ("tem 39 de febre e
    // tomou paracetamol", "mamadeira de 50 e 39 de temperatura": the fever's)
    let cue = false, bad = false; const stop = [false, false];
    for (let n = 1; n <= 4 && !cue && !bad; n++) for (const [d, si] of [[-1, 0], [1, 1]]) {
      const j = k + d * n; if (stop[si] || j < 0 || j >= T.length) continue;
      if (/^[.;!?]$/.test(T[j].w)) { stop[si] = true; continue; }
      // ("leite do peito", "breast milk", "lait du sein": the breast word is the milk's)
      if (LG_ML_CUE.test(T[j].f) || T[j + 1] && /^(milk)$/.test(T[j + 1].f) || T[j - 2] && /^(do|de|da|du|del)$/.test(T[j - 1].f) && /^(leite|leche|lait|milk)$/.test(T[j - 2].f)) cue = true;
      else if (L.med.test(' ' + T[j].f + ' ') || LG_ML_OTHER.test(T[j].f) || (kd => kd && !/^(feed|bottle|pump)$/.test(kd))(lgKindW(L, T[j].f))) bad = true;
    }
    if (cue) T.splice(k + 1, 0, { w: 'ml', f: 'ml', mlAdd: 1 });
  }
  const SG = L._sig || (L._sig = new Map());
  const sig = f => { let v = SG.get(f); if (v === undefined) { v = KIND_RE.some(re => re.test(' ' + f + ' ')) ; if (SG.size > 20000) SG.clear(); SG.set(f, v); } return v; }, sigAt = (c, k) => sig(c[k].f) || k > 0 && !sig(c[k - 1].f) && sig(c[k - 1].f + ' ' + c[k].f) || k > 1 && !sig(c[k - 2].f) && !sig(c[k - 1].f) && !sig(c[k - 2].f + ' ' + c[k - 1].f) && sig(c[k - 2].f + ' ' + c[k - 1].f + ' ' + c[k].f), KIND_RE = [L.breast, L.bottle, L.wet, L.dirty, L.nappy, L.solid, L.slept, L.asleep, L.woke, L.med, L.tummy, L.pump, L.bath, L.sym, L.temp, L.weight, L.len];
  const kindOf = f => lgKindW(L, f);
  const out = [], amb = []; let cur = [];
  // the same action word ("biberão", "fralda", "bebeu") and what tells one action from another: an amount, a side, a time
  const repStem = f => f.replace(/(oes|aes|es|s|x)$/, ''), repW = (f, g) => !!kindOf(g) && (f === g || repStem(f) === repStem(g) && repStem(g).length >= 3);
  const NW = typeof NLU_NUM === 'object' && NLU_NUM[lgLc(L)] ? NLU_NUM[lgLc(L)].w : {};
  const numW = x => !!x && (/^\d/.test(x.f) || NW[x.f] != null || /^(meia|meio|media|medio|quarto|cuarto|quart|demie?|half)$/.test(x.f));
  const det = (arr, k) => numW(arr[k]) || [L.left, L.right, L.both].some(re => re.test(' ' + arr[k].f + ' ')) || lgTimeAt(L, arr, k);
  // what a part says: an amount ("n"), a side ("s"), a time ("t"); the numbers inside a time are the time's
  const dets = arr => { const o = new Set(); for (let k = 0; k < arr.length; k++) { if (lgTimeAt(L, arr, k)) { o.add('t'); k++; while (k < arr.length && (numW(arr[k]) || LG_TW.test(arr[k].f) && !L.joiners.test(arr[k].f) || L.joiners.test(arr[k].f) && numW(arr[k - 1]) && numW(arr[k + 1]))) k++; k--; continue; } if (numW(arr[k])) o.add('n'); else if ([L.left, L.right, L.both].some(re => re.test(' ' + arr[k].f + ' '))) o.add('s'); } return o; };
  // two parts that each say the same thing (two amounts, two sides, two times) are two actions; one amount and the side
  // of it ("mama uns 8 min e em ambas as mamas") are one
  // (a feed at the breast: the two sides and their lengths are one feed, lgSideMins; two only with two times)
  const repTwo = (A, B) => { const a = dets(A), b = dets(B), br = A.some(x => kindOf(x.f) === 'breast'); return [...b].some(x => a.has(x) && (!br || x === 't')); };
  const close = () => { if (cur.length) out.push(cur); cur = []; };
  for (let i = 0; i < T.length; i++) {
    const t = T[i];
    if (/^[,;.!?]$/.test(t.w)) { close(); if (T[i + 1]) { T[i + 1].pc = 1; if (/^[.!?]$/.test(t.w)) T[i + 1].pd = 1; } continue; }
    // "e depois", "and then", "y luego", "et puis"
    let thenLen = 0; for (const k of [3, 2, 1]) { const ph = T.slice(i, i + k).map(x => x.f).join(' '); if (k <= T.length - i && L.then.test(ph)) { thenLen = k; break; } }
    // "e também", "and also": a new action, not one after the other (no time follows from it), only a pause
    const also = thenLen && /(tambem|also|tambien|aussi)$/.test(T[i + thenLen - 1].f), mark = () => { const x = T[i + thenLen]; if (x) { if (also) x.jn = 1; else x.thn = 1; if (/^(?:e )?(?:logo|em|de)$/.test(T.slice(i, i + thenLen - (/^(?:seguir)$/.test(T[i + thenLen - 1].f) ? 2 : 1)).map(y => y.f).join(' '))) x.thl = 1; if (T[i].pd) x.pd = 1; } };
    if (thenLen && cur.length) { close(); mark(); i += thenLen - 1; continue; } else if (thenLen) { mark(); i += thenLen - 1; continue; }
    const hasStarter = cur.some(x => x.st), sigIdx = cur.map((x, k) => sigAt(cur, k)).lastIndexOf(true);
    let cutHere = false, numTail = -1;
    const copulaKeep = () => { const nx = T[i + 1] ? T[i + 1].f : '', n2 = T[i + 2] ? T[i + 2].f : ''; return /^\d/.test(nx) || [...Object.values(L.col), ...Object.values(L.cons), L.wet, L.dirty].some(re => re.test(' ' + nx + ' ')) || /^(nos|em|at|a|de|en|of|around|about|los|a los)$/.test(nx) && /^\d/.test(n2); };
    const copula = { pt: /^(esta|estava|esteve|era|ficou|deu|tava|ta)$/, en: /^(is|was)$/, es: /^(esta|estaba|estuvo|era)$/, fr: /^(est|etait)$/ }[L === LG.en ? 'en' : L === LG.es ? 'es' : L === LG.fr ? 'fr' : 'pt'];
    const kc = () => { const ks = cur.map((x, k) => kindOf(x.f) || k > 0 && kindOf(cur[k - 1].f + ' ' + x.f)).filter(Boolean); return ks; };
    // "estaba muy inquieto a las 8 y hizo caca": how the baby was is a part of its own, cut before the next verb
    const stateIn = cur.some((x, k) => L.noteCue.test(x.f) && cur.slice(Math.max(0, k - 4), k).some(y => /^(estava|esteve|ficou|andou|tava|was|got|seemed|estaba|estuvo|anduvo|etait|ete)$/.test(y.f)));
    const descIn = !hasStarter && sigIdx < 0 && cur.some(x => [...Object.values(L.col), ...Object.values(L.cons)].some(re => re.test(' ' + x.f + ' ')));
    if (t.st && (hasStarter || descIn || stateIn || sigIdx >= 0 && !(copula.test(t.f) && copulaKeep()) && !(kindOf(t.f) && kc().length && kc().every(k => k === kindOf(t.f)))) && !(L === LG.fr && /^(a|j|je|il|elle|on|est|ai|l|lui|m|me|t|s)$/.test(cur[cur.length - 1] ? cur[cur.length - 1].f : '') && !(t.f === 'est' && cur[cur.length - 1].f === 's')) && !(L === LG.es && cur.length && /^(se|le|lo|la|me)$/.test(cur[cur.length - 1].f) && cur[cur.length - 1].st)) cutHere = true;
    // the same action word said again, each with its own amount, side or time ("biberão de 120 ml às 8 e biberão
    // de 90 ml às 10", "fralda às 8 e fralda às 10"): another action; parts of one action joined by "e" without the
    // word again ("xixi e cocó", "esquerda e direita") stay one
    let rep = false;
    // (not after "de", "do", "au", "no": "de la teta izquierda", "au sein gauche", "no peito direito" say more of the same one)
    let pv = i - 1; while (pv > 0 && /^(la|el|le|les|l|o|a|os|as|the|los|las|este|pues|uh|um|euh|eh|hum)$/.test(T[pv].f)) pv--;
    if (!cutHere && cur.length && kindOf(t.f) && !(/^(graus|degrees|degres|grados)$/.test(t.f) && /^\d/.test(cur[cur.length - 1].f)) && !(T[pv] && /^(leite|leche|lait|de|del|do|da|dos|das|du|des|au|aux|no|na|nos|nas|on|in|of|en|em|con|com|with|from|avec)$/.test(T[pv].f)) && !(T[i + 1] && /^(milk|breastmilk)$/.test(T[i + 1].f))) {
      const a = cur.findIndex(x => repW(x.f, t.f));
      if (a >= 0) { let j0 = -1;
        for (let k = cur.length - 1; k > a; k--) if (L.joiners.test(cur[k].f) && !(numW(cur[k - 1]) && numW(cur[k + 1] || T[i]))) { j0 = k; break; }
        // only "X e X": a joining word just before the word said again, with at most its time or little words between
        // ("a pris le sein 5 minutes au sein gauche" is one action, said more fully)
        // said without "e" ("biberão de 120 às oito biberão de 90 às dez"): the part ends before the little words of the next
        // and only after a time or an amount with its unit, not a number of the word itself ("le sein les deux seins")
        let bare = false; if (j0 < 0) { j0 = cur.length; while (j0 > a + 1 && LG_LINK.test(cur[j0 - 1].f) && !L.joiners.test(cur[j0 - 1].f)) j0--; bare = true;
          const tl = cur.slice(Math.max(a + 1, j0 - 5), j0), ok = tl.some((x, k) => lgTimeAt(L, tl, k) && tl.slice(k + 1).every(y => numW(y) || LG_TW.test(y.f))) || j0 - 2 > a && LG_UNIT.test(cur[j0 - 1].f) && !/^\d/.test(cur[j0 - 1].f) && numW(cur[j0 - 2]);
          if (!ok) j0 = -2; }
        if (j0 <= a || cur.slice(j0 + (bare ? 0 : 1)).some((x, k) => !LG_LINK.test(x.f) && !LG_TW.test(x.f) && !PREP0.test(x.f) && !det(cur, j0 + 1 + k)) || LG_CORR_W[lgLc(L)].test(' ' + cur.slice(a + 1).map(x => x.f).join(' ') + ' ')) j0 = -2;
        if (j0 >= 0) { let e = i + 1; while (e < T.length && !/^[,;.!?]$/.test(T[e].w) && !T[e].st && !(kindOf(T[e].f) && kindOf(T[e].f) !== kindOf(t.f)) && !L.then.test(T[e].f)) e++;
          if (repTwo(cur.slice(0, j0), cur.slice(j0 + (bare ? 0 : 1)).concat(T.slice(i, e)))) cutHere = rep = true; } } }
    // a noun of another kind of action, with no verb in between: "fralda com xixi biberão de 120 ml"
    const mw = () => !kindOf(t.f) && !!kindOf(T.slice(i, i + 3).map(x => x.f).join(' ')) && !kindOf(T.slice(i + 1, i + 3).map(x => x.f).join(' '));
    const unitNoun = /^(graus|degrees|degres|grados|kg|quilos|kilos|cm)$/.test(t.f) && cur.length && /^(\d|meio|medio|demi|half|um|uma|un|una|une|one)/.test(cur[cur.length - 1].f);
    // "saqué el pañal", "j'ai tiré la couche": taken off, one action, and no milk was pumped
    const off = cur.length > 1 && /^(?:saque|tire)$/.test(cur[cur.length - 2].f) && /^(?:el|la|los|las|un|una|su|le|les|une|sa)$/.test(cur[cur.length - 1].f) && kindOf(t.f) === 'nappy';
    if (!cutHere && !off && (!unitNoun || /^(graus|degrees|grados|degres)$/.test(t.f)) && (L.nouns.test(t.f) || L.med.test(' ' + t.f + ' ') || mw()) && cur.length) { let e = cur.length; if (L === LG.en) while (e > 1 && /^(wet|dirty|poopy|soiled|a|an|the|another|and|soft|runny|watery|hard|seedy|green|yellow|brown|black|big|small|little|huge)$/.test(cur[e - 1].f)) e--; const c1 = cur.slice(0, e).filter((x, k) => !/^(ml|mililitros|millilitres|oz)$/.test(x.f) && !(/^(graus|degrees|grados|degres|quilos|kilos|kg|cm)$/.test(x.f) && cur[k - 1] && /^\d/.test(cur[k - 1].f))), k1 = c1.map((x, k) => kindOf(x.f) || k > 0 && kindOf(c1[k - 1].f + ' ' + x.f) || k > 1 && kindOf(c1[k - 2].f + ' ' + c1[k - 1].f + ' ' + x.f)).filter(Boolean).concat(cur.filter((x, k) => k > 0 && /^\d/.test(cur[k - 1].f) && /^(graus|degrees|grados|degres)$/.test(x.f)).length ? ['temp'] : []), mlB = !k1.length && cur.some(x => /^(ml|mililitros|millilitres)$/.test(x.f)), k2 = kindOf(t.f) || kindOf(T.slice(i, i + 4).map(x => x.f).join(' ')); if ((k1.length || mlB && !/^(med|pump|bottle)$/.test(k2) || cur.some(x => x.st) && cur.some((x, k) => k > cur.findIndex(y => y.st) && L.joiners.test(x.f) && !(cur[k - 1] && /^\d/.test(cur[k - 1].f) && cur[k + 1] && /^(\d|meio|meia|medio|media|demi|half|quarto|cuarto|quart)/.test(cur[k + 1].f)))) && k2 && !k1.includes(k2) ) { cutHere = true; if (/^(temp|weight|height)$/.test(k2)) { let q = cur.length, dig = -1; const D = k => cur[k] && /^\d/.test(cur[k].f); while (q && /^(de|of|graus|degrees|grados|degres|c|quilos?|kilos?|kg|cm|centimetros|centimeters|centimetres)$/.test(cur[q - 1].f)) q--; if (D(q - 1)) { dig = q - 1; if (D(dig - 2) && /^(virgula|coma|point|ponto|punto|virgule)$/.test(cur[dig - 1].f)) dig -= 2; } else if (q > 2 && /^(meio|meia|medio|media|demi|half)$/.test(cur[q - 1].f) && /^(e|y|et|and)$/.test(cur[q - 2].f) && D(q - 3)) dig = q - 3;
          // "às 12 e 15 temperatura de 37,4": a number before the word is its value only when it can be one and none comes after
          { const fit = v => k2 === 'temp' ? v >= 34 && v <= 43 || v >= 93 && v <= 109 : k2 === 'weight' ? v >= 1 && v <= 60 : v >= 30 && v <= 130, val = k => parseFloat(String(cur[k].f).replace(/[,p]/, '.'));
            const after = T.slice(i + 1, i + 5).some((x, q) => /^\d/.test(x.f) && fit(parseFloat(x.f.replace(/[,p]/, '.'))) && !/^(as|a|pelas|pela|at|around|about|las|la|vers|sobre|e|y|et|and|h|ate|until|des|depuis|desde|heures?|horas?|hours?)$/.test((T[i + q] || {}).f || '') && !/^\d{1,2}$/.test((T[i + q] || {}).f || '') && !/^(min\w*|minutes?|minutos?)$/.test((T[i + q + 2] || {}).f || ''));
            if (dig >= 0 && (after || !fit(val(dig)) && !(D(dig + 2) && /^(virgula|coma|point|ponto|punto|virgule)$/.test((cur[dig + 1] || {}).f || '')))) dig = -1; }
          if (dig >= 0) { let k = dig - 1; const clk = k => D(k - 1) && (D(k + 1) && k + 1 < dig && +cur[k + 1].f < 60 || cur[k + 1] && k + 1 < dig && /^(meia|media|demie?|quarto|cuarto|quart)$/.test(cur[k + 1].f) && /^\d{1,2}$/.test(cur[k - 1].f)); while (k > 0 && (!L.joiners.test(cur[k].f) || clk(k)) && !kindOf(cur[k].f) && !cur[k].st) k--; if (k > 0 && L.joiners.test(cur[k].f) && k < dig - 1 && cur.slice(0, k).some(x => kindOf(x.f) || x.st) && !cur.slice(k + 1, dig).some(x => [...Object.values(L.col), ...Object.values(L.cons)].some(re => re.test(' ' + x.f + ' ')))) dig = k + 1; numTail = dig; } } } }
    // "biberão de leite artificial 3 ml de ibuprofeno": the dose said before the medicine is the medicine's
    if (cutHere && numTail < 0 && L.med.test(' ' + t.f + ' ')) { let q = cur.length; while (q && /^(de|of|du|d|del)$/.test(cur[q - 1].f)) q--; if (q >= 3 && /^(ml|mililitros|millilitres|gotas?|drops?|gouttes?|comprimidos?|sobres?)$/.test(cur[q - 1].f) && /^\d/.test(cur[q - 2].f) && cur.slice(0, q - 2).some(x => kindOf(x.f) || x.st)) { numTail = q - 2; for (let z = Math.max(1, numTail - 10); z < numTail; z++) if (lgTimeAt(L, cur, z) && L.joiners.test(cur[z - 1].f) && cur.slice(z, numTail).every(x => LG_TW.test(x.f)) && cur.slice(0, z).some(x => kindOf(x.f) || x.st)) { numTail = z; break; } } }
    if (cutHere && numTail >= 0) { const next = cur.slice(numTail); cur = cur.slice(0, numTail); while (cur.length && L.joiners.test(cur[cur.length - 1].f)) cur.pop(); close(); cur = next; cur.push(t); continue; }
    if (cutHere) {
      // the joining word, the time and the subject said before the verb belong to the new action
      const UNIT = /^(ml|mililitros|millilitres|kg|cm|gotas?|drops?|gouttes?|oz|min\w*)$/;
      const inTime = k => cur[k - 1] && (/^\d{1,2}h?$/.test(cur[k - 1].f) || /^(h|heures?|horas?|hours?)$/.test(cur[k - 1].f) && cur[k - 2] && /^\d{1,2}$/.test(cur[k - 2].f)) && cur[k + 1] && /^(\d{1,2}$|meia|meio|media|medio|um|quarto|cuarto|quart|demie?|half)/.test(cur[k + 1].f) && !(cur[k + 2] ? UNIT.test(cur[k + 2].f) : UNIT.test(t.f));
      let adj = cur.length; if (L === LG.en && !t.st) { while (adj > 1 && /^(wet|dirty|poopy|soiled|a|an|the|another|and)$/.test(cur[adj - 1].f)) adj--; while (adj < cur.length && cur[adj].f === 'and') adj++; }
      let j = -1; const sigW = cur.slice(0, adj).map((x, k) => !/^(ml|mililitros|millilitres|oz)$/.test(x.f) && sigAt(cur, k)).lastIndexOf(true);
      for (let k = adj - 1; k > Math.max(sigW, cur.findIndex(x => x.st)); k--) if (L.joiners.test(cur[k].f) && !inTime(k) && !(cur[k - 1] && /^(kg|quilos?|kilos?)$/.test(cur[k - 1].f) && cur[k + 1] && /^\d/.test(cur[k + 1].f)) && !(cur[k + 1] && [...Object.values(L.col), ...Object.values(L.cons), L.left, L.right].some(re => re.test(' ' + cur[k + 1].f + ' ') || /^(with|com|con|avec)$/.test(cur[k + 1].f) && cur[k + 2] && re.test(' ' + cur[k + 2].f + ' ') || [L.left, L.right].includes(re) && /^(do|da|no|na|on|the|del|du|el|la|le|au)$/.test(cur[k + 1].f) && cur[k + 2] && (re.test(' ' + cur[k + 2].f + ' ') || /^(lado|side|cote|seio|peito|mama|pecho|sein)$/.test(cur[k + 2].f) && cur[k + 3] && re.test(' ' + cur[k + 3].f + ' '))))) { j = k; break; }
      if (j < 0 && adj < cur.length) { const next = cur.slice(adj); cur = cur.slice(0, adj); close(); cur = next; cur.push(t); continue; }
      // the "não" of a dose goes with it: left behind ("fez xixi mas não | lhe dei brufen"), the dose would be one that was given
      if (j < 0 && LG_GAVE.test(t.f)) {
        let g = cur.length; while (g > 0 && LG_GLITIC.test(cur[g - 1].f)) g--; while (g > 1 && LG_NEG.test(cur[g - 2].f) && LG_NEG.test(cur[g - 1].f)) g--;
        if (g > 1 && LG_NEG.test(cur[g - 1].f)) { const next = cur.slice(g - 1); cur = cur.slice(0, g - 1); while (cur.length > 1 && /^(mas|e|pero|y|but|and|mais|et)$/.test(cur[cur.length - 1].f)) cur.pop(); close(); cur = next; cur.push(t); continue; }
      }
      if (j < 0) {
        const tStart = []; for (let k = Math.max(sigW, 0) + 1; k < cur.length; k++) {
          if (!lgTimeAt(L, cur, k)) continue;
          if (cur[k].f === 'a' && cur[k - 1] && cur[k - 1].f === 'y') continue; // "il y a 10" is one time
          const p = tStart[tStart.length - 1]; if (p != null && /^(das|from|de|desde)$/.test(cur[p].f) && k - p <= 8 && /^(as|ate|to|until|till|a|hasta)$/.test(cur[k].f)) continue; // the end of a range
          tStart.push(k);
        }
        let own = false; for (let k = i + 1; k < T.length && !/^[,;.!?]$/.test(T[k].w) && !(T[k].st && k > i + 2); k++) if (lgTimeAt(L, T, k)) { own = true; break; }
        const lead = sigW > 0 && cur.slice(0, sigW).some((x, k) => lgTimeAt(L, cur, k));
        if ((tStart.length >= 2 || lead && tStart.length) && !own) { const k = tStart[tStart.length - 1], next = cur.slice(k); cur = cur.slice(0, k); close(); cur = next; cur.push(t); continue; }
      }
      if (j >= 0) { const next = cur.slice(j + 1); cur = cur.slice(0, j); close(); cur = next; (next[0] || t).jn = 1; }
      else { // French and Spanish verbs come with a little word before them: "il a fait", "se durmió", "le di"
        let k = cur.length; while (k > 0 && (L === LG.fr && /^(a|j|je|il|elle|on|ai|l|lui|s|est|m)$/.test(cur[k - 1].f) || L === LG.es && /^(se|le|lo|la|me)$/.test(cur[k - 1].f))) k--;
        let tk = -1; for (let q = Math.max(sigW, 0) + 1; q < k; q++) if (lgTimeAt(L, cur, q) && !(cur[q].f === 'a' && cur[q - 1] && cur[q - 1].f === 'y')) { tk = q; break; }
        let own2 = false; for (let q = i; q < T.length && !/^[,;.!?]$/.test(T[q].w) && !(T[q].st && q > i + 2); q++) if (lgTimeAt(L, T, q)) { own2 = true; break; }
        const lead2 = sigW > 0 && cur.slice(0, sigW).some((x, q) => lgTimeAt(L, cur, q));
        const next = cur.slice(k); cur = cur.slice(0, k); close(); if (tk >= 0 && !own2 && !lead2 && sigW >= 0) amb.push({ at: out.length, n: k - tk, dir: 'toNext' }); cur = next;
      }
    }
    cur.push(t);
    if (rep) cur[0].rep = 1;
  }
  close();
  // pieces with no action word ("120 ml", "às 14", "castanho e mole") or with more of the same action
  // ("deu de mamar, peito direito") belong to the action before them
  const milkW = (w, k) => /^(breast|peito|mama|pecho|sein|maternel|expressed|pumped|tire|extraida|extraido|tirado|tirada|bombeado)$/.test(w[k].f) && (w[k + 1] && /^(milk|breastmilk)$/.test(w[k + 1].f) || w[k - 1] && /^(leite|leche|lait|do|de|du|materno)$/.test(w[k - 1].f) && w[k - 2] && /^(leite|leche|lait)$/.test(w[k - 2].f) || w[k - 1] && /^(leite|leche|lait)$/.test(w[k - 1].f));
  const kindC = c => { const w = c.filter(x => !/^(ml|mililitros|millilitres|oz)$/.test(x.f)); for (let k = 0; k < w.length; k++) { if (milkW(w, k)) continue; const r = kindOf(w[k].f) || k > 0 && !milkW(w, k - 1) && kindOf(w[k - 1].f + ' ' + w[k].f) || k > 1 && !milkW(w, k - 1) && !milkW(w, k - 2) && kindOf(w[k - 2].f + ' ' + w[k - 1].f + ' ' + w[k].f); if (r) return r; } return null; };
  const merge = out => { const res = [];
  for (let c of out) {
    // "did a poo, it was brown and soft 5 minutes ago bottle of 80 ml": how the poo was, then another action
    { const prev = res[res.length - 1], ka = c.findIndex(x => kindOf(x.f)); if (prev && !prev.some(x => x.pre) && kindC(prev) === 'nappy' && ka > 0 && c.slice(0, ka).some(x => [...Object.values(L.col), ...Object.values(L.cons)].some(re => re.test(' ' + x.f + ' '))) && !c.slice(0, ka).some(x => x.st && !/^(was|is)$/.test(x.f)) && kindC(c.slice(ka)) && kindC(c.slice(ka)) !== 'nappy') { let cut = ka; for (let z = ka - 1; z > 0; z--) if (L.joiners.test(c[z].f) && !c.slice(z + 1, ka).some(x => [...Object.values(L.col), ...Object.values(L.cons)].some(re => re.test(' ' + x.f + ' '))) && c.slice(0, z).some(x => [...Object.values(L.col), ...Object.values(L.cons)].some(re => re.test(' ' + x.f + ' ')))) { cut = z; break; } res[res.length - 1] = prev.concat(c.slice(0, cut)); c = c.slice(cut < ka ? cut + 1 : ka); if (c[0]) c[0].jn = 1; } }
    const f = c.map(x => x.f).join(' '), fa = ' ' + f.replace(/\b(ml|mililitros|millilitres|oz|kg|cm|g|\d+(?:p\d+)?)\b/g, ' ') + ' ';
    const starter = c.some(x => x.st && !(L === LG.fr && /^(j|je|il|elle|on)$/.test(x.f)) || L === LG.fr && /^(j|je|il|elle|on)$/.test(x.f) && c.some(y => y.st && !/^(j|je|il|elle|on)$/.test(y.f)));
    // "estaba muy inquieto a las 12, luego tomó Dalsy": how the baby was, with "estava"/"was"/"etait" before it, is a part of its own with its time
    const state = c.some((x, k) => L.noteCue.test(x.f) && c.slice(Math.max(0, k - 4), k).some(y => /^(estava|esteve|ficou|andou|tava|was|got|seemed|estaba|estuvo|anduvo|etait|ete)$/.test(y.f)));
    const action = starter || state || KIND_RE.some(re => re.test(fa)) || L.temp.test(f) || L.weight.test(fa) || L.len.test(fa) || L.feed.test(f);
    const prev = res[res.length - 1], same = prev && !starter && kindC(c) && kindC(prev) === kindC(c);
    const looks = !kindC(c) && [...Object.values(L.col), ...Object.values(L.cons)].some(re => re.test(fa)) && prev && kindC(prev) === 'nappy';
    // "peed and pooped, poo was green at 10:20": the description of the same nappy, unless both parts have their own time
    const hasT = cl => cl.some((x, i) => lgTimeAt(L, cl, i));
    const looks2 = !looks && prev && !prev.some(x => x.pre) && kindC(c) === 'nappy' && kindC(prev) === 'nappy' && [...Object.values(L.col), ...Object.values(L.cons)].some(re => re.test(fa)) && !(hasT(prev) && hasT(c));
    const dig = cl => cl.some(x => /^\d/.test(x.f));
    // after a full stop, a nappy that says again what the one before had ("fez cocó. depois fez xixi e cocó") is another nappy
    // and after a full stop and "depois", one more of the same ("fralda com xixi. depois fralda com cocó")
    // "biberão de 120 ml às 8, biberão de 90 ml às 10": the same word again after a pause, each with its own amount, side or time
    if (c[0] && !c[0].rep && prev && kindC(c) && kindC(prev) === kindC(c)) { const w = c.findIndex(x => prev.some(y => repW(y.f, x.f))); if (w >= 0 && w <= 3 && c.slice(0, w).every(x => LG_LINK.test(x.f) || L.joiners.test(x.f)) && !LG_CORR_W[lgLc(L)].test(' ' + prev.slice(-3).concat(c.slice(0, w)).map(x => x.f).join(' ') + ' ') && repTwo(prev, c)) c[0].rep = 1; }
    // in a long text, the same word said again is kept apart, in yellow until something proves it is another one
    if (talk && c[0] && c[0].rep && prev && !prev.some(x => x.pre)) c[0].dup = 2;
    const again = prev && kindC(c) && kindC(prev) === kindC(c) && c[0] && (c[0].rep || c[0].pd && (c[0].thn || kindC(c) !== 'nappy' && (starter || dig(c) || hasT(c)) || kindC(c) === 'nappy' && (() => { const pf = ' ' + prev.map(x => x.f).join(' ') + ' '; return L.dirty.test(pf) && L.dirty.test(fa) || L.wet.test(pf) && L.wet.test(fa); })()));
    // "la fièvre est descendue à 37,5": the number of the temperature named just before;
    // "doliprane donné il y a 30 min": only "given" and a time, for the medicine just before
    const tnum = cl => cl.some(x => { const v = parseFloat(x.f.replace(/[,p]/, '.')); return /^\d/.test(x.f) && (v >= 34 && v <= 43 || v >= 93 && v <= 109); });
    const measure = prev && !prev.some(x => x.pre) && kindC(prev) === 'temp' && !tnum(prev) && !kindC(c) && tnum(c);
    const given = prev && !prev.some(x => x.pre) && kindC(prev) === 'med' && !kindC(c) && !hasT(prev) && hasT(c) && /^(donne|donnee|given|dado|dada|tomado|tomada|pris|prise|taken)$/.test(c[0].f) && c.filter(x => x.st).length <= 1;
    // a long text ("Parar e perceber"): one more of the same kind with a sign of a new action (a full stop, "depois",
    // "também", "outra vez", a verb of its own) may be another one: both are kept, in yellow, for the person to decide
    const dup = talk && !again && prev && !prev.some(x => x.pre) && kindC(c) && kindC(prev) === kindC(c) && c[0] && (c[0].thn || c[0].jn || LG_AGAIN.test(fa) || c.some(x => x.st && !LG_STATIVE.test(x.f)));
    // a long text: one more of the same kind that has its own time, or names the thing again ("troquei a fralda pelas 7.
    // fralda com xixi às 22h20", "fez xixi na fralda, fralda com cocó"), is another one; so is a nappy named after a full stop when
    // the one before was closed with its time ("fez cocó às oito. fralda molhada"); with no sign which, in yellow
    const nounK = cl => cl.some(x => L.nouns.test(x.f) && kindOf(x.f) === kindC(c));
    if (talk && !dup && !again && same && !looks && !prev.some(x => x.pre) && (hasT(prev) && hasT(c) || nounK(prev) && nounK(c) || c[0] && c[0].pd && hasT(prev) && !hasT(c) && kindC(c) === 'nappy' && L.nappy.test(' ' + c[0].f + ' '))) { if (!(hasT(prev) && hasT(c))) c[0].dup = 2; res.push(c); continue; }
    if (dup && (looks2 || same)) { c[0].dup = 2; res.push(c); continue; }
    if (dup) c[0].dup = 1; // kept apart here; the records are not joined later either
    if ((looks || looks2 || measure || given) && !again) { c[0].mj = 1; res[res.length - 1] = prev.concat(c); continue; }
    if ((!action || same) && !again && prev && !prev.some(x => x.pre)) { c[0].mj = 1; res[res.length - 1] = prev.concat(c); }
    else if (!action && !prev) res.push(c.concat([{ w: '', f: '', pre: 1 }]));
    // (marked where they meet: "120 ml de leite materno e 30 ml de leite artificial", with no word of the action, is two values)
    else if (prev && prev.some(x => x.pre)) { if (c[0]) c[0].pj = 1; res[res.length - 1] = prev.filter(x => !x.pre).concat(c); }
    else res.push(c);
  }
  const vs = valSplit(res.map(c => c.filter(x => !x.pre)).filter(c => c.length)); return (talk ? vs.flatMap(twoIn) : vs).slice(0, 12); };
  // A long text, with the "e" or the pause not heard: a thermometer gives one value, so two values with the unit, a time or
  // the temperature named between them are two measurements ("36,8 graus há 5 minutos 39 e meio de temperatura"); and a
  // feed said again with a time of its own is another feed ("mamou às 5 e um quarto e à uma e 20 mamada 25 minutos").
  // Never with a correction ("38, não, 39") nor a change of one value into another ("subiu de 38 para 39").
  function twoIn(c) {
    const k = kindC(c), f = x => (x && x.f) || '', U = x => LG_UNIT.test(f(x)) || /^(mililitros?|mls?|milliliters?|millilitres?|graus|grados|degres|degrees|celsius)$/.test(f(x)), LC = lgLc(L), str = ' ' + c.map(f).join(' ') + ' ';
    if (!/^(temp|breast|bottle|nappy)$/.test(k || '') || LG_CORR_W[LC].test(str)) return [c];
    const tms = c.map((x, q) => lgTimeAt(L, c, q) ? q : -1).filter((q, n, z) => q >= 0 && (!n || q > z[n - 1] + 1)), stop = x => numW(x) || U(x) || LG_TW.test(f(x)) && !L.joiners.test(f(x)) && !PREP0.test(f(x)) && !/^(a|as|o|os|the|la|le|el|las|los|at|em|in|en|de)$/.test(f(x));
    let j = -1;
    if (k === 'temp') {
      if (/ (subiu|desceu|baixou|passou|foi|para|entre|went|from|between|rose|dropped|to|subio|bajo|paso|entre|monte|montee|descendu|descendue|passe|passee) /.test(str)) return [c];
      const sl = lgSlots(L, c), val = c.map((x, q) => { const v = parseFloat(f(x).replace(/[,p]/, '.')); return /^\d/.test(f(x)) && !sl.time[q] && (v >= 34 && v < 43 || v >= 95 && v <= 108) && !/^(ml|mls|min\w*|horas?|hours?|heures?|cm|gotas?|drops|gouttes|segundos?|dias?|days?|jours?)$/.test(f(c[q + 1])) ? q : -1; }).filter(q => q >= 0);
      // three or more ("39,6 graus, há bocado 38,5 de temperatura outra vez, 39,3 de temperatura de novo"): only when each one has its unit or the word
      const said = q => U(c[q + 1]) || /^(de|of)$/.test(f(c[q + 1])) && lgKindW(L, f(c[q + 2])) === 'temp';
      if (val.length < 2 || val.length > 5 || val.length > 2 && !val.every(said) || f(c[val[0]]) === f(c[val[1]])) return [c];
      const [a, b] = val, mid = c.slice(a + 1, b); if (!mid.some((x, q) => lgTimeAt(L, c, a + 1 + q) || U(x) || lgKindW(L, f(x)) === 'temp')) return [c];
      const t2 = tms.filter(q => q > a && q < b); if (t2.length > (tms[0] < a ? 0 : 1)) j = t2[t2.length - 1]; else { j = b; while (j > a + 1 && !stop(c[j - 1]) && !(said(a) && lgKindW(L, f(c[j - 1])) === 'temp')) j--; }
    } else if (k === 'bottle') { // "biberão de 190 ml, biberão de 150 outra vez": the words say that it is another one
      if (!LG_AGAIN_PROOF.test(str)) return [c]; const sl = lgSlots(L, c), val = c.map((x, q) => { const v = parseFloat(f(x).replace(',', '.')); return /^\d/.test(f(x)) && !sl.time[q] && !lgTimeAt(L, c, q) && v >= 30 && v <= 350 && !/^(min\w*|horas?|hours?|heures?|graus|gotas?|drops|gouttes|g|gramas?)$/.test(f(c[q + 1])) ? q : -1; }).filter(q => q >= 0);
      if (val.length !== 2 || f(c[val[0]]) === f(c[val[1]])) return [c];
      j = c.findIndex((x, q) => q > val[0] && q < val[1] && !U(x) && (x.st || kindOf(f(x)) === 'bottle') && !/^(de|do|no|of|from|in|du|dans|del|en)$/.test(f(c[q - 1])) && !(/^(um|o|a|the|un|une|le|el)$/.test(f(c[q - 1])) && /^(de|do|no|of|from|in|du|dans|del|en)$/.test(f(c[q - 2])))); if (j < 0) return [c];
      // the hour said between the two is of the first ("200 ml around 12 20 bottle of 190"), unless an "and" came before it
      const tm = q => sl.time[q] || lgTimeAt(L, c, q), e = c.findIndex((x, q) => q > val[0] && q < j && L.joiners.test(f(x)) && !tm(q - 1)); while (j > val[0] + 1 && !(e < 0 && tm(j - 1)) && !stop(c[j - 1])) j--;
    } else if (k === 'nappy') { // "fez cocó e xixi e fralda com cocó às 6": the nappy named again, with again what the first already had
      const ag = LG_AGAIN_PROOF.test(str), nn = q => c.slice(0, q).some(x => L.nouns.test(f(x)) && kindOf(f(x)) === 'nappy');
      j = c.findIndex((x, q) => q > 1 && (L.joiners.test(f(c[q - 1])) || ag && nn(q) && !/^(a|o|as|os|na|no|da|do|de|the|la|le|el|en|dans|in|of|uma|un|une|una)$/.test(f(c[q - 1]))) && L.nouns.test(f(x)) && kindOf(f(x)) === 'nappy' && !L.dirty.test(' ' + f(x) + ' ') && !L.wet.test(' ' + f(x) + ' '));
      // "troquei a fralda, foi feito, troquei a fralda agora mesmo outra vez": it begins at its verb; "fez xixi e cocó, fralda com cocó de novo"
      if (j < 0 && ag) j = c.findIndex((x, q) => q > 1 && x.st && nn(q) && L.nouns.test(f(c[q + 2])) && kindOf(f(c[q + 2])) === 'nappy' && /^(a|o|the|la|le|el|una|une|uma)$/.test(f(c[q + 1])));
      const had = q => c.slice(0, q).some(x => L.dirty.test(' ' + f(x) + ' ') || L.wet.test(' ' + f(x) + ' '));
      if (j < 0 && ag) j = c.findIndex((x, q) => q > 1 && had(q) && L.nappy.test(' ' + f(x) + ' ') && /^(com|with|con|avec)$/.test(f(c[q + 1])) && !/^(a|o|na|no|da|do|de|the|la|le|el|en|dans|in|of|uma|un|une|una|com|with|con|avec)$/.test(f(c[q - 1])));
      if (j < 0) return [c];
      const a = ' ' + c.slice(0, j).map(f).join(' ') + ' ', b = ' ' + c.slice(j).map(f).join(' ') + ' '; if (!(L.dirty.test(a) && L.dirty.test(b) || L.wet.test(a) && L.wet.test(b) || ag && (nn(j) || had(j)) && (c[j].st || L.dirty.test(b) || L.wet.test(b)))) return [c];
    } else {
      const w = c.map((x, q) => (x.st || kindOf(f(x)) === 'breast') && kindOf(f(x)) === 'breast' && !(q && /^(na|no|nas|nos|da|do|das|dos|de|a|ao|on|the|en|el|la|au|du|le|les|left|right)$/.test(f(c[q - (numW(c[q - 1]) && q > 1 ? 2 : 1)]))) ? q : -1).filter(q => q >= 0);
      // "mamada 12 minutos e mamou 10 minutos na direita outra vez": two lengths, and the words say that it is another one
      const mi = c.map((x, q) => /^\d/.test(f(x)) && /^(min\w*)$/.test(f(c[q + 1])) && !L.ago.test(c.slice(Math.max(0, q - 1), q + 2).map(f).join(' ')) ? q : -1).filter(q => q >= 0);
      if (w.length === 2 && c[w[1]].st && LG_AGAIN_PROOF.test(' ' + c.slice(w[1]).map(f).join(' ') + ' ') && c.slice(w[0], w[1]).some((x, q) => L.left.test(' ' + f(x)) || L.right.test(' ' + f(x)) || L.both.test(' ' + f(x) + ' ') || mi.includes(w[0] + q))) j = w[1]; // "mamada no peito esquerdo, mamou há 45 minutos outra vez"
      else if (w.length === 2 && mi.length === 2 && w[0] < mi[0] && mi[0] < w[1] && w[1] < mi[1] && L.joiners.test(f(c[w[1] - 1])) && LG_AGAIN_PROOF.test(str)) j = w[1];
      else if (w.length !== 2 || tms.length !== 2 || w[0] > tms[0] || c.slice(0, tms[1]).some((x, q) => /^(das|from|de|desde|des)$/.test(f(x)) && lgTimeAt(L, c, q))) return [c];
      else if (w[1] < tms[0]) return [c]; else j = Math.min(w[1], tms[1]);
    }
    const jn = L.joiners.test(f(c[j - 1])) ? 1 : L.joiners.test(f(c[j])) ? 0 : -1, A = c.slice(0, jn === 1 ? j - 1 : j), B = c.slice(jn === 0 ? j + 1 : j);
    if (!A.length || !B.length || kindC(A) !== k) return [c];
    if (kindC(B) !== k) { const h = A.find(x => lgKindW(L, f(x)) === k); if (!h) return [c]; B.unshift({ ...h, syn: 1, st: 0, pc: 0, pd: 0, thn: 0, jn: 0, rep: 0, dup: 0, mv: 0 }); }
    B[0] = { ...B[0], dup: 2, jn: jn < 0 ? 0 : 1 }; return k === 'temp' ? [A, ...twoIn(B)] : [A, B];
  }
  // Two values of the same sort, each with what goes with it, joined by "e" in one action: two actions
  // ("120 ml de leite materno e 30 ml de leite artificial", "febre de 38,5 às 8 e 37,2 às 10", "cocó verde às 8 e
  // amarelo às 10", "2,5 ml de paracetamol às 8 e 2,5 ml às 14"). The second part gets the words that say the action
  // (copied, not shown again). A feed at the breast keeps its two sides in one record (minutes of each side, lgSideMins).
  function valSplit(list) {
    const out2 = [];
    for (const c0 of list) {
      // (an amount of milk with no word of the action, "dei 120 ml de leite materno": a bottle)
      // ("breast milk" with an amount is a bottle of it, not a feed at the breast)
      let c = c0, k0 = (k => k === 'breast' && lgSlots(L, c).set.has('a:vol') ? 'bottle' : k)(kindC(c)) || (lgSlots(L, c).set.has('a:vol') && /\b(leite|leche|lait|milk|formula|formule)\b/.test(c.map(x => x.f).join(' ')) ? 'bottle' : null);
      while (c && /^(bottle|temp|nappy|solid|med|pump)$/.test(k0 || '')) {
        // at an "e" (dropped), or where two pieces were joined (kept: "e depois 37,2", "materno 30 ml")
        const sl = lgSlots(L, c), cut = (() => { for (let j = c.length - 1; j > 0; j--) { const jn = L.joiners.test(c[j].f) && j < c.length - 1, tc = !jn && sl.time[j - 1] && /^\d/.test(c[j - 1].f) && /^\d/.test(c[j].f) && c[j + 1] && /^(ml|mls|mililitros?|millilitres?|milliliters?|gotas|gouttes|drops|graus|grados|degres|degrees|g|gramas|gramos|grammes|grams|kg)$/.test(c[j + 1].f); if (!(jn || c[j].mj || c[j].pj || tc) || sl.time[j] || c[j].syn) continue; // (tc: a value with its unit right after the clock time of the part before, the "e" not heard: "às 13 34 ml de dipirona")
          // (not inside an hour and its minutes the time words of which were not heard: "umas doze e 40")
          if (jn && !sl.time[j - 1] && /^\d{1,2}$/.test(c[j - 1].f) && +c[j - 1].f <= 23 && !(c[j + 2] && (PREP0.test(c[j + 2].f) || /^(graus|degrees|grados|degres)$/.test(c[j + 2].f))) && c[j + 1] && /^\d{1,2}$/.test(c[j + 1].f) && +c[j + 1].f < 60 && !(c[j + 2] && LG_U.some(([, re]) => re.test(c[j + 2].f)))) continue;
          const A = c.slice(0, j), B = c.slice(jn ? j + 1 : j); if (kindC(B) && kindC(B) !== k0 || B.some(x => x.st) || LG_CORR_W[lgLc(L)].test(' ' + B.map(x => x.f).join(' ') + ' ')) continue;
          const a = lgSlots(L, A), b = lgSlots(L, B, a.unit);
          const share = [...b.set].filter(x => a.set.has(x) && (x !== 'col' || a.set.has('t') && b.set.has('t')));
          if (share.some(x => x !== 't') && a.first >= 0 && b.first >= 0) return { j, a, jn }; } return null; })();
        if (!cut) break;
        const A = c.slice(0, cut.j), B = c.slice(cut.jn ? cut.j + 1 : cut.j), pre = A.slice(0, cut.a.first).filter(x => !lgTimeAt(L, A, A.indexOf(x)));
        // (a medicine of its own in the second part, "e 5 ml de ben-u-ron", "et Doliprane 2 ml": nothing of the first one)
        // (a word of the medicine's own, not "outra vez", "again", "encore", "outra dose": those say the same medicine again)
        const NV1 = typeof nluVocab === 'function' ? nluVocab().words : new Set(), RPT = /^(outra|outro|outras|outros|vez|novamente|novo|nova|ainda|mais|otra|otro|nuevo|nueva|again|another|more|once|encore|autre|nouveau|nouvelle|plus|dose|doses|toma|tomas|prise|medicamento|remedio|medicine|medication|medicament|medicamento)$/;
        const named = x => !RPT.test(x.f) && (L.med.test(' ' + x.f + ' ') || x.f.length >= 4 && !NV1.has(x.f) && !LG_TW.test(x.f) && !LG_LINK.test(x.f) && !L.joiners.test(x.f) && !PREP0.test(x.f) && !LG_U.some(([, re]) => re.test(x.f)) && !/^\d/.test(x.f) && !(NLU_NUM[lgLc(L)] || NLU_NUM.pt).w[x.f] && !L.starters.test(x.f));
        const bb0 = lgSlots(L, B, cut.a.unit), own = k0 === 'med' && (B.some((x, k) => !RPT.test(x.f) && (L.med.test(' ' + x.f + ' ') || B[k + 1] && !RPT.test(B[k + 1].f) && L.med.test(' ' + x.f + ' ' + B[k + 1].f + ' '))) || B.slice(0, Math.max(0, bb0.first)).some(named));
        let head = own ? pre.filter(x => !L.med.test(' ' + x.f + ' ') && !(x.f.length >= 4 && !L.starters.test(x.f) && !LG_LINK.test(x.f))) : pre; if (!own && !kindC(pre)) { const q = A.findIndex((x, k) => !LG_U.some(([, re]) => re.test(x.f)) && !/^\d/.test(x.f) && !milkW(A, k) && (kindOf(x.f) === k0 || k0 === 'med' && L.med.test(' ' + x.f + ' '))); if (q >= 0) head = pre.concat(A.slice(q, q + (A[q + 1] && !L.med.test(' ' + A[q].f + ' ') && L.med.test(' ' + A[q].f + ' ' + A[q + 1].f + ' ') && !/^\d/.test(A[q + 1].f) ? 2 : 1)).filter(x => !pre.includes(x))); }
        // a bare number that took the unit of the part before says it ("tirei 70 ml da esquerda e 50 da direita")
        const bb = lgSlots(L, B, cut.a.unit); if (bb.bare >= 0) { const u = { vol: 'ml', g: 'g', drop: 'gotas', min: 'min', tab: 'comprimidos', spoon: 'colher' }[cut.a.unit] || 'ml'; B.splice(bb.bare + 1, 0, { w: u, f: u, syn: 1 }); }
        out2.push(A); c = head.map(x => ({ ...x, syn: 1, st: 0, pc: 0, pd: 0, thn: 0, jn: 0, rep: 0, dup: 0 })).concat(B); if (c[head.length]) c[head.length].jn = 1; if (c[0]) c[0].vs = 1;
      }
      out2.push(c);
    }
    return out2;
  }
  const hasT = cl => cl.some((x, q) => lgTimeAt(L, cl, q)), act = cl => cl.some((x, k) => x.st || kindOf(x.f) || L.noteCue.test(x.f) && cl.slice(Math.max(0, k - 4), k).some(y => /^(estava|esteve|ficou|andou|tava|was|got|seemed|estaba|estuvo|anduvo|etait|ete)$/.test(y.f))) || !!kindC(cl);
  // (not a time said again right after itself: "às 4 às 4 e 10" stays one time, in doubt)
  const hr = (p, z) => { const d = p.slice(z, z + 4).find(y => /^\d/.test(y.f || '')); return d && parseInt(d.f); };
  const own = (p, q) => p.slice(0, q).some((x, z) => lgTimeAt(L, p, z) && !(PREP0.test(p[z].f) && PREP0.test(p[q].f) && hr(p, z) === hr(p, q) && p.slice(z + 1, q).every(y => !y.f || (LG_TW.test(y.f) || PREP0.test(y.f)) && !L.joiners.test(y.f))) && !(/^(as|ate|to|until|a|hasta)$/.test(p[z].f) && p.slice(Math.max(0, z - 8), z).some((y, n) => /^(das|from|de|desde)$/.test(y.f) && lgTimeAt(L, p, Math.max(0, z - 8) + n))));
  // "jantou sopa às 9 e 5 há 40 minutos, e biberão de 220": the part has its own time already, so a second one closing it is the next one's
  for (let k = 1; k < out.length; k++) { const c = out[k], p = out[k - 1];
    // "vitamine d à 1h50 et vers 2h35 du matin s'est réveillée": a time on its own, after a part with a time, is the next action's
    if (c[0] && !act(c) && hasT(c) && act(p) && hasT(p) && out[k + 1] && act(out[k + 1]) && !hasT(out[k + 1])) { out[k + 1] = c.concat(out[k + 1]); out[k + 1][0].mv = 1; out.splice(k, 1); for (let n = amb.length - 1; n >= 0; n--) { if (amb[n].at === k || amb[n].at === k + 1) amb.splice(n, 1); else if (amb[n].at > k) amb[n].at--; } k--; continue; }
    if (!c[0] || !act(p) || !act(c)) continue;
    // "esteve de bruços e 3 minutos dei mama": a duration right after the joining word is the action's before it, when it has none
    if (!c[0].pc && !c[0].thn && /^\d+$/.test(c[0].f) && /^(min\w*|minutos?|minutes?)$/.test((c[1] || {}).f || '') && c[2] && c[2].st && /^(sleep|breast|tummy|pump|bath)$/.test(kindC(p) || '') && !p.some(x => /^(min\w*|minutos?|minutes?|horas?|hours?|heures?)$/.test(x.f)) && !hasT(p)) { out[k - 1] = p.concat(c.splice(0, 2)); c[0].mv = 1; continue; }
    // "mamada 25 minutos e nas duas às 7 e 15 almoçou": the breast said at the start is the one before's, with its time
    { const a0 = c.findIndex(x => x.st || kindOf(x.f)), pre = a0 > 0 ? ' ' + c.slice(0, a0).map(x => x.f).join(' ') + ' ' : '';
      if (a0 > 0 && /^(breast|pump)$/.test(kindC(p) || '') && !/^(breast|pump)$/.test(kindC(c.slice(a0)) || '') && !lgTimeAt(L, c, 0) && !lgTimeAt(L, c, 1) && !PREP0.test(c[0].f) && !/^(a|al|las|la|sobre|hacia|vers|at|around)$/.test(c[0].f) && [L.both, L.left, L.right].some(re => re.test(' ' + c.slice(0, Math.min(a0, 2)).map(x => x.f).join(' ') + ' ')) && c.slice(2, a0).some((x, q) => lgTimeAt(L, c, 2 + q)) && !c[0].pc) { out[k - 1] = p.concat(c.splice(0, a0)); c[0].mv = 1; continue; } }
    // "bebeu 60 ml e à uma está bem-disposto à uma e meia": the part has its own time later, so the one opening it is the one before's
    if (!c[0].pc && !c[0].thn && lgTimeAt(L, c, 0) && !/^(das|from|de|desde|dalle|des)$/.test(c[0].f) && !hasT(p)) { let te = 1; while (te < c.length && LG_TW.test(c[te].f || '') && !lgKindW(L, c[te].f || '')) te++; const rest = c.slice(te);
      if (te < c.length && act(rest) && rest.some((x, z) => lgTimeAt(L, rest, z) && !(x.f === 'a' && rest[z - 1] && rest[z - 1].f === 'y'))) { out[k - 1] = p.concat(c.splice(0, te)); c[0].mv = 1; for (let n = amb.length - 1; n >= 0; n--) if (amb[n].at === k) amb.splice(n, 1); continue; } }
    let q = -1; for (let z = p.length - 1; z > 0; z--) if (lgTimeAt(L, p, z) && !(p[z].f === 'a' && p[z - 1].f === 'y')) { q = z; break; }
    // the end of "das 11 e 5 às 11 e 50" goes with its start
    if (q > 0 && /^(as|ate|to|until|a|hasta)$/.test(p[q].f)) for (let z = q - 1; z >= Math.max(0, q - 8); z--) if (/^(das|from|de|desde)$/.test(p[z].f) && lgTimeAt(L, p, z)) { if (!p.slice(z + 2, q).some((y, n) => /^(as|ate|to|until|a|hasta)$/.test(y.f) && lgTimeAt(L, p, z + 2 + n))) q = z; break; }
    // "fez xixi das 13h45 às 14h05 dormiu": a span of time is not a nappy's or a weight's, it is the sleep's after it
    const span = q > 0 && /^(das|from|de|desde)$/.test(p[q].f) && (/^(nappy|weight|height|temp|med|solid|bottle|note|sym)$/.test(kindC(p.slice(0, q)) || '') && /^(sleep|breast|tummy|pump|bath)$/.test(kindC(c) || '') || kindC(p.slice(0, q)) === 'breast' && kindC(c) === 'sleep' && !c[0].jn && !c[0].pc && !c[0].thn && c.length <= 3);
    // "comió papilla hace media hora a las 4 y 10 baño a las 4 y 40 se tomó 230 ml": with the next one's closing time going on too
    if (q > 0 && hasT(c) && own(p, q) && !p.slice(q).some(x => x.st || kindOf(x.f)) && act(p.slice(0, q)) && out[k + 1] && out[k + 1][0] && !out[k + 1][0].pc && act(out[k + 1]) && !hasT(out[k + 1])) {
      let q2 = -1; for (let z = c.length - 1; z > 0; z--) if (lgTimeAt(L, c, z) && !(c[z].f === 'a' && c[z - 1].f === 'y')) { q2 = z; break; }
      if (q2 > 0 && !c.slice(q2).some(x => x.st || kindOf(x.f)) && act(c.slice(0, q2)) && !hasT(c.slice(0, q2))) { out[k + 1] = c.splice(q2).concat(out[k + 1]); out[k + 1][0].mv = 1; out[k] = p.splice(q).concat(c); out[k][0].mv = 1; for (let n = amb.length - 1; n >= 0; n--) if (amb[n].at === k || amb[n].at === k + 1) amb.splice(n, 1); continue; } }
    if (q > 0 && !hasT(c) && !p.slice(q).some(x => x.st || kindOf(x.f)) && act(p.slice(0, q)) && (own(p, q) || span)) { const sq = span && kindC(p.slice(0, q)) === 'breast'; out[k] = p.splice(q).concat(c); out[k][0].mv = 1; if (sq) { out[k][0].sq = 1; p[0].sq = 1; } for (let n = amb.length - 1; n >= 0; n--) if (amb[n].at === k) amb.splice(n, 1); } }
  const res = merge(out);
  // "on the right breast 7 | drops of paracetamol": a number left before the dose unit that opens a medicine goes with it
  for (let k = 1; k < res.length; k++) { const A = res[k - 1], C = res[k]; if (A.length > 1 && C.length > 1 && /^\d/.test(A[A.length - 1].f) && /^(gotas?|drops?|gouttes?|ml|mililitros|millilitres|comprimidos?|tablets?|comprimes?)$/.test(C[0].f) && kindC(C) === 'med') res[k] = [A.pop()].concat(C); }
  // "drank 40 ml around 11, four ml of ibuprofen": the amount said just before a medicine is its dose
  for (let k = 1; k < res.length; k++) { const A = res[k - 1], n = A.length; if (kindC(res[k]) !== 'med' || n < 3) continue;
    let e = n; if (/^(of|de|d|du|del)$/.test(A[e - 1].f)) e--;
    const rest = A.slice(0, e - 2), rk = e - 2 > 0 && kindC(rest);
    if (e < n && e >= 2 && /^(ml|mililitros|millilitres|gotas?|drops?|gouttes?)$/.test(A[e - 1].f) && /^\d/.test(A[e - 2].f) && rk && (!/^(bottle|pump)$/.test(rk) || rest.some(x => /^\d/.test(x.f)))) { res[k] = A.slice(e - 2).concat(res[k]); res[k - 1] = A.slice(0, e - 2); }
  }
  // a time on the border of two actions, with no comma or "and" to tell where it goes ("bebeu 120 ml há 2 horas chorou"):
  // the other reading too, so the person is asked
  // "breastfed on the left 10 minutes ago ate peach": a time opening a part, with no pause before it and none in the
  // part before: it can be either one's, so the other reading too, and the person is asked which
  for (let k = 1; k < out.length; k++) { const c = out[k], p = out[k - 1]; if (!c[0] || !act(p) || !act(c)) continue;
    if (c[0].pc || c[0].thn || c[0].mv || amb.some(a => a.at === k)) continue;
    // "esteve de bruços 5 min e pelas 2 e 10 tomou banho": after "e" too, the time can close the one before
    if (c[0].jn && !(lgTimeAt(L, c, 0) && !hasT(p) && /^(sleep|breast|tummy|pump|bath)$/.test(kindC(p) || '') && p.some(x => /^(min\w*|minutos?|minutes?)$/.test(x.f)))) continue;
    if (lgTimeAt(L, c, 0) && !hasT(p)) { const q = c.findIndex(x => x.st || kindOf(x.f)); if (q > 0 && !hasT(c.slice(q))) amb.push({ at: k, n: q, dir: 'toPrev' }); continue; }
    // the mirror: a time closing a part, the next part with none ("caca vers 16 heures 25 biberon de 190")
    let q = -1; for (let z = p.length - 1; z > 0; z--) if (lgTimeAt(L, p, z) && !(p[z].f === 'a' && p[z - 1].f === 'y')) { q = z; break; }
    // the end of "das 11 e 5 às 11 e 50" goes with its start
    if (q > 0 && /^(as|ate|to|until|a|hasta)$/.test(p[q].f)) for (let z = q - 1; z >= Math.max(0, q - 8); z--) if (/^(das|from|de|desde)$/.test(p[z].f) && lgTimeAt(L, p, z)) { if (!p.slice(z + 2, q).some((y, n) => /^(as|ate|to|until|a|hasta)$/.test(y.f) && lgTimeAt(L, p, z + 2 + n))) q = z; break; }
    if (q > 0 && !hasT(c) && !p.slice(q).some(x => x.st || kindOf(x.f)) && act(p.slice(0, q))) {
      amb.push({ at: k, n: p.length - q, dir: 'toNext' }); continue; }
    // "pañal mojado a las 9 estuvo boca abajo 10 minutos hace 1 hora hizo la siesta": each closing time can be the next
    // action's, one after the other
    const d = out[k + 1]; let q2 = -1; for (let z = c.length - 1; z > 0; z--) if (lgTimeAt(L, c, z) && !(c[z].f === 'a' && c[z - 1].f === 'y')) { q2 = z; break; }
    if (q > 0 && q2 > 0 && d && d[0] && !d[0].pc && !d[0].thn && act(d) && !hasT(d) && !p.slice(q).some(x => x.st || kindOf(x.f)) && act(p.slice(0, q)) && !c.slice(q2).some(x => x.st || kindOf(x.f)) && act(c.slice(0, q2)) && !hasT(c.slice(0, q2)))
      amb.push({ at: k, n: p.length - q, n2: c.length - q2, dir: 'chain' }); }
  res.alts = amb.slice(0, 2).map(a => { const o = out.map(c => c.slice()); if (!o[a.at] || !o[a.at - 1]) return null; if (a.dir === 'toPrev') o[a.at - 1] = o[a.at - 1].concat(o[a.at].splice(0, a.n)); else { if (a.dir === 'chain') o[a.at + 1] = o[a.at].splice(o[a.at].length - a.n2, a.n2).concat(o[a.at + 1]); o[a.at] = o[a.at - 1].splice(o[a.at - 1].length - a.n, a.n).concat(o[a.at]); } return o[a.at].length && o[a.at - 1].length ? merge(o) : null; }).filter(Boolean);
  return res;
}
// Does a time start at word k ("às 14", "há 10 min", "das 3 às 4", "il y a 5 min")?
function lgTimeAt(L, c, k) {
  const f = i => c[i] ? c[i].f : '', TP = { pt: /^(as|a|pelas|ha|cerca|perto)$/, en: /^(at|around|about|by)$/, es: /^(a|sobre|hacia|hace|como)$/, fr: /^(a|vers)$/ }[L === LG.en ? 'en' : L === LG.es ? 'es' : L === LG.fr ? 'fr' : 'pt'];
  const UNIT = /^(ml|mililitros|millilitres|kg|cm|gotas?|drops?|gouttes?|oz|g|graus|degrees|degres|grados|kilos?|quilos?)$/;
  // "agora há pouco": the middle of a vague time is not the start of one
  if (k > 0 && L.vague) { const m = L.vague.exec(c.slice(k - 1, k + 4).map(x => x.f).join(' ')); if (m && m.index === 0) return false; }
  if (TP.test(f(k)) && /^\d{1,2}(h\d*|:\d\d)?(am|pm)?$/.test(f(k + 1)) && parseInt(f(k + 1)) <= 24 && !UNIT.test(f(k + 2)) && !/^(min\w*|minutes?|minutos?|segundos?|seconds?)$/.test(f(k + 2)) && !(L === LG.en && /^(about|around)$/.test(f(k)) && /^hours?$/.test(f(k + 2)))) return true; // "about 15 minutes" is how long
  // "ao meio-dia", "at noon", "à minuit"
  if (/^(ao|a|as|at|around|about|by|al|vers|pelo|pela|cerca|sobre|hacia)$/.test(f(k)) && /^(meio-dia|meiodia|meia-noite|meianoite|noon|midday|midnight|mediodia|medianoche|midi|minuit)$/.test(f(k + 1))) return true;
  // "at half past 5", "around a quarter to 9"
  if (L === LG.en && TP.test(f(k)) && (/^(half|quarter)$/.test(f(k + 1)) && /^(past|to)$/.test(f(k + 2)) && /^\d/.test(f(k + 3)) || f(k + 1) === 'a' && f(k + 2) === 'quarter' && /^(past|to)$/.test(f(k + 3)) && /^\d/.test(f(k + 4)))) return true;
  // "did a wee a little while ago": a vague time of its own counts as one
  if (L.vague && f(k)) { const m = L.vague.exec(c.slice(k, k + 5).map(x => x.f).join(' ')); if (m && m.index === 0) return true; }
  if (/^(las|la)$/.test(f(k + 1)) && /^(a|sobre|hacia)$/.test(f(k)) && /^\d/.test(f(k + 2))) return true;
  if (/^(de|desde)$/.test(f(k)) && /^(las|la)$/.test(f(k + 1)) && /^\d{1,2}(h\d*|:\d\d)?$/.test(f(k + 2)) && c.slice(k + 3, k + 10).some((x, i2) => /^(a|hasta)$/.test(x.f) && /^(las|la)$/.test(f(k + 4 + i2)))) return true; // "de las 10 y 55 a las 11"
  if (/^(das|from|de|desde)$/.test(f(k)) && /^\d{1,2}(h\d*|:\d\d)?$/.test(f(k + 1)) && parseInt(f(k + 1), 10) <= 24 && !UNIT.test(f(k + 2)) && !(f(k + 2) === 'de' && f(k + 3) !== 'la') && c.slice(k + 2, k + 9).some((x, i2) => /^(as|ate|to|until|till|a|hasta)$/.test(x.f) && /^(\d|las$|la$|meia|midi|minuit|noon|midnight|uma$|une$|one$)/.test(f(k + 3 + i2)) && !(x.f === 'a' && f(k + 1 + i2) === 'y'))) return true;
  if (/^(ha|hace|faz)$/.test(f(k)) && /^(\d|bocado|bocadinho|pouco|rato|un|unos)/.test(f(k + 1)) || f(k) === 'il' && f(k + 1) === 'y' && f(k + 2) === 'a' || /^\d+$/.test(f(k)) && /^(min\w*|hours?|h)$/.test(f(k + 1)) && f(k + 2) === 'ago') return true;
  return false;
}
const lgWords = c => c.map(x => x.w).join(' ').replace(/\s+([,.;:!?])/g, '$1').replace(/(\w)['’] /g, "$1'").trim();
// What was said after the action word, without the time: what was eaten, the name of a medicine.
function lgWhat(c, L, drop) {
  const keep = c.filter(x => !x.st && !/^z_/.test(x.w) && !L.starters.test(x.f) && !drop.test(' ' + x.f + ' ') && !/^[,.;:!?]$/.test(x.w) && !/^(tipo|genre|like|pronto|este|pues|bueno|bah|ben|euh|hum|ahn|uh|er|hmm)$/.test(x.f));
  while (keep.length && L.fillers.test(keep[0].f)) keep.shift();
  const why = L === LG.pt ? keep.findIndex((x, i) => i && /^(porque|pois|para|por|pq|quando|depois|antes)$/.test(x.f)) : -1; if (why > 0) keep.length = why; // the reason is not part of the name
  while (keep.length && L.fillers.test(keep[keep.length - 1].f)) keep.pop();
  return keep.map(x => x.w).join(' ').replace(/^[,;. ]+|[,;. ]+$/g, '').trim();
}
const lgMeds = () => { try { return S().meds.filter(x => x.name); } catch (e) { return []; } };

// What each kind of record may also mention without it being another record ("biberão de leite materno", "febre, dei ben-u-ron").
const LG_FITS = { breast: 'breast', bottle: 'bottle', solid: 'solid', feed: 'breast bottle solid', nappy: 'nappy', sleep: 'sleep woke', med: 'med temp sym', temp: 'temp sym med', sym: 'sym temp med', growth: 'weight height', tummy: 'tummy', pump: 'pump', bath: 'bath', note: 'note', woke: 'woke sleep' };
// The words of a part without its time and without the little words around it: "a vomitou um pouco às 20:00" → "Vomitou um pouco".
function lgNoTime(L, ws, now) {
  const n = lgNorm(ws.join(' ')), t = lgTime(L, L === LG.en ? n : n, now);
  if (t.at < 0 || !t.cl) return ws;
  const a = n.slice(0, t.at).split(' ').filter(Boolean).length, k = n.substr(t.at, t.cl).trim().split(/\s+/).filter(Boolean).length;
  const out = ws.filter((w, i) => i < a || i >= a + k);
  // "de la mañana", "da tarde" right after the time are part of it
  for (const re of [L.am, L.pm]) { const tail = lgNorm(out.slice(a).join(' ')), m = re && re.exec(tail); if (m && m.index === 0) { out.splice(a, m[0].split(' ').length); break; } }
  return out;
}
/* "la bañé y luego…": the verb alone, cut from the sentence, is written as what it was */
const lgBathed = t => /^(?:ba[ñn](?:é|e|ó|o|amos|ado|ada|aron))$/i.test(t) ? 'Baño' : /^(?:baign[ée]e?|lav[ée]e?)$/i.test(t) ? 'Bain' : /^bathed$/i.test(t) ? 'Bath' : t;
function lgSaid(L, c, now, keepCase) {
  let ws = lgNoTime(L, lgWords(c).split(' ').filter(Boolean), now);
  const lose = w => { const f = lgNorm(w).replace(/[^a-z0-9-]/g, ''); return !f || LG_LINK.test(f) || L.fillers.test(f) && !/^(pouco|bocado|bocadinho|muito|bem)$/.test(f) || LG_HES.test(f) || L.then.test(f) || /^(tipo|pronto|entao|so|like|well|so|pues|bueno|genre|alors|puis|ensuite|depois|then|luego|despues)$/.test(f); };
  while (ws.length && lose(ws[0])) ws.shift();
  while (ws.length && (lose(ws[ws.length - 1]) && !/^(pouco|bocado|bocadinho)$/.test(lgNorm(ws[ws.length - 1])) || /^[,.;:!?]+$/.test(ws[ws.length - 1]))) ws.pop();
  const x = ws.join(' ').replace(/[\s,;:]+$/, '').trim() || lgWords(c);
  return (keepCase ? x : x.charAt(0).toUpperCase() + x.slice(1)).slice(0, 300);
}
// A part with no action said: worth a "Não percebi" only when something in it could be one heard wrong
// (a number, or a word no list knows that looks like an action word), never for "foi feito" or "tranquilo".
const LG_GAVE = /^(tomou|tomamos|dei|demos|deu|di|dio|dimos|tomo|gave|give|given|took|take|taken|had|have|donne|pris|pas|eu)$/, LG_NEG = /^(nao|nem|nunca|ainda|no|ni|todavia|not|never|didn'?t|hasn'?t|haven'?t|wasn'?t|did|has|have|n|ne|jamais)$/, LG_GLITIC = /^(lhe|o|a|me|se|le|la|lo|lui|l|ai|avons|ja|ya)$/;
function lgHushed(c) {
  const W = c.filter(x => !/^[,.;:!?]$/.test(x.w)); if (!W.length || !W.every(x => /^\W*z_/.test(x.w) || !/\p{L}{3}/u.test(x.w))) return false;
  const t = ' ' + W.map(x => lgNorm(x.w.replace(/^\W*z_/, ''))).join(' ') + ' ';
  return /\b(?:mamou|mamar|biberao|fralda|xixi|coco|sesta|adormeceu|dormiu|acordou|extracao|bomba|bebeu|febre|vomitou|bolsou)\b/.test(t) && /\d|\b(?:as|ao|a|ha|desde) (?:uma|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|meio|meia|quarto|vinte|quinze)\b|\b(?:minutos|ml|graus)\b/.test(t) &&
    !/\b(?:pai|mae|papa|mama|avo|avos|man[oa]|irmao|irma|gat[oa]|cao|cadela|vizinh[oa]|prim[oa]|ti[oa]|eu|se|quando|amanha|logo|costuma|nao|nem|quer|queria|quem|euros|vou|vamos|comprei|comprar|medic[oa]|pediatra|livro|la fora|na rua|meses|dela|deles|sempre|antigamente|tempo|novela|jogo|filme|trabalho)\b/.test(t);
}
function lgSuspect(L, c) {
  const V = lgVoc(L), lc = lgLc(L), FN = typeof VF_FUN === 'object' ? VF_FUN[lc] : null, DM = typeof VF_DOM === 'object' ? VF_DOM[lc] : null;
  const P = lgPieces(L), ACT = V.act.filter(w => w.length >= 5);
  // a sentence of its own ("deu a primeira risadinha hoje") is shown; one or two loose words are not
  if (c.filter(x => /^[a-z]{3,}$/.test(x.f || '') && !(FN && FN.has(x.f)) && !L.fillers.test(x.f) && !LG_LINK.test(x.f) && !LG_HES.test(x.f)).length >= 3) return true;
  const MAP = typeof VF_MAP === 'object' && VF_MAP[lc] || {}, F = c.map(x => x.f || '');
  // "então, deu, Ben-u-ron às 7": a verb of doing alone, between hesitations, says nothing of its own (the action comes next)
  const DO = /^(deu|dei|demos|fez|fiz|tomou|tomei|teve|tem|tinha|pus|did|had|gave|took|got|has|hizo|hice|dio|di|dimos|tomo|tuvo|tiene|puse|fait|fais|donne|donnee|pris|eu|avait|mis)$/;
  const bare = F.filter(w => /^[a-z]/.test(w) && (DO.test(w) || !(FN && FN.has(w))) && !L.fillers.test(w) && !LG_HES.test(w) && !LG_LINK.test(w) && !/^(entao|depois|then|so|well|also|tambem|luego|despues|entonces|bueno|alors|puis|ensuite|aussi|bon|tipo|like|genre|pues|este|bah|ben|euh|eh|em|ok|pronto)$/.test(w));
  if (bare.length === 1 && DO.test(bare[0]) && !F.some(w => /^\d/.test(w))) return false;
  // a word of an action phrase ("foi e dormir"), a word the recogniser often mishears ("did a we"), or a word cut in two ("xi tipo xi")
  if (F.some((w, i) => w.length >= 2 && (V.all.has(w) && !(FN && FN.has(w)) && !/^(a|o|e|de|da|do|um|uma|the|of|and|y|el|la|le|et)$/.test(w) || MAP[w] || F.slice(i + 1, i + 3).some(v => /^[a-z]+$/.test(v) && lgKindW(L, w + v))))) return true;
  // "did a we", "fez tipo xi": a verb of doing and a short word no list knows (the action word heard wrong)
  const glued = w => { for (let k = 2; k <= 3; k++) { const a = w.slice(0, k), b = w.slice(k); if (b.length >= 2 && FN && FN.has(b)) return a; } return w; }; // "weand": "we" and "and"
  if (F.some(w => L.starters.test(w)) && F.map(glued).some(w => /^[a-z]{2,3}$/.test(w) && !V.all.has(w) && !(FN && FN.has(w)) && !(DM && DM.has(w)) && !L.fillers.test(w) && !LG_HES.test(w) && !/^(tipo|like|genre|pues|este|bah|ben|euh|eh|em|ne|né|ok|yes|sim|oui|si|no|nao|non|bom|bem)$/.test(w))) return true;
  return c.some(x => { const w = x.f || ''; if (/^\d/.test(w) || lgKindW(L, w) || L.noteCue.test(' ' + w + ' ')) return true;
    if (/^[a-z]{5,}$/.test(w) && !lgKnown(L, w) && V.act.some(a => a.length > w.length && (a.endsWith(w) || a.startsWith(w)))) return true; if (!/^[a-z]{4,}$/.test(w) || lgKnown(L, w) || FN && FN.has(w) || DM && DM.has(w) || typeof nluVocab === 'function' && nluVocab().words.has(w)) return false;
    return [...Array(w.length - 3).keys()].some(q => P.has(w.slice(q, q + 4))) || typeof nluDist === 'function' && ACT.some(a => a[0] === w[0] && Math.abs(a.length - w.length) <= 2 && nluDist(w, a, 2) <= 2); });
}
// 4-letter pieces of the action words (not weights and measures: "tranquilo" is not "quilos")
const lgPieces = L => { const V = lgVoc(L); return V._p || (V._p = new Set(V.act.filter(c => c.length >= 4 && !/^(weight|height|len|temp)$/.test(lgKindW(L, c) || '')).map(c => c.slice(0, 4)).concat(V.stems.filter(st => st.length >= 4).map(st => st.slice(0, 4))))); };
// The last saved record of a kind ("depois de mamar": the last breastfeed)
function lgLastSaved(kind) { try { const k = /^(breast|bottle|solid|feed)$/.test(kind) ? 'feed' : kind === 'symptom' ? 'sym' : kind; const r = list(k).find(x => k !== 'feed' || kind === 'feed' || x.m === kind); return r || null; } catch (e) { return null; } }
const lgRecKind = r => r._upd ? 'sleep' : r._k || (r.k === 'feed' ? r.m || 'feed' : r.k);
// A part of the clause that names another action than the records it gave: "Não percebi: …", never a lost record.
const LG_HES = /^(hum|ahn|hmm|uh|um|er|euh|bah|ben|eh|ehm|em)$/, LG_HESL = { pt: /^(hum|ahn|hmm|eh)$/, en: /^(uh|um|er|hmm|uhm)$/, es: /^(eh|em|ehm|mmm)$/, fr: /^(euh|bah|ben|hum|hmm)$/ };
const LG_LINK = /^(de|da|do|das|dos|a|o|as|os|ao|com|em|na|no|of|the|with|at|in|on|del|la|el|los|las|con|en|le|les|du|des|au|avec|et|e|y|and|que)$/;
const LG_AMT = /^(ml|mililitros|millilitres|milliliters|oz|onca|ounces|gotas|drops|gouttes)$/;
const LG_UNIT = /^(\d.*|ml|mililitros|millilitres|oz|onca|mil|mils|mls|emele|kg|g|gramas|grams|gramos|grammes|cm|lb|lbs|min|mins|minutos|minutes|horas?|hours?|heures?)$/;
function lgLeft(c, recs, L, out) {
  if (!recs.length || recs.some(r => r._unk || r._all || r.k === 'note' && !r._k)) return;
  const ks = recs.map(lgRecKind), ok = w => ks.some(k => (LG_FITS[k] || k).split(' ').includes(w)), dbg = typeof window !== 'undefined' && window.LG_DBG;
  const f = c.map(x => x.f || ''), skip = f.map(w => !w || LG_UNIT.test(w)), kind = [];
  // "leite do peito", "leite materno": the milk of a bottle, not a breastfeed
  for (let i = 0; i < f.length; i++) for (const m of [2, 3]) { if (i + m <= f.length && L.bm.test(' ' + f.slice(i, i + m).join(' ') + ' ')) { for (let q = i; q < i + m; q++) skip[q] = true; break; } }
  // "tirei da mama esquerda", "pumped from the left breast": where the milk came from, not a breastfeed
  if (ks.includes('pump')) for (let i = 0; i < f.length; i++) if (!skip[i] && lgKindW(L, f[i]) === 'breast' && (/^(de|da|do|das|dos|na|no|from|of|the|du|des|la|le|del|el)$/.test(f[i - 1] || '') || L.left.test(' ' + (f[i - 1] || '') + ' ' + (f[i + 1] || '') + ' ') || L.right.test(' ' + (f[i - 1] || '') + ' ' + (f[i + 1] || '') + ' '))) skip[i] = true;
  // "saqué el pañal", "j'ai tiré la couche": what was taken off, not milk
  if (ks.includes('nappy')) for (let i = 0; i < f.length; i++) if (/^(?:saque|tire)$/.test(f[i]) && !L.pump.test(' ' + f.slice(i, i + 4).join(' ') + ' ')) skip[i] = true;
  // "caca con mocos", "cocó com muco": how the poo was, not a symptom
  if (ks.includes('nappy')) for (let i = 0; i < f.length; i++) if (Object.values(L.cons).concat(Object.values(L.col)).some(re => re.test(' ' + f[i] + ' '))) skip[i] = true;
  // "na consulta", "at the doctor's": where it was, not one more thing
  const cs = i => f[i] === 'saude' && f[i - 2] === 'centro' ? i - 2 : i; // "centro de saúde" is one place: "fomos ao centro de saúde" says they went, as "fomos ao médico" does
  if (!ks.includes('note')) for (let i = 1; i < f.length; i++) if (LG_VISIT.test(f[i]) && !LG_WENT[lgLc(L)].test(f.slice(0, cs(i)).join(' ')) && f.slice(Math.max(0, i - 2), i).some(w => /^(na|no|da|do|a|ao|em|at|in|en|la|el|al|del|de|chez|le|the)$/.test(w))) skip[i] = true;
  // "gotas para os olhos", "creme nos dentes": where or what a medicine is for belongs to the medicine
  if (ks.includes('med')) for (let i = 2; i < f.length; i++) if (!/^\d/.test(f[i]) && !L.starters.test(f[i]) && f.slice(Math.max(0, i - 3), i).some((w, k, a) => /^(para|pra|contra|for|pour|contre|nos|nas|no|na|in|on|en|dans|sur)$/.test(w) && a.slice(k + 1).every(x => /^(o|a|os|as|the|el|la|los|las|le|les|l|his|her)$/.test(x)))) skip[i] = true;
  // "una ampolla", "meia saqueta": how much of the medicine
  if (ks.includes('med')) for (let i = 0; i < f.length; i++) if (LG_MG.test('1 ' + f[i])) { skip[i] = true; if (i) skip[i - 1] = true; } else if (LG_MG.test(f[i])) skip[i] = true;
  if (ks.includes('med')) for (let i = 0; i < f.length; i++) if (LG_SPOON.test('1 ' + f[i])) { skip[i] = true; if (i) skip[i - 1] = true; }
  if (L === LG.fr) for (let i = 1; i < f.length; i++) if (f[i] === 'tete' && /^(de|la|sa)$/.test(f[i - 1])) skip[i] = true; // "tour de tête"
  // the action each word names: on its own, or with the next words when they name none by themselves ("fez uma sesta", "esteve de brucos")
  for (let i = 0; i < f.length; i++) {
    if (skip[i]) { kind.push(null); continue; }
    let k = lgKindW(L, f[i]);
    if (!k && i + 1 < f.length && !skip[i + 1] && !lgKindW(L, f[i + 1])) { k = lgKindW(L, f[i] + ' ' + f[i + 1]); if (!k && i + 2 < f.length && !skip[i + 2] && !lgKindW(L, f[i + 2]) && !lgKindW(L, f[i + 1] + ' ' + f[i + 2])) k = lgKindW(L, f.slice(i, i + 3).join(' ')); }
    if (LG_VISIT.test(f[i + 1] || '') && skip[i + 1]) k = lgKindW(L, f[i]);
    // "foi tipo dormir": a filler between the two words
    if (!k && i + 2 < f.length && (L.fillers.test(f[i + 1]) || /^(tipo|like|genre|pues|ahn|hum|uh|um|er|euh|bah)$/.test(f[i + 1])) && !lgKindW(L, f[i + 2])) k = lgKindW(L, f[i] + ' ' + f[i + 2]);
    // what happened besides a symptom only when said well after it ("a vomi il y a une heure ... on est allés se promener")
    if (!k && L.noteCue.test(f[i]) && (!ks.includes('sym') || i - kind.reduce((m, x, q) => x === 'sym' ? q : m, -9) >= 4 || f.slice(Math.max(0, i - 3), i).some(w => /^(estava|esteve|ficou|was|got|estaba|estuvo|etait)$/.test(w)))) k = 'note'; // "vomitó, estaba muy inquieto": a state said after a symptom is a note of its own
    kind.push(k);
  }
  let i = kind.findIndex(k => k && !ok(k));
  // a word no list knows with a piece of an action word in it ("seamamo", "nosenursd", "neacordou"): heard wrong, said here
  if (i < 0 && !ks.some(k => k === 'sym' || k === 'note')) {
    const V = lgVoc(L), lc = lgLc(L), FN = typeof VF_FUN === 'object' ? VF_FUN[lc] : null, DM = typeof VF_DOM === 'object' ? VF_DOM[lc] : null;
    const P = lgPieces(L);
    const used = new Set(recs.flatMap(r => [r.food, r.name, r.text].filter(Boolean).flatMap(x => lgNorm(x).split(' '))));
    i = f.findIndex((w, q) => !skip[q] && !kind[q] && /^[a-z]{5,}$/.test(w) && !used.has(w) && !lgKnown(L, w) && !(FN && FN.has(w)) && !(DM && DM.has(w)) && !(typeof nluVocab === 'function' && nluVocab().words.has(w)) && ([...Array(w.length - 3).keys()].some(q2 => q2 > 0 && P.has(w.slice(q2, q2 + 4))) || V.act.some(a => a.length >= 4 && w.endsWith(a) && w.length - a.length <= 3)));
  }
  // "took 90 ml 7 drops of vitamin d": two amounts for one record
  if (i < 0 && recs.length === 1) { const q = []; for (let n = 0; n + 1 < f.length; n++) if (/^\d/.test(f[n]) && LG_AMT.test(f[n + 1])) q.push(n); if (q.length > 1) { const r0 = recs[0], dn = r0.k === 'med' && r0.dose ? String(lgNum(lgNorm(r0.dose).split(' ')[0])) : null; i = q.find(n => dn == null || String(lgNum(f[n])) !== dn); if (i == null) i = q[1]; } }
  if (i < 0) return;
  if (dbg) dbg.push(f[i] + ' → ' + kind[i]);
  const loose = q => c[q].f && !kind[q] && (L.starters.test(c[q].f) || L.fillers.test(c[q].f) || LG_UNIT.test(c[q].f) || LG_LINK.test(c[q].f));
  let j = i; while (j > 0 && loose(j - 1) && !(L.joiners.test(c[j - 1].f) && j - 1 > 0 && /^\d|^(ml|mililitros|millilitres|oz|kg|cm|g)$/.test(c[j - 2].f || '')) && !(/^\d/.test(c[j - 1].f) && j > 2 && /^(e|y|et|and)$/.test(c[j - 2].f) && /^\d{1,2}$/.test(c[j - 3].f) && lgTimeAt(L, c, j - 4))) j--; // "às 8 e 40 mamada": the 40 is the clock's // "bebeu 110 ml e mamadas": not over the amount before the "e"
  // "is 51 cm long": a length, a weight or a temperature said with its number before the word
  if (/^(height|weight|temp)$/.test(kind[i])) { j = i; while (j > 0 && loose(j - 1) && !/^\d/.test(c[j - 1].f || '')) j--; if (j > 0 && /^\d/.test(c[j - 1].f || '') && !kind[j - 1]) { j--; while (j > 0 && loose(j - 1) && !/^\d/.test(c[j - 1].f || '')) j--; } }
  // "on the right breast seven drops of paracetamol": the dose said before the medicine is the medicine's
  if (kind[i] === 'med' && j === i) { let q = i; if (q > 0 && /^(of|de|d|du|del)$/.test(c[q - 1].f || '')) q--; if (q > 1 && /^(gotas?|drops?|gouttes?|ml|mililitros|millilitres|comprimidos?|tablets?|comprimes?)$/.test(c[q - 1].f || '') && /^\d/.test(c[q - 2].f || '')) j = q - 2; }
  if (kind[i] === 'note' && cs(i) < j) j = cs(i);
  // "estaba de mal humor", "was really cranky", "esteve muito bem-disposto": the words of the state go with the note
  if (kind[i] === 'note' && j === i) while (j > 0 && /^(estava|esteve|estive|ficou|anda|andou|esta|e|foi|was|is|been|has|got|seemed|very|really|so|quite|a|bit|in|great|good|bad|estaba|estuvo|esta|anduvo|se|puso|muy|bastante|de|mal|buen|bon|mauvaise|bonne|tres|etait|a|ete|est|un|peu|super|muito|bem|todo|toda|bastante|um|pouco)$/.test(c[j - 1].f || '') && !kind[j - 1]) j--;
  // up to the next word of an action the records have
  let e = kind.findIndex((k, q) => q > i && k && k !== 'note' && ok(k)); if (e < 0) e = c.length; else while (e > i + 1 && (loose(e - 1) || !c[e - 1].f)) e--;
  const text = lgNoTime(L, lgWords(c.slice(j, e)).split(' ').filter(Boolean), recs[0].ts).join(' ').replace(/^[,;. ]+|[,;. ]+$/g, '');
  // "acordou bem-disposto", "se despertó de buen humor": how the baby was, said with an action that is itself a note, goes in that note
  // (only right after that action's word and with no "estava", "was", "estaba", "etait" between: "deu banho e estava rabugento" is a note of its own)
  let q = j - 1; while (q >= 0 && !kind[q] && (loose(q) || q >= j - 2 && /^(up|out|se|s|me)$/.test(f[q]))) q--;
  const cop = f.slice(j, i).some(w => /^(estava|esteve|estive|ficou|anda|andou|esta|foi|was|is|been|got|seemed|estaba|estuvo|anduvo|puso|etait|est|ete)$/.test(w));
  const nr = kind[i] === 'note' && !cop && q >= 0 && kind[q] && recs.find(r => r.k === 'note' && r._k && r.text && lgRecKind(r) === kind[q]);
  if (text && nr) { if (!lgNorm(nr.text).includes(lgNorm(text))) nr.text = (nr.text + ' ' + text).slice(0, 300); return; }
  // a time said in the same part could be the note's or the action's: in doubt, the note's time is in yellow
  const tq = L.noteCue.test(f[i]) && lgTime(L, lgNorm(lgWords(c)), recs[0].ts).ts != null ? { _hq: { why: 'which' } } : {};
  if (text) out.push(Object.assign({ k: 'note', ts: recs[0].ts, text: text.slice(0, 300), _unk: 1, _t: false, _part: [j, e], _act: !!kind[i] && (kind[i] !== 'note' || L.noteCue.test(f[i])) }, tq));
}
// A time the words do not settle: after reading a part of the phrase, numbers or words of time are left over that no
// value took ("às 3 30", "há tipo quarenta minha"), or the part has two times ("pelas 3 pelas 3 e 45"). The time
// stays, in yellow, with the reason, for the person to confirm; nothing is guessed in its place.
const LG_TW = /^(\d.*|e|and|y|et|a|h|las|la|del|el|apres-midi|apres|midi|pm|am|horas?|hours?|heures?|min\w*|minutes?|minutos?|ago|da|de|du|of|in|the|manha|tarde|noite|madrugada|morning|afternoon|evening|night|am|pm|matin|soir|manana|noche|meia|half|quart|cuarto|media|demie?|um|uma|un|une|an)$/;
const PREP0 = /^(as|a|pelas|pela|at|around|about|by|vers|hacia|sobre)$/;
const LG_COUNTED = /^(cocos?|xixis?|poos?|wees?|pees?|poops?|pipis?|cacas?|chichis?|lados?|mamas?|maminhas?|peitos?|sides?|breasts?|lados|pechos?|tetas?|cotes?|seins?|gotas?|drops?|gouttes?|comprimidos?|tablets?|vezes|times|veces|fois|fraldas?|biberoes|biberao|mamadas?|dias?|days?|semanas?|weeks?|meses|months?|anos|years?|ml|kg|cm|g|graus|degrees|grados|degres|oz|lb|lbs|vitamina|vitamin|vacinas?|vacunas?|vaccines?|vaccins?|colher\w*|cucharad\w*|spoon\w*|cuilleres?|medidas?|scoops?|cazos?|cacitos?|dosettes?|mesures?)$/;
const LG_TWORDS = /\b(horas?|minutos?|hours?|minutes?|mins?|heures?|ago|hace|il y a|meia hora|um quarto)\b/;
function lgUnsure(L, c, recs, now) {
  recs = recs.filter(r => !r._unk && !r._hq && !r._all && !r._many); if (!recs.length) return;
  const n0 = lgNorm(lgWords(c)), t = lgTime(L, L === LG.en ? lgEnClock(n0) : n0, now), two = t.ts != null && lgTime(L, t.n, now).ts != null;
  const d = lgDur(L, t.n), used = new Set();
  // "esquerda 14 minutos e direita 5 minutos": the minutes of the second side are taken, not a time heard wrong (T-56)
  { const sd = recs.find(r => r.lm > 0 && r.rm > 0); if (sd) d.rest = d.rest.replace(/\b(\d+) (?:min\w*)\b/g, (m, v) => +v === sd.lm || +v === sd.rm ? v : m); }
  for (const r of recs) for (const k of ['ml', 'kg', 'cm', 'hc', 'c', 'lm', 'rm', 'dose']) if (r[k] != null) String(r[k]).split(/[^\d.,]+/).filter(Boolean).forEach(v => { used.add(String(parseFloat(String(v).replace(',', '.')))); if (k === 'kg' || k === 'c' || k === 'hc') { const [a, b] = String(r[k]).split('.'); used.add(a); if (b) used.add(String(+b.padEnd(3, '0'))); used.add(b); } });
  for (const r of recs) for (const [k, m] of [['kg', 1000], ['cm', 10], ['cm', 0.01], ['hc', 10]]) if (r[k] > 0) used.add(String(+(r[k] * m).toFixed(3))); for (const r of recs) if (r.kg > 0) for (const d of [0, 1, 2, 3]) used.add(String(+(r.kg / 0.45359237).toFixed(d))); // "2715 gramas", "500 mm": the number as it was said, not a time
  const W = d.rest.split(' ').filter(Boolean), left = W.filter((w, k) => /^\d/.test(w) && !used.has(String(parseFloat(w.replace(/[,p]/, '.')))) && !(W[k - 1] && /^(breast|sleep|tummy|pump|bath)$/.test(lgKindW(L, W[k - 1]) || '') && !/^\d/.test(W[k + 1] || '')) /* "mamou dez na esquerda": how long, its unit lost; asked, not a time */ && !(W[k + 1] && LG_COUNTED.test(W[k + 1])) && !(W[k - 1] && /^(das|dos|nas|nos|ambas|ambos|both|los|las|deux|les)$/.test(W[k - 1]) && +w === 2) && !(+w === 1 && W[k + 1] && !/^\d/.test(W[k + 1])));
  // "a temperatura estava nos 37,4 há 1 hora 90 min": a length of time no record takes is a time heard wrong
  // "a little while ago went to sleep at 6 30": a vague time and a clock time for one action
  const vg = t.ts != null && L.vague && L.vague.test(n0) && lgTime(L, n0.replace(L.vague, ' '), now).ts != null;
  const spare = t.ts != null && d.ms > 0 && !recs.some(r => r.end > r.ts || r.lm || r.rm || r.dur || r.min);
  // "mamou a uma hora": "à uma hora" (one o'clock) and "há uma hora" (an hour ago) sound the same
  const homo = L === LG.pt && /(^| )a (1|uma) hora( |$)/.test(n0);
  // "há 3 horas 38 de temperatura": a number right after the hours may be their minutes
  const hn = /(^| )(ha|faz|hace) \d+ horas? \d+( |$)(?!(min|minutos?|e |y ))/.test(n0);
  // "2,5 de brufen", "cinco de paracetamol": the number with no unit is the dose, that the person writes; it says nothing of the hour
  if (L === LG.pt && t.ts != null && left.length && recs.every(r => r.k === 'med') && recs.some(r => !r.dose)) for (let k = left.length - 1; k >= 0; k--) { const e = left[k].replace(/[.]/g, '\\.'); if (/p[1-9]/.test(left[k]) || new RegExp('(?<![a-z0-9])(?<!(?:^| )(?:as|a|pelas|das|ha) )' + e + '(?: e mei[oa])? de (?!(?:manha|tarde|noite|hoje|ontem)(?![a-z]))[a-z]{4,}').test(n0)) { left.splice(k, 1); for (const r of recs) if (!r.dose) r._dq = 1; } }
  if (two || vg || spare || homo || hn || left.length || LG_TWORDS.test(' ' + d.rest + ' ')) for (const r of recs) r._hq = { why: 'noise' };
}
// A pause (a full stop between two sessions of the recognizer) never cuts a time that is relative to now:
// "há. três horas tirei 80 ml", "nursed an hour. and a half ago", "hace. 3 horas", "il y a. une heure" are one time
// ago, not a duration of the action next to it (test version)
function lgAgoJoin(t) {
  if (!(typeof NB_ON === 'function' && NB_ON())) return t;
  return t.replace(/\b(há|ha|faz|hace|il y a)[.,;]\s+(?=(\d|um|uma|meia|pouco|bocado|un|una|une|media|poco|quelques|deux|dos|duas|dois|tr[eê]s|trois|cinco|cinq|dez|diez|dix|vinte|veinte|vingt|trinta|treinta|trente|quarenta|cuarenta|quarante|quinze|quince)\b)/gi, '$1 ')
    .replace(/\b(an?|one|\d+|[a-z]+ty|ten|two|three|four|five|six|seven|eight|nine|twelve|fifteen|twenty|thirty|forty|fifty)\s+(hours?|mins?|minutes?)[.,;]\s+(and a half ago|ago)\b/gi, '$1 $2 $3')
    .replace(/\b(an? hour)[.,;]\s+(and a half)\b/gi, '$1 $2')
    // nor a number from its unit ("há 40. minutos", "120 m. l"), nor a number from its rest ("two hundred. and forty",
    // "à 1. e 10")
    .replace(/(\d|\b(?:hundred|cent|cien|cem|mil))[.;]\s+(?=(?:ml|m l|mililitros?|millilitres?|milliliters?|minutos?|minutes?|mins?|horas?|hours?|heures?|kg|quilos|kilos|cm|graus|degrees|grados|degres|degrés|gotas|drops|gouttes)\b)/gi, '$1 ')
    .replace(/\b(\d+)\s?m\.\s+l\b/gi, '$1 ml')
    .replace(/\b(hundred|cent|cien|cem|duzentos|trezentos|doscientos|trescientos|deux cents|trois cents)[.;]\s+(and|e|y|et)\s+/gi, '$1 $2 ')
    .replace(/(^|\s)(às|as|à|a|a las|at|vers|pelas|sobre las)\s+(\d{1,2})[.;]\s+(e|y|et|and)\s+(?=\d|meia|quarto|media|cuarto|quart|demie|half)/gi, '$1$2 $3 $4 ')
    // "das 2 às duas e 10": "duas" after "às"/"das"/"pelas" and before the rest of a clock is two o'clock, not both breasts
    .replace(/(^|\s)(às|as|das|pelas|até as|até às)\s+duas(?=\s+(?:e\s+(?:\d|meia|um quarto|dez|vinte|trinta|quarenta|cinquenta|quinze|cinco)|horas?\b|da (?:manhã|manha|tarde|noite|madrugada)))/gi, '$1$2 2');
}
// ---------- ways of saying it that the rules do not read, put in a form they do (104) ----------
// Whole constructions of the spoken language, in the 4 languages, never a list of sentences: "às três menos um quarto"
// (T-16), "começou às X e acabou às Y" (T-15), "de 150 mas só bebeu 100" (T-14), "duas fraldas, uma às 8 e outra às 10"
// (T-22). They work on the text already mended (numbers in digits); what the person sees is always what was said.
const lgFlatS = s => { let o = ''; for (const c of String(s)) { const b = c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); o += b.length === c.length ? b : c; } return o.replace(/’/g, "'"); }; // (same length as the text)
function lgSwap(s, re, fn) {
  s = String(s).normalize('NFC'); const f = lgFlatS(s); let o = '', p = 0;
  for (const m of f.matchAll(re)) { if (m.index < p) continue; const r = fn(m, f, s); if (r == null) continue; o += s.slice(p, m.index) + r; p = m.index + m[0].length; }
  return o + s.slice(p);
}
// so many minutes before an hour: "3 menos 15" → 2:45, "1 menos 10" → 12:50
function lgBack(h, q) { h = +h; q = +q; if (!(h >= 0 && h <= 24 && q > 0 && q <= 30)) return null; const t = (h * 60 - q + 1440) % 1440; let H = Math.floor(t / 60); if (!H && h >= 1 && h <= 12) H = 12; return H + ':' + String(t % 60).padStart(2, '0'); }
const LG_NOTIME = '(?!\\s?(?:\\d|ml\\b|mls\\b|mililit|millil|oz\\b|g\\b|gramas|kg\\b|cm\\b|min|graus|degrees|grados|degres|gotas|drops|gouttes|horas de|hours\\b))';
const LG_BACK = {
  pt: [[new RegExp('(^|\\s)((?:ao|do|a|as|pelas?|pelo|das|da|ate as|ate ao|la para as|por volta d[ao]s?|cerca d[ao]s?|perto d[ao]s?|eram|era|nas)\\s)(\\d{1,2}|meio[- ]?dia|meia[- ]?noite)(?:\\s?(?:h|horas?)\\b)?(\\s(?:da|de)\\s(?:manha|tarde|noite|madrugada))?,?\\smenos\\s(?:(?:um |1 )?(quarto|15 min)|(\\d{1,2})(?:\\smin\\w*)?)\\b' + LG_NOTIME, 'g'), 'A'],
    [new RegExp('(^|\\s)((?:(?:ao|aos|a|as|a um(?=\\squarto)|eram|era|pelas?|pelos|por volta d[aeo]s?|cerca d[aeo]s?|perto d[aeo]s?|faltavam|faltava)\\s)*)(?:(?:um |1 )?(quarto|15 min)|(\\d{1,2})(?:\\smin\\w*)?)\\s(?:para (?:as?|o)|pras?|pro)\\s(\\d{1,2}|meio[- ]?dia|meia[- ]?noite)(?:\\s?(?:h|horas?)\\b)?' + LG_NOTIME, 'g'), 'B']],
  es: [[new RegExp('(^|\\s)((?:a las?|las?|al|del|a|sobre las?|hacia las?|de las?|desde las?|hasta las?|eran las?|era la)\\s)(\\d{1,2}|mediodia|medianoche)(?:\\s?(?:h|horas?)\\b)?(\\s(?:de|por) la (?:manana|tarde|noche|madrugada))?,?\\smenos\\s(?:(?:un |1 )?(cuarto|15 min)|(\\d{1,2})(?:\\smin\\w*)?)\\b' + LG_NOTIME, 'g'), 'A'],
    [new RegExp('(^|\\s)((?:(?:a las?|al|a|a los|eran|era|faltaban)\\s)*)(?:(?:un |1 )?(cuarto|15 min)|(\\d{1,2})(?:\\smin\\w*)?)\\spara las?\\s(\\d{1,2})(?:\\s?(?:h|horas?)\\b)?' + LG_NOTIME, 'g'), 'B']],
  fr: [[new RegExp("(^|\\s)()(\\d{1,2}(?=\\s?(?:h|heures?)\\b)|midi|minuit)(?:\\s?(?:h|heures?)\\b)?(\\s(?:du matin|du soir|de l'? ?apres[- ]midi))?,?\\smoins\\s(?:(?:le |un |1 )?(quart|15 min)|(\\d{1,2})(?:\\smin\\w*)?)\\b" + LG_NOTIME, 'g'), 'A']],
  en: [[new RegExp("(^|\\s)((?:(?:at|around|about|by|until|till|just before|just after|just|was|were|its|it's)\\s)*)(?:(?:a |1 )?(quarter)|(5|10|20|25)(?:\\smin\\w*)?)\\s(?:to|till|of|before)\\s(\\d{1,2}|noon|midday|midnight)(?!:|\\.\\d)" + LG_NOTIME, 'g'), 'B']]
};
function lgClockBack(s, lc) {
  const noon = w => /^(meio|mediod|midi|noon|midday)/.test(w), mid = w => /^(meia|mediano|minuit|midnight)/.test(w), PREP = { pt: 'às ', es: 'a las ', fr: '', en: 'at ' }[lc], AM = { pt: ' da manhã', es: ' de la mañana', fr: ' du matin', en: ' am' }[lc];
  for (const [re, ty] of LG_BACK[lc] || []) s = lgSwap(s, re, (m, f) => {
    const [hw, part, qw, qn] = ty === 'A' ? [m[3], m[4], m[5], m[6]] : [m[5], '', m[3], m[4]], pre = (m[2] || '').trim();
    if (ty === 'B') {
      if (qn && !(+qn % 5 === 0 && +qn <= 25) || /(^|\s)(de|da|ha|hace|from|for|between|durante|uns|umas|a cada)$/.test(f.slice(0, m.index))) return null; // "from 10 to 3", "biberão de 20 para as 3"
      if (lc === 'en' && qn && !pre && !/min/.test(m[0])) return null;
    }
    const t = lgBack(noon(hw) ? 12 : mid(hw) ? 24 : hw, qw ? 15 : qn); if (!t) return null;
    const span = /^(do|del)$/.test(pre) ? { pt: 'das ', es: 'de ' }[lc] : /^(das|da|de las?|desde las?|ate as|ate ao|hasta las?|until|till|as|pelas)$/.test(pre) && !noon(hw) && !mid(hw) ? pre.replace(/^as$/, 'às').replace(/^ate/, 'até') + ' ' : PREP;
    return m[1] + (lc === 'fr' ? t.replace(':', 'h') : span + t) + (part || (noon(hw) ? AM : ''));
  });
  // "ten past three", "twenty past 4"
  if (lc === 'en') s = lgSwap(s, /(^|\s)((?:(?:at|around|about|by|until|till|just|was|were)\s)*)(5|10|20|25)(?:\smin\w*)?\s(?:past|after)\s(\d{1,2}|noon|midnight)(?![:.]?\d)(?!\s?(?:ml|min|oz|hours?\b))/g, m => +m[4] <= 12 || /n/.test(m[4]) ? `${m[1]}${/until|till/.test(m[2]) ? 'until' : 'at'} ${/noon/.test(m[4]) ? 12 : /mid/.test(m[4]) ? 0 : m[4]}:${m[3].padStart(2, '0')}` : null);
  return s;
}

// A time of the clock as it is said, after its preposition (the group is the time without it).
const LG_TM = {
  pt: "(?:as|a|ao|pelas?|por volta d[ao]s?|perto d[ao]s?|cerca d[ao]s?)\\s(\\d{1,2}(?:\\s?[h:]\\s?\\d{2}(?!\\d)|\\s?h\\b|\\shoras?\\b)?(?:\\se\\s(?:\\d{1,2}\\b(?!\\s?(?:ml|min|[:h]))|meia|(?:um |1 )?quarto))?(?:\\s(?:da|de)\\s(?:manha|tarde|noite|madrugada))?|meio[- ]?dia(?:\\se\\s(?:meia|(?:um |1 )?quarto))?|meia[- ]?noite(?:\\se\\s(?:meia|(?:um |1 )?quarto))?)(?!\\d|\\s?(?:ml|min|graus|gotas)\\b)",
  es: "(?:a las?|sobre las?|hacia las?|al|a)\\s(\\d{1,2}(?:\\s?[h:]\\s?\\d{2}(?!\\d)|\\s?h\\b|\\shoras?\\b)?(?:\\sy\\s(?:\\d{1,2}\\b(?!\\s?(?:ml|min|[:h]))|media|cuarto))?(?:\\s(?:de|por) la (?:manana|tarde|noche|madrugada))?|mediodia(?:\\sy\\s(?:media|cuarto))?|medianoche(?:\\sy\\s(?:media|cuarto))?)(?!\\d|\\s?(?:ml|min|grados|gotas)\\b)",
  en: "(?:at|around|about)\\s(\\d{1,2}(?:[:.]\\d{2}(?!\\d))?(?:\\s?(?:am|pm)\\b)?(?:\\s(?:in the (?:morning|afternoon|evening)|at night))?|noon|midday|midnight)(?!\\d|\\s?(?:ml|min|oz|degrees)\\b)",
  fr: "(?:a|vers)\\s(\\d{1,2}\\s?(?:h|heures?|:)(?:\\s?\\d{2}(?!\\d))?(?:\\set\\s(?:demie?|quart))?(?:\\s(?:du matin|du soir|de l'? ?apres[- ]midi))?|midi(?:\\set\\s(?:demie?|quart))?|minuit(?:\\set\\s(?:demie?|quart))?)(?!\\d|\\s?(?:ml|min|degres|gouttes)\\b)"
};
// noon and midnight as numbers, for a span ("do meio-dia e meia à 1")
const lgHourNum = (x, lc) => x.replace(/^(meio[- ]?dia|mediodia|midi|noon|midday|meia[- ]?noite|medianoche|minuit|midnight)(?:\s(?:e|y|et)\s(.+))?$/, (m, w, q) => (/^(meio|mediod|midi|noon|midday)/.test(w) ? '12' : '0') + (lc === 'fr' ? 'h' : ':') + (!q ? '00' : /quart|cuart/.test(q) ? '15' : '30'));
// "começou a mamar às 14h20 e acabou às 14h45", "mamou às 10 até às 10h20": one action with its start and its end (T-15)
const LG_STOP = {
  pt: ["(?:(?:o )?fim|acabou|terminou|parou|largou|acabei|acabamos|terminei|terminamos|parei|paramos|acabaram|(?:(?:mamou|dormiu|ficou|esteve|foi|durou)\\s)?ate)(?:\\s(?:de |a |o )?(?:mamar|comer|beber|dormir|mama|peito|biberao|mamada|sesta))?", '(?:e |mas )?(?:so |ja )?', [[/\b(?:o )?(?:inicio|comeco) d[ae] (?=mamada|refeicao|sesta|toma)/, ''], [/\b(?:comecou|comecei|comecamos|iniciou|iniciei|pegou)\s(?:a |o |uma? )?(?:dar )?(?:de )?/, ''], [/\bmamar\b/, 'mamou'], [/\b(?:dormir|dormitar|adormeceu)\b/, 'dormiu'], [/\bbeber\b/, 'bebeu']], (a, b) => `das ${a} às ${b}`],
  es: ["(?:acabo|termino|paro|acabe|termine|solto|(?:(?:mamo|durmio|estuvo)\\s)?hasta)(?:\\s(?:de |la |el )?(?:mamar|comer|beber|dormir|toma|siesta|pecho))?", '(?:y |pero )?(?:se )?(?:solo |ya )?', [[/\b(?:empezo|comenzo|empece|comence|empezamos)\s(?:a |la |el |una? )?/, ''], [/\bmamar\b/, 'mamó'], [/\b(?:dormir|(?:se )?durmio)\b/, 'durmió'], [/\bbeber\b/, 'bebió']], (a, b) => `de ${a} a ${b}`],
  en: ["(?:finished|stopped|ended|came off|was done|done|(?:(?:fed|slept|nursed)\\s)?until|till)(?:\\s(?:feeding|nursing|sleeping|drinking|eating|breastfeeding|the feed))?", '(?:and |but )?(?:then )?(?:he |she |it )?(?:only |just )?', [[/\b(?:started|began|start)\s(?:to |the |a |his |her |on the )?/, ''], [/\b(?:feeding|nursing|breastfeeding|to feed|feed|latched(?: on)?)\b/, 'breastfed'], [/\b(?:sleeping|napping|sleep|fell asleep)\b/, 'slept']], (a, b) => `from ${a} to ${b}`],
  fr: ["(?:(?:a |s'est )?(?:fini|termine|arrete|lache)|(?:(?:a tete|a dormi)\\s)?jusqu'? ?a?)(?:\\s(?:de |la |sa )?(?:teter|manger|boire|dormir|tetee|sieste))?", "(?:et |mais )?(?:il |elle |on )?(?:a )?(?:seulement )?", [[/\b(?:a )?(?:commence|debute)\s(?:a |la |sa |le |une? )?/, ''], [/\bteter\b/, 'a tété'], [/\b(?:dormir|s'est endormie?)\b/, 'a dormi'], [/\bboire\b/, 'a bu']], (a, b) => `de ${a} à ${b}`]
};
function lgStartStop(s, L, lc) {
  const [END, J, VERBS, SPAN] = LG_STOP[lc]; if (!new RegExp('\\b(?:' + END + ')').test(lgFlatS(s))) return s;
  if (lc === 'en') s = lgEnClock(s);
  // (French "jusqu'à 10h": the "à" is part of the end word)
  const T2 = lc === 'fr' ? LG_TM.fr.replace('(?:a|vers)\\s', '(?:(?:a|vers)\\s)?') : lc === 'es' ? LG_TM.es.replace('(?:a las?', '(?:las?|a las?') : lc === 'en' ? LG_TM.en.replace('(?:at|around|about)\\s', '(?:(?:at|around|about)\\s)?') : LG_TM.pt;
  const re = new RegExp('(^|[.;]\\s?|,\\s)([^.;]*?)\\b' + LG_TM[lc] + '((?:\\s[^.;]{0,50}?)??)[,;]?\\s' + J + '(?:' + END + ')\\s(?:so |solo |only |ja )?' + T2, 'g');
  return lgSwap(s, re, (m, f, src) => {
    const kinds = t => lgFlatS(t).split(/[^a-z-]+/).map(w => w && lgKindW(L, w)).filter(k => k && !/^(height|weight)$/.test(k)), OK = /^(breast|sleep|tummy|pump|bottle|solid|bath)$/;
    // "fed at 3 for 10 minutes, then from 3:30 till 5 slept": the end belongs to the start right before it
    if (/\b(?:from|between|das|desde(?: as| las?)?|de(?: las?)?|entre(?: as| las?)?|depuis)\s\d/.test(m[4].replace(/\d+ ?(?:ml|min\w*|graus)\b/g, ' '))) return null;
    let head = m[2]; for (const [a, b] of VERBS) head = head.replace(a, b);
    const K = [...new Set(kinds(head))], R = kinds(m[4]); if (!K.length && R.length) { head += ''; K.push(R[0]); }
    // one action only: "acordou às 8, mamou às 9 e acabou às 9h20" keeps what came before it (its own part of the phrase)
    const k = K[K.length - 1]; if (!k || !OK.test(k) || R.some(x => x !== k)) return null;
    let pre = ''; if (K.length > 1 || new RegExp(LG_TM[lc]).test(head)) { const c = Math.max(head.lastIndexOf(', '), head.lastIndexOf(' e '), head.lastIndexOf(' y '), head.lastIndexOf(' and '), head.lastIndexOf(' et ')); if (c < 0) return null; pre = head.slice(0, c) + ', '; head = head.slice(c).replace(/^(?:,\s|\s(?:e|y|and|et)\s)/, ''); if (new Set(kinds(head)).size !== 1 || new RegExp(LG_TM[lc]).test(head)) return null; }
    return m[1] + pre + head + SPAN(lgHourNum(m[3], lc), lgHourNum(m[5], lc)) + m[4];
  });
}
// "um biberão de 150 mas só bebeu 100", "fiz 150, deixou 50": one bottle, with what the baby drank (T-14). An amount
// worked out ("deixou 50", "metade") is shown as such, to confirm.
const LG_ONLY = {
  pt: ["(?:(mas|porem|so que|no entanto|e|e depois)\\s)?(?:(?:ele|ela|o bebe|a bebe|o menino|a menina)\\s)?(?:(?:so|apenas|somente)\\s(?:bebeu|tomou|mamou|quis|aceitou|conseguiu beber|conseguiu|foram)|(?:bebeu|tomou|quis|aceitou|mamou)\\s(?:so|apenas|somente)|nao (?:bebeu|tomou|quis) mais (?:do )?que|ficou-se pelos|ficou pelos|nao passou dos|(?:bebeu|tomou|mamou)(?=\\s(?:(?:so|mais ou menos|quase) )?metade))\\s(?:uns |os |cerca de )?(\\d{1,3}|metade)(\\s?(?:ml|mililitros)\\b)?", "(mas|porem|e|so que)\\s(?:(?:ele|ela|o bebe|a bebe)\\s)?(?:deixou|sobraram|sobrou|ficaram|restaram|deitei fora)\\s(?:uns |cerca de )?(\\d{1,3}|metade)(\\s?(?:ml|mililitros)\\b)?"],
  es: ["(?:(pero|aunque|y)\\s)?(?:(?:el|ella|el bebe|la bebe)\\s)?(?:(?:solo|solamente|nada mas)\\s(?:se\\s)?(?:bebio|tomo|quiso|fueron)|(?:se\\s)?(?:bebio|tomo|quiso)\\s(?:solo|solamente)|no (?:bebio|tomo) mas (?:de|que)|(?:bebio|tomo)(?=\\sla mitad))\\s(?:unos )?(\\d{1,3}|la mitad)(\\s?(?:ml|mililitros)\\b)?", "(pero|y)\\s(?:dejo|sobraron|quedaron)\\s(?:unos )?(\\d{1,3}|la mitad)(\\s?(?:ml|mililitros)\\b)?"],
  en: ["(?:(but|though|and)\\s)?(?:(?:he|she|they|baby|the baby)\\s)?(?:only\\s(?:drank|took|had|finished|wanted|managed|ate)|(?:drank|took|had|finished)\\s(?:only|just)|(?:drank|took|had|finished)(?=\\shalf\\b))\\s(?:about )?(\\d{1,3}(?:\\.\\d)?|half)(?: of it)?(\\s?(?:ml|oz|ounces?)\\b)?", "(but|and)\\s(?:(?:he|she|they|baby)\\s)?left\\s(?:about )?(\\d{1,3}|half)(?: of it)?(\\s?(?:ml|oz|ounces?)\\b)?"],
  fr: ["(?:(mais|et)\\s)?(?:(?:il|elle|bebe|on)\\s)?(?:n'? ?(?:en )?a (?:bu|pris) qu(?:e |'? ?)|(?:en )?a (?:seulement |juste )(?:bu|pris) |(?:en )?a (?:bu|pris) (?:seulement |que |juste )|(?:en )?a (?:bu|pris) (?=la moitie))(\\d{1,3}|la moitie)(\\s?(?:ml|millilitres)\\b)?", "(mais|et)\\s(?:(?:il|elle)\\s)?(?:en )?(?:a laisse|a reste|restait|reste|il reste)\\s(\\d{1,3}|la moitie)(\\s?(?:ml|millilitres)\\b)?"]
};
// "bebeu só metade do biberão de 120", "a third of the 90 ml bottle": the part of the amount said right after it (the one drunk is the part)
const LG_PART = /\b(?:(\d|dois|tres|two|three|dos|deux|trois) )?(metade|mitad|moitie|half|tercos?|tercios?|thirds?|tiers|quartos?|cuartos?|quarters?|quart)((?:\s(?:de|do|da|dos|das|del|d|du|of|a|o|an?|the|un|una|une|um|uma|la|le|el|l|seu|sua|su|son|his|her|biber\w+|mamadeira|bottle|garrafa|botella|toma|leite|leche|lait|milk|formula))+\s)(\d{2,3}(?:\.\d)?)(?!\d|[:h]|\s?(?:h|horas?|hours?|heures?|min\w*)\b)(\s?(?:ml|mililitros|oz)\b)?/;
const lgPartOf = m => { const n = m[1] ? +m[1] || { dois: 2, two: 2, dos: 2, deux: 2, tres: 3, three: 3, trois: 3 }[m[1]] : 1, d = /^(?:t|th)/.test(m[2]) ? 3 : /^(?:q|c)/.test(m[2]) ? 4 : 2; return n < d ? n / d : 1; };
function lgOnlyDrank(s, lc) {
  s = String(s).normalize('NFC'); { const f = lgFlatS(s), m = LG_PART.exec(f); if (m && !/(?:\b(?:e|y|and|et)\s|\d\s)(?:(?:um|un|a)\s)?$/.test(f.slice(0, m.index))) { const n = +m[4], v = Math.round(n * lgPartOf(m) * 10) / 10, a = m.index + (m[1] ? m[1].length + 1 : 0) + m[2].length;
    if (v < n && (n >= 20 || /oz/.test(m[5] || ''))) { if (typeof VF_GUESS === 'object') VF_GUESS.push({ f: 'ml', v }); s = s.slice(0, m.index).replace(/(^|\s)(?:a|la|um|un|one)\s$/i, '$1') + s.slice(a, a + m[3].length).trimStart().replace(/^(?:d[eoa]l?s?|du|of)\s/i, '') + v + (m[5] ? s.slice(a + m[3].length + m[4].length, m.index + m[0].length) : ' ml') + s.slice(m.index + m[0].length); } } }
  LG_ONLY[lc].forEach((src, left) => {
    const re = new RegExp('[,;]?\\s' + src, 'g'); let guard = 0;
    for (;;) {
      s = String(s).normalize('NFC'); const f = lgFlatS(s); let hit = null;
      for (const m of f.matchAll(re)) {
        const before = f.slice(0, m.index), a0 = Math.max(before.lastIndexOf('. '), before.lastIndexOf('; ')) + 1;
        const strong = /^(mas|porem|so que|no entanto|pero|aunque|but|though|mais)$/.test(m[1] || '');
        const N = [...before.slice(a0).matchAll(/\d+(?:\.\d+)?/g)].map(x => ({ v: +x[0], i: a0 + x.index, e: a0 + x.index + x[0].length })).filter(x => !/^(?:[:h]\d|\s?(?:h\b|[:]|horas?|hours?|heures?|min|kg|cm|graus|degrees|grados|degres|gotas|drops|gouttes|am\b|pm\b))/.test(before.slice(x.e)) && !/(?:\d[:h]\s?|\b(?:as|a|pelas?|das|ate|at|around|about|a las?|las?|vers|e|y|et|ha|hace)\s)$/.test(lc === 'en' ? before.slice(0, x.i).replace(/\ba $/, '') : before.slice(0, x.i)) && (x.v >= 20 || /^\s?(?:oz|ounces?|oncas?)/.test(before.slice(x.e)))).pop();
        if (!N) continue;
        if (!strong && /\d/.test(before.slice(N.e)) && /\d/.test(m[2])) continue; // "bebeu 120 às 8 e às 11 só bebeu 90": two bottles
        const half = !/\d/.test(m[2]), v = left ? (half ? N.v / 2 : N.v - +m[2]) : half ? N.v / 2 : +m[2];
        if (!(v > 0) || v > N.v) continue;
        hit = { m, N, v: Math.round(v * 10) / 10, made: left || half }; break;
      }
      if (!hit || ++guard > 6) break;
      const { m, N, v, made } = hit; if (made && typeof VF_GUESS === 'object') VF_GUESS.push({ f: 'ml', v });
      s = s.slice(0, N.i) + v + (IMPERIAL || /^\s?(?:ml|mil|oz|ounce|onca)/.test(f.slice(N.e)) ? '' : ' ml') + s.slice(N.e, m.index) + s.slice(m.index + m[0].length);
    }
  });
  return s;
}
// "duas fraldas de xixi esta manhã, uma às 8 e outra às 10", "ben-u-ron duas vezes, às 8 e às 14": one record each, with
// its own time (T-22). Said how many and not when: that many, and the time of each is asked.
const LG_MANY = {
  pt: { n: { fraldas: 'fralda', xixis: 'xixi', cocos: 'cocó', cocozinhos: 'cocó', chichis: 'chichi', biberoes: 'biberão', mamadeiras: 'mamadeira', mamadas: 'mamada', sestas: 'sesta', sonecas: 'soneca', doses: 'dose', supositorios: 'supositório', vezes: '' }, s: 'xixi|coco|chichi|biberao|mamada', c: { dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5 }, one: '(?:uma?|outr[ao]|1|[ao] (?:primeir[ao]|segund[ao]|terceir[ao]|quart[ao]|ultim[ao]|outr[ao]))', j: '(?:e |mais |e depois )?', ago: 'ha \\d+ (?:horas?|min\\w*)|agora(?: mesmo)?', at: 'às' },
  es: { n: { panales: 'pañal', cacas: 'caca', pises: 'pis', pipis: 'pipí', biberones: 'biberón', tomas: 'toma', siestas: 'siesta', dosis: 'dosis', supositorios: 'supositorio', veces: '' }, s: 'caca|pis|pipi|biberon|panal', c: { dos: 2, tres: 3, cuatro: 4, cinco: 5 }, one: '(?:una?|uno|otr[ao]|1|(?:el|la) (?:primer[ao]?|segund[ao]|tercer[ao]?|ultim[ao]|otr[ao]))', j: '(?:y |y despues )?', ago: 'hace \\d+ (?:horas?|min\\w*)|ahora(?: mismo)?', at: 'a las' },
  en: { n: { nappies: 'nappy', diapers: 'diaper', wees: 'wee', pees: 'pee', poos: 'poo', poops: 'poop', bottles: 'bottle', feeds: 'feed', breastfeeds: 'breastfeed', naps: 'nap', doses: 'dose', times: '' }, s: 'poo|wee|pee|poop', c: { two: 2, three: 3, four: 4, five: 5, twice: 2 }, one: '(?:one|another(?: one)?|1|the (?:first|second|third|last|other)(?: one)?)', j: '(?:and |and then |then )?', ago: '\\d+ (?:hours?|min\\w*) ago|(?:just )?now', at: 'at' },
  fr: { n: { couches: 'couche', cacas: 'caca', pipis: 'pipi', selles: 'selle', biberons: 'biberon', tetees: 'tétée', siestes: 'sieste', doses: 'dose', suppositoires: 'suppositoire', fois: '' }, s: 'caca|pipi|biberon|couche', c: { deux: 2, trois: 3, quatre: 4, cinq: 5 }, one: "(?:une?|l'? ?(?:une?|autre)|1|(?:une? )?autre|(?:la|le) (?:premiere?|deuxieme|seconde?|troisieme|derniere?))", j: '(?:et |puis |et puis )?', ago: 'il y a \\d+ (?:heures?|min\\w*)|maintenant', at: 'vers' }
};
function lgManyTimes(s, L, lc) {
  const M = LG_MANY[lc], NN = Object.keys(M.n), CN = Object.keys(M.c).concat('[2-5]').join('|'), HEAD = new RegExp(`(^|[^a-z0-9.,])(?:(${CN})\\s((?:big |de |wet |dirty )?)(${NN.join('|')}|${M.s})|(twice))\\b`, 'g'), AFTER = /(?:^|\s)(?:as|a|ao|pelas?|das|ate|las?|at|around|about|vers|e|y|et|and|ha|hace|h|horas?|hours?|heures?|:)\s?$/;
  if (lc === 'en') { const f0 = lgFlatS(s); if (HEAD.test(f0)) s = lgEnClock(s); HEAD.lastIndex = 0; }
  const TMX = `(?:${LG_TM[lc]}|${M.ago})`, ITEM = new RegExp(`(?:[,;:]\\s?|\\s)${M.j}${M.one}((?:\\s(?!${M.one}\\b)[^\\s,;:.]+){0,6}?)\\s(${TMX})`, 'g'), LIST = new RegExp(`(?:[,;:]\\s?|\\s)${M.j}(${TMX})`, 'g');
  // "3 fraldas: 2 de xixi e 1 de cocó": each kind with its own count
  { const NP = Object.keys(M.n).filter(k => L.nappy.test(M.n[k])).join('|'); s = lgSwap(s, new RegExp(`\\b(?:${CN})\\s(${NP})[,:]?\\s([1-9])\\s((?:de|com|con|avec|with|of)\\s)?([a-z]+)\\s(?:e|y|and|et)\\s([1-9])\\s((?:de|com|con|avec|with|of)\\s)?([a-z]+)`, 'g'), m => [m[4], m[7]].every(w => L.wet.test(' ' + w + ' ') || L.dirty.test(' ' + w + ' ')) ? [[m[2], m[3], m[4]], [m[5], m[6], m[7]]].map(([k, d, w]) => +k > 1 ? `${k} ${m[1]} ${d || ''}${w}` : `${M.n[m[1]]} ${d || ''}${w} zzmanyx`).join(', ') : null); }
  // "at 7, 10 and 1 pm": one word for the times of all
  if (HEAD.test(lgFlatS(s))) { const H = "\\d{1,2}(?:\\s?[h:]\\s?\\d{2}|\\s?h\\b)?(?:\\s?(?:am|pm)\\b)?", P = { pt: 'as', es: 'a las', en: 'at', fr: 'a' }[lc], PO = { pt: 'às', es: 'a las', en: 'at', fr: 'à' }[lc];
    s = lgSwap(s, new RegExp(`\\b${P}\\s(${H}(?:,\\s${H}){0,4})\\s(e|y|and|et)\\s(${H})(?!\\s?(?:ml|min|p?\\d|[:h]))`, 'g'), (m, f0) => /,/.test(m[1]) || lc !== 'pt' && lc !== 'es' || +m[3] <= 12 && +m[3] % 5 && +m[1] < +m[3] && (HEAD.lastIndex = 0, (HEAD.exec(f0) || [])[2] || '').replace(/^(?:dois|duas|dos)$/, '2') === '2' ? m[1].split(/,\s/).concat(m[3]).map((x, k, A) => (k === A.length - 1 ? m[2] + ' ' : '') + PO + ' ' + x).join(', ') : null); }
  HEAD.lastIndex = 0;
  s = String(s).normalize('NFC'); let f = lgFlatS(s), from = 0;
  for (let guard = 0; guard < 8; guard++) {
    HEAD.lastIndex = from; const h = HEAD.exec(f); if (!h) break; from = h.index + h[0].length;
    const count = h[5] ? 2 : +h[2] || M.c[h[2]], a = h.index + h[1].length; if (AFTER.test(f.slice(0, a)) && !/^(vezes|veces|times|fois)$/.test(h[4] || '') && !h[5]) continue; // "às 3 cocó": the clock
    const noun = h[5] ? '' : M.n[h[4]] == null ? h[4] : M.n[h[4]], times = noun === '';
    let e = f.slice(from).search(/[;.](?!\d)/); e = e < 0 ? f.length : from + e;
    const tail = f.slice(from, e);
    let one = null, items = [...tail.matchAll(ITEM)].map(m => ({ i: m.index, e: m.index + m[0].length, q: m[1] || '', t: m[2] }));
    if (!items.length) { items = [...tail.matchAll(LIST)].map(m => ({ i: m.index, e: m.index + m[0].length, q: '', t: m[1] })); if (items.length < 2) { one = items[0] || null; items = []; } if (one && /[,:]/.test(tail.slice(0, one.i + 1))) one = null; if (items.length && /,/.test(tail.slice(0, items[0].i)) && !times) items = []; }
    // the words before the count that belong to it: up to the last pause (with the day said before that pause)
    let b = Math.max(a ? f.lastIndexOf('. ', a - 1) : -1, a ? f.lastIndexOf('; ', a - 1) : -1); b = b < 0 ? 0 : b + 2; const c = a ? f.lastIndexOf(', ', a - 1) : -1; if (c >= b && a > c) { if (!/\b(?:ontem|anteontem|hoje|manha|tarde|noite|madrugada|ayer|anoche|hoy|manana|noche|yesterday|today|morning|afternoon|night|hier|matin|soir|apres[- ]midi)\b/.test(f.slice(b, c)) || lgWordKinds(L, f.slice(b, c)).length) b = c + 2; }
    const lead = f.slice(b, a).trim(), gl = noun ? h[3].replace(/^de $/, '') + noun : '';
    // ("dois xixis e um cocó": the second is one of its own)
    const and1 = new RegExp(`\\s(?:e|y|and|et)\\s(?:uma?|una?|an?|une?|one|1|[2-5])\\s([a-z]+)`).exec(tail), bare = tail.split(/[,:]/)[0].slice(0, and1 ? and1.index : undefined);
    const near = items.length ? items.filter((x, k) => !k || x.i - items[k - 1].e <= 2) : [], qual = (items.length ? tail.slice(0, near[0].i) : one ? tail.slice(0, one.e) : bare).trim();
    const kinds = lgWordKinds(L, [lead, noun, qual].join(' ')); if (times && !kinds.length) continue; if (new Set(kinds).size > 1 && !(kinds.includes('med'))) continue;
    let made;
    if (near.length >= 2 || near.length === 1 && items.length === 1 && count === 2 && ITEM.test(tail)) {
      // "uma às 8 e outra às 10"; a quality of its own ("um de 90 às 8") stays with that one
      made = near.slice(0, 6).map(x => [lead, gl, qual, x.q.trim(), x.t.trim()].filter(Boolean).join(' '));
      while (made.length < count) made.push([lead, gl, qual, M.at].filter(Boolean).join(' '));
    } else if (!items.length && count <= 4 && /^(nappy|bottle)$/.test(kinds[0] || '') && !(one && one.i > 40)) {
      made = [[lead, gl, qual, 'zzmany' + 'x'.repeat(count)].filter(Boolean).join(' ')]; // (as many records: lgClause)
    } else { ITEM.lastIndex = 0; continue; }
    ITEM.lastIndex = 0;
    const end = from + (near.length ? near[near.length - 1].e : one ? one.e : bare.length), txt = made.join(', ');
    if (!near.length && and1 && end === from + and1.index && L.nappy.test(' ' + noun + ' ') + L.wet.test(' ' + noun + ' ') + L.dirty.test(' ' + noun + ' ') && lgKindW(L, and1[1]) === 'nappy' && !/^[2-5]$/.test(and1[0].trim().split(' ')[1])) { const q = end + and1[0].length; s = s.slice(0, q) + ' zzmanyx' + s.slice(q); }
    s = s.slice(0, b) + txt + s.slice(end); f = lgFlatS(s); from = b + txt.length;
  }
  return s;
}
const lgWordKinds = (L, t) => { const W = String(t).split(/[^a-z0-9-]+/).filter(Boolean); return W.map(w => lgKindW(L, w)).filter(k => k && !/^(height|weight|temp)$/.test(k)); };
// "biberão de 120 com 120 de água e 4 medidas": how it was made, not amounts of its own
const LG_RECIPE = /\b(bibero[ne]s?|biberao|mamadeira|bottle)\b([^,.;]{0,30}?),? (?:com|con|with|avec|feito com|hecho con|made with|fait avec) \d{2,3} ?(?:ml )?(?:de |of |d'\s?)(?:agua|water|eau)(?: morna| fervida| tibia| tiede)?(?:,? (?:e|y|and|et|mais|\+) \d{1,2} (?:medidas?|colheres|scoops?|cazos?|cacitos?|dosettes?|mesures?)(?: rasas?)?(?: (?:de|of) (?:leite|po|leche|polvo|milk|formula|powder|lait|poudre)(?: em po| en polvo| en poudre)?)?)?/g;
// "ben-u-ron para a febre às 9", "brufen no biberão às 9": what a medicine is for, or what it was given in, is not one
// more thing that happened, and the time after it is the medicine's (T-20)
const LG_FORWHAT = {
  pt: /\s(?:(?:para|pra|contra|por causa d[aeo]s?|por ter|por estar com)\s(?:a\s|o\s|as\s|os\s|baixar a\s)?(?:febre|dor(?:es)?(?: de \w+)?|tosse|constipacao|nariz entupido|febres|dentes|colicas?|vomitos?|refluxo|azia)|(?:no|com o|dentro do|misturado no) (?:biberao|leite|mamadeira)|na (?:mamadeira|papa|sopa))(?=\s(?:as|ao|a|ha|pelas|ontem|hoje|esta|de)\s|\s?[,.;]|\s?$)/g,
  en: /\s(?:(?:for|because of|against)\s(?:the\s|a\s|his\s|her\s)?(?:fever|temperature|pain|teething|teeth|cough|cold|colic|reflux)|in (?:the|his|her) (?:bottle|milk|food))(?=\s(?:at|around|about|yesterday|today|this|last|\w+ (?:hours?|minutes?) ago)(?:\s|$)|\s?[,.;]|\s?$)/g,
  es: /\s(?:(?:para|contra|por)\s(?:la\s|el\s|los\s|las\s|bajar la\s)?(?:fiebre|dolor(?:es)?|tos|dientes|colicos?|vomitos?|reflujo)|en (?:el biberon|la leche|la papilla))(?=\s(?:a|ayer|hoy|esta|hace)\s|\s?[,.;]|\s?$)/g,
  fr: /\s(?:(?:pour|contre|a cause de)\s(?:la\s|le\s|les\s|l'\s?|faire baisser la\s)?(?:fievre|douleurs?|toux|rhume|dents|coliques|vomissements?|reflux)|dans (?:le biberon|le lait|sa puree))(?=\s(?:a|vers|hier|ce|il)\s|\s?[,.;]|\s?$)/g
};
function lgMedWhy(s, L) {
  const re = LG_FORWHAT[lgLc(L)], M = lgMeds().map(x => lgNorm(x.name).split(' ')[0]).filter(w => w.length > 2);
  return lgSwap(s, re, m => {
    const before = lgFlatS(m.input).slice(0, m.index), part = before.slice(Math.max(before.search(/[^,.;]*$/), 0));
    const w = part.split(/\s+/).filter(x => x && (L.med.test(' ' + lgNorm(x) + ' ') || M.includes(lgNorm(x)))); if (!w.length) return null;
    return w.every(x => /^(gotas?|gotinhas|drops?|gouttes?|remedio|medicamento|medicina|medicine|xarope|jarabe|syrup|sirop|medicament)$/.test(lgNorm(x))) && !/(?:biber|leit|mamad|papa|sopa|bottle|milk|food|leche|papil|lait|puree)/.test(m[0]) ? null : /^\s(?:de|of) \d/.test(lgFlatS(m.input).slice(m.index + m[0].length)) ? '. ' + m[0].trim().split(' ').pop() : ' '; // "gotas para as cólicas" is its name; "por causa da febre de 38,5" also says the fever
  });
}
const LG_ATVISIT = { pt: /\b(?:hoje )?(?:(?:n[ao]|a)s? )?(?:visita|ida|consulta|exame|rastreio)(?: d[aeo]s?)? (?:ao |no |do |com o |com a |a )?(?:medic[oa]|pediatra|enfermeir[ao]|doutora?|centro de saude|\d{1,2} (?:meses|mes|semanas|anos?|dias)|rotina)\b,?:?/g, es: /\b(?:hoy )?(?:(?:en|a) (?:la|el) )?(?:visita|consulta|revision)(?: de(?: los| las|l)?)? (?:al |del |con el |con la )?(?:medic[oa]|pediatra|enfermer[ao]|doctora?|\d{1,2} (?:meses|semanas|anos?|dias))\b,?:?/g, en: /\b(?:at (?:the|his|her) )?(?:\d{1,2}[- ](?:months?|weeks?|years?) )(?:visit|checkup|check-up|appointment|check)\b,?:?/g, fr: /\b(?:a la |chez le |au )(?:consultation|visite|medecin|pediatre)(?: des? (?:\d{1,2} )?(?:mois|semaines|ans|routine))?\b,?:?/g };
// "esqueci-me de dar a vitamina": it was not given (read before the misheard words are put right, which would glue "me de")
const lgForgot = s => { const lc = lgLc(lgL()); return lgSwap(s, { pt: /\b(?:esqueci(?:-me| me)?|esquecemo-nos|esquecemos) (?:de )?(?:lhe )?dar(?:-lhe)?(?= )/g, en: /\b(?:i |we )?forgot to give(?: (?:him|her))?(?= )/g, es: /\b(?:me |se me )?(?:olvide|olvido) (?:de )?dar(?:le)?(?= )/g, fr: /\b(?:j'ai|on a|nous avons) oublie de (?:lui )?donner(?= )/g }[lc], () => ({ pt: 'não dei', en: "didn't give", es: 'no le di', fr: "je n'ai pas donné" }[lc])); };
// The same medicine at two hours is two doses: "dei 5 ml de brufen às 8 e às 14". The words before the hours are said for each.
const LG_VIAL = /\b(?:\d+|uma?|una?|une|one|an?) (?:pipet(?:te|a)s?|ampol\w+|ampoules?|unidoses?|monodosis|dosettes?)\b/;
function lgMedTimes(s, L, lc) {
  const J = '(?:\\s?,|\\s?,? (?:e|and|y|et|depois|then|luego|puis))(?: (?:depois|then|luego|puis|outra vez|de novo|novamente|again|otra vez|de nuevo|encore|a nouveau|outra|otra|mais uma|another|une autre))?', TM = LG_TM[lc].replace(/\((?!\?)/g, '(?:'), T2 = lc === 'en' ? `(?:${TM}|\\d{1,2}(?::\\d\\d)?(?: ?[ap]m)?(?![\\d:.,]*\\d| ?(?:ml|mg|drops|min|tablets?)))` : TM;
  const DAY = '(?:(?: de| of)? (?:ontem|hoje|anteontem|yesterday|today|ayer|hoy|hier|aujourd.hui))?';
  const AMT = new RegExp(`\\b(?:${LG_MEDU}|\\d+ e meia? \\w+)\\b`, 'g'), only = x => { const y = x.replace(/(\d)[.,](?=\d)/g, '$1p'), k = lgWordKinds(L, y.replace(AMT, ' ')); return (L.med.test(' ' + x + ' ') || !!lgDoseOf(y, L) || LG_VIAL.test(x)) && k.every(w => w === 'med') && !lgTwoNames(x); };
  return lgSwap(s, new RegExp(`(^|[.;] )([^.;,]*?(?:[,.][^.;]*?)??)[, ]\\s?(${TM})((?:${J} ${T2})+)(${DAY})((?:\\s?, ?| )(?:${LG_MEDU.replace('p\\d', '[.,]\\d')})\\b(?: de cada vez| each(?: time)?| cada vez| chaque fois)?)?(?=$|[.,;!](?!\\d)| (?:e|and|y|et) (?!\\d|(?:um |1 )?quarto|cuarto|quart|meia|media|demie?|half))`, 'g'), (m, f, o) => {
    // "às 8, às 9, mamou": only commas, and something else after: the last hour may be of what comes next
    if (m.index + m[0].length < f.trimEnd().length && !/^\s?[.;!]/.test(f.slice(m.index + m[0].length)) && !new RegExp(`(?:e|and|y|et|depois|then|luego|puis|outra vez|again|otra vez|encore|de novo|de nuevo) ${T2}$`).test(m[4])) return null;
    const SEP = /(?: (?:e|and|y|et) |[,.] )/;
    // the part of the sentence about the medicine: what was said before it stays as it was
    let lead = m[2], pre = 0; while (!only(lead.slice(pre))) { const c = SEP.exec(lead.slice(pre)); if (!c) return null; pre += c.index + c[0].length; }
    if (/\b(?:vezes|veces|times|twice|fois|doses|dosis|tomas|prises)\b/.test(lead)) return null; // (a count said: lgManyTimes)
    const at = m.index + m[1].length + pre, head = lead.slice(pre); if (/\b(?:nao|not|no|pas|entre|between|das|desde|from|de)$/.test(head.trim())) return null;
    // "brufen e paracetamol às 8 e às 14": the hours are of both
    const heads = [o.slice(at, at + head.length).trim()]; let from = pre;
    for (;;) { const before = lead.slice(0, from), i = Math.max(...[' e ', ' and ', ' y ', ' et ', ', ', '. '].map(w => { const k = before.replace(/(?: (?:e|and|y|et) |[,.] )$/, x => '\0'.repeat(x.length)).lastIndexOf(w); return k < 0 ? 0 : k + w.length; })), seg = before.slice(i).replace(/(?: (?:e|and|y|et) |[,.] )$/, ''); if (!seg || !from || !only(seg) || new RegExp(TM).test(' ' + seg) || /\b(?:nao|not|no|pas)\b/.test(seg)) break; heads.unshift(o.slice(m.index + m[1].length + i, m.index + m[1].length + i + seg.length).trim()); from = i; }
    const first = f.indexOf(m[3], at + head.length), hours = [o.slice(first, first + m[3].length)], tail = m[6] || '', end = m.index + m[0].length - tail.length, day = m[5] ? o.slice(end - m[5].length, end) : '';
    let p = first + m[3].length; for (const x of m[4].matchAll(new RegExp(`${J} (${T2})`, 'g'))) { const i = p + x.index + x[0].length - x[1].length; hours.push(o.slice(i, i + x[1].length)); }
    // an amount said after the hours is the amount of each
    const each = tail && !new RegExp(AMT.source).test(head.replace(/(\d)[.,](?=\d)/g, '$1p')) ? o.slice(end, m.index + m[0].length).replace(/^[\s,]+/, ', ').replace(/ (?:de cada vez|each(?: time)?|cada vez|chaque fois)$/i, '') : '';
    const PO = { en: 'at ' }[lc] || ''; return o.slice(m.index, m.index + m[1].length + from).replace(/(?:[,.]| (?:e|and|y|et)) $/i, '. ') + [...new Set(hours)].flatMap(h => heads.map(L0 => `${L0} ${/^\d/.test(h) ? PO : ''}${h}${day}${each}`)).join('. ') + (each ? '' : o.slice(end, m.index + m[0].length));
  });
}
const lgTwoNames = f => new Set(lgFlatS(f).match(new RegExp(`\\b(?:${LG_MEDN}|dipirona)\\b`, 'g')) || []).size > 1;
// Two medicines in one sentence are two doses, each with its own name, amount and hour: "brufen, 2 ml, e paracetamol, 3 ml".
// The verb is said again before the second one, and the amount after a comma goes to the name before it.
const LG_MEDU = '\\d+(?:p\\d+)? ?(?:ml|mg|mcg|ui|iu|gotas?|drops?|gouttes?|comprimidos?|tablets?|comprimes?|saquetas?|sachets?|sobres?|ampolas?|ampollas?|ampoules?|pipet(?:te|a)s?|unidoses?|monodosis|dosettes?|supositorios?|suppositor\\w+)';
function lgTwoMeds(s, L, lc) {
  const f0 = lgFlatS(s).replace(/(\d)[.,](?=\d)/g, '$1p'), NAME = `(?:${LG_MEDN}|vitamin[ae]?s? (?:[a-e]|k)\\d{0,2}(?![a-z0-9])|xarope|syrup|jarabe|sirop|dipirona|soro|saline|suero|serum)`, all = f0.match(new RegExp(`\\b${NAME}`, 'g')) || [];
  if (all.length + (f0.match(/\b(?:gotas|drops|gouttes) (?:para|pra|for|pour)\b/g) || []).length < 2) return s;
  const ART = '(?:(?:o|a|os|as|the|some|el|la|le|du|de|l) )?', V = { pt: 'dei ', en: 'gave ', es: 'di ', fr: 'donné ' }[lc], U = LG_MEDU.replace('p\\d', '[.,]\\d');
  s = lgSwap(s, new RegExp(`\\b(${NAME}), (?=${U}\\b(?! ?(?:de|do|da|of|du|del|d') ?))`, 'g'), (m, f, o) => o.slice(m.index, m.index + m[1].length) + ' ');
  return lgSwap(s, new RegExp(`(,? (?:e|and|y|et|mais|plus|mas|depois|then|luego|despues|puis|ensuite)(?: (?:depois|then|luego|despues|puis|tambien|tambem|also|aussi))? |, )(?=${ART}(?:(?:${U}|\\w+ (?:ml|gotas|drops|gouttes)) (?:de |do |da |of |du |d'|del )?${ART})?${NAME}\\b)`, 'g'), (m, f, o) => {
    // only when a medicine was said before it, and no verb comes in between
    return new RegExp(`\\b(?:${NAME}|gotas|drops|gouttes|supositorio|suppository)\\b`).test(f.slice(0, m.index)) ? o.slice(m.index, m.index + m[1].length).replace(/^, $/, { pt: ' e ', en: ' and ', es: ' y ', fr: ' et ' }[lc]) + V : null;
  });
}
// "foi à consulta dos dois meses, pesou 4,8 kg": going there is what happened, so it stays as a note of its own, and so
// does a visit with no "na" or "at the" before it ("consulta dos 2 meses, pesou 5,2 kg"); with a colon it is a heading (T-104y)
// "com 2 meses pesou 5,2 kg", "at 4 months he weighs": the age is never the weight or the length (T-104y)
const LG_AGE = /\b\d+(?:p\d+)? ?(?:dias?|days?|jours?|semanas?|weeks?|semaines?|mes|meses|months?|mois|anos?|years?|ans?)\b/g;
const LG_WENT = { pt: /\b(?:foi|fui|fomos|foram|vai|vamos|levei(?: ?[- ]?[oa]s?)?|levamos|levamo[- ]l[oa]s?|levou|teve|tivemos|tive|viemos|veio|vim|voltamos|voltou)(?: (?:com )?(?:ele|ela|o bebe|a bebe|o menino|a menina|hoje|ontem|de manha|a tarde|la|so))*(?: (?:ao|a|as|na|no|da|do|uma|a uma))?\s*$/, es: /\b(?:fue|fui|fuimos|fueron|va|vamos|lleve|llevamos|llevo|tuvo|tuvimos|volvimos|venimos)(?: (?:con )?(?:el|ella|el bebe|la bebe|hoy|ayer|al bebe))*(?: (?:a|al|a la|de|de la|una|la))?\s*$/, en: /\b(?:went|gone|going|go|took|taken|had|came back|been)(?: (?:him|her|baby|the baby|today|yesterday))*(?: (?:to|for|from))?(?: (?:the|his|her|a|our))?\s*$/, fr: /\b(?:allee?s?|alle|emmenee?|amenee?|passee?s?|eu|sommes|revenue?s?)(?: (?:aujourd hui|hier|bebe))*(?: (?:a|de|la|sa|une))*\s*$/ };
function lgForms0(s, L, lc) {
  // measured at a visit: the visit (and the age it is for) is where it was, not one more value ("consulta dos 2 meses: 5,2 kg")
  if (/\d ?(?:kg|cm|quilos?|kilos?|lb)\b/.test(lgFlatS(s))) s = lgSwap(s, LG_ATVISIT[lc], (m, f, o) => LG_WENT[lc].test(f.slice(0, m.index)) || !/:$/.test(m[0]) && !/^(?:(?:hoje|hoy) )?(?:n[ao]s?|en|as?|at|chez|au) /.test(m[0]) ? o.slice(m.index, m.index + m[0].length).replace(/[\s,:]*$/, ', ') : ' ').replace(/^[\s,:]+/, '');
  // "quinze minutos de cada lado" and nothing more is a breastfeed
  { const f = lgFlatS(s).replace(/p(?=\d)/g, '.'); if (!lgWordKinds(L, f).length && /\d ?min/.test(f) && (LG_EACH.test(f) || L.left.test(' ' + f + ' ') && L.right.test(' ' + f + ' ')) && !L.sym.test(f)) s = { pt: 'mamou ', es: 'mamó ', en: 'breastfed ', fr: 'a tété ' }[lc] + s; }
  // "dei brufen e duas colheres de papa": what was eaten is a meal, never part of the name of the medicine
  if (L.med.test(lgFlatS(s)) && L.solid.test(lgFlatS(s))) s = lgSwap(s, new RegExp(`\\b((?:${LG_MEDN}|vitamin[ae]?s? [a-ek])(?:,? (?:${LG_MEDU}),?)?(?: ${LG_TM[lc].replace(/\((?!\?)/g, '(?:')})?) (e|and|y|et) (?=(?:(?:\\d+|uma?|una?|une?|an?|some|meia|media|half|duas|dois|dos|two|deux) )?(?:(?:colher(?:es)?|cucharad(?:it)?as?|spoons?|spoonfuls?|cuilleres?) (?:de|of) )?(?:(?:a|o|the|some|el|la|le|du|de la|de) )?${L.solid.source.replace(/\b(comeu|comio|ate|a mange|mange|almocou|jantou|lanchou)\|/g, '')})`, 'g'), m => `${m[1]} ${m[2]} ${{ pt: 'comeu', es: 'comió', en: 'ate', fr: 'a mangé' }[lc]} `);
  s = lgTwoMeds(s, L, lc); s = lgMedTimes(s, L, lc);
  // "cough syrup", "nose drops": what it is for goes after, as in "drops for the nose", so it stays in the name
  if (lc === 'en') s = lgSwap(s, /\b(cough|colic|eye|ear|nose|nasal|teething|allergy|reflux) (syrup|drops|medicine|spray)\b/g, m => m[2] + ' for ' + m[1]);
  // "o último paracetamol foi às 8", "the last bottle was at 1": a record of that hour, said as the last one
  s = lgSwap(s, { pt: /^(?:[oa] )?ultim[ao] (?:toma de |dose de |vez que )?([^,;.\d?]{2,40}?) foi (?=(?:as?|ao|ha|ontem|hoje|de|\d)\b)/g, en: /^(?:the )?last ([^,;.\d?]{2,40}?) was (?=(?:at|yesterday|today|this|around|\d)\b)/g, es: /^(?:el |la )?ultim[ao] (?:toma de |dosis de |vez que )?([^,;.\d?]{2,40}?) fue (?=(?:a|al|hace|ayer|hoy|\d)\b)/g, fr: /^(?:le |la )?derniere? (?:prise de |dose de |fois que )?([^,;.\d?]{2,40}?) (?:etait|a ete) (?=(?:a|hier|il y a|\d)\b)/g }[lc], (m, f, o) => { const i = m[0].indexOf(m[1], m[0].search(/ultim|last|dernier/) + 5); return o.slice(m.index + i, m.index + i + m[1].length) + ' '; });
  // "dei brufen e 120 ml de leite": the milk is a bottle of its own, never the dose of the medicine said before it
  s = lgSwap(s, /(,? (?:e|and|y|et|mais|plus|depois|then|luego|puis) |, )((?:\d{2,3}|\d{1,2}p\d) ?(?:ml|mililitros|millilitres?) (?:de |of |du |d')?(?:breast |formula )?(?:leite|leche|lait|milk|formula)\b)/g, (m, f, o) => { const b = f.slice(0, m.index); return (L.med.test(' ' + b + ' ') || lgDoseOf(b, L)) && ![L.bottle, L.pump].some(re => re.test(' ' + b.replace(/\b(?:ml|mililitros|millilitres)\b/g, ' ') + ' ')) ? o.slice(m.index, m.index + m[1].length) + { pt: 'biberão de ', en: 'bottle of ', es: 'biberón de ', fr: 'biberon de ' }[lc] + o.slice(m.index + m[1].length, m.index + m[0].length) : null; });
  // "la couche était sèche": how the nappy was, in one piece
  if (lc === 'fr') s = lgSwap(s, /\b(couche) (?:etait|est) (?=(?:seche|vide|sale|mouillee|pleine|propre)\b)/g, (m, f, o) => o.slice(m.index, m.index + 6) + ' ');
  if (lc === 'pt') s = lgSwap(s, /\b(fraldas?)(,? (?:mas |e )?)nao (?:tinha|trazia|havia) (?:mesmo )?nada\b/g, (m, f, o) => o.slice(m.index, m.index + m[1].length) + ' sem nada');
  if (lc === 'fr') s = lgSwap(s, /\b(fievre) est (?=(?:tombee|partie|passee)\b)/g, (m, f, o) => o.slice(m.index, m.index + 6) + ' ');
  return s;
}
function lgForms(text, L) {
  const lc = lgLc(L); let s = String(text || '');
  try { s = lgForms0(s, L, lc); s = lgClockBack(s, lc);
    // "9 e meia da noite" with no "às": 9h30
    s = lgSwap(s, /\b(\d{1,2}) (?:e meia|y media|et demie?) (?=(?:da|de la|du) (?:manha|tarde|noite|madrugada|manana|noche|matin|soir)\b)/g, m => m[1] + 'h30 ');
    // "las nueve y 45 de la noche" (the "a" not heard): a whole time of the clock, as sure as "a las nueve"
    if (lc === 'es') s = lgSwap(s, /(?<!\b(?:a|de|desde|hasta|sobre|hacia|entre|como|son|eran) )\blas (?=\d{1,2}(?:h\d\d)?(?: y (?:\d{1,2}|cuarto|media))? de la (?:manana|tarde|noche|madrugada)\b)/g, () => 'a las ');
    s = lgOnlyDrank(s, lc); s = lgStartStop(s, L, lc); s = lgManyTimes(s, L, lc); s = lgMedWhy(s, L); s = lgSwap(s, LG_RECIPE, (m, f, o) => /\d{2}/.test(m[2]) ? o.slice(m.index, m.index + m[1].length + m[2].length) : null); } catch (e) { return String(text || ''); }
  return s;
}

// ---------- the day and the part of the day (104) ----------
// "anteontem", "há 2 dias", "na segunda-feira": the day said, or null. "ontem à noite", "last night", "anoche" are yesterday.
const LG_DAY = {
  pt: { two: /\b(?:anteontem|antes de ontem|antontem)\b/, n: /\bha (\d{1,2}) dias?\b/, y: /\bontem\b/, wd: /\b(?:n[ao]|n?est[ae]|desde|passad[ao]) (?:(segunda|terca|quarta|quinta|sexta)-? ?feira|(sabado|domingo))(?: passad[ao])?\b/, W: ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'] },
  es: { two: /\b(?:anteayer|antes de ayer|antier|anteanoche)\b/, n: /\bhace (\d{1,2}) dias?\b/, y: /\b(?:ayer|anoche)\b/, wd: /\bel (lunes|martes|miercoles|jueves|viernes)()(?: pasado)?\b|\bel (sabado|domingo)(?: pasado)?\b/, W: ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'] },
  en: { two: /\b(?:the )?day before yesterday\b/, n: /\b(\d{1,2}) days? ago\b/, y: /\b(?:yesterday|last night)\b/, wd: /\b(?:on|last) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/, W: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] },
  fr: { two: /\bavant[- ]hier\b/, n: /\bil y a (\d{1,2}) jours?\b/, y: /\bhier\b/, wd: /\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche) (?:dernier|matin|soir|apres-midi|a)\b/, W: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'] }
};
function lgDay(L, n, now) {
  const D = LG_DAY[lgLc(L)], back = k => { const d = new Date(now); d.setDate(d.getDate() - k); return d.getTime(); }; let m;
  if ((m = D.two.exec(n))) return { day: back(2), w: m[0], at: m.index };
  if ((m = D.n.exec(n)) && +m[1] >= 1 && +m[1] <= 30) return { day: back(+m[1]), w: m[0], at: m.index };
  if ((m = D.y.exec(n))) return { day: back(1), w: m[0], at: m.index };
  if ((m = D.wd.exec(n))) { const w = D.W.indexOf(m[1] || m[2] || m[3]); if (w >= 0) return { day: back(((new Date(now).getDay() - w + 6) % 7) + 1), w: m[0], at: m.index }; }
  return null;
}
const LG_NIGHT = /\b(noite|night|noche|anoche|nuit|tonight)\b/;
// "esta manhã", "ao almoço", "à noite" with no time of the clock: a part of the day, [start, middle, end] in hours. The
// time is always asked, with three times of that part; nothing is saved as if it were now.
const LG_PARTS = {
  pt: [[/\b(pequeno[- ]almoco|cafe da manha)\b/, 7, 8.5, 10], [/\b(madrugada)\b/, 1, 3, 5], [/\b(?:a|ao|no|depois do|antes do|hora do|durante o) (almoco)\b/, 12, 13, 14], [/\b(?:ao|no|depois do|antes do|hora do) (lanche)\b/, 16, 16.5, 17.5], [/\b(?:ao|no|depois do|antes do|hora do) (jantar)\b/, 19, 20, 21], [/\b(?:de|da|pela|esta|a meio da|ontem|zz|hoje|cedo na) (manha)\b/, 7, 9, 11], [/\b(?:de|da|a|esta|pela|ao fim da|a meio da) (tarde)\b/, 14, 16, 18], [/\b(?:de|da|a|esta|pela|durante a) (noite)\b/, 20, 21.5, 23]],
  es: [[/\b(desayuno)\b/, 7, 8.5, 10], [/\b(madrugada)\b/, 1, 3, 5], [/\b(?:al|en el|despues del|antes del) (almuerzo)\b|\b(mediodia)\b/, 13, 14, 15], [/\b(?:en la|a la|despues de la|antes de la) (merienda)\b/, 17, 17.5, 18.5], [/\b(?:en la|a la|despues de la|antes de la) (cena)\b/, 20, 21, 22], [/\b(?:de|por|esta) (?:la )?(manana)\b/, 7, 9, 11], [/\b(?:de|por|esta) (?:la )?(tarde)\b/, 15, 17, 19], [/\b(?:(?:de|por|esta) (?:la )?(noche)|(anoche))\b/, 21, 22, 23]],
  en: [[/\b(?:at|after|before) (breakfast)\b/, 7, 8.5, 10], [/\b(?:in the|during the|the) (early hours|middle of the night)\b/, 1, 3, 5], [/\b(?:at|after|before) (lunch|lunchtime)\b/, 12, 13, 14], [/\b(?:at|after|before) (dinner|tea|dinnertime|teatime)\b/, 17.5, 18.5, 19.5], [/\b(?:this|in the|yesterday|zz|earlier this) (morning)\b/, 7, 9, 11], [/\b(?:this|in the|yesterday|zz) (afternoon)\b/, 14, 16, 17.5], [/\b(?:this|in the|yesterday|zz) (evening)\b/, 18, 19.5, 21], [/\b(?:last|at|during the) (night)\b|\b(tonight)\b/, 20, 22, 23]],
  fr: [[/\b(?:au|apres le|avant le) (petit[- ]dejeuner)\b/, 7, 8.5, 10], [/\b(?:au|apres le|avant le) (dejeuner)\b/, 12, 13, 14], [/\b(?:au|apres le|avant le) (gouter)\b/, 16, 16.5, 17], [/\b(?:au|apres le|avant le) (diner)\b/, 19, 20, 21], [/\b(?:ce|hier|zz|le|dans la) (matin|matinee)\b/, 7, 9, 11], [/\b(?:cet|cette|hier|zz|dans l|l) (apres[- ]midi)\b/, 14, 16, 18], [/\b(?:ce|hier|zz|le|dans la) (soir|soiree)\b/, 19, 20.5, 22], [/\b(?:cette|la|dans la|hier dans la|zz dans la) (nuit)\b/, 1, 3, 5]]
};
function lgPart(L, n, now, day) {
  // (the day already taken out: "hier soir" is "soir" here)
  if (day != null) n += (String(n).match(/\b(manha|tarde|noite|madrugada|manana|noche|morning|afternoon|evening|matin|soir|apres[- ]midi)\b/g) || []).map(w => ' zz ' + w).join('');
  // "ten in the morning", "8 da noite" with no "às": that hour is the one asked about; "45 da manhã" is the end of a time
  // cut in two, not a part of the day. "Dormiu 2 horas da tarde" says how long
  const N = /(?:^| )(\d{1,2})( ?h(?:oras?|eures?)?| o clock| hours?)?(?: ?(?:e |et |y )?(\d\d|meia|media|demie?))? (?:da|de la|in the|at|du|de l|do) (?:(manha|madrugada|manana|morning|matin)|tarde|noite|noche|afternoon|evening|night|soir|apres[- ]midi)\b/.exec(n);
  if (N && !(N[2] && /\b(dorm\w*|sono|sesta|soneca|cochil\w*|slept|sleep|nap\w*|siesta|sieste)\b/.test(n))) {
    let h = +N[1], mi = N[3] ? +N[3] || 30 : 0; if (h < 1 || h > 12 || mi > 59) return null;
    if (N[4] || /(?:noite|noche|night)$/.test(N[0]) && (h <= 5 || h === 12)) h %= 12; else if (h < 12) h += 12;
    const d = new Date(day != null ? day : now); d.setHours(h, mi, 0, 0); if (d.getTime() > now) d.setDate(d.getDate() - 1); return { ts: d.getTime(), opts: [d.getTime()] };
  }
  const p = LG_PARTS[lgLc(L)].find(x => x[0].test(n)); if (!p && day == null) return null;
  const at = (h, d0) => { const d = new Date(d0); d.setHours(Math.floor(h), Math.round(h % 1 * 60), 0, 0); return d.getTime(); }, hs = p ? p.slice(1) : [9, 15, 21];
  let base = day != null ? day : now;
  // the part of the day has not begun yet: it was yesterday's ("ao jantar" at 3 in the afternoon)
  if (day == null && at(hs[0], base) > now) { const d = new Date(base); d.setDate(d.getDate() - 1); base = d.getTime(); }
  // the small hours after the night of the day before ("ontem de madrugada" stays that day's)
  const opts = hs.map(h => Math.min(at(h, base), now)).filter((t, i, a) => a.indexOf(t) === i);
  return { ts: opts[Math.min(1, opts.length - 1)], opts };
}
// how the time was said, never part of the name of a medicine or a food: "ontem", "hoje de manhã", "ao almoço", "há bocado"
const LG_WHENW = { pt: /^(ontem|anteontem|antontem|hoje|agora|agorinha|bocado|bocadinho|pouco|ha|faz|almoco|jantar|lanche|esta|este|desta|deste|nesta|neste|cedo|dia|dias|feira|segunda-feira|terca-feira|quarta-feira|quinta-feira|sexta-feira|sabado|domingo|passada|passado|meio-dia|meia-noite|mesmo|logo|depois|antes|entretanto|afinal|noitinha|tardinha|manhazinha)$/, es: /^(ayer|anteayer|antier|anoche|hoy|ahora|rato|ratito|poco|hace|almuerzo|cena|merienda|desayuno|esta|este|dia|dias|lunes|martes|miercoles|jueves|viernes|sabado|domingo|pasado|mediodia|medianoche|mismo|despues|antes|luego|ya)$/, en: /^(yesterday|today|tonight|last|this|now|just|earlier|before|after|lunch|lunchtime|dinner|breakfast|tea|bedtime|day|days|monday|tuesday|wednesday|thursday|friday|saturday|sunday|noon|midday|midnight|already|then|later|while|ago|on)$/, fr: /^(hier|avant-hier|avant|apres|aujourd|hui|maintenant|tantot|tout|heure|dejeuner|petit-dejeuner|diner|gouter|ce|cet|cette|jour|jours|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|dernier|midi|minuit|matin|nuit|deja|puis|ensuite)$/ };

// a dose said in spoons, sachets or ampoules: the number (or "uma", "meia") and the unit, with "de chá" and the like
const LG_SPOON = /\b(\d{1,2}(?:p\d)?|uma|una|une|un|one|a|meia|media|half(?: an?)?|demie?)[ -](colher(?:es)?(?:zinhas?)?(?: (?:de|das? de) (?:cha|cafe|sopa|sobremesa))?|cucharad(?:it)?as?|(?:tea|table)spoons?|spoons?(?:fuls?)?|cuilleres?(?: a (?:cafe|soupe))?|saquetas?|sobres?|sachets?|ampolas?|ampollas?|ampoules?|carteiras?|unidoses?|(?<=(?:meia|media|half|half an?|demie?)[ -])(?:dose|dosis))\b/;
// a dose said by weight or in units: "250 mg", "400 UI"
const LG_MG = /(?<![\dp])(\d{1,5}(?:p\d+)?) ?(mg|miligramas?|milligram(?:me)?s?|miligramos?|mcg|microgramas?|micrograms?|ui|iu|unidades(?= de)|units(?= of))\b/;
// What is dosed, when its name is not one the app knows: "5 ml de Fluimucil", "uma saqueta de X", "250 mg of X". Millilitres
// of something drunk (milk, a formula, water, juice) are not a medicine, and neither is a big amount of a name nobody knows.
const LG_NOTMED = /^(leit\w*|milk|leche|lait|agua\w*|water|eau|cha\w*|tea|te|infus\w*|tisane|sumo|suco|juice|zumo|jus|formula|adaptado|artificial|matern\w*|peito|breast\w*|pecho|sein|mama|papa\w*|sopa\w*|caldo|broth|soup\w*|pure\w*|fruta?s?|fruits?|iogurte|yogh?ur\w*|yaourt|compote\w*|cereais|cereal\w*|aveia|arroz|acucar|sugar|mel|honey|cafe|coffee|sobremesa|biber\w*|bottles?|mamad\w*|sangue|vomit\w*|bolc\w*|chichi|xixi|urina|urine|orina|pee|aptamil|nan|nutriben|nidina|enfamil|similac|blemil|almiron|novalac|miltina|gallia|guigoz|hipp|holle|blevit|nutramigen|neocate|ele|ela|him|her|it|cada|each|lado|side|the|uma?|una?|manha|tarde|noite|\d.*)$/;
function lgDoseOf(n, L) {
  const m = /(?<![a-z\dp])(\d+(?:p\d+)?|meia|meio|media|medio|half an?|demie?|uma?|una?|une|one|an?) ?(ml|mililitros|millilitres?|mg|miligram\w*|milligram\w*|mcg|ui|iu|gotas?|drops?|gouttes?|saquetas?|sobres?|sachets?|ampolas?|ampollas?|ampoules?|comprimidos?|tablets?|comprimes?|pastillas?) (?:de|do|da|of|du|del|d) (?:the |a |o |la |le |l )?([a-z][a-z0-9-]{2,})/.exec(n); if (!m) return null;
  const w = m[3]; if (LG_NOTMED.test(w) || LG_SALINE.test(n) || lgKindW(L, w) && !L.med.test(' ' + w + ' ') || /^m(l|il)/.test(m[2]) && !/^(mg|milig)/.test(m[2]) && !(lgNum(m[1]) < 30)) return null;
  return w;
}
// the unit as it was written, with its accents
const lgSpoonW = (raw, u) => { const W = String(raw).split(/[\s-]+/), U = u.split(' '); for (let i = 0; i + U.length <= W.length; i++) if (U.every((x, k) => lgNorm(W[i + k]).replace(/[^a-z]/g, '') === x)) return W.slice(i, i + U.length).join(' ').replace(/[.,;:!?]+$/, ''); return u; };

// ---------- what is not what it looks like (104) ----------
// Head circumference said with its number: "perímetro cefálico 39,5", "39 de cabeça", "a cabeça mede 39" (T-06). Returns the
// value and the phrase without it.
const LG_HEADN = '(\\d{1,3}(?:p\\d+)?)(?!p?\\d)(?:\\s?(?:cm|mm|milimetros?|millimetres?|millimeters?|centimetros?|centimetres?|centimeters?|inches|in)\\b)?(?!\\s?(?:graus|degrees|grados|degres|min|ml|gotas|horas?|h\\b|kg|c\\b))';
const LG_HEADW = {
  pt: ['(?:(?:o |a )?(?:perimetro|circunferencia|tamanho|medida) (?:cefalic[ao]|cranian[ao]|da cabec(?:a|inha))|\\bpc\\b|(?:a |de |da )?cabec(?:a|inha)\\b)', '(?:mede|mediu|media|tem|tinha|esta|estava|vai|deu|com|de|em|nos|e|foi|ja|agora|quase|uns|cerca|hoje|ficou)', '(?:de|do|da)'],
  es: ['(?:(?:el |la )?(?:perimetro|circunferencia|tamano|medida) (?:cefalic[ao]|craneal|craneano|de (?:la )?cabeza)|\\bpc\\b|(?:la |de )?cabeza\\b)', '(?:mide|midio|tiene|tenia|esta|estaba|va|con|de|en|es|fue|ya|ahora|casi|unos|hoy|por)', '(?:de|del)'],
  en: ['(?:(?:his |her |the )?head (?:circumference|circ|size|measurement)|\\bhc\\b|(?:his |her |the )?head\\b)', '(?:measures|measured|measuring|is|was|of|at|now|about|around|almost|today|its|has)', '(?:for the|for|of|around the|on the)'],
  fr: ['(?:(?:le |la )?(?:perimetre|circonference|tour) (?:cranien|cranienne|de (?:la )?tete)|\\bpc\\b|(?:la|sa) tete(?= (?:mesure|fait|est))|(?:(?:la|sa) )?tete(?= (?:[a-z]+ ){0,3}\\d{2}(?:p\\d+)? ?(?:cm|centim)))', '(?:mesure|mesurait|fait|faisait|est|etait|a|de|du|maintenant|presque|environ|aujourd hui)', '(?:de|du|pour le|pour la)']
};
// A weight or a length out of the usual range, said with its unit ("900 gramas", "0,9 kg", "500 mm", "0,5 metros"), or a number that only makes sense in
// another unit ("pesa 850", "mede 500"): read here so that the app can ask about it (medidas.js), instead of not knowing what it is.
const lgGrams = (t, g) => new RegExp(`(?<![\\dp])${String(g).replace('.', 'p')} ?(?:gramas?|gramos?|grammes?|grams?|grs?|g)\\b`).test(t);
function lgGrow(L, t, pick, half) {
  const N = '(?<![\\dp])(\\d+(?:p\\d+)?)', one = u => { const m = new RegExp(N + ' ?(?:' + u + ')\\b').exec(t); return m ? lgNum(m[1]) : null; };
  if (L.weight.test(t) && pick(1.5, 25) == null && pick(1500, 25000) == null) {
    const ka = L.kgAnd.exec(t); if (ka) return { kg: +ka[1] + +ka[2] / (ka[2].length === 3 ? 1000 : 100) };
    const g = one('gramas?|gramos?|grammes?|grams?|grs?|g'); if (g >= 100) return { kg: +(g / 1000).toFixed(4) };
    const k = one('kg|kgs|quilos?|kilos?'); if (k > 0) return { kg: k };
    const b = /(?<![\dp])(\d+(?:p\d+)?)(?!p?\d)/.exec(t), v = b ? lgNum(b[1]) : 0; if (IMPERIAL || /\d ?(?:lbs?|pounds?|libras?|livres?|oz)\b/.test(t)) return null;
    if (v >= 200 && v < 1500 || v > 25000 && v <= 60000) return { kg: v / 1000, _ms: { f: 'kg', v: v / 1000, raw: v, u: 0 } }; if (v > 0 && v < 1.5 && v % 1) return { kg: v };
    return null;
  }
  if (L.len.test(t) && !L.weight.test(t) && pick(30, 110) == null) {
    const mm = one('mm|milimetros?|millimetres?|millimeters?'); if (mm >= 100) return { cm: +(mm / 10).toFixed(1) };
    const m = one('m|metros?|metres?|meters?'); if (m > 0 && m < 3) return { cm: +(m * 100).toFixed(1) };
    const c = one('cm|centimetros?|centimetres?|centimeters?'); if (c > 0 && !(c < 18 && /^\s*(?:e|y|et|and)\s\d/.test(t)) /* ("ochenta. y cinco cm": the end of a number cut in two by the dictation) */ && !(c < 15 && /\b(?:cabec\w*|head|cabeza|tete|galo|bump|lump|chichon|bosse)\b/.test(t))) return { cm: c }; /* ("um galo na cabeça de 2 cm" is a bump) */
    const b = /(?<![\dp])(\d{3,4})(?!p?\d)/.exec(t); if (b && +b[1] >= 200 && +b[1] <= 1300) return { cm: +b[1] };
  }
  return null;
}
function lgHead(L, n) {
  const [W, V, OF] = LG_HEADW[lgLc(L)], sep = `(?:\\s?[:,=-]?\\s(?:${V}\\s){0,3}|\\s?[:=]\\s?)`;
  let m = new RegExp(`${W}${sep}${LG_HEADN}`).exec(n) || new RegExp(`${LG_HEADN}\\s${OF}\\s${W}`).exec(n); if (!m) return null;
  if (L.temp.test(m[0])) return null;
  let v = lgNum(m[1]); if (IMPERIAL && v >= 10 && v <= 24) v = uOut('cm', v);
  if (/^\D*\d{3}\s?(?:mm|mil)/.test(m[0]) && v >= 150 && v <= 650) v = +(v / 10).toFixed(1); /* millimetres, said as such */
  if (!(v >= 25 && v <= 60 || v >= 200 && v <= 600 || v >= (/perim|circ|\btour\b|\bpc\b|\bhc\b/.test(m[0]) ? 1 : 15) && v < 25 && /\d\s?(?:cm|cent)/.test(m[0]))) return null; // ("345", with no unit, is asked about: medidas.js)
  return { v, n: (n.slice(0, m.index) + ' ' + n.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim() };
}
// Where a temperature is taken: "trinta e sete e seis no rabinho" (T-18)
const LG_TPLACE = /\b(bumbum|bunda|debaixo d[oe]s? braco|braco|under (?:the|his|her) arm|debajo del brazo|sous le bras|rabinho|rabo|axila|sovaco|ouvido|testa|retal|rectal|anal|bum|bottom|armpit|underarm|ear|forehead|culito|culete|culo|sobaco|oido|frente|fesses|derriere|aisselle|oreille|front|rectale)\b/;
// A nappy said to have nothing in it (T-21), and what is said not to be there ("sem xixi", "no poo")
const LG_DRY = { pt: /\b(sec[ao]s?|sequinha|enxuta|vazia|sem nada|nao (?:tinha|trazia|havia|tem) (?:mesmo )?nada)\b/, en: /\b(dry|empty)\b/, es: /\b(sec[ao]s?|vaci[ao]|sin nada)\b/, fr: /\b(seche|sec|vide|sans rien)\b/ };
const LG_NOT = { pt: /\b(?:sem|nem|nao (?:tinha|teve|tem|fez|havia|trazia|veio com))(?: (?:nenhum|nem|mais))? (?=(?:xixi|chichi|coco|fezes|caca)\b)(\w+)/g, en: /\b(?:no|without(?: any)?|not any|neither|nor)(?: a)? (?=(?:wee|pee|poo|poop|stool)\b)(\w+)/g, es: /\b(?:sin|ni|no (?:tenia|tuvo|hizo|habia|trae|tiene))(?: nada de)? (?=(?:pis|pipi|caca|heces|popo)\b)(\w+)/g, fr: /\b(?:sans|ni|pas de|pas d|aucune?|n a pas fait(?: de)?)(?: de)? (?=(?:pipi|caca|selles?)\b)(\w+)/g };
// Drinks that are not milk (T-23)
const LG_WATER = { pt: /\b(agua|aguinha|cha|chazinho|sumo|suco|infusao|camomila)\b/, en: /\b(water|tea|juice|squash)\b/, es: /\b(agua|aguita|te|infusion|manzanilla|zumo|jugo)\b/, fr: /\b(eau|tisane|the|jus|infusion)\b/ };
const LG_MILKW = /\b(leite|leitinho|formula|formule|adaptado|materno|leche|lait|milk|medidas?|scoops?|cazos?|mesurettes?|em po|en polvo|en poudre|maternizada|infantile)\b/;
// "já não tem febre": how it is now, a note and never an emergency (T-58)
const LG_NOFEVER = /\b((?:ja |agora )?(?:nao|nunca) (?:tem|teve|tinha|esta com|voltou a ter|ha)(?: mais| nenhuma)? febre|sem febre|(?:a )?febre (?:ja )?(?:passou|baixou|desapareceu|foi-se|foi embora)|no (?:more |longer (?:has )?(?:a )?)?(?:fever|temperature)\b|fever (?:is |has )?(?:gone|broke|broken|went away|passed)|(?:does ?n t|doesnt|did ?n t) have (?:a )?(?:fever|temperature)|(?:ya )?no (?:tiene|tuvo|tenia)(?: mas)? fiebre|sin fiebre|(?:la )?fiebre (?:ya )?(?:paso|bajo|se fue)|(?:il |elle )?(?:n )?a (?:plus|pas) de fievre|(?:plus|pas|sans) (?:de )?fievre|(?:la )?fievre (?:est )?(?:tombee|partie|passee))\b/;
const LG_CALMED = t => LG_NOFEVER.test(lgNorm(t)) && !/(^|[^\d])(3[89]|4[0-2])([.,p]\d)?(?!\d)/.test(String(t));
// saline in the nose is care given, not a symptom (T-57)
// "dei 4 ml de brufen e não quis jantar": the medicine was given before anything was refused, so its dose is never left in a note
function lgGivenFirst(n) {
  const m = /^(.*?)(?: |^)(?:(?:e|mas|porem|so que|and|but|y|pero|et|mais) )?(?:(?:ele|ela|o bebe|a bebe|he|she|el|ella|il|elle|depois|then|luego) )*(?:nao|did not|didn t|would not|wouldn t|no|n a|n ai|pas) /.exec(n + ' '); if (!m) return false; const a = m[1] + ' ', b = n.slice(m[0].length);
  if (/(?:^| )(?:dei|demos|deu|deram|tomou|dado|dada|gave|given|took|taken|di|dimos|dio|dieron|tomo|donne|donnee|pris|a pris) /.test(a) && /[a-z]{3}/.test(a.replace(/^.*?(?:dei|demos|deu|deram|tomou|dado|dada|gave|given|took|taken|di|dimos|dio|dieron|tomo|donne|donnee|pris) /, ''))) return true;
  return /\d ?(?:ml|mg|gotas?|drops?|gouttes?) /.test(a) && / (?:e|mas|and|but|y|pero|et|mais) /.test(n.slice(a.length - 1)) && b.split(' ').filter(Boolean).length > 1;
}
const LG_SALINE = /\b(soro|saline|suero|serum)\b/;
// a visit said as the place ("na consulta", "at the doctor") is not one more thing that happened (T-54)
const LG_VISIT = /^(medico|medica|consulta|pediatra|visita|doctor|checkup|check-up|visit|revision|pediatre|visite|consultation|centro|saude)$/;

// "as gotas para as cólicas", "drops for colic": a medicine known only by what it is for keeps those words (T-74)
function lgMedFor(cw) {
  const u = cw.findIndex((x, k) => /^(gotas|gotinhas|remedio|medicamento|medicina|xarope|jarabe|drops|medicine|syrup|gouttes|sirop|medicament)$/.test(x.f) && !(cw[k - 1] && /^\d/.test(cw[k - 1].f)) && cw[k + 1] && /^(para|pra|contra|for|pour|contre|nos|nas|no|na|in|on|en|dans)$/.test(cw[k + 1].f)); if (u < 0) return '';
  const o = []; for (let k = u; k < cw.length && o.length < 6; k++) { const f = cw[k].f; if (k > u + 1 && (!f || /^\d/.test(f) || /^(as|a|at|vers|las)$/.test(f) && !(cw[k + 1] && /^[a-z]{3,}$/.test(cw[k + 1].f) && !LG_WHENW.pt.test(cw[k + 1].f)) || Object.values(LG_WHENW).some(re => re.test(f)))) break; o.push(cw[k].w); }
  return o.length > 2 ? o.join(' ') : '';
}
const lgAsSaid = raw => { const x = String(raw || '').replace(/^[\s,;:]+|[\s,;:]+$/g, ''); return (x.charAt(0).toUpperCase() + x.slice(1)).slice(0, 300); };
const LG_ANDHALF = /\b\d+ (?:(?:e|y|and|et) (?:a )?(?:meio|medio|half|demie?) (?:de )?(?:kgs?|quilos?|kilos?|lbs?|libras?|pounds?|livres?|cm|centimet\w+)\b|(?:kgs?|quilos?|kilos?|kilogram\w*|quilograma\w*|lbs?|libras?|pounds?|livres?|cm|centimet\w+) (?:e|y|and|et) (?:a |um |un )?(?:mei[oa]|medi[oa]|half|demie?)\b)/;
// "o papá deu 6 ml", "papá dio 5 ml", "dado pelo papa": the father, who gave it, and never the food ("comeu a papa"); "a mamã deu" is the
// mother and never the breast ("deu mama"). Without the accents they are the same words, so they are read as "papai"/"padre" and
// "mamae", and the texts that are kept get the person's own word back. (In French and English "papa" is never food.)
const LG_DADS = { pt: [['papa', 'papai', '[Oo]|[Aa]o|[Dd]o|[Pp]elo|[Mm]eu|[Ss]eu|[Tt]eu|por'], ['mama', 'mamae', '[Pp]ela']], es: [['papa', 'padre', '[Ee]l|[Aa]l|[Dd]el|[Mm]i|[Ss]u|[Tt]u|por']] };
const LG_GIVES = '(?= (?:(?:lhe|le|la|lo|los|se|me|nos|já|ja|ya|ha|também|tambem|también|tambien|só|solo|ainda) )*(?:deu|dei|dava|pôs|pos|dio|daba|dado|puso)(?!\\p{L})(?! (?:de )?mamar))';
function lgDad(text) {
  let t = String(text || '').normalize('NFC'); const back = []; if (!/[pm]a[pm][aáã]/i.test(t)) return null;
  for (const [w, to, before] of LG_DADS[lgLc(lgL())] || []) {
    if (new RegExp('(?<!\\p{L})' + to + '(?!\\p{L})', 'iu').test(t)) continue; let own = ''; const put = m => { own = own || m; return to; }, E = '(?!\\p{L})', B = '(?<!\\p{L})';
    for (const re of [(w === 'mama' ? '(?<!(?:\\b[Dd](?:eu|ei|ar|ando|ou|ava)(?:[- ]lhe)? ))' : '') + B + w.slice(0, -1) + '[áã]' + E, `(?<=${B}(?:${before}) )${w}${E}`, B + w + LG_GIVES]) t = t.replace(new RegExp(re, 'giu'), put);
    if (own) back.push([new RegExp(B + to + E, 'giu'), own]);
  }
  return back.length ? { text: t, back: x => typeof x === 'string' ? back.reduce((s, [re, o]) => s.replace(re, o), x) : x } : null;
}
// who gave it is never part of the name of the medicine ("o pai deu 6 ml de xarope")
const LG_GIVER = /^(?:pai|mae|papai|mamae|padre|madre|papa|papi|mama|mami|dad|daddy|mum|mom|mummy|mommy|maman|avo|avozinha|vovo|vo|ama|tio|tia|nan|nana|granny|grandma|grandad|grandpa|nanny|abuel[oa]|mamie|papy|papie|nounou|tata|o|os|el|los|meu|minha|seu|sua|mi|su|my|mon|ma|son|sa|ja|ya|already|deja|deu|dio|gave|gives|donne|se|lo)$/;
/* An amount next to "de <medicine>" is always the dose of that medicine, never milk ("dei 3 ml de paracetamol acabou o biberão cinco ml", in one
   breath). Before the sentence is read, the medicine with its dose is set apart from what was said around it: a comma where the pause was not
   made. No amount and no name is made up; ounces, which no dose is written in, are left out of the name, and the dose is asked as always. */
const LG_CUTW = {
  pt: ['(?:(?:e|mas|depois|entretanto|agora|ja|quase|ele|ela|[oa] (?:bebe|menin[oa])|so|nao|lhe|se) )*', '(?:acab|termin|larg|deix|par|esvazi|recus|rejeit|sobr)(?:ou|aram|ei|amos)(?:-se)?', '(?:(?:leite|leitinho)(?: (?:de formula|formula|materno|artificial|adaptado|em po|do peito))?|formula)', 'de', 'biberão', 'dei'],
  en: ['(?:(?:and|but|then|now|just|already|nearly|he|she|they|it|[sh]e s|(?:the |my )?baby|has|have|had|is|was|s|i|we|all|didn t|not) )*', '(?:finished|stopped|ended|emptied|drained|left|refused|done|finishing)', '(?:breast ?milk|formula(?: milk)?|milk)', 'of', 'bottle', 'I gave'],
  es: ['(?:(?:y|pero|luego|despues|ahora|ya|casi|el|ella|(?:el|la) (?:bebe|nin[oa])|no|se|me|le|lo) )*', '(?:(?:acab|termin|dej|par|solt|vaci|rechaz)(?:o|aron|e|amos)|sobro|sobraron|acaba(?= de ))', '(?:leche(?: (?:de formula|formula|materna|artificial|de pecho|en polvo))?|formula)', 'de', 'biberón', 'le di'],
  fr: ['(?:(?:et|mais|puis|apres|maintenant|deja|presque|il|elle|on|(?:le|la) bebe|a|ont|est|n|s|j|ai|c|vient de|tout) )*', '(?:fini[er]?|termine[er]?|arrete[er]?|laisse[er]?|vide[er]?|refuse[er]?|lache[er]?)', '(?:lait(?: (?:maternel|infantile?|artificiel|en poudre))?|formule)', 'de', 'biberon', "j'ai donné"]
};
const LG_DOSEU = 'mls?|mililitros?|millilit(?:re|er)s?|gotas?|gotinhas?|gotitas?|drops?|gouttes?', LG_DOSEZ = 'oz|ounces?|oncas?|onzas?|onces?';
// { text, back: [[the name put there, the one that was said]] } (a name the app does not know is read as one it knows, and put back after)
function lgDoseCut(text) {
  const t = String(text || '').normalize('NFC'), lc = lgLc(lgL()), W = LG_CUTW[lc] || LG_CUTW.pt, L = lgL(); if (t.length > 2000 || typeof mdNamed !== 'function' || typeof NLU_NUM !== 'object') return { text: t };
  // the same letters, one for one, without accents and capitals: a place found in it is the same place in the text
  const f = [...t].map(c => { const x = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return x.length === c.length ? /['’`\n\t]/.test(x) ? ' ' : x : c; }).join(''); if (f.length !== t.length) return { text: t };
  // (two numbers side by side are one only when they make one: "vinte cinco", never "dois cinco" of "cinco vírgula dois cinco ml")
  const V = (NLU_NUM[lc] || NLU_NUM.pt).w, any = L => `(?:${L.join('|')})`, half = lc === 'en' ? 'half' : 'mei[oa]|medi[oa]|demie?', N = any([...Object.keys(V), half]), tens = any(Object.keys(V).filter(w => V[w] === 'x100' || V[w] >= 20)), and = '(?:e|y|and|et)', whole = `(?:${tens}(?: ${and} |[ -]))*${N}(?: ${and} (?:a )?(?:${half}))?`, num = `(?:\\d+(?:[.,]\\d+)?|${whole}(?: (?:virgula|ponto|coma|punto|point|virgule) ${N})?)`, rx = s => new RegExp(s, 'gu');
  const END = rx(`(?<=\\p{L}{3,}|vitamin\\p{L}* [a-ek]\\d*) (?=${W[0]}${W[1]}(?![\\p{L}\\d]))`); if (!rx(`(?<![\\p{L}\\d])${num} ?(?:${LG_DOSEU}|${LG_DOSEZ})(?![\\p{L}\\d])`).test(f) && f.search(END) < 0) return { text: t };
  // the medicine these words begin (or, back, end) with: how many letters of them it takes; ones the app does not know only when a small dose is said
  const name = (s, back, small) => { const w = s.trim().split(' ').filter(Boolean), at = k => (back ? w.slice(-k) : w.slice(0, k)).join(' '); let best = 0, key = 0; if (!w.length || /[.,;:!?]/.test(back ? w[w.length - 1] : w[0].slice(0, -1))) return null;
    for (let k = 1; k <= Math.min(3, w.length); k++) { if (/[.,;:!?] /.test(at(k) + (back ? '' : '').trim())) break; const m = mdNamed(at(k)).list.find(m => !m.odd); if (m && m.key.length > key && !(k > 1 && mdNamed((back ? w.slice(-k, -1) : w.slice(1, k)).join(' ')).list.some(y => y.key === m.key))) { best = k; key = m.key.length; } }
    if (best) return { s: at(best).replace(/[.,;:!?]+$/, '') }; const x = at(1).replace(/[.,;:!?]+$/, ''); if (MD_GEN[mdL()].test(x) && !new RegExp(`^(?:${LG_DOSEU}|doses?|dosis|medic[oa]s?)$`).test(x)) return { s: x }; return small && /^\p{L}{4,}/u.test(x) && !new RegExp(`^${num}(?:${LG_DOSEU}|${LG_DOSEZ})$`, 'u').test(x) /* ("threeml threeml of X": an amount said twice is no name) */ && !milky(x) && !LG_NOTMED.test(x) && !lgKindW(L, x) && mdNamed(({ en: 'gave 3 ml of ', es: 'di 3 ml de ', fr: 'donne 3 ml de ' }[lc] || 'dei 3 ml de ') + x).list.some(m => m.odd && m.key === x) ? { s: x, odd: 1 } : null; };
  // (a word the app does not know is a medicine only with an amount as small as a dose, and never when it is the bottle or the milk badly heard: "bibron de 15 ml", "laitmaternel")
  const few = x => (/^\d/.test(x) ? lgNum(x) : x.split(/[ -]/).reduce((a, w) => typeof V[w] === 'number' ? a + V[w] : /^(?:e|y|and|et|a)$/.test(w) || new RegExp(`^(?:${half}|virgula|ponto|coma|punto|point|virgule)$`).test(w) ? a : NaN, 0)) <= 20;
  const milky = w => /bib|[bv]iber|beron|mamad|bottl|botel|milk|l[ae]it|leche|matern|formul/.test(w) || ['biberao', 'biberon', 'bottle', 'leite', 'leche', 'milk', 'formula', 'mamadeira'].some(y => mdNear(w, y));
  const kind = w => { const k = !LG_ML_UNIT.test(w) && lgKindW(L, w); return k && !/^(?:med|sym|temp)$/.test(k) && !L.med.test(' ' + w + ' ') ? k : null; }, gave = w => typeof MD_GAVE === 'object' && MD_GAVE[mdL()].test(w.replace(/-.*/, ''));
  // an hour, or how long ago, said just before the dose is the dose's ("a fralda, às 3 e 45 cinco gotas de X"): it is not set apart from it
  const timed = L0 => L0.some((w, k) => /^(?:ha|hace|ago|il|faz|agora|now|ahora|maintenant|instant|bocado|pouco|noon|midi|minuit|meio-dia|meia-noite|mediodia|medianoche|manha|tarde|noite|madrugada|morning|afternoon|evening|night|manana|noche|matin|soir|alas|\d{1,2}[:h]\d*)$/.test(w) || LG_ML_TIMEP.test(w) && L0[k + 1] && (/^\d/.test(L0[k + 1]) || typeof V[L0[k + 1]] === 'number' && !/^(?:um|uma|un|una|une)$/.test(L0[k + 1]) || /^(?:las|la|as|a)$/.test(L0[k + 1])));
  const E = [], back = [], free = ['paracetamol', 'ibuprofeno', 'amoxicilina'].filter(w => !f.includes(w.slice(0, 6))), AMT = `${num} ?(?:${LG_DOSEU}|${LG_DOSEZ})(?![\\p{L}\\d])`; // E: [from, to, what goes there]
  for (const m of f.matchAll(rx(`(?<![\\p{L}\\d.,])(${num}) ?(?:(${LG_DOSEU})|(${LG_DOSEZ}))((?: (?:e|y|and|et) (?:a )?(?:half|mei[oa]|medi[oa]|demie?))?)(?![\\p{L}\\d])`))) {
    if (/^\p{L}+ (?:e|y|and|et) /u.test(m[1]) && LG_ML_TIMEP.test((/(\S+) $/.exec(f.slice(0, m.index)) || [])[1] || '')) continue; // ("a la una y media gota": it may be the hour)
    if (/(?<![a-z])(?:mg|mcg|g|ui|iu) ?(?:\/|(?:per|por|par|cada|em|en|in|dans|for|pour|para) (?:cada )?) ?$/.test(f.slice(0, m.index))) continue; // ("100 mg/5 ml" is what the bottle has, or the dose: it is asked, and nothing is moved)
    const i = m.index, j = i + m[0].length, of = /^ (?:de|do|da|d|del|du|of)(?: (?:o|a|el|la|le|l|the))? /.exec(f.slice(j)), small = few(m[1]); let from = i, to = j, x = of && name(f.slice(j + of[0].length, j + of[0].length + 60), 0, small), A = !!x;
    if (x) to = j + of[0].length + x.s.length; else { if (of || new RegExp(`^ ${W[2]}(?! ${AMT})(?![\\p{L}\\d])`, 'u').test(f.slice(j))) continue; const h = f.slice(Math.max(0, i - 60), i), z = /(?: (?:de|com|with|con|avec|foram|uns|umas|about|unos))? $/.exec(h); if (!z || /[.,;:!?]/.test(h.slice(-2))) continue; x = name(h.slice(0, z.index).split(/[.;:!?]|,(?!\d)/).pop(), 1, small); if (!x) continue; from = i - (h.length - z.index) - x.s.length; if (f.slice(from, from + x.s.length) !== x.s) continue; }
    const said = t.slice(A ? j + of[0].length : from, A ? to : from + x.s.length), before = f.slice(0, from).split(/[.;:!?]|,(?!\d)/).pop(), bw = before.trim().split(' ').filter(Boolean);
    if (x.odd && !A) { const q = bw.filter(w => !/^(?:o|a|os|as|el|la|le|l|the|lhe|me|e|y|and|et)$/.test(w)); if (/ de $/.test(f.slice(0, i)) || q.length && !gave(q[q.length - 1])) continue; } // ("dei X 3 ml", "X 3 ml"; not "tirecent vingt ml")
    if (x.odd && (A ? bw.slice(-1) : bw.slice(bw.map(gave).lastIndexOf(true) + 1)).some(w => !gave(w) && kind(w) === 'bottle' && !L.nouns.test(w))) continue; // ("bebeu sumol 30 ml")
    let nm = said; if (x.odd && free.length) { const k = said.toLowerCase(), o = back.find(b => b[1].toLowerCase() === k); nm = o ? o[0] : free.shift(); if (!o) back.push([nm, said]); }
    // before it, something that was another matter: "acabou o biberão três ml de X", "biberão de 90 e cinco gotas de X"
    let cut = '', a = from; { let q = bw.length; while (q > 0 && /^(?:e|y|and|et|mais|also|tambem|tambien|aussi|o|a|el|la|le|the)$/.test(bw[q - 1])) q--; const g = bw.slice(0, q), k = g.map(w => !gave(w) && !!kind(w)).lastIndexOf(true);
      if (k >= 0 && !g.slice(k + 1).some(gave) && !timed(g.slice(k + 1)) && (k < q - 1 || L.nouns.test(g[k])) && !/^(?:no|na|num|numa|in|into|en|dans|com|with|con|avec)$/.test(g[k - 1] || '') && !/^(?:in|into|en|dans)$/.test(g[k - 2] || '')) { cut = `, ${W[5]} `; const r = /(?: (?:e|y|and|et|mais))? *$/.exec(f.slice(0, from)); a = r.index; } }
    // after it: what ends something, or the milk with its own amount
    const z = f.slice(to), end = new RegExp(`^ ${W[0]}(?:${W[1]}|${W[2]}(?= ${num}))(?![\\p{L}\\d])`, 'u').test(z), next = new RegExp('^ ' + AMT, 'u').test(z), tail = end || next && /(?: [a-ek]\d*|\d)$/.test(x.s) ? ',' : '';
    const flip = !A && !m[3] && (x.odd || / [a-ek]$/.test(x.s)), amt = t.slice(i, j), mid = m[3] ? nm : A || flip ? `${amt} ${W[3]} ${nm}` : t.slice(from, to);
    // right after another medicine with its own dose, in one breath: two doses ("3 ml de paracetamol 4 ml de ibuprofeno")
    { const p = E[E.length - 1]; if (!cut && p && /^ (?:(?:e|y|and|et|mais) )?$/.test(f.slice(p[1], from) || ' ') && f[p[1]] === ' ' && f.slice(p[0], p[1]).indexOf(x.s) < 0) { cut = `, ${W[5]} `; a = p[1]; if (p[2].endsWith(',')) p[2] = p[2].slice(0, -1); } }
    if (!cut && !tail && !m[3] && !flip && nm === said) { E.push([from, to, t.slice(from, to)]); continue; }
    E.push([a, to, cut + mid + tail]); }
  // the medicine alone, given, and then what ended something: "dei brufen acabou o biberão" ("o brufen acabou", with nobody giving it, is a bottle that ran out)
  for (const m of f.matchAll(END)) { const i = m.index, w = f.slice(0, i).split(/[.,;:!?]/).pop().trim(); if (E.some(e => e[0] <= i && i <= e[1]) || !w.split(' ').some(gave)) continue; const x = name(w, 1, 0); if (x && w.endsWith(x.s)) E.push([i, i, ',']); }
  // the milk said next to a medicine, with its own amount: "leite 5 ml", "e 5 ml de leite". It is a bottle, not one more dose, and no part of the name
  if (E.length || mdNamed(t).list.some(m => !m.odd)) for (const m of f.matchAll(rx(`(?<![\\p{L}\\d.,])(?:(${AMT}) (?:de|do|da|d|del|du|of) (${W[2]})|(${W[2]}) (${AMT}))(?![\\p{L}\\d])`))) {
    const i = m.index, j = i + m[0].length, own = E.filter(e => e[1] <= i).pop(), h = f.slice(own ? own[1] : 0, i), seg = h.split(/[.;:!?]|,(?!\d)/).pop(), bare = seg.replace(/(?: |^)(?:(?:e|y|and|et|mais|also|tambem|tambien|aussi) *)+$/, '').trim(); if (E.some(e => e[0] < j && i < e[1])) continue;
    if (bare && !name(bare, 1, 0) || !bare && !own && /[^\s.,;:!?]/.test(h) && !mdNamed(h).list.some(m => !m.odd)) continue; const part = x => { const k = m[0].indexOf(x); return t.slice(i + k, i + k + x.length); }, amt = part(m[1] || m[4]), milk = part(m[2] || m[3]);
    const g = /(?:(?:^| )(?:e|y|and|et|mais))? *$/.exec(f.slice(0, i)), a = Math.max(g.index, own ? own[1] : 0); E.push([a, j, (/^\s*$/.test(f.slice(0, a)) ? '' : /[.,;:!?]$/.test(f.slice(0, a)) ? ' ' : ', ') + `${W[4]} ${W[3]} ${amt} ${W[3]} ${milk}` + (/^ *(?:[.,;:!?]|$)/.test(f.slice(j)) ? '' : ',')]); }
  E.sort((x, y) => x[0] - y[0]); let out = '', at = 0; for (const [a, b, s] of E) { if (a < at) continue; out += t.slice(at, a) + s; at = b; } out += t.slice(at); return { text: out, back };
}
// what ended something is no part of a name either when nothing else is said of it: "Brufen acabou", "Paracetamol he finished"
function lgNameEnd(out) {
  const W = LG_CUTW[lgLc(lgL())] || LG_CUTW.pt; for (const r of out) { if (r.k !== 'med' || !r.name || typeof mdNamed !== 'function') continue;
    const f = [...r.name.normalize('NFC')].map(c => { const x = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return x.length === c.length ? x : c; }).join(''), m = new RegExp(`(?<=\\p{L}\\S*) ${W[0]}${W[1]}(?![\\p{L}\\d])`, 'u').exec(f); if (m && f.length === r.name.normalize('NFC').length) r.name = r.name.normalize('NFC').slice(0, m.index); }
}
/* An amount said with the bottle is never the heard dose of a medicine ("biberão de 60 e quer dizer 40 ml dei-lhe paracetamol"). The "e" before
   the words that correct an amount does not begin another matter, and the hesitations next to it are not words. */
const LG_FIXW = { pt: 'quer dizer|quero dizer|ali[aá]s|ou melhor|ou antes|digo', en: 'i mean|or rather|sorry', es: 'quiero decir|mejor dicho|digo|perd[oó]n', fr: "je veux dire|plut[oô]t|pardon|enfin" }, LG_HUM = '(?:[aeou]?h+[mn]+|[aeu]h+|hu+m+|um+(?= +\\d)|er+m?|euh+|em)';
function lgFixAnd(text) {
  const lc = lgLc(lgL()), H = lc === 'pt' || lc === 'es' ? LG_HUM.replace('|er+m?', '').replace(lc === 'pt' ? '|um+(?= +\\d)' : '', '') : LG_HUM;
  return String(text || '').replace(new RegExp(`(?<![\\p{L}\\d])(?:e|y|and|et) (?=(?:${LG_FIXW[lc] || LG_FIXW.pt})(?:[ ,]+${H})*[ ,]+(?:\\d|\\p{L}+(?: \\p{L}+){0,3} (?:ml|mil+ilit)))`, 'giu'), '');
}
// whose is the amount of a dose: the nearest one said before it, unless a medicine comes right after it. When it is the bottle's, or the milk's, no dose was heard
function lgMilkDose(text, out) {
  const M = out.filter(r => r.k === 'med' && /^\d+(?:[.,]\d+)? ml$/.test(r.dose || '')); if (!M.length || !out.some(r => r.k === 'feed') || typeof qtFlat !== 'function' || typeof mdNamed !== 'function') return;
  const lc = lgLc(lgL()), f = qtFlat(String(text).replace(new RegExp(`(?<![\\p{L}\\d])(?:${LG_HUM})(?![\\p{L}\\d])(?=[ ,]*(?:\\d|ml|mil+ilit))`, 'giu'), ' ')), milk = / (?:\S*(?:[bv]iber|mamad[ei]|bottle)\S*|leit\S*|leche|milk|lait\S*|formula|bibe) (?!.* (?:\S*(?:[bv]iber|mamad[ei]|bottle)\S*|leit\S*|leche|milk|lait\S*|formula|bibe) )/, fix = new RegExp(` (?:${LG_FIXW[lc] || LG_FIXW.pt}|nao|no|non)(?= )`), any = s => MD_GEN[mdL()].test(s) || s.split(' ').some(w => w && MD_GAVE[mdL()].test(w)) || mdNamed(s).list.some(m => !m.odd);
  for (const r of M) { const v = +r.dose.replace(',', '.').replace(/ ml$/, ''), at = [...f.matchAll(/ (\d+(?:p\d+)?) (?:ml|mls|mil+ilit\S*)(?= )/g)].filter(m => +m[1].replace('p', '.') === v); if (!at.length) continue;
    const own = mdFlat(r.name || '').trim().split(' ')[0], OWN = own.length > 3 && !milk.test(' ' + own + ' ') ? new RegExp('^ ?(?:de|do|da|del|du|d|of) (?:(?:o|a|el|la|le|l|the) )?' + own.replace(/[^a-z0-9]/g, '.') + '(?= |$)') : null; // ("3 ml de zorbaxil": the name the sentence gave it, also when the app does not know it)
    const his = at.every(m => { const a = f.slice(0, m.index) + ' ', b = f.slice(m.index + m[0].length), k = milk.exec(a); if (!k) return false; const mid = a.slice(k.index + k[0].length - 1);
      return !(OWN && OWN.test(b)) && !any(mid) && (!/\d/.test(mid.replace(fix, '')) || fix.test(mid)) && !(/^(?: (?:de|do|da|del|du|of|para|for))? \S/.test(b) && mdNamed(b.trim().split(' ').slice(0, 3).join(' ')).list.some(x => !x.odd) && !b.trim().split(' ').slice(0, 2).some(w => MD_GAVE[mdL()].test(w))); });
    if (!his) continue; delete r.dose; delete r._dq; const B = out.filter(x => x.k === 'feed' && x.m === 'bottle'); if (B.length === 1 && !(B[0].ml > 0)) B[0].ml = v; }
}
/* Uma referência à refeição situa a toma. Conservar qualquer outra ação e verificar a toma antes de aceitar a segunda leitura. */
const LG_BEFORE_FEED = /(?<!\p{L})(?:antes (?:da mamada|de mamar|de la toma|de darle el pecho|do biberão|da mamadeira|del biberón)|avant (?:la tétée|de téter|le biberon)|before (?:(?:the|his|her) (?:feed|bottle)|breastfeeding|nursing))(?!\p{L})/iu;
function ledgerParse(text, now, ctx) {
  text = lgFixAnd(text);
  const out = ledgerParse1(text, now, ctx);
  lgMilkDose(text, out);
  /* “On her tummy” localiza a irritação quando a divisão em orações separou o complemento. */
  const location = out.some(r => r.k === 'tummy') && /\b(rash|spots?|marks?|bumps?|blotches|acne)( on (?:his|her|the) tummy)\b(?! time)/i.exec(text);
  if (location) {
    for (let i = out.length - 1; i > 0; i--) {
      const prev = out[i - 1], r = out[i];
      if (r.k !== 'tummy' || r._t || r.end > r.ts || prev.k !== 'sym') continue;
      if (prev.text.toLowerCase().endsWith(location[1].toLowerCase())) {
        prev.text += location[2];
        out.splice(i, 1);
      }
    }
  }
  /* Uma hora final mal ouvida pode parecer doze horas depois. Pedir a duração sem propor esse intervalo. */
  for (const r of out) if (r.m === 'breast' && !r._upd &&
      (r.end - r.ts > 180 * MIN || (r.lm || 0) + (r.rm || 0) > 180)) {
    delete r.lm;
    delete r.rm;
    r.end = r.ts;
    r._hq = r._hq || { why: 'noise' };
  }
  const ref = out.length === 2 && !(ctx && ctx._clauses) && out.some(r => r.k === 'med') && LG_BEFORE_FEED.exec(text);
  if (ref) {
    const rest = text.replace(LG_BEFORE_FEED, ' ').trim(), alt = ledgerParse1(rest, now, ctx);
    lgMilkDose(rest, alt);
    const med = a => a.filter(r => r.k === 'med');
    const a = med(out), b = med(alt);
    if (a.length === 1 && b.length === 1 && a[0].name === b[0].name && a[0].dose === b[0].dose &&
        Math.abs(a[0].ts - b[0].ts) < 1000 && alt.length === 1 &&
        out.every(r => r.k === 'med' || r._unk && r.text && lgNorm(ref[0]).endsWith(' ' + lgNorm(r.text)) ||
          r.k === 'feed' && !r.ml && !r.s0 && !r.food && !r.milk && !(r.end > r.ts) && !r._t)) return alt;
  }
  return out;
}
function ledgerParse1(text, now, ctx) {
  const cut = lgDoseCut(text), d = lgDad(cut.text), out = ledgerRead(d ? d.text : cut.text, now, ctx), B = cut.back || []; if (!d && !B.length) { lgNameEnd(out); return out; }
  const was = x => { if (typeof x !== 'string') return x; if (d) x = d.back(x); for (const [w, own] of B) x = x.replace(new RegExp('(?<![\\p{L}])' + w + '(?![\\p{L}])', 'giu'), (m, at) => at ? own : own.charAt(0).toUpperCase() + own.slice(1)); return x; };
  for (const r of out) for (const f of ['text', 'note', 'name', 'food']) if (r[f]) r[f] = was(r[f]); lgNameEnd(out); return out;
}
const LG_ZZ = ['toxico', 'fumbre', 'wkarla', 'jivgup', 'hopwedy', 'brexnif']; // (one mark for each danger said, unlike one another)
function ledgerRead(text, now, ctx) {
  now = now || Date.now(); ctx = ctx || {};
  const L = lgL(), out = [];
  text = String(text || '');
  // bleach and the like, swallowed: those words stay together as one, out of reach of the repairs and of the cuts, and become a note
  // (a fall and the signs of danger too: they were lost, turned into something else, or gave their hour to the nappy that came after)
  const tox = []; { const t0 = typeof toxFind === 'function' ? toxFind(text) : null, h0 = typeof hurtAll === 'function' ? hurtAll(text) : []; if (t0) tox.push({ ...t0 });
    for (const x of h0) { const p = tox.find(y => x.i <= y.j && y.i <= x.j || x.i > y.j && HURT_GAP.test(nluFlat(text.normalize('NFC').slice(y.j, x.i)))); if (p) { p.i = Math.min(p.i, x.i); p.j = Math.max(p.j, x.j); } else if (x.kind !== 'choke') tox.push({ ...x }); }
    tox.sort((a, b) => a.i - b.i); }
  if (tox.length) { text = text.normalize('NFC'); const kind = x => x.split(/[^\p{L}\p{N}]+/u).some(w => w && (lgKindW(L, lgNorm(w)) || L.med.test(' ' + lgNorm(w) + ' ')));
    for (let k = tox.length - 1; k >= 0; k--) { const x = tox[k], h = text.slice(0, x.i); x.said = text.slice(x.i, x.j); x.tag = 'zz' + (LG_ZZ[k] || 'toxico');
      x.own = /(?:\s(?:e|and|y|et)|[,.;])\s+$/i.test(h) || kind(h.split(/[.;:,!?\n]/).pop()); /* another matter: its own part */
      // what comes after it and is another action ("caiu da cama às 14h e mudei a fralda às 15h") is its own part too, with its own hour
      let z = text.slice(x.j); for (const m of z.matchAll(/(?:\s*[.;,!?](?!\d)\s*)?\s(?:(?:e|and|y|et|mas|but|pero|mais)\s+)?(?:(?:depois|then|luego|despues|después|puis|ensuite|apres|après)\s+)?/giu)) { const q = z.slice(m.index + m[0].length); if (/^zz/.test(q)) break; if (/[.;,!?\p{L}]/u.test(m[0]) && kind(q.split(/[.;,!?](?!\d)|\s(?:e|and|y|et)\s/iu)[0])) { z = z.slice(0, m.index) + ' zzcorte ' + q; break; } }
      text = h + x.tag + z; } }
  text = lgAgoJoin(text);
  const fixed = lgAgoJoin(typeof vozFix === 'function' ? vozFix(lgForgot(text), typeof LANG === 'string' ? LANG : 'pt') : String(text || ''));
  const doseAsk = typeof VF_ASK === 'boolean' && VF_ASK, bottles = typeof vozFix === 'function' ? VF_BOTTLE : null; // (a dose put together from a comma out of place)
  const guess = typeof VF_GUESS === 'object' ? VF_GUESS.slice() : []; // values rebuilt from garbled words: highlighted
  // the numbers and the known words read again in the mended words
  const LNG = typeof LANG === 'string' ? LANG : 'pt', mended = ctx._clauses ? null : lgRepair(fixed, L);
  const clauses = ctx._clauses || lgClauses(lgAfter(L, lgForms(mended !== fixed && typeof vozFix === 'function' ? vozFix(mended, LNG) : mended, L)), L, !!ctx.talk);
  for (let k = 0; !ctx._clauses && k < clauses.length; k++) { const q = clauses[k].findIndex(x => /^zzmany/.test(x.f || '')); if (q >= 0 && q < clauses[k].length - 1) clauses.splice(k, 1, clauses[k].slice(0, q + 1), clauses[k].slice(q + 1)); }
  if (tox.length && !ctx._clauses) for (let k = 0; k < clauses.length; k++) { // (cut at each mark: what is before it is another action)
    const c = clauses[k], q = c.findIndex((x, i) => /^zzcorte/.test(x.f || '') || i > 0 && /^zz/.test(x.f || '') && (tox.find(y => y.tag === x.f) || {}).own); if (q < 0) continue;
    const cut = /^zzcorte/.test(c[q].f), l = [c.slice(0, q), c.slice(cut ? q + 1 : q)].filter(x => x.length); clauses.splice(k, 1, ...l); if (cut && !q) k--; }
  out.alts = ctx._clauses ? [] : clauses.alts || [];
  if (!ctx._clauses && typeof VF_GUESS === 'object') for (const g of VF_GUESS) if (!guess.some(x => x.f === g.f && String(x.v) === String(g.v))) guess.push(g); // (an amount worked out: "deixou 50")
  const repDur = /(^| )(\d+) (min\w*|minutes?|horas?|hours?|heures?) \2 \3( |$)/.test(lgNorm(fixed));
  let sleeping = 'sleep' in ctx ? ctx.sleep : running('sleep'), lead = null, leadQ = 0;
  clauses.forEach((c, ci) => {
    const o0 = out.length;
    lgClause(c, ci);
    lgUnsure(L, c, out.slice(o0), now);
    // "napped 45 minutes 45 minutes ago": read once as how long ago; it may also have been how long, so in doubt
    if (repDur && L.ago.test(lgNorm(lgWords(c)))) for (const r of out.slice(o0)) if (!r._hq) r._hq = { why: 'noise' };
    // "biberão de 200 ml e há 3 horas 38 de temperatura": a time in doubt opening this part may be the part before's, when that one has none
    if (ci > 0 && lgTimeAt(L, c, 0) && out.slice(o0).some(r => r._hq && r._hq.why === 'noise')) for (const r of out.slice(0, o0)) if (r._ci === ci - 1 && !r._t && !r._hq) r._hq = { why: 'noise' };
    if (lead && !lead.hq && out.slice(o0).some(r => r._hq && r._hq.why === 'noise' && r.ts === lead.ts)) lead.hq = { why: 'noise' }; // a time heard wrong stays in doubt for the actions it counts for
    // "half an like hour ago wet diaper, is awake": a time heard wrong before the first action is in doubt for the next ones too
    if (ci === 0 && !lead && out.slice(o0).some(r => r._hq && r._hq.why === 'noise')) { const ka = c.findIndex(x => x.st || x.f && lgKindW(L, x.f)); if (ka > 0 && LG_TWORDS.test(' ' + c.slice(0, ka).map(x => x.f).join(' ') + ' ')) leadQ = 1; }
    lgLeft(c, out.slice(o0), L, out);
    // "biberão de leite do peito às 5 mamada na direita": a part with the word of another action is read as a phrase of
    // its own; the rest is read again without it. Only when that part still makes no record is it "Não percebi".
    const u = out[out.length - 1];
    if (u && u._unk && u._act && u._part && out.length > o0 + 1) {
      let [j, e] = u._part; const j0 = j;
      // "was very happy around 2:30 temperature 39.5": a part that ends on "around"/"às" takes the time after it
      let eT = e < c.length && /^\d/.test(c[e].f || '') && PREP0.test(c[e - 1].f || '') ? e - 1 : -1;
      if (eT < 0) for (let q = e; q < Math.min(c.length, e + 4) && !lgKindW(L, c[q].f || '') && !/^[,;.!?]$/.test(c[q].w); q++) if (lgTimeAt(L, c, q)) { eT = q; break; }
      let ext = 0; const tEnd = q => { q++; while (q < c.length && LG_TW.test(c[q].f || '') && !lgKindW(L, c[q].f || '')) q++; return q; };
      // "était content il y a 3 heures température de 38,1 vers 15h55": the other part has a time of its own, so the one between is this one's
      if (eT >= e && !c.slice(0, j0).some(x => x.f && lgKindW(L, x.f)) && c.slice(tEnd(eT)).some((x, q) => lgTimeAt(L, c.slice(tEnd(eT)), q))) { e = tEnd(eT); ext = 1; }
      if (e < c.length && /^\d/.test(c[e].f || '') && PREP0.test(c[e - 1].f || '')) { e++; while (e < c.length && /^(\d.*|e|and|y|et|h|horas?|hours?|heures?|da|de|du|of|in|the|manha|tarde|noite|madrugada|morning|afternoon|evening|night|am|pm|matin|soir|manana|noche)$/.test(c[e].f || '') && !lgKindW(L, c[e].f || '') && !(/^(e|and|y|et)$/.test(c[e].f) && !/^\d/.test(c[e + 1] && c[e + 1].f || ''))) e++; }
      const ia0 = c.findIndex((x, q) => q >= j0 && q < e && x.f && (lgKindW(L, x.f) || L.noteCue.test(x.f))), ia = ia0 < 0 ? j0 : ia0, PREP = /^(as|a|pelas|pela|ate|at|around|about|by|vers|las|hacia|sobre|des|desde|from)$/;
      // "leite do peito às 5 mamada": a time between the two is the first one's when it has none of its own; with two
      // times ("às 4 às 5 mamada") or a time of its own before, the last one is the second action's
      if (ia > j0 && !/^(height|weight|temp)$/.test(lgKindW(L, c[ia].f) || '') && lgTime(L, lgNorm(lgWords(c.slice(0, j0))), now).ts == null) {
        const dg = []; for (let q = j0; q < ia; q++) if (/^\d/.test(c[q].f || '') && !(/^(min\w*|minutes?|minutos?|hours?|horas?|heures?|h)$/.test((c[q + 1] || {}).f || '') && !PREP.test((c[q - 1] || {}).f || '') && !/^(ago|atras)$/.test((c[q + 2] || {}).f || ''))) dg.push(q);
        const grp = dg.filter((q, k) => !k || (q - dg[k - 1] > 2 || c.slice(dg[k - 1] + 1, q).some(x => PREP.test(x.f || ''))));
        if (grp.length === 1) { j = dg[dg.length - 1] + 1; while (j < ia && /^(da|de|du|of|in|the|manha|tarde|noite|madrugada|morning|afternoon|evening|night|am|pm|matin|soir|apres-midi|manana|noche|h|horas?|hours?|heures?)$/.test(c[j].f || '')) j++; }
        else if (grp.length > 1) { j = grp[grp.length - 1]; while (j > j0 && PREP.test(c[j - 1].f || '')) j--; }
      }
      // "fez uma sesta das 11 e 40 às 13 e 10 e às 11 e 50 mamadas": the part before has a time of its own, so the one
      // right before this action is this one's
      if (j === j0 && j0 > 0 && !lgKindW(L, c[j0 - 1].f || '')) { let t0 = -1; for (let q = j0 - 1; q >= 0 && q >= j0 - 8; q--) if (lgTimeAt(L, c, q)) { t0 = q; break; }
        if (t0 > 0 && tEnd(t0) >= j0 && c.slice(0, t0).some((x, q) => lgTimeAt(L, c, q)) && !(/^(as|ate|to|until|a|hasta)$/.test(c[t0].f) && c.slice(Math.max(0, t0 - 8), t0).some((y, n) => /^(das|from|de|desde)$/.test(y.f) && lgTimeAt(L, c, Math.max(0, t0 - 8) + n)))) j = t0; }
      // "há 30 min mamada": the unit of a number goes with it, not with the next action
      while (j < e - 1 && j > 0 && /^(min\w*|minutos?|minutes?|horas?|hours?|heures?|h|ml|mililitros|millilitres|kg|cm)$/.test(c[j].f || '') && /^\d/.test(c[j - 1].f || '')) j++;
      // "está com 10,1 quilos pelas 6 e 55 37,1 de temperatura": a time between two values is one's or the other's, in doubt
      const midT = (() => { const ts = c.map((x, q) => lgTimeAt(L, c, q) ? q : -1).filter(q => q >= 0); if (ts.length !== 1) return false; const PER = /^(manha|tarde|noite|madrugada|morning|afternoon|evening|night|am|pm|matin|soir|apres-midi|manana|noche)$/;
          let q2 = ts[0] + 1; while (q2 < c.length && (/^\d{1,2}(h\d*|:\d\d)?$/.test(c[q2].f || '') && !PER.test(c[q2 - 1].f || '') || /^(e|and|y|et|h|horas?|hours?|heures?|da|de|du|of|in|the|la|meia|media|quarto|cuarto|demie?|half|quart)$/.test(c[q2].f || '') && !PER.test(c[q2 - 1].f || '') || PER.test(c[q2].f || ''))) q2++;
          const bf = c.slice(0, ts[0]), af = c.slice(q2), kd = cl => cl.map(x => lgKindW(L, x.f || '') || ([['temp', L.temp], ['weight', L.weight], ['height', L.len]].find(([, re]) => re.test(' ' + (x.f || '') + ' ')) || [])[0]).filter(Boolean), dg = cl => cl.some(x => /^\d/.test(x.f || ''));
        return dg(bf) && dg(af) && kd(bf).length && kd(af).length && [...kd(bf), ...kd(af)].some(k => /^(height|weight|temp)$/.test(k)); })();
      const A = c.slice(0, j).concat(c.slice(e)), B = c.slice(j, e), keep = out.splice(o0), sl = sleeping, ld = lead;
      const bFirst = !c.slice(0, j).some(x => x.f && lgKindW(L, x.f));
      // "sobre las 8 y 20 agarró el juguete, pañal sucio": a time said before both actions is both ones'
      const lt = bFirst && j > 0 && c.slice(0, j).some((x, q) => lgTimeAt(L, c, q)) && c.slice(0, j).every(x => !x.f || LG_TW.test(x.f) || PREP0.test(x.f) || /^(sobre|hacia|vers|around|about|at|as|pelas|por|volta|das|cerca|de)$/.test(x.f)) ? c.slice(0, j) : bFirst && j > 0 ? (() => { // "hace 40 minutos estuvo muy contento, pañal mojado": the time said first, before anything else, is both ones'
        const q = c.slice(0, j).findIndex((x, n) => lgTimeAt(L, c, n)); if (q < 0 || !c.slice(0, q).every(x => !x.f || LG_TW.test(x.f) || PREP0.test(x.f))) return []; const qe = tEnd(q); return qe <= j && !c.slice(qe, j).some((x, n) => lgTimeAt(L, c, qe + n)) ? c.slice(0, qe) : []; })() : [];
      const [P, Q] = bFirst ? [lt.concat(B), A] : [A, B];
      lgClause(P, ci); lgLeft(P, out.slice(o0), L, out); const o1 = out.length; lgClause(Q, ci + 0.5); lgLeft(Q, out.slice(o1), L, out);
      if (midT) for (const r of out.slice(o0)) if (!r._hq && !r._unk) r._hq = { why: 'noise' };
      // "está bem-disposto agora mesmo 39,9 de temperatura": "now" said in the part is for both, not the time of the first part
      if (L.now.test(lgNorm(lgWords(c)))) for (const r of out.slice(o0)) if (r._lead && !r._hq && r.end == null) { r.ts = now; r._t = false; delete r._lead; r._hq = { why: 'noise' }; } else if (!r._t && !r._hq && !r._unk && out.slice(o0).some(x => x._lead)) r._hq = { why: 'noise' };
      const oA = bFirst ? o1 : o0, eA = bFirst ? out.length : o1, oB = bFirst ? o0 : o1, eB = bFirst ? o1 : out.length;
      const real = r => !r._unk && Object.keys(r).some(k => /^(s0|s1|side|lm|rm|dur|ml|kg|cm|c|w|d|col|cons|milk|med|dose)$/.test(k) && r[k]) || r.end > r.ts || lgRecKind(r) === 'bath' && !r._unk || r.k === 'note' && !r._unk && r.text && L.noteCue.test(lgNorm(r.text).split(' ').find(w => L.noteCue.test(w)) || '');
      const kA = new Set(out.slice(oA, eA).filter(r => !r._unk).map(lgRecKind)), RB = out.slice(oB, eB);
      let rv = 0;
      if (eA === oA || !RB.length || out.slice(o0).some(r => r._unk) || RB.some(r => kA.has(lgRecKind(r))) || !B.some(x => x.st) && !RB.some(real)) { out.splice(o0, out.length - o0, ...keep); sleeping = sl; lead = ld; rv = 1; }
      // "olhou para o móbil às 8 e 50 fralda com xixi": a time between the two actions, with no pause, is either one's: in yellow
      else if (bFirst && !A.some((x, q) => lgTimeAt(L, A, q)) && (() => { let tB = -1; for (let q = j; q < e; q++) if (lgTimeAt(L, c, q)) tB = q; return tB >= 0 && tEnd(tB) >= e && c[e] && lgKindW(L, c[e].f || ''); })()) { for (const r of out.slice(o0)) if (!r._hq) r._hq = { why: 'noise' }; }
      // "drank 70 ml at 2:25 pm breastfeed 15 mins": the same, with the second action after the time
      else if (!bFirst && (() => { const ts = c.map((x, q) => lgTimeAt(L, c, q) ? q : -1).filter(q => q >= 0); return ts.length === 1 && ts[0] < j && tEnd(ts[0]) >= j && c.slice(0, ts[0]).some(x => x.f && (lgKindW(L, x.f) || x.st)) && !/^[,;.!?]$/.test((c[j - 1] || {}).w || '') && !/^(and|e|y|et|then|depois|luego|puis)$/.test((c[j] || {}).f || ''); })()) { for (const r of out.slice(o0)) if (!r._hq && !r._unk) r._hq = { why: 'noise' }; }
      else if (bFirst && eT >= 0 && !ext) { const q = tEnd(eT); if (c[q] && !/^[,;.!?]$/.test(c[q].w) && lgKindW(L, c[q].f || '')) for (const r of out.slice(o0)) if (!r._hq) r._hq = { why: 'noise' }; }
      // the parts read again: a time heard wrong in either is in doubt
      if (!rv) { lgUnsure(L, P, out.slice(o0, o1), now); lgUnsure(L, Q, out.slice(o1), now); }
    }
    for (const r of out.slice(o0)) { if (r._ci == null) r._ci = ci; delete r._part; delete r._act; }
  });
  const born = out.slice();
  function lgClause(c, ci) {
    // "duas fraldas de xixi": said how many and not when, that many records and the time of each is asked (T-22)
    let many = 0; for (let k = c.length - 1; k >= 0; k--) { const m = /^zzmany(x+)$/.exec(c[k].f || ''); if (m) { many = m[1].length; c.splice(k, 1); } }
    let raw = lgWords(c), n0 = lgNorm(raw); const o00 = out.length;
    if (L === LG.en) n0 = lgEnClock(n0);
    const hd = lgHead(L, n0); if (hd) n0 = hd.n; // the head's size is a value of its own, never a temperature or the height
    const t = lgTime(L, n0, now, raw); let n = t.n;
    // the part of the day with no time of the clock ("esta manhã", "ao almoço"), or only the day ("ontem"): asked
    if (t.ts == null && !t.vague && !t.rel && !(L.now && L.now.test(n)) || t.dayOnly) { const zz = String(n).replace(/\b(?:(?:a|na|toda a|durante a|pela) (?:tarde|manha|noite|madrugada) (?:toda|inteira)|toda a (?:tarde|manha|noite|madrugada)|all (?:the )?(?:afternoon|morning|evening|night)(?: long)?|toda la (?:tarde|manana|noche)|toute la (?:journee|matinee|soiree|nuit|apres-midi))\b/g, ' '), pt = lgPart(L, zz, now, t.dayOnly ? t.day : null); if (pt) { t.ts = pt.ts; t.part = pt.opts; if (t.at < 0) t.at = 0; } }
    // a time said before the first action counts for the next actions that have none of their own
    const W0 = n0.split(' '), AREs = [L.breast, L.bottle, L.wet, L.dirty, L.nappy, L.solid, L.slept, L.asleep, L.woke, L.med, L.tummy, L.pump, L.bath, L.sym, L.temp];
    const firstAct = W0.findIndex((w, k) => /^(estava|esteve|ficou|andou|tava|was|got|seemed|estaba|estuvo|anduvo|etait)$/.test(w) && W0.slice(k + 1, k + 5).some(y => L.noteCue.test(y)) || L.starters.test(w) && !(L === LG.fr && w === 'a' && W0[k - 1] === 'y') || [w, W0.slice(k, k + 2).join(' '), W0.slice(k, k + 3).join(' ')].some(p => AREs.some(re => re.test(' ' + p + ' ') && !re.test(' ' + p.split(' ').slice(1).join(' ') + ' '))));
    const tPos = t.at >= 0 ? n0.slice(0, t.at).split(' ').filter(Boolean).length : -1;
    // "febre 36,8 às 8 e meia, comeu puré": the time closes the clause, after the action and its value (test version)
    const tail = t.ts != null && t.end == null && t.at >= 0 && t.cl > 0 && firstAct >= 0 && tPos > firstAct && !n0.slice(t.at + t.cl).replace(/\b(e|y|et|and|depois|then|luego|puis|tipo|ahn|hum|euh|bah|um|uh|pronto|eh|da|de|la|the|in|du|del|tarde|manha|noite|madrugada|afternoon|morning|evening|night|pm|am|p m|a m|manana|noche|soir|matin|apres midi|horas?|hours?|heures?)\b/g, '').replace(/[^a-z0-9]/g, '').length;
    let told = t.ts != null, ts = told ? Math.min(t.ts, now) : now, inh = false, hq = t.part ? { why: 'part', opts: t.part } : t.half ? { why: 'half' } : t.fut ? { why: 'fut' } : t.nonum ? { why: 'nonum' } : null;
    // "tirei 60 ml das duas às 14:50": both breasts and then a time, or from two o'clock: in doubt
    if (told && !hq && L === LG.pt && /(^| )(das|dos) 2 (as|ate) /.test(n0) && (L.pump.test(n0) || L.breast.test(n0) || /\b(tirei|extrai)\b/.test(n0)) && !L.left.test(n0) && !L.right.test(n0)) hq = { why: 'noise' };
    // "mamó de 11 y 55 a 12 y 15 durmió": the span is the sleep's or the feed's, in doubt
    if (!hq && c[0] && c[0].sq) hq = { why: 'noise' };
    // "a sesta de uma hora e meia às 2": a time of the clock or how long it lasted, in doubt
    if (told && !hq && t.end == null && /(^| )(de|des|du) (\d{2,3}) min (as|a|a las|ate|jusqu a|vers) /.test(n0) && (m => m && +m[3] >= 60 && +m[3] % 15 === 0)(/(^| )(de|des|du) (\d{2,3}) min /.exec(n0))) hq = { why: 'noise' };
    if (lead && ci > 0 && c.some(x => x.pd)) lead.far = true;
    // the time said first in the text, and in a long text the time said first in each sentence, is the one of the actions after it
    if ((ci === 0 || ctx.talk && c[0] && c[0].pd) && told && t.end == null && firstAct >= 0 && tPos >= 0 && tPos <= firstAct) lead = { ts, hq, ci };
    // not when the part says "agora"; in a long talk, after a pause (a full stop between two sessions of the continuous
    // recording) the time is still proposed, in yellow
    else if (ci > 0 && !told && !t.vague && !t.nonum && !t.rel && lead && !(L.now && L.now.test(n0)) && !((L.weight.test(n) || L.len.test(n)) && /\d/.test(n))) { told = true; ts = lead.ts; inh = true; hq = lead.hq || (ctx.talk && (lead.far || ci - lead.ci > 1) ? { why: 'same' } : null); } // (in a long talk a time taken from an action after a pause, or more than one part before, is shown in yellow: it may be that one's only)
    // "bolsou depois de mamar": right after that action (in this phrase, or the last one saved); the confirmation asks
    if (t.rel) { const prev = [...out].reverse().find(x => !x._unk && lgRecKind(x) === t.rel) || lgLastSaved(t.rel); ts = prev ? Math.min(prev.end > prev.ts ? prev.end : prev.ts, now) : now; hq = { why: 'rel', k: t.rel }; if (prev && !out.includes(prev) && now - ts > 60 * MIN && (L.sym.test(n) || L.noteCue.test(n))) { ts = now; hq = null; } } /* (the last one saved was long ago: the milk he has just had was not written down, and what he did after it is of now) */
    // "às 7 mamou, depois mudei a fralda": no time of its own, right after the one before; the confirmation asks
    // "mamou às 10, antes disso fez cocó": no time of its own, just before the one before; the confirmation asks
    else if (!told && !t.vague && !t.nonum && /^(e |and |y |et )?(antes disso|antes|before that|before|antes de eso|avant ca|avant cela|avant)( |$)/.test(n0) && !/^(e |and |y |et )?(antes|before|avant) (de|of|que|d) /.test(n0) && out.some(x => !x._unk && x._t)) { const prev = [...out].reverse().find(x => !x._unk && x._t); ts = Math.min(prev.ts, now) - MIN; hq = { why: 'before' }; }
    else if (!told && !t.vague && !t.nonum && c[0] && c[0].thn && out.some(x => !x._unk)) { const prev = [...out].reverse().find(x => !x._unk); const pt = prev._upd ? prev.end : prev.end > prev.ts ? prev.end : prev.ts; if (!prev._unk && prev._t && now - pt > 5 * 60e3) { ts = pt; if (L === LG.pt && c[0].thl && !(typeof cpMed === 'function' && cpMed(n0)) && !/febre|temperatura|graus/.test(n0)) { told = true; inh = true; } /* ("logo a seguir": the same hour, and nothing to ask) */ else hq = { why: 'then' }; } }
    const left = new Set(n.split(' ')), cw = c.filter(x => left.has(x.f) || !x.f);
    const d = lgDur(L, n.replace(/(?<![\p{L}\p{N}])z_\d\S*/gu, ' ')), rest = d.rest, nums = [...(L.weight.test(n) || L.len.test(n) ? rest.replace(LG_AGE, ' ') : rest).matchAll(/\d+(?:p\d+)?/g)].map(x => parseFloat(x[0].replace('p', '.'))), pick = (lo, hi) => nums.find(v => v >= lo && v <= hi);
    const end = t.end != null ? t.end : null, dur = end != null ? end - ts : d.ms;
    if (ci > 0 && leadQ && !told && !hq && !t.vague) hq = { why: 'noise' };
    const head = told && !inh && t.end == null && firstAct >= 0 && tPos >= 0 && tPos <= firstAct;
    const add = o => { const r = { k: o.k, ts, ...o }; r._t = told; if (o.m === 'bottle' && !c.some(x => x.st)) r._nv = 1; if (t.clk && told && !inh) { r._clk = 1; if (t.fx) r._fx = 1; } if (tail) r._tail = 1; if (head) r._head = 1; if (L.now && L.now.test(n0)) r._now = 1; if (hq) r._hq = { ...hq }; if (inh) r._lead = 1; if (c[0] && c[0].thn) r._then = 1; if (ctx.talk && c.some(x => x.st) && LG_AGAIN_PROOF.test(' ' + n0 + ' ')) r._agn = 1; if (c.some(x => x.pd)) r._pd = 1; if (c[0] && c[0].vs) r._vs = 1; if (c[0] && c[0].dup) r._dup = c[0].dup; if (LG_AGAIN_PROOF.test(' ' + c.map(x => x.f).join(' ') + ' ')) r._ag = 1; out.push(r); return r; };
    if (tox.length && tox.some(y => raw.toLowerCase().includes(y.tag))) return void add({ k: 'note', text: lgAsSaid(raw).replace(/zz[a-z]+/gi, w => (tox.find(y => y.tag === w.toLowerCase()) || { said: w }).said).replace(/^./u, x => x.toUpperCase()), _k: 'note', _all: 1 }); // (never a bottle or a meal)
    const span = (o, min) => { // a record with a duration: the time said is the start; with no time it ended now
      if (end != null) return add({ ...o, ts, end: Math.min(end, now), ...(end - ts > 6 * 3600e3 && o.k !== 'sleep' || end - ts > 14 * 3600e3 || o.k === 'sleep' && end - ts > 6 * 3600e3 && L.slept.test(n) && !/noite|night|nuit|noche/.test(n0) ? { _hq: { why: 'noise' } } : {}) }); // a span too long for what it is: maybe a length and a time
      if (min > 0 && told && t.until) return add({ ...o, ts: ts - min * 60e3, end: ts }); // "dormiu 2 horas até ao meio-dia"
      if (min > 0) return told ? (ts + min * 60e3 > now + 60e3 ? add({ ...o, ts: ts - min * 60e3, end: ts, _hq: { why: 'noise' } }) /* it would end later than now: the time said is maybe its end, in doubt */ : add({ ...o, ts, end: ts + min * 60e3 })) : add({ ...o, ts: now - min * 60e3, end: now });
      return add({ ...o, end: ts });
    };
    const half = LG_ANDHALF.test(rest) ? 0.5 : 0; // "5 quilos e meio"
    const eachOf = LG_EACH.test(n), side = L.both.test(n) || eachOf && L.breast.test(n.replace(L.bm, ' ')) ? 'B' : L.left.test(n) && L.right.test(n) ? 'B' : L.left.test(n) ? 'L' : L.right.test(n) ? 'R' : null;
    const vol = () => { const m = /(\d+(?:p\d+)?)\s?(?:ml|mililitros|millilitres)\b/.exec(rest); const v = m ? lgNum(m[1]) : pick(IMPERIAL ? 0.5 : 10, IMPERIAL ? 14 : 400); return v == null ? null : IMPERIAL && !m ? uOut('ml', v) : v; };
    // one of the family's medicines: the whole name first; "vitamina k" is never the vitamin D of the list
    const vitL = t => (/\bvitamin[ae]?s? (?:([dkc]) ?\d?|(b) ?\d{1,2})(?= |$|[,.;])/.exec(t) || []).slice(1).find(Boolean) || '', nn = n.replace(/(?<![\p{L}\p{N}])z_\S+/gu, ' '), meds = lgMeds().filter(x => nn.includes(lgNorm(x.name).split(' ')[0])); // (z_: only mentioned, falado.js)
    const medHit = meds.find(x => n.includes(lgNorm(x.name))) || meds.find(x => !vitL(n) || !vitL(lgNorm(x.name)) || vitL(n) === vitL(lgNorm(x.name)));
    const doseOf = lgDoseOf(n0, L), isMed = L.med.test(n) || !!medHit || !!doseOf; let gw = null;
    let tempC = pick(34, 43); { const h = L.plusHalf.exec(rest); if (h && +h[1] >= 34 && +h[1] <= 42) tempC = +h[1] + 0.5; } { const ta = /\b(3[4-9]|4[0-2]) (?:graus |degrees |grados |degres )?(?:e|y|et) (\d)\b(?! ?(min|h|hora|horas|heures?|ml|minutos|minutes))/.exec(rest); if (ta && (L.temp.test(n) || LG_TPLACE.test(n) || new RegExp('^(?:tem|esta com|esta|deu|tinha|estava com|has|is|tiene|esta a|a|il a|elle a)? ?' + ta[0] + '$').test(rest.trim()))) tempC = +ta[1] + +ta[2] / 10; }
    // "dormiu às 9" said hours later, with no length and no sleep running: a sleep that ended then (the start is asked)
    const wokeOf = () => { const x = out[out.length - 1]; return x && x._woke && x._hq && x._hq.why === 'start' && (/(^| )(tinha|havia|had|habia|avait|etait|s etait)( |$)/.test(n0) || told && !inh && ts < x.end && x.end - ts <= 14 * 3600e3 && !/\b(depois|entretanto|voltou|then|again|later|luego|despues|volvio|puis|ensuite|apres|rendormie?)\b/.test(n0)) ? x : null; };
    const openSleep = e => { const x = [...out].reverse().find(y => y.k === 'sleep' && !y._upd); return x && x.end == null && x.ts < e && e - x.ts <= 16 * 3600e3 ? x : null; };
    const sleptAt = !t.until && told && !inh && t.end == null && !hq && !d.ms && !sleeping && /(^| )(dormiu|slept|durmio|dormi)( |$)/.test(n) && !L.asleep.test(n) && !L.woke.test(n) && now - ts > 3 * 3600e3 && !/noite|night|nuit|noche/.test(n);
    const atPlace = LG_TPLACE.test(n) && tempC != null && !d.ms && ![L.breast, L.bottle, L.pump, L.solid, L.weight, L.len].some(re => re.test(n)) && !isMed;
    const onlyHead = hd && !/\d/.test(n) && ![L.breast, L.bottle, L.wet, L.dirty, L.nappy, L.solid, L.slept, L.asleep, L.woke, L.med, L.tummy, L.pump, L.bath, L.temp].some(re => re.test(n));
    if (onlyHead) { }
    else if ((t.until && (!d.ms || sleeping && ts > sleeping.ts) || sleptAt) && told && (L.slept.test(n) || L.asleep.test(n))) { // "dormiu até às 9": the sleep ends then; with none running, the start is asked
      if (sleeping && ts > sleeping.ts) { out.push({ ...sleeping, end: ts, _upd: 1, _t: told, ...(hq ? { _hq: { ...hq } } : {}) }); sleeping = null; } else add({ k: 'sleep', ts, end: ts, _hq: { why: 'start' } });
    }
    else if (L.woke.test(n) && !L.asleep.test(n.replace(L.woke, ''))) {
      if (sleeping && ts > sleeping.ts) { out.push({ ...sleeping, end: ts, _upd: 1, _t: told, ...(hq ? { _hq: { ...hq } } : {}), ...(inh ? { _lead: 1 } : {}) }); sleeping = null; }
      else if (openSleep(ts)) { const o = openSleep(ts); o.end = ts; if (o._hq && o._hq.why === 'fut') delete o._hq; if (hq && !o._hq) o._hq = { ...hq }; if (o._ci == null) o._ci = ci; else o._ce = ci; } // "adormeceu às 10 e acordou às 6": one sleep, with its end (T-08)
      else if (!sleeping && !out.some(x => x.k === 'sleep' && !(x.end < ts) || x._upd)) add({ k: 'sleep', ts, end: ts, _woke: 1, _hq: { why: 'start' } }); // "acordou agora" with no sleep running: when did it start?
      else add({ k: 'note', text: raw.slice(0, 300), _k: 'woke' });
    }
    else if ((L.temp.test(n) || atPlace) && tempC != null || tempC != null && /^\D*\d\d (?:e|y|et) \d\D*$/.test(rest) && tempC % 1 && !d.ms || /^\D*\d\dp\d\D*$/.test(rest) && pick(35, 42) != null && !L.bottle.test(n) && !isMed) add({ k: 'temp', c: tempC != null ? tempC : pick(35, 42) });
    else if (IMPERIAL && L.temp.test(n) && pick(93, 109) != null) add({ k: 'temp', c: uOut('c', pick(93, 109)) });
    else if (!isMed && !L.bottle.test(n.replace(/\b(ml)\b/, '')) && (gw = lgGrow(L, rest, pick, half))) add({ k: 'growth', ...gw });
    else if (L.weight.test(n) && (pick(1.5, 25) != null || pick(1500, 25000) != null) && !isMed && !L.bottle.test(n.replace(/\b(ml)\b/, ''))) { const ka = L.kgAnd.exec(rest), g = pick(1500, 25000); add({ k: 'growth', kg: ka ? +ka[1] + +ka[2] / (ka[2].length === 3 ? 1000 : 100) : g != null ? g / 1000 : IMPERIAL && !/\d ?(?:kgs?|quilos?|kilos?)\b/.test(rest) ? uOut('kg', pick(3, 55) + half) : /\d ?(?:lbs?|pounds?|libras?|livres?)\b/.test(rest) ? Math.round((pick(3, 55) + half) * 45.359237) / 100 : pick(1.5, 25) + (pick(1.5, 25) % 1 ? 0 : half), ...(!ka && g != null && !lgGrams(rest, g) ? { _ms: { f: 'kg', v: g / 1000, raw: g, u: /\d ?(?:kg|quilos?|kilos?|kgs)\b/.test(rest) ? 1 : 0 } } : {}) });  const cmM = /(\d+(?:p\d+)?)\s?(?:cm|centimetros|centimetres|centimeters|centimetres)\b/.exec(rest); if (cmM && +cmM[1] >= 30 && +cmM[1] <= 110) add({ k: 'growth', cm: +cmM[1] }); }
    else if (L.len.test(n) && pick(30, 110) != null && !L.weight.test(n)) add({ k: 'growth', cm: pick(30, 110) + (pick(30, 110) % 1 ? 0 : half) });
    // "5 ml de soro": saline is not a bottle; what was done with it is in the words
    else if (LG_SALINE.test(n) && !isMed && /\d ?(?:ml|mililitros|millilitres?)\b/.test(n) && !L.bottle.test(n.replace(/\b(ml|mililitros|millilitres?)\b/g, '')) && !LG_MILKW.test(n)) add({ k: 'note', text: lgAsSaid(raw), _k: 'note', _all: 1 });
    // "não dei o paracetamol", "didn't give Calpol": nothing was given, so there is no dose to save, only what was said
    else if (isMed && /(?:^| )(?:nao (?:lhe )?(?:dei|demos|deu|tomou|quis|bebeu|consegui dar)|(?:did not|didn t|have not|haven t|hasn t|has not|never) (?:give|gave|given|take|taken|have|had)|no (?:le |se |la |lo )*(?:di|dimos|dio|he dado|hemos dado|ha tomado|tomo|quiso)|n (?:ai|a|avons|as) pas (?:encore )?(?:donne|pris|voulu)|pas donne)(?: |$)/.test(lgNorm(raw)) && !lgGivenFirst(lgNorm(raw))) add({ k: 'note', text: lgAsSaid(raw), _k: 'note', _all: 1 });
    else if (isMed && !L.bottle.test(n.replace(/\b(ml|mililitros|millilitres)\b/g, ''))) {
      // "90 ml de leite" in the same words as a medicine is what was drunk, never its dose
      const mk = /(?<![\dp])(\d+(?:p\d+)?) ?(?:ml|mililitros|millilitres?) (?:de |of |du |d )?(?:leite|leche|lait|milk|formula)\b(?: (?:materno|materna|maternel|adaptado|artificial))?/.exec(n);
      if (mk) { for (const w of mk[0].split(' ')) { const k = cw.findIndex(x => x.f === w); if (k >= 0) cw.splice(k, 1); } }
      const restM = mk ? rest.replace(mk[0], ' ') : rest;
      const dm = (ds => { if (ds.length < 2) return ds[0] || null; const mi = (medHit ? restM.indexOf(lgNorm(medHit.name).split(' ')[0]) : -1) >= 0 ? restM.indexOf(lgNorm(medHit.name).split(' ')[0]) : (L.med.exec(restM) || { index: -1 }).index; return mi < 0 ? ds[0] : (gap => ds.reduce((x, y) => gap(y) < gap(x) ? y : x))(y => mi < y.index ? y.index - mi : Math.max(0, mi - y.index - y[0].length)); })([...restM.matchAll(new RegExp(L.dose.source, 'g'))]) /* two amounts: the one next to the medicine is its dose */, drop = new RegExp(`\\b(${L.dose.source.replace(/\\b$/, '')})\\b|\\b(dose|${L.fillers.source.replace(/^\^\(|\)\$$/g, '')})\\b`);
      // "dei 2 colheres de brufen", "uma saqueta": how many, said with a word that is not in L.dose, is the dose and never part of the name
      let sp = dm ? null : LG_SPOON.exec(lgNorm(raw)); if (sp) { const of = /^ (?:de |of |d |du |del )(?:the |la |l )?([a-z][a-z0-9-]*)/.exec(lgNorm(raw).slice(sp.index + sp[0].length)); if (of && of[1] !== doseOf && !L.med.test(of[1]) && !(medHit && lgNorm(medHit.name).includes(of[1]))) sp = null; } // ("2 colheres de papa" is food)
      if (sp || dm && /^(uma?\b|meia|meio|media|medio|half|demi)/.test(dm[0])) for (const w of lgNorm((sp || dm)[0]).split(' ')) { const k = cw.findIndex(x => lgNorm(x.w).replace(/[^a-z0-9]/g, '') === w.replace(/[^a-z0-9]/g, '')); if (k >= 0) cw.splice(k, 1); }
      const mg = LG_MG.exec(lgNorm(raw)); // "250 mg": the dose when no millilitres or drops were said, and never part of the name
      if (mg) for (let i = cw.length - 1; i >= 0; i--) if (cw[i] && (LG_MG.test(cw[i].f) || LG_MG.test('1 ' + cw[i].f))) { const q = i && /^\d[\dp.,]*$/.test(cw[i - 1].f) ? 1 : 0; cw.splice(i - q, 1 + q); i -= q; }
      const r = { k: 'med' };
      if (medHit) { r.mid = medHit.id; r.name = medHit.name; } else { const FOR = lgMedFor(cw), nm = FOR || lgWhat(cw.filter(x => !LG_WHENW[lgLc(L)].test(x.f) && !LG_GIVER.test(x.f.replace(/[^a-z]/g, '')) && !/^\d/.test(x.f) && !/^(ml|mililitros|millilitres|gotas?|drops?|gouttes?|supositorios?|suppositor\w*|comprimidos?|tablets?|sachets?|ampoules?|pipettes?|dosettes?|unidoses?)$/.test(x.f)), L, /\b(de|of|del|du|des|lhe|him|her|le|at|around|about|by|as|pelas|a|las|la|vers|sobre|hacia|in|the|morning|evening|afternoon|night|madrugada|manha|tarde|noite|manana|noche|matin|soir|apres-midi|da|y|e|and|et|am|pm|oclock|horas?|hours?|heures?|ha|hace|ago|faz|outra|outro|vez|novamente|novo|ainda|otra|nuevo|again|another|an|other|once|more|encore|nouveau|autre|dose|toma|prise|ao|aos|al|au|so|apenas|somente|only|just|solo|seulement|but|mas|pero|i|we)\b/); const vit = /^vitamin[ae]?s?$/i.test(nm || '') && /\b(vitamin[ae]? (?:[dkc] ?\d?|b ?\d{1,2}))(?= |$|[,.;])/i.exec(raw); r.name = lgMedSpell((vit ? vit[1] : nm || (x => x ? x.w.charAt(0).toUpperCase() + x.w.slice(1).replace(/[,.;:]+$/, '') : '')(cw.find(x => /^(gotas?|drops?|gouttes?|supositorios?|suppositor\w*|comprimidos?|tablets?)$/.test(x.f))) || (dm && /^(supositor|suppositor|comprim|tablet)/.test(dm[2]) ? dm[2][0].toUpperCase() + dm[2].slice(1) : raw)).slice(0, 60)); } // the letter of a vitamin is part of its name ("d" is a small word in French)
      if (sp) r.dose = `${/^\d/.test(sp[1]) ? sp[1].replace('p', typeof LANG === 'string' && LANG === 'en' ? '.' : ',') : /^(meia|meio|media|medio|half|demie?)/.test(sp[1]) ? (typeof LANG === 'string' && LANG === 'en' ? '0.5' : '0,5') : 1} ${lgSpoonW(raw, sp[2])}`;
      if (dm) { const q = /^\d/.test(dm[1]) ? lgNum(dm[1]) : /^uma?$/.test(dm[1]) ? 1 : 0.5; const u = /^(ml|mililitros|millilitres)$/.test(dm[2]) ? 'ml' : dm[2]; r.dose = `${String(q).replace('.', typeof LANG === 'string' && LANG === 'en' ? '.' : ',')} ${u}`; }
      else if (!sp && !mg && L === LG.pt && /\bsupositorio\b/.test(n)) r.dose = '1 supositório'; // a suppository is one
      let big3 = false; // "1.250 mg" is a thousand and more, "1,125 mg" is one and a bit: the sign says which, and the thousand is asked
      if (mg && !dm && !sp) { const EN = typeof LANG === 'string' && LANG === 'en'; const th = /^[1-9]\d?p\d{3}$/.test(mg[1]) && new RegExp(`(?<![\\d.,])${mg[1].replace('p', EN ? ',' : '\\.')}(?!\\d)`).test(raw); if (th || /(?:\b(?:virgula|ponto|coma|punto|virgule|point|comma)|\d|[.,]) ?$/.test(lgNorm(raw).slice(0, mg.index)) || /^\d+$/.test(mg[1]) && +mg[1] >= 1000 && /^m(?:g|il)/.test(mg[2])) big3 = true; r.dose = `${th ? mg[1].replace('p', '') : mg[1].replace('p', EN ? '.' : ',')} ${/^(ui|iu)$/.test(mg[2]) ? mg[2].toUpperCase() : mg[2]}`; }
      // "2x5 ml", "duas vezes 2,5 ml", "2 ou 3 ml": two readings of a dose are always asked, never chosen in silence
      const x2 = dm && /(?:^|[^\da-z.,:])\d+(?:p\d+)? ?(?:x|×|\*|vez(?:es)?(?: de)?|times|veces|fois|ou|or|o|a|to|-|–)? ?$/.test(rest.slice(0, rest.indexOf(dm[0]))) || dm && /\b(?:entre|between) \d+(?:p\d+)? (?:e|y|et|and) \d/.test(n) || dm && /\b(?:\d+|duas|tres|two|three|dos|deux|trois) (?:vezes|times|veces|fois)\b|\b(?:twice|o dobro|the double|el doble)\b/.test(n);
      // and so is a dose no baby is given in one go: a number joined to another ("8 e 30 vírgula 5 ml") looks like this
      const big = dm && lgNum(dm[1]) > (/^(?:ml|mililitros|millilitres?)$/.test(dm[2]) ? 15 : 25);
      // "dei vitamina D e brufen 3 ml": two medicines said and one record. Whose dose it is is asked, never guessed
      const MM = dm ? [...n.matchAll(new RegExp(L.med.source, 'g'))].filter(m => !/^(?:medic|gotas|drops|gouttes|dos[ei]|remedio|xarope|syrup|jarabe|sirop|supp?osit)/.test(m[0])) : [], two = MM.some((m, i) => i && lgNorm(m[0]) !== lgNorm(MM[i - 1][0]) && / (?:e|y|et|and|mais|plus|com|with|con|avec) |,/.test(n.slice(MM[i - 1].index, m.index)));
      const mr = add(r); if (x2 || big || big3 || two || doseAsk && dm) mr._dq = 1;
      if (mk) { const b = { k: 'feed', m: 'bottle', ml: lgNum(mk[1]) }; if (L.bm.test(mk[0])) b.milk = 'breast'; else if (L.fo.test(mk[0])) b.milk = 'formula'; add(b); }
    }
    else if (L.pump.test(n.replace(L.bm, ' ')) || L === LG.en && /\bi (?:just )?expressed (?:my )?(?:breast )?milk\b/.test(n) || /\b(tirei|tire|saque)\b/.test(n.replace(L.bm, ' ')) && /\b(ml|leite|lait|leche)\b/.test(n) && !L.nappy.test(n)) { const r = { k: 'pump' }, v = vol(); if (v != null) r.ml = v; if (side) r.side = side; if (d.ms) r.dur = Math.round(d.ms / 60e3); add(r); }
    else if (L.slept.test(n) && (d.ms || end != null) && !L.asleep.test(n.replace(L.slept, ''))) span({ k: 'sleep' }, Math.round(d.ms / 60e3));
    else if (L.asleep.test(n) && end != null) span({ k: 'sleep' }, 0); // "esteve a dormir das 2 às 3"
    else if ((L.asleep.test(n) || /\b(tinha|havia|habia) dormido\b/.test(n0) && !d.ms) && wokeOf()) { // "acordou há 5 minutos, tinha adormecido às duas": the start that was missing (T-19)
      const w = wokeOf(); let s = ts; if (told && !t.rel) { while (s >= w.end) s = t.clk && !t.fx ? s - 12 * 3600e3 : lgYest(s); if (w.end - s <= 20 * 3600e3) { w.ts = s; w._t = 1; w._cs2 = ci; if (hq && !/^(then|fut)$/.test(hq.why)) w._hq = { ...hq }; else delete w._hq; delete w._woke; } }
    }
    else if (L.asleep.test(n) || L.slept.test(n)) { if (sleeping || out.some(x => x.k === 'sleep' && !x.end)) add({ k: 'note', text: raw.slice(0, 300), _k: 'sleep' }); else { add({ k: 'sleep' }); } }
    else if (L.tummy.test(n)) span({ k: 'tummy' }, Math.round(d.ms / 60e3));
    else if (L.bottle.test(n.replace(L.bm, ' ')) && !(L.breast.test(n.replace(L.bm, ' ')) && !vol() && !/\b(biberao|mamadeira|bottle|biberon)\b/.test(n))) {
      // water, tea or juice is not milk: a note with the words, never a feed (it would count as one in the day's milk)
      if (LG_WATER[lgLc(L)].test(n) && !LG_MILKW.test(n)) { add({ k: 'note', text: lgAsSaid(raw), _k: 'note', _all: 1, _water: 1 }); return; }
      { const pw = out[out.length - 1]; if (pw && pw._water && !/\b(biberao de|biberon de|bottle of)\b/.test(n) && !LG_MILKW.test(n) && !told && ci > 0) { pw.text = (pw.text + ', ' + raw).slice(0, 300); return; } } // "dei-lhe chá, 40 ml no biberão"
      const r = { k: 'feed', m: 'bottle' }, v = vol(); if (v != null) r.ml = v;
      if (L.bm.test(n)) r.milk = 'breast'; else if (L.fo.test(n)) r.milk = 'formula';
      add(r);
    }
    else if (L.breast.test(n.replace(L.bm, ' '))) {
      const min = Math.round(dur / 60e3) || 0, r = { k: 'feed', m: 'breast' };
      if (side) { r.s0 = side === 'R' ? 'R' : 'L'; r.s1 = side === 'L' ? 'L' : 'R'; }
      // "dez minutos cada", "10 minutes each": both sides, that long on each
      const each = side === 'B' && min > 0 && eachOf, tot = each ? min * 2 : min;
      if (min > 0 && side) { r.lm = side === 'L' ? min : side === 'B' ? (each ? min : min / 2) : 0; r.rm = side === 'R' ? min : side === 'B' ? (each ? min : min / 2) : 0; }
      const sm = lgSideMins(L, c);
      if (sm) { r.lm = sm.lm; r.rm = sm.rm; r.s0 = sm.first; r.s1 = sm.first === 'L' ? 'R' : 'L'; span(r, end != null ? 0 : sm.lm + sm.rm); }
      else span(r, end != null ? 0 : tot);
    }
    else if (L.wet.test(n) || L.dirty.test(n) || L.nappy.test(n)) {
      // "sem cocó", "no poo": what is not there is not a wee nor a poo
      const nn = n.replace(LG_NOT[lgLc(L)], ' '), none = nn !== n, wet = L.wet.test(nn), dirty = L.dirty.test(nn), dry = !wet && !dirty && (L.nappy.test(n) || none) && (LG_DRY[lgLc(L)].test(n) || none);
      if (none && !wet && !dirty && !L.nappy.test(n)) { add({ k: 'note', text: lgAsSaid(raw), _k: 'note', _all: 1 }); return; } // "não fez cocó hoje": nothing changed
      const r = { k: 'nappy', w: wet ? 1 : 0, d: dirty ? 1 : 0 };
      if (dry) { add({ ...r, note: tr('Seca'), _dry: 1 }); return; } // a dry nappy (T-21): no wee, no poo and nothing to ask
      for (const k in L.col) if (L.col[k].test(n)) { r.col = k; break; }
      for (const k in L.cons) if (L.cons[k].test(n) && !(k === 'hard' && !dirty && LG_DRY[lgLc(L)].test(n) && !/\bdur[oa]s?\b/.test(n))) { r.cons = k; break; }
      add(r);
    }
    else if (L.solid.test(n) || L.feed.test(n)) {
      const MEAL = /^(almoco|jantar|lanche|pequeno-almoco|almuerzo|cena|merienda|desayuno|lunch|lunchtime|dinner|breakfast|dejeuner|diner|gouter|petit-dejeuner)$/, ATM = /^(ao|no|al|at|for|au|la)$/; // "ao almoço" is when, not what
      const food = lgWhat(cw.filter((x, k) => !(MEAL.test(x.f) && cw[k - 1] && ATM.test(cw[k - 1].f)) && !(ATM.test(x.f) && cw[k + 1] && MEAL.test(cw[k + 1].f)) && !/^\d/.test(x.f) && !(LG_U.some(([, re]) => re.test(x.f)) && cw[k - 1] && /^\d/.test(cw[k - 1].f))), L, new RegExp(`\\b(${['comeu', 'almocou', 'jantou', 'lanchou', 'ate', 'had', 'comio', 'mange', 'a', 'acabou', 'just', 'de', 'comer', 'eat', 'manger', 'as', 'at', 'las', 'vers', 'ha', 'hace', 'ago', 'min', 'minutos', 'horas?', 'hours?', 'h', 'manha', 'tarde', 'noite', 'madrugada', 'morning', 'afternoon', 'evening', 'night', 'manana', 'noche', 'matin', 'soir', 'midi', 'in', 'the', 'da', 'del', 'du', 'pelas', 'por', 'volta', 'around', 'about', 'sobre', 'hacia', 'am', 'pm', 'oh', 'solidos?', 'solides?', 'solids?', 'comida', 'food', 'some', 'something', 'algo', 'alguma?', 'algum', 'uns', 'umas', 'une?', 'una', 'des', 'quelque', 'chose'].join('|')})\\b`));
      // the amount eaten, when said with its unit ("120 g de sopa", "80 gramas")
      const gi = cw.findIndex((x, k) => /^\d+(p\d+)?$/.test(x.f) && cw[k + 1] && /^(g|gr|grs|gramas|gramos|grams|grammes)$/.test(cw[k + 1].f)), gv = gi >= 0 ? +cw[gi].f.replace('p', '.') : 0;
      if (food && L.solid.test(n)) add({ k: 'feed', m: 'solid', food: food.slice(0, 80), ...(gv > 0 && gv < 2000 ? { g: gv } : {}) }); else if (/\b(solid[oe]?s?|papa|papinha|papilla|puree)\b/.test(n)) add({ k: 'feed', m: 'solid' }); else add({ k: 'feed' });
    }
    else if (L.bath.test(n)) add({ k: 'note', text: lgBathed(lgSaid(L, c, now)), _k: 'bath' });
    else if (LG_NOFEVER.test(n0) && !L.sym.test(n) || LG_SALINE.test(n) && !L.sym.test(n.replace(/\b(nariz|nose|nez)\b/g, ' '))) add({ k: 'note', text: lgAsSaid(raw), _k: 'note', _all: 1 });
    else if (L.sym.test(n) || L.temp.test(n)) add({ k: 'sym', text: lgSaid(L, c, now) });
    else if (LG_WATER[lgLc(L)].test(n) && !LG_MILKW.test(n) && /\b(dei|deu|demos|provou|tomou|bebeu|gave|had|drank|sips?|gole|goles|sorbo|sorbos|gorgee|gorgees|di|dio|dimos|tomo|probo|donne|pris|bu)\b/.test(n)) add({ k: 'note', text: lgAsSaid(raw), _k: 'note', _all: 1, _water: 1 });
    else if (L === LG.pt && lgOrphan(n, d, side, vol)) { }
    // nothing known in this part: a note only when it says something that happened ("sorriu", "foi passear");
    // otherwise "Não percebi: …" in the confirmation, for the person to turn into a record or leave out
    else if (L.noteCue.test(n) && !/^(olha|olhe|look|mira|oye|regarde|ecoute)\b/.test(n)) add({ k: 'note', text: lgSaid(L, c, now), _k: 'note' });
    // "foi feito", "tranquilo": filler words and loose adjectives with no action are left out, not shown
    else if (raw.replace(/[\s,.;:!?]+/g, '') && !hd && lgSuspect(L, c)) { const u = add({ k: 'note', text: lgSaid(L, c, now, true), _unk: 1 }); delete u._hq; }
    if (hd) add({ k: 'growth', hc: hd.v });
    if (many && out.length === o00 + 1 && !out[o00]._unk) { const r0 = out[o00], why = told && !inh ? 'same' : 'nonum'; if (!r0._hq && why === 'nonum') r0._hq = { why }; r0._many = 1; for (let k = 1; k < many; k++) out.push({ ...r0, _hq: { ...(r0._hq || { why }) } }); }
    // what was left out as conversation (falado.js) but names something of the baby with its time or amount: shown, never dropped in silence
    if (L === LG.pt) for (let q = 0; q < c.length; q++) if (/^\W*z_/.test(c[q].w)) { let e = q; while (e < c.length && (/^\W*z_/.test(c[e].w) || !/[\p{L}\d]/u.test(c[e].w))) e++; const run = c.slice(q, e); if (lgHushed(run)) out.push({ k: 'note', ts: now, text: run.map(x => x.w.replace(/z_/g, '')).join(' ').replace(/ ([,.;])/g, '$1').replace(/^[,;. ]+|[,;. ]+$/g, '').slice(0, 300), _unk: 1, _t: false }); q = e; }
  }
  // a part with no action, only a value the record before has not ("mamou na direita, 15 minutos", "..., no lado esquerdo",
  // "tirei com a bomba, 110 ao todo"): it is that record's
  function lgOrphan(n, d, side, vol) {
    const p = out[out.length - 1]; if (!p || p._unk || p._upd) return false;
    const rest = n.replace(/\b(isto|ao todo|tudo|no total|so|foi|foram|deu|deram|do|da|no|na|dos|das|de|o|a|os|as|e|lado|lados|peito|mama|uns|umas|quase|mais ou menos|cerca|esteve|la|durante|agora|muito|pouco|esta|estava|estavam|com|preguica|sono|fome|calma|calmo|ele|ela|ml|mililitros|minutos?|min|horas?|2|em|ambos|ambas|cada|esquerd[oa]|direit[oa]|\d+(?:p\d+)?)\b/g, '').replace(/[^a-z]/g, ''); if (rest) return false;
    const br = p.k === 'feed' && p.m === 'breast', long = br || /^(sleep|tummy|pump)$/.test(p.k); let hit = false;
    const min = Math.round(d.ms / 60e3) || 0;
    if (min > 0 && min <= 180 && long && !(p.end > p.ts) && !p.dur) { if (p.k === 'pump') p.dur = min; else if (p._t) p.end = Math.min(p.ts + min * MIN, now); else { p.end = p.ts; p.ts = p.end - min * MIN; } if (br && p.s0) { p.lm = p.s0 !== 'L' ? 0 : p.s1 === 'L' ? min : min / 2; p.rm = p.s1 !== 'R' ? 0 : p.s0 === 'R' ? min : min / 2; } hit = true; }
    if (side && br && !p.s0) { const m = p.end > p.ts ? Math.round((p.end - p.ts) / MIN) : 0; p.s0 = side === 'R' ? 'R' : 'L'; p.s1 = side === 'L' ? 'L' : 'R'; if (m) { p.lm = side === 'L' ? m : side === 'B' ? m / 2 : 0; p.rm = side === 'R' ? m : side === 'B' ? m / 2 : 0; } hit = true; }
    if (p.k === 'pump' && !min) { const v = vol(); if (v != null && p.ml == null) { p.ml = v; hit = true; } if (side && !p.side) { p.side = side; hit = true; } }
    if (p.k === 'feed' && p.m === 'bottle' && !min && p.ml == null) { const v = vol(); if (v != null) { p.ml = v; hit = true; } }
    return hit;
  }
  // "mudei a fralda, tinha xixi e cocó": the pieces of one nappy are one record
  // "bolsou bolsou pronto é bolsou": the same symptom said again
  for (let i = out.length - 1; i > 0; i--) { const a = out[i - 1], b = out[i]; const re = a.k === 'sym' ? L.sym : L.noteCue; if (!(a._all || b._all) /* (two dangers, one after the other, are two notes: B3) */ && ((a.k === 'sym' && b.k === 'sym' || a._k === 'note' && b._k === 'note') && (!a._t || !b._t) && !a._unk && !b._unk && a.text && b.text && lgNorm(a.text).split(' ').find(w => re.test(' ' + w + ' ')) === lgNorm(b.text).split(' ').find(w => re.test(' ' + w + ' '))) && !b._agn && !(b._dup && (b._dup = 2)) && !lgKeep2(ctx, b, a)) out.splice(a._t ? i : i - 1, 1); }
  // "tire j'ai tire 190 ml": a word said twice, the first time with nothing; one record
  for (let i = out.length - 1; i > 0; i--) { const a = out[i - 1], b = out[i]; if ((a.k === b.k && (a.m === b.m || a.k === 'feed' && !a.m) && /^(feed|pump|med|tummy|sleep)$/.test(a.k) && !b._many && !a._unk && !b._unk && !a._upd && !b._upd && !(a.k === 'med' && a._now && b._clk && Math.abs(a.ts - b.ts) > 5 * MIN) /* (one now, and one at two o'clock) */ && (!a._t || b._lead || b.ts === a.ts) && Object.keys(a).every(k => k[0] === '_' || /^(k|m|ts|end)$/.test(k)) && !(a.end > a.ts)) && !b._agn && !(b._dup && (b._dup = 2)) && !lgKeep2(ctx, b, a)) out.splice(i - 1, 1); }
  // "tem 38,2 de e febre": the word for fever said apart from its number is the same temperature
  // "temperatura … comeu maçã … 39,1": the word for fever said apart from its number, anywhere in the phrase
  { const onlyT = r => r.k === 'sym' && !r._unk && r.text && L.temp.test(lgNorm(r.text)) && !L.sym.test(lgNorm(r.text).replace(L.temp, ' ')), tp = out.filter(r => r.k === 'temp');
    if (tp.length === 1) for (let i = out.length - 1; i >= 0; i--) if (onlyT(out[i])) { const a = out[i]; if (a._t && !tp[0]._t) { tp[0].ts = a.ts; tp[0]._t = 1; } out.splice(i, 1); } }
  for (let i = out.length - 1; i > 0; i--) { const a = out[i - 1], b = out[i], onlyT = r => r.k === 'sym' && !r._unk && r.text && L.temp.test(lgNorm(r.text)) && !L.sym.test(lgNorm(r.text).replace(L.temp, ' ')); if (onlyT(b) && a.k === 'temp') out.splice(i, 1); else if (onlyT(a) && b.k === 'temp') { if (a._t && !b._t) { b.ts = a.ts; b._t = 1; } out.splice(i - 1, 1); } }
  // "slept an slept an hour": the second time says how long
  for (let i = out.length - 1; i > 0; i--) { const a = out[i - 1], b = out[i]; if ((a._k === 'sleep' && b.k === 'sleep' && !b._upd) && !b._agn && !(b._dup && (b._dup = 2)) && !lgKeep2(ctx, b, a)) out.splice(i - 1, 1); else if (a.k === 'sleep' && !a._upd && !(a.end > a.ts) && b._k === 'sleep') out.splice(i, 1); }
  // "he woke like woke at nine": woke once
  for (let i = out.length - 1; i > 0; i--) { const a = out[i - 1], b = out[i]; if ((b._k === 'woke' && (a._upd || a._k === 'woke') && !(L === LG.pt && a._t && b._t && !a._lead && !b._lead && Math.abs((a._upd ? a.end : a.ts) - b.ts) > 5 * MIN)) && !b._agn && !(b._dup && (b._dup = 2)) && !lgKeep2(ctx, b, a)) { if (b._t && !a._t) { if (a._upd) a.end = b.ts; else a.ts = b.ts; a._t = 1; } out.splice(i, 1); } }
  for (let i = out.length - 1; i > 0; i--) { const a = out[i - 1], b = out[i]; if ((a.k === 'nappy' && b.k === 'nappy' && !(a._many && b._many) && (!b._t || !a._t || a._lead || a.ts === b.ts) && !(b._then && !b._t && a._t && !a._lead) && !(a.w && b.w || a.d && b.d) && !(b._pd && b._t && !b._lead && a.ts !== b.ts) && !(b._pd && b._then)) && !b._agn && !(b._dup && (b._dup = 2)) && !lgKeep2(ctx, b, a)) { a.w = a.w || b.w; a.d = a.d || b.d; a.col = a.col || b.col; a.cons = a.cons || b.cons; if ((!a._t || a._lead) && b._t && !b._lead) { a.ts = b.ts; a._t = 1; delete a._lead; } for (const k of ['col', 'cons']) if (!a[k]) delete a[k]; out.splice(i, 1); } }
  for (const r of out) if (r.end != null && r.end < r.ts) r.end = r.ts;
  // which words went into which record, for the colours of the confirmation: a record joined to another gives it its words
  for (const r of out) r._cs = [r._ci];
  born.forEach((r, k) => { if (out.includes(r)) return; const same = x => lgRecKind(x) === lgRecKind(r) || x.k === r.k;
    const near = born.slice(0, k).reverse().find(x => out.includes(x) && same(x)) || born.slice(k + 1).find(x => out.includes(x) && same(x)); if (near) near._cs.push(r._ci); });
  for (const r of out) delete r._ci;
  // one more of the same kind that may be the same one (a long text): both shown in yellow, the person decides
  out.forEach((r, i) => { if (r._dup !== 2) return; const p = out.slice(0, i).reverse().find(x => x.k === r.k && (x.m || '') === (r.m || '') && !x._unk); for (const x of [r, p]) if (x && !x._hv) x._hv = { f: 'dup' }; });
  // two values of one phrase, each with its time, the second time before the first ("38,5 às 8 e 37,9 às 11" said at
  // 20:00): one of the two times was not read as it was meant, both are shown in yellow
  out.forEach((r, i) => { const p = out[i - 1]; if (!p || !(r._vs || !ctx.talk && !r._pd && p._cs && r._cs && r._cs[0] === p._cs[p._cs.length - 1] + 1 && p._clk && r._clk && !(p._fx && r._fx)) || r._unk || p._unk || !r._t || !p._t || r._lead || p._lead || !(r.ts < p.ts)) return; for (const x of [p, r]) if (!x._hq) x._hq = { why: 'which' }; });
  // "120 ml de materno e 30 ml de fórmula às 10": the time said at the end may be for both values of the phrase or for the
  // last only; the first takes it, in yellow, rather than now without a word
  for (let i = out.length - 1; i > 0; i--) ((r, p) => { if (!(r._vs || r._tail) || !p || r._unk || p._unk || !r._t || p._t || p._now || r._lead || (p.k !== r.k || (p.m || '') !== (r.m || '')) && !(p.k === 'med' && r.m === 'bottle' && r._nv && !L.bottle.test(lgNorm(fixed).replace(/\b(?:ml|mililitros|millilitres?|oz)\b/g, ' '))) && !(p.k === 'med' && r.m === 'solid' && !/\b(?:comeu|comio|ate|mange|mangee|almocou|jantou|lanchou)\b/.test(lgNorm(fixed))) || !(r._vs || !ctx.talk && !r._pd && p._cs && r._cs && r._cs[0] === p._cs[p._cs.length - 1] + 1)) return; const dt = r.ts - p.ts; p.ts = r.ts; if (p.end > 0) p.end += dt; p._t = true; if (p.k === 'med' && r._tail) p._tail = 1; if (!p._hq) p._hq = { why: 'same' }; })(out[i], out[i - 1]);
  // "120.000 litros" read as 120 ml, "deixa-me a de escada" as "dez minutos cada": the value is shown in yellow
  for (const g of guess) {
    const r = g.f === 'ml' ? out.find(x => !x._hv && (x.ml === g.v || x.k === 'med' && Math.abs(parseFloat(String(x.dose || '').replace(',', '.')) - g.v) < 0.01)) : g.f === 'each' ? out.find(x => !x._hv && x.k === 'feed' && x.m === 'breast' && (x.lm === g.v && x.rm === g.v || x.end - x.ts === 2 * g.v * MIN)) : null;
    if (r) { r._hv = { f: g.f, v: g.v }; if (r.k === 'med' && g.f === 'ml') r._dq = 1; } /* (a dose guessed is always asked) */
    if (g.f === 'tm') for (const x of out) { const d = new Date(x.ts); if (x._t && !x._unk && d.getHours() % 12 === g.v[0] % 12 && d.getMinutes() === g.v[1] && !x._hq) x._hq = { why: 'which' }; }
  }
  // "estaba muy inquieto a las 12 tomó Dalsy": how the baby was, said in the same part as an action, with one time for
  // both or a time only one of them took: the note's time may be the other one's, so it is in yellow
  for (const r of out) { if (r.k !== 'note' || r._k !== 'note' && !(r._unk && r._act) || r._hq || !r.text || !L.noteCue.test(lgNorm(r.text))) continue;
    const mates = out.filter(x => x !== r && !x._unk && x._cs && r._cs && x._cs.some(q => r._cs.includes(q)));
    const tw = r._cs.some(q => clauses[q] && lgTime(L, lgNorm(lgWords(clauses[q])), now).ts != null);
    if (mates.length && tw && mates.some(x => x._t || x.ts === r.ts)) r._hq = { why: 'which' }; }
  if (typeof falaClean === 'function') for (const r of out) for (const k of ['text', 'food', 'name']) if (typeof r[k] === 'string') r[k] = falaClean(r[k]); // the marks of falado.js
  out.words = clauses.map(c => c.filter(x => !x.syn).map(x => typeof falaClean === 'function' ? falaClean(x.w) : x.w));
  // "dei 2,5 de brufen às 14h", "brufen 5 às 9": a number beside the medicine with no unit is most likely its dose. It is not kept, for
  // nobody said of what, and it is never dropped without a word: the dose is asked
  for (const r of out) if (r.k === 'med' && !r.dose && !r._dq && r.name && r._cs) { const n = r._cs.map(q => clauses[q] ? lgNorm((typeof falaClean === 'function' ? falaClean : x => x)(lgWords(clauses[q].filter(x => !x.syn)))) : '').join(' , '), nm = lgNorm(r.name).split(' ')[0].replace(/[^a-z0-9-]/g, ''), num = '\\d{1,3}(?:p\\d+)?';
    if (nm.length > 2 && (new RegExp(`(?<!(?:^|\\s)(?:as?|a la|las?|at|pelas?|das?|vers|ate|until|till|to|from|desde|hasta|around|about)\\s)(?<![\\w:])${num} (?:de |of |du |d['’ ])?${nm}`).test(n) || new RegExp(`(?<![a-z])${nm}[a-z0-9-]*(?: [dk]\\d?)? ${num}(?![\\w:%])(?! ?(?:h|horas?|hours?|heures?|am|pm|min|minutos?|minutes?|dias?|days?|jours?|vezes|times|veces|fois|meses|months|mois|anos?|years?|graus|grados|degres|degrees|de|of)(?![a-z]))`).test(n))) r._dq = 1; }
  // the strength of a bottle was said: the dose of every medicine is asked. With one medicine, one bottle and no small amount
  // left loose, the question starts from the volume of the bottle; otherwise it starts from nothing, never from a guess
  if (bottles) { const M = out.filter(r => r.k === 'med'), v = M.length === 1 && bottles.length === 1 && !out.some(r => r.ml > 0 && r.ml <= 15) ? bottles[0] : ''; for (const r of M) { if (/\d\s*(?:mg|mcg|mili?grama|milligram|miligramo)/i.test(r.dose || '') && bottles.mg.includes(parseFloat(String(r.dose).replace(',', '.')))) delete r.dose; /* the strength is not a dose */ if (!r.dose && v) r.dose = LANG === 'en' ? v.replace(',', '.') : v.replace('.', ','); r._dq = 1; }
    // only medicines come in mg/ml: a small amount in the same sentence, or the strength itself ("50 mg/ml"), that became a bottle may be a
    // medicine the app does not know ("amoxicilina 250 mg/5 ml, 4 ml, brufen 3 ml", "bebeu 4 ml de zyrtec 1 mg/ml"). However it is joined, and
    // whatever is said near it ("ao bebé", "com leite"), never without a warning, unless that very amount is said as milk. No dose is over 30 ml
    const NM = '(?<![\\dp])(\\d+(?:p\\d+)?)\\s*(?:mls?|mililitros?|millilit(?:re|er)s?)(?![a-z])', MK = '(?:leite|leche|lait|milk|formula|formule|breast ?milk)', BT = '(?:biberao|biberoes|biberon|biberones|biberons|mamadeiras?|bottles?)';
    // "15 ml de leite", "biberão de 15 ml", and nothing looser: "com leite 4 ml", "no biberão 4 ml", "antes do biberão 4 ml" are ways of giving a
    // medicine. Over 30 ml a verb or the name of the milk is enough
    const NP = '(?!\\s+(?:de|of|du|d)\\s+(?!' + MK + '))', PR = '(?<!(?:^|\\s)(?:n[oa]s?|d[oa]s?|a[os]?|num|numa|com|con|with|avec|in|into|to|before|after|the|his|her|en|el|la|le|del|al|au|du|dans|un|a|sin|sem|without|sans)\\s)';
    const said = q => { const n = clauses[q] ? lgNorm(lgWords(clauses[q].filter(x => !x.syn))).replace(/['’]/g, ' ') : '', v = [], all = (re, min) => { for (const m of n.matchAll(new RegExp(re, 'g'))) if (lgNum(m[1]) > min) v.push(lgNum(m[1])); };
      all(NM + '\\s+(?:de |of |du |d )?(?:' + MK + '|' + BT + ')(?![a-z])', 0);
      all(PR + '(?<![a-z])' + BT + '\\s+(?:de |of )' + NM + NP, 0);
      all('(?<![a-z])(?:' + BT + '|' + MK + '(?: materno| materna| artificial| maternel)?|bebeu|bebio|drank|bu)\\s+(?:de |of )?' + NM + NP, 30);
      return v; };
    const ORS = / (?:soro|suero|serum|oral|orale|bioral|pedialyte|dioralyte|adiaril|electrolit\w*|electrolyt\w*|re?h?idrat\w*|rehydrat\w*|sro|ors|redrate|dioralite|hidraplex|sueroral|adiarin|alhydrate|sumos?|sucos?|zumos?|juices?|jus|aguas?|water|eau|cha|tea|infusion|tisane|te) /; // rehydration, water and juice: more than 30 ml, and not milk
    const ors = q => clauses[q] && ORS.test(' ' + lgNorm(lgWords(clauses[q])).replace(/[^a-z0-9]+/g, ' ') + ' ');
    const mg = [...String(text).matchAll(/(\d+(?:[.,]\d+)?)\s*(?:mg|mcg|mili?grama|milligram|miligramo)/gi)].map(m => parseFloat(m[1].replace(',', '.')));
    for (const r of out) if (r.k === 'feed' && r.m === 'bottle' && r.ml > 0 && !r._hv && ((r._cs || []).some(ors) || (r.ml <= 30 || mg.includes(r.ml)) && !(r._cs || []).some(q => said(q).includes(r.ml)))) r._hv = { f: 'med', v: r.ml }; }
  return out;
}
// What is asked: a dose never is ("Foi 5 ml?" would accept what was heard), it is chosen in the confirmation of the medicine (rede.js)
function lgAsksQ(recs) { return lgAsks(recs).filter(a => a.f !== 'dose'); }
// What is still missing in each record, in order: what the follow-up questions ask (at most 3 in all).
function lgAsks(recs) {
  const a = [];
  recs.forEach((r, i) => { if (r._dq && r.k === 'med') a.push({ i, f: 'dose' }); }); // a dose in doubt is asked before anything else, and by its name
  recs.forEach((r, i) => { if (r._alt2) a.push({ i, f: 'kind', alt: r._alt2, two: 1 }); if (r._pd2 && r.k !== 'med') for (const [f, v] of r._pd2) a.push({ i, f: 'pick', field: f, a: lgVals(r)[f], b: v }); }); // two readings that make sense: the person chooses (pistas.js)
  recs.forEach((r, i) => { if (r._hq && !r._unk) a.push({ i, f: 'when', why: r._hq.why }); });
  recs.forEach((r, i) => {
    if (r._upd) return;
    if (r.k === 'feed' && !r.m) a.push({ i, f: 'type' });
    else if (r.k === 'feed' && r.m === 'breast') { if (!r.s1) a.push({ i, f: 'side' }); if (!(r.end > r.ts)) a.push({ i, f: 'min' }); }
    else if (r.k === 'feed' && r.m === 'bottle') { if (!(r.ml > 0)) a.push({ i, f: 'ml' }); if (!r.milk) a.push({ i, f: 'milk' }); }
    else if (r.k === 'feed' && r.m === 'solid') { if (!r.food) a.push({ i, f: 'food' }); }
    else if (r.k === 'nappy') { if (!r.w && !r.d && !r._dry) a.push({ i, f: 'what' }); }
    else if (r.k === 'tummy') { if (!(r.end > r.ts)) a.push({ i, f: 'min' }); }
    else if (r.k === 'pump') { if (!(r.ml > 0)) a.push({ i, f: 'ml' }); }
  });
  return a;
}
// A sentence in pieces at the words that start another action ("depois", "também", "em seguida"), before "e" with the
// name of a record ("biberão de 90 e biberão de 160"), and before the name of a record when the piece already has a
// word of the same kind ("tem 38,5 de febre temperatura de 37,5"). "Outra vez" and "de novo" stay with their action and
// mark it as another one. Not a sentence with a correction in it ("120, não, 150"): the value put right must not come back.
const LG_CORR_W = { pt: / (nao|quer dizer|alias|ou melhor|digo) /, en: / (no|i mean|sorry|actually) /, es: / (no|digo|mejor dicho|quiero decir) /, fr: / (non|je veux dire|enfin|pardon) / };
// what proves one more of the same action, not the same one said twice: "outra vez", "segunda vez", "again"
const LG_AGAIN_PROOF = / (outra vez|de novo|novamente|mais uma vez|segunda vez|again|once more|second time|another time|otra vez|de nuevo|una vez mas|segunda vez|encore|de nouveau|a nouveau|deuxieme fois|seconde fois) /;
const LG_AGAIN_W = / (outra vez|de novo|novamente|tambem|again|once more|also|otra vez|de nuevo|tambien|encore|de nouveau|a nouveau|aussi) /;
function lgNetPieces(s, L, lc) {
  const n = w => lgNorm(w).replace(/[^a-z0-9]/g, ''), W = String(s).split(/\s+/).filter(Boolean), F = W.map(n);
  if (LG_CORR_W[lc].test(' ' + F.join(' ') + ' ')) return [s];
  const out = []; let cur = [], kinds = [];
  const two = (k, a, b) => F[k] === a && F[k + 1] === b;
  for (let k = 0; k < W.length; k++) {
    const start = /^(depois|tambem|then|also|despues|luego|tambien|ensuite|puis|aussi)$/.test(F[k]) || two(k, 'em', 'seguida') || two(k, 'a', 'seguir') || two(k, 'after', 'that');
    const noun = L.nouns.test(F[k]), kw = noun || F[k].length > 2 ? lgKindW(L, F[k]) : null;
    // "e" before a noun: another action, unless it is one more part of the same one ("wee and poo", "pipi et caca");
    // the same word again ("fralda com xixi e fralda com cocó") is another one
    const stem = f => f.replace(/(oes|aes|es|s|x)$/, ''), and = noun && k > 0 && /^(e|and|y|et)$/.test(F[k - 1]) && !(kw && kinds.some(([z, kk]) => kk === kw) && !cur.some(w => (v => v === F[k] || stem(v) === stem(F[k]) && stem(v).length >= 3)(n(w))));
    // (what is in the nappy, after "e"/"et"/"and", is one more part of it: "couche avec pipi et caca", "nappy with wee and poo";
    // any other word after "e" can still be another one: "breastfed 10 minutes and breastfeed 8 min again")
    const again = noun && kw && !/^(no|na|nos|nas|num|numa|do|da|de|em|ao|a|o|um|uma|in|the|a|an|of|from|into|en|el|la|del|al|un|una|au|du|le|les|dans|un|une)$/.test(F[k - 1] || '') &&
      !(/^(e|and|y|et)$/.test(F[k - 1] || '') && /^(xixis?|cocos?|wees?|pees?|poos?|poops?|pipis?|cacas?|pis|popo|chichis?|caquitas?)$/.test(F[k])) && kinds.some(([z, kk]) => kk === kw && (k - z >= 3 || cur.some(w => /\d/.test(w))));
    if ((start || and || again) && cur.length > 1) { if (and) cur.pop(); out.push(cur.join(' ')); cur = []; kinds = []; }
    cur.push(W[k]); if (kw) kinds.push([k, kw]);
  }
  if (cur.length) out.push(cur.join(' '));
  // a piece that is only "outra vez" goes back to the one before
  for (let k = out.length - 1; k > 0; k--) if (!/\p{L}{3,}/u.test(out[k].replace(/outra vez|de novo|again|otra vez|de nuevo|encore|de nouveau/gi, ''))) { out[k - 1] += ' ' + out[k]; out.splice(k, 1); }
  return out;
}
// A long text ("Parar e perceber"): each sentence (the pauses), and each piece of it, is read on its own too. When that
// finds more records of a kind than the whole text gave (two nappies read as one), the ones missing are added in yellow
// ("may be the same one"), so nothing said is lost: the person deletes the one too many.
const LG_SENT_FIELDS = ['m', 'ml', 'milk', 'w', 'd', 'col', 'cons', 'c', 'name', 'dose', 'kg', 'cm', 'hc', 'food', 's0', 's1'];
function lgSentNet(text, now, ctx, recs) {
  const L = lgL(), lc = lgLc(L), lf = x => lgNorm(x || '');
  const pieces = String(text || '').split(/(?<=[.!?…])\s+/).flatMap(x => lgNetPieces(x, L, lc)).map(x => x.trim()).filter(x => /\p{L}/u.test(x));
  if (pieces.length < 2 || pieces.length > 150) return;
  const pool = recs.filter(r => !r._unk), owner = new Map(), sub = { ...ctx, talk: false };
  const text1 = r => /^(sym|note)$/.test(r.k) ? lf(r.text) : '';
  const fit = (x, y) => lgRecKind(x) === lgRecKind(y) && !!x._upd === !!y._upd && LG_SENT_FIELDS.every(f => x[f] == null || y[f] == null || x[f] === y[f] || f === 'w' || f === 'd') && (!x.lm && !x.rm || !y.lm && !y.rm || !x.lm === !y.lm && !x.rm === !y.rm) && (!text1(x) || !text1(y) || text1(y).includes(text1(x)) || text1(x).includes(text1(y)));
  const bare = x => !/^(sym|note)$/.test(x.k) && !LG_SENT_FIELDS.some(f => f !== 'm' && x[f] != null && x[f] !== 0) && !x.lm && !x.rm && !(x.end > x.ts);
  const all = [];
  const unread = []; // per piece: its words no record of the piece took ("Não percebi" of the piece)
  pieces.forEach((s, pi) => { let rs; try { rs = ledgerParse(s, now, sub); } catch (e) { return; } const ag = LG_AGAIN_W.test(' ' + lf(s) + ' '), pf = LG_AGAIN_PROOF.test(' ' + lf(s) + ' '); unread[pi] = rs.filter(x => x._unk).map(x => lf(x.text)).join(' '); for (const x of rs) if (!x._unk && !x._upd && x._k !== 'woke') all.push({ x, pi, ag, pf }); });
  // the records with most said first
  const info = x => LG_SENT_FIELDS.filter(f => x[f] != null && x[f] !== 0).length + (x.lm || x.rm ? 1 : 0) + (x._t ? 1 : 0);
  const add = [], used = new Set();
  for (const { x, pi, ag, pf } of all.sort((a, b) => info(b.x) - info(a.x) || a.pi - b.pi)) {
    // the best record of the whole text for it: same kind, no value against it, the nearest time first
    const c = pool.filter(y => !owner.has(y) && fit(x, y)).sort((a, b) => Math.abs(a.ts - x.ts) - Math.abs(b.ts - x.ts))[0];
    // the whole text gave it a time its own part does not say, and its part says "depois": the time is the one before's
    if (c && c._t && !x._t && x._then && !c._hq) c._hq = { why: 'then' };
    if (c) { owner.set(c, { pi, ag }); used.add(pi); continue; }
    // a kind the whole text has no record of at all is left to the whole text ("Não percebi: …"), never invented here
    const twin = pool.filter(y => lgRecKind(y) === lgRecKind(x)).sort((a, b) => Math.abs(a.ts - x.ts) - Math.abs(b.ts - x.ts))[0];
    if (!twin) {
      // ... unless its words are all in a "Não percebi" of the whole text ("mamou na esquerda às 6. depois bebê 30 ml"):
      // then it is that part, read; shown in yellow, to confirm
      const ws = lf(pieces[pi]).split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !/^\d/.test(w) && !LG_TW.test(w) && !(unread[pi] || '').split(' ').includes(w) && !/^(depois|then|luego|despues|puis|ensuite|tambem|also|tambien|aussi|outra|vez|again|otra|encore)$/.test(w));
      if (!ws.length || !recs.some(u => u._unk && !u._net && (t => ws.every(w => t.includes(w)))(lf(u.text).split(/[^a-z0-9]+/)))) continue;
      const r = { ...x }; delete r._cs; delete r._ci; r._net = 1; r._hv = { f: 'alt' }; if (!r._t && !r._hq) r._hq = { why: 'nonum' }; r._pi = pi; used.add(pi); add.push(r); continue;
    }
    // "mudei a fralda. tinha xixi e cocó": a record with no value at all is the same one, unless it says it is another
    // ("outra vez", "também": kept, in yellow unless "outra vez" proves it)
    if (bare(x) && !ag) continue;
    const r = { ...x }; delete r._cs; delete r._ci; r._net = 1; r._pi = pi; if (pf) r._ag = 1; used.add(pi);
    // "beber 90 ml às 7. depois bebe 100 ml": "depois" with no time of its own is after the record said before it
    const prev = !r._t && r._then ? [...pool.filter(y => owner.has(y)).map(y => [owner.get(y).pi, y]), ...add.map(y => [y._pi, y])].filter(([q]) => q < pi).sort((a, b) => b[0] - a[0]).map(([, y]) => y)[0] : null;
    const pt = prev && prev._t ? (prev._upd ? prev.end : prev.end > prev.ts ? prev.end : prev.ts) : null;
    if (pt != null && now - pt > 5 * 60e3) { const len = r.end > r.ts ? r.end - r.ts : 0; r.ts = pt; if (r.end != null) r.end = Math.min(pt + len, now); r._hq = { why: 'then' }; }
    else if (!r._t && !r._hq) r._hq = { why: 'nonum' };
    // "Pode ser o mesmo registo" only when nothing tells the two apart
    const tw = owner.has(twin) ? owner.get(twin).pi : twin._pi;
    if (!lgDistinct(r, twin)) { r._hv = { f: 'dup' }; if (!twin._hv) twin._hv = { f: 'dup' }; }
    add.push(r);
  }
  recs.push(...add);
  for (const r of add) delete r._pi;
  // a part of the words that made a record is never "Não percebi" too: a part not understood by the whole text whose
  // words all are in pieces that each made a record (and that the piece itself read) goes away
  const tok = [], cov = [];
  pieces.forEach((p, pi) => { const un = new Set((unread[pi] || '').split(' ').filter(Boolean)); for (const w of lf(p).split(/[^a-z0-9]+/).filter(Boolean)) { tok.push(w); cov.push(used.has(pi) && !un.has(w)); } });
  for (let k = recs.length - 1; k >= 0; k--) {
    const u = recs[k]; if (!u._unk || u._net) continue;
    let at = 0, ok = true;
    for (const w of lf(u.text).split(/[^a-z0-9]+/).filter(Boolean)) { let q = at; while (q < tok.length && tok[q] !== w) q++; if (q >= tok.length) { if (/^(e|y|et|and|de|a|o)$/.test(w)) continue; ok = false; break; } if (!cov[q]) { ok = false; break; } at = q + 1; }
    if (ok) recs.splice(k, 1);
  }
}
// A medicine said with its brand: shown as the brand writes it ("ben-u-ron", "benuron" → "Ben-u-ron"), and any name with
// a capital first letter ("paracetamol" → "Paracetamol"). A medicine of the baby's own list keeps its name as written.
const LG_MED_SPELL = ['Ben-u-ron', 'Brufen', 'Tylenol', 'Calpol', 'Nurofen', 'Motrin', 'Apiretal', 'Dalsy', 'Termalgin', 'Doliprane', 'Efferalgan', 'Dafalgan', 'Advil', 'Aerius', 'Atarax', 'Zyrtec', 'Clarityne', 'Bisolvon', 'Fluimucil', 'Vigantol', 'Dipirona'].map(b => [new RegExp('(^|[^\\p{L}])' + b.toLowerCase().split('-').join('[- ]?') + '(?![\\p{L}])', 'giu'), b]);
function lgMedSpell(name) {
  let s = String(name || '');
  for (const [re, b] of LG_MED_SPELL) s = s.replace(re, (m, p) => p + b);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
// Two records of the same kind that something tells apart: a value said differently (90 vs 100 ml), two different times
// said, or the second said as another one ("depois", "outra vez", "a seguir"). Only when nothing does may they be one.
const LG_DIST_FIELDS = ['m', 'ml', 'milk', 'col', 'cons', 'c', 'name', 'dose', 'kg', 'cm', 'hc', 'food', 's0', 's1'];
function lgDistinct(a, b) {
  if (!a || !b) return true;
  // only with proof that they are two: "outra vez", "segunda vez"; or other values and other times, both said
  // ("90 ml às 7, depois 100 ml" can still be the same bottle said twice: "depois" alone does not tell them apart)
  if (a._ag || b._ag) return true;
  // words ("riz" and "riz tranquille", "Ben-u-ron" and "ben-u-ron xarope"): one inside the other is the same
  const same = (f, x, y) => /^(food|name|dose)$/.test(f) ? (u => (v => u.includes(v) || v.includes(u))(lgNorm(String(y))))(lgNorm(String(x))) : String(x).toLowerCase() === String(y).toLowerCase();
  const m = r => lgMinOf(r), vals = LG_DIST_FIELDS.some(f => a[f] != null && b[f] != null && a[f] !== '' && b[f] !== '' && !same(f, a[f], b[f])) || m(a) > 0 && m(b) > 0 && Math.abs(m(a) - m(b)) >= 2;
  return vals && !!(a._t && b._t) && Math.abs((a._upd ? a.end : a.ts) - (b._upd ? b.end : b.ts)) > 5 * 60e3;
}
// The last word on "Pode ser o mesmo registo": kept only on a record that some other record of its kind may be
function lgDupClear(recs) {
  for (const r of recs) if (r._hv && r._hv.f === 'dup' && !recs.some(y => y !== r && !y._unk && lgRecKind(y) === lgRecKind(r) && !lgDistinct(r, y))) delete r._hv;
}
// A time between two actions ("febre 36,8 às 8 e meia, comeu puré"): after a value it is the action before's. Shown in
// yellow and asked ("A hora 08:30 é de qual registo?") until the family has answered twice the same way (aprender.js);
// then that way is used with no yellow. Test version only.
/* "bebeu oitenta às quatro e fez xixi": after the hour comes «e» and another verb, so the hour is of the first, and the second came with it. A medicine or a fever is still asked */
const LG_ANDV = /(?<![a-z])(?:as|a|ao|pelas) (?:\d{1,2}(?:[:h]\d\d)?(?: horas?)?|[a-z]+(?:[- ]dia|[- ]noite)?)(?: e (?:meia|[a-z]+enta(?: e cinco)?|vinte(?: e cinco)?|dez|quinze|cinco|trinta|um quarto|quarto))?(?: da (?:manha|tarde|noite|madrugada))?(?: (?:ontem|hoje))?,? e (?:depois |ja |ele |ela |logo |tambem )*(?:fez|mamou|bebeu|comeu|dormiu|tomou|mudei|troquei|adormeceu|acordou|dei|deu|tinha|estava)(?![a-z])/;
function lgBetween(recs, now, whom, said) {
  for (let k = whom.length - 1; k >= 0; k--) if ((whom[k].b || []).some((x, y) => x && x.k === 'temp' && x._now && x._t && !((whom[k].a || [])[y] || x)._t)) whom.splice(k, 1); // ("at two ... and now she's 38": the fever is of now, as said)
  if (!(typeof NB_ON === 'function' && NB_ON())) return;
  const side = typeof lrnTimeSide === 'function' ? lrnTimeSide() : null;
  recs.forEach((r, i) => {
    if (!r._tail || !r._t || r._hq || r._unk) return;
    const j = r._ci != null ? recs.findIndex(x => x._ci === r._ci + 1 && !x._unk) : i + 1 < recs.length && !recs[i + 1]._unk ? i + 1 : -1, B = recs[j];
    // the next action in another sentence ("biberão de 120 às 9:30. pronto. e agora mudei a fralda"): the time is the one's before, for sure
    if (j < 0 || B._t || B._hq || B._then || B.k === 'note' && /^(?:amanha|tomorrow|manana|demain)(?![a-z])/.test(lgNorm(B.text || '')) || B._pd || B._now || whom.some(w => w.i === i || w.j === j)) return;
    if (B.k === 'temp' && said && lgL() === LG.pt && /(?<![a-z])(?:e|mas) (?:a febre |a temperatura |ele |ela |ainda |ja |agora |continua )*(?:esta|ta|tem|continua|anda)(?![a-z])/.test(lgFlatS(said))) return; /* ("e ainda está com 38": now) */
    if (side !== 'next' && said && lgL() === LG.pt && !/^(?:med|temp)$/.test(B.k) && LG_ANDV.test(lgFlatS(said))) { if (B.end > B.ts) { const len = B.end - B.ts; B.ts = r.ts; B.end = Math.min(now, r.ts + len); } else B.ts = r.ts; B._lead = 1; return; }
    const a2 = { ...r, ts: B.ts, _t: false }, b2 = { ...B, ts: r.ts, _t: true }; if (r.end != null) a2.end = B.ts + (r.end - r.ts); if (B.end != null) b2.end = r.ts + (B.end - B.ts);
    if (side === 'next') { recs[i] = { ...a2 }; delete recs[i]._tail; recs[j] = b2; return; }
    if (side === 'prev') return;
    r._hq = { why: 'which' };
    whom.push({ i, j, ids: [i, j], f: 'whom', between: 1, a: [r, B], b: [a2, b2] });
  });
}
const LG_JUSTNOW = /\b(agora\w*|acab(?:ou|ei|ado)|acord\w+|ha (?:pouco|bocado)|mesmo ja|now|just|woke\w*|awake|up|ahora|acaba|despert\w+|recien|maintenant|vient|reveil\w*)\b/;
// 108: "está com tosse e nariz entupido" is kept like the buttons write it, so that it can be said to be over (saude.js); anything more stays in the words said
function lgSy(o) { if (o.k !== 'sym' || o.sy || !o.text || typeof vaSyOnly !== 'function' || typeof SA_SY !== 'object') return; const c = vaSyOnly(o.text, vaLc()); if (c.length) { o.sy = c; o.text = c.map(x => tr(SA_SY[x])).join(', '); } }
/* "note qu'il a attrapé son hochet": who asks for a note gets a note */
const LG_NOTED = { en: /^\s*(?:please |can you |just )?(?:(?:make|take|add|write|put|jot)(?: down)? a (?:quick )?note|note(?: down)?|write down|jot down|write|put down)(?: (?:that|of|here|to say))*[\s,:]+/i, es: /^\s*(?:por favor )?(?:(?:pon|ponme|haz|a[ñn]ade|escribe|apunta|guarda)(?:me)? una nota|nota|an[óo]ta(?:me|lo)?|ap[úu]nta(?:me|lo)?|escribe)(?: (?:de|que|ah[íi]|aqu[íi]))*[\s,:]+/i, fr: /^\s*(?:tu peux |peux-tu )?(?:(?:mets|ajoute|[ée]cris|fais)(?: une)? note|note[rz]?|marque[rz]?|[ée]cris)(?:[- ](?:que|bien|l[àa]|moi|ici))*(?:\s+qu['’ ]|[\s,:]+)/i };
function lgPlan(text, now, ctx) {
  if (typeof VF_NOW !== 'undefined') VF_NOW = now && Math.abs(now - Date.now()) > 6e4 ? now : 0;
  const said = String(text || ''), denied = typeof vfDenied === 'function' && !(ctx && ctx.talk) ? vfDenied(typeof vfSay === 'function' ? vfSay(said, vfLang(typeof LANG === 'string' ? LANG : 'pt')) : said, typeof LANG === 'string' ? LANG : 'pt') : { text: said, out: [] }, plain = typeof vfLingo === 'function' ? vfLingo(denied.text, typeof LANG === 'string' ? LANG : 'pt') : denied.text; now = now || Date.now(); text = lgSpans(lgAgoJoin(plain));
  const recs = ledgerParse(text, now, ctx), on = typeof ASK_ON !== 'function' || ASK_ON(), whom = [];
  for (const alt of recs.alts || []) {
    const r2 = ledgerParse(text, now, { ...(ctx || {}), _clauses: alt });
    if (r2.length !== recs.length || r2.some((r, i) => lgKind(r) !== lgKind(recs[i]))) continue;
    const D = recs.map((r, i) => i).filter(i => Math.abs(recs[i].ts - r2[i].ts) > MIN || Math.abs((recs[i].end || 0) - (r2[i].end || 0)) > MIN);
    if (D.length && D.length <= 3 && !whom.some(w => w.i === D[0])) whom.push({ i: D[0], j: D[D.length - 1], ids: D, f: 'whom', a: D.map(i => recs[i]), b: D.map(i => r2[i]) });
  }
  delete recs.alts;
  // only names of symptoms, and some of them not known here: one symptom, and not a question about each word (108)
  if (recs.some(r => r._unk) && recs.every(r => r._unk || r.k === 'sym' || r.k === 'note') && typeof vaSyOnly === 'function' && vaSyOnly(said, vaLc()).length) recs.splice(0, recs.length, { k: 'sym', ts: now, text: said.trim(), _t: false, _cs: [0] });
  let pi = 0; if (typeof piTake === 'function' && !(ctx && ctx._noPi) && piTake(plain, now, ctx, recs)) { whom.length = 0; pi = 1; } // (the same sentence read by its clues: pistas.js)
  if (typeof piMedFix === 'function' && piMedFix(plain, recs, now, ctx)) whom.length = 0; // one medicine is one record, with a name that is a name (111)
  { const lc0 = lgLc(lgL()), cue = LG_NOTED[lc0]; if (cue && recs.length && recs.every(r => r._unk) && cue.test(said) && !/\d/.test(recs.map(r => r.text || '').join(' '))) { const x = said.replace(cue, '').trim(); if (x.split(/\s+/).length > 2) recs.splice(0, recs.length, { k: 'note', ts: recs[0].ts, text: x.charAt(0).toUpperCase() + x.slice(1), _k: 'note' }); } } // "note qu'il a attrapé son hochet": the person asked for a note, and there is no amount in it
  if (typeof piQuiet === 'function' && !(ctx && ctx.talk)) piQuiet(recs, plain);
  if (!recs.length && !denied.out.length && lgLc(lgL()) !== 'pt' && plain !== said && said.length < 80 && (piHas(piRx(piLc()).left, ' ' + lgNorm(said) + ' ') || piHas(piRx(piLc()).right, ' ' + lgNorm(said) + ' '))) recs.push({ k: 'note', ts: now, text: said.trim(), _unk: 1, _t: false, _cs: [0] }); // "no ha querido la izquierda, solo la derecha": a side was said, and nothing else
  if (denied.out.length && (!recs.some(r => !r._unk) || denied.out.some(x => /\d/.test(vfQuick(x, lgLc(lgL())))))) { const all = !recs.some(r => !r._unk); if (all) recs.length = 0; const N = all ? ledgerParse(said, now, ctx) : []; if (N.length && N.every(r => r.k === 'note' && !r._unk && r._k !== 'bath')) recs.push(...N); /* ("ya no tiene fiebre" is worth a note) */ else if (all && piMarks(' ' + lgNorm(said).replace(/[|.,;:!?'’-]/g, ' ').replace(/\s+/g, ' ') + ' ', piRx(piLc())).length && !/\d/.test(denied.text)) recs.push({ k: 'note', ts: now, text: said.trim().replace(/^./, x => x.toUpperCase()).slice(0, 300), _t: false, _cs: [0] }); /* "no poo yet today", "he usually wakes at three to nurse": a note, as in Portuguese */ else recs.push({ k: 'note', ts: now, text: all ? said.trim() : denied.out.join('. '), _unk: 1, _t: false, _cs: [0] }); } // what did not happen is no record, and what was said is shown
  if (typeof piTrim === 'function' && !(ctx && ctx.talk)) piTrim(typeof vfSay === 'function' ? vfSay(said, vfLang(typeof LANG === 'string' ? LANG : 'pt')) : said, recs, now, whom);
  if (typeof piBags === 'function') piBags(plain, recs);
  lgBetween(recs, now, whom, said);
  if (ctx && ctx.talk && !ctx._alt) lgDoubt(text, now, ctx, recs);
  if (ctx && ctx.talk) lgSentNet(text, now, ctx, recs);
  lgDupClear(recs);
  // "dormiu 3 horas": how long, and no word of when. It is not known that it ended now: it is asked ("Agora" is the first answer)
  if (!LG_JUSTNOW.test(lgNorm(text))) for (const r of recs) if (r.k === 'sleep' && !r._t && !r._hq && !r._upd && !r._woke && !r._unk && r.end > r.ts && Math.abs(now - r.end) < 60e3) r._hq = { why: 'end' };
  const asks = on ? lgAsksQ(recs).filter(a => a.f === 'when').concat(whom, lgAsksQ(recs).filter(a => a.f !== 'when')).slice(0, Math.max(LGW_MAX, recs.filter(r => r._hq).length)) : [];
  for (const a of asks) if (a.f === 'when') a.opts = lgWhenOpts(recs[a.i], now);
  // the time asked as "de qual registo" is not asked again as "A que horas"
  for (let k = asks.length - 1; k >= 0; k--) if (asks[k].f === 'when' && recs[asks[k].i]._hq && recs[asks[k].i]._hq.why === 'which' && asks.some(w => w.f === 'whom' && (w.ids || [w.i, w.j]).includes(asks[k].i))) asks.splice(k, 1);
  return { text: said, recs, asks, ...(pi ? { pi } : {}) };
}

// A whole recording, read a second time as if the pauses were not there. A time or a value said at a pause can be the
// action's before it or the one's after it: where the two readings do not agree, the record is shown in yellow
// ("A hora pode ser de outro registo", "Este valor é de qual registo?"); a record only the second reading finds is
// added in yellow, to confirm. Nothing is decided in the person's place.
function lgDoubt(text, now, ctx, recs) {
  const raw = String(text || '').trim(), L = lgL(), LNG = typeof LANG === 'string' ? LANG : 'pt';
  const fixed = lgAgoJoin(typeof vozFix === 'function' ? vozFix(lgAgoJoin(lgForgot(raw)), LNG) : raw);
  // the readings: without the pauses; with a pause before each time (it goes with the next action); with a pause after
  // each time (it goes with the action before)
  const W = fixed.split(/\s+/).filter(Boolean), T = W.map(w => ({ w, f: lgNorm(w).replace(/^[^a-z0-9]+|[^a-z0-9-]+$/g, '') }));
  const tEnd = k => { k++; while (k < T.length && LG_TW.test(T[k].f || '') && !lgKindW(L, T[k].f || '') && !/[.,;!?]$/.test(T[k - 1].w)) k++;
    // "at 8 o'clock in the morning", "à 2h45 de l'après-midi": the part of the day is still the same time
    const DP = /^(l['’ ]?)?(morning|afternoon|evening|night|manha|tarde|noite|madrugada|manana|noche|matin|soir|nuit|apres-midi)$/, JN = /^(o['’ ]?clock|inthe|in|the|at|a|da|de|la|pela|por|du|le|l)$/;
    let e = k; while (e < T.length && e < k + 4 && !/[.,;!?]$/.test(T[e - 1].w) && JN.test(T[e].f)) e++;
    if (e < T.length && !/[.,;!?]$/.test(T[e - 1].w) && DP.test(T[e].f)) { k = e + 1; while (k < T.length && T[k].f === T[e].f) k++; } else if (k < T.length && !/[.,;!?]$/.test(T[k - 1].w) && /^o['’ ]?clock$/.test(T[k].f)) k++;
    return k; };
  const starts = []; for (let k = 1; k < T.length; k++) if (lgTimeAt(L, T, k) && !(T[k].f === 'a' && T[k - 1].f === 'y') && !/[.,;!?]$/.test(T[k - 1].w) && !(starts.length && k < tEnd(starts[starts.length - 1]))) starts.push(k);
  // only a time between two actions, with no pause and no other time between them, can be either one's
  const act = k => !!(lgKindW(L, T[k].f || '') || T[k].f && k + 1 < T.length && lgKindW(L, T[k].f + ' ' + T[k + 1].f));
  const between = k => { let a = false; for (let q = k - 1; q >= 0; q--) { if (act(q)) { a = true; break; } if (/[.,;!?]$/.test(T[q].w) || q < k - 1 && lgTimeAt(L, T, q)) return false; } if (!a) return false;
    // the next action with a time of its own ("às 10 e fez cocó às 11"): this time is the one's before, not in doubt
    const e = tEnd(k); if (/[.,;!?]$/.test(T[e - 1].w)) return false; for (let q = e; q < T.length; q++) { if (act(q)) { for (let z = q + 1; z < T.length && !/[.,;!?]$/.test(T[z - 1].w); z++) { if (lgTimeAt(L, T, z)) return false; if (z > q + 1 && act(z) && !act(z - 1)) break; } return true; } if (lgTimeAt(L, T, q) || /[.,;!?]$/.test(T[q].w)) return false; } return false; };
  for (let n = starts.length - 1; n >= 0; n--) if (!between(starts[n])) starts.splice(n, 1);
  const cut = (at, before) => W.map((w, k) => before ? (at.has(k + 1) && !/[.,;!?]$/.test(w) ? w + '.' : w) : (at.has(k) && !/[.,;!?]$/.test(w) ? w + '.' : w)).join(' ');
  // a pause that may cut a sentence in two: the part after it has two times, or no action, or it starts or the part before
  // ends in the middle of a number or a time ("duzentos. e quarenta ml", "biberão de 80 ml. a las seis tomó 100 ml a las 10")
  const segs = raw.split(/(?<=[.!?…])\s+/), segT = segs.map(x => x.split(/\s+/).filter(Boolean).map(w => ({ w, f: lgNorm(w).replace(/^[^a-z0-9]+|[^a-z0-9-]+$/g, '') })));
  const nT = c => c.filter((x, k) => lgTimeAt(L, c, k) && !(k && lgTimeAt(L, c, k - 1))).length, hasA = c => c.some((x, k) => lgKindW(L, x.f || '') || k + 1 < c.length && lgKindW(L, x.f + ' ' + c[k + 1].f));
  const glue = k => { const a = segT[k], b = segT[k + 1]; if (!a.length || !b.length) return false; const la = a[a.length - 1].f, fb = b[0].f;
    return nT(b) >= 2 || !hasA(b) || /^\d/.test(fb) || /^(e|and|y|et|ml|mililitros|millilitres|min\w*|horas?|hours?|heures?)$/.test(fb) || PREP0.test(la) || /^(de|of|du|del|e|and|y|et)$/.test(la); };
  const alts = [[segs.map((x, k) => k < segs.length - 1 && glue(k) ? x.replace(/[.!?…]+$/, '') : x).join(' '), 1]];
  // (a pause before each time, giving it to the next action, is not a reading: the guião's real phrases say the time
  // said after an action is that action's, "bebeu 120 ml às 9:30 mudei a fralda")
  if (starts.length) alts.push([cut(new Set(starts.map(k => tEnd(k) - 1).filter(k => k < W.length - 1)), false), 0]);
  const at = r => r._upd ? r.end : r.ts;
  const score = (a, b) => { const va = lgVals(a), vb = lgVals(b); let s = Math.abs(at(a) - at(b)) <= MIN ? 2 : 0; for (const f in va) if (vb[f] != null && lgSame(f, va[f], vb[f])) s++; return s; };
  const A = recs.filter(r => !r._unk);
  for (const [t2, add] of alts) {
    if (t2 === raw || typeof window !== 'undefined' && window.LG_DOUBT && !window.LG_DOUBT.includes(alts.findIndex(x => x[0] === t2))) continue; // LG_DOUBT: the readings to use, in the tests
    let r2; try { r2 = ledgerParse(t2, now, { ...ctx, _alt: 1 }); } catch (e) { continue; }
    const B = r2.filter(r => !r._unk), used = new Set();
    for (const a of A) {
      let best = -1, bs = -1; B.forEach((b, j) => { if (used.has(j) || lgKind(b) !== lgKind(a)) return; const sc = score(a, b); if (sc > bs) { bs = sc; best = j; } });
      if (best < 0) continue;
      used.add(best); const b = B[best], va = lgVals(a), vb = lgVals(b);
      if (Math.abs(at(a) - at(b)) > MIN && !a._hq) a._hq = { why: 'which' };
      if (!a._hv && Object.keys(va).some(f => f !== 'name' && f !== 'food' && vb[f] != null && !lgSame(f, va[f], vb[f]))) a._hv = { f: 'which' };
    }
    if (add) B.forEach((b, j) => { if (!used.has(j)) { const c = { ...b, _hv: { f: 'alt' } }; if (!c._hq) c._hq = { why: 'which' }; recs.push(c); } });
  }
}

// ---------- the bar, the follow-up questions and the confirmation sheet ----------
// Everything goes the same way: the records understood (the rules above, and Gemini Nano when the phone has it),
// then at most 3 short questions over the whole draft (what is missing, or where the two readings disagree), then
// the confirmation sheet with every record and the words as heard. Nothing is saved before "Guardar".
let lgDraft = [], lgCtx = null, lgW = null;
const LGW_MAX = 3;
const lgIsQuestion = s => /\?\s*$/.test(s) || /^(quando|quanto|quantas|quantos|qual|como|porque|o que|que |posso|devo|when|how|what|which|why|can |should|cuando|cuanto|cual|que |puedo|comment|combien|quel|quand|pourquoi|est-ce)/i.test(s.trim());
function lgDayLabel(ts) { const d = day0(ts), t = day0(Date.now()); return (d === t ? 'Hoje' : d === addDays(t, -1) ? 'Ontem' : dmy(ts)); }
// What was said and how it was read, kept for "Percebi mal" (on this phone only).
function lgBegin(text, voice) { lgCtx = { text: String(text || '').slice(0, voice ? 6000 : 600), voice: !!voice, engine: voice ? (LS.get('micEngine', {}).engine || 'voz') : 'texto', t: Date.now(), nlu: null, nano: null, edited: false, nb: voice && typeof nbDoubts === 'function' && NB_ON() ? nbDoubts() : null, sess: voice && typeof nbReadings === 'function' && NB_ON() ? nbReadings() : null }; }
// the words the model of phrases repaired (what was heard is the other choice) or would repair (offered): underlined
function lgRepaired(heard, fx) { if (!lgCtx || !fx || !fx.fixes.length && !(fx.offers || []).length) return; if (fx.fixes.length) lgCtx.heard = heard; lgCtx.nb = (lgCtx.nb || []).concat(fx.fixes.map(f => ({ words: f.to, opts: [f.from], fix: 1, learned: f.learned })), (fx.offers || []).map(f => ({ words: f.from, opts: [f.to], offer: 1, learned: f.learned }))); const T = lgCtx.text.toLowerCase(); lgCtx.nb.sort((a, b) => T.indexOf(a.words.toLowerCase()) - T.indexOf(b.words.toLowerCase())); }
const lgSnap = rs => rs.map(r => { const o = {}; for (const k in r) if (k[0] !== '_' || k === '_upd' || k === '_unk') o[k] = r[k]; return o; });
const lgHands = () => !!(lgCtx && lgCtx.voice && LS.get('handsFree', false));

// ---------- the parts of a record that can be asked, compared and set ----------
const lgKind = r => r._upd ? 'woke' : r.k === 'feed' ? r.m || 'feed' : r.k === 'growth' ? (r.kg != null ? 'weight' : r.cm == null && r.hc != null ? 'head' : 'height') : r.k;
const lgMinOf = r => r.k === 'pump' ? r.dur || null : (r.lm || 0) + (r.rm || 0) > 0 ? Math.round((r.lm || 0) + (r.rm || 0)) : r.end > r.ts ? Math.round((r.end - r.ts) / MIN) : null;
const lgSideOf = r => r.k === 'pump' ? r.side || null : r.lm > 0 && r.rm > 0 ? 'B' : r.lm > 0 ? 'L' : r.rm > 0 ? 'R' : r.s0 && r.s1 && r.s0 !== r.s1 ? 'B' : r.s1 || null;
function lgVals(r) {
  const v = {};
  if (r.k === 'feed' && r.m === 'breast' || ['tummy', 'pump'].includes(r.k) || r.k === 'sleep' && r.end && !r._upd) { const m = lgMinOf(r); if (m > 0) v.min = m; }
  if (r.k === 'feed' && r.m === 'breast' || r.k === 'pump') { const s = lgSideOf(r); if (s) v.side = s; }
  for (const k of ['ml', 'milk', 'col', 'cons', 'c', 'dose', 'food', 'kg', 'cm', 'hc']) if (r[k] != null && r[k] !== '') v[k] = r[k];
  if (r.k === 'nappy') { if (r.w) v.w = 1; if (r.d) v.d = 1; }
  if (r.k === 'med' && r.name) v.name = r.name;
  return v;
}
// In a long talk, two mentions of the same kind in different sentences are never joined in silence: both stay, in
// yellow ("pode ser o mesmo"), and the person decides. Nothing said is lost.
const lgKeep2 = (ctx, b, a) => !!(ctx && ctx.talk && b._pd && (b._dup = 2) && (a._hv = a._hv || { f: 'dup' }));
function lgSame(f, a, b) {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= ({ min: 1, ml: 2, c: 0.05, kg: 0.05, cm: 0.5 }[f] || 0);
  const x = lgNorm(a), y = lgNorm(b); return x === y || !!x && !!y && (x.startsWith(y.split(' ')[0]) || y.startsWith(x.split(' ')[0]));
}
// Minutes: said with a time, that time is the start; said alone, it ended now (or when it was said to end).
function lgSetMin(r, m) {
  m = Math.round(+m); if (!(m > 0)) return;
  if (r.k === 'pump') { r.dur = m; return; }
  const now = Date.now();
  if (r._t) r.end = Math.min(r.ts + m * MIN, Math.max(now, r.ts)); else { const end = r.end > r.ts ? r.end : r.ts; r.end = end; r.ts = end - m * MIN; }
  if (r.k === 'feed') { const s = lgSideOf(r); delete r.lm; delete r.rm; if (s) lgSetSide(r, s); }
}
function lgSetSide(r, s) {
  if (r.k === 'pump') { r.side = s; return; }
  r.s0 = s === 'R' ? 'R' : 'L'; r.s1 = s === 'L' ? 'L' : 'R';
  const m = r.end > r.ts ? (r.end - r.ts) / MIN : 0;
  if (m > 0) { r.lm = s === 'L' ? Math.round(m) : s === 'B' ? Math.round(m / 2) : 0; r.rm = s === 'R' ? Math.round(m) : s === 'B' ? Math.round(m) - Math.round(m / 2) : 0; }
}
function lgSetVal(r, f, v) {
  if (f === 'min') return lgSetMin(r, v);
  if (f === 'side') return lgSetSide(r, v);
  if (f === 'w' || f === 'd') { r[f] = v ? 1 : 0; return; }
  if (f === 'name') { r.name = String(v).slice(0, 60); return; }
  if (f === 'ts') { const len = r.end != null ? r.end - r.ts : null; r.ts = v; if (len != null) r.end = v + len; r._t = 1; return; }
  r[f] = v;
}

// ---------- the rules and Gemini Nano together: nothing the rules found is lost; where they disagree, ask ----------
// Only what was said: a value from the model counts when its number or its words are in the phrase
function lgSaidVal(text, f, v) {
  const L = lgL(), n = ' ' + lgNorm(typeof vozFix === 'function' ? vozFix(text, LANG) : text).replace(/(\d)p(\d)/g, '$1.$2') + ' ';
  const num = x => { const a = String(Math.round(+x * 10) / 10), b = a.replace('.', ','); return n.includes(' ' + a + ' ') || n.includes(' ' + a) || n.includes(b) || n.includes(String(Math.round(+x))); };
  switch (f) {
    case 'min': case 'ml': case 'c': case 'kg': case 'cm': return num(v);
    case 'side': return v === 'B' ? L.both.test(n) || L.left.test(n) && L.right.test(n) : v === 'L' ? L.left.test(n) : L.right.test(n);
    case 'milk': return v === 'breast' ? L.bm.test(n) : L.fo.test(n);
    case 'col': return !!(L.col[v] && L.col[v].test(n));
    case 'cons': return !!(L.cons[v] && L.cons[v].test(n));
    case 'w': return L.wet.test(n) || L.nappy.test(n) && !L.dirty.test(n);
    case 'd': return L.dirty.test(n) || Object.values(L.col).concat(Object.values(L.cons)).some(re => re.test(n)); // "coisa amarela e mole"
    case 'food': case 'name': case 'dose': return String(v).split(/\s+/).some(w => w.length > 2 && n.includes(lgNorm(w)));
  }
  return true;
}
function lgMerge(plan, nano) {
  // nothing the model adds that was not said ("Peito · 10 min" with no minutes said)
  nano = nano.map(x => { const y = { ...x }, b = lgVals(y); for (const f in b) if (!lgSaidVal(plan.text, f, b[f])) { if (f === 'min') { delete y.lm; delete y.rm; delete y.dur; if (y.k !== 'feed' || y.m !== 'breast') delete y.end; else y.end = y.ts; } else if (f === 'side') { delete y.s0; delete y.s1; delete y.side; } else if (f === 'w' || f === 'd') { y[f] = 0; } else if (f === 'name') { } else delete y[f]; } return y; });
  const recs = plan.recs.map(r => ({ ...r })), used = new Set(), conf = []; recs.words = plan.recs.words;
  recs.forEach((r, i) => {
    if (r._upd) { const j = nano.findIndex((x, n) => !used.has(n) && x._upd); if (j >= 0) used.add(j); return; }
    const k = lgKind(r);
    let j = nano.findIndex((x, n) => !used.has(n) && lgKind(x) === k);
    // a note the rules could not place, and something the model did place: which was it?
    if (j < 0 && (r.k === 'note' || r.k === 'sym')) { j = nano.findIndex((x, n) => !used.has(n) && !['note', 'sym'].includes(x.k) && !recs.some(y => lgKind(y) === lgKind(x))); if (j >= 0) { used.add(j); conf.push({ i, f: 'kind', alt: { ...nano[j] } }); } return; }
    if (j < 0) return;
    used.add(j); const x = nano[j], a = lgVals(r), b = lgVals(x);
    for (const f in b) {
      if (a[f] == null) lgSetVal(r, f, b[f]); // the model heard something the rules missed
      else if (!lgSame(f, a[f], b[f])) { conf.push({ i, f: 'pick', field: f, a: a[f], b: b[f] }); r._hv = { f: 'pick' }; } // the two readings disagree: shown in yellow
    }
    if (x._t && !r._t) lgSetVal(r, 'ts', x.ts);
    else if (x._t && r._t && Math.abs(x.ts - r.ts) > 2 * MIN && !(r.end > r.ts)) { conf.push({ i, f: 'pick', field: 'ts', a: r.ts, b: x.ts }); r._hv = { f: 'pick' }; }
  });
  nano.forEach((x, n) => { if (!used.has(n) && !['note', 'sym'].includes(x.k) && !x._upd) recs.push({ ...x, _nano: 1, _hv: { f: 'nano' } }); }); // only the model found it: kept, in yellow
  const on = typeof ASK_ON !== 'function' || ASK_ON();
  const whom = (plan.asks || []).filter(a => a.f === 'whom');
  return { text: plan.text, recs, asks: on ? whom.concat(conf, lgAsksQ(recs)) : whom.concat(conf) };
}

// ---------- the text bar ----------
// Something that happened, said as such: "dormiu 40 minutos" or "tem 39,7 graus" is logged, not read as a fever alarm
// or a chat. A real alarm sign ("não respira", "caiu da cama") always goes to the assistant first.
// The plan of the line just typed or said, worked out once: the routing and the confirmation use the same one
// (a fresh copy for the confirmation, which changes it).
const lgPlanOnce = (() => { let k = null, v = null, t = 0; return text => { if (k !== text || Math.abs(Date.now() - t) > 2000 /* also when the clock of the phone went back */) { v = lgPlan(text); k = text; t = Date.now(); } return v; }; })();
const lgPlanCopy = text => { const p = lgPlanOnce(text); return typeof structuredClone === 'function' ? structuredClone(p) : JSON.parse(JSON.stringify(p)); };
function lgIsLog(text, P) {
  const n = nluFlat(text).replace(/\b(?:fall(?:en)?|fell) (?=asleep\b)/g, ''); // "had fallen asleep" is no fall
  if (P.intent === 'alarm' && n !== nluFlat(text) && !NLU_CUES.alarm.some(([re]) => re.test(n)) && !NLU_CUES.fever[0][0].test(n)) return lgPlanOnce(text).recs.length > 0;
  if (P.intent === 'alarm' && LG_CALMED(text) && !NLU_CUES.alarm.some(([re]) => re.test(n.replace(LG_NOFEVER, ' ').replace(/\b(febre|febril|fever|fiebre|fievre)\b/g, ' ')))) return lgPlanOnce(text).recs.length > 0;
  if (P.intent === 'alarm' && NLU_CUES.alarm.some(([re]) => re.test(n))) return false;
  const recs = lgPlanOnce(text).recs;
  // "tem febre" with no temperature: the assistant's advice; "tem 39,7 graus" or "há 40 minutos": a log
  if (P.intent === 'alarm') return NLU_CUES.fever[0][0].test(n) ? recs.some(r => r.k === 'temp' && r.c > 0) : recs.length > 0;
  // "já se virou sozinha", "caiu-lhe o umbigo": something that happened, said of the baby in the past, never small talk (pt)
  if (typeof LANG === 'string' && LANG.slice(0, 2) === 'pt' && !lgIsQuestion(text) && recs.some(r => r.k === 'note' && !r._unk && LG.pt.noteCue.test(lgNorm(r.text || '')) && /\b(?!(?:estou|sou|vou|dou|ou|eu|meu|seu|teu)\b)[a-z]+(?:ou|eu|iu)(?:-se|-lhe)?\b/.test(lgNorm(r.text || '')))) return true;
  // "estava muito agitado", "was very grumpy": a state said in the past is a note of what happened, not a question
  return recs.some(r => r.k !== 'note') || recs.some(r => r.k === 'note') && !lgIsQuestion(text) && /\b(estava|esteve|ficou|andou|was|got|estaba|estuvo|se puso|etait|a ete)\b/.test(typeof vozFix === 'function' ? nluFlat(vozFix(text, typeof LANG === 'string' ? LANG : 'pt')) : n);
}
// "Did a wee", "Is 66 cm long", "Has a rash": an English report said without a subject, as voice gives it (no "?").
// "Did she poo today?" keeps its subject and stays a question.
const lgEnReport = text => !/\?/.test(text) && /^\s*(did|is|has|had|was)\s+(?!(he|she|it|they|the|baby|my|you|i|we|her|his|this|that|there|anything|any)\b)/i.test(text) && !/\b(how|when|what|which|why|where|who)\b/i.test(text);
// Where a line from the bar goes: 'ask' (the assistant), 'askold' (the old questions screen) or 'log'.
// pt: "quando acordou às oito mamou logo" tells two things that happened, it asks nothing; and what is said of the
// others at home ("o irmão está com febre mas ele mamou às sete") does not make an alarm of a record
const LG_PAST2 = /\b(?:mamou|bebeu|comeu|dormiu|acordou|adormeceu|fez|tinha|estava|vomitou|tomou|dei|demos|mudei|mudamos|bolcou|pesou|chorou|quis|papou|arrotou|deu)\b/g;
function lgPtTells(text) {
  if (LANG !== 'pt' && LANG !== 'pt-BR' || /\?/.test(text)) return null;
  const n = nluFlat(text), good = () => lgPlanOnce(text).recs.some(r => !r._unk);
  if (NLU_REQ.test(n)) return null; // "quero saber quanto bebeu ontem" asks, it does not tell (T-12)
  if (/^quando (?!foi\b|e que\b|devo\b|posso\b)/.test(n) && (n.match(LG_PAST2) || []).length > 1 && good()) return n.replace(/^quando /, '');
  if (typeof ptFala !== 'function') return null; const f = ptFala(text), k = f.split(/\s+/).filter(w => !/^\W*z_/.test(w)).join(' ').replace(/^(?:porque|que|pois|e) (?=\p{L}+(?:ou|eu|iu|ez)\b)/u, '');
  return k !== f.trim().replace(/^(?:e|pois) /, '') && k.length > 3 && !/^d[oae]s? (?!\p{L}+ (?:às?|as)? ?\d)/u.test(k) && good() ? k : null; /* ("do biberão" alone tells nothing) */
}
function lgRoute(text) {
  // a sign of alarm is answered at once, before anything else is worked out
  if (ASK_ON() && typeof nluParse === 'function') { const A = nluParse(text, null, { vocab: LS.get('askVocab', {}) }); if (A.intent === 'alarm' && !lgIsLog(text, A)) return 'ask'; }
  const told = lgPtTells(text); if (told) text = told;
  if (typeof vfUnsure === 'function' && lgLc(lgL()) !== 'pt') { text = vfUnsure(text, LANG); const rq = VF_REQ[lgLc(lgL())].exec(text), x = rq && text.slice(rq[0].length); if (x && x.length > 8 && !/\?/.test(x) && lgPlanOnce(x).recs.some(r => !r._unk && r.k !== 'note')) text = x; } // "can you pop down that she finished her bottle": something told
  if (ASK_ON()) {
    // the new assistant takes questions; what happened goes on to be logged
    const P = nluParse(text, null, { vocab: LS.get('askVocab', {}) });
    const rep = lgEnReport(text) && lgPlanOnce(text).recs.length > 0;
    if (!rep && (lgIsQuestion(text) || P.q) || (P.intent === 'help' || P.intent === 'alarm' || /^chat/.test(P.intent)) && !lgIsLog(text, P)) return 'ask';
  }
  return lgIsQuestion(text) && !(lgEnReport(text) && lgPlanOnce(text).recs.length) ? 'askold' : 'log';
}
// Half an update: this file is new and rede.js, or the app.js that warns when a sheet is closed, is still missing or old. Nothing
// is read or kept from a sentence without the net of medicines: it is said, and what was said stays in the box.
const LG_NET = 2;
const LG_HALF = { pt: 'A atualização da app ficou a meio e a frase não foi registada. Liga à internet, fecha a app e abre-a outra vez.', 'pt-BR': 'A atualização do app ficou pela metade e a frase não foi registrada. Conecte-se à internet, feche o app e abra de novo.', en: 'The app update stopped halfway and the sentence was not logged. Connect to the internet, close the app and open it again.', es: 'La actualización de la app se quedó a medias y la frase no se ha registrado. Conéctate a internet, cierra la app y ábrela otra vez.', fr: "La mise à jour de l'app s'est arrêtée à mi-chemin et la phrase n'a pas été notée. Connectez-vous à internet, fermez l'app et rouvrez-la." };
function lgHalf(text) {
  if (typeof mdGate === 'function' && typeof mdOverNow === 'function' && typeof APP_NET === 'number' && APP_NET >= 2) return false;
  return lgKeep(text, LG_HALF);
}
// the sentence goes back to the box, and the message says why; always true
function lgKeep(text, T) { const el = $('#lgin'); if (el && text) el.value = text; alert((T[typeof LANG === 'string' ? LANG : 'pt'] || T.pt) + (text ? '\n\n«' + text + '»' : '')); return true; }
// Any error halfway through a sentence is said, and the sentence never vanishes. A name that does not exist is a file that did
// not arrive (an update cut halfway); any other error is the app's own, and the message does not speak of updates.
function lgBroke(text, e) {
  text = String(text || '').trim(); if (e instanceof ReferenceError) return lgKeep(text, LG_HALF);
  return lgKeep(text, { pt: 'Algo correu mal na app e a frase não foi registada. Está outra vez na caixa de escrever: tenta de novo, ou regista com os botões.', 'pt-BR': 'Algo deu errado no app e a frase não foi registrada. Ela está de novo na caixa de texto: tente outra vez ou registre com os botões.', en: 'Something went wrong in the app and the sentence was not logged. It is back in the text box: try again, or log it with the buttons.', es: 'Algo ha fallado en la app y la frase no se ha registrado. Está otra vez en el cuadro de texto: inténtalo de nuevo o regístralo con los botones.', fr: "Un problème est survenu dans l'app et la phrase n'a pas été notée. Elle est de nouveau dans la zone de texte : réessayez, ou notez avec les boutons." });
}
// "bebeu lixívia", "caiu da cama", "engasgou-se", written or said in the middle of a long talk: who to call comes before anything else. The sentence
// stays in the box and on the answer, whose button logs it (what was swallowed is a note, never a bottle).
let lgToxPass = false, lgAlso = null; // lgAlso: the reminder said with a dose ("dei paracetamol, lembra-me daqui a 8 horas"), on the same sheet (111)
// The notice takes the place of a list that was open and not saved yet: the list is kept, and comes back when whatever took its place closes (the
// notice, what was logged from it, saved or not, or another sentence). Each one waits its turn. A list the person cancelled is not kept
let lgHeld = [], lgShut = null;
function lgHold() {
  if (!document.body.classList.contains('open') || !lgCtx || lgDraft === lgShut || !lgDraft.some(r => !r._unk) || lgHeld.some(h => h.d === lgDraft) || $('#sheet .askans')) return; lgHeld.push({ d: lgDraft, c: lgCtx });
}
new MutationObserver(() => {
  if (document.body.classList.contains('open')) return; const h = lgHeld.pop(), old = lgCtx; if (!h) { lgShut = lgDraft.length ? lgDraft : null; return; }
  lgDraft = h.d; lgCtx = h.c; lgW = null; if (typeof mdCur !== 'undefined') mdCur = null; const n = h.d.filter(r => !r._unk).length; lgSheet();
  if (old) toast(tx(n === 1 ? 'Ficou 1 registo por guardar.' : 'Ficaram {n} registos por guardar.', { n })); // (after saving, the message with «Anular» stays, and the list is in sight)
}).observe(document.body, { attributes: true, attributeFilter: ['class'] });
function lgTox(text, how) {
  if (lgToxPass || typeof askOpen !== 'function') return false;
  const see = x => typeof toxFind === 'function' && toxFind(x) || typeof hurtFind === 'function' && hurtFind(x) || typeof signAsk === 'function' && signAsk(x) || typeof snDanger === 'function' && snDanger(x); let m = see(text); if (m && typeof snIdiom === 'function') { const x = snIdiom(text); if (x !== text) m = see(x); } if (!m) return false;
  // the assistant reads 300 letters: in a long talk it gets the ones around the danger, wherever it was said
  const t = text.normalize('NFC'), from = t.length <= 300 ? 0 : Math.max(0, t.lastIndexOf(' ', Math.max(0, m.i - 100)) + 1);
  askState.danger = { q: t.slice(from, from + 300), how: how || {}, grave: !m.kind || !!m.grave };
  lgHold(); try { askOpen(text); } finally { askState.danger = null; }
  const el = $('#lgin'); if (el) el.value = text; return true;
}
function lgSubmit(text, voice) { try { lgSubmit1(text, voice); } catch (e) { lgBroke(text, e); throw e; } }
function lgTalk(text) { try { lgTalk1(text); } catch (e) { lgBroke(text, e); throw e; } }
// "ontem, quando o pai veio às 19, tinha feito cocó": it has the words of a question, and tells a whole record with its figures. Never when it is about a danger
function lgTold(text) {
  if (/\?\s*$/.test(text) || typeof piWhole !== 'function' || !/\d|(?<![a-z])(?:mei[ao]|media|half|demi)(?![a-z])/.test(lgNorm((x => typeof snNoAge === 'function' ? snNoAge(x) : x)(typeof vozFix === 'function' ? vozFix(text, LANG) : text)))) return false;
  if (/^(?:e |and |y |et )?(?:quand|quant|a que|que horas|qual|quais|como|porque|sera|posso|devo|how|when|what|which|why|did|does|has|is|was|can|should|cuand|cuant|cual|que hora|cada|combien|quel|comment|pourquoi|est-ce|est ce|foi |ja |ha quanto)/.test(lgNorm(text))) return false;
  const A = typeof nluParse === 'function' ? nluParse(text, null, { vocab: {} }) : null; return !(A && A.intent === 'alarm') && piWhole(text);
}
// "a purple face from pushing and then a massive poo", "que sí que ha mamado": put in plain words (vfSay) it is a whole record and nothing else, so it is not a question, a sign or a timer. Never when there is a danger in it: vfSay leaves those as they were said
function lgPlainTold(text) {
  if (typeof vfSay !== 'function' || typeof LANG !== 'string' || LANG.slice(0, 2) === 'pt' || /\?/.test(text)) return false; const s = vfSay(text, vfLang(LANG)); if (s === text || typeof snRead === 'function' && snRead(s)) return false;
  try { const A = nluParse(s, null, { vocab: {} }); if (A && A.intent === 'alarm') return false; const R = lgPlanOnce(s).recs; return R.length > 0 && R.every(r => !r._unk && !/^(?:note|sym|temp|med)$/.test(r.k)) && lgRoute(s) === 'log'; } catch (e) { return false; }
}
function lgSubmit1(text, voice) {
  text = String(text || '').trim(); if (!text || lgHalf(text)) return;
  if (lgTox(text, { voice })) return;
  const mine = t => typeof cpPre === 'function' && LANG.slice(0, 2) === 'pt' ? cpPre(t) : t; let own = mine(text); /* a value put right in the same breath is not one of the diary to correct, and "quanto foi, não vi" asks nothing (falado.js) */
  lgAlso = null; const pmOk = !lgToxPass && !(typeof scEnd === 'function' && scEnd(lgFlatS(own), lgLc(lgL()))) && !(typeof snRead === 'function' && (snRead(text) || 0).k === 'remind') && (lgPlainTold(own) || typeof piNew1 === 'function' && piNew1(text) && !(typeof snRead === 'function' && ((snRead(text) || 0).k === 'signs' || snBeside(text)))), sn = !pmOk && !lgToxPass && typeof snFirst === 'function' && !(own !== text && !lgIsQuestion(text) && (() => { try { const z = snRead(text); return z && z.k === 'ask' && lgPlanOnce(own).recs.some(r => !r._unk && r.k !== 'note') && !(snRead(own) || 0).ask; } catch (e) { return false; } })()) ? snFirst(text, { voice }) : null; if (sn === true) return; if (sn) { text = sn; own = mine(text); } // what the sentence is for (sentido.js)
  if (typeof vaText === 'function' && !(text = vaText(text, { voice }))) return; if (lgAlso && lgAlso.del) own = mine(text); // "põe um timer para o peito": done at once; what else is said goes on (vozacoes.js)
  if (typeof vaOrders === 'function' && vaOrders(text, { voice })) return; // "abre o diário", "muda a cor para verde": what a tap would do, and then the rest
  if (!pmOk && typeof scOpen === 'function' && !(typeof snTells === 'function' && snTells(text)) && scOpen(own, voice)) return; // "afinal foram 120": a record already saved (corrigir.js)
  let to = lgToxPass || pmOk ? 'log' : lgRoute(own); if (to !== 'log' && (lgTold(text) || typeof snTells === 'function' && snTells(text))) to = 'log';
  if (to === 'ask') return askOpen(text); // (the assistant reads 300 letters; the notice about medicines reads them all)
  if (to === 'askold') { askQ = text.slice(0, 200); enter = true; tab = 'chart'; asub = 'ask'; render(true); scrollTo({ top: 0 }); if (/mdmiss/.test(mdCard(text))) { lgBegin(text, voice); lgDraft = []; lgW = null; mdGate(); } return; }
  if (!me || VIEWER()) return;
  // the repairs learned on this phone (aprender.js), then the model of baby phrases (frases.js)
  const heard = text, fx = voice ? typeof lrnFix === 'function' ? lrnFix(text) : typeof frFix === 'function' ? frFix(text) : null : null; if (fx) text = fx.text;
  lgBegin(text, voice); lgRepaired(heard, fx); if (voice) { lgCtx.shown = text; lgCtx.lrnMade = fx ? fx.fixes.filter(f => f.learned) : []; }
  if (typeof VT !== 'undefined' && VT && VT.did.length) VT.with = lgCtx;
  let plan = lgPlanCopy(text); if (typeof scAfter === 'function') try { if (!plan.pi) plan = scAfter(text, plan, Date.now()); else { const o = lgPlan(text, Date.now(), { _noPi: 1 }), c = scAfter(text, o, Date.now()); if (c !== o && piAfter(c.recs, plan.recs)) plan = c; } } catch (e) { } // (what is said after a record is told by the words of ledger.js, and never loses what the clues found)
  if (typeof wyUse === 'function') try { plan = wyUse(text, plan); } catch (e) { micLog('error', 'modos: ' + e.message); }
  lgCtx.nlu = lgSnap(plan.recs);
  // unsure or a detail missing: Gemini Nano on the phone, when there is one (at most 2.5 s, then the rules alone)
  if (typeof NANO_ON === 'function' && NANO_ON() && nanoWanted(plan, text)) return lgNano(text, plan);
  lgFlow(plan);
}
// A long talk from the continuous recording (conversa.js): always records, never a question; read whole at the end.
function lgTalk1(text) {
  text = String(text || '').trim(); if (!text || !me || VIEWER() || lgHalf(text)) return;
  if (lgTox(text, { talk: true })) return; lgAlso = null;
  if (typeof snFirst === 'function' && text.length < 200) { let z = null; try { z = snRead(text); } catch (e) { } const sn = z && !/^(?:ask|timer|order)$/.test(z.k) && !(z.k === 'signs' && (() => { const R = lgPlanOnce(text).recs.filter(r => !r._unk); return R.some(r => r.k === 'sym') && R.some(r => !/^(?:sym|note)$/.test(r.k)); })()) ? snFirst(text, { voice: true }) : null; if (sn === true) return; if (sn) text = sn; } // one sentence said in the long talk is for the same thing as in the bar (sentido.js); a question never opens here
  if (typeof vaText === 'function' && !(text = vaText(text, { voice: true, live: !!(VT && VT.live) }))) return; // the timers that began during the recording are not begun again
  if (typeof vaOrders === 'function' && vaOrders(text, { voice: true, talk: true })) return;
  if (typeof scOpen === 'function' && scOpen(text, true)) return;
  if (mdOnlyAsk(text) && mdNamed(text).list.length && lgRoute(text) === 'ask') return askOpen(text); // "já dei brufen hoje?", alone: a question here too, and no dose to confirm
  const heard = text, fx = typeof lrnFix === 'function' ? lrnFix(text, Date.now(), true) : typeof frFix === 'function' ? frFix(text, Date.now(), true) : null; if (fx) text = fx.text;
  lgBegin(text, true); lgCtx.talk = true; lgRepaired(heard, fx); lgCtx.shown = text; lgCtx.lrnMade = fx ? fx.fixes.filter(f => f.learned) : [];
  if (typeof VT !== 'undefined' && VT && VT.did.length) VT.with = lgCtx;
  let plan = lgPlan(lgCtx.text, Date.now(), { talk: true }); if (typeof scRefuse === 'function') plan = scRefuse(plan);
  lgCtx.nlu = lgSnap(plan.recs);
  if (typeof NANO_ON === 'function' && NANO_ON() && nanoWanted(plan, lgCtx.text)) { if (typeof cvThinking === 'function') cvThinking(); return lgNano(lgCtx.text, plan); }
  lgFlow(plan);
}
async function lgNano(text, plan) {
  const bar = $('#lbar'); if (bar) bar.classList.add('busy');
  let c = null; try { c = await nanoUnderstand(text, Date.now()); } catch (e) { c = null; }
  if (bar) bar.classList.remove('busy');
  if (lgCtx) lgCtx.nano = c ? lgSnap(c.recs) : null;
  try { lgFlow(c ? lgMerge(plan, c.recs) : plan); } catch (e) { lgBroke(lgCtx && (lgCtx.shown || lgCtx.heard) || text, e); throw e; } // (too late for lgSubmit and lgTalk to see it)
}

// ---------- a long talk (conversa.js): one sheet with a summary, the words, the records by time and the questions ----------
const lgAt = r => r._upd ? r.end : r.ts;
// The records in the order of their times (a part not understood keeps its place after the record before it)
function lgSortPlan(plan) {
  const R = plan.recs, key = i => { if (!R[i]._unk) return lgAt(R[i]); for (let k = i - 1; k >= 0; k--) if (!R[k]._unk) return lgAt(R[k]) + 1; return -Infinity; };
  const idx = R.map((r, i) => i).sort((a, b) => key(a) - key(b) || a - b), pos = new Map(idx.map((o, n) => [o, n]));
  const recs = idx.map(i => R[i]); recs.words = R.words;
  const mapA = a => ({ ...a, i: pos.get(a.i), ...(a.j != null ? { j: pos.get(a.j) } : {}), ...(a.ids ? { ids: a.ids.map(x => pos.get(x)) } : {}) });
  return { ...plan, recs, asks: (plan.asks || []).map(mapA) };
}
// What matters most when only 3 questions can be asked: an uncertain time or reading, then what makes the record
// (a nappy with nothing said, a bottle with no amount), then the details.
const LG_ASK_RANK = { dose: -1, when: 0, whom: 0, pick: 0, kind: 0, type: 1, what: 1, ml: 1, side: 2, min: 3, milk: 3, food: 3 };
function lgTalkAsks() {
  const T = lgCtx && lgCtx.tq; if (!T) return [];
  const known = new Set(T.asks.map(lgwKey));
  for (const a of (typeof ASK_ON !== 'function' || ASK_ON() ? lgAsksQ(lgDraft) : [])) if (!known.has(lgwKey(a))) { T.asks.push(a); known.add(lgwKey(a)); }
  const pend = T.asks.filter(a => lgDraft[a.i] && !T.seen.has(lgwKey(a)) && !lgwDone(a)).sort((a, b) => (LG_ASK_RANK[a.f] == null ? 3 : LG_ASK_RANK[a.f]) - (LG_ASK_RANK[b.f] == null ? 3 : LG_ASK_RANK[b.f]));
  return lgwGroup(pend, T.split).slice(0, Math.max(0, LGW_MAX - T.n));
}
// One short line for the summary: "peito às 10", "fralda com cocó", "biberão de 120 ml às 9:30", "fralda com xixi agora"
// woke up, with no start said nor a sleep running: kept as the note "Acordou", never as a sleep of zero minutes (T-19),
// and shown like that in the confirmation
const lgNoStart = r => r.k === 'sleep' && r.end != null && !(r.end > r.ts) && !r.id;
function lgBrief(r) {
  const low = x => String(x || '').charAt(0).toLowerCase() + String(x || '').slice(1), at = lgAt(r), now = Date.now();
  let s;
  if (r._upd || lgNoStart(r)) s = tr('Acordou');
  else if (r.k === 'feed' && r.m === 'breast') s = tr('Peito');
  else if (r.k === 'feed' && r.m === 'bottle') s = r.ml > 0 ? tx('Biberão de {a} ml', { a: r.ml }) : tr('Biberão');
  else if (r.k === 'nappy') s = tr(r.w && r.d ? 'Fralda com xixi e cocó' : r.d ? 'Fralda com cocó' : r.w ? 'Fralda com xixi' : r.note === tr('Seca') ? 'Fralda seca' : 'Fralda');
  else s = describe(r)[0];
  const words = lgCtx && lgCtx.words && r._cs ? lgNorm(r._cs.map(c => (lgCtx.words[c] || []).join(' ')).join(' ')) : '';
  const ago = Math.round((now - at) / MIN), short = t => { const d = new Date(t); return d.getMinutes() ? hm(t).replace(/^0/, '') : String(d.getHours()); };
  const when = r._hq ? '' : !r._t && ago <= 2 ? tr('agora') : r._t && ago > 0 && ago <= 180 && /(^| )(ha|faz|ago|hace|il y a)( |$)/.test(words) ? (ago === 30 ? tr('há meia hora') : tx('há {a} min', { a: ago })) : tx('às {a}', { a: short(at) });
  return low(s) + (when ? ' ' + when : '');
}
function lgSummary() {
  const rs = lgDraft.filter(r => !r._unk); if (!rs.length) return '';
  return (rs.length === 1 ? tr('Percebi 1 registo:') : tx('Percebi {n} registos:', { n: rs.length })) + ' ' + rs.map(lgBrief).join(', ') + '.';
}

// ---------- follow-up questions: over the whole draft, in order, at most 3, then the confirmation ----------
const LGW_Q = { nodose: 'Qual foi a dose?', dose: 'Não percebi bem a dose. Foi {a}?', type: 'Mama, biberão ou sólidos?', side: 'Que lado?', min: 'Quanto tempo mamou?', ml: 'Quantos ml bebeu?', milk: 'Que leite?', food: 'O que comeu?', what: 'Xixi, cocó ou os dois?', tummy: 'Quanto tempo de bruços?', pumpml: 'Quantos ml tiraste?', pick: 'Qual está certo?', kind: 'O que foi?', whom: 'A hora {a} é de qual registo?', fut: 'Hoje mais tarde não pode ser. Foi ontem às {a}?', nonum: 'A que horas foi?', rel: 'Foi logo a seguir, às {a}?', then: 'Foi depois das {a}?', before: 'Foi antes, por volta das {a}?', same: 'Também foi às {a}?', start: 'A que horas adormeceu?', end: 'A que horas acordou?', noise: 'Não percebi bem a hora. Foi às {a}?', part: 'A que horas foi?', half: 'De manhã ou à tarde?' };
// Why a time is shown in yellow in the confirmation
const LG_WHY = { fut: 'Hora no futuro: ficou ontem às {a}', nonum: 'Não ouvi a hora: ficou {a}', rel: 'Hora deduzida: logo a seguir, às {a}', then: 'Hora deduzida: depois das {a}', before: 'Hora deduzida: antes do anterior, às {a}', same: 'Hora deduzida: a mesma de antes, às {a}', start: 'Falta a hora a que adormeceu: sem ela fica só uma nota', end: 'Não disseste a que horas acordou: ficou como se fosse agora', noise: 'Não percebi bem a hora: ficou {a}', which: 'A hora {a} pode ser de outro registo: confirma', part: 'Não disseste a hora certa: ficou {a}', half: 'De manhã ou à tarde? Ficou {a}' };
// The likely times for an uncertain one: [value, label, time]
function lgWhenOpts(r, now) {
  now = now || Date.now(); const at = r._upd ? r.end : r.ts, why = r._hq && r._hq.why, r5 = t => Math.round(t / 3e5) * 3e5;
  if (why === 'start') { const e = r.end || now; return [30, 60, 90, 120].map(m => { const t = r5(e - m * 60e3); return [String(t), hm(t), t]; }); }
  if (why === 'part' && r._hq.opts) return r._hq.opts.map(t => [String(t), hm(t), t]);
  if (why === 'half') return [[String(at), hm(at), at], [String(at + 12 * 3600e3), hm(at + 12 * 3600e3), at + 12 * 3600e3]].filter(o => o[2] <= now + 5 * MIN);
  if (why === 'nonum' || why === 'end') return [['now', 'Agora', now]].concat([15, 30, 60].map(m => { const t = r5(now - m * 60e3); return [String(t), hm(t), t]; }));
  // "depois" with no time, after a record with one: "depois das 07:00" first, then a bit later, then now
  if (why === 'then') return [['y', tx('Depois das {a}', { a: hm(at) }), at]].concat([15, 30].map(m => at + m * 60e3).filter(t => t < now - 60e3).map(t => [String(r5(t)), hm(r5(t)), r5(t)]), [['now', 'Agora', now]]);
  if (why === 'fut') return [['y', tx('Sim, ontem às {a}', { a: hm(at) }), at], ['now', 'Agora', now]];
  return [['y', tx('Sim, às {a}', { a: hm(at) }), at], ['now', 'Agora', now]];
}
const lgwKey = a => a.group ? 'g:' + a.f + ':' + a.kind : a.i + ':' + a.f + ':' + (a.field || '');
// The same question for several records ("Que leite?" for two bottles): asked once, for all of them, with "Escolher em
// separado" to answer each one on its own
const LGW_GQ = { milk: ['Que leite nos dois biberões?', 'Que leite nos {n} biberões?'], side: ['Que lado nas duas mamadas?', 'Que lado nas {n} mamadas?'], what: ['Xixi, cocó ou os dois, nas duas fraldas?', 'Xixi, cocó ou os dois, nas {n} fraldas?'] };
function lgwGroup(pend, split) {
  const out = [], done = new Set();
  for (const a of pend) {
    if (done.has(a)) continue;
    const kind = lgDraft[a.i] ? lgKind(lgDraft[a.i]) : '', g = LGW_GQ[a.f] && !(split && split[a.f + ':' + kind]) ? pend.filter(x => x.f === a.f && lgDraft[x.i] && lgKind(lgDraft[x.i]) === kind) : [a];
    g.forEach(x => done.add(x));
    out.push(g.length > 1 ? { f: a.f, i: a.i, kind, group: g } : a);
  }
  return out;
}
const lgwGroupQ = a => a.group.length === 2 ? LGW_GQ[a.f][0] : tx(LGW_GQ[a.f][1], { n: a.group.length });
// One answer for a grouped question, put in the other records too (a spoken one is read for the first)
function lgwCopy(f, from, to) { if (!from || !to) return; if (f === 'milk') to.milk = from.milk; else if (f === 'side') { const sd = lgSideOf(from); if (sd) lgSetSide(to, sd); } else if (f === 'what') { to.w = from.w; to.d = from.d; } }
function lgwDone(a) {
  const r = lgDraft[a.i]; if (!r) return true;
  switch (a.f) {
    case 'type': return !!r.m;
    case 'side': return !!lgSideOf(r);
    case 'min': return r.end > r.ts || r.dur > 0;
    case 'ml': return r.ml > 0;
    case 'milk': return !!r.milk;
    case 'food': return !!r.food;
    case 'what': return !!(r.w || r.d);
    case 'when': return !r._hq;
    case 'dose': return !r._dq;
  }
  return !!a.answered;
}
function lgFlow(plan) {
  if (lgHalf(lgCtx && lgCtx.text)) return;
  // said out loud: an hour heard badly, or that the readings do not agree on, is asked (hipoteses.js)
  if (lgCtx && lgCtx.sess && typeof nbHours === 'function') plan = nbHours(plan, lgCtx.t, { talk: !!lgCtx.talk, sess: lgCtx.sess });
  // the words of a dictation that made no difference go to Mais › Ajuda › Palavras não percebidas, once, with nobody in them
  if (lgCtx && lgCtx.voice && !lgCtx.np && typeof npLater === 'function' && !DEMO) { lgCtx.np = 1; npLater(lgCtx.text, { talk: !!lgCtx.talk, engine: lgCtx.engine, now: lgCtx.t }); }
  // a long talk: the records in the order of their times, and everything on the confirmation, questions included
  if (lgCtx && lgCtx.talk) { plan = lgSortPlan(plan); lgDraft = plan.recs; lgCtx.words = plan.recs.words || null; if (typeof mdDeny === 'function') mdDeny(); lgCtx.tq = { asks: plan.asks.slice(), seen: new Set(), n: 0 }; lgW = null; return lgSheet(); }
  lgDraft = plan.recs; if (lgCtx) lgCtx.words = plan.recs.words || null; if (typeof mdDeny === 'function') mdDeny(); // (the medicine denied is not proposed)
  lgW = { asks: plan.asks.slice(), seen: new Set(), n: 0, cur: null };
  lgwNext();
}
function lgwPending() {
  // what is still missing, including what an answer brought up ("mama" asks the side and the minutes next)
  const known = new Set(lgW.asks.map(lgwKey));
  for (const a of (typeof ASK_ON !== 'function' || ASK_ON() ? lgAsksQ(lgDraft) : [])) if (!known.has(lgwKey(a))) { lgW.asks.push(a); known.add(lgwKey(a)); }
  return lgW.asks.filter(a => !lgW.seen.has(lgwKey(a)) && !lgwDone(a));
}
// an error between one question and the next: the sentence goes back to the box, as in lgSubmit
function lgwNext() { if (!lgW) return; if (lgW.n > 0) lgwTry(lgwNext1); else lgwNext1(); }
function lgwTry(fn) { const C = lgCtx; try { fn(); } catch (e) { document.body.classList.remove('open'); lgW = null; lgBroke(C && (C.shown || C.heard || C.text), e); throw e; } }
// "bebeu trinta", "mamou 60": with no unit and no bottle said, it may be minutes: that is asked
const lgBottleSaid = () => { const R = typeof piRx === 'function' ? piRx(piLc()) : null, t = ' ' + lgNorm(lgCtx.text).replace(/[^a-z0-9]+/g, ' ') + ' '; return !R || piHas(R.bottle, t) || piHas(R.bm, t) || piHas(R.fo, t) || piHas(R.milk, t) || /(?<![a-z])(?:ml|mls|mil|mililitros?|mill?ilit\w+|oz|oncas?|onzas?|onces?|ounces?|suplement\w*|supplement)(?![a-z])|\dml/.test(t); };
const lgSoft = a => { const r = lgDraft[a.i]; return !!r && (a.f === 'milk' && r.ml > 0 && lgBottleSaid() || a.f === 'side' && r.end > r.ts || a.f === 'min' && r.k === 'feed' && !!r.s1 || a.f === 'when' && !!r._hq && (r._hq.why === 'end' || r._hq.why === 'start')); };
function lgwNext1() {
  if (!lgW) return;
  if (micCur) { micLast = null; micCur.stop('resposta tocada'); } // an answer was tapped: stop listening for the previous question
  const pend = lgwPending();
  if (!pend.length || lgW.n >= LGW_MAX) { lgW = null; return lgSheet(); }
  // what the sentence did not say and does not stop it from being saved goes on the confirmation, one tap each, and not one question after another (111); who already answered a question goes on answering
  if (lgCtx && !lgCtx.talk && !lgHands() && !lgW.n && pend.every(lgSoft)) { lgCtx.tq = { asks: pend, seen: new Set(), n: 0 }; lgW = null; return lgSheet(); }
  const a = lgwGroup(pend, lgW.split)[0]; lgW.cur = a; for (const x of a.group || [a]) lgW.seen.add(lgwKey(x)); lgW.n++;
  const total = Math.min(LGW_MAX, lgW.n + pend.length - (a.group ? a.group.length : 1)), r = lgDraft[a.i];
  const q = lgwQ(a), opts = lgwLikely(a), free = a.f === 'food' || a.f === 'dose';
  const ctx = a.group ? '' : lgDraft.length > 1 || a.f === 'pick' || a.f === 'kind' ? lgLine(r) : '';
  openSheet(`<h3>${esc(q)}<button class="btn sm" data-a="close">Cancelar</button></h3>
    ${lgFever()}${ctx ? `<p class="mute lgwctx" style="margin-top:0" data-t>${esc(ctx)}</p>` : ''}
    <div class="row lgwopts">${opts.map(([v, l]) => `<button class="btn" data-a="lgwans" data-v="${esc(String(v))}">${esc(l)}</button>`).join('')}</div>
    ${a.group ? `<button class="btn sm" style="margin-top:.5rem" data-a="lgwsplit">Escolher em separado</button>` : ''}
    ${free ? `<input type="text" id="lgwtext" maxlength="80" autocomplete="off" placeholder="${a.f === 'dose' ? 'Outra dose' : 'Escreve o que comeu'}" style="width:100%;margin-top:.6rem">` : ''}
    ${a.f === 'when' ? `<div class="row" style="margin-top:.6rem;align-items:center"><span class="mute" style="flex:1">Outra hora</span><input type="time" id="lgwtime" aria-label="Outra hora" style="width:7rem"><button class="btn" data-a="lgwtime">OK</button></div>` : ''}
    <div class="row" style="margin-top:.8rem"><button class="btn" data-a="lgwmic" aria-label="Responder a falar">${ic('mic')}</button><button class="btn" style="flex:1" data-a="lgwskip">Saltar</button><button class="btn pri" style="flex:1" data-a="lgwsave">Guardar já</button></div>
    <p class="lgwheard" aria-live="polite" data-notr></p>
    <small class="mute" style="display:block;margin-top:.6rem">${tx('{a} de {b}', { a: lgW.n, b: total })}</small>`);
  if (lgCtx && lgCtx.voice) {
    const go = () => setTimeout(() => { if (lgW && lgW.cur === a) EXTRA_ACTIONS.lgwmic(); }, 150);
    if (lgHands()) lgSay(tr(q) + (ctx ? '. ' + lgSpoken(r) : '')).then(go); else setTimeout(go, 250);
  }
}
// "A hora 10:37 é de qual registo?": the told time, and which record holds it in each reading
const lgwHolder = (rs, i) => { const r = rs.find(x => x._t) || rs[0]; return r; };
const lgwQ = a => a.group ? lgwGroupQ(a) : a.f === 'dose' ? lgDraft[a.i].dose ? tx(LGW_Q.dose, { a: lgDraft[a.i].dose }) : LGW_Q.nodose : a.f === 'when' ? tx(LGW_Q[a.why] || LGW_Q.nonum, { a: hm(lgDraft[a.i]._upd ? lgDraft[a.i].end : lgDraft[a.i].ts) }) : a.f === 'whom' ? tx(LGW_Q.whom, { a: hm(lgwHolder(a.a).ts) }) : a.f === 'min' && lgDraft[a.i].k === 'tummy' ? LGW_Q.tummy : a.f === 'ml' && lgDraft[a.i].k === 'pump' ? LGW_Q.pumpml : LGW_Q[a.f] || '';
// One line about a record, in the app's language: "Peito · 13:00", for the questions and for reading aloud.
// The same as a short sentence to be read aloud: "Peito à esquerda às 10:00", "Fralda com cocó castanho às 11:00".
function lgSpoken(r) {
  if (lgNoStart(r)) return tr('Acordou') + ' ' + tx('às {a}', { a: hm(r.end) });
  if (r.k === 'med') r = mdShow(r);
  const at = tx('às {a}', { a: hm(r._upd ? r.end : r.ts) }), low = x => String(x || '').toLowerCase(), m = r.end > r.ts ? Math.round((r.end - r.ts) / MIN) : 0;
  let s = '';
  if (r.k === 'feed' && r.m === 'breast') { const sd = r.side || (r.s0 && r.s1 ? (r.s0 !== r.s1 ? 'B' : r.s1) : r.lm > 0 && r.rm > 0 ? 'B' : r.lm > 0 ? 'L' : r.rm > 0 ? 'R' : null); s = sd === 'L' ? tr('Peito à esquerda') : sd === 'R' ? tr('Peito à direita') : sd === 'B' ? tr('Peito dos dois lados') : tr('Peito'); if (m > 0) s += ', ' + tx('{a} minutos', { a: m }); }
  else if (r.k === 'feed' && r.m === 'bottle') { s = r.ml > 0 ? tx('Biberão de {a} ml', { a: r.ml }) : tr('Biberão'); if (r.milk) s += ', ' + low(tr(r.milk === 'breast' ? 'Leite materno' : 'Fórmula')); }
  else if (r.k === 'nappy') { s = tr(r.w && r.d ? 'Fralda com xixi e cocó' : r.d ? 'Fralda com cocó' : r.w ? 'Fralda com xixi' : r.note === tr('Seca') ? 'Fralda seca' : 'Fralda'); const d = [r.col, r.cons].filter(Boolean).map(k => low(tr(lab(k)))); if (d.length) s += (LANG === 'en' ? ', ' : ' ') + d.join(' '); }
  else { const [x, y] = describe(r); s = [x, y].filter(Boolean).join(', '); }
  return s + ' ' + at;
}
function lgLine(r) { if (lgNoStart(r)) return tr('Acordou') + ' · ' + hm(r.end); const [x, y] = describe(r.k === 'med' ? mdShow(r) : r); return [x, y].filter(Boolean).join(' · ') + ' · ' + hm(r._upd ? r.end : r.ts); }
// Likely answers from this baby's own records.
function lgwLikely(a) {
  const step = a.f, fd = list('feed');
  if (step === 'ml' && lgDraft[a.i].k === 'pump') { const p = list('pump').filter(x => x.ml > 0).slice(0, 10).map(x => x.ml), base = p[0] || 100; return [...new Set([base, base + 20, Math.max(10, base - 20), 150])].slice(0, 4).map(v => [v, `${v}${UM} ml`]); }
  if (step === 'ml') { const b = fd.filter(f => f.m === 'bottle' && f.ml > 0).slice(0, 10).map(f => f.ml), last = b[0]; const base = last || 90; return [...new Set([base, base + 30, Math.max(30, base - 30), b.length ? Math.round(adMedian(b) / 10) * 10 : 120])].filter(v => v > 0).slice(0, 4).map(v => [v, `${v}${UM} ml`]); }
  if (step === 'min' && lgDraft[a.i].k === 'tummy') return [5, 10, 15].map(v => [v, `${v} min`]);
  if (step === 'min') { const m = fd.filter(f => f.m === 'breast' && f.end).slice(0, 10).map(f => (f.lm || 0) + (f.rm || 0)).filter(v => v > 0), med = m.length ? Math.round(adMedian(m) / 5) * 5 || 10 : 15; return [...new Set([med, 5, 10, 15, 20].filter(v => v > 0))].slice(0, 4).map(v => [v, `${v} min`]); }
  if (step === 'food') { const f = [...new Set(fd.filter(x => x.m === 'solid' && x.food).map(x => x.food.trim()).filter(x => x && x.length < 30))].slice(0, 4); return (f.length ? f : ['Sopa', 'Fruta', 'Puré'].map(tr)).map(x => [x, x]); }
  if (step === 'side') { const n = nextSide(); return [[n, sideName(n)], [n === 'L' ? 'R' : 'L', sideName(n === 'L' ? 'R' : 'L')], ['B', 'As duas']]; }
  if (step === 'type') return [['breast', 'Mama'], ['bottle', 'Biberão'], ['solid', 'Sólidos']];
  if (step === 'milk') { const o = [['formula', 'Fórmula'], ['breast', 'Leite materno']], lb = fd.find(f => f.m === 'bottle' && f.milk), last = lb ? lb.milk : null; return last === 'breast' ? o.reverse() : o; }
  if (step === 'what') return [['w', 'Xixi'], ['d', 'Cocó'], ['wd', 'Os dois']];
  if (step === 'pick') return [['a', lgShowVal(a.field, a.a)], ['b', lgShowVal(a.field, a.b)]];
  if (step === 'kind' && a.two) return [['a', lgTwo(lgDraft[a.i])], ['b', lgTwo(a.alt)]];
  if (step === 'kind') return [['b', describe(a.alt)[0]], ['a', describe(lgDraft[a.i])[0]]];
  if (step === 'whom') return [['a', describe(lgwHolder(a.a))[0]], ['b', describe(lgwHolder(a.b))[0]]];
  if (step === 'dose') return [...(lgDraft[a.i].dose ? [['y', tx('Sim, {a}', { a: lgDraft[a.i].dose })]] : []), ['none', 'Deixar sem dose']];
  if (step === 'when') return (a.opts || lgWhenOpts(lgDraft[a.i])).map(([v, l]) => [v, l]);
  return [];
}
const lgTwo = r => { const [x, y] = describe(r); return [x, y].filter(Boolean).join(' · '); };
function lgShowVal(f, v) {
  if (f === 'ts') return hm(v);
  if (f === 'side') return sideName(v);
  if (f === 'min') return v + ' min';
  if (f === 'ml') return v + UM + ' ml';
  if (f === 'c') return dc(v, 1) + UM + ' °C';
  if (f === 'kg') return dc(v) + UM + ' kg';
  if (f === 'cm') return dc(v) + UM + ' cm';
  if (f === 'milk') return tr(v === 'breast' ? 'Leite materno' : 'Fórmula');
  if (f === 'col' || f === 'cons') return tr(cap(lab(v)));
  return String(v);
}
// One answer for the current question.
function lgwApply(a, v) {
  if (a.group) { for (const g of a.group) lgwApply(g, v); a.answered = 1; return; }
  const r = lgDraft[a.i]; if (!r) return;
  if (lgCtx) lgCtx.asked = (lgCtx.asked || []).concat([{ f: a.field || a.f, v: String(v).slice(0, 60) }]);
  switch (a.f) {
    case 'type': r.m = v; break;
    case 'side': lgSetSide(r, v); break;
    case 'min': lgSetMin(r, v); break;
    case 'ml': r.ml = +v; break;
    case 'milk': r.milk = v; break;
    case 'food': r.food = String(v).slice(0, 80); break;
    case 'what': r.w = v.includes('w') ? 1 : 0; r.d = v.includes('d') ? 1 : 0; break;
    case 'pick': if (v === 'b') lgSetVal(r, a.field, a.b); a.answered = 1; break;
    case 'kind': if (v === 'b') lgDraft[a.i] = { ...a.alt }; a.answered = 1; break;
    case 'when': lgSetWhen(r, a, v); break;
    case 'dose': { const d = v === 'y' || v === 'none' ? v : lgDoseHeard(v, r.dose) || (/^\d+(?:[.,]\d+)?\s*(?:colher\p{L}*|cuchar\p{L}*|(?:tea|table)?spoons?|tsp|cuill\p{L}*|saquetas?|sachets?|sobres?|puffs?|inala\p{L}*|jatos?|p[ií]lulas?|pills?|doses?|dosis)$/iu.test(String(v).trim()) && parseFloat(v) > 0 ? String(v).trim() : null); if (d) { lgSetDose(r, d); a.answered = 1; } break; } // (what is not an amount changes nothing: the warning stays)
    case 'whom': if (a.between && typeof lrnTimeVote === 'function') lrnTimeVote(v === 'b' ? 'next' : 'prev'); if (v === 'b') { const ids = a.ids || [...new Set([a.i, a.j])]; ids.forEach((k, n) => { if (lgDraft[k]) lgDraft[k] = { ...lgDraft[k], ts: a.b[n].ts, end: a.b[n].end, _t: a.b[n]._t }; if (lgDraft[k] && lgDraft[k].end == null) delete lgDraft[k].end; }); } a.answered = 1; break;
  }
}
// An answer about an uncertain dose: kept, left out, or another one ("2,5", "2,5 ml", "dois ml e meio")
function lgSetDose(r, v) {
  if (v === 'y' && !r.dose) return; // "sim" to "qual foi a dose?" says nothing
  if (v === 'none') delete r.dose; else if (v !== 'y') r.dose = String(v).slice(0, 40); // (heard, not chosen: the confirmation of the medicine asks for it)
  delete r._dq;
}
// What was said or written about a dose in doubt: 'y' (it is right), 'none' (leave it out), the amount, or null. Only what
// can be read in one way counts: one amount and words that say nothing else ("sim, foram 3", "não, dois e meio"). A time, a
// second amount, milligrams or any other word ("às 5 da tarde", "3 em vez de 30", "de 8 em 8 horas") leave the dose in doubt,
// with its warning: a wrong answer kept in silence is worse than asking again
const LG_DOSE_OK = new RegExp('^(?:' + 'sim|si|yes|yeah|oui|ok|certo|nao|no|not|non|pas|ah|afinal|na|verdade|foram|foi|eram|era|sao|e|fueron|fue|son|es|it|was|were|is|he|she|had|c|cetait|etait|ce|n|dei|deu|di|gave|i|donne|so|apenas|only|just|solo|seulement|mas|but|pero|mais|de|of|o|a|the|el|la|le|l|d|dose|dosis|bem|isso|exato|exacto' + ')$');
// (a dose is not a bottle: the spoken-Portuguese rule that reads "50 ml" as "biberão de 50 ml" stays out of the answer)
function lgDoseHeard(text, cur) {
  if (typeof ptFala !== 'function') return lgDoseRead(text, cur);
  const was = ptFala.off; ptFala.off = true; try { return lgDoseRead(text, cur); } finally { ptFala.off = was; }
}
function lgDoseRead(text, cur) {
  const sep = LANG === 'en' ? '.' : ',', unit = String(cur || '').replace(/^[\d.,\s]+/, '') || 'ml', now = parseFloat(String(cur || '').replace(',', '.'));
  const t = String(text || '').trim().replace(/[\s.!?]+$/, '').replace(/(?<=^|\s)[.,](?=\d)|(?<=,)\.(?=\d)/g, '0' + sep), n0 = lgNorm(t).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  if (/^(?:deixar? |leave (?:it )?|dejar |laisser )?(?:sem|sin|sans|without(?: a)?|no) (?:a |la )?(?:dose|dosis)$/.test(n0)) return 'none';
  if (!cur && /^(?:(?:foi|foram|dei|it was|i gave|fue|le di|c etait|j ai donne|so|only|just|a|one|un) )*(?:mei[oa]|medi[oa]|demie?|half|metade|mitad|moitie)$/.test(n0)) return null; // "meia", with no dose on the sheet: half a dose, or half a ml?
  if (LANG !== 'fr' && /\bmais\b/.test(n0)) return null; // "mais 2 ml" is more, not but
  // "à 1", "a la una", "la dosis 2", "sete e meia", "dei uma": an hour, which dose, or one of something. Not an amount
  const NUM1 = '(?:\\d|um|uma|un|una|uno|one|une|dois|duas|dos|two|deux|tres|three|trois|quatro|cuatro|four|quatre|cinco|five|cinq|seis|six|sete|siete|seven|sept|oito|ocho|eight|huit|nove|nueve|nine|neuf|dez|diez|ten|dix|onze|once|doze|doce)', un = '(?:mls?|mililitros?|millilit|gotas?|drops?|gouttes?|comprimidos?|tablets?|supp?osit|saquetas?)';
  if (new RegExp(`(?:^| )(?:a|as|at|la|las|le|el|the|na|nas|de|of|dose|dosis) ${NUM1}`).test(n0) || /(?:^|[^\d.,])0\d|\d[.,]\d{3}(?!\d)|\s(?:e|y|et|and)$|^n[ãa]o é\s/i.test(t) || new RegExp(`(?:^| )(?:um|uma|un|una|uno|one|une)(?! (?:${un}|virgula|ponto|coma|punto|point|virgule|e mei|y medi|et demi|and a half))(?: |$)`).test(n0) || new RegExp(`(?:^| )meia(?! ${un})(?: |$)`).test(n0) || new RegExp(`^(?:(?:${LG_DOSE_OK.source.slice(4, -2)}) )*(?:e|y|et|and) (?:meio|meia|medio|media|demi|half)`).test(n0)) return null;
  if (lgYesNo(text) === true && n0.split(' ').every(w => LG_DOSE_OK.test(w)) && !/\b(?:nao|no|not|non|pas)\b/.test(n0)) return 'y';
  // each part said: "não foram 30 ml" | "foram 3 ml"
  const one = x => { const w = x.trim(), neg = /(?:^|\s)(?:não|nao|no|not|non|pas|wasn['’]?t)(?=\s|$)/iu.test(w), z = lgNorm(vozFix(new RegExp(VF_DU, 'iu').test(w) ? w : w + ' ' + unit, LANG)).replace(/['’,;.]/g, ' ').replace(/\s+/g, ' ').trim(), m = [...z.matchAll(new RegExp(lgL().dose.source, 'g'))];
    if (m.length > 1) return null; const left = (m[0] ? z.replace(m[0][0], ' ') : z.replace(new RegExp('\\s' + lgNorm(unit) + '$'), '')).trim(); if (left && !left.split(/\s+/).every(y => LG_DOSE_OK.test(y))) return null;
    return m[0] ? { v: /^\d/.test(m[0][1]) ? lgNum(m[0][1]) : /^uma?$/.test(m[0][1]) ? 1 : 0.5, u: m[0][2].replace(/^(?:mililitros|millilitres?)$/, 'ml'), neg, only: /^(?:nao|no|non)$|^no it was$|^non c ?etait$/.test(left) } : { neg }; };
  const P = t.split(/[,;](?!\d)\s*|\s+(?=(?:mas|but|pero|mais)\s)|(?<!(?:^|\s)(?:não|nao|no))\s+(?=(?:foram|foi|fueron|fue|it was|c['’]était)\s)/iu).filter(x => x && x.trim()).map(one); if (!P.length || P.includes(null)) return null;
  const V = P.filter(x => x.v != null), yes = V.filter(x => !x.neg), no = V.filter(x => x.neg); // ("não 3 ml", with nothing else, is "não: 3 ml" only when it is another amount; "não foram 3 ml", "not 3 ml", "pas 3 ml" deny it)
  const r = yes.length === 1 && no.every(x => x.v === now && x.v !== yes[0].v) ? yes[0] : !yes.length && no.length === 1 && P.length === 1 && no[0].only && no[0].v !== now ? no[0] : null;
  return r && r.v > 0 ? String(r.v).replace('.', sep) + ' ' + r.u : null;
}
// An answer about an uncertain time: kept ("sim"), now, or a time; the record keeps its length.
function lgSetWhen(r, a, v) {
  const now = Date.now(), key = r._upd ? 'end' : 'ts', len = !r._upd && r.end != null ? r.end - r.ts : null;
  let t = v === 'y' ? r[key] : v === 'now' ? now : /^t:(\d\d):(\d\d)$/.test(v) ? (() => { const m = /^t:(\d\d):(\d\d)$/.exec(v), x = lgMk(now, 0, +m[1], +m[2], now); const hp = new Date(r[key]).getHours(), nx = hp >= 18 && +m[1] < 7 ? 1 : hp < 7 && +m[1] >= 18 ? -1 : 0, y = lgMk(r[key], nx, +m[1], +m[2], now); return !r._upd && day0(r[key]) < day0(now) ? (y > now + 5 * 60e3 ? lgMk(r[key], 0, +m[1], +m[2], now) : y) : x > now + 5 * 60e3 ? lgMk(now, -1, +m[1], +m[2]) : x; })() : +v;
  if (!(t > 0)) return;
  if (a.why === 'start') { if (r.end != null && t > r.end) t = lgYest(t); r.ts = t; } // the start of a sleep: its end stays
  else if (a.why === 'end' && len != null) { r.end = t; r.ts = t - len; } // how long is known: the hour it ended moves both
  else { r[key] = t; if (len != null) r.end = Math.min(t + len, now); }
  delete r._hq; r._t = 1; a.answered = 1;
}
// A spoken or typed answer, read with the same understanding as the rest. It goes to the record being asked about.
function lgwHear(text) {
  if (!lgW || !lgW.cur) return;
  const a = lgW.cur, r = lgDraft[a.i], P = nluParse(text, null, {}), e = P.ent || {}, n = (P.n || '').trim(), raw = nluFlat(text);
  const both = /\b(os dois|as duas|ambos|ambas|both|los dos|las dos|les deux|tous les deux)\b/.test(raw); // read before numbers turn "dois" into 2
  const min = (e.qty || []).find(q => q.u === 'min'), part = typeof qtPart === 'function' && qtPart(text) /* ("um ml e meio": the half is not lost) */, ml = part ? part.u ? part : null : (e.qty || []).find(q => q.u === 'ml' || q.u === 'oz'), num = part ? part.v : (e.nums || [])[0];
  // (the question was not answered, but the amount changed: the screen says so)
  const no = () => { if (r.ml === r0.ml) return toast('Não percebi. Toca numa opção.'); const x = lgLine(r), c = $('#sheet .lgwctx'); if (c) { c.textContent = x; trDom(c); } toast(x); };
  if (/^(saltar|salta|skip|siguiente|passer|nao sei|nada)$/.test(n)) return EXTRA_ACTIONS.lgwskip();
  if (/^(guardar|guarda|save|guardar ya|enregistrer|ja esta|pronto|listo)/.test(n)) return EXTRA_ACTIONS.lgwsave();
  const isFeed = r.k === 'feed', isBreast = isFeed && r.m === 'breast';
  // one answer may fill more than the question: "esquerda, quinze minutos"
  if (e.side && (isBreast || r.k === 'pump')) lgSetSide(r, e.side);
  if (min && (isBreast || r.k === 'tummy' || r.k === 'pump')) lgSetMin(r, min.v);
  const r0 = { ...r }, hold = () => typeof qtHold === 'function' && qtHold(r, r0); /* ("cinco ml" said to «Que leite?»: the 120 are not lost) */ if (ml || a.f === 'ml' && num > 0) r._qt = text; // (the words of the amount: is it milk? vozacoes.js)
  if (ml && (isFeed && r.m === 'bottle' || r.k === 'pump')) { r.ml = r._qu = part && part.u === 'oz' ? Math.round(part.v * 295.735) / 10 : IMPERIAL && ml.u === 'oz' ? uOut('ml', ml.v) : ml.v; hold(); }
  if (e.milk && isFeed && r.m === 'bottle') r.milk = e.milk;
  switch (a.f) {
    case 'type': if ((e.kinds || []).includes('bottle') || ml) r.m = 'bottle'; else if ((e.kinds || []).includes('solid')) r.m = 'solid'; else if ((e.kinds || []).includes('breast') || e.side || /\b(mama|peito|breast|pecho|sein)\b/.test(n)) { r.m = 'breast'; if (e.side) lgSetSide(r, e.side); if (min) lgSetMin(r, min.v); } else return no(); break;
    case 'side': if (!e.side) { if (both) lgSetSide(r, 'B'); else return no(); } break;
    case 'min': if (!min) { if (num > 0 && num < 180) lgSetMin(r, num); else return no(); } break;
    case 'ml': if (!ml) { if (num > 0) { r.ml = r._qu = IMPERIAL && r.k !== 'pump' ? uOut('ml', num) : num; hold(); } else return no(); } break;
    case 'what': { const w = (e.kinds || []).includes('wet'), d = (e.kinds || []).includes('dirty') || /\b(coco|caca|poo)\b/.test(n); if (!w && !d && !both) return no(); lgwApply(a, both ? 'wd' : (w ? 'w' : '') + (d ? 'd' : '')); break; }
    case 'food': lgwApply(a, /^(nada|nothing|no|rien)$/.test(n) ? '' : text.trim()); break;
    case 'milk': if (!e.milk) return no(); break;
    case 'dose': { const v = lgDoseHeard(text, r.dose); if (!v || v === 'y' && !r.dose) return no(); lgwApply(a, v); break; }
    case 'when': { const yes = lgYesNo(text), t = lgTime(lgL(), lgNorm(vozFix(text, LANG)), Date.now()); if (t.ts != null) lgwApply(a, String(Math.min(t.ts, Date.now()))); else if (/\b(agora|now|ahora|maintenant)\b/.test(n)) lgwApply(a, 'now'); else if (yes === true && !/^(nonum|start|end|part|half)$/.test(a.why)) lgwApply(a, 'y'); else return no(); break; }
    case 'pick': case 'kind': case 'whom': { const yes = lgYesNo(text); const pick = lgwPickHeard(a, text); if (pick) lgwApply(a, pick); else if (yes != null) lgwApply(a, yes ? 'a' : 'b'); else return no(); break; }
  }
  if (a.group) for (const g of a.group) if (g.i !== a.i) lgwCopy(a.f, r, lgDraft[g.i]);
  lgwNext();
}
// Which of two values was said: the second option's words or number.
function lgwPickHeard(a, text) {
  const n = ' ' + lgNorm(vozFix(text, LANG)) + ' ', o = lgwLikely(a);
  for (const [v, l] of o) { const w = lgNorm(l).split(' ').filter(x => x.length > 1 && !/^(ml|min|kg|cm|c)$/.test(x)); if (w.length && w.every(x => n.includes(' ' + x + ' ') || n.includes(x))) return v; }
  return null;
}
// "sim" / "não", in the 4 languages.
function lgYesNo(text) {
  const n = lgNorm(text).replace(/[^a-z ]/g, ' ').trim();
  if (/^(?:eu |i |je |yo )?confirm(?:o|a|ado|ada|e|ed)?$/.test(n)) return true;
  if (/^(sim|s|yes|yeah|yep|si|oui|ok|okay|d accord|claro|certo|guarda|guardar|save|vale|exacto|exato|isso|correcto|correto)\b/.test(n)) return true;
  if (/^(nao|no|nope|non|negativo)\b/.test(n)) return false;
  return null;
}

// ---------- the confirmation sheet: every record, the words as heard (to fix and read again), "Percebi mal" ----------
// 38,0 or more in a baby under 3 months (or whose age is not known): who to call is on the sheet itself, before anything is saved (111)
const lgHot = r => !r._unk && r.k === 'temp' && r.c >= 38 && r.c <= 45;
function lgFever() { const a = typeof ageDays === 'function' ? ageDays() : null; return lgDraft.some(lgHot) && (a == null || a < 91) ? `<div class="alert red lgfever" role="alert"><b>Contacta já o pediatra ou o SNS 24 (808 24 24 24) / vai à urgência.</b>Uma temperatura de 38,0 °C ou mais num bebé com menos de 3 meses precisa de avaliação médica rápida.<div class="row"><a class="btn red" style="flex:1" href="tel:112">Ligar 112</a><a class="btn red" style="flex:1" href="tel:808242424">SNS 24 · 808 24 24 24</a></div></div>` : ''; }
function lgAlsoCard() { const d = lgAlso; if (!d || typeof remSay !== 'function') return ''; if (d.del) return `<label class="card lgalso"><input type="checkbox" id="lgalso"${d.off ? '' : ' checked'}><span><b data-notr>${esc(tx('Apagar o lembrete: {a}', { a: d.name || tr('Medicação') }))}</b></span></label>`; const w = d.type === 'cada' ? remSay(d) : d.type === 'horas' ? remSay({ ...d, hs: d.hs.filter(Boolean) }) : remWhen(new Date(d.dt).getTime(), Date.now(), dur(new Date(d.dt).getTime() - Date.now())); return `<label class="card lgalso"><input type="checkbox" id="lgalso"${d.off ? '' : ' checked'}><span><b data-notr>${esc(tx('Lembrar: {a}', { a: d.name || tr('Medicação') }))}</b><small data-t>${esc(w)}</small></span></label>`; }
function lgAlsoSave() { const d = lgAlso; lgAlso = null; if (!d || d.off || VIEWER()) return; if (d.del) { const r = recs.get(d.id); if (r && !r.x) { put({ ...r, x: 1 }); toast('Lembrete apagado', r.id, 'del'); } return; } remD = { hs: [''], ...d, isNew: true }; delete remD.off; const n = recs.size; remSave(); if (recs.size === n && remD) remSheet(); }
document.addEventListener('change', e => { if (e.target.id === 'lgalso' && lgAlso) lgAlso.off = !e.target.checked; });
function lgSheet() {
  if (!lgDraft.length && lgCtx && mdMissing().length) { mdGate(); return; } // no record at all, but a medicine was named
  if (!lgDraft.length) { document.body.classList.remove('open'); if (lgCtx && lgCtx.text && typeof wyPick === 'function' && !lgCtx.edited && !lgHands() && !(lgCtx.voice && !/\d/.test(lgNorm(vozFix(lgCtx.text, LANG))) && piAside(lgCtx.text) /* only talk, and known as such: nothing to tap */)) { lgDraft = [{ k: 'note', ts: Date.now(), text: lgCtx.text, _unk: 1, _cs: [] }]; return lgSheet(); } if (lgCtx && lgCtx.text) toast('Não percebi nenhum registo'); return; } // (never a dead end: the kinds to tap, 111)
  // "Não percebi: …": a part of what was said that is not a record for sure; never saved unless turned into one
  const t = lgCtx && lgCtx.text || '', n = lgDraft.filter(r => !r._unk).length, talk = !!(lgCtx && lgCtx.talk), tq = talk || lgCtx && lgCtx.tq ? lgTalkAsks() : [];
  const row = (r, i) => { if (r._unk) return `<div class="lgrow lgunk${lgHue(r)}" style="--c:var(--note)"><span class="d">${ic('note')}</span><div class="b"><b data-notr>${esc(tx('Não percebi: «{a}»', { a: r.text }))}</b><span>${lgDayLabel(r.ts)}</span></div><button class="btn sm" data-a="lgunk" data-v="${i}">Registar</button><button class="x" data-a="lgdel" data-v="${i}" aria-label="Remover">×</button></div>`;
    const [a, b] = lgNoStart(r) ? [tr('Acordou'), ''] : describe(r.k === 'med' ? mdShow(r) : r), hq = [r._dq ? tr('Falta a dose. Confirma antes de guardar') : '', r._hq ? tx(LG_WHY[r._hq.why] || LG_WHY.nonum, { a: r._hq.why === 'nonum' ? tr('agora') : hm(r._upd ? r.end : r.ts) }) : '', r._hv ? (r._hv.f === 'nano' ? tr('Só a compreensão avançada encontrou este registo: confirma') : r._hv.f === 'off' ? tr('Ouvido sem internet: confirma') : r._hv.f === 'num' ? tr('Não ouvi bem o número: confirma') : r._hv.f === 'pick' ? tr('As duas leituras não concordam: confirma') : r._hv.f === 'dup' ? tr('Pode ser o mesmo registo que o outro a amarelo: se for, apaga um') : r._hv.f === 'which' ? tr('Este valor é de qual registo? Confirma') : r._hv.f === 'med' ? tr('Isto pode ser um medicamento, e não leite: confirma') : r._hv.f === 'alt' ? tr('Pode ser mais um registo: se não for, apaga') : r._hv.f === 'word' ? '' : tx('Valor deduzido do que ouvi: confirma {a}', { a: r._hv.f === 'each' ? tx('{a} minutos cada', { a: r._hv.v }) : r._hv.v + ' ml' })) : '', typeof msNote === 'function' ? msNote(r) : '', r._way ? tr(r._way === 1 ? 'Aprendi contigo a ler assim esta frase' : 'Sugestão: foi o que escolheste da última vez') : ''].filter(Boolean).join(' · ');
    return `<div class="lgrow${r._hq ? ' lghq' : hq ? ' lghv' : ''}${lgHue(r)}" style="--c:var(--${r.k === 'growth' ? 'nappy' : r.k})"><span class="d">${r.k === 'growth' ? ic('growth') : icR(r)}</span><button class="b" data-a="lgedit" data-v="${i}" aria-label="Corrigir"><b data-t>${esc(r._upd ? tr('Acordou') : a)}</b>${b ? `<span data-t>${esc(b)}</span>` : ''}<span>${lgDayLabel(r._upd ? r.end : r.ts)}</span>${hq ? `<small class="lgwhy">${esc(hq)}</small>` : ''}</button><input type="time" data-lgt="${i}" value="${hm(r._upd ? r.end : r.ts)}" aria-label="Hora"><button class="x" data-a="lgdel" data-v="${i}" aria-label="Remover">×</button></div>`; };
  const u = lgDraft.length - n, over = mdOverNow(); // (what was said and is in no record: rede.js)
  openSheet(`<h3>${!n ? 'Não percebi nenhum registo' : talk ? 'Confirma o que percebi' : n === 1 ? 'Percebi 1 registo' : `Percebi ${n} registos`}<button class="btn sm" data-a="close">Cancelar</button></h3>
    ${talk && n ? `<p class="lgsum" data-t>${esc(lgSummary())}</p>` : ''}
    ${u ? `<p class="mute lgunkn" style="margin-top:0">${u === 1 ? '1 parte ficou por perceber' : tx('{n} partes ficaram por perceber', { n: u })}</p>` : ''}
    ${t ? `<div class="lghd"><div class="lgheard" data-notr aria-label="O que foi dito">${lgHeard(t)}</div><button class="btn sm" data-a="lgedtx">Corrigir o texto</button></div><div class="lgtx" hidden><textarea id="lgtext" rows="${t.length > 200 ? 6 : 2}" maxlength="6000" aria-label="O que foi dito" data-notr>${esc(t)}</textarea><button class="btn sm" data-a="lgreread">Voltar a ler</button></div>` : ''}
    ${typeof vaDone === 'function' && VT && VT.with === lgCtx && (vaDone().length || VT.qs.length) ? '<div class="card" id="valive"></div>' : ''}
    ${mdOverCard(over)}
    <div class="card menu lgl">${lgDraft.map(row).join('')}</div>
    ${typeof wyPick === 'function' && !talk && lgCtx && (!n || lgCtx.pick || lgDraft[0]._way === 2) && !lgDraft.some(r => r.k === 'med') ? wyPick() : ''}
    ${lgFever()}${mdSheetCard()}${lgAlsoCard()}
    ${tq.length ? `<div class="card lgq"><b class="lgqh">${tq.length === 1 ? 'Falta saber uma coisa' : tx('Falta saber {n} coisas', { n: tq.length })}</b>${tq.map(a => `<div class="lgqi"><p data-t>${esc(tr(lgwQ(a)))}${lgDraft.length > 1 && !a.group ? ` <small class="mute">· ${esc(lgLine(lgDraft[a.i]))}</small>` : ''}</p><div class="row lgwopts">${lgwLikely(a).map(([v, l]) => `<button class="btn sm" data-a="lgtq" data-v="${esc(lgwKey(a) + '|' + v)}">${esc(String(l))}</button>`).join('')}${a.group ? `<button class="btn sm" data-a="lgtqsplit" data-v="${esc(a.f + ':' + a.kind)}">Escolher em separado</button>` : ''}</div></div>`).join('')}</div>` : ''}
    ${n ? `<button class="btn pri wide" data-a="lgsave">${n === 1 ? 'Guardar' : `Guardar ${n} registos`}</button>` : ''}
    <div class="row lgfoot"><small class="mute">${n ? 'Toca num registo para o corrigir. Confirma as horas.' : 'Toca em Registar para dizer o que foi.'}</small>${n && typeof VC_ON === 'function' && VC_ON() && lgCtx && lgCtx.voice ? '<button class="btn sm" data-a="vfmic">Corrigir a falar</button> ' : ''}<button class="btn sm" data-a="lgwrong">Percebi mal</button></div>`);
  if (!n && typeof wyFail === 'function' && lgCtx && !lgCtx.failed) { lgCtx.failed = 1; wyFail(lgCtx.shown || lgCtx.text); }
  if ($('#valive')) vaDraw();
  if (lgHands()) {
    const said = (!n ? tr('Não percebi nenhum registo') + '. ' : '') + lgDraft.map(r => r._unk ? tx('Não percebi: «{a}»', { a: r.text }) : r._upd ? tr('Acordou') + ' ' + tx('às {a}', { a: hm(r.end) }) : lgSpoken(r) + (r._hv && r._hv.f === 'med' ? '. ' + tr('Isto pode ser um medicamento, e não leite: confirma') : '')).join('. ') + (over.length ? '. ' + mdOverText(over) : '') + (n ? '. ' + tr('Guardo?') : '');
    lgSay(said).then(() => { if (!n || !lgDraft.length || !document.body.classList.contains('open') || !$('#sheet [data-a="lgsave"]')) return; micStart({ btn: null, input: null, quiet: true, onEnd: lgHandsEnd }); });
  }
}
// Mãos livres: what is said after "Guardo?". "É leite" answers the warning about a medicine and the question is asked again; what is not
// understood is said, never left in silence as if it had been saved
function lgHandsEnd(text) {
  const n = lgNorm(text || '').replace(/['’]/g, ' ').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim(), Q = lgDraft.filter(r => r._hv && r._hv.f === 'med');
  if (Q.length && /^(?:sim |yes |si |oui )?(?:(?:e|foi|era|es|fue|it is|it s|it was|c est|c etait) )?(?:so |mesmo |just |solo )?(?:d[eou] |o |du |la )?(?:leite|leche|milk|lait)(?: mesmo)?$/.test(n)) { for (const r of Q) delete r._hv; lgSheet(); return; }
  if (typeof vfAnswer === 'function' && vfAnswer(text || '')) return;
  const y = lgYesNo(text || ''); if (y === true && $('#sheet [data-a="lgsave"]')) return EXTRA_ACTIONS.lgsave();
  if (y === false || n) { const m = tr('Não guardei. Corrige e toca em Guardar.'); toast(m); if (y == null) lgSay(m); }
}
// The words as heard, whole, at the top of the confirmation: each part in the colour of the record it made (the same
// colour marks the record's row); words that made nothing stay plain. The words are matched to what was heard, in order.
const LG_HUES = 6;
function lgHue(r) { const k = lgDraft.indexOf(r); return k < 0 || !r._cs ? '' : ` lghue lgh${k % LG_HUES}`; }
function lgHeard(t) {
  const W = lgCtx && lgCtx.words, toks = String(t).split(/(\s+)/), nw = x => lgNorm(x).replace(/[^a-z0-9]/g, '');
  // words with other readings of the recogniser (hipoteses.js): underlined, a tap shows the others
  const nbm = lgCtx && lgCtx.nb && typeof nbMark === 'function' ? nbMark(toks, lgCtx.nb) : null;
  const one = (x, j) => nbm && nbm[j] >= 0 ? `<u class="nbw" data-a="nbalt" data-v="${nbm[j]}" role="button" tabindex="0">${esc(x)}</u>` : esc(x);
  if (!W) return toks.map(one).join('');
  const owner = new Map(); lgDraft.forEach((r, k) => (r._cs || []).forEach(ci => owner.has(ci) || owner.set(ci, k)));
  const col = new Array(toks.length).fill(-1); let p = 0;
  W.forEach((ws, ci) => { const k = owner.has(ci) ? owner.get(ci) : -1; for (const w of ws) { const f = nw(w); if (!f) continue;
    for (let j = p; j < Math.min(toks.length, p + 12); j += 1) { if (j % 2) continue; const g = nw(toks[j]); if (g && (g === f || g.length >= 4 && f.length >= 4 && (g.startsWith(f.slice(0, 4)) || f.startsWith(g.slice(0, 4))))) { col[j] = k; p = j + 1; break; } } } });
  // a word in between two of the same record is that record's too ("cento e vinte" for 120)
  for (let j = 0; j < toks.length; j += 2) if (col[j] < 0) { let a = j - 2, b = j + 2; while (a >= 0 && col[a] === -1 && j - a < 8) a -= 2; while (b < toks.length && col[b] === -1 && b - j < 8) b += 2; if (a >= 0 && b < toks.length && col[a] >= 0 && col[a] === col[b]) col[j] = col[a]; }
  let h = '', run = -1, buf = '';
  const flush = () => { if (buf) h += run >= 0 ? `<span class="lgh${run % LG_HUES}">${buf}</span>` : buf; buf = ''; };
  toks.forEach((x, j) => { if (j % 2) { const nx = col[j + 1]; if (run >= 0 && nx === run) buf += esc(x); else { flush(); run = -1; buf = esc(x); } return; } if (col[j] !== run) { flush(); run = col[j]; } buf += one(x, j); }); flush();
  return h;
}
// "Registar" on a part not understood: what it was. A note keeps the words; any other kind opens the usual form
// with nothing filled in that was not said ("Voltar" puts the part back as it was).
const LG_UNK_KINDS = [['note', 'Nota'], ['breast', 'Peito'], ['bottle', 'Biberão'], ['solid', 'Sólidos'], ['nappy', 'Fralda'], ['sleep', 'Sono'], ['tummy', 'Tempo de bruços'], ['pump', 'Extração'], ['med', 'Medicação'], ['temp', 'Temperatura'], ['growth', 'Crescimento'], ['sym', 'Sintoma']];
let lgUnkEd = null;
function lgUnkPick(i) {
  const u = lgDraft[i]; if (!u || !u._unk) return;
  openSheet(`<h3>O que foi?<button class="btn sm" data-a="lgback">Voltar</button></h3><p class="mute" style="margin-top:0" data-notr>«${esc(u.text)}»</p>
    <div class="row lgwopts">${LG_UNK_KINDS.filter(([k]) => k !== 'pump' || S().mods.pump !== false).map(([k, l]) => `<button class="btn" data-a="lgunkk" data-v="${i}:${k}">${l}</button>`).join('')}</div>`);
}
function lgUnkAs(i, k) {
  const u = lgDraft[i]; if (!u || !u._unk) return;
  const b = { ts: u.ts, _t: u._t }, F = { breast: { k: 'feed', m: 'breast', end: u.ts }, bottle: { k: 'feed', m: 'bottle' }, solid: { k: 'feed', m: 'solid' }, nappy: { k: 'nappy' }, sleep: { k: 'sleep' }, tummy: { k: 'tummy', end: u.ts }, pump: { k: 'pump' }, med: { k: 'med' }, temp: { k: 'temp' }, growth: { k: 'growth' } };
  if (lgCtx) lgCtx.edited = true;
  if (k === 'note' || k === 'sym') { lgDraft[i] = { ...b, k, text: u.text }; return lgSheet(); }
  if (!F[k]) return lgSheet();
  lgDraft[i] = { ...b, ...F[k] }; lgUnkEd = { i, orig: u }; lgEdit(i);
}

// Fixing one record of the draft: the usual form, and back to the confirmation. A change here counts as "percebi mal".
function lgEdit(i) {
  const r = lgDraft[i]; if (!r || r._upd) return;
  editSheet({ ...r, ...(r.k === 'med' ? { dose: mdChosen(r) } : {}), id: r.id || 'lg-draft' }, true); // (a dose that was only heard is never filled in)
  const sh = $('#sheet'), row = sh && sh.querySelector('[data-a="save"]');
  if (row) { row.dataset.a = 'lgeditok'; row.dataset.v = i; row.textContent = tr('Feito'); }
  const h = sh && sh.querySelector('h3'); if (h && h.firstChild) h.firstChild.textContent = tr('Corrigir') + ' ';
  const x = h && h.querySelector('[data-a="close"]'); if (x) { x.dataset.a = 'lgback'; x.textContent = tr('Voltar'); }
}
function lgReread() {
  const el = $('#lgtext'); if (!el) return; const v = el.value.trim(); if (!v) return el.focus();
  const was = lgCtx; lgBegin(v, false); if (was && was.talk) { lgCtx.text = v.slice(0, 6000); lgCtx.talk = true; } if (was) { lgCtx.heard = was.heard || was.text; lgCtx.engine = was.engine; lgCtx.nano = null; lgCtx.edited = true; lgCtx.nb = was.nb; lgCtx.sess = was.sess; lgCtx.shown = was.shown; lgCtx.lrnMade = was.lrnMade; lgCtx.wy = was.wy; } lgCtx.typed = true;
  const plan = lgPlan(v, Date.now(), lgCtx.talk ? { talk: true } : undefined); lgCtx.nlu = lgSnap(plan.recs); lgFlow(plan);
}
// "Percebi mal": what was said, how it was read and how it was fixed, kept on this phone only (Mais › Dados).
function lgMissSave(final) {
  if (!lgCtx) return;
  const L = LS.get('lgMiss', []);
  L.push({ t: lgCtx.t, lang: LANG, said: lgCtx.heard || lgCtx.text, text: lgCtx.text, engine: lgCtx.engine, nlu: lgCtx.nlu, nano: lgCtx.nano, asked: lgCtx.asked || [], fixed: final ? lgSnap(final) : null, exp: final ? lgMissExp(final) : null });
  LS.set('lgMiss', L.slice(-50));
}
// Every confirmation, put right or not, is kept on this phone as an example (at most 200): what was said, the text as
// confirmed and the records saved. Gemini Nano gets the closest ones; the lexicon learns the words put right.
const LG_EX_MAX = 200;
const lgExGet = () => typeof devGet === 'function' ? devGet('lgEx', []) : LS.get('lgEx', []);
function lgExSave(final) {
  // learning from the corrections is only in the test version for now (under /beta/)
  if (!lgCtx || !final || typeof TEST_ONLY !== 'function' || !TEST_ONLY()) return;
  const recs = lgMissExp(final); if (!recs.length) return;
  const L = lgExGet(); L.push({ t: Date.now(), lang: LANG, said: String(lgCtx.heard || lgCtx.text).slice(0, 1200), text: String(lgCtx.text).slice(0, 1200), fixed: !!(lgCtx.wrong || lgCtx.edited), recs });
  const out = L.slice(-LG_EX_MAX); if (typeof devSet === 'function') devSet('lgEx', out); else LS.set('lgEx', out);
}
// The examples closest to a text (most words in common, the corrected ones first when equal), for Gemini Nano.
function lgExamples(text, max) {
  const words = t => new Set(lgNorm(t).split(/[^a-z0-9]+/).filter(w => w.length >= 3)), W = words(text);
  return lgExGet().filter(x => !x.lang || x.lang.slice(0, 2) === String(LANG).slice(0, 2))
    .map(x => { const X = words(x.text); let c = 0; for (const w of X) if (W.has(w)) c++; return [c / Math.sqrt(X.size + 1) + (x.fixed ? 0.01 : 0), x]; })
    .filter(([c]) => c > 0).sort((a, b) => b[0] - a[0]).slice(0, max || 8).map(([, x]) => ({ text: x.text.slice(0, 300), records: x.recs.slice(0, 8) }));
}
// the fixed records in the test format of tests/voz (FORMATO.md), so a real failure becomes a permanent test
function lgMissExp(rs) {
  rs = rs.filter(r => !r._unk);
  const at = ts => { const d = new Date(ts); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); }, mins = r => r.end > r.ts ? Math.round((r.end - r.ts) / 60e3) : undefined;
  return rs.map(r => {
    let o;
    if (r._upd) return { t: 'woke', at: at(r.end || r.ts) };
    if (r.k === 'feed') o = r.m === 'bottle' ? { t: 'bottle', ml: r.ml, milk: r.milk } : r.m === 'solid' ? { t: 'solid', food: r.food } : (() => { const l = r.lm || 0, rr = r.rm || 0, m = Math.round(l + rr) || mins(r); return { t: 'breast', side: l > 0 && rr > 0 ? 'B' : l > 0 ? 'L' : rr > 0 ? 'R' : r.s0 && r.s1 && r.s0 !== r.s1 ? 'B' : r.s1 || r.s0 || undefined, min: m || undefined }; })();
    else if (r.k === 'nappy') o = { t: 'nappy', wet: r.w ? true : undefined, dirty: r.d ? true : undefined, color: r.col || undefined, cons: r.cons || undefined };
    else if (r.k === 'sleep' || r.k === 'tummy') o = { t: r.k, min: mins(r) };
    else if (r.k === 'pump') o = { t: 'pump', ml: r.ml, side: r.side, min: r.dur };
    else if (r.k === 'temp') o = { t: 'temp', c: r.c };
    else if (r.k === 'med') o = { t: 'med', med: r.name, dose: r.dose };
    else if (r.k === 'growth') o = r.kg != null ? { t: 'weight', kg: r.kg } : { t: 'height', cm: r.cm };
    else o = { t: r.k === 'sym' ? 'symptom' : r.k };
    if (r.ts) o.at = at(r.ts);
    for (const k in o) if (o[k] == null || o[k] === '') delete o[k];
    return o;
  });
}
function lgMissText() {
  const K = { feed: 'f', nappy: 'n', sleep: 's', pump: 'p', med: 'm', temp: 't', growth: 'g', note: 'nota', sym: 'sint', tummy: 'b' };
  const brief = rs => (rs || []).map(r => { const o = { k: K[r.k] || r.k }; for (const f of ['m', 'ml', 'milk', 'lm', 'rm', 's1', 'w', 'd', 'col', 'cons', 'c', 'dose', 'kg', 'cm', 'dur', 'side', 'g']) if (r[f] != null && r[f] !== '') o[f] = r[f]; if (r.ts) o.h = hm(r.ts); if (r.end && r.end !== r.ts) o.fim = hm(r.end); if (r.k === 'feed' && r.m === 'solid' && r.food) o.food = r.food; return JSON.stringify(o); }).join(' ');
  return LS.get('lgMiss', []).map(x => [`${dmy(x.t)} ${hm(x.t)} · ${x.lang} · ${x.engine}`, `dito: "${x.said}"`, x.text !== x.said ? `corrigido: "${x.text}"` : '', `regras: ${brief(x.nlu)}`, x.nano ? `nano: ${brief(x.nano)}` : '', x.asked && x.asked.length ? `respostas: ${x.asked.map(a => a.f + '=' + a.v).join(', ')}` : '', x.fixed ? `final: ${brief(x.fixed)}` : '', x.exp ? JSON.stringify({ l: x.lang, f: x.said, e: x.exp, h: new Date(x.t).getHours() * 60 + new Date(x.t).getMinutes() }) : ''].filter(Boolean).join('\n')).join('\n\n');
}

// ---------- reading aloud, for "mãos livres" ----------
// Android's own voice in the APK (the WebView has none), the browser's elsewhere. Resolves when it has finished.
const ttsBridge = () => { const c = window.Capacitor; return !!(c && typeof c.nativePromise === 'function' && Array.isArray(c.PluginHeaders) && c.PluginHeaders.some(p => p.name === 'Tts')); };
function lgSay(text) {
  text = String(text || '').replace(/\s·\s/g, ', ').slice(0, 400);
  if (window.__ttsLog) window.__ttsLog.push(text);
  const lang = (typeof ASK_VOICE === 'object' && ASK_VOICE[LANG]) || 'pt-PT';
  const cap = new Promise(res => setTimeout(res, 1500 + text.length * 90)); // never wait forever
  if (ttsBridge()) return Promise.race([cxNat('Tts', 'speak', window.Capacitor.nativePromise('Tts', 'speak', { text, lang })).catch(() => { }), cap]);
  if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return Promise.resolve();
  return Promise.race([new Promise(res => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = 1; u.onend = u.onerror = () => res(); speechSynthesis.speak(u); } catch (e) { res(); } }), cap]);
}

function lgBar() {
  const el = $('#lbar'); if (!el) return;
  const show = !!me && !VIEWER();
  el.hidden = !show; document.body.classList.toggle('haslbar', show);
  if (show && !el.firstChild) { el.innerHTML = `<input type="text" id="lgin" enterkeyhint="send" autocomplete="off" maxlength="600" placeholder="${ASK_ON() ? 'Escreve, fala ou pergunta' : 'Escreve ou fala o que aconteceu'}" aria-label="${ASK_ON() ? 'Escreve, fala ou pergunta' : 'Escreve ou fala o que aconteceu'}"><button data-a="lgmic" class="mic" aria-label="Falar">${ic('mic')}</button><button data-a="lgsend" class="send" aria-label="Enviar">${ic('check')}</button>`; trDom(el); const keep = sessionStorage.getItem('lginKeep'); if (keep) { sessionStorage.removeItem('lginKeep'); el.querySelector('#lgin').value = keep; } }
}
// What is saved: the record as the app keeps it, without the working marks (_t, _nano, ...).
const lgClean = r => { const o = {}; for (const k in r) if (k[0] !== '_') o[k] = r[k]; return o; };
Object.assign(EXTRA_ACTIONS, {
  lgsend() { const el = $('#lgin'); if (!el) return; const v = el.value; if (!v.trim()) return el.focus(); el.value = ''; el.blur(); lgSubmit(v); },
  lgdel(d) { const g = lgDraft[+d.v]; if (g && g.k === 'med' && lgCtx) lgCtx.mdNo = [...(lgCtx.mdNo || []), '', ...mdNames().list.filter(m => mdIs(g, m)).map(m => m.key)]; lgDraft.splice(+d.v, 1); if (lgCtx) lgCtx.edited = true; lgSheet(); },
  lgedit(d) { lgEdit(+d.v); },
  lgeditok(d) {
    readDraft(); const i = +d.v, r = { ...draft }; draft = null;
    if (r.k === 'feed' && r.m === 'bottle' && r.ml != null && !(r.ml > 0)) return toast('Indica a quantidade em ml');
    if (r.k === 'temp' && !(r.c >= 30 && r.c <= 45)) return toast('Temperatura fora do intervalo (30 a 45 °C)');
    if (r.end && r.ts && r.end < r.ts) return toast('O fim tem de ser depois do início');
    if (r.k === 'growth') { draft = r; if (typeof msForm === 'function' && msForm(r._ms && r[r._ms.f] === r._ms.v ? { ...r, [r._ms.f]: 0 } : r, () => EXTRA_ACTIONS.lgeditok(d))) return; draft = null; if (typeof msForm === 'function') r._msok = { ...(r._msok || {}), ...msSure }; }
    if (r.id === 'lg-draft') delete r.id;
    if (r.k === 'med') { if (r.dose) { delete r._dq; r._mdman = r.dose; } else if (!r._mdman && (lgDraft[i] || {}).dose) r.dose = lgDraft[i].dose; else delete r._mdman; } // (written by the person; left empty, what was heard waits for the confirmation)
    r._t = 1; lgDraft[i] = r; lgUnkEd = null; if (lgCtx) lgCtx.edited = true; lgSheet();
  },
  lgreread() { lgReread(); },
  lgedtx() { const h = $('#sheet .lghd'), x = $('#sheet .lgtx'); if (h) h.hidden = true; if (x) { x.hidden = false; const el = $('#lgtext'); if (el) el.focus(); } },
  lgback() { draft = null; if (lgUnkEd) { lgDraft[lgUnkEd.i] = lgUnkEd.orig; lgUnkEd = null; } lgSheet(); },
  lgunk(d) { lgUnkPick(+d.v); },
  lgunkk(d) { const [i, k] = String(d.v).split(':'); lgUnkAs(+i, k); },
  lgwrong() { if (!lgCtx) return; lgCtx.wrong = true; if (typeof wyPick === 'function' && !lgCtx.talk && !lgCtx.pick && lgDraft.length === 1 && lgDraft[0].k !== 'med') { lgCtx.pick = true; lgSheet(); } const b = $('#sheet [data-a="lgwrong"]'); if (b) { b.disabled = true; b.textContent = tr('Obrigado'); } toast('Corrige o que estiver mal e guarda. Fica anotado neste telemóvel.'); },
  lgsave() {
    if (micCur) { micLast = null; micCur.stop('Guardar'); }
    if (mdGate()) return; if (typeof msGate === 'function' && msGate()) return; // a weight in grams or an impossible size is asked about (medidas.js) // (rede.js) a medicine is never saved without its own confirmation
    if (lgCtx && (lgCtx.wrong || lgCtx.edited)) { lgMissSave(lgDraft); if (lgCtx.wrong && typeof wyFail === 'function') wyFail(lgCtx.shown || lgCtx.text); } try { if (typeof wyCommit === 'function') wyCommit(lgDraft); } catch (e) { micLog('error', 'modos: ' + e.message); }
    try { lgExSave(lgDraft); } catch (e) { }
    try { if (lgCtx && lgCtx.shown && typeof lrnCommit === 'function') lrnCommit(lgCtx.shown, lgCtx.text, lgCtx); } catch (e) { }
    const ids = []; for (const r of lgDraft) { if (r._unk) continue; let o = lgClean(r); delete o._upd; lgSy(o); if (lgNoStart(o)) o = { k: 'note', ts: o.end, text: tr('Acordou') }; /* no start known: what was said, never a sleep of zero minutes (T-19) */ if (!o.id) o.id = r._sid || (r._sid = newId()); /* (the same record when saving is tried again) */ if (o.k === 'feed' && !o.m) { o.k = 'note'; o.text = tr('Refeição'); } try { put(remWhich(o)); } catch (e) { toast('Não ficou guardado. Tenta outra vez.'); throw e; } ids.push(o.id); }
    if (typeof vaLater === 'function' && VT && VT.with === lgCtx) vaLater();
    const n = ids.length, k0 = lgDraft.find(r => !r._unk), k = k0 && k0.k; if (!n) return; lgDraft = []; lgCtx = null; document.body.classList.remove('open'); haptic(); if (k) celebrate(k); render();
    if (lgAlso) { LS.set('lgLast', ids); lgAlsoSave(); return remAskWhich(); } LS.set('lgLast', ids); if (Date.now() - fullAt < 1500) return toast(''); const el = $('#toast'); el.innerHTML = `<span>${esc(n === 1 ? '1 registo guardado' : n + ' registos guardados')}</span><button data-a="lgundo">Anular</button>`; trDom(el); el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 7000); remAskWhich();
  },
  lgundo() { for (const id of LS.get('lgLast', [])) { undoRec(id); } LS.set('lgLast', []); toast('Anulado'); render(); },
  lgmic() {
    const el = $('#lgin'), bar = $('#lbar');
    // one tap, then talk as long as needed (conversa.js); the text typed so far is kept in the box
    if (typeof cvOpen === 'function') return cvOpen();
    micStart({ btn: bar && bar.querySelector('.mic'), box: bar, input: el, onEnd(text) { if (text && text.trim()) { el.value = ''; lgSubmit(text, true); } } });
  },
  // a question on the confirmation of a long talk: answered, and the sheet again (at most 3 in all)
  lgtq(d) {
    const T = lgCtx && lgCtx.tq; if (!T) return; const v = String(d.v), k = v.slice(0, v.indexOf('|')), val = v.slice(v.indexOf('|') + 1), a = T.asks.find(x => lgwKey(x) === k) || lgTalkAsks().find(x => x.group && lgwKey(x) === k); if (!a) return;
    lgwApply(a, val); for (const x of a.group || [a]) T.seen.add(lgwKey(x)); T.n++; const r = lgDraft[a.i]; if (r && r._hv && r._hv.f === 'pick' && /^(pick|kind)$/.test(a.f)) delete r._hv; lgSheet();
  },
  // a grouped question: one question per record instead
  lgtqsplit(d) { const T = lgCtx && lgCtx.tq; if (!T) return; T.split = { ...(T.split || {}), [d.v]: 1 }; lgSheet(); },
  lgwsplit() { if (!lgW || !lgW.cur || !lgW.cur.group) return; const a = lgW.cur; lgW.split = { ...(lgW.split || {}), [a.f + ':' + a.kind]: 1 }; for (const x of a.group) lgW.seen.delete(lgwKey(x)); lgW.n--; lgwNext(); },
  lgwans(d) { if (!lgW || !lgW.cur) return; lgwApply(lgW.cur, d.v); lgwNext(); },
  lgwtime() { const el = $('#lgwtime'); if (!lgW || !lgW.cur || !el || !/^\d\d:\d\d$/.test(el.value)) return el && el.focus(); lgwApply(lgW.cur, 't:' + el.value); lgwNext(); },
  lgwskip() { if (!lgW || !lgW.cur) return; const t = $('#lgwtext'); if (t && t.value.trim()) lgwApply(lgW.cur, t.value.trim()); lgwNext(); },
  // "Guardar já": no more questions, straight to the confirmation (still nothing saved)
  lgwsave() { if (!lgW) return; const t = $('#lgwtext'); if (t && t.value.trim() && lgW.cur) lgwApply(lgW.cur, t.value.trim()); if (micCur) { micLast = null; micCur.stop('Guardar'); } lgW = null; lgwTry(lgSheet); },
  lgwmic() {
    if (!lgW || !lgW.cur) return;
    const a = lgW.cur, heard = $('#sheet .lgwheard');
    micStart({ btn: $('#sheet [data-a="lgwmic"]'), input: $('#lgwtext'), quiet: true, onText(t) { if (heard) heard.textContent = t; }, onEnd(text) { if (text && text.trim() && lgW && lgW.cur === a) lgwHear(text); } });
  },
  lgmisses() {
    const t = lgMissText();
    openSheet(`<h3>Registos mal percebidos<button class="btn sm" data-a="close">Fechar</button></h3><p class="mute">${t ? 'Este texto só sai do telemóvel se o copiares e o colares noutro lado.' : 'Ainda não marcaste nenhum registo.'}</p>${t ? `<textarea id="missx" readonly rows="10" data-notr>${esc(t)}</textarea><div class="row" style="margin-top:.6rem"><button class="btn pri" style="flex:1" data-a="misscopy">Copiar</button><button class="btn" data-a="lgmissclear">Apagar lista</button></div>` : ''}`);
  },
  lgmissclear() { LS.set('lgMiss', []); closeSheet(); toast('Lista apagada'); render(true); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'lgin') { e.preventDefault(); EXTRA_ACTIONS.lgsend(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'lgwtext' && lgW && lgW.cur) { e.preventDefault(); const v = e.target.value.trim(); if (v) { lgwApply(lgW.cur, v); lgwNext(); } } });
document.addEventListener('change', e => { const i = e.target.dataset && e.target.dataset.lgt; if (i == null) return; const r = lgDraft[+i], m = /^(\d\d):(\d\d)$/.exec(e.target.value); if (!r || !m) return; const key = r._upd ? 'end' : 'ts', on = r[key]; let t = lgMk(on, 0, +m[1], +m[2], Date.now()); if (t > Date.now() + 5 * 60e3) t = lgMk(on, -1, +m[1], +m[2]); const len = r.end != null && !r._upd ? r.end - r.ts : null; r[key] = t; r._t = 1; delete r._hq; if (len != null) r.end = Math.min(t + len, Date.now()); if (lgCtx) lgCtx.edited = true; lgSheet(); });
