'use client';

import { THEME_SCRIPT } from '@/lib/theme-script';

/**
 * Sets the theme while the page is still loading. The browser runs it from the server's HTML.
 * If React draws it again later it's plain text, because React reports an error for scripts it can't run.
 */
export function ThemeScript() {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
    />
  );
}
