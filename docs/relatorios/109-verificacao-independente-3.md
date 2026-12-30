APROVADA: commit a5b502e45981a6be06d2ccc51b4db8d04eb52c9d

Terceira verificação independente da 109 (ramo guarda-109). Ensaios próprios em `verif109/e/`, só com dados inventados. V=n3 corre este commit, V=o a 108.

Aprovo o commit inteiro da 109, juntando as três voltas, com os limites da secção «Não verificado». R1 e R2 estão resolvidos e não encontrei mais nada que reprove.

## Reprova

Nada.

## O que foi pedido nesta volta

1. **R2: resolvido.** 13 tamanhos, com «Anular» depois de Sono, de Repetir e de Xixi, com e sem medicamento: nenhum registo falso. O botão que grava continua debaixo do dedo a 360x640, 360x740 e 360x760, e já não grava.
   **R1: continua resolvido.** 20 casos de adormecer e acordar ficam gravados, também depois de reabrir a app; em 11 tamanhos com seis situações, nada fica apagado.
2. **Fechar folhas com dois toques.** 978 casos: 4 tamanhos, 12 folhas, Fechar, Guardar e três pontos do fundo escuro. Sem nada a contar, nenhum registo falso nem perdido. Com um cronómetro a contar há o caso da nota C.
   **Apagar com dois toques:** o registo fica apagado, como devia, e não aparece nenhum outro. O segundo toque pode cair na barra de baixo e mudar para o Diário; na 108 é igual.
3. **Apagar e «Anular» logo a seguir: responde.** A 360x640, 360x740, 393x800 e 412x915, com biberão, fralda, sono e temperatura, o registo volta sempre. No mesmo sítio, prova-o o ensaio novo.
4. **Toques de propósito depois de fechar uma folha.**
   - Noutro sítio, 120 ms depois: Repetir e Sono gravam, e o cartão da fralda e as linhas da lista abrem.
   - No mesmo sítio, 300 ms depois: o que só abre responde logo (fralda, linhas). O que grava não responde.
   - No mesmo sítio, 1 segundo depois: tudo responde.
   - O único toque que se perde: ver Repetir por trás do fundo escuro, tocar nele para fechar a folha e tocar outra vez antes de 0,9 s. Não há aviso, mas o botão está à vista e o toque seguinte conta. Aceitável.
   - Barra de baixo: enquanto a folha ainda desce (uns 0,1 s) pode tapar o toque. Vi-o uma vez em duas, e também na 108; não é da trava.
   - Cronómetros, trocar de lado, mais e menos, e teclado: como na segunda volta, contam todos.
5. **Ensaios novos em `duplo`: provam o que dizem.** Tirei a regra nova numa cópia e falharam os nove (Anular um sono, Anular uma fralda, Fechar a folha). Tirei a exceção de apagar e falhou o ensaio de apagar e «Anular». Com o commit tal como está, 47/47 em três corridas seguidas. Ver a nota D.

## Notas (não reprovam)

- **C. Fechar uma folha com dois toques pode parar um cronómetro.** Com um sono ou uma mamada a contar, se a tira de cima estiver debaixo do dedo, o segundo toque cai em «Acordou» ou «Parar» (`tmend`) ou troca de lado (`tmside`), porque estes botões não estão em ONE_TAP. Exemplos: a 412x915, folha da nota, Fechar, com um sono a contar; a 360x640, folha da temperatura, Fechar, com sono e mamada a contar. Aparece o aviso com «Anular».
  Não reprova porque a 108 já o fazia: Fechar a folha da medicação ou da fralda parava o sono pelo botão do arco (360x740, 360x780, 393x800), Fechar outras folhas parava a mamada, e o fundo escuro chegava a gravar um medicamento por «Marcar como dado». Isto último já não acontece na 109.
  Acerto simples, quando quiserem: contar também `tmend` e `tmside` na parte do `tapAt.gone`. Não o experimentei.
  Repetir: `V=n3 node e/folha.js 3`, `V=o node e/folha2.js 1`.
- **D. Um dos ensaios novos pode falhar sem defeito na app.** Com a máquina carregada, «Anular uma fralda» falhou 2 de 3 vezes (236/238 no ficheiro inteiro): o segundo toque caiu em «Cores das fezes», que abre uma folha, e o ensaio exige que não haja folha aberta. Nada ficou gravado. O redesenho depois de «Anular» desfaz a posição que o ensaio forçou. Pode dar vermelho no «Verificar tudo»; bastava não exigir a folha fechada nesse caso.
- Continuam as notas A (a lista muda de tamanho com o ecrã deslizado) e B (medicamento sem nome) da segunda volta.
- Ficam para a 110, já aceites: notas 5 e 8 da primeira volta.

## Juntando as três voltas

Entre 78f919f e a5b502e só mudaram `app.js` (a trava), um ficheiro de ensaios e documentos. Por isso continua a valer, sem ter sido repetido no a5b502e:

- **Na segunda volta (78f919f):** números de Hoje iguais aos do Diário, medicamentos, lista que encurta, linhas que abrem o registo certo, modo só ver, notas 3, 4, 6 e 7, e a leitura dos ensaios alterados.
- **Na primeira volta (d1b3f05):** demonstração sem tocar em dados reais, e quem vem da 108 com as escolhas e os registos (cartões escondidos, simples, madrugada, calmo, segundo bebé). As mudanças seguintes não tocam nessa parte do código.

O ponto 1 do pedido está cumprido.

## Não verificado

Telemóveis reais, emulador, iPhone e APK; service worker e atualização verdadeira da 108 para a 109; leitor de ecrã verdadeiro e voz; sincronização entre dois telemóveis; as 7 cores e as outras línguas; zonas e «Verificar tudo». A comparação da nota C com a 108 não chegou ao fim em todos os tamanhos, por tempo; os exemplos dados são os que vi.
