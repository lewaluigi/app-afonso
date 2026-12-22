# Voz em português: sexto tester, às cegas

O tester escreveu as frases antes de correr a app e sem ver o código nem os meus conjuntos. SHA-1 das 200 frases, guardado antes da primeira execução: `70a5eff1b5f7f1f3b6e1463ee4886456355ef886`. As tabelas são as que a ferramenta lhe deu, sem edições minhas. A «101» é a voz que está hoje no live.

## 200 frases, versão 105, primeira vez

Comando: `node tests/voz/falado.js --raiz /home/testes/f6-voz/web-beta --conjunto ../f6-voz-aux/cegas.txt --relatorio ../f6-voz-aux/cegas-105.md --json ../f6-voz-aux/cegas-105.json` · 2026-12-22 09:23 UTC · versão 105 · conjunto cegas.txt

| Medida | Valor |
|---|---|
| Frases | 200 |
| Registos esperados | 182 |
| Palavras de registo (p) | 578 |
| Palavras de registo por usar | 24 (4,2%) |
| Frases em que tudo saiu certo | 153 (76,5%) |
| Registos perdidos | 4 |
| Registos a mais | 12 |
| Valores inventados | 4 |
| Horas erradas sem aviso | 3 |
| Partes «Não percebi» | 19 |
| Conversa sem registo que deu um registo | 5 de 51 |

## As mesmas 200 frases, voz da 101

Comando: `node tests/voz/falado.js --raiz /home/testes/live/v101/web --conjunto ../f6-voz-aux/cegas.txt --relatorio ../f6-voz-aux/cegas-101.md --json ../f6-voz-aux/cegas-101.json` · 2026-12-22 09:23 UTC · versão 101 · conjunto cegas.txt

| Medida | Valor |
|---|---|
| Frases | 200 |
| Registos esperados | 182 |
| Palavras de registo (p) | 578 |
| Palavras de registo por usar | 53 (9,2%) |
| Frases em que tudo saiu certo | 100 (50,0%) |
| Registos perdidos | 4 |
| Registos a mais | 28 |
| Valores inventados | 4 |
| Horas erradas sem aviso | 6 |
| Partes «Não percebi» | 42 |
| Conversa sem registo que deu um registo | 20 de 51 |

## O relatório dele, sem edições

# Voz pt-PT, tester f6: 105 contra 101 (22/12/2026)

**Veredicto: 105 no live: sim, com reservas.** É muito melhor no geral, mas cala por completo duas formas de falar do dia a dia que a 101 mostrava (uma é de medicamento). Convém corrigir as falhas 1 e 2 antes de publicar.

## Medidas

| Conjunto | 105 | 101 |
|---|---|---|
| 200 frases às cegas, à primeira | 153 (76,5%) | 100 (50,0%) |
| Idem, 6 esperados meus corrigidos | 158 (79,0%) | 101 (50,5%) |
| Idem, lidas como ditado (caminho do microfone) | 158 (79,0%) | 104 (52,0%) |
| Só as 149 com registo (corrigido) | 127 (85,2%) | 90 (60,4%) |
| Só as 51 de conversa: nada mostrado | 31 (60,8%) | 11 (21,6%) |
| Conversa que deu registo inventado | 5 de 51 | 20 de 51 |
| Palavras de registo por usar | 24 de 578 (4,2%) | 53 de 578 (9,2%) |
| Horas erradas sem aviso | 3 | 6 |
| 3921 frases simples por tabela | 3851 (98,2%) | 3260 (83,1%) |
| 1368 pares de ações | 1134 (82,9%) | 907 (66,3%) |

Na tabela, nenhuma frase é pior na 105. Nos pares, uma é (falha 6). Dos 234 pares errados na 105, 228 são só o «já está tudo» que pus no fim e que aparece em «Não percebi», igual nas duas.

Cegas: SHA-1 e data em `cegas.sha1`, gravados antes da primeira execução e do código. Correções e razões em `corrigir.js`: três durações totais que eu não tinha posto (FORMATO.md), a dose «um supositório», «comeu a fruta» como segundo registo e «arrotou» como nota.

Comandos (na pasta f6-voz-aux):

    node /home/testes/f6-voz/tests/voz/falado.js --raiz <web-beta ou live/v101/web> --conjunto cegas.txt --relatorio cegas-<v>.md --json cegas-<v>.json
    node tabela.js tabela.txt ; ./dois.sh tabela
    node pares.js ; ./dois.sh pares
    node sonda.js atq1.txt            (as duas versões lado a lado; TALK=1 = caminho do microfone)
    node ui.js --raiz <pasta> <nome>  (microfone simulado até à folha de confirmação)

As frases atq1, atq2, atq3 e gen (402) foram escritas depois, as três últimas já com o código lido e para o atacar: não servem para percentagens.

## Pior na 105 do que na 101

Hora de agora: 17:40. As principais foram repetidas no caminho do microfone (`saida-chave-ditado.out`). As marcadas UI foram até à folha de confirmação (`saida-ui-105.out`, `ui105-0.png`, `ui105-1.png`).

1. **Medicamento ou leite dado depois de um conselho, calado (UI).** «mamou às duas, a médica disse para tomar ben-u-ron e já lhe dei 3 ml às três»: 105 mostra só o peito; a frase ouvida aparece toda pintada como se fosse desse registo. Devia dar ben-u-ron 3 ml às 15:00. A 101 mostrava «Biberão 3 ml» e o ben-u-ron: errado, mas à vista. O mesmo com paracetamol, brufen, xarope, soro, banho e «a pediatra disse para dar biberão e já lhe dei 90 às três». Com «e eu dei 3 ml» sai certo.
   Causa: `web-beta/falado.js:104`, a condição de paragem aceita «já dei» mas não «já lhe dei». Numa cópia com «lhe» acrescentado o silêncio acaba, mas a frase do ben-u-ron sai como biberão de 3 ml: falta também ligar a dose ao medicamento.
