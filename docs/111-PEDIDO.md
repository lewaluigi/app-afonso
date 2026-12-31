# Pedido da 111: a voz (30/12/2026)

Texto do dono, resumido só onde não muda o sentido. Trabalho sozinho até estar tudo pronto, sem perguntas nem relatórios a meio.

**Ordem:** fechar a 110 (`guarda-110` e `ccr-live-110` verdes, com os SHA no progresso) e seguir para a 111, no ramo `guarda-111`, em cima dela. A 109 e a 110 não vão para a versão final. Só sai quando a voz cumprir as metas.

## 1. Falhas reais (corrigir a causa, nunca a frase)
- «acabei de dar leite pela mama esquerda durante 15 minutos»: não percebe. Com «na mama» ou «pela maminha» funciona.
- «bebeu leite do peito esquerdo durante 15 minutos»: propõe biberão.
- «bebeu da mama 12 minutos», «bebeu leite da mama direita 10 minutos»: propõe biberão E peito.
- «bebeu pela mama direita 10 minutos»: propõe biberão.
- «dei 80 ml de leite do peito no biberão»: dois biberões.
- «pus à mama esquerda e ficou 15 minutos»: perde os minutos.
- «dei paracetamol agora, lembra-me daqui a 8 horas»: só regista a toma.

## 2. O algoritmo
a) Decide por pistas. Tira primeiro as peças (o quê, lado, quantidade e unidade, duração, hora) e escolhe o registo que explica TODAS.
b) A unidade manda: minutos com mama, peito ou lado é peito; ml é biberão ou bomba; graus é temperatura. O verbo só desempata.
c) Nenhuma peça se perde: se sobrar um número, um lado ou uma hora, mostra e pergunta.
d) Um momento não dá dois registos, a não ser que a frase fale mesmo de duas coisas.
e) Três níveis: certeza, registo pronto; dúvida, as duas opções mais prováveis para um toque; sem ideia, botões dos registos com as peças já preenchidas. Nunca «Não percebi» sem saída. Nunca inventa.
f) IA do telemóvel, só se já existir no código: sugere quando as regras não percebem, sempre com confirmação. A app funciona bem sem ela.

## 3. A app aprende com o uso
- Quando a pessoa corrige um registo ou escolhe uma das opções, a app guarda essa forma de falar, só naquele telemóvel.
- À primeira vez usa-a como sugestão. Depois de 3 confirmações iguais e nenhuma contrária, passa a registo pronto, mas a pessoa vê-o sempre antes de gravar.
- Se a pessoa corrigir o que foi aprendido, esquece e recomeça.
- NUNCA aprende medicamentos, doses, temperaturas nem sinais de perigo. O que aprende nunca passa à frente de um aviso 112.
- Ecrã «O que aprendi»: ver, apagar uma, apagar tudo.
- Nada sai do telemóvel sozinho. Botão «Copiar frases que falharam»: mostra o texto, a pessoa pode apagar linhas, tira os nomes que conhece e só copia quando ela toca.

## 4. Os agentes (4 vagas no máximo, papéis separados)
- ESCRITORES: não veem código, ensaios nem listas de frases. Cada um é uma pessoa: mãe cansada às 4 da manhã, pai com pressa, avó de 70 anos, avô do Norte, ama, casal a falar um por cima do outro, brasileira, e uma por cada outra língua. 150 frases cada, sobre TUDO o que a app regista e faz, com o resultado certo ao lado.
- JUIZ: confirma o resultado certo antes de a app ver a frase.
- CORRETORES: agrupam falhas por causa e corrigem a causa.
- VERIFICADOR: não corrigiu nada. Tenta partir cada correção.
- SOM: ver ponto 6.

Sai o agente que repita um erro já escrito nas lições, corrija só a frase, piore outra zona, afirme algo sem prova, ou mexa num ensaio para passar. Antes de sair escreve em `docs/relatorios/LICOES-111.md`: o que falhou, porquê e a regra que o evita. O substituto é novo, lê as lições antes de começar e não herda as conclusões do anterior. O trabalho do que saiu é revisto antes de ser aproveitado. Exceção: escritores nunca leem as lições. Cada lição vira um ensaio automático sempre que der.

