import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

/**
 * Register a team to a tournament.
 * Expected FormData fields: tournament_id (string), team_id (string)
 */
export async function registerTeam(formData: FormData) {
  'use server';
  const supabase = await createClient();

  const tournamentId = (formData.get('tournament_id') as string) ?? '';
  const teamId = (formData.get('team_id') as string) ?? '';

  if (!tournamentId || !teamId) {
    throw new Error('Tournament ID and Team ID are required');
  }

  // Check for duplicate registration
  const { data: existing, error: fetchError } = await supabase
    .from('tournament_teams')
    .select('id')
    .eq('tournament_id', tournamentId)
    .eq('team_id', teamId)
    .single();

  if (fetchError && fetchError.code !== 'PGRST116') {
    // ignore not found error code, but handle others
    throw new Error(`Failed to verify registration: ${fetchError.message}`);
  }

  if (existing) {
    throw new Error('Team is already registered for this tournament');
  }

  const { error: insertError } = await supabase.from('tournament_teams').insert({
    tournament_id: tournamentId,
    team_id: teamId,
  });

  if (insertError) {
    throw new Error(`Failed to register team: ${insertError.message}`);
  }

  revalidatePath(`/admin/tournaments/${tournamentId}`);
  redirect(`/admin/tournaments/${tournamentId}`);
}

/**
 * Unregister a team from a tournament.
 * Expected FormData fields: tournament_id (string), team_id (string)
 */
export async function unregisterTeam(formData: FormData) {
  'use server';
  const supabase = await createClient();

  const tournamentId = (formData.get('tournament_id') as string) ?? '';
  const teamId = (formData.get('team_id') as string) ?? '';

  if (!tournamentId || !teamId) {
    throw new Error('Tournament ID and Team ID are required');
  }

  const { error } = await supabase
    .from('tournament_teams')
    .delete()
    .eq('tournament_id', tournamentId)
    .eq('team_id', teamId);

  if (error) {
    throw new Error(`Failed to unregister team: ${error.message}`);
  }

  revalidatePath(`/admin/tournaments/${tournamentId}`);
  redirect(`/admin/tournaments/${tournamentId}`);
}
