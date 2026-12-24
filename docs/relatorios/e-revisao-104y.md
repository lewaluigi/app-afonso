# Revisão da 104 antes do verificador (T-104y)

O ensaio de voz longo mostrou o conjunto «afinar pt» a cair de 98,3 % na 103 para 91,7 % na 104. Das quatro frases a mais, três não eram perda: a 104 pergunta a hora de «ao almoço» e «durante a noite», em vez de escolher uma. A quarta era um erro.

## O que estava errado

1. **Uma ida à consulta desaparecia sem aviso** quando a frase tinha medidas («foi à consulta dos dois meses, pesou 4,8 kg»). Vinha de 1100aae, que tratava a visita sempre como lugar. Agora só é lugar com «na», «at the», «en la», «à la»; ir à consulta é uma nota. Com dois pontos («Consulta dos dois meses: 5,2 kg») continua a ser um título e fica só o peso (T-54); a primeira versão desta correção estragava-o e o `percebe` apanhou-a.
2. **A idade era lida como peso ou hora:** «com 2 meses pesou 5,2 kg» dava 2 kg, e «às 2 semanas pesou 4,1 kg» dava 14:00. A 103 tem o mesmo erro.
3. **Uma queda era proposta como medicamento** na conversa contínua: «caiu do sofá» dava o medicamento «Caiu do sofá». A leitura de doses via «a iu» (unidades) dentro de «caiu». A 103 não tinha este erro.

## Provas (testado localmente, com Chromium; não testado em telemóvel real)

```
$ node tests/voz/correr.js --n 200 --sem-ponta     (percentagem de frases certas)
             103      104 antes   104 agora
afinar pt    98,3     91,7        93,3   nenhum registo perdido
afinar pt-BR 86,7     83,3        85,0   nenhum registo perdido
afinar en    93,3     90,0        93,3
afinar es    86,7     86,7        88,3
afinar fr    91,7     90,0        90,0   (não mudou nesta revisão)
```

Casos novos em `tests/voz/conjuntos/regressao.js` (16) e em `tests/assistente/toxicos.test.js` (quedas). Os conjuntos selados 1 e 2 foram corridos durante a revisão, só para ver os totais; por isso deixam de valer como prova nova.

Os limites que o ensaio longo ainda não cumpre (conjuntos selados, tempo por frase nesta máquina) já não eram cumpridos pela 103.

## Zonas afetadas, corridas localmente

No commit 0bcf537: voz 16/16, linguas 2/2, atualizacao 6/6, assistente 20/21. A que falhou foi `percebe` (415/418, os três casos com dois pontos). Corrigida no commit seguinte, em que se repetiram as partes `percebe`, `toxicos`, `varios`, `medicamentos`, `corrigir-guardado`, `dose-ouvida`, `doses` e o conjunto de regressão da voz.
