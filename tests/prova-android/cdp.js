'use strict';
/* A página da app no WebView de um Android antigo. O Playwright procura-a com «ps -A», que o Android 6 não tem: aqui fala-se com ela
   diretamente, pela mesma ligação de depuração. Só o que a prova usa: evaluate, reload, waitForFunction e uma sessão CDP. */
async function pagina(adb, pid, porta = 9333) {
  adb(['forward', `tcp:${porta}`, `localabstract:webview_devtools_remote_${pid}`]);
  const L = await (await fetch(`http://127.0.0.1:${porta}/json/list`, { signal: AbortSignal.timeout(8000) })).json(), t = L.find(x => x.type === 'page' && /^https:/.test(x.url)); if (!t) throw new Error('sem página: ' + JSON.stringify(L.map(x => x.url)));
  const ws = new WebSocket(t.webSocketDebuggerUrl), P = new Map(), O = {}; let n = 0, fim = false; await new Promise((r, m) => { ws.onopen = r; ws.onerror = () => m(new Error('a ligação à página não abriu')); });
  ws.onclose = () => { fim = true; for (const [, p] of P) p[1](new Error('Target closed')); P.clear(); };
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) { const p = P.get(d.id); P.delete(d.id); if (p) d.error ? p[1](new Error(d.error.message)) : p[0](d.result); } else for (const f of O[d.method] || []) f(d.params); };
  const send = (method, params = {}) => new Promise((r, m) => { if (fim) return m(new Error('Target closed')); const id = ++n, x = setTimeout(() => { P.delete(id); m(new Error('sem resposta: ' + method)); }, 60000), f = g => v => { clearTimeout(x); g(v); }; P.set(id, [f(r), f(m)]); ws.send(JSON.stringify({ id, method, params })); });
  const evaluate = async (f, a) => { const r = await send('Runtime.evaluate', { expression: `(${f})(${a === undefined ? '' : JSON.stringify(a)})`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text); return r.result.value; };
  const waitForFunction = async (f, a, o = {}) => { const z = Date.now() + (o.timeout || 30000); let u = ''; while (Date.now() < z) { try { if (await evaluate(f, a === null ? undefined : a)) return; } catch (e) { u = e.message; if (/Target closed/.test(u)) throw e; } await new Promise(r => setTimeout(r, 250)); } throw new Error('Timeout: ' + u); };
  await send('Runtime.enable'); await send('Page.enable');
  return { evaluate, waitForFunction, fecha: () => ws.close(), reload: async () => { await evaluate(() => { window.__velha = 1; }); await send('Page.reload'); await waitForFunction(() => !window.__velha && document.readyState === 'complete'); }, context: () => ({ newCDPSession: async () => ({ send, on: (m, f) => (O[m] = O[m] || []).push(f), detach: async () => { } }) }) };
}
module.exports = { pagina };
