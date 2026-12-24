# Play Store: o que está preparado e o que falta

Dezembro de 2026. Nada foi publicado e nenhuma chave foi criada ou lida. Este documento diz o que está pronto no repositório, o que foi verificado e o que só tu podes fazer na Play Console.

## Resumo

| Tema | Estado |
| --- | --- |
| AAB assinado | Workflow manual «Build Android AAB (Play Store, manual)» (`.github/workflows/aab-play.yml`). Usa a chave que já está nos secrets (`DEBUG_KEYSTORE_B64`). Guarda o AAB como artefacto do workflow durante 14 dias. Não envia nada para a Play Store nem para os Releases. |
| Chave de assinatura | **Bloqueio provável.** A chave dos secrets é a mesma do APK e o workflow trata-a como a chave de depuração do Android (alias `androiddebugkey`, palavra-passe `android`). A Play Store recusa bundles assinados com um certificado de depuração. O workflow mostra o dono do certificado e avisa se for «CN=Android Debug». Ver «O que só tu podes fazer». |
| targetSdk | A Play Store pede Android 16 (API 36) para apps novas e atualizações desde 31 de agosto de 2026. O APK atual está no 35. O AAB usa 36 por omissão (pode escolher-se outro número ao correr o workflow). |
| Permissões | O AAB não tem as duas permissões de atualização própria. As restantes estão justificadas abaixo. |
| Textos da ficha | Nas 5 línguas, dentro dos limites de caracteres (secção «Textos da ficha»). |
| Capturas de ecrã | 5 por língua, 1080 × 1920, em `docs/play/capturas/<língua>/`. Geradas com `node tools/capturas-play.js`. |
| Segurança dos dados | Proposta de respostas abaixo. Tens de as confirmar tu na Play Console. |
| App de saúde | Proposta de respostas abaixo. |
| Privacidade | `privacidade.html` revista nesta versão. Ainda é um rascunho: falta o responsável e o contacto. |

## O AAB

### Como correr

GitHub › Actions › «Build Android AAB (Play Store, manual)» › Run workflow. O campo `target_sdk` vem com 36. No fim, o AAB está em «Artifacts», com o nome `bebe-aab-<versão>-<versionCode>`.

### Diferenças em relação ao APK

O ficheiro `aab-play.yml` é gerado a partir de `apk.yml` com `python3 tools/gerar-aab.py`: quem mudar o `apk.yml` corre o script outra vez, e os dois ficam iguais no que é comum. As diferenças:

1. **Sem atualização própria.** A política da Play Store não deixa uma app instalar as suas próprias atualizações. O AAB não leva o `AppUpdatePlugin` nem as permissões `REQUEST_INSTALL_PACKAGES` e `UPDATE_PACKAGES_WITHOUT_USER_ACTION`. A página só procura um APK novo quando o plugin existe (`apkCheck` em `web-beta/extras.js` devolve logo «none» sem ele). Na versão da Play Store, «Procurar atualizações» procura só a parte web, que continua a atualizar-se sozinha como no APK, e a app nativa atualiza-se pela Play Store.
2. **targetSdk e compileSdk** escolhidos ao correr (36 por omissão).
3. **versionCode** 1000 + número da execução, separado do APK (100 + número da execução).

### O que o workflow verifica

- o `targetSdkVersion` pedido;
- a ausência das duas permissões de atualização e da classe `AppUpdatePlugin`;
- a presença do microfone, do widget, do cartão no ecrã bloqueado, do gesto de voltar e das classes da voz, do Gemini Nano, do Vosk e da cópia de segurança;
- desde a versão 102, como no APK: o minSdk abaixo de 26, as classes do ML Kit e do Vosk e a biblioteca `libvosk.so` (arm64);
- que não é uma versão de depuração (`debuggable`);
- que a assinatura é a da chave dos secrets, e o dono do certificado.

### O que não está garantido

- **Compilar com o API 36.** O Capacitor 7 foi feito para o API 35. Só uma execução no GitHub o mostra: o resultado e o link estão no relatório da Parte 5 (`docs/relatorios/p5-RELATORIO.md`).
- **O comportamento com o API 36 não foi testado num telemóvel.** Mudanças do Android 16 que podem tocar na app: o ecrã de ponta a ponta já não se pode desligar (a app já o trata desde o API 35) e o gesto de voltar com pré-visualização (a app já declara `enableOnBackInvokedCallback`).
- **A chave.** Se o certificado for de depuração, a Play Store recusa o envio.

