# Auditoria 4: ponta a ponta e dados

Versão 102 de testes (commit fac1f8e), `web-beta/` servida em 127.0.0.1:8904, Chromium 390 x 844, pt-PT, Europe/Lisbon. O servidor de partilha foi imitado (`scripts/4-dados/s.js`); nada saiu para a rede. Os registos foram criados pela interface, sem semear dados por JavaScript. O estado foi lido no `localStorage` (os registos da app vivem aí; o IndexedDB só guarda a chave das cópias). Os scripts estão em `scripts/4-dados/` (precisam de `h.js`, e os de dois telemóveis de `s.js`; o `t8.js` usa ficheiros produzidos pelo `t7.js`). A palavra-passe que aparece neles é fictícia, só para o ensaio.

## Achados

### DAD-01: «Apagar» na folha de edição não tem «Anular», não pede confirmação e a cópia de segurança não recupera o registo
- Persona: Pai às 3 da manhã; qualquer pessoa.
- Passos para reproduzir: 1. Registar um biberão de 90 ml. 2. Mais › Dados e privacidade › Cópia de segurança cifrada: ativar e descarregar a cópia. 3. Em Hoje, tocar no registo e em «Apagar». 4. Repor o ficheiro da cópia.
- O que aconteceu: o aviso diz só «Apagado», sem botão «Anular». A reposição responde «0 registos repostos» e o registo continua marcado como apagado (`x: 1`). Não encontrei ecrã para recuperar apagados. Pelo código, apagar a deslizar mostra «Anular»; o botão da folha não.
- O que era esperado: «Anular» também neste caminho (ou confirmação), e uma forma de recuperar o que foi apagado por engano.
- Captura: capturas/4-dados/apagar-sem-anular.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes (`apagar-sem-anular.js`, dois contextos limpos)
- Opinião: a regra de a versão mais recente ganhar é correta para sincronizar; falta a saída para o engano.

### DAD-02: sonos sobrepostos são somados sem aviso e o total do dia fica errado
- Persona: Pai e Mãe, cada um no seu telemóvel; Mãe na consulta.
- Passos para reproduzir: 1. Diário › + Adicionar › Sono, das 08:00 às 11:00. 2. Repetir com 09:00 às 11:00. Variante com dois telemóveis da mesma família sem rede: cada um regista o mesmo sono das 08:00 às 11:00; depois ligar a rede e sincronizar.
- O que aconteceu: num só telemóvel o Diário mostra «5h 00m» de sono quando passaram 3 horas. Com dois telemóveis mostra «6h 00m», também no resumo para o médico («sono 6h 00m (mais longo 3h 00m)»). Nenhum aviso ao guardar nem depois de sincronizar.
- O que era esperado: contar o tempo sobreposto uma só vez, ou avisar e propor juntar os dois registos.
- Captura: capturas/4-dados/sono-em-dobro.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes (`s3.js` duas vezes com dois telemóveis; `s4.js` num só)

### DAD-03: registos de um bebé não são enviados enquanto se vê o outro, e nada o indica
- Persona: pais de gémeos ou de dois filhos.
- Passos para reproduzir: 1. Telemóvel 1: Bebé A numa família, telemóvel 2 ligado à mesma. 2. No telemóvel 1, adicionar Bebé B e voltar ao A. 3. Sem rede (servidor imitado a recusar), registar biberão e fralda no A. 4. Trocar para o B. 5. Repor a rede e esperar. 6. Sincronizar o telemóvel 2.
- O que aconteceu: o telemóvel 2 continua com «Ainda sem registos hoje». O telemóvel 1, no Bebé B, não mostra nada sobre envios pendentes. Só depois de abrir o Bebé A os registos chegam.
- O que era esperado: enviar os pendentes de todos os bebés, ou mostrar «Há registos do Bebé A por enviar» (a folha de remover bebé já sabe detetar isto, segundo o código).
- Captura: capturas/4-dados/registos-do-outro-bebe-por-enviar.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes (`s5.js`)

### DAD-04: dois pais sem rede marcam a mesma vitamina e ficam duas tomas, sem aviso
- Persona: Pai e Mãe.
- Passos para reproduzir: 1. Dois telemóveis na mesma família, ambos sem rede. 2. Em cada um tocar «Marcar como dado» na Vitamina D. 3. Ligar a rede e sincronizar.
- O que aconteceu: ficam duas entradas «Vitamina D, dado» à mesma hora (Pai e Mãe), sem nada que chame a atenção.
- O que era esperado: avisar que há duas tomas do mesmo medicamento muito próximas. A app não sabe se o bebé a tomou duas vezes, por isso não deve juntar sozinha.
- Captura: sem captura própria (texto do ecrã lido pelo script `s2.js`)
- Gravidade: 3
- Confiança: visto uma vez
- Opinião: com um medicamento que não seja uma vitamina, isto pesa mais.

