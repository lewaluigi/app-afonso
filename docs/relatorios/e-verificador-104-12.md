# Verificador independente, 104, ronda 12

**Commit: 1b614f673dc5f4788a82bc283bd4478406dc6d0f. Veredicto: APROVADO.**

## A mudança da app

- `git diff 7c8400b HEAD -- web-beta`: só a condição nova em lgGrow (ledger.js) e o comentário de sw.js.
- 40 frases minhas de comprimento e cabeça, 5 línguas, duas vias, comparadas com o 7c8400b e a 103 (`b1.txt`, `dif3.py`): 80 leituras, 0 erros.
  - Só mudam as frases com o número partido pelo ditado («cinquenta. e sete», «fifty. and seven», «ochenta. y cinco», «cinquante. et sept», «soixante. et onze», «trinta. e oito» para a cabeça). Desaparece a segunda medida falsa (70, 50, 20,3 ou 27,9 cm).
  - Nenhuma medida verdadeira se perdeu. «pesa 4 kg e mede 55 cm», «pesa 4 kg e 55 cm», «mede 55 cm e perímetro cefálico 38 cm», «mede 55 cm e pesa 4 kg», com vírgulas e com e/y/et/and: iguais ao 7c8400b. «mede 5 cm» e «mede 5,5 cm» continuam a perguntar.
- As 189 frases a1 a a5 da ronda 11: 378 leituras, registos e folha iguais ao 7c8400b em todas. O V2, o V3 e o V4 mantêm-se resolvidos. O V1 não foi repetido (o código não mudou).
- medidas 241/241.

## A mudança do facil.test.js

Não esconde uma falha da app.

- O filtro tira no máximo 1 registo inventado em 472 (minuto a minuto, um dia inteiro: `demo.js`). Às 20:46, 20:47 e 20:48 é a mamada das 20:46.
- Reproduzi a falha: pus uma mamada do lado direito 20 segundos antes de abrir a página. Sem o filtro, 152/156, e só falha «lado seguinte (direita) sugerido» (4 vezes). Com o filtro, 156/156.
- A app faz o que deve: sugere o lado contrário ao da mamada mais recente. Era o teste que contava com a sua ser a mais recente.
- facil por língua: pt 156/156 (com a mamada a mais), pt-BR 160/160, en 168/168, es 168/168, fr 168/168.

## Lista da 105 (não bloqueia)

1. Número partido pelo ditado: fica «50 cm» em «mede cinquenta. e sete centímetros», com «Não percebi: «7 centímetros»». O certo seria 57. Igual na 103.
2. «perímetro cefálico trinta. e oito cm»: pergunta «É mesmo 30 cm?», mas não diz que ficou um 8 por perceber. A 103 dava 30 cm de comprimento sem perguntar.
3. «pesa 4 kg e 5,5 cm de comprimento» (também en e fr): só fica o peso. Igual no 7c8400b e na 103.
4. «mudei a fralda às 10. e 5,6 cm de comprimento»: propõe a medida e a fralda não entra. Igual no 7c8400b.

A lista da ronda 11 mantém-se.

## Não testei

O «Verificar tudo» completo; o facil numa só corrida (parou no limite de 330 s que lhe dei, sem falhas até aí; corri-o língua a língua); as restantes provas da ronda 11, que são do 7c8400b.
