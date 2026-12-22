# Parte B: sincronização antiga por GitHub

Versão 103 · 16 de dezembro de 2026 · feita no ramo local `v103`, por cima da 102 final, e juntada ao ramo `ccr-19acc4e3-t9x3ul` e ao `main` ao publicar; o commit é o que traz este relatório. As saídas estão nesta pasta (`b-*`).

## O que piorou (primeiro)

1. **Já não é possível ligar a sincronização por GitHub.** O formulário (repositório e token), o «Copiar código para o outro telemóvel» e os códigos `AF1…` e `AV1…` deixaram de funcionar. Quem cola um código antigo vê «Esse código é da sincronização antiga por GitHub, que já não pode ser ligada. Pede um convite da família cifrada.»
2. **Quem tem dois telemóveis no GitHub e passa um deles para a família** deixa de partilhar registos com o outro até esse outro entrar na família com o convite novo. A folha final diz isto e mostra o convite.
3. **Passar para a família não apaga o repositório.** Os registos antigos ficam no GitHub, sem cifra, até a pessoa o apagar lá; a app não o consegue fazer. A app lembra-o em Mais (com «Já apaguei» para tirar o lembrete), e a privacidade e a tabela «Como apagar» dizem como.
4. **Um telemóvel em modo só de leitura ligado pelo GitHub não pode passar sozinho.** Vê o aviso e que tem de pedir um convite novo a quem o convidou.
5. **Passar precisa de rede e do servidor.** Sem eles, a app diz que não foi possível e fica tudo como estava (continua no GitHub).
6. **Entrar numa família a partir de um telemóvel que está no GitHub** faz uma última leitura do repositório e depois desliga o GitHub (o token sai do telemóvel). Antes, um telemóvel no GitHub não podia ter as duas coisas, por isso não há nada que se perca, mas é uma mudança.

A voz não mudou: a tabela do voz-essencial é igual à da 102 (`b-voz-essencial.md`).

## O que mudou

### 1. Quem não a usa não a consegue ligar

- Em Mais › Família e partilha deixou de haver «Avançado: repositório privado do GitHub». Quem não tem o GitHub ligado não vê a palavra GitHub nesse cartão.
- A função que ligava um repositório (`tryConnect`) e as ações `connect` e `copycode` foram tiradas. Os códigos `AF1` e `AV1` não ligam nada e o token que trazem não fica guardado.
- O pedido ao GitHub só sai com um repositório ligado; sem ele, nenhum pedido.
- Isto resolve o problema M1 da segunda verificação independente da Parte A (colar o código `AF1` de outro bebé juntava os dois em silêncio e enviava os registos sem cifra para o repositório do outro).

### 2. Quem a tem ligada vê o aviso e o botão

- No cartão de Mais › Família e partilha: «Os registos vão para o GitHub sem cifra», quem os consegue ler, e o botão **«Passar para a família cifrada»**; por baixo, também pode colar um convite de uma família cifrada que já existe.
- Em Hoje: «A sincronização por GitHub envia os registos sem cifra», com o mesmo botão.
- Em modo só de leitura: o aviso, e «Pede a quem te convidou um convite novo, da família cifrada», sem o botão.

### 3. A migração

Ao tocar no botão, a folha diz quantos registos tem o telemóvel e o que vai acontecer, por esta ordem:

1. Lê uma última vez o repositório do GitHub (o que o outro telemóvel enviou e este ainda não recebeu).
2. Cria a família e envia todos os registos cifrados.
3. Confirma no servidor que estão lá todos: lê-os de volta, abre cada um com a chave da família e compara o identificador e a hora da última alteração com os do telemóvel.
4. Só então desliga o GitHub deste telemóvel (o token sai).

Se alguma coisa falhar, nada muda: a família feita a meio é apagada do servidor e o telemóvel continua no GitHub, com «Tentar de novo». Se o GitHub não deixar ler (token recusado), a folha diz o que fica de fora sem essa leitura e oferece «Passar só com os registos deste telemóvel».

No fim: «Feito: este telemóvel está na família cifrada», quantos registos foram enviados e confirmados, e o convite para os outros telemóveis. A app regista o que já enviou, para a primeira sincronização seguinte não voltar a mandar tudo.

**Duas janelas e app fechada a meio (22/12).** Só uma janela passa de cada vez: a outra diz «Já está a passar noutra janela desta app». O que se registar em qualquer das duas durante a passagem também chega à família. Se a app for fechada a meio, continua no GitHub, e a família incompleta é apagada do servidor quando a app volta a abrir. Provado nos blocos G1 (551 mais 6 registos novos, todos no servidor) e G2 (551) do `migrar.test.js`.

### 4. Privacidade

A secção «Sincronização antiga por GitHub» diz que já não pode ser ligada, que quem a tem continua a enviar sem cifra até passar, o que acontece ao token, e que passar não apaga o repositório. A linha de «Como apagar» diz como apagar o repositório e o token no GitHub.

## Migração testada com dados de exemplo

`tests/assistente/migrar.test.js` (novo). O GitHub e o servidor são imitados em memória; nada sai do computador. Dados fixos, sem acaso:

