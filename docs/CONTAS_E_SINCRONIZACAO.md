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
