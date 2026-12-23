# Verificador independente da 104

Verificado: `prep-104` (02340ba) contra a 103 (9096195), a 102 (`web/`) e a 101 (6c48a05). Chromium, Europe/Lisbon, relógio fixo, rede externa bloqueada, ensaios escritos de raiz. A app não foi alterada.

## Veredicto: REPROVADA para publicar nos testes

Três razões, cada uma suficiente:

1. **D1 (regressão da 104)**: um registo novo, escrito numa frase normal, é lido como correção, e o botão principal substitui o registo anterior. Perde-se uma toma e a dose de um medicamento passa para outro.
2. **D2 (já existia)**: «1,25 ml» é guardado como «25 ml», 20 vezes a dose, sem aviso.
3. **D3 (T-03 incompleto)**: «Quando foi o último xarope da tosse?» responde com o Paracetamol, com a hora e a dose dele.

As médias, os períodos, os documentos e os dados passaram.

## Defeitos por gravidade

### Gravidade 1

**D1. Registos novos viram correções do registo anterior** (`corrigir.js`, `scRead`, `scFind`; chamado em `ledger.js:1760` e `:1777`). Regressão.
Passos: ter um só registo, escrever a frase na barra, Enter, tocar no botão principal, recarregar.

| Frase | Antes | 103 | 104 |
|---|---|---|---|
| en «Had 120 ml at 1pm» | biberão 90 ml das 19:30 da véspera | ficam os dois | **só 13:00 120 ml**: o de ontem desapareceu |
| en «Had 2.5 ml of Calpol at 2pm» | Brufen 2 ml 12:30 | ficam os dois | **só Calpol 2.5 ml 14:00**: a toma de Brufen desapareceu |
| pt «O último ben-u-ron foi às 14h» | Brufen 2 ml 12:30 | cria outro registo (nome mau: «Último Ben-u-ron»), o Brufen fica | **só Ben-u-ron 2 ml 14:00**: a dose do Brufen passou para o Ben-u-ron |

Há folha de confirmação («Antes/Depois») e «É um registo novo», mas o botão principal é «Corrigir». Também: «Had a poo at 2», «Teve cocó às 14h», «Foi 2,5 ml de ben-u-ron às 14h», «The last feed was at 1», «La dernière tétée était à 13h», «El último Apiretal fue a las 2». A 103 registava bem quase todas. Causas: `had`, `teve`, `tuvo`, `avait` contam como sinal de correção; a procura vai até 7 dias quando a frase nomeia o tipo e 24 horas quando não nomeia; um medicamento nomeado que não existe cai na lista de todos os medicamentos.
Nas unidades imperiais, «Had 4 oz at 3pm» propõe só mudar a hora do biberão anterior e ignora as 4 oz.

**D2. Dose com duas casas decimais perde a parte inteira.** Igual na 101, na 102 (live) e na 103, nas cinco línguas.
Caso mínimo: «Dei 1,25 ml de paracetamol às 14h», Enter, Guardar: fica `Paracetamol 25 ml`. «3,75 ml» fica 75 ml, «7,25 ml» fica 25 ml, «0,25 ml» fica 25 ml (este só na 101 e na 102). «1,5 ml» e «2,5 ml» ficam certos. A folha mostra «25 ml» sem aviso. Causa: o padrão `dose` em `ledger.js:31`, `:58`, `:85` e `:112` só aceita uma casa decimal (`p\d`), e por isso apanha apenas «25 ml». A função nova de corrigir faz o mesmo a um registo certo: «corrige paracetamol 1,25 ml» muda 2 ml para 25 ml.

**D3. A pergunta por um medicamento responde com outro.** Paracetamol 2 ml às 09:41 e «Xarope da tosse» 5 ml às 07:13:
- «Quando foi o último xarope da tosse?» → «Última toma: Paracetamol há 49m, Às 09:41, Dose: 2 ml». Acontece também com o xarope configurado nas Definições, e com o nome que a própria app grava («Xarope tosse»).
- O mesmo com registos chamados «Xarope», «Gotas», «Eye» (de «eye drops»), «Syrup», «Drops», «Nariz».
- «Quantas vezes dei xarope da tosse este mês?» → 2, com o Paracetamol somado.
- Só com Paracetamol hoje, «Já dei Neo-Sinefrina hoje?» → «Paracetamol: dada hoje às 09:41. **Sim**». Igual com D3, pomada, xarope, gotas, supositório.

Causa: `nluMedAsk` (`nlu.js:266` e `:278`) deita fora nomes feitos de palavras comuns ou que o vocabulário conhece, e a pergunta passa a ser sobre todos. A resposta diz o nome do outro medicamento, mas não diz que não respondeu ao pedido. Em 1022 perguntas (73 nomes, 5 línguas): 963 certas, 44 com outro medicamento, 15 sem resposta. Num ensaio mais curto com 26 frases, a 103 falhou mais do que a 104.

