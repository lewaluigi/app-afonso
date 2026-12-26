APROVADA · commit 3c1b154f0a9fcbdc80c59c25b6aff764d5416123

# Verificação independente da 103 (dose nunca preenchida)

Cópia limpa em ver103dose, HEAD confirmado, sem alterações no fim. Relógio dos ensaios de frases: quarta, 15/07/2026, 15:20, Lisboa. Li o diff a998118..3c1b154 de web-beta/ todo. Escrevi as minhas frases antes de abrir os ensaios de frases do repositório (só tinha visto o cabeçalho e o início de doses.test.js, misturas.js e apk-falso.js, para montar o robô).

**Falhas que impedem a publicação: nenhuma.**

## Falhas que não impedem (lista completa, para a 104)
Todas existem também em a998118; as marcadas (102) também na versão publicada.

1. **«papá» lido como comida: os ml do medicamento ficam também num biberão.** É a mais importante da lista.
   - Frases: «o papá deu 6 ml de nurofen às 11», «papá dio 6 ml de nurofen a las 11», «papa a donné 6 ml de nurofen à midi», «papa a donné 7 ml d'amoxicilline à 11h».
   - Vê-se: a lista mostra «Biberão · 6 ml» e o aviso «Falaste de Nurofen, mas não ficou nenhuma toma». Quem toca em «Guardar» e em «Registar toma» fica com um biberão de 6 ml e a toma.
   - Devia: perguntar «6 ml: foi leite ou um medicamento?», como faz com «maman a donné…» e «o papai deu…».
   - Causa: «papa» está em MD_MILK (rede.js, linha 48) e mdFlat tira o acento de «papá».
   - Já em a998118, 9c47843 e, pior, em (102): só fica o biberão, sem aviso nenhum. Não a ponho nas que impedem porque o biberão está à vista na lista antes de «Guardar», a dose do medicamento nunca vem dele e a versão nova melhora o que está publicado. Se o dono contar isto como mistura de registos, é esta a falha a corrigir antes.
2. **Uma resposta só com um número muda o nome do medicamento.** «dei 5 ml de brufen» na conversa e depois «cinco» (ou «5», «dez», «três», «foram cinco»; «five», «cinco», «cinq») em «Corrigir a falar» ou em mãos livres: o nome passa a «Gotas 5» («Drops 5», «Gouttes 5»). A dose fica vazia e há o aviso «Falaste de Brufen, mas não ficou nenhuma toma», mas quem continuar pode gravar «Gotas 5 | 3 ml». Devia: não mudar o nome. Pesa mais agora, porque em mãos livres a app diz «dose por confirmar. Guardo?» e um número é a resposta natural. «cinco ml» e «3 ml» estão certos.
3. **Frases simples em que a quantidade dita não aparece em botão** (campo vazio, a pessoa escreve; seguro, mas não cumpre à letra «a quantidade ouvida aparece num botão»):
   - em mg: «dei 120 mg de paracetamol agora mesmo», «dei 100 mg de ibuprofeno agora», e o mesmo em en, es e fr;
   - en: «gave three and a half ml of Calpol», «gave half a ml of Calpol», «gave one spoonful of Calpol», «he had 2.5 ml of paracetamol half an hour ago»;
   - fr: «je lui ai donné 4 ml d'advil à 13h», «elle a pris 2,5 ml de paracétamol il y a une demi-heure»;
   - nomes que a leitura principal não conhece (nurofen, amoxicilina, cetirizina, alivium): a app pergunta se foi leite ou medicamento, ou avisa que falta a toma, e a dose abre vazia sem botão. «dei 1 comprimido de zyrtec» dá «Não percebi nenhum registo» com o aviso do Zyrtec e «Registar toma».
