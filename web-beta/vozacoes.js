'use strict';
// ---------- every action of the app, by voice ----------
// (contract: docs/107-CONTRATO.md)
/* Part 1: timers. "Põe um timer para o peito" starts counting as soon as it is understood, also in the middle of a
   recording, from the moment the person began to say it, and never twice.

   When a request heard halfway is acted on (vaLive). The words of a partial result change, so a request waits until:
     - at least two more words that are not part of it were heard after it ("para o" may still be going to say what it is for); or
     - the session of the recogniser ended (a pause); or
     - its words have not changed for VA_CALM ms, or VA_CALM0 ms when it does not say what it is for: the kind mostly comes next.
   The whole text is read again every time, always from the same starting point, and compared with what was already done:
   the same request is never done twice, and one whose words changed ("para o peito… não, para o sono") puts right the timer
   it began, with the same start. What was done and is no longer in the text stays, in sight and with "Anular".

   vaRead is pure (text in, requests out). Nothing here is a request unless it is said as one: "mamou dez minutos" and "dormiu
   das 2 às 5" are reports and go on to be logged as always, and so does every word that is not part of a request. */
const VA_CALM = 900, VA_CALM0 = 1800, VA_WORD = 350; // VA_WORD: how long a word takes to say
const vaFold = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const vaLc = () => { const l = typeof LANG === 'string' ? LANG : 'pt'; return l === 'pt-BR' ? 'pt' : VA_W[l] ? l : 'pt'; };

