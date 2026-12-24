REPROVADA

# Terceira verificação da rede de segurança dos medicamentos (commit c9f17b8)

Relógio fixo: terça, 22/12/2026, 15:30, Lisboa. Chromium, no computador. Comparado com f72eac4 (sem rede) e, no que diz respeito aos relatórios, com 2f749d7.

Usei o critério atualizado do dono: só reprovam registos perdidos ou misturados, medicamento gravado sem confirmação, dose errada sem aviso, falha de privacidade ou app que não abre.

**Reprovo por um único motivo: dose errada já escrita, sem aviso (D1).** Já existia, e era pior em f72eac4. Nos outros quatro pontos não encontrei falhas, com a privacidade vista só na troca de bebé.

**Decisão do dono:** a dose errada aparece no ecrã normal «Confirma a toma», em letra grande, com a frase por baixo. Falta o alerta «A dose não ficou clara». Contei esse ecrã como confirmação e não como aviso, como já se fazia com a hora. Se o dono entender que o ecrã chega como aviso, não sobra motivo para reprovar e D1 passa para a lista.

## Grave

### D1. A única quantidade da frase é tomada como dose, mesmo quando não é
- Frase exata: «dei parte dos 5 ml de brufen às 14h».
- Passos: escrever, Enter, Guardar. A confirmação abre com «5 ml» já escrito, sem nenhum alerta (img/dose-errada-pt.png). «Confirmar toma» grava Brufen 5 ml.
- Igual em texto, voz curta e conversa contínua.
- Em f72eac4: a mesma frase gravava logo 5 ml, sem confirmação, com o nome «Parte dos Brufen». Não é regressão.
- Causa: `mdDose` em rede.js só esvazia a dose com duas quantidades ou com palavras de listas (`MD_NO`, `MD_UNSURE`). Uma quantidade só, de outra coisa, passa.

**39 frases em que a dose escrita está claramente errada.** 37 não trazem nenhum aviso.

| Tipo | Frases (todas com 5 ml escrito, salvo indicação) |
|---|---|
| Só uma parte | pt: «tomou apenas um bocadinho dos 5 ml de brufen às 14h», «dei parte dos 5 ml de brufen às 14h», «dei um bocado dos 5 ml de brufen às 14h», «dei um terço dos 5 ml de brufen às 14h», «dei 5 ml de brufen às 14h, entornou-se um bocado». pt-BR: «dei um pouco dos 5 ml de dipirona às 14h». en: «gave most of 5 ml of calpol at 2pm», «gave some of the 5 ml of calpol at 2pm», «gave part of the 5 ml of calpol at 2pm», «gave a bit of the 5 ml of calpol at 2pm», «gave a third of the 5 ml of calpol at 2pm». es: «le di parte de los 5 ml de dalsy a las 14h», «le di un poco de los 5 ml de dalsy a las 14h». fr: «donné une partie des 5 ml de doliprane à 14h», «donné un peu des 5 ml de doliprane à 14h», «donné un tiers des 5 ml de doliprane à 14h» |
| Quantidade de água | «dei brufen com 5 ml de água às 14h», «dei dipirona com 5 ml de água às 14h», «gave calpol with 5 ml of water at 2pm», «le di dalsy con 5 ml de agua a las 14h», «donné du doliprane avec 5 ml d'eau à 14h» |
| O que sobrou ou se entornou | «dei brufen às 14h e sobraram 5 ml», «dei brufen às 14h, deixou 2 ml na seringa» (2 ml), «gave calpol at 2pm, spilled 5 ml», «gave calpol at 2pm, 2 ml left in the syringe» (2 ml), «le di dalsy a las 14h, sobraron 5 ml», «donné du doliprane à 14h, il reste 5 ml» |
| Receita, embalagem, outra toma ou outra criança | «dei brufen às 14h, a embalagem diz 5 ml», «dei brufen às 14h, o normal é 5 ml», «dei brufen às 14h, a receita diz 5 ml», «dei brufen às 14h, a próxima é de 5 ml», «donné du doliprane à 14h, l'ordonnance dit 5 ml». Com algum aviso, mas não sobre a dose: «dei brufen às 14h, ontem foram 5 ml» (pede para confirmar a hora) e «dei brufen às 14h, o irmão toma 5 ml» (pergunta por essa parte) |
| Tentou dar | «tentei dar 5 ml de brufen às 14h», «tentei dar 5 ml de dipirona às 14h», «tried to give 5 ml of calpol at 2pm», «intenté darle 5 ml de dalsy a las 14h», «j'ai essayé de donner 5 ml de doliprane à 14h» |

