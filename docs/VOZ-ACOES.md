# O que se faz a falar

Gerado por `node tests/voz/acoes/lista.js --escrever`. Não se muda à mão: as frases estão em `tests/voz/acoes/acoes.txt`.

Ações com frase: **386**. Já se fazem a falar: **33**. Faltam: **353**. Botões que não precisam de frase: 8.

«Já se faz» quer dizer que a app, a correr no navegador, percebeu todas as frases dessa linha. Não é um teste com pessoas nem num telemóvel.

## Hoje e cronómetros (16 de 36)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `breast:L` | «começa a mamar do lado esquerdo»<br>«cronómetro para o peito esquerdo» | faz logo e dá para anular ou voltar | já se faz |
| `breast:R` | «começa a mamar do lado direito» | faz logo e dá para anular ou voltar | já se faz |
| `q:feed` | «vai mamar agora»<br>«põe um timer para o peito» | faz logo e dá para anular ou voltar | já se faz |
| `q:sleep` | «vai dormir agora»<br>«põe um temporizador para a sesta» | faz logo e dá para anular ou voltar | já se faz |
| `q:tummy` | «cronómetro de bruços» | faz logo e dá para anular ou voltar | já se faz |
| `q:pump` | «vou tirar leite» | faz logo e dá para anular ou voltar | já se faz |
| `q:nappy` | «regista uma fralda» | faz logo e dá para anular ou voltar | falta |
| `q:temp` | «quero registar a temperatura» | faz logo e dá para anular ou voltar | falta |
| `q:med` | «quero registar um medicamento» | pede confirmação | falta |
| `q:note` | «quero escrever uma nota» | faz logo e dá para anular ou voltar | falta |
| `stopfeed` | «para o cronómetro» (com um cronómetro a contar)<br>«acabou de mamar» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `switch` | «troca de lado» (com um cronómetro a contar)<br>«agora do outro lado» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `undo` | «anula»<br>«não era isso»<br>«desfaz» | faz logo e dá para anular ou voltar | falta |
| `vaundo` | «anula o cronómetro» (com um cronómetro a contar) | faz logo e dá para anular ou voltar | já se faz |
| `vaans:*` | «é da mama» (com um cronómetro a contar)<br>«lado esquerdo» (com um cronómetro a contar) | resposta a uma folha aberta | já se faz |
| `repbottle` | «repete o último biberão»<br>«outro biberão igual» | faz logo e dá para anular ou voltar | falta |
| `bottle:#` | «bebeu 120 ml de fórmula agora» | pede confirmação | já se faz |
| `bottle:custom` | «bebeu 95 ml de leite materno» | pede confirmação | já se faz |
| `nappy:w` | «fralda com xixi» | pede confirmação | já se faz |
| `nappy:d` | «fralda com cocó» | pede confirmação | já se faz |
| `nappy:wd` | «fralda com xixi e cocó» | pede confirmação | já se faz |
| `given:*` | «dei a vitamina D» | pede confirmação | já se faz |
| `morelog` | «mostra mais registos» | faz logo e dá para anular ou voltar | falta |
| `addpast` | «quero acrescentar um registo antigo» | faz logo e dá para anular ou voltar | falta |
| `askopen` | «quero fazer uma pergunta» | faz logo e dá para anular ou voltar | falta |
| `who` | «quem está a registar?» | faz logo e dá para anular ou voltar | falta |
| `setme:*` | «agora é o Pai a registar»<br>«sou a Mãe» | faz logo e dá para anular ou voltar | falta |
| `babies` | «mostra os bebés» | faz logo e dá para anular ou voltar | falta |
| `babygo:*` | «muda para o outro bebé» | faz logo e dá para anular ou voltar | falta |
| `babyadd` | «adiciona um bebé» | pede confirmação | falta |
| `babydel:*` | «remove este bebé do telemóvel» | pede confirmação | falta |
| `babydelok:*` | «sim, remove» | resposta a uma folha aberta | falta |
| `handok` | «já vi o que aconteceu enquanto estive fora» | faz logo e dá para anular ou voltar | falta |
| `askalertseen:*` | «já vi este aviso» | faz logo e dá para anular ou voltar | falta |
| `install` | «instala a app» | abre no sítio certo; o resto é com o dedo | falta |
| `hideinstall` | «não mostres mais o convite para instalar» | faz logo e dá para anular ou voltar | falta |

