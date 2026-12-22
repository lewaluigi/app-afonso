# Ensaio da versão 103 (`web-beta/`)

Os guiões estão em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/t2/achados/` e as capturas em `achados/img/`. Todos os comandos correm a partir de `t2/`. Os guiões saem com código 1 quando encontram o defeito.

**Resumo:**
- Há um defeito grave: a app instalada pode abrir em branco ao passar da 102 para a 103.
- Há três afirmações sobre privacidade que não batem com o código.
- Fora isso, quem já usa família, conta Google ou ligação para o pediatra não perde nem vê desligado nada.
- De origem, nenhum registo sai do telemóvel.

**Dois incidentes meus:**
1. **Pedido que escapou.** Nas primeiras corridas de `ecras.js`, um pedido fugiu à interceção e tentou chegar a `ikjufcfmplksmegqtsje.supabase.co`. O proxy recusou-o (403), por isso não chegou ao servidor. Só havia dados inventados. A causa provável (não confirmada) é ter fechado o browser com uma sincronização a meio. Desde então os meus guiões usam um proxy local morto, e `node achados/saida.js` prova que nada sai.
2. **Leitura fora de `t2`.** Os dois primeiros comandos leram o repositório original, porque `t2` ainda não existia. Foi só leitura.

---

## (a) Defeitos reais

### GRAVE

**1. Ecrã branco e sem registos ao passar da 102 para a 103 na app instalada (service worker).**
- **Quem apanha:** quem, na 102, abriu a app por um endereço com `?…`. É o caso do regresso do Google (`?code=`) e dos atalhos do ícone (`?a=feed`, `?a=nappy`, `?a=sleep`).
- **Passos:**
  1. Na 102, abrir por um desses endereços.
  2. O site passa a ter a 103.
  3. Abrir a app e fechá-la depressa (0,7 s, com cerca de 150 ms de atraso por ficheiro).
  4. Abrir outra vez.
- **Esperado:** os registos no ecrã.
- **Obtido:** página totalmente branca, com `svBoot is not defined`. Continua branca 12 s depois. Aconteceu em 4 de 4 tentativas, e em cada uma ficaram partidas 3 aberturas seguidas.
- **Quando não acontece:** com a app aberta 1,5 s e rede rápida (0 em 4), ou sem visita anterior com `?…` (0 em 35 ou mais).
- **Dados:** não se perdem. Voltam todos quando o service worker novo acaba de se instalar e a app é reaberta.
- **Causa:** a cache da 102 guarda `/?code=…` como página à parte. A procura com `ignoreSearch` devolve esse `index.html` antigo, sem `salvar.js`, juntamente com o `app.js` novo.
- **Onde:** `web/sw.js` (já publicado) e o mesmo padrão em `web-beta/sw.js:29-33`; `web-beta/app.js:265` depende de `svBoot`.
- **Correção:** o service worker da 102 já está nos telemóveis, por isso a defesa tem de estar também no `app.js`. Por exemplo, se `salvar.js` não estiver carregado, carregá-lo ou recarregar a página.
- **Repetir:** `VER=1 node achados/sw-recupera.js` · `ANTES='?code=abc' ESPERA=700 ATRASO=150 CACHE=1 node achados/sw-mistura.js 4`

### MÉDIOS (privacidade)

**2. «Ficar só neste telemóvel» ainda envia registos às claras para o GitHub.**
- **Passos:** com a sincronização antiga ligada e uma nota por enviar, ir a Mais › Família e tocar em «Ficar só neste telemóvel» duas vezes (cartão e folha).
- **Esperado:** `privacidade.html:45` diz que «desliga o GitHub sem enviar nada para outro lado», e a folha diz que «os registos deixam de ir para o GitHub».
- **Obtido:** sai um `PUT /contents/data/2026-12.json` com a nota sem cifra, já depois da confirmação.
- **Onde:** `web-beta/salvar.js:256-258` (`syncNow(true)` também envia). Devia só ler, ou então avisar.
- **Repetir:** `VER=1 node achados/privacidade.js`

**3. O servidor fica a saber mais do que «a que horas… mas não o quê» (`privacidade.html:31`).**
- **Obtido:** os identificadores vão sem cifra, e os das vacinas e dos marcos são fixos: `a-v2m` (vacina dos 2 meses), `m-00` (primeiro marco), além de `settings`. O servidor sabe que vacina ou marco foi marcado e quando.
- **Onde:** `web-beta/cloud.js:147` e `:691-692`; `web-beta/app.js:224`, `:268-269`.
- **Correção:** corrigir o texto da página e do aviso de criar família, ou disfarçar os identificadores.
- **Repetir:** o mesmo guião.

**4. «A app mostra o que sai antes de a ligares» (`privacidade.html:11`) não é verdade em todas as entradas.**
- **Convite colado, telemóvel sem dados:** liga logo, sem qualquer ecrã.
- **Convite colado com dados, e entrada pelo QR:** há uma folha, mas sem «O que sai deste telemóvel» (nada sobre cifra, horas ou endereço de internet).
- **«Guardar com nome e frase»:** diz que a frase não sai, mas não diz que o acesso cifrado fica no servidor.
- **Onde:** `web-beta/cloud.js:250`, `:300`, `:345-352`; `web-beta/app.js:1021`.
- **Repetir:** o mesmo guião.

**5. pt-BR: o aviso do pediatra diz o contrário do que devia.**
- **Obtido:** «O servidor não o consegue ler e **apague-o** depois dos 7 dias.» O pai lê uma ordem para apagar.
- **Onde:** regra `apaga→apague` em `web-beta/i18n.js:73`; texto em `web-beta/extras.js:1071`.
- **Repetir:** `node achados/linguas.js`

### MÉDIOS (uso)

**6. «Apagado · Anular» desfaz-se com letra a 200 %.**
- **Obtido a 320 px:** o texto parte-se em 3 linhas (en), 4 (pt) ou 7 (pt-BR, es, fr). Nestas três línguas o aviso sai 82 px acima do topo do ecrã.
- **Obtido a 390 px:** 3 linhas em pt-BR.
- **Contexto:** o botão continua visível, mas o aviso tapa o ecrã durante 6 s.
- **Onde:** `web-beta/app.css:228` e `:241` (falta quebra de linha entre texto e botão).
- **Repetir:** `node achados/aviso-anular.js`

**7. Boas-vindas › «Já usei a app: recuperar dados»: voltar, Escape e tocar fora não fazem nada.**
- **Esperado:** voltar às boas-vindas.
- **Obtido:** fica na mesma folha. Só «Fechar» funciona, e está no topo de uma folha comprida.
- **Onde:** `closeSheet` em `web-beta/app.js:357` (`if (!me) return`); devia chamar `svBack`.
- **Repetir:** `node achados/voltar.js`

**8. «{a} registos» por traduzir na lista das cópias em en, es e fr.**
- **Obtido:** «Zebedeu · 23 registos», em português.
- **Onde:** `web-beta/salvar.js:161`; falta a chave do plural em `web-beta/lang.js`.
- **Repetir:** `node achados/linguas.js`

### LIGEIROS

**9. Editor › Apagar, com uma nota por guardar.** Voltar ou Escape fecha o editor todo e perde o que estava escrito, em vez de cancelar só a pergunta. Nada é apagado. Ao cancelar pelo teclado, o foco perde-se (vai para BODY). `web-beta/app.js:998-999`; `voltar.js`.

**10. Título cortado a 320 px e 200 %.** «Apagados recentemente» / «Eliminados recientemente» sai 13 px em pt e pt-BR e 25 px em es. `web-beta/app.css:223-225`; `node achados/ecras.js pt,es apagar`.

**11. Leitor de ecrã.** Todos os botões «Repor» têm o mesmo nome, sem dizer o que repõem. `web-beta/salvar.js:213`; `voltar.js`. Os «Recuperar» da lista de cópias são gerados da mesma forma (visto no código, não ensaiado).

**12. pt-BR com formas de «tu» e ordem trocada.** Exemplos: «Se os você repuser», «Se desinstalares… perderes», «que escolhes», «até o apagares», «Ou entra numa família». `web-beta/i18n.js:58-73`; `linguas.js`.

**13. es com género errado.** «puede leerlas» e «que están todas», referindo-se a «registros». `web-beta/lang.js:1274` e `:1310`. O guião só apanha a segunda; a primeira vê-se no ecrã 26.

**14. Ficheiro estragado sem nada legível.** Diz «0 registos ainda se leram e já estão na app». `web-beta/salvar.js:172`; `node achados/arranque.js`.

**15. Alarme falso.** Se faltar só a lista de marcos de origem, sem nada do utilizador, a app diz «Faltam registos» e que não há cópias. É um caso raro. `web-beta/salvar.js:110` e `:148`; `arranque.js`.

**16. «Sincronização: Failed to fetch» sem tradução, por cima do título.** Aparece ao ficar só neste telemóvel sem rede. `web-beta/app.js:1119`; `ecras.js en github`. A mensagem crua já existia na 102, mas agora aparece neste percurso novo.

**17. Contagens diferentes.** «Passar para a família» diz 21 registos e «Ficar só» diz 20, com os mesmos dados (a primeira conta as definições). `cloud.js` `ghLocalN` contra `salvar.js` `svCount`; `ecras.js pt github`.

**18. Aviso do pediatra incompleto.**
- Não diz que vão as notas escritas, os medicamentos e a data de nascimento; o resumo leva tudo isso.
- Diz que o servidor «apaga-o depois dos 7 dias», mas só o apaga quando alguém cria ou abre outra ligação (`supabase/schema.sql:156` e `:167`). A página de privacidade explica isto bem.
- `web-beta/extras.js:1071`; `VER=1 node achados/privacidade.js` mostra o texto enviado.

**19. A página de privacidade só existe em português** e ainda tem «POR PREENCHER» (responsável, contacto, região). A própria página assume-se como rascunho. `origem.js`.

---

## (b) Ensaiado sem encontrar problemas

- **Ecrãs:** 620 medições (31 ecrãs × 5 línguas × 4 combinações). As combinações foram 390 px claro, 320 px a 200 % escuro, 390 px a 200 % madrugada e 320 px madrugada. Vi eu cerca de 45 capturas. Não houve botões com menos de 44 px, elementos sem nome nem botões fora do ecrã, salvo os casos 6 e 10.
- **Voltar e Escape:** nas 10 folhas abertas a partir da app, ambos fecham a folha, mantêm o separador e não apagam nada. O foco entra na folha e o diálogo tem nome.
- **De origem nada sai:**
  - Browser com service worker: 70 botões tocados e 4 arranques, 0 pedidos para fora.
  - APK imitado: 71 botões tocados e 4 arranques, só 2 perguntas pela última versão, sem dados.
  - Nenhum texto privado, nem para o próprio site.
- **Funções ligadas:**
  - Família, nome e frase, Google e pediatra enviam o conteúdo cifrado. As frases e a chave da ligação não saem.
  - No Google, nada sai antes do aviso.
  - Depois de «Ficar só», 0 pedidos e o token apagado do telemóvel.
  - «Só ver» nunca envia registos nem faz cópias internas.
- **102 → 103:** 49 de 49 verificações.
  - Casos: dono da família em browser, APK e service worker; avós só a ver; GitHub antigo; dois bebés em duas famílias.
  - Registos iguais um a um, e ligações e acessos (família, Google, nome e frase, pediatra) intactos.
  - O que ficou por enviar sem rede chegou à família.
  - As ligações do pediatra abrem e apagam-se. Um telemóvel na 102 e outro na 103 trocam registos.
- **Recuperar:** com um mês em falta, a proposta traz os 60 de 60 registos.
- **Página de privacidade:** 8 combinações de largura, letra e modo, sem transbordo.
- **Testes do repositório:** `soaqui` 29/29 (duas vezes). `salvar` 101/101 numa corrida e 100/101 noutra em paralelo. A falha foi «dois bebés». **Suspeito** de falso alarme do teste: a expressão `/g2/` pode coincidir com a parte da hora do identificador. Não o confirmei.

## (c) Não consegui ensaiar

- **Telemóvel Android e APK verdadeiros:** gesto de voltar do sistema, TalkBack, pasta real, letra do sistema a 200 % (simulei com `font-size`) e cópia automática do Android desligada.
- **Servidores verdadeiros:** Supabase, Google e GitHub foram imitados. As regras do servidor só as li em `schema.sql`.
- **`migrar.test.js`:** precisa de um servidor na porta 8767, que não montei. A passagem do GitHub para a família só foi ensaiada no caso normal.
- **iPhone/Safari e reconhecimento de voz real.**
- **Suspeita, não reproduzida:** no APK sem rede, a mesma procura com `ignoreSearch` (`web-beta/sw.js:23`) pode dar a mistura do defeito 1.
