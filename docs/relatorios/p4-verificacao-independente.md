# Verificação independente da Parte 4 (versão 100, commit 439fd22)

Cópia limpa: `scratchpad/ver4`. Nada foi corrido contra o Supabase real nem contra nenhum servidor real; o servidor foi sempre imitado (`page.route`) ou um Postgres 16 local. Scripts desta verificação: `scratchpad/ver4-sondas/` (`sonda.js`, `efeito.js`, `clique.js`, `erros-novos.py`). Cópias com erros: `scratchpad/ver4-erros/`.

## Resumo

- Os números do relatório reproduzem-se: `servidor.test.js` 65/65 e `esquema.sh` 11/11. Os erros 5 e 6 do relatório também foram reproduzidos (7/11 e 10/11).
- `schema_version()` está bem no essencial: só lê, não devolve dados de ninguém, tem `SECURITY DEFINER` com `search_path` fixo, só `anon` e `authenticated` a podem executar, e o ficheiro pode ser corrido de novo sem perder registos (confirmei com dados). Há dois pontos fracos: conta funções **pelo nome, não pela assinatura**, e o `search_path = public` deixa uma tabela temporária `pg_proc` sobrepor-se ao catálogo.
- O diagnóstico nunca bloqueia a app (confirmado com rede lenta de 25 s: dá para registar enquanto espera). Mas o diagnóstico **engana-se em casos que o relatório diz que distingue**: qualquer 404 (página HTML de um proxy, 404 do gateway) passa a «esquema antigo, atualiza o servidor»; um 401/403 em `schema_version` aparece como «erro 401. Tenta mais tarde», sem apontar para o `schema.sql`; `denied` com o tipo errado é ignorado e dá «Pronto.». Não há tempo limite: com rede lenta fica em «A verificar…» indefinidamente.
- Não encontrei batota ativa nos testes, mas há lacunas sérias: o botão «Copiar diagnóstico» **nunca é testado** (apesar do comentário da linha 89 dizer que «the copy works») e o `esquema.sh` não verifica que os dados sobrevivem a uma nova corrida, embora o relatório o afirme como propriedade central.
- De 8 erros novos de propósito, **os testes só apanharam 1** (o de controlo). 7 passaram despercebidos, incluindo um que mete as chaves da família no texto copiado e outro que apaga os registos ao correr o `schema.sql` outra vez.
- A linha sobre o login com Google está em `docs/ESTADO-VOZ.md:9`. As traduções novas (en, es, fr) estão todas em `web-beta/lang.js:130`.

## Reproduzido

| Comando | Resultado aqui | Relatório |
|---|---|---|
| `NODE_PATH=/opt/node-tools/node_modules node tests/assistente/servidor.test.js http://127.0.0.1:8851/` | `Diagnóstico do servidor: 65/65`, exit 0 | 65/65 |
| `bash tests/servidor/esquema.sh /var/lib/postgresql/sock 5499` | `Esquema do servidor (Postgres local): 11/11`, exit 0 | 11/11 |
| `p4-erros-de-proposito.py 5` e `6` + `esquema.sh` | 7/11 e 10/11 | 7/11 e 10/11 |

Nota: o `playwright` não está em `/home/user/app-afonso/tests/node_modules` (a pasta não existe); está em `/opt/node-tools/node_modules`.

Também confirmei à mão, com cliques reais, que o botão «Diagnóstico do servidor» em Mais › Ajuda e o botão «Copiar diagnóstico» funcionam (o teste chama `EXTRA_ACTIONS.srvdiag()` diretamente e nunca clica nem copia).

## schema_version()

Código: `supabase/schema.sql:168-183`. Testado numa base `ver4_a` no Postgres local (já apagada).

