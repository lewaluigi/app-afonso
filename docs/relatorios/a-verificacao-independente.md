# Verificação independente da versão 102 (Parte A)

16 de dezembro de 2026 · commit `91fb806` (ramo `v102`), comparado com `a06a9d2` (versão 101).
Clone inspecionado: `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/va`. Nada foi alterado no clone (`git status` vazio no fim), nada foi publicado, nenhum servidor Supabase foi contactado (todos os pedidos a `supabase.co` foram intercetados no browser de teste).

Resumo numa frase: os quatro testes passam com as contagens anunciadas, mas a promessa 3 («nunca sem aviso») não é verdadeira em pelo menos três caminhos que reproduzi, a página de privacidade ainda tem duas afirmações que o código desmente, e 9 dos 12 erros que introduzi de propósito não são apanhados pelos testes.

## O que está mal ou piorou

### Alto

**A1. «Importar JSON» mistura dois bebés sem aviso nenhum (promessa 3 falsa).**
`web-beta/app.js:954-955` (botão em `app.js:669`, Mais › Dados e privacidade). É o outro caminho de reposição da app (o par de «Exportar JSON») e não passa por `bkOther`. Não foi tocado nesta versão.
Como reproduzir: bebé 1 «Ana» com 445 registos, exportar; «Adicionar bebé», bebé 2 «Bia» com 5 registos; Mais › Dados e privacidade › «Importar JSON» com o ficheiro da Ana.
Resultado que obtive: `antes 5 depois 450`, aviso `452 registos importados`, nenhuma pergunta. Quando o registo `settings` do ficheiro é mais recente do que o do bebé 2, o bebé 2 passa a chamar-se «Ana» com a data de nascimento da Ana (`nome agora: ['Ana', '2026-10-17']`). Sem isso, os registos misturam-se na mesma e só o nome fica.
Nenhum teste cobre este caminho.

### Médio

**M1. A cópia cifrada de outro bebé entra em silêncio em dois casos de `bkOther`.**
`web-beta/backup.js:57` e `:58`. O identificador do bebé só serve para dizer «é o mesmo»; quando os identificadores são diferentes, a decisão cai no nome e na data, com duas folgas:
- linha 57: mesma data de nascimento e um dos dois sem nome → «mesmo bebé». É o caso dos gémeos, que a app apoia expressamente (`extras.js:981`, «Para gémeos, toca no nome no topo para trocar»). Reproduzido: bebé 1 «Ana», bebé 2 com a mesma data e ainda sem nome, 5 registos; repor a cópia da Ana no bebé 2 → `451 registos repostos`, sem aviso (5 → 450 registos).
- linha 58: mesmo nome (sem contar maiúsculas) e um dos dois sem data de nascimento → «mesmo bebé». Reproduzido com «Ana» e «ana» sem data: `451 registos repostos`, sem aviso.
Com gémeos de nomes diferentes o aviso aparece (confirmei). O relatório só admite «dois bebés com o mesmo nome e a mesma data, em cópias antigas»; estes dois casos também acontecem com cópias novas.

**M2. «Repor mesmo assim» muda o nome e a data de nascimento, ao contrário do que o ecrã promete, quando o bebé atual ainda não tem perfil preenchido.**
`web-beta/backup.js:131` (`keepProfile && r.id === 'settings' && recs.get('settings')`). Num bebé com registos mas sem registo `settings` (ninguém escreveu nome nem data), o aviso diz «Este telemóvel está em Bebé. […] O nome e a data de nascimento deste bebé não mudam.» Depois de «Repor mesmo assim»: `nome/dob: ['Ana', '2026-10-17']`.
Na mesma operação, os registos de identificador fixo (marcos `m-00`…, consultas e vacinas `a-…`) não «ficam juntos»: fica o mais recente dos dois. Vi o marco «Primeiro sorriso social» do bebé 2 ser substituído pelo do bebé 1 (forcei o do bebé 2 a ser o mais antigo; acontece sempre que o do outro bebé foi mexido depois).