## Registos novos, por escrito na folha (12 de 23)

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
| `new:stash` | «guarda 90 ml de leite no frigorífico» | pede confirmação | falta |
| `new:appt` | «marca uma consulta para sexta às dez» | pede confirmação | falta |
| `new:mile` | «hoje sorriu pela primeira vez» | pede confirmação | falta |
| `lgeditok:*` | «guarda a correção» | resposta a uma folha aberta | falta |
| `msback` | «volta à folha da medida» | resposta a uma folha aberta | falta |
| `addq` | «aponta uma pergunta para a consulta: quando começa a sopa» | pede confirmação | falta |
| `bag` | «mostra um saco de leite da reserva» | faz logo e dá para anular ou voltar | falta |
| `baguse:used` | «usei o saco de leite mais antigo» | pede confirmação | falta |
| `baguse:freezer` | «passa o saco de leite para o congelador» | pede confirmação | falta |
| `baguse:thawed` | «descongelei um saco de leite» | pede confirmação | falta |
| `baguse:disc` | «deita fora o saco de leite mais antigo» | pede confirmação | falta |

## Corrigir e apagar (0 de 15)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `edit` | «corrige o último registo»<br>«abre a última fralda» | faz logo e dá para anular ou voltar | falta |
| `del` | «sim, apaga» | resposta a uma folha aberta | falta |
| `delask` | «apaga o último registo»<br>«apaga a última fralda» | pede confirmação | falta |
| `delgo:*` | «sim, apaga esse» | resposta a uma folha aberta | falta |
| `delno` | «não apagues» | resposta a uma folha aberta | falta |
| `save` | «guarda» | resposta a uma folha aberta | falta |
| `tsave` | «guarda a temperatura» | resposta a uma folha aberta | falta |
| `msopen:*` | «abre a medida que parece errada» | faz logo e dá para anular ou voltar | falta |
| `msnew` | «quero medir outra vez» | faz logo e dá para anular ou voltar | falta |
| `msyes:*` | «é o valor sugerido» | resposta a uma folha aberta | falta |
| `mskeep` | «o valor está certo» | resposta a uma folha aberta | falta |
| `msfix` | «quero corrigir o valor» | resposta a uma folha aberta | falta |
| `msswap` | «estão trocados, troca» | resposta a uma folha aberta | falta |
| `msasis` | «não estão trocados» | resposta a uma folha aberta | falta |
| `msskip` | «não graves essa medida» | resposta a uma folha aberta | falta |

## Ditar e confirmar o que foi dito (1 de 24)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `lgsend` | «bebeu 60 ml às onze» | faz logo e dá para anular ou voltar | já se faz |
| `lgsave` | «guarda»<br>«está certo» | resposta a uma folha aberta | falta |
| `lgdel:*` | «tira o segundo registo» | resposta a uma folha aberta | falta |
| `lgedit:*` | «corrige o primeiro registo» | resposta a uma folha aberta | falta |
| `lgedtx` | «quero mudar o texto» | resposta a uma folha aberta | falta |
| `lgreread` | «lê outra vez o texto» | resposta a uma folha aberta | falta |
| `lgback` | «volta atrás» | resposta a uma folha aberta | falta |
| `lgundo` | «anula o que acabei de guardar» | faz logo e dá para anular ou voltar | falta |
| `lgtq:*` | «foi de manhã» | resposta a uma folha aberta | falta |
| `lgtqsplit:*` | «cada um tem a sua hora» | resposta a uma folha aberta | falta |
| `lgunk:*` | «o que não percebeste foi uma fralda» | resposta a uma folha aberta | falta |
| `lgunkk:*` | «é uma fralda» | resposta a uma folha aberta | falta |
| `lgwans:*` | «lado esquerdo»<br>«cento e vinte» | resposta a uma folha aberta | falta |
| `lgwskip` | «não sei»<br>«salta essa pergunta» | resposta a uma folha aberta | falta |
| `lgwsave` | «guarda já» | resposta a uma folha aberta | falta |
| `lgwsplit` | «não é igual para todos» | resposta a uma folha aberta | falta |
| `lgwtime` | «foi às três e um quarto» | resposta a uma folha aberta | falta |
| `lgwrong` | «percebeste mal» | resposta a uma folha aberta | falta |
| `nbuse:*` | «fica com a outra hipótese» | resposta a uma folha aberta | falta |
| `nbalt:*` | «mostra as outras hipóteses» | resposta a uma folha aberta | falta |
| `scalt:*` | «não é esse, é o outro» | resposta a uma folha aberta | falta |
| `scok` | «sim, muda» | resposta a uma folha aberta | falta |
| `scnew` | «é um registo novo» | resposta a uma folha aberta | falta |
| `scnote` | «guarda como nota» | resposta a uma folha aberta | falta |

## Medicação dita (nunca sem confirmação própria; a dose dita nunca vem escolhida) (0 de 12)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `mdok:*` | «sim, foi esse» | resposta a uma folha aberta | falta |
| `mdyes` | «sim, já dei» | resposta a uma folha aberta | falta |
| `mdno` | «não dei» | resposta a uma folha aberta | falta |
| `mddrop` | «tira esse medicamento» | resposta a uma folha aberta | falta |
| `mdheard:*` | «sim, a dose é a que eu disse» | resposta a uma folha aberta | falta |
| `mdnodose` | «sem dose» | resposta a uma folha aberta | falta |
| `mdother` | «foi outra dose» | resposta a uma folha aberta | falta |
| `mdover` | «foi a outra hora» | resposta a uma folha aberta | falta |
| `mdmore` | «mostra os outros campos do medicamento» | resposta a uma folha aberta | falta |
| `mdadd:*` | «junta esse medicamento» | pede confirmação | falta |
| `mdask:*` | «regista esse medicamento» | pede confirmação | falta |
| `mdback` | «volta aos registos» | resposta a uma folha aberta | falta |

