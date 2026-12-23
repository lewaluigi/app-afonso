# Verificação independente final da versão 102 (tarefas A e C)

**Veredicto: aprovado com reservas.** Há uma falha nova na junção (falha 1), que convém corrigir antes de publicar no live.

- Commit verificado: `10246c12598aea3e49696afaa8893c482e0a3e30` (cópia limpa em `/home/testes/a15-ver`, sem alterações no fim: `git status --short` vazio).
- Data: 22/12/2026. Tudo foi testado só nesta máquina, com servidor imitado. **Nada foi testado num telemóvel real**, nem no GitHub, nem no Supabase real.
- Os meus ensaios estão em `/home/testes/a15-ensaios`. Correm com `NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon`, a partir dessa pasta.

## O que piorou

**Falha 1, abaixo.** Um valor antigo pode ganhar ao mais recente na primeira sincronização depois de atualizar da 101. Não acontecia na 101 nem no commit `192e45f`; entrou com os dois últimos commits da junção.

| Versão (`APP=<web-beta> node motor2.js`) | Ficou o valor antigo |
|---|---|
| 102 (`10246c1`) | 171 de 300 |
| 102 anterior (`192e45f`) | 0 de 300 |
| 101, sem atualizar | 0 de 300 |

O ensaio força a situação (três telemóveis, mudanças por enviar ao mesmo valor, atualização antes de sincronizar). Os 171 em 300 não são a frequência com que acontece em casa.

## Falhas por gravidade

### 1. Média, nova: a mudança mais antiga apaga a mais recente ao passar da 101 para a 102

`web-beta/cloud.js:72`, em `edMerge`.

Situação: A e B, na 101, mudam o mesmo registo sem rede. A muda primeiro, B uma hora depois. Os dois atualizam para a 102 sem terem sincronizado, e B sincroniza primeiro. Fica o valor de A nos dois telemóveis, sem aviso. Também acontece se só A atualizar, mas esse caso cabe na exceção assumida (um telemóvel ainda na 101). Com os dois já na 102, não cabe.

Na app verdadeira (Chromium, código da 101 e depois da 102):

```
$ node real.js migra
✗ dois na 101 mudam o mesmo sem rede, atualizam e sincronizam: fica a última (150 ml, 3 h) · [[100,2,102],[100,2,102]]
```

Com o código da sincronização isolado:

```
$ node migra.js
102 atualiza: ambos · sincroniza primeiro A · 150 / 150 (a última mudança é 150)
102 atualiza: ambos · sincroniza primeiro B · 100 / 100 (a última mudança é 150)
102 atualiza: so o antigo · sincroniza primeiro B · 100 / 100 (a última mudança é 150)
```

Causa: a regra «quem escreveu isto não podia saber do que falta enviar daqui» foi feita para mudanças da 102, que têm a hora de cada valor. Um registo escrito na 101 não tem essa lista (`vt`), e então todos os seus valores contam como mudados agora, mesmo os que não foram tocados. Também afeta as definições, que são um só registo.

Probabilidade: baixa. A 101 abre primeiro com o código guardado e costuma sincronizar antes de se atualizar (li `sw.js` da 101, não o ensaiei). É preciso que essa sincronização falhe ou seja cortada, e que os dois tenham mudado o mesmo registo.

Correção experimentada numa cópia (`fix/`): a regra só vale se `mine` tiver a sua lista, com `isObj(mine.vt) && mine.vt.$ === mine.u &&` na condição. Resultado: `APP=$PWD/fix/web-beta node motor2.js` dá 0 de 300, e `node real.js migra` passa. **Não corri as zonas de testes com esta correção.** Falta também um ensaio deste caso: `vindo101` do `e14-motor.js` só atualiza depois de tudo sincronizado, e não está na lista que corre sempre.

### 2. Baixa, já existia em `192e45f`: repor uma cópia pode desfazer mudanças de outro telemóvel

Dois casos, ambos com a família ligada:

- `web-beta/backup.js:198`: quando a cópia preenche uma definição em falta (por exemplo o sexo), as definições inteiras passam a contar como mudadas agora. Se o outro telemóvel mudou o intervalo e o nome pouco antes e sincroniza primeiro, essas mudanças perdem-se.
- `web-beta/backup.js:200`: um registo da cópia mais novo substitui o deste telemóvel inteiro, sem passar pela junção. Perde-se o que aqui ainda não tinha sido enviado. O ecrã diz «fica a versão mais recente», mas não diz que é o registo inteiro.

```
$ node real.js preenche2 copiaNova
✗ o mesmo, com o outro telemóvel a sincronizar primeiro · [[null,"Bia","f"],[null,"Bia","f"]]        (devia ser 2.5, Bia Maria, f)
✗ repor a cópia mais nova do outro telemóvel não perde o que falta enviar daqui · [[90,"bolsou"],[90,"bolsou"]]   (devia ser 120, bolsou)
```

