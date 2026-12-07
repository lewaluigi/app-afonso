# Segunda verificação independente: 9e02e71..c2898b3

Revisor independente. Cópia limpa em `/tmp/rev-p1b` (`git clone /home/user/app-afonso` e `git checkout c2898b3`). O repositório original não foi alterado (`git status` limpo, sem worktrees novas). Versão anterior para comparar: worktree de `9e02e71` em `/tmp/rev-p1b-old`. Cópias com erros de propósito: `/tmp/rev-mut6`, `/tmp/rev-mut7`, `/tmp/rev-mut8` e `/tmp/rev-mut9` (esta última é minha). Todas as saídas estão em `/tmp/rev-p1b/rev/`.

Commits revistos: `ff69f62` (correções da verificação 1), `dfef99e` (relatórios parciais), `8ec36e5` (dúvidas a amarelo, hesitações coladas), `092320a` (casos da segunda corrida selada) e `c2898b3` (relatório final). Código: `web-beta/{ledger,vozfix,nlu,app,extras,lang}.js`. Testes: `tests/voz/{avaliar,correr,pares}.js`. Workflows: `apk.yml`, `apk-beta.yml`, `docs/live/apk.yml`.

## 1. O que verifiquei

1. Os 5 problemas da primeira revisão: li o diff e repeti as frases exatas na versão nova e na antiga.
2. Se algum teste ficou mais fraco: diff completo de `avaliar.js`, `correr.js` e `pares.js`; conjuntos escritos, sementes, `N`, `HORAS` e `INV`.
3. Casos especiais escritos à medida dos testes: procurei no diff de `web-beta/` nomes de medicamentos, alimentos, frases do gerador e formas de ruído.
4. Corri de novo o voz-essencial completo, `conversas.js` com 1000 e com 2000 conversas, 16 testes de `tests/assistente/` e o teste de ponta a ponta.
5. Testes extra:
   - pares e frases ambíguas com 4 sementes novas (1234, 98765, 42, 271828);
   - 80 frases escritas por mim, fora dos modelos do gerador, nas 5 línguas, na versão nova e na antiga (`rev/extra/frases*.json`, script `rev/extra/correr-frases.js`, que usa `frFix` e depois `lgPlan` como `correr.js`).
6. Mutações K=6, 7 e 8 do autor e uma mutação minha (K=9).
7. `retry()` simulada com `bash --noprofile --norc -eo pipefail`, como no GitHub Actions; cache do Gradle; `docs/live/apk.yml` comparado com `apk.yml`.

## 2. Comandos e resultados

