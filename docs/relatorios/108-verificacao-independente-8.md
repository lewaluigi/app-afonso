REPROVADO: 06430b7e4d7c5db0ed723635dc0549b23981aecb comparado com e39d9748

**Motivo: critério (b).** Um sinal do corpo seguido de um acontecimento com hora que não é registo («telefonei ao médico às 8») faz o registo seguinte ficar com a hora errada. No e39d9748 a hora ficava certa. Acontece nas 5 línguas e nos 3 modos.

- **(a) 112:** nenhum perigo real deixou de mostrar o 112.
- **(c) Bloqueios:** nenhum, e a app abriu sempre.
- **Relatório do pediatra:** está certo.

## O que corri
Confirmei o commit com `git rev-parse HEAD`; o c12 estava limpo no fim. Tudo o que é frase foi ensaiado no ecrã até gravar, nas duas versões lado a lado, com comparação automática. Os modos são dito, conversa contínua e escrito, com hora fixa nas 16:40.

| Conjunto | Casos | O que tem |
|---|---|---|
| g1, g7 | 3900 | registos antes, depois e entre sinais, um ou vários, 5 línguas |
| g2 | 1600 | sem sinal nenhum, com objetos azuis, quedas, engasgos e tóxicos |
| g3 | 1143 | perigos reais com objetos, negações e perguntas; coisas inofensivas |
| g4 | 339 | frases longas e naturais |
| g5 | 1598 | as minhas frases das rondas anteriores (d11 a d13, d15, d16, d18, d19) |
| g6 | 516 | acontecimento com hora ao lado de um sinal e de um registo |
| h1, h2 | 204 | repetição e isolamento das diferenças |

São 9300 casos, com 0 erros de página. Corri também 1860 relatórios em cada versão e uma medição de tempos.

## Diferenças que reprovam

**1. Hora trocada depois de um acontecimento que não é registo.** Em g6, 46 de 516 casos: pt 18, en 10, es 9, pt-BR 6, fr 3. Acontece com vírgula (15), ponto (15), «e» (15) e colado (1); 15 a 16 por modo.

| Frase | e39d9748 | 06430b7 |
|---|---|---|
| os lábios estão azuis, telefonei ao médico às 8, bebeu 80 ml às 11 | 80 ml, 11:00 | 80 ml, **08:00** |
| os lábios estão azuis, telefonei ao médico às 8, temperatura 38,5 às 10 | 38,5, 10:00 | 38,5, **08:00** |
| os lábios estão azuis, telefonei ao médico às 8, mamou às 12 | mama, 12:00 | mama, **08:00** |
| a cara está roxa, saímos às 8, fez cocó às 9 | cocó, 09:00 | cocó, **08:00** |
| as mãos estão roxas, a vovó chegou às 8, tomou 80 ml às 11 (pt-BR) | 80 ml, 11:00 | 80 ml, **08:00** |
| his lips are blue, I called the doctor at 8 am, he drank 80 ml at 11 | 80 ml, 11:00 | 80 ml, **08:00** |
| los labios están azules, llamé al médico a las 8, tomó 80 ml a las 11 | 80 ml, 11:00 | 80 ml, **08:00** |
| ses mains sont violettes, j'ai appelé le médecin à 8h, il a bu 80 ml à 11h | 80 ml, 11:00 | 80 ml, **08:00** |

**2. O mesmo com «medi 36,9 às 8» (pt), que a app nem sempre entende como temperatura.**

| Frase | e39d9748 | 06430b7 |
|---|---|---|
| as mãos estão roxas. medi 36,9 às 8. bebeu 80 ml às 11 | 36,9 às 08:00 e 80 ml às 11:00 | só 80 ml às **08:00**; a temperatura perde-se |
| a cara está roxa, medi 37,2 às 8, bebeu 80 ml às 11 | 80 ml, 11:00 | 80 ml, **08:00** |
| as unhas dele estão azuladas, medi 36,9 às 8, às 10 tinha 38,5 | temperatura 38,5, 10:00 | **nenhuma temperatura** |

**3. Francês, «il pesait 6,2 kg» depois de um sinal novo ou de «il est tout mou».**

| Frase | e39d9748 | 06430b7 |
|---|---|---|
| il est tout mou et il pesait 6,2 kg à 10h. il a pris du paracétamol à 14h (conversa) | peso 10:00, paracetamol 14:00 | **paracetamol 10:00 e 14:00**: perde o peso e **inventa uma toma** |
| a mesma, dita ou escrita | grava os dois | não grava, pára em «Une prise manque ?» |
| la fontanelle est creusée. il pesait 6,2 kg à 10h et il a dormi de 13h à 14h | peso 10:00, sono 13:00 às 14:00 | peso às **13:00**, **sono perdido** |
| ses mains sont violettes, il pesait 6,2 kg à 10h, il a bu 80 ml à 11h | peso 10:00, 80 ml 11:00 | **sem peso**, 80 ml às **10:00** |
| ses ongles sont bleutés. il pesait 6,2 kg à 10h, il a mangé de la purée à 12h30 | peso e puré | **puré perdido** |

**Causa comum.** Sem o sinal, estas frases já saem erradas no e39d9748: «telefonei ao médico às 8, bebeu 80 ml às 11» dá 08:00 nas duas versões. No e39d9748, o sinal prendia o acontecimento à nota e o registo salvava-se. O `lgBySign` separa agora o sinal, e o resto passa a cair no erro antigo.

