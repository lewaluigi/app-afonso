APROVADA, commit 0b2da80 (correções em 45ae8d4)

# 106: segunda e última verificação independente

Só dados inventados. Não se mudou nada na app nem nos ensaios. Nenhuma falha bloqueia. Ficam 4 pontos para a lista.

## As minhas falhas 1 a 10

| N.º | Falha | Agora |
|---|---|---|
| 1 | Assistente em onças com mililitros nas barras. Bloqueava | corrigida: valor em onças por cima de cada barra, com «oz» no desenho e no leitor de ecrã |
| 2 | 0,1 oz de diferença entre gráfico e resumo | corrigida: 0 de 60 semanas diferentes (eram 15) |
| 3 | «Consulta» sem consulta com data | corrigida: recua, avança e não salta sozinha |
| 4 | `periodos.js` antigo | corrigida: os quatro ecrãs abrem |
| 4 | `app.js` antigo com `extras.js` novo | continua (`repAt is not defined`), já assumida na lista |
| 5 | Palavras partidas no Resumo a 200% | corrigida (pt e fr a 320 px, pt-BR a 390 px) |
| 6 | Erro tapado pela barra de Guardar | corrigida (pt e fr a 320 px) |
| 7 | «Só ver»: botões das curvas levavam a Hoje | corrigida: não aparecem; quem edita continua a chegar às curvas |
| 8 | Leitor de ecrã, foco e fraldas por hora | corrigida |
| 9 | Dia da mudança da hora | corrigida: 06:00 por baixo de «06h» |
| 10 | «266.1 ml» com ponto e «caca»/«selles» | corrigidas; ver o ponto 2 da lista |
| 10 | 375 °C vindos de um ficheiro | continua, já assumida na lista |

## Regressões no código mudado

Não encontrei nenhuma que bloqueie.

- **Quantidades** (`ronda2.js`): 5 línguas, onças e ml, 120 semanas. O valor é o mesmo em Gráficos (média, legenda, barras, tabela, um dia, cada biberão), assistente, resumo, texto e PDF. As únicas diferenças reais são as do ponto 2 da lista. O guião dá também 20 avisos sobre o «ml»/«oz» do desenho do assistente: a caixa da letra passa da margem, mas nas capturas a palavra vê-se inteira. É falso alarme.
- **Números** (`numeros-oz.js`, o meu guião com a regra da meia onça que a app usa): 28 115 de 28 115 iguais, em 21 conjuntos.
- **Passagem de 101 a 105 para a 106 e volta:** 628 registos, iguais nas cinco versões.
- **Atualização a meio:** 50 misturas, nenhuma perde registos. Falham 4 (eram 6), todas com o `repAt` da falha 4.
- **Fraldas, foco e contraste:** ordem por hora e ponto certo em cada toque; o foco mantém-se; nenhum texto medido abaixo de 4,5.

## Erros de propósito

Num clone com histórico, sem erro nenhum: `desenho oncas,verificador,meia` 56 de 56 e `horas-duvidosas` 277 de 277. Com cada erro:

| Erro | Apanhado por |
|---|---|
| 1 | `verificador` |
| 2 | `verificador` |
| 5 | `horas-duvidosas` |
| 6 | `horas-duvidosas` |
| 10 | `meia` |
| 14 | `oncas` |

Os 6 são apanhados, cada um por um ensaio que falha pela razão certa. Não repeti os erros 15 a 18.

## Para a lista

1. **Média, já conhecida:** `app.js` antigo com `extras.js` novo: PDF e resumo só funcionam na abertura seguinte.
2. **Baixa, anterior à correção:** o Dia, em ml, pode mostrar «916,8000000000001 ml» quando há biberões com casas decimais (por exemplo, escritos em onças noutro telemóvel). Aconteceu em 15 de 60 semanas inventadas. O valor está certo, mas lê-se mal. A correção só trocou o ponto pela vírgula. O mesmo total sem arredondar existe em `assist.js`, linha 163 (visto só no código).
3. **Baixa, já conhecida:** 375 °C aceites de um ficheiro.
4. **Baixa, nova:** na hora repetida de outubro, um sono das 01:30 às 01:15 seguintes (45 min) fica com uma barra quase invisível. A duração escrita está certa.
