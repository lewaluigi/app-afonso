'use strict';
/* Um servidor de ficheiros da pasta web-beta (ou PARA=<pasta>), numa porta livre, para os ensaios de página que correm sozinhos. */
const http = require('http'), fs = require('fs'), path = require('path');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.woff2': 'font/woff2' };
exports.servir = (raiz = process.env.PARA || path.join(__dirname, '../../web-beta')) => new Promise(ok => {
  const R = path.resolve(raiz), s = http.createServer((q, r) => {
    let f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(R)) { r.writeHead(403); return r.end(); } if (f.endsWith(path.sep) || f === R) f = path.join(f, 'index.html');
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); });
  }); s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, fecha: () => s.close() })); s.unref();
});