### DAD-05: um registo apagado num telemóvel volta, sem aviso, se o outro o editar depois sem saber
- Persona: Pai e Mãe.
- Passos para reproduzir: 1. Dois telemóveis na mesma família com um biberão de 90 ml. 2. O telemóvel 2 fica sem rede. 3. O telemóvel 1 apaga o biberão e sincroniza. 4. Depois, o telemóvel 2 muda a quantidade para 110 ml. 5. Ligar a rede e sincronizar os dois.
- O que aconteceu: o biberão reaparece nos dois com 110 ml. Ninguém é avisado.
- O que era esperado: avisar quem apagou de que o registo voltou.
- Captura: sem captura (estado guardado lido por `s5.js`)
- Gravidade: 3
- Confiança: confirmado duas vezes
- Opinião: ficar com a alteração mais recente é uma escolha defensável; o silêncio é o problema.

### DAD-06: modo noturno, tamanho do texto e unidades são por bebé
- Persona: Avó com letra grande; pais de dois bebés.
- Passos para reproduzir: 1. No Bebé A: modo Noite e texto «Muito grande». 2. Adicionar Bebé B (herda). 3. No B: modo Dia e texto Normal. 4. Voltar ao A. Para unidades: com os dois bebés já criados, escolher Imperial no A e abrir «Alimentar» no B.
- O que aconteceu: o A continua em noite e muito grande, o B em dia e normal. O A propõe 1 a 6 oz e o B 30 a 150 ml. A língua, pelo contrário, é do telemóvel. Pelo código, o país segue a mesma regra (não testado no ecrã).
- O que era esperado: definições do telemóvel iguais para todos os bebés.
- Captura: capturas/4-dados/a-noite-texto-muito-grande.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes para tema e texto (`t6.js`), visto uma vez para unidades (`v.js`)

### DAD-07: em unidades imperiais, os avisos de febre e o erro de temperatura continuam em °C
- Persona: quem usa °F.
- Passos para reproduzir: 1. Mais › Língua, país e unidades › Imperial. 2. Temperatura: escrever 0 e Guardar. 3. Escrever 101 e Guardar.
- O que aconteceu: o erro diz «Temperatura fora do intervalo (30 a 45 °C)». A folha tem o título «100,9 °F» e o texto «Uma temperatura de 38,0 °C ou mais» e «Febre de 38,0 °C ou mais». O valor guardado está certo (38,33 °C).
- O que era esperado: os limites em °F (100,4 °F) e o intervalo em °F.
- Captura: capturas/4-dados/imperial-alerta-em-celsius.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes (`u.js`, `u2.js`)

### DAD-08: quem entra com um código, depois do ecrã de boas-vindas, recebe um aviso vermelho como se já tivesse registos
- Persona: Mãe ou Avó no segundo telemóvel.
- Passos para reproduzir: 1. Telemóvel 2 novo: preencher nome, data de nascimento e quem regista. 2. Mais › Família e partilha, colar o convite, «Entrar na família».
- O que aconteceu: «Este telemóvel já tem dados de um bebé... os registos de Bebé (01/10/2026) juntam-se aos da família... não se separam depois», com o botão vermelho «Entrar mesmo assim». O telemóvel não tinha nenhum registo, só o perfil acabado de escrever. O ecrã de boas-vindas não tem opção de entrar com um convite.
- O que era esperado: opção «Tenho um convite» no início, e aviso forte só quando há registos.
- Captura: capturas/4-dados/juntar-familia-aviso.jpg
- Gravidade: 3
- Confiança: visto uma vez (`s1.js`). A ligação do código QR tem um caminho próprio que não testei.

### DAD-09: a mensagem da reposição conta registos que ninguém vê
- Persona: qualquer pessoa que repõe uma cópia.
- Passos para reproduzir: 1. Registar 5 coisas (biberão, peito, fralda, nota, temperatura), registar uma sexta e apagá-la. 2. Fazer a cópia. 3. Noutro contexto limpo com o mesmo bebé, repor. 4. Repor outra vez.
- O que aconteceu: «6 registos repostos, 38 já estavam iguais ou mais recentes» (veem-se 5 registos). Na segunda vez, «0 registos repostos, 44 já estavam iguais». Num telemóvel sem perfil, «7 registos repostos». Os dados repostos ficam iguais aos originais.
- O que era esperado: contar só o que a pessoa reconhece como registo (sem apagados, vacinas, marcos e perfil).
- Captura: capturas/4-dados/restaurar-outro-bebe.jpg (mostra a folha; o texto da contagem vem do script)
- Gravidade: 3
- Confiança: confirmado duas vezes (`t8.js`, vários contextos)

