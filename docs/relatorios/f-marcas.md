# T-105q, T-105r e T-105s: um bebé novo não herda nada do anterior

Rui é o bebé removido, Eva é o bebé novo criado no mesmo lugar do telemóvel. Os dados são inventados. Testado localmente; não testado em telemóvel real.

## O que acontecia na 103 e na 104

Uma janela que ainda mostrava o Rui, depois de ele ser removido noutra, voltava a escrever a marca de identidade (`svId`) no lugar já limpo. A Eva herdava-a, e a app propunha-lhe os registos do Rui em «Faltam registos». Só entravam se a pessoa aceitasse.

Os testes novos mostraram mais três efeitos na 104:

- com três janelas, a atrasada escreve no lugar da Eva a marca e registos do Rui, sem perguntar nada (a ligação à família tem uma secção própria, em baixo);
- com a marca errada, os apagados do Rui aparecem à Eva, e o Rui não se consegue recuperar («Esse bebé já está neste telemóvel»);
- se os dois tiverem sido removidos, recuperar o Rui traz também os registos da Eva.

## A ligação à família: correção do que se disse antes

A primeira versão deste relatório dizia que a janela atrasada passava também a ligação à família. Nessa cena era o teste que a escrevia. `f-janelas-familia.js` usa só ações que uma pessoa pode fazer, na 103 do live (`e7f13cd`), na 104 (`4f6e1c3`) e na 105. Os avisos entre janelas chegam atrasados, como numa janela parada pelo sistema.

| O que se faz na janela atrasada, com a Eva já criada | 103 | 104 | 105 |
|---|---|---|---|
| Registar (Rui sem família) | o registo e mais 7 do Rui passam para a Eva | igual | nada passa |
| Registar (o Rui já tinha família) | o registo passa; a ligação não | igual | nada passa |
| Criar uma família | a ligação e os 41 registos do Rui passam, e os 3 da Eva são enviados | igual | nada passa, nada é enviado |
| Criar uma família e registar | igual ao anterior, mais o registo | igual | nada passa, nada é enviado |

**Não é novo na 104:** a 103 faz o mesmo nos quatro casos. Uma família que o Rui já tivesse não passa, porque a app compara a ligação antes de escrever. Passa uma família criada, ou em que se entre, na janela atrasada.

## O que muda

1. Um bebé que entra num lugar começa limpo: saem todas as chaves de quem lá esteve, e entram uma marca própria e o momento em que começou (`start`).
2. Uma janela de um bebé que já não está naquele lugar deixa de escrever nele. A cópia que fizer ao sair fica como cópia de um bebé removido, com a marca dele, em «Outros bebés». Também já não sincroniza nem faz a cópia cifrada, porque a chave e a identidade desse lugar são agora de outro bebé.
3. Ao abrir, a app procura marcas erradas deixadas pela 103 e pela 104. Uma cópia com a marca dele e sem nenhum registo em comum é de outro, se for mais antiga do que o bebé, ou se tiver outro nome e outra data de nascimento. O bebé recebe uma marca nova, nas suas cópias e no seu diário. **Nada se apaga:** as cópias do outro ficam em «Outros bebés».
4. «Faltam registos» diz sempre o nome do bebé («Bebé sem nome», se não tiver) e as datas do que vai juntar, nas 5 línguas (T-105r).

5. Família herdada (T-105s). Se o telemóvel já vinha ligado a uma família feita numa versão anterior, a app procura, antes de sincronizar, registos de um bebé que esteve naquele lugar, com outro nome e outra data de nascimento. Se os houver, a sincronização para e a app pergunta. Desligar não apaga nada. Sem resposta, fica parada e o aviso continua no início.

As chaves novas (`start`, `svSeen`, `svNot`, `famOk` e `famAsk`) são ignoradas pelas versões anteriores. O formato dos registos, das cópias e do diário não muda.

## Prova

`node tests/assistente/salvar2/marcas.js` (partes `marcas-1` a `marcas-7` da zona `salvar`). Na coluna da 104, `APP=<web-beta de 4f6e1c3>`.

| Cena | 104 | 105 |
|---|---|---|
| `tres_janelas`, com e sem nome | 0/2 (com nome) | 4/4 |
| `janela_reaberta`, depois da remoção | 0/2 | 2/2 |
| `lugar_ocupado`, bebé recuperado com o lugar já da Eva | falha | 4/4 |
| `familia`, telemóvel ligado à família | 1/2 | 2/2 |
| `copia_cifrada`, feita pela janela atrasada | 0/1 | 1/1 |
| `velha_separa`, estrago feito com a 104 | 2/8 | 8/8 |
| `velha_noutro_bebe` | 0/1 | 1/1 |
| `velha_removidos` | 0/1 | 1/1 |
| `velha_diario`, só no diário | 0/2 | 2/2 |
| `velha_tarde`, cópia feita na 104 já com a Eva criada | 0/2 no `903c40a` | 2/2 |
| `lugar_perdido`, o lugar perdeu tudo e as cópias são dele | 0/2 no `903c40a` | 2/2 |
| `familia_real`, família criada na janela atrasada | 0/1 | 1/1 |
| `familia_pergunta` | 0/4 | 4/4 |
| `familia_certa`, `familia_controlo` | não se aplica | 4/4 |
| `proposta_diz`, nome e datas nas 5 línguas | 0/11 | 11/11 |
| `controlo_marca_certa` | 1/1 | 1/1 |

