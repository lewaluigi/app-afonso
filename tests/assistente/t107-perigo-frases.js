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
