# Voz essencial: registos perdidos e a mais

Gerado por `node tests/voz/correr.js --essencial --n 300 --pares-sementes 5150,8080 --relatorio /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/selado2.md --falhas-conj /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/fcs2.json` (300 frases por língua e nível). Os dois números têm de ser zero.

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
| pares-0 | pt | 279/280 | 0 | 0 | 0 | 0 | 1 |
| pares-0 | pt-BR | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | en | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | es | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | fr | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | pt | 278/280 | 0 | 0 | 0 | 0 | 2 |
| pares-1 | pt-BR | 279/280 | 0 | 0 | 0 | 0 | 1 |
| pares-1 | en | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | es | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | fr | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | pt | 278/280 | 0 | 0 | 0 | 0 | 1 |
| pares-2 | pt-BR | 278/280 | 0 | 0 | 0 | 0 | 1 |
| pares-2 | en | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | es | 278/280 | 1 | 0 | 0 | 1 | 0 |
| pares-2 | fr | 278/280 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | pt | 43/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | pt-BR | 45/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | en | 42/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | es | 38/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | fr | 41/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | pt | 43/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | pt-BR | 45/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | en | 41/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | es | 38/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | fr | 41/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | pt | 42/80 | 0 | 0 | 0 | 1 | 1 |
| ambiguas-2 | pt-BR | 46/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | en | 38/80 | 0 | 0 | 0 | 1 | 1 |
| ambiguas-2 | es | 39/80 | 0 | 0 | 0 | 1 | 1 |
| ambiguas-2 | fr | 41/80 | 0 | 0 | 0 | 1 | 1 |

**Por cumprir:**
- pares-0 pt: 279/280
- pares-1 pt: 0 perdidos, 0 a mais, 0 inventados, 0 trocados sem aviso, 2 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- pares-1 pt-BR: 0 perdidos, 0 a mais, 0 inventados, 0 trocados sem aviso, 1 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- pares-2 pt: 0 perdidos, 0 a mais, 0 inventados, 0 trocados sem aviso, 1 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- pares-2 pt-BR: 0 perdidos, 0 a mais, 0 inventados, 0 trocados sem aviso, 1 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- pares-2 es: 1 perdidos, 0 a mais, 0 inventados, 1 trocados sem aviso, 0 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- ambiguas-2 pt: 0 perdidos, 0 a mais, 0 inventados, 1 trocados sem aviso, 1 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- ambiguas-2 en: 0 perdidos, 0 a mais, 0 inventados, 1 trocados sem aviso, 1 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- ambiguas-2 es: 0 perdidos, 0 a mais, 0 inventados, 1 trocados sem aviso, 1 horas erradas sem aviso, 0 fora dos limites, 0 com erro
- ambiguas-2 fr: 0 perdidos, 0 a mais, 0 inventados, 1 trocados sem aviso, 1 horas erradas sem aviso, 0 fora dos limites, 0 com erro
