# Verificação independente do fecho da 102 (commit d997c27)

**Veredicto: REPROVO este commit.** O teste `tests/play/verificar.py`, que faz parte de «Verificar tudo» (zona publicacao), falha: 110/111. Com a porta nova, este commit não pode ser publicado, nem o que o `publicar.sh` gera a partir dele. Há também uma regressão com letra grande. A proteção do acesso de outra família e a porta funcionaram em tudo o que experimentei: não consegui nenhuma substituição silenciosa.

Tudo foi corrido localmente, em Chromium, com o servidor e o GitHub imitados. Nada foi testado no GitHub real, no Supabase real, em emulador ou em telemóvel.

## Falhas reproduzidas

### 1. Impede a publicação: «Verificar tudo» fica vermelho
`python3 tests/play/verificar.py` (saída 1):

    ✗ web-beta/privacidade.html: o email da conta Google fica no telemóvel
    Play Store: 110/111

O mesmo comando dá 111/111 em fac1f8e, 18cd369 e 4283d23, e 110/111 em dcac91a e d997c27. Causa: `verificar.py`, linha 142, procura o texto `LS.set('gSaved', gTok.email` em cloud.js, que passou a `tok.email`. A app continua a guardar o email, por isso é o teste que está preso ao texto do código. No clone depois de `publicar.sh` falha igual.

### 2. Regressão, média: com letra grande, «Guardar» nunca grava depois do aviso, e a app não diz porquê
O toque só vale com 60% do aviso à vista. Com letra grande, o aviso e o botão não cabem juntos: cada toque leva a folha ao aviso e não grava. Não há mensagem (toast não visível). Os toques foram feitos pelo Playwright, que desloca a folha só o necessário para chegar ao botão. Letra simulada com `html{font-size}`.

| Ecrã | Letra | Resultado |
|---|---|---|
| 390x844 | 100, 115, 130% | grava ao primeiro toque depois do aviso |
| 390x844 | 150, 175% | nunca em 5 toques; existe uma posição da folha que serviria |
| 390x844 | 200% | nunca em 5 toques; não existe posição que sirva |
| 412x915 | 150% | grava |
| 412x915 | 200% | nunca em 5 toques; existe uma posição que serviria |
| 360x640 | 100, 130% | grava |
| 360x640 (francês) | 150% | nunca em 4 toques |
| 360x300 (altura parecida com a do teclado aberto) | 100% | nunca em 4 toques |

Atinge também quem quer atualizar o próprio acesso guardado pela 101 (sem marca): aviso «Se for o desta, podes guardar por cima», 390x844 a 200%, 5 toques, 0 envios. No código de fac1f8e, a mesma situação grava (1 envio). Não se perdem dados, mas a afirmação «atualizar o próprio acesso continua possível» não é verdadeira nestes casos.

### 3. O teste da porta não vê `if: false`
`porta.test.js` usa `!s.if`, e `if: false` também passa nessa condição. Nenhum destes erros foi apanhado:
- W7: `if: false` no passo que corre `porta-verificar.js`, em porta.yml. Pelas regras do GitHub, o trabalho acaba verde sem perguntar nada.
- W8: `if: false` no passo que corre `verificar.js`, em verificar.yml. A verificação ficaria verde sem correr.
- W2: `if: false` em `verificado`, em pages.yml. Menos grave: quem depende dele deve ser saltado.
- W3: publicar com uma ação de terceiros (`softprops/action-gh-release`) noutro workflow; o teste só procura `gh release`, chamadas a `releases/…assets` e `deploy-pages`.

Os ficheiros atuais não têm nenhum destes erros. O efeito no GitHub é deduzido, não testado.

### 4. Menores
- Envio 1 chega ao servidor e perde a resposta, envio 2 não chega: ao reabrir a folha, o próprio acesso aparece como «de uma família». O mesmo se a resposta se perder e a app for reaberta. É um aviso a mais, sem perda.
- Sessão nova iniciada enquanto um pedido da antiga responde 401: a sessão nova também é apagada (`gTok` fica null) e aparece «A sessão expirou».
- O aviso já está à vista e o acesso na conta muda outra vez: o toque não grava (certo), mas nada muda no ecrã.
- Francês: a frase nova diz «touche Enregistrer» (tu); as frases vizinhas da mesma folha usam «vous». 21 textos têm «touchez» e 4 têm «touche».
- Os comentários em docs/live/apk.yml (linha 2) e nano.js (linha 17) ainda falam do `publicar-nano.sh`, que foi apagado.

