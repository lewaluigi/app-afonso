# APROVADA: commit aa0955a (aa0955a3c4feca97a4d05ae7671fb3da4ae306ef)

Terceira ronda da 108: só a diferença 38e5d54..aa0955a em `web-beta/vozacoes.js` (`QT_MILKW`). Dados inventados.

As duas frases da ronda 2 estão corrigidas («a dose de fórmula foi 90 ml» e «the milk dose was 90 ml»). Nada piorou do lado perigoso. A lista de palavras não é completa: 15 frases minhas ainda oferecem leite como dose (nota 1). Todas já o faziam na 107 e na 38e5d54, e nunca vêm preenchidas.

## Como ensaiei
1518 combinações em cada versão (aa0955a, 38e5d54 e 107 = d802955): frases de leite e de dose, nas 5 línguas, app em ml e em onças, quantidades de 90 ml, 5 ml e 3 onças, com três listas (só o medicamento, biberão e medicamento, extração e medicamento).

| | 107 | 38e5d54 | aa0955a |
|---|---|---|---|
| Combinações com leite em «Ouvi» | 312 | 276 | 172 |
| Medicamento gravado sem escolha | 0 | 0 | 0 |
| Dose já preenchida | 0 | 0 | 0 |
| Registo a menos na lista | 0 | 0 | 0 |

`t108-voz-notas`: 548 de 548. Sem erros de JavaScript.

## a) Leite ainda oferecido como dose
- Com leite, fórmula, biberão, mamadeira ou «que bebeu» e equivalentes: nenhum caso, nas 5 línguas, com uma exceção: «breastmilk» escrito numa só palavra.
- Quantidades em onças: nunca oferecidas.
- **Nota 1.** Depois de «dei brufen» (ou equivalente), estas ainda mostram «Ouvi: 90 ml». É preciso tocar e confirmar:
  - en: «the dose of breastmilk was 90 ml», «the feed dose…», «the dose of the feed…», «the nursing dose…», «the dose of similac…»
  - pt: «a dose do bibe…», «a dose da garrafa…», «a dose do suplemento…», «a dose de aptamil…»
  - es: «la dosis de la toma…», «la dosis del bibe…», «la dosis de la tetina…»
  - fr: «la dose du bib…», «la dose de préparation…», «la dose de guigoz…»
  - Causa: não estão em `QT_MILKW` (linha 390), que só apanha palavras inteiras. Sugestão de baixo risco para a 109: juntar `breastmilk`, `feeds?`, `nursing`, `bibes?`, `bib`, `garrafa`, `suplemento`, `preparation`, `tetina` e marcas. Atenção a «toma», que em espanhol também se diz do medicamento.

## b) Dose verdadeira que deixou de se oferecer
- As simples continuam: «a dose foi 5 mg», «2,5 ml», «cinco ml», «afinal a dose foi 3 ml».
- **Nota 2.** Deixou de se oferecer quando a mesma frase fala de leite ou de beber: «a dose foi 5 mg e bebeu 90 ml», «a dose foi 5 ml antes do leite», «a dose foi 5 ml e depois bebeu água», «the dose was 5 ml before the bottle», e o mesmo em es, fr e pt-BR. A app diz que a dose não ficou clara e pede-a. É o lado seguro, e há motivo: na frase há leite.
- «bebeu a dose toda, 5 ml» e «a dose do xarope foi 5 ml» também não são oferecidas, mas já não eram.

## c) Gravado sem escolha ou registo perdido
- Nenhum. «Confirmar toma» com a dose vazia não grava, e o que estava na lista ficou sempre.
- **Nota 3.** Em «a dose foi 5 mg e bebeu 90 ml», os 90 ml não entram na lista, e o ecrã só fala da dose. Já era assim na 38e5d54.

## O que não vi
Fora desta diferença, nada foi ensaiado de novo: relatório, alarmes, privacidade, dois telemóveis e dados antigos ficam pelas rondas 1 e 2.

Ensaio: `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/v3/leite3.js` (nele, `v:107` quer dizer 38e5d54).