| Pergunta | Resposta | Prova |
|---|---|---|
| Só de leitura? | Sim. É `language sql stable`, só faz `select` sobre `pg_proc`. Corre dentro de `begin transaction read only` sem erro. | `select schema_version()` numa transação só de leitura devolveu `1` |
| Devolve dados de alguém? | Não. Só `v`, nomes de funções e nomes de funções recusadas. Não toca em `fam`, `rec`, `vault`, `gvault`, `share`. Expõe a lista de funções e permissões a `anon`, mas isso já é legível por qualquer papel no catálogo do Postgres. | leitura do código |
| `SECURITY DEFINER` e `search_path` fixo? | Sim: `prosecdef = t`, `proconfig = {search_path=public}`, dono `postgres`. | `pg_proc` |
| Quem pode executar? | `proacl = {postgres=X, anon=X, authenticated=X}`; `revoke all ... from public` funciona (um papel novo `qualquer` deu `has_function_privilege = f`). No Supabase real há privilégios por omissão que também dão a `service_role`; não testável aqui. | `pg_proc.proacl` |
| Pode ser corrido várias vezes sem perder dados? | Sim, no código original: criei família e registo, corri o `schema.sql` outra vez, `rec` e `fam` continuaram com 1 linha cada. | ver «Reproduzido» e erro E |

Pontos fracos encontrados:

1. **Conta pelo nome, não pela assinatura** (`schema.sql:175`, `left join pg_proc p on p.proname = w.f`). Apaguei `share_get(text)` e criei `share_get(int)`: `schema_version()` diz que `share_get` existe e não está recusada, logo a app mostraria «Pronto.» quando a chamada real falharia com PGRST202. Com duas versões (uma permitida, outra recusada), `denied` mostra a função como recusada mesmo que a usada esteja certa ou vice versa. Um servidor com uma versão antiga de uma função (assinatura diferente) é exatamente o caso que o diagnóstico devia apanhar.
2. **`search_path = public` sem `pg_temp` explícito.** Numa sessão SQL como `anon` (com privilégio `TEMPORARY`), `create temp table pg_proc(...)` faz `schema_version()` devolver `fns: []`, porque o esquema temporário é procurado antes de `pg_catalog` para tabelas. Impacto real muito baixo (o PostgREST não deixa `anon` criar tabelas, e só afeta a própria sessão), mas a prática recomendada para `SECURITY DEFINER` é `search_path = ''` ou nomes qualificados (`pg_catalog.pg_proc`). As outras funções do ficheiro seguem o mesmo padrão, por isso isto não é novo da Parte 4.
3. O `revoke all ... from public` não protege contra os privilégios por omissão do Supabase no esquema `public`; não é um problema aqui (a função é para ser pública), só uma nota.

## Diagnóstico na app

Código: `web-beta/cloud.js:17-27` (`cloudRpc`) e `:257-313` (diagnóstico). Sondado com `scratchpad/ver4-sondas/sonda.js` (16 respostas imitadas).

| Situação | O que a app mostra | Avaliação |
|---|---|---|
| Rede lenta (resposta a 25 s) | «A verificar…» durante todo o tempo. Não há `AbortController` nem tempo limite (`cloud.js:19`). Dá para fechar o painel e registar (37 → 38 registos). «Copiar diagnóstico» enquanto espera lança um segundo pedido e não dá sinal nenhum durante pelo menos 4 s. | Não bloqueia, mas fica sem resposta sem limite. |
| 401 com `42501` em `schema_version` | «Ligação: ⚠ O servidor respondeu com o erro 401. Tenta mais tarde.» Sem «precisa de ser atualizado». | **Errado.** É exatamente o erro 5 do relatório (`schema_version` sem permissão para `anon`): o SQL apanha-o, mas a app diz «tenta mais tarde» em vez de mandar correr o `schema.sql` (`cloud.js:276`). |
| 403 | O mesmo, com 403. | Mesmo problema. |
| 404 em HTML (página de um proxy) | «O servidor tem um esquema antigo… O servidor precisa de ser atualizado.» | **Errado.** `cloud.js:273` aceita `e.status === 404` sozinho. Contradiz a afirmação do relatório de que a resposta que não se percebe é distinguida. |
| 404 JSON sem `PGRST202` (por exemplo do gateway) | O mesmo: «esquema antigo». | Errado, pelo mesmo motivo. |
| `fns` como texto | «A resposta do servidor não se percebe.» | Certo. |
| `fns` como lista de objetos | Todas as 13 funções «Falta no servidor»; na cópia, `[object Object]` ×13. | Enganador: devia ser «não se percebe» (`cloud.js:271`, `j.fns.map(String)`). |
| `denied` como texto (`"rec_push"`) ou `null` | Tudo «Pronto.» | **Errado em silêncio**: o servidor disse que há uma função recusada e a app ignora (`cloud.js:271`). |
| `v` como texto `"1"` | Aceite como 1. | Aceitável. |
| `v` em falta ou `"abc"` | «Versão 0», assinalado. | Certo. |
| `v` maior (7) | ✓. | Certo. |
| Lista na raiz, corpo vazio | «não se percebe». | Certo. |
| Nomes de funções com HTML | Escapados; sem execução. | Certo. |
| `navigator.onLine` falso (contexto offline) | «Sem ligação ao servidor…» | Certo, mas não está testado (ver erro B). |

