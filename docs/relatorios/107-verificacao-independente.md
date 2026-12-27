# 107: verificação independente

**Veredicto: APROVADA**, commit `18407401553676d90cc7a493d917efaf338f7ea0`, pelos critérios que reprovam (registos perdidos ou misturados, medicamento gravado sem confirmação, dose errada sem aviso, falha de privacidade, app que não abre). Não encontrei nenhum.

**Mas não a publicaria já:** há dois ensaios da lista de «Verificar tudo» vermelhos neste commit (V-1 e V-2) e um instável (V-12), e a voz grava a quantidade de leite errada em dois casos (V-3 e V-4). São correções pequenas.

Um critério é de leitura: «dose errada sem aviso» li-o como dose de medicamento. V-3 e V-4 gravam mal uma quantidade de **leite**; o aviso mostra o número gravado e tem Anular, mas ninguém pergunta. Se o dono entender que leite também é dose, V-3 chega para reprovar.

Só dados inventados, em navegador. Guiões e saídas em `SP/v107` (SP = pasta de rascunho da sessão). A máquina esteve carregada (carga até 16 em 4 processadores): não tiro conclusões de tempos.

## Achados

| N.º | Gravidade | O quê | Na 106? |
|---|---|---|---|
| V-1 | Média, ensaio vermelho | Atualização a meio em «Só ver»: `mlSum is not defined` | Defeito igual com `feedW` |
| V-2 | Baixa na app, ensaio vermelho | `t107-voz-hora` 33/34, sempre | Novo |
| V-3 | **Alta** | Em onças, «four» à pergunta «Quanto bebeu?» grava 4 ml | Novo |
| V-4 | **Alta** | «cento e vinte, não, noventa» grava 120 | Novo |
| V-5 | Média | «para o peito» troca de lado em vez de parar | Novo |
| V-6 | Média | Terminar biberão ou tirar leite com a quantidade na frase | Novo |
| V-7 | Média | «troca de mama» sem cronómetro muda quem regista para Mãe | Novo |
| V-8 | Baixa | 450 ml por voz grava sem perguntar | Novo |
| V-9 | Baixa | «gave undefined» em inglês e francês | Novo |
| V-10 | Baixa | «o céu está estrelado» muda o tema | Novo |
| V-11 | Baixa | Outras frases mal percebidas | Ver abaixo |
| V-12 | Baixa, ensaio instável | `t107-hoje` falha quando a máquina é rápida | Novo (o ensaio) |
| V-13 | Baixa | Relógio acertado para trás: toque ignorado em silêncio | Igual |
| V-14 | Baixa, falhas de cobertura | Cinco erros de propósito escaparam | Novo |

### V-1. Atualização a meio no modo «Só ver»
- **Passos:** telemóvel em «Só ver» na 104, 105 ou 106; publica-se a 107; a rede cai antes de chegar o `app.js`; abre-se sem rede (`node sw-meia.js`, com o service worker verdadeiro).
- **Vi:** «A atualização da app ficou a meio. Os registos estão guardados neste telemóvel. Liga à internet e tenta outra vez.» O modo normal abre sempre.
- **Esperado:** abrir na mesma, como diz o ensaio. `node tests/assistente/t107-dados-meia.test.js` dá **46/52**.
- **Causa:** `extras.js:772` (`viewerHome`) usa `mlSum`, que só existe no `app.js` novo. Entrou em `6da4ae6` (T-107w8).
- Não reprova: a app diz o que se passa. Caso extremo, só sem service worker e com o servidor a dar sempre o `app.js` da 104: recarrega sem fim e sem mensagem (`so104b.js`: 130 recargas em 32 s; a 106 faz o mesmo, 39 recargas). Com service worker não acontece: 1 abertura em 25 s.

### V-2. `t107-voz-hora` falha sempre
- **Passos:** `K=lgmissclear,nanodl,cxcopy node tests/assistente/t107-voz-hora.test.js lista`. Três corridas na app sem alterações, sempre a mesma falha.
- **Vi:** «nenhuma frase faz outra coisa» falha com `lgmissclear`, `nanodl` e `cxcopy`. A app só abre o ecrã onde o botão estaria.
- **Causa provável:** a lista de «só chegou ao sítio» do ensaio não tem `lgmisses`, `nanosheet` e `cxopen`. É do ensaio, não da app.

