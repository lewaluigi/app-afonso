'use strict';
// Os sinais de alarme da lista da app, em frases inventadas. id: o sinal; g: risco de vida, mostra o aviso grande; d: maneiras de o dizer
// (a primeira é a mais simples); est: as palavras do sinal que se dizem depois de «está», para as pôr em lista com outras queixas.
const S = (o, L) => Object.assign(L, o);
exports.E = { pt: ' e ', 'pt-BR': ' e ', en: ' and ', es: ' y ', fr: ' et ' };
exports.FIM = { pt: ['o que faço', 'o que é que eu faço'], 'pt-BR': ['o que eu faço', 'o que devo fazer'], en: ['what do I do', 'what should I do'], es: ['qué hago', 'qué debo hacer'], fr: ["qu'est-ce que je fais", 'que faire'] };
const PT = [
  { id: 'mole', g: 1, est: ['mole', 'prostrado'], d: ['está mole', 'está muito mole', 'está mesmo muito mole', 'mole e quente', 'está todo mole', 'o bebé está muito quente e mole', 'anda muito mole', 'sinto-o muito mole', 'está tão mole', 'está assim um bocado mole', 'muito mole está ele'] },
  { id: 'cor', g: 1, est: ['roxo', 'azul'], d: ['ficou roxo', 'ficou muito roxo', 'está com os lábios muito azuis', 'tem os lábios roxos', 'os lábios estão mesmo muito roxos', 'a boca está a ficar muito azul', 'lábios azuis', 'tem a cara muito cinzenta'] },
  { id: 'respirar', g: 1, d: ['respira mal', 'está a respirar muito mal', 'respira com muita dificuldade', 'tem muita dificuldade em respirar', 'custa-lhe muito respirar', 'tem muita falta de ar', 'não está a conseguir respirar', 'não respira bem', 'está com muita dificuldade a respirar', 'faz muito esforço para respirar'] },
  { id: 'pausas', g: 1, d: ['faz pausas na respiração', 'geme a respirar', 'está a gemer muito a respirar', 'deixa de respirar por uns segundos'] },
  { id: 'acordar', g: 1, d: ['não acorda', 'é muito difícil de acordar', 'está difícil de acordar', 'não consigo acordá-lo', 'custa muito a acordar', 'está muito sonolento e não acorda'] },
  { id: 'reagir', g: 1, d: ['não reage', 'quase não reage', 'não reage a nada', 'está inconsciente', 'desmaiou', 'não responde aos estímulos'] },
  { id: 'convulsao', g: 1, d: ['teve uma convulsão', 'está com convulsões', 'está a ter uma convulsão muito forte', 'teve convulsões'] },
  { id: 'engasgo', g: 1, d: ['engasgou-se', 'engasgou-se muito', 'está muito engasgado', 'está a sufocar'] },
  { id: 'sonolento', d: ['está muito sonolento', 'está mesmo muito sonolento', 'muito sonolento', 'está sonolento demais'] },
  { id: 'choro', d: ['tem o choro muito fraco', 'está com um choro muito agudo', 'o choro está muito fraco', 'chora muito fraco'] },
  { id: 'recusa', d: ['não quer mamar nada', 'recusa mamar', 'recusa todas as mamadas', 'recusa-se a comer', 'recusa o leite todo'] },
  { id: 'xixi', d: ['não faz xixi há 12 horas', 'não molha a fralda desde ontem', 'tem muito menos fraldas com xixi'] },
  { id: 'vomitos', d: ['vomita tudo', 'vomitou verde', 'vomitou um verde muito escuro', 'o vómito é muito verde', 'vomitou muito sangue', 'vomitou com muito sangue', 'está sempre a vomitar', 'tem vómitos repetidos'] },
  { id: 'sangue', d: ['tem sangue nas fezes', 'tem muito sangue nas fezes', 'cocó com sangue', 'o cocó tem muito sangue', 'cocó com muito sangue', 'as fezes estão muito pretas', 'o cocó está todo branco'] },
  { id: 'moleirinha', d: ['tem a moleirinha afundada', 'a moleirinha está muito funda', 'está com a moleirinha muito saliente', 'moleirinha inchada'] },
  { id: 'manchas', d: ['tem manchas que não desaparecem', 'tem muitas manchas que não desaparecem ao carregar', 'as manchas não desaparecem'] },
  { id: 'amarelo', d: ['a pele está cada vez mais amarela', 'está muito amarelo', 'tem os olhos muito amarelos', 'os olhos e a pele estão amarelos'] },
  { id: 'febre', d: ['tem febre', 'tem muita febre', 'está com muita febre', 'está com febre muito alta', 'está com 39 de febre', 'está muito quente com 39', 'está a arder em febre'] },
  { id: 'queda', d: ['caiu da cama', 'caiu da cama e chora muito', 'bateu com a cabeça', 'bateu com muita força com a cabeça', 'deu uma grande queda'] }
];
const BRF = f => f.replace(/\bo bebé\b/g, 'o neném').replace(/está a respirar/g, 'está respirando').replace(/está a gemer muito a respirar/g, 'está gemendo muito ao respirar').replace(/geme a respirar/g, 'geme ao respirar').replace(/está a conseguir/g, 'está conseguindo').replace(/está a ficar/g, 'está ficando').replace(/está a sufocar/g, 'está sufocando').replace(/está a ter/g, 'está tendo').replace(/está a arder/g, 'está ardendo').replace(/está sempre a vomitar/g, 'está vomitando direto').replace(/custa-lhe muito respirar/g, 'custa muito para respirar').replace(/engasgou-se/g, 'engasgou').replace(/acordá-lo/g, 'acordar ele').replace(/bateu com a cabeça/g, 'bateu a cabeça').replace(/bateu com muita força com a cabeça/g, 'bateu a cabeça com muita força').replace(/recusa-se a comer/g, 'se recusa a comer').replace(/sinto-o muito mole/g, 'sinto ele muito mole').replace(/vómito/g, 'vômito').replace(/dificuldade a respirar/g, 'dificuldade para respirar').replace(/ao carregar/g, 'quando aperto').replace(/cocó/g, 'cocô').replace(/^está todo mole$/, 'tá todo molinho');
const PTO = { esta: 'está ', muito: 'muito ', est: ['quente', 'pálido', 'rabugento'], queixa: ['tem tosse', 'está muito quente'] };
exports.SINAIS = { pt: S(PTO, PT), 'pt-BR': S({ ...PTO, est: ['quente', 'pálido', 'enjoado'] }, PT.map(s => ({ ...s, d: s.d.map(BRF) }))),
  en: S({ esta: "he's ", muito: 'very ', est: ['hot', 'pale', 'fussy'], queixa: ['he has a cough', 'he is very hot'] }, [
    { id: 'mole', g: 1, est: ['floppy', 'limp'], d: ['he is floppy', 'he is very floppy', "he's really floppy", 'very floppy and hot', 'the baby is very hot and floppy', 'he feels very floppy', 'she seems so limp', 'he is a bit floppy'] },
    { id: 'cor', g: 1, est: ['blue'], d: ['he turned blue', 'his lips are very blue', 'he has really blue lips', 'blue lips', 'his lips look a very dark purple', 'her face is all grey'] },
    { id: 'respirar', g: 1, d: ['he is breathing badly', 'he is breathing very badly', 'he is having a lot of trouble breathing', 'he is really struggling to breathe', "he can't breathe properly", 'he has a lot of difficulty breathing', 'he is not breathing well', 'he is breathing very fast'] },
    { id: 'pausas', g: 1, d: ['he keeps pausing his breathing', 'he is grunting when he breathes', 'he stops breathing for a few seconds'] },
    { id: 'acordar', g: 1, d: ["he won't wake up", 'he is very hard to wake', 'he is really difficult to wake up', "I can't wake him", 'he is very sleepy and will not wake up'] },
    { id: 'reagir', g: 1, d: ['he is not responding', 'he is barely responding', 'he is unresponsive', 'he is unconscious', 'he fainted'] },
    { id: 'convulsao', g: 1, d: ['he had a seizure', 'he is having a very strong seizure', 'he is having seizures'] },
    { id: 'engasgo', g: 1, d: ['he is choking', 'he is choking a lot', 'he choked'] },
    { id: 'sonolento', d: ['he is very sleepy', 'he is really very sleepy', 'very drowsy'] },
    { id: 'choro', d: ['his cry is very weak', 'he has a very high-pitched cry', 'very weak cry'] },
    { id: 'recusa', d: ['he refuses to feed', 'he is refusing all feeds', "he won't feed at all"] },
    { id: 'xixi', d: ['no wet nappy for 12 hours', 'he has far fewer wet nappies', 'he has not had a wet nappy since yesterday'] },
    { id: 'vomitos', d: ['he keeps vomiting', 'he vomited green', 'his vomit is very green', 'he vomited a lot of blood', 'vomiting with a lot of blood', 'he vomits everything'] },
    { id: 'sangue', d: ['there is blood in his poo', 'there is a lot of blood in his poo', 'poo with a lot of blood', 'his poo is very black', 'his stool is white'] },
    { id: 'moleirinha', d: ['his soft spot is sunken', 'his soft spot is very sunken', 'he has a very bulging soft spot', 'bulging fontanelle'] },
    { id: 'manchas', d: ['he has a rash that does not fade', 'he has a very red rash that does not fade', "the spots don't fade when pressed"] },
    { id: 'amarelo', d: ['his skin is getting more yellow', 'he is very yellow', 'his eyes are very yellow'] },
    { id: 'febre', d: ['he has a fever', 'he has a very high fever', 'he is very hot with 39', 'he is burning up', 'he has a really bad fever'] },
    { id: 'queda', d: ['he fell off the bed', 'he fell off the bed and is crying a lot', 'he hit his head', 'he hit his head very hard'] }
  ]),
  es: S({ esta: 'está ', muito: 'muy ', est: ['caliente', 'pálido', 'irritable'], queixa: ['tiene tos', 'está muy caliente'] }, [
    { id: 'mole', g: 1, est: ['flácido', 'blando'], d: ['está flácido', 'está muy flácido', 'está muy blando', 'muy flácido y caliente', 'el bebé está muy caliente y flácido', 'lo noto muy flojo', 'está todo flojito', 'está muy decaído'] },
    { id: 'cor', g: 1, est: ['morado', 'azul'], d: ['se puso morado', 'se puso muy morado', 'tiene los labios muy azules', 'los labios están muy morados', 'labios azules', 'tiene la cara muy gris'] },
    { id: 'respirar', g: 1, d: ['respira mal', 'respira muy mal', 'respira con mucha dificultad', 'tiene mucha dificultad para respirar', 'le cuesta mucho respirar', 'le falta mucho el aire', 'no respira bien', 'está respirando muy mal'] },
    { id: 'pausas', g: 1, d: ['hace pausas al respirar', 'gime al respirar', 'deja de respirar unos segundos'] },
    { id: 'acordar', g: 1, d: ['no se despierta', 'es muy difícil despertarlo', 'cuesta mucho despertarlo', 'no puedo despertarlo'] },
    { id: 'reagir', g: 1, d: ['no reacciona', 'casi no reacciona', 'está inconsciente', 'se desmayó', 'no responde'] },
    { id: 'convulsao', g: 1, d: ['tuvo una convulsión', 'tiene convulsiones muy fuertes', 'está convulsionando'] },
    { id: 'engasgo', g: 1, d: ['se atragantó', 'se atragantó mucho', 'se está ahogando'] },
    { id: 'sonolento', d: ['está muy somnoliento', 'está muy adormilado', 'muy somnoliento'] },
    { id: 'choro', d: ['tiene el llanto muy débil', 'tiene un llanto muy agudo', 'llora muy débil'] },
    { id: 'recusa', d: ['rechaza todas las tomas', 'no quiere comer nada', 'se niega a mamar'] },
    { id: 'xixi', d: ['no hace pis desde ayer', 'no moja el pañal desde hace 12 horas', 'moja muchos menos pañales'] },
    { id: 'vomitos', d: ['vomita todo', 'vomitó verde', 'el vómito es muy verde', 'vomitó mucha sangre', 'vomitó con mucha sangre', 'no para de vomitar'] },
    { id: 'sangue', d: ['tiene sangre en las heces', 'tiene mucha sangre en las heces', 'caca con mucha sangre', 'las heces son muy negras', 'la caca es blanca'] },
    { id: 'moleirinha', d: ['tiene la fontanela hundida', 'la fontanela está muy hundida', 'fontanela muy abultada'] },
    { id: 'manchas', d: ['tiene manchas que no desaparecen', 'tiene muchas manchas que no desaparecen al presionar', 'las manchas no desaparecen'] },
    { id: 'amarelo', d: ['la piel está cada vez más amarilla', 'está muy amarillo', 'tiene los ojos muy amarillos'] },
    { id: 'febre', d: ['tiene fiebre', 'tiene mucha fiebre', 'tiene la fiebre muy alta', 'está muy caliente con 39', 'está ardiendo de fiebre'] },
    { id: 'queda', d: ['se cayó de la cama', 'se cayó de la cama y llora mucho', 'se golpeó la cabeza', 'se golpeó muy fuerte la cabeza'] }
  ]),
  fr: S({ esta: 'il est ', muito: 'très ', est: ['chaud', 'pâle', 'grognon'], queixa: ['il tousse', 'il est très chaud'] }, [
    { id: 'mole', g: 1, est: ['mou', 'tout mou'], d: ['il est tout mou', 'il est très mou', 'il est vraiment très mou', 'très mou et chaud', 'le bébé est très chaud et tout mou', 'elle est toute molle', 'je le trouve très mou'] },
    { id: 'cor', g: 1, est: ['bleu', 'violet'], d: ['il est devenu bleu', 'il est devenu très bleu', 'il a les lèvres très bleues', 'ses lèvres sont très violettes', 'lèvres bleues', 'il a le visage tout gris'] },
    { id: 'respirar', g: 1, d: ['il respire mal', 'il respire très mal', 'il a beaucoup de mal à respirer', 'il a de grosses difficultés à respirer', 'il respire très difficilement', "il n'arrive pas à bien respirer", 'il ne respire pas bien'] },
    { id: 'pausas', g: 1, d: ['il fait des pauses en respirant', 'il gémit en respirant', "il s'arrête de respirer quelques secondes"] },
    { id: 'acordar', g: 1, d: ['il ne se réveille pas', 'il est très difficile à réveiller', "je n'arrive pas à le réveiller", 'il ne se réveille vraiment pas'] },
    { id: 'reagir', g: 1, d: ['il ne réagit pas', 'il ne réagit presque plus', 'il est inconscient', "il s'est évanoui", 'il ne répond plus'] },
    { id: 'convulsao', g: 1, d: ['il a eu une convulsion', 'il a de très fortes convulsions', 'il convulse'] },
    { id: 'engasgo', g: 1, d: ["il s'étouffe", "il s'étouffe beaucoup", "il s'est étouffé"] },
    { id: 'sonolento', d: ['il est très somnolent', 'il est vraiment très somnolent', 'très endormi et somnolent'] },
    { id: 'choro', d: ['son cri est très faible', 'il a un cri très aigu', 'il pleure très faiblement'] },
    { id: 'recusa', d: ['il refuse de téter', 'il refuse tous les biberons', 'il ne veut rien manger'] },
    { id: 'xixi', d: ['il ne fait plus pipi depuis hier', 'il ne mouille plus ses couches', 'il a beaucoup moins de couches mouillées'] },
    { id: 'vomitos', d: ['il vomit tout', 'il a vomi vert', 'son vomi est très vert', 'il a vomi beaucoup de sang', "il n'arrête pas de vomir"] },
    { id: 'sangue', d: ['il a du sang dans les selles', 'il a beaucoup de sang dans les selles', 'caca avec beaucoup de sang', 'ses selles sont très noires', 'ses selles sont blanches'] },
    { id: 'moleirinha', d: ['il a la fontanelle creusée', 'la fontanelle est très creusée', 'fontanelle très bombée'] },
    { id: 'manchas', d: ['il a des taches qui ne disparaissent pas', "il a beaucoup de taches qui ne s'effacent pas", 'les taches ne disparaissent pas'] },
    { id: 'amarelo', d: ['sa peau est de plus en plus jaune', 'il est très jaune', 'il a les yeux très jaunes'] },
    { id: 'febre', d: ['il a de la fièvre', 'il a beaucoup de fièvre', 'il a une fièvre très élevée', 'il est très chaud avec 39', 'il est brûlant de fièvre'] },
    { id: 'queda', d: ['il est tombé du lit', 'il est tombé du lit et pleure beaucoup', "il s'est cogné la tête", "il s'est cogné très fort la tête"] }
  ]) };
