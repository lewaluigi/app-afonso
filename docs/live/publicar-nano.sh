#!/bin/sh
# Gemini Nano no live: SÓ com a aprovação do Luis. Corre na raiz do repositório, no ramo de trabalho,
# depois de todos os testes do live estarem verdes (ver docs/ESTADO-VOZ.md), e faz push para o main.
# - liga o NANO_LIVE em web-beta/nano.js e copia web-beta/ para web/ (os dois ficam iguais);
# - põe docs/live/apk-nano.yml em .github/workflows/apk.yml: o APK do live passa a levar o NanoPlugin,
#   sem subir o Android mínimo (os telemóveis sem Gemini Nano continuam a atualizar e leem só com as regras).
set -e
sed -i 's/^const NANO_LIVE = false;/const NANO_LIVE = true;/' web-beta/nano.js
grep -q '^const NANO_LIVE = true;' web-beta/nano.js
rm -rf web && cp -r web-beta web
cp docs/live/apk-nano.yml .github/workflows/apk.yml
diff -rq web web-beta && echo "web/ igual a web-beta/"
git add -A web web-beta/nano.js .github/workflows/apk.yml
git commit -m "Live: Gemini Nano nos telemóveis que o têm (NANO_LIVE e apk.yml com o NanoPlugin)"
echo "Agora: git push origin HEAD:main"
