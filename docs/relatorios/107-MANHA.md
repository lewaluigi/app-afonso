# 107: relatório da manhã, 27/12/2026

**Estado às 06:30 (hora de Lisboa): a 106 está pronta. A 107 ainda não: falta fechar a voz e repetir as verificações.** Nada foi publicado nos testes nem no live.

## 1. O que piorou ou ficou por fazer

- **Voz, quantidade de leite errada (em correção).** Em onças, responder «four» a «Quanto bebeu?» gravava 4 ml, e «cento e vinte, não, noventa» gravava 120. O aviso mostrava o número gravado e dava para anular, mas a app não perguntava.
- **Voz, outras frases mal percebidas (em correção).** «Para o peito» trocava de lado em vez de parar. «Acabou o biberão, 90 ml» propunha outro biberão. «Troca de mama», sem peito a contar, mudava quem regista. A lista toda está em `107-verificacao-independente.md`.
- **Abertura:** o código que corre até os registos aparecerem é maior (mais 26 a 68 ms, com dois meses de registos). O tempo até os registos aparecerem é igual ao da 106.
- **Widget:** não há captura. Aqui só se leu o código e se imitou o telemóvel.
- **Biberão a contar visto num telemóvel com a 106 ou anterior:** aparece lá sem quantidade até terminar ou até esse telemóvel atualizar.

## 2. O que ficou pronto

| Versão | Commit | Provas no GitHub | Verificador |
|---|---|---|---|
| 106 | `089e4368deb7bcd1043e41cb7594a8e3b26682ba` (`guarda-106`) | «Verificar tudo» verde nas 13 zonas: [52043889587](https://github.com/lewaluigi/app-afonso/actions/runs/52043889587). Emulador verde, com a página 105: [52046947110](https://github.com/lewaluigi/app-afonso/actions/runs/52046947110) | Aprovada |
| 107 | por fechar (`guarda-107`) | Última: 10 zonas verdes e 3 vermelhas, sobre `1840740`: [52059623670](https://github.com/lewaluigi/app-afonso/actions/runs/52059623670) | Aprovada sobre `1840740`, com falhas a corrigir antes de publicar |

## 3. O que está publicado

- **Live:** 104, sem alterações.
- **Testes:** 105, sem alterações.
- **106 e 107: não publicadas.** `web/` no `main` ainda é a 104, e a regra é esperar pela 105 no live. Além disso, publicar agora arrancava também o APK do live.

Depois de publicares a 105 no live (`git fetch origin ccr-live-105` e `git push origin cdb0375b04bd421a6abd2690a16d5035c6af3cbf:main`) e de essa publicação acabar, a 106 publica-se com:

```
git push origin 089e4368deb7bcd1043e41cb7594a8e3b26682ba:refs/heads/main
```

## 4. Decisões tomadas por ti

São 21, em `DECISOES-107.md`, cada uma com a forma de a desfazer. As que mais se notam:

- **Peito com um sono aberto:** o peito começa logo e a app pergunta se acordou.
- **Cronómetro esquecido:** pergunta aos 90 minutos (peito, tirar leite e biberão), aos 60 (bruços) e às 14 horas (sono). Nunca termina sozinho.
- **Médias da semana:** só contam os dias completos e são precisos pelo menos três.
- **Biberão com mais de 400 ml:** a app pergunta uma vez se é mesmo.
- **Cor da app:** fica guardada em cada telemóvel, não na família.

## 5. O que não foi testado num telemóvel real

Nada da 107 passou por um telemóvel. Faltam sobretudo o microfone, o widget, a notificação, o ecrã bloqueado e o gasto de bateria.

**No teu Pixel, em 10 minutos, depois de a 107 sair nos testes:**

1. Abre a app: os registos antigos estão todos lá e a versão é a 107.
2. Começa o peito, bloqueia o telemóvel e vê se o tempo anda no ecrã bloqueado.
3. Troca de lado e termina. Confirma os minutos de cada lado no Diário.
4. Toca em «Adormeceu» e fecha a app à força. Abre-a: o sono continua a contar.
5. Diz «dormiu das duas às três e meia» e confirma a hora.
6. Diz «põe um timer» e responde «peito». Depois diz «acabou de mamar».
7. Diz «dei 2 ml de paracetamol». A dose não pode vir escolhida: tens de tocar em «Ouvi: 2 ml». Não guardes.
8. Muda a cor da app, depois o modo noturno, e volta.
9. Põe o widget no ecrã inicial. Toca em Sono duas vezes (só pode haver um sono) e depois no microfone.
10. Liga o modo de avião, regista uma fralda e desliga-o. Vê se chega ao outro telemóvel.

## 6. Capturas

Em `docs/relatorios/capturas/107/`, feitas no navegador com dados inventados: `hoje-temas.png` (7 temas, noite e madrugada), `cronometros.png`, `biberao.png`, `semana.png`, `linguas.png` e `casos.png` (sem registos, um registo, dois meses, letra a 200%, 320 px e sem internet). Falta a do widget.

## 7. Voz

`docs/VOZ-ACOES.md`: 417 ações com frase, 417 feitas a falar, 0 em falta; 16 botões não precisam de frase. Quer dizer que a app percebeu no navegador as frases escritas nessa lista. Com frases novas falha algumas, como mostra o ponto 1.