| | Registos |
|---|---|
| No repositório (o que «o outro telemóvel» já enviou) | 401 (400 e as definições), 10 deles apagados |
| No telemóvel | 351 (350 e as definições) |
| Comuns aos dois | 201: 60 mais recentes no telemóvel, 60 mais recentes no repositório, o resto igual; 5 apagados no telemóvel e vivos no repositório |
| Só no telemóvel (nunca enviados) | 150, 5 deles apagados |
| União esperada | 551 |

Depois de passar, o teste confirma:

- **Contagens:** 551 no servidor e 551 no telemóvel; os registos visíveis são os esperados da união.
- **Nada duplicado:** cada registo enviado uma vez só (número de envios igual ao número de registos diferentes); depois de reabrir a app, os mesmos 551 e nada reenviado; um registo novo depois disso faz um envio só.
- **Nada perdido nem trocado:** o que só estava no repositório e o que só estava no telemóvel estão lá; em cada registo comum ganhou o mais recente; os apagados continuam apagados; o nome do bebé é o mais recente.
- **Cifra:** cada registo do servidor abre com a chave da família e é igual ao do telemóvel; no servidor não há nada às claras.
- **GitHub:** desligado, o token já não está no telemóvel, e depois de passar nem um pedido ao GitHub.
- **O segundo telemóvel**, ainda no GitHub, vê o aviso, cola o convite, recebe o aviso de entrar numa família (o da 102, com o nome do bebé) e, ao entrar, o servidor ganha só os 3 registos novos dele; os dois telemóveis ficam com os mesmos registos, sem nenhum a dobrar. O convite por ligação (QR) também abre num telemóvel que está no GitHub.
- **Falhas:** envio a falhar a meio (D1), servidor que perde um registo sem avisar (D2, a confirmação apanha e diz quantos faltam), GitHub que recusa o token (D3), servidor que não cria a família (D4) e sem rede (D5). Em todas: continua no GitHub, nada apagado, nada às claras a mais, e a família a meio é apagada.
- **Visita** em modo só de leitura (E) e **as três línguas** (F).

## Testes

### Testado aqui (este contentor)

| Teste | Resultado | Saída |
|---|---|---|
| `tests/assistente/migrar.test.js` | 90/90, exit 0 | `b-testes-saida.txt` |
| Os outros 29 testes de `tests/assistente/` e `tests/voz/ponta-a-ponta.test.js` | RESULTADO_OUTROS | `b-testes-saida.txt` |
| `dados-live.test.js` contra o live 101 (`6c48a05`) e o live 100 (`15163dd`) | RESULTADO_LIVE | `b-testes-saida.txt` |
| `tests/play/verificar.py` | RESULTADO_PLAY | `b-testes-saida.txt` |
| `tests/servidor/esquema.sh` | RESULTADO_ESQ | `b-testes-saida.txt` |
| Voz essencial | RESULTADO_VOZ | `b-voz-essencial.md` |

### Testado no GitHub

Preenchido depois de publicar.

### Não testado

- **Num telemóvel real** com um repositório GitHub verdadeiro: nada. O GitHub e o servidor são imitados no teste.
- **Um repositório grande** (anos de registos): o teste usa 401 registos. A leitura do repositório é a mesma da sincronização normal, ficheiro a ficheiro.
- **Dois telemóveis a passar ao mesmo tempo**: cada um cria a sua família; o teste só cobre um a passar e o outro a entrar com o convite.

## Testes que mudaram

1. **`migrar.test.js`: novo, 90 verificações.** Uma verificação mudou ao juntar a 103 por cima da 102 final: o segundo telemóvel, ao colar o convite, esperava a folha antiga «Partilhar os registos deste telemóvel?», que a Parte A trocou pelo aviso «Entrar nesta família?» com o nome do bebé. O teste espera agora esse aviso. O resto do caso (entrar, só 3 registos novos no servidor, nada a dobrar) não mudou.
2. **`tests/play/verificar.py`: 98 → 102**, quatro verificações novas: a privacidade diz que a sincronização já não pode ser ligada e fala do botão «Passar para a família cifrada»; diz que passar não apaga o repositório e como o apagar; a app já não tem o formulário nem as funções de ligar um repositório; e o botão de que a privacidade fala existe na app.
3. Nenhum outro teste mudou nesta parte. As traduções novas da 103 foram corrigidas antes de juntar (francês com «vous» e espanhol com «registros», como o resto da app).

## Erros de propósito

Nove, numa cópia, um de cada vez (`b-erros-de-proposito.py`, saída em `b-erros-de-proposito-saida.txt`), corridos de novo depois de juntar a 103 por cima da 102 final.

TABELA_ERROS

## Verificação independente

`b-verificacao-independente.md`, feita por um agente novo numa cópia limpa, sem edições.

## O que não está garantido

- O que está em «Não testado».
- Os registos antigos continuam no repositório do GitHub até a pessoa o apagar.
- Um telemóvel que fique no GitHub e nunca passe continua a enviar sem cifra, com o aviso; a app não o desliga sozinha.