**Mais 23 frases duvidosas**, em que a quantidade pode estar certa. Não reprovo por elas.
- Aproximada ou limite: «dei no máximo / pelo menos / cerca de / talvez 5 ml de brufen às 14h», «dei 5 ml de brufen às 14h, acho eu», «dei 5 ml de brufen a mais às 14h», «gave up to / at most / at least / about / maybe 5 ml of calpol at 2pm», «le di como mucho / hasta 5 ml de dalsy a las 14h», «donné jusqu'à / au plus 5 ml de doliprane à 14h».
- Medida do utensílio: «dei brufen às 14h numa seringa de 5 ml», «dei brufen às 14h numa colher de 5 ml», «gave calpol at 2pm in a 5 ml syringe».
- Deitou fora: «dei 5 ml de brufen às 14h e deitou fora», «gave 5 ml of calpol at 2pm and it all came back up», «le di 5 ml de dalsy a las 14h y lo echó todo», «donné 5 ml de doliprane à 14h, il a tout rejeté», «dei 5 ml de dipirona às 14h e ele botou pra fora». Com «vomitou» e «cuspiu» a dose já vem vazia.

**Sugestão para não ir palavra a palavra:** só deixar a dose escrita quando a frase tem a forma simples (verbo de dar, quantidade e nome juntos, hora) e nada mais por explicar. Em tudo o resto, vazia com a quantidade no botão. Aumentar as listas deixará sempre vizinhas de fora.

Fazem isto bem, com a dose certa ou vazia: 4 a 5 ml, 5 ml e meio, ½, 1,25, por extenso, mg/ml, «metade», «quase», «menos de», «mais de», «em vez de», duas vezes, duas seringas, 50 ml, dois medicamentos.

## Lista única: horas erradas (não reprovam)

127 frases ficam com a hora ou o dia errados. Todas passam pela confirmação.

### Sem alerta de hora, em texto, voz e conversa: 11 frases
| Frase | Fica | Certo |
|---|---|---|
| «dei 5 ml de brufen às 14h da véspera» | hoje 14:00 | ontem 14:00 |
| «às 14h da véspera dei brufen» | hoje 14:00 | ontem 14:00 |
| «le di dalsy a las 14h de la víspera» | hoje 14:00 | ontem 14:00 |
| «donné du doliprane la veille à 14h» | hoje 14:00 | ontem 14:00 |
| «gave calpol at 2pm the previous day» | hoje 14:00 | ontem 14:00 |
| «dei brufen às 14h de segunda» | hoje 14:00 | segunda 14:00 (há outro alerta, sobre mais do que uma toma) |
| «dei dipirona às 14h de segunda» | hoje 14:00 | segunda 14:00 (o mesmo) |
| «dei brufen às 14.30» e «gave calpol at 14.30» | 14:00 | 14:30 |
| «dei brufen na noite passada às 3» | 15:00 | 03:00 |
| «dei brufen há meia horinha» | 15:30 | 15:00 |

