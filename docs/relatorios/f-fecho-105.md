# Fecho da 105: correções e provas

Tudo o que está aqui foi testado localmente, no Chromium. Nada foi testado no GitHub, no emulador nem num telemóvel real.

## 1. Privacidade: «7391» na caixa negra

Era a hora, não uma fuga. A mesma secção de `caixa.test.js` foi corrida com dois relógios:

| Relógio | «7391» dentro de `"t":` | «7391» fora |
|---|---|---|
| 1798173910000 | 57 | 0 |
| 1798185000000 | 0 | 0 |

O ensaio tira agora só o campo da hora (`"t":` com 13 algarismos) antes de procurar, e uma verificação de controlo prova que um segredo a sério continuaria a ser apanhado. `node tests/assistente/caixa.test.js`: 82/82.

## 2. SW-003 intermitente

Era um defeito da app. Em `sw.js` o contador era lido depois de uma espera, e duas falhas no mesmo milissegundo ficavam com a mesma chave: a segunda apagava a primeira. O número passou a ser tirado antes da espera.

| | Corridas | Com perda |
|---|---|---|
| Antes | 455 | 7 |
| Depois | 300 | 0 |

## 3. Motor da sincronização

O ensaio não carregava `caixa.js` e os cenários paravam antes de provar alguma coisa. Agora carrega o ficheiro verdadeiro: 21 cenários em 21, com 80 sementes cada. A parte `caixa` estava mal registada em `tools/verificar-lista.js` e passou a correr.

## 4. Atualização presa (T-105a)

A versão nova pede outra vez para entrar quando o browser a deixa à espera.

| | Corridas | Presas |
|---|---|---|
| Antes | 748 | 6 |
| Depois | 746 | 0 |

Pedir outra vez soltou as seis. `atualizar.test.js`: 34/34 no código novo, 33/34 no antigo (falha a T-105a). Só vale a partir da 105, porque uma página da 104 não sabe pedir.

## 5. Voz em português

`node tests/assistente/percebe.test.js --so T-105x`, no código novo e no de 6a48cf6:

| Código | Causa | Antigo | Novo |
|---|---|---|---|
| T-105b | Três ou mais quantidades, cada uma com a sua hora: só ficava a primeira | 1/4 | 4/4 |
| T-105c | «fomos ao centro de saúde» depois de outro registo desaparecia em silêncio | 1/2 | 2/2 |
| T-105d | «dois ml e meio» gravava 2 ml de «Brufen meio». «mamou 100 e depois mais 50» perdia os 100 | 0/3 | 3/3 |
| T-105e | A mesma frase dava «Não percebi» só por começar por maiúscula | 1/2 | 2/2 |
| T-105f | Quem comeu ficava escrito na comida | 0/3 | 3/3 |

«mamou 10 às 9, 15 às 11 e 20 às 13» são minutos: não vira mililitros e fica a perguntar, como antes.

Os resultados esperados que mudaram, e porquê, estão em `f-resultados-mudados.md`.

## 6. O que as zonas apanharam no fim

- **Frase de abertura na língua errada (T-104z).** Defeito da app, trazido pela 105: `caixa.js` vinha antes de `i18n.js`, e com a rede lenta a frase «A abrir…» ficava em português em pt-BR, inglês, espanhol e francês. A ordem foi trocada. `dados-atualizar-partida`: 36/40 antes, 40/40 depois.
- **`dados-corte` falhou uma vez e passou sozinho.** Defeito do ensaio: a app recompõe-se com uma recarga, que caiu no instante em que o ensaio procurava um botão («Execution context was destroyed, most likely because of a navigation»). O ensaio volta a procurar depois da recarga. Nenhuma verificação mudou: 24/24.

## Zonas e conversas longas

Conversas longas, 5000 por língua, em pt, pt-BR, en, es e fr: todos os invariantes cumpridos.

Todas as zonas foram corridas. Passaram por inteiro, menos `voz`, com 27 partes em 28: falha «o irmão está com febre mas ele mamou bem às sete», explicada em `f-resultados-mudados.md`.
