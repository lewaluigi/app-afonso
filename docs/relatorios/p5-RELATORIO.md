# Parte 5: preparar a Play Store (e correções das verificações das Partes 3 e 4)

Versão 101 · 7 de dezembro de 2026 · ramo `ccr-19acc4e3-t9x3ul`, no commit que traz este relatório. Os testes foram corridos neste ciclo sobre esse código; as saídas estão nesta pasta (`p5-*`).

## O que piorou (primeiro)

Nada nos números da voz: o essencial ficou a zero e as conversas longas dão exatamente os mesmos números da versão 100 nas duas sementes (`p5-conversas-4242.md`, `p5-conversas-9191.md`), mesmo sem as três proteções que tirei.

Uma coisa que não é um número da app, mas que tens de saber: **o `supabase/schema.sql` mudou outra vez** (o `schema_version()` passou a ver as funções pela assinatura). Se já correste o da versão 100, corre este por cima: pode ser repetido sem perder dados. A resposta tem o mesmo formato; a diferença é que a versão nova não se deixa enganar por uma função com o mesmo nome e outros argumentos. A sincronização e o resto não dependem disto.

## O que mudou

### Parte 5: Play Store

Os pormenores e os passos que só tu podes fazer estão em `docs/PLAY_STORE.md`.

1. **Workflow manual para o AAB assinado** (`.github/workflows/aab-play.yml`, «Build Android AAB (Play Store, manual)»). Só corre quando o mandas correr, guarda o AAB como artefacto durante 14 dias e não envia nada para a Play Store nem para os Releases. É gerado a partir do `apk.yml` por `tools/gerar-aab.py`, para os dois não se afastarem. Diferenças em relação ao APK: sem a atualização própria (sem o `AppUpdatePlugin` e sem as permissões `REQUEST_INSTALL_PACKAGES` e `UPDATE_PACKAGES_WITHOUT_USER_ACTION`, que a Play Store não deixa), targetSdk e compileSdk 36 por omissão, versionCode 1000 + número da execução. No fim verifica no próprio bundle o targetSdk, as permissões, que não é uma versão de depuração, as classes da app e a assinatura.
2. **A chave: não mudei nem criei nenhuma.** O AAB é assinado com a chave que já está nos secrets (`DEBUG_KEYSTORE_B64`). O workflow mostra o dono do certificado e avisa se for de depuração, porque a Play Store recusa esses. Os passos para decidires estão em `docs/PLAY_STORE.md`, «A chave de assinatura: passos».
3. **targetSdk e permissões.** O APK do live está no targetSdk 35 (lido do registo da execução 47873634029). A Play Store pede 36 para apps novas e atualizações; o AAB usa 36. A tabela das permissões, com o que cada uma faz e se vai no AAB, está em `docs/PLAY_STORE.md`. O APK dos Releases fica no 35: não o mudei.
4. **Textos da ficha** nas 5 línguas (`tools/textos-play.py`), dentro dos limites da Play Store (título 30, descrição curta 80, completa 4000).
5. **Capturas de ecrã**: 25, 1080 × 1920, 5 por língua (`tools/capturas-play.js`, em `docs/play/capturas/`): Hoje, Diário, curvas de crescimento, folha da refeição e cópia cifrada.
6. **Segurança dos dados, app de saúde e privacidade**: propostas de respostas em `docs/PLAY_STORE.md`. A página `privacidade.html` foi revista para dizer o que a app faz hoje (sincronização cifrada no Supabase, recuperação com nome e frase ou com Google, ligação para o pediatra, cópia cifrada, Vosk e Gemini Nano no telemóvel). Continua sem o responsável e o contacto, que só tu podes pôr.

### Correções da verificação independente da Parte 3 (cópia de segurança)

1. **Vários bebés no mesmo telemóvel.** Cada bebé tem os seus ficheiros na pasta (`bebe-copia-…` para o primeiro, `bebe-copia-b2-…` para o segundo). «Ficam as 7 mais recentes» e a lista para repor só veem as do próprio bebé. A pasta é uma só para a app (o Android guarda uma): escolher outra num bebé passa a ser a de todos, a folha diz isso, e «Desligar» num bebé não larga a pasta enquanto outro a usar.
2. **No browser, a chave das cópias desaparecida** (dados do site limpos) é dita logo em Hoje quando a app abre, mesmo com o lembrete semanal escondido, e o aviso não se esconde com ×.
3. **`reais.txt` não pode encolher em silêncio**: uma linha mal escrita ou menos de 24 frases fazem falhar o voz-essencial.

