# Caça aos erros na 104

23/12/2026. Só local, com o servidor imitado. Não testado em telemóvel real.

Comando: `CACA_RITMO=2 node tests/assistente/caca/caca.js web-beta <semente> 30`. São 30 dias simulados, com dois bebés e dois telemóveis, falhas de rede, telemóvel cheio, mortes a meio de gravar e a mudança da hora.

| Semente | Primeira execução | O que era | Depois |
|---|---|---|---|
| 41 e 42 | 8 diferenças em cada | Defeito da app: a lista somava duas vezes sonos sobrepostos | Sem diferenças |
| 43 | 5 diferenças | Defeito do ensaio: um telemóvel apagou e anulou sem rede, e o outro apagou sem saber. São mudanças ao mesmo tempo, e o registo pode ficar | As 5 desapareceram (`5f433de`) |
| 43, outra vez | 1 diferença | Defeito do ensaio: com o telemóvel cheio, trocar de bebé mostrou «Armazenamento cheio: exporta os dados», e o ensaio só conhecia «O telemóvel está sem espaço» | Aceita os dois avisos; sem aviso, continua a falhar |
| 43 e 44 | Com o ensaio corrigido, sobre o código da app de `5f433de` | | Sem diferenças nas duas |

## Sementes novas, com o assistente já junto

Sementes 61 e 62 sobre `4b30abf`: sem diferenças nas duas. Saídas em `e-saidas/caca104f-61.txt` e `e-saidas/caca104f-62.txt`. Depois deste commit só mudaram o que se faz com a resposta em mãos livres (`7202cb2`) e a forma de medir o tempo num ensaio (`625ed8a`).
