# Frases faladas em português europeu

Comando: `node tests/voz/falado.js --conjunto ../f4-voz-aux/voz200.txt --relatorio ../f4-voz-aux/r101.md --json ../f4-voz-aux/r101.json --raiz /home/testes/live/v101/web` · 2026-12-22 07:30 UTC · versão 101 · conjunto voz200.txt

| Medida | Valor |
|---|---|
| Frases | 200 |
| Registos esperados | 183 |
| Palavras de registo (p) | 642 |
| Palavras de registo por usar | 83 (12,9%) |
| Frases em que tudo saiu certo | 72 (36,0%) |
| Registos perdidos | 11 |
| Registos a mais | 37 |
| Valores inventados | 8 |
| Horas erradas sem aviso | 13 |
| Partes «Não percebi» | 51 |
| Conversa sem registo que deu um registo | 27 de 50 |

## Palavras de registo por usar

- dez (7)
- tres (5)
- sete (4)
- cento (3)
- nove (3)
- oito (3)
- seis (3)
- trinta (3)
- hora (2)
- noventa (2)
- vinte (2)
- 37 (1)
- 38 (1)
- 4 (1)
- 6 (1)
- adormecer (1)
- aero-om (1)
- amarelo (1)
- amoxicilina (1)
- barriga (1)
- bateu (1)
- beber (1)
- benurao (1)
- biberon (1)
- bombei (1)
- borbulhinhas (1)
- borrou-se (1)
- brasas (1)
- cagadela (1)
- caiu (1)
- caminha (1)
- cem (1)
- cinco (1)
- duro (1)
- esquerda (1)
- ferro (1)
- gota (1)
- gotinhas (1)
- horinha (1)
- horinhas (1)
- horita (1)
- leitinho (1)
- liquido (1)
- mijou-se (1)
- o-o (1)
- oitenta (1)
- pequeno-almoco (1)
- presentinho (1)
- ranho (1)
- sessenta (1)
- sono (1)
- sujou (1)
- termometro (1)
- trambolhao (1)
- verde (1)
- vigantol (1)
- virgula (1)

## Frases que não saíram certas

