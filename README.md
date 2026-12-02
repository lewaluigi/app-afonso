# Diário do bebé

Registo do bebé (0 a 6 meses) para dois pais: mamadas, sono, fraldas, extração de leite, saúde, crescimento, consultas e vacinas. Aplicação web instalável (PWA), offline, com sincronização através de um repositório privado no GitHub.

## Estrutura

- `web/`: a aplicação (HTML, CSS e JavaScript sem dependências).
  - `app.js`: registos, ecrãs e sincronização.
  - `assist.js`: assistente local (sugestões calculadas a partir dos registos e respostas a perguntas).
  - `extras.js`: reserva de leite com prazos, resumo de turno, aviso de sincronização, registo por voz, relatório em PDF e lembretes na versão Android.
  - `kb.js`: guia interno com os valores de referência e a pesquisa. Cada tema indica a fonte.
- `android-src/`: código nativo do APK (widget de registo rápido e entrada das ações do widget).
- `android-src-beta/`: código nativo só do APK de testes (notificação dos cronómetros e cartão no ecrã bloqueado). O workflow `apk-beta.yml` junta-o e regista o plugin.
- `.github/workflows/pages.yml`: publica `web/` no GitHub Pages a cada push.
- `.github/workflows/apk.yml`: gera o APK Android e publica-o em Releases (tag `apk`).

O assistente funciona só no telemóvel, por regras, sem modelo de linguagem e sem enviar dados. Não faz diagnósticos.

## Pôr a funcionar

1. **Pages**: em Settings → Pages, escolher *Source: GitHub Actions*. A app fica em `https://<utilizador>.github.io/<repo>/`.
2. **Repositório de dados**: criar um repositório **privado** e vazio (por exemplo `app-afonso-data`).
3. **Token**: em GitHub → Settings → Developer settings → Fine-grained tokens, criar um token com acesso apenas ao repositório de dados e a permissão *Contents: Read and write*.
4. No primeiro telemóvel: Settings → Sync between phones → indicar `utilizador/app-afonso-data` e o token → *Test and connect*.
5. No segundo telemóvel: no primeiro, tocar em *Copy setup code for the other phone*, enviar o código e colá-lo em *Setup code from the other phone*.

## Instalar

Página para partilhar: https://lewaluigi.github.io/app-afonso/instalar.html

- **iPhone**: abrir no Safari → Partilhar → *Adicionar ao ecrã principal*. Configurar a sincronização dentro da app instalada (o Safari e a app guardam os dados em separado).
- **Android (recomendado)**: abrir no Chrome → *Instalar*. Sem avisos do Play Protect e com atualizações automáticas.
- **Android (APK)**: `afonso.apk` em Releases. É uma versão de lançamento assinada sempre com a mesma chave, por isso as atualizações instalam-se por cima.

## Versão de testes

`https://lewaluigi.github.io/app-afonso/beta/` serve uma cópia de testes com armazenamento próprio (não toca nos dados da versão principal). Vem da pasta `web-beta/` quando ela existe; caso contrário, é igual a `web/`.

## Cópias de segurança e modo só de leitura

- Uma vez por dia, a app guarda `backups/AAAA-MM-DD.json` no repositório de dados e mantém as últimas 14. Repõem-se em Definições → Cópias de segurança.
- Para familiares: criar um segundo token só de leitura (*Contents: Read-only*) e gerar o código de convite em Definições. Quem entra com esse código vê os registos sem os poder alterar.

## Como funciona a sincronização

Cada registo é guardado de imediato no telemóvel. A app envia e recebe alterações do repositório de dados (`data/AAAA-MM.json`, `data/core.json`, `data/miles.json`) alguns segundos depois de cada alteração e a cada 45 segundos enquanto está aberta. Em caso de conflito ganha a edição mais recente de cada registo. Sem rede, as alterações ficam em fila e são enviadas quando a ligação voltar.

## APK: assinatura

O workflow compila uma versão de lançamento (não depurável) assinada com a chave guardada no segredo `DEBUG_KEYSTORE_B64`, e falha se a assinatura não corresponder à chave ou se o APK ficar depurável. O número de versão sobe a cada compilação.

## Avisos

As orientações de segurança da app são gerais e não substituem aconselhamento médico. O calendário de consultas e vacinas vem pré-preenchido e deve ser confirmado com o pediatra.

## Para quem desenvolve

- [Como contribuir](CONTRIBUTING.md): fluxo de trabalho, regras de construção e de desenho
- [Preparação para a Play Store](docs/PLAY_STORE.md)
- [Contas e sincronização sem GitHub](docs/CONTAS_E_SINCRONIZACAO.md)
- [Guião de revisão clínica](docs/REVISAO_CLINICA.md)
