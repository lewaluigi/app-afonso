# Como contribuir

Este guia é para quem altera a app, à mão ou com um assistente de IA. Lê-o antes de abrir um pedido de alteração.

## Regra de ouro

Há pessoas a usar a app para registar um bebé real. Nada chega a `web/` sem ter passado por `web-beta/` e sem alguém a ter experimentado num telemóvel.

## Fluxo de trabalho

1. Cria um ramo a partir de `main` (`git checkout -b melhoria-x`).
2. Altera **só** `web-beta/`. Fica publicado em `/beta/`, com dados separados dos da app principal.
3. Abre um pull request. Descreve o que mudou, como testaste e junta uma captura de ecrã em modo claro e em modo noturno.
4. Depois de aprovado e experimentado em `/beta/`, um segundo pull request copia `web-beta/` para `web/`.
5. Nunca faças `push --force` em `main`.

Em cada alteração a ficheiros da app, sobe o número de `V` em `sw.js`. Sem isso, os telemóveis continuam com a versão antiga em cache.

## Estrutura

| Ficheiro | Para que serve |
|---|---|
| `index.html` | Esqueleto e ordem dos scripts |
| `app.css` | Todo o estilo |
| `i18n.js`, `lang.js`, `kb-*.js` | Línguas, país e números de emergência |
| `kb.js` | Guia interno (português) e pesquisa |
| `assist.js` | Sugestões e respostas do assistente |
| `extras.js` | Reserva de leite, voz, PDF, cópias, modo só de leitura, cartão de emergência |
| `app.js` | Dados, sincronização, ecrãs e ações |
| restantes | Lista completa em [ARQUITETURA](docs/ARQUITETURA.md) |
| `sw.js` | Funcionamento sem rede |

## Antes de mexer em X, lê Y e corre Z

| Vais mexer em | Lê primeiro | Corre antes e depois |
|---|---|---|
| Registos, `clean()`, armazenamento | [ARQUITETURA](docs/ARQUITETURA.md), «O caminho de um registo» | `node tools/verificar.js --zona base,dados,copia,salvar` |
| Família, cifra, convites, servidor | ARQUITETURA, «Zonas sensíveis» | `--zona sincronizacao,copia` |
| Cópia, repor, vários bebés | ARQUITETURA, «Zonas sensíveis» | `--zona copia,dados,salvar` |
| Apagar, recuperar, cópias internas | ARQUITETURA, «As três bases do telemóvel» | `--zona salvar,copia,dados` |
| Voz | [ESTADO-VOZ](docs/ESTADO-VOZ.md) | `--zona voz` |
| Ecrãs, cores, gráficos | [DESIGN](docs/DESIGN.md) | `--zona base,app,publicacao` e capturas |
| Textos | [DESIGN](docs/DESIGN.md), «Tom dos textos» | `--zona linguas,publicacao` |
| `sw.js`, atualização | ARQUITETURA, «Zonas sensíveis» | `--zona atualizacao,publicacao` |
| Android nativo, workflows | [HANDOVER](docs/HANDOVER.md), secção 4 | workflow do emulador e `--zona publicacao` |
| Erros e avisos técnicos | [ERROS](docs/ERROS.md) | `--zona app` |

Que teste protege o quê: [MAPA-DE-TESTES](docs/MAPA-DE-TESTES.md). Antes de publicar: `node tools/verificar.js --tudo`.

## Regras de construção

- **Sem dependências.** JavaScript simples, sem bibliotecas, sem passo de compilação e sem pedidos a servidores de terceiros. A política de segurança (CSP) em `index.html` não se alarga.
- **Primeiro o telemóvel.** Tudo funciona sem rede e a 320 px de largura.
- **Dados.** Cada registo tem `id`, `k` (tipo), `ts`, `u` (última alteração) e `by`. Apagar é marcar `x: 1`, nunca remover. Um campo novo tem de ser aceite por `clean()`, que valida tudo o que entra por sincronização ou importação.
- **Compatibilidade.** Um telemóvel com a versão anterior tem de continuar a ler os dados. Não mudes o significado de um campo existente: cria outro.
- **Texto do utilizador** passa sempre por `esc()` antes de entrar em HTML.
- **Privacidade.** Sem nomes próprios, moradas ou dados reais no código, nos testes, nas capturas ou nas mensagens de commit. O repositório é público.
- **Segredos.** Tokens e chaves nunca entram no repositório.

## Texto e línguas

- A app escreve-se em português de Portugal, com o novo acordo ortográfico, a tratar por tu.
- Cada frase nova precisa de uma linha em `lang.js` com inglês, espanhol e francês. Partes variáveis usam `{a}`, `{b}`; números usam `{n}`, `{m}`.
- Um tema novo no guia entra em `kb.js` e nos três ficheiros `kb-*.js`, sempre com a fonte.
- Frases curtas. O botão diz o que faz ("Guardar", "Ligar 112").

## Conteúdo de saúde

- A app orienta, não diagnostica. Nada de doses de medicamentos nem de conclusões sobre o estado do bebé.
- Qualquer valor de referência tem fonte reconhecida (OMS, DGS, SPP, NHS, CDC, AAP, ESPGHAN) indicada no texto.
- Sinais de alarme mostram primeiro os botões de chamada, e só depois a explicação.
- Números de emergência e linhas de saúde vêm de `COUNTRIES` em `i18n.js`. Não escrevas "112" ou "SNS 24" fora das frases em português: a app adapta-os ao país.

## Desenho

- **Registar em 1 ou 2 toques.** Uma funcionalidade nova não pode acrescentar passos aos registos do dia a dia.
- **Uma mão, de noite.** Alvos de toque com pelo menos 44 px, ações principais na metade de baixo do ecrã.
- **Cores, raios, espaços e tamanhos de letra** vêm das variáveis do topo de `app.css`: cores (`--feed`, `--sleep`, `--nappy`, `--temp`, `--line`, `--mute`), raios (`--r-sm`, `--r-md`, `--r-lg`, `--r-xl`, `--r-full`), espaços (`--s1` a `--s5`) e letra (`--t-cap`, `--t-sub`, `--t-ui`, `--t-body`, `--t-h3`, `--t-h2`, `--t-h1`, `--t-num`, `--t-hero`). Não uses valores soltos. Cada componente é definido uma só vez. Vermelho fica reservado para alertas e chamadas.
- **Letra muito grande:** com o texto do sistema perto de 200%, a regra `@container (max-width: 17rem)` de `app.css` passa o que está lado a lado para uma coluna. Um componente novo que ponha coisas lado a lado acrescenta lá a sua versão numa coluna.
- **Modo noturno** é obrigatório em tudo, incluindo gráficos.
- **Animações** curtas (até 300 ms), suaves, e desligadas quando o sistema pede menos movimento.
- **Componentes existentes primeiro:** `card`, `btn`, `seg`, `chips`, `alert`, folha inferior (`openSheet`). Só se cria um componente novo quando nenhum serve.
- **Acessibilidade:** não há botões só com ícone (o texto fica visível); o texto respeita os três tamanhos das Definições e a letra do sistema a 200%; contraste mínimo de 4,5:1 em claro, escuro e madrugada.

## Antes de pedir revisão

- [ ] `node tools/verificar.js` passa
- [ ] Experimentei em modo claro e noturno, a 320 px e a 390 px
- [ ] Experimentei sem rede
- [ ] Vi pelo menos uma língua além do português
- [ ] Os dados antigos continuam a abrir
- [ ] Subi `V` em `sw.js`
- [ ] Não há nomes nem dados reais na alteração
