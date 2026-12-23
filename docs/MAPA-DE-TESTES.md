# Mapa de testes

Que teste protege cada parte da app, e como correr só o que interessa. A lista que manda é `tools/verificar-lista.js`: um teste que não esteja lá não bloqueia a publicação.

## Comandos

| Para | Comando |
|---|---|
| O essencial de cada zona, antes de cada envio (menos de 10 minutos numa máquina livre) | `node tools/verificar.js` |
| Tudo, antes de publicar (mais de uma hora numa máquina só) | `node tools/verificar.js --tudo`, ou enviar o ramo e deixar o GitHub fazer, uma máquina por zona |
| Só uma ou várias zonas | `node tools/verificar.js --zona dados,copia` |
| Ver as zonas e as partes | `node tools/verificar.js --lista` |
| Máquina ocupada | acrescentar `--trabalhos 1` |
| Guardar as saídas | acrescentar `--saida <pasta>` |
| Deixar de fora uma parte que já corre noutro passo | acrescentar `--sem <parte>` (fica escrito no resumo) |

Uma parte que falha corre outra vez, sozinha, no fim. Se passar, aparece como **instável**, e isso também se investiga: já houve uma falha «instável» que era a app a mudar de resposta quando o telemóvel estava lento.

No GitHub, o workflow `verificar.yml` corre tudo, uma máquina por zona, em cada envio do ramo de trabalho e do `main`. Os workflows que publicam (`pages.yml`, `apk-beta.yml`, `apk.yml`) correm o essencial pelo mesmo comando, mais o `voz-essencial` completo. **Só se envia para o `main` um commit que já passou em tudo no ramo.** As partes essenciais têm ° em `--lista`.

## Zonas

| Zona | Partes | O que protege |
|---|---|---|
| `base` | `app`, `registo`, `facil`, `tempo` | a app abre, regista com confirmação, folhas e botões em cinco línguas e letra a 200 %, respostas rápidas |
| `assistente` | `guia`, `nlu`, `respostas`, `npal`, `numeros`, `medicamentos`, `percebe`, `pergunta-periodo`, `doses` | médias e períodos iguais a um cálculo à parte, o medicamento pedido e não outro, períodos nas perguntas, nenhuma dose errada ou perdida sem aviso, perguntas percebidas, fonte em cada resposta, nenhuma dose de medicamento, sinais de alarme primeiro, palavras não percebidas sem dados pessoais |
| `copia` | `copia`, `robustez`, `dois-bebes`, `adversarial`, `adversarial2`, `adversarial5`, `adversarial6`, `adversarial7`, `adversarial8` | cópia cifrada, repor, dois bebés nunca misturados, falta de espaço |
| `salvar` | `salvar-1`, `salvar-2`, `salvar-3`, `salvar-4`, `soaqui`, `perdas-1`, `perdas-2`, `perdas-3`, `juntar-1`, `juntar-2`, `juntar-3`, `morta-1` a `morta-8`, `dados-atualizar-partida`, `dados-corte`, `dados-voltar`, `dados-aviso-anular`, `dados-linguas` | nada sai do telemóvel sem a pessoa saber (`soaqui`); apagar com «Anular» e 30 dias; cópias internas por bebé; arranque com dados em falta ou estragados; recuperar de todos os formatos sem misturar bebés (`juntar-*`); a app morta logo depois de um registo (`morta-*`, mata o processo inteiro do browser); atualização interrompida e voltar atrás |
| `sincronizacao` | `servidor`, `migrar`, `esquema`, `adversarial3`, `adversarial4`, `mutacoes` | família cifrada, respostas perdidas, duas janelas, passagem do GitHub antigo, regras do `schema.sql` num Postgres local, cenas que um erro de propósito já fez passar |
| `passagem` | `passagem-contagens`, `passagem-falhas-1`, `passagem-falhas-2`, `passagem-dois-telemoveis`, `passagem-durante`, `passagem-telemovel`, `passagem-quem-nao-usa`, `passagem-visita`, `passagem-cheio`, `passagem-sem-acesso`, `passagem-por-ler`, `passagem-outro-bebe`, `passagem-token-expirado`, `passagem-outro-ja-passou` | passar do GitHub antigo para a família cifrada: contagens antes e depois, uma falha em cada pedido, dois telemóveis, telemóvel sem espaço, repositório que não se consegue ler, os dois pais a passar ao mesmo tempo |
| `dados` | `dados`, `caca-casos-1`, `caca-casos-2`, `versao-63`, `versao-81`, `versao-83`, `versao-101`, `dados102-*`, `dados102b-*`, `dados102c-*`, `dados102d-*`, `dados102e`, `dados102e-cheio`, `dados102e-cheio2`, `dados12-*` | contas certas, dados das versões antigas abertos na nova, app morta a meio, relógios errados, respostas perdidas, mudanças ao calhas em três telemóveis, dois telemóveis a mudar o mesmo registo, telemóvel sem espaço (`dados102e-cheio`), toques no ecrã bloqueado e registos grandes demais (`dados12-*`) |
| `linguas` | `lingua-escolha`, `brasil`, `linguas` | a língua escolhida mantém-se, português do Brasil sem «tu», nenhum texto por traduzir |
| `app` | `caixa`, `graficos`, `desenho` | botões, letra a 200%, contraste e folhas sem cortes nas cinco línguas, caixa negra sem dados do bebé e com códigos estáveis, gráficos iguais às contas feitas à parte |
| `voz` | ver «Voz, em pormenor» | do microfone ao registo, nas cinco línguas |
| `atualizacao` | `atualizar`, `sw-apk` | a versão nova chega a todos e nenhum registo se perde pelo caminho |
| `publicacao` | `regras`, `endereco`, `porta`, `emulador-arranque`, `ficheiro-cifrado`, `play` | regras do código, nada sai sem «Verificar tudo» verde no mesmo commit (`porta`), veredicto do emulador, cópia sem nada às claras, pacote da Play |

