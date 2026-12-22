/* Português do Brasil: a app trata por «você» e nunca mistura com «tu».
   Passa todas as frases de lang.js e das novidades pelas regras de i18n.js e falha se sobrar uma forma de «tu», uma
   ordem na forma de «tu» ou uma palavra só europeia. Também garante que as frases que contam («a app escolhe») não
   passam a ordens. Uso: node tests/assistente/brasil.test.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const APP = process.env.APP || path.join(__dirname, '..', '..', process.env.PASTA || 'web-beta');
const el = {}, ctx = { location: { search: '', pathname: '/' }, navigator: { language: 'pt-BR' }, localStorage: { getItem: () => null, setItem() {}, removeItem() {}, key() {} }, document: { documentElement: el }, addEventListener() {}, console };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(APP, 'i18n.js'), 'utf8').split('// ---------- translation: whole or nothing')[0] + ';this.trBR = trBR', ctx);
const src = fs.readFileSync(path.join(APP, 'lang.js'), 'utf8'), all = new Set(); let ok = 0, bad = 0;
for (const m of src.matchAll(/\[("(?:[^"\\]|\\.)*"),\s*"/g)) try { all.add(JSON.parse(m[1])); } catch (e) { }
const say = (c, t) => { if (c) ok++; else { bad++; console.log('FALHOU  ' + t); } };
say(all.size > 1800, `só foram lidas ${all.size} frases`);
// no word of the language of today ends like this without being "tu"
const TU = /(?<![\wà-ÿ])(\p{L}{2,}(?:aste|este|iste)|\p{L}{2,}(?:ares|eres|ires)|és|vais|tu|ti|te|contigo|\p{L}+-te|teus?|tuas?|estás|sabes|queres|podes|tens|fazes|usas|uses|trocas|conheces|dizes|vês|gostas|achas|escolhes|perdes|ficas|abres|falas|tocas|carregas|escreves|guardas|respondes|mudavas|gémeos?|utilizador(?:es)?|cronómetro)(?![\wà-ÿ])/giu;
const NOT_TU = /^(este|deste|neste|teste|celulares|familiares|caracteres|lugares|mulheres|colheres|quaisquer|horários|militares|vulgares|regulares|irregulares|alimentares|similares|azares|pares|ares|haste|leste|resiste|existe|consiste|insiste|assiste|triste|bastante|contraste|desgaste|afaste|gaste|teste|preste|oeste|veste|semelhantes)$/i;
for (const s of all) { const b = ctx.trBR(s), h = [...b.matchAll(TU)].map(m => m[1]).filter(w => !NOT_TU.test(w)); say(!h.length, `«${h.join('», «')}» em: ${b.slice(0, 160)}`); say(!/você você|\b(o|ao|do|no) tela\b|\b[Aa] app (ofereça|mostre|escolha|use|pergunte|diga|abra|salve|toque|corrija|tente)\b|tela (bloquead|ligad)o\b|que ditas\b|\b(o|os|um|uns|dois|do|dos|ao|aos|no|nos|pelo|cada um|outro|outros|primeiro|segundo|último|próximo|mesmo|algum|nenhum|este|esse|seu|seus|quantos|muitos) mamadeiras?\b/.test(b), 'mal formada: ' + b.slice(0, 160)); }
// orders
for (const [a, b] of [
  ['Para apagar a conta, o servidor tem de saber que és tu: inicia sessão com a mesma conta Google. A seguir, a app pede-te para confirmar.', 'Para apagar a conta, o servidor tem de saber que é você: inicie sessão com a mesma conta Google. A seguir, a app pede para você confirmar.'],
  ['O início de sessão criou esta conta no servidor. Se não a vais usar, podes apagá-la.', 'O início de sessão criou esta conta no servidor. Se você não for usá-la, você pode apagá-la.'],
  ['tenta de novo', 'tente de novo'], ['Repete a frase', 'Repita a frase'], ['Aceita só se o convite veio de alguém que conheces', 'Aceite só se o convite veio de alguém que você conhece'],
  ['Corrige o que estiver mal e guarda. Fica anotado neste telemóvel.', 'Corrija o que estiver mal e salve. Fica anotado neste celular.']
]) say(ctx.trBR(a) === b, `«${a}»\n        saiu     ${ctx.trBR(a)}\n        esperado ${b}`);
// sentences that tell something stay as they are
for (const s of ['A app escolhe a melhor.', 'A app mostra o que percebeu', 'Cada um apaga-se aqui.', 'O servidor não responde', 'Conta apagada', 'Aponta para mostrar o que quer', 'Junta duas palavras', 'Segura bem a cabeça', 'Se come bem, está tudo bem']) say(ctx.trBR(s) === s, `mudou uma frase que conta: ${s} → ${ctx.trBR(s)}`);
console.log(`${ok}/${ok + bad} verificações passaram`); process.exit(bad ? 1 : 0);
