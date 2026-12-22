# Frases faladas em português europeu

Comando: `node tests/voz/falado.js --conjunto ../f4-voz-aux/voz200.txt --relatorio ../f4-voz-aux/r105.md --json ../f4-voz-aux/r105.json` · 2026-12-22 07:30 UTC · versão 105 · conjunto voz200.txt

| Medida | Valor |
|---|---|
| Frases | 200 |
| Registos esperados | 183 |
| Palavras de registo (p) | 642 |
| Palavras de registo por usar | 34 (5,3%) |
| Frases em que tudo saiu certo | 132 (66,0%) |
| Registos perdidos | 8 |
| Registos a mais | 15 |
| Valores inventados | 6 |
| Horas erradas sem aviso | 10 |
| Partes «Não percebi» | 30 |
| Conversa sem registo que deu um registo | 9 de 50 |

## Palavras de registo por usar

- dez (3)
- noventa (2)
- vinte (2)
- 37 (1)
- 38 (1)
- 4 (1)
- 6 (1)
- beber (1)
- benurao (1)
- bomba (1)
- bombei (1)
- caminha (1)
- cento (1)
- cinco (1)
- direito (1)
- duro (1)
- esquerda (1)
- hora (1)
- horita (1)
- mililitros (1)
- nove (1)
- o-o (1)
- oitenta (1)
- pequeno-almoco (1)
- presentinho (1)
- quarenta (1)
- seis (1)
- sete (1)
- trambolhao (1)
- tres (1)

## Frases que não saíram certas

