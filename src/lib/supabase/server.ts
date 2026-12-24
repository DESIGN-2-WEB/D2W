import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from './env';

/**
 * Anonymous client for Server Components and Server Actions.
 * A fresh client per call so no session can ever leak between visitors.
 * Everything it can do is limited by the Row Level Security policies in supabase/schema.sql.
 * Pass a signed-in user's access token to act as that user.
 */
export function createServerSupabase(accessToken?: string): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined,
  });
}
