# Voz essencial: registos perdidos e a mais

Gerado por `node tests/voz/correr.js --essencial --linguas pt --relatorio /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/ess6.md --falhas /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/ess6.json` (20000 frases por língua e nível). Os dois números têm de ser zero.

| Língua | Ruído | Frases | Perdidos | A mais | Inventados | Hora errada | Horas a amarelo |
|---|---|---|---|---|---|---|---|
| pt | nenhum | 20000 | 0 | 0 | 0 | 0 | 14,8% |
| pt | leve | 20000 | 0 | 0 | 1 | 3 | 14,5% |
| pt | forte | 20000 | 0 | 0 | 1 | 30 | 14,8% |

| Conjunto | Língua | Certas | Perdidos | A mais | Inventados | Trocados sem aviso | Hora errada sem aviso |
|---|---|---|---|---|---|---|---|
| regressao | pt | 47/47 | 0 | 0 | 0 | 0 | 0 |
| guiao | pt | 34/34 | 0 | 0 | 0 | 0 | 0 |
| repetidas | pt | 19/19 | 0 | 0 | 0 | 0 | 0 |
| reais | pt | 24/24 | 0 | 0 | 0 | 0 | 0 |
| pares-0 | pt | 280/280 | 0 | 0 | 0 | 0 | 0 |
| pares-1 | pt | 279/280 | 0 | 0 | 0 | 0 | 0 |
| pares-2 | pt | 277/280 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-0 | pt | 44/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-1 | pt | 44/80 | 0 | 0 | 0 | 0 | 0 |
| ambiguas-2 | pt | 44/80 | 0 | 0 | 0 | 0 | 1 |

**Por cumprir:**
- ambiguas-2 pt: 0 perdidos, 0 a mais, 0 inventados, 0 trocados sem aviso, 1 horas erradas sem aviso, 0 fora dos limites, 0 com erro