### Correções da verificação independente da Parte 4 (diagnóstico do servidor)

Explicadas em `p4-RELATORIO.md`, «Depois da verificação independente»: funções vistas pela assinatura, só `PGRST202` conta como esquema antigo, 401 e 403 dizem o que correr, tipos errados dão «não se percebe», 10 segundos de tempo limite.

### Voz: três proteções a menos

Como pediste, tirei as três proteções da regra dos dois biberões sem ml que os erros de propósito 2, 4 e 5 da Parte 3 desligavam: a palavra de medicamento ou febre à mesma distância que a do leite, o número corrigido a seguir e um número ao pé de uma quantidade já dita com ml. Antes de as tirar confirmei que não mudavam nenhum resultado: o essencial ficou a zero e as conversas longas deram números iguais, linha a linha, nas duas sementes e nas 5 línguas.

Com frases escritas à mão, duas dão agora um resultado diferente (nenhuma das duas está nos conjuntos de teste, nem vem do Pixel):
- «febre e 120 de leite materno e 30 de fórmula»: antes, um só biberão de 30 ml de leite materno (errado); agora, os dois biberões certos e a nota da febre.
- «bebeu 120 de leite materno e 30 de leite artificial, ao todo 150 ml»: errado antes e depois, de formas diferentes (antes perdia os 30 ml, agora junta uma nota).

## Testes

### Testado aqui (este contentor)

| Teste | Resultado | Saída |
|---|---|---|
| `tests/play/verificar.py` (novo) | 51/51, exit 0 | `p5-testes-saida.txt` |
| `tests/assistente/copia.test.js` | 146/146, exit 0 | `p5-testes-saida.txt` |
| `tests/assistente/servidor.test.js` | 109/109, exit 0 | `p5-testes-saida.txt` |
| `tests/servidor/esquema.sh` (Postgres 16 local) | 15/15, exit 0 | `p5-testes-saida.txt` |
| Os outros 26 testes de `tests/assistente/` e `tests/voz/ponta-a-ponta.test.js` | todos com exit 0, incluindo o `tempo.test.js` (máximo 57 ms) | `p5-testes-saida.txt` |
| `dados-live.test.js` contra o live 100 (`15163dd`) e o live 99 (`9898bc3`) | 7/7 e 7/7 | `p5-testes-saida.txt` |
| Voz essencial | tudo a zero, exit 0; tabela igual, linha a linha, à da versão 100 | `p5-voz-essencial.md` |
| Conversas longas, sementes 4242 e 9191 | iguais às da versão 100 | `p5-conversas-4242.md`, `p5-conversas-9191.md` |

Na bateria final, o `tempo.test.js` passou à primeira; não foi preciso repeti-lo sozinho.

### Testado no GitHub

| Execução | Resultado |
|---|---|
| Build Android APK (testes), push do `b770196`: https://github.com/lewaluigi/app-afonso/actions/runs/47900722761 | falhou ao arrancar (`startup_failure`, sem nenhum trabalho criado) |
| Deploy web app, push do `b770196` | não chegou a aparecer |
| Build Android AAB, 1.ª vez: https://github.com/lewaluigi/app-afonso/actions/runs/47900611938 | falhou ao arrancar (`startup_failure`) |
| Deploy web app, à mão: https://github.com/lewaluigi/app-afonso/actions/runs/47900873600 | sucesso (voz-essencial e deploy) |
| Build Android APK (testes), à mão: https://github.com/lewaluigi/app-afonso/actions/runs/47901111694 | sucesso (modelos, voz-essencial, apk); `afonso-beta.apk` nos Releases às 19:54 UTC |
| Build Android AAB, à mão, targetSdk 36: https://github.com/lewaluigi/app-afonso/actions/runs/47901131091 | sucesso: AAB de 9,4 MB, minSdk 23, targetSdk e compileSdk 36, versionCode 1002, sem as permissões de atualização própria, artefacto `bebe-aab-100-1002` até 21 de dezembro |

As três falhas ao arrancar não deixaram registo nenhum; voltei a lançar os mesmos workflows, sem mudar nada, e arrancaram. Leio isto como um problema passageiro do GitHub, mas não o consigo provar.

**O AAB está assinado com um certificado de depuração** (`CN=Android Debug, O=Android, C=US`, lido no registo da execução). A Play Store recusa-o: é preciso a chave de envio (passos em `docs/PLAY_STORE.md`). O AAB diz «versão 100» porque abre o live, que nessa altura estava na 100.

