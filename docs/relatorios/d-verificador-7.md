# Verificador independente 7 da versão 103 (23/12/2026)

**Veredicto sobre 0139338: APROVADA para publicar nos testes**, com «Verificar tudo» verde nesse commit (não o corri).

C1 e C2 estão corrigidos. Não encontrei misturas de bebés, perdas novas, nem horas de dose pioradas em Lisboa. Encontrei duas perdas raras que já existiam antes desta mudança.

Medido localmente em Chromium, com SIGKILL ao processo inteiro. Nada em telemóvel real nem emulador. Ensaios em `noite/ver103m/t/`, fora do repositório; `N=n7` é o 0139338 e `N=n6` o 6240632.

## Repetidos

| Caso | 0139338 | Ensaio |
|---|---|---|
| C1 depois de recuperar | ✓ `n1,novo` | q.js aposRecuperar |
| C1 depois de saltar | ✓ `novo,z1` | q.js aposSaltar |
| C2 segundo bebé pela cópia | ✓ `n2,x2` | s.js |
| A2 bebé removido na 102 | ✓, partida confirmada | d.js lugar102 |
| doisVazios | ✓ | u.js |
| Primeiro registo de bebé vazio da 102 | ✓ | u.js vazio102 |
| Primeira abertura depois da 102 (0, 3, 15 s) | ✓ | a.js primeira102 |
| Perfil da família, pela 102 | ✓ | f.js f102 |
| Telemóvel cheio, duas mortes, 7 h | ✓ | f.js cheio |

## Diário, ensaios novos
- Recuperar, registar, apagar um registo e morrer duas vezes: estão os certos e o apagado não volta (v.js recuperaDuas ✓).
- Três bebés, tudo perdido, segundo e terceiro abertos da cópia por esta ordem: `mudado,n2` e `n3,x3`, cada um com os seus (v3.js outroLugarOrdem2 ✓).

### Perdas que ficam (baixa, já existiam)
- **D1. Três bebés, tudo perdido, e o terceiro aberto antes do segundo.** O terceiro fica no lugar do segundo e `jrWipe` apaga as entradas do segundo. Este recupera-se da cópia, mas sem o que foi feito depois dela: esperado `mudado,n2,x2`, ficou `muda,n2`. O diário tinha 2 entradas dele antes e 0 depois. Igual no 6240632 (x.js). Sem mistura. Sugestão: ao abrir de uma cópia, apagar só as entradas cuja marca não pertença a nenhuma cópia guardada.
- **D2. Tudo perdido, «Continuar sem recuperar», começar outro bebé e a app morrer 0,5 s depois.** O bebé novo desaparece e só o antigo é proposto (v.js saltaEMorre). Igual no 01e3d56 e no 6240632. Sem mistura. É da família do C4.

## Horas
Comparei o 6240632 e o 0139338 com um cálculo à parte, minuto a minuto (w.js, w2.js). Frases «dei paracetamol 2,5 ml às H» e «ontem às H», 10 horas diferentes, de meia em meia hora, em 7 dias: véspera, dia e dia seguinte das duas mudanças, e um dia normal. São 7000 casos por fuso.

| Fuso | Mudaram | Em dia normal | Errados antes | Errados agora | Pioraram |
|---|---|---|---|---|---|
| Lisboa | 411 | 0 | 458 | 51 | 0 |
| Nova Iorque | 413 | 0 | 460 | 51 | 0 |
| Açores | 412 | 0 | 551 | 147 | 1 |
| São Paulo (sem mudança) | 0 | 0 | 7 | 7 | 0 |

«Errado» é face à leitura mais recente possível. Só vi os primeiros exemplos de cada fuso, não os 51 um a um. Em Lisboa são de dois tipos:
- **Hora repetida dita mais tarde.** «à 1:30», dito às 2:37 de 25/10, fica na primeira 1:30 e não na segunda. A frase é ambígua, mas numa dose são 60 minutos a mais desde a última.
- **Hora 3 minutos no futuro.** «às 23:40», dito às 23:37, fica 23:37. É o limite que já existia.

O único que piorou é dos Açores: «às 0:15», dito às 0:07 de 26/10, passou da segunda para a primeira 0:15 do dia 25. É a mesma ambiguidade.

Por ler, não medido: `nanoCheck` não recebeu o tratamento da hora repetida, por isso o Nano, na segunda 1:30, deve pôr a primeira.

## Receber, enviar e trocar de bebé
- Dose recebida com o envio parado: conta logo no ecrã. Mudada a dose e morta a app a meio do envio, os dois telemóveis acabam iguais (`3 ml`, `meu`, perfil da família; v.js sincroniza ✓).
- `casos.js` do projeto: 27/27, incluindo hora repetida no formulário e «Há 10 min», e a troca recusada com aviso quando não há espaço. O meu ensaio de troca com o telemóvel cheio não chegou a provocar a recusa, porque o valor ainda coube: a prova dessa parte é a do projeto.

## Limites aceites
C3, C4 e C5 não foram repetidos.

## Não testado
Telemóvel real, WebView, emulador, dados da 101, `sw.js` a servir a meia atualização, passagem do GitHub para a família, Nano, outras línguas nas horas, intervalos («das 1 às 2») na hora repetida, e «Verificar tudo».
