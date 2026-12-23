# Tester independente, versão 102 (commit 4283d23)

Tudo correu na cópia, com Chromium e servidores imitados. Nada foi testado num telemóvel real, no Supabase real nem no GitHub real.
Comandos com `export NODE_PATH=/opt/node-tools/node_modules`. Nas linhas, `puts` = [fim do que a conta tinha, fim do que lá ficou]; «OOOOOO» é o acesso de outra família.
As saídas inteiras estão em `tester102/*.txt`. A primeira passagem completa de `google.js` foi cortada pelo limite de tempo, por isso os casos foram repetidos por grupos.

## Achados

### Gravidade 1

**A1. A app diz «Acesso guardado» com uma frase que não é a que a pessoa escolheu por último.**
Passos: Guardar com a frase 1, servidor a demorar 4 a 6 s; mudar a frase (na mesma folha, ou fechar e reabrir); Guardar com a frase 2.
Comando: `node tester102/google.js mudaFrase,duasFrases` (`google-f.txt`)
Saída: `"toastDo2o":"Ainda à espera do servidor. Tenta outra vez daqui a pouco.","puts":1,"fraseQueAbre":{"frase de teste comprida":true,"segunda frase muito diferente":false},"folha":"Acesso guardado... e a frase que acabaste de escolher. Ninguém consegue repor a frase."`
Reproduzido 3 em 3. O segundo toque é ignorado por `once()` (há um aviso passageiro) e o primeiro continua com a frase lida no início. Quem apontar a frase 2 não recupera a família.

**A2. O aviso pode chegar fora do ecrã e um só toque substitui o acesso da outra família.**
Passos: conta com outra família, primeira resposta lenta, folha no fundo, frases escritas; o aviso chega; 1 s depois, um toque em Guardar sem mexer a folha.
Comando: `node tester102/google.js fundo` (`google-g.txt`, captura `fundo-360x360.png`)
Saída: `360x360 ... "botaoAntes":[180,171,280],"botaoDepois":[180,172,462],"aviso":"0 de 171 px à vista","puts":[["OOOOOO","uKxbAg"]]`
O navegador compensa o deslocamento: o botão fica no mesmo sítio e o aviso entra por cima, sem se ver. Aconteceu com 0 px à vista em 360x360 (3 de 3 passagens), 320x420 (2 de 3), 390x780 com letra a 200% (2 de 2), 360x640 com letra a 200% (1 de 2), 360x330 (1 de 2) e 390x390 (1 de 2). Em 390x780, 390x640, 390x480 e 390x420 com letra normal o aviso ficou sempre à vista. Nas passagens em que o aviso ficou à vista, o botão desceu.
A primeira das três passagens de 360x360 e 320x420 não ficou em ficheiro (o `google-d.txt` foi reescrito); as outras duas estão em `google-d.txt` e `google-g.txt`.
A app só põe o aviso à vista (`scrollIntoView`) quando ele chega depois do toque. As alturas pequenas imitam o teclado aberto, que não foi testado a sério.

**A3. Outro telemóvel que guarde entre a segunda pergunta e o envio é substituído sem aviso.**
Comando: `node tester102/google.js corrida,putlento` (`google-f.txt`)
Saída: `outro telemóvel guarda entre a 2.ª pergunta e o envio :: {"puts":[["OOOOOO","1BPtLo"]],"titulo":"Acesso guardado...","aviso":null}` e `servidor lento: outro guarda com o nosso envio a caminho :: {"puts":[["OOOOOO","6BQXYo"]],...,"aviso":null}`
Facto: `gvault_put` em `supabase/schema.sql` grava por cima sem comparar com o que estava. A janela é o cálculo da chave mais a viagem do pedido. É rara (dois telemóveis, a mesma conta, ao mesmo tempo).
Opinião: só se fecha no servidor, com um envio que diga o que espera encontrar. Até lá deve constar em «não está garantido».

### Gravidade 2

**B1. O apk.yml ativo publica o APK do live sem porta, até ao primeiro publicar.sh.**
Comando: `python3 tester102/fluxos.py`
Saída: `.github/workflows/apk.yml · apk · ['gh release create apk', 'gh release upload apk'] · porta: False · actions: None · on: ['workflow_dispatch', 'push']`
O passo que publica só exige `main`. Dispara à mão ou com um push ao main que mexa em `android-src*/**` ou `android-res/**`, também quando se publicam só os testes. O porta.test.js sabe disto e não o exige enquanto o live for menor que 102.

