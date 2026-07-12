// src/types/player.ts
export interface Player {
  id: string;
  name: string;
  team_id: string;
  role?: string;
  // Add other fields as needed based on DB schema
}