### Não testado

- **O AAB na Play Console.** Não tenho conta nem posso enviar nada. Não sei se a Play Store aceita o certificado dos secrets (provavelmente não, se for de depuração).
- **O AAB num telemóvel**, e a app com o targetSdk 36 num Android 16.
- **As capturas** são da app no browser (Chromium), sem a barra de estado do Android.
- **As propostas de segurança dos dados e de app de saúde** são a minha leitura do código e das regras; quem responde por elas és tu.
- **Vários bebés com uma pasta real no Android**: testado com o plugin falso.

## Testes que mudaram

1. **`tests/play/verificar.py` (novo).** 51 verificações: o `aab-play.yml` igual ao que o gerador produz, só manual, targetSdk 36, permissões só de leitura, sem Releases, sem atualização própria, só a chave dos secrets, textos nos limites e iguais aos de `docs/PLAY_STORE.md`, 25 capturas 1080 × 1920, a página de privacidade atual. Afinei uma verificação durante o ciclo: «não publica nos Releases» apanhava o download do `bundletool` (um endereço com `/releases/`); passou a procurar só publicações (`gh release create`, a API de releases, permissões de escrita).
2. **`tests/assistente/copia.test.js`: 128 → 146.** Antes: aceitava qualquer número de voltas a partir de 100 000, não testava uma palavra-passe de exatamente 8 caracteres, o lembrete só aos 3 e aos 8 dias, procurava a palavra-passe só no `localStorage`, e da espera depois de uma falha só via a primeira tentativa. Depois: exige 250 000 voltas; ativa o browser com 8 caracteres; lembrete aos 6,9 dias escondido e aos 7 dias de volta; procura a palavra-passe no `localStorage`, no `sessionStorage` e no IndexedDB; 14 minutos depois de uma falha não tenta e 16 minutos depois tenta. Casos novos: dois bebés (secção E, 10 verificações) e a chave desaparecida no browser. O resto ficou igual.
3. **`tests/assistente/servidor.test.js`: 65 → 109; `tests/servidor/esquema.sh`: 11 → 15.** Explicado em `p4-RELATORIO.md`. Além dos casos novos: tirei a exceção que dispensava o caso «certo» de dizer que a app continua a funcionar, e uma linha sem efeito.
4. **`tests/voz/conjuntos/reais.js` e `correr.js`.** Antes: uma linha que não se lia era ignorada. Depois: para a execução com o número da linha; com menos de 24 frases, o essencial sai com o código 2.

## Erros de propósito

### Parte 5 (`p5-erros-de-proposito.py`, saída em `p5-erros-de-proposito-saida.txt`)

| Erro | Apanhado | Como |
|---|---|---|
| 1. o AAB volta a pedir a permissão de instalar as suas próprias atualizações | sim | 50/51 |
| 2. o `aab-play.yml` mudado à mão com targetSdk 35 | sim | 49/51 (diferente do gerado e não é 36) |
| 3. o workflow do AAB passa a correr em cada push | sim | 50/51 |
| 4. a descrição curta em francês passa dos 80 caracteres | sim | 49/51 |
| 5. o AAB passa a ser assinado com outra chave | sim | 50/51 |
| 6. o AAB volta a levar o plugin de atualização própria | sim | 50/51 |
| 7. as capturas saem com 1080 × 1800 | sim | 26/51 |

### Cópia de segurança (`p5-copia-erros-de-proposito.py`, saída em `p5-copia-erros-de-proposito-saida.txt`)

Os 10 erros da verificação independente da Parte 3 (A a J, copiados do script dela sem mudanças) e 3 novos (K a M). Todos apanhados.

| Erro | Na versão 99 | Na versão 101 |
|---|---|---|
| A. 100 000 voltas em vez de 250 000 | não | sim, 145/146 |
| B. mínimo de 12 caracteres | não | sim, o teste para (exit 2) depois de 4 falhas |
| C. lembrete do browser ao fim de 3,5 dias | não | sim, 145/146 |
| D. palavra-passe em `sessionStorage` | não | sim, 145/146 |
| E. aviso só aos 10 dias | sim | sim, exit 2 |
| F. espera 24 h depois de uma falha | não | sim, 145/146 |
| G. repor ressuscita os apagados | sim | sim, 141/146 |
| H. a chave pode ser lida de volta | sim | sim, 145/146 |
| I. a contagem de 20 ignora edições | sim | sim, 142/146 |
| J. «Desligar» não apaga a chave | sim | sim, 145/146 |
| K. «ficam 7» conta as cópias de todos os bebés | | sim, 144/146 |
| L. «Desligar» num bebé larga a pasta de todos | | sim, 145/146 |
| M. no browser, a chave desaparecida não é dita | | sim, 145/146 |