// («~»: escrito, «azul» sozinho já mostra o aviso desde antes, e não se mexeu nisso; em conversa não mostra)
exports.NORMAL = {
  pt: ['o cocó está muito mole', 'cocó amarelo e muito mole às 10', 'a banana está muito mole', 'está muito calmo e feliz', 'hoje está muito cansado e quer colo', 'mamou muito bem às 10', 'dormiu muito', 'bebeu 120 ml muito depressa', '~o body azul está muito apertado', 'a fralda estava muito cheia e amarela', 'cocó muito amarelo', 'o leite está muito quente', '~a água está muito quente e azul', 'o quarto está muito quente', 'a sopa está muito mole e quente', 'já não tem febre', 'não tem febre', 'acordou muito bem-disposto', 'chorou muito às 3', 'cocó verde e muito mole às 9'],
  'pt-BR': ['o cocô está muito mole', 'cocô amarelo e muito mole às 10', 'está muito calmo e feliz', 'mamou muito bem às 10', 'dormiu muito', 'o leite está muito quente', 'o quarto está muito quente', 'a sopa está muito mole e quente', 'não tem febre', 'chorou muito às 3'],
  en: ['the poo is very soft', 'yellow and very runny poo at 10', 'he is very calm and happy', 'he is very tired today', 'he fed very well at 10', 'he slept a lot', 'the milk is very hot', 'the room is very hot', 'the soup is very hot and soft', '~his blue vest is very tight', 'he has no fever', 'he cried a lot at 3'],
  es: ['la caca está muy blanda', 'caca amarilla y muy blanda a las 10', 'está muy tranquilo y feliz', 'mamó muy bien a las 10', 'durmió mucho', 'la leche está muy caliente', 'la habitación está muy caliente', 'el plátano está muy blando', 'no tiene fiebre', 'lloró mucho a las 3'],
  fr: ['le caca est très mou', 'caca jaune et très mou à 10h', 'il est très calme et content', 'il a très bien tété à 10h', 'il a beaucoup dormi', 'le lait est très chaud', 'la chambre est très chaude', 'la banane est très molle', "il n'a pas de fièvre", 'il a beaucoup pleuré à 3h']
};

