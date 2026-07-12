// src/app/api/analytics/player-stats/route.ts
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tournamentId = searchParams.get("tournamentId");
  const playerId = searchParams.get("playerId");

  const supabase = await createClient();

  // Build query on player_stats_cache
  let query = supabase
    .from("player_stats_cache")
    .select("*");

  if (tournamentId) {
    query = query.eq("tournament_id", tournamentId);
  }
  if (playerId) {
    query = query.eq("player_id", playerId);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ stats: data });
}
