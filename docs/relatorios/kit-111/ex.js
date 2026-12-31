// corre código na página: node ex.js lang ficheiro.js
const { abre, T } = require(process.env.G + '/tests/voz/111/ler.js'); (async () => { const s = await T.site(T.APP), b = await T.chromium.launch(), p = await abre(b, s.url, process.argv[2]); console.log(await p.evaluate(require('fs').readFileSync(process.argv[3], 'utf8'))); process.exit(); })();
