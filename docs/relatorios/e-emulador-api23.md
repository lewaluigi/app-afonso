# Emulador API 23: o Android reinicia depois de abrir a app

Estado: **por explicar**. Não trava a 104.

## O que se viu

| Execução | APK | Resultado |
|---|---|---|
| 51604658168, 1.ª tentativa (job 159514130376) | live 103 | O Android reiniciou nos 8 s depois de abrir a app («Can't find service: activity») |
| 51604658168, 2.ª tentativa | o mesmo | Passou |
| 51609608868 (job 159518476677) | variante de emulador da 102, de 22/12 | A mesma falha |
| 51612767295 (job 159529032049) | live | A mesma falha: instalou às 15:18:17 e os serviços do Android morreram às 15:18:23 |

## O que está provado

- O que morre é o `system_server` do Android do emulador, e com ele todos os serviços. No registo não há falha fatal do processo da app.
- Não é novo da 103: a variante da 102, que tinha passado em 22/12 (job 157888050401), também falhou em 24/12.
- O emulador e a imagem têm a mesma versão de 22/12 (37.3.10.0). O API 36 passou sempre.
- Numa das falhas, depois do reinício a app abriu.

## O que falta

O registo guardado até aqui só mostra os serviços a morrer, não o motivo. O ensaio (`tests/emulador/correr.js`) passa a escrever as 90 linhas anteriores à primeira morte, os sinais e as faltas de memória.
Hipótese ainda não provada: a app é aberta poucos segundos depois do arranque, com o Android ainda a acabar de se preparar.
Não foi testado num telemóvel real com Android 6.
