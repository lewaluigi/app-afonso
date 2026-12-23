# corre.sh <nome> <ficheiro> <versões> : duas metades em paralelo, junta as saídas
export NODE_PATH=/opt/node-tools/node_modules S=/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad; export V104=${V104:-$S/ver104e/web-beta} V103=$S/v103p/web-beta V102=$S/v102p/web
cd "$(dirname "$0")"; T=$(mktemp -d); grep -v '^#' $2 | awk -v t=$T '{print > t"/"(NR%2)}'
(SAIDA=$1-a.json node correr.js $3 $T/0 > $1-a.txt 2>&1)& (SAIDA=$1-b.json node correr.js $3 $T/1 > $1-b.txt 2>&1)& wait; cat $1-a.txt $1-b.txt > $1.txt; rm $1-a.txt $1-b.txt; grep TOTAL $1.txt; date
