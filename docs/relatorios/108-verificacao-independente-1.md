# NÃO APROVADA: commit 86ca2ec (86ca2ec76b912acda7c8ceff0589d5a8fe2aae67)

Verificação independente 1 da versão 108, comparada com a 107 (d802955). Só dados inventados.

Há **uma** falha que obriga a nova ronda, pequena de corrigir (R1). Tudo o resto que ensaiei passou ou é nota.

Durante a verificação o ramo avançou para 38585c3. Li só o que mudou em `web-beta/relatorio.js` (nomes de cores): não toca na R1. Não ensaiei 38585c3.

## Obriga a nova ronda

### R1. O dia e a hora de uma temperatura «por confirmar» desapareceram do relatório
Critério: número em falta no relatório. O valor continua lá; faltam o dia e a hora, que a 107 escrevia. É um caso de fronteira: se quem decide entender que o valor basta, não há mais nada a impedir a aprovação.

Passos (hora da app 24/10/2026 15:20, português, ml e °C):
1. Ter uma temperatura de 3,8 °C com hora 23/10/2026 09:01: `put({...ev('temp',{c:3.8}), ts:+new Date('2026-10-23T09:01:00')}, true)`. Juntar um biberão e uma temperatura de 37,2.
2. Fazer o PDF da semana.

| Versão | O que o PDF diz |
|---|---|
| 107 | «Há uma medição por confirmar: 3,8 °C» **e** «23/10/2026 09:01 3,8 °C (por confirmar)» |
| 108 | só «Há uma medição por confirmar: 3,8 °C» |

- Acontece nas 5 línguas, e também com 0, 47 e 385 °C. Com várias, não se sabe qual foi quando.
- Como se chega lá: a app de hoje pergunta antes de guardar um valor destes, por isso vem sobretudo de registos antigos, importados ou de outro telemóvel.
- Causa provável: `relatorio.js` separa `T = temps.filter(good)` (linha 58) e só desenha `T`. As outras saem apenas por `alertLines()` (`app.js`, linha 983), que nunca escreveu dia nem hora. A lista «Temperaturas e sintomas» da 107, que os trazia, deixou de existir.
- Correção sugerida: escrever dia e hora de cada uma, por exemplo na linha das temperaturas abaixo de 38 (`relatorio.js`, linha 133).

## Notas (não obrigam a nova ronda)

**Relatório**
1. Notas compridas dentro de muitas tomas de medicamento na mesma semana (28 tomas com notas de 3 a 4 linhas) saem fora da folha e perdem-se; na 107 passavam à página seguinte. Não bloqueio porque nenhum ecrã nem a voz, da 104 à 108, escreve `note` num medicamento: só dados importados ou feitos à mão. Causa: secção «medicines and vitamins» de `relatorio.js`; se a linha é mais alta do que uma página, não é partida.
2. Em °F, o número grande da febre («103.8 °F») toca nas etiquetas do gráfico («102.2°»). Lê-se.
3. Nomes longos de sólidos e do bebé são cortados com «…».

**Voz** (igual na 107)

4. Dose com nome desconhecido, encostada ao biberão, aparece primeiro no rascunho como segundo biberão. Ex.: «tomou 45 ml no biberão e entretanto 10 ml de fluimucil» pergunta «Que leite nos dois biberões?». Ao guardar, a app pergunta sempre «Leite ou medicamento?» e depois «Falta uma toma?».
5. «dei-lhe um biberão de 130 ml brufen, 2,5 ml»: o rascunho guarda por dentro 130 ml no Brufen. O ecrã mostra só «dose por confirmar», sem «Ouvi: 130 ml». Também em es, fr, en e pt-BR.
6. «biberão 8, 5 ml de paracetamol» junta-se por dentro em 8,5 ml. A app diz «A dose não ficou clara», deixa o campo vazio e mostra «8, 5 ml».
7. Febre de 39,8 ou moleirinha afundada misturadas com outra frase, por vezes não mostram logo o 112 («no bottle today. his soft spot is sunken»). Igual na 107, por isso não é regressão, mas merece trabalho.

**Outras**

