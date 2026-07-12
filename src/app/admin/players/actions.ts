import { createClient } from '@/lib/supabase/server';
import { Player } from '@/types/player';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

/**
 * Validate uploaded image file.
 */
function validateImage(file: File) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const maxSize = 10 * 1024 * 1024; // 10 MB
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Invalid file type. Only JPEG, PNG, WebP allowed');
  }
  if (file.size > maxSize) {
    throw new Error('File size exceeds 10 MB limit');
  }
}

/**
 * Server Action – Create a new player with optional photo upload.
 */
export async function createPlayer(formData: FormData) {
  'use server';
  const supabase = await createClient();

  const playerName = (formData.get('player_name') as string) ?? '';
  const teamId = (formData.get('team_id') as string) ?? '';
  const role = (formData.get('role') as string) ?? null;
  const photoFile = formData.get('photo') as File | null;

  if (!playerName.trim() || !teamId.trim()) {
    throw new Error('Player name and team are required');
  }

  let photoUrl: string | null = null;
  if (photoFile && photoFile instanceof File && photoFile.size > 0) {
    validateImage(photoFile);
    const ext = photoFile.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from('player-photos')
      .upload(fileName, photoFile, { upsert: false, contentType: photoFile.type });
    if (uploadError) {
      throw new Error(`Photo upload failed: ${uploadError.message}`);
    }
    const { data } = supabase.storage.from('player-photos').getPublicUrl(fileName);
    photoUrl = data?.publicUrl ?? null;
  }

  const { error } = await supabase.from('players').insert({
    name: playerName.trim(),
    team_id: teamId,
    role: role?.trim() ?? null,
    photo_url: photoUrl,
  });

  if (error) {
    throw new Error(`Failed to create player: ${error.message}`);
  }

  revalidatePath('/admin/players');
  redirect('/admin/players');
}

/**
 * Server Action – Update an existing player.
 * Expected FormData fields: id, player_name, team_id, role, photo (optional replacement)
 */
export async function updatePlayer(formData: FormData) {
  'use server';
  const supabase = await createClient();

  const id = (formData.get('id') as string) ?? '';
  const playerName = (formData.get('player_name') as string) ?? '';
  const teamId = (formData.get('team_id') as string) ?? '';
  const role = (formData.get('role') as string) ?? null;
  const photoFile = formData.get('photo') as File | null;

  if (!id) throw new Error('Player ID is required');
  if (!playerName.trim() || !teamId.trim()) {
    throw new Error('Player name and team are required');
  }

  let photoUrl: string | null = null;
  if (photoFile && photoFile instanceof File && photoFile.size > 0) {
    validateImage(photoFile);
    const ext = photoFile.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from('player-photos')
      .upload(fileName, photoFile, { upsert: false, contentType: photoFile.type });
    if (uploadError) {
      throw new Error(`Photo upload failed: ${uploadError.message}`);
    }
    const { data } = supabase.storage.from('player-photos').getPublicUrl(fileName);
    photoUrl = data?.publicUrl ?? null;
  }

  const updatePayload: Partial<Player> = {
    name: playerName.trim(),
    team_id: teamId,
    role: role?.trim() ?? null,
  };
  if (photoUrl !== null) (updatePayload as any).photo_url = photoUrl;

  const { error } = await supabase.from('players').update(updatePayload).eq('id', id);
  if (error) {
    throw new Error(`Failed to update player: ${error.message}`);
  }

  revalidatePath('/admin/players');
  redirect('/admin/players');
}

/**
 * Server Action – Delete a player.
 */
export async function deletePlayer(formData: FormData) {
  'use server';
  const supabase = await createClient();
  const id = (formData.get('id') as string) ?? '';
  if (!id) throw new Error('Player ID is required for deletion');

  const { error } = await supabase.from('players').delete().eq('id', id);
  if (error) {
    throw new Error(`Failed to delete player: ${error.message}`);
  }

  revalidatePath('/admin/players');
  redirect('/admin/players');
}
