'use strict';
/* Lê as falhas reais enviadas por "Percebi mal" (Mais › Dados › "Enviar registos mal percebidos"): basta colar o
   texto copiado em reais.txt. Cada falha é uma linha JSON com a língua (l), o texto (f), o esperado já corrigido (e)
   e a hora do dia em minutos (h), para as horas sem manhã/tarde darem o mesmo. Opcional: a correção dita a seguir
   na confirmação (c, "não foram 150"), aplicada como a app a aplica, e talk: true para uma gravação longa (modo
   conversa), lida como "Parar e perceber" a lê. */
function ler(txt) {
  const out = [];
  for (const line of String(txt).split('\n')) {
    const s = line.trim(); if (!s.startsWith('{')) continue;
    try { const o = JSON.parse(s); if (o.l && o.f && Array.isArray(o.e)) out.push([o.l, o.f, o.e, o.h, o.c || o.talk ? { corr: o.c, talk: !!o.talk } : undefined]); } catch (e) { }
  }
  return out;
}
module.exports = { ler };
