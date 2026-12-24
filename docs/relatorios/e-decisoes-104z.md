# Decisões do dono para a 104 (24/12, T-104z)

## 1. Botão «Ouvi» ao lado de outras ações

O botão aparece também numa frase com outras ações («mudei a fralda às 10 e dei 5 ml de brufen às 14h»), se houver um só medicamento e uma só quantidade, inteira e encostada a ele. As outras partes da frase só podem ter palavras conhecidas do dia a dia (fralda, sono, banho, peito, biberão, horas). Uma palavra que não esteja nessa lista tira o botão.

- O campo da dose continua vazio. Sem escolher, não se grava.
- Sem botão: «cuspiu metade», «vomitou», «mamou só um pouco», «vírgula cinco ml», dois medicamentos, duas quantidades.
- «Bebeu 120 ml às 10 e dei 5 ml de brufen» também fica sem botão, porque a frase tem duas quantidades. É a leitura mais prudente da regra.

Código: `mdAlone` e `mdDose` em `web-beta/rede.js`. Ensaio: `tests/assistente/dose-ouvida.test.js`, casos 3b.

## 2. Engasgos e quedas na conversa contínua

O aviso é o mesmo da frase escrita, nas cinco línguas. Aparece esteja onde estiver na conversa, também depois das primeiras 300 letras. Nada é gravado sozinho: a conversa fica na caixa e o botão «Registar o que aconteceu» abre a confirmação com tudo.

- Entram também «não respira», «inconsciente» e «convulsão», por serem mais graves do que um engasgo.
- Não são alarme: coisas que caem («a chucha caiu», «o Brufen caiu ao chão»), adormecer («caiu no sono», «fell asleep»), a febre que baixa, frases negadas, o remédio das convulsões e o nariz entupido.
- Se a frase tiver um medicamento, o aviso da rede de segurança continua por baixo do número.

Ao fazer isto apareceu uma falha antiga, corrigida: «dormiu das 10 às 11 e caiu da cama» perdia a queda sem o dizer, e «caiu do sofá às 11 e mudei a fralda às 12» punha a fralda às 11.

Código: `hurtFind` em `web-beta/nlu.js`, `lgTox` e `ledgerRead` em `web-beta/ledger.js`, `askAlarm` em `web-beta/answer.js`. Ensaio: `tests/assistente/perigo-conversa.test.js`.

## 3. Centro antivenenos

Só quando o país é Portugal, seja qual for a língua. O 112 vem sempre primeiro. Sem sinais graves na frase, o ecrã diz «Se o bebé estiver inconsciente, com convulsões ou a respirar mal, liga já para o 112» e a seguir o 800 250 250. Com esses sinais, diz apenas «Liga já para o 112» e o centro fica por baixo.

Fontes, vistas em 24/12/2026 através da pesquisa limitada a esses sítios (as páginas não abrem a partir desta sessão, porque a rede as bloqueia):

- gov.pt, «Linhas de apoio e outros contactos úteis»: «Linha Centro de Informação Antivenenos: 800 250 250». https://www.gov.pt/guias/linhas-de-apoio-e-outros-contactos-uteis
- INEM, «Sabe como funciona o CIAV do INEM?» e «Em caso de intoxicação». https://www.inem.pt/2020/01/16/sabe-como-funciona-o-ciav-do-inem/ e https://www.inem.pt/2017/05/25/em-caso-de-intoxicacao/
- SNS, «Centro de Informações Antivenenos»: número gratuito desde 01/07/2019. https://www.sns.gov.pt/noticias/2019/07/01/centro-de-informacoes-antivenenos-2/

Os centros dos outros países entram na 105.

## 4. Idade lida como peso

Casos nas cinco línguas em `tests/voz/conjuntos/regressao.js` («com 2 meses pesou 5,2 kg» dava 2 kg).

## Também corrigido

- Com a rede muito lenta, o ecrã podia ficar vazio mais de 5 s ao abrir (5,7 s no GitHub, execução 51612416298). Agora há uma frase, na língua da app, enquanto ela chega. Vazio medido aqui: antes entre 1,9 e 4,2 s em seis voltas, depois 1,2 s em três.
- Emulador API 23: `e-emulador-api23.md`.

## Provas (locais, 24/12)

- Primeira volta: assistente 22/22, atualização 6/6, línguas 2/2, salvar 25/25. Voz 15/16: o `voz-essencial` falhou porque «fell um asleep» passava por queda. Corrigido e repetido com tudo a zero, mas essa volta ainda não tinha os dois casos de queda que juntei ao conjunto `regressao`; com eles, falhou no GitHub ([51630845478](https://github.com/lewaluigi/app-afonso/actions/runs/51630845478)). A falha era do ensaio: esse conjunto conta como perdido o que abre primeiro o aviso. Os dois casos passaram para `perigo-conversa.test.js`, que carrega no botão e verifica os registos.
- Os casos novos falham no código anterior (`28b4a63`): perigo na conversa 220 de 368, dose ouvida 566 de 590.
- Erros de propósito: 14 (M1 a M13 e M6b), 13 apanhados. O M12 (tirar só a conta das quantidades) não muda nada, porque os nomes e as palavras à volta já o impedem. Na primeira volta escaparam o M2 e o M6: os ensaios ficaram mais exigentes e passaram a apanhá-los.

## Depois da sétima verificação (não aprovou o commit `a18b4a2`)

As duas falhas que bloqueavam já existiam na 103. Foram corrigidas na causa:

- **B1:** uma palavra como «fralda» ou «noite» antes de «caiu» calava a queda. Agora só conta como coisa que caiu quando abre a frase («a chucha caiu da cama»), e não depois de uma ação («mudei a fralda caiu da cama»).
- **B2:** a conversa não via sinais graves. `hurtAll` reconhece-os na caixa, na conversa e no registo: respirar mal, lábios roxos, não acorda, não reage, desmaiou, muito mole, convulsões.
- **112 sem condição** com tóxico e sinal grave, também nas dez frases que faltavam.
- Vários perigos na mesma conversa ficam todos registados, cada um com a sua hora; antes só ficava o primeiro.
- A correção de palavras já não muda o que conta o perigo («caiu do sofá» ficava «do sopa»).

`perigo-conversa.test.js`: 688 de 688; no commit anterior, 561 de 688. Nas 161 frases do dia a dia do verificador, 1 alarme falso na conversa (eram 3).

Falta: «Verificar tudo» neste commit, o verificador independente e o telemóvel real.