## targetSdk e permissões

Do registo do último APK do live (execução 47873634029, 7 de dezembro de 2026): `minSdk 23`, `targetSdk 35`, `compileSdk 35`, versionCode 121. Estas permissões foram lidas desse registo (`aapt dump badging`).

| Permissão | No APK | No AAB | Para quê |
| --- | --- | --- | --- |
| `INTERNET` | sim | sim | Carregar a app (a página vem do GitHub Pages) e a sincronização opcional. |
| `RECORD_AUDIO` | sim | sim | Registo por voz. Pedida só quando a pessoa toca no microfone. |
| `CAMERA` (a partir da 104) | sim | sim | «Ler QR» do convite da família. Pedida só quando a pessoa toca no botão; a imagem não sai do telemóvel. A câmara não é obrigatória para instalar. |
| `ACCESS_NETWORK_STATE` | sim | sim | Descarregar a voz sem internet só por Wi-Fi, se a pessoa assim quiser. |
| `POST_NOTIFICATIONS` | sim | sim | Cronómetro a contar e lembretes de medicação (vem do plugin de notificações). |
| `RECEIVE_BOOT_COMPLETED` | sim | sim | Repor os lembretes depois de o telemóvel reiniciar (plugin de notificações). |
| `WAKE_LOCK` | sim | sim | Notificações agendadas (plugin de notificações). |
| `com.google.android.apps.aicore.service.BIND_SERVICE` | sim | sim | Gemini Nano no próprio telemóvel (biblioteca ML Kit GenAI). |
| `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` | sim | sim | Interna do AndroidX; não é pedida à pessoa. |
| `REQUEST_INSTALL_PACKAGES` | sim | **não** | Só para o APK se atualizar a partir dos Releases. Restrita na Play Store. |
| `UPDATE_PACKAGES_WITHOUT_USER_ACTION` | sim | **não** | Igual à anterior. |

Não há localização, contactos nem armazenamento: a cópia de segurança usa o seletor de pastas do Android (Storage Access Framework), que não precisa de permissão.

## Textos da ficha

Verificados com `python3 tools/textos-play.py` (título até 30 caracteres, descrição curta até 80, completa até 4000). Revê-os antes de os colar: o nome da app na loja é escolha tua.

### Português (Portugal) · pt-PT

**Título** (14 de 30 caracteres): Diário do bebé

**Descrição curta** (71 de 80): Regista peito, biberões, sono e fraldas a falar. Sem conta obrigatória.

**Descrição completa** (1327 de 4000):

```text
O Diário do bebé ajuda quem cuida de um bebé a registar o dia sem largar o bebé.

Fala ou toca: «biberão de 120 ml às 10», «fralda com cocó», «dormiu das 2 às 4». A app percebe a frase, mostra o que vai guardar e pede confirmação. O que não percebeu fica a amarelo, para corrigires.

O QUE REGISTAS
• Peito (com cronómetro por lado), biberão, leite materno e sólidos
• Sono, fraldas (com a cor das fezes), temperatura e medicação
• Peso, altura e perímetro da cabeça, com as curvas da OMS
• Marcos, consultas, vacinas e perguntas para o pediatra

NO DIA A DIA
• Hoje: a última refeição, o lado seguinte, as horas de sono e os alertas
• Histórico por dia e por semana, com resumo em PDF para o pediatra
• Lembretes de medicação e limites de temperatura
• Assistente com respostas a partir dos teus registos e um guia com dezenas de temas
• Teclado com vírgula, atalhos «há 5, 10, 15, 30 min» e folhas que fecham a deslizar

PRIVACIDADE
• Os registos ficam no teu telemóvel
• Sem conta obrigatória, sem publicidade e sem medição de utilização
• Partilha opcional com a família, cifrada no telemóvel: o servidor não a consegue ler
• Cópia de segurança cifrada numa pasta tua, todos os dias

Funciona em português, português do Brasil, inglês, espanhol e francês.

A app dá orientações gerais e não substitui aconselhamento médico.
```

