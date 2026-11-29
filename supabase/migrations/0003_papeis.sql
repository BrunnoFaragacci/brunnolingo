-- Papéis. O usuário master (um só) escolhe quem é game master. Ninguém grava na tabela
-- diretamente: as alterações passam por função, que confere quem está pedindo.
create table public.papeis (
  user_id uuid primary key references public.contas (user_id) on delete cascade,
  papel text not null check (papel in ('master', 'game_master')),
  atualizado_em timestamptz not null default now()
);
create unique index papeis_um_master on public.papeis (papel) where papel = 'master';

alter table public.papeis enable row level security;
revoke all on public.papeis from anon, authenticated;
grant select on public.papeis to authenticated;

create policy "papeis: ler o próprio" on public.papeis
  for select to authenticated using ((select auth.uid()) = user_id);

create function public.listar_usuarios()
returns table (user_id uuid, usuario text, papel text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.papeis p where p.user_id = auth.uid() and p.papel = 'master') then
    raise exception 'Acesso restrito ao usuário master.';
  end if;
  return query
    select c.user_id, c.usuario, coalesce(p.papel, '')
    from public.contas c left join public.papeis p on p.user_id = c.user_id
    order by c.usuario;
end;
$$;

create function public.definir_game_master(p_usuario uuid, p_ativo boolean)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.papeis p where p.user_id = auth.uid() and p.papel = 'master') then
    raise exception 'Acesso restrito ao usuário master.';
  end if;
  if p_ativo is null or not exists (select 1 from public.contas c where c.user_id = p_usuario) then
    raise exception 'Usuário inválido.';
  end if;
  if exists (select 1 from public.papeis p where p.user_id = p_usuario and p.papel = 'master') then
    raise exception 'O papel do usuário master não pode ser alterado.';
  end if;
  if p_ativo then
    insert into public.papeis (user_id, papel) values (p_usuario, 'game_master')
    on conflict (user_id) do update set papel = excluded.papel, atualizado_em = now();
  else
    delete from public.papeis p where p.user_id = p_usuario;
  end if;
end;
$$;

revoke execute on function public.listar_usuarios() from public, anon;
revoke execute on function public.definir_game_master(uuid, boolean) from public, anon;
grant execute on function public.listar_usuarios() to authenticated;
grant execute on function public.definir_game_master(uuid, boolean) to authenticated;

-- Usuário master do jogo.
insert into public.papeis (user_id, papel)
  select c.user_id, 'master' from public.contas c where c.usuario = 'faragacci';