### V-3. Onças: a resposta falada fica em ml
- **Passos:** Unidades em onças; «start a bottle timer»; 10 min depois «stop the bottle»; à pergunta «How much was drunk?», dizer «four» (`node oz.js`).
- **Vi:** grava **4 ml**. Aviso: «Saved: Bottle · 0.1 oz · Formula Undo». «four and a half» faz o mesmo. «4 oz» e «four ounces» não são percebidos.
- **Esperado:** 118,3 ml, que é o que grava escrever 4 com o dedo na mesma folha, e o que propõe «he had a bottle» → «four».
- **Sítio:** `vozacoes.js`, resposta `do: 'ml'` sem passar por `uOut`; o caminho do dedo passa.

### V-4. Correção na resposta à quantidade
- **Passos:** «começa a contar o biberão»; 11 min depois «acabou o biberão»; responder «cento e vinte, não, noventa» (`node quanto.js`).
- **Vi:** grava logo **120 ml**. Igual com «120, não, 90», «cento e vinte, aliás, noventa», «ciento veinte, no, noventa» e «cent vingt, non, quatre-vingt-dix». Em inglês não percebe e volta a perguntar. «bebeu 120 e deixou 30» também grava 120.
- **Esperado:** 90, ou perguntar. No registo normal a mesma correção funciona. O ponto 43 do pedido inclui correções a meio.

### V-5. «para o peito»
- **Passos:** peito esquerdo a contar há 8 min; dizer «para o peito» ou «pára o peito» (o acento perde-se ao comparar).
- **Vi:** passa para a direita e **continua a contar**. Aviso: «Peito · Direita Anular». «para o peito e guarda» troca e diz «Não percebi nenhum registo».
- **Esperado:** parar. «para a mama», «para a mamada», «para o sono», «para o biberão», «para el pecho», «arrête le sein» e «stop the breast» param. Só o peito, em pt e pt-BR, falha.

### V-6. Quantidade dita ao terminar
- **Biberão a contar:** «parou, bebeu 110», «acabou, bebeu 90», «acabou o biberão, 90 ml», «stop the bottle, he drank 4 ounces» e «the bottle is finished» propõem um biberão **novo** e o cronómetro continua. Há confirmação, mas guardar deixa dois registos do mesmo biberão.
- **Tirar leite a contar:** «para e guarda, 60 ml» grava a extração sem os 60 ml e propõe-nos como **biberão** («Que leite?»). «acabei, foram 60 ml» e «para, tirei 60 ml» deixam o cronómetro a contar.
- **Esperado:** terminar o que está a contar, com essa quantidade.

### V-7. «troca de mama»
- **Passos:** quem regista é o Pai, sem peito a contar; dizer «troca de mama» ou «muda de mama».
- **Vi:** aviso «Mãe Anular»; os registos seguintes ficam em nome da Mãe.
- **Esperado:** nada disso. Na 106 perguntava «Que lado?». Com o peito a contar troca de lado, bem.

### V-8. 450 ml por voz
«quatrocentos e cinquenta» à pergunta «Quanto bebeu?» grava 450 ml sem perguntar. Na folha do biberão a app pergunta acima de 400 (decisão 15).

