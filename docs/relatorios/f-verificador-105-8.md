# APROVADO

Commit verificado: `dd823a95ad6a437509748f0977c4d0550507a3c3`. Só a junção com o main (`035ccf4`) e o que mudou desde `d0ddd31`. Nenhum achado bloqueia. Seis pontos vão para a lista.

Ensaios em Chromium (Playwright), com a máquina carregada: nenhum tempo absoluto serve de prova. Guiões e saídas em `docs/relatorios/f-verificador-105-8/`. Em todos os comandos: `NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon`.

## 1. Junção com o main

- `git diff 2bc2f4d dd823a9 -- web`: vazio. `apk.yml` e `aab-play.yml` iguais aos do main.
- Dois workflows não são iguais, por trabalho anterior da 105: `verificar.yml` tem mais a zona `app`, e `voz-comparar.yml` só existe na 105. Nenhum mudou desde `d0ddd31`.
- `demoSeed` igual ao de `web-beta` no main (sha256 `04cbef33131b…`). `web/` do main tem ainda o antigo, como no live. `demonstracao.test.js` igual ao do main e a passar: 24/24.
- `git diff 718adb4 035ccf4 -- web-beta`: a junção só mexeu em `demoSeed` e na linha da versão de `sw.js`. Nada da 105 se perdeu.
- `demo.js` (28/28): entra na demonstração, regista, apaga, muda o nome, pede cópias, corre todos os separadores, recarrega e sai. Compara o localStorage e toda a IndexedDB antes e depois. Um bebé, dois bebés (a partir de cada um), a demonstração noutro separador e um telemóvel vazio: nada fica, nada muda, sem proposta de recuperação. Mudam só `seen` e uma ficha de cópia, que também mudam numa abertura normal.

## 2. Recargas

`halfUp` igual em `app.js` e `i18n.js` (sha256 `01bc52164920…`).

`VELHA=<pasta> node …/ciclo.js`: servidor que dá sempre a mesma mistura. Só dá por acabado ao fim de 12 s sem recargas.

| ensaio | 102 | 103 | 104 |
|---|---|---|---|
| todas as misturas | 89/89 | 87/87 | 73/73 |
| 11 dirigidas, com service worker | 11/11 | 11/11 | 11/11 |

As duas misturas que falhavam estão nas dirigidas. Com `d0ddd31` continuam sem fim (9/11, mais de 12 aberturas até o ensaio as parar); agora param.

`halfup.js` (38/39):

| caso | resultado |
|---|---|
| `sessionStorage` bloqueado, ou que recusa escrever | mensagem com botão, 0 recargas; o botão abre a app |
| lixo em `halfT` (11 formas) | abre, ou mensagem com botão que abre a app |
| três recargas há 9 min / há 11 min | mensagem / abre |
| `getRegistration` que nunca responde ou recusa | abre (com `d0ddd31`, no primeiro caso, ficava presa) |
| servidor sempre estragado | 3 recargas, conta guardada, mensagem com botão |

A única falha é uma situação que inventei: `sessionStorage` apagado em cada abertura com o servidor sempre estragado (L4).

## 3. Sem rede

- `recarga.js`: 11/11. Abre com a versão que já tem, com ou sem versão nova publicada, sem recargas.
- `corte.js`, versão nova já descarregada: abre com a 105 e com os registos.
- `fechar.js` (13/14): app inteira e ficheiros misturados, no navegador e no modo do APK: registos ou a mensagem, nunca em branco. A falha é o ponto L1, igual na 104.
- `adversario.js` da ronda 7, casos lentos: 16/17. A falha é um service worker inventado que nunca acaba de se ativar; na 104 acontece exatamente o mesmo, também com a app inteira (`ativa.txt`).

## 4. Folha aberta e texto por guardar

`recarga.js`: com texto na caixa ou uma folha com campos, não há recarga em 15 s e o texto fica; acabado isso, atualiza-se uma vez. `updBusy` e `updTry` são iguais aos da 104. Uma folha só de leitura, sem nada para guardar, não conta como ocupada, tal como na 104 (li o código, não a ensaiei).

Segundo separador com a app antiga e texto a meio (`abas.js` da ronda 7): 23/24. A falha é a mesma da ronda 7, já provada como sendo do ensaio.

## 5. Atualizar da 102, 103 e 104

| ensaio | 102 | 103 | 104 |
|---|---|---|---|
| `atualizar-partida.js` | 40/40 | 40/40 | 40/40 |
| `misturas.js 24` | 468/468 | 930/930 | 880/880 |
| `cortes-ao-acaso.js`, semente nova | 108/108 no conjunto | | |

`corte.js` (só parte da 102): 34/37 na primeira volta. As três falhas são do ensaio (L2), e provei-o:
- no caso «novo à espera», o ensaio retém cada pedido até 30 s à espera do service worker novo, que nessa volta não apareceu;
- obrigando o novo a nunca aparecer, repetem-se as mesmas três falhas (`corte-prova-falha.txt`);
- no mesmo estado, sem reter os pedidos, a app abre com os registos;
- o caso repetido 8 vezes passou todo: 49/49.

