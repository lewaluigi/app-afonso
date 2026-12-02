# Testes do assistente local

Corre-se com Node, sem dependências:

- `node tests/assistente/nlu.test.js [--falhas] [ficheiro]`: compreensão das perguntas (`web-beta/nlu.js`). Mostra, por língua, três números: certo (responde e acerta), esclarecimento (pergunta «queres saber X ou Y?» ou diz que não percebeu) e errado com confiança (responde e erra). Falha se o errado com confiança passar de 3%.
- `node tests/assistente/dados.test.js`: motor de dados (`web-beta/askdata.js`), com dados de demonstração de bebés de 3 semanas, 4 meses e 9 meses (`demo.js`).

## Conjuntos de perguntas

| Ficheiro | Quem escreveu | Para quê |
|---|---|---|
| `corpus.js` | quem escreve as regras | afinar as regras |
| `corpus-validacao.js` | agente à parte, sem ver o código | primeira validação: 75,2% antes de afinar; foi usado para corrigir causas gerais |
| `corpus-validacao2.js` | agente à parte, sem ver o código nem o primeiro conjunto | segunda validação: 78,0% antes de afinar; usado numa única ronda de correções gerais. **Não usar mais para afinar regras.** |
| `corpus-validacao3.js` | agente à parte, sem ver o código nem os outros conjuntos | verificação da generalização (junção de palavras, aproximação, esclarecimento): corrido uma vez sem afinar. **Não usar para afinar regras.** |
| `corpus-final.js` | agente à parte, sem ver o código nem os outros conjuntos | **selado**: só para a medição final (Fase 7). Não abrir nem usar para afinar regras. |

Cada linha tem a língua, o texto e o que se espera (intenção, tipo de registo, períodos e outros pormenores). Ver o cabeçalho de `corpus.js`.
