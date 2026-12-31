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
    neg: '(?:nao|nunca|sem|ja nao|evita|esqueci me de|esquecemo nos de|esqueci de|esqueceu se de|nem|escusas de|como|quando|se|antes de|depois de|posso|podemos|devo|devia|deveria|deviamos|devemos|(?:disse|mandou|pediu|falou|diz|manda|pede)(?: (?:me|nos))?(?: (?:para|pra|que))?|ia|iamos|iam)(?: (?:me|te|lhe|se|eu|posso|podes|consigo|e que))*',
    corr: 'nao espera|nao|alias|ou melhor|quer dizer|quero dizer|digo|afinal|desculpa|enganei me|perdao|corrijo|espera', back: '(?:esquece|cancela|deixa(?: estar| la)?|nao e preciso|ja nao e preciso|nao quero|para com isso)(?: (?:o|esse|isso))?',
    and: 'e depois|e entao|e agora|e|depois(?! d[eoa]s? | $)|mas|e tambem|entretanto', other: '(?:outro|outra|um|mais um)(?= (?:para|pra|pro|de|do|da) )',
    int: { breast: '(?:vou|vamos)(?: agora)? (?:lhe )?dar(?: lhe)?(?: agora)?(?: de| a)? (?:mamar|mama|maminha|peito)|(?:vou|vamos)(?: agora)? amamentar(?: l?[oa])?|vai(?: agora| comecar a)? mamar|vamos(?: agora)? mamar', pump: '(?:vou|vamos)(?: agora| comecar a)? (?:tirar|extrair|bombear|ordenhar)(?: o| um)?(?: meu)?(?: bocadinho de| pouco de)?(?: leite)?', sleep: 'vai(?: agora)? (?:dormir|adormecer|nanar|fazer (?:a|uma|oo) ?(?:sesta|soneca)?|para (?:a sesta|a caminha|o berco))|(?:vou|vamos)(?: agora)? (?:por?|deitar|deita|adormecer|adormece|meter|mete)(?: l?[oa])?(?: (?:o|a) (?:bebe|menin[oa]))?(?: a (?:dormir|nanar|fazer a sesta)| na (?:cama|caminha)| no berco)', tummy: '(?:vou|vamos)(?: agora)? (?:por?|virar?|meter?|deitar?)(?: l?[oa])?(?: (?:o|a) (?:bebe|menin[oa]))? (?:de brucos|de barriga para baixo)|vai(?: agora)? (?:ficar|estar)(?: agora)? (?:de brucos|de barriga para baixo)|(?:vou|vamos|vai)(?: agora)? fazer(?: o)?(?: tempo de)? brucos' },
    bad: /^(?:vou|vamos)(?: agora)? (?:deitar?|adormecer?|por?|meter?)(?: l?[oa])?$|(?:tirar|extrair)(?: o| um)?(?: meu)?$/,
    sw: '(?:(?:troca|trocar|muda|mudar|passa|passar|mudou|trocou|passou|troquei|mudei|virou|vira|virei|passei)(?: (?:o|a|lhe|me|agora|se))?(?: (?:de|para|pra|pro|ao|do))?(?: (?:o|a))?|agora(?: e)?(?: (?:do|da|no|na|o|a|ao|para a|para o))?|(?:e )?(?:o|do|no|na|para o))',
    sw2: '(?:(?:outr[oa] )?(?:lado|mama|maminha|peito|seio)|outr[oa])', sw1: '(?:lado|mama|maminha|peito|seio)', to: 'para (?:o|a)(?: (?:lado|mama|peito))?',
    pause: '(?:(?:poe|por|mete|meter|coloca|fica|ficou)(?: (?:o|a|em|na))?(?: @T)?(?: (?:em|na))? pausa|(?:faz|fazer|fazemos|vamos fazer|fizemos)(?: (?:uma|a))? pausa|pausa|pausar|pause|interrompe|interromper|suspende|suspender)', resume: '(?:(?:podes|pode|vamos) )?(?:continua|continuar|continue|retoma|retomar|retome|recomeca|recomecar|recomece|voltou|volta|voltar|volte|voltamos)(?: a (?:contar|mamar))?|(?:tira|sai|tirar)(?: (?:a|da|de|o|@T))* pausa',
    stop: '(?:ja )?(?:(?:podes|pode) )?(?:para|parar|pare|parou|parei|paramos|termina|terminar|termine|terminou|terminei|acaba|acabar|acabe|acabou|acabei|acabamos|esta acabad[oa]|desliga|desligar|fecha|deixou|stop|fim|finaliza|finalizar|encerra)', save: '(?:guarda|guardar|guarde|grava|gravar|salva|salvar)', toside: /^para$/,
    cancel: '(?:cancela|cancelar|cancele|apaga|apagar|apague|anula|anular|esquece|elimina|eliminar|descarta|deita fora|tira|remove)(?: (?:o|a|este|esse|isso|lo|la))?',
    query: '(?:e )?(?:ha )?(?:ja )?quanto tempo(?: e que)?(?: ja)?(?: (?:passou|leva|vai|tem|dura|esta|estamos|vamos|conta|marca|comecou|corre|correu))*(?: a contar)?|quanto (?:marca|vai|leva)(?=(?: (?:o|a))? @T)|quantos minutos(?: ja)? (?:passaram|leva|vao|tem|sao)',
    began: '(?:ja )?(?:afinal )?(?:comecou|comecei|comecamos|comecaram|iniciou|foi|arrancou)(?: a (?:contar|mamar|dormir|tirar leite))?', began0: /^(?:ja )?(?:afinal )?foi$/, before: 'antes|mais cedo|atras', ago: '(?:ha|faz|tem)(?: (?:cerca de|uns|umas|quase|mais ou menos|ai|ja))*', since: '(?:desde|a contar d|a partir d)', at: 'as|a|pelas|das|da|ao|desde as|desde a|desde o|a partir das|por volta das',
    is: '(?:(?:o|este|esse) )?(?:@T )?(?:e|era|foi)|(?:para|pra)', drank: '(?:bebeu|mamou|tomou|foram|sao|eram)', empty: '(?:ja )?(?:bebeu|mamou|tomou) (?:tudo|(?:o|a) (?:biberao|mamadeira) (?:todo|toda|inteir[oa]))', ml: 'ml|mililitros?|mls',
    now: 'agora|ja', rem: '(?:avisa|avisar|avise|lembra|lembrar|lembre|recorda|chama|alerta|notifica|acorda|apita) (?:me|nos)|(?:avisa|lembra)|(?:me|nos) (?:avisa|avise|lembra|lembre|chama|acorda)', remn: '(?:alarme|despertador|lembrete|aviso|alerta)', fut: '(?:daqui a|dentro de|em|passad[oa]s?)', yes: 'sim acordou|sim|acordou|ja acordou|claro', no: 'nao acordou|ainda dorme|ainda nao|continua a dormir|nao',
    noon: 'meio dia', midn: 'meia noite', join: 'e', less: 'menos', half: 'meia', quarter: '(?:um )?quarto', q3: 'tres quartos', hour: 'horas?|h', min: 'minutos?|minutinhos?|min|mins', sec: 'segundos?', halfh: 'meia hora|meia horinha', quarth: '(?:um )?quarto de hora', q3h: 'tres quartos de hora', pm: '(?:da|a|de) (?:tarde|noite)', am: '(?:da|de) (?:manha|madrugada)'
  },
  en: {
    st: '(?:start|begin)(?: now)?', T: '(?:timer|stopwatch|chronometer|clock)', vb: '(?:start|set|put|begin|run|open|create|add|make|need|want|get|turn on|launch|use)(?: (?:me|on|up|off|now|us|him|her|down))*',
    ct: '(?:counting(?: the time)?|running|timing)', ct0: '(?:start|begin|keep) (?:counting|timing)(?: the time)?|count the time|time(?= (?:the|his|her|this|a) (?:feed|nap|sleep|breast|bottle|pump|tummy))',
    K: { pump: '(?:breast )?pump(?:ing)?(?: (?:some )?milk)?|express(?:ing)?(?: milk)?', bottle: 'bottles?|bottle feed(?:ing)?', tummy: 'tummy time|(?:on )?(?:his|her|the)? ?tummy|on (?:his|her) (?:tummy|front)', sleep: 'sleep|sleeping|naps?|nap time|bedtime', breast: 'breast ?feed(?:ing)?|nursing|nurse|breasts?|feeds?|feeding|boobs?' },
    S: { B: 'both(?: sides| breasts)?', L: 'left', R: 'right' }, link: 'for|to|the|a|an|on|of|his|her|him|baby|this|that|it|with|side|in|my|s|time',
    fill: 'please|thanks|thank you|now|right now|ok|okay|so|well|um|uh|er|hey|just|then|again|too|yes|could you|can you|would you|for me', subj: 'he|she|the baby|baby|now|i|we',
    neg: '(?:not|don t|do not|didn t|did not|never|forgot to|forgot|without|how to|how do i|when|if|can t|won t|(?:can|should|could|may|must|shall|do) (?:i|we)(?: (?:need|have))?|(?:said|says|told|asked)(?: (?:me|us))?|(?:was|were) going|(?:i|we|he|she|they) would|meant)(?: (?:to|you|i))*', corr: 'no wait|no|sorry|i mean|actually|wait|rather|make that', back: '(?:forget it|forget that|never ?mind|cancel(?: that| it)?|scrap that)',
    and: 'and then|and also|and|then|also|but', other: '(?:another|one|another one|a second one)(?= for )',
    int: { breast: '(?:i m|we re|i am|we are) (?:going to|gonna|about to) (?:breast ?feed|nurse|feed)(?: (?:him|her|the baby))?|(?:he s|she s) (?:going to|gonna|about to) (?:breast ?feed|nurse)', pump: '(?:i m|i am) (?:going to|gonna|about to) (?:pump|express)(?: (?:some )?milk)?', sleep: '(?:he s|she s|he is|she is|baby s|baby is) (?:going to|gonna|about to|off to) (?:go to )?(?:sleep|nap|have a nap|take a nap)|(?:i m|we re|i am) (?:putting|going to put) (?:him|her|the baby) (?:down(?: for a nap)?|to (?:sleep|bed))', tummy: '(?:i m|we re) (?:putting|going to put) (?:him|her|the baby) on (?:his|her) (?:tummy|front)|(?:he s|she s|we re) (?:going to|about to) (?:do|have) (?:some )?tummy time' }, bad: /^$/,
    sw: '(?:(?:switch|switched|swap|swapped|change|changed|move|moved|go)(?: (?:to|the|over|over to|it to))*(?: (?:the|a))?|now(?: (?:on|to|it s))?(?: (?:the|on the))?|the)', sw2: '(?:(?:other )?(?:sides?|breasts?|boob)|other(?: one)?)', sw1: '(?:sides?|breasts?|boob|one)', to: 'to the',
    pause: '(?:pause|paused|put (?:it|the @T) on pause|hold(?: on)?(?= the @T)|take a break|taking a break)', resume: '(?:resume|continue|carry on|unpause|restart|keep going|go on)(?: (?:counting|feeding))?',
    stop: '(?:(?:(?:is|has|s) )?(?:finished|ended|stopped|done|over)|stop|stopped|end|ended|finish|finished|done|all done|it stopped|it ended|he stopped|she stopped|he finished|she finished|he s done|she s done)(?: (?:feeding|nursing|pumping|counting|with))?', save: '(?:save|keep)', toside: /^$/,
    cancel: '(?:cancel|delete|discard|forget|scrap|remove)(?: (?:the|that|this|it))?', query: 'how long(?: (?:has|have|is|was|s))?(?: (?:it|he|she|that|the|we))?(?: (?:been|running|going|on|so far|feeding|counting|@T))*|how many minutes(?: (?:so far|is it|has it been))?|how much time(?: (?:has|is))?(?: passed)?',
    began: '(?:it |he |she |we |that )?(?:actually )?(?:started|began|was)(?: (?:feeding|sleeping|nursing|counting))?', began0: /was$/, before: 'earlier|before|sooner', ago: '(?:about|around)?', agoAfter: 'ago', since: 'since', at: 'at|since|around|about|from',
    is: '(?:(?:it|that) (?:is|was)|it s|that s|the @T is)(?: (?:for|a))?|for', drank: '(?:he had|she had|he drank|she drank|drank|had|it was|took)', empty: '(?:(?:has|had|s) )?(?:already )?(?:drank|drunk|finished|had|took) (?:it all|all of it|everything|the (?:whole|entire) (?:bottle|thing))', ml: 'ml|mls|millilit(?:re|er)s?',
    now: 'now', rem: '(?:remind|alert|warn|tell|notify|wake|call|buzz|ping) (?:me|us)(?: up)?', remn: '(?:alarm|reminder|alert)', fut: '(?:in|within)', yes: 'yes|yeah|yep|(?:he|she) woke up|woke up|he s awake|she s awake', no: 'no|nope|still asleep|still sleeping|not yet',
    noon: 'noon|midday', midn: 'midnight', join: 'and', less: '', half: 'half', quarter: '(?:a )?quarter', q3: 'three quarters', hour: 'hours?|h|hrs?', min: 'minutes?|mins?|min', sec: 'seconds?|secs?', halfh: 'half an hour|half hour', quarth: '(?:a )?quarter of an hour', q3h: 'three quarters of an hour', pm: 'pm|p m|in the (?:afternoon|evening)|at night', am: 'am|a m|in the morning'
  },
  es: {
    st: '(?:empieza|empezar|comienza|inicia|iniciar)(?: (?:ya|ahora))?', T: '(?:timer|temporizador|cronometro|contador|crono)', vb: '(?:pon|poner|ponga|ponme|pone|inicia|iniciar|empieza|empezar|comienza|arranca|arrancar|abre|abrir|crea|crear|activa|activar|enciende|haz|dale|quiero|necesito|lanza|usa)(?: (?:me|nos|ya|ahora|a))*',
    ct: '(?:(?:ya )?a (?:contar|correr)(?: el tiempo)?|el tiempo a contar)', ct0: '(?:cuenta|contar)(?: me)? el tiempo|(?:empieza|comienza|empezar)(?: ya)? a (?:contar|cronometrar)(?: el tiempo)?|cronometra|cronometrar',
    K: { pump: '(?:sacar|extraer|sacarme|extraerme)(?: me)?(?: la)? leche|extraccion(?: de leche)?|sacaleches', bottle: 'biberon|biberones|mamadera|tetero|dar el biberon', tummy: 'boca abajo|bocabajo', sleep: 'sueno|siesta|siestecita|dormir|dormida', breast: 'dar(?: le)?(?: de)?(?: el)? (?:mamar|pecho|teta)|pechos?|tetas?|tomas?|mamar|amamantar|lactancia|senos?' },
    S: { B: '(?:los )?dos lados|(?:los )?dos pechos|ambos(?: lados| pechos)?|ambas', L: 'izquierd[oa]', R: 'derech[oa]' }, link: 'para|de|del|al|a|el|la|los|las|en|con|un|una|que|lado|bebe|nin[oa]|su|este|esta|ese|tiempo',
    fill: 'por favor|porfa|gracias|ahora|ahora mismo|ya|pues|vale|venga|ok|si|bueno|a ver|oye|mira|eh|eem|mm|entonces|otra vez|tambien|un rato|un ratito|un poco', subj: 'el|ella|(?:el|la) (?:bebe|nin[oa]|peque)|ahora|yo',
    neg: '(?:no|nunca|sin|se me olvido|olvide|me olvide de|como|cuando|si|antes de|despues de|puedo|podemos|debo|debemos|deberia|(?:dijo|dice|pidio|mando|pide)(?: (?:de|que))?|(?:iba|ibamos|iban)(?: a)?)(?: (?:me|te|le|yo|puedo))*', corr: 'no espera|no|perdon|mejor dicho|digo|quiero decir|espera|al final', back: '(?:olvidalo|cancela(?: lo)?|dejalo|cancelalo|no hace falta)',
    and: 'y luego|y despues|y ahora|y tambien|y|luego(?! $)|despues(?! del? | $)|pero', other: '(?:otro|otra|uno)(?= (?:para|de|del) )',
    int: { breast: '(?:voy|vamos)(?: ahora)? a (?:dar(?: le)?(?: de| el)? (?:mamar|pecho|teta)|darle(?: de| el)? (?:mamar|pecho|teta)|amamantar)|va(?: ahora)? a mamar', pump: '(?:me )?(?:voy|vamos)(?: ahora)? a (?:sacar|sacarme|extraer|extraerme)(?: la)? leche', sleep: 'va(?: ahora)? a (?:dormir|dormirse|echar(?:se)? (?:la|una) siesta)|(?:lo |la )?(?:voy|vamos)(?: ahora)? a (?:poner|acostar|ponerlo|ponerla|acostarlo|acostarla)(?: a dormir)?', tummy: '(?:lo |la )?(?:voy|vamos)(?: ahora)? a (?:poner|ponerlo|ponerla)(?: al? (?:bebe|nin[oa]))? boca abajo|va(?: ahora)? a estar boca abajo' }, bad: /a (?:poner|ponerlo|ponerla)$/,
    sw: '(?:(?:cambia|cambiar|cambio|pasa|pasar|paso|cambie|cambiamos)(?: (?:de|al|a|la|el|lo|ahora|para))*|ahora(?: (?:en|al|a|del|con))?(?: (?:el|la))?|(?:el|al))', sw2: '(?:(?:otr[oa] )?(?:lado|pecho|teta|seno)|otr[oa])', sw1: '(?:lado|pecho|teta|seno)', to: '(?:para|a) (?:el|la)',
    pause: '(?:(?:pon|poner)(?: (?:el|en|la))?(?: @T)?(?: en)? pausa|(?:haz|hacer|hacemos)(?: una)? pausa|pausa|pausar|interrumpe|suspende)', resume: '(?:continua|continuar|sigue|seguir|reanuda|reanudar|retoma|retomar|vuelve a (?:contar|mamar)|quita(?: la)? pausa)(?: contando| mamando)?',
    stop: '(?:ya )?(?:para|parar|pare|paro|deten|detener|termina|terminar|termino|ha terminado|acaba|acabar|acabo|ha acabado|ha parado|apaga|stop|fin|finaliza)', save: '(?:guarda|guardar)', toside: /^para$/,
    cancel: '(?:cancela|cancelar|borra|borrar|anula|anular|olvida|elimina|descarta|quita)(?: (?:el|la|este|ese|lo))?', query: '(?:hace )?(?:ya )?cuanto tiempo(?: (?:ha pasado|lleva|llevamos|va|paso|tiene|hace|dura|esta))*(?: contando)?|cuantos minutos(?: (?:lleva|van|han pasado|son))?',
    began: '(?:ya )?(?:al final )?(?:empezo|empece|empezamos|comenzo|inicio|fue|ha empezado|arranco)(?: a (?:contar|mamar|dormir))?', began0: /fue$/, before: 'antes', ago: '(?:hace)(?: (?:unos|unas|casi|como))*', since: 'desde', at: 'a las|a la|desde las|desde la|a|al|a eso de las|sobre las',
    is: '(?:(?:el|este|ese) )?(?:@T )?(?:es|era|fue)|para', drank: '(?:bebio|tomo|ha bebido|ha tomado|se tomo|fueron|son)', empty: '(?:ya )?(?:(?:se|lo|la) )*(?:ha )?(?:bebio|tomo|bebido|tomado) (?:todo el biberon|toda la mamadera|todo|(?:el biberon|la mamadera) enter[oa])', ml: 'ml|mililitros?',
    now: 'ahora|ya', rem: '(?:avisame|avisar me|recuerdame|despiertame|llamame|alertame|avisa)', remn: '(?:alarma|despertador|recordatorio|aviso)', fut: '(?:dentro de|en|de aqui a)', yes: 'si|se desperto|ya se desperto|desperto|claro', no: 'no|sigue durmiendo|todavia no|aun no',
    noon: 'mediodia', midn: 'medianoche', join: 'y', less: 'menos', half: 'media', quarter: 'cuarto', q3: 'tres cuartos', hour: 'horas?|h', min: 'minutos?|minutitos?|min', sec: 'segundos?', halfh: 'media hora|media horita', quarth: '(?:un )?cuarto de hora', q3h: 'tres cuartos de hora', pm: '(?:de|por) la (?:tarde|noche)', am: '(?:de|por) la (?:manana|madrugada)'
  },
  fr: {
    st: '(?:commence|commencer|commencez|demarre|demarrer)(?: maintenant)?', T: '(?:timer|minuteur|chronometre|chrono|compteur|minuterie)', vb: '(?:mets|met|mettez|mettre|lance|lancer|lancez|demarre|demarrer|commence|commencer|commencez|ouvre|ouvrir|cree|active|fais|je veux|j ai besoin d|il me faut|declenche)(?: (?:moi|nous|en marche|en route|maintenant))*',
    ct: '(?:a (?:compter|chronometrer)(?: le temps)?|en marche|en route)', ct0: '(?:compte|compter|comptez)(?: moi)? le temps|(?:commence|commencez|commencer) a (?:compter|chronometrer)(?: le temps)?|chronometrer|chronometrez',
    K: { pump: '(?:tirer|tire|extraire|exprimer)(?: (?:mon|le|du))? lait|tirage(?: de lait)?|tire lait|extraction', bottle: 'biberons?|bib|donner le biberon', tummy: '(?:sur|a plat) (?:le )?ventre|plat ventre', sleep: 'sommeil|siestes?|dodo|dormir|sieste', breast: '(?:donner|donne) (?:le sein|la tetee|a teter)|seins?|tetees?|teter|allaiter|allaitement' },
    S: { B: '(?:les )?deux cotes|(?:les )?deux seins|(?:les )?deux', L: 'gauche', R: 'droite?' }, link: 'pour|de|du|des|d|l|le|la|les|a|au|aux|sur|un|une|avec|cote|bebe|son|sa|ce|cette|qui|que|temps|en',
    fill: 's il te plait|s il vous plait|stp|merci|maintenant|tout de suite|la|alors|bon|ok|oui|euh|heu|hein|ben|bah|voila|dis|ecoute|encore|aussi|un peu|tu peux|peux tu|pouvez vous', subj: 'il|elle|(?:le|la) (?:bebe|petit|petite)|bebe|maintenant|je|on',
    neg: '(?:ne|n|pas|jamais|sans|oublie de|j ai oublie de|comment|quand|si|avant de|apres|je peux|puis je|on peut|je dois|dois je|je devrais|devrais je|(?:a dit|dit|demande|a demande)(?: de)?|allais|allait|allions)(?: (?:pas|le|la|me|je|deja))*', corr: 'non attends|non|pardon|je veux dire|plutot|en fait|attends|enfin|finalement', back: '(?:oublie(?: ca)?|annule(?: ca)?|laisse tomber|laisse)',
    and: 'et puis|et ensuite|et maintenant|et aussi|et|puis|ensuite|mais', other: '(?:un autre|une autre|un deuxieme)(?= (?:pour|de|du|d) )',
    int: { breast: '(?:je vais|on va|je m apprete a) (?:(?:lui )?donner (?:le sein|la tetee|a teter)|allaiter)|(?:il|elle) va (?:teter|prendre le sein)|va teter', pump: '(?:je vais|je m apprete a) (?:tirer|extraire|exprimer)(?: (?:mon|le|du))? lait', sleep: 'va (?:dormir|s endormir|faire (?:la|une|sa) sieste|faire dodo)|(?:je vais|on va) (?:le|la) (?:coucher|mettre au lit)', tummy: '(?:je vais|on va) (?:le|la) mettre sur le ventre|va (?:rester|etre) sur le ventre' }, bad: /^$/,
    sw: '(?:(?:change|changer|changez|passe|passer|change|bascule|on change|on passe)(?: (?:de|au|a|du|sur|l|le|la|cote))*|maintenant(?: (?:a|au|du|sur|le|la|c est))*|(?:l|a l))', sw2: '(?:(?:autre )?(?:cotes?|seins?)|autre)', sw1: '(?:cotes?|seins?)', to: '(?:a|vers la|vers le|au)',
    pause: '(?:(?:mets|met|mettre)(?: (?:le|en|la))?(?: @T)?(?: (?:en|sur))? pause|(?:fais|faire|on fait)(?: une)? pause|pause|en pause|suspends|interromps)', resume: '(?:continue|continuer|continuez|reprends|reprendre|reprend|reprenez|relance|enleve la pause|on reprend)(?: (?:a compter|de compter))?',
    stop: '(?:(?:c )?est )?(?:arrete|arreter|arretez|stop|termine|terminer|fini|finis|finir|fin|s est arrete|s est arretee|il a fini|elle a fini|il a arrete|elle a arrete|eteins)(?: de (?:teter|compter|tirer))?', save: '(?:enregistre|enregistrer|sauvegarde|garde)', toside: /^$/,
    cancel: '(?:annule|annuler|supprime|supprimer|efface|oublie|enleve)(?: (?:le|la|ce|ca))?', query: '(?:ca fait |depuis |il y a )?combien de (?:temps|minutes)(?: (?:ca fait|s est ecoule|est passe|deja|depuis|il|elle|tourne|on en est))*',
    began: '(?:ca |il |elle |on |c )?(?:a |etait |avait )?(?:en fait )?(?:commence|demarre|debute|etait)(?: a (?:teter|dormir|compter))?', began0: /etait$/, before: 'avant|plus tot', ago: '(?:il y a)(?: (?:environ|a peu pres|presque))*', since: 'depuis', at: 'a|vers|depuis|a partir de',
    is: '(?:(?:le|ce) @T )?(?:c est|c etait|est)(?: (?:pour|celui de|celui du))?|pour', drank: '(?:il a bu|elle a bu|a bu|bu|a pris|c etait)', empty: '(?:a )?(?:deja )?(?:tout (?:bu|pris)|bu (?:tout|le biberon en entier))', ml: 'ml|millilitres?',
    now: 'maintenant|tout de suite', rem: '(?:previens|prevenez|rappelle|rappelez|reveille|reveillez|alerte|avertis|appelle)(?: (?:moi|nous))', remn: '(?:alarme|reveil|rappel|alerte)', fut: '(?:dans|d ici)', yes: 'oui|(?:il|elle) s est reveillee?|(?:il|elle) est reveillee?|reveille', no: 'non|(?:il|elle) dort encore|pas encore',
    noon: 'midi', midn: 'minuit', join: 'et', less: 'moins', half: 'demie?', quarter: '(?:le |un )?quart', q3: 'trois quarts', hour: 'heures?|h', min: 'minutes?|min|mn', sec: 'secondes?', halfh: '(?:une )?demi heure', quarth: '(?:un )?quart d heure', q3h: 'trois quarts d heure', pm: '(?:de l apres midi|du soir)', am: '(?:du matin)'
  }
};
// "a avó disse que bebeu tudo"; "não bebeu tudo"; "será que bebeu tudo"
const VA_HEAR = { pt: '(?:(?:o|a) \\w+|\\w+) (?:disse|diz|contou|avisou|falou)(?: (?:me|nos|lhe|pra mim))? que', en: '(?:the \\w+|\\w+) (?:said|says|told (?:me|us))(?: that)?', es: '(?:(?:el|la) \\w+|\\w+)(?: me| nos)? (?:dijo|dice|ha dicho|aviso)(?: que)?', fr: '(?:(?:le|la) \\w+|\\w+)(?: m| nous)? (?:a dit|dit)(?: que?)?' };
const VA_UNSURE = { pt: '(?:sera que|nao sei se|nao tenho a certeza se)(?: (?:ele|ela|(?:o|a) (?:bebe|menin[oa])))?', en: '(?:i wonder if|i don t know if|not sure if|i m not sure if)(?: (?:he|she|the baby))?', es: '(?:sera que|no se si|me pregunto si)(?: (?:el|ella|(?:el|la) (?:bebe|nin[oa])))?', fr: '(?:je ne sais pas s|je ne sais pas si|je sais pas s|je me demande s|est ce qu|est ce que)(?: (?:il|elle|bebe))?' };
const VA_DENY = { pt: '(?:ainda )?nao (?:bebeu|mamou|tomou) (?:tudo|(?:o|a) (?:biberao|mamadeira) (?:todo|toda|inteir[oa]))', en: '(?:didn t|did not|hasn t|has not) (?:drink|drunk|finish|finished|have|had|take|taken) (?:it all|all of it|everything|the (?:whole|entire) (?:bottle|thing))(?: yet)?', es: '(?:todavia |aun )?no (?:(?:se|lo|la) )*(?:ha )?(?:bebio|tomo|bebido|tomado) (?:todo el biberon|toda la mamadera|todo)', fr: '(?:n )?a pas (?:encore )?(?:tout (?:bu|pris)|(?:bu|pris) tout|fini (?:le |son )?biberon)' };
// The patterns, made ready the first time they are needed (nothing here costs the app its opening).
const VA_R = {};
function vaR(lc, k, src) { const m = VA_R[lc] || (VA_R[lc] = {}); return m[k] || (m[k] = new RegExp('(?:' + (src != null ? src : VA_W[lc][k]).replace(/@T/g, VA_W[lc].T) + ')(?= )', 'y')); }
// A quick look before anything else is worked out: most sentences have no word of a request.
function vaMay(f, lc, run, asked) { const W = VA_W[lc], m = VA_R[lc] || (VA_R[lc] = {}); const r = m.$may || (m.$may = new RegExp('(?<![a-z0-9])(?:' + [W.T, W.ct, W.ct0, W.st, W.rem, W.remn, ...Object.values(W.int)].join('|').replace(/@T/g, W.T) + ')(?![a-z0-9])')); return !!(asked || run && run.length) || r.test(f); }

// The same when something is counting: is there any word that can be said to it ("troca", "outro lado", "acabou", "noventa" is not one)?
function vaMayRun(f, lc) { const W = VA_W[lc], m = VA_R[lc] || (VA_R[lc] = {}); const r = m.$run || (m.$run = new RegExp('(?<![a-z0-9])(?:' + [W.sw2, W.S.L, W.S.R, W.S.B, W.empty, VA_DENY[lc], W.pause, W.resume, W.stop, W.save, W.cancel, W.query, W.began].join('|').replace(/@T/g, W.T) + ')(?![a-z0-9])')); return r.test(f); }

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
    const D = (NLU_NUM[lc] || NLU_NUM.pt).w, v = t => D[t] === 'x100' ? 100 : D[t], q20 = j => lc === 'fr' && j + 1 < N && K[j].f === 'quatre' && /^vingts?$/.test(K[j + 1].f); /* (quatre-vingt) */
    let q = q20(k) ? k + 2 : k + 1, a = q > k + 1 ? 80 : v(K[k].f), last = a; if (a == null) return null; if (/^(?:en|fr)$/.test(lc) && a > 1 && a < 10 && q < N && D[K[q].f] === 'x100' || lc === 'en' && a === 1 && q < N && K[q].f === 'hundred') { a *= 100; last = 100; q++; }
    while (q < N) { const j = K[q].f === W.join ? q + 1 : q, z = q20(j), x = z ? 80 : j < N ? v(K[j].f) : null; if (x == null || !(last >= 100 && x < 100 || last >= 20 && last < 100 && last % 10 === 0 && (x < 10 || lc === 'fr' && x < 20) && (j > q || lc === 'en' || lc === 'fr'))) break; a += x; last = x; q = j + (z ? 2 : 1); } return [a, q]; };
  // what was drunk: "noventa", "120 ml", "quatro e meia", "4.5 oz". Without a unit it is in the one the app shows. [ml, where it ends, was the unit said]
  const OZ = o.oz != null ? o.oz : typeof IMPERIAL !== 'undefined' && IMPERIAL;
  const milkF = X('milkF', '(?:de |of |d )?(?:(?:leite|leche|lait) (?:de |en )?(?:formula|artificial|adaptado|adaptada|infantile|artificiel|em po|poudre|en polvo)|formula(?: milk)?)'), milkB = X('milkB', '(?:de |of )?(?:(?:leite|leche|lait) (?:matern[oa]|maternel|d[oe] peito|de pecho|de mae)|breast ?milk)'), milk1 = X('milk', '(?:de |of )?(?:leite|milk|leche|lait)');
  // "90 ml de fórmula": where it ends, and which milk in d
  const milk = (k, d) => { let z; if ((z = eat(milkF, k)) > 0) { d.milk = 'formula'; return z; } if ((z = eat(milkB, k)) > 0) { d.milk = 'breast'; return z; } return some(milk1, k); };
  const amount = k => {
    const n = num(k); if (!n) return null; let v = n[0], q = n[1], u = '', z; const half = () => { if (q < N && K[q].f === W.join && (z = eat(X('hf', '(?:a |un |une |um |uma )?(?:half|meia|meio|media|medio|demie?)'), q + 1)) > 0) { v += 0.5; q = z; } };
    if (q + 1 < N && (NLU_NUM[lc] || NLU_NUM.pt).dec.test(K[q].f) && (z = num(q + 1)) && z[0] < 10) { v += z[0] / 10; q = z[1]; } half();
    if ((z = eat(R('ml'), q)) > 0) { u = 'ml'; q = z; } else if ((z = eat(X('ozs', '(?:oz|ounces?|oncas?|onzas?|onces?)'), q)) > 0) { u = 'oz'; q = z; half(); }
    return v > 0 ? [Math.round((u === 'oz' || !u && OZ ? v * 29.5735 : v) * 100) / 100, q, u] : null; };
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
    if ((z = eat(R('ct'), q)) > 0) { ok = q = z; continue; }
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
  // "… mas eu não quero", "…, não, afinal vai mamar": what is said right after a request to begin takes it back or changes what it is
  const nowant = X('nowant', "(?:(?:ainda )?nao (?:quero|e preciso|queremos|quer|vou|faz falta)|(?:i |we )?don t want(?: (?:to|it))?|(?:he |she )?(?:doesn t|does not) want(?: (?:to|it))?|don t|(?:todavia |aun )?no (?:quiero|queremos|quiere|hace falta)|(?:je |il |elle )?(?:ne )?veu[xt] pas|pas la peine)");
  const second = (c, q) => {
    let j = q; while (j < N && K[j].sep) j++; let z = eat(R('and'), j); if (z > 0) { const w = eat(nowant, some(X('subj'), z)); if (w > 0 && end(w)) { c.kill = [q, w]; return q; }
      // "… mas não quero o de peito": another one, that nobody began. It is said to nothing, and it is no record either
      const g = w > 0 ? many(R('link'), some(X('thatone', 'celui|the|el|o'), w)) : -1, x = g > 0 && kindAt(g); if (x && x[0] !== c.kind) { const y = many(X('one', '(?:one|timer)'), x[1]); if (end(y)) return y; } }
    let n = 0; while (j < N && (K[j].sep || (z = eat(R('corr'), j)) > 0)) { if (!K[j].sep) n++; j = K[j].sep ? j + 1 : z; } if (!n) return q; if (j >= N) { c.kill = [q, N]; return q; }
    for (const u of heads(j)) for (const x in W.int) { const y = eat(X('int' + x, W.int[x]), u); if (y > 0 && !W.bad.test(F.slice(pos[u], pos[y] ? pos[y] - 1 : F.length - 1))) { const v = {}, t = tail(many(R('fill'), y), v); if (end(y) || end(t)) { c.kind = x; c.side = v.side || null; return Math.max(y, t); } } } return q; };
  const start = (c, k, q) => { if (c.bell == null && !c.kill) q = second(c, q); if (c.bell != null && !c.kind) { push({ do: 'remind' }, k, q); return out[out.length - 1].e; } c.do = 'start'; if (!c.kind && c.side === 'B' && /(?:mamas|peitos|breasts|boobs|pechos|tetas|seins)(?= )/.test(F.slice(pos[k]))) { c.kind = 'breast'; c.side = null; } c.kind = c.kind || '?'; const kill = c.kill; delete c.kill; let e = push(c, k, kill ? kill[0] : q); run.push({ kind: c.kind, fresh: 1 }); pend = c.kind === '?' ? 'kind' : !c.side && /^(?:breast|pump)$/.test(c.kind) ? 'side' : null; if (c.kind === 'breast' && has('sleep')) pend = (pend || '') + 'woke'; if (kill) { e = push({ do: 'cancel', fresh: 1 }, kill[0], kill[1]); run.pop(); pend = null; } near = e; return e; };
  // "põe o cronómetro em pausa", "põe a mamada em pausa", "o cronómetro é da mama": said of a timer that is counting. Not a new one
  const pauseAt = k => { const z = eat(R('pause'), k); if (z > 0) return z; const b = eat(R('vb'), k), w = b > 0 ? kindAt(many(R('link'), b)) || kindAt(b) : null; const y = w ? eat(X('hold', '(?:(?:em|na|en|on|sur|in) )?(?:pausa|pause|hold)'), w[1]) : -1; if (y > 0) pk = w[0]; return y; };
  const tells = k => { const t = eat(X('hasT', '(?:\\w+ )?@T'), k); return t > 0 && eat(X('isv', '(?:e|es|is|est|era|was|etait)(?= (?:d[aoe]s?|para|pra|pro|del?|for|the|pour|le|la|o|a) )'), t) > 0; };
  let pk = null, near = o.pend ? 0 : -1; // where an answer to the question just asked would be
  const obj = X('obj', `(?:@T|${W.ct})`);
  // clean: nothing that is not a request or a word of no weight since the last full stop. What is said to a timer without naming it ("para",
  // "troca de lado", "começou às três") is only taken like that: in the middle of a report it is part of what is being told.
  // the places where it may begin after who it is said of: "agora | ele | vai dormir"
  const heads = k => { const L = [k]; for (let q; (q = eat(X('subj'), k)) > k;) L.push(k = q); return L; };
  let clean = true;
  // "… e deixou 30": what was left of it; where that ends, or -1
  const leaves = e => { let f = e; while (f < N && (K[f].sep || eat(R('and'), f) > f)) f = K[f].sep ? f + 1 : eat(R('and'), f); const w = f > e ? eat(X('left', '(?:deixou|sobrou|sobraram|ficou|ficaram|restou|restaram|left|there s|there was|dejo|sobro|sobraron|quedo|quedaron|a laisse|il a laisse|elle a laisse|il reste|il en reste|reste)'), some(X('subj'), f)) : -1, n = w > 0 && amount(w); return n ? many(R('fill'), n[1]) : -1; };
  // An answer to what was just asked ({ d, e: where it ends, next: what is still asked }). It is the whole of what is said up to a pause.
  // how an amount is said when it was asked: "about ninety", "one twenty", "a hundred and ten", "half an ounce"
  const amountSaid = k => {
    const n = amount(k = some(X('about', '(?:about|around|roughly|maybe|almost|nearly|like|uns|umas|cerca de|quase|mais ou menos|a volta de|talvez|unos|unas|casi|mas o menos|alrededor de|environ|presque|a peu pres|peut etre)'), k)); if (!(k < N)) return null;
    let z = eat(X('hoz', '(?:half an ounce|half ounce|meia onca|media onza|(?:une )?demi(?:e)? once)'), k); if (z > 0) return [14.79, z, 'oz'];
    if (lc === 'en') { if (K[k].f === 'a' && k + 1 < N && K[k + 1].f === 'hundred') { const x = k + 2 < N && K[k + 2].f === W.join ? num(k + 3) : num(k + 2), t = x && x[0] < 100 ? x : [0, k + 2]; z = eat(R('ml'), t[1]); return OZ && !(z > 0) ? null : [100 + t[0], z > 0 ? z : t[1], z > 0 ? 'ml' : '']; }
      const x = K[k].f === 'one' && num(k + 1); if (x && !/^\d/.test(K[k + 1].f) && x[0] >= 10 && x[0] < 100) { z = eat(R('ml'), x[1]); return OZ && !(z > 0) ? null : [100 + x[0], z > 0 ? z : x[1], z > 0 ? 'ml' : '']; } }
    return n; };
  const reply = (k, pend) => {
    if (!(k < N)) return null; const l = many(R('link'), some(X('is'), k)), p = t => new RegExp(t).test(pend);
    if (p('kind')) { const s0 = sideAt(l), w = kindAt(s0 ? many(R('link'), s0[1]) : l) || kindAt(l); if (w) { const d = { do: 'ident', kind: w[0], side: s0 && /^(?:breast|pump)$/.test(w[0]) ? s0[0] : null }; let y = many(R('link'), w[1]); const v = sideAt(y); if (v) { d.side = v[0]; y = v[1]; } else y = w[1]; y = many(R('fill'), y); if (fin(y)) return { d, e: y, next: !d.side && /^(?:breast|pump)$/.test(w[0]) ? 'side' : null }; } }
    if (p('side')) { const two2 = eat(X('two2', '(?:(?:os|as|los|las|les|the) )?(?:dois|duas|dos|two|deux)'), k), v = sideAt(l) || (two2 > 0 && fin(many(R('fill'), two2)) ? ['B', two2] : null); if (v) { const y = many(R('fill'), some(X('sw1'), v[1])); if (fin(y)) return { d: { do: 'side', side: v[0] }, e: y, next: pend.replace('side', '') || null }; } }
    if (p('big')) { const a = eat(X('yy', '(?:sim|yes|yeah|yep|si|oui|claro|certo|isso(?: mesmo)?|exato|correto|right|correct|exacto|exact|e|it is|es|c est ca)(?: (?:isso|mesmo|sim|it is|eso|es|ca|foi))*'), k), b = eat(X('nn', '(?:nao|no|nope|non)'), k), e = many(R('fill'), Math.max(a, b)); if (a > 0 || b > 0) { let j = e; while (j < N && K[j].sep) j++; const n = j < N && amount(some(R('drank'), j)); if (n && fin(many(R('fill'), n[1]))) return { d: { do: 'ml', ml: n[0] }, e: many(R('fill'), n[1]), next: null }; if (fin(e)) return { d: { do: 'big', yes: a > 0 }, e, next: null }; } }
    if (p('ml|big')) { const n = amountSaid(some(R('drank'), some(X('subj'), k))); if (n) { const d = { do: 'ml', ml: n[0] }, y = many(R('fill'), milk(n[1], d)); if (fin(y) && leaves(y) < 0) return { d, e: y, next: null }; } }
    if (p('when')) { const d = {}, y = when(k, d); if (y > 0) { const e = many(R('fill'), y); if (fin(e)) return { d: { do: 'when', ...d }, e: y, next: null }; } }
    if (p('woke')) { const y = eat(R('yes'), k), n = eat(R('no'), k), e = Math.max(y, n); if (e > 0 && fin(e)) return { d: { do: 'woke', yes: y >= n }, e, next: null }; }
    return null; };
  const fin = k => end(k) || eat(R('corr'), k) > 0;
  let ans = null; // the last answer, that the next words may put right: "cento e vinte, não, noventa"
  for (let k = 0, bound = true; k < N;) {
    if (ans && ans.e === k) {
      const A = ans; ans = null; let j = k; while (j < N && K[j].sep) j++; const same = j > k ? reply(j, A.pend) : null, c1 = eat(R('corr'), j); let g = null, h = c1;
      if (same && Object.keys(same.d).every(x => same.d[x] === A.c[x])) g = same; else if (c1 > 0) { while (h < N && K[h].sep) h++; g = reply(h, A.pend); }
      if (g) { const c = A.c; if (!A.stop) { for (const x of ['side', 'kind', 'ml', 'milk', 'clk', 'off', 'yes']) delete c[x]; Object.assign(c, g.d); pend = g.next; if (c.do === 'ident') for (const x of run) if (x.ans) x.kind = c.kind; } else if (g.d.do === 'ml') { c.ml = g.d.ml; if (g.d.milk) c.milk = g.d.milk; } c.b = K[g.e - 1].j; c.open = g.e >= N; c.e = g.e; c.reach = undefined; ans = { ...A, e: g.e }; k = g.e; if (pend) near = k; bound = true; continue; }
    }
    if (K[k].sep) { if (near === k) near = k + 1; if (K[k].f === '.') clean = true; k++; bound = true; continue; }
    let q, z; const prev = k ? F.slice(0, pos[k] - 1) : '';
    // ---- a reminder: not a timer. Said clearly, and nothing starts
    if ((q = eat(R('rem'), k)) > 0 || (q = eat(R('vb'), k)) > 0 && (q = eat(R('remn'), many(R('link'), q))) > 0) { let y = many(R('link'), q), g = eat(R('fut'), q); if (g < 0) g = eat(R('fut'), y); const d = g > 0 ? dur(g) : null, x = d || clock(q) || clock(some(X('for', ''), q + 1)) || (y > q ? clock(y - 1) : null); if (x && !new RegExp('(?:^| )' + W.neg + '$').test(prev)) { k = push({ do: 'remind', at: d ? null : x[0], off: d ? d[0] : null }, k, x[1]); bound = clean = true; continue; } }
    // ---- a new timer
    const no = new RegExp('(?:^| )(?:' + W.neg + ')$').test(prev) || pauseAt(k) > 0 || tells(k); let c = { kind: null, side: null }, s = -1;
    if (!no) {
      if ((q = eat(R('ct0'), k)) > 0 && (bound || !/ (?:comecou|empezo)$/.test(prev))) s = q;
      else if ((q = eat(R('vb'), k)) > 0) { let y = q; for (let j = 0; j < 5 && y < N; j++) { if ((z = eat(R('T'), y)) > 0) { s = some(R('ct'), some(X('t2', '(?:a|em|en|to) (?:contar|correr|funcionar|marcha|run)'), z)); break; } if ((z = eat(R('ct'), y)) > 0) { s = z; break; } if (eat(R('vb'), y) > y && K[y].f !== 'a') { y = eat(R('vb'), y); continue; } const w = kindAt(y); if (w) { y = w[1]; c.kind = w[0]; continue; } const v = sideAt(y); if (v) { y = v[1]; c.side = v[0]; continue; } if ((z = eat(R('link'), y)) > 0 || (z = eat(R('fill'), y)) > 0) y = z; else break; } if (s < 0) c = { kind: null, side: null }; }
      else if (bound && !(eat(R('stop'), k) === k + 1) && ((q = eat(R('T'), many(R('link'), k))) > 0 || (q = kindAt(k)) && (q = eat(R('T'), q[1])) > 0 && (c.kind = kindAt(k)[0]))) { const k0 = c.kind; const y = tail(q, c); if (c.bell != null || end(y)) s = q; else if (!c.kind) c = { kind: null, side: null }; else s = q; if (s > 0 && /^(?:tocou|parou|rang|sono|went|nao|not|no)$/.test((K[y] || {}).f || '')) s = -1; c = { kind: k0, side: null }; }
      else if (bound && has() && (q = eat(R('other'), k)) > 0 && out.length && out[out.length - 1].do === 'start') { const y = tail(q, c); if (c.kind) s = q; c = { kind: null, side: null }; }
      if (s > 0 && eat(R('stop'), k) === k + 1 && !eat(R('vb'), k)) s = -1;
    }
    // "conta o tempo que ele dormiu ontem", "começa a contar as fraldas": to count something else, or something already told, is no timer
    if (s > 0 && eat(R('ct0'), k) === s) { const t = eat(X('thatw', 'que|qu|that|which'), s), u = many(X('subj'), t > 0 ? t : s); if (eat(verb, u) > 0 && (t > 0 || u > s)) s = -1; else { const e = {}, y = tail(s, { kind: null, side: null }), l = many(R('link'), some(X('day', '(?:today|yesterday|all|every) ?s?'), y)); if (y === s && !end(s) && l > y && l < N && !K[l].sep && !(when(y, e) > 0) && eat(verb, l) < 0 && !kindAt(l) && !sideAt(l)) s = -1; } }
    if (s > 0) { const e = tail(s, c); k = start(c, k, e); bound = clean = true; continue; }
    if (bound) {
      const b = many(R('fill'), k);
      if (b > k && b < N && !K[b].sep && eat(R('sw'), k) < 0) { if (near === k) near = b; k = b; continue; }
      // "vou tirar leite", "vai dormir agora": said of now, with nothing after it that puts it in another time
      let hit = null;
      if (!no) for (const n in W.int) { for (const u of heads(k)) { const y = eat(X('int' + n, W.int[n]), u); if (y > 0 && !W.bad.test(F.slice(pos[u], pos[y] ? pos[y] - 1 : F.length - 1)) && (!hit || y > hit[1])) hit = [n, y]; } }
      if (hit) { const d = { kind: hit[0], side: null }; let y = hit[1]; for (let j = 0; j < 6; j++) { const v = sideAt(y); if (v) { d.side = v[0]; y = v[1]; continue; } const l = many(R('link'), y), v2 = l > y ? sideAt(l) : null; if (v2) { d.side = v2[0]; y = v2[1]; continue; } const w = l > y ? kindAt(l) : kindAt(y); if (w && (w[0] === d.kind || d.kind === 'pump' && w[0] === 'breast')) { y = w[1]; continue; } if ((z = eat(R('fill'), y)) > 0) { y = z; continue; } break; } const told = () => { if (!(k > 0 && (y >= N || K[y].f === '.'))) return false; let g = k; while (g > 0 && K[g - 1].f !== '.') g--; if (g >= k || !(K[k - 1].sep || eat(R('and'), k - 1) === k || k > 1 && eat(R('and'), k - 2) === k)) return false; return heads(many(R('fill'), g)).some(u => u < k && eat(verb, some(X('dat', '(?:le|les|lui|lhe)'), u)) > 0); };
        // ("bebeu 60 ml e vai dormir": what happened, and then, as the last thing said, what begins)
        if (end(y) && (clean || new RegExp('(?:^| )(?:' + W.now + ')(?: |$)').test(F.slice(pos[k], pos[y] || F.length)) || told())) { k = start(d, k, y); bound = clean = true; continue; } }
      // "começa a mamada", "inicia a sesta": to begin, what, and nothing else in the sentence. "Começa a mamar e adormece" is being told
      if (!no && clean && (q = eat(R('st'), k)) > 0) { const w = kindAt(q) || kindAt(many(R('link'), q)); if (w) { const d = { kind: w[0], side: null }, y = tail(w[1], d), y2 = y < N && !d.kill ? second({ ...d }, y) : y; if (y >= N || K[y].f === '.' || y2 > y && (y2 >= N || K[y2].f === '.')) { k = start(d, k, y); bound = clean = true; continue; } } }
      // ---- answers to what was just asked
      if (near === k && pend) {
        let g = reply(k, pend), c1; const p0 = pend; if (!g && (c1 = eat(R('corr'), k)) > 0 && c1 < N && K[c1].sep) g = reply(c1 + 1, pend); // "não, noventa"
        if (g) { const d = g.d; k = push(d, k, g.e); pend = g.next; ans = { e: k, pend: p0, c: d }; if (d.do === 'ident') for (const x of run) if (x.kind === '?') { x.kind = d.kind; x.ans = 1; } if (d.do === 'ident' || pend) near = k; bound = true; continue; }
      }
      // ---- what is already counting
      const only = !out.length && k === many(R('fill'), 0);
      let d = null, y = -1, kn = null, tn = false, k0 = k; const sb = many(R('link'), k), sk = eat(R('T'), sb) > 0 ? [null, eat(R('T'), sb)] : kindAt(sb); let v = k; if (sk && (has(sk[0]) || !sk[0])) { const m = many(R('link'), sk[1]); if (['stop', 'began', 'resume'].some(n => eat(R(n), m) > 0)) { v = m; kn = sk[0]; tn = !sk[0]; } }
      // the rest of what is said to a timer: its name, its kind, the hour. Anything else and it is not said to a timer
      const rest = (q2, d, x) => { for (let j = 0; j < 9 && q2 < N && !K[q2].sep; j++) { let z2; if ((z2 = eat(obj, q2)) > 0) { tn = true; q2 = z2; continue; } if (x && (z2 = when(q2, d)) > 0) { q2 = z2; continue; } if (x && takes()) { const g = eat(R('drank'), q2), n = amount(g > 0 ? g : q2); if (n && (g > 0 || n[2]) && end(many(R('fill'), n[1]))) { d.ml = n[0]; q2 = n[1]; continue; } } const n = kindAt(q2); if (n && (!kn || kn === n[0])) { kn = n[0]; q2 = n[1]; continue; } const s2 = sideAt(q2); if (s2 && kn) { d.side0 = s2[0]; q2 = s2[1]; continue; } if ((z2 = eat(R('link'), q2)) > 0 && !(K[q2].f === 'que') || (z2 = eat(R('fill'), q2)) > 0) { q2 = z2; continue; } break; } return end(q2) && !(q2 < N && eat(R('and'), q2) > 0 && num(eat(R('and'), q2))) ? q2 : -1; };
      // the only one counting that has an amount (a bottle, the pump), or the one that was named
      const takes = () => kn ? /^(?:bottle|pump)$/.test(kn) && has(kn) && kn : (L => L.length === 1 && L[0].kind)(run.filter(r => r.kind === 'bottle' || r.kind === 'pump'));
      // "acabou o biberão, 90 ml", "…, bebeu 90": the amount said right after the end is of that one. What goes on ("90 ml de sopa") is something else
      const after = q2 => { const T = takes(); if (!T) return null; let j = q2; while (j < N && (K[j].sep || eat(R('and'), j) > j)) j = K[j].sep ? j + 1 : eat(R('and'), j); if (j === q2 || j >= N) return null; const g = eat(T === 'pump' ? X('got', '(?:tirei|tiramos|deu|foram|sao|got|had|it was|(?:i|we) (?:got|had|pumped)|pumped|saque|salieron|fueron|son|j ai tire|c etait)') : R('drank'), some(X('subj'), j)), n = amount(g > 0 ? g : j); if (!n) return null; const m = {}, e = many(R('fill'), milk(n[1], m)); if (T !== 'bottle' && m.milk) return null; const f = leaves(e); if (f > 0) return [null, f, T]; /* ("120 e deixou 30": it is asked) */ const sure = e >= N || K[e].f === '.' || eat(R('and'), e) > e || eat(R('corr'), K[e].sep ? e + 1 : e) > 0;
        return (g > 0 || n[2] ? sure || K[e].sep && (eat(verb, e + 1) > 0 || eat(R('and'), e + 1) > 0) : e >= N || K[e].f === '.' || eat(R('corr'), K[e].sep ? e + 1 : e) > 0) ? [n[0], e, T, m.milk] : null; };
      // "bebeu 90 ml, acabou o biberão": said just before. [ml, where it begins]
      const before = q2 => { const T = takes(); if (!T) return null; let j = q2 - 1; if (!(j > 0) || !(K[j].sep || K[j].f === W.join)) return null; let b = j; while (b > 0 && !K[b - 1].sep && !(out.length && out[out.length - 1].e === b)) b--; const g = eat(R('drank'), some(X('subj'), b)), n = T === 'bottle' && amount(g > 0 ? g : b); const m = {}; return n && (g > 0 || n[2]) && many(R('fill'), milk(n[1], m)) === j ? [n[0], b, T, m.milk] : null; };
      const go = (dd, y2, need) => { if (y2 < 0) return false; if (kn && !has(kn)) return false; if (!has() && !(tn && need !== 'side')) return false; const fresh = run.length && run[run.length - 1].fresh; d = { ...dd, ...(kn ? { kind: kn } : {}), ...(!has() ? { none: 1 } : {}) }; y = y2; if (d.do === 'stop' && fresh && !kn && !tn && d.off == null && d.clk == null) d.soft = 1; return true; };
      // ("para a direita" goes to the right, it stops nothing)
      // what comes next is to begin something else: "acabou, agora vai dormir"
      const goes = j => { while (eat(R('fill'), j) > j) j = eat(R('fill'), j); for (const u of heads(j)) for (const x in W.int) { const e = eat(X('int' + x, W.int[x]), u); if (e > 0 && end(many(R('fill'), e))) return true; } return false; };
      const isTo = W.toside.test(K[k].f) && (z = eat(R('to'), k)) > 0 && sideAt(z);
      if (two() && (isTo || (z = eat(R('sw'), k)) > 0)) { const c2 = {}; let e = isTo ? isTo[1] : -1, sd = isTo ? isTo[0] : null; if (!isTo) { let l = z; const v1 = sideAt(l) || sideAt(l = many(R('link'), l)); if (v1) { sd = v1[0]; e = some(X('sw1'), v1[1]); } else { const m = eat(R('sw1'), z) > 0 && sideAt(eat(R('sw1'), z)); if (m) { sd = m[0]; e = m[1]; } else { for (let g = z; g >= k && g >= z - 2; g--) { const x = eat(R('sw2'), g); if (x > 0) { if (/^(?:para|e|o|a|do|no|na|the|el|al|l)$/.test(K[k].f) && !/outr|other|otr|autre/.test(F.slice(pos[k], pos[x] || F.length))) break; /* ("para o peito" ends it, it is not the other one) */ e = x; break; } } } } if (e > 0 && e - k < 2 && K[k].f.length < 3) e = -1; } if (sd === 'B') e = -1; if (e > 0) { const w = when(e, c2); if (w > 0) e = w; e = many(R('fill'), e); if (end(e)) go({ do: 'switch', side: sd, ...c2 }, e, 'side'); } }
      else if (!two() && (z = eat(R('sw2'), k)) > 0) { }
      if (!d && two() && (z = eat(R('sw2'), k)) > 0 && /outr|other|otr|autre/.test(F.slice(pos[k], pos[z] || F.length)) && end(many(R('fill'), z))) go({ do: 'switch', side: null }, many(R('fill'), z), 'side');
      if (!d && (pk = null, z = pauseAt(v)) > 0) { const e = {}; if (pk) kn = pk; go(Object.assign(e, { do: 'pause' }), rest(z, e, true)); if (d) Object.assign(d, { clk: e.clk, off: e.off }); }
      if (!d && (z = eat(R('resume'), v)) > 0) { const e = {}, y2 = rest(z, e, false); if (y2 > 0 && (tn || run.some(r => r.paused))) go({ do: 'resume' }, y2); }
      if (!d && (z = eat(R('cancel'), k)) > 0) { const e = {}, y2 = rest(z, e, false); if (tn || y2 > 0 && z >= y2 && !kn && (only || out.length && out[out.length - 1].e === k)) go({ do: 'cancel' }, y2);
        // "esquece o biberão, vai dormir": the one that was named, when what comes next begins another. ("tira o biberão" may be of the bottle itself)
        if (!d && y2 > 0 && kn && has(kn) && !/^(?:tira|remove|quita|enleve)$/.test(K[k].f)) { let j = y2; while (j < N && (K[j].sep || eat(R('and'), j) > j)) j = K[j].sep ? j + 1 : eat(R('and'), j); if (j > y2 && goes(j)) go({ do: 'cancel' }, y2); } }
      // "não bebeu tudo", "será que bebeu tudo": it goes on counting, and nothing is written down
      if (!d && has('bottle') && k === many(R('fill'), 0)) for (const u of heads(k)) { const g = eat(X('deny', VA_DENY[lc]), u), y2 = g > 0 ? g : eat(R('empty'), eat(X('unsure', VA_UNSURE[lc]), u)); if (y2 > 0 && many(R('fill'), y2) >= N) { kn = 'bottle'; go({ do: 'still' }, many(R('fill'), y2)); break; } }
      // "pronto, já bebeu tudo, foram 110", with a bottle counting: that one ended. Only as the first thing said, and never asked or denied
      if (!d && has('bottle') && !has('breast') && !out.length) { let f0 = 0; for (let f; f0 < k && (f = K[f0].sep ? f0 + 1 : eat(R('fill'), f0)) > f0;) f0 = f; if (f0 >= k) for (const u of heads(k).concat(heads(k).flatMap(u => { const g = eat(X('hear', VA_HEAR[lc]), u); return g > 0 ? heads(g) : []; }))) if ((z = eat(R('empty'), u)) > 0) { z = many(R('fill'), z); if (!end(z) || z < N && text[K[z].i] === '?') break; kn = 'bottle'; const e = {}, n = after(z); if (!n && z < N && amount(many(R('fill'), some(R('drank'), z + 1)))) { kn = null; break; } /* (an amount with more told after it, "180, eram dez para as quatro": it goes whole to the records, as before) */ if (n) { e.ml = n[0]; z = n[1]; if (n[3]) e.milk = n[3]; } go({ do: 'stop', ...e }, z); break; } }
      if (!d && !(isTo) && (z = eat(R('stop'), v)) > 0) { const e = {}; let y2 = rest(z, e, true); if (y2 > 0) { const a = eat(R('and'), y2), g = eat(X('sv', W.save + '(?: (?:tudo|isso|it|that|lo|todo|le|tout))?'), a > 0 ? a : y2); if (g > 0 && end(g)) y2 = g; } if (y2 > 0 && !e.ml) { const n = after(y2), b = n ? null : before(k); if (n) { e.ml = n[0]; y2 = n[1]; kn = kn || n[2]; } else if (b) { e.ml = b[0]; k0 = b[1]; kn = kn || b[2]; } const mk = (n || b || [])[3]; if (mk) e.milk = mk; } go({ do: 'stop', ...e }, y2); }
      if (!d && (z = eat(R('save'), k)) > 0) { const e = {}, y2 = rest(z, e, false); if (y2 > 0 && (tn || kn || only && y2 >= N)) go({ do: 'stop' }, y2); }
      if (!d && (z = eat(R('query'), k)) > 0) { const e = {}, y2 = rest(z, e, false); go({ do: 'query' }, y2); if (d && !kn && !tn && !end(y2)) d = null; }
      if (!d && (z = eat(R('began'), v)) > 0) { const e = {}, a = when(z, e), adj = !out.length ? k === many(R('fill'), 0) || v > k : out[out.length - 1].e >= k - 2; let y2 = a; if (a < 0) { const g = dur(some(R('ago'), z)), x = g && eat(R('before'), g[1]); if (x > 0) { e.rel = g[0]; y2 = x; } } if (y2 > 0 && (!W.began0.test(F.slice(pos[v], (pos[z] || F.length) - 1)) || adj)) { y2 = many(R('fill'), y2); if (end(y2)) go({ do: 'shift', ...e }, y2); } }
      if (!d && has('?')) { const i = eat(R('is'), k), l = many(R('link'), i > 0 ? i : k), w = kindAt(l); if (w && (i > 0 ? !/^(?:foi|was|fue)$/.test(K[i - 1].f) : only)) { const s1 = sideAt(many(R('link'), w[1])), e = many(R('fill'), s1 ? s1[1] : w[1]); if (end(e) && (i > 0 || e >= N)) { kn = null; if (i > 0 && eat(X('hasT', '(?:\\w+ )?@T'), k) > 0) tn = true; go({ do: 'ident', side: s1 ? s1[0] : null }, e); if (d) { d.kind = w[0]; for (const r of run) if (r.kind === '?') { r.kind = w[0]; break; } } } } }
      if (d && !tn && (!clean && k0 === k && !(d.do === 'stop' && kn === 'bottle' && has('bottle')) || !kn && y < N && K[y].f === ',' && !(d.do === 'stop' && run.length === 1 && goes(y + 1))) || d && d.do === 'stop' && kn && W.toside.test(K[k].f) && kindAt(k + 1)) d = null;
      if (d) { if (d.do === 'stop' || d.do === 'cancel') { if (!d.none && !d.soft) drop(d); } else if (d.do === 'pause' || d.do === 'resume') for (const r of run) if (!d.kind || r.kind === d.kind) r.paused = d.do === 'pause'; const ml = d.do === 'stop' && d.ml > 0; k = push(d, k0, y); if (ml) ans = { e: k, pend: 'ml', c: out[out.length - 1], stop: 1 }; bound = clean = true; near = -1; continue; }
    }
    const g = eat(R('and'), k); if (g > 0) { if (near === k) near = g; k = g; bound = true; } else { k++; bound = clean = false; }
  }
  return out;
}
// How a request is written in the tests and in the diagnosis: "start:breast/L-5".
const vaShow = c => c.do + (c.kind ? ':' + c.kind : '') + (c.side ? '/' + c.side : '') + (c.off != null && c.do !== 'remind' ? '-' + Math.round(c.off * 10) / 10 : '') + (c.rel != null ? '~' + c.rel : '') + (c.clk ? '@' + (d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'))(new Date(c.clk)) : '') + (c.ml ? '=' + c.ml : '') + (c.milk ? '+' + c.milk : '');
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
// ---------- an amount nobody said what it is of, with a medicine around (decision: quantity without a name) ----------
/* The one rule for every way in (recording, whole sentence, answers, corrections, what is written): with a medicine waiting, or just said, an
   amount is saved as milk only when its own words say so: "bebeu 120", "5 ml de leite", "biberão de 90". Alone ("cinco ml", even after "acabou o
   biberão"), or with a verb medicines also have ("tomou 5 ml"), it is asked. vaDo asks it before it stops a timer, mdBottle (rede.js) before a
   record is saved. With no medicine around nothing changes. */
const QT_MIN = 10; // (minutes: how long a medicine that was said, saved, cancelled or not understood is still "around")
const QT_W = {
  pt: { m: 'leite(?: (?:de formula|formula|materno|artificial|adaptado|em po|do peito|de peito))?|leitinho|formula|materno', b: '[bv]iber[aoe]\\w*|mamadeir\\w+|bibe|bibas', p: 'bomba', d: 'beber|bebeu|bebi|beberam|bebido|mamou|mamaram|mamado', x: 'bombei|bombeei|bombeou|tirei|tiramos|tirou|extrai|extraiu|extraimos', c: 'de|com|a', n: 'nao|nem|sem|recus\\w+', s: 'acab\\w+|termin\\w+|para(?! (?:(?:a|as|la|las) \\d|dar ))|parar|parou|parei|fim|deixou|desliga|fecha' },
  en: { m: '(?:breast ?|formula )?milk|breastmilk|formula', b: '(?:baby )?bottles?', p: 'pump\\w*', d: 'drink|drank|drunk|drinks|nursed', x: 'pumped|expressed', c: 'of|with|at', n: 'not|t|never|no|without|refus\\w+', s: 'finish\\w*|end(?:ed)?|stop\\w*|done|over|gone' },
  es: { m: 'leche(?: (?:de formula|formula|materna|artificial|de pecho|en polvo))?|formula|materna', b: 'biberon|biberones|[bv]iberon\\w*|mamadera|tetero|bibe', p: 'sacaleches', d: 'beber|bebio|bebido|bebieron|mamo|mamado', x: 'saque|sacamos|extraje|extrajo|extrajimos', c: 'de|con|a', n: 'no|ni|sin|rechaz\\w+', s: 'acab\\w+|termin\\w+|para(?! (?:(?:a|as|la|las) \\d|dar ))|parar|paro|fin|listo|dejo|apaga' },
  fr: { m: 'lait(?: (?:maternel|infantile|artificiel|en poudre))?|maternel|formule', b: 'biberons?|bib', p: 'tire lait', d: 'boire|bu|boit|tete', x: 'tire', c: 'de|avec|a', n: 'pas|ni|sans|refus\\w+', s: 'fini\\w*|termin\\w*|arret\\w*|fin|stop|eteins' }
};
const QT_F = 'o|a|os|as|um|uma|uns|umas|de|do|da|d|del|du|des|the|an|of|el|la|los|las|un|una|unos|le|les|une|l|so|ja|agora|hoje|cerca|quase|mais|mas|menos|ou|todo|toda|tudo|inteiro|inteira|tambem|ele|ela|only|just|about|around|almost|nearly|all|it|now|already|another|solo|casi|unos|entero|entera|ahora|ya|seulement|environ|presque|encore|tout|entier|maintenant|1';
const QT_ALL = 'tudo|tod[oa]s?|tout(?:e|s)?|all|whole|entire|inteir[oa]|enter[oa]|entier'; // (of the bottle: "não bebeu o biberão todo" is a bottle that was drunk; "não quis o biberão todo o dia" is none)
let QT_R = {}; const qtR = l => QT_R[l] || (QT_R[l] = (W => { const N = `(?:${W.m}|${W.b})`, r = s => new RegExp(s); return {
  a: /(?<=[ ])(\d+(?:p\d+)?)((?: (?:e|y|and|et) (?:a )?(?:half|meia|meio|media|medio|demie?)(?= ))?)(?: (ml|mls|mililitros?|millilit(?:re|er)s?|millilitres?|oz|ounces?|oncas?|onzas?|onces?)(?= ))?((?: (?:e|y|and|et) (?:a )?(?:half|meia|meio|media|medio|demie?)(?= ))?)/g,
  drops: /^ (?:gotas?|gotinhas?|gotitas?|goticas?|drops?|gouttes?)(?= )/, side: new RegExp('^(?: (?:' + QT_F + '|' + N + '|peitos?|mamas?|lados?|esquerd[ao]|direit[ao]|breasts?|sides?|left|right|both|from|on|at|pechos?|tetas?|izquierd[ao]|derech[ao]|seins?|cotes?|gauche|droite?|no|na|por|por|en|du|au|with|com|con|avec|foram|foi|eram|fueron|fue|were|was|got|i))* $'),
  other: /^ (?:mg|mcg|miligramas?|miligramos?|milligram\w*|ui|iu|unidades?|units?|unites?|h|horas?|hours?|heures?|min|mins|minutos?|minutes?|segundos?|seconds?|secondes?|dias?|days?|jours?|colher\w*|cuchar\w*|spoon\w*|teaspoon\w*|tablespoon\w*|cuill\w*|saquetas?|sobres?|sachets?|sup+ositor\w*|ampolas?|graus|grados|degres|degrees|kg|kilos?|quilos?|gramas?|gramos?|grams?|grammes|g|cm|comprimidos?|tablets?|vezes|times|veces|fois)(?= )/,
  drank: r(` (?:${W.d})(?: (?:${QT_F}|${N}))* $`), drew: r(` (?<! de )(?:${W.x})(?: (?:${QT_F}|${N}))* $`), of: r(` ${N} (?:${W.c})(?: (?:${QT_F}))* $`), by: r(` ${N}(?: (?:${QT_F}))* $`), after: r(`^ (?:de|do|da|d|del|du|of)(?: (?:o|a|el|la|le|the|meu|minha|my|mi|mon|seu|her))? ${N}(?= )`), next: r(`^ ${N}(?= )`), said: r(` (?:${W.d}|${W.m})(?= )`), thing: r(` (?:${N}|${W.p})(?= )`), pump: r(`^.* (?:${W.x}|${W.p})(?= )`), own: r(` ${N}(?= )`), used: r(` (?:${W.m}|${W.p}|bombe\\w+)(?= )`), deny: new RegExp(` (?:${W.n})(?: (?!(?:mas|but|pero|mais|acab\\w*|termin\\w*|fini\\w*|${QT_ALL}) )[a-z0-9]+){0,4}? (?:${W.m}|${W.b}|${W.p})(?= )(?! (?:en )?(?:${QT_ALL}) (?!(?:(?:o|a|el|la|le|the|en) )?(?:dia|tarde|noite|manha|semana|day|morning|afternoon|evening|night|week|noche|manana|journee|matinee|soiree|nuit|semaine)s? ))`, 'g'), stop: r(` (?:${W.s})(?= )`), name: r(` ${N}(?= )`), drink: r(` (?:${W.d})(?= )`), pumped: r(` (?:${W.x})(?= )`), milky: r(`^.* (?:${W.d}|${W.x}|${W.p}|${W.m}|${W.b})(?= )`) }; })(QT_W[l]));
// (without the repairs of vozFix, which makes "setenta e cinco" a bottle: only what was said counts here)
const qtFlat = text => { const T = nluFlat(text).replace(/(\d)[.,](?=\d)/g, '$1p').replace(/(\d)(?=(?:ml|oz)\b)/g, '$1 ').replace(/['’`«»"-]/g, ' ').replace(/[.;!?:…]+/g, ' . ').replace(/,/g, ' , ').trim().split(/\s+/); return ' ' + nluNumbers(T, vaLc()).join(' ').replace(/(?<![a-z\d])(\d+|uma?|uno?|une|one|zero|cero) (?:virgula|ponto|coma|punto|point|virgule) (?=\d+(?: |$))/g, (m, w) => (/^\d/.test(w) ? w : /^[zc]/.test(w) ? 0 : 1) + 'p').replace(/(\d)\.(?=\d)/g, '$1p') + ' '; };
const qtFlatOf = text => qtFlat(text).replace(/ (?:uma?|one|an|una|une) (?=(?:oz|ounces?|oncas?|onzas?|onces?) )/g, ' 1 ');
// The amounts of a text that may be milk: [{ v, u: the unit said, nm: do its own words say that it is }]
function qtRead(text, one) { // (one: a bare "1" counts too. In ounces it is an amount, and it is also only "um")
  const R = qtR(vaLc()), f = qtFlatOf(text), out = []; for (const m of f.matchAll(R.a)) {
    const v = +m[1].replace('p', '.') + (m[2] || m[4] ? 0.5 : 0), a = f.slice(0, m.index).split(' . ').pop().replace(/^(?! )/, ' '), z = f.slice(m.index + m[0].length), b = z.split(' . ')[0] + ' ', u = !m[3] ? '' : /^m/.test(m[3]) ? 'ml' : 'oz';
    if (R.drops.test(z)) { if (v > 0) out.push({ v, u: 'gt', nm: false, i: m.index, n: m[0].length }); continue; } // (drops are never milk, and the amount of a bottle may have come from them)
    if (R.other.test(z) || v === 1 && !u && !one || !(v > 0)) continue; const near = a.slice(a.lastIndexOf(',') + 1), stop = R.stop.test(near) || R.stop.test(b.split(',')[0]);
    // the same sentence speaks of milk, of nothing that ended and of no medicine, with no "dei" in between: "bebeu o leitinho todo, deixa ver, foram 90". Not as small as a dose
    const all = a + '0' + b, last = R.milky.exec(a), pump = R.pump.exec(a), wide = (v > 15 || u === 'oz') && last && (R.said.test(a) || (v > 30 || u === 'oz') && R.thing.test(a) || pump && R.side.test(a.slice(pump[0].length).replace(/,/g, ' ').replace(/ +/g, ' '))) /* ("tirei a fralda, 18 ml", "o biberão já está, 18 ml": as small as a dose, and not said to be milk. "biberão às oito, uns cem": no dose is that big; "tirei" alone may be a nappy) */ && !a.slice(last[0].length).split(' ').some(w => MD_GAVE[mdL()].test(w) && !(w === 'deu' && R.pumped.test(a))) && !R.stop.test(all) && !MD_GEN[mdL()].test(all) && !mdNamed(all).list.some(m => !m.odd);
    const med = /^ (?:de|do|da|d|del|du|of|para|for) /.test(b) && !!qtIn(b.trim().split(' ').slice(0, 5).join(' ').split(',')[0]);
    out.push({ v, u, i: m.index, n: m[0].length, nm: R.after.test(b) || !stop && R.next.test(b) || !med && (wide || R.drank.test(a) || R.drew.test(near) || R.of.test(near) || !stop && R.by.test(near)) }); }
  return out;
}
// The one amount of an answer when it has a half or decimals, which the common reading of numbers loses ("um ml e meio", "one point five ml"), or null
function qtPart(text) { const A = qtRead(text, 1), q = A[0]; return A.length === 1 && q.u !== 'gt' && q.v % 1 && (q.u || qtBare(text)) ? q : null; }
const qtNamed = text => qtRead(text).some(q => q.nm);
// The medicines spoken of in a text, their names ('' when only "o xarope" was said); null: none
function qtIn(text) {
  if (!text || typeof mdNamed !== 'function') return null; const f = mdFlat(text), Q = mdRead(text).Q;
  // (a word the app does not know is only a medicine next to a verb of giving or an amount: "esvazia a caixa" is none)
  const told = Q.length > 0 || (f.match(/[a-z]+/g) || []).some(w => MD_GAVE[mdL()].test(w)), L = mdNamed(text).list.filter(m => !m.odd || told).map(m => m.name); if (L.length) return L;
  return MD_GEN[mdL()].test(f) || Q.some(q => /^(?:mg|mcg|gt|ui|un)$/.test(q.u)) ? [''] : null;
}
const qtJoin = L => { const o = []; for (const n of L) if (n && !o.some(x => mdKey(x) === mdKey(n))) o.push(n); return o.length ? o.slice(0, 4) : ['']; };
// written on this phone only when the app is closed or left, so that opening it again does not forget
let qtMem; if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) qtDue(); if (document.hidden && qtMem) LS.set('qtMed', qtMem); });
const qtLast = () => { qtDue(); if (qtMem === undefined) qtMem = LS.get('qtMed', null); const x = qtMem; return x && Array.isArray(x.L) && Math.abs(Date.now() - x.t) <= QT_MIN * 60e3 ? x.L : null; };
function qtKeep(L, t) { if (L && L.length) qtMem = { L: qtJoin([...L, ...(qtLast() || [])]), t: t || Date.now() }; }
// What was said is kept at once and read right after the answer is on the screen, or before, by whoever needs to know (qtLast)
let qtWait = []; const qtNote = text => { qtWait.push([text, Date.now()]); if (qtWait.length === 1) setTimeout(qtDue, 0); };
function qtDue() { while (qtWait.length) { const [x, t] = qtWait.shift(); try { qtKeep(qtIn(x), t); } catch (e) { } } }
const qtDraft = () => lgCtx && document.body.classList.contains('open') ? lgDraft.filter(r => r.k === 'med').map(r => typeof mdClean === 'function' ? mdClean(r) : r.name || '') : [];
// the medicines around now, or null
function qtNear(text) { const D = qtDraft(), L = [...D, ...(qtIn(text) || []), ...(qtLast() || [])]; return L.length ? qtJoin(L) : null; }
// a bottle or a pump still to be saved whose amount came from words that do not say it is milk
function qtLoose(r) {
  if (!(r.k === 'feed' && r.m === 'bottle' || r.k === 'pump') || !(r.ml > 0) || r._mdmilk || !lgCtx) return false; const A = qtOf(r); // (the kind of milk, said before, is no name for the amount)
  return (A.length > 0 || r._qt && r._qu === r.ml) && !A.some(q => q.nm) && !!qtNear(qtWords(r)); // (_qu: the amount an answer became. When its words cannot be read here, it is asked about too)
}
const qtWords = r => mdSaid() + (r._qt ? '. ' + r._qt : ''), qtOf = r => qtRead(qtWords(r), 1).filter(q => [q.v, q.v * 29.5735].some(v => Math.abs(v - r.ml) < 0.6)), qtDrops = r => { const A = qtOf(r); return A.length > 0 && A.every(q => q.u === 'gt'); };
// the amount of r was just replaced by words that do not say it is milk: the one it had (o: the record before) is kept until that is answered
function qtHold(r, o) {
  if (r.ml === o.ml) return false; delete r._mdmilk; delete r._ml0; delete r._qt0; if (!qtLoose(r)) return false;
  if (!o._qn) r._own = 1; if (o._ml0) { r._ml0 = o._ml0; r._qt0 = o._qt0; } else { r._ml0 = o.ml > 0 ? o.ml : 0; r._qt0 = o._qt; } return true; // (0: it was said with no amount, and that is how it stays)
}
/* An amount alone, said over the list with a medicine in it ("cinco ml", "18 ml"): it may be the milk of the list, more milk, or the dose. It is
   asked at once, and until it is answered nothing that was right is lost: the amount the milk had is kept in _ml0. vf0: the correction as it was */
const qtNew = (q, text) => ({ k: 'feed', m: 'bottle', ml: qtMlOf(q), ts: Date.now(), _t: 1, _qt: text, _qn: 1 });
const QT_DOSE = /\b(?:dose|doses|dosis)\b/, QT_UNITW = /\b(?:oz|ounces?|oncas?|onzas?|onces?|ml|mls|mililitros?|millilit\w*)\b/;
// "a dose de fórmula foi 90 ml", "the milk dose was 90 ml": words about the milk or the bottle, never the dose heard of a medicine
const QT_MILKW = /\b(?:leites?|leitinho|formulas?|formule|adaptado|materno|leches?|laits?|milk|maternizada|infantile|biberao|biberoes|biberons?|biberones|mamadeiras?|bottles?|bebeu|bebido|drank|drunk|drinks?|bebio|beber|a bu|bues?|boire)\b/;
const qtNoName = (text, name, old) => QT_UNITW.test(mdFlat(name || '')) && !QT_UNITW.test(mdFlat(old || '')) || QT_DOSE.test(mdFlat(text)) && !mdNamed(text).list.some(m => !m.odd);
function qtList(text, vf0) {
  const near = lgCtx && lgDraft.some(r => r.k === 'med'), A = qtRead(text), oz = near && A.length === 1 && A[0].u === 'oz' && !A[0].nm && qtBare(text) && !lgDraft.some(r => r.k === 'pump' || r.k === 'feed' && r.m === 'bottle'); if (oz) { lgDraft.push(qtNew(A[0], text)); mdCur = { bottle: lgDraft.length - 1, list: 1 }; mdAsk(); return true; } /* ("três onças" is no dose, and never part of the name of the medicine) */
  const D = near ? lgDraft.map(r => [r, { ...r }]) : [], done = vf0(near && A.length === 1 && A[0].u === 'oz' ? String(text).replace(/(?<!\p{L})(?:on[çc]as?|onzas?|ounces?|onces?)(?!\p{L})/giu, 'oz') : text) /* ("onças" is read there only as "oz") */; if (!done || !near || !lgCtx) return done;
  const ask = i => { mdCur = { bottle: i, list: 1 }; mdAsk(); return true; }, put = (r, o) => { for (const k in r) delete r[k]; Object.assign(r, o); };
  // "a dose foi 2 onças", "a dose foi pouca", "2 onças": words about the dose, or an amount, are never the new name of a medicine
  const bad = D.filter(([r, o]) => r.k === 'med' && lgDraft.includes(r) && (r.name !== o.name ? qtNoName(text, r.name, o.name) : r.dose && r.dose !== o.dose && QT_DOSE.test(mdFlat(text)) && !mdNamed(text).list.some(m => !m.odd))); if (bad.length) { // (or only the dose is new: "a dose foi 5 mg")
    let h = ''; for (const [r, o] of bad) { const d = r.dose; put(r, o); if (d && d !== o.dose && !QT_MILKW.test(mdFlat(text))) { r._mdx = h = d; delete r._mdh; } } // (what was heard is one more button, still to be chosen)
    if (lgCtx.vfix) lgCtx.vfix--; lgSheet(); toast(h || QT_DOSE.test(mdFlat(text)) ? tr('Falta a dose. Escolhe-a no ecrã.') : tr('Não sei qual registo corrigir. Diz também o que foi, por exemplo «a fralda foi às dez».')); return true; }
  if (A.length !== 1 || A[0].nm) return done;
  for (const [r, o] of D) { const i = lgDraft.indexOf(r); if (i < 0) continue;
    if (/^(?:feed|pump)$/.test(r.k) && r.ml > 0 && r.ml !== o.ml) { r._qt = text; r._qu = r.ml; if (qtHold(r, o)) return ask(i); }
    if (r.k === 'med' && r.dose !== o.dose && !mdNamed(text).list.length) { // (with "não" or "afinal" it is a correction of the dose, which is still to be chosen)
      if (o._dq && A[0].u !== 'gt' && qtMlOf(A[0]) <= 15 && D.some(([x]) => /^(?:feed|pump)$/.test(x.k) && x.ml > 0)) return done; // (the milk is there with its amount, and the dose was the question: a small amount answers it. It is still only offered as heard, and chosen by hand)
      if (A[0].u === 'gt' || !qtBare(text)) { r._mdx = A[0].u === 'gt' ? qtGt(A[0].v) : qtDose(qtMlOf(A[0])); return done; }
      put(r, o); lgDraft.push(qtNew(A[0], text)); return ask(lgDraft.length - 1); } }
  // nothing took it ("90 ml" with a medicine and a pump of 80 ml): it is asked what it is, never only "I don't know which one"
  const q0 = qtMlOf(A[0]); if (A[0].u !== 'gt' && q0 > 15 && new RegExp('\\d\\s*(?:' + VF_DU + '|oz|on[çc]as?|onzas?|onces?|ounces?)', 'iu').test(text) /* ("15" with no unit, or "5 ml", may be the minutes, the weight or the dose of what is there already: that is never a new milk) */ && qtBare(text) && !/^\W*(?:foram|foi|eram|era|sao|afinal|nao|it was|it s|its|actually|no|fueron|fue|eran|son|al final|c etait|c est|cetait|non|en fait)(?![a-z])/.test(lgNorm(String(text)).replace(/['’]/g, ' ')) /* ("foram 5 ml" puts something right) */ && lgDraft.length === D.length && D.every(([r, o], i) => lgDraft[i] === r && r.ml === o.ml && r.dose === o.dose && r.ts === o.ts && r.end === o.end) && !D.some(([r]) => r.ml === q0 || r.k === 'med' && parseFloat(String(r.dose || '').replace(',', '.')) === q0)) { lgDraft.push(qtNew(A[0], text)); ask(lgDraft.length - 1); const b = $('#sheet .mdbig'); if (b) toast(b.textContent); return true; }
  return done;
}
/* Was this bottle or pump said, apart from its amount? The words are read again without the amount: when as many are still understood, it was,
   and it stays, with none. One that came only from the amount ("bebeu 5 ml", "cinco ml") goes away with it, and so does one that was denied
   ("não quis o biberão"; but who did not finish it, or did not drink it all, drank) */
function qtOwn(r) {
  if (r._ml0 != null || r._own) return true; if (r._qn) return false;
  const R = qtR(vaLc()), pump = r.k === 'pump', same = x => pump ? x.k === 'pump' : x.k === 'feed' && x.m === 'bottle'; let t = qtFlatOf(mdSaid());
  for (const q of qtRead(mdSaid(), 1).reverse()) if (!q.nm && [q.v, q.v * 29.5735].some(v => Math.abs(v - r.ml) < 0.6)) t = t.slice(0, q.i) + ' , ' + t.slice(q.i + q.n).replace(R.drops, '');
  t = t.replace(R.deny, ' , '); if (!(pump ? R.used : R.own).test(t)) return false;
  return ledgerParse(t.replace(/(\d)p(?=\d)/g, '$1,'), Date.now(), {}).filter(same).length >= lgDraft.filter(same).length;
}
const qtBare = text => mdOnlyNum(String(text).replace(/(?<![\p{L}\d])[zc]ero(?= )/giu, '0').replace(/(\d)(?=[a-z])/gi, '$1 ').replace(/(?<![\p{L}])(?:ml|mls|mililitros?|millilit(?:re|er)s?|oz|ounces?|on[çc]as?|onzas?|onces?)(?![\p{L}])/giu, ' ')), qtMlOf = q => q.u === 'oz' || IMPERIAL && q.u !== 'ml' ? Math.round(q.v * 2957.35) / 100 : q.v, qtGt = v => dc(v) + ' ' + tr(v === 1 ? 'gota' : 'gotas');
// what was heard, as a dose that can be offered in «Ouvi: …» and is never filled in
const qtDose = ml => Math.abs(ml * 10 - Math.round(ml * 10)) < 1e-6 && ml <= 100 ? dc(ml) + ' ml' : '';
/* The answer, said, to "é leite ou paracetamol?": 'milk', 'm0' (the medicine, by its place in L), 'none', or null. It has to be the answer and
   nothing else: "sim" alone, a "não", both names or another sentence are no answer. */
function qtSaid(text, L) {
  const R = qtR(vaLc()), l = mdL(), f = qtFlat(text).replace(/[.,]/g, ' ').replace(/\s+/g, ' '); if (/\?/.test(text)) return null;
  if (/^ (?:nao (?:grav\w+|guard\w+|regist\w+)(?: (?:nada|isso|esta quantidade|a quantidade))?|nada|nenhum(?: dos dois)?|nem um nem outro|don t (?:save|log)(?: (?:it|anything|this amount))?|neither|none|nothing|no (?:guard\w+|grab\w+|registr\w+)(?: (?:nada|eso|esta cantidad))?|ninguno(?: de los dos)?|ni uno ni otro|rien|aucun(?: des deux)?|ni l un ni l autre|ne (?:note|garde|enregistre)\w* (?:rien|pas))(?: (?:por favor|please|s il te plait))? $/.test(f)) return 'none';
  if (/ (?:nao|not|no|non|pas|nem|ni) /.test(f)) return null; const milk = R.name.test(f), N = mdNamed(text).list; let i = -1, g = f.replace(new RegExp(R.name.source, 'g'), ' ');
  L.forEach((n, k) => { const key = n && mdKey(n).trim(); if (key && (mdKey(text).includes(' ' + key + ' ') || N.some(m => m.key === key))) { i = i < 0 || i === k ? k : 99; for (const w of [...key.split(' '), ...mdFlat(n).split(/[^a-z0-9]+/)]) if (w) g = g.split(' ' + w + ' ').join('  '); } });
  if (i < 0 && MD_GEN[l].test(f)) { i = L.length === 1 ? 0 : 99; g = g.replace(new RegExp(MD_GEN[l].source, 'g'), ' '); } if (i === 99 || milk === i >= 0) return null;
  g = g.replace(/(?<= )(?:\d+(?:p\d+)?|ml|mls|mililitros?|millilit\w+|oz|ounces?|oncas?|onzas?|onces?|e|foi|era|eram|foram|sao|isso|sim|yes|si|oui|is|it|was|s|it s|that|es|fue|fueron|son|c|est|etait|ce|son|please|por|favor)(?= )/g, ' ').replace(new RegExp('(?<= )(?:' + QT_F + ')(?= )', 'g'), ' '); return g.trim() ? null : milk ? 'milk' : 'm' + i;
}
// The amount in the unit it was said in: "5 ml" with the app in ounces is not "0,2 oz"
const qtShow = (ml, text) => IMPERIAL && !qtRead(text || '', 1).some(q => q.u === 'ml' && Math.abs(q.v - ml) < 0.06) ? vaMl(ml) : dc(+(+ml).toFixed(1)) + ' ml';
const qtText = q => tx('{a}: é leite ou {b}?', { a: qtShow(q.ml, q.said || VT && VT.text), b: q.L.filter(Boolean).join(' / ') || tr('um medicamento') });
// "É o paracetamol": no dose changes and none is filled in. The medicine opens to be confirmed, with what was heard as one more button
function qtMed(name, ml, d0) {
  const near = lgCtx && document.body.classList.contains('open') && lgDraft.length, key = mdKey(name).trim(); if (!near) { const v = VT; lgBegin(VT && VT.text || name, false); lgDraft = []; lgW = null; VT = v; }
  let i = lgDraft.findIndex(r => r.k === 'med' && (!key || mdIs(r, { key }))); if (i < 0) { lgDraft.push({ k: 'med', name, ts: Date.now(), _t: 1, _hq: { why: 'nonum' } }); i = lgDraft.length - 1; }
  const d = d0 || qtDose(ml); if (d) lgDraft[i]._mdx = d; lgCtx.edited = true; if (VT) VT.with = lgCtx; mdOpen(i);
}
// what is said while a question with two ways out is open. true: it was dealt with here, and nothing was saved unless it was a clear answer
function qtHear(text) {
  const q = VT.qs[0], a = qtSaid(text, q.L), A = qtRead(text).filter(q => q.u !== 'gt'), ml = () => IMPERIAL && A[0].u !== 'ml' || A[0].u === 'oz' ? Math.round(A[0].v * 2957.35) / 100 : A[0].v; if (a) { if (a === 'milk' && A.length === 1) q.ml = ml(); EXTRA_ACTIONS.vaans({ v: '0|' + a });
    if (vaIn()) { VT.last = VT.qs[0] || null; if (lgHands()) lgSay(VT.last ? vaQText(VT.last) : (VT.did[VT.did.length - 1] || {}).msg || '').then(() => { if (vaIn()) lgSheet(); }); } return true; }
  if (lgYesNo(text) == null && !mdOnlyNum(text)) return false; if (A.length === 1) { q.ml = ml(); q.said = text; } /* ("não, noventa": another amount, and still nobody said of what) */ const m = qtText(q); toast(m); vaDraw(); if (lgHands()) lgSay(m).then(() => { if (vaIn()) lgSheet(); else if (VT && VT.qs[0] === q && $('#valive')) EXTRA_ACTIONS.vamic(); }); return true;
}
const vaOn = () => typeof tmStart === 'function' && !!me && !VIEWER();
const vaRunning = now => tmList(now).map(v => ({ kind: v.kind, paused: v.paused }));
// (opt.pend: a question of the timer that is on the screen and that this recording may answer)
function vaNew(now) { return VT = { t0: now || Date.now(), run: vaOn() ? vaRunning(now) : [], did: [], qs: [], seen: new Map(), text: '', voice: false }; }
const vaSame = (a, b) => a.kind === b.kind && a.side === b.side && a.off === b.off && a.rel === b.rel && a.clk === b.clk && a.ml === b.ml && a.milk === b.milk && a.yes === b.yes;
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
const vaMl = ml => typeof btNum === 'function' ? btNum(ml) + ' ' + btUnit() : ml + ' ml';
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
  if (c.do === 'remind') { d.no = 'remind'; if (typeof remSaid === 'function' && VT && remSaid(VT.text)) { d.quiet = true; return d; } /* of a medicine: its sheet opens at the end (lembrar.js) */ d.msg = tr('Ainda não sei avisar disso, só de medicamentos. Usa o relógio do telemóvel. Não comecei nenhum cronómetro.'); return d; }
  if (c.do === 'woke') { const q = VT.qs.find(x => x.f === 'woke'); vaDrop(q && q.id, 'woke'); if (!c.yes) { d.ok = true; d.quiet = true; return d; } const s = tmRun('sleep'); if (!s) return vaNo(d, 'gone'); r = tmStop(s.id, { at: Math.max(s.ts, base) }); if (!r.ok) return vaNo(d, r.why); d.ok = true; d.id = s.id; d.was = r.was; d.msg = tr('Acordou') + ' · ' + hm(r.r.end); return d; }
  const q = c.do === 'side' ? VT.qs.find(x => x.f === 'side') : c.do === 'ml' ? VT.qs.find(x => /^(?:ml|big|whose)$/.test(x.f)) : c.do === 'when' ? VT.qs.find(x => x.f === 'when') : null;
  if (/^(?:side|ml|when)$/.test(c.do) && !q) return vaNo(d, 'gone');
  const T = tid ? { v: tmView(tid) } : q ? { v: tmView(q.id) } : vaTarget(c);
  if (T.ask) { vaAsk({ f: 'which', id: '', c: { ...c }, base, L: T.ask.map(v => [v.id, v.kind]) }); d.wait = true; d.msg = tr('Qual dos cronómetros?'); return d; }
  if (!T.v) { if (T.none) return vaNo(d, c.do === 'pause' ? T.none.kind === 'sleep' ? 'nopause' : 'paused' : c.do === 'resume' ? 'counting' : c.do === 'switch' ? 'kind' : 'gone'); d.no = 'none'; d.msg = tr('Não há nenhum cronómetro a contar.'); return d; }
  const v = T.v, id = v.id; d.id = id; d.kind = v.kind; const said = c.clk != null ? c.clk : c.off != null ? base - minutes(c.off) : null, at = said != null ? said : Math.max(v.start, base);
  if (c.do === 'still') { d.ok = d.quiet = d.say = true; d.msg = tr('O biberão continua a contar. Quando acabar, diz quanto bebeu.'); return d; }
  if (c.do === 'query') { d.ok = true; d.quiet = true; d.say = true; d.msg = tx('{a}: {b}', { a: vaName(v.kind, v.both ? 'B' : v.side), b: dur(v.ms) }) + ' · ' + tx('desde as {a}', { a: hm(v.start) }) + (v.paused ? ' · ' + tr('em pausa') : ''); return d; }
  if (c.do === 'ident') { const s0 = VT.did.find(x => x.do === 'start' && x.id === id); if (!c.side && s0 && s0.side && /^(?:breast|pump)$/.test(c.kind)) c = { ...c, side: s0.side }; r = tmIdentify(id, c.kind, { side: c.side || undefined }); if (!r.ok) return vaNo(d, r.why, c.kind); vaDrop(id); d.ok = true; d.note = id; d.id = r.r.id; d.was = r.was; d.kind = c.kind; vaMissing(d.id, c.kind, c.side, r.ask); d.msg = tx('{a} a contar desde as {b}', { a: vaName(c.kind, c.side), b: hm(r.r.ts) }); for (const x of VT.did) if (x.do === 'start' && x.id === id) { x.id = r.r.id; } return d; }
  // (the breast is counted one side at a time: the question stays)
  if (c.do === 'side' && c.side === 'B' && v.kind === 'breast') { d.wait = true; d.msg = tr('A mamada conta um lado de cada vez. Diz em que lado está agora.'); return d; }
  if (c.do === 'side') { r = tmSetSide(id, c.side); vaDrop(id, 'side'); if (!r.ok) return vaNo(d, r.why); d.msg = vaName(v.kind, c.side); if (r.r.id !== id) for (const x of VT.did) if (x.id === id) x.id = r.r.id; d.id = r.r.id; }
  else if (c.do === 'switch') { if (c.side && c.side === v.side && !v.paused) return vaNo(d, 'same'); r = tmSwitch(id, { side: c.side || undefined, at }); if (r.ok) { vaDrop(id, 'side'); d.msg = vaName(v.kind, c.side || (v.side === 'L' ? 'R' : 'L')); } }
  else if (c.do === 'pause') { r = tmPause(id, { at }); if (r.ok) d.msg = vaName(v.kind) + ' · ' + tr('em pausa'); }
  else if (c.do === 'resume') { r = tmResume(id, { at }); if (r.ok) d.msg = tx('{a} a contar outra vez', { a: vaName(v.kind) }); }
  else if (c.do === 'shift') { r = tmSetStart(id, c.rel != null ? v.start - minutes(c.rel) : said); if (r.ok) d.msg = tx('{a}: começou às {b}', { a: vaName(v.kind), b: hm(r.r.ts) }); }
  else if (c.do === 'cancel') { r = tmCancel(id); if (r.ok) { vaDrop(id); d.msg = tx('{a}: cronómetro cancelado', { a: vaName(v.kind) }); } }
  else if (/^(?:stop|ml|when)$/.test(c.do)) {
    if (v.kind === '?') { vaAsk({ f: 'kind', id, stop: at }); d.wait = true; d.msg = tr('É de quê?'); return d; }
    // forgotten: nobody but the person knows when it ended
    if (v.long && said == null && !(q && q.at)) { vaAsk({ f: 'when', id, kind: v.kind, ml: c.ml, milk: c.milk, nm: c.nm, now: at }); d.wait = true; d.msg = tr('A que horas acabou?'); return d; }
    const end = q && q.at || at, ml = c.ml || q && q.ml, milk = v.kind === 'bottle' && (c.milk || q && q.milk); if (v.kind === 'bottle' && !(ml > 0 && ml <= 3000)) { vaDrop(id); vaAsk({ f: 'ml', id, at: end, milk }); d.wait = true; d.msg = tr('Quanto bebeu?'); return d; }
    // an amount with no name and a medicine around: it is asked, and the timer goes on until it is answered
    const nm = c.nm || q && q.nm, M = ml > 0 && !nm ? qtNear(VT && VT.text) : null; if (M) { vaDrop(id); vaAsk({ f: 'whose', id, at: end, ml, milk, L: M }); d.wait = d.quiet = true; d.msg = tr('Quanto bebeu?'); return d; }
    // a zero too many: the same question as with the finger (decision 15)
    if (v.kind === 'bottle' && ml > (typeof BT_BIG === 'number' ? BT_BIG : 400) && !(q && q.f === 'big' && Math.abs(q.ml - ml) < 1)) { vaDrop(id); vaAsk({ f: 'big', id, at: end, ml, milk, nm }); d.wait = true; d.msg = tx('É mesmo {a}?', { a: vaMl(ml) }); return d; }
    r = tmStop(id, { at: end, ...(ml > 0 ? { ml } : {}), ...(milk ? { set: { milk } } : {}) }); if (r.ok) { vaDrop(id); d.msg = tr('Guardado') + ': ' + describe(r.r).filter(Boolean).join(' · '); }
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
  if (!d.ok) { const n = vaDo(c, vaBase(c, t0)); Object.assign(d, { ok: undefined, no: undefined, wait: undefined, quiet: undefined }, n); return true; }
  if (d.quiet) { d.c = { ...c }; return false; }
  if (c.do === 'side') { const x = tmSetSide(d.id, c.side); if (!x.ok) return false; d.id = x.r.id; d.msg = vaName(x.r.k === 'pump' ? 'pump' : 'breast', c.side); d.c = { ...c }; return true; }
  if (c.do === 'ml' || c.do === 'when') { const id = d.id, f = c.do; vaBack(d); vaAsk({ f, id, at: d.base, now: d.base }); Object.assign(d, { undone: false, ok: undefined, wait: undefined }, vaDo(c, d.base, id)); return true; }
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
    if (c.ml > 0) c.nm = qtNamed(text.slice(c.a, c.b)); let d = null; for (let k = j; k < VT.did.length; k++) if (VT.did[k].do === c.do && !VT.did[k].tap) { d = VT.did[k]; j = k + 1; break; }
    if (d && (d.undone || vaSame(d.c, c) && !(d.wait && c.nm && !d.c.nm))) return; // (undone by the person: it does not come back)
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
const VA_END = {
  pt: ['(?:ja esta |pronto |ok )?(?:acabei|terminei) de falar|(?:acaba|termina|para|fecha) (?:a )?gravacao|fim da gravacao|(?:para|podes parar) de (?:ouvir|gravar)', '(?:cancela|cancelar|apaga|esquece|anula) (?:a |esta |essa )?gravacao'],
  en: ['i m done (?:talking|speaking)|(?:stop|end|finish) (?:the )?recording|stop listening', '(?:cancel|discard|delete) (?:the |this )?recording'],
  es: ['(?:ya )?(?:he acabado|termine|acabe) de hablar|(?:para|termina|acaba) (?:la )?grabacion|deja de (?:escuchar|grabar)', '(?:cancela|borra|descarta) (?:la |esta )?grabacion'],
  fr: ['j ai fini de parler|(?:arrete|termine) (?:l )?enregistrement|arrete d ecouter', '(?:annule|supprime) (?:l |cet )?enregistrement']
};
// "acabei de falar", "cancela a gravação", as the last words: 0 stop, 1 cancel, and where they begin
function vaEnd(text, lc) {
  const W = [...String(text).matchAll(/[\p{L}\p{N}]+/gu)].slice(-7); for (let k = 0; k < W.length; k++) { const f = W.slice(k).map(m => vaFold(m[0])).join(' '); for (const i of [0, 1]) if (new RegExp('^(?:' + VA_END[lc][i] + ')$').test(f)) return { i, at: W[k].index }; } return null;
}
let vaEndT = null;
function vaLive(text, t0, paused) {
  if (typeof cvRun !== 'undefined' && cvRun) { clearTimeout(vaEndT); const e = vaEnd(text, vaLc()); if (e) vaEndT = setTimeout(() => { const b = $(`#sheet [data-a="${e.i ? 'cvcancel' : 'cvstop'}"]`); if (b) b.click(); }, VA_CALM); }
  if (!vaOn()) return 0; if (!VT) vaNew(); const now = Date.now(); VT.text = text = String(text || '');
  return vaSync(text, t0, (c, C, i) => {
    if (c.do === 'cancel' && c.fresh && c.open) return false; // "esquerda, não, …": what comes next may only change it; with nothing more, it is done at the end
    // an amount with no name waits for the end of the recording: a medicine may still be said. What follows it on a bottle or a pump waits too
    if (C.slice(0, i + 1).some(x => x.ml > 0 && !x.nm && !(x !== c && c.do === 'start' && !/^(?:bottle|pump)$/.test(c.kind)))) return false;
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
function vaQText(q) { return q.f === 'kind' ? tr('É de quê?') : q.f === 'side' ? tr('De que lado?') : q.f === 'woke' ? tr('O sono ainda está a contar. Acordou?') : q.f === 'ml' ? tr('Quanto bebeu?') : q.f === 'whose' ? qtText(q) : q.f === 'big' ? tx('É mesmo {a}?', { a: vaMl(q.ml) }) : q.f === 'when' ? tr('A que horas acabou?') : tr('Qual dos cronómetros?'); }
function vaQHtml(q, voice) {
  const b = (v, l) => `<button class="btn sm" data-a="vaans" data-v="${esc(v)}">${esc(l)}</button>`, N = vaKinds(), k = VT.qs.indexOf(q);
  const o = q.f === 'kind' ? ['breast', 'sleep', 'tummy', 'pump', 'bottle'].map(x => b(k + '|' + x, N[x])) : q.f === 'side' ? [b(k + '|L', tr('Esquerda')), b(k + '|R', tr('Direita')), ...(q.kind === 'pump' ? [b(k + '|B', tr('Os dois lados'))] : [])] : q.f === 'woke' ? [b(k + '|1', tr('Acordou')), b(k + '|0', tr('Ainda dorme'))]
    : q.f === 'whose' ? [b(k + '|milk', tr('Leite')), ...q.L.map((n, i) => b(k + '|m' + i, n || tr('Medicamento'))), b(k + '|none', tr('Não gravar esta quantidade'))] : q.f === 'big' ? [b(k + '|1', tx('É mesmo {a}', { a: vaMl(q.ml) })), b(k + '|0', tr('Corrigir o número'))] : q.f === 'which' ? q.L.map(([id, x]) => b(k + '|' + id, N[x])) : q.f === 'when' ? [b(k + '|now', tr('Agora mesmo')), `<input type="time" id="vawhen" aria-label="${esc(tr('A que horas acabou?'))}">`, b(k + '|t', tr('Guardar'))] : [`<input type="text" id="vaml" inputmode="decimal" autocomplete="off" enterkeyhint="done" aria-label="${esc(tr('Quanto bebeu?'))}" style="max-width:7rem"> <span>${IMPERIAL ? 'oz' : 'ml'}</span>`, b(k + '|m', tr('Guardar'))];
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
  qtNote(text);
  { const e = o && o.voice && vaEnd(text, vaLc()); if (e) { text = text.slice(0, e.at).replace(/[\s,;]+$/, ''); if (!text) return ''; } }
  if (typeof snOffDo === 'function') { const e = snOffDo(text); if (e === '') return ''; if (e) text = e; } // "apaga o lembrete do brufen": its sheet, and never a dose (sentido.js)
  if (typeof remHeard === 'function' && remHeard(text, o)) return ''; // "lembra-me do paracetamol de 6 em 6 horas": its sheet, still to be confirmed (lembrar.js)
  o = o || {}; if (!vaOn()) return text;
  // most sentences have no word of a timer, nor one that can be said to what is counting: nothing else is worked out
  if (!o.pend && !(VT && VT.live) && !o.t0) { vaNew(); VT.voice = !!o.voice; const f = vaFold(text).replace(/['’`-]/g, ' '); if (!VT.run.some(x => x.kind === '?') && !vaMay(f, vaLc()) && !(VT.run.length && vaMayRun(f, vaLc()))) { VT.text = text; VT.C = []; return text; } }
  if (vaTableOn()) { const P = vaParse(text); if (P.length && !P.rest && P.every(c => c.a === 'campo')) return text; } /* a value of the settings ("avisa até às seis semanas") is no timer */ if (!o.live || !VT) { const pend = o.pend; vaNew(); VT.pend = pend || null; } VT.voice = !!o.voice;
  const rest = vaTake(text, o.t0 || VT.when || VT.t0); VT.live = false; if (!VT.did.length) return text; if (!rest) { vaShowEnd(); return ''; } vaToast(); return rest;
}
// After the records of the same talk were saved: the question about the timer, if nobody answered it yet.
function vaLater() { if (VT && VT.qs.length && VT.qs.some(q => tmView(q.id) || q.f === 'which' || q.f === 'woke')) setTimeout(() => { if (!document.body.classList.contains('open')) vaSheet(); }, 400); }
function vaAnswer(q, v) {
  const at = q.f === 'when' ? q.now : Date.now(); let c = null;
  if (q.f === 'kind') c = { do: 'ident', kind: v, side: null }; else if (q.f === 'side') c = { do: 'side', side: v }; else if (q.f === 'woke') c = { do: 'woke', yes: v === '1' };
  else if (q.f === 'which') { VT.qs = VT.qs.filter(x => x !== q); const d = vaDo(q.c, q.base, v); d.tap = 1; VT.did.push(d); return d; }
  else if (q.f === 'big' && v === '0') { vaDrop(q.id); vaAsk({ f: 'ml', id: q.id, at: q.at, milk: q.milk }); return null; }
  else if (q.f === 'whose' && v === 'none') { vaDrop(q.id); return null; } else if (q.f === 'whose' && v !== 'milk') { const p = tmView(q.id); vaDrop(q.id); if (p && p.kind === 'bottle') vaAsk({ f: 'ml', id: q.id, at: q.at, milk: q.milk }); qtMed(q.L[+v.slice(1)] || '', q.ml); return null; }
  else if (q.f === 'whose') c = { do: 'ml', ml: q.ml, milk: q.milk, nm: 1 };
  else if (q.f === 'big') c = { do: 'ml', ml: v === '1' ? q.ml : v, milk: q.milk, nm: q.nm }; else if (q.f === 'ml') c = { do: 'ml', ml: v, nm: q.nm }; else c = v === 'now' ? { do: 'when', clk: q.now } : { do: 'when', clk: v };
  const d = vaDo(c, at, /^(?:kind|side|ml|big|whose|when)$/.test(q.f) ? q.id : null); d.tap = 1; if (!d.no) VT.did.push(d); else toast(d.msg);
  if (q.f === 'kind' && q.stop && d.ok) { VT.qs = []; const s = vaDo({ do: 'stop', clk: q.stop }, q.stop, d.id); s.tap = 1; VT.did.push(s); } return d;
}
const vaIn = () => !!(VT && VT.with && VT.with === lgCtx && $('#valive') && $('#sheet [data-a="lgsave"]')); // shown inside the confirmation of the records
if (typeof EXTRA_ACTIONS === 'object') Object.assign(EXTRA_ACTIONS, {
  vaans(d) {
    if (!VT) return; const s = String(d.v), q = VT.qs[+s.slice(0, s.indexOf('|'))]; let v = s.slice(s.indexOf('|') + 1); if (!q) return;
    if (q.f === 'ml') { v = uOut('ml', pNum($('#vaml').value)); if (!(v > 0)) return toast(IMPERIAL ? 'Indica a quantidade em oz' : 'Indica a quantidade em ml'); q.nm = 1; } /* (written under "Quanto bebeu?" and saved with a tap) */
    if (q.f === 'when' && v === 't') { const m = /^(\d\d):(\d\d)$/.exec($('#vawhen').value); if (!m) return $('#vawhen').focus(); const x = new Date(); x.setHours(+m[1], +m[2], 0, 0); if (+x > Date.now()) x.setDate(x.getDate() - 1); v = +x; }
    vaAnswer(q, v); render(); if (typeof lockUpdate === 'function') lockUpdate(); if (q.f === 'whose' && /^m\d/.test(v)) return; if (v === 'none') toast('Não ficou gravada nenhuma quantidade.'); if (typeof cvRun !== 'undefined' && cvRun) return vaDraw(); if (vaIn()) return vaDraw(); if (VT.qs.length) vaSheet(); else vaShowEnd();
  },
  vaundo(d) {
    if (!VT) return; const L = d.v != null && d.v !== '' ? [VT.did[+d.v]] : VT.did.slice().reverse(); let n = 0; for (const x of L) if (vaBack(x)) n++;
    if (n) { haptic(); render(); if (typeof lockUpdate === 'function') lockUpdate(); } if ($('#valive') && document.body.classList.contains('open')) { vaDraw(); if (typeof cvRun !== 'undefined' && cvRun) return; } if (n) toast('Anulado');
  },
  vamic() { if (!VT || !VT.qs.length) return; const q = VT.qs[0]; micStart({ btn: $('#sheet [data-a="vamic"]'), quiet: true, onEnd(text) { if (text && text.trim() && VT && VT.qs[0] === q) vaHear(text); } }); }
});
// What is said to the question on the screen. Anything that is no answer is said to be so, and nothing changes.
function vaHear(text) {
  if (VT.qs[0].f === 'whose') { if (!qtHear(text)) toast(tx('Não percebi: «{a}»', { a: text })); return; } qtNote(text);
  const q = VT.qs[0], C = vaRead(text, { lc: vaLc(), now: Date.now(), run: vaRunning(), pend: q.f }), c = C[0], rest = C.length ? vaRest(text, C, vaLc()) : ''; const no = () => { toast(tx('Não percebi: «{a}»', { a: text })); };
  if (!c) { if (q.f === 'which') { const R = vaRead(text, { lc: vaLc(), now: Date.now(), run: [{ kind: '?' }], pend: 'kind' })[0], v = R && R.do === 'ident' && q.L.find(x => x[1] === R.kind); if (v) return EXTRA_ACTIONS.vaans({ v: '0|' + v[0] }); } return no(); }
  // the answer is all that was said, or what follows is something that happened and goes to the records; "120, 90" is not understood
  const told = rest && vaR(vaLc(), 'told'); if (told) told.lastIndex = 1; if (C.length > 1 || rest && !told.test(' ' + vaFold(rest).replace(/['’`-]/g, ' ') + ' ')) return no(); if (rest) setTimeout(() => { if (!document.body.classList.contains('open')) lgSubmit(rest, true); }, 60);
  const v = c.do === 'big' ? c.yes ? '1' : '0' : c.do === 'ident' && q.f === 'kind' ? c.kind : c.do === 'side' ? c.side : c.do === 'woke' ? c.yes ? '1' : '0' : null;
  if (v != null) { VT.qs[0] = q; vaAnswer(q, v); if (c.do === 'ident' && c.side && VT.qs[0] && VT.qs[0].f === 'side') vaAnswer(VT.qs[0], c.side); render(); return VT.qs.length ? vaSheet() : vaShowEnd(); }
  if (c.do === 'ml' || c.do === 'when') { if (c.milk) q.milk = c.milk; if (c.do === 'ml') q.nm = qtNamed(text); vaAnswer(q, c.do === 'ml' ? c.ml : c.clk != null ? c.clk : Date.now() - c.off * 60e3); render(); return VT.qs.length ? vaSheet() : vaShowEnd(); }
  no();
}
/* The question of a timer on the same sheet as the records still to confirm ("Quanto bebeu?" over a medicine). What is said there is first an
   answer to that question, when it is one and nothing else. The dose of a medicine is never changed by it: when it may be either of them (the
   medicine is named, or it is as small as a dose and nobody said milk), it is asked and nothing changes. true: it was dealt with here. */
function vaFirst(text) {
  if (!vaIn() || !VT.qs.length || /^(?:which|woke)$/.test(VT.qs[0].f)) return false; if (VT.qs[0].f === 'whose') return qtHear(text); const q = VT.qs[0], lc = vaLc();
  const C = vaRead(text, { lc, now: Date.now(), run: vaRunning(), pend: q.f }), c = C[0], v = c && (c.do === 'big' ? c.yes ? '1' : '0' : c.do === 'ident' ? c.kind : c.do === 'side' ? c.side : c.do === 'ml' ? c.ml : c.do === 'when' ? c.clk != null ? c.clk : Date.now() - c.off * 60e3 : null);
  if (C.length !== 1 || v == null || vaRest(text, C, lc) || c.do === 'big' && VT.last !== q) return false; // ("sim" is for "Guardo?", but not when the last thing asked was "É mesmo 450 ml?")
  if (c.do === 'ml') q.nm = qtNamed(text); if (c.milk) q.milk = c.milk; const n = VT.did.length; vaAnswer(q, v); if (c.do === 'ident' && c.side && VT.qs[0] && VT.qs[0].f === 'side') vaAnswer(VT.qs[0], c.side); render(); if (typeof lockUpdate === 'function') lockUpdate(); vaDraw();
  const nx = VT.last = VT.qs[0] || null, m = nx ? vaQText(nx) : VT.did.slice(n).map(d => d.msg).filter(Boolean).join('. '); if (lgHands()) lgSay(m).then(() => { if (!vaIn() && nx) return; if (!nx) return lgSheet(); micStart({ btn: null, input: null, quiet: true, onEnd: lgHandsEnd }); }); return true;
}
function vaWhose() {
  const m = tx('É o leite ou o medicamento? Não mudei nada. Diz «{a} de leite», ou escolhe a dose no ecrã.', { a: vaMl(90) }); toast(m); if (lgHands()) lgSay(m.replace(/[«»]/g, '')).then(() => { if (lgCtx) lgSheet(); }); return true;
}
// Every way of correcting the records by voice goes through vfAnswer (corrigir.js, rede.js): the question comes first, and while "Quanto
// bebeu?" is open no correction reaches a dose
if (typeof vfAnswer === 'function') { const vf1 = vfAnswer; vfAnswer = function (text) {
  if (vaFirst(text)) return true; qtNote(text); if (!lgCtx || !lgDraft.some(r => r.k === 'med')) return vf1(text);
  // "acabou o biberão", said over a medicine still to confirm: it is for the timer, and no word of it is a name
  if (vaOn() && !(VT && VT.live) && $('#sheet [data-a="lgsave"]')) { const run = vaRunning(), C = run.length ? vaRead(text, { lc: vaLc(), now: Date.now(), run }) : []; if (C.length && C.every(c => /^(?:stop|when|pause|resume|switch)$/.test(c.do)) && !vaRest(text, C, vaLc())) { if (!VT || VT.with !== lgCtx) vaNew(); VT.with = lgCtx; VT.run = run; VT.text = text; for (const c of C) { c.nm = c.ml > 0 && qtNamed(text.slice(c.a, c.b)); const d = vaDo(c, Date.now()); d.tap = 1; VT.did.push(d); } render(); lgSheet(); return true; } }
  const open = vaIn() && VT.qs.length && /^(?:ml|big|whose)$/.test(VT.qs[0].f), R0 = qtR(vaLc()), f0 = qtFlat(text), milky = (R0.name.test(f0) || R0.drink.test(f0)) && !mdNamed(text).list.some(m => !m.odd); if (!open && !milky) return vf1(text);
  const c = lgCtx, D = lgDraft.slice(), was = D.map(r => ({ ...r })), c0 = { edited: c.edited, vfix: c.vfix, said2: c.said2 && c.said2.slice() }, r = vf1(text); const i = D.findIndex((x, k) => was[k].k === 'med' && lgDraft.includes(x) && (x.dose !== was[k].dose || x.name !== was[k].name || x.k !== 'med')); if (!r || i < 0 || !open && D[i].name === was[i].name && D[i].k === 'med') return r;
  D.forEach((x, k) => { for (const f of Object.keys(x)) delete x[f]; Object.assign(x, was[k]); }); lgDraft.splice(0, lgDraft.length, ...D); Object.assign(c, c0); lgSheet(); return vaWhose();
}; }
// ---------- the other actions: every button of the app, said (107: 41 to 47) ----------
/* VA_T has one line for each action: key ¦ how ¦ where ¦ name ¦ pt ¦ en ¦ es ¦ fr (a bar of its own, so it is
   cut in one go; | is the "or" of the patterns). The key is the button (data-a, or data-a:data-v), or
   "campo:x=v" for a field of Mais. how: l at once, with "Anular"; c the app itself asks before it does it; C this file asks; d the
   phone wants the finger: it opens in the right place, shows the button and says so; w has its own function in VA_DO; p takes the rest
   of the sentence. where: what is opened first, in order. The patterns are of the whole clause, already without accents, articles,
   courtesies and hesitations (vaCut): a clause with one word more is no order, so what is told about the day is never taken for one.
   @x are the verbs of VA_V; {n} a number, {w} who logs, {m} a medicine, {k} a kind of record, {d} a date, {t} an hour, {x} the rest. */
/* 108. Who stays with the baby (folha.js), and the names of the symptoms that have a button (saude.js), as they are said. They are written once
   and put in the patterns where CARxx, SYxx, NTHxx and ANY are. */
const VA_CARE = {
  pt: 'avos?|avozinh[oa]|vovos?|vovozinha|ama|baba|babysitter|tia|tio|madrinha|padrinho|quem (?:fica|vai ficar|ficar|cuida|toma conta)(?: (?:com )?(?:ele|ela|dele|dela|bebe))?',
  en: 'grandma|granny|nana|grandmother|grandpa|grandad|grandparents|babysitter|sitter|nanny|childminder|(?:whoever|who) (?:stays|looks after|is looking after|minds)(?: (?:him|her|baby))?',
  es: 'abuel[oa]s?|yaya|canguro|ninera|babysitter|tia|tio|quien (?:queda|cuida|cuide|quede)(?: bebe)?',
  fr: 'mamie|papi|papy|grands? (?:mere|pere|parents)|nounou|baby ?sitter|babysitter|tata|tonton|qui garde(?: bebe)?|garde bebe'
};
const VA_SY = {
  pt: { tosse: 'tosse|tossir', nariz: 'nariz (?:muito )?(?:entupido|tapado)', vomito: 'vomitos?|vomitar', bolcar: 'bolcar muito', diarreia: 'diarreia', obstipacao: 'obstipacao|prisao (?:de )?ventre|obstipad[oa]', colicas: 'colicas?', manchas: 'manchas(?: (?:na )?pele)?', apetite: 'pouco apetite|falta (?:de )?apetite|sem apetite', choro: 'muito choro|chorar muito' },
  en: { tosse: 'cough|coughing', nariz: '(?:stuffy|blocked|stuffed up|stuffed) nose|nose (?:is )?(?:stuffy|blocked)', vomito: 'vomiting', bolcar: 'spitting up(?: a lot)?', diarreia: 'diarrh?o?ea', obstipacao: 'constipation|constipated', colicas: 'colic', manchas: 'rash|spots(?: (?:on )?(?:the |his |her )?skin)?', apetite: '(?:poor|little|no|low) appetite', choro: 'crying a lot|lots of crying' },
  es: { tosse: 'tos|tosiendo', nariz: 'nariz (?:tapada|taponada|congestionada)|congestion nasal', vomito: 'vomitos?', bolcar: 'regurgita mucho', diarreia: 'diarrea', obstipacao: 'estrenimiento|estrenid[oa]', colicas: 'colicos?', manchas: 'manchas(?: (?:en )?(?:la )?piel)?', apetite: 'poco apetito|falta (?:de )?apetito|sin apetito', choro: 'mucho llanto' },
  fr: { tosse: 'toux', nariz: 'nez (?:bouche|pris)', vomito: 'vomissements?', bolcar: 'regurgitations?', diarreia: 'diarrhee', obstipacao: 'constipation|constipee?', colicas: 'coliques?', manchas: 'taches(?: (?:sur )?(?:la )?peau)?|boutons', apetite: '(?:peu|manque)(?: d)? appetit|sans appetit', choro: 'beaucoup de pleurs|pleure beaucoup' }
};
const VA_FEV = { pt: ['febre', 'já não tem febre'], en: ['fever', 'no longer has a fever'], es: ['fiebre', 'ya no tiene fiebre'], fr: ['fievre', 'il n’a plus de fièvre'] };
const VA_LET = '[abcdefghijklmnopqrstuvwxyz]+', VA_NTHR = { pt: 'primeir[oa]|segund[oa]|terceir[oa]|quart[oa]|quint[oa]|ultim[oa]', en: 'first|second|third|fourth|fifth|last', es: 'primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|ultim[oa]', fr: 'premiere?|deuxieme|seconde?|troisieme|quatrieme|cinquieme|derniere?' };
const vaFill = s => s.replace(/\b(CAR|SY|NTH)(pt|en|es|fr)\b|\bANY\b/g, (m, k, l) => k === 'CAR' ? VA_CARE[l] : k === 'SY' ? Object.values(VA_SY[l]).join('|') : k === 'NTH' ? VA_NTHR[l] : VA_LET);
/* "está com tosse e nariz entupido", and nothing else but the names: the same symptoms the buttons write, [codes]. A word more ("muita tosse à noite"),
   or a "não", and it stays as it was said. */
const VA_SYLEAD = { pt: '(?:(?:o bebe|bebe|ele|ela) )?(?:ja )?(?:(?:esta|ta|anda|ficou|continua|tem|tem tido|teve)(?: com)?|com)', en: '(?:(?:the baby|baby|he|she) )?(?:is|has|s|has got|s got|got|had)(?: (?:a|an))?', es: '(?:(?:el bebe|bebe) )?(?:tiene|esta|tuvo|sigue)(?: con)?|con', fr: '(?:(?:le bebe|bebe|il|elle) )?(?:a|est)(?: (?:de la|du|des|le|la|les|de l))?' }, VA_SYAND = { pt: 'e|e com|e tem|com|mais', en: 'and|and a|and has|a', es: 'y|y la|y el|con|y con', fr: 'et|et le|et la|et des|et de la|et du|de la|le|du|des' };
function vaSyIn(text, lc) { const L = VA_SY[lc] || {}, t = ' ' + vaFlat(text) + ' '; return Object.keys(L).filter(c => new RegExp(' (?:' + L[c] + ') ').test(t)); }
function vaSyOnly(text, lc) {
  const L = VA_SY[lc]; if (!L || typeof SA_SY !== 'object') return []; const one = '(?:' + Object.values(L).join('|') + ')', re = new RegExp('^(?:(?:' + VA_SYLEAD[lc] + ') )?' + one + '(?: (?:(?:' + VA_SYAND[lc] + ') )?' + one + ')*$');
  return re.test(vaFlat(text)) ? Object.keys(SA_SY).filter(c => vaSyIn(text, lc).includes(c)) : [];
}
const VA_T = `tab:home¦l¦¦Hoje¦@o? (?:hoje|home|ecra hoje|inicio|ecra inicial|pagina inicial|tela inicial|ecra principal)¦(?:@o )?(?:back )?(?:go )?(?:home|today|home screen|today screen|start screen|main screen)¦@o? (?:hoy|inicio|pantalla inicio|pantalla hoy|pantalla principal)¦@o? (?:aujourd hui|accueil|ecran accueil|page accueil)
tab:hist¦l¦¦Diário¦@o? (?:diario|historico|pagina diario|separador diario)¦@o? (?:diary|history|journal)¦@o? (?:diario|historial)¦@o? (?:journal|historique)
tab:health¦l¦¦Bebé¦@o (?:bebe|separador bebe|parte bebe|aba bebe|pagina bebe)¦@o? (?:baby|baby tab|baby page)¦@o (?:bebe|pestana bebe|parte bebe)¦@o? (?:bebe|onglet bebe|page bebe)
tab:more¦l¦¦Mais e definições¦@o? (?:mais|definicoes|configuracoes|ajustes|opcoes|menu|preferencias|ecra mais)¦@o? (?:settings|more|options|menu|preferences)¦@o? (?:ajustes|configuracion|opciones|mas|menu)¦@o? (?:reglages|parametres|options|plus|menu)
tab:chart¦l¦¦Sugestões e guia¦@o? (?:conselhos|sugestoes|dicas|sugestoes guia)¦@o? (?:tips|suggestions|advice)¦@o? (?:consejos|sugerencias)¦@o? (?:conseils|suggestions|astuces)
tabhist¦l¦¦Diário¦@o (?:dia (?:de )?hoje(?: diario)?|diario (?:de )?hoje|registos (?:de )?hoje|tudo (?:de )?hoje)¦(?:@o (?:today s (?:diary|entries)|todays (?:diary|entries)|diary today)|@o today (?:diary|log))¦(?:@o (?:diario hoy|registros hoy|dia hoy)|@o dia hoy diario)¦(?:@o (?:journal aujourd hui|entrees aujourd hui)|@o journee aujourd hui(?: journal)?)
hsub:day¦l¦tab:hist¦Diário¦@o? (?:lista dia|diario dia|diario por dia|lista registos|dia por dia)¦@o? (?:day list|list day|day by day|diary by day)¦@o? (?:lista dia|diario por dia|dia por dia)¦@o? (?:liste jour|liste journee|jour par jour|journal par jour)
hsub:clock¦l¦tab:hist¦Relógio¦@o? (?:relogio|relogio dia|dia relogio)¦@o? (?:day clock|clock|clock day)¦@o? (?:reloj|reloj dia)¦@o? (?:horloge|horloge journee|horloge jour)
hsub:week¦l¦tab:hist¦Gráficos¦@o? (?:graficos|graficos semana|graficos diario|semana)¦@o? (?:charts|graphs|weekly charts|week charts|charts week)¦@o? (?:graficos|graficas|graficos semana)¦@o? (?:graphiques|courbes|graphiques semaine)
day:-1¦l¦hsub:day¦Dia anterior¦(?:(?:@o? (?:dia (?:de )?(?:ontem|anterior|antes)|ontem|anterior)|recua(?:r)? (?:um |1 )?dia|volta(?:r)? (?:um |1 )?dia(?: atras)?|(?:um |1 )?dia (?:atras|antes)|volta(?:r)? atras (?:um |1 )?dia|anda dia atras)|anda (?:um |1 )?dia (?:atras|tras))¦(?:(?:@o? (?:previous day|day before|yesterday|yesterday s diary)|(?:go )?back (?:one |1 )?day)|(?:go )?back (?:one |a |1 )?day)¦(?:(?:@o? (?:dia anterior|dia ayer|ayer)|retrocede (?:1 )?dia|(?:1 )?dia atras)|retrocede (?:un |1 )?dia)¦(?:(?:@o? (?:jour precedent|jour hier|hier|jour avant|veille)|recule (?:1 )?jour)|recule (?:un |1 )?jour)
day:1¦l¦hsub:day¦Dia seguinte¦(?:(?:@o? (?:dia seguinte|proximo dia|dia depois|dia a seguir)|avanca(?:r)? (?:um |1 )?dia|(?:um |1 )?dia (?:a )?frente)|anda (?:um |1 )?dia frente)¦(?:@o? (?:next day|day after)|(?:go )?forward (?:one |1 )?day)¦(?:@o? (?:dia siguiente|proximo dia|dia despues)|avanza (?:1 )?dia)¦(?:@o? (?:jour suivant|jour apres|prochain jour|lendemain)|avance (?:1 )?jour)
sub:log¦l¦tab:health¦Saúde¦@o (?:saude|registos saude|registros saude|pagina saude|parte saude)¦@o? (?:health|health log|health entries)¦@o? (?:salud|registros salud)¦@o? (?:sante|entrees sante)
sub:growth¦l¦tab:health¦Peso¦@o (?:crescimento|peso|pagina peso|pagina crescimento|pesos|medidas|curvas(?: crescimento)?)¦@o (?:growth|weight|growth page|measurements|growth charts)¦@o (?:crecimiento|peso|medidas|curvas(?: crecimiento)?)¦@o (?:croissance|poids|mesures|courbes croissance)
sub:stash¦l¦tab:health¦Leite¦@o? (?:reserva|reserva leite|leite guardado|estoque leite|banco leite|leite congelado|leite reserva)¦@o? (?:milk stash|stash|stored milk|milk storage|milk)¦@o? (?:reserva leche|leche guardada|banco leche|reserva)¦@o? (?:reserve lait|reserve|lait stocke|lait conserve|stock lait)
sub:appts¦l¦tab:health¦Consultas¦(?:@o? (?:consultas|vacinas|consultas vacinas|consultas marcadas|proximas consultas|proxima consulta)|quais sao consultas @o?)¦@o? (?:appointments|vaccines|appointments vaccines|next appointments|doctor s appointments)¦@o? (?:citas|vacunas|consultas|proximas citas|citas medicas)¦@o? (?:rendez|rendez vous|vaccins|consultations|prochains rendez vous)
sub:miles¦l¦tab:health¦Marcos¦@o? (?:marcos|etapas|marcos bebe|etapas bebe|conquistas)¦@o? (?:milestones|baby milestones)¦@o? (?:hitos|hitos bebe|etapas)¦@o? (?:etapes|etapes bebe|jalons|etapes developpement)
gtab:kg¦l¦sub:growth¦Peso¦@o? (?:grafico|curva|curvas) peso¦@o? weight (?:chart|curve|graph)¦@o? (?:grafico|grafica|curva) peso¦@o? (?:graphique|courbe) poids
gtab:cm¦l¦sub:growth¦Comprimento¦@o? (?:grafico|curva) (?:comprimento|altura|tamanho)¦@o? (?:length|height) (?:chart|curve|graph)¦@o? (?:grafico|grafica|curva) (?:talla|altura|longitud)¦@o? (?:graphique|courbe) (?:taille|longueur)
gtab:hc¦l¦sub:growth¦Perímetro da cabeça¦@o? (?:(?:(?:grafico|curva) )?perimetro (?:cabeca|cefalico)|(?:grafico|curva) cabeca)¦@o? head (?:circumference(?: chart| curve)?|chart|curve|graph)¦@o? (?:(?:(?:grafico|curva) )?perimetro (?:cabeza|cefalico)|(?:grafico|curva) cabeza)¦@o? (?:(?:(?:graphique|courbe) )?perimetre (?:tete|cranien)|(?:graphique|courbe) tete)
grp:1¦l¦hsub:week¦1 dia¦(?:@o? graficos (?:um |1 )?dia|@o? graficos? (?:so )?(?:um |1 )?dia)¦@o? (?:(?:charts|graphs) (?:one |1 )day|(?:one |1 )day (?:charts|graphs))¦@o? graficos (?:1 )?dia¦@o? graphiques (?:1 )?(?:jour|journee)
grp:7¦l¦hsub:week¦7 dias¦@o? graficos (?:ultimos |ultimas )?(?:7 dias|(?:1 )?semana|ultima semana)¦@o? (?:(?:charts|graphs) (?:last )?(?:7 days|(?:1 )?week)|7 day (?:charts|graphs))¦@o? graficos (?:ultimos )?(?:7 dias|ultima semana)¦@o? graphiques (?:derniers )?(?:7 (?:derniers )?jours|derniere semaine)
grp:14¦l¦hsub:week¦14 dias¦@o? graficos (?:ultimos |ultimas )?(?:14 dias|2 (?:ultimas )?semanas|quinzena|15 dias)¦@o? (?:(?:charts|graphs) (?:last )?(?:14 days|2 weeks)|14 day (?:charts|graphs))¦@o? graficos (?:ultimos |ultimas )?(?:14 dias|2 semanas)¦@o? graphiques (?:14 (?:derniers )?jours|2 (?:dernieres )?semaines)
grp:30¦l¦hsub:week¦30 dias¦@o? graficos (?:ultimos )?(?:30 dias|(?:1 )?mes|ultimo mes)¦@o? (?:(?:charts|graphs) (?:last )?(?:30 days|(?:1 )?month)|30 day (?:charts|graphs))¦@o? graficos (?:ultimos )?(?:30 dias|ultimo mes|mes)¦@o? graphiques (?:30 (?:derniers )?jours|dernier mois|mois)
grp:c¦l¦hsub:week¦Desde a consulta¦(?:@o? graficos desde (?:a )?(?:ultima )?consulta|@o? graficos? (?:a )?partir (?:ultima )?consulta)¦@o? (?:charts|graphs) since (?:last )?appointment¦@o? graficos desde (?:ultima )?(?:cita|consulta)¦@o? graphiques depuis (?:derniere? )?(?:consultation|rendez vous)
grnav:-1¦l¦hsub:week¦Período anterior¦(?:@o? (?:semana (?:anterior|passada)(?: graficos)?|graficos semana (?:anterior|passada)|graficos anteriores|periodo anterior)|(?:recua|recuar|volta) (?:um |uma |1 )?semana(?: graficos)?)¦(?:@o? (?:(?:previous|last) week(?: charts)?|charts last week|previous (?:charts|period))|(?:go )?back (?:one |a |1 )?week(?: charts)?)¦(?:@o? (?:semana (?:anterior|pasada)(?: graficos)?|graficos semana (?:anterior|pasada)|periodo anterior)|retrocede (?:1 )?semana(?: graficos)?)¦(?:@o? (?:semaine (?:precedente|derniere)(?: graphiques)?|graphiques semaine (?:precedente|derniere)|periode precedente)|recule (?:1 )?semaine(?: graphiques)?)
grnav:1¦l¦hsub:week¦Período seguinte¦(?:@o? (?:semana seguinte(?: graficos)?|graficos semana seguinte|graficos seguintes|periodo seguinte|proxima semana graficos)|(?:avanca|avancar) (?:um |uma |1 )?semana(?: graficos)?)¦(?:@o? (?:next week(?: charts)?|next (?:charts|period)|charts next week)|(?:go )?forward (?:one |a |1 )?week(?: charts)?)¦(?:@o? (?:semana siguiente(?: graficos)?|graficos semana siguiente|periodo siguiente)|avanza (?:1 )?semana(?: graficos)?)¦(?:@o? (?:semaine suivante(?: graphiques)?|graphiques semaine suivante|periode suivante)|avance (?:1 )?semaine(?: graphiques)?)
grgrow¦l¦hsub:week¦Ver as curvas de crescimento¦(?:(?:@o )?(?:graficos (?:vai |ir )?peso|curvas crescimento graficos)|graficos (?:vai |ir |passa |passar )*peso)¦(?:@o charts weight|(?:@o )?(?:from )?charts weight)¦(?:@o graficos peso crecimiento|(?:@o |ve )?graficos peso)¦(?:@o graphiques poids croissance|(?:@o )?graphiques poids)
smk:sleep¦l¦hsub:week¦Sono¦(?:(?:@o|so)(?: so)? (?:sono|sonos) semana|@o semana sono)¦(?:@o )?only sleep(?: week)?¦(?:@o )?solo sueno(?: semana)?¦(?:@o )?seulement sommeil(?: semaine)?
govisit¦l¦¦Consultas¦(?:@o (?:ficha consultas|consultas bebe)|@o (?:ficha|folha) consultas?)¦(?:@o visits|@o (?:visit|appointment) (?:sheet|page))¦(?:@o visitas|@o ficha (?:consultas?|citas?|visitas?))¦(?:@o visites|@o fiche (?:consultations?|visites?|rendez vous))
hjlog¦l¦¦Ver registos¦@o (?:registos|registros|registos medicacao|toma[s]? medicacao|medicacao dada|medicamentos dados)¦@o (?:medicines given|medicine log|given medicines)¦@o (?:medicamentos dados|registros medicacion)¦@o (?:medicaments donnes|journal medicaments)
morehealth¦l¦sub:log¦Ver mais¦(?:@o (?:mais|outros) registos saude|@o (?:mais|outros) registros saude)¦@o (?:more|older) health entries¦@o mas registros salud¦@o plus entrees sante
stoolcard¦l¦¦Cores das fezes: o que é normal¦@o? (?:(?:tabela |cores )(?:coco|fezes|cocos)|cores coco normais|tabela cores coco)¦@o? (?:poo|stool|poop) (?:colou?rs|chart|colou?r chart)¦@o? (?:colores|tabla) (?:caca|heces|cacas)¦@o? (?:couleurs|tableau) (?:selles|caca)
urgent¦l¦¦Quando procurar ajuda urgente¦(?:@o? (?:sinais (?:alarme|alerta|perigo)|ajuda urgente|quando (?:procurar|devo procurar|pedir) ajuda(?: urgente)?|urgencias)|quando (?:e )?(?:vou|devo ir|ir) urgencias?|quando ligar medico)¦(?:@o? (?:warning signs|red flags|urgent help|danger signs)|when (?:should i|should|to|do i|do) (?:get|seek|call|go to|go)(?: urgent)? (?:help|doctor|hospital|er))¦(?:@o? (?:senales alarma|senales alerta|ayuda urgente)|cuando (?:debo )?(?:ir|pedir|buscar) (?:urgencias|ayuda(?: urgente)?))¦(?:@o? (?:signes (?:alerte|alarme)|aide urgente)|quand (?:aller|dois je aller|demander) (?:urgences|aide(?: urgente)?))
emcard¦l¦¦O que dizer ao telefone¦(?:@o? (?:ficha (?:112|emergencia)|cartao emergencia)|que(?: que)? (?:digo|dizer|devo dizer) (?:112|telefone|emergencia)(?: (?:numa )?emergencia)?)¦(?:@o? (?:emergency (?:card|sheet))|what (?:do i|to|should i) (?:say|tell)(?: (?:on )?(?:phone|112|911|999|emergency))?)¦(?:@o? (?:ficha emergencia|tarjeta emergencia)|que (?:digo|decir) (?:telefono|112|emergencias))¦(?:@o? fiche (?:urgence|urgences)|que dire (?:telephone|112|urgences))
emloc¦d¦emcard¦Mostrar as minhas coordenadas¦(?:(?:@o? (?:minhas )?(?:coordenadas|localizacao|morada emergencia)|onde estou|diz onde estou(?: emergencia)?)|onde (?:eu )?estou(?: (?:e )?emergencia)?)¦(?:(?:@o? (?:coordinates|location)|where am i)|@o? (?:my )?(?:coordinates|location)(?: emergency)?)¦(?:(?:@o? (?:coordenadas|ubicacion)|donde estoy)|@o? (?:coordenadas|ubicacion)(?: emergencia)?)¦(?:(?:@o? (?:coordonnees|position)|ou suis je)|@o? (?:coordonnees|position)(?: urgence)?)
msub:family¦l¦¦Família e partilha¦@o? (?:familia|opcoes familia|familia partilha|pagina familia|sincronizacao)¦@o? (?:family|family settings|sharing|family sharing)¦@o? (?:familia|opciones familia|sincronizacion)¦@o? (?:famille|options famille|partage famille|synchronisation)
msub:baby¦l¦¦Perfil do bebé¦(?:@o|@s)? (?:perfil(?: bebe)?|dados bebe|ficha bebe)¦(?:@o|@s)? (?:(?:baby )?profile|baby s profile|baby details|baby data)¦(?:@o|@s)? (?:perfil(?: bebe)?|datos bebe)¦(?:@o|@s)? (?:profil(?: bebe)?|donnees bebe|fiche bebe)
msub:phone¦l¦¦Este telemóvel¦@o? (?:opcoes telemovel|definicoes telemovel|telemovel|opcoes deste (?:telemovel|celular)|opcoes celular|deste (?:telemovel|celular)|celular|aspeto)¦@o? (?:phone|this phone|phone settings|phone options)¦@o? (?:movil|telefono|opciones movil|ajustes movil)¦@o? (?:telephone|options telephone|reglages telephone)
msub:remind¦l¦¦Lembretes e medicação¦@o? (?:lembretes|lembretes medicacao|lembretes limites|alarmes)¦@o? (?:reminders|reminders medicines)¦@o? (?:recordatorios|recordatorios medicacion)¦@o? (?:rappels|rappels medicaments)
msub:lang¦l¦¦Língua, país e unidades¦(?:@o|@s)? (?:lingua|idioma|linguagem|unidades|pais|lingua(?: e)? (?:unidades|pais)|lingua app)¦(?:@o|@s)? (?:language|units|country|language units)¦(?:@o|@s)? (?:idioma|lengua|unidades|pais|idioma unidades)¦(?:@o|@s)? (?:langue|unites|pays|langue unites)
msub:mods¦l¦¦Módulos¦(?:@o? modulos|(?:escolhe|escolher) (?:que )?(?:aparece|aparecer|partes)(?: app)?)¦(?:@o? modules|choose what (?:shows|appears))¦(?:@o? modulos|elegir que aparece)¦(?:@o? modules|choisir qui apparait)
msub:data¦l¦¦Dados e privacidade¦@o? (?:dados|dados privacidade|dados copias|privacidade|dados app)¦@o? (?:data|data privacy|privacy)¦@o? (?:datos|datos privacidad|privacidad)¦@o? (?:donnees|donnees confidentialite|confidentialite)
msub:help¦l¦¦Ajuda¦(?:@o? (?:ajuda|pagina ajuda)|(?:preciso )?ajuda com|ajuda)¦(?:@o? help|help me(?: with)?)¦@o? ayuda¦@o? aide
msub¦l¦¦Mais e definições¦(?:@o (?:todas definicoes|tras definicoes)|(?:@o (?:todas )?(?:definicoes|configuracoes|ajustes) todas|@o todas (?:as )?(?:definicoes|configuracoes)))¦(?:@o back settings|@o all settings)¦(?:@o atras ajustes|@o todos ajustes)¦(?:@o retour reglages|@o tous reglages)
about¦l¦¦O que esta app faz¦(?:(?:(?:o )?que(?: e)?(?: que)? faz(?:er)?|(?:para )?(?:que )?serve(?: isto| isso)?|(?:o )?que(?: e)?(?: que)? (?:consegues|sabes|podes) fazer)|@o? sobre)¦(?:what (?:does|do|can) (?:you |it )?(?:do|does)(?: do)?|what do|what does do|@o? about|what is it)¦(?:(?:que|para que) (?:hace|haces|sirve|hacer|puedes hacer)|@o? acerca)¦(?:(?:que|a quoi|quoi|qu est) (?:ca )?(?:fait|fais|sert|faire|peux faire)(?: elle)?|@o? a propos)
news¦l¦¦Novidades¦(?:(?:@o? novidades|(?:o )?que ha (?:de )?novo|que mudou|quais sao novidades)|@o novidades (?:desta )?versao)¦(?:(?:@o? (?:news|what s new|whats new|what is new))|@o what s new(?: version)?)¦(?:(?:@o? novedades|que hay nuevo)|@o novedades version)¦(?:(?:@o? nouveautes|quoi neuf|quoi nouveau)|@o nouveautes version)
demo¦C¦¦Ver demonstração¦(?:@o|@k)? (?:demonstracao|demo|modo demonstracao)¦(?:@o|@k)? (?:demo|demonstration|demo mode)¦(?:@o|@k)? (?:demostracion|demo)¦(?:@o|@k)? (?:demonstration|demo)
demoshare¦d¦msub¦Partilhar demonstração¦@p (?:ligacao |link )?(?:demonstracao|demo)¦@p (?:link )?(?:demo|demonstration)(?: link)?¦@p (?:enlace )?(?:demostracion|demo)¦@p (?:lien )?(?:demonstration|demo)
demoexit¦l¦¦Sair da demonstração¦(?:(?:@f|termina|acaba) (?:demonstracao|demo)|(?:fecha|fechar) (?:demonstracao|demo))¦(?:exit|leave|close|end|stop) (?:demo|demonstration)¦(?:sal|salir|cierra|termina) (?:demostracion|demo)¦(?:sors|sortir|quitte|quitter|ferme) (?:demonstration|demo)
dawn¦w¦¦Ecrã de madrugada¦(?:(?:@o|@n)? (?:ecra |modo |tela )?madrugada|(?:@f|fecha|fechar) (?:ecra |modo |tela )?madrugada)¦(?:(?:@o|@n)? (?:small hours|dawn)(?: screen| mode)?|@f (?:small hours|dawn)(?: screen| mode)?)¦(?:(?:@o|@n)? (?:pantalla |modo )?madrugada|@f (?:pantalla |modo )?madrugada)¦(?:(?:@o|@n)? (?:ecran |mode )?(?:nuit profonde|petit matin)|@f (?:ecran |mode )?(?:nuit profonde|petit matin))
cores¦l¦¦Cores da app¦(?:@o|@s)? (?:cores|temas|tema|cor)¦(?:@o|@s)? (?:colou?rs|themes?|colou?r)¦(?:@o|@s)? (?:colores|temas?|color)¦(?:@o|@s)? (?:couleurs?|themes?)
setcor:lavanda¦l¦¦Lavanda¦(?:@s|cor|tema)? (?:cor |tema |fica )?(?:lavanda|roxo|lilas|cor normal|cor original)¦(?:@s|theme|colou?r)? (?:theme |colou?r )?(?:lavender|purple|lilac)(?: (?:theme|colou?r))?¦@s? (?:tema |color )?(?:lavanda|morado|lila)¦@s? (?:theme |couleur )?(?:lavande|violet|lilas)
setcor:ceu¦l¦¦Céu¦(?:(?:@s? (?:cor|tema) (?:ceu|azul|azul claro)|@s (?:azul|azul claro))|@s tudo azul)¦(?:@s? (?:(?:theme|colou?r) (?:sky|blue|light blue)|(?:sky|blue|light blue)(?: theme)?)|@s everything blue)¦(?:(?:@s? (?:tema|color) (?:cielo|azul)|@s azul)|@s todo azul)¦(?:(?:@s? (?:theme|couleur) (?:ciel|bleu)|@s bleu)|@s tout bleu)
setcor:menta¦l¦¦Menta¦(?:@s? (?:cor |tema )?(?:menta|verde)|@s tudo verde)¦(?:@s? (?:theme |colou?r )?(?:mint|green)(?: theme)?|@s everything green)¦(?:@s? (?:tema |color )?(?:menta|verde)|@s todo verde)¦(?:@s? (?:theme |couleur )?(?:menthe|vert)|@s tout vert)
setcor:pessego¦l¦¦Pêssego¦@s? (?:cor |tema )?(?:pessego|laranja)¦@s? (?:theme |colou?r )?(?:peach|orange)(?: theme)?¦@s? (?:tema |color )?(?:melocoton|naranja|durazno)¦@s? (?:theme |couleur )?(?:peche|orange)
setcor:rosa¦l¦¦Rosa¦(?:@s? (?:cor |tema )?(?:rosa|cor rosa)|@s tudo (?:rosa|cor rosa))¦(?:@s? (?:theme |colou?r )?pink(?: theme)?|@s everything pink)¦(?:@s? (?:tema |color )?(?:rosa|rosado)|@s todo rosa)¦(?:@s? (?:theme |couleur )?rose|@s tout rose)
setcor:baunilha¦l¦¦Baunilha¦@s? (?:cor |tema )?(?:baunilha|amarelo)¦@s? (?:theme |colou?r )?(?:vanilla|yellow)(?: theme)?¦@s? (?:tema |color )?(?:vainilla|amarillo)¦@s? (?:theme |couleur )?(?:vanille|jaune)
setcor:estrelado¦l¦¦Céu estrelado¦@s? (?:cor |tema )?(?:ceu )?(?:estrelado|estrelas)¦@s? (?:theme |colou?r )?starry(?: sky| night)?(?: theme)?¦@s? (?:tema |color )?(?:cielo )?(?:estrellado|estrellas)¦@s? (?:theme |couleur )?(?:ciel )?(?:etoile|etoiles)
settheme:night¦l¦¦De noite¦(?:(?:@n|@s)? (?:tema |ecra |modo |tela )?(?:noite|noturno|nocturno|escuro)(?: sempre)?|escurece(?: ecra)?)¦(?:@n|@s)? (?:always )?(?:night|dark)(?: mode| theme| screen)?¦(?:@n|@s)? (?:tema |modo |pantalla )?(?:noche|nocturno|oscuro)¦(?:@n|@s)? (?:theme |mode |ecran )?(?:nuit|sombre)
settheme:day¦l¦¦De dia¦(?:(?:@n|@s)? (?:tema |ecra |modo |tela )?(?:dia|claro|diurno)|@f (?:tema |ecra |modo |tela )?(?:noite|noturno|nocturno|escuro))¦(?:(?:@n|@s)? (?:day|light)(?: mode| theme| screen)|@f (?:night|dark)(?: mode| theme| screen)?)¦(?:(?:@n|@s)? (?:tema |modo |pantalla )(?:dia|claro|diurno)|@f (?:tema |modo |pantalla )?(?:noche|nocturno|oscuro))¦(?:(?:@n|@s)? (?:theme |mode |ecran )(?:jour|clair)|@f (?:theme |mode |ecran )?(?:nuit|sombre))
settheme:auto¦l¦¦Automático¦(?:@n|@s)? (?:(?:tema |modo |ecra )?(?:(?:noite|noturno|nocturno|escuro) )?automatic[oa]|automatic[oa] (?:noite|modo noturno)|noite sozinha)¦(?:@n|@s)? (?:(?:automatic|auto) (?:night|dark|theme)(?: mode| theme)?|(?:night|dark|theme)(?: mode)? (?:automatic|auto))¦(?:@n|@s)? (?:(?:tema|modo)(?: noche| nocturno)?|noche) automatic[oa]¦(?:@n|@s)? (?:(?:theme|mode)(?: nuit)?|nuit) automatique
campo:arco=1¦l¦msub:phone¦Mostrar o arco do dia¦(?:@o|@n) arco(?: (?:dia|sono|sonos))?¦(?:@o|@n) (?:day )?arc(?: day)?¦(?:@o|@n) arco(?: dia)?¦(?:@o|@n) arc(?: journee)?
campo:arco=0¦l¦msub:phone¦Mostrar o arco do dia¦@f arco(?: (?:dia|sono|sonos))?¦@f (?:day )?arc(?: day)?¦@f arco(?: dia)?¦@f arc(?: journee)?
campo:deep=1¦l¦msub:phone¦Ainda mais escuro de madrugada¦(?:@n )?(?:(?:ainda )?mais escuro(?: madrugada)?)¦(?:@n )?(?:(?:even )?darker(?: small hours| at night| night)?)¦(?:@n )?(?:aun )?mas oscuro(?: madrugada)?¦(?:@n )?(?:encore )?plus sombre(?: nuit)?
campo:deep=0¦l¦msub:phone¦Ainda mais escuro de madrugada¦@f (?:(?:tao|ainda mais|mais) escuro(?: madrugada)?)¦(?:@f (?:(?:even )?darker(?: small hours| night)?)|@f (?:extra|even) dark(?:er)?(?: mode)?)¦(?:@f (?:aun )?mas oscuro(?: madrugada)?|@f modo (?:aun )?mas oscuro)¦(?:@f (?:encore )?plus sombre(?: nuit)?|@f mode (?:encore )?plus sombre)
setsize¦l¦¦Tamanho do texto¦(?:@n|@s|@o)? (?:letra|texto|tamanho|tamanho letra|tamanho texto) (?:normal|original|normal letra)¦(?:@n|@s)? (?:normal|default) (?:text|font|letters?)(?: size)?¦(?:@n|@s)? (?:letra|texto|tamano) normal(?: letra)?¦(?:@n|@s)? (?:texte|lettres?|taille|police) normale?(?: texte)?
setsize:l¦l¦¦Grande¦(?:(?:(?:aumenta|aumentar) (?:letra|texto|tamanho letra|letras)|(?:@n|@s)? (?:(?:letra|texto|letras)(?: mais)? (?:maior|grande|grandes)|tamanho letra grande))|@s letras maiores)¦(?:(?:(?:make|@s) )?(?:increase text(?: size)?|(?:text|font|letters)(?: size)? (?:bigger|larger|big|large)|(?:bigger|larger|big|large) (?:text|font|letters))|@s (?:bigger|larger) letters)¦(?:(?:(?:aumenta|agranda) (?:letra|texto)|(?:@n|@s)? (?:letra|texto)(?: mas)? grande)|@s letras mas grandes)¦(?:(?:(?:agrandis|agrandir|augmente) (?:texte|lettres|police)|(?:@n|@s)? (?:texte|lettres|police)(?: plus)? (?:grande?|grandes|gros))|@s lettres plus grandes)
setsize:xl¦l¦¦Muito grande¦(?:@n|@s)? (?:letra|texto|letras) (?:muito (?:grande|grandes|maior)|enorme|gigante|maior possivel)¦(?:(?:make|@s) )?(?:(?:text|font|letters)(?: size)? (?:very big|very large|huge|biggest)|(?:very big|very large|huge|biggest) (?:text|font|letters))¦(?:@n|@s)? (?:letra|texto) (?:muy grande|enorme|gigante)¦(?:@n|@s)? (?:texte|lettres|police) (?:tres (?:grande?|grandes|gros)|enorme)
setflag:1¦l¦¦Simples¦(?:(?:@n|@s)? (?:ecra|modo|tela) (?:inicial )?simples|simplifica(?: ecra)?)¦(?:@n|@s)? simple (?:screen|mode|home)¦(?:@n|@s)? (?:pantalla|modo) (?:simple|sencill[oa])¦(?:@n|@s)? (?:ecran|mode|accueil) simple
setflag:0¦l¦¦Completo¦(?:(?:@n|@s|@o)? (?:ecra|modo|tela) (?:inicial )?complet[oa]|@f (?:ecra|modo|tela) simples)¦(?:(?:@n|@s)? (?:full|complete) (?:screen|mode|home)|@f simple (?:screen|mode|home))¦(?:(?:@n|@s)? (?:pantalla|modo) complet[oa]|@f (?:pantalla|modo) (?:simple|sencill[oa]))¦(?:(?:@n|@s)? (?:ecran|mode|accueil) complet|@f (?:ecran|mode|accueil) simple)
setsex:f¦l¦¦Rapariga¦(?:bebe )?(?:e |@s )?(?:menina|rapariga)¦(?:it s |she s |baby is )?girl¦(?:es |bebe es )?nina¦(?:c est |bebe est )?fille
setsex:m¦l¦¦Rapaz¦(?:bebe )?(?:e |@s )?(?:menino|rapaz)¦(?:it s |he s |baby is )?boy¦(?:es |bebe es )?nino¦(?:c est |bebe est )?garcon
setdob¦l¦¦Definir a data de nascimento¦(?:@o|@s) (?:data|dia) nascimento(?: bebe)?¦(?:@o|@s) (?:birth date|date birth|birthday|date of birth|birth)¦(?:@o|@s) fecha nacimiento¦(?:@o|@s) (?:date naissance)
turno¦l¦¦Passar o turno¦(?:(?:vamos )?(?:passa|passar|passo|entrega|entregar) turno(?: noite)?|(?:@o )?passagem turno)¦(?:(?:hand over|hand off)(?: shift)?|(?:hand|pass) shift(?: over)?)¦(?:pasa|pasar|paso|entrega|entregar) turno(?: noche)?¦(?:passe|passer|passons) (?:tour|garde|relais)(?: nuit)?
turno:{w}¦l¦¦Passar o turno¦(?:vamos )?(?:passa|passar|passo|passe|entrega|entregar|entrego|da|dar) turno(?: noite)? {w}¦(?:(?:hand over|hand off|hand|pass|give) shift(?: over)? {w}|hand over {w})¦(?:pasa|pasar|pasale|paso|entrega|entregar|entregale|dale) turno(?: noche)? {w}¦(?:passe|passer|passons|donne|donner) (?:tour|garde|relais)(?: nuit)? {w}
tutext¦c¦turno¦Partilhar como texto¦(?:@p (?:passagem|resumo) turno|(?:@m|@o) texto (?:com )?passagem turno|passagem turno (?:como |por )?texto)¦@p (?:shift )?handover(?: as)?(?: text)?¦@p (?:cambio|paso|resumen) turno¦@p (?:passage|resume) (?:relais|garde)
tucopy¦d¦turno>tutext¦Copiar¦@c (?:passagem|resumo) turno¦@c (?:shift )?handover¦@c (?:cambio|paso|resumen) turno¦@c (?:passage|resume) (?:relais|garde)
tuhor¦l¦msub:remind¦Horário do turno¦(?:(?:@o|@s) )?(?:horarios?|horas) turnos?¦(?:(?:@o|@s) )?shift (?:schedule|hours|times)¦(?:(?:@o|@s) )?(?:horarios?|horas) turnos?¦(?:(?:@o|@s) )?(?:horaires?|heures) (?:gardes?|relais|tours?)
tuhoff¦C¦msub:remind>tuhor¦Desligar o horário¦@f (?:horarios?|horas) turnos?¦(?:@f shift (?:schedule|hours|times)|(?:turn|switch) shift (?:schedule|hours|times) off)¦@f (?:horarios?|horas) turnos?¦@f (?:horaires?|heures) (?:gardes?|relais|tours?)
tuhdel¦C¦¦Tirar¦@d (?:(?:NTHpt) (?:turno|mudanca)|mudanca)(?: (?:horario )?turno| horario)?¦@d (?:(?:NTHen) (?:shift|change)|change)(?: (?:shift )?schedule)?¦@d (?:(?:NTHes) (?:turno|cambio)|cambio)(?: (?:horario )?turno| horario)?¦@d (?:(?:NTHfr) (?:tour|garde|relais|changement)|changement)(?: horaire)?
calmo:1¦l¦¦Modo calmo¦(?:(?:@n|@s|entra|entrar) )?modo (?:calmo|tranquilo)¦(?:(?:@n|@s) )?(?:it )?(?:on )?calm mode(?: on)?¦(?:(?:@n|@s) )?modo (?:tranquilo|calma|calmado)¦(?:(?:@n|@s) )?mode calme
calmo:0¦l¦¦Desligar o modo calmo¦@f modo (?:calmo|tranquilo)¦(?:(?:@f|leave|exit) calm mode|(?:turn|switch) calm mode off)¦(?:@f|sal|salir) modo (?:tranquilo|calma|calmado)¦(?:@f|sors|quitte|quitter) mode calme
acomp¦l¦msub:phone¦O que quero acompanhar¦(?:(?:(?:@o|@s) )?que (?:acompanhar|seguir)|@s que aparece(?: ecra)?(?: hoje| inicio)?|@s cartoes(?: hoje)?)¦(?:(?:(?:@o|@s) )?what (?:follow|track)|@s what shows?(?: on)?(?: today| home)?|@s cards(?: today)?)¦(?:(?:(?:@o|@s) )?que (?:seguir|acompanar)|@s que (?:aparece|sale)(?: hoy| inicio)?|@s tarjetas(?: hoy)?)¦(?:(?:(?:@o|@s) )?que suivre|@s qu(?:e|i) (?:s )?affiche(?: aujourd hui)?|@s cartes(?: aujourd hui)?)
foedit¦l¦folha¦Escrever a folha¦(?:@e|escreve|escrever|preenche|preencher|completa|completar) folha(?: (?:CARpt))?¦(?:@e|write|fill|fill out|complete) (?:(?:CARen)(?: s)? )?sheet(?: (?:CARen))?¦(?:@e|escribe|escribir|rellena|rellenar|completa|completar) (?:hoja|ficha)(?: (?:CARes))?¦(?:@e|ecris|ecrire|remplis|remplir|complete|completer) (?:fiche|feuille)(?: (?:CARfr))?
foshare¦c¦folha¦Partilhar ou imprimir¦(?:(?:@p|imprime|imprimir) folha(?: (?:com )?(?:CARpt))?(?: pdf)?|(?:@m|guarda|guardar) (?:folha(?: (?:CARpt))? pdf|pdf folha(?: (?:CARpt))?))¦(?:(?:@p|print|print out) (?:(?:CARen)(?: s)? )?sheet(?: (?:CARen))?(?: (?:as )?pdf)?|(?:@m|save) (?:(?:CARen)(?: s)? )?sheet(?: (?:CARen))? (?:as )?pdf)¦(?:(?:@p|imprime|imprimir) (?:hoja|ficha)(?: (?:CARes))?(?: pdf)?|(?:@m|guarda|guardar) (?:hoja|ficha)(?: (?:CARes))? pdf)¦(?:(?:@p|imprime|imprimer) (?:fiche|feuille)(?: (?:CARfr))?(?: pdf)?|(?:@m|enregistre|enregistrer) (?:fiche|feuille)(?: (?:CARfr))? pdf)
folha¦l¦¦Folha para quem fica com o bebé¦(?:que(?: que)? (?:CARpt) (?:precisa|precisam|tem|deve|devem)(?: que)? saber|que(?: que)? (?:precisa|tem|deve)(?: que)? saber (?:CARpt)|@o folha(?: (?:CARpt|bebe))?|folha (?:CARpt))¦(?:what (?:(?:does|do|should|must) )?(?:CARen) (?:needs? |has |have )?know|@o (?:(?:CARen)(?: s)? )?sheet(?: (?:CARen))?|(?:CARen)(?: s)? sheet|sheet (?:CARen))¦(?:que (?:necesita|necesitan|tiene|tienen|debe|deben)(?: que)? saber (?:CARes)|que (?:CARes) (?:necesita|tiene|debe)(?: que)? saber|@o (?:hoja|ficha)(?: (?:CARes))?|(?:hoja|ficha) (?:CARes))¦(?:(?:qu )?que (?:CARfr) doi(?:t|vent) savoir|que doi(?:t|vent) savoir (?:CARfr)|@o (?:fiche|feuille)(?: (?:CARfr))?|(?:fiche|feuille) (?:CARfr))
syend¦w¦¦Já passou¦(?:(?:SYpt) (?:passou|passaram|acabou|acabaram|sarou|sararam|desapareceu|desapareceram|foi embora)|(?:passou|passaram|acabou|acabaram|sarou) (?:SYpt)|nao (?:(?:tem|ha|esta) )?(?:mais )?(?:com )?(?:febre (?:nem )?)?(?:SYpt)(?: (?:nem )?(?:com )?(?:SYpt|febre))*(?: mais)?|deixou (?:de )?ter (?:SYpt))¦(?:(?:(?:his|her) )?(?:SYen) (?:(?:is|has|s) )?(?:gone(?: away)?|over|stopped|cleared up)|(?:(?:he|she|baby) )?(?:doesn t have|does not have|no longer has|has no more|no more|stopped) (?:fever (?:or )?)?(?:SYen)(?: (?:or )?(?:SYen|fever))*(?: any more| anymore)?|(?:he|she|baby) (?:has )?(?:stopped|s stopped) (?:SYen))¦(?:(?:paso|pasaron|acabo|acabaron) (?:SYes)|(?:SYes) (?:ha pasado|han pasado|paso|pasaron|acabo|desaparecio)|no (?:tiene )?(?:mas )?(?:fiebre (?:ni )?)?(?:SYes)(?: (?:ni )?(?:SYes|fiebre))*(?: mas)?)¦(?:(?:SYfr) (?:(?:est|sont) )?(?:passee?s?|finie?s?|partie?s?|disparue?s?)|(?:(?:il|elle|bebe) )?(?:n )?plus (?:fievre (?:ni )?)?(?:SYfr)(?: (?:ni )?(?:SYfr|fievre))*)
foods¦l¦¦Alimentos experimentados¦(?:que (?:que )?(?:alimentos )?(?:que )?(?:(?:ele|ela|bebe) )?(?:provou|experimentou)|@o alimentos (?:que )?(?:(?:ele|ela|bebe) )?(?:provou|experimentou)|(?:@o )?(?:lista )?alimentos (?:provados|experimentados))¦(?:(?:which|what) foods? (?:has|have) (?:he|she|baby|we) tried|@o foods (?:already )?tried|foods (?:already )?tried)¦(?:que (?:alimentos |comidas )?(?:ha|hemos) probado|(?:@o )?(?:lista )?alimentos (?:probados|(?:que )?ha probado))¦(?:(?:quels|que) aliments? (?:t )?(?:il |elle |bebe )?(?:deja )?(?:goutes?|essayes?)|(?:@o )?(?:liste )?aliments (?:deja )?(?:goutes?|essayes?))
sgopen¦w¦msub:baby¦Alergias e doenças crónicas¦(?:@a (?:que tem )?(?:alergia|intolerancia)(?: nova)?(?:{x})?|@a (?:doenca cronica|doenca|alergia ou doenca)|(?:@o )?alergias)¦(?:@a (?:(?:ANY) )?(?:allergy|intolerance)(?:{x})?|@a (?:chronic )?(?:condition|illness)|(?:@o )?allergies)¦(?:@a (?:alergia|intolerancia)(?: nueva)?(?:{x})?|@a enfermedad(?: cronica)?|(?:@o )?alergias)¦(?:@a (?:allergie|intolerance)(?:{x})?|@a maladie(?: chronique)?|(?:@o )?allergies)
sgdel¦c¦msub:baby¦Apagar da lista?¦@d (?:alergia|intolerancia|doenca(?: cronica)?)(?:{x})?¦@d (?:(?:ANY) )?(?:allergy|intolerance|(?:chronic )?condition)(?:{x})?¦@d (?:alergia|intolerancia|enfermedad(?: cronica)?)(?:{x})?¦@d (?:allergie|intolerance|maladie(?: chronique)?)(?:{x})?
paconv¦l¦¦Tenho um convite¦(?:tenho|recebi|deram|mandaram) convite(?: (?:familia|mae|pai))?¦(?:i )?(?:have|got|received|ve got) invite(?: family)?¦(?:tengo|recibi) invitacion(?: familia)?¦(?:recu )?invitation(?: famille)?
pahide¦w¦msub:family¦Já não se usa¦(?:telemovel|telefone|celular) nao se (?:usa|utiliza)(?: mais)?¦(?:that )?phone (?:isn t|is not|is no longer|no longer) used(?: any ?more| anymore)?¦(?:movil|telefono) no usa(?: mas)?¦telephone (?:n )?(?:est )?plus utilise
setshift¦l¦msub:remind¦Todos¦(?:(?:@f turno(?: noite)?|(?:lembretes|turno) (?:tocam )?(?:todos|toda gente)|ninguem turno|nao ha turno)|(?:acaba|termina|acabou) turno(?: noite)?)¦(?:(?:@f (?:night )?shift|no shift|reminders everyone|everyone s shift)|(?:@d|end) (?:night )?shift)¦(?:@f turno(?: noche)?|turno todos|recordatorios todos)¦(?:@f (?:tour|garde)(?: nuit)?|rappels tout monde)
setshift:{w}¦l¦msub:remind¦Quem está de turno recebe os lembretes¦(?:(?:turno(?: noite)?(?: hoje)?(?: e)? {w}|{w} (?:(?:fica|esta|faz)(?: de)? )?turno(?: noite)?|@s turno(?: noite)? {w})|(?:hoje |noite )?fica {w} turno(?: noite)?)¦(?:(?:{w} s (?:night )?shift|{w} is on shift|(?:night )?shift {w}|{w} on shift)|{w} (?:has|does|takes) (?:night )?shift)¦(?:(?:turno(?: noche)? (?:es )?{w}|{w} (?:esta|hace) turno(?: noche)?)|{w} tiene turno(?: noche)?)¦(?:(?:tour(?: nuit)? {w}|garde(?: nuit)? {w}|{w} est garde(?: nuit)?)|{w} (?:a|fait) garde(?: nuit)?)
notif¦d¦msub:phone¦Ativar notificações de lembrete¦(?:@n )?(?:notificacoes|lembretes telemovel|notificacoes lembrete)¦(?:@n )?notifications¦(?:@n )?notificaciones¦(?:@n )?notifications
remnew¦w¦¦Novo lembrete¦(?:@o|@a|quero|cria|criar|poe|marca|faz)? ?(?:novo lembrete|lembrete novo|lembrete)¦(?:@o|@a|set|create|make)? ?(?:new )?reminder¦(?:@o|@a|crea|pon|quiero)? ?(?:nuevo recordatorio|recordatorio nuevo|recordatorio)¦(?:@o|@a|cree|mets)? ?(?:nouveau rappel|rappel)
addmed¦C¦msub:remind¦Adicionar medicação¦(?:@a (?:medicamento|remedio|vitamina|medicacao|lembrete)s?(?: novo)? (?:lembretes?|medicacao|medicamento|remedio)(?: novo)?|lembrete medicacao novo|novo lembrete (?:medicacao|medicamento)|lembrete novo (?:medicacao|medicamento))¦(?:@a (?:medicine|medication|vitamin|new medicine) reminders?|@a reminder (?:medicine|medication)|@a medicine reminders)¦(?:@a (?:(?:recordatorio )(?:medicamento|medicacion)|medicamento recordatorios))¦(?:@a (?:rappel (?:medicament|medicaments)|medicament rappels))
campo:med.on=0¦c¦msub:remind¦Medicação e vitaminas¦(?:@f lembrete(?: medicamento| medicacao)? {m}|nao lembres {m})¦(?:@f (?:{m} reminder|reminder {m})|don t remind {m})¦(?:@f recordatorio {m}|no recuerdes {m})¦(?:@f rappel {m}|ne rappelle plus {m})
campo:med.on=1¦c¦msub:remind¦Medicação e vitaminas¦@n lembrete(?: medicamento| medicacao)? {m}¦@n (?:{m} reminder|reminder {m})¦@n recordatorio {m}¦@n rappel {m}
campo:med.at={t}¦c¦msub:remind¦Medicação e vitaminas¦(?:@s hora(?: lembrete)? {m} {t}|(?:@s (?:horario |hora )?{m} {t}|{m} passa(?: a ser)? {t}))¦@s (?:{m} time|time {m}|{m} reminder)(?: to)? {t}¦@s hora {m} {t}¦(?:(?:@s heure {m} {t}|(?:@s|change) heure {m} {t})|change heure {m} (?:a )?{t})
campo:med.name¦c¦msub:remind¦Medicação e vitaminas¦@s nome (?:medicamento|remedio|vitamina|medicacao)¦@s (?:medicine|medication) name¦@s nombre medicamento¦@s nom medicament
campo:askAlerts=1¦l¦msub:phone¦Avisos do assistente no ecrã Hoje¦@n avisos(?: assistente)?¦@n assistant (?:alerts|warnings)¦@n avisos asistente¦@n alertes assistant
campo:askAlerts=0¦l¦msub:phone¦Avisos do assistente no ecrã Hoje¦@f avisos(?: assistente)?¦@f assistant (?:alerts|warnings)¦@f avisos asistente¦@f alertes assistant
campo:askNew=1¦l¦msub:phone¦Assistente novo (experimental)¦@n assistente novo¦@n new assistant¦@n asistente nuevo¦@n (?:nouvel assistant|nouveau assistant)
campo:askNew=0¦l¦msub:phone¦Assistente novo (experimental)¦@f assistente(?: novo)?¦@f (?:new )?assistant¦@f asistente(?: nuevo)?¦@f (?:nouvel )?assistant
campo:awake=1¦l¦msub:phone¦Manter a luz do telemóvel acesa enquanto um cronómetro conta¦(?:(?:(?:mantem|manter|deixa|@n) (?:ecra|luz|tela|luz telemovel)(?: sempre)? (?:aces[oa]|ligad[oa])|nao (?:deixes |deixa |deixar |apagues |apaga |apagar )(?:ecra|luz|tela)(?: (?:apagar|desligar))?)|nao deixes (?:apagar ecra|ecra apagar)|(?:mantem|deixa) ecra (?:ligado|aceso))¦(?:(?:keep (?:screen|phone)(?: always)? (?:on|awake)|don t (?:let |turn )?screen off|don t turn off screen)|keep screen (?:on|awake))¦(?:(?:(?:manten|deja) pantalla (?:encendida|activa)|no apagues pantalla)|(?:manten|deja) pantalla encendida)¦(?:(?:garde(?:r)? ecran allume|ne eteins pas ecran|n eteins pas ecran)|(?:garde|laisse) ecran allume)
campo:awake=0¦l¦msub:phone¦Manter a luz do telemóvel acesa enquanto um cronómetro conta¦(?:(?:deixa) (?:ecra|luz|tela) apagar|@f (?:ecra|luz|tela) (?:aces[oa]|ligad[oa]))¦(?:(?:let )?screen (?:turn )?off|@f keep screen on)¦(?:deja apagar pantalla|@f pantalla encendida)¦(?:laisse ecran (?:s )?eteindre|@f ecran allume)
campo:handsFree=1¦l¦msub:phone¦Mãos livres ao registar a falar¦(?:@n )?(?:modo )?maos livres¦(?:@n )?hands free(?: mode)?¦(?:@n )?(?:modo )?manos libres¦(?:@n )?(?:mode )?mains libres
campo:handsFree=0¦l¦msub:phone¦Mãos livres ao registar a falar¦@f (?:modo )?maos livres¦@f hands free(?: mode)?¦@f (?:modo )?manos libres¦@f (?:mode )?mains libres
campo:lockCard=1¦d¦msub:phone¦Ecrã bloqueado¦@n (?:cartao )?ecra bloqueado¦@n lock screen(?: card)?¦@n pantalla bloqueo¦@n ecran verrouille
campo:timerNotif=1¦d¦msub:phone¦Notificação do cronómetro¦@n notificacao cronometro¦@n timer notification¦@n notificacion cronometro¦@n notification chronometre
campo:carers¦c¦msub:phone¦Outras pessoas que registam¦@a (?:pessoa(?: que regista)?|quem cuida|quem cuida(?:{x})?|avo quem cuida|alguem quem cuida|cuidador)¦@a (?:carer|person who logs|caregiver)¦@a (?:cuidador|persona que registra)¦@a (?:personne qui note|aidant)
campo:gapH={n}¦l¦msub:remind¦Lembrete de refeição (horas)¦(?:(?:avisa|lembra|@s|avisar|lembrar)(?: (?:se|quando))?(?: (?:ele|ela|bebe))? (?:estiver|passarem|passar|ficar) {n} horas?(?: sem (?:comer|mamar))?|(?:@s )?lembrete (?:refeicao|refeicoes|mamada|comer)(?: cada)? {n} horas?)¦(?:(?:@s )?(?:feeding|feed|meal) reminder(?: every)? {n} hours?|remind(?: me)?(?: (?:if|when|after))?(?: (?:he|she|baby))?(?: goes)? {n} hours?(?: without (?:eating|feeding|feed|food))?)¦(?:(?:@s )?recordatorio (?:toma|tomas|comida)(?: cada)? {n} horas?|avisa(?:me)?(?: (?:si|cuando))? (?:pasan|pasen|lleva) {n} horas? sin comer)¦(?:(?:@s )?rappel repas(?: toutes)? {n} heures?|previens(?: moi)?(?: si)? {n} heures? sans manger)
campo:gapWeeks={n}¦l¦msub:remind¦…até à idade (semanas)¦(?:@s )?(?:lembrete|aviso)(?: refeicao)?(?: so)? ate(?: idade)? {n} semanas¦(?:(?:@s )?(?:feeding )?reminder until {n} weeks|(?:use )?(?:that )?reminder until {n} weeks)¦(?:(?:@s )?recordatorio(?: toma)? hasta {n} semanas|(?:usa )?aviso hasta {n} semanas)¦(?:(?:@s )?rappel(?: repas)? jusqu {n} semaines|(?:utilise )?rappel (?:repas )?jusqu a? ?{n} semaines)
campo:wetMin={n}¦l¦msub:remind¦Mínimo de fraldas com xixi em 24h¦(?:(?:@s )?minimo(?: fraldas)? {n}(?: fraldas?)?(?: (?:xixi|molhadas))?|avisa(?: se)?(?: (?:houver|fizer|tiver))?(?: com)? menos {n} fraldas(?: (?:xixi|molhadas))?)¦(?:(?:@s )?minimum(?: (?:number )?(?:nappies|diapers|wet nappies|wet diapers))? {n}(?: (?:wet )?(?:nappies|diapers))?|warn(?: me)?(?: if)?(?: with)? fewer than {n} (?:wet )?(?:nappies|diapers))¦(?:(?:@s )?minimo(?: panales)? {n}(?: panales?)?(?: mojados)?|avisa(?:me)?(?: con)? menos {n} panales)¦(?:(?:@s )?minimum(?: couches)? {n}(?: couches?)?(?: mouillees)?)
campo:mod.appts=1¦l¦msub:mods¦Consultas e vacinas¦(?:liga|ativa|ativar|ligar) consultas¦(?:turn on|enable) appointments¦(?:activa|enciende) citas¦active(?:r)? rendez vous
campo:mod.appts=0¦l¦msub:mods¦Consultas e vacinas¦@f consultas(?: vacinas)?¦(?:@f appointments|@f appointments and vaccines)¦(?:@f citas|@f consultas)¦(?:@f rendez vous|@f consultations)
campo:mod.growth=1¦l¦msub:mods¦Crescimento¦(?:liga|ativa|ativar|ligar) crescimento¦(?:turn on|enable) growth¦(?:activa|enciende) crecimiento¦active(?:r)? croissance
campo:mod.growth=0¦l¦msub:mods¦Crescimento¦@f crescimento¦@f growth¦@f crecimiento¦@f croissance
campo:mod.miles=1¦l¦msub:mods¦Marcos¦(?:liga|ativa|ativar|ligar) (?:marcos|etapas)¦(?:turn on|enable) milestones¦(?:activa|enciende) hitos¦active(?:r)? etapes
campo:mod.miles=0¦l¦msub:mods¦Marcos¦@f (?:marcos|etapas)¦@f milestones¦@f hitos¦@f etapes
campo:mod.pump=1¦l¦msub:mods¦Extração de leite¦(?:liga|ativa|ativar|ligar) extracao(?: leite)?¦(?:turn on|enable) (?:pumping|pump)¦(?:activa|enciende) extraccion(?: leche)?¦active(?:r)? tire lait
campo:mod.pump=0¦l¦msub:mods¦Extração de leite¦@f extracao(?: leite)?¦@f (?:pumping|pump)¦@f extraccion(?: leche)?¦@f tire lait
campo:mod.stash=1¦l¦msub:mods¦Reserva de leite¦(?:liga|ativa|ativar|ligar) reserva(?: leite)?¦(?:turn on|enable) (?:milk )?stash¦(?:activa|enciende) reserva(?: leche)?¦active(?:r)? reserve(?: lait)?
campo:mod.stash=0¦l¦msub:mods¦Reserva de leite¦(?:@f reserva(?: leite)?|@f (?:estoque|banco)(?: leite)?)¦@f (?:milk )?stash¦@f reserva(?: leche)?¦@f reserve(?: lait)?
campo:mod.tummy=1¦l¦msub:mods¦Tempo de bruços¦(?:liga|ativa|ativar|ligar) (?:tempo )?brucos¦(?:turn on|enable) tummy time¦(?:activa|enciende) (?:tiempo )?boca abajo¦active(?:r)? (?:temps )?ventre
campo:mod.tummy=0¦l¦msub:mods¦Tempo de bruços¦@f (?:tempo )?brucos¦@f tummy time¦@f (?:tiempo )?boca abajo¦@f (?:temps )?ventre
campo:solids=1¦l¦msub:mods¦Sólidos¦@n (?:solidos|alimentacao solida|sopa)¦@n solids¦@n solidos¦@n solides
campo:solids=0¦l¦msub:mods¦Sólidos¦@f (?:solidos|alimentacao solida)¦@f solids¦@f solidos¦@f solides
campo:name¦c¦msub:baby¦Nome¦(?:@s nome bebe|bebe chama se)(?:{x})?¦@s (?:baby s name|baby name|name baby)(?:{x})?¦(?:@s nombre bebe|bebe llama)(?:{x})?¦@s (?:nom|prenom) bebe(?:{x})?
campo:dob¦c¦msub:baby¦Data de nascimento¦(?:bebe )?nasceu (?:dia )?{d}¦(?:baby )?(?:was )?born(?: on)? {d}¦(?:bebe )?nacio (?:dia )?{d}¦(?:(?:il|elle|bebe) )?(?:est )?nee? {d}
campo:bw={kg}¦c¦msub:baby¦Peso ao nascer (kg)¦(?:(?:nasceu (?:com|pesar) {kg}|(?:@s )?peso (?:nascer|nascimento|nascenca) {kg})|(?:pesava|pesou) {kg}(?: quando)? (?:nasceu|nascer|nascenca))¦(?:(?:(?:born weighing {kg}|(?:@s )?birth weight {kg}|weighed {kg} birth)|weighed {kg} (?:when )?born)|birth weight {kg})¦(?:(?:nacio pesando {kg}|(?:@s )?peso nacer {kg})|nacio {kg})¦(?:(?:(?:(?:@s )?poids naissance {kg})|(?:pesait|il pesait|elle pesait) {kg} naissance)|poids naissance {kg})
campo:bl={cm}¦c¦msub:baby¦Comprimento ao nascer (cm)¦(?:(?:nasceu (?:com|medir) {cm}|(?:@s )?(?:comprimento|altura) (?:nascer|nascimento|nascenca) {cm})|(?:media|mediu) {cm}(?: quando)? (?:nasceu|nascer|nascenca))¦(?:(?:(?:@s )?birth length {cm}|measured {cm} birth)|(?:was )?{cm} birth)¦(?:(?:nacio midiendo {cm}|(?:@s )?talla nacer {cm})|nacio {cm})¦(?:(?:(?:@s )?taille naissance {cm})|(?:mesurait|il mesurait|elle mesurait) {cm} naissance)
campo:mdone¦C¦sub:miles¦Marcos¦(?:@o )?(?:marca marco|marcar marco|(?:marca |marcar )?marco (?:como )?feito|ja (?:consegue|atingiu) marco)¦mark milestone(?: done)?¦marca hito¦(?:marque|cocher) etape
campo:done¦l¦sub:appts¦Consultas¦(?:marca |marcar )?consulta (?:ja )?(?:foi )?feita¦(?:mark )?appointment (?:is )?done¦(?:marca )?cita (?:ya )?hecha¦(?:marque )?rendez vous (?:est )?(?:fait|passe)
campo:select-one=pt¦l¦msub:lang¦Língua¦(?:(?:@s|fala) )?(?:lingua |idioma )?(?:portugues|portugues portugal)¦(?:(?:@s|speak) )?(?:language )?portuguese¦(?:(?:@s|habla) )?(?:idioma )?portugues¦(?:(?:@s|parle|@n) )?(?:langue )?portugais
campo:select-one=pt-BR¦l¦msub:lang¦Língua¦(?:(?:@s|fala) )?(?:lingua |idioma )?(?:portugues brasil|portugues brasileiro|brasileiro)¦(?:(?:@s|speak) )?(?:brazilian portuguese|portuguese brazil)¦(?:(?:@s|habla) )?portugues brasil¦(?:(?:@s|parle|@n) )?portugais bresil
campo:select-one=en¦l¦msub:lang¦Língua¦(?:(?:@s|fala) )?(?:lingua |idioma )?(?:inglesa )?ingles¦(?:(?:@s|speak) )?(?:language )?english¦(?:(?:@s|habla) )?(?:idioma )?ingles¦(?:(?:@s|parle|@n) )?(?:langue )?anglais
campo:select-one=es¦l¦msub:lang¦Língua¦(?:(?:@s|fala) )?(?:lingua |idioma )?(?:espanhol|castelhano)¦(?:(?:@s|speak) )?(?:language )?spanish¦(?:(?:@s|habla) )?(?:idioma )?(?:espanol|castellano)¦(?:(?:@s|parle|@n) )?(?:langue )?espagnol
campo:select-one=fr¦l¦msub:lang¦Língua¦(?:(?:@s|fala) )?(?:lingua |idioma )?frances¦(?:(?:@s|speak) )?(?:language )?french¦(?:(?:@s|habla) )?(?:idioma )?frances¦(?:(?:@s|parle|@n) )?(?:langue )?francais
campo:cal¦d¦sub:appts¦Consultas¦(?:(?:@a|@p|@s|exporta) consultas? calendario|(?:@a|@p|@s|exporta) consultas? calendario telemovel)¦(?:@a|export) appointments? calendar¦(?:@a|exporta) citas? calendario¦(?:(?:@a|exporte) rendez vous (?:calendrier|agenda)|(?:@a|exporte) (?:rendez vous|consultation) (?:calendrier|agenda))
campo:sy-code¦d¦msub:family¦Entrar na família¦(?:(?:escreve|escrever|mete|poe|introduz|colocar) codigo(?: convite| familia)?|(?:digita|digitar|escrever|escreve) codigo(?: (?:convite|familia))?)¦(?:type|enter|write) (?:invite |family |invitation )?code¦(?:escribir|escribe|poner|introducir) codigo(?: invitacion| familia)?¦(?:ecrire|saisir|entrer) code(?: invitation| famille)?
campo:import¦d¦msub:data¦Importar¦(?:importa|importar|abre) (?:um )?(?:dados|ficheiro|arquivo|ficheiro copia|registos)¦import (?:file|data|backup)¦(?:importa|importar) (?:archivo|datos|fichero)¦(?:importe|importer) (?:fichier|donnees)
summary:day¦l¦tab:hist¦Resumo para o médico¦(?:@o|@m)? resumo (?:dia|hoje|diario)¦(?:(?:@o|@m|give) )?(?:summary (?:day|today)|day(?: s)? summary|today summary|daily summary|today s summary)¦(?:(?:@o|@m) )?resumen (?:dia|hoy|diario)¦(?:(?:@o|@m) )?resume (?:jour|journee|aujourd hui)
summary:week¦l¦¦Resumo semanal¦(?:@o|@m)? resumo (?:semana|semanal|ultima semana)¦(?:(?:@o|@m|give) )?(?:summary week|week s summary|weekly summary|week summary)¦(?:(?:@o|@m) )?resumen (?:semana|semanal)¦(?:(?:@o|@m) )?resume (?:semaine|hebdomadaire)
summary:per¦l¦hsub:week¦Resumo em texto¦(?:@o|@m)? resumo (?:deste periodo|periodo|texto|em texto|medico|pediatra)¦(?:(?:@o|@m|give) )?(?:summary (?:period|doctor)|text summary|period summary)¦(?:(?:@o|@m) )?resumen (?:periodo|texto|medico|pediatra)¦(?:(?:@o|@m) )?resume (?:periode|texte|medecin|pediatre)
sumcopy¦d¦summary:day¦Copiar¦@c resumo¦@c summary¦@c resumen¦@c resume
sumdl¦C¦summary:day¦Transferir¦(?:(?:(?:@l|guarda|guardar) resumo|guarda(?:r)? resumo (?:ficheiro|arquivo))|guarda(?:r)? resumo (?:um )?ficheiro)¦(?:@l|save) summary¦(?:@l|guarda) resumen¦(?:@l|enregistre) resume
sumshare¦d¦summary:day¦Partilhar¦@p resumo(?: pediatra| medico)?¦@p summary(?: doctor)?¦@p resumen(?: pediatra)?¦@p resume(?: pediatre)?
repper:14¦l¦hsub:week¦14 dias¦(?:@m|@o)? relatorio (?:ultimos )?(?:14 dias|2 (?:ultimas )?semanas)¦(?:@m|@o)? report (?:last )?(?:14 days|2 weeks)¦(?:@m|@o)? informe (?:ultimos )?(?:14 dias|2 semanas)¦(?:@m|@o)? rapport (?:14 (?:derniers )?jours|2 (?:dernieres )?semaines)
repper:7¦l¦hsub:week¦7 dias¦(?:@m|@o)? relatorio (?:ultimos |ultima )?(?:7 dias|semana)¦(?:@m|@o)? report (?:last )?(?:7 days|week)¦(?:@m|@o)? informe (?:ultimos |ultima )?(?:7 dias|semana)¦(?:@m|@o)? rapport (?:7 (?:derniers )?jours|semaine)
repper:30¦l¦hsub:week¦30 dias¦(?:@m|@o)? relatorio (?:ultimos |ultimo )?(?:30 dias|mes)¦(?:@m|@o)? report (?:last )?(?:30 days|month)¦(?:@m|@o)? informe (?:ultimos |ultimo )?(?:30 dias|mes)¦(?:@m|@o)? rapport (?:30 (?:derniers )?jours|mois)
repper:c¦l¦hsub:week¦Desde a consulta¦(?:@m|@o)? relatorio desde (?:ultima )?consulta¦(?:@m|@o)? report since (?:last )?appointment¦(?:@m|@o)? informe desde (?:ultima )?(?:cita|consulta)¦(?:@m|@o)? rapport depuis (?:dernier |derniere )?(?:rendez vous|consultation)
repper:x¦l¦hsub:week¦Outras datas¦(?:@m|@o|@s)? (?:relatorio (?:outras )?datas|datas relatorio|outras datas)¦(?:choose|@s) (?:report dates|dates report)¦(?:elegir|elige|@s) fechas informe¦(?:choisir|@s) dates rapport
pdf¦d¦hsub:week¦PDF para o pediatra¦(?:@m|@o|@p|exporta)? pdf(?: (?:pediatra|medico|medica))?¦(?:@m|@o|@p|export)? pdf(?: (?:doctor|paediatrician|pediatrician))?¦(?:@m|@o|@p|exporta)? pdf(?: (?:pediatra|medico))?¦(?:@m|@o|@p|exporte)? pdf(?: (?:pediatre|medecin))?
pdf:day¦d¦summary:day¦PDF para o pediatra¦(?:@m|@o|@p)? pdf (?:dia|hoje)¦(?:@m|@o|@p)? (?:pdf (?:day|today)|day pdf)¦(?:@m|@o|@p)? pdf (?:dia|hoy)¦(?:@m|@o|@p)? pdf (?:jour|journee|aujourd hui)
pdf:week¦d¦summary:week¦PDF para o pediatra¦(?:(?:@m|@o|@p)? pdf (?:semana|semanal)|pdf (?:desta )?semana)¦(?:@m|@o|@p)? (?:pdf week|week pdf|weekly pdf)¦(?:@m|@o|@p)? pdf (?:semana|semanal)¦(?:@m|@o|@p)? pdf (?:semaine)
export:json¦C¦msub:data¦Exportar os dados¦(?:exporta|exportar) (?:(?:todos )?(?:dados|registos|registros)(?: todos)?|tudo|json)¦export (?:all )?(?:data|entries|everything|json)¦(?:exporta|exportar) (?:(?:todos )?(?:datos|registros)|todo|json)¦(?:exporte|exporter) (?:(?:toutes )?(?:donnees|entrees)|tout|json)
export:csv¦C¦msub:data¦Exportar CSV¦(?:(?:exporta|exportar) (?:(?:dados )?(?:folha calculo|excel|csv|planilha))|(?:folha calculo|excel|planilha)(?: com)? dados)¦export (?:data )?(?:spreadsheet|excel|csv)¦(?:exporta|exportar) (?:datos )?(?:hoja calculo|excel|csv)¦(?:exporte|exporter) (?:donnees )?(?:vers )?(?:tableur|excel|csv)
sharelink¦l¦¦Ligação para o pediatra¦(?:(?:@m|@o|@a)? (?:ligacao|link|ligacoes)(?: (?:mandar|enviar))? (?:pediatra|medico|medica)|@p (?:com )?(?:pediatra|medico|medica))¦(?:(?:@m|@o|@a)? link (?:doctor|paediatrician|pediatrician)|@p doctor)¦(?:(?:@m|@o|@a)? (?:enlace|link) (?:pediatra|medico)|@p pediatra)¦(?:(?:@m|@o|@a)? lien (?:pediatre|medecin)|@p pediatre)
sharemake¦C¦sharelink¦Criar ligação¦(?:(?:cria|criar|gera) (?:ja )?ligacao|(?:cria|criar|gera) link)¦(?:create|make) link¦(?:crea|crear) enlace¦(?:cree|creer) lien
sharecopy¦d¦sharelink¦Copiar ligação¦@c (?:ligacao|link)(?: (?:pediatra|medico))?¦@c link(?: doctor)?¦@c enlace(?: pediatra)?¦@c lien(?: pediatre)?
sharesend¦d¦sharelink¦Partilhar¦@p (?:ligacao|link)(?: (?:pediatra|medico))?¦@p link(?: doctor)?¦@p enlace(?: pediatra)?¦@p lien(?: pediatre)?
sharedel¦C¦sharelink¦Apagar¦(?:@d (?:ligacao|link)(?: (?:pediatra|medico))?|deixa partilhar (?:com )?(?:pediatra|medico))¦(?:@d link(?: doctor)?|(?:@d doctor s link|stop sharing (?:with )?doctor))¦(?:@d enlace(?: pediatra)?|deja compartir pediatra)¦(?:@d lien(?: pediatre)?|arrete partager pediatre)
copyinstall¦d¦msub:phone¦Copiar ligação para instalar noutro telemóvel¦(?:(?:@c (?:ligacao|link) instalar(?: outro telemovel)?|@c (?:endereco|link|ligacao)(?: (?:app|aplicativo)))|@c (?:endereco|link))¦@c (?:install link|link install)¦@c enlace instalar¦@c lien installation
syncnow¦l¦¦Sincronizar agora¦(?:(?:sincroniza|sincronizar|atualiza com)(?: (?:telemoveis|outro telemovel|tudo|dados|registos))?|(?:atualiza|atualizar) (?:dados|registos|registros) (?:familia|outro telemovel))¦(?:(?:sync|synchroni[sz]e)(?: (?:phones|everything|data))?|(?:update|refresh) family (?:data|entries))¦(?:sincroniza(?:r)?(?: (?:telefonos|moviles|todo))?|actualiza (?:datos|registros) familia)¦(?:(?:synchronise|synchroniser)(?: (?:telephones|tout))?|actualise donnees famille)
famask¦c¦msub:family¦Criar família¦@m familia(?: nova)?¦(?:create|make|start|new) (?:new )?family¦(?:crea|crear|haz) familia(?: nueva)?¦(?:cree|creer|fais) (?:nouvelle )?famille
faminvite:full¦l¦msub:family¦Convidar para registar¦(?:convida|convidar|convite)(?: (?:alguem|outra pessoa|pessoa|pai|mae|avo|familia))?(?: registar| registrar| familia)?¦(?:invite|invitation)(?: (?:someone|person|dad|mum|mom|grandma|family))?(?: (?:to )?log| family)?¦(?:invita|invitar|invitacion)(?: (?:alguien|otra persona|papa|mama|abuela))?(?: registrar)?¦(?:invite|inviter|invitation)(?: (?:quelqu(?: |un)?(?:un)?|personne|autre personne|papa|maman))?(?: noter)?
faminvite:view¦l¦msub:family¦Convidar só para ver¦(?:(?:convida|convidar|convite)(?: (?:alguem|outra pessoa|avo|avos))? so (?:ver|leitura))¦(?:(?:invite|invitation)(?: someone)? (?:view only|only view|read only|just view|just look|to view only))¦(?:(?:invita|invitar|invitacion)(?: alguien)? (?:solo|solamente) (?:ver|lectura))¦(?:(?:invite|inviter|invitation)(?: (?:quelqu(?: |un)?(?:un)?))? (?:lecture seule|(?:juste|seulement) (?:voir|regarder)))
famcopy¦d¦faminvite:full¦Copiar código¦(?:@c (?:codigo )?convite|@c convite familia)¦(?:@c (?:invite|invitation)(?: code)?|@c (?:family )?(?:invite|invitation))¦(?:@c (?:codigo )?invitacion|@c invitacion familia)¦(?:@c (?:code )?invitation|@c invitation famille)
famdelete¦c¦msub:family¦Apagar a família do servidor¦@d (?:familia|nossa familia)(?: servidor)?¦@d family(?: from)?(?: server)?¦@d familia(?: servidor)?¦@d famille(?: serveur)?
unsync¦C¦msub:family¦Desligar este telemóvel¦(?:(?:sai|sair|@f) (?:telemovel )?(?:familia|sincronizacao)|@f sincronizar|@d telemovel familia)¦(?:(?:leave|exit) family|@f sync(?:ing|hroni[sz]ation)?|disconnect phone)¦(?:(?:sal|salir) familia|@f sincronizacion|desconecta (?:telefono|movil))¦(?:(?:quitte|quitter|sors) famille|@f synchronisation|deconnecte telephone)
usecode¦d¦msub:family¦Entrar na família¦(?:(?:entra|entrar|usa|usar) (?:familia(?: com)?(?: codigo)?|(?:com )?codigo(?: convite)?)|tenho codigo(?: (?:convite|familia))?)¦(?:(?:join family|use (?:invite )?code|join with code)|(?:(?:join|enter) (?:with )?(?:invite )?code|i have (?:invite )?code))¦(?:(?:entra|entrar|usa|unirme) (?:familia|(?:con )?codigo(?: invitacion)?)|tengo codigo(?: invitacion)?)¦(?:(?:rejoins|rejoindre|utilise) (?:famille|code(?: invitation)?)|(?:(?:rejoins|rejoindre|utilise) (?:avec )?code(?: invitation)?|j ai code(?: invitation)?))
joinretry¦l¦¦Tentar outra vez¦(?:tenta(?:r)? entrar (?:outra vez|novamente|familia outra vez)|(?:tenta(?:r)? (?:outra vez|novo|novamente|de novo) entrar|tenta(?:r)? entrar (?:novo|de novo)))¦try join(?:ing)? again¦intenta entrar otra vez¦reessaie rejoindre
pjtry¦l¦¦Tentar outra vez¦tenta(?:r)? (?:outra vez|novamente)(?: entrar)? familia¦try family again¦intenta otra vez familia¦reessaie famille
qrread¦d¦msub:family¦Ler QR¦(?:le|ler|scaneia|digitaliza|abre|usa) (?:codigo )?qr(?: code)?¦(?:scan|read|open) qr(?: code)?¦(?:lee|leer|escanea) (?:codigo )?qr¦(?:lis|lire|scanne|scanner) (?:code )?qr(?: code)?
qrpaste¦d¦msub:family¦Colar o código¦(?:cola(?:r)? codigo(?: convite)?|deixa colar codigo)¦paste (?:invite )?code¦pega(?:r)? codigo(?: invitacion)?¦colle(?:r)? code(?: invitation)?
viewer¦l¦who¦Só ver (avós e familiares)¦(?:(?:(?:@n|@s|entrar) )?(?:modo )?so (?:ver|leitura)|(?:mete|poe) (?:telemovel |celular )?so (?:para )?ver)¦(?:(?:@n) )?(?:view only|read only|just view)(?: mode)?¦(?:(?:@n) )?(?:modo )?(?:solo ver|solo lectura)¦(?:(?:(?:@n) )?(?:mode )?(?:lecture seule|juste voir)|(?:seulement|juste) (?:regarder|voir))
viewjoin¦d¦viewer¦Entrar¦entra(?:r)? so ver(?: (?:com )?codigo)?¦join view only¦entra(?:r)? solo ver¦entrer lecture seule
viewleave¦c¦¦Sair e apagar os dados deste telemóvel¦(?:(?:sai|sair|@f) (?:modo )?so (?:ver|leitura)|deixa(?:r)? (?:de )?(?:estar )?so (?:para )?ver)¦(?:leave|exit|@f) (?:view only|read only)(?: mode)?¦(?:sal|salir|@f) (?:modo )?solo (?:ver|lectura)¦(?:sors|quitte|quitter|@f) (?:mode )?lecture seule
recget¦d¦msub:family¦Recuperar com nome e frase¦@r familia(?: (?:com )?nome(?: e)? frase)?¦@r family(?: (?:with )?name(?: and)? phrase)?¦@r familia(?: (?:con )?nombre(?: y)? frase)?¦@r famille(?: (?:avec )?nom(?: et)? phrase)?
recsave¦c¦msub:family¦Guardar com nome e frase¦(?:(?:guarda|guardar|cria|criar) (?:acesso|nome(?: e)? frase|acesso recuperacao)|(?:salva|salvar) acesso recuperacao)¦(?:save|create) (?:recovery(?: access)?|name(?: and)? phrase)¦(?:guarda|crea) (?:acceso|acceso recuperacion)¦(?:enregistre|cree) (?:acces|acces recuperation)
recdel¦c¦msub:family¦Apagar o acesso com nome e frase¦@d acesso(?: recuperacao| (?:com )?nome(?: e)? frase)?¦@d recovery(?: access)?¦@d acceso(?: recuperacion)?¦@d acces(?: recuperation)?
gask:get¦d¦msub:family¦Recuperar com Google¦@r (?:familia )?(?:com )?(?:conta )?google¦@r (?:family )?(?:with |from )?google(?: account)?¦@r (?:familia )?(?:con )?(?:cuenta )?google¦@r (?:famille )?(?:avec )?(?:compte )?google
gask:save¦d¦msub:family¦Guardar com a conta Google¦(?:(?:guarda|guardar) (?:familia |acesso )?(?:conta )?google|(?:guarda|guardar|salva|salvar) (?:familia |acesso )?(?:conta )?google)¦(?:save|store) (?:family )?google(?: account)?¦(?:guarda|guardar) (?:familia )?(?:cuenta )?google¦(?:enregistre|enregistrer) (?:famille )?(?:compte )?google
gdel¦c¦msub:family¦Apagar a conta Google do servidor¦(?:@d (?:(?:acesso |esta |que )*(?:conta )?google(?: servidor)?)|@d (?:dados|que esta) (?:conta )?google)¦(?:@d google(?: account)?(?: server)?|@d (?:data|what is|what s|what is saved|what s saved) google)¦(?:@d (?:cuenta )?google(?: servidor)?|@d (?:datos|que hay) google)¦(?:@d (?:compte )?google(?: serveur)?|@d (?:donnees|ce qui est|qui est) google)
ghmove¦C¦msub:family¦Passar para a família cifrada¦(?:passa|passar|muda|mudar) (?:registos )?(?:familia cifrada|sincronizacao nova|nova sincronizacao)¦(?:move|switch) (?:encrypted family|new sync)¦(?:pasa|cambia) (?:familia cifrada|sincronizacion nueva)¦(?:passe|passer) (?:famille chiffree|nouvelle synchronisation)
ghstay¦C¦msub:family¦Ficar só neste telemóvel¦(?:(?:fica|ficar) (?:so (?:neste )?telemovel|sincronizacao antiga)|nao (?:mudes|muda|mudar) sincronizacao)¦(?:(?:stay (?:only )?phone|keep old sync)|(?:stay|keep)(?: on)? old sync)¦(?:(?:quedar|queda) solo (?:telefono|movil)|(?:quedate|quedar|queda) sincronizacion antigua)¦(?:(?:rester|reste) seulement telephone|(?:reste|rester) (?:sur )?ancienne synchronisation)
bkopen¦l¦msub:data¦Cópia de segurança cifrada¦@o? (?:copias?(?: de)? seguranca|copias?|backup)¦@o? (?:backups?|safety copy)¦@o? (?:copias?(?: de)? seguridad|copias?|backup)¦@o? (?:sauvegardes?|copies?(?: de)? securite)
bkon¦d¦msub:data>bkopen¦Ligar as cópias cifradas¦@n (?:copias?(?: seguranca)?|backup)¦@n (?:backups?)¦@n (?:copias?(?: seguridad)?|backup)¦@n (?:sauvegardes?)
bkoff¦C¦msub:data>bkopen¦Desligar as cópias cifradas¦@f (?:mais )?(?:copias?(?: seguranca)?|backup)¦@f (?:backups?)¦@f (?:mas )?(?:copias?(?: seguridad)?|backup)¦@f (?:sauvegardes?)
bknow¦l¦msub:data>bkopen¦Fazer cópia agora¦(?:faz|fazer|guarda|guardar|cria|criar) (?:copia(?: seguranca)?|backup)¦(?:back up|(?:make|do|run) backup|backup now)¦(?:haz|hacer|crea|guarda) (?:copia(?: seguridad)?|backup)¦(?:fais|faire|cree|lance) sauvegarde
bkpick¦d¦msub:data>bkopen¦Mudar de pasta¦(?:(?:@s|escolhe) pasta(?: (?:copia|copias|copias seguranca|copia seguranca))?|(?:@s|escolhe) pasta (?:backup|backups))¦(?:@s|choose) (?:backup )?folder¦(?:@s|elige) carpeta(?: copias?)?¦(?:@s|choisis) dossier(?: sauvegardes?)?
bklist¦l¦msub:data>bkopen¦Cópias da pasta¦(?:@o copias?(?: seguranca)?(?: que estao)? pasta|(?:@o|que|quais) (?:copias?|backups?)(?: seguranca)? (?:ha |estao |existem )*pasta)¦@o backups folder¦@o copias? carpeta¦@o sauvegardes dossier
bkread¦C¦msub:data>bkopen>bklist¦Recuperar¦(?:(?:@r|@o) ultima copia(?: seguranca)?|(?:@r|@o) (?:ultim[oa] (?:copia|backup)|(?:copia|backup) mais recente)(?: seguranca)?)¦(?:(?:@r|@o) (?:last|latest) backup|(?:@r|@o) most recent backup)¦(?:(?:@r|@o) ultima copia(?: seguridad)?|(?:@r|@o) copia mas reciente)¦(?:(?:@r|@o) derniere sauvegarde|(?:@r|@o) sauvegarde plus recente)
bkrestore¦d¦msub:data>bkopen¦Repor¦(?:@r (?:copia(?: seguranca)?|backup)|@r partir (?:copia|backup))¦(?:@r backup|(?:@r|start) from backup)¦(?:@r (?:copia(?: seguridad)?|backup)|@r desde copia)¦(?:@r sauvegarde|@r (?:partir|depuis) sauvegarde)
bklater¦l¦¦Lembrar mais tarde¦(?:(?:lembra (?:copia|backup)(?: seguranca)? (?:mais tarde|depois)|copia(?: seguranca)? (?:mais tarde|depois))|(?:(?:nao )?depois (?:faco|trato) copia|lembra backup mais tarde))¦(?:(?:remind(?: me)? )?backup later|remind (?:about )?backup later)¦(?:recuerda(?:me)? )?copia(?: seguridad)? mas tarde¦(?:rappelle(?: moi)? )?sauvegarde plus tard
backups¦l¦msub:family¦Ver e repor cópias¦(?:@o copias?(?: seguranca)? servidor|(?:@o|que|quais) (?:copias?|backups?)(?: seguranca)? (?:tem |ha |esta |estao )*servidor)¦@o server backups¦@o copias? servidor¦@o sauvegardes serveur
backupask¦c¦msub:family>backups¦Repor¦(?:@r copia(?: seguranca)? (?:ontem|servidor|(?:de )?ontem servidor)|(?:@r|volta) (?:copia|backup)(?: seguranca)? (?:ontem|servidor))¦@r (?:yesterday s|server) backup¦@r copia (?:ayer|servidor)¦@r sauvegarde (?:hier|serveur)
svopen¦l¦msub:data¦Recuperar dados¦(?:(?:@o? recuperar dados|@r (?:(?:meus )?dados|bebe|tudo|los|registos)|perdi (?:dados|registos|tudo))|@r (?:dados|registos|registros) antigos)¦(?:(?:@r (?:data|lost data|everything|baby|entries)|(?:i )?lost (?:data|everything))|@r old (?:data|entries))¦(?:(?:@r (?:(?:mis )?datos|todo|bebe)|perdi datos)|@r (?:datos|registros) antiguos)¦(?:(?:@r (?:(?:mes )?donnees|tout|bebe)|(?:j ai )?perdu donnees)|@r (?:donnees|anciennes donnees))
svget¦C¦msub:data>svopen¦Recuperar¦(?:@r (?:este |outro )?bebe(?: apagado| removido)|(?:tras (?:de )?volta bebe(?: apagado)?|traz (?:de )?volta bebe(?: apagado)?))¦@r (?:this |deleted )baby¦@r (?:este )?bebe borrado¦@r (?:bebe )supprime
svnew¦C¦msub:data>svopen¦Abrir como outro bebé¦(?:(?:(?:(?:@r|@o) (?:como )?(?:bebe novo|novo bebe)|(?:@r (?:como )?|@o como )outro bebe)|@o dados recuperados (?:como )?bebe novo)|@o dados recuperados (?:num )?bebe novo)¦(?:(?:@r|@o) (?:as )?new baby|(?:@r (?:as )?|@o as )another baby)¦(?:@r|@o) como (?:bebe nuevo|otro bebe)¦(?:(?:@r|@o) (?:comme )?nouveau bebe|(?:@r (?:comme )?|@o comme )autre bebe)
svnow¦C¦msub:data>svopen¦Apagar já¦@d (?:de )?vez (?:dados|registos)(?: (?:este |deste )?bebe)?¦(?:@d|erase) (?:data )?(?:forever|permanently)(?: baby)?(?: data)?¦@d (?:definitivamente|siempre) datos(?: bebe)?¦@d definitivement donnees(?: bebe)?
svone¦C¦msub:data>svopen>svtrash¦Repor¦(?:@r (?:ultimo )?(?:registo|registro)(?: apagado)?|(?:traz|tras) (?:de )?volta (?:registo|registro))¦@r (?:last )?(?:deleted )?entry¦@r (?:ultimo )?registro(?: borrado)?¦@r (?:derniere )?entree(?: supprimee)?
svpick¦d¦msub:data>svopen¦Escolher outra pasta¦(?:(?:procura|procurar) (?:outra )?pasta(?: copias?)?|(?:procura|procurar|escolhe) (?:a )?pasta (?:onde estao )?(?:copias?|backups?))¦(?:(?:find|look) (?:other )?folder|(?:find|look) backups? folder)¦busca(?:r)? (?:otra )?carpeta(?: copias?)?¦(?:cherche(?:r)? (?:autre )?dossier|cherche(?:r)? dossier sauvegardes?)
svfolder¦d¦msub:data>svopen¦Procurar na pasta¦(?:@r|procura|procurar)(?: dados)?(?: a partir)? pasta(?: copias?)?¦@r (?:from )?folder¦@r carpeta¦@r dossier
svskip¦C¦¦Continuar sem recuperar¦(?:continua(?:r)? sem recuperar|nao recuperar(?: nada)?)¦(?:continue|carry on) without (?:recovering|restoring)¦(?:continua|continuar|seguir) sin recuperar¦continue(?:r)? sans recuperer
svtrash¦l¦msub:data>svopen¦Apagados recentemente¦@o? (?:(?:mais )?(?:registos|registros) apagados|que (?:foi )?apagad[oa]|apagados(?: recentemente)?|lixo|reciclagem)¦@o? (?:deleted (?:entries|records|items)|recently deleted|trash|bin|what was deleted)¦@o? (?:registros borrados|borrados|papelera|que (?:se )?borro)¦@o? (?:entrees supprimees|supprimes|corbeille|supprimees)
svundel¦C¦msub:data>bkopen¦Repor os apagados¦(?:@r (?:todos )?(?:registos |registros )?apagados|(?:traz|tras) (?:de )?volta (?:registos |registros )?apagados)¦@r (?:all )?(?:deleted (?:entries|records)|deleted)¦@r (?:registros )?borrados¦@r (?:entrees )?supprimees
who¦l¦¦Quem está a registar?¦(?:(?:(?:@s|@o)(?: pessoa)? )?(?:quem (?:esta )?(?:regista|registar|registra|registrando|registrar)|pessoa(?: que)? (?:regista|registra))|quem e que (?:esta )?(?:a )?(?:registar|registrar|registrando))¦(?:(?:@s|@o) )?(?:who (?:is |s )?(?:logging|logs)|person (?:who )?(?:logs|logging))¦(?:(?:@s|@o) )?(?:quien (?:esta )?(?:registra|registrando)|persona que registra)¦(?:(?:@s|@o) )?(?:(?:personne )?qui (?:note|enregistre))
setme:{w}¦l¦¦A registar¦(?:(?:sou )?(?:eu )?{w}(?: agora)?|(?:agora )?(?:e |sou |fica )?{w}(?: (?:que )?(?:regista|registar|a registar|registra))|(?:quem )?(?:(?:esta )?(?:regista|registra|registar|registrar|registrando)) (?:e )?{w}|@s {w})¦(?:(?:it s |i m |m )?{w}|{w} logging|{w} is logging|(?:@s )?{w} logs)¦(?:(?:soy|es) {w}|registra {w}|{w} registra)¦(?:(?:c est |je suis |suis )?{w}(?: qui note)?|{w} note)
babies¦l¦¦Bebés¦(?:(?:@o|@s)? bebes(?: todos)?|(?:troca|trocar|muda|mudar) bebe)¦(?:(?:@o|@s)? babies|(?:switch|change) baby)¦(?:(?:@o|@s)? (?:bebes)|cambia(?:r)? bebe)¦(?:(?:@o|@s)? (?:bebes|tous bebes)|change(?:r)? bebe)
babygo¦l¦babies¦Abrir¦(?:(?:@s|@o) outro bebe|(?:@s|@o) (?:irmao|irma|gemeo|gemea))¦(?:(?:@s|@o|switch) other baby|(?:@s|@o|switch) (?:brother|sister|twin))¦(?:(?:@s|@o) otro bebe|(?:@s|@o) (?:hermano|hermana))¦(?:(?:(?:@s|@o) autre bebe|(?:@s|@o) (?:frere|soeur))|(?:@s|@o) (?:a )?autre bebe)
babyadd¦C¦babies¦Adicionar bebé¦@a (?:(?:outro |novo )?bebe(?: novo)?)¦@a (?:(?:another |new |second )?baby)¦@a (?:(?:otro |nuevo )?bebe(?: nuevo)?)¦@a (?:(?:autre |nouveau |deuxieme )?bebe)
babydel¦c¦babies¦Remover¦(?:@d bebe(?: (?:telemovel|celular))?|@d bebe daqui)¦@d baby(?: (?:from )?phone)?¦@d bebe(?: (?:telefono|movil))?¦(?:@d bebe(?: telephone)?|(?:retire|retirer) bebe(?: telephone)?)
handok¦l¦¦Visto¦(?:(?:(?:ja )?vi(?: (?:tudo|que (?:aconteceu|se passou)(?: enquanto estive fora)?))?|visto)|vi (?:que aconteceu|resumo turno))¦(?:(?:i ve seen (?:it|that|what happened)|seen)|(?:i )?ve seen what happened(?: while i was away| while was away)?)¦(?:(?:ya (?:lo )?(?:he visto|vi)|visto)|ya vi (?:lo )?(?:que )?paso(?: mientras no estaba)?)¦(?:(?:j ai vu|vu|c est vu)|(?:j )?ai vu (?:ce )?qui s est passe(?: pendant absence)?)
askalertseen¦l¦¦Visto¦(?:(?:ja )?vi (?:este )?aviso|@d aviso)¦(?:(?:i ve )?seen (?:this )?(?:alert|warning)|(?:i )?ve seen (?:alert|warning))¦(?:ya vi(?: este)? aviso|ya vi aviso)¦(?:j ai vu(?: cette)? alerte|j ai vu (?:avertissement|alerte|avis))
install¦d¦¦Instalar¦(?:(?:instala|instalar)|(?:(?:instala|instalar) (?:app|aplicativo|aplicacao)|(?:mete|poe) (?:app )?ecra principal))¦(?:install|put home screen)¦(?:instala|instalar)¦(?:installe|installer)
hideinstall¦l¦¦Agora não¦(?:(?:@f|nao mostres mais|nao mostrar) (?:convite )?instalar(?: app)?|(?:nao mostra mais|nao mostres mais|nao) (?:convite )?instalar)¦(?:(?:hide|don t show) install(?: invitation)?|(?:hide|don t show) install (?:banner|invitation)(?: again)?)¦(?:(?:oculta|no muestres) instalar|no muestres mas instalar)¦(?:(?:masque|ne montre plus) installer|ne propose plus installation)
undo¦w¦¦Anular¦(?:(?:(?:anula|anular|desfaz|desfazer|cancela|reverte|desfaca)(?: (?:isso|isto|ultimo|ultima|tudo|que fiz|que acabei fazer))?|nao era isso|nao era isto|volta atras nisso)|volta atras (?:que )?(?:fizeste|fiz))¦(?:(?:undo(?: (?:that|it|this|last|last one))?|not that|that s not it|take (?:that|it) back)|undo (?:that|what you did|what i did))¦(?:(?:(?:deshaz|deshacer|anula|anular)(?: (?:eso|esto|lo|ultimo))?|no era eso)|deshaz (?:eso|lo que hiciste))¦(?:(?:(?:annule|annuler|defais)(?: (?:ca|cela|c|dernier))?|c etait pas ca|ce n etait pas ca)|annule (?:ca|ce que tu as fait))
lgundo¦w¦¦Anular¦(?:(?:anula|desfaz) (?:que )?(?:acabei (?:guardar|registar|gravar)|guardei|registei|ultimos registos)|(?:anula|desfaz) (?:que )?(?:gravei|acabei (?:salvar|gravar)|salvei))¦(?:undo (?:what i (?:just )?(?:saved|logged)|last entries)|undo what (?:i )?(?:just )?saved)¦(?:(?:deshaz|anula) (?:lo que )?(?:acabo guardar|guarde)|deshaz (?:lo )?que acabo guardar)¦(?:annule (?:ce que )?(?:j ai|je viens|viens)(?: d)? (?:enregistre|enregistrer|note|noter)|annule (?:ce )?que (?:je )?viens (?:d )?enregistrer)
delask¦w¦¦Apagar¦@d (?:(?:ultim[oa]s?(?: |$)|que (?:registei|registrei|guardei|escrevi)(?: ultimo)?)?{k}?(?: que (?:registei|guardei))?|(?:registei|guardei|que registei|que guardei)(?: ultimo)?)¦@d (?:last|latest)(?: {k})?¦@d (?:ultim[oa] {k}|{k} ultim[oa])¦@d (?:derniere?|dernier)(?: {k})?
edit¦w¦¦Editar¦(?:@e|@o) ultim[oa] {k}¦(?:@e|@o) (?:last|latest) {k}¦(?:@e|@o) ultim[oa] {k}¦(?:@e|@o) (?:derniere?|dernier) {k}
repbottle¦l¦¦Repetir¦(?:(?:repete|repetir|mais um|mais|outro) (?:ultimo |ultima |mesmo |mesma )?(?:biberao|mamadeira|leite)(?: (?:igual|outra vez|anterior|mesmo))?|(?:@a |da )?(?:outro |mesmo )(?:biberao|leite) (?:igual(?: ultimo)?|outra vez))¦(?:(?:repeat|same|another) (?:last |same |the same )?bottle(?: (?:again|same))?|log same bottle(?: again)?)¦(?:(?:repite|repetir|otro) (?:ultimo |mismo )?biberon(?: igual)?|mismo biberon(?: otra vez)?)¦(?:(?:repete|repeter|refais|meme|autre) (?:dernier |meme )?biberon(?: identique)?)
morelog¦l¦¦Mais registos¦(?:@o? (?:mais|outros|todos) (?:registos|registros)|(?:que )?mais (?:posso )?registar)¦(?:@o? (?:more|other) (?:entries|entry types|records|things log)|what else can i log)¦(?:@o? (?:mas|otros) registros|que mas puedo registrar)¦(?:@o? (?:plus|autres) (?:entrees|d entrees|types)|(?:@o )?(?:plus d entrees))
addpast¦l¦¦Adicionar registo¦(?:(?:@a|registar) (?:registo|registro) (?:antigo|passado|atrasado|anterior|esquecido)|(?:@a|registar) (?:coisa|algo) (?:que )?(?:aconteceu|passou se) (?:antes|ontem|mais cedo))¦@a (?:past|old|earlier|forgotten) (?:entry|record)¦@a registro (?:antiguo|pasado|olvidado)¦@a (?:entree|note) (?:passee|ancienne|oubliee)
q:nappy¦l¦¦Fralda¦(?:registar|registrar|regista|abre|abrir|aponta|apontar|anotar) (?:fralda|fraldas|troca fralda)(?: nova)?¦(?:log|record|add|open) (?:nappy|diaper|nappy change|diaper change)¦(?:registrar|registra|anotar|abre) panal¦(?:noter|note|enregistrer|ouvre|ajouter) couche
q:temp¦l¦¦Temperatura¦(?:registar|registrar|regista|@o|aponta|apontar|anotar|medir|mede) (?:temperatura|febre|temperatura nova)¦(?:log|record|add|open|take) temperature¦(?:registrar|registra|anotar|abre|medir) (?:temperatura|fiebre)¦(?:noter|note|enregistrer|ouvre|ajouter|prendre) (?:temperature|fievre)
q:med¦c¦¦Medicação¦(?:registar|registrar|regista|@o|aponta|apontar|anotar) (?:medicamento|medicacao|remedio|toma|vitamina)¦(?:log|record|add|open) (?:medicine|medication|dose|vitamin)¦(?:registrar|registra|anotar|abre) (?:medicamento|medicacion|medicina|remedio)¦(?:noter|note|enregistrer|ouvre|ajouter) (?:medicament|medicaments|medicament donne)
q:note¦l¦¦Nota¦(?:registar|escreve|escrever|@o|aponta|apontar|anotar|@a) (?:nota|coisa|nota nova|nova nota|apontamento)¦(?:write|add|open|make|new|take) note¦(?:escribir|escribe|anotar|abre|registrar|nueva) (?:nota|cosa)¦(?:ecrire|ecris|noter|note|ajouter|ouvre) (?:note|chose|quelque chose)
hjbottle¦l¦¦Biberão¦(?:registar|registrar|regista|@o|aponta|apontar|anotar) (?:biberao|mamadeira|biberon)¦(?:log|record|add|open) (?:bottle|bottle feed)¦(?:registrar|registra|anotar|abre) (?:biberon|mamadera)¦(?:noter|note|enregistrer|ouvre|ajouter) biberon
hjbreast¦l¦¦Peito¦(?:@o|ecra) (?:cronometro|peito|mamada|cronometro peito|mama)¦@o (?:timer|breast timer|breastfeeding|feeding timer)¦@o (?:cronometro|pecho|toma)¦@o (?:minuteur|chronometre|sein|tetee)
btcount¦l¦hjbottle¦Contar o tempo¦(?:conta|contar) (?:tempo )?biberao¦(?:time|count) bottle¦(?:cuenta|contar) (?:tiempo )?biberon¦(?:compte|chronometre) biberon
hjcard:feed¦l¦tab:home¦Alimentação¦@o cartao (?:alimentacao|refeicoes|leite|mamadas)¦@o (?:feeding|feeds|milk) card¦@o tarjeta (?:tomas|alimentacion)¦@o carte (?:repas|alimentation)
hjcard:nappy¦l¦tab:home¦Fraldas¦@o cartao fraldas?¦@o (?:nappy|diaper|nappies) card¦@o tarjeta panal(?:es)?¦@o carte couches?
hjcard:med¦l¦tab:home¦Medicação¦@o cartao (?:medicacao|medicamentos)¦@o (?:medicine|medication) card¦@o tarjeta (?:medicacion|medicamentos)¦@o carte medicaments?
hjcard:sleep¦l¦tab:home¦Sono¦@o cartao sono¦@o sleep card¦@o tarjeta sueno¦@o carte sommeil
new:growth¦l¦¦Crescimento¦(?:registar|registrar|regista|aponta|apontar|anotar|@a|pesar|@o) (?:peso|medida|medidas|medida nova|nova medida|comprimento|altura|peso novo|novo peso)¦(?:log|record|add|new) (?:weight|measurement|length|height|growth)¦(?:registrar|registra|anotar|@a) (?:peso|medida|medidas|talla)¦(?:noter|note|enregistrer|ajouter) (?:poids|mesure|taille)
new:sym¦l¦¦Sintoma¦(?:registar|registrar|regista|aponta|apontar|anotar|@a) sintomas?(?: novo)?¦(?:log|record|add|new) symptom¦(?:registrar|registra|anotar|@a) sintoma¦(?:noter|note|enregistrer|ajouter) symptome
new:appt¦l¦¦Consulta¦(?:marca|marcar|@a|agendar|agenda) (?:consulta|vacina)(?: (?:nova|pediatra))?(?:{x})?¦(?:add|make|book|schedule|new|log) (?:appointment|vaccine|doctor s appointment)¦(?:pide|pedir|@a|agendar|programa) (?:cita|consulta|vacuna)(?: nueva)?¦(?:prendre|prends|ajouter|ajoute|@a) (?:rendez|rendez vous|vaccin|consultation)
new:mile¦l¦¦Marco¦(?:registar|registrar|regista|@a) (?:marco|etapa|marco novo|novo marco|conquista)¦(?:add|log|record|new) milestone¦(?:registrar|@a) (?:hito|etapa)(?: nuevo)?¦(?:ajouter|ajoute|noter|@a) (?:etape|jalon)
new:stash¦l¦¦Reserva de leite¦(?:@a|guarda|guardar|registar) (?:{n} ml (?:leite )?(?:reserva|estoque|congelador|frigorifico)|leite (?:reserva|estoque|congelado|congelador|frigorifico)|saco leite|saco)¦(?:add|store|log) (?:{n} (?:ml|oz) (?:milk )?(?:stash|freezer|fridge)|milk (?:to )?(?:stash|freezer|fridge)|milk bag|bag milk)¦(?:@a|guarda|guardar) (?:{n} ml (?:leche )?(?:reserva|congelador|nevera)|leche (?:reserva|congelador|nevera)|bolsa leche)¦(?:ajouter|ajoute|range) (?:{n} ml (?:lait )?(?:reserve|congelateur|frigo)|lait (?:reserve|congelateur|frigo)|sachet lait)
new:solid¦l¦¦Sólidos¦(?:registar|registrar|regista|@a) (?:solidos|sopa|refeicao solida|comida|solido)¦(?:add|log|record) (?:solids|solid food|solid meal)¦(?:registrar|@a) (?:solidos|comida)¦(?:ajouter|noter) (?:solides|repas solide)
new:pump¦l¦¦Extração¦(?:registar|registrar|regista|aponta) extracao(?: leite)?¦(?:add|log|record) (?:pumping|pump session|pumping session)¦(?:registrar|@a) extraccion(?: leche)?¦(?:ajouter|noter) (?:tirage|extraction)(?: lait)?
new:sleep¦l¦¦Sono¦(?:registar|registrar|regista|aponta) (?:sono|sesta|soneca)¦(?:add|log|record) (?:sleep|nap)¦(?:registrar|@a) (?:sueno|siesta)¦(?:ajouter|noter) (?:sommeil|sieste)
new:breast¦l¦¦Peito¦(?:registar|registrar|regista|aponta) (?:mamada|peito)¦(?:add|log|record) (?:breastfeed|breast feed|breastfeeding)¦(?:registrar|@a) (?:toma|pecho)¦(?:ajouter|noter) tetee
new:tummy¦l¦¦Bruços¦(?:registar|registrar|regista|aponta) (?:tempo )?brucos¦(?:add|log|record) tummy time¦(?:registrar|@a) (?:tiempo )?boca abajo¦(?:ajouter|noter) (?:temps )?(?:sur )?ventre
addq¦p¦sub:appts¦Perguntas para a consulta¦(?:@a|aponta|apontar) pergunta(?: (?:consulta|pediatra|medico))? {x}¦(?:add|write|note)(?: (?:down|a))? question(?: (?:for )?(?:doctor|appointment|paediatrician))? {x}¦(?:@a|apunta) pregunta(?: (?:cita|pediatra|medico))? {x}¦(?:@a|note) question(?: (?:rendez vous|pediatre|medecin))? {x}
bag¦l¦sub:stash¦Reserva de leite¦(?:@o saco(?: mais antigo)?(?: leite)?(?: reserva)?|@o saquinho(?: leite)?)¦@o (?:oldest )?(?:milk bag|bag milk)¦@o bolsa leche¦@o sachet lait
baguse:used¦C¦bag¦Usei este leite¦(?:(?:usei|usar|gastei) saco(?: leite)?(?: mais antigo)?|(?:usei|usar|gastei|dei) (?:saco|saquinho)(?: leite)?(?: mais antigo)?)¦(?:used|use) (?:oldest )?(?:milk bag|bag milk|bag)¦(?:use|usar) bolsa(?: leche)?(?: mas antigua)?¦(?:(?:utilise|utiliser|j ai utilise) sachet(?: lait)?(?: plus ancien)?|(?:utilise|utiliser|j ai utilise) (?:plus ancien )?sachet(?: lait)?)
baguse:freezer¦C¦bag¦Passei para o congelador¦(?:(?:passa|passei|passar|mete|poe) saco(?: leite)?(?: mais antigo)? congelador|(?:passa|passei|passar|mete|poe|pus|congela|congelei|congelar) (?:saco|saquinho)(?: leite)?(?: mais antigo)?(?: congelador)?)¦(?:move|moved|put) (?:milk bag|bag milk|bag) freezer¦(?:pasa|pase|pon) bolsa(?: leche)? congelador¦(?:passe|mets|mettre) sachet(?: lait)? congelateur
baguse:thawed¦C¦bag¦Descongelei¦(?:(?:descongela|descongelei|descongelar) (?:um )?saco(?: leite)?|(?:(?:descongela|descongelei|descongelar) (?:saco|saquinho)(?: leite)?|(?:tirei|tira) (?:saco|saquinho)(?: leite)? congelador(?: descongelar)?))¦(?:thaw|thawed) (?:milk bag|bag milk|bag)¦(?:descongela|descongele) bolsa(?: leche)?¦(?:decongele|j ai decongele) sachet(?: lait)?
baguse:disc¦C¦bag¦Deitei fora¦(?:(?:deita fora|deitei fora|deitar fora|joga fora) saco(?: leite)?(?: mais antigo)?|(?:deita fora|deitei fora|joga fora|joguei fora) (?:saco|saquinho)(?: leite)?(?: mais antigo)?)¦(?:throw away|threw away|discard|bin) (?:oldest )?(?:milk bag|bag milk|bag)¦(?:tira|tire) bolsa(?: leche)?(?: mas antigua)?¦(?:(?:jette|jeter|j ai jete) sachet(?: lait)?(?: plus ancien)?|(?:jette|jeter|j ai jete) (?:plus ancien )?sachet(?: lait)?)
given:{m}¦c¦¦Marcar como dado¦(?:marca|marcar) {m} (?:como )?dad[oa]¦mark {m} (?:as )?given¦marca {m} (?:como )?dad[oa]¦marque {m} (?:comme )?donnee?
msopen¦l¦¦Corrigir¦(?:@o|@e) medida (?:que )?(?:parece )?errada¦(?:(?:@o|@e) (?:wrong|odd|suspicious) measurement|(?:@o|@e) measurement (?:that )?looks (?:wrong|odd))¦(?:(?:@o|@e) medida (?:rara|mal|equivocada)|(?:@o|@e) medida (?:que )?parece (?:mal|rara))¦(?:(?:@o|@e) mesure (?:bizarre|fausse)|(?:@o|@e) mesure (?:qui )?semble (?:fausse|bizarre))
msnew¦l¦¦Continuar¦(?:medir (?:outra vez|novamente)|medir (?:de )?novo)¦measure again¦medir otra vez¦mesurer (?:encore|nouveau)
asub:ask¦l¦tab:chart¦Perguntar¦@o (?:separador|pagina) perguntas?¦(?:@o (?:ask|questions) tab|@o (?:ask|questions) page)¦(?:@o pestana preguntas?|@o pagina preguntas?)¦(?:@o onglet questions?|@o page questions?)
openask¦l¦¦Perguntar¦(?:@o perguntas|@o parte (?:perguntar|perguntas))¦@o questions¦@o preguntas¦@o questions
askopen¦l¦¦Perguntar¦(?:@o? assistente|(?:fazer|faz|tenho) pergunta|perguntar(?: coisa)?|pergunta)¦(?:@o? assistant|ask (?:something|question)|i have question|have question)¦(?:@o? asistente|(?:hacer|tengo) pregunta|preguntar(?: algo)?)¦(?:@o? assistant|poser question|demander quelque chose|j ai question)
askex¦l¦asub:ask¦Perguntar¦(?:(?:(?:da|@o) )?exemplos?(?: perguntas?)?|(?:que (?:perguntas )?(?:posso|se pode) perguntar|que perguntas (?:posso|podem se|se podem) fazer))¦(?:(?:(?:give|@o) )?(?:example|examples)(?: questions?)?|(?:what )?(?:can i ask|questions can i ask))¦(?:(?:(?:dame|@o) )?ejemplos?(?: preguntas?)?|que (?:preguntas )?puedo preguntar)¦(?:(?:(?:donne|@o) )?exemples?(?: questions?)?|que puis je demander)
askclear¦l¦asub:ask¦Nova pergunta¦(?:(?:(?:@d pergunta|nova pergunta|pergunta nova)|@d que esta pergunta)|@d que (?:esta )?pergunta)¦(?:clear question|new question)¦(?:@d pregunta|nueva pregunta)¦(?:(?:@d|efface) question|nouvelle question)
askadd¦l¦¦Juntar às perguntas para a consulta¦(?:(?:@a|guarda) (?:esta )?pergunta (?:lista |perguntas )?consulta|(?:@a|guarda) (?:esta )?pergunta (?:medico|medica|pediatra))¦(?:add|save) question (?:appointment|list|doctor)(?: list)?¦(?:@a|guarda) pregunta (?:lista )?(?:cita|consulta)¦(?:@a|garde) question (?:liste )?(?:consultation|rendez vous)
askmore¦l¦¦Ver mais¦(?:@o (?:resto|mais|resto resposta|resposta (?:toda|inteira))|@o (?:mais|resto) (?:da )?resposta)¦(?:@o (?:rest|rest answer|full answer|whole answer)|@o more answer)¦(?:@o (?:resto|resto respuesta|respuesta completa)|@o mas respuesta)¦(?:@o (?:reste|suite|reste reponse|reponse complete)|@o (?:suite|plus) reponse)
askspeak¦l¦¦Ler em voz alta¦(?:le|ler|diz)(?: (?:resposta|isso))?(?: em)? (?:voz alta|alto)¦(?:read|say)(?: (?:answer|it|that))? (?:aloud|out loud)¦(?:lee|leer)(?: respuesta)? (?:en )?voz alta¦(?:lis|lire)(?: reponse)? (?:a )?(?:voix )?haute(?: voix)?
askmisses¦l¦msub:data¦Enviar perguntas mal percebidas¦(?:@o (?:que assistente nao (?:percebeu|entendeu)|perguntas (?:mal percebidas|que nao percebeste|nao percebidas))|@o (?:lista )?(?:que )?nao percebeste(?: (?:perguntas|assistente))?)¦@o questions (?:you )?(?:didn t understand|not understood)¦@o preguntas (?:no entendidas|que no entendiste)¦@o questions (?:mal comprises|pas comprises)
askmiss¦l¦¦Percebi mal¦(?:(?:aponta que |marca que )?(?:nao percebeste|percebeste mal)|(?:nao percebeste|percebeste mal|entendeste mal|entendeu (?:mal|errado)|nao entendeu)(?: pergunta)?)¦(?:(?:you )?(?:misunderstood|got it wrong|didn t understand)|(?:you )?got (?:it |that )?wrong)¦(?:(?:no (?:me )?entendiste|entendiste mal)|me entendiste mal)¦(?:(?:tu (?:n )?as (?:mal|pas) compris|pas compris)|tu as mal compris)
askforget¦c¦msub:data¦Apagar o que o assistente aprendeu¦(?:(?:esquece|esquecer) (?:(?:o )?que )?(?:aprendeste|aprendeu)(?: comigo)?|@d (?:o )?que assistente aprendeu)¦(?:forget what (?:you )?(?:ve )?(?:learned|learnt)|(?:@d|erase) what assistant (?:learned|learnt))¦(?:olvida (?:lo )?que (?:aprendiste|has aprendido)|@d (?:lo )?que asistente aprendio)¦(?:oublie (?:ce )?que (?:tu )?(?:as|a) appris|@d (?:ce )?qu(?:e)? assistant appris)
missclear¦C¦msub:data>askmisses¦Apagar a lista¦(?:@d lista(?: (?:perguntas|que nao percebeste|perguntas mal percebidas))|@d lista (?:que )?nao (?:percebeste|entendeu|entendeste))¦(?:@d (?:list questions|questions list)|@d list what (?:you )?didn t understand)¦(?:@d lista preguntas|@d lista (?:lo )?que no entendiste)¦(?:@d liste questions|@d liste (?:ce )?que (?:tu )?n as pas compris)
misscopy¦d¦msub:data>askmisses¦Copiar texto¦(?:@c lista(?: (?:perguntas|que nao percebeste))?|@c (?:lista )?(?:que )?nao (?:percebeste|entendeu|entendeste))¦(?:@c (?:list|questions list)|@c (?:list )?what (?:you )?didn t understand)¦(?:@c lista(?: preguntas)?|@c (?:lista )?(?:lo )?que no entendiste)¦(?:@c liste(?: questions)?|@c (?:liste )?(?:ce )?que (?:tu )?n as pas compris)
lgmisses¦l¦msub:data¦Enviar registos mal percebidos¦@o (?:(?:registos|registros|frases) (?:que )?(?:nao percebeste|nao entendeu|mal percebid[oa]s|nao percebid[oa]s)|(?:o )?que (?:voce )?nao (?:percebeste|entendeu|entendeste))¦@o (?:entries (?:you )?(?:didn t understand|not understood)|what (?:you )?didn t understand)¦@o (?:registros (?:no entendidos|que no entendiste)|(?:lo )?que no entendiste)¦@o (?:entrees (?:mal comprises|pas comprises)|(?:ce )?que tu n as pas compris)
lgmissclear¦C¦msub:data>lgmisses¦Apagar lista¦(?:@d lista (?:registos|registros|frases)(?: (?:mal percebid[oa]s|nao percebid[oa]s))?|(?:@d) (?:lista )?(?:registos|registros) mal (?:percebid|entendid)[oa]s)¦(?:@d (?:list entries|entries list)|(?:@d) list misheard entries)¦(?:@d lista registros|(?:@d) lista registros mal entendidos)¦(?:@d liste entrees|(?:@d) liste entrees mal comprises)
asub:tips¦l¦tab:chart¦Para hoje¦@o (?:sugestoes|conselhos) hoje¦(?:@o (?:tips today|today s tips)|(?:@o today s suggestions|@o suggestions today))¦(?:@o consejos hoy|@o sugerencias hoy)¦(?:@o conseils aujourd hui|@o suggestions (?:jour|aujourd hui))
asub:guide¦l¦tab:chart¦Guia¦@o? (?:guia|guia bebe|livro)¦@o? (?:guide|baby guide)¦@o? (?:guia|guia bebe)¦@o? (?:guide|guide bebe)
totips¦l¦¦Sugestões e guia¦@o (?:todas (?:sugestoes|conselhos)|todos conselhos|(?:sugestoes|conselhos) tod[ao]s)¦(?:@o all tips|@o all suggestions)¦(?:@o todos consejos|@o todas sugerencias)¦(?:@o tous conseils|@o toutes suggestions)
gtopic¦l¦asub:guide¦Guia¦@o temas guia¦@o guide topics¦@o temas guia¦@o themes guide
gtopic:Alimentação¦l¦asub:guide¦Alimentação¦(?:@o? guia (?:alimentacao|comida|comer)|@o guia parte (?:alimentacao|comida))¦(?:@o )?(?:feeding guide|guide feeding)¦@o? guia (?:alimentacion|comida)¦@o? guide (?:alimentation|repas)
gtopic:Cuidados diários¦l¦asub:guide¦Cuidados diários¦(?:@o? guia (?:cuidados(?: diarios)?|banho)|@o (?:parte )?cuidados diarios)¦(?:(?:@o )?(?:daily care guide|care guide|guide daily care)|@o daily care)¦(?:@o? guia cuidados(?: diarios)?|@o cuidados diarios)¦(?:@o? guide soins(?: quotidiens)?|@o soins quotidiens)
gtopic:Desenvolvimento¦l¦asub:guide¦Desenvolvimento¦@o? guia desenvolvimento¦(?:@o )?(?:development guide|guide development)¦@o? guia desarrollo¦@o? guide developpement
gtopic:Fraldas¦l¦asub:guide¦Fraldas¦@o? guia (?:sobre )?fraldas?¦(?:@o )?(?:(?:nappy|nappies|diaper|diapers) guide|guide (?:nappies|diapers))¦@o? guia (?:sobre )?panal(?:es)?¦@o? guide couches?
gtopic:Leite e extração¦l¦asub:guide¦Leite e extração¦(?:@o? guia (?:leite(?: (?:e )?extracao)?|extracao)|@o? guia (?:leite materno|extracao(?: leite)?))¦(?:@o )?(?:(?:milk|pumping|milk pumping) guide|guide (?:milk|pumping))¦@o? guia (?:leche(?: (?:y )?extraccion)?|extraccion)¦@o? guide (?:lait(?: (?:et )?(?:tirage|extraction))?|tirage)
gtopic:Pais¦l¦asub:guide¦Pais¦@o? guia pais¦(?:@o )?(?:parents guide|guide parents)¦@o? guia padres¦@o? guide parents
gtopic:Saúde¦l¦asub:guide¦Saúde¦@o? guia (?:sobre )?saude¦(?:@o )?(?:health guide|guide health)¦@o? guia (?:sobre )?salud¦@o? guide sante
gtopic:Sono¦l¦asub:guide¦Sono¦@o? guia (?:sobre )?sono¦(?:@o )?(?:sleep guide|guide sleep)¦@o? guia (?:sobre )?sueno¦@o? guide sommeil
kb:conservar¦l¦¦Prazos de conservação¦(?:@o? (?:prazos? conservacao(?: leite)?|como (?:se )?(?:conserva|guarda) leite|quanto tempo dura leite)|@o? (?:como (?:se )?(?:conservar|guardar) leite(?: materno)?|quanto tempo dura leite (?:frigorifico|geladeira|congelador|fora frigorifico)))¦(?:@o? (?:how (?:long )?(?:to )?(?:store|does) milk(?: last)?|milk storage times)|(?:how (?:do |should )?(?:i )?store (?:breast )?milk|how long does (?:breast )?milk last(?: fridge| freezer)?))¦(?:@o? (?:como (?:se )?conserva leche|cuanto dura leche)|cuanto (?:tiempo )?dura leche(?: nevera| congelador)?)¦(?:@o? (?:comment conserver lait|combien temps garder lait)|(?:combien temps se garde lait|combien temps lait se conserve))
lgmic¦l¦¦Falar¦(?:falar|comecar gravar|grava(?:r)?|ouve|ouvir)¦(?:(?:start )?(?:listen(?:ing)?|record(?:ing)?)|talk|speak)¦(?:hablar|graba(?:r)?|escucha)¦(?:parler|enregistre(?: moi)?|ecoute)
voice¦l¦¦Falar¦(?:(?:comeca|comecar) (?:ditar|ditado)|ditar)¦start dictat(?:ing|ion)¦(?:empieza|empezar) dictar¦(?:commence(?:r)? dicter|commence(?:r)? dictee)
askmic¦l¦askopen¦Falar¦(?:perguntar(?: (?:a )?(?:falar|falando|por voz))|(?:(?:faz|faco|fazer) pergunta (?:falar|falando)|perguntar (?:voz|microfone)))¦(?:ask by voice|ask (?:question )?(?:by voice|out loud|speaking))¦(?:preguntar (?:hablando|voz)|(?:hacer pregunta hablando|preguntar (?:por )?voz))¦(?:demander (?:en parlant|voix)|(?:poser |pose )?question (?:a )?voix haute)
micvosk¦l¦msub:help¦Voz sem internet¦(?:(?:escolhe|escolher|@s) (?:como )?(?:ouve|ouves|voz|reconhecimento)|(?:@s|escolhe) (?:como|forma como) ouve)¦(?:(?:choose|@s) (?:voice|recognition|how you hear)|(?:choose|@s) how listens)¦(?:(?:elige|elegir|@s) (?:voz|reconocimiento)|(?:elige|@s) como escucha)¦(?:(?:choisis|choisir|@s) (?:voix|reconnaissance)|(?:choisis|@s) comment (?:appli )?ecoute)
vosksheet¦l¦msub:help¦Voz sem internet¦(?:(?:(?:@o|@l|@n)? (?:vozes?|linguas voz)(?: (?:sem internet|offline|descarregadas?|usar sem internet))|@o linguas voz)|(?:usa|usar|quero usar) voz sem (?:internet|rede))¦(?:(?:(?:@o|@l|@n)? offline voices?|@o voice languages)|use (?:voice )?offline(?: voice)?)¦(?:(?:(?:@o|@l|@n)? vo(?:z|ces) (?:sin (?:conexion|internet)|offline|descargadas?))|usar voz sin (?:conexion|internet))¦(?:(?:(?:@o|@l|@n)? voix (?:hors ligne|sans internet|telechargees?))|utiliser voix hors ligne)
voskget¦C¦vosksheet¦Descarregar¦(?:@l voz(?: (?:portugues|portuguesa|lingua))?|@l voz (?:para )?usar sem (?:internet|rede))¦(?:@l (?:portuguese )?voice|@l offline voice)¦(?:@l voz(?: (?:espanol|espanola))?|@l voz (?:sin conexion|sin internet))¦(?:@l voix(?: francaise?)?|@l voix hors ligne)
voskdel¦C¦vosksheet¦Apagar¦(?:@d voz(?: (?:descarregada|sem internet|portugues|portuguesa))?|@d voz baixada)¦@d (?:(?:offline|downloaded) )?voice¦@d voz(?: descargada)?¦@d voix(?: telechargee)?
voskstop¦l¦vosksheet¦Parar¦(?:(?:para|parar|cancela) (?:descarregar|download|transferencia)(?: voz)?|(?:para|parar|cancela|interrompe) (?:descarregar|baixar|descarga|download)(?: voz)?)¦(?:stop|cancel) download(?:ing)?(?: voice)?¦(?:para|cancela) descarga(?: voz)?¦(?:(?:arrete|annule) telechargement(?: voix)?|(?:arrete|arreter) telecharger(?: voix)?)
voskwant¦l¦vosksheet¦Sim¦(?:@l voz (?:quando )?(?:houver )?(?:wi fi|wifi)|@l voz (?:so )?(?:quando )?(?:com |tiver |houver )?(?:wi fi|wifi))¦(?:@l voice (?:when )?(?:on )?(?:wi fi|wifi)|@l voice (?:when )?(?:there is )?(?:on )?(?:wi fi|wifi))¦@l voz (?:cuando )?(?:haya )?(?:wi fi|wifi)¦@l voix (?:quand )?(?:wi fi|wifi)
micdl¦C¦msub:help>micdiag¦Descarregar voz offline¦@l reconhecimento(?: (?:voz|telemovel))?¦@l (?:speech )?recognition¦@l reconocimiento(?: voz)?¦@l reconnaissance(?: vocale)?
micdiag¦l¦msub:help¦Diagnóstico do microfone¦(?:(?:@k (?:microfone(?: (?:funciona|esta bem))?)|@o? diagnostico microfone|(?:problema|problemas) microfone)|microfone (?:esta )?(?:a )?(?:funcionar|funciona|funcionando))¦(?:(?:@k (?:microphone|mic)(?: works)?|@o? (?:microphone|mic) (?:diagnosis|diagnostics))|(?:is )?(?:microphone|mic) working)¦(?:(?:@k microfono(?: funciona)?|@o? diagnostico microfono)|funciona microfono)¦(?:(?:@k (?:micro|microphone)(?: marche)?|@o? diagnostic (?:micro|microphone))|micro marche)
mictest¦l¦msub:help>micdiag¦Testar agora¦(?:(?:testa|testar|experimenta|experimentar) (?:fala|voz|microfone (?:agora|falar))|(?:(?:faz )?teste microfone|(?:testa|testar) microfone))¦(?:(?:test|try) (?:speech|voice)|test (?:microphone|mic))¦(?:(?:prueba|probar) (?:voz|habla)|prueba microfono)¦(?:(?:teste|tester|essaie) (?:voix|parole)|teste micro)
micprobe¦l¦msub:help>micdiag¦Testar extras um a um¦(?:@k )(?:extras(?: microfone)?|que reconhecimento aceita)¦(?:@k )(?:extras|microphone extras)¦(?:@k )extras(?: microfono)?¦(?:@k )(?:extras|supplements)(?: micro)?
micxreset¦l¦msub:help>micdiag¦Voltar a usar todos¦(?:volta (?:a )?(?:usar|experimentar) (?:todos|tudo)(?: (?:extras|microfone|extras microfone))?|repoe microfone)¦(?:reset microphone|use all extras(?: again)?)¦(?:usar todos extras|reinicia microfono)¦(?:reinitialise micro|utiliser tous extras)
miccopy¦d¦msub:help>micdiag¦Copiar diagnóstico¦(?:@c diagnostico microfone|@c relatorio microfone)¦(?:@c (?:microphone|mic) (?:diagnosis|diagnostics)|@c (?:microphone|mic) report)¦(?:@c diagnostico microfono|@c informe microfono)¦(?:@c diagnostic (?:micro|microphone)|@c rapport micro)
micfix¦d¦msub:help>micdiag¦Diagnóstico do microfone¦(?:(?:resolve|resolver|arranja|corrige) (?:problema )?microfone|microfone nao funciona(?: arranja)?)¦(?:(?:fix|repair) (?:microphone|mic)|(?:microphone|mic) (?:doesn t work|isn t working|not working))¦(?:(?:arregla|repara) microfono|microfono no funciona)¦(?:(?:repare|reparer) (?:micro|microphone)|micro (?:ne )?marche pas)
lrnsheet¦l¦msub:help¦Reparações aprendidas¦(?:@o? (?:reparacoes aprendidas|(?:o )?que aprendeste(?: (?:com )?(?:minhas )?correcoes)?|correcoes aprendidas)|(?:@o )?(?:que|o que) (?:aprendeste|aprendeu|voce aprendeu)(?: comigo)?(?: (?:com )?(?:minhas )?correcoes)?)¦(?:@o? (?:learned (?:repairs|corrections|fixes)|what you (?:ve )?learned)|@o? what (?:you )?(?:ve )?learned(?: from)?(?: corrections| me)?)¦(?:@o? (?:correcciones aprendidas|(?:lo )?que aprendiste)|@o? (?:lo )?que aprendiste(?: correcciones)?)¦(?:@o? (?:corrections apprises|(?:ce )?que tu as appris)|@o? (?:ce )?que (?:tu )?as appris(?: corrections)?)
failsheet¦l¦msub:help¦Frases que falharam¦@o? frases (?:que )?(?:falharam|falhadas|deram errado)¦@o? (?:sentences|phrases) (?:that )?failed¦@o? frases (?:que )?(?:fallaron|fallidas)¦@o? phrases (?:qui ont )?(?:echoue|ratees)
lrndel¦C¦msub:help>lrnsheet¦Apagar¦(?:@d|esquece) (?:ultima )?(?:correcao|reparacao)(?: aprendida)?¦(?:@d|forget) (?:last )?(?:learned )?(?:correction|repair)¦(?:@d|olvida) (?:ultima )?correccion(?: aprendida)?¦(?:@d|oublie) (?:derniere )?correction(?: apprise)?
npopen¦l¦msub:help¦Palavras não percebidas¦(?:@o? palavras (?:nao percebidas|(?:que )?nao (?:conheces|percebes|percebeste)|desconhecidas)|@o? (?:que )?palavras (?:que )?nao (?:conheces|conhece|percebes))¦(?:@o? (?:words (?:not understood|you don t know)|unknown words)|@o? words (?:you )?don t know)¦(?:@o? palabras (?:no entendidas|desconocidas|que no conoces)|@o? palabras (?:que )?no conoces)¦(?:@o? mots (?:non compris|inconnus|pas compris)|@o? mots (?:que )?(?:tu )?ne connais pas)
npcopy¦d¦msub:help>npopen¦Copiar¦(?:@c palavras(?: (?:nao percebidas|(?:que )?nao conheces|desconhecidas))?|@c (?:lista )?palavras(?: (?:que )?nao conhece)?)¦(?:@c (?:unknown )?words|@c words (?:you )?don t know)¦(?:@c palabras(?: desconocidas)?|@c palabras (?:que )?no conoces)¦(?:@c mots(?: inconnus)?|@c mots (?:que )?(?:tu )?ne connais pas)
npclear¦C¦msub:help>npopen¦Esvaziar¦@d (?:lista )?palavras(?: (?:nao percebidas|desconhecidas))?¦(?:(?:@d|empty|clear) (?:words list|list words|unknown words|words)|(?:@d) word list)¦(?:@d|vacia) (?:lista )?palabras¦(?:@d|vide) (?:liste )?mots
feedback¦l¦msub:help¦Enviar opinião¦(?:(?:@a|@p|@m|escrever)? (?:opiniao|sugestao|comentario|reclamacao)|(?:manda|mandar|envia|enviar|da|dar) (?:sugestao|opiniao|comentario)(?: (?:a )?quem fez(?: app)?)?)¦(?:(?:(?:@p|give|write|leave) )?(?:feedback|suggestion|comment|opinion)|(?:send|give) (?:suggestion|feedback|comment))¦(?:(?:@p|dar|escribir)? (?:opinion|sugerencia|comentario)|(?:manda|mandar|envia|enviar) (?:sugerencia|comentario|opinion))¦(?:(?:@p|donner|ecrire)? (?:avis|suggestion|commentaire|opinion)|(?:envoie|envoyer) (?:suggestion|commentaire|avis))
nanosheet¦l¦msub:help¦Compreensão avançada¦(?:@o? (?:compreensao avancada|inteligencia(?: (?:telemovel|artificial))?|gemini(?: nano)?)|@o? inteligencia celular)¦(?:@o? (?:advanced understanding|phone intelligence|gemini(?: nano)?)|@o? phone s (?:ai|intelligence))¦(?:@o? (?:comprension avanzada|inteligencia(?: telefono)?|gemini(?: nano)?)|@o? inteligencia movil)¦(?:@o? (?:comprehension avancee|gemini(?: nano)?)|@o? intelligence telephone)
nanodl¦C¦msub:help>nanosheet¦Descarregar o modelo¦(?:@l (?:modelo(?: telemovel)?|gemini(?: nano)?)|@l (?:modelo|inteligencia) (?:telemovel|celular))¦(?:@l (?:model|gemini(?: nano)?)|@l phone s model)¦(?:@l (?:modelo|gemini(?: nano)?)|@l modelo (?:movil|telefono))¦(?:@l (?:modele|gemini(?: nano)?)|@l modele telephone)
nanotest¦l¦msub:help>nanosheet¦Testar¦(?:(?:testa|testar|experimenta) (?:modelo(?: telemovel)?|gemini(?: nano)?)|(?:testa|testar|experimenta) (?:modelo|inteligencia) (?:telemovel|celular))¦(?:(?:test|try) (?:model|gemini(?: nano)?)|(?:test|try) phone s (?:model|ai))¦(?:(?:prueba|probar) (?:modelo|gemini(?: nano)?)|(?:prueba|probar) modelo (?:movil|telefono))¦(?:(?:teste|tester) (?:modele|gemini(?: nano)?)|(?:teste|tester) modele telephone)
srvdiag¦l¦msub:help¦Diagnóstico do servidor¦(?:@k (?:servidor(?: funciona)?|ligacao(?: servidor)?)|@o? diagnostico servidor)¦(?:@k (?:server(?: works)?|connection|server connection)|@o? server (?:diagnosis|diagnostics))¦(?:@k (?:servidor(?: funciona)?|conexion(?: servidor)?)|@o? diagnostico servidor)¦(?:@k (?:serveur(?: marche)?|connexion(?: serveur)?)|@o? diagnostic serveur)
srvcopy¦d¦msub:help>srvdiag¦Copiar diagnóstico¦(?:@c diagnostico servidor|@c relatorio servidor)¦(?:@c server (?:diagnosis|diagnostics)|@c server report)¦(?:@c diagnostico servidor|@c informe servidor)¦(?:@c diagnostic serveur|@c rapport serveur)
cxopen¦l¦msub:help¦Caixa negra¦@o? caixa (?:negra|preta)¦@o? black box¦@o? caja negra¦@o? boite noire
cxsel¦l¦msub:help>cxopen¦Tudo¦(?:@o tudo caixa (?:negra|preta)|(?:escolhe|seleciona) tudo caixa (?:negra|preta))¦@o (?:all|everything) black box¦@o todo caja negra¦@o tout boite noire
cxsel:!¦l¦msub:help>cxopen¦Erros¦(?:@o (?:so )?erros(?: caixa (?:negra|preta))?|(?:caixa (?:negra|preta) )?so erros(?: caixa (?:negra|preta))?)¦@o (?:only )?(?:errors(?: black box)?|black box errors)¦@o (?:solo )?errores(?: caja negra)?¦@o (?:seulement )?erreurs(?: boite noire)?
cxcopy¦d¦msub:help>cxopen¦Copiar¦(?:(?:@c caixa (?:negra|preta)|@c que esta caixa (?:negra|preta))|@c que (?:esta )?caixa (?:negra|preta))¦@c black box¦@c caja negra¦@c boite noire
cxshare¦d¦msub:help>cxopen¦Partilhar¦@p caixa (?:negra|preta)¦@p black box¦@p caja negra¦@p boite noire
cxclear¦C¦msub:help>cxopen¦Esvaziar¦@d caixa (?:negra|preta)¦(?:@d|empty|clear) black box¦(?:@d|vacia) caja negra¦(?:@d|vide|vider) boite noire
updcheck¦l¦msub:help¦Procurar atualizações¦(?:procura|procurar|busca|ha|@k|ve) (?:se (?:ha )?)?(?:atualizacoes|atualizacao|versao nova|nova versao|versoes novas)¦(?:(?:(?:check|look|find|search|any) )updates?|updates|(?:(?:check|look|find|search|any) )?(?:new version|is there new version))¦(?:(?:busca|buscar|hay) )?(?:actualizaciones|actualizacion|version nueva|nueva version)¦(?:(?:cherche|chercher|y a t il) )?(?:mises? jour|nouvelle version)
updnow¦C¦msub:help¦Atualizar¦(?:atualiza|atualizar|instala|instalar)(?: (?:ja|versao nova|nova versao|atualizacao))?¦(?:update|install (?:update|new version))¦(?:actualiza|actualizar|instala (?:actualizacion|version nueva|nueva version))¦(?:mets jour|mettre jour|mise jour|installe (?:mise jour|nouvelle version))
apkupd¦d¦msub:help¦Atualizar¦@l (?:versao nova|nova versao|atualizacao)¦@l (?:new version|update)¦@l (?:version nueva|nueva version|actualizacion)¦@l (?:nouvelle version|mise jour)
apkallow¦d¦¦Abrir definições¦(?:deixa|permite|autoriza|permitir) (?:instalar|instalacao)(?: (?:versao nova|apps))?¦(?:allow|let) install(?:ing|ation)?(?: new version)?¦(?:permite|deja) instalar(?: version nueva)?¦(?:autorise|permets) installation(?: nouvelle version)?`;
const VA_V = {
  pt: { o: 'deixa ver|abre|abrir|abra|mostra|mostrar|mostre|ver|ve|vai|vamos|ir|leva|entra|entrar|passa|passar|volta|voltar|onde esta|onde estao|onde fica|consulta|consultar|ensina|le|ler|da|quais sao|mudar', n: 'liga|ligar|ativa|ativar|activa|poe|por|ponha|mete|meter|usa|usar|mostra|mostrar|ver|coloca|colocar|bota|abre|abrir|receber|muda|mudar', f: 'desliga|desligar|desativa|desativar|desactiva|tira|tirar|esconde|esconder|para|parar|nao|nao ver|nao mostres|nao mostrar|remove|sai|sair|acaba com', d: 'apaga|apagar|elimina|eliminar|remove|remover|limpa|limpar|esvazia|esvaziar|deita fora|tira|tirar|exclui|excluir|deleta|deletar', c: 'copia|copiar', p: 'partilha|partilhar|envia|enviar|manda|mandar|compartilha|compartilhar', m: 'faz|fazer|cria|criar|gera|gerar|prepara|preparar|tira|da|dar|monta', s: 'muda|mudar|poe|por|ponha|altera|alterar|troca|trocar|escolhe|escolher|define|definir|passa|passar|usa|usar|mete|meter|coloca|colocar|bota|corrige|corrigir', a: 'adiciona|adicionar|acrescenta|acrescentar|junta|juntar|regista|registar|registra|registrar|aponta|apontar|marca|marcar|cria|criar|anota|anotar|escreve|escrever|poe|por|nova|novo|abre|faz|fazer', r: 'recupera|recuperar|repoe|repor|restaura|restaurar', l: 'descarrega|descarregar|baixa|baixar|instala|instalar|transfere|transferir|saca', k: 'verifica|verificar|testa|testar|ve se|ve|ver se|ver|experimenta|experimentar|analisa|confirma se|abre|mostra|faz', e: 'corrige|corrigir|edita|editar|muda|mudar|altera|alterar|emenda|emendar|acerta|acertar' },
  en: { o: 'let see|open|show|see|view|go|go back|take|where is|where are|bring up|read|give', n: 'turn on|switch on|enable|use|show|activate|put on|set|make|change|get|receive', f: 'turn off|switch off|disable|hide|stop|deactivate|don t show|no more|remove', d: 'delete|remove|erase|clear|empty|discard', c: 'copy', p: 'share|send', m: 'make|create|generate|prepare|give', s: 'change|set|switch|put|make|choose|use|pick|fix', a: 'add|log|record|create|new|write|make|note', r: 'recover|restore|bring back|get back', l: 'download|install|get', k: 'check|test|try|verify|see if|run', e: 'edit|fix|correct|change' },
  es: { o: 'deja ver|abre|abrir|muestra|mostrar|ensena|ver|ve|ir|lleva|entra|vuelve|pasa|donde esta|donde estan|lee|leer|da|dame|cambiar', n: 'activa|activar|enciende|encender|pon|poner|usa|usar|muestra|cambia|cambiar|recibir', f: 'desactiva|desactivar|apaga|apagar|quita|quitar|oculta|ocultar|esconde|para|no', d: 'borra|borrar|elimina|eliminar|quita|vacia|vaciar|limpia', c: 'copia|copiar', p: 'comparte|compartir|envia|enviar|manda|mandar', m: 'haz|hacer|crea|crear|genera|prepara|da|dame', s: 'cambia|cambiar|pon|poner|elige|elegir|usa|usar|define|corrige|pasa', a: 'anade|anadir|agrega|agregar|registra|registrar|apunta|apuntar|crea|crear|anota|anotar|marca|nuevo|nueva', r: 'recupera|recuperar|restaura|restaurar|repon', l: 'descarga|descargar|instala|instalar|baja', k: 'comprueba|comprobar|verifica|prueba|probar|mira si|revisa', e: 'edita|editar|corrige|corregir|cambia|cambiar|modifica|modificar' },
  fr: { o: 'laisse voir|ouvre|ouvrir|montre|montrer|voir|va|aller|reviens|retourne|passe|emmene|ou est|ou sont|affiche|lis|donne|changer', n: 'active|activer|allume|mets|mettre|utilise|affiche|montre|recevoir', f: 'desactive|desactiver|eteins|enleve|enlever|masque|masquer|cache|cacher|arrete|arreter|pas', d: 'supprime|supprimer|efface|effacer|enleve|vide|vider', c: 'copie|copier', p: 'partage|partager|envoie|envoyer', m: 'fais|faire|cree|creer|genere|prepare|donne', s: 'change|changer|mets|mettre|choisis|choisir|utilise|passe|modifie|corrige', a: 'ajoute|ajouter|note|noter|enregistre|cree|creer|marque|nouveau|nouvelle|nouvel', r: 'recupere|recuperer|restaure|restaurer|retablis', l: 'telecharge|telecharger|installe|installer', k: 'verifie|verifier|teste|tester|essaie|controle|regarde si', e: 'modifie|modifier|corrige|corriger|change|changer|edite' }
};
// What a clause loses before it is compared: articles, "por favor", "quero", "hum". j: what joins two orders; no: what takes back the one before.
const VA_CUT = {
  pt: { s: 'o a os as um uma uns umas me mim lhe lho la lo de do da dos das em no na nos nas para pra pro pros ao à aos às este esta estes estas esse essa este aquele aquela meu minha meus minhas nosso nossa ja já agora entao ai aí ca lá podes pode podias consegues consegue poderias quero queria queriamos gostava gostaria preciso precisava vou app aplicacao hum hm hmm ah ahn eh uh olha olhe ok okay bem bom pronto pa tipo assim voce você outra-vez te ti né', j: 'e depois tambem', no: 'nao espera|nao|alias|ou melhor|quer dizer|quero dizer|digo|afinal|desculpa|enganei me|perdao|espera', off: 'esquece|deixa estar|nao e preciso|deixa la|esquece isso' },
  en: { s: 'the a an my our me us please to of for in at with this these now just can could you would i want need d like let lets s hey ok okay so um uh er erm app thanks then it like hmm er erm', j: 'and then also plus', no: 'no wait|no|sorry|i mean|actually|rather|wait|make that', off: 'never mind|forget it|cancel that|scrap that' },
  es: { s: 'el la los las un una unos unas me mi mis tu de del al a en para por favor porfa este esta ese esa ahora ya app aplicacion quiero quisiera necesito puedes podrias puede eh em mm pues vale oye mira bueno ok lo le con es se hum', j: 'y e despues luego tambien', no: 'no espera|no|perdon|mejor dicho|digo|quiero decir|espera', off: 'olvidalo|dejalo|no hace falta' },
  fr: { s: 'le la les l un une des du de d a au aux en dans sur pour moi me m mon ma mes notre s il vous te plait stp svp ce cette cet maintenant app application appli je j veux voudrais peux pourrais tu aimerais aimerai besoin ai euh heu ben bah alors ok bon merci on y est c hum genre', j: 'et puis ensuite aussi', no: 'non attends|non|pardon|plutot|je veux dire|enfin|attends', off: 'laisse tomber|oublie ca|pas la peine' }
};
const VA_GO = {
  pt: 'aumenta|aumentar|diminui|diminuir|reduz|avisa|avisar|lembra|lembrar|recua|recuar|avanca|avancar|anda|guarda|guardar|escurece|mantem|manter|deixa|deixar|repete|repetir|agenda|agendar|procura|procurar|atualiza|atualizar|sincroniza|sincronizar|convida|convidar|anula|anular|desfaz|desfazer|cancela|cancelar|continua|continuar|tenta|tentar|fecha|fechar|fala|falar|exporta|exportar|importa|importar|esquece|sou',
  en: 'increase|decrease|enlarge|remind|keep|let|repeat|book|schedule|search|look|find|update|sync|synchronize|synchronise|invite|undo|cancel|continue|try|close|speak|export|import|forget|store|save|mark|don t',
  es: 'aumenta|aumentar|agranda|reduce|avisa|avisame|recuerda|retrocede|avanza|guarda|guardar|manten|deja|repite|repetir|agenda|agendar|busca|buscar|actualiza|actualizar|sincroniza|sincronizar|invita|anula|anular|deshaz|deshacer|cancela|continua|intenta|cierra|habla|exporta|importa|olvida|pide|pedir|programa|soy',
  fr: 'agrandis|agrandir|augmente|diminue|reduis|previens|rappelle|recule|avance|garde|garder|laisse|repete|repeter|refais|cherche|chercher|synchronise|synchroniser|invite|annule|annuler|continue|essaie|ferme|parle|exporte|importe|oublie|prends|prendre|conserve|suis'
};
const VA_KIND = { pt: { nappy: 'fraldas?', breast: 'mamadas?|mama|peito', bottle: 'biberao|biberoes|mamadeira', sleep: 'sono|sesta|soneca', temp: 'temperatura|febre', med: 'medicamento|medicacao|remedio|toma|vitamina', note: 'notas?', pump: 'extracao(?: leite)?', tummy: 'brucos', growth: 'peso|medida', sym: 'sintoma', solid: 'sopa|solidos', '': 'registos?|registros?|entradas?|coisa' }, en: { nappy: 'nappy|nappies|diaper', breast: 'breastfeed|breast feed|feed|nursing', bottle: 'bottle', sleep: 'sleep|nap', temp: 'temperature', med: 'medicine|medication|dose', note: 'note', pump: 'pumping|pump', tummy: 'tummy time', growth: 'weight|measurement', sym: 'symptom', solid: 'solids|solid food', '': 'entry|record|one|log' }, es: { nappy: 'panal(?:es)?', breast: 'toma|pecho', bottle: 'biberon|mamadera', sleep: 'sueno|siesta', temp: 'temperatura|fiebre', med: 'medicamento|medicacion|medicina|remedio', note: 'nota', pump: 'extraccion(?: leche)?', tummy: 'boca abajo', growth: 'peso|medida', sym: 'sintoma', solid: 'solidos|comida', '': 'registro|entrada' }, fr: { nappy: 'couche', breast: 'tetee', bottle: 'biberon', sleep: 'sommeil|sieste', temp: 'temperature|fievre', med: 'medicament', note: 'note', pump: 'tirage|extraction', tummy: 'ventre', growth: 'poids|mesure', sym: 'symptome', solid: 'solides|repas', '': 'entree|enregistrement|note' } };
const VA_MON = { pt: 'janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro', en: 'january february march april may june july august september october november december', es: 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre', fr: 'janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre' };
let vaRowsMem = null; const VA_X = {};
function vaRows() {
  return vaRowsMem || (vaRowsMem = vaFill(VA_T).trim().split('\n').map(l => { const [k, how, via, name, ...p] = l.split('¦'), m = /^([^:=]+)(?::([^=]*))?(?:=(.*))?$/.exec(k); return { k, how, via: via ? via.split('>') : [], name, p, a: m[1], v: m[2], val: m[3] }; }));
}
const vaRow = k => vaRows().find(r => r.k === k);
const vaEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Names that are only known on this phone: who logs, the medicines.
function vaNames(o) {
  const F = L => L.filter(Boolean).map(x => [vaFlat(x), x]); const W = o.who || (typeof carers === 'function' ? carers() : ['Pai', 'Mãe']), M = o.meds || (typeof S === 'function' ? S().meds.filter(m => m.name).map(m => m.name) : []);
  const w = F(W), extra = { Pai: 'dad daddy papa papai', 'Mãe': 'mae mum mom mummy mama maman mamae' }; for (const n of W) for (const e of (extra[n] || '').split(' ').filter(Boolean)) w.push([e, n]); if (typeof tr === 'function') for (const n of W) w.push([vaFlat(tr(n)), n]);
  const m = F(M); for (const [f, x] of m.slice()) if (/^vitamina /.test(f)) m.push([f.replace(/^vitamina/, 'vitamin'), x], [f.replace(/^vitamina/, 'vitamine'), x]);
  return { w, m, own: new Set(W.map(vaFlat)) };
}
const vaFlat = s => vaFold(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/* The patterns of a language. Nothing is made ready before it is needed: a sentence only has made, once, the patterns that
   have room for every one of its words (vaRoom); "quando mamou?" makes none. */
// "abre a parte da família", "vai à página das consultas": the word between the verb and the name says nothing more
const VA_PART = 'parte|pagina|separador|zona|seccao|area|part|page|section|tab|seccion|pestana|partie|onglet|rubrique';
const VA_PLUS = { t: 'horas h am pm meia media', kg: 'quilos quilo kg kilos kilo gramas grama gramos grams grammes', cm: 'cm centimetros centimetres centimeters' };
function vaRegs(lc) { return VA_X[lc] || (VA_X[lc] = { L: vaRows().map((r, n) => ({ r, n, src: r.p[['pt', 'en', 'es', 'fr'].indexOf(lc)] })).filter(x => x.src), room: new Map(), key: '' }); }
const VA_SETS = {}, vaSets = lc => VA_SETS[lc] || (VA_SETS[lc] = { cut: new Set(VA_CUT[lc].s.split(' ').map(vaFold)), join: new Set(VA_CUT[lc].j.split(' ').map(vaFold)), drop: new RegExp('(?<![a-z0-9@{\\\\])((?:' + VA_CUT[lc].s.split(' ').map(vaFold).filter(w => /^[a-z]+$/.test(w)).join('|') + ') )(?![?*])', 'g'),
  go: new RegExp('^(?:' + Object.values(VA_V[lc]).join('|') + '|' + VA_GO[lc] + ')(?: |$)'), verbs: new RegExp('^(?:' + Object.values(VA_V[lc]).join('|') + ')(?= )'), corr: new RegExp('^(?:' + VA_CUT[lc].no + ')(?: |$)'), off: new RegExp('^(?:' + VA_CUT[lc].off + ')$') });
function vaReady(lc, N) { const X = vaRegs(lc), key = JSON.stringify([N.w, N.m]); if (X.key !== key) { X.key = key; X.N = N; X.names = new Set(N.w.concat(N.m).flatMap(x => x[0].split(' '))); X.room.clear(); for (const x of X.L) x.re = null; } return X; }
/* Which patterns have a place where this word can be: by its first two letters at the beginning of a word of the pattern, of a verb
   (@x) or of a gap ({k}). It may say yes to one that has not, never no to one that has. */
function vaRoom(X, lc, w) {
  let M = X.room.get(w); if (M) return M; const a = w[0], b = w[1] || '';
  const src = b ? `(?<![a-z0-9\\\\@{])(?:${a}${b}|${a}(?![a-z0-9])|${a}[a-z0-9]\\?|\\[[^\\]]*${a})` : `(?<![a-z0-9\\\\@{])(?:${a}|\\[[^\\]]*${a})`, own = new RegExp(src), V = VA_V[lc], G = ['x'];
  if (/^\d/.test(w)) G.push('n', 't', 'kg', 'cm', 'd'); if (X.names.has(w)) G.push('w', 'm'); if (Object.values(VA_KIND[lc]).some(k => own.test(k))) G.push('k'); if (own.test(VA_MON[lc])) G.push('d'); for (const g in VA_PLUS) if (own.test(VA_PLUS[g])) G.push(g);
  const m = Object.keys(V).filter(x => own.test(V[x]) || x === 'o' && own.test(VA_PART)).join(''); M = { all: null, re: new RegExp(src + (m ? `|@[${m}]` : '') + `|\\{(?:${G.join('|')})\\}`) }; if (X.room.size > 600) X.room.clear(); X.room.set(w, M); return M;
}
function vaMake(x, X, lc) {
  const V = VA_V[lc], N = X.N, cap = x.cap = [], kinds = () => Object.values(VA_KIND[lc]).join('|'), mon = () => VA_MON[lc].split(' ').join('|');
  const alt = L => L.length ? [...new Set(L.map(y => y[0]))].sort((a, b) => b.length - a.length).map(vaEsc).join('|') : '\\u0002';
  // a word that the sentence loses ("phone's", "j'ai") may be written in a pattern, and asks for nothing
  const s = x.src.replace(vaSets(lc).drop, '(?:$1)?').replace(/((?:(?<=^|[|:])\(\?:(?! )[^()]*\))|\(\?:@[a-z](?:\|@[a-z])*\)|@[a-z])\? /g, (m, g) => '(?:' + g + ' )?').replace(/@([a-z])/g, (m, y) => '(?:' + V[y] + ')' + (y === 'o' ? `(?: (?:${VA_PART}))?` : ''))
    .replace(/ \{x\}$/, '{x}').replace(/\{([a-z]+)\}/g, (m, y) => { cap.push(y); return y === 'n' ? '(\\d+(?:[.,]\\d+)?)' : y === 'x' ? '(?: (.+))' : y === 'k' ? `(${kinds()})` : y === 't' ? '(\\d{1,2}(?:[:h]\\d\\d)?(?: (?:meia|media|30|15|45))?)(?: (?:horas?|h|am|pm))?' : y === 'kg' ? '(\\d+(?:[.,]\\d+)?(?: (?:quilos?|kg|kilos?))?(?: \\d{1,3})?)(?: (?:gramas?|gramos?|grams?|grammes?|quilos?|kg|kilos?))?' : y === 'cm' ? '(\\d+(?:[.,]\\d+)?)(?: (?:cm|centimetros?|centimetres?|centimeters?))?' : y === 'd' ? `(\\d{1,2} (?:${mon()})(?: \\d{4})?|(?:${mon()}) \\d{1,2}(?: \\d{4})?)` : `(${alt(N[y])})`; });
  return x.re = new RegExp('^(?:' + s + ')$');
}
const VA_PLEASE = / (se faz favor|faz favor|por favor|por favor|porfa|s il (?:vous|te) plait)(?= )/g;
// The words of a sentence, those that count, with the numbers in figures.
function vaCut(text, lc) {
  const { cut, join: J } = vaSets(lc), D = (typeof NLU_NUM === 'object' && NLU_NUM[lc] || { w: {} }).w, K = [];
  for (const m of String(text).matchAll(/\d+(?:[:.,h]\d+)?|\p{L}[\p{L}\p{M}]*|\.{2,}|[.,;:!?…]/gu)) {
    const sep = /^[.,;:!?…]/.test(m[0]), f = sep ? m[0][0] : vaFold(m[0]), low = m[0].toLowerCase(); let n = !sep && D[f] != null && !(/^(?:um|uma|un|una|une|one|a|an)$/.test(f)) ? D[f] : null; if (n === 'x100') n = 100;
    K.push({ f: n != null ? String(n) : f, i: m.index, j: m.index + m[0].length, sep, join: !sep && J.has(f) && low !== 'é', cut: !sep && n == null && cut.has(f) && low !== 'dá' || low === 'é', num: n != null });
  }
  for (const m of (' ' + K.map(k => k.f).join(' ') + ' ').matchAll(VA_PLEASE)) { const a = m.index ? (' ' + K.map(k => k.f).join(' ') + ' ').slice(1, m.index + 1).split(' ').length - 1 : 0; for (let q = 0; q < m[1].split(' ').length; q++) K[a + q].cut = true; }
  // a word said twice in a row ("abre abre o diário") is said once
  for (let k = K.length - 1; k > 0; k--) if (!K[k].sep && !K[k].num && K[k].f === K[k - 1].f) K[k - 1].cut = true, K[k - 1].join = false;
  for (let k = 0; k + 1 < K.length; k++) if (K[k].num && +K[k].f >= 20 && +K[k].f % 10 === 0) { const q = K[k + 1].join ? k + 2 : k + 1; if (K[q] && K[q].num && +K[q].f < (+K[k].f >= 100 ? 100 : 10)) { K[k].f = String(+K[k].f + +K[q].f); K[k].j = K[q].j; K.splice(k + 1, q - k); k--; } }
  return K;
}
/* The orders in a text, in order: [{ k, a, v, val, x, i, j }]. o: { lc, who, meds }. A verb serves the next one too ("liga o modo simples e
   as mãos livres"); "não, …" puts right the one before; "esquece" takes it back. rest: what is no order, for the records. */
function vaParse(text, o) {
  o = o || {}; const lc = o.lc || vaLc(); text = String(text || '').normalize('NFC'); const out = []; if (!text.trim() || text.length > 4000) { out.rest = text; return out; }
  const K = vaCut(text, lc), N = vaNames(o), X = vaReady(lc, N), n = K.length, start = k => !k || K[k - 1].sep || K[k - 1].join || K[k - 1].cut && start(k - 1), end = k => k >= n || K[k].sep || K[k].join;
  // the words of a name ("vitamin D") are never lost, nor do they end a clause
  for (const [f] of N.w.concat(N.m)) { const T = f.split(' '); if (T.length > 1 || f.length > 2) for (let k = 0; k + T.length <= n; k++) if (T.every((t, q) => K[k + q].f === t)) for (let q = 0; q < T.length; q++) K[k + q].cut = K[k + q].join = false; }
  const words = (i, j) => { const w = []; for (let k = i; k < j; k++) if (!K[k].sep && !K[k].join && (!K[k].cut)) w.push(K[k].f); return w.join(' '); };
  const full = (i, j) => { const w = []; for (let k = i; k < j; k++) if (!K[k].sep) w.push(K[k].f); return w.join(' '); };
  // what is only the name of a thing, with no verb, is not an order by itself in three cases: a colour, a day, a boy or a girl told of
  // ("está roxo", "bom dia"), a name spoken to ("mamou, mãe"), and "que fazer?", that is a call for help. The others are weak: see the end
  const { go, verbs, corr, off } = vaSets(lc), weak = w => !go.test(w), IS = /^(?:e|it|i|c|je|es|soy|he|she)$/;
  // a name alone is somebody being spoken to; "é a Mãe" says who it is
  const bare = (c, w, i, j) => {
    // "troca de mama" is of the breast; who logs is "mamã". And an order about a name that was not found is none
    if (c && /^(?:setme|setshift)$/.test(c.a) && lc !== 'en' && !N.own.has('mama')) for (let q = i; q < j; q++) if (/^mama$/i.test(text.slice(K[q].i, K[q].j))) return null;
    if (c && c.bad) return null;
    // "já não tem tosse" says it is over; "não tem tosse" only tells how it is, and "a tosse já passou?" asks
    if (c && c.a === 'syend' && (/^(?:nao|no|(?:(?:he|she|baby) )?does(?:n t| not)) /.test(w) && !/ (?:ja|ya|mais|mas|more|anymore|longer) /.test(' ' + full(i, j) + ' ') || K.slice(i, j + 1).some(k => k.f === '?'))) return null;
    // "corrige a noite, adormeceu às dez", "muda o dia": the night of the diary, not the look of the app ("muda para noite" is)
    if (c && c.a === 'settheme' && /^(?!(?:tema|modo|theme|mode|ecra|tela|pantalla|ecran) )\S+ (?:noite|dia|night|day|noche|nuit|jour)$/.test(w) && !/ (?:para|pra|to|a|en|em|on|tema|modo) /.test(full(i, j).replace(/ [ao] (?=noite|dia)/, ' ').replace(/ (?=(?:noche|nuit|jour)$)/, ' '))) return null;
    if (!c || !weak(w) && !/^(?:a|an|the|o|os|um|uma|el|la|un|una|le|les|une)$/.test(K[i].f)) return c; const raw = full(i, j); // ("a record" is no "record")
    let i1 = i; while (i1 < j - 1 && /^(?:agora|ja|now|ahora|maintenant|entao|olha|ok)$/.test(K[i1].f)) i1++;
    // told of how something is ("o céu está estrelado", "it's night"): the look of the app is not changed
    if (/^(?:setcor|settheme)$/.test(c.a) && / (?:esta|estao|estava|ta|e|is|are|was|s|es|est|estan|era|fait|ficou|fica) /.test(' ' + raw + ' ')) return null;
    if (/^(?:setme|setsex)$/.test(c.a) && !/ /.test(w) && !IS.test(K[i1].f) || /^(?:setcor|settheme)$/.test(c.a) && !/ /.test(w)) return null;
    if (c.a === 'about' && /(?:fazer|do|hacer|faire)$/.test(w) && !/\b(?:podes|pode|consegues|consegue|sabes|puedes|puede|sabe|peux|peut|can you|can it|app|aplicacao)\b/.test(raw)) return null;
    c.weak = true; return c;
  };
  const hit = (w, i, j) => { if (!w) return null; let L = null; for (const q of new Set(w.split(' '))) { const M = vaRoom(X, lc, q); L = L ? L.filter(x => M.re.test(x.src)) : M.all || (M.all = X.L.filter(x => M.re.test(x.src))); if (!L.length) return null; } for (const x of L) { const m = (x.re || vaMake(x, X, lc)).exec(w); if (m) return bare(vaMade(x, m, N, lc, (w) => { let k = j, q = w.split(' ').length; while (q && k > i) { k--; if (!K[k].sep && !K[k].join && !K[k].cut) q--; } while (k > i && K[k - 1].cut && !K[k - 1].sep) k--; return text.slice(K[k].i, K[j - 1].j); }), w, i, j); } return null; };
  let verb = '', last = -1;
  for (let k = 0; k < n;) {
    if (K[k].sep || K[k].join || !start(k)) { k++; continue; }
    const ends = []; for (let j = k + 1; j <= n && ends.length < 4 && j - k <= 24; j++) if (end(j)) ends.push(j); let got = null, e = -1, fix = false, i0 = k;
    // "não, …": the clause after it, with the verb of the one before, takes its place
    if (out.length && last >= k - 2) {
      for (const j of ends) if (off.test(full(k, j))) { out.pop(); got = 'off'; e = j; break; }
      if (!got) { const m = corr.exec(full(k, Math.min(n, k + 5)) + ' '); if (m) { let c = m[0].trim().split(' ').length; i0 = k + c; while (i0 < n && (K[i0].sep || K[i0].join)) i0++; fix = i0 < n; if (!fix) i0 = k; } }
    }
    if (got === 'off') { k = e; last = e; continue; }
    const E = fix ? [] : ends; if (fix) for (let j = i0 + 1; j <= n && E.length < 4 && j - i0 <= 24; j++) if (end(j)) E.push(j);
    for (const j of E.slice().reverse()) { const w = words(i0, j), c = paraOff(w, i0, j) || hit(w, i0, j) || verb && !verbs.test(w + ' ') && hit(verb + ' ' + w, i0, j); if (c) { got = c; e = j; const v = verbs.exec(w + ' '); if (v) verb = v[0]; break; } }
    if (!got) { k = ends.length ? ends[0] : n; continue; }
    got.i = K[i0].i; got.j = K[e - 1].j; got.text = text.slice(got.i, got.j); if (fix) { const p = out.pop(); got.i = p.i; } out.push(got); k = e; last = e;
  }
  // "para as cópias": the word that is mostly a preposition, when it is the first and the verb
  function paraOff(w, i, j) { return lc === 'pt' && K[i].f === 'para' ? hit('para ' + w, i, j) : null; }
  // inside a longer talk only what has the verb of an order is one ("ontem", "listen", "é o pai"); and "e ontem?" goes on with a question
  if (out.some(c => c.weak)) { const left = () => vaRest(text, out.map(c => ({ a: c.i, b: c.j })), lc).replace(/[^\p{L}\p{N}]/gu, ''), first = K.find(k => !k.sep); if (left() || first && first.join) for (let q = out.length - 1; q >= 0; q--) if (out[q].weak) out.splice(q, 1); }
  out.rest = out.length ? vaRest(text, out.map(c => ({ a: c.i, b: c.j })), lc) : text; return out;
}
function vaMade(x, m, N, lc, said) {
  const c = { k: x.r.k, a: x.r.a, v: x.r.v, val: x.r.val, how: x.r.how };
  const caps = m.slice(1), vals = {}; x.cap.forEach((n, i) => { if (caps[i] != null && vals[n] == null) vals[n] = caps[i]; });
  if (vals.w != null) { const w = N.w.find(z => z[0] === vals.w); c.v = w && w[1]; if (!w) c.bad = 1; } if (vals.m != null) { const w = N.m.find(z => z[0] === vals.m); c.med = w && w[1]; if (c.a === 'given') c.v = c.med; if (!w) c.bad = 1; }
  if (vals.k != null) for (const k in VA_KIND[lc]) if (new RegExp('^(?:' + VA_KIND[lc][k] + ')$').test(vals.k)) { c.kind = k; break; }
  if (vals.n != null) c.val = vals.n.replace(',', '.'); if (vals.cm != null) c.val = vals.cm.replace(',', '.');
  if (vals.kg != null) { const q = /^(\d+(?:[.,]\d+)?)(?:[^\d]+)?(\d{1,3})?$/.exec(vals.kg); let v = q ? parseFloat(q[1].replace(',', '.')) : 0; if (q && q[2]) v += +q[2] / (q[2].length === 3 ? 1000 : q[2].length === 2 ? 100 : 10); if (v > 200) v /= 1000; c.val = String(Math.round(v * 1000) / 1000); }
  if (vals.t != null) { const q = /^(\d{1,2})(?:[:h](\d\d))?(?: (\S+))?$/.exec(vals.t), mi = q[2] ? +q[2] : q[3] ? /^m/.test(q[3]) ? 30 : +q[3] : 0; c.val = +q[1] < 24 && mi < 60 ? String(q[1]).padStart(2, '0') + ':' + String(mi).padStart(2, '0') : null; }
  if (vals.d != null) { const M = VA_MON[lc].split(' '), w = vals.d.split(' '), mo = M.findIndex(z => w.includes(z)), nums = w.filter(z => /^\d+$/.test(z)).map(Number), now = new Date(); let y = nums[1] || now.getFullYear(); if (!nums[1] && new Date(y, mo, nums[0]) > now) y--; const d = new Date(y, mo, nums[0]); c.val = d.getMonth() === mo ? [y, String(mo + 1).padStart(2, '0'), String(nums[0]).padStart(2, '0')].join('-') : null; }
  if (vals.x != null) c.x = said(vals.x); if (c.a === 'campo' && c.x && c.val == null) { const n = c.x.replace(/^(?:(?:para|pra|por|to|as|al?|o|el|la|le|en|à) )+/i, '').replace(/[.!?]+$/, ''); c.val = n.charAt(0).toUpperCase() + n.slice(1); } return c;
}
// ----- doing it: the same button as the finger -----
const vaSeen = el => !!el && !el.disabled && (el.checkVisibility ? el.checkVisibility({ checkVisibilityCSS: true }) : el.offsetParent !== null);
const vaOpen = () => document.body.classList.contains('open'), vaRoot = () => vaOpen() ? $('#sheet') : document;
const vaWait = ms => new Promise(k => setTimeout(k, ms));
function vaFind(c) {
  const R = vaRoot(), q = s => { try { return [...R.querySelectorAll(s)].filter(e => vaSeen(e) && (R !== document || !e.closest('#sheet'))); /* (a closed sheet keeps what it had) */ } catch (e) { return []; } };
  if (c.a === 'campo') { const [x, y] = String(c.v).split('.'), id = c.v === 'select-one' ? '[data-lc2="lang"]' : x === 'med' ? `[data-m="${y}"]` : `[data-s="${c.v}"],[data-lc="${c.v}"],[data-dev="${c.v}"],#${CSS.escape(c.v)},[data-c="${c.v}"]`; let L = [...R.querySelectorAll(id)].filter(e => vaSeen(e) || vaSeen(e.closest('label'))); if (x === 'med' && c.med) { const m = S().meds.find(z => z.name === c.med); L = L.filter(e => m && e.dataset.mid === m.id); } return L[0] || (c.v === 'import' ? R.querySelector('input[type=file]') : c.v === 'cal' ? R.querySelector('[data-s="cal"]') : null); }
  const L = q(`[data-a="${c.a}"]`); return (c.v != null ? L.find(e => (e.dataset.v || '') === c.v) : null) || (c.v == null || VA_ANYV.test(c.a) ? L[0] : null) || null;
}
const VA_ANYV = /^(?:famcopy|sharecopy|sharesend|sharedel|bkread|backupask|svget|svnew|svnow|svone|babydel|babygo|voskget|voskdel|voskstop|voskwant|lrndel|askex|bag|askalertseen|msopen)$/;
// These need the button itself, with what is around it; the others do the same from anywhere.
const VA_BTN = /^(?:askspeak|askmore|handok|askalertseen|bklater|joinretry|pjtry|askadd|askmiss|msopen|msnew|askex|bag|babygo|btcount|sum(?:copy|share|go)|micprobe|micdl|mictest|micxreset|voskstop|voskwant|svback|smk)$/;
const vaStub = c => { const b = document.createElement('button'); b.dataset.a = c.a; if (c.v != null) b.dataset.v = c.v; if (c.a === 'setflag') b.dataset.k = 'simple'; return b; };
const vaUi = () => ({ nav: [tab, hsub, sub, asub, msub, viewDay, growthTab, guideTopic, typeof grP !== 'undefined' ? grP : 0, typeof grOff !== 'undefined' ? grOff : 0], ls: ['theme', 'size', 'simple', 'dawn', 'deep', 'handsFree', 'askAlerts', 'askNew', 'awake', 'me', 'milk', 'calm', 'see'].map(k => [k, LS.get(k, null)]), cor: typeof thNow === 'function' ? thNow() : '', me, s: JSON.parse(JSON.stringify(S())), y: scrollY });
let VU = null, VQ = null; // VU: what the last order changed and can be put back; VQ: an order waiting for "sim"
function vaPutBack(u) {
  const n = vaUi(); [tab, hsub, sub, asub, msub, viewDay, growthTab, guideTopic] = u.nav; if (typeof grP !== 'undefined' && u.nav[8]) { grP = u.nav[8]; grOff = u.nav[9]; if (typeof grReset === 'function') grReset(); }
  u.ls.forEach(([k, v], i) => { if (JSON.stringify(v) !== JSON.stringify(n.ls[i][1])) { if (v === null) { try { LS.del ? LS.del(k) : LS.set(k, k === 'size' ? '' : k === 'theme' ? 'auto' : k === 'askAlerts' || k === 'askNew' || k === 'deep' ? true : false); } catch (e) { } } else LS.set(k, v); } });
  if (u.cor && n.cor !== u.cor) thSet(u.cor); me = u.me; const d = {}; for (const k of new Set([...Object.keys(u.s), ...Object.keys(n.s)])) if (JSON.stringify(u.s[k]) !== JSON.stringify(n.s[k])) d[k] = u.s[k]; if (Object.keys(d).length) setS(d, true);
  document.body.classList.remove('open'); applyTheme(); render(true); scrollTo(0, u.y || 0);
}
const vaChanged = (a, b) => JSON.stringify([a.nav, a.ls, a.cor, a.me, a.s]) !== JSON.stringify([b.nav, b.ls, b.cor, b.me, b.s]);
const vaTitle = c => c.v && /^(?:setme|setshift)$/.test(c.a) ? c.v : c.med && c.a === 'given' ? c.med : tr((vaRow(c.k) || {}).name || c.a);
function vaMsg(t, undo) { const el = $('#toast'); el.innerHTML = `<span data-t>${esc(t)}</span>` + (undo ? '<button data-a="vaback">Anular</button>' : ''); trDom(el); el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), undo ? 7000 : 5000); return t; }
// Asks before doing it, on a sheet of its own; "sim" and "não" are heard there too.
function vaAskFirst(c) { return new Promise(res => { VQ = { c, res }; const v = c.val != null && c.val !== '1' && c.val !== '0' ? ': ' + c.val : c.a === 'campo' && c.val === '0' ? ': ' + tr('Desligar') : ''; openSheet(`<h3>${esc(vaTitle(c) + v)}<button class="btn sm" data-a="vano">Fechar</button></h3><p data-t>${esc(tx('Ouvi: «{a}». Faço isto?', { a: c.text || '' }))}</p><div class="row" style="flex-wrap:wrap"><button class="btn pri" data-a="vayes">Sim, faz</button><button class="btn" data-a="vano">Não</button></div>`); const w = setInterval(() => { if (VQ && VQ.res === res && !($('#sheet [data-a="vayes"]') && vaOpen())) { VQ = null; res(false); } if (!VQ || VQ.res !== res) clearInterval(w); }, 400); }); }
function vaPoint(el) { // the phone only lets a finger do it: the button is shown and said
  el.scrollIntoView({ block: 'center' }); const box = el.closest('label') || el, was = box.style.outline; box.style.outline = '3px solid var(--action)'; box.style.outlineOffset = '3px'; setTimeout(() => { box.style.outline = was; box.style.outlineOffset = ''; }, 12e3); try { el.focus({ preventScroll: true }); } catch (e) { }
}
async function vaPath(c) {
  const R = vaRow(c.k); if (!R || !R.via.length || vaFind(c)) return; document.body.classList.remove('open');
  const my = vaBusy; for (const s of R.via) {
    if (vaBusy !== my) return;
    const [a, v] = s.split(':'), t = { k: s, a, v }; if (a === 'msub') A.tab({ v: 'more' }); const b = /^(?:tab|sub|hsub|msub|asub)$/.test(a) ? null : vaFind(t);
    if (vaRow(s) && vaRow(s).via.length && !b && !/^(?:tab|msub)$/.test(a)) await vaPath({ ...t });
    const el = /^(?:tab|sub|hsub|msub|asub)$/.test(a) ? null : vaFind(t) || await vaSoon(t, 800); if (el) el.click(); else if (typeof A[a] === 'function') try { await A[a](vaStub(t).dataset, vaStub(t)); } catch (e) { } await vaWait(30);
  }
}
async function vaSoon(c, ms) { for (let i = 0; i * 60 < ms; i++) { const el = vaFind(c); if (el) return el; await vaWait(60); } return null; }
function vaField(c, el) {
  if (el.type === 'checkbox') { const on = c.val !== '0'; if (el.checked === on) return 'same'; el.checked = on; } else if (c.val == null) return 'open'; else { if (el.tagName === 'SELECT' && ![...el.options].some(o => o.value === c.val)) return 'open'; el.value = c.v === 'carers' && el.value.trim() ? el.value.trim() + ', ' + c.val : /^(?:bw|bl)$/.test(c.v) ? nShow(+c.val) : el.dataset.num != null && typeof nShow === 'function' ? nShow(+c.val) : c.val; }
  el.dispatchEvent(new Event('change', { bubbles: true })); return 'ok';
}
// What a tap alone does not say: which record, what was undone.
const VA_DO = {
  remnew(c) { remNew({ ...(c.d || {}), ...(c.d ? { heard: c.text } : {}) }); return ''; },
  undo() {
    const t = $('#toast.on [data-a="undo"], #toast.on [data-a="vaundo"], #toast.on [data-a="lgundo"], #toast.on [data-a="vaback"]'); if (t) { t.click(); return ''; }
    if (VT && VT.did.some(d => d.ok && !d.undone && !d.quiet) && Date.now() - VT.t0 < 6e5) { EXTRA_ACTIONS.vaundo({}); return ''; } if (VU) { const u = VU; VU = null; vaPutBack(u); return tr('Anulado'); }
    const L = LS.get('lgLast', []).filter(id => { const r = recs.get(id); return r && !r.x && Date.now() - r.u < 6e5; }); if (L.length) { EXTRA_ACTIONS.lgundo(); return ''; }
    const z = VA_DO.last(); return z && Date.now() - z.u < 6e5 ? VA_DO.delask({}) : tr('Não há nada para anular.');
  },
  lgundo() { return VA_DO.undo(); },
  last(kind) { const ok = r => !kind ? true : kind === 'bottle' || kind === 'breast' || kind === 'solid' ? r.k === 'feed' && r.m === kind : r.k === kind; return [...recs.values()].filter(r => !r.x && r.ts && EVENT_KINDS.includes(r.k) && ok(r) && r.ts <= Date.now() + 6e4).sort((a, b) => b.ts - a.ts)[0]; },
  edit(c) { const r = VA_DO.last(c.kind); if (!r) return tr('Não há nenhum registo desses.'); A.edit(Object.assign(vaStub({ a: 'edit' }).dataset, { id: r.id })); return ''; },
  delask(c) { const m = VA_DO.edit(c); if (m) return m; const b = $('#sheet [data-a="delask"]'); if (b) b.click(); return ''; },
  // "a tosse já passou": the newest one that is still there. One with other symptoms in it ends with all of them: that is said, and asked
  async syend(c) {
    const L = vaSyAll(c); if (!L.length) return tr('Não há nenhum sintoma desses por terminar.'); const said = vaSyIn(c.text, vaLc()), val = L.map(saText).join(', ');
    if (L.some(r => r.sy.some(x => !said.includes(x)))) { if (!await vaAskFirst({ ...c, val })) return tr('Não mudei nada.'); document.body.classList.remove('open'); }
    for (const r of L) EXTRA_ACTIONS.syend({ id: r.id }); if (L.length === 1) return '';
    // more than one record: "Anular" puts all of them back
    LS.set('lgLast', L.map(r => r.id)); const el = $('#toast'); el.innerHTML = `<span data-t>${esc(tx('Já passou: {a}', { a: val }))}</span><button data-a="lgundo">Anular</button>`; if (typeof trDom === 'function') trDom(el); return '';
  },
  // with the name that was said already written; who said it is never guessed
  async sgopen(c) {
    await vaPath(c); const lc = vaLc(), add = new RegExp('^(?:' + VA_V[lc].a + ')(?= )').test(vaCut(c.text, lc).filter(k => !k.cut && !k.sep).map(k => k.f).join(' ')), card = $('#sg'); if (!add || c.x == null && /\b(?:alergias|allergies)\b/.test(vaFlat(c.text))) { if (card) card.scrollIntoView({ block: 'start' }); return card ? null : tr('Agora não dá.'); }
    EXTRA_ACTIONS.sgopen({ v: '' }); const n = vaSgName(c), el = $('#sg-t'); if (n && el) el.value = n; return '';
  },
  async sgdel(c) {
    const L = sgList(), n = vaFlat(vaSgName(c)), hit = n ? L.filter(x => { const t = vaFlat(x.t); return t === n || (' ' + t + ' ').includes(' ' + n + ' ') || (' ' + n + ' ').includes(' ' + t + ' '); }) : L; if (!L.length || n && !hit.length) return tr('Não está na lista das alergias e doenças.');
    if (hit.length === 1) { EXTRA_ACTIONS.sgdel({ v: hit[0].id }); return ''; } await vaPath(c); const card = $('#sg'); if (card) card.scrollIntoView({ block: 'start' }); return tr('Há mais do que uma: toca na que queres apagar.');
  },
  tuhdel(c) { const min = tuF.seg.length < 3; if (!min && c.i0 != null) tuF.seg.splice(c.i0, 1); tuHorSheet(true); return min ? tr('O horário precisa de pelo menos duas mudanças.') : ''; },
  async pahide(c) { await vaPath(c); const B = [...document.querySelectorAll('[data-a]')].filter(b => b.dataset.a === c.a && vaSeen(b)); if (B.length === 1) { B[0].click(); return ''; } if (B.length) { vaPoint(B[0]); return tr('Há mais do que um telemóvel: toca no que já não se usa.'); } return tr('Não há nenhum telemóvel para tirar da lista.'); },
  dawn(c) { const off = new RegExp('^(?:' + VA_V[vaLc()].f + ')(?= )').test(vaFold(c.text || '').trim()), on = !!LS.get('dawn', false); if (off !== on && c.text) return tr(on ? 'O ecrã de madrugada já está aberto.' : 'O ecrã de madrugada já está fechado.'); A.dawn(); return null; }
};
// The newest open record of each symptom that was said, without repeating one
const vaSyAll = c => { const L = list('sym').filter(saIsOpen).sort((a, b) => b.ts - a.ts); return [...new Set(vaSyIn(c.text, vaLc()).map(x => L.find(r => r.sy.includes(x))).filter(Boolean))]; };
const vaSyOpen = c => vaSyAll(c)[0] || null;
// the name in "adiciona uma alergia ao ovo", "remove the egg allergy"
function vaSgName(c) {
  let n = String(c.x || '').trim(); if (!n && vaLc() === 'en') { const m = /([\p{L}'’]+) (?:allergy|intolerance)\b/iu.exec(c.text); if (m && !/^(?:an?|the|new|my|his|her|this|that|add|log|record|write|make|note|delete|remove|erase|clear)$/i.test(m[1])) n = m[1]; }
  n = n.replace(/^(?:(?:à|ao|às|aos|a|o|as|os|al|el|la|los|las|to|the|aux?|les?|l|de|do|da|del|du|des|d)(?: |['’]))+/i, '').replace(/ (?:da|de la|from the|de) list[ae]?$/i, '').replace(/[.!?,;]+$/, '').trim(); return n.charAt(0).toUpperCase() + n.slice(1);
}
/* "Tira o segundo turno": which one, before it is asked; what is already on the open sheet is kept. '' when there is none to take out.
   Nothing is saved until "Guardar o horário". */
function vaTurnAsk(c) {
  if (typeof tuHorSheet !== 'function') return ''; if ($('#sheet [data-tuh]') && vaOpen()) tuHorRead(); else tuHorSheet();
  const lc = vaLc(), t = vaFlat(c.text), n = VA_NTH[lc].findIndex(x => new RegExp('(?:^| )(?:' + x + ')(?: |$)').test(t)), L = tuF.seg, i = c.i0 != null ? c.i0 : n === 5 || n < 0 ? L.length - 1 : n;
  if (L.length > 2 && !L[i]) { vaMsg(tr('Essa mudança não existe.')); return ''; } if (L[i]) { c.i0 = i; c.val = L[i].filter(Boolean).join(' '); } return true;
}
/* The hours, said to their sheet: "o Pai a partir das 21", "o segundo é a Mãe". The one with that hour, or the first with nobody; true when it was that. */
function vaTurn(text) {
  const lc = vaLc(), N = vaNames({}), t = ' ' + vaFlat(text).replace(/(\d) (\d\d)(?= |$)/g, '$1:$2') + ' ', D = NLU_NUM[lc].w, w = N.w.filter(x => t.includes(' ' + x[0] + ' ')); if (new Set(w.map(x => x[1])).size !== 1) return false;
  let h = null; for (const x of t.trim().split(' ')) { const m = /^(\d{1,2})(?::(\d\d)|h(\d\d)?)?$/.exec(x), v = m ? +m[1] : typeof D[x] === 'number' && !/^(?:um|uma|un|una|une|one|a|an)$/.test(x) ? D[x] : /^(?:meia noite|midnight|medianoche|minuit)$/.test(x) ? 0 : null; if (v != null && v < 24 && h == null) h = [v, m ? +(m[2] || m[3] || 0) : 0]; } if (/ (?:meia noite|midnight|medianoche|minuit) /.test(t)) h = [0, 0];
  if (h && h[0] < 12 && / (?:noite|tarde|pm|noche|soir|night|evening) /.test(t) && !/ (?:madrugada|manha|am) /.test(t)) h[0] += 12; if (h && h[1] > 59) return false;
  tuHorRead(); const L = tuF.seg, hm2 = h && String(h[0]).padStart(2, '0') + ':' + String(h[1]).padStart(2, '0'), nth = VA_NTH[lc].findIndex(x => new RegExp(' (?:' + x.replace(/^\d\|/, '') + ') ').test(t)); let i = nth === 5 ? L.length - 1 : nth; if (i < 0 && h) i = L.findIndex(x => x[0] === hm2); if (i < 0) i = L.findIndex(x => !x[1]); if (i < 0 || !L[i]) { vaMsg(tr('Diz qual: «o segundo é a Mãe».')); return true; }
  if (hm2) L[i][0] = hm2; L[i][1] = w[0][1]; tuHorSheet(true); vaMsg(L[i].filter(Boolean).join(' ')); return true;
}
/* One order. Says how it went: '' when the app itself says or shows it. */
async function vaRun(c) {
  const R = vaRow(c.k) || { how: 'l', via: [], name: c.a }; if (DEMO && DEMO_OFF.has(c.a)) return vaMsg(tr('Não disponível na demonstração')); if (!me) return tr('Diz primeiro quem está a registar.');
  if (VIEWER() && !VIEW_OK.has(c.a)) return vaMsg(tr('Este telemóvel está em modo Só ver.')); const was = vaUi(), n0 = recs.size, hor = c.a === 'tuhdel' && vaTurnAsk(c); if (hor === '') return '';
  if (c.ask || R.how === 'C' || R.how === 'c' && (c.a === 'given' || c.a === 'campo' && c.val != null)) { if (!await vaAskFirst(c)) { if (hor) tuHorSheet(true); return vaMsg(tr('Não mudei nada.')); } document.body.classList.remove('open'); }
  if (c.a === 'given') { lgSubmit(({ pt: 'dei ', en: 'gave ', es: 'le di ', fr: "j'ai donné " })[vaLc()] + c.v + (c.more ? ', ' + c.more : ''), !!c.more); return ''; } /* (more: read as something heard, so that a dose said is never filled in) */ // (the sheet of the medicines, with its own confirmation)
  if (/^[wcC]$/.test(R.how) && VA_DO.hasOwnProperty(c.a)) { const m = await VA_DO[c.a](c); if (m != null) return m ? vaMsg(m) : ''; }
  else {
    const my = vaBusy, old = () => vaBusy !== my; /* (another order was said meanwhile: this one is left) */ await vaPath(c); if (old()) return ''; let el = vaFind(c); if (!el && R.via.length) el = await vaSoon(c, 1200); if (old()) return ''; const no = () => vaMsg(tx('Agora não dá: {a}', { a: '«' + String(c.text || vaTitle(c)).trim() + '»' }));
    if (c.a === 'addq') { const i = $('#qtext'); if (!i || !c.x) return no(); i.value = c.x; A.addq(); return vaMsg(tr('Pergunta guardada para a consulta')); }
    if (c.a === 'campo') { if (!el) return no(); const r = R.how === 'd' ? 'open' : vaField(c, el); if (r === 'open') { vaPoint(el); return vaMsg(R.how === 'd' ? tx('Toca em «{a}»: isto só se faz com o dedo.', { a: vaTitle(c) }) : tx('Escreve aqui: {a}', { a: vaTitle(c) })); } if (r === 'same') return vaMsg(tx('Já estava assim: {a}', { a: vaTitle(c) })); await vaWait(30); }
    else if (R.how === 'd') { if (!el) return no(); vaPoint(el); return vaMsg(tx('Toca em «{a}»: isto só se faz com o dedo.', { a: (el.textContent || '').trim().slice(0, 40) || vaTitle(c) })); }
    else if (el) el.click(); else if (/^[cC]$/.test(R.how) && !/^(?:q|famask|demo|updnow|unsync)$/.test(c.a) || VA_BTN.test(c.a) || typeof A[c.a] !== 'function') return no(); else try { const b = vaStub(c); await A[c.a](b.dataset, b); } catch (e) { return no(); }
    await vaWait(60);
  }
  const now = vaUi(); if (vaChanged(was, now)) VU = was; if (vaOpen()) return ''; const t = $('#toast'); if (t.classList.contains('on') && t.querySelector('button')) return ''; if (recs.size !== n0 && !vaChanged(was, now)) return '';
  const v = c.a === 'campo' && c.val === '0' ? ' · ' + tr('Desativado') : c.a === 'campo' && c.val === '1' ? ' · ' + tr('Ativado') : c.a === 'campo' && c.val != null ? ' · ' + c.val : ''; return vaMsg(vaTitle(c) + v, vaChanged(was, now));
}
// The orders one after the other: one that opens a sheet is finished, or closed, before the next one; the records are read last.
let vaBusy = null;
async function vaQueue(L, rest, voice, talk) {
  if (rest && L.length === 1 && L[0].a === 'given') { L[0].more = rest; rest = ''; } // "… como dada, 4 gotas": what else was said goes to the same sheet; the dose is still asked there
  vaLeave(); const my = vaBusy = {}; let m = ''; vaLeft = rest || null; for (let i = 0; i < L.length; i++) { try { m = await vaRun(L[i]); } catch (e) { micLog('error', 'ordem: ' + e.message); m = vaMsg(tr('Não consegui fazer isso.')); } if (vaBusy !== my) return; if (vaOpen() && (i < L.length - 1 || rest)) { vaFoot(voice, true); while (vaOpen()) { await vaWait(200); if (vaBusy !== my) return; } } }
  vaBusy = null; vaLeft = null; if (rest) return (talk ? lgTalk : lgSubmit)(rest, voice); vaFoot(voice, false, m);
}
// After an order: the sheet can be answered by voice; with "Mãos livres" it is read and the answer is listened to at once.
function vaFoot(voice, more, m) {
  const sh = $('#sheet'); if (vaOpen() && voice && !cvRun && !sh.querySelector('.mic,[data-a="vafala"],[data-a="vamic"],[data-a="vfmic"],[data-a="lgwmic"],[data-a="cvstop"]')) sh.insertAdjacentHTML('beforeend', `<button class="btn wide" style="margin-top:.8rem" data-a="vafala">${esc(tr('Responder a falar'))}</button>`);
  if (!voice || !LS.get('handsFree', false) || cvRun || VA_NOLOOP) return; const h = vaOpen() && sh.querySelector('h3'), say = m || (typeof remAloud === 'function' && sh.querySelector('[data-a="remsave"]') ? remAloud() : '') || (h ? h.firstChild.textContent : ''); (say ? lgSay(say) : Promise.resolve()).then(() => { if (micCur || cvRun) return; if (vaOpen()) EXTRA_ACTIONS.vafala(); else micStart({ btn: $('#lbar .mic'), quiet: true, onEnd(t) { if (t && t.trim()) lgSubmit(t, true); } }); });
}
let VA_NOLOOP = false; // (tests)
/* From lgSubmit, lgTalk and the assistant. true: there were orders and this file goes on with them, and with the rest. */
function vaOrders(text, o) {
  if (!vaTableOn()) return false; const L = vaParse(text); if (!L.length) return false;
  if (L.some(c => c.a === 'syend' && (typeof saIsOpen !== 'function' || !vaSyOpen(c)))) return false; // (nothing to end: it is written down, as always)
  if (L.some(c => /^sg/.test(c.a) && c.x && nluParse(c.x, null, { vocab: {} }).intent === 'alarm')) return false;
  // a sign of alarm said with it comes first and alone; and "apaga a última fralda" already has its own sheet (corrigir.js)
  if (L.rest && typeof nluParse === 'function' && nluParse(L.rest, null, { vocab: {} }).intent === 'alarm') return false; if (L.every(c => /^(?:delask|edit)$/.test(c.a)) && typeof scOpen === 'function') { let s = false; try { s = scOpen(text, !!(o && o.voice)); } catch (e) { } if (s) return true; }
  // one word heard and nothing else ("hoje", "mais"): a baby crying is sometimes read like that. It is asked, and not done
  if (o && o.voice && L.length === 1 && L[0].weak && !/\S\s+\S/.test(text.trim())) L[0].ask = 1;
  if (vaAsked(text, L)) return false;
  // "já não tem febre nem tosse": the fever has no button that ends it, and is written down as it was said
  for (const c of L) if (c.a === 'syend' && vaFold(c.text).includes(VA_FEV[vaLc()][0])) L.rest = [L.rest, VA_FEV[vaLc()][1]].filter(Boolean).join('. ');
  micLog('ordem', L.map(c => c.k).join(' '));
  // "sou o pai, dei-lhe a vitamina às nove": who logs is changed at once, and what happened goes on in the same step. It waits for nothing
  let m = ''; while (L.length && L[0].a === 'setme' && !L[0].ask && !VIEWER()) { const c = L.shift(), was = vaUi(); A.setme({ v: c.v }); if (vaChanged(was, vaUi())) VU = was; m = vaMsg(vaTitle(c), me !== was.me); }
  const voice = !!(o && o.voice), talk = !!(o && o.talk); if (!L.length) { vaBusy = null; vaLeave(); if (L.rest) (talk ? lgTalk : lgSubmit)(L.rest, voice); else vaFoot(voice, false, m); return true; }
  vaQueue(L, L.rest, voice, talk); return true;
}
/* "Resumo da semana", "mostra as consultas": the assistant answers it with what is logged, as always. Only an order that shows the
   same records gives way, and only when the question leaves no doubt; "abre as consultas" opens the page. */
function vaAsked(text, L) {
  if (L.rest || !L.every(c => /^(?:summary|sub:(?:appts|stash|growth)|bag)(?::|$)/.test(c.k)) || typeof lgRoute !== 'function' || lgRoute(text) !== 'ask') return false;
  const P = nluParse(text, null, { vocab: {}, meds: askMedNames() }); return P.conf >= 0.9 && !/^(?:clarify|unknown|chat|help|log|alarm|guide)$/.test(P.intent);
}
/* What was told together with orders and waits for them (a sheet they opened, to be closed) is never lost: when something else is
   said meanwhile, or an order fails, it goes back to the box and is said. */
let vaLeft = null;
function vaLeave() { const t = vaLeft; vaLeft = null; if (!t) return; const el = $('#lgin'); if (el) el.value = el.value && el.value !== t ? el.value + '. ' + t : t; vaMsg(tx('Falta registar: «{a}». Está na caixa de escrever.', { a: t })); }
const vaTableOn = () => !!me && typeof A === 'object' && typeof NLU_NUM === 'object';
// ----- what is said to an open sheet -----
const VA_YES = ['vayes', 'remsave', 'del', 'delgo', 'scok', 'mdyes', 'mdok', 'lgsave', 'btsave', 'save', 'tsave', 'babydelok', 'famnew', 'famdeleteok', 'famyes', 'askforgetok', 'recdelok', 'gdelok', 'gsaveok', 'ggetok', 'viewleaveok', 'ghstayok', 'ghmovego', 'joinok', 'linkjoin', 'backupdo', 'msswap', 'mskeep', 'msfix', 'lgeditok', 'hjwokeok', 'tmendat', 'tmwoke', 'askact', 'viewjoin', 'recgetok', 'recsaveok', 'bksame', 'impsame', 'tugo', 'tuhsave', 'fosave', 'sgsave', 'sgdelok', 'msfgo', 'tusend'], VA_NO = ['vano', 'msfno', 'delno', 'mdno', 'msasis', 'famno', 'hjwokeno', 'bkcancel', 'impcancel', 'mddrop', 'close', 'tuback', 'folha'];
const vaLabel = e => vaFlat(e.getAttribute('aria-label') || '') ? [vaFlat(e.getAttribute('aria-label') || ''), vaFlat(e.textContent)] : [vaFlat(e.textContent)];
const VA_NTH = { pt: ['1|primeir[oa]', '2|segund[oa]', '3|terceir[oa]', '4|quart[oa]', '5|quint[oa]', 'ultim[oa]'], en: ['1|first|first one', '2|second|second one', '3|third|third one', '4|fourth|fourth one', '5|fifth|fifth one', 'last|last one'], es: ['1|primer[oa]?', '2|segund[oa]', '3|tercer[oa]?', '4|cuart[oa]', '5|quint[oa]', 'ultim[oa]'], fr: ['1|premiere?', '2|deuxieme|seconde?', '3|troisieme', '4|quatrieme', '5|cinquieme', 'derniere?'] };
const VA_TAP = { pt: 'carrega|carregar|toca|tocar|clica|clicar|escolhe|seleciona|aperta', en: 'tap|press|click|choose|select|hit', es: 'pulsa|pulsar|toca|tocar|haz clic|elige|selecciona|dale', fr: 'appuie|appuyer|touche|clique|choisis|selectionne' };
// The button whose name was said: the whole name, or its words in order at the start when only one button begins like that.
function vaNamed(text, lc) {
  const strip = s => { const K = vaCut(s, lc).filter(k => !k.sep); return (K.some(k => !k.cut && !k.join) ? K.filter(k => !k.cut && !k.join) : K).map(k => k.f).join(' '); }, tap = new RegExp('^(?:' + VA_TAP[lc] + ')(?: |$)'), t0 = strip(vaFlat(text)), t = t0.replace(tap, '').trim(); if (!t) return null;
  const B = [...vaRoot().querySelectorAll('[data-a], label.tog, input[type=submit]')].filter(vaSeen).filter(e => !/^(?:vafala|vfmic|lgmic|vamic)$/.test(e.dataset.a || '')), N = B.map(e => vaLabel(e).map(strip).filter(Boolean)); let i = N.findIndex(L => L.includes(t)); if (i < 0 && t.length >= 4) { const M = N.map((L, k) => L.some(l => l.startsWith(t + ' ')) ? k : -1).filter(k => k >= 0); if (M.length === 1) i = M[0]; } return i < 0 ? null : B[i];
}
// The phone only shares or copies with a finger just on the screen: when it was not, that is said, and nobody waits for what does not come
function vaFinger(b) { const u = navigator.userActivation; if (!/^(?:tusend|tucopy)$/.test(b.dataset.a || '') || !u || u.isActive) return false; vaPoint(b); vaMsg(tx('Toca em «{a}»: isto só se faz com o dedo.', { a: b.textContent.trim().slice(0, 40) })); return true; }
function vaHearSheet(text) {
  text = String(text || '').trim(); if (!text) return; const lc = vaLc(); if (lgTox(text, { voice: true })) return;
  if (mdCur && mdCur.bottle != null && $('#sheet .mdbig')) { const L = mdMilkOr(), a = qtSaid(text, L); if (a) return EXTRA_ACTIONS[a === 'milk' ? 'mdno' : a === 'none' ? 'mdskip' : 'mdyes']({ v: a[0] === 'm' && a !== 'milk' ? L[+a.slice(1)] : '' }); toast($('#sheet .mdbig').textContent); return; } // (two ways out: "sim" is no answer)
  if (VT && VT.qs.length && $('#valive') && !$('#sheet [data-a="lgsave"]')) return vaHear(text); if (typeof lgW !== 'undefined' && lgW && lgW.cur && $('#sheet [data-a="lgwskip"]')) return lgwHear(text);
  if (vaFirst(text)) return; const yn = lgYesNo(text), draftOn = !!$('#sheet [data-a="lgsave"]'), only = /^\S+(?: \S+){0,3}$/.test(text); if ($('#sheet [data-tuh]') && vaTurn(text)) return vaFoot(true); const named = vaNamed(text, lc); if (named) { if (named.dataset.a === 'tuhdel') return vaQueue([{ k: 'tuhdel', a: 'tuhdel', how: 'C', text }], '', true); if (vaFinger(named)) return; (named.matches('label.tog') ? named.querySelector('input') : named).click(); return vaFoot(true); }
  const pick = L => { for (const a of L) { const b = [...$('#sheet').querySelectorAll(`[data-a="${a}"]`)].filter(vaSeen); if (b.length) return b[0]; } return null; };
  // a list of records or choices: "o segundo", "tira o segundo", "corrige o último", or "sim" when there is only one
  const said = vaCut(text, lc).filter(k => !k.sep && !k.cut && !k.join).map(k => k.f).join(' '), dm = new RegExp('^(?:' + VA_V[lc].d + ') ').exec(said), em = !dm && new RegExp('^(?:' + VA_V[lc].e + '|' + VA_TAP[lc] + ') ').exec(said), what = said.slice((dm || em || [''])[0].length).replace(/ (?:regist\w*|registros?|entry|entries|entrees?|one)$/, '');
  const list = [...$('#sheet').querySelectorAll(dm ? '[data-a="lgdel"]' : '[data-a="edit"], [data-a="scalt"], [data-a="lgedit"]')].filter(vaSeen), nth = list.length ? VA_NTH[lc].findIndex(x => new RegExp('^(?:' + x + ')$').test(what)) : -1, one = nth >= 0 ? list[nth === 5 ? list.length - 1 : nth] : yn && only && list.length === 1 && list[0].dataset.a !== 'lgedit' && !pick(VA_YES) ? list[0] : null;
  if (one) { one.click(); return setTimeout(() => vaFoot(true), 120); }
  if (yn != null && only) { const b = pick(yn ? VA_YES : VA_NO) || (yn ? (x => x.length === 1 ? x[0] : null)([...$('#sheet').querySelectorAll('.btn.pri')].filter(vaSeen)) : null); if (b) { if (vaFinger(b)) return; b.click(); return setTimeout(() => vaFoot(true), 120); } }
  if (draftOn && typeof vfAnswer === 'function' && vfAnswer(text)) return; const L = vaParse(text);
  if (L.length) { if (draftOn && lgDraft.length) return vaMsg(tr('Primeiro guarda ou fecha o que está aberto.')); if (!(vaOpen() && vaFind(L[0]))) document.body.classList.remove('open'); /* ("lê a resposta": it is on the sheet that is open) */ return vaQueue(L, L.rest, true); }
  vaMsg(tx('Não percebi: «{a}»', { a: text })); vaFoot(true);
}
if (typeof EXTRA_ACTIONS === 'object') Object.assign(EXTRA_ACTIONS, {
  vayes() { const q = VQ; VQ = null; if (q) q.res(true); }, vano() { const q = VQ; VQ = null; document.body.classList.remove('open'); if (q) q.res(false); },
  vaback() { const u = VU; VU = null; $('#toast').classList.remove('on'); if (u) { vaPutBack(u); toast('Anulado'); } },
  vafala() { micStart({ btn: $('#sheet [data-a="vafala"]'), quiet: true, onEnd(t) { if (t && t.trim() && vaOpen()) vaHearSheet(t); else if (t && t.trim()) lgSubmit(t, true); } }); }
});
if (typeof module === 'object' && module.exports) module.exports = { vaEnd, vaRead, vaShow, vaRest, vaFold, VA_W, vaParse, vaRows, vaCut };
// Made while nobody is touching the app, a small piece in each pause, so that the first question or sentence does not wait for it
if (typeof requestIdleCallback === 'function') addEventListener('load', () => {
  const lc = vaLc(), q = VA_WARM[lc], F = [() => vaSets(lc), () => vaRegs(lc), () => vaMay('x', lc), () => vaMayRun('x', lc), () => vaParse(q[0]), () => vaRead(q[1], { lc, run: [] })];
  const go = d => { do { try { F.shift()(); } catch (e) { } } while (F.length && d.timeRemaining() > 10); if (F.length) requestIdleCallback(go); }; requestIdleCallback(go);
});
const VA_WARM = { pt: ['quando mamou?', 'quando começou o cronómetro?'], en: ['when did she feed?', 'when did the timer start?'], es: ['¿cuándo comió?', '¿cuándo empezó el cronómetro?'], fr: ['quand a-t-il mangé ?', 'quand a commencé le chrono ?'] };
