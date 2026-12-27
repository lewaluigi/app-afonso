# 108: contrato entre as partes

O pedido está em `docs/108-PEDIDO.md` (os números 1 a 37 referem-se a ele). O que a app já tem está em `docs/108-JA-EXISTE.md`: melhora-se isso, não se cria um segundo caminho. Quem precisar de mudar o contrato ou um ficheiro de outro pede ao coordenador.

## 1. Quem faz o quê

| Parte | Pontos | Ficheiros seus | Ensaios (`tests/assistente/`) |
|---|---|---|---|
| Entrada | A, B | `partilha.js`, `cloud.js`, `android-src*/java/MainActivity.java`, margens em `app.css` | `t108-margens.test.js`, `t108-partilha*.test.js` |
| Saúde | D, H, I | `saude.js` | `t108-saude*.test.js` |
| Família | E, F, G | `turno.js`, `folha.js`, `hoje.js` | `t108-turno*.test.js`, `t108-calmo.test.js`, `t108-folha.test.js` |
| Voz | 32 e 37 | `vozacoes.js`, `nlu.js`, `ledger.js`, `conversa.js`, `answer.js`, `rede.js`, `falado.js`, `vozfix.js`, `corrigir.js`, `docs/VOZ-ACOES.md` | `t108-voz*.test.js`, `tests/voz/` |
| Ensaios | 30, 34, 35, 36 | nenhum da app | `t108-versoes.test.js`, `t108-dois.test.js`, `t108-toques.js`, `t108-inventario.test.js` |
| Coordenador | C, J, línguas | `index.html`, `sw.js`, `APP_VER`, novidades, junções, push | |

`app.js` e `extras.js` são de todos: lá entram só linhas curtas que chamam o módulo da parte. Em `app.css`, `lang.js` e `tools/verificar-lista.js` cada um escreve só entre as marcas `108: parte` e `108 fim: parte`.

## 2. Dados

**Não há tipos de registo novos.** As versões 104 a 107 deitam fora um tipo que não conhecem e avisam que «chegou um registo que este telemóvel não conseguiu ler». Usam-se os tipos de hoje, com campos que elas guardam sem os perceber. Antes de contar com isto, prova-se com as versões verdadeiras (`c65c666` tem a 104 em `web/` e a 105 em `web-beta/`, `089e436` a 106, `879e3e5` a 107).

| O quê | Como se guarda | O que vê uma versão antiga |
|---|---|---|
| Confirmação (4, 5) | `{id:'rc-<telemóvel>', k:'q', x:1, u, by, em, rc:{<telemóvel>: hora}}`: um por telemóvel, só ele o escreve. `u` é um contador pequeno (1, 2, 3…), nunca a hora, e grava-se sem `put()` | nada. Com `u` igual à hora aparecia em «Apagados recentemente», com «Repor» (provado nas quatro versões, `108-medidas/contrato-achados.txt`) |
| Sintoma (8 a 10) | `{k:'sym', ts, sy:['tosse','nariz',…], text, end?}` | o `text`, com os nomes escritos por extenso |
| Passagem de turno (13, 14) | `{k:'note', ts, tp:1, pa:'Mãe', text}`: só a nota livre e quem recebe, e «Passagem de turno» se não houver nota; o resto calcula-se dos registos | uma nota |
| Horário do turno (15) | `settings.tur`, objeto com uma chave por troço | com horário ligado, `settings.shift` fica vazio: os telemóveis antigos tocam todos. Se uma versão antiga o preencher, tocam os dois |
| Folha (21) | `settings.fo`, objeto com uma chave por campo | nada |
| Alergias e doenças (24) | `settings.alg`, objeto com uma chave por campo (`a1_t`, `a1_k`, `a1_c`, `a1_d`), para duas correções ao mesmo tempo não se apagarem uma à outra. Lê-se sempre por `sgList()`; sem nome não existe; apagar é tirar as quatro | nada |
| Modo calmo e cartões (17 a 19) | `LS`, só neste telemóvel | nada |
| Alimentos (27) | nada de novo: lê-se dos registos de sólidos | igual |

- As definições juntam-se campo a campo quando dois telemóveis mudam ao mesmo tempo (`edMerge` em `cloud.js`), e um nível dentro dos objetos. Por isso os objetos têm uma chave por coisa, nunca listas.
- `clean()` em `app.js` tem de limpar cada campo novo: tipo, tamanho e valores permitidos. Um valor estranho apaga-se, nunca parte o ecrã.
- Num sintoma, se o `text` já não corresponder ao `sy` (alguém o mudou numa versão antiga), vale o `text`.

