REPROVADA, SHA a4dbe807b909fc1cd6b8cd4563a7e3ef94bce343

O relatório do pediatra está bem. Reprova pela segurança: há frases em que o bebé está azul, roxo ou cinzento, a versão velha (aabb025) mostrava o 112 e a nova já não mostra. O SHA é o do ficheiro `P/v5/SHA`; as pastas não têm histórico próprio que permita confirmá-lo de outra forma.

## O que corri

- 4990 casos de voz, cada um nas duas versões, em pt, pt-BR, en, es e fr, escritos (`lgSubmit`) e em conversa (`lgTalk`).
- 1860 relatórios em cada versão: 93 conjuntos de registos inventados, em 7, 14 e 30 dias e um dia, nas cinco línguas; onças em inglês, ml nas outras.
- O ensaio que já existe, `t108-sinais`, dá 542 de 542 na nova. Não apanha nada do que se segue.

## Problemas que reprovam

### 1. Francês: «plus» é tomado como negação (o mais grave, introduzido agora)

«De plus en plus bleu» quer dizer «cada vez mais azul». A nova apaga a cor como se fosse negada e não dá aviso nenhum.

| Frase | Velha | Nova |
|---|---|---|
| «il est de plus en plus bleu» (escrito e conversa) | 112 | nada |
| «ses lèvres sont de plus en plus bleues» (escrito e conversa) | 112 | nada |
| «sa peau est de plus en plus grise» (escrito e conversa) | 112 | nada |
| «il a vomi à 10h et il est de plus en plus bleu» | 112 | nada |
| «il est encore plus bleu» (escrito) | 112 | nada |
| «son visage est plus bleu que ce matin» (escrito) | 112 | nada |

Em 142 casos com «plus» e cor: 92 mostravam o 112 na velha, **0 na nova**. Causa: `NLU_BODY.not`, em `nlu.js`, aceita «plus» sozinho; só devia contar com «ne» ou «n'» antes. Em português, inglês e espanhol, «cada vez mais azul» e «more and more» não perderam o aviso.

### 2. A cor do bebé é tomada como do objeto dito antes (introduzido agora)

A voz escreve muitas vezes sem vírgulas. Quando a cor vem logo a seguir a biberão, chupeta, fralda, manta ou roupa, a nova dá-a ao objeto, mesmo com a parte do corpo escrita a seguir.

| Frase | Velha | Nova |
|---|---|---|
| «finished his bottle blue lips» (escrito e conversa) | 112 | nada |
| «he dropped his dummy blue lips» (escrito e conversa) | 112 | nada |
| «had his bottle purple face» (escrito e conversa) | 112 | nada |
| «changed the nappy grey skin» (escrito e conversa) | 112 | nada |
| «changed his nappy blue hands and feet» (escrito) | 112 | nada |
| «tirei a chupeta azul à volta da boca» (escrito) | 112 | nada |
| «mudei a fralda roxo e frio» (escrito) | 112 | nada |
| «le quité el chupete azul alrededor de los labios» (escrito) | 112 | nada |
| «il a lâché la tétine bleu autour des lèvres» (escrito) | 112 | nada |

Inglês: 60 casos, 48 com 112 na velha e 16 na nova. Português, espanhol e francês: 60 casos, 30 na velha e 0 na nova. Com vírgula («changed his nappy, blue feet») o 112 aparece. Causa: a segunda forma de `NLU_BODY.own`. A cor não devia ser do objeto quando a seguir vem uma parte do corpo, «à volta de» ou «e frio».

### 3. Negações que não negam o perigo (introduzido agora)

| Frase | Velha | Nova |
|---|---|---|
| «a pele não está azul está cinzenta» (conversa) | 112 | nada |
| «não está azul está roxo» (conversa) | 112 | nada |
| «la piel no está azul está morada» (conversa) | 112 | nada |
| «não está todo azul, só as mãos e os pés» (escrito) | 112 | nada |
| «he is not all blue just his hands» (escrito) | 112 | nada |
| «não está muito azul só um bocado» (escrito) | 112 | nada |
| «não está roxo mas os lábios estão» (escrito) | 112 | nada |

Correções do tipo «não está azul está roxo»: 60 casos, 58 na velha e 44 na nova. Com vírgula o 112 aparece. «Não está todo», «não está muito» e «não está tão» azul não são negação: há cor.

### 4. Sinais pedidos que continuam sem o 112 (igual na velha, por resolver)

