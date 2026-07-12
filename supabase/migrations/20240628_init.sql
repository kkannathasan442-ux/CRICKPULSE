-- Supabase migration: 20240628_init.sql
-- Enable extensions
create extension if not exists pgcrypto;

-- Users table (Supabase Auth provides auth.users, we reference via auth.uid)
-- No need to define; will rely on auth schema.

-- Teams
create table teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamp with time zone default now()
);

-- Players
create table players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade,
  name text not null,
  role text, -- e.g., batsman, bowler, all-rounder, wicketkeeper
  batting_style text,
  bowling_style text,
  created_at timestamp with time zone default now()
);

-- Tournaments
create table tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  start_date date not null,
  end_date date not null,
  created_at timestamp with time zone default now()
);

-- Matches (each match belongs to a tournament)
create table matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid references tournaments(id) on delete cascade,
  team_a_id uuid references teams(id),
  team_b_id uuid references teams(id),
  venue text,
  start_time timestamp with time zone,
  status text default 'scheduled', -- scheduled, live, completed
  created_at timestamp with time zone default now()
);

-- Balls (ball-by-ball data)
create table balls (
  id uuid primary key default gen_random_uuid(),
  match_id uuid references matches(id) on delete cascade,
  innings integer not null,
  over integer not null,
  ball integer not null,
  batting_team_id uuid references teams(id),
  bowling_team_id uuid references teams(id),
  striker_player_id uuid references players(id),
  non_striker_player_id uuid references players(id),
  bowler_player_id uuid references players(id),
  runs integer not null default 0,
  wicket boolean default false,
  extra_type text, -- none, wide, no-ball, bye, leg-bye
  created_at timestamp with time zone default now()
);

-- Scores (aggregate per team per match)
create table scores (
  id uuid primary key default gen_random_uuid(),
  match_id uuid references matches(id) on delete cascade,
  team_id uuid references teams(id),
  runs integer default 0,
  wickets integer default 0,
  overs decimal(4,1) default 0,
  created_at timestamp with time zone default now()
);

-- Points (tournament points table)
create table points (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid references tournaments(id) on delete cascade,
  team_id uuid references teams(id),
  points integer default 0,
  created_at timestamp with time zone default now()
);

-- Awards (Man of the Match, etc.)
create table awards (
  id uuid primary key default gen_random_uuid(),
  match_id uuid references matches(id) on delete cascade,
  player_id uuid references players(id),
  type text not null, -- e.g., man_of_the_match, best_bowler
  created_at timestamp with time zone default now()
);
-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Realtime publication for matches and balls
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
  ) THEN
    CREATE PUBLICATION supabase_realtime FOR TABLE matches, balls;
  ELSE
    ALTER PUBLICATION supabase_realtime ADD TABLE matches, balls;
  END IF;
END $$;

-- Enable row level security on all tables
alter table teams enable row level security;
alter table players enable row level security;
alter table tournaments enable row level security;
alter table matches enable row level security;
alter table balls enable row level security;
alter table scores enable row level security;
alter table points enable row level security;
alter table awards enable row level security;

-- Policies: read for any authenticated user
create policy "allow read" on teams for select using (auth.role() is not null);
create policy "allow read" on players for select using (auth.role() is not null);
create policy "allow read" on tournaments for select using (auth.role() is not null);
create policy "allow read" on matches for select using (auth.role() is not null);
create policy "allow read" on balls for select using (auth.role() is not null);
create policy "allow read" on scores for select using (auth.role() is not null);
create policy "allow read" on points for select using (auth.role() is not null);
create policy "allow read" on awards for select using (auth.role() is not null);

-- Write policies for admins (assuming auth.role() = 'admin')
create policy "admin write" on teams for all using (auth.role() = 'admin');
create policy "admin write" on players for all using (auth.role() = 'admin');
create policy "admin write" on tournaments for all using (auth.role() = 'admin');
create policy "admin write" on matches for all using (auth.role() = 'admin');
create policy "admin write" on balls for all using (auth.role() = 'admin');
create policy "admin write" on scores for all using (auth.role() = 'admin');
create policy "admin write" on points for all using (auth.role() = 'admin');
create policy "admin write" on awards for all using (auth.role() = 'admin');

-- Storage bucket for player photos, match highlights (requires Supabase storage extension)
insert into storage.buckets (id, name, public) values ('player_photos', 'player-photos', false) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('match_media', 'match-media', false) on conflict do nothing;

-- RLS for storage: only admin can upload, any authenticated user can download public URLs
create policy "admin upload"
on storage.objects
for insert
with check (auth.role() = 'admin');
create policy "public read"
on storage.objects
for select
using (
  bucket_id in ('player_photos','match_media')
);
