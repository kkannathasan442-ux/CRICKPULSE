import { createClient } from '@/lib/supabase/server';

/**
 * Upload a file to Supabase Storage.
 * If the bucket does not exist or upload fails, returns null.
 * Returns the public URL of the uploaded file.
 */
export async function uploadFile(
  bucket: string,
  path: string,
  file: File
): Promise<string | null> {
  const supabase = await createClient();

  // Ensure bucket exists (no explicit check, rely on Supabase error handling)
  const extension = file.name.split('.').pop();
  const fileName = `${path}/${crypto.randomUUID()}.${extension}`;

  const { data: uploadData, error } = await supabase.storage
    .from(bucket)
    .upload(fileName, file, { upsert: false });

  if (error) {
    console.error('Supabase storage upload error:', error);
    return null;
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
  const publicUrl = data?.publicUrl ?? '';
  return publicUrl;
}
