# Caixa negra: os códigos

A caixa negra guarda no telemóvel os últimos 500 acontecimentos técnicos. Está em **Mais › Ajuda › Caixa negra**, com um filtro por tipo e os botões **Partilhar** e **Copiar**. Nada sai do telemóvel sem um toque num destes dois botões.

**O que nunca lá está:** registos do bebé, nomes, notas, texto ditado, chaves e frases-passe. Do que foi dito fica só o número de palavras. O teste `tests/assistente/caixa.test.js` garante isto e confirma que esta lista é igual à do código (`CX_CODES` em `web-beta/caixa.js`).

**Como ler uma linha:** `21/12 14:03:22 VOZ-007 ×3 O reconhecimento de voz parou com erro · android error 11 · motor device · ms 1200 · palavras 4`

- data e hora da última vez, código, quantas vezes seguidas, o que aconteceu;
- depois os pormenores: o texto técnico do erro (nomes, frases e números são trocados por `…` e `#`), «linha» (ficheiro, linha e coluna), «em» (a função ou o ficheiro), «motor» (o motor de voz usado), «ms» (duração), «palavras» (quantas foram ouvidas), «HTTP» (a resposta do servidor), «n» (uma contagem).

**Regras dos códigos:** de 001 a 099 são falhas, de 101 em diante são acontecimentos normais. Um código nunca muda de sentido nem é usado outra vez para outra coisa. Um código novo entra em `CX_CODES`, nesta lista e nas cinco línguas de `lang.js`.

## JS: App

| Código | O que aconteceu | Causa provável | O que fazer |
|---|---|---|---|
| JS-001 | Erro na app | Um erro no código da app que ninguém apanhou. «linha» diz o ficheiro, a linha e a coluna. | Ver o ficheiro e a linha indicados, na versão do cabeçalho. Escrever um teste que repita o erro antes de o corrigir. |
| JS-002 | Uma tarefa da app falhou | Uma promessa rejeitada sem `catch`: quase sempre um pedido à rede ou ao Android. | Igual ao JS-001. Se houver outro código logo antes (SYNC, NAT), a causa é essa. |
| JS-003 | Um ficheiro da app não carregou | Um ficheiro da página (script, folha de estilo ou imagem) não veio: rede fraca a meio de uma atualização. | Fechar e abrir a app com internet. Se repetir, ver se o ficheiro está em ASSETS (sw.js) e no GitHub Pages. |
| JS-004 | Demasiados erros seguidos: alguns não foram guardados | Mais de 40 falhas em 10 segundos: há um ciclo. | A causa está nas falhas imediatamente antes. |

## VOZ: Voz

