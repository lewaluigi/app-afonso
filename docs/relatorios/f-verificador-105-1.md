NÃO APROVADA · commit e2170131384804f1e76714376cb90315180cf8c4 (versão 105)

Verificação independente da versão 105. Tudo foi corrido nesta máquina, em Chromium sem ecrã, só com dados inventados. Nada foi alterado em `j105`. Guiões e saídas em `f-verificador-105-1/`.

# Bloqueios

Os três primeiros têm a mesma origem: `falado.js` marca com `z_` o que considera conversa. A marca apanha palavras a mais.

## B1. Medicamento negado aparece como toma

Basta haver conversa do adulto antes do «não». Repete-se pela caixa e pela conversa contínua.

| Frase (15:30) | 105 | Devia | 104 |
|---|---|---|---|
| «estou cansada e não lhe dei o antibiótico» | Antibiótico, toma às 15:30 | nota, nenhuma toma | nota ou assistente, nenhuma toma |
| «o jantar estava bom e não tomou o antibiótico» | Antibiótico 15:30 | nota | nota |
| «fui trabalhar e não tomou a vitamina» | Vitamina D 15:30 | nota | nota |
| «a avó está cá e não lhe dei brufen» | Brufen 15:30 | nota | nota |
| «o irmão está doente e não dei a vitamina à bebé» | Vitamina D 15:30 | nota | nota |
| «mamou às nove, estou cansada e não lhe dei o antibiótico» | peito e Antibiótico 15:30 | peito e nota | peito e nota |
| «o carro quebrou e não tomou o antibiótico» (pt-BR) | Antibiótico 15:30 | nota | nota |

**Passos.** Português, país Portugal. Escrever a primeira frase, Enter. Sai «Percebi 1 registo · Antibiótico · dose por confirmar». Guardar, «Não sei a dose», «Confirmar toma»: fica uma toma que nunca existiu.

**Atenuante.** A folha «Confirma a toma» aparece sempre, mostra a frase e tem «Não foi dada». Nada se grava sozinho. Mesmo assim quebra a regra «medicamento negado nunca fica como toma», e a app deixa de perguntar «Falaste de um medicamento, mas não ficou nenhuma toma».

**Causa.** `node passos.js` mostra o texto depois da limpeza: `z_estou z_cansada z_e z_não lhe dei o antibiótico`. O «não» é calado com a conversa e sobra «lhe dei o antibiótico». O fim da parte calada (`FIM` em `falado.js`) para em «tomou» ou «dei», mas não no «não» que vem antes.

**Tamanho.** Em 464 combinações de «não tomou o antibiótico» com conversa à volta (`fuzz.js`), a 105 propõe toma em 117 e a 104 em 58. Há 71 em que só a 105 erra. É uma leitura do plano, sem folhas; as frases da tabela foram feitas até ao fim. Nenhum teste do repositório apanha isto.

## B2. O medicamento de outra pessoa fica com a toma do bebé

| Frase | 105 | Devia | 104 |
|---|---|---|---|
| «o irmão tomou brufen e ele tomou o antibiótico às oito» | uma toma: **Brufen** às 08:00 | Antibiótico às 08:00 | Antibiótico às 08:00 e também Brufen |
| «a mãe tomou brufen e o bebé tomou o antibiótico às oito» | Brufen às 08:00 | Antibiótico | os dois |
| «tomei um brufen e tomou o antibiótico às oito» | Brufen às 08:00 | Antibiótico | os dois |

**Passos.** Dizer a primeira frase na conversa contínua. Em cima lê-se «Percebi 1 registo: antibiótico às 8», mas o cartão e a folha «Confirma a toma» dizem «Brufen». Quem confirma fica com Brufen no bebé. Depois aparece «Falta uma toma?» por causa do antibiótico, mas nada avisa que o nome foi trocado.

**Causa provável.** A toma do irmão é calada. Fica uma só toma com nome genérico, e `mdClean` (`rede.js`) dá-lhe o único nome de medicamento que há na frase. Com nome próprio nos dois («… brufen e o bebé tomou ben-u-ron») sai certo, melhor do que na 104.

## B3. Registos do bebé calados sem aviso, que a 104 guardava

| Frase | 105 | 104 |
|---|---|---|
| «mamou às nove, amanhã vamos à praia e levou a vacina» | só peito, «1 registo guardado», nenhum aviso | peito e nota da vacina |
| «mamou às nove, lavei a roupa e levou a vacina das duas» | só peito, nenhum aviso | peito e nota da vacina |
| «bebeu 120, o gato vomitou e levou a vacina» | só biberão, nenhum aviso | biberão e nota da vacina (e um sintoma do gato) |
| «mamou às nove, estou cansada e chorou muito» | só peito, nenhum aviso | peito e sintoma |
| «bebeu 120 e o jantar estava bom e esteve de barriga para baixo dez minutos» | só biberão, nenhum aviso | os dois |
| «mamou às nove, o jantar estava bom e fomos ao pediatra» | só peito, nenhum aviso | peito e nota |

