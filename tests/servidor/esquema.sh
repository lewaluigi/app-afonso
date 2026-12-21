#!/usr/bin/env bash
# Parte 4: supabase/schema.sql num Postgres local e descartável (nunca no Supabase real).
# Imita o que o Supabase já tem: os papéis anon e authenticated e a função auth.uid().
# Uso: tests/servidor/esquema.sh <pasta do socket> <porta>   (o servidor tem de estar a correr, com acesso "trust")
# Verifica: o ficheiro corre duas vezes sem erros (pode ser repetido); schema_version() diz v 2, as 14 funções e
# nenhuma recusada; com uma função apagada ou sem permissão, schema_version() mostra-o; anon não lê as tabelas.
set -u; H=$1; P=$2; D=$(cd "$(dirname "$0")/../.." && pwd); n=0; f=0
q() { psql -h "$H" -p "$P" -U postgres -d esquema_teste -v ON_ERROR_STOP=1 -Atq "$@"; }
ok() { n=$((n+1)); if [ "$1" = "$2" ]; then :; else f=$((f+1)); echo "  ✗ $3: esperado «$2», veio «$1»"; fi; }
PGOPTIONS="-c client_min_messages=warning" psql -h "$H" -p "$P" -U postgres -qc "drop database if exists esquema_teste" -c "create database esquema_teste" >/dev/null
q -c "do \$\$ begin if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin; end if; if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if; end \$\$;" \
  -c "create schema auth; create table auth.users (id uuid primary key, email text); create table auth.identities (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade); create function auth.uid() returns uuid language sql stable as \$\$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid \$\$; grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated; grant usage on schema public to anon, authenticated;"
