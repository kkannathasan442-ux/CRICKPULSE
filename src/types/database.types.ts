export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      ball_by_ball: {
        Row: {
          ball_number: number
          bowler_id: string | null
          created_at: string | null
          extra_type: string | null
          extras_awarded: number | null
          id: string
          innings_id: string | null
          is_extra: boolean | null
          is_wicket: boolean | null
          match_id: string | null
          non_striker_id: string | null
          over_number: number
          player_out_id: string | null
          runs_scored: number | null
          striker_id: string | null
          wicket_type: string | null
        }
        Insert: {
          ball_number: number
          bowler_id?: string | null
          created_at?: string | null
          extra_type?: string | null
          extras_awarded?: number | null
          id?: string
          innings_id?: string | null
          is_extra?: boolean | null
          is_wicket?: boolean | null
          match_id?: string | null
          non_striker_id?: string | null
          over_number: number
          player_out_id?: string | null
          runs_scored?: number | null
          striker_id?: string | null
          wicket_type?: string | null
        }
        Update: {
          ball_number?: number
          bowler_id?: string | null
          created_at?: string | null
          extra_type?: string | null
          extras_awarded?: number | null
          id?: string
          innings_id?: string | null
          is_extra?: boolean | null
          is_wicket?: boolean | null
          match_id?: string | null
          non_striker_id?: string | null
          over_number?: number
          player_out_id?: string | null
          runs_scored?: number | null
          striker_id?: string | null
          wicket_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ball_by_ball_bowler_id_fkey"
            columns: ["bowler_id"]
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ball_by_ball_innings_id_fkey"
            columns: ["innings_id"]
            referencedRelation: "innings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ball_by_ball_match_id_fkey"
            columns: ["match_id"]
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ball_by_ball_non_striker_id_fkey"
            columns: ["non_striker_id"]
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ball_by_ball_player_out_id_fkey"
            columns: ["player_out_id"]
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ball_by_ball_striker_id_fkey"
            columns: ["striker_id"]
            referencedRelation: "players"
            referencedColumns: ["id"]
          }
        ]
      }
      innings: {
        Row: {
          created_at: string | null
          id: string
          innings_number: number
          is_completed: boolean | null
          match_id: string | null
          team_id: string | null
          total_overs: number | null
          total_runs: number | null
          total_wickets: number | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          innings_number: number
          is_completed?: boolean | null
          match_id?: string | null
          team_id?: string | null
          total_overs?: number | null
          total_runs?: number | null
          total_wickets?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          innings_number?: number
          is_completed?: boolean | null
          match_id?: string | null
          team_id?: string | null
          total_overs?: number | null
          total_runs?: number | null
          total_wickets?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "innings_match_id_fkey"
            columns: ["match_id"]
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "innings_team_id_fkey"
            columns: ["team_id"]
            referencedRelation: "teams"
            referencedColumns: ["id"]
          }
        ]
      }
      matches: {
        Row: {
          created_at: string | null
          date: string | null
          ground: string | null
          id: string
          result: string | null
          status: string | null
          team_a_id: string | null
          team_b_id: string | null
          time: string | null
          toss_decision: string | null
          toss_winner_id: string | null
          tournament_id: string | null
          winning_team_id: string | null
          current_innings: number | null
        }
        Insert: {
          created_at?: string | null
          date?: string | null
          ground?: string | null
          id?: string
          result?: string | null
          status?: string | null
          team_a_id?: string | null
          team_b_id?: string | null
          time?: string | null
          toss_decision?: string | null
          toss_winner_id?: string | null
          tournament_id?: string | null
          winning_team_id?: string | null
          current_innings?: number | null
        }
        Update: {
          created_at?: string | null
          date?: string | null
          ground?: string | null
          id?: string
          result?: string | null
          status?: string | null
          team_a_id?: string | null
          team_b_id?: string | null
          time?: string | null
          toss_decision?: string | null
          toss_winner_id?: string | null
          tournament_id?: string | null
          winning_team_id?: string | null
          current_innings?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_team_a_id_fkey"
            columns: ["team_a_id"]
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_team_b_id_fkey"
            columns: ["team_b_id"]
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_toss_winner_id_fkey"
            columns: ["toss_winner_id"]
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_tournament_id_fkey"
            columns: ["tournament_id"]
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_winning_team_id_fkey"
            columns: ["winning_team_id"]
            referencedRelation: "teams"
            referencedColumns: ["id"]
          }
        ]
      }
      players: {
        Row: {
          contact_number: string | null
          created_at: string | null
          id: string
          jersey_number: string | null
          photo_url: string | null
          player_name: string
          role: string
          team_id: string | null
        }
        Insert: {
          contact_number?: string | null
          created_at?: string | null
          id?: string
          jersey_number?: string | null
          photo_url?: string | null
          player_name: string
          role: string
          team_id?: string | null
        }
        Update: {
          contact_number?: string | null
          created_at?: string | null
          id?: string
          jersey_number?: string | null
          photo_url?: string | null
          player_name?: string
          role?: string
          team_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "players_team_id_fkey"
            columns: ["team_id"]
            referencedRelation: "teams"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          full_name: string | null
          id: string
          role: string
        }
        Insert: {
          created_at?: string | null
          full_name?: string | null
          id: string
          role?: string
        }
        Update: {
          created_at?: string | null
          full_name?: string | null
          id?: string
          role?: string
        }
        Relationships: []
      }
      teams: {
        Row: {
          created_at: string | null
          id: string
          logo_url: string | null
          owner_name: string | null
          owner_phone: string | null
          team_name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          logo_url?: string | null
          owner_name?: string | null
          owner_phone?: string | null
          team_name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          logo_url?: string | null
          owner_name?: string | null
          owner_phone?: string | null
          team_name?: string
        }
        Relationships: []
      }
      tournament_teams: {
        Row: {
          id: string
          team_id: string | null
          tournament_id: string | null
        }
        Insert: {
          id?: string
          team_id?: string | null
          tournament_id?: string | null
        }
        Update: {
          id?: string
          team_id?: string | null
          tournament_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tournament_teams_team_id_fkey"
            columns: ["team_id"]
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_teams_tournament_id_fkey"
            columns: ["tournament_id"]
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          }
        ]
      }
      tournaments: {
        Row: {
          created_at: string | null
          end_date: string | null
          id: string
          max_teams: number | null
          overs_per_match: number
          start_date: string | null
          status: string | null
          tournament_name: string
        }
        Insert: {
          created_at?: string | null
          end_date?: string | null
          id?: string
          max_teams?: number | null
          overs_per_match: number
          start_date?: string | null
          status?: string | null
          tournament_name: string
        }
        Update: {
          created_at?: string | null
          end_date?: string | null
          id?: string
          max_teams?: number | null
          overs_per_match?: number
          start_date?: string | null
          status?: string | null
          tournament_name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