Variante sem mais nada na frase: «não quer dormir e troquei-lhe a fralda às dez» e «a avó dormiu cá e chorou muito às nove» dão só «Não percebi nenhum registo». Vê-se, mas a 104 registava.

Outra forma: numa queda ou tóxico com conversa pelo meio, tudo vira uma nota só. «dei 5 ml de brufen às nove, fui à cozinha e caiu do sofá»: a 104 propunha a toma e a nota; a 105 fica com uma nota às 09:00 e pergunta pela toma. Com «mamou às nove, fui à cozinha e caiu do sofá» perde-se a mamada, sem aviso, e a queda fica às 09:00. A ajuda de emergência aparece bem nos dois casos.

## B4. Texto do ditado na caixa negra, no Copiar e no Partilhar

O pedido diz que o texto do ditado não pode lá estar. Está, por desenho, no código VOZ-114. Ditado pelo caminho verdadeiro (`caixa2.js`):

| Ditado | Na caixa e no que se copia |
|---|---|
| «a minha frase é cavalo lilás girassol marmota e mamou às nove» | a frase toda, só com o número tapado |
| «mamou às nove perto gervásio» | «mamou às # perto gervásio» |
| «mamou às nove, discuti com o meu cunhado por causa da herança e bebeu 90» | «mamou às # discuti com o meu cunhado por causa da … e bebeu #» |
| «a minha sogra bebe demasiado e mamou às nove» | «a minha sogra bebe … e mamou às #» |

A app diz duas coisas contrárias. A novidade da 105 (`extras.js`, linha 859) diz «Não guarda registos, nomes nem o que ditas», e `docs/ERROS.md` diz que o texto ditado nunca lá está. O ecrã da caixa e `privacidade.html` dizem que ficam as palavras não percebidas.

**Atenuante.** Só sai do telemóvel com um toque, e o ecrã pede para ler antes. A 104 não guardava isto. Nomes com maiúscula, moradas, e-mail, códigos e «frase-passe» foram bem tapados.

**Para o dono decidir.** Ou VOZ-114 fica só com o número de palavras, ou o dono aceita o desenho e corrigem-se a novidade e `ERROS.md`. No segundo caso isto deixa de bloquear.

# Lista para a versão seguinte

Caixa negra
1. O nome de quem regista («Avó Zulmirinha») não é retirado se vier dentro de uma mensagem de erro sem aspas. Só provocado por mim; não encontrei um erro real que o traga.
2. O mesmo para uma frase-passe ou código depois de a folha fechar. Também só provocado.
3. «Palavras não percebidas» com dados estragados (`null` ou um número lá dentro) dá erro ao abrir a lista. A app abre e grava na mesma.

Frases, novo na 105
4. «não quer comer desde ontem e vomitou às oito»: um só sintoma, ontem às 08:00. A folha mostra «Ontem». A 104 punha o vómito hoje.
5. Sintomas com conversa do adulto no texto: «o pai está constipado e está com tosse», «estou com febre e está com tosse».
6. «brufen às dez cinco ml cuspiu metade»: propõe 15:30, com aviso da hora 10:00. A 104 acertava.
7. «normalmente bebe 120 mas só bebeu 80 às dez»: não regista os 80 ml, com aviso.
8. «a pediatra falou pra dar 3 ml de tylenol e eu dei às nove» (pt-BR): o medicamento chama-se «Pediatra falou», com aviso de Tylenol.
9. «o xarope acabou e tomou o antibiótico às oito» e «mijou-se todo às quatro»: pergunta por medicamento sem razão.
10. «a bomba avariou tirei 90 ml à mão às sete»: biberão em vez de leite tirado.
11. «não fez cocó hoje» e «não dormiu a sesta»: a 104 guardava nota, a 105 diz que não percebeu.
12. «dei-lhe o antibiótico das oito» negado fica com o nome «Antibiótico das».

Antigos, iguais na 104
13. «ninguém lhe deu a vitamina», «tomou o ferro mas não a vitamina», «cuspiu», «tentei dar»: propõem toma, com confirmação.
14. «comeu um comprimido da avó» e «meteu à boca uma pastilha da máquina da loiça»: sem alarme de tóxico. Merece prioridade.
15. Listas de biberões em en, es e fr: só fica um, sem aviso.
16. «há dois dias que não faz cocó» dá fralda com cocó.

Atualização
17. Com 2,5 s de atraso em cada ficheiro, a versão nova não entrou sozinha em 200 s. Entrou ao voltar ao ecrã. Igual de 104 para 105 e de 105 para uma 106 de ensaio.

Testes e documentos
18. Falta um teste para B1, B2 e B3.
19. `toxicos` não apanha o 800 250 250 noutros países. Só `perigo-conversa` o apanha.
20. `medicamentos`, `perigo-conversa`, `falado-pt` e `rede` não apanham a perda da regra dos negados com dois medicamentos (`MD_DENY`). Só `varios` a apanha.
21. `f-RELATORIO.md` tem marcadores por preencher (`TEMPO_NBEST`, `SELADO_CERTAS`, `CONVERSAS`, `RESULTADO_GH` e outros).

