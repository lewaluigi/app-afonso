# Tarefa F: voz em português europeu

Versão 105 · dezembro de 2026

## O que piorou (primeiro)

1. **Som sintético com ruído:** as horas erradas sem aviso subiram de 56 para 77, e os registos a mais de 14 para 26, em 1200 gravações. A app aproveita mais palavras de um texto que já vem errado do motor. Os registos perdidos desceram pouco (527 para 517).
2. A resposta aparece um pouco mais tarde numa frase com várias hipóteses, porque a app compara todas. TEMPO_NBEST
3. A lista «Palavras não percebidas» guarda no telemóvel as palavras que a app não usou, com a frase sem nomes nem números. É uma informação nova guardada, dita na página de privacidade.

## Resultado, em português europeu

Conjunto de 300 frases faladas (`tests/voz/conjuntos/falado-pt.txt`), escritas por um agente que não viu a app: pais e avós, Norte e Sul, diminutivos, hesitações e frases incompletas.

| Medida | Antes (voz da 101) | Depois (105) |
|---|---|---|
| Frases com tudo certo | 115 de 300 (38,3%) | 234 de 300 (78,0%) |
| Palavras de registo por usar | 217 de 1104 (19,7%) | 37 de 1104 (3,4%) |
| Registos perdidos, de 350 | 31 | 5 |
| Registos a mais | 28 | 17 |
| Valores inventados | 1 | 1 |
| Horas erradas sem aviso | 15 | 9 |
| Partes «Não percebi» | 89 | 37 |
| Conversas que deram um registo | 5 de 30 | 0 de 30 |

**Este «depois» é otimista:** as regras foram afinadas a olhar para estas frases. O número honesto é o do segundo conjunto, escrito por outro agente e aberto uma única vez, no fim:

| Medida | Antes | Depois |
|---|---|---|
| Frases com tudo certo | 165 de 300 (55,0%) | SELADO_CERTAS |
| Palavras de registo por usar | 143 de 1089 (13,1%) | SELADO_USAR |
| Registos perdidos | 12 | SELADO_PERD |
| Registos a mais | 29 | SELADO_MAIS |
| Valores inventados | 1 | SELADO_INV |
| Horas erradas sem aviso | 6 | SELADO_HORAS |
| Conversas que deram um registo | 19 de 32 | SELADO_CONV |

### Do som ao registo

Voz sintética (Piper, pt_PT), com choro, televisão e rua, ouvida pelo Vosk português. 1200 gravações. O modelo do Vosk é brasileiro e pequeno: ouve certas 32,6% das palavras (45,7% sem ruído). É isto que limita o resultado, não as regras da app.

| Medida | Antes | Depois |
|---|---|---|
| Frases com tudo certo | 11,0% | 11,7% |
| Registos perdidos, de 1400 | 527 | 517 |
| Registos a mais | 14 | 26 |
| Valores inventados | 0 | 0 |
| Horas erradas sem aviso | 56 | 77 |

**Isto não diz como corre no Pixel**, que usa outro motor (o do Android), bem melhor em português europeu.

### Várias hipóteses do motor

Bateria sintética, em português. Os erros de cada hipótese são independentes; num motor real aparecem juntos, por isso o ganho real é menor.

| Caso | Só a primeira | Antes | Depois |
|---|---|---|---|
| A hipótese certa está na lista | 62,5% | 69,9% | 89,2% |
| Nenhuma está toda certa | 44,6% | 37,8% | 76,7% |

### Conversas longas

CONVERSAS

### As outras línguas

OUTRAS

## O que mudou

- **Fala de casa** (`web-beta/falado.js`): contrações («tá», «prá»), diminutivos, termómetro lido em voz alta, «três menos dez», a mesma ação a várias horas, o que ficou no biberão, e o que é só mencionado («vomitou o biberão», «ainda não mamou») deixa de dar um registo.
- **Vocabulário** de pt-PT mais completo, também nas dicas ao reconhecimento.
- **Várias hipóteses**: fica o que a maioria ouviu. Um registo que só uma hipótese diz não entra. O que foi trocado fica a um toque.
- **Som parecido**: vogais reduzidas, s/x/ch, lh/nh, b/v e consoantes mudas.
- **Mais › Ajuda › «Palavras não percebidas»**: por frequência, com «Copiar». A lista que trouxeres vira testes em `tests/voz/conjuntos/reais.txt`.
- **Travão novo:** as frases que já saem certas ficam numa lista (`falado-pt-certas.json`) e não podem voltar atrás (parte `falado-pt` da verificação).

Defeito antigo corrigido: «mamada 10 minutos à 1» perdia a mamada.

## Erros de propósito

Dezassete (`f-erros-de-proposito.py`, saída em `f-erros-de-proposito-saida.txt`). Na primeira volta escaparam quatro; juntei três frases às regressões e corrigi um erro de propósito que a própria app já impedia (a CSP não deixava sair o pedido). Agora: 17 de 17 apanhados.

## O que os testers encontraram

TABELA_TESTERS

## Testado onde

- Localmente: tudo o que está acima.
- No GitHub: RESULTADO_GH
- **Não testado num telemóvel real.**
