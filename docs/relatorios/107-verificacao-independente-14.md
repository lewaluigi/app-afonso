NÃO APROVADA: commit e962aa2c5ef3847e5f3027ff5f4ef097151cbddd

# Verificação independente 14 da 107b

Ramo guarda-107b, numa cópia só minha, comparado com 231b949 e 7e74971.
Corrido na app, num navegador de cada vez, com frases escritas e em conversa. Não corri as zonas nem o "Verificar tudo".

## Em resumo

- As falhas do relatório 13 estão todas corrigidas.
- signAsk dá o mesmo que antes.
- Fica uma só falha: a mesma forma «… e muito mole», agora depois de comida, xixi e cocó. Só em pt e pt-BR, só escrito, e só quando a segunda parte não tem verbo.

## O que obriga a nova ronda

Tinham o 112 no 231b949, escrito, e agora não têm:

Não come ou vomita:
- «não quer a papa e muito mole», «não quer a sopa e muito mole», «não quer comida, muito mole», «não quer fruta e muito mole»
- «não come a papa e muito mole», «não come a sopa e muito mole», «recusou a comida, muito mole»
- «vomitou a papa e muito mole», «vomitou a sopa toda, muito mole», «cuspiu a papa e muito mole»

Não faz xixi ou cocó:
- «não faz xixi, muito mole», «não fez xixi e muito mole», «ainda não fez xixi, muito mole», «pouco xixi e muito mole», «xixi escuro e muito mole», «fralda sem xixi e muito mole»
- «não fez cocó e muito mole», «não faz cocó há dias e muito mole»
- pt-BR: «não faz xixi e muito mole»

Outras:
- «tirei a roupa e muito mole», «tirei a manta e muito mole», «gengivas brancas e muito mole», «não quer brinquedos e muito mole», «não larga a cama e muito mole»

O que aparece: a lista normal (uma fralda, uma refeição, um sintoma ou uma linha por perceber), sem aviso.

O que as faz obrigar: não querer comer ou não fazer xixi, com o corpo mole, é o quadro de um bebé desidratado ou muito doente.
O que as faz estreitas: com verbo mostram o 112 («não quer a sopa e está muito mole»), e em conversa nunca o mostraram, nem no 231b949. É a mesma família de «não quer leite e muito mole», que apontei no relatório 13. Nessa altura só tinha experimentado olhos, barriga, leite e chupeta.

Causa, lida em web-beta/nlu.js: NLU_HURT.firm tem uma lista de palavras que deixam de calar do outro lado de «e» ou de vírgula. Comida, xixi, cocó, roupa, manta, gengivas, brinquedos e cama não estão nela.

Sugestão, para fechar a família sem ir palavra a palavra. Do outro lado de «e» ou de vírgula, só calar quando se junta tudo isto:
- a palavra é cocó, fezes ou comida;
- não há antes «não», «sem», «pouco», «recusou», «vomitou» nem «cuspiu».

Todas as outras palavras (xixi, roupa, manta, cama, gengivas, brinquedos) não devem calar aí. Continuam caladas, e bem, «cocó amarelo e muito mole», «fez cocó, muito mole», «comeu papa, muito mole».

Ambíguas, e não as conto: «cocó líquido e muito mole», «cocó preto e muito mole» (tanto pode ser o cocó como o bebé).

## Falhas do relatório 13, repetidas

- «Tem os olhos fechados e muito mole», «tem os olhos virados e muito mole», «tem a barriga dura e muito mole», «vomitou o leite e muito mole», «não quer leite e muito mole», «larga a chupeta, muito mole»: todas com o 112, escrito e agora também em conversa.
- Barriga roxa ou azul e «a gengiva dele tá roxa»: todas com o 112 em conversa, nas 5 línguas.
- «O médico já viu está muito mole» e «a água estava quente ficou muito mole»: têm o 112.

## Lotes anteriores, contra o 231b949

Avisos no 231b949 / 7e74971 / e962aa2:

| Lote | Escrito | Conversa |
|---|---|---|
| Perigo de vida (157) | 113 / 157 / 157 | 89 / 157 / 157 |
| Perigo de vida, segundo (135) | 76 / 130 / 130 | 59 / 126 / 126 |
| «Mole» com outros verbos (47) | 37 / 47 / 47 | 7 / 47 / 47 |
| Cama, sofá, barriga (32) | 30 / 32 / 32 | 30 / 32 / 32 |
| Relatório 12, novas (133) | 119 / 126 / 127 | 77 / 121 / 123 |
| Dois factos seguidos (78) | 76 / 78 / 78 | 49 / 77 / 78 |
| Relatório 13, novas (136) | 129 / 134 / 136 | 83 / 120 / 131 |
| Relatório 13, «e muito mole» e cores (39) | 34 / 24 / 38 | 10 / 13 / 34 |

Nenhuma frase de perigo destes lotes perdeu o 112 face ao 7e74971. Face ao 231b949 só faltam «tem a barriga muito mole» (a meu ver, bem) e «fralda sem xixi muito mole» (mesma família da falha acima).

## Frases novas desta ronda

- 92 frases de perigo destas duas famílias, nas 5 línguas: escrito 82 / 64 / 79; conversa 29 / 47 / 73.
- 143 combinações feitas de propósito para medir a família que falha, com e sem verbo: escrito 135 no 231b949 e 107 agora; conversa 57 e 98. As perdas são só em português e só sem verbo.
- Cores da barriga, das gengivas, dos lábios, da boca e das unhas: nenhuma perda, em nenhuma língua.

## signAsk

Comparei a função nas duas versões com 8773 frases (todos os meus lotes, com «o que faço?», em inglês, e juntas duas a duas), duas vezes cada. 1545 dão um sinal. Diferenças: 0.

## Frases normais

67 novas, mais as dos lotes anteriores: nenhuma passou a mostrar o 112 nesta versão. As cinco apontadas no relatório 13:
- deixaram de o mostrar «his new car seat is grey», «mamie dit que la purée est trop molle», «his new dress is purple» (conversa) e «the bath water is blue» (conversa);
- «comeu a banana estava muito mole» continua a mostrar.

## Confirmações

- A app abre, sem erros de JavaScript nestes ensaios.
- Lista por guardar com «Registar o que aconteceu» e «Guardar»: volta, nas 5 línguas.
- Medicamentos: 24 conversas até ao fim, iguais às versões anteriores, nenhuma dose gravada sem escolha.
- Privacidade: a diferença de código só mexe em nlu.js. Li-o, não fiz ensaio próprio.

## Notas

1. Nunca tiveram o 112, em nenhuma das três versões: «olhos fechados e mole» e «os olhos fechados e molinho demais»; «no quiere la sopa y muy flojo», «no hace pipí y muy flojo»; em conversa, «tem a moleirinha funda e muito mole», «tiene la barriga morada», «los labios del bebé están morados», «a barriga e as pernas estão azuis».
2. Alarmes a mais que já existiam e continuam: «comeu amoras e tem as gengivas roxas», «gelado azul ficou com a boca azul», «pus creme azul na barriga», «mancha azul na fralda», «a cadeira nova é azul».