### Português (Brasil) · pt-BR

**Título** (14 de 30 caracteres): Diário do bebê

**Descrição curta** (78 de 80): Registre mamadas, sono e fraldas falando. Sem conta obrigatória, sem anúncios.

**Descrição completa** (1347 de 4000):

```text
O Diário do bebê ajuda quem cuida de um bebê a registrar o dia sem soltar o bebê.

Fale ou toque: "mamadeira de 120 ml às 10", "fralda com cocô", "dormiu das 2 às 4". O app entende a frase, mostra o que vai salvar e pede confirmação. O que não entendeu fica em amarelo, para você corrigir.

O QUE VOCÊ REGISTRA
• Peito (com cronômetro por lado), mamadeira, leite materno e sólidos
• Sono, fraldas (com a cor das fezes), temperatura e medicação
• Peso, altura e perímetro da cabeça, com as curvas da OMS
• Marcos, consultas, vacinas e perguntas para o pediatra

NO DIA A DIA
• Hoje: a última mamada, o lado seguinte, as horas de sono e os alertas
• Histórico por dia e por semana, com resumo em PDF para o pediatra
• Lembretes de medicação e limites de temperatura
• Assistente com respostas a partir dos seus registros e um guia com dezenas de temas
• Teclado com vírgula, atalhos "há 5, 10, 15, 30 min" e telas que fecham deslizando

PRIVACIDADE
• Os registros ficam no seu celular
• Sem conta obrigatória, sem publicidade e sem medição de uso
• Compartilhamento opcional com a família, criptografado no celular: o servidor não consegue ler
• Backup criptografado numa pasta sua, todos os dias

Funciona em português de Portugal, português do Brasil, inglês, espanhol e francês.

O app dá orientações gerais e não substitui aconselhamento médico.
```

### English · en

**Título** (27 de 30 caracteres): Baby diary: feeds and sleep

**Descrição curta** (65 de 80): Log feeds, sleep and nappies by voice. No account needed, no ads.

**Descrição completa** (1342 de 4000):

```text
Baby diary helps whoever looks after a baby log the day without putting the baby down.

Speak or tap: "bottle of 120 ml at 10", "dirty nappy", "slept from 2 to 4". The app understands the phrase, shows what it will save and asks you to confirm. Anything it did not understand is shown in yellow, so you can fix it.

WHAT YOU LOG
• Breastfeeds (with a timer per side), bottles, expressed milk and solids
• Sleep, nappies (with stool colour), temperature and medication
• Weight, length and head size, with the WHO growth curves
• Milestones, appointments, vaccines and questions for the paediatrician

EVERY DAY
• Today: the last feed, the next side, hours of sleep and alerts
• History by day and week, with a PDF summary for the paediatrician
• Medication reminders and temperature limits
• An assistant that answers from your own entries, and a guide with dozens of topics
• A number pad with decimals, "5, 10, 15, 30 min ago" shortcuts and sheets you swipe down to close

PRIVACY
• Your entries stay on your phone
• No account needed, no ads and no usage tracking
• Optional family sharing, encrypted on the phone: the server cannot read it
• Encrypted backup to a folder you choose, every day

Available in Portuguese (Portugal and Brazil), English, Spanish and French.

The app gives general guidance and does not replace medical advice.
```

### Español · es

**Título** (15 de 30 caracteres): Diario del bebé

**Descrição curta** (77 de 80): Registra tomas, sueño y pañales hablando. Sin cuenta obligatoria ni anuncios.

**Descrição completa** (1380 de 4000):