## Assistente (2 de 34)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `openask` | «abre as perguntas» | faz logo e dá para anular ou voltar | falta |
| `ask` | «quantas vezes mamou hoje» | faz logo e dá para anular ou voltar | já se faz |
| `asksend` | «a que horas foi a última fralda» | faz logo e dá para anular ou voltar | já se faz |
| `asknext:*` | «mostra outra pergunta parecida» | faz logo e dá para anular ou voltar | falta |
| `askex` | «dá-me um exemplo de pergunta» | faz logo e dá para anular ou voltar | falta |
| `askclear` | «limpa a pergunta» | faz logo e dá para anular ou voltar | falta |
| `askadd` | «junta esta pergunta à lista da consulta» | faz logo e dá para anular ou voltar | falta |
| `askact` | «sim, faz isso» | resposta a uma folha aberta | falta |
| `askmore` | «mostra o resto da resposta» | faz logo e dá para anular ou voltar | falta |
| `askother` | «não era isso que eu queria saber» | resposta a uma folha aberta | falta |
| `askopt:*` | «é a primeira opção» | resposta a uma folha aberta | falta |
| `askk:*` | «quero saber do sono» | resposta a uma folha aberta | falta |
| `askp:*` | «e na última semana» | resposta a uma folha aberta | falta |
| `askspeak` | «lê a resposta em voz alta» | faz logo e dá para anular ou voltar | falta |
| `askmisses` | «mostra o que o assistente não percebeu» | faz logo e dá para anular ou voltar | falta |
| `askmiss` | «aponta que não percebeste» | faz logo e dá para anular ou voltar | falta |
| `askforget` | «esquece o que aprendeste comigo» | pede confirmação | falta |
| `askforgetok` | «sim, esquece» | resposta a uma folha aberta | falta |
| `missclear` | «apaga a lista do que não percebeste» | pede confirmação | falta |
| `misscopy` | «copia a lista do que não percebeste» | abre no sítio certo; o resto é com o dedo | falta |
| `asub:tips` | «mostra as sugestões» | faz logo e dá para anular ou voltar | falta |
| `asub:ask` | «abre o assistente» | faz logo e dá para anular ou voltar | falta |
| `asub:guide` | «abre o guia» | faz logo e dá para anular ou voltar | falta |
| `totips` | «abre os conselhos para hoje» | faz logo e dá para anular ou voltar | falta |
| `gtopic` | «mostra os temas do guia» | faz logo e dá para anular ou voltar | falta |
| `gtopic:Alimentação` | «mostra o guia da alimentação» | faz logo e dá para anular ou voltar | falta |
| `gtopic:Cuidados diários` | «mostra o guia dos cuidados diários» | faz logo e dá para anular ou voltar | falta |
| `gtopic:Desenvolvimento` | «mostra o guia do desenvolvimento» | faz logo e dá para anular ou voltar | falta |
| `gtopic:Fraldas` | «mostra o guia das fraldas» | faz logo e dá para anular ou voltar | falta |
| `gtopic:Leite e extração` | «mostra o guia do leite e da extração» | faz logo e dá para anular ou voltar | falta |
| `gtopic:Pais` | «mostra o guia dos pais» | faz logo e dá para anular ou voltar | falta |
| `gtopic:Saúde` | «mostra o guia da saúde» | faz logo e dá para anular ou voltar | falta |
| `gtopic:Sono` | «mostra o guia do sono» | faz logo e dá para anular ou voltar | falta |
| `kb:*` | «como se conserva o leite» | faz logo e dá para anular ou voltar | falta |