q -f "$D/supabase/schema.sql" > /dev/null 2>&1; ok "$?" 0 "schema.sql corre na primeira vez"
q -f "$D/supabase/schema.sql" > /dev/null 2>&1; ok "$?" 0 "schema.sql corre outra vez (repetível)"
v=$(q -c "set role anon; select schema_version()")
ok "$(echo "$v" | python3 -c 'import json,sys; j=json.load(sys.stdin); print(j["v"], len(j["fns"]), len(j["denied"]))')" "2 14 0" "schema_version() como anon: $v"
ok "$(q -c "set role authenticated; select (schema_version()->>'v')")" 2 "schema_version() como authenticated"
# the app's own calls still work as anon
ok "$(q -c "set role anon; select fam_create(repeat('a',40), repeat('k',40)); select count(*) from rec_pull(repeat('a',40), 0)" | tail -1)" 0 "anon cria família e lê"
ok "$(q -c "set role anon; select rec_push(repeat('a',40), repeat('k',40), '[{\"id\":\"x1\",\"u\":5,\"d\":\"abc\"}]'::jsonb) > 0")" t "anon escreve com a chave"
ok "$(q -c "set role anon; select count(*) from fam" 2>&1 | grep -c 'permission denied')" 1 "anon não lê a tabela fam"
# what the diagnosis must show
q -c "drop function share_get(text)"
ok "$(q -c "set role anon; select (select string_agg(x, ',') from json_array_elements_text(schema_version()->'fns') x where x like 'share%')")" "share_del,share_put" "sem share_get: a lista mostra que falta"
q -c "revoke execute on function rec_push(text, text, jsonb) from anon"
ok "$(q -c "set role anon; select schema_version()->'denied'")" '["rec_push"]' "rec_push sem permissão para anon: aparece em denied"
q -f "$D/supabase/schema.sql" > /dev/null 2>&1
ok "$(q -c "set role anon; select (schema_version()->'fns')::text like '%share_get%', json_array_length(schema_version()->'denied')")" "t|0" "correr schema.sql outra vez repõe o que faltava"
# running it again keeps the data: the family and its record are still there (versão 101)
ok "$(q -c "set role anon; select count(*) from rec_pull(repeat('a',40), 0)")" 1 "correr schema.sql outra vez não apaga registos"
# a function with the same name but other arguments, or in another schema, is not the app's: it counts as missing (versão 101)
q -c "drop function share_get(text)" -c "create function share_get(p int) returns int language sql as 'select 1'" -c "grant execute on function share_get(int) to anon"
ok "$(q -c "set role anon; select (schema_version()->'fns')::text like '%share_get%'")" f "share_get(int) em vez de share_get(text): falta"
q -c "drop function share_get(int)" -c "create schema outro" -c "create function outro.share_get(p text) returns text language sql as 'select p'" -c "grant usage on schema outro to anon" -c "grant execute on function outro.share_get(text) to anon"
ok "$(q -c "set role anon; select (schema_version()->'fns')::text like '%share_get%'")" f "share_get noutro esquema: falta"
q -f "$D/supabase/schema.sql" > /dev/null 2>&1
ok "$(q -c "set role anon; select (schema_version()->'fns')::text like '%share_get%'")" t "correr schema.sql repõe share_get"
# ---------- versão 102 (esquema 2): what the app deletes on the server really goes, and only that ----------
U1=11111111-1111-1111-1111-111111111111; U2=22222222-2222-2222-2222-222222222222
as() { q -c "set request.jwt.claim.sub = '$1'; set role authenticated; $2"; }
q -c "insert into auth.users values ('$U1', 'mae@example.com'), ('$U2', 'pai@example.com'); insert into auth.identities (user_id) values ('$U1'), ('$U2')"
as $U1 "select gvault_put(repeat('x', 40))" >/dev/null; as $U2 "select gvault_put(repeat('y', 40))" >/dev/null
ok "$(as $U1 "select gvault_get()")" "$(printf 'x%.0s' $(seq 40))" "gvault: cada conta lê só o seu acesso"
ok "$(q -c "set role anon; select gaccount_del()" 2>&1 | grep -c 'permission denied')" 1 "gaccount_del: anon não pode chamar"
ok "$(q -c "set role authenticated; select gaccount_del()" 2>&1 | grep -c 'not_signed_in')" 1 "gaccount_del: sem sessão, recusa"
as $U1 "select gaccount_del()" >/dev/null
ok "$(q -c "select (select count(*) from auth.users where id = '$U1'), (select count(*) from gvault where uid = '$U1'), (select count(*) from auth.identities where user_id = '$U1')")" "0|0|0" "gaccount_del: apaga a conta, o acesso guardado e as identidades de quem chama"
ok "$(q -c "select (select count(*) from auth.users where id = '$U2'), (select count(*) from gvault where uid = '$U2')")" "1|1" "gaccount_del: a conta de outra pessoa fica intacta"
as $U2 "select gvault_del()" >/dev/null
ok "$(q -c "select (select count(*) from gvault where uid = '$U2'), (select count(*) from auth.users where id = '$U2')")" "0|1" "gvault_del: apaga só o acesso, a conta fica"
# the family: a wrong key deletes nothing; the right one takes the records with it
ok "$(q -c "set role anon; select fam_delete(repeat('a',40), repeat('z',40))" 2>&1 | grep -c forbidden)" 1 "fam_delete: chave errada, recusado"
ok "$(q -c "select (select count(*) from fam), (select count(*) from rec)")" "1|1" "fam_delete recusado: nada apagado"
q -c "set role anon; select fam_create(repeat('b',40), repeat('k',40)); select rec_push(repeat('b',40), repeat('k',40), '[{\"id\":\"y1\",\"u\":5,\"d\":\"abc\"}]'::jsonb)" >/dev/null
q -c "set role anon; select fam_delete(repeat('a',40), repeat('k',40))" >/dev/null 2>&1; ok "$?" 0 "fam_delete: com a chave certa, corre"
ok "$(q -c "select (select count(*) from fam where id = repeat('a',40)), (select count(*) from rec where fam = repeat('a',40))")" "0|0" "fam_delete: a família e os registos dela saem do servidor"
ok "$(q -c "select (select count(*) from fam where id = repeat('b',40)), (select count(*) from rec where fam = repeat('b',40))")" "1|1" "fam_delete: a outra família fica"
# the access with a name and a phrase
VID=$(printf 'c%.0s' $(seq 64))
q -c "set role anon; select vault_put('$VID', repeat('v', 40))" >/dev/null
ok "$(q -c "set role anon; select vault_get('$VID')")" "$(printf 'v%.0s' $(seq 40))" "vault: guarda e lê"
q -c "set role anon; select vault_del('$VID')" >/dev/null
ok "$(q -c "set role anon; select vault_get('$VID') is null")" t "vault_del: o acesso com nome e frase é apagado"
# the link for the paediatrician: read with the id, deleted only with its own key, gone after it expires
SID=$(printf 's%.0s' $(seq 24)); SDEL=$(printf 'd%.0s' $(seq 24))
q -c "set role anon; select share_put('$SID', repeat('r', 40), '$SDEL')" >/dev/null
ok "$(q -c "set role anon; select share_get('$SID')->>'blob'")" "$(printf 'r%.0s' $(seq 40))" "share: guarda e lê"
q -c "set role anon; select share_del('$SID', repeat('w', 24))" >/dev/null
ok "$(q -c "select count(*) from share where id = '$SID'")" 1 "share_del: com a chave errada não apaga"
q -c "update share set expires = now() - interval '1 minute' where id = '$SID'"
ok "$(q -c "set role anon; select share_get('$SID') is null")" t "share: expirada, já não é entregue"
ok "$(q -c "select count(*) from share where id = '$SID'")" 0 "share: a expirada é apagada quando alguém abre uma ligação"
q -c "set role anon; select share_put('$SID', repeat('r', 40), '$SDEL'); select share_del('$SID', '$SDEL')" >/dev/null
ok "$(q -c "select count(*) from share where id = '$SID'")" 0 "share_del: com a chave certa apaga"
# every function that runs with the owner's rights fixes its search_path (else a caller could put its own objects in front)
ok "$(q -c "select count(*) > 10, count(*) filter (where not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prosecdef")" "t|0" "todas as funções «security definer» fixam o search_path"
ok "$(q -c "select string_agg(p.proname, ',' order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and not p.prosecdef and p.proname not like 'schema_version'" )" "" "nenhuma função da app corre sem «security definer» (as tabelas não se leem de fora)"
# an old database, from before schema_version(): the function does not exist (the app sees the 404 of PostgREST)
q -c "drop function schema_version()"
ok "$(q -c "set role anon; select schema_version()" 2>&1 | grep -c 'does not exist')" 1 "esquema antigo: schema_version() não existe"
psql -h "$H" -p "$P" -U postgres -qc "drop database esquema_teste" >/dev/null
echo "Esquema do servidor (Postgres local): $((n-f))/$n"; [ $f = 0 ]
