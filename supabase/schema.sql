-- Drop existing tables to start fresh
DROP TABLE IF EXISTS ball_by_ball CASCADE;
DROP TABLE IF EXISTS innings CASCADE;
DROP TABLE IF EXISTS matches CASCADE;
DROP TABLE IF EXISTS tournament_teams CASCADE;
DROP TABLE IF EXISTS tournaments CASCADE;
DROP TABLE IF EXISTS players CASCADE;
DROP TABLE IF EXISTS teams CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- Create profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  role TEXT NOT NULL DEFAULT 'public', -- 'super_admin', 'tournament_admin', 'scorer', 'public'
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Teams
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_name TEXT NOT NULL,
  logo_url TEXT,
  owner_name TEXT,
  owner_phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Players
CREATE TABLE players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name TEXT NOT NULL,
  photo_url TEXT,
  role TEXT NOT NULL, -- 'Batsman', 'Bowler', 'All-rounder', 'Wicket Keeper'
  jersey_number TEXT,
  contact_number TEXT,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL, -- Current team
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tournaments
CREATE TABLE tournaments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_name TEXT NOT NULL,
  overs_per_match INT NOT NULL,
  max_teams INT,
  start_date DATE,
  end_date DATE,
  status TEXT DEFAULT 'upcoming', -- 'upcoming', 'ongoing', 'completed'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tournament Teams
CREATE TABLE tournament_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  UNIQUE(tournament_id, team_id)
);

-- Matches
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
  team_a_id UUID REFERENCES teams(id),
  team_b_id UUID REFERENCES teams(id),
  date DATE,
  time TIME,
  ground TEXT,
  toss_winner_id UUID REFERENCES teams(id),
  toss_decision TEXT, -- 'bat', 'bowl'
  status TEXT DEFAULT 'scheduled', -- 'scheduled', 'live', 'completed', 'abandoned'
  result TEXT,
  winning_team_id UUID REFERENCES teams(id),
  current_innings INT DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Innings
CREATE TABLE innings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
  team_id UUID REFERENCES teams(id),
  innings_number INT NOT NULL,
  total_runs INT DEFAULT 0,
  total_wickets INT DEFAULT 0,
  total_overs NUMERIC(5, 2) DEFAULT 0.0,
  is_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ball by Ball
CREATE TABLE ball_by_ball (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  innings_id UUID REFERENCES innings(id) ON DELETE CASCADE,
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
  over_number INT NOT NULL,
  ball_number INT NOT NULL,
  bowler_id UUID REFERENCES players(id),
  striker_id UUID REFERENCES players(id),
  non_striker_id UUID REFERENCES players(id),
  runs_scored INT DEFAULT 0,
  is_extra BOOLEAN DEFAULT FALSE,
  extra_type TEXT, -- 'wide', 'no-ball', 'bye', 'leg-bye', 'overthrow'
  extras_awarded INT DEFAULT 0,
  is_wicket BOOLEAN DEFAULT FALSE,
  wicket_type TEXT, -- 'bowled', 'caught', 'run out', 'lbw', 'stumped', 'hit wicket', 'retired hurt'
  player_out_id UUID REFERENCES players(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Set up Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournament_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE innings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ball_by_ball ENABLE ROW LEVEL SECURITY;

-- Allow public read access (Scoring app needs to be public viewable)
CREATE POLICY "Public read access on teams" ON teams FOR SELECT USING (true);
CREATE POLICY "Public read access on players" ON players FOR SELECT USING (true);
CREATE POLICY "Public read access on tournaments" ON tournaments FOR SELECT USING (true);
CREATE POLICY "Public read access on tournament_teams" ON tournament_teams FOR SELECT USING (true);
CREATE POLICY "Public read access on matches" ON matches FOR SELECT USING (true);
CREATE POLICY "Public read access on innings" ON innings FOR SELECT USING (true);
CREATE POLICY "Public read access on ball_by_ball" ON ball_by_ball FOR SELECT USING (true);

-- Create a generic policy for all authenticated users to allow modifications for now.
-- In a production environment, you would restrict this to users with 'super_admin' or 'tournament_admin' roles.
CREATE POLICY "Authenticated users can insert/update teams" ON teams FOR ALL TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert/update players" ON players FOR ALL TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert/update tournaments" ON tournaments FOR ALL TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert/update tournament_teams" ON tournament_teams FOR ALL TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert/update matches" ON matches FOR ALL TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert/update innings" ON innings FOR ALL TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert/update ball_by_ball" ON ball_by_ball FOR ALL TO authenticated USING (true);


-- Set up Realtime publications
-- Drop the publication if it exists to avoid errors on recreation
DROP PUBLICATION IF EXISTS supabase_realtime;
CREATE PUBLICATION supabase_realtime FOR TABLE matches, innings, ball_by_ball, tournaments, teams;
