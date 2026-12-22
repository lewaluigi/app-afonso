# Design

A app é usada com uma mão, de noite, por pais cansados, e também por avós. Tudo o que está aqui serve para isso.

## Regras

1. **Um registo faz-se em 1 ou 2 toques.** Nada do dia a dia ganha um passo.
2. **As ações principais ficam em baixo**, ao alcance do polegar.
3. **Um botão diz o que faz**: «Guardar», «Repor mesmo assim», «Ligar 112». Não há botões só com um ícone.
4. **Vermelho é só para alertas.** Apagar é a exceção, e pede sempre confirmação.
5. **Um ecrã, uma pergunta.** O número que responde está em destaque; o resto vem por baixo, mais pequeno.
6. **Nada de sustos.** Uma mensagem de erro diz o que aconteceu, que os dados estão bem (se estiverem) e o que fazer.

## Variáveis (topo de `app.css`)

Uma regra nunca escreve uma cor, um tamanho de letra, um canto ou um espaço à mão. `node tools/regras.js --so tokens` verifica-o; as exceções estão em `tools/regras-excecoes.json`, cada uma com a sua razão.

**Cor por tipo de registo.** É sempre a mesma, em botões, listas e gráficos:

| Variável | Tipo | Claro |
|---|---|---|
| `--feed` | Refeições | `#c4510e` |
| `--sleep` | Sono | `#5856d6` |
| `--nappy` | Fraldas | `#0a7d8c` |
| `--pump` | Extração de leite | `#d1255f` |
| `--med` | Medicação e crescimento | `#1e7b35` |
| `--temp` | Temperatura | `#d70015` |
| `--sym` | Sintomas | `#9a5220` |
| `--tummy` | Bruços | `#8a6a00` |
| `--note` | Notas e consultas | `#636366` |

**Fundo e texto:** `--bg`, `--card`, `--ink`, `--mute`, `--line`, `--btn`, `--fill`. **Avisos:** `--red`/`--redbg`, `--amber`/`--amberbg`, `--infobg`. **Sobre uma cor:** `--on`.

Há três paletas: dia, noite (e «ainda mais escuro») e madrugada, que é só preto e vermelho escuro para não acordar ninguém. Na madrugada as cores dos tipos são iguais, por isso **uma cor nunca é a única pista**: há sempre um ícone ou uma palavra.

| Grupo | Variáveis |
|---|---|
| Cantos | `--r-sm` peças pequenas, `--r-md` cartões e botões, `--r-lg` botões grandes de Hoje, `--r-xl` topo da folha, `--r-full` redondos |
| Espaços | `--s1` a `--s5`; acertos finos dentro de um componente: `--s-hair`, `--s-thin`, `--s-tight`, `--s-snug`, `--s-mid`, `--s-wide` |
| Letra | `--t-cap`, `--t-sub`, `--t-ui`, `--t-body`, `--t-h3`, `--t-h2`, `--t-h1`, `--t-num`, `--t-hero` |
| Sombras | `--sh-seg`, `--sh-knob`, `--sh-toast`, `--sh-float`, `--sh-pill`, `--sh-bar` |
| Movimento | `--ease`, `--spring`, `--soft`, `--sheet`. Até 300 ms, e nada com «reduzir movimento» |

**Toque:** 44 px no mínimo (`2.75rem`). **Contraste:** 4,5:1 nas três paletas.

## Componentes

Usa o que existe. Só se cria um novo quando nenhum serve.

```html
<!-- cartão -->
<div class="card"><h3>Título</h3><p>Texto</p></div>

<!-- botões: normal, principal, de apagar, pequeno, a toda a largura -->
<button class="btn" data-a="acao">Cancelar</button>
<button class="btn pri" data-a="acao">Guardar</button>
<button class="btn red" data-a="acao">Apagar</button>

<!-- escolha entre poucas opções -->
<div class="seg"><button class="on" data-a="x" data-v="1">Dia</button><button data-a="x" data-v="7">7 dias</button></div>

<!-- aviso: info, amber, red -->
<div class="alert amber"><b>O que aconteceu</b><span>O que fazer.</span></div>
```

- **Folha:** `openSheet(html)`. Começa com `<h3>Título <button class="btn sm" data-a="close">Fechar</button></h3>`. O título diz o que é, a primeira frase diz o que vai acontecer, os botões vêm no fim. O botão «voltar» do Android fecha-a.
- **Notificação breve:** `toast('Guardado')`. Desaparece em segundos: nunca leva algo que a pessoa tenha de ler com calma. Isso vai para uma folha.
- **Linha da lista:** ícone com a cor do tipo, o que foi, a hora, quem registou. Toca-se para editar.
- **Gráfico:** `grCard()` em `graficos.js`. Pergunta, número em destaque, comparação com o período anterior, desenho, «Ver como tabela». Um dia sem registos é um espaço vazio, nunca um zero.

**Ações:** `data-a="nome"` chama a função `nome` em `A` ou `EXTRA_ACTIONS`. Não se escreve JavaScript dentro do HTML (a CSP recusa).

## Letra grande

Com a letra do sistema perto dos 200%, a regra `@container (max-width: 17rem)` põe numa só coluna o que estava lado a lado. Um componente novo que ponha coisas lado a lado acrescenta lá a sua versão. Vê sempre a 320 px com 200%.

## Tom

- Tratar por tu, em português europeu, com o novo acordo ortográfico. Francês com «vous», espanhol de Espanha, português do Brasil com «você».
- Frases curtas, palavras de todos os dias. «Os registos vão cifrados», não «encriptação ponta a ponta».
- Sem travessões duplos, sem pontos de exclamação, sem elogios.
- A app orienta, não diagnostica. Um sinal de alarme mostra primeiro os botões de chamada.
- «Pai» e «Mãe»; nunca nomes.
- Concordar o número: «1 registo reposto», «2 registos repostos».

## Antes de dar um ecrã por pronto

390 px e 320 px, claro, escuro e madrugada, letra a 200%, cinco línguas, sem rede, com 0 registos e com muitos, unidades imperiais. E olhar para a captura: um teste não vê um texto feio.
