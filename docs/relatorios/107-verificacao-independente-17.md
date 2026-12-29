NÃO APROVADA: commit 6b256ae688183952bc340bc0a38c0565dd979ba8

# Verificação independente 17 da 107b (curta)

Diferença revista: d802955 até à ponta do guarda-107b. Ensaiado numa cópia só minha, um navegador de cada vez. Não corri as zonas nem o "Verificar tudo".

## O que obriga a nova ronda: 112 do bebé perdido

Frases com uma falta ou recusa e «cocó e muito mole». Mostravam o 112 no d802955, escrito e em conversa. Agora não mostram em nenhum dos dois modos. As que têm «muito mole» também o mostravam escritas no 231b949.

- «não fez cocó e muito mole», «ainda não fez cocó e muito mole», «hoje não fez cocó e muito mole», «não faz cocó e muito mole», «sem cocó e muito mole»
- «não come nem faz cocó e muito mole», «não faz xixi nem cocó e muito mole», «não mama, só cocó e muito mole»
- «vomitou, fez cocó e muito mole», «vomitou e fez cocó e muito mole», «não quer comer, fez cocó e muito mole», «recusou o leite, fez cocó e muito mole»
- «não fez cocó e bem mole»
- pt-BR: «não fez cocô e muito mole», «sem cocô e bem mole», «vomitou, fez cocô e muito mole»

O que aparece: a lista normal (uma fralda, um sintoma ou uma linha por perceber), sem aviso.
«Não fez cocó e muito mole» já estava nos meus lotes do relatório 14.

Causa, lida em web-beta/nlu.js: HURT_UM, a lista das hesitações, tem «e+h*», que apanha também a palavra «e». Em «cocó e muito mole» o «e» é tomado por «eh», e HURT_POO tira «mole» da procura. O comentário no código diz o contrário («After an "e" … never with "muito"»), por isso é um engano e não a intenção.
Sugestão: trocar «e+h*» por «e+h+» (e «a+h*n*» por algo que não apanhe o «a» sozinho).

## O que comparei

- hurtAll nas duas versões, com 1002 frases feitas por combinação (cocó com cor, aspeto ou hesitação, seguido de sinais do bebé), em pt, en, es e fr: 4 diferenças. Duas são da falha acima. As outras são «elle est à ma mou» e «il est ma mou», que ninguém diz.
- 38 frases novas com o registo completo, em pt, pt-BR, en, es e fr: só a falha acima, e só em pt e pt-BR.
- Todos os meus lotes anteriores (4128 leituras, escrito e conversa): só mudou «não fez cocó e muito mole». Os rascunhos são iguais.
- Continuam com o 112: «fez cocó amarelo mole e está muito mole», «fez cocó mole e não reage», «não fez cocó, muito mole» (com vírgula), «não faz cocó e está muito mole», «ma mou e está muito mole», «caca vert et mou et il est tout mou», «no hizo caca y muy flojo».

## Doses (mudança em ledger.js)

- 24 frases novas com a quantidade colada à unidade, repetida ou não («threeml threeml of ibuprofen», «trêsml trêsml de paracetamol», «tresml tresml de apiretal», «troisml troisml de doliprane», gotas e onças): resultado igual ao do d802955 em todas. Nenhuma dose errada, nenhuma perdida pela mudança, nada gravado sem escolha.
- As 85 frases de doses das rondas anteriores: iguais.
- Entre os nomes de medicamentos da app, só «Ddrops» acaba como uma unidade. Não é apanhado: «gave 5 ddrops» fica igual.
- Não consegui reproduzir o defeito que a mudança corrige: o exemplo do pedido já dava Ibuprofen 3 ml, com uma linha por perceber, no d802955.

## Notas que não obrigam

1. «gave threeml of calpol fourml of nurofen he finished the bottle fiveml», resposta «Medicamento»: só oferece «I heard: 5 ml» para o Calpol, porque a dose colada à unidade não é lida como dose do nome. Igual no d802955.
2. «gave threeml calpol fourml nurofen»: junta os dois nomes num só e fica só a toma de Nurofen. Igual no d802955.
