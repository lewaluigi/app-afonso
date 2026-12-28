'use strict';
/* O único filtro das marcas de receção (decisão 17, autorizada pelo dono a 28/12), usado pelos oito ensaios antigos de dados.
   Uma marca é um registo que tem as quatro coisas: id começado por «rc-», k «q», x 1 e o campo rc. Só essas saem da conta.
   Qualquer outro registo a mais continua a contar, mesmo que o id comece por «rc-». TUDO=1 desliga o filtro (volta com as marcas desligadas). */
const marca = r => !!r && typeof r.id === 'string' && r.id.startsWith('rc-') && r.k === 'q' && r.x === 1 && 'rc' in r;
const semMarcas = L => process.env.TUDO ? L : L.filter(r => !marca(r));
// As linhas do servidor vão cifradas: só sai a que, lida por um telemóvel (L, com tudo), é mesmo uma marca.
const semMarcasNoServidor = (S, L) => { if (process.env.TUDO) return S; const m = new Set(L.filter(marca).map(r => r.id)); return S.filter(x => !m.has(x.id)); };
module.exports = { marca, semMarcas, semMarcasNoServidor };
