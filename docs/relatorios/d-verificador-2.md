# Nova verificação independente da versão 103

Commit verificado: 3744046, num clone limpo novo. Tudo correu no Chromium desta máquina, com servidores simulados em 127.0.0.1. Nada foi testado num telemóvel nem no emulador. Não alterei a app nem `/home/user/app-afonso`, e não fiz commits nem push.

**Resultado:** os 12 achados anteriores estão corrigidos. Um deles, L7, foi confirmado só em parte. Não encontrei nenhum GRAVE. Há 2 achados MÉDIOS, em sequências raras de remover bebés, e 5 LIGEIROS. Dois dos LIGEIROS são dos testes e do relatório, não da app.

Os comandos correm em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/v4`, com `export NODE_PATH=/opt/node-tools/node_modules`. Os guiões estão em `achados/`, sem commit.

## 1. Achados anteriores, um a um

| Achado | Estado | Comando | Saída |
|---|---|---|---|
| G1 | Corrigido | `node achados/perde_novos.js`; `node achados/ressuscita.js` | Apagados vivos 0, correções perdidas 0, novos em falta 0. Os 5 apagados continuam apagados, com o mês em falta e com o mês ilegível. Antes: 6 vivos, 2 correções perdidas, 3 novos em falta, e 5 de 5 vivos. |
| M1 | Corrigido no caso relatado | `node achados/alvo.js remover_estragado` | 3 de 3: a cópia com os 199 registos fica, marcada como removida. Os achados N-M1 e N-M2 estão ligados a esta zona. |
| M2 | Corrigido | `node achados/alvo.js mistura_marca` | Logo a seguir: 5 registos antes e 5 depois, e a app pergunta. Depois de reabrir, a cópia aparece em «Outros bebés». Aí o meu guião antigo para com «sem botão svget», porque esse botão já não existe. É o comportamento certo. `juntar.js outro_bebe` confirma-o. |
| M3 | Corrigido | `node <migrar.test.js> http://127.0.0.1:8931/` | 111/111 |
| L1 | Corrigido | `node achados/alvo2.js` | 5/5. «Apagados recentemente» tem 13 antes e 13 depois. Um ficheiro antigo ressuscita 0 de 12. |
| L2 | Corrigido | `node achados/alvo.js pendente_sem_copias` | Cópias dos últimos 7 dias e a completa, de 199 registos |
| L3 | Corrigido | `node achados/diarias.js` | 7 cópias diárias de 7 dias diferentes em 10 dias |
| L4 | Corrigido, com o limite que o relatório admite | `node achados/alterado.js` | A cópia com os 29 valores certos fica |
| L5 | Corrigido | `LIVE=$PWD/achados/live node tests/assistente/salvar2/corte.js` | 16/16, com a rede cortada em quatro pontos. Fica um resto, no N-L3. |
| L6 | Corrigido | `publicar.sh` sem as linhas git, numa cópia, e depois `python3 tests/play/verificar.py` | 121/121 antes e depois |
| L7 | Corrigido por leitura | `node tests/assistente/salvar.test.js` | 101/101. O teste passou a comparar com os registos do outro bebé, sem olhar às letras. Tentei provocar o falso alarme antigo, mas não consegui, nem com o teste velho. |
| L8 | Corrigido | `bash achados/apk/faz.sh` | Excluir só uma subpasta é recusado: «root não está todo excluído da cópia». As regras dos dois workflows são aceites. |

## 2. Achados novos

### N-M1. MÉDIO: um bebé removido com cópias repartidas não se consegue voltar a juntar pelas cópias internas
**Passos**
1. Um bebé tem uma cópia completa (199 registos) e perde um mês.
2. A pessoa fecha a proposta sem recuperar e regista mais 3 coisas. Fica uma segunda cópia, de 163 registos.
3. Remove o bebé. Em Recuperar dados, abre a cópia mais recente como outro bebé.

- **Esperado:** a app propõe o que está na outra cópia, ou deixa recuperá-la aí.
- **Obtido:** faltam 39 registos e não há proposta, nem depois de reabrir. Tocar na cópia de 199 responde «Esse bebé já está neste telemóvel. Abre-o e recupera aí.», mas o bebé já está aberto e aí só há esse mesmo botão.
- **Outra tentativa:** remover o bebé outra vez e abrir a cópia de 199 traz os 39, mas faltam os 3 novos. As cópias saem ao fim de 30 dias.
- **Saída possível, não ensaiada:** exportar um JSON de um dos lados e importá-lo no outro.
- **Sítio:** `web-beta/salvar.js`, em `svIsMine` e `svget` (excluem `m.gone`), `svnew` (abre só essa cópia) e `svPut` (recusa).
- **Repetir:** `node achados/novo.js removido_repartido`; `node achados/novo2.js removido_saida`
- Sem estragos por resolver não acontece: `node achados/novo3.js removido_normal` deixa uma só cópia e tudo igual.

