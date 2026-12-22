#!/bin/sh
# Espera que o site publicado tenha a versão deste commit (até 25 minutos). Nunca falha: se o deploy não acabar, avisa e o
# teste corre com a página que estiver publicada, como antes. Uso: sh tests/emulador/espera-site.sh testes|live
[ "$1" = live ] && { D=web; U=""; } || { D=web-beta; U="beta/"; }
R=${GITHUB_REPOSITORY:-lewaluigi/app-afonso}; SITE=${SITE:-https://${R%%/*}.github.io/${R##*/}/$U}; ESPERA=${ESPERA:-30}; VEZES=${VEZES:-50}
ver() { sed -n 's/^const APP_VER = \([0-9]*\);.*/\1/p' | head -1; }
QUER=$(ver < "$D/extras.js"); n=0
while [ $n -lt "$VEZES" ]; do
  TEM=$(curl -fsSL --max-time 20 "${SITE}extras.js?espera=$(date +%s)" 2>/dev/null | ver)
  [ "$TEM" = "$QUER" ] && [ -n "$QUER" ] && { echo "O site ($1) já tem a versão $QUER"; exit 0; }
  echo "O site ($1) tem a versão ${TEM:-?}; espero pela $QUER"; n=$((n + 1)); sleep "$ESPERA"
done
echo "::warning::O site ($1) não chegou à versão $QUER: o teste corre com a que está publicada"
