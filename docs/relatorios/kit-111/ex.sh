# ex.sh <zona> <lingua> <ficheiro.js>: corre código dentro da página da app
export SP=/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad K=/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/111/kit NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon; export G=$SP/prova/c-$1 O=$SP/111/o-$1; mkdir -p $O; cd $G; shift
node $K/ex.js "$@"