4. **Várias hipóteses do reconhecimento com quantidades diferentes ainda dão botão.** Com «dei 2 ml» e as alternativas «12» e «2,5», aparece «Ouvi: 2 ml»; a lista sublinha a palavra e mostra as outras, a folha da toma não. Com «cinco ml» e a alternativa «vírgula cinco ml», aparece «Ouvi: 5 ml» sem dúvida assinalada. A quantidade do botão é a da frase escolhida e nada se grava sem tocar. Devia: sem botão quando as hipóteses não concordam no número. Em a998118 o campo vinha já preenchido.
5. **Só extras.js velho da (102) com o resto novo:** o atalho «Vitamina D» do ícone ou do widget grava logo «Vitamina D» sem dose, sem a folha de confirmação, como faz a 102 inteira. É um toque num botão com esse nome, não uma frase, e não leva dose. Com extras.js de 9c47843 ou a998118 abre a confirmação.
6. **app.js e ledger.js ambos da (102):** «dei 5 ml de brufen» grava sem confirmação. É a 102 a tratar a frase; a versão nova ainda não chegou ao telemóvel e não a pode mudar. Limite já conhecido. Com app.js, ledger.js e rede.js os três de 9c47843 ou a998118, a dose vem preenchida, mas pede confirmação.
7. «Registar toma» por baixo da resposta a «já dei brufen hoje?» abre com o nome vazio, embora a frase diga brufen. A dose também vem vazia.
8. O aviso «Corrigido.» tapa o botão «Guardar» durante uns segundos depois de uma correção falada.
9. A lista mostra «dose por confirmar · dado»: o «dado» afirma o que ainda não foi confirmado.
10. O botão escreve «Ouvi: 3 supositorios», sem acento.
11. A conversa contínua trata «já dei brufen hoje?», «quanto brufen posso dar?» e «comprei brufen na farmácia» como toma por confirmar. Sem escolher, nada se grava.

Falhas dos ensaios do repositório (não da app): ver G.

## A. Frases novas
280 frases (pt 58, pt-BR 52, en 59, es 55, fr 56), 20 a 22 simples por língua; cada uma por texto, voz e conversa, e com «Ouvi», «Outra dose» e «Não sei a dose»: 2520 passagens, com cliques verdadeiros.
- Campo da dose com alguma coisa: 0. Gravou ao tocar em «Confirmar toma» sem escolher: 0. «Não sei a dose» gravou logo: 0.
- Botões «Ouvi» com quantidade diferente da dita, ou em frase onde não devia haver: 0 em 684.
- Frase original fora da vista ou diferente na folha da toma: 0.
- Gravado diferente do escolhido: 0. O primeiro robô marcou 5 frases do tipo «dei 2 ml de brufen de manhã e 3 ml à tarde»: era erro dele (tratava a segunda toma como repetição da primeira). Corrigido e repetido: 45 passagens, 90 tomas, 0 falhas.
- Medicamento dito que desaparece sem aviso: 0.

