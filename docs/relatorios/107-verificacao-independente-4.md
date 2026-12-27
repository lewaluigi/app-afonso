# 107, quarta volta da verificação independente (commit b1ead1a)

**APROVADA.** No que mudou desde `cefa175` não encontrei registos perdidos ou misturados, medicamento gravado sem confirmação, dose errada sem aviso, falha de privacidade, nem app que não abre.

Trabalhei numa cópia limpa de `b1ead1a0e971f551169be3ff2fff723b9344fb70`, com dados inventados e no navegador de ensaio. Na app só mudou `hjNext`, em `web-beta/hoje.js`. Não voltei a rever a voz.

## 1. O sítio do ícone

Medi 19 680 situações com `icone.js`: 5 línguas, 320 e 412 px, letra a 100% e a 200%, de 35 em 35 minutos ao longo do dia, seis distâncias até à refeição (3 a 175 minutos) e quatro estados (acordado há pouco, acordado há muito, a dormir, sem estado conhecido). Em 880 a refeição já era no dia seguinte e não há ícone.

| | `cefa175` | `b1ead1a` |
|---|---|---|
| Ícone à vista | 18 579 | 18 579 |
| Escondido por falta de sítio | 221 | 221 |
| Em cima de letras, da lua ou sol, de um botão, ou fora do ecrã | 0 | 0 |
| Perto demais (letras a menos de 7,5 ou lua a menos de 5,5) | 15 633 | 119 |
| Menor distância às letras | 1,0 | 1,2 |
| Menor distância à lua ou sol | 0,9 | 1,6 |
| Menor distância à borda do ecrã | 3,3 px | 3,3 px |

As distâncias às letras e à lua são em unidades do desenho do arco, a partir da borda do ícone.

- **As 119 situações apertadas são todas depois das 22h**, com a lua no fim do arco. É o que a decisão 26 prevê. Os 221 escondidos também são depois das 22h; a hora continua escrita na frase por baixo.
- **O arco: «nunca toca» não é verdade, e é de propósito.** Em 2 479 situações o ícone está em cima do arco, na hora certa, como antes. Em 201 fica a meio da faixa (eram 2 912). Nas outras 15 899 está fora dela. Se a intenção era nunca tocar no arco, isso não está feito.

## 2. Toque e leitor de ecrã

`toque.js`, 20 casos (5 línguas, acordado e a dormir, 100% e 200%), nas duas versões:

- O ícone não tem ação, como antes: tocar nele não abre nada nem muda registos.
- A árvore de acessibilidade do navegador é igual nos 20 casos. A hora lê-se na frase «Próxima refeição por volta das...».

## 3. Ensaios

| Ensaio | Resultado |
|---|---|
| `t107-hoje`, com a letra DejaVu Sans | 201/201; o caso `icone` mais duas vezes, 24/24 |
| `t107-hoje`, com o `hoje.js` de `cefa175` | 193/201: falham só as 8 verificações novas, T-107-24b |
| `t107-hoje`, com a letra Inter | **194/201**: falham 7 das 8 T-107-24b |
| `t107-cores`, `-dados-meia`, `-toques` | 129/129, 52/52, 203/203 |

**Nenhum resultado esperado foi afrouxado.** As verificações antigas do ícone têm os mesmos limites; só se acrescentou a T-107-24b.

## 4. Capturas, dados e nomes

- **`capturas.yml` não publica nem escreve no repositório.** Só tem `contents: read` e `actions: read`, descarrega dois APK e guarda as fotografias como artefacto da execução. Arranca à mão ou com um push ao ramo `guarda-107` nas pastas indicadas.
- **As fotografias também vão para o registo da execução**, em texto. São de dados inventados.
- **Vi as 7 imagens novas ou mudadas:** só «Bebé», a inicial «M» e registos inventados. Sem códigos, contas nem dados pessoais, e sem metadados que o digam.
- **Nos ficheiros novos não há chaves nem palavras-passe.** Aparecem o endereço do repositório e o identificador do pacote Android, que contêm um nome próprio; os dois já estavam noutros ficheiros antes deste commit.

## O que ficou por resolver

Tudo baixo. Nada reprova.

- **I-1. A T-107-24b depende da letra instalada.** Com Inter, às 23:05, o ícone fica a cerca de 6 das letras e a 5,6 da lua. A app cumpre a decisão 26 (a folga pode descer), mas o ensaio exige sempre 7,5 e 5,5 e fica vermelho. Com DejaVu passa porque nesses casos o ícone se esconde. Convém o ensaio aceitar a folga menor depois das 22h, ou fixar a letra.
- **I-2. O arco**, como está no ponto 1: confirmar que o ícone em cima dele é o que se quer.

## O que não consegui provar

- **Num telemóvel verdadeiro**, e com a letra Roboto do Android: não a tenho aqui. As capturas do Android não mostram o ícone, porque há uma refeição a decorrer. Com Inter, as mesmas 19 680 situações também deram 0 sobreposições.
- **Com um leitor de ecrã verdadeiro.** Comparei só o que o navegador lhe entrega.
- **A execução do `capturas.yml`** e os resultados do Android: li o ficheiro e o registo guardado, não os repeti.
- **A lista completa de ensaios:** corri só os quatro da tabela.
- **Rede:** os meus guiões têm a rede fechada. Durante os ensaios do repositório houve uma tentativa de ligação à página publicada, recusada pela rede desta máquina; não descobri qual a fez.
- **As voltas anteriores podem ter corrido com a letra Inter**, por um engano meu ao preparar os comandos. Só o descobri agora, e não as repeti.

## Comandos

Com `TZ=Europe/Lisbon` e, para a letra, `FONTCONFIG_FILE` a apontar para uma configuração com DejaVu Sans:

```
git diff cefa175 b1ead1a
node icone.js                          # guião meu; QUAL=<pasta> para a versão antiga
node toque.js                          # guião meu
node tests/assistente/t107-hoje.test.js
git show cefa175:web-beta/hoje.js > web-beta/hoje.js   # noutra cópia, e repetir o ensaio
node tests/assistente/t107-cores.test.js
node tests/assistente/t107-dados-meia.test.js
node tests/assistente/t107-toques.test.js
```
