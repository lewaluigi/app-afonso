# Verificador independente da 104, terceira ronda

Verificado: 3443025 (`web-beta/`) contra a 103 (f72eac4) e a 102 (`web/`); a 101 (6c48a05) só nos dados. Chromium, Europe/Lisbon, relógio fixo em 22/12/2026 às 20:00 (terça-feira), dados inventados, os pedidos das páginas para fora bloqueados. A app não foi alterada. Os guiões e as frases estão em `docs/relatorios/e-verificador-104-3/`.

## Veredicto: REPROVADA

Defeitos novos de gravidade 1: os cinco principais aqui, e P6 e P7, menos prováveis, mais abaixo. Das 68 frases em que um registo antigo mudou ou podia mudar mal, nenhuma mexe num registo antigo na 102 nem na 103 (`node bat.js 103,102 g1.json`): criam um registo a mais ou dizem que não percebem.

1. **P1**: «corrige o paracetamol para quatro ml», com o número por extenso, muda o **ibuprofeno**: passa a chamar-se Paracetamol. Nas cinco línguas.
2. **P2**: «dei 1,125 mg de prednisolona» grava **1125 mg**, e «0,125 mg» grava «0125 mg». Nas cinco línguas.
3. **P3**: «corrige o brufen da manhã de ontem» muda o da **noite** de ontem. Nas cinco línguas. Em inglês, também «the morning bottle».
4. **P4**: «correct the paracetamol to two and a half ml» grava **0.5 ml**.
5. **P5**: «apaga a sesta de ontem» propõe apagar o **sono da noite**. Nas cinco línguas.

Em todos, o botão principal faz o errado e a folha não avisa. Em P1, P3 e P5 a folha mostra o registo que vai mudar; o certo só aparece por baixo, em «É outro registo?». Há «Anular». As frases que motivaram a segunda reprovação ficaram certas, também com palavras novas; os defeitos de agora estão em variantes próximas.

Números, PDF, Saúde, dados e volta à 102 passaram.

## Defeitos da ronda anterior, com frases novas

665 frases em 8 ficheiros. De 660 comparadas, 35 já apareciam nos testes ou relatórios e as restantes são novas.

| Defeito | Estado | Ensaio desta ronda |
|---|---|---|
| N1 «de ontem» muda o de hoje | **em parte** | «de ontem», «de anteontem», «de domingo» e «de ontem à noite» certos; falham «da manhã de ontem» (P3) e «de há dois dias» (P6) |
| N2 outra conversa muda o nome do medicamento | resolvido nas frases soltas | 33 frases, nenhuma mudou um registo; a mesma troca de nome volta em P1 |
| N3 biberão e peito trocados ao apagar | resolvido | nas cinco línguas; sem biberão registado, diz que não encontrou |
| N4 dose alta sem aviso | resolvido | 11 frases (28 a 40 ml): em 6, lidas como correção, pergunta a dose e o botão principal é «Cancelar»; em 3, lidas como registo novo, pergunta a dose; em 2 («the Nurofen was actually 30 ml» e a francesa) propõe um biberão de 30 ml e o medicamento sem dose |
| N5 «Sim» com outro medicamento | **em parte** | 30 de 32 perguntas por um medicamento sem registo não responderam com outro; falham «Já dei o remédio da tosse hoje?» e, em pt-BR, «o remédio de cólica» |
| N6 fica a hora negada | resolvido na hora | em pt, pt-BR, en, es, fr. Com a dose negada continua (ver «Já existia») |
| N7 médias de leite | **em parte** | «quanto leite por dia em média» responde 260 ml nas cinco línguas; «Bebeu mais leite hoje do que ontem?» continua a comparar refeições (2 e 3), quando em ml foi 220 e 240 |
| N8 «une demi-dose» | resolvido no registo novo | fica «0,5 dose»; em «corrige» cai em P1 |
| Gravidade 3 | quase | «corrige: 37,9», «change the last bottle to 100 ml», «that was 100 ml not 120» e «1.250 mg» certos, mas o conserto do «1.250 mg» criou P2. «Actually she took 4 ml of Nurofen» continua a dar o nome «Actually she Nurofen». «dada hoje às» já está traduzido; «sem registos neste período» ainda aparece em português em inglês |

