-- Batalhas entre fazendas. Cada conta publica um retrato da própria fazenda; os ataques são
-- registrados somente por função, que confere o escudo, o limite por hora e calcula o saque.
create table public.aldeias (
  user_id uuid primary key references public.contas (user_id) on delete cascade,
  nome text not null check (char_length(nome) between 1 and 30),
  personagem jsonb not null check (jsonb_typeof(personagem) = 'object' and octet_length(personagem::text) < 1000),
  nivel integer not null check (nivel between 1 and 99),
  folhas bigint not null check (folhas >= 0),
  mapa jsonb not null check (jsonb_typeof(mapa) = 'object' and octet_length(mapa::text) < 4000),
  trofeus integer not null default 0 check (trofeus >= 0),
  escudo_ate timestamptz,
  atualizado_em timestamptz not null default now()
);

create table public.ataques (
  id bigint generated always as identity primary key,
  atacante uuid not null references public.contas (user_id) on delete cascade,
  defensor uuid not null references public.contas (user_id) on delete cascade,
  atacante_nome text not null,
  defensor_nome text not null,
  estrelas integer not null check (estrelas between 0 and 3),
  destruicao integer not null check (destruicao between 0 and 100),
  saque bigint not null check (saque >= 0),
  trofeus_atacante integer not null,
  trofeus_defensor integer not null,
  replay jsonb not null check (jsonb_typeof(replay) = 'object' and octet_length(replay::text) < 8000),
  criado_em timestamptz not null default now(),
  check (atacante <> defensor)
);
create index ataques_atacante on public.ataques (atacante, criado_em desc);
create index ataques_defensor on public.ataques (defensor, id desc);

alter table public.aldeias enable row level security;
alter table public.ataques enable row level security;
revoke all on public.aldeias from anon, authenticated;
revoke all on public.ataques from anon, authenticated;
grant select on public.aldeias to authenticated;
grant select on public.ataques to authenticated;

-- Quem tem conta vê as fazendas publicadas; cada um vê somente os ataques de que participou.
create policy "aldeias: ler com conta" on public.aldeias
  for select to authenticated using (exists (select 1 from public.contas c where c.user_id = (select auth.uid())));
create policy "ataques: ler os próprios" on public.ataques
  for select to authenticated using ((select auth.uid()) in (atacante, defensor));

create function public.publicar_aldeia(p_nome text, p_personagem jsonb, p_nivel integer, p_folhas bigint, p_mapa jsonb)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_eu uuid := auth.uid();
begin
  if not exists (select 1 from public.contas where user_id = v_eu) then
    raise exception 'Conta inválida.';
  end if;
  insert into public.aldeias as a (user_id, nome, personagem, nivel, folhas, mapa)
  values (v_eu, left(p_nome, 30), p_personagem, p_nivel, p_folhas, p_mapa)
  on conflict (user_id) do update
    set nome = excluded.nome, personagem = excluded.personagem, nivel = excluded.nivel,
        folhas = excluded.folhas, mapa = excluded.mapa, atualizado_em = now();
end;
$$;

create function public.registrar_ataque(p_defensor uuid, p_destruicao integer, p_replay jsonb)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_eu uuid := auth.uid();
  v_atacante public.aldeias;
  v_alvo public.aldeias;
  v_estrelas integer;
  v_saque bigint;
  v_ganho integer;
  v_perda integer;
  v_id bigint;
begin
  if not exists (select 1 from public.contas where user_id = v_eu) then
    raise exception 'Conta inválida.';
  end if;
  if p_defensor is null or p_defensor = v_eu or p_destruicao is null or p_destruicao not between 0 and 100 then
    raise exception 'Ataque inválido.';
  end if;
  -- Bloqueia as duas fazendas sempre na mesma ordem, para que dois ataques cruzados não se travem.
  perform 1 from public.aldeias where user_id in (v_eu, p_defensor) order by user_id for update;
  select * into v_atacante from public.aldeias where user_id = v_eu;
  if not found then
    raise exception 'Abra a sua fazenda antes de atacar.';
  end if;
  select * into v_alvo from public.aldeias where user_id = p_defensor;
  if not found then
    raise exception 'Esta fazenda não está disponível.';
  end if;
  if v_alvo.escudo_ate > now() then
    raise exception 'Esta fazenda está protegida por um escudo.';
  end if;
  if (select count(*) from public.ataques where atacante = v_eu and criado_em > now() - interval '1 hour') >= 12 then
    raise exception 'Limite de ataques por hora atingido.';
  end if;

  v_estrelas := case when p_destruicao >= 100 then 3 when p_destruicao >= 70 then 2 when p_destruicao >= 40 then 1 else 0 end;
  -- Mesma regra de js/batalha-regras.js: um quinto do saldo, com teto conforme o nível.
  v_saque := floor(least(floor(v_alvo.folhas * 0.2), 100 + 100 * v_alvo.nivel) * p_destruicao / 100.0);
  v_ganho := case when v_estrelas = 0 then greatest(-5, -v_atacante.trofeus) else v_estrelas * 10 end;
  v_perda := case when v_estrelas = 0 then 5 else greatest(-6 * v_estrelas, -v_alvo.trofeus) end;

  -- Quem ataca perde o próprio escudo.
  update public.aldeias set trofeus = trofeus + v_ganho, escudo_ate = null where user_id = v_eu;
  update public.aldeias
    set trofeus = trofeus + v_perda, folhas = folhas - v_saque,
        escudo_ate = case when v_estrelas > 0 then now() + interval '8 hours' else escudo_ate end
    where user_id = p_defensor;

  insert into public.ataques (atacante, defensor, atacante_nome, defensor_nome, estrelas, destruicao, saque, trofeus_atacante, trofeus_defensor, replay)
  values (v_eu, p_defensor, v_atacante.nome, v_alvo.nome, v_estrelas, p_destruicao, v_saque, v_ganho, v_perda, p_replay)
  returning id into v_id;

  return jsonb_build_object('id', v_id, 'estrelas', v_estrelas, 'saque', v_saque, 'trofeus', v_ganho);
end;
$$;

revoke execute on function public.publicar_aldeia(text, jsonb, integer, bigint, jsonb) from public, anon;
revoke execute on function public.registrar_ataque(uuid, integer, jsonb) from public, anon;
grant execute on function public.publicar_aldeia(text, jsonb, integer, bigint, jsonb) to authenticated;
grant execute on function public.registrar_ataque(uuid, integer, jsonb) to authenticated;
