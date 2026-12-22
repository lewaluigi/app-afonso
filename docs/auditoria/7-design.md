# Auditoria 7: design (levantamento visual)

Versão 102 de testes, commit fac1f8e. Chromium 390 x 844 (isMobile, hasTouch), fuso Europe/Lisbon, pedidos externos bloqueados, `page.clock` para fixar a hora (14:10 e 03:10 de 22/12/2026).

## Como foi feito

- Percurso automático de 73 ecrãs, folhas e diálogos (14 no modo de madrugada) em 14 combinações: claro e noturno nas 5 línguas, "ainda mais escuro" em pt e en, ecrã de madrugada em pt, e fr com letra "Muito grande". Script: `scripts/7-design/percurso.js`; agregação: `agregar.py`.
- Os ecrãs com dados usam `demoSeed()` (os dados de demonstração da própria app), semeados por JavaScript. Os achados sobre cronómetro, medicação, dias da semana, textos cortados e toasts foram repetidos pela interface num contexto limpo (`confirmar1.js` a `confirmar3.js`).
- Contraste medido no browser a partir dos estilos calculados, compondo as transparências dos fundos.
- Nem todas as capturas foram vistas uma a uma: vi folhas de contacto com os ecrãs principais de cada língua e tema (`capturas/7-design/levantamento-*.jpg`).

## Achados

### DES-01: Com letra "Grande" ou "Muito grande" o cronómetro da mama fica ilegível
- Persona: avó (letra grande), pai às 3 da manhã
- Passos para reproduzir: 1. Mais, Este telemóvel, Tamanho do texto "Grande" ou "Muito grande". 2. Hoje, Alimentar, Esquerda. 3. Esperar mais de um minuto.
- O que aconteceu: os dois botões ficam com quase toda a largura. A coluna do tempo mede 99 px em "Grande" (pt), 67 px em "Muito grande" (pt) e 47 px (fr). O tempo parte-se em várias linhas ("01:0 / 6"; em francês um algarismo por linha) e o cartão passa de 107 px para até 385 px de altura.
- O que era esperado: tempo numa linha; botões por baixo quando não cabem.
- Captura: capturas/7-design/cronometro-fr-grande.jpg, cronometro-pt-grande.jpg, cronometro-pt-tamanho-grande.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes
- Opinião: a regra de `flex-wrap` em `.run` só entra abaixo de 17rem de contentor; com a letra da app (125%) o contentor ainda não chega lá.

### DES-02: Nome do medicamento cortado em "Lembretes e medicação" com letra grande
- Persona: avó, mãe
- Passos para reproduzir: 1. Tamanho do texto "Grande" ou "Muito grande". 2. Mais, Lembretes e medicação.
- O que aconteceu: o campo do nome mostra "Vitamina I" ("Grande": 60 px úteis para 97 px de texto) ou "Vitam" ("Muito grande": 24 px para 108 px). O visto ao lado é uma caixa nativa enorme, sem rótulo visível.
- O que era esperado: o nome inteiro, numa linha própria.
- Captura: capturas/7-design/nome-medicamento-cortado-pt-l.jpg, -pt-xl.jpg, -fr-xl.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### DES-03: No separador Bebé a hora fica por baixo do ícone com letra grande
- Persona: avó, mãe na consulta
- Passos para reproduzir: 1. Tamanho "Muito grande". 2. Marcar a Vitamina D como dada. 3. Bebé, Saúde.
- O que aconteceu: lê-se "22/12 14:1" e o ícone tapa o último algarismo. A coluna tem 84 px fixos (`style="width:84px"` em `app.js`) e o texto precisa de 112 px ("Grande": 101 px, o ícone toca no último algarismo).
- O que era esperado: data e hora completas.
- Captura: capturas/7-design/data-hora-sob-icone-pt-xl.jpg, -fr-xl.jpg, -pt-l.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### DES-04: Gráficos semanais em inglês, espanhol e francês com as iniciais dos dias em português
- Persona: todas as que usam en, es ou fr
- Passos para reproduzir: 1. Escolher English (ou Español, Français). 2. Diário, Semana.
- O que aconteceu: por baixo das barras aparece "Q 16, Q 17, S 18, S 19, D 20, S 21, T 22". O código usa a cadeia fixa `'DSTQQSS'` em `vTrends`.
- O que era esperado: iniciais ou abreviaturas na língua escolhida.
- Captura: capturas/7-design/semana-en.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes
- Opinião: mesmo em português, uma só letra repete-se (Q, Q, S, S) e obriga a contar.

