# Voz em português: quinto tester, às cegas

O tester escreveu as frases antes de correr a app e sem ver o código nem os meus conjuntos. SHA-1 das 200 frases, guardado antes da primeira execução: `5fad316bcfc96711f014fbe270e2a070c4063f83`. As tabelas são as que a ferramenta lhe deu, sem edições minhas. A «101» é a voz que está hoje no live.

## 200 frases, versão 105, primeira vez

Comando: `node tests/voz/falado.js --conjunto /home/testes/f5-voz-aux/f5-200.txt --relatorio /home/testes/f5-voz-aux/r200-105.md --json /home/testes/f5-voz-aux/r200-105.json` · 2026-12-22 08:29 UTC · versão 105 · conjunto f5-200.txt

| Medida | Valor |
|---|---|
| Frases | 200 |
| Registos esperados | 187 |
| Palavras de registo (p) | 642 |
| Palavras de registo por usar | 31 (4,8%) |
| Frases em que tudo saiu certo | 146 (73,0%) |
| Registos perdidos | 6 |
| Registos a mais | 17 |
| Valores inventados | 1 |
| Horas erradas sem aviso | 5 |
| Partes «Não percebi» | 18 |
| Conversa sem registo que deu um registo | 6 de 50 |

## As mesmas 200 frases, voz da 101

Comando: `node tests/voz/falado.js --conjunto /home/testes/f5-voz-aux/f5-200.txt --relatorio /home/testes/f5-voz-aux/r200-101.md --json /home/testes/f5-voz-aux/r200-101.json --raiz /home/testes/live/v101/web` · 2026-12-22 08:30 UTC · versão 101 · conjunto f5-200.txt

| Medida | Valor |
|---|---|
| Frases | 200 |
| Registos esperados | 187 |
| Palavras de registo (p) | 642 |
| Palavras de registo por usar | 72 (11,2%) |
| Frases em que tudo saiu certo | 93 (46,5%) |
| Registos perdidos | 11 |
| Registos a mais | 42 |
| Valores inventados | 2 |
| Horas erradas sem aviso | 7 |
| Partes «Não percebi» | 39 |
| Conversa sem registo que deu um registo | 27 de 50 |

## As 200 com as respostas esperadas corrigidas pelo tester, versão 105

Comando: `node tests/voz/falado.js --conjunto /home/testes/f5-voz-aux/f5-200-corrigido.txt --relatorio /home/testes/f5-voz-aux/r200c-105.md --json /home/testes/f5-voz-aux/r200c-105.json` · 2026-12-22 08:35 UTC · versão 105 · conjunto f5-200-corrigido.txt

| Medida | Valor |
|---|---|
| Frases | 200 |
| Registos esperados | 190 |
| Palavras de registo (p) | 642 |
| Palavras de registo por usar | 31 (4,8%) |
| Frases em que tudo saiu certo | 153 (76,5%) |
| Registos perdidos | 5 |
| Registos a mais | 13 |
| Valores inventados | 1 |
| Horas erradas sem aviso | 5 |
| Partes «Não percebi» | 18 |
| Conversa sem registo que deu um registo | 6 de 50 |

## As 200 corrigidas, voz da 101

Comando: `node tests/voz/falado.js --conjunto /home/testes/f5-voz-aux/f5-200-corrigido.txt --relatorio /home/testes/f5-voz-aux/r200c-101.md --json /home/testes/f5-voz-aux/r200c-101.json --raiz /home/testes/live/v101/web` · 2026-12-22 08:35 UTC · versão 101 · conjunto f5-200-corrigido.txt

| Medida | Valor |
|---|---|
| Frases | 200 |
| Registos esperados | 190 |
| Palavras de registo (p) | 642 |
| Palavras de registo por usar | 72 (11,2%) |
| Frases em que tudo saiu certo | 96 (48,0%) |
| Registos perdidos | 11 |
| Registos a mais | 39 |
| Valores inventados | 2 |
| Horas erradas sem aviso | 8 |
| Partes «Não percebi» | 39 |
| Conversa sem registo que deu um registo | 27 de 50 |

## 150 frases simples, versão 105

Comando: `node tests/voz/falado.js --conjunto /home/testes/f5-voz-aux/s150.txt --relatorio /home/testes/f5-voz-aux/r150-105.md --json /home/testes/f5-voz-aux/r150-105.json` · 2026-12-22 08:30 UTC · versão 105 · conjunto s150.txt

| Medida | Valor |
|---|---|
| Frases | 150 |
| Registos esperados | 150 |
| Palavras de registo (p) | 0 |
| Palavras de registo por usar | 0 (—) |
| Frases em que tudo saiu certo | 143 (95,3%) |
| Registos perdidos | 4 |
| Registos a mais | 3 |
| Valores inventados | 0 |
| Horas erradas sem aviso | 1 |
| Partes «Não percebi» | 3 |
| Conversa sem registo que deu um registo | 0 de 0 |

## 150 frases simples, voz da 101

Comando: `node tests/voz/falado.js --conjunto /home/testes/f5-voz-aux/s150.txt --relatorio /home/testes/f5-voz-aux/r150-101.md --json /home/testes/f5-voz-aux/r150-101.json --raiz /home/testes/live/v101/web` · 2026-12-22 08:30 UTC · versão 101 · conjunto s150.txt

| Medida | Valor |
|---|---|
| Frases | 150 |
| Registos esperados | 150 |
| Palavras de registo (p) | 0 |
| Palavras de registo por usar | 0 (—) |
| Frases em que tudo saiu certo | 128 (85,3%) |
| Registos perdidos | 3 |
| Registos a mais | 3 |
| Valores inventados | 0 |
| Horas erradas sem aviso | 2 |
| Partes «Não percebi» | 8 |
| Conversa sem registo que deu um registo | 0 de 0 |

## 2100 frases montadas por tabela, versão 105

Comando: `node tests/voz/falado.js --conjunto /home/testes/f5-voz-aux/s2100.txt --relatorio /home/testes/f5-voz-aux/r2100-105.md --json /home/testes/f5-voz-aux/r2100-105.json` · 2026-12-22 08:31 UTC · versão 105 · conjunto s2100.txt

| Medida | Valor |
|---|---|
| Frases | 2100 |
| Registos esperados | 2100 |
| Palavras de registo (p) | 0 |
| Palavras de registo por usar | 0 (—) |
| Frases em que tudo saiu certo | 1881 (89,6%) |
| Registos perdidos | 53 |
| Registos a mais | 35 |
| Valores inventados | 6 |
| Horas erradas sem aviso | 125 |
| Partes «Não percebi» | 52 |
| Conversa sem registo que deu um registo | 0 de 0 |

## 2100 frases montadas por tabela, voz da 101

Comando: `node tests/voz/falado.js --conjunto /home/testes/f5-voz-aux/s2100.txt --relatorio /home/testes/f5-voz-aux/r2100-101.md --json /home/testes/f5-voz-aux/r2100-101.json --raiz /home/testes/live/v101/web` · 2026-12-22 08:31 UTC · versão 101 · conjunto s2100.txt

| Medida | Valor |
|---|---|
| Frases | 2100 |
| Registos esperados | 2100 |
| Palavras de registo (p) | 0 |
| Palavras de registo por usar | 0 (—) |
| Frases em que tudo saiu certo | 1643 (78,2%) |
| Registos perdidos | 38 |
| Registos a mais | 35 |
| Valores inventados | 6 |
| Horas erradas sem aviso | 119 |
| Partes «Não percebi» | 137 |
| Conversa sem registo que deu um registo | 0 de 0 |
