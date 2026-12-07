# Horas a amarelo nas conversas longas, por motivo

Contagem dos registos com a hora a amarelo (`_hq.why`) nas conversas de `tests/voz/conversas.js --n 2000` (semente 4242), com uma cópia do teste que só soma os motivos (`conversas.js` com uma linha a mais: `for (const r of o.recs) if (r._hq && !r._unk) S.why[r._hq.why]++`). Corrido a 7 de dezembro de 2026 sobre o live 96 (`42fba0d`), o commit `840be86` e o commit final `80a4a9c`.

## pt

| Motivo | 96 | `840be86` | `80a4a9c` |
|---|---|---|---|
| hora no futuro (ontem?) | 1144 | 1143 | 1143 |
| hora herdada de outra ação | 766 | 982 | 840 |
| qual das horas / de qual registo | 721 | 1986 | 709 |
| «depois» sem hora | 674 | 618 | 659 |
| ruído do reconhecedor | 219 | 211 | 216 |
| sem número («há pouco») | 81 | 82 | 82 |
| início do sono | 0 | 1 | 1 |
| **total** (13559 ações) | 3605 (26,6 %) | 5023 (37,0 %) | 3650 (26,9 %) |

## pt-BR

| Motivo | 96 | `840be86` | `80a4a9c` |
|---|---|---|---|
| hora no futuro (ontem?) | 1093 | 1095 | 1095 |
| hora herdada de outra ação | 760 | 1021 | 854 |
| qual das horas / de qual registo | 742 | 1938 | 726 |
| «depois» sem hora | 496 | 443 | 483 |
| ruído do reconhecedor | 280 | 262 | 264 |
| sem número («há pouco») | 166 | 162 | 161 |
| início do sono | 1 | 1 | 1 |
| **total** (13451 ações) | 3538 (26,3 %) | 4922 (36,6 %) | 3584 (26,6 %) |

## en

| Motivo | 96 | `840be86` | `80a4a9c` |
|---|---|---|---|
| hora herdada de outra ação | 897 | 1145 | 990 |
| qual das horas / de qual registo | 888 | 1989 | 882 |
| hora no futuro (ontem?) | 775 | 776 | 776 |
| «depois» sem hora | 756 | 692 | 736 |
| ruído do reconhecedor | 303 | 290 | 296 |
| sem número («há pouco») | 271 | 269 | 269 |
| início do sono | 1 | 2 | 2 |
| **total** (13505 ações) | 3891 (28,8 %) | 5163 (38,2 %) | 3951 (29,3 %) |

## es

| Motivo | 96 | `840be86` | `80a4a9c` |
|---|---|---|---|
| hora no futuro (ontem?) | 958 | 958 | 958 |
| hora herdada de outra ação | 792 | 1020 | 876 |
| qual das horas / de qual registo | 757 | 1983 | 742 |
| «depois» sem hora | 709 | 643 | 682 |
| ruído do reconhecedor | 373 | 356 | 367 |
| sem número («há pouco») | 112 | 109 | 109 |
| **total** (13468 ações) | 3701 (27,5 %) | 5069 (37,6 %) | 3734 (27,7 %) |

## fr

| Motivo | 96 | `840be86` | `80a4a9c` |
|---|---|---|---|
| hora no futuro (ontem?) | 1177 | 1177 | 1177 |
| hora herdada de outra ação | 689 | 894 | 775 |
| qual das horas / de qual registo | 734 | 1959 | 726 |
| «depois» sem hora | 648 | 605 | 640 |
| sem número («há pouco») | 332 | 322 | 322 |
| ruído do reconhecedor | 285 | 251 | 251 |
| relativa a outra ação | 128 | 127 | 127 |
| início do sono | 1 | 1 | 1 |
| **total** (13546 ações) | 3994 (29,5 %) | 5336 (39,4 %) | 4019 (29,7 %) |

O aumento de «qual das horas» no `840be86` (cerca de 1250 por língua) vinha da regra «hora dita junto a uma pausa, antes de uma ação sem hora» (`lgEdgeDoubt`), que saiu no `80a4a9c`.
