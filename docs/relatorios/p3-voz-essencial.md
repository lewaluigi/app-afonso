# Voz essencial: registos perdidos e a mais

Gerado por `node tests/voz/correr.js --essencial --falhas /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/v99ess-falhas.json --falhas-conj /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/v99ess-conj.json --relatorio /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/v99ess.md` (20000 frases por língua e nível). Os dois números têm de ser zero.

| Língua | Ruído | Frases | Perdidos | A mais | Inventados | Hora errada | Horas a amarelo |
|---|---|---|---|---|---|---|---|
| pt | nenhum | 20000 | 0 | 0 | 0 | 0 | 14,8% |
| pt | leve | 20000 | 0 | 0 | 0 | 3 | 14,5% |
| pt | forte | 20000 | 0 | 0 | 1 | 25 | 14,7% |
| pt-BR | nenhum | 20000 | 0 | 0 | 0 | 0 | 14,6% |
| pt-BR | leve | 20000 | 0 | 0 | 1 | 9 | 14,3% |
| pt-BR | forte | 20000 | 0 | 0 | 2 | 22 | 14,5% |
| en | nenhum | 20000 | 0 | 0 | 0 | 0 | 12,8% |
| en | leve | 20000 | 0 | 0 | 0 | 4 | 12,7% |
| en | forte | 20000 | 0 | 0 | 0 | 19 | 12,9% |
| es | nenhum | 20000 | 0 | 0 | 0 | 0 | 14,7% |
| es | leve | 20000 | 0 | 0 | 0 | 5 | 14,3% |
| es | forte | 20000 | 0 | 0 | 0 | 22 | 14,5% |
| fr | nenhum | 20000 | 0 | 0 | 0 | 0 | 14,9% |
| fr | leve | 20000 | 0 | 0 | 0 | 3 | 14,6% |
| fr | forte | 20000 | 0 | 0 | 0 | 24 | 14,7% |

| Conjunto | Língua | Certas | Perdidos | A mais | Inventados | Trocados sem aviso | Hora errada sem aviso |
|---|---|---|---|---|---|---|---|
| regressao | pt | 32/32 | 0 | 0 | 0 | 0 | 0 |
| regressao | pt-BR | 4/4 | 0 | 0 | 0 | 0 | 0 |
| regressao | en | 8/8 | 0 | 0 | 0 | 0 | 0 |
| regressao | es | 6/6 | 0 | 0 | 0 | 0 | 0 |
| regressao | fr | 5/5 | 0 | 0 | 0 | 0 | 0 |
| guiao | pt | 34/34 | 0 | 0 | 0 | 0 | 0 |
| repetidas | pt | 19/19 | 0 | 0 | 0 | 0 | 0 |
| repetidas | pt-BR | 4/4 | 0 | 0 | 0 | 0 | 0 |
| repetidas | en | 8/8 | 0 | 0 | 0 | 0 | 0 |
| repetidas | es | 6/6 | 0 | 0 | 0 | 0 | 0 |
| repetidas | fr | 7/7 | 0 | 0 | 0 | 0 | 0 |
| reais | pt | 24/24 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | pt | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | pt-BR | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | en | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | es | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | fr | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | pt | 279/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | pt-BR | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | en | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | es | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | fr | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | pt | 277/280 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | pt-BR | 277/280 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | en | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | es | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | fr | 280/280 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | pt | 44/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | pt-BR | 41/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | en | 42/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | es | 45/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | fr | 40/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | pt | 44/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | pt-BR | 41/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | en | 42/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | es | 45/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | fr | 40/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | pt | 44/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | pt-BR | 38/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | en | 39/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | es | 45/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | fr | 40/80 | 0 | 0 | 0 | 0 | 0 |

**Tudo a zero.**
