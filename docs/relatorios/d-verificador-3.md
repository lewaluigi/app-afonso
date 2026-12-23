# Confirmação das últimas correções da 103

Commit verificado: 01ea3d6449ff4532ba490ef0e46fc6c5eb7e83cb, em clone limpo. Tudo correu no Chromium desta máquina, com servidores simulados em 127.0.0.1. Não alterei a app e não fiz commits nem push.

**Resultado:** os quatro achados estão corrigidos. Ao atacar estas linhas encontrei um defeito que me escapou na verificação anterior: a proposta de recuperação pode misturar dois bebés sem avisar. Já estava no 3744046 e não existia no 040fae2.

Os comandos correm em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/v5`, com `export NODE_PATH=/opt/node-tools/node_modules`.

## 1. Os quatro achados

| Achado | Estado | Comando | Saída |
|---|---|---|---|
| N-M1 | Corrigido; fica um resto (R2) | `node achados/novo.js removido_repartido` | Faltam 0 registos, com os 3 novos incluídos. Antes faltavam 39. |
| N-M2 | Corrigido | `node achados/novo3.js` | A cópia do Rui não fica marcada e existe 33 dias depois. |
| N-L1 | Corrigido | `node achados/novo.js saltar_relogio` | Com o relógio certo, volta a propor. |
| N-L2 | Corrigido | `node achados/novo2.js vazio_da_lista` | 0 apagados vivos. Antes eram 5. |

O meu guião antigo `novo2.js removido_saida` para a meio, porque procura uma cópia que a app já juntou numa só, de 202 registos. Não é defeito da app.

## 2. Achados novos

### R1. MÉDIO, a corrigir antes de publicar: num bebé vazio, a proposta junta as cópias de todos os bebés que passaram por esse lugar
**Passos (caso A)**
1. O telemóvel tem a Bia, com cópias. Os dados da app perdem-se, mas as cópias internas não.
2. A pessoa toca em «Continuar sem recuperar» e começa a Eva.
3. Os dados perdem-se outra vez. A app propõe recuperar e a pessoa aceita.

**Passos (caso B)**
1. Tudo se perde, recupera-se o primeiro bebé e deixa-se o Rui para depois.
2. Cria-se o Sol no lugar que era do Rui, e depois perdem-se só os dados do Sol.

- **Esperado:** volta só o bebé que a proposta mostra. O outro aparece em «Outros bebés».
- **Obtido no caso A:** a folha mostra só «Eva · 43 registos · recupera 103». Ficam 41 registos da Eva e 60 da Bia no perfil da Eva, sem pergunta.
- **Obtido no caso B:** a folha mostra «Sol · 33 registos · recupera 74». Ficam 74 registos, 41 deles do Rui.
- **Não se desfaz removendo e reabrindo:** a cópia do bebé removido já leva a mistura, e ao reabrir o Sol voltam os 74. A cópia só do Rui continua à parte.
- **Regressão:** no 040fae2, o caso A dava 60 da Bia e 0 da Eva, sem mistura. A causa é a junção de cópias que corrigiu o G1.
- **Sítio:** `web-beta/salvar.js`, `svIsMine`. Com `!bkHasData()`, qualquer cópia do lugar conta como do bebé aberto, e `svCheck` e `svget` juntam-nas todas.
- **Correção sugerida, não ensaiada:** com o telemóvel vazio, juntar só as cópias com a mesma marca, ou com o mesmo nome e data, da cópia proposta. As restantes vão para «Outros bebés».
- **Repetir:** `node achados/v5a.js vazio_dois_no_lugar`; `node achados/v5b.js`
- **Frequência:** raro. Exige duas perdas de dados com as cópias internas a sobreviver, e um bebé deixado por recuperar pelo meio.

### R2. LIGEIRO: um bebé que esteve em dois lugares, reaberto da cópia mais antiga, volta incompleto
- **Obtido:** faltam 4 registos e 2 apagados voltam vivos, sem aviso nem proposta. Reaberto da mais recente, que é a primeira da lista, volta tudo. A cópia recente continua guardada.
- **Saída:** pelo que o código faz, remover outra vez e abrir a mais recente deve resolver. Não ensaiei esta ordem.
- **Sítio:** `svnew` só junta cópias do mesmo lugar (`m.pre === f.m.pre`). Já era assim no 3744046 e no 040fae2.
- **Repetir:** `node achados/v5a.js dois_lugares`

### R3. LIGEIRO, artificial: bebé removido volta a ser proposto
- **Quando:** a marca interna do bebé perdeu-se e o nome foi corrigido antes de o remover.
- **Obtido:** a cópia com o nome antigo não fica marcada como removida. A app diz «Faltam registos» e oferece-a. Nada se perde.
- **Sítio:** `svGoneEnd`, na comparação `same`.
- **Repetir:** `node achados/v5a.js marca_e_nome`

## 3. Ataques sem problemas (`node achados/v5a.js`)

- **Mesmo nome e data:** dois Ruis, um depois do outro no mesmo lugar e ambos removidos. Cada um volta sozinho e inteiro.
- **Cópias sem marca de bebé:** ficam marcadas ao remover, reabrem inteiras e não deixam proposta falsa.
- **Remover e reabrir cinco vezes,** a registar e a apagar pelo meio: sempre igual, e o outro bebé não muda.
- **Família no bebé aberto enquanto se reabre outro do mesmo lugar:** o Rui volta com nome, data e registos, e não fica ligado à família. O bebé da família não muda. Ensaiei com a família criada de verdade. A entrada numa família foi imitada, gravando só a marca dela.

## 4. Sequências ao acaso e ensaios do repositório

- **acaso.js:** 25 sementes novas (900 a 921 e 930 a 932), com 24 sem falhas.
- **A 909 deu um falso alarme do meu guião:** o estrago cortou só a hora de mudança (`u`) de um registo. O registo continua completo no telemóvel e no ecrã, mas o guião não conta registos sem essa hora. Dá o mesmo no 3744046.
- **Ensaios do repositório:** juntar 30/30, perdas 52/52, salvar 101/101. Nenhum deles cobre o R1.
- **Não corri** os erros de propósito novos (D47 a D56) nem o «Verificar tudo» inteiro.

## Recomendação

Corrigir o R1, com um ensaio para os casos A e B, e repetir `juntar`, `perdas`, `salvar` e algumas sementes. R2 e R3 podem ficar para depois. O R1 é raro, mas acontece na função que serve para proteger os dados, sem aviso e sem forma simples de desfazer.

**Veredito: Não deve ser publicada neste commit, porque recuperar num bebé vazio pode misturar dois bebés sem avisar (R1, regressão); com o R1 corrigido e ensaiado, não vejo outro impedimento.**