## Defeitos novos, por gravidade

### Gravidade 1

**P1. Dose por extenso muda o nome de outro medicamento.** Provável: é natural numa frase ditada.
Passos: Paracetamol 2 ml às 09:00 e Ibuprofeno 3 ml às 18:00. Escrever «corrige o paracetamol para quatro ml», Enter, «Corrigir», recarregar.
Esperado: Paracetamol das 09:00 com 4 ml. Obtido: `SAIU med 22 18:00 Ibuprofeno 3 ml  ENTROU med 22 18:00 Paracetamol 4 ml`. Desaparece a toma de ibuprofeno e fica uma de paracetamol que não houve.
Igual: «corrige a dipirona para quatro ml», «correct the paracetamol to four ml», «corrige el paracetamol a cuatro ml», «corrige le paracétamol à quatre ml» e «à deux ml et demi». Também com os dois medicamentos nas Definições («corrige o ben-u-ron para quatro ml»), com o dia dito («o ben-u-ron de ontem para quatro ml») e com «para meia dose», «to half a dose», «a media dosis», «à une demi-dose». Em «correct the paracetamol to two and a half» e «à deux et demi», o registo certo nem aparece por baixo.
Com o número em algarismos fica certo, e «engano, o paracetamol foram quatro ml» também.
Causa provável: `onlyName` (`corrigir.js`, `scFind`) só procura algarismos (`/\d/`); com o número por extenso, a app conclui que a frase só diz o nome.

**P2. Miligramas com três casas decimais perdem a vírgula.** Raro, mas grave: mil vezes a dose.
Passos: sem registos, escrever «Dei 1,125 mg de prednisolona às 17h», Enter, confirmar, Guardar.
Esperado: 1,125 mg, ou uma pergunta. Obtido: `Prednisolona 1125 mg`. A folha pergunta pela hora, mas não pela dose.
«0,125 mg de digoxina» fica «0125 mg», nas cinco línguas; «0.025 mg of levothyroxine» fica «0025 mg»; «corrige a digoxina para 0,125 mg» muda «0,1 mg» para «0125 mg». A 103 e a 102 não gravavam nada destas frases.
Causa: em `ledger.js`, `th = /^\d{1,2}p\d{3}$/` lê como milhares tudo o que tenha três algarismos depois da vírgula ou do ponto.

**P3. «Da manhã de ontem» acerta no dia e esquece a parte do dia.** Provável.
Passos: Brufen 2 ml ontem às 08:00 e 2,5 ml ontem às 20:00. Escrever «corrige o brufen da manhã de ontem para 4 ml», Enter, «Corrigir», recarregar.
Esperado: o das 08:00. Obtido: `SAIU med 21 20:00 Brufen 2,5 ml  ENTROU med 21 20:00 Brufen 4 ml`.
Igual a corrigir e a apagar, com medicamentos e com biberões: «yesterday's morning bottle», «el biberón de la mañana de ayer», «le biberon du matin d'hier», «a mamadeira da manhã de ontem» (16 frases). «De ontem de manhã» fica certo.
Em inglês acontece sem dizer o dia: «delete the morning bottle», «correct the morning Calpol to 4 ml» e «sorry, the morning bottle was 100 ml» mexem no das 17:00 ou das 18:00 de hoje (6 frases). «This morning's bottle» fica certo.
Causa: `scDay` (`corrigir.js`) só aceita a parte do dia depois do dia; em inglês não conhece a parte do dia antes do nome.

**P4. «Two and a half ml» em «correct» fica 0.5 ml.** Provável em inglês.
Passos: Paracetamol 2 ml às 09:00. Escrever «correct the paracetamol to two and a half ml», Enter, «Correct», recarregar: `Paracetamol 0.5 ml`. «One and a half ml» também fica 0.5 ml. A folha mostra «After: 0.5 ml», sem perguntar. Num registo novo, e em «sorry, the paracetamol was two and a half ml», fica certo. A 103 já lia mal esta frase, mas criava um registo à parte; estragar o registo certo é novo.

