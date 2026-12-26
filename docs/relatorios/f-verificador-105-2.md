NÃO APROVADA · versão 105, commit 3640793e0219520326a8b88928c0695c4a92ace7 (segunda ronda)

O hash «36407934» do pedido não existe; medi o topo de prep-105, 3640793e, numa cópia minha (v105b/copia). j105 não foi tocado.

## Resumo
- B2, B3 e B4: corrigidos. B1: corrigido nas frases da primeira ronda, mas falha com «hoje», «ainda» ou «ontem» no meio.
- Dois bloqueios, os dois regressões face à 104: B1-resto e B5.

## Bloqueios
### B1-resto. Medicamento negado proposto como toma, com «hoje», «ainda», «ontem» ou «nada de» entre o verbo e o nome
Passos: conversa contínua, dizer «não tomou hoje o antibiótico», Guardar, «Não sei a dose», Confirmar toma.
Sai: «Percebi 1 registo: antibiótico agora» e fica a toma Antibiótico 15:30. Esperado: nota. 104: nota. e217013: o mesmo defeito.
- Só na conversa: «não tomou ainda o antibiótico», «não lhe dei hoje a vitamina», «não lhe dei ontem o brufen».
- Na caixa e na conversa: «mamou às nove, não tomou hoje o antibiótico», «mamou às nove e não tomou ainda o antibiótico», «estou cansada e não lhe dei hoje a vitamina», «o carro avariou e não tomou ainda o antibiótico», «fui trabalhar e não lhe dei hoje o brufen». 104: nota em todas.
- Medida larga (`node gera.js nova velha 104`, 1176 frases, 2352 leituras, só interpretação, sem carregar nas folhas): 848 leituras com toma; e217013 1604; 104 1040. Cada uma das 5 formas acima: 47 leituras na nova, 8 na 104.
- Causa provável: `MD_DENY1` (rede.js) não aceita essas palavras entre o «não» e o nome. calado.test.js não tem estas formas.
- Atenuante: há sempre a folha «Confirma a toma» com «Não foi dada»; nada se grava sozinho.

### B5 (novo achado, já existia em e217013 e escapou-me na primeira ronda). «X às nove e não X às duas» apaga o que aconteceu e fica com o que foi negado
Passos: caixa ou conversa, frase, seguir até ao fim.
| Frase | 3640793e | 104 |
|---|---|---|
| tomou brufen às oito e não tomou brufen às duas (caixa e conversa) | só Brufen 14:00 | Brufen 08:00 + nota |
| mamou às oito, tomou brufen às nove e não tomou brufen às duas | mama 08:00 + Brufen 14:00 | mama + Brufen 09:00 + nota |
| tomou dipirona às oito e não tomou dipirona às duas (pt-BR) | só Dipirona 14:00 | Dipirona 08:00 + nota |
| bebeu 120 às nove e não bebeu 90 às duas (caixa e conversa) | só 90 ml 14:00, sem aviso | 120 ml 09:00 + 90 ml 14:00 |
| fez cocó às nove e não fez xixi às dez (só conversa) | só xixi 10:00, sem aviso | cocó 09:00 + nota |
Nos medicamentos aparece «Na frase há outra hora: 08:00», mas o que se confirma é a toma negada. No biberão e na fralda não há aviso nenhum. e217013 faz igual nas cinco.
«dei brufen às oito e não dei brufen às duas» sai certo (o verbo «dei» não entra na regra).
- Causa provável: falado.js linha 360. Trata «comeu X não, comeu Y» como emenda; como «às nove» acaba em número, entra no ramo das quantidades. «às + hora» não devia contar.

## O que ficou confirmado
- 157 frases minhas de B1 a B3 (f4 a f6), duas vias, até ao fim: todas as que bloqueavam na primeira ronda saem certas. Vacina, choro, pediatra, queda e tóxico depois de conversa ficam.
- B4. 19 ditados reais: na caixa negra, no armazenamento da caixa, no Copiar e no Partilhar, nenhuma palavra dita; só «VOZ-114 · palavras 5 · motor voz». Na lista: palavras com contagem, sem frase, no ecrã, no Copiar e no armazenamento.
- Irmão, gato e casa: 900 frases; com registo 104 900, nova 352, e217013 349. As 3 a mais são notas de queda que a 104 também dava.
- Regressões contra e217013: f1 a f3 (429 frases) sem perda nova; f7 0 diferentes.
- Fuzz contra a 104 (`fuzz.js` + `fuzzcmp.js`, 38400 leituras): 94 registos a menos, 22 sem «Não percebi», em 11 frases. Confirma o 22 do coordenador. As «2 leituras negadas» dele não as medi.
- `node tests/assistente/calado.test.js`: 2002/2002.
- `tools/verificar.js`, 20 partes, todas passaram: npal, varios, perigo-conversa, medidas, falado-pt, toxicos, tester-f1, f2, f3, f3b, f4, f5, f5b, f6, caixa, medicamentos, adversarial-voz, conversa-casos, porta, dose-ouvida.
- 0 erros de página nas leituras; a app abre, também com a caixa estragada e o armazenamento cheio.

