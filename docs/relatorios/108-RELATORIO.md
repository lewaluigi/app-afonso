# 108: relatório, 29/12/2026

Ramo `guarda-108`. Nada foi enviado para o `main`, para os testes nem para o live. Cada ponto diz onde foi testado: **aqui** (nesta máquina), **GitHub** ou **não testado**.

## 1. O que piorou ou ficou por fazer

- **A app abre um pouco mais devagar do que a 107, com dois meses de registos.** Em oito medidas, a mediana é de 8% a mais (cerca de 25 ms com o processador 4 vezes mais lento). Cumpre os 10% pedidos, mas com pouca folga: três das oito passaram o limite, a pior com 12,9%. A causa são mais seis ficheiros para ler. Tentou-se ler o relatório e a letra só depois de abrir, sem ganho, e não se mexeu. Testado aqui: `108-medidas/arranque-calmo.txt`.
- **Margens do Android (ponto 1):** o código novo compila com as bibliotecas verdadeiras, mas **não foi testado num Android**. Só entra em ação com um APK novo, que só se constrói ao publicar. Até lá, a página reserva 48 px em baixo (decisão 19).
- **Num telemóvel com a 104 a 107,** quem corrigir a hora de um sintoma já passado para depois do fim recebe «O fim tem de ser depois do início», sem ver esse fim. Não grava nada nem perde nada. O ensaio `t108-versoes` dá 152 de 172 (`108-medidas/versoes-antigas.txt`): das 20 falhas, 4 são esta e as outras 16 vêm de dados em bruto de um primeiro desenho, que a 108 já não grava. Estas cenas (`aberto104` a `aberto107`) não entram no «Verificar tudo»; as do desenho atual entram.
- **Relatório do pediatra:** uma semana com muitas refeições pode levar os totais para a página seguinte. Foi preferido a esconder refeições ou a encolher as letras. Uma nota muito comprida dentro de uma toma, só possível com dados importados, pode sair da folha.
- **Voz, frases ainda mal percebidas:** estão em `docs/109-IDEIAS.md`. Há alguns alarmes a mais. Em conversa contínua, «está com a pele azul» e «as mãos estão roxas» ainda não mostram o 112; escritas ou ditas numa só frase, mostram. A moleirinha afundada e a febre alta ditas a meio de outra frase também ficam para a 109.
- **Leitura nova do sinal de perigo:** resolvia essas frases, mas o verificador reprovou-a, porque alguns registos ficavam com a hora errada. Não está na 108. Fica no ramo `guarda-108-leitura`, para a 109.
- **Leite dito com outras palavras:** «a dose do bibe foi 90 ml» ou «a dose do suplemento foi 90 ml» ainda aparecem como «Ouvi: 90 ml» no medicamento. Nada vem preenchido nem se grava sem tocar e confirmar. Com «leite», «fórmula», «biberão» e «mamadeira» já não acontece.
- **Primeira pergunta depois de abrir (ponto 37):** com a app aberta há 1,5 s, a diferença para a 106 desceu de 27% para 10%. Perguntando logo ao abrir, continua 18% mais lenta, cerca de 7 ms. Testado aqui: `108-medidas/voz-lentidao.txt`.

## 2. O que ficou pronto

| Pedido | O que mudou |
|---|---|
| A. Barra de gestos | Os nomes de baixo respeitam a margem do sistema |
| B. Convite e partilha | «Tenho um convite» no primeiro ecrã, com o motivo quando o código falha, e «Recebeu tudo até às 14:32» para cada telemóvel, sem mudar o servidor |
| C. Primeiros dados | Peso, comprimento e perímetro cefálico ao nascer, tudo opcional |
| D. Sintomas | Botões, vários de uma vez, hora de início e «Já passou» |
| E. Passagem de turno | Folha curta para o outro, horário opcional, e os cronómetros continuam |
| F. Modo calmo | Esconde médias e contagens, e cada pessoa escolhe os cartões que vê |
| G. Folha para quem fica | Mostra tudo o que vai sair e pede confirmação |
| H. Alergias e doenças | «Suspeita» ou «indicado pelo médico», com data |
| I. Alimentos | Primeira vez e reação. Sem reação escrita, diz «sem reação registada» |
| J. Escrever menos | «Há 5 min» num registo que já existe passa de três para dois toques. Medicamentos e temperaturas continuam a pedir «Guardar» |
| Voz | As ações novas também se dizem, nas cinco línguas. Partilhar para fora, medicação e apagar pedem confirmação |
| Leite ou medicamento | Uma quantidade sem nome pergunta sempre, e a quantidade dita com o biberão nunca é a dose do medicamento |
| Relatório do pediatra | Três páginas, no modelo aprovado. A página «(continuação)» só aparece quando há dados que não couberam |
| Olhos fechados e mole | Dito sem verbo ou a meio de outra frase, mostra o 112 nas cinco línguas |

**Relatório do pediatra.** A letra Nunito vai dentro da app: 60 KB, 44 KB depois de comprimida, e funciona sem internet. Os mesmos registos dão os mesmos números no antigo e no novo. Testado aqui: 773 verificações em `t108-relatorio`, com 12 e 16 refeições num dia, peito dos dois lados, sólidos, cinco línguas, ml e onças, °C e °F.

