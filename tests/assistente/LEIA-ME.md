# Testes do assistente local

Corre-se com Node, sem dependências:

- `node tests/assistente/nlu.test.js [--falhas] [ficheiro]`: compreensão das perguntas (`web-beta/nlu.js`). Mostra, por língua, três números: certo (responde e acerta), esclarecimento (pergunta «queres saber X ou Y?» ou diz que não percebeu) e errado com confiança (responde e erra). Falha se o errado com confiança passar de 3%.
- `node tests/assistente/respostas.test.js [url]`: respostas no navegador (`web-beta/answer.js`), com a versão de testes servida em `url` (por omissão `http://127.0.0.1:8767/`, por exemplo `python3 -m http.server 8767 -d web-beta`): conteúdo, traduções, mudança de período e tipo, esclarecimentos, vocabulário aprendido, modo só de leitura e texto do utilizador sempre escapado.
- `node tests/assistente/app.test.js [url]`: o assistente ligado na app (botão Perguntar, folha, voltar, barra de baixo, "Percebi mal", Mais › Dados, interruptor, modo só de leitura).
- `node tests/assistente/guia.test.js [url]`: guia nas 5 línguas (tema certo, fonte visível, sem doses, contacto primeiro com sinais de alarme).
- `node tests/assistente/registo.test.js [url]`: registo com perguntas de seguimento ("o bebé acabou de comer"), nas 4 línguas da app.
- `node tests/assistente/voz.test.js [url]`: microfone no APK (Android simulado), na app instalada pelo Chrome e no Chrome. Motor certo: com internet sempre o reconhecimento normal, mesmo sem voz offline (o caso do Pixel), sem nunca pedir transferências; sem internet a voz da língua da app, outra variante da mesma língua (avisada uma vez) ou uma mensagem clara. Nada fica preso: 12 segundos sem som, resultado ou erro cancelam, mesmo que o Android não responda. Transferência da voz offline só no diagnóstico, com estado real e limite de 2 minutos. Também: ponte a chegar tarde, explicação, parar a meio, autorização recusada, diagnóstico com o motor usado e porquê.
- `node tests/assistente/atualizar.test.js`: atualizações na app pelo Chrome (barra, registo a meio, texto da barra) e no APK (Release, autorização para instalar, progresso, uma consulta a cada 6 horas). Botão "Procurar atualizações" em Mais › Ajuda: consulta logo, mesmo dentro das 6 horas.
- `node tests/assistente/dados-live.test.js <pasta antiga> <pasta nova>`: abre os dados guardados pela versão anterior do live na versão nova, no mesmo endereço.
- `node tests/assistente/tempo.test.js [url]`: tempo de resposta com o processador 4 vezes mais lento.
- `node tests/assistente/linguas.test.js [url] [--rapido] [--tudo] [--json ficheiro]`: dicionários por língua. Percorre todos os ecrãs, folhas de registo e de edição (cada tipo e cada opção), avisos, toasts, novidades, Mais e subpáginas, diagnóstico do microfone, assistente e guia, PDF, resumo em texto e notificações, nas 5 línguas, com bebés de 3 semanas, 4 meses e 9 meses, em claro e escuro. Falha com uma única palavra de outra língua (as palavras dos pais, como notas e nomes, ficam de fora). Tem um controlo: "Vermelho ⚠" no ecrã inglês tem de ser apanhado. `--rapido` corre só o bebé de 4 meses.
- `node tests/assistente/lingua-escolha.test.js [url]`: a língua escolhida à mão mantém-se depois de reiniciar, de uma atualização e com a cache apagada, passa para um segundo bebé, e o diagnóstico mostra a língua em uso.
- `node tests/assistente/gerar-traducoes.js [url]`: gera `docs/traducoes/<língua>.md` com todos os textos lado a lado.
- `node tests/assistente/dados.test.js`: motor de dados (`web-beta/askdata.js`), com dados de demonstração de bebés de 3 semanas, 4 meses e 9 meses (`demo.js`).

## Conjuntos de perguntas

| Ficheiro | Quem escreveu | Para quê |
|---|---|---|
| `corpus.js` | quem escreve as regras | afinar as regras |
| `corpus-validacao.js` | agente à parte, sem ver o código | primeira validação: 75,2% antes de afinar; foi usado para corrigir causas gerais |
| `corpus-validacao2.js` | agente à parte, sem ver o código nem o primeiro conjunto | segunda validação: 78,0% antes de afinar; usado numa única ronda de correções gerais. **Não usar mais para afinar regras.** |
| `corpus-validacao3.js` | agente à parte, sem ver o código nem os outros conjuntos | verificação da generalização (junção de palavras, aproximação, esclarecimento): corrido uma vez sem afinar. **Não usar para afinar regras.** |
| `corpus-validacao4.js` | agente à parte, com muitos períodos | verificação da ronda dos períodos, corrida uma vez sem afinar: 71,3% certo, 16,0% esclarecimento, 12,7% errado com confiança, opção certa proposta 13/24. **Não usar para afinar regras.** |
| `corpus-validacao5.js` | agente à parte | verificação da ronda "na dúvida, pergunta", corrida uma vez sem afinar: 71,3% certo, 20,0% esclarecimento, 8,7% errado com confiança, opção certa proposta 21/30. **Não usar para afinar regras.** |
| `corpus-final.js` | agente à parte, sem ver o código nem os outros conjuntos | **selado**, aberto uma única vez na Fase 7: 65,7% certo, 26,0% esclarecimento, 8,3% errado com confiança, opção certa proposta 38/78. **Não usar para afinar regras.** |

Cada linha tem a língua, o texto e o que se espera (intenção, tipo de registo, períodos e outros pormenores). Ver o cabeçalho de `corpus.js`.
