'use strict';
/* Diagnóstico do servidor contra o Supabase REAL, pela app (Mais › Ajuda › Diagnóstico do servidor).
   Só leitura: o único pedido que passa é rpc/schema_version (não lê nem escreve dados de ninguém); qualquer outro
   pedido ao servidor é cortado e faz falhar o teste. Não há família neste browser, por isso a app não sincroniza nada.
   Corre no GitHub (workflow «Diagnóstico do servidor real», à mão): o contentor de desenvolvimento não chega ao Supabase.
   Uso: node tests/servidor/diagnostico-real.js <url da app> <pasta de saída> [versão do esquema que o servidor tem de ter] */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const url = process.argv[2], out = process.argv[3] || '.';
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon' });
  const p = await ctx.newPage(), errs = [], calls = [], cut = [];
  p.on('pageerror', e => errs.push(e.message));
  await ctx.route(/supabase\.co\//, r => { const u = r.request().url(), fn = (u.match(/rpc\/(\w+)/) || [])[1] || u; if (fn === 'schema_version') { calls.push(fn); return r.continue(); } cut.push(fn); return r.abort(); });
  await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify('pt')); });
  await p.goto(url); await p.waitForTimeout(800);
  await p.evaluate(() => { tab = 'more'; msub = 'help'; render(true); });
  const btn = await p.$('#view [data-a="srvdiag"]'); if (!btn) { console.log('✗ sem o botão Diagnóstico do servidor'); process.exit(2); }
  await btn.click(); await p.waitForFunction(() => { const e = document.querySelector('#srvdg'); return e && !/A perguntar|…$/.test(e.textContent.trim()) && /Esquema|ligação|servidor/i.test(e.textContent); }, null, { timeout: 20e3 }).catch(() => {});
  await p.waitForTimeout(1500);
  const rows = await p.evaluate(() => [...document.querySelectorAll('#srvdg li, #srvdg p, #srvdg small')].map(e => e.textContent.trim()).filter(Boolean));
  const text = await p.evaluate(() => (document.querySelector('#srvdg') || {}).textContent || '');
  await p.evaluate(() => { window.__clip = null; navigator.clipboard.writeText = x => { window.__clip = x; return Promise.resolve(); }; });
  const cp = await p.$('[data-a="srvcopy"]'); if (cp) { await cp.click(); await p.waitForTimeout(300); }
  const clip = await p.evaluate(() => window.__clip), ver = await p.evaluate(() => APP_VER);
  fs.mkdirSync(out, { recursive: true }); await p.screenshot({ path: path.join(out, 'diagnostico-real.png') });
  const ready = (text.match(/Pronto\./g) || []).length, fix = /precisa de ser atualizado/.test(text);
  const vm = /Versão (\d+) \(esta app espera a (\d+)\)/.exec(text), want = +(process.argv[4] || 0); // optional: the schema version the server must have
  const good = /O servidor responde/.test(text) && !!vm && +vm[1] >= +vm[2] && (!want || +vm[1] === want) && ready === 4 && !fix && !cut.length && !errs.length && calls.length >= 1;
  const md = ['# Diagnóstico do servidor contra o Supabase real', '', `Data: ${new Date().toISOString()} · app ${ver} · commit ${process.env.GITHUB_SHA || '?'} · execução ${process.env.GITHUB_SERVER_URL || ''}/${process.env.GITHUB_REPOSITORY || ''}/actions/runs/${process.env.GITHUB_RUN_ID || '?'}`, '', 'Comando: `node tests/servidor/diagnostico-real.js ' + url + ' ' + out + '`', '', '## O que a app mostrou', '', ...rows.map(r => '- ' + r), '', '## Texto de «Copiar diagnóstico»', '', '```', clip || '(nada copiado)', '```', '', `Pedidos ao servidor: ${calls.join(', ') || 'nenhum'} · pedidos cortados: ${cut.join(', ') || 'nenhum'} · erros na página: ${errs.join(' | ') || 'nenhum'}`, '', good ? `**Resultado: tudo pronto (4 funcionalidades com «Pronto.», esquema na versão ${vm[1]}).**` : '**Resultado: NÃO está tudo pronto.**', ''].join('\n');
  fs.writeFileSync(path.join(out, 'diagnostico-real.md'), md); console.log(md);
  await b.close(); process.exit(good ? 0 : 1);
})();
