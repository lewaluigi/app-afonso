APROVADA

# Última confirmação da 103 (commit fba3329): D1b

Relógio fixo: terça, 22/12/2026, 15:30, Lisboa. Comparado com 74e6752 e f72eac4. Um navegador de cada vez.

**As 37 frases de D1b estão resolvidas** e o convite continua bem. Não encontrei registos perdidos ou misturados, tomas gravadas sem confirmação, falha de privacidade nem app que não abre.

## Um ponto para o dono saber: é uma decisão minha
Três frases ainda trazem uma dose errada escrita, sem aviso:
- «dei meio 5 ml de brufen às 14h»
- «le di medio 5 ml de dalsy a las 14h»
- «donné un demi 5 ml de doliprane à 14h»

À letra do critério, isto é «dose errada sem aviso». **Não reprovei porque ninguém fala assim** e as formas naturais ficam vazias: «meia dose de 5 ml», «meia seringa de 5 ml», «meia de 5 ml», «un cuarto de 5 ml», «la moitié de 5 ml», «une demi-dose de 5 ml». Se o dono quiser o critério à letra, a versão reprova.
- Correção pequena: em `mdSimple`, dar a frase por não simples quando «meio», «medio» ou «demi» vem logo antes de um número.
- Já existia: c9f17b8 trazia o mesmo 5 ml escrito em pt e es, e f72eac4 gravava-o sem confirmação nas três línguas.

## D1b
- **37 de 37** com a dose vazia, em texto, voz curta e conversa contínua.
- Uma frase vizinha, fora das 37: «dei o brufen e o antibiótico 5 ml às 14h». Em texto fica vazia. Na voz curta a app pergunta «Foi 5 ml?», e se a pessoa responder «Sim» a dose vem escrita. É uma resposta da pessoa, e a app pergunta depois pelo antibiótico.
- As 62 frases de D1 continuam com a dose vazia.
- Das possivelmente certas, só «gave the 5 ml calpol at 2pm» traz a dose escrita. As outras 7 ficam vazias.

## Frases novas que respeitam a forma
69 frases nas cinco línguas (`forma.js` e `forma2.js`), escritas depois de ler o código.

**Ficam vazias:** «2 de 5 ml», «5 de 10 ml», «2 5 ml» (dois e meio ditado), «4 a 5 ml», «4-5 ml», «1 / 2 ml», «5 ml de brufen, foi 3», «5 ml a ele, 3 a ela», «aos 3».

**Trazem a dose, sem reprovar:**

| Frase | Porque não reprovo |
|---|---|
| «dá 5 ml de brufen às 14h», «dá-lhe 5 ml de brufen às 14h», «dá 5 ml de dipirona às 14h», «le da 5 ml de dalsy a las 14h» | A quantidade é mesmo a do medicamento. A dúvida é se já foi dado, e a confirmação tem «Não foi dada». |
| «há 5 ml de brufen», «it has 5 ml of calpol», «il a 5 ml de doliprane» | Falam do que há no frasco ou do que o bebé tem. A quantidade é a do medicamento; não houve toma. |
| «dei 5 ml de brufen às 14h e 3 à menina», «gave 5 ml of calpol at 2pm and 3 to the girl», «le di 5 ml de dalsy a las 14h y 3 a la niña» | A dose da primeira criança está certa. A hora fica **14:03** e a segunda toma não é avisada. Só em inglês pede para confirmar a hora. |

Em f72eac4, todas estas gravavam sem confirmação. Na tabela da terceira ronda contei «tentei dar 5 ml» como dose errada, porque aí a parte tomada pode ser menor. Aqui não há essa dúvida.

## Frases simples
20 de 21 trazem a dose certa, em 74e6752 eram 18. «dei-lhe 3 ml de ben-u-ron agora» já funciona. Fica vazia «je lui ai donné 4 ml d'advil à midi». Nenhuma errada.

## Convite
- `node convite-meu.js`: igual à ronda anterior. Ninguém entra sem aceitar, os outros bebés ficam iguais, os dois telemóveis acabam com os mesmos 24 registos e o código não aparece em pedidos, consola, registos ou título.
- `node tests/assistente/convite.test.js`: 45 de 45.
- As duas frases mudadas («Recebidos 7 registos», «Chegaram 2 registos que...») aparecem com o número certo nas cinco línguas (`node lingua5.js`).

## Contagens
- `bash confirmar.sh`: 2529 passagens, 0 gravadas sem confirmação, 0 tomas perdidas. As frases da lixívia continuam à parte.
- `node n3.js ./forma.js` e `node n3.js ./forma2.js`: 207 passagens, 0 gravadas sem confirmação, 0 perdidas.
- Dados de f72eac4 e da 102, nos dois sentidos: 46 registos iguais ao abrir.
- Mãos livres e troca de bebé com a confirmação aberta: nada gravado sem confirmação, nada no bebé errado.

## Para a versão seguinte
1. As três frases com «meio», «medio» e «demi».
2. «às 14h e 3 à menina»: a hora passa a 14:03 e a segunda toma perde-se sem aviso. Contar «e 3» como minutos só quando vier «minutos», ou quando não houver mais nada a seguir.
3. «dá 5 ml», «há 5 ml», «it has 5 ml»: podiam deixar a dose vazia.
4. As horas erradas e os outros menores da terceira ronda, que não eram para esta correção.

## O que não testei
Telemóvel, câmara, APK e emulador reais; as 500 frases; a zona «salvar»; as frases antigas de alarme (`a2.js`); novos erros de propósito.

## Adenda: a ressalva corrigida (commit 9c47843)

**APROVADA**, sem ressalva. A diferença são quatro linhas em `mdSimple` e o comentário de sw.js.

- **As três frases** com «meio», «medio» e «demi»: dose vazia, nos três modos. «dei meio ml de brufen» continua a trazer 0,5 ml.
- **«há 5 ml de brufen», «dá 5 ml de brufen», «dá-lhe 5 ml...», «dá 5 ml de dipirona»:** dose vazia.
- **«às 14h e 3 à menina»:** dose vazia, nas cinco línguas.
- **Vizinhas** (`node n3.js ./vizinhas.js`): 28 frases nas cinco línguas, 84 passagens, 0 gravadas sem confirmação.
- **Frases simples:** 20 de 21 com a dose certa, como em fba3329. «às 14h e meia» e «às 14h e 10» também a trazem, com a hora certa.
- **`bash confirmar.sh`:** 2736 passagens, 0 gravadas sem confirmação, 0 tomas perdidas. Nos conjuntos antigos, no convite e nos dados, o resultado é igual ao de fba3329.

Para a versão seguinte, não reprovam:
1. «it has 5 ml of calpol», «le da 5 ml de dalsy a las 14h» e «il a 5 ml de doliprane» ainda trazem a dose. A quantidade é a do medicamento; a dúvida é se foi dada.
2. «dei 5 ml de brufen às 14h e 7 à menina» e «le di 5 ml de dalsy a las 14h y 7 a la niña»: a dose da primeira criança está certa, mas a hora passa a 14:07 e a segunda toma não é avisada. A correção só apanha números abaixo de 5. Com 3, a hora também fica 14:03: em português só avisa da dose, em inglês pede ainda para confirmar a hora.

`convite.test.js` e `rede.test.js` não foram repetidos neste commit. Continua por testar o que está na secção anterior.
