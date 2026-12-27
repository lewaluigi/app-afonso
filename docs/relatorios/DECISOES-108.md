# Decisões da 108

Cada uma foi tomada sem perguntar, como o dono pediu: a mais segura para os dados e a mais fácil de desfazer.

1. **O ramo `guarda-108` nasce em `8fda523`,** e não em `879e3e5`. A app é a mesma; `8fda523` só junta os relatórios que fecham a 107. Desfazer: nada a desfazer.
2. **Não há tipos de registo novos.** As versões 104 a 107 deitavam-nos fora e mostravam um aviso. Os dados novos vão em campos dos tipos que já existem (`docs/108-CONTRATO.md`). Desfazer: os campos novos são ignorados por quem não os conhece.
3. **A confirmação entre telemóveis devolve a hora do relógio de quem enviou.** Assim um relógio errado nunca faz a app dizer que o outro recebeu o que não recebeu. Desfazer: tirar o registo `rc-` de cada telemóvel; nada depende dele.
