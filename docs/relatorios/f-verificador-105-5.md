APROVADO. Commit 064251ba210dfdcaac60c4e7cb1047b7979e6f27.

# Verificador independente da 105, confirmação da quarta ronda

Só vi o que mudou entre o 60cc5a5 e o 064251b. Tudo correu localmente, em Chromium, em 127.0.0.1, com dados inventados e com a família simulada.

Os três problemas estão corrigidos nos casos que relatei. Ao apertar as provas, a app deixou de detetar duas situações que o 60cc5a5 detetava (n.º 1 e n.º 2). Nenhuma delas é pior do que na 104. Em nenhum ensaio os registos de um bebé entraram noutro por si só: é sempre preciso a pessoa tocar em «Recuperar», ou já estavam misturados pela 104.

## Lista

### 1. Sem nomes, e com a cópia do bebé removido já apagada, a marca errada escapa. Pior do que no 60cc5a5.

A app apaga a cópia de um bebé removido ao fim de 30 dias. Passos, com dois bebés sem nome:

1. Na 103 ou na 104, uma janela atrasada guarda uma cópia do bebé que acabou de ser removido.
2. Cria-se um bebé novo no mesmo lugar.
3. A app é usada na versão antiga mais 36 dias, e só depois se atualiza.

O bebé novo, que não perdeu nada, recebe a proposta de recuperar 33 registos do anterior. Se a pessoa tocar em «Recuperar», entram 31 registos do outro bebé.

    node escapa.js apagada_104_semnomes_cedo
    064251b  ✗ {"marca":1,"removidas":0,"propoe":true,"dentroSemPerguntar":0,"seTocar":31}
    60cc5a5  ✓ {"marca":0,"removidas":0,"propoe":false,"dentroSemPerguntar":0,"seTocar":0}

Falhou na 103 e na 104. **O que a pessoa vê:** «Faltam registos neste telemóvel», «Bebé sem nome», «Registos de 28/10/2026 a 25/12/2026» e «33 registos». Vê as datas, mas não há nome para ver. Com nomes, a app separa as marcas e não propõe nada.

### 2. A família herdada deixa de ser detetada quando a cópia do removido já foi apagada. Pior do que no 60cc5a5.

É o mesmo caso, **com** nomes, e com a família do bebé removido ligada ao novo por uma janela atrasada. Ao atualizar depois dos 30 dias, a 105 não pergunta e continua a sincronizar com essa família. O 60cc5a5 parava e perguntava.

    node escapa.js apagada_104_nomes_familia
    064251b  ✗ {"removidas":0,"outras":2,"trafego":1}   (2 em 2)
    60cc5a5  ✓ {"removidas":0,"outras":2,"trafego":0}   (2 em 2)

Aqui há registos de um bebé dentro do outro sem a pessoa ver nome nem datas, mas foi a versão antiga que os pôs lá. A 105 não o causa, só deixa de avisar. Se a cópia do removido ainda existir, para e pergunta (`fam_mes_103_nomes`, `fam_mes_104_nomes`).

### 3. Falta um caso do n.º 1 anterior: bebé recuperado, perda e nota ainda na 104.

Um bebé foi removido e recuperado na 104. Perde os registos, `buckets` e `jrId`, mas fica com `svId`, e a pessoa escreve uma nota ainda na 104. Ao atualizar, a marca certa muda e os 26 registos não são propostos: 4 em 4 (duas formas de perda, com e sem cópia depois de recuperar). Se a nota só for escrita na 105, passa.

    node escapa.js perda104_Rui_copia_tudo_menos_svId_104
    ✗ {"propoe":null,"marca":false,"resta":26}

A causa é a prova nova: existe uma cópia de um «removido», mas é do próprio bebé. É um caso raro, e as cópias não são apagadas.

### 4. Sem nomes, a janela antiga que só guarda depois de a 105 ter olhado. Igual no 60cc5a5.

