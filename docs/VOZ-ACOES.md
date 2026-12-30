# O que se faz a falar

Gerado por `node tests/voz/acoes/lista.js --escrever`. Não se muda à mão: as frases estão em `tests/voz/acoes/acoes.txt`.

Ações com frase: **461**. Já se fazem a falar: **461**. Faltam: **0**. Botões que não precisam de frase: 33.

«Já se faz» quer dizer que a app, a correr no navegador, percebeu todas as frases dessa linha. Não é um teste com pessoas nem num telemóvel.

## Hoje e cronómetros (36 de 36)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `breast:L` | «começa a mamar do lado esquerdo»<br>«cronómetro para o peito esquerdo» | faz logo e dá para anular ou voltar | já se faz |
| `breast:R` | «começa a mamar do lado direito» | faz logo e dá para anular ou voltar | já se faz |
| `q:feed` | «vai mamar agora»<br>«põe um timer para o peito» | faz logo e dá para anular ou voltar | já se faz |
| `q:sleep` | «vai dormir agora»<br>«põe um temporizador para a sesta» | faz logo e dá para anular ou voltar | já se faz |
| `q:tummy` | «cronómetro de bruços» | faz logo e dá para anular ou voltar | já se faz |
| `q:pump` | «vou tirar leite» | faz logo e dá para anular ou voltar | já se faz |
| `q:nappy` | «regista uma fralda» | faz logo e dá para anular ou voltar | já se faz |
| `q:temp` | «quero registar a temperatura» | faz logo e dá para anular ou voltar | já se faz |
| `q:med` | «quero registar um medicamento» | pede confirmação | já se faz |
| `q:note` | «quero escrever uma nota» | faz logo e dá para anular ou voltar | já se faz |
| `stopfeed` | «para o cronómetro» (com um cronómetro a contar)<br>«acabou de mamar» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `switch` | «troca de lado» (com um cronómetro a contar)<br>«agora do outro lado» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `undo` | «anula»<br>«não era isso»<br>«desfaz» | faz logo e dá para anular ou voltar | já se faz |
| `vaundo` | «anula o cronómetro» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `vaans:*` | «peito»<br>«esquerda» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `repbottle` | «repete o último biberão»<br>«outro biberão igual» | faz logo e dá para anular ou voltar | já se faz |
| `bottle:#` | «bebeu 120 ml de fórmula agora» | pede confirmação | já se faz |
| `bottle:custom` | «bebeu 95 ml de leite materno» | pede confirmação | já se faz |
| `nappy:w` | «fralda com xixi» | pede confirmação | já se faz |
| `nappy:d` | «fralda com cocó» | pede confirmação | já se faz |
| `nappy:wd` | «fralda com xixi e cocó» | pede confirmação | já se faz |
| `given:*` | «dei a vitamina D» | pede confirmação | já se faz |
| `morelog` | «mostra mais registos» | faz logo e dá para anular ou voltar | já se faz |
| `addpast` | «quero acrescentar um registo antigo» | faz logo e dá para anular ou voltar | já se faz |
| `askopen` | «quero fazer uma pergunta» | faz logo e dá para anular ou voltar | já se faz |
| `who` | «quem está a registar?» | faz logo e dá para anular ou voltar | já se faz |
| `setme:*` | «agora é o Pai a registar»<br>«sou a Mãe» | faz logo e dá para anular ou voltar | já se faz |
| `babies` | «mostra os bebés» | faz logo e dá para anular ou voltar | já se faz |
| `babygo:*` | «muda para o outro bebé» | faz logo e dá para anular ou voltar | já se faz |
| `babyadd` | «adiciona um bebé» | pede confirmação | já se faz |
| `babydel:*` | «remove este bebé do telemóvel» | pede confirmação | já se faz |
| `babydelok:*` | «remover deste telemóvel»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `handok` | «já vi o que aconteceu enquanto estive fora» | faz logo e dá para anular ou voltar | já se faz |
| `askalertseen:*` | «já vi este aviso» | faz logo e dá para anular ou voltar | já se faz |
| `install` | «instala a app» | abre no sítio certo; o resto é com o dedo | já se faz |
| `hideinstall` | «não mostres mais o convite para instalar» | faz logo e dá para anular ou voltar | já se faz |

## Registos novos, por escrito na folha (23 de 23)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `new:bottle` | «bebeu um biberão de 90 ml às três» | pede confirmação | já se faz |
| `new:breast` | «mamou dez minutos do lado esquerdo» | pede confirmação | já se faz |
| `new:solid` | «comeu puré de cenoura ao almoço» | pede confirmação | já se faz |
| `new:sleep` | «dormiu das duas às três e meia da tarde» | pede confirmação | já se faz |
| `new:nappy` | «mudei a fralda, tinha cocó» | pede confirmação | já se faz |
| `new:temp` | «tem 37 e meio de temperatura» | pede confirmação | já se faz |
| `new:med` | «dei o paracetamol às duas» | pede confirmação | já se faz |
| `new:note` | «nota: hoje esteve muito calmo» | pede confirmação | já se faz |
| `new:pump` | «tirei 80 ml de leite» | pede confirmação | já se faz |
| `new:tummy` | «esteve de bruços cinco minutos» | pede confirmação | já se faz |
| `new:growth` | «pesa cinco quilos e duzentos» | pede confirmação | já se faz |
| `new:sym` | «está com o nariz entupido» | pede confirmação | já se faz |
| `new:stash` | «guarda 90 ml de leite no frigorífico» | pede confirmação | já se faz |
| `new:appt` | «marca uma consulta para sexta às dez» | pede confirmação | já se faz |
| `new:mile` | «regista um marco» | pede confirmação | já se faz |
| `lgeditok:*` | «feito»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `msback` | «voltar» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `addq` | «aponta uma pergunta para a consulta: quando começa a sopa» | pede confirmação | já se faz |
| `bag` | «mostra um saco de leite da reserva» | faz logo e dá para anular ou voltar | já se faz |
| `baguse:used` | «usei o saco de leite mais antigo» | pede confirmação | já se faz |
| `baguse:freezer` | «passa o saco de leite para o congelador» | pede confirmação | já se faz |
| `baguse:thawed` | «descongelei um saco de leite» | pede confirmação | já se faz |
| `baguse:disc` | «deita fora o saco de leite mais antigo» | pede confirmação | já se faz |

