# Parte 1: voz, pares de valores e estabilidade dos APK

Versão 97 · 7 de dezembro de 2026 · código no commit `092320a` (ramo `ccr-19acc4e3-t9x3ul`). Todos os números vêm de comandos corridos neste ciclo sobre esse commit, com a saída guardada nesta pasta.

## O que piorou (primeiro)

Comparado com a versão 96 (live atual):

- **Horas a amarelo nas conversas longas:** de 18 729 para 25 496 (mais 36 %). É o preço de ter menos horas erradas sem aviso (de 558 para 333).
- **Conversas certas do princípio ao fim:** baixaram em pt (67,7 % → 67,3 %), en (51,5 % → 51,0 %) e es (57,0 % → 56,6 %). Subiram em fr (51,8 % → 52,8 %) e ficaram iguais em pt-BR (65,5 %). Uma conversa com uma hora a amarelo não conta como certa.
- **"A mais com a hora a amarelo":** de 243 para 264. Estes registos aparecem destacados.

Comparado com a primeira versão 97 (commit `9e02e71`, a que o revisor viu), as correções seguintes pioraram ligeiramente:

- valores trocados sem destaque: de 355 para 360 (es mais 2, fr mais 4, pt-BR menos 1);
- horas erradas sem amarelo: de 332 para 333;
- horas a amarelo: de 25 459 para 25 496;
- conversas certas em en (51,3 % → 51,0 %), es (56,8 % → 56,6 %) e pt-BR (65,6 % → 65,5 %).

## O que mudou

1. **Pares de valores** (`web-beta/ledger.js`: `lgSlots`, `lgSideMins`, `valSplit`). Cada valor fica com o atributo mais próximo:
   - minutos por lado da mama;
   - dois leites com as quantidades;
   - duas temperaturas, doses ou cores de cocó com as suas horas;
   - dois medicamentos diferentes, cada um com o seu nome, dose e hora;
   - dois sólidos com gramas;
   - bomba por lado.

   Um número sem unidade herda a unidade da parte anterior só quando tem algo seu, um lado ou um tipo de leite.
2. **Sólidos com gramas.** A app não guardava a quantidade de um sólido. Passa a guardá-la (campo novo e opcional `g`, "Quantidade (g)" no formulário, nas 4 línguas). Os dados antigos não mudam.
3. **Dúvidas a amarelo, nunca escolhidas em silêncio:**
   - a hora seguida de uma quantidade dita por extenso («às nove e quarenta e quatro ml», «at nine forty four ml», «à neuf heures quarante-quatre ml») pode ser 4 ml às 9:40 ou 44 ml às 9:00: a quantidade e a hora ficam a amarelo;
   - «pelas 10 e trinta e dois vírgula cinco ml» lê-se 10:30 e 2,5 ml (não existem minutos com décimas), também a amarelo;
   - duas horas da mesma frase em ordem impossível («febre de 38,5 às 8 e 37,9 às 11» dito às 20:00): as duas a amarelo;
   - «around ten ten» (10:10 ou «ten» repetido): a hora a amarelo.
4. **Reparador de voz** (`vozfix.js`, `nlu.js`):
   - «2,5 mil», «2,5 genre mil», «quarante-sept mil» passam a ml; «sete m m l» também;
   - um «e» ou uma hesitação entre o número e a unidade sai («200 e g», «40 e g»);
   - «gramos» já não vira «grados»;
   - «às 13h e trinta e nove graus» já não lê 13:30 (as dezenas antes de unidades e de uma unidade de medida não são minutos);
   - «twenty and thirty» já não é 50; em francês, «vingt et deux» não é 22 (só «vingt et un» e «soixante et onze»);
   - «e trinta e trinta e oito»: o primeiro «trinta» são os minutos, não uma repetição; «y cinco y cinco ml» também não;
   - hesitações coladas («néàs», «erat», «onzeahn», «ummil», «benhum») e dentro de números («vinte tipo e uma») saem;
   - «o sea» depois de «y», de uma preposição, entre um número e a unidade, ou quando outra coisa começou pelo meio, é enchimento e não correção;
   - «mama da mama» já não vira «mamada mama».
5. **Frases:**
   - «graus» depois de um número é a unidade, não uma ação nova;
   - a segunda parte com um medicamento seu não herda o nome do primeiro;
   - am, pm, «horas», «há» não entram no nome do medicamento.
6. **Conversas longas:**
   - uma hora herdada de outra ação passa sempre a amarelo;
   - uma hora no fim de uma ação, logo antes de uma pausa e de outra ação sem hora (ou no início, depois de uma ação sem hora), passa a amarelo nas duas;
   - «há 10 horas ou mais» passa a amarelo;
   - «agora» conta como hora dita.
