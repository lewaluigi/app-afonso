APROVADA · commit a998118

# Confirmação curta da 103: o que mudou desde 9c47843

Código: a998118 (ver103final). As misturas completas e o ensaio inicial das vizinhas foram feitos em c5cf550 (ver103z), que só difere em `mdWords`, na linha que a chama ao abrir e no comentário do sw.js. Em a998118 repeti o que está indicado abaixo. Relógio fixo nos ensaios de frases: terça, 22/12/2026, 15:30, Lisboa. Um navegador meu de cada vez.

Não encontrei registos perdidos ou misturados, tomas gravadas sem confirmação, doses erradas sem aviso novas, falhas de privacidade nem ecrãs em branco.

## 1. Atualização da 102 cortada a meio: confirmado
Programa próprio (`minhas-misturas.js`). Os 30 registos (10 biberões, 10 fraldas, 10 medicamentos) são criados pela 102 verdadeira e comparados campo a campo na mistura e no fim. «Sem rede» usa o service worker verdadeiro da 102, com a cópia guardada trocada em parte e o servidor desligado; li os ficheiros guardados para provar que a mistura era a pedida. Cada mistura abre três vezes: texto, voz e conversa contínua.

| | c5cf550, com rede | c5cf550, sem rede | a998118, parte (com e sem) |
|---|---|---|---|
| misturas | 54 | 54 | 40 |
| aberturas | 162 | 162 | 120 |
| ecrã «ficou a meio» | 60 | 60 | 48 |
| pede confirmação | 27 | 27 | 6 |
| aviso e frase na caixa | 21 | 21 | 30 |
| frases tratadas pela 102 inteira | 54 | 54 | 36 |
| ecrãs em branco | 0 | 0 | 0 |
| frases perdidas sem aviso | 0 | 0 | 0 |
| 30 registos iguais no fim | 54 de 54 | 54 de 54 | 40 de 40 |

- A app nova ficou completa na 1.ª ou 2.ª abertura com rede; uma vez na 3.ª.
- **Limite que não reprova:** enquanto app.js e ledger.js forem ambos da 102, a frase é gravada sem confirmação, como na 102 publicada. A 103 não pode mudar ficheiros que ainda não chegaram.
- Uma primeira corrida mostrou «GRAVADA» com só app.js novo. Era erro do meu programa: a troca do ficheiro tinha falhado e corria a 102 inteira. Com a troca verificada, 14 repetições deram sempre «ficou a meio».

## 2. «às 14h e 7 à menina»: confirmado
Hora 14:00, dose vazia, aviso da outra quantidade e pergunta pela segunda toma em pt, en, es e fr. Também certo com «ao bebé», «para o mano», «pra menina», «al niño», «au bébé», «pour son frère». «às 14h e 10», «e meia» e «e 20 da tarde» continuam a ser minutos.

## 3. «it has 5 ml», «il a 5 ml»: confirmado
Dose vazia também em «he has», «the baby has», «she has got», «I've got», «there's», «elle a», «bébé a», «on a», «j'ai», «il y a». «she's had», «he has had», «I've given», «il a pris», «bébé a pris» e «j'ai donné» trazem a dose.
62 frases em 3 modos (186 passagens); 4 frases diferentes do esperado, na lista abaixo.

## 4. Lista montada com a app parada (a998118): confirmado
- A lista de palavras é igual à de c5cf550 nas 5 línguas (28 393 a 34 147 palavras).
- 30 frases em 3 modos (90 casos): a primeira frase com a lista por montar, a segunda na mesma página, a frase com a lista já pronta e c5cf550 deram o mesmo resultado, 0 diferenças.
- Mudança de língua (gravar a língua e recarregar, que é o que o botão das definições faz): 6 trocas, a mesma folha na primeira frase. Não toquei no botão.

## Conjunto anterior (`confirmar.sh`) em a998118
2922 passagens (2736 anteriores e 186 novas): 0 gravadas sem confirmação. Só «il a bu de la javel à 15h» continua perdida sem aviso (já listada; não é medicamento). Troca de dados com f72eac4 e com a 102: 0 registos alterados ou perdidos nos quatro sentidos. O programa do convite correu sem erros.

## Lista para a versão seguinte
Sem aviso:
1. **Um erro interno que não seja ReferenceError ainda faz a frase desaparecer.** `lgSubmit` e `lgTalk` só tratam `ReferenceError`. Com um TypeError ou RangeError provocado por mim em `lgPlan`, `lgFlow` ou `lgSheet`, a frase não volta à caixa e não há aviso (nada é gravado). A promessa «uma frase que dê um erro a meio volta à caixa com aviso» só é verdade para ficheiros em falta. Não encontrei nenhuma frase nem mistura real que cause isto. Correção provável: tirar o `instanceof ReferenceError`, com um texto que não fale de atualização.
2. «le da 5 ml de dalsy»: traz 5 ml. Já estava listada.
3. «dei 5 ml de brufen às 14h e 7 na menina»: 14:07, dose vazia com aviso de dose, mas sem aviso da hora nem da segunda toma.

Com aviso:
4. «gave 5 ml of calpol at 2pm and 7 to my son»: 14:07, dose vazia, avisa da dose e da hora, mas não da segunda toma.
5. «je lui ai donné 5 ml de doliprane»: dose vazia sem necessidade.

## O que não testei
Telemóvel ou APK verdadeiros; o service worker em modo APK (página pela rede primeiro); misturas com versões anteriores à 102; sincronização com o servidor durante a mistura; erros sem ser os que provoquei.

## Comandos
`bash confirmar.sh` · `node minhas-misturas.js 14` (SO='com rede' ou 'sem rede') · `node vizinhas2.js` · `node primeira.js` · `node erro.js` · `node prova6.js`
Saídas: r7-confirmar.txt, r7-mist-com.txt, r7-mist-sem.txt, r7-viz.txt (c5cf550); r8-confirmar.txt, r8-misturas.txt, r8-primeira.txt, r8-erro.txt (a998118).
