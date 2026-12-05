# PUBLICADO NO LIVE

- **Versão:** 83 no live, publicada a 5 de dezembro de 2026 (commit 6ddb9be), com a tua aprovação. O site do live (https://lewaluigi.github.io/app-afonso/) e a versão de testes estão iguais.
- **APK do live:** https://github.com/lewaluigi/app-afonso/releases/download/apk/afonso.apk (v114, a substituir o v113). O APK abre o site, por isso recebe a versão 83 sem ser compilado outra vez.
- **APK de testes:** https://github.com/lewaluigi/app-afonso/releases/download/apk/afonso-beta.apk (v122).
- Antes, a 4 de dezembro, a versão 81 tinha ido para o live por outra sessão (commit 8e3010d); foi aí que o APK passou a v114.
- Testes na versão 83, todos verdes: voz bloqueantes (essencial a zero, ponta a ponta 650/650, invariantes das conversas), todos os testes antigos, dicionários nas 5 línguas (0 textos com palavras de outra língua), dados das versões 63 e 81 abertos na 83 sem perdas (7/7 e 7/7) e atualização automática com o site novo e com o do live anterior (16/16 e 16/16).
- Workflows acompanhados até ao fim: o site foi publicado. Só falha a bateria completa de voz, que não bloqueia e já falhava antes.

## Guião de 5 minutos para o live (para ti e para o teu irmão)

Cada um no seu telemóvel, com a app do live (não a de testes).

1. **Atualizar (1 minuto).** Abre a app. Deve aparecer o aviso de atualização; toca em Atualizar e instala. Depois, em Mais › Ajuda, confirma que diz "Versão 83". Os registos antigos continuam lá.
2. **Gravar a falar (1 minuto).** Toca uma vez no microfone e diz, com pausas: "Biberão de 120 ml às 9 e meia. Depois mudei a fralda, tinha xixi." Não precisas de tocar entre as frases.
3. **Parar quando quiseres (1 minuto).** Toca em **Parar e perceber**. Aparece uma folha com o que a app percebeu: deve ter o biberão e a fralda.
4. **Confirmar e corrigir (1 minuto).** O que estiver a amarelo é o que a app não tem a certeza: toca para corrigir (por exemplo, muda a hora). Só fica guardado quando confirmas. Grava outra vez e toca em Cancelar: nada é guardado.
5. **Enviar opinião (1 minuto).** Mais › Ajuda › **Enviar opinião**. Escreve o que achaste e envia (por exemplo, por WhatsApp).

Se algo falhar, Mais › Ajuda › Diagnóstico do microfone, e envia o que lá aparece.

# Estado do registo por voz (versão de fim de semana)

Atualizado à medida que o trabalho avança. A versão de testes está em https://lewaluigi.github.io/app-afonso/beta/ e o APK de testes em https://github.com/lewaluigi/app-afonso/releases/download/apk/afonso-beta.apk.

**Parte atual:** resto da P7, só na versão de testes (versão 83). P1, P2, P3+P4, P5+P6 (só testes) e P8 (versão de testes) feitas. Live publicado com a versão 83 (ver o topo).

## Versão de testes publicada

- APK de testes: https://github.com/lewaluigi/app-afonso/releases/download/apk/afonso-beta.apk
- Site de testes: https://lewaluigi.github.io/app-afonso/beta/

### Guião de 5 minutos (versão de testes)

No Pixel, com a APK de testes instalada. Em Mais › Ajuda, confirma que diz "Versão 83".

#### 1. Gravação contínua (1 minuto)
Toca uma vez no microfone e fala com pausas, sem parar a gravação:

> "Biberão de 120 ml às 9 e meia. [pausa] Depois deu peito às 10. [pausa] Mudei a fralda, tinha xixi. Outra vez fralda com cocó agora."

Toca em **Parar e perceber**.
- Esperado: 4 registos (biberão, peito, duas fraldas). Nenhuma palavra perdida entre as pausas.

#### 2. Ações iguais seguidas (1 minuto)
Grava:

> "Deu peito às 8. Deu peito também às 11."

- Esperado: dois registos de peito, um às 8 e outro às 11.

Grava:

> "Fralda com xixi e depois fralda com xixi."

- Esperado: duas fraldas. Se não for certo que são duas, aparecem as duas a amarelo com "Pode ser o mesmo registo que o outro a amarelo". Apaga uma se for a mesma.

#### 3. Nada inventado (1 minuto)
Grava uma frase com hesitações:

> "Hum, então, deu, pronto, Ben-u-ron às 7, acho eu."

- Esperado: um medicamento às 7. Nenhum registo a mais por causa de "hum" ou "pronto". Se a hora não for certa, fica a amarelo.

#### 4. Confirmar e corrigir (1 minuto)
- Na folha do resumo, corrige uma hora e confirma.
- Esperado: só fica guardado depois de confirmares; os registos aparecem por ordem da hora.
- Cancela uma gravação: nada é guardado.

#### 5. Enviar opinião (1 minuto)
- Mais › Ajuda › **Enviar opinião**.
- Escreve uma frase, marca "Incluir registos mal percebidos" e partilha para ti próprio (Gmail ou WhatsApp).
- Esperado: o texto, a versão e os registos mal percebidos. Sem texto, nada é enviado.

Se algo falhar: Mais › Ajuda › Diagnóstico do microfone, e envia-me o que lá aparece.

## Feito

| Parte | O quê | Estado |
|---|---|---|
| P1 | Gravação contínua: um toque, falar com pausas, "Parar e perceber" ou 5 minutos (aviso aos 4:30). Nenhuma palavra perdida entre sessões do reconhecedor. | Feito |
| P3+P4 | Casos A, B e C do Pixel como regressão que bloqueia; léxico da app e reparações gerais do ditado. | Feito |
| P2 | Perceber o texto todo no fim: resumo, registos por ordem da hora, até 3 perguntas na própria confirmação, nada guardado sem confirmar, hesitações ignoradas. | Feito |
| P2 (extra) | Ações do mesmo tipo seguidas (duas fraldas, dois peitos) ficam separadas; na dúvida aparecem as duas a amarelo ("Pode ser o mesmo registo que o outro a amarelo"). | Feito |
| P5+P6 | Gemini Nano no texto completo (com o léxico e exemplos confirmados, limite de 4 s) e aprender com as correções. | Feito, só na versão de testes |
| P7 | Gerador de conversas (5000 por língua), conjuntos selados 5 e 6, ponta a ponta com a gravação contínua. | Feito |
| P8 | "Enviar opinião" em Mais › Ajuda; guião de 5 minutos (docs/GUIAO-5-MINUTOS.md). | Feito; publicado no live (versão 83, APK v114) |

## Testes (versão 83)

| Teste | Resultado |
|---|---|
| Essencial (`correr.js --essencial`): 20 000 frases por língua e nível de ruído, regressão (41) e guião (34) | Tudo a zero: 0 perdidos, 0 a mais, 0 inventados |
| Ponta a ponta (`ponta-a-ponta.test.js`): 110 frases por cenário e língua, casos especiais, guião por voz e a escrever | 650/650 |
| Conversas simuladas com sessões cortadas (`conversas.js --n 5000`) | 0 palavras perdidas, 0 a mais, 0 valores fora dos limites, 0 erros |
| Testes antigos (`tests/assistente`, 16 ficheiros) | Todos passam (app 33/33, atualizar 16/16, conversa 50/50, dados 106/106, guia 112/112, nano 47/47, registo 75/75, respostas 662/662, sw-apk 9/9, vosk 33/33, voz 56/56, …) |
| Dicionários nas 5 línguas (`linguas.test.js`) | 749 943 textos, 0 com palavras de outra língua |
| Dados do live (versões 63 e 81) abertos na versão nova (`dados-live.test.js`) | 7/7 e 7/7, nada perdido |
| Atualização automática (`atualizar.test.js`, com a versão nova e com o live de hoje) | 16/16 e 16/16: o live vê o afonso.apk novo e descarrega-o (corrido na versão 83) |

Conversas longas, a parte que não bloqueia (5000 conversas por língua, cerca de 33 000 ações):

| Língua | Registos perdidos | A mais sem destaque | Valores trocados | Hora errada sem amarelo |
|---|---|---|---|---|
| pt | 0,27% | 0,08% | 0,58% | 1,32% |
| pt-BR | 0,26% | 0,06% | 0,66% | 1,11% |
| en | 0,14% | 0,21% | 0,75% | 1,38% |
| es | 0,20% | 0,10% | 0,43% | 1,20% |
| fr | 0,42% | 0,13% | 0,85% | 1,47% |

## Decisões tomadas sozinho

1. **Duas ações iguais seguidas num texto longo:** quando não é certo se são uma ou duas, ficam as duas, a amarelo, com a explicação. Mais seguro do que juntar (nada perdido).
2. **A mesma frase em duas sessões seguidas:** só sai quando chega como resultado final sem nenhum resultado parcial antes (é o Android a entregar a mesma sessão duas vezes). Uma frase repetida pela pessoa é ouvida palavra a palavra e fica duas vezes.
3. **Palavras de dúvida no fim de uma frase** ("acho eu", "I think", "creo", "je crois") saem do texto: nunca entram no nome de um medicamento.
4. **Um verbo solto entre hesitações** ("então, deu, Ben-u-ron às 7") não cria um registo "Não percebi"; a ação vem a seguir.
5. **Gaguez** ("poo pooped", "pee peed"): uma palavra dita outra vez logo a seguir noutra forma conta uma vez. "Pooped. Then pooped again" continua a dar duas fraldas.
6. **Horas depois de "às", "at", "a las" ou "vers"** são do relógio, nunca uma duração ("às 18 horas … 15 min" já não dá 1095 minutos).
7. **Perguntas na gravação contínua:** respondem-se na própria confirmação, com um toque. Os testes antigos que respondiam a falar a cada pergunta foram adaptados a isto (não desligados).
8. **Valor em dúvida e hora em dúvida** passam a ter classes próprias na confirmação (`lghv` e `lghq`), com o mesmo amarelo.
9. **Mãos livres na gravação contínua:** a app lê o resumo uma vez e pergunta "Guardo?"; "sim" guarda, "não" deixa a confirmação aberta.
10. **Gemini Nano e aprender com as correções (P5+P6) só na versão de testes:** a app só os liga em /beta/ (e nos testes, que correm num servidor local). No live a app lê só com as regras e não guarda exemplos.
11. **APK do live:** o mesmo workflow da versão de testes (apk-beta.yml) com os nomes do live, a gravação contínua (SpeechPlugin de testes) e a voz sem internet (Vosk), mas sem Gemini Nano nem ML Kit. Assim o mínimo continua a ser o Android de hoje (a versão de testes pede Android 8 por causa do ML Kit) e nenhum telemóvel fica sem atualização.
12. **Novidades do live:** quem já tem o live vê uma lista curta sobre gravar a falar, parar, confirmar e corrigir, e "Enviar opinião", em vez do histórico técnico da versão de testes.
13. **Critério do live:** os testes bloqueantes são os mesmos que bloqueiam o APK de testes no GitHub (essencial, ponta a ponta, invariantes das conversas). Os números das conversas longas da tabela acima não bloqueiam: cada caso aparece na confirmação antes de guardar.
14. **Duas quantidades na mesma frase de medicamento** ("took 90 ml 10 minutes ago 7 drops of vitamin d"): a dose é a quantidade junto do medicamento (7 gotas); a outra (90 ml) fica destacada em "Não percebi" para confirmar, em vez de virar a dose.
15. **Número repetido depois de "às"/"à"/"at"** ("a une une heure … 5 minutes"): já não conta como uma duração de uma hora; a hora fica a amarelo e é perguntada. Experimentei juntar números repetidos ("1 1" para "1"), mas estragava casos verdadeiros ("at 2 2 ml"), por isso ficou de fora.
16. **Hora dita antes de tudo** ("hace 40 minutos estuvo muy contento, pañal mojado"): vale para a nota e para a ação seguinte. Na bateria essencial, as horas erradas sem amarelo baixaram em todas as línguas (ruído leve: pt 3 para 2, en 4 para 2, es 7 para 4, fr 3 para 2; sem ruído: 0 em todas).

## Problemas em aberto (não bloqueiam)

- Nas conversas longas ainda há uma pequena parte de valores trocados entre ações seguidas (por exemplo, 60 ml em vez de 100) e horas erradas sem amarelo (cerca de 1 a 2 % das ações, mais em francês). Aparecem na confirmação, onde se corrigem antes de guardar.
- Uma nota dita sem palavra de ação conhecida ("esteve muito bem-disposto") junto de uma fralda ainda pode não aparecer como nota. A fralda fica certa; a nota escreve-se à mão.
- Os conjuntos selados 5 e 6 foram corridos uma vez e não foram usados para afinar.
