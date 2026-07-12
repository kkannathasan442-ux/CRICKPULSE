// src/types/match.ts
export interface Match {
  id: string;
  tournament_id: string;
  team_a?: { team_name: string } | null;
  team_b?: { team_name: string } | null;
  status: string;
  result?: string;
  date?: string;
  time?: string;
}