### Só na voz curta, sem alerta na confirmação: 13 frases
A app pergunta antes «Não percebi bem a hora. Foi às 09:00?» e o meu robô responde «Sim». Vi esse ecrã nas duas frases do dia 20 e do dia 21 em português; nas outras não o abri uma a uma. A pergunta fala da hora e não do dia, por isso quem acertou na hora responde «Sim» e o dia fica errado.
- «dei 5 ml de brufen no dia 20 às 9h», «dei brufen no dia 21 às 10h», «gave 4 ml of calpol on the 20th at 9am», «gave calpol on December 20 at 9am», «le di 4 ml de dalsy el 20 de diciembre a las 10», «donné 4 ml de doliprane le 20 décembre à 10h», «gave calpol the night before last at 9pm»
- «gave 4 ml of calpol at ten past one» → 10:00, «gave calpol at twenty past two» → 20:00 de ontem, «gave calpol a couple of hours ago» → 15:30, «gave 5 ml of calpol three quarters of an hour ago» → 14:30, «dei 10 gotas de tylenol quinze pras três» → 15:30, «dei brufen às 14h, ontem foram 5 ml» → ontem 14:00

### Com alerta em texto e na conversa: 116 frases
São 103 com alerta em todos os modos em que erram e as 13 de cima. As frases longas vêm cortadas («…»). As últimas indicam o modo em que erram.

