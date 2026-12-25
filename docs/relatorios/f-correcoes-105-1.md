# Correções depois da primeira verificação da 105

Verificador: `f-verificador-105-1.md` (reprovou `e217013`). Tudo medido localmente, com frases inventadas. Falta GitHub, emulador e telemóvel real.

| Ponto | Teste | Causa | O que mudou |
|---|---|---|---|
| B1. Medicamento negado aparecia como toma | T-105i | `falado.js` calava o «não» com a conversa. Em `ledger.js`, o corte entre ações deixava o «não» na parte anterior. | O «não» de uma toma nunca é calado nem fica para trás. Em `rede.js` (`mdDeny1`), um medicamento só falado como não dado passa a nota, nas cinco línguas. |
| B2. Nome do medicamento de outra pessoa | T-105j | `mdClean` dava à toma sem nome próprio o único nome da frase. | Um nome que só aparece na parte calada não conta (`mdOthers`). A app pergunta na mesma pelo medicamento que ficou de fora. |
| B3. Registos do bebé calados sem aviso | T-105k | A parte calada só acabava em alguns verbos. | Acaba onde começa algo do bebé, com ou sem pausa, desde que a conversa já tenha o seu verbo («o gato vomitou fez cocó às dez»). Uma queda ou um tóxico nunca é calado. |
| B4. Frase ditada na caixa negra | T-105l | VOZ-114 levava as palavras e a frase. O pedido do dono diz «sem a frase completa nem nomes» e a caixa «sem textos ditados». | VOZ-114 leva só a contagem e o motor de voz. A lista «Palavras não percebidas» fica só com as palavras. Privacidade, `ERROS.md` e o texto do ecrã corrigidos. |

## Medidas

- `node tests/assistente/calado.test.js`: 2002/2002. No `e217013`: 1270/2002, com falhas nos três pontos (T-105i 332, T-105j 48, T-105k 352).
- Frases combinadas do verificador (`fuzz.js`, 19 240 frases, 38 400 leituras):

| | 104 | 105 em `e217013` | 105 agora |
|---|---|---|---|
| Registo que a 104 tinha e se perde sem aviso | não se aplica | 1398 | 22 |
| «não tomou o antibiótico» lido como toma, antes da folha | 124 | 242 | 2 |

As 2 que sobram são uma só frase, e a folha já as mostra como nota. As 22 são 11 frases, quase todas com «a papa foi às dez» ou «o carro avariou e mede 61 cm».

- Conversas longas: invariantes cumpridos nas cinco línguas.

## O que fica igual, de propósito

- «o avô caiu às dez» continua a avisar e a ficar em nota: uma queda avisa sempre.
- «vou dar o biberão de 90 às dez» continua à vista para confirmar, como na 104.
- «o irmão tem febre e supositório às dez» propõe a toma, porque não se sabe de quem é. Pede sempre confirmação.

Os 21 pontos da lista do verificador ficam para a versão seguinte.

## Segunda ronda (`f-verificador-105-2.md`, reprovou `3640793`)

| Ponto | Teste | Causa | O que mudou |
|---|---|---|---|
| B1-resto. «não tomou hoje o antibiótico» dava toma | T-105i | O «não» só era ligado ao medicamento quando vinham logo a seguir. | Aceita o tempo, a quantidade e «nada de» pelo meio, e também «nunca», «never», «nunca le di» e «jamais». Um segundo verbo de dar corta a ligação («não dei às oito dei brufen às nove» fica com a toma). |
| B5. «X às oito e não X às duas» ficava com o que foi negado | T-105m | A regra da emenda («bebeu 90, não, bebeu 120») tomava uma hora por quantidade. | Com uma hora, com «e», ou com um medicamento depois do «não», são duas coisas contadas e não uma emenda. |

- `node tests/assistente/calado.test.js`: 2906/2906. Antes da última frase acrescentada, com 2904 verificações, o `3640793` dava 2224 e o `e217013` dava 1438.
- Conversas longas nas cinco línguas e frases combinadas: iguais à primeira ronda, medidas antes do último acerto da regra da emenda.
- Dois dos erros de propósito que o verificador viu passar (`FIM_B` e o corte em `ledger.js`) são agora apanhados. Os outros dois continuam sem teste próprio.
- A lista «Palavras não percebidas» passa a desempatar por ordem alfabética, para uma frase-passe ditada não se ler pela ordem.