### DES-05: Botão de trocar de lado diz "→ Direita" em inglês, espanhol e francês
- Persona: todas as que usam en, es ou fr
- Passos para reproduzir: 1. Escolher outra língua. 2. Alimentar, mama esquerda. 3. Ver o cartão do cronómetro.
- O que aconteceu: "→ Direita" ao lado de "Stop", "Parar" (es) ou "Arrêter".
- O que era esperado: "→ Right", "→ Derecha", "→ Droite".
- Captura: capturas/7-design/cronometro-en.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### DES-06: "Dar outra vez" num medicamento que nunca foi dado
- Persona: pai às 3 da manhã, avó
- Passos para reproduzir: 1. Instalação nova. 2. Antes das 09:00 (ensaiado às 03:10), abrir Bebé, Saúde.
- O que aconteceu: "Vitamina D, Ainda não foi dado" com o botão "Dar outra vez" ao lado.
- O que era esperado: "Marcar como dado" enquanto não houver toma.
- Captura: capturas/7-design/vitamina-dar-outra-vez.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### DES-07: "Apagar" apaga com um toque, sem confirmação e sem "Anular"
- Persona: pai às 3 da manhã, avó
- Passos para reproduzir: 1. Registar uma fralda. 2. Tocar no registo em Hoje. 3. Tocar em "Apagar".
- O que aconteceu: o registo desaparece e surge a mensagem "Apagado" sem qualquer botão. Registar, pelo contrário, oferece "Anular" e "Editar".
- O que era esperado: "Anular" na mensagem de apagado.
- Captura: capturas/7-design/apagado-sem-anular.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes
- Opinião: não experimentei o gesto de deslizar. "Apagar" está encostado a "Guardar".

### DES-08: Erros de formulário só numa mensagem de 3 segundos, por cima do formulário
- Persona: avó
- Passos para reproduzir: 1. Mais registos, Registo de outra hora, Crescimento. 2. Tocar em "Guardar" sem preencher.
- O que aconteceu: "Indica pelo menos uma medida" aparece sobre os campos e desaparece em cerca de 3 s; nenhum campo fica assinalado. O mesmo padrão em "Indica a quantidade em ml", "Há um número que não percebi", "Temperatura fora do intervalo", "Escreve alguma coisa", "Falta o título" e "O fim tem de ser depois do início".
- O que era esperado: texto de erro junto do campo, que fique até ser corrigido.
- Captura: capturas/7-design/erro-em-toast.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes (o facto); a consequência para quem lê devagar é opinião

### DES-09: Alvos menores que 44 px na confirmação do texto escrito ou falado
- Persona: pai com uma mão, avó
- Passos para reproduzir: 1. Na barra de baixo escrever "mamou 10 minutos à esquerda e fez cocó" e Enter.
- O que aconteceu: os "×" que retiram um registo medem 38 x 38 px, os campos da hora 38 px de altura e a zona "editar" da fralda 43 px. Foi o único ecrã do percurso com alvos abaixo de 44 px (critério aplicado a botões, ligações, campos e linhas de interruptor).
- O que era esperado: 44 px ou mais.
- Captura: capturas/7-design/confirmar-texto-pt.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### DES-10: Na mesma folha, a hora aparece cortada em relógio de 12 horas
- Persona: utilizadores com o telemóvel em 12 h (en, sobretudo)
- Passos para reproduzir: os de DES-09, num browser com formato de 12 horas.
- O que aconteceu: lê-se "02:00 |"; o "AM/PM" fica fora do campo (largura fixa de 6.2rem). O campo da medicação em DES-02 corta o mesmo.
- O que era esperado: hora completa.
- Captura: capturas/7-design/confirmar-texto-pt.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes no Chromium de teste; não testado num telemóvel. Em 24 h não se aplica.

