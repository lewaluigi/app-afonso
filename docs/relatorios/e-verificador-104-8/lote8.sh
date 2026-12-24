# lote8.sh <HH:MM> <ficheiros...> : be58f14 (y), a18b4a2 (z) e 103
export NODE_PATH=/opt/node-tools/node_modules; cd "$(dirname "$0")"; h=${1%%:*}; H=$1; shift; S=../..
for v in y:$S/ver104y z:$S/ver104z 103:$S/m103wb; do (for f in "$@"; do node corre7.js ${v#*:}/web-beta $f.txt r-$f$h-${v%%:*}.json $H; done) & done; wait