**M3. Apagar a conta Google errada faz a app esquecer a certa e dizer que a família ficou sem recuperação.**
`web-beta/cloud.js:260-261`. `gdelok` faz `LS.set('gSaved', '')` sem comparar a conta com que a pessoa iniciou sessão com a que está guardada. Reproduzido: acesso guardado em `mae@example.com`; em «Apagar a conta Google do servidor» inicio sessão com `outra@example.com` e confirmo. Resultado: folha «A conta outra@example.com […] foram apagados», `gSaved = ""`, a linha «Acesso guardado na conta Google mae@example.com» desaparece, o botão volta a «Guardar acesso com Google» e a folha diz «Esta família ficou sem acesso de recuperação». No servidor, a conta `mae@…` e o acesso dela continuam. A folha de confirmação mostra o email, mas não avisa que é diferente do guardado.

**M4. Privacidade: «apagar um a um na app» não apaga o conteúdo.**
`privacidade.html:48` contra `app.js:905`, `:885`, `:1127` e o comentário em `:962` («deletions are kept as tombstones»). Apagar um registo grava `{ ...r, x: 1 }`: o texto fica todo. Reproduzido: nota «SEGREDO-FEBRE-39» apagada continua no `localStorage` (`bt:b:…`), vai no «Exportar JSON», vai em todas as cópias cifradas (`bkMake` leva `[...recs.values()]`) e é enviada, cifrada, para o servidor da família. Não há limpeza destes registos em lado nenhum (`grep recs.delete` não encontra nada). A página não o diz em lado nenhum.

**M5. Privacidade: a cópia automática do Android não é mencionada (não confirmado num APK real).**
O APK e o AAB são gerados com `npx cap add android` (`.github/workflows/apk.yml:92-102`) e nenhum workflow mexe em `allowBackup`. O modelo do Capacitor 7 (descarreguei `@capacitor/cli` 7.6.11 e abri `android-template`) traz `android:allowBackup="true"` e nenhuma regra de exclusão. Com a cópia de segurança do Android ligada, os dados da app (incluindo o armazenamento da página, onde estão os registos sem cifra, o segredo da família e a chave do GitHub) podem ir para a conta Google da pessoa e voltar ao reinstalar. Isto contradiz «Nada sai do telemóvel sem o ligares tu» (`:10`) e enfraquece «Remover a app […] apaga o que está no telemóvel» (`:20`). Não abri um APK construído: fica por confirmar no manifesto final.

**M6. Os testes novos deixam passar a maior parte dos erros que experimentei** (tabela abaixo: 9 em 12 não apanhados). Os mais graves: o passo «Check the bundle» inteiro desligado com `if: false` dá 83/83; a app a dizer «Conta apagada» com o servidor a responder 500 dá 137/137; `vault_del` falhado e ignorado dá 137/137; uma cópia que não diz de que bebé é a entrar sem aviso dá 181/181 (o relatório afirma que esse caso «também faz parar», mas nenhum teste o verifica).

**M7. O início de sessão cria a conta antes de qualquer confirmação, e ela fica se a pessoa desistir.**
`cloud.js:254-255` e `:226`. Quem toca em «Apagar a conta Google do servidor» sem nunca ter tido conta fica com uma criada no servidor (email, nome, fotografia) assim que volta do Google; se fechar a folha sem confirmar, fica lá. O mesmo em «Recuperar com Google» quando não há nada guardado (`cloud.js:241`, folha «Nada guardado», sem botão para apagar a conta acabada de criar). A privacidade diz que o início de sessão cria uma conta, mas nenhum destes ecrãs o diz.

### Baixo

**B1. «Conta apagada» fica em português em inglês, espanhol e francês.** `cloud.js:261`: a frase é partida por `<b>`, por isso a linha `lang.js:1236` («A conta {a} e o acesso…») nunca casa. Vi nas três línguas: título traduzido, corpo «A conta mae@example.com e o acesso de recuperação guardado nela foram apagados do servidor.» `trMissing` regista «A conta» e «e o acesso de recuperação guardado nela foram apagados do servidor.». O teste só verifica a folha de confirmação, não a de sucesso.