## Andar pela app (0 de 46)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `tab:home` | «abre o Hoje»<br>«volta ao início» | faz logo e dá para anular ou voltar | falta |
| `tab:hist` | «abre o Diário» | faz logo e dá para anular ou voltar | falta |
| `tab:health` | «abre o separador do bebé» | faz logo e dá para anular ou voltar | falta |
| `tab:chart` | «abre os conselhos» | faz logo e dá para anular ou voltar | falta |
| `tab:more` | «abre o Mais»<br>«abre as definições» | faz logo e dá para anular ou voltar | falta |
| `tabhist` | «mostra o dia de hoje no Diário» | faz logo e dá para anular ou voltar | falta |
| `hsub:day` | «mostra o Diário por dia» | faz logo e dá para anular ou voltar | falta |
| `hsub:clock` | «mostra o relógio do dia» | faz logo e dá para anular ou voltar | falta |
| `hsub:week` | «mostra os gráficos da semana» | faz logo e dá para anular ou voltar | falta |
| `day:-1` | «mostra o dia anterior»<br>«mostra o dia de ontem» | faz logo e dá para anular ou voltar | falta |
| `day:1` | «mostra o dia seguinte» | faz logo e dá para anular ou voltar | falta |
| `sub:log` | «mostra os registos de saúde» | faz logo e dá para anular ou voltar | falta |
| `sub:growth` | «abre o crescimento» | faz logo e dá para anular ou voltar | falta |
| `sub:stash` | «abre a reserva de leite» | faz logo e dá para anular ou voltar | falta |
| `sub:appts` | «mostra as consultas» | faz logo e dá para anular ou voltar | falta |
| `sub:miles` | «mostra as etapas» | faz logo e dá para anular ou voltar | falta |
| `gtab:kg` | «mostra o gráfico do peso» | faz logo e dá para anular ou voltar | falta |
| `gtab:cm` | «mostra o gráfico do comprimento» | faz logo e dá para anular ou voltar | falta |
| `gtab:hc` | «mostra o gráfico do perímetro da cabeça» | faz logo e dá para anular ou voltar | falta |
| `grp:1` | «mostra os gráficos de um dia» | faz logo e dá para anular ou voltar | falta |
| `grp:7` | «mostra os gráficos de sete dias» | faz logo e dá para anular ou voltar | falta |
| `grp:14` | «mostra os gráficos de catorze dias» | faz logo e dá para anular ou voltar | falta |
| `grp:30` | «mostra os gráficos de trinta dias» | faz logo e dá para anular ou voltar | falta |
| `grp:c` | «mostra os gráficos desde a última consulta» | faz logo e dá para anular ou voltar | falta |
| `grnav:-1` | «mostra a semana anterior nos gráficos» | faz logo e dá para anular ou voltar | falta |
| `grnav:1` | «mostra a semana seguinte nos gráficos» | faz logo e dá para anular ou voltar | falta |
| `grgrow` | «vai dos gráficos para o peso» | faz logo e dá para anular ou voltar | falta |
| `govisit` | «leva-me às consultas» | faz logo e dá para anular ou voltar | falta |
| `morehealth` | «mostra registos de saúde mais antigos» | faz logo e dá para anular ou voltar | falta |
| `stoolcard` | «mostra as cores do cocó» | faz logo e dá para anular ou voltar | falta |
| `urgent` | «quando devo procurar ajuda urgente» | faz logo e dá para anular ou voltar | falta |
| `emcard` | «o que digo ao telefone numa emergência» | faz logo e dá para anular ou voltar | falta |
| `emloc` | «diz-me onde estou para a emergência» | abre no sítio certo; o resto é com o dedo | falta |
| `msub` | «volta às definições» | faz logo e dá para anular ou voltar | falta |
| `msub:baby` | «abre os dados do bebé» | faz logo e dá para anular ou voltar | falta |
| `msub:data` | «abre os dados e cópias» | faz logo e dá para anular ou voltar | falta |
| `msub:family` | «abre a família» | faz logo e dá para anular ou voltar | falta |
| `msub:help` | «abre a ajuda» | faz logo e dá para anular ou voltar | falta |
| `msub:lang` | «abre a língua e as unidades» | faz logo e dá para anular ou voltar | falta |
| `msub:mods` | «abre os módulos» | faz logo e dá para anular ou voltar | falta |
| `msub:phone` | «abre as opções deste telemóvel» | faz logo e dá para anular ou voltar | falta |
| `msub:remind` | «abre os lembretes» | faz logo e dá para anular ou voltar | falta |
| `about` | «o que faz esta app» | faz logo e dá para anular ou voltar | falta |
| `news` | «mostra as novidades» | faz logo e dá para anular ou voltar | falta |
| `demo` | «abre a demonstração» | pede confirmação | falta |
| `demoexit` | «sai da demonstração» | faz logo e dá para anular ou voltar | falta |

