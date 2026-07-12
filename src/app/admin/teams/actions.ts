import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

/**
 * Validate uploaded image file.
 * Throws an Error if validation fails.
 */
function validateImage(file: File) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const maxSize = 10 * 1024 * 1024; // 10 MB
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Invalid file type. Only JPEG, PNG, and WebP are allowed');
  }
  if (file.size > maxSize) {
    throw new Error('File size exceeds 10 MB limit');
  }
}

/**
 * Server Action – Create a new team with optional logo upload.
 */
export async function createTeam(formData: FormData) {
  'use server';
  const supabase = await createClient();

  const teamName = (formData.get('team_name') as string) ?? '';
  const ownerName = (formData.get('owner_name') as string) ?? '';
  const contact = (formData.get('contact') as string) ?? '';
  const logoFile = formData.get('logo') as File | null;

  if (!teamName.trim() || !ownerName.trim() || !contact.trim()) {
    throw new Error('Team name, owner name, and contact are required');
  }

  let logoUrl: string | null = null;
  if (logoFile && logoFile instanceof File && logoFile.size > 0) {
    validateImage(logoFile);
    const fileExt = logoFile.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from('team-logos')
      .upload(fileName, logoFile, { upsert: false, contentType: logoFile.type });
    if (uploadError) {
      throw new Error(`Logo upload failed: ${uploadError.message}`);
    }
    const { data: urlData } = supabase.storage.from('team-logos').getPublicUrl(fileName);
    logoUrl = urlData?.publicUrl ?? null;
  }

  const { error } = await supabase.from('teams').insert({
    team_name: teamName.trim(),
    owner_name: ownerName.trim(),
    contact: contact.trim(),
    logo_url: logoUrl,
  });

  if (error) {
    throw new Error(`Failed to create team: ${error.message}`);
  }

  revalidatePath('/admin/teams');
  redirect('/admin/teams');
}

/**
 * Server Action – Update an existing team.
 * Expected FormData fields: id, team_name, owner_name, contact, logo (optional replacement)
 */
export async function updateTeam(formData: FormData) {
  'use server';
  const supabase = await createClient();

  const id = (formData.get('id') as string) ?? '';
  const teamName = (formData.get('team_name') as string) ?? '';
  const ownerName = (formData.get('owner_name') as string) ?? '';
  const contact = (formData.get('contact') as string) ?? '';
  const logoFile = formData.get('logo') as File | null;

  if (!id) throw new Error('Team ID is required');
  if (!teamName.trim() || !ownerName.trim() || !contact.trim()) {
    throw new Error('Team name, owner name, and contact are required');
  }

  let logoUrl: string | null = null;
  if (logoFile && logoFile instanceof File && logoFile.size > 0) {
    validateImage(logoFile);
    const fileExt = logoFile.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from('team-logos')
      .upload(fileName, logoFile, { upsert: false, contentType: logoFile.type });
    if (uploadError) {
      throw new Error(`Logo upload failed: ${uploadError.message}`);
    }
    const { data: urlData } = supabase.storage.from('team-logos').getPublicUrl(fileName);
    logoUrl = urlData?.publicUrl ?? null;
  }

  const updatePayload: any = {
    team_name: teamName.trim(),
    owner_name: ownerName.trim(),
    contact: contact.trim(),
  };
  if (logoUrl !== null) updatePayload.logo_url = logoUrl;

  const { error } = await supabase.from('teams').update(updatePayload).eq('id', id);

  if (error) {
    throw new Error(`Failed to update team: ${error.message}`);
  }

  revalidatePath('/admin/teams');
  redirect('/admin/teams');
}

/**
 * Server Action – Delete a team.
 */
export async function deleteTeam(formData: FormData) {
  'use server';
  const supabase = await createClient();
  const id = (formData.get('id') as string) ?? '';
  if (!id) throw new Error('Team ID is required for deletion');

  const { error } = await supabase.from('teams').delete().eq('id', id);
  if (error) {
    throw new Error(`Failed to delete team: ${error.message}`);
  }

  revalidatePath('/admin/teams');
  redirect('/admin/teams');
}
