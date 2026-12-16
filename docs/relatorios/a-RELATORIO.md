# Parte A: problemas da verificação independente da Parte 5

Versão 102 · 16 de dezembro de 2026 · ramo `ccr-19acc4e3-t9x3ul`, no commit que traz este relatório. Os testes foram corridos neste ciclo sobre esse código; as saídas estão nesta pasta (`a-*`).

## O que piorou (primeiro)

1. **O esquema do servidor passou à versão 2.** Apagar a conta Google precisa de uma função nova no servidor (`gaccount_del()`). Já a correste no Supabase real (commit `a06a9d2`), e o diagnóstico pela app confirmou «versão 2, tudo pronto» antes de a 102 ir para o live (`a-diagnostico-real-v2.md`). Quem tiver um servidor ainda na versão 1 vê no Diagnóstico «Versão 1 (esta app espera a 2)» e o botão de apagar a conta responde que o servidor precisa de ser atualizado; o resto funciona.
2. **A página de privacidade mostra «POR PREENCHER» a amarelo** no responsável e no contacto, como pediste. Está assim no live até os preencheres.
3. **Um 403 sem código do Postgres deixou de mandar correr o `schema.sql`** e passou a dizer que o servidor recusou a chave da app. É mais certo, mas é uma mensagem que mudou (ver «Testes que mudaram»).

Nenhum número da voz mudou: a Parte A não toca na voz, e a tabela do voz-essencial é igual, linha a linha, à da 101 (`a-voz-essencial.md`).

## O que mudou

### 1. Apagar a conta criada pela recuperação com Google

- Em Mais › Família e partilha há agora «Apagar acessos de recuperação do servidor», com dois botões. Aparecem com ou sem família no telemóvel (quem perdeu tudo também tem de poder apagar a conta).
- **«Apagar a conta Google do servidor»**: a app pede o início de sessão com a mesma conta Google (o servidor tem de saber que és tu), mostra a conta e o que vai ser apagado, e só apaga depois de confirmares. No servidor, `gaccount_del()` apaga o acesso guardado e a própria conta (o email e o que a Google entregou), só de quem chama.
- **«Apagar o acesso com nome e frase»**: com o nome e a frase. A app já tinha a função no servidor (`vault_del`), mas nenhum botão a usava.
- A página de privacidade explica os dois caminhos, também para quem não tem a app instalada (a app abre no browser, no mesmo endereço).

### 2. Página de privacidade

Reescrita. Saíram as duas frases que não eram verdade («apagar tudo o resto ao remover a app» e «não identificam ninguém»). Tem agora uma secção para cada sítio: o que fica no telemóvel, no servidor (por função, com os metadados que o servidor vê: o identificador de cada registo traz a hora a que foi criado, e a hora da última alteração vai às claras), na cópia de segurança e na ligação para o pediatra; a sincronização antiga por GitHub, dita como é (sem cifra); e uma tabela «Como apagar». Com a conta Google, diz que o servidor guarda o email e, normalmente, o nome, a fotografia e o identificador da conta. O responsável e o contacto estão marcados «POR PREENCHER».

### 3. Uma cópia de um bebé nunca entra noutro sem aviso

- Cada cópia leva, cifrado lá dentro, de que bebé é: um identificador ao acaso guardado com o bebé, o nome e a data de nascimento.
- Ao repor, se a cópia for de outro bebé, a app para: «Esta cópia parece ser de outro bebé», com os dois nomes, «Nada foi mudado», e dois botões, «Não repor» e «Repor mesmo assim». Nada é misturado antes da confirmação.
- Mesmo confirmando, **o nome e a data de nascimento do bebé atual não mudam**.
- Cópias antigas (sem o bebé lá dentro) comparam-se pelo nome e pela data de nascimento que trazem nos registos. Uma cópia que não diga de que bebé é também faz parar.
- Sem aviso: a cópia do próprio bebé (mesmo que tenha mudado de nome depois) e um perfil ainda vazio (telemóvel novo).

### 4. Os outros problemas médios

- **Remover um bebé** apaga também a chave das cópias dele; um bebé novo com o mesmo número já não abre as cópias do removido sem a palavra-passe. Se o removido era o único a usar a pasta, a pasta é largada.
- **Dados da conta Google e metadados**: ditos na privacidade e em `docs/PLAY_STORE.md`.
- **Verificação do AAB** (`tools/gerar-aab.py`, `aab-play.yml` regenerado): como no APK, verifica o minSdk abaixo de 26, as classes do ML Kit e do Vosk e a `libvosk.so`. O input passa por `env`. Não mexi na chave. O workflow regenerado ainda não voltou a correr no GitHub (ver «Testado no GitHub»).
- **`tests/play/verificar.py`** e **`tests/servidor/esquema.sh`** reforçados (ver abaixo).