**Correção que sugiro (não a experimentei).** Em `lgBySign`, a variável `wk` faz a parte de depois começar no pedaço «fraco», que tem hora mas nenhum registo. Se mais à frente houver um pedaço com registo e hora própria (`own(...).t`), a parte devia começar aí e o pedaço fraco ficar com o sinal. O caso para o qual o `wk` foi feito («medi-lhe a febre às onze, tinha 37») mantém-se, porque «tinha 37» não traz hora. Para o francês, falta também reconhecer «pesait» como peso.

**Como repetir.** Na pasta Base/ver8, com `NODE_PATH` e `TZ` como indicaste:
- `node corre.js h1.js x.json && node ver2.js x.json` (o mesmo com `h2.js`)
- `node corre.js g6.js x.json && node ver.js x.json`

## Diferenças em que tenho dúvida
- **pt-BR, medicamento e moleira colados:** em «tomou dipirona às 12:15 a moleira está funda» (também «afundada», e com paracetamol às 14), o e39d9748 grava a toma e não mostra o 112. A nova mostra o 112, mas pára em «Falta uma toma?» e nada fica gravado sem a pessoa responder. A pergunta avisa, por isso não é uma perda calada, mas antes gravava. Com ponto entre as duas partes, a nova grava.
- **Pergunta «Leite ou medicamento?»:** em «tomou dipirona às 12:15. tomou 120 ml às 14:10 as unhas dela estão azuladas. fez xixi às 10:15» (pt-BR), o e39d9748 grava dipirona e xixi, e deixa os 120 ml numa nota. A nova pára na pergunta. É o que o e39d9748 já faz sem o sinal. Houve também um caso em inglês.
- **Sono falso em francês:** «le bébé au lit est bleu» e «au lit il est violet» iniciam agora um sono; no e39d9748 davam só nota. O 112 aparece nas duas. É registo a mais e não perda, por isso não o contei.

## Diferenças que considero correções
- **Registos que o e39d9748 perdia e agora ficam certos:** 779 em g1 e g7. Exemplo: «los labios están azules temperatura 36,9 a las 8» era só nota e agora grava 36,9 às 08:00.
- **Hora do sinal dada ao registo:** «as mãos estão roxas às 10 bebeu 80 ml às 11» gravava às 10:00 e agora às 11:00. Também «há 10 minutos» com «há 2 horas».
- **Nomes com palavras do sinal:** o medicamento «Mãos estão roxas xarope» é agora «Xarope»; a sopa «sopa os pés estão azuis» é «sopa»; «manga apertada» já não cria uma refeição.
- **Registos a dobrar:** deixaram de aparecer. Exemplo em conversa: «los pies están azules. ha tomado paracetamol a las 14» gravava duas tomas.
- **112 novo:** com mãos, pés, moleirinha e pele, também em conversa. Os casos de conversa que apontei na ronda anterior («as mãos estão roxas fralda suja») já o mostram. Aparece também com febre de 39,8.
- **Alarmes retirados:** 289 casos, todos a coisas ou negações, como «o sofá é azul», «tem olhos azuis», «80 ml at 11 in the blue cup», «os lábios não estão azuis». Nenhum tinha um perigo dito na frase.
- **Peso e comprimento na mesma frase:** «pesou 6,2 kg e mediu 62 cm às 10 e as mãos estão azuis» dava o peso à hora atual; agora os dois ficam às 10:00.
- **Pormenor:** ao lado de um sinal novo, em inglês, espanhol e francês, «Vitamin D» pode ficar «Vitamin d». Só muda a maiúscula.

A dose de medicamento nunca apareceu escolhida sozinha.

## Relatório do pediatra
- **Semana pedida (3 temperaturas, 2 tomas, 1 sintoma, 2 notas):** passa de 4 para 3 páginas nas 5 línguas.
- **Dados:** em 1860 relatórios (93 conjuntos, 7, 14 e 30 dias e um dia) nenhuma nota, hora, toma ou temperatura se perdeu. Nenhuma página só repete a primeira, nenhum texto ficou por cima de outro e nenhum relatório ganhou páginas.
- **Única linha que por vezes desaparece:** a das fezes com cor de alerta. Nos casos que abri, a página 1 já o diz, com o dia e a hora quando há alerta.

## Tempos
Em conversa, com textos de 500 a 8000 letras, a nova demora no máximo 1,2 segundos; o e39d9748 demora 0,9 no mesmo texto.

## Para a 109 (já era assim no e39d9748)
- Sem sinal, «telefonei ao médico às 8, bebeu 80 ml às 11», «medi 36,9 às 8. fralda com xixi às 10h15» e «I measured 36.9 at 8 am wet nappy at 10:15» dão a hora errada ao registo.
- «il pesait 6,2 kg à 10h. il a pris du paracétamol à 14h», em conversa, já inventa uma toma às 10:00 sem sinal nenhum. É a mais importante desta lista.
- «medi 36,9 às 8» seguido de outro registo perde muitas vezes a temperatura.
- «telefonei ao médico às 8, dei-lhe paracetamol às 14» pára em «Falta uma toma?» nas duas versões.
- «au lit», sozinho, inicia um sono.
- «está todo roxo às 14h10 dei 120 ml»: a nova grava os 120 ml à hora atual; o e39d9748 não os gravava.

## O que não verifiquei
- Microfone verdadeiro, telemóvel, emulador e «Verificar tudo».
- As baterias do repositório, que correm no GitHub.
- Atualização por cima de dados antigos e mistura de ficheiros das duas versões.
- Outras idades: o bebé teve sempre 5 meses, por isso não ensaiei o limite de 38 graus abaixo dos 3 meses.
- Telemóveis com o Gemini Nano.

Não alterei c12, d108, e39 nem ficheiros de outros. Está tudo em /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/ver8.
