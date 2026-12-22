# Frases faladas em português europeu

Comando: `node tests/voz/falado.js --conjunto tests/voz/conjuntos/tester-f2.txt --relatorio f2.md --json ../f2-voz-aux/nova.json` · 2026-12-22 06:08 UTC · versão 104 · conjunto tester-f2.txt

| Medida | Valor |
|---|---|
| Frases | 210 |
| Registos esperados | 193 |
| Palavras de registo (p) | 693 |
| Palavras de registo por usar | 38 (5,5%) |
| Frases em que tudo saiu certo | 153 (72,9%) |
| Registos perdidos | 5 |
| Registos a mais | 18 |
| Valores inventados | 3 |
| Horas erradas sem aviso | 4 |
| Partes «Não percebi» | 22 |
| Conversa sem registo que deu um registo | 14 de 51 |

## Palavras de registo por usar

- dez (4)
- oito (3)
- 37 (2)
- cinco (2)
- mamou (2)
- ml (2)
- sete (2)
- vinte (2)
- 23 (1)
- 5 (1)
- 6 (1)
- 8 (1)
- amarelo (1)
- brasas (1)
- caquinha (1)
- direita (1)
- encharcada (1)
- esquerda (1)
- gomitou (1)
- mamas (1)
- medi (1)
- meia-noite (1)
- mililitros (1)
- nove (1)
- quarenta (1)
- rijo (1)
- termometro (1)

## Frases que não saíram certas

- «mamou hora e meia atrás na direita»: inventado: breast.min=90
- «agarrou-se à mama às 22 e 45 e só largou às 23 e 5»: 1 registo(s) a mais · por usar: 23, 5
- «era cento e oitenta mas ele só bebeu cento e quarenta»: ml de bottle: 180 em vez de 140; valor sem destaque: ml de bottle · por usar: quarenta
- «mudei a fralda à uma e meia da manhã tinha as duas coisas»: 
- «fralda com cocó não é só xixi enganei-me»: inventado: nappy.dirty=true
- «fez cocó com ranho esta manhã às sete e um quarto»: hora de nappy: 07:40 · por usar: sete
- «fez a caquinha às duas e meia»: não percebido: nappy · por usar: caquinha
- «passou pelas brasas uns vinte minutos no carro»: não percebido: sleep · por usar: brasas, vinte
- «já adormeceu eram para aí umas nove e um quarto»:  · por usar: nove
- «a temperatura estava a 36 vírgula 8 às dez»:  · por usar: dez
- «está quentinho tem 37 e 6 medi há dez minutos»: não percebido: temp · por usar: 37, 6, medi, dez
- «dei brufen dois e meio ml à uma»: dose de med: 0,5 ml em vez de 2.5 ml; valor sem destaque: dose de med
- «teve cólicas chorou imenso das nove às dez»: hora de symptom: 22:30; 1 registo(s) a mais
- «gomitou às oito e vinte o rapazinho»: não percebido: symptom · por usar: gomitou, oito, vinte
- «foi à balança tem cinco quilos e oitocentos»: 
- «então foi assim às quatro biberão de cento e cinquenta às cinco cocó e às seis banho»: 
- «mamou às três às cinco e às oito»: perdido: breast; perdido: breast · por usar: cinco, oito
- «xixi às quatro e cocó às cinco e um quarto»: perdido: nappy; inventado: nappy.dirty=true · por usar: cinco
- «esta noite mamou à uma e às quatro e um quarto»: 
- «vomitou às dez depois ficou bem e bebeu 100 às onze»: 
- «mamou nove minutos à esquerda e quatro à direita às três e meia fralda seca»: hora de breast: 16:01; side de breast: L em vez de B; valor sem destaque: side de breast; min de breast: 9 em vez de 13; valor sem destaque: min de breast; falta rm em breast; 1 registo(s) a mais · por usar: direita
- «banho às oito e meia biberão às nove 180 ml e na cama às nove e meia»: perdido: sleep
- «o termómetro marcou 38 não 37 e 8»: perdido: temp · por usar: termometro, 37, 8
- «faltavam dez para a meia-noite quando mamou»: não percebido: breast · por usar: dez, meia-noite, mamou
- «fez cocó há duas horas e meia»: hora de nappy: 10:25
- «era uma da manhã quando ele mamou na esquerda»: não percebido: breast · por usar: mamou, esquerda
- «o pai fez o almoço e o menino mamou ao meio-dia»: 
- «está a chover muito não saímos de casa e ela dormiu duas horas»: 
- «eu comi uma sopa às sete e ele bebeu cento e vinte às sete e meia»: 
- «a minha sogra telefonou às dez e entretanto ele fez xixi»: 
- «o teu pai adormeceu no sofá outra vez»: 1 registo(s) a mais
- «vou agora mudar-lhe a fralda»: 1 registo(s) a mais
- «achas que lhe dê o ben-u-ron ou espero»: 1 registo(s) a mais
- «compra 200 gramas de fiambre e um litro de leite»: 
- «liga à pediatra a perguntar da vacina»: 1 registo(s) a mais
- «a avó vem cá no domingo almoçar»: 
- «o banho da cadela demorou uma hora»: 1 registo(s) a mais
- «já puseste a roupa a secar»: 
- «o bebé da vizinha mede sessenta centímetros»: 1 registo(s) a mais
- «a farmácia fecha às sete vai buscar as gotas»: 1 registo(s) a mais
- «queria pô-lo a dormir a sesta às duas»: 1 registo(s) a mais
- «cortei-me na mão esquerda com a faca»: 1 registo(s) a mais
- «o avô foi medir a tensão deu catorze e oito»: 
- «ó mãe onde é que está o termómetro»: 1 registo(s) a mais
- «pagámos vinte e cinco euros pelas fraldas»: 1 registo(s) a mais
- «eu hoje só comi uma banana e um iogurte»: 
- «o irmão mais velho foi tomar banho às três»: 1 registo(s) a mais
- «estão trinta e oito graus em Beja não se pode»: 1 registo(s) a mais
- «passa a ferro os bodies e arruma a mala do bebé»: 1 registo(s) a mais
- «a cabra deu dois litros de leite hoje de manhã»: 
- «deixa ver se ele adormece daqui a dez minutos»: 
- «o voo para a Terceira sai às seis e quarenta»: 
- «espera aí que está alguém a bater à porta»: 
- «dormiu uma hora e um quarto e acordou agora»: min de sleep: 60 em vez de 75; valor sem destaque: min de sleep
- «deitei-o às dez da noite e só acordou às seis e meia da manhã»: tipo note em vez de sleep
- «acordou há cinco minutos da sesta»: 1 registo(s) a mais
- «deitou-se à uma e acordou às duas e meia todo suado»: tipo note em vez de sleep
