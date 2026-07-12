-- Migration: 20260704_production_upgrade.sql
-- Upgrades the database to Production Readiness (Phase 1 & Phase 2)

-- ==========================================
-- 1. SECURITY & RLS POLICIES
-- ==========================================

-- Helper function for admin check
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
END;
$$;

-- Drop all old permissive policies safely
DO $$
DECLARE
    tbl text;
    pol text;
BEGIN
    FOR tbl IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
        FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = tbl LOOP
            EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', pol, 'public', tbl);
        END LOOP;
    END LOOP;
END $$;

-- Enable RLS on all tables
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS tournament_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tournament_id, team_id)
);

CREATE TABLE IF NOT EXISTS innings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
  innings_number INT NOT NULL,
  total_runs INT DEFAULT 0,
  total_wickets INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ball_by_ball (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
  innings_id UUID REFERENCES innings(id) ON DELETE CASCADE,
  over_number INT,
  ball_number INT,
  runs INT DEFAULT 0,
  wicket BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournament_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE innings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ball_by_ball ENABLE ROW LEVEL SECURITY;

-- Profiles Policies (NO public read. Users read/write own. Admin read all.)
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id OR is_admin());
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Public Read & Admin Write Policies for core tables
CREATE POLICY "Public read teams" ON teams FOR SELECT USING (true);
CREATE POLICY "Admin write teams" ON teams FOR ALL USING (is_admin());

CREATE POLICY "Public read players" ON players FOR SELECT USING (true);
CREATE POLICY "Admin write players" ON players FOR ALL USING (is_admin());

CREATE POLICY "Public read tournaments" ON tournaments FOR SELECT USING (true);
CREATE POLICY "Admin write tournaments" ON tournaments FOR ALL USING (is_admin());

CREATE POLICY "Public read tournament_teams" ON tournament_teams FOR SELECT USING (true);
CREATE POLICY "Admin write tournament_teams" ON tournament_teams FOR ALL USING (is_admin());

CREATE POLICY "Public read matches" ON matches FOR SELECT USING (true);
CREATE POLICY "Admin write matches" ON matches FOR ALL USING (is_admin());

CREATE POLICY "Public read innings" ON innings FOR SELECT USING (true);
CREATE POLICY "Admin write innings" ON innings FOR ALL USING (is_admin());

CREATE POLICY "Public read ball_by_ball" ON ball_by_ball FOR SELECT USING (true);
CREATE POLICY "Admin write ball_by_ball" ON ball_by_ball FOR ALL USING (is_admin());


-- ==========================================
-- 2. TIMESTAMPS & TRIGGERS
-- ==========================================

-- Add created_at and updated_at idempotently
DO $$ 
BEGIN
  -- Add updated_at if not exists
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
  ALTER TABLE teams ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
  ALTER TABLE players ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
  ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
  ALTER TABLE tournament_teams ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
  ALTER TABLE matches ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
  ALTER TABLE innings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
  ALTER TABLE ball_by_ball ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
END $$;

-- Trigger function for updated_at
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers safely
DROP TRIGGER IF EXISTS set_profiles_updated_at ON profiles;
CREATE TRIGGER set_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_modified_column();

DROP TRIGGER IF EXISTS set_teams_updated_at ON teams;
CREATE TRIGGER set_teams_updated_at BEFORE UPDATE ON teams FOR EACH ROW EXECUTE FUNCTION update_modified_column();

DROP TRIGGER IF EXISTS set_players_updated_at ON players;
CREATE TRIGGER set_players_updated_at BEFORE UPDATE ON players FOR EACH ROW EXECUTE FUNCTION update_modified_column();

DROP TRIGGER IF EXISTS set_tournaments_updated_at ON tournaments;
CREATE TRIGGER set_tournaments_updated_at BEFORE UPDATE ON tournaments FOR EACH ROW EXECUTE FUNCTION update_modified_column();

DROP TRIGGER IF EXISTS set_tt_updated_at ON tournament_teams;
CREATE TRIGGER set_tt_updated_at BEFORE UPDATE ON tournament_teams FOR EACH ROW EXECUTE FUNCTION update_modified_column();

DROP TRIGGER IF EXISTS set_matches_updated_at ON matches;
CREATE TRIGGER set_matches_updated_at BEFORE UPDATE ON matches FOR EACH ROW EXECUTE FUNCTION update_modified_column();

DROP TRIGGER IF EXISTS set_innings_updated_at ON innings;
CREATE TRIGGER set_innings_updated_at BEFORE UPDATE ON innings FOR EACH ROW EXECUTE FUNCTION update_modified_column();

DROP TRIGGER IF EXISTS set_bbb_updated_at ON ball_by_ball;
CREATE TRIGGER set_bbb_updated_at BEFORE UPDATE ON ball_by_ball FOR EACH ROW EXECUTE FUNCTION update_modified_column();


