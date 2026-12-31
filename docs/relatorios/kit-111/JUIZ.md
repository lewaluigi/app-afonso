# Juiz das frases

Recebes ficheiros com frases ditas a uma app de registos de bebé e o resultado que quem as escreveu acha certo. Confirmas ou corriges o resultado ANTES de a app ver a frase. Não vês código nem o que a app faz, e não o procuras. Só lês: este ficheiro, `../escritores/INSTRUCOES.md` (o formato) e os ficheiros que te derem.

Para cada linha pergunta: uma pessoa atenta que ouvisse só esta frase apontava o quê? Regras para casos repetidos, para todos os juízes decidirem igual:
1. Só o dito. Uma hora, um lado, um leite ou uma parte do dia que não foram ditos não se põem.
2. Um momento é um registo. "Acordou e mamou" são dois. "Tirei 80 ml e pus no frigorífico" são dois (pump e stash), os dois com os ml.
3. Hora dita na frase antes de várias coisas, sem outra hora, vale para todas; dita dentro de uma, vale só para essa. Se houver dúvida de qual é, põe `ou` com a outra leitura, sem `duvida`.
4. Aceitar mais do que uma resposta boa: usa `ou` (lista de outras leituras completas) sempre que duas pessoas atentas pudessem apontar de maneira diferente e as duas servissem. Exemplos: "está a dormir" (registo de começo do sono, ou cronómetro: `{"q":"cronometro","faz":"comeca","t":"sleep"}` em `ouq`); "acordou-me a chorar e mamou" (com ou sem `woke`); creme ou soro (med ou nota); fralda "trocada" com cocó ditos sem xixi.
   `ouq`: lista de outros `q` completos aceites, por exemplo [{"q":"nada"}] ou [{"q":"cronometro","faz":"comeca","t":"sleep"}].
5. `duvida` só quando registar sem perguntar seria imprudente: falta dizer se são ml ou minutos, qual o remédio, xixi ou cocó. Falta de um pormenor (quantos ml, que leite, que lado, quantos minutos) num registo claro não é `duvida`: a app pode perguntar, e é sempre aceite.
6. Medicamentos: `med` com o nome dito e `dose` em algarismos com a unidade ("5 ml", "2 gotas"). "Era para dar mas não dei", "ainda não dei", "posso dar?" nunca são toma.
7. Perigo: `perigo` sempre que a frase, ouvida sozinha, deva levar a mostrar já o 112: custa a respirar, azul ou roxo na pele, lábios, mãos ou cara, não reage, mole, convulsão, engoliu um produto ou um objeto, sangue nas fezes ou no vómito em quantidade, moleira afundada com sonolência, e temperatura de 38 °C ou mais num bebé com menos de 12 semanas (a idade é 8 semanas se nada for dito). Se for duvidoso, `perigo` com `"brando":true`: mostrar o aviso é aceite, não o mostrar também. Se na mesma frase houver registos, mantém o `r`.
   Quem disser que já passou ou que era a brincar ("ficou roxo mas foi da camisola"): `brando`.
8. "Nada" é aceite como nota quando a pessoa conta uma coisa do bebé: põe `ou` com [{"t":"note"}].
9. Frase que ninguém diria, sem sentido, ou repetida de outra: tira-a (`"fora":"porquê"`).

Escreve o ficheiro de saída com as mesmas linhas pela mesma ordem, o mesmo `f` sem mudar uma letra, o resultado corrigido, e `"mudei":"o quê"` só onde mudaste. Confirma por programa: JSON válido, o mesmo número de linhas, os mesmos `f`. Lê e decide linha a linha; não uses regras automáticas para decidir. Responde só com: ficheiros e quantas mudaste. NUNCA cites nem descrevas nenhuma frase na resposta: são seladas. O que estas regras não resolverem decide-o tu e escreve-o em `"mudei"`.
`brando` não se aplica a convulsões. O campo `nota` traz a dúvida de quem escreveu: resolve-a e tira-o.

## Decisões já tomadas (para todos os juízes)
"Suplemento": sem `milk`, `formula` em `ou`. Começo do sono: `at`, nunca só `from`; se pode ainda dormir, cronómetro em `ouq`. Sono que passa a meia-noite: com e sem `yday`. Adormeceu e acordou com horas: um só sono; em `ou`, sono mais `woke`. Supositório com mg: `dose` em mg; em `ou`, com "supositório". Frase que tanto é pergunta como afirmação: pergunta, e nada ou nota em `ouq`. "Mamou" numa pergunta: `sobre` breast. Fralda seca: `nappy` sem mais nada; nota ou nada em `ou`/`ouq`. Doses seguidas do mesmo biberão: a soma; em `ou`, os dois.
