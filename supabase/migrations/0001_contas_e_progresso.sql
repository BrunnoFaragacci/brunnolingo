-- Contas criadas pela função "cadastrar". Somente quem tem conta aqui pode gravar progresso.
create table public.contas (
  user_id uuid primary key references auth.users (id) on delete cascade,
  usuario text not null unique check (usuario ~ '^[a-z0-9._]{3,20}$'),
  criado_em timestamptz not null default now()
);

create table public.progresso (
  user_id uuid primary key references public.contas (user_id) on delete cascade,
  dados jsonb not null check (jsonb_typeof(dados) = 'object' and octet_length(dados::text) < 300000),
  versao integer not null default 1 check (versao > 0),
  atualizado_em timestamptz not null default now()
);

alter table public.contas enable row level security;
alter table public.progresso enable row level security;

revoke all on public.contas from anon, authenticated;
revoke all on public.progresso from anon, authenticated;
grant select on public.contas to authenticated;
grant select, insert, update on public.progresso to authenticated;

create policy "contas: ler a própria" on public.contas
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "progresso: ler o próprio" on public.progresso
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "progresso: criar o próprio" on public.progresso
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "progresso: alterar o próprio" on public.progresso
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create function public.marcar_atualizacao() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;
revoke execute on function public.marcar_atualizacao() from public, anon, authenticated;

create trigger progresso_atualizado before update on public.progresso
  for each row execute function public.marcar_atualizacao();
