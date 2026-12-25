-- Chambre d'Étude : sauvegardes en ligne.
-- À coller une fois dans Supabase › SQL Editor › New query, puis « Run ».

-- Une ligne par joueur : toute sa sauvegarde (l'objet S du site) en JSON.
create table if not exists public.saves (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- Accès par l'API du site : seulement les joueurs connectés, jamais les visiteurs anonymes.
revoke all on public.saves from anon, authenticated; -- Supabase donne tout par défaut : on ne garde que le nécessaire
grant select, insert, update on public.saves to authenticated;

-- Sécurité : la clé publique du site ne donne accès qu'à sa propre sauvegarde.
alter table public.saves enable row level security;

drop policy if exists "lire sa sauvegarde" on public.saves;
drop policy if exists "créer sa sauvegarde" on public.saves;
drop policy if exists "modifier sa sauvegarde" on public.saves;

create policy "lire sa sauvegarde" on public.saves
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "créer sa sauvegarde" on public.saves
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "modifier sa sauvegarde" on public.saves
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Droit à l'effacement (RGPD) : bouton « Supprimer mon compte » des Réglages (deleteAccount() dans js/sauvegarde.js).
-- Le joueur connecté supprime son propre compte ; sa sauvegarde part avec (on delete cascade).
create or replace function public.delete_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;

-- ============================================================================
-- Visiter la chambre d'un ami (Collection › « Partager ma chambre »).
-- Ajouté après coup : à coller lui aussi dans SQL Editor › Run (sans risque si on le relance).
-- Un joueur connecté publie une copie de sa chambre (décor, compagnon, accessoires ; ni nom ni stats) sous un code.
-- Quiconque a le code la voit avec get_shared_room() ; personne ne peut lister les chambres.
create table if not exists public.shared_rooms (
  owner      uuid primary key references auth.users (id) on delete cascade, -- supprimer le compte supprime la chambre partagée
  code       text unique not null check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),     -- 8 caractères sans 0/O ni 1/I
  data       jsonb not null check (octet_length(data::text) < 20000),
  updated_at timestamptz not null default now()
);

revoke all on public.shared_rooms from anon, authenticated;
grant select, insert, update, delete on public.shared_rooms to authenticated;

alter table public.shared_rooms enable row level security;

drop policy if exists "lire sa chambre partagée" on public.shared_rooms;
drop policy if exists "partager sa chambre" on public.shared_rooms;
drop policy if exists "modifier sa chambre partagée" on public.shared_rooms;
drop policy if exists "ne plus partager sa chambre" on public.shared_rooms;

create policy "lire sa chambre partagée" on public.shared_rooms
  for select to authenticated using ((select auth.uid()) = owner);
create policy "partager sa chambre" on public.shared_rooms
  for insert to authenticated with check ((select auth.uid()) = owner);
create policy "modifier sa chambre partagée" on public.shared_rooms
  for update to authenticated using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
create policy "ne plus partager sa chambre" on public.shared_rooms
  for delete to authenticated using ((select auth.uid()) = owner);

-- Visite : seulement avec le code exact (pas besoin de compte). Renvoie { data, at } ou null.
create or replace function public.get_shared_room(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('data', r.data, 'at', r.updated_at) from public.shared_rooms r where r.code = p_code;
$$;
revoke execute on function public.get_shared_room(text) from public;
grant execute on function public.get_shared_room(text) to anon, authenticated;

-- ============================================================================
-- Salle d'étude partagée (Collection › « Salle d'étude »).
-- Ajouté après coup : à coller lui aussi dans SQL Editor › Run (sans risque si on le relance).
-- Chaque joueur connecté dans une salle a une ligne : le code de la salle, son compagnon (espèce, accessoires, chromatique)
-- et l'état de son minuteur. Aucun texte libre (ni pseudo, ni message) : rien à modérer.
create table if not exists public.study_presence (
  owner   uuid primary key references auth.users (id) on delete cascade, -- supprimer le compte supprime la présence
  room    text not null check (room ~ '^[A-HJ-NP-Z2-9]{8}$'),             -- même code de 8 caractères que shared_rooms
  pet     jsonb not null check (octet_length(pet::text) < 2000),
  state   text not null check (state in ('work', 'pause', 'idle')),
  seen_at timestamptz not null default now()
);
create index if not exists study_presence_room on public.study_presence (room, seen_at);
create index if not exists study_presence_seen on public.study_presence (seen_at);

revoke all on public.study_presence from anon, authenticated;
grant select, insert, update, delete on public.study_presence to authenticated;

alter table public.study_presence enable row level security;

drop policy if exists "lire sa présence" on public.study_presence;
drop policy if exists "entrer dans une salle" on public.study_presence;
drop policy if exists "mettre à jour sa présence" on public.study_presence;
drop policy if exists "quitter la salle" on public.study_presence;

create policy "lire sa présence" on public.study_presence
  for select to authenticated using ((select auth.uid()) = owner);
create policy "entrer dans une salle" on public.study_presence
  for insert to authenticated with check ((select auth.uid()) = owner);
create policy "mettre à jour sa présence" on public.study_presence
  for update to authenticated using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
create policy "quitter la salle" on public.study_presence
  for delete to authenticated using ((select auth.uid()) = owner);

-- L'heure de passage vient du serveur : un client ne peut pas se faire passer pour présent.
create or replace function public.study_presence_now() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.seen_at := now();
  return new;
end $$;
revoke execute on function public.study_presence_now() from public, anon, authenticated;
drop trigger if exists study_presence_now on public.study_presence;
create trigger study_presence_now before insert or update on public.study_presence
  for each row execute function public.study_presence_now();

-- Qui est dans la salle : seulement pour un joueur qui y est lui-même (il vient d'envoyer sa présence),
-- les présents des 90 dernières secondes, lui d'abord, 8 au plus. Jamais l'identifiant des autres.
-- Au passage, efface les présences de plus d'un jour (joueurs partis sans « Quitter »).
create or replace function public.room_members(p_room text) returns table (pet jsonb, state text, me boolean)
language sql security definer set search_path = '' as $$
  delete from public.study_presence where seen_at < now() - interval '1 day';
  select p.pet, p.state, p.owner = (select auth.uid())
  from public.study_presence p
  where p.room = p_room and p.seen_at > now() - interval '90 seconds'
    and exists (select 1 from public.study_presence m where m.owner = (select auth.uid()) and m.room = p_room)
  order by p.owner = (select auth.uid()) desc, p.owner
  limit 8;
$$;
revoke execute on function public.room_members(text) from public, anon;
grant execute on function public.room_members(text) to authenticated;
