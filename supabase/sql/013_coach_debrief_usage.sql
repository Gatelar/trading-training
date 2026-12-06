-- ============ QUOTA DU DEBRIEF IA ============
-- Un compteur par utilisateur et par jour, pour borner le cout des appels
-- a l'API du modele. Seule l'Edge Function coach-debrief ecrit ici, avec la
-- cle de service : aucune politique d'ecriture n'est ouverte aux clients.
-- Se rejoue sans effet (create ... if not exists).

begin;

create table if not exists public.coach_debrief_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default (now() at time zone 'utc')::date,
  n integer not null default 0 check (n >= 0),
  primary key (user_id, day)
);

alter table public.coach_debrief_usage enable row level security;

-- Lecture de son propre compteur uniquement ; pas d'insert/update/delete client.
drop policy if exists coach_debrief_usage_select_own on public.coach_debrief_usage;
create policy coach_debrief_usage_select_own
  on public.coach_debrief_usage for select
  using (auth.uid() = user_id);

-- Incremente et renvoie le nouveau total, de facon atomique : deux appels
-- simultanes ne peuvent pas passer sous la limite en meme temps.
create or replace function public.coach_debrief_take(p_user uuid, p_limit integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_n integer;
begin
  insert into public.coach_debrief_usage (user_id, day, n)
  values (p_user, (now() at time zone 'utc')::date, 1)
  on conflict (user_id, day)
  do update set n = public.coach_debrief_usage.n + 1
  where public.coach_debrief_usage.n < p_limit
  returning n into v_n;

  -- Limite atteinte : le where a bloque la mise a jour, rien n'est renvoye.
  return coalesce(v_n, -1);
end;
$$;

revoke all on function public.coach_debrief_take(uuid, integer) from public, anon, authenticated;
grant execute on function public.coach_debrief_take(uuid, integer) to service_role;

commit;
