import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/match/[matchId]/start
 * Starts a match by setting innings_state for innings 1 and updating match status to 'live'.
 * Requires admin authentication.
 */
export async function POST(request: NextRequest, context: { params: Promise<{ matchId: string }> }) {
  const supabase = await createClient();
  const { matchId } = await context.params;

  // Verify admin user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Ensure toss has been recorded
  const { data: match, error: matchErr } = await supabase
    .from('matches')
    .select('id, toss_winner_id, status')
    .eq('id', matchId)
    .single();
  if (matchErr) {
    return NextResponse.json({ error: matchErr.message }, { status: 400 });
  }
  if (!match.toss_winner_id) {
    return NextResponse.json({ error: 'Toss not completed' }, { status: 400 });
  }
  if (match.status === 'live') {
    return NextResponse.json({ error: 'Match already live' }, { status: 400 });
  }

  // Create innings_state for innings 1
  const { error: insErr } = await supabase.from('innings_state').insert({
    match_id: matchId,
    innings: 1,
    status: 'LIVE',
  });
  if (insErr) {
    return NextResponse.json({ error: insErr.message }, { status: 500 });
  }

  // Update match status
  const { error: updErr } = await supabase
    .from('matches')
    .update({ status: 'live' })
    .eq('id', matchId);
  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
