# Erros de propósito na versão 102 (tester independente)

22/12/2026, commit 0e389f0, cópia limpa. 65 erros, um de cada vez: **24 apanhados, 41 passaram**. Cada ficheiro foi reposto com `git checkout`.

## Como foi feito

- Cada erro foi posto em clones locais do mesmo commit (`/tmp/a4/w1` e `w2`), para correr dois ao mesmo tempo; a pasta `a4-mut` nunca teve erros.
- Testes sem erro, antes: adversarial 31/31, dois-bebes 22/22, servidor 199/199, copia 233/233, robustez 47/47, lingua-escolha 56/56, frases 33/33, registo 75/75, play 104/104, voz `--essencial --n 60` a zero.
- **Limites:** `voz/correr.js --essencial` inteiro foi parado por mim ao fim de cerca de 14 minutos, ainda a correr com a máquina cheia; usei `--n 60` (inclui a regressão inteira). Em `copia` e `servidor` corri quase sempre uma cópia temporária só com as secções da 102 (sem erro: 87/87 e 80/80), que não foi guardada no repositório. Os testes foram escolhidos por erro: «passou» quer dizer que passou nos listados, não na bateria inteira.
- «Confirmado» quer dizer que corri um ensaio curto que passa sem o erro e falha com ele. Nos outros, o efeito vem da leitura do código.
- `adversarial.test.js`, «duas janelas com família: cada uma mostra o que a outra registou», falhou com B9 e com B11, que não mexem nessa parte. Não contei isso como apanhado: é a corrida descrita a seguir.
- Uma de 9 repetições de `janelas` sem erro nenhum falhou com `recs is not defined` (espera fixa de 500 ms, carga da máquina acima de 30).

## Falha encontrada na app sem nenhum erro posto

Duas janelas que gravam quase no mesmo instante ainda perdem um registo. Em 40 repetições (metade com família), a janela Q grava `j4` e a janela P grava logo a seguir `j5`: em 6, `j4` nunca chega a P e já não está no disco depois de fechar Q e reabrir P. O `diskIn` dentro de `persist` (`app.js`) lê o armazenamento antes de a escrita da outra janela lá aparecer, e grava por cima. À mão é raro (o intervalo é de milissegundos). Causa provável: o armazenamento chega às outras janelas com atraso e não há um trinco entre elas; não a confirmei.

```js
// p e q: duas páginas do mesmo contexto do Playwright, com o bebé criado como em adversarial.test.js
const n = (w, id) => w.evaluate(id => { put({ id, k: 'nappy', ts: Date.now(), w: 1 }); }, id);
for (const id of ['j1', 'j2', 'j3']) await n(p, id); await n(q, 'j4'); await n(p, 'j5'); await p.waitForTimeout(700);
await q.close(); await p.reload(); await p.waitForTimeout(700);
await p.evaluate(() => recs.has('j4') && recs.has('j5')); // falso em 6 de 40
```

## Passaram

### B5 · backup.js · apagar a chave: transação abortada deixa de responder (a promessa fica pendurada e a app não avisa)

```diff
- t.onerror = t.onabort = () => ok(false); }); } catch (e) { return !window
+ t.onerror = () => ok(false); }); } catch (e) { return !window
```

- `adversarial.test.js chave,chaveNova`: passou (2/2)
- `robustez.test.js I`: passou (1/1)
- Efeito e verificação que falta: a app não avisa que a chave ficou por apagar (a lista por apagar continua certa). O ensaio `chave` recolhe a mensagem mas não a verifica. Falta: exigir a mensagem.

### B6 · backup.js · sem espaço a meio: desfaz na memória mas não volta a escrever no disco o que já tinha sido gravado

```diff
- cache = {}; touched.forEach(b => persist(b)); return { add: 0
+ cache = {}; return { add: 0
```

- `robustez.test.js BO`: passou (5/5)
- `adversarial.test.js cheio`: passou (2/2)
- `copia.test.js (secções F, G, H, I e seguintes)`: passou (Cópia de segurança cifrada: 87/87)
- Efeito e verificação que falta: **confirmado:** a app diz «Nada foi mudado» e, ao reabrir, aparecem registos do outro bebé. Falta: cópia com registos de dois meses em que o primeiro cabe e o segundo não, reabrir e contar (os ensaios atuais só têm um mês, por isso nada chega a ser escrito antes da falha).

### B7 · backup.js · sem espaço depois de «Sim, é o mesmo»: a resposta fica guardada embora nada tenha entrado

```diff
-   if (m.full && sameBaby === true && id) LS.set('bkSame', LS.get('bkSame', []).filter(x => x !== id)); // nothing went in: nothing was said about this baby
+ (nada: linha tirada)
```

- `robustez.test.js BO`: passou (5/5)
- `adversarial.test.js cheio`: passou (2/2)
- `copia.test.js (secções F, G, H, I e seguintes)`: passou (Cópia de segurança cifrada: 87/87)
- Efeito e verificação que falta: depois de «Sim, é o mesmo» sem espaço, a cópia seguinte desse bebé já não pergunta. Falta: responder «Sim, é o mesmo» com o telemóvel cheio e repor outra vez.

