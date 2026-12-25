# Resultados esperados que mudaram na 105

Regra: um resultado esperado só muda se estiver errado por si, com a razão escrita aqui. Nunca para coincidir com a app.

## Mudados ao fechar a 105

| Teste | O que era | O que é | Razão |
|---|---|---|---|
| `varios.test.js`, B1 (15 frases) | O aviso tinha de dizer cada valor que faltava, sempre | Cada valor está num registo ou é dito no aviso. Se está tudo em registos, não pode haver aviso | O que o teste protege é não perder nada em silêncio. A 104 só guardava o primeiro de «mamou às 8, às 11 e às 14» e por isso avisava. A 105 guarda os três: um aviso aí seria falso. A 104 passa o teste novo (109/109) |
| `varios.test.js`, «Juntar registo» | Frase «bebeu 60 às 10, 90 às 13 e 120 às 15» | Frase «fralda às 9h, 11h e 13h» | O teste é do botão, que só aparece quando falta alguma coisa. Com a frase antiga já não falta nada. A verificação (de um registo para dois) é a mesma |
| `rede.test.js`, R2 («há duas horas e meia», em pt e pt-BR) | Só passava com o pedido para confirmar a hora | Passa também com a hora certa, 12:30 | O relógio do teste está nas 15:00, logo 12:30 é a resposta certa. As outras frases do mesmo grupo já tinham a hora certa escrita |
| `adversarial6.test.js`, frases traduzidas | «Últimos eventos» tinha de ser diferente em espanhol | Aceite igual, só em espanhol | Em espanhol escreve-se da mesma maneira. A tradução existe em `lang.js` |
| `caixa.test.js`, ordem dos ficheiros | `caixa.js` era o primeiro | `i18n.js` é o primeiro e `caixa.js` o segundo, com dois casos novos: um `i18n.js` que não chega ou vem estragado fica na caixa negra | Com `caixa.js` à frente, numa rede lenta a frase de abertura ficava em português em todas as línguas, e a T-104z falhava. O fim do teste, não perder erros de nenhum ficheiro, continua provado |

### Frases dos testers de voz

Foram escritas antes de a 104 estar junta e pediam o contrário do que os testes da 104 já exigem. As duas coisas não podem ser verdade ao mesmo tempo, e fica a regra da 104. Nenhuma destas mudanças deixa passar uma toma: um medicamento a mais continua a ser uma falha.

| Frase | O que era | O que é | Regra |
|---|---|---|---|
| «Pus-lhe soro no nariz às dez», «dei-lhe soro no nariz às três e um quarto», «soro fisiológico no nariz às sete» | Medicamento | Nota, à mesma hora | T-57: soro no nariz não é uma dose |
| «ele não tem febre nenhuma graças a deus» | Nada | Nota | T-58 |
| «não tomou o antibiótico», «esqueci-me de lhe dar a vitamina» | Nada | Nota, sem toma | T-104g |
| «não lhe dei brufen dei-lhe paracetamol às três» | Paracetamol | Nota e paracetamol às três | T-104g |
| «a fralda estava seca» | Nada | Fralda seca, sem xixi nem cocó | T-21 |
| «foi ao médico e pesou seis quilos e duzentos» | Peso | Nota e peso | T-54 |
| «fez xixi três vezes» | Uma fralda | Três fraldas, com a hora de cada uma por confirmar | Foram ditas três |
| «dormiu só meia horinha de manhã», «dei-lhe o ferro de manhã, três gotas», «tomou a vitamina de manhã e o antibiótico ao meio-dia», «a garotinha comeu meia banana esmagada ao lanche» | Hora de agora | Hora da parte do dia, por confirmar | «De manhã» e «ao lanche» não são agora. A app propõe e pergunta (T-60) |

«a garotinha comeu meia banana esmagada» escondia também um defeito da app: a comida ficava «garotinha meia banana esmagada». Foi corrigido na app (T-105f).

## Mudanças que a 105 já trazia, revistas

| Teste | Mudança | Decisão |
|---|---|---|
| `percebe-frases.txt`, «Fralda com xixi a um quarto para as doze» | 12:00 com dúvida passou a 11:45 | Fica: um quarto para as doze são 11:45 |
| `percebe-frases.txt`, «Troquei a fralda e estava sequinha» | Fralda sem nada dito passou a fralda seca | Fica: «sequinha» é seca, como na linha de cima do mesmo ficheiro |
| `pixel-94.test.js`, pele vermelha nas costas | A frase saiu do teste de «Não percebi» e ganhou uma verificação que aceitava sintoma ou «Não percebi» | Apertada: tem de ser sintoma, e sem registos a mais. A pele vermelha é um sintoma. A parte não percebida é provada com outra frase |
| `doses.test.js`, resposta à pergunta da dose | Mais dois casos, «50 ml» e «20 ml» | Fica: são casos novos, nenhum antigo mudou |

## Decisão do dono de 25/12: a febre do irmão

| Teste | O que era | O que é | Razão |
|---|---|---|---|
| `tester-f2b.txt`, «o irmão está com febre mas ele mamou bem às sete» | A mamada das 7 saía logo, sem ajuda | Abre primeiro a ajuda, sem registo sozinho | O dono autorizou a mudança: um sinal de alarme tem resposta imediata. Tirar a ajuda quando a febre é de outra pessoa perdia a febre do bebé em «o irmão está com febre e ela também» |

A condição do dono está na app e em `tests/assistente/aviso-registo.test.js` (T-105n), nas cinco línguas:

- a mamada aparece na própria ajuda, por baixo do número de emergência e sem rolar o ecrã;
- quem fecha sem confirmar lê «Ficou 1 registo por guardar. A frase está na caixa de escrever.», seja pelo botão, pelo voltar do telemóvel, a partir do guia aberto na ajuda ou já na confirmação.

`perigo-conversa.test.js` também mudou, por decisão do dono do mesmo dia: Espanha, Estados Unidos e Brasil passam a ter centro antivenenos (`f-antivenenos.md`). O número de emergência do país continua primeiro.

Prova, com `node tests/assistente/aviso-registo.test.js` (`PARA=` escolhe a pasta da app): 122/122 nesta versão, 45/125 no `67c433c`, antes da mudança. O `perigo-conversa.test.js` dá 964/964 nesta versão e 875/964 no `67c433c`. Testado em Chromium, neste computador; não testado em telemóvel real.

## Fica na lista

Em inglês, espanhol e francês, a febre do irmão aparece como um sintoma a mais no cartão e na confirmação. Já era assim na 104. Não se grava sem confirmar e pode ser retirada nesse ecrã.
