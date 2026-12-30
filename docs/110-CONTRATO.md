# 110: os lembretes novos, e como não se perdem

## O registo

Cada lembrete é um registo próprio, `k: 'rem'`, com o nome do medicamento escrito nele. Não depende da lista de medicamentos: apagar o medicamento não apaga o lembrete.

| Campo | O que é |
|---|---|
| `id` | `r-` e um número ao acaso |
| `name`, `dose` | o que a pessoa escreveu; a app não sugere nada |
| `mid` | o medicamento da lista, se houver |
| `type` | `horas` (com `hs`: `['08:00', '20:00']`), `cada` (com `ev`, em minutos, e `ini`, a primeira) ou `uma` (com `ini`) |
| `fim` | o último momento em que ainda toca; sem ele, não acaba |
| `sk` | a última hora que alguém saltou |
| `u`, `by`, `vt`, `x` | como em todos os registos; `x` é apagado |

## Versões 104 a 108 na mesma família

- **Não os conhecem e não os apagam.** Ao recebê-los, deixam-nos de fora sem erro nem aviso, e nunca os enviam de volta.
- **No telemóvel ficam na chave `rem`**, fora de `b:` e da lista `buckets`. Guardados com os outros registos, a versão antiga dizia «não se conseguiu ler» a quem voltasse atrás. Foi visto no ensaio, com a 108 verdadeira.
- **Quem vem de uma versão antiga lê a família toda uma vez.** `remSeen` guarda o ponto (`csince`) até onde uma 110 leu. Se esse ponto foi mudado por outra versão, ou se nunca houve 110 neste telemóvel, os dois não coincidem e lê-se do princípio.
- **Falhar a meio é seguro.** `remSeen` só se escreve no fim de uma leitura inteira e já gravada. O que se leu fica, e a leitura repete-se do princípio na vez seguinte.
- **Nada apagado volta.** A releitura junta como sempre: ganha a mudança mais recente, e um apagado ainda por enviar continua apagado.

## Cópia de segurança

- A cópia leva os lembretes duas vezes: como registos, e dentro das definições (`rems`).
- As versões antigas deitam fora os registos que não conhecem, mas guardam as definições inteiras. Ao voltar à 110, os lembretes saem de lá, gravam-se logo no sítio deles e seguem para a família.
- Uma cópia feita pela versão antiga depois disso ainda os leva.
- Repor uma cópia não traz de volta um lembrete apagado depois dela.
- Uma cópia de outro bebé não traz os lembretes dele, tal como não traz a lista de medicamentos.

## Limites

- Um telemóvel com a 104 a 108 não mostra nem toca os lembretes novos. A 110 avisa ao criar um.
- A sincronização antiga por GitHub, que já não se pode ligar, não tem a releitura única.

## Ensaio

`node tests/assistente/t110-dados.test.js`, com a 104, 105, 106, 107 e 108 verdadeiras: na família, a atualizar, com a releitura a falhar a meio, a recuar e com a cópia de segurança.
