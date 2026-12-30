# Plano da 111

Só plano, sem código. A 111 começa depois da 110, a dos lembretes de medicamentos.

**A rever antes de começar:** com dois telemóveis ligados, um registo de tipo novo não se perde na família. As versões antigas ignoram-no, não o reescrevem e não o apagam do servidor. A 110 usa essa forma nos lembretes. A tabela abaixo mede só o que fica guardado dentro de um telemóvel antigo.

## Primeiro: não perder dados com as versões 104 a 110

Ensaiei-o nas seis versões, com dados inventados: abrir, mudar o registo, corrigir na folha, fechar, abrir outra vez e recuperar de uma cópia.

| O que a 111 escreve | 104 a 110 |
|---|---|
| Um tipo de registo novo | **Perde-se**: estas versões deitam fora os tipos que não conhecem |
| Um campo novo num registo que já existe (fralda, nota, definições) | Fica igual, nas seis |

Por isso:

1. **Nenhum tipo de registo novo.** Os passos ficam num campo novo das definições, um por um. O «feito» fica num campo da fralda ou da refeição. As notas da consulta são uma Nota normal com um campo novo.
2. **Um passo nunca desaparece por faltar.** Da 104 à 106, a mudança mais recente ganha por inteiro. Se um desses telemóveis mudar as definições ao mesmo tempo, pode enviar uma lista antiga. A 111 só apaga um passo quando alguém o apaga (fica uma marca). Se ele faltar no que chega, a 111 repõe-no e volta a enviá-lo.
3. **Textos longos.** As versões antigas cortam a 4000 letras os textos diretos de um registo. O original da consulta fica dentro do campo novo, onde não o cortam, e com um limite que caiba na sincronização.
4. **O que as versões antigas mostram:** a nota aparece como uma Nota normal, e os passos não aparecem. Nada se perde.

Antes de fechar a 111, falta ensaiar com dois telemóveis ligados, um antigo e um novo, nos dois sentidos, e voltar da 111 à 110 e à 104.

## 1. Cuidados

- Lista escrita pela família: texto, ligação (fralda, refeição ou uma hora) e data de fim opcional.
- Ao registar uma fralda, os passos ligados a ela aparecem por baixo do «Guardado», para marcar. Fechar sem marcar não tem consequência e não gera aviso.
- Hoje ganha o cartão Cuidados, só quando há passos ativos.
- Partilhada entre os telemóveis. «Só ver» vê e não marca.

## 2. Notas da consulta

- Texto escrito ou ditado, lido no telemóvel pelas regras que já existem. Sem servidor e sem IA externa.
- Propõe passos, lembretes e contactos, um a um. Cada proposta mostra a frase de onde veio. Nada se guarda sem confirmar.
- **Regra fixa:** cada palavra, dose e hora de uma proposta tem de estar no texto. O que não se percebe fica só no texto, sem proposta. Uma dose nunca é completada.
- O texto original fica sempre à vista, por cima das propostas e depois na nota.
- Ensaio que bloqueia: textos inventados nas 5 línguas, com zero coisas acrescentadas.

## 3. Lembrete avulso

- Dois toques: «Lembrar» e depois a hora (daqui a 30 min, 1 h, 2 h, ou outra).
- Por voz: «lembra-me às 18 de ligar ao médico». Mostra o que percebeu antes de guardar.
- Fica só no telemóvel de quem o criou.

## 4. Pôr no relógio

- Botão «Pôr no relógio» num lembrete, só quando a hora está nas próximas 24 horas. O pedido do Android só leva hora e minutos, não leva o dia.
- Usa o pedido normal para criar alarmes. Precisa de uma autorização que o Android dá ao instalar, sem perguntar nada.
- Abre o relógio do telemóvel com a hora preenchida, e a pessoa confirma lá. A app não consegue saber se o alarme ficou, nem apagá-lo, e o ecrã diz isso.
- No iPhone e no browser não aparece.

## 5. Lembretes à hora certa

- **Causa:** a app já pede ao Android para acordar o telemóvel, mas falta-lhe a autorização para alarmes exatos. Sem ela, o Android escolhe o momento e atrasa.
- **Autorização:** «Alarmes e lembretes» (`SCHEDULE_EXACT_ALARM`). A alternativa `USE_EXACT_ALARM` não pergunta nada, mas a Play Store reserva-a para apps de relógio e calendário.
- **O que a pessoa vê:** na app, uma explicação e o botão «Permitir à hora certa». Abre a página do Android «Alarmes e lembretes», com um interruptor. A partir do Android 14 vem normalmente desligado. Até ao Android 11 não é preciso nada.
- Se disser que não, tudo continua como hoje, e a app diz que o lembrete pode chegar uns minutos depois.
- Obriga a um APK novo. A melhoria só fica provada com medições num telemóvel a sério.

## 6. Contactos

- Ficam numa lista própria do telemóvel de quem os escreveu, fora dos registos. Por isso não vão na sincronização.
- «Partilhar com a família» é por contacto e pede confirmação. Só então ele passa a ir com os dados partilhados.
- Um contacto tirado do texto de uma consulta também fica só no telemóvel. **Atenção:** se a nota for partilhada, o número escrito no texto vai com ela. A app avisa antes de guardar e deixa manter a nota só neste telemóvel.
- As cópias cifradas e a exportação perguntam se os contactos entram.

## Ordem

1. Formato dos dados e ensaio entre versões.
2. Cuidados.
3. Lembrete avulso e hora certa.
4. Pôr no relógio.
5. Contactos.
6. Notas da consulta, que usam tudo o resto.

## Para o dono decidir

- As notas da consulta são partilhadas com a família por omissão, ou ficam só no telemóvel de quem as escreveu?
