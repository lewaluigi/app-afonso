#!/bin/sh
# Publica no live a versão que está em web-beta/ (testada: ver docs/ESTADO-VOZ.md).
# Corre na raiz do repositório, no ramo de trabalho, e depois faz push para o main.
set -e
rm -rf web && cp -r web-beta web
cp docs/live/apk.yml .github/workflows/apk.yml
# muda sempre, para o APK do live sair em cada publicação do live, e só nela
echo "# live: versão $(sed -n 's/^const APP_VER = \([0-9]*\);.*/\1/p' web/extras.js)" >> .github/workflows/apk.yml
python3 tools/gerar-aab.py  # o da Play Store sai sempre do apk.yml
diff -rq web web-beta && echo "web/ igual a web-beta/"
git add -A web .github/workflows/apk.yml .github/workflows/aab-play.yml
git commit -m "Live: web/ igual a web-beta/ e apk.yml igual ao apk-beta.yml com os nomes do live"
echo "Agora: git push para o ramo ccr-*, esperar por «Verificar tudo» verde neste commit, e só depois git push origin HEAD:main (sem isso a porta recusa a publicação)"
