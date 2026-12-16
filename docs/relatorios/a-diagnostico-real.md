<!-- Saída copiada sem edições do registo da execução https://github.com/lewaluigi/app-afonso/actions/runs/49691936711 (workflow «Diagnóstico do servidor real», 16 de dezembro de 2026, versão 101, commit 15c7d67). Testado no GitHub; não testado num telemóvel real. -->
# Diagnóstico do servidor contra o Supabase real

Data: 2026-12-16T01:21:33.748Z · app 101 · commit 15c7d67fb67c15be78b4b2e125dac37eccca255b · execução https://github.com/lewaluigi/app-afonso/actions/runs/49691936711

Comando: `node tests/servidor/diagnostico-real.js http://127.0.0.1:8801/ saida/testes`

## O que a app mostrou

- Ligação: ✓ O servidor responde.
- Esquema: ✓ Versão 1 (esta app espera a 1).
- Sincronização da família: ✓ Pronto.
- Recuperação com nome e frase: ✓ Pronto.
- Recuperação com Google: ✓ Pronto.
- Ligação para o pediatra: ✓ Pronto.
- A app continua a funcionar neste telemóvel: os registos ficam guardados aqui e o que precisa do servidor volta quando ele estiver pronto.

## Texto de «Copiar diagnóstico»

```
Diagnóstico do servidor · 2026-12-16T01:21:33.404Z
App 101 · esquema esperado 1
ok Ligação: O servidor responde.
ok Esquema: Versão 1 (esta app espera a 1).
ok Sincronização da família: Pronto.
ok Recuperação com nome e frase: Pronto.
ok Recuperação com Google: Pronto.
ok Ligação para o pediatra: Pronto.
Funções: fam_create, fam_delete, gvault_del, gvault_get, gvault_put, rec_pull, rec_push, share_del, share_get, share_put, vault_del, vault_get, vault_put
Recusadas: 
```

Pedidos ao servidor: schema_version · pedidos cortados: nenhum · erros na página: nenhum

**Resultado: tudo pronto (4 funcionalidades com «Pronto.», esquema na versão 1).**

# Diagnóstico do servidor contra o Supabase real

Data: 2026-12-16T01:21:38.597Z · app 101 · commit 15c7d67fb67c15be78b4b2e125dac37eccca255b · execução https://github.com/lewaluigi/app-afonso/actions/runs/49691936711

Comando: `node tests/servidor/diagnostico-real.js http://127.0.0.1:8802/ saida/live`

## O que a app mostrou

- Ligação: ✓ O servidor responde.
- Esquema: ✓ Versão 1 (esta app espera a 1).
- Sincronização da família: ✓ Pronto.
- Recuperação com nome e frase: ✓ Pronto.
- Recuperação com Google: ✓ Pronto.
- Ligação para o pediatra: ✓ Pronto.
- A app continua a funcionar neste telemóvel: os registos ficam guardados aqui e o que precisa do servidor volta quando ele estiver pronto.

## Texto de «Copiar diagnóstico»

```
Diagnóstico do servidor · 2026-12-16T01:21:38.254Z
App 101 · esquema esperado 1
ok Ligação: O servidor responde.
ok Esquema: Versão 1 (esta app espera a 1).
ok Sincronização da família: Pronto.
ok Recuperação com nome e frase: Pronto.
ok Recuperação com Google: Pronto.
ok Ligação para o pediatra: Pronto.
Funções: fam_create, fam_delete, gvault_del, gvault_get, gvault_put, rec_pull, rec_push, share_del, share_get, share_put, vault_del, vault_get, vault_put
Recusadas: 
```

Pedidos ao servidor: schema_version · pedidos cortados: nenhum · erros na página: nenhum

**Resultado: tudo pronto (4 funcionalidades com «Pronto.», esquema na versão 1).**

with:
  name: diagnostico-real
  path: saida/
  retention-days: 30
  if-no-files-found: warn
  compression-level: 6
  overwrite: false
  include-hidden-files: false
  archive: true
env:
  TZ: Europe/Lisbon
