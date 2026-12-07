#!/usr/bin/env python3
# Parte 4: erros introduzidos de propósito numa cópia, para ver se tests/assistente/servidor.test.js (erros 1 a 4) e
# tests/servidor/esquema.sh (erros 5 e 6, num Postgres local) os apanham.
# Uso: python3 p4-erros-de-proposito.py <número do erro> <pasta da cópia, com web-beta/ e supabase/>
import sys
k, d = int(sys.argv[1]), sys.argv[2]
C = d + '/web-beta/cloud.js'; Q = d + '/supabase/schema.sql'
def sub(p, old, new):
    s = open(p).read()
    if s.count(old) != 1: sys.exit(f'erro {k}: texto não encontrado')
    open(p, 'w').write(s.replace(old, new))
if k == 1:  # uma função sem permissão aparece como «Pronto.»
    sub(C, "den = fs.filter(f => c.fns.includes(f) && c.denied.includes(f));", "den = [];")
elif k == 2:  # um servidor com o esquema antigo aparece como erro de ligação, sem dizer o que fazer
    sub(C, "if (e.code === 'PGRST202' || e.status === 404) return { net: 'ok', old: true, fns: [], denied: [] };", "")
elif k == 3:  # uma resposta que não se percebe passa como se estivesse tudo certo
    sub(C, "if (!j || typeof j !== 'object' || !Array.isArray(j.fns)) return { net: 'ok', v: null, fns: [], denied: [], bad: true };", "if (!j || typeof j !== 'object' || !Array.isArray(j.fns)) return { net: 'ok', v: SCHEMA_WANT, fns: SRV_FEATS.flatMap(x => x[1]), denied: [] };")
elif k == 4:  # um esquema mais antigo do que a app espera não é assinalado
    sub(C, "c.v >= SCHEMA_WANT]);", "true]);")
elif k == 5:  # schema_version() sem permissão para a app (anon)
    sub(Q, "grant execute on function public.schema_version() to anon, authenticated;", "grant execute on function public.schema_version() to authenticated;")
elif k == 6:  # as permissões são vistas para o dono das funções, não para a app: nada aparece em «denied»
    sub(Q, "not has_function_privilege(who, oid, 'EXECUTE')", "not has_function_privilege('postgres', oid, 'EXECUTE')")
else:
    sys.exit('erro desconhecido')
print(f'erro {k}: aplicado')
