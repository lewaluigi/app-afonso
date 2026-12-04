# Registo por voz: antes e depois

Antes: versão 14442b2, medida com `correr.js --antes` (tests/voz/RELATORIO-antes.md). Depois: versão 73, `correr.js --selados --selados-novos` (tests/voz/RELATORIO.md, com as 20 piores falhas). As mesmas 20 000 frases geradas por língua e nível de ruído (semente 2026).

## Por língua e ruído

| Língua | Ruído | Campo a campo (antes → depois) | Frases certas | Perdidos | A mais | Inventados | Hora errada | Erradas sem pergunta |
|---|---|---|---|---|---|---|---|---|
| pt | nenhum | 53,8% → 100,0% | 17,4% → 99,9% | 8942 → 0 | 1397 → 0 | 4350 → 0 | 7573 → 0 | 14461 → 1 |
| pt | leve | 38,8% → 99,6% | 12,5% → 98,6% | 13732 → 0 | 31 → 0 | 3197 → 0 | 7797 → 2 | 14518 → 1 |
| pt | forte | 33,8% → 99,3% | 10,1% → 97,6% | 14889 → 0 | 60 → 0 | 2784 → 0 | 7975 → 26 | 14323 → 7 |
| pt-BR | nenhum | 51,7% → 100,0% | 16,2% → 99,9% | 9114 → 0 | 1321 → 0 | 4250 → 0 | 7911 → 0 | 14607 → 0 |
| pt-BR | leve | 37,6% → 99,5% | 11,9% → 98,5% | 13776 → 0 | 18 → 0 | 3178 → 0 | 7930 → 8 | 14617 → 0 |
| pt-BR | forte | 33,3% → 99,3% | 9,9% → 97,6% | 14895 → 0 | 53 → 0 | 2817 → 1 | 8012 → 23 | 14427 → 14 |
| en | nenhum | 48,0% → 100,0% | 15,6% → 99,8% | 11229 → 0 | 2356 → 0 | 3993 → 0 | 7457 → 0 | 15384 → 1 |
| en | leve | 34,4% → 99,5% | 11,5% → 98,5% | 15874 → 0 | 0 → 0 | 2897 → 0 | 7444 → 2 | 15416 → 2 |
| en | forte | 31,3% → 99,3% | 10,0% → 97,8% | 16257 → 0 | 6 → 0 | 2421 → 0 | 7572 → 18 | 15123 → 12 |
| es | nenhum | 52,8% → 100,0% | 18,7% → 100,0% | 9906 → 0 | 1319 → 0 | 4060 → 0 | 6965 → 0 | 14289 → 2 |
| es | leve | 38,1% → 99,6% | 13,4% → 98,9% | 14453 → 0 | 0 → 0 | 2999 → 0 | 7297 → 5 | 14593 → 3 |
| es | forte | 34,4% → 99,5% | 10,9% → 98,3% | 15233 → 0 | 3 → 0 | 2887 → 0 | 7859 → 15 | 14725 → 8 |
| fr | nenhum | 50,8% → 99,7% | 17,7% → 98,5% | 9585 → 0 | 1348 → 0 | 4078 → 0 | 7162 → 0 | 14307 → 3 |
| fr | leve | 36,6% → 99,4% | 13,0% → 97,4% | 14346 → 0 | 0 → 0 | 2932 → 0 | 7410 → 3 | 14390 → 6 |
| fr | forte | 33,6% → 99,3% | 11,2% → 96,9% | 14819 → 0 | 5 → 0 | 2564 → 0 | 7732 → 21 | 14543 → 16 |

## Totais por nível de ruído (5 línguas, 100 000 frases cada)

| Ruído | Perdidos | A mais | Inventados | Hora errada | Erradas sem pergunta |
|---|---|---|---|---|---|
| nenhum | 48776 → 0 | 7741 → 0 | 20731 → 0 | 37068 → 0 | 73048 → 7 |
| leve | 72181 → 0 | 49 → 0 | 15203 → 0 | 37878 → 20 | 73534 → 12 |
| forte | 76093 → 0 | 127 → 0 | 13473 → 1 | 39150 → 103 | 73141 → 57 |

## Conjuntos escritos

- Guião (as 12 frases e as 2 do Pixel, com e sem acentos): 28 de 28 certas.
- Regressão: todas certas nas 5 línguas (antes: nenhuma).
- Afinação (60 frases por língua): frases certas de 18 a 27% antes, de 85 a 97% depois.
- Selados 1 a 4 (60 frases por língua cada, nunca usados para afinar; o 3 e o 4 corridos agora pela primeira e única vez): frases certas de 78 a 95%; errado com confiança entre 1,7% e 8,3% (o limite é 2%). Os selados são o melhor sinal do que ainda falha com frases escritas por outros.

## Outros

- Ponta a ponta: 638 de 638 verificações, incluindo o resumo lido em mãos livres e o "sim" que guarda.
- Tempo por frase, com o processador 4 vezes mais lento: percentil 99 entre 18 e 29 ms (limite 50 ms).

## O que ainda falha

- Horas erradas com ruído: 20 no ruído leve e 103 no ruído forte, em 100 000 frases cada. São sobretudo horas ditas entre duas ações com palavras partidas ou coladas. Sem ruído, zero.
- Um valor inventado no ruído forte em pt-BR (uma palavra partida e colada a "faz").
- As 20 piores falhas estão em tests/voz/RELATORIO.md.
