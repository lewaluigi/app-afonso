# Parte 4: versão do esquema e diagnóstico do servidor

Versão 100 · 7 de dezembro de 2026 · ramo `ccr-19acc4e3-t9x3ul`, no commit que traz este relatório. Os testes foram corridos neste ciclo sobre esse código; as saídas estão nesta pasta (`p4-*`).

## O que piorou (primeiro)

Nada. A Parte 4 não mexe na voz: o essencial ficou a zero (`p4-voz-essencial.md`) e os ficheiros da voz são iguais aos da versão 99, por isso não repeti as conversas longas.

Na bateria, o `tempo.test.js` falhou na primeira volta: a máquina estava ocupada com outras execuções em paralelo (a verificação independente da Parte 3 e as conversas longas da versão seguinte). Corrido sozinho: máximo 63 ms, abaixo do limite de 100 ms, exit 0. Não mudei o teste.

## O que mudou

1. **`schema_version()` em `supabase/schema.sql`.** Uma função nova, só de leitura, que diz a versão do esquema (1), que funções da app existem no servidor e quais a app não pode chamar. Não lê nem devolve dados de ninguém. O ficheiro continua a poder ser corrido as vezes que for preciso, sem perder dados.
2. **Mais › Ajuda › Diagnóstico do servidor.** Pergunta `schema_version()` e mostra, por funcionalidade (sincronização da família, recuperação com nome e frase, recuperação com Google, ligação para o pediatra), «Pronto.», o que falta ou o que está sem permissão. Se faltar alguma coisa, diz o que fazer: correr `supabase/schema.sql` no SQL Editor do Supabase. Também distingue: servidor com o esquema antigo (sem `schema_version()`), versão mais antiga do que a app espera, sem ligação, erro do servidor e resposta que não se percebe. O botão «Copiar diagnóstico» copia o texto (sem dados da família).
3. **A app continua a funcionar.** Nada disto bloqueia: os registos ficam no telemóvel e o que precisa do servidor volta quando ele estiver pronto. Quando a sincronização falha porque falta uma função, a mensagem passa a ser «O servidor precisa de ser atualizado (Mais › Ajuda › Diagnóstico do servidor)» em vez de um erro técnico, e as alterações ficam por enviar.
4. **Textos novos** nas 4 línguas.

## O que tens de fazer

Correr o ficheiro `supabase/schema.sql` inteiro no SQL Editor do Supabase (o mesmo de antes, com a função nova no fim). Pode ser repetido sem perder dados. Até lá, o diagnóstico diz «O servidor tem um esquema antigo, sem versão» e tudo o resto continua igual. Eu não corri nada no Supabase real.

## Testes

### Testado aqui (este contentor)

| Teste | Resultado | Saída |
|---|---|---|
| `tests/assistente/servidor.test.js` (novo): 9 casos de servidor, imitado | 65/65, exit 0 | `p4-testes-saida.txt` |
| `tests/servidor/esquema.sh` (novo): `schema.sql` num Postgres 16 local | 11/11, exit 0 | `p4-testes-saida.txt` |
| Os outros 27 testes de `tests/assistente/` e `tests/voz/ponta-a-ponta.test.js` | todos com exit 0 (o `tempo.test.js` só sozinho, ver acima) | `p4-testes-saida.txt` |
| `dados-live.test.js` contra o live 98 (`c51182e`) e o live 97 (`1005ed9`) | 7/7 e 7/7 | `p4-testes-saida.txt` |
| Voz essencial | tudo a zero, exit 0 | `p4-voz-essencial.md` |

### Não testado

- **O Supabase real.** O esquema foi testado num Postgres 16 local e descartável, com os papéis `anon` e `authenticated` e a função `auth.uid()` imitados. O PostgREST (a camada do Supabase entre a app e a base de dados) não foi testado: as respostas dele (o erro 404 com o código `PGRST202` quando uma função não existe, o 401 com `42501` sem permissão) são imitadas em `servidor.test.js`, com o formato que o PostgREST usa.
- **A versão do Postgres do teu projeto** no Supabase pode ser outra (testei a 16).
- **Num telemóvel real**: o diagnóstico é uma página de texto, sem nada próprio do Android.

## Testes que mudaram

Os dois testes desta parte são novos: `tests/assistente/servidor.test.js` (o diagnóstico na app, com o servidor imitado) e `tests/servidor/esquema.sh` (o `schema.sql` num Postgres local). Nenhum teste antigo mudou.

O `servidor.test.js` foi reforçado durante o ciclo, antes de fechar a parte:

1. **Antes:** no caso «versão mais antiga», o teste só exigia que não aparecesse «Pronto.»; no caso da resposta que não se percebe, só exigia que aparecesse um aviso qualquer. Os erros de propósito 3 e 4 passaram (60/60). **Depois:** o caso da versão exige a linha «Esquema: ⚠ Versão 0 …», e o da resposta estranha exige «A resposta do servidor não se percebe», o que fazer e nenhum «Pronto.».
2. **O teste reforçado encontrou um erro na app:** uma resposta que não é JSON aparecia como «Sem ligação», o que levava a procurar o problema no sítio errado. Corrigido em `cloud.js`: passa a dizer que a resposta não se percebe.
3. **Caso novo `jsonEstranho`:** um JSON válido mas sem a lista de funções (`{"ok": true}`). Sem ele, o erro 3 (uma resposta estranha tratada como certa) continuava a passar, porque o caso antigo só usava uma resposta que não é JSON. Com ele: 65 verificações.

## Erros de propósito

Seis erros numa cópia (`p4-erros-de-proposito.py`): os 4 primeiros na app, corridos contra o `servidor.test.js`; os 2 últimos no `schema.sql`, corridos contra o `esquema.sh` no Postgres local. Saída em `p4-erros-de-proposito-saida.txt`, corrida com o teste na forma final (65 verificações).

| Erro | Apanhado | Como |
|---|---|---|
| 1. uma função sem permissão aparece como «Pronto.» | sim | 64/65, «sem permissão mostrado» |
| 2. o esquema antigo aparece como erro de ligação, sem dizer o que fazer | sim | 64/65, «diz que é antigo e o que correr» |
| 3. uma resposta estranha passa como se estivesse tudo certo | sim | 64/65, «JSON sem a lista de funções, assinalado» |
| 4. um esquema mais antigo do que a app espera não é assinalado | sim | 64/65, «versão antiga, assinalada» |
| 5. `schema_version()` só para quem tem sessão (a app usa `anon`) | sim | 7/11 |
| 6. a lista de funções recusadas pergunta pelo papel errado | sim | 10/11 |

Na primeira volta, com o teste antes do reforço (60 verificações), os erros 3 e 4 passaram (ver «Testes que mudaram»).

## Login com Google para outras pessoas

Ficou uma linha no `docs/ESTADO-VOZ.md`: enquanto a app da Google estiver em modo de teste na consola da Google, só as contas que lá juntaste conseguem usar a recuperação com Google. Para qualquer pessoa, é preciso publicar o ecrã de consentimento na consola da Google. Não mexi na consola.

## Resultado final

Critérios verdes: `servidor.test.js` 65/65, `esquema.sh` 11/11, bateria completa com exit 0, voz essencial a zero, os 6 erros de propósito apanhados. Publicada na versão de testes e no live sem esperar pela verificação independente, como pediste; o que ela encontrar fica para a versão seguinte.

## O que não está garantido

- O comportamento contra o Supabase real (ver «Não testado»).
- O diagnóstico só vê as funções que a app usa e as permissões delas. Não verifica as tabelas por dentro nem as regras de segurança das linhas.
- Se o Supabase mudar o formato das respostas de erro, o diagnóstico pode passar a mostrar «O servidor respondeu com o erro 404» em vez de «esquema antigo». Continua a não bloquear nada.

## Depois da verificação independente

A verificação independente está copiada sem edições em `p4-verificacao-independente.md`. Reproduziu o 65/65 e o 11/11 e não encontrou batota ativa, mas os testes só apanharam 1 dos 8 erros novos que ela inventou. A versão 100 já estava publicada (pediste para não esperar); tudo isto foi corrigido na versão 101.

**Imprecisões deste relatório:** são 10 casos de servidor, não 9; o diagnóstico procurava as funções pelo nome, não pela assinatura; qualquer 404 (mesmo uma página de um proxy) aparecia como «esquema antigo»; não havia tempo limite; as afirmações «a cópia não tem dados da família» e «o ficheiro repete-se sem perder dados» eram verdade mas nenhum teste as verificava.

**Corrigido na versão 101:**
- `schema_version()` procura cada função pela assinatura completa e só no esquema `public` (`to_regprocedure`), com `pg_temp` no fim do `search_path`.
- Só o código `PGRST202` do PostgREST conta como esquema antigo; outro 404 é um erro do servidor.
- 401 ou 403 ao perguntar a versão: «O servidor não deixa a app perguntar a versão do esquema», com o que correr (antes: «erro 401, tenta mais tarde»).
- Campos com o tipo errado (`denied` como texto, `fns` como lista de objetos): «A resposta do servidor não se percebe», nunca «Pronto.».
- Ao fim de 10 segundos sem resposta: «O servidor não respondeu a tempo».

**Testes reforçados:** `servidor.test.js` passou de 65 para 109 verificações (casos novos: sem `fam_delete`, telemóvel sem rede, 401, 403, 404 que não é do PostgREST, `denied` como texto, `fns` como objetos, rede lenta; o texto copiado sem dados da família; «Pronto.» traduzido; o caso «certo» também tem de dizer que a app continua a funcionar). `esquema.sh` passou de 11 para 15 (os registos ficam depois de repetir o ficheiro; `share_get(int)` e `outro.share_get(text)` contam como em falta). Os 9 erros do verificador (A a I, `p5-servidor-erros-de-proposito.py`) são agora todos apanhados. Saída em `p5-servidor-erros-de-proposito-saida.txt`.
