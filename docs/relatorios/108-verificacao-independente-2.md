# APROVADA: commit 38e5d54 (38e5d545f75e27ec0160676178cf3fa26594c133)

Segunda ronda da 108, só a diferença 86ca2ec..38e5d54 em `web-beta/`. Dados inventados, código tirado com `git archive`.

Nenhuma falha nova obriga a outra ronda. O ponto 2 tem uma ressalva para decidires (nota 1): em duas frases raras, uma quantidade de leite ainda aparece em «Ouvi». Já era assim na 86ca2ec e na 107.

## Os quatro pontos

**1. R1, temperatura por confirmar: corrigida.** 3,8, 47, 385 e 0 °C saem todas com dia, hora, valor e «por confirmar», nas 5 línguas, em °C e °F, com e sem febre no período (50 relatórios). `t108-relatorio`: 773 de 773.

**2. «a dose foi 5 mg» dita à parte: corrigida.**
- Volta a aparecer em «Ouvi: 5 mg» nas 5 línguas, com e sem biberão na lista. Na 86ca2ec não aparecia.
- Em 145 combinações de frases: nunca preenchida, nada gravado, nenhuma quantidade do biberão oferecida. As mesmas frases na 86ca2ec davam 3 casos de «Ouvi: 90 ml», agora resolvidos («a dose foi 5 mg e tomou 90 ml»).
- Pelos botões: «Confirmar toma» sem escolher não grava; depois de tocar em «Ouvi: 5 mg» grava 5 mg, e o biberão fica com 120 ml.
- `t108-voz-notas`: 456 de 456.

**3. Número grande em °F: corrigido.** Acaba em 193 e as etiquetas do gráfico começam em 202 (pontos do PDF), nas 5 línguas, de 38,5 a 42,4 °C. Vi também um em imagem.

**4. Estragos por causa destas mudanças: não encontrei.**
- Dados das versões verdadeiras 105 e 107 abertos nesta: 446 registos em 446, sem erros de JavaScript. Sem dados, abre nas 5 línguas.
- 600 leituras de frases com leite e medicamento: nada gravado sem confirmação, nenhum leite oferecido como dose.
- Morada só com o interruptor, alergias na ligação só com «sim».
- A diferença traz também a junção da 107b, que mexe nos alarmes de «mole» (`nlu.js`). 2780 comparações com a 86ca2ec: nenhum 112 perdido. Em mais 43 frases minhas sobre cocó mole e bebé mole só mudou «le bébé ma mou», que é o que se queria.

## Notas (não obrigam a nova ronda)

1. **Leite oferecido como dose em duas frases raras.** Nunca preenchido, é preciso tocar em «Ouvi: 90 ml» e confirmar, mas não há aviso.
   - pt: «dei brufen», depois «a dose de fórmula foi 90 ml».
   - en: «he drank 120 ml of formula and I gave calpol», depois «the milk dose was 90 ml».
   - Igual na 86ca2ec, e a 107 fazia-o em mais frases («la dosis de leche fue 90 ml», «la dose de lait était 90 ml»). Não bloqueio porque não vem destas mudanças.
   - Causa provável: em `vozacoes.js` (linha 395) basta a palavra «dose»; não se vê se a frase fala de leite, fórmula ou biberão.
2. **«a dose foi 120 ml» com um biberão de 120 ml na lista** passa agora a oferecer «Ouvi: 120 ml»; na 86ca2ec não oferecia nada. Foi o que a pessoa disse, e tem de escolher, mas um aviso para doses tão grandes ajudava.
3. **Não são oferecidas, e a app pede a dose:** «a dose foi 3 gotas», «a dose foi 5 mg de brufen» e «bebeu 90 ml e a dose foi 5 mg». Com dois medicamentos na lista também pergunta, e bem.

## O que não vi
- As notas da primeira ronda que não estavam no pedido.
- Os dados da 102, 103, 104 e 106 nesta versão, e os ensaios de dois telemóveis (a diferença não toca na sincronização).
- Telemóveis e microfone verdadeiros.

Ensaios: `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/v2/` (`r1b.js`, `dose.js`, `fim.js`, `leite8.js`, `coco.js`). Neles, `v:107` quer dizer 86ca2ec.
