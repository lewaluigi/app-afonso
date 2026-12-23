#!/bin/sh
# O endereço que o APK pronto abre. Os registos dos telemóveis estão guardados debaixo dele: com outro, a app abre vazia
# (docs/ARQUITETURA.md, «O endereço não muda»).
# Uso: sh tools/ver-endereco-apk.sh <ficheiro.apk> live|testes
set -eu
case "$2" in live) quer=https://lewaluigi.github.io/app-afonso/ ;; testes) quer=https://lewaluigi.github.io/app-afonso/beta/ ;; *) echo "::error::diz live ou testes"; exit 2 ;; esac
tem=$(unzip -p "$1" assets/capacitor.config.json | python3 -c 'import json,sys; s=json.load(sys.stdin).get("server",{}); print(s.get("url"), s.get("hostname"))') || { echo "::error::não consegui ler o endereço do APK"; exit 1; }
echo "endereço no APK: $tem"
[ "$tem" = "$quer None" ] || { echo "::error::o APK abre «$tem» e tinha de abrir «$quer»: os registos dos telemóveis ficavam para trás"; exit 1; }
