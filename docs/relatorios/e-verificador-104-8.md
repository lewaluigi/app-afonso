# Verificador independente da 104, oitava ronda

## Veredicto: NÃO APROVADO

Verificado: `be58f14182faa69393bc898d36c71eb71e83ffab` (`web-beta/`), contra a18b4a2 e contra a 103. Chromium, Europe/Lisbon, relógio em 22/12/2026 às 15:00 (e às 21:00 onde se diz), dados inventados. A app e os testes não foram alterados (`git status` limpo no fim). Guiões, frases e saídas em `e-verificador-104-8/`.

- **BLOQUEIA: 2.** B3, novo neste commit, nas cinco línguas, na caixa e na conversa. B4, antigo, igual na 103: duas frases; bloqueia só à letra do critério e o dono pode aceitá-lo para a 105.
- **B1, B2, regra 4 e V1 da ronda anterior: resolvidos.**
- **PASSA PARA A 105: 7.**

## BLOQUEIA

### B3. Queda com hora e depois outro sinal: o segundo desaparece da nota, sem aviso

| Frase | Caminho | be58f14 grava | a18b4a2 gravava |
|---|---|---|---|
| pt «caiu do sofá às 10 e bateu com a cabeça» | caixa e conversa | nota 10:00 «Caiu do sofá às 10 e» | «Caiu do sofá às 10 e bateu com a cabeça» (na conversa com «no chão» trocava «sofá» por «sopa») |
| pt «caiu da cama às 9 e ficou roxo» | as duas | «Caiu da cama às 9 e» | frase inteira |
| pt-BR «caiu do berço às 10 e desmaiou, troquei a fralda às 11» | as duas | «Caiu do berço às 10 e» e a fralda | «... e des mamou» e a fralda |
| en «fell off the bed at 10 and fainted» | as duas | «Fell off the bed at 10 and» | frase inteira |
| es «se cayó de la cama a las 10 y se desmayó, pañal a las 11» | as duas | «Se cayó de la cama a las 10 y» e a fralda | frase inteira |
| fr «il est tombé du lit à 10h et ne réagit pas, couche à 11h» | as duas | «Il est tombé du lit à 10h» e a fralda | frase inteira |
| pt «caiu do sofá. ficou roxo» | só a caixa | só «Ficou roxo»: perde-se a queda | frase inteira |

O aviso de perigo aparece. O que falha é o registo que fica depois de «Registar o que aconteceu»: a folha diz «Percebi 1 registo», não há «Não percebi: ...», e a frase original só se vê no topo da folha, não no que fica gravado. É perda sem aviso, e do sinal mais grave. A 103 não gravava estas quedas (na caixa só mostrava o aviso; na conversa nem isso), por isso o bloqueio é por «registo perdido sem aviso» e por ser pior do que a18b4a2, não por ser pior do que a 103.

**Tamanho** (`pares.js`, leitura direta por `lgPlan`: dois perigos seguidos de uma fralda, 1296 leituras, metade caixa e metade conversa):

| Onde está a hora | «e» | vírgula | ponto |
|---|---|---|---|
| só no 1.º perigo | 104 de 108 perdidos | 104 de 108 | 52 de 108 (os que vi na app: só na caixa) |
| só no 2.º | 2 | 4 | 46 |
| nos dois | 0 | 0 | 0 |
| em nenhum | 2 | 4 | 52 |

Total por versão: be58f14 370 de 1296; a18b4a2 248. Os de a18b4a2, vistos por amostra, são de dois tipos: palavras trocadas em pt («des mamou») e, em es e fr, o segundo sinal já cortado («se tragó una pila a las 10 y se golpeó la cabeza»). Em en, a18b4a2 não perdia nenhum e be58f14 perde 70 de 240.

**Causa, provada:** `ledger.js`, linha 1513. Duas notas seguidas, uma delas sem hora, contam como repetidas quando a «palavra de nota» é a mesma. Em duas notas de perigo não há nenhuma: `undefined === undefined`, e uma é apagada. Antes ficavam na mesma nota; agora são cortadas em duas e caem nesta regra. Numa cópia, juntar `!(a._all || b._all)` à condição deu **0 perdidos em 1296**. Não corri os outros testes com essa cópia.

**Porque é que os testes não apanham:** `perigo-conversa` passa 688/688. Os casos com vários perigos têm hora em cada um.

### B4. Dois sinais graves perdidos em silêncio (igual em a18b4a2 e na 103)

- pt «mamou às 10 e deixou de responder»: grava só o peito.
- pt-BR «dormiu das 9 às 10. ficou roxinho. fralda às 11»: grava o sono e a fralda.

Nos dois caminhos: sem aviso, sem nota e sem «Não percebi». A frase só aparece no topo da folha da conversa. Não cabem na exceção «o texto fica visível como nota», por isso contam como registo perdido sem aviso. Não são piores do que a 103. Faltam «deixou de responder» e «roxinho» em `NLU_HURT.grave`.

## O que ficou resolvido

Avisos (be58f14 / a18b4a2 / 103):

