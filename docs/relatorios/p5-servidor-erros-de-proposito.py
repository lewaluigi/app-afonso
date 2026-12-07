#!/usr/bin/env python3
# Versão 101: os erros de propósito da verificação independente da Parte 4 (A a I), corridos contra os testes reforçados.
# Copiados do script do verificador; o F e o I foram adaptados ao código novo (o texto que mudavam já não existe),
# com o mesmo efeito: o F conta uma função com o mesmo nome noutro esquema ou com outros argumentos, o I ignora «denied».
# Uso: p5-servidor-erros-de-proposito.py <letra> <cópia com web-beta/ e supabase/>
import sys
k, d = sys.argv[1], sys.argv[2]
C = d + '/web-beta/cloud.js'; Q = d + '/supabase/schema.sql'; L = d + '/web-beta/lang.js'
def sub(p, old, new):
    s = open(p).read()
    if s.count(old) != 1: sys.exit(f'erro {k}: texto não encontrado ({s.count(old)})')
    open(p, 'w').write(s.replace(old, new))
if k == 'A':  # a cópia do diagnóstico leva o nome da família e as chaves
    sub(C, "'Recusadas: ' + (c.denied || []).join(', ')]", "'Recusadas: ' + (c.denied || []).join(', '), 'Família: ' + JSON.stringify(syncCfg)]")
elif k == 'B':  # sem rede (navigator.onLine falso) aparece como esquema antigo e manda atualizar o servidor
    sub(C, "if (!navigator.onLine) return { net: 'offline' };", "if (!navigator.onLine) return { net: 'ok', old: true, fns: [], denied: [] };")
elif k == 'C':  # a app deixa de verificar uma função que usa (fam_delete)
    sub(C, "['fam_create', 'rec_pull', 'rec_push', 'fam_delete']]", "['fam_create', 'rec_pull', 'rec_push']]")
elif k == 'D':  # «Pronto.» deixa de estar traduzido (fica em português em en, es, fr)
    sub(L, '["Pronto.", "Ready.", "Listo.", "Prêt."]', '["Pronto.x", "Ready.", "Listo.", "Prêt."]')
elif k == 'E':  # correr schema.sql outra vez apaga os registos
    sub(Q, "create table if not exists public.rec (", "drop table if exists public.rec cascade;\ncreate table public.rec (")
elif k == 'F':  # schema_version() conta funções de qualquer esquema, não só de public
    sub(Q, "pg_catalog.to_regprocedure(w.sig) as oid", "(select p.oid from pg_proc p where p.proname = w.f limit 1) as oid")
elif k == 'G':  # um 401/403 (sem permissão para schema_version) aparece como «Sem ligação»
    sub(C, "return e.status ? { net: 'error', status: e.status } : { net: 'offline' };", "return e.status >= 500 ? { net: 'error', status: e.status } : { net: 'offline' };")
elif k == 'H':  # a app passa a esperar a versão 2 do esquema sem o schema.sql mudar (controlo: deve ser apanhado)
    sub(C, "const SCHEMA_WANT = 1;", "const SCHEMA_WANT = 2;")
elif k == 'I':  # «denied» deixa de ser lido: uma função recusada aparece como «Pronto.»
    sub(C, "return { net: 'ok', v: j.v, fns: j.fns, denied: j.denied };", "return { net: 'ok', v: j.v, fns: j.fns, denied: [] };")
else: sys.exit('desconhecido')
print(f'erro {k}: aplicado')