```text
El Diario del bebé ayuda a quien cuida de un bebé a registrar el día sin soltar al bebé.

Habla o toca: «biberón de 120 ml a las 10», «pañal con caca», «durmió de 2 a 4». La app entiende la frase, muestra lo que va a guardar y pide confirmación. Lo que no entendió queda en amarillo, para que lo corrijas.

QUÉ REGISTRAS
• Pecho (con cronómetro por lado), biberón, leche materna y sólidos
• Sueño, pañales (con el color de las heces), temperatura y medicación
• Peso, talla y perímetro de la cabeza, con las curvas de la OMS
• Hitos, consultas, vacunas y preguntas para el pediatra

EN EL DÍA A DÍA
• Hoy: la última toma, el lado siguiente, las horas de sueño y las alertas
• Historial por día y por semana, con resumen en PDF para el pediatra
• Recordatorios de medicación y límites de temperatura
• Asistente que responde a partir de tus registros y una guía con decenas de temas
• Teclado con coma, atajos «hace 5, 10, 15, 30 min» y hojas que se cierran deslizando

PRIVACIDAD
• Los registros se quedan en tu móvil
• Sin cuenta obligatoria, sin publicidad y sin medición de uso
• Compartir con la familia es opcional y va cifrado en el móvil: el servidor no puede leerlo
• Copia de seguridad cifrada en una carpeta tuya, todos los días

Disponible en portugués (Portugal y Brasil), inglés, español y francés.

La app da orientaciones generales y no sustituye el consejo médico.
```

### Français · fr

**Título** (15 de 30 caracteres): Journal de bébé

**Descrição curta** (68 de 80): Notez tétées, sommeil et couches à la voix. Sans compte obligatoire.

**Descrição completa** (1506 de 4000):

```text
Journal de bébé aide la personne qui s'occupe d'un bébé à noter la journée sans poser le bébé.

Parlez ou touchez : « biberon de 120 ml à 10 h », « couche sale », « a dormi de 2 h à 4 h ». L'app comprend la phrase, montre ce qu'elle va enregistrer et demande de confirmer. Ce qu'elle n'a pas compris est en jaune, pour que vous le corrigiez.

CE QUE VOUS NOTEZ
• Tétées (avec un chrono par côté), biberons, lait maternel et solides
• Sommeil, couches (avec la couleur des selles), température et médicaments
• Poids, taille et périmètre crânien, avec les courbes de l'OMS
• Étapes, consultations, vaccins et questions pour le pédiatre

AU QUOTIDIEN
• Aujourd'hui : le dernier repas, le côté suivant, les heures de sommeil et les alertes
• Historique par jour et par semaine, avec un résumé en PDF pour le pédiatre
• Rappels de médicaments et limites de température
• Un assistant qui répond à partir de vos entrées, et un guide avec des dizaines de sujets
• Pavé numérique avec virgule, raccourcis « il y a 5, 10, 15, 30 min » et fenêtres qui se ferment en glissant

CONFIDENTIALITÉ
• Vos entrées restent sur votre téléphone
• Sans compte obligatoire, sans publicité et sans mesure d'utilisation
• Partage facultatif avec la famille, chiffré sur le téléphone : le serveur ne peut pas le lire
• Sauvegarde chiffrée dans un dossier de votre choix, chaque jour

Disponible en portugais (Portugal et Brésil), anglais, espagnol et français.

L'app donne des conseils généraux et ne remplace pas un avis médical.
```


## Capturas de ecrã

`node tools/capturas-play.js [url] [pasta]` abre a app com os dados de demonstração e tira 5 capturas por língua, em 1080 × 1920 (9:16, o formato de telemóvel da Play Store):

1. `1-hoje.png`: o ecrã Hoje;
2. `2-historico.png`: o Diário;
3. `3-crescimento.png`: o separador Bebé, com as curvas da OMS;
4. `4-refeicao.png`: a folha de uma refeição, com as sugestões;
5. `5-copia-cifrada.png`: a cópia de segurança cifrada.

Estão em `docs/play/capturas/pt`, `pt-BR`, `en`, `es` e `fr`. São da app no browser (a mesma página que o APK abre), sem a barra de estado do Android. O nome do bebé é «Bebé» e os registos são de demonstração.

Também é preciso um ícone de 512 × 512 e uma imagem de destaque de 1024 × 500. Não os fiz: o ícone de 512 sai dos ficheiros de `android-res/`, mas a imagem de destaque é uma escolha de desenho tua.

## Segurança dos dados (proposta)

Respostas propostas para o formulário «Segurança dos dados» da Play Console, de acordo com o código desta versão. Confirma-as tu: és tu quem responde pela declaração.

**A app recolhe ou partilha algum dos tipos de dados exigidos?** Sim, só quando a pessoa usa funções opcionais.