2. **Mamada calada quando a duração vem antes (UI).** «fez cocó às duas e a mãe esteve meia hora a dar de mamar da esquerda»: 105 mostra só a fralda. Devia dar também peito, esquerda, 30 min; a 101 dava. Também «a mãe esteve dez minutos a dar de mamar às três», «a mãe ficou meia hora a dar de mamar», «estive meia hora a dar de mamar» e «a avó esteve meia hora com ele ao colo a dormir»: nada.
   Causa: `falado.js:152` e `:153`, a exceção «a dar» só vale logo a seguir ao verbo.
3. **Lado dito pela negativa, calado.** «fez xixi às duas, não mamou da esquerda, só da direita»: só a fralda. Devia dar peito à direita (a 101 dava peito, dois lados).
4. **Outras partes caladas.** «mamou da esquerda às duas e a roupa ficou cheia de cocó»: perde o cocó. «acordei às quatro e ele estava a dormir»: nada. «a sopa acabou à uma»: nada (frase ambígua). «vai mamar agora», «vai tomar banho agora», «vai comer a sopa agora»: nada, enquanto «vai agora dormir a sesta» regista.
5. **Frase tomada por pergunta, sem registo.** «vou mudar a fralda porque fez cocó», «vou dar-lhe banho porque fez cocó até às costas», «não me posso esquecer de apontar que fez cocó às três», «dormi mal porque ele acordou às três e às cinco para mamar». A 101 registava pelo menos uma parte.
6. **Comida depois de vomitar.** «vomitou e comeu a sopa»: 105 pergunta «Mama, biberão ou sólidos?» em vez de sopa. «bolsou e tomou o biberão»: biberão em «Não percebi». A 101 acertava. Causa provável, não isolada: `falado.js:125`, que cala o que vem depois de vomitou.
7. **Hora errada sem aviso.** «levantei-me às três, ele tinha a fralda cheia»: fralda às 17:40, a 101 punha 15:00. «deitei-me às quatro e ele também adormeceu»: 17:40, a 101 propunha 16:00. «acordei às três com ele a chorar e dei-lhe mama»: mama às 17:40, sem a hora 15:00 em lado nenhum (a 101 mostrava «acordou» às 15:00 a amarelo).
8. **Registos inventados novos (UI).** «a gata dorme na cama dele», «o pai dorme no sofá», «dorme bem meu amor»: sono a decorrer (sem outro sono aberto; com um aberto, a gata dá uma nota). «já tomaste banho» e «tomaste o brufen»: juntam um sólido «tomate».

## Erradas nas duas versões (não são regressão)

- Segundo registo perdido, só com a hora do primeiro a amarelo: «dei mama às cinco e vinte e às seis e um quarto», «bebeu 60 de leite materno e depois mais 40», «bebeu 90 às duas e 120 às quatro», «bebeu dois biberões, um à uma de 120 e outro às três de 100», «duas fraldas de xixi, uma às duas e outra às três».
- «costuma beber 150 mas hoje bebeu 90»: 150 ml. Devia ser 90.
- «fiz um biberão de duzentos e dez e ele só bebeu cento e cinquenta»: dois biberões, 210 e 150.
- «vinte e uma e quinze, biberão, duzentos»: 21 ml.
- «brufen às nove da noite, dois ml e meio»: dose 2 ml, nome «Brufen meio». Devia ser 2,5 ml, e não há aviso.
- «mamou das duas mamas, dez minutos na esquerda e cinco na direita»: 5 e 5. A 105 põe só a hora a amarelo.
- «hã, cocó, foi, foi à uma e meia» e «fez xixi no banho às oito e meia»: fralda à hora de agora.

## Casos especiais para frases de teste

Não encontrei nenhuma regra feita para uma frase inteira (procurei em falado.js e nas linhas novas de ledger, vozfix, nlu e lexico sequências de três ou mais palavras presentes em falado-pt, adversarial-voz, regressao e reais; em falado.js também selado-7 e selado-8). Há listas de nomes que cobrem os exemplos dos testes e não os vizinhos: «a cunhada fez xixi» cala, «a enteada» e «a porteira» dão fralda; «trouxemos três pacotes de fraldas» cala, «recebemos» e «chegaram» dão fralda; «a batata pesa cem gramas» cala, «a beringela» não. É alcance limitado, não batota: nas cegas a 105 acerta 79%, perto dos 80,7% do conjunto dela.

## Dados pessoais em «Palavras não percebidas»

`node nomes.js`: 40 frases, 11 deixam algo pessoal na lista. A maioria dos nomes não fica.
- Nome, apelido ou terra: «mamou dez minutos obrigada iolanda», «o apelido é bettencourt», «fui ao pingo doce de massamá», «avenida fontes pereira de melo» (fica «avenida fontes»), «creche os patinhos».
- Segredos: «a password é girassol», «o wifi é casaverde».
- Saúde e vida dos pais: «tenho hepatite», «sou seropositiva», «estou grávida», «divorciei-me».
A lista fica no telemóvel e só sai com Copiar, e a folha pede para a ler antes de a enviar.

## Não verificado

Telemóvel real e reconhecimento real; Gemini Nano e Vosk; outras línguas; conversas longas (ponto 5 da tarefa); várias hipóteses do motor; bateria completa.
