'use client';

import Link from 'next/link';
import { StatusPage } from '@/components/layout/StatusPage';

/** Shown inside the normal header and footer when a public page fails. */
export default function SiteError({ retry }: { retry: () => void }) {
  return (
    <StatusPage
      title="This page didn’t load"
      text="The problem is on our side, not yours. Try again. If it keeps happening, come back in a few minutes."
      scene="error"
      sceneLabel="An exclamation mark in 3D"
    >
      <button type="button" className="btn btn-primary" onClick={() => retry()}>Try again</button>
      <Link href="/" className="btn btn-outline">Go to the home page</Link>
    </StatusPage>
  );
}
