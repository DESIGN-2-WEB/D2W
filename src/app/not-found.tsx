import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/layout/SiteShell';
import { StatusPage } from '@/components/layout/StatusPage';

export const metadata: Metadata = { title: 'Page not found' };

/** Shown for addresses that don't exist. It's outside the (site) layout, so it adds the shell itself. */
export default function NotFound() {
  return (
    <SiteShell>
      <StatusPage
        title="We can’t find that page"
        text="The link may be old, or the address may have a typo. One of these should get you back on track."
        scene="notFound"
        sceneLabel="The number 404 in 3D"
      >
        <Link href="/" className="btn btn-primary">Go to the home page</Link>
        <Link href="/services" className="btn btn-outline">See what we build</Link>
        <Link href="/contact" className="btn btn-outline">Contact us</Link>
      </StatusPage>
    </SiteShell>
  );
}
