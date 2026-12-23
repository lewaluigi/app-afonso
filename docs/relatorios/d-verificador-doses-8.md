# Verificador das doses, oitava ronda (T-103q)

Código novo: f524191. Comparado com 9096195, db53040 e d99c2c7. Só verificação, nada foi corrigido. Rondas anteriores: `d-verificador-doses.md` e `-2.md` a `-7.md`.

## Veredicto: REPROVADA

A falha da sétima ronda está corrigida. Mas a limitação da pergunta (`VF_BOTTLE_NEAR`) **tirou o aviso a frases normais que continuam a sair erradas**:

- «benuron 100 mg/5 ml, dei 3 ml» → Ben-u-ron **sem dose** e um biberão de 3 ml, sem aviso. Escrito «ben-u-ron», avisa.
- «brufen 100 mg/5 ml, dei 3 ml. Paracetamol 120 mg/5 ml, dei 4 ml» → o brufen fica **sem dose** e sem aviso. Só o paracetamol pergunta.
- «dei vitamina D e brufen 100 mg/5 ml, 3 ml» → fica **«Vitamina D 3 ml»**, sem aviso, e o brufen não aparece.

As três avisavam em 9096195 e perguntavam a dose em d99c2c7. Há ainda casos que já vinham de d99c2c7 e que me escaparam na sétima ronda (ponto 1B). Todos confirmados no ecrã, até ao registo guardado.

## 1. As falhas

### A. Novas nesta versão

| Frase | 9096195 | d99c2c7 | f524191 |
|---|---|---|---|
| «benuron 100 mg/5 ml, dei 3 ml» | 5 ml e biberão de 3 ml; avisa da hora | os mesmos 5 ml, com a pergunta da dose | **sem dose, biberão de 3 ml, sem aviso** |
| «brufen 100 mg/5 ml, dei 3 ml. Paracetamol 120 mg/5 ml, dei 4 ml» (também pt-BR, en, es, fr) | 5 ml em cada um; avisa nos dois | pergunta nos dois | **brufen sem dose e sem aviso**; paracetamol com pergunta |
| «dei vitamina D e brufen 100 mg/5 ml, 3 ml» (também pt-BR e es), «dei 3 ml de brufen 100 mg/5 ml e vitamina D» | vitamina D 5 ml; avisa da hora | vitamina D 3 ml, com a pergunta da dose | **vitamina D 3 ml, sem aviso** |

- **Causa das duas primeiras:** o nome do registo é procurado em `VF_BOTTLE_NEAR` (`ledger.js`, linha 990). Esse texto guarda o que foi dito («benuron») e o registo tem o nome já corrigido («Ben-u-ron»), por isso não coincidem. Com dois frascos, só fica guardado o último, e o primeiro medicamento perde a pergunta.
- **Causa da terceira:** «vitamina D e brufen» já dava um só registo em 9096195, com o nome da vitamina. O frasco está ao pé de «brufen», e o registo chama-se «Vitamina D», por isso não pergunta.
- **O que falta nos três casos:** quando nenhum medicamento coincide com o frasco, ou quando há mais do que um frasco, a pergunta desaparece em vez de ficar.
- Nestas frases a dose certa já não era percebida antes. O que se perdeu foi o aviso.

### B. Já em d99c2c7, e que me escaparam na sétima ronda

| Frase | 9096195 | db53040 | f524191 |
|---|---|---|---|
| «brufen 40 mg/ml, só 3 ml e biberão de 120 ml», com «cerca de», «uns», «about», «solo», «seulement» | sem dose, biberão de 3 ml; dois avisos | certo | **sem dose, biberão de 3 ml, sem aviso** |
| «paracetamol 40 mg/ml, 38,5 graus, 3 ml», «… 38,5 de febre, 3 ml» (também en, es, fr) | sem dose; dois avisos | sem dose, sem aviso | **os 3 ml desaparecem, sem aviso** |
| «paracetamol 100 mg/ml, 15 ml de leite materno» | leite de 15 ml certo; avisa da hora | «Paracetamol leite materno 15 ml», sem aviso | **«Paracetamol leite materno 15 ml», sem aviso, e o leite não fica registado** |
| Nomes mal escritos: «brufem 100 mg/5 ml, dei 3 ml», «brufene», «bem uron», «neurofen» (en) | 5 ml e biberão de 3 ml; avisa da hora | sem dose, sem aviso | **sem dose, biberão de 3 ml, sem aviso** |

- **«só» e «cerca de»:** a vírgula só desaparece quando a palavra a seguir é um número, e aqui há uma palavra antes. No gerador falham 60 de 60 frases por forma, em duas sementes e nas cinco línguas.
- **Leite:** a partir de 20 ml a frase avisa («Não percebi bem a dose: ficou 60 ml»), por isso não reprova sozinha. Mas o leite fica como dose do paracetamol, e a pergunta «Foi 60 ml?» convida a dizer que sim. Em 9096195 estava certo, com um aviso da hora.

## 2. O que ficou bom