## Aspeto e definições (2 de 49)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `dawn` | «liga o modo madrugada»<br>«desliga o modo madrugada» | faz logo e dá para anular ou voltar | falta |
| `settheme:day` | «muda para o tema de dia» | faz logo e dá para anular ou voltar | falta |
| `settheme:night` | «muda para o tema de noite» | faz logo e dá para anular ou voltar | falta |
| `settheme:auto` | «põe o tema automático» | faz logo e dá para anular ou voltar | falta |
| `settheme:*` | «muda para o tema azul» | faz logo e dá para anular ou voltar | falta |
| `setsize` | «põe a letra normal» | faz logo e dá para anular ou voltar | falta |
| `setsize:l` | «põe a letra maior» | faz logo e dá para anular ou voltar | falta |
| `setsize:xl` | «põe a letra muito grande» | faz logo e dá para anular ou voltar | falta |
| `setflag:1` | «liga o modo simples» | faz logo e dá para anular ou voltar | falta |
| `setflag:0` | «desliga o modo simples» | faz logo e dá para anular ou voltar | falta |
| `setsex:f` | «é uma menina» | faz logo e dá para anular ou voltar | falta |
| `setsex:m` | «é um menino» | faz logo e dá para anular ou voltar | falta |
| `setdob` | «define a data de nascimento» | faz logo e dá para anular ou voltar | falta |
| `setshift` | «tira o turno da noite» | faz logo e dá para anular ou voltar | falta |
| `setshift:*` | «o turno da noite é do Pai» | faz logo e dá para anular ou voltar | falta |
| `notif` | «liga as notificações» | abre no sítio certo; o resto é com o dedo | falta |
| `addmed` | «acrescenta um medicamento aos lembretes» | pede confirmação | falta |
| `campo:askAlerts` | «desliga os avisos do assistente» | faz logo e dá para anular ou voltar | falta |
| `campo:askNew` | «desliga o assistente novo» | faz logo e dá para anular ou voltar | falta |
| `campo:awake` | «não deixes o ecrã apagar» | faz logo e dá para anular ou voltar | falta |
| `campo:deep` | «desliga as respostas aprofundadas» | faz logo e dá para anular ou voltar | falta |
| `campo:handsFree` | «liga as mãos livres» | faz logo e dá para anular ou voltar | falta |
| `campo:carers` | «acrescenta a Avó a quem cuida» | pede confirmação | falta |
| `campo:gapH` | «avisa quando passarem quatro horas sem comer» | faz logo e dá para anular ou voltar | falta |
| `campo:gapWeeks` | «usa esse aviso até às seis semanas» | faz logo e dá para anular ou voltar | falta |
| `campo:wetMin` | «avisa com menos de seis fraldas molhadas» | faz logo e dá para anular ou voltar | falta |
| `campo:med.at` | «muda a hora da vitamina D para as dez» | pede confirmação | falta |
| `campo:med.name` | «muda o nome do medicamento» | pede confirmação | falta |
| `campo:med.on` | «desliga o lembrete da vitamina D» | pede confirmação | falta |
| `campo:mod.appts` | «esconde as consultas» | faz logo e dá para anular ou voltar | falta |
| `campo:mod.growth` | «esconde o crescimento» | faz logo e dá para anular ou voltar | falta |
| `campo:mod.miles` | «esconde as etapas» | faz logo e dá para anular ou voltar | falta |
| `campo:mod.pump` | «esconde a extração» | faz logo e dá para anular ou voltar | falta |
| `campo:mod.stash` | «esconde a reserva de leite» | faz logo e dá para anular ou voltar | falta |
| `campo:mod.tummy` | «esconde o tempo de bruços» | faz logo e dá para anular ou voltar | falta |
| `campo:solids` | «liga os sólidos» | faz logo e dá para anular ou voltar | falta |
| `campo:dob` | «nasceu a 13 de setembro» | pede confirmação | falta |
| `campo:bw` | «nasceu com três quilos e duzentos» | pede confirmação | falta |
| `campo:bl` | «nasceu com cinquenta centímetros» | pede confirmação | falta |
| `campo:mdone` | «já se senta sozinho» | pede confirmação | falta |
| `campo:name` | «muda o nome do bebé» | pede confirmação | falta |
| `campo:done` | «a consulta já foi feita» | faz logo e dá para anular ou voltar | falta |
| `campo:select-one` | «muda a língua para inglês» | faz logo e dá para anular ou voltar | falta |
| `campo:cal` | «junta a consulta ao calendário» | abre no sítio certo; o resto é com o dedo | falta |
| `campo:sy-code` | «quero escrever o código de convite» | abre no sítio certo; o resto é com o dedo | falta |
| `campo:import` | «importa um ficheiro» | abre no sítio certo; o resto é com o dedo | falta |
| `campo:qtext` | «aponta uma pergunta: pode comer iogurte» | faz logo e dá para anular ou voltar | falta |
| `campo:lgin` | «bebeu 70 ml às nove» | faz logo e dá para anular ou voltar | já se faz |
| `campo:askq` | «quanto dormiu ontem» | faz logo e dá para anular ou voltar | já se faz |

