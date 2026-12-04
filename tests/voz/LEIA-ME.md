# Testes do registo por voz e texto

Uma bateria única para o que se diz ou escreve na barra de baixo da versão de testes (`web-beta/`): da frase aos registos na confirmação, sem nada guardado antes de tocar em Guardar. Precisa do Node e do Playwright (o Chromium já instalado chega).

## Correr

- `node tests/voz/correr.js`: tudo, como no GitHub Actions. Escreve `tests/voz/RELATORIO.md` e termina com erro se algum limite falhar.
  - `--n 2000`: menos frases geradas por língua (por omissão 20 000), para experimentar depressa.
  - `--sem-ponta`: sem o teste de ponta a ponta (poupa uns minutos).
  - `--essencial`: só as frases geradas e só os registos perdidos e a mais, que têm de ser zero em todas as línguas e níveis de ruído (cerca de minuto e meio). É o que o trabalho `voz-essencial` corre.
  - `--relatorio ficheiro.md`: o relatório noutro sítio.
  - `--selados`: junta os dois conjuntos selados. Só uma vez, no fim; nunca se afina com eles.
  - `--selados-novos`: junta os conjuntos selados 3 e 4, escritos mais tarde. Também só uma vez, no fim.
  - `--antes --raiz pasta`: mede outra cópia da app (por exemplo uma versão antiga extraída com `git archive`), para o relatório de antes.
- `node tests/voz/ponta-a-ponta.test.js [--n 110]`: só o teste de ponta a ponta.
- `node tests/voz/conversas.js [--n 5000] [--estrito] [--relatorio ficheiro.md]`: gravação contínua simulada ("modo conversa"). Gera conversas de 1 a 5 minutos com 2 a 10 ações, palavras de enchimento, correções, horas relativas e ruído do ditado; corta-as em sessões do reconhecedor do Android (nas pausas e a meio da frase, com parciais perdidos e repetidos e sessões que acabam só com o parcial); junta-as com o código da app (`web-beta/conversa.js`) e lê o texto todo como o botão "Parar e perceber". Bloqueia se uma palavra se perder ou sobrar entre sessões. Os registos perdidos, a mais, inventados e as horas erradas sem amarelo aparecem no relatório; com `--estrito` também bloqueiam. O relatório da última execução está em `CONVERSAS.md`.
- `--selados-fds` (em `correr.js`): junta os conjuntos selados 5 (gravações inteiras, lidas em modo conversa) e 6 (ditado à noite), escritos para a versão de fim de semana. Só uma vez.

## O que entra

- `gerador.js`: frases combinadas a partir de ações, horas, quantidades e ligações, nas 5 línguas (pt, pt-BR, en, es, fr), com semente fixa. Cada frase vem em três níveis: sem ruído, ruído leve (sem pontuação, hesitações, palavras repetidas, números por extenso, sem acentos) e ruído forte (também palavras partidas ou coladas, palavras ouvidas mal, "mil" por "ml", variantes do Brasil e de Portugal trocadas).
- `conjuntos/afinar.js`: 300 frases escritas à parte, usadas para afinar.
- `conjuntos/regressao.js`: frases que já falharam e foram corrigidas. Têm de passar todas, sempre.
- `conjuntos/reais.txt` (opcional): falhas reais enviadas por "Percebi mal". Em Mais › Dados › "Enviar registos mal percebidos", copia o texto e cola-o neste ficheiro; as linhas que começam por `{` são lidas por `conjuntos/reais.js`. Têm de passar todas.
- `conjuntos/selado-1.js` e `selado-2.js` (e `selado-3.js` e `selado-4.js`, escritos mais tarde por agentes diferentes): escritos à parte e nunca usados para afinar.
- `ponta-a-ponta.test.js`: frases pelo botão do microfone do APK simulado (`tests/assistente/apk-falso.js`) até à confirmação e ao Guardar, com o reconhecimento normal, o Gemini Nano (disponível, com menos registos, com JSON inválido) e o Vosk sem internet. Também silêncio, interrupção, Cancelar, Anular, dicas ao reconhecedor, mãos livres e a frase real do Pixel.

O formato do esperado está em `FORMATO.md`; a comparação campo a campo em `avaliar.js`.

## Limites

| Medida | Limite |
|---|---|
| Registos perdidos e a mais, em todas as línguas e níveis de ruído (`--essencial`) | zero |
| Invariantes: nenhum registo perdido, nada inventado, horas certas, valores dentro dos limites, nada guardado sem confirmação | 100% |
| Sem ruído, campo a campo | 99% ou mais |
| Ruído leve | 97% ou mais |
| Ruído forte | 90% ou mais, e o que falha acaba numa pergunta |
| Conjuntos selados, errado com confiança | menos de 2% |
| Ponta a ponta | 100% |
| Tempo por frase (percentil 99) | menos de 50 ms |

Uma hora que a app não sabe a que ação pertence e pergunta ("A hora 10:30 é de qual registo?") conta como perguntada, não como errada, quando a resposta certa está entre as opções.

## Ferramentas para afinar

- `node tests/voz/analisar.js <língua> <nível 0|1|2> [quantidade] [conjunto]`: agrupa as falhas por causa, com exemplos (`EX=3 TOP=20` para mais).
- `CL=1 node tests/voz/ver.js <língua> "frase"`: mostra como a frase é cortada e o que sai.

## No GitHub Actions

Os workflows `apk-beta.yml` (APK de testes) e `pages.yml` (site) têm dois trabalhos de voz:

- `voz-essencial` corre `correr.js --essencial` e bloqueia: se houver um registo perdido ou a mais, o APK de testes não é construído e o site (incluindo `/beta/`) não é publicado.
- `voz` corre a bateria inteira e falha se um limite falhar. Corre ao lado da construção: um vermelho vê-se no resumo da execução, com o relatório anexado, sem impedir o APK de testes nem a publicação.

Quando uma parte da frase pode ser um registo mas a app não tem a certeza, a confirmação mostra "Não percebi: …" com a opção de a transformar em registo, em vez de a ignorar ou de inventar um registo.