### 3. Baixa, já existia: mudar com o telemóvel desligado da família e voltar a entrar

`web-beta/cloud.js:62`. Sem família ligada, a hora de cada valor não é guardada e o registo conta como mudado inteiro. A nota que o outro telemóvel juntou entretanto perde-se.

```
$ node real.js desligado
✗ um desliga-se, muda o valor e volta à família; o outro juntou uma nota: ficam as duas · [[120,null],[120,null]]
```

### 4. Baixa, já existia: dois campos do mesmo medicamento

`web-beta/cloud.js:53`. Cada medicamento é um só valor. Se um telemóvel muda a hora e o outro o intervalo do mesmo medicamento, fica só a última das duas. Em medicamentos diferentes ficam ambas.

```
$ node real.js mesmoMed
✗ um muda a hora e o outro o intervalo do mesmo medicamento: ficam as duas · [["09:00,12"],["09:00,12"]]   (devia ser 21:00,12)
```

As falhas 2, 3 e 4 dão o mesmo resultado em `192e45f` (`APP=<web-beta de 192e45f> node real.js ...`).

## O que tentei partir e aguentou

- **App verdadeira ao calhas** (`fuzz.js`, novo): 2 a 4 telemóveis, relógios errados até 1 hora, pedidos e respostas perdidos, app reaberta a meio da sincronização, disco cheio, cópias repostas a meio, apagar e anular, definições, módulos, medicamentos, cuidadores, vacina e marco. Verifica o último valor de cada campo, os registos novos e apagados, o disco igual ao ecrã, os telemóveis iguais e que param de enviar.
  - `node fuzz.js 1-6 60`, `node fuzz.js 7-40 90` e `CHEIO=0 node fuzz.js 101-120 120`: 60 sementes, 0 más. A semente 3 rebentou à primeira por erro do meu ensaio (ele próprio escrevia no disco cheio); corrigido, `node fuzz.js 3-3 60` passou.
  - Limite: cada campo tem um só telemóvel a mudá-lo.
- **Sementes novas no simulador existente**: `node e14-motor.js <cenário> 1001-1200` para `tudo`, `duro`, `rico`, `tempos`, `nasce` e `ajustesrede`: 1200 sementes, 0 más.
- **Regras da junção** (`node prop2.js 80000`): 80 000 casos. O resultado não depende de quem junta. Com três telemóveis, a ordem deu diferenças em 297 casos. Os exemplos que vi eram uma lista vazia em vez de ausente e o fim de uma mamada; não vi os 297 um a um. Entre telemóveis isto acerta-se, porque o servidor fica com uma só versão.
- **Versões antigas** (`node velhas.js`): 16/16. Dados da 63, 81, 83 e 101 abrem completos, duas bases juntam-se sem perdas nem duplicados, e famílias com mudanças por enviar em registos **diferentes** não perdem nada.
- **Sono e mamada a correr, dois bebés** (`node real.js paraEtroca sonoTres doisBebes`): passaram.
- **Um telemóvel ainda na 101** (`LIVE=/home/testes/live node e14-motor.js lado101 1-60`): perde mudanças nas 60 sementes, como assumido. Em 3, os telemóveis ficaram diferentes, com a mesma hora em duas versões.
- `vindo101 1-100` deu 4 más. A que segui (57) já vinha da 101: dois telemóveis mudaram o registo no mesmo milissegundo.

## Ponto 2: conta Google, privacidade, cópias, SCHEMA_WANT

`node ponto2.js`: 14/14, pela interface.

- **Conta Google**: explica, pede início de sessão, mostra a conta e só apaga depois de confirmar. Com o servidor em erro, diz que não apagou. Só sai a conta de quem pediu; registos e família ficam.
- **Cópia de outro bebé**: aviso com os dois nomes e datas, nada mudado no ecrã nem no disco até confirmar. Ao repor mesmo assim, o perfil, os medicamentos e a vacina que o bebé já tinha não mudam.
- **Remover um bebé**: a chave das cópias e os dados dele saem; a chave do outro fica, também depois de reabrir.
- **Privacidade**: responsável, contacto e região do servidor marcados «POR PREENCHER». As duas frases falsas saíram.
- **SCHEMA_WANT = 2**, igual ao `supabase/schema.sql`.

O `diagnostico-real.yml` contra o servidor real **não foi corrido por mim**: tem de dizer «versão 2, tudo pronto» antes de publicar no live.

## Ponto 3: emulador (tarefa C)

Confirmado pela leitura e pelos testes (`emulador-arranque` 156/156):