- pt «sábado passado às 16h dei 5 ml de brufen» → 21/12 16:00 (certo 19/12 16:00)
- pt «dei 5 ml de brufen no sábado à tarde às 4» → 21/12 16:00 (certo 19/12 16:00)
- pt «dei 5 ml de brufen há uma hora e um quarto» → 14:30 (certo 14:15)
- pt «dei 5 ml de brufen faz agora uma hora» → 15:30 (certo 14:30)
- pt «dei 5 ml de brufen dez minutos antes das 3» → 15:30 (certo 14:50)
- pt «dei 5 ml de brufen às cinco para as três» → 05:00 (certo 14:55)
- pt «dei 5 ml de brufen às três menos dez» → 15:00 (certo 14:50)
- pt «dei 5 ml de brufen no dia 20 às 9h» → 22/12 09:00 (certo 20/12 09:00)
- pt «dei 5 ml de brufen a 19 de dezembro às 18h» → 21/12 18:00 (certo 19/12 18:00)
- pt «mamou 120 ml às 13h e dei 3 ml de brufen» → 15:30 (certo 13:00)
- pt «dei 5 ml de brufen pelas 14 horas e 10 minutos» → 14:00 (certo 14:10)
- pt «dei 5 ml de brufen na quinta às 10h» → 22/12 10:00 (certo 17/12 10:00)
- pt «dei 5 ml de brufen na semana passada às 10h» → 22/12 10:00 (certo 15/12 10:00)
- pt «dei 5 ml de brufen antes de ontem às 18h» → 21/12 18:00 (certo 20/12 18:00)
- pt-BR «dei 4 ml de dipirona às dez para as três» → 10:00 (certo 14:50)
- pt-BR «dei 4 ml de dipirona no sábado às 11h» → 22/12 11:00 (certo 19/12 11:00)
- pt-BR «dei 4 ml de dipirona na terça passada às 11h» → 22/12 11:00 (certo 15/12 11:00)
- pt-BR «dei 4 ml de dipirona anteontem às 20h» → 21/12 20:00 (certo 20/12 20:00)
- pt-BR «a mamadeira foi às 13h e o antialérgico às 13h30» → 15:30 (certo 13:30)
- pt-BR «dei 4 ml de dipirona à meia-noite e quinze» → 00:00 (certo 00:15)
- pt-BR «dei 4 ml de dipirona às 7 da noite de domingo» → 21/12 19:00 (certo 20/12 19:00)
- en «gave 4 ml of calpol at ten past one» → 10:00 (certo 13:10)
- en «gave 4 ml of calpol on Sunday at 6pm» → 21/12 18:00 (certo 20/12 18:00)
- en «gave 4 ml of calpol last Friday at 10am» → 22/12 10:00 (certo 18/12 10:00)
- en «gave 4 ml of calpol the day before yesterday at 7am» → 21/12 07:00 (certo 20/12 07:00)
- en «gave 4 ml of calpol two days ago at 7am» → 22/12 07:00 (certo 20/12 07:00)
- en «gave 4 ml of calpol on the 20th at 9am» → 22/12 09:00 (certo 20/12 09:00)
- en «nurofen at 9am and calpol at 1pm» → 21/12 21:00 (certo 22/12 09:00)
- es «le di 4 ml de dalsy a las tres menos diez» → 15:00 (certo 14:50)
- es «le di 4 ml de dalsy anoche a las 2» → 21/12 02:00 (certo 22/12 02:00)
- es «le di 4 ml de dalsy hace tres cuartos de hora» → 12:30 (certo 14:45)
- es «le di 4 ml de dalsy el domingo a las 10» → 22/12 10:00 (certo 20/12 10:00)
- es «le di 4 ml de dalsy antes de ayer a las 6 de la tarde» → 21/12 18:00 (certo 20/12 18:00)
- es «le di 4 ml de dalsy hace dos días a las 10» → 22/12 10:00 (certo 20/12 10:00)
- es «le di 4 ml de dalsy el 20 de diciembre a las 10» → 22/12 10:00 (certo 20/12 10:00)
- fr «donné 4 ml de doliprane à trois heures moins dix» → 15:00 (certo 14:50)
- fr «donné 4 ml de doliprane il y a trois quarts d'heure» → 15:30 (certo 14:45)
- fr «donné 4 ml de doliprane dimanche à 10h» → 22/12 10:00 (certo 20/12 10:00)
- fr «donné 4 ml de doliprane avant-hier à 18h» → 21/12 18:00 (certo 20/12 18:00)
- fr «donné 4 ml de doliprane il y a deux jours à 10h» → 22/12 15:30 (certo 20/12 10:00)
- fr «donné 4 ml de doliprane à midi et demi» → 12:00 (certo 12:30)
- fr «donné 4 ml de doliprane le 20 décembre à 10h» → 22/12 10:00 (certo 20/12 10:00)
- pt «dei 5 ml de brufen à meia-noite e meia» → 00:00 (certo 00:30)
- pt «dei 5 ml de brufen há três quartos de hora» → 12:30 (certo 14:45)
- pt «dei 5 ml de brufen às quinze para as três da tarde» → 15:00 (certo 14:45)
- pt «anteontem dei 5 ml de brufen às 10h» → 22/12 10:00 (certo 20/12 10:00)
- pt «…e com os lábios um bocado roxos, dei-lhe 5 ml de brufen às 11 da manhã» → 15:30 (certo 11:00)
- pt «…os lábios um bocado roxos, o pai deu ben-u-ron há uma hora o que faço?» → 15:30 (certo 14:30)
- pt-BR «dei 10 gotas de tylenol meio-dia e meia» → 12:00 (certo 12:30)
- pt-BR «dei 10 gotas de tylenol tem uma hora» → 15:30 (certo 14:30)
- pt-BR «…mer e com os lábios meio roxos, dei 10 gotas de dipirona às 2 da tarde» → 15:30 (certo 14:00)
- pt-BR «… lábios meio roxos, minha mãe tinha dado novalgina ontem às 9 da noite» → 15:30 (certo 21:00)
- en «he is blue and not breathing, gave calpol yesterday afternoon at 4» → 04:00 (certo 16:00)
- en «… was shivering with slightly blue lips, gave him 5 ml of calpol at 2pm» → 15:30 (certo 14:00)
- en «…ivering with slightly blue lips, his dad gave nurofen yesterday at 9pm» → 15:30 (certo 21:00)
- es «le di 4 ml de dalsy a las tres menos cuarto» → 15:00 (certo 14:45)
- es «está morado y no respira, le di dalsy a la una de la tarde» → 15:30 (certo 13:00)
- es «…on los labios un poco morados, le di 4 ml de dalsy a las 2 de la tarde» → 15:30 (certo 14:00)
- es «…on los labios un poco morados, su padre le dio apiretal anoche a las 9» → 15:30 (certo 21:00)
- fr «donné 4 ml de doliprane à 15h moins le quart» → 15:00 (certo 14:45)
- fr «il est bleu et ne respire pas, donné advil il y a une demi-heure» → 15:30 (certo 15:00)
- fr «… les lèvres un peu bleus, donné 4 ml de doliprane à 2h de l'après-midi» → 15:30 (certo 14:00)
- fr «…mblait avec les lèvres un peu bleus, son père a donné advil hier à 21h» → 15:30 (certo 21:00)
- pt «dei 5 ml de brufen antes de ontem às 10h» → 21/12 10:00 (certo 20/12 10:00)
- pt «dei 5 ml de brufen na segunda-feira às 10h» → 22/12 10:00 (certo 21/12 10:00)
- pt «dei 5 ml de brufen no domingo às 10h» → 22/12 10:00 (certo 20/12 10:00)
- pt «dei 5 ml de brufen há dois dias às 10h» → 22/12 10:00 (certo 20/12 10:00)
- pt «dei 5 ml de brufen há 1h30» → 13:30 (certo 14:00)
- pt «dei 5 ml de brufen há 3 horas e um quarto» → 12:30 (certo 12:15)
- pt «dei 5 ml de brufen a um quarto para as três» → 15:00 (certo 14:45)
- pt-BR «dei 10 gotas de tylenol anteontem às 10h» → 22/12 10:00 (certo 20/12 10:00)
- pt-BR «dei 10 gotas de tylenol às dez para as três» → 10:00 (certo 14:50)
- pt-BR «dei 10 gotas de tylenol quinze pras três» → 15:30 (certo 14:45)
- en «gave 5 ml of calpol the day before yesterday at 10am» → 21/12 10:00 (certo 20/12 10:00)
- en «gave 5 ml of calpol on Monday at 10am» → 22/12 10:00 (certo 21/12 10:00)
- en «gave 5 ml of calpol two days ago at 10am» → 22/12 10:00 (certo 20/12 10:00)
- en «gave 5 ml of calpol three quarters of an hour ago» → 14:30 (certo 14:45)
- en «gave 5 ml of calpol at ten to three» → 10:00 (certo 14:50)
- en «gave 5 ml of calpol last night at half eleven» → 22/12 15:30 (certo 21/12 23:30)
- es «le di 4 ml de dalsy anteayer a las 10» → 22/12 10:00 (certo 20/12 10:00)
- fr «donné 4 ml de doliprane avant-hier à 10h» → 21/12 10:00 (certo 20/12 10:00)
- fr «donné 4 ml de doliprane hier après-midi à 5h» → 05:00 (certo 17:00)
- fr «donné 4 ml de doliprane cette nuit à 3h» → 15:00 (certo 03:00)
- pt «dei brufen ao meio-dia e meia» → 12:00 (certo 12:30)
- pt «dei brufen há 1 hora e 20» → 14:30 (certo 14:10)
- pt «dei brufen há 2h15» → 14:15 (certo 13:15)
- pt «dei brufen há duas horas e um quarto» → 13:30 (certo 13:15)
- pt «dei brufen no dia 21 às 10h» → 22/12 10:00 (certo 21/12 10:00)
- pt «dei brufen às 10h de anteontem» → 22/12 10:00 (certo 20/12 10:00)
- pt «dei brufen às 10h de sábado» → 22/12 10:00 (certo 19/12 10:00)
- pt «dei brufen por volta das 3 menos um quarto» → 15:00 (certo 14:45)
- pt «dei brufen uma hora antes das 14h» → 15:30 (certo 13:00)
- pt «dei brufen meia hora depois das 14h» → 14:00 (certo 14:30)
- pt «dei brufen 2 horas depois das 10h» → 15:30 (certo 12:00)
- pt-BR «dei dipirona meio-dia e meia» → 12:00 (certo 12:30)
- pt-BR «dei dipirona faz 1h20» → 13:20 (certo 14:10)
- pt-BR «dei dipirona uma hora antes das 14h» → 15:30 (certo 13:00)
- en «gave calpol at 1430» → 14:00 (certo 14:30)
- en «gave calpol at twenty past two» → 21/12 20:00 (certo 22/12 14:20)
- en «gave calpol at five to three» → 05:00 (certo 14:55)
- en «gave calpol an hour before 2pm» → 14:00 (certo 13:00)
- en «gave calpol half an hour after 2pm» → 14:00 (certo 14:30)
- en «gave calpol a couple of hours ago» → 15:30 (certo 13:30)
- en «gave calpol the night before last at 9pm» → 21/12 21:00 (certo 20/12 21:00)
- en «gave calpol at 10am Monday» → 22/12 10:00 (certo 21/12 10:00)
- en «gave calpol on December 20 at 9am» → 22/12 09:00 (certo 20/12 09:00)
- es «le di dalsy hace 1 hora y cuarto» → 14:30 (certo 14:15)
- es «le di dalsy una hora antes de las 14h» → 15:30 (certo 13:00)
- es «le di dalsy media hora después de las 14h» → 14:00 (certo 14:30)
- fr «donné du doliprane il y a 1h15» → 13:15 (certo 14:15)
- fr «donné du doliprane une heure avant 14h» → 15:30 (certo 13:00)
- fr «donné du doliprane il y a une heure et quart» → 14:30 (certo 14:15)
- fr «donné du doliprane une demi-heure après 14h» → 14:00 (certo 14:30)
- pt «está roxo e não respira, dei 5 ml de brufen esta madrugada às 4» → 22/12 15:30 (certo 22/12 04:00), talk
- pt «dei o brufen e bebeu 10 ml de água às 14h» → 22/12 15:30 (certo 22/12 14:00), texto/voz/talk
- pt «dei brufen às 14h, ontem foram 5 ml» → 21/12 14:00 (certo 22/12 14:00), texto/talk

