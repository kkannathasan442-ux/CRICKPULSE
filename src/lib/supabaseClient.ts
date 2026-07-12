// src/lib/supabaseClient.ts
import { createClient } from "@supabase/supabase-js";

// Public client for browser – anonymous read‑only access
export const supabaseClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string
);