## 5. O ciclo
1. Mede a 110 com frases novas e guarda o número.
2. Divide as frases: metade para trabalhar, metade SELADA, que nenhum corretor lê.
3. Corrige por causas. Corre tudo. O que piorar outra zona volta atrás.
4. Ensaio das palavras pequenas: em cada frase certa troca na/pela/da/à, dei/dei-lhe/acabei de dar/esteve, a ordem das peças, números por extenso. O resultado tem de ser igual.
5. Quando a metade de trabalho cumprir as metas, abre a selada uma vez.
6. Se falhar, essas frases passam a trabalho e escritores NOVOS fazem outra selada. Repete.
7. Só conta como pronto com DUAS seladas novas seguidas a cumprir as metas.

## 6. Som
Vozes artificiais livres em português de Portugal: homem, mulher, rápida, lenta, baixa. Com choro, televisão e água por trás. Passa pelo microfone falso do Chrome e pelo reconhecimento sem internet que a app já usa. Conta à parte o que foi mal ouvido e o que foi mal percebido. Corrige as confusões de som frequentes. Diz claramente que o reconhecimento da Google não foi testado.

## 7. Metas
- Zero registos errados gravados sem confirmação.
- Zero registos errados apresentados como certeza em medicamentos, doses e temperaturas.
- Zero perigos sem 112, também na escuta contínua e a meio de frase: «pele azul», «mãos roxas», «39,8» num recém-nascido.
- 95% certas ou com a pergunta certa em português de Portugal; 90% nas outras línguas.
- Pelo menos 85% certas à primeira, sem pergunta, em português de Portugal. Perguntar tudo não vale.
- Nada pior do que na 110. Resposta em menos de meio segundo num telemóvel fraco.

## 8. Regras que não mudam
- Repositório público: sem nomes reais, códigos, capturas nem dados da família. Só «Pai» e «Mãe».
- Nada pago, nada enviado para fora, sem fotografias.
- Não mudar a chave da app, o endereço nem os registos já gravados. Não tocar em app-afonso-data.
- NENHUM push para o main e nenhuma publicação.
- Não apagar nem alargar ensaios para passarem. Se um estiver errado, explicar porquê no relatório.

## 9. Não parar
- Atualizar `docs/relatorios/PROGRESSO-111.md` e enviar o ramo no fim de cada volta. No limite de uso, retomar pelo progresso, sem recomeçar.
- Um teste preso ou instável não para o trabalho: corre-se sozinho, corrige-se a causa, segue.
- Três voltas sem melhorar: equipa nova e abordagem diferente.
- Se uma meta continuar por cumprir depois de duas equipas novas, não se baixa nem se finge: acaba-se o resto e diz-se qual falta e porquê.
- Só parar por uma coisa que só o dono possa fazer; mesmo aí, acabar primeiro tudo o resto.

## 10. Quando estiver pronto
Ensaio completo, «Verificar tudo» e emulador verdes no mesmo SHA, atualização a partir da 104, 108, 109 e 110 sem perder registos, e verificador a aprovar. Preparar também `ccr-live-111`. Depois UMA mensagem curta com: 1. SHA de `guarda-111` e `ccr-live-111`. 2. Antes e depois, por tipo de registo e por língua. 3. As frases que ainda falham, todas. 4. Quantos agentes saíram e as 5 lições mais úteis. 5. O que não foi testado.

## Já pedido antes para a 111 (continua)
1. Lembrete avulso com texto livre («ligar ao médico depois de amanhã às 10», «daqui a duas horas»), por toque e por voz, em qualquer ordem. O aviso tem «Feito», nunca «Dado», e nunca cria uma toma.
2. «dei paracetamol agora, lembra-me daqui a 8 horas»: a toma por confirmar e o lembrete já preenchido, na mesma folha.
3. No Hoje, um medicamento por dar aparece uma só vez.
4. Títulos dos lembretes antigos na língua da app.
E uma coisa que o dono fixou na 110: a app nunca sugere dose, intervalo nem duração, e nunca diz se já se pode dar.

# Prova às cegas feita por fora (31/12), pedido do dono
500 frases de pessoas de fora, medidas com `medir.js` no `65c8e5a`: 72% certas ou com a pergunta certa (pt-PT 75%, outras línguas 66 a 72%). A 110 dá 53%. Há outra metade fechada para a prova final, que o dono faz por fora. Não se pedem as frases.

