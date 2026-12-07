# Voz essencial: registos perdidos e a mais

Gerado por `node tests/voz/correr.js --essencial --n 300 --pares-sementes 2147483647,999983 --relatorio /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/selado8.md --falhas-conj /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/fcs8.json` (300 frases por língua e nível). Os dois números têm de ser zero.

| Língua | Ruído | Frases | Perdidos | A mais | Inventados | Hora errada | Horas a amarelo |
|---|---|---|---|---|---|---|---|
| pt | nenhum | 300 | 0 | 0 | 0 | 0 | 13,8% |
| pt | leve | 300 | 0 | 0 | 0 | 0 | 13,4% |
| pt | forte | 300 | 0 | 0 | 0 | 0 | 13,8% |
| pt-BR | nenhum | 300 | 0 | 0 | 0 | 0 | 14,5% |
| pt-BR | leve | 300 | 0 | 0 | 0 | 0 | 13,5% |
| pt-BR | forte | 300 | 0 | 0 | 0 | 0 | 13,7% |
| en | nenhum | 300 | 0 | 0 | 0 | 0 | 11,2% |
| en | leve | 300 | 0 | 0 | 0 | 0 | 11,2% |
| en | forte | 300 | 0 | 0 | 0 | 0 | 11,8% |
| es | nenhum | 300 | 0 | 0 | 0 | 0 | 17,2% |
| es | leve | 300 | 0 | 0 | 0 | 0 | 16,5% |
| es | forte | 300 | 0 | 0 | 0 | 0 | 16,5% |
| fr | nenhum | 300 | 0 | 0 | 0 | 0 | 16,8% |
| fr | leve | 300 | 0 | 0 | 0 | 0 | 16,1% |
| fr | forte | 300 | 0 | 0 | 0 | 0 | 16,5% |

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
| pares-0 | pt | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | pt-BR | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | en | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | es | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | fr | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | pt | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | pt-BR | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | en | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | es | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | fr | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | pt | 279/280 | 1 | 0 | 0 | 2 | 0 |
| pares-2 | pt-BR | 275/280 | 0 | 0 | 0 | 1 | 0 |
| pares-2 | en | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | es | 279/280 | 1 | 0 | 0 | 2 | 0 |
| pares-2 | fr | 280/280 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | pt | 36/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | pt-BR | 24/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | en | 43/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | es | 41/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | fr | 36/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | pt | 36/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | pt-BR | 24/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | en | 43/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | es | 41/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | fr | 36/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | pt | 37/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | pt-BR | 23/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | en | 42/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | es | 41/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | fr | 36/80 | 0 | 0 | 0 | 1 | 1 |

**Por cumprir:**
- pares-2 pt: 1 perdidos, 0 a mais, 0 inventados, 2 trocados sem aviso, 0 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- pares-2 pt-BR: 0 perdidos, 0 a mais, 0 inventados, 1 trocados sem aviso, 0 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- pares-2 es: 1 perdidos, 0 a mais, 0 inventados, 2 trocados sem aviso, 0 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- ambiguas-2 fr: 0 perdidos, 0 a mais, 0 inventados, 1 trocados sem aviso, 1 horas erradas sem aviso, 0 fora dos limites, 0 com erro