# O que ficou bem

- **Doses.** Em 350 folhas de toma da 105 carreguei em «Confirmar toma» sem escolher dose: nenhuma gravou. Nenhuma dose veio preenchida nas frases que corri.
- **Tóxicos.** 14 combinações de língua e país, por duas vias, 28 em 28 certas: emergência primeiro e 800 250 250 só em Portugal (`extra-105.txt`).
- **Medidas.** Pesos em gramas sem unidade e medidas impossíveis perguntam antes de guardar, e o registo antigo ficou igual (`extra-105.txt`).
- **Caixa cheia, estragada ou sem espaço.** 8 formas de estragar, armazenamento cheio e escrita a falhar sempre: a app abriu e gravou em todas.
- **Dados.** 101, 102, 103 e 104 para 105, de volta à 104 ou à 102, e outra vez 105: 940 a 944 registos em cada passo, 0 em falta e 0 mudados.

# Números

| O que corri | Resultado |
|---|---|
| `corre.js` com `f1` a `f6`, nas duas versões | 586 frases, 1172 leituras por versão, 0 erros de página |
| `fuzz.js` e `fuzzcmp.js` | 19 240 frases combinadas por versão. São montadas por máquina e muitas não são naturais: servem para encontrar, não para medir |
| `dados105.js` | 24 passagens, 0 em falta, 0 mudados |
| `atual.js` e `atual2.js`, 104 para 105, a aparecer entre 0,4 e 1,3 s | 15 em 16 aplicaram-se sozinhas em cerca de 1,6 s |
| O mesmo, 105 para 106 de ensaio | 12 em 12 |
| Texto por enviar ou folha aberta | nunca recarregou; uma só recarga depois de livre |
| Ficheiro em falta (8 diferentes, erro 503) | continuou na 104 com os 5 registos; entrou quando o ficheiro voltou |
| `atualizar.test.js` | 34/34 |
| `verificar.js --parte …` (46 partes) | 45 passaram; falhou `tester-f2b`, a falha já conhecida |

A atualização que não entrou apareceu aos 1200 ms, em 45 s de espera. Não se repetiu em mais três tentativas a 1200 ms. Quem manda nessa passagem é o código da 104, que já tinha este defeito.

A primeira passagem de `atual.js` marcou «recarregou com folha aberta». Era erro do meu guião, que contava a mudança de histórico como navegação. `atual2.js` usa uma marca na janela.

# Testes do repositório

- Nenhum ficheiro de teste foi apagado. Os casos retirados estão explicados em `f-resultados-mudados.md`, e as razões aguentam-se à leitura. Não encontrei nenhum resultado mudado só para a app passar.
- Exceção a decidir com B4: `caixa.test.js` deixa passar o ditado em VOZ-114, contra o seu próprio cabeçalho («NUNCA guarda … texto ditado»).

# Erros de propósito

12 erros, um de cada vez, numa cópia (`erros.py`). Todos acabaram apanhados por alguma parte.

| Erro | Apanhado por |
|---|---|
| dose ouvida vem preenchida | `dose-ouvida` |
| 800 250 250 em Espanha e França | `perigo-conversa` (`toxicos` não) |
| a caixa deixa de tirar palavras dos registos | `caixa` |
| armazenamento cheio não esvazia a caixa | `caixa` |
| recarrega com folha ou texto | `atualizar` |
| o que é só mencionado dá registo | `falado-pt` |
| medida impossível aceite | `medidas` |
| medida impossível guarda sem perguntar | `medidas` |
| nomes desconhecidos em VOZ-114 | `adversarial-voz` |
| `falado.js` fora do service worker | `sw-apk` (`porta` sozinha não) |
| uma hipótese só muda o texto | `hipoteses` |
| medicamento negado conta como dado | `varios` (quatro outras não) |

No erro do 800 250 250, as duas primeiras tentativas não contam: uma não mudava o número mostrado e a outra rebentava a app. As duas seguintes eram válidas e `toxicos` não as apanhou.

# Opinião sobre `tester-f2b`

«o irmão está com febre mas ele mamou bem às sete»: é mais seguro o que a app faz hoje, abrir primeiro a ajuda. Um alarme a mais custa um toque; calar a febre em «o irmão está com febre e ela também» custa muito mais. Condição: a mamada tem de continuar a um toque, em «Ver e confirmar». Convém o dono decidir e o resultado esperado ser escrito, para a zona `voz` não ficar vermelha.

# O que não testei

- Telemóvel real, APK, microfone e motores de voz verdadeiros, emulador, GitHub e servidor de sincronização.
- Safari e Firefox.
- As outras partes de `verificar.js` (161 na lista normal). Uma corrida geral foi cortada pelo tempo.
- Doses com hipóteses de voz em conflito: só pelos testes do repositório.
- O guião `e-atualizacao-presa/medir.js` parou por o browser fechar e não conta.
