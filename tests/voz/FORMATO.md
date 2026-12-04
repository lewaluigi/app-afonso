# Formato das frases de teste e do resultado esperado

Cada frase de teste é uma linha `[língua, frase, esperado]`:

- `língua`: `pt`, `pt-BR`, `en`, `es` ou `fr`;
- `frase`: o que a pessoa escreveu ou disse (tal como o reconhecimento de voz o devolveria);
- `esperado`: a lista das ações ditas, pela ordem em que foram ditas. Uma ação é um registo.

## Uma ação, um registo

- Uma mamada é um registo, mesmo que tenha sido nas duas mamas.
- Uma fralda é um registo, mesmo com xixi e cocó.
- "Mamou e depois bebeu um biberão" são dois registos.
- Repetições e correções contam uma vez, com o valor final: "esquerda, não, direita" é direita.

## Tipos (`t`)

| `t` | Quando |
|---|---|
| `breast` | mamou, deu de mamar, peito |
| `bottle` | biberão / mamadeira, bebeu X ml |
| `solid` | comeu sopa, papa, fruta... |
| `pump` | extração de leite (tirei leite, bomba) |
| `nappy` | fralda, xixi, cocó |
| `sleep` | adormeceu, foi dormir (início) ou dormiu X tempo / das X às Y |
| `woke` | acordou |
| `temp` | temperatura medida |
| `med` | medicamento ou vitamina dados |
| `weight` | peso |
| `height` | altura / comprimento |
| `bath` | banho |
| `tummy` | tempo de bruços |
| `symptom` | vomitou, bolsou, tosse, chorou muito, borbulhas, diarreia... |
| `note` | outra coisa (sorriu, foi ao pediatra...) |

## Campos (só o que foi dito, nunca deduzido)

| Campo | Valores |
|---|---|
| `side` | `L` esquerda, `R` direita, `B` as duas |
| `min` | duração em minutos (número) |
| `ml` | quantidade em ml (número) |
| `milk` | `breast` leite materno, `formula` fórmula / leite adaptado / artificial |
| `wet` | `true` se disse xixi / molhada |
| `dirty` | `true` se disse cocó / fezes |
| `color` | `yellow`, `green`, `brown`, `black`, `red`, `white` (pálido/branco), `meconium` |
| `cons` | `runny` líquido, `soft` mole / pastoso, `seedy` com grumos / granulado, `formed` normal / formado / consistente, `hard` duro / bolinhas, `mucousy` com muco |
| `c` | temperatura em °C (número, ex.: 37.8) |
| `med` | nome do medicamento como foi dito (ex.: `ben-u-ron`, `vitamina d`) |
| `dose` | dose como foi dita, número e unidade (ex.: `5 ml`, `2 gotas`, `meio comprimido`) |
| `food` | o que comeu, em palavras (ex.: `sopa de abóbora`) |
| `kg` | peso em kg (número; "4 quilos e 200" é 4.2) |
| `cm` | altura em cm (número) |

## Hora

- `at: 'HH:MM'` quando foi dita uma hora. Em 24 horas quando a frase não deixa dúvida ("às 15", "às 3 da tarde" é `'15:00'`).
- Hora dita sem manhã / tarde e entre 1 e 12 ("às 3", "à uma"): `at: '3:00', h12: true`. A app tem de escolher a ocorrência passada mais próxima (3:00 ou 15:00).
- `ago: minutos` para "há meia hora" (30), "há um quarto de hora" (15), "há 2 horas" (120).
- `from` e `to` (com `h12` se for o caso) para intervalos: "das duas às duas e um quarto".
- `yday: true` se disse "ontem".
- `hq: true` quando a hora tem de ficar destacada a amarelo, com pergunta: hora no futuro ("às 3 da tarde" dito antes das 15:00), preposição sem número ("fez cocó Às"), "depois de mamar", uma ação "a seguir" a outra com hora e sem hora própria, ou o início de um sono de que só se disse o fim. O `at` (ou `ago`) é a hora proposta.
- `hv: true` quando um valor foi reconstruído de palavras estragadas pelo ditado e tem de ficar destacado a amarelo: "120.000 litros de leite" é 120 ml, "deixa-me a de escada" é "dez minutos cada".
- Sem hora, ou com hora vaga ("há bocado", "agora mesmo", "há pouco"): não se escreve nada. A app usa "agora".
- Uma hora dita no início da frase, antes de qualquer ação ("às 13 mamou e fez cocó"), vale para todas as ações seguintes que não tenham hora própria: repete-se o `at` em cada uma.
- Uma hora dita dentro de uma ação só vale para essa ação ("mamou às 13 e fez cocó": a fralda fica sem hora).

## Exemplo

```js
['pt', 'Mamou na mama esquerda às 13 e fez cocó castanho às 14', [
  { t: 'breast', side: 'L', at: '13:00' },
  { t: 'nappy', dirty: true, color: 'brown', at: '14:00' }
]]
```