**A app bloqueia?** Não, em nenhum dos casos: não houve erros na página, registar continuou a funcionar, e o diagnóstico só corre quando se carrega no botão.

**O texto copiado tem dados da família?** Não, no código original. Tem a data e hora, `APP_VER`, o esquema esperado, as linhas do ecrã e as listas de funções vindas do servidor. Não tem nome da família, ids, chaves nem a chave do Supabase. Mas isto **não está testado**: o erro A (pôr o `syncCfg` inteiro, com `fam`, `wk`, `enc`, `sec`, no texto copiado) passou 65/65. Pormenor: o cabeçalho, «esquema esperado», «Funções:» e «Recusadas:» ficam sempre em português, mesmo com a app em inglês (`cloud.js:309`).

## Batota

Não encontrei resultados esperados ajustados para passar, casos saltados nem código na app só para o teste (procurei `webdriver`, `playwright`, `TEST` no código novo). O reforço descrito no relatório (casos `versaoVelha`, `estranho`, `jsonEstranho`) é real e torna o teste mais exigente. Lacunas e coisas suspeitas:

1. `tests/assistente/servidor.test.js:89` diz «the copy works», mas `srvcopy` nunca é chamado em todo o ficheiro. A afirmação do relatório de que a cópia não leva dados da família não tem teste nenhum.
2. `servidor.test.js:74`: `ok(/continua a funcionar/.test(t) || name === 'certo', ...)`. O caso `certo` está dispensado sem motivo (o texto aparece sempre, `cloud.js:297`). Enfraquece sem razão.
3. `servidor.test.js:77`: `EXTRA_ACTIONS.close ? 0 : 0;` é código morto.
4. `servidor.test.js:2-6`: o cabeçalho lista 9 casos, mas `CASES` tem 10 (`semSync`, linha 23).
5. Nenhum caso para 401/403 em `schema_version`, 404 que não seja do PostgREST, `navigator.onLine` falso, rede lenta, `denied` com tipo errado. Todos os casos «difíceis» que encontrei na sonda ficam de fora.
6. O teste das línguas (`servidor.test.js:93`) só procura 6 frases em português; «Pronto.», os nomes das funcionalidades e as mensagens de erro não são verificadas (ver erro D).
7. `tests/servidor/esquema.sh:13-14,26`: o `schema.sql` corre com a saída para `/dev/null 2>&1`. Com `ON_ERROR_STOP=1` o código de saída é fiável, por isso não é um `catch` silencioso, mas na terceira corrida (linha 26) o código de saída nem é verificado.
8. `esquema.sh` verifica que o ficheiro «corre outra vez» sem erro, mas **não verifica que os dados ficam**: a linha 27 só olha para funções. O erro E (apaga `rec` ao repetir) passa 11/11.
9. `cloud.js:21`: `try { ... } catch (e) { }` ao ler o corpo do erro. É o padrão anterior e é aceitável (o erro é lançado de qualquer forma), mas é por aqui que um 404 em HTML vira «esquema antigo».

