'use strict';
// Armazenamento cheio: depois do «Feito», os registos continuam a ir em claro para o GitHub? E a visita, onde cola o convite?
const L = require('./lib.js');
(async () => {
  const srv = await L.serve(), w = L.world(), s = L.sample(150); L.putFiles(w, s.repo.values()); const a = await L.phone(srv, w, L.seedLS(s.phone)); await L.idle(a.pg);
  await a.pg.evaluate(() => { let n = 1 << 23, t = ''; while (n >= 1) { try { localStorage.setItem('lixo', t + 'x'.repeat(n)); t += 'x'.repeat(n); } catch (e) { } n = n >> 1; } });
  const r = await L.move(a.pg), g = w.log.length; const txt = await a.pg.textContent('#sheet'), diz = /Feito/.test(txt); await L.idle(a.pg); await a.pg.evaluate(() => { localStorage.setItem('lixo', ''); document.body.classList.remove('open'); A.nappy({ v: 'w' }); }); await L.sleep(4000); await L.idle(a.pg);
  console.log('    ' + r + ': ' + txt); const p = w.log.slice(g).filter(x => /^PUT \/contents\/data/.test(x.op)).length; L.ok(diz ? !p : /continua ligado ao GitHub/.test(txt), (diz ? 'envios em claro para o GitHub depois do «Feito»: ' : 'a app diz que continua ligada ao GitHub; envios: ') + p); await a.close();
  const v = await L.phone(srv, w, L.seedLS(s.repo, { viewer: true }), 'V'); await L.idle(v.pg); await v.pg.evaluate(() => document.body.classList.remove('open')); console.log('    visita, botão do topo:', await v.pg.evaluate(() => [...document.querySelectorAll('#hdr [data-a]')].map(e => e.dataset.a + ':' + (e.dataset.v || '')).join(' '))); await v.pg.evaluate(() => A.who()); console.log('    folha «Quem está a registar?» tem «Só ver»:', !!await v.pg.$('#sheet [data-a="viewer"]')); await L.end(srv);
})().catch(e => { console.log('REBENTOU', e); process.exit(2); });
