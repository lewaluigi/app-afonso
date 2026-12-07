# Voz essencial: registos perdidos e a mais

Gerado por `node tests/voz/correr.js --essencial --n 300 --pares-sementes 4242,777,5150,8080 --relatorio /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/vistas.md` (300 frases por língua e nível). Os dois números têm de ser zero.

| Língua | Ruído | Frases | Perdidos | A mais | Inventados | Hora errada | Horas a amarelo |
|---|---|---|---|---|---|---|---|
| pt | nenhum | 300 | 0 | 0 | 0 | 0 | 13,6% |
| pt | leve | 300 | 0 | 0 | 0 | 0 | 13,3% |
| pt | forte | 300 | 0 | 0 | 0 | 0 | 13,6% |
| pt-BR | nenhum | 300 | 0 | 0 | 0 | 0 | 13,7% |
| pt-BR | leve | 300 | 0 | 0 | 0 | 0 | 12,6% |
| pt-BR | forte | 300 | 0 | 0 | 0 | 0 | 12,8% |
| en | nenhum | 300 | 0 | 0 | 0 | 0 | 9,6% |
| en | leve | 300 | 0 | 0 | 0 | 0 | 9,6% |
| en | forte | 300 | 0 | 0 | 0 | 0 | 10,2% |
| es | nenhum | 300 | 0 | 0 | 0 | 0 | 15,4% |
| es | leve | 300 | 0 | 0 | 0 | 0 | 14,9% |
| es | forte | 300 | 0 | 0 | 0 | 0 | 14,7% |
| fr | nenhum | 300 | 0 | 0 | 0 | 0 | 16,3% |
| fr | leve | 300 | 0 | 0 | 0 | 0 | 15,8% |
| fr | forte | 300 | 0 | 0 | 0 | 0 | 16,1% |

| Conjunto | Língua | Certas | Perdidos | A mais | Inventados | Trocados sem aviso | Hora errada sem aviso |
|---|---|---|---|---|---|---|---|
| regressao | pt | 27/27 | 0 | 0 | 0 | 0 | 0 |
| regressao | pt-BR | 3/3 | 0 | 0 | 0 | 0 | 0 |
| regressao | en | 4/4 | 0 | 0 | 0 | 0 | 0 |
| regressao | es | 4/4 | 0 | 0 | 0 | 0 | 0 |
| regressao | fr | 3/3 | 0 | 0 | 0 | 0 | 0 |
| guiao | pt | 34/34 | 0 | 0 | 0 | 0 | 0 |
| repetidas | pt | 19/19 | 0 | 0 | 0 | 0 | 0 |
| repetidas | pt-BR | 4/4 | 0 | 0 | 0 | 0 | 0 |
| repetidas | en | 8/8 | 0 | 0 | 0 | 0 | 0 |
| repetidas | es | 6/6 | 0 | 0 | 0 | 0 | 0 |
| repetidas | fr | 7/7 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | pt | 560/560 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | pt-BR | 560/560 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | en | 560/560 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | es | 560/560 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | fr | 560/560 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | pt | 560/560 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | pt-BR | 560/560 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | en | 560/560 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | es | 560/560 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | fr | 560/560 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | pt | 558/560 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | pt-BR | 558/560 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | en | 560/560 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | es | 559/560 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | fr | 558/560 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | pt | 84/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | pt-BR | 87/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | en | 84/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | es | 73/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | fr | 82/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | pt | 84/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | pt-BR | 87/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | en | 83/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | es | 73/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | fr | 82/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | pt | 83/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | pt-BR | 87/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | en | 78/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | es | 74/160 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | fr | 82/160 | 0 | 0 | 0 | 0 | 0 |

**Tudo a zero.**