| Código | O que aconteceu | Causa provável | O que fazer |
|---|---|---|---|
| VOZ-001 | Não ouviu nada | O motor não detetou fala: silêncio, telemóvel longe, ou os extras do reconhecimento a mais. | Falar mais perto. Se só acontece com um motor, ver o campo «motor» e os extras (VOZ-107, VOZ-010). |
| VOZ-002 | Reconhecimento de voz sem rede | O reconhecimento do Android precisa de internet e não a teve. | Instalar a voz sem internet em Mais › Ajuda › Diagnóstico do microfone. |
| VOZ-003 | Microfone sem autorização | A autorização do microfone foi recusada ou retirada. | Definições do Android › Apps › a app › Autorizações › Microfone. |
| VOZ-004 | Língua da voz não disponível | A língua da app não está instalada no reconhecimento do Android. | Instalar a voz da língua ou usar a voz sem internet (Vosk). |
| VOZ-005 | Microfone ocupado ou indisponível | Outra app está a usar o microfone, ou o motor de voz parou. | Fechar chamadas e gravadores e tentar outra vez. |
| VOZ-006 | O microfone não começou a ouvir | O motor aceitou o pedido mas nunca começou a ouvir, ou recusou começar. | Reiniciar o telemóvel ou atualizar a app Google. Ver `micStart` em extras.js. |
| VOZ-007 | O reconhecimento de voz parou com erro | Outro erro do motor de voz, com o texto original no fim da linha. | Procurar o texto do erro em SpeechPlugin.java e em `micFail` (extras.js). |
| VOZ-008 | Sem reconhecimento de voz neste telemóvel | Não há serviço de reconhecimento, ou a ponte com o Android não respondeu. | Instalar a app Google ou usar a voz sem internet (Vosk). Num APK antigo, atualizar a app. |
| VOZ-009 | Sem internet e sem voz offline | Sem internet, e a voz offline não está instalada. | Ligar à internet uma vez e instalar a voz sem internet. |
| VOZ-010 | O reconhecimento não aceitou os extras | Com os extras (dicas, pausas longas) o motor falhou logo; a app repetiu sem eles. | Nada a fazer. A lista de extras desligados está no Diagnóstico do microfone. |
| VOZ-011 | O microfone não respondeu ao cancelar | O motor não disse que tinha acabado depois de cancelar. | Nada a fazer: a app liberta o botão sozinha. |
| VOZ-012 | Falhou a transferência da voz offline | O Android não conseguiu transferir a voz offline. | Tentar em Wi-Fi, ou instalar pela app Google (Definições › Voz). |
| VOZ-013 | Falhou a voz sem internet (Vosk) | O modelo do Vosk não se descarregou, não coincidiu com a soma de controlo, ou não abriu. | Confirmar o espaço livre (cerca de 100 MB) e descarregar outra vez. |
| VOZ-014 | O ecrã apagou durante a gravação | O ecrã desligou ou a app foi para segundo plano durante a gravação, e o Android cortou o microfone. | Manter a app aberta enquanto grava. |
| VOZ-101 | Toque no microfone | Alguém tocou no microfone. | Nada: é informação. |
| VOZ-102 | Motor de voz escolhido | Que motor foi escolhido e porquê. | Nada: é informação. |
| VOZ-103 | A ouvir | O motor começou a ouvir. | Nada: é informação. |
| VOZ-104 | Fim da escuta | Acabou de ouvir. Só diz quantas palavras chegaram. | Nada: é informação. |
| VOZ-105 | A escuta recomeçou depois de uma pausa | Uma sessão acabou e a gravação contínua abriu outra. | Nada: é informação. |
| VOZ-106 | Paragem pedida | A paragem foi pedida, pela pessoa ou pela app. | Nada: é informação. |
| VOZ-107 | Extras do reconhecimento | Que extras do reconhecimento foram usados. | Nada: é informação. |
| VOZ-108 | Teste dos extras | Resultado do teste de cada extra, no diagnóstico. | Nada: é informação. |
| VOZ-109 | Explicação do microfone | Resposta à explicação antes de o Android pedir o microfone. | Nada: é informação. |
| VOZ-110 | Gravação contínua terminada | Resumo de uma gravação: sessões, duração e número de palavras. | Nada: é informação. |
| VOZ-111 | Transferência da voz offline | Passos da transferência da voz offline do Android. | Nada: é informação. |
| VOZ-112 | Voz sem internet (Vosk) | Passos do modelo do Vosk: pedido, instalado, apagado. | Nada: é informação. |
| VOZ-113 | Gemini Nano | Uso do Gemini Nano: aceite, recusado, tempo. | Nada: é informação. |
| VOZ-114 | Palavras não percebidas | Um ditado teve palavras que não entraram em nenhum registo. Tem só quantas foram e o motor de voz, nunca as palavras nem a frase. | Ver as palavras por frequência em Mais › Ajuda › Palavras não percebidas e escrever frases inventadas com elas em tests/voz/conjuntos/reais.txt. |

## NAT: Android

