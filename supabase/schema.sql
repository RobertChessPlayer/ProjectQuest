create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  area text,
  xp integer not null default 0 check (xp >= 0),
  level integer not null default 1 check (level >= 1),
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.quests (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 4 and 90),
  objective text not null check (char_length(objective) between 12 and 800),
  category text not null check (category in ('wellness', 'exploration', 'creativity', 'observation', 'errand', 'kindness')),
  difficulty text not null check (difficulty in ('easy', 'medium', 'bold')),
  estimated_minutes integer not null check (estimated_minutes between 5 and 180),
  xp_reward integer not null check (xp_reward between 5 and 100),
  area_tag text,
  safety_note text not null,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.quest_submissions (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 4 and 90),
  objective text not null check (char_length(objective) between 12 and 800),
  category text not null check (category in ('wellness', 'exploration', 'creativity', 'observation', 'errand', 'kindness')),
  difficulty text not null check (difficulty in ('easy', 'medium', 'bold')),
  estimated_minutes integer not null check (estimated_minutes between 5 and 180),
  area_tag text,
  safety_note text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  moderator_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.quest_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  quest_id uuid not null references public.quests(id) on delete cascade,
  xp_awarded integer not null check (xp_awarded > 0),
  completed_at timestamptz not null default now(),
  unique (user_id, quest_id)
);

create table if not exists public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid not null references public.profiles(id) on delete cascade,
  submission_id uuid not null references public.quest_submissions(id) on delete cascade,
  decision text not null check (decision in ('approved', 'rejected')),
  reason text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.quests enable row level security;
alter table public.quest_submissions enable row level security;
alter table public.quest_completions enable row level security;
alter table public.moderation_actions enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

create policy "profiles read own or admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "profiles insert own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles update own basics" on public.profiles
  for update using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

create policy "quests public read authenticated" on public.quests
  for select using (auth.role() = 'authenticated');
create policy "admins create quests" on public.quests
  for insert with check (public.is_admin());

create policy "submissions read own or admin" on public.quest_submissions
  for select using (submitted_by = auth.uid() or public.is_admin());
create policy "users submit quests" on public.quest_submissions
  for insert with check (submitted_by = auth.uid() and status = 'pending');
create policy "admins moderate submissions" on public.quest_submissions
  for update using (public.is_admin()) with check (public.is_admin());

create policy "completions read own or admin" on public.quest_completions
  for select using (user_id = auth.uid() or public.is_admin());
create policy "users complete quests once" on public.quest_completions
  for insert with check (user_id = auth.uid());

create policy "admins read moderation actions" on public.moderation_actions
  for select using (public.is_admin());
create policy "admins create moderation actions" on public.moderation_actions
  for insert with check (public.is_admin());

create or replace function public.level_from_xp(total_xp integer)
returns integer
language sql
immutable
as $$
  select case
    when total_xp < 100 then 1
    when total_xp < 240 then 2
    when total_xp < 420 then 3
    when total_xp < 660 then 4
    when total_xp < 960 then 5
    else floor((total_xp - 960) / 360)::integer + 6
  end;
$$;

create or replace function public.complete_quest(p_quest_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  reward integer;
  inserted_count integer;
  new_xp integer;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select xp_reward into reward
  from public.quests
  where id = p_quest_id;

  if reward is null then
    raise exception 'Quest not found';
  end if;

  insert into public.quest_completions (user_id, quest_id, xp_awarded)
  values (auth.uid(), p_quest_id, reward)
  on conflict (user_id, quest_id) do nothing;

  get diagnostics inserted_count = row_count;
  if inserted_count = 0 then
    return false;
  end if;

  update public.profiles
  set
    xp = xp + reward,
    level = public.level_from_xp(xp + reward)
  where id = auth.uid()
  returning xp into new_xp;

  if new_xp is null then
    raise exception 'Profile not found';
  end if;

  return true;
end;
$$;

revoke all on public.profiles from anon, authenticated;
revoke all on public.quests from anon, authenticated;
revoke all on public.quest_submissions from anon, authenticated;
revoke all on public.quest_completions from anon, authenticated;
revoke all on public.moderation_actions from anon, authenticated;

grant select on public.profiles to authenticated;
grant insert (id, display_name, area) on public.profiles to authenticated;
grant update (display_name, area) on public.profiles to authenticated;

grant select on public.quests to authenticated;
grant insert on public.quests to authenticated;

grant select, insert on public.quest_submissions to authenticated;
grant update (status, moderator_note) on public.quest_submissions to authenticated;

grant select on public.quest_completions to authenticated;
grant select, insert on public.moderation_actions to authenticated;
grant execute on function public.complete_quest(uuid) to authenticated;
