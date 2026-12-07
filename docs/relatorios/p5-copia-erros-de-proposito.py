# Versão 101: erros introduzidos de propósito numa cópia de web-beta, para ver se tests/assistente/copia.test.js os apanha.
# A a J: os erros da verificação independente da Parte 3 (copiados do script dela, sem mudanças).
# K a M: novos, para as correções da versão 101 (vários bebés e a chave desaparecida no browser).
# Uso: python3 p5-copia-erros-de-proposito.py <letra> <pasta da cópia de web-beta>
import sys
k, d = sys.argv[1], sys.argv[2]
p = d + '/backup.js'; s = open(p).read()
def sub(old, new):
    global s
    if s.count(old) != 1: sys.exit(f'erro {k}: texto não encontrado: {old[:50]}')
    s = s.replace(old, new)
if k == 'A':  # PBKDF2 com 100 000 voltas em vez de 250 000
    sub("BK_IT = 250000", "BK_IT = 100000")
elif k == 'B':  # palavra-passe mínima de 12 caracteres (recusa palavras-passe válidas de 8 a 11)
    sub("BK_MIN = 8;", "BK_MIN = 12;")
elif k == 'C':  # lembrete do browser escondido só 3 dias em vez de 7
    sub("Date.now() - st.nag < 7 * BK_DAY) return '';", "Date.now() - st.nag < 3.5 * BK_DAY) return '';")
elif k == 'D':  # a palavra-passe fica guardada em sessionStorage
    sub("const salt = crypto.getRandomValues(new Uint8Array(16)), key", "try { sessionStorage.setItem('bkp', p1); } catch (e) { } const salt = crypto.getRandomValues(new Uint8Array(16)), key")
elif k == 'E':  # aviso só aos 10 dias em vez de 7 (em Hoje e na folha)
    sub("if (!(fail || d == null || d >= 7)) return '';", "if (!(fail || d == null || d >= 10)) return '';")
elif k == 'F':  # depois de uma falha espera 24 h em vez de 15 min
    sub("Date.now() - st.errAt < 15 * 60e3", "Date.now() - st.errAt < 24 * 3600e3")
elif k == 'G':  # repor ressuscita os apagados: um apagado (x) na cópia ou cá é tratado como ausente
    sub("const l = recs.get(r.id);", "const l0 = recs.get(r.id), l = l0 && l0.x ? null : l0;")
elif k == 'H':  # a chave guardada pode ser lida de volta (extractable true)
    sub("{ name: 'AES-GCM', length: 256 }, false,", "{ name: 'AES-GCM', length: 256 }, true,")
elif k == 'I':  # a cópia a cada 20 só conta registos novos de hoje (ignora edições antigas): usa ts em vez de u
    sub("if ((r.u || 0) > t) n++;", "if ((r.ts || 0) > t) n++;")
elif k == 'J':  # desligar as copias nao apaga a chave guardada
    sub("async bkoff() { try { await bkKeyPut(null); } catch (e) { } ", "async bkoff() { ")
elif k == 'K':  # «ficam 7» volta a contar as cópias de todos os bebés
    sub("mine = l.map(f => f.name).filter(n => BK_MINE_RE.test(n)).sort();", "mine = l.map(f => f.name).filter(n => n.startsWith(BK_PRE) && n.endsWith('.json')).sort();")
elif k == 'L':  # «Desligar» num bebé larga a pasta de todos
    sub("bkState().mode === 'folder' && !bkOthers().length) bkFolder('forget')", "bkState().mode === 'folder') bkFolder('forget')")
elif k == 'M':  # no browser, a chave desaparecida volta a não ser dita
    sub("if (!(await bkKeyGet())) { bkSet({ err: 'no-key', errAt: Date.now() }); renderBkWarn(); }", "")
else: sys.exit('?')
open(p,'w').write(s); print('erro', k, 'aplicado')
