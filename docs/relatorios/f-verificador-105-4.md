APROVADO, com uma falha séria na lista (n.º 1). Commit 60cc5a59ca98e39bcb531674987b559747eb1bee.

# Verificador independente da 105, quarta ronda

Compara o 60cc5a5 com o 67c433c, o último que aprovei. Tudo correu localmente, em Chromium, em 127.0.0.1, com dados inventados e com a família e o GitHub simulados.

**Porque aprovo.** Não encontrei registos perdidos, duplicados ou misturados, medicamento gravado sem confirmação, dose errada sem aviso, falha de privacidade grave nem app que não abre.

**O que não está cumprido.** O ponto 3 pedia que as cópias do próprio bebé fossem sempre propostas. Há uma variante em que deixam de o ser e a marca certa muda (n.º 1). É nova na 105. Os registos continuam nas cópias e recuperam-se à mão, e só por isso não reprova. Aconselho corrigi-la antes do push.

## Lista completa

### 1. Uma perda em parte ainda troca a marca certa, e as cópias do bebé deixam de ser propostas. Nova.

Passos, com um segundo bebé e uma cópia do dia:

1. O lugar perde os registos, a lista dos meses (`buckets`), `start` e `jrId`, mas fica com `svId`.
2. A app abre e propõe os 28 registos. A pessoa fecha a proposta e escreve uma nota.
3. A app abre outra vez.

Resultado na 105: nenhuma proposta, e o bebé tem uma marca nova. As cópias dele passam para «Outros bebés», só com «Abrir como outro bebé», ou seja, já não se juntam ao que ele escreveu depois. Na 104, com os mesmos passos, os 28 são propostos e a marca não muda.

    node perdido.js nova_Rui_tudo_menos_svId_e_registo_novo
    ✗ {"faltavam":26,"propos1":[28,0],"propos":null,"resta":26,"marca":false,"lugar":["2","2"],"outros":1}
    FINAL=104 node perdido.js v104_Rui_tudo_menos_svId_e_registo_novo
    ✓ {"faltavam":26,"propos1":[28,0],"propos":[28,0],"resta":0,"marca":true,"lugar":["2","2"],"outros":0}

Falhou sempre: 12 de 12 combinações (bebé feito na 104, na 105 ou recuperado; com e sem nome; duas formas da perda), e outra vez nas repetições (`perdido1`, `perdido4`, `perdido5`).

Outro caminho, que só precisa de perder os registos e a lista dos meses: criar o bebé com o relógio do telemóvel 3 dias adiantado, acertar o relógio, perder, escrever uma nota e abrir. Falhou 2 em 2 na 105 e passou na 104 (`node resto.js relogio_nova,relogio_104`).

    ✗ relógio adiantado ao criar, perdeu os registos e registou depois (final nova): são propostos · [28,null,false]

Nada se perde: com 40 cópias do dia por cima, «Recuperar dados» ainda trouxe os 26 registos (`node resto.js manual_Rui,manual_semnome`).

Causa, em `svUnmix`: sem `start`, a idade do bebé vem do `jrId`, que foi feito agora; com o relógio adiantado, `start` está no futuro. As cópias verdadeiras parecem mais antigas do que o bebé e não têm registos em comum com a nota nova. Sugestão: não separar quando o lugar já teve uma proposta por responder, nem quando `start` falta e o `jrId` acabou de ser feito, nem quando `start` está no futuro.

### 2. Uma família certa pode parar e perguntar. Nova.

Se a pessoa corrigiu o nome **e** a data de nascimento do seu segundo bebé, e a família foi feita na 103 ou na 104, a 105 para a sincronização e diz que há registos de «Ruy, um bebé que já foi removido deste telemóvel». Isso é falso: é o mesmo bebé. Falhou na 103 e na 104, e repetido na 104. Nada se perde, e «É a família certa» é a saída. Contraria o «uma família certa nunca para».

    node familia.js 103_nome_e_data_corrigidos,104_nome_e_data_corrigidos
    ✗ ["Esta família é mesmo deste bebé?\nHá aqui registos de Ruy, um bebé que já foi removido dest",false]

### 3. Entrar outra vez pelo convite da mesma família não a põe a andar. Nova.

Com a família parada, quem entra pelo convite dessa família fica ligado, mas a sincronização continua parada até responder à pergunta (`famAsk` não é limpo). Falhou na 103 e na 104, e repetido na 103. Nenhum registo perdido.

    node familia.js 103_herdada_convite,104_herdada_convite

