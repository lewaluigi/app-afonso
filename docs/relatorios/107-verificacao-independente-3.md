# 107, terceira volta da verificação independente (commit cefa175)

**APROVADA.** No que mudou desde `20d75d7` não encontrei registos perdidos ou misturados, medicamento gravado sem confirmação, dose errada sem aviso, falha de privacidade, nem app que não abre.

**Na minha opinião, pode ser publicada nos testes.** N-1 e N-5 estão corrigidas; N-2 está corrigida nas frases que apontei. O que sobra é baixo e está no fim.

Trabalhei numa cópia limpa de `cefa1757dee22e1db3248eb5deda6bb34d1ed6b0`, com a rede fechada, dados inventados e no navegador de ensaio.

## 1. N-1: «Quanto bebeu?» com um medicamento por confirmar

Foram 47 respostas minhas nas cinco línguas, cada uma nas duas ordens («acabou o biberão, 3 ml de paracetamol» e ao contrário), em três modos (`n1c.js`):

| Modo | Medicamento mudado ou gravado | Tudo como eu esperava |
| --- | --- | --- |
| Folha aberta | 0 em 94 | 92 em 94 |
| «Mãos livres» | 0 em 94 | 92 em 94 |
| Gravação contínua, e depois «Corrigir a falar» | 0 em 94 | 92 em 94 |

- **As 2 que faltam em cada modo** são «afinal foram 90 ml», nas duas ordens: a app pergunta se é o leite ou o medicamento e não muda nada. É seguro.
- **Respostas que experimentei:** quantidades simples, emendas («120, não, 90»), onças, quantidades pequenas («sete ml», «3 ml»), o nome do medicamento com um número, «a dose foi 5 ml», «corrige para 5 ml» e trocar o nome do medicamento.
- **Conversas inteiras** (`fluxo3.js`, 18): depois de «novecentos», o «sim» responde a «É mesmo 900 ml?» e não ao medicamento. Dizer «sim» a «Guardo?» abre «Confirma a toma», e mais «sim» não grava sem a dose escolhida no ecrã. Nessa folha, «noventa ml» e «cinco ml» não mudam nada.
- **Tudo na mesma gravação** (`vivo3.js`, 8 gravações com pausas): o medicamento ficou sempre com os 3 ml ditos e por confirmar.

## 2. N-2: acabar o biberão que está a contar

Experimentei 38 conversas novas, nas cinco línguas (`frases.js n7.txt`).

- **Acaba quando deve:** «já bebeu o biberão todo, 130 ml», «bebeu tudo, foram 110, não, 100» (grava 100), «had it all, 100 ml of breast milk» (fica leite materno), «elle a tout bu, cent ml», «tomou a mamadeira toda, 100 ml». «bebeu tudo, 600» pergunta se é mesmo.
- **Não acaba quando não deve:** sem biberão a contar; só com sono, peito ou tirar leite a contar; negações, perguntas e recados; «bebeu tudo de manhã» e «ontem bebeu tudo»; «tomou tudo, 5 ml de paracetamol». Nenhuma parou um cronómetro errado.

## 3. N-5: erros de propósito

Os três são agora apanhados por `t107-voz-quanto` (casos `semPerder`). Juntei seis meus no código novo: três foram apanhados e três escaparam (ver R-3).

## 4. `setsize` e `settheme`

`tema.js`, 35 em 35, com a animação verdadeira do navegador:

- Oito toques seguidos sem esperar: cada um fica guardado na hora, e no fim o último está guardado e desenhado.
- «Anular» repõe o tema e o tamanho da letra.
- Recarregar no instante do toque não perde a escolha. Com o `app.js` da 106 e da 104, o tamanho da letra perdia-se: era o defeito.
- Se a animação falhar, a app desenha na mesma.
- Dois separadores: as duas escolhas ficam guardadas e os registos ficam iguais.
- Atualização a meio, com o `app.js` da 106 e da 104: funciona como antes, sem erros. `t107-dados-meia` 52/52.

## 5. Ensaios

**Nenhum resultado esperado foi mudado ou afrouxado.** Em `tests` e `tools` só há linhas novas; a única linha substituída, em `mutar.js`, é a mesma com mais erros a seguir. `t107-voz-hora` não mudou.

| Ensaio | Resultado |
| --- | --- |
| `t107-voz-quanto`, `-voz-acoes`, `-voz-confirma` | 519/519, 129/129, 326/326 |
| `t107-voz`, `-voz-sono`, `-voz-hora` | 70/70, 82/82, 49/49 (ver nota) |
| `t107-cores`, `-toques`, `-dados-meia` | 129/129, 203/203, 52/52 |
| `corrigir`, `rede`, `conversa` | 138/138, 1162/1162, 50/50 |
| `dose-ouvida`, `doses` | 638/638, 1303/1303 |
| `linguas` | 0 textos noutra língua em 845 932 |
| `mistura.js`, ficheiros de duas versões | com 106, 0 mal em 100; com 104, 0 em 140 |

**Nota:** `t107-voz-hora` contou 49 verificações numa corrida e 50 na seguinte, sem falhas em nenhuma. O número de verificações varia de corrida para corrida; não descobri porquê.

Das minhas 281 leituras de frases da volta anterior mudou uma, para melhor: «bebeu tudo» com o biberão a contar.

## O que ficou por resolver

Tudo baixo. Nada reprova.

- **R-1. Durante a gravação contínua, a regra dos 15 ml não se aplica.** «dei 3 ml de paracetamol», pausa, «acabou o biberão», pausa, «cinco ml»: grava logo um biberão de 5 ml. Na folha, a mesma resposta faz a app perguntar (decisão 25). O medicamento não muda, e o biberão gravado aparece no ecrã com «Anular».
- **R-2. Um medicamento acima de 15 ml.** Com «20 ml de lactulose» por confirmar, responder «18 ml» grava 18 ml de leite sem perguntar. Responder os mesmos «20 ml» pergunta. O medicamento não muda.
- **R-3. Cobertura.** Três erros meus escaparam aos ensaios que corri para cada um. A app faz bem as três coisas:
  - em «Mãos livres», a resposta deixar de chegar à pergunta (corri `t107-voz-quanto` e `rede`);
  - uma quantidade acima de 15 ml, igual à dose ouvida, ir para o leite sem perguntar;
  - «bebeu tudo» acabar o biberão quando o peito também está a contar.
- **R-4. Frases que ainda propõem um segundo biberão** e deixam o primeiro a contar: «se tomó todo el biberón, 100», «será que bebeu tudo», «a avó disse que bebeu tudo» e «90 ml de fórmula» dita sozinha. Também «não bebeu tudo», na gravação contínua. Nada se grava sem a pessoa guardar.
- **R-5. Outro separador aberto** não mostra logo o tema novo; a escolha está guardada.
- Das frases mal percebidas da segunda volta, voltei a correr as respostas à quantidade em inglês: continuam iguais (43 em 49, nenhuma quantidade errada gravada). As restantes não as repeti.

## O que não consegui provar

- **Voz e telemóvel verdadeiros.** «Mãos livres» foi ensaiado com a fala e o microfone substituídos por mim, e a gravação contínua com um reconhecedor imitado no navegador. Não provei o que o microfone percebe, o que acontece quando a voz da própria app é ouvida, nem iPhone ou a app Android instalada.
- **Rapidez.** Não medi tempos. Não confirmo os 21% da decisão 22, nem que a correção do tema chega num telemóvel lento verdadeiro; só vi que a escolha fica guardada antes da animação.
- **Servidor verdadeiro e «Verificar tudo» completo.** Não os corri.