### DES-11: Quatro textos abaixo do contraste 4,5:1
- Persona: avó, pai de madrugada
- Passos para reproduzir: medir os ecrãs indicados.
- O que aconteceu: "→ Direita" no cartão do cronómetro (claro): 3,06:1 (17 px, branco sobre rgb 211,126,76). "Refeições · hoje" na resposta do assistente (claro): 4,15:1 (14 px). "Usar em 3 dias" em Leite (ainda mais escuro): 4,32:1 (12,8 px). "Sugestão" em Saúde (ainda mais escuro): 4,35:1 (12,8 px). Todo o restante texto medido passou.
- O que era esperado: 4,5:1 ou mais.
- Captura: capturas/7-design/cronometro-en.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes
- Nota (fora do critério de texto): as linhas e contornos `--line` sobre `--card` têm cerca de 1,26:1 e a calha do interruptor desligado cerca de 1,2:1, abaixo dos 3:1 da WCAG 1.4.11 (valores calculados a partir dos tokens).

### DES-12: Textos de ajuda dos campos cortados
- Persona: avó, todas
- Passos para reproduzir: 1. Hoje, Perguntar. 2. Ver o campo. Também Bebé, Consultas; Ajuda, Compreensão avançada; barra de baixo com letra grande.
- O que aconteceu: "Escreve ou fala a tua pergu" (244 px para 188 px), nas 5 línguas; "Écrivez, parlez ou deman" na barra em "Muito grande". O campo de Perguntar assenta numa faixa branca (`.askin` usa `--card`) sobre a folha cinzenta, e o botão de enviar é um "✓".
- O que era esperado: texto curto que caiba.
- Captura: capturas/7-design/perguntar-campo-cortado.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes
- Opinião: a faixa e o "✓" parecem peças de outro sistema.

### DES-13: No diagnóstico do microfone o rótulo sai uma letra por linha
- Persona: quem pede ajuda por causa da voz
- Passos para reproduzir: 1. Mais, Ajuda, Diagnóstico do microfone.
- O que aconteceu: "Dicas enviadas" escreve-se na vertical ("D i c a s..."), em todas as línguas testadas.
- O que era esperado: rótulo normal, lista por baixo.
- Captura: capturas/7-design/diagnostico-letras-na-vertical.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes

### DES-14: Traduções que ficam em português
- Persona: en, es, fr e pt-BR
- Passos para reproduzir: 1. Em francês, marcar "Vitamine D" como dada. 2. Bebé, Santé. 3. Em pt-BR, Mais, Este celular e Consultas.
- O que aconteceu: o cartão diz "Vitamine D" e o registo por baixo "Vitamina D" (também em inglês). Em pt-BR ficam "Ecrã inicial" (o botão ao lado já diz "tela") e o aviso "Confirmando com o pediatra".
- O que era esperado: o mesmo nome nos dois sítios; "Tela inicial"; "A confirmar" dito de forma natural.
- Captura: capturas/7-design/bebe-saude-fr.jpg, levantamento-pt-BR.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes (Vitamina D); visto uma vez (pt-BR)

### DES-15: No Relógio, o texto do centro fica por baixo dos pontos das fraldas
- Persona: mãe, pai
- Passos para reproduzir: 1. Diário, Relógio, num dia com várias fraldas.
- O que aconteceu: um ponto tapa o fim de "sono · 6 refeições". A legenda do Relógio também não tem "Bruços", que o separador Dia tem.
- O que era esperado: centro livre.
- Captura: capturas/7-design/relogio-texto-sobre-pontos.jpg
- Gravidade: 4
- Confiança: visto uma vez (dados de demonstração)

