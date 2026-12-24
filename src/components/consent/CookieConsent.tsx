'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { saveConsent, useConsent, useConsentReopened } from '@/lib/consent';

export function CookieConsent() {
  const consent = useConsent();
  const reopened = useConsentReopened();
  const panel = useRef<HTMLElement>(null);

  // Opened from the footer: move the keyboard to it. On a first visit, leave focus alone.
  useEffect(() => {
    if (reopened) panel.current?.focus();
  }, [reopened]);

  if (consent === 'loading' || (consent !== 'unset' && !reopened)) return null;

  return (
    <section ref={panel} className="consent" aria-labelledby="consent-title" tabIndex={-1}>
      <h2 id="consent-title">Cookies on this site</h2>
      <p>
        We store only what the site needs to work. If we add visitor statistics later, they’ll run only if you
        allow them. <Link href="/cookies">Read the details</Link>
      </p>
      {reopened && consent !== 'unset' && (
        <p className="consent-current">
          Your current choice: {consent === 'all' ? 'statistics allowed' : 'essential only'}.
        </p>
      )}
      <div className="consent-actions">
        <button type="button" className="btn btn-outline" onClick={() => saveConsent('essential')}>Essential only</button>
        <button type="button" className="btn btn-outline" onClick={() => saveConsent('all')}>Allow statistics</button>
      </div>
    </section>
  );
}