// The words of each language, without accents and with apostrophes and hyphens as spaces. Patterns of whole words.
const VA_W = {
  pt: {
    st: '(?:comeca|comecar|comece|inicia|iniciar|inicie)(?: (?:agora|ja))?', T: '(?:timer|taimer|temporizador|cronometro|contador|cronografo)',
    vb: '(?:poe|ponha|ponham|por|mete|meter|meta|bota|botar|coloca|colocar|coloque|liga|ligar|ligue|inicia|iniciar|inicie|comeca|comecar|comece|arranca|arrancar|abre|abrir|abra|cria|criar|ativa|activa|ativar|faz|fazer|da|dar|quero|queria|gostava de|preciso de|lanca|usa|usar)(?: (?:me|nos|la|lhe|ai|ja|agora|so))*',
    ct: '(?:(?:ja )?a (?:contar|correr|funcionar)(?: o tempo)?|o tempo a (?:contar|correr))', ct0: '(?:conta|contar|conte)(?: (?:me|la|ai))? o tempo|(?:comeca|comecar|comece|vai)(?: ja)? a (?:contar|cronometrar)(?: o tempo)?|cronometra|cronometrar|cronometre',
    K: { pump: '(?:tirar|tira|extrair|ordenhar|bombear)(?: o)?(?: meu)? leite|extracao(?: de leite)?|(?:a )?bomba(?: de leite)?|bombinha|ordenha|ordenhar', bottle: 'biberao|biberoes|biberon|mamadeira|dar (?:o|um) biberao', tummy: 'brucos|(?:de )?barriga para baixo|(?:de )?barriguinha para baixo', sleep: 'sono|soninho|sesta|sestinha|soneca|dormir|adormecer|nanar|dormida', breast: 'dar(?: lhe)?(?: de)? (?:mamar|mama|maminha|peito)|peitos?|peitinho|mamas?|maminhas?|mamadas?|mamar|amamentar|amamentacao|seios?' },
    S: { B: '(?:os )?dois lados|(?:as )?duas mamas|(?:os )?dois peitos|(?:os )?dois ao mesmo tempo|ambos(?: os lados)?|ambas', L: 'esquerd[oa]|esquerdinha', R: 'direit[oa]|direitinha' },
    link: 'para|pra|pro|pras|pros|de|do|da|dos|das|no|na|nos|nas|ao|aos|a|o|as|os|com|um|uma|que|lado|bebe|menin[oa]|dele|dela|este|esta|esse|essa|tempo|leite materno|e(?= (?:do|da|de|para|pra) (?:lado|mama|peito))',
    fill: 'por favor|se faz favor|faz favor|fachavor|obrigad[oa]|agora|agora mesmo|ja|ai|la|entao|pronto|ok|okay|sim|olha|olhe|ora|ora bem|vamos la|bem|bom|hum|hmm|ah|eh|ahn|uh|pa|tipo|portanto|assim|so|outra vez|de novo|tambem|vamos|pode ser|um bocadinho|um bocado|um pouco|um pouquinho',
    subj: 'ele|ela|(?:o|a) (?:bebe|menin[oa]|pequen[oa]|miud[oa]|nosso|nossa)|agora|hoje(?= vai agora)|e que|eu|nos',
    neg: '(?:nao|nunca|sem|ja nao|evita|esqueci me de|esquecemo nos de|esqueci de|esqueceu se de|nem|escusas de|como|quando|se|antes de|depois de)(?: (?:me|te|lhe|se|posso|podes|consigo|e que))*',
    corr: 'nao espera|nao|alias|ou melhor|quer dizer|quero dizer|digo|afinal|desculpa|enganei me|perdao|corrijo|espera', back: '(?:esquece|cancela|deixa(?: estar| la)?|nao e preciso|ja nao e preciso|nao quero|para com isso)(?: (?:o|esse|isso))?',
    and: 'e depois|e entao|e agora|e|depois(?! d[eoa]s? | $)|mas|e tambem|entretanto', other: '(?:outro|outra|um|mais um)(?= (?:para|pra|pro|de|do|da) )',
    int: { breast: '(?:vou|vamos)(?: agora)? (?:lhe )?dar(?: lhe)?(?: agora)?(?: de| a)? (?:mamar|mama|maminha|peito)|(?:vou|vamos)(?: agora)? amamentar(?: l?[oa])?|vai(?: agora| comecar a)? mamar|vamos(?: agora)? mamar', pump: '(?:vou|vamos)(?: agora| comecar a)? (?:tirar|extrair|bombear|ordenhar)(?: o| um)?(?: meu)?(?: bocadinho de| pouco de)?(?: leite)?', sleep: 'vai(?: agora)? (?:dormir|adormecer|nanar|fazer (?:a|uma|oo) ?(?:sesta|soneca)?|para (?:a sesta|a caminha|o berco))|(?:vou|vamos)(?: agora)? (?:por?|deitar|deita|adormecer|adormece|meter|mete)(?: l?[oa])?(?: (?:o|a) (?:bebe|menin[oa]))?(?: a (?:dormir|nanar|fazer a sesta)| na (?:cama|caminha)| no berco)', tummy: '(?:vou|vamos)(?: agora)? (?:por?|virar?|meter?|deitar?)(?: l?[oa])?(?: (?:o|a) (?:bebe|menin[oa]))? (?:de brucos|de barriga para baixo)|vai(?: agora)? (?:ficar|estar)(?: agora)? (?:de brucos|de barriga para baixo)|(?:vou|vamos|vai)(?: agora)? fazer(?: o)?(?: tempo de)? brucos' },
    bad: /^(?:vou|vamos)(?: agora)? (?:deitar?|adormecer?|por?|meter?)(?: l?[oa])?$|(?:tirar|extrair)(?: o| um)?(?: meu)?$/,
    sw: '(?:(?:troca|trocar|muda|mudar|passa|passar|mudou|trocou|passou|troquei|mudei|virou|vira|virei|passei)(?: (?:o|a|lhe|me|agora|se))?(?: (?:de|para|pra|pro|ao|do))?(?: (?:o|a))?|agora(?: e)?(?: (?:do|da|no|na|o|a|ao|para a|para o))?|(?:e )?(?:o|do|no|na|para o))',
    sw2: '(?:(?:outr[oa] )?(?:lado|mama|maminha|peito|seio)|outr[oa])', sw1: '(?:lado|mama|maminha|peito|seio)', to: 'para (?:o|a)(?: (?:lado|mama|peito))?',
    pause: '(?:(?:poe|por|mete|meter|coloca|fica|ficou)(?: (?:o|a|em|na))?(?: @T)?(?: (?:em|na))? pausa|(?:faz|fazer|fazemos|vamos fazer|fizemos)(?: (?:uma|a))? pausa|pausa|pausar|pause|interrompe|interromper|suspende|suspender)', resume: '(?:(?:podes|pode|vamos) )?(?:continua|continuar|continue|retoma|retomar|retome|recomeca|recomecar|recomece|voltou|volta|voltar|volte|voltamos)(?: a (?:contar|mamar))?|(?:tira|sai|tirar)(?: (?:a|da|de|o|@T))* pausa',
    stop: '(?:ja )?(?:(?:podes|pode) )?(?:para|parar|pare|parou|parei|paramos|termina|terminar|termine|terminou|acaba|acabar|acabe|acabou|acabamos|desliga|desligar|fecha|deixou|stop|fim|finaliza|finalizar|encerra)', save: '(?:guarda|guardar|guarde|grava|gravar|salva|salvar)', and2: '(?: e)? (?:guarda|guardar|grava|salva)(?: tudo)?', toside: /^para$/,
    cancel: '(?:cancela|cancelar|cancele|apaga|apagar|apague|anula|anular|esquece|elimina|eliminar|descarta|deita fora|tira|remove)(?: (?:o|a|este|esse|isso|lo|la))?',
    query: '(?:e )?(?:ha )?(?:ja )?quanto tempo(?: e que)?(?: ja)?(?: (?:passou|leva|vai|tem|dura|esta|estamos|vamos|conta|marca|comecou|corre|correu))*(?: a contar)?|quanto (?:marca|vai|leva)(?=(?: (?:o|a))? @T)|quantos minutos(?: ja)? (?:passaram|leva|vao|tem|sao)',
    began: '(?:ja )?(?:afinal )?(?:comecou|comecei|comecamos|comecaram|iniciou|foi|arrancou)(?: a (?:contar|mamar|dormir|tirar leite))?', began0: /^(?:ja )?(?:afinal )?foi$/, before: 'antes|mais cedo|atras', ago: '(?:ha|faz|tem)(?: (?:cerca de|uns|umas|quase|mais ou menos|ai|ja))*', since: '(?:desde|a contar d|a partir d)', at: 'as|a|pelas|das|da|ao|desde as|desde a|desde o|a partir das|por volta das',
    is: '(?:(?:o|este|esse) )?(?:@T )?(?:e|era|foi)|(?:para|pra)', drank: '(?:bebeu|mamou|tomou|foram|sao|eram)', ml: 'ml|mililitros?|mls',
    now: 'agora|ja', rem: '(?:avisa|avisar|avise|lembra|lembrar|lembre|recorda|chama|alerta|notifica|acorda|apita) (?:me|nos)|(?:avisa|lembra)|(?:me|nos) (?:avisa|avise|lembra|lembre|chama|acorda)', remn: '(?:alarme|despertador|lembrete|aviso|alerta)', fut: '(?:daqui a|dentro de|em|passad[oa]s?)', yes: 'sim|acordou|ja acordou|sim acordou|claro', no: 'nao|ainda dorme|ainda nao|continua a dormir|nao acordou',
    noon: 'meio dia', midn: 'meia noite', join: 'e', less: 'menos', half: 'meia', quarter: '(?:um )?quarto', q3: 'tres quartos', hour: 'horas?|h', min: 'minutos?|minutinhos?|min|mins', sec: 'segundos?', halfh: 'meia hora|meia horinha', quarth: '(?:um )?quarto de hora', q3h: 'tres quartos de hora', pm: '(?:da|a|de) (?:tarde|noite)', am: '(?:da|de) (?:manha|madrugada)'
  },
  en: {
    st: '(?:start|begin)(?: now)?', T: '(?:timer|stopwatch|chronometer|clock)', vb: '(?:start|set|put|begin|run|open|create|add|make|need|want|get|turn on|launch|use)(?: (?:me|on|up|off|now|us|him|her|down))*',
    ct: '(?:counting(?: the time)?|running|timing)', ct0: '(?:start|begin|keep) (?:counting|timing)(?: the time)?|count the time|time(?= (?:the|his|her|this|a) (?:feed|nap|sleep|breast|bottle|pump|tummy))',
    K: { pump: '(?:breast )?pump(?:ing)?(?: (?:some )?milk)?|express(?:ing)?(?: milk)?', bottle: 'bottles?|bottle feed(?:ing)?', tummy: 'tummy time|(?:on )?(?:his|her|the)? ?tummy|on (?:his|her) (?:tummy|front)', sleep: 'sleep|sleeping|naps?|nap time|bedtime', breast: 'breast ?feed(?:ing)?|nursing|nurse|breasts?|feeds?|feeding|boobs?' },
    S: { B: 'both(?: sides| breasts)?', L: 'left', R: 'right' }, link: 'for|to|the|a|an|on|of|his|her|him|baby|this|that|it|with|side|in|my|s|time',
    fill: 'please|thanks|thank you|now|right now|ok|okay|so|well|um|uh|er|hey|just|then|again|too|yes|could you|can you|would you|for me', subj: 'he|she|the baby|baby|now|i|we',
    neg: '(?:not|don t|do not|didn t|did not|never|forgot to|forgot|without|how to|how do i|when|if|can t|won t)(?: (?:to|you|i))*', corr: 'no wait|no|sorry|i mean|actually|wait|rather|make that', back: '(?:forget it|forget that|never ?mind|cancel(?: that| it)?|scrap that)',
    and: 'and then|and also|and|then|also|but', other: '(?:another|one|another one|a second one)(?= for )',
    int: { breast: '(?:i m|we re|i am|we are) (?:going to|gonna|about to) (?:breast ?feed|nurse|feed)(?: (?:him|her|the baby))?|(?:he s|she s) (?:going to|gonna|about to) (?:breast ?feed|nurse)', pump: '(?:i m|i am) (?:going to|gonna|about to) (?:pump|express)(?: (?:some )?milk)?', sleep: '(?:he s|she s|he is|she is|baby s|baby is) (?:going to|gonna|about to|off to) (?:go to )?(?:sleep|nap|have a nap|take a nap)|(?:i m|we re|i am) (?:putting|going to put) (?:him|her|the baby) (?:down(?: for a nap)?|to (?:sleep|bed))', tummy: '(?:i m|we re) (?:putting|going to put) (?:him|her|the baby) on (?:his|her) (?:tummy|front)|(?:he s|she s|we re) (?:going to|about to) (?:do|have) (?:some )?tummy time' }, bad: /^$/,
    sw: '(?:(?:switch|switched|swap|swapped|change|changed|move|moved|go)(?: (?:to|the|over|over to|it to))*(?: (?:the|a))?|now(?: (?:on|to|it s))?(?: (?:the|on the))?|the)', sw2: '(?:(?:other )?(?:sides?|breasts?|boob)|other(?: one)?)', sw1: '(?:sides?|breasts?|boob|one)', to: 'to the',
    pause: '(?:pause|paused|put (?:it|the @T) on pause|hold(?: on)?(?= the @T)|take a break|taking a break)', resume: '(?:resume|continue|carry on|unpause|restart|keep going|go on)(?: (?:counting|feeding))?',
    stop: '(?:stop|stopped|end|ended|finish|finished|done|all done|it stopped|it ended|he stopped|she stopped|he finished|she finished|he s done|she s done)(?: (?:feeding|nursing|pumping|counting|with))?', save: '(?:save|keep)', and2: '(?: and)? save(?: it)?', toside: /^$/,
    cancel: '(?:cancel|delete|discard|forget|scrap|remove)(?: (?:the|that|this|it))?', query: 'how long(?: (?:has|have|is|was|s))?(?: (?:it|he|she|that|the|we))?(?: (?:been|running|going|on|so far|feeding|counting|@T))*|how many minutes(?: (?:so far|is it|has it been))?|how much time(?: (?:has|is))?(?: passed)?',
    began: '(?:it |he |she |we |that )?(?:actually )?(?:started|began|was)(?: (?:feeding|sleeping|nursing|counting))?', began0: /was$/, before: 'earlier|before|sooner', ago: '(?:about|around)?', agoAfter: 'ago', since: 'since', at: 'at|since|around|about|from',
    is: '(?:(?:it|that) (?:is|was)|it s|that s|the @T is)(?: (?:for|a))?|for', drank: '(?:he had|she had|he drank|she drank|drank|had|it was|took)', ml: 'ml|mls|millilit(?:re|er)s?',
    now: 'now', rem: '(?:remind|alert|warn|tell|notify|wake|call|buzz|ping) (?:me|us)(?: up)?', remn: '(?:alarm|reminder|alert)', fut: '(?:in|within)', yes: 'yes|yeah|yep|(?:he|she) woke up|woke up|he s awake|she s awake', no: 'no|nope|still asleep|still sleeping|not yet',
    noon: 'noon|midday', midn: 'midnight', join: 'and', less: '', half: 'half', quarter: '(?:a )?quarter', q3: 'three quarters', hour: 'hours?|h|hrs?', min: 'minutes?|mins?|min', sec: 'seconds?|secs?', halfh: 'half an hour|half hour', quarth: '(?:a )?quarter of an hour', q3h: 'three quarters of an hour', pm: 'pm|p m|in the (?:afternoon|evening)|at night', am: 'am|a m|in the morning'
  },
  es: {
    st: '(?:empieza|empezar|comienza|inicia|iniciar)(?: (?:ya|ahora))?', T: '(?:timer|temporizador|cronometro|contador|crono)', vb: '(?:pon|poner|ponga|ponme|pone|inicia|iniciar|empieza|empezar|comienza|arranca|arrancar|abre|abrir|crea|crear|activa|activar|enciende|haz|dale|quiero|necesito|lanza|usa)(?: (?:me|nos|ya|ahora|a))*',
    ct: '(?:(?:ya )?a (?:contar|correr)(?: el tiempo)?|el tiempo a contar)', ct0: '(?:cuenta|contar)(?: me)? el tiempo|(?:empieza|comienza|empezar)(?: ya)? a (?:contar|cronometrar)(?: el tiempo)?|cronometra|cronometrar',
    K: { pump: '(?:sacar|extraer|sacarme|extraerme)(?: me)?(?: la)? leche|extraccion(?: de leche)?|sacaleches', bottle: 'biberon|biberones|mamadera|tetero|dar el biberon', tummy: 'boca abajo|bocabajo', sleep: 'sueno|siesta|siestecita|dormir|dormida', breast: 'dar(?: le)?(?: de)?(?: el)? (?:mamar|pecho|teta)|pechos?|tetas?|tomas?|mamar|amamantar|lactancia|senos?' },
    S: { B: '(?:los )?dos lados|(?:los )?dos pechos|ambos(?: lados| pechos)?|ambas', L: 'izquierd[oa]', R: 'derech[oa]' }, link: 'para|de|del|al|a|el|la|los|las|en|con|un|una|que|lado|bebe|nin[oa]|su|este|esta|ese|tiempo',
    fill: 'por favor|porfa|gracias|ahora|ahora mismo|ya|pues|vale|venga|ok|si|bueno|a ver|oye|mira|eh|eem|mm|entonces|otra vez|tambien|un rato|un ratito|un poco', subj: 'el|ella|(?:el|la) (?:bebe|nin[oa]|peque)|ahora|yo',
    neg: '(?:no|nunca|sin|se me olvido|olvide|me olvide de|como|cuando|si|antes de|despues de)(?: (?:me|te|le|puedo))*', corr: 'no espera|no|perdon|mejor dicho|digo|quiero decir|espera', back: '(?:olvidalo|cancela(?: lo)?|dejalo|cancelalo|no hace falta)',
    and: 'y luego|y despues|y ahora|y tambien|y|luego(?! $)|despues(?! del? | $)|pero', other: '(?:otro|otra|uno)(?= (?:para|de|del) )',
    int: { breast: '(?:voy|vamos)(?: ahora)? a (?:dar(?: le)?(?: de| el)? (?:mamar|pecho|teta)|darle(?: de| el)? (?:mamar|pecho|teta)|amamantar)|va(?: ahora)? a mamar', pump: '(?:me )?(?:voy|vamos)(?: ahora)? a (?:sacar|sacarme|extraer|extraerme)(?: la)? leche', sleep: 'va(?: ahora)? a (?:dormir|dormirse|echar(?:se)? (?:la|una) siesta)|(?:lo |la )?(?:voy|vamos)(?: ahora)? a (?:poner|acostar|ponerlo|ponerla|acostarlo|acostarla)(?: a dormir)?', tummy: '(?:lo |la )?(?:voy|vamos)(?: ahora)? a (?:poner|ponerlo|ponerla)(?: al? (?:bebe|nin[oa]))? boca abajo|va(?: ahora)? a estar boca abajo' }, bad: /a (?:poner|ponerlo|ponerla)$/,
    sw: '(?:(?:cambia|cambiar|cambio|pasa|pasar|paso|cambie|cambiamos)(?: (?:de|al|a|la|el|lo|ahora|para))*|ahora(?: (?:en|al|a|del|con))?(?: (?:el|la))?|(?:el|al))', sw2: '(?:(?:otr[oa] )?(?:lado|pecho|teta|seno)|otr[oa])', sw1: '(?:lado|pecho|teta|seno)', to: '(?:para|a) (?:el|la)',
    pause: '(?:(?:pon|poner)(?: (?:el|en|la))?(?: @T)?(?: en)? pausa|(?:haz|hacer|hacemos)(?: una)? pausa|pausa|pausar|interrumpe|suspende)', resume: '(?:continua|continuar|sigue|seguir|reanuda|reanudar|retoma|retomar|vuelve a (?:contar|mamar)|quita(?: la)? pausa)(?: contando| mamando)?',
    stop: '(?:ya )?(?:para|parar|pare|paro|deten|detener|termina|terminar|termino|ha terminado|acaba|acabar|acabo|ha acabado|ha parado|apaga|stop|fin|finaliza)', save: '(?:guarda|guardar)', and2: '(?: y)? guarda(?: lo)?', toside: /^para$/,
    cancel: '(?:cancela|cancelar|borra|borrar|anula|anular|olvida|elimina|descarta|quita)(?: (?:el|la|este|ese|lo))?', query: '(?:hace )?(?:ya )?cuanto tiempo(?: (?:ha pasado|lleva|llevamos|va|paso|tiene|hace|dura|esta))*(?: contando)?|cuantos minutos(?: (?:lleva|van|han pasado|son))?',
    began: '(?:ya )?(?:al final )?(?:empezo|empece|empezamos|comenzo|inicio|fue|ha empezado|arranco)(?: a (?:contar|mamar|dormir))?', began0: /fue$/, before: 'antes', ago: '(?:hace)(?: (?:unos|unas|casi|como))*', since: 'desde', at: 'a las|a la|desde las|desde la|a|al|a eso de las|sobre las',
    is: '(?:(?:el|este|ese) )?(?:@T )?(?:es|era|fue)|para', drank: '(?:bebio|tomo|ha bebido|ha tomado|se tomo|fueron|son)', ml: 'ml|mililitros?',
    now: 'ahora|ya', rem: '(?:avisame|avisar me|recuerdame|despiertame|llamame|alertame|avisa)', remn: '(?:alarma|despertador|recordatorio|aviso)', fut: '(?:dentro de|en|de aqui a)', yes: 'si|se desperto|ya se desperto|desperto|claro', no: 'no|sigue durmiendo|todavia no|aun no',
    noon: 'mediodia', midn: 'medianoche', join: 'y', less: 'menos', half: 'media', quarter: 'cuarto', q3: 'tres cuartos', hour: 'horas?|h', min: 'minutos?|minutitos?|min', sec: 'segundos?', halfh: 'media hora|media horita', quarth: '(?:un )?cuarto de hora', q3h: 'tres cuartos de hora', pm: '(?:de|por) la (?:tarde|noche)', am: '(?:de|por) la (?:manana|madrugada)'
  },
  fr: {
    st: '(?:commence|commencer|commencez|demarre|demarrer)(?: maintenant)?', T: '(?:timer|minuteur|chronometre|chrono|compteur|minuterie)', vb: '(?:mets|met|mettez|mettre|lance|lancer|lancez|demarre|demarrer|commence|commencer|commencez|ouvre|ouvrir|cree|active|fais|je veux|j ai besoin d|il me faut|declenche)(?: (?:moi|nous|en marche|en route|maintenant))*',
    ct: '(?:a (?:compter|chronometrer)(?: le temps)?|en marche|en route)', ct0: '(?:compte|compter|comptez)(?: moi)? le temps|(?:commence|commencez|commencer) a (?:compter|chronometrer)(?: le temps)?|chronometrer|chronometrez',
    K: { pump: '(?:tirer|tire|extraire|exprimer)(?: (?:mon|le|du))? lait|tirage(?: de lait)?|tire lait|extraction', bottle: 'biberons?|bib|donner le biberon', tummy: '(?:sur|a plat) (?:le )?ventre|plat ventre', sleep: 'sommeil|siestes?|dodo|dormir|sieste', breast: '(?:donner|donne) (?:le sein|la tetee|a teter)|seins?|tetees?|teter|allaiter|allaitement' },
    S: { B: '(?:les )?deux cotes|(?:les )?deux seins|(?:les )?deux', L: 'gauche', R: 'droite?' }, link: 'pour|de|du|des|d|l|le|la|les|a|au|aux|sur|un|une|avec|cote|bebe|son|sa|ce|cette|qui|que|temps|en',
    fill: 's il te plait|s il vous plait|stp|merci|maintenant|tout de suite|la|alors|bon|ok|oui|euh|heu|hein|ben|bah|voila|dis|ecoute|encore|aussi|un peu|tu peux|peux tu|pouvez vous', subj: 'il|elle|(?:le|la) (?:bebe|petit|petite)|bebe|maintenant|je|on',
    neg: '(?:ne|n|pas|jamais|sans|oublie de|j ai oublie de|comment|quand|si|avant de|apres)(?: (?:pas|le|la|me|je))*', corr: 'non attends|non|pardon|je veux dire|plutot|en fait|attends|enfin', back: '(?:oublie(?: ca)?|annule(?: ca)?|laisse tomber|laisse)',
    and: 'et puis|et ensuite|et maintenant|et aussi|et|puis|ensuite|mais', other: '(?:un autre|une autre|un deuxieme)(?= (?:pour|de|du|d) )',
    int: { breast: '(?:je vais|on va|je m apprete a) (?:(?:lui )?donner (?:le sein|la tetee|a teter)|allaiter)|(?:il|elle) va (?:teter|prendre le sein)|va teter', pump: '(?:je vais|je m apprete a) (?:tirer|extraire|exprimer)(?: (?:mon|le|du))? lait', sleep: 'va (?:dormir|s endormir|faire (?:la|une|sa) sieste|faire dodo)|(?:je vais|on va) (?:le|la) (?:coucher|mettre au lit)', tummy: '(?:je vais|on va) (?:le|la) mettre sur le ventre|va (?:rester|etre) sur le ventre' }, bad: /^$/,
    sw: '(?:(?:change|changer|changez|passe|passer|change|bascule|on change|on passe)(?: (?:de|au|a|du|sur|l|le|la|cote))*|maintenant(?: (?:a|au|du|sur|le|la|c est))*|(?:l|a l))', sw2: '(?:(?:autre )?(?:cotes?|seins?)|autre)', sw1: '(?:cotes?|seins?)', to: '(?:a|vers la|vers le|au)',
    pause: '(?:(?:mets|met|mettre)(?: (?:le|en|la))?(?: @T)?(?: (?:en|sur))? pause|(?:fais|faire|on fait)(?: une)? pause|pause|en pause|suspends|interromps)', resume: '(?:continue|continuer|continuez|reprends|reprendre|reprend|reprenez|relance|enleve la pause|on reprend)(?: (?:a compter|de compter))?',
    stop: '(?:c est )?(?:arrete|arreter|arretez|stop|termine|terminer|fini|finis|finir|fin|s est arrete|s est arretee|il a fini|elle a fini|il a arrete|elle a arrete|eteins)(?: de (?:teter|compter|tirer))?', save: '(?:enregistre|enregistrer|sauvegarde|garde)', and2: '(?: et)? (?:enregistre|sauvegarde)(?: le)?', toside: /^$/,
    cancel: '(?:annule|annuler|supprime|supprimer|efface|oublie|enleve)(?: (?:le|la|ce|ca))?', query: '(?:ca fait |depuis |il y a )?combien de (?:temps|minutes)(?: (?:ca fait|s est ecoule|est passe|deja|depuis|il|elle|tourne|on en est))*',
    began: '(?:ca |il |elle |on |c )?(?:a |etait |avait )?(?:en fait )?(?:commence|demarre|debute|etait)(?: a (?:teter|dormir|compter))?', began0: /etait$/, before: 'avant|plus tot', ago: '(?:il y a)(?: (?:environ|a peu pres|presque))*', since: 'depuis', at: 'a|vers|depuis|a partir de',
    is: '(?:(?:le|ce) @T )?(?:c est|c etait|est)(?: (?:pour|celui de|celui du))?|pour', drank: '(?:il a bu|elle a bu|a bu|bu|a pris|c etait)', ml: 'ml|millilitres?',
    now: 'maintenant|tout de suite', rem: '(?:previens|prevenez|rappelle|rappelez|reveille|reveillez|alerte|avertis|appelle)(?: (?:moi|nous))', remn: '(?:alarme|reveil|rappel|alerte)', fut: '(?:dans|d ici)', yes: 'oui|(?:il|elle) s est reveillee?|(?:il|elle) est reveillee?|reveille', no: 'non|(?:il|elle) dort encore|pas encore',
    noon: 'midi', midn: 'minuit', join: 'et', less: 'moins', half: 'demie?', quarter: '(?:le |un )?quart', q3: 'trois quarts', hour: 'heures?|h', min: 'minutes?|min|mn', sec: 'secondes?', halfh: '(?:une )?demi heure', quarth: '(?:un )?quart d heure', q3h: 'trois quarts d heure', pm: '(?:de l apres midi|du soir)', am: '(?:du matin)'
  }
};
// The patterns, made ready the first time they are needed (nothing here costs the app its opening).
const VA_R = {};
function vaR(lc, k, src) { const m = VA_R[lc] || (VA_R[lc] = {}); return m[k] || (m[k] = new RegExp('(?:' + (src != null ? src : VA_W[lc][k]).replace(/@T/g, VA_W[lc].T) + ')(?= )', 'y')); }
// A quick look before anything else is worked out: most sentences have no word of a request.
function vaMay(f, lc, run, asked) { const W = VA_W[lc], m = VA_R[lc] || (VA_R[lc] = {}); const r = m.$may || (m.$may = new RegExp('(?<![a-z0-9])(?:' + [W.T, W.ct0, W.st, W.rem, W.remn, ...Object.values(W.int)].join('|').replace(/@T/g, W.T) + ')(?![a-z0-9])')); return !!(asked || run && run.length) || r.test(f); }