| Tipo de dados | Recolhido | Partilhado | Opcional | Para quê | Notas |
| --- | --- | --- | --- | --- | --- |
| Saúde e fitness › Informações de saúde | Sim | Não | Sim | Funcionalidade da app | Só com a sincronização da família ou a ligação para o pediatra. Cifrado no telemóvel; o servidor não o consegue ler. |
| Informações pessoais › Endereço de email | Sim | Não | Sim | Gestão da conta | Só na recuperação com a conta Google (o Supabase guarda o email da conta). |
| Informações pessoais › Nome | Sim | Não | Sim | Gestão da conta | Só na recuperação com a conta Google: o Supabase Auth guarda normalmente o nome e a fotografia do perfil que a Google entrega. Não o confirmei no projeto real: vê em Authentication › Users. |
| Informações pessoais › IDs de utilizador | Sim | Não | Sim | Gestão da conta | O identificador da conta Google, nas mesmas condições. |
| Ficheiros e documentos / registos sem cifra | Sim | Não | Sim | Funcionalidade da app | Só para quem ainda tem a sincronização antiga por repositório GitHub, que desde a versão 103 já não pode ser ligada: os registos vão **sem cifra** para um repositório privado na conta GitHub da própria pessoa, até carregar em «Passar para a família cifrada». |
| Áudio › Gravações de voz | Não | Não | | | O áudio vai para o reconhecimento de voz do Android ou do browser, não para a app. A voz sem internet (Vosk) fica no telemóvel. |
| Localização | Não | Não | | | As coordenadas só aparecem no ecrã de emergência e não saem do telemóvel. |

- **Os dados são encriptados em trânsito?** Sim (HTTPS), e os registos também são cifrados no telemóvel antes de saírem.
- **As pessoas podem pedir a eliminação dos dados?** Sim, na app (desde a versão 102), em Mais › Família e partilha: «Apagar a família do servidor» (os registos cifrados), «Apagar a conta Google do servidor» (a conta, o email e o acesso guardado nela) e «Apagar o acesso com nome e frase». A conta Google apaga-se com a função `gaccount_del()` do `supabase/schema.sql` (versão 2 do esquema).
- **Eliminação de contas (política da Play Store).** A app deixa criar uma conta (a da recuperação com Google), por isso a Play Store pede um caminho na app e um endereço web. Na app: o botão acima. Na web: a página de privacidade, secção «Como apagar» (`…/privacidade.html#apagar`), que explica o caminho pela app aberta no browser e indica o contacto. **O contacto está por preencher.**
- **O servidor vê metadados.** O identificador de cada registo inclui a hora a que foi criado, e a hora da última alteração vai às claras. A página de privacidade diz isto.
- **Publicidade, análise de utilização, partilha com terceiros:** não.

Dúvida que não consigo resolver: a Play Store trata de forma diferente os dados cifrados de ponta a ponta. Como só a família tem a chave, pode ser que a sincronização nem conte como «recolha». A proposta acima é a mais conservadora (declarar). Se quiseres declarar menos, confirma primeiro nas regras da Play Console.

## App de saúde (proposta)

A Play Console pede a declaração de apps de saúde. Respostas propostas:

- **Funcionalidades de saúde:** registo de dados de saúde de um bebé (alimentação, sono, fraldas, temperatura, medicação, crescimento), lembretes de medicação e um guia com informação geral.
- **Não é um dispositivo médico** e não faz diagnósticos. A app diz isto na ficha, no assistente e na página de privacidade.
- **Não usa a Health Connect.**
- **Público-alvo:** adultos (pais e cuidadores). Na secção «Público-alvo e conteúdo», escolhe 18 ou mais anos: assim a app não entra nas regras das apps para crianças.
- **Classificação de conteúdo:** questionário da IARC. Não há violência, conteúdo sexual, jogos de azar nem compras. Há informação médica geral.

## Privacidade