- «ela mamou da direita dez e da esquerda sete»: inventado: breast.min=17
- «esteve agarradinho à mama uma meia horinha»: 1 registo(s) a mais
- «tomou o leitinho todo, cento e oitenta»: não percebido: bottle · por usar: cento, oitenta
- «fiz-lhe cento e cinquenta mas deixou trinta no fundo portanto bebeu cento e vinte»: ml de bottle: 150 em vez de 120; valor sem destaque: ml de bottle · por usar: vinte
- «setenta do meu leite no biberão às sete e meia da tarde»: 
- «só mamou meio biberão, o malandro»: 1 registo(s) a mais
- «demos-lhe um biberão há uma horita com cento e dez»: hora de bottle: 22:30 · por usar: horita
- «olha ele bebeu eh cento e e dez não cento e vinte ao meio da noite à uma»: 
- «ai filha que cagadela que ele deu, era tudo verde»: falta color em nappy
- «xixi à uma e às duas e meia cocó»: perdido: nappy; inventado: nappy.dirty=true
- «fez um presentinho na fralda às cinco e um quarto»:  · por usar: presentinho
- «cocó preto e pegajoso, tipo mecónio»: color de nappy: black em vez de meconium; valor sem destaque: color de nappy
- «está a fazer ó-ó desde a uma e meia»: não percebido: sleep · por usar: o-o
- «caiu no sono há um bocadinho»: perdido: sleep
- «a sesta da manhã foi das nove e um quarto às dez»: hora de sleep: 10:35 · por usar: nove, dez
- «dormiu duas horinhas e acordou às três menos vinte»: hora de sleep: 00:00
- «a menina está quentinha, o termómetro deu trinta e oito e dois»: 
- «tinha 38 e 4 às sete e agora já está com 37 e 6»: não percebido: temp; não percebido: temp · por usar: 38, 4, sete, 37, 6
- «dei-lhe o benurão às oito da noite cinco mililitros»: tipo bottle em vez de med; falta med em med; falta dose em med · por usar: benurao
- «pus-lhe um supositório de paracetamol às dez»: inventado: med.dose=1 supositorio
- «dei-lhe o aero-om antes de mamar por causa das cólicas»: 
- «papinha de aveia às nove e meia, comeu tudo»: 1 registo(s) a mais
- «estive com a bomba vinte minutos do lado direito e saíram quarenta e cinco»: perdido: pump · por usar: bomba, vinte, direito, quarenta, cinco
- «bombei noventa há meia hora»: não percebido: pump · por usar: bombei, noventa, hora
- «pesou sete e duzentos na enfermeira»: kg de weight: 7 em vez de 7.2; valor sem destaque: kg de weight
- «caiu do sofá às seis e bateu com a cabeça»: perdido: note
- «deu um trambolhão há dez minutos mas está bem»: não percebido: note · por usar: trambolhao, dez
- «chorou muito das oito às nove com cólicas»: hora de symptom: 20:00
- «foi à consulta às onze e a médica disse que está ótimo»: 
- «às dez biberão de cento e cinquenta, às dez e um quarto xixi, às dez e meia caminha»: perdido: sleep · por usar: caminha
- «esta noite mamou à uma, às três e meia e às seis»: 
- «mamou dez minutos às onze da esquerda, bolsou e adormeceu às onze e meia»: hora de symptom sem destaque
- «ele tomou o pequeno-almoço às nove, papa, e às dez e meia comeu meia maçã cozida»: hora de solid: 11:55; food de solid: meia meia cozido em vez de maçã; valor sem destaque: food de solid · por usar: pequeno-almoco
- «ontem à tarde caiu do carrinho»: perdido: note
- «bebeu o leite às cinco em ponto, cento e»: inventado: bottle.ml=100
- «mamou por volta das nove e meia, dez menos um quarto»:  · por usar: dez
- «xixi às zero e trinta e cocó às cinco»: perdido: nappy; inventado: nappy.dirty=true
- «a fralda foi mudada pelas seis e picos, xixizinho»: hora de nappy: 19:35; 1 registo(s) a mais · por usar: seis
- «são dez e vinte e cinco e acabou de beber noventa»: não percebido: bottle · por usar: beber, noventa
- «dei-lhe o brufen agora, dois e meio»: falta dose em med
- «está com febre outra vez coitadinho»: perdido: symptom
- «teve quinze minutos em cada mama às dez e um quarto»: inventado: breast.min=30
- «ó filha a que horas é que ele costuma mamar»: 1 registo(s) a mais
- «o Benfica ganhou três a um»: 
- «eu cá dormi pessimamente esta noite, umas quatro horas»: 
- «o leite do supermercado está a um euro e vinte»: 
- «espera aí que estão a tocar à campainha»: 
- «a filha da vizinha já pesa oito quilos»: 1 registo(s) a mais
- «põe a sopa ao lume que são onze e meia»: 1 registo(s) a mais
- «não vomitou, foi só o susto»: 
- «a médica disse que com trinta e oito e meio se dá paracetamol»: 2 registo(s) a mais
- «às nove começa o jogo»: 
- «hoje quem muda a fralda és tu»: 1 registo(s) a mais
- «a próxima vacina é daqui a duas semanas»: 1 registo(s) a mais
- «quem me dera dormir oito horas seguidas»: 
- «ele deve estar com fome não achas»: 
- «ai que lindo que ele está hoje»: 
- «esqueci-me de lhe dar a vitamina»: 1 registo(s) a mais
- «ó Manel anda cá ver isto»: 
- «um dois três experiência»: 
- «cuidado que ele ainda cai do sofá»: 
- «o biberão está a aquecer»: 1 registo(s) a mais
- «de quanto em quanto tempo se pode dar brufen»: 1 registo(s) a mais
- «olha estás a gravar isto ou não»: 
- «acordou às sete menos dez todo contente»: 1 registo(s) a mais
- «acordou às quatro e vinte, mamou da esquerda e voltou a adormecer às quatro e quarenta»: hora de breast sem destaque
- «acordou às oito, mudei a fralda, tinha cocó, e mamou às oito e vinte da direita»: hora de nappy sem destaque
- «ele acordou à uma e meia, dei-lhe cem de leite e voltou a dormir às duas»: hora de bottle sem destaque
