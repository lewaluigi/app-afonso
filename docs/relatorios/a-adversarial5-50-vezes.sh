#!/bin/bash
# Corre o ensaio «outra família na conta Google» N vezes sem falhar, cinco ao mesmo tempo: disputam o processador entre si,
# que é o que o fazia falhar no GitHub.   bash docs/relatorios/a-adversarial5-50-vezes.sh [N] [pasta do repositório]
N=${1:-50}; cd "${2:-$(dirname "$0")/../..}" || exit 2
seq "$N" | xargs -P5 -I{} sh -c 's=$(node tests/assistente/adversarial5.test.js atualizarGoogle,avisoDepoisDoToque,guardaGoogle,avisoLido 2>&1); rc=$?; echo "{}: exit=$rc $(echo "$s" | tail -1)"; [ $rc -eq 0 ] || echo "$s" | grep ✗ | cut -c1-300' > /tmp/50.$$; sort -n /tmp/50.$$
b=$(grep -c 'exit=0' /tmp/50.$$); rm /tmp/50.$$; echo "$b de $N sem falhar"; [ "$b" = "$N" ]