## 1. Folha «Guardar acesso com Google»
Confirmado com sondas minhas (envios contados no servidor imitado):
- toque 60 ms depois de o aviso aparecer: 0 envios;
- seis toques a cada 100 ms com a resposta atrasada: 0;
- a conta muda depois do aviso, duas vezes: 0;
- folha fechada antes de a resposta chegar: 0, com toast a avisar;
- conta trocada a meio: 0;
- sem rede: 0, e diz «sem rede»;
- sessão perdida (401): 0, e diz «A sessão expirou: inicia sessão outra vez», também num segundo toque;
- família mudada durante o envio: a nova não fica marcada como guardada;
- outra folha aberta a meio: fica aberta, tanto em sucesso (teste do repositório) como em erro;
- a frase fica bloqueada durante o envio e volta a poder ser editada depois do aviso.

Nota: se a folha foi fechada durante o envio, «Acesso guardado» abre por cima do ecrã principal. Só não abre se houver outra folha.

Desmentido em parte: atualizar o próprio acesso (falha 2). O limite declarado (outro telemóvel entre a pergunta e o envio) existe no código: são dois pedidos separados.

Traduções vistas na app: pt, pt-BR («toque em Salvar»), en, es e fr estão traduzidas e o nome do botão coincide.

## 2. Porta
- `porta.test.js`: 43/43 neste commit.
- `publicar.sh` num clone meu: web/ igual a web-beta/, apk.yml igual a docs/live/apk.yml, `porta.test.js` 46/46 (passa a incluir o apk.yml). Site, APK de testes e APK live ficam com porta. Só a verificação da Play falha (falha 1).
- Lido: o apk.yml atual não tem porta, como declarado. Até ao `publicar.sh`, um push para o main que mude android-src*, android-res ou o próprio apk.yml publica o APK live sem verificação.
- Lido: aab-play.yml não tem porta, mas só guarda um artefacto. O modelo de voz (voz-modelos) também sai sem porta e não é o APK.

## 3. Erros de propósito
- Do repositório, 10 repetidos: C1, C2, C5, C7, C9, C10, P1, P5, P7, P10. 10 apanhados. Os outros 10 não foram repetidos.
- Meus, 15: 5 apanhados (V2, W1, W4, W5, W6), 10 não apanhados (V1, V3, V4, V5, V6, V7, W2, W3, W7, W8).

Dos V não apanhados, três têm efeito que reproduzi:
- V1 (`GREAD = 0`): um toque 60 ms depois do aviso grava por cima de outra família. **Não há teste que proteja o tempo de leitura.**
- V4 (conta trocada a meio não trava): faz 1 envio que o código certo não faz.
- V7 (sem `lock(false)`): os campos da frase ficam bloqueados depois do aviso.

V5 não teve efeito no número de envios. V3 e V6 não foram analisados para além de o teste não os apanhar.

## Testes corridos
| Teste | Resultado |
|---|---|
| adversarial5, todas as partes, uma vez | 45/45 |
| adversarial6: recuperadoComGoogle, inicioSessaoPreso, mensagensTraduzidas, familiaApagada | 6/6 |
| servidor | 199/199 |
| robustez | 47/47 |
| porta.test.js | 43/43 (46/46 depois de publicar.sh) |
| tests/play/verificar.py | **110/111** |

servidor e robustez falharam na primeira tentativa por erro meu: corri-os sem o endereço do servidor. Com o endereço passaram.

## Não testado
As 50 repetições seguidas de adversarial5, o resto de «Verificar tudo», as outras partes de adversarial6, GitHub, emulador, telemóvel real, teclado real e leitor de ecrã.

## Ocorrência
Corri por engano `node tools/verificar.js --ajuda`, que não existe como opção e lançou a verificação com 4 trabalhos durante cerca de 2 minutos, acima do limite de 2 processos. Parei-a. Pode ter atrasado a outra prova em curso. Os resultados dessa execução não foram usados.

## Opinião
Antes de publicar: corrigir 1 e 2, e juntar testes para V1, V7, W7 e W8. Para a 2, por exemplo, pôr o aviso junto ao botão ou aceitar que o aviso já esteve à vista o tempo necessário, em vez de o exigir no instante do toque.