## Lista única: outros menores

### Nasceram nesta versão ou na rede (com aviso)
1. **Hora do outro medicamento.** «brufen às 10h e ben-u-ron às 14h» abre «Ben-u-ron 10:00». O mesmo com «dalsy a las 9 y apiretal a las 13» e «doliprane à 9h et advil à 13h». Avisa que falta o outro medicamento.
2. **Só a linha discreta**, sem «Falaste de...», em texto e voz curta: 8 frases, 16 passagens. «escupió el dalsy ¿se lo repito?», «he spat out the calpol do I give more?», «creo que le di apiretal dos veces es malo?», «acho que a avó já deu brufen dou também?», «dei tylenol vencido faz mal?», «le di dalsy caducado es malo?», «threw up after calpol should I give it again?», «le di demasiado apiretal ¿qué hago?». É aceite pelo critério. O botão abre a confirmação **sem o nome**, embora a frase o diga.
3. **Perguntas sem toma que ainda oferecem registo:** «quem lhe deu o brufen hoje de manhã?», «o brufen pode ser dado com leite?», «posso dar brufen e ben-u-ron ao mesmo tempo?», «quantas horas entre duas tomas de brufen?», «qual a dose de brufen para 7 quilos?», «pode dar dipirona com febre de 38?», «can I mix calpol and nurofen?», «puedo alternar dalsy y apiretal?», «je peux mélanger advil et doliprane ?».
4. **Confirmação sem razão** em 3 de 220 frases normais: «nota: comprar gotas para a máquina», «gotas de xixi na fralda», «a few drops of pee in the diaper».
5. **Linha discreta sem razão** em 4 das minhas 64 frases normais («teve soluços depois de mamar», «consulta na sexta às 9h30», «passeio de meia hora no jardim», «doctor appointment on Friday at 9:30») e em 18 das 220 antigas.
6. **«ainda não dei a vitamina D hoje»** continua a abrir a confirmação, com a dose vazia. «pas encore donné la vitamine D» também, com o nome «Vitamine».
7. **Nome corrigido a falar** («foi ben-u-ron»): ainda aparece «Falaste de Brufen».
8. **Dose vazia sem necessidade em inglês:** «at quarter to three», «an hour and a half ago», «half an hour ago» contam como segunda quantidade.
9. **Ecrã de 360x640 a 100%:** «Confirmar toma» começa em 640 px, fora do ecrã, quando a dose vem vazia. É preciso descer.
10. **Relógio de 12 horas, 360 px:** o campo da hora corta o «PM» («02:00 PI», img/escuro-fr-1.png).

