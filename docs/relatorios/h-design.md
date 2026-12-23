# 106: desenho e gráficos (tarefa H)

Ramo `junta-106`. Ponto de partida: junção com a 104 em d7d63b7. O código antigo dos ensaios é 7a8d2c2. Dados todos inventados.

## 1. O que piorou, falhou ou ficou por fazer

1. **O passo 11 (Hoje novo) não foi feito.** Só devia avançar com tudo o resto sólido, e há testes antigos em conflito com as regras novas (pontos 2 a 4) à espera de decisão do dono.
2. **`graficos.test.js`: 54 de 61.** As 7 falhas contradizem a regra única das médias de `periodos.js`, que diz que só entram dias acabados e com registo, seja o primeiro ou não. O teste ainda exclui o dia do primeiro registo. O ficheiro não foi alterado.
3. **`numeros.test.js`: casos 171 de 182** (eram 172 antes dos passos 3 a 10). O ficheiro não foi alterado.
   - Piorou com o passo 10: T-24 quer os 30 dias na primeira página do PDF e T-09 quer «data peso» numa só linha. O plano pede o dia a dia no fim e o crescimento em tabela.
   - Já falhavam: T-05 e T-17 leem o desenho da Semana antiga (`.bars`, `.trend`); T-09 (6 casos) espera «sem percentil» aos 9 meses, e as curvas vão agora até aos 24; T-12 está em `ledger.js` (corrigido no ramo junta-105, 1656f4d).
   - Cálculo independente: 1811 diferenças em 6200. 1600 são da Semana antiga, que já não existe no ecrã. As outras 211 são o teste esperar «1 refeições»: numa cópia fora do repositório, com o singular certo, ficam em 0. PDF, Dia e assistente: 0 diferenças.
4. **`linguas` (só com `--parte linguas`): 72 avisos em 713 595 textos, todos falsos.** O detetor toma os dias da semana por palavras de outra língua: «qui» e «sex» (pt), «vie» (es), «ven» (fr). O teste não foi alterado: falta decidir se passa a conhecer estas abreviaturas.
5. **Duas partes instáveis com a máquina cheia** (sozinhas passam):
   - `facil`, «um puxão não conta como toque» (2 de 820). A app ignora toques até 400 ms depois do puxão; com a máquina lenta, o ensaio toca mais tarde. Medido: a 380 ms não regista e a 450 ms regista, igual em 7a8d2c2.
   - `dados-atualizar-partida` (5 de 6). O ensaio espera 9 s; a recuperação de uma atualização a meio recarrega a página duas vezes e pode demorar mais. Cinco ao mesmo tempo: 3 em 5 falham com 9 s; com 30 s os registos voltam todos (10 em 10). Numa cópia mais antiga, com menos 5 ficheiros na página, não falhou nenhuma. Nenhum registo se perde, mas o ecrã pode ficar vazio mais de 9 s numa rede lenta.
6. **Letra a 200% num ecrã de 320 px:** ainda há palavras compridas partidas e textos de ajuda cortados. O ensaio só exige, neste caso, nada sobreposto e nenhum número partido.
7. **Capturas:** as do passo 6 «antes» são da junção (d7d63b7), já com `graficos.js`, e não da Semana antiga. As dos passos 3 a 9 têm só 96 cores: as bolinhas pequenas podem sair com outra cor.
8. `docs/MAPA-DE-TESTES.md`, de que o verificador fala, não existe no repositório.

## 2. Passo a passo

Saídas nas versões antiga e nova em `h-saidas/<passo>-<ensaio>-antes|depois.txt`. Capturas em `capturas/h-<passo>-…png`. Correr: `node tests/assistente/desenho.test.js <ensaio>`.

| Passo | Commit | Ensaio | Novo | No código antigo |
|---|---|---|---|---|
| Junção e número único | d7d63b7 | contas | 14/14 | não se aplica: os gráficos são novos |
| 3. Aviso | 77d9a03 | aviso | 24/24 | falha T-33 e T-38; **T-39 já estava corrigido** |
| 4. Cores e medidas | d251c33 | cores | 16/16 | 8 falhas |
| 5. Linha, erros, interruptor | 5756014 | linha, erros | 25/25, 40/40 | falha |
| 6. Gráficos | 186159f | graficos | 50/50 | falha |
| 7. Períodos | 7d86f9b | periodo | 29/29 | falha |
| 8. Febre com medicação, intervalos | ef1fe7f | febre | 15/15 | 14 falhas |
| 9. Crescimento | 405982a | crescimento | 27/27 | falha |
| 10. Resumo e PDF | 417fd8f, 29e5a70 | resumo | 22/22 | falha |
| Outros achados | 82773ff | outros | 15/15 | 13 falhas |