### Diagnóstico do servidor (`p5-servidor-erros-de-proposito.py`, saída em `p5-servidor-erros-de-proposito-saida.txt`)

Os 9 erros da verificação independente da Parte 4 (A a I). Na versão 100, só o H era apanhado; na 101, todos.

| Erro | Apanhado | Como |
|---|---|---|
| A. a cópia do diagnóstico leva a família e as chaves | sim | 107/109 |
| B. sem rede aparece como esquema antigo | sim | 108/109 |
| C. a app deixa de verificar `fam_delete` | sim | 108/109 |
| D. «Pronto.» por traduzir | sim | 106/109 |
| E. repetir o `schema.sql` apaga os registos | sim | `esquema.sh` 14/15 |
| F. uma função com o mesmo nome noutro esquema ou com outros argumentos conta | sim | `esquema.sh` 13/15 |
| G. um erro que não é 5xx aparece como «Sem ligação» | sim | 108/109 |
| H. a app espera a versão 2 do esquema | sim | 105/109 |
| I. «denied» deixa de ser lido | sim | 108/109 |

### Voz

(`p5-voz-erros-de-proposito.py`, saída em `p5-voz-erros-de-proposito-saida.txt`.) Os erros 2, 4 e 5 da Parte 3 desligavam as três proteções que tirei: já não há onde os aplicar. Os outros quatro foram refeitos para o código da 101 e corridos numa cópia, contra o voz-essencial.

| Erro | Apanhado | Como |
|---|---|---|
| 1. a regra dos dois leites sem ml desligada | sim | exit 1, regressões nas 5 línguas (pt 29/32) |
| 3. o número depois de «às», «pelas», «at» deixa de ser hora | sim | exit 1, 2 frases em espanhol |
| 6. o leite tem de vir logo a seguir ao número | sim | exit 1, regressões nas 5 línguas |
| 7. a regra volta a ser larga (um biberão sozinho) | **não** no essencial, como na Parte 3 | só nas conversas longas, que não bloqueiam (`p5-voz-erro7-conversas-4242.md`): «não percebi» pt 56 → 60 e pt-BR 69 → 76, as outras línguas iguais |

## Resultado final

Critérios verdes: bateria completa com exit 0, `verificar.py` 51/51, `copia.test.js` 146/146, `servidor.test.js` 109/109, `esquema.sh` 15/15, voz essencial a zero e igual à da 100, conversas longas iguais às da 100. Erros de propósito: os 7 da Parte 5, os 13 da cópia e os 9 do servidor apanhados; da voz, 3 em 4 no essencial e o quarto nas conversas longas.

O AAB e a verificação independente desta parte estão em «Testado no GitHub» e em `p5-verificacao-independente.md`, quando existirem.

## O que não está garantido

- **Que a Play Store aceite o AAB.** O mais provável é recusar o certificado dos secrets, se for de depuração; nesse caso é preciso a chave de envio (passos em `docs/PLAY_STORE.md`).
- **O comportamento com o targetSdk 36 num Android 16 real.**
- **As respostas dos formulários da Play Console** (segurança dos dados, app de saúde): são propostas.
- **Vários bebés com a pasta real do Android** e o seletor de pastas: só com o plugin falso.
- **O diagnóstico contra o Supabase real**: continua testado com o servidor imitado e com um Postgres local.

## Depois da verificação independente

O relatório da verificação está em `p5-verificacao-independente.md`, copiado sem mudanças. Os testes desta parte passaram também na cópia limpa, mas **dos 8 erros de propósito do verificador só 2 foram apanhados**: o `verificar.py` só procura textos e tamanhos, e o `esquema.sh` não testa o apagar da família.

Confirmei eu próprio os dois problemas mais graves:
- **A sincronização por repositório GitHub ainda se pode ligar** (Mais › Sincronização › Avançado) e envia os registos sem cifra. A página de privacidade diz que tudo o que sai do telemóvel sai cifrado.
- **A conta criada pela recuperação com Google não se pode apagar** a partir da app, e a Play Store exige isso.

Nenhum destes problemas foi introduzido pela 101: o live 100 também os tem. A 101 foi publicada no live com eles, como nas Partes 3 e 4, e ficam para a versão 102, com os testes que não os apanharam.