## Corrigir e apagar (17 de 17)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `edit` | «corrige o último registo»<br>«abre a última fralda» | faz logo e dá para anular ou voltar | já se faz |
| `del` | «apagar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `delask` | «apaga o último registo»<br>«apaga a última fralda» | pede confirmação | já se faz |
| `delgo:*` | «apagar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `delno` | «cancelar»<br>«não» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `save` | «guardar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `tsave` | «guardar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `msopen:*` | «abre a medida que parece errada» | faz logo e dá para anular ou voltar | já se faz |
| `msnew` | «quero medir outra vez» | faz logo e dá para anular ou voltar | já se faz |
| `msyes:*` | «sim, 5,2 kg» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `mskeep` | «é mesmo 52 kg» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `msfix` | «corrigir o número» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `msfgo` | «guardar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `msfno` | «agora não»<br>«não» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `msswap` | «sim, trocar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `msasis` | «não, está certo»<br>«não» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `msskip` | «saltar esta medida» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |

## Ditar e confirmar o que foi dito (23 de 23)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `lgsend` | «bebeu 60 ml às onze» | faz logo e dá para anular ou voltar | já se faz |
| `lgsave` | «guardar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgdel:*` | «tira o segundo»<br>«apaga o último registo» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgedit:*` | «corrige o primeiro»<br>«muda o segundo registo» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgedtx` | «corrigir o texto» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgreread` | «voltar a ler» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgback` | «voltar» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgundo` | «anula o que acabei de guardar» | faz logo e dá para anular ou voltar | já se faz |
| `lgtq:*` | «foi da fralda» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgtqsplit:*` | «escolher em separado» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgunk:*` | «registar» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgunkk:*` | «fralda» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgwans:*` | «esquerda»<br>«120 ml» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgwskip` | «saltar» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgwsave` | «guardar já» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgwsplit` | «escolher em separado» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `lgwrong` | «percebi mal» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `nbuse:*` | «sesta» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `nbalt:*` | «peito» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `scalt:*` | «o segundo»<br>«o último» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `scok` | «corrigir»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `scnew` | «é um registo novo» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `scnote` | «guardar como nota» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |

## Medicação dita (nunca sem confirmação própria; a dose dita nunca vem escolhida) (12 de 12)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `mdok:*` | «confirmar toma»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `mdyes` | «registar toma»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `mdno` | «não houve toma»<br>«não» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `mddrop` | «não foi dada» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `mdheard:*` | «ouvi 5 ml» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `mdnodose` | «não sei a dose» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `mdother` | «outra dose» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `mdover` | «juntar registo» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `mdmore` | «mais uma toma» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `mdadd:*` | «registar toma» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `mdask:*` | «registar toma» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `mdback` | «voltar» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |

## Assistente (34 de 34)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `openask` | «abre as perguntas» | faz logo e dá para anular ou voltar | já se faz |
| `ask` | «quantas vezes mamou hoje» | faz logo e dá para anular ou voltar | já se faz |
| `asksend` | «a que horas foi a última fralda» | faz logo e dá para anular ou voltar | já se faz |
| `asknext:*` | «quanto mamou hoje» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `askex` | «dá-me um exemplo de pergunta» | faz logo e dá para anular ou voltar | já se faz |
| `askclear` | «limpa a pergunta» | faz logo e dá para anular ou voltar | já se faz |
| `askadd` | «guarda esta pergunta para a consulta» | faz logo e dá para anular ou voltar | já se faz |
| `askact` | «sim»<br>«abrir o diário» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `askmore` | «mostra o resto da resposta» | faz logo e dá para anular ou voltar | já se faz |
| `askother` | «outra coisa» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `askopt:*` | «quanto dormiu hoje» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `askk:*` | «sono» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `askp:*` | «últimos 7 dias» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `askspeak` | «lê a resposta em voz alta» | faz logo e dá para anular ou voltar | já se faz |
| `askmisses` | «mostra o que o assistente não percebeu» | faz logo e dá para anular ou voltar | já se faz |
| `askmiss` | «aponta que não percebeste» | faz logo e dá para anular ou voltar | já se faz |
| `askforget` | «esquece o que aprendeste comigo» | pede confirmação | já se faz |
| `askforgetok` | «apagar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `missclear` | «apaga a lista do que não percebeste» | pede confirmação | já se faz |
| `misscopy` | «copia a lista do que não percebeste» | abre no sítio certo; o resto é com o dedo | já se faz |
| `asub:tips` | «mostra as sugestões de hoje» | faz logo e dá para anular ou voltar | já se faz |
| `asub:ask` | «abre a página das perguntas» | faz logo e dá para anular ou voltar | já se faz |
| `asub:guide` | «abre o guia» | faz logo e dá para anular ou voltar | já se faz |
| `totips` | «mostra todas as sugestões» | faz logo e dá para anular ou voltar | já se faz |
| `gtopic` | «mostra os temas do guia» | faz logo e dá para anular ou voltar | já se faz |
| `gtopic:Alimentação` | «mostra o guia da alimentação» | faz logo e dá para anular ou voltar | já se faz |
| `gtopic:Cuidados diários` | «mostra o guia dos cuidados diários» | faz logo e dá para anular ou voltar | já se faz |
| `gtopic:Desenvolvimento` | «mostra o guia do desenvolvimento» | faz logo e dá para anular ou voltar | já se faz |
| `gtopic:Fraldas` | «mostra o guia das fraldas» | faz logo e dá para anular ou voltar | já se faz |
| `gtopic:Leite e extração` | «mostra o guia do leite e da extração» | faz logo e dá para anular ou voltar | já se faz |
| `gtopic:Pais` | «mostra o guia dos pais» | faz logo e dá para anular ou voltar | já se faz |
| `gtopic:Saúde` | «mostra o guia da saúde» | faz logo e dá para anular ou voltar | já se faz |
| `gtopic:Sono` | «mostra o guia do sono» | faz logo e dá para anular ou voltar | já se faz |
| `kb:*` | «como se conserva o leite» | faz logo e dá para anular ou voltar | já se faz |

## Andar pela app (47 de 47)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `tab:home` | «abre o Hoje»<br>«volta ao início» | faz logo e dá para anular ou voltar | já se faz |
| `tab:hist` | «abre o Diário» | faz logo e dá para anular ou voltar | já se faz |
| `tab:health` | «abre o separador do bebé» | faz logo e dá para anular ou voltar | já se faz |
| `tab:chart` | «abre os conselhos» | faz logo e dá para anular ou voltar | já se faz |
| `tab:more` | «abre o Mais»<br>«abre as definições» | faz logo e dá para anular ou voltar | já se faz |
| `tabhist` | «mostra o dia de hoje no Diário» | faz logo e dá para anular ou voltar | já se faz |
| `hsub:day` | «mostra o Diário por dia» | faz logo e dá para anular ou voltar | já se faz |
| `hsub:clock` | «mostra o relógio do dia» | faz logo e dá para anular ou voltar | já se faz |
| `hsub:week` | «mostra os gráficos da semana» | faz logo e dá para anular ou voltar | já se faz |
| `day:-1` | «mostra o dia anterior»<br>«mostra o dia de ontem» | faz logo e dá para anular ou voltar | já se faz |
| `day:1` | «mostra o dia seguinte» | faz logo e dá para anular ou voltar | já se faz |
| `sub:log` | «mostra os registos de saúde» | faz logo e dá para anular ou voltar | já se faz |
| `sub:growth` | «abre o crescimento» | faz logo e dá para anular ou voltar | já se faz |
| `sub:stash` | «abre a reserva de leite» | faz logo e dá para anular ou voltar | já se faz |
| `sub:appts` | «mostra as consultas» | faz logo e dá para anular ou voltar | já se faz |
| `sub:miles` | «mostra as etapas» | faz logo e dá para anular ou voltar | já se faz |
| `gtab:kg` | «mostra o gráfico do peso» | faz logo e dá para anular ou voltar | já se faz |
| `gtab:cm` | «mostra o gráfico do comprimento» | faz logo e dá para anular ou voltar | já se faz |
| `gtab:hc` | «mostra o gráfico do perímetro da cabeça» | faz logo e dá para anular ou voltar | já se faz |
| `grp:1` | «mostra os gráficos de um dia» | faz logo e dá para anular ou voltar | já se faz |
| `grp:7` | «mostra os gráficos de sete dias» | faz logo e dá para anular ou voltar | já se faz |
| `grp:14` | «mostra os gráficos de catorze dias» | faz logo e dá para anular ou voltar | já se faz |
| `grp:30` | «mostra os gráficos de trinta dias» | faz logo e dá para anular ou voltar | já se faz |
| `grp:c` | «mostra os gráficos desde a última consulta» | faz logo e dá para anular ou voltar | já se faz |
| `grnav:-1` | «mostra a semana anterior nos gráficos» | faz logo e dá para anular ou voltar | já se faz |
| `grnav:1` | «mostra a semana seguinte nos gráficos» | faz logo e dá para anular ou voltar | já se faz |
| `grgrow` | «vai dos gráficos para o peso» | faz logo e dá para anular ou voltar | já se faz |
| `govisit` | «abre a ficha das consultas» | faz logo e dá para anular ou voltar | já se faz |
| `morehealth` | «mostra mais registos de saúde» | faz logo e dá para anular ou voltar | já se faz |
| `stoolcard` | «mostra as cores do cocó» | faz logo e dá para anular ou voltar | já se faz |
| `urgent` | «quando devo procurar ajuda urgente» | faz logo e dá para anular ou voltar | já se faz |
| `emcard` | «o que digo ao telefone numa emergência» | faz logo e dá para anular ou voltar | já se faz |
| `emloc` | «diz-me onde estou para a emergência» | abre no sítio certo; o resto é com o dedo | já se faz |
| `msub` | «mostra todas as definições» | faz logo e dá para anular ou voltar | já se faz |
| `msub:baby` | «abre os dados do bebé» | faz logo e dá para anular ou voltar | já se faz |
| `msub:data` | «abre os dados e cópias» | faz logo e dá para anular ou voltar | já se faz |
| `msub:family` | «abre a família» | faz logo e dá para anular ou voltar | já se faz |
| `msub:help` | «abre a ajuda» | faz logo e dá para anular ou voltar | já se faz |
| `msub:lang` | «abre a língua e as unidades» | faz logo e dá para anular ou voltar | já se faz |
| `msub:mods` | «abre os módulos» | faz logo e dá para anular ou voltar | já se faz |
| `msub:phone` | «abre as opções deste telemóvel» | faz logo e dá para anular ou voltar | já se faz |
| `msub:remind` | «abre os lembretes» | faz logo e dá para anular ou voltar | já se faz |
| `about` | «o que faz esta app» | faz logo e dá para anular ou voltar | já se faz |
| `news` | «mostra as novidades» | faz logo e dá para anular ou voltar | já se faz |
| `demo` | «abre a demonstração» | pede confirmação | já se faz |
| `demoshare` | «partilha a demonstração» | abre no sítio certo; o resto é com o dedo | já se faz |
| `demoexit` | «sai da demonstração» | faz logo e dá para anular ou voltar | já se faz |

## Aspeto e definições (49 de 49)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `dawn` | «liga o modo madrugada»<br>«desliga o modo madrugada» | faz logo e dá para anular ou voltar | já se faz |
| `settheme:day` | «muda para o tema de dia» | faz logo e dá para anular ou voltar | já se faz |
| `settheme:night` | «muda para o tema de noite» | faz logo e dá para anular ou voltar | já se faz |
| `settheme:auto` | «põe o tema automático» | faz logo e dá para anular ou voltar | já se faz |
| `setsize` | «põe a letra normal» | faz logo e dá para anular ou voltar | já se faz |
| `setsize:l` | «põe a letra maior» | faz logo e dá para anular ou voltar | já se faz |
| `setsize:xl` | «põe a letra muito grande» | faz logo e dá para anular ou voltar | já se faz |
| `setflag:1` | «liga o modo simples» | faz logo e dá para anular ou voltar | já se faz |
| `setflag:0` | «desliga o modo simples» | faz logo e dá para anular ou voltar | já se faz |
| `setsex:f` | «é uma menina» | faz logo e dá para anular ou voltar | já se faz |
| `setsex:m` | «é um menino» | faz logo e dá para anular ou voltar | já se faz |
| `setdob` | «define a data de nascimento» | faz logo e dá para anular ou voltar | já se faz |
| `setshift` | «tira o turno da noite» | faz logo e dá para anular ou voltar | já se faz |
| `setshift:*` | «o turno da noite é do Pai» | faz logo e dá para anular ou voltar | já se faz |
| `notif` | «liga as notificações» | abre no sítio certo; o resto é com o dedo | já se faz |
| `addmed` | «acrescenta um medicamento aos lembretes» | pede confirmação | já se faz |
| `campo:askAlerts` | «desliga os avisos do assistente» | faz logo e dá para anular ou voltar | já se faz |
| `campo:askNew` | «desliga o assistente novo» | faz logo e dá para anular ou voltar | já se faz |
| `campo:awake` | «não deixes o ecrã apagar» | faz logo e dá para anular ou voltar | já se faz |
| `campo:arco` | «mostra o arco do dia» | faz logo e dá para anular ou voltar | já se faz |
| `campo:deep` | «tira o ainda mais escuro» | faz logo e dá para anular ou voltar | já se faz |
| `campo:handsFree` | «liga as mãos livres» | faz logo e dá para anular ou voltar | já se faz |
| `campo:carers` | «acrescenta a Avó a quem cuida» | pede confirmação | já se faz |
| `campo:gapH` | «avisa quando passarem quatro horas sem comer» | faz logo e dá para anular ou voltar | já se faz |
| `campo:gapWeeks` | «usa esse aviso até às seis semanas» | faz logo e dá para anular ou voltar | já se faz |
| `campo:wetMin` | «avisa com menos de seis fraldas molhadas» | faz logo e dá para anular ou voltar | já se faz |
| `campo:med.at` | «muda a hora da vitamina D para as dez» | pede confirmação | já se faz |
| `campo:med.name` | «muda o nome do medicamento» | pede confirmação | já se faz |
| `campo:med.on` | «desliga o lembrete da vitamina D» | pede confirmação | já se faz |
| `campo:mod.appts` | «esconde as consultas» | faz logo e dá para anular ou voltar | já se faz |
| `campo:mod.growth` | «esconde o crescimento» | faz logo e dá para anular ou voltar | já se faz |
| `campo:mod.miles` | «esconde as etapas» | faz logo e dá para anular ou voltar | já se faz |
| `campo:mod.pump` | «esconde a extração» | faz logo e dá para anular ou voltar | já se faz |
| `campo:mod.stash` | «esconde a reserva de leite» | faz logo e dá para anular ou voltar | já se faz |
| `campo:mod.tummy` | «esconde o tempo de bruços» | faz logo e dá para anular ou voltar | já se faz |
| `campo:solids` | «liga os sólidos» | faz logo e dá para anular ou voltar | já se faz |
| `campo:dob` | «nasceu a 13 de setembro» | pede confirmação | já se faz |
| `campo:bw` | «nasceu com três quilos e duzentos» | pede confirmação | já se faz |
| `campo:bl` | «nasceu com cinquenta centímetros» | pede confirmação | já se faz |
| `campo:mdone` | «marca um marco como feito» | pede confirmação | já se faz |
| `campo:name` | «muda o nome do bebé» | pede confirmação | já se faz |
| `campo:done` | «a consulta já foi feita» | faz logo e dá para anular ou voltar | já se faz |
| `campo:select-one` | «muda a língua para inglês» | faz logo e dá para anular ou voltar | já se faz |
| `campo:cal` | «junta a consulta ao calendário» | abre no sítio certo; o resto é com o dedo | já se faz |
| `campo:sy-code` | «quero escrever o código de convite» | abre no sítio certo; o resto é com o dedo | já se faz |
| `campo:import` | «importa um ficheiro» | abre no sítio certo; o resto é com o dedo | já se faz |
| `campo:qtext` | «aponta uma pergunta: pode comer iogurte» | faz logo e dá para anular ou voltar | já se faz |
| `campo:lgin` | «bebeu 70 ml às nove» | faz logo e dá para anular ou voltar | já se faz |
| `campo:askq` | «quanto dormiu ontem» | faz logo e dá para anular ou voltar | já se faz |

## Resumos e partilhar (21 de 21)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `summary:day` | «mostra o resumo do dia» | faz logo e dá para anular ou voltar | já se faz |
| `summary:week` | «mostra o resumo da semana» | faz logo e dá para anular ou voltar | já se faz |
| `summary:per` | «mostra o resumo deste período» | faz logo e dá para anular ou voltar | já se faz |
| `sumgo:*` | «refeições»<br>«sono» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `sumcopy` | «copia o resumo» | abre no sítio certo; o resto é com o dedo | já se faz |
| `sumdl` | «descarrega o resumo» | pede confirmação | já se faz |
| `sumshare` | «partilha o resumo» | abre no sítio certo; o resto é com o dedo | já se faz |
| `repper:#` | «faz o relatório dos últimos catorze dias» | faz logo e dá para anular ou voltar | já se faz |
| `repper:c` | «faz o relatório desde a última consulta» | faz logo e dá para anular ou voltar | já se faz |
| `repper:x` | «quero escolher as datas do relatório» | faz logo e dá para anular ou voltar | já se faz |
| `pdf` | «faz o PDF para o pediatra» | abre no sítio certo; o resto é com o dedo | já se faz |
| `pdf:day` | «faz o PDF do dia» | abre no sítio certo; o resto é com o dedo | já se faz |
| `pdf:week` | «faz o PDF da semana» | abre no sítio certo; o resto é com o dedo | já se faz |
| `export:json` | «exporta todos os dados» | pede confirmação | já se faz |
| `export:csv` | «exporta para uma folha de cálculo» | pede confirmação | já se faz |
| `sharelink` | «quero uma ligação para o pediatra» | faz logo e dá para anular ou voltar | já se faz |
| `sharemake` | «cria já a ligação» | pede confirmação | já se faz |
| `sharecopy:*` | «copia a ligação para o pediatra» | abre no sítio certo; o resto é com o dedo | já se faz |
| `sharesend:*` | «envia a ligação ao pediatra» | abre no sítio certo; o resto é com o dedo | já se faz |
| `sharedel:*` | «apaga a ligação do pediatra» | pede confirmação | já se faz |
| `copyinstall` | «copia a ligação para instalar» | abre no sítio certo; o resto é com o dedo | já se faz |