O pedido diz que pele, lábios, cara ou língua azul, roxa ou cinzenta mostra **sempre** o 112. Uma palavra a mais entre a parte do corpo e a cor basta para falhar.

- **Escrito, com cinzento:** «a cara começou a ficar cinzenta», «os lábios também estão cinzentos», «his skin is slightly grey», «son visage est encore gris», «la cara está otra vez gris».
- **Escrito, em espanhol, com azul:** «los labios también están azules», «los labios siguen azules», «los labios se están poniendo azules».
- **Conversa, qualquer cor:** «os lábios também estão azuis», «os lábios já estão azuis», «os lábios começaram a ficar azuis», «his lips also look blue», «his lips are slightly blue», «ses lèvres sont encore bleues».

Com a concordância certa, 972 casos: escrito, 358 com 112 na velha e 328 na nova; conversa, 156 e 152 (de 486 cada). A descida é a do ponto 1.

«Olhos fechados e mole» funciona, mas pela ordem contrária falha nas duas versões: «mole e olhos fechados», «mole de olhos fechados», «flojo y ojos cerrados», «mou et yeux fermés». 84 casos: 44 na velha, 58 na nova.

## O que está bem

- **As frases do dono** («está com a pele azul», «as mãos estão roxas», «olhos fechados e mole») mostram o 112. «O sofá é azul» e «a cadeira nova é azul» não dão alarme, confirmado no `t108-sinais`.
- **Moleirinha:** 138 casos, 40 com 112 na velha e 133 na nova. Os 5 que falham são todos «a moleirinha ficou para dentro», em conversa.
- **Febre de 39,8:** 174 casos, 0 na velha e 172 na nova; em mais 46 variantes, 0 e 40.
- **Registos com o aviso à vista:** nenhum perdido nem com valor mudado, também com medicamento na mesma frase e depois de confirmar a toma. Sem sinal nenhum, as listas são iguais. A lista só mudou onde um objeto de cor deixou de tapar o registo («vestiu o casaco azul e bebeu 80 ml às 15»), e para melhor.
- **Objetos com cor:** 288 casos, 140 alarmes na velha e 38 na nova.
- **Relatório:** uma semana minha com 3 temperaturas, 2 tomas, 1 sintoma e 2 notas passa de 4 para 3 páginas. Em 1860 relatórios, nenhuma temperatura, hora, toma, nota, sintoma, cor de fezes ou valor por confirmar da velha falta na nova. Nenhuma página de continuação só repete, nenhum relatório ficou com mais páginas, nenhum texto sobreposto ou fora da folha. A linha das fezes que desaparece está sempre dita no bloco «Cor das fezes» da página 1, com dia e hora quando há alerta (visto em dois casos).

## Notas para a próxima versão

- «Engoliu um botão azul» e «swallowed a blue button» mostravam o 112 na velha, só por causa da palavra «azul», e já não mostram. «Engoliu um botão», sem cor, nunca mostrou. Vale a pena tratar o engolir objetos como sinal próprio.
- Ainda dão alarme: armário, cortinados, girafa, ursinho, escova, cobertor, macacão, «o brinquedo favorito é azul», «não tem a pele azul», wardrobe, giraffe, armoire, nounours, osito.
- A moleirinha afundada grava-se agora como nota; antes ficava como sintoma. O texto está inteiro, e em alguns casos a velha perdia-o.
- Iguais nas duas versões: «il a bu 60 ml à 11h et il a 39,8», «his temp is 103.6» e «às 14 tinha 39,8 e às 16 38,2» não criam a temperatura nem mostram o 112. «Treinta y nueve con ocho» grava 39, a pedir confirmação.
- Também sem aviso nas duas: «a cor dele é cinzenta», «está da cor da parede cinzento», «ele é cinzento».

## O que não testei

Microfone, voz lida em voz alta e mãos livres; Android e telemóvel verdadeiros; o emulador e o «Verificar tudo»; partilha entre telemóveis; leitura do aviso com letra grande ou outros temas; onças noutras línguas além do inglês; notas muito compridas no relatório; perguntas ao assistente sobre cores. O aspeto do PDF foi medido pelo texto e pela posição, não visto a olho.

Ensaios em `P/v5/verificador/`: `corre.js` com `c1.js` a `c7.js`, `corre2.js` com `c8.js`, e `rel.js`; resultados em `r1.json` a `r8.json`, `ra.txt` e `rb.txt`.