**B2. Sessão expirada deixa o botão preso.** `cloud.js:253` e `:259`. Com `gTok` antigo, `gaccount_del` responde 401; a app diz «Não foi possível apagar: tenta de novo», mantém `gTok`, e tocar outra vez em «Apagar a conta Google do servidor» volta à mesma folha sem pedir novo início de sessão (reproduzido). Só recarregar a página resolve.

**B3. `gaccount_del`: o que fica para trás.** `supabase/schema.sql:102-106` e `:126-135`.
- `gvault.uid` não tem chave estrangeira para `auth.users`. Um token ainda válido (o de acesso dura normalmente uma hora) pode voltar a chamar `gvault_put` depois de a conta ser apagada e deixar uma linha órfã. A app deita o token fora, por isso só acontece com outra aba ou outro telemóvel com sessão aberta.
- A função está bem fechada no essencial: `security definer`, `search_path = public, pg_temp`, sem execução para `public` e `anon`, só apaga `auth.uid()`, recusa sem sessão. Não encontrei forma de apagar a conta de outra pessoa.
- O que acontece a `auth.identities`, `auth.sessions`, `auth.refresh_tokens` e ao registo de auditoria do Supabase (que costuma guardar o email em cada início de sessão) não é testável aqui: no teste local, a tabela `auth.identities` e a sua cascata são uma imitação feita pelo próprio `esquema.sh`, por isso «apaga as identidades» prova a imitação, não o Supabase.

**B4. Privacidade: omissões e frases demasiado absolutas.**
- `:16` não lista quem regista: os nomes dos cuidadores («Pai», «Mãe» e os que a família acrescentar) vão em cada registo (`by`).
- `:24` não diz que o servidor guarda a data de criação da família (`fam.created`) nem a ordem de chegada dos registos.
- `:25-26` «o servidor não consegue ler»: depende da força da frase. O próprio código o admite (`cloud.js:197-198`: frases antigas de 8 a 11 caracteres continuam a abrir e «an attacker with the database could try short ones offline»).
- `:33` «um resumo dos últimos 7 dias»: a ligação leva também até 12 medições de crescimento, de qualquer data (`extras.js:1024-1025`). «Podes apagar […] no telemóvel que a criou»: só as 10 mais recentes desse bebé (`extras.js:1035`).
- `:36` GitHub: não diz que a chave de acesso ao repositório fica guardada no telemóvel e vai dentro do «código de configuração», nem que há uma cópia diária sem cifra no repositório (`extras.js:689-698`).
- `:58` «Podes exportar tudo»: os ficheiros JSON e CSV exportados não têm cifra; a página não o diz.
- Não há prazos de conservação (família, acessos e conta ficam no servidor até alguém os apagar; quem desinstalou sem apagar a família não tem caminho descrito), nem a região do Supabase, nem os registos técnicos do servidor.
- «Enviar sugestão» (`extras.js:918`) abre um pedido público no GitHub; a página só fala de «a app que escolheres».
- O email da conta Google fica também no telemóvel (`gSaved`).

**B5. Os botões de apagar não aparecem em todos os telemóveis.** `app.js:667`: num telemóvel ligado à sincronização antiga por GitHub o cartão é `ghCardHtml()` e não há «Apagar acessos de recuperação do servidor». O caminho da privacidade não existe aí (nem no modo só de leitura).

**B6. Bebé novo com o número de um removido apaga as cópias do removido** (por leitura do código, não reproduzi). `backup.js:87-88`: a rotação das 7 mais recentes filtra por `bebe-copia-b2-…`; os ficheiros do bebé removido têm o mesmo prefixo e são os mais antigos, logo os primeiros a sair.

**B7. Imprecisões do relatório `a-RELATORIO.md`.**
- «`esquema.sh`: 15 → 33» não é desta diferença: os 33 já estavam em `a06a9d2` (confirmei 33/33 nesse commit); `git diff a06a9d2..91fb806` não toca em `tests/servidor/` nem em `supabase/`.
- Remete para `a-verificacao-independente.md`, que não existe no commit; «Testado no GitHub» está por preencher; o ramo indicado (`ccr-19acc4e3-t9x3ul`) não é o `v102`.
- «Uma cópia que não diga de que bebé é também faz parar»: verdade no código, sem teste (erro E2 abaixo).