### 5. Dos problemas baixos

- Feitos: o comentário errado do workflow; «nem a app» (a frase da app e a da privacidade dizem agora que o telemóvel que fez a cópia a abre sem pedir a palavra-passe); o 401 ou 403 por chave recusada; o IndexedDB a falhar já não é dito como chave perdida; «Sem contas» passou a «Sem conta obrigatória» nos textos da ficha.
- **Não feitos**, porque a Play Store está parada e são só da ficha: as capturas (a 5 mostra a versão do browser, «cronómetro» na pt-BR), esconder a ligação para o APK na versão da loja, a privacidade nas outras línguas e a localização na app Android.

## Testes

### Testado aqui (este contentor)

| Teste | Resultado | Saída |
|---|---|---|
| `tests/assistente/copia.test.js` | 181/181, exit 0 | `a-testes-saida.txt` |
| `tests/assistente/servidor.test.js` | 137/137, exit 0 | `a-testes-saida.txt` |
| `tests/servidor/esquema.sh` (Postgres 16 local) | 33/33, exit 0 | `a-testes-saida.txt` |
| `tests/play/verificar.py` | 83/83, exit 0 | `a-testes-saida.txt` |
| Os outros 27 testes de `tests/assistente/` e `tests/voz/ponta-a-ponta.test.js` | todos com exit 0 | `a-testes-saida.txt` |
| `dados-live.test.js` contra o live 101 (`6c48a05`) e o live 100 (`15163dd`) | 7/7 e 7/7 | `a-testes-saida.txt` |
| Voz essencial | tudo a zero, exit 0; igual à 101 | `a-voz-essencial.md` |

Na bateria, o `copia.test.js` falhou numa verificação nova (177/178): o erro era do teste, não da app (ver «Testes que mudaram», ponto 1). Corrigido o teste, correu sozinho com 178/178; depois do reforço por causa do erro N2 (ver «Erros de propósito»), 181/181.

### Testado no GitHub

Preenchido depois de publicar (os links dos workflows ficam aqui).

### Não testado

- **Apagar uma conta Google real.** Tu também não o testaste. No Postgres local, `gaccount_del()` apaga a linha de uma tabela `auth.users` imitada; no Supabase real depende de o dono da função poder apagar em `auth.users` (é o habitual, mas não o vi acontecer). O início de sessão do Google é imitado nos testes.
- **Num telemóvel real**: nada desta parte. A pasta do Android é o plugin falso.
- **O texto da privacidade** não foi revisto por um jurista.

## Testes que mudaram

1. **`copia.test.js`: 146 → 181.** Secção F nova (35 verificações): repor a cópia de outro bebé (nova e antiga), «Não repor», «Repor mesmo assim», o nome que não muda, sem duplicar, o mesmo bebé sem aviso, bebé removido, perfil vazio, IndexedDB a falhar e o aviso em inglês, espanhol e francês. **Corrigi duas vezes a lista de palavras do próprio teste**: para saber se o aviso ficou por traduzir, o teste procurava palavras portuguesas no texto, e eu tinha posto «bebé» e depois «parece», que em espanhol se escrevem da mesma forma. O texto da app estava certo; ficaram palavras que só existem em português («telemóvel», «Repor», «registos», «mudado», «mesmo assim», «Não »). Nenhuma verificação antiga mudou.
2. **`servidor.test.js`: 109 → 137.**
   - Antes: a resposta certa era `v: 1` com 13 funções, e o teste esperava «Versão 1 (esta app espera a 1)». Depois: `v: 2` com 14 funções e «Versão 2 (esta app espera a 2)», porque o esquema mudou mesmo. Caso novo `esquema1`: um servidor ainda na versão 1 tem de mostrar «Versão 1 (esta app espera a 2)» e «Falta no servidor: gaccount_del».
   - Antes: um 403 sem código tinha de dizer «não deixa a app perguntar a versão» e mandar correr o `schema.sql`. Depois: tem de dizer «recusou a chave da app» e **não** mandar correr o `schema.sql` (o verificador mostrou que uma chave inválida dava o conselho errado). O 401 com o código `42501` (permissão recusada na função) continua como antes. Caso novo `r401chave` (401 «Invalid API key»).
   - Casos novos: apagar a conta Google de ponta a ponta (sem sessão, ida ao Google, volta, confirmação, servidor sem a função, apagada), apagar o acesso com nome e frase (par errado não apaga), os botões sem família e os textos nas outras línguas.
