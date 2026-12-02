# Roteiro

## Feito na versão de testes
Cinco línguas, adaptação ao país, cartão de emergência, curvas para rapaz e rapariga, mais cuidadores, boas-vindas, demonstração, novidades, botão de sugestões, rascunho da política de privacidade.

Também feito: partilha em família sem contas (Supabase, cifrada), convites por QR e por ligação, recuperação por frase, vários bebés.

Também feito: unidades imperiais (oz, lb, °F) e modo de alto contraste.

Também feito: cartão no ecrã bloqueado (só na versão Android). Mostra o tempo desde a última refeição, ou o cronómetro da mamada ou do sono em curso, e até três botões: mamada (ou repetir o biberão), fralda (xixi, cocó ou ambos) e adormeceu; durante a mamada, trocar de lado e parar; durante o sono, acordou. Os toques funcionam sem desbloquear e ficam em fila no telemóvel, com a hora de cada um. Entram no diário, e seguem para o outro telemóvel, quando a app abre. Liga-se em Mais › Este telemóvel.

Limites conhecidos do cartão:
- Só aparece na versão Android (APK). No iPhone e na app instalada pelo browser não é possível.
- Se o outro telemóvel registar entretanto, o cartão só se atualiza quando esta app abrir.
- Depois de reiniciar o telemóvel, volta a aparecer quando a app abrir.
- Precisa de um APK novo: compilar o workflow "Build Android APK (testes)".

## A seguir
1. Vacinas por país, com fonte oficial de cada um.
2. Gráficos de crescimento em unidades imperiais e peso em libras e onças na entrada.
3. Teste com leitor de ecrã num telemóvel real e mais línguas.
4. Entrar com Google ou Apple (opcional).
5. Pacote AAB e chave de produção para a Play Store.

## Uma app para a vida: dos 0 aos 15 anos

A app passa a mudar de forma com a idade. Os registos antigos ficam sempre consultáveis.

| Fase | Ecrã inicial | O que entra | O que sai de cena |
|---|---|---|---|
| 0 a 6 meses | Refeições, sono, fraldas | (o que existe hoje) | |
| 6 a 24 meses | Refeições sólidas, sono, marcos | Introdução de alimentos e reações, dentes, primeiras palavras e passos, curvas da OMS até aos 2 anos | Cronómetro de mamada e contagem de fraldas passam a opcionais |
| 2 a 5 anos | Saúde, rotinas, marcos | Desfralde, sono noturno, curvas da OMS até aos 5 anos, vacinas de reforço, alergias, creche | Reserva de leite, tempo de bruços |
| 6 a 10 anos | Saúde e escola | Curvas da OMS 5 a 19 anos (altura e IMC), consultas, dentista, visão, medicação pontual, atividades | Registo diário |
| 11 a 15 anos | Boletim de saúde | Histórico de vacinas e doenças, crescimento, documento exportável; o próprio jovem pode ter acesso só de leitura | |

### O que isto exige
- Curvas de crescimento por idade e sexo: OMS 0 a 5 anos e referência OMS 2007 dos 5 aos 19.
- Módulos que se ligam e desligam sozinhos pela idade, com sugestão e sem obrigar.
- Guia interno por fase, com revisão clínica de cada fase.
- Armazenamento por ano em vez de por mês a partir dos 2 anos, e arquivo dos registos diários antigos em resumos.
- Privacidade: a partir de certa idade, a criança tem direito a opinar sobre os próprios dados. Convém prever exportação e eliminação fáceis.

### Ordem sugerida
1. 6 a 24 meses, porque é o que a primeira família vai precisar a seguir.
2. Boletim de saúde exportável (vacinas, crescimento, doenças), útil em todas as idades.
3. Restantes fases.

## Dos 6 aos 24 meses: estado

Feito (versão de testes): idade em meses e anos, intervalos de sono da OMS até aos 4 anos, doze marcos novos (sentar, gatinhar, primeiro dente, primeiros passos, primeiras palavras), sugestão para ligar os sólidos, tempo de bruços deixa de ser sugerido depois dos 9 meses.

Por fazer:
- Curvas de crescimento da OMS dos 7 aos 24 meses (rapazes e raparigas, três medidas). Os valores têm de ser copiados das tabelas oficiais e conferidos, não escritos de memória.
- Guia interno por fase (6 a 9, 9 a 12, 12 a 18 e 18 a 24 meses), com fontes e nas quatro línguas.
- Registo de refeições sólidas mais completo (alimentos novos, reações, lista de alergénios introduzidos).
- Consultas e vacinas depois dos 6 meses, por país.
- Ecrã inicial adaptado: menos peso para fraldas e mamadas, mais para refeições, sono e marcos.