With the provided path, there will be 4 files uploaded
Artifact name is valid!
Root directory input is valid!
Uploading artifact: diagnostico-real.zip
Beginning upload of artifact content to blob storage
Uploaded bytes 171907
Finished uploading artifact content to blob storage!
SHA256 digest of uploaded artifact is c98042ef568c7d2e7832b2ef4c573ad5062f11f321aa0124702473b9cde41a21
Finalizing artifact upload
Artifact diagnostico-real successfully finalized. Artifact ID 16951785216
Artifact diagnostico-real has been successfully uploaded! Final size is 171907 bytes. Artifact ID is 16951785216
Artifact download URL: https://github.com/lewaluigi/app-afonso/actions/runs/49691936711/artifacts/16951785216
Post job cleanup.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/86ceec9f-5123-462c-a647-d51fb8d9166d' before making global git config changes
Adding repository directory to the temporary git global config as a safe directory
[command]/usr/bin/git config --global --add safe.directory /home/runner/work/app-afonso/app-afonso
Removing SSH command configuration
[command]/usr/bin/git config --local --name-only --get-regexp core\.sshCommand
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'core\.sshCommand' && git config --local --unset-all 'core.sshCommand' || :"
Removing HTTP extra header
[command]/usr/bin/git config --local --name-only --get-regexp http\.https\:\/\/github\.com\/\.extraheader
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'http\.https\:\/\/github\.com\/\.extraheader' && git config --local --unset-all 'http.https://github.com/.extraheader' || :"
Removing includeIf entries pointing to credentials config files
[command]/usr/bin/git config --local --name-only --get-regexp ^includeIf\.gitdir:
includeif.gitdir:/home/runner/work/app-afonso/app-afonso/.git.path
includeif.gitdir:/home/runner/work/app-afonso/app-afonso/.git/worktrees/*.path
includeif.gitdir:/github/workspace/.git.path
includeif.gitdir:/github/workspace/.git/worktrees/*.path
[command]/usr/bin/git config --local --get-all includeif.gitdir:/home/runner/work/app-afonso/app-afonso/.git.path
/home/runner/work/_temp/git-credentials-acf70086-cc1a-49a8-833a-18c4a5af5218.config
[command]/usr/bin/git config --local --unset includeif.gitdir:/home/runner/work/app-afonso/app-afonso/.git.path \/home\/runner\/work\/_temp\/git\-credentials\-acf70086\-cc1a\-49a8\-833a\-18c4a5af5218\.config
[command]/usr/bin/git config --local --get-all includeif.gitdir:/home/runner/work/app-afonso/app-afonso/.git/worktrees/*.path
/home/runner/work/_temp/git-credentials-acf70086-cc1a-49a8-833a-18c4a5af5218.config
[command]/usr/bin/git config --local --unset includeif.gitdir:/home/runner/work/app-afonso/app-afonso/.git/worktrees/*.path \/home\/runner\/work\/_temp\/git\-credentials\-acf70086\-cc1a\-49a8\-833a\-18c4a5af5218\.config
[command]/usr/bin/git config --local --get-all includeif.gitdir:/github/workspace/.git.path
/github/runner_temp/git-credentials-acf70086-cc1a-49a8-833a-18c4a5af5218.config
[command]/usr/bin/git config --local --unset includeif.gitdir:/github/workspace/.git.path \/github\/runner_temp\/git\-credentials\-acf70086\-cc1a\-49a8\-833a\-18c4a5af5218\.config
[command]/usr/bin/git config --local --get-all includeif.gitdir:/github/workspace/.git/worktrees/*.path
/github/runner_temp/git-credentials-acf70086-cc1a-49a8-833a-18c4a5af5218.config
[command]/usr/bin/git config --local --unset includeif.gitdir:/github/workspace/.git/worktrees/*.path \/github\/runner_temp\/git\-credentials\-acf70086\-cc1a\-49a8\-833a\-18c4a5af5218\.config
[command]/usr/bin/git submodule foreach --recursive git config --local --show-origin --name-only --get-regexp remote.origin.url
Removing credentials config '/home/runner/work/_temp/git-credentials-acf70086-cc1a-49a8-833a-18c4a5af5218.config'
