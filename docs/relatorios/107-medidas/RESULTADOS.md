# Hoje parado: processador gasto (testado localmente)

`node docs/relatorios/107-medidas/cpu-ecra-parado.js` (antes da correção, 3 voltas alternadas):
```
106 Semana mediana 0.2% de um processador 0.2 0.2 0.0
107 Hoje mediana 29.4% de um processador 29.4 29.8 26.6
107 Hoje sem animações mediana 0.0% de um processador 0.0 0.2 0.0
107 Semana mediana 0.4% de um processador 0.6 0.4 0.4
```
`node docs/relatorios/107-medidas/cpu-animacoes.js`, antes e depois:
```
antes: atual 28.3% | nuvens em passos 28.5% | lua em passos 29.3% | as duas em passos 4.0% | will-change 30.3% | sem nada 0.5%
depois: atual 4.3% (4.0 4.3 5.3) | sem nada 0.0%
```
O navegador desta máquina pinta sem placa gráfica: num telemóvel os valores são outros. Não medido num telemóvel real.

# T-24 com carga (10 navegadores ao mesmo tempo em 4 processadores, 107 e 106 a par)
`NUM_T=T-24 node tests/assistente/numeros.test.js <endereço> casos`, 15 vezes cada versão por série:
```
série 1 (107 primeiro):                         107 falha 4 de 15, 106 falha 0 de 15
série 2 (nomes dos dias feitos uma só vez):     107 falha 6 de 15, 106 falha 0 de 15
série 3 (106 primeiro):                         107 falha 3 de 15, 106 falha 0 de 15
série 4 (animações em passos):                  107 falha 2 de 15, 106 falha 1 de 15
```
O que falha é sempre o limite de 2 s do primeiro toque. O limite não foi mudado. Na série 4 a 107 ainda demora mais
a encontrar o botão (mediana 704 ms contra 335 ms). Essa diferença fica por explicar.

# Arranque, 106 contra 107, dois meses de registos (874), testado localmente
`N=20 V106=<web-beta da 106> node docs/relatorios/107-medidas/arranque.js`, duas vezes, aberturas alternadas, mediana:
```
registos no ecrã | 106 290 ms [240-495] | 107 297 ms [256-541] | +2.4%
registos no ecrã | 106 413 ms [294-584] | 107 412 ms [306-716] | -0.4%
código até aí    | 106  98 ms [50-182]  | 107 166 ms [85-258]  | +69.4%
código até aí    | 106 122 ms [72-282]  | 107 148 ms [99-338]  | +21.2%
```
O limite do pedido (mediana pior mais de 10%) é para os registos no ecrã, e cumpre-se. O código até aí é maior na 107
(26 a 68 ms). Nos primeiros 9 segundos completos, com o processador 4 vezes mais lento e a app vazia (9 voltas):
```
106 código 6687 ms, trabalho total 7557 ms
107 código 6885 ms, trabalho total 7450 ms
```
Uma medição anterior, com cinco agentes a trabalhar, tinha dado +22% de código: era ruído da máquina.

# A diferença que faltava explicar nos toques (T-24, T-25), testado localmente
Ao sair do Hoje, a cor da barra de cima e do microfone mudava aos poucos (0,5 s e 0,3 s, regra antiga para todos os
botões e para a barra). Na 106 essas cores eram iguais em todos os separadores e nada mexia; na 107 mudam, e o
navegador redesenhava a barra a cada quadro. `DE=home node docs/relatorios/107-medidas/troca-de-separador.js`
(trabalho do navegador a passar do Hoje para o Bebé, mediana de 11):
```
106                                26.0 e 21.7 ms
107                               109.5 e 65.7 ms
107 cabeçalho sem transição        83.0 e 56.3 ms
107 cabeçalho e microfone          19.7 e 21.6 ms
depois da correção                 106 21.2 ms, 107 19.1 ms
```
T-24 e T-25 com seis navegadores ao mesmo tempo, 4 voltas, máquina com carga 22:
```
falhas do limite de 2 s {"106":[0,12],"107":[0,12]}
```
Ensaio: `t107-cores.test.js poupa`, T-107c16 (4 de 7 no código antigo, 7 de 7 no novo).

# Zona voz mais demorada no GitHub
`voz-essencial` 1208 s (execução 52059623670) contra 961 s na 106 (52043889587); os ensaios que só leem frases ficaram
todos entre 1,22 e 1,38 vezes. Medido aqui, `node docs/relatorios/107-medidas/leitura.js`, 400 frases, 6 voltas
alternadas, mediana: 106 841 ms, 107 800 ms. A leitura não ficou mais lenta. O mais provável é o computador que o
GitHub deu a essa execução; não foi provado.
