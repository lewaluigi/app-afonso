'use strict';
/* Lê as falhas reais enviadas por "Percebi mal" (Mais › Dados › "Enviar registos mal percebidos"): basta colar o
   texto copiado em reais.txt. Cada falha é uma linha JSON com a língua (l), o texto (f), o esperado já corrigido (e)
   e a hora do dia em minutos (h), para as horas sem manhã/tarde darem o mesmo. Opcional: a correção dita a seguir
   na confirmação (c, "não foram 150"), aplicada como a app a aplica, e talk: true para uma gravação longa (modo
   conversa), lida como "Parar e perceber" a lê. */
function ler(txt) {
  const out = [];
  // a line that starts like a phrase but cannot be read stops the run (versão 101): a set that shrinks in silence would
  // still pass
  String(txt).split('\n').forEach((line, i) => {
    const s = line.trim(); if (!s.startsWith('{')) return;
    let o; try { o = JSON.parse(s); } catch (e) { throw new Error(`reais.txt, linha ${i + 1}: não é JSON (${e.message})`); }
    if (!(o.l && o.f && Array.isArray(o.e))) throw new Error(`reais.txt, linha ${i + 1}: falta a língua (l), o texto (f) ou o esperado (e)`);
    out.push([o.l, o.f, o.e, o.h, o.c || o.talk ? { corr: o.c, talk: !!o.talk } : undefined]);
  });
  return out;
}
module.exports = { ler };