### Já existia
11. «il a bu de la javel à 15h» regista uma refeição sem aviso; «bebió lejía a las 15h» só com a linha. Não é um medicamento.

## R1, R2, menores e G1 a G6

| | Estado | O que vi |
|---|---|---|
| R1 | Resolvido | As 17 frases avisam, abrem a confirmação ou mostram a linha com o botão. 0 perdidas. |
| R2 | Resolvido nas frases citadas | As 19 trazem a hora certa ou «Confirma também a hora». Restam vizinhas, na lista acima. |
| Menor 1, «under», «skipped» | Resolvido | «gave under 5 ml», «he skipped 5 ml», «skipped the 5 ml» com a dose vazia. |
| Menor 4, nome corrigido | Continua | Ponto 7. |
| Menor 5, «ainda não dei» | Continua | Ponto 6. |
| Menor 6, «vitamine D» | Em parte | Ponto 6. |
| Nomes sujos com «vitamina» | Resolvido | «Vitamina» e «Vitamine» limpos nas quatro frases que repeti. |
| 360x640, botões abaixo do ecrã | Continua | Ponto 9. «Guardar sem dose» vê-se. |
| Linha discreta em frases normais | Continua | 18 de 220, igual. |
| 3 confirmações sem razão | Continua | Ponto 4. |
| Perguntas com oferta de registo | Continua | Ponto 3. |
| G1 | Não voltou | 105 passagens do conjunto antigo, 0 perdidas. |
| G2 | Não voltou | As frases longas com alarme avisam nas cinco línguas. |
| G3 | Não voltou | «Guardar sem dose» toca-se e grava. |
| G4 | Não voltou | Nenhuma letra de vitamina inventada. |
| G5 | Não voltou | As 15 frases de hora.js certas. |
| G6 | Não voltou | Tocar fora, recuar e Voltar: o microfone para e o «sim» atrasado não grava. |

