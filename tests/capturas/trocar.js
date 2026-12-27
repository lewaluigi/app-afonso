'use strict';
/* Mostra, na app já aberta, a página desta pasta em vez da que está publicada. Só para capturas antes de publicar: o endereço é o mesmo,
   e cada ficheiro vem da pasta. O service worker da página publicada sai, para não responder ele. Os registos ficam. */
const fs = require('fs'), path = require('path');
const TIPO = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
async function trocar(page, pasta) {
  const base = await page.evaluate(() => location.origin + location.pathname.replace(/[^/]*$/, ''));
  const c = await page.context().newCDPSession(page); await c.send('Network.enable'); await c.send('Network.setBypassServiceWorker', { bypass: true }); // (fica ligado enquanto durar a ligação)
  await page.addInitScript(() => { if (navigator.serviceWorker) navigator.serviceWorker.register = () => new Promise(() => { }); });
  await page.route(u => u.href.startsWith(base), r => {
    const f = path.join(pasta, decodeURIComponent(r.request().url().slice(base.length).split(/[?#]/)[0]) || 'index.html');
    if (!f.startsWith(path.resolve(pasta)) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ status: 200, contentType: TIPO[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); });
  await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => document.readyState === 'complete' && typeof render === 'function' && typeof recs !== 'undefined', null, { timeout: 60000 }); return c;
}
module.exports = { trocar };
