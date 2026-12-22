# Tester de dados e adversarial da tarefa B, commit 1078d6f, 22/12/2026

Relatório do agente, sem edições.

**Veredicto: não publicar ainda.** A passagem de um telemóvel sozinho não perde nem duplica nada, mesmo com uma falha ou a app fechada em cada pedido. Há duas falhas graves: o segundo telemóvel perde as definições mais recentes ao entrar por convite, e com o armazenamento cheio a app diz «Feito» mas continua a enviar às claras.

Commit 1078d6f, 22/12/2026, tudo local. Comandos a correr em `/home/testes/b1-dad`; ensaios em `/home/testes/b1-dad/ensaios/`.

## Contagens
Comparação id a id e campo a campo, com o servidor decifrado fora da app. Total (dos quais apagados).

| Caso | Repositório | Telemóvel | União | Servidor depois | Telemóvel depois |
|---|---|---|---|---|---|
| 60 | 42 (6) | 43 (5) | 64 (11) | 64 (11) | 64 (11) |
| 1500 | 1002 (118) | 1003 (117) | 1504 (235) | 1504 (235) | 1504 (235) |
| 6000 | 4002 (468) | 4003 (467) | 6004 (935) | 6004 (935) | 6004 (935) |
| Dados da v63 | 1107 (25) | 766 (25) | 1108 (34) | 1108 (34) | 1108 (34) |
| Dados da v81 | 1107 (25) | 608 (9) | 1108 (34) | 1108 (34) | 1108 (34) |
| Dados da v83 e da v101 (iguais) | 1107 (25) | 1108 (9) | 1108 (34) | 1108 (34) | 1108 (34) |

Em todas as linhas: 0 perdidos, 0 a mais, 0 campos diferentes, 0 linhas repetidas. Nos casos 60, 1500 e 6000, um telemóvel novo que entra com o convite também fica igual.

**Também passou:**
- **Falha em cada pedido:** 65 de 65 (não chega, resposta perdida, erro 500, app fechada antes e depois). Dos envios seguidos testei uma amostra. Repetir a passagem deu sempre 564/564 e uma só família.
- **Registos durante a passagem:** 14 momentos na mesma janela e 10 na outra. Duas janelas a passar ao mesmo tempo dão uma só família.
- **Dois telemóveis:** um depois do outro e ao mesmo tempo, 306/306 (exceto as definições, falha 1). Ao mesmo tempo nascem duas famílias, e o segundo tem de desligar e entrar na outra.
- **Outros:** dois bebés, relógio atrasado, adiantado, em 1970 e a saltar a meio, modo só ver (com ligação de convite), ficheiros acima de 1 MB.
- **Quem não usa:** 28 de 28. Não liga por códigos AF1/AV1, ligações, ações, convite guardado, JSON importado nem bebé novo.
- **Token:** sai do telemóvel, exceto na falha 2.

## Falhas confirmadas

**Graves**
1. **Definições mais recentes do segundo telemóvel perdem-se em todos** (`web-beta/cloud.js:175`, `st.u = 1`). O telemóvel B, do mesmo bebé, acrescentou um medicamento e uma pessoa e mudou o intervalo. Ao entrar na família, ganham as definições antigas do A, mesmo que as do B já estivessem no GitHub. O aviso só fala do nome e da data de nascimento.
   - `node ensaios/04-dois-telemoveis.js perfil`
   - `settings.gapH: 2 -> 5 | settings.carers: ["Avó","Ama"] -> ["Avó"] | settings.meds: [vitd, ferro] -> [vitd]` (abreviado)
2. **Armazenamento cheio: diz «O GitHub foi desligado» e não foi** (`cloud.js:85` e `:516`, o resultado de `LS.set('sync')` é ignorado). Acontece com cerca de 200 caracteres livres ou menos. O token fica, o registo seguinte vai em claro para o GitHub e a família criada fica no servidor sem ninguém com a chave. Nenhum registo se perde no telemóvel.
   - `node ensaios/06-telemovel.js cheio` (7 de 14 falham)
   - `node ensaios/09-cheio-continua-as-claras.js`: `envios em claro para o GitHub depois do «Feito»: 1`

**Médias**

3. **Entrar por convite engole o erro de leitura do GitHub** (`cloud.js:173`, `catch (e) { }`). Com o GitHub em baixo, a app diz só «Ligado» e deita fora o token. Ficam de fora os registos que só estavam no repositório; recuperam-se apenas se o telemóvel que os fez também entrar. O botão «Passar» avisa, este caminho não.
   - `node ensaios/04-dois-telemoveis.js githubembaixo` (perdidos 3)
4. **Um ficheiro danificado deixa de fora todos os meses sãos a seguir** (`cloud.js:457`, para no primeiro erro). «Tentar de novo» falha sempre. Sobra «Passar só com os registos deste telemóvel», que avisa em geral, mas não diz que há ficheiros legíveis por ler. Por convite não avisa nada.
   - `node ensaios/08-visita-e-ficheiro-bom.js`: `servidor 60/819, de fora 759 registos de ficheiros sãos`
5. **Um envio lento para o GitHub pode reter um registo novo** (`web-beta/app.js:1042`). Se o envio já em curso demorar mais de 15 s e responder logo após a passagem, apaga a marca «por enviar». O registo feito durante a passagem não chega ao servidor, nem reabrindo a app nem com «Sincronizar agora». Só segue com outro registo no mesmo mês. A janela é estreita.
   - `node ensaios/05-durante.js lento` (125/126)

**Baixas**

6. **«Desligar» a meio da passagem não é respeitado:** acaba ligado à família nova. `node ensaios/05-durante.js desligar`
7. **Janela ainda aberta na v101:** faz pelo menos um envio em claro depois de a outra passar. O ensaio não inclui a atualização automática, que deve encurtar isto. `node ensaios/05-durante.js janelaantiga` (o «304/305» dessa saída parece-me só atraso, não o confirmei.)
8. **Apagar a família falhada também falha e tenta-se de novo:** fica uma família cifrada órfã no servidor. `node ensaios/06-telemovel.js orfa` (famílias no fim: 2)
9. **Registo com imagem antiga acima de cerca de 90 KB impede a passagem para sempre** (falhou com 95 KB), com a mensagem «o servidor tem 154 de 155 registos», sem dizer qual. Improvável: só ruído puro (108 KB) passou o limite nas fotografias de 420 px das versões antigas. `node ensaios/06-telemovel.js grande`

## O que não verifiquei
- Telemóvel real, APK, emulador, GitHub e Supabase verdadeiros. O servidor imitado segue o `schema.sql`, mas não corre Postgres.
- Atualização real pelo service worker com duas versões abertas.
- Se a visita consegue chegar pelos botões ao sítio de colar o convite novo. Só provei a ligação; não vi botão direto em «Mais».
- Pedido ao GitHub que nunca responde (não vi limite de tempo no código).
- As outras línguas e os testes que já existem no repositório.

**Incidente:** na primeira volta de «app fechada», 9 pedidos com dados de ensaio escaparam à imitação em direção ao endereço do Supabase real. O proxy da máquina recusou-os todos (403), por isso não chegaram lá. Bloqueei toda a rede externa no Chromium e repeti essa volta: 26 de 26.

Não alterei código da app, não fiz commit e não deixei processos a correr.
