# Auditoria 102: agente 2-avo (avó pouco à vontade com tecnologia)

Commit fac1f8e, versão 102. Chromium (Playwright), 390 x 844, toque, pt-PT, Europe/Lisbon, tudo o que não é 127.0.0.1 bloqueado. Relógio do sistema: 22/12/2026. Bebé A, nascido a 22/10/2026; quem regista: "Mãe".

**Como se simulou a letra a 200%:** o tamanho de letra base do browser passou de 16 px para 32 px (CDP `Page.setFontSizes`), o mais parecido com a letra do sistema em Android sem telemóvel real. Também se testou 150% e o "Muito grande" das Definições. Não é um teste num Android verdadeiro.

Reprodução em contextos limpos dos achados 01 a 06: `scripts/2-avo/repro.js`.

## Achados

### AVO-01: com letra a 150% ou mais, o aviso de registo sai uma letra por linha e tapa o ecrã
- Persona: avó, letra grande.
- Passos para reproduzir: 1. Letra do sistema a 200% (ou 150%). 2. Hoje, tocar em "Alimentar". 3. Tocar em "90".
- O que aconteceu: a 200% o aviso "Biberão de 90 ml registado" mede 1079 px de altura, começa 520 px acima do ecrã, o texto tem largura 0 (uma letra por linha) e "Anular" e "Editar" ficam partidos ("Anul/ar") e parcialmente fora do ecrã. A 150% o texto fica partido ("Biber/ão/de/90/ml/regis/tado") e o aviso tem 274 px. A 200% com "Muito grande", os botões ficam totalmente fora do ecrã (y = -276). Ao iniciar o cronómetro de mama, o aviso tapa o botão "Parar" enquanto está visível. A 100% está normal.
- O que era esperado: aviso legível, com a frase inteira e os botões sempre dentro do ecrã (por exemplo, botões por baixo do texto).
- Captura: capturas/2-avo/13-toast-sistema200-xl.jpg, 13-toast-sistema150-normal.jpg, 47-cronometro-rolar.jpg, 46-cronometro.jpg
- Gravidade: 2 (a confirmação não se lê e o "Anular" pode ficar inalcançável)
- Confiança: confirmado duas vezes

### AVO-02: uma pergunta sobre ontem é guardada como refeição de sólidos
- Persona: avó que escreve o que quer ver (não depende do tamanho da letra).
- Passos para reproduzir: 1. Hoje, na barra de baixo escrever "mostra o que comeu ontem" e Enter. 2. Aparece "Não percebi bem a hora. Foi às 12:36?"; tocar em "Sim, às 12:36". 3. Em "Percebi 1 registo", tocar em "Guardar".
- O que aconteceu: fica guardada uma refeição do tipo sólidos, com o alimento "mostra o que ontem". Fica datada de ontem (21/12), à hora a que se escreveu. "ontem o que é que o menino comeu" também abre o fluxo de registo (só se viu o primeiro ecrã).
- O que era esperado: ser tratada como pergunta e mostrar as refeições de ontem. Nunca criar um registo.
- Captura: capturas/2-avo/31-pergunta-vira-registo.jpg, 32-pergunta-vira-registo-sim.jpg, 33-pergunta-guardada-como-solidos.jpg
- Gravidade: 1 (registo falso nos dados do bebé)
- Confiança: confirmado duas vezes (100% e 200%)
- Nota: há dois ecrãs de confirmação antes de guardar. Uma pessoa que lê tudo e responde "Sim" e "Guardar" chega lá.

### AVO-03: "o que o bebé comeu ontem?" não é percebida e só oferece "hoje"
- Persona: avó.
- Passos para reproduzir: 1. Registar refeições de ontem. 2. Escrever na barra "o que o bebé comeu ontem?" e Enter.
- O que aconteceu: "Queres saber…" com os botões "Refeições · hoje", "Última refeição", "Outra coisa". Igual com "o que comeu o bebé ontem?", "o que é que ele comeu ontem?", "o bebé comeu ontem?" e "o que comeu ontem". "quanto comeu ontem?" e "quantas vezes comeu ontem?" respondem bem.
- O que era esperado: a resposta das refeições de ontem, ou pelo menos um botão "Refeições · ontem".
- Captura: capturas/2-avo/30-resposta-ontem.jpg
- Gravidade: 2 (a tarefa falha por esta via; há o Diário como alternativa)
- Confiança: confirmado duas vezes