### Confirmação entre telemóveis

Os relógios dos dois telemóveis podem não estar certos, e um registo antigo pode seguir tarde. Por isso ninguém compara horas de dois relógios:

1. Cada telemóvel escreve em `em` até que hora, **no seu próprio relógio**, já enviou tudo. Vai depois dos registos, na mesma sincronização, e só se tudo seguiu.
2. Quem o recebe devolve essa mesma hora em `rc`, na chave desse telemóvel, e só depois de ter **gravado** tudo o que veio antes dela.
3. «O telemóvel da Mãe recebeu tudo até às 14:32» sai do `rc` dela para este telemóvel. Se este telemóvel tem registos por enviar, diz-se quantos.

Na dúvida mostra-se a hora mais antiga, ou «ainda não confirmado». Nunca se escreve por cada registo nem se acorda o telemóvel: no máximo uma vez em cada 10 minutos e só com a app já aberta. Não pode haver pingue-pongue: uma confirmação nunca provoca outra.

## 3. Regras de segurança

1. Um medicamento nunca se grava sem escolha da dose, que nunca vem preenchida. A app não calcula nem sugere doses e não diz se uma dose é segura.
2. Um lembrete de medicamento nunca se perde: na dúvida sobre o turno, toca nos dois.
3. Não há «febre baixa» nem «febre alta». A app não diz que doença é, nem que não é grave. O que falta diz «sem registo».
4. Alergias e alimentos: a app não verifica nada, e diz isso num texto fixo. Nunca «seguro».
5. Modo calmo e cartões escondidos nunca escondem avisos, medicação nem cronómetros a contar.
6. Nada sai do telemóvel sem mostrar o que leva e pedir confirmação. O código de convite nunca vai para a caixa negra, registos do GitHub ou servidor.
7. Nenhuma mudança no servidor. Se for precisa, escreve-se a proposta e não se faz.

8. Com um medicamento por confirmar ou acabado de dizer, uma quantidade sem nome nunca se grava sozinha: a app pergunta se é o leite ou o medicamento.

## 3A. Defeitos da 107 que entram na 108

Da secção 1 de `docs/relatorios/107-MANHA.md`, por ordem do dono de 27/12.

| Defeito | Quem | Ordem |
|---|---|---|
| Quantidade sem nome gravada como leite, na gravação contínua e na resposta parecida com a dose | Voz, num commit separado feito sobre a 107 | 1 |
| Frases sobre o biberão ainda mal percebidas | Voz | 2 |
| Primeira pergunta mais lenta | Voz | 3 |
| Muitas frases seguidas mais lentas | Voz | 3 |
| Ícone da próxima refeição com menos espaço, ou escondido, depois das 22h | Coordenador, depois de juntar a Família | 4 |
| Ensaio do ícone que depende da letra instalada | Voz | 4 |
| Outro separador aberto só mostra o tema novo depois de recarregar | Coordenador | 4 |
| Biberão a contar sem quantidade num telemóvel com a 106 ou anterior | Coordenador: ver o que a 108 pode escrever para essas versões o mostrarem melhor | 4 |

## 4. Regras para todos

1. Cada um no seu clone, no ramo `t108-<parte>`, com commits pequenos. **Sem push.**
2. Primeiro o ensaio, que falha; depois o código. Cada ponto tem um código `T-108…`. No fim, erros de propósito que os ensaios têm de apanhar.
3. Nunca mudar resultados esperados, saltar ensaios ou afrouxar limites.
4. Textos em português europeu do novo acordo, sem travessões duplos, com inglês, espanhol e francês na marca da parte. Só «Pai» e «Mãe». Só dados inventados. Sem fotografias, contas, serviços externos ou bibliotecas.
5. Todo o texto vindo de registos passa por `esc()`. O modo Só ver nunca regista nem mostra botões de registo.
6. Cada ecrã novo: sete temas, noite e madrugada, letra a 200%, 320 px, leitor de ecrã, contraste medido, botões de 44 px. Vê as capturas antes de dizer que está pronto.
7. Um processo pesado de cada vez por agente: a máquina tem quatro núcleos e há cinco agentes. Só se para o que cada um começou.
8. Ambiente: `export NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon FONTCONFIG_FILE=<fonte-gh.conf>`.
9. No fim: commit, comandos corridos, resultado, decisões tomadas e como se desfazem, o que não se testou. Menos de 40 linhas.
