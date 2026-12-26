# 106: o que falta mudar noutros ficheiros

Escrito em 24/12/2026 pelo agente da 106, que só mexeu em `web-beta/graficos.js` e `web-beta/app.css`. Nada disto é preciso para os gráficos funcionarem. Os números de linha são os da base cfbb726.

**Pontos 1 e 2 aplicados em 26/12/2026.** Os pontos 3 e 4 esperam pelo dono.

## 1. Nomes de separadores que já não existem (parte do T-36)

A folha «O que esta app faz» fala em «Início» e «Histórico». Os separadores chamam-se «Hoje» e «Diário» (`web-beta/app.js`, linha 364).

`web-beta/extras.js`, linha 806 (`ABOUT`), e a primeira coluna da mesma chave em `web-beta/lang.js`, linha 173:

- **Trocar:** `O Início mostra há quanto tempo foi a última refeição, o sono e a fralda. O Histórico tem a linha do tempo de cada dia e uma barra das 24 horas.`
- **Por:** `Hoje mostra há quanto tempo foi a última refeição, o sono e a fralda. O Diário tem a linha do tempo de cada dia, uma barra das 24 horas e os gráficos.`

As outras colunas em `web-beta/lang.js`:

- en: `Today shows how long since the last feed, sleep and nappy. The Diary has each day's timeline, a 24-hour bar and the charts.`
- es: `Hoy muestra cuánto hace de la última toma, el sueño y el pañal. El Diario tiene la línea de tiempo de cada día, una barra de 24 horas y las gráficas.`
- fr: `Aujourd'hui indique depuis quand datent le dernier repas, le sommeil et la couche. Le Journal montre la chronologie de chaque jour, une barre de 24 heures et les graphiques.`

Os nomes são os que `lang.js` já dá a «Hoje» e «Diário» (Hoy, Diario, Aujourd'hui, Journal).

## 2. O resumo já não é só de 7 dias

`web-beta/extras.js`, linha 811, e a chave em `web-beta/lang.js`, linha 173:

- **Trocar:** `Resumo dos últimos 7 dias em texto ou PDF, com os gráficos de crescimento.`
- **Por:** `Resumo do período que escolheres, em texto ou PDF, com os gráficos de crescimento.`
- en: `Summary of the period you choose, as text or PDF, with the growth charts.`
- es: `Resumen del período que elijas, en texto o PDF, con las gráficas de crecimiento.`
- fr: `Résumé de la période de votre choix, en texte ou PDF, avec les courbes de croissance.`

## 3. Onde ficam os dados: frase a confirmar pelo dono

`web-beta/extras.js`, linha 812, diz a toda a gente: «Os dados ficam no telemóvel e num repositório privado, com cópia de segurança diária.» O repositório privado do GitHub é hoje uma opção avançada (`web-beta/lang.js`, linha 202), e a 103 é apresentada como «só no telemóvel». É um texto sobre privacidade, por isso não proponho a redação final sem confirmação.

## 4. Decisões do dono que continuam abertas

- **T-36:** escrever «ajuda» não abre ajuda nenhuma. Falta decidir o texto e o lugar.
- **T-42:** «Definições» à vista muda a navegação.
- **Passo 11, «só os três últimos registos em Hoje»:** não feito, porque punha a correção do 4.º registo a mais toques.
