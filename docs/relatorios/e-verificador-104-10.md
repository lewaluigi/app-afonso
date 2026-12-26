# Verificador independente, 104, ronda 10

**Commit: 1da5986705921e201139f5723bcb40604201e88a. Veredicto: NÃO APROVADO.**

V1, V2 e V3 estão resolvidos nas frases que falhavam. A correção do V3 trouxe um erro novo (V4).

## Bloqueia

**V4. Peso em libras seguido de um biberão em onças: os dois registos misturam-se. Novo.**

Inglês, unidades imperiais, igual na caixa e na conversa. No 85ccd1e e na 103 os três primeiros saíam certos (12 lb e o biberão à hora certa).

| Frase | 85ccd1e e 103 | 1da5986 |
|---|---|---|
| «she weighs 12 lb, 4 oz of formula at 10» | 12 lb; biberão 4 oz | sem peso; biberão 12,3 oz (362 ml) |
| «weighed 12 lbs, 5 ounces of milk at 1pm» | 12 lb; biberão 5 oz | 12 lb 5 oz às 13:00; sem biberão |
| «weighs 12 lb, 4 oz bottle at 10» | 12 lb; biberão 4 oz | 12 lb 4 oz; biberão sem quantidade |
| «weighs 12 lb and 4 oz of breast milk at 10» | biberão 12 oz (já errado, com aviso) | 12 lb 4 oz; sem biberão, sem aviso |

- Nas duas primeiras há o aviso geral «The sentence has more than what was logged». Na terceira só pergunta quantos ml bebeu e o peso errado passa sem aviso.
- Também em inglês métrico, pt, es e fr («pesa 12 libras e 4 onças de leite às 10»), mas aí o biberão já se perdia antes.
- Causa: `vfMeas` em vozfix.js junta «N lb» e «M oz» mesmo com vírgula ou «and» pelo meio e sem olhar para o que vem a seguir.
- Sugestão: não juntar quando a seguir às onças vier leite, fórmula, biberão ou equivalente nas cinco línguas («of formula», «bottle», «de leite», «de lait»), nem quando a palavra a seguir for uma hora («6 oz at 9»).
- Prova: `node med2.js ../ver104r/web-beta a3.txt a3-r.json` e o mesmo com `../ver104q/web-beta`; `python3 dif.py a1 a3`.

## Confirmado

- **V1 resolvido.** Fechar na pergunta (tocar fora, Escape, voltar; caixa e conversa) diz «Nada foi guardado. A toma de Brufen não ficou registada.» Sem medicamento: «Nada foi guardado, nem os outros registos da frase.» (`ui5.js`, `ui4.js`)
- **V2 resolvido.** Todas as frases com «milímetros» da ronda 9 dão a medida e nenhum biberão, nas cinco línguas. Com «mililitros» na mesma frase, biberão e medicamento ficam certos.
- **V3 resolvido** nas frases pedidas: 7 lb 4 oz, 7 pounds 4 ounces, 7 lb 4.5 oz, com e sem outros registos depois.
- **Medicamentos:** 240 leituras minhas (120 frases, dois caminhos), 0 erros de página, nada gravado antes de tocar em Guardar, nenhuma dose preenchida. Nenhuma hora de medicamento mudou.
- **«mil» em vez de «ml»** («bebeu 90 mil às 10 e pesa 5 kg», «dei 5 mil de brufen às 10, pesa 5200 gramas», es, fr, pt-BR): igual ao 85ccd1e.
- **«2 mil e 600 gramas»** dá 2,6 kg.
- **medidas.js:** 49 valores invulgares, 7 idades, todos gravados iguais, sem botão destacado. As propostas em libras para prematuros desapareceram. kg 4120 com cm 563, hc 382 ou cm 0,563 já não anda em círculo e grava certo.
- **Quedas** com «galo de 2 cm»: o aviso de perigo continua a aparecer.
- **robustez.test.js:** a mudança de 3200 para 3,2 é legítima (o campo é em kg) e a verificação é a mesma. Só li; não o corri.
- pares.js: 0 perdidos. medidas.test.js 227/227, dose-ouvida 638/638.

## Lista da 105 (não bloqueia), novos

1. «tem um galo na cabeça de 2 cm», «bump on the head 2 cm», «bruise on his head, 3 cm», «chichón en la cabeza 2 cm»: agora pergunta «Querias dizer 20 cm?» como perímetro cefálico, com «Sim» destacado. Vem de a cabeça aceitar um algarismo. Antes dava comprimento impossível ou nada.
2. Imperial, «weighs 3.4 kg» ou «weighs 5.2 kg»: lido como libras; antes propunha o valor certo (7 lb 8 oz), agora só «Is it really 3 lb 6 oz?». «weighs 5.5 kg» num recém-nascido grava 5 lb 8 oz sem perguntar (já era assim). Recomendo corrigir já: a unidade foi dita e não é usada.
3. Peso em gramas e comprimento trocados (kg 57, cm 4120): antes propunha a troca e chegava a 4,12 kg e 57 cm; agora propõe 5,7 kg e 41,2 cm.
4. «tá pesando 5 mil e 200 gramas e mamou às 11» (pt-BR): o peso não é registado e aparece em «Não percebi» (antes era um biberão de 5 ml, por isso melhorou).
5. «weighs 12 pounds, 6 oz at 9, 5 oz at 12»: biberão de 12,4 oz (antes 12 oz, também errado).
6. «dei 5 milímetros de brufen» (mal ouvido): fica uma linha a mais em «Não percebi»; a toma não muda.
7. Editar o peso a partir da folha e fechar aí perde os registos ainda não confirmados sem aviso. Igual no 85ccd1e e na 103.

Os pontos 5 a 14 da lista da ronda 9 mantêm-se, exceto o 8, substituído pelo 2 daqui, e «tá medindo 670 mm», que não voltei a ver.

## Não testei

Erros de propósito novos; dados 101/102/103 e atualização a meio (sem mudanças nesses ficheiros além do comentário de sw.js); robustez, rede, toxicos, perigo-conversa e varios neste commit; voz e telemóvel verdadeiros.