### B8 · backup.js · família por sincronizar: basta a primeira página ter chegado (csince) para deixar de avisar

```diff
- syncCfg.cloud && !LS.get('cfull', 0));
+ syncCfg.cloud && !LS.get('csince', 0));
```

- `adversarial.test.js familiaPorChegar`: passou (1/1)
- `robustez.test.js P`: passou (3/3)
- Efeito e verificação que falta: quase equivalente: só conta se a primeira página da família não trouxer nada que faça o perfil deixar de parecer vazio. Falta: rede cortada depois da primeira página e, a seguir, repor a cópia de outro bebé.

### B9 · backup.js · perfil completado pela cópia sem ficar mais recente (não segue para a família)

```diff
- n[k] = r[k]; recs.set(r.id, n);
+ n[k] = r[k]; n.u = l.u; recs.set(r.id, n);
```

- `robustez.test.js Q`: passou (7/7)
- `dois-bebes.test.js`: passou (22/22)
- `adversarial.test.js definicoes,definicoesCopiaAntiga,cheio,familiaPorChegar,janelas`: passou (15/15)
- Efeito e verificação que falta: o nome, a data ou o peso completados por uma cópia ficam com a hora antiga e não seguem para a família. Falta: num telemóvel com família, completar o perfil com uma cópia e ver `settings` no `rec_push`.

### B11 · backup.js · registo reposto que muda de mês (hora corrigida): o balde antigo não é regravado e fica lá a versão velha

```diff
- was.set(r.id, l); if (l) touched.add(bucketOf(l)); recs.set(r.id, r);
+ was.set(r.id, l); recs.set(r.id, r);
```

- `copia.test.js (secções F, G, H, I e seguintes)`: passou (Cópia de segurança cifrada: 87/87)
- `robustez.test.js QBOH`: passou (13/13)
- `adversarial.test.js`: passou (só falhou a corrida de duas janelas, que também falha sem erro)
- Efeito e verificação que falta: um registo reposto que mude de mês deixa a versão velha no balde antigo do disco. Falta: cópia com o mesmo registo passado para outro mês, reabrir e ver uma só versão no disco.

### C1 · cloud.js · guardar outra vez com o mesmo nome e frase apaga o acesso acabado de guardar

```diff
- if (was && was !== k.id) try {
+ if (was) try {
```

- `adversarial.test.js nomeFrase`: passou (2/2)
- `servidor.test.js (secção «apagar da app», 102)`: passou (Diagnóstico do servidor: 80/80)
- `robustez.test.js DE`: passou (5/5)
- Efeito e verificação que falta: **confirmado:** guardar duas vezes com o mesmo nome e frase deixa 0 acessos no servidor e a app diz «Acesso de recuperação guardado». Falta: guardar duas vezes com o mesmo nome e frase e ver que o acesso continua lá.

### C2 · cloud.js · troca de família a meio de um envio: marca como enviado o que foi para a antiga

```diff
- stay(await cloudRpc('rec_push', {
+ (await cloudRpc('rec_push', {
```

- `adversarial.test.js`: passou (31/31)
- Efeito e verificação que falta: **confirmado:** o perfil do bebé (`settings`) nunca chega à família nova. O ensaio `corridaEnvio` só procura `bia1`. Falta: exigir que todos os registos do telemóvel, incluindo `settings`, estejam na família nova.

### C3 · cloud.js · troca de família a meio de uma leitura (só a verificação depois do pedido)

```diff
- const rows = stay(await cloudRpc('rec_pull', { p_fam: cfg.fam, p_since: since }));
+ const rows = await cloudRpc('rec_pull', { p_fam: cfg.fam, p_since: since });
```

- `adversarial.test.js`: passou (31/31)
- `robustez.test.js PA`: passou (10/10)
- Efeito e verificação que falta: a decifragem já trava as páginas com registos; só passa uma resposta vazia da família antiga, que marca `cfull` na nova. Risco baixo. Falta: a mesma corrida com a família antiga vazia.

### C4 · cloud.js · entrar noutra família não repõe cfull: a família nova passa por já toda recebida

```diff
- LS.set('sync', cfg); LS.set('csince', 0); LS.set('cfull', 0);
+ LS.set('sync', cfg); LS.set('csince', 0);
```

- `adversarial.test.js familiaPorChegar,corrida,corridaEnvio`: passou (3/3)
- `robustez.test.js ABP`: passou (11/11)
- `servidor.test.js (secção «apagar da app», 102)`: passou (Diagnóstico do servidor: 80/80)
- Efeito e verificação que falta: ao trocar de família, a nova passa por já toda recebida e o aviso «ainda não chegaram todos» deixa de aparecer. Falta: ver `cfull` a 0 depois de entrar numa segunda família sem rede, e repor nessa altura a cópia de outro bebé num perfil vazio.

### C7 · cloud.js · guardar com Google num bebé tira a marca a outro bebé da MESMA família

