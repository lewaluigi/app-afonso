# Voz essencial: registos perdidos e a mais

Gerado por `node tests/voz/correr.js --essencial --n 300 --relatorio /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/mut4.md` (300 frases por língua e nível). Os dois números têm de ser zero.

| Língua | Ruído | Frases | Perdidos | A mais | Inventados | Hora errada | Horas a amarelo |
|---|---|---|---|---|---|---|---|
| pt | nenhum | 300 | 0 | 0 | 0 | 0 | 13,6% |
| pt | leve | 300 | 0 | 0 | 0 | 0 | 13,3% |
| pt | forte | 300 | 0 | 0 | 0 | 0 | 13,6% |
| pt-BR | nenhum | 300 | 0 | 0 | 0 | 0 | 13,7% |
| pt-BR | leve | 300 | 0 | 0 | 0 | 0 | 12,6% |
| pt-BR | forte | 300 | 0 | 0 | 0 | 0 | 12,6% |
| en | nenhum | 300 | 0 | 0 | 0 | 0 | 9,6% |
| en | leve | 300 | 0 | 0 | 0 | 0 | 9,6% |
| en | forte | 300 | 0 | 0 | 0 | 0 | 10,2% |
| es | nenhum | 300 | 0 | 0 | 0 | 0 | 15,4% |
| es | leve | 300 | 0 | 0 | 0 | 0 | 14,9% |
| es | forte | 300 | 0 | 0 | 0 | 0 | 14,9% |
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
| pares-0 | pt | 127/140 | 8 | 2 | 0 | 11 | 0 |
| pares-0 | pt-BR | 128/140 | 4 | 3 | 0 | 9 | 0 |
| pares-0 | en | 140/140 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | es | 133/140 | 5 | 0 | 0 | 7 | 0 |
| pares-0 | fr | 134/140 | 3 | 2 | 0 | 4 | 0 |
| pares-1 | pt | 127/140 | 8 | 2 | 0 | 11 | 0 |
| pares-1 | pt-BR | 128/140 | 4 | 3 | 0 | 9 | 0 |
| pares-1 | en | 140/140 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | es | 132/140 | 5 | 0 | 0 | 7 | 0 |
| pares-1 | fr | 134/140 | 3 | 2 | 0 | 4 | 0 |
| pares-2 | pt | 126/140 | 8 | 2 | 0 | 11 | 0 |
| pares-2 | pt-BR | 127/140 | 4 | 3 | 0 | 9 | 0 |
| pares-2 | en | 140/140 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | es | 132/140 | 5 | 0 | 0 | 7 | 0 |
| pares-2 | fr | 134/140 | 3 | 2 | 0 | 4 | 0 |

**Por cumprir:**
- pares-0 pt: 127/140
- pares-0 pt-BR: 128/140
- pares-0 es: 133/140
- pares-0 fr: 134/140
- pares-1 pt: 8 perdidos, 2 a mais, 0 inventados, 11 trocados sem aviso, 0 horas erradas sem aviso
- pares-1 pt-BR: 4 perdidos, 3 a mais, 0 inventados, 9 trocados sem aviso, 0 horas erradas sem aviso
- pares-1 es: 5 perdidos, 0 a mais, 0 inventados, 7 trocados sem aviso, 0 horas erradas sem aviso
- pares-1 fr: 3 perdidos, 2 a mais, 0 inventados, 4 trocados sem aviso, 0 horas erradas sem aviso
- pares-2 pt: 8 perdidos, 2 a mais, 0 inventados, 11 trocados sem aviso, 0 horas erradas sem aviso
- pares-2 pt-BR: 4 perdidos, 3 a mais, 0 inventados, 9 trocados sem aviso, 0 horas erradas sem aviso
- pares-2 es: 5 perdidos, 0 a mais, 0 inventados, 7 trocados sem aviso, 0 horas erradas sem aviso
- pares-2 fr: 3 perdidos, 2 a mais, 0 inventados, 4 trocados sem aviso, 0 horas erradas sem aviso
