APROVADA: commit 5edaa4a18a0fac3c2b6e46af9e59f697c86a07f3 (ramo guarda-109)

# Confirmação curta da 109

## O que mudou desde o a5b502e

Cinco ficheiros: `docs/109-PEDIDO.md`, o relatório 3, `tests/assistente/t107/lib.js`, `tests/assistente/t108/lib.js` e `tests/assistente/t109-hoje.test.js`. Em `web/` e `web-beta/` não mudou nada. A app é a mesma que aprovei no a5b502e.

## 1. Algum ensaio ficou mais largo e esconde um defeito da app?

Não encontrei nenhum caso.

- **`pendente()` antes da comparação final (t107/lib.js).** As comparações em `certo` são as mesmas: memória de cada telemóvel, disco, servidor e registos de base. Só se adianta a escrita que a app faria 3 s depois. Pus dois defeitos de propósito em cópias da app e a cena `eTurno` apanhou os dois: a linha do telemóvel só na memória, sem ir ao disco (5 de 6), e a linha reescrita sem parar (5 de 6, «os envios param» falha).
- **Toque que já chegou não se repete (t108/lib.js).** Fica mais exigente: se a app ignorar um toque que chegou, o ensaio já não o disfarça com outro. Limite pequeno: conta qualquer clique na página e não só no botão pedido. Um toque no sítio errado passa em `toca`, e só é apanhado se a verificação seguinte da cena der por isso.
- **Folha aberta aceite em «Anular uma fralda» (t109-hoje).** Este é mais largo, mas só nesse caso. Continua a exigir que nada fique gravado e que nenhum sono fique a contar, que era o defeito R2. A folha «Cores das fezes» não grava. Nos outros casos a folha aberta continua a reprovar.

## 2. A explicação do documento bate certo com o código?

Sim. `put` chama `scheduleNativeSoon`, que espera 3 s e corre `scheduleNative`, que chama `tuAck`. Com o turno em uso, `tuAck` escreve em `settings.tur` uma linha sobre o próprio telemóvel. O ensaio lê a memória e o disco em dois momentos, e a escrita cabe entre os dois.

**A diferença entre a memória e o disco podia ser um defeito da app?** Não, neste caminho:

- `tuAck` grava por `setS` e `put`, que mudam a memória e escrevem no disco na mesma volta, sem espera pelo meio.
- Dois telemóveis, passagem de turno e uma vigia que compara memória e disco na mesma leitura, de 5 em 5 ms: cerca de 1900 comparações em cada um, 5 escritas ao todo, zero diferenças.
- Com duas leituras separadas por 3,6 s, a diferença aparece, e é só a linha do próprio telemóvel. A 108 dá o mesmo resultado.
- Depois de assentar, mais três voltas não deram nenhum envio: os telemóveis não ficam a responder um ao outro.
- Fechar e reabrir a app devolve as definições iguais.

A exceção é o telemóvel sem espaço, ou um mês que não se consegue ler: aí os registos ficam só no ecrã. Isso já era assim na 108; sem espaço, a app mostra o aviso vermelho e volta a tentar. Não é o que falhou no ensaio.

## Ensaios que corri

- `t108-dois` (`eTurno`, `eSintoma`): 11 de 11, uma vez.
- `t109-hoje duplo`: 47 de 47, uma vez.

## O que não verifiquei

- As zonas e o «Verificar tudo», que correm à parte.
- As contagens do documento que vêm dessas corridas: 13 de 14 zonas, e 5 falhas em 24 na 108 com a máquina carregada.
- Os ensaios com a máquina muito carregada.

## Notas, sem bloquear

- Fechar uma folha com dois toques rápidos pode parar um cronómetro por baixo do dedo. O documento já o deixa para a 110.