## Que teste guarda cada invariante

| Invariante (ver `ARQUITETURA.md`) | Quem o guarda |
|---|---|
| Nenhum registo se perde nem se duplica | `versao-*`, `servidor`, `copia`, `robustez`, `adversarial`, `adversarial3`, `migrar`, `passagem-*`, `dados102-*`, `dados102b-*`, `dados102c-*`, `dados102d-*`, `dados102e`, `dados102e-cheio`, `dados102e-cheio2`, `dados12-*` |
| As doses são as que foram ditas; em dúvida, a app pergunta | `doses`, `medicamentos`, `corrigir` |
| Um só cálculo de períodos para ecrã, PDF e assistente | `numeros`, `pergunta-periodo` |
| Um registo feito sobrevive à morte da app, no segundo seguinte | `morta-*`, emulador (verificação 6z) |
| Dados em falta ou estragados nunca são escritos por cima | `salvar-2`, `perdas-*`, `juntar-*` |
| Apagar é marcar, nunca remover | `dados`, `servidor` |
| Tudo o que vem de fora passa por `clean()` | `robustez`, `copia` |
| Versões antigas abrem na nova | `versao-63`, `versao-81`, `versao-83`, `versao-101` |
| Texto da família escapado | `regras`, `respostas`, `adversarial3` |
| O servidor só vê texto cifrado | `servidor`, `ficheiro-cifrado`, emulador (verificação 5) |
| A voz não inventa nem perde | `voz-essencial`, `conversas`, `ponta-a-ponta`, `repetidas` |
| Dois bebés não se misturam | `dois-bebes`, `adversarial2`, `adversarial5`, `adversarial6`, `juntar-*`, `morta-2` |
| Mudanças de dois telemóveis no mesmo registo juntam-se, e uma correção nunca fica num vaivém | `dados102b-*` (cenas `definicoes`, `mesmoRegisto`, `folhaAberta`), `dados102c-*` (cenas `respostaPerdida`, `oscila`), `adversarial7`, `adversarial8`, `dados102d-*` |
| Nada do bebé vai para a caixa negra | `caixa`, `npal` |
| Textos traduzidos | `regras`, `linguas`, `brasil` |
| O endereço da app não muda (APK, workflows, pastas do site) | `regras`, `endereco` |
| Cores e tamanhos vêm das variáveis | `regras` |
| `web/` igual a `web-beta/` no live, versão subida | `regras` |

## Voz, em pormenor

| Parte | O que vê |
|---|---|
| `voz-essencial` | gerador com ruído, regressão, `reais.txt` e invariantes, nas cinco línguas |
| `ponta-a-ponta` | do botão do microfone ao Guardar, com o APK simulado |
| `falado-pt` | 300 frases de pais e avós: as que já saem certas não podem voltar atrás (`falado-pt-certas.json`, que só cresce, com `--atualizar`) |
| `tester-f1` | 150 frases escritas às cegas por um tester: as que já saem certas não podem voltar atrás (`tester-f1-certas.json`) |
| `tester-f2`, `tester-f2b` | as 210 frases e a segunda sonda do segundo tester às cegas, com a mesma regra |
| `tester-f3`, `tester-f3b` | as 200 frases do terceiro tester às cegas e 43 frases irmãs das falhas dele, com a mesma regra |
| `tester-f4` | as 200 frases do quarto tester às cegas, com a mesma regra |
| `tester-f5`, `tester-f5b` | as 200 frases do quinto tester às cegas e 150 frases simples, com a mesma regra |
| `tester-f6` | as 200 frases do sexto tester às cegas, com a mesma regra |
| `conversa-casos` | frases de conversas longas em que a app juntava duas ações numa só: «outra vez», ações repetidas com hora própria, temperaturas seguidas |
| `adversarial-voz` | nomes fora das «Palavras não percebidas», várias hipóteses que não apagam registos, conversa do dia a dia que não dá registos |
| `conversas` (com `--tudo`) | conversas longas: registos perdidos e horas a amarelo |
| `hipoteses`, `frases`, `aprender`, `corrigir` | várias hipóteses, modelo de frases, correções da família |
| `voz`, `mic-extras`, `conversa` | o microfone do APK, os erros do Android, gravação contínua |
| `vosk`, `vosk-oferta` | voz sem internet |
| `nano`, `nano-frases` | Gemini Nano simulado |
| `pixel-94`, `repetidas`, `hora-entre` | erros reais do Pixel que não podem voltar |

Uma queixa real do Pixel entra em `tests/voz/conjuntos/reais.txt`. Para ver o que a app percebe de uma frase: `node tests/voz/ver.js pt "frase"`. A medida completa das frases faladas é `node tests/voz/falado.js`; do som ao registo, `tests/voz/falado-audio.js` (workflow `voz-falado.yml`).

## Fora da verificação de sempre

| Ficheiro | Para que serve |
|---|---|
| `tests/assistente/dados-live.test.js` | confirma que o live publicado abre com dados e não os perde; corre depois de publicar |
| `tests/servidor/esquema.sh` | o mesmo que `esquema`, contra um Postgres que já esteja ligado |
| `docs/relatorios/*-erros-de-proposito.py` | estragam a app numa cópia e confirmam que os testes falham |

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
