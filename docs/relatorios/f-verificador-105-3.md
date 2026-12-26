APROVADA · versão 105, commit 67c433cdd326e99eb00e2d87e0587d89d16bd523 (terceira ronda)

Medido numa cópia minha (v105c/copia). j105 não foi tocado, sem push.
«3640793» é a versão da segunda ronda. «Duas vias» quer dizer caixa e conversa contínua.

## Resumo
- B1-resto e B5: corrigidos, pelas duas vias, até ao fim da folha.
- Risco contrário: há tomas verdadeiras que agora passam a nota, mas em todas as que encontrei aparece o aviso «Falaste de Brufen, mas não ficou nenhuma toma. Queres registar?». Nenhuma se perde em silêncio.
- Ficam por corrigir algumas formas negadas que já falhavam na 104 (lista, ponto 1). À letra são «medicamento negado proposto como toma»; não bloqueio porque não são regressão, critério igual ao da segunda ronda.

## 1. B1-resto e B5
- f8 a f11 (176 frases, 352 leituras): nenhuma das frases dos dois bloqueios falha.
  - «não tomou hoje o antibiótico»: nota nas duas vias.
  - «tomou brufen às oito e não tomou brufen às duas»: Brufen 08:00 + nota.
  - «bebeu 120 às nove e não bebeu 90 às duas»: 120 ml 09:00 + 90 ml 14:00, como na 104.
  - «fez cocó às nove e não fez xixi às dez»: cocó 09:00 + nota.
- 60 frases novas (f15, 5 línguas): 43 com o medicamento negado longe do verbo («não tomou desde ontem o antibiótico», «no tomó esta mañana el antibiótico»); as outras são variantes de B5. Falha uma, ponto 1 da lista, igual na 104.
- Medida larga (`node gera.js`, 1176 frases negadas, 2352 leituras, só interpretação): 182 leituras com toma; 3640793 848; 104 1040. As cinco formas do bloqueio passaram de 47 para 0. Nenhuma frase falha aqui sem falhar na 104.
- Corrigido também: «nunca lhe dei brufen», «não dei mais brufen», «no calpol given», e na conversa «tomou brufen às nove e não tomou o antibiótico» volta a dar a toma e a nota.

## 2. Risco contrário
- `node risco.js`: tomas verdadeiras ao lado de uma negação, combinadas, só interpretação, 10988 leituras.
| Língua | Leituras | Com toma: 67c433c / 3640793 / 104 | Viraram nota face a 3640793 | Sem aviso |
|---|---|---|---|---|
| pt | 6960 | 6898 / 6892 / 6604 | 22 | 0 |
| pt-BR | 392 | 392 / 384 / 360 | 0 | 0 |
| en | 2016 | 1780 / 1792 / 1792 | 12 | 0 |
| es | 810 | 744 / 744 / 744 | 0 | 0 |
| fr | 810 | 802 / 802 / 802 | 0 | 0 |
- 137 frases escritas à mão (f13), duas vias, até ao fim: 21 tomas verdadeiras passaram a nota (20 nas duas vias, «não tomou nada só brufen às nove» só na conversa), todas com o aviso e a folha «Falta uma toma?» (lista, ponto 2).
- Em todos os conjuntos (4114 comparações, `node perdas.js`): 10 tomas a menos sem aviso, todas face à 104 e nenhuma verdadeira: ou a 104 inventava («Xarope acabou», «Mana tomar antibiótico», Vitamina D negada), ou só mudou o nome («Fui antibiótico ele recusou» é agora «Antibiótico ele recusou»).
- Emendas (f14, 61 frases, duas vias): as pedidas continuam a emendar. «bebeu 90, não, bebeu 120»: só 120. «às oito, não, às nove»: só 09:00, com biberão, mama, fralda, acordar, Brufen e dipirona. Só mudaram face a 3640793 frases sem «não,» isolado (lista, ponto 3).

## 3. Regressões
- f1 a f7 e f12: nenhuma perda nova contra 3640793. Diferenças: minutos do relógio do robô, mais «hoje ninguém lhe deu a vitamina» (agora nota, melhor).
- Fuzz (`fuzz.js`): 0 diferenças contra 3640793 em 38480 leituras. Contra a 104 mantém-se: 22 perdas sem «Não percebi», em 11 frases.
- Irmão, gato e casa: 352 em 900, igual a 3640793; a 104 dava 900.
- Desempate por alfabeto: confirmado no ecrã e no Copiar («cavalo, frase, gervásio, girassol, lilás, marmota»). No armazenamento a ordem continua a ser a de chegada, com a hora de cada palavra. A caixa negra continua sem palavras.
- `node tests/assistente/calado.test.js`: 2906/2906.
- `tools/verificar.js`: 19 de 19 partes passaram (npal, caixa, medicamentos, varios, perigo-conversa, falado-pt, toxicos, tester-f1, f2, f3, f3b, f4, f5, f5b, f6, conversa-casos, adversarial-voz, porta, dose-ouvida).
- 0 erros de página e 0 exceções.

