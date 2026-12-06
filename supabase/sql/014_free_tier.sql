-- ============ PLAN GRATUIT : REGLES APPLIQUEES COTE BASE ============
-- Avant cette migration, le quota de 3 exercices par jour et le verrouillage
-- des niveaux n'existaient que dans le navigateur (trading-trainer.html et
-- trading-trainer-prototype.jsx). Quiconque appelle l'API directement pouvait
-- les contourner. Cette migration met la regle ou elle ne se contourne pas.
--
-- Regle du plan Decouverte (gratuit) :
--   - 3 exercices par jour, jour = jour UTC (comme coach_debrief_usage)
--   - niveau 'debutant' uniquement
--   - formation : apercu du Module 1 du parcours 'debutant' uniquement
-- Le plan Illimite (has_active_subscription) et le staff ne sont pas limites.
--
-- A executer dans l'editeur SQL Supabase, apres 013. Se rejoue sans effet
-- (add column if not exists, drop ... if exists avant create).
-- Requiert : 006 (exercise_logs), 008 (has_active_subscription, formation_chapitres),
-- 001 (current_user_role).

begin;

-- ============ 1. NIVEAU SUR LES EXERCICES ============
alter table public.exercise_logs
  add column if not exists level text;

alter table public.exercise_logs
  drop constraint if exists exercise_logs_level_check;
alter table public.exercise_logs
  add constraint exercise_logs_level_check
  check (level is null or level in ('debutant', 'intermediaire', 'experimente'));

create index if not exists exercise_logs_user_day_idx
  on public.exercise_logs (user_id, created_at);

-- ============ 2. LE QUOTA, EN TRIGGER ============
-- Un trigger plutot qu'une policy : les policies RLS se combinent en OR, et la
-- politique d'insertion deja en place sur exercise_logs n'est pas dans ce
-- depot. Un trigger BEFORE INSERT s'applique quelle que soit la policy.
-- Les erreurs portent un message stable, lu par trading-trainer.html :
--   free_plan_level        niveau non ouvert au plan gratuit
--   free_plan_daily_limit  3 exercices deja pris aujourd'hui
create or replace function public.enforce_free_tier_exercise()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  -- Pas de session utilisateur (cle service_role, scripts de maintenance) : on ne bloque pas.
  if auth.uid() is null then
    return new;
  end if;

  if public.current_user_role() in ('MANAGER', 'SUPER_ADMIN')
     or public.has_active_subscription(new.user_id) then
    return new;
  end if;

  if new.level is distinct from 'debutant' then
    raise exception 'free_plan_level' using errcode = 'P0001';
  end if;

  -- Deux insertions simultanees ne doivent pas passer sous la limite ensemble.
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));

  select count(*) into v_count
  from public.exercise_logs
  where user_id = new.user_id
    and created_at >= (date_trunc('day', now() at time zone 'utc') at time zone 'utc');

  if v_count >= 3 then
    raise exception 'free_plan_daily_limit' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

comment on function public.enforce_free_tier_exercise() is
  'Plan gratuit : 3 exercices par jour UTC, niveau debutant. Illimite et staff exemptes.';

drop trigger if exists exercise_logs_free_tier on public.exercise_logs;
create trigger exercise_logs_free_tier
  before insert on public.exercise_logs
  for each row execute function public.enforce_free_tier_exercise();

-- ============ 3. FORMATION : APERCU DU MODULE 1 ============
-- S'ajoute (en OR) aux politiques de 008 : abonnes et staff lisent tout,
-- tout compte connecte lit le Module 1 du parcours Debutant, rien d'autre.
-- Pas de lecture anonyme : l'apercu demande un compte gratuit.
drop policy if exists "formation_chapitres_select_apercu_gratuit" on public.formation_chapitres;
create policy "formation_chapitres_select_apercu_gratuit"
  on public.formation_chapitres for select
  to authenticated
  using (parcours = 'debutant' and module = 1);

commit;

-- ============ VERIFICATION (a lancer a la main, en tant que compte gratuit) ============
--   select count(*) from public.formation_chapitres;                  -- chapitres du Module 1 uniquement
--   select distinct parcours, module from public.formation_chapitres; -- (debutant, 1)
--   insert into public.exercise_logs (user_id, level) values (auth.uid(), 'intermediaire');
--     -> erreur free_plan_level