### DAD-10: o resumo para o médico não diz a dose nem a hora da medicação
- Persona: Mãe na consulta.
- Passos para reproduzir: 1. Diário › + Adicionar › Medicação, nome «Vitamina D», dose «5 gotas». 2. «Resumo para o médico».
- O que aconteceu: o resumo só acrescenta «· Vitamina D» à linha do dia. A dose e a hora, que o Diário mostra, não aparecem.
- O que era esperado: cada toma com hora e dose.
- Captura: sem captura (texto do resumo lido por `l.js`)
- Gravidade: 3
- Confiança: visto uma vez (num contexto, igual nas 5 línguas)

### DAD-11: quantidades com casas decimais aparecem com ponto no Diário e no resumo, em português
- Persona: todas.
- Passos para reproduzir: 1. Alimentar › Outra quantidade: «97,5» › Registar. 2. Ver a lista de Hoje e o resumo.
- O que aconteceu: a lista diz «Biberão · 97.5 ml» e o resumo «97.5 ml»; o cartão e o botão de repetir dizem «97,5 ml». Também acontece com os ml convertidos de onças ao voltar a métrico.
- O que era esperado: vírgula em todo o lado.
- Captura: capturas/4-dados/ponto-decimal-no-diario.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes (`u2.js`, `e.js`)

### DAD-12: o CSV exportado em unidades imperiais leva caracteres invisíveis e mistura pontos e vírgulas
- Persona: quem abre o CSV numa folha de cálculo.
- Passos para reproduzir: 1. Unidades imperiais. 2. Registar biberão, temperatura e crescimento. 3. Exportar CSV.
- O que aconteceu: a coluna `summary` tem o carácter U+2060 antes das unidades, «118.3 ml» com ponto e «38,0 °C» com vírgula. As colunas numéricas estão em métrico e certas.
- O que era esperado: sem carácter invisível e um só separador.
- Captura: sem captura (ficheiro lido por `u.js`)
- Gravidade: 4
- Confiança: visto uma vez

### DAD-13: o resumo escreve «1 refeições»
- Persona: Mãe na consulta.
- Passos para reproduzir: 1. Registar uma só refeição. 2. «Resumo para o médico».
- O que aconteceu: «22/12/2026: 1 refeições»; em inglês «1 feeds», em espanhol «1 tomas».
- O que era esperado: «1 refeição».
- Captura: sem captura (texto lido por `l.js` e `e.js`)
- Gravidade: 4
- Confiança: confirmado duas vezes

## O que funcionou bem (nos caminhos que testei)
- Os registos de dois bebés não se misturaram na troca; remover o B deixou o A intacto e apagou as chaves `bt2:`.
- Sem rede (service worker ativo): a app recarrega, regista, cria um segundo bebé, e tudo está lá depois de fechar o separador e ligar a rede.
- Partilha com servidor imitado: os dois telemóveis convergiram para o mesmo estado, sem perdas nem ids repetidos; o indicador «Por enviar» aparece sem rede.
- Um «Acordou» depois de dois pais iniciarem o sono parou os dois cronómetros.
- Cópia cifrada: repor no mesmo bebé e num telemóvel vazio devolveu os registos campo a campo; repor duas vezes não duplicou.
- Cópia ou JSON de outro bebé: aviso claro com os dois nomes e nada muda sem confirmar.
- Imperial: o que se guarda fica em métrico; abrir e guardar um registo sem mexer não altera o valor.
- Mudar entre as 5 línguas não alterou os dados guardados, e o texto escrito pela pessoa não foi traduzido.

## Modo claro e escuro
Em escuro vi Hoje, Diário e Bebé com dados, e não encontrei valores escondidos nem diferentes dos do claro. Não medi contrastes (é da auditoria de design).

## O que não consegui testar
- Servidor Supabase real, sincronização entre telemóveis reais, ligação do código QR lida pela câmara, sincronização por GitHub.
- APK: cópias automáticas para uma pasta, notificações, ecrã bloqueado, partilha nativa.
- Geração do PDF (só o texto do resumo).
- Fusos horários diferentes, mudança da hora, relógios desacertados entre telemóveis, armazenamento cheio.
- Atualização a partir de dados de versões anteriores.
