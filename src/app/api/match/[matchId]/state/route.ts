import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/match/[matchId]/state
 * Returns live match state for scoreboard and UI.
 */
export async function GET(request: NextRequest, context: { params: Promise<{ matchId: string }> }) {
  const supabase = await createClient();
  const { matchId } = await context.params;

  // Verify admin (or public read allowed) – we just ensure user exists for admin actions, but public can also view.
  const { data: { user } } = await supabase.auth.getUser();
  // No restriction on read; proceed.

  // Fetch match details
  const { data: match, error: matchErr } = await supabase
    .from('matches')
    .select('id, status, current_innings, overs_per_match, team_a_id, team_b_id, toss_winner_id, toss_decision')
    .eq('id', matchId)
    .single();
  if (matchErr) return NextResponse.json({ error: matchErr.message }, { status: 400 });

  // Fetch innings state for current innings
  const { data: inn, error: innErr } = await supabase
    .from('innings_state')
    .select('innings, total_runs, total_wickets, overs_completed, balls_in_current_over, status, target')
    .eq('match_id', matchId)
    .eq('innings', match.current_innings)
    .single();
  if (innErr) return NextResponse.json({ error: innErr.message }, { status: 400 });

  // Calculate overs as decimal (e.g., 12.3)
  const overs = inn.overs_completed + inn.balls_in_current_over / 6;
  const runRate = inn.total_runs / overs || 0;
  const requiredRunRate = inn.target ? (inn.target - inn.total_runs) / (match.overs_per_match - inn.overs_completed - inn.balls_in_current_over / 6) : null;

  // Current batsmen and bowler can be derived from latest ball event (optional)
  const { data: latestBall, error: ballErr } = await supabase
    .from('match_events')
    .select('striker_id, non_striker_id, bowler_id')
    .eq('match_id', matchId)
    .eq('innings', inn.innings)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  const response = {
    match,
    innings: inn,
    overs: Number(overs.toFixed(2)),
    runRate: Number(runRate.toFixed(2)),
    requiredRunRate: requiredRunRate ? Number(requiredRunRate.toFixed(2)) : null,
    currentBatsmen: latestBall ? { strikerId: latestBall.striker_id, nonStrikerId: latestBall.non_striker_id } : null,
    currentBowlerId: latestBall ? latestBall.bowler_id : null,
  };

  return NextResponse.json(response);
}
