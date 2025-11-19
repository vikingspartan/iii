import { createClient } from '@supabase/supabase-js';

// This client should be used for server-side operations (Server Actions, API Routes, Scripts)
// It uses the SERVICE_ROLE_KEY to bypass RLS when necessary (like for grading).
// WARNING: Never expose process.env.SUPABASE_SERVICE_ROLE_KEY to the client.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  // Only throw if we are actually trying to use it, to avoid build time errors if envs are missing
  console.warn('Supabase credentials missing. Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.');
}

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