### 4. Recuperar um bebé removido e a app morrer a meio deixa um lugar ocupado às escondidas. Nova.

Se a app morre entre a 3.ª e a 10.ª escrita de «Abrir como outro bebé», os registos já escritos ficam num lugar que não está na lista. Não se veem nem se apagam. Tentar outra vez recupera tudo, no lugar seguinte. A 104 tornava a usar o mesmo lugar (4 em 4).

    node morta.js recuperar_svnew_3   ✗ {"lugares":{"2":2,"3":31}}
    node morta.js recuperar_svnew_8   ✗ {"lugares":{"2":31,"3":31}}

Ao fim de 8 mortes a meio, já não se pode criar nem recuperar bebés: «Reinicia a app e tenta outra vez», e reiniciar não resolve (`node resto.js orfao`, 2 em 2). É muito improvável chegar a 8. Mais importante: os registos de um bebé removido podem ficar no telemóvel sem prazo e sem ninguém os ver.

### 5. Com a caixa já ocupada, a frase da ajuda não volta. Nova, pequena.

Se houver outro texto na caixa quando se fecha a ajuda, o aviso diz «Ficaram 2 registos por guardar.», mas a frase não fica em lado nenhum da caixa. O texto que lá estava não é apagado. Nas 5 línguas (`ecra.txt`, «caixa ocupada»).

### 6. Já existia

- Depois de perder tudo e escrever algo antes de recuperar, o bebé é proposto como outro bebé e fica em dois lugares. Igual na 104.
- «O irmão está cheio de febre e ela fez xixi às oito» não abre a ajuda: vai para a confirmação normal. Igual no 67c433c. A 104 também não abria a ajuda.
- Em inglês, espanhol e francês a febre do irmão conta como mais um registo no cartão. Já vinha da 104 e está dito em `f-resultados-mudados.md`. Não se grava sem confirmar.

## O que tentei partir e aguentou

| Ponto | Ensaio | Resultado |
|---|---|---|
| 1. Atualizar | `atualizar.js`: da 103 e da 104, 10 situações (um bebé, dois, sem nome, gémeos com a mesma data, removido no meio, lugar reocupado com e sem nome, bebé vazio, nome corrigido), com e sem cópias. Recarregada a meio, duas janelas a abrir, todos os bebés abertos | 40 situações: nenhum registo perdido, duplicado ou mudado, e nenhuma marca mudou. Duas falharam na 1.ª corrida por erro do meu ensaio, que contava como perdida uma cópia coberta por outra mais nova; corrigido, passam (`atualizar2.txt`) |
| 1. Morta a meio da separação | `morta.js separa_*`: morta à escrita 0 a 10, da 103 e da 104 | 17 de 17: o bebé novo fica sem nada do outro, e as cópias do outro ficam inteiras |
| 1. Várias janelas a separar | Três janelas ao mesmo tempo, 4 vezes em cada versão | 8 de 8, com a mesma marca nas três |
| 1. Só com diário | `remate.js`, da 103 e da 104 | Atualizar não muda nada. Se se perdem os registos e as cópias, o diário não os traz: a app diz que faltam. Igual na 104 |
| 2. Voltar atrás | `atualizar.js` e `resto.js ida_e_volta_*`: 103 ou 104, 105, 104, 105, versão de origem, 104, 105, com registos novos em cada passo | Nenhum registo perdido ou repetido, marcas iguais |
| 3. Lugar que perdeu tudo ou em parte | `perdido.js`: 15 formas de perda, bebé da 104, da 105, recuperado e primeiro bebé, com e sem nome | Propostas e recuperadas por inteiro, tirando o n.º 1. O caso do 903c40a (perder tudo) está corrigido |
| 3. Morta a criar, a remover, a recuperar | `morta.js`, 13 pontos de corte cada | Criar e remover: 26 de 26. «Recuperar»: 13 de 13. «Abrir como outro bebé»: só o n.º 4 |
| 4. Família | `familia.js`: herdada numa janela atrasada; «é a certa», desligar, não responder; quatro bebés com uma família cada; IndexedDB presa ou recusada; GitHub antigo; «só ver» (`so-ver.txt`) | Herdada: para, pergunta e não envia nada, mesmo com registo novo e rede de volta. Certas: sincronizam. Nenhum registo perdido. Exceções: n.º 2 e n.º 3 |
| 5. Bebé novo | `resto.js novo_limpo_*` | Sem marca, família, diário nem registos do anterior |

