# Verificador das doses, décima terceira ronda (T-103q)

Código novo: 12c6de2. Comparado com 9096195 e c6227d0. Só verificação, nada foi corrigido. Rondas anteriores: `d-verificador-doses.md` e `-2.md` a `-12.md`.

## Veredicto: APROVADA, com reservas escritas

As duas falhas da décima segunda ronda estão resolvidas. **Não encontrei nenhuma frase provável que ficasse errada sem aviso e que em 9096195 estivesse certa ou avisada.** Também não encontrei respostas que gravem outra dose.

O que sobra são frases pouco prováveis (ponto 2) e um caso que depende de uma decisão: **sumo e marcas de soro que a app não conhece** continuam a contar como leite sem aviso (ponto 1).

## 1. A reserva principal: sumo, Redrate, Hidraplex

| Frase | 9096195 | c6227d0 | 12c6de2 |
|---|---|---|---|
| «brufen 40 mg/ml, 3 ml e redrate 60 ml», «e dioralite 60 ml», «e sumo 60 ml» | biberão de 60 ml com aviso **na hora** | sem aviso | **sem aviso** |
| pt-BR «dipirona 50 mg/ml, 3 ml e suco 60 ml», «hidraplex 60 ml» | igual | sem aviso | **sem aviso** |
| en «calpol 24 mg/ml, 3 ml and juice 60 ml»; es «y zumo 60 ml», «y sueroral 60 ml» | igual | sem aviso | **sem aviso** |
| «brufen 40 mg/ml, 3 ml **e dei 60 ml de redrate**», «**Dei 60 ml de sumo às 10**» | **sem aviso** | sem aviso | sem aviso |
| «redrate 60 ml», «sumo 60 ml», «brufen 3 ml e redrate 60 ml» | **sem aviso** | sem aviso | sem aviso |

- **Origem:** vinha de c6227d0. Fica gravado sem aviso, confirmado no ecrã com «redrate».
- **Quão provável:** baixa a média. É preciso dizer a força do frasco e a bebida na mesma frase. Mais raro ainda é dizer «redrate 60 ml» em vez de «60 ml de redrate».
- **Porque não reprovo:** a dose do medicamento fica certa. A forma mais natural já era muda em 9096195, e o aviso que lá havia falava da hora, não do leite. O problema é geral: a app conta qualquer bebida como leite, com ou sem medicamento.
- **Pela letra da regra, a primeira linha é do mesmo tipo da falha 2 da ronda anterior.** Se quiserem aplicá-la à risca, falta juntar estes nomes à lista `ORS` de `ledger.js`. Quem decide é quem mantém a regra.

## 2. Outras frases que ficam sem aviso

Todas vinham de c6227d0. Em 9096195 tinham aviso na hora.

| Frase | O que grava | Quão provável |
|---|---|---|
| «amoxicilina 250 mg/5 ml **com 10 ml de leite**, brufen 3 ml» (também en, es, fr, pt-BR); «em 4 ml de leite» | biberão de 10 ml | Baixa. O leite foi mesmo dito, por isso o valor está certo, mas a amoxicilina desaparece. Quem diz também a dose («4 ml, com 10 ml de leite») tem aviso |
| «biberão de 4 ml amoxicilina 250 mg/5 ml, brufen 3 ml» (sem «de») | biberão de 4 ml | Muito baixa. Com «de amoxicilina» há aviso |
| «amoxicilina 250 mg/5 ml no **seu** biberão de 4 ml»; en «a 4 ml bottle» | biberão de 4 ml | Muito baixa |
| «amoxicilina 250 mg/5 ml, **40 ml**, brufen 3 ml» | biberão de 40 ml | Ninguém o diz. Só por um «4» mal ouvido |
| «amoxicilina 250 mg/5 ml, 4 ml **leite 120 ml**, brufen 3 ml» (ditado sem pausa) | biberão de 4 ml | Baixa. Não é silêncio total: a folha mostra «Não percebi: 4 ml leite 120 ml» |

## 3. O que confirmei

**Falha 1 da ronda anterior, resolvida.** Com «com leite 4 ml», «no biberão 4 ml», «antes do biberão 4 ml» e as outras línguas: 0 leituras sem aviso em 552 (394 em c6227d0, 190 em 9096195).

**Cruzamento novo** (`desc4.js`): 1558 frases em pt, en, es e fr. Juntam 16 formas de dizer o frasco, 32 de dizer a quantidade e 35 contextos. Conta biberões falsos até 30 ml sem nenhum aviso na folha:

| Versão | Sem aviso, em 3116 leituras |
|---|---|
| 9096195 | 1251 |
| c6227d0 | 350 |
| 12c6de2 | **0** |

