# Pedido completo da 109

Substitui os anteriores. O modelo é a imagem modelo-109.png, que ficou na conversa. A demonstração e a frase por voz estão bem e não se lhes mexe mais.

1. HOJE COMPACTO (primeiro, e sai sozinho se os lembretes atrasarem)
- Tudo o que está na imagem vê-se sem scroll em 393x800. Em ecrãs mais baixos, Refeição e Fralda com o cocó cabem sempre acima da barra; se faltar espaço, encurta a lista de refeições.
- O arco sai. Passa a opção em "Este telemóvel", "Mostrar o arco do dia", desligada de origem.
- Refeição: "há…" grande, total de hoje e as últimas 4 com hora, tipo, ml ou minutos, e lado. Tocar numa linha abre-a.
- Fralda: um só cartão, com a linha do cocó inteira, sem partir.
- Sono: cartão pequeno, que ao tocar regista Adormeceu ou Acordou. Sem sono registado há 3 dias, não aparece. Um cronómetro a contar aparece sempre, em cima.
- Febre e avisos continuam em destaque. "Perguntar", "Mais registos" e "Passar o turno" ficam por baixo.
- Os números são iguais aos do Diário, com ensaio. 7 cores, noite, letra grande e 5 línguas.

2. LEMBRETES DE MEDICAMENTOS
- Várias horas por dia, de X em X horas, ou só uma vez. Fim opcional. Dose escrita pela pessoa.
- De X em X horas conta a partir da última toma registada e ajusta-se nos dois telemóveis.
- Aviso com "Dado" e "Daqui a 10 min". "Dado" abre a toma por confirmar; nunca grava sozinho. Se o outro já registou, o aviso desaparece.
- No Hoje: "Próximo: …, daqui a…". Um atrasado fica à vista até ser dado ou saltado.
- Hora certa: autorização do Android para alarmes exatos, com explicação simples. Prova com a app fechada, ecrã bloqueado, poupança de bateria e telemóvel reiniciado. Diz-me o atraso medido.
- Voz, nas 5 línguas, sempre com confirmação: "de 6 em 6 horas", "às 8 e às 20 durante 5 dias", "daqui a duas horas". Pedir um lembrete nunca grava uma toma.
- A app nunca sugere dose, intervalo nem duração.
- Os lembretes atuais continuam iguais. Antes de escrever código, dizer como se garante que uma 104 a 108 na mesma família não apaga os novos.
- No iPhone e no navegador, diz que não avisa com a app fechada.

3. ORDEM
- Primeiro capturas do Hoje a 360 e 393 px, dia e noite, com muitas e poucas refeições. O dono mostra-as a quem usa. Só se fecha depois.
- Demonstração em Android: 2 voltas chegam (pt de dia e de noite), não 10.
- Verificador, "Verificar tudo" e emulador só no commit final.
- Cuidados, notas da consulta e "Pôr no relógio" são da 110.

Nenhum push para o main.

## Fecho (30/12)

- O Hoje do `5446173` está aprovado pelo dono e por quem usa a app. O desenho fica congelado.
- A 109 fica só com o Hoje compacto e a demonstração. Os lembretes (ponto 2) são a 110. Os cuidados, as notas da consulta e «Pôr no relógio» são a 111.
- Único acerto: quando o próximo medicamento é amanhã, mostra só «amanhã às 09:00», numa linha a 360 e a 393 px.
- Aceite: a estimativa da próxima refeição por baixo dos botões, 24 px nas linhas da lista e a prioridade ao aviso da febre a 320x568.
- Quem vem da 108 mantém os cartões escondidos, o ecrã simples e o de madrugada: `tests/assistente/t109-vem108.test.js`.
- Fecha com o verificador, o «Verificar tudo» e o emulador no mesmo commit, e a demonstração em iPhone e em 2 voltas de Android.

### Depois da primeira verificação (`docs/relatorios/109-verificacao-independente-1.md`)

- **Reprovava:** dois toques rápidos no cartão Sono apagavam o sono acabado de gravar, porque o «Anular» aparecia debaixo do dedo. Agora, durante 0,9 s depois de um toque que regista, um segundo toque no mesmo sítio não conta. Noutro sítio conta logo.
- **Acertos da mesma volta, sem mudar o desenho aprovado:** a hora da lista nunca parte em duas linhas com letras largas; a lista fica certa logo na entrada; um medicamento dado hoje que não está na lista vê-se ao abrir o cartão; sem «há agora mesmo»; um registo com data de amanhã diz o dia.
- **Fica para a 110, com os lembretes:** intervalos abaixo de 24 h com dias de atraso mostram a hora sem a data (o ecrã atual não os deixa criar) e um sono em pausa lê-se «A dormir» no cartão.
- **«Verificar tudo» no `d1b3f05`:** três zonas vermelhas. Na app, «Temperatura» saía da caixa com letras largas e a linha da barra de baixo mudava de cor aos poucos; os dois pontos estão corrigidos. O resto eram ensaios que esperavam o arco do dia no Hoje: ligam-no agora (o céu que mexe) ou fazem o caminho novo do sono («Mais registos» quando não há sonos nos últimos três dias).
- **320x568 com letra muito larga** (DejaVu Sans, um terço mais larga do que a dos telemóveis): o cocó fica por baixo da barra, a um deslizar. O ensaio deste ecrã mede com uma letra da largura das dos telemóveis.

### Depois da segunda verificação (`docs/relatorios/109-verificacao-independente-2.md`)

- **Reprovava:** dois toques rápidos em «Anular» gravavam um sono ou uma fralda que ninguém pediu, porque o aviso desaparece e o segundo toque cai no cartão que está por baixo. Agora, depois de «Anular» ou de uma folha se fechar, os botões que gravam não contam um segundo toque no mesmo sítio durante 0,9 s. Os outros botões contam logo.
- **Exceção:** «Anular» depois de apagar responde sempre à primeira. Se esse toque fosse ignorado, o registo ficava apagado.

### Depois da terceira verificação (`docs/relatorios/109-verificacao-independente-3.md`, aprovada)

- **«Verificar tudo» no `a5b502e`:** 13 de 14 zonas verdes. A da sincronização falhou uma vez em `t108-dois` (`eTurno`) e passou sozinha. Causa provada, no ensaio e não na app: três segundos depois de uma mudança, cada telemóvel escreve uma linha sobre si no turno, e isso calhou entre a leitura da memória e a do disco. Provocado de propósito dá a mesma falha; a 108 publicada também a tem. O ensaio faz agora essa escrita antes de comparar.
- **Outra falha do mesmo ensaio com a máquina muito carregada** (5 em 24 na 108): um toque que chegou tarde era repetido e caía no botão da folha que o primeiro tinha aberto. O ensaio já não repete um toque que chegou.
- **Fica para a 110:** fechar uma folha com dois toques rápidos pode parar um cronómetro que esteja por baixo do dedo (já era assim na 108; aparece «Anular»).
- **«Verificar tudo» no `5edaa4a`:** vermelho em `t109-vem108`, um ensaio novo da 109 que usava a hora da máquina. Entre as 7 e as 9 h os dados inventados não chegam para haver estimativa da próxima refeição, nem na 108. O ensaio corre agora sempre às 15:00 (provado também às 5, 11, 13, 18 e 23 h). A app não mudou desde o `a5b502e`.