| Código | O que aconteceu | Causa provável | O que fazer |
|---|---|---|---|
| NAT-001 | Falhou o cronómetro do ecrã bloqueado | O Android recusou mostrar ou atualizar o cronómetro no ecrã bloqueado. | Ver a autorização das notificações. Plugin LockCard. |
| NAT-002 | Falhou um lembrete do Android | O Android recusou marcar um lembrete. | Ver a autorização das notificações e dos alarmes exatos. |
| NAT-003 | Falhou a leitura em voz alta | O motor de leitura em voz alta falhou ou não tem a língua. | Definições do Android › Saída de texto para voz. |
| NAT-004 | Falhou o Gemini Nano | O Gemini Nano falhou. A app continua com as regras próprias. | Nada a fazer. Só existe em alguns telemóveis. |
| NAT-005 | Falhou outra função do Android | Outro plugin do Android falhou. O campo «plugin» diz qual. | Procurar o plugin em android-src. |
| NAT-006 | Falhou o plugin de voz | Uma chamada ao plugin de voz falhou. Há quase sempre uma linha VOZ ao lado, com a explicação. | Ver a linha VOZ. |
| NAT-007 | Falhou o plugin do Vosk | Uma chamada ao plugin do Vosk falhou. | Ver a linha VOZ-013 ao lado. |

## SYNC: Sincronização

| Código | O que aconteceu | Causa provável | O que fazer |
|---|---|---|---|
| SYNC-001 | Sem ligação ao servidor | O pedido não chegou ao servidor: sem rede, rede fraca, ou o projeto do Supabase está em pausa. | Os registos ficam no telemóvel e seguem depois. Se durar horas com internet boa, ver se o projeto está ativo no Supabase. |
| SYNC-002 | O servidor respondeu com erro | O servidor respondeu com um erro (o número está em HTTP). O campo «em» diz a função. | Correr o Diagnóstico do servidor. Com 5xx, esperar. |
| SYNC-003 | O servidor recusou o acesso | O servidor não deixou: a família já não aceita este telemóvel, a função não tem permissão, ou a chave da app foi mudada. | Pedir um convite novo à família. Se for em todos os telemóveis, correr supabase/schema.sql outra vez. |
| SYNC-004 | O servidor está desatualizado | Falta uma função no servidor: o esquema é mais antigo do que a app. | Quem gere o servidor corre supabase/schema.sql no SQL Editor. |
| SYNC-005 | Registo da família que não se consegue abrir | Um ou mais registos recebidos não se abriram com a chave desta família (n: quantos). Nada foi apagado. | Quase sempre um telemóvel com outra chave. Entrar outra vez na família com o convite. |
| SYNC-006 | Falhou a sincronização por GitHub | Falhou a sincronização antiga por GitHub (HTTP 401: o token acabou). | Passar para a família cifrada em Mais › Família e partilha. |
| SYNC-007 | Outra falha na sincronização | Uma falha que não é da rede nem do servidor: guardar, cifrar ou ler no telemóvel. | Ver «linha». Se houver DAD-001 ao lado, falta espaço. |
| SYNC-008 | Falhou a passagem do GitHub para a família | O repositório não se deixou ler («ler»: token recusado, sem rede ou ficheiro danificado) ou o envio não ficou confirmado («passar»). Nada muda no telemóvel. | Tentar de novo com rede. Se for um ficheiro danificado, usar «Passar só com os registos deste telemóvel»: os ficheiros sãos já foram lidos. |
| SYNC-009 | Registo grande demais para a família | Um ou mais registos (n: quantos) passam o limite do servidor, quase sempre por uma fotografia de uma versão antiga. Ficam só neste telemóvel; os outros seguem. | Nada se perde. A cópia de segurança leva-os. |
| SYNC-101 | Sincronização feita | Uma sincronização pedida à mão, ou a primeira que corre bem depois de falhas. | Nada: é informação. |
| SYNC-102 | Diagnóstico do servidor | Alguém abriu o Diagnóstico do servidor. Fica o resultado (ok, offline, slow, key, error) e a versão do esquema. | Nada: é informação. |

## COP: Cópias

