# Parte 1: voz, pares de valores e estabilidade dos APK

Versão 97 · 7 de dezembro de 2026 · código no commit 9e02e71 (ramo `ccr-19acc4e3-t9x3ul`) · todos os números vêm de comandos corridos neste ciclo, com a saída guardada nesta pasta.

## O que piorou (primeiro)

- **Horas a amarelo nas conversas longas:** de 18 729 para 25 459 (mais 36 %). É o preço de ter menos horas erradas sem aviso (de 558 para 332).
- **Conversas certas do princípio ao fim:** baixaram ligeiramente em pt (67,7 % → 67,3 %), en (51,5 % → 51,3 %) e es (57,0 % → 56,8 %). Subiram em pt-BR e fr. Uma conversa com uma hora a amarelo não conta como certa.
- **"A mais com a hora a amarelo":** de 243 para 265. Estes registos aparecem destacados.

## O que mudou

1. **Pares de valores** (`web-beta/ledger.js`: `lgSlots`, `lgSideMins`, `valSplit`). Cada valor fica com o atributo mais próximo:
   - minutos por lado da mama;
   - dois leites com as quantidades;
   - duas temperaturas, doses ou cores de cocó com as suas horas;
   - dois sólidos com gramas;
   - bomba por lado.

   Um número sem unidade herda a unidade da parte anterior só quando tem algo seu, um lado ou um tipo de leite.
2. **Reparador de voz** (`vozfix.js`, `nlu.js`):
   - "2,5 mil" passa a ml;
   - um enchimento ou um "e" entre o número e a unidade sai ("200 e g");
   - "gramos" já não vira "grados";
   - "17:quinze e 5 ml" e "14h e dois ml" já não comem o "e" nem a quantidade;
   - "às nove e quarenta e quatro ml" passa a ler-se 9:40 e 4 ml;
   - "o sea" depois de "y" ou entre um valor e uma hora é enchimento, não correção;
   - "es e querda" volta a ser "esquerda".
3. **Bomba com "mama/peito/sein/pecho" e um lado:** com a bomba, a mama é só o lado.
4. **Conversas longas:**
   - uma hora herdada de outra ação passa sempre a amarelo;
   - uma hora no fim de uma ação, logo antes de uma pausa e de outra ação sem hora (ou no início, depois de uma ação sem hora), passa a amarelo nas duas;
   - "há 10 horas ou mais" passa a amarelo;
   - "agora" conta como hora dita.
5. **APK** (`apk.yml`, `apk-beta.yml`, `docs/live/apk.yml`):
   - cache do Gradle;
   - até 5 tentativas com espera crescente (60, 120, 180, 240 s) quando o erro é de rede (429, 5xx, ligação cortada), no npm e no Gradle;
   - um erro de compilação falha logo;
   - repetições do próprio Gradle (`org.gradle.internal.repository.max.retries=8`);
   - 5 tentativas na instalação do Playwright.

## Testes novos

- `tests/voz/pares.js`: gerador de pares com semente fixa (2026) e 7 tipos. São 140 frases por língua, 20 por tipo, nas 5 línguas e nos 3 níveis de ruído. Os valores, a ordem dos lados, os modelos e as horas são sorteados, não escritos à medida das regras.
- `tests/voz/avaliar.js`: verifica também os minutos de cada lado (`lm`, `rm`) quando a frase os diz. Acrescenta uma verificação e não retira nenhuma.

## Critério alterado (explicação)

- **Antes:** não havia pares.
- **Agora:**
  - sem ruído (`pares-0`), exige-se 100 % de frases perfeitas;
  - com ruído leve e forte (`pares-1`, `pares-2`), exige-se o que o voz-essencial já exige ao gerador: zero perdidos, zero a mais, zero inventados, zero valores trocados sem aviso e zero horas erradas sem aviso.