## Erros de propósito novos

Aplicados com `scratchpad/ver4-sondas/erros-novos.py` em cópias em `scratchpad/ver4-erros/<letra>`. Os da app correram contra `servidor.test.js`; os do SQL contra `esquema.sh` no Postgres local. O efeito de cada erro foi confirmado à parte (`efeito.js` e uma base `ver4_b`, já apagada), para não contar como «não apanhado» um erro que não fazia nada.

| Erro | Ficheiro | Efeito confirmado | Teste | Apanhado |
|---|---|---|---|---|
| A. A cópia do diagnóstico leva o `syncCfg` inteiro (id da família e chaves `wk`, `enc`, `sec`) | `cloud.js:309` | a cópia passa a ter `Família: {"cloud":1,"repo":…,"fam":"aaaa…","wk":…}` | `servidor.test.js` 65/65 | **não** |
| B. Sem rede (`navigator.onLine` falso) aparece como «esquema antigo» e manda atualizar o servidor | `cloud.js:267` | com o contexto offline: «esquema antigo… precisa de ser atualizado» (o original diz «Sem ligação») | 65/65 | **não** |
| C. A app deixa de verificar `fam_delete` (lista de funcionalidades desatualizada) | `cloud.js:262` | servidor sem `fam_delete`: tudo «Pronto.» | 65/65 | **não** |
| D. «Pronto.» deixa de ter tradução | `lang.js:130` | em inglês: «Family sync: ✓ Pronto.» | 65/65 | **não** |
| E. Correr o `schema.sql` outra vez apaga a tabela `rec` | `schema.sql:11` | 1 registo antes, 0 depois, sem erro | `esquema.sh` 11/11 | **não** |
| F. `schema_version()` conta funções de qualquer esquema, não só de `public` | `schema.sql:175-176` | `public.share_get` apagada e `outro.share_get` criada: diz que existe | 11/11 | **não** |
| G. 401/403 em `schema_version` aparece como «Sem ligação» | `cloud.js:276` | por leitura do código (só ≥500 fica como erro) | 65/65 | **não** |
| H. Controlo: a app espera a versão 2 sem o `schema.sql` mudar | `cloud.js:261` | «Versão 1 (esta app espera a 2)» | 63/65 | sim |

Resultado: 1 em 8. Os testes apanham bem os 6 erros que o próprio autor escolheu, mas os erros escolhidos por outra pessoa passam quase todos. Os mais graves são o A (fuga de chaves para a área de transferência, que o relatório garante não acontecer) e o E (perda de dados, que o relatório garante não acontecer).

## ESTADO-VOZ e traduções

- `docs/ESTADO-VOZ.md:9`: «**Login com Google para outras pessoas:** enquanto a app da Google estiver em modo de teste na consola da Google, só as contas lá juntadas como testadores conseguem usar a recuperação com Google; para qualquer pessoa, é preciso publicar o ecrã de consentimento na consola da Google (só tu o podes fazer).» Presente e correta. As linhas 5-7 também resumem a versão 100.
- `web-beta/lang.js:130` (bloco `// --- version 100`): verifiquei 27 textos do diagnóstico e das novas mensagens de erro de `cloudRpc` (incluindo «Pronto.», os 4 nomes das funcionalidades, «Falta no servidor: {a}», «Sem permissão para: {a}», «Copiar diagnóstico», «Diagnóstico copiado», «O servidor recusou o pedido (…)»). Todos existem com en, es e fr. A novidade da versão 100 também está traduzida. A prova em inglês (`efeito.js`, cópia original) mostrou o ecrã todo traduzido.
- Exceção: o texto copiado tem partes fixas em português (`cloud.js:309`): «Diagnóstico do servidor ·», «esquema esperado», «Funções:», «Recusadas:».

## Imprecisões do relatório

