# Guião de revisão clínica

Para um pediatra ou enfermeiro de saúde infantil rever antes de a app ser aberta ao público.

## O que rever

1. Os 46 temas do guia (`kb.js` em português; `kb-en.js`, `kb-es.js`, `kb-fr.js` nas outras línguas).
2. Os avisos automáticos: febre, poucas fraldas molhadas, cor das fezes, intervalo sem comer.
3. A lista "Quando procurar ajuda urgente".
4. As sugestões do assistente que citam valores (sono, ganho de peso, fórmula por kg, tempo acordado).
5. O calendário de consultas e vacinas.

## Perguntas para cada tema

- O conteúdo está correto e atual?
- Algum valor de referência deve mudar ou ser retirado?
- Falta algum sinal de alarme?
- Alguma frase pode ser lida como diagnóstico ou atrasar uma ida à urgência?
- A fonte indicada é a adequada?

## Pontos que merecem atenção especial

- Tempos acordado entre sonos: não há recomendação oficial, o texto diz isso.
- Vitamina D: a dose citada é a portuguesa.
- Curvas de crescimento de raparigas: peso e comprimento dos meses 0 a 2 foram conferidos com as tabelas da OMS; os restantes valores devem ser conferidos linha a linha.
- Vacinas fora de Portugal: a app mostra o calendário português com aviso.
- Traduções: feitas sem revisão por nativos.

## Assistente novo (versão de testes): o que rever

As respostas do assistente vêm dos registos e do guia. Rever com atenção:

1. **Temas novos do guia** (português em `web-beta/kb.js`, traduções em `kb-en.js`, `kb-es.js`, `kb-fr.js`):
   - Ajudar a arrotar;
   - Pega e dor ao amamentar;
   - Preparar o biberão e esterilizar (água acabada de ferver, até 30 minutos, a fórmula preparada no momento, deitar fora ao fim de 2 horas);
   - Cortar as unhas;
   - Pele do bebé (inclui o teste do copo: manchas que não desaparecem com febre ou bebé abatido levam a ligar 112);
   - Viagens de carro (virada para trás pelo menos até aos 15 meses, regra i-Size);
   - Chupeta (esperar 3 a 4 semanas se amamenta; associação com menor risco de morte súbita);
   - Soluços;
   - Dentes a nascer (não causam febre alta; colares de âmbar desaconselhados).
2. **Vitamina D:** o texto deixou de dar a dose em UI. Diz apenas "a quantidade que o médico indicar". Confirmar se é o que se quer.
3. **Sinais de risco de vida:** não respira, respira mal, roxo ou azul, não reage, convulsão, engasgado. A resposta é só "Liga já para o 112" (ou o número do país) e um botão. Confirmar a lista.
4. **Outros alarmes** (febre, sangue nas fezes, queda, desidratação): a primeira frase diz para ligar ao número de emergência; por baixo, a linha de aconselhamento do país e a regra da febre abaixo dos 3 meses.
5. **Referências por idade usadas em "é normal?"** (`askRef` em `web-beta/answer.js`):
   - sono por dia (OMS: 14 a 17 h até aos 4 meses, 12 a 16 h até ao ano, 11 a 14 h até aos 3 anos);
   - 8 a 12 refeições nas primeiras 6 semanas;
   - pelo menos 6 fraldas molhadas a partir do 5.º dia;
   - cocó pelo menos 2 a 3 vezes por dia nas primeiras 6 semanas nos bebés amamentados.
   O texto para valores abaixo do habitual diz para falar na consulta se o bebé estiver bem, e no mesmo dia se estiver sonolento ou com poucas fraldas molhadas.
6. **Avisos do assistente no ecrã Hoje** (`askPatternAlerts` em `web-beta/answer.js`). Comparam com o próprio bebé, não com tabelas. O "intervalo habitual" é a mediana dos intervalos dos últimos 7 dias e só existe com pelo menos 8 intervalos; sem ele, não há aviso. Intervalos de mais de 12 horas sem nenhum registo não contam (presume-se que não foi registado).
   - **Fralda molhada:** aviso quando o tempo desde a última fralda com xixi passa, ao mesmo tempo, 8 horas, o dobro do intervalo habitual entre fraldas molhadas e o maior intervalo desses 7 dias. Texto: oferecer leite; se continuar, ou se o bebé estiver muito sonolento, contactar o médico ou o SNS 24.
   - **Comer:** só até aos 4 meses. Aviso quando o tempo desde o início da última refeição passa, ao mesmo tempo, o dobro do intervalo habitual, o intervalo habitual mais 2 horas e o maior intervalo desses 7 dias. Não aparece com uma mamada a decorrer. Texto: se o bebé estiver muito sonolento ou recusar comer, contactar o médico ou o SNS 24.
   - **Frequência:** no máximo um episódio por tipo a cada 12 horas; o aviso fica enquanto o atraso durar ou até tocar em "Visto". Não aparece se o aviso antigo da app sobre o mesmo assunto (menos fraldas molhadas do que o mínimo em 24 horas; intervalo entre refeições maior do que o definido) já estiver ativo.
   - **Perguntas para o revisor:** os limites são adequados por idade? Nas primeiras semanas, o aviso de comer devia ter um limite fixo (por exemplo, um número máximo de horas sem mamar) além da comparação com o próprio bebé? O texto deve mandar contactar mais cedo nalguma idade?
7. **"Próxima refeição":** é uma estimativa (mediana dos intervalos das últimas 48 horas) e o texto diz que o melhor sinal é o próprio bebé.

## Registo

Para cada tema: revisto por, data, alterações pedidas, aprovado (sim/não).
