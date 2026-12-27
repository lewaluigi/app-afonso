# Trabalho da noite: fechar a 106 e fazer a 107

Repositório: `lewaluigi/app-afonso`. Este texto substitui todos os pedidos de design e a lista da 107 que tenhas de antes. O resto das regras do `docs/HANDOVER.md` mantém-se.

Em anexo vem `desenho-107.zip`: uma imagem e um ficheiro HTML por ecrã. É referência visual. Usa as contas, as traduções e as funções que a app já tem. Nenhum valor da proposta entra no código.

## 1. Como trabalhas esta noite

O dono está a dormir. **Trabalha sem parar e sem lhe fazer perguntas.**

- Perante uma dúvida, escolhe a opção mais segura para os dados e mais fácil de desfazer. Regista-a em `docs/relatorios/DECISOES-107.md`: a dúvida, o que escolheste, porquê e como se desfaz.
- Se uma tarefa ficar presa depois de três tentativas com causas diferentes, escreve o que sabes, deixa-a desligada ou fora do ramo principal e passa à seguinte.
- Se estiveres à espera do GitHub, avança outra tarefa.
- Faz commits pequenos e push frequente para `guarda-106` e `guarda-107`. Se a sessão cair ou o limite de uso acabar, a secção 6 do `HANDOVER.md` tem de dizer sempre: feito, a meio e próximo comando. Atualiza-a a cada tarefa fechada.
- Quando acabares a lista, volta ao ciclo da secção 8 até não haver nada por corrigir. Depois para; não inventes funções novas.

### O que o dono autoriza ao colar este texto
- Fechar a 106 e publicá-la **nos testes**, sem esperar pelo sim às capturas.
- Publicar a 107 **nos testes**, se cumprir tudo o que está na secção 9.
- Lançar os agentes de que precisares.

### O que não está autorizado, nem com tudo verde
- **Publicar no live.** Não mexas em `web/`, no `ccr-live-105` nem no `afonso.apk`.
- **Push para o `main` enquanto a 105 não estiver no live.** Confirma antes de cada push para o `main`: `web/` no `main` tem de ser a 105. Se não for, fica tudo em `guarda-106` e `guarda-107`, verificado e pronto a publicar.
- Force push, apagar ramos ou releases, mudar a chave de assinatura ou o endereço da app.
- Criar, ler ou escrever chaves, tokens ou palavras-passe. Correr SQL no Supabase real. Tocar no `app-afonso-data` ou noutros projetos.
- Serviços pagos, IA externa, bibliotecas novas na app.
- Nomes próprios, dados reais ou códigos de convite no repositório. Só "Pai" e "Mãe".
- Mudar resultados esperados, saltar testes ou afrouxar limites para ficar verde.

Se uma destas coisas for precisa para avançar, não a faças: escreve-a no relatório e segue para outra tarefa.

## 2. Equipa

Lança os agentes de que precisares, cada um na sua cópia do repositório (worktree). Sugestão:

| Agente | Faz | Mexe em |
|---|---|---|
| **Coordenador** (tu) | Divide, junta, resolve conflitos, publica. Só tu fazes merge e push | versão, `sw.js`, `index.html`, listas de testes |
| **Dados** | Casos de perda, sincronização, modelo dos cronómetros | `cloud.js`, armazenamento, `cronometros.js` |
| **Cores** | Temas, cores com nome, animações | `app.css`, `temas.js` |
| **Hoje** | Arco, lua, cartões | `hoje.js` |
| **Registos** | Biberão e ecrãs dos cronómetros | `registos.js` |
| **Semana** | Quadro da semana e os outros gráficos com as cores novas | `graficos.js` |
| **Android** | Widget, notificação e ecrã bloqueado | `android-src*` |
| **Voz** | Todas as ações por voz, cronómetros falados, frases e medições | `nlu.js`, `conversa.js`, `falado.js`, `frases/`, `tests/voz/` |
| **Línguas e acessibilidade** | 5 línguas, leitor de ecrã, letra grande, contraste | `lang.js`, ensaios de acesso |
| **Ensaios** | Escreve os ensaios **antes** do código, a partir deste texto | `tests/` |
| **Verificador** | Independente, cópia limpa, nunca escreveu o código que revê | só relatórios |