7. **APK** (`apk.yml`, `apk-beta.yml`, `docs/live/apk.yml`):
   - cache do Gradle;
   - até 5 tentativas com espera crescente (60, 120, 180, 240 s) quando o erro é de rede (429, 5xx, ligação cortada), no npm e no Gradle;
   - um erro de compilação falha logo e o registo aparece sempre (corrigido depois do revisor: a primeira versão não funcionava com `bash -e`);
   - repetições do próprio Gradle (`org.gradle.internal.repository.max.retries=8`);
   - 5 tentativas na instalação do Playwright.

## Testes novos e reforçados

- `tests/voz/pares.js`:
  - pares de 7 tipos, 140 frases por língua e semente;
  - **duas sementes** no trabalho bloqueante (2026, usada a escrever o código, e 2033);
  - metade das doses com **dois medicamentos diferentes**;
  - as **gramas dos sólidos verificadas**;
  - novo gerador `ambiguas`: hora seguida de dezenas e unidades com ml, com o sentido sorteado (4 ml às 9:40 ou 44 ml às 9:00), 40 frases por língua e semente, nos 3 níveis de ruído.
- `tests/voz/avaliar.js`:
  - verifica os minutos de cada lado (`lm`, `rm`) e as gramas (`g`) quando a frase os diz;
  - **o nome de outro medicamento junto ao certo** («Brufen Ben-u-ron» em vez de «Ben-u-ron») passa a contar como erro. Antes, um nome que contivesse o certo passava.
  - Acrescenta verificações e não retira nenhuma.
- `tests/voz/correr.js`:
  - opção `--pares-sementes` para corridas seladas;
  - o critério dos pares com ruído e das frases ambíguas passa a contar também «fora dos limites» e «com erro», como pediu o revisor.

## Critério alterado (explicação)

- **Antes:** não havia pares nem frases ambíguas.
- **Agora:**
  - pares sem ruído (`pares-0`): 100 % de frases perfeitas;
  - pares com ruído leve e forte (`pares-1`, `pares-2`) e todas as frases ambíguas (`ambiguas-0/1/2`): zero perdidos, zero a mais, zero inventados, zero valores trocados sem aviso, zero horas erradas sem aviso, zero fora dos limites e zero erros.
- **Porquê:**
  - com ruído forte há frases que são mesmo ambíguas, e o certo é perguntar ou mostrar a amarelo;
  - nas frases ambíguas, metade tem o sentido que a app não escolhe. Exigir 100 % de frases perfeitas seria pedir à app que adivinhasse; o que se exige é que nunca escolha em silêncio.

Nenhum resultado esperado de um teste antigo foi alterado. Uma verificação falhou durante o trabalho (`conversa.test.js`, «resumo no topo»), porque «agora» não contava como hora dita. Corrigi a app e não o teste.

## Resultados (testado aqui, simulado, commit `092320a`)

| Comando | Resultado | Saída |
|---|---|---|
| `node tests/voz/correr.js --essencial` | exit 0, **Tudo a zero**: gerador com 20 000 frases por língua e nível; regressão, guião, repetidas, pares e frases ambíguas com as sementes 2026 e 2033 | `p1-voz-essencial.md` |
| `node tests/voz/correr.js --essencial --n 300 --pares-sementes 4242,777,5150,8080` | exit 0, **Tudo a zero** (sementes já vistas: as falhas delas foram corrigidas, ver abaixo) | `p1-pares-sementes-vistas.md` |
| `node tests/voz/correr.js --essencial --n 300 --pares-sementes 31337,60606` (**selada**, corrida uma vez) | **exit 1**: ver «Corridas seladas» | `p1-pares-selado-3-31337-60606.md` |
| `node tests/voz/conversas.js --n 2000` | exit 0, todos os invariantes que bloqueiam cumpridos | `p1-conversas-depois.md` |
| os 26 `tests/assistente/*.test.js` (fora o `dados-live`) e `tests/voz/ponta-a-ponta.test.js` | todos exit 0 (`conversa.test.js` 50/50) | `p1-testes-antigos-saida.txt` |
| `dados-live.test.js` com o live 96 (42fba0d) e o live 95 (ddafda2) | 7/7 e 7/7, nada perdido | `p1-testes-antigos-saida.txt` |

### Corridas seladas (sementes que nunca tinham sido usadas)

Cada corrida usou duas sementes novas com 280 pares e 80 frases ambíguas por língua e nível de ruído.

| Corrida | Commit | Sementes | Frases com falha | Sem ruído | Saída |
|---|---|---|---|---|---|
| 1 | `ff69f62` | 4242, 777 | 5 | 0 | `p1-pares-selado-1-4242-777.md` |
| 2 | `8ec36e5` | 5150, 8080 | 11 | 1 (pares-0 pt) | `p1-pares-selado-2-5150-8080.md` |
| 3 | `092320a` | 31337, 60606 | 4 | 0 | `p1-pares-selado-3-31337-60606.md` |

Depois de cada corrida selada corrigi as causas gerais (nunca a frase), e por isso as sementes 4242, 777, 5150 e 8080 passaram a «vistas». A corrida 3 foi a última e fica como está, sem mais afinações. As 4 frases que falham, todas com ruído:

- `pares-1` pt-BR: «dei-lhe seis ml de dipirona as quatorze:quarenta e tres ml de ibuprofeno as 3 e 40»: nome «Dipirona ibuprofeno» e a segunda dose perdida.
- `pares-2` fr: «je lui ai donne quatre-vingt-dix mil de lait artificiel et cinquante m l de de lait maternel»: o primeiro biberão perdido.
- `pares-2` pt-BR: «tinha febre de 36,5 hum as 16 horas e trinta trinta e sete virgula umas hum 6»: 37 em vez de 37,1 sem aviso (o «umas» do ruído come o decimal).
- `pares-2` pt: «tirei trinta mil é da tipo mama direita e 80 da esquerda»: lida como mamada em vez de extração.

## Conversas longas (2000 por língua, 5 línguas; o mesmo teste nas três versões)

| | 96 | 97 (primeira, `9e02e71`) | 97 (final, `092320a`) |
|---|---|---|---|
| Registos perdidos | 138 | 133 | 133 |
| A mais sem destaque | 98 | 82 | 82 |
| A mais a amarelo («Pode ser o mesmo registo») | 1198 | 1209 | 1202 |
| A mais com a hora a amarelo | 243 | 265 | 264 |
| Inventados | 0 | 0 | 0 |
| Valores trocados sem destaque | 418 | 355 | 360 |
| Hora errada sem amarelo | 558 | 332 | 333 |
| Horas a amarelo | 18 729 | 25 459 | 25 496 (mais 36 % que a 96) |

Saídas: `p1-conversas-antes.md` (96) e `p1-conversas-depois.md` (final).

**O ponto 5 da Parte 1 não está cumprido.** Perdidos, trocados sem aviso e horas erradas sem aviso não chegaram a zero, por isso as conversas longas continuam a não bloquear o voz-essencial. Tentei manter os dois registos sempre que dois pedaços do mesmo tipo se juntam, mas os perdidos não mudaram (39 → 38 em 600 conversas) e reverti a mudança. Os perdidos que restam são sobretudo palavras repetidas pelo reconhecedor («fralda fralda», «vomitou vomitou»), que tanto podem ser uma ação dita duas vezes como duas ações.

## Erros introduzidos de propósito (numa cópia)

O script está em `p1-erros-de-proposito.py` e a saída em `p1-erros-de-proposito-saida.txt`. Cada erro foi corrido com `node tests/voz/correr.js --essencial --n 300` sobre o commit `092320a`. Os 5 pedidos mais 3 acrescentados depois da primeira verificação independente.

| Erro | O que faz | Apanhado? |
|---|---|---|
| 1 | troca os minutos dos dois lados | sim (exit 1): pares-0 com 242 a 246 de 280 por língua, 76 trocados sem aviso em pt-1 |
| 2 | desliga a separação dos pares | sim (exit 1): pares-0 com 42 a 55 de 280, 156 perdidos em pt-1 |
| 3 | o número sem unidade deixa de herdar a unidade | sim (exit 1): pares-0 com 233 a 244 de 280, 36 perdidos em pt-1 |
| 4 | a mama volta a contar como mamada na bomba | sim (exit 1) em pt, pt-BR, es e fr; em inglês as frases de bomba usam «left side», não «breast» |
| 5 | «gramos» volta a ser lido como «grados» | sim (exit 1): pares-0 es 260/280, 3 a mais e 3 trocados em es-1 e es-2 |
| 6 | a segunda dose volta a herdar o nome do primeiro medicamento | sim (exit 1): pares-0 com 268 a 273 de 280, 7 a 12 trocados sem aviso |
| 7 | tira o amarelo das leituras ambíguas de hora e quantidade | sim (exit 1): ambiguas-0 com 35 a 40 valores trocados e as mesmas horas erradas sem aviso por língua |
| 8 | «graus» depois de um número volta a abrir uma ação nova | sim (exit 1), mas por pouco: 1 a 2 temperaturas perdidas por língua em pt, pt-BR e fr |

O erro 6 não teria sido apanhado pelo avaliador antigo (um nome que contém o certo passava). O teste foi reforçado antes de correr os erros. O erro 7 não teria sido apanhado sem o gerador de frases ambíguas, que foi escrito para isso.

## Verificação independente

- Primeira (commit `9e02e71`): `p1-verificacao-independente-1.md`, sem edições. Encontrou:
  - as tentativas dos workflows não funcionavam com `bash -e`;
  - uma dose 13 vezes maior sem aviso;
  - temperaturas em pares perdidas com outra semente;
  - nomes de medicamentos misturados;
  - uma ordem de horas impossível sem aviso.

  Todas foram corrigidas, como descrito acima.
- Segunda (commit final): `p1-verificacao-independente-2.md`, sem edições.

## Testado no GitHub

Os links das execuções estão no ESTADO-VOZ.md e na mensagem final, depois da publicação.

## Não testado num telemóvel real

Nada desta parte foi confirmado num Pixel.
