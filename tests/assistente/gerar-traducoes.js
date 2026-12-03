/* Writes docs/traducoes/<língua>.md: every text of the app and of the guide, the European Portuguese next to each
   language, read from the version served at url (web-beta). The Brazilian Portuguese comes from the rules in i18n.js.
   Uso: node tests/assistente/gerar-traducoes.js [url]   (por omissão http://127.0.0.1:8767/) */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const url = process.argv.slice(2).find(a => a.startsWith('http')) || 'http://127.0.0.1:8767/';
const out = path.join(__dirname, '..', '..', 'docs', 'traducoes');
const NAME = { en: 'Inglês (Reino Unido)', es: 'Espanhol (Espanha)', fr: 'Francês (França)', 'pt-BR': 'Português do Brasil' };
const cell = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');

(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.addInitScript(() => { localStorage.setItem('bt:lang', '"pt"'); localStorage.setItem('bt:ver', '1'); });
  await p.goto(url); await p.waitForTimeout(500);
  const data = await p.evaluate(() => {
    const seen = new Set(), rows = [];
    for (const r of TR) if (!seen.has(r[0])) { seen.add(r[0]); rows.push([r[0], r[1], r[2], r[3], trBR(r[0])]); }
    const kb = KB.map(e => ({ id: e.id, pt: [e.t, e.b.join(' ')], en: KB_L.en && KB_L.en[e.id], es: KB_L.es && KB_L.es[e.id], fr: KB_L.fr && KB_L.fr[e.id], br: [trBR(e.t), trBR(e.b.join(' '))] }));
    return { rows, kb };
  });
  await b.close();
  fs.mkdirSync(out, { recursive: true });
  const col = { en: 1, es: 2, fr: 3, 'pt-BR': 4 };
  for (const l of Object.keys(col)) {
    const L = [`# Textos da app: ${NAME[l]}`, '',
      'Gerado por `node tests/assistente/gerar-traducoes.js` a partir de `web-beta/lang.js` e do guia. Não editar à mão: as alterações fazem-se em `lang.js` (ou nos ficheiros do guia) e o ficheiro volta a ser gerado.',
      l === 'pt-BR' ? 'O português do Brasil não tem colunas próprias: vem do texto europeu com as regras de `trBR` em `web-beta/i18n.js`.' : '',
      'As partes entre chavetas ({a}, {n}…) são valores (números, horas, nomes) que a app põe no lugar.', '',
      `## Ecrãs, folhas, avisos e resumos (${data.rows.length} textos)`, '', `| Português (Portugal) | ${NAME[l]} |`, '|---|---|'];
    for (const r of data.rows) L.push(`| ${cell(r[0])} | ${cell(r[col[l]])} |`);
    L.push('', `## Guia (${data.kb.length} temas)`, '', `| Português (Portugal) | ${NAME[l]} |`, '|---|---|');
    for (const e of data.kb) {
      const t = l === 'pt-BR' ? e.br : e[l] ? [e[l][0], (e[l][3] || []).join(' ')] : ['', ''];
      L.push(`| **${cell(e.pt[0])}** | **${cell(t[0])}** |`, `| ${cell(e.pt[1])} | ${cell(t[1])} |`);
    }
    fs.writeFileSync(path.join(out, l + '.md'), L.filter((x, i) => x !== '' || L[i - 1] !== '').join('\n') + '\n');
    console.log(l, data.rows.length, 'textos ·', data.kb.length, 'temas');
  }
})();