**B2. docs/live/publicar-nano.sh volta a pôr um apk.yml sem porta.**
Passos: num clone, `sh docs/live/publicar-nano.sh`, depois `python3 ../fluxos.py`.
Saída: `.github/workflows/apk.yml · apk · [...upload apk] · porta: False`
O porta.test.js fica vermelho nesse commit (`TypeError ... reading 'needs'`), mas esse apk.yml não consulta a verificação e publica na mesma. O script ainda está descrito em `docs/ESTADO-VOZ.md:467`. Com `sh docs/live/publicar.sh` a porta fica posta e o teste dá 40/40.

**B3. O porta.test.js não apanha quatro formas de enfraquecer a porta** (P4, P7, P8 e P9, na tabela).

**B4. Cinco proteções da folha não têm teste que as apanhe nos três ficheiros que corri** (C3, C4, C5, C6 e C8). Confirmei dano em dois:
- C8: `COM ERRO C8: ... {"aviso":null,"substituidoSemAviso":true}` (`google-h.txt`)
- C5: `COM ERRO C5: ... {"puts":[["OOOOOO","hlT4jc"]],"titulo":"Acesso guardado...","aviso":null}` (`google-i.txt`)
Sem os erros, a app porta-se bem nos dois casos.

### Gravidade 3

**D1. Botão Guardar morto depois de a sessão expirar ou de «Usar outra conta» sem rede.**
Comando: `node tester102/google.js s401,trocaSemRede` (`google-g.txt`)
Saída: no 401, o primeiro toque diz «A sessão expirou: inicia sessão outra vez»; o segundo tem `"pedidosDoSegundo":0` e nenhuma mensagem. Na troca sem rede, já com rede: `"pedidos":0`, nenhuma mensagem.
`gsaveok` sai em silêncio quando `gTok` é nulo. Resolve-se fechando a folha e começando de novo, mas nada o diz.

**D2. Aviso falso sobre o próprio acesso, uma vez, depois de respostas perdidas.**
Comando: `node tester102/google.js perdidas,perdidaRecarrega` (`google-b.txt`)
Com a primeira resposta perdida e o segundo envio falhado, o terceiro toque avisa e o quarto grava. Com a resposta perdida e a app reaberta, avisa ao abrir e grava ao primeiro toque. O texto fala do acesso de «uma família» e sugere usar outra conta. Não é sem fim.
O mesmo aviso aparece quando a mesma família atualiza noutro telemóvel (deduzido do caso `proprio`, que usou um acesso qualquer).

**D3. Tocar em Guardar e fechar a folha: nada é guardado e nada o diz.**
Comando: `node tester102/google.js fecharDepois`. Conta com outra família: `"puts":[]`, folha fechada, sem mensagem. O aviso fica escrito na folha escondida.

**D4. A porta escolhe pelo número da execução, não pela mais recente no tempo.**
Comando: `node tester102/porta.js` (`porta.txt`)
Saída: `execução 2 verde; reexecução MAIS RECENTE da execução 1 falhou (tentativa 2, updated_at depois)` -> `PUBLICA (0)`. O mesmo se essa reexecução ainda corre. Exige duas execuções no mesmo commit; há de facto uma verde nesse commit.

**D5. Um commit sem execução espera os 90 minutos e só depois recusa.**
Comando: `node tester102/porta.js`; com espera de 3 s: `57 pedidos ... não há nenhuma execução de «Verificar tudo» neste commit`.
Pela leitura do verificar.yml (não corrido no GitHub), ficam sem execução: um push só com `docs/relatorios/**`, um commit de junção feito no main, e o commit do publicar.sh se se seguir a instrução que ele imprime (`git push origin HEAD:main`) sem o enviar antes para o ramo ccr. No histórico já há dois commits só de relatórios: 8327f72 e fb75bfd. Sai-se disto lançando «Verificar tudo» à mão nesse commit e repetindo a publicação.

**D6. Uma execução verde é anulada por outra cancelada depois, no mesmo commit.** `execução 2 cancelada; execução 1 verde` -> `recusa (1)`. É o lado seguro; é preciso repetir a verificação.

### Observações
- `modelos`, em apk-beta.yml, publica os modelos de voz (Release `voz-modelos`) sem porta. Não é o site nem o APK.
- O pages.yml não exige `main`: à mão, noutro ramo com verificação verde, a porta deixa publicar esse ramo. Cumpre a regra do commit exato. Não sei se o ambiente github-pages o trava.
- «Verificar tudo» verde só à terceira tentativa publica, com um aviso no registo.