| Comando | Saída | Linha de resumo |
|---|---|---|
| `node tests/voz/correr.js --essencial --relatorio rev/ess.md` | 0 | **Tudo a zero.** As tabelas são **idênticas** (diff vazio) às de `docs/relatorios/p1-voz-essencial.md`, sementes 2026 e 2033 (4 min 39 s) |
| `node tests/voz/correr.js --essencial --n 300 --pares-sementes 1234,98765` | **1** | Por cumprir: pares-1 pt-BR 1 perdido; pares-2 pt 2 perdidos e 3 trocados sem aviso; ambiguas-2 pt 1 hora errada sem aviso. pares-0 a 100 % |
| `node tests/voz/correr.js --essencial --n 300 --pares-sementes 42,271828` | **1** | Por cumprir: pares-2 en 1 hora errada sem aviso; ambiguas-1 es 1 trocado sem aviso. pares-0 a 100 % |
| `node tests/voz/conversas.js --n 1000` | 0 | `✓ Todos os invariantes cumpridos` (pt: 6848 ações, 11 perdidos, 30 horas erradas sem amarelo, 2564 a amarelo, 65,9 %) |
| `node tests/voz/conversas.js --n 2000` | 0 | `✓ Todos os invariantes cumpridos`. A tabela é **igual, número a número**, à de `p1-conversas-depois.md` |
| mutação 6 + `correr.js --essencial --n 300 --raiz /tmp/rev-mut6/web-beta` | 1 | pares-0 268 a 273/280; 7 a 12 trocados sem aviso. **Apanhada** (números iguais aos do autor) |
| mutação 7 (o mesmo) | 1 | ambiguas-0/1/2: 35 a 41 trocados e as horas erradas sem aviso por língua. **Apanhada** |
| mutação 8 (o mesmo) | 1 | pares-0 pt e pt-BR 279/280, fr 278/280; 1 a 2 perdidos. **Apanhada, mas por pouco** |
| mutação 9, minha: retirar a regra da «ordem de horas impossível» (`ledger.js`, `for (const x of [p, r]) if (!x._hq) x._hq = { why: 'which' };`) | **0** | **Tudo a zero: NÃO apanhada** |
| `tests/assistente/app.test.js` | 0 | 33/33 |
| `aprender.test.js` | 0 | 112/112 |
| `conversa.test.js` | 0 | 50/50 |
| `corrigir.test.js` | 0 | 138/138 |
| `dados.test.js` | 0 | 106/106 |
| `frases.test.js` | 0 | 33/33 |
| `hipoteses.test.js` | 0 | 16/16 |
| `hora-entre.test.js` | 0 | 19/19 |
| `nlu.test.js` | 0 | total 96,2 % / 3,8 % / 0,0 % (318 frases) |
| `pixel-94.test.js` | 0 | 46/46 |
| `registo.test.js` | 0 | 75/75 |
| `repetidas.test.js` | 0 | 138/138 |
| `respostas.test.js` | 0 | 662/662 |
| `sw-apk.test.js` | 0 | 9/9 |
| `vosk.test.js` | 0 | 33/33 |
| `voz.test.js` | 0 | 56/56 |
| `node tests/voz/ponta-a-ponta.test.js` | 0 | 650/650 de ponta a ponta |
| simulação de `retry()` com `bash -eo pipefail` (`rev/wf.txt`) | ver 7. | sucesso: 0; erro de rede 2 vezes e depois sucesso: repete e dá 0; erro de compilação: falha logo com 1 **e mostra o registo**; 5 erros de rede: 5 tentativas e depois 1 |
| `diff .github/workflows/apk.yml docs/live/apk.yml` | 0 | idênticos |

Todos os números dos relatórios que voltei a medir **batem certo**: voz-essencial, conversas com 2000, a saída dos testes antigos e as mutações 6, 7 e 8. Não corri `dados-live.test.js`, como pedido.

## 3. Os problemas da primeira revisão

| # | Problema | Estado | Prova |
|---|---|---|---|
| 3.1 | `retry()` não repetia nada com `bash -e` | **Corrigido** | `s=0; "$@" > … 2>&1 \|\| s=$?`. A simulação repete os erros de rede, falha logo num erro de compilação e mostra o registo |
| 3.2 | dose 13 vezes maior sem aviso | **Corrigido** | «dipirona 3 ml pelas nove e trinta e dois vírgula cinco ml às 13 e 30» dá 3 ml às 09:30 (hora a amarelo) e 2,5 ml às 13:30 (valor a amarelo). Antes dava 32,5 ml sem aviso. «às nove e quarenta e quatro mililitros de leite», «às dez e vinte e cinco ml de paracetamol», «at nine forty five ml of formula», «a las diez y veinte y tres ml de paracetamol» e «à neuf heures vingt-trois ml de paracétamol» ficam agora a amarelo (valor e hora) |
| 3.3 | temperaturas em pares | **Corrigido** | «tinha febre de 39 graus às 11 e 38 graus às doze e 30» dá 39 às 11:00 e 38 às 12:30 (antes: 39 às 11:38 e a segunda perdida). Também funcionam frases minhas: «a febre estava em 38,7 às seis da manhã e baixou para 37,2 às nove», «temperature was 38.4 at 7am and 37.6 at noon», «tenía 38,9 de fiebre a las seis y 37,5 a las diez», «il avait 38,6 de fièvre à sept heures et 37,4 à onze heures» |
| 3.4 | nomes de medicamentos misturados | **Corrigido quando a segunda dose traz o nome**, mas a correção trouxe uma **regressão** (ver 4.1) | «dei 2,5 ml de brufen às 10 e 5 ml de ben-u-ron às 16» dá Brufen e depois Ben-u-ron (antes: «Brufen Ben-u-ron»). As gramas dos sólidos passam a ser verificadas e os pares têm agora medicamentos diferentes |
| 3.7 | ordem de horas impossível | **Corrigido, mas nenhum teste o cobre** (ver 4.4) | «febre de 38,5 às 8 e 37,9 às 11» às 20:00 dá as duas horas a amarelo, com pergunta |
| 3.6 | `errs` e `limits` nos pares | **Corrigido** | `correr.js:162` conta agora também `s.limits` e `s.errs` |