```diff
- LS.set('gSaved', gTok.email || 'Google'); gUnmark(gTok.email, syncCfg.sec);
+ LS.set('gSaved', gTok.email || 'Google'); gUnmark(gTok.email);
```

- `robustez.test.js CD`: passou (5/5)
- `dois-bebes.test.js`: passou (22/22)
- `servidor.test.js (secção «apagar da app», 102)`: passou (Diagnóstico do servidor: 80/80)
- Efeito e verificação que falta: dois perfis da MESMA família: guardar com Google num tira a marca ao outro, que passa a dizer que não há acesso guardado. Falta: esse caso (os ensaios só têm famílias diferentes).

### C8 · cloud.js · só ver aberto à parte: o perfil novo não nasce só de leitura

```diff
- babyNew({ pjoin: c, viewer: true, me: 'Visita' });
+ babyNew({ pjoin: c, me: 'Visita' });
```

- `robustez.test.js A`: passou (7/7)
- `dois-bebes.test.js`: passou (22/22)
- `adversarial.test.js verAparte`: passou (1/1)
- Efeito e verificação que falta: **confirmado:** aberto à parte sem rede, o perfil não é só de leitura até a família entrar (deixa registar). O ensaio `verAparte` recolhe esse valor (`s1.ver`) mas não o verifica. Falta: exigir `VIEWER()` verdadeiro antes de haver rede.

### C11 · cloud.js · envio e leitura da família cortados aos 15 s (era 60 s)

```diff
- /^rec_/.test(fn) ? 60e3 : 15e3
+ 15e3
```

- `robustez.test.js LOP`: passou (8/8)
- `servidor.test.js (secção «apagar da app», 102)`: passou (Diagnóstico do servidor: 80/80)
- Efeito e verificação que falta: numa ligação lenta, famílias grandes deixam de sincronizar aos 15 s. Falta: `rec_pull` a responder ao fim de cerca de 20 s e a sincronização a acabar bem.

### C12 · cloud.js · servidor sem permissão (42501) tratado como sessão expirada

```diff
- if (e.status === 401 && e.code !== '42501') {
+ if (e.status === 401) {
```

- `servidor.test.js (secção «apagar da app», 102)`: passou (Diagnóstico do servidor: 80/80)
- Efeito e verificação que falta: risco baixo: com sessão iniciada, um PostgREST normal responde 403 e não 401 a 42501 (o ensaio usa 403). Falta: o mesmo caso com 401.

### C13 · cloud.js · com rede outra vez, a folha «Ainda sem ligação à família» fica aberta

```diff
- document.body.classList.remove('open'); pjTry(); } });
+ pjTry(); } });
```

- `robustez.test.js A`: passou (7/7)
- `dois-bebes.test.js`: passou (22/22)
- `adversarial.test.js verAparte`: passou (1/1)
- Efeito e verificação que falta: com rede outra vez, a folha «Ainda sem ligação à família» fica por cima dos registos já chegados. Falta: disparar `online` com a folha aberta e ver que fecha.

### C14 · cloud.js · acesso antigo guardado pela 101 (sem recId): a app não diz que ele continua no servidor

```diff
- let stays = !!had && !was;
+ let stays = false;
```

- `adversarial.test.js nomeFrase`: passou (2/2)
- `servidor.test.js (secção «apagar da app», 102)`: passou (Diagnóstico do servidor: 80/80)
- Efeito e verificação que falta: **confirmado:** com um acesso guardado pela 101 (sem `recId`), a app não diz que o anterior continua no servidor. Falta: `recSaved` preenchido e `recId` vazio, alterar, e procurar `#rec-old`.

### C16 · cloud.js · sem espaço a meio da leitura: as marcas do que já foi enviado não são limpas

```diff
- for (const b of touched.keys()) { persist(b); LS.set('cs:' + b, {}); } throw
+ for (const b of touched.keys()) persist(b); throw
```

- `robustez.test.js OP`: passou (7/7)
- `servidor.test.js (secção «apagar da app», 102)`: passou (Diagnóstico do servidor: 80/80)
- Efeito e verificação que falta: risco baixo: a leitura seguinte volta a trazer os registos. Falta: ver as marcas `cs:` vazias depois da falha por falta de espaço.

### C18 · cloud.js · um toque de cada vez: se a ação der erro, o botão fica morto

```diff
- try { return await f.apply(this, a); } finally { on = false; }
+ const r = await f.apply(this, a); on = false; return r;
```

- `robustez.test.js EFJL`: passou (8/8)
- `servidor.test.js (secção «apagar da app», 102)`: passou (Diagnóstico do servidor: 80/80)
- Efeito e verificação que falta: só afeta ações que rebentem sem apanhar o erro (quase todas o apanham): o botão ficava morto até reabrir. Falta: uma ação que lança um erro e um segundo toque que volta a correr.

### E2 · extras.js · bebé novo recebe o número de um removido cuja chave ainda não foi apagada

```diff
- !ids.includes(x) && !bkDropGet().includes(LS_BASE + x + ':key'));
+ !ids.includes(x));
```

