import { supabaseUrl } from './supabase/env';
import { createServerSupabase } from './supabase/server';
import type { Certificate, Client } from './types';

// Content published from the admin: registrations and clients.

/** Each table keeps its pictures in a storage bucket of the same name. */
export type ContentTable = 'certificates' | 'clients';

/** PostgREST's code for "this table doesn't exist". */
export const TABLE_MISSING = 'PGRST205';

export const pictureUrl = (table: ContentTable, path: string) =>
  `${supabaseUrl}/storage/v1/object/public/${table}/${path}`;

/** Without a number or picture, a certificate is a placeholder. */
export const isPlaceholder = ({ number, image_path }: { number: unknown; image_path: unknown }) => !number && !image_path;

/** Everything visible in a table, oldest first. Null means the table isn't set up yet. Tries twice, in case the database is slow to wake. */
async function loadVisible<T>(table: ContentTable, triesLeft = 1): Promise<T[] | null> {
  const supabase = createServerSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('is_visible', true)
    .order('created_at')
    .abortSignal(AbortSignal.timeout(5000));

  if (error?.code === TABLE_MISSING) return null;
  if (error && triesLeft > 0) return loadVisible(table, triesLeft - 1);
  if (error) {
    // The page still works without this part, so it's a warning.
    console.warn(`[${table}] Not loaded:`, error.message);
    return [];
  }
  return data as T[];
}

const blank = { image_path: '', is_visible: true, created_at: '' };

/** Shown until the certificates table exists. After that, everything comes from the admin. */
const CERTIFICATE_PLACEHOLDERS: Certificate[] = [
  { ...blank, id: 'msme', title: 'MSME (Udyam) registration', issuer: 'Ministry of MSME, Government of India', number: '' },
  { ...blank, id: 'company', title: 'Company or shop registration', issuer: '', number: '' },
];

export async function getCertificates(): Promise<Certificate[]> {
  return (await loadVisible<Certificate>('certificates')) ?? CERTIFICATE_PLACEHOLDERS;
}

export async function getClients(): Promise<Client[]> {
  return (await loadVisible<Client>('clients')) ?? [];
}