## Resumos e partilhar (0 de 21)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `summary:day` | «mostra o resumo do dia» | faz logo e dá para anular ou voltar | falta |
| `summary:week` | «mostra o resumo da semana» | faz logo e dá para anular ou voltar | falta |
| `summary:per` | «mostra o resumo deste período» | faz logo e dá para anular ou voltar | falta |
| `sumgo:*` | «mostra-me as refeições do resumo» | faz logo e dá para anular ou voltar | falta |
| `sumcopy` | «copia o resumo» | abre no sítio certo; o resto é com o dedo | falta |
| `sumdl` | «descarrega o resumo» | pede confirmação | falta |
| `sumshare` | «partilha o resumo» | abre no sítio certo; o resto é com o dedo | falta |
| `repper:#` | «faz o relatório dos últimos catorze dias» | faz logo e dá para anular ou voltar | falta |
| `repper:c` | «faz o relatório desde a última consulta» | faz logo e dá para anular ou voltar | falta |
| `repper:x` | «quero escolher as datas do relatório» | faz logo e dá para anular ou voltar | falta |
| `pdf` | «faz o PDF para o pediatra» | abre no sítio certo; o resto é com o dedo | falta |
| `pdf:day` | «faz o PDF do dia» | abre no sítio certo; o resto é com o dedo | falta |
| `pdf:week` | «faz o PDF da semana» | abre no sítio certo; o resto é com o dedo | falta |
| `export:json` | «exporta todos os dados» | pede confirmação | falta |
| `export:csv` | «exporta para uma folha de cálculo» | pede confirmação | falta |
| `sharelink` | «quero uma ligação para o pediatra» | faz logo e dá para anular ou voltar | falta |
| `sharemake` | «cria a ligação para o pediatra» | pede confirmação | falta |
| `sharecopy:*` | «copia a ligação para o pediatra» | abre no sítio certo; o resto é com o dedo | falta |
| `sharesend:*` | «envia a ligação ao pediatra» | abre no sítio certo; o resto é com o dedo | falta |
| `sharedel:*` | «apaga a ligação do pediatra» | pede confirmação | falta |
| `copyinstall` | «copia a ligação para instalar» | abre no sítio certo; o resto é com o dedo | falta |

## Família e sincronização (0 de 48)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `syncnow` | «sincroniza agora» | faz logo e dá para anular ou voltar | falta |
| `famask` | «cria uma família» | pede confirmação | falta |
| `famnew` | «sim, cria a família» | resposta a uma folha aberta | falta |
| `faminvite:full` | «convida alguém para registar» | faz logo e dá para anular ou voltar | falta |
| `faminvite:view` | «convida alguém só para ver» | faz logo e dá para anular ou voltar | falta |
| `famcopy:*` | «copia o convite» | abre no sítio certo; o resto é com o dedo | falta |
| `famyes` | «sim, é a minha família» | resposta a uma folha aberta | falta |
| `famno` | «não, não é a minha família» | resposta a uma folha aberta | falta |
| `famask2` | «cria outra família» | resposta a uma folha aberta | falta |
| `famdelete` | «apaga a família do servidor» | pede confirmação | falta |
| `famdeleteok` | «sim, apaga a família» | resposta a uma folha aberta | falta |
| `unsync` | «desliga a sincronização»<br>«sai da família» | pede confirmação | falta |
| `usecode` | «entra com o código de convite» | pede confirmação | falta |
| `joinok:*` | «sim, entra na família» | resposta a uma folha aberta | falta |
| `joinretry` | «tenta entrar outra vez» | faz logo e dá para anular ou voltar | falta |
| `linkjoin:*` | «entra neste bebé» | resposta a uma folha aberta | falta |
| `pjtry` | «tenta outra vez entrar na família» | faz logo e dá para anular ou voltar | falta |
| `qrread` | «lê o código QR» | abre no sítio certo; o resto é com o dedo | falta |
| `qrpaste` | «quero colar o código de convite» | abre no sítio certo; o resto é com o dedo | falta |
| `invapp` | «abre o convite na app» | abre no sítio certo; o resto é com o dedo | falta |
| `invcopy` | «copia o código do convite» | abre no sítio certo; o resto é com o dedo | falta |
| `invweb` | «continua no navegador» | resposta a uma folha aberta | falta |
| `viewer` | «quero só ver» | faz logo e dá para anular ou voltar | falta |
| `viewjoin` | «entra só para ver» | pede confirmação | falta |
| `viewapart` | «abre à parte dos meus bebés» | resposta a uma folha aberta | falta |
| `viewleave` | «sai do modo só de leitura» | pede confirmação | falta |
| `viewleaveok` | «sim, sai» | resposta a uma folha aberta | falta |
| `recget` | «recupera a família» | pede confirmação | falta |
| `recgetok` | «recupera com este nome e frase» | resposta a uma folha aberta | falta |
| `recsave` | «guarda um acesso de recuperação» | pede confirmação | falta |
| `recsaveok` | «guarda este nome e frase» | resposta a uma folha aberta | falta |
| `recdel` | «apaga o acesso de recuperação» | pede confirmação | falta |
| `recdelok` | «sim, apaga o acesso» | resposta a uma folha aberta | falta |
| `gask:get` | «recupera a família com a conta Google» | abre no sítio certo; o resto é com o dedo | falta |
| `gask:save` | «guarda a família na conta Google» | abre no sítio certo; o resto é com o dedo | falta |
| `gget` | «mostra a família da conta Google» | abre no sítio certo; o resto é com o dedo | falta |
| `gsave` | «guarda na conta Google» | abre no sítio certo; o resto é com o dedo | falta |
| `ggetok` | «sim, recupera da conta Google» | resposta a uma folha aberta | falta |
| `gsaveok` | «sim, guarda na conta Google» | resposta a uma folha aberta | falta |
| `gdel` | «apaga o que está na conta Google» | pede confirmação | falta |
| `gdelgo` | «entra na conta Google para apagar» | abre no sítio certo; o resto é com o dedo | falta |
| `gdelok` | «sim, apaga da conta Google» | resposta a uma folha aberta | falta |
| `gswap:*` | «usa outra conta Google» | abre no sítio certo; o resto é com o dedo | falta |
| `ghmove` | «passa os registos para a sincronização nova» | pede confirmação | falta |
| `ghmovego:*` | «sim, passa os registos» | resposta a uma folha aberta | falta |
| `ghstay` | «fica na sincronização antiga» | pede confirmação | falta |
| `ghstayok:*` | «sim, fica» | resposta a uma folha aberta | falta |
| `ghwasok` | «percebi o aviso da sincronização antiga» | resposta a uma folha aberta | falta |

