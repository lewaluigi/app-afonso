#!/bin/sh
# Espera, com limite (25 minutos), que o site publicado tenha os ficheiros deste commit, e não só o mesmo número de versão:
# dois envios da 105 têm o mesmo APP_VER. Nunca falha: se o site não sair, escreve SITE_NAO_SAIU no ambiente do trabalho, e
# quem publica (emulador.yml e tentativa.sh veredicto) diz «o site não saiu», e não uma falha da app.
# Uso: sh tests/emulador/espera-site.sh testes|live
[ "$1" = live ] && { D=web; U=""; } || { D=web-beta; U="beta/"; }
R=${GITHUB_REPOSITORY:-lewaluigi/app-afonso}; SITE=${SITE:-https://${R%%/*}.github.io/${R##*/}/$U}; ESPERA=${ESPERA:-30}; VEZES=${VEZES:-50}; n=0; F=$(mktemp)
# o primeiro ficheiro que ainda não é igual; vazio: são todos
falta() { for f in "$D"/*.html "$D"/*.js "$D"/*.css "$D"/frases/*.js; do [ -e "$f" ] || continue; b=${f#"$D"/}; curl -fsSL --max-time 20 "$SITE$b?espera=$(date +%s)" -o "$F" 2>/dev/null && cmp -s "$F" "$f" || { echo "$b"; return; }; done; }
fim() { echo "::warning::O site ($1) não saiu: $2"; echo "SITE_NAO_SAIU=$2" >> "${GITHUB_ENV:-/dev/null}"; rm -f "$F"; exit 0; }
while [ $n -lt "$VEZES" ]; do
  X=$(falta); [ -n "$X" ] || { echo "O site ($1) já tem os ficheiros deste commit"; rm -f "$F"; exit 0; }
  # como acabou a publicação do site deste commit; vazio: ainda corre, ou não houve
  C=$(gh api "repos/$R/actions/workflows/pages.yml/runs?head_sha=$GITHUB_SHA&per_page=1" --jq '.workflow_runs[0].conclusion // ""' 2>/dev/null)
  case "$C" in failure|cancelled|timed_out|startup_failure|action_required) fim "$1" "a publicação do site falhou ($C)";; esac
  echo "O site ($1) ainda não tem este $X; espero"; n=$((n + 1)); sleep "$ESPERA"
done
fim "$1" "o site não ficou com os ficheiros deste commit dentro do limite"