**P5. «Apaga a sesta de ontem» propõe o sono da noite.** Provável: quase todos os dias há os dois.
Passos: sesta de ontem das 13:00 às 14:30 e sono das 22:00 às 06:00. «Apaga a sesta de ontem», Enter, «Apagar»: sai o das 22:00. Igual em pt-BR, en, es e fr, mesmo quando o registo está marcado como «Sono da noite» e a folha o diz. «Apaga a sesta de ontem à tarde» fica certo.

**P6. «De há dois dias» muda o de hoje.** Menos provável. «corrige o brufen de há dois dias para 2 ml», com 2 ml hoje e 1,5 ml anteontem, passa a toma de **hoje** para o dia 20. Igual em es («de hace dos días») e fr («d'il y a deux jours»). Em inglês diz que não sabe. É o N1 com outras palavras.

**P7. «O penúltimo» em inglês e francês muda o último.** Menos provável. «correct the bottle before last to 100 ml» e «corrige l'avant-dernier biberon à 100 ml». Em pt e es diz que não sabe; ao apagar fica certo.

### Gravidade 2

- «não apagar o biberão» propõe apagar o biberão. «Não apagues o brufen» e «don't delete the bottle» ficam certos.
- «corrige o paracetamol para dois e meio» (e em espanhol), com 2 ml registados, responde «Já está assim»: não é verdade.
- «mistake, the paracetamol was a suppository» propõe o nome «Suppository» com 2 ml.
- «error, escupió el paracetamol» propõe chamar «Escupió el paracetamol» ao ibuprofeno.
- «When did I last use the nappy cream?», com «Nappy cream» registado, responde que não há registo de «use the nappy cream».
- Atualização a meio: 1 mistura em 10 com o ecrã vazio na primeira abertura («pdEnd is not defined»); a segunda abre bem e nenhum registo mudou. Já dito na ronda anterior.

### Gravidade 3

- Diz que não sabe ou não encontra, sem mudar nada: «o brufen que dei ontem» (a corrigir), «o primeiro biberão de hoje», «para dois ml e meio», «do dia 20», «apaga o brufen de 1,5 ml».
- «Dei 2 puffs de Ventilan» fica «Puffs Ventilan», com aviso de falta de dose. «Dei metade de uma ampola de vitamina D» fica «Metade vitamina D · 1 ampola», sem aviso.

## Já existia na 102 e na 103 (não conta para o veredicto)

- **Gravidade 1: a dose negada é a que fica.** «Dei 4 ml de brufen às 17h, não 2,5 ml» grava **2,5 ml**, sem aviso; igual em es e pt-BR; «Bebeu 100 ml às 17h, não 120» grava 120. Em inglês e francês fica certo. Comparado nas três versões com `f7.json`: 8 de 13 fora do esperado em todas. Está na versão publicada; convém corrigir em conjunto.
- «Não mamou», «não dormiu a sesta», «no quiso el biberón» e «mudei a fralda e não era cocó» propõem o registo que a frase nega (comparado só com a 103).
- Quando a correção não é reconhecida, sai um registo novo errado: «ontem o brufen foi 4 ml, corrige» cria um biberão de 4 ml e um Brufen sem dose. A 103 faz o mesmo.
- Chile, dia aberto com «‹» para antes da mudança da hora: contas de 01:00 a 01:00.

## O que ficou certo

| Área | Comando | Saída |
|---|---|---|
| Períodos, resumo, PDF, assistente | `node numeros.js 40 20261223` | `40 conjuntos, 6510 comparações, 13 diferenças`: as 13 são do Chile (acima) |
| Medicação, PDF, Saúde, cinco línguas | `node saude.js` | `5595 verificações, 0 falhas` |
| Dados | `node dados.js` | 101, 102 e 103 para a 104, de volta à 102 e outra vez à 104: 940 a 944 registos, 0 em falta, 0 mudados, 0 erros |
| Atualização a meio | `node meio.js 10 77` | `1.ª abertura boa 9; 2.ª boa 10; más 1` |
| Perto da meia-noite (00:30) | `node bat.js 104 f2.json '^MN'` | 8 frases com «ontem», «anteontem» e «o último», todas certas |
| Registos novos parecidos com correções | `node bat.js 104 f2.json '^NV'` | 41 frases; nenhum registo antigo mudou, menos em «já não era xixi, era cocó às 19h30», que é ambígua |
| «É outro registo?» e «Anular» | `node outro.js` | muda e apaga o escolhido; «Anular» repõe |

Fora do esperado em cada ficheiro (`node bat.js 104 fN.json`): 24 de 154, 51 de 146, 22 de 112, 30 de 109, 10 de 81, 26 de 45, 8 de 13 e 5 de 5. Muitas foram escritas para atacar, por isso a proporção não mede o uso normal. «Fora do esperado» inclui os casos em que a app só diz que não sabe.

## Erros de propósito

14, um de cada vez, noutra cópia (`SAIDA=<pasta> python3 erros.py <cópia>`). Sem erros, as 9 partes passam. Apanhados 11, passaram 3. Cada um correu só com as partes escritas no guião.

| Erro | Resultado |
|---|---|
| E1 «anteontem» lido como ontem | **passou** |
| E2 «de manhã» é o dia inteiro | apanhado por corrigir-guardado |
| E3 biberão e peito trocados ao apagar | apanhado por corrigir-guardado |
| E4 corrigir para 25 ml sem aviso | apanhado por corrigir-guardado |
| E5 escolhe-se «É outro registo?», mas grava no primeiro | **passou** |
| E6 «o biberão de 90» apaga o mais recente | apanhado por corrigir-guardado |
| E7 apagar não olha para a hora | apanhado por medicamentos e corrigir-guardado |
| E8 fica a hora negada | apanhado por corrigir-guardado |
| E9 1.250 mg fica 125 mg | apanhado por corrigir-guardado |
| E10 retirada a proteção de «já dei X?» em `nlu.js` | **passou** (não confirmei se a resposta muda) |
| E11 um nome sem registo muda outro medicamento | apanhado por medicamentos e corrigir-guardado |
| E12 PDF corta a medicação às 60 tomas | apanhado por numeros |
| E13 corrigir apaga o que veio de outro telemóvel | apanhado por corrigir-guardado |
| E14 `periodos.js` fora da cópia sem rede | apanhado por sw-apk |

Os testes do projeto passam com P1 a P7 presentes: falta-lhes a dose por extenso em «corrige», miligramas com três casas, a parte do dia antes do dia e a sesta com sono da noite.

## Não testado

- Android real, APK, microfone, mãos livres («É leite» e «confirmo»), Gemini Nano, leitura em voz alta.
- Dois telemóveis ligados, cópias cifradas, ligação para o pediatra.
- Períodos e médias fora do português e em unidades imperiais.
- Aspeto visual, letra grande, tema escuro.
- As restantes partes de `tools/verificar.js`.

Durante os erros de propósito, a rede desta máquina recusou uma ligação ao endereço público da app (403). Não confirmei qual dos processos a pediu.

## Repetir

Em `docs/relatorios/e-verificador-104-3/`, com `NODE_PATH=/opt/node-tools/node_modules V103=<103>/web-beta V102=<102>/web`: P1 `node bat.js 104 f4.json '^E[XH]'`; P2 `node bat.js 104,103,102 f6.json '^MG'`; P3 `node bat.js 104 f2.json '^P[DT]'` e `f3.json '^2B'`; P4 `f3.json 'two and a half'`; P5 `f8.json`; P6 e P7 `f2.json '^(HD|OR)'`. Com `TUDO=1` mostra também as certas. As perguntas: `node per.js 104`. Os outros guiões (`numeros.js`, `saude.js`, `dados.js`, `meio.js`) são os da ronda anterior.