## Cópias de segurança e recuperar (0 de 33)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `bkopen` | «abre a cópia de segurança» | faz logo e dá para anular ou voltar | falta |
| `bkon` | «liga a cópia de segurança» | abre no sítio certo; o resto é com o dedo | falta |
| `bkoff` | «desliga a cópia de segurança» | pede confirmação | falta |
| `bknow` | «faz já uma cópia de segurança» | faz logo e dá para anular ou voltar | falta |
| `bkpick` | «escolhe a pasta da cópia» | abre no sítio certo; o resto é com o dedo | falta |
| `bklist` | «mostra as cópias que estão na pasta» | faz logo e dá para anular ou voltar | falta |
| `bkread:*` | «abre a última cópia» | pede confirmação | falta |
| `bkrestore` | «repõe a cópia de segurança» | pede confirmação | falta |
| `bkcancel` | «cancela a reposição» | resposta a uma folha aberta | falta |
| `bkforce` | «repõe mesmo assim» | resposta a uma folha aberta | falta |
| `bksame` | «é o mesmo bebé» | resposta a uma folha aberta | falta |
| `bkasnew` | «repõe como bebé novo» | resposta a uma folha aberta | falta |
| `bklater` | «lembra-me da cópia mais tarde» | faz logo e dá para anular ou voltar | falta |
| `backups` | «mostra as cópias do servidor» | faz logo e dá para anular ou voltar | falta |
| `backupask:*` | «repõe a cópia de ontem» | pede confirmação | falta |
| `backupdo:*` | «sim, repõe» | resposta a uma folha aberta | falta |
| `impcancel` | «cancela a importação» | resposta a uma folha aberta | falta |
| `impforce` | «importa mesmo assim» | resposta a uma folha aberta | falta |
| `impsame` | «importa, é o mesmo bebé» | resposta a uma folha aberta | falta |
| `impasnew` | «importa como bebé novo» | resposta a uma folha aberta | falta |
| `svoffer` | «vê se há dados para recuperar» | faz logo e dá para anular ou voltar | falta |
| `svopen` | «quero recuperar dados» | faz logo e dá para anular ou voltar | falta |
| `svget:*` | «recupera este bebé» | pede confirmação | falta |
| `svnew:*` | «recupera como bebé novo» | pede confirmação | falta |
| `svnow:*` | «apaga de vez os dados deste bebé» | pede confirmação | falta |
| `svone:*` | «repõe este registo» | pede confirmação | falta |
| `svpick` | «procura a pasta das cópias» | abre no sítio certo; o resto é com o dedo | falta |
| `svfolder` | «recupera da pasta das cópias» | abre no sítio certo; o resto é com o dedo | falta |
| `svskip` | «continua sem recuperar» | pede confirmação | falta |
| `svtrash` | «mostra os registos apagados» | faz logo e dá para anular ou voltar | falta |
| `svtrash:*` | «mostra mais registos apagados» | faz logo e dá para anular ou voltar | falta |
| `svundel` | «repõe os registos apagados» | pede confirmação | falta |
| `svback` | «volta à recuperação» | faz logo e dá para anular ou voltar | falta |