### N-M2. MÉDIO, raro: remover um bebé marca para apagar as cópias de outro bebé que ninguém removeu
**Passos**
1. O telemóvel tem a Bia e o Rui, ambos com cópias. Os dados da app apagam-se.
2. Recupera-se a Bia e toca-se em «Continuar sem recuperar» para o Rui. A app diz que as cópias não se apagam.
3. Cria-se um terceiro bebé, que fica no lugar do Rui, e depois remove-se.

- **Esperado:** a cópia do Rui não muda.
- **Obtido:** a cópia do Rui (52 registos) passa a removida. Com o relógio avançado 33 dias, há 0 cópias dele. A cópia continua visível na lista até lá.
- **Antes:** no 040fae2 a cópia desaparecia logo. O defeito é anterior, falhou-me na primeira verificação e agora está mais brando.
- **Sítio:** `web-beta/salvar.js`, `svGoneEnd`: `else if (!m.gone) mark.push(...)` não compara o bebé.
- **Repetir:** `node achados/novo3.js rui_marcado`

### N-L1. LIGEIRO: «Continuar sem recuperar» com o relógio adiantado cala propostas futuras
- **Passos:** tocar no botão com o relógio 400 dias à frente, acertar o relógio e perder outro mês.
- **Obtido:** a app diz «Não há cópias internas com o que falta», mas há uma. Ela continua disponível em Mais, Recuperar dados.
- **Sítio:** `svskip` grava a hora do telemóvel em `svSkip`, e `svCheck` compara com ela. Já existia no 040fae2.
- **Repetir:** `node achados/novo.js saltar_relogio`

### N-L2. LIGEIRO: num telemóvel vazio, escolher na lista uma cópia antiga mostra vivos registos apagados depois
- **Obtido:** 5 de 5 aparecem vivos. Ao reabrir, a app diz «Faltam registos… recupera 5». Aceitar volta a apagá-los, o contrário do que a frase dá a entender. O estado final fica certo, sem diferenças.
- **Sítio:** `svTombs` não faz nada com o telemóvel vazio, e `svget` usa o registo vivo da cópia escolhida.
- **Repetir:** `node achados/novo2.js vazio_da_lista`

### N-L3. LIGEIRO: app morta no primeiro pedido da recomposição, e sem rede a seguir
- **Obtido:** a app não abre (ERR_FAILED) até haver rede. Com rede, volta com todos os registos.
- **Nos outros dois pontos ensaiados** (depois da página e a meio dos ficheiros) abre bem.
- **Sítio:** `web-beta/app.js`: os ficheiros guardados saem da cache antes de haver novos, e só a própria página os sabe repor.
- **Repetir:** `LIVE=$PWD/achados/live node achados/morta.js` (10/12)

### N-L4. LIGEIRO, no teste e no relatório: D39 não é apanhado
- **Comando:** `N=1 python3 docs/relatorios/d-erros-103.py D39`. Passou sem ser apanhado em 4 corridas de 4.
- **Causa:** no ensaio `familia_sem_copias`, a app ainda não avançou o ponto até onde já leu a família, e por isso pede tudo de qualquer maneira.
- **A app está certa:** com 600 registos e três sincronizações antes do estrago, a app verdadeira recupera tudo. Com o erro D39 faltam 120. Guião: `achados/j600.js`.

### N-L5. LIGEIRO: a maior parte do código novo não está coberta por testes
Ver a parte 4.

## 3. O que ensaiei sem problemas

- **Sequências ao acaso:** 44 sementes novas (700 a 743), com 45 passos cada: 1980 verificações, sem falhas. Comando: `node achados/acaso.js todas 700 44 45`.
- **Vários bebés:**
  - Um terceiro bebé no lugar de um removido recupera só o dele.
  - Três bebés com um mês em falta, e sem a marca do bebé, voltam iguais, cada um só com o seu.
  - Com tudo apagado, o segundo bebé volta completo a partir de cópias repartidas.
- **Recomeçar depois de tudo apagado:** com o mesmo nome e data, junta. Com outra data ou sem nome, não junta.
- **Família de dois telemóveis:** recuperar de uma cópia não desfez o que o outro repôs ou corrigiu. Os dois ficaram iguais.
- **Relógio dois anos adiantado e depois certo:** volta o último estado.
- **Duas janelas:** uma recupera enquanto a outra regista 25 vezes. Nada se perde, nem no ecrã nem no telemóvel.
- **Telemóvel cheio ao recuperar:** a app diz que não há espaço e não estraga nada. Com espaço, recupera tudo.
- **Tempo de arranque,** com o processador 4 vezes mais lento:

