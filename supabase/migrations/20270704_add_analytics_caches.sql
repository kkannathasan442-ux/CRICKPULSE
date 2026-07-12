-- Migration: 20270704_add_analytics_caches.sql
-- Phase 4 analytics: player stats cache, tournament points cache, match history view

-- 1. Player Statistics Cache
CREATE TABLE IF NOT EXISTS player_stats_cache (
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  tournament_id UUID NULL REFERENCES tournaments(id) ON DELETE SET NULL,
  runs INT DEFAULT 0,
  balls INT DEFAULT 0,
  fours INT DEFAULT 0,
  sixes INT DEFAULT 0,
  strike_rate NUMERIC GENERATED ALWAYS AS (CASE WHEN balls = 0 THEN 0 ELSE (runs::numeric / balls) * 100 END) STORED,
  wickets INT DEFAULT 0,
  overs NUMERIC GENERATED ALWAYS AS (balls / 6.0) STORED,
  runs_conceded INT DEFAULT 0,
  economy NUMERIC GENERATED ALWAYS AS (
    CASE 
      WHEN balls = 0 THEN 0 
      ELSE runs_conceded::numeric / (balls / 6.0)
    END
  ) STORED,
  PRIMARY KEY (player_id, tournament_id)
);

-- 2. Tournament Points Cache
CREATE TABLE IF NOT EXISTS tournament_points_cache (
  tournament_id UUID NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  points INT DEFAULT 0,
  nrr NUMERIC DEFAULT 0,
  PRIMARY KEY (tournament_id, team_id)
);

-- 3. Match History View (completed matches only)
ALTER TABLE innings ADD COLUMN IF NOT EXISTS match_id UUID REFERENCES matches(id) ON DELETE CASCADE;
ALTER TABLE innings ADD COLUMN IF NOT EXISTS batting_team_id UUID REFERENCES teams(id) ON DELETE SET NULL;
ALTER TABLE ball_by_ball ADD COLUMN IF NOT EXISTS innings_id UUID REFERENCES innings(id) ON DELETE CASCADE;
ALTER TABLE ball_by_ball ADD COLUMN IF NOT EXISTS runs INT DEFAULT 0;
ALTER TABLE ball_by_ball ADD COLUMN IF NOT EXISTS extra_type TEXT;

ALTER TABLE matches ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'upcoming';
ALTER TABLE matches ADD COLUMN IF NOT EXISTS winner_id UUID REFERENCES teams(id) ON DELETE SET NULL;

CREATE OR REPLACE VIEW match_history AS
SELECT
  m.id AS match_id,
  m.tournament_id,
  m.team_a_id,
  m.team_b_id,
  t_a.name AS team_a_name,
  t_b.name AS team_b_name,
  m.status,
  m.date,
  COALESCE(SUM(CASE WHEN i.batting_team_id = m.team_a_id THEN b.runs + CASE WHEN b.extra_type IN ('wide','no-ball') THEN 1 ELSE 0 END END),0) AS team_a_runs,
  COALESCE(SUM(CASE WHEN i.batting_team_id = m.team_b_id THEN b.runs + CASE WHEN b.extra_type IN ('wide','no-ball') THEN 1 ELSE 0 END END),0) AS team_b_runs,
  m.winner_id
FROM matches m
LEFT JOIN innings i ON i.match_id = m.id
LEFT JOIN ball_by_ball b ON b.innings_id = i.id
LEFT JOIN teams t_a ON m.team_a_id = t_a.id
LEFT JOIN teams t_b ON m.team_b_id = t_b.id
WHERE m.status = 'completed'
GROUP BY m.id, m.tournament_id, m.team_a_id, m.team_b_id, t_a.name, t_b.name, m.status, m.date, m.winner_id;
