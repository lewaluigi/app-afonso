NÃO APROVADA: commit b7e53f3b95192bfef55fbd31607f134d4c98d533

# Verificação independente 15 da 107b

SHA lido com git rev-parse HEAD na pasta b107 (guarda-107b). Ensaiado numa cópia só minha, comparado com 231b949 e e962aa2.
Corrido na app, num navegador de cada vez, com frases escritas e em conversa. Não corri as zonas nem o "Verificar tudo".

## Em resumo

- A família do relatório 14 está corrigida, menos quando a frase tem «todo» ou «toda» antes de «muito mole».
- Nas doses nada fica gravado sem escolha. Com dois medicamentos e um biberão, porém, voltou o caso do relatório 10 em que só se oferece a dose errada.
- A app abre, sem erros de JavaScript.

## O que obriga a nova ronda

### 1. «… todo, muito mole» (pt e pt-BR, escrito)

Tinham o 112 no 231b949 e agora não têm:
- «vomitou o leite todo, muito mole» (pt e pt-BR) e «vomitou o leite todo muito mole», sem vírgula
- «vomitou a papa toda, muito mole», «vomitou a sopa toda, muito mole», «vomitou a comida toda, muito mole», «bolsou o leite todo, muito mole», «cuspiu a papa toda, muito mole»
- «não comeu a sopa toda, muito mole», «não comeu a papa toda, muito mole», «não bebeu o leite todo, muito mole», «bebeu o leite todo, muito mole», «rejeitou a fruta toda, muito mole»
- «sujou a fralda toda, muito mole», «molhou a cama toda, muito mole»

O que aparece: a lista normal (um sintoma, uma refeição ou uma nota), sem aviso.
Com «e» está bem («vomitou o leite todo e muito mole», «vomitou a papa toda e muito mole»), e com verbo também («vomitou o leite todo, está muito mole»). Em conversa nunca tiveram o 112.
«Vomitou a sopa toda, muito mole» já vinha no relatório 14. As outras são da mesma forma e também não o tinham no e962aa2.

Causa, lida em web-beta/nlu.js: HURT_LIMP junta «todo» e «toda» às palavras que dão força a «mole», e aceita uma vírgula a seguir. Em «vomitou o leite todo, muito mole» o sinal passa a ser «todo, muito mole», e o que fica antes é «vomitou o leite», sem vírgula. Assim a regra do outro lado da vírgula, com NLU_HURT.refuse, nunca chega a ser usada.

Sugestão: não deixar a vírgula entrar no sinal quando a palavra antes dela é «todo» ou «toda» («todo mole» continua a contar). E aplicar NLU_HURT.refuse também quando não há vírgula, por causa de «vomitou o leite todo muito mole».

### 2. Dois medicamentos e um biberão: só se oferece a dose errada

Frase: «dei 3 ml de paracetamol 4 ml de brufen acabou o biberão cinco ml»
1. «5 ml: foi leite ou um medicamento?» Resposta: «Medicamento».
2. Folha «Confirma a toma», 1 de 2, Paracetamol: só há o botão «Ouvi: 5 ml». O texto diz «Na frase há outra quantidade: cinco ml», quando a outra é 3 ml.
3. Com dois toques («Ouvi: 5 ml» e «Confirmar toma») fica Paracetamol 5 ml, quando a pessoa disse 3 ml.

O mesmo em inglês: «gave 3 ml of calpol and 4 ml of nurofen he finished the bottle five ml» só oferece «I heard: 5 ml» para o Calpol. Em espanhol, «le di 3 ml de apiretal 4 ml de dalsy acabó el biberón 90 ml» só oferece «Oí: 90 ml» para o Apiretal.

É o ponto 3 do relatório 10, agora com dois medicamentos. No e962aa2 estava bem: oferecia «Ouvi: 3 ml» e «Ouvi: 5 ml». O 231b949 tinha o mesmo defeito.
Nada vem escolhido e a frase está à vista, mas o aviso aponta para a quantidade errada.

Causa, lida em web-beta/rede.js: mdGlued sai logo quando há mais de um medicamento. Fica só a quantidade que veio da pergunta do leite.
Sugestão: com dois medicamentos, ou não oferecer nada (como já acontece com o Brufen, na folha 2 de 2), ou oferecer também a dose colada ao nome. O aviso deve dizer 3 ml.

