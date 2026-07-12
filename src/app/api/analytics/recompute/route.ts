// src/app/api/analytics/recompute/route.ts
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

/**
 * Recomputes analytics caches.
 * This endpoint is admin‑protected via Supabase RLS policies (only admins can call).
 * It clears the cache tables and repopulates them based on current match data.
 */
export async function POST(request: NextRequest) {
  const supabase = await createClient();

  // 1. Clear existing caches
  await supabase.from("player_stats_cache").delete().neq("player_id", "");
  await supabase.from("tournament_points_cache").delete().neq("team_id", "");

  // 2. Populate player_stats_cache (batting & bowling aggregation)
  // Batting aggregation
  const batting = await supabase.rpc("populate_player_stats_batting");
  // Bowling aggregation
  const bowling = await supabase.rpc("populate_player_stats_bowling");

  // 3. Populate tournament_points_cache (points & NRR calculation)
  const points = await supabase.rpc("populate_tournament_points");

  if (batting.error || bowling.error || points.error) {
    const err = batting.error?.message || bowling.error?.message || points.error?.message;
    return NextResponse.json({ error: err }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