## 4. Erros de propósito (5, com `calado`)
| Erro | Resultado |
|---|---|
| segundo verbo de dar deixa de contar (rede.js) | apanhado, 2904/2906 |
| a emenda volta a apanhar as horas (falado.js) | apanhado, 2900/2906 |
| «nunca, ninguém, never, jamais» fora de `MD_DENY1` | apanhado, 2782/2906 |
| `MD_WHEN` sem «hoje, ainda, ontem» | NÃO apanhado, 2906/2906 |
| verbo negado volta a calar o medicamento dito depois (falado.js) | NÃO apanhado, 2906/2906 |
Os dois últimos tapam-se um ao outro: com os dois juntos, o teste apanha (2556/2906). Sozinhos, em 558 leituras minhas, nenhum fez um negado passar a toma; mudam o texto ou a hora da nota, e o último perde a nota em «estou cansada e ainda não lhe dei o antibiótico» (fica o aviso).

## Lista (não bloqueia)
1. Negados ainda propostos como toma, iguais na 104: «não tomou depois do almoço o antibiótico» (só na conversa), «não lhe tinha dado brufen», «il n'a pas eu son antibiotique», e em parte das combinações «não chegou a tomar brufen», «não engoliu o antibiótico», «não foi dado o antibiótico», «não bebeu o xarope». A folha «Confirma a toma» tem «Não foi dada».
2. Tomas verdadeiras que agora viram nota, com aviso (3640793 e 104 propunham a toma):
   - «ontem não hoje dei brufen às nove» (também pt-BR, es, fr), «not today yesterday took calpol at 9»;
   - «de manhã não à tarde dei brufen às duas», «não às oito tomou brufen às nove», «not at 8 gave calpol at 9», «no a las 8 tomó dalsy a las 9»;
   - «não às nove dei brufen»;
   - «dei às nove não às oito o brufen», «gave at 9 not at 8 the calpol»;
   - «dei 3 ml não 5 ml de brufen às nove», com ou sem vírgula (também pt-BR, en, es, fr).
   Com pausa («ontem não, hoje dei brufen») sai certo. A causa provável é `MD_DENY1` saltar horas, dias e quantidades até chegar ao nome. Só contar o «não» se houver um verbo de dar logo a seguir a ele e nenhum antes resolveria quase todas.
3. Sem pausa, «bebeu 90 às nove não bebeu 120 às nove», «bebeu às oito não bebeu às nove» e «bebeu 90 e não bebeu 120» já não emendam: ficam os dois biberões, à vista, como na 104.
4. Negados que não são medicamento ficam como registo, à vista, iguais na 104: os 90 ml de «não bebeu 90 às duas», a sopa de «não comeu sopa às duas», o xixi de «fez cocó às nove não fez xixi às dez» (sem pausa).
5. Emendas que já falhavam em 3640793: «tomou brufen às oito, não, tomou às nove» não regista nada, com aviso; «dei brufen às oito, não, dei às nove» fica nas 08:00, com «Confere» e «Não percebi»; «dei brufen, não, dei ben-u-ron» e «pesou 6 quilos, não, pesou 7 quilos» ficam com os dois; «tomou 5 ml de brufen, não, tomou 3 ml às nove» dá um biberão de 3 ml, com aviso da toma.
6. Continuam da segunda ronda: «não dei brufen às oito, dei às nove» só nota, com aviso; «o carro avariou e mede 61 cm» perde a medida; nomes raros em minúscula entram na lista de palavras.
7. tester-f2b: não a corri; espera pelo dono.

## O que não testei
Telemóvel real, APK, microfone e motores de voz verdadeiros, emulador, GitHub, sincronização, Safari e Firefox. Não corri as partes medidas, rede, atualizar, sw-apk e tester-f2b, nem a suite inteira. gera, risco e fuzz só leem a interpretação, não carregam nas folhas. Tudo local, em Chromium, com dados inventados; relógio às 15:30 (f1 e f3 às 21:00).

Guiões: f-verificador-105-3/ (novos: risco.js, perdas.js, j.js, erros3.py, erros3b.py, f13 a f15).
