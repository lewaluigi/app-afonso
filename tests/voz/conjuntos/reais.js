'use strict';
/* Lê as falhas reais enviadas por "Percebi mal" (Mais › Dados › "Enviar registos mal percebidos"): basta colar o
   texto copiado em reais.txt. Cada falha é uma linha JSON com a língua (l), o texto (f), o esperado já corrigido (e)
   e a hora do dia em minutos (h), para as horas sem manhã/tarde darem o mesmo. */
function ler(txt) {
  const out = [];
  for (const line of String(txt).split('\n')) {
    const s = line.trim(); if (!s.startsWith('{')) continue;
    try { const o = JSON.parse(s); if (o.l && o.f && Array.isArray(o.e)) out.push([o.l, o.f, o.e, o.h]); } catch (e) { }
  }
  return out;
}
module.exports = { ler };
