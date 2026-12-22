# Plano de design (a partir da versão 102, commit fac1f8e)

Baseado em `6-graficos.md`, `7-design.md` e `TRIAGEM.md`. Tudo em JavaScript simples, sem bibliotecas, SVG feito à mão. Os esboços em `esbocos/` usam dados inventados e mostram a disposição, não o código final. Gerador: `esbocos/gera.py`.

Este plano é uma proposta (opinião informada). Os factos que o justificam estão nos relatórios, pelos códigos.

## 0. Princípios

1. **Primeiro números certos, depois bonitos.** Um gráfico novo sobre uma média errada só a torna mais convincente.
2. **Um período tem sempre uma regra:** média só de dias completos com registos, e diz quantos; dia sem registos é «sem dados», nunca zero; hoje aparece mais claro e fora da média (GRA-05, GRA-06, GRA-12, MAE-04).
3. **Não se esconde nada em silêncio:** medicação não configurada, registos acima de um limite e medições fora das curvas aparecem sempre (GRA-03, GRA-04, MAE-06).
4. **Cor nunca sozinha:** nome, valor ou forma acompanham sempre a cor.
5. **Um eixo por gráfico.** Unidades diferentes (ml e minutos) são dois gráficos.

## 1. Tokens

### Cores
As oito cores por tipo de registo **ficam como estão**. O contraste do texto é bom (7-design, «O que funcionou»).

| Token | Claro | Noturno | Ainda mais escuro | Madrugada | Mudança |
|---|---|---|---|---|---|
| `--action` | `#1d4f91` | `#8fb8ee` | `#6f93c4` | `#d65038` | **novo**: botão principal, separador ativo, pastilha escolhida. Deixa de ser `--sleep` (DES-18) |
| `--poo` | `#7a5200` | `#d9b36a` | `#a88a55` | `#d65038` | **novo**: cocó nos gráficos, em vez de `--note` cinzento (DES-16) |
| `--feed` `--sleep` `--nappy` `--pump` `--med` `--temp` `--note` `--tummy` `--sym` | sem mudança | | | | `--sym` passa a estar definido também na madrugada |
| `--card2`, `--acc` | | | | | são usadas e nunca definidas: substituir por `--fill` e `--action` |

Contraste calculado (fórmula WCAG, `gera.py`): `--action` sobre cartão 8,14 (claro), 8,75 (noturno), 6,03 (mais escuro); texto branco sobre `--action` 8,14; `--poo` sobre cartão 6,92, 9,05 e 5,83. Falta medir na app, depois de aplicado.

Na madrugada tudo é vermelho: aí o tipo distingue-se só por nome, ícone e posição. É de propósito e mantém-se.

### Espaços, raios, tipografia, toque

| Grupo | Atual | Proposta |
|---|---|---|
| Espaços | `--s1` a `--s5` | igual; os `style="..."` com `.6rem`, `.7rem`, `10px` passam para `--s2`/`--s3` |
| Raios | `--r-sm`, `md`, `lg`, `xl`, `full` | igual; os `10px`, `12px`, `5px` soltos passam para `sm` ou `md` |
| Letra | `--t-cap` a `--t-hero` | igual, mais `--t-chart: .75rem` (mínimo em gráficos; hoje há 8 px e 9,6 px) |
| Toque | cerca de 15 alturas mínimas diferentes | `--tap: 2.75rem` (44 px) e `--tap-lg: 3.5rem` (botões grandes) |
| Cor do tema do navegador | `#f3f1f6` | igual a `--bg` (`#f2f2f7`) |

## 2. Componentes base

| Componente | Uso | Regra |
|---|---|---|
| Linha (`.row`) | listas de registos, Mais, resumos | ícone ou barra de cor, texto, valor; a data nunca tem largura fixa (DES-03); quebra para baixo quando não cabe |
| Cartão (`.card`) | agrupar | um título, um conteúdo; sem cartões dentro de cartões |
| Interruptor | ligar e desligar | o único controlo para ligado ou desligado (DES-17) |
| Segmento (`.seg`) | escolher 1 de 2 a 4 | período, métrica, Dia ou Semana |
| Pastilhas (`.chips`) | escolhas rápidas num formulário | nunca para navegar |
| Botão | `principal` (`--action`), `secundário`, `perigo` | um principal por folha; «Apagar» nunca encostado a «Guardar» |
| Folha (`openSheet`) | registar e editar | barra de guardar fixa em baixo |
| Erro de campo | validação | texto junto ao campo, fica até ser corrigido (DES-08) |
| Aviso com ação | depois de guardar **e de apagar** | «Anular» sempre que o dado muda; nunca tapa botões; a 200 % quebra por linhas (AVO-01, DES-07) |
| Estado vazio | gráficos e listas | uma frase e o botão que resolve |
| Gráfico | `graficos.js` (novo): `barras`, `linhas`, `pontos`, `dias24h` | recebem dados já calculados; legenda se houver 2 séries; valores escritos; tabela ou texto equivalente; datas pela língua (DES-04). Ficheiro novo entra em `index.html` e na lista de cache de `sw.js` |