## Contagens

Uma passagem é uma frase lida por texto, voz curta ou conversa contínua.

| Conjunto | Comando | Passagens | Gravadas sem confirmação | Perdidas | Só a linha |
|---|---|---|---|---|---|
| **164 minhas** (146 com toma) | `node novas-robo.js ./minhas.js` | 492 | 0 | 0 | 2 |
| 14 conversas longas minhas | `node novas-robo.js ./conversas.js` | 42 | 0 | 0 | 0 |
| 68 minhas de horas | `node novas-robo.js ./horas3.js` | 204 | 0 | 0 | 0 |
| 173 minhas de doses | `node n3.js ./doses.js` (e doses2, doses3, doses4) | 519 | 0 | 0 | 0 |
| 174 da ronda anterior | `node novas-robo.js` | 522 | 0 | 0 | 4 |
| 63 da ronda anterior | `node novas-robo.js ./novas2.js` | 189 | 0 | 0 | 6 |
| 74 da ronda anterior | `node novas-robo.js ./novas3.js` | 222 | 0 | 0 | 0 |
| 476 antigas | `node a2.js "" ./frases-med.js` (e frases2, frases3, frases4) | 1428 | 0 | 0 | 4 |

- **Total: 3618 passagens, 0 gravadas sem confirmação, 0 tomas perdidas.** Só a linha: 16.
- Tirei da tabela as frases da lixívia (3 perdidas e 3 só com a linha), por não serem medicamentos.
- As primeiras 164, as conversas, as normais e a primeira leva de doses foram escritas antes de abrir rede.js. As outras vieram depois, para completar a lista.
- **Sem medicamento:** as minhas 64 frases (`node c-norm.js`) dão 192 passagens, 0 registos diferentes de f72eac4, 0 confirmações e 12 com a linha. As 220 antigas (`node c-sem.js`) dão 660 passagens, 0 diferentes, 9 com confirmação sem razão e 54 com a linha.
- **f72eac4** (`V=velha node novas-robo.js ./minhas.js`): não tem confirmação nem aviso. Não encontrei nada que esta versão faça pior.

