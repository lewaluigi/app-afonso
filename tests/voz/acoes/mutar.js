'use strict';
/* Erros de propósito, um de cada vez, numa cópia da app: o ensaio indicado tem de falhar. Não corre no «Verificar tudo» (demora).
   Uso: node tests/voz/acoes/mutar.js [número] */
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const R = path.join(__dirname, '../../..'), A = ['tests/voz/acoes/acoes.js'], P = c => ['tests/assistente/t107-voz-acoes.test.js', c], S = c => ['tests/assistente/t107-voz-sono.test.js', c], Q = c => ['tests/assistente/t107-voz-quanto.test.js', c], M = [
  ['um nome solto numa conversa conta como ordem', 'vozacoes.js', 'if (left() || first && first.join)', 'if (false)', A],
  ['a frase não tem de ser toda a ordem', 'vozacoes.js', "return x.re = new RegExp('^(?:' + s", "return x.re = new RegExp('(?:' + s", A],
  ['«não, para azul» não corrige a ordem de antes', 'vozacoes.js', 'if (fix) { const p = out.pop(); got.i = p.i; }', '', A],
  ['«esquece» não desfaz a ordem dita', 'vozacoes.js', "{ out.pop(); got = 'off'; e = j; break; }", "{ got = 'off'; e = j; break; }", A],
  ['não pergunta antes de mudar um valor do bebé', 'vozacoes.js', 'if (!await vaAskFirst(c)) return', 'if (false) return', P('confirma')],
  ['o Anular das ordens não repõe nada', 'vozacoes.js', 'function vaPutBack(u) {\n', 'function vaPutBack(u) {\n  return;\n', P('navegar')],
  ['em Só ver as ordens mexem na mesma', 'vozacoes.js', 'if (VIEWER() && !VIEW_OK.has(c.a)) return', 'if (false) return', P('soVer')],
  ['carrega no primeiro botão parecido, e não no certo', 'vozacoes.js', '|askalertseen|msopen)$/;', '|askalertseen|msopen|q)$/;', P('folha')],
  ['uma ordem na mesma frase passa à frente do sinal de alarme', 'vozacoes.js', ".intent === 'alarm') return false; if (L.every", ".intent === 'nada') return false; if (L.every", P('perigo')],
  ['o que sobra da frase perde-se', 'vozacoes.js', 'if (rest) return (talk ? lgTalk : lgSubmit)(rest, voice);', '', P('juntas')],
  ['uma palavra solta ouvida faz logo', 'vozacoes.js', 'L[0].ask = 1;', ';', P('umaPalavra')],
  ['a emergência só se vê depois das ordens', 'ledger.js', '  if (lgTox(text, { voice })) return;\n', '', P('perigo')],
  ['a dose ouvida fica já escolhida', 'rede.js', 'aria-pressed="${dose === heard}"', 'aria-pressed="true"', P('medicamento')],
  ['o segundo sono da frase perde-se', 'ledger.js', 'if (M.length < 2) return text;', 'return text;', S('ler')],
  ['não pergunta a que horas acordou', 'ledger.js', "r._hq = { why: 'end' };", ';', S('ler')],
  ['a hora de acordar não puxa o início do sono', 'ledger.js', '{ r.end = t; r.ts = t - len; }', '{ r.end = t; }', S('folha')],
  ['em onças, «quatro» fica em mililitros', 'vozacoes.js', "u === 'oz' || !u && OZ ?", "u === 'oz' ?", Q('oncas')],
  ['«cento e vinte, não, noventa» fica com o primeiro', 'vozacoes.js', 'if (ans && ans.e === k) {', 'if (false) {', Q('corrige')],
  ['o que sobra de uma resposta é ignorado', 'vozacoes.js', "return no(); if (rest) setTimeout", "; if (rest) setTimeout", Q('corrige')],
  ['450 ml guarda-se sem perguntar', 'vozacoes.js', "ml > (typeof BT_BIG === 'number' ? BT_BIG : 400)", 'ml > 9999', Q('grande')],
  ['«para o peito» troca de lado', 'vozacoes.js', "|| F.length))) break; /*", "|| F.length))) ; /*", Q('paraOPeito')],
  ['«troca de mama» muda quem regista', 'vozacoes.js', "lc !== 'en' && !N.own.has('mama')", 'false', Q('outraCoisa')],
  ['«o céu está estrelado» muda as cores', 'vozacoes.js', "if (/^(?:setcor|settheme)$/.test(c.a) && / (?:esta|", "if (false && / (?:esta|", Q('outraCoisa')],
  ['as palavras do nome de um medicamento perdem-se', 'vozacoes.js', 'K[k + q].cut = K[k + q].join = false;', ';', Q('dado')],
  ['a quantidade dita com o fim não é do biberão', 'vozacoes.js', 'const n = after(y2), b = n ? null : before(k);', 'const n = null, b = null;', Q('comOFim')],
  ['as ações «confirma» correm sem perguntar', 'vozacoes.js', "if (c.ask || R.how === 'C' || R.how === 'c' &&", "if (c.ask || R.how === 'z' &&", ['tests/assistente/t107-voz-confirma.test.js']],
  ['uma só ação perde a pergunta', 'vozacoes.js', '\nlgmissclear¦C¦', '\nlgmissclear¦l¦', ['tests/assistente/t107-voz-confirma.test.js']],
  ['«já posso pôr o timer?» começa um cronómetro', 'vozacoes.js', '|posso|podemos|devo|', '|', ['tests/voz/acoes/cronometros.js']],
  ['«e deixou 30» é ignorado', 'vozacoes.js', 'if (f > 0) return [null, f, T];', '', ['tests/voz/acoes/cronometros.js']],
  ['«não, afinal vai mamar» é ignorado', 'vozacoes.js', 'if (c.bell == null && !c.kill) q = second(c, q);', '', ['tests/voz/acoes/cronometros.js']],
  ['ao vivo, «esquerda, não,» cancela antes de se ouvir o resto', 'vozacoes.js', "if (c.do === 'cancel' && c.fresh && c.open) return false;", '', ['tests/assistente/t107-voz-quanto.test.js']],
  ['as gotas ditas com «marca como dada» perdem-se', 'vozacoes.js', "if (rest && L.length === 1 && L[0].a === 'given')", 'if (false)', ['tests/assistente/t107-voz-quanto.test.js']],
  ['o que se diz a mais na resposta perde-se', 'vozacoes.js', "if (rest) setTimeout(() => { if (!document.body.classList.contains('open')) lgSubmit(rest, true); }, 60);", "", ['tests/assistente/t107-voz-quanto.test.js']],
  ['uma resposta com duas quantidades é aceite', 'vozacoes.js', "if (C.length > 1 || rest && !told", "if (rest && !told", ['tests/assistente/t107-voz-quanto.test.js']],
  ['quantidade sem nome com biberão e tirar leite vai para o primeiro', 'vozacoes.js', "L.length === 1 && L[0].kind", "L.length && L[0].kind", ['tests/assistente/t107-voz-quanto.test.js']],
  ['a resposta a «Quanto bebeu?» vai para o medicamento da mesma folha', 'vozacoes.js', "if (!vaIn() || !VT.qs.length || /^(?:which|woke)$/", "if (true || /^(?:which|woke)$/", ['tests/assistente/t107-voz-quanto.test.js']],
  ['com «Quanto bebeu?» aberto, dizer o medicamento muda a dose', 'vozacoes.js', "if (!r || i < 0) return r;", "return r;", ['tests/assistente/t107-voz-quanto.test.js']],
  ['«cinco ml» vai para o biberão sem perguntar', 'vozacoes.js', "return vaWhose();\n  if (c.milk)", ";\n  if (c.milk)", ['tests/assistente/t107-voz-quanto.test.js']],
  ['«já bebeu tudo» não acaba o biberão a contar', 'vozacoes.js', "if (!d && has('bottle') && !has('breast') && !out.length)", "if (false)", ['tests/assistente/t107-voz-quanto.test.js']]
];
let mau = 0; M.forEach(([n, f, a, b, e], i) => {
  if (process.argv[2] && +process.argv[2] !== i + 1) return; const d = fs.mkdtempSync(path.join(os.tmpdir(), 'mutar-')); fs.cpSync(path.join(R, 'web-beta'), d, { recursive: true });
  const t = fs.readFileSync(path.join(d, f), 'utf8'); if (t.split(a).length !== 2) { mau++; console.log(`✗ ${i + 1} ${n}: o sítio do erro mudou (${t.split(a).length - 1})`); fs.rmSync(d, { recursive: true }); return; }
  fs.writeFileSync(path.join(d, f), t.replace(a, () => b)); const r = spawnSync('node', [path.join(R, e[0])], { env: { ...process.env, PARA: d, ...(e[1] ? { SO: e[1] } : {}) }, encoding: 'utf8', timeout: 240e3 }); fs.rmSync(d, { recursive: true });
  const l = (r.stdout || '').split('\n').find(x => /✗|inventadas:|erradas:|perdidas:/.test(x)) || ''; if (r.status === 0 || !l) mau++; console.log(`${r.status && l ? '✓ apanhado' : '✗ PASSOU'} ${i + 1} ${n} · ${l.trim().slice(0, 150)}`);
});
process.exit(mau ? 1 : 0);
