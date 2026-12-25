# O que passa da 104 para a 105

24/12/2026. São falhas de interpretação. Nenhuma grava um medicamento sem confirmação: a folha «Confirma a toma» mostra sempre o nome, a dose e a hora, e um medicamento falado sem toma é avisado (`rede.js`). Regra do dono: na 104 não se escrevem regras para frases soltas.

## Horas

| O quê | Exemplo | O que acontece |
|---|---|---|
| E6 do sexto verificador | «dei antibiótico 5 ml de 12 em 12 horas às 8h30 da manhã» | A toma fica agora, e a folha pede «Confirma também a hora». Num biberão («bebeu 100 ml e bolsou 10 ml às 14h») fica agora sem perguntar |
| E7 | «dei ben-u-ron 3 ml e brufen 2 ml às 14h», em conversa contínua | O primeiro fica agora; a confirmação pede a hora |
| E8 | «dei brufen 5 ml às 19h e às 7h», escrito às 21:00 | Duas tomas às 19:00; cada uma pede confirmação |
| «7h» à noite | «dei brufen às 7h», às 21:00 | Fica 19:00, a hora mais recente. Igual na 103 |
| «last nite» | «gave melatonin 1mg at 7:45 last nite» | 07:45 em vez de 19:45, sem pedir para confirmar a hora |
| Hora só em palavras, sem «às» | «one twenty», «seis mils, ten fifteen» | Fica agora, com o pedido para confirmar a hora |
| Outra toma mais tarde | «dei brufen 3 ml às 14h e às 22h tenho de dar outra vez» | Propõe também a das 22:00, com o pedido para confirmar a hora |
| Lista única de `d-verificador-rede-3.md` | «dei brufen às 14h da véspera», «dei brufen às 14h de segunda» | Fica hoje às 14:00. A primeira não pede para confirmar a hora. Já ficam certas na 104: «às 14.30», «há meia horinha», «na noite passada às 3», «às três menos dez». As restantes não foram repetidas uma a uma |
| Hora de verão do Chile | setembro | 10 diferenças de um dia em 3900 comparações, nos períodos |

## Doses e nomes

| O quê | Exemplo | O que acontece |
|---|---|---|
| «meia dúzia de ml» | «dei meia dúzia de ml de brufen» | O número não é lido como 6 |
| Supositório em mg | «ben-u-ron 125 mg supositório» | A dose vai vazia, com «125 mg» para escolher. Falta perceber que foi um |
| Nome com palavras a mais | «Marchou o remédio tosse», «Vit D cedinho», «Das dou» | A pessoa vê o nome e pode corrigi-lo |
| Falou-se do medicamento sem o dar | «acabou o vigantol», «doctor prescribed omeprazole 2.5ml once a day» | Propõe uma toma. «Não foi dada» não grava nada. A 103 só avisava |

## Outros

- O aviso de registos repetidos não corre em `lgTalk` (conversa contínua). Nos medicamentos, a confirmação avisa que já há uma toma igual.
- Sinais de alarme que nem a 103 nem a 104 reconhecem: «febre e pescoço rígido», «fever 39 and won't wake up», «febre e está cinzento».
- Atualização a meio: uma vez em seis, a primeira abertura mostra «pdDayAdd is not defined». A segunda abertura fica bem e os registos não mudam.
- «Infacol 0.5ml before his 6am, 9am and 12pm bottles» cria também um biberão de 12 ml, visível na folha antes de guardar.

## Pedidos para a 105 que já ficaram resolvidos na 104

- «it has 5 ml of calpol» com a dose escrita: vai vazia.
- «às 14h e 7 à menina» lida 14:07: fica 14:00 e avisa a segunda toma.
- «brufen às 10h e ben-u-ron às 14h» com a hora trocada: ficam os dois, 10:00 e 14:00, com o pedido para confirmar a hora.

## Do sexto verificador da rede da 103 (d-verificador-rede-6.md)

Fechados na 104: o erro interno que fazia desaparecer a frase, e «e 7 na menina» / «and 7 to my son». Ficam para a 105:

- «le da 5 ml de dalsy» (presente) traz a dose 5 ml em vez de a deixar por confirmar.
- «je lui ai donné 5 ml de doliprane» deixa a dose vazia sem necessidade.
- «às 14h e 7 no hospital»: a hora fica certa (14:07), mas a dose vai vazia com aviso, porque o 7 também conta como quantidade. Já era assim.

## Da revisão da 104 (24/12, T-104y)

- As duas falhas que estavam aqui (a queda que entrava no nome do medicamento e a falta do aviso de perigo na conversa) foram corrigidas na 104: `e-decisoes-104z.md`.
- O centro antivenenos dos outros países entra na 105. Até lá, fora de Portugal aparece só o número de emergência.
- Francês: «à 10 jours il pesait 3,4 kg» guarda o peso certo e ainda uma nota repetida com a frase, e pergunta a hora. Nada se perde.
- Botão «Ouvi»: «bebeu 120 ml às 10 e dei 5 ml de brufen» fica sem botão, por ter duas quantidades. Se o dono quiser, pode aparecer quando a outra quantidade é claramente leite.