O ensaio `contas` compara ecrã, gráficos, PDF, resumo e assistente com uma conta à parte, minuto a minuto: 0, 1, 7 e 90 dias, sonos sobrepostos, dias sem registos e as duas mudanças da hora.

**Verificador** (`node tools/verificar.js`, `--trabalhos 2`):
- Zonas base, app e linguas: passam `app`, `registo`, `tempo`, `lingua-escolha`, `brasil`, `caixa` e `desenho` (277/277). Falham `graficos` (ponto 2) e, com carga, `facil` (ponto 5).
- Zonas dados e salvar: 56 de 58. Falharam `dados-atualizar-partida` (ponto 5) e `dados12-motor`, que passa depois de corrigido o ensaio (secção 4).
- Depois dessa passagem mudaram as regras do pt-BR em `i18n.js`, um caso do ensaio `periodo` e os dois ficheiros de verificação da secção 4. Repeti dez partes (app, registo, brasil, lingua-escolha, caixa, graficos, desenho, dados, dados12-motor, dados-atualizar-partida), não as zonas inteiras.

**Erros de propósito:** 21 de 21 apanhados (`h-erros-de-proposito.py` e `.txt`). Na primeira passagem foram 19 de 20; o que escapou deu um caso novo ao ensaio `periodo`.

## 3. Achados de gravidade 3 e 4

**Corrigidos, com ensaio que falha no código antigo**

| Achados | Ensaio |
|---|---|
| T-33, T-38 | aviso |
| T-78 | cores |
| T-26, T-30, T-31, T-66 a T-69, T-79, T-80, T-81 | linha (T-80 em pt-BR: outros) |
| T-32 | erros |
| T-29, T-62, T-63, T-65, T-70, T-72 | graficos (nota do T-63 no PDF: resumo) |
| T-52, T-64 | febre, crescimento |
| T-75 | crescimento |
| T-28, T-53, T-61, T-71 | resumo |
| T-27, T-35, T-41, T-44, T-45, T-76, T-77 | outros |

O ensaio do T-28 cobre o PDF, o resumo e a ligação; os avisos de febre em °C não têm ensaio próprio. T-39 já estava corrigido antes.

Encontrado pelo caminho: depois da mudança da hora de outubro, a idade ficava um dia adiantada entre as 23h e a meia-noite. Corrigido (ensaio resumo).

**Não corrigidos**

| Achado | Porquê |
|---|---|
| T-37, T-40, T-73 | são do ecrã de madrugada, que a secção 6 do plano manda não mudar |
| T-42 | pôr «Definições» à vista muda a navegação: decisão do dono |
| T-43 | só em parte: a barra e o cabeçalho ocupam menos com letra grande; o resto é do passo 11 |
| T-34, T-54 a T-60, T-74 | frases e assistente, nos ficheiros do trabalho paralelo; não os reproduzi |
| T-36 | página de ajuda nova: texto e lugar por decidir |
| T-46 a T-51 | sincronização e família, fora do desenho; não os reproduzi |

## 4. Decisões minhas

- **PDF:** alertas, medicação, crescimento, médias, perguntas, curvas, dia a dia; temperaturas, fezes e notas no fim. As perguntas ficam na primeira parte por serem para a consulta.
- **Alertas:** «sem temperaturas registadas» quando ninguém mediu, em vez de «nenhuma febre».
- **«Desde a consulta»** conta desde a última consulta passada com data. Vacinas e consultas marcadas não contam. Os gráficos param aos 92 dias e dizem-no.
- **Medicação no gráfico:** até 5 linhas; na lista e na tabela estão todos os medicamentos.
- **Peito de outra hora:** os minutos vêm vazios e a app pede-os; antes gravava 10 à esquerda.
- **Mamada de 90 minutos ou mais:** é guardada e a app pergunta se foi mesmo.
- **Ferramentas de teste:** o verificador passava um endereço a `caixa`, que espera uma pasta; e `dados12-motor` não conhecia a caixa negra (já falhava na prep-104). Corrigi as duas chamadas, sem mexer em resultados esperados.
- O formato dos registos guardados não mudou. `ledger.js`, `vozfix.js`, `answer.js` e `corrigir.js` não foram tocados depois da junção.

## 5. O que não foi testado em telemóvel real

Nada foi: tudo correu no Chromium, com ecrãs simulados. Falta ver num iPhone e num Android: letra grande do sistema, tocar e deslizar nos gráficos, abrir e partilhar o PDF, ligar para o 112 a partir da folha, brilho das cores de madrugada, e leitores de ecrã.
