// AVO-01 aviso com letra grande
const H = require('./h');
(async () => {
  for (const [px, pref] of [[32, 0], [24, 0], [16, 1], [20,0]]) {
    const { b, p, tap, txt, w, shot } = await H.open('2026-12-22T15:00:00');
    const s = await p.context().newCDPSession(p); await s.send('Page.enable'); await s.send('Page.setFontSizes', { fontSizes: { standard: px, fixed: 13 } });
    if (pref) { await tap('#hdr button'); await tap('[data-a=msub][data-v=phone]'); await p.locator('#view button, #sheet button', { hasText: 'Muito grande' }).first().tap(); await w(); await tap('#nav [data-v=home]'); }
    await w(800);
    await p.locator('button[data-a=q][data-v=feed]').first().tap(); await w(); await p.locator('[data-a=bottle][data-v="90"]').first().tap(); await w(900);
    console.log(px, pref, JSON.stringify(await p.evaluate(() => { const r = e => { const x = e.getBoundingClientRect(); return [Math.round(x.x), Math.round(x.y), Math.round(x.width), Math.round(x.height)]; }; const t = document.querySelector('#toast'); return { toast: r(t), filhos: [...t.children].map(c => [c.innerText, ...r(c)]) }; })));
    await shot(`aviso-letra-${px}px${pref ? '-grande-app' : ''}`);
    await w(7000); console.log(' ainda visível após 7 s', await p.evaluate(() => document.querySelector('#toast').classList.contains('on')));
    await b.close();
  }
})();