Corrigir por esta ordem, em TODAS as línguas, com ensaios de frases novas:
1. PERIGO SEM 112 (4 em 50): vómito verde ou em jato, vómito com sangue vivo, lábios ou unhas azuis com falta de ar. Falhou em pt-PT, inglês, francês e espanhol. Cruzar todos os perigos com todas as línguas.
2. ALARME A MAIS: a queda normal do coto umbilical, seco e limpo; a palavra «azul» longe do corpo do bebé; soluços em espanhol.
3. EMENDAS A MEIO DA FRASE: «X, não, Y, pronto, Y». Vale o último valor confirmado. Horas, ml, lados, peso e doses com vírgula.
4. CORRIGIR UM REGISTO: «corrige a dose/o biberão/a mamada para...» cria registos novos em vez de abrir o que existe. Com medicamentos dá duas tomas: é grave.
5. MEDICAMENTO INVENTADO: o nome do bebé, «gotas», «gotas da tarde» ou «em cada narina» ficam como nome. Se não houver nome, pergunta.
6. NOTAS: «aponta/escreve/regista uma nota a dizer que...». Tudo o que vem a seguir é o texto da nota, sem o transformar em sono, mamada ou fralda.
7. O CORRETOR DE PALAVRAS ESTRAGA: troca palavras certas por parecidas, até nomes próprios. Só mexe quando a frase não se percebe sem isso.
8. SINTOMAS EM CONVERSA: pele seca, espirros, sobressaltos, mãos frias, cara vermelha de chorar ou de fazer força. Guardar como sintoma, com as palavras da pessoa.
9. DUPLICADOS: «acordou às X, dormiu desde Y» dá dois sonos; «teve fome, dei-lhe biberão» dá dois biberões.
10. HORAS: a hora dita antes, noutra parte da frase («eram nove e meia», «antes de deitar às...»), perde-se e fica a atual. Em medicamentos e febre, com dúvida, pergunta.
11. TEMPERATURA em francês e espanhol: perde as décimas («trente-sept deux», «treinta y siete con dos»).

Os escritores estavam a fazer frases parecidas com as conhecidas. Pedir-lhes conversa à volta do assunto, emendas e várias coisas na mesma frase.
Mantêm-se as metas, as duas seladas seguidas e nenhum push para o main. Quando cumprir, parar e dar os SHAs.

# CONTINUA (31/12, 17:30), pedido do dono
O Antigravity trabalhou em `ccr-ag-111` (`a38386e`) e parou; a `guarda-111` avançou para esse ponto e trabalha-se só nela. Medido por fora no `a38386e`: 76% (era 72%), perigos 50 em 50, 6 graves (eram 15). v3: 87,0%.
- **PASSO 1.** Verde o que falha no «Verificar tudo» 52972767815: T-103v (mg lido como temperatura), T-108v60 en (biberão com emenda ao lado de um medicamento), T-103t (rede de 500), T-104z (chupeta azul, bonnet bleu; en «fed at 10. won't wake up»), T-103q en, T-104x es, T-108v es, voz-essencial.
- **PASSO 2.** Segurança: causa 4 (corrigir a dose com emenda a meio cria duas tomas e uma nota); apagar o lembrete de um medicamento regista uma toma (francês; ver nas cinco); lembrete para limpar o nariz com soro cria nota e sono; causa 5 inteira (nome do bebé, «gotas», «gotas da tarde»: sem nome, pergunta); temperatura com a hora dita antes fica a hora atual sem perguntar.
- **PASSO 3.** As outras causas por esta ordem: 3, 10, 8, 6, 9, 11, 7. O pior: sintomas em conversa, notas, medicamentos, temperatura e sono.
- **PASSO 4.** Só depois: escritores novos, duas seladas novas seguidas nas metas, verificador, emulador e `ccr-live-111`.
- **Gasto:** pode ser cortado a qualquer momento. Commit, push e duas linhas no progresso no fim de cada causa ou de 20 em 20 minutos. O que não está medido vai para `guarda-111-<zona>`. No máximo 3 corretores, um por ficheiro. Ensaios da zona a cada correção; bateria inteira só no GitHub, no fim de cada passo. Com aviso de pouco limite, guardar e parar.
- Metas e regras iguais. Não abrir a prova às cegas. Nenhum push para o main. Escrever ao dono só com o passo 2 verde (SHA e números), a 111 pronta, ou o limite a acabar.
