# Centro antivenenos fora de Portugal: por confirmar

25/12. A app só mostra o de Portugal (800 250 250). Nos outros países fica o número de emergência, como na 104.

A rede da sessão não abre as páginas oficiais, e um resumo de pesquisa não chega para um número de emergência. Os números abaixo são pistas: **não estão confirmados e não estão na app**.

| País | Pista | Página a ler | A confirmar também |
|---|---|---|---|
| Espanha | 91 562 04 20 | https://www.mjusticia.gob.es/es/institucional/organismos/instituto-nacional/servicios/servicio-informacion/servicio-informacion1 | |
| Estados Unidos | 1-800-222-1222 | https://poisonhelp.hrsa.gov/faq/calling-poison-help | |
| Brasil | 0800 722 6001 | https://www.gov.br/anvisa/pt-br/assuntos/agrotoxicos/disque-intoxicacao | Se atende todos os estados |
| Austrália | 13 11 26 | https://www.healthdirect.gov.au/poisoning | |
| Irlanda | 01 809 2166 | https://poisons.ie/contact-us/ | Parece atender só das 8h às 22h |
| Canadá | 1-844-764-7669 | https://infopoison.ca/ | O Quebeque parece ter outro: 1-800-463-5060 |
| Suíça | 145 | https://www.toxinfo.ch/532_de | Se continua em 2027 |
| Bélgica | 070 245 245 | https://www.antigifcentrum.be/wanneer-bellen/ | Horário |
| Áustria | 01 406 43 43 | https://goeg.at/Vergiftungsinformation | |
| Luxemburgo | 8002 5500 | https://santesecu.public.lu/fr/urgences-gardes/autres-urgences.html | |

França, Alemanha e Itália parecem ter só centros regionais, e nos Países Baixos a linha parece ser só para profissionais.

Para juntar um país basta pôr `tox: 'número'` em `COUNTRIES` (`i18n.js`) e acrescentar aqui a frase lida na página oficial. O teste H de `perigo-conversa.test.js` tem de ser atualizado com o país.
