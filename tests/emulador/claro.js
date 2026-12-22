'use strict';
/* O ficheiro da cópia de segurança tem alguma coisa às claras? Lê-o como o que é (JSON com campos conhecidos) em vez de
   procurar letras no ficheiro todo: a parte cifrada está em base64, e três letras seguidas («Emu») aparecem lá por
   acaso (ver docs/relatorios/c-ficheiro-as-claras.md).
     analisar(texto, segredos) → lista do que está às claras; vazia = nada.
   segredos: textos que nunca podem ser lidos (nome do bebé, notas, palavra-passe, tipos de registo). */
const CAMPOS = { '': ['app', 'v', 'made', 'n', 'kdf', 'chk', 'data'], kdf: ['alg', 'it', 'salt'], chk: ['iv', 'ct'], data: ['iv', 'ct'] };
const B64 = /^[A-Za-z0-9+/]+={0,2}$/, FIXO = { app: /^bebe-copia$/, v: /^1$/, made: /^\d{13}$/, n: /^\d+$/, 'kdf.alg': /^PBKDF2-SHA256$/, 'kdf.it': /^\d{6,7}$/ };
function analisar(texto, segredos) {
  const mal = []; let j; try { j = JSON.parse(texto); } catch (e) { return ['não é JSON']; }
  if (!j || typeof j !== 'object' || Array.isArray(j)) return ['não é um ficheiro de cópia'];
  const val = (nome, v) => {
    if (/\.(salt|iv|ct)$/.test(nome)) {
      if (typeof v !== 'string' || !B64.test(v) || v.length % 4) return mal.push(`${nome}: não é base64`);
      const b = Buffer.from(v, 'base64');
      // cifrado a sério: os bytes não formam texto (o AES dá bytes ao acaso; texto ou JSON quase não tem bytes de controlo)
      if (b.length >= 64 && b.filter(x => x >= 32 && x < 127).length / b.length > 0.6) mal.push(`${nome}: os bytes são texto, não estão cifrados`);
      // só segredos com 6 bytes ou mais: esses não aparecem por acaso em bytes cifrados
      for (const s of segredos) for (const c of ['utf8', 'utf16le']) { const q = Buffer.from(s, c); if (q.length >= 6 && b.includes(q)) mal.push(`${nome}: contém «${s}»`); }
    } else if (!FIXO[nome] || !FIXO[nome].test(String(v))) mal.push(`${nome}: valor fora do esperado`);
  };
  const obj = (o, pai) => { if (!o || typeof o !== 'object' || Array.isArray(o)) return mal.push(`${pai}: falta`); for (const k of CAMPOS[pai]) if (!(k in o)) mal.push(`${pai ? pai + '.' : ''}${k}: falta`);
    for (const k of Object.keys(o)) { const nome = pai ? pai + '.' + k : k; if (!CAMPOS[pai].includes(k)) mal.push(`${nome}: campo a mais, às claras`); else if (!pai && CAMPOS[k]) obj(o[k], k); else val(nome, o[k]); } };
  obj(j, ''); return mal;
}
module.exports = { analisar };
