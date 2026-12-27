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

# Todas as ações

`acoes.txt` tem uma linha por ação da app, com as frases que a devem fazer; `mecanicos.txt` é o único sítio onde se justifica um botão sem
frase. `lista.js` compara os dois com o código (as ações que a app tem a correr, os `data-a` escritos e o inventário da 106), lê cada
frase na página e gera `docs/VOZ-ACOES.md`. Falha se aparecer uma ação sem frase, se sobrar uma linha ou se alguma frase não fizer a sua
ação. Ainda não está na lista do verificar.js: só entra quando todas as ações se fizerem a falar.
