# Contas e sincronização sem GitHub

## Situação atual

Os registos ficam no telemóvel. A sincronização é opcional e usa um repositório privado do GitHub com um token. Serve para a família que criou a app, não para o público.

## Objetivo

Qualquer pessoa instala, usa sem conta e, se quiser partilhar, entra e convida o outro cuidador. Sem GitHub, sem tokens.

## Proposta

**1. Sem conta por defeito.** Tudo local, como hoje. Exportar e importar ficheiro continua disponível.

**2. Família em vez de conta.** Quem quer partilhar cria uma "família" na app. A app gera uma chave de cifra no telemóvel. Os registos são cifrados antes de saírem, por isso o servidor só guarda dados ilegíveis.

**3. Convite por código ou QR.** O segundo cuidador lê o código na app dele. O código leva o identificador da família e a chave. Cada convite tem um papel: registar ou só ver. Retirar o acesso é apagar esse membro.

**4. Entrar com Google ou Apple é opcional** e serve para recuperar o acesso num telemóvel novo, não para ler os dados. A Apple exige "Iniciar sessão com a Apple" quando se oferece Google no iOS.

## O que é preciso na nuvem

| Opção | Vantagens | Limitações |
|---|---|---|
| Supabase (Postgres, UE) | Regras de acesso por linha, plano gratuito, dados na UE, código aberto | Projeto gratuito pausa sem uso |
| Firebase (Firestore) | Sincronização em tempo real e sem rede já incluídas, login Google simples | Dependência da Google, regras mais difíceis de auditar |
| Cloudflare Workers + D1 | Muito barato, simples, rápido | Login e tempo real feitos à mão |

Recomendação: **Supabase na região da UE**, com os registos cifrados no telemóvel. O modelo de dados atual (registos com `id`, `u` e marca de apagado, a alteração mais recente ganha) passa quase sem mudanças: uma tabela `registos(familia, id, u, dados_cifrados)`.

## O GitHub fica para quê

Para o código, os pull requests e a publicação. A sincronização por repositório passa a opção avançada, escondida, para quem já a usa.

## Obrigações que aparecem com contas

- RGPD: dados de saúde de um menor são categoria especial. É preciso consentimento explícito, política de privacidade completa, região UE e forma de apagar a conta e os dados.
- Play Store e App Store: eliminação de conta dentro da app e num endereço web.
- Responsável pelo tratamento identificado (pessoa ou empresa) e contacto.

A cifra no telemóvel reduz muito o risco: uma fuga no servidor não expõe registos legíveis.

## Passos

1. Criar o projeto (tem de ser o dono da app a criar a conta e a guardar as chaves).
2. Camada de sincronização nova em `web-beta/`, ao lado da atual.
3. Convites por código e QR, com papéis.
4. Migração: quem usa GitHub importa os dados para a família nova.
5. Login opcional para recuperação.

## Estado (dezembro de 2026)

Feito na versão de testes, com Supabase gratuito na região da UE (projeto `diario-bebe`).

- Esquema em `supabase/schema.sql`. As tabelas não são acessíveis diretamente: só há quatro funções (criar família, enviar, receber, apagar família).
- Cada família nasce de um segredo aleatório criado no telemóvel. Dele saem o identificador, a chave de escrita (o servidor só guarda o hash) e a chave de cifra (nunca sai do telemóvel). Os registos vão cifrados com AES-GCM.
- Convite para registar: `AF2.` + segredo. Convite só para ver: `AV2.` + identificador + chave de cifra, sem chave de escrita.
- A chave publicável e o endereço do projeto estão em `cloud.js`. São públicos por natureza; a segurança vem das funções e da cifra.
- O GitHub continua disponível nas Definições como opção avançada.

Limites conhecidos:
- Qualquer pessoa pode criar famílias vazias. Se houver abuso, acrescenta-se limite por endereço ou uma verificação.
- Perder todos os telemóveis e todos os convites é perder o acesso aos dados do servidor: não há recuperação, porque o servidor não tem a chave. Convém exportar de vez em quando.
- O plano gratuito pausa o projeto após uma semana sem pedidos.
- Login com Google ou Apple para recuperar o acesso ainda não existe.

## Recuperação e pausa (dezembro de 2026)

- **Recuperação por frase:** nome de utilizador e frase (12 caracteres ou mais) são esticados no telemóvel com PBKDF2 (600 000 voltas). Metade do resultado dá o identificador da entrada no cofre, a outra metade cifra o segredo da família. O servidor não conhece o nome nem a frase, e não há reposição.
- **Pausa do plano gratuito:** `.github/workflows/keepalive.yml` faz um pedido de leitura de dois em dois dias. O GitHub desliga tarefas agendadas após 60 dias sem atividade no repositório; nesse caso basta reativar.
- **Entrar com Google ou Apple:** por fazer. Exige um cliente OAuth criado na Google Cloud pelo dono da app e o segredo colado no Supabase, e na app Android embrulhada o Google bloqueia o login dentro da WebView, por isso precisa de um plugin nativo. A recuperação por frase cobre o mesmo caso sem essas dependências.

## Entrar com Google (dezembro de 2026)

- Cliente OAuth "Aplicação Web" no projeto Google Cloud `pacific-pride-301817`, com retorno para o Supabase. Ecrã de consentimento em modo de testes: só entram os utilizadores de teste listados (até 100). Para abrir ao público é preciso publicar e, provavelmente, passar a verificação da Google.
- A app faz o início de sessão sem bibliotecas (PKCE contra `/auth/v1/authorize` e `/auth/v1/token`). Só usa a sessão para guardar ou ler uma entrada em `gvault`, ligada à conta.
- O segredo da família vai cifrado no telemóvel com uma frase de pelo menos 12 caracteres (as guardadas antes com 8 a 11 continuam a abrir) e o identificador da conta como sal. Sem a frase, nem o Google nem quem gere o servidor o conseguem ler.
- Endereços de retorno permitidos no Supabase: a app principal e `/beta/`.
- Não funciona dentro da app Android embrulhada: o Google bloqueia o início de sessão em WebViews. Aí usa-se o nome e frase, ou o convite.
