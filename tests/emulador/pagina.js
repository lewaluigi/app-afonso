'use strict';
/* A página que a app abriu é a deste commit? Dois envios da mesma versão têm o mesmo APP_VER: aqui a marca é o próprio
   conteúdo. Compara, com os ficheiros da pasta (web-beta ou web):
   - cada script que a página está mesmo a correr, tal como o motor o recebeu (Debugger do WebView, não o que o site diz);
   - o index.html e o CSS, pedidos de dentro da página, pela mesma cache que ela usa.
   Um ficheiro da versão anterior no meio dos novos conta como diferente. */
const fs = require('fs'), path = require('path');
const lim = t => String(t).replace(/^\uFEFF/, '');
// Capacitor põe a ponte no HTML que vem da rede, num só <script>: o resto tem de ser igual
const igualHtml = (tem, quer) => { if (tem === quer) return true; const m = tem.length - quer.length; if (m <= 0) return false; let i = 0; while (i < quer.length && tem[i] === quer[i]) i++; for (let k = i; k >= 0 && k > i - 40; k--) if (tem.slice(k + m) === quer.slice(k) && /^\s*<script[\s>](?:(?!<\/script)[\s\S])*<\/script>\s*$/.test(tem.slice(k, k + m))) return true; return false; };
// tem: { scripts: { nome: texto }, html, css: { nome: texto } } → lista do que não é igual (vazia: é a página deste commit)
function difere(pasta, tem) {
  const ler = f => { try { return lim(fs.readFileSync(path.join(pasta, f), 'utf8')); } catch (e) { return null; } }, html = ler('index.html'), mau = [];
  if (html === null) return ['sem index.html em ' + pasta];
  const quer = (re) => [...html.matchAll(re)].map(m => m[1]), js = quer(/<script src="([^":?]+)"/g), css = quer(/<link rel="stylesheet" href="([^":?]+)"/g);
  if (!js.length) mau.push('o index.html não pede scripts');
  if (!igualHtml(lim(tem.html || ''), html)) mau.push('index.html');
  for (const f of js) if (!(f in tem.scripts)) mau.push(f + ' não está a correr');
  for (const [f, t] of Object.entries(tem.scripts)) if (lim(t) !== ler(f)) mau.push(f);
  for (const f of css) if (lim((tem.css || {})[f] || '') !== ler(f)) mau.push(f);
  return mau;
}
async function lePagina(page) {
  const base = await page.evaluate(() => location.origin + location.pathname.replace(/[^/]*$/, '')), c = await page.context().newCDPSession(page), vistos = [];
  try {
    c.on('Debugger.scriptParsed', s => { const u = (s.url || '').split(/[?#]/)[0]; if (u.startsWith(base) && /\.js$/.test(u)) vistos.push([u.slice(base.length), s.scriptId]); });
    await c.send('Debugger.enable'); const scripts = {}; for (const [f, id] of vistos) scripts[f] = (await c.send('Debugger.getScriptSource', { scriptId: id })).scriptSource;
    const r = await page.evaluate(async base => { const t = u => fetch(u).then(x => x.ok ? x.text() : ''), css = {}; for (const l of document.querySelectorAll('link[rel="stylesheet"]')) if (l.href.startsWith(base)) css[l.href.slice(base.length)] = await t(l.href); return { html: await t(location.pathname), css }; }, base);
    return { scripts, ...r };
  } finally { await c.detach().catch(() => { }); }
}
// 'igual', ou o que falta: é isto que decide se o APK sai (tentativa.sh)
async function pagina(page, pasta) { try { const d = difere(pasta, await lePagina(page)); return d.length ? 'diferente: ' + d.slice(0, 8).join(', ') : 'igual'; } catch (e) { return 'não se conseguiu ler: ' + String(e && e.message || e).slice(0, 160); } }
module.exports = { difere, igualHtml, lePagina, pagina };