| Registos | Cópias | Primeiro ecrã | Até à proposta |
|---|---|---|---|
| 9000 | 9 | 1,2 s | 2,5 s |
| 6000 | 28 | 1,2 s | 3,7 s |
| 15000 | 13 | 1,6 s | 4,1 s |

- **Ensaios do repositório:** juntar 22/22, corte 16/16, perdas 52/52, salvar 101/101, voltar 51/51, soaqui 29/29, atualizar-partida 6/6, aviso-anular 25/25, migrar 111/111, Play Store 121/121. Em `14-adversarial.js`, os casos `fecho` e `fechoduas` passaram.

## 4. Erros de propósito novos

Foram 14, todos no código mudado (`python3 achados/mut2.py`). **Só 4 foram apanhados.**

- N1 a N10 correram contra juntar, perdas, salvar, voltar e soaqui.
- N11 e N12 correram contra corte e atualizar-partida.
- N13 e N14 correram contra 14-adversarial.
- O resto do «Verificar tudo» não correu contra eles.

| Erro | Resultado |
|---|---|
| N1 perde-se o que outra janela registou enquanto se remove o bebé | apanhado (perdas) |
| N2 da lista entra a versão velha de cada registo | não apanhado |
| N3 sem estragos visíveis, só se olha para a cópia mais nova | não apanhado |
| N4 as cópias já vistas não entram na junção | não apanhado |
| N5 as cópias de outro bebé no mesmo lugar não são ditas | apanhado (juntar) |
| N6 a cópia de outro bebé junta-se à do que está aberto | apanhado (juntar) |
| N7 o perfil antigo volta por cima do da família | apanhado (perdas) |
| N8 só 2 cópias soltas em vez de 20 | não apanhado |
| N9 o que se escolheu não recuperar entra na proposta seguinte | não apanhado |
| N10 ao recuperar da lista, não entram as marcas de apagado | não apanhado |
| N11 a recomposição aceita um 404 no lugar de um ficheiro | não apanhado |
| N12 a recomposição aceita a página velha | não apanhado |
| N13 a passagem do GitHub não relê o que outra janela mudou | não apanhado |
| N14 fechar a folha durante a espera não cancela a passagem | não apanhado |

Do N2 mostrei o dano: desfaz 3 correções em 3 (`achados/novo4.js`). Com o N10, o mesmo guião não mostrou dano. Dos outros não apanhados não provei dano. Alguns, como o N4, podem ter pouco efeito na prática.

## 5. Afirmações de d-RELATORIO.md

| Afirmação | Conferida |
|---|---|
| juntar: 9 em 22 no c5876ab e 22 em 22 agora | Certa, repeti as duas |
| 27 sementes e 1215 verificações sem falhas | Certa na saída guardada (3 vezes 405). As minhas 44 também não falharam. |
| «Os erros de propósito dele […] passaram a ter teste (D31 a D40)» | **Errada num caso:** 9 de 10 são apanhados, falta o D39. De D31 a D46 são 15 de 16. |
| «Os números têm o comando e a saída guardada»; onde não, está escrito | **Incompleta:** `d-erros-103-saida.txt` só tem D1 a D30 («30 de 30 apanhados»). Falta a saída de D31 a D46, e isso não está dito. |
| «Tudo o que encontrou foi corrigido» | Certa para os casos relatados. Convém juntar N-M1 e N-M2 a «Fica por resolver». |
| 7 dias com uso; mais de 20 cópias soltas | 7 dias confirmados. O 20 está no código, mas nenhum teste que corri o verifica (N8). |
| L4: «Recuperar» não troca os valores | Coerente com o código, que compara a hora do registo. Não carreguei no botão nesse caso. |
| `fecho` e `fechoduas` | Passam. Não confirmei que `fecho` falhava antes. |

## 6. O que não foi possível ensaiar, e notas

- Não ensaiei telemóvel real, emulador, APK completo, GitHub Actions nem servidores verdadeiros. Também não corri o «Verificar tudo» inteiro.
- Durante alguns minutos tive três processos pesados em vez de dois. Um deles foi `tools/verificar.js --help`, que ignora o `--help` e começa a verificar tudo. Parei-o pelo id.

## Recomendação

Antes ou logo depois de publicar:
1. Em `svGoneEnd`, marcar só as cópias do bebé removido.
2. Deixar recuperar, no bebé reaberto, as outras cópias removidas dele.
3. Corrigir o ensaio do D39 e guardar a saída de D31 a D46.

Os dois MÉDIOS exigem sequências raras, e as cópias ficam visíveis 30 dias. Não justificam, a meu ver, segurar a versão.

**Veredito: Pode ser publicada, porque o achado grave e os médios da primeira verificação estão corrigidos e não encontrei nenhuma perda ou mistura de dados em uso plausível; ficam dois casos raros de remoção de bebés por corrigir.**
