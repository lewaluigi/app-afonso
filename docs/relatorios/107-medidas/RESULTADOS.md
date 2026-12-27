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
