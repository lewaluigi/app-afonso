# Licenças de bibliotecas e modelos

Bibliotecas e modelos de terceiros usados pela app, com a licença de cada um. Esta lista cobre, para já, o que entrou com a compreensão avançada e a voz sem internet do APK de testes.

## Voz sem internet (APK de testes)

| Componente | Versão | Licença | Onde foi confirmada |
|---|---|---|---|
| Vosk para Android (`com.alphacephei:vosk-android`), Alpha Cephei Inc. | 0.3.75 | Apache 2.0 | Ficheiro `COPYING` do repositório `alphacep/vosk-api` e POM publicado no Maven Central ("The Apache License, Version 2.0") |
| JNA (`net.java.dev.jna:jna`), usada pelo Vosk | 5.18.1 | LGPL 2.1 ou posterior, ou Apache 2.0, à escolha | POM publicado no Maven Central; a app usa-a nos termos da Apache 2.0 |

### Modelos de voz

Os modelos não estão dentro do APK. São descarregados pela app só quando a pessoa pede, em Mais › Ajuda › Voz sem internet, a partir do Release [`voz-modelos`](https://github.com/lewaluigi/app-afonso/releases/tag/voz-modelos) deste repositório. São os ficheiros publicados pela Alpha Cephei, sem alterações. O Release tem também o texto da licença (`LICENCA-Apache-2.0.txt`), um `LEIA-ME.txt` e `modelos.json` com os tamanhos e o SHA-256.

A licença de cada modelo foi confirmada na coluna "License" da lista oficial de modelos (`models.md` do repositório `alphacep/vosk-space`, a fonte da página alphacephei.com/vosk/models).

| Língua | Modelo | Licença | Tamanho (bytes) | SHA-256 |
|---|---|---|---|---|
| Português | vosk-model-small-pt-0.3 | Apache 2.0 | 32 453 112 | `6e1ce909032e1afa7a88e68a3d628ecafff302bdf195befab308826c395e93b7` |
| Inglês | vosk-model-small-en-us-0.15 | Apache 2.0 | 41 205 931 | `30f26242c4eb449f948e42cb302dd7a686cb29a3423a8367f99ff41780942498` |
| Espanhol | vosk-model-small-es-0.42 | Apache 2.0 | 39 817 833 | `09b239888f633ef2f0b4e09736e3d9936acfd810bc65d53fad45261762c6511f` |
| Francês | vosk-model-small-fr-0.22 | Apache 2.0 | 42 233 323 | `cabf6180e177eb9b3a9a9d43a437bd5e549f3a7d09525e5d69a3fed787be12ad` |

Não é usado o modelo francês `vosk-model-small-fr-pguyot-0.3`, que tem licença CC BY-NC-SA 4.0 (só para fins não comerciais).

A app confirma o tamanho e o SHA-256 de cada ficheiro depois de o descarregar (os valores estão em `web-beta/vosk.js`) e apaga-o se não corresponderem.

## Compreensão avançada (APK de testes)

| Componente | Versão | Licença |
|---|---|---|
| ML Kit GenAI Prompt API (`com.google.mlkit:genai-prompt`), Google | 1.0.0-beta5 | SDK gratuito da Google, sujeito aos termos do ML Kit e às condições de utilização da IA generativa da Google. Não é código aberto. |
| Gemini Nano | fornecido pelo Android (AICore) | Não é distribuído com a app: o modelo é instalado e atualizado pelo próprio Android, nos telemóveis suportados. |
| Kotlin (biblioteca padrão), kotlinx.coroutines | 2.3.0, 1.10.2 | Apache 2.0 |

Nota: as páginas da Google com os termos (developers.google.com) não estavam acessíveis a partir do ambiente onde isto foi preparado. A versão e as classes da biblioteca foram confirmadas no repositório Maven da Google e no exemplo oficial `googlesamples/mlkit`. Antes de publicar fora da versão de testes, convém ler os termos do ML Kit e a política de utilização proibida da IA generativa da Google.

## Lista de palavras correntes

`web-beta/palavras.js` é feito por `tools/palavras.py` a partir dos dados do `wordfreq` 3.1.1 (Robyn Speer), com licença [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). As palavras foram postas sem acentos e só ficaram as que têm quatro letras ou mais. O ficheiro mantém essa licença. Serve apenas para a app saber que uma palavra não é corrente e perguntar se é um medicamento.

## O que fica no telemóvel

Nada destes componentes envia dados para fora: o som é transformado em texto pelo Vosk no telemóvel e o texto é lido pelo Gemini Nano no telemóvel. A única ligação à internet é a transferência dos modelos de voz, pedida pela pessoa, a partir do GitHub.

## Nunito (letra do relatório do pediatra)

Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito). Licença SIL Open Font License 1.1, com o texto completo no fim de `web-beta/nunito.js`. Só vão os caracteres de que o relatório precisa; o ficheiro faz-se com `tools/nunito.py`.
