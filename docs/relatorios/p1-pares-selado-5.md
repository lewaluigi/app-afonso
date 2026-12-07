# Voz essencial: registos perdidos e a mais

Gerado por `node tests/voz/correr.js --essencial --n 300 --pares-sementes 65537,1009 --relatorio /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/selado5.md --falhas-conj /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/fcs5.json` (300 frases por língua e nível). Os dois números têm de ser zero.

| Língua | Ruído | Frases | Perdidos | A mais | Inventados | Hora errada | Horas a amarelo |
|---|---|---|---|---|---|---|---|
| pt | nenhum | 300 | 0 | 0 | 0 | 0 | 18,6% |
| pt | leve | 300 | 0 | 0 | 0 | 0 | 18,3% |
| pt | forte | 300 | 0 | 0 | 0 | 0 | 18,6% |
| pt-BR | nenhum | 300 | 0 | 0 | 0 | 0 | 19,6% |
| pt-BR | leve | 300 | 0 | 0 | 0 | 0 | 18,7% |
| pt-BR | forte | 300 | 0 | 0 | 0 | 0 | 18,9% |
| en | nenhum | 300 | 0 | 0 | 0 | 0 | 16,4% |
| en | leve | 300 | 0 | 0 | 0 | 0 | 16,4% |
| en | forte | 300 | 0 | 0 | 0 | 0 | 16,9% |
| es | nenhum | 300 | 0 | 0 | 0 | 0 | 21,8% |
| es | leve | 300 | 0 | 0 | 0 | 0 | 21,1% |
| es | forte | 300 | 0 | 0 | 0 | 0 | 21,2% |
| fr | nenhum | 300 | 0 | 0 | 0 | 0 | 21,5% |
| fr | leve | 300 | 0 | 0 | 0 | 0 | 20,7% |
| fr | forte | 300 | 0 | 0 | 0 | 0 | 21,1% |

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
| pares-1 | pt | 279/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | pt-BR | 278/280 | 1 | 0 | 0 | 1 | 0 |
| pares-1 | en | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | es | 277/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | fr | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | pt | 277/280 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | pt-BR | 276/280 | 0 | 0 | 0 | 0 | 1 |
| pares-2 | en | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | es | 278/280 | 1 | 0 | 0 | 1 | 0 |
| pares-2 | fr | 278/280 | 1 | 0 | 0 | 0 | 0 |
| ambiguas-0 | pt | 44/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | pt-BR | 36/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | en | 32/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | es | 48/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | fr | 43/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | pt | 44/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | pt-BR | 36/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | en | 32/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | es | 48/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | fr | 43/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | pt | 44/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | pt-BR | 34/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | en | 32/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | es | 47/80 | 0 | 0 | 0 | 2 | 2 |
| ambiguas-2 | fr | 43/80 | 0 | 0 | 0 | 0 | 1 |

**Por cumprir:**
- pares-1 pt-BR: 1 perdidos, 0 a mais, 0 inventados, 1 trocados sem aviso, 0 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- pares-2 pt-BR: 0 perdidos, 0 a mais, 0 inventados, 0 trocados sem aviso, 1 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- pares-2 es: 1 perdidos, 0 a mais, 0 inventados, 1 trocados sem aviso, 0 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- pares-2 fr: 1 perdidos, 0 a mais, 0 inventados, 0 trocados sem aviso, 0 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- ambiguas-2 es: 0 perdidos, 0 a mais, 0 inventados, 2 trocados sem aviso, 2 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- ambiguas-2 fr: 0 perdidos, 0 a mais, 0 inventados, 0 trocados sem aviso, 1 horas erradas sem aviso, 0 fora dos limites, 0 com erro