8. Se se liga «Levar também a morada», se fecha a folha e se chama `foshare` por código, o interruptor fica ligado. Pelo botão e por voz não acontece: volta sempre a desligado.
9. `t108-versoes.test.js`: 152 de 172. As 20 falhas são as mesmas 5 em cada versão antiga (104 a 107) ao ler dados da 108: por exemplo «- undefined» no resumo e confirmações visíveis em «Apagados recentemente». É o telemóvel antigo que mostra mal; nenhuma é perda de registos. O próprio ensaio chama-lhes achados (cena `aberto`). Interessa enquanto a família tiver versões misturadas.

## O que ensaiei e passou

**Relatório**
- Casos feitos à mão em pt, pt-BR, en, es e fr, ml e onças, °C e °F, dia, 7 e 30 dias: 47 medicamentos, 60 perguntas, emojis, mudança da hora, cronómetros a decorrer, valores impossíveis, datas no futuro.
- 45 relatórios aleatórios por par de data e língua, incluindo a viragem do ano e a mudança da hora de março.
- Refeições, tomas, notas e tabela dos dias iguais às da 107. Sem conselhos e sem pedidos à internet. Nada sobreposto além das notas 1 e 2.
- Ensaio da casa `t108-relatorio`: 718 de 718.

**Voz e doses**
- Cerca de 6500 leituras de frases minhas, nas 5 línguas, escritas e em conversa: nenhum medicamento gravado sem confirmação, nenhuma dose já preenchida, nenhuma quantidade do biberão oferecida como «Ouvi: …».
- O meu ensaio marcou 83 leituras como suspeitas. Abri ecrã a ecrã um exemplo de cada tipo, não as 83: são as notas 4 a 6, e a 107 porta-se igual nos exemplos comparados.
- Ensaio da casa `t108-dose-biberao`: 11124 de 11124.

**Alarmes**
- 9848 comparações entre a 107 e a 108 nas 5 línguas (pt completo, as outras por amostra de 1 em 4), com sinais de perigo juntos a recusas do biberão, tosse, turno e modo calmo.
- Nenhum alarme perdido, e nenhum perdido com o modo calmo ligado.

**Modo calmo e turno**
- Febre com «Ligar 112», medicamento em atraso e sono a decorrer continuam à vista com o modo calmo.
- Passar o turno não termina o sono em curso nem apaga registos.

**Privacidade** (5 línguas)
- A morada só entra na folha partilhada com o interruptor ligado, e o texto mostrado é igual ao que sai.
- PDF da semana, texto da ligação do pediatra e caixa de erros não levam a morada nem a folha.
- Alergias na ligação só com «sim», desligado por omissão. O PDF para o médico leva-as sempre, como o pedido manda (ponto 25).

**Abrir e dados antigos**
- Dados escritos pelas versões verdadeiras 102, 103, 104, 105, 106 e 107 e abertos na 108: 446 registos em 446, nenhum em falta ou mudado, sem erros de JavaScript.
- Sem dados, abre nas 5 línguas sem erros.

**Dois telemóveis** (ensaios da casa)
- `t108-familia-dois`: 65 de 65.
- `t108-dois`: 237 verificações passaram até o meu limite de tempo cortar a corrida; `eTurno` e `eSintoma`, repetidas à parte, 11 de 11.
- `t108-partilha`: 147 passaram; a cena `acaso` foi cortada pelo meu limite de tempo e não a repeti.

## O que não vi
- 38585c3 a correr, nem a ligação do pediatra contra o servidor verdadeiro (só o texto que ela leva).
- iPhone, Android ou APK reais, microfone verdadeiro, impressão em papel.
- A atualização pelo service worker de uma versão antiga para a 108, fora do que `t108-versoes` faz.
- A comparação do aspeto do relatório, lado a lado, com o PDF modelo.
- Os outros ensaios da casa (t108-turno, t108-folha, t108-saude, t108-calmo e restantes) não os corri.

## Para repetir
Pasta `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/ver108-t/`, com `NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon`:
- `r1.js` (a falha R1; deixa `r1-107.pdf` e `r1-108.pdf`)
- `rel.js`, `rel2.js` (relatório), `voz.js`, `tela.js` (voz), `alarme.js`, `priv.js`, `vozfolha.js`, `velhos.js`