## B. Frases do verificador anterior, a ler também o botão
- `doses`: 2492 frases, texto: 100 botões, 0 com quantidade errada; 0 campos preenchidos; 0 gravadas sem escolha.
- `varios`, `dif`, `antigas`: 637 frases em 3 modos, 1911 passagens: 88 botões. O programa marcou 30 (10 frases em 3 modos), todas de `dif`, onde a lista antiga pedia dose vazia por ser alta («dei 15 ml de brufen», «dei 20 gotas de vitamina D», «gave thirteen ml of Calpol»). O botão tem exatamente o que foi dito: não são falhas.
- Minhas, geradas (`gera.js`): 1974 frases com quantidades difíceis (¼, 1 000 mg, 2'5, «ml y medio», «deux ml cinq», «one twenty five», «quatre-vingt-dix-neuf»…): 186 botões, 0 errados.

## C. Outros caminhos
`c.js`: 488 certos, 25 marcados; depois de corrigir o programa, repeti assistente, Nano e perguntas e juntei a resposta só com um número: 182 certos, 16 marcados. Nos 25: 2 são a falha 2; 23 eram erros do programa (uma procura da palavra «dose» no título inglês, a janela do assistente tomada por folha, e o Nano que afinal não estava ligado). Nos 16: 10 são a falha 2; 6 são o nome vazio (falha 7) ou a pergunta legítima «Parece haver mais uma toma».
Em nenhum destes entrou ou ficou gravada uma dose sem escolha: mãos livres nas 5 línguas (voz e conversa; «sim», «guardar», «está certo», «5 ml», «sim, 5 ml» e equivalentes; a dose não é dita em voz alta); perguntas antes da confirmação (nenhuma pergunta a dose); correção por voz; lápis e «Feito», com e sem mexer; «Voltar a ler»; voltar e avançar depois de «Ouvi» e de «Não sei»; «Mais uma toma»; dois medicamentos; mesma toma à mesma hora (outra e a mesma); atalhos; «Registar toma» no assistente; «Leite ou medicamento?»; Gemini Nano ligado por um telemóvel falso, com 11 respostas em 3 modos, incluindo uma dose que ele não devia dar; várias hipóteses; armazenamento que recusa a escrita (a toma fica uma vez, com 5 ml, depois de recarregar); fechar, Enter, número sem unidade e só espaços.

## D. Atualização a meio
Cada mistura em texto e conversa, com 5 registos criados pela versão velha e comparados campo a campo na mistura e depois de completa.

| velha | passagens | confirma, campo vazio | aviso com a frase | recompõe-se | tratada pela velha inteira |
|---|---|---|---|---|---|
| a998118 | 68 | 24 | 22 | 12 | 10 (preenche, pede confirmação) |
| 9c47843 | 68 | 24 | 22 | 12 | 10 (preenche, pede confirmação) |
| 102 | 112 | 18 | 26 | 28 | 40 (grava; app.js e ledger.js velhos em todas) |

Cada ficheiro velho sozinho, cada novo sozinho e 24 ao acaso por par. App que não abre: 0. Frase perdida sem aviso: 0. Registos guardados diferentes: 0.
Com o service worker verdadeiro e ficheiros a falhar (`x.js`), 162 aberturas: sem frases perdidas e sem registos diferentes. Uma abertura (de a998118, com a máquina muito carregada) foi lida quando a página ainda não tinha a app; não se repetiu em mais 216 aberturas (quatro repetições do ensaio de a998118). O programa marcou ainda 4: 3 são o limite 6 e 1 era uma toma que a 102 tinha gravado nas aberturas anteriores.

## E. Registos
- 1118 registos criados em 102, 101, 9c47843 e a998118: todos iguais na nova, também à segunda abertura.
- 15 frases de biberão mais medicamento, 3 modos: o biberão ficou sempre com os seus ml e a toma só com a dose que escrevi. Exceção: a falha 1, que não tem biberão na frase.

## F. Fora dos medicamentos
41 frases sem medicamento, 3 modos: 123 de 123 iguais a a998118, em ecrãs, perguntas e registos.

## G. Erros de propósito
Cópia limpa: rede.test.js 939/939, doses.test.js 889/889, misturas.js 6 128/128.

| erro | apanhado por |
|---|---|
| V1 campo preenchido | rede |
| V2 grava sem escolha | rede, doses |
| V3 botão com quantidade incompleta | rede |
| V4 «sim» grava em mãos livres | rede |
| V5 app.js aceita os ficheiros de a998118 | **ninguém** |
| V6 ledger.js aceita o app.js de a998118 | **ninguém** |
| V7 frase escondida por CSS | rede, mas só por acaso (posição dos botões, 3 de 939) |
| V8 lápis preenchido | rede |
| V9 volta a pergunta da dose | doses |
| V10 botão com duas quantidades | rede, doses |
| V11 «Feito» conta como escolha | rede |
| V12 «Não sei» grava o ouvido | rede |
| V13 botão mostra 2,5 e escreve 2 | **ninguém** |
| V14 correção falada volta a dar botão | rede |
| V15 «Voltar» guarda o ouvido como escolhido | **ninguém** |

11 de 15 apanhados. Para a 104: misturas.js só mistura com a 102, faltam 9c47843 e a998118 (V5, V6; o meu d.js apanha o V5: só rede.js velho já traz 5 ml no campo); falta carregar em «Ouvi» com uma quantidade decimal e comparar (V13); falta voltar e avançar sem escolher (V15); falta ver se a frase está mesmo visível (V7).

## O que não verifiquei
Telemóvel, APK, microfone, voz e Gemini Nano verdadeiros; service worker em modo APK; sincronização com o servidor durante a mistura; misturas com versões anteriores à 102; as 500 frases de rede.test.js (usei --sem500); privacidade para lá de o diff não tocar em rede, partilha ou convite; leitor de ecrã e letras grandes; `doses` só por texto; frases ditas perto da meia-noite.

## Comandos
Em ver103dose-provas/LEIA.txt. Guiões: a.js, an.js, b.js, gera.js, c.js, dbg.js, papa.js, d.js, x.js, e.js, f.js, mut.py. Saídas: *.log e *.json na mesma pasta.
