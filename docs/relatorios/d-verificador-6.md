# Verificador independente 6 da versão 103 (23/12/2026)

**Veredicto sobre a app de 6240632: REPROVADA para publicar nos testes.** O último commit do ramo, ff1c1aa, tem a mesma `web-beta/`, `tests/` e `tools/`: só mudou relatórios.

Os problemas da ronda anterior estão corrigidos, menos dois de gravidade baixa. Há dois defeitos novos, os dois de registos perdidos: um alto, que nasceu com o desenho novo, e um médio, que nasceu na mudança do `jrLost`.

Tudo medido localmente, em Chromium com perfil persistente e SIGKILL ao processo inteiro. Nada em telemóvel real nem emulador. Ensaios em `noite/ver103m/t/` (fora do repositório); `N=n3` é aeddb41, `n4` c56f7ff, `n5` 5203275, `n6` 6240632 (`n1` 01e3d56, `n2` 8c70793).

## Defeitos em 6240632

### Alta
**C1. Depois de recuperar os dados de uma cópia, ou de «Continuar sem recuperar», o diário deixa de repor registos.** Regressão: 01e3d56 e 8c70793 passam.
Passos: app nova com um registo e uma cópia interna, morta antes de o disco receber; abrir; tocar em «Recuperar»; fechar e abrir com calma; mais de um minuto depois, um registo e SIGKILL. O registo não volta e nada o propõe.

    q.js aposRecuperar
    01e3d56, 8c70793           ✓ "n1,novo"
    aeddb41, c56f7ff, 6240632  ✗ "n1"  jrV:1, empty:true, diário: [por entregar,"novo"]
    q.js aposSaltar: igual, falta "novo"

Causa: com cópias, `jrApply` sai em `return 0` antes de tirar `jrV`. A entrada do perfil antigo (que `after` exclui) ou as entradas de antes ficam por entregar, por isso em cada abertura o lugar conta como vazio e volta a sair no mesmo sítio. Lido no código: dura enquanto essas entradas existirem, até 30 dias. Medi uma abertura com calma e uma morte.
Chega-se lá pelo caminho que a própria app propõe: quem já perdeu dados uma vez fica sem a proteção, sem aviso.
Sugestão: um lugar com registos seus nunca conta como vazio, e `jrV` sai logo que a pessoa recupera, salta ou regista.

### Média
**C2. Tudo perdido, com dois bebés e cópias: ao recuperar o segundo, o que foi registado depois da cópia dele apaga-se do diário.** Regressão da mudança do `jrLost`.
Passos: dois bebés com cópia, um registo no segundo depois da cópia, localStorage perdido, SIGKILL, abrir, «Recuperar» em «Outros bebés» (s.js).

    aeddb41  ✓ "n2,x2"   (o bebé voltava à lista)
    5203275  ✗ "n2"
    6240632  ✗ "n2"

Causa provável, lida no código: o bebé entra agora por `svPut`, que chama `jrWipe` nesse lugar antes de alguém ler as entradas. Os dois bebés não se misturam e o da cópia volta. O registo perde-se sem aviso.

### Baixa
- **C3.** Perfil mudado, app morta, e outra mudança do perfil logo ao abrir: a primeira perde-se (q.js perfilLogo, aeddb41 e c56f7ff: peso vazio, comprimento 50). A chave do diário é a mesma e a segunda escreve por cima da pendente. Não corri isto nas versões anteriores.
- **C4.** Remover um bebé, criar outro no mesmo lugar e a app morrer até 4 s depois: volta o removido e o novo desaparece sem aviso (d.js removerCriarMorta, aeddb41). Sem mistura.
- **C5.** 200 registos no mesmo instante, morta 0,3 s depois: ficaram 121 (aeddb41; 78 no 01e3d56). Ritmo impossível para uma pessoa.
- **C6.** O proxy continua a recusar ligações ao servidor real (supabase.co) durante os ensaios. Nada saiu; origem por apurar.

## O que tinha encontrado antes

