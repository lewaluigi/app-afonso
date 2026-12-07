# Parte 2: facilidade de uso

Versão 98 · 7 de dezembro de 2026 · código da app nos commits `2dc38ea` e `bb5cf61` (ramo `ccr-19acc4e3-t9x3ul`). Os testes foram corridos neste ciclo sobre esse código; as saídas estão nesta pasta (`p2-*`).

## O que piorou (primeiro)

Nada nos números da voz: a Parte 2 não mexe na voz, e o essencial e as conversas longas dão exatamente os mesmos números da versão 97 (ver «Voz»).

Dois testes meus estavam mal desenhados e só o descobri agora (explicado em «Testes que mudaram»): o `facil.test.js` falhava 20 vezes conforme a hora do dia em que corria, e parava por inteiro quando uma folha não tinha a linha que procurava. A app estava certa nos dois casos.

## O que mudou

1. **As folhas fecham a deslizar para baixo.** Com o dedo em qualquer ponto da folha, quando ela está no topo: um puxão curto (menos de 110 px) não fecha e a folha volta ao sítio; um deslize maior fecha. Com a folha deslocada para baixo, o gesto é só o deslocamento normal. Dentro de um campo de texto, no título e na pega, o gesto não conta. Um deslize nunca conta como toque. O botão Voltar do Android continua a fechar a folha.
2. **Teclado numérico com vírgula.** Os campos de ml, peso, altura, temperatura, minutos e doses usam `inputmode="decimal"` (o teclado numérico com vírgula). A vírgula e o ponto são aceites («3,5» e «3.5»); um número que não se percebe dá o aviso «Há um número que não percebi» e não guarda nada.
3. **Atalhos de hora.** Junto à hora de cada registo: «Agora mesmo», «Há 5 min», «Há 10 min», «Há 15 min» e «Há 30 min».
4. **Sugestões, nunca escolhas.** O lado seguinte da mama, o último volume e o último leite do biberão e o último tipo de fralda aparecem marcados como «sugerido», mas nenhum vem selecionado. No biberão, sem leite escolhido, guarda-se o último usado (o sugerido), como antes.
5. **Ecrã ligado (opcional).** Em Mais › Este telemóvel, «Manter a luz do telemóvel acesa enquanto um cronómetro conta». Desligada de início. Só pede o ecrã ligado enquanto a app está aberta e há um cronómetro de peito, sono ou tempo de bruços a contar, e liberta-o quando o último para.
6. **Guardar sempre à vista.** O botão Guardar fica preso ao fundo da folha, também quando o teclado está aberto.
7. **Textos novos** nas 4 línguas (en, es, fr; pt-BR com «celular»), com as novidades da versão 98.

## Testes

### Testado aqui (este contentor, Chromium)

| Teste | Resultado | Saída |
|---|---|---|
| `tests/assistente/facil.test.js`: 390 px, claro e escuro, letra a 100 % e 200 %, nas 5 línguas (20 combinações) | 780/780, exit 0 | `p2-facil-saida.txt` |
| Testes antigos (`tests/assistente/*.test.js` e `ponta-a-ponta.test.js`) | 27 de 27 com exit 0 | `p2-testes-antigos-saida.txt` |
| `dados-live.test.js` contra o live 97 e o live 96 | 7/7 e 7/7 | `p2-testes-antigos-saida.txt` |
| Voz essencial (`correr.js --essencial`) | tudo a zero, exit 0 | `p2-voz-essencial.md` |
| Conversas longas (`conversas.js --n 2000`, semente 4242) | iguais à versão 97, amarelo ≤ 30 % em todas as línguas | `p2-conversas.md` |

### Não testado num telemóvel real

- **O teclado.** Nos testes, o teclado aberto é simulado com um ecrã mais baixo. Não verifiquei num Android que o `adjustResize` da WebView sobe a folha da mesma forma.
- **O ecrã ligado.** Os testes usam um `navigator.wakeLock` falso, que só regista os pedidos. Não verifiquei que o ecrã do Pixel fica de facto aceso.
- **O deslize.** Os testes mandam toques pelo protocolo do Chrome (CDP), como o Chrome do Android os manda, mas não com um dedo num ecrã real.
- **Unidades imperiais** (oz, °F): os atalhos e as sugestões não foram testados com `IMPERIAL`.

