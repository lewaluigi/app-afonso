# T-105q e T-105r: um bebé novo não herda nada do anterior

Rui é o bebé removido, Eva é o bebé novo criado no mesmo lugar do telemóvel. Os dados são inventados. Testado localmente; não testado em telemóvel real.

## O que acontecia na 103 e na 104

Uma janela que ainda mostrava o Rui, depois de ele ser removido noutra, voltava a escrever a marca de identidade (`svId`) no lugar já limpo. A Eva herdava-a, e a app propunha-lhe os registos do Rui em «Faltam registos». Só entravam se a pessoa aceitasse.

Os testes novos mostraram mais três efeitos na 104:

- com três janelas, a atrasada escreve no lugar da Eva a marca, a ligação à família e um registo do Rui, sem perguntar nada;
- com a marca errada, os apagados do Rui aparecem à Eva, e o Rui não se consegue recuperar («Esse bebé já está neste telemóvel»);
- se os dois tiverem sido removidos, recuperar o Rui traz também os registos da Eva.

## O que muda

1. Um bebé que entra num lugar começa limpo: saem todas as chaves de quem lá esteve, e entram uma marca própria e o momento em que começou (`start`).
2. Uma janela de um bebé que já não está naquele lugar deixa de escrever nele. A cópia que fizer ao sair fica como cópia de um bebé removido, com a marca dele, em «Outros bebés». Também já não sincroniza nem faz a cópia cifrada, porque a chave e a identidade desse lugar são agora de outro bebé.
3. Ao abrir, a app procura marcas erradas deixadas pela 103 e pela 104. Uma cópia mais antiga do que o bebé, com a marca dele e sem nenhum registo em comum, é de outro. O bebé recebe uma marca nova, nas suas cópias e no seu diário. **Nada se apaga:** as cópias do outro ficam em «Outros bebés».
4. «Faltam registos» diz sempre o nome do bebé («Bebé sem nome», se não tiver) e as datas do que vai juntar, nas 5 línguas (T-105r).

As chaves novas (`start` e `svSeen`) são ignoradas pelas versões anteriores. O formato dos registos, das cópias e do diário não muda.

## Prova

`node tests/assistente/salvar2/marcas.js` (partes `marcas-1` a `marcas-5` da zona `salvar`). Na coluna da 104, `APP=<web-beta de 4f6e1c3>`.

| Cena | 104 | 105 |
|---|---|---|
| `tres_janelas` | 0/2 | 2/2 |
| `janela_reaberta`, depois da remoção | 0/2 | 2/2 |
| `lugar_ocupado`, bebé recuperado com o lugar já da Eva | falha | 4/4 |
| `familia`, telemóvel ligado à família | 1/2 | 2/2 |
| `copia_cifrada`, feita pela janela atrasada | 0/1 | 1/1 |
| `velha_separa`, estrago feito com a 104 | 2/8 | 8/8 |
| `velha_noutro_bebe` | 0/1 | 1/1 |
| `velha_removidos` | 0/1 | 1/1 |
| `velha_diario`, só no diário | 0/2 | 2/2 |
| `proposta_diz`, nome e datas nas 5 línguas | 0/11 | 11/11 |
| `controlo_marca_certa` | 1/1 | 1/1 |

O controlo passa nas duas, como deve ser: uma marca certa não muda, e o que falta ao próprio bebé continua a ser proposto.

«Apagados recentemente» na app é a lista de registos apagados. Um bebé removido recupera-se em «Recuperar dados», «Outros bebés». A cena `lugar_ocupado` cobre as duas coisas: os registos apagados do Rui não aparecem à Eva, e o Rui, recuperado, abre noutro lugar.

## Erros de propósito

`f-erros-marcas.py`: 13 de 13 apanhados. À primeira escaparam três (restos no lugar do bebé recuperado, marca certa trocada, diário do outro bebé). Os testes ficaram mais exigentes, sem mudar a app.

## Limites

- Cópias feitas pela 104 a um bebé sem registos nenhuns não dão prova de quem são. Ficam guardadas e não se propõem ao bebé novo.
- Dois bebés já misturados porque a pessoa aceitou a proposta na 104 não se separam: a app não tem como saber de quem é cada registo.
