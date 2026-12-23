# Quarta leitura da 103: correções do R1 e do R2

Commit verificado: 98a11a56d84bea0c327500fc1ad43ebf31fddf3e, em clone limpo. Só mudou `web-beta/salvar.js`. Tudo correu no Chromium desta máquina, com servidores simulados em 127.0.0.1. Não alterei a app e não fiz commits nem push.

**Resultado:** R1 e R2 estão corrigidos. Não encontrei regressões nem outro caminho que misture bebés sem perguntar.

Os comandos correm em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/v6`, com `export NODE_PATH=/opt/node-tools/node_modules`.

## 1. Guiões repetidos

| Guião | Resultado |
|---|---|
| R1 caso A: `node achados/v5a.js vazio_dois_no_lugar` | Voltam 41 registos da Eva e 0 da Bia. A Bia aparece em «Outros bebés». Antes entravam 60 da Bia. |
| R1 caso B: `node achados/v5b.js` | 2/2. O Sol volta com 33 registos e 0 do Rui. Remover e reabrir mantém os dois separados. |
| R2: `node achados/v5a.js dois_lugares` | Reaberto da cópia mais antiga, faltam 0 registos e nenhum está mudado. |
| Resto de `v5a.js` | 24/25 no total. Falha só o R3, que o relatório já declara por resolver: propõe a mais e não se perde nada. |
| `node achados/perde_novos.js` | 1/1: apagados vivos 0, correções perdidas 0, novos em falta 0 |
| `node achados/ressuscita.js` | 2/2: os 5 apagados continuam apagados |

## 2. Procura de regressões (`node achados/v6a.js`)

**A app continua a propor o que propunha:**
- **Sem nome nem data:** depois de uma perda, volta tudo.
- **Sem nome, com dois começos:** volta um. O outro continua oferecido, também depois de reabrir, e abre inteiro como outro bebé.
- **Nome e data corrigidos entre cópias:** há uma só proposta, que junta as duas cópias e fica com o perfil corrigido.
- **Marca do bebé perdida e perfil corrigido outra vez:** volta tudo.
- **Mesmo nome e data, com duas marcas:** volta tudo junto.
- **Só o perfil preenchido:** se for a mesma Bia, volta tudo. Se for a Eva, a Bia é oferecida como outro bebé e não entra no perfil dela.

**Não há mistura por outros caminhos:**
- **Lista de Recuperar dados:** com duas gémeas da mesma data no mesmo lugar, escolher a Bia traz só a Bia, com o nome dela. A Eva é oferecida à parte e volta inteira.
- **Ficheiro:** importar o da Eva num telemóvel vazio, com cópias das duas, traz só a Eva. Escolher depois a Bia na lista faz a app perguntar primeiro.
- **Reabrir com cópias de dois lugares,** com um mês perdido no segundo e outro bebé pelo meio: volta tudo dos dois lugares e nada do outro bebé, a começar por qualquer das pontas.

**Mudança de comportamento, sem perda:** um bebé sem nome nem data que recomeçou e perdeu tudo duas vezes passa a ser oferecido como dois bebés. A app não tem como saber que é o mesmo, e separar é a escolha segura.

Na primeira corrida, a cena dos dois lugares parou a meio por erro do meu guião: procurava cópias que a app já tinha juntado noutra. Corrigi o guião e passou.

## 3. Sequências ao acaso e ensaios do repositório

- **acaso.js:** 22 sementes novas (1100 a 1121), 990 verificações, sem falhas. Comando: `node achados/acaso.js todas 1100 22 45`.
- **Ensaios do repositório:** juntar 34/34, perdas 52/52, salvar 101/101.
- **Erros de propósito D57 e D58,** que desfazem o R1 e o R2: 2 de 2 apanhados.

## 4. O que não ensaiei

- Telemóvel real, emulador, APK completo e servidores verdadeiros.
- O «Verificar tudo» inteiro não correu aqui. Convém estar verde no commit que for publicado.
- Ficam por resolver, já declarados no relatório: o R3, e a app que não abre se for morta no primeiro pedido da recomposição e ficar sem rede. Nenhum perde registos.

**Veredito: Pode ser publicada no live, porque a mistura de bebés que a impedia está corrigida e ensaiada, e não encontrei regressões nem perdas de dados nesta mudança.**