### DES-16: Gráficos difíceis de ler ou sem estado vazio
- Persona: mãe na consulta, avó
- Passos para reproduzir: 1. Diário, Semana, sem registos e com registos. 2. Bebé, Peso. 3. Perguntar "quanto comeu hoje?".
- O que aconteceu: sem dados, a Semana mostra quatro gráficos de zeros ("0h", "média 0") em vez de uma frase. "Fraldas: xixi / cocó" usa duas cores sem legenda (o cocó a cinzento, `--note`). No crescimento os rótulos têm 9,6 px, sem unidade no eixo nem valor ou data nos pontos. As barras da resposta do assistente têm rótulos de 8 px (`.5rem`) e nenhum valor.
- O que era esperado: estado vazio com frase; legenda; rótulos de 12 px ou mais.
- Captura: capturas/7-design/semana-fraldas-sem-legenda.jpg, grafico-crescimento.jpg, levantamento-night.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes

### DES-17: Três controlos diferentes para ligar/desligar e três para escolher
- Persona: avó
- Passos para reproduzir: 1. Comparar Módulos, Consultas, Lembretes e medicação, Diário, Peso.
- O que aconteceu: interruptor (Módulos), círculo (Consultas, Marcos), caixa quadrada nativa (medicação). Escolha única: segmento com branco elevado (`.seg`, `.sub`) ou pastilha roxa cheia (`.chips`, por exemplo Peso/Comprimento). Acrescentar registos: lista com setas ("Mais registos") e logo a seguir nuvem de pastilhas ("Adicionar registo").
- O que era esperado: um controlo por função.
- Captura: capturas/7-design/levantamento-pt-claro-separadores.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes (facto); o efeito é opinião

