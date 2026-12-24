import { Download, ExternalLink, FileText } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Scene3D } from '@/components/three/Scene3D';
import { findCatalog } from '@/lib/catalog';
import { siteConfig } from '@/lib/config';
import { createServerSupabase } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Catalog',
  description: `The ${siteConfig.fullName} catalog, to read online or download as a PDF.`,
};

/** Changes made in the admin show right away; this is the fallback, in seconds. */
export const revalidate = 300;

async function getCatalog() {
  const supabase = createServerSupabase();
  if (!supabase) return null;
  return findCatalog(supabase).catch((error: Error) => {
    console.warn('[catalog] Not loaded:', error.message);
    return null;
  });
}

export default async function CatalogPage() {
  const catalog = await getCatalog();
  return (
    <div className="page container split-layout">
      <div className="catalog-copy">
        <span className="eyebrow">Catalog</span>
        <h1 className="heading-1">The {siteConfig.name} catalog</h1>
        {catalog ? (
          <>
            <p className="lead">Read it now, or download a copy to share with your team.</p>
            <div className="button-row">
              <a href={catalog.url} target="_blank" rel="noopener" className="btn btn-primary btn-lg">
                <ExternalLink size={18} aria-hidden="true" /> Open catalog
              </a>
              <a href={catalog.downloadUrl} className="btn btn-outline btn-lg">
                <Download size={18} aria-hidden="true" /> Download
              </a>
            </div>
            <p className="small muted">PDF{catalog.size && `, ${catalog.size}`}</p>
          </>
        ) : (
          <>
            <p className="catalog-empty">
              <FileText size={24} strokeWidth={1.5} aria-hidden="true" /> The catalog will be here soon.
            </p>
            <div className="button-row">
              <Link href="/services" className="btn btn-primary">See what we build</Link>
              <Link href="/contact" className="btn btn-outline">Ask us a question</Link>
            </div>
          </>
        )}
      </div>
      <Scene3D scene="catalog" className="split-scene" label={`A ${siteConfig.name} catalog in 3D, opening`} />
    </div>
  );
}
