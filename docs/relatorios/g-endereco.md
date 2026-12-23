# O endereço da app não muda (107)

23/12/2026. Testado localmente e contra os dois APK publicados. Não testado no GitHub Actions nem num telemóvel.

## A regra e os erros de propósito

Comando: `node tests/publicacao/endereco.test.js`. Cada caso muda uma coisa numa cópia, e a falha tem de apontar para esse ficheiro e só para ele.

```
✓ sem mudanças, passa
✓ repositório chamado «outro/app-afonso»: falha, sem tocar em ficheiros
✓ repositório chamado «lewaluigi/diario-do-bebe»: falha, sem tocar em ficheiros
✓ repositório chamado «lewaluigi/App-Afonso»: falha, sem tocar em ficheiros
✓ .github/workflows/apk.yml: outro domínio
✓ .github/workflows/apk.yml: outra pasta
✓ .github/workflows/apk.yml: endereço escrito no "server"
✓ .github/workflows/apk.yml: outro nome interno (hostname)
✓ .github/workflows/apk.yml: outro appId
✓ .github/workflows/apk-beta.yml: outro domínio
✓ .github/workflows/apk-beta.yml: outra pasta
✓ .github/workflows/apk-beta.yml: endereço escrito no "server"
✓ .github/workflows/apk-beta.yml: outro nome interno (hostname)
✓ .github/workflows/apk-beta.yml: outro appId
✓ .github/workflows/aab-play.yml: outro domínio
✓ .github/workflows/aab-play.yml: outra pasta
✓ .github/workflows/aab-play.yml: endereço escrito no "server"
✓ .github/workflows/aab-play.yml: outro nome interno (hostname)
✓ .github/workflows/aab-play.yml: outro appId
✓ docs/live/apk.yml: outro domínio
✓ docs/live/apk.yml: outra pasta
✓ docs/live/apk.yml: endereço escrito no "server"
✓ docs/live/apk.yml: outro nome interno (hostname)
✓ docs/live/apk.yml: outro appId
✓ apk-beta.yml: os testes passam a abrir o live
✓ apk-beta.yml: outro applicationIdSuffix
✓ apk-beta.yml: APP_URL trocado mais à frente
✓ apk-beta.yml: deixa de ver o APK pronto
✓ docs/live/apk.yml: deixa de ver o APK pronto
✓ ver-endereco-apk.sh: outro endereço esperado
✓ pages.yml: a pasta dos testes muda de nome
✓ pages.yml: o live sai da raiz
✓ manifest: outro start_url
✓ ARQUITETURA sem o aviso
✓ HANDOVER com outro endereço no aviso
✓ domínio próprio (CNAME): falha
✓ APK do live certo: passa
✓ APK de testes certo: passa
✓ APK de testes com o endereço do live: falha
✓ APK do live com o dos testes: falha
✓ APK com outro domínio: falha
✓ APK sem endereço (a app dentro do APK): falha
✓ APK com hostname: falha
✓ APK sem configuração: falha

44/44
```

Na primeira versão, a regra falhava também sem mudanças. Na segunda, deixava passar dois casos (o live fora da raiz do site e o aviso apagado da ARQUITETURA). Estão os dois corrigidos.

## Os APK publicados hoje

```
$ sh tools/ver-endereco-apk.sh afonso-beta.apk testes
endereço no APK: https://lewaluigi.github.io/app-afonso/beta/ None
$ sh tools/ver-endereco-apk.sh afonso.apk live
endereço no APK: https://lewaluigi.github.io/app-afonso/ None
```

## O que a verificação não faz

- Não impede ninguém de mudar o nome do utilizador ou do repositório nas definições do GitHub. Só impede a publicação seguinte.
- O `.github/workflows/apk.yml` ficou como estava, porque mudá-lo no `main` publica o APK do live. Nesse ficheiro o endereço é visto antes de publicar, mas não dentro do APK pronto. Isso começa quando `docs/live/publicar.sh` puser o `apk.yml` novo.
