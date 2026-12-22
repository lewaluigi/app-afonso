# Frases faladas em português europeu

Comando: `node tests/voz/falado.js --raiz /home/testes/live/v101/web --conjunto tests/voz/conjuntos/tester-f3.txt --relatorio /home/testes/f3-voz-aux/f3-101.md --json /home/testes/f3-voz-aux/f3-101.json` · 2026-12-22 06:31 UTC · versão 101 · conjunto tester-f3.txt

| Medida | Valor |
|---|---|
| Frases | 200 |
| Registos esperados | 196 |
| Palavras de registo (p) | 781 |
| Palavras de registo por usar | 88 (11,3%) |
| Frases em que tudo saiu certo | 94 (47,0%) |
| Registos perdidos | 18 |
| Registos a mais | 30 |
| Valores inventados | 2 |
| Horas erradas sem aviso | 9 |
| Partes «Não percebi» | 44 |
| Conversa sem registo que deu um registo | 22 de 50 |

## Palavras de registo por usar

- cinco (6)
- dez (6)
- cento (4)
- quarenta (3)
- direita (2)
- esquerda (2)
- mililitros (2)
- onze (2)
- seis (2)
- sessenta (2)
- setenta (2)
- sujou (2)
- tres (2)
- acordou (1)
- adaptado (1)
- assado (1)
- axilar (1)
- barriga (1)
- braco (1)
- branco (1)
- caiu (1)
- chazinho (1)
- cheiro (1)
- chorando (1)
- cinquenta (1)
- constipado (1)
- cresceu (1)
- curtinha (1)
- deitou-se (1)
- deu-se-lhe (1)
- direito (1)
- dores (1)
- durinho (1)
- emborcou (1)
- entupido (1)
- espirro (1)
- feita (1)
- ferrou (1)
- gotinhas (1)
- gramas (1)
- leite (1)
- leitinho (1)
- mamando (1)
- mau (1)
- metade (1)
- mijou (1)
- mudanca (1)
- noventa (1)
- obradinho (1)
- obrou (1)
- oito (1)
- palido (1)
- pesava (1)
- quatro (1)
- ranho (1)
- sestinha (1)
- sete (1)
- sono (1)
- tirei (1)
- trinta (1)
- trocada (1)
- umbigo (1)
- vermelho (1)
- vinte (1)

## Frases que não saíram certas

