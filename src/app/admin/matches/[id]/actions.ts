import { Match } from '@/types/match';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

/**
 * Server Action – Create a new match.
 * Expected FormData fields:
 * - tournament_id (string, required)
 * - team_a_id (string, required)
 * - team_b_id (string, required)
 * - date (string, required) – YYYY-MM-DD
 * - time (string, required) – HH:MM
 * - venue (string, optional)
 */
export async function createMatch(formData: FormData) {
  'use server';
  const supabase = await createClient();

  const tournamentId = (formData.get('tournament_id') as string) ?? '';
  const teamA = (formData.get('team_a_id') as string) ?? '';
  const teamB = (formData.get('team_b_id') as string) ?? '';
  const date = (formData.get('date') as string) ?? '';
  const time = (formData.get('time') as string) ?? '';
  const venue = (formData.get('venue') as string) ?? null;

  if (!tournamentId || !teamA || !teamB || !date || !time) {
    throw new Error('All required fields must be provided');
  }
  if (teamA === teamB) {
    throw new Error('Team A and Team B must be different');
  }

  // Prevent duplicate match (same tournament, teams, date)
  // @ts-ignore
  const { data: duplicate, error: dupErr } = await supabase
    .from('matches')
    .select('id')
    .eq('tournament_id', tournamentId)
      .eq('team_a_id' as any, teamA)
      .eq('team_b_id' as any, teamB)
    .eq('date', date)
    .single();

  if (dupErr && dupErr.code !== 'PGRST116') {
    // Unexpected error
    throw new Error(`Failed to check duplicate matches: ${dupErr.message}`);
  }
  if (duplicate) {
    throw new Error('A match with the same teams and date already exists');
  }

  const { error } = await supabase.from('matches').insert({
    tournament_id: tournamentId,
      // @ts-ignore
      team_a_id: teamA,
      // @ts-ignore
      team_b_id: teamB,
    date,
    time,
    venue,
  });

  if (error) {
    throw new Error(`Failed to create match: ${error.message}`);
  }

  revalidatePath('/admin/matches');
  redirect('/admin/matches');
}

/**
 * Server Action – Update an existing match.
 * Expected FormData fields: id (string, required) and any of the fields from createMatch.
 */
export async function updateMatch(formData: FormData) {
  'use server';
  const supabase = await createClient();

  const id = (formData.get('id') as string) ?? '';
  if (!id) throw new Error('Match ID is required');

  const tournamentId = (formData.get('tournament_id') as string) ?? undefined;
  const teamA = (formData.get('team_a_id') as string) ?? undefined;
  const teamB = (formData.get('team_b_id') as string) ?? undefined;
  const date = (formData.get('date') as string) ?? undefined;
  const time = (formData.get('time') as string) ?? undefined;
  const venue = (formData.get('venue') as string) ?? undefined;

  const updatePayload: any = {};
  if (tournamentId) updatePayload.tournament_id = tournamentId;
      // @ts-ignore
      if (teamA) updatePayload.team_a_id = teamA;
      // @ts-ignore
      if (teamB) updatePayload.team_b_id = teamB;
  if (date) updatePayload.date = date;
  if (time) updatePayload.time = time;
  if (venue !== undefined) updatePayload.venue = venue;

  if (teamA && teamB && teamA === teamB) {
    throw new Error('Team A and Team B must be different');
  }

  // Optional duplicate check if teams, tournament, and date are being changed
  if (tournamentId && teamA && teamB && date) {
// @ts-ignore
    const { data: dup, error: dupErr } = await supabase
      .from('matches')
      .select('id')
      .eq('tournament_id', tournamentId)
      .eq('team_a_id' as any, teamA)
      .eq('team_b_id', teamB)
      .eq('date', date)
      .neq('id', id)
      .single();
    if (dupErr && dupErr.code !== 'PGRST116') {
      throw new Error(`Failed to verify duplicate matches: ${dupErr.message}`);
    }
    if (dup) {
      throw new Error('Another match with the same teams and date already exists');
    }
  }

  const { error } = await supabase.from('matches').update(updatePayload).eq('id', id);
  if (error) {
    throw new Error(`Failed to update match: ${error.message}`);
  }

  revalidatePath('/admin/matches');
  redirect('/admin/matches');
}

/**
 * Server Action – Cancel a match (set status to 'cancelled').
 * Expected FormData fields: id (string, required)
 */
export async function cancelMatch(formData: FormData) {
  'use server';
  const supabase = await createClient();
  const id = (formData.get('id') as string) ?? '';
  if (!id) throw new Error('Match ID is required');

  const { error } = await supabase
    .from('matches')
    .update({ status: 'cancelled' })
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to cancel match: ${error.message}`);
  }

  revalidatePath('/admin/matches');
  redirect('/admin/matches');
}
