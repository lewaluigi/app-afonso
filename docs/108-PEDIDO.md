# 108: menos trabalho e mais confiança entre os pais

Lê tudo até ao fim e executa. Repositório: lewaluigi/app-afonso. Este texto substitui a lista da 108 que tenhas de antes, incluindo as nove ideias da tua pesquisa. As regras do docs/HANDOVER.md mantêm-se.

## 1. Antes de começar

Não comeces a 108 sem a 107 fechada: "Verificar tudo" verde nas 13 zonas, emulador verde e verificador aprovado, tudo no mesmo commit. Depois cria guarda-108 a partir desse commit.

O dono não quer perguntas a meio. Na dúvida, escolhe o mais seguro para os dados e o mais fácil de desfazer, regista em docs/relatorios/DECISOES-108.md e avança. Se ficares preso depois de três causas diferentes, deixa essa parte de fora e passa à seguinte.

Proibido, mesmo com tudo verde:
- Push para o main. O guarda-107 já leva a 105 em web/, e um push publicava-a no live. Trabalha só em guarda-108.
- Mexer em web/, no ccr-live-105 ou no afonso.apk.
- Force push, apagar ramos ou releases, mudar a chave de assinatura ou o endereço da app.
- Criar, ler ou escrever chaves, tokens ou palavras-passe. Correr SQL no Supabase real. Tocar no app-afonso-data ou noutros projetos.
- Contas obrigatórias, fotografias, IA externa, serviços pagos, bibliotecas novas.
- Nomes próprios, dados reais ou códigos de convite no repositório. Só "Pai" e "Mãe".
- Mudar resultados esperados, saltar ensaios ou afrouxar limites.

## 2. O que os pais pedem

Guarda este resumo em docs/PESQUISA-PAIS.md, com o peso de cada fonte:
- Falhas, lentidão, perda de dados e não conseguir corrigir uma hora errada. Fonte: 2422 críticas de 75 apps, JMIR 2021. Força: boa.
- Partilhar entre cuidadores e escrever menos, com opções prontas e sugestões. Fonte: 26 pais, Singapura, JMIR 2026. Força: média.
- Passar tarefas um ao outro, "manual do bebé" para quem fica com ele, reconhecimento do que o outro fez. Fonte: 10 casais, Taiwan, 2025. Força: fraca, mas concreta.
- Registar pode aumentar a ansiedade. Fonte: blogues e relatos. Força: fraca.
- Apps que passaram a pagas e pais a mudar de app com o histórico. Fonte: sites de apps concorrentes e loja, outono de 2026. Força: média, com interesse próprio.

Não uses números de blogues como se fossem estudos.

## 3. Primeiro, o que já existe

Antes de programar, faz docs/108-JA-EXISTE.md: para cada ponto da secção 5, o que a app já tem, onde está e o que falta. Melhora o que existe; não cries um segundo caminho para a mesma coisa. Atenção a "Enquanto estiveste fora", "Quem está de turno", ao resumo para o médico e para telefonar, a "Só ver", à ligação do pediatra e a "Primeira introdução".

## 4. Equipa e ordem

Até 5 agentes ao mesmo tempo, cada um na sua cópia e dono dos seus ficheiros. Só o coordenador junta e faz push.
- Entrada e partilha: A, B.
- Saúde: D, H, I, J.
- Família: E, F, G.
- Ensaios: escreve-os antes do código.
- Verificador: cópia limpa, nunca escreveu o que revê.

O ponto C e as traduções são do coordenador. Faz os pontos pela ordem das letras. Se o tempo não chegar, fecha bem de A a F e deixa o resto para depois. Uma 108 pequena e sólida é melhor do que uma grande a meio.

## 5. O que fazer

### A. Barra de gestos do Android
1. A barra de gestos fica por cima dos nomes "Hoje", "Diário" e "Bebé" (atualizar-105-107-android.png, na 105 e na 107). Respeita a margem do sistema com gestos, com três botões, ao alto e deitado, em todos os ecrãs e folhas.

### B. "Tenho um convite" e estado da partilha
2. No primeiro ecrã, um botão claro "Tenho um convite": ler o QR ou colar o código. "Só ver" continua à parte. Foi aqui que a família real tropeçou.
3. Se o código falhar, diz porquê e o que fazer. Nunca cria uma família nova em silêncio.
4. Estado da partilha, num sítio só: "O telemóvel da Mãe recebeu tudo até às 14:32", "3 registos por enviar", "Sem internet". Baseia-se em confirmações verdadeiras do outro telemóvel, nunca em suposições. Sem confirmação, diz "ainda não confirmado".
5. A confirmação vai cifrada e leva só a hora e quem. Não gasta bateria nem escreve a cada registo. Telemóveis em versões antigas não a enviam: mostra "versão antiga", não um erro.
6. Se isto obrigar a mudar o servidor, não o faças: escreve a proposta e deixa só o que se sabe neste telemóvel.

