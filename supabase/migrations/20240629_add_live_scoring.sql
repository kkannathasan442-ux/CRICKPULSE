-- Migration: Add live scoring tables
-- match_events table
CREATE TABLE IF NOT EXISTS match_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
  innings INT NOT NULL,
  over_number INT NOT NULL,
  ball_number INT NOT NULL,
  runs INT DEFAULT 0,
  extras JSONB DEFAULT '{}',
  wicket JSONB DEFAULT NULL,
  commentary TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(match_id, innings, over_number, ball_number)
);

-- innings_state table
CREATE TABLE IF NOT EXISTS innings_state (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
  innings INT NOT NULL,
  total_runs INT DEFAULT 0,
  total_wickets INT DEFAULT 0,
  overs_completed INT DEFAULT 0,
  balls_in_current_over INT DEFAULT 0,
  status TEXT DEFAULT 'NOT_STARTED',
  target INT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(match_id, innings)
);
