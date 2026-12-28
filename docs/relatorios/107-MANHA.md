# 107: relatório da manhã, 27/12/2026, atualizado a 28/12

**Estado: fechada em `guarda-107`, tudo verde no mesmo commit, `231b949c28f87348909404ed20cfc70e336f1c9c`.** Já leva a correção da quantidade sem nome. O `879e3e5` fica como reserva. Nada foi publicado nos testes nem no live. A 107 inclui a 106, que não se publica em separado.

## 1. O que piorou ou ficou por fazer

- **Primeira pergunta depois de abrir a app:** demora mais 21% do que na 106 (126,5 para 153,5 ms, com o processador 4 vezes mais lento). As seguintes ficam iguais. Aceite pelo dono (decisão 22). Medidas: `107-medidas/primeira-pergunta-3.txt`.
- **Voz, muitas frases seguidas:** a 107 pode ser um pouco mais lenta a percebê-las do que a 106: 11 a 17% com 700 frases, entre nada e 7% com 3000, sem se poder concluir. A causa está por explicar e passa para a 108 (`107-falha-52098425100.md`).
- **Voz, quantidade sem nome com um medicamento por perto:** corrigido. A app pergunta sempre se é leite ou medicamento. Em 3028 frases normais pergunta a mais em 6 sem medicamento por perto, 6 com um biberão a contar e 46 com um medicamento dito pouco antes (`107-medidas/perguntas-a-mais.txt`, medido no `1584928`).
- **Exceção:** com a dose por dizer e o leite já com quantidade, uma quantidade até 15 ml é tratada como a dose, sem essa pergunta. Um ensaio antigo já o exigia. A dose não vem escolhida e nada se grava sem confirmar.
- **App em onças, com um medicamento na lista:** «a dose foi 2 onças» muda o nome do medicamento para «Onças», e «one and a half ml» aparece como «Ouvi: 29,6 ml». Só se grava se a pessoa confirmar. Já era assim no `879e3e5`; corrige-se na 108.
- **Português do Brasil:** «tomou noventa», com um medicamento por confirmar, passou a perguntar. Está à espera da decisão do dono.
- **Um ensaio com uma linha mais branda:** em `t107-voz-quanto`, onde se exigia o campo da quantidade e o aviso, também se aceita agora a pergunta «é leite ou medicamento?». Continua a exigir que nada se grave.
- **Voz, frases ainda mal percebidas:** algumas maneiras de dizer que o biberão acabou, como «a avó disse que bebeu tudo», propõem um segundo biberão. Nada se grava sem a pessoa guardar.
- **Ícone da próxima refeição, depois das 22h:** há menos espaço. Em 119 de 19 680 situações medidas a folga é mais pequena, sem tocar em nada, e em 221 o ícone não aparece, tantas como antes. A hora está sempre na frase por baixo. Em cima do arco, na hora certa, continua a poder ficar: é o desenho.
- **Ensaio do ícone (T-107-24b):** passa com a letra DejaVu Sans, a do GitHub, e falha com a letra Inter, porque exige sempre a folga maior. A app está certa; corrige-se o ensaio na 108.
- **Outro separador aberto:** só mostra o tema novo depois de recarregar. A escolha fica guardada.
- **Biberão a contar visto num telemóvel com a 106 ou anterior:** aparece lá sem quantidade até terminar ou até esse telemóvel atualizar.

Os pontos da voz são de gravidade baixa, segundo o verificador, e ficam para a 108 (`107-verificacao-independente-3.md`).

## 2. O que ficou pronto

