# Voz essencial: registos perdidos e a mais

Gerado por `node tests/voz/correr.js --essencial --falhas /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/ess-f.json` (20000 frases por língua e nível). Os dois números têm de ser zero.

| Língua | Ruído | Frases | Perdidos | A mais | Inventados | Hora errada | Horas a amarelo |
|---|---|---|---|---|---|---|---|
| pt | nenhum | 20000 | 0 | 0 | 0 | 0 | 14,5% |
| pt | leve | 20000 | 0 | 0 | 0 | 1 | 14,6% |
| pt | forte | 20000 | 0 | 0 | 0 | 22 | 14,9% |
| pt-BR | nenhum | 20000 | 0 | 0 | 0 | 0 | 14,3% |
| pt-BR | leve | 20000 | 0 | 0 | 1 | 8 | 14,4% |
| pt-BR | forte | 20000 | 0 | 0 | 2 | 21 | 14,6% |
| en | nenhum | 20000 | 0 | 0 | 0 | 0 | 10,6% |
| en | leve | 20000 | 0 | 0 | 0 | 2 | 10,9% |
| en | forte | 20000 | 0 | 0 | 0 | 17 | 11,3% |
| es | nenhum | 20000 | 0 | 0 | 0 | 0 | 13,6% |
| es | leve | 20000 | 0 | 0 | 0 | 1 | 13,6% |
| es | forte | 20000 | 0 | 0 | 0 | 11 | 13,8% |
| fr | nenhum | 20000 | 0 | 0 | 0 | 0 | 15,1% |
| fr | leve | 20000 | 0 | 0 | 0 | 3 | 15,3% |
| fr | forte | 20000 | 0 | 0 | 0 | 24 | 15,5% |

| Conjunto | Língua | Certas |
|---|---|---|
| regressao | pt | 27/27 |
| regressao | pt-BR | 3/3 |
| regressao | en | 4/4 |
| regressao | es | 4/4 |
| regressao | fr | 3/3 |
| guiao | pt | 34/34 |

**Tudo a zero.**
