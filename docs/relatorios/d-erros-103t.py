#!/usr/bin/env python3
"""Erros de propósito na rede de segurança dos medicamentos (T-103t). Cada um é posto numa cópia de web-beta e o teste
tests/assistente/rede.test.js tem de o apanhar. Primeiro corre a cópia limpa: se não passar, nada do resto vale.
    python3 docs/relatorios/d-erros-103t.py"""
import os, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
E = [
 ('R1 grava sem passar pela confirmação', 'ledger.js', 'if (mdGate()) return;', ''),
 ('R2 a negação e a correção não esvaziam a dose', 'rede.js', '|| R.no || MD_UNSURE.test(mdFlat(t)) || R.many ||', '|| R.many ||', '|| mdOdd(p) || mdBroken(t) || !mdSimple(t)) return', '|| mdOdd(p)) return'),
 ('R3 duas quantidades não esvaziam a dose', 'rede.js', 'R.Q.length !== 1', 'R.Q.length < 1', '|| mdOdd(p) || mdBroken(t) || !mdSimple(t)) return', '|| mdOdd(p)) return'),
 ('R4 dois medicamentos não esvaziam a dose', 'rede.js', '|| names.size > 1 || meds.size > 1 ||', '||', '|| mdOdd(p) || mdBroken(t) || !mdSimple(t)) return', '|| mdOdd(p)) return'),
 # há duas guardas para isto: a antiga (r._dq, posta por ledger.js) e a nova (mdOdd). Tirar só uma não muda nada no ecrã; tiram-se as duas
 ('R5 dose fora do habitual já escrita', 'rede.js', '|| mdOdd(p) || mdBroken(t) || !mdSimple(t)) return', '|| !mdSimple(t)) return', 'if (r._dq || r._hv ||', 'if ('),
 ('R6 sem aviso depois dos conselhos de saúde', 'answer.js', 'mdCard(text) + `', '`'),
 ('R7 a mesma toma à mesma hora não pergunta', 'rede.js', 'Math.abs(x.ts - r.ts) <= 30 * 60e3', 'false'),
 ('R8 um «sim» só guarda tudo em mãos livres', 'rede.js', "const mdOk = r =>", "const mdOk = r => lgHands() || (r =>", ),
 ('R9 a dose vem preenchida com o que se ouviu (T-103v)', 'rede.js', "const dose = r._mdin ? r._mdin.dose : mdChosen(r), none", "const dose = r._mdin ? r._mdin.dose : mdChosen(r) || mdDose(r), none"),
 ('R10 confirma sem escolher a dose (T-103v)', 'rede.js', "if (!dose && !none) { toast(", "if (false) { toast("),
 ('R11 cancelar não diz o que se perdeu', 'app.js', 'mdLost(); document', 'document'),
 ('R12 a frase original não aparece', 'rede.js', '<p class="mdsaid" data-notr>«${esc(mdQuote(r))}»</p>', ''),
 ('R13 letra pequena', 'app.css', '#sheet .mdf .mdin{display:block;width:100%;margin-top:.2rem;min-height:3.4rem;font-size:1.7rem', '#sheet .mdf .mdin{display:block;width:100%;margin-top:.2rem;min-height:3.4rem;font-size:1rem'),
 ('R15 parte por explicar sem aviso', 'rede.js', 'if (!out.length) for (const c of mdLooseLeft', 'if (false) for (const c of mdLooseLeft'),
 ('R16 segunda toma sem aviso', 'rede.js', "out.push({ key: '+', name: '', plus: 1 })", "void 0"),
 ('R17 23:40 dito depois da meia-noite fica com a hora de agora', 'rede.js', '[at(x, h.m, 0), at(x, h.m, 1)]).filter(t => t <= now + 60e3)', '[at(x, h.m, 0), now]).filter(t => t <= now + 60e3)'),
 ('R18 toma contada dentro de uma pergunta (G1)', 'rede.js', 'if (mdTold(t)) return false;', ''),
 ('R19 o aviso só lê 300 letras (G2)', 'answer.js', "askState.full = String(text || '').trim();", "askState.full = text = String(text || '').trim().slice(0, 300);"),
 ('R20 os botões por baixo da barra (G3)', 'app.css', '#sheet .mdbar{position:static;box-shadow:none}', '#sheet .mdbar{margin-top:-7rem;height:9rem}'),
 ('R21 letra de vitamina que ninguém disse (G4)', 'rede.js', "const mdLetter = (t, c) => ", "const mdLetter = (t, c) => true || "),
 ('R22 a tarde não conta na hora (G5)', 'rede.js', "h = h % 12 + 12; else", "h = h; else"),
 ('R23 ontem não conta (G5)', 'rede.js', "if (D) return Math.min(at(h.h, h.m, 1), now);", ""),
 ('R24 um «sim» em mãos livres grava com o que se ouviu (T-103v)', 'rede.js', "tr('Falta a dose. Escolhe-a no ecrã.')));", "tr('Falta a dose. Escolhe-a no ecrã.'))).then(() => micStart({ onEnd: () => { EXTRA_ACTIONS.mdheard({ v: mdDose(r) }); mdGo({ v: '' }); } }));"),
 ('R25 hora mudada para cima de outra toma não pergunta (m7)', 'rede.js', "if (t && (t.id || 'x') !== seen) return mdOpen(i);", ";"),
 ('R26 a correção falada não esvazia a dose (m8)', 'rede.js', "|| (lgCtx.said2 || []).length || mdOdd(p)", "|| mdOdd(p)"),
 ('R27 dose mudada depois de confirmada (m9)', 'rede.js', "[r.name || '', r.dose || '', r.ts].join('|')", "[r.name || '', r.ts].join('|')"),
 ('R28 o atalho da vitamina grava logo (m12)', 'extras.js', "lgBegin(c.n, true); lgDraft = []; lgW = null; EXTRA_ACTIONS.mdadd({ v: m.name }); return true;", "A.given({ v: m.id }); return true;"),
 ('R29 o formulário de corrigir traz a dose ouvida (T-103v)', 'ledger.js', "...(r.k === 'med' ? { dose: mdChosen(r) } : {})", "...{}"),
 ('R35 «Não sei a dose» não chega para gravar (T-103v)', 'rede.js', "mdnodose() { mdPick('', true); }", "mdnodose() { mdPick('', false); }"),
 ('R36 o botão «Ouvi» com uma quantidade incompleta (T-103v)', 'rede.js', "|| mdBroken(t) ||", "||"),
 ('R37 a lista mostra a dose por escolher (T-103v)', 'rede.js', "dose: mdOk(r) ? r.dose : mdChosen(r) || tr('dose por confirmar') });", "dose: r.dose || tr('dose por confirmar') });"),
 ('R38 escrever não desfaz «Não sei a dose» (T-103v)', 'rede.js', "addEventListener('input', e => { if (e.target && e.target.id === 'mddose') mdPick(null, false); });", ""),
 ('R39 a dose ouvida é dita em voz alta (T-103v)', 'rede.js', "lgSay(`${r.name || tr('um medicamento')}, ", "lgSay(`${r.name || tr('um medicamento')}, ${mdDose(r)}, "),
 ('R30 sem a linha «não percebi nenhum medicamento»', 'rede.js', "return m + mdNone(!!m);", "return m;"),
 ('R31 uma pergunta que fala de um medicamento não diz nada', 'rede.js', "if (mdOnlyAsk(text)) return N.list.length || N.gen ? mdLine('Esta pergunta não registou nenhuma toma.', 'mdask') : '';", "if (mdOnlyAsk(text)) return '';"),
 ('R32 hora duvidosa sem pedido para a confirmar', 'rede.js', "${r._hq || tm.ask || R.H.length > 1 ||", "${r._hq || R.H.length > 1 ||"),
 ('R33 dose escrita em frases que não são simples (D1)', 'rede.js', '|| mdOdd(p) || mdBroken(t) || !mdSimple(t)) return', '|| mdOdd(p)) return'),
 ('R34 a quantidade longe do nome conta como dose (D1b)', 'rede.js', "if (!gap || !(q1 < m0", "if (false && !(q1 < m0"),
 ('R14 nome desconhecido sem aviso', 'rede.js', 'for (const w of mdStrange(text))', 'for (const w of [])'),
]
SO = sys.argv[1].split(',') if len(sys.argv) > 1 else None
def corre(e):
    d = tempfile.mkdtemp(prefix='erros-103t-'); w = os.path.join(d, 'web'); shutil.copytree(os.path.join(R, 'web-beta'), w)
    if e:
        f = os.path.join(w, e[1]); s = open(f, encoding='utf-8').read()
        if e[0].startswith('R8 '):
            a = "mdOk = r => r._mdok != null && r._mdok === mdSign(r)"; b = "mdOk = r => lgHands() || r._mdok != null && r._mdok === mdSign(r)"
        else: a, b = e[2], e[3]
        if s.count(a) != 1: return e[0], 'NÃO APLICADO (%d)' % s.count(a), ''
        s = s.replace(a, b)
        if len(e) > 4:
            if s.count(e[4]) != 1: return e[0], 'NÃO APLICADO', ''
            s = s.replace(e[4], e[5])
        open(f, 'w', encoding='utf-8').write(s)
    p = subprocess.run(['node', os.path.join(R, 'tests/assistente/rede.test.js')] + (['--sem500'] if e and not e[0].startswith('R3 ') else []), env={**os.environ, 'PARA': w}, capture_output=True, text=True, timeout=900)
    L = [l for l in p.stdout.split('\n') if '✗' in l]; shutil.rmtree(d)
    return (e[0] if e else 'sem erros'), 'apanhado' if p.returncode else 'passou', (L[0].strip()[:170] if L else p.stdout.strip().split('\n')[-1])
if __name__ == '__main__':
    b = corre(None); print('base:', b[1], '·', b[2])
    if b[1] != 'passou': sys.exit('A base limpa não passa: os erros não provam nada.')
    with ThreadPoolExecutor(3) as x: rs = list(x.map(corre, [e for e in E if not SO or e[0].split()[0] in SO]))
    for r in rs: print(' · '.join(r))
    n = sum(r[1] == 'apanhado' for r in rs); print('%d de %d apanhados' % (n, len(rs))); sys.exit(0 if n == len(rs) else 1)