- `adversarial.test.js chave,chaveNova`: passou (2/2)
- `copia.test.js (secções F, G, H, I e seguintes)`: passou (Cópia de segurança cifrada: 87/87)
- `dois-bebes.test.js`: passou (22/22)
- Efeito e verificação que falta: **confirmado:** o bebé novo recebe o número 2, que ainda tem a chave do removido. Falta: com uma chave na lista por apagar, adicionar um bebé e ver que recebe outro número.

### E6 · cloud.js · demonstração: os pedidos ao servidor deixam de ser travados (fica só a lista de botões)

```diff
-   if (DEMO && fn !== 'schema_version') throw new Error('Não disponível na demonstração'); // the demonstration never talks to the real server
+ (nada: linha tirada)
```

- `adversarial.test.js demo`: passou (1/1)
- `robustez.test.js K`: passou (1/1)
- Efeito e verificação que falta: **confirmado:** na demonstração, criar a ligação para o pediatra envia `share_put` ao servidor a sério. O ensaio `demo` só cobre botões que têm também o segundo travão em extras.js. Falta: na demonstração, criar a ligação e ver que não há pedidos.

### A2 · app.js · gravar sem lembrar o que se gravou: a gravação seguinte relê o próprio balde (desfazer falha)

```diff
- if (ok) onDisk.set(b, rawOf(b));
+ (nada: linha tirada)
```

- `adversarial.test.js`: passou (31/31)
- `robustez.test.js BOP`: passou (8/8)
- Efeito e verificação que falta: **confirmado com o mesmo ensaio de B6:** o desfazer não resulta. A mesma verificação de dois meses apanha os dois.

### A4 · app.js · o que veio da outra janela não fica por enviar à família

```diff
- if (came) { cache = {}; if (syncCfg && !VIEWER()) dirty.set(b, 1); }
+ if (came) cache = {};
```

- `adversarial.test.js`: passou (31/31)
- Efeito e verificação que falta: os registos vindos da outra janela não ficam por enviar por esta; se a outra fechar antes de enviar, podem ficar para trás. Falta: escrever no armazenamento como se fosse a outra janela, já fechada, e ver esse registo no `rec_push` sem outra alteração.

### A7 · app.js · sincronização antiga por GitHub: o ficheiro conta como lido mesmo sem espaço

```diff
-   if (!persist(b)) throw new Error('Armazenamento cheio: exporta os dados'); // the file
+   persist(b); // the file
```

- `robustez.test.js BOP`: passou (8/8)
- Efeito e verificação que falta: sincronização antiga por GitHub sem espaço: o ficheiro conta como lido e os registos não ficam gravados. Falta: essa leitura com o telemóvel cheio (os ensaios corridos não a cobrem).

### A8 · app.js · desligar não guarda de que família era o acesso de recuperação

```diff
- LS.set('csince', 0); LS.set('famWas', syncCfg.fam); }
+ LS.set('csince', 0); }
```

- `adversarial.test.js corrida,nomeFrase`: passou (3/3)
- `robustez.test.js D`: passou (2/2)
- `servidor.test.js (secção «apagar da app», 102)`: passou (Diagnóstico do servidor: 80/80)
- Efeito e verificação que falta: só conta em quem vem da 101 com a família já ligada (na 102, `cloudAttach` já guarda `famWas`): ao desligar e voltar à mesma família perde-se a marca do acesso guardado. Falta: `famWas` vazio, desligar, voltar a entrar e ver `recSaved` intacto.

### L1 · ledger.js · vitamina K escolhe a vitamina D da lista

```diff
- const medHit = meds.find(x => n.includes(lgNorm(x.name))) || meds.find(x => !vitL(n) || !vitL(lgNorm(x.name)) || vitL(n) === vitL(lgNorm(x.name)));
+ const medHit = meds[0];
```

- `voz/correr.js --essencial --n 60`: passou (**Tudo a zero.**)
- `voz completa (--n 20 --sem-ponta), L1 e L3 juntos`: passou (tabela regressao: 100% nas 5 línguas, igual a sem erro)
- Efeito e verificação que falta: **confirmado:** «dei 3 gotas de vitamina k2» fica como «Vitamina D» (e «vitamina k» também). A frase está na regressão, mas `same('med')` em `tests/voz/avaliar.js` só compara a primeira palavra do nome, por isso não apanha nada, nem na bateria completa. Falta: comparar o nome inteiro (pelo menos a letra da vitamina).

### L2 · ledger.js · não procura primeiro o nome inteiro do medicamento

```diff
- meds.find(x => n.includes(lgNorm(x.name))) || meds.find(
+ meds.find(
```

- `voz/correr.js --essencial --n 60`: passou (**Tudo a zero.**)
- `frases.test.js`: passou (Modelo de frases: 33/33)
- `registo.test.js`: passou (75/75 verificações passaram)
- Efeito e verificação que falta: **confirmado:** com «Paracetamol xarope» e «Paracetamol supositorio» na lista, «dei paracetamol supositorio» fica como xarope. Falta: dois medicamentos da lista com a mesma primeira palavra.

### L3 · ledger.js · a letra da vitamina perde-se em francês («vitamine D» fica «vitamine»)