| Código | O que aconteceu | Causa provável | O que fazer |
|---|---|---|---|
| COP-001 | A pasta das cópias não está acessível | A pasta escolhida deixou de aceitar cópias: foi apagada, mudou de nome, ou o Android retirou o acesso. | Mais › Dados e privacidade › Cópia de segurança cifrada › escolher a pasta outra vez. |
| COP-002 | A chave das cópias não está neste telemóvel | Os dados do browser foram limpos, ou a app foi reinstalada: a chave já não existe aqui. | Definir a palavra-passe outra vez. As cópias antigas abrem-se com a palavra-passe antiga. |
| COP-003 | Falhou a cópia de segurança | A cópia falhou por outra razão (cifrar ou juntar os registos). | Ver o texto do erro e «linha». |
| COP-004 | Falhou a reposição de uma cópia | A reposição parou: ficheiro danificado, incompleto, ou de outra coisa. Nada foi mudado. | Experimentar uma cópia mais antiga. |
| COP-005 | Palavra-passe da cópia errada | A palavra-passe não é a desta cópia. | Experimentar a palavra-passe usada na altura da cópia. |
| COP-006 | Falhou a leitura de um ficheiro da pasta | Um ficheiro da pasta não se conseguiu ler, uma vez. | Tentar outra vez. Se for sempre o mesmo ficheiro, está danificado. |
| COP-101 | Cópia de segurança feita | Uma cópia ficou feita. n: quantos registos levou. | Nada: é informação. |
| COP-102 | Cópia reposta | Uma cópia foi reposta. n: quantos registos entraram ou foram atualizados. | Nada: é informação. |

## ATU: Atualizações

| Código | O que aconteceu | Causa provável | O que fazer |
|---|---|---|---|
| ATU-001 | Falhou a procura de atualizações | Não se conseguiu perguntar ao GitHub se há uma versão nova (403: demasiados pedidos na última hora). | Esperar uma hora ou ver a rede. |
| ATU-002 | Falhou a instalação da atualização | O Android recusou instalar o APK novo, ou falta autorizar «instalar apps desconhecidas». | Autorizar nas Definições do Android e tentar outra vez. Nunca desinstalar: apaga os registos não sincronizados. |
| ATU-101 | Atualização da app | Passos de uma atualização da página ou do APK. | Nada: é informação. |
| ATU-102 | Versão nova aberta | A app abriu numa versão nova (de → para). | Nada: é informação. |

## SW: Sem internet

| Código | O que aconteceu | Causa provável | O que fazer |
|---|---|---|---|
| SW-001 | Falhou o registo do modo sem internet | O browser não deixou ligar o modo sem internet (modo privado, ou sem espaço). | Abrir a app fora do modo privado e libertar espaço. |
| SW-002 | Falhou a preparação do modo sem internet | Um ficheiro da versão nova não veio, por isso a versão antiga continua. | Nada: tenta outra vez sozinha. Se durar dias, ver se todos os ASSETS do sw.js existem no servidor. |
| SW-003 | Um ficheiro não veio da rede nem da cópia | Sem rede, e o ficheiro pedido não está guardado no telemóvel. | Abrir a app uma vez com internet. |
| SW-004 | Erro no modo sem internet | Um erro no próprio sw.js. | Ver o texto do erro e a versão. |

## DAD: Dados

| Código | O que aconteceu | Causa provável | O que fazer |
|---|---|---|---|
| DAD-001 | Armazenamento cheio | O telemóvel não deixou guardar mais dados. A caixa negra já foi esvaziada para dar espaço. | Urgente: exportar os dados (Mais › Dados e privacidade) e libertar espaço, porque o registo pode não ter ficado guardado. |
| DAD-002 | Dados guardados que não se conseguem ler | Um bloco de dados guardado não se consegue ler. O campo «em» diz qual, sem o conteúdo. | Não limpar os dados da app. Exportar o que houver, sincronizar, e repor da cópia de segurança. |
