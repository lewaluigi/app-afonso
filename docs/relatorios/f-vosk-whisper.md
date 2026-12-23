Copiado do registo do trabalho «comparar» da execução 51306818111 (prep-105, 7c67942), 23/12/2026: https://github.com/lewaluigi/app-afonso/actions/runs/51306818111

# Vosk e Whisper a ouvir os mesmos sons, em português europeu

Comando: `node tests/voz/ouvidos-comparar.js --pasta ouvido --relatorio ouvido/comparar.md --json ouvido/linhas.json`

Voz sintética (Piper, pt_PT). O Vosk dá 5 hipóteses, como na app; o Whisper dá uma. Os números são comparados escritos da mesma forma.

## Todas as gravações

| Reconhecedor | Gravações | Palavras certas | Palavras erradas, a mais ou em falta | Palavras de registo ouvidas | Frases com tudo certo | Registos encontrados | A mais | Valores inventados | Horas erradas sem aviso |
|---|---|---|---|---|---|---|---|---|---|
| base | 1200 | 32,7% | 81,8% | 22,7% | 4,9% | 1012 de 1400 | 18 | 0 | 58 |
| small | 1200 | 45,6% | 65,8% | 34,2% | 10,4% | 1065 de 1400 | 29 | 1 | 80 |
| small-q5_1 | 1200 | 45,1% | 65,6% | 33,0% | 9,7% | 1043 de 1400 | 24 | 0 | 69 |
| vosk | 1200 | 30,8% | 71,1% | 24,0% | 12,6% | 825 de 1400 | 17 | 1 | 56 |
| texto exato (teto) | 1200 | 100,0% | 0,0% | 90,5% | 80,0% | 1380 de 1400 | 56 | 4 | 36 |

## As mesmas 400 gravações para todos

| Reconhecedor | Gravações | Palavras certas | Palavras erradas, a mais ou em falta | Palavras de registo ouvidas | Frases com tudo certo | Registos encontrados | A mais | Valores inventados | Horas erradas sem aviso |
|---|---|---|---|---|---|---|---|---|---|
| base | 400 | 31,9% | 81,4% | 23,4% | 5,8% | 342 de 428 | 4 | 0 | 21 |
| large-v3-turbo | 400 | 63,2% | 43,3% | 51,7% | 23,3% | 364 de 428 | 8 | 0 | 23 |
| small | 400 | 46,7% | 63,9% | 36,6% | 10,5% | 357 de 428 | 12 | 0 | 28 |
| small-q5_1 | 400 | 45,9% | 64,6% | 35,2% | 10,3% | 350 de 428 | 10 | 0 | 24 |
| vosk | 400 | 31,3% | 70,4% | 25,4% | 16,0% | 273 de 428 | 6 | 0 | 15 |
| texto exato (teto) | 400 | 100,0% | 0,0% | 92,0% | 77,0% | 420 de 428 | 16 | 0 | 20 |

### Ruído: choro, nas gravações comuns

| Reconhecedor | Gravações | Palavras certas | Palavras erradas, a mais ou em falta | Palavras de registo ouvidas | Frases com tudo certo | Registos encontrados | A mais | Valores inventados | Horas erradas sem aviso |
|---|---|---|---|---|---|---|---|---|---|
| base | 100 | 26,5% | 82,7% | 18,1% | 6,0% | 81 de 107 | 0 | 0 | 3 |
| large-v3-turbo | 100 | 60,4% | 45,5% | 50,6% | 21,0% | 88 de 107 | 4 | 0 | 4 |
| small | 100 | 45,5% | 63,2% | 36,5% | 13,0% | 89 de 107 | 2 | 0 | 6 |
| small-q5_1 | 100 | 44,3% | 64,4% | 34,8% | 15,0% | 89 de 107 | 2 | 0 | 7 |
| vosk | 100 | 19,3% | 81,1% | 14,9% | 14,0% | 54 de 107 | 2 | 0 | 5 |
| texto exato (teto) | 100 | 100,0% | 0,0% | 92,0% | 77,0% | 105 de 107 | 4 | 0 | 5 |

### Ruído: sem, nas gravações comuns