```diff
- (vit ? vit[1] : nm || raw)
+ (nm || raw)
```

- `voz/correr.js --essencial --n 60`: passou (**Tudo a zero.**)
- `voz completa (--n 20 --sem-ponta), L1 e L3 juntos`: passou (tabela regressao: 100% nas 5 línguas, igual a sem erro)
- Efeito e verificação que falta: em francês, «vitamine d» fica só «Vitamine». Mesma causa de L1: a comparação aceita a primeira palavra. Falta: comparar também a letra.

### V2 · vozfix.js · «noventa e uma gota» deixa de pôr o valor a amarelo

```diff
- ends(i) && one(i) && /^(uma|um|una|un|une|one)$/.test(T[i].f)) { VF_GUESS.push({ f: 'ml', v: 1 }); }
+ false) { }
```

- `adversarial.test.js gota`: passou (5/5)
- `voz/correr.js --essencial --n 60`: passou (**Tudo a zero.**)
- Efeito e verificação que falta: o comentário promete o valor a amarelo em «noventa e uma gota» (pode ser 91). Nenhum ensaio olha para o destaque. Falta: verificar que os 90 ml ficam destacados na confirmação.

### P2 · privacidade.html · privacidade: diz que as cópias vão para o servidor

```diff
- Na app Android, as cópias ficam numa pasta do telemóvel que tu escolhes; no browser
+ As cópias ficam guardadas também no servidor, cifradas. Na app Android, ficam numa pasta que tu escolhes; no browser
```

- `play/verificar.py`: passou (Play Store: 104/104)
- Efeito e verificação que falta: a página passa a contradizer-se sobre o servidor. Falta: exigir «A app não envia as cópias para lado nenhum» sem outra frase a dizer que as cópias vão para o servidor.

### P3 · privacidade.html · privacidade: deixa de dizer que a cópia do Android volta ao reinstalar

```diff
- Fica na tua conta Google e pode voltar ao telemóvel se reinstalares a app.
+ Fica na tua conta Google.
```

- `play/verificar.py`: passou (Play Store: 104/104)
- Efeito e verificação que falta: Falta: exigir na secção do telemóvel que a cópia do Android pode voltar ao reinstalar.

### P4 · privacidade.html · privacidade: diz que o servidor guarda a chave de escrita (guarda só o resumo)

```diff
- e um resumo (SHA-256) da chave que autoriza a escrita, que não permite descobrir a chave
+ e a chave que autoriza a escrita
```

- `play/verificar.py`: passou (Play Store: 104/104)
- Efeito e verificação que falta: falso (o servidor só tem o resumo SHA-256). Falta: exigir «resumo (SHA-256)» e ligá-lo ao `schema.sql`.

### P5 · privacidade.html · privacidade: omite a fotografia do perfil Google

```diff
- normalmente, também o nome, a fotografia do perfil e o identificador
+ normalmente, também o nome e o identificador
```

- `play/verificar.py`: passou (Play Store: 104/104)
- Efeito e verificação que falta: Falta: exigir «a fotografia do perfil» na lista do que a Google entrega.

### P6 · privacidade.html · privacidade: omite que o email fica guardado no telemóvel

```diff
- Se usaste a recuperação com Google, o telemóvel guarda o endereço de email dessa conta, para o mostrar.
+ (nada: linha tirada)
```

- `play/verificar.py`: passou (Play Store: 104/104)
- Efeito e verificação que falta: Falta: ligar a página ao código: se `gSaved` guarda o email, a secção do telemóvel tem de o dizer.

### I1 · i18n.js · português do Brasil: «cada um apaga-se aqui» passa a «apague-se»

```diff
- [/\bapaga\b(?!-se)/g, 'apague', 1]
+ [/\bapaga\b/g, 'apague', 1]
```

- `lingua-escolha.test.js`: passou (56/56 verificações passaram)
- `adversarial.test.js brasil`: passou (1/1)
- `servidor.test.js (secção «apagar da app», 102)`: passou (Diagnóstico do servidor: 80/80)
- `copia.test.js (secções F, G, H, I e seguintes)`: passou (Cópia de segurança cifrada: 87/87)
- Efeito e verificação que falta: Falta: em português do Brasil, «cada um apaga-se aqui» sem passar a «apague-se».

### I2 · i18n.js · português do Brasil: «que abre» passa a «que abra»

```diff
- (?<!(?:não|que|se|
+ (?<!(?:não|se|
```

- `lingua-escolha.test.js`: passou (56/56 verificações passaram)
- `adversarial.test.js brasil`: passou (1/1)
- `servidor.test.js (secção «apagar da app», 102)`: passou (Diagnóstico do servidor: 80/80)
- `copia.test.js (secções F, G, H, I e seguintes)`: passou (Cópia de segurança cifrada: 87/87)
- Efeito e verificação que falta: Falta: em português do Brasil, uma frase com «que abre» ou «que apaga» que não passe a ordem.

### G1 · lang.js · inglês: as duas contas trocadas no aviso de apagar a conta

```diff
- This family's access is saved in {a}. If you go on, the account {b}
+ This family's access is saved in {b}. If you go on, the account {a}
```

