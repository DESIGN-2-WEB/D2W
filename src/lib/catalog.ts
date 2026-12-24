import type { SupabaseClient } from '@supabase/supabase-js';

// The catalog is one PDF in the "catalog" storage bucket. Each upload gets a new name,
// so visitors never see an old copy that their browser kept.

export const CATALOG_BUCKET = 'catalog';
export const CATALOG_MAX_MB = 50;

export type Catalog = { path: string; url: string; downloadUrl: string; size: string; addedAt: string | null };

function readableSize(bytes: number) {
  const mb = bytes / 1024 / 1024;
  return mb >= 0.1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** The newest PDF, or null when there isn't one. */
export async function findCatalog(supabase: SupabaseClient): Promise<Catalog | null> {
  const bucket = supabase.storage.from(CATALOG_BUCKET);
  const { data, error } = await bucket.list(
    '',
    { limit: 20, sortBy: { column: 'created_at', order: 'desc' } },
    { signal: AbortSignal.timeout(8000) },
  );
  if (error) throw new Error(error.message);

  const file = data.find(({ name }) => name.endsWith('.pdf'));
  if (!file) return null;
  return {
    path: file.name,
    url: bucket.getPublicUrl(file.name).data.publicUrl,
    downloadUrl: bucket.getPublicUrl(file.name, { download: 'D2W-catalog.pdf' }).data.publicUrl,
    size: file.metadata?.size ? readableSize(file.metadata.size) : '',
    addedAt: file.created_at,
  };
}