**Partilha entre versões.** Dois telemóveis com a 108, e depois os mesmos com uma 104 e uma 105 verdadeiras na mesma família: nada se perde, se repete ou volta depois de apagado. As marcas de receção não aparecem no histórico, nos gráficos, no PDF nem em «Apagados recentemente». Testado aqui, 44 de 44: `108-medidas/marcas-dois-e-104-105.txt`.

**Toques.** Nenhum registo comum piorou em relação à 107. Testado aqui: `108-medidas/toques-final.txt`.

**Verificador independente.** Reprovou o `86ca2ec` por um ponto: uma temperatura por confirmar aparecia no relatório sem dia nem hora. Está corrigido no `fab26f5`, com um ensaio que falha no código antigo. Na segunda ronda aprovou o `38e5d54`, com uma ressalva: «a dose de fórmula foi 90 ml» ainda era oferecida como dose do medicamento. Corrigido no `aa0955a`, que aprovou na terceira. Da quarta à oitava ronda reprovou a leitura nova do sinal de perigo, que ficou de fora. Na oitava confirmou o acerto do relatório: a semana pedida passa de quatro para três páginas e, em 1860 relatórios, nenhum dado se perdeu. Os «olhos fechados e mole», na forma que ficou, não passaram por ele: foram comparados aqui com o `e39d9748` em 97.200 leituras, sem nenhum registo diferente. Os relatórios estão, sem alterações, em `108-verificacao-independente-1.md` a `-8.md`.

**Tempos, contra o `e39d9748`.** Abrir com dois meses de registos, com o processador 4 vezes mais lento: 346 e 338 ms, contra 348 e 334 ms. Ler uma frase: cerca de 6 ms nas duas. Testado aqui.

**GitHub.** «Verificar tudo» no commit `32737e500e93b01cf88384e291e08a164f65e339`, verde nas 14 zonas: [52582162010](https://github.com/lewaluigi/app-afonso/actions/runs/52582162010). Emulador verde, no mesmo commit, à segunda: [52585098466](https://github.com/lewaluigi/app-afonso/actions/runs/52585098466). A primeira execução, [52582165511](https://github.com/lewaluigi/app-afonso/actions/runs/52582165511), falhou no ensaio do telemóvel cheio: o próprio Android do emulador rebentou por falta de espaço (`system_server`, às 18:20:07) e a app caiu com ele. Depois disso não se chegou a ver se os registos estavam todos lá. O emulador abre a página publicada, que ainda é a 105: prova o APK e os ensaios, e não os ecrãs da 108. Os commits seguintes do ramo só têm documentos.

## 3. Decisões tomadas e como se desfazem

As 28 decisões, cada uma com a forma de a desfazer, estão em `DECISOES-108.md`. As que mais se notam:

- **Corrigir a hora em dois toques** grava logo, com «Anular». Nos medicamentos e nas temperaturas pede sempre «Guardar» (decisões 11 e 12).
- **Turno:** um telemóvel só fica calado quando sabe que o outro vai tocar. Na dúvida, tocam os dois (decisões 5 e 6).
- **«Dei 5 ml» e «tomou 5 ml»** também perguntam se é leite ou medicamento (decisão 4).
- **A morada** só sai do telemóvel com um «sim» de cada vez (decisão 9).
- **Vómitos e diarreia em bebés com menos de 3 meses** não têm aviso próprio, porque falta uma fonte clínica (decisão 16).

## 4. O que não foi testado num telemóvel real

Nada da 108 passou por um telemóvel real. Lista de 10 minutos para o Pixel, quando a 108 estiver nos testes:

1. Com gestos e depois com três botões, ver se «Hoje», «Diário» e «Bebé» ficam livres. Rodar o telemóvel.
2. Noutro telemóvel, tocar em «Tenho um convite» e ler o QR.
3. Registar uma fralda e ver «Recebeu tudo até às…» em Mais, Família e partilha. Pode demorar uns 10 minutos.
4. Pôr um biberão a contar, passar o turno e abrir a app no outro telemóvel.
5. Com o horário de turno ligado e os dois ecrãs bloqueados, ver qual toca num lembrete de medicamento.
6. Dizer «dei paracetamol» e a seguir «cinco ml». Tem de perguntar se é leite ou medicamento.
7. Registar «tosse» e «nariz entupido», abrir o resumo para telefonar e tocar em «Já passou».
8. Abrir o relatório do pediatra de 7 dias em modo de avião e partilhá-lo.
9. Imprimir esse relatório a preto e branco.
10. Partilhar a folha para os avós e ler tudo antes de confirmar.

## 5. As quatro histórias

Feitas do princípio ao fim no navegador, com o tamanho de um telemóvel e dados inventados. Não foram feitas no emulador do Android: esse abre a página publicada, que ainda é a 105, e a 108 só lá chega quando for publicada. Testado aqui: `108-medidas/historias-final.txt`.

| História | Toques | Por resolver | Captura |
|---|---|---|---|
| 1. A Mãe recebe um convite e vê os registos do Pai | 12 | 0 | `108-historias/1-convite.png` |
| 2. Passagem de turno às 03:00, com biberão a contar e medicamento à 01:10 | 16 | 0 | `108-historias/2-passagem.png` |
| 3. Tosse e 38,2 °C, e preparar a chamada | 14 | 0 | `108-historias/3-chamada.png` |
| 4. A avó fica com o bebé, só com a folha | 16 | 0 | `108-historias/4-folha.png` |

Corrigido por causa delas: o número do SNS 24 partia-se em duas linhas no botão.