## Doses: o que está bem

82 percursos até ao fim (as 24 conversas de sempre e 43 frases, nas 5 línguas, algumas com mais de uma resposta):
- Nenhuma dose gravada sem escolha. Nenhuma vem escolhida.
- «dei 3 ml de paracetamol acabou o biberão cinco ml» e os equivalentes nas 5 línguas: com «Medicamento» oferece 3 ml e 5 ml; com «Foi leite» oferece 3 ml e grava o biberão de 5 ml.
- Frasco: «dei 5 ml de paracetamol 100 mg/5 ml», «dei paracetamol 120 mg por 5 ml», «dei brufen 20 mg/ml 4 ml», «gave 5 ml of calpol 120 mg/5 ml», «le di dalsy 100 mg en 5 ml», «doliprane 120 mg pour 5 ml»: não oferecem nenhuma dose, pedem que se escreva.
- «Por dia»: «dei 3 ml de brufen 3 vezes por dia», «dei 9 ml por dia de brufen», «le di 3 ml de apiretal al día»: também não oferecem.
- Dois medicamentos sem pergunta do leite: ficam duas tomas, cada uma com a dose por escrever. No e962aa2 ofereciam a dose certa («Ouvi: 3 ml», «Ouvi: 4 ml»). É mais trabalho para a pessoa, mas não é perigoso.

## Lotes anteriores, contra o 231b949

Avisos no 231b949 / e962aa2 / b7e53f3:

| Lote | Escrito | Conversa |
|---|---|---|
| Perigo de vida (157) | 113 / 157 / 157 | 89 / 157 / 157 |
| Perigo de vida, segundo (135) | 76 / 130 / 130 | 59 / 126 / 126 |
| «Mole» com outros verbos (47) | 37 / 47 / 47 | 7 / 47 / 47 |
| Relatório 12 (133) | 119 / 127 / 127 | 77 / 123 / 123 |
| Dois factos seguidos (78) | 76 / 78 / 78 | 49 / 78 / 78 |
| Relatório 13 (136) | 129 / 136 / 136 | 83 / 131 / 131 |
| Relatório 14 (92) | 82 / 79 / 89 | 29 / 73 / 86 |
| Relatório 14, combinações (143) | 135 / 107 / 139 | 57 / 98 / 136 |

Nenhuma frase destes lotes perdeu o 112 face ao e962aa2. As 4 combinações que faltam escritas são «cocó líquido» e «cocó preto» com «e muito mole» ou com vírgula, que continuo a achar ambíguas.

## Notas

1. Também perderam o 112 face ao 231b949, escrito, e não os conto: «deixou a papa e muito mole», «deixou a sopa toda, muito mole» e «fez alergia à papa e muito mole». «Deixou» podia juntar-se às recusas.
2. Frases normais que passaram a mostrar o 112 e não mostravam no e962aa2 (escrito e conversa):
   - com «pouco», «sem» ou «não» ditos do próprio cocó: «fez pouco cocó, muito mole», «cocó com pouco muco, muito mole», «fez cocó sem cheiro, muito mole», «cocó não é duro, é muito mole», «cocô sem sangue, bem mole», «selles sans sang, très molles»;
   - de coisas: «roupa lavada e muito mole», «a manta é fofa e muito mole», «o brinquedo é de pano e muito mole», «a cama é muito mole».
   As do cocó são as mais prováveis no dia a dia. A maior parte já aparecia escrita no 231b949. Bastava a recusa não contar quando vem depois de «cocó».
3. Estômago: «amaneció con el estómago flojito», «tiene el estómago flojo» e «o estômago dele está mole» não mostram o 112, como pedido. «Le duele el estómago está muy flojo» e «tiene el estómago duro no reacciona» mostram, e bem. «Anda flojo del estómago» e «anda flojito de la panza» ainda o mostram.
4. «dei 3 ml de paracetamol sobraram 5 ml no frasco» e «o frasco de paracetamol tem 100 ml dei 3 ml» criam biberões. A app pergunta sempre se foi leite antes de guardar.

## Confirmações

- A app abre, sem erros de JavaScript nestes ensaios.
- Lista por guardar com «Registar o que aconteceu» e «Guardar»: volta, nas 5 línguas.
- Privacidade: a diferença de código só mexe na leitura das frases e na folha da toma. Li-o, não fiz ensaio próprio.
