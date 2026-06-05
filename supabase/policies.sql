alter table public.profiles enable row level security;
alter table public.tournaments enable row level security;
alter table public.groups enable row level security;
alter table public.teams enable row level security;
alter table public.players enable row level security;
alter table public.matches enable row level security;

do $$
declare
  policy_record record;
begin
  for policy_record in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('profiles', 'tournaments', 'groups', 'teams', 'players', 'matches')
  loop
    execute format(
      'drop policy if exists %I on %I.%I',
      policy_record.policyname,
      policy_record.schemaname,
      policy_record.tablename
    );
  end loop;
end $$;

-- Profiles: authenticated users can read all profiles, update only their own profile.
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
on public.profiles for select
to authenticated
using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- Public read for live screen.
drop policy if exists "tournaments_public_read" on public.tournaments;
create policy "tournaments_public_read"
on public.tournaments for select
to anon, authenticated
using (true);

drop policy if exists "groups_public_read" on public.groups;
create policy "groups_public_read"
on public.groups for select
to anon, authenticated
using (true);

drop policy if exists "teams_public_read" on public.teams;
create policy "teams_public_read"
on public.teams for select
to anon, authenticated
using (true);

drop policy if exists "players_public_read" on public.players;
create policy "players_public_read"
on public.players for select
to anon, authenticated
using (true);

drop policy if exists "matches_public_read" on public.matches;
create policy "matches_public_read"
on public.matches for select
to anon, authenticated
using (true);

-- Authenticated write for tournament entities.
drop policy if exists "tournaments_write_authenticated" on public.tournaments;
create policy "tournaments_write_authenticated"
on public.tournaments for all
to authenticated
using (true)
with check (true);

drop policy if exists "groups_write_authenticated" on public.groups;
create policy "groups_write_authenticated"
on public.groups for all
to authenticated
using (true)
with check (true);

drop policy if exists "teams_write_authenticated" on public.teams;
create policy "teams_write_authenticated"
on public.teams for all
to authenticated
using (true)
with check (true);

drop policy if exists "players_write_authenticated" on public.players;
create policy "players_write_authenticated"
on public.players for all
to authenticated
using (true)
with check (true);

drop policy if exists "matches_write_authenticated" on public.matches;
create policy "matches_write_authenticated"
on public.matches for all
to authenticated
using (true)
with check (true);