**Falha 2, resolvida para os nomes da lista:** soro oral, soro caseiro, bioral, bi-oral, Pedialyte, Dioralyte, Adiaril, suero oral e sérum têm aviso em qualquer quantidade.

- **Aviso a mais pequeno:** «bebeu 120 ml de leite com soro» e «soro fisiológico e biberão de 120 ml» levam o aviso no leite.
- «3 ml por via oral» e «suspensão oral» não o põem no biberão, e «lavei o nariz com soro e bebeu 120 ml» também não.

**«1 miligrama por mililitro», resolvido** em pt, pt-BR, en, es e fr, também com «um», «one» e «un», e com «por cada 5 ml».

- Com um medicamento conhecido, a dose passa a ser perguntada e o nome fica limpo («Paracetamol», em vez de «Paracetamol miligrama por»).
- **Continuam de fora, sem aviso nas três versões:** «meio miligrama por ml», «1 mg cada ml», «1 miligrama em cada mililitro».
- «dois miligramas por mililitro» e «cinquenta miligramas por mililitro» têm só o aviso na hora, como em 9096195.

**Já era assim em 9096195, e continua:** «zyrtec 1 mg/ml, 2,5 ml **leite às 10**» e «2,5 ml biberão às 10», sem pausa, dão um biberão de 2,5 ml às 10 sem aviso.

## 4. Resposta sem unidade

- «2», «10» e «foram 4» já não mudam a dose quando há outro registo qualquer (extração, fralda, banho, leite). A app diz «Não sei qual registo corrigir». O caso que sobrava, «tirei leite 15 minutos…, 60 ml» com «foram 10», está resolvido.
- «3 ml» e «foram 3 ml» continuam a responder à dose. Com o brufen sozinho, «2» também.
- **Preço, por decisão vossa:** em «dei banho e brufen 40 mg/ml, 3 ml», responder «3» obriga a repetir com «ml». Em mãos livres a app diz porquê e volta a ouvir.
- «15 ml», depois de a dose já estar respondida, muda um biberão de 120 ml para 15 ml. É a correção normal do leite e a app lê o novo valor.

## 5. Aviso a mais em leite normal

O valor fica certo, por isso não é falha. Com frasco na frase e até 30 ml, só «N ml de leite» e «biberão **de** N ml» ficam sem aviso. Passam a tê-lo, e em c6227d0 não tinham:

- «**biberão 20 ml**», «leite 25 ml», «leite materno, 25 ml», en «and a bottle of 25 ml».
- Acima de 30 ml, só quando a quantidade é igual ao número do frasco: «tomou 40 ml, brufen 40 mg/ml».

É o preço da regra, e só pesa com recém-nascidos.

## 6. Mãos livres

- O aviso é lido também em «1 miligrama por mililitro» e no soro oral.
- **Por resolver, da ronda anterior:** responder «confirmo» ou «é leite» não grava, não diz nada e a app deixa de ouvir.

## 7. Números

| O quê | Resultado |
|---|---|
| Cruzamento novo (`desc4.js`) | 1558 frases, 3116 leituras: 0 sem aviso, nenhuma pior que 9096195 ou c6227d0 |
| Frases das duas rondas anteriores (`desc2.js`, `desc3.js`) | 138 e 276 frases: 0 sem aviso |
| Frases geradas contra 9096195 (`massa.js`, semente 818283) | 5585: certas 3027 antes, 5084 agora. 2 mudam de valor, «apiretal ,5 ml» passa de 5 para 0,5 ml, sempre com pergunta |
| Frases geradas contra c6227d0 (semente 848586) | 5586: 5074 certas nas duas, nenhuma pior |
| Respostas à pergunta da dose (`resp*.js`), frases sem frasco (`voz.js`, `corpus.js`) | iguais às da décima segunda ronda |
| Correções na confirmação (`m_conf*.js`) | 366, com o mesmo resultado em c6227d0 |
| Ecrã até ao registo guardado (`ecra6.js` a `ecra18.js`) | igual à décima segunda ronda, 0 erros de JavaScript |
| Testes do projeto | `doses.test.js` 888 de 888, `hora-entre.test.js` 23 de 23 |

Programas e saídas em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/q103w/h13/` (pasta temporária, fora do commit).

## 8. O que não testei

- Áudio e microfone reais. Em mãos livres, a fala e o microfone foram simulados com texto.
- A junção com o Gemini Nano.
- A persistência do aviso depois de corrigir: foi testada na décima primeira ronda e esse código não mudou.
- O resto dos testes do projeto, Safari, Firefox e o APK.
