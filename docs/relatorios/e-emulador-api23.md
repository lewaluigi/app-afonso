# Emulador API 23: o Android reiniciava depois de abrir a app

Estado: **causa encontrada e provada no registo** (execução [51615981830](https://github.com/lewaluigi/app-afonso/actions/runs/51615981830)). Não é da app nem da 103.

## O que se viu

| Execução | APK | Resultado |
|---|---|---|
| 51604658168, 1.ª tentativa (job 159514130376) | live 103 | O Android reiniciou nos 8 s depois de abrir a app («Can't find service: activity») |
| 51604658168, 2.ª tentativa | o mesmo | Passou |
| 51609608868 (job 159518476677) | variante de emulador da 102 | A mesma falha |
| 51612767295 (job 159529032049) | live | A mesma falha |
| 51615981830 | live | A mesma falha, agora com o registo inteiro |

## A causa

A imagem do Android 6 cifra o disco no primeiro arranque. Quando acaba, o próprio Android pára e volta a abrir todos os serviços, e leva consigo as apps abertas. O sinal «já arrancou» (`sys.boot_completed`) chega antes de a cifra acabar.

```
15:38:01.286 V CryptKeeper: Encryption progress: 90
15:38:01.693 I ActivityManager: Displayed pt.afonso.tracker/.MainActivity: +919ms
15:38:05.479 I Cryptfs : Encrypting group 47
15:38:06.068 I Cryptfs : Encrypted to sector 788792320
15:38:06.329 D Cryptfs : Just asked init to shut down class main
15:38:06.339 I ServiceManager: service 'drm.drmManager' died
```

A app abriu bem (919 ms) e não teve nenhuma falha. Passava ou falhava conforme abria antes ou depois do fim da cifra: em 22/12 abria cerca de 20 s depois do arranque, em 24/12 cerca de 14 s.

## A correção

`tests/emulador/correr.js` espera, no Android 6, que a cifra acabe e que os serviços voltem, antes de instalar o APK. O ensaio `tests/emulador/arranque.test.js` falha sem essa espera (158 de 159) e passa com ela (159 de 159).

Com a correção, o API 23 passou nas duas execuções lançadas de propósito: [51618984351](https://github.com/lewaluigi/app-afonso/actions/runs/51618984351) (esperou 33 s) e [51619003998](https://github.com/lewaluigi/app-afonso/actions/runs/51619003998) (29 s).

Na segunda falhou o API 36, por outra razão, também do ensaio: ao encher o telemóvel, o Android apagou caches e devolveu 37 MB, e a verificação «telemóvel cheio» precisa de menos de 10. O ensaio passa a encher outra vez até não caber mais 1 MB. As verificações da app nessa parte passaram.

## Não testado

Um telemóvel real com Android 6.