## Família e sincronização (47 de 47)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `syncnow` | «sincroniza agora» | faz logo e dá para anular ou voltar | já se faz |
| `famask` | «cria uma família» | pede confirmação | já se faz |
| `famnew` | «criar família»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `faminvite:full` | «convida alguém para registar» | faz logo e dá para anular ou voltar | já se faz |
| `faminvite:view` | «convida alguém só para ver» | faz logo e dá para anular ou voltar | já se faz |
| `famcopy:*` | «copia o convite» | abre no sítio certo; o resto é com o dedo | já se faz |
| `famyes` | «é a família certa: continuar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `famno` | «desligar este telemóvel»<br>«não» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `famdelete` | «apaga a família do servidor» | pede confirmação | já se faz |
| `famdeleteok` | «apagar do servidor»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `unsync` | «desliga a sincronização»<br>«sai da família» | pede confirmação | já se faz |
| `usecode` | «entra com o código de convite» | pede confirmação | já se faz |
| `joinok:*` | «entrar mesmo assim»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `joinretry` | «tenta entrar outra vez» | faz logo e dá para anular ou voltar | já se faz |
| `linkjoin:*` | «ver registos» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `pjtry` | «tenta outra vez entrar na família» | faz logo e dá para anular ou voltar | já se faz |
| `qrread` | «lê o código QR» | abre no sítio certo; o resto é com o dedo | já se faz |
| `qrpaste` | «quero colar o código de convite» | abre no sítio certo; o resto é com o dedo | já se faz |
| `invapp` | «abrir na app» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `invcopy` | «copiar código» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `invweb` | «continuar no browser» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `viewer` | «quero só ver» | faz logo e dá para anular ou voltar | já se faz |
| `viewjoin` | «entra só para ver» | pede confirmação | já se faz |
| `viewapart` | «abrir à parte» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `viewleave` | «sai do modo só de leitura» | pede confirmação | já se faz |
| `viewleaveok` | «sair e apagar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `recget` | «recupera a família» | pede confirmação | já se faz |
| `recgetok` | «recuperar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `recsave` | «guarda um acesso de recuperação» | pede confirmação | já se faz |
| `recsaveok` | «guardar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `recdel` | «apaga o acesso de recuperação» | pede confirmação | já se faz |
| `recdelok` | «apagar do servidor»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `gask:get` | «recupera a família com a conta Google» | abre no sítio certo; o resto é com o dedo | já se faz |
| `gask:save` | «guarda a família na conta Google» | abre no sítio certo; o resto é com o dedo | já se faz |
| `gget` | «continuar com Google» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `gsave` | «continuar com Google» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `ggetok` | «recuperar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `gsaveok` | «guardar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `gdel` | «apaga o que está na conta Google» | pede confirmação | já se faz |
| `gdelgo` | «iniciar sessão com o Google» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `gdelok` | «apagar a conta do servidor»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `gswap:*` | «usar outra conta Google» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `ghmove` | «passa os registos para a sincronização nova» | pede confirmação | já se faz |
| `ghmovego:*` | «passar agora»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `ghstay` | «fica na sincronização antiga» | pede confirmação | já se faz |
| `ghstayok:*` | «ficar só neste telemóvel»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `ghwasok` | «já apaguei» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |

## Cópias de segurança e recuperar (32 de 32)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `bkopen` | «abre a cópia de segurança» | faz logo e dá para anular ou voltar | já se faz |
| `bkon` | «liga a cópia de segurança» | abre no sítio certo; o resto é com o dedo | já se faz |
| `bkoff` | «desliga a cópia de segurança» | pede confirmação | já se faz |
| `bknow` | «faz já uma cópia de segurança» | faz logo e dá para anular ou voltar | já se faz |
| `bkpick` | «escolhe a pasta da cópia» | abre no sítio certo; o resto é com o dedo | já se faz |
| `bklist` | «mostra as cópias que estão na pasta» | faz logo e dá para anular ou voltar | já se faz |
| `bkread:*` | «abre a última cópia» | pede confirmação | já se faz |
| `bkrestore` | «repõe a cópia de segurança» | pede confirmação | já se faz |
| `bkcancel` | «não, cancelar»<br>«não» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `bkforce` | «repor mesmo assim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `bksame` | «sim, é o mesmo»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `bkasnew` | «abrir como outro bebé» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `bklater` | «lembra-me da cópia mais tarde» | faz logo e dá para anular ou voltar | já se faz |
| `backups` | «mostra as cópias do servidor» | faz logo e dá para anular ou voltar | já se faz |
| `backupask:*` | «repõe a cópia de ontem» | pede confirmação | já se faz |
| `backupdo:*` | «repor esta cópia»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `impcancel` | «não importar»<br>«não» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `impforce` | «importar mesmo assim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `impsame` | «sim, é o mesmo»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `impasnew` | «abrir como outro bebé» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `svopen` | «quero recuperar dados» | faz logo e dá para anular ou voltar | já se faz |
| `svget:*` | «recupera o bebé apagado» | pede confirmação | já se faz |
| `svnew:*` | «recupera como bebé novo» | pede confirmação | já se faz |
| `svnow:*` | «apaga de vez os dados deste bebé» | pede confirmação | já se faz |
| `svone:*` | «repõe este registo» | pede confirmação | já se faz |
| `svpick` | «procura a pasta das cópias» | abre no sítio certo; o resto é com o dedo | já se faz |
| `svfolder` | «recupera da pasta das cópias» | abre no sítio certo; o resto é com o dedo | já se faz |
| `svskip` | «continua sem recuperar» | pede confirmação | já se faz |
| `svtrash` | «mostra os registos apagados» | faz logo e dá para anular ou voltar | já se faz |
| `svtrash:*` | «mostra mais registos apagados» | faz logo e dá para anular ou voltar | já se faz |
| `svundel` | «repõe os registos apagados» | pede confirmação | já se faz |
| `svback` | «continuar»<br>«deixar apagados» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |

## Voz e microfone (26 de 26)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `voice` | «começa a ditar» | abre no sítio certo; o resto é com o dedo | já se faz |
| `lgmic` | «quero falar» | abre no sítio certo; o resto é com o dedo | já se faz |
| `askmic` | «quero perguntar a falar» | abre no sítio certo; o resto é com o dedo | já se faz |
| `cvstop` | «já está, acabei de falar»<br>«termina a gravação» | faz logo e dá para anular ou voltar | já se faz |
| `cvcancel` | «cancela a gravação»<br>«apaga esta gravação» | faz logo e dá para anular ou voltar | já se faz |
| `micvosk` | «escolhe como a app ouve» | faz logo e dá para anular ou voltar | já se faz |
| `vosksheet` | «mostra as línguas da voz» | faz logo e dá para anular ou voltar | já se faz |
| `voskget:*` | «descarrega a voz em português» | pede confirmação | já se faz |
| `voskdel:*` | «apaga a voz descarregada» | pede confirmação | já se faz |
| `voskstop:*` | «para de descarregar a voz» | faz logo e dá para anular ou voltar | já se faz |
| `voskwant:*` | «descarrega a voz quando houver Wi-Fi» | faz logo e dá para anular ou voltar | já se faz |
| `micdl` | «descarrega o reconhecimento do telemóvel» | pede confirmação | já se faz |
| `micdiag` | «verifica o microfone» | faz logo e dá para anular ou voltar | já se faz |
| `mictest` | «testa a minha voz» | faz logo e dá para anular ou voltar | já se faz |
| `micprobe` | «vê o que o reconhecimento aceita» | faz logo e dá para anular ou voltar | já se faz |
| `micxreset` | «volta a experimentar tudo no microfone» | faz logo e dá para anular ou voltar | já se faz |
| `miccopy` | «copia o diagnóstico do microfone» | abre no sítio certo; o resto é com o dedo | já se faz |
| `micfix` | «resolve o problema do microfone» | abre no sítio certo; o resto é com o dedo | já se faz |
| `lrnsheet` | «mostra o que aprendeste com as minhas correções» | faz logo e dá para anular ou voltar | já se faz |
| `failsheet` | «mostra as frases que falharam» | faz logo e dá para anular ou voltar | já se faz |
| `lrndel:*` | «esquece esta correção» | pede confirmação | já se faz |
| `npopen` | «mostra as palavras que não conheces» | faz logo e dá para anular ou voltar | já se faz |
| `npcopy` | «copia as palavras que não conheces» | abre no sítio certo; o resto é com o dedo | já se faz |
| `npclear` | «esvazia a lista de palavras» | pede confirmação | já se faz |
| `lgmisses` | «mostra os registos que não percebeste» | faz logo e dá para anular ou voltar | já se faz |
| `lgmissclear` | «apaga a lista dos registos mal percebidos» | pede confirmação | já se faz |