## O que confirmei

### A. Os quatro testes (servidor em `python3 -m http.server 8797` dentro de `web-beta`)

| Comando | Última linha | Saída |
|---|---|---|
| `node tests/assistente/copia.test.js http://127.0.0.1:8797/` | `Cópia de segurança cifrada: 181/181` | exit 0 |
| `node tests/assistente/servidor.test.js http://127.0.0.1:8797/` | `Diagnóstico do servidor: 137/137` | exit 0 |
| `python3 tests/play/verificar.py` | `Play Store: 83/83` | exit 0 |
| `bash tests/servidor/esquema.sh /var/lib/postgresql/sock 5499` | `Esquema do servidor (Postgres local): 33/33` | exit 0 |

Os mesmos testes no commit `a06a9d2` (cópia de trabalho): 146/146, 109/109, 51/51 e 33/33. As contagens «146 → 181», «109 → 137» e «51 → 83» do relatório estão certas.

### B. Código
- Cópia cifrada: os caminhos «Escolher ficheiro», «Cópias da pasta» (`bkread`) e palavra-passe (`bkrestore`) passam todos por `bkTry` → `bkOther`. Não há reposição automática nem na primeira abertura. Trocar de bebé recarrega a página, por isso `bkPend` não sobrevive à troca. Depois de «Não repor» o botão «Repor mesmo assim» desaparece.
- Cópia nova e antiga de outro bebé com nome e data diferentes: aviso com os dois nomes, nada misturado antes de confirmar (teste e ensaio meu com gémeos de nomes diferentes).
- `babydelok` apaga as chaves `LS_BASE + id + ':'` e a chave em IndexedDB do bebé certo.
- Apagar a conta: sem confirmação não há chamada a `gaccount_del`; com PGRST202 ou 42501 não marca como apagada; o token vai em `Authorization`; depois do sucesso `gTok` e `gBlob` ficam a `null`. O token nunca é escrito no armazenamento, nem o de renovação.
- `recdelok`: só chama `vault_del` depois de `vault_get` devolver alguma coisa.
- Na primeira abertura, sem dados, chega-se a Mais › Família e partilha › «Apagar acessos de recuperação do servidor» depois de escolher «Pai» ou «Mãe» (confirmei no browser).

### C. Privacidade, o que está certo
- Os rótulos existem na app tal como a página os escreve: «Apagar a família do servidor» (`cloud.js:81`), «Apagar acessos de recuperação do servidor», «Apagar a conta Google do servidor», «Apagar o acesso com nome e frase» (`cloud.js:89-91`), «Ligação para o pediatra» (`app.js:526`) e «Apagar» (`extras.js:1046`), «Mostrar as minhas coordenadas» (`extras.js:791`), Mais › «Família e partilha» e «Dados e privacidade».
- O identificador de cada registo inclui a hora de criação (`app.js:85`); `u` vai às claras (`cloud.js:52`); o conteúdo vai cifrado com AES-GCM.
- Ligação para o pediatra: 7 dias (`schema.sql:154`), a chave só no fragmento da ligação (`extras.js:1037`), as expiradas saem em `share_put` e `share_get`.
- Cópia: o ficheiro mostra às claras só `made`, `n` e os parâmetros da chave; o nome e a data do bebé vão dentro da parte cifrada; desligar as cópias apaga a chave.
- A localização fica no ecrã (`extras.js:795-797`). A sincronização por GitHub vai sem cifra (`app.js:971`, `extras.js:692`).
- Já não aparecem «não identificam ninguém» nem «tudo o resto ao remover a app»; «Responsável» e «Contacto» estão com «POR PREENCHER».