O controlo passa nas duas, como deve ser: uma marca certa não muda, e o que falta ao próprio bebé continua a ser proposto.

«Apagados recentemente» na app é a lista de registos apagados. Um bebé removido recupera-se em «Recuperar dados», «Outros bebés». A cena `lugar_ocupado` cobre as duas coisas: os registos apagados do Rui não aparecem à Eva, e o Rui, recuperado, abre noutro lugar.

## Erros de propósito

`f-erros-marcas.py`: 22 de 22 apanhados. À primeira escaparam três (restos no lugar do bebé recuperado, marca certa trocada, diário do outro bebé). Os testes ficaram mais exigentes, sem mudar a app.

Com os nove novos escaparam outros três à primeira. Ao apertar os testes apareceu um defeito: depois de procurar, a família certa só recomeçava a sincronizar 45 s mais tarde. Está corrigido.

## Um erro do `903c40a`, apanhado pelas zonas

`morta-6` falhou uma vez e passou sozinha. Repetida 10 vezes com carga, falhou 8 no `903c40a` e nenhuma na 104. Quando a app morre antes de o telemóvel escrever, o lugar do bebé fica vazio, e a app dava-lhe uma marca nova com a hora de agora. As cópias desse bebé pareciam então mais antigas do que ele, eram tidas como de outro, e **não se propunham**. Continuavam em «Outros bebés». Agora só há separação com prova: o momento em que o bebé começou, ou os registos.

## Limites

- Cópias feitas pela 104 a um bebé sem registos nenhuns não dão prova de quem são. Ficam guardadas e não se propõem ao bebé novo.
- Dois bebés já misturados porque a pessoa aceitou a proposta na 104 não se separam: a app não tem como saber de quem é cada registo.

## O que não está garantido

- **Marca errada sem prova.** Uma cópia só passa a ser «de outro bebé» se há a cópia de um bebé removido com os mesmos registos, ou se o nome e a data são os dois diferentes. Quem removeu o bebé anterior com «Remover mesmo assim» (sem cópia) fica como estava na 104. A «Faltam registos» diz sempre o nome e as datas.
- **Atualizar mais de 30 dias depois de remover um bebé.** A cópia do removido já se apagou, e era a prova. Sem nomes, a marca errada escapa: a app pode propor registos do outro bebé, com as datas e «Bebé sem nome», e só entram se a pessoa tocar em «Recuperar». Com nomes, a marca é separada, mas a família herdada já não é detetada e continua a sincronizar.
- **Bebé recuperado de «Apagados recentemente» na 104, que perdeu lá os registos e a data de criação e escreveu uma nota antes de atualizar.** A marca dele muda e as cópias deixam de ser propostas. Ficam em «Outros bebés», e nada se apaga.
- **Bebés sem nome e uma janela antiga aberta.** Se ela só guardar depois de a 105 já ter olhado para o lugar, a app pode propor os registos do anterior, com as datas e «Bebé sem nome». Entre bebés sem nome, a família herdada também não é detetada.
- **Atualização cortada a meio.** Enquanto o `app.js` ou o `salvar.js` for o da versão anterior, as proteções novas não valem: uma família herdada sincroniza sem aviso, como na 104. A pergunta vem na abertura seguinte (`f-verificador-105-6.md`).
- **Família herdada sem prova.** A app só a deteta se o bebé anterior tinha nome e data de nascimento, diferentes dos do bebé novo, e se ainda há uma cópia dele (30 dias depois de removido). Sem isso, a sincronização continua e a app não pergunta.
- **O que já foi enviado na 103 ou na 104 não volta.** A pergunta para a sincronização daí em diante. Os registos dos dois bebés já estão nessa família e no telemóvel, e não se separam.
- **Os outros telemóveis dessa família** só perguntam se tiverem, eles próprios, a prova.

## T-105t: o que o verificador independente apanhou (25/12)

O relatório dele está em `f-verificador-105-4.md`, tal como o escreveu. Três pontos corrigidos antes do push:

| Defeito da 105 | Correção | Ensaio (`marcas.js`) |
|---|---|---|
| Um bebé que perdeu os registos e a data de criação, e escreveu uma nota antes de recuperar, ficava com outra marca, e as cópias dele deixavam de ser propostas | A idade só é prova na primeira vez que se olha para o lugar, se a data não foi refeita depois de uma perda e se os registos estão na cópia de um bebé removido | `perda_parcial`, `recuperado_perdeu`, `relogio_adiantado` |
| A família certa parava e perguntava quando a pessoa tinha corrigido o nome e a data do seu bebé | Só conta como prova uma cópia de um bebé que foi mesmo removido | `familia_corrigida` |
| Entrar pelo convite da mesma família não punha a sincronização a andar | Entrar responde à pergunta | `familia_convite` |

No `60cc5a5` falham todos; nesta versão passam todos.

Ficam para a versão seguinte (nenhum perde, mistura ou grava registos sem confirmação): a app morta a meio de «Abrir como outro bebé» deixa um lugar ocupado, que não se vê, e a frase da ajuda não volta à caixa quando a caixa já tem outro texto (a app avisa).

O verificador confirmou o `064251b` (`f-verificador-105-5.md`): aprovado. Os casos raros que ainda escapam estão em «O que não está garantido» e nenhum é pior do que na 104. Ficam também para a versão seguinte.
