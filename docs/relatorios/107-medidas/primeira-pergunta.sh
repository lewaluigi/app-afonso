#!/bin/sh
# Primeira pergunta, 106 e 107 alternadas. Uso: sh primeira-pergunta.sh <web-beta da 106> <web-beta da 107> [vezes]
# Cada linha é o que tests/assistente/tempo.test.js escreve (o da 107, igual para as duas).
D=$(cd "$(dirname "$0")/../../.." && pwd); i=0
while [ $i -lt "${3:-4}" ]; do for v in 106 107; do [ $v = 106 ] && R=$1 || R=$2
  node -e "require('$D/tests/assistente/t107-servir.js').servir('$R').then(s=>{const r=require('child_process').spawn('node',['$D/tests/assistente/tempo.test.js',s.url]);let o='';r.stdout.on('data',d=>o+=d);r.on('close',c=>{console.log('$v · saída '+c+' · '+o.split('\n').filter(l=>/primeira pergunta|✗/.test(l)).join(' | '));process.exit()})})"
done; i=$((i+1)); done
