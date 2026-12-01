'use strict';
/* Internal guide (knowledge base) and its local search. Nothing here leaves the phone.
   Each entry: id, t (title), topic, min/max (age in days where it matters most), k (extra search words),
   b (paragraphs; lines starting with "• " are list items), src (where the reference values come from),
   stage (age-based tip of the day), urgent (always shown with the call buttons). */
const KB_TOPICS = ['Alimentação', 'Leite e extração', 'Sono', 'Fraldas', 'Saúde', 'Desenvolvimento', 'Pais'];
const KB = [
  { id: 'frequencia', t: 'Quantas vezes come um recém-nascido', topic: 'Alimentação', min: 0, max: 60, k: 'mamar mamada vezes frequencia intervalo horas quantas pedido',
    b: ['Nas primeiras semanas é habitual o bebé mamar 8 a 12 vezes em 24 horas, de dia e de noite. Alguns bebés pedem mais vezes.',
      'Oferece sempre que o bebé der sinais de fome, sem esperar pelo relógio. Um bebé muito sonolento pode precisar de ser acordado para comer nas primeiras semanas: confirma com o enfermeiro ou o pediatra de quantas em quantas horas.',
      'Se o bebé fizer menos de 8 refeições em 24 horas e estiver muito sonolento ou com poucas fraldas molhadas, fala com um profissional de saúde.'],
    src: 'NHS e UNICEF (Reino Unido), orientações de amamentação' },
  { id: 'fome', t: 'Sinais de fome e de saciedade', topic: 'Alimentação', min: 0, max: 180, k: 'fome sinais saciedade cheio satisfeito procura boca choro',
    b: ['Sinais de fome, por ordem:', '• mexe-se, abre a boca, vira a cabeça à procura;', '• leva as mãos à boca, faz sons de sucção;', '• chora (é um sinal tardio: é mais fácil alimentar antes do choro).',
      'Sinais de que está satisfeito: larga a mama ou o biberão, relaxa as mãos, vira a cara, adormece tranquilo.'],
    src: 'UNICEF Baby Friendly, alimentação responsiva' },
  { id: 'suficiente', t: 'Como sei se está a comer o suficiente', topic: 'Alimentação', min: 0, max: 120, k: 'suficiente bastante chega leite pouco fraco fraldas molhadas peso ganhar',
    b: ['Os sinais mais fiáveis são as fraldas e o peso:', '• a partir do 5.º dia, pelo menos 5 a 6 fraldas bem molhadas em 24 horas, com urina clara;', '• cocó amarelo e mole (nos bebés amamentados, pelo menos 2 a 3 por dia nas primeiras 6 a 8 semanas);', '• peso de nascimento recuperado por volta das 2 semanas;', '• ganho de pelo menos 150 a 200 g por semana nos primeiros 3 meses;', '• fica calmo depois da maioria das refeições.',
      'Se algum destes sinais falhar, fala com o enfermeiro ou o pediatra. Não esperes pela consulta seguinte.'],
    src: 'Women and Newborn Health Service (Austrália Ocidental); NHS' },
  { id: 'cluster', t: 'Mamadas muito seguidas ao fim do dia', topic: 'Alimentação', min: 0, max: 120, k: 'cluster seguidas juntas fim tarde noite sempre mama pico crescimento',
    b: ['É comum o bebé pedir para mamar várias vezes seguidas durante algumas horas, sobretudo ao fim da tarde e à noite. Chama-se "cluster feeding".',
      'Acontece mais nas primeiras semanas e em fases de crescimento rápido. Não significa, por si só, que haja pouco leite.',
      'Ajuda: sentar-se confortável, ter água e comida à mão, alternar as mamas e pedir a outra pessoa para tratar do resto.',
      'Fala com um profissional se o bebé nunca fica satisfeito, tem poucas fraldas molhadas ou não ganha peso.'],
    src: 'NHS; La Leche League' },
  { id: 'alternar', t: 'Alternar a mama', topic: 'Alimentação', min: 0, max: 180, k: 'mama lado esquerda direita alternar trocar comecar qual',
    b: ['Deixa o bebé esvaziar bem a primeira mama antes de oferecer a segunda. Na refeição seguinte, começa pela mama que ficou por último ou que não foi usada.',
      'A app sugere o lado seguinte com esta regra. Se uma mama estiver muito cheia ou dorida, começa por essa.',
      'Dor que não passa, gretas, zonas vermelhas e duras ou febre na mãe justificam falar com um profissional de saúde.'],
    src: 'NHS, orientações de amamentação' },
  { id: 'formula', t: 'Quantidade de fórmula', topic: 'Alimentação', min: 0, max: 180, k: 'formula biberao quantidade quanto ml leite artificial lata po preparar',
    b: ['Depois da primeira semana, a referência habitual é de 150 a 200 ml por kg de peso por dia, repartidos pelas refeições, até aos 6 meses. Um bebé de 4 kg ficaria entre 600 e 800 ml por dia.',
      'É uma referência, não uma meta: o apetite varia de refeição para refeição. Não insistas para acabar o biberão.',
      'Prepara sempre segundo as instruções da embalagem, com as medidas exatas de pó e água. Nunca juntes pó a mais nem cereais ao biberão sem indicação do pediatra.',
      'O que sobrar de um biberão já começado deita-se fora.'],
    src: 'NHS (Reino Unido), alimentação com fórmula' },
  { id: 'bolcar', t: 'Bolçar, arrotos e refluxo', topic: 'Alimentação', min: 0, max: 180, k: 'bolcar vomito arroto refluxo regurgitar leite fora jato',
    b: ['Bolçar um pouco de leite depois de comer é muito comum e costuma melhorar ao longo dos primeiros meses. Se o bebé está bem-disposto e a ganhar peso, normalmente não é preocupante.',
      'Ajuda: pausas para arrotar, manter o bebé ao colo na vertical uns 20 a 30 minutos depois de comer e evitar apertar a barriga.',
      'Contacta o médico ou o SNS 24 se houver:', '• vómito em jato repetido;', '• vómito verde ou com sangue;', '• recusa em comer, poucas fraldas molhadas ou perda de peso;', '• choro intenso sempre que come.'],
    src: 'NHS, refluxo no bebé' },
  { id: 'colicas', t: 'Choro e cólicas', topic: 'Alimentação', min: 7, max: 150, k: 'choro chorar colica colicas inconsolavel gritar gases acalmar',
    b: ['Todos os bebés choram, e o choro costuma aumentar nas primeiras semanas, ser mais intenso por volta das 6 a 8 semanas e melhorar pelos 3 a 4 meses.',
      'Para acalmar: colo e contacto pele com pele, embalar devagar, som contínuo e baixo, oferecer a mama ou a chupeta, verificar fralda, fome, frio ou calor.',
      'Se estiveres no limite, pousa o bebé de costas no berço, sai do quarto uns minutos e respira. Nunca abanes o bebé.',
      'Contacta o médico ou o SNS 24 se o choro for muito agudo ou diferente do habitual, se houver febre, vómitos, recusa alimentar ou se o bebé estiver mole.'],
    src: 'NHS, cólicas; SNS 24' },
  { id: 'solidos', t: 'Quando começar os sólidos', topic: 'Alimentação', min: 100, max: 200, k: 'solidos sopa papa fruta diversificacao comida colher introducao alimentos',
    b: ['A sociedade europeia de nutrição pediátrica (ESPGHAN) recomenda que os primeiros alimentos não sejam dados antes das 17 semanas nem depois das 26 semanas. Muitos bebés começam perto dos 6 meses.',
      'Sinais de que o bebé está pronto: segura bem a cabeça, senta-se com apoio, mostra interesse pela comida e já não empurra tudo para fora com a língua.',
      'O leite continua a ser o alimento principal. O plano (o que dar primeiro e quando) combina-se com o pediatra na consulta dos 4 ou dos 6 meses.',
      'Ativa o módulo "Sólidos" nas Definições quando começarem.'],
    src: 'ESPGHAN, alimentação complementar (2017)' },
  { id: 'agua', t: 'Água e chás', topic: 'Alimentação', min: 0, max: 180, k: 'agua cha sede beber calor',
    b: ['Até começar os sólidos, o leite materno ou a fórmula dão ao bebé toda a água de que precisa, mesmo com calor. Em dias quentes, oferece leite mais vezes.',
      'Chás e outras bebidas não são recomendados nesta idade. Em caso de dúvida, pergunta ao pediatra.'],
    src: 'OMS, aleitamento exclusivo' },
  { id: 'conservar', t: 'Conservar leite materno', topic: 'Leite e extração', min: 0, max: 180, k: 'conservar guardar frigorifico congelador congelar descongelar aquecer leite materno validade quanto tempo dura reserva',
    b: ['Leite acabado de extrair:', '• à temperatura ambiente (até 25 °C): até 4 horas;', '• no frigorífico (4 °C), no fundo e não na porta: até 4 dias;', '• no congelador (-18 °C): o ideal é usar até 6 meses; até 12 meses é aceitável.',
      'Leite descongelado:', '• no frigorífico: usar em 24 horas depois de totalmente descongelado;', '• depois de aquecido ou à temperatura ambiente: usar em 2 horas;', '• nunca voltar a congelar.',
      'Descongela no frigorífico ou em água morna. Nunca no micro-ondas. O que sobrar de um biberão já começado usa-se até 2 horas depois ou deita-se fora.',
      'Regista as extrações com "Juntar à reserva de leite" para a app manter a contagem.'],
    src: 'CDC (EUA), conservação de leite materno' },
  { id: 'extracao', t: 'Extração de leite: dicas', topic: 'Leite e extração', min: 0, max: 180, k: 'extracao bomba extrair tirar leite producao aumentar pouco',
    b: ['A produção responde à procura: quanto mais vezes a mama é esvaziada, mais leite produz.',
      'Ajuda: extrair sempre mais ou menos às mesmas horas, massajar a mama antes, estar confortável e ter o bebé (ou uma foto) por perto.',
      'A quantidade extraída varia muito de pessoa para pessoa e ao longo do dia, e não mostra quanto o bebé retira ao mamar.',
      'Lava as mãos antes e limpa as peças da bomba depois de cada utilização, segundo as instruções do fabricante.'],
    src: 'NHS e CDC, extração de leite' },
  { id: 'sonoseguro', t: 'Sono seguro', topic: 'Sono', min: 0, max: 365, stage: 1, k: 'sono seguro dormir costas berco cama morte subita almofada manta posicao barriga baixo lado quarto cadeira auto carrinho espreguicadeira sofa partilhar',
    b: ['Em todos os sonos, de dia e de noite:', '• deita o bebé de costas;', '• numa superfície firme e plana, sem inclinação;', '• sem almofadas, mantas soltas, peluches ou protetores de berço;', '• no berço ou alcofa dele, no vosso quarto, pelo menos nos primeiros 6 meses;', '• sem gorro e sem roupa a mais, para não sobreaquecer.',
      'Se adormecer na cadeira auto, no carrinho, na espreguiçadeira ou no pano, passa-o para o berço logo que possível.',
      'Evita adormecer com o bebé no sofá ou numa poltrona. A Academia Americana de Pediatria desaconselha a partilha de cama.'],
    src: 'Academia Americana de Pediatria (2022), sono seguro' },
  { id: 'quantosono', t: 'Quanto dorme um bebé', topic: 'Sono', min: 0, max: 365, k: 'quanto dorme horas sono total dormir pouco muito sestas',
    b: ['A OMS indica, em 24 horas e com as sestas incluídas:', '• dos 0 aos 3 meses: 14 a 17 horas;', '• dos 4 aos 11 meses: 12 a 16 horas.',
      'Nas primeiras semanas o sono vem em períodos curtos, de dia e de noite. Os períodos longos à noite aparecem aos poucos e de forma diferente em cada bebé.',
      'A app só conta o sono que for registado: se faltarem sestas, o total fica abaixo do real.'],
    src: 'OMS (2019), atividade física, comportamento sedentário e sono até aos 5 anos' },
  { id: 'janelas', t: 'Tempo acordado entre sonos', topic: 'Sono', min: 0, max: 200, k: 'janela vigilia acordado cansado sinais sono adormecer sesta quando deitar',
    b: ['Os bebés pequenos aguentam pouco tempo acordados. Valores orientativos, muito usados na prática, mas sem regra oficial:', '• primeiras 4 semanas: 35 a 60 minutos;', '• 1 a 3 meses: 60 a 90 minutos;', '• 3 a 4 meses: 75 a 120 minutos;', '• 4 a 6 meses: 2 a 3 horas.',
      'Mais útil do que o relógio são os sinais de sono: bocejar, esfregar os olhos, olhar parado, ficar mais quieto ou mais irritado.',
      'A app compara estes valores com o tempo que o teu bebé costuma estar acordado antes de adormecer.'],
    src: 'Valores orientativos de prática clínica; não há recomendação oficial' },
  { id: 'dianoite', t: 'Trocar o dia pela noite', topic: 'Sono', min: 0, max: 90, k: 'dia noite trocado acorda noite toda dorme dia ritmo',
    b: ['Nas primeiras semanas o bebé ainda não distingue o dia da noite. O ritmo vai-se formando ao longo dos primeiros meses.',
      'Ajuda: de dia, luz natural, barulho normal da casa e brincadeira quando está acordado; à noite, pouca luz, voz baixa e poucas interações nas refeições e mudas.',
      'O modo noturno da app (mais escuro de madrugada) serve para não despertar ninguém.'],
    src: 'NHS, sono do bebé' },
  { id: 'sono4m', t: 'Mudanças no sono por volta dos 4 meses', topic: 'Sono', min: 90, max: 170, k: 'regressao 4 meses acorda mais noite piorou sono',
    b: ['Por volta dos 3 a 5 meses, muitos bebés passam a acordar mais vezes durante algumas semanas. O sono está a amadurecer e o bebé repara mais no que o rodeia.',
      'Ajuda: manter uma rotina curta e igual antes de dormir, deitar quando aparecem os sinais de sono e manter o ambiente calmo à noite.',
      'Costuma ser passageiro. Se vier com febre, recusa alimentar ou o bebé parecer doente, contacta o médico.'],
    src: 'NHS, sono do bebé' },
  { id: 'xixi', t: 'Fraldas molhadas: quantas esperar', topic: 'Fraldas', min: 0, max: 120, k: 'fralda fraldas molhada xixi urina quantas poucas desidratacao',
    b: ['Nos primeiros dias o número vai aumentando: cerca de 1 no primeiro dia, 2 no segundo, 3 no terceiro e 4 no quarto.',
      'A partir do 5.º dia, conta com pelo menos 5 a 6 fraldas bem molhadas em 24 horas, com urina clara. A app avisa quando ficam abaixo do mínimo definido nas Definições.',
      'Poucas fraldas molhadas, urina escura, boca seca, moleirinha afundada ou muita sonolência podem ser sinais de desidratação: contacta já o médico ou o SNS 24.'],
    src: 'NHS; Women and Newborn Health Service (Austrália Ocidental)' },
  { id: 'coco', t: 'Cocó: cores e frequência', topic: 'Fraldas', min: 0, max: 180, k: 'coco fezes cor verde amarelo preto branco vermelho sangue frequencia prisao ventre obstipacao duro liquido diarreia',
    b: ['Primeiros dias: mecónio, preto-esverdeado e pegajoso. Depois passa a esverdeado e, por volta do 5.º dia, a amarelo.',
      'Bebés amamentados: cocó amarelo, mole e granuloso, pelo menos 2 a 3 vezes por dia nas primeiras 6 a 8 semanas. Depois disso podem passar vários dias sem fazer, desde que o cocó seja mole e o bebé esteja bem.',
      'Bebés com fórmula: costuma ser mais consistente e menos frequente.',
      'Contacta o médico se o cocó for:', '• vermelho ou com sangue;', '• preto depois dos primeiros dias;', '• branco, cinzento ou muito pálido;', '• muito líquido e frequente, ou duro e em bolinhas com esforço e dor.'],
    src: 'NHS; Women and Newborn Health Service (Austrália Ocidental)' },
  { id: 'assadura', t: 'Assaduras da fralda', topic: 'Fraldas', min: 0, max: 365, k: 'assadura vermelho rabo pele eritema creme irritacao',
    b: ['Para prevenir e tratar: mudar a fralda com frequência, limpar com água morna e secar bem sem esfregar, deixar a pele ao ar uns minutos e aplicar um creme barreira.',
      'Fala com o médico ou o farmacêutico se não melhorar em poucos dias, se houver bolhas, feridas, pus, pontos vermelhos vivos nas pregas ou febre.'],
    src: 'NHS, eritema da fralda' },
  { id: 'febre', t: 'Febre', topic: 'Saúde', min: 0, max: 365, urgent: 1, k: 'febre temperatura quente 38 39 termometro medir paracetamol',
    b: ['Num bebé com menos de 3 meses, uma temperatura de 38,0 °C ou mais precisa de avaliação médica rápida, mesmo que pareça bem: contacta já o pediatra ou o SNS 24 (808 24 24 24), ou vai à urgência.',
      'Entre os 3 e os 6 meses, contacta o médico ou o SNS 24 se a temperatura for de 39 °C ou mais, se a febre durar, ou se o bebé parecer doente.',
      'Não dês medicamentos para a febre a um bebé pequeno sem indicação de um profissional de saúde, incluindo a dose.',
      'Regista as temperaturas na app: ajudam o médico a perceber a evolução.'],
    src: 'NHS e SNS 24, febre na criança' },
  { id: 'vitd', t: 'Vitamina D', topic: 'Saúde', min: 0, max: 365, k: 'vitamina d gotas suplemento esqueci dose',
    b: ['Em Portugal recomenda-se dar 400 UI de vitamina D por dia, por via oral, desde os primeiros dias e durante o primeiro ano de vida. O número de gotas depende do produto: segue a receita ou o folheto.',
      'Para não esquecer, associa a toma a um momento fixo do dia. Se falhares um dia, continua normalmente no dia seguinte, sem dobrar.',
      'A app mostra a vitamina no ecrã Início e avisa quando ainda não foi dada.'],
    src: 'Sociedade Portuguesa de Pediatria, portal Criança e Família (2019)' },
  { id: 'ictericia', t: 'Icterícia (pele amarela)', topic: 'Saúde', min: 0, max: 30, k: 'ictericia amarelo amarela pele olhos bilirrubina',
    b: ['A pele e os olhos amarelados são comuns nos primeiros dias e costumam desaparecer em 1 a 2 semanas.',
      'Contacta o médico ou o SNS 24 se:', '• aparecer nas primeiras 24 horas de vida;', '• estiver a alastrar (pernas, palmas das mãos, plantas dos pés) ou a agravar;', '• o bebé estiver muito sonolento ou a comer mal;', '• durar mais de 2 semanas;', '• o cocó for claro ou a urina escura.'],
    src: 'NHS, icterícia do recém-nascido' },
  { id: 'peso', t: 'Peso nas primeiras semanas', topic: 'Saúde', min: 0, max: 120, k: 'peso perder perdeu ganhar aumentar gramas semana percentil engordar',
    b: ['É normal o recém-nascido perder peso nos primeiros 3 a 4 dias (até cerca de 10% do peso de nascimento nos bebés amamentados).',
      'A maioria recupera o peso de nascimento por volta das 2 semanas. Se às 3 semanas ainda não recuperou, deve ser avaliado.',
      'Nos primeiros 3 meses é habitual um ganho de pelo menos 150 a 200 g por semana.',
      'Os percentis mostram a tendência: o que importa é o bebé seguir a sua curva, não o número do percentil. Regista os pesos das consultas no separador Saúde.'],
    src: 'Women and Newborn Health Service (Austrália Ocidental); NHS; OMS' },
  { id: 'vacinas', t: 'Vacinas: o que esperar', topic: 'Saúde', min: 30, max: 200, k: 'vacina vacinas reacao pnv injecao 2 meses 4 meses 6 meses',
    b: ['Depois de uma vacina, é comum o bebé ficar mais irritado ou sonolento, ter o local da injeção vermelho ou inchado e fazer alguma febre nas 48 horas seguintes.',
      'Colo, mama e descanso ajudam. Pergunta na vacinação o que fazer se houver febre, porque depende da idade e da vacina.',
      'Contacta o médico ou o SNS 24 se o bebé tiver menos de 3 meses e 38,0 °C ou mais, se o choro for inconsolável, se houver dificuldade em respirar, inchaço da cara ou manchas pelo corpo.',
      'As datas previstas estão em Saúde → Consultas e vacinas. Confirma sempre o calendário no centro de saúde.'],
    src: 'DGS, Programa Nacional de Vacinação; NHS' },
  { id: 'umbigo', t: 'Cuidados com o umbigo', topic: 'Saúde', min: 0, max: 30, k: 'umbigo coto umbilical cair cheiro limpar',
    b: ['Mantém o coto limpo e seco, com a fralda dobrada por baixo. Costuma cair entre 1 e 3 semanas.',
      'Contacta o médico se a pele à volta ficar vermelha ou inchada, se houver pus, mau cheiro, sangue que não para ou febre.'],
    src: 'NHS, cuidados ao recém-nascido' },
  { id: 'nariz', t: 'Nariz entupido e constipações', topic: 'Saúde', min: 0, max: 365, k: 'nariz entupido ranho constipacao tosse respirar soro espirros',
    b: ['Os bebés respiram sobretudo pelo nariz, por isso um nariz entupido atrapalha a alimentação e o sono. Soro fisiológico antes das refeições ajuda.',
      'Liga 112 ou vai à urgência se o bebé tiver dificuldade em respirar: respiração muito rápida, gemido, pele a afundar entre as costelas, pausas na respiração ou lábios azulados.',
      'Contacta o médico ou o SNS 24 se houver febre (ver "Febre"), recusa alimentar, poucas fraldas molhadas ou tosse que não passa.'],
    src: 'NHS; SNS 24' },
  { id: 'urgente', t: 'Quando procurar ajuda urgente', topic: 'Saúde', min: 0, max: 365, urgent: 1, k: 'urgente urgencia emergencia 112 sns24 hospital perigo grave sinais alarme',
    b: ['Liga 112 ou contacta o SNS 24 (808 24 24 24) se houver algum destes sinais:', '• febre de 38,0 °C ou mais num bebé com menos de 3 meses;', '• dificuldade em respirar, gemido, pausas na respiração, lábios ou pele azulados, acinzentados ou muito pálidos;', '• muito sonolento, mole ou difícil de acordar;', '• recusa alimentar ou muito menos fraldas molhadas;', '• vómitos repetidos, verdes ou com sangue;', '• sangue nas fezes, fezes pretas depois dos primeiros dias ou brancas;', '• convulsão;', '• moleirinha saliente ou afundada;', '• manchas que não desaparecem ao pressionar;', '• sentes que algo está seriamente errado.'],
    src: 'SNS 24; NHS' },
  { id: 'banho', t: 'Banho', topic: 'Saúde', min: 0, max: 365, k: 'banho lavar agua temperatura banheira',
    b: ['Não é preciso dar banho todos os dias: duas a três vezes por semana chega nas primeiras semanas, limpando cara, pescoço, mãos e zona da fralda diariamente.',
      'Água morna, à volta dos 37 °C (testa com o cotovelo ou um termómetro de banho), num sítio sem correntes de ar.',
      'Nunca deixes o bebé sozinho na água, nem por um segundo.'],
    src: 'NHS, banho do bebé' },
  { id: 'brucos', t: 'Tempo de bruços', topic: 'Desenvolvimento', min: 7, max: 240, k: 'brucos barriga baixo tummy time pescoco cabeca chao tapete',
    b: ['A OMS recomenda pelo menos 30 minutos por dia de bruços, repartidos ao longo do dia, enquanto o bebé ainda não se desloca.',
      'Começa com 1 a 2 minutos várias vezes por dia e vai aumentando. Conta também o tempo de bruços ao colo, no peito de um adulto.',
      'Sempre com o bebé acordado e vigiado. Para dormir, sempre de costas.',
      'Usa o botão "Bruços" no ecrã Início para cronometrar.'],
    src: 'OMS (2019), atividade física até aos 5 anos' },
  { id: 'm0', t: 'O primeiro mês', topic: 'Desenvolvimento', min: 0, max: 30, stage: 1, k: 'primeiro mes recem nascido semanas desenvolvimento',
    b: ['Nesta fase o bebé dorme e come em ciclos curtos, de dia e de noite. Vê melhor a 20 a 30 cm, a distância da cara de quem o segura.',
      'O que ajuda: muito colo e contacto pele com pele, falar e cantar para ele, alimentar aos primeiros sinais de fome.',
      'Prioridades: refeições frequentes, fraldas molhadas suficientes, recuperar o peso de nascimento e descanso para os pais.'],
    src: 'NHS; CDC, marcos do desenvolvimento' },
  { id: 'm1', t: 'De 1 a 2 meses', topic: 'Desenvolvimento', min: 30, max: 61, stage: 1, k: 'um mes dois meses sorriso desenvolvimento',
    b: ['Por volta das 6 a 8 semanas aparece o sorriso em resposta a quem fala com ele. Começa a fazer sons e a seguir rostos com o olhar.',
      'O choro costuma estar no auge nesta fase (ver "Choro e cólicas").',
      'O que ajuda: conversar cara a cara, períodos curtos de bruços, luz natural durante o dia.',
      'Aos 2 meses há consulta e as primeiras vacinas do PNV.'],
    src: 'CDC, marcos do desenvolvimento; DGS' },
  { id: 'm2', t: 'De 2 a 3 meses', topic: 'Desenvolvimento', min: 61, max: 91, stage: 1, k: 'dois meses tres meses cabeca sons desenvolvimento',
    b: ['Segura melhor a cabeça, levanta-a quando está de bruços, abre e fecha as mãos e palra em resposta à conversa.',
      'Os períodos de sono à noite podem começar a alongar, mas varia muito de bebé para bebé.',
      'O que ajuda: brinquedos com contraste ao alcance do olhar, mais tempo de bruços, uma rotina simples antes de dormir.'],
    src: 'CDC, marcos do desenvolvimento' },
  { id: 'm3', t: 'De 3 a 4 meses', topic: 'Desenvolvimento', min: 91, max: 122, stage: 1, k: 'tres meses quatro meses gargalhada maos desenvolvimento',
    b: ['Segura a cabeça com firmeza, apoia-se nos antebraços, leva as mãos à boca e pode dar as primeiras gargalhadas.',
      'Fica mais atento ao que o rodeia, e o sono pode ficar mais irregular durante umas semanas.',
      'O que ajuda: brincar no chão, oferecer objetos para agarrar, ler e cantar. Aos 4 meses há consulta e vacinas.'],
    src: 'CDC, marcos do desenvolvimento; DGS' },
  { id: 'm4', t: 'De 4 a 6 meses', topic: 'Desenvolvimento', min: 122, max: 200, stage: 1, k: 'quatro meses cinco meses seis meses rebolar sentar desenvolvimento',
    b: ['Estica a mão para agarrar, rebola, balbucia e senta-se com apoio. Reconhece as pessoas próximas e mostra interesse pela comida dos adultos.',
      'Fala com o pediatra sobre quando e como começar os sólidos (ver "Quando começar os sólidos").',
      'Agora que rebola: nunca o deixes sozinho em superfícies altas e deixa de o enfaixar para dormir.'],
    src: 'CDC, marcos do desenvolvimento; ESPGHAN' },
  { id: 'ecras', t: 'Ecrãs e tempo na cadeirinha', topic: 'Desenvolvimento', min: 0, max: 365, k: 'ecra ecras televisao telemovel tablet cadeira carrinho espreguicadeira',
    b: ['A OMS não recomenda tempo de ecrã para bebés com menos de 1 ano.',
      'Recomenda também que o bebé não fique preso mais de 1 hora seguida em cadeiras, carrinhos ou espreguiçadeiras. Chão, colo e conversa são o melhor estímulo.'],
    src: 'OMS (2019)' },
  { id: 'pais', t: 'Cuidar de quem cuida', topic: 'Pais', min: 0, max: 365, stage: 1, k: 'cansaco cansada cansado triste tristeza chorar mae pai depressao ansiedade ajuda dormir pais baby blues exausta',
    b: ['As primeiras semanas são intensas. Dormir por turnos, aceitar ajuda e baixar a fasquia em tudo o que não é essencial faz diferença.',
      'Nos primeiros dias depois do parto é comum haver choro fácil e altos e baixos de humor, que passam em cerca de 2 semanas.',
      'Se a tristeza, a ansiedade ou a falta de interesse durarem mais de 2 semanas ou forem muito intensas, fala com o médico de família ou o enfermeiro. Acontece a mães e a pais, e tem tratamento.',
      'Se tiveres pensamentos de fazer mal a ti ou ao bebé, liga 112 ou SNS 24 (808 24 24 24) agora.'],
    src: 'NHS, saúde mental no pós-parto; SNS 24' }
];

