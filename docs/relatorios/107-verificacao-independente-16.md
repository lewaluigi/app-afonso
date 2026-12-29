APROVADA: commit d80295558f07bd88c0ab292ddf3a06ff20f48ebd

# Verificação independente 16 da 107b

SHA lido com git rev-parse HEAD na pasta b107 (guarda-107b). Ensaiado numa cópia só minha, comparado com 231b949 e b7e53f3.
Corrido na app, num navegador de cada vez, com frases escritas e em conversa. Não corri as zonas nem o "Verificar tudo". Esta aprovação não os substitui.

## Falhas dos relatórios 14 e 15

- Relatório 14 («não quer a sopa e muito mole», «não faz xixi, muito mole» e as outras): todas com o 112, escrito e em conversa.
- Relatório 15, ponto 1 («vomitou o leite todo, muito mole», com e sem vírgula, e as outras com «todo» e «toda»): todas com o 112, escrito e agora também em conversa.
- Relatório 15, ponto 2 (dois medicamentos e biberão, resposta «Medicamento»): a primeira folha oferece «Ouvi: 3 ml» e «Ouvi: 5 ml», por esta ordem, nenhuma escolhida, nas 5 línguas.

## Lotes, contra o 231b949

Avisos no 231b949 / b7e53f3 / d802955:

| Lote | Escrito | Conversa |
|---|---|---|
| Perigo de vida (157) | 113 / 157 / 157 | 89 / 157 / 157 |
| Perigo de vida, segundo (135) | 76 / 130 / 130 | 59 / 126 / 126 |
| «Mole» com outros verbos (47) | 37 / 47 / 47 | 7 / 47 / 47 |
| Cama, sofá, barriga (32) | 30 / 32 / 32 | 30 / 32 / 32 |
| Relatório 12 (133) | 119 / 127 / 127 | 77 / 123 / 123 |
| Dois factos seguidos (78) | 76 / 78 / 78 | 49 / 78 / 78 |
| Relatório 13 (136) | 129 / 136 / 136 | 83 / 131 / 131 |
| Relatório 14 (92) | 82 / 89 / 90 | 29 / 86 / 87 |
| Relatório 14, combinações (143) | 135 / 139 / 139 | 57 / 136 / 136 |
| Relatório 15 (58) | 49 / 46 / 58 | 14 / 45 / 57 |
| Relatório 15, «todo» (21) | 19 / 13 / 21 | 5 / 13 / 21 |
| Novas desta ronda (33) | 26 / 30 / 32 | 4 / 30 / 32 |

A única das 33 novas sem aviso é «não está todo mole, está bem», que é uma negação e está certa.
Nenhuma frase de perigo destes lotes perdeu o 112 face ao b7e53f3.
Face ao 231b949 só faltam frases escritas que já tinha dito que não contava, por serem ambíguas ou pouco naturais: «tem a barriga muito mole», «fralda sem xixi muito mole», e «cocó líquido» ou «cocó preto» com «e muito mole» ou com vírgula.

## Doses com dois medicamentos e biberão

18 frases, 37 percursos até ao fim, nas 5 línguas, mais as 67 frases das rondas anteriores:
- Nada gravado sem escolha. Nenhuma dose vem escolhida.
- Resposta «Medicamento», primeira folha: a dose colada ao nome primeiro, a do biberão a seguir. Segunda folha: sem dose oferecida, escreve-se.
- Resposta «Foi leite»: as duas folhas sem dose oferecida; o biberão fica com a sua quantidade.
- «Não gravar esta quantidade» (só experimentada em pt): o biberão fica sem quantidade.
- Também bem com o biberão dito antes ou no meio, com horas diferentes e com gotas («Ouvi: 5 gotas» e «Ouvi: 7 ml»).
- Os percursos com um só medicamento ficaram iguais ao b7e53f3.

## Confirmações

- A app abre, sem erros de JavaScript nestes ensaios.
- Lista por guardar com «Registar o que aconteceu» e «Guardar»: volta, nas 5 línguas.
- Privacidade: a diferença de código só mexe na leitura das frases e na dose oferecida. Li-o, não fiz ensaio próprio.

## Notas que não obrigam

1. Com a resposta «Medicamento», a primeira folha ainda oferece só a quantidade do biberão em quatro frases raras. Nada vem escolhido, a frase está à vista, e foi a pessoa que disse que a quantidade era do medicamento:
   - «dei 3 ml de paracetamol e 5 ml de paracetamol acabou o biberão 10 ml» (só «Ouvi: 10 ml»)
   - «dei 3 ml de paracetamol 120 mg/5 ml e 4 ml de brufen acabou o biberão 10 ml» (só «Ouvi: 10 ml»)
   - «dei 3 ml de paracetamol ou 4 ml de brufen acabou o biberão cinco ml» (só «Ouvi: 5 ml»)
   - «dei 3 ml de paracetamol não 4 ml dei 2 ml de brufen acabou o biberão cinco ml» (só «Ouvi: 5 ml»)
   Nestes casos seria mais seguro não oferecer nada.
2. Na folha com as duas doses, o texto continua a dizer «Na frase há outra quantidade: cinco ml», embora os 5 ml já estejam num botão. Confunde um pouco, mas já não esconde os 3 ml.
3. Frases normais que passaram a mostrar o 112 e não mostravam no b7e53f3: «deixou cocó na fralda, muito mole» (por «deixou» contar como recusa).
4. Alarmes a mais sobre cocó que desapareceram, e bem: «fez pouco cocó, muito mole», «cocó com pouco muco, muito mole», «cocó não é duro, é muito mole», «cocô sem sangue, bem mole», «selles sans sang, très molles». Continuam: «cocó não estava duro, muito mole» e «ses selles ne sont pas dures, très molles».