### V-9. «gave undefined»
«mark the vitamin D as given, 4 drops» → «Yes, do it» abre uma folha com «gave undefined» (fr: «j'ai donné undefined»). **Nada fica gravado.** Na 106 percebia Vitamina D com a dose por confirmar. Em pt, pt-BR e es a folha abre bem, mas as gotas ditas perdem-se (fica «dose por confirmar»).

### V-10. Tema sem pedido
«o céu está estrelado» muda o tema para Céu estrelado, com Anular. Na 106 ficava como nota por perceber.

### V-11. Outras frases (baixas, todas com aviso e Anular, ou sem gravar)
- Começam um cronómetro sem pedido: «o pai disse para pôr um timer mas eu não quero», «conta o tempo que ele dormiu ontem», «começa a contar as fraldas de hoje», «já posso pôr o timer?», «será que devia pôr um timer para o peito?».
- «vai dormir agora, não, afinal vai mamar» começa o sono e ignora a correção.
- Peito a contar, «acabou, agora vai dormir»: começa o sono, o peito continua, e diz que não percebeu «acabou».
- «bebeu 120 ml e agora vai dormir» e «dei 5 ml de paracetamol e agora vai dormir» não começam o sono nem o dizem. Já era assim na 106; mas «mudei a fralda e vai dormir agora» começa.
- «põe o timer do peito a contar desde as quatro menos dez» começa à hora atual; a hora fica por perceber.
- «acorda-me às três para dar mama» propõe também uma mamada.
- «fez xixi» e depois «cancela» na barra não fecha a folha: «Não há nada para anular».
- «right breast» à pergunta «What is it for?» não é percebido; «pecho derecho», «sein droit» e «peito direito» são.
- «quatre-vingt-dix» à quantidade não é percebido.
- «dormiu das 2 às 5, não, das 2 às 4» propõe 2 às 5 e mostra «Não percebi das 2 às 4». «dormiu das 9 às 11 e do meio-dia às 2» só propõe o primeiro e avisa. Igual na 106.

### V-12. `t107-hoje` instável
- **Passos:** `node tests/assistente/t107-hoje.test.js`. Das 3 corridas (a terceira com uma linha de `backup.js` alterada, que não toca nisto), 1 falhou e 2 deram 193/193; com erros de propósito que não tocam nisto falhou 4 em 4; só a cena `botao`, repetida até 14 vezes, falhou pelo menos 4 (a saída que guardei foi cortada, não tenho o número certo).
- **Vi:** «com o mesmo sono aberto em dois telemóveis, "Acordou" fecha-os» falha, com os dois sonos abertos.
- **Causa medida:** a app ignora um segundo toque no mesmo botão antes de 900 ms (proteção contra o toque duplo, já da 106). O ensaio toca 670 a 740 ms depois do anterior. É do ensaio: basta esperar 1 s. Na app, com um só toque, 62 tentativas minhas em 62 fecharam os dois sonos.

### V-13. Relógio acertado para trás
«Adormeceu», o relógio do telemóvel recua 2 min, «Acordou» 1,5 s depois: o toque é ignorado e nada o diz, porque a mesma proteção dos 900 ms compara horas (`node relogio.js`). Pelo código, volta a responder quando o relógio passar a hora do primeiro toque. Nada se perde nem se grava mal. A 106 faz o mesmo.

### V-14. Falhas de cobertura
Ver «Erros de propósito»: números 4, 7, 8, 13 e 17.

## O que testei, com comando e saída

**Dados (ponto 1)**
- `node ida.js`: 104, 105 e 106 → 107 → volta → 107, com peito, bruços e um sono aberto. 124 e 127 registos iguais, campo a campo, em todas as passagens. Peito em pausa na 107 termina nas antigas com os minutos certos (6 e 3).
- `node fuzz.js`, sementes 77 e 4242: dois telemóveis (107+107, 107+104, 107+105, 106+107), gestos ao acaso, com e sem rede, relógios até 2 min errados, app morta depois de 1 em 4 gestos. 20 rondas, 0 falhas: nada criado desaparece, telemóveis e servidor acabam iguais, nenhuma duração negativa.
- `node dados.js`: cópia cifrada 107→107, 107→106, 107→104, 106→107, 105→107 e 104→107 com cronómetros a contar, todos os registos iguais. Uma cópia antiga por cima não ressuscita o que terminou nem o que se apagou. Dois bebés, também em duas janelas: os registos do outro ficam iguais byte a byte. A cópia de um bebé aberta no outro não junta nada.

**Cronómetros (ponto 2)**
- `node toque.js`: 40/42; as 2 falhas eram do meu guião e foram repetidas à parte (`t2.js`, `t3.js`) com bom resultado. Pausa fora da duração, «Foi 5 min antes», apagar e anular, por identificar, três ao mesmo tempo com a app fechada, esquecido pergunta e não inventa a hora, mudança da hora em março e outubro, meia-noite, relógio atrasado, toque duplo, biberão sem quantidade não termina.

**Medicamentos (ponto 3)**
- `node meds.js`, `node frases.js f3.txt`, `node resp.js`: 30 frases minhas nas cinco línguas, também com ordens de cronómetro. **0 tomas gravadas** sem escolher a dose, mesmo a dizer «guardar», «sim» ou «confirma». A dose ouvida nunca vem escolhida. Nenhuma resposta sugeriu dose.

**Voz (ponto 4)**
- `f1` a `f8`, `b1` a `b4`, `resp.js`, `quanto.js`, `oz.js`: mais de 200 frases minhas. As negações («não ponhas o timer», «não pares», «não apagues a última fralda», «no pongas el cronómetro», «ne lance pas le chrono») foram respeitadas. Sair da família pergunta primeiro. O que falhou está acima.

**Ecrãs (ponto 5)**
- `node ecras.js`: 7 temas, noite, madrugada, 320 px, letra muito grande, raiz a 200%, sem registos, en/es/fr a 320. Oito ecrãs cada. Sem transbordos, sem alvos abaixo de 44 px, sem botões sem nome. Os contrastes baixos que saíram na lista vi-os nas capturas: animação a meio, ou texto sobre um desenho que o guião não vê; o do registo novo medi-o outra vez parado e está bem.
- Contas feitas por mim: 11h 30m de sono, 4 refeições e 2 fraldas por dia, 510 ml de média e 9h 30m hoje. Iguais no ecrã.
- Capturas comparadas com `docs/107-desenho/desenho-107.png`: Hoje, Cronómetro, Biberão e Semana seguem o desenho.
- `node anim.js`: animações a correr no Hoje; 0 com movimento reduzido, 0 na madrugada, 0 com o ecrã escondido.
- Onças com o dedo: 4,5 oz grava 133,1 ml.

**Privacidade (ponto 6)**
- `node ida.js`, parte final: frases com uma palavra marcada e um código de família. Nem a palavra nem o código aparecem em pedidos, consola, servidor, caixa de registos técnicos ou nas sete folhas de diagnóstico. No telemóvel, o código está só em `sync` e a palavra só nos registos e no que a app aprende (`lgEx`, `npal`).

**Atualização misturada (ponto 7)**
- `node mistura.js`: 107 com 106, 0 mal em 100. 107 com 104, 7 mal em 164: 3 são V-1; 4 são o erro `CX_KEY is not defined`, com a app aberta e a funcionar. 107 com 105, 0 mal em 120.

**Ensaios que já existem**
- Verdes: `t107-android` 37/37, `t107-atualizar` 54/54, `t107-cores` 126/126, `t107-crono` 64/64, `t107-dados-sinc` 122/122, `t107-dados-temp` 30/30, `t107-dois` 409/409, `t107-hora` 22/22, `t107-inventario` 217/217, `t107-semana` 37/37, `t107-toques` 195/195, `t107-voz` 70/70, `t107-voz-acoes` 119/119, `t107-voz-sono` 82/82, `desenho` 461/461, `graficos` 61/61, `numeros` 195/195, `linguas` (748127 textos, 0 com palavras de outra língua), `salvar` 103/103, `dois-bebes` 22/22, `dose-ouvida` 638/638, `app` 36/36, `convite` 45/45, `soaqui` 29/29, `dados` 106/106, `atualizar` 34/34.
- `t107-morta`: 42/44 com a máquina carregada (1,2 s a mais em 37 min), 44/44 repetido.
- Vermelhos: `t107-dados-meia` 46/52 (V-1), `t107-voz-hora` 33/34 (V-2). Instável: `t107-hoje` (V-12).
- Não corri «Verificar tudo» inteiro.

## Erros de propósito (ponto 8)
Feitos em cópias minhas (`SP/v107/mutg`, `mutg2`), com `mutar.js` a `mutar4.js`; `ver107/web-beta` ficou intacta. **12 de 17 apanhados.** «Não» quer dizer que escapou aos ensaios indicados; não corri todos.

| N.º | Ficheiro | Erro | Apanhado? |
|---|---|---|---|
| 1 | cronometros.js | trocar de lado fecha o anterior 1 min depois | sim, `t107-crono` |
| 2 | cronometros.js | aceita hora de fim no futuro | sim, `t107-crono` |
| 3 | cronometros.js | Anular do «por identificar» não repõe a nota | sim, `t107-crono` |
| 4 | cronometros.js | biberão «esquecido» só aos 180 min | **não** (`t107-crono`, `t107-toques`) |
| 5 | hoje.js | «Acordado há» conta desde o início do sono | sim, `t107-hoje` |
| 6 | hoje.js | estimativa da próxima refeição aparece a mamar | sim, `t107-hoje` |
| 7 | registos.js | biberão «há 15 min» grava a hora de agora | **não** (`t107-toques`, `t107-hoje`, `t107-inventario`, `t107-dados-temp`, `medidas`) |
| 8 | registos.js | 1350 ml gravam sem perguntar | **não** (os mesmos) |
| 9 | semana.js | 2 dias completos já dão média | sim, `t107-semana` |
| 10 | semana.js | dia com até 16 h sem registos conta como completo | sim, `t107-semana` |
| 11 | temas.js | animações não param com o ecrã escondido | sim, `t107-cores` |
| 12 | temas.js | cor guardada nas chaves do bebé | sim, `t107-cores` |
| 13 | vozacoes.js | ações «confirma» correm sem perguntar primeiro | **não** (`t107-voz-acoes`, `t107-voz`; `t107-voz-hora` só dá a falha que já tinha) |
| 14 | vozacoes.js | biberão terminado por voz sem quantidade grava 1 ml | sim, `t107-voz` |
| 15 | vozacoes.js | modo Só ver aceita ordens | sim, `t107-voz-acoes` |
| 16 | backup.js | cópia mais velha ganha à do telemóvel | sim, `t107-dados-sinc` |
| 17 | backup.js | cópia de outro bebé muda registos com o mesmo identificador | **não** (`copia`, `t107-dados-sinc`, `dois-bebes`, `salvar`) |

Os que mais importam são o 7 (hora errada no biberão), o 13 (apagar por voz sem perguntar) e o 17. Um 18.º, tirar «hoje» da exclusão das médias, não mudava nada porque outra condição já o exclui; não conta.

## Ensaios mudados (ponto 9)
Li `git diff cdb0375b..HEAD -- tests` nos ficheiros que já existiam e, para os da 106, `8b7042d..HEAD`.
- **Não encontrei nenhum resultado afrouxado sem razão.** T-67 e T-106h1 (`desenho`) têm as decisões 17 e 18. `graficos` só desliza até ao gráfico. `numeros` ficou mais apertado. `caca`, `casos` e `corrigir-guardado` seguem os seletores novos.
- `linguas`: o quadro da semana (`.sm-c`) passou a contar como gráfico, tal como os outros. Não está em DECISOES-107, mas os textos continuam a ser verificados.
- `t107-atualizar`: as margens ficaram mais apertadas (0,5 → 0,3 min). `t107-hora` lê o tempo na faixa do peito em vez do maior do ecrã. `t107-toques` deixa de medir a lua que flutua, e o caso do biberão segue a decisão 9.

## Android (ponto 10)
**Não testado num telemóvel.** Só li o código e corri `t107-android` (37/37).
- Widget: quinto botão «mic», com o seu ícone; `extras.js:378` abre a app em conversa, e recusa em «Só ver».
- Ecrã bloqueado: `lockView` tem cartões para tirar leite e biberão. O biberão não termina dali sem quantidade; em pausa diz «Em pausa. Continua na app.»

## O que não testei
- Telemóvel verdadeiro, APK, notificações, widget, microfone e ruído de áudio (o ruído foi só em texto).
- Leitor de ecrã verdadeiro: só nomes acessíveis.
- Pouca bateria a sério: só li o código.
- Servidor de família verdadeiro: usei um imitado.
- Tempos e consumo.
