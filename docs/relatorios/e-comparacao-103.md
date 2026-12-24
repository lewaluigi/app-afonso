# A 104 comparada com a 103

24/12/2026. A 103 é a final, `9c47843`; a 104 é a `b3fffd5`. Nada disto foi visto num telemóvel real nem com microfone.

Método: o mesmo robô (`tests/assistente/rede-robo.js`) escreve ou diz a frase, toca em Guardar e em Confirmar, e anota o que viu. Relógio fixo às 15:00, diário vazio. As frases são as dos nove conjuntos cegos (7075 leituras) e 2733 dos verificadores anteriores da 104 (5466 leituras). Guiões em `e-comparacao-103/`.

| Tomas dos nove conjuntos | 103 | 104 |
|---|---|---|
| Gravadas sem confirmação | 0 | 0 |
| Só um aviso, sem folha de confirmação | 4781 | 3777 |
| Folha com a dose certa já escrita | 48 | 78 |
| Folha com a dose vazia, para a pessoa escolher | 2119 | 3065 |
| Dose errada já escrita | 0 | 0 |
| Hora errada sem pedir para a confirmar | 46 | 17 |
| Nome diferente do que foi dito, com a dose já escrita | 0 | 0 |
| Toma a menos, com o aviso «Mais uma toma» na folha | 10 | 16 |
| Folhas para um medicamento de que só se falou | 411 | 613 |

**Melhor:** a 104 reconhece mais tomas, e deixa de criar biberões de 3 ml, cocós e sestas que não houve.

**Pior, sem perigo novo:** propõe mais vezes um medicamento de que só se falou («acabou o vigantol») e um nome com palavras a mais («Marchou o remédio tosse»). A folha mostra o nome e a frase, e «Não foi dada» não grava nada. A lista está em `e-passa-para-105.md`.

## O que estava pior e foi corrigido

| Causa | Exemplo | Agora |
|---|---|---|
| Hora com ponto (**também na 103**) | «às 7.10» ficava 07:00 sem perguntar | Lê 07:10 ou pede para confirmar |
| Minutos depois de am ou pm | «11 am y 2 disparos» ficava 11:02, e a segunda toma perdia-se | 11:00, e avisa que há outra quantidade |
| Força tomada como dose | «125 mg supositório» | Dose vazia, com «125 mg» para escolher |
| Nome que não está na frase | «39 clavados» dava «Clavamox» | «Este nome não está assim na frase. Confirma-o.» |
| Forma em vez do nome | «dramin gotas no carro» dava «Gotas no carro» | Dramin |
| O que foi ontem, depois de «vomitou 20 ml» (E3) | a toma, a fralda ou o biberão ficavam só numa nota | Ficam como registo, com a hora perguntada |
| Lista «Qual destes registos?» | com o mesmo medicamento já no diário, fechá-la perdia a toma sem aviso: 42 das 2741 leituras lidas dessa vez | A lista também avisa: 0 em 3511 |
| Número seguido de uma pessoa (**também na 103**) | «às 14h e 7 à menina» ficava 14:07 e a segunda toma perdia-se | 14:00, dose vazia, e avisa que parece haver outra toma |
| Ter não é dar (**também na 103**) | «it has 5 ml of calpol», «il a 5 ml de doliprane» traziam 5 ml escritos | Dose vazia, para escolher |

Todas têm teste em `tests/assistente/rede.test.js` que falha no código anterior. O caso do supositório é hoje resolvido pela regra da 103 (`mdSimple`), sem regra própria da 104. As do «vomitou» e da lista são em `corrigir.js`; as outras são em `web-beta/rede.js` e são as únicas diferenças em relação ao da 103.

## Comandos

```
node docs/relatorios/e-comparacao-103/comp.js <app> <saida.json> 2026-12-22T15:00:00Z tests/assistente/rede-500*.json
python3 docs/relatorios/e-comparacao-103/sil.py f103.json f104.json
103: Counter({'hora': 46, 'nada': 10})   104: Counter({'hora': 17, 'nada': 16})
```

Nem `dose` nem `nome` aparecem na contagem: nenhuma dose errada e nenhum nome trocado com a dose já escrita.
