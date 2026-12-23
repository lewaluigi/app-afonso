# Verificador independente 5 da versão 103 (23/12/2026)

**Veredicto sobre 8c70793: REPROVADO para publicar nos testes.** O commit anterior, 01e3d56, também: reprovado.

O caso principal funciona (registo, app morta com SIGKILL, registo de volta) e não vi registos apagados a ressuscitar. Mas a correção com o número (jrN) resolve um problema do 01e3d56 e abre outro: um registo que o 01e3d56 recuperava passa a perder-se.

Tudo foi medido localmente, em Chromium com perfil persistente e o processo inteiro morto. Nada foi testado em telemóvel real nem no emulador. Ensaios: `noite/ver103m/t/*.js` (pasta de trabalho, fora do repositório). `N=n1` corre o 01e3d56, `N=n2` o 8c70793; `ANT=1`, em f.js, corre o 98a11a5.

## Problemas em 8c70793

### Alta
**A1. Reabrir depois da morte e registar logo perde para sempre o registo que ia ser recuperado.** Regressão face ao 01e3d56.
Passos: registo «perdido», SIGKILL 0,4 s depois, abrir, registar antes de o diário acabar de ser lido.
Causa: `jrApply` só lê `jrN` depois das esperas da IndexedDB; o registo novo já o subiu para o mesmo número da entrada pendente e `e.n <= got` deita-a fora.
Saída (k.js abrirRegistar; k2.js para o 01e3d56; m.js toque):

    8c70793  ✗ registo logo ao carregar: o anterior volta · "logo,n1" · jrN 3, diário [3,"perdido"],[3,"logo"]
    01e3d56  ✓ "logo,n1,perdido"
    8c70793  ✗ registo 300 ms depois de carregar (diário pronto aos 484 ms) · "logo,n1"
             ✓ 100 ms (pronto aos 27 ms), ✓ 1000 ms (pronto aos 41 ms)
    8c70793  ✗ registo aos 700 ms com a base a demorar 1,5 s

O mesmo se a IndexedDB falhar uma vez ao abrir e houver um registo novo (k2.js idbFalhaUmaVez: 8c70793 ✗, 01e3d56 ✓).
Sugestão: ler o número antes de qualquer registo, ao carregar o ficheiro, e não o fazer passar por cima de entradas que ainda não entraram.

**A2. Registos de um bebé removido aparecem no bebé novo do mesmo lugar, ao passar pela 102.** Nos dois commits; no 98a11a5 não acontece.
Passos: na 103 criar o bebé 2 e registar; voltar à 102, remover o bebé 2 e criar outro, vazio; abrir a 103 (d.js lugar102).
Saída: `✗ {"prof":"2","nome":"Dois","r":"velho,velho2"}`, no ecrã de boas-vindas do bebé novo. 98a11a5: `✓ {"prof":"2","nome":"Bebé","r":""}`.
Precisa de não haver cópia interna desse bebé e de o novo ainda estar vazio: com registos no novo não se mistura (✓). É raro, mas é mistura de bebés. A idade da entrada não é vista ao entrar.

### Média
**M1. Telemóvel cheio: o registo sem espaço perde-se se depois couber uma mudança noutro mês.** Regressão face ao 01e3d56.
O registo falhado recebe o número n sem o gravar; a mudança seguinte que cabe recebe o mesmo n e grava-o (l.js cheioFecha).
Saída: 8c70793 `✗ r:"n1"`, 01e3d56 `✓ r:"n1,semespaco"`. O ecrã já avisava de falta de espaço.

**M2. Gémeos: o registo do outro bebé perde-se ao fim de 6 horas.** Nos dois commits.
Registo no bebé 2, app morta, reabre no bebé 1. Se só 7 h depois se for ao bebé 2, `jrOld`, corrido no bebé 1, já apagou a entrada (a.js gemeos6h): `✗ {"nome":"Dois","r":"n2"}`, falta «tarde».

**M3. Reabrir mais de 6 horas depois e a app morrer outra vez perde o registo já reposto.** Nos dois commits.
`jrOld` apaga a entrada logo a seguir a repô-la, antes de o localStorage chegar ao disco (i.js duasMortes): 1 h depois ✓, 8 h depois ✗. No telemóvel cheio é igual: volta na primeira abertura 7 h depois e desaparece na segunda.

