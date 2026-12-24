export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
// Newer projects issue a "publishable" key (sb_publishable_...); older ones use the legacy anon key.
export const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
