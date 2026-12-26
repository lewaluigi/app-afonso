# Verificador independente, 104, ronda 11

**Commit: 7c8400b3dbab234cc2bacee7888b43db0e843486. Veredicto: APROVADO.**

## Confirmado

- **V4 resolvido.** «she weighs 12 lb, 4 oz of formula at 10», «weighed 12 lbs, 5 ounces of milk at 1pm» e «weighs 12 lb, 4 oz bottle at 10» voltam a dar 12 lb e o biberão certo, na caixa e na conversa. «weighs 12 lb and 4 oz of breast milk at 10» volta ao que era no 85ccd1e e na 103 (biberão de 12 oz, com aviso). «weighs 12 lb 4 oz bottle at 10», sem vírgula, dá 12 lb e 4 oz.
- **V1 resolvido.** Fechar na pergunta avisa nos 12 casos (tocar fora, Escape, voltar; caixa e conversa).
- **V2 e V3 resolvidos.** medidas1 a medidas3 dão o mesmo que no 1da5986; só mudam as três frases imperiais em kg, para melhor.
- **Quilos com a app em libras:** «weighs 3.4 kg», «5.5 kg», «5.2 kg» e «7.45 kilos» gravam o valor dito, também com biberão ou medicamento na frase. Antes ficavam em libras.
- **Galo na cabeça de 2 cm** (pt, pt-BR, en, es, fr): já não é medida, e os outros registos da frase entram. «cabeça 39 cm e tem um galo na cabeça de 2 cm» grava 39 cm. «perímetro cefálico 3,9 cm» continua a perguntar.
- **Medicamentos perto de um peso:** nome e hora iguais ao 85ccd1e e à 103 em todas as frases. Nada gravado antes de tocar em Guardar, nenhuma dose preenchida.
- a1, a2, a3 e 69 frases novas (a4 e a5), duas vias: 378 leituras, 0 erros de página. medidas 238/238, dose-ouvida 638/638.

## Lista da 105 (não bloqueia)

1. **O mais importante.** Peso e biberão ligados por «and» sem verbo, imperial: «weighs 12 lb 4 oz and 5 oz of formula at 10» dá um biberão de 12,3 oz, sem peso e sem o biberão de 5 oz. Mostra «1 part wasn't understood» e «The sentence has more than what was logged». No 85ccd1e e na 103 também saía errado, e na caixa sem aviso à primeira folha: um biberão de 12 oz a mais, o de 5 oz certo, sem peso. «and formula 5 oz at 10» dá o mesmo, como antes. Com vírgula, com «drank» ou com «bottle 5 oz» sai certo. Não bloqueio porque já era um registo misturado e agora é avisado.
2. «gave 2.5 ml of tylenol at 10 and 4 oz of formula»: fica um biberão de 2,5 ml e o medicamento não entra, com aviso de parte não percebida. Igual no 85ccd1e e na 103, e não depende do peso.
3. Iguais ao 85ccd1e e à 103: «weighs 12 lb, 4 oz at 10», «4 oz of Similac» e «4 oz of expressed milk» dão biberão de 12 oz; «weighs 12 lb, 4 oz pumped at 10» dá biberão de 12 oz; «weighs 3.4 kilos and 2 oz of milk at 10» dá biberão de 3,4 oz.
4. «weighs 12 lb 4 oz, 5 oz at 10»: biberão de 12,3 oz (antes 12 oz).
5. «weighs 7 lb 4 oz, 60 ml at 10»: fica o peso e avisa que faltam os 60 ml. Antes ficava o biberão e perdia-se o peso.
6. «bosse à la tête 2 cm» e «tête 3 cm» dão uma mamada, como na 103 («tête» lido como «tétée»).
7. «length 22 inches, weighs 12 lb 4 oz»: o comprimento não é registado (já era assim).

Da lista da ronda 10 ficam resolvidos o 1 e o 2. O resto mantém-se.

## Como repetir

Na pasta e-verificador-104-11: `node med2.js ../ver104s/web-beta a4.txt a4-s.json`, `python3 dif2.py`, `node ui5.js ../ver104s/web-beta`, `node ui4.js ../ver104s/web-beta`.

## Restantes provas neste commit

- varios 109/109, toxicos 405/405, perigo-conversa 760/760, rede 1162/1162, robustez 47/47.
- Dados 101, 102 e 103 para a 104, volta à 102 e outra vez 104: cerca de 940 registos, 0 em falta, 0 mudados.
- Atualização a meio (página da 103, e com answer.js ou ledger.js velhos): diz «a meio». pares.js: 0 perdidos.

## Não testei

Erros de propósito novos; correr.js e «Verificar tudo»; voz e telemóvel verdadeiros, APK, iPhone; sincronização entre dois telemóveis verdadeiros.