### C. Preparar o telemóvel sem esforço
7. Primeiros dados, depois das boas-vindas: peso, comprimento e perímetro cefálico ao nascer. Tudo opcional, com "Agora não". Campos vazios, nunca com 0. Aproveita os campos que já existem.

### D. Sintomas com botões
8. Tosse, nariz entupido, vómito, bolçar muito, diarreia, obstipação, cólicas, manchas na pele, pouco apetite, muito choro e "Outro". Podem escolher-se vários.
9. "Febre" abre a temperatura; não há "febre baixa" nem "febre alta".
10. Hora de início e "Já passou". Os sintomas antigos, escritos à mão, ficam como estão.
11. Os sinais de alarme mantêm os avisos e os botões para telefonar. A app não diz que doença é nem que não é grave.
12. O resumo para telefonar ao SNS 24 ou mostrar ao médico inclui-os por ordem, com temperaturas e medicamentos dados. O que não foi registado aparece como "sem registo".

### E. Passagem de turno
13. Um botão "Passar o turno" junta numa folha curta: última refeição e lado, última fralda, estado do sono, medicamentos das últimas 24 horas com hora, sintomas, cronómetros a contar e uma nota livre.
14. O outro vê-a ao abrir a app, junto de "Enquanto estiveste fora", sem repetir informação. Também se pode partilhar como texto, com confirmação.
15. Horário opcional: "Mãe até às 03:00, depois Pai". Os lembretes seguem quem está de turno. Se houver dúvida sobre o turno, tocam nos dois: um lembrete de medicamento nunca se perde.
16. Passar o turno não termina nenhum cronómetro.

### F. Modo calmo e escolher o que acompanhar
17. Modo calmo: esconde médias, comparações, percentis e contagens. Ficam os botões, o último registo e há quanto tempo.
18. "O que quero acompanhar": cada pessoa escolhe os cartões que vê. Esconder não apaga nem para a partilha.
19. As duas escolhas são de cada telemóvel. Nunca escondem avisos de segurança, medicação nem cronómetros a contar.
20. A app não sugere deixar de registar nem diz que já não é preciso. Isso é com o médico.

### G. Folha para quem fica com o bebé
21. Para avós ou ama: como come, como adormece, o que o acalma, alergias, medicamentos em curso, contactos e a morada se a quiserem escrever. Preenche sozinha só o que está registado; o resto escreve a família.
22. Lê-se num ecrã, imprime e partilha-se. Antes de sair do telemóvel, mostra tudo o que leva e pede confirmação. Os números de urgência são os do país.
23. Mostra a data. Medicamentos: só o que a família escreveu, sem calcular nem sugerir doses.

### H. Alergias e doenças crónicas
24. No perfil do bebé, escritas pela família, com "indicado pelo médico" ou "suspeita" e a data.
25. Aparecem no resumo para o médico e na folha do ponto G. Só entram na ligação do pediatra com um sim.
26. Texto fixo no ecrã: a app não verifica alimentos nem medicamentos.

### I. Alimentos experimentados
27. Uma lista feita com o que já existe: alimento, primeira vez, reação e nota. Aparece a partir da idade em que os sólidos já aparecem hoje na app.
28. Sem reação escrita, diz "sem reação registada", nunca "seguro". Se houver reação, os avisos são os que já existem.
29. Não calcula horários de introdução nem promete evitar alergias.

### J. Escrever menos
30. Mede os toques e segundos de cada registo comum antes e depois. Fralda, biberão repetido, peito, sono e medicamento já conhecido: nenhum pode piorar. Onde houver mais de dois toques, propõe melhor. No medicamento, a segurança manda: a dose nunca vem preenchida.
31. Corrigir a hora de qualquer registo tem de ser fácil: dois toques a partir da lista.

## 6. Em todos os pontos

