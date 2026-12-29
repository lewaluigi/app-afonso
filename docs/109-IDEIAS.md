# Para a 109, só a lista

Nada disto se faz na 108.

**A 108 está publicada (`b53f328` no `main`, 29/12). A 109 ainda não começou, por ordem do dono.** Primeiro usa-se a app em telemóveis a sério, e o que aparecer decide a 109.

## No topo da lista

1. **Conversa contínua:** «está com a pele azul» e «as mãos estão roxas» não mostram o 112. Escritas ou ditas numa só frase, mostram.
2. **Febre de 39,8 dita a meio de outra frase:** o 112 não aparece.
3. **Ensaio do emulador que enche o disco:** por vezes é o Android que rebenta, e não a app. Os pormenores estão no fim desta lista.
4. **WebView antigo:** o ecrã Hoje sai desformatado e sem os botões de baixo (visto no 101 e no 104, bem no 106), e as barras do sono ficam pretas nos Gráficos (visto do 101 ao 110, bem no 119). Causas prováveis, por confirmar: a medida `cqw` e a função `color-mix`, que esses navegadores não conhecem. O Hoje desformatado é novo da 108.
5. **Android 6, o cronómetro fecha a app:** e volta a fechá-la sempre que se abre com ele a contar. O aviso vem ligado de origem. Causa: `areNotificationsEnabled()`, em `android-src-beta/java/LockCard.java` (linhas 38 e 156), só existe a partir do Android 7. Os registos não se perdem. Já vem da 104. Que o dono saiba, ninguém da família usa Android 6.
6. **Demonstração (`?demo=1`):**
   - O botão «Sair da demonstração», em Mais, não se lê no modo de noite. De dia também não: é branco sobre branco. Causa: em `app.css`, `.alert.info .btn` troca o fundo do botão principal e deixa a cor do texto.
   - Esconder o cartão «Instalar no iPhone», que tapa o ecrã a quem só vem ver.

## Visto na prova da 108 num Android (29/12), sem urgência