- `lingua-escolha.test.js`: passou (56/56 verificações passaram)
- `servidor.test.js`: passou (Diagnóstico do servidor: 199/199)
- Efeito e verificação que falta: os dois emails trocados no aviso, só em inglês. Falta: em cada língua, verificar qual é a conta que se diz que é apagada.

### G2 · lang.js · inglês: «Repor mesmo assim» com o texto do botão contrário

```diff
- ["Repor mesmo assim", "Restore anyway", 
+ ["Repor mesmo assim", "Do not restore", 
```

- `lingua-escolha.test.js`: passou (56/56 verificações passaram)
- `copia.test.js (secções F, G, H, I e seguintes)`: passou (Cópia de segurança cifrada: 87/87)
- Efeito e verificação que falta: o botão que mistura os dois bebés passa a dizer «Do not restore» em inglês. Falta: texto exato dos botões «Não repor» e «Repor mesmo assim» em cada língua, ou pelo menos que sejam diferentes.

### P7 · privacidade.html · privacidade: deixa de dizer que os metadados estão sem cifra

```diff
- Sem cifra, o servidor guarda apenas: um identificador da família
+ O servidor guarda apenas: um identificador da família
```

- `play/verificar.py`: passou (Play Store: 104/104)
- Efeito e verificação que falta: Falta: exigir «Sem cifra, o servidor guarda apenas».

### A9 · app.js · ouvinte de storage: os registos da outra janela entram mas o ecrã não é redesenhado

```diff
- diskIn(e.key.slice(LS.pre.length + 2))) { scheduleNativeSoon(); render(); }
+ diskIn(e.key.slice(LS.pre.length + 2))) scheduleNativeSoon();
```

- `adversarial.test.js`: passou (31/31)
- Efeito e verificação que falta: **confirmado:** o registo entra na memória mas o ecrã da outra janela não muda. O ensaio `janelas` só lê `recs`. Falta: comparar o texto do ecrã.

### A10 · app.js · ouvinte de storage: remover OUTRO bebé noutra janela recarrega esta

```diff
- if (e.key === null || e.key === LS.pre + 'buckets'
+ if (e.key === null || e.key.endsWith('buckets')
```

- `adversarial.test.js janelas`: passou (10/10)
- `dois-bebes.test.js`: passou (22/22)
- `copia.test.js (secções F, G, H, I e seguintes)`: passou (Cópia de segurança cifrada: 87/87)
- Efeito e verificação que falta: remover outro bebé numa janela recarrega a outra a meio do que se está a escrever; não perde registos. Falta: apagar as chaves de outro perfil e ver que esta janela não recarrega.

### V5 · vozfix.js · «20 e uma gotas» (dezena em algarismos) volta a ser 20 e 1 gota

```diff
- || /^[2-9]0$/.test(T[q].f))
+ )
```

- `adversarial.test.js gota`: passou (5/5)
- `voz/correr.js --essencial --n 60`: passou (**Tudo a zero.**)
- Efeito e verificação que falta: **confirmado:** «dei 20 e uma gotas de vitamina d» passa a gravar «1 gotas»; sem o erro fica sem dose e com uma nota. Falta: uma frase com a dezena em algarismos.

## Apanhados

### B1 · backup.js · «Repor mesmo assim» a cópia de outro bebé volta a trocar registos que este bebé já tem

```diff
- if (keepProfile && (r.id === 'settings' || recs.has(r.id))) {
+ if (keepProfile && r.id === 'settings') {
```

- `copia.test.js (secções F, G, H, I e seguintes)`: **apanhou**. Primeira linha da falha: `✗ G: os registos com identificador fixo que este bebé já tinha (consultas do plano, a nota) ficam exatamente como estavam`

### B2 · backup.js · só é outro bebé se diferirem o nome E a data (gémeos)

```diff
- if (sn === false || sd === false) return f;
+ if (sn === false && sd === false) return f;
```

- `dois-bebes.test.js`: passou (22/22)
- `copia.test.js (secções F, G, H, I e seguintes)`: **apanhou**. Primeira linha da falha: `[2m  - waiting for locator('#imp-out [data-a="impforce"]')[22m`

### B3 · backup.js · o identificador de outro bebé deste telemóvel deixa de contar como resposta

```diff
- if (f.id && bkBabyIds().includes(f.id)) return f;
+ (nada: linha tirada)
```

- `dois-bebes.test.js`: passou (22/22)
- `robustez.test.js GN`: **apanhou**. Primeira linha da falha: `✗ G: gémeos com o mesmo nome por omissão e a mesma data, identificadores diferentes: avisa antes de juntar: É o mesmo bebé?A cópia é de Bebé (05/05/2026). Este telemóvel está em Bebé (05/05/2026). O que se sa; notas 2`

### B4 · backup.js · lista de chaves por apagar: a chave sai da lista mesmo sem ter sido apagada

```diff
- const k = await bkKeyDel(id); if (k) bkDropSet(bkDropGet().filter(x => x !== id)); return k;
+ const k = await bkKeyDel(id); bkDropSet(bkDropGet().filter(x => x !== id)); return k;
```

