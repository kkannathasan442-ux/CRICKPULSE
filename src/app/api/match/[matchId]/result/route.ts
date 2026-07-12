import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/match/[matchId]/result
 * Returns the final match result after completion.
 */
export async function GET(request: NextRequest, context: { params: Promise<{ matchId: string }> }) {
  const supabase = await createClient();
  const { matchId } = await context.params;

  const { data: match, error: matchErr } = await supabase
    .from('matches')
    .select('id, status, result, winning_team_id, team_a_id, team_b_id')
    .eq('id', matchId)
    .single();

  if (matchErr) return NextResponse.json({ error: matchErr.message }, { status: 400 });
  if (match.status !== 'completed') return NextResponse.json({ error: 'Match not completed' }, { status: 400 });

  // Fetch team names
  const { data: teamA, error: errA } = await supabase.from('teams').select('team_name').eq('id', match.team_a_id).single();
  const { data: teamB, error: errB } = await supabase.from('teams').select('team_name').eq('id', match.team_b_id).single();

  if (errA || errB) return NextResponse.json({ error: 'Failed to fetch team names' }, { status: 500 });

  return NextResponse.json({
    matchId,
    result: match.result,
    winningTeam: match.winning_team_id === match.team_a_id ? teamA.team_name : teamB.team_name,
    teamA: teamA.team_name,
    teamB: teamB.team_name,
  });
}
