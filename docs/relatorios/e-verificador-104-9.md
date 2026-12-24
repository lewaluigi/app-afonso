# Verificador independente, 104, ronda 9

**Commit: 85ccd1efbcc82c49fc73f00a54180445035b15c6. Veredicto: NÃO APROVADO.**

Quase tudo foi medido no 2ea98ee. No 85ccd1e repeti: as frases de medidas (346 leituras, iguais às do 2ea98ee), o fecho de folhas, pares.js, os dados 101/102/103, a atualização a meio e os erros de propósito.

## Bloqueiam

**V1. Toma confirmada perdida sem aviso. Nova nesta parte.**
«dei 5 ml de brufen às 10, pesa 4120 e mudei a fralda às 11», Guardar, confirmar a toma, aparece «Querias dizer 4,12 kg?». Se a pessoa fechar aí (tocar fora, Escape ou voltar), fica tudo por gravar e não há aviso nenhum: 0 registos, aviso vazio. Caixa e conversa. Nos três passos anteriores, fechar diz «Nada foi guardado. A toma de Brufen não ficou registada.» Na 103 não acontece: confirmar a toma grava logo os 3 registos. Causa: `mdLost()` (rede.js) só avisa se a folha tiver `.mdf, .mdbig, .lgl ou .lgwopts`, e a folha da pergunta (medidas.js) não tem nenhuma. Sem medicamento a perda também é muda.
Prova: `node ui5.js ../ver104q/web-beta` e o mesmo com `../../m103wb/web-beta`; `node ui4.js` (Escape e voltar).

**V2. «milímetros» por extenso vira biberão (ponto b).** Igual na 103.
«mede 670 milímetros», «comprimento 510 milímetros» (pt, pt-BR), «length 670 millimetres», «mide 670 milímetros», «mesure 670 millimètres»: propõe Biberão 670 ml, sem comprimento e sem pergunta de medida. «perímetro cefálico 435 milímetros» pergunta bem, mas junta um biberão. Com «mm» funciona.

**V3. Inglês com libras e onças: registo misturado (ponto b, imperial).** Igual na 103.
«weighs 7 lb 4 oz» grava só um biberão de 7 oz; o peso fica em «Didn't understand». «weighs 7 pounds 4 ounces» grava 7 lb 0 oz e um biberão de 4 oz, sem aviso. «weighs 116 oz» dá biberão. É antigo: se o dono o aceitar para a 105, deixa de bloquear.
Prova de V2 e V3: `node med.js ../ver104q/web-beta medidas2.txt m2-q.json` (e medidas3.txt).

## Pontos pedidos

| Ponto | Resultado |
|---|---|
| B3 (pares.js) | resolvido: 0 perdidos em 1296 (be58f14: 370) |
| B4 e bloq, extra, dia, novas, quedas | resolvido; 902 leituras, 0 erros de página; 36 com medicamento gravado, todas depois de confirmar; nenhuma dose preenchida; falsos alarmes iguais |
| a) gramas | cumprido em formulário, nascimento, texto, conversa, correção, JSON e cópia cifrada; nada gravado antes da resposta (exceção de sugestão: L2) |
| b) comprimento e cabeça | cumprido no formulário (mm, m, trocados, imperial); **não** na frase (V2, V3) |
| c) registos antigos | cumprido: intactos, «Corrigir» abre o registo certo. 101, 102 e 103 para 104, volta à 102 e outra vez 104: cerca de 940 registos, 0 em falta, 0 mudados |
| d) gráfico e PDF | cumprido, PDF nas cinco línguas |
| e) invulgar mas possível | cumprido: 49 valores, 7 idades, todos gravados iguais depois de «É mesmo» |

## O que mudou no 85ccd1e

