create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null check (role in ('admin', 'court_1', 'court_2')),
  created_at timestamptz default now()
);

create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status text not null default 'active' check (status in ('active', 'finished', 'archived')),
  created_at timestamptz default now()
);

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  name text not null,
  created_at timestamptz default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  group_id uuid references public.groups(id) on delete set null,
  name text not null,
  created_at timestamptz default now()
);

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  name text not null,
  gender text not null check (gender in ('male', 'female')),
  created_at timestamptz default now()
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  group_id uuid references public.groups(id) on delete set null,
  stage text not null check (stage in ('group', 'semifinal', 'final', 'third_place')),
  court integer not null check (court in (1, 2)),
  team_a_id uuid references public.teams(id) on delete set null,
  team_b_id uuid references public.teams(id) on delete set null,
  team_a_score integer not null default 0 check (team_a_score >= 0),
  team_b_score integer not null default 0 check (team_b_score >= 0),
  status text not null default 'scheduled' check (status in ('scheduled', 'live', 'paused', 'finished', 'cancelled')),
  winner_team_id uuid references public.teams(id) on delete set null,
  best_male_player_id uuid references public.players(id) on delete set null,
  best_female_player_id uuid references public.players(id) on delete set null,
  scheduled_order integer,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists idx_groups_tournament on public.groups(tournament_id);
create index if not exists idx_teams_tournament on public.teams(tournament_id);
create index if not exists idx_teams_group on public.teams(group_id);
create index if not exists idx_players_team on public.players(team_id);
create index if not exists idx_matches_tournament on public.matches(tournament_id);
create index if not exists idx_matches_group on public.matches(group_id);
create index if not exists idx_matches_status on public.matches(status);
create index if not exists idx_matches_court on public.matches(court);

alter table public.matches replica identity full;
