# Verificador independente, 104, ronda 13

**Commit: 4f6e1c397bc3ef125da83e2ee0e1899f34d78503. Veredicto: APROVADO.**
É a aprovação da mudança; não corri o emulador. A execução da API 36 neste commit tem de ficar verde antes de publicar.

## 1. A app não mudou

`git diff --stat 1b614f6 4f6e1c3 -- web-beta web .github android-src-proximo tools`: vazio. Fora de docs/ muda uma linha de tests/emulador/correr.js.

## 2. É um defeito do ensaio

- Código: sem ninguém escolhido (`me` vazio), closeSheet() numa pergunta de convite apaga o convite (`pendingJoin = ''`) e mostra «Quem está a registar?» (com registos) ou as boas-vindas (sem registos). É o mesmo ecrã com que a app abre nesse estado. invStart só vai buscar o código e pergunta; entrar na família exige tocar em «Pai», «Mãe» ou «Entrar».
- O ensaio repôs a cópia na parte 6, nunca escolheu quem regista e mudou de separador por código, com essa folha aberta. Uma pessoa não chega ao «Ler QR» sem passar por ela.
- Browser (`convite.js`), app com registos recuperados e app vazia, cinco saídas do convite (Agora não, tocar fora, Escape, voltar, abrir outra vez), 10 casos:
  - 12 registos antes e depois, nos casos com registos;
  - nunca entrou em família, o convite deixou de estar pendente, 0 pedidos para fora, 0 erros;
  - um toque em «Pai» sai da folha. Na app vazia aparece a seguir a folha das cópias, que fecha. Depois o «Ler QR» fica livre nos 10 casos.
- A folha não se fecha sem escolher. É de propósito e tem três saídas: Pai, Mãe e Só ver.

## 3. As verificações não enfraquecem

- Só foi acrescentado `LS.set('me', 'Pai'); me = 'Pai'; closeSheet();` antes do último passo. Nenhum ok(), limite ou espera mudou; MIN e PARTS são os mesmos.
- As verificações do convite (pergunta sem entrar, código uma só vez, recusar, logcat) correm antes da linha mudada e continuam sem ninguém escolhido.
- tapEl continua a falhar se algo tapar o botão. Com as linhas tiradas do próprio correr.js (`passo.js`): no 1b614f6 fica tapado, no 4f6e1c3 fica livre.

## Risco a vigiar (não bloqueia)

O `pm revoke` vem 0,8 s depois de `LS.set('me')`. Se o Android parar a app nesse momento, o nome pode não ter chegado ao disco (o próprio ensaio diz que o WebView demora segundos, linha 415) e o passo volta a falhar com a mesma mensagem. Em `passo.js`, com o nome perdido, fica tapado também no 4f6e1c3. Seria uma falha à vista, nunca uma passagem falsa. No registo da API 36 não há sinal de a app ter sido parada nesse passo, e a permissão não tinha sido dada depois de reinstalar. Remédio simples para a 105: repetir a escolha de «Pai» na segunda chamada, a seguir a getPage().

## Não testei

O emulador e um telemóvel verdadeiro; as outras partes do ensaio; as provas da app, que são as das rondas 11 e 12 (a app é a mesma do 1b614f6).