- «o menino pegou na maminha às duas e tal, foi mais ou menos dez minutinhos»:  · por usar: dez
- «ela mamou da direita dez e da esquerda sete»: falta lm em breast; falta rm em breast · por usar: dez, sete
- «mamou às seis e meia hum acho que foi a esquerda, foi foi a esquerda»:  · por usar: esquerda
- «a mãe deu-lhe mama há coisa de vinte minutos»: inventado: breast.min=20
- «mamou cinco minutos e adormeceu na mama»: 
- «dei de mamar às nove menos um quarto do lado direito uns doze minutos»: 
- «mamou na esquerda, ai não, minto, na direita»: side de breast: B em vez de R; valor sem destaque: side de breast
- «ó pá mamou às cinco menos dez e às cinco e tal já estava a dormir»: 
- «esteve agarradinho à mama uma meia horinha»: 1 registo(s) a mais · por usar: horinha
- «bebeu cento e vinte de leite às oito menos cinco»: 
- «biberão de cento e cinquenta mililitros de leite adaptado à meia noite menos um quarto»: 
- «tomou o leitinho todo, cento e oitenta»: não percebido: bottle · por usar: leitinho, cento, oitenta
- «fiz-lhe cento e cinquenta mas deixou trinta no fundo portanto bebeu cento e vinte»: ml de bottle: 150 em vez de 120; valor sem destaque: ml de bottle · por usar: cento, vinte
- «setenta do meu leite no biberão às sete e meia da tarde»: 
- «ela bebeu noventa às seis e mais sessenta às nove e meia»: perdido: bottle · por usar: sessenta, nove
- «só mamou meio biberão, o malandro»: 1 registo(s) a mais
- «demos-lhe um biberão há uma horita com cento e dez»: hora de bottle: 22:30 · por usar: horita
- «olha ele bebeu eh cento e e dez não cento e vinte ao meio da noite à uma»:  · por usar: cento
- «ai filha que cagadela que ele deu, era tudo verde»: não percebido: nappy · por usar: cagadela, verde
- «a cachopa sujou a fralda às dez e pouco»:  · por usar: sujou
- «mijou-se toda às cinco e meia»: não percebido: nappy · por usar: mijou-se, cinco
- «xixi à uma e às duas e meia cocó»: perdido: nappy; inventado: nappy.dirty=true
- «a fralda tinha cocó com ranho»: falta cons em nappy · por usar: ranho
- «fez um presentinho na fralda às cinco e um quarto»:  · por usar: presentinho
- «cocó preto e pegajoso, tipo mecónio»: color de nappy: black em vez de meconium; valor sem destaque: color de nappy
- «o moço dormiu uma sestinha das duas às três e meia»: hora de sleep: 15:50 · por usar: tres
- «está a fazer ó-ó desde a uma e meia»: não percebido: sleep · por usar: o-o
- «pu-lo na cama à uma e dez e ferrou logo no sono»: não percebido: sleep · por usar: dez, sono
- «passou pelas brasas no carro uns vinte minutos»: não percebido: sleep · por usar: brasas, vinte
- «caiu no sono há um bocadinho»: perdido: sleep
- «a sesta da manhã foi das nove e um quarto às dez»: hora de sleep: 10:35 · por usar: nove, dez
- «dormiu duas horinhas e acordou às três menos vinte»: hora de sleep: 15:00; falta min em sleep; 1 registo(s) a mais · por usar: horinhas
- «adormeceu ao colo do pai há três quartos de hora»:  · por usar: tres
- «trinta e nove vírgula um às três da manhã e dei-lhe ben-u-ron»: tipo med em vez de temp; falta c em temp; perdido: med · por usar: trinta, nove, virgula
- «a menina está quentinha, o termómetro deu trinta e oito e dois»: não percebido: temp · por usar: termometro, trinta, oito
- «tinha 38 e 4 às sete e agora já está com 37 e 6»: não percebido: temp; não percebido: temp · por usar: 38, 4, sete, 37, 6
- «dei-lhe o benurão às oito da noite cinco mililitros»: tipo bottle em vez de med; falta med em med; falta dose em med · por usar: benurao
- «brufen dois mililitros e meio às treze e trinta»: dose de med: 2 ml em vez de 2,5 ml; valor sem destaque: dose de med
- «pus-lhe um supositório de paracetamol às dez»: inventado: med.dose=1 supositorio
- «ben-u-ron às duas e meia três mililitros e meio»: dose de med: 3 ml em vez de 3,5 ml; valor sem destaque: dose de med
- «dei-lhe amoxicilina quatro mililitros às nove»: tipo bottle em vez de med; falta med em med; falta dose em med · por usar: amoxicilina
- «dei-lhe o aero-om antes de mamar por causa das cólicas»: tipo breast em vez de med; falta med em med · por usar: aero-om
- «levou uma gota de vigantol às sete e meia»: não percebido: med · por usar: gota, vigantol, sete
- «dei-lhe soro no nariz às três e um quarto»: tipo symptom em vez de med; falta med em med
- «ferro às dez da noite»: não percebido: med · por usar: ferro, dez
- «papinha de aveia às nove e meia, comeu tudo»: 1 registo(s) a mais
- «a gaiata comeu açorda, adorou»: tipo breast em vez de solid; 1 registo(s) a mais
- «tirei leite da mama esquerda, deu sessenta mililitros»: 1 registo(s) a mais
- «extraí cento e dez das duas mamas às seis»: 
- «bombei noventa há meia hora»: não percebido: pump · por usar: bombei, noventa, hora
- «tirei leite às seis menos dez»: hora de pump: 18:00; inventado: pump.ml=10
- «pesou sete e duzentos na enfermeira»: kg de weight: 7 em vez de 7.2; valor sem destaque: kg de weight
- «caiu do sofá às seis e bateu com a cabeça»: perdido: note · por usar: caiu, seis, bateu
- «deu um trambolhão há dez minutos mas está bem»: não percebido: note · por usar: trambolhao, dez
- «chorou muito das oito às nove com cólicas»: hora de symptom: 20:00
- «foi à consulta às onze e a médica disse que está ótimo»: 1 registo(s) a mais
- «apareceram-lhe umas borbulhinhas na barriga»: não percebido: symptom · por usar: borbulhinhas, barriga
- «às dez biberão de cento e cinquenta, às dez e um quarto xixi, às dez e meia caminha»: perdido: sleep · por usar: caminha
- «esta noite mamou à uma, às três e meia e às seis»: não percebido: breast; perdido: breast · por usar: tres, seis
- «tinha trinta e oito e três às sete e meia, dei brufen às vinte para as oito»: tipo med em vez de temp; falta c em temp; não percebido: med · por usar: trinta, oito, tres, sete, oito
- «mamou dez minutos às onze da esquerda, bolsou e adormeceu às onze e meia»: hora de symptom sem destaque
- «bebeu cento e vinte às duas e dormiu das duas e meia às quatro menos dez»: 
- «ele tomou o pequeno-almoço às nove, papa, e às dez e meia comeu meia maçã cozida»: hora de solid: 11:55; food de solid: meia meia cozida em vez de maçã; valor sem destaque: food de solid · por usar: pequeno-almoco
- «ontem à tarde caiu do carrinho»: perdido: note
- «faltavam cinco para as duas quando adormeceu»: 
- «mamou faltavam dez para as seis»: 
- «comeu a papinha era uma e meia»: hora de solid: 15:20
- «bebeu o leite às cinco em ponto, cento e»: inventado: bottle.ml=100
- «mamou por volta das nove e meia, dez menos um quarto»:  · por usar: dez
- «xixi às zero e trinta e cocó às cinco»: perdido: nappy; inventado: nappy.dirty=true
- «a fralda foi mudada pelas seis e picos, xixizinho»: hora de nappy: 19:35; 1 registo(s) a mais · por usar: seis
- «são dez e vinte e cinco e acabou de beber noventa»: não percebido: bottle · por usar: beber, noventa
- «pronto pegou no peito esquerdo às cinco e um quarto e largou às cinco e meia»: 
- «ela borrou-se toda há um quarto de hora, amarelo líquido»: não percebido: nappy · por usar: borrou-se, hora, amarelo, liquido
- «dei-lhe o brufen agora, dois e meio»: falta dose em med
- «está com febre outra vez coitadinho»: perdido: symptom
- «teve quinze minutos em cada mama às dez e um quarto»: falta lm em breast; falta rm em breast; inventado: breast.min=15
- «não fez cocó mas fez muito xixi»: inventado: nappy.dirty=true
- «mamou bem às dez, não bolsou»: 1 registo(s) a mais
- «ó filha a que horas é que ele costuma mamar»: 1 registo(s) a mais
- «tens de comprar fraldas que já só há três»: 1 registo(s) a mais
- «amanhã às dez temos consulta na pediatra»: 1 registo(s) a mais
- «não te esqueças de lhe dar o ben-u-ron às oito»: 1 registo(s) a mais
- «ainda não fez cocó hoje»: 1 registo(s) a mais
- «o Benfica ganhou três a um»: 
- «se acordar às quatro dá-lhe cento e vinte»: 1 registo(s) a mais
- «eu cá dormi pessimamente esta noite, umas quatro horas»: 
- «logo à noite dou-lhe banho»: 1 registo(s) a mais
- «o avô tomou o comprimido da tensão às oito»: 
- «o leite do supermercado está a um euro e vinte»: 
- «ele não quis mamar»: 1 registo(s) a mais
- «achas que lhe devia dar mais leite»: 
- «espera aí que estão a tocar à campainha»: 
- «a filha da vizinha já pesa oito quilos»: 1 registo(s) a mais
- «põe a sopa ao lume que são onze e meia»: 1 registo(s) a mais
- «liga-me quando ele acordar»: 1 registo(s) a mais
- «vou buscar o biberão à cozinha»: 1 registo(s) a mais
- «não vomitou, foi só o susto»: 1 registo(s) a mais
- «está um calor hoje, trinta e oito graus à sombra»: 1 registo(s) a mais
- «tenho a mama direita a doer tanto»: 1 registo(s) a mais
- «a médica disse que com trinta e oito e meio se dá paracetamol»: 1 registo(s) a mais
- «às nove começa o jogo»: 
- «hoje quem muda a fralda és tu»: 1 registo(s) a mais
- «estava a ver se ele adormecia mas nada»: 1 registo(s) a mais
- «o teu pai comeu a sopa toda e foi-se deitar»: 1 registo(s) a mais
- «o autocarro passa às dez e um quarto»: 
- «já acabaram as toalhitas»: 
- «dá-me aí o termómetro se faz favor»: 
- «a próxima vacina é daqui a duas semanas»: 1 registo(s) a mais
- «quem me dera dormir oito horas seguidas»: 
- «ele deve estar com fome não achas»: 
- «no meu tempo dávamos papa aos três meses»: 1 registo(s) a mais
- «ai que lindo que ele está hoje»: 
- «comprei dois pacotes de fraldas por vinte euros»: 1 registo(s) a mais
- «daqui a bocado dou-lhe o lanche»: 
- «esqueci-me de lhe dar a vitamina»: 1 registo(s) a mais
- «ó Manel anda cá ver isto»: 
- «um dois três experiência»: 
- «cuidado que ele ainda cai do sofá»: 
- «o cão fez xixi na cozinha»: 1 registo(s) a mais
- «o biberão está a aquecer»: 1 registo(s) a mais
- «fui ao médico por causa das minhas costas»: 1 registo(s) a mais
- «de quanto em quanto tempo se pode dar brufen»: 1 registo(s) a mais
- «olha estás a gravar isto ou não»: 
- «acordou às sete menos dez todo contente»: 1 registo(s) a mais
- «acordou às quatro e vinte, mamou da esquerda e voltou a adormecer às quatro e quarenta»: hora de breast sem destaque; perdido: sleep · por usar: adormecer
- «acordou às oito, mudei a fralda, tinha cocó, e mamou às oito e vinte da direita»: hora de nappy sem destaque
- «ele acordou à uma e meia, dei-lhe cem de leite e voltou a dormir às duas»: tipo sleep em vez de bottle; hora de bottle sem destaque; falta ml em bottle; não percebido: sleep · por usar: cem
