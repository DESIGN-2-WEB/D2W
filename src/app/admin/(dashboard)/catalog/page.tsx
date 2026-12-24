'use client';

import { ExternalLink, FileText, Loader2, Trash2, Upload } from 'lucide-react';
import { useAction, useAdmin, useAdminQuery } from '@/components/admin/AdminContext';
import { EmptyState } from '@/components/admin/EmptyState';
import { PageHead } from '@/components/admin/PageHead';
import { QueryStatus } from '@/components/admin/QueryStatus';
import { Alert } from '@/components/forms/Alert';
import { deleteCatalog, uploadCatalog } from '@/lib/admin-api';
import { CATALOG_MAX_MB, findCatalog, type Catalog } from '@/lib/catalog';
import { formatDate } from '@/lib/format';

/** Wrapped, because "no catalog yet" is an answer too, not missing data. */
const loadCatalog = async (...args: Parameters<typeof findCatalog>): Promise<{ catalog: Catalog | null }> => ({
  catalog: await findCatalog(...args),
});

export default function AdminCatalogPage() {
  const { supabase } = useAdmin();
  const { data, loading, error: loadError, reload } = useAdminQuery(loadCatalog);
  const { busyId, error, run } = useAction(reload);
  const busy = busyId !== null;

  function chooseFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) run('catalog', () => uploadCatalog(supabase, file, data?.catalog?.path));
  }

  const catalog = data?.catalog;
  const uploadButton = (
    <label className={`btn btn-sm ${catalog ? 'btn-outline' : 'btn-primary'}`} aria-disabled={busy}>
      {busy ? <Loader2 size={14} className="spin" /> : <Upload size={14} />}
      {busy ? 'Working…' : catalog ? 'Replace' : 'Choose PDF'}
      <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={chooseFile} disabled={busy} />
    </label>
  );

  return (
    <>
      <PageHead title="Catalog" text="The PDF shown on the Catalog page." />

      {!data || loadError ? (
        <QueryStatus loading={loading} error={loadError} onRetry={reload} />
      ) : (
        <div className="record-list">
          {error && <Alert>{error}</Alert>}
          {catalog ? (
            <div className="record item-row">
              <div className="item-thumb"><FileText size={28} strokeWidth={1.5} aria-hidden="true" /></div>
              <div className="item-info">
                <strong>Catalog PDF</strong>
                <span className="small muted">
                  {[catalog.size, catalog.addedAt && `added ${formatDate(catalog.addedAt)}`].filter(Boolean).join(', ')}
                </span>
                <span className="item-badges"><span className="badge badge-success">On the website</span></span>
              </div>
              <div className="button-row">
                <a href={catalog.url} target="_blank" rel="noopener" className="btn btn-outline btn-sm"><ExternalLink size={14} /> Open</a>
                {uploadButton}
                <button type="button" className="btn btn-danger btn-sm" disabled={busy}
                  onClick={() => confirm('Remove the catalog from the website? This deletes the PDF, so keep your own copy.') && run('catalog', () => deleteCatalog(supabase, catalog.path))}>
                  <Trash2 size={14} /> Remove
                </button>
              </div>
            </div>
          ) : (
            <EmptyState icon={FileText} title="No catalog yet" text="Choose a PDF, and it will appear on the website straight away.">
              {uploadButton}
            </EmptyState>
          )}
          <p className="small muted">
            PDF only, up to {CATALOG_MAX_MB} MB. Files under 10 MB open quickly on phones. Anyone can open the catalog, so leave out private details.
          </p>
        </div>
      )}
    </>
  );
}