| Reconhecedor | Gravações | Palavras certas | Palavras erradas, a mais ou em falta | Palavras de registo ouvidas | Frases com tudo certo | Registos encontrados | A mais | Valores inventados | Horas erradas sem aviso |
|---|---|---|---|---|---|---|---|---|---|
| base | 100 | 39,6% | 69,8% | 31,3% | 7,0% | 91 de 107 | 2 | 0 | 8 |
| large-v3-turbo | 100 | 70,5% | 35,3% | 57,8% | 31,0% | 93 de 107 | 1 | 0 | 6 |
| small | 100 | 53,3% | 56,5% | 42,5% | 13,0% | 95 de 107 | 4 | 0 | 7 |
| small-q5_1 | 100 | 51,5% | 59,0% | 40,8% | 11,0% | 89 de 107 | 2 | 0 | 6 |
| vosk | 100 | 44,8% | 57,1% | 37,1% | 20,0% | 80 de 107 | 2 | 0 | 4 |
| texto exato (teto) | 100 | 100,0% | 0,0% | 92,0% | 77,0% | 105 de 107 | 4 | 0 | 5 |

### Ruído: rua, nas gravações comuns

| Reconhecedor | Gravações | Palavras certas | Palavras erradas, a mais ou em falta | Palavras de registo ouvidas | Frases com tudo certo | Registos encontrados | A mais | Valores inventados | Horas erradas sem aviso |
|---|---|---|---|---|---|---|---|---|---|
| base | 100 | 33,4% | 79,2% | 23,9% | 6,0% | 88 de 107 | 1 | 0 | 4 |
| large-v3-turbo | 100 | 61,1% | 45,9% | 48,6% | 20,0% | 90 de 107 | 0 | 0 | 7 |
| small | 100 | 45,5% | 63,1% | 35,9% | 7,0% | 93 de 107 | 3 | 0 | 9 |
| small-q5_1 | 100 | 46,4% | 63,9% | 35,3% | 9,0% | 91 de 107 | 3 | 0 | 7 |
| vosk | 100 | 35,2% | 66,0% | 27,6% | 17,0% | 76 de 107 | 2 | 0 | 1 |
| texto exato (teto) | 100 | 100,0% | 0,0% | 92,0% | 77,0% | 105 de 107 | 4 | 0 | 5 |

### Ruído: televisao, nas gravações comuns

| Reconhecedor | Gravações | Palavras certas | Palavras erradas, a mais ou em falta | Palavras de registo ouvidas | Frases com tudo certo | Registos encontrados | A mais | Valores inventados | Horas erradas sem aviso |
|---|---|---|---|---|---|---|---|---|---|
| base | 100 | 28,0% | 93,7% | 20,4% | 4,0% | 82 de 107 | 1 | 0 | 6 |
| large-v3-turbo | 100 | 60,8% | 46,4% | 50,0% | 21,0% | 93 de 107 | 3 | 0 | 6 |
| small | 100 | 42,4% | 73,0% | 31,3% | 9,0% | 80 de 107 | 3 | 0 | 6 |
| small-q5_1 | 100 | 41,5% | 71,0% | 29,9% | 6,0% | 81 de 107 | 3 | 0 | 4 |
| vosk | 100 | 25,8% | 77,4% | 21,8% | 13,0% | 63 de 107 | 0 | 0 | 5 |
| texto exato (teto) | 100 | 100,0% | 0,0% | 92,0% | 77,0% | 105 de 107 | 4 | 0 | 5 |

## Gravações em que ninguém fala

| Reconhecedor | Gravações | Deram algum texto | Deram um registo |
|---|---|---|---|
| base | 30 | 0 | 0 |
| large-v3-turbo | 30 | 30 | 0 |
| small | 30 | 2 | 0 |
| small-q5_1 | 30 | 0 | 0 |
| vosk | 30 | 0 | 0 |

## Tempo, memória e tamanho, na mesma máquina do GitHub

| Reconhecedor | Gravações | Som (s) | Tempo total (s) | Abrir o modelo (s) | Segundos por gravação | Memória (MB) | Modelo no disco (MB) |
|---|---|---|---|---|---|---|---|
| vosk | 40 | 142.6 | 62.1 | 0.46 | 1.54 | 265 | 53.6 |
| base | 40 | 142.6 | 71.6 | 0.11 | 1.79 | 284 | 148 |
| small | 40 | 142.6 | 218.2 | 0.28 | 5.45 | 751 | 487.6 |
| small-q5_1 | 40 | 142.6 | 289.8 | 0.13 | 7.24 | 468 | 190.1 |
| large-v3-turbo | 40 | 142.6 | 1154 | 0.84 | 28.83 | 1811 | 1624.6 |

Um servidor do GitHub não é um telemóvel: estes tempos servem para comparar os modelos entre si, não para prever o Pixel.

