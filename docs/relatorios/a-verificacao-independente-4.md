# Verificação independente final: tarefas C (emulador) e A (versão 102)

Data: 22/12/2026 · versão da app 102 · commit `b5ea84c` · cópia limpa `/home/testes/a12-ver` (sem alterações no fim: `git status` vazio).
Os erros de propósito foram feitos em cópias à parte. Os relatórios `a-*` e `c-*` só foram lidos depois dos ensaios.

## Veredicto

- **Versão de testes: aprovo com reservas.**
- **Live: aprovo com reservas, e só depois de uma condição:** correr o `diagnostico-real.yml` com o código da 102 e ver «versão 2, tudo pronto». Essa execução ainda não existe.

Não encontrei nenhuma falha da app que perca dados, misture bebés na cópia ou apague a conta errada. As reservas são uma condição por cumprir, buracos nos testes e relatórios com afirmações que não são verdade.

## O pior primeiro

1. **Condição do live por cumprir (bloqueia só o live).** As únicas execuções do `diagnostico-real.yml` são de 16/12 (49691936711 e 49696524081). A segunda foi com a app **101** e o commit `a06a9d2`: «Versão 2 (esta app espera a 1)», quatro «Pronto.». Mostra que o servidor está na versão 2 e tem a `gaccount_del`, mas não é o ensaio pedido com a 102.
2. **Média, teste: a promessa «cifrado antes de sair» quase não tem teste.** A app está certa (ensaio meu: `rec_push` leva só `id`, `u` e `d`). Mas:
   - com o registo inteiro enviado **às claras** ao lado da cifra (B1), 12 ensaios de sempre passaram;
   - com a cifra trocada por simples base64 (B2), passaram `servidor`, `dois-bebes`, `mutacoes`, `adversarial`, `adversarial2`, `adversarial3`, `adversarial4` e `robustez`. Só o `dados102` falhou, e por a 101 não conseguir ler o que a 102 enviava, não por alguém ver que faltava a cifra.
   Falta um teste que olhe para o corpo do `rec_push`.
3. **Média, teste: «se mudaram o mesmo campo, fica a última» não tem teste que o prove nos ensaios que corri.** A app está certa (100 às 2000, 150 às 3000: ficam 150 nos dois telemóveis). Com a regra invertida (B3) ficam 100 nos dois, e passaram `mutacoes`, `adversarial3`, `adversarial4`, `adversarial7`, `dados102c` (`simCerto` e `simRede`) e `dados102b` (`mesmoRegisto`, `definicoes`, `relogioEmpate`).
4. **Média, alcance do emulador: não testa a página da 102.** O APK abre o site publicado. Nas execuções de hoje lê-se «versão da app na página: 101». Provam o APK novo, não a 102 dentro do Android. Depois de publicar, é preciso ver a execução do emulador que o deploy lança quando o `sw.js` muda.
5. **Baixa, privacidade: falta dizer que a app guarda no telemóvel o texto do que foi dito.** Ficam as últimas 12 frases ouvidas (`nbLog`, `hipoteses.js:85`), até 50 mal percebidas (`lgMiss`, `ledger.js:1760`) e, segundo o comentário do código, até 200 exemplos confirmados (`lgEx`). Confirmei o `nbLog` num ensaio; os outros dois só por leitura. A página fala em «o que a app aprendeu com as tuas correções», que não chega. Não sai do telemóvel sem a pessoa o enviar.
6. **Baixa: os testes de tempo falham com a máquina carregada.** Ver a secção das zonas. No GitHub passam.

## Requisitos

