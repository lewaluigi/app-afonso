# Décimo segundo tester de dados da versão 102 (22/12/2026, commit b5ea84c)

Veredicto dele: no uso normal não encontrou perdas nem duplicados. Encontrou 8 situações limite em que um registo ou uma mudança se perdia ou não chegava. Todas falhavam também na 101.

| # | Situação | Estado |
|---|---|---|
| 1 | Toques no ecrã bloqueado perdidos quando o nome de quem regista já saiu da lista | corrigido: ficam à espera no telemóvel até alguém ser escolhido |
| 2 | Toques com mais de 3 dias deitados fora sem aviso | corrigido: entram até 60 dias |
| 3 | Remover um bebé deixava o cartão dele no ecrã bloqueado, e um toque por entregar prendia o cartão do bebé que fica | corrigido |
| 4 | Telemóvel sem espaço: a atualização automática ou a troca de bebé perdia o registo que só estava no ecrã | corrigido: a app fica na página e avisa |
| 5 | Telemóvel sem espaço, em família: um registo já enviado podia não voltar a esse telemóvel | corrigido: o lugar de leitura espera |
| 6 | Telemóvel sem espaço: o toque saía da fila do Android sem ter ficado gravado | corrigido: só sai da fila depois de gravado |
| 7 | Repor uma cópia horas depois, quando outro telemóvel mudou outro campo do mesmo registo | **não corrigido, limite conhecido**: fica a versão mais recente inteira, como o ecrã diz, e o outro campo recua |
| 8 | Registo com fotografia antiga de mais de 90 KB nunca chega ao outro telemóvel, e a app dizia que estava tudo sincronizado | corrigido: a app diz quantos registos ficam só neste telemóvel; os outros seguem |

Sobre o ponto 7: a cópia não guarda como estava o registo antes da mudança, por isso a app não consegue saber qual dos campos é o novo.

Ensaios dele no repositório: `tests/assistente/dados12/` (`node tests/assistente/dados12/e8-bloqueio.js`, `e3-espaco.js`, `e9-grande.js`, `e10-reinicia.js`). Mudanças feitas aos ensaios depois de recebidos, só no banco de ensaio: no `e8`, o segundo telemóvel é fechado antes dos toques (o relógio de 20 segundos dele lia a fila do primeiro); no `e10`, a troca de bebé também conta como certa quando a app fica na página com o aviso à vista; o `e9` ficou só com a cena do registo grande.

A fila do ecrã bloqueado foi imitada a partir de `LockCard.java`. Não foi testada num telemóvel real.

## Nota sobre o telemóvel cheio em família

Com um telemóvel sem espaço entre três, em casos raros um campo mudado ao mesmo tempo ainda volta atrás. É o limite da secção 4n do relatório da parte A e depende dos bytes livres. Prova: a meio desta volta, uma chave nova de poucos bytes no armazenamento bastou para o ensaio `dados102e-cheio` (sementes 1 a 6) dar 1 campo a voltar atrás em 420 operações. A app deixou de escrever essa chave sem necessidade e o ensaio voltou a passar com as mesmas sementes, mas o limite continua a existir. Nenhum registo se perdeu nem se duplicou.
