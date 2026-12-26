# Centro antivenenos de cada país

## Na app

O número de emergência do país vem sempre primeiro. Portugal foi confirmado na 104. Os outros três foram lidos pelo dono nas páginas oficiais, a 25/12.

| País | Emergência | Centro antivenenos | O que diz a página |
|---|---|---|---|
| Portugal | 112 | 800 250 250 | Ver `e-decisoes-104z.md` |
| Espanha | 112 | 915 620 420 | «Información telefónica y emergencias toxicológicas 24 h: 915 620 420» |
| Estados Unidos | 911 | 1-800-222-1222 | «Need help now? Call the Poison Help Line at:» e, na linha seguinte, o número |
| Brasil | 192 | 0800-722-6001 | «atende pelo número 0800-722-6001», 24 horas. A página não garante que atenda todos os estados |

Páginas: [Espanha](https://www.mjusticia.gob.es/es/institucional/organismos/instituto-nacional/servicios/servicio-informacion/servicio-informacion1), [Estados Unidos](https://poisonhelp.hrsa.gov/faq/calling-poison-help), [Brasil](https://www.gov.br/anvisa/pt-br/assuntos/agrotoxicos/disque-intoxicacao).

## Por confirmar

Nestes países a app mostra só o número de emergência. Os números abaixo são pistas: **não estão confirmados e não estão na app**.

| País | Pista | Página a ler | A confirmar também |
|---|---|---|---|
| Austrália | 13 11 26 | https://www.healthdirect.gov.au/poisoning | |
| Irlanda | 01 809 2166 | https://poisons.ie/contact-us/ | Parece atender só das 8h às 22h |
| Canadá | 1-844-764-7669 | https://infopoison.ca/ | O Quebeque parece ter outro: 1-800-463-5060 |
| Suíça | 145 | https://www.toxinfo.ch/532_de | Se continua em 2027 |
| Bélgica | 070 245 245 | https://www.antigifcentrum.be/wanneer-bellen/ | Horário |
| Áustria | 01 406 43 43 | https://goeg.at/Vergiftungsinformation | |
| Luxemburgo | 8002 5500 | https://santesecu.public.lu/fr/urgences-gardes/autres-urgences.html | |

França, Alemanha e Itália parecem ter só centros regionais, e nos Países Baixos a linha parece ser só para profissionais.

Para juntar um país basta pôr `tox: 'número'` em `COUNTRIES` (`i18n.js`) e acrescentar aqui a frase lida na página oficial. O teste H de `perigo-conversa.test.js` tem de ser atualizado com o país.