| Requisito | Resultado | Prova |
|---|---|---|
| A: apagar a conta Google a partir da app | Cumprido (servidor imitado) | 14 verificações minhas, com PKCE, sessão e conta com estado: nada se apaga antes de confirmar; chama `gaccount_del` com a sessão certa; erro 500, função em falta e 401 não dizem «apagada»; aviso se a conta é outra; registos e família iguais |
| A: página de privacidade | Cumprido, com a falta do ponto 5 | Responsável, contacto e região «POR PREENCHER». Conferi com o código e com o `schema.sql`: sem funções ligadas não há pedidos para fora; um registo apagado mantém o conteúdo; ficheiro da cópia sem nome nem data de nascimento; 7 dias, 10 ligações e 12 medições do pediatra; 14 cópias no GitHub antigo |
| A: cópia de outro bebé | Cumprido | Aviso com os dois nomes; «Não repor» deixa tudo igual, também ao reabrir; «Repor mesmo assim» não muda nome nem data; o mesmo aviso em «Importar JSON»; gémeo com outro nome é outro bebé |
| A: chave apagada ao remover um bebé | Cumprido | IndexedDB com duas chaves, depois só a do outro bebé; um bebé novo com o mesmo número não herda a chave |
| A: `SCHEMA_WANT = 2` | Cumprido | Versão 2: quatro «Pronto.»; versão 1: pede para atualizar; sem `gaccount_del`: diz o que falta |
| A: diagnóstico real antes do live | **Por cumprir com a 102** | Ponto 1 |
| C: 3 tentativas com espera | Cumprido | Execução 50996883912: três tentativas, esperas de 30 e 60 s |
| C: arranque a frio e tempo maior | Cumprido | `-no-snapshot` e 1200 s nas três tentativas; AVD criado de novo |
| C: «indisponível» não bloqueia | Cumprido | Mesma execução: verde, com o aviso «Emulador indisponível» |
| C: falha da app bloqueia | Cumprido | 50996869166 e 50996895978 vermelhas; `porta` e `publicar` saltados |
| C: `apk.yml` do live | Preparado, não ativo | O atual não tem emulador. O `docs/live/apk.yml` tem, e só entra com o `docs/live/publicar.sh` |

