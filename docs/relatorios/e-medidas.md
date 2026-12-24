# Pesos em gramas e medidas impossíveis (T-104p)

Pedido do dono, 24/12/2026: na 103, um peso escrito em gramas foi guardado como quilos e esmagou o gráfico. Todos os valores deste documento, dos testes e das capturas são inventados.

## O que falhava na 103

O formulário só recusava números negativos. «2715» no campo dos quilos ficava guardado como 2715 kg, e a escala do gráfico passava a ir até perto de 2800. O peso ao nascer aceitava qualquer número. Dito ou escrito em texto, «pesa 2715» passava a 2,715 kg sem perguntar, e «pesa dois mil setecentos e quinze gramas» era lido como 2 kg.

## O que faz agora

| Onde | O quê |
|---|---|
| Formulário, peso e comprimento ao nascer | Pergunta «Querias dizer 2,715 kg?» antes de guardar. Há sempre «Corrigir o número». |
| Voz e texto | Um número sem unidade («pesa 2715»), ou com a unidade errada («2715 kg»), é perguntado. Com a unidade dita («2715 gramas»), a folha mostra 2,715 kg e a pessoa confirma em «Guardar», como em qualquer registo. |
| Correção de um registo | A mesma pergunta, antes de mudar. |
| Importar JSON e repor uma cópia | Cada valor impossível é perguntado antes de entrar. «Deixar como está no ficheiro» não muda nada. «Fechar» não importa nada. |
| Comprimento e perímetro cefálico | Milímetros, metros, polegadas, vírgula fora do sítio e campos trocados. Em unidades imperiais, também quilos, gramas e onças no campo das libras, e centímetros no das polegadas. |
| Registos antigos | Não mudam. Um aviso no Hoje, em Peso e no perfil do bebé tem «Corrigir», que abre esse registo com a pergunta. |
| Gráfico, percentis, contas, assistente e folha de emergência | Um valor impossível não conta. No resumo aparece com «(por confirmar)». |
| PDF | Diz quantas medições há por confirmar, e quais. |

O código está em `web-beta/medidas.js`. O formato dos dados não mudou.

## Os limites

Um valor é **impossível** só quando fica fora do que se conhece, com folga: peso abaixo de 0,2 kg ou acima de 12 kg mais 2 kg por mês (no mínimo 15 kg), comprimento abaixo de 18 cm ou acima de 80 cm mais 3 cm por mês, perímetro cefálico abaixo de 14 cm ou acima de 65 cm. Sem data de nascimento, os limites são ainda mais largos.

Um valor é **invulgar** quando fica longe das curvas da OMS para a idade. Guarda-se sempre, depois de «É mesmo…». Se já houver uma medição parecida nos 45 dias em redor, não volta a perguntar: um prematuro não é questionado em todas as pesagens.

Estes limites servem para apanhar enganos na escrita. Não dizem se o peso é bom ou mau.

## Prova

| O quê | Comando | Resultado |
|---|---|---|
| Teste novo, 104 | `node tests/assistente/medidas.test.js` | 241 de 241 |
| O mesmo teste na 103 | `PARA=<103>/web-beta node tests/assistente/medidas.test.js` | 18 de 188: falha, como deve (só passam as medidas vulgares) |
| Dois perigos seguidos e sinais graves (B3 e B4 do verificador) | `node tests/assistente/perigo-conversa.test.js` | 760 de 760 |
| Erros de propósito | 20 alterações ao código, uma de cada vez | 20 apanhados (dois só depois de reforçar o teste: o PDF e os campos trocados) |

## Nona verificação

O verificador reprovou o `85ccd1e` (`e-verificador-104-9.md`). Corrigido:

- Fechar na pergunta do peso, depois de confirmar uma toma na mesma frase, diz agora que a toma não ficou registada (V1).
- «670 milímetros» por extenso já não vira biberão (V2), e «7 lb 4 oz» é um só peso (V3).
- Um valor possível é sempre o que a pessoa escreveu: a pergunta é «É mesmo 1,35 kg?», nenhum botão vem destacado, e outro número só aparece se for normal para a idade e a unidade não tiver sido dita.
- 4120 com 563 já não anda em círculo, «perímetro cefálico 4,35 cm» é perguntado como cabeça, e «2 mil e 600 gramas» são 2,6 kg.

O teste novo falha no `85ccd1e` (201 de 226). Mais nove erros de propósito, todos apanhados (um só depois de reforçar o teste). No `robustez`, o peso ao nascer inventado estava em gramas (3200) e passou a 3,2 kg; o que o teste exige não mudou.

## Décima verificação

Confirmou V1, V2 e V3 e reprovou o `1da5986` (`e-verificador-104-10.md`) por um erro novo dessa correção (V4): «12 lb, 4 oz of formula at 10» juntava o peso e o biberão. Agora, com leite, fórmula ou biberão a seguir, são dois registos; depois de vírgula ou de «and», só se juntam quando nada mais vem a seguir. Corrigido também: com a app em libras, «weighs 3.4 kg» são quilos (na 103 gravava 1,54 kg sem perguntar), e «um galo na cabeça de 2 cm» não é uma medida do bebé.

## «Verificar tudo» no `7c8400b`

Vermelho ([51663259358](https://github.com/lewaluigi/app-afonso/actions/runs/51663259358)), por duas causas, ambas explicadas:

- `conversas` (5000 conversas por língua, só no GitHub): «mide ochenta. y cinco cm», partido pelo ditado, propunha também uma medida de 5 cm. A app perguntaria antes de guardar, mas a medida não existe. O resto do número volta a ficar em «Não percebi», como na 103. Teste novo em `medidas.test.js`.
- `facil`: falha do teste. Os dados inventados têm uma mamada às 20:46:12, e a página aberta no minuto seguinte via-a como a mais recente. O teste passa a retirar os registos inventados dos últimos três minutos.

## Atualização a meio

As zonas locais encontraram uma falha antes do verificador: com a página da versão anterior em cache e os outros ficheiros novos, faltava o `medidas.js` e a app não abria (`misturas`: 478 de 480). Agora a app nova reconhece essa mistura e volta a pedir os ficheiros, e os outros ficheiros funcionam sem ele. O ensaio `misturas.js` passou a guardar também um peso em cada mistura.

No `ponta-a-ponta` (638 de 650), o robô não respondia à pergunta nova: o bebé do teste tem 4 meses e as frases dizem 3 kg ou 81 cm. Agora responde «É mesmo…», como uma pessoa, e o que se espera ver guardado não mudou.

O teste corre em português, português do Brasil, inglês, espanhol e francês, com prematuros (0,212 kg, 0,5 kg, 0,9 kg, 24 cm) e bebés grandes (6,8 kg e 9,9 kg às duas semanas, 71 cm).

**Testado localmente**, no Chromium. **Não testado** num telemóvel verdadeiro nem com voz verdadeira.
