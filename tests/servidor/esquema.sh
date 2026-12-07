#!/usr/bin/env bash
# Parte 4: supabase/schema.sql num Postgres local e descartável (nunca no Supabase real).
# Imita o que o Supabase já tem: os papéis anon e authenticated e a função auth.uid().
# Uso: tests/servidor/esquema.sh <pasta do socket> <porta>   (o servidor tem de estar a correr, com acesso "trust")
# Verifica: o ficheiro corre duas vezes sem erros (pode ser repetido); schema_version() diz v 1, as 13 funções e
# nenhuma recusada; com uma função apagada ou sem permissão, schema_version() mostra-o; anon não lê as tabelas.
set -u; H=$1; P=$2; D=$(cd "$(dirname "$0")/../.." && pwd); n=0; f=0
q() { psql -h "$H" -p "$P" -U postgres -d esquema_teste -v ON_ERROR_STOP=1 -Atq "$@"; }
ok() { n=$((n+1)); if [ "$1" = "$2" ]; then :; else f=$((f+1)); echo "  ✗ $3: esperado «$2», veio «$1»"; fi; }
PGOPTIONS="-c client_min_messages=warning" psql -h "$H" -p "$P" -U postgres -qc "drop database if exists esquema_teste" -c "create database esquema_teste" >/dev/null
q -c "do \$\$ begin if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin; end if; if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if; end \$\$;" \
  -c "create schema auth; create function auth.uid() returns uuid language sql stable as \$\$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid \$\$; grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated; grant usage on schema public to anon, authenticated;"
q -f "$D/supabase/schema.sql" > /dev/null 2>&1; ok "$?" 0 "schema.sql corre na primeira vez"
q -f "$D/supabase/schema.sql" > /dev/null 2>&1; ok "$?" 0 "schema.sql corre outra vez (repetível)"
v=$(q -c "set role anon; select schema_version()")
ok "$(echo "$v" | python3 -c 'import json,sys; j=json.load(sys.stdin); print(j["v"], len(j["fns"]), len(j["denied"]))')" "1 13 0" "schema_version() como anon: $v"
ok "$(q -c "set role authenticated; select (schema_version()->>'v')")" 1 "schema_version() como authenticated"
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
# an old database, from before schema_version(): the function does not exist (the app sees the 404 of PostgREST)
q -c "drop function schema_version()"
ok "$(q -c "set role anon; select schema_version()" 2>&1 | grep -c 'does not exist')" 1 "esquema antigo: schema_version() não existe"
psql -h "$H" -p "$P" -U postgres -qc "drop database esquema_teste" >/dev/null
echo "Esquema do servidor (Postgres local): $((n-f))/$n"; [ $f = 0 ]