- «hum a fralda tinha só xixi troquei às onze e meia da manhã»: hora de nappy: 11:50 · por usar: onze
- «biberão às onze da manhã cento e trinta e outro à uma da tarde noventa»: perdido: bottle · por usar: noventa
- «o menino emborcou cento e setenta de leite adaptado num instante»: não percebido: bottle · por usar: emborcou, cento, setenta, leite, adaptado
- «mediu sessenta e dois centímetros na consulta»: 1 registo(s) a mais
- «o garoto mijou a fralda às nove em ponto da manhã»:  · por usar: mijou
- «tirei leite dos dois lados deu cento e quarenta»:  · por usar: cento, quarenta
- «epá ferrou no sono há vinte minutos até que enfim»: não percebido: sleep · por usar: ferrou, sono, vinte
- «cocó às cinco xixi às seis»: perdido: nappy; inventado: nappy.wet=true
- «a fralda estava seca mas mudei à mesma»: inventado: nappy.cons=hard
- «então mamou às oito às dez e agora às onze e meia»: perdido: breast; perdido: breast · por usar: dez, onze
- «dei-lhe o paracetamol às sete da tarde estava com trinta e oito e meio»: não percebido: temp · por usar: trinta, oito
- «a fralda das nove tinha cocó preto»: 
- «o puto comeu a sopa toda e bebeu sessenta de água»: tipo bottle em vez de note
- «vomitou às quatro e às seis»: perdido: symptom
- «a bebé fez cocó durinho às bolinhas coitada»:  · por usar: durinho
- «tirei setenta e cinco da esquerda e cinquenta da direita»: não percebido: pump; perdido: pump · por usar: tirei, setenta, cinco, esquerda, cinquenta, direita
- «mamou há uma hora e um quarto»: 
- «dormiu quarenta e cinco minutos no carrinho»: 
- «banho biberão cento e noventa e cama às oito»: hora de bottle: 20:00; perdido: sleep
- «peso sete quilos e duzentos e cinquenta altura sessenta e seis»: perdido: height · por usar: sessenta, seis
- «está mamando na direita há cinco minutos»: não percebido: breast · por usar: mamando, direita, cinco
- «bebeu um biberanito de noventa há três quartos de hora»:  · por usar: tres
- «febre trinta e nove às quatro e meia da tarde dei brufen logo a seguir»: hora de med sem destaque
- «o moço está chorando muito com dores de barriga»: não percebido: symptom · por usar: chorando, dores, barriga
- «cocó esverdeado com ranho às oito e quarenta»: falta cons em nappy · por usar: ranho
- «dei três gotinhas de vitamina D antes do banho»: falta dose em med · por usar: gotinhas
- «ela mamou às duas às quatro e meia e às seis da manhã»: perdido: breast; perdido: breast · por usar: quatro, seis
- «almocinho de canja com arroz comeu tudo à uma e meia da tarde»: food de solid: almocinho can ja com arroz tudo em vez de canja com arroz; valor sem destaque: food de solid
- «a nossa pequena bolsou leite azedo depois da mamada»: perdido: breast
- «esta criança tossiu a tarde inteira e tem ranho no nariz»: 1 registo(s) a mais
- «deitou-se às sete e quarenta e cinco da tarde»: não percebido: sleep · por usar: deitou-se, sete, quarenta, cinco
- «comeu peixinho com legumes e sobremesa foi pera»: food de solid: sobremesa pera em vez de peixinho com legumes pera; valor sem destaque: food de solid; 1 registo(s) a mais
- «o umbigo está vermelho e com mau cheiro»: não percebido: symptom · por usar: umbigo, vermelho, mau, cheiro
- «mamou ai espera esquerda vinte minutos às onze da noite»: 
- «deu-se-lhe supositório de ben-u-ron à uma menos um quarto»: falta dose em med · por usar: deu-se-lhe
- «a menina arrotou e bolsou um niquinho»: tipo symptom em vez de note; perdido: symptom
- «biberão cento e cinquenta mas só bebeu noventa»: ml de bottle: 150 em vez de 90; valor sem destaque: ml de bottle
- «mamou de dois lados oito minutos em cada um às sete e meia»: min de breast: 8 em vez de 16; valor sem destaque: min de breast
- «dei-lhe meia maçã cozida e um bocadinho de pão»: food de solid: meia cozida e um bocadinho pão em vez de maçã cozida pão; valor sem destaque: food de solid
- «a mamada das nove foi curtinha cinco minutos só»:  · por usar: curtinha, cinco
- «ele obrou bem obradinho às dez da manhã»: não percebido: nappy · por usar: obrou, obradinho, dez
- «caiu do sofá mas não se magoou graças a Deus»: perdido: note · por usar: caiu
- «mamou às seis da manhã dos dois lados não só do direito»: side de breast: B em vez de R; valor sem destaque: side de breast · por usar: direito
- «tomou a vitamina de manhã e o antibiótico ao meio-dia»: hora de med: 12:00; perdido: med
- «está constipado e entupido coitadinho do menino»: não percebido: symptom · por usar: constipado, entupido
- «ó filha ele mamou não mamou foi biberão oitenta»: 1 registo(s) a mais
- «fechou os olhinhos às dez e três quartos»: tipo note em vez de sleep; hora de sleep: 22:03
- «mamou esquerda dez direita cinco às onze e cinquenta»:  · por usar: dez, cinco
- «pus-lhe creme no rabinho que estava assado»: tipo bath em vez de symptom · por usar: assado
- «comeu papa cerelac às dez e meia da manhã e cagou logo a seguir»: perdido: nappy
- «ele mamou esquerda às três e às cinco e meia da tarde direita»: side de breast: B em vez de L; valor sem destaque: side de breast; perdido: breast
- «deitei o menino às dez da noite mas só adormeceu às dez e meia»: hora de sleep: 22:00 · por usar: dez, dez
- «cresceu tanto já tem cinquenta e oito centímetros e cinco quilos e meio»: kg de weight: 5 em vez de 5.5; valor sem destaque: kg de weight · por usar: cresceu
- «não bebeu nada às seis mas às sete e meia bebeu duzentos»: hora de bottle: 18:00; 1 registo(s) a mais
- «estás a ouvir isto grava bem»: 
- «ó Zé põe a mesa que o almoço está pronto»: 
- «amanhã tenho de ir às finanças às nove da manhã»: 
- «o Porto ganhou dois a um que jogaço»: 
- «achas que ela já devia estar a comer sopa»: 1 registo(s) a mais
- «no meu tempo dava-se mama até aos dois anos»: 1 registo(s) a mais
- «vou ali à loja buscar pão e já venho»: 1 registo(s) a mais
- «temos de comprar fraldas que já só há duas»: 1 registo(s) a mais
- «a tua prima teve gémeos dois rapazes»: 
- «a consulta é quinta às dez e meia não te esqueças»: 1 registo(s) a mais
- «o comboio das seis vem atrasado vinte minutos»: 
- «liga à tua mãe que ela já telefonou três vezes»: 
- «a que horas é que lhe deste o biberão»: 1 registo(s) a mais
- «dormi três horas esta noite estou de rastos»: 
- «fiz arroz de pato para o jantar de domingo»: 1 registo(s) a mais
- «deixa estar que eu levanto-me se ela acordar»: 1 registo(s) a mais
- «ainda não mamou desde manhã estou preocupada»: 1 registo(s) a mais
- «está um calor de rachar trinta e oito graus à sombra»: 1 registo(s) a mais
- «o carro foi à inspeção e chumbou nos travões»: 
- «comi umas migas ao almoço que estavam uma maravilha»: 
- «se ele fizer cocó avisa-me»: 1 registo(s) a mais
- «o peixe hoje estava a doze euros o quilo»: 1 registo(s) a mais
- «apaga a luz e fecha a porta devagarinho»: 
- «tenho de lavar os biberões e esterilizar tudo»: 1 registo(s) a mais
- «parece que vem aí mau tempo outra vez»: 
- «o pediatra disse para dar vitamina D todos os dias»: 2 registo(s) a mais
- «vou fazer uma sopa para o menino comer logo»: 1 registo(s) a mais
- «não sei se hei de dar banho hoje ou amanhã»: 1 registo(s) a mais
- «passa-me aí a chupeta que está em cima da mesa»: 
- «lembra-me de comprar ben-u-ron na farmácia»: 1 registo(s) a mais
- «a vizinha de baixo está sempre a reclamar do barulho»: 
- «a minha tensão estava a catorze e meio»: 
- «o leite adaptado subiu para vinte e dois euros»: 
- «vamos dar-lhe banho daqui a meia hora»: 1 registo(s) a mais
- «já viste se a porta está trancada»: 
- «tomei os comprimidos da tensão às oito»: 
- «a reunião das duas foi cancelada»: 
- «ela é tão linda a dormir não é»: 1 registo(s) a mais
- «hoje ainda não fez cocó nenhum»: 1 registo(s) a mais
- «o avô adormeceu no sofá a ver a bola»: 1 registo(s) a mais
- «a vaca deu vinte litros de leite hoje»: 
- «podes aquecer o leite enquanto eu a visto»: 
- «vou chegar atrasado ao trabalho outra vez»: 
- «o cão fez xixi no tapete da sala»: 1 registo(s) a mais
- «mamou os dois lados primeiro sete minutos depois nove»: min de breast: 7 em vez de 16; valor sem destaque: min de breast
- «a fralda da noite só xixi mudei às dez e um quarto»: hora de nappy: 22:35 · por usar: dez
- «o menino bebeu chazinho e sujou a fralda às quatro»: tipo bottle em vez de note · por usar: chazinho, sujou
- «tirei leite dez minutos de cada lado e só deu quarenta»: falta side em pump; min de pump: 10 em vez de 20; valor sem destaque: min de pump · por usar: quarenta
- «acordou da sesta às duas menos dez toda bem disposta»: hora de woke: 14:05; 1 registo(s) a mais · por usar: acordou
- «a moça adormeceu às nove e meia da noite e às dez acordou outra vez»: tipo note em vez de sleep
- «o buzico acordou às cinco da tarde e quer biberão»: 1 registo(s) a mais
- «noite horrível acordou à uma às três e às cinco»: perdido: woke; perdido: woke · por usar: tres, cinco
