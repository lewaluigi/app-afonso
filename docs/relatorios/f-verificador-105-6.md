APROVADO. Commit d7a6997ae42a1572662b87d79df9a244d2330248.

# Verificador independente da 105, confirmação da T-105u

Só vi o que mudou entre o 064251b e o d7a6997. Sobretudo li o código, e corri dois ensaios curtos, localmente, em Chromium, com dados inventados e a família simulada.

## 1. Com os ficheiros todos novos, muda alguma coisa?

Não. Pela leitura, as guardas dão o mesmo valor do que antes quando as funções existem:

- `svWinOld`, `svFamHeld` e `svStart` fazem o mesmo do que `winOld`, `famHeld` e `placeStart`.
- `famNew` só ganhou a pergunta se `famLook` existe, e com o `salvar.js` novo existe sempre.
- A guarda do `profStart` está antes de se escrever seja o que for no lugar.

Ensaio: com tudo novo, `meio.js nenhum` passa, e uma família herdada para e pergunta, uma família certa não para (`familia.txt`, 5/5).

## 2. Um arranque com ficheiros misturados

`meio.js` parte de um telemóvel da 104 com dois bebés, um deles com família. Abre uma vez com a mistura, escreve, copia, remove um bebé, cria outro e tenta recuperar o removido. Depois abre com tudo novo e compara.

| Ficheiros velhos (104) | Resultado |
|---|---|
| `app.js`; `salvar.js`; `extras.js`; `cloud.js` | Passam |
| `app.js` e `extras.js`; `app.js` e `salvar.js`; `backup.js` e `salvar.js`; `extras.js` e `salvar.js` | Passam |

Em todas, a app abre sem erros na página, nada se perde, repete ou mistura, e as marcas dos bebés ficam diferentes. O bebé novo não herda a família, e na abertura seguinte não há proposta falsa nem família certa parada. Com o `extras.js` velho e o `salvar.js` novo, recuperar um bebé removido é recusado com «Reinicia a app e tenta outra vez». Não se escreve nada, e a cópia fica.

Na primeira corrida, duas misturas rebentaram por o meu guião mudar de página cedo demais. Corrigido, passam (`meio2.txt`).

### Fica na lista (só por leitura, não ensaiado)

1. **As proteções novas não valem nesse arranque.** Com o `app.js` ou o `salvar.js` velho, uma família herdada continua a sincronizar em silêncio, e uma janela atrasada pode guardar uma cópia com a marca errada. É o que a 104 já faz sempre. Como `famOk` não fica escrito por engano, a pergunta é feita na abertura seguinte, com as limitações já ditas em `f-verificador-105-5.md`.
2. **Bebé sem nome criado com o `extras.js` velho e o `salvar.js` novo.** O lugar fica sem `start` e o `jrId` fica marcado como refeito (`jrN`). Se, ao mesmo tempo, uma janela atrasada lá tiver deixado a marca do bebé anterior, a abertura seguinte não tem prova para a separar. O pior caso é uma proposta com registos do outro bebé, que só entram se a pessoa tocar. Precisa de três coincidências.

Nenhum dos dois é pior do que a 104.

## 3. Mudanças nos testes

Nenhuma facilita.

- `adversarial` e `adversarial5`: esperam pelo resultado, até um limite, em vez de um tempo fixo. A verificação final é a mesma.
- `mutacoes`: marca a chave por apagar e cria o bebé no mesmo passo. Continua a exigir que o lugar 2 seja recusado.
- `misturas`: ganhou uma verificação. O `profStart` e o `svNewId` podem falhar dentro de um `try`, sem que ela os veja; o `meio.js` cobre esses caminhos.
- `verificar-lista`: `respostas` corre sozinho, com o mesmo limite de 100 ms, e entrou a mistura com a 104. É mais exigente.

## O que não vi

- Não corri `misturas.js`, `adversarial`, `adversarial5`, `mutacoes` nem `respostas`: só li as mudanças.
- Misturas com a 103 ou com versões mais antigas, e misturas com mais ficheiros do que os da tabela.
- Uma janela atrasada durante o arranque misturado.
- Telemóvel real, APK, o service worker a cortar mesmo uma atualização, Safari e Firefox.

## Como repetir

`NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon taskset -c 0,1 node docs/relatorios/f-verificador-105-6/meio.js [app,salvar,extras,...]`. A 104 é lida de `../n104/web-beta`, ou da pasta em `V104`.
