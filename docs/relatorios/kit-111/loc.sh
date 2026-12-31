# loc.sh <zona> <partes,separadas,por,vírgulas> [trabalhos]: corre ensaios antigos nesta cópia e mostra o que falha
export SP=/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad K=/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/111/kit NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon; export G=$SP/prova/c-$1 O=$SP/111/o-$1; mkdir -p $O; cd $G; shift
 rm -rf $O/z-loc; node tools/verificar.js --parte $1 --trabalhos ${2:-3} --saida $O/z-loc > $O/loc.out 2>&1; grep -h "^✓\|^✗\|ok \|FALH\|instável" $O/loc.out | cut -c1-140 | tail -40
for f in $O/z-loc/*.txt; do case $f in *sozinho*) continue;; esac; grep -q "^exit=0" $f || { echo "== $(basename $f)"; grep "✗" $f | head -${3:-14} | cut -c1-${4:-330}; }; done