1. `p4-RELATORIO.md:28`: «9 casos de servidor». São 10 (`semSync` em `servidor.test.js:23`), e o cabeçalho do teste repete o erro.
2. `p4-RELATORIO.md:14`: «Também distingue: … resposta que não se percebe». Qualquer 404, incluindo uma página HTML, é tratado como «esquema antigo» (`cloud.js:273`). E um 401/403 em `schema_version` aparece como «erro 401. Tenta mais tarde», sem dizer o que fazer.
3. `p4-RELATORIO.md:14`: «O botão Copiar diagnóstico copia o texto (sem dados da família)». Verdade no código atual, mas sem teste nenhum (erro A passa).
4. `p4-RELATORIO.md:13` e `:20`: «Pode ser repetido sem perder dados.» É verdade (confirmei), mas o relatório põe-no ao lado de `esquema.sh` 11/11 como se o teste o provasse; o teste só prova que corre sem erros (erro E passa).
5. `p4-RELATORIO.md:13`: «diz … que funções da app existem no servidor». Diz que existe *uma* função com esse nome em `public`, de qualquer assinatura. Uma versão antiga com outra assinatura passa como presente.
6. `p4-RELATORIO.md:77`: «Se o Supabase mudar o formato das respostas de erro, o diagnóstico pode passar a mostrar “O servidor respondeu com o erro 404” em vez de “esquema antigo”.» É ao contrário: como `cloud.js:273` aceita qualquer 404, uma mudança de formato continuaria a dar «esquema antigo». O risco real é o oposto: um 404 que não tem nada a ver com o esquema (URL errado, proxy) aparece como «atualiza o servidor».
7. `p4-RELATORIO.md:15`: «Nada disto bloqueia». Certo, mas falta dizer que não há tempo limite: com rede lenta o painel fica em «A verificar…» sem fim.
8. `p4-RELATORIO.md:71`: «os 6 erros de propósito apanhados» é verdade, mas apresentado como prova de que os testes são fortes. Com erros escolhidos por outra pessoa, o resultado foi 1 em 8.
9. `p4-RELATORIO.md:16`: «Textos novos nas 4 línguas». Verdade para o ecrã; o texto copiado mistura português com a língua da app.

## Conclusão

A Parte 4 faz o que promete no caminho normal: `schema_version()` é segura no essencial e repetível, o diagnóstico aparece em Mais › Ajuda, mostra o que falta por funcionalidade, nunca bloqueia a app, e os números do relatório reproduzem-se (65/65, 11/11). Não há batota ativa.

Mas os testes são estreitos. Cobrem os casos que o autor imaginou e pouco mais: 7 de 8 erros novos passaram, dois deles contra garantias escritas no relatório (sem dados da família na cópia; repetível sem perder dados). O diagnóstico também se engana em casos reais: um 404 que não vem do PostgREST manda atualizar o servidor, um 401/403 em `schema_version` diz «tenta mais tarde», `denied` com o tipo errado dá «Pronto.», e funções com a assinatura errada contam como presentes.

Para a próxima versão, por ordem:
1. Testar `srvcopy` (sem `fam`, `wk`, `enc`, `sec`, `repo`) e, no `esquema.sh`, contar os registos antes e depois de repetir o `schema.sql`.
2. Em `cloud.js:273`, só tratar como «esquema antigo» com `code === 'PGRST202'`; um 404 sem isso deve ser «não se percebe». 401/403 em `schema_version` com `42501` deve mandar correr o `schema.sql`.
3. Tratar `denied` que não seja lista, e `fns` com elementos que não sejam texto, como «não se percebe».
4. Pôr um tempo limite (por exemplo 10 s com `AbortController`) no pedido do diagnóstico.
5. Em `schema_version()`, comparar a assinatura (`p.oid = to_regprocedure('public.share_get(text)')`) em vez do nome, e qualificar `pg_catalog.pg_proc` ou usar `search_path = ''`.
6. Casos novos no teste: 401, 404 em HTML, offline com `navigator.onLine` falso, tradução de «Pronto.».

Limpeza: os servidores que abri (portas 8851 e 8861 a 8866) foram parados; as bases `ver4_a` e `ver4_b` e o papel de teste `qualquer` foram apagados; `esquema_teste` não ficou.
