# Parte B: antes e depois, sem Nano e com Nano

"Antes" é a versão de testes anterior à Parte B (commit 195f201, igual ao live 86). "Depois" é a versão de testes 92. Os conjuntos e o gerador são os mesmos nas duas medições.

## Sem Gemini Nano (a maioria dos telemóveis)

Aqui está o ganho da Parte B, porque é só para quem não tem Nano.

### Várias hipóteses do reconhecimento (`tests/voz/hipoteses.js`, 150 frases por língua com 5 hipóteses com erros)

| Língua | Registos certos só com a 1.ª hipótese (antes) | Com a escolha e o modelo de frases (depois) |
|---|---|---|
| pt | 63,0% | 69,0% |
| pt-BR | 66,0% | 74,3% |
| en | 63,7% | 72,7% |
| es | 58,3% | 70,0% |
| fr | 64,7% | 73,3% |
| total | 63,1% | 71,9% |

### Vosk sem internet, com voz sintética (`tests/voz/vosk-audio.js`, 10 frases por língua, sem e com ruído)

O espeak-ng é uma voz muito mais difícil de perceber do que uma pessoa, por isso os números absolutos são baixos. O que conta é a diferença.

| | Antes (o texto do Vosk tal como vem) | Depois (5 alternativas e o modelo de frases) |
|---|---|---|
| Frases com todos os registos certos | 15,0% | 20,0% |
| Registos certos, campo a campo | 35,6% | 42,8% |
| Registos perdidos | 30 | 30 |
| Registos a mais | 0 | 0 |

### Conversas longas (`tests/voz/conversas.js --n 2000`, 67 529 ações)

| | Antes | Depois |
|---|---|---|
| Registos perdidos | 221 | 139 |
| A mais sem destaque | 58 | 60 |
| Valores inventados | 416 | 367 |
| Valores trocados sem destaque | 293 | 300 |
| Hora errada sem amarelo | 640 | 654 |
| Horas a amarelo | 28,6% | 25,7% |

### Conjunto selado 8 (100 frases escritas às cegas por outro agente, corrido uma vez, sem afinar)

Frases tal como o reconhecimento as devolve: palavras coladas ou partidas, acentos em falta, correções a meio ("120 não 150 ml").

| Língua | Frases certas (antes = depois) | Campo a campo | Errado com confiança |
|---|---|---|---|
| pt | 70% | 73,1% | 30% |
| pt-BR | 60% | 80,6% | 25% |
| en | 70% | 73,9% | 20% |
| es | 65% | 70,7% | 20% |
| fr | 75% | 76,1% | 20% |

Iguais antes e depois: o modelo de frases não mexe nestas frases. Os erros estão em perceber a frase (a correção a meio, a hora de que ação), não no reconhecimento. Ficam como o melhor sinal do que ainda falta.

### Testes que bloqueiam (continuam todos verdes)

- Bateria essencial: tudo a zero (nenhum perdido, a mais ou inventado).
- Ponta a ponta: 650/650.
- Aprender com a família: 20 correções simuladas, certas à 3.ª vez (112/112).
- Correção por voz: 30 por língua (138/138).

## Com Gemini Nano (Pixel e telemóveis com o modelo)

Com Nano, a Parte B corre antes: o texto que vai para o Nano já vem com a melhor hipótese e as reparações aprendidas.

- `tests/assistente/nano-frases.test.js` (100 frases difíceis, Nano simulado que falha de propósito 1 em cada 5): 72/100 só com as regras, 77/100 com o Nano, igual antes e depois. Nada piorou e nenhuma resposta errada do Nano passou.
- O Nano simulado responde sempre o esperado, venha o texto como vier. Por isso não consegue medir o ganho da Parte B com Nano. Isso só se mede no Pixel, com o modelo verdadeiro.
