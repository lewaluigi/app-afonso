#!/bin/bash
# Os dados de uma versão antiga do live, abertos na versão nova (dados-live.test.js). Uso: versoes.sh <63|81|83|101>
# A versão antiga vem da história do repositório: num clone sem história, git fetch --unshallow primeiro.
set -e; cd "$(dirname "$0")/../.."
case "$1" in 63) C=a0b32f2;; 81) C=8e3010d;; 83) C=6ddb9be;; 101) C=6c48a05;; *) echo "versão desconhecida: $1"; exit 2;; esac
D=$(mktemp -d); trap 'rm -rf "$D"' EXIT; git archive "$C" web | tar -x -C "$D"
grep -q "APP_VER = $1\b" "$D/web/extras.js" || { echo "o commit $C não é a versão $1"; exit 2; }
node tests/assistente/dados-live.test.js "$D/web" web-beta
