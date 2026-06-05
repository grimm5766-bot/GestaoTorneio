insert into public.tournaments (name, status)
select 'Torneio Rixto Experience', 'active'
where not exists (
  select 1
  from public.tournaments
  where status = 'active'
);

with active_tournament as (
  select id from public.tournaments where status = 'active' order by created_at asc limit 1
)
insert into public.groups (tournament_id, name)
select active_tournament.id, group_name
from active_tournament,
unnest(array['Grupo A', 'Grupo B']) as group_name
where not exists (
  select 1
  from public.groups g
  where g.tournament_id = active_tournament.id and g.name = group_name
);

insert into public.profiles (id, name, role)
select users.id, 'Rixto Digital', 'admin'
from auth.users
where users.email = 'rixtodigital@gmail.com'
on conflict (id) do update
set name = excluded.name,
    role = excluded.role;

insert into public.profiles (id, name, role)
select users.id, 'Quadra 1', 'court_1'
from auth.users
where users.email = 'aularafael0708@gmail.com'
on conflict (id) do update
set name = excluded.name,
    role = excluded.role;