- Página: `https://lewaluigi.github.io/app-afonso/privacidade.html` (é a que vai na ficha da Play Store).
- Revista nesta versão para dizer o que a app faz hoje: sincronização da família cifrada, recuperação com nome e frase ou com Google, ligação para o pediatra, cópia de segurança cifrada e os serviços de terceiros (Supabase, Google, reconhecimento de voz, GitHub).
- **Reescrita na versão 102** depois da verificação independente: o que fica no telemóvel, no servidor, na cópia de segurança e na ligação para o pediatra, o que a conta Google guarda, os metadados que o servidor vê, a sincronização antiga sem cifra e como apagar cada coisa.
- Só existe em português; a ficha está em 5 línguas.
- **Continua a ser um rascunho:** o responsável e o contacto estão marcados na página como «POR PREENCHER», e convém uma revisão jurídica. A Play Store exige um contacto.
- A página que vai na ficha é a do live: só fica igual a esta depois de a versão ser publicada no live.

## A chave de assinatura: passos

Não mudei a chave nem criei nenhuma. O workflow do AAB assina com a chave que já está nos secrets (`DEBUG_KEYSTORE_B64`), a mesma do APK. Estes são os passos para decidires tu:

1. **Ver que chave é.** Corre o workflow do AAB uma vez. No resumo da execução aparece «Certificado: Owner: …». Se disser `CN=Android Debug`, é um certificado de depuração e a Play Store recusa o envio. Se for outro nome, a chave pode servir de chave de envio e podes saltar para o passo 4.
2. **Criar uma chave de envio tua** (só se o passo 1 mostrar um certificado de depuração), no teu computador, com o `keytool` do Java: `keytool -genkeypair -v -keystore envio.jks -alias envio -keyalg RSA -keysize 4096 -validity 10000`. Escolhe tu as palavras-passe e guarda o ficheiro e as palavras-passe fora do repositório, num sítio seguro. Sem esta chave não podes enviar atualizações.
3. **Pô-la nos secrets do repositório** (GitHub › Settings › Secrets and variables › Actions) com nomes novos, por exemplo `UPLOAD_KEYSTORE_B64` (o ficheiro em base64), `UPLOAD_KEYSTORE_PASS` e `UPLOAD_KEY_ALIAS`. Não apagues nem mudes o `DEBUG_KEYSTORE_B64`: o APK dos Releases continua a usá-lo, e os telemóveis que já têm o APK só aceitam atualizações assinadas com a mesma chave. Depois é preciso mudar o passo de assinatura do `aab-play.yml` (e o `tools/gerar-aab.py`) para usar esses secrets; pede-mo quando lá estiverem.
4. **Assinatura de apps do Google Play.** Ao criar a app na Play Console, aceita a assinatura gerida pela Google: a Google guarda a chave final da app e tu só usas a chave de envio. Se a perderes, a Google pode trocá-la a teu pedido.
5. **APK e Play Store não se misturam no mesmo telemóvel.** A app da Play Store fica assinada pela Google e o APK dos Releases com a chave dos secrets. Têm o mesmo nome de pacote (`pt.afonso.tracker`), por isso o Android não deixa instalar uma por cima da outra: para passar do APK para a Play Store é preciso desinstalar o APK (os registos ficam no telemóvel só se houver uma cópia de segurança ou a sincronização da família; faz uma cópia antes).

## O que só tu podes fazer

1. **Criar a conta de programador** na Play Console (com o pagamento único e a verificação de identidade) e a app, com o nome `pt.afonso.tracker`.
2. **A chave de envio:** ver «A chave de assinatura: passos», acima.
3. **Correr o workflow do AAB** e descarregar o artefacto.
4. **Enviar o AAB** para um teste interno na Play Console. As contas pessoais novas têm de fazer primeiro um teste fechado, com várias pessoas e durante vários dias, antes de poderem publicar.
5. **Preencher a ficha:** textos (acima), capturas, ícone de 512 × 512, imagem de destaque, categoria (sugestão: Parentalidade), email de contacto e a ligação para a privacidade.
6. **Preencher as declarações:** segurança dos dados, app de saúde, público-alvo, classificação de conteúdo, anúncios (não) e acesso à app (não precisa de conta).
7. **Completar a página de privacidade** com o responsável e o contacto.
8. **Login com Google para outras pessoas:** enquanto a app Google estiver em modo de teste na consola da Google, só as contas que lá juntaste conseguem usar a recuperação com Google. Para toda a gente, é preciso publicar o ecrã de consentimento. Não mexi na consola da Google.
9. **Decidir o nome** na loja e se a app sai também como APK (os Releases continuam a funcionar).
