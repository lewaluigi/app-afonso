'use strict';
/* Porta da publicação: só deixa publicar um commit se o workflow «Verificar tudo» acabou verde NESSE commit exato.
     node tools/porta-verificar.js --repo dono/nome --sha <40 letras> [--espera <minutos>] [--api <endereço>]
   Precisa de GH_TOKEN (o do workflow, com actions: read). Sai com 0 só quando está provado; na dúvida (sem execução, a
   falhar, cancelada, sem resposta do GitHub, tempo esgotado) sai com 1 e nada é publicado. */
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const REPO = arg('--repo'), SHA = arg('--sha', ''), LIM = +arg('--espera', 0) * 60000, API = arg('--api', 'https://api.github.com'), PASSO = +arg('--passo', 60) * 1000, VAZIO = +arg('--sem-execucao', 10) * 60000;
const nao = m => { console.log(`::error::Não publico ${SHA.slice(0, 7)}: ${m}`); process.exit(1); };
if (!REPO || !/^[0-9a-f]{40}$/.test(SHA) || !(LIM >= 0) || !(PASSO > 0)) { console.log('::error::Uso: --repo dono/nome --sha <40 letras>'); process.exit(1); }
async function ler() {
  const r = await fetch(`${API}/repos/${REPO}/actions/workflows/verificar.yml/runs?head_sha=${SHA}&per_page=100`, { headers: { accept: 'application/vnd.github+json', ...(process.env.GH_TOKEN ? { authorization: 'Bearer ' + process.env.GH_TOKEN } : {}) }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error('o GitHub respondeu ' + r.status);
  const j = await r.json(); if (!Array.isArray(j.workflow_runs)) throw new Error('resposta sem execuções');
  // a mais recente no tempo: repetir uma execução antiga dá-lhe uma hora nova
  // o filtro do servidor não chega: confere-se o commit outra vez aqui
  return j.workflow_runs.filter(x => x.head_sha === SHA).sort((a, b) => (Date.parse(b.run_started_at) || 0) - (Date.parse(a.run_started_at) || 0) || b.id - a.id);
}
(async () => {
  const t0 = Date.now(); let porque = '', dito = '', houve = false;
  for (;;) {
    try {
      const v = await ler(), x = v[0]; houve = houve || !!x;
      if (!x) porque = 'não há nenhuma execução de «Verificar tudo» neste commit';
      else if (x.status !== 'completed') porque = `«Verificar tudo» ainda está a correr (${x.html_url})`;
      else if (x.conclusion === 'success') { console.log(`«Verificar tudo» verde em ${SHA}: ${x.html_url}`); if (x.run_attempt > 1) console.log(`::warning::passou só à tentativa ${x.run_attempt}: ver porque falhou antes`); process.exit(0); }
      else nao(`«Verificar tudo» acabou em «${x.conclusion}» (${x.html_url})`);
    } catch (e) { porque = 'não consegui confirmar no GitHub: ' + e.message; }
    if (Date.now() - t0 >= LIM || !houve && Date.now() - t0 >= VAZIO) nao(porque + (houve ? '' : '. Lança «Verificar tudo» neste commit e repete a publicação'));
    if (porque !== dito) console.log(dito = porque); await new Promise(o => setTimeout(o, Math.min(PASSO, Math.max(1, LIM - (Date.now() - t0)))));
  }
})();
