'use strict';
/* Serve a página da app nesta máquina, com o endereço que o APK abre (https://<dono>.github.io/<repositório>/), só para o ensaio.
   A pasta a servir está escrita no ficheiro <estado>: muda-se da 104 para a 108 sem parar. Escreve cada pedido em <registo>.
   Uso: node servidor.js <cert.pem> <chave.pem> <estado> <registo> /<repositório>/ */
const https = require('https'), fs = require('fs'), path = require('path'), crypto = require('crypto'), [C, K, ESTADO, REG, BASE] = process.argv.slice(2);
const TIPO = { '.js': 'application/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
https.createServer({ cert: fs.readFileSync(C), key: fs.readFileSync(K) }, (q, r) => {
  const pasta = path.resolve(fs.readFileSync(ESTADO, 'utf8').trim()), u = decodeURIComponent(q.url.split(/[?#]/)[0]); let f = u.startsWith(BASE) ? path.join(pasta, u.slice(BASE.length) || 'index.html') : '', cod = 200;
  if (f && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f || !f.startsWith(pasta + path.sep) || !fs.existsSync(f)) cod = 404;
  const b = cod === 200 ? fs.readFileSync(f) : Buffer.from('404'), tag = '"' + crypto.createHash('md5').update(b).digest('hex') + '"'; if (cod === 200 && q.headers['if-none-match'] === tag) cod = 304;
  fs.appendFileSync(REG, `${path.basename(path.dirname(pasta))}/${path.basename(pasta)} ${cod} ${u}\n`);
  r.writeHead(cod, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream', etag: tag, 'cache-control': 'max-age=600' }); r.end(cod === 304 ? undefined : b);
}).listen(443, '0.0.0.0', () => console.log('servidor pronto'));