## 4. Problemas encontrados (do mais grave para o menos grave)

### 4.1 (Grave, regressão, medicação) «outra vez», «de novo», «again», «otra vez», «encore»: a segunda dose passa a biberão

A correção de 3.4 (`web-beta/ledger.js:546-548`, variável `own`) trata qualquer palavra com 4 letras ou mais antes do valor da segunda parte como se fosse o nome de outro medicamento. Por isso tira o nome do primeiro. A segunda parte fica sem medicamento e é lida como biberão. A dose de medicamento desaparece do histórico, o que afeta o intervalo até à dose seguinte. Fica no lugar dela um «Biberão 2,5 ml» com a pergunta «Que leite?». Na versão `9e02e71` a dose ficava como medicamento (com o nome sujo, por exemplo «Brufen outra vez»).

| Frase (dita às 17:00) | Esperado | c2898b3 | 9e02e71 |
|---|---|---|---|
| «dei 5 ml de brufen às 9 e outra vez 2,5 ml às 15» | Brufen 2,5 ml 15:00 | **biberão 2,5 ml 15:00** | med «Brufen outra vez» 2,5 ml |
| «dei 5 ml de brufen às 9 e novamente 2,5 ml às 15» | Brufen 2,5 ml | **biberão 2,5 ml** | med «Brufen novamente» |
| «dei 5 ml de brufen às 9 e meia e ainda 5 ml às 15» | Brufen 5 ml | **biberão 5 ml** | med «Brufen ainda» |
| «dei 5 ml de brufen às 9 e de novo 2,5 ml às 15» | Brufen 2,5 ml | **biberão 2,5 ml** | med «Brufen novo» |
| «brufen 5 ml às 9 e outra vez 5 ml às 15» | Brufen 5 ml | **biberão 5 ml** | med «Brufen outra vez» |
| «dei 5 ml de dipirona às 9 e outra vez 2,5 ml às 15» (pt-BR) | Dipirona | **biberão** | med |
| «gave 5 ml of calpol at 9 and again 2.5 ml at 3» | Calpol | **bottle 2.5 ml** | med «Calpol again» |
| «gave 5 ml of calpol at 9 and another 2.5 ml at 3» | Calpol | **bottle 2.5 ml** | med «Calpol an other» |
| «le di 5 ml de dalsy a las 9 y otra vez 2,5 ml a las 3» | Dalsy | **biberón** | med «Dalsy otra vez» |
| «donné 5 ml de doliprane à 9 h et encore 2,5 ml à 15 h» | Doliprane | **biberon** | med «Doliprane encore» |
| «dei 5 ml de brufen às 9 e outra dose de 2,5 ml às 15» | Brufen | med **«Outra dose»** | «Brufen outra dose» |

Funcionam «depois», «mais tarde», «também», «a seguir», «pronto», «ahn», «later», «luego» e «ensuite». O gerador de pares nunca põe uma palavra destas entre as duas doses, por isso os testes não dão por isto.

### 4.2 (Médio, já existia) Segunda dose sem «ml»: perdida e nomes juntos

- «dei 2,5 ml de brufen às 10 e 5 de ben-u-ron às 16» às 17:00 dá **um só registo**, «Brufen Ben-u-ron» 2,5 ml às 10:05. A hora está a amarelo, mas o nome não, e a dose de Ben-u-ron perde-se.
- «… às 10 e 3 de ben-u-ron às 16» dá o mesmo (10:03).

Igual em `9e02e71`. Com «ml» na segunda dose funciona («e 7,5 ml de ben-u-ron às 16»). O mesmo padrão aparece com ruído na semente nova 1234: «dei 4 mil de brufen pronto as nove e 10 e tres tipo mil de ibuprofeno a 1 e dez» dá «Brufen mil ibuprofeno» 4 ml e a segunda dose perde-se.

### 4.3 (Médio, já existia) Uma hora dita no fim vale só para a última ação; a primeira fica «agora», sem amarelo