**M4. Criar um segundo bebé e a app morrer segundos depois: o bebé e os registos desaparecem sem aviso.** Medido no 01e3d56; o 8c70793 não muda esta parte.
As entradas ficam no diário, mas a lista de bebés não, e nada as propõe (a.js novoBebeMorta, 0,5 s e 3 s: ✗). O bebé seguinte nesse lugar não as recebe (✓). Já se perdia antes, mas a novidade diz «já não se perde».

### Baixa
- **B1.** Primeira abertura depois da 102, registo imediato e morta 1 s depois: perde-se, porque `jrId` ainda não está no disco (a.js primeira102: 0 ms ✗; 3 s e 15 s ✓).
- **B2.** Dois toques em «Adicionar bebé» com a IndexedDB presa criam dois bebés (`["","2","3"]`). `babyNew` espera até 1 s sem bloquear o botão. Com a base normal, a 60 e 150 ms: 01e3d56 com 300 entradas pendentes ✗, 8c70793 ✓ (sem essas entradas, não comparável). Com 0 ms falha também no 98a11a5.
- **B3.** Registo e saída da página no mesmo instante, app morta a seguir: perdido 6 em 6. A 5, 30 e 200 ms: 0 em 6. Um `commit()` na transação poderá fechar isto (não testado).
- **B4.** Uma transação que nunca responde na base nova deixa `SV.ready` por resolver, e `svCheck` não corre: nem cópias nem proposta de recuperar (e.js idb txpendura, 01e3d56; falha artificial).
- **B5.** 200 registos no mesmo instante com 3000 já guardados, morta 0,3 s depois: ficaram 78. Uma pessoa não regista a esse ritmo.
- **B6.** O proxy recusou várias ligações ao servidor real (supabase.co) enquanto corriam os meus ensaios e o `morta.js` do projeto, apesar do bloqueio na página. Nada saiu. Não apurei a origem.

## Encontrado em 01e3d56 e corrigido em 8c70793
**O perfil do bebé da família era trocado em todos os telemóveis (alta).** Dois caminhos, com `cloudJoin` real e servidor simulado (c.js, f.js):
- perfil escrito com o relógio 3 h adiantado, relógio corrigido, entrar na família, reabrir;
- 103, voltar à 102, entrar na família na 102, abrir a 103 (também 20 dias depois).

01e3d56: `✗ aoEntrar DaFamilia, reabrir DoTelemovel, outroTelemovel DoTelemovel`. 98a11a5 e 8c70793: ✓ (os 20 dias só foram corridos no 01e3d56).

## O que resistiu
Em 8c70793:
- duas janelas a registar ao mesmo tempo, mortas em 4 momentos: 50 de 50 em todos;
- duas janelas a mudar o mesmo registo e o perfil; remover e criar bebé com a outra janela a registar;
- 103 morta, 102, 103 morta, 103; e 102, primeira 103, 103, 102, 103;
- apagar, repor e apagar com o relógio a andar para trás;
- convidado «só ver»; importação desfeita por falta de espaço; telemóvel novo com cópia interna; app e salvar novos com extras antigo.

Só em 01e3d56:
- remover e criar no mesmo lugar, morta de 0 a 4 s depois: sem mistura (o removido volta e o novo perde-se, como M4);
- troca de bebé a seguir a cada registo; localStorage limpo;
- IndexedDB que lança erro, não abre, não existe ou recusa escrever;
- meia atualização: app novo com salvar antigo pára sem escrever; o contrário funciona;
- `morta.js` do projeto: 19/19.

Lentidão (01e3d56, 3000 registos): mediana por registo 4,0 ms, contra 4,1 ms no 98a11a5; p95 15,2 contra 15,0.

## Ensaios meus que falharam sem provar defeito da app
- `demo`: registo seguido de navegação imediata; é o B3. Passou uma vez no 01e3d56 e falhou 4 vezes no 8c70793. Nada da demonstração entrou nos dados reais.
- `hora` (g.js e i.js): na segunda morte a app abre vazia. Repeti sem mudança de hora: propõe «Recuperar dados» e, aceitando, volta tudo (j.js novoDuas ✓). Com a mudança de hora e a passagem de ano não confirmei a recuperação: fica **por provar**.
- `primeira103` e `primeira102` de i.js: o ensaio reabria a versão antiga por engano. Não contam. O caso correto está em a.js e j.js.

## Não testado
Telemóvel real, WebView do Android, emulador, dados da 101, sw.js a servir a meia atualização, passagem do GitHub para a família, e o `morta.js` do projeto no 8c70793.
