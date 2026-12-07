# Parte 2: facilidade de uso

Versão 98 · 7 de dezembro de 2026 · código da app nos commits `2dc38ea` e `bb5cf61` (ramo `ccr-19acc4e3-t9x3ul`). Os testes foram corridos neste ciclo sobre esse código; as saídas estão nesta pasta (`p2-*`).

## O que piorou (primeiro)

Nada nos números da voz: a Parte 2 não mexe na voz, e o essencial e as conversas longas dão exatamente os mesmos números da versão 97 (ver «Voz»).

Dois testes meus estavam mal desenhados e só o descobri agora (explicado em «Testes que mudaram»): o `facil.test.js` falhava 20 vezes conforme a hora do dia em que corria, e parava por inteiro quando uma folha não tinha a linha que procurava. A app estava certa nos dois casos.

## O que mudou

1. **As folhas fecham a deslizar para baixo.** Com o dedo em qualquer ponto da folha, quando ela está no topo: um puxão curto (menos de 110 px) não fecha e a folha volta ao sítio; um deslize maior fecha. Com a folha deslocada para baixo, o gesto é só o deslocamento normal. Dentro de um campo de texto, no título e na pega, o gesto não conta. Um deslize nunca conta como toque. O botão Voltar do Android continua a fechar a folha.
2. **Teclado numérico com vírgula.** Os campos de ml, peso, altura, temperatura e minutos usam `inputmode="decimal"` (o teclado numérico com vírgula). As doses dos medicamentos são texto livre de propósito («2,5 ml», «1 comprimido») e usam o teclado normal. *Corrigido depois da verificação independente: a primeira versão deste relatório dizia que as doses também tinham o teclado numérico, o que não é verdade, e o «Lembrete de refeição (horas)» ficou na versão 98 com o campo numérico antigo, que pode não aceitar a vírgula; passa a aceitá-la na versão 99.* A vírgula e o ponto são aceites («3,5» e «3.5»); um número que não se percebe dá o aviso «Há um número que não percebi» e não guarda nada.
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
| Testes antigos (`tests/assistente/*.test.js` e `ponta-a-ponta.test.js`) | 27 de 27 com exit 0 (a contagem inclui o próprio `facil.test.js`: são 26 testes antigos e o novo) | `p2-testes-antigos-saida.txt` |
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

1. **`facil.test.js`, «parado o cronómetro, liberta o ecrã».** Antes: o teste começava o peito e esperava que, ao pará-lo, a app libertasse o ecrã. Falhava nas 20 combinações em várias horas do dia. A causa: os dados de demonstração (`demo.js`) são gerados a partir da hora atual, e em muitas horas há uma sesta ainda a decorrer. A app manteve o ecrã ligado por causa da sesta, que é o comportamento pedido. Depois: o teste termina primeiro qualquer sono ou tempo de bruços a decorrer, para o peito ser o único cronómetro. A verificação ficou igual.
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

Critérios verdes: `facil.test.js` 780/780 depois das correções do teste, 26 testes antigos e o `facil.test.js` e os 2 `dados-live` com exit 0, voz essencial a zero, conversas iguais à versão 97, os 6 erros de propósito apanhados.

## O que não está garantido

- O comportamento num telemóvel real (teclado, ecrã ligado, deslize): ver «Não testado num telemóvel real».
- O gesto de deslizar pode chocar com o gesto de voltar do Android 14+ junto às margens; não o vi num Pixel.
- A acessibilidade com o TalkBack não foi testada.

## Depois da verificação independente

A verificação independente está copiada sem edições em `p2-verificacao-independente.md`. Reproduziu o 780/780 e não encontrou batota, mas encontrou cinco imprecisões neste relatório e dois erros de propósito que o teste não apanhava.

**Imprecisões corrigidas no texto acima** (marcadas onde mudaram): as doses não têm o teclado numérico (são texto livre de propósito); o «Lembrete de refeição (horas)» ficou com o campo numérico antigo na versão 98 (corrigido na versão 99); a sesta dos dados de demonstração afeta muitas horas do dia, não só a meio da tarde; os «27 testes antigos» contam com o próprio `facil.test.js`. A correção do `lingua-escolha.test.js` (ponto 3 de «Testes que mudaram») não está no commit `e504d90`: entra com a versão 99.

**Erros de propósito que passavam:**

| Erro do verificador | Antes | Teste reforçado (versão 99) |
|---|---|---|
| B. um puxão volta a contar como toque | 780/780, não apanhado | 780/800, apanhado nas 20 combinações («um puxão não conta como toque») |
| D. o lado sugerido é o mesmo da última vez | 780/780, não apanhado | 780/800, apanhado nas 20 combinações («lado seguinte (direita) sugerido e não selecionado») |

**O que mudou no `facil.test.js`.** Antes: confirmava só que havia exatamente um lado com «sugerido», e o deslize só era verificado pelo fecho da folha. Depois: (1) acrescenta um peito só à esquerda como última refeição e exige que o sugerido seja a direita, sem nenhum lado selecionado; (2) faz um puxão curto a começar num botão da fralda e, logo a seguir, o clique que o browser pode mandar no fim do toque; nada pode ser registado e a folha tem de continuar aberta. As outras verificações ficaram iguais. Com a versão 99 sem erros: 800/800, exit 0. (3) Depois de corrigir o «Lembrete de refeição», o teste escreve «2,5» (ou «2.5» em inglês) nesse campo e exige um campo de texto com teclado decimal e 2,5 horas guardadas: 820/820, exit 0; com o campo antigo de volta (erro E), 800/820, apanhado nas 20 combinações. Saídas em `p2-depois-da-verificacao-saida.txt`.

**Fraquezas que continuam** (listadas pelo verificador e não resolvidas): as sugestões de leite e volume são preparadas à mão no teste; dos atalhos de hora só o «há 15 min» é verificado no valor guardado; o ecrã ligado só é testado com o peito; o teclado aberto é simulado; a lista de textos que não podem ficar em português tem só 6 frases.

A Parte 2 foi publicada no live com o commit `c51182e` (Deploy web app, execução 47831227959, sucesso). O APK não foi reconstruído: o live só mudou a pasta `web`, e o APK abre a página, por isso recebe a versão 98 sem atualização.