| Frase | Agora | Obtido |
|---|---|---|
| «dei 120 ml de leite materno e 30 ml de leite artificial às 10» | 11:00 | 120 ml às **11:00 sem amarelo**, 30 ml às 10:00 |
| «gave 120 ml of breast milk and 30 ml of formula at 10» | 11:00 | o mesmo |
| «biberon de 150 ml de lait maternel et 60 ml de lait artificiel à dix heures» | 11:00 | o mesmo |
| «tomó 120 ml de leche materna y 60 de fórmula a las nueve» | 10:00 | 120 ml às 10:00 sem amarelo |
| «deu 4 ml de brufen e 5 ml de ben-u-ron às duas da tarde» | 15:00 | Brufen às **15:00 sem amarelo** |

É a frase da própria nota da versão («120 ml de leite materno e 30 ml de leite artificial»), com uma hora no fim. Os pares do tipo leite não têm hora, por isso o teste não a cobre. Com a hora no princípio («às 10 dei 120 ml …») funciona.

### 4.4 (Médio, cobertura) A correção da «ordem de horas impossível» não tem teste

A mutação 9 apaga a regra nova (`ledger.js`, `out.forEach((r, i) => { const p = out[i - 1]; if (!r._vs … _hq = { why: 'which' } … })`). Com ela, o voz-essencial dá **Tudo a zero, saída 0**. Nenhum teste de `tests/` tem esta frase. O relatório diz que o caso foi corrigido, e foi, mas pode voltar a partir-se sem que nada falhe. A mutação 8 também só é apanhada por 1 ou 2 frases por língua.

### 4.5 (Médio) Com sementes novas, os pares e as frases ambíguas com ruído continuam a falhar

Com as 4 sementes novas, `pares-0` (sem ruído) fica sempre a 100 %. Com ruído há 8 frases que bloqueiam. O número é parecido com o da corrida selada 3 do autor (4 frases). Isto confirma que o relatório é honesto e que o 100 % com ruído vem das sementes usadas para afinar o código. Exemplos:

- «le di ibuprofeno a las o o sea nueve y cincuenta y cuatro ml» (es, ruído leve) dá Ibuprofeno **54 ml sem valor a amarelo**, às 10:23 (a hora está a amarelo). Esperado: 4 ml às 9:50, ou a dose a amarelo.
- «dei paracetamol as e onze e quarenta e seismil e» (pt, ruído forte) dá 11:46, sem dose e sem amarelo.
- «gave him um 5 ml of calpol calpol at eleven eleven and 2 ml of tylenol at 1pm uh» (en, forte) dá 11:11 sem amarelo, em vez de 11:00.
- «extrai cento e cinquenta e tipo ml da mama mama direita e 60 ml da esquerda» (pt, forte) dá uma só extração de 60 ml; o registo de 150 ml perde-se.
- «comeu 90 gramas de fruta é é e 50 gramas de banana» (pt-BR, leve) dá um só sólido, «fruta banana» 90 g.

### 4.6 (Menor) Outras frases minhas

- «fed 12 minutes left and 8 minutes right at quarter past three» dá **esquerda 6 e direita 6** (total 12 em vez de 20). Só a hora está a amarelo, os minutos não. Sem «at quarter past three» funciona (12 e 8). Igual em `9e02e71`.
- «gave 5 ml of Calpol at half past six and 2.5 ml of ibuprofen at ten to nine»: nome «Ibuprofen to» e hora 10:00 a amarelo («ten to nine» não é lido). «deu-lhe … 3 ml de brufen ao meio-dia» dá o nome «Brufen ao». Antes era igual ou pior.
- Amarelo a mais: «il a pris 2,5 ml de Doliprane à 8 h 30 et 5 ml à 14 h» põe a hora 08:30 e a dose de 5 ml a amarelo, e «deu às nove e quarenta e cinco três ml de brufen» põe a hora a amarelo. Nenhuma das duas é ambígua. É o custo da regra larga do fim de `vozFix` (`vozfix.js:316-322`), que trata qualquer «hora + números + ml» como ambígua.
- «38 e 2 às 7 e 38 e 9 às 10» e «left side 10 minutes, right side 7 minutes» vão para «Não percebi»: não é silencioso, mas perde-se o valor.

### 4.7 (Menor, CI) Pormenores de `retry()`