## 6. `sw.js` e os ficheiros da página

`sw-instalar.js` (6/6): a instalação acaba com a página parada, com cinco pedidos presos para sempre, depois de um ficheiro falhar, com 8 pedidos seguidos sem parar e com um navegador que não conhece `priority` (simulado; uma opção desconhecida em `Request` é ignorada).

Um ficheiro antigo que dá 404, ou a que o servidor nunca responde, não impede a recuperação. Uma página nova com ficheiros que a antiga não conhece também abre.

## 7. `kb.js`

`kb.js` (47/47): a mesma app com o `kb.js` de `d0ddd31` e com o novo, em 20 combinações de língua, país e medidas. Artigos, procura e respostas (1587 comparações em cada) e 86 ecrãs do guia em cada: tudo igual. Mudar medidas, país e língua nas definições, com artigos já vistos: seis mudanças seguidas, nenhum texto antigo.

## 8. Os testes novos e os erros de propósito

| versão | o que falha |
|---|---|
| `f85a561` | T-105v, T-105x, T-105y (`corte.js`) |
| `718adb4` | T-105x, T-105y (`corte.js`); as duas primeiras linhas do T-105w (`recarga.js`, 9 aberturas) |
| `8ab441f` | T-105y (`corte.js`, e duas linhas em `arranque.js`) |

Na atual passam `recarga.js`, `guia-textos.test.js` (13/13) e as linhas novas de `corte.js`, fora o ponto L2. `guia-textos.test.js` não falha em nenhuma versão anterior por natureza: só garante que o texto não muda.

`mutacoes.py`, 16 erros, um de cada vez: 11 apanhados, 5 não.

- **Apanhados:** sem limite de recargas (M01), conta não guardada (M16), versão nova que não entra sem rede (M03), recarga sem esperar pelo novo (M04), ficheiros pedidos só depois da página (M05), texto por enviar (M08), folha aberta (M09), guia sem os números do país (M10), sem prioridade baixa (M12), demonstração a gravar nos dados do telemóvel (M13), `halfUp` diferente nos dois ficheiros (M15).
- **Escaparam, e o código está certo:** M06, um ficheiro antigo que falta impede tudo; M07, `getRegistration` sem limite; M14, demonstração a fazer cópias internas. Os meus guiões apanham os três (`mutacoes-meus.txt`).
- **Escaparam sem efeito visível nos ensaios:** M02, o botão não limpa `halfT` (com o servidor bom a app abre na mesma; só se notava se voltasse a falhar); M11, preparar o guia a cada leitura (dá o mesmo texto).

## Lista (nada bloqueia)

- **L1. Fechar a app nos primeiros segundos da recuperação e abri-la sem rede:** página de erro do navegador, porque a página guardada já saiu e a nova ainda não chegou. Só com a rede lenta (4 s por ficheiro no ensaio). Com rede abre, com os mesmos registos. **Já existia na 104**, igual.
- **L2. `corte.js` pode falhar sem culpa da app** no caso «novo à espera»: uma vez em nove, com a máquina carregada. Pode dar um vermelho falso no «Verificar tudo». Bastava repetir o caso quando o service worker novo não aparece. Só do ensaio, novo.
- **L3. Testes que faltam no repositório:** M14 é o mais importante, porque uma cópia da demonstração faz a app propor «DEMOMARCA» como outro bebé. Depois M06 e M07. O teste da demonstração já era assim no main.
- **L4. `sessionStorage` apagado em cada abertura, com o servidor sempre estragado:** recargas sem fim. Situação inventada. Também acontece com `d0ddd31`; não o corri na 104.
- **L5. Lixo que não seja uma lista em `halfT`, ou `sessionStorage` bloqueado:** a app não tenta recompor-se sozinha e pede para ligar à internet, mesmo com rede. O botão resolve. O lixo só o consegui inventando-o. `halfT` não existe na 104; o caso bloqueado já se comportava assim em `d0ddd31` (ronda 7).
- **L6. Sem service worker e com a página a 45 s:** abre aos 85 s, com 3 recargas e a frase no ecrã. É o ponto A1 da ronda 7; não existia na 104.

Os pontos A3 e A5 da ronda 7 estão resolvidos. Para o A2 há agora um botão aos 110 s, que li no código e não vi aparecer.

## Não testado

- Telemóvel real, Safari/iOS, Firefox e o APK verdadeiro. O modo do APK foi simulado.
- A publicação em `/beta/`: tudo correu na raiz.
- Os tempos de arranque, medidos à parte. De `arranque.js` só usei as linhas que leem os ficheiros.
- App em segundo plano durante a recuperação, e dois separadores a recomporem-se ao mesmo tempo.
- Uma folha só de leitura durante uma atualização.
- `corte.js` a partir da 103 e da 104: o guião não serve para elas; usei `cortes-ao-acaso.js`.
- «Verificar tudo» e a alteração de `salvar.test.js`: li-a, não a corri.