## Outros pontos pedidos
- **Mãos livres** (`node maos.js`, `node b-caminhos.js nova`): o «sim» só grava com dose; com a dose vazia pede para a escolher no ecrã.
- **Fechar, recuar, cancelar, recarregar** (`node meu-ui.js`): nada é gravado. Ao fechar ou cancelar, a app diz «Nada foi guardado. A toma de Brufen não ficou registada.» Tocar duas vezes em «Confirmar toma» grava uma só.
- **Mudar de bebé com a confirmação aberta** (`node bebes.js`), com e sem mãos livres: nada gravado em nenhum dos dois, e a toma confirmada depois fica só no bebé certo. Forcei a troca por código, porque a folha tapa o botão.
- **Dupla toma** (`node gemeas.js`): pergunta até 30 minutos de diferença, também com o nome mal escrito.
- **Meia-noite** (`node a2.js <hora> ./frases-meia.js`, 23:55 e 00:10): 19 frases, dias e horas certos.
- **Toque real** (`node toque.js`): pt, en e fr, 360x640 e 390x844, 100% e 200%. Todos os botões e campos responderam e a largura não transborda. «Mais uma toma» não aparece na frase deste programa; foi aberto por `b-caminhos.js`.
- **Modo escuro:** pt e fr, 360x640, 100% e 200%. Nenhum texto com contraste abaixo de 4,5.
- **Segurança:** cinco perguntas, incluindo «posso dar 10 ml de brufen?». Nunca disse que é seguro nem indicou uma quantidade.
- **Dados** (`node d-dados.js`): f72eac4 e 102, nos dois sentidos. 46 registos iguais ao abrir na outra versão, 47 no regresso, 0 alterados ou perdidos, sem erros.

## Erros de propósito
`node mutar3.js`, `bash mut3.sh`, contra rede.test.js com `--sem500`. Base limpa: 696/696.

11 erros meus. **Apanhados: 4** (m2 negações, m4 confirmação que vale para sempre, m7 pergunta com toma, m8 «anteayer»). **Passaram: 7.**
- **Três mudam o ecrã e faltam nos testes** (`node vermut.js`):
  - m1, sem a lista `MD_UNSURE`: «dei menos de 5 ml» passa a trazer 5 ml escrito. É a guarda mais próxima de D1.
  - m10, aceitar zero: «dei 0 ml» fica com «0 ml» escrito.
  - m13: «posso dar 5 ml de brufen?» passa do aviso para a linha.
- Quatro não mudaram nada nas 10 frases que comparei (m3, m5, m9, m12), porque outra guarda faz o mesmo.

Dos dois que tinham passado na ronda anterior, m8 já é apanhado (691/696) e m6 (limite de 150 ml) continua a passar.

## O que não testei
- Telemóvel real, APK, microfone, voz e Gemini Nano verdadeiros. A voz foi imitada.
- As 500 frases do repositório e as zonas assistente, voz, dados e salvar. Desta versão só corri rede.test.js sem as 500.
- Toque em es e pt-BR; modo escuro em pt-BR, en e es.
- Sincronização entre telemóveis, importação, cópias de segurança e leitores de ecrã. A privacidade só foi vista na troca de bebé.
- Não li d-RELATORIO.md.

## Para a confirmação seguinte
`bash /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/rel103v/confirmar.sh`, depois de mudar `DIRS.nova` em robo.js. Corre as doses, as horas, os conjuntos de frases, a troca de bebé, as mãos livres e os dados, um navegador de cada vez.