**D4. Apagar por texto propõe o registo errado** (função nova). Pede sempre confirmação e mostra o registo; confirmado, apaga-o.
- «apaga o último ben-u-ron», só com Brufen: propõe apagar o Brufen. Igual «delete the last calpol», «borra el último dalsy», «supprime le dernier doliprane».
- «apaga o último ferro», «apaga o último sono»: propõe a fralda de xixi.
- «apaga o último cocó»: propõe a fralda só de xixi, havendo uma de cocó.
- «apaga o biberão das 5», com biberões às 05:00 e 08:10: propõe o das 08:10. «engano, o biberão das 5 foi 100 ml» muda o das 08:08.
- fr «Enlevé la tétine et il s'est endormi», «Enlevé la couche, caca»; es «Quita el pañal, tenía caca»; pt «Tira a fralda, tinha cocó»: a 103 registava o sono ou a fralda; a 104 propõe apagar o registo anterior.

### Gravidade 2

- **D5.** «corrige o paracetamol para 2,5 ml», medicamento não configurado: o nome passa a «Paracetamol para». «corrige a dose para 3 ml»: o Brufen passa a chamar-se «Para». Com o medicamento configurado, o nome fica certo.
- **D6.** «Foram 10 minutos à direita», «Had 10 minutes on the left», «Wait 10 minutes»: propõe mudar o nome do último medicamento para «Minutos direita», «Minutes left», «Minutes». A 103 dizia que não percebia.
- **D7.** Doses em mg perdem-se: «Dei 250 mg de paracetamol às 14h» fica «Mg paracetamol», sem dose. Já existia.
- **D8.** «Dei dois ml e meio de paracetamol às 14h» cria um biberão de 2 ml e «Meio paracetamol». Já existia.
- **D9.** «Dei 5 ml de amoxicilina às 14h» fica um biberão de 5 ml; igual com Aero-OM. Já existia.
- **D10.** Uma saqueta de um medicamento que a app não conhece fica em nota, sem medicamento nem dose («Dei uma saqueta de Smecta», «de amoxicilina»). Já existia.

### Gravidade 3

- es «Le di medio supositorio a las 13h»: o nome do medicamento fica a frase inteira.
- «Engano da avó, bebeu 90 às 14h»: «Não sei qual registo corrigir»; a 103 registava. Há «É um registo novo».

## O que foi pedido, ponto por ponto

**1. Doses e medicamentos: falhou** (D1 a D10). O que passou: PDF, resumo e ligação com 1, 60 e 900 tomas, 7, 30 e 90 dias, 5 línguas, doses em ml, gotas, saquetas, mg, sem dose e muito compridas. 27 393 verificações; 25 diferenças, todas no PDF e com a dose mais comprida. Um segundo ensaio com 200 doses compridas mostrou-as todas inteiras: atribuo as 25 ao texto do rodapé entre duas páginas, na minha comparação. Nas unidades imperiais a dose de um medicamento não é convertida. Em 387 frases com dose, 227 ficaram certas na 104 e 149 na 103; nenhuma piorou (este ensaio usa a leitura da frase, sem a função de corrigir). Nenhuma das 73 frases de corrigir ou apagar mudou dados antes da confirmação.

**2. Períodos e médias: passou.** Cálculo próprio, escrito antes de abrir `periodos.js`: 270 conjuntos, 32 027 comparações, 0 diferenças, em ecrã, PDF, resumo e assistente. Inclui 0, 1, 3, 7, 14 e 90 dias, sonos sobrepostos e a decorrer, dias vazios, as duas mudanças da hora e a passagem de ano. Numa primeira corrida de 18 conjuntos houve 14 diferenças, todas do meu ensaio (arredondar em vez de cortar os minutos, e o formato «10m»); corrigi o ensaio, não a regra.

**3. Dados: passou.** 101, 102 e 103, cada uma para a 104, de volta à 102 e outra vez à 104, com cerca de 1540 registos de todos os tipos: 0 em falta, 0 mudados, 0 erros. Inclui registos feitos na 104 (com perímetro cefálico) e na 102 pelo meio. O formato não mudou.

**4. Frases nas cinco línguas: falhou.** 496 frases, 148 com leitura diferente entre a 103 e a 104. As diferenças más são as de D1, D4 e D6. Melhoraram: água deixou de ser leite, «menos um quarto», «não fez cocó», «anoche», «adormeceu e acordou», várias fraldas numa frase. Parte das frases foi escolhida para atacar a função nova: a proporção não mede o uso normal.

**5. As cinco linhas mais arriscadas**

| Linha | O que tentei | Resultado |
|---|---|---|
| `ledger.js:1760`, `scOpen` antes de tudo | 496 frases contra a 103 | partiu: D1, D4 |
| `corrigir.js:127` (e `:121`, `:133`, `:139`), `cop` com `had`, `teve`, `tuvo`, `avait` | registos novos com esses verbos | partiu: D1 |
| `corrigir.js:250`, `pool = meds.length ? meds : named` | medicamento que não existe | partiu: D1, D4 |
| `nlu.js:278`, nomes ignorados em `nluMedAsk` | 73 nomes, com e sem registos | partiu: D3 |
| `periodos.js`, `pdUnion` e `pdMean` | 270 conjuntos aleatórios | aguentou |

## Não testado

- Android real, APK, microfone, Gemini Nano, conversa longa contínua.
- Sincronização entre dois telemóveis, correção por texto com outro telemóvel a editar, cópias cifradas.
- O servidor da ligação do pediatra: verifiquei o texto enviado, não o envio nem a página que o abre.
- Aspeto visual, letra grande, tema escuro.
- As médias foram comparadas só em português.
- T-06 a T-25 não foram repetidos um a um; não corri os testes do projeto.
