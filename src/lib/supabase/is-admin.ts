import type { SupabaseClient } from '@supabase/supabase-js';

/** Asks the database whether the signed-in user is one of the site's admins. */
export async function isAdmin(supabase: SupabaseClient): Promise<boolean> {
  const { data } = await supabase.rpc('is_admin');
  return data === true;
}
