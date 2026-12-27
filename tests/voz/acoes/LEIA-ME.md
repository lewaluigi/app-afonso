# Frases dos cronómetros e das ações

Uma frase por linha: `língua [a contar] frase => o que se espera`. Só dados inventados.

- `[breast]`, `[sleep,pump]`: o que já está a contar quando a pessoa fala; `[breast:p]` está em pausa.
- O que se espera, pela ordem da frase, separado por `;`: `start:breast/L` (começa, lado esquerdo), `-5` (começou 5 minutos antes),
  `@15:15` (a essa hora), `=120` (quantidade em ml), `start:?` (por identificar), `none` (nada).
- `| texto`: o que sobra da frase e segue para os registos. Sem `|` não se verifica.
- A hora das frases é sempre 16:40.

`cronometros-afinar.txt` serve para desenvolver. `cronometros-avaliar.txt` foi escrito antes de haver código e só se mede: quem corrige
não o lê (o ensaio mostra quantas saem certas, nunca quais). Foi escrito pela mesma mão que escreveu as regras: é uma ajuda, não é um teste
com pessoas.
`cronometros-avaliar-2.txt` tem 44 frases das famílias que o verificador da 107 deixou por resolver, escritas depois da correção e antes de
medir: 7 de 44 antes da correção, 38 de 44 na primeira medida. As seis que falhavam foram lidas para corrigir; os 44 de hoje já não medem nada.

# Todas as ações

`acoes.txt` tem uma linha por ação da app, com as frases que a devem fazer; `mecanicos.txt` é o único sítio onde se justifica um botão sem
frase. `lista.js` compara os dois com o código (as ações que a app tem a correr, os `data-a` escritos e o inventário da 106), lê cada
frase na página e gera `docs/VOZ-ACOES.md`. Falha se aparecer uma ação sem frase, se sobrar uma linha ou se alguma frase não fizer a sua
ação. Corre em «Verificar tudo» (t107-lista).

`acoes-afinar.txt` serve para desenvolver e tem de sair todo certo. Os conjuntos de avaliar, com o resultado da primeira vez que correram:

| Conjunto | O que tem | Primeira vez |
| --- | --- | --- |
| `acoes-avaliar.txt` | 691 frases, sobretudo das ações mais usadas; escritas antes do código, nunca lidas a corrigir | 678 de 691 no fim da afinação |
| `acoes-avaliar-2.txt` | 650 frases das ações raras, que só tinham frases em português, em cinco línguas | 409 de 650 |
| `acoes-avaliar-3.txt` | 93 frases em português europeu, escritas depois de alargar as expressões | 70 de 87, e 0 inventadas em 6 |
| `acoes-avaliar-4.txt` | 161 frases das ações novas da 108; escritas antes das expressões, mas pela mesma mão e na mesma hora: não medem uma frase nova | 159 de 161 |

O segundo e o terceiro foram lidos depois dessa primeira vez para alargar as expressões: o que dão agora já não mede nada de novo. Para
uma frase nova em português, o número a esperar é o do terceiro, cerca de 8 em 10. As frases são todas da mesma mão que escreveu as
regras. Não é um teste com pessoas.

`medir.js` mede as ordens com erros de reconhecimento imitados e, com `--ouvido`, o que um reconhecedor ouviu. `mutar.js` põe erros de
propósito numa cópia, um de cada vez, e confirma que os ensaios os apanham.
