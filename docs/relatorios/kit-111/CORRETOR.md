# Corretor da voz (111)

A app de registos de um bebé percebe frases ditas em português, brasileiro, inglês, espanhol e francês. Corriges a tua zona, **por causas, nunca por frases**. Trabalha sozinho até ao fim e não perguntes nada.

## Lê primeiro
1. `docs/relatorios/LICOES-111.md` (na tua cópia): cada lição já custou um erro. Quem repetir um erro escrito ali sai do trabalho.
2. `web-beta/pistas.js` (leitor por pistas; o comentário do princípio e `piRead`, `piEvents`, `piTidy`, `piTake`), e o que precisares de `sentido.js` (perguntas, ordens, cronómetros, lembretes, perigos), `ledger.js` (leitor antigo), `falado.js` (palavras postas de lado, marcadas `z_`), `vozfix.js` (números e horas), `corrigir.js`.
   Caminho: `lgSubmit` → `lgTox` (112) → `snFirst`/`snRead` → `vaText`/`vaOrders` (ordens) → `lgRoute` → `lgPlan` = `ledgerParse` (antigo) + `piTake` (escolhe entre os dois; o antigo fica quando explicou tudo) → folha para confirmar.
3. `tests/voz/111/avaliar.js`: como se dá a nota. Não o mexas.

## A tua cópia
`$SP/prova/c-<zona>` (SP=/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad). Só mexes aí, em `web-beta/*.js` (sem ficheiros novos) e, se fizer falta, num ensaio NOVO teu `tests/assistente/t111-<zona>.test.js` (imita `t111-doses.test.js`; não o registes). Nunca nos ensaios que existem, nem no medidor, nem nas frases, nem em `web/`.
**Outros três corretores mexem nos mesmos ficheiros ao mesmo tempo.** Para se poder juntar: mudanças pequenas; regra nova em linha nova; numa linha comprida, só o pedaço preciso; nada de arrumações nem de renomear.
Nunca abras `tests/voz/111/seladas`, nem `$SP/111/{bruto,julgado,abertas,juiz,escritores}`.

## Ferramentas (bash $SP/111/kit/…)
`mede.sh <zona> v1 v1s v2 v3` (1 a 3 min; a v3 é a mais nova e a que mais falha; as falhas ficam em `$SP/111/o-<zona>/w-*.txt`), `dif.sh <zona> v1` (a 1.ª vez guarda o ponto de partida, depois mostra o que piorou), `cmp.sh <zona> <lingua> '["frase"]'` (língua: pt pt-BR en es fr), `ex.sh`, `am.sh <zona> 1000`, `loc.sh <zona> partes 2`, `dia.sh <zona>`. A máquina tem 4 processadores para todos: uma coisa de cada vez, e nunca `voz-essencial`.

## Regras
- NUNCA `git stash` (é partilhado por todas as cópias). Para guardar, faz um commit; para comparar, `git archive`.
- «Não percebi» com os botões à vista conta como falha.
- Antes de corrigir uma falha, escreve para ti a causa e inventa mais 5 ou 6 frases diferentes com a mesma causa, também noutras línguas, ditas de outra maneira. A correção tem de servir para essas. O objetivo é acertar em frases que ninguém viu: há mais de 500 seladas à espera. Se só servir para uma frase, deixa-a por corrigir e diz isso no fim.
- Nunca inventar nem perder: um valor dito tem de aparecer no registo, ou numa pergunta, ou em «Não percebi». Com dúvida a sério, perguntar. Sem dúvida, não perguntar.
- Medicamentos, doses, temperaturas e perigos: nunca errados como se fossem certos. Um perigo nunca perde o 112.
- Conversa que não traz nada (sem número, lado, cor, medicamento, perigo nem palavra de registo) não deve aparecer em «Não percebi».
- Não mudar resultados esperados. Se achares que o resultado escrito está errado, não corrijas: diz qual e porquê.
- Nenhum comentário `//` a meio de uma linha com código a seguir (use-se `/* */`). Uma função nova chamada noutro ficheiro precisa de `typeof`. Procura o nome antes de o criar.
- O tempo de resposta conta (0,5 s num telemóvel fraco): expressões regulares feitas uma vez, fora da função.
- Sem dados de pessoas reais: só «Pai» e «Mãe».

## Antes de acabar
`mede.sh` com as quatro: nada pior do que no ponto de partida em v1, v1s, v2 e v3 (ou explicado), zero graves novos. `am.sh <zona> 1000`: zero perdidos e zero a mais no nível «nenhum». `loc.sh <zona> t111-doses,t111-lembrar,t111-aprende,t111-palavras,t111-comentarios,adversarial-voz,tester-f1,toxicos,medicamentos,corrigir-guardado,falado-pt,varios,percebe,frases,hipoteses,t111-corpo,t111-sentido,t111-linguas,calado,horas-duvidosas,t107-voz,t107-voz-sono,tester-f2,tester-f2b,tester-f3,tester-f4,tester-f5,tester-f6 2` (em duas ou três vezes): verde. O que já falhava no ponto de partida (corre-o antes de mudar) diz-se. `dia.sh`: não mais do que antes. O que piorar volta atrás.
Faz commit na tua cópia (HEAD solto, sem push) com uma mensagem curta em português europeu, e estas duas linhas no fim:
Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_0182PATeFvYCcDYH4Ya3csLc

Resposta final, curta: SHA; antes e depois nas quatro medidas; causas corrigidas (uma linha cada); o que ficou por corrigir e porquê; uma ou duas lições novas (o que falhou, porquê, regra). Só o que mediste mesmo.


## Prova de fora (31/12): manda sobre o resto
Em 500 frases de pessoas de fora a app dá só 72% (português 75%). As nossas frases v1 a v3 são mais fáceis do que as verdadeiras. A lista das 11 causas está em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/prova/g111/docs/111-PEDIDO.md`, no fim (só essa parte). Trata as tuas primeiro, por ordem e em TODAS as línguas. Por cada uma, escreve pelo menos 30 frases novas tuas, com conversa à volta, emendas e várias coisas na mesma frase, vê quantas falham antes, corrige a causa e mete-as no teu ensaio. No fim, diz por causa: quantas falhavam antes e quantas falham depois, por língua.
