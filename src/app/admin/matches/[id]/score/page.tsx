import { ScoringPad } from "@/components/scoring/ScoringPad";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function ScoreMatchPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const supabase = await createClient();
  
  const { data: match } = await supabase
    .from('matches')
    .select('*, team_a:teams!matches_team_a_id_fkey(*), team_b:teams!matches_team_b_id_fkey(*)')
    .eq('id', params.id)
    .single();

  if (!match) {
    redirect('/admin/matches');
  }

  // Fetch current innings
  const { data: innings } = await supabase
    .from('innings')
    .select('*')
    .eq('match_id', params.id)
    .order('innings_number', { ascending: false })
    .limit(1)
    .single();

  let currentInnings = innings;
  if (!currentInnings) {
    // If no innings exists, create the first one
    const { data: newInnings } = await supabase
      .from('innings')
      .insert([{
        match_id: params.id,
        team_id: match.toss_decision === 'bat' ? match.toss_winner_id : (match.toss_winner_id === match.team_a_id ? match.team_b_id : match.team_a_id),
        innings_number: 1,
      }])
      .select()
      .single();
    currentInnings = newInnings;
  }

  // Fetch balls for current innings
  const { data: balls } = await supabase
    .from('ball_by_ball')
    .select('*')
    .eq('innings_id', currentInnings?.id || '')
    .order('over_number', { ascending: true })
    .order('ball_number', { ascending: true });

  const initialData = {
    match,
    innings: currentInnings,
    balls: balls || []
  };

  return (
    <div className="h-full bg-slate-950 max-w-md mx-auto relative shadow-2xl overflow-hidden rounded-xl border border-slate-800">
      <ScoringPad matchId={params.id} initialData={initialData} />
    </div>
  );
}