32. Tudo também por voz, em português europeu e com as frases principais nas outras línguas: "passa o turno à Mãe", "está com tosse e nariz entupido", "liga o modo calmo", "o que é que a avó precisa de saber". O ensaio que exige frase para cada ação continua a valer. Medicação, partilhar para fora e apagar pedem confirmação.
33. Estilo da 107: sete temas, noite e madrugada, animações curtas. 5 línguas, letra a 200%, 320 px, leitor de ecrã, contraste medido.
34. Dados novos têm de ser lidos sem perda por 104, 105, 106 e 107. Prova-o com as versões verdadeiras, com dois telemóveis e sem internet.
35. Nada do que existe desaparece. Usa o inventário da 107.
36. Abertura no máximo 10% mais lenta do que na 107, com dois meses de registos.
37. Fecha também o que a 107 deixou aberto: a primeira pergunta 21% mais lenta e as frases mal percebidas dos relatórios do verificador.

## 7. Ciclo

Ensaio que falha, código, ensaios da zona, vizinhos, erros de propósito, verificador, só depois juntar. Falhou: procura a causa, corrige de forma geral e repete.

No fim, faz quatro histórias completas no emulador, com capturas que tu vês:
1. A Mãe recebe um convite num telemóvel novo e vê os registos do Pai.
2. Noite a dois: o Pai passa o turno às 03:00 com um biberão a contar e um medicamento dado à 01:10.
3. O bebé fica com tosse e 38,2 °C, e os pais preparam a chamada.
4. A avó fica com o bebé uma tarde, só com a folha.

Em cada uma, escreve onde houve hesitação, toques a mais ou texto confuso. Corrige e repete.

## 8. Fica para a 109, não faças agora

Só a lista, em docs/109-IDEIAS.md:
- Trazer o histórico de outras apps (CSV da Nara Baby, Huckleberry e outras), lido só no telemóvel, com pré-visualização. Faz sentido quando a app for pública e precisa de ficheiros de exemplo verdadeiros; não inventes o formato.
- Espaço da mãe, privado e só no telemóvel dela. Precisa de uma decisão do dono e da mãe.
- "Obrigado" num registo do outro, sem contar quem faz mais.
- Registar para gémeos de uma vez e widget de um só botão.

Não fazer: comunidade, fotografias, contas obrigatórias, previsões de sono, ecrã de gravidez.

## 9. Relatório

docs/relatorios/108-RELATORIO.md e um resumo curto na conversa, em linguagem simples:
1. O que piorou ou ficou por fazer, primeiro.
2. O que ficou pronto, com commit e links.
3. Decisões tomadas e como se desfazem.
4. O que não foi testado num telemóvel real e uma lista de 10 minutos para o Pixel.
5. Capturas das quatro histórias.

Separa sempre testado localmente, testado no GitHub e não testado. Nenhum número sem comando e saída guardados. Mantém a secção 6 do HANDOVER.md atualizada a cada ponto fechado: feito, a meio e próximo comando.

## Acrescento do dono, 27/12/2026

Contrato da 108 confirmado. Prioridade para a parte Voz, antes da lentidão:

1. "dei 3 ml de paracetamol", "acabou o biberão", "cinco ml", com pausas, grava 5 ml de leite sem perguntar. E "18 ml" com "20 ml de lactulose" por confirmar grava leite. Regra: com um medicamento por confirmar ou acabado de dizer, uma quantidade sem nome nunca se grava sozinha. Pergunta sempre se é o leite ou o medicamento.
2. Ensaia com pausas curtas e longas, nas 5 línguas, em ml, gotas e onças, e com as frases por outra ordem. Gravações sem confirmação nestes casos: zero.
3. Faz esta correção num commit pequeno e separado, que se possa levar para a 107 antes de ir para o live.
4. Os outros defeitos da secção 1 do 107-MANHA.md também entram na 108.

## Autorização do dono para a 107, 27/12/2026

Autorizo juntar a correção do leite e do medicamento ao guarda-107, quando estiver pronta e o verificador a aprovar.

1. Só a correção, os textos e o ensaio. Nada da 108.
2. A regra não pode incomodar quem é claro: "5 ml de leite", "biberão de 90" ou "bebeu 120" gravam como hoje, mesmo com um medicamento por confirmar. Junta ensaios para isto e mede quantas perguntas a mais aparecem nas frases normais. Se forem muitas, diz-me.
3. No commit novo do guarda-107: "Verificar tudo", emulador e verificador, todos verdes.
4. Junta a mesma correção ao guarda-108, sem a escrever duas vezes.
5. Dá-me o SHA final da 107, que passa a ser a versão candidata. O 879e3e5 fica como reserva.
6. Nenhum push para o main.