-- ==========================================
-- 3. DATA INTEGRITY & DEDUPLICATION
-- ==========================================

-- Clean up duplicate innings before applying unique constraint
DELETE FROM innings
WHERE id IN (
    SELECT id FROM (
        SELECT id, ROW_NUMBER() OVER(PARTITION BY match_id, innings_number ORDER BY created_at ASC) as rn
        FROM innings
    ) t WHERE t.rn > 1
);

-- Clean up duplicate balls before applying unique constraint
DELETE FROM ball_by_ball
WHERE id IN (
    SELECT id FROM (
        SELECT id, ROW_NUMBER() OVER(PARTITION BY innings_id, over_number, ball_number ORDER BY created_at ASC) as rn
        FROM ball_by_ball
    ) t WHERE t.rn > 1
);

-- Add missing columns before constraints
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'upcoming';
ALTER TABLE matches ADD COLUMN IF NOT EXISTS team_a_id UUID REFERENCES teams(id) ON DELETE SET NULL;
ALTER TABLE matches ADD COLUMN IF NOT EXISTS team_b_id UUID REFERENCES teams(id) ON DELETE SET NULL;
ALTER TABLE ball_by_ball ADD COLUMN IF NOT EXISTS wicket_type TEXT;
ALTER TABLE ball_by_ball ADD COLUMN IF NOT EXISTS extra_type TEXT;

-- Add Constraints Idempotently via DO block
DO $$
BEGIN
    -- Tournaments Status
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_tournaments_status') THEN
        ALTER TABLE tournaments ADD CONSTRAINT chk_tournaments_status CHECK (status IN ('upcoming', 'ongoing', 'live', 'completed'));
    END IF;

    -- Matches Team Logic
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_matches_teams') THEN
        ALTER TABLE matches ADD CONSTRAINT chk_matches_teams CHECK (team_a_id != team_b_id);
    END IF;

    -- Innings Unique
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_innings_match_number') THEN
        ALTER TABLE innings ADD CONSTRAINT uq_innings_match_number UNIQUE (match_id, innings_number);
    END IF;

    -- Ball_by_Ball Unique
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_ball_by_ball') THEN
        ALTER TABLE ball_by_ball ADD CONSTRAINT uq_ball_by_ball UNIQUE (innings_id, over_number, ball_number);
    END IF;

    -- Players Role
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_player_role') THEN
        ALTER TABLE players ADD CONSTRAINT chk_player_role CHECK (role IN ('Batsman', 'Bowler', 'All-rounder', 'Wicket Keeper', 'Wicketkeeper'));
    END IF;

    -- Ball_by_Ball Wicket Type
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_wicket_type') THEN
        ALTER TABLE ball_by_ball ADD CONSTRAINT chk_wicket_type CHECK (wicket_type IN ('bowled', 'caught', 'run out', 'runout', 'lbw', 'stumped', 'hit wicket', 'retired hurt') OR wicket_type IS NULL);
    END IF;

    -- Ball_by_Ball Extra Type
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_extra_type') THEN
        ALTER TABLE ball_by_ball ADD CONSTRAINT chk_extra_type CHECK (extra_type IN ('wide', 'no-ball', 'bye', 'leg-bye', 'overthrow') OR extra_type IS NULL);
    END IF;
END $$;


-- ==========================================
-- 4. INDEXING (PERFORMANCE)
-- ==========================================

-- Foreign Key Indexes
CREATE INDEX IF NOT EXISTS idx_ball_innings_id ON ball_by_ball(innings_id);
CREATE INDEX IF NOT EXISTS idx_ball_match_id ON ball_by_ball(match_id);
CREATE INDEX IF NOT EXISTS idx_innings_match_id ON innings(match_id);
CREATE INDEX IF NOT EXISTS idx_matches_tournament_id ON matches(tournament_id);
CREATE INDEX IF NOT EXISTS idx_players_team_id ON players(team_id);
CREATE INDEX IF NOT EXISTS idx_tt_tournament_id ON tournament_teams(tournament_id);
CREATE INDEX IF NOT EXISTS idx_tt_team_id ON tournament_teams(team_id);

-- Frequently queried columns
ALTER TABLE matches ADD COLUMN IF NOT EXISTS date DATE DEFAULT CURRENT_DATE;
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);
CREATE INDEX IF NOT EXISTS idx_matches_date ON matches(date);
CREATE INDEX IF NOT EXISTS idx_tournaments_status ON tournaments(status);

-- Composite query optimization for dashboards
CREATE INDEX IF NOT EXISTS idx_ball_match_created ON ball_by_ball(match_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ball_innings_over ON ball_by_ball(innings_id, over_number);