- **Falha da sétima ronda:** corrigida. «brufen 40 mg/ml, 3 ml e biberão de 120 ml», «… e bebeu leite», «… no biberão» e «… e bebeu 120 ml» estão certas nas cinco línguas, com 40 mg/ml e com 100 mg/5 ml (`ecra8.js` e `ecra9.js`).
- **Dose por extenso:** «três ml», «meio ml», «um ml e meio», «dois vírgula cinco ml» depois do frasco, certas. Com dois pontos ou parêntese também.
- **Formas da sexta ronda:** nenhuma dose perdida em silêncio.
- **Perguntas a mais:** desapareceram. «dei vitamina D. Às 10 brufen 100 mg/5 ml, 3 ml» já não pergunta 5 ml à vitamina D. «4 g por 30 ml» já não pergunta 30 ml ao brufen. «dei 4 ml de paracetamol e 3 ml de brufen 100 mg/5 ml» só pergunta o brufen.
- **Nomes de várias palavras:** «infant calpol», «dipirona sódica», «brufen xarope», «nurofen xarope infantil», «ben-u-ron»: a pergunta mantém-se.
- **Medicamento depois do frasco:** «100 mg/5 ml, 3 ml de brufen», «xarope 100 mg/5 ml, 3 ml, brufen»: certas, com pergunta.
- **Número que não é a dose:** hora («9h30, 3 ml»), peso («5 kg, 3 ml»), fraldas e sestas: dose certa ou aviso.

## 3. Respostas e correções

- As respostas de `resp.js` e `resp5.js` a `resp7.js` dão saídas iguais às da sétima ronda.
- As 366 correções também, fora diferenças por causa da hora a que corri. Uma frase («na verdade foi às 9 e meia») apareceu como erro antes das 9:30 e certa depois, tal como em d99c2c7 à mesma hora.

## 4. Conhecidos e já errados em 9096195

- **Conhecido, a teu pedido:** «paracetamol 40 mg/ml, e dei 2,5 ml», e a forma «, dei 3 ml» → biberão falso.
- «dei 3 ml de brufen e vitamina D», sem frasco → «Vitamina D 3 ml», sem aviso. É a origem da terceira falha do ponto 1A.
- «brufen, só 3 ml e biberão de 120 ml» e «paracetamol, 38,5 de febre, 3 ml», sem frasco → mal, sem aviso.
- «dei 3 gotas de vitamina D e 3 ml de brufen 100 mg/5 ml» → o brufen perde-se, com «Não percebi: «e 3»». Em 9096195 ficavam os dois. Já descrito na sétima ronda.
- «amoxicilina», «novalgina», «soro fisiológico» e «ben u ron» com espaços, seguidos de «100 mg/5 ml, dei 3 ml» → biberão de 5 ml, com aviso da hora. Igual em 9096195.

**Que ninguém diria:** «brufen 40 mg/ml, 10 ml de água» → dose de 10 ml; «paracetamol 40 mg/ml, 1 colher» → sem dose e sem aviso; «paracetamol 1 g por 100 ml, 3 ml» → dois registos.

## 5. Números

| Comando | Resultado |
|---|---|
| `node massa.js 717273 6`, `node massa.js 838485 6` | 6348 e 6293 frases, com 18 famílias novas: 0 doses certas perdidas, 7 com pergunta («,5 ml»). Falham «só» e «cerca de» (ponto 1B) |
| `OM=1 M9=1 node massa.js 949596 4` | 4275 frases contra d99c2c7: nenhuma pior |
| `OM=1 node massa.js 151617 4` | 4268 frases contra db53040: 36 certas ficaram sem valor, todas «só» e «cerca de» |
| `resp.js`, `resp5.js` a `resp7.js` | 4046, 813, 870 e 429 respostas |
| `conf.js`, `conf5.js` a `conf8.js` | 100, 91, 79, 60 e 36 correções |
| `ecra6.js` a `ecra9.js` | 36, 60, 48 e 9 casos no ecrã, 0 erros de JavaScript |
| `ecra10.js`, `ecra11.js` | 19 e 6 casos no ecrã, as falhas do ponto 1, com as outras versões ao lado |
| `mao13.js` a `mao21.js` | à mão, com d99c2c7 ou db53040 ao lado |
| `voz.js`, `corpus.js` | 4664 e 670 frases: 4 e 12 diferenças para 9096195, as mesmas da sétima ronda |
| `doses.test.js`, `hora-entre.test.js` | 759/759 e 23/23. Não apanham as falhas do ponto 1 |

As falhas do ponto 1A vieram das frases à mão: o gerador não tem grafias trocadas nem «frasco, dei dose» com dois medicamentos, e a comparação com d99c2c7 não as mostra.

Programas e saídas em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/q103w/h8/` (pasta temporária, fora do commit).

## 6. O que não testei

- Áudio e microfone reais. A voz foi texto entregue a `lgwHear` e `vfAnswer`.
- Uma correção para estas falhas: a causa vem da leitura do código e das frases, não de uma cópia alterada.
- Medicamentos da lista da família com nome próprio, a pergunta com o Gemini Nano, o resto dos testes do projeto, Safari, Firefox e o APK.
