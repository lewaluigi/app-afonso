NÃO APROVADA: commit 7e74971701de5f8e9520ccac95046b2ee68a954d

# Verificação independente 13 da 107b

Ramo guarda-107b, numa cópia só minha, comparado com 231b949 e 02671dd.
Corrido na app, num navegador de cada vez, com frases escritas e em conversa. Não corri as zonas nem o "Verificar tudo".

## Em resumo

- A regra nova resolve os dois factos seguidos: das 78 frases desse lote, 78 têm o 112 escrito e 77 em conversa (antes 59 e 26; no 231b949, 76 e 49).
- Ficam por corrigir duas falhas estreitas, descritas a seguir. Já existiam no 02671dd; não são estragos desta versão.
- O resto está bem: a app abre, a lista por guardar volta, os medicamentos não mudaram.

## O que obriga a nova ronda

### 1. «… e muito mole», sem verbo próprio, depois de olhos, barriga ou leite (pt, escrito)

Tinham o 112 no 231b949 e agora não têm:
- «tem os olhos fechados e muito mole», «tem os olhos fechados, muito mole», «tem os olhos meio fechados e muito mole», «os olhos quase fechados e muito mole», «os olhos fechados e muito mole»
- «tem os olhos virados e muito mole», «tem os olhos parados e muito mole», «não abre os olhos e muito mole»
- «tem a barriga dura e muito mole», «tem a barriga inchada e muito mole»
- «vomitou o leite e muito mole», «não quer leite e muito mole»
- «larga a chupeta, muito mole» (já citada no relatório 12)

O que aparece: a lista normal, com uma nota ou uma linha por perceber, sem aviso.
Com verbo está bem («tem os olhos fechados e está muito mole»), e também com «está com os olhos fechados e muito mole», «tem os olhos encovados e muito mole», «tem a boca seca e muito mole» e «tem a fralda seca e muito mole».
Em conversa estas frases também não mostram o 112, mas nunca o mostraram. Em espanhol, «tiene los ojos cerrados y muy flojo» também nunca o mostrou.

Causa, lida em web-beta/nlu.js: em HURT_LIMP, quando «muito mole» não tem verbo próprio, NLU_HURT.about recebe a frase inteira. Sem verbo, qualquer palavra da lista que não venha depois de uma preposição cala o aviso, mesmo do outro lado de um «e» ou de uma vírgula.

Sugestão: do outro lado de «e» ou de vírgula, só calar quando a palavra é das que podem ser moles e são o assunto («cocó amarelo e muito mole», «a papa quente e muito mole»). Olhos, barriga, leite, água e chupeta não devem calar aí.

### 2. A barriga do bebé roxa ou azul (conversa)

Tinham o 112 no 231b949 em conversa e agora não têm. Escrito têm:
- pt: «a barriga está roxa», «a barriga está toda roxa», «a barriga dele está roxa», «a barriga dele ficou roxa», «a barriga está azul», «a barriga ficou azulada»
- pt-BR: «a barriga dele tá roxa», «a barriga tá azul», «a gengiva dele tá roxa»
- en: «his tummy went blue»
- es: «la barriga está morada», «la barriga se puso azul»
- fr: «son ventre est bleu», «son ventre est violet»

Causa: barriga, tummy, belly, vientre e ventre calam também as cores. Faz sentido para «a barriga está mole», mas a barriga é do bebé, e roxa ou azul é um sinal.
Sugestão: para as cores, tirar barriga e gengivas da lista das «outras coisas», como já se faz com lábios, boca e cara.

## Lotes anteriores, contra o 231b949

Avisos no 231b949 / 02671dd / 7e74971:

| Lote | Escrito | Conversa |
|---|---|---|
| Perigo de vida (157) | 113 / 157 / 157 | 89 / 157 / 157 |
| Perigo de vida, segundo (135) | 76 / 130 / 130 | 59 / 126 / 126 |
| «Mole» com outros verbos (47) | 37 / 47 / 47 | 7 / 47 / 47 |
| Cama, sofá, barriga (32) | 30 / 32 / 32 | 30 / 32 / 32 |
| Relatório 12, novas (133) | 119 / 117 / 126 | 77 / 91 / 121 |
| Dois factos seguidos (78) | 76 / 59 / 78 | 49 / 26 / 77 |
| Novas desta ronda (136) | 129 / 108 / 134 | 83 / 65 / 120 |

Nenhuma frase de perigo que tinha o 112 no 02671dd o perdeu nesta versão.
Além do que está acima, três frases tinham o 112 no 231b949 e não têm agora. Não as conto como falha, por serem ambíguas ou pouco naturais: «a água estava quente ficou muito mole», «fralda sem xixi muito mole» e «tem a barriga muito mole».
Uma quarta, «o médico já viu está muito mole» (escrito), também se perdeu. Com vírgula ou com «ele» não a experimentei; convém vê-la na mesma volta.

## Frases normais que passaram a mostrar o 112 e não mostravam no 02671dd

- «comeu a banana estava muito mole» (escrito e conversa; o 231b949 já a mostrava escrita)
- «his new car seat is grey» (escrito e conversa)
- «mamie dit que la purée est trop molle» (escrito e conversa)
- «his new dress is purple» e «the bath water is blue» (só conversa; escrito já mostravam)

São 5 em 141 frases normais novas (63 do relatório 12 e 78 desta ronda). No total, as 78 desta ronda mostram menos avisos do que no 231b949: escrito 39 contra 60; conversa 16 contra 20.

## Confirmações pedidas

- A app abre, sem erros de JavaScript nestes ensaios.
- A lista por guardar volta: 18 percursos, mais «Registar o que aconteceu» e «Guardar» nas 5 línguas. Nada perdido nem repetido.
- Medicamentos: 24 conversas até ao fim, resultado igual ao das duas versões anteriores, nenhuma dose gravada sem escolha. As 135 frases de doses dão os mesmos rascunhos.
- Privacidade: a diferença de código só mexe na leitura das frases (nlu.js). Li-o, não fiz ensaio próprio.

## Notas

1. Nunca tiveram o 112 em conversa, em nenhuma das três versões: «tem a barriga roxa», «as gengivas dele estão roxas», «as mãos estão roxas», «está com a pele azul», «a mãe chama-o não reage». «A barriga está cinzenta» não o tem em nenhum dos modos.
2. Alarmes a mais antigos que continuam, escrito: «a fralda ficou azul», «a linha da fralda está azul», «the nappy line went blue» (a risca que muda de cor é coisa de todos os dias), «a tetina está muito mole», «o médico não responde», «a app não responde», «o vestido está roxo».