### DES-18: Hierarquia fraca: botões soltos e a cor principal igual à do sono (em boa parte opinião)
- Persona: avó, todas
- Passos para reproduzir: 1. Mais, Ajuda e Mais, Dados e privacidade. 2. Ver "Guardar", separador ativo e avatar.
- O que aconteceu: (facto) botões cinzentos de larguras diferentes que quebram linha sem alinhamento; `--sleep` (#5856d6) é ao mesmo tempo a cor do sono, do botão principal, do separador ativo, das pastilhas escolhidas e do "Pai/Mãe". Em Hoje, "Perguntar", "Mais registos" e "Definir a data de nascimento" encostam-se aos cartões sem espaço regular.
- O que era esperado: listas como as de "Mais"; cor de ação separada das categorias.
- Captura: capturas/7-design/ajuda-botoes.jpg, dados-botoes.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes
- Opinião: o que mais parece modelo genérico é a cópia do estilo iOS (cinzento #f2f2f7, cartões brancos iguais, índigo de sistema) e a fila de botões cinzentos. O ícone de "Alimentar" lê-se como um cadeado e "Extração" é um coração. Os quatro botões grandes, a folha de baixo e a linha do tempo são próprios e claros.

## Tokens atuais (`web-beta/app.css`)

| Token | Claro | Noturno | Ainda mais escuro | Madrugada |
|---|---|---|---|---|
| --bg | #f2f2f7 | #0f0b08 | #090604 | #000 |
| --card | #fff | #1c1611 | #140f0b | #0b0504 |
| --ink | #000 | #ecd9bd | #c9b291 | #dc563d |
| --mute | #6c6c70 | #b09a80 | #8c7860 | #d24c35 |
| --line | #e5e5ea | #30261c | #241b14 | #2a0f0a |
| --btn | #e9e9ee | #2b2219 | #1e1711 | #150806 |
| --fill | #f2f2f7 | #241c15 | #1a140f | #0b0504 |
| --feed | #c4510e | #d68b5c | #a86f4e | #d65038 |
| --sleep | #5856d6 | #9299dc | #7a7fb0 | #d65038 |
| --nappy | #0a7d8c | #5fb0a6 | #4a8a82 | #d65038 |
| --pump | #d1255f | #cf85a8 | #9c6a82 | #d65038 |
| --med | #1e7b35 | #7fb383 | #628c66 | #d65038 |
| --temp | #d70015 | #e0817a | #b46b63 | #d65038 |
| --note | #636366 | #b3a48c | #8c806c | #d65038 |
| --tummy | #8a6a00 | #cfa94e | #9f8443 | #d65038 |
| --sym | #9a5220 | #c98d68 | #9b7052 | (não redefinido) |

- Também: --red, --redbg, --amber, --amberbg, --infobg, --on.
- Raios: --r-sm .55rem, --r-md .8rem, --r-lg 1.1rem, --r-xl 1.6rem, --r-full 999px.
- Espaços: --s1 .25, --s2 .5, --s3 .75, --s4 1, --s5 1.5 rem.
- Tipo: cap .8, sub .875, ui .9375, body 1.0625, h3 1.125, h2 1.25, h1 1.375, num 1.7, hero 2.1 rem. Fonte do sistema. Tamanho do texto: 100%, 112,5%, 125%.
- Movimento: --ease, --spring, --soft, --sheet.

### Valores soltos
- Letra fora da escala: 10px (texto dos gráficos), .5, .6em, .7, .85, .95, 1.02, 1.1, 1.15, 1.25, 1.35, 1.4 (3x), 1.5, 1.9, 2, 3.6 rem; e `font-size:13.5px`, `.8rem` em estilos em linha.
- Raios fora dos tokens: 50% (18x), 10px (2x), 12px, 5px, 2px, .2rem (2x), .15rem, 999px escrito à mão.
- Cores fora dos tokens: seis cores de realce `.lgh0` a `.lgh5`; #1c1b22 e rgba brancos no cartão do cronómetro; #fff em interruptores e microfone; várias sombras e véus rgba diferentes.
- Variáveis usadas e nunca definidas: `--card2` e `--acc` (a onda de gravação usa sempre o recurso #3a7, um verde que não existe na paleta); `var(--red,#d33)`.
- `theme-color` de `index.html` e `applyTheme` é #f3f1f6 de dia, diferente de `--bg` #f2f2f7.
- Alturas mínimas de botão: 2.4, 2.6, 2.75 (12x), 2.85, 3, 3.1, 3.2, 3.4, 3.5, 3.6, 3.9, 4.6, 5, 8.6, 9 rem.
- Círculos de ícone: 1.85, 1.9, 2, 2.1, 2.3 e 2.6 rem.
- 237 atributos `style="..."` nos ficheiros JS (sobretudo margens: .6rem, .7rem, .8rem, 10px).

## Indicações para o plano de design (opinião)
1. Uma cor de ação própria, distinta das oito cores de registo.
2. Componentes únicos: linha de lista (ícone, texto, valor), interruptor, segmento, folha com barra de guardar, erro junto do campo.
3. Todas as linhas com botões devem quebrar por falta de espaço (`flex-wrap` com largura mínima do texto), e não só abaixo de 17rem.
4. Gráficos SVG com texto de 12 px, legenda, valores e estado vazio; datas e iniciais sempre pela língua.

## O que funcionou bem
- Contraste de texto muito bom: nos quatro temas e nas 5 línguas só os quatro casos de DES-11 ficaram abaixo de 4,5:1.
- Alvos de toque: fora da folha de DES-09, nada abaixo de 44 px no percurso.
- Sem deslocação horizontal da página em tamanho normal nas 5 línguas; os títulos das folhas e "Fechar" aguentam francês e espanhol.
- Os quatro botões grandes de Hoje e as folhas Alimentar, Fralda e Temperatura: diretos e coerentes em todos os temas.
- Ecrã de madrugada: quatro botões grandes, uma só cor, sem distrações.
- Alerta de febre: hierarquia clara, com 112 e SNS 24.
- Cores das fezes com nome e aviso, sem depender só da cor.
- A letra "Muito grande" passa os botões de Hoje para uma coluna sem os cortar.

## O que não consegui testar
- Telemóvel real (Pixel), fontes do sistema, Safari/iPhone, tamanho de letra do próprio Android a 200%.
- Formato de data e hora em português nos campos nativos (o Chromium de teste usa mm/dd/aaaa e 12 h; não conta como achado, salvo o corte de DES-10).
- Microfone real, gravação em curso ("modo conversa"), sincronização, convites, cópia na nuvem, ecrã bloqueado e notificações nativas.
- Modo "Só ver", ecrã Simples, unidades imperiais, gestos de deslizar, animações (usei movimento reduzido), ecrãs de 320 px.
- PDF gerado (é do agente dos relatórios).
- `alert amber/red` de sincronização e de falta de espaço (não provocados).