// ---------- local search ----------
const KB_STOP = new Set('a o as os um uma uns umas de do da dos das em no na nos nas por para com sem e ou que se eu tu ele ela nos me te lhe meu minha teu tua seu sua este esta isso isto aquilo como quando onde porque qual quais ja nao sim mais menos muito muita pouco ha tem ter ser estar esta esta estao foi sao fica ficar deve devo posso pode fazer faz faco dar dou bebe filho filha so ao aos pelo pela depois antes ate entre sobre'.split(' '));
const KB_SYN = [['quant', 'quanto'], ['sorri', 'sorri'], ['gargalh', 'sorri'], ['amamen', 'mama'], ['mama', 'mama'], ['peito', 'mama'], ['dorm', 'sono'], ['sono', 'sono'], ['sest', 'sono'], ['adorm', 'sono'], ['fezes', 'coco'], ['coco', 'coco'], ['evacu', 'coco'], ['urin', 'xixi'], ['xixi', 'xixi'], ['molha', 'xixi'], ['fral', 'fralda'], ['biber', 'biberao'], ['formul', 'biberao'], ['vomi', 'bolcar'], ['bolc', 'bolcar'], ['reflu', 'bolcar'], ['regurg', 'bolcar'], ['chor', 'choro'], ['colic', 'choro'], ['febr', 'febre'], ['temperat', 'febre'], ['peso', 'peso'], ['pesa', 'peso'], ['engord', 'peso'], ['grama', 'peso'], ['vacin', 'vacina'], ['icter', 'icteri'], ['amarel', 'amarel'], ['umbig', 'umbigo'], ['coto', 'umbigo'], ['bruco', 'brucos'], ['barrig', 'brucos'], ['tummy', 'brucos'], ['vitam', 'vitd'], ['solid', 'solido'], ['papa', 'solido'], ['sopa', 'solido'], ['diversif', 'solido'], ['congel', 'conser'], ['frigor', 'conser'], ['conserv', 'conser'], ['guard', 'conser'], ['extra', 'extrac'], ['bomba', 'extrac'], ['assad', 'assad'], ['ranho', 'nariz'], ['constip', 'nariz'], ['toss', 'nariz'], ['respir', 'nariz'], ['arrot', 'bolcar'], ['cansa', 'cansac'], ['exaust', 'cansac'], ['trist', 'triste'], ['depress', 'triste'], ['ecra', 'ecra'], ['televis', 'ecra'], ['urgen', 'urgent'], ['emergen', 'urgent']];
const kbNorm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
function kbCanon(w) { if (w === 'cha' || w === 'chas') return 'agua'; for (const [p, c] of KB_SYN) if (w.startsWith(p)) return c; return w.length > 6 ? w.slice(0, 6) : w.replace(/s$/, ''); }
const KB_LOC = typeof LANG === 'string' && typeof KB_L === 'object' && KB_L[LANG] ? LANG : null;
// Other languages: their own stop words and a plain stem; Portuguese keeps its synonym table.
const kbStem = w => { w = w.replace(/(es|s)$/, ''); return w.length > 6 ? w.slice(0, 6) : w; };
const kbTokens = s => KB_LOC ? kbNorm(s).split(' ').filter(w => w.length > 1 && !Q_L[KB_LOC].stop.has(w)).map(kbStem) : kbNorm(s).split(' ').filter(w => w.length > 1 && !KB_STOP.has(w)).map(kbCanon);
(function kbLocalize() {
  if (KB_LOC) for (const e of KB) { const l = KB_L[KB_LOC][e.id]; if (l) { e.t = l[0]; e.k = l[1]; e.src = l[2]; e.b = l[3]; } }
  if (typeof emText === 'function') for (const e of KB) e.b = e.b.map(x => emText(unitStatic(x)));
})();
let kbIndex = null, kbDf = null;
function kbBuild() {
  kbIndex = KB.map(e => ({ e, t: new Set(kbTokens(e.t)), k: new Set(kbTokens(e.k)), b: new Set(kbTokens(e.b.join(' '))) }));
  kbDf = new Map();
  for (const x of kbIndex) for (const t of new Set([...x.t, ...x.k, ...x.b])) kbDf.set(t, (kbDf.get(t) || 0) + 1);
}
// Returns the best entries for a free-text question, best first. Rare words weigh more than common ones.
function kbSearch(q, age) {
  if (!kbIndex) kbBuild();
  const toks = [...new Set(kbTokens(q))]; if (!toks.length) return [];
  const N = KB.length;
  return kbIndex.map(x => {
    let s = 0, hit = 0, strong = false;
    for (const t of toks) {
      const v = (x.t.has(t) ? 3 : 0) + (x.k.has(t) ? 4 : 0) + (x.b.has(t) ? 1 : 0); if (!v) continue;
      hit++; if (v >= 3) strong = true; s += v * Math.log(1 + N / kbDf.get(t));
    }
    if (s && age != null && age >= x.e.min && age <= x.e.max) s *= 1.1;
    if (x.e.id === 'sonoseguro' && toks.some(t => t === 'sono' || t === 'sleep' || t === 'sueno' || t === 'sommei' || t === 'dormir' || t === 'dort') && toks.some(t => !['sono', 'sleep', 'sueno', 'sommei'].includes(t) && x.k.has(t))) s *= 1.6; // sleep position questions: safety first
    return { e: x.e, s: strong ? s * (hit / toks.length + 1) : 0 };
  }).filter(r => r.s > 0).sort((a, b) => b.s - a.s).filter((r, i, a) => r.s >= a[0].s * 0.35).slice(0, 3).map(r => r.e);
}
const kbGet = id => KB.find(e => e.id === id);
// Words in a question that mean "do not read an article first, call".
const KB_ALARM_PT = /nao respira|custa a respirar|dificuldade (em|a) respirar|falta de ar|azul|roxo|arroxead|convuls|nao acorda|nao reage|inconsciente|desmai|engasg|sufoc|caiu|queda|bateu (com )?a cabeca|sangue|mole|prostrad|febre|38|39|40|41/;

const KB_ALARM = { test: n => KB_ALARM_PT.test(n) || !!(KB_LOC && Q_L[KB_LOC].alarm.test(n)) };