## O que resistiu
- Fechar e reabrir com perguntas pendentes: não gravou, avisou.
- Dois toques antes da resposta: não gravou antes do aviso.
- Duplo toque com a conta vazia: um só envio, sem aviso falso ao reabrir. Com a conta ocupada, o aviso já estava no ecrã (215 ms ou mais) e gravou.
- Outro bebé na mesma conta e a volta ao primeiro: avisa nos dois.
- Outro acesso novo depois do aviso lido: volta a parar.
- Atualizar o próprio acesso três vezes seguidas: sem aviso. Servidor com erro 500: não grava.
- Porta: recusou outro commit, falha, cancelada, sem execução, 404 e SHA inválido. Aceitou a primeira página de 101 execuções com a mais recente verde.

## Erros de propósito
Comando: `python3 tester102/erros.py` (faz a mudança, corre, repõe com git checkout). Saídas em `erros-cloud.txt`, `erros-porta.txt`, `erros-adv6.txt`.
a5 = `node tests/assistente/adversarial5.test.js atualizarGoogle,avisoDepoisDoToque`; a2 = `node tests/assistente/adversarial2.test.js`; p = `node tests/publicacao/porta.test.js`; a6 = `node tests/assistente/adversarial6.test.js recuperadoComGoogle` (extra, por minha escolha).
Sem erros: a5 4/4, a2 20/20, p 37/37, a6 1/1.

| N.º | Mudança exata | Comando e resultado | Apanhado |
|---|---|---|---|
| C1 | cloud.js: `holds !== said` passa a `holds !== gSaid` | a5: 2 ✗, cortado aos 100 s pelo meu limite; a2 20/20 | Sim |
| C2 | cloud.js: sai `b.slice(-24) === LS.get('gMine', '') \|\|` | a5 4/4; a2 20/20; a6 0/1 | Só no a6 |
| C3 | cloud.js: sai `\|\| gSent === ... b.slice(-24)` | a5 4/4; a2 20/20; a6 1/1 | Não |
| C4 | cloud.js: sai `gSaid = '';` ao abrir a folha | a5 4/4; a2 20/20; a6 1/1 | Não |
| C5 | cloud.js: `await gLook()` passa a `await gLook().catch(() => '')` | a5 4/4; a2 20/20; a6 1/1 | Não |
| C6 | cloud.js: sai `LS.set('gMine', ...)` depois de guardar | a5 4/4; a2 20/20; a6 1/1 | Não |
| C7 | cloud.js: `holds && holds !== said` passa a `holds && !said` | a5 3/4; a2 20/20 | Sim |
| C8 | cloud.js: `cloudAttach` deixa de limpar `gMine` | a5 4/4; a2 20/20; a6 1/1 | Não |
| C9 | cloud.js: sai `e.closest('label').before(d);` | a5 0/4; a2 19/20 | Sim |
| P1 | porta-verificar.js: `filter(x => x.head_sha === SHA)` passa a `filter(x => x)` | p 36/37 | Sim |
| P2 | porta-verificar.js: `b.id - a.id` passa a `a.id - b.id` | p 34/37 | Sim |
| P3 | porta-verificar.js: `=== 'success'` passa a `!== 'failure'` | p 30/37 | Sim |
| P4 | porta-verificar.js: pergunta por `keepalive.yml` em vez de `verificar.yml` | p 37/37 | Não |
| P5 | pages.yml: `deploy` sem `verificado` | p 36/37 | Sim |
| P6 | docs/live/apk.yml: `if: always() && ...` em `publicar` | p 36/37 | Sim |
| P7 | apk-beta.yml: `gh release upload "apk" ...` no trabalho `apk` | p 37/37 | Não |
| P8 | verificar.yml: `continue-on-error: true` no trabalho das zonas | p 37/37 | Não |
| P9 | verificar.yml: sai a zona `copia` | p 37/37 | Não |
| P10 | apk-beta.yml: `if` de `publicar` com `!cancelled()` | p 36/37 | Sim |

Com os testes pedidos: 3 de 9 em cloud.js e 6 de 10 na porta. Com o a6, 4 de 9 em cloud.js.
Não corri os sobreviventes em toda a «Verificar tudo»: outro ficheiro pode apanhá-los. Uma pesquisa por `gMine` e `gSent` em `tests/` não deu nenhum resultado.

## O que não testei
- Telemóvel real, teclado real, APK, início de sessão Google verdadeiro, Supabase e GitHub verdadeiros.
- O limite de 15 s dos pedidos, a app aberta em duas janelas, outras línguas nesta folha.
- As regras de paths e branches foram lidas, não corridas. Também não vi as proteções do ambiente github-pages nem do ramo main.
- O emulador e a restante bateria de testes.