## Ajuda, diagnóstico e versão (17 de 17)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `feedback` | «quero dar uma opinião» | faz logo e dá para anular ou voltar | já se faz |
| `fbsend` | «escolher onde enviar» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `nanosheet` | «mostra a inteligência do telemóvel» | faz logo e dá para anular ou voltar | já se faz |
| `nanodl` | «descarrega o modelo do telemóvel» | pede confirmação | já se faz |
| `nanotest` | «experimenta o modelo do telemóvel» | faz logo e dá para anular ou voltar | já se faz |
| `srvdiag` | «verifica a ligação ao servidor» | faz logo e dá para anular ou voltar | já se faz |
| `srvcopy` | «copia o diagnóstico do servidor» | abre no sítio certo; o resto é com o dedo | já se faz |
| `cxopen` | «abre a caixa negra» | faz logo e dá para anular ou voltar | já se faz |
| `cxsel` | «mostra tudo na caixa negra» | faz logo e dá para anular ou voltar | já se faz |
| `cxsel:!` | «mostra só os erros da caixa negra» | faz logo e dá para anular ou voltar | já se faz |
| `cxcopy` | «copia a caixa negra» | abre no sítio certo; o resto é com o dedo | já se faz |
| `cxshare` | «partilha a caixa negra» | abre no sítio certo; o resto é com o dedo | já se faz |
| `cxclear` | «esvazia a caixa negra» | pede confirmação | já se faz |
| `updcheck` | «há uma versão nova» | faz logo e dá para anular ou voltar | já se faz |
| `updnow` | «atualiza a app» | pede confirmação | já se faz |
| `apkupd` | «descarrega a versão nova» | abre no sítio certo; o resto é com o dedo | já se faz |
| `apkallow` | «deixa instalar a versão nova» | abre no sítio certo; o resto é com o dedo | já se faz |