O bebé novo recebe a proposta com os registos do anterior, com o mesmo ecrã do n.º 1: datas à vista, sem nome. Só entra se a pessoa tocar. Falhou na 103 e na 104, nas duas versões da app (`tarde_103_semnomes`, `tarde_104_semnomes`). Com nomes, passa.

### 5. Família herdada entre bebés sem nome: não pergunta.

`fam_mes_104_semnomes`. A pergunta sempre precisou de nomes e datas diferentes, e o código do 60cc5a5 já era assim. Não o corri nessa versão.

Os n.º 4 e 5 da ronda anterior (lugar escondido e caixa ocupada) ficaram de fora de propósito, e não os repeti.

## a) Os ensaios da ronda anterior

| Ensaio | Resultado |
|---|---|
| n.º 1, as 12 combinações (`perdido.txt`) | 12/12 |
| n.º 1, relógio adiantado (`resto.txt`) | Passa |
| n.º 2 e n.º 3, na 103 e na 104 (`familia.txt`) | Passam |

## b) Marcas mesmo erradas

| Ensaio | Resultado |
|---|---|
| Atualizar da 103 e da 104, 40 situações (`atualizar.txt`) | 40/40 |
| Separação morta a meio, 18 cortes, e três janelas, 8 vezes (`morta.txt`) | 26/26 |
| Todas as famílias, com as herdadas (`familia.txt`) | 33/33 |
| Bebé novo sem nada do anterior; ida e volta com registos novos (`resto.txt`) | Passam |
| Atualizar logo; atualizar logo e abrir 40 dias depois; atualizar aos 40 dias com a cópia do removido ainda lá; terceiro bebé no lugar (`escapa1.txt`, `escapa2.txt`) | Passam, com e sem nomes |
| Marcas do coordenador (`marcas.txt`) | 62/62 |

Em `escapa1.txt` há três cenas «vazia» que rebentaram por erro do meu guião. Corrigidas, passam em `escapa2.txt`.

## c) Perdas feitas na versão antiga e só depois atualizadas

- Bebé nunca recuperado: 16/16 (`escapa3.txt`). São 8 na 104 com nome e 8 na 103 sem nome, com quatro formas de perda e com ou sem outro bebé removido antes no mesmo lugar. A marca não muda ao atualizar e voltam todos os registos. Quando se perde tudo, incluindo a marca, o bebé é proposto como outro bebé, como já acontecia.
- Bebé removido e recuperado na 104: 12 de 16. As 4 falhas são o n.º 3.

## d) Mudanças nos testes

Nenhuma facilita uma verificação da app.

- `aviso-registo` com hora fixa (10:30): legítimo, porque de noite «às sete» é mesmo 19:00. O ensaio deixa de passar por outras horas. 167/167.
- `copia`: espera pela resposta em vez de um tempo fixo; as verificações são as mesmas. 233/233.
- `robustez`: os dois toques são dados na página com 250 ms de intervalo, e o servidor simulado demora 700 ms. O segundo toque apanha mesmo o botão. 47/47.
- `pronto` em `salvar2/lib.js`: tenta outra vez se a página se recarregar, até 4 vezes. Um pequeno preço: uma app que se recarregasse sozinha poucas vezes já não faria falhar estes ensaios.

## O que não vi

- Telemóvel real, APK, emulador, Safari, Firefox, e o servidor da família verdadeiro.
- O `tools/verificar.js` completo.
- A passagem dos dias foi simulada, adiantando o relógio da página.
- Não sei quantas pessoas têm bebés sem nome, ou uma janela atrasada na altura de remover um bebé.

## Como repetir

`NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon taskset -c 0,1 node docs/relatorios/f-verificador-105-5/escapa.js <cenas>`. `APP=<web-beta>` escolhe a versão: os ficheiros com `60cc5a5` no nome são dessa versão. Os outros guiões são os de `f-verificador-105-4/`.