3. **`esquema.sh`: 15 → 33.** Antes esperava `1 13 0` (versão, funções, recusadas); depois `2 14 0`. Casos novos: `gaccount_del` (anon não pode, sem sessão recusa, apaga a conta e o acesso de quem chama e só de quem chama), `gvault_del`, `fam_delete` (chave errada recusada; com a certa saem a família e os registos, a outra família fica), `vault_put/get/del`, `share_put/get/del` e a ligação expirada.
4. **`verificar.py`: 51 → 83.** Antes: procurava mensagens soltas no workflow, só os limites dos textos, só o tamanho das capturas e palavras soltas na privacidade. Depois: cada verificação do bundle como o comando exato dentro do passo «Check the bundle»; os textos nas 5 línguas, cada um com palavras da sua língua e sem palavras só de outra; nenhuma captura repetida; a privacidade por secções (o que tem de dizer e o que já não pode dizer) e os botões de que fala a existirem na app. Uma verificação antiga mudou: procurava «Cópia de segurança cifrada» com maiúscula, e a página nova escreve «cópia de segurança cifrada» a meio da frase.

## Erros de propósito

Quinze, numa cópia, um de cada vez (`a-erros-de-proposito.py`, saída em `a-erros-de-proposito-saida.txt`). V1 a V5 e V8 são os que a verificação independente da Parte 5 fez e os testes da 101 **não** apanhavam.

| Erro | O que estraga | Apanhado por |
|---|---|---|
| V1 | o bundle deixa de ser verificado quanto às duas permissões de atualização | `verificar.py` 82/83 |
| V2 | o AAB sobe o minSdk para 26 | `verificar.py` 81/83 |
| V3 | os textos em francês são os de pt-PT | `verificar.py` 80/83 |
| V4 | a captura francesa trocada pela inglesa | `verificar.py` 82/83 |
| V5 | a privacidade deixa de dizer que, com o Google, o servidor guarda o email | `verificar.py` 82/83 |
| V8 | `schema.sql` sem `on delete cascade` nos registos | `esquema.sh` 31/33 |
| N1 | a cópia de outro bebé entra em silêncio | `copia.test.js`, 3 falhas |
| N2 | confirmar troca o nome e a data de nascimento pelos do outro bebé | **não apanhado à primeira** (178/178); depois de reforçado, `copia.test.js` 179/181 |
| N3 | remover um bebé deixa a chave das cópias dele | `copia.test.js`, 2 falhas |
| N4 | uma cópia antiga de outro bebé entra sem aviso | `copia.test.js`, 3 falhas |
| N5 | `gaccount_del` apaga o acesso mas deixa a conta (o email) | `esquema.sh` 32/33 |
| N6 | qualquer pessoa pode chamar `gaccount_del` | `esquema.sh` 32/33 |
| N7 | a app diz «Conta apagada» mesmo com o servidor a recusar | `servidor.test.js`, 1 falha |
| N8 | um par nome e frase errado parece apagado | `servidor.test.js`, 1 falha |
| N9 | a privacidade volta a prometer que remover a app apaga tudo | `verificar.py` 82/83 |

**O N2 escapou à primeira.** O teste dizia verificar que o nome não muda, mas a cópia usada era mais antiga do que o nome do segundo bebé, e aí o nome ficava de qualquer forma (ganha o mais recente). Acrescentei o caso perigoso, com 3 verificações (178 → 181): os dados do primeiro bebé mudados depois dos do segundo. Com ele, o erro é apanhado. A app não mudou.

Nos erros N1, N3, N4, N7 e N8 o teste acaba com exit 2 em vez de 1: depois das falhas, um passo seguinte do próprio teste rebenta por não encontrar o que esperava. Conta como apanhado (as falhas estão na saída), mas a contagem final não aparece.

## Verificação independente

Em `a-verificacao-independente.md`, sem edições.

## O que não está garantido

- Apagar uma conta Google real (ver «Não testado»).
- A app não consegue apagar um acesso com nome e frase sem o nome e a frase: nem quem gere o servidor o encontra.
- Uma captura da ficha trocada por outra imagem diferente das 25 não é apanhada (só as repetidas). As capturas não foram refeitas.
- Cópias feitas antes da 101 por um segundo bebé têm o nome das do primeiro (`bebe-copia-AAAA-…`): aparecem na lista do primeiro bebé e contam para as 7 dele. Ao repor, o aviso de outro bebé aparece; os nomes dos ficheiros antigos não mudam.
- Dois bebés com o mesmo nome e a mesma data de nascimento, em cópias antigas, não se distinguem.