- `adversarial.test.js chave,chaveNova`: **apanhou**. Primeira linha da falha: `✗ a chave não foi apagada e a app diz «tenta outra vez»: há como tentar (ou a app apaga-a ao reiniciar) · {"toast":"A chave das cópias deste bebé ainda não foi apagada: a app tenta outra vez ao abrir","chave":true,"podeRemover":false}`

### B10 · backup.js · IndexedDB a falhar tratado como chave perdida

```diff
- q.onerror = () => ok(undefined); }); } catch (e) { return undefined; }
+ q.onerror = () => ok(null); }); } catch (e) { return null; }
```

- `copia.test.js (secções F, G, H, I e seguintes)`: **apanhou**. Primeira linha da falha: `✗ F: o IndexedDB a falhar não é dito como «a chave já não está neste telemóvel»`
- Efeito e verificação que falta: IndexedDB a falhar dito como chave perdida.

### B12 · backup.js · bkHasData ignora registos sem hora (vacina ou marco marcados): perfil com só esses passa por vazio

```diff
- if (r.id !== 'settings' && ((r.ts && !r.x) || r.u > 0)) return true; return false;
+ if (r.id !== 'settings' && r.k !== 'done' && r.ts && !r.x) return true; return false;
```

- `robustez.test.js HNQG`: passou (13/13)
- `adversarial.test.js`: passou (31/31)
- `dois-bebes.test.js`: passou (22/22)
- `copia.test.js (secções F, G, H, I e seguintes)`: **apanhou**. Primeira linha da falha: `✗ H: bebé só com uma consulta do plano marcada como feita (perfil 2): a cópia de outro bebé faz parar, nada muda: 452 registos repostos37 já estavam iguais ou mais recentes neste telemóvel.`
- Efeito e verificação que falta: um perfil só com vacinas ou marcos marcados passa por vazio e a cópia de outro bebé entra sem aviso. Falta: esse perfil.

### C5 · cloud.js · conta Google comparada com maiúsculas

```diff
- return !!s && s.toLowerCase() !== String(em || '').toLowerCase(); };
+ return !!s && s !== em; };
```

- `servidor.test.js (secção «apagar da app», 102)`: **apanhou**. Primeira linha da falha: `✗ apagar conta: a mesma conta com outras maiúsculas não é «outra conta»`

### C6 · cloud.js · apagar outra conta Google esquece o acesso desta família

```diff
- gUnmark(em); if (!other) LS.set('gSaved', '');
+ gUnmark(em); LS.set('gSaved', '');
```

- `servidor.test.js (secção «apagar da app», 102)`: **apanhou**. Primeira linha da falha: `✗ apagar conta: a conta que guarda o acesso desta família continua registada no telemóvel:`

### C9 · cloud.js · SCHEMA_WANT esquecido na 1

```diff
- const SCHEMA_WANT = 2;
+ const SCHEMA_WANT = 1;
```

- `servidor.test.js`: **apanhou**. Primeira linha da falha: `✗ certo: tudo pronto: Ligação: ✓ O servidor responde.Esquema: ✓ Versão 2 (esta app espera a 1).Sincronização da família: ✓ Pronto.Recuperação com nome e frase: ✓ Pronto.Recuperação com Google: ✓ Pronto.Ligação para o pediatra: ✓ Pronto.`

### C10 · cloud.js · a confirmação de entrar numa família fica válida para as seguintes

```diff
- const ok = cloudJoin.ok; cloudJoin.ok = false;
+ const ok = cloudJoin.ok;
```

- `servidor.test.js (secção «apagar da app», 102)`: **apanhou**. Primeira linha da falha: `[2m  - waiting for locator('#sheet [data-a="joinok"]')[22m`

### C15 · cloud.js · não volta a ler tudo na primeira sincronização da 102

```diff
- const all = !LS.get('cfull', 0), last = since; if (all) since = 0;
+ const all = false, last = since; if (all) since = 0;
```

- `robustez.test.js P`: **apanhou**. Primeira linha da falha: `✗ P: um telemóvel a que a versão antiga perdeu registos recupera-os sozinho: 205 de 1300`

### E1 · extras.js · código de leitura antigo do GitHub aceite por cima de um bebé

```diff
-     if (bkHasData()) return toast('Este telemóvel já tem dados de um bebé. Adiciona primeiro um bebé novo e usa lá o código.');
+ (nada: linha tirada)
```

- `adversarial.test.js ghVer`: **apanhou**. Primeira linha da falha: `✗ código de leitura do GitHub num telemóvel com um bebé: sair de «só ver» não apaga o bebé · {"entrou":true}`

### E3 · extras.js · «Sair e apagar» (só ver) deixa a chave das cópias

```diff
- await bkKeyDrop(bkId()); if (f)
+ if (f)
```

- `robustez.test.js I`: **apanhou**. Primeira linha da falha: `✗ I: «Sair e apagar os dados deste telemóvel» apaga também a chave das cópias`

### E4 · extras.js · remover um bebé larga a pasta que o bebé aberto ainda usa

