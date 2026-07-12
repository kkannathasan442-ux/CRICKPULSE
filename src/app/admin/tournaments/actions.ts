import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

/**
 * Server Action – Create a new tournament.
 *
 * Expected FormData fields:
 * - name (string, required, non‑empty)
 * - overs (string, required, positive integer)
 * - maxTeams (string, optional) – parsed to integer or null
 * - startDate (string, optional) – ISO date or empty
 * - endDate (string, optional) – ISO date or empty
 */
export async function createTournament(formData: FormData) {
  'use server';
  const supabase = await createClient();

  const name = (formData.get('name') as string | null) ?? '';
  const oversRaw = (formData.get('overs') as string | null) ?? '';
  const maxTeamsRaw = formData.get('maxTeams') as string | null;
  const startDate = (formData.get('startDate') as string | null) ?? null;
  const endDate = (formData.get('endDate') as string | null) ?? null;

  // Validation
  if (!name.trim()) throw new Error('Tournament name cannot be empty');

  const overs = parseInt(oversRaw, 10);
  if (isNaN(overs) || overs <= 0) {
    throw new Error('Overs must be a positive integer');
  }

  const maxTeams = maxTeamsRaw ? parseInt(maxTeamsRaw, 10) : null;
  if (maxTeamsRaw && (isNaN(maxTeams as number) || (maxTeams as number) <= 0)) {
    throw new Error('Max Teams must be a positive integer when provided');
  }

  const { error } = await supabase.from('tournaments').insert({
    tournament_name: name.trim(),
    overs_per_match: overs,
    max_teams: maxTeams,
    start_date: startDate || null,
    end_date: endDate || null,
    status: 'upcoming',
  });

  if (error) {
    throw new Error(`Failed to create tournament: ${error.message}`);
  }

  revalidatePath('/admin/tournaments');
  redirect('/admin/tournaments');
}


/**
 * Server Action – Update an existing tournament.
 *
 * Expected FormData fields:
 * - id (string, required)
 * - name (string, required, non‑empty)
 * - overs (string, required, positive integer)
 * - maxTeams (string, optional) – parsed to integer or null
 * - startDate (string, optional) – ISO date or empty
 * - endDate (string, optional) – ISO date or empty
 */
export async function updateTournament(formData: FormData) {
  'use server';
  const supabase = await createClient();

  const id = (formData.get('id') as string | null) ?? '';
  const name = (formData.get('name') as string | null) ?? '';
  const oversRaw = (formData.get('overs') as string | null) ?? '';
  const maxTeamsRaw = formData.get('maxTeams') as string | null;
  const startDate = (formData.get('startDate') as string | null) ?? null;
  const endDate = (formData.get('endDate') as string | null) ?? null;

  // Validation
  if (!id) throw new Error('Tournament ID is required');
  if (!name.trim()) throw new Error('Tournament name cannot be empty');

  const overs = parseInt(oversRaw, 10);
  if (isNaN(overs) || overs <= 0) {
    throw new Error('Overs must be a positive integer');
  }

  const maxTeams = maxTeamsRaw ? parseInt(maxTeamsRaw, 10) : null;
  if (maxTeamsRaw && (isNaN(maxTeams as number) || (maxTeams as number) <= 0)) {
    throw new Error('Max Teams must be a positive integer when provided');
  }

  const { error } = await supabase
    .from('tournaments')
    .update({
      tournament_name: name.trim(),
      overs_per_match: overs,
      max_teams: maxTeams,
      start_date: startDate || null,
      end_date: endDate || null,
    })
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to update tournament: ${error.message}`);
  }

  revalidatePath('/admin/tournaments');
  redirect('/admin/tournaments');
}

/**
 * Server Action – Delete a tournament.
 *
 * Expected FormData field:
 * - id (string, required)
 */
export async function deleteTournament(formData: FormData) {
  'use server';
  const supabase = await createClient();
  const id = (formData.get('id') as string | null) ?? '';

  if (!id) throw new Error('Tournament ID is required for deletion');

  const { error } = await supabase.from('tournaments').delete().eq('id', id);

  if (error) {
    throw new Error(`Failed to delete tournament: ${error.message}`);
  }

  revalidatePath('/admin/tournaments');
  redirect('/admin/tournaments');
}