Regras para andarem em sintonia:
- No máximo 5 a trabalhar ao mesmo tempo. Usa o modelo mais forte para Dados, Voz, Verificador e junções; um mais leve chega para ensaios repetidos, capturas e traduções.
- **Primeiro o contrato, depois o código.** Antes de os lançares, escreve `docs/107-CONTRATO.md` com os nomes das cores, as funções que cada módulo oferece, o formato dos dados dos cronómetros e os ficheiros de cada um.
- Cada ficheiro tem um só dono. Quem precisar de mudar um ficheiro de outro pede ao coordenador.
- Os nomes de ficheiros novos são sugestões; se já houver um sítio certo, usa-o.
- Junta uma parte de cada vez e corre os ensaios depois de cada junção. Se ficar vermelho, a última junção sai até estar corrigida.
- Cada agente entrega: commit, comandos corridos, resultado e o que não testou.

## 3. Ordem

1. **Fecha a 106** como está, sem o desenho novo. Segue o ponto da situação do `HANDOVER.md`.
2. **107, dados primeiro:** os três casos raros de perda na sincronização, cada um com um ensaio que falhe na versão atual. Depois os 375 °C aceites de um ficheiro e o PDF parado com o `app.js` antigo.
3. **107, cronómetros.**
4. **107, desenho e temas.**
5. **107, voz para tudo, widget e registo fácil do sono.** Os cronómetros por voz entram logo com o ponto 3.
6. Verificação independente, correções e nova verificação.

A arrumação geral do código, os documentos de arquitetura e as skills ficam para a 108.

## 4. Cronómetros em tudo o que dura

Pedido do pai do bebé. A app já conta peito, sono e bruços. Passa a contar **tudo o que tenha duração**: peito, sono, bruços, tirar leite e biberão (opcional). Vê se há outros registos com início e fim e inclui-os. Fralda, temperatura, peso e medicação não têm duração, por isso não têm cronómetro.

**Ecrã** (`Cronometro` no anexo)
1. Tempo grande, anel que dá uma volta por minuto, lua acordada ou a dormir.
2. Peito e tirar leite: Esquerda e Direita, cada lado com o seu tempo, troca com um toque. Mantém os modos que já existem.
3. "Começou às 18:16" e "Foi 5 min antes", que se pode repetir. Tocar na hora deixa escolher outra.
4. Pausa em peito, tirar leite, biberão e bruços. **O sono não tem pausa:** tem "Acordou".
5. "Terminar e guardar" com Anular. No biberão pede a quantidade; em tirar leite, a quantidade é opcional.
6. "Esconder" volta ao Hoje, onde fica sempre uma faixa com o que está a contar e um botão para parar.
7. O tempo é informação. Nada de metas, alarmes ou frases a dizer se foi muito ou pouco. Mantém os avisos que já existem.

**Regras que não podem falhar**
8. Guarda-se a hora de início e as pausas, nunca um contador. Fechar a app, reiniciar o telemóvel ou ficar sem bateria não perde nem muda o tempo.
9. Um só cronómetro por tipo e por bebé. Dois tipos podem contar ao mesmo tempo, por exemplo peito e tirar leite. Começar o peito com um sono aberto pergunta se acordou; nunca fecha o sono sozinho.
10. Dois telemóveis: um começa e o outro vê, troca de lado e termina. Se ambos começarem sem internet, nada se apaga: mostra os dois e pergunta.
11. Esquecido aberto: ao fim de um tempo pouco provável para esse tipo, pergunta a que horas acabou. **Nunca inventa a hora de fim.**
12. Relógio mudado à mão, mudança da hora e meia-noite: a duração fica certa e nunca negativa.
13. Pausas não contam para a duração. Registos antigos e telemóveis ainda na 104, 105 ou 106 continuam a ler e a não estragar os novos. Prova-o com as versões verdadeiras.
14. Notificação e ecrã bloqueado passam a mostrar também tirar leite e biberão.
15. **Pela voz, o cronómetro começa logo**, sem ecrã de confirmação: ver a secção 7.

## 5. Temas

16. Seis temas: Lavanda (inicial), Céu, Menta, Pêssego, Rosa e Baunilha. E "Céu estrelado", com as cores fortes da imagem. Ecrã "Cores da app" como em `Temas`, dentro de Mais, com mudança imediata.
17. A escolha é de cada telemóvel e não passa na sincronização.
18. O tema muda fundo, arco e botões. **O significado não muda:** refeição pêssego, fralda azul-água, medicação verde, sono lilás, febre vermelha. No tema Pêssego, dá ao cartão da refeição contraste suficiente para não se confundir com o fundo.
19. "De noite": Automático, Sempre, Nunca. Respeita as escolhas de tema e de madrugada que cada pessoa já tem; ninguém perde a sua.
20. Todas as cores saem de nomes no `app.css`. Um ensaio falha se aparecer uma cor solta.
21. Contraste em todos os temas: texto 4,5 para 1; letra grande, ícones e barras 3 para 1. Mede por programa.

