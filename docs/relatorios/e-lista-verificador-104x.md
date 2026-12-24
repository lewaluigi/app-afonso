# A lista do verificador que reprovou a 104 (T-104x)

24/12/2026. Comandos corridos na raiz do repositório, com `NODE_PATH=/opt/node-tools/node_modules`. «Antes» é a pasta `web-beta/` do commit ed6d355, passada em `PARA=`.

## Os pontos B1, B2, B6, B7 e B8

| Comando | Antes | Agora |
|---|---|---|
| `node tests/assistente/varios.test.js` | `Vários registos, valores e erros (T-104x): 24/109` | `Vários registos, valores e erros (T-104x): 109/109` |

- **B1.** A folha de confirmação, na conversa também, diz: «Na frase há mais do que ficou nos registos: 90, 120, 13:00, 15:00. Confere antes de guardar.», com o botão «Juntar registo». Compara as quantidades, as horas e as ações da frase com os registos: não há regras por frase. A app continua a gravar só o primeiro registo.
- **B2.** Valores e horas certos nas cinco línguas. A parte de um biberão («só metade do biberão de 120») aparece como valor deduzido, para confirmar.
- **B6.** O medicamento negado já não é proposto; o outro é, com a dose vazia.
- **B7.** Com `cloud.js` de antes e `app.js` novo, o relógio e a sincronização continuam.
- **B8.** Se a gravação não abrir, a app diz. Se gravar falhar uma vez, a app diz «Não ficou guardado. Tenta outra vez.» e o segundo toque grava tudo uma só vez.

## As frases que protegem a dose vazia

`node tests/assistente/doses.test.js`: `Doses (T-103q): 1299/1299 certas, 0 sem dose, 0 erradas`. Com cada proteção tirada de `mdDose` numa cópia (`PARA=<cópia>`), antes das últimas 10 verificações entrarem (eram 1289):

| Proteção tirada | Antes | Agora |
|---|---|---|
| 4 negação e correção | não apanhada | `1264/1289 certas, 25 erradas` |
| 4b forma da frase (`mdSimple`) | não apanhada | `1279/1289 certas, 10 erradas` |
| 4c dose fora do habitual | não apanhada | `1288/1289 certas, 1 erradas` |
| 4d todas | não apanhada | `1219/1289 certas, 70 erradas` |

A proteção 4 só se vê com a leitura da forma desligada, porque as duas param os mesmos casos: o teste desliga-a para essas frases.

## O que o aviso geral ainda não apanha

Contagem feita com um guião fora do repositório, sobre as frases dos testes já existentes. Uma frase conta como «em falta» quando os registos esperados pelo teste são mais do que os que ficaram, ou outros.

| Conjunto | Frases certas com aviso a mais | Frases em falta com aviso |
|---|---|---|
| vários registos | 0 de 12 | 27 de 28 |
| frases | 17 de 406 | 13 de 15 |
| regressão | 1 de 64 | (nenhuma em falta) |
| conjunto selado | 17 de 740 | 7 de 45 |

- Sem aviso, dos «vários registos»: «tomó 60 a las 10 y 90 a las 13», que fica inteira numa nota.
- No conjunto selado, 38 das 45 ficam sem este aviso. As que foram lidas são «acordou» ou contagens dentro do mesmo registo; não foram lidas todas.
- «biberão 100 ml e fralda com cocó às 13» fica com o biberão agora e a fralda às 13:00, sem aviso, nas cinco línguas: decide o dono se a hora vale também para o biberão.

## Lixívia, detergente e outros tóxicos engolidos

| Comando | Antes (commit 0b491ff) | Agora |
|---|---|---|
| `node tests/assistente/toxicos.test.js` | `Tóxicos engolidos (T-104x): 83/393` | `Tóxicos engolidos (T-104x): 393/393` |

- O primeiro ecrã, escrito ou na conversa, com hora ou sem ela, manda ligar para o número de emergência que a app já usa no país. A frase fica na caixa. O botão «Registar o que aconteceu» faz uma nota com as palavras ditas, nunca um biberão, uma refeição ou um medicamento.
- Precisa de um verbo de beber, comer ou engolir (ou «na boca») junto do produto. «Limpei com lixívia», «comprei detergente», «não bebeu lixívia» e «a mãe bebeu álcool» não disparam.
- Passados pela mesma leitura os 102377 textos entre aspas da pasta `tests/`, sem contar o teste novo, nenhum deu alarme (guião fora do repositório).
- Champô e pasta de dentes engolidos não dão este aviso.

## Os outros testes, no commit 76c39ad

`node tools/verificar.js --parte varios,toxicos,rede,corrigir-guardado,medicamentos,percebe,doses,nlu,respostas,guia,corrigir,conversa,repetidas,frases,linguas --trabalhos 2`, com a máquina ocupada:

```
percebe             Percebe (104): 418/418
medicamentos        Medicamentos (104): 3130/3130
corrigir-guardado   Corrigir o que está guardado (T-104c): 486/486
guia                112/112
nlu                 97.2% certas, 2.8% com esclarecimento, 0.0% erradas (318 frases)
respostas           661/662: uma resposta demorou 124.2 ms. Repetida sozinha: 662/662
varios              109/109
toxicos             393/393
doses               1299/1299
rede                1156/1156
frases              33/33
corrigir            138/138
repetidas           138/138
conversa            50/50
linguas             814720 textos verificados, 0 com palavras de outra língua
```

`node tests/voz/correr.js --n 1500 --selados --sem-ponta --raiz <pasta>`: a 103 (3c1b154) tem 35 limites por cumprir e a 104 (76c39ad) tem 36. O que há a mais na 104 é o conjunto «afinar» em pt (98,3% de frases certas na 103, 91,7% na 104, com 1 registo perdido); em «errado com confiança», a 104 está pior em dois conjuntos selados e melhor em quatro. Com `--n 100`, a 104 antes desta lista (ed6d355) e depois (76c39ad) dão as mesmas tabelas de acerto: a diferença já vinha de antes. O tempo por frase não conta aqui, porque a máquina estava ocupada.

Não foram corridas as zonas completas nem as sensíveis ao tempo (`salvar`, `atualizacao`, `base`).
