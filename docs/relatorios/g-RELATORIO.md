# Tarefa G: gráficos

Versão 106 · dezembro de 2026

## O que piorou (primeiro)

RESULTADO_PIOR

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

`node tests/assistente/graficos.test.js` cria registos, faz as contas por si, sem usar as funções da app, e compara com o ecrã: RESULTADO_TESTE. Inclui a noite que passa da meia-noite, a mudança da hora de outubro e de março, 0, 1, 7 e 90 dias, as cinco línguas, 320 e 390 px e unidades imperiais. As curvas são comparadas com as tabelas publicadas pela OMS (12 e 24 meses).

RESULTADO_OUTROS

## 5. Erros de propósito

TABELA_ERROS

## 6. O que os testers encontraram

TABELA_TESTERS

## 7. Testado onde

- Localmente: tudo o que está acima.
- No GitHub: RESULTADO_GH
- **Não testado num telemóvel real.**
