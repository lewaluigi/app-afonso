# 104: números certos (T-02, T-03, T-04, T-05, T-09, T-10, T-12, T-13, T-17, T-24, T-25)

Ramo `prep-104-numeros`, a partir de `7a8d2c2`. Nada publicado. Saídas: `e-numeros-antigo.txt` (o ensaio novo contra o código de `7a8d2c2`), `e-numeros-novo.txt` (contra este ramo), `e-erros-numeros.txt` (erros de propósito).

## O que falhou, ficou de fora ou não está garantido

- **`facil`: 819 de 820, uma falha intermitente que já existia.** «um puxão não conta como toque». No código antigo falharam 2 em 820 na mesma máquina; sozinha passa. Causa provável, pelo código: a app ignora toques durante 400 ms depois de um puxão (`app.js`, `Date.now() - pulled < 400`) e o ensaio manda o toque num pedido à parte, que com a máquina cheia chega mais tarde. Não corrigi: o código e o ensaio não são desta tarefa.
- **`tempo`: falhou na verificação por zonas (primeira pergunta 415 ms, limite 250) e passou depois, no último código (180 ms).** A máquina tinha uma carga de 13 a 30 em 4 processadores. Alternando os dois, 8 vezes cada: o código antigo passou os 250 ms em 5 e este em 3. Noutras corridas deste ramo passou, com 132, 198 e 244 ms. Convém vê-lo numa máquina livre.
- **`facil` e `linguas` foram corridos antes da última mudança de código (`5412176`).** Essa só mudou a regra de «hora y media» em `nlu.js`.
- **Um erro meu que a voz apanhou.** «durmió hora y media» passou a ser lido como pergunta de média, e a voz perdeu 2 registos em 20000 frases em espanhol com ruído forte. Corrigido e com ensaio. A voz voltou a zero.
- **Da zona voz não corri tudo**: faltam `mic-extras`, `aprender`, `corrigir`, `vosk`, `vosk-oferta`, `hora-entre`, `pixel-94`, `repetidas`, `ponta-a-ponta` e `conversas`. Da zona dados corri só o que abre o PDF ou o resumo, e do `dados102e` só `presoEFecha` e `semVersao`.
- **No código antigo, os ensaios de T-24 e T-25 param no primeiro botão que não existe.** Provam que a função faltava, não cada pormenor.
- **Os commits não saíram um por grupo.** As três partes mexem nas mesmas funções. O primeiro commit leva o código das três; os seguintes levam os ensaios e as correções que eles pediram.
- **«e no último mês?» depois de uma pergunta sobre «esse mês»** (pt-BR, `corpus-final`): o corpus espera o mês civil anterior, a app responde com 30 dias. O pedido junta «30 dias / último mês», por isso ficou 30 dias. O resultado esperado do corpus não foi mudado: conta como erro.
- **Só o nome de um medicamento** («paracetamol») continua a abrir o caminho de registar, que mostra e pede confirmação antes de guardar. Não é claro que seja uma pergunta.
- **«há duas semanas», «no fim de semana», «na semana do natal»**: a app pergunta o período. Não os calcula.
- **Nome de medicamento com erro**: a app oferece os nomes parecidos para tocar, não escolhe sozinha.
- **Marcas e princípio ativo não são equivalentes**: «Ben-u-ron» não conta como «paracetamol», nem o contrário. Quem pergunta por paracetamol e registou Ben-u-ron recebe só as tomas de «Paracetamol». Se não houver nenhuma, a app diz que não há e lista os nomes que existem.
- **Ligação de períodos muito longos**: o servidor aceita um tamanho máximo. Acima dele a app recusa com uma frase e pede um período mais curto, sem cortar nada. Datas à escolha: no máximo 366 dias.
- **O corpus `corpus-final` deixou de ser independente**: li as falhas dele para corrigir causas. As percentagens abaixo mostram que nada piorou, não são uma previsão para frases novas.
- **O PDF foi visto em imagem** (7 e 30 dias, pt e fr) e medido por texto no ensaio, com a letra que o navegador tem. Não foi impresso nem aberto num leitor do Android.
- **Não mexi em** `APP_VER` (extras.js), `V` (sw.js) nem nas novidades. Ficam para quem junta. Texto proposto no fim.