## Da sétima verificação (`e-verificador-104-7.md`)

- Tóxicos por reconhecer: «comeu um comprimido da avó», o frasco inteiro do medicamento («bebeu tudo»), «a cápsula da máquina da loiça», nas cinco línguas.
- Quedas e sinais por reconhecer: «deixei cair o Tomás» (nome próprio), «il m'a glissé des mains», «he passed out» sozinho (em inglês também quer dizer que adormeceu), «quase sufocou».
- Alarmes falsos que ficam, sem perder registos: «o irmão caiu da bicicleta», «ficou com a boca azul do mirtilo».
- «Esta noite caiu da cama», dito à tarde, fica às 21:30 da véspera, para confirmar na folha.
- «caiu para trás» fica escrito «caiu para 3».
- «dormiu às 10h» sem fim, sem responder à pergunta, fica nota «Acordou»; «o papá deu a papa e o brufen» guarda «papá papa»; o botão «Ouvi» falta em frases claras com palavras fora da lista.

## Da oitava verificação (`e-verificador-104-8.md`)

- Alarmes falsos novos na conversa, sem perder registos: «a creche não responde», «liguei à pediatra e não responde», «ficou com a boca roxa» depois de mirtilos, «a barriga está mole».
- Sem aviso: «se quedó muy flojito», «he passed out», «deixei cair o Tomás» (nome próprio). «Às 11 não acordava», depois de uma queda, grava «Acordou».
- «está muito mole mamou às 10», sem pausa, fica uma só nota.
- Sete ou mais perigos na mesma frase: o sétimo recebe o texto do primeiro.
- «Triciclo», «Velotrol», «Columpio» e «Escadote» são propostos como medicamento. Nada é gravado sem confirmar.

## Das medidas (T-104p)

- «weighs 7 lb 4 oz», em texto, propõe um biberão vazio e deixa a frase em «Não percebi», à vista (igual na 103).
- «measures 0.5 m», em inglês, fica em «Não percebi».
- «corrige o peso para 3,2» mostra o registo para abrir, em vez de propor já o valor novo.
- Da nona verificação (`e-verificador-104-9.md`): «mede sessenta e sete metros» grava 67 cm; «mede 0,67 m», «tá pesando 3184» e «tá medindo 670 mm» ficam em «Não percebi»; «o carrinho pesa 12 kg» fica como peso do bebé; importar -3 kg ou «2,715» em texto; um ficheiro com muitos valores impossíveis pergunta um a um; «muda o peso para 4120 gramas» cria um registo; textos da pergunta em unidades imperiais e sem data de nascimento; o campo do peso ao nascer fica com «abc».
- Com a `app.js` da 103 e o resto novo, a pergunta «quanto pesa?» e o PDF falham até a atualização acabar.
- Da décima verificação (`e-verificador-104-10.md`): 57 kg com 4120 cm propõe 5,7 kg e 41,2 cm; «weighs 12 pounds, 6 oz at 9, 5 oz at 12»; «tá pesando 5 mil e 200 gramas» fica em «Não percebi»; «dei 5 milímetros de brufen» mostra uma linha a mais; editar o peso a partir da folha e fechar perde, sem aviso, os registos ainda por confirmar (igual na 103).
- Da décima primeira verificação (`e-verificador-104-11.md`), em unidades imperiais. O mais importante: «weighs 12 lb 4 oz and 5 oz of formula at 10» dá um biberão de 12,3 oz e deixa o peso de fora, com aviso (na 103 também saía errado). Também: «gave 2.5 ml of tylenol at 10 and 4 oz of formula» propõe um biberão de 2,5 ml e avisa que falta a dose; «4 oz of Similac», «4 oz pumped» e «4 oz of expressed milk» depois de libras; «weighs 3.4 kilos and 2 oz of milk»; «length 22 inches, weighs 12 lb 4 oz» fica sem comprimento; «bosse à la tête 2 cm» dá uma mamada.
- Da décima segunda verificação (`e-verificador-104-12.md`), números partidos pelo ditado: «mede cinquenta. e sete centímetros» fica com 50 cm e mostra o resto em «Não percebi» (o certo é 57); «perímetro cefálico trinta. e oito cm» pergunta por 30 cm sem dizer que o 8 ficou por perceber; «weighs 4 kg and 5.5 cm long» não avisa do comprimento.
- Da décima terceira verificação (`e-verificador-104-13.md`), só no ensaio do emulador: repetir a escolha de «Pai» depois do `pm revoke` da câmara, para o caso de o Android parar a app antes de o nome chegar ao disco.
- Publicação: um push para o `main` com ficheiros em `android-src-proximo/`, `android-src-testes/` ou `android-src-beta/` arranca o `apk.yml` e publicaria o APK do live. Tirar essas pastas dos `paths` do `apk.yml` (e do modelo em `docs/live/`), com um teste em `porta`.
- **Primeiro ponto da atualização:** a versão nova pode ficar instalada sem entrar, e recarregar fica preso até se fechar a app. Também na 103. Ver `e-atualizacao-presa.md`.
