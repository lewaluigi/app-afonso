# Parte 2 (versão 98): verificação independente

Commit verificado: `e504d90` (ramo `ccr-19acc4e3-t9x3ul`), numa cópia limpa em
`/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/verif-p2`.
O repositório original não foi alterado. Não toquei em `android-src-testes`, não li nem criei chaves, nada correu contra servidores reais.

## Comandos corridos

```
git clone /home/user/app-afonso .../scratchpad/verif-p2 && cd .../verif-p2 && git checkout e504d90
cd web-beta && python3 -m http.server 8890 --bind 127.0.0.1 &
node tests/assistente/facil.test.js http://127.0.0.1:8890/          # 8 min 15 s
# erros de propósito meus: .../scratchpad/mut.py, 4 cópias de web-beta (mutA..mutD) servidas em 8901-8904
node tests/assistente/facil.test.js http://127.0.0.1:890X/          # uma vez por cópia, em paralelo
node tests/assistente/{app,registo,guia,lingua-escolha}.test.js http://127.0.0.1:8890/
node tests/assistente/lingua-escolha.test.js http://127.0.0.1:8890/  # mais 3 voltas
node -e "... demo(122, t) para cada meia hora do dia ..."          # quando há sono a decorrer nos dados de demonstração
git show e504d90 -- tests/assistente/facil.test.js ; git log -- tests/assistente/lingua-escolha.test.js
diff <(grep '|' p1-conversas-depois.md) <(grep '|' p2-conversas.md)
```

## Resultados exatos

| O quê | Resultado |
|---|---|
| `facil.test.js` na app sem alterações | `780/780 verificações passaram`, exit 0 (igual a `p2-facil-saida.txt`) |
| Erro A: o Voltar deixa de fechar a folha (a folha sai de `hLevels`) | 760/780, exit 1: 20 × «voltar fecha a folha». **Apanhado** |
| Erro B: um deslize volta a contar como toque (sem o `click` bloqueado depois do puxão) | 780/780, exit 0. **Não apanhado** |
| Erro C: a temperatura usa `parseFloat` em vez de `pNum` (37,4 passa a 37) | 764/780, exit 1: 16 × «37,4 °C guardado» (en usa «37.4», por isso só 16). **Apanhado** |
| Erro D: o lado sugerido passa a ser o mesmo da última vez (o errado) | 780/780, exit 0. **Não apanhado** |
| `app.test.js` | 33/33, exit 0 |
| `registo.test.js` | 75/75, exit 0 |
| `guia.test.js` | 112/112, exit 0 |
| `lingua-escolha.test.js` | 1.ª volta: 16/17, exit 1, «✗ texto do ecrã em francês»; 3 voltas seguintes: 17/17, exit 0 |

## O que confirmei

- Os 7 pedidos estão implementados no código de `web-beta/app.js` / `app.css`:
  - `pNum` (linha 21) aceita vírgula e ponto (só a primeira vírgula passa a ponto; «6,2,5» é recusado).
  - Os campos `num` das folhas de edição, `#ml-custom` e `#tv` usam `type="text" inputmode="decimal"`.
  - Atalhos `tago` (0, 5, 10, 15, 30 min) junto ao campo `ts` das folhas de edição; `A.tago` põe `agora − n min`.
  - Sugestões com `<em>sugerido</em>` no lado, leite, volume e fralda, sem classe `on` e com `data-val=""` no leite.
  - `wakeTick` só pede o ecrã com `LS awake === true`, a app visível e um cronómetro de peito, sono ou bruços; liberta quando nenhum conta.
  - `.savebar` com `position:sticky` no fundo da folha.
  - Deslizar: `touchstart/touchmove/touchend` em `#sheet`, só com a folha no topo, fora de campos, título e pega, limiar 110 px, e o clique a seguir a um puxão é bloqueado.
- O teste corre de facto 5 línguas × claro/escuro × letra 100 %/200 % a 390 px (20 combinações, 780 verificações).
- Não encontrei batotas: nenhum resultado esperado ajustado à saída, nenhum caso especial para o teste no código da app, nenhuma verificação saltada em silêncio. O único `catch` vazio (`goBack(...).catch(() => {})`) é inofensivo: a verificação seguinte apanha a falha (o meu erro A provou-o).
- As duas correções ao `facil.test.js` em `e504d90` são as descritas e são legítimas:
  1. termina o sono e o tempo de bruços a decorrer antes de testar o peito; a verificação («request:screen,release») ficou igual;
  2. `spot()` nulo conta como falha com motivo, em vez de rebentar; o fim apanha exceções e sai com 2.
