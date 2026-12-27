# Horas que vêm de uma transcrição duvidosa (T-106h)

Quando a hora de um registo dito vem de palavras que não fazem uma hora, ou quando outra hipótese do reconhecimento dá outra hora ao mesmo registo, a hora fica a amarelo com a pergunta «Não percebi bem a hora». O registo não muda. Só vale para o que é dito, nunca para o que é escrito. O avaliador (`tests/voz/avaliar.js`) e os resultados esperados não mudaram.

## As gravações com ruído

Comando: `node tests/voz/falado-audio.js --ouvido docs/relatorios/f-som-ouvido.jsonl` (1200 gravações, 300 frases em quatro ambientes, voz sintética). Para medir a versão anterior com a mesma ferramenta juntou-se `--raiz` com a `web-beta/` do c65c666 (igual à do bd1801f).

| Versão | Frases com hora errada sem aviso | de medicamentos | Perdidos | A mais | Frases certas | Horas a amarelo |
|---|---|---|---|---|---|---|
| 22/12 | 77 | 3 | 517 | 26 | | |
| c65c666, ferramenta de antes e a nova | 61 | 4 | 560 | 26 | 12,2% | 20,1% |
| esta | 44 | 0 | 552 | 26 | 12,1% | 30,2% |

- Nenhuma das 44 frases é nova: todas já estavam entre as 61.
- As 77 e as 61 contam frases. Há uma frase com duas horas erradas, por isso a tabela da ferramenta mostra o mesmo ou mais um.
- Uma frase deixou de contar como certa: numa conversa sem registos passou a ver-se «Não percebi: …», porque outra hipótese tinha um registo.
- A ferramenta passou a entregar à app todas as hipóteses, com as funções da app (`nbPick`, `nbNote`, `nbReadings`, `nbHours`). Antes entregava só o texto escolhido. Nos números da versão antiga isto não muda nada.

## A regra (`nbHours`, web-beta/hipoteses.js, chamada em `lgFlow`)

1. Outra hipótese próxima da escolhida dá outra hora ao mesmo registo, ou uma dá hora e a outra não, ou ouviu um medicamento onde esta só tem uma nota. Para a hora de um medicamento contam todas as hipóteses, mesmo as menos prováveis.
2. As palavras da hora não fazem uma hora: «às novamente», «às 2 mil e 39», «às duas primeiras», «às» e mais nada. Também uma hora que não ficou em registo nenhum e uma duração que nenhum registo usou.
3. Uma nota com hora feita só de palavras que ninguém diz a esta app (abaixo de -5 no modelo de frases).
4. Quem herdou a hora de outro registo herda a dúvida.

A ferramenta de conversas longas também passa pela mesma função, mas sem hipóteses.

## De onde vêm os 560 contra 517

São 50 perdidos a mais e 7 a menos. Dos 50, 45 estão em frases em que a regra de calar a conversa (105) calou palavras. São quase todas transcrições sem sentido («vai tomar encosto de sentir bem corrido e já agora»): antes 28 desses registos contavam como «Não percebi» e agora a app só mostrava um aviso curto. Não são registos que a app soubesse ler e deixou de ler.

O que se corrigiu, sem inventar registos: se não ficou nada e outra hipótese tem um registo, abre-se «Não percebi: …» com o texto para corrigir. Passou de 560 para 552. Mostrar sempre a frase quando as palavras não fazem sentido baixava para 437, mas as frases certas desciam de 12,2% para 9,8%, porque a conversa deixava de ficar calada. Não ficou.

## Outras frases e outras hipóteses

`node tests/voz/horas-hipoteses.js --semente N` (5501, 90217 e 733; 400 frases do gerador por língua, cinco línguas, cinco hipóteses com erros do ditado). Soma das três sementes:

| Hipóteses | Horas erradas sem aviso, antes e agora | de medicamentos | Perdidos | A mais | Horas a amarelo |
|---|---|---|---|---|---|
| a certa entre elas | 360 → 40 | 25 → 0 | 18 → 18 | 26 → 26 | 18,3% → 39,3% |
| nenhuma certa | 971 → 202 | 61 → 0 | 28 → 23 | 49 → 49 | 20,6% → 41,4% |
| todas iguais (bem ouvido) | 14 → 14 | 0 → 0 | 18 → 18 | 0 → 0 | 18,3% → 18,3% |

As sementes 5501 e 733 serviram também para encontrar dois acertos nos medicamentos, por isso não são uma prova totalmente à parte.

## O custo em amarelos

- Uma hipótese só, frases do gerador (1500 por língua, três níveis): entre 0 e 0,1% dos registos.
- Frases faladas escritas: falado-pt 4 de 358 (1,1%); tester-f1, f3 e f6 nenhuma de 531.
- Gravações que saem todas certas: 88 registos, 4 a amarelo antes, 11 agora.
- Quando as hipóteses discordam mesmo, o custo é grande: cerca do dobro das horas a amarelo (quadro acima).
- Conversas longas, `node tests/voz/conversas.js --n 5000 --linguas X`, abaixo de 30% nas cinco línguas e sem mais perdidos:

| Língua | Horas a amarelo, antes | agora | Perdidos, antes e agora |
|---|---|---|---|
| pt | 9117 de 33791 (27,0%) | 9153 (27,1%) | 30, 30 |
| pt-BR | 9029 de 33984 (26,6%) | 9065 (26,7%) | 49, 49 |
| en | 9645 de 33796 (28,5%) | 9707 (28,7%) | 19, 19 |
| es | 9174 de 33689 (27,2%) | 9247 (27,4%) | 43, 43 |
| fr | 10125 de 34269 (29,5%) | 10189 (29,7%) | 122, 122 |

Tempo, com o processador quatro vezes mais lento e cinco hipóteses diferentes: 12 a 23 ms a mais por frase (metade das frases), até 97 ms nas piores 1%, e entre 0,6 e 2,2 s numa conversa de 40 sessões. É feito uma vez, no fim da gravação. Medido com a máquina ocupada.

## Testes

- `node tests/voz/horas-duvidosas.test.js` (T-106h): 186 de 186. As frases de `conjuntos/horas-novas.json` foram escritas antes de afinar. Com a app do c65c666 falha: 145 de 186.
- Erros de propósito: oito apanhados (hipóteses ignoradas, hora cortada ignorada, hora herdada sem dúvida, a app sem chamar a regra, medicamento de outra hipótese ignorado, regra no texto escrito, hipóteses esquecidas ao corrigir o texto, nada encontrado sem aviso). Um passou, «amarelo sem pergunta»: a app volta a fazer a lista das perguntas a partir das horas a amarelo, por isso a pergunta aparece na mesma.
- Zona voz, `node tools/verificar.js --zona voz --tudo --trabalhos 2`: 30 de 32 verdes. `voz-essencial` e `conversas` passaram o limite de 1500 s com a máquina ocupada por outros testes. Corridas à parte com os mesmos comandos, sem limite de tempo e as conversas uma língua de cada vez, deram verde.

## Por provar

- Só há gravações com voz sintética e o reconhecimento Vosk, em português. Falta ouvir o Android a sério, em que as hipóteses podem ser mais parecidas ou menos.
- Nas conversas longas simuladas não há hipóteses. Com hipóteses que discordam, a percentagem de horas a amarelo sobe e o limite de 30% não está provado nesse caso.
- Ficam 44 frases em que nada na transcrição mostra que se disse uma hora («adormeceu», «cento e setenta tudo até a última gota o meu dia»).
