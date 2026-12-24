'use client';

import { ThemeScript } from '@/components/theme/ThemeScript';
import { ThemeSync } from '@/components/theme/ThemeSync';
import './globals.css';

/** Last resort, for failures outside the public pages. It replaces the whole page, so it stays very simple. */
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Something went wrong</title>
        <ThemeScript />
      </head>
      <body>
        <ThemeSync />
        <main className="container page">
          <h1 className="heading-1">Something went wrong</h1>
          <p className="lead">Try again. If it keeps happening, come back in a few minutes.</p>
          <br />
          <button type="button" className="btn btn-primary" onClick={() => retry()}>Try again</button>
        </main>
      </body>
    </html>
  );
}