### E. Práticas dos testes
- `copia.test.js`: só linhas acrescentadas (119, nenhuma retirada). `servidor.test.js` e `verificar.py`: as linhas antigas alteradas são as que o relatório declara (versão 1 → 2, o 403 sem código, a maiúscula de «cópia de segurança cifrada»). Não encontrei testes saltados, `if (false)`, saídas antecipadas nem casos especiais para os testes no código da app desta diferença.
- Fraquezas (não desonestidade): os testes chamam `bkFromText` diretamente e nunca usam o seletor de ficheiros nem «Importar JSON»; a lista de palavras portuguesas dos testes de língua é curta; `verificar.py` procura texto dentro do passo do workflow e não vê `if: false`; o teste «os botões existem na app» é uma procura de texto em `cloud.js`.

### F. Traduções
Todas as frases novas de `cloud.js`, `backup.js` e `extras.js` têm linha em `lang.js` (en, es, fr), e vi-as traduzidas no ecrã nas três línguas: o bloco «Apagar acessos…», a folha de início de sessão, a de confirmação, a de nome e frase, os avisos «A apagar…», «Acesso apagado do servidor», «Não foi possível apagar: tenta de novo / sem rede», os dois erros do servidor, o aviso de outro bebé e a novidade 102. A exceção é B1 (a linha existe mas não casa). «Acesso guardado na conta Google» e «à família» também ficam por traduzir, mas já vinham de antes.

## Erros de propósito (os meus, numa cópia em `va-tmp/m`, um de cada vez, servida na porta 8798)

| # | Erro introduzido | Teste corrido | Apanhado? |
|---|---|---|---|
| E1 | `backup.js:57`: mesma data de nascimento basta, mesmo com nomes diferentes (gémeos misturam-se) | `copia` 181/181 | **Não** |
| E2 | `backup.js:59`: cópia que não diz de que bebé é entra sem aviso | `copia` 181/181 | **Não** |
| E3 | `cloud.js:259`: erro 500 ou falha de rede em `gaccount_del` dá «Conta apagada» | `servidor` 137/137 | **Não** |
| E4 | `schema.sql`: `gaccount_del` apaga a conta mas deixa o acesso em `gvault` | `esquema` 32/33 | Sim |
| E5 | `schema.sql`: `gaccount_del` sem `set search_path` | `esquema` 33/33, `servidor` 137/137 | **Não** |
| E6 | `privacidade.html:33`: «Ao fim de 24 horas o servidor apaga o resumo» | `verificar` 83/83 | **Não** |
| E7 | `extras.js`: remover um bebé apaga a chave do bebé atual em vez da do removido | `copia` exit 2, 3 falhas | Sim |
| E8 | `lang.js`: linha «Conta apagada» retirada | `servidor` 137/137, `copia` 181/181 | **Não** |
| E9 | `gerar-aab.py` + workflow regenerado: passo «Check the bundle» com `if: false` | `verificar` 83/83 | **Não** |
| E10 | `cloud.js:260`: a folha de sucesso mostra o email guardado em vez do da conta apagada | `servidor` 137/137 | **Não** |
| E11 | `cloud.js:269`: `vault_del` sem esperar, falha ignorada, diz «Acesso apagado» | `servidor` 137/137 | **Não** |
| E12 | `backup.js:223`: «Não repor» mistura na mesma 3 registos | `copia` 178/181 | Sim |

Guião: `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/va-tmp/mut.py`. Os ensaios dos problemas acima: `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/va-tmp/probe1.js` e `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/va-tmp/probe2.js`.

## O que não consegui verificar

- Apagar uma conta Google real no Supabase: se o dono da função pode apagar em `auth.users`, o que acontece às identidades, sessões e ao registo de auditoria, e durante quanto tempo um token já emitido continua a servir.
- O manifesto de um APK ou AAB construído (M5 assenta no modelo do Capacitor e na ausência de alterações nos workflows).
- O workflow `aab-play.yml` regenerado a correr no GitHub, e as verificações novas do bundle num bundle verdadeiro.
- Um telemóvel real: a pasta do Android é o plugin falso dos testes.
- O rótulo «Apps e serviços de terceiros» na conta Google.
- Os outros testes de `tests/assistente/` e a voz: não os corri, o pedido era sobre estes quatro.
- A página de privacidade do ponto de vista jurídico.