## O cálculo único

`web-beta/periodos.js` (novo, no `index.html` e no `sw.js`). Usam-no a Semana, o Dia, o PDF, o resumo, a ligação e o assistente (`askdata.js`, `answer.js`, `assist.js`).

- Dia: de meia-noite a meia-noite do telemóvel, com 23, 24 ou 25 horas.
- «7 dias» são hoje e os 6 anteriores.
- Média: só dias que já acabaram e em que alguma coisa foi registada. Diz sobre quantos dias foi feita. Hoje aparece como «até agora».
- Sono: união dos intervalos, cortada às meias-noites. O mais longo é o maior troço da união que toca no dia, contado inteiro.
- Um dia em que só aparece o fim da noite anterior é «sem registos, além de 6h 00m de sono que vinham da véspera», e não entra na média.

O formato dos registos guardados não mudou. O período escolhido vive só em memória.

## Um a um

Cada linha tem testes com esse código em `tests/assistente/numeros.test.js`. Falham em `7a8d2c2` e passam aqui.

| | Causa | Correção | Antes | Depois |
|---|---|---|---|---|
| **T-02** | O PDF só percorria os medicamentos das Definições. O resumo juntava nomes sem dose nem hora | `medDoses()`: todas as tomas do período, com nome, dose, data e hora, em PDF, resumo, ligação e «o que dizer ao telefone». Sem dose escrita: «dose não registada» | PDF sem Paracetamol; resumo «Paracetamol, Vitamina D» | «22/12/2026 23:40 Paracetamol: 2,5 ml»; «21/12/2026 08:15 Paracetamol: dose não registada» |
| **T-03** | A compreensão só tinha o tipo «medicação», o nome perdia-se | O nome passa da frase para o cálculo e filtra tudo: contagem, última, dose, hora, próxima. Nome que não existe: di-lo. As outras línguas usam a mesma regra | «Quando foi o último paracetamol?»: Vitamina D às 09:05. Contagem: 26 | «Última toma: Paracetamol», 23:40 de ontem, 2,5 ml. Contagem: 2. «Não há nenhum registo de «Aerius».» |
| **T-04** | Só havia hoje, ontem, semana e «7 dias». O resto caía em hoje | Último mês (30 dias), este mês, mês passado, meses pelo nome, datas, intervalos, últimos N dias ou semanas, dia da semana, «há N dias», «desde». Por perceber: pergunta | «quantas refeições em novembro»: 1 (as de hoje) | 18, com «novembro de 2026» à vista |
| **T-05** | Soma a dividir por 7 | Média só dos dias completos com registos, com o número de dias | 800 ml ontem e 100 hoje: 129 ml, 1,3 refeições | 800 ml, 8 refeições, «média de 1 dia» |
| **T-09** | Usava a última medição com percentil (até aos 6 meses) | A última de todas, com valor e data. Depois dos 6 meses: «sem percentil: as curvas desta app vão até aos 6 meses». O PDF tem a lista de todas as medições | «Última medição: 4,9 kg», quando a última era 8,35 | «Última medição: 8,35 kg, a 18/12/2026. Sem percentil» |
| **T-10** | Soma das durações | União dos intervalos. O Dia avisa que há sonos sobrepostos | 8:00 a 12:00 em três registos: 6h 30m | 4h 00m, mais longo 4h 00m |
| **T-12** | «mostra…», «lista…» e nomes com período não contavam como pergunta | Pedidos (mostra, diz-me, quero ver, lista…) e «tipo + período» são perguntas, nas 5 línguas. «comeu sopa ontem às 12:30» continua a ser registo | «mostra o que comeu ontem» propunha guardar sólidos | Responde com ontem. Nada é guardado |
| **T-13** | O mosaico da madrugada mostrava o último xixi | «Última fralda», qualquer uma | «Fralda 3h 10m», com cocó há 10 minutos | 10m |
| **T-17** | «7 dias» começava à mesma hora há 7 dias e tocava em 8 | Hoje e os 6 anteriores. O período traz as datas | Assistente 5900, barras 5100 | 5100 e 5100 |
| **T-24** | Não existia | 7 dias, 30 dias ou datas, em PDF, resumo e ligação. Tabela com cabeçalho repetido. Saíram os cortes às 24 temperaturas e 12 notas | Só 7 dias, sem escolha | 30 dias: 30 linhas, 30 tomas, todas as notas, nenhum texto por cima de outro |
| **T-25** | Corte aos 40 sem aviso | «A mostrar 40 de 96 registos» e «Ver mais» | 40 linhas | 40, 80, 96 |