/* The requests about timers in a text, in order: [{ do, kind, side, off, rel, clk, ml, a, b, w, open }]. off: minutes ago; rel: minutes
   before what it was; clk: an hour said; a, b: where it is in the text; w: how many words come before it.
   o: { lc, now, run: [{ kind, paused }] what was counting when the person began to speak, pend: a question waiting for an answer }. */
function vaRead(text, o) {
  o = o || {}; const lc = o.lc || vaLc(), W = VA_W[lc], now = o.now || Date.now(), R = k => vaR(lc, k), X = (k, s) => vaR(lc, k, s);
  text = String(text || ''); const K = []; let run = (o.run || []).map(r => ({ ...r })), pend = o.pend || null;
  const flat0 = vaFold(text).replace(/['’`-]/g, ' '); if (!vaMay(flat0, lc, run, pend)) return [];
  for (const m of text.matchAll(/\d+(?:[:.,h]\d+)?h?|\p{L}[\p{L}\p{M}]*|\.{2,}|[.,;:!?…]/gu)) { const sep = /^[.,;:!?…]/.test(m[0]); K.push({ f: sep ? (/[,:;…]|\.\./.test(m[0]) ? ',' : '.') : vaFold(m[0]), i: m.index, j: m.index + m[0].length, sep }); }
  let F = ' '; const at = new Map(), pos = K.map((t, i) => { const p = F.length; at.set(p, i); F += t.f + ' '; return p; }); at.set(F.length, K.length); const N = K.length;
  const eat = (re, k) => { if (!(k >= 0 && k < N)) return -1; re.lastIndex = pos[k]; const m = re.exec(F); if (!m || !m[0]) return -1; const q = at.get(pos[k] + m[0].length + 1); return q == null ? -1 : q; };
  const some = (re, k) => { const q = eat(re, k); return q < 0 ? k : q; };
  const many = (re, k) => { for (let q; (q = eat(re, k)) > k;) k = q; return k; };
  const kindAt = k => { for (const n of ['pump', 'bottle', 'tummy', 'sleep', 'breast']) { const q = eat(X('K' + n, W.K[n]), k); if (q > k) return [n, q]; } return null; };
  const sideAt = k => { for (const n of ['B', 'L', 'R']) { const q = eat(X('S' + n, W.S[n]), k); if (q > k) return [n, q]; } return null; };
  const end = k => k >= N || K[k].sep || eat(R('and'), k) > k;
  const num = k => {
    if (!(k >= 0 && k < N)) return null; if (/^\d+$/.test(K[k].f)) return [+K[k].f, k + 1]; if (/^\d+[.,]\d+$/.test(K[k].f)) return [parseFloat(K[k].f.replace(',', '.')), k + 1];
    const D = (NLU_NUM[lc] || NLU_NUM.pt).w, v = t => D[t] === 'x100' ? 100 : D[t]; let a = K[k].f && v(K[k].f), q = k + 1, last = a; if (a == null) return null; if (lc === 'en' && a < 10 && q < N && K[q].f === 'hundred') { a *= 100; last = 100; q++; }
    while (q < N) { const j = K[q].f === W.join ? q + 1 : q, x = j < N ? v(K[j].f) : null; if (x == null || !(last >= 100 && x < 100 || last >= 20 && last < 100 && last % 10 === 0 && (x < 10 || lc === 'fr' && x < 20) && (j > q || lc === 'en' || lc === 'fr'))) break; a += x; last = x; q = j + 1; } return [a, q]; };
  // a length of time: "cinco minutos", "meia hora", "uma hora e vinte"
  const dur = k => {
    let q; if ((q = eat(R('q3h'), k)) > k) return [45, q]; if ((q = eat(R('quarth'), k)) > k) return [15, q]; if ((q = eat(R('halfh'), k)) > k) return [30, q];
    const n = num(k); if (!n) return null; if ((q = eat(R('min'), n[1])) > 0) return [n[0], q]; if ((q = eat(R('sec'), n[1])) > 0) return [n[0] / 60, q]; if ((q = eat(R('hour'), n[1])) < 0) return null;
    let m = n[0] * 60; if (q < N && K[q].f === W.join) { let z; if ((z = eat(R('half'), q + 1)) > 0) return [m + 30, z]; if ((z = eat(R('quarter'), q + 1)) > 0) return [m + 15, z]; const x = num(q + 1); if (x && x[0] < 60) { z = eat(R('min'), x[1]); if (z > 0 || end(x[1])) return [m + x[0], z > 0 ? z : x[1]]; } } return [m, q]; };
  // an hour of the clock, the last time it was that hour
  const clock = k => {
    let q = eat(R('at'), k), h, mi = 0, part = 0, fix = false; if (q < 0) return null; if (q < N && K[q].f === 'o') q++;
    let z; if ((z = eat(R('noon'), q)) > 0) { h = 12; fix = true; q = z; } else if ((z = eat(R('midn'), q)) > 0) { h = 0; fix = true; q = z; }
    else if (lc === 'en' && (z = eat(X('past', '(?:a )?(?:half|quarter|\\w+)(?: minutes)? (?:past|to)'), q)) > 0) { const w = F.slice(pos[q], pos[z]), m = /half/.test(w) ? 30 : /quarter/.test(w) ? 15 : (num(q) || [NaN])[0], n = num(z); if (!n || !(m < 60)) return null; h = n[0]; mi = m; if (/ to /.test(w)) { h = (h + 23) % 24 || 24; mi = 60 - m; } q = n[1]; }
    else { const m = q < N && /^(\d{1,2})(?:[:h.](\d{2}))?h?$/.exec(K[q].f); if (m) { h = +m[1]; mi = +(m[2] || 0); q++; } else { const n = num(q); if (!n) return null; h = n[0]; q = n[1]; if (h > 24 && h % 1 === 0) return null; } }
    if (!(h >= 0 && h <= 24)) return null; q = some(R('hour'), q); if (lc === 'en') q = some(X('oclock', 'o clock'), q);
    const j = q < N && (K[q].f === W.join || W.less && K[q].f === W.less) ? q + 1 : lc === 'en' ? q : 0; if (j) { const neg = q < N && W.less && K[q].f === W.less; let m = null; if ((z = eat(R('q3'), j)) > 0) m = 45; else if ((z = eat(R('quarter'), j)) > 0) m = 15; else if (lc !== 'en' && (z = eat(R('half'), j)) > 0) m = 30; else { const n = num(j); if (n && n[0] < 60 && (n[0] >= 5 || neg) && eat(R('min'), n[1]) < 0 || n && eat(R('min'), n[1]) > 0 && end(eat(R('min'), n[1]))) { m = n[0]; z = eat(R('min'), n[1]); if (z < 0) z = n[1]; } } if (m != null) { q = z; if (neg) { h = (h + 23) % 24; mi = 60 - m; } else mi = m; } }
    if ((z = eat(R('pm'), q)) > 0) { part = 1; q = z; } else if ((z = eat(R('am'), q)) > 0) { part = -1; q = z; }
    h %= 24; if (part > 0 && h < 12) h += 12; else if (part < 0 && h === 12) h = 0; const hs = fix || part || h > 12 || h === 0 ? [h] : [h % 12, h % 12 + 12]; let best = 0;
    for (const hh of hs) for (const d of [0, 1]) { const x = new Date(now); x.setDate(x.getDate() - d); x.setHours(hh, mi, 0, 0); if (+x <= now + 60e3) best = Math.max(best, +x); } return [Math.min(best, now), q]; };
  // "há cinco minutos", "desde as quatro", "que começou às três"
  const when = (k, c) => { let q = some(X('that', 'que|qui|that|which|and|e|y|et'), k); const b = eat(R('began'), q); if (b > 0) q = b; const p = eat(R('since'), q); let g = eat(R('ago'), W.agoAfter || p < 0 ? q : p); if (W.agoAfter && g < 0) g = q; if (g > 0 || W.agoAfter) { const d = dur(g); if (d) { const z = W.agoAfter ? eat(R('agoAfter'), d[1]) : some(X('back', 'atras'), d[1]); if (z > 0) { c.off = d[0]; return z; } } } const x = clock(q); if (x) { c.clk = x[0]; return x[1]; } if (p > 0) { const y = clock(p); if (y) { c.clk = y[0]; return y[1]; } } return -1; };
  const verb = X('told', '(?:mamou|bebeu|dormiu|fez|fiz|dei|deu|mudei|mudou|tomou|tirei|acordou|adormeceu|esteve|had|did|was|slept|drank|changed|gave|hizo|bebio|tomo|durmio|cambie|di|a|il|elle|j|he|she|i|we)');
  // What comes after a request to start: what it is for, the side and when it began, with corrections ("não, à direita").
  const tail = (k, c) => { let ok = k, q = k, corr = false; for (;;) {
    if (q >= N) break; let z;
    if ((z = eat(R('back'), q)) > 0 && (corr || end(z))) { c.kill = [q, z]; ok = q; break; }
    if ((z = eat(X('bell', `(?:(?:para|de|com|for|to|of|pour|d|con|en|a) )?${W.fut}|para|de|com|for|to|of|pour|d|con|en|a`), q)) !== null) { const s = z > 0 ? z : q, d = dur(s), g = eat(R('ago'), q); if (d && !(g > q) && !(W.agoAfter && eat(R('agoAfter'), d[1]) > 0)) { c.bell = d[0]; ok = q = d[1]; continue; } }
    if ((z = when(q, c)) > 0) { ok = q = z; corr = false; continue; }
    const s = sideAt(q); if (s && (!c.side || corr || c.side === s[0])) { c.side = s[0]; ok = q = s[1]; corr = false; continue; }
    const n = kindAt(q); if (n) { const mix = c.kind && (n[0] === c.kind || c.kind === 'pump' && n[0] === 'breast'); if (c.kind && !corr && !mix && !(c.kind === 'breast' && n[0] === 'pump' && K[q - 1].f !== W.join)) break; if (corr && c.kind !== n[0] && !(c.kind === 'pump' && n[0] === 'breast')) c.side = null; if (!mix || corr) c.kind = c.kind && !corr && mix ? c.kind : n[0]; ok = q = n[1]; corr = false; continue; }
    if ((z = eat(R('corr'), q)) > 0) { corr = true; q = z; if (q < N && K[q].f === ',') q++; continue; }
    if (K[q].f === ',') { const y = eat(R('corr'), q + 1); if (y > 0) { corr = true; q = y; if (q < N && K[q].f === ',') q++; continue; } const s2 = sideAt(many(R('link'), q + 1)); if (!c.side && c.kind && s2 && end(s2[1])) { q++; continue; } const w2 = {}; if (when(q + 1, w2) > 0 && eat(R('began'), q + 1) > 0) { q++; continue; } break; }
    if (K[q].sep) { const y = eat(R('corr'), q + 1), l = y > 0 ? many(R('link'), y < N && K[y].f === ',' ? y + 1 : y) : -1; if (l > 0 && (sideAt(l) || kindAt(l))) { corr = true; q = l; continue; } break; }
    if ((z = eat(R('link'), q)) > 0) { q = z; continue; }
    if ((z = eat(R('fill'), q)) > 0) { q = z; if (!corr) ok = q; continue; }
    if ((z = eat(X('again', '(?:e|e que|mas|and|y|et) (?=(?:comecou|foi|it started|empezo|ca a commence))'), q)) > 0) { q = z; continue; }
    if (corr && (z = eat(R('ct0'), q)) > 0) { q = z; continue; }
    // "para o banho": something the app does not count; it starts, and the person says what it is
    if (!c.kind && !corr && ok < q && eat(X('for', 'para|pra|pro|do|da|de|for|pour|du|del'), ok) > 0 && !/^\d/.test(K[q].f) && eat(verb, q) < 0 && end(q + 1)) { c.hint = K[q].f; ok = q + 1; q = Math.max(q, ok); }
    break; } c.reach = q >= N ? text.length : K[q].i; c.going = q >= N; return ok; };
  const out = [], push = (c, k, q, soft) => { let e = q; while (e < N && !K[e].sep && eat(R('fill'), e) > e && !soft) e = eat(R('fill'), e); c.a = K[k].i; c.b = K[e - 1].j; c.w = k ? text.slice(0, c.a).trim().split(/\s+/).filter(Boolean).length : 0; c.open = e >= N; c.k = k; c.e = e; out.push(c); return e; };
  const has = k => run.some(r => !k || r.kind === k), two = k => run.some(r => (r.kind === 'breast' || r.kind === 'pump') && (!k || r.kind === k));
  const drop = c => { const i = c.kind ? run.map(r => r.kind).lastIndexOf(c.kind) : run.length - 1; if (i >= 0) run.splice(i, 1); };
  const start = (c, k, q) => { if (c.bell != null && !c.kind) { push({ do: 'remind' }, k, q); return out[out.length - 1].e; } c.do = 'start'; c.kind = c.kind || '?'; const kill = c.kill; delete c.kill; let e = push(c, k, kill ? kill[0] : q); run.push({ kind: c.kind, fresh: 1 }); pend = c.kind === '?' ? 'kind' : !c.side && /^(?:breast|pump)$/.test(c.kind) ? 'side' : null; if (c.kind === 'breast' && has('sleep')) pend = (pend || '') + 'woke'; if (kill) { e = push({ do: 'cancel', fresh: 1 }, kill[0], kill[1]); run.pop(); pend = null; } near = e; return e; };
  let near = o.pend ? 0 : -1; // where an answer to the question just asked would be
  const obj = X('obj', `(?:@T|${W.ct})`);
  // clean: nothing that is not a request or a word of no weight since the last full stop. What is said to a timer without naming it ("para",
  // "troca de lado", "começou às três") is only taken like that: in the middle of a report it is part of what is being told.
  let clean = true;
  for (let k = 0, bound = true; k < N;) {
    if (K[k].sep) { if (near === k) near = k + 1; if (K[k].f === '.') clean = true; k++; bound = true; continue; }
    let q, z; const prev = k ? F.slice(0, pos[k] - 1) : '';
    // ---- a reminder: not a timer. Said clearly, and nothing starts
    if ((q = eat(R('rem'), k)) > 0 || (q = eat(R('vb'), k)) > 0 && (q = eat(R('remn'), many(R('link'), q))) > 0) { let y = many(R('link'), q), g = eat(R('fut'), q); if (g < 0) g = eat(R('fut'), y); const d = g > 0 ? dur(g) : null, x = d || clock(q) || clock(some(X('for', ''), q + 1)) || (y > q ? clock(y - 1) : null); if (x && !new RegExp('(?:^| )' + W.neg + '$').test(prev)) { k = push({ do: 'remind', at: d ? null : x[0], off: d ? d[0] : null }, k, x[1]); bound = clean = true; continue; } }
    // ---- a new timer
    const no = new RegExp('(?:^| )(?:' + W.neg + ')$').test(prev); let c = { kind: null, side: null }, s = -1;
    if (!no) {
      if ((q = eat(R('ct0'), k)) > 0 && (bound || !/ (?:comecou|empezo)$/.test(prev))) s = q;
      else if ((q = eat(R('vb'), k)) > 0) { let y = q; for (let j = 0; j < 5 && y < N; j++) { if ((z = eat(R('T'), y)) > 0) { s = some(R('ct'), some(X('t2', '(?:a|em|en|to) (?:contar|correr|funcionar|marcha|run)'), z)); break; } if ((z = eat(R('ct'), y)) > 0) { s = z; break; } if (eat(R('vb'), y) > y && K[y].f !== 'a') { y = eat(R('vb'), y); continue; } const w = kindAt(y); if (w) { y = w[1]; c.kind = w[0]; continue; } const v = sideAt(y); if (v) { y = v[1]; c.side = v[0]; continue; } if ((z = eat(R('link'), y)) > 0 || (z = eat(R('fill'), y)) > 0) y = z; else break; } if (s < 0) c = { kind: null, side: null }; }
      else if (bound && !(eat(R('stop'), k) === k + 1) && ((q = eat(R('T'), many(R('link'), k))) > 0 || (q = kindAt(k)) && (q = eat(R('T'), q[1])) > 0 && (c.kind = kindAt(k)[0]))) { const k0 = c.kind; const y = tail(q, c); if (c.bell != null || end(y)) s = q; else if (!c.kind) c = { kind: null, side: null }; else s = q; if (s > 0 && /^(?:tocou|parou|rang|sono|went|nao|not|no)$/.test((K[y] || {}).f || '')) s = -1; c = { kind: k0, side: null }; }
      else if (bound && has() && (q = eat(R('other'), k)) > 0 && out.length && out[out.length - 1].do === 'start') { const y = tail(q, c); if (c.kind) s = q; c = { kind: null, side: null }; }
      if (s > 0 && eat(R('stop'), k) === k + 1 && !eat(R('vb'), k)) s = -1;
    }
    if (s > 0) { const e = tail(s, c); k = start(c, k, e); bound = clean = true; continue; }
    if (bound) {
      const b = many(R('fill'), k);
      if (b > k && b < N && !K[b].sep && eat(R('sw'), k) < 0) { if (near === k) near = b; k = b; continue; }
      // "vou tirar leite", "vai dormir agora": said of now, with nothing after it that puts it in another time
      const u0 = many(X('subj'), k); let hit = null;
      if (!no) for (const n in W.int) { for (const u of new Set([k, u0])) { const y = eat(X('int' + n, W.int[n]), u); if (y > 0 && !W.bad.test(F.slice(pos[u], pos[y] ? pos[y] - 1 : F.length - 1)) && (!hit || y > hit[1])) hit = [n, y]; } }
      if (hit) { const d = { kind: hit[0], side: null }; let y = hit[1]; for (let j = 0; j < 6; j++) { const v = sideAt(y); if (v) { d.side = v[0]; y = v[1]; continue; } const l = many(R('link'), y), v2 = l > y ? sideAt(l) : null; if (v2) { d.side = v2[0]; y = v2[1]; continue; } const w = l > y ? kindAt(l) : kindAt(y); if (w && (w[0] === d.kind || d.kind === 'pump' && w[0] === 'breast')) { y = w[1]; continue; } if ((z = eat(R('fill'), y)) > 0) { y = z; continue; } break; } if (end(y) && (clean || new RegExp('(?:^| )(?:' + W.now + ')(?: |$)').test(F.slice(pos[k], pos[y] || F.length)))) { k = start(d, k, y); bound = clean = true; continue; } }
      // "começa a mamada", "inicia a sesta": to begin, what, and nothing else in the sentence. "Começa a mamar e adormece" is being told
      if (!no && clean && (q = eat(R('st'), k)) > 0) { const w = kindAt(q) || kindAt(many(R('link'), q)); if (w) { const d = { kind: w[0], side: null }, y = tail(w[1], d); if (y >= N || K[y].f === '.') { k = start(d, k, y); bound = clean = true; continue; } } }
      // ---- answers to what was just asked
      if (near === k && pend) {
        const l = many(R('link'), some(X('is'), k));
        if (/kind/.test(pend)) { const w = kindAt(l); if (w) { const d = { do: 'ident', kind: w[0], side: null }; let y = many(R('link'), w[1]); const v = sideAt(y); if (v) { d.side = v[0]; y = v[1]; } else y = w[1]; y = many(R('fill'), y); if (end(y)) { k = push(d, k, y); for (const r of run) if (r.kind === '?') r.kind = w[0]; pend = !d.side && /^(?:breast|pump)$/.test(w[0]) ? 'side' : null; near = k; bound = true; continue; } } }
        if (/side/.test(pend)) { const v = sideAt(l); if (v) { const y = many(R('fill'), some(X('sw1'), v[1])); if (end(y)) { k = push({ do: 'side', side: v[0] }, k, y); pend = pend.replace('side', '') || null; near = k; bound = true; continue; } } }
        if (/ml/.test(pend)) { const n = num(some(R('drank'), k)); if (n && n[0] > 0) { const y = many(R('fill'), some(R('ml'), n[1])); if (end(y)) { k = push({ do: 'ml', ml: n[0] }, k, y); pend = null; continue; } } }
        if (/when/.test(pend)) { const d = {}, y = when(k, d); if (y > 0 && end(many(R('fill'), y))) { k = push({ do: 'when', ...d }, k, y); pend = null; continue; } }
        if (/woke/.test(pend)) { const y = eat(R('yes'), k), n = eat(R('no'), k), e = Math.max(y, n); if (e > 0 && end(e)) { k = push({ do: 'woke', yes: y >= n }, k, e); pend = null; continue; } }
      }
      // ---- what is already counting
      const only = !out.length && k === many(R('fill'), 0);
      let d = null, y = -1, kn = null, tn = false; const sb = many(R('link'), k), sk = eat(R('T'), sb) > 0 ? [null, eat(R('T'), sb)] : kindAt(sb); let v = k; if (sk && (has(sk[0]) || !sk[0])) { const m = many(R('link'), sk[1]); if (['stop', 'began', 'resume'].some(n => eat(R(n), m) > 0)) { v = m; kn = sk[0]; tn = !sk[0]; } }
      // the rest of what is said to a timer: its name, its kind, the hour. Anything else and it is not said to a timer
      const rest = (q2, d, x) => { for (let j = 0; j < 9 && q2 < N && !K[q2].sep; j++) { let z2; if ((z2 = eat(obj, q2)) > 0) { tn = true; q2 = z2; continue; } if (x && (z2 = when(q2, d)) > 0) { q2 = z2; continue; } if (x && (z2 = eat(R('drank'), q2)) > 0 && num(z2)) { const n = num(z2); d.ml = n[0]; q2 = some(R('ml'), n[1]); continue; } const n = kindAt(q2); if (n && (!kn || kn === n[0])) { kn = n[0]; q2 = n[1]; continue; } const s2 = sideAt(q2); if (s2 && kn) { d.side0 = s2[0]; q2 = s2[1]; continue; } if ((z2 = eat(R('link'), q2)) > 0 && !(K[q2].f === 'que') || (z2 = eat(R('fill'), q2)) > 0) { q2 = z2; continue; } break; } return end(q2) && !(q2 < N && eat(R('and'), q2) > 0 && num(eat(R('and'), q2))) ? q2 : -1; };
      const go = (dd, y2, need) => { if (y2 < 0) return false; if (kn && !has(kn)) return false; if (!has() && !(tn && need !== 'side')) return false; const fresh = run.length && run[run.length - 1].fresh; d = { ...dd, ...(kn ? { kind: kn } : {}), ...(!has() ? { none: 1 } : {}) }; y = y2; if (d.do === 'stop' && fresh && !kn && !tn && d.off == null && d.clk == null) d.soft = 1; return true; };
      // ("para a direita" goes to the right, it stops nothing)
      const isTo = W.toside.test(K[k].f) && (z = eat(R('to'), k)) > 0 && sideAt(z);
      if (two() && (isTo || (z = eat(R('sw'), k)) > 0)) { const c2 = {}; let e = isTo ? isTo[1] : -1, sd = isTo ? isTo[0] : null; if (!isTo) { let l = z; const v1 = sideAt(l) || sideAt(l = many(R('link'), l)); if (v1) { sd = v1[0]; e = some(X('sw1'), v1[1]); } else { const m = eat(R('sw1'), z) > 0 && sideAt(eat(R('sw1'), z)); if (m) { sd = m[0]; e = m[1]; } else { for (let g = z; g >= k && g >= z - 2; g--) { const x = eat(R('sw2'), g); if (x > 0) { e = x; break; } } } } if (e > 0 && e - k < 2 && K[k].f.length < 3) e = -1; } if (sd === 'B') e = -1; if (e > 0) { const w = when(e, c2); if (w > 0) e = w; e = many(R('fill'), e); if (end(e)) go({ do: 'switch', side: sd, ...c2 }, e, 'side'); } }
      else if (!two() && (z = eat(R('sw2'), k)) > 0) { }
      if (!d && two() && (z = eat(R('sw2'), k)) > 0 && /outr|other|otr|autre/.test(F.slice(pos[k], pos[z] || F.length)) && end(many(R('fill'), z))) go({ do: 'switch', side: null }, many(R('fill'), z), 'side');
      if (!d && (z = eat(R('pause'), v)) > 0) { const e = {}; go(Object.assign(e, { do: 'pause' }), rest(z, e, true)); if (d) Object.assign(d, { clk: e.clk, off: e.off }); }
      if (!d && (z = eat(R('resume'), v)) > 0) { const e = {}, y2 = rest(z, e, false); if (y2 > 0 && (tn || run.some(r => r.paused))) go({ do: 'resume' }, y2); }
      if (!d && (z = eat(R('cancel'), k)) > 0) { const e = {}, y2 = rest(z, e, false); if (tn || y2 > 0 && z >= y2 && !kn && (only || out.length && out[out.length - 1].e === k)) go({ do: 'cancel' }, y2); }
      if (!d && !(isTo) && (z = eat(R('stop'), v)) > 0) { const e = {}; let y2 = rest(z, e, true); const g = y2 < 0 ? -1 : eat(X('and2'), y2); if (y2 < 0) { } else if (g > 0 && end(g)) y2 = g; go({ do: 'stop', ...e }, y2); }
      if (!d && (z = eat(R('save'), k)) > 0) { const e = {}, y2 = rest(z, e, false); if (y2 > 0 && (tn || kn || only && y2 >= N)) go({ do: 'stop' }, y2); }
      if (!d && (z = eat(R('query'), k)) > 0) { const e = {}, y2 = rest(z, e, false); go({ do: 'query' }, y2); if (d && !kn && !tn && !end(y2)) d = null; }
      if (!d && (z = eat(R('began'), v)) > 0) { const e = {}, a = when(z, e), adj = !out.length ? k === many(R('fill'), 0) || v > k : out[out.length - 1].e >= k - 2; let y2 = a; if (a < 0) { const g = dur(some(R('ago'), z)), x = g && eat(R('before'), g[1]); if (x > 0) { e.rel = g[0]; y2 = x; } } if (y2 > 0 && (!W.began0.test(F.slice(pos[v], (pos[z] || F.length) - 1)) || adj)) { y2 = many(R('fill'), y2); if (end(y2)) go({ do: 'shift', ...e }, y2); } }
      if (!d && has('?')) { const i = eat(R('is'), k), l = many(R('link'), i > 0 ? i : k), w = kindAt(l); if (w && (i > 0 ? !/^(?:foi|was|fue)$/.test(K[i - 1].f) : only)) { const s1 = sideAt(many(R('link'), w[1])), e = many(R('fill'), s1 ? s1[1] : w[1]); if (end(e) && (i > 0 || e >= N)) { kn = null; if (i > 0 && eat(X('hasT', '(?:\\w+ )?@T'), k) > 0) tn = true; go({ do: 'ident', side: s1 ? s1[0] : null }, e); if (d) { d.kind = w[0]; for (const r of run) if (r.kind === '?') { r.kind = w[0]; break; } } } } }
      if (d && !tn && (!clean || !kn && y < N && K[y].f === ',') || d && d.do === 'stop' && kn && W.toside.test(K[k].f) && kindAt(k + 1)) d = null;
      if (d) { if (d.do === 'stop' || d.do === 'cancel') { if (!d.none && !d.soft) drop(d); } else if (d.do === 'pause' || d.do === 'resume') for (const r of run) if (!d.kind || r.kind === d.kind) r.paused = d.do === 'pause'; k = push(d, k, y); bound = clean = true; near = -1; continue; }
    }
    const g = eat(R('and'), k); if (g > 0) { if (near === k) near = g; k = g; bound = true; } else { k++; bound = clean = false; }
  }
  return out;
}
// How a request is written in the tests and in the diagnosis: "start:breast/L-5".
const vaShow = c => c.do + (c.kind ? ':' + c.kind : '') + (c.side ? '/' + c.side : '') + (c.off != null && c.do !== 'remind' ? '-' + Math.round(c.off * 10) / 10 : '') + (c.rel != null ? '~' + c.rel : '') + (c.clk ? '@' + (d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'))(new Date(c.clk)) : '') + (c.ml ? '=' + c.ml : '');
// What is left of a text without the requests that are in it, for the records. Not one other word is lost.
function vaRest(text, C, lc) {
  if (!C.length) return String(text || '').trim(); const W = VA_W[lc || vaLc()], A = new RegExp('^(?:[\\s.,;:!?…]|(?:' + W.and + ')(?![a-z0-9]))+'), Z = new RegExp('(?:[\\s,;:]|(?<![a-z0-9])(?:' + W.and + '))+$'), fl = new RegExp('^(?:[\\s.,;:!?…]|(?:' + [W.fill, W.and, W.subj].join('|') + ')(?![a-z0-9]))*$'); const P = []; let a = 0;
  const same = s => { let o = ''; for (const c of s.normalize('NFC')) { const f = vaFold(c); o += f.length === c.length ? f : c; } return o; }; // (one letter for each letter: the places are the same)
  text = String(text).normalize('NFC'); for (const c of [...C, { a: text.length, b: text.length, end: 1 }]) { let s = text.slice(a, c.a), f = same(s), m; if (a > 0 && (m = A.exec(f))) { s = s.slice(m[0].length); f = same(s); } if (!c.end && (m = Z.exec(f))) { s = s.slice(0, m.index); f = same(s); } if (s.trim() && !fl.test(f.replace(/['’-]/g, ' '))) P.push(s.trim()); a = c.b; }
  return P.reduce((x, y) => !x ? y : /[.!?…]$/.test(x) ? x + ' ' + y : x + '. ' + y, '');
}

// ----- doing it: the same functions as a tap (cronometros.js) -----
// One recording, or one sentence written: what was counting when it began, what was done, and what is still to be asked.
let VT = null;
const vaOn = () => typeof tmStart === 'function' && !!me && !VIEWER();
const vaRunning = now => tmList(now).map(v => ({ kind: v.kind, paused: v.paused }));
// (opt.pend: a question of the timer that is on the screen and that this recording may answer)
function vaNew(now) { return VT = { t0: now || Date.now(), run: vaOn() ? vaRunning(now) : [], did: [], qs: [], seen: new Map(), text: '', voice: false }; }
const vaSame = (a, b) => a.kind === b.kind && a.side === b.side && a.off === b.off && a.rel === b.rel && a.clk === b.clk && a.ml === b.ml && a.yes === b.yes;
const vaKinds = () => ({ breast: tr('Peito'), sleep: tr('Sono'), tummy: tr('Bruços'), pump: tr('Tirar leite'), bottle: tr('Biberão'), '?': tr('Cronómetro') });
const vaName = (kind, side) => vaKinds()[kind] + (side ? ' · ' + tr(side === 'B' ? 'Os dois lados' : side === 'L' ? 'Esquerda' : 'Direita') : '');
const vaBase = (c, t0) => { const t = typeof t0 === 'function' ? t0(c.w) : t0; return Math.min(Date.now(), t > 0 ? t : Date.now()); };
const VA_WHY = { running: 'Já há um cronómetro de {a} a contar.', nopause: 'O sono não tem pausa. Diz "acordou" quando acordar.', when: 'Essa hora não dá: é antes do início ou ainda não chegou.', order: 'Essa hora não dá: já houve uma troca de lado ou uma pausa depois.', paused: 'O cronómetro já está em pausa.', counting: 'O cronómetro já está a contar.', same: 'Já está a contar nesse lado.', both: 'Os dois lados já contam ao mesmo tempo.', kind: 'Este cronómetro não tem lados.', gone: 'Esse cronómetro já não está a contar.' };
const vaNo = (d, why, kind) => { d.no = why; d.msg = tx(VA_WHY[why] || VA_WHY.gone, { a: (vaKinds()[kind] || '').toLowerCase() }); return d; };
// Which timer it is said to: the one named, the one begun in this recording, the only one; with more than one, it is asked.
function vaTarget(c) {
  const L = tmList(), ok = v => c.do === 'switch' ? /^(?:breast|pump)$/.test(v.kind) : c.do === 'pause' ? v.kind !== 'sleep' && !v.paused : c.do === 'resume' ? v.paused : c.do === 'ident' ? v.kind === '?' : true;
  const A = L.filter(v => (!c.kind || c.do === 'ident' || v.kind === c.kind) && ok(v)); if (!A.length) return { none: L.filter(v => !c.kind || v.kind === c.kind)[0] || null };
  if (A.length === 1) return { v: A[0] }; const own = VT.did.filter(d => d.do === 'start' && d.id).map(d => d.id), mine = A.filter(v => own.includes(v.id)); if (mine.length) return { v: mine[mine.length - 1] }; if (c.kind) return { v: A[A.length - 1] };
  return { ask: A };
}
function vaAsk(q) { VT.qs = VT.qs.filter(x => !(x.f === q.f && x.id === q.id)); VT.qs.push(q); }
const vaDrop = (id, f) => { VT.qs = VT.qs.filter(q => !(q.id === id && (!f || f === q.f))); };
// After a start: what is still missing. The timer is already counting; without an answer it stays as it is, in sight.
function vaMissing(id, kind, side, ask) { vaDrop(id); if (kind === '?') vaAsk({ f: 'kind', id }); else if (!side && /^(?:breast|pump)$/.test(kind)) vaAsk({ f: 'side', id, kind }); if (ask === 'woke') vaAsk({ f: 'woke', id }); }
// Does one request. Returns what was done, with what it takes to put it back.
function vaDo(c, base, tid) {
  const d = { do: c.do, c: { ...c }, w: c.w, base, was: null, id: null, msg: '' }, minutes = n => n * 60e3; let r;
  if (c.do === 'start') {
    r = tmStart(c.kind, { side: c.side || undefined, at: c.clk != null ? c.clk : base - minutes(c.off || 0) });
    if (!r.ok) return vaNo(d, r.why, c.kind); d.id = r.r.id; d.ok = true; d.kind = c.kind; d.side = c.side; vaMissing(d.id, c.kind, c.side, r.ask);
    d.msg = tx('{a} a contar desde as {b}', { a: vaName(c.kind, c.side), b: hm(r.r.ts) }) + (c.bell != null ? '. ' + tr('Não toca no fim: a app conta o tempo, não faz despertador.') : ''); return d;
  }
  if (c.do === 'remind') { d.no = 'remind'; d.msg = tr('Ainda não sei avisar a uma hora marcada. Usa o relógio do telemóvel. Não comecei nenhum cronómetro.'); return d; }
  if (c.do === 'woke') { const q = VT.qs.find(x => x.f === 'woke'); vaDrop(q && q.id, 'woke'); if (!c.yes) { d.ok = true; d.quiet = true; return d; } const s = tmRun('sleep'); if (!s) return vaNo(d, 'gone'); r = tmStop(s.id, { at: Math.max(s.ts, base) }); if (!r.ok) return vaNo(d, r.why); d.ok = true; d.id = s.id; d.was = r.was; d.msg = tr('Acordou') + ' · ' + hm(r.r.end); return d; }
  const q = c.do === 'side' ? VT.qs.find(x => x.f === 'side') : c.do === 'ml' ? VT.qs.find(x => x.f === 'ml') : c.do === 'when' ? VT.qs.find(x => x.f === 'when') : null;
  if (/^(?:side|ml|when)$/.test(c.do) && !q) return vaNo(d, 'gone');
  const T = tid ? { v: tmView(tid) } : q ? { v: tmView(q.id) } : vaTarget(c);
  if (T.ask) { vaAsk({ f: 'which', id: '', c: { ...c }, base, L: T.ask.map(v => [v.id, v.kind]) }); d.wait = true; d.msg = tr('Qual dos cronómetros?'); return d; }
  if (!T.v) { if (T.none) return vaNo(d, c.do === 'pause' ? T.none.kind === 'sleep' ? 'nopause' : 'paused' : c.do === 'resume' ? 'counting' : c.do === 'switch' ? 'kind' : 'gone'); d.no = 'none'; d.msg = tr('Não há nenhum cronómetro a contar.'); return d; }
  const v = T.v, id = v.id; d.id = id; d.kind = v.kind; const said = c.clk != null ? c.clk : c.off != null ? base - minutes(c.off) : null, at = said != null ? said : Math.max(v.start, base);
  if (c.do === 'query') { d.ok = true; d.quiet = true; d.say = true; d.msg = tx('{a}: {b}', { a: vaName(v.kind, v.both ? 'B' : v.side), b: dur(v.ms) }) + ' · ' + tx('desde as {a}', { a: hm(v.start) }) + (v.paused ? ' · ' + tr('em pausa') : ''); return d; }
  if (c.do === 'ident') { const s0 = VT.did.find(x => x.do === 'start' && x.id === id); if (!c.side && s0 && s0.side && /^(?:breast|pump)$/.test(c.kind)) c = { ...c, side: s0.side }; r = tmIdentify(id, c.kind, { side: c.side || undefined }); if (!r.ok) return vaNo(d, r.why, c.kind); vaDrop(id); d.ok = true; d.note = id; d.id = r.r.id; d.was = r.was; d.kind = c.kind; vaMissing(d.id, c.kind, c.side, r.ask); d.msg = tx('{a} a contar desde as {b}', { a: vaName(c.kind, c.side), b: hm(r.r.ts) }); for (const x of VT.did) if (x.do === 'start' && x.id === id) { x.id = r.r.id; } return d; }
  if (c.do === 'side') { r = tmSetSide(id, c.side); vaDrop(id, 'side'); if (!r.ok) return vaNo(d, r.why); d.msg = vaName(v.kind, c.side); if (r.r.id !== id) for (const x of VT.did) if (x.id === id) x.id = r.r.id; d.id = r.r.id; }
  else if (c.do === 'switch') { if (c.side && c.side === v.side && !v.paused) return vaNo(d, 'same'); r = tmSwitch(id, { side: c.side || undefined, at }); if (r.ok) { vaDrop(id, 'side'); d.msg = vaName(v.kind, c.side || (v.side === 'L' ? 'R' : 'L')); } }
  else if (c.do === 'pause') { r = tmPause(id, { at }); if (r.ok) d.msg = vaName(v.kind) + ' · ' + tr('em pausa'); }
  else if (c.do === 'resume') { r = tmResume(id, { at }); if (r.ok) d.msg = tx('{a} a contar outra vez', { a: vaName(v.kind) }); }
  else if (c.do === 'shift') { r = tmSetStart(id, c.rel != null ? v.start - minutes(c.rel) : said); if (r.ok) d.msg = tx('{a}: começou às {b}', { a: vaName(v.kind), b: hm(r.r.ts) }); }
  else if (c.do === 'cancel') { r = tmCancel(id); if (r.ok) { vaDrop(id); d.msg = tx('{a}: cronómetro cancelado', { a: vaName(v.kind) }); } }
  else if (/^(?:stop|ml|when)$/.test(c.do)) {
    if (v.kind === '?') { vaAsk({ f: 'kind', id, stop: at }); d.wait = true; d.msg = tr('É de quê?'); return d; }
    // forgotten: nobody but the person knows when it ended
    if (v.long && said == null && !(q && q.at)) { vaAsk({ f: 'when', id, kind: v.kind, ml: c.ml, now: at }); d.wait = true; d.msg = tr('A que horas acabou?'); return d; }
    const end = q && q.at || at, ml = c.ml || q && q.ml; if (v.kind === 'bottle' && !(ml > 0)) { vaDrop(id); vaAsk({ f: 'ml', id, at: end }); d.wait = true; d.msg = tr('Quanto bebeu?'); return d; }
    r = tmStop(id, { at: end, ...(ml > 0 ? { ml } : {}) }); if (r.ok) { vaDrop(id); d.msg = tr('Guardado') + ': ' + describe(r.r).filter(Boolean).join(' · '); }
  } else return vaNo(d, 'gone');
  if (!r.ok) return vaNo(d, r.why, v.kind); d.ok = true; d.was = r.was; return d;
}
// Takes back one thing that was done; the record goes back to what it was.
function vaBack(d) {
  if (!d || !d.ok || d.undone || d.quiet) return false; d.undone = true; const cur = recs.get(d.id);
  if (d.do === 'start') { if (cur && !cur.x) put({ ...cur, x: 1 }, true); }
  else if (d.note) { if (!tmUndo(d.id)) { if (cur) put({ ...cur, x: 1 }, true); if (d.was) put({ ...d.was }, true); } for (const x of VT ? VT.did : []) if (x.do === 'start' && x.id === d.id) x.id = d.note; }
  else if (d.was) put({ ...d.was }, true);
  if (VT) vaDrop(d.id); return true;
}
// A request already done, whose words are now others: put right, with the same start. false: it is left as it is.
function vaAmend(d, c, t0) {
  if (!d.ok) { const n = vaDo(c, vaBase(c, t0)); Object.assign(d, { ok: undefined, no: undefined, wait: undefined }, n); return true; }
  if (d.quiet) { d.c = { ...c }; return false; }
  if (VT.did.some(x => x !== d && x.ok && !x.undone && !x.quiet && x.id === d.id && VT.did.indexOf(x) > VT.did.indexOf(d))) { d.c = { ...c }; return false; } // something else was already done to it
  if (d.do === 'start') {
    const v = tmView(d.id); if (!v) { d.c = { ...c }; return false; } let r = null;
    if (c.kind !== d.kind) { if (d.kind === '?') { r = tmIdentify(d.id, c.kind, { side: c.side || undefined }); if (!r.ok) return false; vaDrop(d.id); d.id = r.r.id; } else { vaDrop(d.id); vaBack(d); const n = vaDo({ ...c, off: null, clk: null }, v.start); Object.assign(d, n, { undone: false }); d.c = { ...c }; return true; } }
    else if (c.side && c.side !== d.side) { r = tmSetSide(d.id, c.side); if (!r.ok) return false; d.id = r.r.id; }
    if (c.off !== d.c.off || c.clk !== d.c.clk) { const x = tmSetStart(d.id, c.clk != null ? c.clk : d.base - (c.off || 0) * 60e3); if (x.ok) r = { ...x, ask: r && r.ask }; }
    d.kind = c.kind; d.side = c.side; d.c = { ...c }; vaMissing(d.id, c.kind, c.side, r && r.ask); const w = recs.get(d.id); d.msg = tx('{a} a contar desde as {b}', { a: vaName(c.kind, c.side), b: hm(w.ts) }); return true;
  }
  vaBack(d); Object.assign(d, { undone: false }, vaDo(c, d.base)); return true;
}
// Compares what the text asks for with what was done, and does what is new. ready(c): may it be done now?
function vaSync(text, t0, ready) {
  if (!VT) vaNew(); const C = vaRead(text, { lc: vaLc(), now: Date.now(), run: VT.run, pend: VT.pend || null }); let j = 0, n = 0; VT.C = C;
  C.forEach((c, i) => {
    let d = null; for (let k = j; k < VT.did.length; k++) if (VT.did[k].do === c.do && !VT.did[k].tap) { d = VT.did[k]; j = k + 1; break; }
    if (d && (d.undone || vaSame(d.c, c))) return; // (undone by the person: it does not come back)
    // "para", right after starting one: more likely the end of the talk. It waits for more words, and is not lost
    if (c.soft) { const s = VT.did.slice().reverse().find(x => x.do === 'start'); if (!s || vaBase(c, t0) - s.base < 10e3) return; c.soft = 0; }
    if (!ready(c, C, i)) return; if (d) { if (vaAmend(d, c, t0)) n++; return; }
    d = vaDo(c, vaBase(c, t0)); VT.did.splice(j, 0, d); j++; n++; });
  if (n) { if (typeof haptic === 'function') haptic(); if (typeof render === 'function') render(); if (typeof lockUpdate === 'function') lockUpdate(); }
  return n;
}
/* While the recording goes on (conversa.js), with every partial result and four times a second: starts what is already certain.
   t0: when the person began to say it, a time or a function of the number of words before it. paused: the session of the
   recogniser ended and these words will not change any more. Returns how many things were done now. */
function vaLive(text, t0, paused) {
  if (!vaOn()) return 0; if (!VT) vaNew(); const now = Date.now(); VT.text = text = String(text || '');
  return vaSync(text, t0, (c, C, i) => {
    if (paused && c.open) return true; const rest = text.slice(c.reach || c.b); if (rest.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length >= 2 && !/^[\s,]*(?:n[ãa]o|no|non|ali[áa]s|afinal)(?!\p{L})/iu.test(rest)) return true;
    const key = i + ':' + vaFold(text.slice(c.a)), was = VT.seen.get(i); if (!was || was.key !== key) { VT.seen.set(i, { key, t: now }); return false; }
    return now - was.t >= (c.do === 'start' && (c.kind === '?' || /^\s*\S/.test(text.slice(c.b)) && c.going) ? VA_CALM0 : VA_CALM); });
}
/* The whole text, once: what was not done yet is done, and what is left for the records comes back. */
function vaTake(text, t0) {
  if (!vaOn()) return text; if (!VT) vaNew(); VT.text = text; vaSync(text, t0, () => true); const C = VT.C || []; return C.length ? vaRest(text, C.filter(c => !c.soft)) : text;
}
// ----- what is shown -----
const vaDone = () => VT ? VT.did.filter(d => d.msg && !d.undone && !(d.quiet && !d.say)) : [];
function vaQText(q) { return q.f === 'kind' ? tr('É de quê?') : q.f === 'side' ? tr('De que lado?') : q.f === 'woke' ? tr('O sono ainda está a contar. Acordou?') : q.f === 'ml' ? tr('Quanto bebeu?') : q.f === 'when' ? tr('A que horas acabou?') : tr('Qual dos cronómetros?'); }
function vaQHtml(q, voice) {
  const b = (v, l) => `<button class="btn sm" data-a="vaans" data-v="${esc(v)}">${esc(l)}</button>`, N = vaKinds(), k = VT.qs.indexOf(q);
  const o = q.f === 'kind' ? ['breast', 'sleep', 'tummy', 'pump', 'bottle'].map(x => b(k + '|' + x, N[x])) : q.f === 'side' ? [b(k + '|L', tr('Esquerda')), b(k + '|R', tr('Direita')), ...(q.kind === 'pump' ? [b(k + '|B', tr('Os dois lados'))] : [])] : q.f === 'woke' ? [b(k + '|1', tr('Acordou')), b(k + '|0', tr('Ainda dorme'))]
    : q.f === 'which' ? q.L.map(([id, x]) => b(k + '|' + id, N[x])) : q.f === 'when' ? [b(k + '|now', tr('Agora mesmo')), `<input type="time" id="vawhen" aria-label="${esc(tr('A que horas acabou?'))}">`, b(k + '|t', tr('Guardar'))] : [`<input type="text" id="vaml" inputmode="decimal" autocomplete="off" enterkeyhint="done" aria-label="${esc(tr('Quanto bebeu?'))}" style="max-width:7rem"> <span>${IMPERIAL ? 'oz' : 'ml'}</span>`, b(k + '|m', tr('Guardar'))];
  return `<div class="vaq" role="group"><p><b data-t>${esc(vaQText(q))}</b></p><div class="row" style="flex-wrap:wrap">${o.join('')}</div></div>`;
}
function vaHtml() {
  const D = vaDone(); return D.map(d => `<p class="vad" role="status" style="display:flex;align-items:center;gap:.6rem;margin:.3rem 0"><span style="flex:1" data-t>${esc(d.msg)}</span>${d.ok && !d.quiet ? `<button class="btn sm" data-a="vaundo" data-v="${VT.did.indexOf(d)}">Anular</button>` : ''}</p>`).join('') + (VT && VT.qs.length ? vaQHtml(VT.qs[0]) : '');
}
// In the recording sheet: only drawn again when something changed, so a tap never lands on what is moving.
function vaDraw() { const el = $('#valive'); if (!el || !VT) return; const h = vaHtml(); if (el.dataset.h === h) return; el.innerHTML = h; el.dataset.h = h; el.hidden = !h; if (typeof trDom === 'function') trDom(el); }
// The question that is left, on its own, and what was done; with "Mãos livres" it is said and the answer is heard.
function vaSheet() {
  if (!VT || !VT.qs.length && !vaDone().length) return false; const q = VT.qs[0];
  openSheet(`<h3>${q ? esc(vaQText(q)) : 'Cronómetros'}<button class="btn sm" data-a="close">Fechar</button></h3><div id="valive"></div>${q ? '<button class="btn wide" style="margin-top:.8rem" data-a="vamic">Responder a falar</button>' : ''}`); vaDraw();
  if (q && LS.get('handsFree', false) && VT.voice) lgSay(vaDone().filter(d => !d.said && (d.said = 1)).map(d => d.msg).concat(vaQText(q)).join('. ')).then(() => { if (VT && VT.qs[0] === q && $('#valive') && document.body.classList.contains('open')) EXTRA_ACTIONS.vamic(); });
  return true;
}
function vaToast() {
  const D = vaDone(); if (!D.length) return; const el = $('#toast'), any = D.some(d => d.ok && !d.quiet), m = D.map(d => d.msg).join('. ');
  el.innerHTML = `<span data-t>${esc(m)}</span>` + (any ? '<button data-a="vaundo">Anular</button>' : ''); trDom(el); el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 9000);
  if (VT.voice && (LS.get('handsFree', false) || D.some(d => d.say))) lgSay(m);
}
// A sentence with nothing but requests: the question that is missing, or a message with "Anular".
function vaShowEnd() { if (VT.qs.length) vaSheet(); else { document.body.classList.remove('open'); vaToast(); } }
/* From lgSubmit, lgTalk and the assistant: does the requests of a sentence and returns what is left to log. '' : there was nothing else. */
function vaText(text, o) {
  o = o || {}; if (!vaOn()) return text; if (!o.live || !VT) { const pend = o.pend; vaNew(); VT.pend = pend || null; } VT.voice = !!o.voice;
  const rest = vaTake(text, o.t0 || VT.when || VT.t0); VT.live = false; if (!VT.did.length) return text; if (!rest) { vaShowEnd(); return ''; } vaToast(); return rest;
}
// After the records of the same talk were saved: the question about the timer, if nobody answered it yet.
function vaLater() { if (VT && VT.qs.length && VT.qs.some(q => tmView(q.id) || q.f === 'which' || q.f === 'woke')) setTimeout(() => { if (!document.body.classList.contains('open')) vaSheet(); }, 400); }
function vaAnswer(q, v) {
  const at = q.f === 'when' ? q.now : Date.now(); let c = null;
  if (q.f === 'kind') c = { do: 'ident', kind: v, side: null }; else if (q.f === 'side') c = { do: 'side', side: v }; else if (q.f === 'woke') c = { do: 'woke', yes: v === '1' };
  else if (q.f === 'which') { VT.qs = VT.qs.filter(x => x !== q); const d = vaDo(q.c, q.base, v); d.tap = 1; VT.did.push(d); return d; }
  else if (q.f === 'ml') c = { do: 'ml', ml: v }; else c = v === 'now' ? { do: 'when', clk: q.now } : { do: 'when', clk: v };
  const d = vaDo(c, at, /^(?:kind|side|ml|when)$/.test(q.f) ? q.id : null); d.tap = 1; if (!d.no) VT.did.push(d); else toast(d.msg);
  if (q.f === 'kind' && q.stop && d.ok) { VT.qs = []; const s = vaDo({ do: 'stop', clk: q.stop }, q.stop, d.id); s.tap = 1; VT.did.push(s); } return d;
}
const vaIn = () => !!(VT && VT.with && VT.with === lgCtx && $('#valive') && $('#sheet [data-a="lgsave"]')); // shown inside the confirmation of the records
if (typeof EXTRA_ACTIONS === 'object') Object.assign(EXTRA_ACTIONS, {
  vaans(d) {
    if (!VT) return; const s = String(d.v), q = VT.qs[+s.slice(0, s.indexOf('|'))]; let v = s.slice(s.indexOf('|') + 1); if (!q) return;
    if (q.f === 'ml') { v = uOut('ml', pNum($('#vaml').value)); if (!(v > 0)) return toast(IMPERIAL ? 'Indica a quantidade em oz' : 'Indica a quantidade em ml'); }
    if (q.f === 'when' && v === 't') { const m = /^(\d\d):(\d\d)$/.exec($('#vawhen').value); if (!m) return $('#vawhen').focus(); const x = new Date(); x.setHours(+m[1], +m[2], 0, 0); if (+x > Date.now()) x.setDate(x.getDate() - 1); v = +x; }
    vaAnswer(q, v); render(); if (typeof lockUpdate === 'function') lockUpdate(); if (typeof cvRun !== 'undefined' && cvRun) return vaDraw(); if (vaIn()) return vaDraw(); if (VT.qs.length) vaSheet(); else vaShowEnd();
  },
  vaundo(d) {
    if (!VT) return; const L = d.v != null && d.v !== '' ? [VT.did[+d.v]] : VT.did.slice().reverse(); let n = 0; for (const x of L) if (vaBack(x)) n++;
    if (n) { haptic(); render(); if (typeof lockUpdate === 'function') lockUpdate(); } if ($('#valive') && document.body.classList.contains('open')) { vaDraw(); if (typeof cvRun !== 'undefined' && cvRun) return; } if (n) toast('Anulado');
  },
  vamic() { if (!VT || !VT.qs.length) return; const q = VT.qs[0]; micStart({ btn: $('#sheet [data-a="vamic"]'), quiet: true, onEnd(text) { if (text && text.trim() && VT && VT.qs[0] === q) vaHear(text); } }); }
});
// What is said to the question on the screen. Anything that is no answer is said to be so, and nothing changes.
function vaHear(text) {
  const q = VT.qs[0], C = vaRead(text, { lc: vaLc(), now: Date.now(), run: vaRunning(), pend: q.f }), c = C[0]; const no = () => { toast(tx('Não percebi: «{a}»', { a: text })); };
  if (!c) { if (q.f === 'which') { const R = vaRead(text, { lc: vaLc(), now: Date.now(), run: [{ kind: '?' }], pend: 'kind' })[0], v = R && R.do === 'ident' && q.L.find(x => x[1] === R.kind); if (v) return EXTRA_ACTIONS.vaans({ v: '0|' + v[0] }); } return no(); }
  const v = c.do === 'ident' && q.f === 'kind' ? c.kind : c.do === 'side' ? c.side : c.do === 'woke' ? c.yes ? '1' : '0' : null;
  if (v != null) { VT.qs[0] = q; vaAnswer(q, v); if (c.do === 'ident' && c.side && VT.qs[0] && VT.qs[0].f === 'side') vaAnswer(VT.qs[0], c.side); render(); return VT.qs.length ? vaSheet() : vaShowEnd(); }
  if (c.do === 'ml' || c.do === 'when') { vaAnswer(q, c.do === 'ml' ? c.ml : c.clk != null ? c.clk : Date.now() - c.off * 60e3); render(); return VT.qs.length ? vaSheet() : vaShowEnd(); }
  no();
}
if (typeof module === 'object' && module.exports) module.exports = { vaRead, vaShow, vaRest, vaFold, VA_W };