### AVO-04: "Peito" de outra hora grava 10 minutos à esquerda sem a pessoa os ver
- Persona: avó, letra grande.
- Passos para reproduzir: 1. Letra a 200%. 2. Hoje, "Mais registos", "Registo de outra hora", "Peito". 3. Mudar só "Início" para 21/12 14:00. 4. Tocar em "Guardar" (fixo em baixo) sem deslizar.
- O que aconteceu: ficou gravada uma mamada com 10 min à esquerda (`lm:10`, `s1:"L"`), que o Diário mostra como "Peito · 10 min, Esquerda 10 min". Os campos "Esquerda (minutos)" já vêm com 10 e a 200% estão fora do ecrã quando se carrega em "Guardar".
- O que era esperado: minutos e lado vazios até a pessoa os escolher, ou o "Guardar" só depois de os mostrar.
- Captura: capturas/2-avo/23-peito-antes-guardar.jpg, 28-diario-ontem-lista.jpg
- Gravidade: 1 (duração e lado que ninguém indicou)
- Confiança: confirmado duas vezes
- Opinião: é um valor por omissão intencional; o problema é não estar à vista. A triagem pode baixar para 3.

### AVO-05: escrever "ajuda" responde "Não percebi nenhum registo"
- Persona: avó.
- Passos para reproduzir: 1. Na barra escrever "ajuda" (ou "preciso de ajuda") e Enter.
- O que aconteceu: aviso "Não percebi nenhum registo"; não abre nada. "como é que registo um biberão?" mostra "Queres saber… Último biberão / Biberões · hoje / Outra coisa", sem explicar como. ("como apago um registo?" responde bem.)
- O que era esperado: abrir ajuda simples (como registar, como ver ontem, números de urgência).
- Captura: sem captura própria; saída em `repro.js` (AVO-05).
- Gravidade: 2
- Confiança: confirmado duas vezes

### AVO-06: a página "Ajuda" não tem ajuda, só diagnósticos
- Persona: avó.
- Passos para reproduzir: 1. Tocar no círculo "M" no topo. 2. Deslizar até "Ajuda" e tocar.
- O que aconteceu: a página só tem "Diagnóstico do microfone", "Diagnóstico do servidor", "Procurar atualizações", "Enviar opinião", "Reparações aprendidas", "Compreensão avançada", a versão, o aviso médico e a política de privacidade. Há à parte um cartão "O que esta app faz" na página "Mais".
- O que era esperado: instruções em linguagem simples.
- Captura: capturas/2-avo/38-ajuda.jpg, 90-mais-200.jpg
- Gravidade: 2 (não há forma de obter ajuda sobre como usar)
- Confiança: confirmado duas vezes

### AVO-07: Definições e Ajuda escondidas atrás de um círculo com a letra "M"
- Persona: avó.
- Passos para reproduzir: 1. Procurar "Definições" ou "Ajuda" em Hoje, Diário e Bebé.
- O que aconteceu: nenhum dos três separadores tem essas palavras. O único acesso é o círculo "M" (inicial de quem regista), sem rótulo visível. O ecrã de boas-vindas diz "Podes mudar tudo depois nas Definições", e o ecrã que abre chama-se "Mais".
- O que era esperado: botão com a palavra "Definições" ou "Mais", e o mesmo nome em todo o lado.
- Captura: capturas/2-avo/48-modo-simples.jpg, 36-menu-M.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### AVO-08: "Ligar 112" fica a cerca de seis ecrãs de deslizar
- Persona: avó, letra a 200% e "Muito grande".
- Passos para reproduzir: 1. Bebé, deslizar até ao fim, "Quando procurar ajuda urgente".
- O que aconteceu: a folha tem 5834 px (visíveis 776). "Ligar 112" está a 5216 px do topo, depois de toda a lista de sinais; o primeiro ecrã mostra só o título, "Fechar" e o início do aviso.
- O que era esperado: botões "Ligar 112" e "SNS 24" no topo ou fixos em baixo.
- Captura: capturas/2-avo/45-ajuda-urgente-xl.jpg, 91-bebe-200.jpg
- Gravidade: 3 (demora numa urgência)
- Confiança: visto uma vez

### AVO-09: a 200% quase não se vê conteúdo em Hoje; com "Muito grande" sobra cerca de um terço
- Persona: avó.
- Passos para reproduzir: 1. Letra a 200%. 2. Abrir Hoje. 3. Repetir com Definições, "Tamanho do texto", "Muito grande".
- O que aconteceu: o primeiro ecrã mostra o cabeçalho e o cartão da Vitamina D; nenhum botão de registo. Cabeçalho fixo, barra de escrever e separadores ocupam mais de metade ao deslizar (com "Muito grande", cabeçalho 290 px, separadores 157 px). A barra mostra "Escreve, fa" ou "Escrev". O modo "Simples" não muda este primeiro ecrã.
- O que era esperado: os botões de registo visíveis ao abrir; cabeçalho e barras compactos com letra grande.
- Captura: capturas/2-avo/08-hoje-rolar-1.jpg, 43-hoje-xl-200.jpg, 44-hoje-xl-200-meio.jpg, 48-modo-simples.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### AVO-10: palavras e datas partidas ou cortadas com letra a 200%
- Persona: avó.
- Passos para reproduzir: 1. Letra a 200%. 2. Ver Diário (hoje e ontem, e "Semana"), "Mais registos", "Bebé", "Mais" e o ecrã "Percebi 1 registo".
- O que aconteceu: "Onte/m"; data "22/12/202" com o último algarismo cortado; "Medica/ção", "Extraçã/o", "Sugestã/o", "Consu/lta", "Vitamin/a D", "Lembret/es", "privacid/ade"; no gráfico da Semana os dias e "0h" saem um carácter por linha; o cartão do registo interpretado sai uma letra por linha ("S/ó/l/i").
- O que era esperado: texto a mudar de linha entre palavras, ícones e margens a encolher quando a letra é grande.
- Captura: capturas/2-avo/24-diario.jpg, 26-diario-ontem.jpg, 50-semana.jpg, 14-mais-registos.jpg, 91-bebe-200.jpg, 90-mais-200.jpg, 32-pergunta-vira-registo-sim.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes (Diário, Bebé e Mais); visto uma vez (Semana, cartão)