| Onde | Prova | Resultado |
|---|---|---|
| GitHub | «Verificar tudo» no commit final, `231b949` | [52195301759](https://github.com/lewaluigi/app-afonso/actions/runs/52195301759), verde nas 13 zonas |
| GitHub | Emulador no commit final, `231b949`, com a página 105 | [52199247830](https://github.com/lewaluigi/app-afonso/actions/runs/52199247830), verde à primeira, 72 de 74 (2 não se podem verificar neste Android) |
| GitHub | «Verificar tudo» em `eabde7f` | `assistente` e `voz` vermelhas: a dose do frasco voltava a aparecer depois de «3 ml», e faltava uma ação na lista da voz. Corrigido no `aa5396a`: [52182509321](https://github.com/lewaluigi/app-afonso/actions/runs/52182509321) |
| GitHub | «Verificar tudo» na reserva, `879e3e5` | [52110984823](https://github.com/lewaluigi/app-afonso/actions/runs/52110984823), verde nas 13 zonas |
| GitHub | Emulador na reserva, `879e3e5`, com a página 105 | [52114242673](https://github.com/lewaluigi/app-afonso/actions/runs/52114242673), verde, 72 de 74 (2 não se podem verificar neste Android) |
| GitHub | «Verificar tudo» em `2b1796b` | 12 zonas verdes, incluindo a voz, e `assistente` vermelha por um defeito do ensaio, explicado em `107-falha-52106075021.md`: [52106075021](https://github.com/lewaluigi/app-afonso/actions/runs/52106075021) |
| GitHub | «Verificar tudo» em `b1ead1a` | 12 zonas verdes e a voz cortada por tempo; causa explicada em `107-falha-52098425100.md`: [52098425100](https://github.com/lewaluigi/app-afonso/actions/runs/52098425100) |
| GitHub | «Verificar tudo» em `cefa175` | Verde nas 13 zonas: [52089757877](https://github.com/lewaluigi/app-afonso/actions/runs/52089757877) |
| GitHub | Emulador em `cefa175`, com a página 105 | Verde, 72 de 74, 2 impossíveis de verificar neste Android: [52093588693](https://github.com/lewaluigi/app-afonso/actions/runs/52093588693) |
| GitHub | APK da 107 compilado e instalado por cima do da 105, sem publicar | Verde, 74 de 76, 2 impossíveis de verificar neste Android; nada publicado: [52094056155](https://github.com/lewaluigi/app-afonso/actions/runs/52094056155) |
| Verificador | Terceira volta, `cefa175` | Aprovada: `107-verificacao-independente-3.md` |
| Verificador | O que mudou no `879e3e5` | Aprovado: `107-verificacao-independente-5.md` |
| Verificador | Correção da quantidade sem nome, `2fb3115` | Aprovada: `107-verificacao-independente-6.md` a `-9.md`. O `231b949` só lhe junta o último relatório |

**Commit da 107:** `231b949c28f87348909404ed20cfc70e336f1c9c`, no ramo `guarda-107`. Desde o `879e3e5`, na app só mudou a regra da quantidade sem nome, com os textos dela, e o tamanho do total de sono no resumo do Hoje. Os commits seguintes do ramo só têm documentos.

**Atualização direta da 105 para a 107, com cronómetros a contar:**

- **Navegador, nesta máquina:** 18 de 18, com 900 registos e o peito, o sono e os bruços a contar. A hora de início manteve-se, os registos também, e voltar à 105 e outra vez à 107 não perdeu nada (`107-medidas/atualizar-105-107.txt`).
- **Android, no emulador do GitHub:** o peito e o sono mantiveram a hora de início e os 56 registos ficaram todos. O APK da 107 foi instalado por cima do publicado ([52097851860](https://github.com/lewaluigi/app-afonso/actions/runs/52097851860), `107-medidas/capturas-android.txt`).

## 3. O que está publicado

- **Live:** 104, sem alterações.
- **Testes:** 105 (`c65c666`, APK v211), sem alterações.
- **107: não publicada, por decisão do dono de 27/12.** A 105 também não sai por agora. `web/` no `main` é a 104, e o `guarda-107` já leva a 105 em `web/`: um push da 107 para o `main` punha a 105 também no live, no site e no APK.

**Até ordem nova do dono, ninguém faz push para o `main`, nem para os testes.** Quando ele decidir, a ordem é esta:

1. O dono publica a 105 no live: `git fetch origin ccr-live-105` e `git push origin cdb0375b04bd421a6abd2690a16d5035c6af3cbf:main`.
2. Confirma-se que `web/` no `main` é a 105: `git fetch origin main && git grep "APP_VER *=" origin/main -- web`.
3. Com a ordem do dono, publica-se a 107 nos testes: `git push origin 231b949c28f87348909404ed20cfc70e336f1c9c:refs/heads/main`.

O emulador só prova a página 107 publicada nesse momento, e o APK só sai se ela estiver certa.

## 4. Decisões tomadas por ti

São 27, em `DECISOES-107.md`, cada uma com a forma de a desfazer. As que mais se notam:

- **Peito com um sono aberto:** o peito começa logo e a app pergunta se acordou.
- **Cronómetro esquecido:** pergunta aos 90 minutos (peito, tirar leite e biberão), aos 60 (bruços) e às 14 horas (sono). Nunca termina sozinho.
- **Médias da semana:** só contam os dias completos e são precisos pelo menos três.
- **Biberão com mais de 400 ml:** a app pergunta uma vez se é mesmo.
- **Cor da app:** fica guardada em cada telemóvel, não na família.
- **Voz que muda ou envia alguma coisa:** a app pergunta sempre antes.
- **Ícone da próxima refeição:** fica afastado do texto e da lua. Se não couber dentro do arco, passa para fora.

## 5. O que não foi testado num telemóvel real

Nada da 107 passou por um telemóvel. O widget, a notificação e a abertura do microfone foram vistos no emulador, mas ninguém falou para ele. Faltam a voz a sério, o ecrã bloqueado, o gasto de bateria, o iPhone e a sincronização com o servidor verdadeiro.

**No teu Pixel, em 10 minutos, depois de a 107 sair nos testes:**

1. Abre a app: os registos antigos estão todos lá e a versão é a 107.
2. Começa o peito, bloqueia o telemóvel e vê se o tempo anda no ecrã bloqueado.
3. Troca de lado e termina. Confirma os minutos de cada lado no Diário.
4. Toca em «Adormeceu» e fecha a app à força. Abre-a: o sono continua a contar.
5. Diz «dormiu das duas às três e meia» e confirma a hora.
6. Diz «põe um timer» e responde «peito». Depois diz «acabou de mamar».
7. Diz «dei 2 ml de paracetamol». A dose não pode vir escolhida: tens de tocar em «Ouvi: 2 ml». Não guardes.
8. Muda a cor da app, depois o modo noturno, e volta.
9. Põe o widget no ecrã inicial. Toca em Sono duas vezes (só pode haver um sono) e depois no microfone.
10. Liga o modo de avião, regista uma fralda e desliga-o. Vê se chega ao outro telemóvel.

## 6. Capturas

Em `docs/relatorios/capturas/107/`, sempre com dados inventados.

- **Emulador Android:** `widget.png` (com o microfone), `widget-microfone.png` (o que abre ao tocar nele), `notificacao.png` (o cronómetro em 12:47 e, 15 segundos depois, em 13:02) e `atualizar-105-107-android.png` (antes e depois).
- **Navegador:** `hoje-temas.png` (7 temas, noite e madrugada), `cronometros.png`, `biberao.png`, `semana.png`, `linguas.png` e `casos.png` (sem registos, um registo, dois meses, letra a 200%, 320 px e sem internet).

## 7. Voz

**Fechada e aprovada pelo verificador.** `docs/VOZ-ACOES.md`: 418 ações com frase, 418 feitas a falar, 0 em falta; 16 botões não precisam de frase. Isto prova-se no navegador, com as frases escritas nessa lista. Com frases nunca vistas falha mais: no primeiro ensaio de cada conjunto passaram 409 de 650 e 70 de 87 (números do `tests/voz/acoes/LEIA-ME.md`; a saída dessa primeira vez não ficou guardada em `107-medidas`).

O verificador deu 282 respostas a «Quanto bebeu?» com um medicamento por confirmar: o medicamento nunca mudou nem se gravou.
