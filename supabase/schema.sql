-- Diário do bebé: sincronização por "família", sem contas.
-- O servidor só guarda registos cifrados no telemóvel. Quem não tem o código da família não lê nem escreve.
-- Executar uma vez no SQL Editor do projeto Supabase. Pode ser repetido sem perder dados.

create table if not exists public.fam (
  id text primary key check (id ~ '^[0-9a-f]{40}$'),
  wk text not null check (wk ~ '^[0-9a-f]{64}$'),      -- sha256 da chave de escrita
  created timestamptz not null default now()
);
create sequence if not exists public.rec_seq;
create table if not exists public.rec (
  fam text not null references public.fam(id) on delete cascade,
  id text not null check (length(id) between 1 and 64),
  u bigint not null,                                     -- data da última alteração (ms)
  d text not null check (length(d) <= 400000),           -- registo cifrado (AES-GCM), base64
  seq bigint not null default nextval('public.rec_seq'),
  primary key (fam, id)
);
create index if not exists rec_fam_seq on public.rec (fam, seq);

alter table public.fam enable row level security;
alter table public.rec enable row level security;
revoke all on public.fam, public.rec from anon, authenticated;
revoke all on sequence public.rec_seq from anon, authenticated;

create or replace function public.fam_create(p_fam text, p_wkey text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_fam !~ '^[0-9a-f]{40}$' or length(coalesce(p_wkey, '')) < 32 then raise exception 'bad_request'; end if;
  -- travão contra abuso: no máximo 300 famílias novas por dia em todo o serviço
  if (select count(*) from fam where created > now() - interval '1 day') >= 300 then raise exception 'busy'; end if;
  insert into fam (id, wk) values (p_fam, encode(sha256(convert_to(p_wkey, 'UTF8')), 'hex'));
end $$;

create or replace function public.rec_pull(p_fam text, p_since bigint)
returns table (id text, u bigint, d text, seq bigint)
language sql security definer set search_path = public stable as $$
  select r.id, r.u, r.d, r.seq from rec r where r.fam = p_fam and r.seq > coalesce(p_since, 0) order by r.seq limit 500;
$$;

create or replace function public.rec_push(p_fam text, p_wkey text, p_rows jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare n int; total int; bytes bigint; top bigint;
begin
  if not exists (select 1 from fam where fam.id = p_fam and fam.wk = encode(sha256(convert_to(coalesce(p_wkey, ''), 'UTF8')), 'hex')) then raise exception 'forbidden'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' then raise exception 'bad_request'; end if;
  n := jsonb_array_length(p_rows);
  if n > 200 then raise exception 'too_many'; end if;
  select count(*), coalesce(sum(length(rec.d)), 0) into total, bytes from rec where rec.fam = p_fam;
  if total + n > 60000 then raise exception 'family_full'; end if;
  -- travão de espaço: no máximo 150 MB por família. Um registo com mais de 120 000 caracteres (muito acima
  -- de qualquer registo normal) é ignorado em vez de recusado, para a sincronização não ficar presa nele.
  if bytes + (select coalesce(sum(length(x->>'d')), 0) from jsonb_array_elements(p_rows) x where length(x->>'d') <= 120000) > 150000000 then raise exception 'family_full'; end if;
  insert into rec (fam, id, u, d)
    select p_fam, x->>'id', (x->>'u')::bigint, x->>'d' from jsonb_array_elements(p_rows) x where length(x->>'d') <= 120000
  on conflict (fam, id) do update set u = excluded.u, d = excluded.d, seq = nextval('rec_seq')
    where excluded.u > rec.u;
  select coalesce(max(rec.seq), 0) into top from rec where rec.fam = p_fam;
  return top;
end $$;

create or replace function public.fam_delete(p_fam text, p_wkey text) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from fam where fam.id = p_fam and fam.wk = encode(sha256(convert_to(coalesce(p_wkey, ''), 'UTF8')), 'hex');
  if not found then raise exception 'forbidden'; end if;
end $$;

revoke all on function public.fam_create(text, text), public.rec_pull(text, bigint), public.rec_push(text, text, jsonb), public.fam_delete(text, text) from public;
grant execute on function public.fam_create(text, text), public.rec_pull(text, bigint), public.rec_push(text, text, jsonb), public.fam_delete(text, text) to anon, authenticated;

-- Recuperação de acesso: o segredo da família, cifrado no telemóvel com uma frase escolhida pelo utilizador.
-- O identificador vem do nome de utilizador e da frase; o servidor não conhece nenhum dos dois.
create table if not exists public.vault (
  id text primary key check (id ~ '^[0-9a-f]{64}$'),
  blob text not null check (length(blob) between 20 and 2000),
  created timestamptz not null default now()
);
alter table public.vault enable row level security;
revoke all on public.vault from anon, authenticated;

create or replace function public.vault_put(p_id text, p_blob text) returns void
language plpgsql security definer set search_path = public as $$
begin
  -- travão contra abuso: no máximo 500 entradas novas por dia em todo o serviço
  if not exists (select 1 from vault where id = p_id) and (select count(*) from vault where created > now() - interval '1 day') >= 500 then raise exception 'busy'; end if;
  insert into vault (id, blob) values (p_id, p_blob) on conflict (id) do update set blob = excluded.blob, created = now();
end $$;
create or replace function public.vault_get(p_id text) returns text
language sql security definer set search_path = public stable as $$
  select v.blob from vault v where v.id = p_id;
$$;
create or replace function public.vault_del(p_id text) returns void
language sql security definer set search_path = public as $$
  delete from vault where vault.id = p_id;
$$;
revoke all on function public.vault_put(text, text), public.vault_get(text), public.vault_del(text) from public;
grant execute on function public.vault_put(text, text), public.vault_get(text), public.vault_del(text) to anon, authenticated;

-- Recuperação com Google: a conta Google identifica a pessoa; o segredo da família vai cifrado no telemóvel
-- com uma frase escolhida pela pessoa, por isso nem o Google nem o servidor o conseguem ler.
create table if not exists public.gvault (
  uid uuid primary key,
  blob text not null check (length(blob) between 20 and 2000),
  updated timestamptz not null default now()
);
alter table public.gvault enable row level security;
revoke all on public.gvault from anon, authenticated;

create or replace function public.gvault_put(p_blob text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  insert into gvault (uid, blob) values (auth.uid(), p_blob) on conflict (uid) do update set blob = excluded.blob, updated = now();
end $$;
create or replace function public.gvault_get() returns text
language sql security definer set search_path = public stable as $$
  select g.blob from gvault g where g.uid = auth.uid();
$$;
create or replace function public.gvault_del() returns void
language sql security definer set search_path = public as $$
  delete from gvault where gvault.uid = auth.uid();
$$;
-- Apagar a conta criada pelo início de sessão com o Google (versão 2 do esquema): o acesso guardado e o próprio
-- utilizador do Supabase Auth (o email e o que o Google entregou). Só apaga a conta de quem chama.
create or replace function public.gaccount_del() returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not_signed_in'; end if;
  delete from public.gvault where uid = me;
  delete from auth.users where id = me;
end $$;
revoke all on function public.gaccount_del() from public, anon;
grant execute on function public.gaccount_del() to authenticated;
revoke all on function public.gvault_put(text), public.gvault_get(), public.gvault_del() from public, anon;
grant execute on function public.gvault_put(text), public.gvault_get(), public.gvault_del() to authenticated;

-- Ligação temporária para o pediatra: um resumo cifrado no telemóvel, que o servidor deixa de entregar ao fim de 7 dias.
-- A chave para o ler vai só na ligação (depois do #) e nunca chega ao servidor.
create table if not exists public.share (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{20,40}$'),
  blob text not null check (length(blob) between 20 and 120000),
  del text not null,
  created timestamptz not null default now(),
  expires timestamptz not null
);
revoke all on public.share from anon, authenticated;
-- Como nas outras tabelas: sem políticas, só as funções abaixo lhe chegam, mesmo que um dia alguém dê permissões à tabela.
alter table public.share enable row level security;

create or replace function public.share_put(p_id text, p_blob text, p_del text) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare e timestamptz := now() + interval '7 days';
begin
  delete from share where expires < now();
  -- travão contra abuso: no máximo 500 ligações novas por dia em todo o serviço
  if (select count(*) from share where created > now() - interval '1 day') >= 500 then raise exception 'busy'; end if;
  if length(coalesce(p_del, '')) < 20 then raise exception 'forbidden'; end if;
  insert into share (id, blob, del, expires) values (p_id, p_blob, encode(sha256(convert_to(p_del, 'UTF8')), 'hex'), e);
  return e;
end $$;
create or replace function public.share_get(p_id text) returns json
language plpgsql security definer set search_path = public as $$
begin
  -- as ligações expiradas saem também aqui, e não só quando alguém cria outra
  delete from share where expires < now();
  return (select json_build_object('blob', s.blob, 'exp', s.expires) from share s where s.id = p_id and s.expires > now());
end $$;
create or replace function public.share_del(p_id text, p_del text) returns void
language sql security definer set search_path = public as $$
  delete from share where share.id = p_id and share.del = encode(sha256(convert_to(coalesce(p_del, ''), 'UTF8')), 'hex');
$$;
revoke all on function public.share_put(text, text, text), public.share_get(text), public.share_del(text, text) from public;
grant execute on function public.share_put(text, text, text), public.share_get(text), public.share_del(text, text) to anon, authenticated;

-- Versão do esquema (desde a versão 100 da app). A app pergunta-a em Mais › Ajuda › Diagnóstico do servidor e mostra
-- o que falta: funções que não existem ou que a app não pode chamar. Não lê nem mostra dados de ninguém.
-- Sempre que este ficheiro mudar o que a app precisa, sobe o número abaixo e o SCHEMA_WANT em web-beta/cloud.js.
create or replace function public.schema_version() returns json
language sql security definer set search_path = public, pg_temp stable as $$
  -- each function by its full signature (a share_get(int) in place of share_get(text) counts as missing), only in public
  with want(f, sig, who) as (values
    ('fam_create', 'public.fam_create(text,text)', 'anon'), ('rec_pull', 'public.rec_pull(text,bigint)', 'anon'),
    ('rec_push', 'public.rec_push(text,text,jsonb)', 'anon'), ('fam_delete', 'public.fam_delete(text,text)', 'anon'),
    ('vault_put', 'public.vault_put(text,text)', 'anon'), ('vault_get', 'public.vault_get(text)', 'anon'), ('vault_del', 'public.vault_del(text)', 'anon'),
    ('gvault_put', 'public.gvault_put(text)', 'authenticated'), ('gvault_get', 'public.gvault_get()', 'authenticated'), ('gvault_del', 'public.gvault_del()', 'authenticated'), ('gaccount_del', 'public.gaccount_del()', 'authenticated'),
    ('share_put', 'public.share_put(text,text,text)', 'anon'), ('share_get', 'public.share_get(text)', 'anon'), ('share_del', 'public.share_del(text,text)', 'anon')),
  have as (select w.f, w.who, pg_catalog.to_regprocedure(w.sig) as oid from want w)
  select pg_catalog.json_build_object(
    'v', 2,
    'fns', coalesce((select pg_catalog.json_agg(distinct f) from have where oid is not null), '[]'::json),
    'denied', coalesce((select pg_catalog.json_agg(distinct f) from have where oid is not null and not pg_catalog.has_function_privilege(who, oid, 'EXECUTE')), '[]'::json));
$$;
revoke all on function public.schema_version() from public;
grant execute on function public.schema_version() to anon, authenticated;
