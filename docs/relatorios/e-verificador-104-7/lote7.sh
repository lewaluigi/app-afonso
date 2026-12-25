# lote7.sh <HH:MM> : zonas, dia e zonas2 na 104 e na 103
export NODE_PATH=/opt/node-tools/node_modules; cd "$(dirname "$0")"; S=../..; h=${1%%:*}
for v in 104:$S/ver104z 103:$S/m103wb; do (n=${v%%:*}; for f in zonas dia zonas2; do node corre7.js ${v#*:}/web-beta $f.txt r-$f$h-$n.json $1; done) & done; wait