Comando dos ensaios A: `NODE_PATH=/opt/node-tools/node_modules node <pasta>/meu.js /home/testes/a12-ver/web-beta`. Saída: **39/39**.
Os guiões e saídas estão em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/ver12` (`meu.js`, `junta.js`, `transcr.js`, `mut-emu.py`, `mut-app*.py`, `mut-app*.txt`, pasta `z/`).

## Testado localmente: as zonas

`node tools/verificar.js --zona <zona> --trabalhos 1`, das 07:08 às 08:41, com outros testers na máquina (carga de 3 a 16 em 4 processadores).

| Zona | Resultado |
|---|---|
| base | **Falhou** no `tempo` (máximo 126 ms, limite 100). `app` 33/33, `registo` 75/75, `facil` 820/820 |
| copia | Tudo certo, 9 de 9: `copia` 233/233, `robustez` 47/47, `dois-bebes` 22/22, `adversarial` 31/31, `adversarial2` 20/20, `adversarial5` 32/32, `adversarial6` 22/22, `adversarial7` 45/45, `adversarial8` 11/11 |
| sincronizacao | Tudo certo, 5 de 5: `adversarial3` 40/40, `adversarial4` 18/18, `mutacoes` 54/54, `servidor` 199/199, `esquema` 35/35 |
| dados | Tudo certo, 21 de 21, com dados das versões 63, 81, 83 e 101 abertos na 102 |
| assistente | **Falhou** no `respostas` 659/662 (três respostas de 105 a 130 ms). `guia` 112/112, `nlu` passou |
| linguas | Tudo certo: `lingua-escolha` 56/56, `brasil` 4442/4442 |
| voz | Tudo certo, 16 de 16; `voz-essencial` «Tudo a zero», `ponta-a-ponta` 650/650 |
| atualizacao | Tudo certo: 32/32 e 9/9 |
| publicacao | Tudo certo: 156/156, 16/16, 110/110 |

As duas falhas são de tempo de resposta:
- `respostas`: repetido, deu 661/662 e depois **662/662**.
- `tempo`: **nunca passou aqui**. Corrido alternadamente com a 101, nove vezes cada, os máximos foram de 109 a 264 ms na 101 e de 102 a 304 ms na 102: a 101 falha da mesma forma. No GitHub passou, com 63 ms. Concluo que é a carga da máquina, mas localmente não o vi verde.

Partes longas (`--tudo`: `linguas` completa e `conversas`): não corridas aqui, verdes no GitHub.

## Testado no GitHub (só leitura, commit `b5ea84c`)

| Execução | Esperado | Visto |
|---|---|---|
| 50996856409 normal | verde | Verde. 46 de 46 no emulador API 36. `publicar` saltado (não é o `main`) |
| 50996869166 E1 | vermelha | Vermelha: 39 de 44, `porta` saltada, sem repetir |
| 50996883912 E6 | verde, indisponível | Verde: três `nao-arrancou`, «Emulador indisponível», «O APK NÃO foi testado» |
| 50996895978 E7 | vermelha | Vermelha: 1.ª não arrancou, 2.ª falhou, bloqueou |
| 50996851969 APK do live | verde | Verde. API 36: 45 de 45. **API 23: não testado**, o APK nem instala nessa imagem (`INSTALL_FAILED_NO_MATCHING_ABIS`) |
| 50996857272 Verificar tudo | verde | Verde: nove zonas com `--tudo` e 113 de 113 erros de propósito do emulador |

## Não testado num telemóvel real

Tudo. Apagar uma conta Google verdadeira também nunca foi ensaiado por ninguém.

## Erros de propósito

**Emulador, 15 de 15 apanhados** (`mut-emu.py`, contra `node tests/emulador/arranque.test.js`): falha da app sai com 0; falha repetida; `falhas.txt` ignorado; só 2 tentativas; indisponível bloqueia; arranque com snapshot; veredicto com `continue-on-error`; terceira tentativa que nunca corre; `publicar` da versão de testes sem esperar; `publicar` do live com `always()`; `correr.js` não escreve falhas; três quedas com a app aberta não bloqueiam; APK novo em falta aceite; live testa o publicado; limite de 30 s.

**App, 15 de 18 apanhados** (cópia de `web-beta/`):

| Erro | Resultado |
|---|---|
| A1 chama `gvault_del` em vez de `gaccount_del` | apanhado, `servidor` |
| A2 erro do servidor engolido, diz «apagada» | apanhado, `servidor` |
| A3 `SCHEMA_WANT = 1` | apanhado, `servidor` |
| A4 sem aviso de outra conta Google | apanhado, `servidor` |
| A5 cópia de outro bebé sem aviso | apanhado, `dois-bebes` |
| A6 «Repor mesmo assim» muda o perfil | apanhado, `copia` |
| A7 nome errado no aviso | apanhado, `dois-bebes` |
| A8 chave não apagada ao remover | apanhado, `copia` |
| A9 apaga a chave do bebé aberto | apanhado, `copia` |
| A10 importar sem pergunta | apanhado, `dois-bebes` |
| A11 `rec_push` leva o tipo de registo às claras | **passou** em 4 ensaios (mesmo buraco do B1) |
| A12 privacidade com a região preenchida | apanhado, `play` |
| A13 a marca da conta apagada fica | apanhado, `servidor` |
| A14 cópia sem dizer de que bebé é | apanhado, `copia` |
| A15 privacidade: a conta Google «não identifica» | apanhado, `play` |
| B1 registo inteiro às claras | **passou** em 12 ensaios; o meu apanha-o |
| B2 sem cifra (base64) | apanhado só de forma indireta, `dados102` |
| B3 fica a mudança mais antiga | **passou** nos ensaios do ponto 3 |

Honestidade sobre o método: na primeira volta o meu guião estragava o `cloud.js` em B1 e B3 e dava-os como apanhados por engano. Corrigi e repeti; valem os resultados da tabela. B1 e B3 não foram corridos contra a bateria inteira. Uma corrida do `adversarial8` com o B3 foi cortada pelo meu limite de tempo e não conta.

## Atalhos

Comparação com `6c48a05`. **Não encontrei** casos especiais para frases de teste na app, testes desligados, nem testes que passaram a não verificar nada.
- Dois testes que passavam sempre no `respostas.test.js` (`ok(true, …)` e `… || true`) passaram a verificar mesmo.
- Resultados esperados que mudaram, com razão: esquema 1 para 2 e 13 para 14 funções; «1 registos» para «1 registo».
- Resultado esperado que mudou **por decisão de quem fez**: um 403 sem código deixou de mandar correr o `schema.sql` e passou a dizer que a chave foi recusada. Está dito no relatório A.
- As esperas fixas de `lingua-escolha`, `vosk` e `hipoteses` passaram a esperar pela condição. O que é exigido não baixou.
- As exceções engolidas nos ensaios novos são poucas; as que vi no ciclo principal contam a falha como erro.
- Cenas que falham por limites conhecidos ficaram **fora** da verificação de sempre: `sim101`, `cheiaEnvia`, `quaseCheio`. Está escrito no código e no relatório, mas um «tudo verde» não as inclui.

## Os relatórios dizem a verdade?

**`a-RELATORIO.md`, errado ou desatualizado:**
1. «o diagnóstico confirmou «versão 2, tudo pronto» **antes de a 102 ir para o live**»: a 102 não está no live e a execução foi com a 101.
2. «juntada ao `main` ao publicar» e «Está assim no live até os preencheres»: ainda não aconteceu. O `web/` continua na 101.
3. «A Parte A não toca na voz» e «Nenhum número da voz mudou»: já não é verdade. Mudaram `vozfix.js`, `hipoteses.js` e `ledger.js`, e o próprio relatório conta as correções das gotas mais abaixo.
4. Cabeçalho de 16 de dezembro num texto com ensaios de 22; `verificar.py` 98/98, quando agora são 110; «Testado no GitHub: preenchido depois de publicar», quando já há execuções.
5. A conta Google sem email aparece como falha que fica, quando a secção 4g a dá como corrigida.
6. Certo e bem dito: a sincronização antiga por GitHub ainda junta dois bebés em silêncio (não a ensaiei). Não é a cópia, mas é uma mistura calada que continua na 102.

**`c-RELATORIO.md`, errado ou exagerado:**
1. «No Android 6 a app instala e abre»: nas execuções do live citadas que vi (50943069993) e na de hoje, a app **nem instala** na API 23. O caso «parcial» precisa de uma variante que só o `apk.yml` novo constrói; não encontrei execução nenhuma com ela.
2. A tabela diz «APK do live, API 23 e 36: verde». O verde da API 23 é «não testado».
3. Não cita as execuções do commit atual.
4. Confirmei que é verdade: a linha do porto 5037 aparece também nas execuções verdes; não era ela a causa. Também certos: 156/156, 16/16 e 99 de 99 na execução citada (hoje 113 de 113).

## O que não verifiquei

- Telemóvel real, conta Google real e Supabase real.
- A publicação em si (`publicar` só corre no `main`) e o `docs/live/apk.yml` a correr, incluindo a variante para Android 6.
- A 102 dentro do WebView do Android.
- A revisão jurídica da privacidade.
- As alegações dos relatórios sobre rondas anteriores (números «antes» e «depois» de cada tester).

## Antes de publicar

1. Versão de testes: pode ir. A seguir, ver a execução do emulador já com a página 102.
2. Live: correr o `diagnostico-real.yml` com a 102 e guardar a saída.
3. Juntar um teste ao corpo do `rec_push` e outro à regra «fica a última».
4. Corrigir os relatórios e juntar à privacidade a frase sobre o texto ditado.