- **Porquê:** com ruído forte há frases que são mesmo ambíguas, e o certo é perguntar ou mostrar a amarelo. Exemplos: "as nove e quarenta e quatro ml" pode ser 9:44 ou 44 ml; "coco hum verdeha 15h".
- **Estado atual:** 4 frases em 4200 com ruído ficam a amarelo ou sem tipo de leite, sem nenhum erro contado.

Nenhum resultado esperado de um teste antigo foi alterado. Uma verificação falhou durante o trabalho (`conversa.test.js`, "resumo no topo"), porque "agora" não contava como hora dita. Corrigi a app e não o teste.

## Resultados (testado aqui, simulado)

| Comando | Resultado | Saída |
|---|---|---|
| `node tests/voz/correr.js --essencial` | exit 0, tudo a zero (gerador 20 000 frases por língua e nível, regressão, guião, repetidas, pares) | `p1-voz-essencial.md` |
| `node tests/voz/conversas.js --n 2000` (v96 e v97) | ver tabela abaixo | `p1-conversas-antes.md`, `p1-conversas-depois.md` |
| todos os `tests/assistente/*.test.js` e `tests/voz/ponta-a-ponta.test.js` | todos exit 0, salvo `conversa.test.js` 49/50 na primeira corrida (corrigido na app; depois 50/50) | `p1-testes-antigos-saida.txt`, `p1-finais-saida.txt` |
| `dados-live.test.js` com o live 96 (42fba0d) e o live 95 (ddafda2) | 7/7 e 7/7, nada perdido | `p1-finais-saida.txt` |

### Conversas longas (2000 por língua, 5 línguas; o mesmo teste nas duas versões)

| | 96 | 97 |
|---|---|---|
| Registos perdidos | 138 | 133 |
| A mais sem destaque | 98 | 82 |
| A mais a amarelo ("Pode ser o mesmo registo") | 1198 | 1209 |
| A mais com a hora a amarelo | 243 | 265 |
| Inventados | 0 | 0 |
| Valores trocados sem destaque | 418 | 355 |
| Hora errada sem amarelo | 558 | 332 |
| Horas a amarelo | 18 729 | 25 459 (mais 36 %) |

**O ponto 5 não está cumprido.** Perdidos, trocados sem aviso e horas erradas sem aviso não chegaram a zero, por isso as conversas longas continuam a não bloquear o voz-essencial. Tentei manter os dois registos sempre que dois pedaços do mesmo tipo se juntam, mas os perdidos não mudaram (39 → 38 em 600 conversas) e reverti a mudança. Os perdidos que restam são sobretudo palavras repetidas pelo reconhecedor ("fralda fralda", "vomitou vomitou"), que tanto podem ser uma ação dita duas vezes como duas ações.

## 5 erros introduzidos de propósito (numa cópia)

O script está em `p1-erros-de-proposito.py` e a saída em `p1-erros-de-proposito-saida.txt`. Cada erro foi corrido com `node tests/voz/correr.js --essencial --n 300`.

| Erro | O que faz | Apanhado? |
|---|---|---|
| 1 | troca os minutos dos dois lados | sim: pares-0 com 120 a 124 de 140 por língua, 32 trocados sem aviso em pt-1 |
| 2 | desliga a separação dos pares | sim: pares-0 com 25 a 34 de 140, 81 perdidos em pt-1 |
| 3 | o número sem unidade deixa de herdar a unidade | sim: pares-0 com 115 a 121 de 140, 25 perdidos em pt-1 |
| 4 | a mama volta a contar como mamada na bomba | sim em pt, pt-BR, es e fr (127 a 134 de 140); em inglês as frases de bomba usam "left side", não "breast" |
| 5 | "gramos" volta a ser lido como "grados" | sim: pares-0 es 129/140, 1 a mais e 1 trocado em es-1 e es-2 |

Nenhum dos 5 passou despercebido.

## Testado no GitHub

Os links das execuções estão no ESTADO-VOZ.md e na mensagem final, depois da publicação.

## Não testado num telemóvel real

Nada desta parte foi confirmado num Pixel.
