# O convite da família entre o browser e a app (103, com propostas para a 104)

## O que acontecia

Na 102, o Pai mostrou o QR, a Mãe apontou a câmara e os registos não apareceram na app dela. O QR é uma ligação `https://…/#j=<código>`. A câmara entrega-a ao Android, o Android abre-a no browser, e o browser guarda os dados à parte dos da app. Ela entrou na família, mas no browser.

No teste, com o código anterior: quem convida tem 23 registos, o browser recebe 23 e o APK do outro telemóvel fica com 0 (`tests/assistente/convite.test.js`, caso `problema`).

## Porque é que o Android não abre a app

O manifesto do APK nasce do modelo do Capacitor e é completado em `.github/workflows/apk.yml`, `apk-beta.yml` e `aab-play.yml`. Os `intent-filter` são o do ícone (MAIN e LAUNCHER, do modelo) e o do widget (`APPWIDGET_UPDATE`). Nenhum declara `VIEW` com `https`, por isso a app não se oferece para abrir a ligação. Até à 103, o esperado é **browser**. O `server.url` da app não muda isto: só diz que página a app abre.

A parte «7. convite» de `tests/emulador/correr.js` regista-o num Android a sério: quem se declara capaz de abrir a ligação, que atividade ficou à frente depois do `am start`, e se a app continuou sem família. **Ainda não correu**: o emulador só existe no GitHub. O `am start` imita o que a câmara faz, não é a câmara.

## O que muda na 103 (só web-beta)

- Num browser Android fora do APK: «Tens a app instalada?», com «Copiar código» em destaque e «Continuar no browser» em segundo. No APK, no iPhone, no computador e na app instalada pelo browser, tudo como antes.
- O ecrã do convite explica os dois casos, com «Copiar código» e o QR.
- Depois de entrar: «Recebidos N registos», ou porque não chegou nenhum. N conta só o que o servidor deu, o telemóvel leu e está cá. Não conta apagados nem o perfil.
- Um convite só para ver (`AV2`) também se cola em Mais › Família e partilha. Antes, aí só dizia «Esse convite é só para ver».

## Onde fica o código

- O código não vai em nenhum pedido, nem à consola, nem ao diário interno, nem a mensagens (caso `segredo`).
- Depois de entrar fica em `bt:sync`, porque é o acesso à família. Já era assim. Num convite só para ver que espera ligação fica em `pjoin` até entrar. Também já era assim.
- O endereço é limpo com `history.replaceState`. **Mas o histórico do browser guarda a ligação inteira.** Num Chromium de computador com perfil em disco, a tabela `urls` do ficheiro `History` ficou com a ligação `#j=` completa, além da limpa. Também ficou nos ficheiros da sessão. Uma página não consegue apagar isso. Já acontecia antes da 103. Se o histórico do Chrome estiver sincronizado, é de esperar que siga para a conta Google (não foi testado).

## Propostas para a 104

1. **«Ler QR» na app.** Resolve o caso pela raiz: a câmara é a da app e o código nunca passa pelo browser nem pelo histórico. Precisa da permissão da câmara, pedida só ao tocar no botão. A leitura deve ser feita no telemóvel. Aceitar só `#j=` seguido de um código válido e mostrar depois o mesmo «Entrar nesta família?».
2. **«Abrir na app» na página do convite.** Um `intent://` com esquema próprio e o pacote certo, que abre a app com o código. O código passa pelo intent: a parte Android não o pode escrever no logcat nem deixar no intent guardado. Outra app pode declarar o mesmo esquema, por isso o pacote tem de ir no `intent://`.
3. **App Links (a ligação abrir logo na app)** precisa de `/.well-known/assetlinks.json` na raiz do domínio. Em GitHub Pages, a raiz é o repositório `<dono>.github.io`, não este. Só vale a pena se esse repositório existir.
4. **QR sem ligação.** Quando a app souber ler QR, pode haver um QR só com o código, para telemóveis com a app: a câmara do Android mostra texto e o browser não abre.
5. **Convite que expira.** Hoje o código é a chave da família e não tem prazo. Por isso não há mensagem de «convite expirado». Um convite de uso único pede mudanças no servidor.