A prova está no ramo `prova-android-108`: [Android 16, 47 de 47](https://github.com/lewaluigi/app-afonso/actions/runs/52616379588) e [Android 6, 36 de 43](https://github.com/lewaluigi/app-afonso/actions/runs/52619092526).

- A hora e os ícones do topo do telemóvel quase não se leem com fundo claro (já vem da 104).
- O lembrete de um medicamento pode chegar um a três minutos atrasado.
- Voltar da 108 para a 104 ficou preso uma vez no «Verificar tudo» e passou nas repetições. Causa provável, por provar: o `sw.js` da 104 não sabe entrar quando a página lhe pede.

## Outras ideias

- **Trazer o histórico de outras apps** (CSV da Nara Baby, Huckleberry e outras), lido só no telemóvel, com pré-visualização. Faz sentido quando a app for pública e precisa de ficheiros de exemplo verdadeiros. Não inventar o formato.
- **Espaço da mãe**, privado e só no telemóvel dela. Precisa de uma decisão do dono e da mãe.
- **«Obrigado» num registo do outro**, sem contar quem faz mais.
- **Registar para gémeos de uma vez** e **widget de um só botão**.

**Não fazer:** comunidade, fotografias, contas obrigatórias, previsões de sono, ecrã de gravidez.

## Frases por melhorar (notas dos verificadores, não bloquearam a 107b nem a 108)

- «Sem cocó hum muito mole», com a hesitação e sem «e», vírgula ou verbo, não mostra o 112. Com «e», vírgula ou verbo mostra.
- «Biberão 5 ml paracetamol 3 ml», respondendo «Medicamento», só oferece os 5 ml. A dose fica sempre por escolher.
- Alarmes a mais: «pintei as paredes de azul», «a cor do quarto é azul», «bebeu 90 ml do biberão azul», «a chupeta azul caiu do berço», «a moleirinha está normal», «a moleirinha não está afundada», «comeu a banana estava muito mole», «comeu amoras e tem as gengivas roxas», «pus creme azul na barriga», «anda flojito de la panza».
- Nunca teve o 112: «no hace pipí y muy flojo».
- Correção (29/12): uma versão anterior desta lista dizia que «as mãos estão roxas» e «está com a pele azul» nunca tinham tido o 112. Está errado: no `e39d9748`, escritas ou ditas numa só frase, já o mostravam. Em conversa contínua é que não.
- Também dão alarme a mais: «mudei a fralda azul às 10», «blue socks» com mais palavras à volta, armário, cortinados, girafa, ursinho, cobertor, macacão, «não tem a pele azul».
- Engolir um botão ou outro objeto pequeno, sem cor na frase, não tem aviso próprio.
- «He has never been so blue», «a cor dele é cinzenta» e «está da cor da parede, cinzento», em conversa contínua, não mostram o 112 (igual na 107).
- «His temp is 103.6», «às 14 tinha 39,8 e às 16 38,2» e «il a bu 60 ml à 11h et il a 39,8» não criam a temperatura.
- «Bebeu 80 ml às 11 a moleira tá afundada» pergunta «Leite ou medicamento?» antes de gravar, sem necessidade (igual na 107).
- «Os lábios têm um tom azul» e «his face has gone a funny grey»: em conversa contínua não mostram o 112 (igual na 107).
- Alarmes a mais: «pintei as unhas de roxo», «comeu banana mole de olhos fechados», «a moleirinha para dentro não está».
- Relatório: uma nota muito comprida dentro de uma toma, só possível com dados importados, sai da folha.
- Num telemóvel com a 104 a 107, corrigir a hora de um sintoma já passado para depois do fim é recusado sem mostrar esse fim. Nada se perde.
- «A dose do bibe foi 90 ml», «a dose do suplemento foi 90 ml», «breastmilk» e marcas de leite ainda mostram «Ouvi: 90 ml» no medicamento. Nunca vem preenchido nem se grava sem tocar e confirmar. Junta-se ao `QT_MILKW`, em `vozacoes.js`. Em espanhol, «toma» também se diz do medicamento: não entra.
- «A dose foi 5 mg e bebeu 90 ml»: a app pede a dose, e os 90 ml não entram na lista.
- Comida sem hora nem quantidade, colada a um sinal de perigo sem vírgula nem «e» («as mãos estão roxas caldinho de carne, três colheres»): fica escrita na nota, não cria a refeição. Com vírgula ou «e» cria.
- «A moleirinha está afundada às 7h30 fralda molhada», sem vírgula: a hora fica com o sinal e a fralda fica com a hora de agora. É igual ao `e39d9748`; com a hora no meio, não se sabe de quem é.
- «Tem uma meia azul», escrito, mostra o 112 sem razão. É igual ao `e39d9748`: um alarme a mais, não a menos.

## Leitura nova do sinal de perigo (ramo `guarda-108-leitura`, reprovada na 8.ª ronda)

Fica inteira para a 109. O relatório está em `docs/relatorios/108-verificacao-independente-8.md`. Falta resolver:

- Um acontecimento com hora que não é registo, depois do sinal, dá a sua hora ao registo seguinte: «os lábios estão azuis, telefonei ao médico às 8, bebeu 80 ml às 11» grava às 08:00. No `e39d9748` grava às 11:00.
- O mesmo com «medi 36,9 às 8», e em francês com «il pesait 6,2 kg à 10h».
- Causa comum: sem o sinal, estas frases já saem erradas no `e39d9748`. É esse erro antigo que se corrige primeiro.
- «Il pesait 6,2 kg à 10h. Il a pris du paracétamol à 14h», em conversa, inventa uma toma às 10:00, também sem sinal e também no `e39d9748`. É o mais importante desta lista.

## Ensaio do emulador com o telemóvel cheio

O ensaio enche o disco até ao último byte e, por vezes, é o Android que rebenta e não a app (52582165511; explica também o caso por explicar de 26/12). Falta esperar que o Android volte antes de reabrir a app, para comparar os registos também nesse caso.