- `git diff 2ea98ee 85ccd1e`: só guardas `typeof` e o teste de entrada em app.js. Nada muda com medidas.js presente.
- Ensaio meu (`meio.js`, `meio2.js`), service worker verdadeiro e página da 103 na cache da 104: com internet recompõe-se sozinha; sem internet diz que ficou a meio e, voltando a internet, abre. Os dois pesos e a contagem de registos ficaram iguais.
- Sem service worker: página velha sozinha e com cada ficheiro velho dá «a meio»; um só ficheiro velho abre e funciona, ou diz «a meio» (rede.js). Exceção: app.js da 103 com o resto novo (com ou sem a página velha) abre, mas «quanto pesa?» e o PDF falham (medGroups e repRange não definidos). Não é de medidas.js e não perdeu registos.
- rede-robo.js: carrega em «É mesmo» só quando o valor é invulgar; num impossível esse botão não existe, por isso não o aceita. Numa cópia com registo, não carregou nenhuma vez em rede (1162/1162), aprender (112/112) e ponta a ponta com --n 14 (170/170). O que passa a esconder: uma pergunta a mais num peso normal. O medidas.test.js apanha isso (M14).

## Erros de propósito (`erros9.py`, medidas.test.js): 14 de 16 apanhados

Apanhados: M1 a M10, M13 a M16 (limites, onças, porta do Guardar, nascimento, correção, PDF, escala, importar, aviso antigo, pergunta a mais, «Corrigir» a converter, cópia cifrada). M12 não existe.
**Passaram:** M11, «Voltar» na pergunta fecha e perde os outros registos; M17, importar comprimento e cabeça impossíveis sem perguntar. Também falta um teste para V1.

## Lista da 105 (não bloqueia)

L1 é a que recomendo corrigir já.
1. Peso verdadeiro mas invulgar: o botão destacado propõe libras e um toque grava o errado. Nascimento 1,35 dá «Sim, 0,612 kg»; «pesa 780 gramas» dá 0,354; 3,1 kg aos 3 meses dá 1,406; 31 cm dá 78,7. Não sugerir quando a unidade foi dita ou quando a sugestão é ela própria invulgar.
2. kg 4120 com cm 563 (ou cabeça 382): pergunta primeiro se estão trocados, e «Sim, trocar» anda em círculo sem gravar. «Não, está certo» resolve. Com cm 0,563, trocar leva a propor 0,255 kg.
3. «perímetro cefálico 4,35 cm» é perguntado como Comprimento.
4. «pesa 2 mil e 600 gramas» lido como 2 kg, propõe 0,907.
5. «mede sessenta e sete metros» grava 67 cm sem pergunta (103 igual).
6. Não percebidos, mas visíveis: «mede 0,67 m», «tá pesando 3184», «tá medindo 670 mm», polegadas em texto.
7. «o carrinho pesa 12 kg» fica como peso do bebé (103 igual).
8. Imperial, «weighs 7.45 kg»: a pergunta diz que está escrito 7.45 lb; a proposta está certa.
9. «pesa 41» sem data de nascimento diz «invulgar para esta idade».
10. Importar: -3 kg entra sem pergunta; «2,715» em texto perde o peso (103 igual nos dois). Um «2,715» antigo mostra «NaN kg».
11. Ficheiro com muitos impossíveis pergunta um a um, sem «deixar todos».
12. «muda o peso para 4120 gramas» cria um registo em vez de corrigir (não comparado com a 103).
13. Nascimento: depois de «abc» o campo fica com «abc».
14. app.js da 103 com o resto novo: ver acima.

## Testes do repositório

No 2ea98ee: medidas 202/202, toxicos 405/405, perigo-conversa 760/760, varios 109/109, dose-ouvida 638/638. No 85ccd1e: medidas 202/202, perigo-conversa 760/760, rede, aprender e ponta a ponta (acima).

## Não testei

- misturas.js até ao fim: parou nos 270 s que lhe dei (duas vezes, contra a 102 e a 103), sem falhas até aí (225 e 392 verificações).
- toxicos, varios e dose-ouvida no 85ccd1e; correr.js; «Verificar tudo».
- Telemóvel e microfone verdadeiros, APK, iPhone, sincronização entre dois telemóveis (só `mergeIn` com um valor impossível: fica e avisa), modo de só ver.