| Ficheiro | Perigos | Caixa | Conversa |
|---|---|---|---|
| bloq 15:00 e 21:00 | 34 | 34 / 33 / 33 | 34 / 0 / 0 |
| quedas 15:00 e 21:00 | 69 | 67 / 64 / 54 | 66 / 35 / 0 |
| zonas | 102 | 90 / 75 / 52 | 90 / 66 / 0 |
| zonas2 | 71 | 70 / 57 / 50 | 70 / 28 / 0 |
| toxgrave | 23 | 23 / 23 / 13 | 23 / 23 / 0 |
| novas (minhas) | 53 | 49 / 42 / 41 | 49 / 25 / 0 |

- **B1: resolvido.** «mudei a fralda caiu da cama», «esta noite caiu da cama» e equivalentes avisam nos dois caminhos e ficam gravadas. «sofá» já não passa a «sopa».
- **B2: resolvido.** Os sinais graves de `bloq.txt` avisam na conversa e ficam em nota (com B3 quando vêm logo a seguir a outro perigo).
- **Regra 4: resolvida.** toxgrave: 112 com condição em 0 de 23 (eram 10). Uma falha minha à parte, ponto 2 da lista da 105.
- **V1: resolvido, e não o considero um afrouxamento.** Só saíram dois casos de `regressao.js`, que pediam registo direto, o contrário da regra 3. `perigo-conversa` tem casos equivalentes que carregam no botão e conferem tipos e horas. Não são palavra por palavra, por isso corri as duas frases exatas: sono 10:00 a 11:00 e nota da queda; queda 11:00 e fralda 12:00.
- Nenhuma frase de perigo dos meus ficheiros que a18b4a2 ou a 103 avisassem deixou de avisar.

## Regressões procuradas

- **Medicamentos:** 1936 leituras de be58f14, 0 erros de página, 0 medicamentos gravados sem confirmação, 0 doses preenchidas.
- **Frases sem perigo:** dia, zonas e zonas2, 742 leituras: 4 diferentes de a18b4a2, todas para melhor («caiu a ficha», «tombé comme une masse»), e 0 alarmes falsos em zonas e zonas2.
- **Alarmes falsos em frases do dia (161):** caixa 12 / 13 / 13, conversa 1 / 3 / 0.
- **Nas minhas 69 frases difíceis sem perigo:** caixa 47 / 44 / 44, conversa **16 / 2 / 0** (ponto 1).
- **Dados** 101, 102 e 103 para 104, voltar à 102 e outra vez 104: 0 em falta, 0 mudados. **Botões:** 30/30.
- **Testes do repositório:** perigo-conversa 688/688, dose-ouvida 638/638, toxicos 405/405, varios 109/109, voz-essencial saída 0.

## Erros de propósito

14 adaptados: **11 apanhados, 3 passam** (N2, N10, N13). Na ronda 7 passavam 4; N11 e N12 já são apanhados. N10 passa agora, creio que porque a expressão nova reconhece «tombée du...» por outro caminho (deduzido do código, não provado). N13 mudou de lugar no código.
Mais 4 meus para o código novo: N16 (112 com condição), N17 («sopa») e N18 (marcas iguais) apanhados; **N19 passa** (só conta a gravidade do primeiro perigo).

## PASSA PARA A 105

1. Mais alarmes falsos na conversa: «a creche não responde», «liguei à pediatra e não responde», «comeu mirtilos, ficou com a boca roxa», «se durmió a las 10 y todavía no se despierta». «a barriga está mole», «the nursery isn't responding» e «la crèche ne répond pas» avisam agora também na caixa, onde a 103 não avisava. O texto fica em nota.
2. Sem aviso em nenhuma versão: «não tá respondendo» e «se quedó muy flojito» (na conversa ficam em «Não percebi», visíveis; na caixa a app começa pelas perguntas), «he passed out», «deixei cair o Tomás» (lê-se sono). «às 11 não acordava» depois de uma queda dá 112 com condição e grava «Acordou».
3. Perigo e ação seguidos, sem pausa nem «e»: «está muito mole mamou às 10» fica uma só nota às 10:00, sem mamada. Com medicamento, a app avisa: «Falaste de Brufen, mas não ficou nenhuma toma».
4. Sete ou mais perigos na mesma frase: há seis marcas, e o sétimo recebe o texto do primeiro («caiu da cadeira às 14» gravado «Caiu da cama às 14»). É texto errado sem aviso, mas só com sete perigos.
5. pt «engasgou-se às 10» no meio de outras ações fica em «Não percebi», visível, e a app pergunta se «Engasgou-se» é medicamento.
6. fr «tombé du lit à 11h biberon à 12h», sem pausa: o biberão fica dentro da nota da queda.
7. «Triciclo», «Velotrol», «Columpio» e «Escadote» são propostos como medicamento. Nada é gravado sem confirmar.

## O que não testei

Telemóvel verdadeiro, voz verdadeira, iPhone, o «Verificar tudo», `zonas`, `zonas2`, `toxgrave` e `novas` às 21:00, e país Brasil fora das frases pt-BR.

## Comandos

`bash lote8.sh 15:00 novas bloq quedas toxgrave dia zonas2 zonas` · `bash lote8.sh 21:00 bloq quedas` · `python3 res8.py` · `node corre8.js <web-beta> extra.txt|extra2.txt|extra3.txt <saida> 15:00` (igual a `corre7.js`, mas responde «Não houve toma») · `node pares.js <web-beta>` · `python3 erros8.py` · `node ouvi.js` · `node dados.js 101,102,103` · `node tests/voz/correr.js --essencial --n 200 --sem-ponta --relatorio voz.md`