## Voz

A Parte 2 não muda a voz. Confirmado com os números:

- essencial (`p2-voz-essencial.md`): tudo a zero;
- conversas longas, semente 4242 (`p2-conversas.md`): a tabela é igual, número a número, à da versão 97 (`p1-conversas-depois.md`). Horas a amarelo: pt 26,9 %, pt-BR 26,6 %, en 29,3 %, es 27,7 %, fr 29,7 %.

## Testes que mudaram

1. **`facil.test.js`, «parado o cronómetro, liberta o ecrã».** Antes: o teste começava o peito e esperava que, ao pará-lo, a app libertasse o ecrã. Falhava nas 20 combinações quando corria a meio da tarde. A causa: os dados de demonstração (`demo.js`) são gerados a partir da hora atual, e a essa hora havia uma sesta ainda a decorrer. A app manteve o ecrã ligado por causa da sesta, que é o comportamento pedido. Depois: o teste termina primeiro qualquer sono ou tempo de bruços a decorrer, para o peito ser o único cronómetro. A verificação ficou igual.
2. **`facil.test.js`, quando não há linha ou barra de Guardar na folha.** Antes: o teste parava com uma exceção (exit 1 sem nenhuma linha ✗), e o erro de propósito 3 aparecia só como «Node.js v22». Depois: conta uma falha com o motivo («a folha não tem linha visível», «sem barra de Guardar») e continua. O fim do teste apanha qualquer outra exceção e sai com o código 2.
3. **`lingua-escolha.test.js`** (mudado na Parte 3, registado aqui por ser um teste antigo): esperava 400 ms fixos depois de mudar de língua. Com a máquina ocupada, o ecrã ainda não estava desenhado e falhava «texto do ecrã em francês». Agora espera até o menu ter texto (no máximo 10 s). A verificação ficou igual.

Na lista de textos que não podem ficar em português, «sugerido» não conta em espanhol, porque é a mesma palavra.

## Erros de propósito

Seis erros introduzidos numa cópia da app (`p2-erros-de-proposito.py`), cada um corrido contra o `facil.test.js`. Saída completa em `p2-erros-de-proposito-saida.txt`.

| Erro | Apanhado | Como |
|---|---|---|
| 1. a vírgula deixa de ser aceite nos números | sim | 724/780 |
| 2. o último leite volta a vir selecionado | sim | 760/780, «leite sugerido e não selecionado» |
| 3. o Guardar deixa de ficar preso ao fundo | sim | 650/780, «teclado aberto: Guardar visível» e «sem barra de Guardar» |
| 4. qualquer puxão para baixo fecha a folha, mesmo curto | sim | 749/780, «puxão curto não fecha» |
| 5. o ecrã fica ligado sem a opção | sim | 740/780, «sem a opção, não pede o ecrã ligado» |
| 6. «Há 15 min» põe a hora no futuro | sim | 740/780, «"há 15 min" e 7,5 min à esquerda guardados» |

Na primeira volta, o erro 3 parou o teste (ver «Testes que mudaram», ponto 2) e o erro 5 foi interrompido pelo limite de tempo do contentor. Corri os erros 3, 5 e 6 outra vez com o teste corrigido. Nas cópias com erros, a falha «parado o cronómetro, liberta o ecrã» aparece também: é a da sesta dos dados de demonstração (ver «Testes que mudaram», ponto 1), corrida antes de corrigir o teste. Em todos os erros falharam também as verificações próprias do erro, listadas acima.

## Resultado final

Critérios verdes: `facil.test.js` 780/780 depois das correções do teste, 27 testes antigos e os 2 `dados-live` com exit 0, voz essencial a zero, conversas iguais à versão 97, os 6 erros de propósito apanhados.

## O que não está garantido

- O comportamento num telemóvel real (teclado, ecrã ligado, deslize): ver «Não testado num telemóvel real».
- O gesto de deslizar pode chocar com o gesto de voltar do Android 14+ junto às margens; não o vi num Pixel.
- A acessibilidade com o TalkBack não foi testada.