## 6. Ecrãs

**Hoje** (`Pastel_*`, `HojeEvazio`, `HojeEnoite`)
22. Arco das 00h às 24h com os sonos e a lua na hora atual. Olhos abertos acordado, fechados a dormir, cara neutra se não se sabe.
23. Ao centro, há quanto tempo está acordado ou a dormir. Um botão que alterna "Adormeceu" e "Acordou"; sem estado conhecido, "Como está agora?" com os dois.
24. Próxima refeição só com registos suficientes, sempre com "é uma estimativa". Se o ícone tapar a lua, desvia-o.
25. Cartões em camadas com o último registo e há quanto tempo. Tocar abre os botões rápidos, sempre com Anular.
26. Medicação: nunca "dar outra vez" nem dose sugerida. "Sem registo hoje", e não "ainda não dada". Todos os avisos atuais ficam.
27. **Nada do que hoje existe pode desaparecer.** Faz primeiro uma lista automática de botões, avisos e ecrãs da 106 e um ensaio que prove que na 107 continuam todos acessíveis, no máximo com mais um toque. Os avisos importantes ficam à vista, sem deslizar.

**Biberão** (`PastelBiberao`, `RegistoEnoite`)
28. Enche com − e +, 10 ml de cada vez, ou o passo certo em onças. Abre com a última quantidade. Tocar no número deixa escrever. Mantém limites e avisos.
29. "Quando": agora, há 15 min, há 30 min, outra. Mostra a hora que vai ficar gravada.

**A semana** (`PastelSemana`, `SemanaEpoucos`)
30. Sete dias lado a lado, 00h a 24h. Tocar em sono, refeições ou fraldas mostra só isso. Tocar num dia abre-o. "Ver como tabela" fica.
31. Dias sem registos ou incompletos ficam claros e fora das médias. Sem dias completos que cheguem: "sem média". Escreve a regra em `DECISOES-107.md`.
32. Os outros gráficos da 106 ficam e recebem as cores novas.

**Animações**
33. Leite com onda que sobe e desce, lua que flutua e pisca, "z z" a dormir, nuvens devagar, botões que encolhem ao toque. Só com CSS, em `transform` e `opacity`.
34. Param com "reduzir movimento", de madrugada, com o ecrã escondido e com pouca bateria, se o telemóvel o disser. Nunca atrasam um toque.

## 7. Voz para tudo, widget e sono fácil

Pedido repetido do dono: **tudo o que se pode fazer na app com o dedo tem de se poder fazer a falar.** O foco é o português europeu.

**Cronómetros pela voz**
35. "Põe um timer para o peito", "começa a contar a mamada à esquerda", "cronómetro de bruços", "vai dormir agora", "vou tirar leite". O cronómetro **começa automaticamente**, aparece no ecrã e tem Anular.
36. Conta desde o momento em que a pessoa falou, não desde o fim da transcrição.
37. "Põe um timer", sem dizer de quê: começa já a contar e pergunta "É de quê?". A resposta mantém a hora de início. Sem resposta, fica guardado como cronómetro por identificar, à vista; nunca se inventa o tipo.
38. Se faltar o lado, começa a contar e pergunta o lado.
39. Também pela voz: trocar de lado, pausa, continuar, "começou há cinco minutos", parar, guardar, cancelar e "quanto tempo já passou?". "Parou às três e um quarto" usa essa hora.
40. "Timer", "temporizador", "cronómetro", "conta o tempo" e "começa a contar" valem o mesmo. "Avisa-me daqui a 10 minutos" é um lembrete, não um cronómetro: se a app não o souber fazer, diz isso claramente.

**Todas as ações da app**
41. Gera por programa a lista de todas as ações da app: registar, corrigir, apagar, anular, perguntar, abrir ecrãs, mudar de bebé, temas, lembretes, definições, consultas, vacinas, crescimento, PDF, partilha, cópia de segurança. Guarda-a em `docs/VOZ-ACOES.md`, com frases de exemplo e o estado de cada uma.
42. **Um ensaio falha se existir uma ação sem frase que a faça.** Assim, nenhuma função nova fica sem voz.
43. Cada ação tem pelo menos 10 maneiras de a dizer em português europeu, incluindo frases compridas, hesitações, correções a meio ("não, à direita") e duas ou três ações seguidas. As outras línguas têm pelo menos as frases principais. Separa frases para desenvolver de frases só para avaliar e mostra os dois resultados.
44. Vai pelo mesmo caminho do toque: as mesmas validações, avisos e Anular.
45. Faz logo e com Anular: registos simples, cronómetros, navegação e temas. **Pede confirmação:** medicação, apagar, importar ou repor dados, partilhar para fora, sair da família e valores estranhos.
46. O que o Android obriga a fazer com o dedo (permissões, escolher um ficheiro, instalar) abre no sítio certo e explica o passo.
47. Se não perceber, diz o que percebeu e pergunta. Nunca grava um registo que a pessoa não disse. Palavras não percebidas não apagam o que já percebeu.
48. A gravação continua até a pessoa parar. Um pedido de cronómetro começa mal seja percebido, mesmo a meio da gravação, e não se repete quando a transcrição final chegar.
49. Mede com voz limpa, com ruído e com bebé a chorar: ações certas, erradas, perdidas e inventadas. Inventadas e medicação errada sem aviso: **zero**. O áudio sintético é só uma ajuda; diz sempre que não é um teste com pessoas.

