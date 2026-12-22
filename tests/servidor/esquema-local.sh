#!/usr/bin/env bash
# Arranca um Postgres descartável, corre esquema.sh contra ele e apaga-o. Nunca toca no Supabase real.
# Uso: bash tests/servidor/esquema-local.sh   (precisa do Postgres instalado; no GitHub já vem na máquina)
set -u; B=$(dirname "$(ls /usr/lib/postgresql/*/bin/initdb 2>/dev/null | sort -V | tail -1)"); [ -x "$B/initdb" ] || { echo "Postgres não encontrado em /usr/lib/postgresql"; exit 2; }
D=$(mktemp -d); P=$((20000 + RANDOM % 20000)); AS=""; if [ "$(id -u)" = 0 ]; then chown postgres "$D"; AS="runuser -u postgres --"; fi
trap '$AS "$B/pg_ctl" -D "$D/db" -m immediate stop >/dev/null 2>&1; rm -rf "$D"' EXIT; cd "$D" || exit 2
$AS "$B/initdb" -D "$D/db" -U postgres -A trust >/dev/null || exit 2; chmod 755 "$D"
$AS "$B/pg_ctl" -D "$D/db" -w -o "-k $D -p $P -c listen_addresses=''" -l "$D/db/log" start >/dev/null || { cat "$D/db/log"; exit 2; }
R=$(cd "$OLDPWD" && cd "$(dirname "$0")/../.." && pwd); bash "$R/tests/servidor/esquema.sh" "$D" "$P"
