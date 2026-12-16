<!-- Saída copiada sem edições do registo da execução https://github.com/lewaluigi/app-afonso/actions/runs/49696524081 (workflow «Diagnóstico do servidor real», a exigir o esquema 2; 16 de dezembro de 2026, app 101, commit a06a9d2). Testado no GitHub; não testado num telemóvel real. -->
# Diagnóstico do servidor contra o Supabase real

Data: 2026-12-16T01:52:57.037Z · app 101 · commit a06a9d2a477273b53389384ecded43b9437271e9 · execução https://github.com/lewaluigi/app-afonso/actions/runs/49696524081

Comando: `node tests/servidor/diagnostico-real.js http://127.0.0.1:8801/ saida/testes`

## O que a app mostrou

- Ligação: ✓ O servidor responde.
- Esquema: ✓ Versão 2 (esta app espera a 1).
- Sincronização da família: ✓ Pronto.
- Recuperação com nome e frase: ✓ Pronto.
- Recuperação com Google: ✓ Pronto.
- Ligação para o pediatra: ✓ Pronto.
- A app continua a funcionar neste telemóvel: os registos ficam guardados aqui e o que precisa do servidor volta quando ele estiver pronto.

## Texto de «Copiar diagnóstico»

```
Diagnóstico do servidor · 2026-12-16T01:52:56.670Z
App 101 · esquema esperado 1
ok Ligação: O servidor responde.
ok Esquema: Versão 2 (esta app espera a 1).
ok Sincronização da família: Pronto.
ok Recuperação com nome e frase: Pronto.
ok Recuperação com Google: Pronto.
ok Ligação para o pediatra: Pronto.
Funções: fam_create, fam_delete, gaccount_del, gvault_del, gvault_get, gvault_put, rec_pull, rec_push, share_del, share_get, share_put, vault_del, vault_get, vault_put
Recusadas: 
```

Pedidos ao servidor: schema_version · pedidos cortados: nenhum · erros na página: nenhum

**Resultado: tudo pronto (4 funcionalidades com «Pronto.», esquema na versão 2).**

# Diagnóstico do servidor contra o Supabase real

Data: 2026-12-16T01:53:02.083Z · app 101 · commit a06a9d2a477273b53389384ecded43b9437271e9 · execução https://github.com/lewaluigi/app-afonso/actions/runs/49696524081

Comando: `node tests/servidor/diagnostico-real.js http://127.0.0.1:8802/ saida/live`

## O que a app mostrou

- Ligação: ✓ O servidor responde.
- Esquema: ✓ Versão 2 (esta app espera a 1).
- Sincronização da família: ✓ Pronto.
- Recuperação com nome e frase: ✓ Pronto.
- Recuperação com Google: ✓ Pronto.
- Ligação para o pediatra: ✓ Pronto.
- A app continua a funcionar neste telemóvel: os registos ficam guardados aqui e o que precisa do servidor volta quando ele estiver pronto.

## Texto de «Copiar diagnóstico»

```
Diagnóstico do servidor · 2026-12-16T01:53:01.737Z
App 101 · esquema esperado 1
ok Ligação: O servidor responde.
ok Esquema: Versão 2 (esta app espera a 1).
ok Sincronização da família: Pronto.
ok Recuperação com nome e frase: Pronto.
ok Recuperação com Google: Pronto.
ok Ligação para o pediatra: Pronto.
Funções: fam_create, fam_delete, gaccount_del, gvault_del, gvault_get, gvault_put, rec_pull, rec_push, share_del, share_get, share_put, vault_del, vault_get, vault_put
Recusadas: 
```

Pedidos ao servidor: schema_version · pedidos cortados: nenhum · erros na página: nenhum

**Resultado: tudo pronto (4 funcionalidades com «Pronto.», esquema na versão 2).**