- Na última linha do passo Build (`apk.yml:242`, `apk-beta.yml:232`), `retry ./gradlew :app:dependencies … | grep … | head -20` manda os avisos `::warning::` e o registo de erro para o `grep`, que os filtra. Se este comando falhar, o registo não aparece. Como o `assembleRelease` corre antes, o risco é pequeno.
- A expressão `Could not (resolve|GET|…)` também apanha um erro que não é de rede, como uma dependência com a versão errada («Could not resolve all files for configuration»). Nesse caso há 4 esperas inúteis (60 + 120 + 180 + 240 s = 10 min) antes de falhar.
- Depois de 5 erros de rede, a função devolve 1 e não o código original.
- Cache do Gradle: correta. A chave depende do próprio ficheiro do workflow, com `restore-keys` por prefixo, e guarda `~/.gradle/caches` e `~/.gradle/wrapper`. A versão do Playwright está fixa e é instalada com 5 tentativas.

### 4.8 (Menor) Relatório

- `p1-RELATORIO.md` cita `p1-verificacao-independente-2.md` como «sem edições», mas esse ficheiro ainda não existe no commit.
- O relatório diz que a nota 3.4 foi corrigida, mas não refere a regressão 4.1.

## 5. Testes mais fracos? Casos especiais?

- **Não encontrei testes enfraquecidos.** Só mudaram 3 ficheiros de teste e nenhum conjunto escrito.
  - `avaliar.js` passa a verificar mais: as gramas (`g`) e um nome de outro medicamento junto ao certo conta como erro. Confirmei que a mutação 6 só é apanhada graças a isto.
  - `correr.js` passa de uma para duas sementes (2026 e 2033), acrescenta as frases ambíguas e conta também `limits` e `errs`.
  - `pares.js` acrescenta medicamentos diferentes e as gramas.
  - A semente principal (2026), o `N` por omissão, `HORAS` e `INV` não mudaram. Não há exceções engolidas.
- **Critério das frases ambíguas:** só se exige que nada saia errado sem aviso, e não 100 % de frases perfeitas. Acho a mudança **justificada**: metade das frases tem o sentido que a app não escolhe, e o comportamento honesto é pôr a amarelo. O critério deixa passar qualquer valor desde que o registo tenha `_hv`; na prática, é o que se pretende.
- **A opção `--pares-sementes` substitui** as sementes 2026 e 2033 (não as junta). Está documentado e não é um problema.
- **Casos especiais:** no código não há frases nem valores literais do gerador. Os nomes de medicamentos e as formas como «néàs» ou «onzeahn» só aparecem em comentários. Mas várias regras novas de `vozfix.js` copiam de perto as operações do ruído sintético de `gerador.js`:
  - `glue` («néàs», «onzeahn», «ummil»);
  - `ml` → «mil», «m l»;
  - as hesitações de `HESIT` metidas no meio de números («vinte tipo e uma»);
  - as condições do «o sea» espanhol.

  São regras gerais e de baixo risco, mas não está provado que sirvam com um reconhecedor real. É o mesmo reparo da verificação 1, nota 3.8.

## 6. Conclusão

**As correções pedidas foram feitas e os números publicados reproduzem-se.**
- As 5 falhas da verificação 1 estão corrigidas nas frases indicadas.
- `retry()` funciona com `bash -eo pipefail`.
- Os testes não foram enfraquecidos e ficaram mais exigentes.
- Voz-essencial, conversas (1000 e 2000), testes antigos, ponta a ponta e mutações 6, 7 e 8 dão exatamente o que dizem os relatórios.
- O relatório do autor é franco sobre o que piorou e sobre a corrida selada que falhou.

**Não aprovaria sem corrigir a regressão 4.1.** A correção dos nomes de medicamentos transforma a segunda dose num biberão sempre que se diz «outra vez», «de novo», «again», «otra vez» ou «encore», nas 5 línguas. Isto é pior do que o nome sujo de antes, porque a dose sai do histórico de medicação.

Recomendações:
- acrescentar ao gerador de pares palavras entre as duas doses («outra vez», «de novo», «again», «encore») e uma segunda dose sem «ml»;
- acrescentar um teste para a ordem de horas impossível (a mutação 9 passa hoje sem ser apanhada);
- acrescentar pares com uma só hora no fim para duas ações (4.3);
- continuar a guardar sementes seladas: com sementes novas, os pares com ruído ainda falham em cerca de 1 em cada 1000 frases.
