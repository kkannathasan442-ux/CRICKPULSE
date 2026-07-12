import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/match/[matchId]/event
 * Records a ball event for a live match.
 * Expected JSON body:
 * {
 *   "innings": number,
 *   "over": number,
 *   "ball": number,
 *   "runs": number,
 *   "extras": { "type": "wide"|"no_ball"|"bye"|"leg_bye", "runs": number },
 *   "wicket": { "type": "bowled"|..., "player_out_id": string, "bowler_id": string },
 *   "commentary": string
 * }
 */
export async function POST(request: NextRequest, context: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await context.params;
  const supabase = await createClient();

  // Authenticate admin
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const payload = await request.json();
  const { innings, over, ball, runs = 0, extras, wicket, commentary } = payload;

  if (!innings || !over || !ball) {
    return NextResponse.json({ error: 'innings, over, and ball are required' }, { status: 400 });
  }

  // Verify match is live
  const { data: match, error: matchErr } = await supabase
    .from('matches')
    .select('id, status, tournament_id, overs_per_match, current_innings, toss_winner_id')
    .eq('id', matchId)
    .single();
  if (matchErr) return NextResponse.json({ error: matchErr.message }, { status: 400 });
  if (match.status !== 'live') return NextResponse.json({ error: 'Match not live' }, { status: 400 });

  // Get current innings state
  const { data: innState, error: innErr } = await supabase
    .from('innings_state')
    .select('id, total_runs, total_wickets, overs_completed, balls_in_current_over, status')
    .eq('match_id', matchId)
    .eq('innings', innings)
    .single();
  if (innErr) return NextResponse.json({ error: innErr.message }, { status: 400 });

  // Validate ball sequence
  const expectedOver = innState.overs_completed + 1;
  const expectedBall = innState.balls_in_current_over + 1;
  if (over !== expectedOver || ball !== expectedBall) {
    return NextResponse.json({ error: `Invalid over/ball. Expected over ${expectedOver}, ball ${expectedBall}` }, { status: 400 });
  }

  // Prevent duplicate event (unique constraint will also guard)
  const { error: dupErr } = await supabase
    .from('match_events')
    .insert({
      match_id: matchId,
      innings,
      over_number: over,
      ball_number: ball,
      runs,
      extras: extras ? extras : {},
      wicket: wicket ? wicket : null,
      commentary: commentary || null,
    });
  if (dupErr) {
    return NextResponse.json({ error: dupErr.message }, { status: 500 });
  }

  // Update innings state
  const updatedRuns = innState.total_runs + runs + (extras?.runs ?? 0);
  const updatedWickets = innState.total_wickets + (wicket ? 1 : 0);
  let newBallsInOver = innState.balls_in_current_over + 1;
  let newOversCompleted = innState.overs_completed;
  if (newBallsInOver > 6) {
    // Should never happen due to validation, but handle overflow
    newOversCompleted += 1;
    newBallsInOver = 1;
  }
  if (newBallsInOver === 6) {
    newOversCompleted += 1;
    newBallsInOver = 0; // Next ball will be 1 of new over
  }

  const { error: updateErr } = await supabase
    .from('innings_state')
    .update({
      total_runs: updatedRuns,
      total_wickets: updatedWickets,
      overs_completed: newOversCompleted,
      balls_in_current_over: newBallsInOver,
    })
    .eq('id', innState.id);
  if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 500 });

  // Check for innings completion
  const oversPerInnings = match.overs_per_match;
  const inningsFinished =
    updatedWickets >= 10 || newOversCompleted >= oversPerInnings;

  if (inningsFinished) {
    // Mark innings as completed
    await supabase
      .from('innings_state')
      .update({ status: 'COMPLETED' })
      .eq('id', innState.id);

    if (innings === 1) {
      // Start second innings
      const target = updatedRuns + 1;
      await supabase.from('innings_state').insert({
        match_id: matchId,
        innings: 2,
        status: 'NOT_STARTED',
        target,
      });
      await supabase
        .from('matches')
        .update({ current_innings: 2 })
        .eq('id', matchId);
    } else {
      // Second innings finished – determine result
      const { data: secondInn } = await supabase
        .from('innings_state')
        .select('total_runs, total_wickets, target')
        .eq('match_id', matchId)
        .eq('innings', 2)
        .single();
      if (!secondInn) {
        throw new Error('Second innings data not found');
      }
      let winningTeamId = null;
      let result = '';
      if (secondInn.total_runs >= secondInn.target) {
        // chasing team wins
        const { data: matchData } = await supabase
          .from('matches')
          .select('team_a_id, team_b_id')
          .eq('id', matchId)
          .single();
        if (!matchData) {
          throw new Error('Match data not found');
        }
        // Determine which team was batting second
        const battingSecond = matchData.team_a_id === match.toss_winner_id ? matchData.team_b_id : matchData.team_a_id;
        winningTeamId = battingSecond;
        result = 'won by ' + (secondInn.total_runs - secondInn.target + 1) + ' runs';
      } else {
        // defending team wins
        const { data: matchData } = await supabase
          .from('matches')
          .select('team_a_id, team_b_id')
          .eq('id', matchId)
          .single();
        const battingFirst = match.toss_winner_id;
        winningTeamId = battingFirst;
        const wicketsLost = secondInn.total_wickets;
        result = 'won by ' + (10 - wicketsLost) + ' wickets';
      }
      await supabase
        .from('matches')
        .update({ status: 'completed', winning_team_id: winningTeamId, result })
        .eq('id', matchId);
    }
  }

  return NextResponse.json({ success: true });
}
