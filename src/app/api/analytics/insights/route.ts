// src/app/api/analytics/insights/route.ts
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

/**
 * Returns various cricket insights for the admin dashboard.
 * - topScorer: player with most runs (min 10 balls)
 * - topWicketTaker: player with most wickets (min 2 overs bowled)
 * - bestStrikeRate: highest strike rate (min 10 balls)
 * - bestEconomy: lowest economy (min 2 overs)
 * - teamForm: last 5 matches per team with win/loss record
 */
export async function GET(request: NextRequest) {
  const supabase = await createClient();

  // Top scorer (min 10 balls)
  const topScorerRes = await supabase
    .from("player_stats_cache")
    .select("player_id, runs, balls")
    .gt("balls", 9)
    .order("runs", { ascending: false })
    .limit(1)
    .single();

  // Top wicket taker (min 2 overs => 12 balls bowled)
  const topWicketRes = await supabase
    .from("player_stats_cache")
    .select("player_id, wickets, overs")
    .gt("overs", 1)
    .order("wickets", { ascending: false })
    .limit(1)
    .single();

  // Best strike rate (min 10 balls)
  const bestSRRes = await supabase
    .from("player_stats_cache")
    .select("player_id, strike_rate, balls")
    .gt("balls", 9)
    .order("strike_rate", { ascending: false })
    .limit(1)
    .single();

  // Best economy (min 2 overs)
  const bestEconomyRes = await supabase
    .from("player_stats_cache")
    .select("player_id, economy, overs")
    .gt("overs", 1)
    .order("economy", { ascending: true })
    .limit(1)
    .single();

  // Team form – last 5 completed matches per team
  const matchesRes = await supabase
    .from("matches")
    .select("id, team_a_id, team_b_id, winner_id, status")
    .eq("status", "completed")
    .order("date", { ascending: false })
    .limit(200); // fetch recent matches for form calculation

  if (
    topScorerRes.error ||
    topWicketRes.error ||
    bestSRRes.error ||
    bestEconomyRes.error ||
    matchesRes.error
  ) {
    const err = topScorerRes.error?.message || topWicketRes.error?.message || bestSRRes.error?.message || bestEconomyRes.error?.message || matchesRes.error?.message;
    return NextResponse.json({ error: err }, { status: 500 });
  }

  // Build team form map
  const teamForm: Record<string, { recent: string[]; wins: number; losses: number }> = {};
  const recentMatches = matchesRes.data?.slice(0, 50) || [];
  for (const m of recentMatches) {
    const teams = [m.team_a_id, m.team_b_id];
    for (const t of teams) {
      if (!teamForm[t]) {
        teamForm[t] = { recent: [], wins: 0, losses: 0 };
      }
      const outcome = m.winner_id === t ? "W" : m.winner_id ? "L" : "D"; // D for tie/no‑result
      if (teamForm[t].recent.length < 5) {
        teamForm[t].recent.push(outcome);
      }
      if (outcome === "W") teamForm[t].wins++;
      if (outcome === "L") teamForm[t].losses++;
    }
  }

  return NextResponse.json({
    topScorer: topScorerRes.data,
    topWicketTaker: topWicketRes.data,
    bestStrikeRate: bestSRRes.data,
    bestEconomy: bestEconomyRes.data,
    teamForm,
  });
}