- A explicação da sesta está certa: com `demo(122, agora)` há um sono sem fim a decorrer em boa parte do dia (de noite até às ~6 h e em sestas por volta das 9-10:30, 12:30-13:30 e 15:30-17 UTC, que em dezembro é a hora de Lisboa). O commit foi feito às 13:03 UTC, dentro de uma sesta. Como `wakeTick` conta o sono, a app tinha razão em não libertar o ecrã. Na saída dos erros de propósito da Parte 2 vê-se essa falha a aparecer só em algumas combinações, coerente com a hora.
- A saída `p2-erros-de-proposito-saida.txt` é coerente com o relatório (724, 760, 650, 749, 740, 740; erro 3 a rebentar com «Node.js v22» na 1.ª volta; erro 5 sem resultado na 1.ª volta).
- A tabela das conversas longas em `p2-conversas.md` é igual, linha a linha, à de `p1-conversas-depois.md`.
- `p2-testes-antigos-saida.txt` tem 27 linhas com exit 0 e os dois `dados-live` com 7/7.

## O que desmenti ou não bate certo

1. **A correção ao `lingua-escolha.test.js` não está no commit.** O relatório diz que agora espera até o menu ter texto (até 10 s). Em `e504d90` o teste ainda espera 400 ms fixos (linhas 23, 29, 55, 65, 74); a última alteração ao ficheiro é `cfb1d81` (4 de dezembro). No repositório original o ficheiro aparece modificado e por guardar (`git status`), o que explica a frase «mudado na Parte 3». Consequência: neste commit o teste falha de vez em quando, exatamente como o relatório descreve (apanhei-o na 1.ª volta: 16/17, «texto do ecrã em francês»; passou nas 3 seguintes). Os «27 de 27 com exit 0» não são reprodutíveis de forma garantida a partir do commit.
2. **«Doses» com teclado decimal**: o campo de dose da medicação é texto livre (`f('tx', 'dose', ...)`, linha 689), sem `inputmode="decimal"`. Provavelmente de propósito (escreve-se «2,5 ml»), mas a frase do relatório não é exata.
3. **«Falhava ... quando corria a meio da tarde»**: incompleto. Pelos dados de demonstração, a falha aparece também de noite, de manhã e à hora de almoço (ver acima). A causa está certa; o horário descrito é estreito.
4. **«27 testes antigos»** inclui o próprio `facil.test.js` (que é novo), por isso são 26 antigos mais o novo.
5. Pormenor: «Lembrete de refeição (horas)» em Mais continua `type="number"` com `step="0.5"`; num Chrome com vírgula, «1,5» pode não ser aceite. Não é um dos campos que o pedido nomeia, mas destoa do resto.

## Problemas encontrados no teste (do mais grave para o menos grave)

1. **O lado seguinte só é verificado de forma fraca.** O teste confirma que exatamente um botão de lado tem «sugerido», não qual. O meu erro D (sugerir o mesmo lado da última vez) passou 780/780. Também não confirma que o botão do lado não vem selecionado (o lado é um botão de ação, por isso o risco é baixo).
2. **«Um deslize nunca conta como toque» não é testado.** O erro B (tirar o bloqueio do clique depois de um puxão) passou 780/780. O teste conta as fraldas só depois do puxão, não durante. Com toques simulados por CDP pode nem ser possível provocar o clique; ainda assim, a afirmação do relatório fica sem prova.
3. **As sugestões são preparadas à mão**: o teste escreve `LS.set('milk', 'breast')` e insere os registos; não prova que escolher um leite na app o grava como sugestão seguinte.
4. **Atalhos de hora**: só o «há 15 min» é verificado no valor guardado; 0, 5, 10 e 30 só pela presença e pelo `data-v`. Só testado na folha do peito passado.
5. **Ecrã ligado**: só testado com o peito; o sono e o tempo de bruços como cronómetros, e a libertação quando a app fica escondida, não são testados (ficam só no código, que os trata).
6. **Teclado aberto**: simulado com o ecrã a 400/430 px de altura; a verificação «folha no topo» só compara o fundo do botão com `innerHeight`, não se está tapado.
7. **Traduções**: a verificação «sem português» usa só 6 textos novos; outras frases da Parte 2 (por exemplo «Gasta mais bateria» está, mas «Só enquanto a app está aberta...» não) dependem do `linguas.test.js`, que não corri.
8. O deslize com a pega e o título (rato/ponteiro) não é testado; só toques no corpo da folha.

## O que não consegui verificar

- Comportamento num telemóvel real: teclado com `adjustResize`, ecrã de facto aceso, deslize com o dedo, conflito com o gesto de voltar do Android 14+, TalkBack (o próprio relatório também o diz).
- Unidades imperiais (oz, °F).
- Voz essencial e conversas longas: não as voltei a correr; só comparei as tabelas guardadas.
- `dados-live.test.js`, `linguas.test.js` e os restantes testes antigos: não corridos (corri 4: app, registo, guia, lingua-escolha).
- Os 6 erros de propósito do autor: não os voltei a correr, só li a saída guardada.

## Servidores

O servidor em 8890 e os quatro das cópias com erros (8901-8904) foram terminados no fim. Os servidores em 8767-8771 que continuam a correr não foram abertos por mim.