## Ecrãs novos da 107 (38 de 38)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `cores` | «abre as cores da app»<br>«quero ver as cores» | faz logo e dá para anular ou voltar | já se faz |
| `setcor:*` | «muda a cor para verde»<br>«põe o tema azul» | faz logo e dá para anular ou voltar | já se faz |
| `setcor:estrelado` | «põe o tema céu estrelado» | faz logo e dá para anular ou voltar | já se faz |
| `setnoite:*` | «põe o tema de noite» | faz logo e dá para anular ou voltar | já se faz |
| `coresdawn` | «abre o ecrã de madrugada» | faz logo e dá para anular ou voltar | já se faz |
| `hjcard:*` | «abre o cartão das fraldas» | faz logo e dá para anular ou voltar | já se faz |
| `hjbottle` | «regista um biberão» | faz logo e dá para anular ou voltar | já se faz |
| `hjbreast` | «abre o cronómetro do peito» | faz logo e dá para anular ou voltar | já se faz |
| `hjlog` | «ver registos» | faz logo e dá para anular ou voltar | já se faz |
| `hjwoke` | «acordou» | faz logo e dá para anular ou voltar | já se faz |
| `hjwokeno` | «anular»<br>«não» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `hjwokeok` | «guardar o sono»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `smday:*` | «mostra o dia de ontem» | faz logo e dá para anular ou voltar | já se faz |
| `smk:*` | «mostra a semana do sono» | faz logo e dá para anular ou voltar | já se faz |
| `btcount` | «contar o tempo deste biberão» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `btmilk:*` | «materno»<br>«fórmula» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `btsave` | «guardar 120 ml»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `btwhen:*` | «agora» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `tmgo:*` | «começa a mamar do lado esquerdo»<br>«põe um timer para os dois peitos» | faz logo e dá para anular ou voltar | já se faz |
| `tmkind:*` | «começa a tirar leite»<br>«põe um timer para o biberão» | faz logo e dá para anular ou voltar | já se faz |
| `tmopen` | «quanto tempo leva o sono?» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `tmpause` | «pausa» (com um cronómetro a contar)<br>«faz uma pausa no cronómetro» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `tmside:*` | «troca de lado» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `tmboth:*` | «ficam os dois» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `tmdrop` | «apaga o cronómetro» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `tmend` | «acabou de mamar» (com um cronómetro a contar)<br>«para o cronómetro do sono» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `tmendat` | «acabou às quatro e meia» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `tmago` | «começou cinco minutos antes» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `tmhour` | «começou às quatro» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `tmhourok` | «afinal começou às quatro e um quarto» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `tmis:*` | «é da mama» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `tmask` | «acabou às quatro e meia» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `tmkeep:*` | «o das 14:20» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `tmstill` | «ainda está a contar» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `tmwoke:*` | «sim, acordou»<br>«não, ainda dorme» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `vayes` | «sim, faz»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `vano` | «não» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `vaback` | «anula» | faz logo e dá para anular ou voltar | já se faz |