## Prova independente

Em `numeros.test.js`, escrita de raiz a partir da descrição, sem nada da app: marca cada minuto de sono numa lista, em vez de juntar intervalos. Compara o que se lê na Semana, no Dia, no PDF (7 e 30 dias), no resumo (7 e 30 dias) e no assistente. São 200 conjuntos com sementes fixas, com sonos sobrepostos, por acabar e a atravessar a meia-noite, dias vazios, primeiro registo a meio da semana, as mudanças de hora de 25/10/2026 e 28/03/2027 e a passagem de ano.

- Código antigo (`7a8d2c2`): 42 de 158 verificações passam; 6200 comparações, 5387 diferenças. Parte delas vem de o texto novo ser diferente do antigo e de não haver 30 dias. O número não mede só erros de conta.
- Este ramo: 192 de 192; 6200 comparações, 0 diferenças.
- A prova apanhou um erro meu: a média de sono 7,55 h saía 7,5 em vez de 7,6, por a média ser feita em horas. Passou a ser em milissegundos.

## Erros de propósito

`python3 docs/relatorios/e-erros-numeros.py`: 19 de 19 apanhados. O N4 (dia sempre com 24 horas) teve uma primeira forma que prendia a app num ciclo sem fim. Foi aplicado noutro sítio e é apanhado pela prova independente.

## Compreensão das perguntas

Certas, antes e depois: corpus 96,2 e 97,2; validacao 91,2 e 91,2; validacao2 88,0 e 89,0; validacao3 83,0 e 83,0; validacao4 66,7 e 66,7; validacao5 71,3 e 75,3; final 65,7 e 68,7. As erradas não subiram em nenhum (final 8,3 para 7,7; validacao5 8,7 para 8,0).

Tempo de processador, medido alternando os dois: primeira pergunta 38 para 43 ms, seguintes 0,21 para 0,31 ms. A resposta inteira, com 274 dias de registos, não ficou mais lenta.

## Outros testes corridos

| Ensaio | Resultado |
|---|---|
| voz essencial (300 000 frases) | zero perdidos e zero a mais, nas 5 línguas e nos 3 níveis de ruído |
| respostas, guia, nlu | 662/662, 112/112, 97,2% sem respostas erradas |
| app, registo | 36/36, 77/77 |
| linguas, brasil, lingua-escolha | 621377 textos sem palavras de outra língua, 4976/4976, 56/56 |
| dados, soaqui, adversarial6, adversarial8, dados102e (2 casos) | 106/106, 29/29, 22/22, 11/11, 2/2 |
| conversa, nano, nano-frases, voz, frases, hipoteses | 50/50, 67/67, sem falhas, 56/56, 33/33, 16/16 |

`linguas` apanhou outro erro meu: a frase da última medição ficava em português no ecrã de crescimento em inglês, espanhol e francês. Corrigido, com ensaio (T-09).

## Decisões

1. «Último mês» são os últimos 30 dias; «mês passado» é o mês civil anterior.
2. O sono mais longo conta inteiro, mesmo que venha da véspera.
3. Um dia só com o fim do sono da véspera não entra na média.
4. A próxima toma noutro dia diz «amanhã 09:00»; antes dizia só «09:00».
5. A lista de medidas e as tomas do PDF vão agrupadas por medicamento. O mesmo nome com maiúsculas diferentes é um só.

## Visto de passagem, por fazer

- As iniciais dos dias da semana nos gráficos são portuguesas em todas as línguas (`'DSTQQSS'` em `app.js`). Já era assim.

## Novidades propostas (para quem junta)

- «O PDF, o resumo e a ligação para o pediatra levam toda a medicação, com dose, data e hora, e podes escolher 7 dias, 30 dias ou as datas.»
- «As médias contam só os dias completos com registos, e dizem quantos foram.»
- «O assistente respeita o nome do medicamento e percebe «último mês», «em novembro» ou «últimos 10 dias». Se não perceber, pergunta.»