### AVO-11: na folha "Perguntar", a caixa de escrever tapa as sugestões e quase não tem largura
- Persona: avó, letra a 200%.
- Passos para reproduzir: 1. Hoje, "Perguntar".
- O que aconteceu: a barra fixa tapa a terceira e a quarta sugestões; a caixa mostra só "Esc" (118 px).
- O que era esperado: caixa em linha própria, sem tapar as sugestões.
- Captura: capturas/2-avo/51-perguntar.jpg, 30-resposta-ontem.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### AVO-12: para registar algo de ontem é preciso procurar "Registo de outra hora" no fundo de "Mais registos"
- Persona: avó.
- Passos para reproduzir: 1. Hoje, "Alimentar": só há "Adicionar peito passado…", nada para um biberão passado. 2. Deslizar Hoje até "Mais registos", tocar, deslizar até ao fim, "Registo de outra hora", "Biberão". 3. Para mudar o dia só há o seletor de data e hora; os atalhos vão até "Há 30 min".
- O que aconteceu: caminho longo, sem a palavra "ontem" em lado nenhum. (O Diário tem "+ Adicionar", que não testei para este fim.)
- O que era esperado: "Foi antes?" dentro de "Alimentar", com "Hoje / Ontem".
- Captura: capturas/2-avo/11-alimentar-biberao.jpg, 15-mais-registos-fim.jpg, 16-outra-hora.jpg
- Gravidade: 3
- Confiança: visto uma vez

### AVO-13: "Só ver (avós e familiares)" leva a um beco sem explicação
- Persona: avó que lê à letra e escolhe a opção que diz "avós".
- Passos para reproduzir: 1. Primeiro arranque, "Só ver (avós e familiares)". 2. "Entrar" sem código ou com um código errado.
- O que aconteceu: pede "o código de convite que te enviaram" sem dizer quem o envia, onde está, nem como o obter. O aviso "Esse código não é válido" tapa a caixa do código. "Voltar" regressa a "Quem está a registar?".
- O que era esperado: explicar "Pede ao Pai ou à Mãe: Mais, Família e partilha" e o que fazer se quiser registar.
- Captura: capturas/2-avo/03-so-ver-inicio.jpg, 05-codigo-errado.jpg, 06-depois-voltar.jpg
- Gravidade: 3
- Confiança: visto uma vez
- Opinião: o caminho "Família e partilha" sugerido acima não foi verificado.

### AVO-14: avisos "Guardado" e de erro pouco úteis
- Persona: avó.
- Passos para reproduzir: 1. "Registo de outra hora", "Biberão", "Guardar" sem quantidade. 2. Preencher e "Guardar".
- O que aconteceu: o erro "Indica a quantidade em ml" aparece sobre a folha, mas o campo está fora do ecrã e não se desliza até ele. Depois de guardar, o aviso diz só "Guardado", sem o quê nem de quando.
- O que era esperado: ir até ao campo em falta; "Biberão de 120 ml, ontem às 20:00, guardado".
- Captura: capturas/2-avo/18-guardar-sem-quantidade.jpg, 21-apos-guardar-ontem.jpg
- Gravidade: 3
- Confiança: visto uma vez

## O que funcionou bem
- Biberão em dois toques ("Alimentar", "90"), botões grandes.
- O Diário mostra ontem com hora, quantidade, lado e quem registou, e o total "3 refeições · 210 ml".
- "quanto comeu ontem?" e "quantas vezes comeu ontem?" respondem certo (peito 10 min, biberões 210 ml).
- "como apago um registo?" dá uma resposta clara.
- "Quando procurar ajuda urgente" tem texto claro e botões que ligam (112 e SNS 24).
- Os botões principais são muito grandes e não houve deslizamento horizontal na página Hoje.

## O que não consegui testar
- Letra do sistema num Android verdadeiro (só o equivalente no Chromium), leitor de ecrã, voz e microfone, chamada real para 112 ou SNS 24.
- Entrar em "Só ver" com um código válido e partilha entre telemóveis.
- Apagar por deslizamento, "Ver demonstração" e o envio de sugestões.
- O seletor de data nativo do Android (no Chromium aparece em formato inglês; não conto isso como achado).