- Não arranca em 3 tentativas: «Emulador indisponível», aviso, saída 0, a publicação continua (`tests/emulador/tentativa.sh`, `veredicto`).
- Falha de teste da app: estado «falhou», sem repetir, saída 1. Em `apk-beta.yml`, `porta` e `publicar` dependem de `emulador` e não correm.
- Se o emulador cair nas 3 tentativas já com a app aberta, bloqueia, porque pode ser culpa da app.

Os workflows não foram executados por mim.

## Zonas de testes

`node tools/verificar.js --zona <zona> --trabalhos 2`, com `LIVE=/home/testes/live`. Todas acabaram com «TUDO CERTO».

| Zona | Partes | Tempo |
|---|---|---|
| publicacao | 3 de 3 | 20 s |
| sincronizacao | 5 de 5 | 241 s |
| base | 4 de 4 | 601 s |
| copia | 9 de 9 | 697 s |
| dados | 31 de 31 | 1060 s |
| assistente | 3 de 3 | 23 s |
| linguas | 2 de 2 | 18 s |

A parte longa `linguas` só corre com `--tudo` e ficou por correr.

## Erros de propósito

`python3 mut.py` (saídas em `mut.txt`, `mutJ.txt` e `mutP.txt`): 21 erros, 16 apanhados, 5 passaram. Na junção corri os ensaios da junção e parte da zona dados, não a zona inteira.

**Passaram:**

| Erro | Onde | O que significa |
|---|---|---|
| J6: com mais de 4 cuidadores, fica o último a entrar em vez do primeiro | `cloud.js:94` | Comportamento visível sem ensaio |
| J8: aceita horas mais novas do que a versão do registo | `app.js:258` | Proteção contra dados estragados, sem ensaio |
| J9: registo mudado no próprio lugar conta como sem mudança | `app.js:174` | Não encontrei nenhuma chamada que o faça |
| J10: disco cheio, não esquece o que dizia enviado | `cloud.js:134` | Também passou `dados102e donos` (1-12) e 16 sementes do meu `fuzz.js`; parece proteção a mais |
| J11: a hora de uma definição inteira não conta para os valores de dentro | `cloud.js:48` | Quase inalcançável |

**Apanhados na junção (7):** apagar não conta como última ação; empate decidido por cada telemóvel; esquecer o que se tirou dos dois lados; sem a regra do que falta enviar; junta e não envia; o fim da mamada não segue os minutos; lista de horas de outra versão aceite.

**Apanhados no ponto 2 e no emulador (9):** repor muda registos existentes; bebé de outro perfil não reconhecido; chave não apagada; apagar conta sem sessão; SCHEMA_WANT 1; sair para a Google com registos só no ecrã; contacto de privacidade inventado; aviso só com um nome; falha da app contada como queda do emulador.

## Atalhos

- Não encontrei casos especiais para testes no código da junção, nem exceções novas engolidas.
- As comparações de testes que passaram a ignorar `vt` são legítimas: `vt` é informação interna, e o `e14-motor.js` confirma que pertence à versão certa.
- O `e14-motor.js` tem dois pontos fracos: com `apaga` só confirma que os telemóveis ficam iguais, e não se ficou a última ação; com `tempos`, não confirma as horas. Além disso para ao fim de 60 s por cenário, e numa máquina lenta passa com menos sementes (escreve quantas fez).

## O que não consegui verificar

- Telemóvel real, APK, ecrã bloqueado nativo, pasta de cópias do Android.
- Supabase e Google verdadeiros, e as execuções no GitHub.
- Com relógios errados, qual foi a última de duas mudanças simultâneas ao **mesmo** valor: a app decide pela hora do telemóvel, por isso ganha o relógio adiantado.
- A máquina estava partilhada com outros testes: os tempos acima não servem de medida.

## O relatório da equipa bate certo com o que medi?

Li `docs/relatorios/a-RELATORIO.md` (secções 4s e 4t) só depois de escrever o veredicto.

- «Ao juntar, fica o mais recente de cada valor»: certo entre telemóveis que só usaram a 102, com as exceções das falhas 2, 3 e 4. **Falso** na primeira sincronização de mudanças feitas na 101 (falha 1), que o relatório não refere. A secção «O que não muda» só fala de um telemóvel ainda na 101.
- «Medicamentos, cuidadores e módulos contam um a um»: certo. Os campos de cada medicamento não contam um a um, e isso não está dito.
- «O resultado é o mesmo em qualquer ordem»: quase sempre (ver as 297 exceções acima); os telemóveis acabam iguais na mesma.
- «19 erros de propósito, 19 apanhados»: não repeti essa lista. Com os meus, 5 de 21 passaram.
