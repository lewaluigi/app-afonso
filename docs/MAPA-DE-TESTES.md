# Mapa de testes

Que teste protege cada parte da app, e como correr só o que interessa. A lista que manda é `tools/verificar-lista.js`: um teste que não esteja lá não bloqueia a publicação.

## Comandos

| Para | Comando |
|---|---|
| O essencial, antes de cada envio | `node tools/verificar.js` |
| Tudo, antes de publicar | `node tools/verificar.js --tudo` |
| Só uma ou várias zonas | `node tools/verificar.js --zona dados,copia` |
| Ver as zonas e as partes | `node tools/verificar.js --lista` |
| Máquina ocupada | acrescentar `--trabalhos 1` |
| Guardar as saídas | acrescentar `--saida <pasta>` |
| Deixar de fora uma parte que já corre noutro passo | acrescentar `--sem <parte>` (fica escrito no resumo) |

Uma parte que falha corre outra vez, sozinha, no fim. Se passar, aparece como **instável**, e isso também se investiga: já houve uma falha «instável» que era a app a mudar de resposta quando o telemóvel estava lento.

No GitHub, o workflow `verificar.yml` corre as mesmas zonas pelo mesmo comando.

## Zonas

| Zona | Partes | O que protege |
|---|---|---|
| `base` | `app`, `registo`, `facil`, `tempo` | a app abre, regista com confirmação, folhas e botões em cinco línguas e letra a 200 %, respostas rápidas |
| `assistente` | `guia`, `nlu`, `respostas`, `npal` | perguntas percebidas, fonte em cada resposta, nenhuma dose de medicamento, sinais de alarme primeiro, palavras não percebidas sem dados pessoais |
| `copia` | `copia`, `robustez`, `dois-bebes`, `adversarial`, `adversarial2` | cópia cifrada, repor, dois bebés nunca misturados, falta de espaço |
| `sincronizacao` | `servidor`, `migrar`, `esquema`, `adversarial3` | família cifrada, respostas perdidas, duas janelas, passagem do GitHub antigo, regras do `schema.sql` num Postgres local |
| `dados` | `dados`, `versao-63`, `-81`, `-83`, `-101` | contas certas e dados das versões antigas abertos na nova |
| `linguas` | `lingua-escolha`, `brasil`, `linguas` | a língua escolhida mantém-se, português do Brasil sem «tu», nenhum texto por traduzir |
| `app` | `caixa`, `graficos` | caixa negra sem dados do bebé e com códigos estáveis, gráficos iguais às contas feitas à parte |
| `voz` | 17 partes | do microfone ao registo, nas cinco línguas |
| `atualizacao` | `atualizar`, `sw-apk` | a versão nova chega a todos e nenhum registo se perde pelo caminho |
| `publicacao` | `regras`, `emulador-arranque`, `ficheiro-cifrado`, `play` | regras do código, veredicto do emulador, cópia sem nada às claras, pacote da Play |

## Que teste guarda cada invariante

| Invariante (ver `ARQUITETURA.md`) | Quem o guarda |
|---|---|
| Nenhum registo se perde nem se duplica | `versao-*`, `servidor`, `copia`, `robustez`, `adversarial`, `adversarial3`, `migrar` |
| Apagar é marcar, nunca remover | `dados`, `servidor` |
| Tudo o que vem de fora passa por `clean()` | `robustez`, `copia` |
| Versões antigas abrem na nova | `versao-63`, `versao-81`, `versao-83`, `versao-101` |
| Texto da família escapado | `regras`, `respostas`, `adversarial3` |
| O servidor só vê texto cifrado | `servidor`, `ficheiro-cifrado`, emulador (verificação 5) |
| A voz não inventa nem perde | `voz-essencial`, `conversas`, `ponta-a-ponta`, `repetidas` |
| Dois bebés não se misturam | `dois-bebes`, `adversarial2` |
| Nada do bebé vai para a caixa negra | `caixa`, `npal` |
| Textos traduzidos | `regras`, `linguas`, `brasil` |
| Cores e tamanhos vêm das variáveis | `regras` |
| `web/` igual a `web-beta/` no live, versão subida | `regras` |

## Voz, em pormenor

| Parte | O que vê |
|---|---|
| `voz-essencial` | gerador com ruído, regressão, `reais.txt` e invariantes, nas cinco línguas |
| `ponta-a-ponta` | do botão do microfone ao Guardar, com o APK simulado |
| `conversas` (com `--tudo`) | conversas longas: registos perdidos e horas a amarelo |
| `hipoteses`, `frases`, `aprender`, `corrigir` | várias hipóteses, modelo de frases, correções da família |
| `voz`, `mic-extras`, `conversa` | o microfone do APK, os erros do Android, gravação contínua |
| `vosk`, `vosk-oferta` | voz sem internet |
| `nano`, `nano-frases` | Gemini Nano simulado |
| `pixel-94`, `repetidas`, `hora-entre` | erros reais do Pixel que não podem voltar |

Uma queixa real do Pixel entra em `tests/voz/conjuntos/reais.txt`. Para ver o que a app percebe de uma frase: `node tests/voz/ver.js pt "frase"`. A medida das frases faladas, que não bloqueia, é `node tests/voz/falado.js`.

## O que nenhum teste daqui prova

- O microfone, o ecrã bloqueado e as notificações num telemóvel real. O emulador cobre a instalação, o botão de voltar, a notificação do cronómetro e a pasta das cópias.
- O início de sessão verdadeiro da Google.
- O Supabase real, que só o `diagnostico-real.yml` consulta, sem escrever nada.

## Escrever um teste

1. Primeiro o teste a falhar, depois a correção.
2. O resultado esperado vem da frase ou da regra, nunca do que a app já faz.
3. Dados inventados, sem nomes reais. O repositório é público.
4. Junta-o a `tools/verificar-lista.js`, na zona certa, e a esta página.
5. Estraga a app de propósito numa cópia e confirma que o teste falha.