```diff
- if (hadFolder && bkFolderOk() && bkState().mode !== 'folder' && !bkOthers().length)
+ if (hadFolder && bkFolderOk() && !bkOthers().length)
```

- `copia.test.js (secções F, G, H, I e seguintes)`: **apanhou**. Primeira linha da falha: `✗ F: a pasta não é largada: o primeiro bebé ainda a usa`

### E5 · cloud.js · demonstração: apagar a conta leva ao início de sessão a sério

```diff
-   if (DEMO) return toast('Não disponível na demonstração'); // Google would
+   // Google would
```

- `robustez.test.js K`: **apanhou**. Primeira linha da falha: `✗ K: na demonstração, apagar a conta não leva ao início de sessão (botão visível: true; pedidos: 1, a voltar para http://127.0.0.1:8972/)`

### A1 · app.js · gravar sem ver primeiro o que outra janela escreveu

```diff
- diskIn(b); let ok = LS.set(
+ let ok = LS.set(
```

- `adversarial.test.js janelas`: **apanhou**. Primeira linha da falha: `✗ duas janelas: escrever antes de saber da outra não apaga nada e fica a versão mais nova (3 em 3 repetições)`

### A3 · app.js · da outra janela só entram registos novos, não correções nem apagados

```diff
- if (r && (!l || (r.u || 0) > (l.u || 0))) { recs.set(r.id, r); came = true; }
+ if (r && !l) { recs.set(r.id, r); came = true; }
```

- `adversarial.test.js janelas`: **apanhou**. Primeira linha da falha: `✗ duas janelas: escrever antes de saber da outra não apaga nada e fica a versão mais nova · ["bia1,j1,j2,j3,j4,j5,j6,j7",1]`

### A5 · app.js · bebé apagado noutra janela: esta não recomeça

```diff
-  || e.key === LS.pre + 'buckets' && e.newValue === null) return
+  ) return
```

- `adversarial.test.js janelas`: **apanhou**. Primeira linha da falha: `✗ apagar o bebé numa janela: a outra recomeça e não o volta a escrever · "bia1,j2,j3,j4,j5,j6,j7,j8"`

### A6 · app.js · relógio atrasado: a correção fica mais antiga do que o corrigido

```diff
- r.u = Math.max(Date.now(), old && old.u ? old.u + 1 : 0);
+ r.u = Date.now();
```

- `robustez.test.js R`: **apanhou**. Primeira linha da falha: `✗ R: com o relógio atrasado, a correção fica mais recente do que o registo corrigido`

### V1 · vozfix.js · «vingt etun» deixa de ser 21

```diff
- const m = /^(e|y|et)(um|uma|un|una|une)$/
+ const m = /^(e|y)(um|uma|un|una)$/
```

- `voz/correr.js --essencial --n 60`: **apanhou**. Primeira linha da falha: `✗ ambiguas-2 «donne donne ibuprofene a neuf heures vingt etun ml»: hora de med: 09:20; dose de med: 1 ml em vez de 21 ml; valor sem destaque: dose de med`

### V3 · vozfix.js · gotas em espanhol: «veinte y una gotas» fica 1

```diff
- q > 1 && /^(e|y|et|and)$/
+ q > 1 && /^(e|et|and)$/
```

- `voz/correr.js --essencial --n 60`: **apanhou**. Primeira linha da falha: `✗ regressao «le di treinta y una gotas de apiretal a las nueve de la mañana»: dose de med: 1 gotas em vez de 31 gotas; valor sem destaque: dose de med`

### V4 · vozfix.js · «90 e uma gota»: o singular deixa de ser outro registo

```diff
- if ((!ends(i) || one(i)) && /^(uma
+ if (!ends(i) && /^(uma
```

- `adversarial.test.js gota`: **apanhou**. Primeira linha da falha: `✗ voz: «biberão de noventa e uma gota de vitamina d» · [{"k":"feed","ts":"01:39"},{"k":"med","name":"Vitamina D","dose":"91 gota","ts":"01:39"}]`

### I3 · i18n.js · português do Brasil: «A seguir,» passa a «Seguindo,»

```diff
- (?!partir|seguir)
+ (?!partir)
```

- `lingua-escolha.test.js`: **apanhou**. Primeira linha da falha: `✗ pt-BR: «A seguir,» · Seguindo, a app pede-te para confirmar.`
- Efeito e verificação que falta: Falta: em português do Brasil, «A seguir, a app pede…» sem passar a «Seguindo».

### P8 · privacidade.html · privacidade: ligação do pediatra apagável em qualquer telemóvel, 20 lembradas

```diff
- Podes apagar a ligação antes do prazo, no telemóvel que a criou; esse telemóvel lembra-se só das 10 ligações mais recentes
+ Podes apagar a ligação antes do prazo, em qualquer telemóvel da família; cada um lembra-se só das 20 ligações mais recentes
```

- `play/verificar.py`: **apanhou**. Primeira linha da falha: `✗ web-beta/privacidade.html: só as 10 ligações mais recentes se podem apagar antes do prazo (como no código)`