// (ronda 10) os mesmos sinais por outras palavras: cada um é risco de vida, escrito e em conversa, só e com «o que faço?»; e o que não é
exports.MAIS = {
 "pt": [
  "continua muito mole",
  "acordou muito mole",
  "bebeu 90 ml e continua muito mole",
  "veio da creche muito mole",
  "tem estado muito mole",
  "vejo-o muito mole",
  "tem o corpo muito mole",
  "os braços estão moles",
  "a bebé muito quente e muito mole está",
  "muito mole hoje",
  "bebé mole",
  "chegou a casa todo mole",
  "está ofegante",
  "respira ofegante",
  "a respiração está muito acelerada",
  "está com a respiração muito rápida",
  "tem a respiração muito difícil",
  "as costelas afundam quando respira",
  "a barriga afunda quando respira",
  "está a tremer muito e revirou os olhos",
  "ficou com os olhos revirados",
  "está muito pálido e sem reação",
  "com muita dificuldade respira ele",
  "respirar custa-lhe muito",
  "está desacordado",
  "está muito cansado a respirar",
  "não consigo acordar a bebé",
  "está cinza",
  "os lábios estão roxinhos"
 ],
 "pt-BR": [
  "tá ofegante",
  "a respiração tá muito rápida",
  "tá com os lábios roxinhos",
  "tá com a barriga afundando quando respira",
  "acordou muito mole",
  "tenho achado ele muito mole",
  "ele continua molinho",
  "o neném tá muito mole e quente",
  "virou e revirou os olhos"
 ],
 "en": [
  "he passed out",
  "he had a fit",
  "she is gasping for air",
  "she is short of breath",
  "he does not respond when I call him",
  "he doesnt respond",
  "she can barely breathe",
  "she is bluish around the mouth",
  "I cant wake him",
  "he isnt breathing",
  "he cant breathe properly",
  "he wont wake up",
  "his ribs suck in when he breathes",
  "his eyes rolled back",
  "he is lifeless",
  "very fast breathing",
  "he is still very floppy",
  "he came home from nursery really floppy",
  "his body is limp",
  "I could not get him to wake up"
 ],
 "es": [
  "no consigo despertarla",
  "no logro despertarlo",
  "no hay manera de despertarla",
  "está jadeando",
  "se le hunden las costillas al respirar",
  "está temblando mucho y puso los ojos en blanco",
  "está gris",
  "se está poniendo muy azul",
  "la respiración es muy rápida",
  "sigue muy flojo",
  "se despertó muy flojo",
  "tiene el cuerpo muy flojo",
  "no se mueve"
 ],
 "fr": [
  "je ne peux pas la réveiller",
  "je n'arrive plus à le réveiller",
  "sa respiration est très rapide",
  "il est tout gris",
  "ses côtes se creusent quand il respire",
  "il tremble beaucoup et ses yeux se révulsent",
  "il est inanimé",
  "il est très essoufflé",
  "il ne bouge plus",
  "il reste très mou",
  "il s'est réveillé très mou"
 ]
};
// (o verificador 11: um sítio, a posição, quem o conta ou o que estava a fazer nunca calam o aviso)
const ONDE = {
  pt: ['na cama está muito mole', 'ele no sofá está muito mole', 'na cama não reage', 'a dormir na cama não reage', 'na cama ficou roxo', 'na cama ficou azul', 'no sofá ficou roxo', 'de barriga para baixo não reage', 'deitado de barriga para baixo está roxo', 'a mãe diz que ele está muito mole', 'a avó diz que está muito mole', 'a mãe acha que ele está roxo', 'a mãe viu-o muito mole', 'está na cama muito mole', 'está ao colo da mãe muito mole', 'de olhos fechados, muito mole', 'fralda seca e muito mole', 'a fralda está seca e ele muito mole', 'fez cocó às 12 está muito mole', 'mudei a fralda está muito mole', 'no banho ficou muito mole', 'depois do banho ficou muito mole', 'no carro ficou muito mole', 'bebeu 90 ml de leite às 10 está muito mole', 'no banho não reage', 'no carro ficou roxo', 'a beber leite ficou azul', 'caiu do sofá não reage', 'caiu da cama ficou mole'],
  'pt-BR': ['na cama tá muito mole', 'na cama ficou roxo', 'de barriga pra baixo não reage', 'a mãe acha que ele tá muito mole', 'tá na cama muito mole', 'no banho ficou roxo', 'caiu do sofá não reage'],
  en: ['on the sofa he is not responding', 'lying on his belly not responding', 'on the sofa he went blue', 'on his tummy he went blue', 'mum says he is blue', 'mum thinks he is very floppy', 'in the bath he went blue', 'in the car he is not responding'],
  es: ['en la cama no reacciona', 'en la cama se puso morado', 'en el sofá no reacciona', 'en el sofá se puso azul', 'boca abajo en la cama no se mueve', 'papá dice que no reacciona'],
  fr: ['sur le ventre il est tout bleu', 'sur le ventre il ne réagit pas', 'dans son lit il ne réagit pas', "papa dit qu'il est tout bleu"]
};
for (const l in ONDE) module.exports.MAIS[l].push(...ONDE[l]);
for (const [l, L] of Object.entries({ pt: ['não quer o leite está muito mole', 'bebeu o leite ficou roxo', 'fez cocó está muito mole', 'tem a barriga dura não reage', 'as gengivas estão azuis'], 'pt-BR': ['não quer o leite tá muito mole', 'tomou o leite ficou roxo'], en: ['his tummy is hard he is not responding', 'drank his milk went blue', 'his gums are blue'], es: ['bebió la leche se puso morado', 'tiene la barriga dura no reacciona', 'tiene las encías azules'], fr: ['il a bu son lait il est tout bleu', 'il a le ventre dur il ne réagit pas', 'ses gencives sont bleues'] })) module.exports.MAIS[l].push(...L);
for (const [l, L] of Object.entries({ pt: ['a barriga está mole', 'o sofá é cinzento', 'a almofada está muito mole', 'está ofegante de tanto rir', 'a mãe diz que o cocó está muito mole', 'na fralda o cocó está mole', 'fez cocó muito mole às 12'], 'pt-BR': ['o cocô na fralda tá muito mole'], en: ['she had a fit of giggles', 'he was gasping with laughter', 'I cant wake up in the mornings', 'mum says his poo is very soft'], es: ['no se mueve el móvil', 'está jadeando de la risa', 'la caca en el pañal está muy blanda'], fr: ["il est essoufflé d'avoir ri", 'la compote est toute molle'] })) module.exports.NORMAL[l].push(...L);
for (const [l, L] of Object.entries({"pt": ["o cocó dele está muito mole", "a papa ficou muito mole", "comeu cenoura bem mole", "a gengiva está mole", "o pai está muito quente e cansado", "cocó mole, bebeu 90 ml às 10", "a barriga está mole", "ainda não acordou", "tem sono e está molinho", "está muito cansado de tanto brincar", "não está mole nem quente", "respira bem e está calmo"], "pt-BR": ["tá com sono e molinho", "o cocô dele tá muito mole", "a banana tá bem mole"], "en": ["he passed out asleep at 9", "the banana was all soft and he ate it", "he did not wake up in the night", "he is breathing well and calm", "the carrots were soft"], "es": ["caca muy blanda a las 9", "el puré está muy blando", "no se despertó en toda la noche", "respira bien y está tranquilo"], "fr": ["caca très mou à 9h", "la purée est très molle", "il ne s'est pas réveillé de la nuit", "la compote est toute molle"]})) exports.NORMAL[l].push(...L);
// Cada sítio, posição, pessoa que conta ou coisa que estava a fazer, antes e depois do sinal: o aviso aparece sempre. E o que está mole e não é o bebé: nunca
const SITIO = {pt:{s:['está muito mole','não reage','ficou roxo','está todo mole','ficou azul','não respira','tem os lábios roxos'],a:['na cama','no sofá','no berço','no carrinho','ao colo do pai','no colo da avó','no banho','na banheira','depois do banho','antes do leite','no quarto dela','em cima da cama','ao pé da mãe','no chão','no tapete','na cadeira','no ovo','na creche','na casa da avó','a mãe disse-me que','a avó ligou a dizer que','a educadora diz que','o médico acha que','o pai acabou de dizer que','segundo a mãe','deitado de barriga para baixo','de olhos abertos','de boca aberta','a comer a sopa','a mamar','a beber água','enquanto bebia leite','com o cocó às 10','depois da papa','depois de comer a banana','depois de fazer cocó','desde o cocó das 9','a mudar a fralda','fralda limpa e','com a manta por cima','tirei a roupa,','tem a barriga inchada e','cocó normal mas','com o vestido azul e','a olhar para a parede','com a chupeta na boca']},
en:{s:['he is very floppy','he is not responding','he went blue','he is limp','she is not breathing'],a:['on the bed','in the cot','on the couch','in his car seat','in the car','in the bath','after his bath','after milk','on the changing table','on mum','on dads lap','mum says','my mum just told me','grandma thinks','the doctor said','the nurse noticed','eyes open and','with his eyes closed','while eating bread','drinking milk','after a poo','since his poo at 9','clean nappy but','changing his nappy','lying on his tummy','his tummy is swollen and','under the blanket','with his dummy in']},
es:{s:['está muy flojo','no reacciona','se puso morado','no respira'],a:['en la cama','en la cuna','en el sofá','en el coche','en el baño','después del baño','después de la leche','en brazos de la madre','la abuela dice que','el médico cree que','mamá me dijo que','con los ojos cerrados','comiendo pan','bebiendo leche','después de hacer caca','con el pañal limpio','tumbado boca abajo','tiene el vientre hinchado y','bajo la manta']},
fr:{s:['il est très mou','il ne réagit pas','il est tout bleu','il ne respire pas'],a:['dans son lit','sur le canapé','dans la voiture','dans le bain','après le bain','après le lait','dans les bras de papa','maman dit que','le médecin pense que','la nounou a dit que','les yeux fermés','en mangeant du pain','en buvant son lait','après le caca','couche propre mais','sur le ventre','il a le ventre gonflé et','sous la couverture']}};
SITIO['pt-BR']={s:['tá muito mole','não reage','ficou roxo','tá todo molinho'],a:SITIO.pt.a.slice(0,30)};
const SUJEITO = {pt:['o cocó','a sopa','a almofada','a barriga','a gengiva','a banana','o colchão','a massa','o pão','a cenoura','a fralda','a moleirinha','o cocó dele','a papa da avó','o cocó na fralda','a mãe diz que o cocó'].flatMap(x=>[x+' está muito mole',x+' ficou mole']),en:['the poo','his tummy','the bread','the mattress','mum says the poo','the banana in the car'].map(x=>x+' is very soft'),es:['la caca','el pan','el colchón','la caca en el pañal','la barriga'].map(x=>x+' está muy blando'),fr:['le caca','le pain','la purée','le matelas','le ventre'].map(x=>x+' est très mou')};
module.exports.SITIO = SITIO; module.exports.SUJEITO = SUJEITO;
// Dois factos seguidos, sem «e» nem vírgula, como saem de um ditado: o segundo é do bebé. E o que é mesmo da coisa, com alguma coisa dita antes
const FACTO = {pt:{f:['não quer o leite','vomitou o leite','não quer a papa','fez cocó','dói-lhe a barriga','não abre os olhos','perdeu a cor','bebeu o leite','engoliu água','tem a barriga dura','tirei a manta','comeu a sopa toda','deixou a chupeta','molhou a fralda','abriu os olhos','tomou o medicamento','esteve no médico','arrotou o leite','fez xixi na cama','tem os olhos vermelhos','limpei a boca','a fralda está seca','a barriga está inchada'],s:['está muito mole','ficou roxo','não reage','está todo mole']},'pt-BR':{f:['não quer o leite','tomou o leite','fez cocô','tem a barriga dura','trocou a fralda','comeu a papinha'],s:['tá muito mole','ficou roxo','não reage']},en:{f:['his tummy is hard','drank his milk','he did a poo','he will not take his milk','he threw up the milk','his eyes are red','I changed his nappy','took off the blanket','she ate the bread','his nappy is dry'],s:['he is not responding','went blue','he is very floppy','he went blue']},es:{f:['bebió la leche','tiene la barriga dura','tiene el vientre hinchado','no quiere la leche','hizo caca','vomitó la leche','quité la manta','abrió los ojos'],s:['se puso morado','no reacciona','está muy flojo']},fr:{f:['il a bu son lait','il a le ventre dur','il a fait caca','il a vomi le lait','il ne veut pas son lait',"j'ai enlevé la couverture",'il a mangé la purée'],s:['il est tout bleu','il ne réagit pas','il est très mou']}};
const DELA = {pt:['mudei a fralda o cocó está muito mole','hoje o cocó está muito mole','às 10 o cocó está muito mole','o cocó dele está muito mole','o cocó hoje está muito mole','o cocó da manhã está muito mole','o cocó que fez está muito mole','bebeu o leite todo o cocó está mole','a manta é azul','acho que a barriga está mole','está com a barriga mole','a gengiva dele está mole','ontem à noite o cocó estava muito mole'],'pt-BR':['hoje o cocô tá muito mole','troquei a fralda o cocô tá muito mole'],en:['today his poo is very soft','changed his nappy the poo is very soft'],es:['hoy la caca está muy blanda','cambié el pañal la caca está muy blanda'],fr:["aujourd'hui le caca est très mou"]};
for (const l in DELA) (SUJEITO[l] = SUJEITO[l] || []).push(...DELA[l]); module.exports.FACTO = FACTO;
// Depois de um «e» ou de uma vírgula, «muito mole» sem verbo é do bebé, a não ser que antes venha o que pode ser mole; e a cor da barriga ou das gengivas é dele (ronda 13)
for (const [l, L] of Object.entries({ pt: ['tem os olhos fechados e muito mole', 'tem os olhos fechados, muito mole', 'os olhos quase fechados e muito mole', 'tem os olhos virados e muito mole', 'não abre os olhos e muito mole', 'tem a barriga dura e muito mole', 'tem a barriga inchada e muito mole', 'vomitou o leite e muito mole', 'não quer leite e muito mole', 'larga a chupeta, muito mole', 'o médico já viu está muito mole', 'a água estava quente ficou muito mole', 'não quer a papa e muito mole', 'não come a sopa e muito mole', 'recusou a comida, muito mole', 'vomitou a papa e muito mole', 'não faz xixi, muito mole', 'pouco xixi e muito mole', 'não faz cocó há dias e muito mole', 'tirei a roupa e muito mole', 'tirei a manta e muito mole', 'gengivas brancas e muito mole'], 'pt-BR': ['tem os olhos fechados e muito mole', 'não faz xixi e muito mole', 'não quer a papinha e muito mole'], es: ['no quiere la sopa y muy flojo'] })) module.exports.MAIS[l].push(...L);
const CORES = { pt: ['a barriga está roxa', 'a barriga está toda roxa', 'a barriga dele ficou roxa', 'a barriga está azul', 'as gengivas dele estão roxas', 'os lábios dele estão roxos'], 'pt-BR': ['a barriga dele tá roxa', 'a barriga tá azul', 'a gengiva dele tá roxa'], en: ['his tummy went blue', 'his belly is purple'], es: ['la barriga está morada', 'la barriga se puso azul'], fr: ['son ventre est bleu', 'son ventre est violet'] };
for (const l in CORES) FACTO[l].inteiras = CORES[l];
SUJEITO.pt.push('cocó amarelo e muito mole', 'cocó, muito mole', 'comeu papa, muito mole', 'a papa quente e muito mole', 'a barriga dele está muito mole'); SUJEITO.en.push('his new car seat is grey', 'his new dress is purple', 'the bath water is blue'); SUJEITO.fr.push('mamie dit que la purée est trop molle');
SUJEITO.es.push('amaneció con el estómago flojito otra vez', 'tiene el estómago flojo'); SUJEITO.pt.push('está com o estômago mole');
// «… todo, muito mole»: o «todo» é do leite, e «muito mole» é do bebé (ronda 15). E o que é só do cocó não é uma recusa
for (const [l, L] of Object.entries({ pt: ['vomitou o leite todo, muito mole', 'vomitou o leite todo muito mole', 'vomitou a papa toda, muito mole', 'bolsou o leite todo, muito mole', 'não comeu a sopa toda, muito mole', 'não bebeu o leite todo, muito mole', 'sujou a fralda toda, muito mole', 'deixou a papa e muito mole'], 'pt-BR': ['vomitou o leite todo, muito mole', 'vomitou a sopa toda, muito mole'], es: ['vomitó la leche toda, muy flojo'] })) FACTO[l].inteiras.push(...L);
SUJEITO.pt.push('fez pouco cocó, muito mole', 'cocó com pouco muco, muito mole', 'cocó não é duro, é muito mole', 'cocó sem sangue, bem mole', 'fez cocó todo, muito mole'); SUJEITO.fr.push('selles sans sang, très molles');