## Voz e microfone (0 de 28)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `voice` | «começa a ditar» | abre no sítio certo; o resto é com o dedo | falta |
| `lgmic` | «quero falar» | abre no sítio certo; o resto é com o dedo | falta |
| `askmic` | «quero perguntar a falar» | abre no sítio certo; o resto é com o dedo | falta |
| `lgwmic` | «quero responder a falar» | abre no sítio certo; o resto é com o dedo | falta |
| `vamic` | «quero responder a falar ao cronómetro» | abre no sítio certo; o resto é com o dedo | falta |
| `vfmic` | «fala outra vez» | abre no sítio certo; o resto é com o dedo | falta |
| `cvstop` | «já está, acabei de falar» | resposta a uma folha aberta | falta |
| `cvcancel` | «cancela a gravação» | resposta a uma folha aberta | falta |
| `micvosk` | «escolhe como a app ouve» | faz logo e dá para anular ou voltar | falta |
| `vosksheet` | «mostra as línguas da voz» | faz logo e dá para anular ou voltar | falta |
| `voskget:*` | «descarrega a voz em português» | pede confirmação | falta |
| `voskdel:*` | «apaga a voz descarregada» | pede confirmação | falta |
| `voskstop:*` | «para de descarregar a voz» | faz logo e dá para anular ou voltar | falta |
| `voskwant:*` | «descarrega a voz quando houver Wi-Fi» | faz logo e dá para anular ou voltar | falta |
| `micdl` | «descarrega o reconhecimento do telemóvel» | pede confirmação | falta |
| `micdiag` | «verifica o microfone» | faz logo e dá para anular ou voltar | falta |
| `mictest` | «experimenta o microfone» | abre no sítio certo; o resto é com o dedo | falta |
| `micprobe` | «vê o que o reconhecimento aceita» | faz logo e dá para anular ou voltar | falta |
| `micxreset` | «volta a experimentar tudo no microfone» | faz logo e dá para anular ou voltar | falta |
| `miccopy` | «copia o diagnóstico do microfone» | abre no sítio certo; o resto é com o dedo | falta |
| `micfix` | «resolve o problema do microfone» | abre no sítio certo; o resto é com o dedo | falta |
| `lrnsheet` | «mostra o que aprendeste com as minhas correções» | faz logo e dá para anular ou voltar | falta |
| `lrndel:*` | «esquece esta correção» | pede confirmação | falta |
| `npopen` | «mostra as palavras que não conheces» | faz logo e dá para anular ou voltar | falta |
| `npcopy` | «copia as palavras que não conheces» | abre no sítio certo; o resto é com o dedo | falta |
| `npclear` | «esvazia a lista de palavras» | pede confirmação | falta |
| `lgmisses` | «mostra os registos que não percebeste» | faz logo e dá para anular ou voltar | falta |
| `lgmissclear` | «apaga a lista dos registos mal percebidos» | pede confirmação | falta |

## Ajuda, diagnóstico e versão (0 de 17)

| Ação | Frases | Como | Estado |
|---|---|---|---|
| `feedback` | «quero dar uma opinião» | faz logo e dá para anular ou voltar | falta |
| `fbsend` | «envia a opinião» | abre no sítio certo; o resto é com o dedo | falta |
| `nanosheet` | «mostra a inteligência do telemóvel» | faz logo e dá para anular ou voltar | falta |
| `nanodl` | «descarrega o modelo do telemóvel» | pede confirmação | falta |
| `nanotest` | «experimenta o modelo do telemóvel» | faz logo e dá para anular ou voltar | falta |
| `srvdiag` | «verifica a ligação ao servidor» | faz logo e dá para anular ou voltar | falta |
| `srvcopy` | «copia o diagnóstico do servidor» | abre no sítio certo; o resto é com o dedo | falta |
| `cxopen` | «abre a caixa negra» | faz logo e dá para anular ou voltar | falta |
| `cxsel` | «mostra tudo na caixa negra» | faz logo e dá para anular ou voltar | falta |
| `cxsel:!` | «mostra só os erros da caixa negra» | faz logo e dá para anular ou voltar | falta |
| `cxcopy` | «copia a caixa negra» | abre no sítio certo; o resto é com o dedo | falta |
| `cxshare` | «partilha a caixa negra» | abre no sítio certo; o resto é com o dedo | falta |
| `cxclear` | «esvazia a caixa negra» | pede confirmação | falta |
| `updcheck` | «há uma versão nova» | faz logo e dá para anular ou voltar | falta |
| `updnow` | «atualiza a app» | pede confirmação | falta |
| `apkupd` | «descarrega a versão nova» | abre no sítio certo; o resto é com o dedo | falta |
| `apkallow` | «deixa instalar a versão nova» | abre no sítio certo; o resto é com o dedo | falta |

## Botões que não precisam de frase

| Botão | Porquê |
|---|---|
| `close` | fecha a folha aberta; não muda nada e o botão Atrás do telemóvel faz o mesmo |
| `nbclose` | fecha o quadradinho das hipóteses; não muda nada |
| `chip:*` | marca um valor dentro da folha de edição; a voz diz o valor na própria frase |
| `tset:*` | põe um valor no campo da temperatura; a voz diz a temperatura |
| `tstep:*` | acerta a temperatura uma décima de cada vez; a voz diz a temperatura |
| `tago:*` | recua a hora do campo; a voz diz a hora |
| `tagy` | recua o dia do campo; a voz diz o dia |
| `campo:folha` | campo de uma folha de edição; a voz diz o valor na própria frase |