| Ponto | Resultado | Corrido em |
|---|---|---|
| A1 registar logo ao reabrir | ✓ | aeddb41, 6240632 |
| A1 a base falha uma vez | ✓ | aeddb41 |
| A2 bebé removido na 102 | ✓, partida confirmada | aeddb41, 6240632 |
| M1 telemóvel cheio | ✓ | aeddb41, 6240632 |
| M2 gémeos, 7 h depois | ✓ | aeddb41 |
| M3 reabrir 8 h depois e morrer outra vez | ✓ | aeddb41 |
| M4 segundo bebé e morte | ✓ | aeddb41, 5203275 |
| B1 primeira abertura depois da 102 | ✓ a 0, 3 e 15 s | aeddb41, c56f7ff, 6240632 |
| B2 dois toques | ✓, base normal e presa | aeddb41 |
| B3 registo e saída no mesmo instante | ✗ 4 perdidos em 4 no aeddb41; ✓ 0 em 4 no c56f7ff | aeddb41, c56f7ff |
| B4 transação que nunca responde | ✓, pronto em 6 s | aeddb41 |
| Perfil da família, relógio +3 h | ✓ | aeddb41, 6240632 |
| Perfil da família, pela 102 | ✓ | aeddb41, 6240632 |
| O mesmo, 20 dias depois | ✓ | aeddb41 |

B5 e B6 são os que ficam (C5 e C6).

## Mudança de hora e passagem de ano
Não se perde: **é proposto**. Na segunda morte a app abre vazia com «Recuperar dados: faltam registos neste telemóvel»; ao aceitar, voltam `antes,depois,n1` e o perfil. Igual em março, outubro e passagem de ano (i.js hora, aeddb41 e 6240632). O motivo não é a hora: já há uma cópia interna e nada no disco. Aceitar essa proposta é o que leva ao C1.

## O desenho novo, atacado
- **jrLost** (5203275, r.js): sem cópias, voltam os dois bebés e os registos; segundo bebé com cópia e o primeiro no disco, volta à lista e recupera tudo; com tudo perdido, são propostos os dois em separado, com a falha C2.
- **Lista de bebés** (aeddb41): um bebé removido na 103 ou na 102 não volta à lista.
- **commit()** (c56f7ff): resolve B3.
- **JR.o com todas as chaves** (6240632, u.js): o primeiro registo de um bebé criado vazio na 102 fica. O 5203275 também passou neste meu ensaio, mas falhou no `lugar102` do projeto (8/9), que passa no 6240632.
- **Mistura corrigida por essa linha:** bebé criado vazio na 102, registado na 103, removido na 102 e outro vazio criado no mesmo lugar. 5203275 `✗ {"nome":"Dois","r":"velho,velho2"}`; 6240632 ✓. O que distingue os dois lugares é só a chave `seen`, uma hora em milissegundos. Convém um ensaio T-xx, porque sem ela a mistura volta.
- **Contagem por abertura** (aeddb41): cinco mortes seguidas com 9 h entre elas, estão todos.
- **Duas janelas** (aeddb41 e c56f7ff): nenhuma perda provada. Uma rodada em quatro deu menos de 50, mas o ensaio matou a app antes de as janelas acabarem de escrever.

Também passaram, no aeddb41: convidado, importação desfeita, localStorage limpo, meia atualização nas quatro combinações, IndexedDB que lança erro, não abre, não existe ou recusa escrever, relógio para trás com apagar e repor, troca rápida de bebé, 103 morta, 102 e 103 (este também no 6240632).

Lentidão (aeddb41, 3000 registos): mediana de 1,5 ms por registo contra 1,8 no 98a11a5; p95 17,2 contra 11,0; abrir 3,8 s contra 4,1 s. Uma só medição de cada.

Ensaios do projeto (`morta.js`): 6240632, 8/8 nas cenas lugar102, bebeNovo, numero, lugar e outroBebe. 5203275, 8/9 noutras sete.

## Correções aos meus ensaios
- `primeira102` e `voltas` abrem agora sempre a versão nova pelo nome. `primeira103` foi retirado: o caso certo está em j.js e não foi repetido nesta ronda.
- `lugar102` confirma que o bebé 2 existia com registos e diário, e que a 102 criou mesmo outro, vazio.
- `demo` falhou no aeddb41 por ser o B3 (registo e saída imediata) e passou no c56f7ff.
- `baseLentaPrimeira` (q.js) não conta: a pessoa registava sem responder à proposta de recuperar.

## Não testado
Telemóvel real, WebView, emulador, dados da 101, `sw.js` a servir a meia atualização, passagem do GitHub para a família, e «Verificar tudo».
