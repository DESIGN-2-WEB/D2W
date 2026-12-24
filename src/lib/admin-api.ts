import type { SupabaseClient } from '@supabase/supabase-js';
import { refreshSite } from '@/actions/refresh-site';
import { CATALOG_BUCKET, CATALOG_MAX_MB } from './catalog';
import { TABLE_MISSING, type ContentTable } from './content';
import type { ContactMessage } from './types';

// Data access for the admin pages. Every call runs as the signed-in admin,
// and the database's Row Level Security rejects it for anyone else.

function unwrap<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(error.message);
  return data as T;
}

export async function listMessages(supabase: SupabaseClient): Promise<ContactMessage[]> {
  return unwrap(await supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(200));
}

export async function setMessageRead(supabase: SupabaseClient, id: string, isRead: boolean) {
  unwrap(await supabase.from('messages').update({ is_read: isRead }).eq('id', id));
}

export async function deleteMessage(supabase: SupabaseClient, id: string) {
  unwrap(await supabase.from('messages').delete().eq('id', id));
}

// --- Registrations and clients ---

/** A row of any content table: the shared columns plus that table's own text columns. */
export type ContentRow = { id: string; image_path: string; is_visible: boolean; [column: string]: string | boolean };

const NOT_SET_UP = 'this part isn’t set up in the database yet. Run supabase/schema.sql in the Supabase SQL Editor, then try again.';

/** Updates the public pages after a change. The change is saved even if this fails. */
async function showOnSite(supabase: SupabaseClient) {
  const { data } = await supabase.auth.getSession();
  if (data.session) await refreshSite(data.session.access_token).catch(() => {});
}

async function removePicture(supabase: SupabaseClient, table: ContentTable, path: string) {
  if (path) await supabase.storage.from(table).remove([path]);
}

export async function listRows(supabase: SupabaseClient, table: ContentTable): Promise<ContentRow[]> {
  const result = await supabase.from(table).select('*').order('created_at');
  if (result.error?.code === TABLE_MISSING) throw new Error(NOT_SET_UP);
  return unwrap(result);
}

/**
 * Adds a row, or updates `existing`.
 * `picture`: a new picture, 'remove' to take the current one away, or null to leave it alone.
 */
export async function saveRow(
  supabase: SupabaseClient,
  table: ContentTable,
  values: Record<string, string | boolean>,
  { existing, picture }: { existing?: ContentRow; picture: Blob | 'remove' | null },
) {
  const oldPath = existing?.image_path ?? '';
  let image_path = picture === 'remove' ? '' : oldPath;

  if (picture instanceof Blob) {
    image_path = `${crypto.randomUUID()}.${picture.type === 'image/png' ? 'png' : 'jpg'}`;
    unwrap(await supabase.storage.from(table).upload(image_path, picture, { contentType: picture.type }));
  }

  const row = { ...values, image_path };
  const { error } = existing
    ? await supabase.from(table).update(row).eq('id', existing.id)
    : await supabase.from(table).insert(row);
  if (error) {
    if (picture instanceof Blob) await removePicture(supabase, table, image_path);
    throw new Error(error.message);
  }
  if (oldPath !== image_path) await removePicture(supabase, table, oldPath);
  await showOnSite(supabase);
}

export async function setRowVisible(supabase: SupabaseClient, table: ContentTable, id: string, isVisible: boolean) {
  unwrap(await supabase.from(table).update({ is_visible: isVisible }).eq('id', id));
  await showOnSite(supabase);
}

export async function deleteRow(supabase: SupabaseClient, table: ContentTable, row: ContentRow) {
  unwrap(await supabase.from(table).delete().eq('id', row.id));
  await removePicture(supabase, table, row.image_path);
  await showOnSite(supabase);
}

// --- Catalog ---

/** Puts a new catalog PDF on the site, then clears out the previous one. */
export async function uploadCatalog(supabase: SupabaseClient, file: File, previous?: string) {
  if (file.size > CATALOG_MAX_MB * 1024 * 1024) {
    throw new Error(`This file is over ${CATALOG_MAX_MB} MB. Export a smaller PDF and try again.`);
  }
  // Checked by content, because any file can be named .pdf.
  if (!(await file.slice(0, 1024).text()).includes('%PDF-')) throw new Error('This file isn’t a PDF. Choose a PDF file.');

  const { error } = await supabase.storage
    .from(CATALOG_BUCKET)
    .upload(`${crypto.randomUUID()}.pdf`, file, { contentType: 'application/pdf' });
  if (error) throw new Error(/bucket not found/i.test(error.message) ? NOT_SET_UP : error.message);
  if (previous) await supabase.storage.from(CATALOG_BUCKET).remove([previous]);
  await showOnSite(supabase);
}

export async function deleteCatalog(supabase: SupabaseClient, path: string) {
  unwrap(await supabase.storage.from(CATALOG_BUCKET).remove([path]));
  await showOnSite(supabase);
}