## Erros de propósito (10; apanhados 6)
| Erro | Teste | Resultado |
|---|---|---|
| mdDeny1 não corre | calado | apanhado, 1982/2002 |
| mdOthers nunca diz «outra pessoa» | calado | apanhado, 1954/2002 |
| conversa sem pausa volta a calar o registo | calado | apanhado, 1802/2002 |
| quem fez deixa de precisar de verbo próprio | calado | apanhado, 1894/2002 |
| VOZ-114 volta a levar palavras | npal | apanhado, 15/16 |
| a lista volta a guardar a frase | npal | apanhado, 14/16 |
| «não» volta a ser calado (`replace` final de falado.js) | calado | NÃO apanhado, 2002/2002; nas minhas frases f4 a f11 também não muda nada: parece redundante |
| `FIM_B` não conta | calado | NÃO apanhado; muda 2 leituras minhas: «mamou às nove, estou cansada e fomos às urgências» perde a nota Urgências |
| corte do ledger deixa o «não» para trás | calado | NÃO apanhado; muda 11 leituras: «dei brufen às nove não dei ben-u-ron» perde a nota |
| `MD_GAVEN` não conta | calado | NÃO apanhado; muda 6 leituras |

## Lista (não bloqueia)
1. Negados que já falhavam na 104 e em e217013: «o carro avariou e nunca lhe dei brufen», «estou cansada e não lhe tinha dado brufen», «não dei mais brufen», «nem brufen nem ben-u-ron», «no calpol given», «nunca le di apiretal», «n'a jamais pris le doliprane». À letra são o mesmo tipo de B1; não os conto como bloqueio por serem antigos. Convém corrigi-los juntos.
2. Conversa: «tomou brufen às nove e não tomou o antibiótico», «mamou às nove, tomou brufen às dez e não tomou a vitamina», «já tomou o antibiótico às oito, não tomou a vitamina»: fica só a nota e a toma verdadeira cai, com «Falaste de Brufen, mas não ficou nenhuma toma. Queres registar?». A 104 propunha a toma. É a regressão mais incómoda da lista.
3. Sem pausa, «tomou brufen às nove não tomou o antibiótico»: igual, nas duas vias, com o mesmo aviso.
4. «não dei brufen às oito, dei às nove», «não, dei brufen às nove»: só nota, com aviso (igual na 104).
5. «não sei a dose mas dei brufen às nove»: junta uma toma «Medicação» sem nome que não deixa confirmar sem escrever um nome. «não me esqueci do antibiótico, dei às oito»: não reconhece o antibiótico, pede o nome.
6. «o carro avariou e mede 61 cm» perde a medida; a caixa não diz nada, a conversa diz «Não percebi nenhum registo». Igual em e217013; a 104 registava.
7. «o biberão caiu ao chão» cria um biberão sem quantidade às 15:30 e uma nota de queda, com 112 (biberão igual na 104; a nota não).
8. «a creche disse que comeu bem a sopa…» fica «que bem sopa» (em e217013 era «sopa»).
9. Lista de palavras: nome pouco comum em minúscula entra («gervásio», «tremoceira»); com maiúscula não entrou nenhum dos 4 testes. O ecrã avisa disso. Uma frase-passe ditada fica palavra a palavra e na ordem («cavalo, lilás, girassol, marmota»): ordenar os empates por alfabeto resolve.
10. Quem usou e217013: as frases antigas não aparecem na lista mas ficam no armazenamento até à próxima palavra nova, e as linhas VOZ-114 antigas com palavras continuam visíveis e copiáveis na caixa. Só importa se esse commit chegou a algum telemóvel.
11. tester-f2b: não a corri; já conhecida, espera pelo dono.

## O que não testei
Telemóvel real, APK, microfone e motores de voz verdadeiros (o texto entrou pela função que recebe a voz), emulador, GitHub, sincronização entre telemóveis, Safari e Firefox. Não corri as partes rede, atualizar e sw-apk, nem a suite inteira. Tudo o resto foi local, em Chromium, com dados inventados e o relógio às 15:30.

Guiões: f-verificador-105-2/ (corre.js, cmp2.js, juiz.js, gera.js, fuzz.js, fuzzcmp.js, b4.js, b4b.js, caixa2.js, erros2.py, frases f1 a f12).
