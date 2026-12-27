# Decisões da 108

Cada uma foi tomada sem perguntar, como o dono pediu: a mais segura para os dados e a mais fácil de desfazer.

1. **O ramo `guarda-108` nasce em `8fda523`,** e não em `879e3e5`. A app é a mesma; `8fda523` só junta os relatórios que fecham a 107. Desfazer: nada a desfazer.
2. **Não há tipos de registo novos.** As versões 104 a 107 deitavam-nos fora e mostravam um aviso. Os dados novos vão em campos dos tipos que já existem (`docs/108-CONTRATO.md`). Desfazer: os campos novos são ignorados por quem não os conhece.
3. **A confirmação entre telemóveis devolve a hora do relógio de quem enviou.** Assim um relógio errado nunca faz a app dizer que o outro recebeu o que não recebeu. Desfazer: tirar o registo `rc-` de cada telemóvel; nada depende dele.
4. **Leite ou medicamento:** «dei 5 ml» e «tomou 5 ml» também perguntam, porque se dizem das duas coisas. Desfazer: na regra da quantidade sem nome, juntar esses verbos aos do leite.
5. **Um telemóvel só fica calado quando sabe que o outro vai tocar:** o outro tem de ter dado sinal há menos de dois dias, com a mesma escolha de turno, os mesmos medicamentos e o mesmo fuso horário. Senão, tocam os dois. Desfazer: `tuQuiet`, em `turno.js`, a devolver sempre `false` (tocam sempre todos).
6. **Medicamentos e turno:** para um telemóvel se calar num medicamento, o outro tem de conseguir tocar com a app fechada. Na refeição basta que o outro toque com a app aberta, como já acontecia. Desfazer: em `tuSay`, trocar `med && p.r < 2` por `p.r < 2`.
7. **Passagem contra o horário:** tocam os dois até à próxima mudança do horário. No dia em que muda a hora, e 10 minutos antes e depois de cada troca, também.
8. **O modo calmo não é mais um ecrã inicial:** tira os números do ecrã Completo, do Simples e do de madrugada. O resumo e o PDF saem completos, porque foram pedidos. Desfazer: desligar em Mais.
9. **A morada só sai do telemóvel com um «sim» de cada vez.** Nunca vai no resumo do médico, na ligação do pediatra nem na caixa negra.
10. **Medidas ao nascer:** a folha aparece uma só vez, a seguir às boas-vindas e antes das cópias de segurança, e só a quem começa um bebé neste telemóvel. Quem entra com um convite não é perguntado. O perímetro cefálico não tinha campo próprio: fica como medição do dia do nascimento, que as versões 104 a 107 já sabem ler. Desfazer: em `setme`, trocar `msFirst()` por `svFirst()`.
11. **Corrigir a hora em dois toques:** «Há 5 min» e os outros atalhos gravam logo num registo que já existe, com «Anular». Se mais alguma coisa mudou na folha, ou se o registo é novo, continua a ser preciso «Guardar». Uma hora exata, no relógio, também continua a pedir «Guardar». Desfazer: em `tago`, deixar `one` sempre falso.
12. **Temperatura escolhida da lista:** continua a pedir «Guardar». Seria menos um toque, mas um toque ao lado gravava uma febre que não existe. Escrita à mão, o Enter do teclado já guarda.
13. **Medicamento novo:** os nomes dados nos últimos 90 dias aparecem em botões. A dose fica sempre vazia, e nenhuma dose antiga aparece na folha.
14. **Sintoma por passar:** aparece como «ainda não passou» durante 14 dias, em Bebé, Saúde, e também na passagem de turno. Desfazer: `SA_OPEN`, em `saude.js`.
15. **Alergias e doenças:** sem se dizer quem o disse, fica «suspeita», nunca «indicado pelo médico». Se um telemóvel apaga e o outro corrige o nome ao mesmo tempo, a alergia fica, como suspeita. No máximo 40. Na ligação do pediatra só vai com um «sim» de cada vez.
16. **Vómitos, bolçar muito e diarreia em bebés com menos de 3 meses:** a app não tem aviso próprio, e não se inventou nenhum. Fica como proposta, à espera de fonte clínica.