**Widget e sono**
50. Widget: mantém Xixi, Cocó, Biberão e Sono e junta um microfone, que abre a app já a ouvir, para se poder dizer "põe um timer". O botão Sono alterna "Adormeceu" e "Acordou" e nunca abre dois sonos. Sem permissão ou sem voz pronta, diz o que fazer.
51. Registo depois do facto: "dormiu das 2 às 5", "dormiu das 10 às 2 e das 3 às 7", "dormiu 3 horas". Mostra os sonos para confirmar antes de gravar. Se faltar a hora, pergunta.

## 8. Ciclo de cada tarefa

1. O agente de Ensaios escreve o ensaio e prova que **falha** sem a mudança.
2. O dono implementa.
3. Corre os ensaios da zona, depois os vizinhos.
4. Falhou: encontra a causa e corrige de forma geral. Repete.
5. Mete erros de propósito numa cópia. Os ensaios têm de os apanhar; se não apanharem, melhora o ensaio.
6. O verificador revê em cópia limpa. O que encontrar volta ao passo 1.
7. Só então se junta.

No fim, uma ronda completa como utilizador, no emulador e no navegador, com capturas que **tu vês** uma a uma: cada ecrã, 7 temas e madrugada, 5 línguas, letra a 200%, 320 px de largura, onças, sem registos, um registo, dois meses de registos, dois bebés, sem internet. Corrige o que vires cortado, tapado, ilegível ou confuso e repete a ronda até sair limpa.

Ensaios que não podem faltar:
- Atualizar da 104, 105 e 106 para a 107 com dados fictícios e um cronómetro a contar: zero registos perdidos ou mudados.
- Dois telemóveis em versões diferentes, com e sem internet, a mexer no mesmo cronómetro.
- App morta pelo Android a meio de um cronómetro.
- Uma hora de uso só com a voz: cada ação da lista, do início ao fim, sem tocar no ecrã, exceto onde o Android obriga.
- Abertura: mede antes e depois, com dois meses de dados. Se a mediana piorar mais de 10%, corrige antes de publicar.
- Uma hora com um cronómetro aberto: sem fugas de memória nem contas repetidas em cada segundo.

## 9. Publicar nos testes

Primeiro a 106 e só depois a 107, cada uma com:
- "Verificar tudo" verde nas 13 zonas, **nesse** commit.
- Verificador independente: aprovado, com relatório.
- Emulador verde, com a página desse commit.
- `web/` do `main` já com a 105.

Depois confirma: site de testes igual ao commit, `afonso-beta.apk` novo nos Releases, cópia de segurança do Android desligada, e que os telemóveis recebem a atualização. Não lances o APK num commit sem verde. Se uma publicação falhar, encontra a causa antes de repetir.

Se a 105 ainda não estiver no live, deixa as duas prontas e escreve o comando exato para as publicar.

## 10. Relatório da manhã

`docs/relatorios/107-MANHA.md` e um resumo na conversa, curto e em linguagem simples:
1. **O que piorou ou ficou por fazer**, em primeiro lugar.
2. O que ficou pronto, com commit e links das verificações.
3. O que está publicado nos testes e o que não está, e porquê.
4. As decisões que tomaste por ele e como se desfazem.
5. O que não foi testado num telemóvel real e uma lista de 10 minutos para ele experimentar no Pixel.
6. Capturas: Hoje nos 7 temas e de madrugada, cronómetros, biberão, semana e widget.
7. Voz: quantas ações da app já se fazem a falar, quais faltam e porquê.

Separa sempre testado localmente, testado no GitHub e não testado. Nenhum número sem o comando e a saída guardados.

Começa agora: lê o `HANDOVER.md`, escreve o contrato, lança os agentes e avança.