## Ecrãs novos da 108 (33 de 33)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `turno` | «passa o turno»<br>«quero passar o turno» | faz logo e dá para anular ou voltar | já se faz |
| `turno:*` | «passa o turno à Mãe» | faz logo e dá para anular ou voltar | já se faz |
| `tupa:*` | «Mãe» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `tugo` | «passar o turno à Mãe»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `tutext` | «partilha a passagem de turno» | pede confirmação | já se faz |
| `tuback` | «voltar» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `tusend` | «sim, partilhar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `tucopy` | «copia a passagem de turno» | abre no sítio certo; o resto é com o dedo | já se faz |
| `tuhor` | «abre o horário do turno» | faz logo e dá para anular ou voltar | já se faz |
| `tuhwho:*` | «Mãe» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `tuhadd` | «juntar outra mudança» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `tuhdel:*` | «tira a última mudança do turno» | pede confirmação | já se faz |
| `tuhsave` | «guardar o horário»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `tuhoff` | «desliga o horário do turno» | pede confirmação | já se faz |
| `calmo:1` | «liga o modo calmo» | faz logo e dá para anular ou voltar | já se faz |
| `calmo:0` | «desliga o modo calmo» | faz logo e dá para anular ou voltar | já se faz |
| `acomp` | «o que quero acompanhar» | faz logo e dá para anular ou voltar | já se faz |
| `folha` | «o que é que a avó precisa de saber»<br>«mostra a folha para quem fica com o bebé» | faz logo e dá para anular ou voltar | já se faz |
| `foedit` | «quero escrever a folha para a avó» | faz logo e dá para anular ou voltar | já se faz |
| `fosave` | «guardar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `foshare` | «partilha a folha»<br>«imprime a folha» | pede confirmação | já se faz |
| `fopdf` | «guardar em PDF, para imprimir» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `syend` | «a tosse já passou»<br>«já não tem tosse» | faz logo e dá para anular ou voltar | já se faz |
| `syfever` | «febre» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `foods` | «que alimentos já provou» | faz logo e dá para anular ou voltar | já se faz |
| `sgopen` | «adiciona uma alergia»<br>«adiciona uma alergia ao ovo» | faz logo e dá para anular ou voltar | já se faz |
| `sgsave` | «guardar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `sgdel` | «apaga a alergia ao ovo» | pede confirmação | já se faz |
| `sgdelok` | «apagar»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `mdskip` | «não gravar esta quantidade» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `paconv` | «tenho um convite» | faz logo e dá para anular ou voltar | já se faz |
| `pahide` | «esse telemóvel já não se usa» | faz logo e dá para anular ou voltar | já se faz |
| `paname` | «usar este nome» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |

## Ecrãs novos da 110 (6 de 6)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `remnew` | «novo lembrete»<br>«quero um lembrete» | faz logo e dá para anular ou voltar | já se faz |
| `remsave` | «guardar lembrete»<br>«sim» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `remdel` | «apagar lembrete» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `remexact` | «autorizar» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `remlater` | «agora não» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |
| `remhadd` | «outra hora» | resposta a uma folha aberta: o nome do botão, ou sim e não | já se faz |

## Botões que não precisam de frase

| Botão | Porquê |
|---|---|
| `close` | fecha a folha aberta; não muda nada e o botão Atrás do telemóvel faz o mesmo |
| `nbclose` | fecha o quadradinho das hipóteses; não muda nada |
| `chip:*` | marca um valor dentro da folha de edição; a voz diz o valor na própria frase |
| `sytap:*` | marca um sintoma na folha; a voz diz os sintomas na própria frase («está com tosse e nariz entupido») |
| `tset:*` | põe um valor no campo da temperatura; a voz diz a temperatura |
| `tstep:*` | acerta a temperatura uma décima de cada vez; a voz diz a temperatura |
| `mednm:*` | escreve no campo um nome de medicamento já usado; a voz diz o nome na própria frase |
| `tago:*` | recua a hora do campo; a voz diz a hora |
| `tagy` | recua o dia do campo; a voz diz o dia |
| `campo:folha` | campo de uma folha de edição; a voz diz o valor na própria frase |
| `btstep:*` | acerta os ml do biberão de cinco em cinco; a voz diz a quantidade |
| `lgwtime` | o OK ao lado da hora escrita; a voz diz logo a hora («às três e um quarto») e a pergunta fica respondida |
| `lgwmic` | abre o microfone para responder; com «Mãos livres» abre-se sozinho |
| `vamic` | abre o microfone para responder ao cronómetro; com «Mãos livres» abre-se sozinho |
| `vfmic` | abre o microfone para corrigir; com «Mãos livres» abre-se sozinho |
| `vafala` | abre o microfone para responder a uma folha; com «Mãos livres» abre-se sozinho |
| `famask2` | o mesmo que famask, num aviso; diz-se «cria uma família» |
| `svoffer` | o mesmo que a página de recuperação, num aviso; diz-se «abre a recuperação» |
| `remtype` | escolhe na folha o tipo de lembrete; a voz diz o horário na própria frase («lembra-me do paracetamol de 6 em 6 horas») |
| `remname` | escreve na folha um nome de medicamento já usado; a voz diz o nome na própria frase |
| `remhdel` | tira uma hora da folha; a voz diz as horas na própria frase («às 8 e às 20») |
| `remgive` | abre a toma por confirmar; a voz diz «dei o paracetamol», que também fica por confirmar |
| `remskip` | salta uma toma em atraso; só com o dedo, para nenhuma toma ser saltada por engano de ouvido |
| `remedit` | abre um lembrete já guardado para o mudar; só com o dedo, para se ver qual é |
| `remwhich` | depois de mudar a hora de uma toma, diz a que hora do lembrete ela pertence; só com o dedo, para não se calar o lembrete errado por engano de ouvido |
| `wykind` | diz o que foi uma frase que a app não percebeu; a voz repete a frase por outras palavras |
| `wydel` | apaga uma forma de falar aprendida; só com o dedo, para se ver qual é |
| `wyclear` | apaga tudo o que a app aprendeu; só com o dedo, para nada se apagar por engano de ouvido |
| `faildel` | tira uma linha da lista de frases que falharam; só com o dedo, para se ver qual é |
| `failclear` | apaga a lista de frases que falharam; só com o dedo, para nada se apagar por engano de ouvido |
| `failcopy` | copia as frases que falharam; só com o dedo, porque o texto pode sair do telemóvel |
| `remdone:*` | «Feito» num lembrete de texto livre, no próprio cartão ou no aviso do telemóvel; a voz diz o que foi feito e fica o registo |
| `remfree:*` | na folha do lembrete, escolhe se é um medicamento ou outra coisa; a voz diz logo o que é para lembrar |