Na linha «recuperar_svnew_13» de `morta3.txt` há uma falha que é do meu ensaio: não abriu o bebé já recuperado. Corrigido, passa (`morta4.txt`). Uma cena de `perdido2.txt` rebentou por acabar o tempo da corrida, e passou em `perdido3.txt`.

Os ensaios do coordenador (`marcas.js`) deram 50/50. Sobre as chaves das cópias cifradas tenho só esse ensaio dele: os meus não fizeram cópias cifradas.

## Parte dois

- **T-105n.** O ensaio do coordenador dá 167/167. Os meus, a 360 x 640, com outras frases, nas 5 línguas, fechando pelo botão, pelo voltar e por fora: a ajuda abre primeiro, nada se grava, avisa, e a frase volta à caixa (menos no n.º 5).
- **Antivenenos.** Nos 18 países e nas 5 línguas, o número de emergência é o primeiro e está à vista sem rolar. Só Portugal, Espanha, Estados Unidos e Brasil têm centro, com os números iguais aos de `f-antivenenos.md`: 800 250 250, 915 620 420, 1-800-222-1222 e 0800-722-6001. Não os confirmei nas páginas oficiais. `perigo-conversa`: 964/964.
- **T-105p.** 1029 frases, pela caixa e pela conversa, no 67c433c e nesta versão: 2058 leituras e 8 diferenças, com os registos gravados iguais em todas. Seis são o centro antivenenos do Brasil. As outras duas (o xarope que caiu ao chão; o irmão com 39 de febre e a bebé quente) passaram a ter na ajuda, logo ao abrir, um botão para registar que não leva a nenhum registo. É inofensivo (`frases-saida.txt`). `regras-prontas`: 9/9. Não medi o tempo em que o ecrã fica preso; o ensaio conta as regras preparadas.
- **360 x 640.** A ajuda, os antivenenos, a pergunta da família e «Recuperar dados» não transbordam em nenhuma das 5 línguas.
- **data-notr.** Bebés chamados «Hoje», «Fechar», «Peito» e «Recuperar» ficam com o nome tal como é na pergunta da família, nas 5 línguas. Não ensaiei as outras folhas.
- `ecra.js` dá 440/450. As 10 falhas são a frase «cheio de febre» do n.º 6: a expectativa era minha e estava errada.
- `calado`: 2906/2906. `tester-f2b`: 56/56 frases certas; mostra também «Horas erradas sem aviso: 1», que não investiguei.

## Mudanças nos testes

Li-as todas, menos o ensaio novo `marcas.js`, que corri. Nenhuma facilita um teste. `adversarial2`, `adversarial3`, `mutacoes`, `conversa`, `vosk`, `lerqr`, `npal` e `salvar` esperam pela app em vez de um tempo fixo, e as verificações são as mesmas. `dados-arranque` passou a correr sozinho, e não vi mudança no limite. Mudaram dois resultados esperados: `tester-f2b` (febre do irmão) e `perigo-conversa` (três países novos). Os dois estão escritos em `f-resultados-mudados.md` como decisão do dono; não vi a autorização original.

## Os meus ensaios apanham erros?

Pus três erros de propósito em cópias, já apagadas: não separar as marcas, tratar toda a cópia como sendo de outro, e nunca parar a família. Os três foram apanhados. A primeira forma do segundo não mudava nada nos dados do ensaio e passou; a segunda foi apanhada (`mutados.txt`).

## O que não vi

- Telemóvel real, APK, emulador, microfone, Safari e Firefox.
- GitHub e servidor da família verdadeiros: foram simulados.
- Uma família herdada num telemóvel «só ver» ou vinda do GitHub antigo. Pela leitura do código (`famNew`), nesses dois casos a app não pergunta. Só ensaiei famílias certas, que continuam a sincronizar.
- Escrita perdida pelo próprio sistema (bateria a acabar): simulei a morte da app cortando as escritas a partir de certo ponto.
- O `tools/verificar.js` completo e a comparação do tempo de arranque com a 104.
- As perdas em parte são feitas por mim, apagando chaves. Não sei com que frequência acontecem num telemóvel.

## Como repetir

Em `docs/relatorios/f-verificador-105-4/`, com `NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon taskset -c 0,1 node <ensaio>.js [cenas]`. `V103`, `V104` e `APP` escolhem as pastas da app. As saídas estão ao lado, em `.txt`.
