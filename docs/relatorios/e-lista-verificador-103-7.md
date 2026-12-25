# A lista do verificador da 103, na 104 (T-104x)

O ponto de partida é `d-verificador-rede-7.md`. Ensaios em `tests/assistente/dose-ouvida.test.js` e `tests/assistente/salvar2/misturas.js`. Código final: commit ebbdf7b. «Antes» é o commit c02068f.

## O que mudou

1. **«papá», «papa», «papai», «o pai» são quem deu, nunca comida** (regra do dono). Um só sítio, `lgDad` em `ledger.js`, lê a palavra como a pessoa quando tem acento, quando vem depois de «o», «pelo», «el», «mi»… ou antes de «deu», «dio»… Vale o mesmo para «a mamã deu 5 ml», que criava uma mamada. «Comeu a papa» e «comió la papa» continuam sólidos, também ao lado de um medicamento. No Brasil, «o papai trocou a fralda» criava sólidos; já não cria. O nome de quem deu deixou de ficar no nome do medicamento («Pai xarope» passa a «Xarope»). Sem medicamento na frase («o papá deu 6 ml às 11»), a app pergunta se foi leite ou medicamento.
2. **Uma resposta só com um número** não muda o nome nem a dose. A app diz «Falta a dose. Escolhe-a no ecrã.»
3. **Botão «Ouvi»** também em «120 mg … agora mesmo», «three and a half ml», «half a ml», «half an hour ago», «d'advil», «je lui ai donné», «il y a une demi-heure» e «dado pelo pai».
4. **Hipóteses do reconhecimento com quantidades ou horas diferentes:** sem botão «Ouvi».
7. «Registar toma» debaixo de uma pergunta abre com o nome do medicamento.
8. A mensagem passageira aparece em cima quando há «Guardar» ou «Confirmar toma».
9. A lista já não diz «dado» com a dose por confirmar.
10. «3 supositórios» e «2 comprimés» com acento no botão e no que fica gravado.
11. Causa geral: a conversa contínua não encaminhava perguntas. Uma pergunta sozinha sobre um medicamento é respondida e não propõe toma.

Os pontos 5 e 6 são limites da 102 e não foram mexidos.

## Um erro da própria 104, apanhado pelas zonas completas

Desde a regra «uma pergunta sobre a dose nunca responde com quantidades» (6e4e96f), «próxima dose de paracetamol» e «how many times did I give paracetamol this month?» recebiam a recusa em vez da resposta dos registos (`numeros` 189/193). Corrigido em ebbdf7b (193/193); «quantos ml na próxima dose?» e «quantas vezes por dia posso dar?» continuam sem quantidades. Casos novos em `rede.test.js`.

## Antes e depois

```
$ node tests/assistente/dose-ouvida.test.js
Dose ouvida (T-104x): 530/530
$ PARA=<web-beta de c02068f> node tests/assistente/dose-ouvida.test.js
Dose ouvida (T-104x): 278/422   (o total é menor porque sem botão «Ouvi» não há passos seguintes)
$ DE=a998118 node tests/assistente/salvar2/misturas.js 6     454/454
$ DE=9c47843 node tests/assistente/salvar2/misturas.js 6     454/454
$ DE=3c1b154 node tests/assistente/salvar2/misturas.js 6     456/456
```

## Os quatro buracos dos ensaios: erros de propósito

Um erro de cada vez, numa cópia. Corrido antes da regra do dono, com 466 casos em `dose-ouvida`.

```
V5   app.js aceita ledger.js e rede.js antigos    apanhado por misturas (a998118), 4 falhas
V6   ledger.js aceita a app.js antiga             apanhado por misturas (a998118), 6 falhas
V7   frase original escondida (display:none)      apanhado, 40 falhas
V7b  frase original quase transparente            apanhado, 18 falhas
V13  «Ouvi» mostra 2,5 e escreve 2                apanhado, 32 falhas
V15  «Voltar» guarda o ouvido como escolhido      apanhado
```

No V5 foi preciso tirar também a pergunta por `mdOverNow`, que é nova e já trava os ficheiros antigos sozinha. Tirar só essa pergunta (com a 103) não é apanhado: a app avisa na mesma, por outro caminho.

## As zonas todas

`node tools/verificar.js --tudo --trabalhos 4`, no commit d96ee5b: 147 partes, 143 certas à primeira.

```
medicamentos     3129/3130  acento de «supositório»; corrigido, 3130/3130
numeros          189/193    o erro descrito acima; corrigido, 193/193
dados-arranque   4/7        registos no ecrã em 3,0 a 3,4 s, limite 3 s, com a máquina cheia; sozinha passa
copia            232/233    aviso em Hoje, com a máquina cheia; sozinha passa
```

As partes que dependem do que mudou depois (ebbdf7b), repetidas com `--parte … --trabalhos 4`: dose-ouvida 530/530, percebe 418/418, corrigir-guardado 486/486, misturas 224/224, misturas-a998118 454/454, misturas-3c1b154 456/456, guia 112/112, nlu 97,2 % certas e 0 % erradas, toxicos 393/393, varios 109/109, brasil 5264/5264, doses 1299/1299, corrigir 138/138, frases 33/33, hora-entre 23/23, pixel-94 46/46, repetidas 138/138, rede 1162/1162, conversa 50/50, numeros 193/193, medicamentos 3130/3130, respostas 662/662, linguas 887412 textos com 0 palavras de outra língua, sw-apk 10/10, hipoteses 16/16.
As outras zonas não foram repetidas depois de ebbdf7b.

## O que fica

- Com duas ações na frase («comeu a papa e dei 5 ml de brufen às 14h») não há botão «Ouvi»: a regra da 103 só o mostra quando a frase tem uma toma e mais nada. A dose fica vazia e escreve-se.
- «Foi o papá que deu o nurofen 6 ml às 11» regista a toma, sem botão, e diz que não percebeu «foi o papá».
- «Le di papa a las 12», em espanhol sem mais nada, não é lido como comida. Já era assim.
