'use strict';
/* Atualização cortada a meio: que nomes novos usa um ficheiro que só existem na versão nova de outro? node docs/relatorios/f-nomes-entre-ficheiros.js <commit antigo> */
const { execSync } = require('child_process'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), V = process.argv[2] || '4f6e1c3';
const F = fs.readdirSync(R + '/web-beta').filter(f => f.endsWith('.js') && !/^(sw|jsqr)/.test(f)), lim = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;{}])\/\/[^\n]*/g, '$1');
const novo = {}, velho = {}; for (const f of F) { novo[f] = lim(fs.readFileSync(`${R}/web-beta/${f}`, 'utf8')); try { velho[f] = lim(execSync(`git show ${V}:web-beta/${f}`, { cwd: R, stdio: ['ignore', 'pipe', 'ignore'] }).toString()); } catch (e) { velho[f] = ''; } }
const nomes = s => { const o = new Set(); for (const m of s.matchAll(/^(?:async )?(?:const|let|var|function\*?|class) +([\w$]+)/gm)) o.add(m[1]); for (const m of s.matchAll(/^(?:const|let) [^\n]*/gm)) for (const x of m[0].matchAll(/, ([\w$]+) = /g)) o.add(x[1]); return o; };
const antes = new Set(F.flatMap(f => [...nomes(velho[f])])); for (const g of F) for (const n of nomes(novo[g])) { if (antes.has(n) || n.length < 4) continue;
  for (const f of F) if (f !== g) { const k = (novo[f].match(new RegExp('(?<![\\w$.\'"-])' + n.replace(/\$/g, '\\$') + '(?![\\w$\'":-])', 'g')) || []).length, t = (novo[f].match(new RegExp('typeof ' + n + '\\b', 'g')) || []).length; if (k && !nomes(novo[f]).has(n)) console.log(`${n} (${g}) em ${f}: ${k} usos, ${t} com typeof`); } }
