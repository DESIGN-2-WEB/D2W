'use server';

import { revalidatePath } from 'next/cache';
import { isAdmin } from '@/lib/supabase/is-admin';
import { createServerSupabase } from '@/lib/supabase/server';

/** Rebuilds the pages with admin content so an admin's change shows straight away. Ignored for anyone who isn't an admin. */
export async function refreshSite(accessToken: string) {
  if (typeof accessToken !== 'string' || !accessToken) return;
  const supabase = createServerSupabase(accessToken);
  if (!supabase || !(await isAdmin(supabase))) return;
  revalidatePath('/');
  revalidatePath('/registrations');
  revalidatePath('/catalog');
}