Os cálculos ficam num só sítio (`periodo(deDia, ateDia)`), usado por ecrã, resumo, PDF, ligação e assistente. É isto que impede que voltem a discordar.

## 3. Uma resposta por pergunta dos pais

| Pergunta | Proposta | Esboço |
|---|---|---|
| Quanto comeu? | barras de ml por dia e, à parte, de minutos de peito | [1](esbocos/1-comeu.svg) |
| Quanto dormiu? | uma linha de 24 h por dia, com as refeições por cima: vê-se a rotina | [2](esbocos/2-dormiu.svg) |
| Fraldas por dia? | barras xixi e cocó com o número escrito e a contagem de cores | [3](esbocos/3-fraldas.svg) |
| Intervalo entre refeições? | um ponto por intervalo e o do meio de cada dia | [4](esbocos/4-intervalo.svg) |
| Crescimento? | curvas OMS com a última medição real, a diferença e tabela fora da idade das curvas | [5](esbocos/5-crescimento.svg) |
| Temperatura e medicação? | pontos com a linha dos 38 °C, tomas por baixo, lista com hora e dose | [6](esbocos/6-febre.svg) |

Períodos: 7, 14, 30 dias e desde a última consulta (GRA-07, MAE-05).

O assistente responde com os mesmos cálculos e gráficos: filtra o medicamento pelo nome e, à pergunta sobre febre, devolve todas as ocorrências do período (GRA-01, GRA-02, MAE-02, MAE-03).

## 4. Hoje, resumo e PDF

- **Hoje** ([7](esbocos/7-hoje.svg)): última refeição e próxima prevista; quatro números de hoje; os quatro botões grandes (mantêm-se); escrever ou perguntar; os três últimos registos.
- **Resumo diário e semanal** ([8](esbocos/8-resumo.svg)): seis linhas, sempre pela mesma ordem, cada uma abre o gráfico. O resumo de um dia passado exporta esse dia (GRA-08).
- **PDF para o pediatra** ([9](esbocos/9-pdf.svg)): 1. alertas; 2. todas as tomas de medicação com data, hora, nome e dose; 3. crescimento em tabela com datas; 4. médias, a dizer de quantos dias; 5. curvas; 6. dia a dia.

## 5. Ordem de implementação

Cada passo é uma versão pequena, só em `web-beta/`, e só avança com os testes a verde. «Verificar» é o que tem de passar além disso.

| # | Passo | Verificar |
|---|---|---|
| 1 | Corrigir os achados de gravidade 1 e 2 da triagem, um a um, sem mexer no desenho | o passo a passo de cada achado dá o resultado esperado; ensaio novo por achado |
| 2 | `periodo()` único para médias, últimos N dias e listas | tabela de casos (0, 1, 7, 90 dias) igual a um cálculo à parte, em ecrã, texto, PDF e assistente |
| 3 | Aviso com «Anular» também ao apagar, e que não tape nem transborde | apagar e anular; a 100 % e 200 % |
| 4 | Tokens: `--action`, `--poo`, `--tap`, variáveis em falta | capturas antes e depois em 4 temas; contraste medido ≥ 4,5 |
| 5 | Linha, erro de campo, interruptor único | 5 línguas, letra muito grande, 320 px e 390 px, sem texto cortado |
| 6 | `graficos.js` e trocar os quatro gráficos da Semana, um por versão | valores escritos iguais aos de `periodo()`; 0 dias mostra estado vazio; dias da semana na língua certa |
| 7 | Seletor de período | 7, 14, 30, desde a consulta; sem consulta registada a opção explica porquê |
| 8 | Temperatura com medicação, e intervalo entre refeições | casos com febre, sem febre, dois medicamentos |
| 9 | Crescimento fora das curvas | bebé de 9 meses: mostra a última medição real |
| 10 | Resumo e PDF novos | os números do PDF iguais aos do ecrã; medicação completa |
| 11 | Hoje novo, por último | os registos do dia a dia continuam a 1 ou 2 toques; ensaios ponta a ponta |

## 6. O que não mudar

Os quatro botões grandes e as folhas Alimentar, Fralda e Temperatura; o ecrã de madrugada; o alerta de febre com as chamadas; as cores das fezes com nome; as cores por tipo de registo; a passagem a uma coluna com letra grande.
