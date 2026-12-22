# Tarefa G: gráficos

Versão 106 · dezembro de 2026

## O que piorou (primeiro)

1. **O separador «Semana» do Diário passou a chamar-se «Gráficos» e ficou mais comprido.** Cada pergunta tem o seu gráfico, por isso há mais para deslizar.
2. **As médias podem ser diferentes das que a app dava antes.** Já não contam o dia de hoje nem os dias sem registos. O número novo é o mais certo, mas quem comparar com uma nota antiga vê a diferença.
3. Nas barras, o número por cima cruza às vezes a linha da média. Lê-se, e o valor exato aparece ao tocar.

## 1. Levantamento: os gráficos que existiam (versão 105)

| Onde | O que mostrava | Problema |
|---|---|---|
| Diário › Semana | cartões com barras pequenas e uma média no canto | sem eixo, sem unidades, só 7 dias, o valor só se via ao adivinhar a altura |
| Diário › Relógio | círculo das 24 horas de um dia | útil para um dia, não deixa comparar dias |
| Bebé › Peso | curva até aos 6 meses | acabava aos 6 meses, e o percentil vinha numa linguagem técnica |
| Assistente › Tendências | as mesmas barras do Diário | os mesmos problemas |
| Respostas do assistente | 7 barras sem valores | não se lia nenhum número |
| Resumo em texto | sem gráfico | fica assim: é texto para enviar |
| PDF para o pediatra | curvas de crescimento até aos 6 meses | faltavam os meses seguintes |
| Hoje | sem gráfico, só o tempo desde o último registo | fica assim: em Hoje a pergunta é «há quanto tempo», e a resposta é um número |

## 2. Que gráfico responde a cada pergunta

| Pergunta dos pais | Gráfico | Número em destaque |
|---|---|---|
| Quanto bebeu de biberão? | barras por dia (ou por biberão, num só dia) | ml por dia, em média |
| Quanto tempo mamou no peito? | barras por dia | minutos por dia |
| Quantas vezes comeu? | barras por dia; pontos nas 24 horas, num só dia | vezes por dia |
| De quanto em quanto tempo comeu? | barras por dia | intervalo médio |
| Quanto dormiu? | barras com noite e sestas; linha das 24 horas, num só dia | horas por dia |
| A que horas dormiu? | uma linha de 24 horas por cada dia | nenhum: o que conta é o desenho |
| Quantas fraldas? | duas barras por dia, xixi e cocó | fraldas por dia |
| Que temperatura teve? | linha, com a marca da febre | a mais alta |
| Quanto pesa, mede, e a cabeça? | curvas da OMS com o bebé por cima, dos 0 aos 24 meses | o último valor |

## 3. Como funcionam

- Feitos à mão em SVG, sem bibliotecas (`web-beta/graficos.js`). Cada tipo de registo tem sempre a mesma cor, em claro, escuro e madrugada.
- **Dia, 7 dias e 30 dias.** As setas, ou deslizar o dedo sobre o gráfico, mostram o período anterior.
- **Tocar** numa barra ou num ponto mostra o dia ou a hora e o valor. Basta tocar perto. Com teclado, as setas fazem o mesmo.
- Linha da média, e comparação com o período anterior escrita por baixo do número.
- **As médias são honestas:** não contam o dia de hoje, que ainda não acabou, nem os dias sem registos. Um dia sem registos aparece com um traço, nunca como zero.
- O percentil é dito numa frase: «De cada 100 raparigas da mesma idade, 39 pesam menos.» Depois dos 24 meses a app não inventa um percentil.
- Cada gráfico tem uma descrição para leitores de ecrã e «Ver como tabela». A animação dura menos de 300 ms e desaparece com «reduzir movimento».

## 4. Testes

`node tests/assistente/graficos.test.js` cria registos, faz as contas por si, sem usar as funções da app, e compara com o ecrã: 61/61. Inclui a noite que passa da meia-noite, a mudança da hora de outubro e de março, 0, 1, 7 e 90 dias, as cinco línguas, 320 e 390 px e unidades imperiais. As curvas são comparadas com as tabelas publicadas pela OMS (12 e 24 meses).

RESULTADO_OUTROS

## 5. Erros de propósito

Treze, um de cada vez, numa cópia (`g-erros-de-proposito.py`, saída em `g-erros-de-proposito-saida.txt`). Todos apanhados, três só depois de reforçar o teste.

| Erro | Resultado |
|---|---|
| a noite que passa da meia-noite conta toda no primeiro dia | apanhado |
| o dia de hoje entra nas médias | apanhado |
| um dia sem registos conta como zero | passou à primeira; apanhado depois do ensaio «misturados» |
| os biberões contam o leite do peito em minutos | passou à primeira; apanhado depois do ensaio «misturados» |
| o intervalo entre refeições conta falhas de mais de 12 horas | passou à primeira; apanhado depois do ensaio «misturados» |
| as noites e as sestas trocadas | apanhado |
| o percentil ao contrário | apanhado |
| percentil dos rapazes para as raparigas | apanhado |
| percentil inventado depois dos 24 meses | apanhado |
| as onças mostradas como ml | apanhado |
| os dias de 23 e de 25 horas deslocados | apanhado |
| o período anterior mostra os mesmos dias | apanhado |
| sem descrição para leitores de ecrã | apanhado |

## 6. O que os testers encontraram

TABELA_TESTERS

## 7. Testado onde

- Localmente: tudo o que está acima.
- No GitHub: RESULTADO_GH
- **Não testado num telemóvel real.**

## 8. Capturas

Em `docs/relatorios/capturas/`, com dados inventados: `g-pt-day-40-1-390.png` (um dia), `g-pt-day-40-7-390.png` (7 dias), `g-pt-day-40-30-390.png` (30 dias), `g-pt-day-40-gkg-390.png` (peso), `g-pt-night-40-7-390.png` (escuro), `g-pt-dawn-40-7-390.png` (madrugada) e `g-en-day-90-30-390-imp.png` (inglês, unidades imperiais).
